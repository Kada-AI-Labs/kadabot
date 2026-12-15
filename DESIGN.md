# Kada 设计规范

> 当前 React 版的工作台布局见第 14 节，设置页、共享配色与操作层级见第 15 节。第 2–8 节保留早期 HTML 实现约定，第 9–13 节记录迁移过程。旧版尺寸和颜色仅适用于对应版本。

## 1. 产品视觉方向

- 设置页用浅灰或深色画布承托分组卡片。页签、筛选与对应列表共享一层表面，组内用细线分隔。
- 主工作台保留桌面分栏壳。设置导航、工具栏和检查器保持紧凑，视觉重心留给内容、执行反馈与交付结果。
- 团队保留点阵画布、中心节点与贝塞尔协作连线。拓扑节点是关系图元素，不把节点样式扩展到普通设置分组。
- Kada C6 像素伙伴沿用现有[品牌资产](docs/brand/README.md)。伙伴状态由真实运行或待审批信号推导。已有自定义头像保持原样。

### 主工作台 / 聊天视觉参照（2026-12-12）

- **用户确认方向**：当前 React `/workbench` 的新会话与聊天主界面以本地 nanoMuse 为主要可见参照，同时复用 Amuse 的成熟输入与导航结构；不再沿用字母 K 加英文口号的大欢迎层级。2026-12-12 追加逐页优化，工作台集合页也使用同一套页头、搜索、筛选与留白。
- **用户追加的第一页参照**：2026-12-12 提供的 Muse 实际页面截图优先于 nanoMuse / Amuse 推导。工作台使用 74px 纯图标轨、264px 聊天历史栏、紧凑伙伴页头和右上角电话、记录、会话选项、更多工具。新增的三张右栏截图要求主入口为任务与记录、批准记录、个人资料；预览、来源和跟进作为活动内的原有能力保留。头像继续使用 Kada 品牌，不复制截图人物与消息。
- **本轮实现取值**：消息采用 674px 阅读轴，输入采用较宽的 848px 轴，各自加响应式外边距。用户气泡为蓝底白字，助手内容为浅灰气泡，不再逐条重复头像。工具过程、copy/quote、日期、审批、凭据、回执和交付仍保留原语义与动作。
- **本轮实现取值**：底部为白色圆角输入，左加号、正文、右语音与 send/stop 共排。四个原选择器移到右上角「会话选项」对话框；执行模式由该入口的可访问名称和提示表达，历史会话信息只读。`glass=1` 默认关闭并复用同一输入。电话只接现有会话级 `/voice-call` 入口；预算、对象、麦克风及实时连接继续由原通话页面确认。
- **参照与差异**：nanoMuse `09850259cab00d27af83786f00faa09b5d8494bf` 的 MuseHeader、Sidebar、index.css 及原始聊天审批截图仅用于视觉参照，不移植 GPL 代码、字体或私有品牌头像。Amuse `a71da98873f05928bed217be1a48f9e0109ad1c4` 的既有 Apache-2.0 来源与修改说明继续记入 [来源账本](third_party/Workbench/CHAT-NATIVE-SOURCES.json)。保留系统字体、Kada 品牌与 Pi/后端协议，非像素或字节复刻。
- **状态**：第一页与电话为本轮源码实现；构建/截图与业务验收分开记录。上一轮参照地图见 [.harness/muse-rebuild-20261212/REBUILD_PLAN.md](.harness/muse-rebuild-20261212/REBUILD_PLAN.md)，本轮截图规格和通话边界见 [.harness/muse-first-page-call-20261212/REPORT.md](.harness/muse-first-page-call-20261212/REPORT.md)。

### 逐页对照与集合页（2026-12-12）

- 动态、资源库、点子、跟进、工作面板、报告与设置入口以用户 Muse 截图、本地 nanoMuse 的 Feed/Library/Goals 截图和固定 Amuse 页面为参照。官方产品内页未采集，不声称官方 1:1 复刻；逐页记录见 [.harness/muse-page-rollout-20261212/PAGES.md](.harness/muse-page-rollout-20261212/PAGES.md)。
- 复用现有 `SettingsPageHeader`、`ListSearchInput`、`SegmentedControl`、Rakazo/Base UI `Button`、Tabs、Collapsible 与原文件交付组件，不新增组件框架或依赖。聊天页保留会话目录；动态、点子等浏览页默认关闭目录，开合状态与聊天独立，角落保留面板开关和工具菜单。浏览页头像位于产品轨顶部。
- 集合页面采用最大 1040px 画布，桌面标题统一 36px / 44px、搜索 40px；窄栏标题 28px / 36px，点子使用单列图标、标题、摘要与更多操作。手机搜索和动作最小 44px。跟进为细线主从列表，简报只在有真实内容时出现，设置收进动态偏好。资源文件可有一层细轮廓；聊天交付区中的文件使用轻量行，不能套多层卡片或伪造缩略图。
- 删除手动刷新、读取重试和英文宣传眉题，保留原保存、生成、异步同步与回执流程。报告只在真实文件状态处标记核验，不以整页标签暗示内容已验证。真实空态和筛选无匹配分开呈现。
- 本次 5 张直接参照、各入口的真实能力与差距见 [.harness/muse-screenshots-parity-20261212/REFERENCE-MAP.md](.harness/muse-screenshots-parity-20261212/REFERENCE-MAP.md)。任务记录来自工作区日程和会话；批准记录仅来自当前会话；人设与记忆复用原设置入口。没有 Muse 式个性化点子与全局站点长期授权 API 时不伪装成已有功能。

## 2. 适用范围

