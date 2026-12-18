import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceIcon, workspaceIcons } from './workspace-shell.js';
import { settingsDirectory, type SettingsRoute } from './ui-routes.js';
import { brandIcons } from './brand-icons.js';

// Adapted from Amuse AppShell at a71da98873f0 (Apache-2.0); see third_party/Amuse/FRONTEND-SOURCES.json.
const navigation = (id: string, name: string, icon: string, extra = '') =>
  `<button type="button" class="product-nav-button" id="${id}" aria-label="${name}" title="${name}" ${extra}>${workspaceIcon(icon)}<span class="product-nav-label">${name}</span></button>`;

const railLink = (id: string, href: string, name: string, icon: string, extra = '') =>
  `<a class="product-nav-button" id="${id}" href="${href}" aria-label="${name}" title="${name}" ${extra}>${workspaceIcon(icon)}<span class="product-nav-label">${name}</span></a>`;

const panelDetails: Partial<Record<SettingsRoute, [icon: string, description: string]>> = {
  model: ['sliders', '选择默认模型并检查连接'],
  modelLogin: ['product-key', '管理模型账号和密钥'],
  dailyBudget: ['clock', '管理每日费用上限'],
  memory: ['product-memory', '查看与整理长期记忆'],
  connections: ['globe', '添加和管理 MCP 服务'],
  mcp: ['sliders', '选择当前项目可用的工具'],
  skills: ['product-skills', '查看和管理 Pi 技能'],
  logins: ['verified', '管理网页登录资料与填充审批'],
  channels: ['product-channels', '管理消息渠道与设备连接'],
  gmailWatches: ['product-mail', '管理邮箱通知和事件任务'],
  calendarWatches: ['calendar', '管理日历变化通知'],
  cloudComputers: ['pane', '管理云电脑和连接'],
};

// The standalone HTML pages show each destination directly. Appearance belongs to React.
export const settingsPanelGroups = settingsDirectory.flatMap(group => {
  const panels = group.panels.flatMap(hub => (hub.subPanels ?? [hub]).flatMap(panel => {
    if (panel.key === 'appearance') return [];
    const details = panelDetails[panel.key];
    if (!details) return [];
    const [icon, description] = details;
    return [{ ...panel, key: panel.key, icon, description }];
  }));
  return panels.length ? [{ title: group.title, panels }] : [];
});

function settingsDirectoryMarkup(options: { panel?: SettingsRoute; overview?: boolean } = {}) {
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
  <button type="button" class="product-profile" id="rail-profile" data-rail-link="/workbench?view=new" aria-label="新对话" title="新对话">${kadaBrandMark}</button>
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

export function settingsProductRailMarkup(options: { includeBaseIcons?: boolean; includeBrandSymbol?: boolean; panel?: SettingsRoute } = {}) {
  const baseIcons = options.includeBaseIcons !== false ? workspaceIcons : '';
  const brandSymbol = options.includeBrandSymbol !== false ? kadaBrandSymbol : '';
  return `${brandSymbol}${baseIcons}${productRailSymbols}${brandIcons}
<nav class="product-rail" aria-label="Kada 导航">
  <a class="product-profile" id="rail-profile" href="/workbench?view=new" aria-label="新对话" title="新对话">${kadaBrandMark}</a>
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
    ${railLink('rail-settings', '/workbench?view=settings', '设置', 'settings', 'aria-current="page"')}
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
  <button type="button" class="product-profile" id="new-chat-profile" aria-label="聊天" title="聊天">${kadaBrandMark}</button>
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
    <header class="product-page-heading"><div><h2 id="product-settings-title">设置</h2><p>模型、记忆、应用与连接。</p></div></header>
    <section class="product-settings-summary" aria-labelledby="product-settings-project">
      <div class="product-settings-identity">${workspaceIcon('folder')}<div><p>当前工作区</p><h3 id="product-settings-project">本机项目</h3></div></div>
      <p class="product-settings-boundary">Kada 在本机衔接任务与文件；模型调用和已连接服务按各自配置访问外部资源。</p>
      <div class="product-settings-shortcuts" role="group" aria-label="常用设置"><button type="button" class="primary" data-link="model">模型设置</button><button type="button" data-link="memory">长期记忆</button></div>
    </section>
    <div class="product-setting-groups">
      ${settingsPanelGroups.map(group => `<section data-settings-group><h3>${group.title}</h3><div class="product-setting-card">${group.panels.map(item =>
        `<button type="button" data-link="${item.key}" data-settings-panel="${item.key}" data-settings-keywords="${item.key} ${item.keywords}">${workspaceIcon(item.icon)}<span class="product-setting-copy"><strong>${item.label}</strong><small>${item.description}</small></span>${workspaceIcon('forward')}</button>`).join('')}</div></section>`).join('')}
    </div>
    <p class="settings-nav-empty" id="product-settings-home-empty" role="status" hidden>没有匹配的设置项，试试其他关键词。</p>
  </div>
</section>`;
