#!/usr/bin/env bash
# Panel-data contract tests for dsh-github-panel.
# Run from anywhere: bash tests/panel-data.test.sh
# Uses only Node.js built-ins and a mocked global fetch; no token or network is needed.
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "FAIL: panel-data.test.sh requires Node.js on PATH" >&2
  exit 1
fi

node --input-type=module <<'NODE'
import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const { createGitHubPanelService } = await import(pathToFileURL(path.resolve('github.js')).href)

const TOKEN = 'test-token-0123456789abcdef'
const EMPTY_USER = { login: '', avatarUrl: '', htmlUrl: '' }
const ALICE = { login: 'alice', avatarUrl: 'https://avatars.example/alice.png', htmlUrl: 'https://github.com/alice' }
const BOB = { login: 'bob', avatarUrl: 'https://avatars.example/bob.png', htmlUrl: 'https://github.com/bob' }
const CAROL = { login: 'carol', avatarUrl: 'https://avatars.example/carol.png', htmlUrl: 'https://github.com/carol' }

const service = createGitHubPanelService({
  credentials: {
    async readRecord(key) {
      if (key === 'dsh-github-panel/token') return { payload: { token: TOKEN } }
      return undefined
    },
  },
})

// A minimal fetch Response stand-in: only the methods github.js reads.
function json(data, { status = 200, headers = {} } = {}) {
  const normalized = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]))
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: name => normalized[String(name).toLowerCase()] ?? null },
    async text() { return JSON.stringify(data) },
  }
}

let requestLog = []
let fetchResponder
globalThis.fetch = async (url, init = {}) => {
  const parsedUrl = new URL(String(url))
  requestLog.push({ url: parsedUrl, init })
  if (fetchResponder === undefined) throw new Error(`Unexpected request: ${parsedUrl}`)
  return await fetchResponder(parsedUrl, init)
}

const tests = []
function test(name, fn) { tests.push({ name, fn }) }

test('status maps the authenticated user and OAuth scopes', async () => {
  fetchResponder = async (url, init) => {
    assert.equal(url.href, 'https://api.github.com/user')
    assert.equal(init.method, 'GET')
    assert.equal(init.headers.Authorization, `Bearer ${TOKEN}`)
    return json(
      {
        login: 'octocat',
        name: 'The Octocat',
        avatar_url: 'https://avatars.example/octocat.png',
        html_url: 'https://github.com/octocat',
        public_repos: '8',
        ignored_field: 'not exposed to the panel',
      },
      { headers: { 'X-OAuth-Scopes': 'repo, read:user' } },
    )
  }

  assert.deepEqual(await service.status(), {
    connected: true,
    source: 'own',
    user: {
      login: 'octocat',
      name: 'The Octocat',
      avatarUrl: 'https://avatars.example/octocat.png',
      htmlUrl: 'https://github.com/octocat',
      publicRepos: 8,
    },
    scopes: ['repo', 'read:user'],
  })
})

test('listRepos maps every repository field and fills safe defaults', async () => {
  const fullRepo = {
    id: 101,
    full_name: 'acme/widgets',
    owner: { login: 'acme' },
    name: 'widgets',
    private: true,
    fork: true,
    archived: true,
    description: '  Build\u0000 fast  ',
    language: 'TypeScript',
    stargazers_count: '17',
    forks_count: 5,
    open_issues_count: 9,
    default_branch: 'main',
    pushed_at: '2026-01-02T03:04:05Z',
    updated_at: '2026-01-03T03:04:05Z',
    html_url: 'https://github.com/acme/widgets',
    extra_github_field: 'ignored',
  }
  const sparseRepo = {
    id: 102,
    full_name: '',
    owner: null,
    name: '',
    private: false,
    fork: false,
    archived: false,
    description: null,
    language: null,
    stargazers_count: null,
    forks_count: 'not-a-number',
    open_issues_count: undefined,
    default_branch: null,
    pushed_at: null,
    updated_at: undefined,
    html_url: null,
  }
  fetchResponder = async (url) => {
    assert.equal(url.origin, 'https://api.github.com')
    assert.equal(url.pathname, '/user/repos')
    assert.equal(url.searchParams.get('per_page'), '50')
    assert.equal(url.searchParams.get('sort'), 'pushed')
    assert.equal(url.searchParams.get('direction'), 'desc')
    assert.equal(url.searchParams.get('affiliation'), 'owner,collaborator,organization_member')
    return json([fullRepo, sparseRepo])
  }

  assert.deepEqual(await service.listRepos(), {
    repos: [
      {
        id: 101,
        fullName: 'acme/widgets',
        owner: 'acme',
        name: 'widgets',
        private: true,
        fork: true,
        archived: true,
        description: 'Build fast',
        language: 'TypeScript',
        stars: 17,
        forks: 5,
        openIssues: 9,
        defaultBranch: 'main',
        pushedAt: '2026-01-02T03:04:05Z',
        updatedAt: '2026-01-03T03:04:05Z',
        htmlUrl: 'https://github.com/acme/widgets',
      },
      {
        id: 102,
        fullName: '',
        owner: '',
        name: '',
        private: false,
        fork: false,
        archived: false,
        description: '',
        language: '',
        stars: 0,
        forks: 0,
        openIssues: 0,
        defaultBranch: '',
        pushedAt: null,
        updatedAt: null,
        htmlUrl: '',
      },
    ],
    truncated: false,
  })
})

