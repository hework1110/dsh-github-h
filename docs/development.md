# 开发与测试指南

## 结构

| 文件 / 目录 | 作用 |
|---|---|
| `index.js` | Host 入口：注册 `/dsh-github-h/api/*` 路由、调用 DSH webServer 的默认认证 |
| `github.js` | GitHub REST 客户端、错误归一化、凭据读写、数据映射（无 DSH UI 依赖，便于单测） |
| `client.js` | Client 半：`window.__ModuleLoader__.load` 模块；右侧栏 tab 类型、工作台 UI、输入框快捷按钮、中英文词典与样式 |
| `cordis.patch.yml` | bundle patch：插入 `dsh-github-h` Host 行 |
| `package.json` | 插件清单：`dsh.bundle.patch`、`dsh.client`、`check` / `test` 脚本 |
| `locale/*.json`、`icon.svg` | 插件管理器展示 metadata（en / zh）与图标 |
| `install.sh`、`install.ps1` | macOS/Linux 与 Windows 一键安装器 |
| `tests/` | 离线契约测试与安装器测试 |
| `.github/workflows/` | CI 与安全扫描 |

### Host 路由与数据

- `github.js` 导出的 `createGitHubPanelService(ctx)` 只依赖 `ctx.credentials`；`fetch` 为全局实现，测试可以直接用 `globalThis.fetch` stub。
- 成功响应统一 `{ ok: true, ... }`；失败响应 `{ ok: false, error: { code, message, detail? } }`，并映射到合适的 HTTP 状态码。错误码稳定，便于客户端本地化。
- `listIssues` 会自动跳过只含 PR 的 GitHub issues 页（GitHub 的 `/issues` 会混入 PR）；返回的 `page` 是最后消费到的页码，客户端加载更多时从 `page + 1` 继续。
- 凭据读顺序：`dsh-github-h/token` → 只读回退 `github/default`；`connect` 只写前者；`disconnect` 只删前者。
- 写操作：`createIssue`、`addComment`、`setIssueState`、`mergePull`、`rerunRun`、`cancelRun`（均由 `index.js` 的 POST 路由暴露，参数校验失败时不发网络请求）。`toGitHubError` 把 405/409 归为 `conflict`，422 为 `validation`，403 为 `forbidden`。

### Client 注册

- `ctx.sidebarRightTabs.register({ id: 'dsh-github-h', kind: 'dsh-github-h', title, guide: [...] })` 注册右侧栏页面类型与引导页入口。
- `ctx.slots.inject('sidebar.right.pane.tab', ...)` 注册体；`ctx.slots.inject('conversation.input.right', ...)` 注册输入框旁的快捷按钮（并用 `ctx.sidebarRight.openTabs` 显示打开状态）。
- 组件通过 `t` prop 使用中英文字典；颜色只用 DSH 的 `--dsw-alias-*` 等主题 token。列表区域独立滚动，头部 / 仓库摘要 / 页签 / 筛选固定。

## 本地开发

1. 直接克隆本仓库；
2. 在 DSH 插件页添加该本地目录（本地安装会链接目录，改完代码重启 DSH 即可看到变化；Client 侧在装有本仓库的环境下由 DSH HMR 热更新）；
3. 或运行安装脚本注册到你的 profile（见 [docs/install.md](install.md)）。

改完先跑：

```sh
npm run check
npm test
```

`npm test` 需要 bash；Windows 用户可以运行 Git Bash 里的 `bash tests/run-core-tests.sh`。核心测试只使用 Node 内置模块与 mock `fetch`，不联网、不碰真实 DSH 凭据。

## 测试

| 测试 | 覆盖 |
|---|---|
| `tests/auth.test.sh` | Token 缺失 / 格式非法 / 401 / 已保存失效 / 连接成功 / 共享凭据回退（6 项） |
| `tests/panel-data.test.sh` | 账号、仓库、Issue/PR/Actions 字段映射、分页、PR 过滤、标签截断、跳过纯 PR 页（9 项） |
| `tests/error-handling.test.sh` | 429 / 403 限流 / 超时 / 网络错误 / 5xx / 坏负载 / 401 / 404 / 422（15 项） |
| `tests/write-operations.test.sh` | 新建 Issue、评论、关闭/重开、合并 PR、重跑/取消 Actions 的请求方法/路径/请求体、输入校验与写错误码映射（10 项） |
| `tests/install-sh.test.sh` | `install.sh` 在临时 HOME 与本地 git 夹具上的全新安装、profile 注册、备份、链接、重复执行幂等、--help 与错误目录处理 |
| `tests/install-ps1.test.ps1` | `install.ps1` 在隔离临时目录的 Windows PowerShell 冒烟：克隆、注册、链接、备份、重复执行幂等 |

`tests/run-core-tests.sh` 是前四组的总入口，逐个执行并汇总退出码；`npm test` 通过 `tests/run-tests.mjs` 自动寻找可用的 bash（Windows 上会查找 Git Bash）。

## CI 与发布

- `.github/workflows/ci.yml`：push / PR 到 `main` 运行核心测试与 Linux / Windows 安装器检查。
- `.github/workflows/security.yml`：gitleaks 密钥扫描（全历史）。
- 发版步骤：更新 `package.json` 的 `version`、`VERSION` 的首行、`CHANGELOG.md`，确认 `npm run check` 与 `npm test` 通过，打 `vX.Y.Z` 标签并推送；如仓库仍为 private，先在 GitHub Settings 确认可见性。
- 版本：当前 `1.1.0`，SemVer。`package.json` 是版本唯一来源，`VERSION` 为其副本（单行）。
- 提交信息建议使用 Conventional Commits；不要在提交、截图或 Issue 里包含 Token 与个人路径。

## 截图

`docs/images/panel-issues.png`、`docs/images/panel-actions.png` 与 `docs/images/panel-new-issue.png` 是 v1.1 的实际运行截图（裁剪到右侧栏）：Issues、Actions 与新建 Issue 表单；示例仓库为公开的 `hework1110/dsh-github-h`。更新截图时请裁剪到右侧栏、确认不包含私有仓库、Token 或聊天内容。
