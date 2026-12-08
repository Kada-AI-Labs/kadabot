// Connection disclosure and status patterns adapted for Kada from suparagent f2ae9d0 (Apache-2.0), IntegrationsSettings.tsx and ConnectedAppsSection.tsx.
// Grouped rows and switches follow OpenMausBot 3aec210, SettingsPrimitives.tsx, and rakazo e64d732, SettingsRows.tsx (both Apache-2.0).
import { kadaWebTheme } from './web-theme.js';
import { kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceShellStyle, workspaceToolbarActions } from './workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

export const mcpConnectionsPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>MCP 连接 · Kada</title>
  <style>
    ${kadaWebTheme}
    ${workspaceShellStyle}
    ${workspaceSettingsStyle}
    .settings-shell .connections-window { min-width: 0; background: var(--inspector-bg); }
    .connections-window .workspace-toolbar-actions { margin-inline-start: auto; }
    .connections-window .settings-content { display: grid; gap: 16px; align-content: start; }
    .connections-window .settings-page-head { margin: 0; }
    .connections-window .settings-subtitle { margin-block-start: 3px; font-size: 12.5px; }
    #connections { display: grid; gap: 16px; }
    .connections-window .c1-search-bar { width: min(100%, 300px); border: 1px solid var(--control-line); background: var(--surface); }
    .connection-row + .connection-row { border-top: 1px solid var(--line); }
    .workspace-settings button.connection-choice { justify-content: flex-start; gap: 10px; width: 100%; min-height: 54px; padding: 10px 16px; border: 0;
      border-radius: 0; background: transparent; text-align: start; overflow-wrap: anywhere; }
    .workspace-settings button.connection-choice:hover:not(:disabled) { background: var(--hover); }
    .connection-choice:focus-visible { outline-offset: -2px; }
    .workspace-settings button.connection-choice[aria-current] { background: var(--brand-soft); }
    .connection-choice[aria-current] strong { color: var(--brand-ink); }
    .connection-icon { display: inline-grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 8px; background: var(--panel); color: var(--muted); }
    .connection-icon .workspace-icon, .connection-chevron .workspace-icon { width: 16px; height: 16px; }
    .connection-chevron { display: inline-flex; flex: none; color: var(--muted); }
    .connection-choice[aria-expanded="true"] .connection-chevron { rotate: 90deg; }
    .connection-badge { display: inline-flex; flex: none; align-items: center; gap: 5px; padding: 0 7px; border: 1px solid var(--line);
      border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 11px; white-space: nowrap; }
    .connection-badge:has([data-state="ready"]) { background: var(--mint-bg); color: var(--mint-ink); }
    .connection-badge:has([data-state="error"]) { background: var(--error-bg); color: var(--error); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 0; }
    #tools fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; background: transparent; }
    #tools legend { padding: 8px 0 4px; }
    #tools label { overflow-wrap: anywhere; min-height: 44px; padding-inline: 0; border-bottom: 1px solid var(--line); }
    #tools > button { margin-block: 8px; }
    .connections-window #status:not(:empty) { overflow-wrap: anywhere; margin: 0; }
    #connection-actions { padding: 10px 16px; margin: 0; gap: 8px; border-top: 1px solid var(--line); background: var(--inspector-bg); }
    .connection-switch { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 4px 8px; padding-inline-end: 50px;
      border-color: transparent; background: transparent; }
    .connection-switch::after { content: ""; position: absolute; inset-inline-end: 5px; top: calc(50% - 11px); width: 38px; height: 22px;
      border-radius: 999px; background: color-mix(in srgb, var(--ink) 18%, transparent); }
    .connection-switch::before { content: ""; position: absolute; z-index: 1; inset-inline-end: 25px; top: calc(50% - 9px); width: 18px; height: 18px;
      border-radius: 50%; background: white; box-shadow: 0 1px 3px var(--line); transition: inset-inline-end .15s ease; }
    .connection-switch[aria-checked=true]::after { background: var(--brand); }
    .connection-switch[aria-checked=true]::before { inset-inline-end: 7px; }
    #register { padding: 14px 16px 4px; }
    #register h2 { margin: 0 0 10px; font-size: 15px; }
    #connection-tools { margin: 0; padding: 0 16px; border: 0; border-radius: 0; background: var(--inspector-bg); }
    #connection-tools summary { margin: 0; border-top: 1px solid var(--line); }
    #definition { display: block; width: 100%; min-height: clamp(150px, 14vw, 215px); resize: vertical;
      padding: .75em 1.1em; background: var(--panel); font: 13px/1.6 "SFMono-Regular", "Cascadia Mono", monospace; }
    #definition::placeholder { color: var(--muted); }
    #connection-tools[open] { padding-bottom: 8px; }
    @media (max-width: 680px) {
      .connections-window .c1-search-bar, #connection-actions button { min-height: 44px; }
    }
    @media (prefers-reduced-motion: reduce) { .connection-switch::before { transition: none; } }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell settings-management">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ panel: 'mcp', includeBaseIcons: false, includeBrandSymbol: false })}