test('listRepos marks a 50-repository response as truncated', async () => {
  const repos = Array.from({ length: 50 }, (_, index) => ({
    id: index + 1,
    full_name: `acme/repo-${index + 1}`,
    owner: { login: 'acme' },
    name: `repo-${index + 1}`,
  }))
  fetchResponder = async () => json(repos)

  const result = await service.listRepos()
  assert.equal(result.repos.length, 50)
  assert.equal(result.repos[0].fullName, 'acme/repo-1')
  assert.equal(result.repos[49].fullName, 'acme/repo-50')
  assert.equal(result.truncated, true)
})

test('listIssues maps issues, filters pull requests, and dedupes/caps labels', async () => {
  const fullIssue = {
    number: 7,
    title: '  Fix\u0000 issue  ',
    state: 'closed',
    user: { login: 'alice', avatar_url: ALICE.avatarUrl, html_url: ALICE.htmlUrl },
    comments: '3',
    labels: [
      { name: 'bug' },
      { name: 'bug' },
      'docs',
      { name: '' },
      null,
      { name: 'help wanted' },
      { name: 'one' },
      { name: 'two' },
      { name: 'three' },
      { name: 'four' },
    ],
    created_at: '2026-03-01T01:02:03Z',
    updated_at: '2026-03-02T01:02:03Z',
    html_url: 'https://github.com/acme/widgets/issues/7',
    extra_github_field: 'ignored',
  }
  const mirroredPull = {
    number: 8,
    title: 'Pull request mirrored by the issues endpoint',
    state: 'open',
    pull_request: { url: 'https://api.github.com/repos/acme/widgets/pulls/8' },
  }
  const sparseIssue = {
    number: '9',
    title: 123,
    user: null,
    comments: null,
    labels: 'bug',
    created_at: '2026-03-03T00:00:00Z',
    updated_at: undefined,
    html_url: null,
  }
  fetchResponder = async (url) => {
    assert.equal(url.pathname, '/repos/acme/widgets/issues')
    assert.equal(url.searchParams.get('state'), 'open')
    assert.equal(url.searchParams.get('page'), '1')
    assert.equal(url.searchParams.get('per_page'), '30')
    assert.equal(url.searchParams.get('sort'), 'updated')
    assert.equal(url.searchParams.get('direction'), 'desc')
    return json([fullIssue, mirroredPull, sparseIssue])
  }

  assert.deepEqual(await service.listIssues('acme', 'widgets'), {
    items: [
      {
        number: 7,
        title: 'Fix issue',
        state: 'closed',
        user: ALICE,
        comments: 3,
        labels: ['bug', 'docs', 'help wanted', 'one', 'two', 'three'],
        createdAt: '2026-03-01T01:02:03Z',
        updatedAt: '2026-03-02T01:02:03Z',
        htmlUrl: 'https://github.com/acme/widgets/issues/7',
      },
      {
        number: 9,
        title: '',
        state: 'open',
        user: EMPTY_USER,
        comments: 0,
        labels: [],
        createdAt: '2026-03-03T00:00:00Z',
        updatedAt: '2026-03-03T00:00:00Z',
        htmlUrl: '',
      },
    ],
    page: 1,
    hasMore: false,
    state: 'open',
  })
})

