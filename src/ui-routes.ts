// Shared by the server, the Vite proxy and React. Management links have their own server-rendered handlers.
export const settingsRoutes = {
  mcp: { path: '/project-mcp', title: '项目工具', storage: 'kada-project-mcp-session' },
  skills: { path: '/skills-catalog', title: '技能', storage: 'kada-skills-catalog-session' },
  dailyBudget: { path: '/daily-budget', title: '每日预算', storage: 'kada-daily-budget' },
  model: { path: '/project-model', title: '模型', storage: 'kada-project-model-session' },
  memory: { path: '/memory-management', title: '长期记忆', storage: 'kada-memory-management-session' },
  connections: { path: '/mcp-connections', title: 'MCP 连接', storage: 'kada-mcp-connections-session' },
  modelLogin: { path: '/remote/model-login', title: '模型账号登录', storage: 'kada-model-login-active' },
  logins: { path: '/browser-logins', title: '网页登录资料', storage: 'kada-browser-logins' },
  templates: { path: '/template-installs', title: '模板与方法', storage: 'kada-template-installs' },
  pages: { path: '/saved-pages', title: '保存的页面', storage: 'kada-saved-pages' },
  channels: { path: '/channels', title: '消息渠道与设备', storage: 'kada-channels-hub-session' },
  computers: { path: '/computer-work', title: '跨电脑派工', storage: 'kada-computer-work' },
  cloudComputers: { path: '/cloud-computers', title: '云电脑', storage: 'kada-cloud-computers' },
  subscriptions: { path: '/app-subscriptions', title: '应用事件', storage: 'kada-subscriptions' },
  gmailWatches: { path: '/gmail-watches', title: 'Gmail 邮箱事件', storage: 'kada-gmail-watch-session' },
  calendarWatches: { path: '/calendar-watches', title: '日历推送', storage: 'kada-calendar-watch-session' },
  teaching: { path: '/teaching', title: '示范教助手', storage: 'kada-teaching' },
} as const;
export type SettingsRoute = keyof typeof settingsRoutes;
export const appPaths = ['/workbench', '/workboard', ...Object.values(settingsRoutes).map(route => route.path)];

export type Panel = { key: SettingsRoute | 'appearance'; label: string; keywords: string; hubLabel?: string };
type Hub = Panel & { subPanels?: Panel[] };
export type DirectoryGroup<T extends Panel> = { title: string; panels: T[] };

export const settingsDirectory: DirectoryGroup<Hub>[] = [
  { title: '', panels: [
    { key: 'appearance', label: '外观', keywords: '外观与工作区 主题 浅色 深色 系统 强调色 动效 动画 夜间 暗色 自动 appearance theme' },
  ] },
  { title: '核心设置', panels: [
    { key: 'model', label: '模型与用量', keywords: '模型 用量', subPanels: [
      { key: 'model', label: '当前模型', keywords: 'model provider 供应商 选择模型 检查连接' },
      { key: 'modelLogin', label: '账号与密钥', keywords: '模型账号登录 登录 oauth 认证 授权 API 密钥 API key 令牌 账号 供应商' },
      { key: 'dailyBudget', label: '每日预算', keywords: 'budget 费用 成本 限额 花费 用量 Token 上限' },
    ] },
    { key: 'memory', label: '长期记忆', keywords: 'memory 记住 记录规则 偏好' },
  ] },
  { title: '扩展能力', panels: [
    { key: 'connections', label: '工具与连接', keywords: 'MCP 工具与连接', subPanels: [
      { key: 'connections', label: 'MCP 连接', keywords: '服务器 添加工具 工具服务 搜索服务 stdio http oauth' },
      { key: 'mcp', label: '项目工具', keywords: '工具范围 工具权限 全局工具 应用绑定 应用与工具' },
    ] },
    { key: 'skills', label: '技能', keywords: 'Skills Skill.md Pi 技能目录 导入技能 方法' },
  ] },
  { title: '连接与自动化', panels: [
    { key: 'channels', label: '消息渠道与设备', keywords: 'channel 手机 配对 飞书 钉钉 企业微信 企微 微信 Telegram Slack Teams Discord 通话 语音 转写 gmail email 邮件 邮箱 日历 calendar 日程 自动化 事件 推送' },
    { key: 'logins', label: '网页登录资料', keywords: 'browser password Bitwarden 密码 网页 登录' },
    { key: 'cloudComputers', label: '云电脑', keywords: 'cloud 云电脑 e2b boat 沙箱 远程' },
  ] },
];

export const settingsPanels = settingsDirectory.flatMap(group => group.panels.flatMap(hub =>
  (hub.subPanels ?? [hub]).map(panel => ({
    ...panel, group: group.title, hubLabel: hub.subPanels ? hub.label : undefined,
    keywords: panel.key === hub.key && hub.subPanels ? [hub.label, hub.keywords, panel.keywords].join(' ') : panel.keywords,
  })),
));
