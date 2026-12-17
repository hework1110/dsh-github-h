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
  return {
    number: Number(pull.number) || 0,
    title: cleanText(pull.title, 300),
    state: pull.state || 'open',
    draft: Boolean(pull.draft),
    mergedAt: pull.merged_at || null,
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
        `${base}/issues?state=${state}&sort=updated&direction=desc&per_page=${PER_PAGE}&page=${page}`,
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
    const { data, link } = await githubRequest(
      token,
      'GET',
      `${base}/pulls?state=${state}&sort=updated&direction=desc&per_page=${PER_PAGE}&page=${page}`,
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
    const { token } = await requireToken()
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
    const { token } = await requireToken()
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
    const { token } = await requireToken()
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
    const { token } = await requireToken()
    const { data } = await githubRequest(token, 'PUT', `${base}/pulls/${number}/merge`, { merge_method: method })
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
    const { token } = await requireToken()
    await githubRequest(token, 'POST', `${base}/actions/runs/${runId}/rerun`)
    return { runId, requested: true }
  }

  async function cancelRun(owner, repo, options = {}) {
    const base = validateRepo(owner, repo)
    const runId = normalizeNumber(options.runId)
    const { token } = await requireToken()
    await githubRequest(token, 'POST', `${base}/actions/runs/${runId}/cancel`)
    return { runId, requested: true }
  }

  return {
    status, connect, disconnect, listRepos, getRepo, listIssues, listPulls, listRuns,
    createIssue, addComment, setIssueState, mergePull, rerunRun, cancelRun,
  }
}
