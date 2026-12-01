# 心语小镇 · HeartTalk Town

心语小镇是给 **7–12 岁儿童**的中文社会情绪学习（SEL）应用。它帮助孩子说出情绪、想办法照顾自己、理解别人的感受，以及练习如何开口求助、拒绝同伴压力、修复友谊。没有账号、排名或断签惩罚。

- **探索模式（7–9 岁）**：表情、短句、身体感受和明信片。
- **进阶模式（10–12 岁）**：二维情绪地图、分支故事、沟通练习和可设密码的小本子。
- 两个模式各有 20 个原创关卡，覆盖 CASEL 五大能力。心语小镇覆盖心晴岛的能力范围，但使用不同的角色、情节和练习。

## 开始使用

| 版本           | 怎么打开                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Windows 便携版 | 下载 `HeartTalk-Town-<版本>-x64-portable.exe`，双击运行，无需安装 Node.js。可在发布页核对 SHA-256。程序未做代码签名。                   |
| Web / PWA      | 解压 `HeartTalk-Town-<版本>-web.zip` 到静态 HTTPS 站点的同一目录，不要直接双击其中的 `index.html`。首次加载成功并完成缓存后可离线使用。 |
| 离线网页       | 直接用 Chrome 或 Edge 打开 `HeartTalk-Town-<版本>-offline.html`。浏览器可以限制本地文件对存储或密码功能的访问；建议一直从同一位置打开。 |

发布产物见仓库的 [GitHub Releases](https://github.com/zzfzzf1018/ai-tools/releases)；PR 验证产物见对应的 Actions 运行。

## 开发

需 Node.js 22.12+（22.x）、24 LTS 或 26+。正式打包还需 Git 全量检出和 .NET 8 SDK。

```shell
npm ci
npm run dev
npm run typecheck
npm run lint
npm run format:check
npm test
```

Windows 下双击 [`build.cmd`](./build.cmd) 构建三种产物；命令行也可指定 `web`、`single` 或 `windows`。Web 调试可用 [`start-web.cmd`](./start-web.cmd)，Electron 调试可用 [`start-desktop.cmd`](./start-desktop.cmd)。

## 文档

- [给家长的使用指南](./docs/family.md)
- [课程总览](./docs/curriculum.md) · [产品要求](./docs/requirements.md) · [交互设计](./docs/design.md)
- [架构与本地数据](./docs/architecture.md)
- [隐私与存储](./docs/privacy.md) · [第三方组件](./docs/third-party.md)
- [构建、验证与发布](./docs/publishing.md)
- [课程维护指南](./docs/content-guide.md) · [工程检查顺序](./docs/standards.md)
- [市场调研与设计取舍](./docs/research.md)
- [更新记录](./CHANGELOG.md) · [许可声明](./LICENSE.md)

本应用是学习和练习工具，不提供诊断、治疗或实时求助服务。儿童数据默认只存在使用时的设备和浏览器档案内，不上传服务器。
