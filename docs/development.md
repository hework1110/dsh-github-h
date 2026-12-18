# 开发与测试指南

## 结构

| 文件 / 目录 | 作用 |
|---|---|
| `index.js` | Host 入口：注册 `/dsh-github-h/api/*` 路由、调用 DSH webServer 的默认认证 |
| `github.js` | GitHub REST / GraphQL 客户端、错误归一化、凭据读写、数据映射与合并状态聚合（无 DSH UI 依赖，便于单测） |
| `client.js` | Client 半构建产物：`window.__ModuleLoader__.load` 模块；由 `src/client/*.js` 生成并提交 |
| `src/client/*.js` | Client 源码分片：`00-head`、`10-locales`、`20-shared`、`30-styles`、`40-components`、`50-workbench`、`60-plugin` |
| `scripts/build-client.mjs` | 零依赖构建脚本：拼接分片生成 `client.js`；`--check` 用于 CI 校验产物是否最新 |
| `cordis.patch.yml` | bundle patch：插入 `dsh-github-h` Host 行 |
| `package.json` | 插件清单：`dsh.bundle.patch`、`dsh.client`、`build` / `check` / `test` / `test:ui` 脚本 |
| `locale/*.json`、`icon.svg` | 插件管理器展示 metadata（en / zh）与图标 |
| `install.sh`、`install.ps1` | macOS/Linux 与 Windows 一键安装器 |
| `tests/` | 离线契约测试、jsdom UI 交互测试与安装器测试 |
| `.github/workflows/` | CI、发布校验 / GitHub Release、npm 发布与安全扫描 |

### Host 路由与数据

- `github.js` 导出的 `createGitHubPanelService(ctx)` 只依赖 `ctx.credentials`；`fetch` 为全局实现，测试可以直接用 `globalThis.fetch` stub。
- 成功响应统一 `{ ok: true, ... }`；失败响应 `{ ok: false, error: { code, message, detail? } }`，并映射到合适的 HTTP 状态码。错误码稳定，便于客户端本地化。
- `listIssues` 会自动跳过只含 PR 的 GitHub issues 页（GitHub 的 `/issues` 会混入 PR）；返回的 `page` 是最后消费到的页码，客户端加载更多时从 `page + 1` 继续。
- 搜索 / 筛选：`listIssues` / `listPulls` 在有关键词、作者、标签、指派人（或 PR 按 `comments` 排序）时使用 GitHub Search API；普通列表使用 REST 的 `state` / `sort` / `direction` / `page`。
- 凭据读顺序：`dsh-github-h/token` → 只读回退 `github/default`；`connect` 只写前者；`disconnect` 只删前者。**写操作只允许前者**：`requireWriteToken()` 遇到共享凭据会返回 `write-requires-own-token`（403），不会向 GitHub 发请求。
- 写操作：`createIssue`、`addComment`、`setIssueState`、`mergePull`、`rerunRun`、`cancelRun`、`rerunFailedRun`、`updateItem`、`submitReview`、`setPullDraft`、`dispatchWorkflow`（均由 `index.js` 的 POST 路由暴露，参数校验失败时不发网络请求）。`toGitHubError` 把 405/409 归为 `conflict`，422 为 `validation`，403 为 `forbidden`。
- 只读扩展：`getIssueDetail`（正文 / 评论 / 时间线 / PR 信息）、`getPullStatus` / `listPullStatuses`（`mergeable`、`mergeable_state`、check-runs、最新评审、`canMerge`）、`listWorkflows`、`getRateLimit`。
- Actions 运行详情：`getRunDetail` 读取单个运行及 `jobs?filter=latest`，映射 Jobs 与步骤状态；Jobs 接口失败时仍返回运行信息并标记 `jobsUnavailable`。
- 合并安全：`getPullStatus` 只有在 PR 打开、非草稿、未合并、`mergeable === true`、状态在 `clean` / `unstable` / `has_hooks` 中、Checks 非 failure、无请求修改时返回 `canMerge: true`；`mergePull` 接受 `sha` 并随 `PUT /pulls/{n}/merge` 发送。
- GraphQL 仅用于 REST 没有的草稿 / 就绪 mutation（`convertPullRequestToDraft` / `markPullRequestReadyForReview`）。

### Client 注册

- `ctx.sidebarRightTabs.register({ id: 'dsh-github-h', kind: 'dsh-github-h', title, guide: [...] })` 注册右侧栏页面类型与引导页入口。
- `ctx.slots.inject('sidebar.right.pane.tab', ...)` 注册体；`ctx.slots.inject('conversation.input.right', ...)` 注册输入框旁的快捷按钮（并用 `ctx.sidebarRight.openTabs` 显示打开状态）。
- 组件通过 `t` prop 使用中英文字典；颜色只用 DSH 的 `--dsw-alias-*` 等主题 token。列表区域独立滚动，头部 / 仓库摘要 / 页签 / 筛选固定。
- Workbench 状态：搜索筛选、详情视图、PR 状态缓存、写操作确认面板、`localStorage` 审计记录（`dsh-github-h:audit`）与 API 额度；有活动 Actions 运行时每 12 秒静默刷新，窗口 focus / visibility 时触发刷新，写操作后本地即时更新并在 15 秒后静默对账。