长期记忆页的单页方向已由用户确认，采用内容优先：已保存/待确认页签、紧凑搜索与类型选择、轻量条目操作和按需打开的记录规则。已保存的来源收起，待确认的来源展开；不把 nanoMuse 的直接新增、整理或撤销操作当作 Kada 已有能力。布局、来源、隔离数据下的真实保存流程与浅深色/手机实拍见 [.harness/memory-settings-rebuild-20261212/REPORT.md](.harness/memory-settings-rebuild-20261212/REPORT.md)。用户授权后已构建并更新原 4317 前端；原记忆启用状态保持不变，不代表其它设置页或真实账号链路已同步验收。

此前设置页迁移记录（当时的字号和色值已由第 14 节取代）：2026-12-12 追加统一其余设置页及 MCP 连接、云电脑独立入口：设置页头采用共享 `--settings-title-size` / `--settings-title-line`（桌面 28/36、手机 26/34），空态使用对象对应图标与 18/28 标题；普通分组先留白，不重复加标题底线。声明为 reading-page 的空目录必须保持 740px 阅读轴，不能被助手/团队的宽编辑器规则覆盖；有数据的主从编辑器仍可使用宽画布。目录筛选复用独立按需加载的 `SettingsFilterSelect`，不引入新框架。浅色次要文字微调为 `#646C7E`，用于保证选中行小字达到 4.5:1；深色与品牌强调色保持原令牌。模型及登录页复用已有 LobeHub 品牌资产，未知供应商保留中性图形。进入模型目录只读取原保存选择，不自动选中第一项或制造未保存草稿。逐页来源、实际截图和验收边界见 [.harness/settings-rollout-oil-ui-20261212/REPORT.md](.harness/settings-rollout-oil-ui-20261212/REPORT.md)。

| 界面 | 约定 |
| --- | --- |
| 桌面主壳 | 产品轨常驻，按需显示会话栏或设置目录。保留桌面宿主窗口按钮和拖拽边界。 |
| 设置首页与管理页 | 共用语义颜色、排版变量和三种 HTML 骨架。禁止外部 CDN 资产与无意义的刷新按钮。 |
| 窄屏和手机端 | 单列收拢，交互热区至少 44px。输入字号使用 `--font-section`，即 16px。底部保留安全区。 |
| 保存页面的预览 | Iframe 继续隔离运行。保留 CSP、只读预览和显式共享边界。 |
| 浮层 | 真实 dialog、modal、popover 和临时导航抽屉可以使用浮层阴影。普通设置内容禁止借用浮层样式。 |

## 3. 颜色与层级

业务页面和共享布局只消费语义 token。CSS 声明不写颜色字面量。

| 角色 | Token | Light | Dark |
| --- | --- | --- | --- |
| 图标轨 | `--rail-bg` | `#F2F4F7` | `#0F1118` |
| 设置侧栏 | `--sidebar` | `#F7F8FA` | `#13161F` |
| 设置画布 | `--inspector-bg`、`--surface` | `#FFFFFF` | `#161922` |
| 凹入式输入 | `--panel` | `#F3F4F7` | `#1F2433` |
| 悬停 | `--hover` | `#F5F6F9` | `rgba(255, 255, 255, 0.055)` |
| 正文 | `--ink` | `#0F1419` | `#EDF0F7` |
| 次级文字 | `--muted` | `#647082` | `#939DB2` |
| 结构细线 | `--line` | `#ECEEF2` | `rgba(255, 255, 255, 0.08)` |
| 控件边线 | `--control-line` | `#DDE1E8` | `rgba(255, 255, 255, 0.14)` |
| 主操作 | `--primary` | `#111318` | `#EDF0F7` |
| 主操作悬停 | `--primary-hover` | `#242934` | `#DCE2EE` |
| 品牌激活 | `--brand` | `#7040BF` | `#9B74F5` |
| 品牌文字 | `--brand-ink` | `#572DA6` | `#C8B2FF` |
| 品牌浅底 | `--brand-soft` | `rgba(112, 64, 191, 0.085)` | `rgba(155, 116, 245, 0.16)` |
| 正常运行 | `--mint-ink` | `#0F764B` | `#6EE7B7` |

深色保留图标轨、侧栏、画布与输入四阶曜石层级。`--elevated: #1B1F2B` 保留为额外的浮层层级，不给设置内容制造卡片。结构背景禁止使用纯黑。

浅色顶栏为 `--toolbar: rgba(255, 255, 255, 0.9)`。桌面侧栏展开时，设置顶栏透明、无底线，隐藏重复页面名和面包屑，保留导航与实际操作。

浅色和深色均使用 `--card-border: transparent`、`--card-shadow: none`。`--dialog-shadow` 和 `--window-shadow` 只服务真实浮层与窗口。

Kada 紫色占比不超过 5%，用于侧栏 2px 激活条、开启的开关、激活页签、进度填充和拓扑连线。浅色主按钮使用曜石色。薄荷绿表示运行或正常连接，琥珀色表示待补信息或待审批，红色表示失败或破坏性操作。状态同时提供文字或图标。

## 4. 排版、控件与图标

UI 使用系统字体栈。路径、ID、代码和原始表达式使用 `--mono-font`。

| 角色 | 字号与行高变量 | 字重及其他约定 |
| --- | --- | --- |
| 页面标题 | `--font-title`、`--line-title`，22px / 28px | 640，字距 `-0.025em` |
| 分组标签 | `--font-caption`、`--line-caption`，12px / 18px | 600，次级文字色，下方 1px 细线 |
| 设置行标题 | `--font-body`、`--line-body`，14px / 20px | 560 |
| 控件 | `--font-control`、`--line-control`，13px / 20px | 使用原生交互语义 |
| 说明与状态 | `--font-caption`、`--line-caption`，12px / 18px | 次级文字色 |
| 对象详情标题 | `--font-section`、`--line-section`，16px / 24px | 只用于真实对象标题，不用于设置分组标签 |

