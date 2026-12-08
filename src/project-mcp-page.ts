// UI patterns adapted for Kada from suparagent f2ae9d0 (Apache-2.0), IntegrationsSettings.tsx and ConnectedAppsSection.tsx (tabs and bindings).
// Grouped rows and switches follow OpenMausBot 3aec210, SettingsPrimitives.tsx, and rakazo e64d732, SettingsRows.tsx (both Apache-2.0).
import { kadaWebTheme } from './web-theme.js';
import { kadaBrandSymbol } from './kada-brand.js';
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
  <title>应用与工具（项目 MCP 工具） · Kada</title>
  <style>
    ${kadaWebTheme}
    ${workspaceShellStyle}
    ${workspaceSettingsStyle}
    .settings-shell .mcp-window { background: var(--inspector-bg); }
    .mcp-window #project:not(:empty) { max-width: min(240px, 45vw); }
    .mcp-window .settings-content { display: grid; gap: 16px; align-content: start; }
    .mcp-window .settings-page-head { margin: 0; }
    .mcp-window .settings-subtitle { margin-block-start: 3px; font-size: 12.5px; }
    .mcp-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 16px; }
    .mcp-kpis > div { min-width: 0; padding: 11px 14px; border-radius: 11px; }
    .mcp-kpis span { display: block; color: var(--muted); font-size: 12px; }
    .mcp-kpis strong { display: block; margin-top: 2px; font-size: 18px; line-height: 1.25; font-weight: 650; overflow-wrap: anywhere; }
    .mcp-card { overflow: visible; }
    .scope-nav { display: flex; flex-wrap: wrap; gap: 4px; padding: 6px 16px 0; border-bottom: 1px solid var(--line); }
    .scope-nav a { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 10px;
      margin-bottom: -1px; border-bottom: 2px solid transparent; color: var(--muted); font-size: 13px; text-decoration: none; }
    .scope-nav a[aria-current] { border-bottom-color: var(--brand); color: var(--ink); font-weight: 600; }
    .scope-nav a:focus-visible { outline-offset: -2px; }
    .scope-rule { border-bottom: 1px solid var(--line); }
    .scope-search { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; justify-content: space-between;
      padding: 10px 16px; border-bottom: 1px solid var(--line); background: var(--inspector-bg); }
    .scope-search .c1-search-bar { flex: 1 1 190px; max-width: 300px; min-height: 32px; border: 1px solid var(--control-line); background: var(--surface); }
    #tool-hint { color: var(--muted); font-size: 12px; }
    .mcp-window .c1-row-copy { overflow-wrap: anywhere; }
    #connection-access { max-width: min(440px, calc(100% - 32px)); padding: 18px; border: 1px solid var(--line); border-radius: 13px; background: var(--surface); color: var(--ink); }
    #connection-access p { overflow-wrap: anywhere; }
    .mcp-window .c1-search-bar .workspace-icon { width: 16px; height: 16px; }
    .mcp-window .c1-row > :is(select, input:not([type=checkbox])) { width: min(56%, 240px); min-width: 0; }
    :is(#connections, .binding-list) > details, #connections fieldset {
      margin: 0; padding: 0; border: 0; border-radius: 0; min-inline-size: 0; background: transparent;
    }
    :is(#connections, .binding-list) > details + details { border-top: 1px solid var(--line); }
    :is(#connections, .binding-list) > details > summary { list-style: none; margin: 0; gap: 10px; padding: 10px 16px; min-height: 54px; }
    :is(#connections, .binding-list) > details > summary::-webkit-details-marker { display: none; }
    .mcp-leading { display: inline-grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 8px; background: var(--panel); color: var(--muted); }
    .mcp-leading .workspace-icon, .mcp-chevron .workspace-icon { width: 16px; height: 16px; }
    .mcp-chevron { display: inline-flex; flex: none; color: var(--muted); }
    :is(#connections, .binding-list) > details[open] > summary .mcp-chevron { rotate: 90deg; }
    :is(#connections, .binding-list) > details[open] > summary { border-bottom: 1px solid var(--line); }
    #connections fieldset, .binding-list form { background: var(--inspector-bg); }
    #connections .tool-row { min-height: 42px; padding: 8px 16px 8px 58px; }
    .tool-row .c1-row-copy { font: 12px/1.6 ui-monospace, "Cascadia Mono", Consolas, monospace; }
    #connections fieldset:disabled .tool-row { color: var(--muted); }
    #connections fieldset:disabled input { opacity: .5; }
    .mcp-badge { display: inline-flex; flex: none; align-items: center; gap: 5px; padding: 0 7px; border: 1px solid var(--line);
      border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 11px; white-space: nowrap; }
    .mcp-badge[data-state="ready"] { background: var(--mint-bg); color: var(--mint-ink); }
    .mcp-badge[data-state="warn"] { background: var(--amber-bg); color: var(--amber-ink); }
    .scope-footer { position: sticky; bottom: 0; z-index: 1; margin: 0; padding: 11px 16px;
      border-top: 1px solid var(--line); border-radius: 0 0 12px 12px; background: var(--inspector-bg); }
    .settings-management .scope-footer #status:not(:empty) { display: block; margin: 0; padding: 0; border: 0; background: transparent; overflow-wrap: anywhere; font-size: 12px; }
    .scope-footer #status[data-dirty="true"]:not(.error) { color: var(--amber-ink); }
    #save { flex: none; }
    #connection-access h2 { margin: 0; font-size: 15px; font-weight: 600; }
    .binding-list, .binding-list > details:last-child, .binding-list > details:last-child > form { border-radius: 0 0 12px 12px; }
    .binding-action { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 11px 16px; }
    .binding-help, .binding-guide, .binding-status:not(:empty) { margin: 8px 16px; color: var(--muted); font-size: 13px; }
    .binding-status:empty { display: none; }
    #status.error, .binding-status.error { color: var(--error); }
    .binding-status { overflow-wrap: anywhere; }
    .binding-guide p { margin-block: 8px; }
    .binding-list button[name=discover] { margin: 8px 16px; }
    .mcp-window .workspace-project:not(:has(#navigation button:not([hidden]), #settings-threads:not([hidden]))) { display: none; }
    @media (hover: hover) {
      .scope-nav a:hover { color: var(--ink); }
      :is(#connections, .binding-list) > details > summary:hover { background: var(--hover); }
    }
    @media (max-width: 600px) {
      .mcp-kpis { grid-template-columns: 1fr; }
      .scope-nav a, .scope-search .c1-search-bar { min-height: 44px; }
      #connections .tool-row { min-height: 44px; padding-inline-start: 16px; }
      .binding-list form > label:has(> :is(select, input:not([type=checkbox]))) { flex-wrap: wrap; gap: 6px; }
      .binding-list form > label > :is(select, input:not([type=checkbox])) { flex-basis: 100%; }
      .scope-footer { padding-bottom: max(11px, env(safe-area-inset-bottom)); }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell settings-management">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ panel: 'mcp', includeBaseIcons: false, includeBrandSymbol: false })}
<template id="tool-icon"><span class="mcp-leading">${workspaceIcon('globe')}</span></template>
<template id="tool-chevron"><span class="mcp-chevron">${workspaceIcon('forward')}</span></template>
<main class="kada-window settings-window mcp-window">
  <header class="kada-titlebar">
    <button id="settings-nav-toggle" type="button" aria-label="设置目录" hidden>目录</button>
    <a id="back" class="settings-back" href="/workbench?view=settings">← 返回设置</a>
    <h1>应用与工具</h1>
    ${workspaceToolbarActions()}
    <p id="project"></p>
  </header>
  <div class="settings-content">
    <header class="settings-page-head">
      <div><h2>应用与工具</h2><p class="settings-subtitle">设置本项目可调用的 MCP 工具，并管理 Gmail 与 Google 日历绑定。</p></div>
      <div class="actions"><button id="manage-connections" class="primary" type="button" disabled>管理 MCP 连接</button></div>
    </header>
    <p id="page-error" class="binding-status error" role="status"></p>
    <dialog id="connection-access" aria-labelledby="connection-access-title">
      <h2 id="connection-access-title">打开 MCP 连接管理</h2>
      <p>在 Kada 终端运行 <code>npm run harness -- mcp connections</code> 获取管理链接。</p>
      <button id="close-connection-access" type="button">关闭</button>
    </dialog>
    <div id="mcp-overview" hidden>
      <div class="mcp-kpis" aria-label="项目应用与工具概览" role="group">
        <div class="c1-surface"><span>已启用 MCP 连接</span><strong id="connection-count">—</strong></div>
        <div class="c1-surface"><span>项目工具范围</span><strong id="scope">—</strong></div>
        <div class="c1-surface"><span>已绑定应用</span><strong id="binding-count">—</strong></div>
      </div>
      <div class="c1-surface mcp-card">
        <nav class="scope-nav" aria-label="项目设置">
          <a id="scope-link" href="#settings" aria-controls="settings"><span id="tool-scope-title">项目工具范围</span></a>
          <a id="bindings-link" href="#app-bindings" aria-controls="app-bindings"><span id="app-bindings-title">应用连接</span></a>
        </nav>
          <section id="settings" aria-labelledby="tool-scope-title" hidden>
            <label class="c1-row scope-rule"><span class="c1-row-copy"><strong>继承已启用工具</strong><small id="inherit-description">开启后沿用全局已启用的 MCP 工具。关闭后可为本项目单独选择。</small></span><input type="checkbox" role="switch" id="inherit" aria-label="继承已启用工具" aria-describedby="inherit-description"></label>
            <div class="scope-search">
              <label class="c1-search-bar">${workspaceIcon('search')}<input id="tool-search" type="search" aria-label="搜索连接或工具" placeholder="搜索连接或工具"></label>
              <span id="tool-hint"></span>
            </div>
            <div id="connections"></div>
            <div id="scope-actions" class="c1-footer scope-footer"><p id="status" role="status" aria-live="polite"></p><button id="save" class="primary" type="button" hidden>保存工具范围</button></div>
          </section>
          <section id="app-bindings" aria-labelledby="app-bindings-title" hidden>
            <p id="bindings-status" class="binding-status error" role="status" hidden></p>
            <div id="binding-list" class="binding-list" hidden>
              <details>
                <summary class="c1-row"><span class="mcp-leading">${workspaceIcon('mail')}</span><span class="c1-row-copy"><strong>Gmail</strong><small id="gmail-bound"></small></span><span class="mcp-badge" id="gmail-state" role="img"><span class="c1-dot" aria-hidden="true"></span><span></span></span><span class="mcp-chevron">${workspaceIcon('forward')}</span></summary>
                <form id="gmail-binding">
                  <label class="c1-row"><span class="c1-row-copy">MCP 连接</span><select name="connection" required></select></label>
                  <p id="gmail-help" class="binding-help" role="status" hidden></p>${connectionGuide}
                  <label class="c1-row"><span class="c1-row-copy">邮箱地址</span><input name="email" type="email" maxlength="320" required></label>
                  <label class="c1-row"><span class="c1-row-copy">允许助手访问 Gmail</span><input name="allowAssistant" type="checkbox" role="switch"></label>
                  <div class="binding-action">
                    <button type="button" class="secondary" name="clear">解除 Gmail 绑定</button>
                    <button type="submit" class="primary">保存 Gmail</button>
                  </div>
                  <p class="binding-status" role="status"></p>
                </form>
              </details>
              <details>
                <summary class="c1-row"><span class="mcp-leading">${workspaceIcon('calendar')}</span><span class="c1-row-copy"><strong>Google 日历</strong><small id="calendar-bound"></small></span><span class="mcp-badge" id="calendar-state" role="img"><span class="c1-dot" aria-hidden="true"></span><span></span></span><span class="mcp-chevron">${workspaceIcon('forward')}</span></summary>
                <form id="calendar-binding">
                  <label class="c1-row"><span class="c1-row-copy">MCP 连接</span><select name="connection" required></select></label>
                  <p id="calendar-help" class="binding-help" role="status" hidden></p>${connectionGuide}
                  <label class="c1-row"><span class="c1-row-copy">账号别名</span><input name="account" maxlength="64" required></label>
                  <button type="button" class="secondary" name="discover" hidden>读取可用日历</button>
                  <label class="c1-row" id="calendar-choices" hidden><span class="c1-row-copy">可用日历</span><select name="selectedCalendar"></select></label>
                  <label class="c1-row"><span class="c1-row-copy">日历 ID</span><input name="calendarId" placeholder="primary" maxlength="512" required></label>
                  <label class="c1-row"><span class="c1-row-copy">IANA 时区</span><input name="timeZone" placeholder="Asia/Shanghai" maxlength="128" required></label>
                  <label class="c1-row"><span class="c1-row-copy">允许助手访问日历</span><input name="allowAssistant" type="checkbox" role="switch"></label>
                  <div class="binding-action">
                    <button type="button" class="secondary" name="clear">解除日历绑定</button>
                    <button type="submit" class="primary">保存 Google 日历</button>
                  </div>
                  <p class="binding-status" role="status"></p>
                </form>
              </details>
            </div>
          </section>
      </div>
    </div>
    <details class="workspace-project">
      <summary>项目会话 · <span id="sidebar-project">本机项目</span></summary>
      ${workspaceNavigation('settings')}
      <nav id="settings-threads" class="workspace-threads" aria-label="最近会话" hidden></nav>
    </details>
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
const scopeGuard = workspaceUnsaved(() => ({ inherit: inherit.checked, tools: entries.filter(item => item.checked).map(({ id, tool }) => [id, tool]) }));
const guards = [scopeGuard];
const leave = () => !busy && !gmail.pending() && !calendar.pending() && workspaceLeave(guards);
document.querySelectorAll('.product-rail a[href], .settings-nav-sidebar a[href]').forEach(link => {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
});
document.addEventListener('click', event => { const link = event.target.closest('a[href]'); if (link && !link.closest('.product-rail, .settings-nav-sidebar') && !link.getAttribute('href').startsWith('#') && !leave()) event.preventDefault(); });
function markSection() {
  const bindings = location.hash === '#app-bindings';
  const link = field(bindings ? 'bindings-link' : 'scope-link');
  document.querySelector('.scope-nav [aria-current]')?.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
  field('settings').hidden = bindings;
  field('app-bindings').hidden = !bindings;
}
window.addEventListener('hashchange', markSection);
markSection();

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

function renderScopeSummary() {
  for (const entry of entries) entry.input.checked = inherit.checked || entry.checked;
  for (const group of connections.querySelectorAll('details')) {
    const tools = group.querySelectorAll('.tool-row input');
    const enabled = group.querySelectorAll('.tool-row input:checked').length;
    group.querySelector('.tool-count').textContent = enabled + ' / ' + tools.length + ' 项';
  }
  const enabled = entries.filter(item => item.checked).length;
  field('scope').textContent = inherit.checked ? '继承全部' : '允许 ' + enabled + ' / ' + entries.length + ' 项';
  field('tool-hint').textContent = inherit.checked ? '关闭继承后可单独选择工具' : '保存工具范围后生效';
}

function showScopeDraft() {
  controls();
  renderScopeSummary();
  const dirty = scopeGuard.dirty();
  status.dataset.dirty = String(dirty);
  status.classList.remove('error');
  status.textContent = dirty ? '工具范围有未保存修改' : '当前工具范围已同步';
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
  field('connection-count').textContent = state.connections.length + ' 个';
  inherit.checked = state.tools === null;
  const selected = new Set((state.tools ?? []).map(item => JSON.stringify([item.id, item.tool])));
  const openGroups = new Set(Array.from(connections.querySelectorAll('details[open]'), group => group.dataset.connection));
  connections.replaceChildren();
  entries = [];
  for (const connection of state.connections) {
    const disclosure = document.createElement('details'), heading = document.createElement('summary');
    const group = document.createElement('fieldset'), dot = document.createElement('span');
    const title = document.createElement('span'), name = document.createElement('strong');
    const badge = document.createElement('span'), count = document.createElement('span');
    disclosure.dataset.connection = connection.id;
    disclosure.open = openGroups.has(connection.id);
    heading.className = 'c1-row';
    title.className = 'c1-row-copy';
    name.textContent = connection.id;
    title.append(name);
    badge.className = 'mcp-badge';
    badge.dataset.state = 'ready';
    count.className = 'tool-count';
    dot.className = 'c1-dot';
    dot.dataset.state = 'ready';
    dot.setAttribute('aria-hidden', 'true');
    badge.append(dot, count);
    heading.append(field('tool-icon').content.cloneNode(true), title, badge, field('tool-chevron').content.cloneNode(true));
    disclosure.append(heading, group);
    group.setAttribute('aria-label', connection.id);
    for (const tool of connection.tools) {
      const row = document.createElement('label'), input = document.createElement('input');
      const name = document.createElement('span');
      row.className = 'tool-row c1-row';
      row.dataset.tool = tool;
      input.type = 'checkbox';
      input.setAttribute('role', 'switch');
      name.textContent = tool;
      name.className = 'c1-row-copy';
      row.append(name, input);
      group.append(row);
      const entry = { id: connection.id, tool, input, checked: inherit.checked || selected.has(JSON.stringify([connection.id, tool])) };
      input.addEventListener('change', () => {
        entry.checked = input.checked;
        showScopeDraft();
      });
      entries.push(entry);
    }
    connections.append(disclosure);
  }
  const empty = document.createElement('div');
  empty.id = 'tools-empty';
  empty.className = 'settings-list-empty';
  empty.setAttribute('role', 'status');
  connections.append(empty);
  filterTools();
  field('mcp-overview').hidden = save.hidden = false;
  field('manage-connections').disabled = false;
  controls();
  renderScopeSummary();
  scopeGuard.reset();
  status.dataset.dirty = 'false';
  return state.project;
}

function updateBindingCount() {
  const count = Number(gmail.bound()) + Number(calendar.bound());
  field('binding-count').textContent = count + ' / 2';
}

function bindingEditor(kind, fields, display, description) {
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
    current.textContent = source ? display(source) : description;
    const badge = field(kind + '-state');
    const available = source && candidates.some(item => identity(item) === identity(source));
    badge.dataset.state = badge.firstElementChild.dataset.state = available ? 'ready' : source ? 'warn' : '';
    badge.lastElementChild.textContent = available ? '已绑定' : source ? '需更新' : '未绑定';
    badge.title = available ? '已绑定 · ' + display(source) : source ? '绑定的连接已变化，请重新选择' : candidates.length ? '未绑定' : '未绑定 · 没有可用的只读连接';
    badge.setAttribute('aria-label', badge.title);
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
      updateBindingCount();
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
    bound:() => Boolean(source),
    version:() => version,
    pending:() => pending,
    refresh:(next,initial,observedVersion) => render(observedVersion === version ? next : {...next,source},initial),
  };
}

const gmail = bindingEditor('gmail',['email'],source => source.email,'绑定只读连接，用于邮件检索与提醒');
const calendar = bindingEditor('calendar',['account','calendarId','timeZone'],source => source.account + ' / ' + source.calendarId,'绑定只读连接，用于读取日程和推送事件');

async function refreshBindings(initial = false) {
  const versions = [gmail.version(),calendar.version()];
  const status = field('bindings-status');
  try {
    const apps = await request('bindings');
    gmail.refresh(apps.gmail,initial,versions[0]);
    calendar.refresh(apps.calendar,initial,versions[1]);
    updateBindingCount();
    status.hidden = true;
  } catch (error) {
    status.textContent = error.message;
    status.hidden = false;
  }
  field('binding-list').hidden = false;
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
inherit.addEventListener('change', showScopeDraft);
save.addEventListener('click', async () => {
  if (busy) return;
  const tools = inherit.checked ? null : entries.filter(item => item.checked).map(({id, tool}) => ({id, tool}));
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
    markSection();
    token = (await request('session', 'POST', {ticket})).token;
    sessionStorage.setItem(key, token);
  } else token = sessionStorage.getItem(key);
  if (!token) throw new Error('请从 Kada 的 mcp browser 命令打开项目设置。');
  const project = await refresh();
  status.textContent = '当前工具范围已同步';
  await refreshBindings(true);
  void showWorkspaceConversations({ project }, leave).catch(() => {});
}
open().catch(error => { field('page-error').textContent = error.message; });
</script>
</body>
</html>`;
