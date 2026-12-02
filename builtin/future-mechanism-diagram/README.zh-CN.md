# 科研机制图

为论文、综述和返稿生成可编辑的 draw.io 机制图，逐条记录证据出处。作者可以在 draw.io 中手工调整图稿，再让 FutureOS 读回最新保存的文件并局部修改。

## 依赖

`SKILL.md` 的元数据记录绘图工具和协作技能，下面列出各依赖的用途。FutureOS 在运行绘图流程时按需检查和准备环境。

| 用途 | 依赖 |
| --- | --- |
| 绘图与返修 | 用 `future-mcp` 指导调用 FutureOS 的 `future mcp` 命令。官方本地 draw.io MCP（`@drawio/mcp`）须提供 `list_pages`、`get_page` 和 `set_page`。 |
| 运行环境 | 标准启动方式使用 Node.js、npm 和 npx。优先复用本机已有环境，缺失或不兼容时用 `future-software-install` 协助配置。 |
| 核对文献 | 需要查论文、原图或核对机制时用 `future-paper`。 |
| 人工编辑 | 作者可以用 draw.io 桌面版或网页版打开交付的文件。 |

## 工作方式

Skill 先检查本地 draw.io MCP，发现缺失或不可用时调用 `future mcp` 自动注册或修复。普通终端与沙箱会话共用 `<FUTURE_HOME>/mcp/mcp.json`，旧注册表由 FutureOS 自动迁移。沙箱内通过产品内置功能注册，无需审批或添加个人白名单；从沙箱注册的服务器只在对应的 FutureOS 沙箱中启动。

Skill 会复用兼容的 Node.js 和 npm，缺失时下载适合本机的官方 Node LTS 免安装包，校验 SHA-256 后解压到对应的 `runtime/node/` 目录。沙箱会话把运行时和依赖缓存放在 FutureOS 分配的 `<FUTURE_HOME>/mcp/sandbox/` 下，普通终端使用 `<FUTURE_HOME>/mcp/` 下受保护的目录。首次下载需要网络。确认握手和页面工具可用后才绘图。安装、修复或验证失败时，说明阻塞原因和解决方法并停止绘图。

交付可编辑的 `.drawio` 文件、证据表和针对这张图的改图说明。实际用到的参考图如可从来源下载，会一并保存，并在证据表中注明原始链接、图号和参考用途。遇到不确定的学术问题，优先用 `future-paper` 检索并核对论文，必要时向作者确认。证据表汇总待作者复核的问题和实际引用的文献。内部排版检查读取源图的节点、连线和几何数据，跳过图像渲染、预览和导出。

在用户实际打开图稿的 macOS、Windows 或 Linux 桌面上检查 `.drawio` 的默认打开方式。确认关联到 draw.io Desktop 时提示双击。已安装但关联不同或无法确认时，说明如何从桌面应用中打开文件。无法确认有桌面版时，给出网页版打开本地文件的步骤和桌面版下载地址。 [draw.io 网页版 Device 模式](https://app.diagrams.net/?local=1) · [桌面版下载](https://github.com/jgraph/drawio-desktop/releases/latest)

安装 Skill 后，可以直接说「根据这些段落画一张可编辑的 draw.io 机制图，给每条关键连线标出出处」，或者「用我刚改好的图，只更新这一条箭头的说明」。
