#!/usr/bin/env bash
# Write-operation contract tests for dsh-github-h.
# Run from anywhere: bash tests/write-operations.test.sh
# Uses only Node.js built-ins and a mocked global fetch; no token, network or GitHub write happens.
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "FAIL: write-operations.test.sh requires Node.js on PATH" >&2
  exit 1
fi

node --input-type=module <<'NODE'
import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const { createGitHubPanelService, GitHubPanelError } = await import(pathToFileURL(path.resolve('github.js')).href)
const TOKEN = 'test-token-write-0123456789abcdef'

const service = createGitHubPanelService({
  credentials: {
    async readRecord(key) {
      if (key === 'dsh-github-h/token') return { payload: { token: TOKEN } }
      return undefined
    },
  },
})

function json(data, { status = 200, headers = {} } = {}) {
  const normalized = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]))
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: name => normalized[String(name).toLowerCase()] ?? null },
    async text() { return data === undefined ? '' : JSON.stringify(data) },
  }
}

let requestLog = []
let responder
globalThis.fetch = async (url, init = {}) => {
  const parsed = new URL(String(url))
  requestLog.push({ url: parsed, init, body: init.body === undefined ? undefined : JSON.parse(init.body) })
  if (responder === undefined) throw new Error(`Unexpected request: ${parsed}`)
  return await responder(parsed, init)
}

function expectRequest({ method, pathname, body }) {
  assert.equal(requestLog.length, 1, 'exactly one GitHub request expected')
  const req = requestLog[0]
  assert.equal(req.init.method, method)
  assert.equal(req.url.pathname, pathname)
  assert.equal(req.init.headers.Authorization, `Bearer ${TOKEN}`)
  if (body !== undefined) {
    assert.equal(req.init.headers['Content-Type'], 'application/json')
    assert.deepEqual(req.body, body)
  } else {
    assert.equal(req.body, undefined)
  }
}

async function expectPanelError(promise, code, httpStatus) {
  await assert.rejects(promise, error => {
    assert.ok(error instanceof GitHubPanelError)
    assert.equal(error.code, code)
    assert.equal(error.httpStatus, httpStatus)
    return true
  })
}

const tests = []
function test(name, fn) { tests.push({ name, fn }) }

