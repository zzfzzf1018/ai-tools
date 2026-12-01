# 构建、验证与发布

## 本地构建

需 Node.js 22.12+（22.x）、24 LTS 或 26+，以及 .NET 8 SDK、Git 和完整历史。Windows x64 便携版须在 Windows 构建。依赖安装与首次打包需要联网获取 npm、Electron 和 NSIS 相关文件；运行产物不依赖网络。

```shell
dotnet tool restore
npm ci
npm run version:show
npm run build:all
```

在 Windows 双击 `build.cmd` 等同于全量构建并在最后暂停；终端可指定 `build.cmd web`、`build.cmd single` 或 `build.cmd windows`。非 Windows 用 `npm run build:web` 或 `npm run build:single`。每次打包会重新生成 `dist/`、`dist-single/` 和 `release/`，请不要在这些目录保存不可替代的资料。

GitVersion 只使用 `child-sel-v` 前缀的 tag；开发分支得到预发布版本号。`release/` 中包含 `HeartTalk-Town-<版本>-web.zip`、`HeartTalk-Town-<版本>-offline.html` 和 `HeartTalk-Town-<版本>-x64-portable.exe`；Windows 版不签名，可能出现 SmartScreen 提醒，应先比对发布页的 SHA-256。

## 验证

```shell
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:version
npm run content:overlap
npx playwright install chromium
npm run test:e2e
npm run test:dist
```

`npm run test:desktop` 从当前构建运行 Electron；在 Windows 上可以先设置 PowerShell 的 `$env:DESKTOP_EXECUTABLE` 为便携 EXE 或 `win-unpacked` 中程序的绝对路径，从实际产物执行建档、签到、关闭和重启持久化。

## 发布

1. 复核[求助号码](./research.md#求助号码)，更新 `CHANGELOG.md`；用 `npm version X.Y.Z --no-git-tag-version` 同步提高两个 npm 清单中的稳定版本。
2. 打开 PR。带 `child-sel/` 变更的 PR 会生成验证产物，不创建 Release。
3. 合并至 `main` 后，仅当稳定版本首次出现或增加时，工作流会验证 `child-sel-vX.Y.Z`、重新打包，并发布带 `SHA256SUMS.txt` 的 GitHub Release。仅修改文档或未改版本时不发布。不要推送手工 tag 来触发该流程。

验证阶段遇到网络等暂时故障时，在 Actions 重新运行原来的版本变更提交。若必须修改代码才能解决失败，用新的稳定补丁版本提交修复；只改代码、不改版本不会排队发布。若发布阶段已创建草稿但未完成，应检查草稿关联提交、版本和校验和，再从同一构建的产物恢复；不要移动已公开发布的 tag。

截至 2026-12-01，`npm audit --omit=dev` 无已知漏洞；打包与离线构建链中的 `glob`、`minimatch` 有中危公告，主要涉及处理不可信 glob 模式。不要从外部输入生成构建匹配模式；升级上游依赖前应重新审计、跑完整 Web 和 Windows 构建，不要用 `npm audit fix --force` 强制降级构建工具。
