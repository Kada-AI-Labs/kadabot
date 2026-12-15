import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceIcon, workspaceIcons } from './workspace-shell.js';
import { brandIcons } from './brand-icons.js';

// Adapted from Amuse AppShell at a71da98873f0 (Apache-2.0); see third_party/Amuse/FRONTEND-SOURCES.json.
const navigation = (id: string, name: string, icon: string, extra = '') =>
  `<button type="button" class="product-nav-button" id="${id}" aria-label="${name}" title="${name}" ${extra}>${workspaceIcon(icon)}<span class="product-nav-label">${name}</span></button>`;

const railLink = (id: string, href: string, name: string, icon: string, extra = '') =>
  `<a class="product-nav-button" id="${id}" href="${href}" aria-label="${name}" title="${name}" ${extra}>${workspaceIcon(icon)}<span class="product-nav-label">${name}</span></a>`;

export type SettingsPanelKey = 'assistants' | 'memory' | 'teams' | 'model' | 'modelLogin' | 'dailyBudget'
  | 'mcp' | 'skills' | 'logins' | 'templates' | 'pages' | 'channels' | 'computers' | 'organizations'
  | 'subscriptions' | 'gmailWatches' | 'calendarWatches' | 'teaching';

export const settingsPanelGroups = [
  { title: '助手与工作', panels: [
    { key: 'assistants', label: '我的助手', icon: 'chat', description: '管理助手的角色、模型与工具范围', keywords: 'assistant 角色 外观' },
    { key: 'memory', label: '长期记忆', icon: 'product-memory', description: '查看与整理项目的长期记忆', keywords: 'memory 记住' },
    { key: 'teams', label: '团队', icon: 'product-team', description: '安排团队成员、流程与协作任务', keywords: 'team 协作 工作流' },
    { key: 'model', label: '模型', icon: 'sliders', description: '选择项目默认模型并检查连接', keywords: 'model provider 供应商' },
    { key: 'modelLogin', label: '模型账号登录', icon: 'product-key', description: '连接模型服务使用的账号', keywords: 'oauth 认证 授权' },
    { key: 'dailyBudget', label: '每日预算', icon: 'clock', description: '管理每日模型费用上限与自动暂停', keywords: 'budget 费用 成本 限额' },
  ] },
  { title: '应用与资料', panels: [
    { key: 'mcp', label: '应用与工具', icon: 'globe', description: '连接应用并设置项目可用工具', keywords: 'mcp app 工具范围 连接' },
    { key: 'skills', label: '技能目录', icon: 'product-skills', description: '查看本机技能与使用说明', keywords: 'skill skills 方法' },
    { key: 'logins', label: '网页登录资料', icon: 'verified', description: '管理登录资料与逐次填充审批', keywords: 'browser password Bitwarden 密码' },
    { key: 'templates', label: '模板与方法', icon: 'file', description: '安装模板并管理版本与更新', keywords: 'template 安装 方法' },
    { key: 'pages', label: '保存的页面', icon: 'product-pages', description: '管理页面版本、共享与小应用数据', keywords: 'page html 小应用' },
  ] },
  { title: '设备与连接', panels: [
    { key: 'channels', label: '消息渠道与设备', icon: 'product-channels', description: '管理消息渠道与设备连接', keywords: 'channel 手机 配对' },
    { key: 'computers', label: '电脑与云电脑', icon: 'pane', description: '向已绑定电脑派工并查看结果', keywords: 'computer cloud 远程 派工' },
    { key: 'organizations', label: '组织与权限', icon: 'product-shield', description: '管理组织、部门与资源访问权限', keywords: 'organization 授权 成员' },
    { key: 'subscriptions', label: '应用事件', icon: 'bell', description: '将已连接应用的事件交给任务处理', keywords: 'subscription 订阅 事件' },
    { key: 'gmailWatches', label: 'Gmail 邮箱事件', icon: 'product-mail', description: '管理已配置邮箱的通知与事件任务', keywords: 'gmail email watch 邮件' },
    { key: 'calendarWatches', label: '日历推送', icon: 'calendar', description: '管理已配置日历的变化通知', keywords: 'calendar watch 日程' },
    { key: 'teaching', label: '示范教助手', icon: 'eye', description: '示范操作并整理为可复用的方法', keywords: 'teach teaching 演示' },
  ] },
] satisfies { title: string; panels: { key: SettingsPanelKey; label: string; icon: string; description: string; keywords: string }[] }[];

