# 安装指南

本文是 [README](../README.md) 安装部分的详解。目标：让你或别人在一台装有 DSH + Node.js 的电脑上安装 `dsh-github-h`。

## 环境要求

| 项目 | 要求 |
|---|---|
| DSH | Desktop 版，已验证 `0.3.0-rc.3` 的 `desktop` profile；其它版本 / Web profile 未验证 |
| Node.js | `>=22.19`（建议 24；插件使用内置 `fetch` 与 `AbortSignal.timeout`） |
| git | 安装脚本需要 `git` 在 `PATH` 中 |
| npm | 安装脚本会用它执行一次空的依赖安装；没有第三方运行时依赖 |
| 网络 | 能访问 `github.com` 与 `api.github.com` |

## 方式一：一键安装脚本

两个脚本做的事情一致：

1. 把仓库克隆到 `~/.dsh/plugins/dsh-github-h`（Windows：`%USERPROFILE%\.dsh\plugins\dsh-github-h`）；目录已是本仓库克隆时快进更新。
2. 执行 `npm install --omit=dev ...` 与三个入口文件的语法检查；
3. 找到 DSH profile（优先 `desktop` profile）：先备份 `package.json`，再以 `link:` 依赖加入 `dsh-github-h` 并追加到 `dsh.profile.bundles`；然后用 pnpm（或符号链接 / junction 回退）把插件链到 `node_modules/dsh-github-h`，最后校验链接可解析。

**Windows（PowerShell 5.1+）**

```powershell
git clone https://github.com/hework1110/dsh-github-h.git
cd dsh-github-h
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

常用参数：

| 参数 | 默认值 | 说明 |
|---|---|---|
| `-InstallDir` | `%USERPROFILE%\.dsh\plugins\dsh-github-h` | 插件克隆目录 |
| `-ProfileDir` | `%DSH_PROFILE_DIR%`，否则 `%USERPROFILE%\.dsh\profiles\desktop` | DSH profile 目录 |
| `-Ref` | `main` | 分支或标签 |
| `-RepoUrl` | `https://github.com/hework1110/dsh-github-h.git` | 镜像或 fork |
| `-SkipDependencies` | 关 | 跳过 `npm install` |
| `-SkipRegister` | 关 | 只下载插件，不改 profile |

**macOS / Linux（POSIX sh）**

```sh
git clone https://github.com/hework1110/dsh-github-h.git
cd dsh-github-h
sh install.sh
```

可用环境变量：

| 变量 | 默认值 | 说明 |
|---|---|---|
| `DSH_GITHUB_H_DIR` | `$HOME/.dsh/plugins/dsh-github-h` | 插件目录 |
| `DSH_GITHUB_H_REPO` | 本仓库 GitHub 地址 | 仓库 URL 或本地路径 |
| `DSH_GITHUB_H_REF` | `main` | 分支或标签 |
| `DSH_PROFILE_DIR` | 自动检测（优先 `~/.dsh/profiles/desktop`） | DSH profile |
| `DSH_GITHUB_H_NO_PNPM` | 未设置 | 设为 `1` 时强制使用符号链接回退 |

脚本不会读取、写入或打印 GitHub Token。重复执行是幂等的：没有变化时不会重写 profile，也不会新增备份文件；已有克隆不会强制覆盖本地修改。

## 方式二：DSH 插件页安装本地目录

1. 获取仓库源码：`git clone https://github.com/hework1110/dsh-github-h.git <目录>`（或下载 ZIP 并解压）。
2. 打开 DSH 的 **插件** 页 → 添加插件 → 选择包含 `package.json` 的目录（`dsh-github-h`，不是它的上级目录）。
3. 按 DSH 的提示启用；如提示需要重启，请完全退出并重新启动 DSH。

## 首次启动与验证

1. 完全退出并重新启动 DSH。
2. 在会话里点击输入框工具行的 **GitHub** 按钮，或打开右侧栏，在引导页点击 **GitHub 工作台**。
3. 粘贴 GitHub Personal Access Token → **连接**。看到 GitHub 账号名与「已连接」即认证成功。
4. 选择仓库（或 `+` 输入 `owner/repo`），能加载 Issues / Pull requests / Actions 中任一页签数据即安装成功；再检查：搜索 / 筛选面板能打开、Issue 卡片能进入详情、PR 卡片能显示合并状态。

写操作（新建/编辑 Issue 与 PR、评论、标签/指派人/里程碑、评审、草稿/就绪切换、关闭/重开、合并 PR、触发工作流、重跑/取消 Actions）需要使用**本插件保存的** Token，并具备对应写权限；只授予读取权限的 Token 仍可浏览、搜索和看详情。DSH 共享凭据 `github/default` 只读，不能执行写操作。Token 权限与创建入口见 [README 的 Token 权限表](../README.md#token-权限)。

### npm 发布状态

`package.json` 已移除 `private` 并配置 `publishConfig.access = public`，仓库提供 `.github/workflows/publish.yml`：在 GitHub Release 发布或手动运行 Publish workflow 时，如果仓库 Secrets 配置了 `NPM_TOKEN`，会执行 `npm publish --provenance --access public`。**当前仓库尚未配置该 Secret，所以 1.2.0 还没有发布到 npm**；请使用上面的脚本或本地目录方式安装。维护者可先用 `npm pack --dry-run` 检查包内容。注意：由 `release.yml` 使用 `GITHUB_TOKEN` 自动创建的 Release 不会触发后续 `release: published` workflow，需要时请在 Actions 里手动运行一次 Publish。

## 更新

- 用脚本安装的：在仓库目录（或任意位置重新 `git clone`）再次运行同一脚本即可；已有克隆会快进更新，profile 配置不会重复写入。
- 用插件页安装的：重新拉取仓库后重启 DSH，或卸载后重新选择目录。

## 卸载

1. 在工作台右上角钥匙按钮 → **断开连接**，删除本插件保存的 Token；需要的话再到 GitHub 设置里撤销该 Token。
2. 在 DSH 插件页禁用或移除 `dsh-github-h`。
3. 手动删除克隆目录（默认 `~/.dsh/plugins/dsh-github-h`）。如果是脚本安装且已从插件页移除，也可以检查 profile：`dependencies` 中不应再有 `dsh-github-h`，`dsh.profile.bundles` 中不应再有同名条目；`node_modules/dsh-github-h` 链接可一并删除。

不确定时先备份 profile 目录再手动改配置；带 `.bak-` 时间戳的文件就是脚本写入前的备份。

## 安装器的验证边界

- 安装器测试在临时目录里创建合成的最小 DSH profile，并用本地 git 夹具或真实仓库克隆验证：全新安装、重复安装幂等、备份、依赖/链接校验与清理。**不会**触碰真实 `~/.dsh`。
- Windows `install.ps1` 在 Windows PowerShell 5.1 上实测；`install.sh` 由 GitHub Actions 的 Ubuntu job 执行，并在 Windows Git Bash 下做过本地冒烟。
- 没有在全新机器或 macOS 真机上测试过完整流程；遇到问题请附操作系统、Node 版本与脱敏后的输出到 Issues 反馈。
