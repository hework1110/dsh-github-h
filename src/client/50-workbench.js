    const EMPTY_FILTERS = { query: '', author: '', label: '', assignee: '', sort: 'updated' }
    const AUDIT_KEY = 'dsh-github-h:audit'
    const MAX_AUDIT = 24

    function readAudit() {
      try {
        const parsed = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]')
        if (!Array.isArray(parsed)) return []
        return parsed.filter(entry => entry && typeof entry === 'object' && typeof entry.message === 'string').slice(0, MAX_AUDIT)
      } catch { return [] }
    }

    function writeAudit(entries) {
      try { localStorage.setItem(AUDIT_KEY, JSON.stringify(entries.slice(0, MAX_AUDIT))) } catch {}
    }

    function Workbench({ t }) {
      const [status, setStatus] = useState({ phase: 'loading' })
      const [repos, setRepos] = useState({ phase: 'idle', items: [] })
      const [repoKey, setRepoKey] = useState(() => readSavedRepo())
      const [repoInfo, setRepoInfo] = useState(null)
      const [tab, setTab] = useState('issues')
      const [filter, setFilter] = useState('open')
      const [filters, setFilters] = useState(() => ({ ...EMPTY_FILTERS }))
      const [filterOpen, setFilterOpen] = useState(false)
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
      const [detail, setDetail] = useState(null)
      const [runDetail, setRunDetail] = useState(null)
      const [pullStatuses, setPullStatuses] = useState({})
      const [rateLimit, setRateLimit] = useState(null)
      const [audit, setAudit] = useState(() => readAudit())
      const listRef = useRef(list)
      listRef.current = list
      const detailRef = useRef(detail)
      detailRef.current = detail
      const detailSeqRef = useRef(0)
      const runDetailRef = useRef(runDetail)
      runDetailRef.current = runDetail
      const runDetailSeqRef = useRef(0)
      const refreshTimerRef = useRef(null)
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
      const writeLocked = connected && status.data.source === 'shared'
      const userLogin = status.phase === 'ready' && status.data.user ? status.data.user.login || '' : ''
      const effectiveState = tab === 'runs' ? '' : filter
      const filterKey = JSON.stringify(filters)
      const listKey = repoKey + '|' + tab + '|' + effectiveState + '|' + (tab === 'runs' ? '' : filterKey)
      const filtersActive = filters.query !== '' || filters.author !== '' || filters.label !== '' || filters.assignee !== '' || filters.sort !== 'updated'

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

      const loadRateLimit = useCallback(async () => {
        try {
          const data = await apiRequest('rate-limit')
          setRateLimit(data && data.rateLimit ? data.rateLimit : null)
        } catch { setRateLimit(null) }
      }, [])

      const recordAudit = (entry) => {
        setAudit(prev => {
          const next = [entry, ...prev].slice(0, MAX_AUDIT)
          writeAudit(next)
          return next
        })
      }

      const scheduleReconcile = (ms) => {
        if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current)
        refreshTimerRef.current = setTimeout(() => {
          refreshTimerRef.current = null
          setRefreshTick(value => value + 1)
        }, ms)
      }

      const fetchDetail = async (number, isPull, silent) => {
        const parts = parseRepoKey(repoKey)
        if (parts === null) return
        const seq = ++detailSeqRef.current
        if (!silent) setDetail({ number, isPull, phase: 'loading', data: null, error: null })
        try {
          const data = await apiRequest('detail?owner=' + encodeURIComponent(parts[0]) + '&repo=' + encodeURIComponent(parts[1]) + '&number=' + encodeURIComponent(number))
          if (seq !== detailSeqRef.current) return
          const info = data.detail
          setDetail({ number: info.number, isPull: Boolean(info.isPull), phase: 'ready', data: info, error: null })
        } catch (error) {
          if (seq !== detailSeqRef.current || silent) return
          setDetail(prev => ({ number, isPull, phase: 'error', data: null, error }))
        }
      }

      const refreshPullStatus = async (number) => {
        const parts = parseRepoKey(repoKey)
        if (parts === null || !number) return
        try {
          const data = await apiRequest('pulls/status?owner=' + encodeURIComponent(parts[0]) + '&repo=' + encodeURIComponent(parts[1]) + '&number=' + encodeURIComponent(number))
          if (data && data.status) setPullStatuses(prev => ({ ...prev, [number]: data.status }))
        } catch {}
      }

      const fetchRunDetail = async (runId, silent) => {
        const parts = parseRepoKey(repoKey)
        if (parts === null || !runId) return
        const seq = ++runDetailSeqRef.current
        if (!silent) setRunDetail({ id: runId, phase: 'loading', data: null, error: null })
        try {
          const data = await apiRequest('run-detail?owner=' + encodeURIComponent(parts[0]) + '&repo=' + encodeURIComponent(parts[1]) + '&runId=' + encodeURIComponent(runId))
          if (seq !== runDetailSeqRef.current) return
          setRunDetail({ id: runId, phase: 'ready', data, error: null })
        } catch (error) {
          if (seq !== runDetailSeqRef.current || silent) return
          setRunDetail({ id: runId, phase: 'error', data: null, error })
        }
      }

      const toggleRunDetail = (item) => {
        const current = runDetailRef.current
        if (current && current.id === item.id) {
          runDetailSeqRef.current += 1
          setRunDetail(null)
        } else {
          void fetchRunDetail(item.id, false)
        }
      }

      const openDetail = (number, isPull) => {
        setAction(null)
        setActionError('')
        setNotice('')
        void fetchDetail(number, isPull, false)
        if (isPull) void refreshPullStatus(number)
      }

      const backToList = () => {
        detailSeqRef.current += 1
        setDetail(null)
        setAction(null)
        setActionError('')
      }

      useEffect(() => { void loadStatus() }, [loadStatus])

      useEffect(() => {
        if (connected && repos.phase === 'idle') void loadRepos()
      }, [connected, repos.phase, loadRepos])

      useEffect(() => {
        if (connected) void loadRateLimit()
        else setRateLimit(null)
      }, [connected, loadRateLimit])

      useEffect(() => {
        try {
          if (repoKey) localStorage.setItem(STORAGE_KEY, repoKey)
        } catch {}
      }, [repoKey])

      useEffect(() => {
        setAction(null)
        setActionError('')
        setActionBusy(false)
      }, [repoKey, tab, effectiveState, filterKey])

      useEffect(() => {
        setFilters({ ...EMPTY_FILTERS })
        setFilterOpen(false)
        setPullStatuses({})
        setDetail(null)
        detailSeqRef.current += 1
        setRunDetail(null)
        runDetailSeqRef.current += 1
      }, [repoKey, tab])

      useEffect(() => {
        if (!notice) return undefined
        const timer = setTimeout(() => setNotice(''), 6000)
        return () => clearTimeout(timer)
      }, [notice])

      useEffect(() => () => {
        if (refreshTimerRef.current) {
          clearTimeout(refreshTimerRef.current)
          refreshTimerRef.current = null
        }
      }, [])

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
        const key = listKey
        let cancelled = false
        const sameReady = listRef.current.key === key && listRef.current.phase === 'ready'
        if (!sameReady) setList({ key, phase: 'loading', items: [], page: 1, hasMore: false, totalCount: null, error: null })
        else setList(prev => (prev.key === key ? { ...prev, error: null } : prev))
        requestList(parts[0], parts[1], tab, effectiveState, 1, tab === 'runs' ? undefined : filters).then(
          data => {
            if (cancelled) return
            setList({ key, phase: 'ready', items: Array.isArray(data.items) ? data.items : [], page: Number.isFinite(data.page) ? data.page : 1, hasMore: Boolean(data.hasMore), totalCount: data.totalCount === undefined ? null : data.totalCount, error: null })
          },
          error => {
            if (!cancelled) setList({ key, phase: 'error', items: [], page: 1, hasMore: false, totalCount: null, error })
          })
        return () => { cancelled = true }
      }, [connected, repoKey, tab, effectiveState, filterKey, refreshTick])

      const statusNumbers = tab === 'pulls' && list.key === listKey && list.phase === 'ready'
        ? list.items.slice(0, 12).map(item => item.number).filter(number => Number.isInteger(number) && number > 0)
        : []
      const statusNumbersKey = statusNumbers.join(',')

      useEffect(() => {
        if (tab !== 'pulls') return undefined
        setPullStatuses({})
      }, [repoKey, tab])

      useEffect(() => {
        if (!connected || !repoKey || tab !== 'pulls' || statusNumbersKey === '') return undefined
        const parts = parseRepoKey(repoKey)
        if (parts === null) return undefined
        let cancelled = false
        apiRequest('pulls/statuses?owner=' + encodeURIComponent(parts[0]) + '&repo=' + encodeURIComponent(parts[1]) + '&numbers=' + encodeURIComponent(statusNumbersKey)).then(
          data => {
            if (cancelled) return
            const next = {}
            for (const status of Array.isArray(data.statuses) ? data.statuses : []) {
              if (status && !status.error && typeof status.number === 'number') next[status.number] = status
            }
            setPullStatuses(next)
          },
          () => {})
        return () => { cancelled = true }
      }, [connected, repoKey, tab, statusNumbersKey, refreshTick])

      const hasActiveRuns = tab === 'runs' && list.key === listKey && list.phase === 'ready'
        && list.items.some(item => ['queued', 'in_progress', 'waiting', 'pending', 'requested'].includes(item.status))

      useEffect(() => {
        if (!connected || !repoKey || !hasActiveRuns) return undefined
        const timer = setInterval(() => setRefreshTick(value => value + 1), 12000)
        return () => clearInterval(timer)
      }, [connected, repoKey, hasActiveRuns])

      useEffect(() => {
        if (!connected || typeof window === 'undefined' || typeof document === 'undefined') return undefined
        const refreshOnFocus = () => { if (document.visibilityState !== 'hidden') setRefreshTick(value => value + 1) }
        const refreshOnVisible = () => { if (document.visibilityState === 'visible') setRefreshTick(value => value + 1) }
        window.addEventListener('focus', refreshOnFocus)
        document.addEventListener('visibilitychange', refreshOnVisible)
        return () => {
          window.removeEventListener('focus', refreshOnFocus)
          document.removeEventListener('visibilitychange', refreshOnVisible)
        }
      }, [connected])

      useEffect(() => {
        if (refreshTick === 0 || !connected) return
        const current = detailRef.current
        if (current && current.phase === 'ready' && current.number) void fetchDetail(current.number, current.isPull, true)
        const currentRun = runDetailRef.current
        if (currentRun && currentRun.phase === 'ready' && currentRun.id) void fetchRunDetail(currentRun.id, true)
      }, [refreshTick, connected])

      const refreshAll = useCallback(() => {
        if (listRef.current.key) setList(prev => ({ ...prev, phase: 'loading', items: [], error: null }))
        setRefreshTick(value => value + 1)
        void loadStatus()
        if (connected) { void loadRepos(); void loadRateLimit() }
      }, [connected, loadStatus, loadRepos, loadRateLimit])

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
          setDetail(null)
          setPullStatuses({})
          setFilters({ ...EMPTY_FILTERS })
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
          setDetail(null)
          setPullStatuses({})
          setFilters({ ...EMPTY_FILTERS })
          setRateLimit(null)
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
          const data = await requestList(parts[0], parts[1], tab, effectiveState, current.page + 1, tab === 'runs' ? undefined : filters)
          setList(prev => (prev.key === current.key
            ? { ...prev, items: prev.items.concat(Array.isArray(data.items) ? data.items : []), page: Number.isFinite(data.page) ? data.page : current.page + 1, hasMore: Boolean(data.hasMore), error: null }
            : prev))
        } catch (error) {
          setList(prev => (prev.key === current.key ? { ...prev, error } : prev))
        } finally {
          setLoadingMore(false)
        }
      }, [repoKey, tab, effectiveState, filters, loadingMore])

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
        setActionError('')
        setNotice('')
        if (next.type === 'merge') {
          const cached = pullStatuses[next.item.number] || null
          setAction({ ...next, status: cached, statusPhase: 'loading', statusError: null })
          const parts = parseRepoKey(repoKey)
          if (parts !== null) {
            apiRequest('pulls/status?owner=' + encodeURIComponent(parts[0]) + '&repo=' + encodeURIComponent(parts[1]) + '&number=' + encodeURIComponent(next.item.number)).then(
              data => {
                setPullStatuses(prev => ({ ...prev, [next.item.number]: data.status }))
                setAction(prev => (prev && prev.type === 'merge' && prev.item && prev.item.number === next.item.number
                  ? { ...prev, status: data.status, statusPhase: 'ready', statusError: null } : prev))
              },
              error => {
                setAction(prev => (prev && prev.type === 'merge' && prev.item && prev.item.number === next.item.number
                  ? { ...prev, statusPhase: 'error', statusError: error } : prev))
              })
          }
        } else {
          setAction(next)
        }
      }

      const cancelAction = () => {
        if (actionBusy) return
        setAction(null)
        setActionError('')
      }

      const applyLocalListUpdate = (updater) => {
        const currentKey = listKey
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
          let detailTouched = false
          let statusNumber = null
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
            detailTouched = true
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
            detailTouched = true
            statusNumber = action.item.isPull ? number : null
          } else if (action.type === 'merge') {
            const number = action.item.number
            const payload = { owner, repo: repoName, number, method: values.method }
            if (action.status && action.status.headSha) payload.sha = action.status.headSha
            await apiRequest('pulls/merge', { method: 'POST', body: payload })
            message = t('noticeMerged') + ' #' + number
            applyLocalListUpdate(items => {
              if (filter === 'all') return items.map(item => (item.number === number ? { ...item, state: 'closed', mergedAt: new Date().toISOString() } : item))
              return items.filter(item => item.number !== number)
            })
            setPullStatuses(prev => (prev[number] ? { ...prev, [number]: { ...prev[number], state: 'closed', merged: true, mergedAt: new Date().toISOString(), canMerge: false } } : prev))
            detailTouched = true
          } else if (action.type === 'rerun' || action.type === 'cancelRun' || action.type === 'rerunFailed') {
            const runId = action.item.id
            const path = action.type === 'rerun' ? 'runs/rerun' : action.type === 'rerunFailed' ? 'runs/rerun-failed' : 'runs/cancel'
            await apiRequest(path, { method: 'POST', body: { owner, repo: repoName, runId } })
            message = (action.type === 'rerun' ? t('noticeRerun') : action.type === 'rerunFailed' ? t('noticeRerunFailed') : t('noticeCancelRun')) + ' #' + action.item.number
            if (action.type === 'rerun' || action.type === 'rerunFailed') {
              applyLocalListUpdate(items => items.map(item => (item.id === runId ? { ...item, status: 'queued', conclusion: '' } : item)))
            }
            if (runDetailRef.current && runDetailRef.current.id === runId) void fetchRunDetail(runId, true)
          } else if (action.type === 'edit') {
            const number = action.item.number
            await apiRequest('issues/update', { method: 'POST', body: { owner, repo: repoName, number, title: values.title, body: values.body, labels: values.labels, assignees: values.assignees, milestone: values.milestone, isPull: Boolean(action.item.isPull) } })
            message = t('noticeUpdated') + ' #' + number
            applyLocalListUpdate(items => items.map(item => (item.number === number ? { ...item, title: values.title, labels: values.labels.slice(0, 6) } : item)))
            detailTouched = true
          } else if (action.type === 'review') {
            const number = action.item.number
            await apiRequest('pulls/review', { method: 'POST', body: { owner, repo: repoName, number, event: values.event, body: values.body } })
            message = t('noticeReviewSubmitted') + ' #' + number
            detailTouched = true
            statusNumber = number
          } else if (action.type === 'draft' || action.type === 'ready') {
            const number = action.item.number
            const draft = action.type === 'draft'
            await apiRequest('pulls/draft', { method: 'POST', body: { owner, repo: repoName, number, draft } })
            message = t('noticeDraftChanged') + ' #' + number
            applyLocalListUpdate(items => items.map(item => (item.number === number ? { ...item, draft } : item)))
            detailTouched = true
            statusNumber = number
          } else if (action.type === 'dispatch') {
            await apiRequest('workflows/dispatch', { method: 'POST', body: { owner, repo: repoName, workflowId: values.workflowId, ref: values.ref, inputs: values.inputs } })
            message = t('noticeDispatched')
            scheduleReconcile(3000)
          }
          setAction(null)
          setNotice(message)
          recordAudit({ at: new Date().toISOString(), login: userLogin, repo: repoKey, message })
          void loadRateLimit()
          if (statusNumber) void refreshPullStatus(statusNumber)
          if (detailTouched) {
            const currentDetail = detailRef.current
            if (currentDetail && currentDetail.number) void fetchDetail(currentDetail.number, currentDetail.isPull, true)
          }
          if (action.type !== 'dispatch') scheduleReconcile(15000)
        } catch (error) {
          setActionError(errorText(error, t))
        } finally {
          setActionBusy(false)
        }
      }

      const rootStyle = { display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }
      const footer = rateLimit && rateLimit.core
        ? h('div', { className: 'ghp-foot' },
          h('span', null, t('rateLimitLabel') + ': ', h('strong', null, rateLimit.core.remaining + ' / ' + rateLimit.core.limit)),
          rateLimit.search ? h('span', null, t('rateLimitSearch') + ': ', h('strong', null, rateLimit.search.remaining + ' / ' + rateLimit.search.limit)) : null)
        : null
      const clearAudit = () => { setAudit([]); writeAudit([]) }
      const repoDefaultRef = repoInfo && repoInfo.key === repoKey && repoInfo.data && repoInfo.data.defaultBranch ? repoInfo.data.defaultBranch : 'main'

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
        const auditSection = h('div', { className: 'ghp-detail-section' },
          h('div', { className: 'ghp-row-between' },
            h('h3', { className: 'ghp-detail-section-title' }, t('auditTitle')),
            audit.length > 0 ? h('button', { type: 'button', className: 'ghp-link-btn', onClick: clearAudit }, t('auditClear')) : null),
          audit.length === 0
            ? h('div', { className: 'ghp-detail-body-empty' }, t('auditEmpty'))
            : h('div', { className: 'ghp-audit-list' },
              audit.map((entry, index) => h('div', { key: (entry.at || '') + '-' + index, className: 'ghp-audit-item' },
                h('span', null, entry.message || ''),
                h('span', { className: 'ghp-audit-meta' }, [entry.login, entry.repo, entry.at ? new Date(entry.at).toLocaleString(languageTag()) : ''].filter(Boolean).join(' · '))))))
        body = h(React.Fragment, null,
          h('div', { className: 'ghp-account-page' },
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
              : null,
            auditSection),
          footer)
      } else {
        const user = status.data.user || {}
        const repoItems = Array.isArray(repos.items) ? repos.items : []
        const options = repoItems.map(repo => ({ fullName: repo.fullName, isPrivate: repo.private }))
        if (repoKey && !options.some(option => option.fullName === repoKey)) options.unshift({ fullName: repoKey, isPrivate: false })
        const currentKey = listKey
        // Never show the previous tab/repository's rows under a newly selected tab:
        // they have a different shape (a run is not an issue) and are replaced when the
        // fetch for `currentKey` lands.
        const visibleList = list.key === currentKey
          ? list
          : { key: currentKey, phase: 'loading', items: [], page: 1, hasMore: false, totalCount: null, error: null }
        let filterRow = null
        if (tab !== 'runs') {
          filterRow = h('div', { className: 'ghp-filter-row' },
            h('div', { className: 'ghp-seg', role: 'group', 'aria-label': t('filterLabel') },
              [['open', t('filterOpen')], ['closed', t('filterClosed')], ['all', t('filterAll')]].map(([value, label]) =>
                h('button', {
                  key: value, type: 'button', className: 'ghp-seg-btn' + (filter === value ? ' ghp-seg-btn-active' : ''),
                  'aria-pressed': filter === value ? 'true' : 'false', onClick: () => setFilter(value),
                }, label))),
            h('div', { className: 'ghp-btn-row' },
              h('button', {
                type: 'button', className: 'ghp-btn ghp-btn-sm ghp-filter-toggle' + (filtersActive ? ' ghp-btn-accent' : ''),
                'aria-expanded': filterOpen ? 'true' : 'false', 'aria-label': t('filterToggle'),
                onClick: () => setFilterOpen(value => !value),
              }, t('filterToggle'), filtersActive ? h('span', { className: 'ghp-filter-dot', title: t('filterActiveHint') }) : null),
              tab === 'issues'
                ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-accent ghp-btn-sm', disabled: actionBusy || writeLocked, title: writeLocked ? t('writeRequiresOwnToken') : undefined, onClick: () => beginAction({ type: 'createIssue' }) }, t('newIssue'))
                : null))
        } else {
          filterRow = h('div', { className: 'ghp-filter-row' },
            h('span', { className: 'ghp-meta-text' }, visibleList.phase === 'ready' && visibleList.totalCount !== null ? t('runsTotal') + ': ' + visibleList.totalCount : ''),
            h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm ghp-btn-accent', disabled: actionBusy || writeLocked, title: writeLocked ? t('writeRequiresOwnToken') : undefined, onClick: () => beginAction({ type: 'dispatch' }) }, t('actionDispatch')))
        }
        const mainContent = detail
          ? h(DetailView, {
            t, detail, pullStatus: detail.phase === 'ready' && detail.data && detail.data.isPull ? pullStatuses[detail.data.number] : null,
            writeLocked, onAction: beginAction, onBack: backToList,
            onRetry: () => { if (detail.number) void fetchDetail(detail.number, detail.isPull, false) },
          })
          : (repoKey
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
              filterOpen && tab !== 'runs'
                ? h(FilterPanel, {
                  t, filters,
                  onApply: next => { setFilters(next); setFilterOpen(false) },
                  onClear: () => { setFilters({ ...EMPTY_FILTERS }); setFilterOpen(false) },
                })
                : null,
              h('div', { className: 'ghp-scroll', id: tabPanelId, role: 'tabpanel', 'aria-labelledby': tabButtonId(tab), tabIndex: -1 },
                h(ListBody, {
                  t, list: visibleList, tab, filter: effectiveState,
                  onRetry: () => setRefreshTick(value => value + 1),
                  onLoadMore: loadMore, loadingMore, onAction: beginAction,
                  onOpenDetail: openDetail, writeLocked, pullStatuses,
                  filtersActive: filtersActive && tab !== 'runs',
                  runDetail, onToggleRun: toggleRunDetail, onRetryRun: item => { void fetchRunDetail(item.id, false) },
                })))
            : null)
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
          writeLocked
            ? h('div', { className: 'ghp-write-lock', role: 'status' },
              t('writeLockedBanner') + ' ',
              h('button', { type: 'button', className: 'ghp-link-btn', onClick: openAccount }, t('accountSettings')))
            : null,
          notice ? h('div', { className: 'ghp-flash ghp-flash-success', role: 'status' }, notice) : null,
          action ? h(ActionPanel, {
            key: actionKeyOf(action), t, action, busy: actionBusy, error: actionError,
            onSubmit: submitAction, onCancel: cancelAction, repoKey, defaultRef: repoDefaultRef,
          }) : null,
          mainContent,
          footer)
      }

      return h('div', { className: 'ghp-root' + (connected && view !== 'account' ? ' ghp-main-view' : ''), style: rootStyle },
        h('style', null, CSS),
        body)
    }
