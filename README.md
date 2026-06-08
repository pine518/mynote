# MyNote

MyNote 是一个本地离线笔记桌面客户端，使用 Electron + React + TypeScript 构建。

## 功能

- 左侧笔记列表，右侧笔记标题和内容编辑区。
- 新建、编辑、删除笔记。
- 按标题或内容搜索笔记。
- Markdown 编辑模式：显示完整文本，并高亮标题、列表、引用、代码、链接、加粗等常见语法。
- Markdown 预览模式：渲染标题、列表、表格、任务列表、代码块等 Markdown 内容。
- 使用 `localStorage` 自动保存本地数据。
- 支持浅色和深色主题切换。

## 开发运行

安装依赖：

```powershell
npm.cmd install
```

启动渲染层开发服务器：

```powershell
npm.cmd run dev
```

启动 Electron 开发窗口：

```powershell
npm.cmd run electron:dev
```

## 测试与构建

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
npm.cmd run dist
```

- `test` 覆盖核心笔记逻辑、React 组件交互和 Markdown 编辑/预览切换。
- `build` 执行 TypeScript 检查、Vite 生产构建和 Electron 主进程构建。
- `test:e2e` 启动真实 Electron 应用，验证新建、Markdown 编辑/预览、搜索、主题切换和删除流程。
- `dist` 生成 Windows 目录包，输出到 `release/`。

## 复用性与可测试性

- `src/core/notes.ts` 不依赖 React、DOM 或 Electron，可复用到其他前端或后续数据同步模块。
- `src/App.tsx` 只负责界面状态、事件和本地存储适配。
- 测试分为核心单元测试、React 组件测试和 Electron E2E 测试，避免只依赖手工验证。

## 数据与风险

- v1 继续使用渲染进程 `localStorage` 保存数据，符合原网页应用行为。
- 清理应用存储数据会导致笔记和主题偏好丢失。
- 当前版本不包含账号、云同步、跨设备冲突处理、文件导入导出。
- Windows 打包可能受网络、文件锁、杀毒软件或签名策略影响；失败时先确认 `release/` 写入权限和 Electron Builder 下载源。
