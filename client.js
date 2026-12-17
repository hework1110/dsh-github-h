window.__ModuleLoader__.load({
  id: 'dsh-github-h',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef } = React

    const KIND = 'dsh-github-h'
    const NS = 'dsh-github-h'
    const STORAGE_KEY = 'dsh-github-h:last-repo'
    const API_ROOT = 'dsh-github-h/api/'
    const RUNS_PER_PAGE = 20

    // ------------------------------------------------------------------ copy

    const zh = {
      title: 'GitHub 工作台',
      tabTitle: 'GitHub',
      guideTitle: 'GitHub 工作台',
      guideDescription: '查看并操作仓库的 Issues、Pull requests 与 Actions',
      launcherTitle: '打开 GitHub 工作台',
      loading: '加载中…',
      retry: '重试',
      refresh: '刷新',
      errorTitle: '加载失败',
      connectTitle: '连接 GitHub',
      connectIntro: '粘贴 Personal Access Token，连接后可在右侧栏查看并操作仓库的 Issues、Pull requests 与 Actions。',
      manageTitle: 'GitHub 账户',
      tokenLabel: 'Personal Access Token',
      tokenPlaceholder: 'ghp_… 或 github_pat_…',
      showToken: '显示',
      hideToken: '隐藏',
      connect: '连接',
      connecting: '正在验证…',
      saveToken: '保存并连接',
      cancel: '取消',
      tokenHint: 'Token 只保存在本机的 DSH 凭据库中，不会写入插件配置。',
      scopeHint: '经典 Token 请勾选 repo 范围；细粒度 Token 需要目标仓库 Issues、Pull requests、Actions 的读写权限。只读浏览可只授予读取权限。',
      tokenLinksIntro: '还没有 Token？',
      classicToken: '创建经典 Token',
      fineGrainedToken: '创建细粒度 Token',
      connectedWithPat: '已连接 · Personal Access Token',
      sharedCredential: '已连接 · 使用 DSH 已有的 GitHub 凭据',
      sharedNote: '当前使用的是 DSH 中已有的 GitHub 凭据；在这里保存 Token 后，本插件会优先使用你刚保存的 Token。',
      accountSettings: '账户与 Token',
      backToWorkbench: '返回工作台',
      disconnect: '断开连接',
      confirmDisconnect: '确认断开',
      cancelDisconnect: '取消断开',
      actionComment: '评论',
      actionClose: '关闭',
      actionReopen: '重新打开',
      actionMerge: '合并',
      actionRerun: '重跑',
      actionCancelRun: '取消运行',
      newIssue: '新建 Issue',
      createIssueTitle: '新建 Issue',
      issueTitleLabel: '标题',
      issueTitlePlaceholder: 'Issue 标题',
      issueBodyLabel: '正文（可选）',
      issueBodyPlaceholder: '补充描述、复现步骤或背景…',
      createIssueSubmit: '创建 Issue',
      commentTitlePrefix: '评论',
      commentPlaceholder: '写下评论…',
      commentSubmit: '发表评论',
      closeTitlePrefix: '关闭',
      closeBody: '关闭后仍可重新打开。',
      closeSubmit: '确认关闭',
      reopenTitlePrefix: '重新打开',
      reopenBody: '重新打开后它会回到打开状态。',
      reopenSubmit: '重新打开',
      mergeTitlePrefix: '合并 Pull request',
      mergeBody: '合并会直接写入仓库，无法在面板中撤销（可稍后在 GitHub 上 revert）。',
      mergeMethodLabel: '合并方式',
      mergeMethodMerge: 'Merge commit',
      mergeMethodSquash: 'Squash and merge',
      mergeMethodRebase: 'Rebase and merge',
      mergeSubmit: '确认合并',
      rerunTitlePrefix: '重跑工作流运行',
      rerunBody: '将重新运行这次工作流。',
      rerunSubmit: '确认重跑',
      cancelRunTitlePrefix: '取消工作流运行',
      cancelRunBody: '正在运行或排队的作业会被取消。',
      cancelRunSubmit: '确认取消',
      noticeIssueCreated: '已创建 Issue',
      noticeCommentAdded: '已发表评论',
      noticeClosed: '已关闭',
      noticeReopened: '已重新打开',
      noticeMerged: '已合并 Pull request',
      noticeRerun: '已请求重跑',
      noticeCancelRun: '已请求取消',
      disconnectWarning: '断开后会删除本插件保存的 Token。',
      invalidCredential: '已保存的 GitHub 凭据已失效，请重新填写 Personal Access Token。',
      repoLabel: '仓库',
      noRepoSelected: '选择一个仓库',
      reposLoading: '正在加载仓库…',
      noRepos: '这个账号下没有可访问的仓库。',
      addRepo: '输入 owner/repo',
      manualRepoPlaceholder: 'owner/repo',
      manualRepoOpen: '打开',
      manualRepoInvalid: '格式应为 owner/repo',
      stars: 'Star',
      forks: 'Fork',
      tabIssues: 'Issues',
      tabPulls: 'Pull requests',
      tabActions: 'Actions',
      filterOpen: '打开',
      filterClosed: '已关闭',
      filterAll: '全部',
      filterLabel: '状态筛选',
      issuesEmptyOpen: '没有打开的 Issue',
      issuesEmptyClosed: '没有已关闭的 Issue',
      issuesEmptyAll: '这个仓库还没有 Issue',
      pullsEmptyOpen: '没有打开的 Pull request',
      pullsEmptyClosed: '没有已关闭的 Pull request',
      pullsEmptyAll: '这个仓库还没有 Pull request',
      runsEmpty: '还没有 Actions 运行记录',
      loadMore: '加载更多',
      loadingMore: '正在加载…',
      openOnGitHub: '在 GitHub 打开',
      privateRepo: '私有',
      draft: '草稿',
      merged: '已合并',
      prOpen: '打开',
      prClosed: '已关闭',
      stateOpen: '打开',
      stateClosed: '已关闭',
      commentsSuffix: '条评论',
      commentsSuffixOne: '条评论',
      runsTotal: '运行记录总数',
      branchFlow: '源分支 → 目标分支',
      statusQueued: '排队中',
      statusInProgress: '运行中',
      statusWaiting: '等待中',
      statusCompleted: '已完成',
      conclusionSuccess: '成功',
      conclusionFailure: '失败',
      conclusionCancelled: '已取消',
      conclusionSkipped: '已跳过',
      conclusionTimedOut: '已超时',
      conclusionActionRequired: '需要处理',
      conclusionNeutral: '已结束',
      conclusionStale: '已过期',
      conclusionStartupFailure: '启动失败',
      noDescription: '这个仓库没有描述。',
      errUnauthorized: 'GitHub 凭据无效或已过期，请重新填写 Personal Access Token。',
      errInvalidToken: 'Token 无效或已过期，请检查后重试。',
      errNoToken: '尚未连接 GitHub。',
      errRateLimited: 'GitHub API 速率限制已达上限，请稍后再试。',
      errForbidden: '当前 Token 没有执行这次请求的权限。',
      errNotFound: '找不到这个仓库或资源，也可能当前 Token 无权访问。',
      errValidation: 'GitHub 拒绝了这次请求。',
      errNetwork: '无法连接 GitHub，请检查网络后重试。',
      errTimeout: '连接 GitHub 超时，请稍后重试。',
      errBadRequest: '请求格式不正确。',
      errStorage: '无法读写 DSH 凭据库。',
      errUnknown: '操作失败，请稍后重试。',
      errGitHub: 'GitHub 返回了错误。',
      errConflict: '操作没有完成：状态可能已变化或存在冲突，请刷新后重试。',
    }

    const en = {
      title: 'GitHub workbench',
      tabTitle: 'GitHub',
      guideTitle: 'GitHub workbench',
      guideDescription: 'Browse and act on a repository’s issues, pull requests, and Actions',
      launcherTitle: 'Open GitHub workbench',
      loading: 'Loading…',
      retry: 'Retry',
      refresh: 'Refresh',
      errorTitle: 'Could not load',
      connectTitle: 'Connect GitHub',
      connectIntro: 'Paste a Personal Access Token to browse and act on a repository’s issues, pull requests, and Actions from the right sidebar.',
      manageTitle: 'GitHub account',
      tokenLabel: 'Personal Access Token',
      tokenPlaceholder: 'ghp_… or github_pat_…',
      showToken: 'Show',
      hideToken: 'Hide',
      connect: 'Connect',
      connecting: 'Verifying…',
      saveToken: 'Save and connect',
      cancel: 'Cancel',
      tokenHint: 'The token stays in this machine’s DSH credential store and is never written to plugin configuration.',
      scopeHint: 'Classic tokens need the repo scope; fine-grained tokens need read and write access to Issues, Pull requests, and Actions on the repositories you want to change. Read-only access is enough for browsing only.',
      tokenLinksIntro: 'No token yet?',
      classicToken: 'Create a classic token',
      fineGrainedToken: 'Create a fine-grained token',
      connectedWithPat: 'Connected · Personal Access Token',
      sharedCredential: 'Connected · using an existing DSH GitHub credential',
      sharedNote: 'This plugin is using an existing GitHub credential from DSH. Saving a token here makes the plugin prefer that token.',
      accountSettings: 'Account and token',
      backToWorkbench: 'Back to workbench',
      disconnect: 'Disconnect',
      confirmDisconnect: 'Confirm disconnect',
      cancelDisconnect: 'Cancel disconnect',
      actionComment: 'Comment',
      actionClose: 'Close',
      actionReopen: 'Reopen',
      actionMerge: 'Merge',
      actionRerun: 'Rerun',
      actionCancelRun: 'Cancel run',
      newIssue: 'New issue',
      createIssueTitle: 'New issue',
      issueTitleLabel: 'Title',
      issueTitlePlaceholder: 'Issue title',
      issueBodyLabel: 'Description (optional)',
      issueBodyPlaceholder: 'Add details, steps to reproduce, or context…',
      createIssueSubmit: 'Create issue',
      commentTitlePrefix: 'Comment on',
      commentPlaceholder: 'Write a comment…',
      commentSubmit: 'Post comment',
      closeTitlePrefix: 'Close',
      closeBody: 'You can reopen it later.',
      closeSubmit: 'Confirm close',
      reopenTitlePrefix: 'Reopen',
      reopenBody: 'It will return to the open state.',
      reopenSubmit: 'Reopen',
      mergeTitlePrefix: 'Merge pull request',
      mergeBody: 'Merging writes directly to the repository and cannot be undone from this panel (you can revert it on GitHub later).',
      mergeMethodLabel: 'Merge method',
      mergeMethodMerge: 'Merge commit',
      mergeMethodSquash: 'Squash and merge',
      mergeMethodRebase: 'Rebase and merge',
      mergeSubmit: 'Confirm merge',
      rerunTitlePrefix: 'Rerun workflow run',
      rerunBody: 'This workflow run will be executed again.',
      rerunSubmit: 'Confirm rerun',
      cancelRunTitlePrefix: 'Cancel workflow run',
      cancelRunBody: 'The queued or running jobs will be cancelled.',
      cancelRunSubmit: 'Confirm cancel',
      noticeIssueCreated: 'Issue created',
      noticeCommentAdded: 'Comment posted',
      noticeClosed: 'Closed',
      noticeReopened: 'Reopened',
      noticeMerged: 'Pull request merged',
      noticeRerun: 'Rerun requested',
      noticeCancelRun: 'Cancellation requested',
      disconnectWarning: 'Disconnecting deletes the token saved by this plugin.',
      invalidCredential: 'The saved GitHub credential is no longer valid. Enter a Personal Access Token again.',
      repoLabel: 'Repository',
      noRepoSelected: 'Choose a repository',
      reposLoading: 'Loading repositories…',
      noRepos: 'No repositories are accessible to this account.',
      addRepo: 'Enter owner/repo',
      manualRepoPlaceholder: 'owner/repo',
      manualRepoOpen: 'Open',
      manualRepoInvalid: 'Use the owner/repo form',
      stars: 'Stars',
      forks: 'Forks',
      tabIssues: 'Issues',
      tabPulls: 'Pull requests',
      tabActions: 'Actions',
      filterOpen: 'Open',
      filterClosed: 'Closed',
      filterAll: 'All',
      filterLabel: 'Filter by state',
      issuesEmptyOpen: 'No open issues',
      issuesEmptyClosed: 'No closed issues',
      issuesEmptyAll: 'This repository has no issues yet',
      pullsEmptyOpen: 'No open pull requests',
      pullsEmptyClosed: 'No closed pull requests',
      pullsEmptyAll: 'This repository has no pull requests yet',
      runsEmpty: 'No Actions runs yet',
      loadMore: 'Load more',
      loadingMore: 'Loading…',
      openOnGitHub: 'Open on GitHub',
      privateRepo: 'Private',
      draft: 'Draft',
      merged: 'Merged',
      prOpen: 'Open',
      prClosed: 'Closed',
      stateOpen: 'Open',
      stateClosed: 'Closed',
      commentsSuffix: 'comments',
      commentsSuffixOne: 'comment',
      runsTotal: 'Total runs',
      branchFlow: 'Head → base',
      statusQueued: 'Queued',
      statusInProgress: 'In progress',
      statusWaiting: 'Waiting',
      statusCompleted: 'Completed',
      conclusionSuccess: 'Success',
      conclusionFailure: 'Failure',
      conclusionCancelled: 'Cancelled',
      conclusionSkipped: 'Skipped',
      conclusionTimedOut: 'Timed out',
      conclusionActionRequired: 'Action required',
      conclusionNeutral: 'Finished',
      conclusionStale: 'Stale',
      conclusionStartupFailure: 'Startup failure',
      noDescription: 'This repository has no description.',
      errUnauthorized: 'The GitHub credential is invalid or expired. Enter a Personal Access Token again.',
      errInvalidToken: 'The token is invalid or expired. Check it and try again.',
      errNoToken: 'GitHub is not connected yet.',
      errRateLimited: 'The GitHub API rate limit is reached. Try again later.',
      errForbidden: 'The current token is not allowed to make this request.',
      errNotFound: 'Repository or resource not found, or the current token cannot access it.',
      errValidation: 'GitHub rejected this request.',
      errNetwork: 'Could not reach GitHub. Check the network and try again.',
      errTimeout: 'The GitHub request timed out. Try again later.',
      errBadRequest: 'The request was malformed.',
      errStorage: 'Could not read or write the DSH credential store.',
      errUnknown: 'Something went wrong. Try again later.',
      errGitHub: 'GitHub returned an error.',
      errConflict: 'The operation did not complete: the state may have changed or there is a conflict. Refresh and try again.',
    }

    const ERROR_KEY = {
      'unauthorized': 'errUnauthorized',
      'invalid-token': 'errInvalidToken',
      'no-token': 'errNoToken',
      'rate-limited': 'errRateLimited',
      'forbidden': 'errForbidden',
      'not-found': 'errNotFound',
      'validation': 'errValidation',
      'conflict': 'errConflict',
      'network': 'errNetwork',
      'timeout': 'errTimeout',
      'bad-request': 'errBadRequest',
      'payload-too-large': 'errBadRequest',
      'storage-failed': 'errStorage',
      'github-error': 'errGitHub',
      'internal': 'errUnknown',
      'http-401': 'errUnauthorized',
      'http-403': 'errForbidden',
      'http-404': 'errNotFound',
    }
    const SHOW_DETAIL = new Set(['validation', 'forbidden', 'github-error', 'conflict'])

    function errorText(error, t) {
      const code = error && error.code
      const key = ERROR_KEY[code]
      let text = key ? t(key) : (error && error.message ? error.message : t('errUnknown'))
      const detail = error && typeof error.detail === 'string' ? error.detail.trim() : ''
      if (detail !== '' && SHOW_DETAIL.has(code) && !text.includes(detail)) text = text + ' ' + detail
      return text
    }

    // ------------------------------------------------------------------- API

    function apiUrl(path) {
      const relative = API_ROOT + String(path).replace(/^\/+/, '')
      if (typeof document !== 'undefined' && document.baseURI) return new URL(relative, document.baseURI).href
      return '/' + relative
    }

    async function apiRequest(path, options) {
      const method = options && options.method ? options.method : 'GET'
      const body = options && options.body !== undefined ? options.body : undefined
      const headers = {}
      if (body !== undefined) {
        headers['content-type'] = 'application/json'
        headers['x-dsh-github-h'] = '1'
      }
      let response
      try {
        response = await fetch(apiUrl(path), {
          method,
          cache: 'no-store',
          credentials: 'same-origin',
          headers,
          body: body !== undefined ? JSON.stringify(body) : undefined,
        })
      } catch {
        const error = new Error('network')
        error.code = 'network'
        throw error
      }
      let data
      try {
        data = await response.json()
      } catch {
        data = undefined
      }
      if (!response.ok || !data || data.ok === false) {
        const payload = data && data.error ? data.error : {}
        const error = new Error(typeof payload.message === 'string' ? payload.message : 'HTTP ' + response.status)
        error.code = typeof payload.code === 'string' ? payload.code : 'http-' + response.status
        error.detail = typeof payload.detail === 'string' ? payload.detail : ''
        error.status = response.status
        throw error
      }
      return data
    }

    function requestList(owner, name, tab, state, page) {
      const query = 'owner=' + encodeURIComponent(owner) + '&repo=' + encodeURIComponent(name) + '&page=' + page
      if (tab === 'issues') return apiRequest('issues?' + query + '&state=' + state)
      if (tab === 'pulls') return apiRequest('pulls?' + query + '&state=' + state)
      return apiRequest('runs?' + query)
    }

    function parseRepoKey(value) {
      if (typeof value !== 'string') return null
      const slash = value.indexOf('/')
      if (slash <= 0 || slash !== value.lastIndexOf('/') || slash === value.length - 1) return null
      const owner = value.slice(0, slash)
      const name = value.slice(slash + 1)
      if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(owner) || !/^[A-Za-z0-9._-]+$/.test(name)) return null
      return [owner, name]
    }

    function normalizeRepoInput(raw) {
      let value = String(raw || '').trim()
      value = value.replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '')
      return parseRepoKey(value) ? value : ''
    }

    function readSavedRepo() {
      try {
        const value = localStorage.getItem(STORAGE_KEY)
        return value && parseRepoKey(value) ? value : ''
      } catch {
        return ''
      }
    }

    // --------------------------------------------------------------- helpers

    function languageTag() {
      try {
        return document.documentElement.lang || navigator.language || 'zh-CN'
      } catch {
        return 'zh-CN'
      }
    }

    function relativeTime(iso, nowMs) {
      if (!iso) return ''
      const then = Date.parse(iso)
      if (!Number.isFinite(then)) return ''
      const diffSec = Math.round((then - nowMs) / 1000)
      const abs = Math.abs(diffSec)
      try {
        const rtf = new Intl.RelativeTimeFormat(languageTag(), { numeric: 'auto' })
        if (abs < 45) return rtf.format(0, 'second')
        if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute')
        if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour')
        if (abs < 86400 * 30) return rtf.format(Math.round(diffSec / 86400), 'day')
        if (abs < 86400 * 365) return rtf.format(Math.round(diffSec / (86400 * 30)), 'month')
        return rtf.format(Math.round(diffSec / (86400 * 365)), 'year')
      } catch {
        return new Date(then).toLocaleDateString()
      }
    }

    function runStatusInfo(run, t) {
      switch (run.status) {
        case 'queued': return { text: t('statusQueued'), tone: 'idle', pulse: false }
        case 'in_progress': return { text: t('statusInProgress'), tone: 'warn', pulse: true }
        case 'waiting':
        case 'pending':
        case 'requested': return { text: t('statusWaiting'), tone: 'idle', pulse: false }
        case 'completed': {
          switch (run.conclusion) {
            case 'success': return { text: t('conclusionSuccess'), tone: 'success', pulse: false }
            case 'failure': return { text: t('conclusionFailure'), tone: 'error', pulse: false }
            case 'timed_out': return { text: t('conclusionTimedOut'), tone: 'error', pulse: false }
            case 'startup_failure': return { text: t('conclusionStartupFailure'), tone: 'error', pulse: false }
            case 'action_required': return { text: t('conclusionActionRequired'), tone: 'warn', pulse: false }
            case 'cancelled': return { text: t('conclusionCancelled'), tone: 'idle', pulse: false }
            case 'skipped': return { text: t('conclusionSkipped'), tone: 'idle', pulse: false }
            case 'stale': return { text: t('conclusionStale'), tone: 'idle', pulse: false }
            case 'neutral': return { text: t('conclusionNeutral'), tone: 'idle', pulse: false }
            default: return { text: t('statusCompleted'), tone: 'idle', pulse: false }
          }
        }
        default: return { text: t('statusCompleted'), tone: 'idle', pulse: false }
      }
    }

    // ---------------------------------------------------------- presentation

    const CSS = `
.ghp-root { box-sizing: border-box; display: flex; flex-direction: column; height: 100%; min-height: 0; overflow-y: auto; padding: 12px 12px 20px; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.45; background: transparent; }
.ghp-root.ghp-main-view { overflow: hidden; padding-bottom: 0; }
.ghp-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding-bottom: 20px; }
.ghp-root *, .ghp-root *::before, .ghp-root *::after { box-sizing: border-box; }
.ghp-root button { font: inherit; color: inherit; cursor: pointer; }
.ghp-root button:disabled { cursor: default; opacity: .55; }
.ghp-root :focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.ghp-root h2 { margin: 0; }
.ghp-root a { color: var(--dsw-alias-brand-primary); text-decoration: none; }
.ghp-root a:hover { text-decoration: underline; }
.ghp-root a.ghp-item-main { display: block; color: inherit; text-decoration: none; }
.ghp-root a.ghp-item-main:hover { text-decoration: none; }
.ghp-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: none; margin-bottom: 10px; }
.ghp-account { display: flex; align-items: center; gap: 8px; min-width: 0; }
.ghp-avatar { flex: none; width: 26px; height: 26px; border-radius: 50%; object-fit: cover; background: var(--dsw-alias-bg-layer-2); }
.ghp-avatar-fallback { display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.ghp-account-text { display: flex; flex-direction: column; min-width: 0; }
.ghp-login { font-size: 13px; font-weight: 600; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ghp-account-sub { max-width: 230px; font-size: 11px; line-height: 1.35; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ghp-top-actions { display: flex; flex: none; gap: 2px; }
.ghp-icon-btn { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 28px; height: 28px; padding: 0; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); }
.ghp-icon-btn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.ghp-icon-btn-active { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.ghp-repo-row { display: flex; align-items: center; gap: 6px; flex: none; }
.ghp-select { flex: 1; min-width: 0; height: 30px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
.ghp-select option { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
.ghp-select:disabled { opacity: .65; }
.ghp-manual-form { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
.ghp-manual-form .ghp-input { flex: 1 1 140px; }
.ghp-manual-form .ghp-error { flex-basis: 100%; margin-top: 0; }
.ghp-repo-summary { flex: none; margin-top: 10px; padding: 9px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.ghp-repo-desc { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-primary); }
.ghp-repo-stats { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-top: 5px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.ghp-repo-stats strong { font-weight: 600; color: var(--dsw-alias-label-primary); }
.ghp-tabs { display: flex; align-items: center; gap: 2px; flex: none; margin-top: 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); overflow-x: auto; scrollbar-width: none; }
.ghp-tabs::-webkit-scrollbar { display: none; }
.ghp-tab { flex: none; margin-bottom: -1px; padding: 6px 8px 7px; border: 0; border-bottom: 2px solid transparent; border-radius: 4px 4px 0 0; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; white-space: nowrap; }
.ghp-tab:hover { color: var(--dsw-alias-label-primary); }
.ghp-tab-active { border-bottom-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); font-weight: 600; }
.ghp-filter-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 8px; flex: none; margin-top: 9px; }
.ghp-seg { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); }
.ghp-seg-btn { padding: 2px 8px; border: 0; border-radius: 999px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; white-space: nowrap; }
.ghp-seg-btn:hover { color: var(--dsw-alias-label-primary); }
.ghp-seg-btn-active { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-weight: 600; box-shadow: 0 0 0 1px var(--dsw-alias-border-l1); }
.ghp-meta-text { font-size: 11px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.ghp-list { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
.ghp-item { display: block; padding: 9px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); transition: border-color .12s ease, background .12s ease; }
.ghp-item:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.ghp-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 7px; padding-top: 6px; border-top: 1px solid var(--dsw-alias-border-l1); }
.ghp-action-btn { display: inline-flex; align-items: center; justify-content: center; height: 24px; padding: 0 7px; border: 1px solid transparent; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1; white-space: nowrap; }
.ghp-action-btn:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
.ghp-action-btn-accent { color: var(--dsw-alias-brand-primary); }
.ghp-action-btn-danger:hover { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); color: var(--dsw-alias-state-error-primary); }
.ghp-action-panel { flex: none; display: flex; flex-direction: column; gap: 7px; margin-top: 10px; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.ghp-action-title { color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; }
.ghp-action-target { margin-top: -4px; overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.ghp-action-text { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }
.ghp-textarea { box-sizing: border-box; width: 100%; min-height: 72px; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 1.5; resize: vertical; outline: none; }
.ghp-textarea::placeholder { color: var(--dsw-alias-label-secondary); opacity: .65; }
.ghp-textarea:focus { border-color: var(--dsw-alias-brand-primary); }
.ghp-root textarea.ghp-textarea:focus-visible { outline: none; border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 25%, transparent); }
.ghp-flash { flex: none; margin-top: 10px; padding: 7px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.ghp-flash-success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent); }
.ghp-btn-sm { height: 26px; padding: 0 9px; font-size: 11.5px; }
.ghp-item-row { display: flex; align-items: flex-start; gap: 8px; }
.ghp-item-title { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: 12.5px; font-weight: 600; line-height: 1.45; color: var(--dsw-alias-label-primary); }
.ghp-run-title { margin-top: 1px; overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.ghp-item-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.ghp-item-meta > span { display: inline-flex; align-items: center; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ghp-run-meta { padding-left: 16px; }
.ghp-dot { display: inline-block; flex: none; width: 8px; height: 8px; margin-top: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); }
.ghp-dot-success { background: var(--dsw-alias-state-success-primary); }
.ghp-dot-error { background: var(--dsw-alias-state-error-primary); }
.ghp-dot-warn { background: var(--dsw-alias-state-warn-primary); }
.ghp-dot-brand { background: var(--dsw-alias-brand-primary); }
.ghp-dot-idle { background: var(--dsw-alias-state-idle-primary); }
.ghp-pulse { animation: ghp-pulse 1.4s ease-in-out infinite; }
@keyframes ghp-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
.ghp-chip { display: inline-block; flex: none; padding: 1px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; white-space: nowrap; }
.ghp-chip-success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent); color: var(--dsw-alias-state-success-primary); }
.ghp-chip-warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 40%, transparent); color: var(--dsw-alias-state-warn-primary); }
.ghp-chip-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); color: var(--dsw-alias-state-error-primary); }
.ghp-chip-brand { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent); color: var(--dsw-alias-brand-primary); }
.ghp-chip-idle { color: var(--dsw-alias-label-secondary); }
.ghp-branch { display: flex; align-items: center; gap: 5px; min-width: 0; margin-top: 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.ghp-branch-name { max-width: 150px; overflow: hidden; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px; background: var(--dsw-alias-bg-layer-2); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; text-overflow: ellipsis; white-space: nowrap; }
.ghp-labels { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.ghp-label { max-width: 120px; overflow: hidden; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 17px; text-overflow: ellipsis; white-space: nowrap; }
.ghp-loading { display: flex; align-items: center; gap: 8px; padding: 22px 4px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.ghp-spinner { display: inline-block; flex: none; width: 14px; height: 14px; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); border-radius: 50%; animation: ghp-spin .8s linear infinite; }
@keyframes ghp-spin { to { transform: rotate(360deg); } }
.ghp-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 10px; padding: 26px 12px; border: 1px dashed var(--dsw-alias-border-l1); border-radius: 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; text-align: center; }
.ghp-empty-icon { opacity: .55; }
.ghp-error { margin-top: 8px; overflow-wrap: anywhere; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 1.5; }
.ghp-error-box { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 10px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent); }
.ghp-error-title { color: var(--dsw-alias-state-error-primary); font-size: 12px; font-weight: 600; }
.ghp-error-msg { overflow-wrap: anywhere; font-size: 12px; color: var(--dsw-alias-label-primary); }
.ghp-inline-error { margin-top: 8px; overflow-wrap: anywhere; color: var(--dsw-alias-state-error-primary); font-size: 11.5px; }
.ghp-connect { display: flex; flex-direction: column; gap: 6px; padding: 6px 2px 0; }
.ghp-connect-icon { display: flex; align-items: center; justify-content: center; flex: none; width: 56px; height: 56px; margin: 6px 0 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.ghp-h2 { font-size: 15px; font-weight: 600; line-height: 1.4; color: var(--dsw-alias-label-primary); }
.ghp-p { margin: 0 0 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
.ghp-hint { margin: 6px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.55; }
.ghp-links { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-top: 8px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.ghp-links a { white-space: nowrap; }
.ghp-form { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
.ghp-field { display: flex; flex-direction: column; gap: 5px; }
.ghp-field-label { color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 600; }
.ghp-token-row { display: flex; align-items: center; gap: 4px; }
.ghp-input { flex: 1; width: 100%; min-width: 0; height: 30px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; outline: none; }
.ghp-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .65; }
.ghp-input:focus { border-color: var(--dsw-alias-brand-primary); }
.ghp-root input.ghp-input:focus-visible { outline: none; border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 25%, transparent); }
.ghp-link-btn { padding: 2px 4px; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-brand-primary); font-size: 11.5px; white-space: nowrap; }
.ghp-link-btn:hover { text-decoration: underline; }
.ghp-form-actions { display: flex; align-items: center; gap: 6px; margin-top: 2px; }
.ghp-btn { display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 500; white-space: nowrap; }
.ghp-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.ghp-btn-accent { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); color: var(--dsw-alias-brand-primary); font-weight: 600; }
.ghp-btn-accent:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.ghp-btn-block { width: 100%; margin-top: 2px; }
.ghp-btn-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }
.ghp-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.ghp-btn-danger { border-color: var(--dsw-alias-state-error-primary); background: transparent; color: var(--dsw-alias-state-error-primary); }
.ghp-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.ghp-account-disconnect { align-self: flex-start; margin-top: 2px; }
.ghp-notice { margin-bottom: 10px; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); font-size: 12px; line-height: 1.5; }
.ghp-notice-warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent); color: var(--dsw-alias-label-primary); }
.ghp-account-page { display: flex; flex-direction: column; gap: 6px; }
.ghp-row-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ghp-account-card { display: flex; align-items: center; gap: 8px; margin-top: 6px; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.ghp-account-card .ghp-account-text { min-width: 0; }
.ghp-account-card .ghp-account-sub { max-width: 240px; }
.ghp-danger { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; padding: 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); border-radius: 8px; font-size: 12px; line-height: 1.5; }
.ghp-btn-row { display: flex; flex-wrap: wrap; gap: 6px; }
@media (prefers-reduced-motion: reduce) { .ghp-spinner, .ghp-pulse { animation: none; } }
`

    const LAUNCH_CSS = `
.ghp-launch { display: inline-flex; align-items: center; gap: 4px; flex: none; height: 28px; padding: 0 8px; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 1; white-space: nowrap; cursor: pointer; }
.ghp-launch:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.ghp-launch-open { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.ghp-launch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
`

    function GitHubGlyph({ size = 22, className }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 36 36', fill: 'none', className,
        'aria-hidden': true, focusable: false,
      },
      h('path', { d: 'M12 10.5v15', stroke: '#4c8df6', strokeWidth: 2.6, strokeLinecap: 'round' }),
      h('path', { d: 'M12 16c0 3.6 5.8 3.6 9.5 3.6 2.6 0 4.5 1.9 4.5 4.4v2.5', stroke: '#4c8df6', strokeWidth: 2.6, strokeLinecap: 'round' }),
      h('circle', { cx: 12, cy: 9, r: 3.5, fill: '#4c8df6' }),
      h('circle', { cx: 12, cy: 26.5, r: 3.5, fill: '#4c8df6' }),
      h('circle', { cx: 26, cy: 26.5, r: 3.5, fill: '#2f9e6f' }))
    }

    function RefreshIcon() {
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, focusable: false },
        h('path', { d: 'M13.1 8a5.1 5.1 0 1 1-1.5-3.6M13.1 2.5v2.8h-2.8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function KeyIcon() {
      return h('svg', { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, focusable: false },
        h('circle', { cx: 5, cy: 8, r: 2.6, stroke: 'currentColor', strokeWidth: 1.4 }),
        h('path', { d: 'M7.6 8h6M11.2 8v2.8M13.4 8v2.1', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
    }

    function IconButton({ label, onClick, children }) {
      return h('button', { type: 'button', className: 'ghp-icon-btn', title: label, 'aria-label': label, onClick }, children)
    }

    function StateDot({ tone, pulse }) {
      // The adjacent status chip already names the state, so the dot stays decorative.
      return h('span', { className: 'ghp-dot ghp-dot-' + tone + (pulse ? ' ghp-pulse' : ''), 'aria-hidden': true })
    }

    function Labels({ labels }) {
      if (!labels || labels.length === 0) return null
      const shown = labels.slice(0, 3)
      const rest = labels.length - shown.length
      return h('div', { className: 'ghp-labels' },
        shown.map(name => h('span', { key: name, className: 'ghp-label' }, name)),
        rest > 0 ? h('span', { className: 'ghp-label' }, '+' + rest) : null)
    }

    function IssueCard({ t, item, onAction }) {
      const isOpen = item.state === 'open'
      const target = { number: item.number, title: item.title, isPull: false }
      return h('div', { className: 'ghp-item' },
        h('a', { className: 'ghp-item-main', href: item.htmlUrl, target: '_blank', rel: 'noreferrer noopener', title: t('openOnGitHub') },
          h('div', { className: 'ghp-item-row' },
            h(StateDot, { tone: isOpen ? 'success' : 'error' }),
            h('div', { className: 'ghp-item-title' }, item.title),
            h('span', { className: 'ghp-chip ghp-chip-' + (isOpen ? 'success' : 'error') }, isOpen ? t('stateOpen') : t('stateClosed'))),
          h('div', { className: 'ghp-item-meta' },
            h('span', null, '#' + item.number),
            item.user && item.user.login ? h('span', null, item.user.login) : null,
            h('span', null, relativeTime(item.updatedAt, Date.now())),
            item.comments > 0 ? h('span', null, item.comments + ' ' + t(item.comments === 1 ? 'commentsSuffixOne' : 'commentsSuffix')) : null),
          h(Labels, { labels: item.labels })),
        h('div', { className: 'ghp-actions' },
          h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', onClick: () => onAction({ type: 'comment', item: target }) }, t('actionComment')),
          isOpen
            ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-danger', onClick: () => onAction({ type: 'close', item: target }) }, t('actionClose'))
            : h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', onClick: () => onAction({ type: 'reopen', item: target }) }, t('actionReopen'))))
    }

    function PullCard({ t, item, onAction }) {
      const isMerged = Boolean(item.mergedAt)
      const tone = item.draft ? 'idle' : isMerged ? 'brand' : item.state === 'open' ? 'success' : 'error'
      const statusText = item.draft ? t('draft') : isMerged ? t('merged') : item.state === 'open' ? t('prOpen') : t('prClosed')
      const target = { number: item.number, title: item.title, isPull: true }
      return h('div', { className: 'ghp-item' },
        h('a', { className: 'ghp-item-main', href: item.htmlUrl, target: '_blank', rel: 'noreferrer noopener', title: t('openOnGitHub') },
          h('div', { className: 'ghp-item-row' },
            h(StateDot, { tone, pulse: false }),
            h('div', { className: 'ghp-item-title' }, item.title),
            h('span', { className: 'ghp-chip ghp-chip-' + tone }, statusText)),
          h('div', { className: 'ghp-item-meta' },
            h('span', null, '#' + item.number),
            item.user && item.user.login ? h('span', null, item.user.login) : null,
            h('span', null, relativeTime(item.updatedAt, Date.now())),
            item.comments > 0 ? h('span', null, item.comments + ' ' + t(item.comments === 1 ? 'commentsSuffixOne' : 'commentsSuffix')) : null),
          item.head && item.base
            ? h('div', { className: 'ghp-branch', title: item.head + ' → ' + item.base },
              h('span', { className: 'ghp-branch-name', title: item.head }, item.head),
              h('span', { 'aria-hidden': true }, '→'),
              h('span', { className: 'ghp-branch-name', title: item.base }, item.base))
            : null,
          h(Labels, { labels: item.labels })),
        h('div', { className: 'ghp-actions' },
          h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', onClick: () => onAction({ type: 'comment', item: target }) }, t('actionComment')),
          isMerged
            ? null
            : (item.state === 'open'
              ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-danger', onClick: () => onAction({ type: 'close', item: target }) }, t('actionClose'))
              : h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', onClick: () => onAction({ type: 'reopen', item: target }) }, t('actionReopen'))),
          item.state === 'open' && !item.draft && !isMerged
            ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', onClick: () => onAction({ type: 'merge', item: target }) }, t('actionMerge'))
            : null))
    }

    function RunCard({ t, item, onAction }) {
      const info = runStatusInfo(item, t)
      const active = item.status === 'queued' || item.status === 'in_progress' || item.status === 'waiting' || item.status === 'pending' || item.status === 'requested'
      const target = { id: item.id, number: item.number, name: item.name, title: item.title }
      return h('div', { className: 'ghp-item' },
        h('a', { className: 'ghp-item-main', href: item.htmlUrl, target: '_blank', rel: 'noreferrer noopener', title: t('openOnGitHub') },
          h('div', { className: 'ghp-item-row' },
            h(StateDot, { tone: info.tone, pulse: info.pulse }),
            h('div', { className: 'ghp-item-title' },
              item.name,
              item.title && item.title !== item.name ? h('div', { className: 'ghp-run-title' }, item.title) : null),
            h('span', { className: 'ghp-chip ghp-chip-' + info.tone }, info.text)),
          h('div', { className: 'ghp-item-meta ghp-run-meta' },
            h('span', null, '#' + item.number),
            item.branch ? h('span', null, item.branch) : null,
            item.event ? h('span', null, item.event) : null,
            h('span', null, relativeTime(item.updatedAt || item.createdAt, Date.now())))),
        item.status === 'completed' || active
          ? h('div', { className: 'ghp-actions' },
            item.status === 'completed'
              ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', onClick: () => onAction({ type: 'rerun', item: target }) }, t('actionRerun'))
              : null,
            active
              ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-danger', onClick: () => onAction({ type: 'cancelRun', item: target }) }, t('actionCancelRun'))
              : null)
          : null)
    }

    function ListBody({ t, list, tab, filter, onRetry, onLoadMore, loadingMore, onAction }) {
      if (list.phase === 'loading') {
        return h('div', { className: 'ghp-loading', role: 'status' },
          h('span', { className: 'ghp-spinner', 'aria-hidden': true }),
          h('span', null, t('loading')))
      }
      if (list.phase === 'error') {
        return h('div', { className: 'ghp-error-box', role: 'alert' },
          h('div', { className: 'ghp-error-title' }, t('errorTitle')),
          h('div', { className: 'ghp-error-msg' }, errorText(list.error, t)),
          h('button', { type: 'button', className: 'ghp-btn', onClick: onRetry }, t('retry')))
      }
      if (list.phase !== 'ready') return null
      if (list.items.length === 0) {
        let emptyKey = 'runsEmpty'
        if (tab === 'issues') emptyKey = filter === 'open' ? 'issuesEmptyOpen' : filter === 'closed' ? 'issuesEmptyClosed' : 'issuesEmptyAll'
        if (tab === 'pulls') emptyKey = filter === 'open' ? 'pullsEmptyOpen' : filter === 'closed' ? 'pullsEmptyClosed' : 'pullsEmptyAll'
        // The Host skips PR-only pages for Issues; if an unusually long run of them
        // still left this page empty, keep the way to the next page reachable.
        return h(React.Fragment, null,
          h('div', { className: 'ghp-empty' },
            h('div', { className: 'ghp-empty-icon' }, h(GitHubGlyph, { size: 24 })),
            h('div', null, t(emptyKey))),
          list.hasMore
            ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-block', onClick: onLoadMore, disabled: loadingMore }, loadingMore ? t('loadingMore') : t('loadMore'))
            : null)
      }
      return h('div', { className: 'ghp-list' },
        list.items.map(item => {
          if (tab === 'issues') return h(IssueCard, { key: 'issue-' + item.number, t, item, onAction })
          if (tab === 'pulls') return h(PullCard, { key: 'pull-' + item.number, t, item, onAction })
          return h(RunCard, { key: 'run-' + item.id, t, item, onAction })
        }),
        list.error ? h('div', { className: 'ghp-error', role: 'alert' }, errorText(list.error, t)) : null,
        list.hasMore
          ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-block', onClick: onLoadMore, disabled: loadingMore }, loadingMore ? t('loadingMore') : t('loadMore'))
          : null)
    }

    function ActionPanel({ t, action, busy, error, onSubmit, onCancel }) {
      const [text, setText] = useState('')
      const [title, setTitle] = useState('')
      const [method, setMethod] = useState('merge')
      const kind = action.type
      const item = action.item || {}
      const targetText = item.title || item.name || ''

      const heading = kind === 'createIssue' ? t('createIssueTitle')
        : kind === 'comment' ? t('commentTitlePrefix') + ' #' + item.number
          : kind === 'close' ? t('closeTitlePrefix') + ' #' + item.number
            : kind === 'reopen' ? t('reopenTitlePrefix') + ' #' + item.number
              : kind === 'merge' ? t('mergeTitlePrefix') + ' #' + item.number
                : kind === 'rerun' ? t('rerunTitlePrefix') + ' #' + item.number
                  : t('cancelRunTitlePrefix') + ' #' + item.number

      const submit = (event) => {
        event.preventDefault()
        if (busy) return
        if (kind === 'createIssue') {
          if (title.trim() === '') return
          onSubmit({ title: title.trim(), body: text.trim() })
        } else if (kind === 'comment') {
          if (text.trim() === '') return
          onSubmit({ body: text.trim() })
        } else if (kind === 'merge') {
          onSubmit({ method })
        } else {
          onSubmit({})
        }
      }

      const cancelButton = h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: onCancel, disabled: busy }, t('cancel'))
      const errorBlock = error ? h('div', { className: 'ghp-error', role: 'alert' }, error) : null
      const targetLine = targetText ? h('div', { className: 'ghp-action-target', title: targetText }, '#' + item.number + ' · ' + targetText) : null

      if (kind === 'createIssue') {
        const createDisabled = busy || title.trim() === ''
        return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
          h('div', { className: 'ghp-action-title' }, heading),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('issueTitleLabel')),
            h('input', { className: 'ghp-input', value: title, onChange: event => setTitle(event.target.value), placeholder: t('issueTitlePlaceholder'), autoFocus: true, disabled: busy, spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('issueBodyLabel')),
            h('textarea', { className: 'ghp-textarea', value: text, onChange: event => setText(event.target.value), placeholder: t('issueBodyPlaceholder'), rows: 4, disabled: busy })),
          errorBlock,
          h('div', { className: 'ghp-form-actions' },
            h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: createDisabled }, busy ? t('loading') : t('createIssueSubmit')),
            cancelButton))
      }

      if (kind === 'comment') {
        return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
          h('div', { className: 'ghp-action-title' }, heading),
          targetLine,
          h('textarea', { className: 'ghp-textarea', value: text, onChange: event => setText(event.target.value), placeholder: t('commentPlaceholder'), rows: 4, autoFocus: true, disabled: busy, 'aria-label': t('commentPlaceholder') }),
          errorBlock,
          h('div', { className: 'ghp-form-actions' },
            h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: busy || text.trim() === '' }, busy ? t('loading') : t('commentSubmit')),
            cancelButton))
      }

      if (kind === 'merge') {
        return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
          h('div', { className: 'ghp-action-title' }, heading),
          targetLine,
          h('p', { className: 'ghp-action-text' }, t('mergeBody')),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('mergeMethodLabel')),
            h('select', { className: 'ghp-select', value: method, onChange: event => setMethod(event.target.value), disabled: busy },
              h('option', { value: 'merge' }, t('mergeMethodMerge')),
              h('option', { value: 'squash' }, t('mergeMethodSquash')),
              h('option', { value: 'rebase' }, t('mergeMethodRebase')))),
          errorBlock,
          h('div', { className: 'ghp-form-actions' },
            h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: busy }, busy ? t('loading') : t('mergeSubmit')),
            cancelButton))
      }

      // Confirmation-only actions: close, reopen, rerun, cancelRun.
      const bodyKey = kind === 'close' ? 'closeBody'
        : kind === 'reopen' ? 'reopenBody'
          : kind === 'rerun' ? 'rerunBody'
            : 'cancelRunBody'
      const submitKey = kind === 'close' ? 'closeSubmit'
        : kind === 'reopen' ? 'reopenSubmit'
          : kind === 'rerun' ? 'rerunSubmit'
            : 'cancelRunSubmit'
      const tone = kind === 'close' || kind === 'cancelRun' ? 'ghp-btn-danger' : 'ghp-btn-accent'
      return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
        h('div', { className: 'ghp-action-title' }, heading),
        targetLine,
        h('p', { className: 'ghp-action-text' }, t(bodyKey)),
        errorBlock,
        h('div', { className: 'ghp-form-actions' },
          h('button', { type: 'submit', className: 'ghp-btn ' + tone, disabled: busy }, busy ? t('loading') : t(submitKey)),
          cancelButton))
    }

    function TokenForm({ t, busy, error, invalid, invalidNote, onSubmit, submitLabel, onCancel }) {
      const [token, setToken] = useState('')
      const [visible, setVisible] = useState(false)
      const submit = (event) => {
        event.preventDefault()
        const value = token.trim()
        if (value === '' || busy) return
        onSubmit(value)
      }
      return h('form', { className: 'ghp-form', onSubmit: submit },
        invalidNote ? h('div', { className: 'ghp-notice ghp-notice-warn', role: 'status' }, invalidNote) : null,
        h('label', { className: 'ghp-field' },
          h('span', { className: 'ghp-field-label' }, t('tokenLabel')),
          h('span', { className: 'ghp-token-row' },
            h('input', {
              className: 'ghp-input', type: visible ? 'text' : 'password', value: token,
              onChange: event => setToken(event.target.value), placeholder: t('tokenPlaceholder'),
              autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'off', spellCheck: false, disabled: busy,
              'aria-invalid': error && invalid ? 'true' : undefined,
            }),
            h('button', { type: 'button', className: 'ghp-link-btn', onClick: () => setVisible(value => !value), disabled: busy, 'aria-label': visible ? t('hideToken') : t('showToken') }, visible ? t('hideToken') : t('showToken')))),
        error ? h('div', { className: 'ghp-error', role: 'alert' }, error) : null,
        h('div', { className: 'ghp-form-actions' },
          h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: busy || token.trim() === '' }, busy ? t('connecting') : submitLabel),
          onCancel ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: onCancel, disabled: busy }, t('cancel')) : null))
    }

    function ConnectLanding({ t, busy, error, invalid, invalidNote, onSubmit }) {
      return h('div', { className: 'ghp-connect' },
        h('div', { className: 'ghp-connect-icon' }, h(GitHubGlyph, { size: 44 })),
        h('h2', { className: 'ghp-h2' }, t('connectTitle')),
        h('p', { className: 'ghp-p' }, t('connectIntro')),
        h(TokenForm, { t, busy, error, invalid, invalidNote, onSubmit, submitLabel: t('connect') }),
        h('p', { className: 'ghp-hint' }, t('tokenHint')),
        h('p', { className: 'ghp-hint' }, t('scopeHint')),
        h('div', { className: 'ghp-links' },
          h('span', null, t('tokenLinksIntro')),
          h('a', { href: 'https://github.com/settings/tokens/new?scopes=repo&description=DSH%20GitHub%20Workbench', target: '_blank', rel: 'noreferrer noopener' }, t('classicToken')),
          h('span', { 'aria-hidden': true }, '·'),
          h('a', { href: 'https://github.com/settings/personal-access-tokens/new', target: '_blank', rel: 'noreferrer noopener' }, t('fineGrainedToken'))))
    }

    function RepoSummary({ t, info }) {
      return h('div', { className: 'ghp-repo-summary' },
        h('div', { className: 'ghp-repo-desc' }, info.description || t('noDescription')),
        h('div', { className: 'ghp-repo-stats' },
          h('span', null, t('stars') + ' ', h('strong', null, String(info.stars))),
          h('span', null, t('forks') + ' ', h('strong', null, String(info.forks))),
          info.language ? h('span', null, info.language) : null,
          info.defaultBranch ? h('span', null, info.defaultBranch) : null))
    }

    function Workbench({ t }) {
      const [status, setStatus] = useState({ phase: 'loading' })
      const [repos, setRepos] = useState({ phase: 'idle', items: [] })
      const [repoKey, setRepoKey] = useState(() => readSavedRepo())
      const [repoInfo, setRepoInfo] = useState(null)
      const [tab, setTab] = useState('issues')
      const [filter, setFilter] = useState('open')
      const [list, setList] = useState({ key: '', phase: 'idle', items: [], page: 1, hasMore: false, totalCount: null, error: null })
      const [loadingMore, setLoadingMore] = useState(false)
      const [refreshTick, setRefreshTick] = useState(0)
      const [view, setView] = useState('main')
      const [tokenBusy, setTokenBusy] = useState(false)
      const [tokenError, setTokenError] = useState('')
      const [tokenErrorInvalid, setTokenErrorInvalid] = useState(false)
      const [confirmDisc, setConfirmDisc] = useState(false)
      const [discBusy, setDiscBusy] = useState(false)
      const [disconnectError, setDisconnectError] = useState('')
      const [manualOpen, setManualOpen] = useState(false)
      const [manualValue, setManualValue] = useState('')
      const [manualError, setManualError] = useState('')
      const [action, setAction] = useState(null)
      const [actionBusy, setActionBusy] = useState(false)
      const [actionError, setActionError] = useState('')
      const [notice, setNotice] = useState('')
      const listRef = useRef(list)
      listRef.current = list
      const uid = React.useId()
      const tabButtonId = (id) => 'ghp-tab-' + uid + '-' + id
      const tabPanelId = 'ghp-tabpanel-' + uid
      const onTabsKeyDown = (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
        const buttons = Array.from(event.currentTarget.querySelectorAll('[role="tab"]'))
        const current = buttons.indexOf(event.currentTarget.ownerDocument.activeElement)
        if (current === -1) return
        let next = current
        if (event.key === 'ArrowRight') next = (current + 1) % buttons.length
        else if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = buttons.length - 1
        event.preventDefault()
        const nextKind = buttons[next].getAttribute('data-tab')
        if (nextKind) setTab(nextKind)
        buttons[next].focus()
      }

      const connected = status.phase === 'ready' && Boolean(status.data.connected)
      const effectiveState = tab === 'runs' ? '' : filter

      const loadStatus = useCallback(async () => {
        setStatus(prev => (prev.phase === 'ready' ? prev : { phase: 'loading' }))
        try {
          const data = await apiRequest('status')
          setStatus({ phase: 'ready', data })
        } catch (error) {
          setStatus({ phase: 'error', error })
        }
      }, [])

      const loadRepos = useCallback(async () => {
        setRepos(prev => ({ phase: 'loading', items: prev.items || [] }))
        try {
          const data = await apiRequest('repos')
          const items = Array.isArray(data.repos) ? data.repos : []
          setRepos({ phase: 'ready', items })
          setRepoKey(prev => prev || (items.length > 0 ? items[0].fullName : ''))
        } catch (error) {
          setRepos({ phase: 'error', items: [], error })
        }
      }, [])

      useEffect(() => { void loadStatus() }, [loadStatus])

      useEffect(() => {
        if (connected && repos.phase === 'idle') void loadRepos()
      }, [connected, repos.phase, loadRepos])

      useEffect(() => {
        try {
          if (repoKey) localStorage.setItem(STORAGE_KEY, repoKey)
        } catch {}
      }, [repoKey])

      useEffect(() => {
        setAction(null)
        setActionError('')
        setActionBusy(false)
      }, [repoKey, tab, effectiveState])

      useEffect(() => {
        if (!notice) return undefined
        const timer = setTimeout(() => setNotice(''), 6000)
        return () => clearTimeout(timer)
      }, [notice])

      useEffect(() => {
        if (!connected || !repoKey) {
          setRepoInfo(null)
          return undefined
        }
        const parts = parseRepoKey(repoKey)
        if (parts === null) return undefined
        let cancelled = false
        apiRequest('repo?owner=' + encodeURIComponent(parts[0]) + '&repo=' + encodeURIComponent(parts[1])).then(
          data => { if (!cancelled) setRepoInfo({ key: repoKey, data: data.repo }) },
          () => { if (!cancelled) setRepoInfo(null) })
        return () => { cancelled = true }
      }, [connected, repoKey, refreshTick])

      useEffect(() => {
        if (!connected || !repoKey) {
          setList({ key: '', phase: 'idle', items: [], page: 1, hasMore: false, totalCount: null, error: null })
          return undefined
        }
        const parts = parseRepoKey(repoKey)
        if (parts === null) return undefined
        const key = repoKey + '|' + tab + '|' + effectiveState
        let cancelled = false
        setList({ key, phase: 'loading', items: [], page: 1, hasMore: false, totalCount: null, error: null })
        requestList(parts[0], parts[1], tab, effectiveState, 1).then(
          data => {
            if (cancelled) return
            setList({ key, phase: 'ready', items: Array.isArray(data.items) ? data.items : [], page: Number.isFinite(data.page) ? data.page : 1, hasMore: Boolean(data.hasMore), totalCount: data.totalCount === undefined ? null : data.totalCount, error: null })
          },
          error => {
            if (!cancelled) setList({ key, phase: 'error', items: [], page: 1, hasMore: false, totalCount: null, error })
          })
        return () => { cancelled = true }
      }, [connected, repoKey, tab, effectiveState, refreshTick])

      const refreshAll = useCallback(() => {
        setRefreshTick(value => value + 1)
        void loadStatus()
        if (connected) void loadRepos()
      }, [connected, loadStatus, loadRepos])

      const handleConnect = useCallback(async (token) => {
        setTokenBusy(true)
        setTokenError('')
        setTokenErrorInvalid(false)
        setDisconnectError('')
        const previousLogin = status.phase === 'ready' && status.data.user ? status.data.user.login : ''
        try {
          const data = await apiRequest('token', { method: 'POST', body: { token } })
          const nextLogin = data.user ? data.user.login : ''
          if (previousLogin !== nextLogin) {
            // A different identity must not inherit the previous account's repository.
            setRepoKey('')
            try { localStorage.removeItem(STORAGE_KEY) } catch {}
            setRepoInfo(null)
          }
          setStatus({ phase: 'ready', data })
          setRepos({ phase: 'idle', items: [] })
          setView('main')
          setManualOpen(false)
          setConfirmDisc(false)
          setRefreshTick(value => value + 1)
        } catch (error) {
          setTokenError(errorText(error, t))
          setTokenErrorInvalid(Boolean(error && error.code === 'invalid-token'))
        } finally {
          setTokenBusy(false)
        }
      }, [t, status])

      const handleDisconnect = useCallback(async () => {
        setDiscBusy(true)
        setDisconnectError('')
        try {
          await apiRequest('disconnect', { method: 'POST', body: {} })
          // Only this plugin's own record was removed. DSH may still hold a shared
          // GitHub credential that the plugin falls back to, so re-read the truth.
          let nextStatus = { connected: false }
          try {
            nextStatus = await apiRequest('status')
          } catch {}
          setStatus({ phase: 'ready', data: nextStatus })
          setRepos({ phase: 'idle', items: [] })
          setRepoInfo(null)
          setList({ key: '', phase: 'idle', items: [], page: 1, hasMore: false, totalCount: null, error: null })
          setView('main')
          setConfirmDisc(false)
        } catch (error) {
          setDisconnectError(errorText(error, t))
        } finally {
          setDiscBusy(false)
        }
      }, [t])

      const loadMore = useCallback(async () => {
        const current = listRef.current
        if (current.phase !== 'ready' || !current.hasMore || loadingMore) return
        const parts = parseRepoKey(repoKey)
        if (parts === null) return
        setLoadingMore(true)
        try {
          const data = await requestList(parts[0], parts[1], tab, effectiveState, current.page + 1)
          setList(prev => (prev.key === current.key
            ? { ...prev, items: prev.items.concat(Array.isArray(data.items) ? data.items : []), page: Number.isFinite(data.page) ? data.page : current.page + 1, hasMore: Boolean(data.hasMore), error: null }
            : prev))
        } catch (error) {
          setList(prev => (prev.key === current.key ? { ...prev, error } : prev))
        } finally {
          setLoadingMore(false)
        }
      }, [repoKey, tab, effectiveState, loadingMore])

      const submitManual = (event) => {
        event.preventDefault()
        const value = normalizeRepoInput(manualValue)
        if (value === '') {
          setManualError(t('manualRepoInvalid'))
          return
        }
        setManualError('')
        setManualValue('')
        setManualOpen(false)
        setRepoKey(value)
      }

      const openAccount = () => {
        setTokenError('')
        setTokenErrorInvalid(false)
        setDisconnectError('')
        setConfirmDisc(false)
        setAction(null)
        setActionError('')
        setNotice('')
        setView('account')
      }

      const closeAccount = () => {
        setTokenError('')
        setTokenErrorInvalid(false)
        setDisconnectError('')
        setConfirmDisc(false)
        setView('main')
      }

      const actionKeyOf = (next) => next.type + ':' + (next.item ? String(next.item.id || next.item.number || '') : '')

      const beginAction = (next) => {
        if (actionBusy) return
        setAction(next)
        setActionError('')
        setNotice('')
      }

      const cancelAction = () => {
        if (actionBusy) return
        setAction(null)
        setActionError('')
      }

      const applyLocalListUpdate = (updater) => {
        const currentKey = repoKey + '|' + tab + '|' + effectiveState
        setList(prev => (prev.key === currentKey ? { ...prev, items: updater(prev.items) } : prev))
      }

      const submitAction = async (values) => {
        if (!action || actionBusy) return
        const parts = parseRepoKey(repoKey)
        if (parts === null) {
          setActionError(t('errBadRequest'))
          return
        }
        const owner = parts[0]
        const repoName = parts[1]
        setActionBusy(true)
        setActionError('')
        try {
          let message = ''
          if (action.type === 'createIssue') {
            const result = await apiRequest('issues/create', { method: 'POST', body: { owner, repo: repoName, title: values.title, body: values.body } })
            message = t('noticeIssueCreated') + ' #' + result.issue.number
            if (filter === 'open' || filter === 'all') {
              const viewer = status.phase === 'ready' && status.data.user ? status.data.user : null
              const created = {
                number: result.issue.number,
                title: result.issue.title,
                state: result.issue.state || 'open',
                user: viewer ? { login: viewer.login || '', avatarUrl: viewer.avatarUrl || '', htmlUrl: viewer.htmlUrl || '' } : null,
                comments: 0,
                labels: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                htmlUrl: result.issue.htmlUrl || '',
              }
              applyLocalListUpdate(items => (items.some(item => item.number === created.number) ? items : [created, ...items]))
            }
          } else if (action.type === 'comment') {
            const number = action.item.number
            await apiRequest('issues/comment', { method: 'POST', body: { owner, repo: repoName, number, body: values.body } })
            message = t('noticeCommentAdded') + ' #' + number
            applyLocalListUpdate(items => items.map(item => (item.number === number ? { ...item, comments: (Number(item.comments) || 0) + 1 } : item)))
          } else if (action.type === 'close' || action.type === 'reopen') {
            const state = action.type === 'close' ? 'closed' : 'open'
            const number = action.item.number
            const result = await apiRequest('issues/state', { method: 'POST', body: { owner, repo: repoName, number, state } })
            const actualState = result.state === 'closed' || result.state === 'open' ? result.state : state
            message = (actualState === 'closed' ? t('noticeClosed') : t('noticeReopened')) + ' #' + number
            applyLocalListUpdate(items => {
              if (filter === 'all') return items.map(item => (item.number === number ? { ...item, state: actualState } : item))
              if ((filter === 'open' && actualState === 'closed') || (filter === 'closed' && actualState === 'open')) return items.filter(item => item.number !== number)
              return items
            })
          } else if (action.type === 'merge') {
            const number = action.item.number
            await apiRequest('pulls/merge', { method: 'POST', body: { owner, repo: repoName, number, method: values.method } })
            message = t('noticeMerged') + ' #' + number
            applyLocalListUpdate(items => {
              if (filter === 'all') return items.map(item => (item.number === number ? { ...item, state: 'closed', mergedAt: new Date().toISOString() } : item))
              return items.filter(item => item.number !== number)
            })
          } else if (action.type === 'rerun' || action.type === 'cancelRun') {
            const runId = action.item.id
            await apiRequest(action.type === 'rerun' ? 'runs/rerun' : 'runs/cancel', { method: 'POST', body: { owner, repo: repoName, runId } })
            message = (action.type === 'rerun' ? t('noticeRerun') : t('noticeCancelRun')) + ' #' + action.item.number
            if (action.type === 'rerun') {
              applyLocalListUpdate(items => items.map(item => (item.id === runId ? { ...item, status: 'queued', conclusion: '' } : item)))
            }
          }
          setAction(null)
          setNotice(message)
        } catch (error) {
          setActionError(errorText(error, t))
        } finally {
          setActionBusy(false)
        }
      }

      const rootStyle = { display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }

      // --- loading / error status
      let body
      if (status.phase === 'loading') {
        body = h('div', { className: 'ghp-loading', role: 'status' },
          h('span', { className: 'ghp-spinner', 'aria-hidden': true }),
          h('span', null, t('loading')))
      } else if (status.phase === 'error') {
        body = h('div', { className: 'ghp-error-box', role: 'alert' },
          h('div', { className: 'ghp-error-title' }, t('errorTitle')),
          h('div', { className: 'ghp-error-msg' }, errorText(status.error, t)),
          h('button', { type: 'button', className: 'ghp-btn', onClick: () => { void loadStatus() } }, t('retry')))
      } else if (!connected) {
        body = h(ConnectLanding, {
          t, busy: tokenBusy, error: tokenError, invalid: tokenErrorInvalid,
          invalidNote: status.data.invalid ? t('invalidCredential') : null,
          onSubmit: handleConnect,
        })
      } else if (view === 'account') {
        const user = status.data.user || {}
        body = h('div', { className: 'ghp-account-page' },
          h('div', { className: 'ghp-row-between' },
            h('h2', { className: 'ghp-h2' }, t('manageTitle')),
            h('button', { type: 'button', className: 'ghp-link-btn', onClick: closeAccount }, t('backToWorkbench'))),
          h('div', { className: 'ghp-account-card' },
            user.avatarUrl
              ? h('img', { className: 'ghp-avatar', src: user.avatarUrl, alt: '', width: 26, height: 26, loading: 'lazy' })
              : h('span', { className: 'ghp-avatar ghp-avatar-fallback' }, (user.login || '?').slice(0, 1).toUpperCase()),
            h('div', { className: 'ghp-account-text' },
              h('span', { className: 'ghp-login' }, user.login || ''),
              h('span', { className: 'ghp-account-sub' }, status.data.source === 'shared' ? t('sharedCredential') : t('connectedWithPat')))),
          status.data.source === 'shared' ? h('p', { className: 'ghp-hint' }, t('sharedNote')) : null,
          h(TokenForm, { t, busy: tokenBusy, error: tokenError, invalid: tokenErrorInvalid, onSubmit: handleConnect, submitLabel: t('saveToken') }),
          status.data.source === 'own'
            ? (confirmDisc
              ? h('div', { className: 'ghp-danger', role: 'alert' },
                h('div', null, t('disconnectWarning')),
                disconnectError ? h('div', { className: 'ghp-error', role: 'alert' }, disconnectError) : null,
                h('div', { className: 'ghp-btn-row' },
                  h('button', { type: 'button', className: 'ghp-btn ghp-btn-danger', onClick: handleDisconnect, disabled: discBusy }, t('confirmDisconnect')),
                  h('button', { type: 'button', className: 'ghp-btn', onClick: () => { setConfirmDisc(false); setDisconnectError('') }, disabled: discBusy }, t('cancelDisconnect'))))
              : h('button', { type: 'button', className: 'ghp-btn ghp-btn-danger ghp-account-disconnect', onClick: () => { setDisconnectError(''); setConfirmDisc(true) } }, t('disconnect')))
            : null)
      } else {
        const user = status.data.user || {}
        const repoItems = Array.isArray(repos.items) ? repos.items : []
        const options = repoItems.map(repo => ({ fullName: repo.fullName, isPrivate: repo.private }))
        if (repoKey && !options.some(option => option.fullName === repoKey)) options.unshift({ fullName: repoKey, isPrivate: false })
        const currentKey = repoKey + '|' + tab + '|' + effectiveState
        // Never show the previous tab/repository's rows under a newly selected tab:
        // they have a different shape (a run is not an issue) and are replaced when the
        // fetch for `currentKey` lands.
        const visibleList = list.key === currentKey
          ? list
          : { key: currentKey, phase: 'loading', items: [], page: 1, hasMore: false, totalCount: null, error: null }
        const now = Date.now()
        let filterRow = null
        if (tab !== 'runs') {
          filterRow = h('div', { className: 'ghp-filter-row' },
            h('div', { className: 'ghp-seg', role: 'group', 'aria-label': t('filterLabel') },
              [['open', t('filterOpen')], ['closed', t('filterClosed')], ['all', t('filterAll')]].map(([value, label]) =>
                h('button', {
                  key: value, type: 'button', className: 'ghp-seg-btn' + (filter === value ? ' ghp-seg-btn-active' : ''),
                  'aria-pressed': filter === value ? 'true' : 'false', onClick: () => setFilter(value),
                }, label))),
            tab === 'issues'
              ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-accent ghp-btn-sm', disabled: actionBusy, onClick: () => beginAction({ type: 'createIssue' }) }, t('newIssue'))
              : null)
        } else if (visibleList.phase === 'ready' && visibleList.totalCount !== null) {
          filterRow = h('div', { className: 'ghp-filter-row' },
            h('span', { className: 'ghp-meta-text' }, t('runsTotal') + ': ' + visibleList.totalCount))
        }
        body = h(React.Fragment, null,
          h('div', { className: 'ghp-top' },
            h('div', { className: 'ghp-account' },
              user.avatarUrl
                ? h('img', { className: 'ghp-avatar', src: user.avatarUrl, alt: '', width: 26, height: 26, loading: 'lazy' })
                : h('span', { className: 'ghp-avatar ghp-avatar-fallback' }, (user.login || '?').slice(0, 1).toUpperCase()),
              h('div', { className: 'ghp-account-text' },
                h('span', { className: 'ghp-login' }, user.login || ''),
                h('span', { className: 'ghp-account-sub' }, status.data.source === 'shared' ? t('sharedCredential') : t('connectedWithPat')))),
            h('div', { className: 'ghp-top-actions' },
              h(IconButton, { label: t('refresh'), onClick: refreshAll }, h(RefreshIcon)),
              h(IconButton, { label: t('accountSettings'), onClick: openAccount }, h(KeyIcon)))),
          h('div', { className: 'ghp-repo-row' },
            h('select', {
              className: 'ghp-select', value: repoKey, 'aria-label': t('repoLabel'),
              disabled: repos.phase === 'loading' && repoItems.length === 0,
              onChange: event => { const value = event.target.value; if (value) { setRepoKey(value); setManualOpen(false); setManualError('') } },
            },
            h('option', { value: '', disabled: true }, repos.phase === 'loading' && repoItems.length === 0 ? t('reposLoading') : t('noRepoSelected')),
            options.map(option => h('option', { key: option.fullName, value: option.fullName }, option.fullName + (option.isPrivate ? ' · ' + t('privateRepo') : '')))),
            h('button', {
              type: 'button', className: 'ghp-icon-btn' + (manualOpen ? ' ghp-icon-btn-active' : ''),
              title: t('addRepo'), 'aria-label': t('addRepo'), 'aria-expanded': manualOpen ? 'true' : 'false',
              onClick: () => { setManualOpen(value => !value); setManualError('') },
            }, '+')),
          manualOpen
            ? h('form', { className: 'ghp-manual-form', onSubmit: submitManual },
              h('input', {
                className: 'ghp-input', value: manualValue, onChange: event => { setManualValue(event.target.value); if (manualError) setManualError('') },
                placeholder: t('manualRepoPlaceholder'), 'aria-label': t('addRepo'), spellCheck: false, autoComplete: 'off',
              }),
              h('button', { type: 'submit', className: 'ghp-btn' }, t('manualRepoOpen')),
              manualError ? h('div', { className: 'ghp-error', role: 'alert' }, manualError) : null)
            : null,
          repos.phase === 'error'
            ? h('div', { className: 'ghp-inline-error', role: 'alert' },
              errorText(repos.error, t) + ' ',
              h('button', { type: 'button', className: 'ghp-link-btn', onClick: () => { void loadRepos() } }, t('retry')))
            : null,
          connected && repos.phase === 'ready' && repoItems.length === 0 && !repoKey
            ? h('p', { className: 'ghp-hint' }, t('noRepos'))
            : null,
          repoKey && repoInfo && repoInfo.key === repoKey ? h(RepoSummary, { t, info: repoInfo.data }) : null,
          repoKey
            ? h(React.Fragment, null,
              h('div', { className: 'ghp-tabs', role: 'tablist', 'aria-label': 'GitHub', onKeyDown: onTabsKeyDown },
                [['issues', t('tabIssues')], ['pulls', t('tabPulls')], ['runs', t('tabActions')]].map(([id, label]) =>
                  h('button', {
                    key: id, type: 'button', role: 'tab', id: tabButtonId(id), 'aria-controls': tabPanelId,
                    'aria-selected': tab === id ? 'true' : 'false', tabIndex: tab === id ? 0 : -1, 'data-tab': id,
                    className: 'ghp-tab' + (tab === id ? ' ghp-tab-active' : ''),
                    onClick: () => setTab(id),
                  }, label))),
              filterRow,
              notice ? h('div', { className: 'ghp-flash ghp-flash-success', role: 'status' }, notice) : null,
              action ? h(ActionPanel, {
                key: actionKeyOf(action), t, action, busy: actionBusy, error: actionError,
                onSubmit: submitAction, onCancel: cancelAction,
              }) : null,
              h('div', { className: 'ghp-scroll', id: tabPanelId, role: 'tabpanel', 'aria-labelledby': tabButtonId(tab), tabIndex: -1 },
                h(ListBody, {
                  t, list: visibleList, tab, filter: effectiveState,
                  onRetry: () => setRefreshTick(value => value + 1),
                  onLoadMore: loadMore, loadingMore, onAction: beginAction,
                })))
            : null)
      }

      return h('div', { className: 'ghp-root' + (connected && view !== 'account' ? ' ghp-main-view' : ''), style: rootStyle },
        h('style', null, CSS),
        body)
    }

    function apply(ctx) {
      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-github-h: copy')
      ctx.effect(() => ctx.sidebarRightTabs.register({
        id: KIND,
        kind: KIND,
        priority: 'extension',
        title: () => t('tabTitle'),
        guide: [{
          id: 'workbench',
          order: 35,
          title: () => t('guideTitle'),
          description: () => t('guideDescription'),
          icon: GitHubGlyph,
        }],
      }), 'dsh-github-h: right-sidebar tab type')
      ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab', key: KIND, locale: NS,
      }, Workbench)), 'dsh-github-h: right-sidebar tab body')
      const openTabsStore = ctx.sidebarRight ? ctx.sidebarRight.openTabs : undefined
      const emptyTabs = []
      const subscribeTabs = (listener) => (openTabsStore && typeof openTabsStore.subscribe === 'function' ? openTabsStore.subscribe(listener) : () => {})
      const readTabs = () => {
        const snapshot = openTabsStore && typeof openTabsStore.getSnapshot === 'function' ? openTabsStore.getSnapshot() : emptyTabs
        return Array.isArray(snapshot) ? snapshot : emptyTabs
      }
      ctx.effect(() => ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
        name: 'conversation.input.right', id: 'dsh-github-h-launcher', order: 12, locale: NS,
      }, function Launcher({ t: translate }) {
        const tabs = React.useSyncExternalStore(subscribeTabs, readTabs, readTabs)
        const isOpen = tabs.some(tab => tab && tab.kind === KIND)
        return h(React.Fragment, null,
          h('style', null, LAUNCH_CSS),
          h('button', {
            type: 'button', className: 'ghp-launch' + (isOpen ? ' ghp-launch-open' : ''), title: translate('launcherTitle'), 'aria-label': translate('launcherTitle'),
            onClick: () => {
              try {
                ctx.sidebarRight.openTab(KIND)
              } catch (error) {
                console.warn('[dsh-github-h] could not open the sidebar tab', error)
              }
            },
          }, h(GitHubGlyph, { size: 16 }), h('span', null, 'GitHub')))
      })), 'dsh-github-h: launcher')
    }

    return { inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs'], apply }
  },
})