设置页通过 `--settings-font-*` 和 `--settings-line-*` 映射上述角色。所有字号和行高成对消费变量，禁止裸 px 字号。金额、用量和计数采用 `tabular-nums`。对话与报告正文继续使用独立的阅读排版轴。

- 桌面控件高度 32px，手机端至少 44px。`--settings-radius-control: 7px`，常规控件圆角保持 7–8px。
- 主按钮使用紧凑矩形与 13px 水平内边距，无投影。主操作和空态操作均不用 999px 胶囊。
- 输入框为 `background: var(--panel); border: 1px solid transparent; border-radius: var(--settings-radius-control)`。聚焦后边线切为 `var(--brand)`，填充切为 `var(--surface)`。
- 开关轨道、圆形头像和小状态标签可以保持各自形状，不能据此给普通按钮使用胶囊圆角。
- React 工作台和设置的入口图标遵循第 15 节。返回、关闭、展开等操作符号沿用单线图形并继承 `currentColor`。外部应用和模型厂商图标复用 [brand-icons.ts](src/brand-icons.ts) 与 [provider-brand-icons.ts](src/provider-brand-icons.ts)，保持原色。

## 5. 共享组件与页面骨架

未迁移的 HTML 设置页继续通过 [settings-components.ts](src/settings-components.ts) 组装，样式由 [settings-frame.ts](src/settings-frame.ts) 与 [workspace-settings.ts](src/workspace-settings.ts) 承载。React 设置页的对应规则见第 9–11 节。现有 builder 名称保留，`settingsEmptyCard` 不再表示可见卡片。

| 组件 | 02 方案约定 |
| --- | --- |
| `settingsPageHeader` | 统一标题、说明与操作对齐。 |
| `settingsFormGroup` | 分组标签下接平面细线行。分组无外框、底色和阴影，脚注左对齐。 |
| `settingsSwitchRow`、`settingsLinkRow` | 左文右控。行内边距为 `14px 0`，至少 52px 高，下方 1px 细线。 |
| `resourceListSurface` | 列表直接排在画布上。唯一工具栏采用 `10px 0` 内边距与下方细线。 |
| `masterDetailSurface` | 有对象或正在编辑时展开无外框分栏，左侧 272px 列表用 1px 细线分隔详情。 |
| `settingsEmptyCard` | 空态直接排在画布上。图标为 38px 平面浅填充、9px 圆角，无紫色光晕或投影。 |

单列设置表单、资源列表和空态以 `--settings-reading-width: 740px` 居中。页头与内容齐边，分组间距为 `--settings-group-gap: 34px`。空列表自然收短。

主从页面在 `data-empty="true"` 时隐藏分栏，收回 740px 阅读轴，以顶部细线和单一入口呈现空态。有对象时使用 `max-width: none` 的通栏布局，列表与编辑区之间只保留细线。窄屏按现有响应式边界收为单列。

默认模板不添加 KPI、无用页签或闲置保存栏。每日预算的金额是任务本身，使用四列细线指标带，展示今日已支出、今日剩余、Token 用量与下次重置。下方使用 4px 进度条和凹入式金额预设分段控件。

### 20 页实施状态

以下状态表示本批已完成源码实现、契约/单测与本地无头 Chrome 实机截图验收；真实 Electron 打包及真实账号端到端联调待后续验收。电脑与云电脑入口包含控制和语音两个文档。

