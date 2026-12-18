/**
 * dsh-github-h Host half.
 *
 * Registers one authenticated JSON route prefix on DSH's own web server. The
 * browser half calls these routes from the connected DSH page, so the normal
 * DSH peer admission applies (no anonymous route is added). The Personal
 * Access Token stays in the Host process and in DSH's credential store.
 */
import { createGitHubPanelService, GitHubPanelError } from './github.js'

export const name = 'dsh-github-h'
export const inject = ['webServer', 'credentials']

const ROUTE_PREFIX = '/dsh-github-h/api'
const MAX_BODY_BYTES = 512 * 1024

function sendJson(res, status, payload) {
  if (res.writableEnded || res.destroyed) return
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
  })
  res.end(body)
}

function sendError(res, error) {
  if (error instanceof GitHubPanelError) {
    sendJson(res, error.httpStatus, {
      ok: false,
      error: { code: error.code, message: error.message, detail: error.detail || undefined },
    })
    return
  }
  const detail = error instanceof Error ? error.message : String(error)
  sendJson(res, 500, {
    ok: false,
    error: { code: 'internal', message: '插件内部错误。', detail: detail.slice(0, 300) },
  })
}

async function readJsonBody(req) {
  const declared = Number(req.headers['content-length'])
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    throw new GitHubPanelError('payload-too-large', '请求内容太大。', { httpStatus: 413 })
  }
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > MAX_BODY_BYTES) {
      throw new GitHubPanelError('payload-too-large', '请求内容太大。', { httpStatus: 413 })
    }
    chunks.push(chunk)
  }
  if (total === 0) throw new GitHubPanelError('bad-request', '请求内容为空。', { httpStatus: 400 })
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
    return parsed
  } catch {
    throw new GitHubPanelError('bad-request', '请求内容不是有效的 JSON 对象。', { httpStatus: 400 })
  }
}

function queryValue(url, key) {
  return url.searchParams.get(key) ?? ''
}

