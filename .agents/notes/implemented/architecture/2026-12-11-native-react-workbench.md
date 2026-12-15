# Agent Note: 原生 React 工作台与会话时间线

Status: implemented

## Problem

静态控制器外包 React 仍把上传内部路径直接显示给用户，并把思考与工具调用追加到整段聊天末尾。两处问题来自渲染结构与记录归属，无法通过调整气泡 CSS 解决。

## Decision

`WorkbenchPage` 使用原生声明式组件替换静态 Workbench 控制器。纯函数先拆分用户正文、附件和不可信文档上下文，再按 Pi 条目序号把活动归入助手轮次。完成活动默认折叠，位于该轮回复上方；未产出回复的活动归入一个实时披露，未知编号归到最后的助手轮次。历史问题的已答复回执替换对应用户消息，已结束问题按原创建时间插入。

请求仍由各 access handler 授权。消息保留幂等编号，确认与审批保留原摘要，文件保留哈希与交付身份，队列保留状态和排序版本，日程保留修订及原请求核对。原生页面没有新的 Agent、数据库或服务。聊天事件同步与 Markdown 的后续实现由[Pi 原生事件与流式 Markdown](../feature/2026-12-12-streaming-chat.md)记录；其余控制仍消费原 JSON 投影。

聊天草稿仅存进程内存，按会话保存；上传、录音与发送阻止离开，普通草稿跨路由保留。页面关闭仍由浏览器 beforeunload 提醒，站内离开使用 Base UI AlertDialog。音频只由用户点击启动，沿用现有语音服务；未配置服务时可以使用浏览器原生语音识别。

Apache-2.0 参考限于 Rakazo、Suparagent、Amuse。逐文件固定提交和 SHA-256 记录于 `third_party/Workbench/CHAT-NATIVE-SOURCES.json`。原来静态移植的 Workboard、二十个设置页面与服务端 `legacy=1` 回退继续拥有各自原实现。

## Alternatives considered

- 保留静态控制器能复用成熟流程，但其整体替换 DOM 的方式不适合轮次级活动与组件状态，且用户已经拒绝该交互结果。
- 同时更改后端消息格式能减少解析，但会扩大兼容面；本次只对已有投影做前端整理。
- 引入第三方聊天运行时会带入另一套会话与授权模型；只移植允许的界面模式。

## Consequences

新增原生视图需要覆盖原审批、问题、交付、队列、日程与跨页授权，不能只验证气泡外观。解析单测、真实 Pi 本地确定性模型、真实服务端与 Chrome CDP 各自证明不同边界。验收证据以 `.harness/react-vite-migration-20261211/REPORT-CHAT-NATIVE.md` 为准；不据本地证据声称真实在线账号、麦克风或在线模型已验收。

## Related decisions

部分取代[React 设置页接管](2026-12-11-react-settings-spa.md)中 Workbench 静态控制器的决定；Workboard 与设置编辑器的静态移植、授权范围、回退及产物管理继续遵循原决定。

[默认工作区与入口续接](../bug-fix/2026-12-12-default-workspace-entry.md)补充安装默认目录、浏览器授权复用与受限 native 恢复；不改变消息、任务、审批或设置页原授权协议。该项仅源码实现，尚未验证。
