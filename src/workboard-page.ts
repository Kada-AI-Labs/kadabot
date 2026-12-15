import { kadaWebTheme } from './web-theme.js';
import { workboardStyle } from './workboard-style.js';
import { workspaceFeedbackStyle, workspaceFeedbackScript } from './workspace-feedback.js';
import { kadaBrandMark } from './kada-brand.js';
import { workboardProductRailMarkup, productMobileMarkup, productMobileLinksMarkup } from './workbench-product-shell.js';
import { workspaceIcon, workspaceIcons, workspaceShellStyle, workspaceSidebar, workspacePopoverScript } from './workspace-shell.js';

export const workboardPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>我的任务 · Kada</title>
  <style>
    ${kadaWebTheme}
    ${workspaceShellStyle}
    ${workboardStyle}
    ${workspaceFeedbackStyle}
    .board-main .card[data-priority=urgent] .card-priority { background: var(--error-bg); color: var(--error); }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui">
  ${workspaceIcons}
  <svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <symbol id="i-checklist" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m6 8 1 1 2-2m-3 6 1 1 2-2m-3 6 1 1 2-2M12 8h5m-5 5h5m-5 5h5"/></symbol>
    <symbol id="i-open" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/></symbol>
    <symbol id="i-parked" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 8v8m4-8v8"/></symbol>
    <symbol id="i-done" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></symbol>
    <symbol id="i-board-menu" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></symbol>
    <symbol id="i-board-shield" viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/></symbol>
  </svg>
  <template id="empty-board"><div class="board-empty"><span class="board-empty-symbol" aria-hidden="true">${workspaceIcon('checklist')}</span><div class="board-empty-copy"><h2>还没有任务</h2><p>记下要做的事，再交给助手准备执行方案。</p></div><button type="button" class="action quiet board-empty-action" data-create-task>${workspaceIcon('add')}<span>新建任务</span></button></div></template>
  <template id="board-search-icon">${workspaceIcon('search')}</template>
  <template id="open-icon">${workspaceIcon('open')}</template>
  <template id="parked-icon">${workspaceIcon('parked')}</template>
  <template id="done-icon">${workspaceIcon('done')}</template>
  <template id="calendar-icon">${workspaceIcon('calendar')}</template>
  <template id="board-shield-icon">${workspaceIcon('board-shield')}</template>
  <div class="kada-window workspace-frame board-window" id="app">
    ${workboardProductRailMarkup}
    ${workspaceSidebar(true, productMobileLinksMarkup)}
    <main class="board-main">
      <header class="board-heading">
        <div class="board-identity">
          <button id="toggle" class="workspace-icon-button" type="button" aria-label="切换侧栏" aria-controls="sidebar" aria-expanded="true" hidden><svg class="workspace-icon board-pane-icon" aria-hidden="true"><use href="#i-pane"/></svg><svg class="workspace-icon board-menu-icon" aria-hidden="true"><use href="#i-board-menu"/></svg></button>
          <h1>我的任务</h1><p>把要做的事交给 Kada，随时回来查看进展。</p>
          <span class="board-project-pill" hidden><span id="project"></span></span>
        </div>
        <div id="toolbar" class="workspace-toolbar board-toolbar" hidden>
          <div class="board-view" role="group" aria-label="看板视图">
            <button id="items-view" type="button" aria-pressed="true" aria-controls="board">工作项</button>
            <button id="deadlines" type="button" aria-pressed="false" aria-controls="board">日历</button>
          </div>
          <div class="board-actions">
            <button id="add-item" class="primary" type="button" aria-label="新建任务">${workspaceIcon('add')}<span>新建任务</span></button>
            <button id="more" type="button" class="workspace-icon-button" aria-label="看板更多操作" popovertarget="board-menu">${workspaceIcon('more')}</button>
          </div>
        </div>
      </header>
      <div class="board-tools" id="board-tools" hidden>
        <nav class="board-filters" aria-label="任务筛选" id="task-filters">
          <button type="button" data-filter="all" aria-pressed="true">全部<small id="filter-all">0</small></button>
          <button type="button" data-filter="open" aria-pressed="false">待办<small id="filter-open">0</small></button>
          <button type="button" data-filter="parked" aria-pressed="false">搁置<small id="filter-parked">0</small></button>
          <button type="button" data-filter="done" aria-pressed="false">已完成<small id="filter-done">0</small></button>
        </nav>
        <label class="board-search">${workspaceIcon('search')}<input id="task-search" type="search" placeholder="搜索任务" aria-label="搜索任务"></label>
      </div>
      <p id="status" role="status">正在打开看板</p>
      <button id="save-retry" class="save-recovery" type="button" hidden>确认保存结果</button>
      <div id="deadline-controls" class="actions" hidden>
        <h2 id="deadline-month" aria-live="polite"></h2>
        <button id="deadline-prev" class="action quiet" type="button" aria-label="上个月">${workspaceIcon('back')}</button>
        <button id="deadline-today" class="action" type="button">今天</button>
        <button id="deadline-next" class="action quiet" type="button" aria-label="下个月">${workspaceIcon('forward')}</button>
      </div>
      <p id="calendar-status" role="status" hidden></p>
      <div class="board-stage" id="board-stage">
        <section id="board" aria-label="项目工作项"></section>
        <dialog id="item-detail" class="workspace-inspector" aria-labelledby="detail-title">
          <div class="workspace-inspector-bar">
            ${kadaBrandMark}<h2>工作项详情</h2>
            <button id="close-detail" class="workspace-icon-button" type="button" aria-label="关闭详情">${workspaceIcon('close')}</button>
          </div>
          <div class="detail-content">
            <h3 id="detail-title"></h3>
            <p id="detail-objective"></p>
            <dl id="detail-facts"></dl>
            <div class="detail-status-actions" id="detail-status-actions" role="group" aria-label="修改任务状态"></div>
            <p id="detail-run-note" role="status"></p>
            <button id="run-retry" type="button" hidden>继续查看准备结果</button>
          </div>
          <div class="actions">
            <button id="prepare-item" type="button" class="primary">准备执行方案</button>
            <button id="edit-item" type="button">${workspaceIcon('new')}编辑工作项</button>
            <button id="share-item" type="button" hidden>手机账户权限</button>
          </div>
        </dialog>
      </div>
      ${productMobileMarkup}
    </main>
    <dialog id="editor" aria-labelledby="editor-title">
      <div class="dialog-head"><h2 id="editor-title"></h2><button id="close-editor" class="workspace-icon-button" type="button" aria-label="关闭编辑">${workspaceIcon('close')}</button></div>
      <div id="editor-content"></div>
      <p id="editor-saving" class="meta" role="status" hidden>正在保存…</p>
      <p class="dialog-error" id="editor-error" role="alert"></p>
      <button id="editor-save-retry" class="save-recovery" type="button" hidden>确认保存结果</button>
    </dialog>
  </div>
  <div id="board-menu" class="workspace-popover" popover role="group" aria-label="看板操作">
    <button id="menu-add-item" type="button" hidden>${workspaceIcon('add')}新建工作项</button>
    <button id="add-column" type="button">添加分组</button>
    <div id="group-options"></div>
  </div>
  <script nonce="__BOARD_NONCE__">
  ${workspaceFeedbackScript}
  ${workspacePopoverScript}
  const get = id => document.getElementById(id);
  const panel = get('board'), editor = get('editor'), fields = get('editor-content');
  const detail = get('item-detail'), boardMenu = get('board-menu');
  workspacePopover(boardMenu);
  const wide = matchMedia('(min-width: 1000px)'), narrow = matchMedia('(max-width: 900px)');
  const accessKey = 'kada-workboard-session';
  const priorities = [['low','低'], ['normal','普通'], ['high','高'], ['urgent','紧急']];
  const statuses = [['open','待办'], ['parked','搁置'], ['done','已完成']];
  let token, board, busy = false, dragged, selectedItem = new URLSearchParams(location.search).get('item'), pendingSave, editorVersion = 0;
  let taskFilter = 'all', workbenchConnected = false, launching = false, launchIntent;
  let workbenchWorkspace;
  const itemRuns = new Map();
  let viewingDeadlines = false, agendaMonth = new Date();
  let externalCalendar, calendarRead;
  function element(parent, tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
  }
  function button(parent, text, onClick, style) {
    const node = element(parent, 'button', text, 'action' + (style ? ' ' + style : ''));
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }
  function boardEmpty(title, description, icon) {
    const state = element(panel, 'div', undefined, 'board-empty');
    const symbol = element(state, 'span', undefined, 'board-empty-symbol');
    symbol.setAttribute('aria-hidden', 'true');
    symbol.append(get(icon).content.cloneNode(true));
    const copy = element(state, 'div', undefined, 'board-empty-copy');
    element(copy, 'h2', title);
    element(copy, 'p', description);
    return state;
  }
  function setStatus(text, error = false) {
    get('status').textContent = text;
    get('status').classList.toggle('error', error);
  }
  async function request(path, method = 'GET', data, signal) {
    const response = await fetch('/workboard/' + path, { method, headers: {
      ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(data === undefined ? {} : { 'Content-Type': 'application/json' }),
    }, ...(data === undefined ? {} : { body: JSON.stringify(data) }), signal });
    const value = await response.json();
    if (!response.ok) {
      if (response.status === 401) sessionStorage.removeItem(accessKey);
      const error = new Error(value.error || '请求失败'); error.status = response.status; throw error;
    }
    return value;
  }
  async function refresh() {
    const finishLoading = !board ? workspaceLoading(panel) : () => {};
    panel.setAttribute('aria-busy', 'true');
    try { board = await request('board'); }
    finally { finishLoading(); panel.removeAttribute('aria-busy'); }
    const project = get('project');
    project.textContent = board.project.split(/[\\/]/).filter(Boolean).at(-1) || board.project;
    project.title = board.project;
    get('sidebar-project').textContent = project.textContent;
    get('sidebar-project').title = board.project;
    get('toolbar').hidden = false;
    renderGroupOptions();
    render();
  }
  async function loadSidebar(workbenchSession) {
    const response = await fetch('/workbench/threads?' + new URLSearchParams({ project: board.project }),
      { headers: { Authorization: 'Bearer ' + workbenchSession } });
    if (!response.ok) return false;
    const directory = await response.json();
    if (directory.project !== board.project) return false;
    for (const id of ['new', 'inbox', 'dashboard', 'sidebar-settings']) get(id).hidden = false;
    for (const control of get('mobile-navigation').querySelectorAll('[data-mobile-view]')) control.hidden = false;
    workbenchConnected = true;
    workbenchWorkspace = directory.workspace;
    itemRuns.clear();
    for (const thread of directory.threads) if (thread.workItem) {
      const key = thread.workItem.id + '@' + thread.workItem.revision;
      if (!itemRuns.has(key) || itemRuns.get(key).createdAt < thread.createdAt) itemRuns.set(key, thread);
    }
    render();
    renderDetail();
    const unread = directory.inbox.filter(event => !event.readAt).length;
    get('count').textContent = unread || '';
    get('rail-inbox').dataset.unread = String(unread);
    const threads = get('threads');
    threads.replaceChildren();
    for (const thread of directory.threads) {
      const entry = button(threads, '', () => location.assign('/workbench?' + new URLSearchParams({ task: thread.id })));
      entry.className = 'thread-button';
      entry.title = thread.title;
      entry.append(get('thread-icon').content.cloneNode(true));
      element(entry, 'span', thread.title);
    }
    return true;
  }
  async function save(action, result, closeDialog = true) {
    if (busy) return;
    if (pendingSave) {
      const message = pendingSave.applied ? '上次保存已完成，请先确认保存结果。' : '请先确认上次保存结果，再继续编辑。';
      setStatus(message, true);
      if (editor.open) get('editor-error').textContent = message;
      syncSaveRecovery();
      return;
    }
    pendingSave = { action, result, closeDialog, editorVersion: editor.open ? editorVersion : undefined, applied: false };
    await performSave(pendingSave);
  }
  function syncSaveRecovery() {
    fields.inert = busy || Boolean(pendingSave);
    for (const control of [get('add-item'), get('menu-add-item'), get('add-column'), ...panel.querySelectorAll('[data-create-task]')]) control.disabled = launching || busy || Boolean(pendingSave || launchIntent);
    get('editor-saving').hidden = !busy;
    get('prepare-item').disabled = launching || busy || Boolean(pendingSave || launchIntent);
    get('edit-item').disabled = launching || busy || Boolean(pendingSave || launchIntent);
    get('close-detail').disabled = launching || Boolean(launchIntent);
    for (const control of get('detail-status-actions').querySelectorAll('button')) control.disabled = launching || busy || Boolean(pendingSave || launchIntent);
    for (const control of fields.querySelectorAll('button[type=submit]')) workspaceButtonBusy(control, busy, '正在保存…');
    for (const id of ['save-retry', 'editor-save-retry']) {
      const control = get(id);
      control.hidden = !pendingSave;
      control.disabled = busy;
      control.textContent = '确认保存结果';
    }
  }
  async function performSave(intent) {
    if (busy) return;
    busy = true;
    syncSaveRecovery();
    setStatus(intent.applied ? '正在确认保存结果' : '正在保存');
    get('editor-error').textContent = '';
    try {
      if (!intent.applied) {
        await intent.action();
        intent.applied = true;
      }
      await refresh();
      pendingSave = undefined;
      if (intent.closeDialog && editor.open && intent.editorVersion === editorVersion) editor.close();
      setStatus(intent.result);
    } catch (error) {
      if (!intent.applied && error.status) pendingSave = undefined;
      const message = intent.applied ? intent.result + '，但看板状态尚未确认。请确认保存结果。'
        : pendingSave ? '尚未收到保存结果。请确认刚才提交的内容，当前输入已保留。' : error.message;
      setStatus(message, true);
      if (editor.open) get('editor-error').textContent = message;
      else if (error.status === 409) { try { await refresh(); } catch {} }
    } finally { busy = false; syncSaveRecovery(); }
  }
  function command(action, version = board.version) {
    const data = { ...action, version, requestId: crypto.randomUUID() };
    return () => request('board', 'PATCH', data);
  }
  function selectField(parent, title, options, selected) {
    const label = element(parent, 'label');
    element(label, 'span', title, 'field-label');
    const select = element(label, 'select');
    for (const [value, text] of options) element(select, 'option', text).value = value;
    select.value = selected;
    return select;
  }
  function field(parent, title, value, max, tag = 'input', required = true) {
    const label = element(parent, 'label');
    element(label, 'span', title, 'field-label');
    const node = element(label, tag);
    node.value = value; node.maxLength = max; node.required = required;
    return node;
  }
  function formSubmit(form, text, submit) {
    const row = element(form, 'div', undefined, 'actions');
    const control = element(row, 'button', text, 'action primary');
    control.type = 'submit';
    form.addEventListener('submit', event => { event.preventDefault(); submit(); });
    return control;
  }
  function showEditor(title, kind) {
    editorVersion++;
    fields.replaceChildren();
    editor.dataset.kind = kind;
    get('editor-title').textContent = title;
    get('editor-error').textContent = pendingSave ? '请先确认上次保存结果，再继续编辑。' : '';
    syncSaveRecovery();
    return fields;
  }
  function sharingEditor(item) {
    const section = element(showEditor('编辑工作项', 'sharing'), 'section', undefined, 'sharing');
    element(section, 'h3', item.title);
    const heading = element(section, 'div', undefined, 'sharing-heading');
    heading.append(get('board-shield-icon').content.cloneNode(true));
    element(heading, 'h4', '手机账户权限');
    element(heading, 'p', '为此工作项设置账户访问权限');
    const form = element(section, 'form');
    const inputs = element(form, 'fieldset', undefined, 'sharing-fields');
    const list = element(inputs, 'ul', undefined, 'sharing-accounts');
    list.setAttribute('aria-label', '已授权账户');
    const addFields = element(inputs, 'fieldset', undefined, 'sharing-new');
    const account = field(addFields, '配对账户 ID', '', 80);
    const roleOptions = [['viewer', '查看'], ['participant', '参与']];
    const newRole = selectField(addFields, '账户角色', roleOptions, 'viewer');
    const checkbox = title => {
      const label = element(inputs, 'label', undefined, 'permission');
      const toggle = element(label, 'input');
      toggle.type = 'checkbox';
      label.append(title);
      return toggle;
    };
    const edits = checkbox('编辑工作项');
    const controls = checkbox('控制原运行');
    const tools = element(inputs, 'div', undefined, 'actions sharing-tools');
    const add = button(tools, '添加账户', () => { selectAccount(); account.focus(); }, 'quiet');
    const revoke = button(tools, '撤回授权', () => void change('DELETE', selected.grant.accountId), 'quiet');
    add.hidden = revoke.hidden = true;
    const status = element(section, 'p', undefined, 'meta');
    status.setAttribute('role', 'status');
    const path = 'items/' + item.id + '/accounts';
    const accountPath = id => path + '/' + encodeURIComponent(id);
    let selected, pending = false;
    function selectAccount(next) {
      if (selected && next !== selected) {
        selected.identity.setAttribute('aria-pressed', 'false');
        for (const radio of selected.roles.elements) radio.checked = radio.value === selected.grant.role;
      }
      selected = next;
      const grant = next?.grant;
      next?.identity.setAttribute('aria-pressed', 'true');
      addFields.hidden = addFields.disabled = Boolean(grant);
      add.hidden = revoke.hidden = !grant;
      account.value = '';
      newRole.value = 'viewer';
      edits.checked = grant?.edits ?? false;
      controls.checked = grant?.controls ?? false;
    }
    async function load(preferredId) {
      const grants = await request(path);
      const choices = [];
      list.replaceChildren();
      if (!grants.length) element(list, 'li', '暂无账户授权', 'meta');
      for (const grant of grants) {
        const row = element(list, 'li');
        const activate = () => { if (selected !== choice) selectAccount(choice); };
        const identity = button(row, '', activate, 'quiet sharing-identity');
        identity.setAttribute('aria-pressed', 'false');
        const avatar = element(identity, 'span', Array.from(grant.accountId)[0], 'sharing-avatar');
        avatar.setAttribute('aria-hidden', 'true');
        element(identity, 'span', grant.accountId);
        const roles = element(row, 'fieldset', undefined, 'sharing-roles');
        roles.setAttribute('aria-label', grant.accountId + ' 账户角色');
        const choice = { grant, identity, roles };
        for (const [value, label] of roleOptions) {
          const option = element(roles, 'label');
          const radio = element(option, 'input');
          radio.type = 'radio';
          radio.name = 'role-' + grant.accountId;
          radio.value = value;
          radio.checked = value === grant.role;
          radio.addEventListener('click', activate);
          radio.addEventListener('change', activate);
          option.append(label);
        }
        choices.push(choice);
      }
      selectAccount(choices.find(choice => choice.grant.accountId === preferredId) || choices[0]);
    }
    async function run(message, action) {
      if (pending) return;
      pending = true;
      inputs.disabled = submit.disabled = true;
      status.textContent = message;
      try {
        status.textContent = await action();
      } catch (error) { status.textContent = error.message; }
      finally { pending = false; inputs.disabled = submit.disabled = false; }
    }
    function change(method, id, value) {
      return run('正在更新授权', async () => {
        await request(accountPath(id), method, value);
        await load(method === 'PUT' ? id : undefined);
        return method === 'DELETE' ? '已撤回账户授权' : '已保存账户授权';
      });
    }
    const submit = formSubmit(form, '保存授权', () => void change('PUT', selected?.grant.accountId ?? account.value.trim(), {
      role: selected ? selected.roles.querySelector(':checked').value : newRole.value,
      edits: edits.checked, controls: controls.checked,
    }));
    editor.showModal();
    void run('正在读取授权', async () => { await load(); return ''; });
  }
  function itemEditor(item, column) {
    const host = showEditor(item ? '编辑工作项' : '新建工作项', 'item');
    const form = element(host, 'form', undefined, 'item-form'), version = board.version;
    const title = field(form, '名称', item?.title || '', 120);
    const objective = field(form, '任务说明', item?.objective || '', 32000, 'textarea');
    title.placeholder = '工作项名称';
    objective.placeholder = '任务说明';
    title.parentElement.classList.add('item-title');
    objective.parentElement.classList.add('item-objective');
    const priority = element(form, 'fieldset', undefined, 'item-property priority-field');
    element(priority, 'legend', '优先级', 'field-label');
    const segments = element(priority, 'div', undefined, 'priority-segments');
    for (const [value, text] of priorities) {
      const label = element(segments, 'label');
      const input = element(label, 'input'); input.type = 'radio'; input.name = 'priority'; input.value = value;
      input.checked = value === (item?.priority || 'normal');
      element(label, 'span', text);
    }
    const key = assistant => assistant.id + '@' + assistant.revision;
    const available = board.assistants || [];
    const current = item?.assignee;
    const candidates = current && !available.some(assistant => key(assistant) === key(current)) ? [current, ...available] : available;
    const assignment = selectField(form, '分配助手', [['', '未分配'], ...candidates.map(assistant =>
      [key(assistant), assistant.name])], current ? key(current) : '');
    const date = field(form, '截止日期或时刻', item?.dueDate || item?.dueAt || '', 80, 'input', false);
    date.placeholder = 'YYYY-MM-DD 或带时区偏移的 ISO 时刻';
    const zone = field(form, '时区', item?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', 128);
    workspaceTimeZone(zone, 'item-time-zones');
    for (const control of [assignment, date, zone]) control.parentElement.classList.add('item-property');
    formSubmit(form, '保存工作项', () => {
      const deadline = date.value.trim(), day = /^\d{4}-\d{2}-\d{2}$/.test(deadline);
      const selected = candidates.find(assistant => key(assistant) === assignment.value);
      const details = { title: title.value, objective: objective.value, priority: priority.querySelector('input:checked').value,
        assignee: selected ? { id: selected.id, revision: selected.revision } : null,
        dueDate: day ? deadline : null, dueAt: deadline && !day ? deadline : null, timeZone: zone.value,
        requestId: crypto.randomUUID(), ...(item ? { revision: item.revision } : {}) };
      void save(() => request(item ? 'items/' + item.id : 'items', item ? 'PATCH' : 'POST', details), '已保存工作项');
    });
    if (item) {
      const transfer = element(host, 'details', undefined, 'edit-block');
      element(transfer, 'summary', '移动工作项');
      const move = element(transfer, 'form');
      const destination = selectField(move, '移动到分组', board.columns.map(entry => [entry.id, entry.title]), column.id);
      const position = selectField(move, '放在此项之前', [['', '组末']], '');
      const positions = () => {
        position.replaceChildren(new Option('组末', ''));
        for (const card of board.columns.find(entry => entry.id === destination.value).items) {
          if (card.id !== item.id) position.add(new Option(card.title, card.id));
        }
      };
      positions(); destination.addEventListener('change', positions);
      formSubmit(move, '移动工作项', () => void save(command({ action: 'move-card', itemId: item.id,
        itemRevision: item.revision, columnId: destination.value, beforeId: position.value || null }, version), '已移动工作项'));
    }
    editor.showModal(); title.focus();
  }
  function columnEditor(column) {
    const host = showEditor(column ? '编辑分组' : '添加分组', 'group');
    const sidebar = get('sidebar');
    sidebar.querySelector('.board-group-list')?.remove();
    const groups = element(sidebar, 'section', undefined, 'workspace-project board-group-list');
    element(groups, 'p', '分组', 'workspace-project-caption');
    const groupList = element(groups, 'ul');
    for (const entry of board.columns) {
      const row = element(groupList, 'li', undefined, 'workspace-project-name');
      if (entry.id === column?.id) row.setAttribute('aria-current', 'true');
      row.append(get('sidebar-project').previousElementSibling.cloneNode(true));
      const title = element(row, 'span', entry.title);
      title.title = entry.title;
    }
    sidebar.insertBefore(groups, get('sidebar-settings'));
    const form = element(host, 'form'), version = board.version;
    const name = field(form, '分组名称', column?.title || '', 80);
    const state = column ? undefined : selectField(form, '工作项状态', statuses, 'open');
    if (column) {
      const position = element(form, 'div', undefined, 'group-position');
      element(position, 'span', '排序位置');
      const ids = board.columns.map(entry => entry.id), at = ids.indexOf(column.id);
      const order = element(position, 'details', undefined, 'group-order');
      element(order, 'summary', '第 ' + (at + 1) + ' 位');
      const controls = element(order, 'div', undefined, 'actions');
      const move = offset => {
        const reordered = ids.slice();
        reordered.splice(at + offset, 0, reordered.splice(at, 1)[0]);
        void save(command({ action: 'reorder-columns', columnIds: reordered }, version), '已调整分组顺序');
      };
      button(controls, '上移', () => move(-1)).disabled = at === 0;
      button(controls, '下移', () => move(1)).disabled = at === ids.length - 1;
      if (!column.items.length && !statuses.some(pair => pair[0] === column.id)) {
        button(controls, '移除空分组', () => void save(command({ action: 'remove-column', columnId: column.id }, version), '已移除空分组'));
      }
    }
    const submit = formSubmit(form, column ? '保存分组名称' : '创建分组', () => {
      const action = column ? { action: 'rename-column', columnId: column.id, title: name.value }
        : { action: 'add-column', title: name.value, status: state.value };
      void save(command(action, version), '已保存分组');
    });
    submit.before(button(submit.parentElement, '取消', () => editor.close(), 'quiet'));
    editor.showModal(); name.focus();
  }
  function renderGroupOptions() {
    const controls = get('group-options');
    controls.replaceChildren();
    for (const column of board.columns) {
      button(controls, '管理分组 · ' + column.title, () => {
        boardMenu.hidePopover();
        columnEditor(column);
      });
    }
  }
  function dateLabel(day, year = false) {
    const [y, m, d] = day.split('-').map(Number);
    return (year ? y + ' 年 ' : '') + m + ' 月 ' + d + ' 日';
  }
  function deadlineText(item, full = false) {
    if (item.dueAt) return new Intl.DateTimeFormat('zh-CN', {
      dateStyle: 'short', timeStyle: 'short', timeZone: item.timeZone,
    }).format(new Date(item.dueAt)) + (full ? ' · ' + item.timeZone : '');
    if (!item.dueDate) return '';
    return dateLabel(item.dueDate, !item.dueDate.startsWith(new Date().getFullYear() + '-'));
  }
  function currentItem() {
    const column = board?.columns.find(group => group.items.some(item => item.id === selectedItem));
    const item = column?.items.find(item => item.id === selectedItem);
    return item && { item, column };
  }
  const itemRun = item => itemRuns.get(item.id + '@' + item.revision);
  const runLabel = run => ({ awaiting_confirmation: '查看方案', completed: '查看交付', waiting_user: '答复助手', clarifying: '补充信息' }[run.status] || '查看进展');
  const rowFor = id => panel.querySelector('[data-item="' + CSS.escape(id) + '"] button');
  function renderDetail() {
    // Reopening the detail during a resize would put it above the editor.
    if (editor.open) return;
    const selection = currentItem();
    for (const row of panel.querySelectorAll('[data-item]')) {
      const card = row.querySelector('button');
      if (row.dataset.item === selectedItem) card.setAttribute('aria-current', 'true');
      else card.removeAttribute('aria-current');
    }
    if (!selection) {
      if (detail.open) detail.close();
      get('board-stage').classList.remove('has-detail');
      return;
    }
    const { item, column } = selection;
    get('detail-title').textContent = item.title;
    get('detail-objective').textContent = item.objective;
    get('share-item').hidden = !board.manageSharing;
    const facts = get('detail-facts');
    facts.replaceChildren();
    const status = statuses.find(pair => pair[0] === item.status)?.[1];
    for (const [key, value] of [['状态', status], ['分组', column.title !== status && column.title],
      ['截止', deadlineText(item, true)], ['优先级', item.priority !== 'normal' && priorities.find(pair => pair[0] === item.priority)?.[1]],
      ['助手', item.assignee?.name]]) {
      if (!value) continue;
      const fact = element(facts, 'div', undefined, 'detail-fact');
      element(fact, 'dt', key);
      element(fact, 'dd', value);
    }
    const actions = get('detail-status-actions');
    actions.replaceChildren();
    for (const [value, label] of statuses) if (value !== item.status) {
      button(actions, value === 'done' ? '标记完成' : value === 'parked' ? '暂时搁置' : '重新待办', () => {
        if (launching || launchIntent) return;
        const update = { revision: item.revision, requestId: crypto.randomUUID(), status: value };
        void save(() => request('items/' + item.id, 'PATCH', update), '已更新任务状态', false);
      });
    }
    const run = itemRun(item);
    const originalWorkspace = item.workspace === workbenchWorkspace;
    get('prepare-item').hidden = !workbenchConnected || !run && (item.status !== 'open' || !originalWorkspace);
    get('prepare-item').textContent = run ? runLabel(run) : '准备执行方案';
    get('prepare-item').disabled = launching || busy || Boolean(pendingSave || launchIntent);
    get('edit-item').disabled = launching || Boolean(launchIntent);
    get('close-detail').disabled = launching || Boolean(launchIntent);
    get('run-retry').hidden = !launchIntent || launchIntent.itemId !== item.id;
    if (!launching && !launchIntent) get('detail-run-note').textContent = !workbenchConnected ? '从已登录的工作台打开，可让助手准备执行方案。'
      : run ? '已有本次任务的执行记录，可以回到原会话查看方案、进展和交付。'
      : !originalWorkspace ? '请从此任务的原工作区打开工作台，再准备执行方案。'
      : item.status === 'open' ? '让助手读取任务并准备方案，由你确认范围和预算后执行。' : '';
    syncSaveRecovery();
    get('board-stage').classList.toggle('has-detail', wide.matches);
    if (detail.open && detail.matches(':modal') === wide.matches) detail.close();
    if (!detail.open) {
      if (wide.matches) detail.show();
      else detail.showModal();
    }
  }
  function drawCard(row, item, column, includeZone = false) {
    row.dataset.item = item.id;
    row.dataset.status = item.status;
    const card = element(row, 'button', undefined, 'card');
    card.type = 'button';
    card.dataset.priority = item.priority;
    card.addEventListener('click', () => {
      if (launching || launchIntent && launchIntent.itemId !== item.id) { setStatus('请先确认原任务的准备结果。', true); return; }
      selectedItem = item.id; renderDetail();
    });
    card.append(get(item.status + '-icon').content.cloneNode(true));
    card.setAttribute('aria-haspopup', 'dialog');
    const copy = element(card, 'span', undefined, 'card-copy');
    element(copy, 'span', item.title, 'card-title');
    if (item.objective) element(copy, 'span', item.objective.split(/\r?\n/).find(line => line.trim()) || '', 'card-summary');
    const run = itemRun(item);
    const progress = { awaiting_confirmation: '等待确认', running: '执行中', verifying: '核验中', waiting_user: '待你答复', clarifying: '待你补充', completed: '已交付', failed: '执行失败', needs_attention: '需要处理', paused: '已暂停', budget_limited: '预算已用完' };
    element(card, 'span', run ? progress[run.status] || '查看进展' : item.assignee?.name || '未分配', 'card-assignee');
    const priority = priorities.find(pair => pair[0] === item.priority)?.[1];
    const deadline = deadlineText(item, includeZone);
    {
      const meta = element(card, 'span', undefined, 'meta');
      if (item.priority !== 'normal' && priority) element(meta, 'span', priority + '优先级', 'card-priority');
      element(meta, 'span', deadline || '未设截止');
    }
    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.classList.add('workspace-icon', 'card-chevron');
    chevron.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-forward');
    chevron.append(use); card.append(chevron);
    return card;
  }
  function selectedMonth() {
    return String(agendaMonth.getFullYear()).padStart(4, '0') + '-' + String(agendaMonth.getMonth() + 1).padStart(2, '0');
  }
  function renderDeadlines() {
    const month = selectedMonth();
    get('deadline-month').textContent = agendaMonth.getFullYear() + ' 年 ' + (agendaMonth.getMonth() + 1) + ' 月';
    const today = new Date();
    const todayKey = [String(today.getFullYear()).padStart(4, '0'),
      String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
    const weekday = new Intl.DateTimeFormat('zh-CN', { timeZone: 'UTC', weekday: 'long' });
    const entries = board.columns.flatMap(column => column.items
      .filter(item => item.dueDay?.startsWith(month + '-'))
      .map(item => ({ day: item.dueDay, time: item.dueAt || '', title: item.title, item, column })));
    if (externalCalendar?.configured) {
      entries.push(...externalCalendar.events.map(event => ({ day: event.day, time: event.allDay ? '' : event.start, title: event.title, event })));
    }
    entries.sort((a, b) => a.day.localeCompare(b.day) || a.time.localeCompare(b.time) || a.title.localeCompare(b.title));
    const empty = panel.querySelector('.empty');
    if (!entries.length) {
      const message = empty ?? boardEmpty('本月没有日程', '', 'calendar-icon');
      message.classList.add('empty');
      message.querySelector('.board-empty-copy p').textContent = externalCalendar?.configured ? '本月没有截止时间或外部日程。可以切换月份查看。' : '给任务设定截止时间后，会显示在这里。';
      return;
    }
    empty?.remove();
    // External results insert into the current month without replacing clickable work items.
    let currentDay, cards, nextRow;
    let nextDay = panel.firstElementChild;
    for (const { day: entryDay, item, column, event } of entries) {
      if (entryDay !== currentDay) {
        currentDay = entryDay;
        if (nextDay?.dataset.day === currentDay) {
          cards = nextDay.lastElementChild;
          nextDay = nextDay.nextElementSibling;
        } else {
          const day = document.createElement('section');
          day.className = 'day';
          day.dataset.day = currentDay;
          const title = element(day, 'h2', currentDay === todayKey ? '今天' : weekday.format(new Date(currentDay + 'T00:00:00Z')));
          element(title, 'time', ' · ' + dateLabel(currentDay)).dateTime = currentDay;
          title.id = 'deadline-day-' + currentDay;
          day.setAttribute('aria-labelledby', title.id);
          cards = element(day, 'ol', undefined, 'cards');
          panel.insertBefore(day, nextDay);
        }
        nextRow = cards.firstElementChild;
      }
      if (item && nextRow?.dataset.item === item.id) {
        nextRow = nextRow.nextElementSibling;
        continue;
      }
      const row = document.createElement('li');
      if (event) {
        const card = element(row, 'article', undefined, 'card');
        card.append(get('calendar-icon').content.cloneNode(true));
        const copy = element(card, 'span', undefined, 'card-copy');
        element(copy, 'span', event.title, 'card-title');
        element(copy, 'span', 'Google 日历', 'card-summary');
        const time = event.allDay
          ? '全天 · ' + event.start + ' 至 ' + new Date(Date.parse(event.end) - 86_400_000).toISOString().slice(0, 10)
          : new Intl.DateTimeFormat('zh-CN', {
            timeZone: externalCalendar.timeZone, dateStyle: 'short', timeStyle: 'short',
          }).formatRange(new Date(event.start), new Date(event.end));
        element(card, 'span', time, 'meta');
      } else drawCard(row, item, column, true);
      cards.insertBefore(row, nextRow);
    }
  }
  async function loadCalendar() {
    calendarRead?.abort();
    const controller = new AbortController();
    calendarRead = controller;
    externalCalendar = undefined;
    get('calendar-status').textContent = '正在读取外部日程';
    render();
    try {
      const data = await request('calendar?month=' + selectedMonth(), 'GET', undefined, controller.signal);
      if (controller.signal.aborted) return;
      externalCalendar = data;
      get('calendar-status').textContent = '';
      renderDeadlines();
    } catch (error) {
      if (!controller.signal.aborted) get('calendar-status').textContent = error.message;
    }
  }
  function render() {
    panel.replaceChildren();
    const query = (get('task-search').value || '').trim().toLocaleLowerCase();
    const visible = item => (taskFilter === 'all' || item.status === taskFilter) && (!query || (item.title + '\n' + item.objective).toLocaleLowerCase().includes(query));
    const counts = { all: 0, open: 0, parked: 0, done: 0 };
    for (const column of board.columns) for (const item of column.items) { counts.all++; counts[item.status]++; }
    for (const key of Object.keys(counts)) get('filter-' + key).textContent = counts[key];
    for (const control of get('task-filters').querySelectorAll('[data-filter]')) control.setAttribute('aria-pressed', String(control.dataset.filter === taskFilter));
    const filtered = taskFilter !== 'all' || Boolean(query);
    const emptyCollection = !counts.all && !filtered;
    const empty = !viewingDeadlines && !board.columns.some(column => column.items.some(visible));
    panel.classList.toggle('empty-board', empty);
    get('board-tools').hidden = viewingDeadlines || emptyCollection;
    get('add-item').hidden = !viewingDeadlines && emptyCollection;
    get('items-view').hidden = !viewingDeadlines && emptyCollection;
    get('toolbar').dataset.empty = String(!viewingDeadlines && emptyCollection);
    get('deadline-controls').hidden = !viewingDeadlines;
    get('calendar-status').hidden = !viewingDeadlines;
    get('items-view').setAttribute('aria-pressed', String(!viewingDeadlines));
    get('deadlines').setAttribute('aria-pressed', String(viewingDeadlines));
    if (viewingDeadlines) { renderDeadlines(); renderDetail(); return; }
    if (empty) {
      if (filtered) {
        const state = boardEmpty('没有匹配的任务', query ? '没有找到“' + get('task-search').value.trim() + '”相关的任务。' : '当前状态下没有任务，试试其他筛选。', 'board-search-icon');
        button(state, '清除筛选', () => {
          taskFilter = 'all'; get('task-search').value = ''; render();
          if (!get('board-tools').hidden) get('task-search').focus();
          else panel.querySelector('[data-create-task]').focus();
        }, 'quiet board-empty-action');
      } else {
        panel.append(get('empty-board').content.cloneNode(true));
        panel.querySelector('[data-create-task]')?.addEventListener('click', () => itemEditor());
      }
      renderDetail(); return;
    }
    const header = element(panel, 'div', undefined, 'board-list-head');
    for (const label of ['任务名称', '分配助手', '截止时间']) element(header, 'span', label);
    for (const column of board.columns) {
      if (taskFilter !== 'all' && column.status !== taskFilter) continue;
      const visibleItems = column.items.filter(visible);
      if (query && !visibleItems.length) continue;
      const lane = element(panel, 'section', undefined, 'column');
      const heading = element(lane, 'h2', column.title);
      heading.id = 'col-' + column.id; lane.setAttribute('aria-labelledby', heading.id);
      element(heading, 'span', String(visibleItems.length), 'count');
      const cards = element(lane, 'ol', undefined, 'cards');
      for (const item of visibleItems) {
        const row = element(cards, 'li');
        const card = drawCard(row, item, column);
        card.draggable = true;
        card.addEventListener('dragstart', event => {
          if (busy) { event.preventDefault(); return; }
          dragged = { itemId: item.id, itemRevision: item.revision, version: board.version };
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', item.id);
        });
        card.addEventListener('dragend', () => { dragged = undefined; lane.classList.remove('over'); });
      }
      lane.addEventListener('dragover', event => {
        if (!dragged || busy) return;
        event.preventDefault(); event.dataTransfer.dropEffect = 'move'; lane.classList.add('over');
      });
      lane.addEventListener('dragleave', event => { if (!lane.contains(event.relatedTarget)) lane.classList.remove('over'); });
      lane.addEventListener('drop', event => {
        event.preventDefault(); lane.classList.remove('over');
        if (!dragged) return;
        const { itemId, itemRevision, version } = dragged;
        dragged = undefined;
        const beforeId = event.target.closest('[data-item]')?.dataset.item;
        if (beforeId === itemId) return;
        void save(command({ action: 'move-card', itemId, itemRevision, columnId: column.id, beforeId: beforeId || null }, version), '已移动工作项');
      });
    }
    renderDetail();
  }
  get('add-item').addEventListener('click', () => itemEditor());
  get('menu-add-item').addEventListener('click', () => { boardMenu.hidePopover(); itemEditor(); });
  get('add-column').addEventListener('click', () => { boardMenu.hidePopover(); columnEditor(); });
  function setView(calendar) {
    if (!board || viewingDeadlines === calendar) return;
    viewingDeadlines = calendar;
    setStatus('');
    if (viewingDeadlines) void loadCalendar();
    else { calendarRead?.abort(); render(); }
  }
  get('items-view').addEventListener('click', () => setView(false));
  get('deadlines').addEventListener('click', () => setView(true));
  get('workboard').addEventListener('click', () => { setView(false); if (narrow.matches) setSidebar(false); });
  get('rail-tasks').addEventListener('click', () => setView(false));
  for (const control of document.querySelectorAll('[data-rail-link]')) control.addEventListener('click', () => {
    if (!busy && !launching) location.assign(control.dataset.railLink);
  });
  get('mobile-navigation').hidden = false;
  for (const control of [...get('mobile-navigation').querySelectorAll('[data-mobile-view]'), ...document.querySelectorAll('.product-mobile-links [data-mobile-view]')]) {
    if (control.dataset.mobileView === 'tasks') control.setAttribute('aria-current', 'page');
    control.addEventListener('click', () => {
      const destination = control.dataset.mobileView;
      if (destination === 'tasks') { setView(false); if (narrow.matches) setSidebar(false); }
      else location.assign('/workbench?view=' + destination);
    });
  }
  for (const [id, view] of [['new', 'new'], ['inbox', 'inbox'], ['dashboard', 'dashboard'], ['sidebar-settings', 'settings']]) {
    get(id).addEventListener('click', () => location.assign('/workbench?view=' + view));
  }
  const compact = matchMedia('(max-width: 680px)');
  const setSidebar = workspaceSidebarControl(() => compact.matches);
  compact.addEventListener('change', () => setSidebar(!narrow.matches));
  narrow.addEventListener('change', () => setSidebar(!narrow.matches));
  wide.addEventListener('change', () => { if (detail.open) renderDetail(); });
  get('toggle').addEventListener('click', () => setSidebar(get('app').classList.contains('sidebar-closed')));
  setSidebar(!narrow.matches);
  get('close-detail').addEventListener('click', () => { if (!launching && !launchIntent) detail.close(); });
  detail.addEventListener('cancel', event => { if (launching || launchIntent) event.preventDefault(); });
  document.addEventListener('keydown', event => {
    if (!event.defaultPrevented && event.key === 'Escape' && detail.open && !detail.matches(':modal') && !editor.open && !boardMenu.matches(':popover-open') && !launching && !launchIntent) detail.close();
  });
  detail.addEventListener('close', () => {
    if (detail.open) return;
    const anchor = selectedItem && rowFor(selectedItem);
    selectedItem = undefined;
    get('board-stage').classList.remove('has-detail');
    anchor?.removeAttribute('aria-current');
    anchor?.focus();
  });
  get('edit-item').addEventListener('click', () => {
    const selection = currentItem();
    if (selection) itemEditor(selection.item, selection.column);
  });
  for (const control of get('task-filters').querySelectorAll('[data-filter]')) control.addEventListener('click', () => {
    taskFilter = control.dataset.filter;
    setView(false); render();
  });
  get('task-search').addEventListener('input', () => { if (board) { setView(false); render(); } });
  async function prepareItem() {
    const selection = currentItem();
    if (!selection || !workbenchConnected || launching || busy || pendingSave) return;
    const run = itemRun(selection.item);
    if (run && !launchIntent) { location.assign('/workbench?' + new URLSearchParams({ task: run.id })); return; }
    if (launchIntent && launchIntent.itemId !== selection.item.id) {
      setStatus('请先回到原任务确认刚才的准备结果。', true); return;
    }
    launchIntent ??= { itemId: selection.item.id, revision: selection.item.revision, requestId: crypto.randomUUID() };
    const intent = launchIntent;
    launching = true;
    syncSaveRecovery();
    get('run-retry').disabled = true;
    get('detail-run-note').textContent = '正在准备执行方案…';
    try {
      const response = await fetch('/workbench/work-items/' + intent.itemId + '/prepare', { method: 'POST',
        headers: { Authorization: 'Bearer ' + sessionStorage.getItem('kada.workbench'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: intent.revision, requestId: intent.requestId }), signal: AbortSignal.timeout(25000) });
      const result = await response.json();
      if (!response.ok) {
        if (response.status < 500) launchIntent = undefined;
        throw new Error(result.error || '暂时无法准备方案。');
      }
      location.assign('/workbench?' + new URLSearchParams({ task: result.id }));
    } catch (error) {
      get('detail-run-note').textContent = error.message + (launchIntent ? ' 原请求已保留，请继续查看结果。' : '');
      get('run-retry').hidden = !launchIntent;
    } finally {
      launching = false;
      syncSaveRecovery();
      get('run-retry').disabled = false;
    }
  }
  get('prepare-item').addEventListener('click', prepareItem);
  get('run-retry').addEventListener('click', prepareItem);
  get('share-item').addEventListener('click', () => {
    const selection = currentItem();
    if (selection && board.manageSharing) sharingEditor(selection.item);
  });
  function shiftMonth(offset) {
    agendaMonth = new Date(agendaMonth.getFullYear(), agendaMonth.getMonth() + offset, 1);
    void loadCalendar();
  }
  get('deadline-prev').addEventListener('click', () => shiftMonth(-1));
  get('deadline-today').addEventListener('click', () => { agendaMonth = new Date(); void loadCalendar(); });
  get('deadline-next').addEventListener('click', () => shiftMonth(1));
  get('close-editor').addEventListener('click', () => { if (!busy) editor.close(); });
  editor.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  for (const id of ['save-retry', 'editor-save-retry']) get(id).addEventListener('click', () => {
    if (pendingSave) void performSave(pendingSave);
  });
  editor.addEventListener('close', () => { if (detail.open) renderDetail(); });
  async function openBoard() {
    let ticket = location.hash.slice(1);
    const explicitTicket = Boolean(ticket);
    const workbenchSession = sessionStorage.getItem('kada.workbench');
    const connectWorkbench = async () => {
      const response = await fetch('/workbench/links/workboard', { method: 'POST', headers: { Authorization: 'Bearer ' + workbenchSession } });
      if (!response.ok) return;
      const nextTicket = new URL((await response.json()).url).hash.slice(1);
      token = (await request('session', 'POST', { ticket: nextTicket })).token;
      sessionStorage.setItem(accessKey, token);
    };
    if (ticket) history.replaceState(null, '', location.pathname);
    else token = sessionStorage.getItem(accessKey);
    if (!ticket && !token) {
      if (workbenchSession) await connectWorkbench();
    }
    if (ticket) {
      history.replaceState(null, '', location.pathname);
      token = (await request('session', 'POST', { ticket })).token;
      sessionStorage.setItem(accessKey, token);
    }
    if (!token) throw new Error('请返回已登录的工作台，再打开项目看板。');
    try { await refresh(); }
    catch (error) {
      if (explicitTicket || error.status !== 401 || !workbenchSession) throw error;
      token = undefined;
      await connectWorkbench();
      if (!token) throw error;
      await refresh();
    }
    setStatus('');
    get('workspace-project').hidden = true;
    get('return-workbench').hidden = false;
    if (workbenchSession) {
      try {
        if (await loadSidebar(workbenchSession)) {
          get('workspace-project').hidden = false;
          get('return-workbench').hidden = true;
        }
      } catch {
        // A disconnected workbench session must not block the board ticket.
      }
    }
  }
  openBoard().catch(error => {
    get('workspace-project').hidden = true;
    get('return-workbench').hidden = false;
    setStatus(error.message, true);
    panel.replaceChildren();
    boardEmpty('暂时无法加载任务', '请从工作台重新进入项目看板。', 'open-icon');
  });
  </script>
</body>
</html>`;