function settingsDirectoryMarkup(options: { panel?: SettingsPanelKey; overview?: boolean } = {}) {
  return settingsPanelGroups.map(group => `<section data-settings-group><h3>${group.title}</h3>${group.panels.map(item => {
    const attributes = `class="settings-nav-item" data-settings-panel="${item.key}" data-settings-keywords="${item.key} ${item.keywords} ${item.description}"`;
    const content = `${workspaceIcon(item.icon)}<span>${item.label}</span>`;
    return options.overview ? `<button type="button" ${attributes} data-link="${item.key}">${content}</button>` :
      `<a ${attributes} href="/workbench?view=settings&amp;panel=${item.key}"${options.panel === item.key ? ' aria-current="page"' : ''}>${content}</a>`;
  }).join('')}</section>`).join('');
}

const productRailSymbols = String.raw`
<svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol id="i-product-feed" viewBox="0 0 24 24"><rect x="5" y="3" width="15" height="17" rx="2"/><path d="M5 7H3v12a2 2 0 0 0 2 2h12M9 7h7M9 11h7M9 15h4"/></symbol>
  <symbol id="i-product-idea" viewBox="0 0 24 24"><path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z"/></symbol>
  <symbol id="i-product-tasks" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 12 3 3 5-6"/></symbol>
  <symbol id="i-product-library" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><path d="m17.5 3 4 7h-8ZM6.5 14 10 17.5 6.5 21 3 17.5Z"/></symbol>
  <symbol id="i-product-team" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3 21v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 4v2"/></symbol>
  <symbol id="i-product-pages" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></symbol>
  <symbol id="i-product-shield" viewBox="0 0 24 24"><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/></symbol>
  <symbol id="i-product-key" viewBox="0 0 24 24"><circle cx="8" cy="15" r="5"/><path d="m12 11 8-8m-3 3 3 3m-6 0 3 3"/></symbol>
  <symbol id="i-product-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></symbol>
  <symbol id="i-product-menu" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></symbol>
  <symbol id="i-product-memory" viewBox="0 0 24 24"><path d="M12 8c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V7c-1-.3-2-.5-3-.5M12 8v13M16 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/></symbol>
  <symbol id="i-product-skills" viewBox="0 0 24 24"><path d="m4 18 10-10 3 3L7 21ZM12 10l3 3M6 3v4M4 5h4M18 3v4M16 5h4M20 17v4M18 19h4"/></symbol>
  <symbol id="i-product-channels" viewBox="0 0 24 24"><path d="M14 4H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3l4 3v-3h7a2 2 0 0 0 2-2v-5M16 3a6 6 0 0 1 6 6M16 7a2 2 0 0 1 2 2M7 11h5M7 15h9"/></symbol>
</svg>`;

export const workboardProductRailMarkup = String.raw`
${productRailSymbols}
<nav class="product-rail" aria-label="Kada 导航">
  <button type="button" class="product-profile" id="rail-assistants" data-rail-link="/workbench?view=settings&amp;panel=assistants" aria-label="我的助手" title="我的助手">${kadaBrandMark}</button>
  <div class="product-rail-main">
    ${navigation('rail-chat', '聊天', 'chat', 'data-rail-link="/workbench"')}
    ${navigation('rail-inbox', '动态', 'product-feed', 'data-rail-link="/workbench?view=inbox"')}
    ${navigation('rail-ideas', '点子', 'product-idea', 'data-rail-link="/workbench?view=ideas"')}
    ${navigation('rail-tasks', '任务', 'product-tasks', 'aria-current="page"')}
    ${navigation('rail-followups', '跟进', 'calendar', 'data-rail-link="/workbench?view=followups"')}
    ${navigation('rail-library', '资源库', 'product-library', 'data-rail-link="/workbench?view=library"')}
  </div>
  <div class="product-rail-bottom">
    ${navigation('rail-dashboard', '工作面板', 'pane', 'data-rail-link="/workbench?view=dashboard"')}
    ${navigation('rail-settings', '设置', 'settings', 'data-rail-link="/workbench?view=settings"')}
  </div>
</nav>`;

