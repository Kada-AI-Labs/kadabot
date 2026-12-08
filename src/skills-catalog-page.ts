import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
// Skill labels, switches, and expandable details follow OpenMausBot @ 3aec210 (Apache-2.0),
// src/components/SkillsSection.tsx, bot-settings/SkillsSection.tsx, and SettingsPrimitives.tsx.
// KPIs and underline tabs follow suparagent @ f2ae9d0 (Apache-2.0), frontend/components/chat/SkillsPanel.tsx and TeamPanel.tsx.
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
* { box-sizing: border-box; }
html, body { min-width: 0; }
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.skills-page { display: grid; grid-template-columns: minmax(0,1fr); gap: 16px; --skills-error-line: color-mix(in srgb, var(--error) 22%, transparent); }
.skills-page .settings-page-head { gap: 12px; margin: 0; }
.skills-page .settings-subtitle { margin-top: 3px; font-size: 12.5px; }
#refresh { min-height: 31px; padding: 4px 12px; font-size: 12.5px; font-weight: 500; white-space: nowrap; }

.skills-kpis { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 10px; }
.skills-kpi { padding: 11px 14px; border: 1px solid var(--line); border-radius: 11px; background: var(--surface); box-shadow: var(--card-shadow); }
.skills-kpi-label { display: block; color: var(--muted); font-size: 11.5px; }
.skills-kpi-value { display: block; margin-top: 2px; font-size: 19px; line-height: 1.2; font-weight: 650; }
.skills-kpi.has-issue { border-color: var(--skills-error-line); background: var(--error-bg); color: var(--error); }
.skills-kpi.has-issue .skills-kpi-label { color: inherit; }

.skills-page .c1-surface { border-radius: 12px; }
.skills-tabs { display: flex; gap: 4px; padding: 6px 16px 0; border-bottom: 1px solid var(--line); overflow-x: auto; }
.skills-tabs button { display: inline-flex; flex: none; align-items: center; gap: 6px; min-height: 38px; padding: 0 10px; border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent; color: var(--muted); font-size: 13px; font-weight: 500; white-space: nowrap; }
.skills-tabs button:hover:not(:disabled), .skills-tabs button[aria-selected=true] { background: transparent; color: var(--ink); }
.skills-tabs button[aria-selected=true] { border-bottom-color: var(--brand); font-weight: 600; }
.skills-tabs button:focus-visible { outline-offset: -3px; }
.skill-badge { display: inline-flex; align-items: center; min-height: 18px; padding: 0 6px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 10.5px; font-weight: 550; white-space: nowrap; }
.skill-badge.accent { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }
.skill-badge.danger, .skill-issue { border-color: var(--skills-error-line); background: var(--error-bg); color: var(--error); }
.skills-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 11px 16px; border-bottom: 1px solid var(--line); background: var(--inspector-bg); }
.skills-toolbar .c1-search-bar { flex: 1 1 180px; min-width: 0; max-width: 240px; min-height: 29px; padding: 0 9px; border: 1px solid var(--control-line); border-radius: var(--control-radius); background: var(--surface); }
.skills-toolbar .c1-search-bar input { font-size: 12px; }
.skills-filters { display: flex; flex-wrap: wrap; gap: 5px; }
.skills-filters button { min-height: 27px; padding: 2px 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 12px; }
.skills-filters button[aria-pressed=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 550; }
.skills-filters button:not([aria-pressed=true]):hover:not(:disabled) { background: var(--panel); }
#results { margin: 0; padding: 6px 16px; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 12px; }
#results:empty { padding: 0; border: 0; }
.skills-page #status:not(:empty) { margin: 0; font-size: 12px; }
.skills-page .settings-empty { min-height: 0; padding: 34px 18px; gap: 4px; }