function createHandler(service) {
  return async function handle(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'http://dsh.local')
      let sub = url.pathname.startsWith(ROUTE_PREFIX) ? url.pathname.slice(ROUTE_PREFIX.length) : ''
      if (sub.length > 1 && sub.endsWith('/')) sub = sub.slice(0, -1)

      if (req.method === 'GET') {
        switch (sub) {
          case '/status':
            return sendJson(res, 200, { ok: true, ...(await service.status()) })
          case '/repos':
            return sendJson(res, 200, { ok: true, ...(await service.listRepos()) })
          case '/repo': {
            const result = await service.getRepo(queryValue(url, 'owner'), queryValue(url, 'repo'))
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/issues': {
            const result = await service.listIssues(queryValue(url, 'owner'), queryValue(url, 'repo'), {
              state: queryValue(url, 'state'), page: queryValue(url, 'page'),
              query: queryValue(url, 'query'), author: queryValue(url, 'author'), label: queryValue(url, 'label'),
              assignee: queryValue(url, 'assignee'), sort: queryValue(url, 'sort'),
            })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/pulls': {
            const result = await service.listPulls(queryValue(url, 'owner'), queryValue(url, 'repo'), {
              state: queryValue(url, 'state'), page: queryValue(url, 'page'),
              query: queryValue(url, 'query'), author: queryValue(url, 'author'), label: queryValue(url, 'label'),
              assignee: queryValue(url, 'assignee'), sort: queryValue(url, 'sort'),
            })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/runs': {
            const result = await service.listRuns(queryValue(url, 'owner'), queryValue(url, 'repo'), {
              page: queryValue(url, 'page'),
            })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/rate-limit':
            return sendJson(res, 200, { ok: true, ...(await service.getRateLimit()) })
          case '/pulls/status': {
            const result = await service.getPullStatus(queryValue(url, 'owner'), queryValue(url, 'repo'), { number: queryValue(url, 'number') })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/pulls/statuses': {
            const numbers = queryValue(url, 'numbers').split(',').map(value => value.trim()).filter(Boolean)
            const result = await service.listPullStatuses(queryValue(url, 'owner'), queryValue(url, 'repo'), { numbers })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/detail': {
            const result = await service.getIssueDetail(queryValue(url, 'owner'), queryValue(url, 'repo'), { number: queryValue(url, 'number') })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/workflows': {
            const result = await service.listWorkflows(queryValue(url, 'owner'), queryValue(url, 'repo'))
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/run-detail': {
            const result = await service.getRunDetail(queryValue(url, 'owner'), queryValue(url, 'repo'), { runId: queryValue(url, 'runId') })
            return sendJson(res, 200, { ok: true, ...result })
          }
          default:
            return sendJson(res, 404, { ok: false, error: { code: 'not-found', message: '未知接口。' } })
        }
      }

      if (req.method === 'POST') {
        // A custom header forces a CORS preflight for cross-origin callers; only the page's own JSON client sends it.
        if (req.headers['x-dsh-github-h'] !== '1') {
          return sendJson(res, 400, { ok: false, error: { code: 'bad-request', message: '缺少请求标识。' } })
        }
        if (!/^application\/json\b/i.test(String(req.headers['content-type'] ?? ''))) {
          return sendJson(res, 415, { ok: false, error: { code: 'bad-request', message: '请求必须是 JSON。' } })
        }
        switch (sub) {
          case '/token': {
            const body = await readJsonBody(req)
            const result = await service.connect(body.token)
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/disconnect': {
            await readJsonBody(req).catch(() => ({}))
            const result = await service.disconnect()
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/issues/create': {
            const body = await readJsonBody(req)
            const result = await service.createIssue(body.owner, body.repo, { title: body.title, body: body.body })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/issues/comment': {
            const body = await readJsonBody(req)
            const result = await service.addComment(body.owner, body.repo, { number: body.number, body: body.body })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/issues/state': {
            const body = await readJsonBody(req)
            const result = await service.setIssueState(body.owner, body.repo, { number: body.number, state: body.state })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/pulls/merge': {
            const body = await readJsonBody(req)
            const result = await service.mergePull(body.owner, body.repo, { number: body.number, method: body.method, sha: body.sha })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/runs/rerun': {
            const body = await readJsonBody(req)
            const result = await service.rerunRun(body.owner, body.repo, { runId: body.runId })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/runs/cancel': {
            const body = await readJsonBody(req)
            const result = await service.cancelRun(body.owner, body.repo, { runId: body.runId })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/runs/rerun-failed': {
            const body = await readJsonBody(req)
            const result = await service.rerunFailedRun(body.owner, body.repo, { runId: body.runId })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/issues/update': {
            const body = await readJsonBody(req)
            const result = await service.updateItem(body.owner, body.repo, {
              number: body.number, title: body.title, body: body.body, labels: body.labels,
              assignees: body.assignees, milestone: body.milestone, isPull: body.isPull,
            })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/pulls/review': {
            const body = await readJsonBody(req)
            const result = await service.submitReview(body.owner, body.repo, { number: body.number, event: body.event, body: body.body })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/pulls/draft': {
            const body = await readJsonBody(req)
            const result = await service.setPullDraft(body.owner, body.repo, { number: body.number, draft: body.draft })
            return sendJson(res, 200, { ok: true, ...result })
          }
          case '/workflows/dispatch': {
            const body = await readJsonBody(req)
            const result = await service.dispatchWorkflow(body.owner, body.repo, {
              workflowId: body.workflowId, ref: body.ref, inputs: body.inputs,
            })
            return sendJson(res, 200, { ok: true, ...result })
          }
          default:
            return sendJson(res, 404, { ok: false, error: { code: 'not-found', message: '未知接口。' } })
        }
      }

      res.setHeader('allow', 'GET, POST')
      return sendJson(res, 405, { ok: false, error: { code: 'method-not-allowed', message: '不支持的请求方法。' } })
    } catch (error) {
      sendError(res, error)
    }
  }
}

/**
 * @param ctx - Host plugin context with `webServer` and `credentials`.
 */
export function apply(ctx) {
  const service = createGitHubPanelService(ctx)
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE_PREFIX,
    handler: createHandler(service),
  }), 'dsh-github-h: GitHub REST routes')
}
