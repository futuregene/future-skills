# 科研机制图

为论文、综述和返稿生成可编辑的 draw.io 机制图，逐条记录证据出处。作者可以在 draw.io 中手工调整图稿，再让 FutureOS 读回最新保存的文件并局部修改。

Skill 先检查本地 draw.io MCP，发现缺失或不可用时在 FutureOS 当前选定的注册表中自动注册或修复。普通终端使用 `<FUTURE_HOME>/mcp/mcp.json`，沙箱内的工作区共享 `<FUTURE_HOME>/mcp/sandbox/mcp.json`。旧注册表由 FutureOS 迁移。Skill 会复用已有的兼容 Node.js 和 npm，缺失时下载适合本机的官方 Node LTS 免安装包，校验 SHA-256 后在沙箱注册表同级的 `runtime/node` 下准备运行时。首次下载需要网络，依赖缓存放在私有临时目录。确认握手和页面工具可用后才绘图。安装、修复或验证失败时，说明阻塞原因和解决方法并停止绘图。

交付可编辑的 `.drawio` 文件和证据表。内部排版检查读取源图的节点、连线和几何数据，跳过图像渲染、预览和导出。在 macOS、Windows 或 Linux 上静态查找桌面版。未检测到时，随图提供 [draw.io 网页版 Device 模式](https://app.diagrams.net/?local=1) 和 [桌面版下载](https://github.com/jgraph/drawio-desktop/releases/latest)，方便作者打开本地文件返修。遇到不确定的学术问题，优先用 `future-paper` 检索并核对论文，必要时向作者确认。证据表汇总待作者复核的问题和实际引用的文献，便于返稿和整理参考文献。

安装 Skill 后，可以直接说「根据这些段落画一张可编辑的 draw.io 机制图，给每条关键连线标出出处」，或者「用我刚改好的图，只更新这一条箭头的说明」。