<template id="connection-icon"><span class="connection-icon">${workspaceIcon('globe')}</span></template>
<template id="connection-chevron"><span class="connection-chevron">${workspaceIcon('forward')}</span></template>
<main class="kada-window settings-window connections-window">
  <header class="kada-titlebar">
    <button id="settings-nav-toggle" type="button" aria-label="设置目录" hidden>目录</button>
    <a id="back" class="settings-back" href="/workbench?view=settings">← 返回设置</a>
    <h1>MCP 连接</h1>
    ${workspaceToolbarActions()}
  </header>
  <div class="settings-content">
    <header class="settings-page-head">
      <div><h2>MCP 连接</h2><p id="connection-intro" class="settings-subtitle">登记 MCP 连接，管理工具与单次批准范围。</p></div>
      <div class="actions">
        <button id="refresh" class="secondary" type="button" aria-label="刷新连接" hidden>${workspaceIcon('refresh')}刷新</button>
        <button id="add-connection" class="primary" type="button" aria-expanded="false" aria-controls="register" disabled>+ 添加连接</button>
      </div>
    </header>
    <section id="connections" hidden aria-label="已登记连接">
      <section id="register" class="c1-surface" hidden aria-labelledby="definition-title">
        <h2 id="definition-title">连接定义 JSON</h2>
        <form id="definition-form">
          <textarea id="definition" aria-label="连接定义 JSON" required spellcheck="false" placeholder="粘贴 MCP 连接定义 JSON"></textarea>
          <div class="actions"><button type="submit" class="primary" id="register-button">保存连接</button><button id="cancel-registration" type="button">收起</button></div>
        </form>
      </section>
      <label class="c1-search-bar">${workspaceIcon('search')}<input id="connection-search" type="search" aria-label="搜索连接" placeholder="搜索连接"></label>
      <div id="connection-choices" class="c1-surface"></div>
    </section>
    <details id="connection-tools" class="kada-disclosure" hidden>
      <summary>工具与单次批准</summary>
      <div id="tools"></div>
    </details>
    <p id="status" role="status" aria-live="polite"></p>
    <a id="authorization" target="_blank" rel="noopener noreferrer" hidden>继续 OAuth 登录</a>
  </div>
