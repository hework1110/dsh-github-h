# 贡献指南

欢迎 Issue、讨论和 Pull Request。

## 开发环境

- Node.js 22.19+（建议 24）
- DSH Desktop 0.3.0-rc.3（desktop profile）用于界面验收
- Windows 上用 Git Bash 运行 bash 测试，或用 PowerShell 运行安装器测试

## 提交前检查

```sh
npm run check
npm test                         # 需要 bash；Windows 可用 Git Bash
bash tests/install-sh.test.sh    # 改了 install.sh 或相关文档时
```
改了 Windows 安装器时，在 Windows 上运行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tests\install-ps1.test.ps1
```

这些测试全部离线：mock `fetch`、占位 Token、隔离的临时 HOME / 合成 profile，不会联网或接触真实 `~/.dsh`。

## 改动约定

- 分支从 `main` 创建；提交信息建议 [Conventional Commits](https://www.conventionalcommits.org/)（如 `fix:`、`feat:`、`docs:`）。
- 版本号只在发布时统一更新：`package.json` 为唯一来源，`VERSION` 同步为单行，`CHANGELOG.md` 记一条；不要顺手改。
- 改插件代码时保持零第三方运行时依赖；不新增构建步骤；样式只用 DSH 主题 token。
- Host 侧不允许把 Token 写入配置、日志或会话记录；写操作必须由用户在面板中显式确认，禁止后台静默写入或绕过确认；写操作只能使用本插件自己保存的 Token，共享 `github/default` 仅可用于读取。
- 修改 `client.js` 时请编辑 `src/client/*.js` 分片并运行 `npm run build`；CI 会执行 `npm run check`、`npm test` 与 `npm run test:ui`。
- 用户可见文案同时更新 `client.js` 里的 `zh` 与 `en` 词典和 `locale/*.json` 元数据。
- 涉及 UI 的改动请附改前 / 改后截图（裁剪到右侧栏、确认没有 Token、私有仓库或聊天内容）。截图可重新生成 `docs/images/` 下的示例。
- 不要提交 `.env`、Token、个人路径、真实 `~/.dsh` 或任何凭据。

## Pull Request

- 说明改动目的、影响范围与验证证据（`npm run check`、`npm test` 或安装器测试的实际结果）。
- 保持单个 PR 聚焦；不要混入无关的格式化 / 重命名。
- 发现漏洞请走 [SECURITY.md](SECURITY.md)，不要公开提交细节。
