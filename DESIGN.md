# Kada Web 设计规范

## 企业级 macOS Sequoia 霜银通透工作台（2026-12-04 确认）

当前前端视觉与交互以用户已确认的 **方向 A「macOS Sequoia 霜银通透工作台」** 为统一基准，融合多产品交互调研（Codync 双层 Mac 导航与对象状态、Grok Bot 同事归属与核验边界、Muse 报告与下一步选择链、PopAgent 相邻快览、Claude Artifacts / ChatGPT Deep Research 章节目录与单峰对比图、豆包小豆状态分组跟进列表、Rakazo / DuskBot 定时控制与行内表格、AppuBot 选择与审批严格分离）。

- **参考定稿（宿主生图归档）：**
  - [M01 主工作台与快览检查器](docs/prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/01-workbench-chat-quicklook.jpg)
  - [M02 定时跟进与工作看板](docs/prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/02-followups-and-workboard.jpg)
  - [M03 深度报告阅读与章节来源](docs/prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/03-report-reader-and-sources.jpg)
  - [M04 统一 macOS 偏好设置与资源库外壳](docs/prototypes/kada-workbench/design-candidates/2026-12-04-enterprise-macos/04-library-and-settings-shell.jpg)
- **重写方案与任务拆分：** [2026-12-04 企业级 macOS 前端重写方案](docs/superpowers/plans/2026-12-04-enterprise-macos-ui-rewrite.md)

## 色彩与材质（85 : 10 : 5 纪律，自动支持浅色与系统深色）

- **品牌身份**：沿用 Kada 像素伙伴（深紫 `#7040BF`、浅紫 `#DCCCF1`、石墨 `#22252D`、薄荷绿 `#B9F7CD`）。[品牌资产](docs/brand/README.md)
- **浅色主模式（默认）**：85% 纯白内容画布（`#FFFFFF`）与霜银双层导航侧栏（图标轨 `#EEF2F7`、对象侧栏 `#F5F7FA`、细边线 `rgba(15, 23, 42, 0.08)`）；主操作统一使用哑光石墨色（`#1F242D` / hover `#323946`）；5% Kada 深紫（`#7040BF` / 选中柔紫 `rgba(112, 64, 191, 0.09)`）仅用于品牌标、激活态、进度条与图表唯一峰值柱；薄荷绿（`#E7F8EF` / `#0F764B`）仅用于已验收、运行中与核心结论摘要；琥珀色（`#FEF3C7` / `#9A4D09`）用于待补信息与待审批提醒。
- **深色模式（`@media (prefers-color-scheme: dark)`）**：自动切换为四阶曜石分层表面（`#0F1118` → `#13161F` → `#161922` → `#1B1F2B`）、1px 微高光边线、高可读柔白文字（`#EDF0F7`）与适配深色的紫罗兰（`#9B74F5`）及薄荷绿（`#6EE7B7`）。
- **无障碍与可读性**：正文对比度 ≥ 4.5:1，数值全部启用 `tabular-nums`，支持键盘导航与 `⌘K / Ctrl+K` 快速检索，响应 `prefers-reduced-motion` 与 `prefers-contrast: more`，手机端输入字号 ≥ 16px、触控热区 ≥ 44px。

## 排版与布局规则

- **字体族**：优先 `-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans SC", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif`。
- **桌面字号阶梯**：页面主标题 `22px`（weight 650）、区块标题 `15–16px`（weight 600）、正文与消息 `14px / 1.6`、控件与表格 `13px`、次级元信息 `12px`、状态胶囊 `11px`。
- **空间与架构**：桌面采用统一 macOS 分栏壳（58px 霜银图标轨 + 244px 可折叠分组侧栏 + 纯白主内容区 + 按需右侧浮动/停靠检查器）；设置侧栏宽 236px，所有工作台视图保留 52px 霜银工具栏。尺寸以 `web-theme.ts` 的共享变量为准，工具栏右侧预留 `--desktop-controls-inset` 宿主窗口控件边距。所有管理页与偏好设置统一使用 macOS 嵌入式分组卡片（Inset Grouped Cards），消除跨页跳出时的视觉割裂。

## 交互与产品边界

- **选择 ≠ 创建 ≠ 审批**：报告后的下一步选择仅记录偏好并呈现独立操作按钮，绝不隐式创建定时或授予执行权限；工具/动作审批始终保持独立确认卡。
- **核验与来源严格分层**：明确区分“已核验 / 已读取 / 未提供”，不把文件存在或工具运行当成结论已核实。
- **文案面向用户**：不在产品界面暴露“团队修订”“日程修订”“草稿”“UUID”“SHA256”等内部技术字段，内部幂等与版本校验继续由原接口承载。
- **历史设计归档**：早期 Apple 风格原稿与 D01–D04 品牌融合稿保留在 `docs/prototypes/kada-workbench/` 供追溯。

## 设置页全量改版（参照 `cankao/` Apache-2.0，2026-12-07 ~ 12-08 逐页确认）

- **设计原则**：全部设置页沿用现有中性浅灰画布（`#f7f8fa`）、纯白圆角面块（`#ffffff`）、柔紫激活/紫色开关（`#7040bf`）与哑光石墨主按钮（`#1f242d`），以「跨电脑派工」为视觉锚点，统一保留持久设置侧栏、真实数据概览卡片、下划线页签、细线列表与深色模式变量支持。所有结构均参照 `cankao/` 许可兼容的 Apache-2.0 成熟实现（`suparagent @ f2ae9d0`、`OpenMausBot @ 3aec210`、`rakazo @ e64d732`、`Codync @ 9dae3e2`、`Amuse @ a71da98873f0`），并已在对应源码文件头保留固定提交出处与适配说明（不移植非商用许可仓库代码）。
- **代码落地状态（15 / 15 已改写，全部未验证）**：
  - **助手与工作**：`src/assistant-teams-page.ts`（含 `src/team-routines-page.ts` / `src/team-question-page.ts` 对齐）、`src/project-assistants-page.ts`、`src/memory-management-page.ts`、`src/daily-budget-page.ts`（`src/project-model-page.ts` 与 `src/model-login-page.ts` 先前已定稿提交）
  - **应用与资料**：`src/project-mcp-page.ts` & `src/mcp-connections-page.ts`、`src/skills-catalog-page.ts`、`src/browser-logins-page.ts`、`src/template-install-page.ts`、`src/saved-pages-page.ts` & `src/saved-pages-style.ts`
  - **设备与连接**：`src/channels-hub-page.ts`、`src/organization-page.ts`、`src/subscription-page.ts`、`src/gmail-watch-page.ts`、`src/calendar-watch-page.ts`、`src/teaching-page.ts`（`src/computer-work-page.ts` 为视觉基准未改动）
- **离线设计稿归档（仅作交互与视觉参考，不接真实 API，不作为运行效果或验收证据）**：均保存在 `docs/prototypes/kada-workbench/settings/`（`teams-cankao-v3.html`、`assistants-cankao-v1.html`、`memory-cankao-v1.html`、`budget-cankao-v1.html`、`apps-tools-cankao-v1.html`、`skills-cankao-v1.html`、`logins-cankao-v1.html`、`templates-cankao-v1.html`、`saved-pages-cankao-v1.html`、`channels-cankao-v1.html`、`organization-cankao-v1.html`、`subscriptions-cankao-v1.html`、`gmail-watch-cankao-v1.html`、`calendar-watch-cankao-v1.html`、`teaching-cankao-v1.html`）。
