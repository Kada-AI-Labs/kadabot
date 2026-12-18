// UI patterns adapted for Kada from suparagent f2ae9d0 (Apache-2.0), IntegrationsSettings.tsx and ConnectedAppsSection.tsx (bindings).
// Grouped rows and switches follow OpenMausBot 3aec210, SettingsPrimitives.tsx, and rakazo e64d732, SettingsRows.tsx (both Apache-2.0).
import { kadaWebTheme } from '../web-theme.js';
import { brandIcon } from '../brand-icons.js';
import { kadaBrandSymbol } from '../kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceShellStyle, workspaceToolbarActions } from '../workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from '../workspace-settings.js';
import { workspaceFeedbackScript } from '../workspace-feedback.js';
import { settingsProductRailMarkup } from '../workbench-product-shell.js';
import { settingsFormGroup, settingsLinkRow, settingsPageHeader, settingsSwitchRow } from '../settings-components.js';

const connectionGuide = '<details class="binding-guide"><summary>连接配置指引</summary><p>登记并测试连接后，启用所需的只读工具，再加入项目范围。后台来源不支持逐次批准的工具。</p></details>';
const linkIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';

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
    #page-error:empty { display: none; }
    .scope-search { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-2) var(--settings-space-3); justify-content: space-between;
      padding:10px 0;border-bottom:1px solid var(--line); }
    .scope-search .c1-search-bar { flex:1 1 190px;max-width:300px;min-height:var(--settings-control-height); }
    #tool-hint { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
    .mcp-window .c1-row-copy { overflow-wrap: anywhere; }
    #connection-access { max-width:min(440px,calc(100% - 32px));padding:var(--settings-space-4);border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink); }
    #connection-access p { overflow-wrap: anywhere; }
    .mcp-window .c1-search-bar .workspace-icon { width: 16px; height: 16px; }
    .mcp-window .c1-row > :is(select, input:not([type=checkbox])) { width: min(56%, 240px); min-width: 0; }
    :is(#connections, .binding-list) > details, #connections fieldset {
      margin: 0; padding: 0; border: 0; border-radius: 0; min-inline-size: 0; background: transparent;
    }
    :is(#connections, .binding-list) > details[open] > summary { border-bottom: 1px solid var(--line); }
    #connections fieldset, .binding-list form { background: transparent; }
    #connections .tool-row { min-height:42px;padding:var(--settings-space-2) 0 var(--settings-space-2) 30px; }
    .tool-row .c1-row-copy { font:var(--font-caption)/var(--line-caption) var(--mono-font); }
    #connections fieldset:disabled .tool-row { color: var(--muted); }
    #connections fieldset:disabled input { opacity: .5; }
    .scope-footer { margin: 0; }
    .settings-management .scope-footer #status:not(:empty) { display: block; margin: 0; padding: 0; border: 0; background: transparent; overflow-wrap: anywhere; font-size: var(--settings-font-caption);line-height:var(--line-caption); }
    .scope-footer #status[data-dirty="true"]:not(.error) { color: var(--amber-ink); }
    #save { flex: none; }
    #connection-access h2 { margin: 0; font-size: var(--settings-font-section);line-height:var(--line-section); font-weight: 600; }
    .binding-action { display:flex;justify-content:space-between;gap:var(--settings-space-2);flex-wrap:wrap;padding:14px 0; }
    .binding-help,.binding-guide,.binding-status:not(:empty) { margin:var(--settings-space-2) 0;color:var(--muted);font-size:var(--settings-font-control);line-height:var(--line-control); }
    .binding-list .settings-row-value { display:inline-flex;align-items:center;gap:6px; }
    .binding-list .settings-row-value::before { content:'';width:6px;height:6px;flex:none;border-radius:50%;background:var(--control-line); }
    .binding-list .settings-row-value[data-state=ready] { color:var(--ink); }
    .binding-list .settings-row-value[data-state=ready]::before { background:var(--mint-ink); }
    .binding-list .settings-row-value[data-state=warn]::before { background:var(--amber-ink); }
    .binding-status:empty { display: none; }
    #status.error, .binding-status.error { color: var(--error); }
    .binding-status { overflow-wrap: anywhere; }
    .binding-guide p { margin-block: var(--settings-space-2); }
    .binding-guide { padding: 0; border: 0; border-radius: 0; background: transparent; }
    .binding-list button[name=discover] { margin:var(--settings-space-2) 0; }
    .mcp-window .workspace-project:not(:has(#navigation button:not([hidden]), #settings-threads:not([hidden]))) { display: none; }
    @media (max-width: 600px) {
      .scope-search .c1-search-bar { min-height: var(--settings-control-height); }
      #connections .tool-row { min-height: 44px; padding-inline-start: var(--settings-space-4); }
      .binding-list form > label:has(> :is(select, input:not([type=checkbox]))) { flex-wrap: wrap; gap: var(--settings-space-1); }
      .binding-list form > label > :is(select, input:not([type=checkbox])) { flex-basis: 100%; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell settings-management">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ panel: 'mcp', includeBaseIcons: false, includeBrandSymbol: false })}
<template id="tool-icon"><span class="settings-row-icon" aria-hidden="true">${workspaceIcon('globe')}</span></template>
<template id="tool-chevron"><span class="settings-row-chevron" aria-hidden="true">${workspaceIcon('forward')}</span></template>
<main class="kada-window settings-window mcp-window">
  <header class="kada-titlebar">
    <button id="settings-nav-toggle" type="button" aria-label="设置目录" hidden>目录</button>
    <a id="back" class="settings-back" href="/workbench?view=settings">← 返回设置</a>
    <h1>应用与工具</h1>
    ${workspaceToolbarActions()}
    <p id="project"></p>
  </header>
  <div class="settings-content settings-mcp-content">
    ${settingsPageHeader({
      title: '应用与工具',
      subtitle: '设置本项目可调用的工具与应用。',
    })}
    <p id="page-error" class="binding-status error" role="status"></p>
    <dialog id="connection-access" aria-labelledby="connection-access-title">
      <h2 id="connection-access-title">打开 MCP 连接管理</h2>
      <p>在 Kada 终端运行 <code>npm run harness -- mcp connections</code> 获取管理链接。</p>
      <button id="close-connection-access" type="button">关闭</button>
    </dialog>
    <div id="mcp-overview" class="settings-form-stack" hidden>
      ${settingsFormGroup({
        id: 'settings', title: '项目工具范围', titleId: 'tool-scope-title',
        body: String.raw`
            ${settingsSwitchRow({
              id: 'inherit', label: '继承已启用工具',
              description: '沿用全局已启用的工具',
              descriptionId: 'inherit-description', checked: true, disabled: true,
            })}
            ${settingsLinkRow({
              tag: 'button', id: 'manage-connections', icon: linkIcon,
              label: 'MCP 连接', value: '管理连接', chevron: workspaceIcon('forward'), disabled: true,
            })}
            <div id="scope-search" class="scope-search" hidden>
              <label class="c1-search-bar">${workspaceIcon('search')}<input id="tool-search" type="search" aria-label="搜索连接或工具" placeholder="搜索连接或工具"></label>
              <span id="tool-hint"></span>
            </div>
            <div id="connections" hidden></div>`,
        footer: '<div id="scope-actions" class="c1-footer scope-footer" hidden><p id="status" role="status" aria-live="polite"></p><button id="save" class="primary" type="button" hidden>保存工具范围</button></div>',
      })}
      ${settingsFormGroup({
        id: 'app-bindings', title: '应用连接', titleId: 'app-bindings-title',
        footnote: '连接后可在项目中配置应用访问权限。',
        body: String.raw`
            <p id="bindings-status" class="binding-status error" role="status" hidden></p>
            <div id="binding-list" class="binding-list">
              <details>
                ${settingsLinkRow({ tag: 'summary', icon: brandIcon('gmail'), label: 'Gmail', valueId: 'gmail-state', value: '未连接', chevron: workspaceIcon('forward') })}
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
                ${settingsLinkRow({ tag: 'summary', icon: brandIcon('calendar'), label: 'Google 日历', valueId: 'calendar-state', value: '未连接', chevron: workspaceIcon('forward') })}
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
            </div>`,
      })}
      <details id="workspace-project" class="workspace-project">
      <summary>项目会话 · <span id="sidebar-project">当前项目</span></summary>
      ${workspaceNavigation('settings')}
      <nav id="settings-threads" class="workspace-threads" aria-label="最近会话" hidden></nav>
    </details>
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
const scopeGuard = workspaceUnsaved(() => ({ inherit: inherit.checked, tools: entries.filter(item => item.checked).map(({ id, tool }) => [id, tool]) }));
const guards = [scopeGuard];
const leave = () => !busy && !gmail.pending() && !calendar.pending() && workspaceLeave(guards);
document.querySelectorAll('.product-rail a[href], .settings-nav-sidebar a[href]').forEach(link => {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
});
document.addEventListener('click', event => { const link = event.target.closest('a[href]'); if (link && !link.closest('.product-rail, .settings-nav-sidebar') && !link.getAttribute('href').startsWith('#') && !leave()) event.preventDefault(); });
function scrollToSection() {
  const id = location.hash.slice(1);
  if (id === 'app-bindings' || id === 'settings') {
    requestAnimationFrame(() => field(id).scrollIntoView({ block: 'start' }));
  }
}
window.addEventListener('hashchange', scrollToSection);
scrollToSection();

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
  const dirty = scopeGuard.dirty();
  inherit.disabled = busy;
  save.disabled = busy || !dirty;
  save.hidden = !dirty && !busy;
  field('scope-actions').hidden = !dirty && !busy && !status.textContent;
  for (const group of connections.querySelectorAll('fieldset')) group.disabled = busy || inherit.checked;
}

function renderScopeSummary() {
  for (const entry of entries) entry.input.checked = inherit.checked || entry.checked;
  for (const group of connections.querySelectorAll('details')) {
    const tools = group.querySelectorAll('.tool-row input');
    const enabled = group.querySelectorAll('.tool-row input:checked').length;
    group.querySelector('.tool-count').textContent = enabled + ' / ' + tools.length + ' 项';
  }
  field('tool-hint').textContent = '保存工具范围后生效';
  field('scope-search').hidden = connections.hidden = inherit.checked;
  filterTools();
}

function showScopeDraft() {
  renderScopeSummary();
  const dirty = scopeGuard.dirty();
  status.dataset.dirty = String(dirty);
  status.classList.remove('error');
  status.textContent = dirty ? '工具范围有未保存修改' : '';
  controls();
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
  field('tools-empty').hidden = matches > 0 || inherit.checked && entries.length === 0;
  field('tools-empty').replaceChildren(...settingsEmptyState(query && entries.length ? '没有匹配的连接或工具' : '暂无已启用的 MCP 工具', '启用 MCP 连接后，可在这里选择项目工具。').children);
}

async function refresh() {
  const state = await request('state');
  field('project').textContent = state.project.split(/[\\/]/).filter(Boolean).at(-1) || state.project;
  field('project').title = state.project;
  field('sidebar-project').textContent = field('project').textContent;
  inherit.checked = state.tools === null;
  const selected = new Set((state.tools ?? []).map(item => JSON.stringify([item.id, item.tool])));
  const openGroups = new Set(Array.from(connections.querySelectorAll('details[open]'), group => group.dataset.connection));
  connections.replaceChildren();
  entries = [];
  for (const connection of state.connections) {
    const disclosure = document.createElement('details'), heading = document.createElement('summary');
    const group = document.createElement('fieldset');
    const title = document.createElement('span'), name = document.createElement('strong');
    const count = document.createElement('span');
    disclosure.dataset.connection = connection.id;
    disclosure.open = openGroups.has(connection.id);
    heading.className = 'settings-link-row c1-row';
    title.className = 'c1-row-copy';
    name.textContent = connection.id;
    title.append(name);
    count.className = 'settings-row-value tool-count';
    heading.append(field('tool-icon').content.cloneNode(true), title, count, field('tool-chevron').content.cloneNode(true));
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
  field('manage-connections').disabled = false;
  renderScopeSummary();
  scopeGuard.reset();
  status.dataset.dirty = 'false';
  status.classList.remove('error');
  status.textContent = '';
  field('mcp-overview').hidden = false;
  controls();
  return state.project;
}

function bindingEditor(kind, fields, display) {
  const form = field(kind + '-binding'), connection = form.elements.connection;
  const clear = form.elements.clear, submit = form.querySelector('[type=submit]');
  const discover = form.elements.discover, found = form.elements.selectedCalendar;
  const choices = discover ? field('calendar-choices') : undefined;
  const status = form.querySelector('.binding-status');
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
    const bindingState = field(kind + '-state');
    const available = source && candidates.some(item => identity(item) === identity(source));
    bindingState.textContent = available ? '已连接' : source ? '需更新' : '未连接';
    bindingState.dataset.state = available ? 'ready' : source ? 'warn' : 'idle';
    bindingState.title = available ? '已连接 · ' + display(source) : source ? '绑定的连接已变化，请重新选择' : candidates.length ? '未连接' : '未连接 · 没有可用的只读连接';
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
    token = (await request('session', 'POST', {ticket})).token;
    sessionStorage.setItem(key, token);
  } else token = sessionStorage.getItem(key);
  if (!token) throw new Error('请从 Kada 的 mcp browser 命令打开项目设置。');
  const project = await refresh();
  await refreshBindings(true);
  scrollToSection();
  void showWorkspaceConversations({ project }, leave).catch(() => {});
}
open().catch(error => { field('page-error').textContent = error.message; });
</script>
</body>
</html>`;