</main>
<script nonce="__MCP_CONNECTIONS_NONCE__">
${workspaceConversationScript}
${workspaceSettingsScript}
${workspaceFeedbackScript}
const field = id => document.getElementById(id);
const definition = field('definition'), status = field('status');
const authorization = field('authorization'), key = 'kada-mcp-connections-session';
let token, rows = [], selected, busy = false;
const definitionGuard = workspaceUnsaved(() => definition.value);
const toolSelection = scope => ({ connection: selected, tools: [...field('tools').querySelectorAll('[data-scope="' + scope + '"] input')].map(input => [input.value, input.checked]) });
const enabledGuard = workspaceUnsaved(() => toolSelection('enabled'));
const approvedGuard = workspaceUnsaved(() => toolSelection('approved'));
const toolGuards = [enabledGuard, approvedGuard];
const confirmChanges = guards => !guards.some(guard => guard.dirty()) || confirm('工具选择尚未保存。放弃这些修改并继续？选择取消可保留编辑。');
const leave = () => !busy && workspaceLeave([definitionGuard, ...toolGuards]);
document.querySelectorAll('.product-rail a[href], .settings-nav-sidebar a[href]').forEach(link => {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
});
document.addEventListener('click', event => { const link = event.target.closest('a[href]'); if (link && !link.closest('.product-rail, .settings-nav-sidebar') && !link.getAttribute('href').startsWith('#') && !leave()) event.preventDefault(); });

async function request(path, method = 'GET', input) {
  const response = await fetch('/mcp-connections/' + path, { method, headers: {
    ...(token ? {Authorization:'Bearer ' + token} : {}), ...(input ? {'Content-Type':'application/json'} : {}),
  }, ...(input ? {body:JSON.stringify(input)} : {}) });
  const body = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(key);
    throw new Error(body.error || '连接设置请求失败');
  }
  return body;
}

async function perform(work, progress, control) {
  if (busy) return;
  busy = true;
  const before = rows;
  const controls = document.querySelectorAll('button,select,textarea,input');
  const disabled = Array.from(controls, element => element.disabled);
  if (control) workspaceButtonBusy(control, true, progress + '…');
  for (const element of controls) element.disabled = true;
  authorization.hidden = true;
  status.classList.remove('error');
  status.textContent = progress;
  try { await work(); }
  catch (error) { status.classList.add('error'); status.textContent = error.message; }
  finally {
    busy = false;
    if (control) workspaceButtonBusy(control, false);
    controls.forEach((element, index) => { element.disabled = disabled[index]; });
    if (rows !== before) renderDetail();
  }
}

function button(parent, text, run, disabled = false) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = text;
  control.disabled = busy || disabled;
  control.addEventListener('click', () => run(control));
  parent.append(control);
  return control;
}

function showAuthorization(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname))) {
    throw new Error('登录地址无效。');
  }
  authorization.href = url.href;
  authorization.hidden = false;
}

