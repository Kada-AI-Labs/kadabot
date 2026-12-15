# 默认工作区与工作台入口续接

Status: implemented

仅源码实现，尚未验证或整合到运行版本。

## Problem

新安装默认使用整个用户目录，工作台只持有标签页 sessionStorage 中的一次性兑换结果。没有本标签页会话或令牌过期时，页面直接提示“请从 Kada 重新打开工作台”，把普通启动和恢复留给用户处理。

## Decision

新桌面设置没有显式或历史 workspacePath 时，首次 connect 创建 `%USERPROFILE%\Kada` 并使用它；桌面宿主独立启动的无参数默认保持相同路径。创建成功后才写入选定目录，目录权限错误不标记为配置损坏，仍可使用原目录选择处理真实错误。已有明确目录、原配置 cwd 与 dataDir 不迁移，也不重建丢失的旧项目目录。启动继续复用原 connect / mint-link / Pi 服务，不增加安装时的项目选择步骤。

工作台项目令牌可在原浏览器 origin 的 localStorage 中复用，首次进入和新标签页仍须有已授权证明。服务端原 8 小时有效期不改；不保存一次性票据或配置 API key。每个标签页保留自己的项目令牌，已失效的 A 标签页不能改用别的标签页缓存的 B。目录投影返回原 workspace 后保存其作用域，供桌面恢复核对。

桌面主窗口增加一项 `kada:workbench-link` IPC。只接受当前主窗口主 frame、当前准确 loopback origin 与现有受信任 SPA 路径。子窗口、iframe、外站、生成页面均不能调用。renderer 只能提供“预期原目录”供核对；目标仍由 native settings.workspacePath 决定。已有 scope 不匹配则拒绝，不能用恢复连接切换项目。IPC 只返回原后台签发的两分钟一次性链接，保持 sandbox / contextIsolation / webSecurity / no nodeIntegration。

共享 workbench API 只在认证层明确返回 `401` 与 `X-Kada-Workbench-Session: required` 时由该 native 通道续接一次，403 和提供方的 401 不升级授权或重放；标记只在请求执行前的项目认证处设置。原请求只以同一序列化请求体或不可变 Blob/File 重发一次，原请求 ID、摘要、修订和附件身份不变。附件上传、语音转写共用该通道；SSE 重连读取当前令牌，复用已有 REST 恢复轮询。续接不重载页面，保留路由、视口与内存草稿。并发请求复用一个正在进行的连接过程。旧后台没有此标记时不猜测错误来自哪里，自动续接需配套的新后台。

普通浏览器首次无凭据访问不能匿名获得本机所有者权限；第一次仍需合法链接，之后同 origin 可复用有效会话。这一边界与安装版启动自动持有 native 权限不同。

## Rejected alternatives

- 匿名 `/bootstrap` 自动签发默认项目所有者令牌：便利不能替代原权限边界。
- 用 cookie 自动授权 loopback API：cookie 不按端口隔离，会发往其它同主机端口；仍使用原 Authorization bearer，网络请求继续 credentials=omit。
- 每次 401 重载或跳回首页：会丢当前页面与未发送输入。
- 任意错误都重新授权或重放：403、网络中断和未知执行结果不构成安全重放条件。
- 强制将已有项目搬到新默认目录：改变原工作区及任务归属，违背保留历史的要求。

## Validation status

用户随后明确同意开始必要测试和构建。前后端类型检查、`main.cjs` / `preload.cjs` 的 Node 语法检查均通过。`workbench-session.test.ts` 与 `chat-stream.test.ts` 共 12/12 通过，覆盖有效 grant 复用、专用 401 后相同请求重放、403 不提升授权、跨标签页项目隔离、跨 origin 链接拒绝，以及 SSE 重连读取最新令牌。后端 `memory-management.test.ts` 与 `workbench-entry.test.ts` 共 12/12 通过，包含未授权项目 401 标记与外源 403 不带标记的断言。日志见 `.harness/memory-settings-rebuild-20261212/verification/`。

前端产物已构建，原 4317 服务已实际提供该产物；原后端进程未重启，因此新增后端标记与 native IPC 不因网页构建而上线。仍未验证首次安装创建目录、主/子 frame IPC 的真实运行、桌面重启、安装版窗口恢复、真实模型与账号；未打包或替换安装版本，也未运行全库测试或独立评审。

## Current preview operation

原 4317 服务未重启。此前使用其原配置与 `/v1/workbench/link` 为开发目录 `E:\kada` 取得合法新入口，恢复跟进页；本次又用既有工作台到记忆页的项目票据读取了真实记忆设置页。该操作只验证合法入口与更新后的网页，不验证新默认目录、安装版持久化或 native IPC 恢复；必要测试与网页构建结果见上一节。

## Related decisions

延续 [原生 React 工作台](../architecture/2026-12-11-native-react-workbench.md) 的原 API、幂等请求、独立设置授权与内存草稿约定，仅补入口凭据恢复。

新笔记检索分类：`2026-12-01-windows-desktop.md` 为 Windows-MCP 系统控制能力，无关；React 工作台笔记为部分重叠，互链。本次不替换或修改其消息与执行决定。
