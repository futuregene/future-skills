# 科研机制图

为论文、综述和返稿生成可编辑的 draw.io 机制图，逐条记录证据出处。作者可以在 draw.io 中手工调整图稿，再让 FutureOS 读回最新保存的文件并局部修改。

首次需要绘图服务时，Skill 会检查 Node.js 和 npm，缺少依赖时在当前工作区内准备 Node LTS 和锁定的 draw.io MCP，并把 npm 缓存放在同一工作区。MCP 的状态检查、工具查询和调用沿用 FutureOS 内置的 `future-mcp` Skill，服务就绪后继续绘图。已有的用户 MCP 配置保留，编辑源图和证据表放在 Workspace 中。

安装 Skill 后，可以直接说「根据这些段落画一张可编辑的 draw.io 机制图，给每条关键连线标出出处」，或者「用我刚改好的图，只更新这一条箭头的说明」。
