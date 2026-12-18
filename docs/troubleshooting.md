# 常见问题与排查

## 安装相关

**脚本说找不到 `git` / `node` / `npm`**
安装 Git 与 Node.js 22.19+（建议 24），确保它们在 `PATH` 里，然后重开终端。

**PowerShell 禁止运行脚本**
使用带 `-ExecutionPolicy Bypass` 的完整命令（只影响这一次进程）：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

**脚本说找不到 DSH profile**
先启动一次 DSH Desktop 让它创建 `%USERPROFILE%\.dsh\profiles\desktop\package.json`；或者用 `-ProfileDir` / `DSH_PROFILE_DIR` 指向实际运行的 profile。找不到 profile 时 `install.sh` 会把插件装好并打印手动安装提示。

**插件页里看不到 GitHub 工作台**
确认插件已经启用、安装的是实际运行的 profile，并且已完全退出并重启 DSH。仍不行时检查 DSH 启动日志里有没有 `dsh-github-h` 的加载错误。

**提示安装目录已存在但不是 git 仓库**
换一个 `-InstallDir` / `DSH_GITHUB_H_DIR`，或确认目录可清理后移走再重试。脚本不会自动删除非空目录。

**pnpm 安装失败**
看脚本输出中的 pnpm 报错。可以在 Windows 上删除 `node_modules\dsh-github-h` 后重试；Linux/macOS 可设置 `DSH_GITHUB_H_NO_PNPM=1 sh install.sh` 跳过 pnpm，直接用符号链接回退。

## 连接相关

**粘了 Token 后提示「无效或已过期」**
确认复制的是完整 Token（经典 Token 以 `ghp_` 开头，细粒度 Token 以 `github_pat_` 开头），没有多余空格，且未被撤销/过期。

**连接成功但看不到私有仓库 / 公司仓库**
检查 Token 对该仓库是否有读取权限；细粒度 Token 需要明确选中目标仓库并授予 Issues / Pull requests / Actions 读取权限。组织启用 SAML SSO 时还需要为 Token 授权。只读 Token 可以浏览，但写操作需要下面的写权限。

**之前能连，现在显示凭据已失效**
Token 被撤销或过期了。重新生成一个 Token，在钥匙按钮打开的账户页里粘贴并保存即可。断开自己保存的 Token 后如果 DSH 里还有已有的 `github/default` 凭据，插件会回退使用它；这是预期行为。

**报「速率限制」**
GitHub 对 Personal Access Token 有小时级限额；等一会儿再试。频繁刷新或大量仓库会更快用尽限额。

**Actions 页签显示「当前 Token 没有权限」**
经典 Token 需要 `repo` 范围；细粒度 Token 需要目标仓库的 Actions: Read。要重跑或取消 Actions，还需要 Actions: Read and write。

**写操作提示「没有权限 / 403」**
Token 只有读取权限。经典 Token 需要 `repo` 范围；细粒度 Token 需要目标仓库的 Issues / Pull requests / Actions 的 **Read and write** 权限，并对该仓库有写权限。

**写按钮是灰的 / 提示需要保存自己的 Token**
当前使用的是 DSH 共享凭据 `github/default`，它只能浏览。点右上角钥匙按钮进入账户页，粘贴并保存自己的 Personal Access Token 后即可写操作；Host 端对共享凭据的写请求也会以 `write-requires-own-token` 拒绝。

**PR 卡片显示「被分支保护阻止 / 存在冲突 / 落后于目标分支 / 有检查未通过」**
这是 GitHub 的真实合并状态。合并按钮在就绪检查不通过时禁用；先到 GitHub 解决冲突、等待 / 修复检查、获得所需评审或更新分支。合并时插件会发送当前检查到的 head SHA，如果期间分支被修改，GitHub 会拒绝合并，刷新后重试即可。草稿 PR 需先「标记为就绪」。

**批准 / 请求修改自己的 PR 失败**
GitHub 不允许评审自己的 PR；即使 Token 有权限也会返回校验错误（插件会翻译为中文提示）。请让其他协作者评审。

**合并 PR 失败（conflict / 422）**
常见原因：PR 有冲突、必需的检查未通过、缺少必需评审、分支保护规则不允许。按钮操作不会绕过 GitHub 的分支保护；请按返回的 GitHub 提示在 GitHub 上处理。只能合并处于打开状态、非草稿的 PR；已合并的 PR 不会再显示合并按钮。

**重跑 / 取消 Actions 失败**
确认 Token 有 Actions 写权限（经典 `repo`；细粒度 Actions: Read and write），并且该工作流没有被禁用。取消只适用于排队中或运行中的运行；已完成的运行只能重跑。

**触发工作流失败 / 看不到工作流**
工作流必须包含 `on: workflow_dispatch`；`listWorkflows` 会列出仓库全部工作流，选到未启用手动触发的工作流时 GitHub 会拒绝，插件会提示原因。`inputs` 可留空，否则必须是 JSON 对象（例如 `{"environment":"staging"}`），值按字符串发送；分支 / 标签必须是该工作流存在的 ref。Token 需要 Actions 写权限。

**搜索 / 筛选报速率限制**
关键词、作者、标签、指派人筛选以及 PR 按「评论最多」排序使用 GitHub Search API（认证用户通常 30 次/分钟），额度比普通 REST 低。稍后再试，或清空搜索条件用状态 / 排序刷新；面板底部会显示 core 与 search 剩余额度。

**详情页打不开或没有时间线**
详情需要 Token 对仓库有 Issues / Pull requests 读权限；时间线接口在极少数仓库上可能不可用，插件会显示正文与评论，不影响其他操作。若数据刚在别处修改，点刷新或重新进入详情。

**列表状态有点滞后**
有排队中 / 运行中的 Actions 运行时每 12 秒静默刷新；其他情况可点顶部刷新、切换页签或重新聚焦窗口。写操作会先本地更新，约 15 秒后再静默对账（GitHub 列表接口可能有短暂索引延迟）。

**找不到仓库 / 404**
确认 `owner/repo` 拼写无误、当前账号可见，且 Token 有权限。私有仓库在无权限时会返回 404。

**列表一片空白或空状态**
先看当前筛选是「打开 / 已关闭 / 全部」中的哪一个；新仓库没有 Issue / PR / Actions 运行记录是正常的空状态。也可以点击顶部刷新按钮重试。

## 更新与卸载

- 更新：重新运行安装脚本，或拉取最新源码后重启 DSH。
- 卸载：在账户页断开 Token → 在插件页禁用 / 移除插件 → 删除克隆目录。需要时到 GitHub 设置里撤销 Token。
- 任何问题都**不要**在公开 Issue 里粘贴 Token 或带 Token 的日志。漏洞报告方式见 [SECURITY.md](../SECURITY.md)。