test('listIssues advances past PR-only pages and reports the fetched page', async () => {
  fetchResponder = async (url) => {
    const page = url.searchParams.get('page')
    if (page === '1') {
      return json(
        [
          { number: 100, title: 'Merge main', pull_request: {} },
          { number: 101, title: 'Another pull request', pull_request: {} },
        ],
        { headers: { link: '<https://api.github.com/repos/acme/widgets/issues?page=2>; rel="next"' } },
      )
    }
    if (page === '2') {
      return json(
        [{ number: 12, title: 'Actual issue', state: 'open' }],
        { headers: { link: '<https://api.github.com/repos/acme/widgets/issues?page=3>; rel="last"' } },
      )
    }
    throw new Error(`Unexpected issues page: ${page}`)
  }

  assert.deepEqual(await service.listIssues('acme', 'widgets'), {
    items: [
      {
        number: 12,
        title: 'Actual issue',
        state: 'open',
        user: EMPTY_USER,
        comments: 0,
        labels: [],
        createdAt: null,
        updatedAt: null,
        htmlUrl: '',
      },
    ],
    page: 2,
    hasMore: false,
    state: 'open',
  })
  assert.deepEqual(requestLog.map(({ url }) => url.searchParams.get('page')), ['1', '2'])
})

test('listPulls maps pull fields and aggregates comments and review comments', async () => {
  const fullPull = {
    number: 42,
    title: '  Add\u0000 feature  ',
    state: 'closed',
    draft: true,
    merged_at: '2026-04-02T10:00:00Z',
    user: { login: 'bob', avatar_url: BOB.avatarUrl, html_url: BOB.htmlUrl },
    comments: '2',
    review_comments: '3',
    labels: [{ name: 'enhancement' }, 'docs', { name: 'enhancement' }],
    head: { ref: 'feature/test' },
    base: { ref: 'main' },
    created_at: '2026-04-01T10:00:00Z',
    updated_at: '2026-04-02T10:00:00Z',
    html_url: 'https://github.com/acme/widgets/pull/42',
    extra_github_field: 'ignored',
  }
  const sparsePull = {
    number: '43',
    title: 'WIP',
    draft: 0,
    merged_at: null,
    user: null,
    comments: null,
    review_comments: '4',
    labels: null,
    head: { ref: 123 },
    base: null,
    created_at: '2026-05-01T10:00:00Z',
    updated_at: null,
    html_url: undefined,
  }
  fetchResponder = async (url) => {
    assert.equal(url.pathname, '/repos/acme/widgets/pulls')
    assert.equal(url.searchParams.get('state'), 'closed')
    assert.equal(url.searchParams.get('page'), '2')
    assert.equal(url.searchParams.get('per_page'), '30')
    assert.equal(url.searchParams.get('sort'), 'updated')
    assert.equal(url.searchParams.get('direction'), 'desc')
    return json(
      [fullPull, sparsePull],
      { headers: { link: '<https://api.github.com/repos/acme/widgets/pulls?page=3>; rel="next"' } },
    )
  }

  assert.deepEqual(await service.listPulls('acme', 'widgets', { state: 'closed', page: '2' }), {
    items: [
      {
        number: 42,
        title: 'Add feature',
        state: 'closed',
        draft: true,
        mergedAt: '2026-04-02T10:00:00Z',
        user: BOB,
        comments: 5,
        labels: ['enhancement', 'docs'],
        head: 'feature/test',
        base: 'main',
        createdAt: '2026-04-01T10:00:00Z',
        updatedAt: '2026-04-02T10:00:00Z',
        htmlUrl: 'https://github.com/acme/widgets/pull/42',
      },
      {
        number: 43,
        title: 'WIP',
        state: 'open',
        draft: false,
        mergedAt: null,
        user: EMPTY_USER,
        comments: 4,
        labels: [],
        head: '',
        base: '',
        createdAt: '2026-05-01T10:00:00Z',
        updatedAt: '2026-05-01T10:00:00Z',
        htmlUrl: '',
      },
    ],
    page: 2,
    hasMore: true,
    state: 'closed',
  })
})