test('createIssue rejects empty or oversized titles without calling GitHub', async () => {
  requestLog = []
  await expectPanelError(service.createIssue('acme', 'widgets', { title: '   ', body: 'x' }), 'bad-request', 400)
  await expectPanelError(service.createIssue('acme', 'widgets', { title: 'x'.repeat(257) }), 'bad-request', 400)
  await expectPanelError(service.createIssue('bad owner', 'widgets', { title: 'ok' }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
})

test('createIssue POSTs title and optional body, and returns the mapped issue', async () => {
  requestLog = []
  responder = async () => json({ number: 42, title: 'New issue', state: 'open', html_url: 'https://github.com/acme/widgets/issues/42', ignored: true }, { status: 201 })
  const result = await service.createIssue('acme', 'widgets', { title: '  New issue  ', body: '  Details here  ' })
  expectRequest({ method: 'POST', pathname: '/repos/acme/widgets/issues', body: { title: 'New issue', body: 'Details here' } })
  assert.deepEqual(result, { issue: { number: 42, title: 'New issue', state: 'open', htmlUrl: 'https://github.com/acme/widgets/issues/42' } })
})

test('createIssue omits the body key when no body is given', async () => {
  requestLog = []
  responder = async () => json({ number: 43, title: 'No body', state: 'open', html_url: 'https://github.com/acme/widgets/issues/43' }, { status: 201 })
  await service.createIssue('acme', 'widgets', { title: 'No body', body: '   ' })
  expectRequest({ method: 'POST', pathname: '/repos/acme/widgets/issues', body: { title: 'No body' } })
})

test('addComment validates input, POSTs the body and maps the comment', async () => {
  requestLog = []
  await expectPanelError(service.addComment('acme', 'widgets', { number: 42, body: '  ' }), 'bad-request', 400)
  await expectPanelError(service.addComment('acme', 'widgets', { number: 'abc', body: 'hi' }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
  responder = async () => json({ id: 9001, html_url: 'https://github.com/acme/widgets/issues/42#issuecomment-9001' }, { status: 201 })
  const result = await service.addComment('acme', 'widgets', { number: 42, body: '  Looks good  ' })
  expectRequest({ method: 'POST', pathname: '/repos/acme/widgets/issues/42/comments', body: { body: 'Looks good' } })
  assert.deepEqual(result, { comment: { id: 9001, htmlUrl: 'https://github.com/acme/widgets/issues/42#issuecomment-9001' } })
})

test('setIssueState PATCHes only open/closed and rejects anything else', async () => {
  requestLog = []
  await expectPanelError(service.setIssueState('acme', 'widgets', { number: 42, state: 'deleted' }), 'bad-request', 400)
  await expectPanelError(service.setIssueState('acme', 'widgets', { number: 0, state: 'closed' }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
  responder = async () => json({ number: 42, state: 'closed' })
  assert.deepEqual(await service.setIssueState('acme', 'widgets', { number: 42, state: 'closed' }), { number: 42, state: 'closed' })
  expectRequest({ method: 'PATCH', pathname: '/repos/acme/widgets/issues/42', body: { state: 'closed' } })
})

test('setIssueState can reopen and falls back to the requested state when GitHub omits it', async () => {
  requestLog = []
  responder = async () => json({ number: 42 })
  assert.deepEqual(await service.setIssueState('acme', 'widgets', { number: 42, state: 'open' }), { number: 42, state: 'open' })
  expectRequest({ method: 'PATCH', pathname: '/repos/acme/widgets/issues/42', body: { state: 'open' } })
})

test('mergePull PUTs the selected merge method and returns the merge result', async () => {
  requestLog = []
  await expectPanelError(service.mergePull('acme', 'widgets', { number: 7, method: 'fast-forward' }), 'bad-request', 400)
  await expectPanelError(service.mergePull('acme', 'widgets', { number: 0, method: 'merge' }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
  responder = async () => json({ merged: true, sha: 'abc123', message: 'Pull Request successfully merged' })
  const result = await service.mergePull('acme', 'widgets', { number: 7, method: 'squash' })
  expectRequest({ method: 'PUT', pathname: '/repos/acme/widgets/pulls/7/merge', body: { merge_method: 'squash' } })
  assert.deepEqual(result, { merged: true, sha: 'abc123', message: 'Pull Request successfully merged' })
})

test('mergePull reports a non-merged 200 response as a validation error with GitHub detail', async () => {
  requestLog = []
  responder = async () => json({ merged: false, message: 'Pull Request is not mergeable' })
  await assert.rejects(
    service.mergePull('acme', 'widgets', { number: 7, method: 'merge' }),
    error => error.code === 'validation' && error.httpStatus === 422 && /not mergeable/.test(error.detail),
  )
  expectRequest({ method: 'PUT', pathname: '/repos/acme/widgets/pulls/7/merge', body: { merge_method: 'merge' } })
})

test('rerunRun and cancelRun POST to the Actions endpoints with the numeric run id', async () => {
  requestLog = []
  await expectPanelError(service.rerunRun('acme', 'widgets', { runId: 'nope' }), 'bad-request', 400)
  await expectPanelError(service.cancelRun('acme', 'widgets', { runId: -1 }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
  responder = async () => json(undefined, { status: 201 })
  assert.deepEqual(await service.rerunRun('acme', 'widgets', { runId: 12345 }), { runId: 12345, requested: true })
  expectRequest({ method: 'POST', pathname: '/repos/acme/widgets/actions/runs/12345/rerun' })
  requestLog = []
  responder = async () => json(undefined, { status: 202 })
  assert.deepEqual(await service.cancelRun('acme', 'widgets', { runId: 12345 }), { runId: 12345, requested: true })
  expectRequest({ method: 'POST', pathname: '/repos/acme/widgets/actions/runs/12345/cancel' })
})

test('write errors map GitHub 403/405/409/422/429 to stable panel codes', async () => {
  const cases = [
    [403, { message: 'Resource not accessible by personal access token' }, 'forbidden', 403],
    [405, { message: 'Pull Request is not mergeable' }, 'conflict', 409],
    [409, { message: 'Head branch was modified' }, 'conflict', 409],
    [422, { message: 'Validation Failed' }, 'validation', 422],
    [429, { message: 'API rate limit exceeded' }, 'rate-limited', 429],
  ]
  for (const [status, data, code, httpStatus] of cases) {
    requestLog = []
    responder = async () => json(data, { status })
    await expectPanelError(service.setIssueState('acme', 'widgets', { number: 42, state: 'closed' }), code, httpStatus)
  }
})

let failed = 0
for (let index = 0; index < tests.length; index += 1) {
  const { name, fn } = tests[index]
  try {
    await fn()
    console.log(`ok ${index + 1} - ${name}`)
  } catch (error) {
    failed += 1
    console.error(`not ok - ${name}`)
    console.error(error)
  }
}
if (failed > 0) {
  console.error(`FAIL: ${failed} of ${tests.length} write operation tests failed`)
  process.exit(1)
}
console.log(`PASS: ${tests.length} write operation tests`)
NODE
