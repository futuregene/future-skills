# 科研机制图

为论文、综述和返稿生成可编辑的 draw.io 机制图，逐条记录证据出处。作者可以在 draw.io 中手工调整图稿，再让 FutureOS 读回最新保存的文件并局部修改。

Skill 通过 FutureOS 的 `future-mcp` 复用已有的本地 draw.io 服务，或用 `future mcp add` 注册官方 `npx` 启动命令。首次启动需要 Node.js、npm 和网络，依赖由 npm 缓存在私有临时目录。后续会话可复用注册项。Skill 会检查官方最新版本并验证本地页面读写工具。

交付可编辑的 `.drawio` 文件和证据表。内部排版检查读取源图的节点、连线和几何数据，跳过图像渲染、预览和导出。在 macOS、Windows 或 Linux 上静态查找桌面版。未检测到时，随图提供 [draw.io 网页版 Device 模式](https://app.diagrams.net/?local=1) 和 [桌面版下载](https://github.com/jgraph/drawio-desktop/releases/latest)，方便作者打开本地文件返修。遇到不确定的学术问题，优先用 `future-paper` 检索并核对论文，必要时向作者确认。证据表汇总待作者复核的问题和实际引用的文献，便于返稿和整理参考文献。

安装 Skill 后，可以直接说「根据这些段落画一张可编辑的 draw.io 机制图，给每条关键连线标出出处」，或者「用我刚改好的图，只更新这一条箭头的说明」。
