import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
export const skillsCatalogPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>技能目录 · Kada</title>
<style>
${kadaWebTheme}
${workspaceSettingsStyle}
* { box-sizing: border-box; }
html, body { min-width: 0; }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.skills-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.skills-toolbar .c1-search-bar { flex: 1 1 150px; }
.skills-toolbar .workspace-icon { width: 16px; height: 16px; }
.skills-filters { display: flex; flex-wrap: wrap; gap: 4px; }
.skills-filters button { min-height: 32px; padding: 4px 8px; border-color: transparent; border-radius: 999px; background: transparent; font-size: 12px; }
.skills-filters button:hover:not(:disabled) { background: var(--panel); }
.skills-filters button[aria-pressed=true] { background: var(--brand-soft); color: var(--brand-ink); }
#results, #status { margin: 0; color: var(--muted); font-size: 12px; }
#status:empty { display: none; }
#status.error, .skill-issue { color: var(--error); }
.skill-entry + .skill-entry { border-top: 1px solid var(--line); }
.skill-entry .c1-row { gap: 12px; }
.skill-entry .c1-hero-icon { width: 32px; height: 32px; }
.skill-entry .c1-hero-icon svg { width: 16px; height: 16px; }
.skill-entry .c1-row-control { color: var(--muted); }
.workspace-settings .skill-open { min-width: 0; padding: 0; border: 0; border-radius: 0; background: transparent; text-align: start; }
.skill-open:hover strong { color: var(--brand-ink); }
.skill-open :is(strong, small) { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.skill-open[aria-expanded=true] small { display: none; }
.skill-detail { padding: 10px 16px 14px; border-top: 1px solid var(--line); background: var(--inspector-bg); }
.skill-detail p { margin: 0 0 6px; overflow-wrap: anywhere; white-space: pre-wrap; }
.skill-detail small { color: var(--muted); }
.workspace-settings .skill-switch { position: relative; flex: none; min-height: 22px; width: 38px; padding: 0; border: 1px solid var(--control-line); border-radius: 999px; background: var(--panel); }
.skill-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--ink); transition: transform .16s ease; }
.workspace-settings .skill-switch[aria-checked=true] { background: var(--primary); border-color: var(--primary); }
.skill-switch[aria-checked=true]::after { background: var(--surface); transform: translateX(16px); }
.skill-switch:disabled { opacity: .5; }
@media (prefers-reduced-motion: reduce) { .skill-switch::after { transition: none; } }
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'skills', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>技能目录</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <div class="c1-stack">
      <header class="c1-hero"><div class="c1-hero-main"><span class="c1-hero-icon">${workspaceIcon('product-skills')}</span><div class="c1-hero-copy"><h2 class="c1-hero-title">项目技能</h2><p id="results" class="c1-hero-meta" role="status"></p></div></div><button id="refresh" type="button" disabled>刷新</button></header>
      <p id="status" role="status" aria-live="polite">正在读取技能目录…</p>
      <div class="skills-toolbar">
        <label class="c1-search-bar">${workspaceIcon('search')}<input id="search" type="search" placeholder="搜索技能" aria-label="搜索技能名称与说明" disabled></label>
        <div class="skills-filters" role="group" aria-label="筛选状态"><button type="button" data-filter="all" aria-pressed="true">全部</button><button type="button" data-filter="enabled" aria-pressed="false">已启用</button><button type="button" data-filter="disabled" aria-pressed="false">已停用</button></div>
        <div class="skills-filters" role="group" aria-label="筛选来源"><button type="button" data-source="project" aria-pressed="false">项目</button><button type="button" data-source="user" aria-pressed="false">本机</button><button type="button" data-source="bundled" aria-pressed="false">内置</button><button type="button" data-source="managed" aria-pressed="false">沉淀</button></div>
      </div>
      <div id="catalog" class="c1-surface" aria-label="技能目录"></div>
    </div>
  </div>