export function settingsProductRailMarkup(options: { includeBaseIcons?: boolean; includeBrandSymbol?: boolean; active?: 'settings' | 'assistants'; panel?: SettingsPanelKey } = {}) {
  const baseIcons = options.includeBaseIcons !== false ? workspaceIcons : '';
  const brandSymbol = options.includeBrandSymbol !== false ? kadaBrandSymbol : '';
  const active = options.active ?? 'settings';
  return `${brandSymbol}${baseIcons}${productRailSymbols}${brandIcons}
<nav class="product-rail" aria-label="Kada 导航">
  <a class="product-profile" id="rail-assistants" href="/workbench?view=settings&amp;panel=assistants" aria-label="我的助手" title="我的助手"${active === 'assistants' ? ' aria-current="page"' : ''}>${kadaBrandMark}</a>
  <div class="product-rail-main">
    ${railLink('rail-chat', '/workbench', '聊天', 'chat')}
    ${railLink('rail-inbox', '/workbench?view=inbox', '动态', 'product-feed')}
    ${railLink('rail-ideas', '/workbench?view=ideas', '点子', 'product-idea')}
    ${railLink('rail-tasks', '/workbench?view=tasks', '任务', 'product-tasks')}
    ${railLink('rail-followups', '/workbench?view=followups', '跟进', 'calendar')}
    ${railLink('rail-library', '/workbench?view=library', '资源库', 'product-library')}
  </div>
  <div class="product-rail-bottom">
    ${railLink('rail-dashboard', '/workbench?view=dashboard', '工作面板', 'pane')}
    ${railLink('rail-settings', '/workbench?view=settings', '设置', 'settings', active === 'settings' ? 'aria-current="page"' : '')}
  </div>
</nav>
<aside class="settings-nav-sidebar" id="settings-nav-sidebar" aria-label="设置分组">
  <div class="settings-nav-head"><label class="settings-nav-search">${workspaceIcon('search')}<input id="settings-nav-filter" type="search" placeholder="搜索设置…" aria-label="搜索设置"></label><button type="button" class="workspace-icon-button" id="settings-nav-close" aria-label="关闭设置导航" hidden>${workspaceIcon('close')}</button></div>
  <nav aria-label="设置目录">${settingsDirectoryMarkup({ panel: options.panel })}</nav>
  <p class="settings-nav-empty" id="settings-nav-empty" role="status" hidden>没有匹配的设置项。</p>
</aside>
<button type="button" class="settings-nav-dismiss" id="settings-nav-dismiss" aria-label="关闭设置导航" hidden></button>`;
}

export const productMobileLinksMarkup = String.raw`
<nav class="product-mobile-links" aria-label="更多页面">
  <button type="button" data-mobile-view="dashboard">${workspaceIcon('pane')}<span>工作面板</span></button>
  <button type="button" data-mobile-view="followups">${workspaceIcon('calendar')}<span>跟进</span></button>
  <button type="button" data-mobile-view="ideas">${workspaceIcon('product-idea')}<span>点子</span></button>
</nav>`;

