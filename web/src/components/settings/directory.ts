import { canOpen, routes, type RouteKey } from '@/lib/api';

export type Panel = { key: RouteKey | 'appearance'; label: string; keywords: string; hubLabel?: string };
export type HubTone = 'slate' | 'violet' | 'blue' | 'teal' | 'amber' | 'purple' | 'sky' | 'green' | 'orange' | 'indigo' | 'rose';
type Hub = Panel & { tone: HubTone; subPanels?: Panel[] };
type DirectoryGroup<T extends Panel> = { title: string; panels: T[] };
export const settingsHome = '/workbench?view=settings';
export const settingsPath = (key: Panel['key']) => key === 'appearance' ? settingsHome + '&panel=appearance' : routes[key].path;

export const settingsDirectory: DirectoryGroup<Hub>[] = [
  { title: '', panels: [
    { key: 'appearance', tone: 'slate', label: '外观', keywords: '外观与工作区 主题 浅色 深色 系统 强调色 动效 动画 夜间 暗色 自动 appearance theme' },
  ] },
  { title: '核心与助手', panels: [
    { key: 'model', tone: 'violet', label: '模型与用量', keywords: '模型 用量', subPanels: [
      { key: 'model', label: '当前模型', keywords: 'model provider 供应商 选择模型 检查连接' },
      { key: 'modelLogin', label: '账号与密钥', keywords: '模型账号登录 登录 oauth 认证 授权 API 密钥 API key 令牌 账号 供应商' },
      { key: 'dailyBudget', label: '每日预算', keywords: 'budget 费用 成本 限额 花费 用量 Token 上限' },
    ] },
    { key: 'assistants', tone: 'blue', label: '我的助手', keywords: 'assistant 角色 外观' },
    { key: 'teams', tone: 'teal', label: '团队协作', keywords: 'team 分工 工作流 审批' },
    { key: 'memory', tone: 'amber', label: '长期记忆', keywords: 'memory 记住 记录规则 偏好' },
  ] },
  { title: '能力与资料', panels: [
    { key: 'mcp', tone: 'purple', label: '应用与能力', keywords: 'app', subPanels: [
      { key: 'mcp', label: '应用与工具', keywords: 'mcp 工具范围 连接 绑定' },
      { key: 'connections', label: 'MCP 连接', keywords: 'mcp 连接 管理 终端' },
      { key: 'skills', label: '技能目录', keywords: 'skill skills 方法' },
      { key: 'templates', label: '模板与方法', keywords: 'template 安装 方法' },
    ] },
    { key: 'logins', tone: 'sky', label: '网页与资料', keywords: '网页', subPanels: [
      { key: 'logins', label: '网页登录资料', keywords: 'browser password Bitwarden 密码' },
      { key: 'pages', label: '保存的页面', keywords: 'page html 小应用' },
    ] },
  ] },
  { title: '连接与治理', panels: [
    { key: 'channels', tone: 'green', label: '消息渠道与设备', keywords: 'channel 手机 配对 飞书 钉钉 企业微信 企微 微信 Telegram Slack Teams Discord 通话 语音 转写' },
    { key: 'subscriptions', tone: 'orange', label: '自动化与事件', keywords: '自动化', subPanels: [
      { key: 'subscriptions', label: '应用事件', keywords: 'subscription 订阅 事件' },
      { key: 'gmailWatches', label: 'Gmail 邮箱事件', keywords: 'gmail email watch 邮件' },
      { key: 'calendarWatches', label: '日历推送', keywords: 'calendar watch 日程' },
    ] },
    { key: 'computers', tone: 'indigo', label: '远程与桌面', keywords: '远程 桌面', subPanels: [
      { key: 'computers', label: '跨电脑派工', keywords: 'computer 远程 派工 电脑连接' },
      { key: 'cloudComputers', label: '云电脑', keywords: 'cloud 云电脑' },
      { key: 'teaching', label: '示范教助手', keywords: 'teach teaching 演示 录屏 录制 示范' },
    ] },
    { key: 'organizations', tone: 'rose', label: '组织与权限', keywords: 'organization 授权 成员' },
  ] },
];

const hubs = settingsDirectory.flatMap(group => group.panels);
function findHub(key: Panel['key']) {
  return hubs.find(hub => hub.key === key || hub.subPanels?.some(panel => panel.key === key));
}
export function hubOf(key: Panel['key']) {
  return findHub(key)?.key ?? key;
}
export function hubTone(key: Panel['key']): HubTone {
  return findHub(key)?.tone ?? 'slate';
}
export function hubSubPanels(key: Panel['key']) {
  return findHub(key)?.subPanels ?? [];
}
export function hubLabel(key: Panel['key']) {
  return findHub(key)?.label ?? '设置';
}

// Index each destination once. A hub shares the URL of its first panel.
export const settingsPanels = settingsDirectory.flatMap(group => group.panels.flatMap(hub =>
  (hub.subPanels ?? [hub]).map(panel => ({
    ...panel, group: group.title, hubLabel: hub.subPanels ? hub.label : undefined,
    keywords: panel.key === hub.key && hub.subPanels ? [hub.label, hub.keywords, panel.keywords].join(' ') : panel.keywords,
  })),
));

export function settingsAccessNotice(key: Panel['key'], connecting = false) {
  if (key === 'appearance') return '';
  if (connecting) return '正在连接工作区…';
  if (canOpen(key)) return '';
  return key === 'connections'
    ? 'MCP 连接属于本机全局设置，请从 Kada 终端打开专属管理入口。'
    : '请先连接工作区，再打开项目设置。';
}

const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

export function searchSettings(query: string): DirectoryGroup<Panel>[] {
  const term = normalize(query);
  if (!term) return settingsDirectory;

  const matches = settingsPanels.map(panel => {
    const label = normalize(panel.label);
    const rank = label === term ? 0 : label.startsWith(term) ? 1 : label.includes(term) ? 2
      : normalize(panel.key).includes(term) || normalize(panel.keywords).includes(term) ? 3
      : normalize(panel.group).includes(term) ? 4 : -1;
    return { panel, rank };
  }).filter(item => item.rank >= 0).sort((a, b) => a.rank - b.rank);
  return matches.length ? [{ title: '', panels: matches.map(item => item.panel) }] : [];
}

