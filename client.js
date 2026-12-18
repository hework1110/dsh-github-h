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
      actionEdit: "编辑",
      actionReview: "评审",
      actionDraft: "转为草稿",
      actionReady: "标记为就绪",
      actionDispatch: "触发工作流",
      actionRerunFailed: "重跑失败任务",
      editTitlePrefix: "编辑",
      editLabelsLabel: "标签（英文逗号分隔）",
      editLabelsPlaceholder: "例如 bug, enhancement",
      editAssigneesLabel: "指派给（英文逗号分隔用户名）",
      editAssigneesPlaceholder: "例如 octocat",
      editMilestoneLabel: "里程碑编号（可留空）",
      editMilestonePlaceholder: "留空表示不设置里程碑",
      editSubmit: "保存修改",
      noticeUpdated: "已更新",
      reviewTitlePrefix: "评审",
      reviewEventLabel: "评审类型",
      reviewEventComment: "评论",
      reviewEventApprove: "批准",
      reviewEventRequestChanges: "请求修改",
      reviewBodyLabel: "评审意见（请求修改时必填）",
      reviewBodyPlaceholder: "写下你的评审意见…",
      reviewSubmit: "提交评审",
      noticeReviewSubmitted: "已提交评审",
      draftTitlePrefix: "转为草稿",
      draftBody: "转为草稿后这个 PR 将不能合并，之后可以重新标记为就绪。",
      draftSubmit: "转为草稿",
      readyTitlePrefix: "标记为就绪",
      readyBody: "标记为就绪后这个 PR 就可以被评审和合并。",
      readySubmit: "标记为就绪",
      noticeDraftChanged: "已更新草稿状态",
      dispatchTitle: "触发工作流",
      dispatchWorkflowLabel: "工作流",
      dispatchRefLabel: "分支或标签",
      dispatchInputsLabel: "输入（JSON 对象，可留空）",
      dispatchInputsPlaceholder: "{\"environment\":\"staging\"}",
      dispatchSubmit: "触发工作流",
      dispatchNoWorkflows: "没有可手动触发的工作流",
      dispatchInvalidInputs: "输入必须是 JSON 对象",
      dispatchInputsNotObject: "工作流输入必须是 JSON 对象",
      dispatchLoadFailed: "加载工作流失败",
      noticeDispatched: "已触发工作流",
      rerunFailedTitlePrefix: "重跑失败任务",
      rerunFailedBody: "将只重新运行这次运行中失败的任务。",
      rerunFailedSubmit: "重跑失败任务",
      noticeRerunFailed: "已请求重跑失败任务",
      mergeCheckLoading: "正在检查合并状态…",
      mergeCheckFailed: "无法检查合并状态",
      mergeBlocked: "当前无法合并",
      mergeReady: "可合并",
      mergeStatusLabel: "合并状态",
      mergeChecksLabel: "检查",
      mergeReviewsLabel: "评审",
      mergeChecksSuccess: "检查通过",
      mergeChecksFailure: "检查未通过",
      mergeChecksPending: "检查进行中",
      mergeChecksNone: "无检查",
      mergeChecksUnknown: "检查状态未知",
      mergeApproved: "已批准",
      mergeChangesRequested: "请求修改",
      mergeStateClean: "可合并",
      mergeStateDirty: "存在冲突",
      mergeStateBlocked: "被分支保护阻止",
      mergeStateBehind: "落后于目标分支",
      mergeStateUnstable: "有检查未通过",
      mergeStateDraft: "草稿",
      mergeStateUnknown: "状态未知",
      mergeStateHasHooks: "可合并（含钩子）",
      mergeNoReviews: "暂无评审",
      backToList: "返回列表",
      detailTitle: "详情",
      detailError: "加载详情失败",
      detailBodyEmpty: "没有正文",
      detailCommentsHeading: "评论",
      detailTimelineHeading: "时间线",
      detailNoComments: "还没有评论",
      detailNoTimeline: "暂无时间线事件",
      detailCreated: "创建于",
      detailUpdated: "更新于",
      detailClosed: "关闭于",
      detailAssignees: "指派给",
      detailMilestone: "里程碑",
      detailLabels: "标签",
      detailFiles: "个文件",
      detailChanges: "更改",
      detailPullDetails: "Pull request 信息",
      detailReviewDecision: "合并检查",
      timelineClosed: "关闭了条目",
      timelineReopened: "重新打开了条目",
      timelineLabeled: "添加了标签",
      timelineUnlabeled: "移除了标签",
      timelineAssigned: "指派了成员",
      timelineUnassigned: "取消了指派",
      timelineReferenced: "引用了提交",
      timelineMerged: "合并了条目",
      timelineRenamed: "重命名了条目",
      timelineReviewRequested: "请求了评审",
      timelineReviewRequestRemoved: "取消了评审请求",
      timelineHeadRefForcePushed: "强制推送了分支",
      timelineCommitted: "提交了代码",
      timelineLocked: "锁定了对话",
      timelineUnlocked: "解锁了对话",
      timelineOther: "发生了事件",
      filterToggle: "搜索 / 筛选",
      searchPlaceholder: "搜索标题或正文…",
      filterAuthorPlaceholder: "作者（用户名）",
      filterLabelPlaceholder: "标签",
      filterAssigneePlaceholder: "指派给（用户名）",
      filterSortLabel: "排序",
      sortUpdated: "最近更新",
      sortCreated: "最新创建",
      sortComments: "评论最多",
      filterApply: "应用筛选",
      filterClear: "清除筛选",
      filterActiveHint: "有筛选条件",
      noResults: "没有符合条件的条目",
      writeLockedBanner: "当前使用 DSH 共享凭据：仅可浏览。要执行写操作，请在「GitHub 账户」中保存自己的 Token。",
      writeRequiresOwnToken: "写操作需要先保存自己的 Token",
      errOwnTokenRequired: "写操作需要使用本插件保存的 Personal Access Token；当前使用的是共享凭据（仅支持浏览）。请到「GitHub 账户」保存自己的 Token。",
      detailNoPermission: "Token 权限不足，无法访问该资源。",
      detailNotMergeable: "GitHub 判定这个 PR 当前无法合并。",
      detailBranchModified: "分支在检查之后已被修改，请刷新后重试。",
      detailAlreadyExists: "相关对象已存在（例如已有打开的 PR 或分支）。",
      detailSelfReview: "GitHub 不允许批准或请求修改自己的 PR。",
      detailTooLarge: "内容或请求过大，GitHub 拒绝了这次请求。",
      detailRateLimited: "GitHub API 请求过于频繁，请稍后再试。",
      detailValidation: "GitHub 校验未通过。",
      detailWorkflowDispatch: "该工作流未启用 workflow_dispatch，或分支/标签不支持手动触发。",
      auditTitle: "最近写操作",
      auditEmpty: "还没有写操作记录",
      auditClear: "清空记录",
      rateLimitLabel: "API 剩余",
      rateLimitSearch: "搜索剩余",
      rateLimitUnavailable: "配额未知",
      runDetailToggle: "展开或收起运行详情",
      runDetailLoading: "正在加载运行详情…",
      runDetailError: "加载运行详情失败",
      runDetailsHeading: "运行详情",
      runJobsHeading: "任务",
      runNoJobs: "暂无任务信息",
      runJobsUnavailable: "任务列表暂时不可用",
      runDetailBranch: "分支",
      runDetailEvent: "触发事件",
      runDetailActor: "触发者",
      runDetailAttempt: "尝试次数",
      runDetailCommit: "提交",
      runDetailCreated: "创建于",
      runDetailUpdated: "更新于",
      runDetailSteps: "步骤",
      runNoSteps: "暂无步骤",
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
      actionEdit: "Edit",
      actionReview: "Review",
      actionDraft: "Convert to draft",
      actionReady: "Mark ready",
      actionDispatch: "Run workflow",
      actionRerunFailed: "Rerun failed jobs",
      editTitlePrefix: "Edit",
      editLabelsLabel: "Labels (comma-separated)",
      editLabelsPlaceholder: "e.g. bug, enhancement",
      editAssigneesLabel: "Assignees (comma-separated usernames)",
      editAssigneesPlaceholder: "e.g. octocat",
      editMilestoneLabel: "Milestone number (optional)",
      editMilestonePlaceholder: "Leave empty for no milestone",
      editSubmit: "Save changes",
      noticeUpdated: "Updated",
      reviewTitlePrefix: "Review",
      reviewEventLabel: "Review type",
      reviewEventComment: "Comment",
      reviewEventApprove: "Approve",
      reviewEventRequestChanges: "Request changes",
      reviewBodyLabel: "Review comment (required to request changes)",
      reviewBodyPlaceholder: "Write your review…",
      reviewSubmit: "Submit review",
      noticeReviewSubmitted: "Review submitted",
      draftTitlePrefix: "Convert to draft",
      draftBody: "A draft pull request cannot be merged. You can mark it ready again later.",
      draftSubmit: "Convert to draft",
      readyTitlePrefix: "Mark ready for review",
      readyBody: "Once ready, this pull request can be reviewed and merged.",
      readySubmit: "Mark ready",
      noticeDraftChanged: "Draft state updated",
      dispatchTitle: "Run workflow",
      dispatchWorkflowLabel: "Workflow",
      dispatchRefLabel: "Branch or tag",
      dispatchInputsLabel: "Inputs (JSON object, optional)",
      dispatchInputsPlaceholder: "{\"environment\":\"staging\"}",
      dispatchSubmit: "Run workflow",
      dispatchNoWorkflows: "No manually runnable workflows",
      dispatchInvalidInputs: "Inputs must be a JSON object",
      dispatchInputsNotObject: "Workflow inputs must be a JSON object",
      dispatchLoadFailed: "Failed to load workflows",
      noticeDispatched: "Workflow dispatched",
      rerunFailedTitlePrefix: "Rerun failed jobs",
      rerunFailedBody: "Only the failed jobs in this run will be rerun.",
      rerunFailedSubmit: "Rerun failed jobs",
      noticeRerunFailed: "Failed jobs rerun requested",
      mergeCheckLoading: "Checking merge status…",
      mergeCheckFailed: "Could not check merge status",
      mergeBlocked: "Not ready to merge",
      mergeReady: "Ready to merge",
      mergeStatusLabel: "Merge status",
      mergeChecksLabel: "Checks",
      mergeReviewsLabel: "Reviews",
      mergeChecksSuccess: "Checks passed",
      mergeChecksFailure: "Checks failed",
      mergeChecksPending: "Checks pending",
      mergeChecksNone: "No checks",
      mergeChecksUnknown: "Checks unknown",
      mergeApproved: "Approved",
      mergeChangesRequested: "Changes requested",
      mergeStateClean: "Ready to merge",
      mergeStateDirty: "Has conflicts",
      mergeStateBlocked: "Blocked by branch protection",
      mergeStateBehind: "Behind base branch",
      mergeStateUnstable: "Checks failing",
      mergeStateDraft: "Draft",
      mergeStateUnknown: "Status unknown",
      mergeStateHasHooks: "Mergeable (hooks)",
      mergeNoReviews: "No reviews yet",
      backToList: "Back to list",
      detailTitle: "Details",
      detailError: "Failed to load details",
      detailBodyEmpty: "No description",
      detailCommentsHeading: "Comments",
      detailTimelineHeading: "Timeline",
      detailNoComments: "No comments yet",
      detailNoTimeline: "No timeline events",
      detailCreated: "Created",
      detailUpdated: "Updated",
      detailClosed: "Closed",
      detailAssignees: "Assignees",
      detailMilestone: "Milestone",
      detailLabels: "Labels",
      detailFiles: "files",
      detailChanges: "Changes",
      detailPullDetails: "Pull request details",
      detailReviewDecision: "Merge checks",
      timelineClosed: "closed this",
      timelineReopened: "reopened this",
      timelineLabeled: "added label",
      timelineUnlabeled: "removed label",
      timelineAssigned: "assigned",
      timelineUnassigned: "unassigned",
      timelineReferenced: "referenced commit",
      timelineMerged: "merged this",
      timelineRenamed: "renamed this",
      timelineReviewRequested: "requested a review",
      timelineReviewRequestRemoved: "removed a review request",
      timelineHeadRefForcePushed: "force-pushed the branch",
      timelineCommitted: "committed",
      timelineLocked: "locked the conversation",
      timelineUnlocked: "unlocked the conversation",
      timelineOther: "event",
      filterToggle: "Search / filters",
      searchPlaceholder: "Search title or body…",
      filterAuthorPlaceholder: "Author (username)",
      filterLabelPlaceholder: "Label",
      filterAssigneePlaceholder: "Assignee (username)",
      filterSortLabel: "Sort",
      sortUpdated: "Recently updated",
      sortCreated: "Newest",
      sortComments: "Most commented",
      filterApply: "Apply filters",
      filterClear: "Clear filters",
      filterActiveHint: "Filters applied",
      noResults: "No matching items",
      writeLockedBanner: "Using the shared DSH credential: read-only. To make changes, save your own token under GitHub account.",
      writeRequiresOwnToken: "Save your own token to use write actions",
      errOwnTokenRequired: "Write actions require this plugin's own Personal Access Token; the shared credential is read-only. Save your own token under GitHub account.",
      detailNoPermission: "The token does not have permission to access this resource.",
      detailNotMergeable: "GitHub reports this pull request is not mergeable right now.",
      detailBranchModified: "The branch changed after checks; refresh and try again.",
      detailAlreadyExists: "A related resource already exists (for example an open PR or branch).",
      detailSelfReview: "GitHub does not allow approving or requesting changes on your own pull request.",
      detailTooLarge: "The content or request is too large for GitHub.",
      detailRateLimited: "GitHub API requests are too frequent; try again later.",
      detailValidation: "GitHub validation failed.",
      detailWorkflowDispatch: "This workflow does not support workflow_dispatch, or the ref does not allow manual runs.",
      auditTitle: "Recent write actions",
      auditEmpty: "No write actions yet",
      auditClear: "Clear history",
      rateLimitLabel: "API remaining",
      rateLimitSearch: "Search remaining",
      rateLimitUnavailable: "Rate limit unknown",
      runDetailToggle: "Show or hide run details",
      runDetailLoading: "Loading run details…",
      runDetailError: "Failed to load run details",
      runDetailsHeading: "Run details",
      runJobsHeading: "Jobs",
      runNoJobs: "No jobs available",
      runJobsUnavailable: "Job list is temporarily unavailable",
      runDetailBranch: "Branch",
      runDetailEvent: "Event",
      runDetailActor: "Actor",
      runDetailAttempt: "Attempt",
      runDetailCommit: "Commit",
      runDetailCreated: "Created",
      runDetailUpdated: "Updated",
      runDetailSteps: "Steps",
      runNoSteps: "No steps",
    }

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
.ghp-root .ghp-item-main { display: block; width: 100%; min-width: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; text-decoration: none; cursor: pointer; }
.ghp-root .ghp-item-main:hover { text-decoration: none; }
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
.ghp-action-btn:disabled { opacity: .45; cursor: default; }
.ghp-root a.ghp-action-btn { text-decoration: none; }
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
.ghp-filter-panel { flex: none; display: flex; flex-direction: column; gap: 7px; margin-top: 8px; padding: 9px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.ghp-filter-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.ghp-filter-grid .ghp-input, .ghp-filter-grid .ghp-select { width: 100%; min-width: 0; height: 28px; font-size: 11.5px; }
.ghp-filter-grid .ghp-field-span { grid-column: 1 / -1; }
.ghp-filter-panel .ghp-field-label { font-size: 11px; }
.ghp-filter-toggle { display: inline-flex; align-items: center; gap: 4px; }
.ghp-filter-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-brand-primary); }
.ghp-pr-status { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-top: 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4; }
.ghp-pr-status-muted { opacity: .8; }
.ghp-write-lock { flex: none; margin-top: 9px; padding: 7px 9px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 40%, transparent); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent); color: var(--dsw-alias-label-primary); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }
.ghp-write-lock .ghp-link-btn { padding: 0; font-size: inherit; }
.ghp-detail { display: flex; flex-direction: column; gap: 10px; margin-top: 8px; }
.ghp-detail-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: none; }
.ghp-detail-head { display: flex; flex-direction: column; gap: 5px; }
.ghp-detail-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; }
.ghp-detail-number { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.ghp-detail-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.ghp-detail-meta strong { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ghp-detail-section { padding: 9px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.ghp-detail-section-title { margin: 0 0 6px; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; }
.ghp-detail-body { margin: 0; color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 1.65; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; }
.ghp-detail-body-empty { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.ghp-detail-comment { padding: 8px 0 0; margin-top: 8px; border-top: 1px solid var(--dsw-alias-border-l1); }
.ghp-detail-comment:first-of-type { margin-top: 0; padding-top: 0; border-top: 0; }
.ghp-detail-comment-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4; }
.ghp-detail-comment-head strong { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ghp-detail-comment-body { margin: 4px 0 0; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; }
.ghp-timeline { display: flex; flex-direction: column; gap: 5px; }
.ghp-timeline-item { display: flex; flex-wrap: wrap; align-items: baseline; gap: 3px 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; overflow-wrap: anywhere; }
.ghp-timeline-item strong { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ghp-timeline-time { opacity: .8; white-space: nowrap; }
.ghp-audit-list { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
.ghp-audit-item { display: flex; flex-direction: column; gap: 1px; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); font-size: 11px; line-height: 1.45; overflow-wrap: anywhere; }
.ghp-audit-meta { color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.ghp-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; flex: none; margin-top: 8px; padding-top: 6px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.4; }
.ghp-foot strong { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ghp-skeleton { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
.ghp-skeleton-card { padding: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.ghp-skeleton-line { height: 9px; margin-top: 7px; border-radius: 4px; background: linear-gradient(90deg, var(--dsw-alias-bg-layer-2) 25%, var(--dsw-alias-border-l1) 37%, var(--dsw-alias-bg-layer-2) 63%); background-size: 400% 100%; animation: ghp-shimmer 1.5s ease infinite; }
.ghp-skeleton-line:first-child { margin-top: 0; }
.ghp-skeleton-w70 { width: 70%; }
.ghp-skeleton-w45 { width: 45%; }
.ghp-skeleton-w30 { width: 30%; }
@keyframes ghp-shimmer { 0% { background-position: 100% 0; } 100% { background-position: 0 0; } }
.ghp-detail-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding-top: 2px; }
.ghp-run-chevron { flex: none; margin-left: 2px; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1; }
.ghp-run-detail { display: flex; flex-direction: column; gap: 7px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--dsw-alias-border-l1); }
.ghp-kv-grid { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 3px 8px; align-items: baseline; font-size: 11px; line-height: 1.45; }
.ghp-kv-key { color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.ghp-kv-val { min-width: 0; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.ghp-kv-val code { padding: 0 4px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px; background: var(--dsw-alias-bg-layer-2); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10.5px; }
.ghp-run-jobs { display: flex; flex-direction: column; gap: 6px; }
.ghp-job { padding: 7px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; background: var(--dsw-alias-bg-base); }
.ghp-job-head { display: flex; align-items: flex-start; gap: 6px; min-width: 0; }
.ghp-job-head .ghp-dot { margin-top: 4px; }
.ghp-job-name { flex: 1 1 auto; min-width: 0; color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; }
.ghp-step-list { display: flex; flex-direction: column; gap: 3px; margin-top: 5px; padding-left: 14px; }
.ghp-step { display: flex; align-items: flex-start; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.45; }
.ghp-step .ghp-dot { width: 6px; height: 6px; margin-top: 5px; }
.ghp-step-name { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.ghp-step-status { flex: none; max-width: 45%; overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 10.5px; text-align: right; text-overflow: ellipsis; white-space: nowrap; }
.ghp-run-detail-error { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
@media (prefers-reduced-motion: reduce) { .ghp-spinner, .ghp-pulse, .ghp-skeleton-line { animation: none; } }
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
