# Desktop Sidebar Widget

一个本地优先的 Electron 桌面侧边栏小工具，包含日程、待办、番茄钟和倒计时模块。

## 开发

安装依赖：

```bash
npm install
```

启动前端开发服务：

```bash
npm run dev
```

另开一个终端启动 Electron 开发窗口：

```bash
npm run electron:dev
```

直接运行本地构建版本：

```bash
npm start
```

## 构建

```bash
npm run build
npm run pack
```

打包产物会生成在 `DesktopSideBar-win32-x64/`，该目录不提交到 GitHub。需要分发 exe 时，建议把压缩包上传到 GitHub Releases。

## 发布前检查

```bash
npm audit
npm run build
```

## License

MIT