| 页面 | 骨架与源码 | 当前状态 |
| --- | --- | --- |
| 应用与工具 | 设置表单 · `src/project-mcp-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 项目模型 | 设置表单 · `src/project-model-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 模型账号登录 | 设置表单 · `src/model-login-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 每日预算 | 设置表单 · `src/daily-budget-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 消息渠道与设备 | 设置表单 · `src/channels-hub-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 长期记忆 | 设置表单 · `src/memory-management-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| Gmail 邮箱事件 | 设置表单 · `src/gmail-watch-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 日历推送 | 设置表单 · `src/calendar-watch-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 应用事件 | 设置表单 · `src/subscription-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 电脑与云电脑 | 设置表单 · `src/cloud-computers-access.ts`、`src/voice-call-access.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 技能目录 | 资源列表 · `src/skills-catalog-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| MCP 连接 | 资源列表 · `src/mcp-connections-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 网页登录资料 | 资源列表 · `src/browser-logins-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 我的助手 | 主从分栏 · `src/project-assistants-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 团队 | 主从分栏与点阵拓扑 · `src/assistant-teams-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 保存的页面 | 主从分栏 · `src/saved-pages-page.ts`、`src/saved-pages-style.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 模板与方法 | 主从分栏 · `src/template-install-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 示范教助手 | 主从分栏 · `src/teaching-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 跨电脑派工 | 主从分栏 · `src/computer-work-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |
| 组织与权限 | 主从分栏 · `src/organization-page.ts` | 已按 02 方案实现并完成本地实机截图验收 |

## 6. 交互与文案

- 选择、创建和审批分别呈现。选择下一步不自动创建任务、定时或权限。保留显式审批区和确认动作。
- 保存栏只在草稿变化、处理中或需要反馈时出现。保留未保存草稿、筛选条件、展开状态和滚动位置。
- 加载、空态、无匹配和错误分别反馈。后台更新不抢焦点，异步结果继续使用现有版本守卫。
- 空态标题陈述当前状态，说明最多一句，提供一个明确主动作。
- 对话的 Thinking 和工具调用分别折叠。待审批和需要人工处理的失败直接可见。
- 不从耗时虚构进度，不凭模型文本宣称已写入或已核验。
- 主界面使用对象、状态与动作的自然名称。存储路径、哈希、内部修订和原始错误留在详情。Bitwarden 显示为「Bitwarden」，审批主体显示为「你」。
- 不新增刷新按钮。后台同步沿用现有机制。

## 7. 响应式、无障碍与动效

浅色与深色共用 DOM。正文保持足够对比度，状态不能只靠颜色。保留键盘、标签、ARIA、焦点环、Escape 关闭与焦点回交。

分栏容器保持 `min-width: 0` 与 `min-height: 0`。列表、详情、代码和预览按各自边界滚动，避免横向撑开主壳。手机端预留 `env(safe-area-inset-bottom)`。

动效只解释状态或结构变化，持续时间小于 300ms。输入、筛选和键盘响应即时完成。响应 `prefers-reduced-motion`、`prefers-contrast` 与减少透明度偏好。

## 8. 实现与维护入口

| 内容 | 单一真相与护栏 |
| --- | --- |
| 浅深色颜色和浮层阴影 | [src/web-theme.ts](src/web-theme.ts) |
| 字号与行高 | [src/web-typography.ts](src/web-typography.ts)、[test/web-typography.test.ts](test/web-typography.test.ts) |
| HTML 组件与设置布局 | [src/settings-components.ts](src/settings-components.ts)、[src/settings-frame.ts](src/settings-frame.ts)、[src/workspace-settings.ts](src/workspace-settings.ts) |
| 设置首页与导航 | [src/product-ui-style.ts](src/product-ui-style.ts) |
| 20 页布局、颜色、排版和结构契约 | [test/settings-consistency.test.ts](test/settings-consistency.test.ts) |
| 品牌与厂商 SVG | [src/brand-icons.ts](src/brand-icons.ts)、[src/provider-brand-icons.ts](src/provider-brand-icons.ts) |

只有跨页面约定变化时更新本文。历史原型留在归档中，不进入生产代码或测试依赖。

## 9. React 设置迁移 · Milestone 1

> 第 9–13 节为迁移时的历史记录。旧尺寸、色值与当时的截图仅描述对应里程碑；新页面使用第 14 节。

`web/` 独立使用 React 19、Vite 与 Tailwind CSS v4，产物为 `dist/web`。应用与工具、我的助手、每日预算共用 React Router 的 `SettingsShell`；其余目录入口继续返回原工作台。后端仍拥有全部 JSON API、项目范围和 owner 权限。一次性 hash 票据先清除地址栏再交换，三个页面使用各自原有 sessionStorage 键；跨页只通过缓存的对应令牌或原工作台 links/session 链路取得权限。预算令牌不充当项目令牌。

本批 React token 由 `web/src/styles/index.css` 维护：浅色画布 `#FFFFFF`、侧栏 `#F7F8FA`、细线 `#ECEEF2`、正文 `#111318`、品牌 `#7040BF`；深色按 `#0D0F14 → #13161E → #1A1E28 → #232836` 排列画布、侧栏、输入和细线，品牌 `#8C62E0`。旧 HTML 主题继续由原文件维护。颜色使用约 90/8/2 的克制比例，普通内容无卡片和阴影。

React 设置壳使用 56px 产品轨、232px 可搜索目录和 48px 面包屑栏，单列正文保持 740px 阅读轴，助手主从分栏在桌面使用 272px 列表。外边距 24–36px 大于组内 12–16px 间距，留白优先；标题 22px、章节 15px、正文 14px、控件 13px、说明 12px，预算主金额 28.8px 为说明的 2.4 倍。数字统一 tabular-nums。分段轨道半径 10px = 内按钮 7px + 3px 内边距。

动作采用 240ms 阻尼曲线，按压缩至 0.97 并用 80ms 到位；首屏分组按 40ms 递增揭示，最大延迟 160ms。路由 140ms 淡入，弹窗 220ms 进入、150ms 退出；复制按钮在原位置显示 1.8 秒“已复制”，固定最小宽度。所有动效响应减少动态偏好。滚动容器使用 `scrollbar-gutter: stable`。异步保存使用 sonner，未保存草稿保护路由切换、返回和离开页面。

未构建 `dist/web/index.html` 或显式传入 `?legacy=1` 时，三个原 HTML 页面自动接管。Windows 暂存脚本只在已有前端产物时复制 `dist/web`，不改变现有后端构建命令。当前 Milestone 1 的构建、单测、无头 Chrome 5 门验收与实拍截图以 `.harness/react-vite-migration-20261211/REPORT.md` 的实际证据为准；源码实现、本地实机验证、真实 Electron 打包与真实账号验收仍分别报告。

## 10. React 设置迁移 · Milestone 2

模型、长期记忆、MCP 连接、模型账号登录和团队加入同一个 React 设置壳，共八个路由；页面经 `React.lazy` 与 `Suspense` 按需加载。全部八页保留缺少前端产物和 `?legacy=1` 的原 HTML 回退。Vite 开发代理仅转发各页原 API 前缀。

模型目录使用搜索、横向供应商筛选与细线选项，成功检查连接后才可保存。记忆的记录规则、已保存/待审核页签、纠正与遗忘均使用平面布局。MCP 连接使用披露详情，保持启用工具与逐次批准两个独立保存边界。模型登录使用原 Cookie 协议，设备码及授权地址的复制按钮在原位置反馈 1.8 秒，不把凭据写入会话存储。

