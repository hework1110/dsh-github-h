#!/usr/bin/env bash
# Error and rate-limit tests for dsh-github-panel.
#
# Covers the failure paths of the host-side GitHub client in github.js:
#   - 429 Too Many Requests (primary rate limit), including GitHub's
#     secondary limit reported as 403, mapped to HTTP 429 for our own route
#   - request timeouts (real AbortSignal.timeout abort plus AbortError) -> 504
#   - upstream 5xx server errors -> github-error / 502 with the upstream
#     status preserved
#   - network failures -> network / 502
#   - other upstream client errors and malformed payloads
#
# The script is self-contained: it mocks global fetch, never touches the
# network or the real DSH credential store, and needs only bash + Node 18+.
# Exit code 0 means every assertion passed.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PANEL_DIR="$(cd "${SCRIPT_DIR}/.." && { pwd -W 2>/dev/null || pwd; })"
export PANEL_DIR

if ! command -v node >/dev/null 2>&1; then
  echo "error-handling.test.sh: node is required but was not found on PATH" >&2
  exit 127
fi

node --input-type=module <<'NODE_TEST_EOF'
import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const panelDir = process.env.PANEL_DIR
assert.ok(panelDir, 'PANEL_DIR must be provided by the shell wrapper')
const { createGitHubPanelService, GitHubPanelError } = await import(
  pathToFileURL(path.resolve(panelDir, 'github.js')).href
)

const TOKEN = 'mock-token-for-tests-only-0123456789'
const ctx = {
  credentials: {
    async readRecord(key) {
      if (key === 'dsh-github-panel/token') {
        return { kind: 'grant', payload: { token: TOKEN } }
      }
      return undefined
    },
    async modifyRecord() {
      throw new Error('modifyRecord must not be called on failing read paths')
    },
    async deleteRecord() {
      throw new Error('deleteRecord must not be called on failing read paths')
    },
  },
}
const service = createGitHubPanelService(ctx)

const realFetch = globalThis.fetch
const realAbortSignalTimeout = AbortSignal.timeout
let requests = []

// Replace fetch with a scripted responder and remember what the client sent.
function installMock(handler) {
  requests = []
  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : String(input && input.url)
    requests.push({ url, init })
    return handler(url, init)
  }
}

function jsonResponse(status, body, headers = {}) {
  const text = typeof body === 'string' ? body : JSON.stringify(body)
  return new Response(text, {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  })
}

async function captureError(promiseFactory) {
  let result
  let error
  try {
    result = await promiseFactory()
  } catch (caught) {
    error = caught
  }
  assert.ok(
    error !== undefined,
    `expected a rejection, but the call resolved with ${JSON.stringify(result)}`,
  )
  return error
}

async function expectGitHubPanelError(promiseFactory, expected) {
  const error = await captureError(promiseFactory)
  assert.ok(
    error instanceof GitHubPanelError,
    `expected GitHubPanelError, got ${error && error.name}: ${error && error.message}`,
  )
  assert.equal(error.code, expected.code, `error.code (got ${error.code}, expected ${expected.code})`)
  if ('httpStatus' in expected) {
    assert.equal(error.httpStatus, expected.httpStatus, 'error.httpStatus')
  }
  if ('githubStatus' in expected) {
    assert.equal(error.githubStatus, expected.githubStatus, 'error.githubStatus')
  }
  if (expected.detailIncludes !== undefined) {
    assert.ok(
      typeof error.detail === 'string' && error.detail.includes(expected.detailIncludes),
      `error.detail should include ${JSON.stringify(expected.detailIncludes)}, got ${JSON.stringify(error.detail)}`,
    )
  }
  assert.ok(typeof error.message === 'string' && error.message.length > 0, 'error.message must not be empty')
  return error
}

const results = []
async function test(name, fn) {
  try {
    await fn()
    results.push({ name, ok: true })
    console.log(`PASS  ${name}`)
  } catch (error) {
    results.push({ name, ok: false, error })
    console.log(`FAIL  ${name}`)
    const lines = String((error && error.stack) || error).split('\n').slice(0, 8)
    for (const line of lines) console.log(`      ${line}`)
  }
}

// Every public operation that performs a GitHub request. Used to prove that
// failure normalization is applied consistently, not only on one endpoint.
const GITHUB_OPERATIONS = [
  ['status()', () => service.status()],
  ['connect(token)', () => service.connect(TOKEN)],
  ['listRepos()', () => service.listRepos()],
  ['getRepo(owner, repo)', () => service.getRepo('acme', 'widgets')],
  ['listIssues(owner, repo)', () => service.listIssues('acme', 'widgets')],
  ['listPulls(owner, repo)', () => service.listPulls('acme', 'widgets')],
  ['listRuns(owner, repo)', () => service.listRuns('acme', 'widgets')],
]

const LIST_OPERATIONS = GITHUB_OPERATIONS.filter(([name]) => /^list/.test(name))

// --- 429 / rate limiting --------------------------------------------------

