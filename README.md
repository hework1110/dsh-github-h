# dsh-github-h · GitHub 工作台

[![CI](https://github.com/hework1110/dsh-github-h/actions/workflows/ci.yml/badge.svg)](https://github.com/hework1110/dsh-github-h/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Version](https://img.shields.io/badge/version-1.2.1-informational)

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）官方右侧栏加一个 **GitHub 工作台**：用 Personal Access Token 连接 GitHub，在一个面板里搜索、查看并操作仓库的 **Issues**、**Pull requests** 和 **Actions** 运行记录。

![GitHub 工作台实际运行截图：Issues 页签](docs/images/panel-issues.png)

*实际运行截图（暗色主题，示例仓库为 `hework1110/dsh-github-h`）：Issues 列表与卡片下方的操作按钮。*

## 功能

- **右侧栏工作台**：在官方右侧栏注册 `GitHub` 页面；输入框工具行的 **GitHub** 按钮和右侧栏引导页的「GitHub 工作台」都可以打开它。
- **Issues / Pull requests / Actions**：状态筛选（打开 / 已关闭 / 全部）、加载更多、刷新、显示作者、时间、评论数、标签、分支、工作流状态等。Actions 运行卡片点击后在面板内展开运行信息、Jobs 与步骤状态；「在 GitHub 打开 ↗」是显式外链，不会再因为点卡片而跳走。
- **搜索、筛选与排序**：按标题 / 正文关键词搜索，按作者、标签、指派人筛选，按最近更新 / 最新创建 / 评论最多排序；结果通过 GitHub Search API 获取。
- **Issue / PR 详情**：点击卡片进入面板内详情，查看正文、标签、指派人、里程碑、时间线与评论；在详情页内评论、编辑、关闭 / 重开，或打开 GitHub。
- **PR 合并就绪检查**：PR 卡片与合并确认框显示 `mergeable` / `mergeable_state`、Checks 和评审概况；有冲突、检查失败、被分支保护阻止或请求修改时会阻止合并按钮并说明原因；合并时携带期望的 head SHA。
- **进阶写操作（v1.2 扩展，写前确认）**：新建 Issue、评论、关闭 / 重新打开、合并 PR（merge commit / squash / rebase）、重跑 / 取消 Actions、重跑失败任务。新增：编辑标题 / 正文 / 标签 / 指派人 / 里程碑，提交 PR 评审（评论 / 批准 / 请求修改），切换草稿 / 就绪，以及手动触发 `workflow_dispatch` 工作流（可带 JSON inputs）。
- **自动同步**：存在排队中 / 运行中的 Actions 运行时每 12 秒静默刷新；页面重新获得焦点时刷新；写操作后本地立即更新，并在稍后静默对账。加载时使用骨架屏。
- **可观测与安全**：显示 GitHub API / Search 剩余额度；常见 GitHub 英文错误会转成中文解释；写操作必须使用本插件保存的 Token，DSH 共享凭据 `github/default` 只读；账户页保留最近写操作记录（本机 localStorage，可清空）。
- **仓库选择**：下拉列出账号可访问的最近更新仓库；也可点 `+` 手动输入 `owner/repo`（支持粘贴 `https://github.com/owner/repo`）。
- **Personal Access Token**：在面板里粘贴、验证并保存；Token 只进入 DSH 本机凭据库，不写入插件配置，不出现在接口响应里，也不在窗口里回显。
- **权限决定能力**：浏览只需要读权限；要使用写操作，Token 需具备对应的写权限（见下方权限表）。插件不会在后台自动执行任何写操作。
- **运行时零依赖**：一个 bundle 包（Host 半 + Client 半 + 两个 locale JSON + 图标）。仓库同时提交源码与构建产物，安装和加载时不需要构建；修改 Client 源码后运行 `npm run build`。
- 中英文界面，样式只使用 DSH 的主题 token。

写操作示例（新建 Issue；评论 / 关闭 / 合并 / 重跑 / 取消都在各自卡片下方的操作按钮里；v1.2 还增加了搜索筛选、详情、评审、草稿切换和工作流触发）：

![新建 Issue 表单的实际运行截图](docs/images/panel-new-issue.png)

![Actions 页签实际运行截图](docs/images/panel-actions.png)

*Actions 页签的实际运行截图：已完成运行下方的「重跑」按钮；排队中 / 运行中的运行会显示「取消运行」。*

## 安装

环境要求：DSH Desktop `0.3.0-rc.3`（desktop profile）已验证；Node.js `>=22.19`（建议 24）；git；npm。其它 DSH 版本、DSH Web 与 macOS / Linux 真机未逐一验证（见「验证状态」）。

### 方式一：一键安装脚本

**Windows（PowerShell 5.1+）**

```powershell
git clone https://github.com/hework1110/dsh-github-h.git
cd dsh-github-h
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

**macOS / Linux（POSIX sh）**

```sh
git clone https://github.com/hework1110/dsh-github-h.git
cd dsh-github-h
sh install.sh
```

脚本会把插件克隆到 `~/.dsh/plugins/dsh-github-h`（Windows 为 `%USERPROFILE%\.dsh\plugins\dsh-github-h`），执行依赖安装（本插件无第三方运行时依赖），然后自动找到 DSH profile：备份其 `package.json`，写入 `dsh-github-h` 的 `link:` 依赖与 `dsh.profile.bundles` 条目，并用 pnpm（找不到时回退为符号链接 / NTFS junction）完成链接。重复运行是幂等的；已有克隆只会快进更新，不会强制覆盖本地改动。

安装完成后**完全退出并重新启动 DSH**，再按[使用](#使用)操作。脚本不会询问、读取、写入或打印 GitHub Token。常用参数与手动安装步骤见 [docs/install.md](docs/install.md)。

### 方式二：在 DSH 插件页安装本地目录

1. 克隆或下载本仓库，得到包含 `package.json` 的 `dsh-github-h` 目录；
2. 打开 DSH 的 **插件** 页 → 添加插件 → 选择该本地目录；
3. 按页面提示启用，必要时重启 DSH。

（如使用 DSH 的 `plugin_manager` 工具，把本地目录传给 `install_bundle` 也可以。）手动安装不需要改任何 DSH 配置文件。

## 使用

1. 点击输入框工具行的 **GitHub** 按钮，或打开右侧栏，在引导页点击 **GitHub 工作台**。
2. 首次使用：粘贴 GitHub Personal Access Token，点击 **连接**。插件会先向 GitHub 的 `GET /user` 验证身份并显示你的 GitHub 账号。
3. 顶部选择仓库（或点 `+` 输入 `owner/repo`），在 **Issues / Pull requests / Actions** 之间切换、加载更多、刷新。用 **搜索 / 筛选** 展开关键词、作者、标签、指派人和排序。
4. 点击 Issue / PR 卡片进入详情：查看正文、评论、时间线和 PR 分支 / 改动统计；在详情页底部操作。PR 合并前先看卡片和确认框中的合并状态、Checks、评审。Actions 运行卡片点击后在面板内展开运行摘要、Jobs 与步骤状态；需要看日志时再点「在 GitHub 打开 ↗」。
5. 进阶操作：Issues 页签 **新建 Issue**；卡片底部 **评论 / 关闭 / 重新打开 / 合并 / 重跑 / 取消运行 / 重跑失败任务**；Actions 页签 **触发工作流**。点击后出现表单或确认框，确认后才会写入 GitHub；成功后有绿色提示并刷新列表。
6. 右上角钥匙按钮打开 **GitHub 账户**：更换 Token、断开连接（只删除本插件保存的 Token；不会撤销 GitHub 上的令牌），以及查看 / 清空 **最近写操作**。

### Token 权限

| 类型 | 创建入口 | 至少需要的权限 |
|---|---|---|
| 经典 Token（Classic） | <https://github.com/settings/tokens/new?scopes=repo> | `repo` 范围（可使用公有 / 私有仓库的 Issues、Pull requests、Actions 读写操作；只读浏览可只申请读取范围） |
| 细粒度 Token（Fine-grained） | <https://github.com/settings/personal-access-tokens/new> | 只读浏览：**Issues / Pull requests / Actions: Read** + **Metadata: Read**；要写：上述三项改为 **Read and write** |

建议给 Token 设置过期时间与用途备注。插件**不会**读取 `.env` 或环境变量里的 `GITHUB_TOKEN`；只通过面板表单接收 Token。

**写操作必须使用本插件自己的 Token**（保存于 `dsh-github-h/token`）。如果当前只检测到 DSH 共享凭据 `github/default`，面板仍可浏览，但写操作按钮会被禁用，并提示先在账户页保存自己的 Token；Host 端也会拒绝写请求。

## 安全与隐私

- **Token 存放位置**：由 Host 通过 `ctx.credentials.modifyRecord()` 写入 DSH 凭据库的记录 `dsh-github-h/token`，不进插件配置、不进源码、不进会话日志。
- **Token 发给谁**：只由 Host 进程作为 `Authorization: Bearer` 发往 `https://api.github.com`。浏览器端只访问 DSH 自身认证的 `/dsh-github-h/api/*` 路由，响应带 `Cache-Control: no-store`，Token 不出现在任何响应里。
- **已有 GitHub 凭据**：若 DSH 凭据库里有其他插件保存的 `github/default`，在未保存本插件 Token 时会**只读**复用它；写操作必须使用本插件自己保存的 Token（`dsh-github-h/token`）。在面板保存自己的 Token 后优先使用自己的。断开只删除 `dsh-github-h/token`，不会修改或删除共享凭据。
- **写操作**：除读取请求外，只会在你主动点击并确认后由 Host 发送写请求：`POST` 创建 Issue、评论、评审、关闭/重新打开、重跑/取消/重跑失败任务、触发工作流，`PATCH` 编辑 Issue/PR 及标签 / 指派人 / 里程碑，`PUT` 合并 PR。草稿切换使用 GitHub GraphQL 的 draft / ready mutation。没有删除仓库、删分支、改仓库设置或强制推送等操作；合并不会绕过 GitHub 分支保护。写请求全部通过 `https://api.github.com` 完成，需要 Token 具备对应写权限。
- **本地操作记录**：每次成功写操作后，账户页会记录时间、账号、仓库与动作描述，保存在本机 `localStorage` 的 `dsh-github-h:audit` 键中，最多 24 条，可一键清空；不包含 Token 或请求体。它只是本机 UI 记录，不是安全审计系统。
- **API 额度显示**：面板底部展示 GitHub API core / search 剩余额度，数据来自 `GET /rate_limit`。
- **排障提示**：不要把 Token 贴进 Issue、聊天或截图。怀疑泄露时立即到 GitHub 设置里撤销旧 Token 并重新生成。

更完整的访问模型与数据边界见 [docs/security-privacy.md](docs/security-privacy.md)；漏洞报告方式见 [SECURITY.md](SECURITY.md)。

## 已知限制

- 写操作覆盖：新建 Issue、评论、编辑标题 / 正文 / 标签 / 指派人 / 里程碑、关闭 / 重新打开、PR 评审、草稿 / 就绪切换、合并 PR、重跑 / 取消 / 重跑失败任务、手动触发 `workflow_dispatch`。不支持创建 PR 或分支、合并队列 / auto-merge、删除评论或仓库、改仓库设置、强制推送、Git 分支操作、行内评审评论和 diff 查看；这些请在 GitHub 上完成。
- 写操作必须使用本插件自己的 Token；DSH 共享凭据只读。合并受 GitHub 分支保护、必需检查和评审规则约束。
- PR 卡片只自动获取当前页前 12 个 PR 的合并状态；其余 PR 在点「合并」时获取，或打开详情时获取。
- Actions 只显示最近运行记录（每页 20 条）；运行卡片可展开 Jobs 与步骤状态，但不含日志正文与产物，日志需点「在 GitHub 打开 ↗」查看。手动触发工作流时输入需填写 JSON 对象，值会按字符串发送。
- 搜索 API 有更低的频率限制（认证用户通常 30 次/分钟）；关键词 / 作者 / 标签 / 指派人筛选或 PR 按评论数排序时使用 Search API，接口会返回相应错误提示。
- Actions 自动刷新只在存在排队中 / 运行中的运行时启动（每 12 秒），其他情况使用手动刷新或窗口重新获得焦点时的刷新。
- 仓库下拉最多列出账号最近更新的 50 个仓库；其它仓库用 `+` 手动输入 `owner/repo`。
- 插件依赖 DSH Web 的同源认证页面；本机 DSH 页面能正常加载时，插件的 `/dsh-github-h/api/*` 路由使用同一认证。不是匿名可访问的接口。
- 会话日志与系统提示不会加入插件内容。
- 其它 DSH 版本尚未逐一验证；英文界面由 jsdom UI 测试覆盖；浅色主题与 320px 窄侧栏用真实 Workbench 做过静态渲染冒烟，尚未做 DSH 完整壳的像素级视觉回归。
- 包元数据已为 npm 发布做好准备（去掉 `private`、配置 `publishConfig` 与 `.github/workflows/publish.yml`），但仓库尚未配置 `NPM_TOKEN`，所以目前仍通过本仓库源码 / 安装脚本 / 本地目录分发；配置 token 后，手动运行 Publish workflow（或手动发布 GitHub Release）会执行 npm publish。由 `release.yml` 自动创建的 Release 使用 `GITHUB_TOKEN`，可能需要到 Actions 里手动运行一次 Publish。

## 验证状态

- 实际运行（v1.1）：在 DSH `0.3.0-rc.3` desktop profile 中安装并验证了账号连接、仓库选择、Issues / Pull requests / Actions 的真实 GitHub 数据、Token 保存 / 断开 / 重新连接、凭据回退与空状态；通过面板验证了新建 Issue、评论、关闭 / 重新打开，以及 Actions 重跑。
- v1.2：真实 GitHub 仓库验证了 [PR #2](https://github.com/hework1110/dsh-github-h/pull/2) 的合并就绪状态、草稿 / 就绪切换、评论评审与携带 head SHA 的 squash 合并，并验证了 `Publish` 工作流手动触发与取消（运行 [50209780408](https://github.com/hework1110/dsh-github-h/actions/runs/50209780408) → `cancelled`）。自动化包含 Host 契约测试（5 组：鉴权、数据映射、错误处理、写操作、扩展操作）、jsdom UI 交互测试（5 项）、Unix / PowerShell 安装器测试；v1.2 本轮没有在 DSH 宿主窗口内重新逐项点击新界面，详见 [docs/verification.md](docs/verification.md)。
- v1.2.1：Actions 运行卡片改为面板内展开运行详情（Jobs / 步骤），外链改为显式「在 GitHub 打开 ↗」；真实 CI 运行 `50210022299` 的 `getRunDetail` 返回 4 个 Jobs 与完整步骤，单元测试与 jsdom UI 测试覆盖展开 / 收起和外链。
- 安装脚本的测试使用隔离的临时目录与合成 DSH profile，不读写真实 `~/.dsh` 与真实凭据。**没有**在全新机器上做过真实安装；macOS / Linux 真机与 DSH Web profile 未验证。

## 开发与测试

```sh
npm run build                 # 从 src/client/*.js 重新生成 client.js（仅修改 Client 源码后需要）
npm run check                 # 构建产物一致性 + node --check index.js github.js client.js
npm test                      # 核心契约测试（需要 bash；Windows 可用 Git Bash）
npm run test:ui               # jsdom UI 交互测试（需要先 npm install 开发依赖）
bash tests/install-sh.test.sh # Unix 安装器隔离测试（内部用临时 HOME 与本地 git 夹具）
powershell -NoProfile -ExecutionPolicy Bypass -File tests/install-ps1.test.ps1  # Windows 安装器隔离测试
```

- 结构：`index.js`（Host 路由）、`github.js`（GitHub REST / GraphQL 客户端、凭据、数据映射）、`src/client/*.js`（右侧栏 UI、词典、样式、Workbench 的源码分片）、`client.js`（由 `npm run build` 生成的提交产物）、`scripts/build-client.mjs`（零依赖构建脚本）、`tests/`（契约与 UI 测试）、`cordis.patch.yml`、`locale/`、`icon.svg`。
- 修改后把插件装进自己的 profile 预览；发布流程与版本约定见 [docs/development.md](docs/development.md)。
- CI：`.github/workflows/ci.yml`（语法 / 构建一致性、核心测试、jsdom UI 测试、Linux / Windows 安装器检查）；`.github/workflows/release.yml`（tag 校验并创建 GitHub Release）；`.github/workflows/publish.yml`（配置 `NPM_TOKEN` 后发布 npm）；安全扫描见 `.github/workflows/security.yml`。

## 文档

| 文档 | 内容 |
|---|---|
| [docs/install.md](docs/install.md) | 安装详解、参数、手动安装、卸载、首次验证 |
| [docs/troubleshooting.md](docs/troubleshooting.md) | 常见问题与排查 |
| [docs/security-privacy.md](docs/security-privacy.md) | 访问模型、凭据边界、数据处理 |
| [docs/development.md](docs/development.md) | 架构、本地开发、测试、发布约定 |
| [docs/verification.md](docs/verification.md) | v1.2 真实操作、自动化与兼容性验证记录 |
| [CHANGELOG.md](CHANGELOG.md) | 版本变更记录 |
| [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) | 贡献指南与安全政策 |

## License

[MIT](LICENSE) © 2026 hework1110