水平设置页签根节点统一为纵向布局，页签条在上、内容在下；不依赖单个页面的补丁来确定方向。手机抽屉使用原 Dialog 的焦点和退出动画，目录切换保持单文档导航。项目令牌、全局连接令牌与登录 Cookie 分别保有原范围；项目工作台不隐式获得全局 MCP 管理授权。

团队成员视图保留点阵画布、协作中心、左右专家节点和实测节点位置生成的三次贝塞尔连线。成员节点显示原修订对应的模型、能力与运行状态，点击进入相应成员派工。工作、提问、流程审批与日程继续呈现其真实状态和执行结果。普通设置区无卡片和阴影；拓扑节点的表面不扩散到列表、审批和表单。

团队流程画布与日程编辑器复用现有成熟执行代码，通过静态模块和局部 DOM host 接入 React，保留连线、绘画、节点设置、观察条件及原请求恢复协议。React 管理其生命周期、项目数据、导航和未保存保护；无 iframe、运行时代码求值或额外 Agent 基础设施。源码和许可证追溯见 `.harness/react-vite-migration-20261211/BATCH2-SOURCES.json`，本地验收结论与 15 张浅色/深色/手机截图以 `REPORT-BATCH2.md` 的证据为准。

## 11. React 设置迁移 · Milestone 3

网页登录资料、技能目录、模板与方法、保存的页面、消息渠道与设备、组织与权限加入设置壳，共十四个按需加载路由。每页保留原会话存储键、项目票据、Host/Origin 检查、修订号与请求回执；`?legacy=1` 和缺少前端产物继续使用原 HTML。

网页登录资料使用「已保存资料 / Bitwarden 连接 / 填充审批」页签。账号、密码和 Bitwarden 会话密钥只在表单与原请求的内存中存活，不进入 URL、日志或浏览器存储。恢复待确认保存时沿用原元数据、请求编号和回执，不自动重复填充。审批主体为「你」。删除使用共享 AlertDialog。技能目录保留全部、已启用、未启用及来源筛选，详情展示接口提供的说明、版本与来源。渠道页保留七种即时通讯、手机与语音指引和配对设备名单，使用原品牌图标；当前接口只提供查询，不展示虚假的配对或撤销按钮。

模板、页面和组织的目录与外壳使用 React，保留 272px 细线分栏，空态收回 740px 阅读轴。成熟版本计划、权限表单、页面协作与 JSON 草稿编辑器通过 `AssetDetails` 的专属 DOM host 复用静态模块。生成入口为 `.harness/react-vite-migration-20261211/port-asset-editors.ts`。React 拥有授权请求、挂载与销毁、草稿/忙碌保护、AlertDialog 和复制控件；内部编辑器保留原业务协议，不是完整的声明式 React 重写。复制邀请和分享链接均使用 1800ms 原位反馈。每个编辑区只保留一个实际可见的主操作。

保存页面继续使用原 `/page-preview` 隔离文档及其 CSP。SPA 从任意入口都可无刷新进入页面预览，因此共享壳允许 `frame-src 'self'`，并保持 `frame-ancestors 'none'`、`object-src 'none'` 与禁止运行时代码求值。评论、数据代次、原草稿和三方合并规则不变。待处理修订通过原协作跟随机制调用已有逐请求读取 API，核对 Pi 的实际交付后进入草稿预览；显式发布才产生新页面版本。

本批继续使用第 9 节的 React 浅深色 token 与平面布局。手机输入使用集中定义的 16px / 24px 字号角色。来源与改编摘要见 `BATCH3-SOURCES.json`；构建、单测、十四路由无刷新导航及十八张浅色/深色/手机实拍证据见 `.harness/react-vite-migration-20261211/REPORT-BATCH3.md`。本地测试不代表真实外部账号或打包桌面验收；本批不提交、不推送、不打包安装器。

## 12. React 设置迁移 · Milestone 4 · 20/20 Settings SPA Complete

最后六页接入同一个按需加载的 React 设置壳：跨电脑派工 `/computer-work`、云电脑 `/cloud-computers`、应用事件 `/app-subscriptions`、Gmail 邮箱事件 `/gmail-watches`、日历推送 `/calendar-watches`、示范教助手 `/teaching`。共二十个路由，十八个设置目录入口全部可以在工作台会话内无刷新切换；MCP 连接和云电脑是两个关联入口。每个入口保留原 Host/Origin 检查、独立票据/会话、`?legacy=1` 和缺少前端产物时的原 HTML 回退。

应用事件、Gmail、日历与示范使用声明式 React。订阅与通知保留搜索、状态筛选、来源配置、明确的生命周期确认和原请求回执；Gmail 与日历继续读取原日志格式及 canonical 指纹，不自动替换未知请求。字段映射继续使用 JSON Pointer，应用接收过滤条件继续使用点分路径。三个事件入口的 notify 动作不再传入原生服务禁止的任务 overlapPolicy；task 动作的 skip、明确预算与修订检查保持原样。同步后的订阅详情从当前目录状态取值，接收计数和状态与列表一致。

跨电脑派工与示范目录在有对象时使用 272px 细线主从分栏，空态回到 740px 阅读轴；云电脑、应用事件、Gmail 与日历保持 740px 单列。电脑连接、原生端名册、钥匙/身份恢复、派工文件收回和云电脑控制面继续复用成熟静态模块，生成入口为 `.harness/react-vite-migration-20261211/port-computer-editors.ts`。React 的 `AssetDetails` 管理局部 DOM host、授权请求、销毁、草稿/忙碌保护、AlertDialog 与 1800ms 复制反馈；内部控制面并非完整声明式 React 重写。运行或未知的云进程只在页面可见期间经已有 status 端点跟随，离开时清理请求与定时器。

