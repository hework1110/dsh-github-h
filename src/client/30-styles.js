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
