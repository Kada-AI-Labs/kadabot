import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';
import { workspaceTabsScript, workspaceTabsStyle } from './workspace-tabs.js';
import { resourceListSurface, settingsPageHeader } from './settings-components.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
// Skill labels, switches, and expandable details follow OpenMausBot @ 3aec210 (Apache-2.0),
// src/components/SkillsSection.tsx, bot-settings/SkillsSection.tsx, and SettingsPrimitives.tsx.
// Source filters follow suparagent @ f2ae9d0 (Apache-2.0), frontend/components/chat/SkillsPanel.tsx.
// Grouped rows follow rakazo @ e64d732 (Apache-2.0), apps/web/src/components/settings/SettingsRows.tsx.
// Adapted to Kada's theme, project catalog API, and nonce-protected DOM rendering.
export const skillsCatalogPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>技能目录 · Kada</title>
<style>
${kadaWebTheme}
${workspaceSettingsStyle}
${workspaceTabsStyle}
* { box-sizing: border-box; }
html, body { min-width: 0; }
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.skills-page {    --skills-error-line: color-mix(in srgb, var(--error) 22%, transparent); }
.skills-tabs { flex: 0 1 auto; min-width: 0; max-width: 100%; border-bottom: 0; overflow-x: auto; }
.skill-unavailable, .skill-results { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 450; white-space: nowrap; }
.skill-unavailable { flex: none; color: var(--error); }
.skill-issue { border-color: var(--skills-error-line); background: var(--error-bg); color: var(--error); }
.skill-search input { font-size: var(--settings-font-control);line-height:var(--line-control); }
.skills-page #status:not(:empty) { margin: 0; font-size: var(--settings-font-caption);line-height:var(--line-caption); }