电脑进入云电脑时先调用原 `/computer-work/cloud-link`，在内存中校验同源和精确目标路径、交换云电脑的一次性票据，再由 React Router 导航。不会用电脑令牌代替云电脑令牌。独立云桌面 viewer、noVNC 中继与语音文档保持原实现。示范继续消费原 frameId，敏感输入默认开启；停止、回交、审阅与显式 Skill 保存使用原后端协议。

本批沿用第 9 节纯白/曜石画布、平面细线、22px 标题、tabular-nums、单一可见主操作和减少动态偏好。前后端构建、68 项相关回归、真实本地 Chrome 的六页流程、十八目录同 boot ID 切换及十八张浅色/深色/手机截图见 `.harness/react-vite-migration-20261211/REPORT-BATCH4.md`。来源与许可证 SHA-256 见 `BATCH4-SOURCES.json`。当前结论为源码、构建产物与本地协议验收完成；真实外部账号、在线模型及打包桌面仍须分别验收。本批不提交、不推送、不打包安装器。

## 13. React 主工作台迁移 · Milestone 5 · 22/22 Full React SPA Complete

`/workbench`、`/workboard` 和二十个设置入口共用同一文档。`ProductShell` 持有固定 56px 产品轨、手机五项底栏、主题和按需加载的命令面板。工作台聊天上下文侧栏为 240px，工具栏为 48px，对话阅读轴为 760px。Cmd+K、Ctrl+K 和搜索按钮查找会话、工作台视图与全部设置入口。设置页继续沿用原未保存修改、忙碌和离页保护。

浅深色沿用第 9 节 React token。动态使用纯画布、宽留白和 1px 细线；聊天结果、工作项分组、点子、跟进、资源、面板和设置首页无浮动卡片和内容阴影。真实命令面板、弹窗和临时抽屉允许浮层阴影。手机命令面板完整位于视口内，输入区的附件、语音、发送动作保持紧凑单行。`data-disabled="false"` 不触发禁用透明度。弹窗进入 220ms、退出 150ms，按压缩至 0.97/80ms；数字和滚动继续采用 tabular-nums 与 stable gutter，响应减少动态偏好。

成熟交互通过 `port-workbench.ts` 生成静态模块，由 React 页面拥有专属 DOM host 和生命周期。原审批、方案确认、终端专属凭据问题、队列、文件/语音、交付与报告、日程、看板请求/版本回执和手机账户授权继续使用原 API；内部控制面并非完整声明式 React 重写。离开时清理监听、请求、计时器、观察器、录音和视频。来源与摘要见 `BATCH5-SOURCES.json`。

Thinking 和工具调用分别折叠，来自 Pi 原会话条目，保留记录顺序并遮盖凭据。新会话的助手、模型与思考强度固定到原会话，重试沿用原请求身份。选择下一步、打开日程或文件预览不会批准执行；revision/digest/stateVersion/orderVersion 边界不变。

一次性 hash 在挂载前清除；跨设置和看板只在内存交换精确目标票据，普通看板不会复用旧的 manageSharing 权限。22 个入口保留 Host/Origin、独立会话、`?legacy=1` 与缺包 HTML 回退。同文档可达的麦克风、同源视频和隔离预览由共享文档策略提供，相机和定位禁用；数据访问仍由每个原 API 授权。

实际构建、回归、同 boot ID 导航、真实本地 Pi 工具流程、独立授权管理与十八张浅色/深色/手机截图以 `.harness/react-vite-migration-20261211/REPORT-WORKBENCH.md` 为准。在线模型、外部账号、实际语音服务和 Electron 安装器不属于本地脚本验收结论。本批不提交、不推送、不打包。

## 14. 工作台内容页与操作层级

工作台沿用 Muse 参照确定的导航、聊天历史栏与阅读轴。按钮、选择、开关、弹窗与空态复用现有 Rakazo / Base UI 组件。桌面内容操作和分段轨道至少 36px，手机主操作和图标热区至少 44px，输入使用原 16px 角色。点子的次级操作在桌面悬停或键盘聚焦时显示，在窄屏与触屏上常显。

首次进入空目录时，先说明会在这里看到什么，提供主操作和相关场景。资源库和跟进的示例只解释用法，不模拟真实交付或日程。筛选无匹配提供清除并把焦点归还搜索框。真实动态、已喜欢内容和关联交付保留，仅将明确的系统无内容日报合并进空态。

聊天、动态、搜索、点子、资源库、任务和日历、跟进、工作面板、报告及设置共用语义颜色。桌面工作台保留 64px 产品导航轨，进入设置后收起，手机使用五项底栏。警告、失败与审批保留明确文字。

- 浏览页与任务页的画布和页头见第 16 节。侧栏占用空间后按实际内容宽度收拢，手机顶部为角落工具预留空间。
- 标准行按 40px 图标列、20px 列距、17/28px 主文字、14/24px 摘要排布。集合页首次使用的引导共用 [CollectionStart](web/src/components/workbench-native/CollectionStart.tsx)。任务页保留原 DOM 控制器和新建入口，复用[引导卡片样式](web/src/components/workbench-native/collection-start.css)。筛选无结果、局部无记录和详情未选中时继续使用紧凑的 `PageEmptyState` 或任务页对应状态。
- 设置目录和设置首页使用同一份导航数据。设置界面的尺寸以第 15 节为准。聊天消息与输入各用 674px 和 848px 阅读轴，页头给状态与操作分列，长状态可换行。

原发送、审批、预算、通话、日程与核验文件身份沿用现有协议。来源见 [内容页来源账本](third_party/Workbench/CONTENT-UI-SOURCES.md)。本批已完成前端构建、隔离环境布局与关键交互验收，详见[验收记录](.harness/alignment-acceptance-20261213/REPORT.md)。真实外部账号、通话和桌面安装包另行验收。

