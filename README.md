# dsh-github-h · GitHub 工作台

[![CI](https://github.com/hework1110/dsh-github-h/actions/workflows/ci.yml/badge.svg)](https://github.com/hework1110/dsh-github-h/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Version](https://img.shields.io/badge/version-1.1.0-informational)

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）官方右侧栏加一个 **GitHub 工作台**：用 Personal Access Token 连接 GitHub，在一个面板里查看并操作仓库的 **Issues**、**Pull requests** 和 **Actions** 运行记录。

![GitHub 工作台实际运行截图：Issues 页签](docs/images/panel-issues.png)

*实际运行截图（暗色主题，示例仓库为 `hework1110/dsh-github-h`）：Issues 列表与卡片下方的操作按钮。*

## 功能

- **右侧栏工作台**：在官方右侧栏注册 `GitHub` 页面；输入框工具行的 **GitHub** 按钮和右侧栏引导页的「GitHub 工作台」都可以打开它。
- **Issues / Pull requests / Actions**：状态筛选（打开 / 已关闭 / 全部）、加载更多、刷新、点击条目在 GitHub 打开、显示作者、时间、评论数、标签、分支、工作流状态等。
- **进阶操作（v1.1 新增，写前确认）**：新建 Issue；在 Issue / Pull request 上评论；关闭或重新打开 Issue / PR；合并 PR（可选 merge commit / squash / rebase）；重跑或取消 Actions 运行。写操作只会在你点击按钮并在面板中确认后发出。
- **仓库选择**：下拉列出账号可访问的最近更新仓库；也可点 `+` 手动输入 `owner/repo`（支持粘贴 `https://github.com/owner/repo`）。
- **Personal Access Token**：在面板里粘贴、验证并保存；Token 只进入 DSH 本机凭据库，不写入插件配置，不出现在接口响应里，也不在窗口里回显。
- **权限决定能力**：浏览只需要读权限；要使用写操作，Token 需具备对应的写权限（见下方权限表）。插件不会在后台自动执行任何写操作。
- **零运行时依赖、无需构建**：一个 bundle 包（Host 半 + Client 半 + 两个 locale JSON + 图标）。
- 中英文界面，样式只使用 DSH 的主题 token。

写操作示例（新建 Issue；评论 / 关闭 / 合并 / 重跑 / 取消都在各自卡片下方的操作按钮里）：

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
3. 顶部选择仓库（或点 `+` 输入 `owner/repo`），在 **Issues / Pull requests / Actions** 之间切换、筛选、加载更多、刷新。
4. 进阶操作：Issues 页签点击 **新建 Issue**；每个 Issue / PR 卡片底部的 **评论 / 关闭 / 重新打开 / 合并**；Actions 卡片的 **重跑 / 取消运行**。点击后会在列表上方出现表单或确认框，确认后才会向 GitHub 写入；成功后有绿色提示并自动刷新列表。
5. 右上角钥匙按钮打开 **GitHub 账户**：更换 Token、断开连接（只删除本插件保存的 Token；不会撤销 GitHub 上的令牌）。

### Token 权限

| 类型 | 创建入口 | 至少需要的权限 |
|---|---|---|
| 经典 Token（Classic） | <https://github.com/settings/tokens/new?scopes=repo> | `repo` 范围（可使用公有 / 私有仓库的 Issues、Pull requests、Actions 读写操作；只读浏览可只申请读取范围） |
| 细粒度 Token（Fine-grained） | <https://github.com/settings/personal-access-tokens/new> | 只读浏览：**Issues / Pull requests / Actions: Read** + **Metadata: Read**；要写：上述三项改为 **Read and write** |

建议给 Token 设置过期时间与用途备注。插件**不会**读取 `.env` 或环境变量里的 `GITHUB_TOKEN`；只通过面板表单接收 Token。

## 安全与隐私

- **Token 存放位置**：由 Host 通过 `ctx.credentials.modifyRecord()` 写入 DSH 凭据库的记录 `dsh-github-h/token`，不进插件配置、不进源码、不进会话日志。
- **Token 发给谁**：只由 Host 进程作为 `Authorization: Bearer` 发往 `https://api.github.com`。浏览器端只访问 DSH 自身认证的 `/dsh-github-h/api/*` 路由，响应带 `Cache-Control: no-store`，Token 不出现在任何响应里。
- **已有 GitHub 凭据**：若 DSH 凭据库里有其他插件保存的 `github/default`，在未保存本插件 Token 时会复用它（包括在确认后用于写操作，以该凭据对应账号身份执行）；在面板保存自己的 Token 后优先使用自己的。断开只删除 `dsh-github-h/token`，不会修改或删除共享凭据。
- **写操作**：除 `GET` 请求外，只会在你主动点击并确认后由 Host 发送写请求：`POST` 创建 Issue、评论与重跑/取消 Actions，`PATCH` 关闭/重新打开 Issue/PR，`PUT` 合并 PR。没有删除仓库、删分支、改仓库设置或强制推送等操作。写操作全部通过 `https://api.github.com` 完成，且需要你的 Token 本身具备写权限。
- **排障提示**：不要把 Token 贴进 Issue、聊天或截图。怀疑泄露时立即到 GitHub 设置里撤销旧 Token 并重新生成。

更完整的访问模型与数据边界见 [docs/security-privacy.md](docs/security-privacy.md)；漏洞报告方式见 [SECURITY.md](SECURITY.md)。

## 已知限制

- 写操作限于：新建 Issue、评论、关闭 / 重新打开 Issue 或 PR、合并 PR、重跑 / 取消 Actions 运行。不支持编辑已有 Issue/PR 正文、修改标签 / 指派人、创建 PR 或分支、删除仓库 / 分支等。
- Actions 只显示最近运行记录（每页 20 条），不含日志正文与产物；点击后在 GitHub 查看。
- 仓库下拉最多列出账号最近更新的 50 个仓库；其它仓库用 `+` 手动输入 `owner/repo`。
- 插件依赖 DSH Web 的同源认证页面；本机 DSH 页面能正常加载时，插件的 `/dsh-github-h/api/*` 路由使用同一认证。不是匿名可访问的接口。
- 会话日志与系统提示不会加入插件内容。
- 其它 DSH 版本、英文界面实际渲染与浅色主题尚未逐一验证。
- 本版本未发布到 npm（`private: true`）；通过本仓库源码 / 安装脚本 / 本地目录分发。

## 验证状态

- 实际运行：在 DSH `0.3.0-rc.3` desktop profile 中安装并验证了账号连接、仓库选择、Issues / Pull requests / Actions 的真实 GitHub 数据、Token 保存 / 断开 / 重新连接、凭据回退与空状态。
- 写操作（v1.1）：在真实仓库里通过面板验证了新建 Issue、评论、关闭 / 重新打开，以及在 Actions 页签对最新 CI 运行发起「重跑」（GitHub 产生第 2 次 attempt 并成功）。合并 PR 与取消 Actions 由离线契约测试和界面模拟测试覆盖，尚未在真实 PR / 运行上执行。
- 自动化：`npm run check`、`npm test`（鉴权、面板数据、错误处理、写操作四组离线契约测试）、Unix 安装脚本冒烟测试、PowerShell 安装器隔离测试；GitHub Actions 会在 push / PR 时运行它们。
- 安装脚本的测试使用隔离的临时目录与合成 DSH profile，不读写真实 `~/.dsh` 与真实凭据。**没有**在全新机器上做过真实安装；macOS / Linux 真机与 DSH Web profile 未验证。

## 开发与测试

```sh
npm run check                 # node --check index.js github.js client.js
npm test                      # 核心契约测试（需要 bash；Windows 可用 Git Bash）
bash tests/install-sh.test.sh # Unix 安装器隔离测试（内部用临时 HOME 与本地 git 夹具）
powershell -NoProfile -ExecutionPolicy Bypass -File tests/install-ps1.test.ps1  # Windows 安装器隔离测试
```

- 结构：`index.js`（Host 路由）、`github.js`（GitHub REST 客户端、凭据、数据映射）、`client.js`（右侧栏 UI 与快捷入口）、`cordis.patch.yml`、`locale/`、`icon.svg`。
- 修改后把插件装进自己的 profile 预览；发布流程与版本约定见 [docs/development.md](docs/development.md)。
- CI：`.github/workflows/ci.yml`（语法、核心测试、Linux / Windows 安装器检查）；安全扫描见 `.github/workflows/security.yml`。

## 文档

| 文档 | 内容 |
|---|---|
| [docs/install.md](docs/install.md) | 安装详解、参数、手动安装、卸载、首次验证 |
| [docs/troubleshooting.md](docs/troubleshooting.md) | 常见问题与排查 |
| [docs/security-privacy.md](docs/security-privacy.md) | 访问模型、凭据边界、数据处理 |
| [docs/development.md](docs/development.md) | 架构、本地开发、测试、发布约定 |
| [CHANGELOG.md](CHANGELOG.md) | 版本变更记录 |
| [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) | 贡献指南与安全政策 |

## License

[MIT](LICENSE) © 2026 hework1110
