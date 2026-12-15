# Agent Note: Pi 原生事件与流式 Markdown

Status: implemented

## Problem

工作台每 1.5 秒重读全量会话，无法在生成期间显示文本、思考与终端输出。旧 DOMParser 白名单也缺少流式围栏、语法高亮和图表。另起 Agent 流程会重复 Pi 已有的持久化和恢复语义。

## Decision

`LocalRuntime.watchThreadEvents` 直接使用安装的 Pi 1.4.0 `watchEvents`。`/workbench/threads/:id/events` 复用原工作区授权和线程可见性，fetch 的 Authorization 头携带会话票据，URL 不携带令牌。首帧为原子 snapshot，后续为原生事件批。输出背压交给 Pi committed watch，溢出由 Pi 的 snapshot 恢复。断开和过期停止 watch；15 秒注释帧检测连接存活。

浏览器省略签名、嵌入媒体、系统消息和扩展 bookkeeping，沿用凭据遮盖。纯函数 reducer 按 contentIndex、参数 path 和输出窗口应用增量。重连总是替换 snapshot；断线暂停增量覆盖并恢复原轮询。审批、预算、问题、队列和交付的权威来源仍是原 JSON 投影；健康 SSE 时只在事件边界和低频刷新这些元数据。

Markdown 移植固定提交的 Apache-2.0 Rakazo web 子集，保留分块 memo、完成缓存、链接确认和表格交互。远程图片及 favicon 不发起网络请求。Mermaid 和 Prism 只在相应内容出现时加载。Errand 的入场和收尾模式以 Web Animations 呈现，使用规范的 260ms 曲线并响应减少动态偏好。

Mermaid parser 1.2.1 内置一个不可拆分的 673 kB Langium 预打包模块。Vite 的构建适配读取这个包发布的原始 TypeScript 源码映射，使用其原版本 Langium 4.2.1 编译，让 Rollup 保留真实模块边界。适配不替换语法，不改告警阈值，也不增加浏览器运行时。

## Alternatives considered

- 原轮询的协议成熟，因此作为断线降级保留；它无法提供 token 级反馈，不能继续充当正常聊天通道。
- EventSource 原生处理重连，但不能发送 Authorization 头；URL 令牌会扩散到历史和日志，因而使用 fetch 与 ReadableStream。
- 提高 chunk 告警阈值能让构建安静，但没有减少实际大块。只支持部分 Mermaid 语法同样会丢失既有能力，因此保留上游语法并恢复原模块边界。

## Consequences

Pi 负责事件排序、首帧和溢出恢复，本地只增加展示协议。前端多维护一份短期增量视图，但不会把它用于执行授权。源码映射作为固定依赖的构建输入，需要随 parser 升级重新核对；缺少源文件时构建明确失败。

验收结果与限制以 `.harness/react-vite-migration-20261211/REPORT-STREAMING.md` 为准。本地确定性 provider 验证真实 Pi、终端和存储链路，不代表线上模型或外部账号验收。

## Related decisions

部分取代[原生 React 工作台](../architecture/2026-12-11-native-react-workbench.md)的轮询和 Markdown 实现；原消息入口、草稿、工具权限、回退与交付约束继续适用。
