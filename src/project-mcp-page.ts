import { kadaWebTheme } from './web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceShellStyle, workspaceToolbarActions } from './workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

const connectionGuide = '<details class="binding-guide"><summary>连接配置指引</summary><p>在 Kada 终端运行 <code>npm run harness -- mcp connections</code>，登记并测试连接，再选择需要的只读工具。将这些工具加入当前项目范围并保存后，返回这里重新打开页面。</p><p>需要每次批准的工具不能用作后台只读来源；此页面不会替你启用连接或授予访问权限。</p></details>';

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
    label { display:flex; align-items:center; gap:8px; overflow-wrap:anywhere; }
    .project-heading { margin-bottom: 24px; }
    .project-heading h1 { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 650; letter-spacing: -.02em; }
    .project-heading p { margin: 6px 0 0; color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
    .mcp-window .workspace-project:not(:has(#settings-threads:not([hidden]) > *)) .workspace-project-caption { display: none; }
    #tool-scope-title { margin-top: clamp(15px, 1.8vw, 27px); }
    .inherit-row { gap: 12px; min-height: 64px;
      padding: 14px 18px; border: 1px solid var(--line); border-radius: var(--panel-radius); background: var(--surface); }
    .inherit-row small { display: block; color: var(--muted); font-size: .85em; }
    #inherit { flex: none; width: 18px; height: 18px; margin: 0; accent-color: var(--brand); }
    #connections, .binding-list { border: 1px solid var(--line); border-radius: var(--panel-radius); background: var(--surface); padding-inline: clamp(11px, 1.1vw, 17px); }
    #connections:not(:empty) { margin-top: 14px; }
    #connections > p { margin: 10px 0; color: var(--muted); }
    #connections fieldset { margin: 0; padding: 0; border: 0; border-radius: 0; min-inline-size: 0; background: transparent; }
    .tool-row { display: grid; grid-template-columns: auto auto minmax(0, 1fr) minmax(0, 29%); gap: .65em;
      min-height: clamp(44px, 3.35vw, 51px); padding-block: .35em; }
    .tool-row + .tool-row, #connections fieldset + fieldset { border-top: 1px solid var(--line); }
    .tool-row input { accent-color: var(--brand); width: 1.05em; height: 1.05em; margin: 0 4px 0 2px; }
    .tool-row small { border-inline-start: 1px solid var(--line); padding-inline-start: .8em; color: var(--muted); }
    .scope-nav { margin-block-start: 0; }
    .mcp-window #navigation:not(:has(button:not([hidden]))),
    .mcp-window #navigation:has(button:not([hidden])) + .scope-nav { display: none; }
    #status, .binding-status { margin: 8px 0 0; color:var(--muted); overflow-wrap:anywhere; }
    #status { min-height: 22px; }
    #status.error, .binding-status.error { color:var(--error); }
    h2 { margin: 0 0 8px; font-size: 16px; font-weight: 600; }
    .section-hint { margin: 0 0 12px; font-size: .88em; color: var(--muted); }
    #app-bindings { margin-block: clamp(17px, 2vw, 31px) 0; }
    #app-bindings summary { display: flex; align-items: center; gap: .9em; min-height: clamp(44px, 3.4vw, 52px); padding: .55em .35em;
      list-style: none; overflow-wrap: anywhere; }
    #app-bindings summary::-webkit-details-marker { display: none; }
    #app-bindings summary > .workspace-icon:last-child { width: 16px; height: 16px; color: var(--muted); }
    #app-bindings details[open] summary > .workspace-icon:last-child { rotate: 90deg; }
    #app-bindings .binding-list > details { padding: 0; border: 0; border-radius: 0; background: transparent; }
    #app-bindings .binding-list > details + details { border-top: 1px solid var(--line); }
    #app-bindings summary span { margin-inline-start: auto; font-size: .87em; font-weight: 400; color: var(--muted); }
    #app-bindings form { padding: 0 10px 12px; }
    .binding-label { display: grid; margin: 0; font-weight: 550; }
    #app-bindings .binding-label { padding-inline: 0; border-width: 0 0 1px; border-radius: 0; }
    .binding-label > :is(select, input) { font-weight: 400; }
    .binding-action { display:flex; gap:10px; flex-wrap:wrap; }
    .binding-help, .binding-guide { color: var(--muted); font-size: 13px; line-height: 1.8; }
    .binding-guide code { overflow-wrap: anywhere; }
    .binding-guide p { margin-block: 8px; }
    #app-bindings .binding-guide summary { font-size: 13px; min-height: 40px; }
    .kada-action-row, .binding-action { margin-top:12px; }
    .scope-actions { margin-top: 20px; padding-top: 0; }
    .scope-actions button { min-height: 36px; min-width: min(100%, 160px); padding-inline: 1.2em; }
    @media (min-width: 681px) {
      .settings-shell .mcp-window { min-height: 0; height: 100%; overflow: hidden; }
      .mcp-window > .workspace-sidebar { overflow: auto; }
    }
    @media (max-width: 680px) {
      .mcp-window { height: auto; min-height: 100dvh; }
      .mcp-window .workspace-sidebar { display: none; }
      .settings-main .kada-content { overflow: visible; }
      .tool-row { grid-template-columns: auto auto minmax(0, 1fr); }
      .tool-row small { grid-column: 3; border: 0; padding: 0; margin-top: -.45em; }
      .binding-label { grid-template-columns: minmax(0,1fr); }
      .binding-action button, #app-bindings .binding-guide summary { min-height: 44px; }
      .scope-actions button { min-height: 44px; }
      #app-bindings label:has([type=checkbox]) { min-height: 44px; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ panel: 'mcp', includeBaseIcons: false, includeBrandSymbol: false })}
<template id="tool-icon">${workspaceIcon('file')}</template>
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
  <section id="settings" aria-label="项目工具范围" hidden>
    <header class="project-heading"><h1>项目 MCP 工具</h1><p><span id="project"></span> · <span id="scope"></span></p></header>
    <label class="inherit-row"><input type="checkbox" id="inherit"><span><strong>继承已启用工具</strong><small>使用工作区中已启用的工具作为本项目的工具范围，保存工具范围后生效。</small></span></label>
    <h2 id="tool-scope-title">来源与权限</h2>
    <p class="section-hint">选择本项目可使用的 MCP 工具。</p>
    <div id="connections"></div>
  </section>
  <section id="app-bindings" aria-labelledby="app-bindings-title" hidden>
    <h2 id="app-bindings-title">应用连接</h2>
    <p class="section-hint">管理此项目可访问的邮箱和日历。</p>
    <p id="bindings-status" class="binding-status error" role="status" hidden></p>
    <div class="binding-list">
    <details class="kada-disclosure">
      <summary>${workspaceIcon('mail')}Gmail <span id="gmail-bound"></span>${workspaceIcon('forward')}</summary>
      <form id="gmail-binding">
        <label class="binding-label kada-preference">Gmail MCP 连接<select name="connection" required></select></label>
        <p id="gmail-help" class="binding-help" role="status" hidden></p>${connectionGuide}
        <label class="binding-label kada-preference">邮箱地址<input name="email" type="email" maxlength="320" required></label>
        <label><input name="allowAssistant" type="checkbox">允许助手访问 Gmail</label>
        <div class="binding-action">
          <button type="submit" class="primary">保存 Gmail</button>
          <button type="button" class="secondary" name="clear">解除 Gmail 绑定</button>
        </div>
        <p class="binding-status" role="status"></p>
      </form>
    </details>
    <details class="kada-disclosure">
      <summary>${workspaceIcon('calendar')}Google 日历 <span id="calendar-bound"></span>${workspaceIcon('forward')}</summary>
      <form id="calendar-binding">
        <label class="binding-label kada-preference">日历 MCP 连接<select name="connection" required></select></label>
        <p id="calendar-help" class="binding-help" role="status" hidden></p>${connectionGuide}
        <label class="binding-label kada-preference">账号别名<input name="account" maxlength="64" required></label>
        <button type="button" class="secondary" name="discover" hidden>读取可用日历</button>
        <label class="binding-label kada-preference" id="calendar-choices" hidden>可用日历<select name="selectedCalendar"></select></label>
        <label class="binding-label kada-preference">日历 ID<input name="calendarId" placeholder="primary" maxlength="512" required></label>
        <label class="binding-label kada-preference">IANA 时区<input name="timeZone" placeholder="Asia/Shanghai" maxlength="128" required></label>
        <label><input name="allowAssistant" type="checkbox">允许助手访问 Google 日历</label>
        <div class="binding-action">
          <button type="submit" class="primary">保存 Google 日历</button>
          <button type="button" class="secondary" name="clear">解除日历绑定</button>
        </div>
        <p class="binding-status" role="status"></p>
      </form>
    </details>
    </div>
  </section>
  <div id="scope-actions" class="kada-action-row scope-actions" hidden><button id="save" class="primary" type="button">保存工具范围</button></div>
  <p id="status" role="status" aria-live="polite"></p>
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

async function refresh() {
  const state = await request('state');
  field('project').textContent = state.project.split(/[\\/]/).filter(Boolean).at(-1) || state.project;
  field('project').title = state.project;
  field('sidebar-project').textContent = field('project').textContent;
  field('scope').textContent = state.tools === null ? '当前范围 继承已启用工具' : '当前范围 项目允许 ' + state.tools.length + ' 项';
  inherit.checked = state.tools === null;
  const selected = new Set((state.tools ?? []).map(item => JSON.stringify([item.id, item.tool])));
  connections.replaceChildren();
  entries = [];
  for (const connection of state.connections) {
    const group = document.createElement('fieldset');
    group.setAttribute('aria-label', connection.id);
    for (const tool of connection.tools) {
      const row = document.createElement('label'), input = document.createElement('input');
      const name = document.createElement('span'), source = document.createElement('small');
      row.className = 'tool-row';
      input.type = 'checkbox';
      input.checked = state.tools === null || selected.has(JSON.stringify([connection.id, tool]));
      name.textContent = tool;
      source.textContent = '来源 · ' + connection.id;
      row.append(input, field('tool-icon').content.cloneNode(true), name, source);
      group.append(row);
      entries.push({ id: connection.id, tool, input });
    }
    connections.append(group);
  }
  if (!entries.length) {
    const empty = document.createElement('p');
    empty.textContent = '当前没有已启用的 MCP 工具。';
    connections.append(empty);
  }
  field('scope-link').hidden = field('settings').hidden = field('scope-actions').hidden = false;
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
    current.textContent = source ? '· ' + display(source) : '· 未绑定';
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