## 15. React 设置 · 方向 A（Linear / Cursor）

外观与 20 个设置入口共用 [SettingsShell](web/src/components/settings/SettingsShell.tsx)。颜色和字体见 [index.css](web/src/styles/index.css)，布局见 [分组与空状态](web/src/components/settings/settings-surface.css) 和 [目录与外观](web/src/components/settings/preferences.css)。

桌面设置使用沉浸式双栏。左侧 232px 目录提供搜索、折叠和返回工作台，外层产品轨占 0px。右侧 Bento 画布居中，阅读宽度上限 860px，主从编辑器可扩到 1040px。主卡和辅助卡按 1.45∶1 分配空间，内容区宽度不超过 680px 时上下排列。模型详情、账号登录和应用绑定在原页右侧打开 480px 滑出抽屉，手机铺满屏幕。抽屉内独立滚动，关闭后回到原操作。

### 15.1 目录和页内导航

[目录数据](web/src/components/settings/directory.ts) 将 21 个可直接打开的目标归入 11 个设置中心。桌面 1440 × 900 下，默认目录连同搜索框、分组标题同时可见，目录导航的 `scrollHeight` 不超过 `clientHeight`。较矮窗口、放大字体和搜索结果保留滚动能力，手机单独显示目录并提供返回入口。

| 设置中心 | 按显示顺序保留的目标键 |
| --- | --- |
| 外观 | `appearance` |
| 模型与用量 | `model`、`modelLogin`、`dailyBudget` |
| 我的助手 | `assistants` |
| 团队协作 | `teams` |
| 长期记忆 | `memory` |
| 应用与能力 | `mcp`、`connections`、`skills`、`templates` |
| 网页与资料 | `logins`、`pages` |
| 消息渠道与设备 | `channels` |
| 自动化与事件 | `subscriptions`、`gmailWatches`、`calendarWatches` |
| 远程与桌面 | `computers`、`cloudComputers`、`teaching` |
| 组织与权限 | `organizations` |

侧栏用单色线条图标区分 11 个中心。当前行以浮起的中性色底、600 字重和 3px 强调线标识。强调线距上下边缘各 7px，避开圆角。键盘焦点另有可见轮廓，折叠按钮平时透明。

中心入口指向首个目标。五个多页中心通过 [SettingsPageHeader](web/src/components/settings/SettingsPrimitives.tsx) 显示中心名称和 `SettingsHubNav` 分段控件。浅凹槽内的浮起选项用 `aria-current="page"` 标记当前目标。窄屏只在控件内横向滚动，选中项保持可见。渠道、登录资料等页内筛选与这些路由分开处理。

搜索仍覆盖全部 21 个目标。深链、工作区范围、独立票据与未保存修改保护沿用原入口。跳转用 `useSettingsLinks` 或原有票据交换流程，MCP 连接保留终端管理链接的要求。

### 15.2 首屏密度与空状态

- 在 1440 × 900 的首屏，引导型空页的有效内容目标约为视口高度的 52%–82%。从标题到最后一个实际内容区测量，排除外壳和底部内边距。长目录、表单和明细自然滚动。避免只在顶部放一条提示、下方留空超过四分之三，也不靠固定高度、空占位或虚构统计填充。
- 整页无记录时，`GuidedEmptyCanvas` 用图标、标题、一行提示和主操作引导首次使用。相关入口放在旁边的 `SettingsGuideGrid`，按内容组成两列或通栏。只在数量影响下一步时显示计数。
- 标题和分段控件能说明用途时省去副标题。每条 `SettingsGuideCard` 说明不超过 16 个字符，桌面自然排成一行。避免多行灰色教程，授权、费用、错误和恢复信息完整显示。
- **产品文案与技术细节分层（Product Copy & Progressive Technical Disclosure）**　主卡只说明用途、当前状态和下一步，使用简明自然的中文。主卡不展示 JSON、`harness.config.json` 等内部文件名、环境变量名、配置键或 MCP 工具标识。点击操作后在 `SettingsSlideDrawer` 中展示两到三步指引，将准确字段、凭据存放说明与可复制片段放进默认收起的「配置文件参考（高级）」。渠道用「配置文件字段（高级）」，应用绑定用「配置要求」。
- 有真实配置时用 `SettingsStatusGrid` 和 `SettingsMetricCard` 汇总状态与快捷入口。首次配置必读的说明直接展开，长参数或高级选项按需披露。手机卡片改为单列，操作允许换行。筛选无结果保留原筛选和清除操作，错误、审批及待恢复操作优先显示。

### 15.3 视觉与操作