.skill-entry .c1-row:hover { background: var(--hover); }
.skill-entry .c1-hero-icon {    color: var(--muted); }
.skill-entry .c1-hero-icon svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); }
.skill-entry .c1-row-control { gap: var(--settings-space-2); color: var(--muted); }
.workspace-settings .skill-open { flex: 1; min-width: 0; padding: 0; border: 0; border-radius: 0; background: transparent; text-align: start; }
.skill-meta code { font-family:var(--mono-font); }
.skill-name-line { display: flex; align-items: baseline; gap: var(--settings-space-2); min-width: 0; }
.skill-name { display: block; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); font-family: var(--ui-font); font-size: var(--settings-font-body);line-height:var(--line-body); font-weight: 550; }
.skill-open:hover .skill-name { color: var(--brand-ink); }
.skill-desc { display: block; margin-top: var(--settings-space-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.skill-open[aria-expanded=true] .skill-desc { display: none; }
.skill-chevron { display: grid; place-items: center; width: 15px; height: 15px; transition: transform .14s ease; }
.skill-chevron::before { content: ''; width: 6px; height: 6px; border: solid currentColor; border-width: 1.5px 1.5px 0 0; transform: translateX(-1px) rotate(45deg); }
.skill-entry:has(.skill-open[aria-expanded=true]) .skill-chevron { transform: rotate(90deg); }
.skill-detail { display:grid;gap:var(--settings-space-2);padding:14px 0 14px 44px;border-bottom:1px solid var(--line);font-size:var(--settings-font-control);line-height:var(--line-control); }
.skill-detail p { margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
.skill-meta { display: flex; flex-wrap: wrap; gap: var(--settings-space-1) var(--settings-space-3); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.skill-meta code { color: var(--ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.skill-issue { padding: var(--settings-space-2) var(--settings-space-2); border-width: 1px; border-style: solid; border-radius: var(--settings-radius-control); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.workspace-settings .skill-switch { position: relative; flex: none; width: 34px; min-height: 20px; padding: 0; border: 0; border-radius: var(--settings-radius-pill); background: color-mix(in srgb, var(--ink) 18%, transparent); transition: background .15s ease; }
.skill-switch::after { content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--switch-thumb);box-shadow:none;transition:transform .15s ease; }
.workspace-settings .skill-switch[aria-checked=true] { background: var(--brand); }
.skill-switch[aria-checked=true]::after { transform: translateX(14px); }
.skill-switch[data-unavailable=true] { cursor: not-allowed; }
@media (max-width: 820px) {
  .skills-tabs { flex-basis: 100%; }
}
@media (max-width: 680px) {
  .skill-search, .skill-open { min-height: var(--settings-control-height); }
  .skill-search input { font-size: var(--settings-font-section);line-height:var(--line-section); }
  .skill-switch::before { content: ''; position: absolute; inset: -12px -5px; }
}
@media (max-width: 580px) {
  .skill-detail { padding-left: var(--settings-space-4); }
}
@media (prefers-reduced-motion: reduce) { .workspace-settings .skill-switch, .skill-switch::after, .skill-chevron { transition: none; } }
</style>
<link rel="icon" href="/workbench/icon.svg">
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'skills', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>技能目录</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <section class="skills-page settings-stack" aria-labelledby="skills-title">
      ${settingsPageHeader({
        title: '技能目录', titleId: 'skills-title',
        subtitle: '启停当前项目可用的技能。',
      })}
      ${resourceListSurface({
        label: '项目技能',
        toolbar: String.raw`
        <div id="status-filter" class="skills-tabs workspace-tabs" role="tablist" aria-label="筛选状态">
          <button id="skills-status-all" type="button" role="tab" data-status="all" aria-controls="skills-panel" aria-selected="true" disabled>全部 <span id="skills-total" class="workspace-tab-count">—</span></button>
          <button id="skills-status-enabled" type="button" role="tab" data-status="enabled" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>已启用 <span id="skills-enabled" class="workspace-tab-count">—</span></button>
          <button id="skills-status-disabled" type="button" role="tab" data-status="disabled" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>未启用 <span id="skills-disabled" class="workspace-tab-count">—</span></button>
        </div>
        <div class="settings-resource-tools">
          <label class="c1-search-bar skill-search">${workspaceIcon('search')}<input id="search" type="search" placeholder="搜索技能…" aria-label="搜索技能名称或说明" disabled></label>
        </div>`,
        body: String.raw`<div id="skills-panel" role="tabpanel" aria-labelledby="skills-status-all">
          <div id="catalog" aria-label="技能目录"></div>
        </div>
        <div class="skills-source-tabs workspace-tabs" role="tablist" aria-label="筛选来源" hidden>
          <button id="skills-source-all" type="button" role="tab" data-source="" aria-controls="skills-panel" aria-selected="true" disabled>全部 <span class="workspace-tab-count">—</span></button>
          <button id="skills-source-project" type="button" role="tab" data-source="project" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>项目 <span class="workspace-tab-count">—</span></button>
          <button id="skills-source-user" type="button" role="tab" data-source="user" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>个人 <span class="workspace-tab-count">—</span></button>
          <button id="skills-source-bundled" type="button" role="tab" data-source="bundled" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>随附 <span class="workspace-tab-count">—</span></button>
          <button id="skills-source-managed" type="button" role="tab" data-source="managed" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>已保存 <span class="workspace-tab-count">—</span></button>
        </div>
        <span id="skills-issues" role="status" hidden></span>
        <span id="results" class="skill-results settings-a11y-only" role="status" hidden></span>`,
      })}
      <p id="status" role="status" aria-live="polite">正在读取技能目录…</p>
    </section>
  </div>
</main>
<template id="skill-icon">${workspaceIcon('product-skills')}</template>
<script nonce="__SKILLS_NONCE__">${settingsSidebarScript}
${workspaceTabsScript}
const field = id => document.getElementById(id);
const list = field('catalog'), status = field('status'), search = field('search');
const sourceTabs = Array.from(document.querySelectorAll('.skills-source-tabs [data-source]'));
const statusFilter = field('status-filter');
const statusTabs = Array.from(statusFilter.querySelectorAll('[data-status]'));
const sessionKey = 'kada-skills-catalog-session';
const sources = { project: '项目技能', user: '个人技能', bundled: '随附技能', managed: '已保存技能' };
let token, catalog = [], filter = 'all', sourceFilter = '', expanded, busy = true, loaded = false;
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
async function request(path, method = 'GET', value) {
  const response = await fetch('/skills-catalog/' + path, { method, headers: {
    ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(value ? { 'Content-Type': 'application/json' } : {})
  }, ...(value ? { body: JSON.stringify(value) } : {}) });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(sessionKey);
    throw new Error(result.error || '技能目录请求失败，请重试。');
  }
  return result;
}
function controls() {
  search.disabled = busy || !loaded;
  for (const button of [...sourceTabs, ...statusTabs]) button.disabled = busy || !loaded;
  document.querySelectorAll('.skill-switch').forEach(button => { button.disabled = busy || button.dataset.unavailable === 'true'; });
}
function empty(title, description) {
  list.append(settingsEmptyState(title, description));
}
function render() {
  list.replaceChildren();
  const query = search.value.trim().toLocaleLowerCase();
  const visible = catalog.filter(skill => filter === 'all' || (filter === 'enabled' ? skill.enabled : !skill.enabled))
    .filter(skill => !sourceFilter || skill.source === sourceFilter)
    .filter(skill => !query || [skill.name, skill.description, sources[skill.source]].join('\n').toLocaleLowerCase().includes(query));
  const enabledCount = catalog.filter(skill => skill.enabled).length;
  field('skills-total').textContent = catalog.length;
  field('skills-enabled').textContent = enabledCount;
  field('skills-disabled').textContent = catalog.length - enabledCount;
  for (const tab of statusTabs) {
    const selected = tab.dataset.status === filter;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) field('skills-panel').setAttribute('aria-labelledby', tab.id);
  }
  for (const tab of sourceTabs) {
    const source = tab.dataset.source;
    const selected = source === sourceFilter;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.querySelector('.workspace-tab-count').textContent = source ? catalog.filter(skill => skill.source === source).length : catalog.length;
  }
  const results = field('results');
  const filtering = Boolean(query || sourceFilter || filter !== 'all');
  results.hidden = !filtering;
  const summary = filtering ? '显示 ' + visible.length + ' / ' + catalog.length + ' 项技能' : '';
  if (results.textContent !== summary) results.textContent = summary;
  if (!visible.length) empty(catalog.length ? '没有匹配的技能' : '暂无技能', catalog.length ? '调整搜索或筛选条件。' : '添加项目技能后重新进入技能目录。');
  for (const [index, skill] of visible.entries()) {
    const entry = element('article', undefined, 'skill-entry'), row = element('div', undefined, 'c1-row');
    const isOpen = expanded === skill.name;
    const sourceLabel = sources[skill.source] || skill.source;
    entry.dataset.skillName = skill.name;
    const icon = brandIcon(skill.name + ' ' + (skill.source || ''));
    const open = element('button', undefined, 'skill-open');
    open.type = 'button';
    open.title = skill.name;
    open.setAttribute('aria-expanded', String(isOpen));
    open.setAttribute('aria-controls', 'skill-detail-' + index);
    const nameLine = element('span', undefined, 'skill-name-line');
    nameLine.append(element('span', skill.name, 'skill-name'));
    if (skill.issue) nameLine.append(element('span', '无法加载', 'skill-unavailable'));
    open.append(nameLine);
    if (skill.description) open.append(element('span', skill.description, 'skill-desc'));
    const toggle = element('button', undefined, 'skill-switch'); toggle.type = 'button'; toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-label', '启用技能 ' + skill.name); toggle.setAttribute('aria-checked', String(skill.enabled));
    toggle.dataset.unavailable = String(Boolean(skill.issue));
    toggle.title = skill.issue ? '无法加载，请展开查看详情。' : skill.enabled ? '在当前项目停用' : '在当前项目启用';
    toggle.addEventListener('click', async () => {
      const hadFocus = document.activeElement === toggle;
      await perform(async () => {
        const result = await request('toggle', 'POST', { name: skill.name, enabled: !skill.enabled });
        catalog = result.catalog;
        render();
      }, skill.enabled ? '已停用 ' + skill.name + '。' : '已启用 ' + skill.name + '。');
      if (hadFocus && document.activeElement === document.body) {
        const updated = Array.from(list.children).find(item => item.dataset.skillName === skill.name);
        const target = updated?.querySelector('.skill-switch:not(:disabled)') || updated?.querySelector('.skill-open')
          || statusTabs.find(tab => tab.getAttribute('aria-selected') === 'true');
        target?.focus({ preventScroll: true });
      }
    });
    const chevron = element('span', undefined, 'skill-chevron');
    chevron.setAttribute('aria-hidden', 'true');
    const rowControls = element('div', undefined, 'c1-row-control');
    rowControls.append(toggle, chevron);
    row.append(icon, open, rowControls);
    const detail = element('div', undefined, 'skill-detail');
    detail.id = 'skill-detail-' + index;
    detail.hidden = !isOpen;
    open.addEventListener('click', () => {
      const previous = list.querySelector('.skill-open[aria-expanded=true]');
      if (previous) {
        previous.setAttribute('aria-expanded', 'false');
        field(previous.getAttribute('aria-controls')).hidden = true;
      }
      const next = expanded !== skill.name;
      expanded = next ? skill.name : undefined;
      if (next) {
        open.setAttribute('aria-expanded', 'true');
        detail.hidden = false;
      }
      open.focus({ preventScroll: true });
    });
    if (skill.description) detail.append(element('p', skill.description));
    const meta = element('div', undefined, 'skill-meta');
    const version = element('span', '版本：');
    const hash = element('code', skill.currentVersion?.slice(0, 12) || '—');
    if (skill.currentVersion) hash.title = skill.currentVersion;
    version.append(hash);
    const skillStatus = skill.issue ? '异常停用' : skill.enabled ? '已在当前项目启用' : '已停用';
    meta.append(element('span', '来源：' + sourceLabel), version, element('span', '状态：' + skillStatus));
    detail.append(meta);
    if (skill.issue) detail.append(element('p', skill.issue, 'skill-issue'));
    entry.append(row, detail);
    list.append(entry);
  }
  controls();
}
async function refresh() {
  const state = await request('state'); catalog = state.catalog; loaded = true;
  field('workspace').textContent = state.workspaceName; field('workspace').title = state.workspace; render();
}
async function perform(action, success) {
  if (busy) return;
  busy = true; controls(); status.classList.remove('error'); status.textContent = '正在更新…';
  try { await action(); status.textContent = success; }
  catch (error) { status.classList.add('error'); status.textContent = error.message; }
  finally { busy = false; controls(); }
}

search.addEventListener('input', render);
bindWorkspaceTabs(statusFilter, tab => {
  filter = tab.dataset.status;
  render();
});
bindWorkspaceTabs(document.querySelector('.skills-source-tabs'), tab => {
  sourceFilter = tab.dataset.source;
  render();
});
async function open() {
  const ticket = location.hash.slice(1);
  if (ticket) { history.replaceState(null, '', location.pathname); token = (await request('session', 'POST', { ticket })).token; sessionStorage.setItem(sessionKey, token); }
  else token = sessionStorage.getItem(sessionKey);
  if (!token) throw new Error('请从 Kada 设置打开技能目录。');
  await refresh(); status.textContent = '';
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; }).finally(() => { busy = false; controls(); });
</script>
</body>
</html>`;