.skill-entry + .skill-entry { border-top: 1px solid var(--line); }
.skill-entry .c1-row { gap: 12px; padding: 12px 16px; }
.skill-entry .c1-row:hover { background: var(--hover); }
.skill-entry .c1-hero-icon { width: 32px; height: 32px; border-radius: 8px; color: var(--muted); }
.skill-entry .c1-hero-icon svg { width: 16px; height: 16px; }
.skill-entry .c1-row-control { gap: 10px; color: var(--muted); }
.workspace-settings .skill-open { flex: 1; min-width: 0; padding: 0; border: 0; border-radius: 0; background: transparent; text-align: start; }
.skill-title-line { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 7px; }
.skill-name, .skill-meta code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.skill-name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); font-size: 13px; font-weight: 600; }
.skill-open:hover .skill-name { color: var(--brand-ink); }
.skill-desc { display: block; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--muted); font-size: 12px; }
.skill-open[aria-expanded=true] .skill-desc { display: none; }
.skill-chevron { display: grid; place-items: center; width: 15px; height: 15px; transition: transform .14s ease; }
.skill-chevron::before { content: ''; width: 6px; height: 6px; border: solid currentColor; border-width: 1.5px 1.5px 0 0; transform: translateX(-1px) rotate(45deg); }
.skill-entry:has(.skill-open[aria-expanded=true]) .skill-chevron { transform: rotate(90deg); }
.skill-detail { display: grid; gap: 7px; padding: 11px 16px 14px 60px; border-top: 1px solid var(--line); background: var(--inspector-bg); font-size: 12.5px; }
.skill-detail p { margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
.skill-meta { display: flex; flex-wrap: wrap; gap: 6px 12px; color: var(--muted); font-size: 11.5px; }
.skill-meta code { color: var(--ink); font-size: 11px; }
.skill-issue { padding: 8px 10px; border-width: 1px; border-style: solid; border-radius: 8px; font-size: 12px; }
.workspace-settings .skill-switch { position: relative; flex: none; width: 34px; min-height: 20px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--ink) 18%, transparent); transition: background .15s ease; }
.skill-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(15,23,42,.24); transition: transform .15s ease; }
.workspace-settings .skill-switch[aria-checked=true] { background: var(--brand); }
.skill-switch[aria-checked=true]::after { transform: translateX(14px); }
.skill-switch[data-unavailable=true] { cursor: not-allowed; }
@media (max-width: 680px) {
  #refresh, .skills-tabs button, .skills-filters button, .skills-toolbar .c1-search-bar, .skill-open { min-height: 44px; }
  .skills-toolbar .c1-search-bar input { font-size: 16px; }
  .skill-switch::before { content: ''; position: absolute; inset: -12px -5px; }
}
@media (max-width: 580px) {
  .skills-kpis { grid-template-columns: minmax(0,1fr); }
  .skills-toolbar .c1-search-bar { max-width: none; }
  .skill-detail { padding-left: 16px; }
}
@media (prefers-reduced-motion: reduce) { .workspace-settings .skill-switch, .skill-switch::after, .skill-chevron { transition: none; } }
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'skills', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>技能目录</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <section class="skills-page" aria-labelledby="skills-title">
      <header class="settings-page-head">
        <div>
          <h2 id="skills-title">技能目录</h2>
          <p class="settings-subtitle">查看当前项目发现与内置的全部技能，按来源筛选并在项目中启停。</p>
        </div>
        <div class="actions"><button id="refresh" type="button" disabled>刷新</button></div>
      </header>
      <div class="skills-kpis" role="group" aria-label="技能统计">
        <div class="skills-kpi"><span class="skills-kpi-label">全部技能</span><span id="skills-total" class="skills-kpi-value">—</span></div>
        <div class="skills-kpi"><span class="skills-kpi-label">当前已启用</span><span id="skills-enabled" class="skills-kpi-value">—</span></div>
        <div class="skills-kpi"><span class="skills-kpi-label">来源异常</span><span id="skills-issues" class="skills-kpi-value">—</span></div>
      </div>
      <div class="c1-surface">
        <div class="skills-tabs" role="tablist" aria-label="筛选来源">
          <button id="skills-source-all" type="button" role="tab" data-source="" aria-controls="skills-panel" aria-selected="true" disabled>全部 <span class="skill-badge">—</span></button>
          <button id="skills-source-project" type="button" role="tab" data-source="project" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>项目 <span class="skill-badge">—</span></button>
          <button id="skills-source-user" type="button" role="tab" data-source="user" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>本机 <span class="skill-badge">—</span></button>
          <button id="skills-source-bundled" type="button" role="tab" data-source="bundled" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>内置 <span class="skill-badge">—</span></button>
          <button id="skills-source-managed" type="button" role="tab" data-source="managed" aria-controls="skills-panel" aria-selected="false" tabindex="-1" disabled>沉淀 <span class="skill-badge">—</span></button>
        </div>
        <div id="skills-panel" role="tabpanel" aria-labelledby="skills-source-all">
          <div class="skills-toolbar">
            <div class="skills-filters" role="group" aria-label="筛选状态">
              <button type="button" data-filter="all" aria-pressed="true" disabled>全部状态</button>
              <button type="button" data-filter="enabled" aria-pressed="false" disabled>已启用</button>
              <button type="button" data-filter="disabled" aria-pressed="false" disabled>已停用</button>
            </div>
            <label class="c1-search-bar">${workspaceIcon('search')}<input id="search" type="search" placeholder="搜索技能名称或说明…" aria-label="搜索技能名称或说明" disabled></label>
          </div>
          <p id="results" role="status"></p>
          <div id="catalog" aria-label="技能目录"></div>
        </div>
      </div>
      <p id="status" role="status" aria-live="polite">正在读取技能目录…</p>
    </section>
  </div>