</main>
<template id="skill-icon">${workspaceIcon('product-skills')}</template>
<script nonce="__SKILLS_NONCE__">${settingsSidebarScript}
const field = id => document.getElementById(id);
const list = field('catalog'), status = field('status'), search = field('search');
const sessionKey = 'kada-skills-catalog-session';
const sources = { project: '项目技能', user: '本机发现', bundled: '内置技能', managed: '本地沉淀' };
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
  field('refresh').disabled = busy;
  search.disabled = busy || !loaded;
  document.querySelectorAll('[data-filter], [data-source]').forEach(button => { button.disabled = busy || !loaded; });
  document.querySelectorAll('.skill-switch').forEach(button => { button.disabled = busy || button.dataset.unavailable === 'true'; });
}
function empty(title, description) {
  const box = element('div', undefined, 'settings-empty');
  box.append(element('span', '✧', 'settings-empty-icon'), element('strong', title), element('p', description)); list.append(box);
}
function render() {
  list.replaceChildren();
  const query = search.value.trim().toLocaleLowerCase();
  const visible = catalog.filter(skill => filter === 'all' || (filter === 'enabled' ? skill.enabled : !skill.enabled))
    .filter(skill => !sourceFilter || skill.source === sourceFilter)
    .filter(skill => !query || [skill.name, skill.description, sources[skill.source]].join('\n').toLocaleLowerCase().includes(query));
  document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  document.querySelectorAll('[data-source]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.source === sourceFilter)));
  field('results').textContent = catalog.length + ' 项技能 · ' + catalog.filter(skill => skill.enabled).length + ' 项已启用';
  if (!visible.length) empty(catalog.length ? '没有匹配的技能' : '暂无技能', catalog.length ? '调整搜索或筛选条件。' : '添加项目技能后刷新目录。');
  for (const [index, skill] of visible.entries()) {
    const entry = element('article', undefined, 'skill-entry'), row = element('div', undefined, 'c1-row');
    const icon = element('span', undefined, 'c1-hero-icon');
    icon.append(field('skill-icon').content.cloneNode(true));
    const open = element('button', undefined, 'c1-row-copy skill-open');
    open.type = 'button';
    open.title = skill.name;
    open.setAttribute('aria-expanded', String(expanded === skill.name));
    open.setAttribute('aria-controls', 'skill-detail-' + index);
    open.append(element('strong', skill.name), element('small', skill.description || sources[skill.source] || skill.source));
    open.addEventListener('click', () => {
      expanded = expanded === skill.name ? undefined : skill.name;
      render();
      list.querySelectorAll('.skill-open')[index].focus({ preventScroll: true });
    });
    const toggle = element('button', undefined, 'skill-switch'); toggle.type = 'button'; toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-label', '启用技能 ' + skill.name); toggle.setAttribute('aria-checked', String(skill.enabled));
    toggle.dataset.unavailable = String(Boolean(skill.issue));
    toggle.title = skill.issue ? '此技能当前不可用，请修复来源后刷新。' : skill.enabled ? '在当前项目停用' : '在当前项目启用';
    toggle.addEventListener('click', () => void perform(async () => {
      const result = await request('toggle', 'POST', { name: skill.name, enabled: !skill.enabled });
      catalog = result.catalog; render();
    }, skill.enabled ? '已停用 ' + skill.name + '。' : '已启用 ' + skill.name + '。'));
    const dot = element('span', undefined, 'c1-dot');
    dot.dataset.state = skill.issue ? 'error' : skill.enabled ? 'ready' : '';
    dot.title = skill.issue || (skill.enabled ? '已启用' : '已停用');
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', dot.title);
    const controls = element('div', undefined, 'c1-row-control');
    controls.append(dot, toggle);
    row.append(icon, open, controls);
    const detail = element('div', undefined, 'skill-detail');
    detail.id = 'skill-detail-' + index;
    detail.hidden = expanded !== skill.name;
    if (skill.description) detail.append(element('p', skill.description));
    const version = element('small', [sources[skill.source] || skill.source, skill.currentVersion?.slice(0, 12)].filter(Boolean).join(' · '));
    if (skill.currentVersion) version.title = skill.currentVersion;
    detail.append(version);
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
field('refresh').addEventListener('click', () => void perform(refresh, '技能目录已刷新。'));
search.addEventListener('input', render);
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; render(); }));
document.querySelectorAll('[data-source]').forEach(button => button.addEventListener('click', () => { sourceFilter = sourceFilter === button.dataset.source ? '' : button.dataset.source; render(); }));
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