test('listRuns maps workflow runs, shortens SHA, and derives pagination', async () => {
  const fullRun = {
    id: 9001,
    name: '  CI\u0000 Pipeline  ',
    display_title: '  Build\u0000 main  ',
    run_number: '12',
    run_attempt: '3',
    event: 'push',
    status: 'completed',
    conclusion: 'success',
    head_branch: 'main',
    head_sha: 'abcdef0123456789abcdef0123456789abcdef01',
    actor: { login: 'carol', avatar_url: CAROL.avatarUrl, html_url: CAROL.htmlUrl },
    created_at: '2026-06-01T00:00:00Z',
    updated_at: '2026-06-01T00:05:00Z',
    html_url: 'https://github.com/acme/widgets/actions/runs/9001',
    extra_github_field: 'ignored',
  }
  const sparseRun = {
    id: 9002,
    name: null,
    display_title: null,
    run_number: null,
    run_attempt: 0,
    event: null,
    status: null,
    conclusion: null,
    head_branch: null,
    head_sha: 1234567,
    actor: null,
    triggering_actor: { login: 'dave', avatar_url: null, html_url: 'https://github.com/dave' },
    created_at: '2026-06-02T00:00:00Z',
    updated_at: null,
    run_started_at: '2026-06-02T00:01:00Z',
    html_url: null,
  }
  fetchResponder = async (url) => {
    assert.equal(url.pathname, '/repos/acme/widgets/actions/runs')
    assert.equal(url.searchParams.get('per_page'), '20')
    assert.equal(url.searchParams.get('page'), '1')
    return json({ total_count: 45, workflow_runs: [fullRun, sparseRun] })
  }

  assert.deepEqual(await service.listRuns('acme', 'widgets'), {
    items: [
      {
        id: 9001,
        name: 'CI Pipeline',
        title: 'Build main',
        number: 12,
        attempt: 3,
        event: 'push',
        status: 'completed',
        conclusion: 'success',
        branch: 'main',
        sha: 'abcdef0',
        actor: CAROL,
        createdAt: '2026-06-01T00:00:00Z',
        updatedAt: '2026-06-01T00:05:00Z',
        htmlUrl: 'https://github.com/acme/widgets/actions/runs/9001',
      },
      {
        id: 9002,
        name: 'Workflow',
        title: '',
        number: 0,
        attempt: 1,
        event: '',
        status: '',
        conclusion: '',
        branch: '',
        sha: '',
        actor: { login: 'dave', avatarUrl: '', htmlUrl: 'https://github.com/dave' },
        createdAt: '2026-06-02T00:00:00Z',
        updatedAt: '2026-06-02T00:01:00Z',
        htmlUrl: '',
      },
    ],
    page: 1,
    totalCount: 45,
    hasMore: true,
  })
})

test('listRuns falls back to the returned run count when total_count is absent', async () => {
  fetchResponder = async () => json({ workflow_runs: [{ id: 77, name: 'Solo' }] })

  const result = await service.listRuns('acme', 'widgets', { page: '3' })
  assert.equal(result.page, 3)
  assert.equal(result.totalCount, 1)
  assert.equal(result.hasMore, false)
  assert.equal(result.items.length, 1)
  assert.equal(result.items[0].name, 'Solo')
})

test('mapping caps long text fields with an ellipsis', async () => {
  fetchResponder = async (url) => {
    switch (url.pathname) {
      case '/repos/acme/widgets':
        return json({ id: 1, full_name: 'acme/widgets', name: 'widgets', description: 'd'.repeat(300) })
      case '/repos/acme/widgets/issues':
        return json([{ number: 1, title: 'i'.repeat(400) }])
      case '/repos/acme/widgets/pulls':
        return json([{ number: 2, title: 'p'.repeat(400) }])
      case '/repos/acme/widgets/actions/runs':
        return json({ total_count: 1, workflow_runs: [{ id: 3, name: 'n'.repeat(200), display_title: 't'.repeat(300) }] })
      default:
        throw new Error(`Unexpected request: ${url}`)
    }
  }

  const { repo } = await service.getRepo('acme', 'widgets')
  assert.equal(repo.description, `${'d'.repeat(280)}…`)
  const { items: issues } = await service.listIssues('acme', 'widgets')
  assert.equal(issues[0].title, `${'i'.repeat(300)}…`)
  const { items: pulls } = await service.listPulls('acme', 'widgets')
  assert.equal(pulls[0].title, `${'p'.repeat(300)}…`)
  const { items: runs } = await service.listRuns('acme', 'widgets')
  assert.equal(runs[0].name, `${'n'.repeat(120)}…`)
  assert.equal(runs[0].title, `${'t'.repeat(240)}…`)
})

let failed = 0
for (const [index, { name, fn }] of tests.entries()) {
  requestLog = []
  fetchResponder = undefined
  try {
    await fn()
    console.log(`ok ${index + 1} - ${name}`)
  } catch (error) {
    failed += 1
    console.error(`not ok ${index + 1} - ${name}`)
    console.error(error && error.stack ? error.stack : error)
  }
}

if (failed > 0) {
  console.error(`FAIL: ${failed} of ${tests.length} panel data tests failed`)
  process.exit(1)
}
console.log(`PASS: ${tests.length} panel data mapping tests`)
NODE