- **表面与间距**　浅色画布、卡片、侧栏依次为 `#FAFAFA`、`#FFFFFF`、`#F4F4F5`，深色依次为 `#0D0E11`、`#15171C`、`#111216`。桌面页顶留 36px，页头后留 20px，组间 22px，Bento 卡间 14px。普通行至少 60px。
- **字阶与控件**　西文优先 Inter，中文回退至苹方、思源黑体或微软雅黑 UI。页面标题 24/32px，标题字重 600、字距 −0.015em。行标题 14/20px、字重 500，控件 13.5/20px，说明 13/19px。文本输入和下拉选择框用 1px 描边、8px 圆角和 36px 桌面高度。手机输入 16px，主要操作热区至少 44px。
- **抽屉与渠道**　抽屉标题和底部操作固定，中间内容独立滚动。即时通讯渠道按国内与国际分组，桌面双列、手机单列。配置说明与环境变量名称放在渠道详情抽屉。
- **图标与状态**　产品入口沿用 [KadaIcon](web/src/components/ui/kada-icon.tsx)。[ProviderMark 与 AppBrandMark](web/src/components/settings/ProviderMark.tsx) 保留真实品牌图形，以品牌色轻染 32px 或 36px 圆角底座。未知服务沿用通用图形，名称和状态始终用文字标明。
- **操作**　一个工作区只突出一个主要动作。`default` 和 `data-primary="true"` 用于创建或提交，浅色为石墨实底，深色反转。编辑器接管提交后，页头创建按钮退为 `outline`。检查、管理与复制使用 `outline`，取消、清除筛选和可点行使用 `ghost`。删除、解除绑定与停止操作单独使用 `destructive`。键盘焦点和选中状态使用强调色。
- **图标来源**　保留原有 [PNG](web/src/assets/kada-icons)、[Lucide 出处](third_party/Lucide/kada-icons.json) 与 [像素伙伴原稿](docs/brand/kada-icon.svg)。
- [页面地图和本地验收](.harness/settings-mac-rollout-20261213/MAP.md) 使用隔离示例数据，仅说明页面显示、导航与特定交互；真实账号和外部业务操作需单独验收。

### 15.4 预算仪表（Precision Instrument）

- [支出与重置周期](web/src/components/settings/BudgetSummary.tsx) 使用等宽数字，美元符号、整数、小数按同一基线分级。零支出显示 `$0.00`，不足一美分显示 `< $0.01` 并补充实际金额。Token 数与重置倒计时同卡，按服务端下次重置时间更新 24 小时刻度。点击时区打开搜索抽屉，保存前倒计时仍按原时区计算。
- [PrecisionMeter](web/src/components/settings/SettingsPrimitives.tsx) 将预算分为 28 段微刻度，模型摘要用 20 段。不限时显示计费状态，设限后才显示百分比和进度语义。未使用时保留空刻度，达到 80% 提醒，达到上限时以错误色和文字提示。
- [每日预算](web/src/pages/DailyBudgetPage.tsx) 只用一组「不限、$2、$5、$10、$20、自定义」切换限额。仅自定义显示 USD 输入框。选择后同步预览上限、进度与余额。浮动栏内可放弃或保存金额和时区，恢复原值时撤去提示。

### 15.5 工作台新会话

问候语、多行输入卡和三个起步建议居中排列。建议只填入草稿，用户可修改后发送。有消息后输入框靠底，原有快捷键、附件、语音和通话入口保持不变。历史按钮静止时透明，工作区名称与文件夹图标放在会话侧栏底部。

## 16. 工作台六个主视图 · 方向 A（Linear / Cursor）

桌面内容画布居中，最大宽度 960px，顶部留 28px，页头之后留 22px。标题 24/32px、字重 600、字距 −0.02em，手机改用 22/28px。桌面角落工具使用 32px 透明按钮，悬停时显示浅底。

[首次使用引导](web/src/components/workbench-native/CollectionStart.tsx) 与任务看板共用 1.45∶1 的双栏布局。左卡放 36px 图标、一行说明和主操作，右列用 30px 图标和短句介绍场景。只有可点击的卡片显示箭头。内容宽度不超过 680px 时改为单列。

| 页面 | 首屏与操作 |
| --- | --- |
| 工作面板 | 待我处理、正在进行、待办任务、最近交付四项始终显示真实数量。点击可定位列表、查看空状态提示或打开看板。 |
| 动态 | 已保存的每日简报时间或「简报偏好」打开原偏好面板。「生成动态」直接刷新内容。 |
| 跟进 | 常显状态筛选和新建入口，来源会话数决定能否创建。 |
| 资源库 | 常显全部、页面、文档、图片四类，存在交付或已筛选时显示搜索。 |
| 点子 | 研究与写作、工作与计划各占一行三张卡，窄屏减至两列或一列。使用起点填入草稿，更多菜单保留复制入口。 |
| 我的任务 | 列表与日历用分段按钮切换。新建任务和更多菜单在空列表中仍可用。 |

### 16.1 会话与交付

- 侧栏按待处理、进行中、最近和归档分组。单行标题与相对创建时间分列，选中行用中性底色和左侧直线。用户气泡宽度不超过 78%，正文 14px、行高 1.6。助手正文 14.5px、行高 1.7。表格和代码各自横向滚动，代码顶栏保留语言和复制。贴底输入卡圆角 14px，桌面操作按钮 32px。
- 工具批次收起时显示步骤数。展开后用竖线连接中文动作和摘要，工具名、参数与输出放入步骤详情。方案卡突出状态、交付文件和预算，验收标准可展开。提问用编号选项，允许另行输入。审批卡直接展示连接、工具、完整参数、工作区、单次授权范围和有效期。
- 工作面板在四项指标下分列展示会话、交付与日程。动态将未读通知、简报与文章分区。聊天、工作面板和资源库共用文件卡，文件类型、核验状态与可用的字节数随文件展示。资源库按可用宽度排一至三列，保留来源会话和交付时间。

### 16.2 任务与报告

- 任务列表将标题与一行说明、助手、优先级、截止时间分列。紧急用玫红，高用琥珀，中和低用不同深浅的中性色，保留文字。月历从周一开始，今天加圆环。宽度不足 716px 时，日期标记可定位到下方完整日程。新建与编辑弹窗分为标题、可滚动表单和底部操作区。
- 报告保留返回、下载与打印。24px 标题下依次放摘要、章节、正文和图表。条形图使用同一上限与等宽数字，仅强调项使用品牌色。数据表采用浅色表头和交替行底色。来源核验卡在宽屏随滚动停靠，窄屏接在正文后，核验通过与不可用分别标识。
