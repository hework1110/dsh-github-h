# 安全与隐私说明

`dsh-github-h` 的目标是：**Token 只留在本机 Host，浏览器只接触归一化后的数据，对 GitHub 的写操作只在用户主动确认后发生，并且只使用本插件自己的 Token（共享凭据只读）。**

## 访问模型

| 部分 | 行为 |
|---|---|
| 浏览器 → DSH Host | 只调用同源的 `/dsh-github-h/api/*`，走 DSH Web 的默认 peer 认证（不是匿名路由） |
| DSH Host → GitHub（读取） | 仅 `https://api.github.com`：`GET /user`、`GET /user/repos`、`GET /repos/{owner}/{repo}`、`GET .../issues`（含 Search API `/search/issues`）、`GET .../pulls`、`GET .../pulls/{n}`、`GET .../pulls/{n}/reviews`、`GET .../commits/{sha}/check-runs`、`GET .../issues/{n}`、`GET .../issues/{n}/comments`、`GET .../issues/{n}/timeline`、`GET .../actions/runs`、`GET .../actions/workflows`、`GET /rate_limit` |
| DSH Host → GitHub（写入） | 只在用户点击并在面板内确认后：`POST .../issues`（新建）、`POST .../issues/{n}/comments`（评论）、`PATCH .../issues/{n}`（关闭/重开、编辑 Issue、标签 / 指派人 / 里程碑）、`PATCH .../pulls/{n}`（编辑 PR 标题 / 正文）、`POST .../pulls/{n}/reviews`（评审）、`PUT .../pulls/{n}/merge`（合并，可带期望 head SHA）、`POST .../actions/runs/{id}/rerun`、`.../rerun-failed-jobs`、`.../cancel`、`POST .../actions/workflows/{id}/dispatches`（手动触发）；草稿 / 就绪切换使用 `POST https://api.github.com/graphql` 的 draft / ready mutation |
| 不提供的写操作 | 不删除 Issue / 评论 / 仓库 / 分支、不改仓库设置、不强制推送、不创建 PR / 分支、不提交 Git、不做行内评审评论、不合并队列 / auto-merge |
| 会话日志 / 系统提示 | 不写入任何模型可见内容 |

本地接口（读取为 `GET`；写入与连接管理使用 `POST`）：

- `GET /dsh-github-h/api/status` — 当前账号、Token 来源（自有 / 已有共享）
- `GET /dsh-github-h/api/rate-limit` — GitHub API core / search 剩余额度
- `POST /dsh-github-h/api/token` — 验证 PAT 并保存；请求要求 JSON 体与自定义头 `x-dsh-github-h: 1`
- `POST /dsh-github-h/api/disconnect` — 只删除本插件自己保存的 Token 记录
- `GET /dsh-github-h/api/repos`、`/repo`、`/issues`、`/pulls`、`/runs` — 归一化后的仓库数据；`/issues` 与 `/pulls` 支持 `query`、`author`、`label`、`assignee`、`sort` 参数
- `GET /dsh-github-h/api/detail`、`/pulls/status`、`/pulls/statuses`、`/workflows` — 详情、合并就绪状态与工作流列表
- `POST /dsh-github-h/api/issues/create`、`/issues/comment`、`/issues/state`、`/issues/update`、`/pulls/merge`、`/pulls/review`、`/pulls/draft`、`/runs/rerun`、`/runs/rerun-failed`、`/runs/cancel`、`/workflows/dispatch` — 写操作；请求要求 JSON 体与自定义头 `x-dsh-github-h: 1`

响应带 `Cache-Control: no-store`，写死的错误文案 + 稳定错误码；GitHub 返回的原始错误 `detail` 仅在有帮助时透传，不包含请求头或 Token。

## 凭据边界

- **自己的 Token**：面板表单输入后，由 Host 调用 DSH 的 `ctx.credentials.modifyRecord('dsh-github-h/token', ...)` 写入本机凭据库，记录类型为 `grant`，包含 `token`、`login`、`scopes`、`savedAt`。不在插件配置、源码、profile 的 `package.json` 或接口响应里。
- **共享凭据回退（只读）**：如果 DSH 凭据库里已有 `github/default` 且其中含 Token，插件在未保存自己的 Token 时会复用它进行读取。写操作不会使用共享凭据：Host 端 `requireWriteToken()` 只接受 `dsh-github-h/token`，并对共享凭据返回 `write-requires-own-token`（403）；界面在共享凭据下会显示提示并禁用写按钮。保存自己的 Token 后优先使用自己的；点「断开连接」只删除 `dsh-github-h/token`，不会修改或删除 `github/default`。
- **撤销**：断开连接不会到 GitHub 撤销令牌；需要时请到 GitHub 设置里手动撤销。
- **环境变量 / `.env`**：插件不读取 `GITHUB_TOKEN` 等环境变量，也不读取 `.env` 文件。安装脚本同样不处理 Token。

## 数据处理

- 读取时插件只向 GitHub 请求展示所需的数据（仓库元信息、Issue / PR 列表与详情、评论、时间线、合并状态 / checks / reviews、Actions 运行列表与工作流列表）。不获取 Actions 日志正文，不下载源码，不扫描文件。页面打开详情或检查合并状态时会额外请求对应 PR 的详情、check-runs 与评审；PR 列表前 12 个 PR 会预取合并状态。
- 写操作只发送你在面板输入的内容（Issue / PR 标题与正文、评论与评审正文、标签 / 指派人 / 里程碑、工作流 inputs 等）或确认的操作参数；`workflow_dispatch` 的 inputs 需要是 JSON 对象，值按字符串发送。没有后台自动写操作，也不读取本机文件后上传。
- 浏览器端收到的字段由 `github.js` 归一化：标题/描述截断长度上限，时间、数字做类型收敛，只保留页面渲染所需字段；不含任何 Token、请求头或游标。
- 本地页面偏好（上次选中的仓库）保存在浏览器 `localStorage` 的 `dsh-github-h:last-repo`，不会同步到 GitHub 或会话日志。
- 本地写操作记录保存在浏览器 `localStorage` 的 `dsh-github-h:audit`（最多 24 条，含时间、账号、仓库、动作描述），可在账户页清空；不包含 Token、请求体或响应。
- 插件不会在控制台打印 Token；安装脚本不会打印 Token；测试只使用占位 Token 与 mock `fetch`，不访问真实 GitHub。

## 仓库与发布边界

- 公开仓库只包含插件源码、文档、安装脚本、测试与真实界面截图；不包含 `.env`、Token、真实凭据库或带个人路径的文件。`.gitignore` 忽略了 `.env`、常见密钥/证书文件、`.dsh/`、`token*.txt` 等。
- 提交作者邮箱使用 GitHub noreply 地址。
- GitHub 安全扫描（gitleaks）在 `.github/workflows/security.yml` 中每周及 push / PR 时运行；测试在离线 mock 上运行。

## 发现漏洞或泄露

请不要在公开 Issue 里贴 Token 或细节。按 [SECURITY.md](../SECURITY.md) 的方式私下报告。若怀疑 Token 泄露：先到 GitHub 设置撤销该 Token，再重新生成并连接；删除文件不能替代撤销。
