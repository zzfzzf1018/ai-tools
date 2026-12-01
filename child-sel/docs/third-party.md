# 第三方组件

运行界面依赖 React 与 React DOM（MIT）。Web 产物使用 Vite、Vite PWA 与 Workbox 生成缓存；桌面版通过 Electron 启动，Windows 便携包由 electron-builder 和 NSIS 生成。实际解析版本由 `package-lock.json` 锁定。

这些组件以及 Electron 捆绑的 Chromium、Node.js 等分别适用其上游许可。桌面产物中的 Electron 许可和第三方声明随程序分发。重新打包前请保留这些声明，并审查锁文件中新增依赖的授权与安全信息。

应用图标和课程文字为本项目制作，没有嵌入远程字体、商业产品音视频或第三方课程资源。公开教材和产品机制参考列于[调研](./research.md)。