function renderDetail() {
  const connection = rows.find(row => row.id === selected), tools = field('tools'), toolPanel = field('connection-tools');
  const sources = field('connection-choices');
  const focused = sources.contains(document.activeElement) ? document.activeElement.dataset.connection : undefined;
  const actions = document.createElement('div');
  actions.id = 'connection-actions';
  actions.className = 'actions';
  sources.after(toolPanel);
  sources.replaceChildren();
  field('connection-intro').textContent = rows.filter(row => row.enabled).length + ' 个已启用 · ' + rows.length + ' 个连接';
  for (const entry of rows) {
    const row = document.createElement('div'), copy = document.createElement('span'), name = document.createElement('strong');
    row.className = 'connection-row';
    sources.append(row);
    const choice = button(row, '', () => selectConnection(entry.id));
    choice.className = 'connection-choice c1-row';
    choice.dataset.connection = entry.id;
    row.dataset.search = (entry.id + ' ' + entry.transport).toLocaleLowerCase();
    copy.className = 'c1-row-copy';
    name.textContent = entry.id;
    const detail = document.createElement('small');
    detail.textContent = entry.transport;
    const badge = document.createElement('span'), dot = document.createElement('span');
    badge.className = 'connection-badge';
    dot.className = 'c1-dot';
    dot.dataset.state = entry.test?.status === 'failed' ? 'error' : entry.enabled ? 'ready' : 'warn';
    const testStatus = entry.test?.status === 'ok' ? '测试通过' : entry.test?.message || '未测试';
    const availability = entry.enabled ? '已启用' : '已停用';
    badge.title = [availability, testStatus, entry.oauth ? (entry.oauth.credentialsSaved ? '已登录' : '未登录') : ''].filter(Boolean).join(' · ');
    badge.setAttribute('role', 'img');
    badge.setAttribute('aria-label', badge.title);
    dot.setAttribute('aria-hidden', 'true');
    badge.append(dot, entry.test?.status === 'failed' ? '测试失败' : availability);
    copy.append(name, detail);
    choice.append(field('connection-icon').content.cloneNode(true), copy, badge, field('connection-chevron').content.cloneNode(true));
    choice.setAttribute('aria-expanded', String(entry === connection));
    if (entry === connection) {
      choice.setAttribute('aria-current', 'true');
      row.append(actions, toolPanel);
    }
    if (entry.id === focused) choice.focus({ preventScroll: true });
  }
  const empty = document.createElement('div');
  empty.id = 'connections-empty';
  empty.className = 'settings-list-empty';
  empty.setAttribute('role', 'status');
  sources.append(empty);
  filterConnections();
  tools.replaceChildren();
  enabledGuard.reset(); approvedGuard.reset();
  toolPanel.hidden = connection?.test?.status !== 'ok';
  if (!connection) return;
  const path = 'connections/' + encodeURIComponent(connection.id) + '/';
  const change = (action, input, ok, control, saving) => {
    const overwritten = toolGuards.filter(guard => guard !== saving);
    if (!confirmChanges(overwritten)) return;
    void perform(async () => {
    const result = await request(path + action, 'POST', input);
    if (action === 'login') showAuthorization(result.authorizationUrl);
    await refresh(connection.id);
    if (action === 'test' && result.test?.status === 'failed') throw new Error(result.test.message || '连接测试失败。');
    status.textContent = ok;
    }, '正在处理连接', control);
  };
  button(actions, '测试连接', control => change('test', undefined, '连接测试通过', control)).className = 'primary';
  if (connection.oauth) {
    button(actions, '发起 OAuth 登录', () => change('login', undefined, '请打开登录链接'));
    button(actions, '退出登录', () => change('logout', undefined, '已退出登录'), !connection.oauth.credentialsSaved);
  }
  const enable = button(actions, '启用', () => {
    if (connection.enabled) change('disable', undefined, '已停用连接');
    else change('enable', { revision: connection.revision, tools: connection.allowedTools }, '已启用连接');
  }, !connection.enabled && (connection.test?.status !== 'ok' || !connection.allowedTools.length));
  enable.className = 'connection-switch';
  enable.setAttribute('role', 'switch');
  enable.setAttribute('aria-label', '启用 ' + connection.id);
  enable.setAttribute('aria-checked', String(connection.enabled));
  if (!toolPanel.hidden) button(actions, '管理工具', () => {
    toolPanel.open = true;
    toolPanel.querySelector('summary').focus();
  });
  if (connection.test?.status !== 'ok') return;
  const discovered = connection.test.tools ?? [];
  const group = document.createElement('fieldset'), legend = document.createElement('legend');
  group.dataset.scope = 'enabled';
  legend.textContent = '已发现工具';
  group.append(legend);
  const checks = [];
  for (const tool of discovered) {
    const label = document.createElement('label'), input = document.createElement('input');
    const name = document.createElement('span');
    label.className = 'c1-row';
    name.className = 'c1-row-copy';
    name.textContent = tool.name;
    input.type = 'checkbox';
    input.value = tool.name;
    input.checked = connection.allowedTools.includes(tool.name);
    input.disabled = busy;
    label.append(name, input);
    group.append(label);
    checks.push({ name: tool.name, input });
  }
  tools.append(group);
  button(tools, '保存启用工具', control => change('enable', { revision:connection.revision,
    tools:checks.filter(entry => entry.input.checked).map(entry => entry.name) }, '已保存启用工具', control, enabledGuard), !checks.length);
  enabledGuard.reset();
  if (!connection.enabled || !connection.allowedTools.length) { approvedGuard.reset(); return; }
  const approved = document.createElement('fieldset'), heading = document.createElement('legend'), choices = [];
  approved.dataset.scope = 'approved';
  heading.textContent = '单次批准';
  approved.append(heading);
  for (const name of connection.allowedTools) {
    const label = document.createElement('label'), input = document.createElement('input');
    const copy = document.createElement('span');
    label.className = 'c1-row';
    copy.className = 'c1-row-copy';
    copy.textContent = name;
    input.type = 'checkbox';
    input.value = name;
    input.checked = (connection.approvalTools ?? []).includes(name);
    input.disabled = busy;
    label.append(copy, input);
    approved.append(label);
    choices.push({ name, input });
  }
  tools.append(approved);
  button(tools, '保存批准范围', control => change('approval', { revision:connection.revision,
    tools:choices.filter(entry => entry.input.checked).map(entry => entry.name) }, '已保存批准范围', control, approvedGuard));
  approvedGuard.reset();
}