## 本地开发

1. 直接克隆本仓库；
   先安装开发依赖：`npm install`（仅测试需要，运行时零依赖）；
2. 在 DSH 插件页添加该本地目录（本地安装会链接目录，改完代码重启 DSH 即可看到变化；Client 侧在装有本仓库的环境下由 DSH HMR 热更新）；
3. 或运行安装脚本注册到你的 profile（见 [docs/install.md](install.md)）。

改完先跑：

```sh
npm run build                 # 修改 src/client/*.js 后重新生成 client.js
npm run check
npm test
npm run test:ui
```

`npm test` 需要 bash；Windows 用户可以运行 Git Bash 里的 `bash tests/run-core-tests.sh`。核心测试只使用 Node 内置模块与 mock `fetch`，不联网、不碰真实 DSH 凭据。`npm run test:ui` 使用 jsdom + React 渲染 `client.js` 中的 Workbench，所有请求都由 mock fetch 响应。

## 测试

| 测试 | 覆盖 |
|---|---|
| `tests/auth.test.sh` | Token 缺失 / 格式非法 / 401 / 已保存失效 / 连接成功 / 共享凭据回退（6 项） |
| `tests/panel-data.test.sh` | 账号、仓库、Issue/PR/Actions 字段映射、分页、PR 过滤、标签截断、跳过纯 PR 页（9 项） |
| `tests/error-handling.test.sh` | 429 / 403 限流 / 超时 / 网络错误 / 5xx / 坏负载 / 401 / 404 / 422（15 项） |
| `tests/write-operations.test.sh` | 新建 Issue、评论、关闭/重开、合并 PR、重跑/取消 Actions 的请求方法/路径/请求体、输入校验与写错误码映射（10 项） |
| `tests/extended-operations.test.sh` | 共享凭据写拒绝、Search 过滤、详情、编辑（Issue / PR 双端点）、评审、草稿切换、工作流列表 / 触发、重跑失败任务、合并状态聚合、额度查询、运行详情与 Jobs / 步骤（12 项） |
| `tests/client-ui.test.mjs` | jsdom + React 界面交互：列表操作、合并阻断、详情与编辑、搜索筛选、创建 / 评论 / 关闭与审计、评审 / 草稿 / 合并 / 触发 / 重跑失败、运行卡片展开详情 / 显式外链、共享凭据锁定、英文界面与焦点刷新（5 项） |
| `tests/install-sh.test.sh` | `install.sh` 在临时 HOME 与本地 git 夹具上的全新安装、profile 注册、备份、链接、重复执行幂等、--help 与错误目录处理 |
| `tests/install-ps1.test.ps1` | `install.ps1` 在隔离临时目录的 Windows PowerShell 冒烟：克隆、注册、链接、备份、重复执行幂等 |

`tests/run-core-tests.sh` 是五组 Host 契约测试的总入口，逐个执行并汇总退出码；`npm test` 通过 `tests/run-tests.mjs` 自动寻找可用的 bash（Windows 上会查找 Git Bash）。`npm run test:ui` 单独运行界面交互测试，需要先 `npm install`。

## CI 与发布

- `.github/workflows/ci.yml`：push / PR 到 `main` 运行版本一致性、`npm run check`（构建一致性 + 语法）、核心契约测试、jsdom UI 测试与 Linux / Windows 安装器检查。
- `.github/workflows/release.yml`：tag `v*` 或手动触发时校验 tag / package.json / VERSION / CHANGELOG，缺少 GitHub Release 时自动创建。
- `.github/workflows/publish.yml`：GitHub Release 发布后（或手动触发）在存在 `NPM_TOKEN` Secret 时执行 `npm publish --provenance --access public`；未配置 Secret 时跳过并记录。由 `release.yml` 用 `GITHUB_TOKEN` 自动创建的 Release 不会触发 `release: published`，此时可手动运行 Publish workflow。
- `.github/workflows/security.yml`：gitleaks 密钥扫描（全历史）。
- 发版步骤：更新 `package.json` 的 `version`、`VERSION` 的首行、`CHANGELOG.md`，确认 `npm run check`、`npm test`、`npm run test:ui` 通过，提交后打 `vX.Y.Z` 标签并推送；`release.yml` 会自动创建 Release（如尚未创建）。需要 npm 发布时，在仓库 Secrets 配置 `NPM_TOKEN`。
- 版本：当前 `1.2.1`，SemVer。`package.json` 是版本唯一来源，`VERSION` 为其副本（单行）；`package-lock.json` 需与 `package.json` 同步。
- 提交信息建议使用 Conventional Commits；不要在提交、截图或 Issue 里包含 Token 与个人路径。

## 截图

`docs/images/panel-issues.png`、`docs/images/panel-actions.png` 与 `docs/images/panel-new-issue.png` 是 v1.1 界面（列表操作、Actions 重跑、新建 Issue）的实际运行截图，裁剪到右侧栏；示例仓库为公开的 `hework1110/dsh-github-h`。v1.2 新增的搜索 / 筛选、详情、评审、合并状态与工作流触发由 `npm run test:ui` 的 jsdom 交互测试覆盖，视觉截图尚未更新。更新截图时请裁剪到右侧栏、确认不包含私有仓库、Token 或聊天内容。
