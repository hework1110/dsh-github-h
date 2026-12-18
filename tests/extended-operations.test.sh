#!/usr/bin/env bash
# Extended v1.2 contract tests: detail, readiness, search/filters, extended writes,
# credential isolation, workflow dispatch and rate limit.
# Uses only Node.js built-ins and a mocked global fetch; no token, network or GitHub write happens.
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "FAIL: extended-operations.test.sh requires Node.js on PATH" >&2
  exit 1
fi

node --input-type=module <<'NODE'
import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const { createGitHubPanelService, GitHubPanelError } = await import(pathToFileURL(path.resolve('github.js')).href)
const TOKEN = 'test-token-extended-0123456789abcdef'
const SHARED = 'shared-token-extended-0123456789abcdef'

const service = createGitHubPanelService({
  credentials: {
    async readRecord(key) {
      if (key === 'dsh-github-h/token') return { payload: { token: TOKEN } }
      return undefined
    },
  },
})

const sharedService = createGitHubPanelService({
  credentials: {
    async readRecord(key) {
      if (key === 'github/default') return { payload: { token: SHARED } }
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

test('shared DSH credential can read but cannot write and never calls GitHub for the rejected write', async () => {
  requestLog = []
  await expectPanelError(sharedService.createIssue('acme', 'widgets', { title: 'blocked' }), 'write-requires-own-token', 403)
  await expectPanelError(sharedService.addComment('acme', 'widgets', { number: 1, body: 'blocked' }), 'write-requires-own-token', 403)
  await expectPanelError(sharedService.mergePull('acme', 'widgets', { number: 1, method: 'merge' }), 'write-requires-own-token', 403)
  assert.equal(requestLog.length, 0)
  responder = async () => json({ full_name: 'acme/widgets', description: 'ok', private: false, stargazers_count: 1, forks_count: 2, language: 'JavaScript', default_branch: 'main', html_url: 'https://github.com/acme/widgets' })
  const repo = await sharedService.getRepo('acme', 'widgets')
  assert.equal(repo.repo.fullName, 'acme/widgets')
  assert.equal(requestLog.length, 1)
  assert.equal(requestLog[0].init.headers.Authorization, `Bearer ${SHARED}`)
})

test('listIssues with text/filters uses the Search API and maps issue-only results', async () => {
  requestLog = []
  responder = async () => json({
    total_count: 45,
    incomplete_results: false,
    items: [
      { number: 1, title: 'Crash on start', state: 'open', user: { login: 'alice' }, comments: 2, labels: [{ name: 'bug' }], created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-02T00:00:00Z', html_url: 'https://github.com/acme/widgets/issues/1' },
      { number: 2, title: 'A pull request', state: 'open', user: { login: 'bob' }, pull_request: {} },
    ],
  })
  const result = await service.listIssues('acme', 'widgets', { state: 'open', query: 'crash', author: 'alice', label: 'help wanted', assignee: 'bob', sort: 'comments', page: 2 })
  assert.equal(requestLog.length, 1)
  const req = requestLog[0]
  assert.equal(req.url.pathname, '/search/issues')
  assert.equal(req.url.searchParams.get('q'), 'repo:acme/widgets is:issue state:open author:alice assignee:bob label:"help wanted" crash')
  assert.equal(req.url.searchParams.get('sort'), 'comments')
  assert.equal(req.url.searchParams.get('order'), 'desc')
  assert.equal(req.url.searchParams.get('page'), '2')
  assert.equal(result.items.length, 1)
  assert.equal(result.items[0].number, 1)
  assert.equal(result.totalCount, 45)
  assert.equal(result.hasMore, false)
  assert.equal(result.filtered, true)
})

test('listPulls with sort=comments uses Search API while plain list keeps REST sorting', async () => {
  requestLog = []
  responder = async () => json({ total_count: 0, incomplete_results: false, items: [] })
  await service.listPulls('acme', 'widgets', { state: 'open', sort: 'comments' })
  assert.equal(requestLog.length, 1)
  assert.equal(requestLog[0].url.pathname, '/search/issues')
  assert.equal(requestLog[0].url.searchParams.get('q'), 'repo:acme/widgets is:pr state:open')
  assert.equal(requestLog[0].url.searchParams.get('sort'), 'comments')

  requestLog = []
  responder = async () => json([{ number: 3, title: 'PR', state: 'open', user: { login: 'a' }, head: { ref: 'f' }, base: { ref: 'main' } }])
  await service.listPulls('acme', 'widgets', { state: 'open', sort: 'created', page: 1 })
  assert.equal(requestLog[0].url.pathname, '/repos/acme/widgets/pulls')
  assert.equal(requestLog[0].url.searchParams.get('sort'), 'created')
})

test('getIssueDetail returns body, comments, filtered timeline and PR details', async () => {
  requestLog = []
  responder = async url => {
    if (url.pathname === '/repos/acme/widgets/issues/5') {
      return json({
        number: 5, title: 'Fix crash', state: 'open', state_reason: null, body: 'Long body', user: { login: 'alice' },
        labels: [{ name: 'bug' }, { name: 'p1' }], assignees: [{ login: 'bob' }], milestone: { number: 2, title: 'v1', state: 'open' },
        comments: 2, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-02T00:00:00Z', closed_at: null,
        html_url: 'https://github.com/acme/widgets/pull/5', node_id: 'PR_x', pull_request: { url: 'x' },
      })
    }
    if (url.pathname === '/repos/acme/widgets/issues/5/comments') {
      return json([{ id: 1, user: { login: 'bob' }, body: 'Thanks', created_at: '2026-01-02T00:00:00Z', html_url: 'https://github.com/acme/widgets/pull/5#issuecomment-1' }])
    }
    if (url.pathname === '/repos/acme/widgets/issues/5/timeline') {
      return json([
        { event: 'closed', actor: { login: 'bob' }, created_at: '2026-01-03T00:00:00Z' },
        { event: 'commented', actor: { login: 'bob' }, created_at: '2026-01-03T00:00:00Z' },
        { event: 'labeled', actor: { login: 'alice' }, created_at: '2026-01-04T00:00:00Z', label: { name: 'bug' } },
      ])
    }
    if (url.pathname === '/repos/acme/widgets/pulls/5') {
      return json({ draft: false, merged: false, mergeable: true, mergeable_state: 'clean', head: { ref: 'fix', sha: 'abc123' }, base: { ref: 'main' }, additions: 10, deletions: 2, changed_files: 3 })
    }
    throw new Error('Unexpected request: ' + url.pathname)
  }
  const { detail } = await service.getIssueDetail('acme', 'widgets', { number: 5 })
  assert.equal(detail.isPull, true)
  assert.equal(detail.body, 'Long body')
  assert.deepEqual(detail.labels, ['bug', 'p1'])
  assert.equal(detail.assignees[0].login, 'bob')
  assert.equal(detail.milestone.number, 2)
  assert.equal(detail.comments.length, 1)
  assert.equal(detail.comments[0].body, 'Thanks')
  assert.equal(detail.timeline.length, 2)
  assert.equal(detail.timeline[0].event, 'closed')
  assert.equal(detail.timeline[1].label, 'bug')
  assert.equal(detail.pull.head, 'fix')
  assert.equal(detail.pull.changedFiles, 3)
})

test('updateItem PATCHes an issue in one call and a PR through pulls + issues endpoints', async () => {
  requestLog = []
  responder = async () => json({})
  await service.updateItem('acme', 'widgets', { number: 7, title: 'Title', body: 'Body', labels: ['bug', 'bug', ' feature '], assignees: ['bob', 'bob'], milestone: 2, isPull: false })
  assert.equal(requestLog.length, 1)
  assert.equal(requestLog[0].init.method, 'PATCH')
  assert.equal(requestLog[0].url.pathname, '/repos/acme/widgets/issues/7')
  assert.deepEqual(requestLog[0].body, { title: 'Title', body: 'Body', labels: ['bug', 'feature'], assignees: ['bob'], milestone: 2 })

  requestLog = []
  await service.updateItem('acme', 'widgets', { number: 9, title: 'PR', body: 'Desc', labels: ['x'], assignees: [], milestone: null, isPull: true })
  assert.equal(requestLog.length, 2)
  assert.equal(requestLog[0].init.method, 'PATCH')
  assert.equal(requestLog[0].url.pathname, '/repos/acme/widgets/pulls/9')
  assert.deepEqual(requestLog[0].body, { title: 'PR', body: 'Desc' })
  assert.equal(requestLog[1].err, undefined)
  assert.equal(requestLog[1].init.method, 'PATCH')
  assert.equal(requestLog[1].url.pathname, '/repos/acme/widgets/issues/9')
  assert.deepEqual(requestLog[1].body, { labels: ['x'], assignees: [], milestone: null })

  requestLog = []
  await expectPanelError(service.updateItem('acme', 'widgets', { number: 7, title: 'T', body: 'B', assignees: ['bad login'] }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
})

test('submitReview POSTs reviews and requires a body for request-changes', async () => {
  requestLog = []
  responder = async () => json({ id: 33, state: 'APPROVED', html_url: 'https://github.com/acme/widgets/pull/9#pullrequestreview-33' })
  const result = await service.submitReview('acme', 'widgets', { number: 9, event: 'APPROVE', body: '' })
  assert.equal(result.review.state, 'APPROVED')
  assert.equal(requestLog[0].init.method, 'POST')
  assert.equal(requestLog[0].url.pathname, '/repos/acme/widgets/pulls/9/reviews')
  assert.deepEqual(requestLog[0].body, { event: 'APPROVE' })

  requestLog = []
  await expectPanelError(service.submitReview('acme', 'widgets', { number: 9, event: 'REQUEST_CHANGES', body: '   ' }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
})

test('setPullDraft uses the GraphQL mutations and returns the resulting draft flag', async () => {
  requestLog = []
  responder = async (url, init) => {
    if (url.pathname === '/repos/acme/widgets/pulls/11') return json({ number: 11, node_id: 'PR_kwDOtest' })
    if (url.pathname === '/graphql') {
      const body = JSON.parse(init.body)
      assert.match(body.query, /convertPullRequestToDraft/)
      assert.deepEqual(body.variables, { id: 'PR_kwDOtest' })
      return json({ data: { convertPullRequestToDraft: { pullRequest: { isDraft: true } } } })
    }
    throw new Error('Unexpected request: ' + url.pathname)
  }
  const draft = await service.setPullDraft('acme', 'widgets', { number: 11, draft: true })
  assert.equal(draft.draft, true)
  assert.equal(requestLog.length, 2)

  requestLog = []
  responder = async (url, init) => {
    if (url.pathname === '/repos/acme/widgets/pulls/11') return json({ number: 11, node_id: 'PR_kwDOtest' })
    if (url.pathname === '/graphql') {
      const body = JSON.parse(init.body)
      assert.match(body.query, /markPullRequestReadyForReview/)
      return json({ data: { markPullRequestReadyForReview: { pullRequest: { isDraft: false } } } })
    }
    throw new Error('Unexpected request: ' + url.pathname)
  }
  const ready = await service.setPullDraft('acme', 'widgets', { number: 11, draft: false })
  assert.equal(ready.draft, false)
})

test('listWorkflows and dispatchWorkflow validate and POST the dispatch payload', async () => {
  requestLog = []
  responder = async () => json({ total_count: 2, workflows: [{ id: 123, name: 'CI', path: '.github/workflows/ci.yml', state: 'active' }, { id: 456, name: 'Release', path: '.github/workflows/release.yml', state: 'disabled_manually' }] })
  const workflows = await service.listWorkflows('acme', 'widgets')
  assert.equal(workflows.workflows.length, 2)
  assert.equal(workflows.workflows[0].id, 123)

  requestLog = []
  responder = async () => json(undefined, { status: 204 })
  const dispatched = await service.dispatchWorkflow('acme', 'widgets', { workflowId: 123, ref: 'main', inputs: { env: 'staging', count: 2 } })
  assert.equal(dispatched.dispatched, true)
  assert.equal(requestLog[0].url.pathname, '/repos/acme/widgets/actions/workflows/123/dispatches')
  assert.deepEqual(requestLog[0].body, { ref: 'main', inputs: { env: 'staging', count: '2' } })

  requestLog = []
  await expectPanelError(service.dispatchWorkflow('acme', 'widgets', { workflowId: '../bad', ref: 'main' }), 'bad-request', 400)
  await expectPanelError(service.dispatchWorkflow('acme', 'widgets', { workflowId: 123, ref: 'main', inputs: { 'badKey!': 'x' } }), 'bad-request', 400)
  assert.equal(requestLog.length, 0)
})

test('rerunFailedRun POSTs rerun-failed-jobs and mergePull forwards the expected head sha', async () => {
  requestLog = []
  responder = async () => json(undefined, { status: 204 })
  const result = await service.rerunFailedRun('acme', 'widgets', { runId: 55 })
  assert.deepEqual(result, { runId: 55, requested: true })
  assert.equal(requestLog[0].url.pathname, '/repos/acme/widgets/actions/runs/55/rerun-failed-jobs')

  requestLog = []
  responder = async () => json({ merged: true, sha: 'abc', message: 'ok' })
  await service.mergePull('acme', 'widgets', { number: 3, method: 'squash', sha: 'head-sha' })
  assert.deepEqual(requestLog[0].body, { merge_method: 'squash', sha: 'head-sha' })
})

test('getPullStatus aggregates mergeability, checks and latest reviews, and blocks unsafe merges', async () => {
  requestLog = []
  responder = async url => {
    if (url.pathname === '/repos/acme/widgets/pulls/10') return json({ number: 10, state: 'open', merged: false, draft: false, mergeable: true, mergeable_state: 'blocked', node_id: 'PR_x', head: { ref: 'fix', sha: 'abc' }, base: { ref: 'main' } })
    if (url.pathname === '/repos/acme/widgets/commits/abc/check-runs') return json({ check_runs: [{ status: 'completed', conclusion: 'success' }, { status: 'completed', conclusion: 'failure' }] })
    if (url.pathname === '/repos/acme/widgets/pulls/10/reviews') return json([{ user: { login: 'a' }, state: 'APPROVED' }, { user: { login: 'b' }, state: 'CHANGES_REQUESTED' }])
    throw new Error('Unexpected request: ' + url.pathname)
  }
  const blocked = await service.getPullStatus('acme', 'widgets', { number: 10 })
  assert.equal(blocked.status.mergeable, true)
  assert.equal(blocked.status.mergeableState, 'blocked')
  assert.equal(blocked.status.checks.state, 'failure')
  assert.equal(blocked.status.reviews.approved, 1)
  assert.equal(blocked.status.reviews.changesRequested, 1)
  assert.equal(blocked.status.canMerge, false)

  requestLog = []
  responder = async url => {
    if (url.pathname === '/repos/acme/widgets/pulls/10') return json({ number: 10, state: 'open', merged: false, draft: false, mergeable: true, mergeable_state: 'clean', node_id: 'PR_x', head: { ref: 'fix', sha: 'abc' }, base: { ref: 'main' } })
    if (url.pathname === '/repos/acme/widgets/commits/abc/check-runs') return json({ check_runs: [{ status: 'completed', conclusion: 'success' }] })
    if (url.pathname === '/repos/acme/widgets/pulls/10/reviews') return json([{ user: { login: 'a' }, state: 'APPROVED' }])
    throw new Error('Unexpected request: ' + url.pathname)
  }
  const ready = await service.getPullStatus('acme', 'widgets', { number: 10 })
  assert.equal(ready.status.checks.state, 'success')
  assert.equal(ready.status.reviews.approved, 1)
  assert.equal(ready.status.canMerge, true)
})

test('getRateLimit maps core/search/graphql resources', async () => {
  requestLog = []
  responder = async () => json({ resources: { core: { limit: 5000, remaining: 4999, reset: 1700000000 }, search: { limit: 30, remaining: 29, reset: 1700000001 }, graphql: { limit: 5000, remaining: 5000, reset: 1700000002 } } })
  const result = await service.getRateLimit()
  assert.deepEqual(result.rateLimit.core, { limit: 5000, remaining: 4999, reset: 1700000000 })
  assert.equal(result.rateLimit.search.remaining, 29)
  assert.equal(requestLog[0].url.pathname, '/rate_limit')
})

test('getRunDetail maps a run and its jobs/steps, tolerating unavailable jobs', async () => {
  requestLog = []
  responder = async url => {
    if (url.pathname === '/repos/acme/widgets/actions/runs/55') {
      return json({
        id: 55, name: 'CI', display_title: 'Fix the tests', run_number: 8, run_attempt: 2, event: 'push',
        status: 'completed', conclusion: 'failure', head_branch: 'fix', head_sha: 'abcdef1234567890', actor: { login: 'alice' },
        created_at: '2026-12-18T01:00:00Z', updated_at: '2026-12-18T01:05:00Z', run_started_at: '2026-12-18T01:01:00Z',
        html_url: 'https://github.com/acme/widgets/actions/runs/55',
      })
    }
    if (url.pathname === '/repos/acme/widgets/actions/runs/55/jobs') {
      const jobs = [{ id: 501, name: 'test', status: 'completed', conclusion: 'failure', started_at: '2026-12-18T01:01:00Z', completed_at: '2026-12-18T01:04:00Z', html_url: 'https://github.com/acme/widgets/actions/runs/55/job/501', steps: [{ number: 1, name: 'Set up job', status: 'completed', conclusion: 'success' }, { number: 2, name: 'Run tests', status: 'completed', conclusion: 'failure' }] }]
      return json({ total_count: 1, jobs })
    }
    throw new Error('Unexpected request: ' + url.pathname)
  }
  const result = await service.getRunDetail('acme', 'widgets', { runId: 55 })
  assert.equal(result.run.number, 8)
  assert.equal(result.run.attempt, 2)
  assert.equal(result.run.headSha, 'abcdef1')
  assert.equal(result.run.startedAt, '2026-12-18T01:01:00Z')
  assert.equal(result.jobs.length, 1)
  assert.equal(result.jobs[0].name, 'test')
  assert.equal(result.jobs[0].steps.length, 2)
  assert.equal(result.jobs[0].steps[1].name, 'Run tests')
  assert.equal(result.jobsUnavailable, false)
  assert.equal(requestLog.length, 2)

  requestLog = []
  responder = async url => {
    if (url.pathname === '/repos/acme/widgets/actions/runs/55') return json({ id: 55, name: 'CI', status: 'queued', run_number: 1, run_attempt: 1 })
    if (url.pathname === '/repos/acme/widgets/actions/runs/55/jobs') return json({ message: 'unavailable' }, { status: 502 })
    throw new Error('Unexpected request: ' + url.pathname)
  }
  const partial = await service.getRunDetail('acme', 'widgets', { runId: 55 })
  assert.equal(partial.jobs.length, 0)
  assert.equal(partial.jobsUnavailable, true)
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
  console.error(`FAIL: ${failed} of ${tests.length} extended operation tests failed`)
  process.exit(1)
}
console.log(`PASS: ${tests.length} extended operation tests`)
NODE
