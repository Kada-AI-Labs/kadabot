# Agent Note: React 设置页渐进接管

Status: implemented

## Problem

应用与工具、我的助手和每日预算需要共用 React 控件、草稿保护和无刷新导航，同时保留本机项目授权、owner 预算隔离与旧 HTML 入口。现有页面的接口已经覆盖业务，不需要新增 Agent 或存储运行时。

## Decision

`web/` 使用独立依赖锁和 Vite 产物，`src/web-spa.ts` 接管二十二个已有页面的 HTML 和 `/assets/*`：十八项目录入口，MCP 连接与云电脑两个关联入口，以及工作台与工作看板。每个 access handler 在原 Host/Origin 检查后尝试提供 SPA；缺少 `dist/web/index.html` 或 `?legacy=1` 时执行原 HTML 分支。JSON API 和票据服务继续归原 access 模块所有。页面使用 React.lazy 与 Suspense 分包。

浏览器沿用各 Bearer 页原有的 sessionStorage 键。工作台权限沿原 `kada.workbench` 令牌调用 `/workbench/links/<key>`，再交换目标页的一次性票据。项目令牌不转作预算或全局 MCP 令牌；工作台目前没有全局 MCP 授权，连接管理只复用已有的独立连接会话。模型账号登录单独消费 `id:token`，使用原 HttpOnly、SameSite=Strict Cookie，不转存为 Bearer。已配置的公开 HTTPS 登录域名继续通过原 Host/Origin 检查，静态资源只接受该明确配置域名，Cookie 保留 Secure。

团队的列表、拓扑、派工、提问与审批使用 React。成熟流程画布和日程编辑器以静态 ES module 复用，React 只为其专属 DOM host 提供挂载、更新、销毁、请求与草稿回调。生成入口为 `.harness/react-vite-migration-20261211/port-team-editors.ts`，保留连线/绘画与原日程请求回执、重试、退休协议。浏览器不执行代码字符串，不加载旧页面 iframe。后续按子视图替换为声明式 React 时仍需保持这些协议。

网页登录资料、技能目录和渠道使用 React 表单与列表。模板版本、组织权限和保存页面的协作/数据编辑器继续采用静态模块，目录与授权归 React，内部成熟协议归独立 DOM host。生成入口为 `.harness/react-vite-migration-20261211/port-asset-editors.ts`。`AssetDetails` 收拢请求、生命周期、草稿保护、复制与破坏性确认；旧全局 DOM 查询和页面认证启动代码不进入共享壳。浏览器类型使用 JSON 视图投影，不引入整套 Node/Pi 运行时类型依赖。

网页登录的待确认记录沿用原 `kada-login-intent:<workspace>` 字段，存储元数据和请求编号，账号、密码、Bitwarden 会话密钥只在内存中存活。组织与模板继续使用原待续请求键。保存页面保留原源版本、数据代次和本机草稿并发检查，不自动迁移旧草稿。共享壳允许 `frame-src 'self'`，使从任意 SPA 入口进入的原隔离预览可工作；`frame-ancestors 'none'` 与预览端点自身的 sandbox/CSP 不变。待处理页面修订在原协作跟随中读取已有逐请求 API，让 Pi 的已核验交付进入 ready 状态；只有用户显式发布才产生页面新版本。

应用事件、Gmail、日历与示范使用声明式 React。Gmail 和日历的 `useWatchIntents` 保留各自原日志格式、指纹、请求编号、回执身份/修订检查及跨页存储竞争守卫。读取未知结果、续办同一内容和结束本机等待分别保留，未知登记不会自动换编号重发。示范继续消费原桌面 frameId，敏感输入只留在短期内存，停止后审阅并显式保存原 Skill。三个事件入口只在 task 动作设置 overlapPolicy skip；notify 继续接受原 JSON，但不向原生服务传递其明确禁止的任务选项。真实服务回归覆盖创建和重放，避免仅用替身绕过原生校验。

电脑连接、钥匙/身份恢复和云电脑的复杂控制面使用 `.harness/react-vite-migration-20261211/port-computer-editors.ts` 生成静态模块，继续复用 `AssetDetails` 的授权、取消、草稿保护、AlertDialog 与复制控件。派工目录使用 272px 细线分栏。云电脑仍在 740px 阅读轴上，运行或未知进程通过已有 status 端点随当前可见页面读取；离开时清理定时器和请求。电脑到云电脑先调用原 `/computer-work/cloud-link`，在内存里交换精确目标的一次性票据，再由路由跳转。独立远程画面与 noVNC 文档不进入本次迁移。

助手保存继续携带修订号与相同重试请求 ID；路由切换、对象切换与关闭页面保留未保存保护。头像需要容纳原 64 KiB 二进制上限的 Base64，请求体入口只对项目助手扩大至 128 KiB。