export const productShellMarkup = String.raw`
${kadaBrandSymbol}
${brandIcons}
${productRailSymbols}
<nav class="product-rail" aria-label="Kada 导航">
  <button type="button" class="product-profile" id="assistant-settings" aria-label="我的助手" title="我的助手">${kadaBrandMark}</button>
  <div class="product-rail-main">
    ${navigation('product-chat', '聊天', 'chat')}
    ${navigation('inbox', '动态', 'product-feed')}<span id="count" class="sr-only"></span>
    ${navigation('product-ideas', '点子', 'product-idea')}
    ${navigation('workboard', '任务', 'product-tasks')}
    ${navigation('followups', '跟进', 'calendar')}
    ${navigation('product-library', '资源库', 'product-library')}
  </div>
  <div class="product-rail-bottom">
    ${navigation('dashboard', '工作面板', 'pane')}
    ${navigation('product-settings', '设置', 'settings')}
  </div>
</nav>
<aside class="workspace-sidebar product-context" id="sidebar" aria-label="会话列表">
  <div class="product-context-head"><label class="product-context-search">${workspaceIcon('search')}<input id="context-search" type="search" aria-label="搜索会话列表" placeholder="搜索"><kbd id="search-shortcut" aria-hidden="true">⌘K</kbd></label><button type="button" id="sidebar-close" class="workspace-icon-button" aria-label="关闭侧栏">${workspaceIcon('close')}</button></div>
  ${productMobileLinksMarkup}
  <div class="product-context-caption"><span>会话</span><button type="button" id="new" class="workspace-icon-button" aria-label="新对话" title="新对话">${workspaceIcon('add')}</button></div>
  <section class="workspace-project" id="workspace-project" aria-label="当前项目会话"><nav class="workspace-threads" id="threads" aria-label="最近会话"></nav><p id="context-empty" class="status-text" hidden></p></section>
  <div class="product-context-footer">${workspaceIcon('folder')}<span id="sidebar-project">本机项目</span><button type="button" id="sidebar-settings" class="workspace-icon-button" aria-label="项目设置" title="项目设置" popovertarget="settings-popover">${workspaceIcon('more')}</button></div>
</aside>
<button type="button" id="sidebar-dismiss" class="workspace-sidebar-dismiss" aria-label="关闭侧栏并返回内容" hidden></button>
<template id="thread-icon">${workspaceIcon('chat')}</template>`;

export const productMobileMarkup = String.raw`
<nav class="workspace-mobile-nav" id="mobile-navigation" aria-label="常用页面" hidden>
  <button type="button" data-mobile-view="new">${workspaceIcon('chat')}<span>聊天</span></button>
  <button type="button" data-mobile-view="inbox">${workspaceIcon('product-feed')}<span>动态</span></button>
  <button type="button" data-mobile-view="tasks">${workspaceIcon('product-tasks')}<span>任务</span></button>
  <button type="button" data-mobile-view="library">${workspaceIcon('product-library')}<span>资源库</span></button>
  <button type="button" data-mobile-view="settings">${workspaceIcon('settings')}<span>设置</span></button>
</nav>`;

export const productSettingsMarkup = String.raw`
<section class="product-settings-view" id="product-settings-view" aria-labelledby="product-settings-title" hidden>
  <aside class="settings-nav-sidebar product-settings-sidebar" aria-label="设置分组">
    <div class="settings-nav-head"><label class="settings-nav-search">${workspaceIcon('search')}<input id="product-settings-filter" type="search" placeholder="搜索设置…" aria-label="搜索设置"></label></div>
    <nav aria-label="设置目录">${settingsDirectoryMarkup({ overview: true })}</nav>
    <p class="settings-nav-empty" id="product-settings-empty" role="status" hidden>没有匹配的设置项。</p>
  </aside>
  <div class="product-settings-home">
    <header class="product-page-heading"><div><h2 id="product-settings-title">设置</h2><p>助手、应用和这台电脑的设置。</p></div></header>
    <section class="product-settings-summary" aria-labelledby="product-settings-project">
      <div class="product-settings-identity">${workspaceIcon('folder')}<div><p>当前工作区</p><h3 id="product-settings-project">本机项目</h3></div></div>
      <p class="product-settings-boundary">Kada 在本机衔接任务与文件；模型调用和已连接服务按各自配置访问外部资源。</p>
      <div class="product-settings-shortcuts" role="group" aria-label="常用设置"><button type="button" class="primary" data-link="assistants">我的助手</button><button type="button" data-link="model">模型设置</button><button type="button" data-link="dailyBudget">每日预算</button><button type="button" data-link="mcp">应用与工具</button></div>
    </section>
    <div class="product-setting-groups">
      ${settingsPanelGroups.map(group => `<section data-settings-group><h3>${group.title}</h3><div class="product-setting-card">${group.panels.map(item =>
        `<button type="button" data-link="${item.key}" data-settings-panel="${item.key}" data-settings-keywords="${item.key} ${item.keywords}">${workspaceIcon(item.icon)}<span class="product-setting-copy"><strong>${item.label}</strong><small>${item.description}</small></span>${workspaceIcon('forward')}</button>`).join('')}</div></section>`).join('')}
    </div>
    <p class="settings-nav-empty" id="product-settings-home-empty" role="status" hidden>没有匹配的设置项，试试其他关键词。</p>
  </div>
</section>`;
