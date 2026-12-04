import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceIcon, workspaceIcons } from './workspace-shell.js';

// Adapted from Amuse AppShell at a71da98873f0 (Apache-2.0); see third_party/Amuse/FRONTEND-SOURCES.json.
const navigation = (id: string, name: string, icon: string, extra = '') =>
  `<button type="button" class="product-nav-button" id="${id}" aria-label="${name}" title="${name}" ${extra}>${workspaceIcon(icon)}<span class="product-nav-label">${name}</span></button>`;

const railLink = (href: string, name: string, icon: string, extra = '') =>
  `<a class="product-nav-button" href="${href}" aria-label="${name}" title="${name}" ${extra}>${workspaceIcon(icon)}<span class="product-nav-label">${name}</span></a>`;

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
    ${navigation('rail-search', '搜索', 'search', 'data-rail-link="/workbench?view=search"')}
    ${navigation('rail-inbox', '动态', 'product-feed', 'data-rail-link="/workbench?view=inbox"')}
    ${navigation('rail-ideas', '点子', 'product-idea', 'data-rail-link="/workbench?view=ideas"')}
    ${navigation('rail-tasks', '任务', 'product-tasks', 'aria-current="page"')}
    ${navigation('rail-library', '资源库', 'product-library', 'data-rail-link="/workbench?view=library"')}
    <span class="product-rail-separator" aria-hidden="true"></span>
    ${navigation('rail-dashboard', '工作面板', 'pane', 'data-rail-link="/workbench?view=dashboard"')}
    ${navigation('rail-followups', '跟进', 'calendar', 'data-rail-link="/workbench?view=followups"')}
    ${navigation('rail-new', '新对话', 'new', 'data-rail-link="/workbench?view=new"')}
  </div>
  <div class="product-rail-bottom">${navigation('rail-settings', '设置', 'settings', 'data-rail-link="/workbench?view=settings"')}</div>
</nav>`;

export function settingsProductRailMarkup(options: { includeBaseIcons?: boolean; includeBrandSymbol?: boolean; active?: 'settings' | 'assistants' } = {}) {
  const baseIcons = options.includeBaseIcons !== false ? workspaceIcons : '';
  const brandSymbol = options.includeBrandSymbol !== false ? kadaBrandSymbol : '';
  const active = options.active ?? 'settings';
  return `${brandSymbol}${baseIcons}${productRailSymbols}
<nav class="product-rail" aria-label="Kada 导航">
  <a class="product-profile" href="/workbench?view=settings&amp;panel=assistants" aria-label="我的助手" title="我的助手"${active === 'assistants' ? ' aria-current="page"' : ''}>${kadaBrandMark}</a>
  <div class="product-rail-main">
    ${railLink('/workbench', '聊天', 'chat')}
    ${railLink('/workbench?view=search', '搜索', 'search')}
    ${railLink('/workbench?view=inbox', '动态', 'product-feed')}
    ${railLink('/workbench?view=ideas', '点子', 'product-idea')}
    ${railLink('/workbench?view=tasks', '任务', 'product-tasks')}
    ${railLink('/workbench?view=library', '资源库', 'product-library')}
    <span class="product-rail-separator" aria-hidden="true"></span>
    ${railLink('/workbench?view=dashboard', '工作面板', 'pane')}
    ${railLink('/workbench?view=followups', '跟进', 'calendar')}
    ${railLink('/workbench?view=new', '新对话', 'new')}
  </div>
  <div class="product-rail-bottom">${railLink('/workbench?view=settings', '设置', 'settings', active === 'settings' ? 'aria-current="page"' : '')}</div>
</nav>`;
}

export const productShellMarkup = String.raw`
${kadaBrandSymbol}
${productRailSymbols}
<nav class="product-rail" aria-label="Kada 导航">
  <button type="button" class="product-profile" id="assistant-settings" aria-label="我的助手" title="我的助手">${kadaBrandMark}</button>
  <div class="product-rail-main">
    ${navigation('product-chat', '聊天', 'chat')}
    ${navigation('product-search', '搜索', 'search')}
    ${navigation('inbox', '动态', 'product-feed')}<span id="count" class="sr-only"></span>
    ${navigation('product-ideas', '点子', 'product-idea')}
    ${navigation('workboard', '任务', 'product-tasks')}
    ${navigation('product-library', '资源库', 'product-library')}
    <span class="product-rail-separator" aria-hidden="true"></span>
    ${navigation('dashboard', '工作面板', 'pane')}
    ${navigation('followups', '跟进', 'calendar')}
    ${navigation('product-new', '新对话', 'new')}
  </div>
  <div class="product-rail-bottom">${navigation('product-settings', '设置', 'settings')}</div>