await test('429 response becomes rate-limited / HTTP 429 and is not retried', async () => {
  installMock(() => jsonResponse(
    429,
    { message: 'API rate limit exceeded for user ID 1.', documentation_url: 'https://docs.github.com/rest/overview/resources-in-the-rest-api#rate-limiting' },
    { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1700000000', 'retry-after': '60' },
  ))
  await expectGitHubPanelError(() => service.listIssues('acme', 'widgets'), {
    code: 'rate-limited',
    httpStatus: 429,
    githubStatus: 429,
    detailIncludes: 'API rate limit exceeded',
  })
  assert.equal(requests.length, 1, 'a 429 must fail fast with exactly one upstream request')
  const { url, init } = requests[0]
  assert.equal(
    url,
    'https://api.github.com/repos/acme/widgets/issues?state=open&sort=updated&direction=desc&per_page=30&page=1',
  )
  assert.equal(init.method, 'GET')
  assert.equal(init.headers.Authorization, `Bearer ${TOKEN}`)
  assert.equal(init.headers['X-GitHub-Api-Version'], '2022-11-28')
  assert.equal(init.headers['User-Agent'], 'dsh-github-panel')
  assert.ok(init.signal instanceof AbortSignal, 'fetch must receive an AbortSignal for timeout enforcement')
})

await test('429 is normalized to rate-limited / 429 on every GitHub-backed operation', async () => {
  for (const [name, run] of GITHUB_OPERATIONS) {
    installMock(() => jsonResponse(429, { message: 'API rate limit exceeded' }))
    await expectGitHubPanelError(run, {
      code: 'rate-limited',
      httpStatus: 429,
      githubStatus: 429,
      detailIncludes: 'API rate limit exceeded',
    })
    assert.equal(requests.length, 1, `${name} must issue exactly one request before failing on 429`)
  }
})

await test('GitHub secondary rate limit delivered as 403 JSON is reported as rate-limited / 429', async () => {
  installMock(() => jsonResponse(403, {
    message: 'You have exceeded a secondary rate limit. Please wait a few minutes before you try again.',
  }))
  await expectGitHubPanelError(() => service.getRepo('acme', 'widgets'), {
    code: 'rate-limited',
    httpStatus: 429,
    githubStatus: 403,
    detailIncludes: 'secondary rate limit',
  })
  assert.equal(requests.length, 1)
})

await test('GitHub secondary rate limit delivered as 403 plain text is reported as rate-limited / 429', async () => {
  installMock(() => new Response('You have exceeded a secondary rate limit', {
    status: 403,
    headers: { 'content-type': 'text/plain' },
  }))
  await expectGitHubPanelError(() => service.listRuns('acme', 'widgets'), {
    code: 'rate-limited',
    httpStatus: 429,
    githubStatus: 403,
    detailIncludes: 'secondary rate limit',
  })
})

await test('a non-rate-limit 403 stays forbidden / 403 and is not mislabeled as throttling', async () => {
  installMock(() => jsonResponse(403, { message: 'Resource not accessible by personal access token' }))
  await expectGitHubPanelError(() => service.listPulls('acme', 'widgets'), {
    code: 'forbidden',
    httpStatus: 403,
    githubStatus: 403,
    detailIncludes: 'Resource not accessible',
  })
})

// --- Timeouts -------------------------------------------------------------

await test('a hung request is aborted by the production timeout and reported as timeout / 504', async () => {
  let requestedTimeoutMs = null
  // Keep the client's own timeout code path, but shorten the real timer so the
  // test takes milliseconds instead of the production 20 seconds.
  AbortSignal.timeout = function shortenedTimeout(ms) {
    requestedTimeoutMs = ms
    return realAbortSignalTimeout.call(AbortSignal, Math.max(1, Math.min(ms, 80)))
  }
  // AbortSignal.timeout() timers are unref'd, so keep this process alive while
  // the mocked fetch is deliberately hanging until the signal aborts.
  const keepAlive = setTimeout(() => {}, 3000)
  try {
    installMock((_url, init) => new Promise((_resolve, reject) => {
      if (!(init.signal instanceof AbortSignal)) {
        reject(new Error('missing AbortSignal'))
        return
      }
      if (init.signal.aborted) {
        reject(init.signal.reason)
        return
      }
      init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true })
    }))
    const error = await expectGitHubPanelError(() => service.getRepo('acme', 'widgets'), {
      code: 'timeout',
      httpStatus: 504,
      githubStatus: 0,
    })
    assert.equal(requestedTimeoutMs, 20000, 'the client must request its 20000 ms production timeout')
    assert.ok(error.detail.length > 0, 'the timeout detail should keep the abort reason')
    assert.equal(requests.length, 1)
  } finally {
    clearTimeout(keepAlive)
    AbortSignal.timeout = realAbortSignalTimeout
  }
})

await test('an AbortError raised by fetch is also reported as timeout / 504', async () => {
  installMock(() => Promise.reject(new DOMException('The operation was aborted.', 'AbortError')))
  await expectGitHubPanelError(() => service.listIssues('acme', 'widgets'), {
    code: 'timeout',
    httpStatus: 504,
    githubStatus: 0,
    detailIncludes: 'aborted',
  })
})

