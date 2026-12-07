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
    h2 { margin: 0 0 8px; font-size: 22px; line-height: 1.4; }
    #connection-intro { margin: 0 0 clamp(14px, 1.8vw, 27px); color: var(--muted); }
    label, legend { font-weight:550; }
    #connection-choices { display: grid; padding: 5px; border: 1px solid var(--line); border-radius: var(--panel-radius); background: var(--surface); }
    .connection-row { display: flex; align-items: center; gap: 10px; padding: 3px clamp(6px, 1.1vw, 16px);
      border-radius: calc(var(--panel-radius) - 3px); min-height: 64px; }
    .connection-row + .connection-row { border-top: 1px solid var(--line); }
    .connection-row:has([aria-current]) { background: var(--brand-soft); }
    .connection-choice[aria-current] { color: var(--brand-ink); }
    button.connection-choice { display: flex; align-items: center; gap: 14px; flex: 1 1 240px; min-width: 0;
      min-height: 44px; background: transparent; border: 0; padding: 5px; text-align: start; overflow-wrap: anywhere; }
    .connection-choice strong { display: block; font-weight: 620; }
    .connection-status { display: flex; align-items: baseline; gap: .5em; color: var(--muted); font-size: .88em; }
    .connection-status::before { content: ''; width: .58em; aspect-ratio: 1; border-radius: 50%; background: var(--control-line); flex: none; }
    .connection-status[data-active]::before { background: var(--mint-ink); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 0; }
    fieldset { margin:14px 0 8px; padding:0; border:0; min-inline-size:0; }
    fieldset label { display:flex; align-items:center; gap:8px; min-height:36px; border-top:1px solid var(--line); overflow-wrap:anywhere; font-weight:400; }
    #status { color:var(--muted); overflow-wrap:anywhere; }
    #status { min-height: 22px; }
    #status.error { color:var(--error); }
    #connection-actions { justify-content: flex-end; gap: clamp(7px, 1vw, 16px); }
    .connection-switch { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 4px 8px; padding-right: 50px;
      border-color: transparent; background: transparent; }
    .connection-switch::after { content: ""; position: absolute; right: 5px; top: calc(50% - 11px); width: 38px; height: 22px; border: 1px solid var(--control-line); border-radius: 999px; background: var(--panel); }
    .connection-switch::before { content: ""; position: absolute; z-index: 1; right: 22px; top: calc(50% - 8px); width: 16px; height: 16px; border-radius: 50%; background: var(--ink); box-shadow: 0 1px 3px var(--line); transition: transform .15s ease; }
    .connection-switch[aria-checked=true]::after { background: var(--brand); border-color: var(--brand); }
    .connection-switch[aria-checked=true]::before { transform: translateX(15px); background: var(--surface); }
    #register, #connection-tools { margin-top: clamp(17px, 2.1vw, 32px); border: 1px solid var(--line);
      padding: 0 18px; border-radius: var(--panel-radius); background: var(--surface); }
    :is(#register, #connection-tools) summary { display: flex; align-items: center; gap: 12px; min-height: 44px; padding-block: 9px; list-style: none; }
    :is(#register, #connection-tools) summary::-webkit-details-marker { display: none; }
    :is(#register, #connection-tools) summary .workspace-icon { color: var(--muted); }
    :is(#register, #connection-tools)[open] summary .workspace-icon { rotate: 90deg; }
    #register form { padding-bottom: 3px; }
    #definition { display: block; width: 100%; min-height: clamp(150px, 14vw, 215px); resize: vertical;
      padding: .75em 1.1em; background: var(--panel); font: 13px/1.6 "SFMono-Regular", "Cascadia Mono", monospace; }
    #definition::placeholder { color: var(--muted); }
    #connection-tools[open] { padding-bottom: 12px; }
    @media (max-width: 1030px) {
      .connection-row { flex-wrap: wrap; gap: 0 8px; }
      #connection-actions { justify-content: start; margin: 3px 0 9px; }
    }
    @media (min-width: 681px) {
      .settings-shell .connections-window { min-height: 0; height: 100%; overflow: hidden; }
      .connections-window > .workspace-sidebar { overflow: auto; }
    }
    @media (max-width: 680px) {
      body { align-items: start; }
      .connections-window { height: auto; min-height: 100dvh; }
      .connections-window .workspace-sidebar { display: none; }
      .connections-main .kada-content { overflow: visible; }
      #connection-actions button { min-height: 44px; }
      #definition { font-size: 16px; }
      fieldset label { min-height: 44px; }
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
  <div class="kada-content">
  <section id="connections" hidden aria-label="已登记连接">
    <h2>设备连接</h2>
    <p id="connection-intro">管理与本地或远程 MCP 设备的连接，配置并测试可用性。</p>
    <div id="connection-choices"></div>
  </section>
  <details id="register" class="kada-disclosure" open hidden>
    <summary>${workspaceIcon('forward')}连接定义 JSON</summary>
    <form id="definition-form">
      <textarea id="definition" aria-label="连接定义 JSON" required spellcheck="false" placeholder="粘贴 MCP 连接定义 JSON"></textarea>
      <div class="kada-action-row actions"><button type="submit" class="primary" id="register-button">保存连接定义</button></div>
    </form>
  </details>
  <details id="connection-tools" class="kada-disclosure" hidden>
    <summary>${workspaceIcon('forward')}工具与单次批准</summary>
    <div id="tools"></div>
  </details>
  <p id="status" role="status" aria-live="polite"></p>
  <a id="authorization" target="_blank" rel="noopener noreferrer" hidden>继续 OAuth 登录</a>
  </div>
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
  sources.replaceChildren();
  for (const entry of rows) {
    const row = document.createElement('div'), copy = document.createElement('span'), name = document.createElement('strong');
    row.className = 'connection-row';
    sources.append(row);
    const choice = button(row, '', () => selectConnection(entry.id));
    choice.className = 'connection-choice';
    choice.dataset.connection = entry.id;
    name.textContent = entry.id;
    const detail = document.createElement('small');
    detail.className = 'connection-status';
    detail.toggleAttribute('data-active', entry.enabled);
    detail.textContent = (entry.enabled ? '已启用' : '已停用') + ' · ' + entry.transport + (entry.oauth?.credentialsSaved ? ' · 已登录' : '');
    copy.append(name, detail);
    choice.append(field('connection-icon').content.cloneNode(true), copy);
    if (entry === connection) {
      choice.setAttribute('aria-current', 'true');
      row.append(actions);
    }
    if (entry.id === focused) choice.focus({ preventScroll: true });
  }
  tools.replaceChildren();
  enabledGuard.reset(); approvedGuard.reset();
  toolPanel.hidden = connection?.test?.status !== 'ok';
  if (!connection) {
    sources.textContent = '当前没有连接。';
    return;
  }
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
    input.type = 'checkbox';
    input.value = tool.name;
    input.checked = connection.allowedTools.includes(tool.name);
    input.disabled = busy;
    label.append(input, tool.name);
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
    input.type = 'checkbox';
    input.value = name;
    input.checked = (connection.approvalTools ?? []).includes(name);
    input.disabled = busy;
    label.append(input, name + ' 每次执行前批准');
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
  field('register').hidden = field('connections').hidden = field('refresh').hidden = false;
  if (!busy) renderDetail();
}

function selectConnection(id) {
  if (busy || !confirmChanges(toolGuards)) return;
  selected = id;
  authorization.hidden = true;
  status.textContent = '';
  renderDetail();
}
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
