import { kadaWebTheme } from './web-theme.js';
import { kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceToolbarActions, workspacePopoverScript } from './workspace-shell.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { settingsSidebarScript, workspaceSettingsStyle, workspaceSettingsScript } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';

export const workspaceSnapshotPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>工作区快照 · Kada</title>
  <style>
    ${kadaWebTheme}
    ${workspaceSettingsStyle}
    .snapshot-main { min-width: 0; flex: 1; width: 100%; max-width: 1240px; margin-inline: auto; padding: 24px 28px; }
    .snapshot-window .workspace-toolbar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center;
      gap: 12px; min-height: 52px; }
    .snapshot-navigation, .snapshot-actions, .workspace-toolbar-actions { display: flex; align-items: center; gap: 4px; }
    .snapshot-actions { margin-inline-start: auto; }
    .snapshot-heading { min-width: 0; }
    .snapshot-heading h1, .snapshot-heading p { margin: 0; overflow-wrap: anywhere; }
    .snapshot-heading p { color: var(--muted); font-size: 12px; }
    .workspace-icon { width: 18px; height: 18px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
    button.workspace-icon-button { display: inline-grid; place-items: center; width: 34px; min-height: 34px; flex: none; padding: 0;
      border: 0; background: transparent; color: var(--muted); }
    .settings-page-head h2 { margin: 0; font-size: 22px; font-weight: 650; }
    .settings-subtitle { margin: 6px 0 0; color: var(--muted); font-size: 13px; }
    #new-snapshot { justify-self: end; display: flex; align-items: center; gap: 7px; background: var(--primary); border-color: var(--primary); color: var(--primary-fg, #fff); }
    @media (hover: hover) { #new-snapshot:hover:not(:disabled) { background: var(--primary-hover); } }
    #create { margin: 0; border: 1px solid var(--window-line); border-radius: 12px; background: var(--surface); color: var(--ink); box-shadow: var(--dialog-shadow); overflow: auto; }
    #create:popover-open { display: grid; gap: 10px; width: min(300px, calc(100vw - 28px)); padding: 14px; }
    #create #save { width: auto; padding-inline: 15px; background: var(--primary); }
    @media (hover: hover) { #create #save:hover:not(:disabled) { background: var(--primary-hover); } }
    #create label, .metadata { color: var(--muted); }
    #label { width: 100%; }
    .snapshot-layout { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); gap: 20px; align-items: start; font-size: 14px; }
    #settings { min-width: 0; }
    #settings > h3 { margin: 0 12px 10px; color: var(--muted); font-size: 12px; font-weight: 600; }
    #snapshots, #changes { margin: 0; padding: 0; list-style: none; }
    #snapshots { border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: var(--card-shadow); overflow: hidden; }
    #snapshots li, #changes li { border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
    #snapshots li:last-child { border-bottom: 0; }
    #snapshots button { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center;
      gap: 5px 12px; width: 100%; min-height: 64px;
      padding: 12px 14px; text-align: start; border: 0; border-radius: 0; background: transparent; }
    @media (hover: hover) { #snapshots button:hover { background: var(--hover); } }
    #snapshots button[aria-current] { background: var(--brand-soft); color: var(--brand-ink); }
    #snapshots button strong { display: block; }
    #snapshots .metadata { display: flex; flex-wrap: wrap; align-items: center; gap: .38em; font-size: 12px; font-variant-numeric: tabular-nums; }
    #snapshots .metadata .workspace-icon { width: 1em; height: 1em; }
    .snapshot-window #navigation:not(:has(button:not([hidden]))) { display: none; }
    .snapshot-context { margin-top: 14px; padding-inline: 14px; }
    .snapshot-context summary { font-size: 13px; color: var(--muted); }
    .snapshot-project { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 12px; }
    .snapshot-context :is(.workspace-nav,.workspace-threads) { display: grid; gap: 3px; margin-bottom: 12px; }
    .snapshot-context :is(.nav-button,.thread-button) { display: flex; align-items: center; gap: 8px; width: 100%; padding: 7px 9px; border: 0; background: transparent; text-align: start; font-size: 13px; }
    .snapshot-context :is(.nav-button,.thread-button) span { min-width: 0; overflow-wrap: anywhere; }
    .snapshot-context #count { margin-inline-start: auto; }
    #preview { min-width: 0; align-self: start; padding: 18px; border: 1px solid var(--line); border-radius: 12px;
      background: var(--surface); box-shadow: var(--card-shadow); }
    #preview-title { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
    #preview-meta { margin: 6px 0 16px; color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
    #no-preview { display: grid; place-content: center; min-height: 220px; padding: 24px; margin: 0; border: 1px dashed var(--control-line); border-radius: 12px; color: var(--muted); background: var(--panel); text-align: center; }
    .has-preview #no-preview { display: none; }
    #changes { max-height: 48dvh; overflow: auto; overscroll-behavior: contain; }
    #changes li { display: flex; align-items: center; gap: 10px; min-height: 44px; padding-block: 10px; word-break: break-word; }
    #changes li:first-child { border-top: 1px solid var(--line); }
    .change-kind { padding: 2px 8px; border-radius: 999px; flex: none;
      background: var(--brand-soft); color: var(--brand-ink); font-size: 12px; }
    .change-kind[data-kind="remove"] { color: var(--error); background: var(--error-bg); }
    #restore-note { margin: 16px 0; font-size: .87em; color: var(--muted); }
    #restore { width: 100%; min-height: 36px; }
    #status { margin: 18px 0 0; padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; color: var(--muted); background: var(--panel); font-size: 13px; }
    #status:empty { display: none; }
    #status.error { color:var(--error); }
    .snapshot-empty { padding:24px 16px; color:var(--muted); line-height:1.8; }
    .snapshot-empty p { margin:0 0 12px; }
    .snapshot-window .primary.accent { background:var(--primary);border-color:var(--primary); }
    .snapshot-actions .workspace-toolbar-actions [data-workspace-view=search], .snapshot-actions .workspace-toolbar-actions [data-workspace-view=inbox] { display:none; }
    @media (min-width: 1021px) {
      body.settings-shell:has(#snapshot-window.sidebar-closed) { grid-template-columns: var(--rail-width) minmax(0, 1fr); }
      body:has(#snapshot-window.sidebar-closed) > .settings-nav-sidebar { display: none; }
    }
    @media (max-width: 1020px) { #toggle-sidebar { display: none; } }
    @media (max-width: 1200px) { .snapshot-layout { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 680px) {
      .snapshot-main { padding: 20px 16px max(20px, env(safe-area-inset-bottom)); }
      .snapshot-window .workspace-toolbar { flex-wrap: wrap; gap: 8px; }
      #no-preview { display: none; }
      .snapshot-navigation { gap: 0; }
      #snapshot-forward { display: none; }
      .snapshot-actions { gap: 0; }
      .snapshot-actions .workspace-toolbar-actions { gap: 0; }
      .snapshot-actions .workspace-icon-button { width: 44px; height: 44px; }
      #back { width: 44px; height: 44px; }
      #new-snapshot { padding-inline: 7px; }
      #new-snapshot, #restore { min-height: 44px; }
      .snapshot-context :is(.nav-button,.thread-button) { min-height: 44px; }
      #snapshots button { grid-template-columns: auto minmax(0, 1fr); }
      #snapshots button > .metadata { grid-column: 2; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ includeBaseIcons: false, includeBrandSymbol: false })}
<template id="snapshot-icon">${workspaceIcon('file')}</template>
<template id="snapshot-stack-icon">${workspaceIcon('snapshot')}</template>
<template id="snapshot-clock-icon">${workspaceIcon('clock')}</template>
<main class="kada-window settings-window snapshot-window" id="snapshot-window">
  <header class="workspace-toolbar">
    <div class="snapshot-navigation" aria-label="页面导航">
      <button id="back" class="workspace-icon-button" type="button" aria-label="后退">${workspaceIcon('back')}</button>
      <button id="snapshot-forward" class="workspace-icon-button" type="button" aria-label="前进">${workspaceIcon('forward')}</button>
      <button id="toggle-sidebar" class="workspace-icon-button" type="button" aria-label="切换侧栏" aria-pressed="false">${workspaceIcon('pane')}</button>
    </div>
    <div class="snapshot-heading"><h1>工作区快照</h1></div>
    <div class="snapshot-actions">
      <button id="new-snapshot" type="button" popovertarget="create" hidden>${workspaceIcon('add')}保存快照</button>
      ${workspaceToolbarActions()}
    </div>
  </header>
  <div class="snapshot-main">
    <header class="settings-page-head"><div><h2>工作区快照</h2><p id="workspace" class="settings-subtitle"></p></div></header>
    <div id="snapshot-layout" class="snapshot-layout" hidden>
      <section id="settings" aria-label="已有快照">
        <h3>已保存的快照</h3>
        <ul id="snapshots"></ul>
        <details class="snapshot-context"><summary>当前项目与会话</summary>
          <p class="snapshot-project">${workspaceIcon('folder')}<span id="sidebar-project"></span></p>
          ${workspaceNavigation('settings')}
          <nav id="settings-threads" class="workspace-threads" aria-label="最近会话" hidden></nav>
        </details>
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
${workspaceSettingsScript.replace(settingsSidebarScript, '')}
${workspaceFeedbackScript}
${workspacePopoverScript}
const field = id => document.getElementById(id);
const label = field('label'), list = field('snapshots'), changes = field('changes'), status = field('status');
const key = 'kada-workspace-snapshot-session';
let token, preview, busy = false, savedSnapshot;
const guard = workspaceUnsaved(() => label.value);
guard.reset();
const leave = () => { if (busy || !guard.allow()) return false; guard.discard(); return true; };
for (const link of document.querySelectorAll('.product-rail a, .settings-nav-sidebar a')) {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
}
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
document.addEventListener('DOMContentLoaded', () => {
${settingsSidebarScript}
}, { once: true });
</script>
</body>
</html>`;
