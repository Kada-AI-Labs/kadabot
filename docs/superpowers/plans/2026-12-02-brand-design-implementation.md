# 四张品牌融合稿 Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 按用户已批准的D01–D04实现可操作页面，1536×1024逐屏对照，窄窗口不溢出。

**Architecture:** 延续原生HTML/JS工作台、共享品牌和Token；跟进复用LocalRoutines；报告的结构化交付复用原已核验产物与作用域预览，不新建调度器、数据库或Agent循环。已有未提交改动保留。

**Spec:** docs/prototypes/kada-workbench/design-candidates/2026-12-02-brand-synthesis/index.html

## 原稿映射

| 原稿 | 现有组件 | 实现 |
| --- | --- | --- |
| 统一Mac窗口、字体、品牌 | web-theme/workspace-shell | 工作台变体，宽高、侧栏、字重按四图统一，不覆盖其他页面的布局 |
| D01消息、快览、选择 | workbench-page、followup-page | 现成加变体，按钮/字号/间距与原稿一致 |
| D02列表、筛选、右侧详情 | 原LocalRoutines与详情 | 新建工作台跟进视图，窄GET列表，控制仍用原会话请求 |
| D03报告、章节、来源 | 原artifactTarget/page预览 | 新建可选结构化.report.json展示；来源必须同任务已核验产物，原HTML继续正常预览 |
| D04编辑 | 原followup表单 | 现成加变体，面板约888px，正常字号与明确取消/保存 |

## 任务

- [x] scoped跟进列表及结构化报告/来源验证先测RED，再接最小接口。
- [x] 统一D01外壳与D04表单比例；保留原审批、队列、历史产物与请求防重。
- [x] 实现D02真实列表筛选、搜索、当前对象、编辑暂停/恢复、新建入口。
- [x] 实现D03原数据报告、同尺度条形图、章节来源、原文件预览与返回会话。
- [x] 隔离Pi夹具验证四屏与相关失败状态；截图对照并保存证据。

## 约束与核对

不新增依赖。修订/请求身份只在接口内，不出现在产品文案。空数据不补成虚构历史；样例文件只在隔离验收夹具。结构化报告只读且不授予额外文件范围，历史预览继续绑定deliveryId和sha256。缺少结构化信息时显示原交付。异步返回按会话/对象版本隔离。只有核对完成才报告实现结果，不能用能点击替代视觉一致。

## 验证结果与限制

新增接口先观察404和模块缺失失败，接线后通过。必要工作台/审批/队列/HTML预览/报告与日程组合13项通过，新增下载快照后报告/HTML专项与旧后台检查8项通过。类型与构建、页面脚本解析和Note检查通过。真实Chromium19项主流程通过，额外保存响应丢失后从列表重开核对单次生效。四屏等比对照及390px截图在`docs/prototypes/kada-workbench/implementation/brand-synthesis/`。

原报告文件下载HTTP字节验证通过，跨站和HTML执行入口拒绝；浏览器CLI取消，隔离Edge观察未取得completed，不宣称浏览器下载通过。独立代码评审助手缺TruffleHog退出，无独立结论，未自动安装。字体与原生控件、真实数据和生成稿样例存在说明中的差异。原4317后台未切换，实际验证为隔离Pi合成会话；真实模型、原生macOS和实体手机未验。
