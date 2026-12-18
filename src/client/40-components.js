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

    function mergeStateLabel(status, t) {
      switch (status && status.mergeableState) {
        case 'clean': return t('mergeStateClean')
        case 'dirty': return t('mergeStateDirty')
        case 'blocked': return t('mergeStateBlocked')
        case 'behind': return t('mergeStateBehind')
        case 'unstable': return t('mergeStateUnstable')
        case 'draft': return t('mergeStateDraft')
        case 'has_hooks': return t('mergeStateHasHooks')
        default: return t('mergeStateUnknown')
      }
    }

    function checksLabel(status, t) {
      const state = status && status.checks ? status.checks.state : 'unknown'
      if (state === 'success') return t('mergeChecksSuccess')
      if (state === 'failure') return t('mergeChecksFailure')
      if (state === 'pending') return t('mergeChecksPending')
      if (state === 'none') return t('mergeChecksNone')
      return t('mergeChecksUnknown')
    }

    function reviewsSummary(status, t) {
      const reviews = status && status.reviews ? status.reviews : null
      if (!reviews || !reviews.total) return t('mergeNoReviews')
      return t('mergeApproved') + ' ' + reviews.approved + ' · ' + t('mergeChangesRequested') + ' ' + reviews.changesRequested
    }

    function prStatusTone(status) {
      if (!status) return 'idle'
      if (status.canMerge) return 'success'
      if (status.mergeable === false || ['dirty', 'blocked', 'behind', 'draft', 'unstable'].includes(status.mergeableState)) return 'error'
      return 'warn'
    }

    function timelineEventText(event, t) {
      const keys = {
        closed: 'timelineClosed', reopened: 'timelineReopened', labeled: 'timelineLabeled', unlabeled: 'timelineUnlabeled',
        assigned: 'timelineAssigned', unassigned: 'timelineUnassigned', referenced: 'timelineReferenced', merged: 'timelineMerged',
        renamed: 'timelineRenamed', review_requested: 'timelineReviewRequested', review_request_removed: 'timelineReviewRequestRemoved',
        head_ref_force_pushed: 'timelineHeadRefForcePushed', committed: 'timelineCommitted', locked: 'timelineLocked', unlocked: 'timelineUnlocked',
      }
      let text = t(keys[event.event] || 'timelineOther')
      if (event.event === 'labeled' || event.event === 'unlabeled') {
        if (event.label) text += ' "' + event.label + '"'
      } else if (event.event === 'assigned' || event.event === 'unassigned') {
        if (event.assignee) text += ' ' + event.assignee
      } else if (event.event === 'renamed') {
        if (event.from || event.to) text += ' (' + (event.from || '?') + ' → ' + (event.to || '?') + ')'
      } else if (event.event === 'referenced' || event.event === 'committed') {
        if (event.commitId) text += ' ' + event.commitId
      }
      return text
    }

    function PullStatusChips({ t, status }) {
      if (!status) return null
      return h('div', { className: 'ghp-pr-status' },
        h('span', { className: 'ghp-chip ghp-chip-' + prStatusTone(status) }, status.canMerge ? t('mergeReady') : mergeStateLabel(status, t)),
        h('span', null, t('mergeChecksLabel') + ': ' + checksLabel(status, t)),
        h('span', null, t('mergeReviewsLabel') + ': ' + reviewsSummary(status, t)))
    }

    function SkeletonList({ t }) {
      return h('div', { className: 'ghp-skeleton', role: 'status', 'aria-label': t('loading') },
        [0, 1, 2].map(index => h('div', { key: index, className: 'ghp-skeleton-card' },
          h('div', { className: 'ghp-skeleton-line ghp-skeleton-w70' }),
          h('div', { className: 'ghp-skeleton-line ghp-skeleton-w45' }),
          h('div', { className: 'ghp-skeleton-line ghp-skeleton-w30' }))))
    }

    function IssueCard({ t, item, onAction, onOpenDetail, writeLocked }) {
      const isOpen = item.state === 'open'
      const target = { number: item.number, title: item.title, isPull: false }
      const lockTitle = writeLocked ? t('writeRequiresOwnToken') : undefined
      return h('div', { className: 'ghp-item' },
        h('button', { type: 'button', className: 'ghp-item-main', title: t('detailTitle'), onClick: () => onOpenDetail(item.number, false) },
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
          h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'comment', item: target }) }, t('actionComment')),
          isOpen
            ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-danger', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'close', item: target }) }, t('actionClose'))
            : h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'reopen', item: target }) }, t('actionReopen'))))
    }

    function PullCard({ t, item, onAction, onOpenDetail, writeLocked, status }) {
      const isMerged = Boolean(item.mergedAt)
      const tone = item.draft ? 'idle' : isMerged ? 'brand' : item.state === 'open' ? 'success' : 'error'
      const statusText = item.draft ? t('draft') : isMerged ? t('merged') : item.state === 'open' ? t('prOpen') : t('prClosed')
      const target = { number: item.number, title: item.title, isPull: true }
      const lockTitle = writeLocked ? t('writeRequiresOwnToken') : undefined
      const mergeBlocked = status && !status.canMerge
      const mergeTitle = lockTitle || (mergeBlocked ? t('mergeBlocked') : undefined)
      return h('div', { className: 'ghp-item' },
        h('button', { type: 'button', className: 'ghp-item-main', title: t('detailTitle'), onClick: () => onOpenDetail(item.number, true) },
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
          h(Labels, { labels: item.labels }),
          h(PullStatusChips, { t, status })),
        h('div', { className: 'ghp-actions' },
          h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'comment', item: target }) }, t('actionComment')),
          isMerged
            ? null
            : (item.state === 'open'
              ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-danger', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'close', item: target }) }, t('actionClose'))
              : h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'reopen', item: target }) }, t('actionReopen'))),
          item.state === 'open' && !item.draft && !isMerged
            ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', disabled: writeLocked || mergeBlocked, title: mergeTitle, onClick: () => onAction({ type: 'merge', item: target }) }, t('actionMerge'))
            : null))
    }

    function RunCard({ t, item, onAction, writeLocked, runDetail, onToggleRun, onRetryRun }) {
      const info = runStatusInfo(item, t)
      const active = item.status === 'queued' || item.status === 'in_progress' || item.status === 'waiting' || item.status === 'pending' || item.status === 'requested'
      const target = { id: item.id, number: item.number, name: item.name, title: item.title }
      const lockTitle = writeLocked ? t('writeRequiresOwnToken') : undefined
      const canRerunFailed = item.status === 'completed' && ['failure', 'timed_out', 'startup_failure'].includes(item.conclusion)
      const expanded = Boolean(runDetail && runDetail.id === item.id)
      const detail = expanded ? runDetail : null
      const detailReady = detail && detail.phase === 'ready' && detail.data
      const jobs = detailReady && Array.isArray(detail.data.jobs) ? detail.data.jobs : []
      const runInfo = detailReady && detail.data.run ? detail.data.run : null
      const kv = (key, value) => (value === undefined || value === null || value === '' ? null
        : h(React.Fragment, null, h('span', { className: 'ghp-kv-key' }, t(key)), h('span', { className: 'ghp-kv-val' }, value)))
      let detailBody = null
      if (detail && detail.phase === 'loading') {
        detailBody = h('div', { className: 'ghp-action-text', role: 'status' }, h('span', { className: 'ghp-spinner', 'aria-hidden': true }), ' ' + t('runDetailLoading'))
      } else if (detail && detail.phase === 'error') {
        detailBody = h('div', { className: 'ghp-run-detail-error' },
          h('span', { className: 'ghp-error' }, errorText(detail.error, t)),
          h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm', onClick: () => onRetryRun(item) }, t('retry')))
      } else if (detailReady) {
        detailBody = h(React.Fragment, null,
          h('div', { className: 'ghp-kv-grid' },
            kv('runDetailBranch', runInfo && runInfo.branch),
            kv('runDetailEvent', runInfo && runInfo.event),
            kv('runDetailActor', runInfo && runInfo.actor && runInfo.actor.login),
            kv('runDetailCommit', runInfo && runInfo.headSha ? h('code', null, runInfo.headSha) : ''),
            kv('runDetailAttempt', runInfo && runInfo.attempt ? '#' + runInfo.attempt : ''),
            kv('runDetailCreated', runInfo && runInfo.createdAt ? relativeTime(runInfo.createdAt, Date.now()) : ''),
            kv('runDetailUpdated', runInfo && runInfo.updatedAt ? relativeTime(runInfo.updatedAt, Date.now()) : '')),
          h('div', { className: 'ghp-detail-section-title' }, t('runJobsHeading') + (jobs.length > 0 ? ' (' + jobs.length + ')' : '')),
          detail.data.jobsUnavailable
            ? h('div', { className: 'ghp-detail-body-empty' }, t('runJobsUnavailable'))
            : (jobs.length === 0
              ? h('div', { className: 'ghp-detail-body-empty' }, t('runNoJobs'))
              : h('div', { className: 'ghp-run-jobs' },
                jobs.map(job => {
                  const jobInfo = runStatusInfo(job, t)
                  return h('div', { key: job.id, className: 'ghp-job' },
                    h('div', { className: 'ghp-job-head' },
                      h(StateDot, { tone: jobInfo.tone, pulse: jobInfo.pulse }),
                      h('span', { className: 'ghp-job-name' }, job.name),
                      h('span', { className: 'ghp-chip ghp-chip-' + jobInfo.tone }, jobInfo.text)),
                    job.steps && job.steps.length > 0
                      ? h('div', { className: 'ghp-step-list' },
                        job.steps.map(step => {
                          const stepInfo = runStatusInfo(step, t)
                          return h('div', { key: step.number, className: 'ghp-step' },
                            h(StateDot, { tone: stepInfo.tone, pulse: stepInfo.pulse }),
                            h('span', { className: 'ghp-step-name' }, step.name),
                            h('span', { className: 'ghp-step-status', title: stepInfo.text }, stepInfo.text))
                        }))
                      : h('div', { className: 'ghp-detail-body-empty' }, t('runNoSteps')))
                }))))
      }
      return h('div', { className: 'ghp-item' },
        h('button', { type: 'button', className: 'ghp-item-main', title: t('runDetailToggle'), 'aria-expanded': expanded ? 'true' : 'false', onClick: () => onToggleRun(item) },
          h('div', { className: 'ghp-item-row' },
            h(StateDot, { tone: info.tone, pulse: info.pulse }),
            h('div', { className: 'ghp-item-title' },
              item.name,
              item.title && item.title !== item.name ? h('div', { className: 'ghp-run-title' }, item.title) : null),
            h('span', { className: 'ghp-chip ghp-chip-' + info.tone }, info.text),
            h('span', { className: 'ghp-run-chevron', 'aria-hidden': true }, expanded ? '▾' : '▸')),
          h('div', { className: 'ghp-item-meta ghp-run-meta' },
            h('span', null, '#' + item.number),
            item.branch ? h('span', null, item.branch) : null,
            item.event ? h('span', null, item.event) : null,
            h('span', null, relativeTime(item.updatedAt || item.createdAt, Date.now())))),
        expanded && detailBody
          ? h('div', { className: 'ghp-run-detail' }, detailBody)
          : null,
        h('div', { className: 'ghp-actions' },
          item.status === 'completed'
            ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'rerun', item: target }) }, t('actionRerun'))
            : null,
          canRerunFailed
            ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-accent', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'rerunFailed', item: target }) }, t('actionRerunFailed'))
            : null,
          active
            ? h('button', { type: 'button', className: 'ghp-action-btn ghp-action-btn-danger', disabled: writeLocked, title: lockTitle, onClick: () => onAction({ type: 'cancelRun', item: target }) }, t('actionCancelRun'))
            : null,
          h('a', { className: 'ghp-action-btn ghp-action-btn-external', href: item.htmlUrl, target: '_blank', rel: 'noreferrer noopener', title: t('openOnGitHub') }, t('openOnGitHub') + ' ↗')))
    }

    function ListBody({ t, list, tab, filter, onRetry, onLoadMore, loadingMore, onAction, onOpenDetail, writeLocked, pullStatuses, filtersActive, runDetail, onToggleRun, onRetryRun }) {
      if (list.phase === 'loading') return h(SkeletonList, { t })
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
        if (filtersActive && tab !== 'runs') emptyKey = 'noResults'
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
          if (tab === 'issues') return h(IssueCard, { key: 'issue-' + item.number, t, item, onAction, onOpenDetail, writeLocked })
          if (tab === 'pulls') return h(PullCard, { key: 'pull-' + item.number, t, item, onAction, onOpenDetail, writeLocked, status: pullStatuses ? pullStatuses[item.number] : undefined })
          return h(RunCard, { key: 'run-' + item.id, t, item, onAction, writeLocked, runDetail, onToggleRun, onRetryRun })
        }),
        list.error ? h('div', { className: 'ghp-error', role: 'alert' }, errorText(list.error, t)) : null,
        list.hasMore
          ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-block', onClick: onLoadMore, disabled: loadingMore }, loadingMore ? t('loadingMore') : t('loadMore'))
          : null)
    }

    function FilterPanel({ t, filters, onApply, onClear }) {
      const [query, setQuery] = useState(filters.query || '')
      const [author, setAuthor] = useState(filters.author || '')
      const [label, setLabel] = useState(filters.label || '')
      const [assignee, setAssignee] = useState(filters.assignee || '')
      const [sort, setSort] = useState(filters.sort || 'updated')
      const submit = (event) => {
        event.preventDefault()
        onApply({ query: query.trim(), author: author.trim(), label: label.trim(), assignee: assignee.trim(), sort })
      }
      const clear = () => {
        setQuery(''); setAuthor(''); setLabel(''); setAssignee(''); setSort('updated')
        onClear()
      }
      return h('form', { className: 'ghp-filter-panel', onSubmit: submit, 'aria-label': t('filterToggle') },
        h('label', { className: 'ghp-field ghp-field-span' },
          h('span', { className: 'ghp-field-label' }, t('searchPlaceholder')),
          h('input', { className: 'ghp-input', value: query, onChange: event => setQuery(event.target.value), placeholder: t('searchPlaceholder'), autoFocus: true, spellCheck: false })),
        h('div', { className: 'ghp-filter-grid' },
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('filterAuthorPlaceholder')),
            h('input', { className: 'ghp-input', value: author, onChange: event => setAuthor(event.target.value), placeholder: t('filterAuthorPlaceholder'), spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('filterLabelPlaceholder')),
            h('input', { className: 'ghp-input', value: label, onChange: event => setLabel(event.target.value), placeholder: t('filterLabelPlaceholder'), spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('filterAssigneePlaceholder')),
            h('input', { className: 'ghp-input', value: assignee, onChange: event => setAssignee(event.target.value), placeholder: t('filterAssigneePlaceholder'), spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('filterSortLabel')),
            h('select', { className: 'ghp-select', value: sort, onChange: event => setSort(event.target.value) },
              h('option', { value: 'updated' }, t('sortUpdated')),
              h('option', { value: 'created' }, t('sortCreated')),
              h('option', { value: 'comments' }, t('sortComments'))))),
        h('div', { className: 'ghp-form-actions' },
          h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent ghp-btn-sm' }, t('filterApply')),
          h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost ghp-btn-sm', onClick: clear }, t('filterClear'))))
    }

    function DetailView({ t, detail, pullStatus, writeLocked, onAction, onBack, onRetry }) {
      const backBar = h('div', { className: 'ghp-detail-bar' },
        h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost ghp-btn-sm', onClick: onBack }, '← ' + t('backToList')),
        detail.phase === 'ready' && detail.data && detail.data.htmlUrl
          ? h('a', { href: detail.data.htmlUrl, target: '_blank', rel: 'noreferrer noopener' }, t('openOnGitHub') + ' ↗')
          : null)
      if (detail.phase === 'loading') {
        return h('div', { className: 'ghp-scroll' }, backBar, h(SkeletonList, { t }))
      }
      if (detail.phase === 'error') {
        return h('div', { className: 'ghp-scroll' }, backBar,
          h('div', { className: 'ghp-error-box', role: 'alert' },
            h('div', { className: 'ghp-error-title' }, t('detailError')),
            h('div', { className: 'ghp-error-msg' }, errorText(detail.error, t)),
            h('button', { type: 'button', className: 'ghp-btn', onClick: onRetry }, t('retry'))))
      }
      const d = detail.data
      const isPR = Boolean(d.isPull)
      const merged = Boolean(d.pull && d.pull.merged)
      const isDraft = Boolean(d.pull && d.pull.draft)
      const isOpen = d.state === 'open'
      const target = {
        number: d.number, title: d.title, isPull: isPR, body: d.body || '',
        labels: d.labels || [], assignees: d.assignees || [], milestone: d.milestone || null,
      }
      const lockTitle = writeLocked ? t('writeRequiresOwnToken') : undefined
      const act = (type, label, tone, extra) => h('button', {
        type: 'button', className: 'ghp-action-btn ' + (tone || ''), disabled: writeLocked, title: lockTitle,
        onClick: () => onAction({ type, item: target, ...(extra || {}) }),
      }, label)
      const mergeBlocked = pullStatus && !pullStatus.canMerge
      const mergeTitle = lockTitle || (mergeBlocked ? t('mergeBlocked') : undefined)
      const stateChipTone = merged ? 'brand' : isDraft ? 'idle' : isOpen ? 'success' : 'error'
      const stateChipText = merged ? t('merged') : isDraft ? t('draft') : isOpen ? (isPR ? t('prOpen') : t('stateOpen')) : (isPR ? t('prClosed') : t('stateClosed'))
      const displayLabels = d.labels || []
      return h('div', { className: 'ghp-scroll' }, backBar,
        h('div', { className: 'ghp-detail' },
          h('div', { className: 'ghp-detail-head' },
            h('h3', { className: 'ghp-detail-title' }, h('span', { className: 'ghp-detail-number' }, '#' + d.number + ' '), d.title),
            h('div', { className: 'ghp-detail-meta' },
              h('span', { className: 'ghp-chip ghp-chip-' + stateChipTone }, stateChipText),
              d.user && d.user.login ? h('span', null, h('strong', null, d.user.login)) : null,
              d.createdAt ? h('span', null, t('detailCreated') + ' ' + relativeTime(d.createdAt, Date.now())) : null,
              d.updatedAt ? h('span', null, t('detailUpdated') + ' ' + relativeTime(d.updatedAt, Date.now())) : null,
              d.closedAt ? h('span', null, t('detailClosed') + ' ' + relativeTime(d.closedAt, Date.now())) : null),
            isPR ? h(PullStatusChips, { t, status: pullStatus }) : null,
            displayLabels.length > 0
              ? h('div', { className: 'ghp-detail-meta' },
                h('span', { className: 'ghp-field-label' }, t('detailLabels')),
                displayLabels.map(name => h('span', { key: name, className: 'ghp-label' }, name)))
              : null,
            d.assignees && d.assignees.length > 0
              ? h('div', { className: 'ghp-detail-meta' },
                h('span', { className: 'ghp-field-label' }, t('detailAssignees')),
                h('span', null, d.assignees.map(person => person.login).filter(Boolean).join(', ')))
              : null,
            d.milestone
              ? h('div', { className: 'ghp-detail-meta' },
                h('span', { className: 'ghp-field-label' }, t('detailMilestone')),
                h('span', null, '#' + d.milestone.number + ' ' + d.milestone.title))
              : null,
            d.body
              ? h('div', { className: 'ghp-detail-section' }, h('pre', { className: 'ghp-detail-body' }, d.body))
              : h('div', { className: 'ghp-detail-section' }, h('div', { className: 'ghp-detail-body-empty' }, t('detailBodyEmpty')))),
          isPR && d.pull
            ? h('div', { className: 'ghp-detail-section' },
              h('div', { className: 'ghp-detail-section-title' }, t('detailPullDetails')),
              h('div', { className: 'ghp-branch' },
                h('span', { className: 'ghp-branch-name' }, d.pull.head),
                h('span', { 'aria-hidden': true }, '→'),
                h('span', { className: 'ghp-branch-name' }, d.pull.base)),
              h('div', { className: 'ghp-detail-meta' },
                h('span', null, t('detailChanges') + ': +' + d.pull.additions + ' −' + d.pull.deletions + ' · ' + d.pull.changedFiles + ' ' + t('detailFiles'))))
            : null,
          h('div', { className: 'ghp-detail-actions' },
            act('comment', t('actionComment'), 'ghp-action-btn-accent'),
            act('edit', t('actionEdit'), ''),
            !merged
              ? act(isOpen ? 'close' : 'reopen', isOpen ? t('actionClose') : t('actionReopen'), isOpen ? 'ghp-action-btn-danger' : 'ghp-action-btn-accent')
              : null,
            isPR && isOpen ? act('review', t('actionReview'), '') : null,
            isPR && isOpen && !merged
              ? act(isDraft ? 'ready' : 'draft', isDraft ? t('actionReady') : t('actionDraft'), '')
              : null,
            isPR && isOpen && !isDraft && !merged
              ? h('button', {
                type: 'button', className: 'ghp-action-btn ghp-action-btn-accent',
                disabled: writeLocked || Boolean(mergeBlocked), title: mergeTitle,
                onClick: () => onAction({ type: 'merge', item: target }),
              }, t('actionMerge'))
              : null),
          d.timeline && d.timeline.length > 0
            ? h('div', { className: 'ghp-detail-section' },
              h('div', { className: 'ghp-detail-section-title' }, t('detailTimelineHeading')),
              h('div', { className: 'ghp-timeline' },
                d.timeline.map((event, index) => h('div', { key: index, className: 'ghp-timeline-item' },
                  h('strong', null, event.actor && event.actor.login ? event.actor.login : 'GitHub'),
                  h('span', null, timelineEventText(event, t)),
                  event.createdAt ? h('span', { className: 'ghp-timeline-time' }, relativeTime(event.createdAt, Date.now())) : null))))
            : null,
          h('div', { className: 'ghp-detail-section' },
            h('div', { className: 'ghp-detail-section-title' }, t('detailCommentsHeading') + (d.comments && d.comments.length ? ' (' + d.comments.length + ')' : '')),
            d.comments && d.comments.length > 0
              ? d.comments.map(comment => h('div', { key: comment.id, className: 'ghp-detail-comment' },
                h('div', { className: 'ghp-detail-comment-head' },
                  h('strong', null, comment.user && comment.user.login ? comment.user.login : 'GitHub'),
                  comment.createdAt ? h('span', null, relativeTime(comment.createdAt, Date.now())) : null),
                h('div', { className: 'ghp-detail-comment-body' }, comment.body)))
              : h('div', { className: 'ghp-detail-body-empty' }, t('detailNoComments')))))
    }

    function ActionPanel({ t, action, busy, error, onSubmit, onCancel, repoKey, defaultRef }) {
      const kind = action.type
      const item = action.item || {}
      const targetText = item.title || item.name || ''
      const [text, setText] = useState(kind === 'edit' && typeof item.body === 'string' ? item.body : '')
      const [title, setTitle] = useState(kind === 'edit' && typeof item.title === 'string' ? item.title : '')
      const [method, setMethod] = useState('merge')
      const [labels, setLabels] = useState(kind === 'edit' && Array.isArray(item.labels) ? item.labels.join(', ') : '')
      const [assignees, setAssignees] = useState(kind === 'edit' && Array.isArray(item.assignees)
        ? item.assignees.map(person => (typeof person === 'string' ? person : person && person.login)).filter(Boolean).join(', ') : '')
      const [milestone, setMilestone] = useState(kind === 'edit' && item.milestone ? String(item.milestone.number) : '')
      const [reviewEvent, setReviewEvent] = useState('COMMENT')
      const [workflows, setWorkflows] = useState(null)
      const [workflowId, setWorkflowId] = useState('')
      const [ref, setRef] = useState(defaultRef || '')
      const [inputs, setInputs] = useState('')
      const [localError, setLocalError] = useState('')

      useEffect(() => {
        if (kind !== 'dispatch' || !repoKey) return undefined
        const parts = parseRepoKey(repoKey)
        if (!parts) return undefined
        let cancelled = false
        apiRequest('workflows?owner=' + encodeURIComponent(parts[0]) + '&repo=' + encodeURIComponent(parts[1])).then(data => {
          if (cancelled) return
          const list = Array.isArray(data.workflows) ? data.workflows : []
          setWorkflows(list)
          if (list.length > 0) setWorkflowId(current => current || String(list[0].id))
        }, loadError => {
          if (cancelled) return
          setWorkflows([])
          setLocalError(t('dispatchLoadFailed') + ': ' + errorText(loadError, t))
        })
        return () => { cancelled = true }
      }, [kind, repoKey, t])

      const heading = kind === 'createIssue' ? t('createIssueTitle')
        : kind === 'comment' ? t('commentTitlePrefix') + ' #' + item.number
          : kind === 'close' ? t('closeTitlePrefix') + ' #' + item.number
            : kind === 'reopen' ? t('reopenTitlePrefix') + ' #' + item.number
              : kind === 'merge' ? t('mergeTitlePrefix') + ' #' + item.number
                : kind === 'rerun' ? t('rerunTitlePrefix') + ' #' + item.number
                  : kind === 'rerunFailed' ? t('rerunFailedTitlePrefix') + ' #' + item.number
                    : kind === 'cancelRun' ? t('cancelRunTitlePrefix') + ' #' + item.number
                      : kind === 'edit' ? t('editTitlePrefix') + ' #' + item.number
                        : kind === 'review' ? t('reviewTitlePrefix') + ' #' + item.number
                          : kind === 'draft' ? t('draftTitlePrefix') + ' #' + item.number
                            : kind === 'ready' ? t('readyTitlePrefix') + ' #' + item.number
                              : t('dispatchTitle')

      const submit = (event) => {
        event.preventDefault()
        if (busy) return
        setLocalError('')
        if (kind === 'createIssue') {
          if (title.trim() === '') return
          onSubmit({ title: title.trim(), body: text.trim() })
        } else if (kind === 'comment') {
          if (text.trim() === '') return
          onSubmit({ body: text.trim() })
        } else if (kind === 'merge') {
          if (!action.status || !action.status.canMerge) return
          onSubmit({ method })
        } else if (kind === 'edit') {
          if (title.trim() === '') return
          const labelList = labels.split(',').map(value => value.trim()).filter(Boolean)
          const assigneeList = assignees.split(',').map(value => value.trim()).filter(Boolean)
          const ms = milestone.trim() === '' ? null : Number(milestone.trim())
          if (ms !== null && !(Number.isInteger(ms) && ms > 0)) { setLocalError(t('errBadRequest')); return }
          onSubmit({ title: title.trim(), body: text, labels: labelList, assignees: assigneeList, milestone: ms })
        } else if (kind === 'review') {
          if (reviewEvent === 'REQUEST_CHANGES' && text.trim() === '') { setLocalError(t('reviewBodyLabel')); return }
          onSubmit({ event: reviewEvent, body: text.trim() })
        } else if (kind === 'draft' || kind === 'ready') {
          onSubmit({ draft: kind === 'draft' })
        } else if (kind === 'dispatch') {
          if (workflowId === '' || ref.trim() === '') return
          let parsedInputs
          if (inputs.trim() !== '') {
            try {
              parsedInputs = JSON.parse(inputs)
            } catch {
              setLocalError(t('dispatchInvalidInputs')); return
            }
            if (parsedInputs === null || typeof parsedInputs !== 'object' || Array.isArray(parsedInputs)) {
              setLocalError(t('dispatchInputsNotObject')); return
            }
          }
          onSubmit({ workflowId, ref: ref.trim(), inputs: parsedInputs })
        } else {
          onSubmit({})
        }
      }

      const cancelButton = h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: onCancel, disabled: busy }, t('cancel'))
      const errorBlock = (localError || error) ? h('div', { className: 'ghp-error', role: 'alert' }, localError || error) : null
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

      if (kind === 'edit') {
        return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
          h('div', { className: 'ghp-action-title' }, heading),
          targetLine,
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('issueTitleLabel')),
            h('input', { className: 'ghp-input', value: title, onChange: event => setTitle(event.target.value), placeholder: t('issueTitlePlaceholder'), autoFocus: true, disabled: busy, spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('issueBodyLabel')),
            h('textarea', { className: 'ghp-textarea', value: text, onChange: event => setText(event.target.value), placeholder: t('issueBodyPlaceholder'), rows: 5, disabled: busy })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('editLabelsLabel')),
            h('input', { className: 'ghp-input', value: labels, onChange: event => setLabels(event.target.value), placeholder: t('editLabelsPlaceholder'), disabled: busy, spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('editAssigneesLabel')),
            h('input', { className: 'ghp-input', value: assignees, onChange: event => setAssignees(event.target.value), placeholder: t('editAssigneesPlaceholder'), disabled: busy, spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('editMilestoneLabel')),
            h('input', { className: 'ghp-input', value: milestone, onChange: event => setMilestone(event.target.value), placeholder: t('editMilestonePlaceholder'), inputMode: 'numeric', disabled: busy })),
          errorBlock,
          h('div', { className: 'ghp-form-actions' },
            h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: busy || title.trim() === '' }, busy ? t('loading') : t('editSubmit')),
            cancelButton))
      }

      if (kind === 'review') {
        const reviewDisabled = busy || (reviewEvent === 'REQUEST_CHANGES' && text.trim() === '')
        return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
          h('div', { className: 'ghp-action-title' }, heading),
          targetLine,
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('reviewEventLabel')),
            h('select', { className: 'ghp-select', value: reviewEvent, onChange: event => setReviewEvent(event.target.value), disabled: busy },
              h('option', { value: 'COMMENT' }, t('reviewEventComment')),
              h('option', { value: 'APPROVE' }, t('reviewEventApprove')),
              h('option', { value: 'REQUEST_CHANGES' }, t('reviewEventRequestChanges')))),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('reviewBodyLabel')),
            h('textarea', { className: 'ghp-textarea', value: text, onChange: event => setText(event.target.value), placeholder: t('reviewBodyPlaceholder'), rows: 4, disabled: busy })),
          errorBlock,
          h('div', { className: 'ghp-form-actions' },
            h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: reviewDisabled }, busy ? t('loading') : t('reviewSubmit')),
            cancelButton))
      }

      if (kind === 'merge') {
        const status = action.status || null
        const loadingStatus = action.statusPhase === 'loading'
        const statusError = action.statusPhase === 'error' ? action.statusError : null
        const statusBlock = loadingStatus
          ? h('p', { className: 'ghp-action-text' }, t('mergeCheckLoading'))
          : statusError
            ? h('div', { className: 'ghp-error', role: 'alert' }, t('mergeCheckFailed') + ': ' + errorText(statusError, t))
            : status
              ? h('div', { className: 'ghp-pr-status' },
                h('span', { className: 'ghp-chip ghp-chip-' + prStatusTone(status) }, status.canMerge ? t('mergeReady') : t('mergeBlocked')),
                h('span', null, t('mergeStatusLabel') + ': ' + mergeStateLabel(status, t)),
                h('span', null, t('mergeChecksLabel') + ': ' + checksLabel(status, t)),
                h('span', null, t('mergeReviewsLabel') + ': ' + reviewsSummary(status, t)))
              : null
        const mergeDisabled = busy || loadingStatus || !status || !status.canMerge
        return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
          h('div', { className: 'ghp-action-title' }, heading),
          targetLine,
          statusBlock,
          h('p', { className: 'ghp-action-text' }, t('mergeBody')),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('mergeMethodLabel')),
            h('select', { className: 'ghp-select', value: method, onChange: event => setMethod(event.target.value), disabled: busy },
              h('option', { value: 'merge' }, t('mergeMethodMerge')),
              h('option', { value: 'squash' }, t('mergeMethodSquash')),
              h('option', { value: 'rebase' }, t('mergeMethodRebase')))),
          errorBlock,
          h('div', { className: 'ghp-form-actions' },
            h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: mergeDisabled, title: (!status || !status.canMerge) && !loadingStatus ? t('mergeBlocked') : undefined }, busy ? t('loading') : t('mergeSubmit')),
            cancelButton))
      }

      if (kind === 'dispatch') {
        const workflowOptions = workflows || []
        const dispatchDisabled = busy || workflowId === '' || ref.trim() === '' || workflows === null || workflowOptions.length === 0
        return h('form', { className: 'ghp-action-panel', onSubmit: submit, 'aria-label': heading },
          h('div', { className: 'ghp-action-title' }, heading),
          workflows === null ? h('div', { className: 'ghp-action-text' }, t('loading')) : null,
          workflows !== null && workflowOptions.length === 0 ? h('div', { className: 'ghp-action-text' }, t('dispatchNoWorkflows')) : null,
          workflowOptions.length > 0
            ? h('label', { className: 'ghp-field' },
              h('span', { className: 'ghp-field-label' }, t('dispatchWorkflowLabel')),
              h('select', { className: 'ghp-select', value: workflowId, onChange: event => setWorkflowId(event.target.value), disabled: busy },
                workflowOptions.map(workflow => h('option', { key: workflow.id, value: String(workflow.id) },
                  workflow.name + (workflow.path ? ' · ' + workflow.path : '') + (workflow.state && workflow.state !== 'active' ? ' (' + workflow.state + ')' : '')))))
            : null,
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('dispatchRefLabel')),
            h('input', { className: 'ghp-input', value: ref, onChange: event => setRef(event.target.value), placeholder: 'main', disabled: busy, spellCheck: false })),
          h('label', { className: 'ghp-field' },
            h('span', { className: 'ghp-field-label' }, t('dispatchInputsLabel')),
            h('textarea', { className: 'ghp-textarea', value: inputs, onChange: event => setInputs(event.target.value), placeholder: t('dispatchInputsPlaceholder'), rows: 3, disabled: busy, spellCheck: false })),
          errorBlock,
          h('div', { className: 'ghp-form-actions' },
            h('button', { type: 'submit', className: 'ghp-btn ghp-btn-accent', disabled: dispatchDisabled }, busy ? t('loading') : t('dispatchSubmit')),
            cancelButton))
      }

      // Confirmation-only actions: close, reopen, rerun, cancelRun, draft, ready, rerunFailed.
      const bodyKey = kind === 'close' ? 'closeBody'
        : kind === 'reopen' ? 'reopenBody'
          : kind === 'rerun' ? 'rerunBody'
            : kind === 'rerunFailed' ? 'rerunFailedBody'
              : kind === 'draft' ? 'draftBody'
                : kind === 'ready' ? 'readyBody'
                  : 'cancelRunBody'
      const submitKey = kind === 'close' ? 'closeSubmit'
        : kind === 'reopen' ? 'reopenSubmit'
          : kind === 'rerun' ? 'rerunSubmit'
            : kind === 'rerunFailed' ? 'rerunFailedSubmit'
              : kind === 'draft' ? 'draftSubmit'
                : kind === 'ready' ? 'readySubmit'
                  : 'cancelRunSubmit'
      const tone = kind === 'close' || kind === 'cancelRun' || kind === 'draft' ? 'ghp-btn-danger' : 'ghp-btn-accent'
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
