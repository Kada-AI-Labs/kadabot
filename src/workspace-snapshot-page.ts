import { kadaWebTheme } from './web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceShellStyle, workspaceToolbarActions, workspacePopoverScript } from './workspace-shell.js';
import { workspaceSettingsStyle, workspaceSettingsScript } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';

export const workspaceSnapshotPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>工作区快照 · Kada</title>
  <style>
    ${kadaWebTheme}
    ${workspaceShellStyle}
    ${workspaceSettingsStyle}
    .snapshot-main { min-width: 0; min-height: 0; display: flex; flex-direction: column; }
    .workspace-toolbar { display: grid; grid-template-columns: 1fr minmax(0, auto) 1fr; align-items: center;
      column-gap: 8px; padding-inline: 18px; }
    .snapshot-navigation { display: flex; align-items: center; gap: clamp(2px, .5vw, 8px); }
    .snapshot-actions { justify-self: end; display: flex; align-items: center; gap: clamp(2px, .5vw, 8px); }
    .snapshot-actions .workspace-toolbar-actions[hidden] { display: none; }
    .snapshot-heading { text-align: center; }
    .snapshot-heading h1, .snapshot-heading p { margin: 0; overflow-wrap: anywhere; }
    .snapshot-heading p { color: var(--muted); font-size: .86rem; }
    .workspace-brand .kada-brand-mark { width: clamp(30px, 3vw, 46px); height: clamp(30px, 3vw, 46px); }
    #new-snapshot { justify-self: end; display: flex; align-items: center; gap: 7px; background: var(--primary); border-color: var(--primary); color: var(--primary-fg, #fff); }
    @media (hover: hover) { #new-snapshot:hover:not(:disabled) { background: var(--primary-hover); } }
    #create:popover-open { display: grid; gap: 10px; width: min(300px, calc(100vw - 28px)); padding: 14px; }
    #create #save { width: auto; padding-inline: 15px; background: var(--primary); }
    @media (hover: hover) { #create #save:hover:not(:disabled) { background: var(--primary-hover); } }
    #create label, .metadata { color: var(--muted); }
    #label { width: 100%; }
    .snapshot-layout { display: grid; grid-template-columns: minmax(0, 1.16fr) minmax(0, .97fr); gap: clamp(14px, 2vw, 32px);
      min-height: 0; overflow: auto; padding: 24px;
      font-size: 14px; }
    ul { margin: 0; padding: 0; list-style: none; }
    #snapshots { padding: 5px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); }
    #snapshots li, #changes li { border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
    #snapshots li:last-child { border-bottom: 0; }
    #snapshots button { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center;
      gap: 5px 12px; width: 100%; min-height: 64px;
      padding: 10px 14px; text-align: start; border: 0; background: transparent; }
    @media (hover: hover) { #snapshots button:hover { background: var(--hover); } }
    #snapshots button[aria-current] { background: var(--brand-soft); color: var(--brand-ink); }
    #snapshots button strong { display: block; }
    #snapshots .metadata { display: flex; align-items: center; gap: .38em; font-size: .86em; }
    #snapshots .metadata .workspace-icon { width: 1em; height: 1em; }
    .snapshot-window #navigation:not(:has(button:not([hidden]))) { display: none; }
    #preview { min-width: 0; align-self: start; padding: clamp(15px, 1.85vw, 28px);
      border: 1px solid var(--line); border-radius: var(--panel-radius);
      background: var(--inspector-bg); box-shadow: none; }
    #preview-title { margin: 0; font-size: 20px; font-weight: 650; line-height: 1.3; overflow-wrap: anywhere; }
    #preview-meta { margin: 2px 0 16px; color: var(--muted); font-size: .89em; }
    #no-preview { color: var(--muted); padding: clamp(15px, 1.8vw, 28px); margin: 0; }
    .has-preview #no-preview { display: none; }
    #changes { max-height: 48vh; overflow: auto; }
    #changes li { display: flex; align-items: center; gap: 13px; min-height: clamp(45px, 4.25vw, 65px); padding-block: 6px; word-break: break-word; }
    #changes li:first-child { border-top: 1px solid var(--line); }
    .change-kind { padding: 2px 13px; border-radius: 30px; flex: none;
      background: var(--brand-soft); color: var(--brand-ink); font-size: 12px; }
    .change-kind[data-kind="remove"] { color: var(--error); background: var(--error-bg); }
    #restore-note { margin: 16px 0; font-size: .87em; color: var(--muted); }
    #restore { width: 100%; min-height: 36px; }
    #status { padding: 0 var(--content-gutter) 8px; color: var(--muted); }
    #status { min-height: 26px; }
    #status.error { color:var(--error); }
    .snapshot-empty { padding:24px 8px; color:var(--muted); line-height:1.8; }
    .snapshot-empty p { margin:0 0 12px; }
    .snapshot-window .primary.accent { background:var(--primary);border-color:var(--primary); }
    .snapshot-actions .workspace-toolbar-actions [data-workspace-view=search], .snapshot-actions .workspace-toolbar-actions [data-workspace-view=inbox] { display:none; }
    @media (max-width: 920px) { .snapshot-layout { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 680px) {
      body { align-items: start; }
      .snapshot-window { height: auto; min-height: 100dvh; }
      .snapshot-window .workspace-sidebar, #no-preview { display: none; }
      .snapshot-layout { overflow: visible; }
      .workspace-toolbar { grid-template-columns: auto minmax(0, 1fr) auto; gap: 3px; padding-inline: 6px; }
      .snapshot-navigation { gap: 0; }
      #snapshot-forward, #toggle-sidebar { display: none; }
      .snapshot-actions { gap: 0; }
      .snapshot-actions .workspace-toolbar-actions { gap: 0; }
      .snapshot-actions .workspace-icon-button { width: 44px; height: 44px; }
      #snapshot-search { display: none; }
      #back { width: 44px; height: 44px; }
      #new-snapshot { padding-inline: 7px; }
      #new-snapshot, #restore { min-height: 44px; }
      .snapshot-heading h1 { font-size:16px; }
      #new-snapshot { font-size:12px; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings">
${kadaBrandSymbol}
${workspaceIcons}
<template id="snapshot-icon">${workspaceIcon('file')}</template>
<template id="snapshot-stack-icon">${workspaceIcon('snapshot')}</template>
<template id="snapshot-clock-icon">${workspaceIcon('clock')}</template>
<main class="kada-window workspace-frame settings-window snapshot-window" id="snapshot-window">
  <aside class="workspace-sidebar" aria-label="当前工作区">
    <div class="workspace-brand">${kadaBrandMark}<span>Kada</span></div>
    ${workspaceNavigation('settings')}
    <div class="workspace-project">
      <p class="workspace-project-caption">项目</p>
      <p class="workspace-project-name">${workspaceIcon('folder')}<span id="sidebar-project"></span></p>
      <nav id="settings-threads" class="workspace-threads" aria-label="最近会话" hidden></nav>
    </div>
  </aside>
  <div class="snapshot-main">
  <header class="workspace-toolbar">
    <div class="snapshot-navigation" aria-label="页面导航">
      <button id="back" class="workspace-icon-button" type="button" aria-label="后退">${workspaceIcon('back')}</button>
      <button id="snapshot-forward" class="workspace-icon-button" type="button" aria-label="前进">${workspaceIcon('forward')}</button>
      <button id="toggle-sidebar" class="workspace-icon-button" type="button" aria-label="切换侧栏" aria-pressed="false">${workspaceIcon('pane')}</button>
    </div>
    <div class="snapshot-heading"><h1>工作区快照</h1><p id="workspace"></p></div>
    <div class="snapshot-actions">
      <button id="new-snapshot" type="button" popovertarget="create" hidden>${workspaceIcon('add')}保存快照</button>
      ${workspaceToolbarActions()}
    </div>
  </header>
    <div id="snapshot-layout" class="snapshot-layout" hidden>
      <section id="settings" aria-label="已有快照">
        <ul id="snapshots"></ul>
      </section>
      <p id="no-preview">选中快照后查看恢复差异。</p>
      <section id="preview" aria-labelledby="preview-title" hidden>
        <div class="kada-titlebar-actions"><h2 id="preview-title" tabindex="-1">恢复预览</h2><button id="close-preview" class="workspace-icon-button" type="button" aria-label="关闭恢复预览">${workspaceIcon('close')}</button></div>
        <p id="preview-meta"></p>
        <ul id="changes"></ul>
        <p id="restore-note">恢复后将替换当前工作区文件。</p>
        <button class="primary accent" id="restore" type="button">确认恢复</button>
      </section>
    </div>
    <p id="status" role="status" aria-live="polite"></p>
  </div>
</main>
<form id="create" class="workspace-popover" popover>
  <label for="label">快照名称</label>
  <input id="label" required autofocus>
  <div class="kada-action-row"><button id="save" class="primary" type="submit">保存</button></div>
</form>
<script nonce="__SNAPSHOT_NONCE__">
${workspaceConversationScript}
${workspaceSettingsScript}
${workspaceFeedbackScript}
${workspacePopoverScript}
const field = id => document.getElementById(id);
const label = field('label'), list = field('snapshots'), changes = field('changes'), status = field('status');
const key = 'kada-workspace-snapshot-session';
let token, preview, busy = false, savedSnapshot;
const guard = workspaceUnsaved(() => label.value);
guard.reset();
const leave = () => { if (busy || !guard.allow()) return false; guard.discard(); return true; };
workspacePopover(field('create'));
const back = field('back');
back.disabled = history.length < 2;
back.addEventListener('click', () => { if (leave()) history.back(); });
field('snapshot-forward').addEventListener('click', () => { if (leave()) history.forward(); });
field('toggle-sidebar').addEventListener('click', event => {
  const button = event.currentTarget;
  const closed = field('snapshot-window').classList.toggle('sidebar-closed');
  button.setAttribute('aria-pressed', String(closed));
});

function selectSnapshot() {
  for (const button of list.querySelectorAll('button')) {
    if (button.value === preview?.snapshot.id) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
}

function closePreview() {
  preview = undefined;
  field('preview').hidden = true;
  field('snapshot-layout').classList.remove('has-preview');
  selectSnapshot();
}

async function request(path, method = 'GET', input) {
  const response = await fetch('/workspace-snapshots/' + path, { method, headers: {
    ...(token ? { Authorization:'Bearer ' + token } : {}), ...(input ? {'Content-Type':'application/json'} : {}),
  }, ...(input ? {body:JSON.stringify(input)} : {}) });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(key);
    throw new Error(result.error || '快照请求失败');
  }
  return result;
}

function controls() {
  label.disabled = field('save').disabled = field('new-snapshot').disabled = busy;
  label.disabled ||= Boolean(savedSnapshot);
  if (!busy) field('save').textContent = savedSnapshot ? '重新读取快照列表' : '保存';
  for (const button of list.querySelectorAll('button')) button.disabled = busy;
  field('restore').disabled = busy || !preview?.changes.length;
}

async function perform(action, progress, control) {
  if (busy) return;
  busy = true;
  status.classList.remove('error');
  status.textContent = progress;
  controls();
  if (control) workspaceButtonBusy(control, true, progress + '…');
  try { await action(); }
  catch (error) { status.classList.add('error'); status.textContent = savedSnapshot ? '快照已保存，但列表未能重新读取。请重新读取列表，原名称已保留。' : error.message; }
  finally { busy = false; if (control) workspaceButtonBusy(control, false); controls(); }
}

function showPreview(data) {
  preview = data;
  field('preview-meta').textContent = data.snapshot.label + ' · ' + data.snapshot.files + ' 个文件';
  changes.replaceChildren();
  const names = { restore:'恢复', replace:'替换', remove:'移除' };
  for (const change of data.changes) {
    const row = document.createElement('li');
    const kind = document.createElement('span');
    kind.className = 'change-kind';
    kind.dataset.kind = change.action;
    kind.textContent = names[change.action];
    row.append(kind, field('snapshot-icon').content.cloneNode(true), change.path);
    changes.append(row);
  }
  if (!data.changes.length) {
    const row = document.createElement('li');
    row.textContent = '当前工作区与该快照相同。';
    changes.append(row);
  }
  field('preview').hidden = false;
  field('snapshot-layout').classList.add('has-preview');
  selectSnapshot();
  field('preview-title').focus();
  controls();
}

async function refresh() {
  const state = await request('state');
  const name = state.workspace.split(/[\\/]/).filter(Boolean).at(-1) || state.workspace;
  field('sidebar-project').textContent = name;
  field('workspace').textContent = name + ' · 共 ' + state.snapshots.length + ' 个快照';
  field('workspace').title = state.workspace;
  list.replaceChildren();
  const formatDate = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long', timeStyle: 'short', hourCycle: 'h23' });
  for (const item of state.snapshots) {
    const row = document.createElement('li');
    const name = document.createElement('strong'), date = document.createElement('time'), copy = document.createElement('span');
    const count = document.createElement('span');
    const created = new Date(item.createdAt);
    name.textContent = item.label;
    date.className = 'metadata';
    date.dateTime = created.toISOString();
    date.append(field('snapshot-clock-icon').content.cloneNode(true), formatDate.format(created));
    count.className = 'metadata';
    count.append(field('snapshot-icon').content.cloneNode(true), item.files + ' 个文件');
    copy.append(name, date);
    const button = document.createElement('button');
    button.type = 'button';
    button.value = item.id;
    button.setAttribute('aria-label', '预览恢复 ' + item.label);
    button.addEventListener('click', () => void perform(async () => {
      showPreview(await request('snapshots/' + encodeURIComponent(item.id) + '/preview'));
      status.textContent = '';
    }, '正在比较工作区'));
    button.append(field('snapshot-stack-icon').content.cloneNode(true), copy, count);
    row.append(button);
    list.append(row);
  }
  if (!state.snapshots.length) {
    const row = document.createElement('li');
    row.className = 'snapshot-empty';
    const message = document.createElement('p'); message.textContent = '还没有工作区快照。保存后，可以在这里比较和恢复文件。';
    const create = document.createElement('button'); create.type = 'button'; create.textContent = '保存第一个快照';
    create.setAttribute('popovertarget', 'create');
    row.append(message, create);
    list.append(row);
  }
  field('snapshot-layout').hidden = field('new-snapshot').hidden = false;
  selectSnapshot();
  if (!preview && state.snapshots[0]) showPreview(await request('snapshots/' + encodeURIComponent(state.snapshots[0].id) + '/preview'));
  controls();
  return state.workspace;
}

field('create').addEventListener('submit', event => {
  event.preventDefault();
  void perform(async () => {
    if (!savedSnapshot) savedSnapshot = await request('snapshots', 'POST', {label: label.value});
    await refresh();
    savedSnapshot = undefined; label.value = ''; guard.reset();
    field('create').hidePopover();
    status.textContent = '已保存快照';
  }, savedSnapshot ? '正在重新读取' : '正在保存', field('save'));
});
field('restore').addEventListener('click', () => void perform(async () => {
  const chosen = preview;
  if (!chosen || !chosen.changes.length) return;
  const result = await request('snapshots/' + encodeURIComponent(chosen.snapshot.id) + '/restore', 'POST', {version: chosen.version});
  closePreview();
  await refresh();
  status.textContent = result.undoSnapshotId ? '已恢复。恢复前的版本已另存为快照。' : '工作区已处于该快照版本。';
}, '正在恢复工作区', field('restore')));
field('close-preview').addEventListener('click', () => {
  const selected = Array.from(list.querySelectorAll('button')).find(button => button.value === preview?.snapshot.id);
  closePreview();
  selected?.focus();
});

async function open() {
  const ticket = location.hash.slice(1);
  if (ticket) {
    history.replaceState(null, '', location.pathname);
    token = (await request('session', 'POST', {ticket})).token;
    sessionStorage.setItem(key, token);
  } else token = sessionStorage.getItem(key);
  if (!token) throw new Error('请从 Kada 的 snapshots browser 命令打开原工作区。');
  const workspace = await refresh();
  void showWorkspaceConversations({ workspace }, leave).catch(() => {});
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; });
</script>
</body>
</html>`;
