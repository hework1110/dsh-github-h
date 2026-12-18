// UI interaction tests for dsh-github-h (v1.2).
// Uses jsdom + React devDependencies. Runs with: npm run test:ui
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'

const here = path.dirname(fileURLToPath(import.meta.url))
const clientSource = fs.readFileSync(path.resolve(here, '..', 'client.js'), 'utf8')

const now = '2026-12-18T02:00:00Z'
let failures = 0

function makeResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      if (data === undefined) throw new Error('no json')
      return data
    },
  }
}

function clone(value) { return JSON.parse(JSON.stringify(value)) }

function createApi(options = {}) {
  const state = {
    source: options.source || 'own',
    issues: options.issues || [
      { number: 1, title: 'Fix login', state: 'open', user: { login: 'alice' }, comments: 1, labels: ['bug'], createdAt: now, updatedAt: now, htmlUrl: 'https://github.com/o/r/issues/1' },
    ],
    pulls: options.pulls || [
      { number: 7, title: 'Add feature', state: 'open', draft: false, mergedAt: null, user: { login: 'bob' }, comments: 0, labels: [], head: 'feat', base: 'main', createdAt: now, updatedAt: now, htmlUrl: 'https://github.com/o/r/pull/7' },
    ],
    runs: options.runs || [
      { id: 123, name: 'CI', title: 'CI run', number: 5, status: 'completed', conclusion: 'failure', branch: 'main', event: 'push', updatedAt: now, htmlUrl: 'https://github.com/o/r/actions/runs/123' },
    ],
    pullStatus: {
      7: options.pullStatus || {
        number: 7, state: 'open', merged: false, mergedAt: null, draft: false, mergeable: true, mergeableState: 'blocked',
        nodeId: 'PR_x', head: 'feat', base: 'main', headSha: 'headsha',
        checks: { state: 'failure', total: 1, failing: 1, pending: 0, passing: 0 },
        reviews: { approved: 0, changesRequested: 1, commented: 0, total: 1, available: true },
        canMerge: false,
      },
    },
    requestLog: [],
    detail: new Map(),
    comments: new Map([[1, [{ id: 11, user: { login: 'bob' }, body: 'Thanks for the fix', createdAt: now, updatedAt: now, htmlUrl: 'https://github.com/o/r/issues/1#issuecomment-11' }]]]),
    timeline: new Map([[1, [{ event: 'closed', actor: { login: 'bob' }, createdAt: now }, { event: 'labeled', actor: { login: 'alice' }, createdAt: now, label: 'bug' }]]]),
  }

  function defaultDetail(number, isPull) {
    if (isPull) {
      const pull = state.pulls.find(item => item.number === number)
      return {
        number, isPull: true, title: pull ? pull.title : 'PR ' + number, state: pull ? pull.state : 'open', stateReason: null,
        body: 'PR body for #' + number, user: { login: 'bob' }, labels: pull ? pull.labels : ['feature'], assignees: [{ login: 'bob' }],
        milestone: { number: 3, title: 'v1.2', state: 'open' }, commentsCount: 1, createdAt: now, updatedAt: now, closedAt: null,
        htmlUrl: 'https://github.com/o/r/pull/' + number, nodeId: 'PR_x', comments: state.comments.get(number) || [],
        timeline: [{ event: 'review_requested', actor: { login: 'bob' }, createdAt: now }, { event: 'committed', actor: { login: 'bob' }, createdAt: now, commitId: 'abc1234' }],
        pull: { draft: Boolean(pull && pull.draft), merged: Boolean(pull && pull.mergedAt), mergedAt: pull ? pull.mergedAt : null, mergeable: true, mergeableState: 'clean', head: 'feat', base: 'main', headSha: 'headsha', additions: 12, deletions: 3, changedFiles: 2 },
      }
    }
    const issue = state.issues.find(item => item.number === number)
    return {
      number, isPull: false, title: issue ? issue.title : 'Issue ' + number, state: issue ? issue.state : 'open', stateReason: null,
      body: 'Issue body for #' + number, user: { login: 'alice' }, labels: issue ? issue.labels : [], assignees: [],
      milestone: null, commentsCount: 1, createdAt: now, updatedAt: now, closedAt: null,
      htmlUrl: 'https://github.com/o/r/issues/' + number, nodeId: '', comments: state.comments.get(number) || [],
      timeline: state.timeline.get(number) || [{ event: 'closed', actor: { login: 'bob' }, createdAt: now }], pull: null,
    }
  }

  function handleGet(pathname, query) {
    if (pathname === 'status') {
      return makeResponse({ ok: true, connected: true, source: state.source, user: { login: 'tester', name: 'Tester', avatarUrl: '', htmlUrl: 'https://github.com/tester', publicRepos: 1 } })
    }
    if (pathname === 'repos') {
      return makeResponse({ ok: true, repos: [{ fullName: 'o/r', description: 'Demo repo', private: false, stars: 1, forks: 0, language: 'JavaScript', defaultBranch: 'main', htmlUrl: 'https://github.com/o/r', pushedAt: now }] })
    }
    if (pathname === 'repo') {
      return makeResponse({ ok: true, repo: { fullName: 'o/r', description: 'Demo repo', private: false, stars: 1, forks: 0, language: 'JavaScript', defaultBranch: 'main', htmlUrl: 'https://github.com/o/r', pushedAt: now } })
    }
    if (pathname === 'issues') {
      const filter = query.get('state') || 'open'
      const search = (query.get('query') || '').toLowerCase()
      const items = state.issues.filter(item => (filter === 'all' || item.state === filter) && (search === '' || item.title.toLowerCase().includes(search)))
      return makeResponse({ ok: true, items: clone(items), page: 1, hasMore: false, totalCount: items.length, filtered: search !== '' })
    }
    if (pathname === 'pulls') {
      const filter = query.get('state') || 'open'
      const items = state.pulls.filter(item => filter === 'all' || (filter === 'open' ? item.state === 'open' && !item.mergedAt : item.state === 'closed' || Boolean(item.mergedAt)))
      return makeResponse({ ok: true, items: clone(items), page: 1, hasMore: false })
    }
    if (pathname === 'pulls/statuses') {
      const numbers = (query.get('numbers') || '').split(',').map(Number).filter(Boolean)
      return makeResponse({ ok: true, statuses: numbers.map(number => state.pullStatus[number]).filter(Boolean) })
    }
    if (pathname === 'pulls/status') {
      const number = Number(query.get('number'))
      return makeResponse({ ok: true, status: state.pullStatus[number] })
    }
    if (pathname === 'detail') {
      const number = Number(query.get('number'))
      return makeResponse({ ok: true, detail: clone(state.detail.get(number) || defaultDetail(number, number === 7)) })
    }
    if (pathname === 'runs') {
      return makeResponse({ ok: true, items: clone(state.runs), page: 1, totalCount: state.runs.length, hasMore: false })
    }
    if (pathname === 'run-detail') {
      const runId = Number(query.get('runId'))
      const run = state.runs.find(item => item.id === runId) || state.runs[0]
      return makeResponse({
        ok: true,
        run: { ...clone(run), startedAt: now, headSha: 'abc1234', attempt: 1, actor: { login: 'tester' } },
        jobs: [{ id: 1, name: 'test', status: 'completed', conclusion: 'failure', steps: [{ number: 1, name: 'Set up job', status: 'completed', conclusion: 'success' }, { number: 2, name: 'Run tests', status: 'completed', conclusion: 'failure' }] }],
        jobsUnavailable: false,
      })
    }
    if (pathname === 'workflows') {
      return makeResponse({ ok: true, workflows: [{ id: 123, name: 'CI', path: '.github/workflows/ci.yml', state: 'active' }] })
    }
    if (pathname === 'rate-limit') {
      return makeResponse({ ok: true, rateLimit: { core: { limit: 5000, remaining: 4999, reset: 1700000000 }, search: { limit: 30, remaining: 29, reset: 1700000000 }, graphql: { limit: 5000, remaining: 5000, reset: 1700000000 } } })
    }
    throw new Error('Unexpected GET ' + pathname + '?' + query.toString())
  }

  function handlePost(pathname, body) {
    if (pathname === 'issues/create') {
      const created = { number: 99, title: body.title, state: 'open', user: { login: 'tester' }, comments: 0, labels: [], createdAt: now, updatedAt: now, htmlUrl: 'https://github.com/o/r/issues/99' }
      state.issues.unshift(created)
      return makeResponse({ ok: true, issue: { number: 99, title: body.title, state: 'open', htmlUrl: created.htmlUrl } })
    }
    if (pathname === 'issues/comment') {
      return makeResponse({ ok: true, comment: { id: 500, htmlUrl: 'https://github.com/o/r/issues/' + body.number + '#issuecomment-500' } })
    }
    if (pathname === 'issues/state') {
      const item = state.issues.find(issue => issue.number === body.number) || state.pulls.find(pull => pull.number === body.number)
      if (item) item.state = body.state
      return makeResponse({ ok: true, number: body.number, state: body.state })
    }
    if (pathname === 'issues/update') {
      const item = state.issues.find(issue => issue.number === body.number) || state.pulls.find(pull => pull.number === body.number)
      if (item) { item.title = body.title; item.labels = body.labels }
      const detail = state.detail.get(body.number) || defaultDetail(body.number, body.isPull)
      detail.title = body.title; detail.body = body.body; detail.labels = body.labels
      state.detail.set(body.number, detail)
      return makeResponse({ ok: true, updated: true, number: body.number })
    }
    if (pathname === 'pulls/merge') {
      const pull = state.pulls.find(item => item.number === body.number)
      if (pull) { pull.mergedAt = now; pull.state = 'closed' }
      state.pullStatus[body.number] = { ...state.pullStatus[body.number], merged: true, mergedAt: now, canMerge: false, state: 'closed' }
      return makeResponse({ ok: true, merged: true, sha: 'merge-sha', message: 'merged' })
    }
    if (pathname === 'pulls/review') {
      return makeResponse({ ok: true, review: { id: 600, state: body.event, htmlUrl: 'https://github.com/o/r/pull/' + body.number + '#pullrequestreview-600' } })
    }
    if (pathname === 'pulls/draft') {
      const pull = state.pulls.find(item => item.number === body.number)
      if (pull) pull.draft = Boolean(body.draft)
      return makeResponse({ ok: true, number: body.number, draft: Boolean(body.draft) })
    }
    if (pathname === 'workflows/dispatch') {
      return makeResponse({ ok: true, dispatched: true, workflowId: Number(body.workflowId), ref: body.ref })
    }
    if (pathname === 'runs/rerun' || pathname === 'runs/rerun-failed' || pathname === 'runs/cancel') {
      return makeResponse({ ok: true, runId: body.runId, requested: true })
    }
    throw new Error('Unexpected POST ' + pathname)
  }

  async function fetchMock(input, init = {}) {
    const url = new URL(String(input))
    const pathname = url.pathname.split('/dsh-github-h/api/')[1] || ''
    const body = init.body === undefined ? undefined : JSON.parse(init.body)
    state.requestLog.push({ method: init.method || 'GET', pathname, query: url.searchParams, body })
    if ((init.method || 'GET') === 'GET') return handleGet(pathname, url.searchParams)
    if (init.headers && init.headers['x-dsh-github-h'] !== '1') return makeResponse({ ok: false, error: { code: 'bad-request', message: 'missing header' } }, 400)
    return handlePost(pathname, body)
  }

  return { state, fetch: fetchMock }
}

