# Changelog

本项目遵循 [Semantic Versioning](https://semver.org/)。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [1.2.1] - 2026-12-18

### 新增

- **Actions 运行详情在面板内展开**：点击运行卡片展开运行摘要（分支、触发事件、触发者、提交、尝试次数、创建 / 更新时间）以及 Jobs 与步骤状态；再次点击收起。
- 运行卡片不再点击即跳转 GitHub；每张卡片操作区始终有明确的「在 GitHub 打开 ↗」外链，需主动点击才打开 GitHub（日志与产物仍在 GitHub 查看）。
- Host 新增只读接口 `GET /dsh-github-h/api/run-detail`（`getRunDetail`），读取单个运行与 `jobs?filter=latest`；Jobs 接口失败时仍展示运行信息并标记 `jobsUnavailable`。

### 修复

- 避免误点 Actions 运行卡片后跳转 GitHub 并遇到浏览器会话 2FA 重定向页面；展开详情、重跑 / 取消运行等操作均留在面板内。

### 测试

- `tests/extended-operations.test.sh` 增至 12 项，新增运行详情 / Jobs / 步骤映射与 Jobs 不可用降级测试。
- `tests/client-ui.test.mjs` 增加断言：运行卡片不是外链、点击展开显示 Jobs 与步骤、显式外链属性正确、可收起。

## [1.2.0] - 2026-12-18

### 新增

- **搜索、筛选与排序**： Issues / PR 支持标题/正文关键词、作者、标签、指派人筛选，以及最近更新 / 最新创建 / 评论最多排序（使用 GitHub Search API）。
- **Issue / PR 详情**：面板内查看正文、标签、指派人、里程碑、时间线、评论列表与 PR 分支/改动统计。
- **PR 合并就绪检查**：Host 聚合 PR 的 `mergeable` / `mergeable_state`、check-runs 与最新评审；卡片与合并确认框展示状态，有冲突 / 检查失败 / 分支保护阻止 / 请求修改 / 草稿时禁用合并；合并请求携带 head SHA。
- **扩展写操作**：编辑 Issue/PR 标题与正文、标签 / 指派人 / 里程碑；PR 评审（评论 / 批准 / 请求修改）；PR 草稿与就绪切换（GraphQL）；重跑失败任务；手动触发 `workflow_dispatch` 工作流并支持 JSON inputs。
- **自动同步与对账**：活动 Actions 运行每 12 秒静默刷新；窗口重新获得焦点时刷新；写操作本地即时更新，稍后静默 reconcile。
- **可观测性**：底部显示 API core / search 剩余额度；常见 GitHub 英文错误转成中文解释；列表加载使用骨架屏。
- **本地写操作记录**：账户页展示最近写操作（localStorage 最多 24 条，可清空）。
- Host 新增路由：`/rate-limit`、`/pulls/status`、`/pulls/statuses`、`/detail`、`/workflows`、`/issues/update`、`/pulls/review`、`/pulls/draft`、`/workflows/dispatch`、`/runs/rerun-failed`。

### 安全

- **写操作凭据隔离**：写操作必须使用本插件自己保存的 `dsh-github-h/token`；DSH 共享凭据 `github/default` 仅用于读取，写请求会被 Host 以 `write-requires-own-token`（403）拒绝；UI 在共享凭据下显示提示并禁用写按钮。
- 新增本地接口不接受未带自定义请求头的写请求（沿用原有防护）；没有新增删除 / 分支 / 仓库设置类写操作。

### 变更

- 客户端源码拆分为 `src/client/*.js` 分片，由零依赖 `scripts/build-client.mjs` 生成提交的 `client.js`；`npm run build` / `npm run check` 校验产物一致性。
- README、Token 权限、安全隐私、安装、排障与开发文档同步更新；包描述与插件元数据更新为 v1.2 能力。
- 包元数据为 npm 发布做准备：移除 `private: true`、增加 `publishConfig`、新增 `.github/workflows/publish.yml` 与 `.github/workflows/release.yml`；当前仍需要仓库 Secret `NPM_TOKEN` 才会实际发布 npm。

### 测试

- 新增 `tests/extended-operations.test.sh`（11 项）：凭据隔离、Search 过滤、详情、编辑、评审、草稿切换、工作流列表 / 触发、重跑失败任务、合并状态、额度查询。
- 新增 `tests/client-ui.test.mjs`（5 项，jsdom + React）：列表与操作、PR 合并阻断、详情与编辑、搜索筛选、创建 / 评论 / 关闭与审计、评审 / 草稿 / 合并 / 触发 / 重跑失败、共享凭据锁定、英文界面与焦点刷新。
- CI 在 Node 22.19 / 24 矩阵上运行构建校验、核心测试与 UI 测试。

## [1.1.0] - 2026-12-17

### 新增（从只读升级为可选择写入）

- **新建 Issue**：Issues 页签的「新建 Issue」按钮，填写标题与可选正文，确认后创建。
- **评论**：Issue / Pull request 卡片上的「评论」按钮，内联编辑并发表评论。
- **关闭 / 重新打开**：Issue / Pull request 卡片上的状态操作，带确认。
- **合并 Pull request**：打开中的非草稿 PR 可合并，可选 merge commit / squash / rebase 并确认。
- **Actions 进阶操作**：已完成运行可以「重跑」，排队中 / 运行中的运行可以「取消运行」，均带确认。
- 所有写操作仅在用户点击并在面板中确认后发出；成功后显示提示并自动刷新列表；失败时在表单内显示 GitHub 错误详情（如权限不足、合并冲突、分支保护）。
- Host 新增写接口：`POST /dsh-github-h/api/issues/create`、`/issues/comment`、`/issues/state`、`/pulls/merge`、`/runs/rerun`、`/runs/cancel`；新增错误码 `conflict`（GitHub 405/409）。
- 新增离线写操作契约测试 `tests/write-operations.test.sh`（10 项），并纳入 `npm test` / CI。

### 变更

- 文档、插件描述与 Token 权限表更新：只读浏览需要读权限；写操作需要对应写权限（细粒度 Token 的 Issues / Pull requests / Actions 需 Read and write）。
- 写操作可能以 DSH 共享凭据 `github/default` 的账号身份执行（若未保存本插件 Token）；建议在面板保存自己的 Token。
- GitHub 仓库描述与 README 截图更新为写操作版说明，去掉旧的「（只读）」字样。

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

[1.2.1]: https://github.com/hework1110/dsh-github-h/releases/tag/v1.2.1
[1.2.0]: https://github.com/hework1110/dsh-github-h/releases/tag/v1.2.0
[1.1.0]: https://github.com/hework1110/dsh-github-h/releases/tag/v1.1.0
[1.0.1]: https://github.com/hework1110/dsh-github-h/releases/tag/v1.0.1
[1.0.0]: https://github.com/hework1110/dsh-github-h/releases/tag/v1.0.0
