    const ERROR_KEY = {
      'unauthorized': 'errUnauthorized',
      'invalid-token': 'errInvalidToken',
      'no-token': 'errNoToken',
      'write-requires-own-token': 'errOwnTokenRequired',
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

    function explainDetail(detail, t) {
      const text = String(detail || '').trim()
      if (text === '') return ''
      const rules = [
        [/resource not accessible|must have admin rights|must have push access|not accessible by (personal access token|integration)/i, 'detailNoPermission'],
        [/not mergeable|merge conflict/i, 'detailNotMergeable'],
        [/head branch was modified|base branch was modified|head commit changed/i, 'detailBranchModified'],
        [/already exists|already been taken|reference already exists/i, 'detailAlreadyExists'],
        [/own pull request|approve your own|request changes on your own|cannot review your own/i, 'detailSelfReview'],
        [/rate limit|secondary rate limit/i, 'detailRateLimited'],
        [/too large|body is too long|maximum is \d+ characters/i, 'detailTooLarge'],
        [/workflow does not have|workflow_dispatch.*not found|no ref found/i, 'detailWorkflowDispatch'],
        [/validation failed/i, 'detailValidation'],
      ]
      for (const [pattern, key] of rules) {
        if (pattern.test(text)) return t(key)
      }
      return text
    }

    function errorText(error, t) {
      const code = error && error.code
      const key = ERROR_KEY[code]
      let text = key ? t(key) : (error && error.message ? error.message : t('errUnknown'))
      const detail = error && typeof error.detail === 'string' ? error.detail.trim() : ''
      if (detail !== '' && SHOW_DETAIL.has(code)) {
        const explained = explainDetail(detail, t)
        if (explained !== '' && !text.includes(explained)) text = text + ' ' + explained
      }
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

    function requestList(owner, name, tab, state, page, filters) {
      const query = 'owner=' + encodeURIComponent(owner) + '&repo=' + encodeURIComponent(name) + '&page=' + page
      if (tab === 'issues' || tab === 'pulls') {
        const f = filters || {}
        const parts = ['state=' + state]
        for (const key of ['query', 'author', 'label', 'assignee']) {
          if (typeof f[key] === 'string' && f[key].trim() !== '') parts.push(key + '=' + encodeURIComponent(f[key].trim()))
        }
        if (typeof f.sort === 'string' && f.sort !== '') parts.push('sort=' + encodeURIComponent(f.sort))
        return apiRequest((tab === 'issues' ? 'issues?' : 'pulls?') + query + '&' + parts.join('&'))
      }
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