async function mount(tMode = 'key', apiOptions = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://127.0.0.1:62860/', pretendToBeVisual: true })
  const previous = { window: globalThis.window, document: globalThis.document, localStorage: globalThis.localStorage, HTMLElement: globalThis.HTMLElement, HTMLInputElement: globalThis.HTMLInputElement, HTMLTextAreaElement: globalThis.HTMLTextAreaElement, HTMLSelectElement: globalThis.HTMLSelectElement, Node: globalThis.Node, Event: globalThis.Event, MouseEvent: globalThis.MouseEvent, KeyboardEvent: globalThis.KeyboardEvent, fetch: globalThis.fetch }
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  globalThis.localStorage = dom.window.localStorage
  globalThis.HTMLElement = dom.window.HTMLElement
  globalThis.HTMLInputElement = dom.window.HTMLInputElement
  globalThis.HTMLTextAreaElement = dom.window.HTMLTextAreaElement
  globalThis.HTMLSelectElement = dom.window.HTMLSelectElement
  globalThis.Node = dom.window.Node
  globalThis.Event = dom.window.Event
  globalThis.MouseEvent = dom.window.MouseEvent
  globalThis.KeyboardEvent = dom.window.KeyboardEvent
  globalThis.IS_REACT_ACT_ENVIRONMENT = true

  const api = createApi(apiOptions)
  globalThis.fetch = api.fetch
  dom.window.fetch = api.fetch

  const React = (await import('react')).default
  const { createRoot } = await import('react-dom/client')
  const act = React.act
  const h = React.createElement

  let modDef
  dom.window.__ModuleLoader__ = { load(def) { modDef = def } }
  dom.window.eval(clientSource)
  assert.equal(modDef.id, 'dsh-github-h')

  const dictionaries = {}
  let Workbench
  const locale = {
    bind() { return (key) => key },
    register(namespace, dicts) { dictionaries[namespace] = dicts },
  }
  const ctx = {
    effect(fn) { fn() },
    locale,
    sidebarRightTabs: { register() { return () => {} } },
    slots: {
      inject(name, factory) { try { factory() } catch {} return () => {} },
      register(options, component) { if (options && options.name === 'sidebar.right.pane.tab') Workbench = component; return () => {} },
    },
    sidebarRight: { openTabs: { subscribe() { return () => {} }, getSnapshot() { return [] } }, openTab() {} },
  }
  const exported = modDef.factory((name) => {
    if (name === 'react') return React
    throw new Error('Unexpected module: ' + name)
  })
  exported.apply(ctx)
  assert.ok(Workbench, 'Workbench component registered')
  assert.ok(dictionaries['dsh-github-h'] && dictionaries['dsh-github-h'].zh && dictionaries['dsh-github-h'].en, 'dictionaries registered')
  const dict = tMode === 'en' ? dictionaries['dsh-github-h'].en : null
  const t = tMode === 'en' ? (key) => (dict[key] !== undefined ? dict[key] : key) : (key) => key

  const container = dom.window.document.getElementById('root')
  const root = createRoot(container)
  const consoleErrors = []
  const originalError = console.error
  console.error = (...args) => { consoleErrors.push(args.map(String).join(' ')); }
  await act(async () => {
    root.render(h(Workbench, { t }))
  })
  await flush(act)

  async function flush(actFn) {
    for (let i = 0; i < 12; i += 1) {
      await actFn(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
    }
  }

  async function waitFor(check, label = 'condition', timeout = 2500) {
    const started = Date.now()
    while (Date.now() - started < timeout) {
      if (check()) return true
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 10)) })
    }
    throw new Error('Timed out waiting for ' + label + '\nCurrent text:\n' + container.textContent.slice(0, 1500))
  }

  function findText(text, selector = 'button,a') {
    return [...container.querySelectorAll(selector)].find(el => [el.textContent || '', el.getAttribute('aria-label') || '', el.getAttribute('title') || ''].join(' ').includes(text)) || null
  }

  async function click(el) {
    assert.ok(el, 'element to click exists')
    await act(async () => { el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true })) })
    await flush(act)
  }

  async function setInput(el, value) {
    assert.ok(el, 'input exists')
    await act(async () => {
      const proto = el.tagName === 'TEXTAREA' ? dom.window.HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? dom.window.HTMLSelectElement.prototype : dom.window.HTMLInputElement.prototype
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set
      setter.call(el, value)
      el.dispatchEvent(new dom.window.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
    })
  }

  return {
    dom, container, api, state: api.state, t, dict, React, h, act, act_flush: () => flush(act), waitFor, click, setInput, findText,
    consoleErrors,
    async close() {
      await act(async () => { root.unmount() })
      console.error = originalError
      dom.window.close()
      Object.assign(globalThis, previous)
    },
  }
}