</nav>
<aside class="workspace-sidebar product-context" id="sidebar" aria-label="会话列表">
  <div class="product-context-head"><label class="product-context-search">${workspaceIcon('search')}<input id="context-search" type="search" aria-label="搜索会话列表" placeholder="搜索"><kbd id="search-shortcut" aria-hidden="true">⌘K</kbd></label><button type="button" id="sidebar-close" class="workspace-icon-button" aria-label="关闭侧栏">${workspaceIcon('close')}</button></div>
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
  <button type="button" data-mobile-view="ideas">${workspaceIcon('product-idea')}<span>点子</span></button>
  <button type="button" data-mobile-view="tasks">${workspaceIcon('product-tasks')}<span>任务</span></button>
  <button type="button" data-mobile-view="library">${workspaceIcon('product-library')}<span>资源库</span></button>
</nav>`;

export const productSettingsMarkup = String.raw`
<section class="product-settings-view" id="product-settings-view" aria-labelledby="product-settings-title" hidden>
  <header class="product-page-heading"><div><h2 id="product-settings-title">设置</h2><p>助手、应用和这台电脑的设置。</p></div></header>
  <div class="product-setting-groups">
    <section><h3>助手与工作</h3><div class="product-setting-card">
      <button type="button" data-link="assistants">${workspaceIcon('chat')}我的助手${workspaceIcon('forward')}</button>
      <button type="button" data-link="memory">${workspaceIcon('product-memory')}长期记忆${workspaceIcon('forward')}</button>
      <button type="button" data-link="teams">${workspaceIcon('product-team')}团队${workspaceIcon('forward')}</button>
      <button type="button" data-link="model">${workspaceIcon('sliders')}模型${workspaceIcon('forward')}</button>
      <button type="button" data-link="modelLogin">${workspaceIcon('product-key')}模型账号登录${workspaceIcon('forward')}</button>
      <button type="button" data-link="dailyBudget">${workspaceIcon('clock')}每日预算${workspaceIcon('forward')}</button>
    </div></section>
    <section><h3>应用与资料</h3><div class="product-setting-card">
      <button type="button" data-link="mcp">${workspaceIcon('globe')}应用与工具${workspaceIcon('forward')}</button>
      <button type="button" data-link="skills">${workspaceIcon('product-skills')}技能目录${workspaceIcon('forward')}</button>
      <button type="button" data-link="logins">${workspaceIcon('verified')}网页登录资料${workspaceIcon('forward')}</button>
      <button type="button" data-link="templates">${workspaceIcon('file')}模板与方法${workspaceIcon('forward')}</button>
      <button type="button" data-link="pages">${workspaceIcon('product-pages')}保存的页面${workspaceIcon('forward')}</button>
    </div></section>
    <section><h3>设备与连接</h3><div class="product-setting-card">
      <button type="button" data-link="channels">${workspaceIcon('product-channels')}消息渠道与设备${workspaceIcon('forward')}</button>
      <button type="button" data-link="computers">${workspaceIcon('pane')}电脑与云电脑${workspaceIcon('forward')}</button>
      <button type="button" data-link="organizations">${workspaceIcon('product-shield')}组织与权限${workspaceIcon('forward')}</button>
      <button type="button" data-link="subscriptions">${workspaceIcon('bell')}应用事件${workspaceIcon('forward')}</button>
      <button type="button" data-link="gmailWatches">${workspaceIcon('product-mail')}Gmail 邮箱事件${workspaceIcon('forward')}</button>
      <button type="button" data-link="calendarWatches">${workspaceIcon('calendar')}日历推送${workspaceIcon('forward')}</button>
      <button type="button" data-link="teaching">${workspaceIcon('eye')}示范教助手${workspaceIcon('forward')}</button>
    </div></section>
  </div>
</section>`;