</main>
<template id="skill-icon">${workspaceIcon('product-skills')}</template>
<script nonce="__SKILLS_NONCE__">${settingsSidebarScript}
const field = id => document.getElementById(id);
const list = field('catalog'), status = field('status'), search = field('search');
const sourceTabs = Array.from(document.querySelectorAll('.skills-tabs [data-source]'));
const statusFilters = document.querySelectorAll('.skills-filters [data-filter]');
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
  for (const button of [...statusFilters, ...sourceTabs]) button.disabled = busy || !loaded;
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
  const enabledCount = catalog.filter(skill => skill.enabled).length;
  const issueCount = catalog.filter(skill => skill.issue).length;
  field('skills-total').textContent = catalog.length;
  field('skills-enabled').textContent = enabledCount;
  const issues = field('skills-issues');
  issues.textContent = issueCount;
  issues.parentElement.classList.toggle('has-issue', issueCount > 0);
  for (const button of statusFilters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  for (const tab of sourceTabs) {
    const source = tab.dataset.source;
    const selected = source === sourceFilter;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.querySelector('.skill-badge').textContent = source ? catalog.filter(skill => skill.source === source).length : catalog.length;
    if (selected) field('skills-panel').setAttribute('aria-labelledby', tab.id);
  }
  const results = field('results');
  const summary = '显示 ' + visible.length + ' / ' + catalog.length + ' 项技能';
  if (results.textContent !== summary) results.textContent = summary;
  if (!visible.length) empty(catalog.length ? '没有匹配的技能' : '暂无技能', catalog.length ? '调整搜索或筛选条件。' : '添加项目技能后刷新目录。');
  for (const [index, skill] of visible.entries()) {
    const entry = element('article', undefined, 'skill-entry'), row = element('div', undefined, 'c1-row');
    const isOpen = expanded === skill.name;
    const sourceLabel = sources[skill.source] || skill.source;
    entry.dataset.skillName = skill.name;
    const icon = element('span', undefined, 'c1-hero-icon');
    icon.append(field('skill-icon').content.cloneNode(true));
    const open = element('button', undefined, 'skill-open');
    open.type = 'button';
    open.title = skill.name;
    open.setAttribute('aria-expanded', String(isOpen));
    open.setAttribute('aria-controls', 'skill-detail-' + index);
    const title = element('span', undefined, 'skill-title-line');
    title.append(
      element('span', skill.name, 'skill-name'),
      element('span', sourceLabel, skill.source === 'project' ? 'skill-badge accent' : 'skill-badge')
    );
    if (skill.issue) title.append(element('span', '不可用', 'skill-badge danger'));
    open.append(title);
    if (skill.description) open.append(element('span', skill.description, 'skill-desc'));
    const toggle = element('button', undefined, 'skill-switch'); toggle.type = 'button'; toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-label', '启用技能 ' + skill.name); toggle.setAttribute('aria-checked', String(skill.enabled));
    toggle.dataset.unavailable = String(Boolean(skill.issue));
    toggle.title = skill.issue ? '此技能当前不可用，请修复来源后刷新。' : skill.enabled ? '在当前项目停用' : '在当前项目启用';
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
          || document.querySelector('.skills-filters [aria-pressed=true]');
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
field('refresh').addEventListener('click', () => void perform(refresh, '技能目录已刷新。'));
search.addEventListener('input', render);
for (const button of statusFilters) button.addEventListener('click', () => { filter = button.dataset.filter; render(); });
sourceTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => { sourceFilter = tab.dataset.source; render(); });
  tab.addEventListener('keydown', event => {
    const last = sourceTabs.length - 1;
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
      case 'ArrowRight': next = index === last ? 0 : index + 1; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    sourceTabs[next].click();
    sourceTabs[next].focus();
  });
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