async function refresh(preferred) {
  rows = (await request('state')).connections;
  const chosen = preferred || selected;
  selected = rows.some(row => row.id === chosen) ? chosen : rows[0]?.id;
  field('connections').hidden = field('refresh').hidden = false;
  field('add-connection').disabled = false;
  if (!busy) renderDetail();
}

function selectConnection(id) {
  if (busy || !confirmChanges(toolGuards)) return;
  selected = selected === id ? undefined : id;
  field('connection-tools').open = false;
  authorization.hidden = true;
  status.textContent = '';
  renderDetail();
}
function filterConnections() {
  const query = field('connection-search').value.trim().toLocaleLowerCase();
  let matches = 0;
  for (const row of field('connection-choices').querySelectorAll('.connection-row')) {
    row.hidden = !row.dataset.search.includes(query);
    if (!row.hidden) matches++;
  }
  const empty = field('connections-empty');
  if (empty) {
    empty.hidden = matches > 0;
    empty.textContent = rows.length ? '没有匹配的连接' : '暂无连接';
  }
}
function showRegistration(open) {
  const add = field('add-connection');
  field('register').hidden = !open;
  add.setAttribute('aria-expanded', String(open));
  (open ? definition : add).focus();
}
field('connection-search').addEventListener('input', filterConnections);
field('add-connection').addEventListener('click', () => showRegistration(true));
field('cancel-registration').addEventListener('click', () => showRegistration(false));
field('refresh').addEventListener('click', () => { if (busy || !confirmChanges(toolGuards)) return; void perform(async () => {
  await refresh();
  status.textContent = '连接状态已刷新';
}, '正在刷新'); });
field('definition-form').addEventListener('submit', event => {
  event.preventDefault();
  if (busy || !confirmChanges(toolGuards)) return;
  void perform(async () => {
    let value;
    try { value = JSON.parse(definition.value); }
    catch { throw new Error('连接定义需为 JSON 对象。'); }
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('连接定义需为 JSON 对象。');
    const saved = await request('connections', 'POST', value);
    await refresh(saved.id);
    definition.value = '';
    definitionGuard.reset();
    field('register').hidden = true;
    field('add-connection').setAttribute('aria-expanded', 'false');
    status.textContent = '已保存连接定义';
  }, '正在保存', field('register-button'));
});

async function open() {
  const ticket = location.hash.slice(1);
  if (ticket && ticket !== 'connections') {
    history.replaceState(null, '', location.pathname);
    token = (await request('session', 'POST', {ticket})).token;
    sessionStorage.setItem(key, token);
  } else token = sessionStorage.getItem(key);
  if (!token) throw new Error('请从 Kada 的 mcp connections 命令打开连接设置。');
  await refresh();
  definitionGuard.reset();
  void showWorkspaceConversations({}, leave).catch(() => {});
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; });
</script>
</body>
</html>`;
