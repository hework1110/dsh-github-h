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
