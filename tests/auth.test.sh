#!/usr/bin/env bash
# 鉴权与连接测试
# 覆盖：token 缺失、格式非法、GitHub 拒绝的失效 token、已存凭据过期、连接成功。
# 全程使用内存凭据库与 mock fetch，不访问真实 GitHub，不读写真实 DSH 凭据。
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd -- "${SCRIPT_DIR}/.." && pwd)"
cd "${REPO_DIR}"

node --input-type=module <<'NODE'
import assert from 'node:assert/strict'
import {
  createGitHubPanelService,
  GitHubPanelError,
  OWN_RECORD_KEY,
  SHARED_RECORD_KEY,
} from './github.js'

// 仅用于测试的占位 token，不是真实 GitHub 凭据。
const VALID_TOKEN = 'fixture-token-auth-test-0123456789'
const API_USER_URL = 'https://api.github.com/user'
let passed = 0

async function test(name, fn) {
  try {
    await fn()
    passed += 1
    console.log(`ok ${passed} - ${name}`)
  } catch (error) {
    console.error(`not ok - ${name}`)
    throw error
  }
}

function makeCredentials(initial = {}) {
  const records = new Map(Object.entries(initial))
  const calls = { reads: [], writes: [], deletes: [] }
  return {
    records,
    calls,
    async readRecord(key) {
      calls.reads.push(key)
      return records.get(key)
    },
    async modifyRecord(key, updater) {
      calls.writes.push(key)
      const next = await updater(records.get(key))
      records.set(key, next)
      return next
    },
    async deleteRecord(key) {
      calls.deletes.push(key)
      records.delete(key)
    },
  }
}

function mockResponse(status, data, headers = {}) {
  const text = typeof data === 'string' ? data : JSON.stringify(data)
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(headers),
    async text() {
      return text
    },
  }
}

function installFetch(handler) {
  const calls = []
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init })
    return handler(String(url), init, calls.length)
  }
  return calls
}

function assertPanelError(error, code, httpStatus) {
  assert.ok(error instanceof GitHubPanelError, 'expected GitHubPanelError')
  assert.equal(error.code, code)
  assert.equal(error.httpStatus, httpStatus)
  return true
}

