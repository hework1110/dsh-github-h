/**
 * GitHub REST helpers and credential handling for the GitHub workbench.
 *
 * The Personal Access Token never leaves the Host: this module sends it only to
 * api.github.com and stores the user's own token in DSH's credential store.
 * Errors carry a stable `code` so the Client can localize them.
 */

const API_BASE = 'https://api.github.com'
const API_VERSION = '2022-11-28'
const USER_AGENT = 'dsh-github-h'
const REQUEST_TIMEOUT_MS = 20000
const SORTS = new Set(['updated', 'created', 'comments'])

/** Credential record written by this plugin when the user pastes a PAT. */
export const OWN_RECORD_KEY = 'dsh-github-h/token'
/** A GitHub credential some other DSH plugin already saved; reused when this plugin has no own token. */
export const SHARED_RECORD_KEY = 'github/default'

const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/
const STATES = new Set(['open', 'closed', 'all'])
const PER_PAGE = 30
const RUNS_PER_PAGE = 20

/** One failure with a stable machine code, an HTTP status for our route, and optional GitHub detail. */
export class GitHubPanelError extends Error {
  constructor(code, message, { httpStatus = 500, detail = '', githubStatus = 0 } = {}) {
    super(message)
    this.name = 'GitHubPanelError'
    this.code = code
    this.httpStatus = httpStatus
    this.detail = detail
    this.githubStatus = githubStatus
  }
}

function badRequest(code, message) {
  return new GitHubPanelError(code, message, { httpStatus: 400 })
}

function tokenFromRecord(record) {
  const payload = record && record.payload
  return payload && typeof payload.token === 'string' && payload.token.trim() !== '' ? payload.token : undefined
}

function parseScopes(header) {
  if (typeof header !== 'string' || header.trim() === '') return []
  return header.split(',').map(scope => scope.trim()).filter(Boolean)
}

function cleanText(value, max = 300) {
  if (typeof value !== 'string') return ''
  const trimmed = value.replace(/\u0000/g, '').trim()
  return trimmed.length > max ? `${trimmed.slice(0, max)}…` : trimmed
}

/** Read the token this plugin saved first, then fall back to an existing DSH GitHub credential. */
export async function getCredential(ctx) {
  const credentials = ctx.credentials
  if (credentials === undefined) return undefined
  try {
    const own = await credentials.readRecord(OWN_RECORD_KEY)
    const ownToken = tokenFromRecord(own)
    if (ownToken !== undefined) return { token: ownToken, source: 'own', record: own }
    const shared = await credentials.readRecord(SHARED_RECORD_KEY)
    const sharedToken = tokenFromRecord(shared)
    if (sharedToken !== undefined) return { token: sharedToken, source: 'shared', record: shared }
  } catch (error) {
    throw new GitHubPanelError('storage-failed', '无法读取 DSH 凭据库。', {
      httpStatus: 500, detail: cleanText(error && error.message),
    })
  }
  return undefined
}

function toGitHubError(status, data, text) {
  const detail = cleanText(data && typeof data.message === 'string' ? data.message : text, 200)
  if (status === 401) {
    return new GitHubPanelError('unauthorized', 'GitHub 凭据无效或已过期，请重新填写 Personal Access Token。', {
      httpStatus: 401, detail, githubStatus: status,
    })
  }
  const rateLimited = (data && /rate limit/i.test(String(data.message || '')))
    || (status === 403 && /rate limit/i.test(text))
  if (status === 429 || rateLimited) {
    return new GitHubPanelError('rate-limited', 'GitHub API 速率限制已达上限，请稍后再试。', {
      httpStatus: 429, detail, githubStatus: status,
    })
  }
  if (status === 403) {
    return new GitHubPanelError('forbidden', '当前 Token 没有执行这次请求的权限。', {
      httpStatus: 403, detail, githubStatus: status,
    })
  }
  if (status === 404) {
    return new GitHubPanelError('not-found', '找不到这个仓库或资源，也可能当前 Token 无权访问。', {
      httpStatus: 404, detail, githubStatus: status,
    })
  }
  if (status === 405 || status === 409) {
    return new GitHubPanelError('conflict', 'GitHub 无法完成这次修改（可能状态已变化或存在冲突）。', {
      httpStatus: 409, detail, githubStatus: status,
    })
  }
  if (status === 422) {
    return new GitHubPanelError('validation', 'GitHub 拒绝了这次请求。', {
      httpStatus: 422, detail, githubStatus: status,
    })
  }
  return new GitHubPanelError('github-error', `GitHub API 请求失败（HTTP ${status}）。`, {
    httpStatus: 502, detail, githubStatus: status,
  })
}

