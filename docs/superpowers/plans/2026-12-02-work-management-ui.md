# Work Management UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将原工作看板、日历、工作队列与队列编辑统一到用户已认可的D01/聊天四态Mac风格。

**Architecture:** 复用已有原生DOM页面、CSS变量、Pi与项目受限接口。只增加必要的品牌样式和显示结构，不新增运行时、状态库、框架或权限。不同页面由独立Agent负责，主线程生成和保存设计资产、集中做真实浏览器验收。

**Tech Stack:** TypeScript、原生HTML/CSS/JS、原Pi、scriptedFixture、agent-browser、Image2.6。

**Spec:** [当前设计规范](../../../DESIGN.md)；[工作域状态清单](../../prototypes/kada-workbench/design-candidates/2026-12-02-state-rollout/work/states.md)。

## Global Constraints

- 1536×1024桌面对照、390×844窄屏；D01浅银侧栏、冰蓝背景、白画布、石墨主动作、Kada像素伙伴。
- 原工作项/分组/日期/时区、队列stateVersion/orderVersion、请求回执、预算、执行确认及手机授权边界保持。
- 不显示修订/草稿/未保存或内部ID；未知保存结果保留原意图，失败保留输入。
- 不改4317或用户资料；无真实账号和付费模型调用，图像生成沿用户指定服务。
- 不提交、合并或清理既存未提交改动。

## Page map

| 页面/状态 | 进入与返回 | 样板 | 本批落点 |
| --- | --- | --- | --- |
| 工作看板/选中详情 | 原工作台项目入口或看板链接→原编辑器/原会话 | D01外壳+旧Apple分组列表 | workboard-page.ts及局部brand样式 |
| 日历/月度工作项 | 同一顶栏切换工作项/日历→原条目详情 | 同一看板外壳 | 原日期和时区，不伪造外部日程 |
| 助手工作队列 | 原助手会话→当前/后续待办 | D01聊天布局 | 原queue投影、分页和动作 |
| 队列编辑 | 对应待办编辑→原列表 | 既有模态编辑器+D04表单语言 | 原消息/预算、取消和冲突保留 |

## Review Focus

- 看板当前选中对象在切换日历、改分组、窄屏关闭与返回时身份不漂移。
- 保存冲突与响应未知不能清空输入或生成另一项工作。
- 队列调序/编辑/取消只作用原待办，停止当前仍保留后续，新方案仍需确认。
- 长文字、日期、预算和多行参数不溢出；390px主操作可触达。
- 同一全站外壳、字体层级、侧栏与控件一致，不把生成样例数据写死。

## Tasks

- [ ] 保存四张本批设计稿、提示词、引用、task回执和哈希；继承已认可方向直接实现。
- [ ] 看板Agent只改workboard-page及必要局部brand文件；保留原API，查看新图后校准。
- [ ] 队列Agent只改workbench-page队列片段和brand队列样式；保留完成聊天与原回执保护。
- [ ] 夹具Agent在test/fixtures中复用原Pi和合成资料，提供同项目看板/助手队列与可关闭服务。
- [ ] 主线程真实浏览器验证分组、详情、日历、编辑、取消/保存/失败，以及队列编辑/调序/取消/重试/停止；保存同尺寸和窄屏图。
- [ ] 必要类型/后端回归、两路独立代码与视觉复核；只对真实问题补最小回归，不写样式镜像测试。
- [ ] 同状态对照页与覆盖记录更新，保留明确未验范围，不宣称全站1:1。
