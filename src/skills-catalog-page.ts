import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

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
.settings-management .settings-content { max-width: 1100px; }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.skills-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 0 0 18px; }
#search { flex: 1 1 240px; min-width: 0; max-width: 400px; width: 100%; }
.skills-filters { display: flex; flex-wrap: wrap; gap: 5px; }
.skills-filters button { min-height: 32px; padding: 5px 13px; border-radius: 999px; background: transparent; font-size: 12px; }
.skills-filters button[aria-pressed=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }
#results { margin: 0 0 12px; color: var(--muted); font-size: 12px; }
#catalog { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px; min-width: 0; }
.skill-card { display: flex; flex-direction: column; min-width: 0; gap: 12px; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: var(--card-shadow); }
.skill-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-width: 0; }
.skill-header h3 { margin: 0; min-width: 0; overflow-wrap: anywhere; font-size: 15px; }
.skill-description { flex: 1; margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; color: var(--muted); font-size: 13px; }
.skill-meta { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }
.skill-pill { max-width: 100%; padding: 2px 8px; border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 11px; overflow-wrap: anywhere; }
.skill-pill.source { background: var(--brand-soft); color: var(--brand-ink); }
.skill-issue { margin: 0; padding-top: 8px; border-top: 1px solid var(--line); color: var(--error); font-size: 12px; overflow-wrap: anywhere; }
.workspace-settings .skill-switch { position: relative; flex: none; min-height: 24px; width: 40px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb,var(--muted) 40%,var(--surface)); box-shadow: inset 0 0 0 1px var(--line); }
.skill-switch::after { content: ''; display: block; width: 20px; height: 20px; margin: 2px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px #0003; transform: translateX(0); }
.skill-switch[aria-checked=true] { background: #30b85b; }
.skill-switch[aria-checked=true]::after { transform: translateX(16px); }
.skill-switch:disabled { opacity: .5; }
#catalog > .settings-empty { grid-column: 1 / -1; }
@media (prefers-color-scheme: dark) { .skill-switch[aria-checked=true] { background: #30d158; } }
@media (max-width: 760px) { #catalog { grid-template-columns: minmax(0,1fr); } }
@media (max-width: 680px) { #search { max-width: none; } .skills-filters { width: 100%; } .skills-filters button { flex: 1; min-height: 44px; } }
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'skills', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>技能目录</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <header class="settings-page-head"><div><h2>技能目录</h2><p class="settings-subtitle">发现 Kada 的已有技能，选择在当前项目中启用的能力。</p></div><div class="actions"><button id="refresh" type="button" disabled>刷新</button></div></header>
    <p id="status" role="status" aria-live="polite">正在读取技能目录…</p>
    <div class="skills-toolbar"><input id="search" type="search" placeholder="搜索技能名称与说明" aria-label="搜索技能名称与说明" disabled><div class="skills-filters" role="group" aria-label="筛选技能"><button type="button" data-filter="all" aria-pressed="true">全部</button><button type="button" data-filter="enabled" aria-pressed="false">已启用</button><button type="button" data-filter="disabled" aria-pressed="false">已停用</button></div></div>
    <p id="results" role="status"></p><div id="catalog" aria-label="技能目录"></div>
  </div>
</main>
<script nonce="__SKILLS_NONCE__">${settingsSidebarScript}
const field = id => document.getElementById(id);
const list = field('catalog'), status = field('status'), search = field('search');
const sessionKey = 'kada-skills-catalog-session';
const sources = { project: '项目技能', user: '本机发现', bundled: '内置技能', managed: '本地沉淀' };
let token, catalog = [], filter = 'all', busy = true, loaded = false;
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
  document.querySelectorAll('[data-filter]').forEach(button => { button.disabled = busy || !loaded; });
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
    .filter(skill => !query || [skill.name, skill.description, sources[skill.source]].join('\n').toLocaleLowerCase().includes(query));
  document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  field('results').textContent = visible.length + ' 项技能 · ' + catalog.filter(skill => skill.enabled).length + ' 项已启用';
  if (!visible.length) empty(catalog.length ? '没有匹配的技能' : '把常用方法留给 Kada', catalog.length ? '换个关键词或筛选条件再看看。'
    : '在项目的 .agents/skills/<名称>/SKILL.md 中添加技能。内置技能与启用本机发现后找到的技能也会出现在这里，刷新即可查看。');
  for (const skill of visible) {
    const card = element('article', undefined, 'skill-card'), header = element('div', undefined, 'skill-header');
    const toggle = element('button', undefined, 'skill-switch'); toggle.type = 'button'; toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-label', '启用技能 ' + skill.name); toggle.setAttribute('aria-checked', String(skill.enabled));
    toggle.dataset.unavailable = String(Boolean(skill.issue));
    toggle.title = skill.issue ? '此技能当前不可用，请修复来源后刷新。' : skill.enabled ? '在当前项目停用' : '在当前项目启用';
    toggle.addEventListener('click', () => void perform(async () => {
      const result = await request('toggle', 'POST', { name: skill.name, enabled: !skill.enabled });
      catalog = result.catalog; render();
    }, skill.enabled ? '已停用 ' + skill.name + '。' : '已启用 ' + skill.name + '。'));
    header.append(element('h3', skill.name), toggle);
    const meta = element('div', undefined, 'skill-meta');
    meta.append(element('span', sources[skill.source] || skill.source, 'skill-pill source'));
    const version = element('span', skill.currentVersion ? '版本 ' + skill.currentVersion.slice(0, 12) : '版本暂不可读', 'skill-pill');
    if (skill.currentVersion) version.title = skill.currentVersion;
    meta.append(version, element('span', skill.enabled ? '已启用' : '已停用', 'skill-pill'));
    card.append(header, element('p', skill.description || '此技能尚未提供说明。', 'skill-description'), meta);
    if (skill.issue) card.append(element('p', '暂不可用：' + skill.issue, 'skill-issue'));
    list.append(card);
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