const realFetch = globalThis.fetch
try {
  await test('token 缺失：status 返回未连接，业务接口返回 no-token 且不发起网络请求', async () => {
    const credentials = makeCredentials()
    const calls = installFetch(() => {
      throw new Error('fetch must not be called without a token')
    })
    const service = createGitHubPanelService({ credentials })

    assert.deepEqual(await service.status(), { connected: false })
    await assert.rejects(service.listRepos(), error => assertPanelError(error, 'no-token', 400))
    await assert.rejects(service.getRepo('octo', 'demo'), error => assertPanelError(error, 'no-token', 400))
    assert.equal(calls.length, 0, '没有 token 时不应访问 GitHub')
    assert.equal(credentials.calls.writes.length, 0, '没有 token 时不应写凭据库')
    assert.equal(credentials.records.size, 0)
  })

  await test('token 缺失或格式非法：connect 拒绝且不访问 GitHub、不落库', async () => {
    const credentials = makeCredentials()
    const calls = installFetch(() => {
      throw new Error('fetch must not be called for a malformed token')
    })
    const service = createGitHubPanelService({ credentials })
    const badTokens = [undefined, null, '', '   ', 'too-short', 'x'.repeat(256), `${VALID_TOKEN}\nmore`, `${VALID_TOKEN}\u0000`]

    for (const token of badTokens) {
      await assert.rejects(service.connect(token), error => assertPanelError(error, 'invalid-token', 400))
    }
    assert.equal(calls.length, 0, '格式非法时不应访问 GitHub')
    assert.equal(credentials.calls.writes.length, 0, '格式非法时不应写凭据库')
    assert.equal(credentials.records.size, 0)
    assert.equal(credentials.calls.reads.length, 0)
  })

  await test('失效 token：GitHub 返回 401 时 connect 报 invalid-token，且不保存凭据', async () => {
    const credentials = makeCredentials()
    const calls = installFetch(url => {
      assert.equal(url, API_USER_URL)
      return mockResponse(401, { message: 'Bad credentials' })
    })
    const service = createGitHubPanelService({ credentials })

    await assert.rejects(service.connect(VALID_TOKEN), error => assertPanelError(error, 'invalid-token', 400))
    assert.equal(calls.length, 1, 'connect 应只校验一次 /user')
    assert.equal(calls[0].init.headers.Authorization, `Bearer ${VALID_TOKEN}`)
    assert.equal(calls[0].init.headers.Accept, 'application/vnd.github+json')
    assert.equal(calls[0].init.headers['X-GitHub-Api-Version'], '2022-11-28')
    assert.equal(calls[0].init.headers['User-Agent'], 'dsh-github-panel')
    assert.equal(credentials.calls.writes.length, 0, '被 GitHub 拒绝的 token 不应写入凭据库')
    assert.equal(credentials.records.size, 0)
  })

  await test('已保存 token 已失效：status 标记 invalid，业务接口返回 unauthorized', async () => {
    const credentials = makeCredentials({
      [OWN_RECORD_KEY]: { kind: 'grant', payload: { version: 1, token: VALID_TOKEN } },
    })
    const calls = installFetch(url => {
      if (url === API_USER_URL || url.startsWith('https://api.github.com/user/repos?')) {
        return mockResponse(401, { message: 'Bad credentials' })
      }
      throw new Error(`unexpected URL: ${url}`)
    })
    const service = createGitHubPanelService({ credentials })

    assert.deepEqual(await service.status(), { connected: false, invalid: true, source: 'own' })
    await assert.rejects(service.listRepos(), error => assertPanelError(error, 'unauthorized', 401))
    assert.equal(calls.length, 2, 'status 调用 /user，listRepos 调用 /user/repos')
    assert.equal(calls[0].url, API_USER_URL)
    assert.equal(calls[1].url, 'https://api.github.com/user/repos?per_page=50&sort=pushed&direction=desc&affiliation=owner,collaborator,organization_member')
    assert.equal(calls[0].init.headers.Authorization, `Bearer ${VALID_TOKEN}`)
    assert.equal(calls[1].init.headers.Authorization, `Bearer ${VALID_TOKEN}`)
    assert.equal(credentials.calls.writes.length, 0)
    assert.equal(credentials.records.get(OWN_RECORD_KEY).payload.token, VALID_TOKEN, '失效不等于自动删除原凭据')
  })

  await test('连接成功：token 仅作为 Bearer 发给 GitHub，/user 成功后保存凭据并返回已连接状态', async () => {
    const credentials = makeCredentials()
    const calls = installFetch((url, init) => {
      assert.equal(url, API_USER_URL)
      assert.equal(init.method, 'GET')
      assert.equal(init.headers.Authorization, `Bearer ${VALID_TOKEN}`)
      return mockResponse(
        200,
        {
          login: 'octocat',
          name: 'The Octocat',
          avatar_url: 'https://avatars.githubusercontent.com/u/583231',
          html_url: 'https://github.com/octocat',
          public_repos: 8,
        },
        { 'x-oauth-scopes': 'repo, read:user' },
      )
    })
    const service = createGitHubPanelService({ credentials })

    const result = await service.connect(`  ${VALID_TOKEN}  `)
    assert.deepEqual(result, {
      connected: true,
      source: 'own',
      user: {
        login: 'octocat',
        name: 'The Octocat',
        avatarUrl: 'https://avatars.githubusercontent.com/u/583231',
        htmlUrl: 'https://github.com/octocat',
        publicRepos: 8,
      },
      scopes: ['repo', 'read:user'],
    })
    assert.equal(calls.length, 2, 'connect 先校验 /user，再通过 status 复核连接')
    assert.equal(calls[0].init.headers.Authorization, `Bearer ${VALID_TOKEN}`, 'token 应去除首尾空白后发送')
    assert.equal(credentials.calls.writes.length, 1)
    assert.deepEqual(credentials.calls.writes, [OWN_RECORD_KEY])

    const saved = credentials.records.get(OWN_RECORD_KEY)
    assert.equal(saved.kind, 'grant')
    assert.equal(saved.payload.version, 1)
    assert.equal(saved.payload.token, VALID_TOKEN)
    assert.equal(saved.payload.login, 'octocat')
    assert.equal(saved.payload.name, 'The Octocat')
    assert.equal(saved.payload.avatarUrl, 'https://avatars.githubusercontent.com/u/583231')
    assert.equal(saved.payload.htmlUrl, 'https://github.com/octocat')
    assert.deepEqual(saved.payload.scopes, ['repo', 'read:user'])
    assert.ok(!Number.isNaN(Date.parse(saved.payload.savedAt)), 'savedAt 应为可解析的时间戳')

    const status = await service.status()
    assert.equal(status.connected, true)
    assert.equal(status.source, 'own')
    assert.equal(status.user.login, 'octocat')
    assert.equal(calls.length, 3)
    assert.ok(credentials.calls.reads.includes(OWN_RECORD_KEY))
  })

  await test('连接成功（共享凭据）：仅回退读取已有 github/default，不覆盖自有记录', async () => {
    const shared = { kind: 'grant', payload: { version: 1, token: VALID_TOKEN } }
    const credentials = makeCredentials({ [SHARED_RECORD_KEY]: shared })
    const calls = installFetch(url => {
      assert.equal(url, API_USER_URL)
      return mockResponse(200, { login: 'hubot', public_repos: 0 })
    })
    const service = createGitHubPanelService({ credentials })

    assert.deepEqual(credentials.calls.reads, [])
    const status = await service.status()
    assert.equal(status.connected, true)
    assert.equal(status.source, 'shared')
    assert.equal(status.user.login, 'hubot')
    assert.equal(calls.length, 1)
    assert.equal(calls[0].init.headers.Authorization, `Bearer ${VALID_TOKEN}`)
    assert.deepEqual(credentials.calls.reads, [OWN_RECORD_KEY, SHARED_RECORD_KEY])
    assert.equal(credentials.calls.writes.length, 0)
    assert.equal(credentials.calls.deletes.length, 0)
    assert.equal(credentials.records.get(SHARED_RECORD_KEY), shared)
    assert.equal(credentials.records.has(OWN_RECORD_KEY), false)
  })

  console.log(`auth.test.sh: ${passed} tests passed (missing, malformed, rejected, expired, success)`)
} finally {
  globalThis.fetch = realFetch
}
NODE
