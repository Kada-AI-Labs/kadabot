import { kadaWebTheme } from './web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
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
    .connections-main { min-width: 0; min-height: 0; display: flex; flex-direction: column; }
    .workspace-toolbar { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 0 23px; }
    .workspace-toolbar .settings-back { justify-self: start; }
    .workspace-toolbar h1 { grid-column: 2; margin: 0; text-align: center; }
    .connections-toolbar-actions { display: flex; align-items: center; justify-self: end; gap: 4px; }
    #refresh { justify-self: end; }
    .workspace-brand .kada-brand-mark { width: clamp(30px, 3vw, 46px); height: clamp(30px, 3vw, 46px); }
    .workspace-nav a { display: flex; align-items: center; gap: .65em; min-height: var(--workspace-row); padding-inline: 11px;
      border-radius: var(--control-radius); background: var(--brand-soft); color: var(--brand-ink); font-size: 13px; text-decoration: none; }
    .connections-main .kada-content { flex: 1; min-height: 0; overflow: auto; padding: 24px 28px; font-size: 14px; }
    .connections-main .c1-stack { display: grid; gap: 14px; width: min(100%, 780px); }
    .connections-main .c1-search-bar .workspace-icon { width: 16px; height: 16px; }
    .connection-row + .connection-row { border-top: 1px solid var(--line); }
    .workspace-settings button.connection-choice { justify-content: flex-start; width: 100%; min-height: 52px; padding: 11px 16px; border: 0;
      border-radius: 0; background: transparent; text-align: start; overflow-wrap: anywhere; }
    .workspace-settings button.connection-choice:hover:not(:disabled) { background: var(--panel); }
    .workspace-settings button.connection-choice[aria-current] { background: var(--brand-soft); }
    .connection-choice[aria-current] strong { color: var(--brand-ink); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 0; }
    #tools fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; background: transparent; }
    #tools legend { padding: 8px 0 4px; }
    #tools label { overflow-wrap: anywhere; min-height: 44px; padding-inline: 0; border-bottom: 1px solid var(--line); }
    #tools > button { margin-block: 8px; }
    #status { color: var(--muted); overflow-wrap: anywhere; margin: 0; }
    #status:empty { display: none; }
    #status.error { color:var(--error); }
    #connection-actions { padding: 10px 16px; margin: 0; gap: 8px; }
    .connection-switch { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 4px 8px; padding-right: 50px;
      border-color: transparent; background: transparent; }
    .connection-switch::after { content: ""; position: absolute; right: 5px; top: calc(50% - 11px); width: 38px; height: 22px; border: 1px solid var(--control-line); border-radius: 999px; background: var(--panel); }
    .connection-switch::before { content: ""; position: absolute; z-index: 1; right: 22px; top: calc(50% - 8px); width: 16px; height: 16px; border-radius: 50%; background: var(--ink); box-shadow: 0 1px 3px var(--line); transition: transform .15s ease; }
    .connection-switch[aria-checked=true]::after { background: var(--primary); border-color: var(--primary); }
    .connection-switch[aria-checked=true]::before { transform: translateX(15px); background: var(--surface); }
    #register { padding: 14px 16px 0; }
    #register h2 { margin: 0 0 10px; font-size: 15px; }
    #connection-tools { margin: 0; padding: 0 16px; border: 0; border-radius: 0; background: var(--inspector-bg); }
    #connection-tools summary { margin: 0; border-top: 1px solid var(--line); }
    #definition { display: block; width: 100%; min-height: clamp(150px, 14vw, 215px); resize: vertical;
      padding: .75em 1.1em; background: var(--panel); font: 13px/1.6 "SFMono-Regular", "Cascadia Mono", monospace; }
    #definition::placeholder { color: var(--muted); }
    #connection-tools[open] { padding-bottom: 8px; }
    @media (min-width: 681px) {
      .settings-shell .connections-window { min-height: 0; height: 100%; overflow: hidden; }
      .connections-window > .workspace-sidebar { overflow: auto; }
    }
    @media (max-width: 680px) {
      body { align-items: start; }
      .connections-window { height: auto; min-height: 100dvh; }
      .connections-window .workspace-sidebar { display: none; }
      .connections-main .kada-content { overflow: visible; }
      .connections-main .c1-hero { flex-wrap: wrap; }
      #connection-actions button { min-height: 44px; }
      #definition { font-size: 16px; }
    }
    @media (prefers-reduced-motion: reduce) { .connection-switch::before { transition: none; } }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ panel: 'mcp', includeBaseIcons: false, includeBrandSymbol: false })}
<template id="connection-icon">${workspaceIcon('sliders')}</template>
<main class="kada-window workspace-frame settings-window connections-window">
  <aside class="workspace-sidebar" aria-label="连接设置">
    <div class="workspace-brand">${kadaBrandMark}<span>Kada</span></div>
    <nav class="workspace-nav"><a href="#connections" aria-current="page">${workspaceIcon('sliders')}MCP 连接</a></nav>
  </aside>
  <div class="connections-main">
  <header class="workspace-toolbar">
    <a id="back" class="workspace-icon-button settings-back" href="/workbench?view=settings">← 返回设置</a>
    <h1>MCP 连接</h1>
    <div class="connections-toolbar-actions">${workspaceToolbarActions()}<button id="refresh" class="workspace-icon-button" type="button" aria-label="刷新连接" title="刷新连接" hidden>${workspaceIcon('refresh')}</button></div>
  </header>
  <div class="kada-content"><div class="c1-stack">
  <section id="connections" class="c1-stack" hidden aria-label="已登记连接">
    <header class="c1-hero">
      <div class="c1-hero-main"><span class="c1-hero-icon">${workspaceIcon('globe')}</span><div class="c1-hero-copy"><h2 class="c1-hero-title">MCP 连接</h2><p id="connection-intro" class="c1-hero-meta"></p></div></div>
      <button id="add-connection" class="primary" type="button" aria-expanded="false" aria-controls="register">+ 添加连接</button>
    </header>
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
  </div></div>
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
    const dot = document.createElement('span');
    dot.className = 'c1-dot';
    dot.dataset.state = entry.test?.status === 'failed' ? 'error' : entry.enabled ? 'ready' : 'warn';
    const testStatus = entry.test?.status === 'ok' ? '测试通过' : entry.test?.message || '未测试';
    dot.title = [entry.enabled ? '已启用' : '已停用', testStatus, entry.oauth ? (entry.oauth.credentialsSaved ? '已登录' : '未登录') : ''].filter(Boolean).join(' · ');
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', dot.title);
    copy.append(name, detail);
    choice.append(field('connection-icon').content.cloneNode(true), copy, dot);
    choice.setAttribute('aria-expanded', String(entry === connection));
    if (entry === connection) {
      choice.setAttribute('aria-current', 'true');
      row.append(actions, toolPanel);
    }
    if (entry.id === focused) choice.focus({ preventScroll: true });
  }
  const empty = document.createElement('div');
  empty.id = 'connections-empty';
  empty.className = 'settings-empty';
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