await test('timeouts are normalized on every GitHub-backed operation', async () => {
  for (const [name, run] of GITHUB_OPERATIONS) {
    installMock(() => Promise.reject(new DOMException('signal timed out', 'TimeoutError')))
    await expectGitHubPanelError(run, {
      code: 'timeout',
      httpStatus: 504,
      githubStatus: 0,
      detailIncludes: 'timed out',
    })
    assert.equal(requests.length, 1, `${name} must issue exactly one request before timing out`)
  }
})

// --- Network and server errors ---------------------------------------------

await test('a non-timeout network failure becomes network / 502 with the cause in detail', async () => {
  installMock(() => Promise.reject(new TypeError('fetch failed')))
  await expectGitHubPanelError(() => service.listRepos(), {
    code: 'network',
    httpStatus: 502,
    githubStatus: 0,
    detailIncludes: 'fetch failed',
  })
})

await test('upstream 500/502/503/504 become github-error / 502 while preserving the upstream status', async () => {
  for (const upstreamStatus of [500, 502, 503, 504]) {
    installMock(() => jsonResponse(upstreamStatus, { message: 'Server Error' }))
    const error = await expectGitHubPanelError(() => service.listRepos(), {
      code: 'github-error',
      httpStatus: 502,
      githubStatus: upstreamStatus,
      detailIncludes: 'Server Error',
    })
    assert.equal(error.detail, 'Server Error')
    assert.equal(requests.length, 1)
  }
})

await test('upstream 5xx are normalized on every GitHub-backed operation', async () => {
  for (const [name, run] of GITHUB_OPERATIONS) {
    installMock(() => jsonResponse(503, { message: 'Service Unavailable' }))
    await expectGitHubPanelError(run, {
      code: 'github-error',
      httpStatus: 502,
      githubStatus: 503,
      detailIncludes: 'Service Unavailable',
    })
    assert.equal(requests.length, 1, `${name} must issue exactly one request before failing on 503`)
  }
})

await test('non-JSON and empty 5xx bodies still produce a structured github-error / 502', async () => {
  installMock(() => new Response('<html><body>503 Service Unavailable</body></html>', {
    status: 503,
    headers: { 'content-type': 'text/html' },
  }))
  await expectGitHubPanelError(() => service.getRepo('acme', 'widgets'), {
    code: 'github-error',
    httpStatus: 502,
    githubStatus: 503,
    detailIncludes: '503 Service Unavailable',
  })

  installMock(() => new Response('', { status: 500 }))
  const empty = await expectGitHubPanelError(() => service.listPulls('acme', 'widgets'), {
    code: 'github-error',
    httpStatus: 502,
    githubStatus: 500,
  })
  assert.equal(empty.detail, '')
})

await test('a 2xx response with an unparseable or unexpected payload becomes github-error / 500', async () => {
  for (const [name, run] of LIST_OPERATIONS) {
    installMock(() => jsonResponse(200, 'this is not json'))
    await expectGitHubPanelError(run, {
      code: 'github-error',
      httpStatus: 500,
      githubStatus: 0,
    })
    assert.equal(requests.length, 1, `${name} must stop after the unexpected payload`)
  }
})

// --- Adjacent client-error mappings ----------------------------------------

await test('401 is surfaced as invalid connection on status(), invalid-token on connect, unauthorized elsewhere', async () => {
  installMock(() => jsonResponse(401, { message: 'Bad credentials' }))
  const statusResult = await service.status()
  assert.deepEqual(statusResult, { connected: false, invalid: true, source: 'own' })

  installMock(() => jsonResponse(401, { message: 'Bad credentials' }))
  await expectGitHubPanelError(() => service.connect(TOKEN), {
    code: 'invalid-token',
    httpStatus: 400,
    githubStatus: 0,
  })

  installMock(() => jsonResponse(401, { message: 'Bad credentials' }))
  await expectGitHubPanelError(() => service.listRepos(), {
    code: 'unauthorized',
    httpStatus: 401,
    githubStatus: 401,
    detailIncludes: 'Bad credentials',
  })
})

await test('404 and 422 keep their own codes instead of being folded into server errors', async () => {
  installMock(() => jsonResponse(404, { message: 'Not Found' }))
  await expectGitHubPanelError(() => service.listIssues('acme', 'missing'), {
    code: 'not-found',
    httpStatus: 404,
    githubStatus: 404,
    detailIncludes: 'Not Found',
  })

  installMock(() => jsonResponse(422, { message: 'Validation Failed' }))
  await expectGitHubPanelError(() => service.listRuns('acme', 'widgets'), {
    code: 'validation',
    httpStatus: 422,
    githubStatus: 422,
    detailIncludes: 'Validation Failed',
  })
})

// --- Report ----------------------------------------------------------------

globalThis.fetch = realFetch
AbortSignal.timeout = realAbortSignalTimeout

const failed = results.filter(result => !result.ok).length
const passed = results.length - failed
console.log('')
console.log(`error-handling.test.sh: ${passed} passed, ${failed} failed, ${results.length} total`)
if (failed > 0) process.exitCode = 1
NODE_TEST_EOF
