import { kadaWebTheme } from './web-theme.js';
import { assistantAppearanceUi, assistantAppearanceCss } from './assistant-appearance-ui.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceShellStyle, workspaceToolbarActions } from './workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { providerBrandIcons, providerBrandIconScript, providerBrandStyle } from './provider-brand-icons.js';

function assistantsPage(shared: boolean) {
  const actions = '<div class="c1-footer assistant-actions"><label id="archive" hidden><input id="archived" type="checkbox"> 归档</label>' +
    (shared ? '' : '<a id="chat-with-assistant" href="/workbench?view=new" hidden>用此助手聊天</a>') +
    '<button id="save" class="primary" type="submit">保存</button></div>';
  return String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>项目助手 · Kada</title>
  <style>
    ${kadaWebTheme}
    ${assistantAppearanceCss}
    ${workspaceShellStyle}
    ${workspaceSettingsStyle}
    ${providerBrandStyle}
    .settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
    .assistant-window { grid-template-rows: auto minmax(0, 1fr) auto; }
    .assistant-window .kada-titlebar { display: grid; grid-column: 1 / -1; grid-row: 1; grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center; gap: 12px; border-radius: 0; }
    .assistant-window .kada-titlebar h1 { grid-column: 2; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: start; }
    .assistant-toolbar-leading, .assistant-toolbar-trailing { display: flex; align-items: center; gap: 4px; min-width: 0; }
    .assistant-toolbar-leading { grid-column: 1; }
    .assistant-window .kada-titlebar .toolbar { grid-column: 3; justify-self: end; padding-inline-end: 0; }
    .assistant-window #settings { display: contents; }
    .assistant-window .kada-source-list { grid-column: 1; grid-row: 2 / -1; min-height: 0; overflow: auto;
      padding: 16px 12px 24px; background: var(--sidebar); }
    .assistant-window .assistant-list-actions { display: flex; align-items: center; gap: 6px; }
    .assistant-window .assistant-list-actions #new-role { flex: 1; min-width: 0; width: auto; }
    .assistant-window .assistant-list-actions #search-roles { margin-top: 0; }
    .assistant-window #new-role { display: flex; align-items: center; gap: 10px; padding-inline: 13px; min-height: var(--workspace-row);
      font-size: var(--workspace-font-size); border-color: var(--control-line); background: var(--surface); }
    @media (hover: hover) { .assistant-window #new-role:hover { background: var(--panel); } }
    .assistant-window #role-choices { padding-top: 16px; }
    .assistant-window #role-choices button { display: flex; align-items: center; gap: 10px; min-height: var(--workspace-row);
      padding: 5px 10px; font-size: var(--workspace-font-size); }
    .assistant-window #role-choices .kada-brand-mark { width: 28px; height: 28px; }
    .assistant-window #role-choices .assistant-choice-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .assistant-window #role-search-box { margin: 10px 4px 0; }
    .assistant-window #role-search { width: 100%; }
    .assistant-window.assistant-list-hidden { grid-template-columns: minmax(0, 1fr); }
    .assistant-window.assistant-list-hidden :is(.kada-titlebar, #assistant-details, #status) { grid-column: 1; }
    .assistant-window.assistant-list-hidden .kada-source-list { display: none; }
    .assistant-window #assistant-details { grid-column: 2; grid-row: 2; min-height: 0; overflow: auto;
      padding: 24px 32px 32px; font-size: 14px; }
    .assistant-window #assistant-details:has(#assistant-empty:not([hidden])) { display: grid; align-content: center; }
    .assistant-window #status { grid-column: 2; grid-row: 3; }
    .assistant-window .kada-source-list .settings-empty { min-height: 100px; padding: 14px 8px; }
    #assistant-details { min-width: 0; width: min(100%, 844px); margin-inline: auto; }
    #fields { display: grid; gap: 14px; margin: 0; padding: 0; border: 0; background: transparent; }
    #fields .c1-row:has(#instructions) { align-items: start; }
    #fields .assistant-control { width: min(68%, 500px); min-width: 0; margin-inline-start: auto; }
    #fields :is(input:not([type=checkbox]), select, textarea) { width: 100%; min-width: 0; }
    #fields :is(input:not([type=checkbox]), textarea) { min-height: 36px; }
    #fields #description { min-height: 40px; }
    #fields #instructions { min-height: 120px; }
    #fields .assistant-avatar canvas { display: block; width: 56px; height: 56px; }
    #fields textarea { resize: vertical; }
    .workspace-model-options .workspace-icon { color: var(--muted); }
    .assistant-model-choice { min-width: 0; }
    .assistant-model-choice .provider-brand { width: 36px; height: 36px; }
    #fields :is(.advanced, .assistant-appearance, #launch) { padding: 0; }
    #fields :is(.advanced, .assistant-appearance, #launch) > summary { margin: 0; padding: 12px 16px; }
    #fields :is(.assistant-appearance, #launch) { border-width: 0 0 1px; border-radius: 0; }
    #fields .assistant-look { margin: 0; }
    .assistant-actions { flex-wrap: wrap; justify-content: end; margin: 0; }
    #archive { display: inline-flex; align-items: center; gap: 8px; margin-inline-end: auto; color: var(--muted); font-size: 13px; }
    #save { min-height: 36px; min-width: 82px; }
    #chat-with-assistant { display: inline-flex; align-items: center; justify-content: center; min-height: 36px;
      border: 1px solid var(--control-line); border-radius: 8px; background: var(--surface); color: var(--ink);
      text-decoration: none; padding: 5px 12px; font-size: 13px; font-weight: 500; }
    #role-picker { display: none; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
    .kada-titlebar .kada-action-row { margin: 0; }
    #portal { display: inline-flex; align-items: center; min-height: 34px; }
    #blocked-settings { margin: 12px 0; color: var(--muted); }
    .launch-body { padding: 12px 16px; }
    #launch label { color: var(--muted); font-size: 13px; }
    .launch-command { display: flex; gap: 8px; margin-top: 6px; }
    #command { width: 100%; }
    #copy { flex: none; }
    #status { margin: 0; padding: 8px 32px; color: var(--muted); overflow-wrap: anywhere; font-size: 13px; }
    #status:empty { display: none; }
    #status.error { color: var(--error); }
    @media (min-width: 681px) {
      .settings-shell .settings-window { min-height: 0; height: 100%; overflow: auto; }
      .settings-shell .assistant-window { overflow: hidden; }
      body.workspace-settings .assistant-window .kada-titlebar { height: var(--toolbar-height); }
    }
    @media (max-width: 1000px) {
      .workspace-settings .assistant-window { --workspace-sidebar-width: clamp(168px, 22vw, 236px); }
      body.workspace-settings .assistant-window .kada-titlebar { gap: 4px; padding-inline-start: 8px; padding-inline-end: calc(8px + var(--desktop-controls-inset)); }
      .assistant-window .kada-titlebar .settings-back { padding-inline: 7px; }
      .assistant-window .settings-back span { display: none; }
    }
    @media (max-width: 680px) {
      body { align-items: start; }
      .assistant-window { height: auto; min-height: 100dvh; grid-template-rows: auto 1fr auto; }
      .assistant-window :is(.kada-titlebar, #assistant-details, #status) { grid-column: 1; }
      .assistant-window #assistant-details { overflow: visible; padding: 20px; }
      #settings .kada-source-list { display: none; }
      .assistant-toolbar-leading :is(#toggle-assistant-list,#forward), .assistant-toolbar-trailing #advanced-settings { display: none; }
      #role-picker { display: block; }
      #fields :is(input:not([type=checkbox]),select,textarea,#save,#chat-with-assistant) { min-height: 44px; }
      #role-picker select { display: block; width: 100%; margin: 5px 0 10px; }
      #portal { min-height: 44px; }
    }
    @media (max-width: 480px) {
      #fields .c1-row:has(.assistant-control) { flex-direction: column; align-items: stretch; gap: 6px; }
      #fields .assistant-control { width: 100%; }
      .assistant-toolbar-leading, .assistant-toolbar-trailing, .assistant-window .workspace-toolbar-actions { gap: 0; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui${shared ? '' : ' settings-shell'}">
${kadaBrandSymbol}
${workspaceIcons}
${providerBrandIcons}
${shared ? '' : settingsProductRailMarkup({ panel: 'assistants', includeBaseIcons: false, includeBrandSymbol: false, active: 'assistants' })}
<template id="assistant-avatar">${kadaBrandMark}</template>
<main class="kada-window settings-window${shared ? '' : ' workspace-frame assistant-window'}">
  <header class="kada-titlebar kada-titlebar-actions${shared ? '' : ' workspace-toolbar'}">
    ${shared ? '<div class="kada-title-identity">' + kadaBrandMark + '<div><h1>项目助手</h1><p id="project"></p></div></div>' :
      '<div class="assistant-toolbar-leading"><button id="settings-nav-toggle" type="button" aria-label="设置目录">目录</button>' +
        '<a id="back" class="workspace-icon-button settings-back" href="/workbench?view=settings" aria-label="返回设置">' + workspaceIcon('back') + '<span>返回设置</span></a>' +
        '<button id="forward" class="workspace-icon-button" type="button" aria-label="前进" hidden>' + workspaceIcon('forward') + '</button>' +
        '<button id="toggle-assistant-list" class="workspace-icon-button" type="button" aria-label="切换助手列表" aria-expanded="true">' + workspaceIcon('pane') + '</button></div><h1>我的助手</h1>'}
    ${shared ? '<div class="kada-action-row"><a id="portal" href="/remote/">返回手机入口</a><button id="refresh" type="button" hidden>重新读取</button></div>' :
      '<div class="assistant-toolbar-trailing toolbar">' + workspaceToolbarActions() +
        '<button id="advanced-settings" class="workspace-icon-button" type="button" aria-label="工具与方法" title="工具与方法">' + workspaceIcon('sliders') + '</button>' +
        '<button id="refresh" class="workspace-icon-button" type="button" aria-label="重新读取" title="重新读取" hidden>' + workspaceIcon('refresh') + '</button></div>'}
  </header>
  <section id="settings" class="kada-split-layout" hidden aria-label="助手设置">
    <aside class="kada-source-list" aria-label="项目助手列表">
      <div class="assistant-list-actions">
        <button id="new-role" type="button">${workspaceIcon('add')}新建助手</button>
        ${shared ? '' : '<button id="search-roles" class="workspace-icon-button" type="button" aria-label="搜索助手" aria-expanded="false" title="搜索助手">' + workspaceIcon('search') + '</button>'}
      </div>
      <label id="role-search-box" class="c1-search-bar" hidden>${workspaceIcon('search')}<span class="sr-only">搜索助手</span><input id="role-search" type="search" placeholder="搜索助手"></label>
      <nav id="role-choices" aria-label="已保存的助手"></nav>
      <p id="role-search-empty" class="settings-empty" role="status" hidden>没有匹配的助手</p>
    </aside>
    <div id="assistant-details" class="kada-content">
      <div id="role-picker"><label for="roles">助手</label><select id="roles"></select></div>
      <p id="blocked-settings" role="status" hidden>此助手的配置包含本机保护值。请在本机编辑。</p>
      <div id="assistant-empty" class="settings-empty" hidden><strong>暂无助手</strong><button id="assistant-empty-new" class="primary" type="button">新建助手</button></div>
      <form id="editor">
        <fieldset id="fields" class="c1-stack">
          <div class="c1-surface">
            <div class="c1-row"><div class="c1-row-copy"><label for="name">名称</label></div><div class="c1-row-control assistant-control"><input id="name" required maxlength="80"></div></div>
            <div class="c1-row"><div class="c1-row-copy"><label for="description">说明</label></div><div class="c1-row-control assistant-control"><textarea id="description" rows="${shared ? 2 : 1}" maxlength="1000"></textarea></div></div>
            <div class="c1-row"><div class="c1-row-copy"><label for="instructions">指令</label></div><div class="c1-row-control assistant-control"><textarea id="instructions" required maxlength="16000"></textarea></div></div>
            <div class="c1-row"><div class="c1-row-copy"><label for="model">模型</label></div><div class="workspace-model-options assistant-control">
              <div class="c1-search-bar">${workspaceIcon('search')}<input id="model-search" class="workspace-model-search" type="search" aria-label="搜索模型" placeholder="搜索模型或供应商" aria-describedby="model-search-status"></div>
              <div class="c1-row-control assistant-model-choice"><span id="assistant-model-brand" hidden></span><select id="model" aria-describedby="model-search-status"></select></div>
              <p id="model-search-status" class="workspace-model-status" role="status"></p>
            </div></div>
          </div>
          <details class="c1-surface advanced">
            <summary>工具与方法</summary>
            <details class="assistant-appearance"><summary>助手外观</summary>
              <div class="c1-row" id="appearance-preview"></div>
              <div class="c1-row"><div class="c1-row-copy"><label for="appearance-color">颜色</label></div><div class="c1-row-control assistant-control"><select id="appearance-color"><option value="">默认外观</option></select></div></div>
              <div class="c1-row"><div class="c1-row-copy"><label for="appearance-expression">形象表情</label></div><div class="c1-row-control assistant-control"><input id="appearance-expression" maxlength="80"></div></div>
              <div class="c1-row"><div class="c1-row-copy"><label for="appearance-body">形象身体</label></div><div class="c1-row-control assistant-control"><input id="appearance-body" maxlength="40"></div></div>
              <div class="c1-row"><div class="c1-row-copy"><label for="appearance-file">头像</label><small id="appearance-file-hint">PNG、JPEG 或 WebP，最多 64 KiB</small></div><div class="c1-row-control assistant-control"><input id="appearance-file" type="file" accept="image/png,image/jpeg,image/webp" aria-describedby="appearance-file-hint"></div></div>
              <div class="c1-row"><div class="c1-row-copy"><label for="appearance-crop">头像裁剪</label></div><div class="c1-row-control assistant-control"><select id="appearance-crop"><option value="circle">圆形</option><option value="rounded">圆角</option><option value="square">方形</option></select></div></div>
              <div class="c1-row assistant-actions"><button id="appearance-remove-avatar" type="button">移除头像</button><button id="appearance-clear" type="button">恢复默认外观</button></div>
            </details>
            <div class="c1-row"><div class="c1-row-copy"><label for="thinking-level">推理级别</label></div><div class="c1-row-control assistant-control"><select id="thinking-level"></select></div></div>
            <div class="c1-row"><div class="c1-row-copy"><label for="browser-profile">默认浏览器</label></div><div class="c1-row-control assistant-control"><select id="browser-profile"></select></div></div>
            <div class="c1-row"><div class="c1-row-copy"><label for="memoryScope">记忆范围</label></div><div class="c1-row-control assistant-control"><select id="memoryScope"><option value="shared">共享项目记忆</option><option value="isolated">此助手的私有记忆</option></select></div></div>
            <div class="c1-row"><div class="c1-row-copy"><label for="tools">允许的工具</label><small id="tools-hint">每行一个</small></div><div class="c1-row-control assistant-control"><textarea id="tools" spellcheck="false" aria-describedby="tools-hint"></textarea></div></div>
            <div class="c1-row"><div class="c1-row-copy"><label for="skill-mode">Skills</label></div><div class="c1-row-control assistant-control"><select id="skill-mode"><option value="project">项目默认</option><option value="assigned">选择固定版本</option></select></div></div>
            <div id="skill-selection" class="c1-row" hidden><div class="c1-row-copy"><label for="skills">固定的 Skills</label><small id="skills-hint">可多选</small></div><div class="c1-row-control assistant-control"><select id="skills" multiple size="5" aria-describedby="skills-hint"></select></div></div>
            <details id="launch" hidden>
              <summary>从终端启动</summary>
              <div class="launch-body"><label id="command-label" for="command">在 Kada 目录运行</label>
                <div class="launch-command"><input id="command" readonly><button id="copy" type="button">复制命令</button></div></div>
            </details>
          </details>
          ${actions}
        </fieldset>
      </form>
    </div>
  </section>
  <p id="status" role="status" aria-live="polite"></p>
</main>
<script nonce="__ASSISTANTS_NONCE__">
${assistantAppearanceUi}
${workspaceConversationScript}
${workspaceSettingsScript}
${workspaceFeedbackScript}
${providerBrandIconScript}
const field = id => document.getElementById(id);
const roles = field('roles'), models = field('model'), status = field('status');
const shared = ${shared};
const sharedProject = new URLSearchParams(location.search).get('project');
const key = shared ? 'kada-device-token' : 'kada-project-assistants-session';
const requestRoot = shared ? '/remote/api/assistant-projects/' + encodeURIComponent(sharedProject ?? '') : '/project-assistants';
let token, current, catalog = [], skillCatalog = [], browserProfiles = [], defaultModel, pending, workspaceArgument, currentAvatar = null, busy = false;
const modelSearch = workspaceSelectSearch(models, field('model-search'), field('model-search-status'));
const unsaved = workspaceUnsaved(() => ({ fields: [...field('editor').querySelectorAll('input,select,textarea')]
  .filter(control => !['model-search','command','appearance-file'].includes(control.id))
  .map(control => [control.id, control.type === 'checkbox' ? control.checked : control.multiple ? [...control.selectedOptions].map(option => option.value) : control.value]), avatar: currentAvatar }));
const leave = () => { if (busy || !unsaved.allow()) return false; unsaved.discard(); return true; };
document.querySelectorAll('.product-rail a[href], .settings-nav-sidebar a[href]').forEach(link => {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
});
document.addEventListener('click', event => { const link = event.target.closest('a[href]'); if (link && !link.closest('.product-rail, .settings-nav-sidebar') && !leave()) event.preventDefault(); });
if (!shared) {
  field('forward').addEventListener('click', () => { if (leave()) history.forward(); });
  field('toggle-assistant-list').addEventListener('click', event => {
    const collapsed = document.querySelector('.assistant-window').classList.toggle('assistant-list-hidden');
    event.currentTarget.setAttribute('aria-expanded', String(!collapsed));
  });
  const searchButton = field('search-roles'), searchBox = field('role-search-box'), searchInput = field('role-search');
  function closeSearch() {
    searchBox.hidden = true;
    searchButton.setAttribute('aria-expanded', 'false');
    searchInput.value = '';
    filterRoles();
    searchButton.focus();
  }
  searchButton.addEventListener('click', () => {
    searchBox.hidden = !searchBox.hidden;
    searchButton.setAttribute('aria-expanded', String(!searchBox.hidden));
    if (searchBox.hidden) closeSearch();
    else searchInput.focus();
  });
  searchInput.addEventListener('input', filterRoles);
  searchInput.addEventListener('keydown', event => { if (event.key === 'Escape') closeSearch(); });
  field('advanced-settings').addEventListener('click', () => {
    const advanced = field('editor').querySelector('.advanced');
    advanced.open = !advanced.open;
    if (advanced.open) {
      advanced.scrollIntoView({ block: 'nearest' });
      advanced.querySelector('summary').focus();
    }
  });
}
function filterRoles() {
  const query = field('role-search').value.trim().toLocaleLowerCase();
  const choices = field('role-choices').querySelectorAll('button');
  let matches = 0;
  for (const choice of choices) {
    choice.hidden = !choice.textContent.toLocaleLowerCase().includes(query);
    if (!choice.hidden) matches++;
  }
  field('role-search-empty').hidden = !query || matches > 0;
}
function option(select, value, label) {
  const item = document.createElement('option');
  item.value = value;
  item.textContent = label;
  select.append(item);
}
function report(text, error = false) {
  status.textContent = text;
  status.classList.toggle('error', error);
}
async function request(path, method = 'GET', body) {
  const response = await fetch(requestRoot + '/' + path, {
    method, headers: { ...(token ? { Authorization:'Bearer ' + token } : {}), ...(body ? { 'Content-Type':'application/json' } : {}) },
    ...(body ? { body:JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (response.status === 401 && sessionStorage.getItem(key) === token) sessionStorage.removeItem(key);
  if (shared && [401, 403, 404].includes(response.status)) {
    field('settings').hidden = field('refresh').hidden = true;
  }
  if (!response.ok) throw new Error(result.error);
  return result;
}
async function perform(work, progress = '正在读取…', control) {
  if (busy) return;
  busy = true;
  const sourceControls = () => [roles, field('refresh'), field('fields'), field('copy'), field('new-role'), field('assistant-empty-new'), ...field('role-choices').querySelectorAll('button')];
  sourceControls().forEach(element => { element.disabled = true; });
  report(progress);
  if (control) workspaceButtonBusy(control, true, progress);
  try { await work(); }
  catch (error) { report(error.message, true); }
  finally {
    busy = false;
    if (control) workspaceButtonBusy(control, false);
    sourceControls().forEach(element => { element.disabled = false; });
    if (status.textContent === progress) report('');
  }
}
function render(role, empty = false) {
  current = role;
  if (!shared) {
    const launch = field('chat-with-assistant');
    field('advanced-settings').disabled = empty;
    launch.hidden = !role || role.archived;
    if (role) launch.href = '/workbench?assistant=' + encodeURIComponent(role.id + '@' + role.revision);
  }
  pending = undefined;
  const editingBlocked = shared && role?.editingBlocked === true;
  field('assistant-empty').hidden = !empty;
  field('role-picker').hidden = empty;
  field('editor').hidden = editingBlocked || empty;
  field('blocked-settings').hidden = !editingBlocked;
  roles.value = role?.id ?? '';
  for (const choice of field('role-choices').querySelectorAll('button')) {
    if (choice.value === roles.value) choice.setAttribute('aria-current', 'true');
    else choice.removeAttribute('aria-current');
  }
  for (const id of ['name','description','instructions']) field(id).value = role?.[id] ?? '';
  field('tools').value = role?.tools.join('\n') ?? '';
  field('memoryScope').value = role?.memoryScope ?? 'shared';
  const color=field('appearance-color');color.replaceChildren();option(color,'','使用默认外观');for(const name of Object.keys(appearanceColors))option(color,name,name);
  color.value=role?.appearance?.color??'';field('appearance-expression').value=role?.appearance?.mascotExpression??'';field('appearance-body').value=role?.appearance?.mascotBody??'';
  currentAvatar=role?.appearance?.avatar?structuredClone(role.appearance.avatar):null;field('appearance-crop').value=currentAvatar?.crop??'circle';field('appearance-file').value='';renderAppearance();
  const browser = field('browser-profile');
  browser.replaceChildren();
  option(browser, '', '使用默认浏览器');
  for (const profile of browserProfiles) option(browser, profile.name, profile.name + (profile.connected ? '' : '（未连接）'));
  if (role?.browserProfile && !browserProfiles.some(profile => profile.name === role.browserProfile)) {
    option(browser, role.browserProfile, role.browserProfile + '（暂不可用）');
  }
  browser.value = role?.browserProfile ?? '';
  field('skill-mode').value = role?.skills === undefined ? 'project' : 'assigned';
  field('skill-selection').hidden = field('skill-mode').value !== 'assigned';
  const selectedSkills = new Set((role?.skills ?? []).map(skill => skill.name + '@' + skill.version));
  const availableSkills = skillCatalog.filter(skill => skill.enabled && !skill.issue)
    .flatMap(skill => skill.versions.map(version => ({ name: skill.name, version })));
  for (const skill of role?.skills ?? []) {
    if (!availableSkills.some(item => item.name === skill.name && item.version === skill.version)) availableSkills.push({ ...skill, unavailable: true });
  }
  field('skills').replaceChildren();
  for (const skill of availableSkills) {
    const value = skill.name + '@' + skill.version;
    option(field('skills'), value, skill.name + ' · ' + skill.version.slice(0, 12) + (skill.unavailable ? '（暂不可用）' : ''));
    field('skills').lastElementChild.selected = selectedSkills.has(value);
  }
  field('archive').hidden = !role;
  field('archived').checked = role?.archived ?? false;
  field('launch').hidden = shared || !role || role.archived;
  field('command').value = role ? 'npm run harness -- chat --assistant ' + role.id + '@' + role.revision + ' --workspace ' + workspaceArgument : '';
  const selected = role?.model ? JSON.stringify(role.model) : '';
  models.replaceChildren();
  option(models, '', '使用项目默认模型');
  for (const { provider, modelId, name } of catalog) option(models, JSON.stringify({ provider, modelId }), name + ' · ' + provider);
  if (selected && !Array.from(models.options).some(item => item.value === selected)) option(models, selected, role.model.modelId + ' · 当前目录不可用');
  models.value = selected;
  modelSearch.sync();
  renderThinking(role?.thinkingLevel ?? '');
  unsaved.reset();
}
function renderThinking(selected = field('thinking-level').value) {
  const model = models.value ? JSON.parse(models.value) : defaultModel;
  const brand = field('assistant-model-brand');
  brand.replaceChildren(...(model?.provider ? [providerBrandIcon(model.provider)] : []));
  brand.hidden = !model?.provider;
  const levels = catalog.find(item => item.provider === model?.provider && item.modelId === model?.modelId)?.thinkingLevels ?? [];
  const select = field('thinking-level');
  select.replaceChildren();
  option(select, '', '使用 Pi 默认');
  for (const level of levels) option(select, level, level);
  if (selected && !levels.includes(selected)) option(select, selected, selected + '（当前模型不支持）');
  select.value = selected;
}
models.addEventListener('change', () => renderThinking());
function readAppearance(){const color=field('appearance-color').value;if(!color)return null;const expression=field('appearance-expression').value.trim(),body=field('appearance-body').value.trim();return{color,...(expression?{mascotExpression:expression}:{}),...(body?{mascotBody:body}:{}),...(currentAvatar?{avatar:{...currentAvatar,crop:field('appearance-crop').value}}:{})};}
function renderAppearance() {
  const box = field('appearance-preview'), appearance = readAppearance(), name = field('name').value || '助手';
  box.replaceChildren();
  appearancePreview(box, appearance && { ...appearance, avatar: null }, name);
  const avatar = appearance?.avatar;
  if (!avatar || !['image/png', 'image/jpeg', 'image/webp'].includes(avatar.mime) || typeof avatar.data !== 'string' || avatar.data.length > 87384 || !/^[A-Za-z0-9+/]+={0,2}$/.test(avatar.data)) return;
  const badge = box.querySelector('.assistant-avatar');
  void drawAvatar(badge, avatar, name);
}
async function drawAvatar(badge, avatar, name) {
  let bitmap;
  try {
    const bytes = Uint8Array.from(atob(avatar.data), char => char.charCodeAt(0));
    bitmap = await createImageBitmap(new Blob([bytes], { type: avatar.mime }));
  } catch {
    return;
  }
  try {
    if (!badge.isConnected) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.width = canvas.height = 112;
    canvas.style.borderRadius = avatar.crop === 'circle' ? '50%' : avatar.crop === 'rounded' ? '12px' : '0';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', name + '的头像');
    const size = Math.min(bitmap.width, bitmap.height);
    context.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, canvas.width, canvas.height);
    badge.replaceChildren(canvas);
  } finally {
    bitmap.close();
  }
}
for(const id of ['appearance-color','appearance-expression','appearance-body','appearance-crop','name'])field(id).addEventListener('input',renderAppearance);
field('appearance-remove-avatar').addEventListener('click',()=>{currentAvatar=null;field('appearance-file').value='';renderAppearance();});
field('appearance-clear').addEventListener('click',()=>{field('appearance-color').value='';field('appearance-expression').value='';field('appearance-body').value='';currentAvatar=null;field('appearance-file').value='';renderAppearance();});
field('appearance-file').addEventListener('change',()=>void perform(async()=>{
  const file=field('appearance-file').files?.[0];if(!file)return;
  if(file.size>65536||!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('请选择最多 64 KiB 的 PNG、JPEG 或 WebP 原图片。');
  const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(const value of bytes)binary+=String.fromCharCode(value);currentAvatar={mime:file.type,data:btoa(binary),crop:field('appearance-crop').value};
  if(!field('appearance-color').value)field('appearance-color').value='green';renderAppearance();
}));
async function refresh(preferred, saved) {
  const state = await request('state');
  const chosen = preferred ?? state.roles[0]?.id ?? '';
  const role = chosen ? saved ?? await request('roles/' + encodeURIComponent(chosen)) : undefined;
  if (shared) {
    field('project').textContent = state.project.split(/[\\/]/).filter(Boolean).at(-1) || state.project;
    field('project').title = state.project;
  }
  workspaceArgument = "'" + state.project.replaceAll("'", state.windows ? "''" : "'\\''") + "'";
  field('command-label').textContent = state.windows ? '在 Kada 目录的 PowerShell 中运行' : '在 Kada 目录运行';
  catalog = state.models;
  defaultModel = state.defaultModel;
  skillCatalog = state.skills;
  browserProfiles = state.browserProfiles;
  roles.replaceChildren();
  option(roles, '', '新建助手');
  const list = field('role-choices');
  list.replaceChildren();
  for (const row of state.roles) {
    const label = row.name + (row.archived ? '（已归档）' : '');
    option(roles, row.id, label);
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.value = row.id;
    const text = document.createElement('span');
    text.className = 'assistant-choice-label';
    text.textContent = label;
    choice.append(field('assistant-avatar').content.cloneNode(true), text);
    choice.addEventListener('click', () => selectRole(row.id));
    list.append(choice);
  }
  filterRoles();
  render(role, preferred === undefined && !state.roles.length);
  field('settings').hidden = field('refresh').hidden = false;
}
async function selectRole(selected) {
  if (busy) return false;
  if (!unsaved.allow()) { roles.value = current?.id ?? ''; return false; }
  let applied = false;
  await perform(async () => {
    try { render(selected ? await request('roles/' + encodeURIComponent(selected)) : undefined); applied = true; }
    catch (error) { roles.value = current?.id ?? ''; throw error; }
  });
  return applied;
}
roles.addEventListener('change', () => void selectRole(roles.value));
for (const id of ['new-role', 'assistant-empty-new']) {
  field(id).addEventListener('click', async () => { if (await selectRole('')) field('name').focus(); });
}
field('refresh').addEventListener('click', () => { if (busy || !unsaved.allow()) return; void perform(async () => {
  await refresh(field('assistant-empty').hidden ? roles.value : undefined);
  report('已读取项目助手。');
}, '正在读取…'); });
field('skill-mode').addEventListener('change', () => {
  field('skill-selection').hidden = field('skill-mode').value !== 'assigned';
});
field('editor').addEventListener('submit', event => {
  event.preventDefault();
  void perform(async () => {
    const path = current ? 'roles/' + encodeURIComponent(current.id) : 'roles';
    const method = current ? 'PATCH' : 'POST';
    const model = models.value ? JSON.parse(models.value) : null;
    const memoryScope = field('memoryScope').value;
    const browserProfile = field('browser-profile').value || null;
    const thinkingLevel = field('thinking-level').value || null;
    const skills = field('skill-mode').value === 'project' ? null : Array.from(field('skills').selectedOptions).map(option => {
      const [name, version] = option.value.split('@');
      return { name, version };
    });
    const appearance = readAppearance();
    const body = {
      name:field('name').value, description:field('description').value, instructions:field('instructions').value,
      tools:field('tools').value.split(/\r?\n/).map(name => name.trim()).filter(Boolean),
      ...(!current || JSON.stringify(model) !== JSON.stringify(current.model) ? { model } : {}),
      ...(memoryScope !== (current?.memoryScope ?? 'shared') ? { memoryScope } : {}),
      ...(browserProfile !== (current?.browserProfile ?? null) ? { browserProfile } : {}),
      ...(thinkingLevel !== (current?.thinkingLevel ?? null) ? { thinkingLevel } : {}),
      ...(JSON.stringify(skills) !== JSON.stringify(current?.skills ?? null) ? { skills } : {}),
      ...(JSON.stringify(appearance)!==JSON.stringify(current?.appearance??null)?{appearance}:{}),
      ...(current ? { revision:current.revision, archived:field('archived').checked } : {}),
    };
    const signature = JSON.stringify([path, body]);
    if (pending?.signature !== signature) pending = { signature, id:crypto.randomUUID() };
    const saved = await request(path, method, { ...body, requestId:pending.id });
    await refresh(saved.id, shared ? undefined : saved);
    report('助手设置已保存。');
  }, '正在保存…', field('save'));
});
field('copy').addEventListener('click', () => void perform(async () => {
  await navigator.clipboard.writeText(field('command').value);
  report('已复制命令。');
}));
async function open() {
  if (shared) {
    if (!sharedProject || !/^[a-f0-9]{64}$/.test(sharedProject)) throw new Error('请从手机入口选择已授权项目。');
    token = sessionStorage.getItem(key);
    if (!token) throw new Error('请先返回手机入口配对设备。');
    await refresh();
    return;
  }
  const ticket = location.hash.slice(1);
  if (ticket) {
    history.replaceState(null, '', location.pathname);
    token = (await request('session', 'POST', { ticket })).token;
    sessionStorage.setItem(key, token);
  } else token = sessionStorage.getItem(key);
  if (!token) throw new Error('请从 Kada 的 assistants browser 命令打开项目设置。');
  await refresh();
  void showWorkspaceConversations({}, leave).catch(() => {});
}
open().catch(error => report(error.message, true));
</script>
</body>
</html>`;
}

export const projectAssistantsPage = assistantsPage(false);
export const sharedProjectAssistantsPage = assistantsPage(true);
