# v1.2 验证记录

日期：2026-12-18。环境：Windows、Node `24.11.1`、DSH `0.3.0-rc.3`（desktop profile）、公开仓库 `hework1110/dsh-github-h`。

## 真实 GitHub 操作

以下操作通过 `github.js` 的 Host 服务方法执行（面板的写操作调用同一套方法，没有绕过插件代码）：

| 验证项 | 结果 |
|---|---|
| PR 合并就绪聚合 `getPullStatus` | 刚打开时 `mergeable: null, mergeable_state: unknown`；轮询后变为 `mergeable: true, mergeable_state: unstable, checks: pending`；检查完成后 `clean / success`、`canMerge: true` |
| 草稿 / 就绪切换 `setPullDraft` | 转为草稿后 `draft: true, canMerge: false`；重新标记就绪后 `draft: false, canMerge: true` |
| PR 评审 `submitReview` | 以自己的账号提交 `COMMENT` 评审成功，返回 `COMMENTED`（GitHub 不允许批准自己的 PR，批准 / 请求修改路径由单元测试覆盖） |
| PR 合并 `mergePull` | 使用 `squash` 并携带当前 head SHA 合并真实 PR [#2](https://github.com/hework1110/dsh-github-h/pull/2) 成功（合并提交 `85e6bfb`）；临时分支随后删除 |
| 工作流触发 `dispatchWorkflow` | 列出 4 个工作流，手动触发 `Publish`（`458712903`）成功，产生运行 [#50209780408](https://github.com/hework1110/dsh-github-h/actions/runs/50209780408) |
| 取消运行 `cancelRun` | 对上面的新运行请求取消成功，最终状态 `completed / cancelled` |
| API 额度 `getRateLimit` | 返回 `core: 4966 / 5000`、`search: 30 / 30` |

真实 PR #2 还验证了：无评审时 `reviews.total: 0`，检查运行中 `checks.state: pending`，检查完成后为 `success`。

## 自动化测试

- `npm run check`：`scripts/build-client.mjs --check`（源码分片与 `client.js` 一致）与三个入口语法检查通过。
- `npm test`：鉴权、面板数据、错误处理、写操作、扩展操作五组离线契约测试全部通过；扩展操作 12 项包含共享凭据写拒绝、Search 过滤、详情、编辑、评审、草稿切换、工作流触发、重跑失败任务、合并状态、额度查询与运行详情 Jobs / 步骤。
- `npm run test:ui`：jsdom + React 渲染真实 `client.js` 的 Workbench，5 项交互测试全部通过，覆盖：列表操作与 PR 合并阻断、详情与编辑、搜索筛选、创建 / 评论 / 关闭与本地审计、评审 / 草稿 / 合并 / 触发工作流 / 重跑失败任务、运行卡片展开详情与显式外链、共享凭据锁定写按钮、英文界面与 focus 刷新。
- `tests/install-sh.test.sh` 与 `tests/install-ps1.test.ps1`：在隔离临时目录与合成 profile 上通过（不触碰真实 `~/.dsh`）。

## 兼容性视觉冒烟

- 英文界面：由 `npm run test:ui` 的 `English dictionary renders...` 用例覆盖（真实英文词典 + Workbench 渲染）。
- 浅色主题 + 极窄右侧栏：用 headless Edge 加载由真实 `client.js` 渲染的静态 Workbench，在 **320px 宽**、浅色 DSH 风格 token 变量、英文词典和长标题 / 4 个标签的夹具下截图检查：头部、仓库摘要、页签、筛选按钮、卡片标题 / 元信息 / 标签 / 操作行与底部 API 额度均正常换行，没有横向溢出。该检查是静态渲染冒烟，不是 DSH 完整壳的像素级视觉回归。

## 已知边界

- v1.2 的 UI 交互由 jsdom 真实 React 渲染测试覆盖；本轮没有在 DSH 宿主窗口内重新逐项点击 v1.2 新界面（v1.1 的面板写操作曾在 DSH 窗口中实测），建议升级后在 DSH 右侧栏点一次筛选、详情和合并确认。
- 浅色主题用的是 DSH token 语义的浅色取值做渲染冒烟，未覆盖 DSH 所有主题 / 缩放组合。
- npm 发布工作流已就绪，但仓库没有配置 `NPM_TOKEN`，1.2.0 尚未实际发布到 npm。
- 重跑失败任务（`rerun-failed-jobs`）只有离线契约测试覆盖，没有构造真实失败运行来触发；Actions 日志、diff、行内评审评论等仍跳转 GitHub。

## v1.2.1 追加

- 问题：点击 Actions 运行卡片会直接跳转 GitHub；当浏览器会话需要二次验证时，会被 GitHub 重定向到 Two-factor settings 页面，造成“点运行就跳走”的困扰。
- 修改：运行卡片改为按钮，点击在面板内展开运行摘要、Jobs 与步骤状态；`getRunDetail` 增加 `/run-detail` 只读接口；每张运行卡片底部始终有明确的「在 GitHub 打开 ↗」链接，用户主动点击才打开 GitHub（日志仍需在 GitHub 查看）。
- 真实 API 验证：对真实 CI 运行 `50210022299` 调用 `getRunDetail`，返回 4 个 Jobs 与完整步骤；对被取消的 `Publish` 运行 `50209780408` 也返回 1 个 Job（completed / cancelled）和步骤，面板可展开查看。
- 自动化验证：扩展操作测试增至 12 项；jsdom UI 测试断言运行卡片不是外链、点击展开详情显示 Jobs / 步骤、外链存在且指向 `/actions/runs/123`，并可再次点击收起。