const tests = []
function test(name, fn) { tests.push({ name, fn }) }

test('issues list renders actions; PR readiness blocks merge; detail opens and edit updates', async () => {
  const ui = await mount('key')
  try {
    await ui.waitFor(() => ui.container.querySelector('.ghp-list'), 'issue list')
    assert.match(ui.container.textContent, /Fix login/)
    assert.ok(ui.findText('actionComment'))
    assert.ok(ui.findText('actionClose'))
    assert.ok(ui.findText('newIssue'))
    assert.match(ui.container.textContent, /4999 \/ 5000/)

    await ui.click(ui.findText('tabPulls'))
    await ui.waitFor(() => ui.container.querySelectorAll('.ghp-item').length === 1 && ui.container.textContent.includes('mergeStateBlocked'), 'PR readiness')
    assert.match(ui.container.textContent, /mergeChecksFailure/)
    assert.match(ui.container.textContent, /mergeChangesRequested 1/)
    const mergeBtn = ui.findText('actionMerge')
    assert.ok(mergeBtn && mergeBtn.disabled === true, 'blocked merge button is disabled')

    await ui.click(ui.container.querySelector('.ghp-item-main'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-detail'), 'detail view')
    assert.match(ui.container.textContent, /PR body for #7/)
    assert.match(ui.container.textContent, /Thanks for the fix|PR body/)
    assert.match(ui.container.textContent, /timelineReviewRequested|timelineReviewRequested/)
    assert.match(ui.container.textContent, /#3 v1\.2/)

    await ui.click(ui.findText('actionEdit'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'edit panel')
    await ui.setInput(ui.container.querySelector('input[placeholder="issueTitlePlaceholder"]'), 'Updated PR title')
    await ui.setInput(ui.container.querySelector('input[placeholder="editLabelsPlaceholder"]'), 'bug, p1')
    await ui.click(ui.findText('editSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeUpdated'), 'edit notice')
    const updateReq = ui.state.requestLog.find(req => req.pathname === 'issues/update')
    assert.ok(updateReq, 'issues/update requested')
    assert.equal(updateReq.body.title, 'Updated PR title')
    assert.deepEqual(updateReq.body.labels, ['bug', 'p1'])
    assert.equal(updateReq.body.isPull, true)
    await ui.waitFor(() => ui.container.textContent.includes('Updated PR title') && ui.container.querySelector('.ghp-detail'), 'detail refreshed')
    assert.equal(ui.consoleErrors.length, 0, ui.consoleErrors.join('\n'))
  } finally { await ui.close() }
})

test('search/filter sends query; create issue, comment and close update the list; history records writes', async () => {
  const ui = await mount('key')
  try {
    await ui.waitFor(() => ui.container.querySelector('.ghp-list'), 'issue list')
    await ui.click(ui.findText('filterToggle'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-filter-panel'), 'filter panel')
    await ui.setInput(ui.container.querySelector('input[placeholder="searchPlaceholder"]'), 'login')
    await ui.click(ui.findText('filterApply'))
    await ui.waitFor(() => ui.state.requestLog.some(req => req.pathname === 'issues' && req.query.get('query') === 'login'), 'filter request')
    const filteredReq = ui.state.requestLog.find(req => req.pathname === 'issues' && req.query.get('query') === 'login')
    assert.equal(filteredReq.query.get('sort'), 'updated')

    await ui.click(ui.findText('filterToggle'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-filter-panel'), 'filter panel again')
    await ui.click(ui.findText('filterClear'))
    await ui.waitFor(() => ui.container.querySelectorAll('.ghp-item').length === 1, 'cleared list')

    await ui.click(ui.findText('newIssue'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'create panel')
    await ui.setInput(ui.container.querySelector('input[placeholder="issueTitlePlaceholder"]'), 'New test issue')
    await ui.setInput(ui.container.querySelector('textarea[placeholder="issueBodyPlaceholder"]'), 'Body text')
    await ui.click(ui.findText('createIssueSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeIssueCreated'), 'create notice')
    const createReq = ui.state.requestLog.find(req => req.pathname === 'issues/create')
    assert.deepEqual(createReq.body, { owner: 'o', repo: 'r', title: 'New test issue', body: 'Body text' })
    await ui.waitFor(() => ui.container.querySelectorAll('.ghp-item').length === 2, 'optimistic new issue')

    let firstCard = ui.container.querySelector('.ghp-item')
    assert.match(firstCard.textContent, /New test issue/)
    await ui.click([...firstCard.querySelectorAll('button')].find(button => button.textContent.includes('actionComment')))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'comment panel')
    await ui.setInput(ui.container.querySelector('textarea[placeholder="commentPlaceholder"]'), 'Nice work')
    await ui.click(ui.findText('commentSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeCommentAdded'), 'comment notice')
    const commentReq = ui.state.requestLog.find(req => req.pathname === 'issues/comment')
    assert.deepEqual(commentReq.body, { owner: 'o', repo: 'r', number: 99, body: 'Nice work' })
    await ui.waitFor(() => ui.container.textContent.includes('1 commentsSuffix') || ui.container.textContent.includes('commentsSuffixOne'), 'comment count update')

    firstCard = ui.container.querySelector('.ghp-item')
    await ui.click([...firstCard.querySelectorAll('button')].find(button => button.textContent.includes('actionClose')))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'close panel')
    await ui.click(ui.findText('closeSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeClosed'), 'close notice')
    assert.equal(ui.state.requestLog.filter(req => req.pathname === 'issues/state').pop().body.state, 'closed')
    await ui.waitFor(() => ui.container.querySelectorAll('.ghp-item').length === 1, 'optimistic removal from open list')
    assert.match(ui.container.textContent, /Fix login/)

    await ui.click(ui.findText('accountSettings'))
    await ui.waitFor(() => ui.container.textContent.includes('auditTitle'), 'audit section')
    assert.match(ui.container.textContent, /noticeClosed #99/)
    assert.match(ui.container.textContent, /noticeCommentAdded #99/)
    assert.match(ui.container.textContent, /noticeIssueCreated #99/)
    assert.equal(ui.consoleErrors.length, 0, ui.consoleErrors.join('\n'))
  } finally { await ui.close() }
})

test('PR review, draft toggle, merge confirmation and Actions dispatch/rerunFailed work', async () => {
  const ui = await mount('key')
  try {
    await ui.waitFor(() => ui.container.querySelector('.ghp-list'), 'issue list')
    await ui.click(ui.findText('tabPulls'))
    await ui.waitFor(() => ui.container.querySelectorAll('.ghp-item').length === 1, 'pull list')
    await ui.click(ui.container.querySelector('.ghp-item-main'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-detail'), 'PR detail')

    await ui.click(ui.findText('actionReview'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'review panel')
    const reviewSelect = ui.container.querySelector('.ghp-action-panel select')
    await ui.setInput(reviewSelect, 'APPROVE')
    await ui.setInput(ui.container.querySelector('.ghp-action-panel textarea'), 'Looks good')
    await ui.click(ui.findText('reviewSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeReviewSubmitted'), 'review notice')
    const reviewReq = ui.state.requestLog.find(req => req.pathname === 'pulls/review')
    assert.deepEqual(reviewReq.body, { owner: 'o', repo: 'r', number: 7, event: 'APPROVE', body: 'Looks good' })

    await ui.click(ui.findText('actionDraft'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'draft panel')
    await ui.click(ui.findText('draftSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeDraftChanged'), 'draft notice')
    assert.equal(ui.state.requestLog.find(req => req.pathname === 'pulls/draft').body.draft, true)
    await ui.waitFor(() => ui.container.textContent.includes('actionReady'), 'ready action after draft reload')

    await ui.click(ui.findText('actionReady'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'ready panel')
    await ui.click(ui.findText('readySubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('actionDraft'), 'draft action restored')

    // Make the PR ready to merge in the mock, then refresh status via the cached state by reopening the detail list.
    ui.state.pullStatus[7] = {
      ...ui.state.pullStatus[7], state: 'open', merged: false, draft: false, mergeable: true, mergeableState: 'clean', canMerge: true,
      checks: { state: 'success', total: 1, failing: 0, pending: 0, passing: 1 },
      reviews: { approved: 1, changesRequested: 0, commented: 0, total: 1, available: true },
    }
    ui.state.detail.delete(7)
    await ui.click(ui.findText('backToList'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-tabs'), 'back to list')
    await ui.click(ui.findText('refresh'))
    await ui.waitFor(() => ui.container.textContent.includes('mergeReady'), 'ready status after refresh')

    await ui.click(ui.findText('actionMerge'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel') && ui.container.textContent.includes('mergeStatusLabel'), 'merge status panel')
    await ui.setInput(ui.container.querySelector('.ghp-action-panel select'), 'squash')
    await ui.click(ui.findText('mergeSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeMerged'), 'merge notice')
    const mergeReq = ui.state.requestLog.find(req => req.pathname === 'pulls/merge')
    assert.deepEqual(mergeReq.body, { owner: 'o', repo: 'r', number: 7, method: 'squash', sha: 'headsha' })
    await ui.waitFor(() => ui.container.querySelectorAll('.ghp-item').length === 0, 'merged PR removed from open list')

    await ui.click(ui.findText('tabActions'))
    await ui.waitFor(() => ui.container.querySelectorAll('.ghp-item').length === 1, 'runs list')
    assert.equal(ui.container.querySelectorAll('a.ghp-item-main').length, 0, 'run cards are not external links')
    await ui.click(ui.container.querySelector('.ghp-item-main'))
    await ui.waitFor(() => ui.container.textContent.includes('runJobsHeading') && ui.container.textContent.includes('Run tests'), 'run detail jobs')
    assert.match(ui.container.textContent, /runDetailBranch/)
    assert.match(ui.container.textContent, /Set up job/)
    const externalLink = ui.container.querySelector('a.ghp-action-btn-external')
    assert.ok(externalLink, 'explicit external link is present')
    assert.equal(externalLink.getAttribute('href'), 'https://github.com/o/r/actions/runs/123')
    assert.equal(externalLink.getAttribute('target'), '_blank')
    assert.ok(ui.state.requestLog.some(req => req.pathname === 'run-detail' && req.query.get('runId') === '123'))
    await ui.click(ui.container.querySelector('.ghp-item-main'))
    await ui.waitFor(() => !ui.container.textContent.includes('runJobsHeading'), 'run detail collapsed')
    assert.ok(ui.findText('actionRerunFailed'), 'rerun failed button for failed run')
    await ui.click(ui.findText('actionRerunFailed'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel'), 'rerun failed panel')
    await ui.click(ui.findText('rerunFailedSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeRerunFailed'), 'rerun failed notice')
    assert.ok(ui.state.requestLog.some(req => req.pathname === 'runs/rerun-failed' && req.body.runId === 123))

    await ui.click(ui.findText('actionDispatch'))
    await ui.waitFor(() => ui.container.querySelector('.ghp-action-panel select'), 'workflow select')
    await ui.click(ui.findText('dispatchSubmit'))
    await ui.waitFor(() => ui.container.textContent.includes('noticeDispatched'), 'dispatch notice')
    const dispatchReq = ui.state.requestLog.find(req => req.pathname === 'workflows/dispatch')
    assert.deepEqual(dispatchReq.body, { owner: 'o', repo: 'r', workflowId: '123', ref: 'main' })
    assert.equal(ui.consoleErrors.length, 0, ui.consoleErrors.join('\n'))
  } finally { await ui.close() }
})

test('shared credential locks write buttons and shows the shared-credential banner', async () => {
  const ui = await mount('key', { source: 'shared' })
  try {
    await ui.waitFor(() => ui.container.querySelector('.ghp-write-lock'), 'write lock banner')
    assert.match(ui.container.textContent, /writeLockedBanner/)
    assert.equal(ui.findText('newIssue').disabled, true)
    assert.equal(ui.findText('actionComment').disabled, true)
    assert.equal(ui.findText('actionClose').disabled, true)
    ui.state.requestLog.length = 0
    await ui.click(ui.findText('accountSettings'))
    await ui.waitFor(() => ui.container.textContent.includes('auditTitle'), 'account page')
    assert.match(ui.container.textContent, /sharedNote/)
    assert.equal(ui.consoleErrors.length, 0, ui.consoleErrors.join('\n'))
  } finally { await ui.close() }
})

test('English dictionary renders and focus refresh triggers a list request', async () => {
  const ui = await mount('en')
  try {
    await ui.waitFor(() => ui.container.querySelector('.ghp-list'), 'issue list')
    assert.match(ui.container.textContent, /Fix login/)
    assert.equal(ui.findText('New issue').textContent.trim(), 'New issue')
    assert.ok(ui.findText('Comment'))
    const before = ui.state.requestLog.filter(req => req.pathname === 'issues').length
    await ui.act(async () => { ui.dom.window.dispatchEvent(new ui.dom.window.Event('focus')) })
    await ui.act_flush()
    await ui.waitFor(() => ui.state.requestLog.filter(req => req.pathname === 'issues').length > before, 'focus refresh request')
    assert.equal(ui.consoleErrors.length, 0, ui.consoleErrors.join('\n'))
  } finally { await ui.close() }
})

for (const { name, fn } of tests) {
  try {
    await fn()
    console.log('ok - ' + name)
  } catch (error) {
    failures += 1
    console.error('not ok - ' + name)
    console.error(error)
  }
}
if (failures > 0) {
  console.error(`FAIL: ${failures} of ${tests.length} UI tests failed`)
  process.exit(1)
}
console.log(`PASS: ${tests.length} UI tests`)