`ProductShell` 持有一个不会随页面销毁的 56px `ProductRail`、手机底栏、主题和按需加载的 `CommandPalette`。设置、工作台与看板都经 React Router 切换；命令面板复用固定提交的 Rakazo command/input-group 和 MIT cmdk 1.1.1。设置的原 `useBlocker`、beforeunload 与表单守卫继续管理离开行为。工作台与看板分别由 React 页面持有专属 DOM host，通过 `port-workbench.ts` 静态生成成熟控制器和可信初始标记；审批、队列、提问、日程、交付与看板保存回执不另行重写。每个 host 自己清理全局监听、媒体查询、定时器、观察器、录音、视频和未结束的 fetch。浏览器不求值代码字符串；内部控制面仍是原 JavaScript，不是完整声明式 React 重写。

工作台与看板的一次性票据在 React 挂载前取走并清除 hash。跨设置链接只在内存交换精确目标的原票据；模型登录票据在短期内存交给原 Cookie 协议。正常工作台进入看板时获取普通会话，不复用之前存下的 manageSharing 令牌；授权管理仍只能使用独立入口。共享文档允许同源媒体、隔离预览和用户主动发起的麦克风访问，禁止相机与定位；任意设置入口都能无刷新进入工作台，因此这些文档能力统一出现在二十二个入口。数据权限继续由每个原 API 的独立会话决定。

React 整体移除离开的 DOM host，不在中止回调结束前主动清空其私有子树，避免迟到回调查找已清空节点。挂载生命周期取消原链接请求并拒绝迟到导航，已销毁的 document 适配不再更改全局标题。真实网络延迟下离开工作台的 Chrome 场景覆盖这一边界。

聊天的模型与思考强度通过原 Pi 模型校验和会话配置固定，并进入既有创建指纹，使用相同请求 ID 更换选择会冲突。Thinking 和工具记录来自安装的 Pi 1.4.0 原会话条目；最多投影六十项，裁剪并沿用凭据遮盖，不传隐藏签名。公开消息与原历史分页不改。原 Markdown 渲染器继续转义 HTML、移除主动链接和远程图片。

Rakazo 的 Apache-2.0 UI 基础来自固定提交，逐文件原始/适配后摘要见 `third_party/Rakazo/UI-WEB-SOURCES.json`。本次不读取或移植 nanoMuse 和 duskbot。React 的颜色与控件样式归 `web/src/styles/index.css`，旧 HTML 的变量归属保持原有约定。

## Alternatives considered

- 一次替换所有设置页能统一代码，但会扩大迁移和验收范围。按三页、五页、六页、六页的既定批次接管，每批保留已有 HTML 的显式和缺包回退。
- 复用一个跨页令牌可减少交换次数，但会混合项目设置与账户预算范围。继续复用原独立票据/会话服务。
- 把整个 Rakazo 应用接入可直接复用其导航和状态管理，但会带入另一套身份与后端。只移植 UI 基础和已记录的布局模式。
- 全部重写成熟编辑器能统一 React 声明式状态，但会重新实现画布操作、版本计划、权限守卫和未知保存结果恢复。继续复用其静态执行代码，先保持完整能力，再逐个替换内部子视图。

## Consequences

源码、后端构建和前端构建分别存在；只构建后端仍能运行旧页，Windows 暂存复制已有前端产物。实际构建和本地真实浏览器证据分别见 `.harness/react-vite-migration-20261211/REPORT.md`、`REPORT-BATCH2.md`、`REPORT-BATCH3.md`、`REPORT-BATCH4.md` 与 `REPORT-WORKBENCH.md`。静态移植的编辑器与控制器内部保留原 JavaScript，其类型边界在 TypeScript 适配器声明，交互由真实浏览器验证；这些内部视图仍需单独维护，生成脚本使来源和修改可重现。以后逐个改为声明式组件时仍需保持原请求回执与授权边界。本批明确授权构建与测试，不代表真实在线模型、真实账号或安装器完成验收；不提交、不推送、不打包安装器。

## Related decisions

Workbench 的静态控制器由[原生 React 工作台](2026-12-11-native-react-workbench.md)部分取代；Workboard 与设置编辑器仍遵循本篇原有移植边界。

与[原设置组件归属](2026-12-11-settings-design-contract.md)部分重叠：原规则继续约束回退 HTML，本篇拥有二十二个 React 路由的接管与回退边界。与[Amuse 前端来源](../feature/2026-12-03-reference-frontend.md)部分重叠：继续使用已批准的产品轨和路线切换模式，其数据和 Agent 运行时不迁入。