/** One authenticated REST call. Only JSON-shaped request/response data passes through. */
async function githubRequest(token, method, path, body) {
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': API_VERSION,
    'User-Agent': USER_AGENT,
  }
  const init = { method, headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, init)
  } catch (error) {
    const timedOut = error && (error.name === 'TimeoutError' || error.name === 'AbortError')
    throw new GitHubPanelError(
      timedOut ? 'timeout' : 'network',
      timedOut ? '连接 GitHub 超时，请稍后重试。' : '无法连接 GitHub，请检查网络后重试。',
      { httpStatus: timedOut ? 504 : 502, detail: cleanText(error && error.message, 160) },
    )
  }
  let text = ''
  try {
    text = await response.text()
  } catch {
    text = ''
  }
  let data
  if (text !== '') {
    try {
      data = JSON.parse(text)
    } catch {
      data = undefined
    }
  }
  if (!response.ok) throw toGitHubError(response.status, data, text)
  return {
    data,
    scopes: parseScopes(response.headers.get('x-oauth-scopes') ?? ''),
    link: response.headers.get('link') ?? '',
  }
}

/** GraphQL is used only where REST has no equivalent (draft / ready mutations). */
async function graphqlRequest(token, query, variables) {
  let response
  try {
    response = await fetch(`${API_BASE}/graphql`, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    const timedOut = error && (error.name === 'TimeoutError' || error.name === 'AbortError')
    throw new GitHubPanelError(
      timedOut ? 'timeout' : 'network',
      timedOut ? '连接 GitHub 超时，请稍后重试。' : '无法连接 GitHub，请检查网络后重试。',
      { httpStatus: timedOut ? 504 : 502, detail: cleanText(error && error.message, 160) },
    )
  }
  let text = ''
  try {
    text = await response.text()
  } catch {
    text = ''
  }
  let data
  if (text !== '') {
    try {
      data = JSON.parse(text)
    } catch {
      data = undefined
    }
  }
  if (!response.ok) throw toGitHubError(response.status, data, text)
  if (data && Array.isArray(data.errors) && data.errors.length > 0) {
    const detail = cleanText(data.errors[0] && data.errors[0].message, 200)
    throw new GitHubPanelError('validation', 'GitHub 拒绝了这次操作。', { httpStatus: 422, detail })
  }
  return data && data.data ? data.data : {}
}

function validateRepo(owner, repo) {
  if (typeof owner !== 'string' || typeof repo !== 'string' || !OWNER_RE.test(owner) || !REPO_RE.test(repo)) {
    throw badRequest('bad-request', '仓库名格式不正确，应为 owner/repo。')
  }
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  return base
}

function normalizeState(state) {
  return typeof state === 'string' && STATES.has(state) ? state : 'open'
}

function normalizePage(page) {
  const value = Number(page)
  return Number.isFinite(value) && value >= 1 ? Math.min(Math.floor(value), 100) : 1
}

function normalizeNumber(value) {
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) throw badRequest('bad-request', '编号不正确。')
  return number
}

function requiredText(value, label, max) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text === '') throw badRequest('bad-request', `${label}不能为空。`)
  if (text.length > max) throw badRequest('bad-request', `${label}不能超过 ${max} 个字符。`)
  return text
}

function optionalText(value, label, max) {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string') throw badRequest('bad-request', `${label}格式不正确。`)
  const text = value.trim()
  if (text.length > max) throw badRequest('bad-request', `${label}不能超过 ${max} 个字符。`)
  return text
}

function hasNextLink(linkHeader) {
  return typeof linkHeader === 'string' && /rel="next"/.test(linkHeader)
}

function normalizeSort(value) {
  return typeof value === 'string' && SORTS.has(value) ? value : 'updated'
}

function normalizeFilterText(value, max = 120) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''
}

function normalizeLoginFilter(value) {
  const login = typeof value === 'string' ? value.trim() : ''
  if (login !== '' && !OWNER_RE.test(login)) throw badRequest('bad-request', '用户名格式不正确。')
  return login
}

