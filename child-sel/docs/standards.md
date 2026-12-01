# 工程检查顺序

1. `dotnet tool restore`、`npm ci`，解析 GitVersion。
2. `npm run typecheck`、`npm run lint`、`npm run format:check`。
3. `npm test`、`npm run test:version`、`npm run content:overlap`、`npm audit --audit-level=high`。
4. `npx playwright install chromium`、`npm run test:e2e`。
5. Windows 上执行 `npm run build:all`、`npm run test:dist`，并用 `npm run test:desktop` 分别测试解包版和便携 EXE。
6. CI 上传构建产物与校验和；只在符合版本规则的 `main` 推送发布。

新功能应在最合适的层编写回归测试：纯逻辑用 Vitest，交互用 Testing Library，跨路由和真机打包路径用 Playwright。构建脚本使用 Node 自带测试运行器。
