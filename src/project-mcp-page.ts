import { kadaWebTheme } from './web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceShellStyle, workspaceToolbarActions } from './workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

const connectionGuide = '<details class="binding-guide"><summary>连接配置指引</summary><p>登记并测试连接后，启用所需的只读工具，再加入项目范围。后台来源不支持逐次批准的工具。</p></details>';

export const projectMcpPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>项目 MCP 工具 · Kada</title>
  <style>
    ${kadaWebTheme}
    ${workspaceShellStyle}
    ${workspaceSettingsStyle}
    .settings-shell .mcp-window { min-width: 0; background: var(--inspector-bg); }
    .settings-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    .workspace-toolbar { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 0 23px; }
    .workspace-toolbar .settings-back { justify-self: start; }
    .workspace-settings .workspace-toolbar h1 { grid-column: 2; min-width: 0; text-align: start; margin: 0; color: var(--muted); font-size: 13px; font-weight: 450; }
    .workspace-toolbar h1::before { content: '/'; margin-right: 8px; }
    .settings-main .kada-content { flex: 1; display: flex; flex-direction: column; min-height: 0; overflow: auto;
      padding: clamp(18px, 2.55vw, 39px); padding-block: clamp(18px, 1.65vw, 25px) clamp(18px, 1.45vw, 22px);
      font-size: 14px; }
    .workspace-brand .kada-brand-mark { width: clamp(30px, 3vw, 46px); height: clamp(30px, 3vw, 46px); }
    .scope-nav a { display: flex; align-items: center; gap: .65em; min-height: var(--workspace-row); padding-inline: 11px;
      border-radius: var(--control-radius); color: var(--ink); font-size: var(--workspace-font-size); text-decoration: none; }
    @media (hover: hover) { .scope-nav a:hover { background: var(--hover); } }
    .scope-nav a[aria-current] { background: var(--brand-soft); color: var(--brand-ink); }
    .mcp-window .workspace-project:not(:has(#settings-threads:not([hidden]) > *)) .workspace-project-caption { display: none; }
    .mcp-window .c1-stack, .mcp-window .c1-footer { width: min(100%, 780px); }
    .mcp-window .c1-stack { display: grid; gap: 14px; }
    .mcp-window .c1-hero-title, .mcp-window .c1-row-copy { overflow-wrap: anywhere; }
    #connection-access { max-width: min(440px, calc(100% - 32px)); padding: 18px; border: 1px solid var(--line); border-radius: 13px; background: var(--surface); color: var(--ink); }
    #connection-access p { overflow-wrap: anywhere; }
    .mcp-window .c1-search-bar .workspace-icon { width: 16px; height: 16px; }
    .mcp-window .c1-row > :is(select, input:not([type=checkbox])) { width: min(56%, 340px); min-width: 0; }
    :is(#connections, .binding-list) > details, #connections fieldset {
      margin: 0; padding: 0; border: 0; border-radius: 0; min-inline-size: 0; background: transparent;
    }
    :is(#connections, .binding-list) > details + details { border-top: 1px solid var(--line); }
    :is(#connections, .binding-list) > details > summary { list-style: none; margin: 0; gap: 10px; padding: 11px 16px; min-height: 52px; }
    :is(#connections, .binding-list) > details > summary::-webkit-details-marker { display: none; }
    :is(#connections, .binding-list) > details > summary .workspace-icon:last-child { width: 16px; height: 16px; color: var(--muted); }
    :is(#connections, .binding-list) > details[open] > summary .workspace-icon:last-child { rotate: 90deg; }
    :is(#connections, .binding-list) > details[open] > summary { border-bottom: 1px solid var(--line); }
    #connections fieldset, .binding-list form { background: var(--inspector-bg); }
    .scope-nav { margin-block-start: 0; }
    .mcp-window #navigation:not(:has(button:not([hidden]))),
    .mcp-window #navigation:has(button:not([hidden])) + .scope-nav { display: none; }
    #status, .binding-status { margin: 8px 0 0; color:var(--muted); overflow-wrap:anywhere; }
    #scope-actions:not(:has(#save:not([hidden]), #status:not(:empty))) { display: none; }
    #status { min-height: 22px; margin: 0; }
    .mcp-window h2 { margin: 0; font-size: 15px; font-weight: 600; }
    #app-bindings { margin-top: 20px; }
    .binding-list summary > .binding-account { color: var(--muted); font-size: 12px; overflow-wrap: anywhere; }
    .binding-action { display: flex; gap: 8px; flex-wrap: wrap; padding: 12px 16px; }
    .binding-help, .binding-guide, .binding-status:not(:empty) { margin: 8px 16px; color: var(--muted); font-size: 13px; }
    #status.error, .binding-status.error { color: var(--error); }
    .binding-guide p { margin-block: 8px; }
    .binding-list button[name=discover] { margin: 8px 16px; }
    @media (min-width: 681px) {
      .settings-shell .mcp-window { min-height: 0; height: 100%; overflow: hidden; }
      .mcp-window > .workspace-sidebar { overflow: auto; }
    }
    @media (max-width: 680px) {
      .mcp-window { height: auto; min-height: 100dvh; }
      .mcp-window .workspace-sidebar { display: none; }
      .settings-main .kada-content { overflow: visible; }
      .mcp-window .c1-hero { flex-wrap: wrap; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ panel: 'mcp', includeBaseIcons: false, includeBrandSymbol: false })}
<template id="tool-icon">${workspaceIcon('file')}</template>
<template id="tool-chevron">${workspaceIcon('forward')}</template>
<main class="kada-window workspace-frame settings-window mcp-window">
  <aside class="workspace-sidebar" aria-label="项目工具设置">
    <div class="workspace-brand">${kadaBrandMark}<span>Kada</span></div>
    ${workspaceNavigation('settings')}
    <nav class="workspace-nav scope-nav" aria-label="项目设置">
      <a id="scope-link" href="#settings" aria-current="location" hidden>${workspaceIcon('sliders')}工具范围</a>
      <a id="bindings-link" href="#app-bindings" hidden>${workspaceIcon('folder')}应用连接</a>
    </nav>
    <div class="workspace-project">
      <p class="workspace-project-caption">项目</p>
      <p class="workspace-project-name">${workspaceIcon('folder')}<span id="sidebar-project">本机项目</span></p>
      <nav id="settings-threads" class="workspace-threads" aria-label="最近会话" hidden></nav>
    </div>
  </aside>
  <div class="settings-main">
  <header class="workspace-toolbar">
    <a id="back" class="workspace-icon-button settings-back" href="/workbench?view=settings">← 返回设置</a>
    <h1>项目 MCP 工具</h1>
    ${workspaceToolbarActions()}
  </header>
  <div class="kada-content">
  <section id="settings" class="c1-stack" aria-label="项目工具范围" hidden>
    <header class="c1-hero">
      <div class="c1-hero-main"><span class="c1-hero-icon">${workspaceIcon('globe')}</span><div class="c1-hero-copy"><h2 class="c1-hero-title" id="connection-count">项目连接</h2><p class="c1-hero-meta"><span id="project"></span> · <span id="scope"></span></p></div></div>
      <button id="manage-connections" class="primary" type="button">管理连接</button>
    </header>
    <dialog id="connection-access" aria-labelledby="connection-access-title">
      <h2 id="connection-access-title">打开 MCP 连接管理</h2>
      <p>在 Kada 终端运行 <code>npm run harness -- mcp connections</code> 获取管理链接。</p>
      <button id="close-connection-access" type="button">关闭</button>
    </dialog>
    <div class="c1-surface"><label class="c1-row"><span class="c1-row-copy"><strong>继承已启用工具</strong></span><input type="checkbox" id="inherit"></label></div>
    <h2 id="tool-scope-title">项目工具范围</h2>
    <label class="c1-search-bar">${workspaceIcon('search')}<input id="tool-search" type="search" aria-label="搜索连接或工具" placeholder="搜索连接或工具"></label>
    <div id="connections" class="c1-surface"></div>
  </section>
  <div id="scope-actions" class="c1-footer"><p id="status" role="status" aria-live="polite"></p><button id="save" class="primary" type="button" hidden>保存工具范围</button></div>
  <section id="app-bindings" class="c1-stack" aria-labelledby="app-bindings-title" hidden>
    <h2 id="app-bindings-title">应用连接</h2>
    <p id="bindings-status" class="binding-status error" role="status" hidden></p>
    <div class="binding-list c1-surface">
    <details>
      <summary class="c1-row">${workspaceIcon('mail')}<span class="c1-row-copy"><strong>Gmail</strong></span><span id="gmail-bound" class="binding-account"></span><span class="c1-dot" id="gmail-state" role="img"></span>${workspaceIcon('forward')}</summary>
      <form id="gmail-binding">
        <label class="c1-row"><span class="c1-row-copy">MCP 连接</span><select name="connection" required></select></label>
        <p id="gmail-help" class="binding-help" role="status" hidden></p>${connectionGuide}
        <label class="c1-row"><span class="c1-row-copy">邮箱地址</span><input name="email" type="email" maxlength="320" required></label>
        <label class="c1-row"><span class="c1-row-copy">允许助手访问 Gmail</span><input name="allowAssistant" type="checkbox"></label>
        <div class="binding-action">
          <button type="submit" class="primary">保存 Gmail</button>
          <button type="button" class="secondary" name="clear">解除 Gmail 绑定</button>
        </div>
        <p class="binding-status" role="status"></p>
      </form>
    </details>
    <details>
      <summary class="c1-row">${workspaceIcon('calendar')}<span class="c1-row-copy"><strong>Google 日历</strong></span><span id="calendar-bound" class="binding-account"></span><span class="c1-dot" id="calendar-state" role="img"></span>${workspaceIcon('forward')}</summary>
      <form id="calendar-binding">
        <label class="c1-row"><span class="c1-row-copy">MCP 连接</span><select name="connection" required></select></label>
        <p id="calendar-help" class="binding-help" role="status" hidden></p>${connectionGuide}
        <label class="c1-row"><span class="c1-row-copy">账号别名</span><input name="account" maxlength="64" required></label>
        <button type="button" class="secondary" name="discover" hidden>读取可用日历</button>
        <label class="c1-row" id="calendar-choices" hidden><span class="c1-row-copy">可用日历</span><select name="selectedCalendar"></select></label>
        <label class="c1-row"><span class="c1-row-copy">日历 ID</span><input name="calendarId" placeholder="primary" maxlength="512" required></label>
        <label class="c1-row"><span class="c1-row-copy">IANA 时区</span><input name="timeZone" placeholder="Asia/Shanghai" maxlength="128" required></label>
        <label class="c1-row"><span class="c1-row-copy">允许助手访问日历</span><input name="allowAssistant" type="checkbox"></label>
        <div class="binding-action">
          <button type="submit" class="primary">保存 Google 日历</button>
          <button type="button" class="secondary" name="clear">解除日历绑定</button>
        </div>
        <p class="binding-status" role="status"></p>
      </form>
    </details>
    </div>
  </section>
  </div>
  </div>
</main>
<script nonce="__MCP_NONCE__">
${workspaceConversationScript}
${workspaceSettingsScript}
${workspaceFeedbackScript}
const field = id => document.getElementById(id);
const inherit = field('inherit'), connections = field('connections'), save = field('save'), status = field('status');
const key = 'kada-project-mcp-session';
let token, entries = [], busy = false;
const scopeGuard = workspaceUnsaved(() => ({ inherit: inherit.checked, tools: entries.filter(item => item.input.checked).map(({ id, tool }) => [id, tool]) }));
const guards = [scopeGuard];
const leave = () => !busy && !gmail.pending() && !calendar.pending() && workspaceLeave(guards);
document.querySelectorAll('.product-rail a[href], .settings-nav-sidebar a[href]').forEach(link => {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
});
document.addEventListener('click', event => { const link = event.target.closest('a[href]'); if (link && !link.closest('.product-rail, .settings-nav-sidebar') && !link.getAttribute('href').startsWith('#') && !leave()) event.preventDefault(); });
function markSection() {
  const link = field(location.hash === '#app-bindings' ? 'bindings-link' : 'scope-link');
  document.querySelector('.scope-nav [aria-current]')?.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
}
window.addEventListener('hashchange', markSection);

async function request(path, method = 'GET', input) {
  const response = await fetch('/project-mcp/' + path, { method, headers: {
    ...(token ? {Authorization:'Bearer ' + token} : {}), ...(input ? {'Content-Type':'application/json'} : {}),
  }, ...(input ? {body:JSON.stringify(input)} : {}) });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(key);
    throw new Error(result.error || '项目设置请求失败');
  }
  return result;
}

function controls() {
  inherit.disabled = busy;
  save.disabled = busy;
  for (const group of connections.querySelectorAll('fieldset')) group.disabled = busy || inherit.checked;
}

function filterTools(openMatches = false) {
  const query = field('tool-search').value.trim().toLocaleLowerCase();
  let matches = 0;
  for (const group of connections.querySelectorAll('details')) {
    const sourceMatches = group.dataset.connection.toLocaleLowerCase().includes(query);
    const tools = group.querySelectorAll('.tool-row');
    for (const row of tools) row.hidden = !sourceMatches && !row.dataset.tool.toLocaleLowerCase().includes(query);
    group.hidden = !Array.from(tools).some(row => !row.hidden);
    if (!group.hidden) {
      matches++;
      if (openMatches && query && !sourceMatches) group.open = true;
    }
  }
  field('tools-empty').hidden = matches > 0;
  field('tools-empty').textContent = query && entries.length ? '没有匹配的连接或工具' : '暂无已启用的 MCP 工具';
}

async function refresh() {
  const state = await request('state');
  field('project').textContent = state.project.split(/[\\/]/).filter(Boolean).at(-1) || state.project;
  field('project').title = state.project;
  field('sidebar-project').textContent = field('project').textContent;
  field('scope').textContent = state.tools === null ? '继承工具范围' : '允许 ' + state.tools.length + ' 项工具';
  field('connection-count').textContent = state.connections.length + ' 个已启用连接';
  inherit.checked = state.tools === null;
  const selected = new Set((state.tools ?? []).map(item => JSON.stringify([item.id, item.tool])));
  const openGroups = new Set(Array.from(connections.querySelectorAll('details[open]'), group => group.dataset.connection));
  connections.replaceChildren();
  entries = [];
  for (const connection of state.connections) {
    const disclosure = document.createElement('details'), heading = document.createElement('summary');
    const group = document.createElement('fieldset'), dot = document.createElement('span');
    const title = document.createElement('span'), name = document.createElement('strong'), count = document.createElement('small');
    disclosure.dataset.connection = connection.id;
    disclosure.open = openGroups.has(connection.id);
    heading.className = 'c1-row';
    title.className = 'c1-row-copy';
    name.textContent = connection.id;
    count.textContent = connection.tools.length + ' 项工具';
    title.append(name, count);
    dot.className = 'c1-dot';
    dot.dataset.state = 'ready';
    dot.title = '连接已启用';
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', dot.title);
    heading.append(field('tool-icon').content.cloneNode(true), title, dot, field('tool-chevron').content.cloneNode(true));
    disclosure.append(heading, group);
    group.setAttribute('aria-label', connection.id);
    for (const tool of connection.tools) {
      const row = document.createElement('label'), input = document.createElement('input');
      const name = document.createElement('span');
      row.className = 'tool-row c1-row';
      row.dataset.tool = tool;
      input.type = 'checkbox';
      input.checked = state.tools === null || selected.has(JSON.stringify([connection.id, tool]));
      name.textContent = tool;
      name.className = 'c1-row-copy';
      row.append(name, input);
      group.append(row);
      entries.push({ id: connection.id, tool, input });
    }
    connections.append(disclosure);
  }
  const empty = document.createElement('div');
  empty.id = 'tools-empty';
  empty.className = 'settings-empty';
  empty.setAttribute('role', 'status');
  connections.append(empty);
  filterTools();
  field('scope-link').hidden = field('settings').hidden = save.hidden = false;
  controls();
  scopeGuard.reset();
  return state.project;
}

function bindingEditor(kind, fields, display) {
  const form = field(kind + '-binding'), connection = form.elements.connection;
  const clear = form.elements.clear, submit = form.querySelector('[type=submit]');
  const discover = form.elements.discover, found = form.elements.selectedCalendar;
  const choices = discover ? field('calendar-choices') : undefined;
  const status = form.querySelector('.binding-status'), current = field(kind + '-bound');
  const identity = item => item ? JSON.stringify([item.id,item.revision]) : '';
  let source = null, candidates = [], calendars = [], pending = false, initialized = false, version = 0;
  const guard = workspaceUnsaved(() => ({ connection: connection.value, ...Object.fromEntries(fields.map(name => [name, form.elements[name].value])), allowAssistant: form.elements.allowAssistant.checked }));
  guards.push(guard);
  const selectedConnection = () => candidates.find(item => identity(item) === connection.value);

  function controls() {
    const eligible = selectedConnection();
    connection.disabled = pending || !candidates.length;
    for (const name of fields) form.elements[name].disabled = pending;
    form.elements.allowAssistant.disabled = pending;
    submit.disabled = pending || !eligible;
    clear.disabled = pending || !source;
    const help = field(kind + '-help');
    help.hidden = Boolean(eligible);
    help.textContent = candidates.length ? '请先选择一个已启用的只读连接，再保存绑定。'
      : kind === 'gmail' ? '没有可用的 Gmail 只读连接。请先登记并测试连接，启用 search_gmail_messages 和 get_gmail_message_content，并加入当前项目的工具范围。'
      : '没有可用的日历只读连接。请先登记并测试连接，启用 list-events，并加入当前项目的工具范围。';
    if (discover) {
      discover.hidden = eligible?.canListCalendars !== true;
      discover.disabled = pending || !form.elements.account.value.trim();
      found.disabled = pending;
      choices.hidden = discover.hidden || calendars.length === 0;
    }
  }

  function render(next, resetFields) {
    const resetGuard = resetFields || !initialized;
    const selected = resetFields || !initialized ? identity(next.source) : connection.value;
    candidates = next.connections;
    source = next.source;
    connection.replaceChildren(new Option(candidates.length ? '选择已启用的连接' : '无可用的只读连接',''));
    for (const item of candidates) connection.add(new Option(item.id,identity(item)));
    if (selected && !candidates.some(item => identity(item) === selected)) {
      const previous = new Option(JSON.parse(selected)[0] + '（设置已变化，请重新选择）',selected);
      previous.disabled = true;
      connection.add(previous);
    }
    connection.value = selected;
    if (resetFields || !initialized) {
      for (const name of fields) form.elements[name].value = source?.[name] ?? '';
      form.elements.allowAssistant.checked = source?.allowAssistant === true;
    }
    current.textContent = source ? display(source) : '';
    const dot = field(kind + '-state');
    const available = source && candidates.some(item => identity(item) === identity(source));
    dot.dataset.state = available ? 'ready' : source || candidates.length ? 'warn' : '';
    dot.title = available ? '已绑定 · ' + display(source) : source ? '绑定的连接已变化，请重新选择' : candidates.length ? '未绑定' : '没有可用的只读连接';
    dot.setAttribute('aria-label', dot.title);
    initialized = true;
    controls();
    if (resetGuard) guard.reset();
  }

  async function saveBinding(method) {
    if (pending) return;
    const item = selectedConnection();
    if (method === 'PUT' && !item) return;
    const body = method === 'PUT' ? { id:item.id,revision:item.revision,allowAssistant:form.elements.allowAssistant.checked } : undefined;
    if (body) for (const name of fields) body[name] = form.elements[name].value.trim();
    pending = true;
    version++;
    status.textContent = '正在保存';
    status.classList.remove('error');
    controls();
    const action = method === 'PUT' ? submit : clear;
    workspaceButtonBusy(action, true, method === 'PUT' ? '正在保存…' : '正在解除…');
    try {
      const saved = await request(kind + '-source',method,body);
      if (method === 'DELETE') calendars = [];
      render({source:saved.source,connections:candidates},true);
      status.textContent = method === 'PUT' ? '已保存绑定' : '已解除绑定';
    } catch (error) {
      status.classList.add('error');
      status.textContent = error.message;
    } finally {
      pending = false;
      version++;
      workspaceButtonBusy(action, false);
      controls();
    }
  }

  async function discoverCalendars() {
    const item = selectedConnection(), account = form.elements.account.value.trim();
    if (pending || !item?.canListCalendars || !account) return;
    pending = true;
    status.textContent = '正在读取日历';
    status.classList.remove('error');
    controls();
    try {
      const result = await request('calendar-options','POST',{id:item.id,revision:item.revision,account});
      calendars = result.calendars;
      found.replaceChildren(new Option('选择日历',''));
      for (const entry of calendars) found.add(new Option(entry.title,entry.id));
      status.textContent = calendars.length ? '请选择日历' : '此账号没有可选日历';
    } catch (error) {
      status.classList.add('error');
      status.textContent = error.message;
    } finally {
      pending = false;
      controls();
    }
  }
  function resetCalendarChoices() {
    calendars = [];
    controls();
  }

  connection.addEventListener('change',resetCalendarChoices);
  if (discover) {
    form.elements.account.addEventListener('input',resetCalendarChoices);
    discover.addEventListener('click',() => void discoverCalendars());
    found.addEventListener('change',() => {
      const selected = calendars.find(calendar => calendar.id === found.value);
      if (!selected) return;
      form.elements.calendarId.value = selected.id;
      if (selected.timeZone && !form.elements.timeZone.value.trim()) form.elements.timeZone.value = selected.timeZone;
    });
  }
  form.addEventListener('submit',event => { event.preventDefault(); void saveBinding('PUT'); });
  clear.addEventListener('click',() => void saveBinding('DELETE'));
  controls();
  return {
    version:() => version,
    pending:() => pending,
    refresh:(next,initial,observedVersion) => render(observedVersion === version ? next : {...next,source},initial),
  };
}

const gmail = bindingEditor('gmail',['email'],source => source.email);
const calendar = bindingEditor('calendar',['account','calendarId','timeZone'],source => source.account + ' / ' + source.calendarId);

async function refreshBindings(initial = false) {
  const versions = [gmail.version(),calendar.version()];
  const status = field('bindings-status');
  try {
    const apps = await request('bindings');
    gmail.refresh(apps.gmail,initial,versions[0]);
    calendar.refresh(apps.calendar,initial,versions[1]);
    status.hidden = true;
  } catch (error) {
    status.textContent = error.message;
    status.hidden = false;
  }
  field('bindings-link').hidden = field('app-bindings').hidden = false;
}

field('tool-search').addEventListener('input', () => filterTools(true));
field('close-connection-access').addEventListener('click', () => field('connection-access').close());
field('manage-connections').addEventListener('click', () => {
  if (!sessionStorage.getItem('kada-mcp-connections-session')) {
    field('connection-access').showModal();
    return;
  }
  if (leave()) location.assign('/mcp-connections');
});
inherit.addEventListener('change', controls);
save.addEventListener('click', async () => {
  if (busy) return;
  const tools = inherit.checked ? null : entries.filter(item => item.input.checked).map(({id, tool}) => ({id, tool}));
  busy = true;
  status.textContent = '正在保存';
  status.classList.remove('error');
  controls();
  workspaceButtonBusy(save, true);
  try {
    await request('tools', 'PUT', {tools});
    await refresh();
    await refreshBindings();
    status.textContent = '已保存项目工具范围';
  } catch (error) {
    status.classList.add('error');
    status.textContent = error.message;
  } finally { busy = false; workspaceButtonBusy(save, false); controls(); }
});

async function open() {
  const ticket = location.hash.slice(1);
  if (ticket && ticket !== 'settings' && ticket !== 'app-bindings') {
    history.replaceState(null, '', location.pathname);
    token = (await request('session', 'POST', {ticket})).token;
    sessionStorage.setItem(key, token);
  } else token = sessionStorage.getItem(key);
  if (!token) throw new Error('请从 Kada 的 mcp browser 命令打开项目设置。');
  const project = await refresh();
  await refreshBindings(true);
  markSection();
  if (location.hash === '#app-bindings') field('app-bindings').scrollIntoView();
  void showWorkspaceConversations({ project }, leave).catch(() => {});
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; });
</script>
</body>
</html>`;