function normalizeLabelFilter(value) {
  return typeof value === 'string' ? value.replace(/"/g, '').trim().slice(0, 60) : ''
}

function buildFilters(options = {}) {
  return {
    query: normalizeFilterText(options.query, 120),
    author: normalizeLoginFilter(options.author),
    label: normalizeLabelFilter(options.label),
    assignee: normalizeLoginFilter(options.assignee),
    sort: normalizeSort(options.sort),
  }
}

function hasActiveFilters(filters) {
  return filters.query !== '' || filters.author !== '' || filters.label !== '' || filters.assignee !== ''
}

function buildSearchQuery(owner, repo, kind, state, filters) {
  let query = `repo:${owner}/${repo} is:${kind}`
  if (state !== 'all') query += ` state:${state}`
  if (filters.author) query += ` author:${filters.author}`
  if (filters.assignee) query += ` assignee:${filters.assignee}`
  if (filters.label) query += ` label:"${filters.label}"`
  if (filters.query) query += ` ${filters.query}`
  return query
}

async function searchItems(token, owner, repo, kind, state, filters, page) {
  const query = buildSearchQuery(owner, repo, kind, state, filters)
  const { data } = await githubRequest(
    token,
    'GET',
    `/search/issues?q=${encodeURIComponent(query)}&sort=${filters.sort}&order=desc&per_page=${PER_PAGE}&page=${page}`,
  )
  if (!data || !Array.isArray(data.items)) throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的搜索结果。')
  const items = data.items.filter(item => item && (kind === 'pr' ? item.pull_request !== undefined : item.pull_request === undefined))
  const totalCount = Number(data.total_count) || 0
  return {
    items,
    page,
    totalCount,
    hasMore: page * PER_PAGE < Math.min(totalCount, 1000) && items.length > 0,
  }
}

function mapUser(user) {
  return {
    login: user && typeof user.login === 'string' ? user.login : '',
    avatarUrl: user && typeof user.avatar_url === 'string' ? user.avatar_url : '',
    htmlUrl: user && typeof user.html_url === 'string' ? user.html_url : '',
  }
}

function mapLabels(labels) {
  if (!Array.isArray(labels)) return []
  const names = []
  for (const label of labels) {
    const name = typeof label === 'string' ? label : (label && typeof label.name === 'string' ? label.name : '')
    if (name && !names.includes(name)) names.push(name)
  }
  return names.slice(0, 6)
}

function mapRepo(repo) {
  return {
    id: repo.id,
    fullName: String(repo.full_name || ''),
    owner: repo.owner && typeof repo.owner.login === 'string' ? repo.owner.login : '',
    name: String(repo.name || ''),
    private: Boolean(repo.private),
    fork: Boolean(repo.fork),
    archived: Boolean(repo.archived),
    description: cleanText(repo.description || '', 280),
    language: repo.language || '',
    stars: Number(repo.stargazers_count) || 0,
    forks: Number(repo.forks_count) || 0,
    openIssues: Number(repo.open_issues_count) || 0,
    defaultBranch: repo.default_branch || '',
    pushedAt: repo.pushed_at || null,
    updatedAt: repo.updated_at || null,
    htmlUrl: repo.html_url || '',
  }
}

function mapIssue(issue) {
  return {
    number: Number(issue.number) || 0,
    title: cleanText(issue.title, 300),
    state: issue.state || 'open',
    user: mapUser(issue.user),
    comments: Number(issue.comments) || 0,
    labels: mapLabels(issue.labels),
    createdAt: issue.created_at || null,
    updatedAt: issue.updated_at || issue.created_at || null,
    htmlUrl: issue.html_url || '',
  }
}

function mapPull(pull) {
  const mergedAt = pull.merged_at || (pull.pull_request && typeof pull.pull_request.merged_at === 'string' ? pull.pull_request.merged_at : null)
  return {
    number: Number(pull.number) || 0,
    title: cleanText(pull.title, 300),
    state: pull.state || 'open',
    draft: Boolean(pull.draft || (pull.pull_request && pull.pull_request.draft)),
    mergedAt,
    user: mapUser(pull.user),
    comments: (Number(pull.comments) || 0) + (Number(pull.review_comments) || 0),
    labels: mapLabels(pull.labels),
    head: pull.head && typeof pull.head.ref === 'string' ? pull.head.ref : '',
    base: pull.base && typeof pull.base.ref === 'string' ? pull.base.ref : '',
    createdAt: pull.created_at || null,
    updatedAt: pull.updated_at || pull.created_at || null,
    htmlUrl: pull.html_url || '',
  }
}

function mapLabelNames(labels) {
  if (!Array.isArray(labels)) return []
  const names = []
  for (const label of labels) {
    const name = typeof label === 'string' ? label : (label && typeof label.name === 'string' ? label.name : '')
    if (name && !names.includes(name)) names.push(name)
  }
  return names
}

function mapComment(comment) {
  return {
    id: comment.id,
    user: mapUser(comment.user),
    body: cleanText(comment.body || '', 12000),
    createdAt: comment.created_at || null,
    updatedAt: comment.updated_at || comment.created_at || null,
    htmlUrl: comment.html_url || '',
    authorAssociation: typeof comment.author_association === 'string' ? comment.author_association : '',
  }
}

function mapPullStatus(pull) {
  return {
    number: Number(pull.number) || 0,
    state: pull.state || 'open',
    merged: Boolean(pull.merged || pull.merged_at),
    mergedAt: pull.merged_at || null,
    draft: Boolean(pull.draft),
    mergeable: pull.mergeable === true ? true : pull.mergeable === false ? false : null,
    mergeableState: typeof pull.mergeable_state === 'string' && pull.mergeable_state !== '' ? pull.mergeable_state : 'unknown',
    nodeId: pull.node_id || '',
    head: pull.head && typeof pull.head.ref === 'string' ? pull.head.ref : '',
    base: pull.base && typeof pull.base.ref === 'string' ? pull.base.ref : '',
    headSha: pull.head && typeof pull.head.sha === 'string' ? pull.head.sha : '',
  }
}

function mapTimelineEvent(event) {
  const rename = event.rename && typeof event.rename === 'object' ? event.rename : {}
  return {
    event: typeof event.event === 'string' ? event.event : 'unknown',
    actor: mapUser(event.actor || event.user),
    createdAt: event.created_at || null,
    label: event.label && typeof event.label.name === 'string' ? event.label.name : '',
    assignee: event.assignee && typeof event.assignee.login === 'string' ? event.assignee.login : '',
    from: typeof rename.from === 'string' ? rename.from : '',
    to: typeof rename.to === 'string' ? rename.to : '',
    commitId: typeof event.commit_id === 'string' ? event.commit_id.slice(0, 7) : '',
  }
}

function mapRun(run) {
  return {
    id: run.id,
    name: cleanText(run.name || 'Workflow', 120),
    title: cleanText(run.display_title || '', 240),
    number: Number(run.run_number) || 0,
    attempt: Number(run.run_attempt) || 1,
    event: run.event || '',
    status: run.status || '',
    conclusion: run.conclusion || '',
    branch: run.head_branch || '',
    sha: typeof run.head_sha === 'string' ? run.head_sha.slice(0, 7) : '',
    actor: mapUser(run.actor || run.triggering_actor),
    createdAt: run.created_at || null,
    updatedAt: run.updated_at || run.run_started_at || run.created_at || null,
    htmlUrl: run.html_url || '',
  }
}

/**
 * Build the plugin's operations against the live Host context.
 * @param ctx - Host plugin context providing `credentials`.
 */
export function createGitHubPanelService(ctx) {
  async function requireToken() {
    const credential = await getCredential(ctx)
    if (credential === undefined) throw badRequest('no-token', '尚未连接 GitHub。')
    return credential
  }

  async function requireWriteToken() {
    const credential = await requireToken()
    if (credential.source !== 'own') {
      throw new GitHubPanelError('write-requires-own-token', '写操作需要使用本插件保存的 Personal Access Token；当前使用的是 DSH 共享凭据（仅支持浏览）。请在「GitHub 账户」中保存自己的 Token。', { httpStatus: 403 })
    }
    return credential
  }

  async function status() {
    const credential = await getCredential(ctx)
    if (credential === undefined) return { connected: false }
    try {
      const { data, scopes } = await githubRequest(credential.token, 'GET', '/user')
      return {
        connected: true,
        source: credential.source,
        user: {
          login: data.login || '',
          name: data.name || '',
          avatarUrl: data.avatar_url || '',
          htmlUrl: data.html_url || '',
          publicRepos: Number(data.public_repos) || 0,
        },
        scopes,
      }
    } catch (error) {
      if (error instanceof GitHubPanelError && error.code === 'unauthorized') {
        return { connected: false, invalid: true, source: credential.source }
      }
      throw error
    }
  }

  async function connect(rawToken) {
    const token = typeof rawToken === 'string' ? rawToken.trim() : ''
    if (token === '' || token.length < 20 || token.length > 255 || /[\s\u0000-\u001f\u007f]/.test(token)) {
      throw badRequest('invalid-token', 'Personal Access Token 的格式看起来不正确。')
    }
    let data
    let scopes
    try {
      const result = await githubRequest(token, 'GET', '/user')
      data = result.data
      scopes = result.scopes
    } catch (error) {
      if (error instanceof GitHubPanelError && error.code === 'unauthorized') {
        throw badRequest('invalid-token', 'Token 无效或已过期，请检查后重试。')
      }
      throw error
    }
    try {
      await ctx.credentials.modifyRecord(OWN_RECORD_KEY, async () => ({
        kind: 'grant',
        payload: {
          version: 1,
          token,
          login: data.login || '',
          name: data.name || '',
          avatarUrl: data.avatar_url || '',
          htmlUrl: data.html_url || '',
          scopes,
          savedAt: new Date().toISOString(),
        },
      }))
    } catch (error) {
      throw new GitHubPanelError('storage-failed', '无法把 Token 保存到 DSH 凭据库。', {
        httpStatus: 500, detail: cleanText(error && error.message, 160),
      })
    }
    return status()
  }

  async function disconnect() {
    let removed = false
    try {
      const own = await ctx.credentials.readRecord(OWN_RECORD_KEY)
      if (tokenFromRecord(own) !== undefined) {
        await ctx.credentials.deleteRecord(OWN_RECORD_KEY)
        removed = true
      }
    } catch (error) {
      throw new GitHubPanelError('storage-failed', '无法更新 DSH 凭据库。', {
        httpStatus: 500, detail: cleanText(error && error.message, 160),
      })
    }
    return { removed }
  }

  async function listRepos() {
    const { token } = await requireToken()
    const { data } = await githubRequest(
      token,
      'GET',
      '/user/repos?per_page=50&sort=pushed&direction=desc&affiliation=owner,collaborator,organization_member',
    )
    if (!Array.isArray(data)) throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的仓库列表。')
    return { repos: data.map(mapRepo), truncated: data.length >= 50 }
  }

  async function getRepo(owner, repo) {
    const base = validateRepo(owner, repo)
    const { token } = await requireToken()
    const { data } = await githubRequest(token, 'GET', base)
    return { repo: mapRepo(data) }
  }

  async function listIssues(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const state = normalizeState(options.state)
    let page = normalizePage(options.page)
    const { token } = await requireToken()
    const filters = buildFilters(options)
    if (hasActiveFilters(filters)) {
      const result = await searchItems(token, owner, repo, 'issue', state, filters, page)
      return { items: result.items.map(mapIssue), page, hasMore: result.hasMore, state, totalCount: result.totalCount, filtered: true }
    }
    const sort = filters.sort === 'created' ? 'created' : filters.sort === 'comments' ? 'comments' : 'updated'
    let issues = []
    let link = ''
    let fetchedPage = page
    // GitHub's issues endpoint interleaves pull requests. A page made only of PRs
    // would otherwise render an empty Issues tab while real issues sit on the next
    // page, so keep advancing (bounded) until a page yields an issue or runs out.
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const result = await githubRequest(
        token,
        'GET',
        `${base}/issues?state=${state}&sort=${sort}&direction=desc&per_page=${PER_PAGE}&page=${page}`,
      )
      if (!Array.isArray(result.data)) throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的 Issue 列表。')
      link = result.link || ''
      issues = result.data.filter(item => item && item.pull_request === undefined)
      fetchedPage = page
      if (issues.length > 0 || !hasNextLink(link)) break
      page += 1
    }
    return { items: issues.map(mapIssue), page: fetchedPage, hasMore: hasNextLink(link), state }
  }

  async function listPulls(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const state = normalizeState(options.state)
    const page = normalizePage(options.page)
    const { token } = await requireToken()
    const filters = buildFilters(options)
    if (hasActiveFilters(filters) || filters.sort === 'comments') {
      const result = await searchItems(token, owner, repo, 'pr', state, filters, page)
      return { items: result.items.map(mapPull), page, hasMore: result.hasMore, state, totalCount: result.totalCount, filtered: true }
    }
    const sort = filters.sort === 'created' ? 'created' : 'updated'
    const { data, link } = await githubRequest(
      token,
      'GET',
      `${base}/pulls?state=${state}&sort=${sort}&direction=desc&per_page=${PER_PAGE}&page=${page}`,
    )
    if (!Array.isArray(data)) throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的 Pull request 列表。')
    return { items: data.map(mapPull), page, hasMore: hasNextLink(link), state }
  }

  async function listRuns(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const page = normalizePage(options.page)
    const { token } = await requireToken()
    const { data } = await githubRequest(token, 'GET', `${base}/actions/runs?per_page=${RUNS_PER_PAGE}&page=${page}`)
    const runs = data && Array.isArray(data.workflow_runs) ? data.workflow_runs : null
    if (runs === null) throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的 Actions 运行列表。')
    const totalCount = Number(data.total_count)
    const total = Number.isFinite(totalCount) ? totalCount : runs.length
    return {
      items: runs.map(mapRun),
      page,
      totalCount: total,
      hasMore: page * RUNS_PER_PAGE < total && runs.length > 0,
    }
  }

  // ------------------------------------------------------------ write actions

  async function createIssue(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const title = requiredText(options.title, 'Issue 标题', 256)
    const body = optionalText(options.body, 'Issue 正文', 65536)
    const { token } = await requireWriteToken()
    const payload = { title }
    if (body !== '') payload.body = body
    const { data } = await githubRequest(token, 'POST', `${base}/issues`, payload)
    if (!data || typeof data.number !== 'number') {
      throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的 Issue。')
    }
    return {
      issue: {
        number: data.number,
        title: cleanText(data.title, 300),
        state: data.state === 'closed' ? 'closed' : 'open',
        htmlUrl: data.html_url || '',
      },
    }
  }

  async function addComment(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    const body = requiredText(options.body, '评论内容', 65536)
    const { token } = await requireWriteToken()
    const { data } = await githubRequest(token, 'POST', `${base}/issues/${number}/comments`, { body })
    return {
      comment: {
        id: data && data.id !== undefined ? data.id : null,
        htmlUrl: data && typeof data.html_url === 'string' ? data.html_url : '',
      },
    }
  }

  async function setIssueState(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    if (options.state !== 'open' && options.state !== 'closed') {
      throw badRequest('bad-request', 'Issue 状态不正确。')
    }
    const { token } = await requireWriteToken()
    const { data } = await githubRequest(token, 'PATCH', `${base}/issues/${number}`, { state: options.state })
    return { number, state: data && (data.state === 'closed' || data.state === 'open') ? data.state : options.state }
  }

  async function mergePull(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    const method = typeof options.method === 'string' ? options.method : 'merge'
    if (method !== 'merge' && method !== 'squash' && method !== 'rebase') {
      throw badRequest('bad-request', '不支持的合并方式。')
    }
    const { token } = await requireWriteToken()
    const payload = { merge_method: method }
    if (typeof options.sha === 'string' && options.sha !== '') payload.sha = options.sha
    const { data } = await githubRequest(token, 'PUT', `${base}/pulls/${number}/merge`, payload)
    if (!data || data.merged !== true) {
      throw new GitHubPanelError('validation', 'GitHub 没有合并这个 Pull request。', {
        httpStatus: 422, detail: cleanText(data && data.message, 220),
      })
    }
    return { merged: true, sha: typeof data.sha === 'string' ? data.sha : '', message: cleanText(data.message, 160) }
  }

  async function rerunRun(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const runId = normalizeNumber(options.runId)
    const { token } = await requireWriteToken()
    await githubRequest(token, 'POST', `${base}/actions/runs/${runId}/rerun`)
    return { runId, requested: true }
  }

  async function cancelRun(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const runId = normalizeNumber(options.runId)
    const { token } = await requireWriteToken()
    await githubRequest(token, 'POST', `${base}/actions/runs/${runId}/cancel`)
    return { runId, requested: true }
  }

  async function rerunFailedRun(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const runId = normalizeNumber(options.runId)
    const { token } = await requireWriteToken()
    await githubRequest(token, 'POST', `${base}/actions/runs/${runId}/rerun-failed-jobs`)
    return { runId, requested: true }
  }

  // ------------------------------------------------------------ pull readiness

  async function pullStatusWithToken(token, base, number) {
    const { data: pull } = await githubRequest(token, 'GET', `${base}/pulls/${number}`)
    if (!pull || typeof pull !== 'object') throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的 Pull request。')
    const status = mapPullStatus(pull)
    const [checksRes, reviewsRes] = await Promise.all([
      status.headSha
        ? githubRequest(token, 'GET', `${base}/commits/${encodeURIComponent(status.headSha)}/check-runs?per_page=100`).catch(() => null)
        : Promise.resolve(null),
      githubRequest(token, 'GET', `${base}/pulls/${number}/reviews?per_page=100`).catch(() => null),
    ])

    let checks = { state: status.headSha ? 'unknown' : 'none', total: 0, failing: 0, pending: 0, passing: 0 }
    const runs = checksRes && checksRes.data && Array.isArray(checksRes.data.check_runs) ? checksRes.data.check_runs : null
    if (runs !== null) {
      let failing = 0
      let pending = 0
      let passing = 0
      for (const run of runs) {
        if (run.status !== 'completed') pending += 1
        else if (run.conclusion === 'success' || run.conclusion === 'neutral' || run.conclusion === 'skipped') passing += 1
        else failing += 1
      }
      checks = {
        state: runs.length === 0 ? 'none' : failing > 0 ? 'failure' : pending > 0 ? 'pending' : 'success',
        total: runs.length, failing, pending, passing,
      }
    }

    const reviews = { approved: 0, changesRequested: 0, commented: 0, total: 0, available: Boolean(reviewsRes) }
    if (reviewsRes && Array.isArray(reviewsRes.data)) {
      const latest = new Map()
      for (const review of reviewsRes.data) {
        if (!review || !review.user || typeof review.user.login !== 'string') continue
        const state = String(review.state || '').toUpperCase()
        if (state === 'PENDING') continue
        latest.set(review.user.login, state)
      }
      for (const state of latest.values()) {
        if (state === 'APPROVED') reviews.approved += 1
        else if (state === 'CHANGES_REQUESTED') reviews.changesRequested += 1
        else if (state === 'COMMENTED') reviews.commented += 1
      }
      reviews.total = latest.size
    }

    const canMerge = status.state === 'open' && !status.draft && !status.merged && status.mergeable === true
      && ['clean', 'unstable', 'has_hooks'].includes(status.mergeableState)
      && checks.state !== 'failure' && reviews.changesRequested === 0
    return { ...status, checks, reviews, canMerge }
  }

  async function getPullStatus(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    const { token } = await requireToken()
    return { status: await pullStatusWithToken(token, base, number) }
  }

  async function listPullStatuses(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const raw = Array.isArray(options.numbers) ? options.numbers : []
    const numbers = [...new Set(raw.map(value => Number(value)).filter(value => Number.isInteger(value) && value > 0))].slice(0, 30)
    const { token } = await requireToken()
    const statuses = []
    for (let index = 0; index < numbers.length; index += 4) {
      const chunk = numbers.slice(index, index + 4)
      const rows = await Promise.all(chunk.map(async (number) => {
        try {
          return await pullStatusWithToken(token, base, number)
        } catch (error) {
          return { number, error: { code: error && error.code || 'github-error', message: error && error.message || 'GitHub error', detail: error && error.detail || '' } }
        }
      }))
      statuses.push(...rows)
    }
    return { statuses }
  }

  // ------------------------------------------------------------ detail view

  async function getIssueDetail(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    const { token } = await requireToken()
    const { data: issue } = await githubRequest(token, 'GET', `${base}/issues/${number}`)
    if (!issue || typeof issue !== 'object') throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的条目。')
    const isPull = Boolean(issue.pull_request)
    const [commentsRes, timelineRes, pullRes] = await Promise.all([
      githubRequest(token, 'GET', `${base}/issues/${number}/comments?per_page=50&page=1`),
      githubRequest(token, 'GET', `${base}/issues/${number}/timeline?per_page=50&page=1`).catch(() => null),
      isPull ? githubRequest(token, 'GET', `${base}/pulls/${number}`).catch(() => null) : Promise.resolve(null),
    ])
    const rawComments = Array.isArray(commentsRes.data) ? commentsRes.data : []
    const rawTimeline = timelineRes && Array.isArray(timelineRes.data) ? timelineRes.data : []
    const timeline = rawTimeline
      .filter(event => event && typeof event.event === 'string' && event.event !== 'commented' && event.event !== 'reviewed')
      .slice(-40)
      .map(mapTimelineEvent)
    const pull = pullRes && pullRes.data && typeof pullRes.data === 'object' ? pullRes.data : null
    return {
      detail: {
        number: Number(issue.number) || number,
        isPull,
        title: cleanText(issue.title, 300),
        state: issue.state === 'closed' ? 'closed' : 'open',
        stateReason: issue.state_reason || null,
        body: cleanText(issue.body || '', 20000),
        user: mapUser(issue.user),
        labels: mapLabelNames(issue.labels),
        assignees: Array.isArray(issue.assignees) ? issue.assignees.map(mapUser) : [],
        milestone: issue.milestone ? { number: issue.milestone.number, title: cleanText(issue.milestone.title, 120), state: issue.milestone.state || 'open' } : null,
        commentsCount: Number(issue.comments) || rawComments.length,
        createdAt: issue.created_at || null,
        updatedAt: issue.updated_at || issue.created_at || null,
        closedAt: issue.closed_at || null,
        htmlUrl: issue.html_url || '',
        nodeId: issue.node_id || '',
        comments: rawComments.map(mapComment),
        timeline,
        timelineTruncated: rawTimeline.length >= 50,
        pull: pull ? {
          draft: Boolean(pull.draft),
          merged: Boolean(pull.merged || pull.merged_at),
          mergedAt: pull.merged_at || null,
          mergeable: pull.mergeable === true ? true : pull.mergeable === false ? false : null,
          mergeableState: typeof pull.mergeable_state === 'string' ? pull.mergeable_state : 'unknown',
          head: pull.head && pull.head.ref ? pull.head.ref : '',
          base: pull.base && pull.base.ref ? pull.base.ref : '',
          headSha: pull.head && pull.head.sha ? pull.head.sha : '',
          additions: Number(pull.additions) || 0,
          deletions: Number(pull.deletions) || 0,
          changedFiles: Number(pull.changed_files) || 0,
        } : null,
      },
    }
  }

  // ------------------------------------------------------------ extended writes

  async function updateItem(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    const title = requiredText(options.title, '标题', 256)
    const body = optionalText(options.body, '正文', 65536)
    let labels
    if (options.labels !== undefined) {
      if (!Array.isArray(options.labels)) throw badRequest('bad-request', '标签格式不正确。')
      const cleaned = []
      for (const value of options.labels) {
        const name = typeof value === 'string' ? value.trim() : ''
        if (name === '') continue
        if (name.length > 50) throw badRequest('bad-request', '单个标签不能超过 50 个字符。')
        if (!cleaned.includes(name)) cleaned.push(name)
      }
      if (cleaned.length > 50) throw badRequest('bad-request', '标签数量太多。')
      labels = cleaned
    }
    let assignees
    if (options.assignees !== undefined) {
      if (!Array.isArray(options.assignees)) throw badRequest('bad-request', '指派人格式不正确。')
      const cleaned = []
      for (const value of options.assignees) {
        const login = typeof value === 'string' ? value.trim() : ''
        if (login === '') continue
        if (!OWNER_RE.test(login)) throw badRequest('bad-request', `用户名格式不正确：${login}`)
        if (!cleaned.includes(login)) cleaned.push(login)
      }
      if (cleaned.length > 20) throw badRequest('bad-request', '指派人数量太多。')
      assignees = cleaned
    }
    let milestone
    if (options.milestone !== undefined) {
      if (options.milestone === null) milestone = null
      else milestone = normalizeNumber(options.milestone)
    }
    const { token } = await requireWriteToken()
    if (options.isPull) {
      await githubRequest(token, 'PATCH', `${base}/pulls/${number}`, { title, body })
      const meta = {}
      if (labels !== undefined) meta.labels = labels
      if (assignees !== undefined) meta.assignees = assignees
      if (milestone !== undefined) meta.milestone = milestone
      if (Object.keys(meta).length > 0) await githubRequest(token, 'PATCH', `${base}/issues/${number}`, meta)
    } else {
      const payload = { title, body }
      if (labels !== undefined) payload.labels = labels
      if (assignees !== undefined) payload.assignees = assignees
      if (milestone !== undefined) payload.milestone = milestone
      await githubRequest(token, 'PATCH', `${base}/issues/${number}`, payload)
    }
    return { updated: true, number }
  }

  async function submitReview(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    const event = options.event
    if (event !== 'APPROVE' && event !== 'REQUEST_CHANGES' && event !== 'COMMENT') {
      throw badRequest('bad-request', '评审类型不正确。')
    }
    const body = optionalText(options.body, '评审意见', 65536)
    if (event === 'REQUEST_CHANGES' && body === '') throw badRequest('bad-request', '请求修改时必须填写评审意见。')
    const { token } = await requireWriteToken()
    const payload = { event }
    if (body !== '') payload.body = body
    const { data } = await githubRequest(token, 'POST', `${base}/pulls/${number}/reviews`, payload)
    return { review: { id: data && data.id !== undefined ? data.id : null, state: data && data.state || event, htmlUrl: data && data.html_url || '' } }
  }

  async function setPullDraft(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const number = normalizeNumber(options.number)
    const wantDraft = Boolean(options.draft)
    const { token } = await requireWriteToken()
    const { data: pull } = await githubRequest(token, 'GET', `${base}/pulls/${number}`)
    const nodeId = pull && typeof pull.node_id === 'string' ? pull.node_id : ''
    if (nodeId === '') throw new GitHubPanelError('github-error', 'GitHub 没有返回这个 Pull request 的 node id。')
    const query = wantDraft
      ? 'mutation($id: ID!) { convertPullRequestToDraft(input: { pullRequestId: $id }) { pullRequest { isDraft } } }'
      : 'mutation($id: ID!) { markPullRequestReadyForReview(input: { pullRequestId: $id }) { pullRequest { isDraft } } }'
    const result = await graphqlRequest(token, query, { id: nodeId })
    const resultNode = wantDraft ? result.convertPullRequestToDraft : result.markPullRequestReadyForReview
    const pullRequest = resultNode && resultNode.pullRequest ? resultNode.pullRequest : null
    return { number, draft: pullRequest ? Boolean(pullRequest.isDraft) : wantDraft }
  }

  async function listWorkflows(owner, repo) {
    const base = validateRepo(owner, repo)
    const { token } = await requireToken()
    const { data } = await githubRequest(token, 'GET', `${base}/actions/workflows?per_page=100`)
    const workflows = data && Array.isArray(data.workflows) ? data.workflows : []
    return {
      workflows: workflows
        .filter(workflow => workflow && workflow.id !== undefined)
        .map(workflow => ({ id: workflow.id, name: cleanText(workflow.name || '', 120), path: workflow.path || '', state: workflow.state || '' })),
    }
  }

  async function dispatchWorkflow(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const workflowId = String(options.workflowId ?? '')
    if (!/^[0-9]{1,20}$/.test(workflowId)) throw badRequest('bad-request', '工作流 ID 不正确。')
    const ref = requiredText(options.ref, '分支或标签', 250)
    if (/[\s\u0000-\u001f]/.test(ref)) throw badRequest('bad-request', '分支或标签格式不正确。')
    let inputs
    if (options.inputs !== undefined && options.inputs !== null) {
      if (typeof options.inputs !== 'object' || Array.isArray(options.inputs)) throw badRequest('bad-request', '工作流输入必须是 JSON 对象。')
      const keys = Object.keys(options.inputs)
      if (keys.length > 20) throw badRequest('bad-request', '工作流输入项太多。')
      inputs = {}
      for (const key of keys) {
        if (!/^[A-Za-z0-9_-]{1,100}$/.test(key)) throw badRequest('bad-request', `工作流输入名不正确：${key}`)
        const value = options.inputs[key]
        if (value === undefined || value === null) continue
        const text = typeof value === 'string' ? value : String(value)
        if (text.length > 1000) throw badRequest('bad-request', '工作流输入值太长。')
        inputs[key] = text
      }
      if (Object.keys(inputs).length === 0) inputs = undefined
    }
    const { token } = await requireWriteToken()
    const payload = { ref }
    if (inputs) payload.inputs = inputs
    await githubRequest(token, 'POST', `${base}/actions/workflows/${workflowId}/dispatches`, payload)
    return { dispatched: true, workflowId: Number(workflowId), ref }
  }

  async function getRateLimit() {
    const { token } = await requireToken()
    const { data } = await githubRequest(token, 'GET', '/rate_limit')
    const resources = data && data.resources ? data.resources : {}
    const pick = (value) => (value ? { limit: Number(value.limit) || 0, remaining: Number(value.remaining) || 0, reset: Number(value.reset) || 0 } : null)
    return { rateLimit: { core: pick(resources.core), search: pick(resources.search), graphql: pick(resources.graphql) } }
  }

  async function getRunDetail(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const runId = normalizeNumber(options.runId)
    const { token } = await requireToken()
    const [runRes, jobsRes] = await Promise.all([
      githubRequest(token, 'GET', `${base}/actions/runs/${runId}`),
      githubRequest(token, 'GET', `${base}/actions/runs/${runId}/jobs?per_page=50&filter=latest`).catch(() => null),
    ])
    const runData = runRes.data
    if (!runData || typeof runData !== 'object') throw new GitHubPanelError('github-error', 'GitHub 返回了无法识别的 Actions 运行。')
    const rawJobs = jobsRes && jobsRes.data && Array.isArray(jobsRes.data.jobs) ? jobsRes.data.jobs : []
    return {
      run: {
        ...mapRun(runData),
        startedAt: runData.run_started_at || runData.created_at || null,
        headSha: typeof runData.head_sha === 'string' ? runData.head_sha.slice(0, 7) : '',
      },
      jobs: rawJobs.map(job => ({
        id: job.id,
        name: cleanText(job.name || 'Job', 120),
        status: job.status || '',
        conclusion: job.conclusion || '',
        startedAt: job.started_at || null,
        completedAt: job.completed_at || null,
        htmlUrl: job.html_url || '',
        steps: Array.isArray(job.steps)
          ? job.steps.map(step => ({
            number: Number(step.number) || 0,
            name: cleanText(step.name || '', 120),
            status: step.status || '',
            conclusion: step.conclusion || '',
          }))
          : [],
      })),
      jobsUnavailable: jobsRes === null,
    }
  }

  return {
    status, connect, disconnect, listRepos, getRepo, listIssues, listPulls, listRuns,
    createIssue, addComment, setIssueState, mergePull, rerunRun, cancelRun,
    rerunFailedRun, getPullStatus, listPullStatuses, getIssueDetail, updateItem, submitReview, setPullDraft,
    listWorkflows, dispatchWorkflow, getRateLimit, getRunDetail,
  }
}
