// UI patterns adapted from suparagent f2ae9d0 (Apache-2.0), frontend/components/chat/AgentsPanel.tsx
// and agents/AgentEditorFooter.tsx (search, archive filter, tabs, dirty save bar), and OpenMausBot
// 3aec210 (Apache-2.0), src/components/BotProfileAvatarCard.tsx and SettingsPrimitives.tsx
// (avatar controls and grouped rows). Adapted to Kada's HTML forms, theme and existing APIs.
import { kadaWebTheme } from './web-theme.js';
import { assistantAppearanceUi, assistantAppearanceCss } from './assistant-appearance-ui.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceIcon, workspaceIcons, workspaceShellStyle } from './workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { providerBrandIcons, providerBrandIconScript, providerBrandStyle } from './provider-brand-icons.js';
import { masterDetailSurface, settingsEmptyCard, settingsPageHeader } from './settings-components.js';

function assistantsPage(shared: boolean) {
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
    .settings-shell .settings-window.assistant-window, .assistant-window { background: var(--inspector-bg); }
    .assistant-window .settings-subtitle { margin-top: var(--settings-space-1); }
    .assistant-window .settings-page-head .actions { align-items: center; }
    #settings { display: flex; flex-direction: column; min-width: 0; border: 0; background: transparent; }
    .settings-content #settings:has(> [data-empty="true"]) { flex: 0 0 auto; }
    .settings-content .settings-split > .assistant-detail-pane { padding: 0; }
    #role-choices { display:flex;flex-direction:column;flex:1;min-height:0;gap:0;padding:0;overflow-y:auto; }
    #role-choices button { display:flex;align-items:center;gap:10px;flex:none;margin:0;padding:11px 16px;
      border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;text-align:start; }
    #role-choices button:hover:not([aria-current]) { background: var(--hover); }
    #role-choices button[aria-current] { background: var(--brand-soft); }
    #role-choices button[aria-current] .assistant-choice-label { color: var(--brand-ink); font-weight: 600; }
    .assistant-choice-copy, .assistant-identity-copy { flex: 1; min-width: 0; }
    .assistant-choice-top, .assistant-identity-name { display: flex; align-items: center; gap: var(--settings-space-1); min-width: 0; }
    .assistant-choice-label, .assistant-choice-meta { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .assistant-choice-label { font-weight: 550; font-size: var(--settings-font-control);line-height:var(--line-control); }
    .assistant-choice-meta { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 400; }
    .assistant-badge { display: inline-flex; align-items: center; flex: none; padding: 0 var(--settings-space-1); border: 1px solid var(--line);
      border-radius: var(--settings-radius-pill); color: var(--muted); background: var(--panel); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 500; white-space: nowrap; }
    .assistant-avatar-box { display: inline-grid; place-items: center; width: 30px; height: 30px; flex: none; }
    .assistant-avatar-box :is(.assistant-avatar,.kada-brand-mark,canvas) { display: grid; place-items: center; width: 100%; height: 100%; }
    .assistant-avatar-box .assistant-avatar { font-size: var(--settings-font-control);line-height:var(--line-control); border-radius: var(--settings-radius-control); }
    #identity-avatar { width: 38px; height: 38px; }
    #identity-avatar .assistant-avatar { font-size: var(--settings-font-section);line-height:var(--line-section); }
    #archive-filter { display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-2); padding: var(--settings-space-2) var(--settings-space-1) 0;
      border-top: 1px solid var(--line); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
    #assistant-details { display:flex;flex-direction:column;width:100%;max-width:720px;min-width:0;min-height:0;padding:32px 44px; }
    #editor, #fields { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; margin: 0; padding: 0; border: 0; background: transparent; }
    .assistant-identity { display:flex;align-items:center;gap:var(--settings-space-3);padding:0 0 20px;border-bottom:1px solid var(--line); }
    .assistant-identity-name h3 { margin: 0; font-size: var(--settings-font-section);line-height:var(--line-section); font-weight: 650; overflow-wrap: anywhere; }
    #identity-meta { margin: var(--settings-space-1) 0 0; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); overflow-wrap: anywhere; }
    #chat-with-assistant { display: inline-flex; align-items: center; flex: none; min-height: 32px; padding: var(--settings-space-1) var(--settings-space-2);
      border: 1px solid var(--control-line); border-radius: var(--settings-radius-control); background: var(--surface); color: var(--ink); text-decoration: none; font-size: var(--settings-font-caption);line-height:var(--line-caption); }
    #chat-with-assistant:hover { background: var(--hover); }
    .assistant-tabs { display:flex;gap:20px;padding:0;border-bottom:1px solid var(--line);overflow-x:auto;overflow-y:hidden;scrollbar-width:none; }
    .assistant-tabs::-webkit-scrollbar { display: none; }
    .assistant-tabs button { flex:none;padding:11px 0;min-height:var(--settings-control-height);border:0;
      border-bottom: 2px solid transparent; border-radius: 0; background: transparent; color: var(--muted); white-space: nowrap; }
    .assistant-tabs button[aria-selected="true"] { border-bottom-color: var(--brand); color: var(--ink); font-weight: 600; }
    .assistant-tab-panel { flex:1;display:flex;flex-direction:column;gap:18px;min-width:0;padding:24px 0; }
    .assistant-field { display: flex; flex-direction: column; gap: var(--settings-space-1); min-width: 0; }
    .assistant-field label { color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption);font-weight:600; }
    .assistant-field small, .assistant-hint { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
    #fields :is(input:not([type=checkbox],[type=file]),select,textarea) { width: 100%; min-width: 0; }
    #fields textarea { resize: vertical; }
    #instructions { min-height: 160px; }
    #tools { min-height: 74px; }
    #fields :is(#command,#tools) { font-family:var(--mono-font); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
    .assistant-group-title { margin: 0 0 var(--settings-space-1) var(--settings-space-1); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 600; color: var(--muted); }
    .assistant-tab-panel .c1-surface { border: 0; border-radius: 0; background: transparent; box-shadow: none; }
    .assistant-tab-panel .assistant-control { width: min(55%, 340px); min-width: 0; }
    .assistant-row-stack { flex-direction: column; align-items: stretch; gap: var(--settings-space-2); }
    .workspace-model-options { display: grid; gap: var(--settings-space-1); }
    .assistant-model-choice { min-width: 0; }
    .assistant-model-choice select { flex: 1; }
    .avatar-card-head { display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-2);
      padding: var(--settings-space-2) 0; border-bottom: 1px solid var(--line); background: transparent; }
    .avatar-card-body { display: flex; flex-direction: column; gap: var(--settings-space-3); padding: var(--settings-space-3) 0; }
    .avatar-preview-row { display: flex; align-items: center; gap: var(--settings-space-3); }
    #appearance-preview .assistant-look { margin: 0; }
    #appearance-preview .assistant-look > span:not(.assistant-avatar) { display: none; }
    #appearance-preview :is(.assistant-avatar,.kada-brand-mark,canvas) { width: 68px; height: 68px; }
    #appearance-preview .assistant-avatar { font-size:var(--font-display);line-height:var(--line-display); overflow: hidden; }
    #appearance-preview canvas { display: block; }
    .avatar-upload-actions { display: flex; flex-wrap: wrap; gap: var(--settings-space-2); margin-bottom: var(--settings-space-1); }
    .appearance-segments { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); overflow: hidden;
      border: 1px solid var(--control-line); border-radius: var(--settings-radius-control); }
    .appearance-segments button { margin: 0; border: 0; border-radius: 0; border-right: 1px solid var(--line); color: var(--muted); }
    .appearance-segments button:last-child { border-right: 0; }
    .appearance-segments button[aria-pressed="true"] { background: var(--brand-soft); color: var(--brand-ink); font-weight: 600; }
    #appearance-swatches { display: flex; flex-wrap: wrap; gap: var(--settings-space-2); padding: var(--settings-space-1); }
    #appearance-swatches button { width: 28px; height: 28px; min-height: var(--settings-control-height); padding: 0; border: 1px solid var(--control-line); border-radius: 50%; }
    #appearance-swatches button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--brand); }
    .appearance-two-col { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: var(--settings-space-2); }
    .launch-command { display: flex; align-items: center; gap: var(--settings-space-2); }
    #copy { flex: none; }
    .assistant-editor-footer { display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-2);
      position:sticky;bottom:0;padding:var(--settings-space-3) 0;border-top:1px solid var(--line);background:var(--surface); }
    .assistant-editor-footer:not(:has(button:not([hidden]))) { display: none; }
    .assistant-window #status:not(:empty) { margin: 0; padding: 0; border: 0; background: transparent; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); overflow-wrap: anywhere; }
    .assistant-window #status.dirty { color: var(--amber-ink); font-weight: 550; }
    .assistant-window #status.error { color: var(--error); }
    #save { margin-inline-start: auto; min-width: 82px; }
    #role-picker { display: none; padding: var(--settings-space-3) var(--settings-space-4) 0; }
    #role-picker select { width: 100%; }
    #blocked-settings { margin: var(--settings-space-4) var(--settings-space-4); color: var(--muted); }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
    @media (min-width: 681px) {
      .settings-shell .assistant-window { overflow: hidden; }
      .settings-shell .assistant-window .settings-content { display: flex; flex-direction: column; flex: 1; min-height: 0; }
      .settings-shell #settings { min-height: 0; }
      .settings-shell .assistant-tab-panel { overflow-y: auto; min-height: 0; }
    }
    @media (max-width: 900px) {
      .assistant-tab-panel .c1-row:has(.assistant-control) { flex-direction: column; align-items: stretch; }
      .assistant-tab-panel .assistant-control { width: 100%; }
    }
    @media (max-width: 680px) {
      #settings {   overflow: clip; }
      #assistant-details { padding:var(--settings-space-4); }
      .assistant-identity { flex-wrap: wrap; }
      .assistant-tabs button { min-height:var(--settings-control-height); }
      .assistant-tab-panel { padding:var(--settings-space-3) 0; }
      .assistant-editor-footer { padding:var(--settings-space-2) 0 max(var(--settings-space-2),env(safe-area-inset-bottom)); }
      #fields :is(input:not([type=checkbox],[type=file]),select,textarea,button), #save, #chat-with-assistant { min-height: 44px; }
      #fields :is(#command,#tools,input:not([type=checkbox],[type=file]),select,textarea) { font-size:var(--font-section);line-height:var(--line-section); }
      #appearance-swatches button { min-height: var(--settings-control-height); width: 44px; height: 44px; }
      .appearance-two-col { grid-template-columns: 1fr; }
      .launch-command { flex-wrap: wrap; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui${shared ? '' : ' settings-shell'}">
${kadaBrandSymbol}
${workspaceIcons}
${providerBrandIcons}
${shared ? '' : settingsProductRailMarkup({ panel: 'assistants', includeBaseIcons: false, includeBrandSymbol: false, active: 'assistants' })}
<template id="assistant-avatar">${kadaBrandMark}</template>
<main class="kada-window settings-window assistant-window">
  <header class="kada-titlebar">
    ${shared ? '<a id="portal" href="/remote/">返回手机入口</a><h1>项目助手</h1>' :
      '<button id="settings-nav-toggle" type="button" aria-label="设置目录" hidden>目录</button><a id="back" class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>我的助手</h1>'}
    <p id="project"></p>
  </header>
  <div class="settings-content">
    ${settingsPageHeader({ title: '我的助手', subtitle: '为不同任务配置专属指令、模型与工具。', actions: `<button id="new-role" class="primary" type="button" disabled>${workspaceIcon('add')}新建助手</button>` })}
    <p id="status" role="status" aria-live="polite"></p>
    <section id="settings" hidden aria-label="助手设置">
      ${masterDetailSurface({ id: 'assistant-master-detail', empty: true, listLabel: '项目助手列表', listClassName: 'kada-source-list', detailClassName: 'assistant-detail-pane', list: String.raw`
        <div class="settings-list-tools"><label id="role-search-box" class="c1-search-bar">${workspaceIcon('search')}<span class="sr-only">搜索助手</span><input id="role-search" type="search" placeholder="搜索助手…"></label></div>
        <nav id="role-choices" aria-label="已保存的助手"></nav>
        <div id="role-search-empty" class="settings-list-empty" role="status" hidden><strong>暂无匹配的助手</strong><p>新建助手或调整搜索条件。</p></div>
        <label id="archive-filter" hidden>显示已归档<input id="show-archived" type="checkbox"></label>
      `, detail: String.raw`<div id="assistant-details">
        <div id="role-picker"><label for="roles">助手</label><select id="roles"></select></div>
        <p id="blocked-settings" role="status" hidden>此助手的配置包含本机保护值。请在本机编辑。</p>
        <form id="editor">
          <fieldset id="fields">
            <div class="assistant-identity">
              <span id="identity-avatar" class="assistant-avatar-box"></span>
              <div class="assistant-identity-copy"><div class="assistant-identity-name"><h3 id="identity-name"></h3><span id="identity-archived" class="assistant-badge settings-badge" hidden>已归档</span></div><p id="identity-meta"></p></div>
              ${shared ? '' : '<a id="chat-with-assistant" href="/workbench?view=new" hidden>用此助手聊天</a>'}
            </div>
            <nav class="assistant-tabs" role="tablist" aria-label="助手设置分栏">
              <button type="button" id="tab-basics" role="tab" aria-selected="true" aria-controls="panel-basics">基础与指令</button>
              <button type="button" id="tab-model" role="tab" aria-selected="false" aria-controls="panel-model" tabindex="-1">模型与能力</button>
              <button type="button" id="tab-appearance" role="tab" aria-selected="false" aria-controls="panel-appearance" tabindex="-1">外观</button>
              <button type="button" id="tab-manage" role="tab" aria-selected="false" aria-controls="panel-manage" tabindex="-1">启动与管理</button>
            </nav>
            <div id="panel-basics" class="assistant-tab-panel" role="tabpanel" aria-labelledby="tab-basics">
              <div class="assistant-field"><label for="name">名称</label><input id="name" required maxlength="80"></div>
              <div class="assistant-field"><label for="description">说明</label><textarea id="description" rows="${shared ? 2 : 1}" maxlength="1000" placeholder="一句话说明这个助手擅长做什么"></textarea></div>
              <div class="assistant-field"><label for="instructions">指令</label><textarea id="instructions" required maxlength="16000" placeholder="描述该助手的工作方式、输出标准与边界约束…" aria-describedby="instructions-hint"></textarea><small id="instructions-hint">每次用此助手开启新对话时都会自动注入这段指令。</small></div>
            </div>
            <div id="panel-model" class="assistant-tab-panel" role="tabpanel" aria-labelledby="tab-model" hidden>
              <section><h4 class="assistant-group-title">模型与推理</h4><div class="c1-surface">
                <div class="c1-row"><div class="c1-row-copy"><label for="model">模型</label><small>留空时沿用当前项目的默认模型。</small></div><div class="workspace-model-options assistant-control">
                  <div class="c1-search-bar">${workspaceIcon('search')}<input id="model-search" class="workspace-model-search" type="search" aria-label="搜索模型" placeholder="搜索模型或供应商" aria-describedby="model-search-status"></div>
                  <div class="c1-row-control assistant-model-choice"><span id="assistant-model-brand" hidden></span><select id="model" aria-describedby="model-search-status"></select></div>
                  <p id="model-search-status" class="workspace-model-status" role="status"></p></div></div>
                <div class="c1-row"><div class="c1-row-copy"><label for="thinking-level">推理级别</label><small>控制复杂任务时的思考深度。</small></div><div class="assistant-control"><select id="thinking-level"></select></div></div>
              </div></section>
              <section><h4 class="assistant-group-title">能力与工作范围</h4><div class="c1-surface">
                <div class="c1-row"><div class="c1-row-copy"><label for="browser-profile">默认浏览器</label><small>网页任务优先使用的登录资料。</small></div><div class="assistant-control"><select id="browser-profile"></select></div></div>
                <div class="c1-row"><div class="c1-row-copy"><label for="memoryScope">记忆范围</label><small>选择共享项目记忆或独立保存记忆。</small></div><div class="assistant-control"><select id="memoryScope"><option value="shared">共享项目记忆</option><option value="isolated">此助手的私有记忆</option></select></div></div>
                <div class="c1-row"><div class="c1-row-copy"><label for="skill-mode">Skills</label><small>沿用项目默认技能，或锁定指定版本。</small></div><div class="assistant-control"><select id="skill-mode"><option value="project">项目默认</option><option value="assigned">选择固定版本</option></select></div></div>
                <div id="skill-selection" class="c1-row" hidden><div class="c1-row-copy"><label for="skills">固定的 Skills</label><small id="skills-hint">可多选</small></div><div class="assistant-control"><select id="skills" multiple size="5" aria-describedby="skills-hint"></select></div></div>
                <div class="c1-row assistant-row-stack"><div class="c1-row-copy"><label for="tools">允许的工具</label><small id="tools-hint">每行一个工具名</small></div><textarea id="tools" spellcheck="false" aria-describedby="tools-hint"></textarea></div>
              </div></section>
            </div>
            <div id="panel-appearance" class="assistant-tab-panel" role="tabpanel" aria-labelledby="tab-appearance" hidden>
              <section class="c1-surface">
                <header class="avatar-card-head"><strong>头像与形象</strong><button id="appearance-clear" type="button">恢复默认外观</button></header>
                <div class="avatar-card-body">
                  <div class="avatar-preview-row"><div id="appearance-preview"></div><div>
                    <div class="avatar-upload-actions"><input id="appearance-file" type="file" accept="image/png,image/jpeg,image/webp" aria-describedby="appearance-file-hint" hidden><button id="appearance-upload" type="button">上传头像</button><button id="appearance-remove-avatar" type="button">移除头像</button></div>
                    <small id="appearance-file-hint" class="assistant-hint">PNG、JPEG 或 WebP，最多 64 KiB</small></div></div>
                  <div class="assistant-field"><label for="appearance-crop">头像裁剪</label><select id="appearance-crop" hidden><option value="circle">圆形</option><option value="rounded">圆角</option><option value="square">方形</option></select>
                    <div class="appearance-segments" role="group" aria-label="头像裁剪"><button type="button" data-crop="circle">圆形</button><button type="button" data-crop="rounded">圆角</button><button type="button" data-crop="square">方形</button></div></div>
                  <div class="assistant-field"><label for="appearance-color">主题色</label><select id="appearance-color" hidden><option value="">默认外观</option></select><div id="appearance-swatches" role="group" aria-label="主题色"></div></div>
                  <div class="appearance-two-col"><div class="assistant-field"><label for="appearance-expression">形象表情</label><input id="appearance-expression" maxlength="80" placeholder="默认"></div><div class="assistant-field"><label for="appearance-body">形象身体</label><input id="appearance-body" maxlength="40" placeholder="默认"></div></div>
                </div>
              </section>
            </div>
            <div id="panel-manage" class="assistant-tab-panel" role="tabpanel" aria-labelledby="tab-manage" hidden>
              <section id="launch" hidden><h4 class="assistant-group-title">终端启动</h4><div class="c1-surface"><div class="c1-row assistant-row-stack">
                <div class="c1-row-copy"><label id="command-label" for="command">在 Kada 目录运行</label><small>直接从终端以当前助手身份启动交互会话。</small></div>
                <div class="launch-command"><input id="command" readonly><button id="copy" type="button">复制命令</button></div>
              </div></div></section>
              <section id="archive" hidden><h4 class="assistant-group-title">归档状态</h4><div class="c1-surface"><div class="c1-row">
                <div class="c1-row-copy"><label for="archived">归档此助手</label><small>归档后不会出现在新对话选择中，历史对话与记录仍会保留。</small></div><input id="archived" type="checkbox">
              </div></div></section>
            </div>
          </fieldset>
        </form>
        <footer id="editor-footer" class="assistant-editor-footer"><button id="save" class="primary" type="submit" form="editor" hidden disabled>保存</button></footer>
      </div>`, emptyState: settingsEmptyCard({ id: 'assistant-empty', icon: kadaBrandMark, title: '还没有助手', description: '创建一位助手，设置它的工作方式。', actions: '<button id="assistant-empty-new" type="button">新建助手</button>' }) })}
    </section>
  </div>
</main>
<script nonce="__ASSISTANTS_NONCE__">
${assistantAppearanceUi}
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
const colorSelect = field('appearance-color');
for (const [value, color] of [['', 'var(--panel)'], ...Object.entries(appearanceColors)]) {
  if (value) option(colorSelect, value, value);
  const swatch = document.createElement('button');
  swatch.type = 'button';
  swatch.dataset.color = value;
  swatch.style.backgroundColor = color;
  swatch.title = value || '使用默认外观';
  swatch.setAttribute('aria-label', swatch.title);
  if (!value) swatch.textContent = '↺';
  field('appearance-swatches').append(swatch);
}
for (const [selector, id, key] of [['[data-crop]', 'appearance-crop', 'crop'], ['[data-color]', 'appearance-color', 'color']]) {
  for (const button of field('fields').querySelectorAll(selector)) {
    button.addEventListener('click', () => {
      field(id).value = button.dataset[key];
      field(id).dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
}
const unsaved = workspaceUnsaved(() => ({ fields: [...field('editor').querySelectorAll('input,select,textarea')]
  .filter(control => !['model-search','command','appearance-file'].includes(control.id))
  .map(control => [control.id, control.type === 'checkbox' ? control.checked : control.multiple ? [...control.selectedOptions].map(option => option.value) : control.value]), avatar: currentAvatar }));
const leave = () => { if (busy || !unsaved.allow()) return false; unsaved.discard(); return true; };
document.querySelectorAll('.product-rail a[href], .settings-nav-sidebar a[href]').forEach(link => {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
});
document.addEventListener('click', event => { const link = event.target.closest('a[href]'); if (link && !link.closest('.product-rail, .settings-nav-sidebar') && !leave()) event.preventDefault(); });
const tabs = [...field('editor').querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  for (const button of tabs) {
    const active = button === tab;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    field(button.getAttribute('aria-controls')).hidden = !active;
  }
}
for (const tab of tabs) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const index = tabs.indexOf(tab);
    const next = event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length :
      event.key === 'ArrowRight' ? (index + 1) % tabs.length :
      event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
}
field('editor').addEventListener('invalid', event => {
  const panel = event.target.closest('[role="tabpanel"]');
  if (panel?.hidden) selectTab(field(panel.getAttribute('aria-labelledby')));
}, true);
field('role-search').addEventListener('input', filterRoles);
field('show-archived').addEventListener('change', filterRoles);
function filterRoles() {
  const query = field('role-search').value.trim().toLocaleLowerCase();
  const choices = field('role-choices').querySelectorAll('button');
  const showArchived = field('show-archived').checked;
  field('archive-filter').hidden = !showArchived && ![...choices].some(choice => choice.dataset.archived === 'true');
  let matches = 0;
  for (const choice of choices) {
    choice.hidden = (!showArchived && choice.dataset.archived === 'true') ||
      !choice.dataset.search.toLocaleLowerCase().includes(query);
    if (!choice.hidden) matches++;
  }
  field('role-search-empty').hidden = matches > 0;
}
function option(select, value, label) {
  const item = document.createElement('option');
  item.value = value;
  item.textContent = label;
  select.append(item);
}
function report(text, error = false) {
  const editing = !field('settings').hidden && !field('editor').hidden;
  const dirty = editing && unsaved.dirty();
  status.textContent = text || (dirty ? '有未保存修改' : editing && current ? '所有更改已保存' : '');
  status.classList.toggle('dirty', !text && dirty);
  status.classList.toggle('error', error);
  field('save').disabled = busy || !dirty;
}
function edited() { if (!busy) report(''); }
field('editor').addEventListener('input', edited);
field('editor').addEventListener('change', edited);
async function request(path, method = 'GET', body) {
  const response = await fetch(requestRoot + '/' + path, {
    method, headers: { ...(token ? { Authorization:'Bearer ' + token } : {}), ...(body ? { 'Content-Type':'application/json' } : {}) },
    ...(body ? { body:JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (response.status === 401 && sessionStorage.getItem(key) === token) sessionStorage.removeItem(key);
  if (shared && [401, 403, 404].includes(response.status)) {
    field('settings').hidden = true;
    field('new-role').disabled = true;
    field('settings').before(status);
  }
  if (!response.ok) throw new Error(result.error);
  return result;
}
async function perform(work, progress = '正在读取…', control) {
  if (busy) return;
  busy = true;
  const sourceControls = () => [roles, field('fields'), field('copy'), field('new-role'), field('assistant-empty-new'), ...field('role-choices').querySelectorAll('button')];
  sourceControls().forEach(element => { element.disabled = true; });
  report(progress);
  if (control) workspaceButtonBusy(control, true, progress);
  try { await work(); }
  catch (error) { report(error.message, true); }
  finally {
    busy = false;
    if (control) workspaceButtonBusy(control, false);
    sourceControls().forEach(element => { element.disabled = false; });
    if (field('settings').hidden) field('new-role').disabled = true;
    if (status.textContent === progress) report('');
    else field('save').disabled = field('settings').hidden || field('editor').hidden || !unsaved.dirty();
  }
}
function render(role, empty = false) {
  current = role;
  field('assistant-master-detail').dataset.empty = String(empty);
  if (empty) field('settings').before(status);
  else field('editor-footer').prepend(status);
  if (!shared) {
    const launch = field('chat-with-assistant');
    launch.hidden = !role || role.archived;
    if (role) launch.href = '/workbench?assistant=' + encodeURIComponent(role.id + '@' + role.revision);
  }
  pending = undefined;
  const editingBlocked = shared && role?.editingBlocked === true;
  field('assistant-empty').hidden = !empty;
  field('role-picker').hidden = empty;
  field('editor').hidden = editingBlocked || empty;
  field('save').hidden = editingBlocked || empty;
  field('blocked-settings').hidden = !editingBlocked;
  roles.value = role?.id ?? '';
  for (const choice of field('role-choices').querySelectorAll('button')) {
    if (choice.value === roles.value) choice.setAttribute('aria-current', 'true');
    else choice.removeAttribute('aria-current');
  }
  for (const id of ['name','description','instructions']) field(id).value = role?.[id] ?? '';
  field('tools').value = role?.tools.join('\n') ?? '';
  field('memoryScope').value = role?.memoryScope ?? 'shared';
  const color=field('appearance-color');
  color.value=role?.appearance?.color??'';field('appearance-expression').value=role?.appearance?.mascotExpression??'';field('appearance-body').value=role?.appearance?.mascotBody??'';
  currentAvatar=role?.appearance?.avatar?structuredClone(role.appearance.avatar):null;field('appearance-crop').value=currentAvatar?.crop??'circle';field('appearance-file').value='';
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
  field('identity-archived').hidden = !role?.archived;
  renderAppearance();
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
models.addEventListener('change', () => { renderThinking(); renderIdentity(); });
field('memoryScope').addEventListener('change', renderIdentity);
function readAppearance(){const color=field('appearance-color').value;if(!color)return null;const expression=field('appearance-expression').value.trim(),body=field('appearance-body').value.trim();return{color,...(expression?{mascotExpression:expression}:{}),...(body?{mascotBody:body}:{}),...(currentAvatar?{avatar:{...currentAvatar,crop:field('appearance-crop').value}}:{})};}
function modelSummary(model) {
  if (!model) return '使用项目默认模型';
  const match = catalog.find(item => item.provider === model.provider && item.modelId === model.modelId);
  return (match?.name || model.modelId) + ' · ' + model.provider;
}
function renderAvatar(box, appearance, name) {
  box.replaceChildren();
  if (!appearance) {
    box.append(field('assistant-avatar').content.cloneNode(true));
    return;
  }
  const badge = document.createElement('span');
  badge.className = 'assistant-avatar';
  badge.style.backgroundColor = appearanceColors[appearance.color] || 'var(--muted)';
  badge.textContent = Array.from(name)[0] || '助';
  box.append(badge);
  if (appearance.avatar) void drawAvatar(badge, appearance.avatar, name);
}
function renderIdentity() {
  const name = field('name').value.trim() || '新建助手';
  field('identity-name').textContent = name;
  field('identity-meta').textContent = modelSummary(models.value ? JSON.parse(models.value) : null) +
    ' · ' + (field('memoryScope').value === 'isolated' ? '私有记忆' : '共享项目记忆');
  renderAvatar(field('identity-avatar'), readAppearance(), name);
}
function renderAppearance() {
  const box = field('appearance-preview'), appearance = readAppearance(), name = field('name').value || '助手';
  box.replaceChildren();
  appearancePreview(box, appearance && { ...appearance, avatar: null }, name);
  if (!appearance) box.replaceChildren(field('assistant-avatar').content.cloneNode(true));
  else if (appearance.avatar) void drawAvatar(box.querySelector('.assistant-avatar'), appearance.avatar, name);
  for (const button of field('fields').querySelectorAll('[data-crop]')) {
    button.setAttribute('aria-pressed', String(button.dataset.crop === field('appearance-crop').value));
  }
  for (const button of field('appearance-swatches').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.color === colorSelect.value));
  }
  renderIdentity();
}
async function drawAvatar(badge, avatar, name) {
  if (!avatar || !['image/png', 'image/jpeg', 'image/webp'].includes(avatar.mime) || typeof avatar.data !== 'string' || avatar.data.length > 87384 || !/^[A-Za-z0-9+/]+={0,2}$/.test(avatar.data)) return;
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
    badge.style.borderRadius = canvas.style.borderRadius;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', name + '的头像');
    const size = Math.min(bitmap.width, bitmap.height);
    context.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, canvas.width, canvas.height);
    badge.replaceChildren(canvas);
  } finally {
    bitmap.close();
  }
}
for (const id of ['appearance-color','appearance-expression','appearance-body','appearance-crop','name']) {
  field(id).addEventListener('input',renderAppearance);
}
for (const id of ['appearance-color','appearance-crop']) field(id).addEventListener('change',renderAppearance);
field('appearance-upload').addEventListener('click', () => field('appearance-file').click());
field('appearance-remove-avatar').addEventListener('click',()=>{currentAvatar=null;field('appearance-file').value='';renderAppearance();edited();});
field('appearance-clear').addEventListener('click',()=>{field('appearance-color').value='';field('appearance-expression').value='';field('appearance-body').value='';field('appearance-crop').value='circle';currentAvatar=null;field('appearance-file').value='';renderAppearance();edited();});
field('appearance-file').addEventListener('change',()=>void perform(async()=>{
  const file=field('appearance-file').files?.[0];if(!file)return;
  if(file.size>65536||!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('请选择最多 64 KiB 的 PNG、JPEG 或 WebP 原图片。');
  const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(const value of bytes)binary+=String.fromCharCode(value);currentAvatar={mime:file.type,data:btoa(binary),crop:field('appearance-crop').value};
  if(!field('appearance-color').value)field('appearance-color').value='green';renderAppearance();
}));
async function refresh(preferred, saved) {
  const state = await request('state');
  const chosen = preferred ?? (state.roles.find(row => !row.archived) ?? state.roles[0])?.id ?? '';
  const role = chosen ? saved ?? await request('roles/' + encodeURIComponent(chosen)) : undefined;
  field('project').textContent = state.project.split(/[\\/]/).filter(Boolean).at(-1) || state.project;
  field('project').title = state.project;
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
    choice.dataset.archived = String(row.archived);
    const avatar = document.createElement('span');
    avatar.className = 'assistant-avatar-box';
    renderAvatar(avatar, row.appearance, row.name);
    const copy = document.createElement('span');
    copy.className = 'assistant-choice-copy';
    const top = document.createElement('span');
    top.className = 'assistant-choice-top';
    const text = document.createElement('span');
    text.className = 'assistant-choice-label';
    text.textContent = row.name;
    top.append(text);
    if (row.archived) {
      const archived = document.createElement('span');
      archived.className='assistant-badge settings-badge';
      archived.textContent = '已归档';
      top.append(archived);
    }
    const model = document.createElement('span');
    model.className = 'assistant-choice-meta';
    model.textContent = modelSummary(row.model);
    choice.dataset.search = [label, row.description, model.textContent].join(' ');
    copy.append(top, model);
    choice.append(avatar, copy);
    choice.addEventListener('click', () => selectRole(row.id));
    list.append(choice);
  }
  const archived = field('show-archived');
  if (role?.archived || state.roles.length && state.roles.every(row => row.archived)) archived.checked = true;
  filterRoles();
  render(role, preferred === undefined && !state.roles.length);
  field('settings').hidden = false;
  field('new-role').disabled = false;
  if (!busy) report('');
}
async function selectRole(selected) {
  if (busy) return false;
  if (!unsaved.allow()) { roles.value = current?.id ?? ''; return false; }
  let applied = false;
  await perform(async () => {
    try {
      render(selected ? await request('roles/' + encodeURIComponent(selected)) : undefined);
      selectTab(field('tab-basics'));
      applied = true;
    }
    catch (error) { roles.value = current?.id ?? ''; throw error; }
  });
  return applied;
}
roles.addEventListener('change', () => void selectRole(roles.value));
for (const id of ['new-role', 'assistant-empty-new']) {
  field(id).addEventListener('click', async () => { if (await selectRole('')) field('name').focus(); });
}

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
}
open().catch(error => report(error.message, true));
</script>
</body>
</html>`;
}

export const projectAssistantsPage = assistantsPage(false);
export const sharedProjectAssistantsPage = assistantsPage(true);
