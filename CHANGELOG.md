# Changelog

本项目遵循 [Semantic Versioning](https://semver.org/)。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [1.0.1] - 2026-12-17

### 变更

- 项目、npm 包与 GitHub 仓库更名为 **`dsh-github-h`**（旧仓库 URL 会自动重定向到新地址）。
- 默认安装目录改为 `~/.dsh/plugins/dsh-github-h`，安装脚本环境变量前缀改为 `DSH_GITHUB_H_*`（如 `DSH_GITHUB_H_DIR`、`DSH_GITHUB_H_REPO`、`DSH_GITHUB_H_REF`）。
- Host 路由改为 `/dsh-github-h/api/*`，凭据记录键改为 `dsh-github-h/token`，浏览器 `localStorage` 键改为 `dsh-github-h:last-repo`。
- 由于包名变化，已安装旧版的用户需要重新运行安装脚本或重新安装本地目录；旧版保存的 Token 记录不会被新包自动读取（可在新版面板重新连接，或手动撤销旧 Token）。

## [1.0.0] - 2026-12-17

首个公开版本。

### 新增

- DSH 右侧栏 GitHub 工作台：Issues、Pull requests、Actions 三个只读页签，支持状态筛选、分页、刷新与在 GitHub 打开。
- 仓库选择器：列出账号可访问的最近更新仓库，也支持手动输入 `owner/repo`。
- Personal Access Token 连接表单与账户页：保存到 DSH 本机凭据库 `dsh-github-h/token`（支持只读回退已有的 `github/default`），支持更换与断开。
- 输入框工具行 `GitHub` 快捷按钮、右侧栏引导页入口、中英文界面。
- 一键安装脚本：`install.ps1`（Windows PowerShell 5.1+）与 `install.sh`（macOS / Linux POSIX sh）。
- 文档、真实界面截图、离线契约测试（鉴权 / 数据映射 / 错误处理）、安装器测试与 GitHub Actions CI / 安全扫描。
- `.gitignore` 敏感文件规则、MIT License、SECURITY / CONTRIBUTING 指南。

### 已知限制

- 只读，无写操作；Actions 不显示日志正文；仓库下拉最多 50 个。
- 仅在 DSH 0.3.0-rc.3 desktop profile 上实测；其它 DSH 版本、Web profile、macOS / Linux 真机未逐一验证。
- 未发布到 npm（`private: true`），通过 GitHub 仓库 / 安装脚本 / 本地目录分发。

[1.0.1]: https://github.com/hework1110/dsh-github-h/releases/tag/v1.0.1
[1.0.0]: https://github.com/hework1110/dsh-github-h/releases/tag/v1.0.0
