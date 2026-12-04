import { workflowEditorMarkup,workflowEditorScript,workflowEditorStyle } from './team-workflow-editor.js';
import { teamRoutinesMarkup,teamRoutinesScript } from './team-routines-page.js';
import { teamQuestionScript } from './team-question-page.js';
import { kadaWebTheme } from './web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceShellStyle, workspaceToolbarActions, workspacePopoverScript } from './workspace-shell.js';
import { workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

export const assistantTeamsPage=String.raw`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>项目团队 · Kada</title>
<style>
${kadaWebTheme}
${workspaceShellStyle}
${workspaceSettingsStyle}
.team-shell { --window-width: 1460px; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
.settings-shell .team-shell { min-width: 0; background: var(--inspector-bg); }
.team-toolbar { display: grid; grid-template-columns: var(--workspace-sidebar-width) minmax(0, 1fr); align-items: stretch; gap: 0; padding: 0; }
.team-brand { gap: 12px; padding: 0 28px; border-right: 1px solid var(--line); background: var(--sidebar); }
.team-brand .kada-brand-mark { width: 31px; height: 31px; }
.team-brand strong { font-size: 16px; font-weight: 650; }
.team-title { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; min-width: 0; gap: 12px; padding: 0 22px 0 28px; }
.team-title h1 { min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.team-title p { margin: 0 0 0 9px; }
.team-title-copy { display: flex; align-items: center; min-width: 0; }
.team-title-copy p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#workflow-toolbar { gap: clamp(8px, 1.35vw, 21px); }
#workflow-toolbar .team-title-copy { flex: 1; }
#workflow-toolbar .team-title-copy h1 { flex: none; }
#wf-version { padding-inline-start: 12px; border-inline-start: 1px solid var(--line); }
.wf-view-controls { flex: none; display: flex; align-items: center; gap: 2px; }
.wf-view-controls button { min-width: 34px; padding: 0 6px; }
#wf-zoom-reset { min-width: 58px; font-variant-numeric: tabular-nums; }
@media (max-width: 800px) {
  .wf-view-controls, #wf-version { display: none; }
}
#team-toolbar #workspace { display: none; }
h2 { font-size: 22px; font-weight: 650; margin: 0 0 12px; line-height: 1.3; }
h3 { font-size: 16px; font-weight: 600; margin: 0 0 8px; line-height: 1.4; }
input:not([type=checkbox]), select, textarea { width: 100%; display: block; margin: 6px 0 14px; }
textarea { min-height: 5rem; resize: vertical; }
label { font-weight: 550; }
fieldset { border: 0; padding: 0; margin: 0; min-inline-size: 0; }
.toolbar, .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.toolbar button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; }
.toolbar button .workspace-icon { width: 18px; height: 18px; }
.toolbar-divider { height: 24px; border-left: 1px solid var(--line); margin-inline: 3px; }
.actions { margin: 10px 0; }
.layout { display: grid; grid-template-columns: var(--workspace-sidebar-width) minmax(0, 1fr); min-width: 0; min-height: 0; }
.team-body { min-width: 0; min-height: 0; overflow: auto; position: relative; }
.team-list { padding: 18px 15px; overflow: auto; border-radius: 0 0 0 var(--window-radius); }
.team-workspace { display: none; margin-bottom: 14px; }
.team-shell:has(#workflow-editor:not([hidden]), #routine-panel:not([hidden]), #detail[data-mode=questions]:not([hidden])) .team-workspace {
  display: block;
}
.team-workspace .workspace-project { margin-top: 14px; padding-top: 8px; }
.team-workspace .workspace-threads { max-height: min(290px, 40dvh); }
.team-list-heading { display: flex; align-items: center; justify-content: space-between; margin: 0 7px 8px; gap: 8px; }
.team-list h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--muted); }
#teams { list-style: none; padding: 0; margin: 0; }
#teams button { display: flex; align-items: center; gap: 12px; min-height: var(--workspace-row); padding-inline: 13px; font-size: var(--workspace-font-size); }
@media (hover: hover) { #teams button:hover:not(:disabled) { background: var(--hover); } }
#teams li + li { margin-top: 3px; }
#empty { margin: 6px; }
.muted { color: var(--muted); overflow-wrap: anywhere; font-size: 13px; }
.team-heading { margin-bottom: 24px; }
.team-heading h2, .team-heading p { margin: 0; }
.team-heading p { margin-top: 4px; }
.team-heading button { display: inline-flex; align-items: center; gap: 7px; min-width: 86px; }
#team-toolbar button:not(.workspace-icon-button), .team-heading button { min-height: 36px; font-size: 13px; }
#detail { display: grid; grid-template-columns: minmax(0, 1fr); min-height: 100%; }
#detail[data-inspector] { grid-template-columns: minmax(0, 1fr) clamp(310px, 29.3vw, 450px); }
.team-overview, .team-inspector { min-width: 0; }
.team-overview, #routine-panel { padding: 25px 30px; }
.team-inspector { padding: 24px; border-left: 1px solid var(--line); background: var(--inspector-bg); }
.team-inspector h2 { font-size: 16px; }
.inspector-title { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; }
.inspector-title h2 { margin: 0; }
.team-inspector p { margin: 0 0 14px; }
.member-title span { margin-left: 12px; font-weight: 500; color: var(--muted); }
.members { padding: 0 14px; margin: 6px 0 24px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); list-style: none; overflow-wrap: anywhere; }
.members li, .member-choice { display: flex; align-items: center; gap: 14px; min-height: 58px; padding: 6px 10px; border-bottom: 1px solid var(--line); }
.members li:last-child { border-bottom: 0; }
.member-avatar { display: inline-grid; place-items: center; flex: 0 0 36px; height: 36px; border-radius: 50%;
  background: var(--brand-soft); color: var(--brand-ink); font-weight: 600; }
:is(.members li, .member-choice):nth-child(even) .member-avatar { background: var(--tint); color: var(--link); }
.member-name { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: 14px; font-weight: 550; }
.member-name small { display: block; font-weight: 450; }
.member-meta { margin-left: auto; text-align: end; font-size: 12px; font-variant-numeric: tabular-nums; }
.team-sections { border: 1px solid var(--line); border-radius: var(--panel-radius); overflow: hidden; }
.team-section { width: 100%; display: grid; grid-template-columns: auto max-content minmax(0, 1fr) 15px; align-items: center;
  min-height: 48px; gap: 10px; padding: 9px 16px; border: 0; border-radius: 0; background: var(--surface); text-align: start; font-size: 14px; }
.team-section + .team-section { border-top: 1px solid var(--line); }
.team-section[aria-pressed=true] { background: var(--brand-soft); color: var(--brand-ink); }
.team-section .muted { text-align: end; }
.team-section .workspace-icon:last-child { width: 15px; height: 15px; }
.question-link { display: flex; width: 100%; align-items: center; gap: 12px; padding: 10px 14px; margin: 18px 0 0;
  border: 1px solid var(--line); background: var(--tint); text-align: start; }
.question-link .muted { display: block; }
#detail[data-mode=questions] :is(.member-title, .members, .team-sections) { display: none; }
.workflow-list { border: 1px solid var(--line); border-radius: var(--panel-radius); overflow: hidden; }
.workflow-list button { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; text-align: start;
  border: 0; border-radius: 0; padding: 12px 16px; }
.workflow-list button + button { border-top: 1px solid var(--line); }
.workflow-list button > span { min-width: 0; overflow-wrap: anywhere; }
.workflow-list strong, .workflow-list small { display: block; }
.workflow-list small { margin-top: 2px; color: var(--muted); }
.workflow-list > p { padding: 12px 16px; margin: 0; }
.workflow-panel-actions { justify-content: start; margin-block: 16px; }
.choice { display: flex; gap: 9px; align-items: start; font-weight: 400; padding: 8px 0; border-bottom: 1px solid var(--line); }
.choice input { margin-top: 5px; }
.choice span { overflow-wrap: anywhere; }
.choice small { display: block; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; gap: 12px; }
.row > label { flex: 1 1 160px; }
#editor { display: grid; grid-template-rows: auto 1fr; min-height: 100%; padding: 26px 30px; }
#team-form { display: flex; flex-direction: column; min-width: 0; }
#team-fields .kada-preference { grid-template-columns: minmax(100px, 20%) minmax(0, 1fr); padding: 14px 0; }
#team-fields h3 { margin-top: 22px; }
#team-fields .kada-preference label { font-size: 14px; }
#team-fields .kada-preference input { margin: 0; min-height: 36px; font-size: 13px; }
#team-form > .actions { margin: auto 0 0; padding-top: 20px; border-top: 1px solid var(--line); }
#team-form > .actions button { min-width: 105px; min-height: 36px; font-size: 13px; }
#members { margin-bottom: 26px; }
.member-choice input { flex: none; width: 18px; height: 18px; accent-color: var(--brand); }
#work-panel { border: 1px solid var(--line); border-radius: var(--panel-radius); background: var(--panel); overflow: hidden; }
#work-panel > summary { padding: 10px 0; background: transparent; color: var(--ink); font-weight: 600; }
#work-form { padding: 12px 14px 3px; }
#work-form .kada-preference { gap: 5px 10px; padding: 5px 0; border: 0; }
#work-form .work-message { display: block; }
#work-form .work-message label { display: block; margin-bottom: 5px; }
#work-form :is(.kada-preference,.row) :is(input, select, textarea) { margin: 0; }
#work-form .row { gap: 8px; padding-top: 7px; }
#work-form .row > label { flex: 1 1 130px; font-size: 13px; }
#work-form .row input { margin-top: 3px; }
#work-form .attach-project { padding: 0 10px; border: 1px solid var(--line); border-radius: var(--control-radius); }
#work-form .attach-project summary { min-height: 35px; padding: 7px 0; }
#work-form .work-scope-details { margin: 4px 0 8px; font-size: 13px; }
#work-form #run { flex: 1; min-height: 36px; font-size: 13px; }
#work-scope { margin: 6px 0 0; white-space: pre-wrap; }
#receipt:not(:empty) { margin: 0 14px 13px; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; margin: 8px 0; }
article { border-top: 1px solid var(--line); padding: 14px 0; }
.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--panel-radius); padding: 16px; margin: 12px 0; }
.team-question { padding: 20px 24px; }
.team-question h3 { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap;
  gap: 3px 10px; margin: 0; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.team-question .question-text { margin: 12px 0 10px; font-size: 15px; font-weight: 600; white-space: pre-wrap; }
.team-question textarea { margin-bottom: 8px; }
.team-question .actions:last-child { margin: 12px 0 0; }
.team-question .actions button { min-height: 44px; padding-inline: 16px; }
.routine-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--content-gutter); align-items: start; }
.routine-layout > div { min-width: 0; }
#routine-page-title { margin: 0; }
.routine-subtitle { margin: 4px 0 24px; color: var(--muted); font-size: 13px; }
#routine-list { padding: 6px; }
.routine-row { padding: 10px 0; }
.routine-row:first-child { border-top: 0; padding-top: 0; }
.routine-row-main { display: flex; align-items: center; gap: 4px; border-radius: var(--control-radius); }
.routine-row[data-selected] .routine-row-main { background: var(--brand-soft); color: var(--brand-ink); }
.routine-select { display: flex; align-items: center; flex: 1; min-width: 0; gap: 13px; line-height: 1.35; text-align: start; }
#routine-list .routine-select { border: 0; background: transparent; padding: 12px 17px; }
.routine-select strong { font-size: 14px; font-weight: 550; }
.routine-select strong, .routine-select small { display: block; overflow-wrap: anywhere; }
.routine-select small { margin-top: 3px; color: var(--muted); }
.routine-row .actions { margin-bottom: 0; }
.routine-row details { margin: 4px 12px; }
.routine-row button.routine-switch { appearance: none; position: relative; display: inline-flex; align-items: center;
  width: 44px; min-height: 44px; height: 44px; flex: 0 0 44px; padding: 0; margin-right: 8px; border: 0; border-radius: var(--control-radius); background: transparent; }
.routine-switch::after { content: ""; position: absolute; right: 3px; top: calc(50% - 11px); width: 38px; height: 22px; border: 1px solid var(--control-line); border-radius: 999px; background: var(--panel); }
.routine-switch::before { content: ""; position: absolute; z-index: 1; right: 20px; top: calc(50% - 8px); width: 16px; height: 16px; border-radius: 50%; background: var(--ink); box-shadow: 0 1px 3px var(--line); transition: transform .15s ease; }
.routine-switch[aria-checked=true]::after { background: var(--brand); border-color: var(--brand); }
.routine-switch[aria-checked=true]::before { transform: translateX(15px); background: var(--surface); }
@media (prefers-reduced-motion: reduce) { .routine-switch::before { transition: none; } }
#routine-form, #routine-detail { padding: 22px 25px; border: 1px solid var(--line); border-radius: var(--panel-radius); background: var(--surface); }
#routine-form .kada-preference :is(input, select, textarea) { margin: 0; }
#routine-detail dl { margin: 15px 0; }
#routine-detail .kada-preference { grid-template-columns: minmax(83px, 27%) minmax(0, 1fr); padding: 12px 0; border-width: 0 0 1px; border-radius: 0; background: transparent; font-size: 14px; }
#routine-detail .kada-preference:last-child { border-bottom: 0; }
#routine-pending { margin-bottom: 16px; background: var(--amber-bg); }
.routine-watch-settings { margin: 18px 0; background: var(--inspector-bg); }
#routine-detail dd { margin: 0; overflow-wrap: anywhere; }
#edit-routine { background: var(--tint); border-color: var(--line); }
#r-scope { margin: 5px 0 0; }
@media (min-width: 1020px) { .routine-layout { grid-template-columns: minmax(220px, .82fr) minmax(0, 1.22fr); } }
#status { margin: 0; padding: 8px 30px; position: sticky; bottom: 0; z-index: 1; background: var(--toolbar);
  border-top: 1px solid var(--line); color: var(--muted); overflow-wrap: anywhere; }
#status:empty { display: none; }
#status.error { color: var(--error); }
#history { margin-top: 26px; padding-top: 17px; border-top: 1px solid var(--line); }
#messages { margin: 16px 0 0 22px; }
#messages article { position: relative; padding: 0 0 18px 26px; border: 0; border-left: 1px solid var(--control-line); }
#messages article:last-child { padding-bottom: 0; border-left-color: transparent; }
#messages article::before { content: ""; position: absolute; width: 11px; height: 11px; top: 8px; left: -6px;
  border: 2px solid var(--brand); border-radius: 50%; background: var(--surface); }
#messages article time { display: block; color: var(--muted); font-size: 13px; }
#messages article pre { margin: 2px 0 6px; }
details:not(.kada-disclosure) { margin: 12px 0; }
summary, .badge { color: var(--link); }
@media (max-width: 1020px) {
  .team-overview, .team-inspector, #routine-panel { padding: 20px; }
  #detail[data-inspector] { grid-template-columns: minmax(0, 1fr); }
  .team-inspector { border-left: 0; border-bottom: 1px solid var(--line); }
  #detail[data-dispatch] .team-inspector { grid-row: 1; }
}
@media (max-width: 680px) {
  .team-toolbar { grid-template-columns: auto minmax(0, 1fr); }
  .team-brand { padding-inline: 10px; }
  .team-brand strong, .team-title-copy p { display: none; }
  .workspace-settings .team-toolbar .team-brand .settings-back { display: none; }
  .team-brand .kada-brand-mark { width: 33px; height: 33px; }
  .team-title { padding-inline: 10px; }
  .team-title .toolbar { flex-wrap: nowrap; }
  .team-title button { min-height: 44px; }
.team-title .toolbar button { font-size: 13px; white-space: nowrap; }
  #team-toolbar button:not(.workspace-icon-button), .team-heading button { min-height: 44px; font-size: 13px; }
  .layout { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .team-list { border-radius: 0; padding: 5px 12px 10px; max-height: 105px; }
  .team-list:has(.team-workspace .workspace-nav :is(#new, #workboard):not([hidden])) { max-height: 154px; }
  .team-workspace { margin-bottom: 3px; }
  .team-workspace .workspace-project { display: none; }
  .team-workspace .workspace-nav { display: flex; gap: 3px; overflow-x: auto; padding: 2px; }
  .team-workspace .nav-button { width: auto; min-height: 44px; flex: none; white-space: nowrap; }
  #teams { display: flex; gap: 8px; overflow-x: auto; }
  #teams li, #teams li + li { flex: none; margin: 0; }
  #teams button { min-height: 44px; }
  .team-overview, .team-inspector, #routine-panel, #editor { padding: 15px; }
  #team-fields .kada-preference { grid-template-columns: minmax(0, 1fr); }
  #team-fields .kada-preference input { min-height: 44px; font-size: 16px; }
  #team-form > .actions { padding-top: 12px; }
  .team-section { font-size: 15px; gap: 8px; padding-inline: 10px; }
  .team-section .muted { font-size: 12px; }
  .member-meta { max-width: 39%; }
  .team-question, #routine-form, #routine-detail { padding: 15px; }
  :is(.team-overview, .team-inspector, #editor, #routine-panel, #workflow-editor) button:not(.routine-switch) { min-height: 44px; }
}
${workflowEditorStyle}
.workspace-settings .team-toolbar { padding: 0; }
.workspace-settings .team-shell { grid-template-columns: minmax(0,1fr); }
.team-setup { padding: 28px 30px; max-width: 650px; }
.team-setup h2 { font-size: 20px; }
.team-setup p { color: var(--muted); line-height: 1.8; }
.team-setup .actions { margin-top: 16px; }
.team-setup button { min-height: 40px; }
.team-shell .primary.accent { background: var(--primary); border-color: var(--primary); }
@media (hover: hover) { .team-shell .primary.accent:hover:not(:disabled) { background: var(--primary-hover); } }
@media (min-width:681px) { .settings-shell .team-shell { min-height: 0; height: 100%; overflow: hidden; } }
@media (max-width:680px) {
  .workspace-settings .team-brand .kada-brand-mark { width: 31px; height: 31px; }
  .team-title .workspace-toolbar-actions [data-workspace-view=search], .team-title .workspace-toolbar-actions [data-workspace-view=inbox] { display: none; }
  .team-title-copy { flex: 1; }
  .team-setup { padding: 20px; }
  .team-setup button { min-height: 44px; }
}
</style></head><body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}${workspaceIcons}
${settingsProductRailMarkup({ includeBaseIcons: false, includeBrandSymbol: false })}
<svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol id="i-team-members" viewBox="0 0 24 24"><circle cx="9" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2H2zM16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5v2h-4"/></symbol>
  <symbol id="i-team-flow" viewBox="0 0 24 24"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M8 5h5v7m-5 7h5v-7h3"/></symbol>
  <symbol id="i-team-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></symbol>
  <symbol id="i-team-work" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/></symbol>
  <symbol id="i-team-chevron" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
  <symbol id="i-team-refresh" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2 7m2-13v6h-6"/></symbol>
</svg>
<main class="kada-window workspace-frame settings-window team-shell">
<header class="kada-titlebar workspace-toolbar team-toolbar">
  <div class="kada-title-identity team-brand">${kadaBrandMark}<a class="settings-back" href="/workbench?view=settings">← 返回设置</a></div>
  <div class="team-title" id="team-toolbar">
    <div class="team-title-copy"><h1>项目团队</h1><p id="workspace"></p></div>
    <div class="toolbar"><button id="create" type="button" disabled>${workspaceIcon('add')}新建团队</button>${workspaceToolbarActions()}<span class="toolbar-divider" aria-hidden="true"></span><button id="team-more" type="button" class="workspace-icon-button" aria-label="更多团队操作" title="更多团队操作" popovertarget="team-menu">${workspaceIcon('more')}</button></div>
  </div>
  <div class="team-title" id="workflow-toolbar" hidden>
    <div class="team-title-copy"><h1 id="wf-heading" tabindex="-1">编辑流程</h1><p id="wf-version"></p></div>
    <div class="wf-view-controls" role="group" aria-label="流程画布">
      <button id="wf-zoom-fit" type="button" class="workspace-icon-button" aria-label="适合画布" title="适合画布">${workspaceIcon('fit')}</button>
      <button id="wf-zoom-out" type="button" class="workspace-icon-button" aria-label="缩小流程">−</button>
      <button id="wf-zoom-reset" type="button" class="workspace-icon-button" aria-label="恢复原始缩放" title="恢复原始缩放">100%</button>
      <button id="wf-zoom-in" type="button" class="workspace-icon-button" aria-label="放大流程">+</button>
    </div>
    <div class="toolbar"><button id="wf-cancel" type="button">取消</button><button id="wf-save" form="workflow-form" class="primary accent" type="submit">保存流程</button></div>
  </div>
  <div class="team-title" id="routine-toolbar" hidden>
    <div class="team-title-copy"><h1 id="routine-workspace">日程</h1><p id="routine-team"></p></div>
    <div class="toolbar"><button id="new-routine" type="button">${workspaceIcon('add')}新建日程</button><span class="toolbar-divider" aria-hidden="true"></span><button id="routine-more" type="button" class="workspace-icon-button" aria-label="更多日程操作" title="更多日程操作" popovertarget="routine-menu">${workspaceIcon('more')}</button></div>
  </div>
  <div id="team-menu" class="workspace-popover" popover><button id="refresh" type="button" popovertarget="team-menu" popovertargetaction="hide">${workspaceIcon('refresh')}刷新团队</button></div>
  <div id="routine-menu" class="workspace-popover" popover><button id="back-routines" type="button" popovertarget="routine-menu" popovertargetaction="hide">${workspaceIcon('back')}返回团队</button></div>
</header>
<div class="layout">
<aside class="kada-source-list team-list" aria-label="项目与团队">
  <div class="team-workspace">
    ${workspaceNavigation('teams')}
    <section class="workspace-project" aria-label="项目会话">
      <p class="workspace-project-name">${workspaceIcon('folder')}<span id="team-nav-project"></span></p>
      <nav class="workspace-threads" id="team-threads" aria-label="最近会话" hidden></nav>
      <nav id="settings-threads" style="display:none" aria-hidden="true"></nav>
    </section>
  </div>
  <div class="team-list-heading"><h2>团队</h2><button id="sidebar-create" type="button" class="workspace-icon-button" aria-label="新建团队" disabled>${workspaceIcon('add')}</button></div>
  <ul id="teams"></ul><p id="empty" class="muted" hidden>此项目还没有团队。</p>
</aside>
<div class="team-body">
<section id="editor" hidden>
  <h2 id="editor-title">新建团队</h2>
  <form id="team-form">
    <fieldset id="team-fields">
      <div class="kada-preference"><label for="title">团队名称</label><input id="title" required maxlength="80"></div>
      <h3>成员</h3>
      <p id="member-picker-hint" class="muted">选择 2–8 位成员。已选成员沿用保存时的设置；要采用最新设置，请重新选择该成员。</p>
      <div id="members"></div>
    </fieldset>
    <div class="actions kada-action-row"><button id="cancel-edit" type="button">取消</button><button id="save" class="primary accent" type="submit">保存团队</button></div>
  </form>
</section>
${workflowEditorMarkup}
<section id="detail" hidden>
<div class="team-overview">
  <div class="kada-titlebar-actions team-heading"><div><h2 id="team-name"></h2><p id="team-state" class="muted"></p></div><button id="edit" type="button" aria-label="修改团队">${workspaceIcon('new')}编辑</button></div>
  <h3 class="member-title">成员<span id="member-count"></span></h3>
  <ul id="current-members" class="members" aria-label="团队成员"></ul>
  <nav class="team-sections" aria-label="团队工作">
    <button id="team-workflows" class="team-section" type="button" aria-controls="workflow-panel" aria-pressed="true">${workspaceIcon('team-flow')}流程<span id="workflow-count" class="muted"></span>${workspaceIcon('team-chevron')}</button>
    <button id="team-routines" class="team-section" type="button" aria-controls="routine-panel">${workspaceIcon('team-calendar')}日程<span id="routine-count" class="muted"></span>${workspaceIcon('team-chevron')}</button>
    <button id="team-dispatch" class="team-section" type="button" aria-controls="work-panel" aria-pressed="false">${workspaceIcon('team-work')}派活<span id="work-count" class="muted"></span>${workspaceIcon('team-chevron')}</button>
  </nav>
  <button id="team-questions" class="question-link" type="button" aria-controls="decisions" aria-expanded="false" hidden>${workspaceIcon('team-work')}<span><strong id="pending-work-title"></strong><small id="pending-work-note" class="muted"></small></span></button>
  <div id="decisions" hidden></div>
  <div id="history"><h3>团队动态</h3><div id="messages"></div><button id="older" type="button" hidden>加载更早记录</button></div>
</div>
<aside class="team-inspector" id="team-inspector" aria-label="团队流程">
<section id="workflow-panel">
  <div class="inspector-title"><h2>流程</h2><button id="close-inspector" type="button" class="workspace-icon-button" aria-label="关闭流程">${workspaceIcon('close')}</button></div>
  <p class="muted">查看团队保存的流程，选择流程以编辑步骤。</p>
  <div id="workflow-list" class="workflow-list"></div>
  <div class="actions workflow-panel-actions"><button id="new-workflow" type="button">＋ 新建流程</button></div>
</section>
    <details id="work-panel" class="kada-disclosure" hidden><summary>派活</summary><form id="work-form"><fieldset id="work-fields" class="settings-fields">
<div class="kada-preference">
  <label for="target">执行对象</label>
  <select id="target"></select>
</div>
<details class="work-scope-details"><summary>成员与项目范围</summary><p id="work-scope" class="muted"></p></details>
<div class="kada-preference" id="structured" hidden><label for="input-mode">流程输入格式</label><select id="input-mode"><option value="text">文本</option><option value="json">JSON 对象</option></select></div>
<div class="kada-preference work-message"><label for="message">工作目标</label><textarea id="message" required maxlength="8000"></textarea></div>
<div class="row"><label for="cost">本次费用上限（USD）<input id="cost" type="number" min="0.000001" step="any" required></label><label for="duration">本次时长上限（分钟）<input id="duration" type="number" min="0.01" step="any" required></label><label for="tokens">本次 token 上限（可选）<input id="tokens" type="number" min="1" step="1"></label></div>
<label id="scope-label" class="choice" hidden><input id="scope-confirm" type="checkbox"><span>允许本次工作使用上方列出的全部成员与项目范围</span></label>
<details class="attach-project"><summary>附带项目文件</summary><label for="files">原项目相对路径（每行一个，最多 5 个）</label><textarea id="files"></textarea></details>
<div class="actions kada-action-row"><button id="new-work" type="button" hidden>新一轮工作</button><button id="run" class="primary accent" type="submit">发送工作请求</button></div></fieldset></form><p id="receipt" class="muted" role="status"></p></details>
</aside>
</section>
${teamRoutinesMarkup}
<section id="intro" class="team-setup" hidden><h2 id="intro-title">还没有团队</h2><p id="intro-note">创建一个团队，让助手协作完成工作。</p><div class="actions"><button id="setup-assistants" type="button" hidden>管理项目助手</button><button id="intro-create" class="primary" type="button">新建团队</button></div></section>
<p id="status" role="status" aria-live="polite"></p>
</div></div>
</main><script nonce="__TEAMS_NONCE__">
${workspacePopoverScript}
const el=id=>document.getElementById(id),key='kada-assistant-teams-session';
for (const id of ['team-menu','routine-menu']) workspacePopover(el(id));
let token,state,current,editing,pending,workPending,selectedId='',busy=false,refreshing=false,viewVersion=0,decisionSignature='',historyRows=[],runRows=new Map(),cursor;
let teamView='workflow', teamListSignature='';
const leave=()=>{if(busy)return false;if(editing||workflowEditing||routineEditing){report('先保存或取消当前编辑。',true);return false;}return true;};
document.querySelectorAll('.product-rail a[href], .team-brand .settings-back').forEach(link=>{
  link.addEventListener('click',event=>{if(!leave())event.preventDefault();});
});
const labels={idle:'尚无工作',active:'可用',paused:'已暂停',cancelled:'已取消',budget_limited:'预算已到限',pending:'待处理',queued:'排队中',running:'执行中',waiting_user:'等待你处理',answered:'已答复',unanswered:'未完成',interrupted:'已中断',failed:'失败',approved:'已批准',rejected:'已拒绝',completed:'已完成',expired:'已过期',stale:'已失效',uncertain:'效果待核实',allowed:'已批准',denied:'已拒绝',dispatching:'执行中'};
function node(tag,text,cls){const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(cls)item.className=cls;return item;}
function teamIcon(name){
  const namespace='http://www.w3.org/2000/svg', icon=document.createElementNS(namespace,'svg'), use=document.createElementNS(namespace,'use');
  icon.classList.add('workspace-icon');icon.setAttribute('aria-hidden','true');use.setAttribute('href','#i-'+name);icon.append(use);return icon;
}
function report(text,error=false){el('status').textContent=text;el('status').classList.toggle('error',error);}
async function request(path,method='GET',body,download=false){const response=await fetch('/assistant-teams'+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});if(response.status===401){sessionStorage.removeItem(key);token=undefined;}if(!response.ok){const result=await response.json();const error=new Error(result.error||'操作未完成。');error.status=response.status;throw error;}return download?response.blob():response.json();}
async function perform(work){if(busy)return;busy=true;const controls=Array.from(document.querySelectorAll('button,input,select,textarea,fieldset'));const disabled=controls.map(item=>item.disabled);controls.forEach(item=>item.disabled=true);report('');try{await work();}catch(error){report(error.message,true);}finally{controls.forEach((item,index)=>item.disabled=disabled[index]);busy=false;if(workflowEditing)syncWorkflowControls();else if(current&&!editing){renderScope();renderWorkflowCatalog();renderRoutines();}if(routineEditing){routineTimingChanged();routineTriggerTiming();syncRoutineWatchControls();}renderRoutinePending();}}
function roomPath(){return '/teams/'+encodeURIComponent(selectedId);}
function memberKey(member){return JSON.stringify([member.id,member.revision,member.workspace||state.workspace]);}
function renderList(){
  const signature=JSON.stringify([selectedId,state.teams.map(team=>[team.id,team.title])]);
  if(signature===teamListSignature)return;
  teamListSignature=signature;el('teams').replaceChildren();el('empty').hidden=state.teams.length>0;
  for(const team of state.teams){
    const row=node('li'),button=node('button');button.type='button';
    button.append(teamIcon('team-members'),node('span',team.title));
    if(team.id===selectedId)button.setAttribute('aria-current','true');
    button.addEventListener('click',()=>void perform(async()=>{
      if(editing||workflowEditing||routineEditing)throw new Error('先保存或取消当前编辑。');
      await loadTeam(true,team.id);
    }));
    row.append(button);el('teams').append(row);
  }
}
function memberAvatar(name){
  const avatar=node('span',Array.from(name)[0],'member-avatar');
  avatar.setAttribute('aria-hidden','true');return avatar;
}
function displayMemberWorkspace(workspace){return workspace.split(/[\\/]/).filter(Boolean).at(-1)||workspace;}
async function loadWorkbenchNavigation() {
  const sessionKey = 'kada.workbench';
  const session = sessionStorage.getItem(sessionKey);
  if (!session) return;
  const headers = { Authorization: 'Bearer ' + session };
  const query = new URLSearchParams({ workspace: state.workspace });
  const response = await fetch('/workbench/threads?' + query, { headers });
  if (!response.ok) return;
  const directory = await response.json();
  if (directory.workspace !== state.workspace) return;

  const leave = destination => () => void perform(async () => {
    if (editing || workflowEditing || routineEditing) throw new Error('先保存或取消当前编辑。');
    if (sessionStorage.getItem(sessionKey) !== session) throw new Error('请从当前项目的工作台重新打开团队。');
    location.assign(typeof destination === 'string' ? destination : await destination());
  });
  el('count').textContent = directory.inbox.filter(event => !event.readAt).length || '';
  el('workboard').addEventListener('click', leave(async () => {
    const link = await fetch('/workbench/links/workboard', { method: 'POST', headers });
    if (!link.ok) throw new Error('无法打开当前项目看板，请从工作台重新打开。');
    return (await link.json()).url;
  }));
  for (const id of ['new', 'inbox', 'workboard']) el(id).hidden = false;
  const threads = el('team-threads');
  for (const thread of directory.threads) {
    const entry = node('button', undefined, 'thread-button');
    entry.type = 'button';
    entry.title = thread.title;
    entry.append(teamIcon('chat'), node('span', thread.title));
    entry.addEventListener('click', leave('/workbench?' + new URLSearchParams({ task: thread.id })));
    threads.append(entry);
  }
  threads.hidden = !directory.threads.length;
}
function renderPicker(picked=new Set((editing?.members||[]).map(memberKey))){
  const choices=editing.choices||new Map();
  for(const role of state.assistants)choices.set(memberKey(role),role);
  for(const member of editing?.members||[])choices.set(memberKey(member),{...member,workspace:member.workspace||state.workspace});
  editing.choices=choices;el('members').replaceChildren();
  for(const [key,member] of choices){
    const label=node('label',undefined,'member-choice'),input=node('input');input.type='checkbox';input.value=key;input.checked=picked.has(key);
    const workspace=member.workspace||state.workspace;
    const changed=state.assistants.some(role=>role.id===member.id&&(role.workspace||state.workspace)===workspace&&role.revision!==member.revision);
    const meta=node('small',(workspace===state.workspace?'当前项目':displayMemberWorkspace(workspace))+(changed?' · 已保存设置':''),'member-meta muted');
    meta.title=workspace;
    label.append(input,memberAvatar(member.name),node('span',member.name,'member-name'),meta);el('members').append(label);
  }
}
function showTeamView(view){
  const entering=teamView!==view;
  teamView=view;const detail=el('detail'),inspector=view==='workflow'||view==='dispatch';
  detail.hidden=view==='routines';detail.dataset.mode=view;
  detail.toggleAttribute('data-inspector',inspector);
  detail.toggleAttribute('data-dispatch',view==='dispatch');
  el('team-inspector').hidden=!inspector;
  el('work-panel').hidden=view!=='dispatch';
  if(entering){
    el('work-panel').open=view==='dispatch';
    if(view==='dispatch'&&!el('scope-label').hidden)el('work-scope').closest('details').open=true;
  }
  el('routine-panel').hidden=view!=='routines';
  el('routine-toolbar').hidden=view!=='routines';
  el('team-toolbar').hidden=view==='routines';
  el('decisions').hidden=view!=='questions';
  el('team-workflows').setAttribute('aria-pressed',String(inspector));
  el('team-dispatch').setAttribute('aria-pressed',String(view==='dispatch'));
  el('team-questions').setAttribute('aria-expanded',String(view==='questions'));
}
function showWorkflowEditor(show){
  el('workflow-editor').hidden=el('workflow-toolbar').hidden=!show;
  el('team-toolbar').hidden=show;
  if(show)el('detail').hidden=el('routine-panel').hidden=el('routine-toolbar').hidden=el('intro').hidden=true;
}
function beginEdit(create=false){
  if(workflowEditing||routineEditing){report('先保存或取消当前编辑。',true);return;}
  editing={id:create?undefined:current.id,revision:create?undefined:current.revision,members:create?[]:current.members};
  pending=undefined;el('editor-title').textContent=create?'新建团队':'编辑团队';
  el('title').value=create?'':current.title;
  el('editor').hidden=el('team-toolbar').hidden=false;
  el('detail').hidden=el('routine-panel').hidden=el('routine-toolbar').hidden=el('intro').hidden=true;
  renderPicker();el('title').focus();
}
function renderTargets(reset=false){const previous=reset?'':el('target').value;el('target').replaceChildren();for(const member of current.members){const option=node('option','成员：'+member.name);option.value='member:'+member.id;el('target').append(option);}for(const flow of current.workflows){const option=node('option','流程：'+flow.title+(flow.roomRevision!==current.revision?'（团队设置已变化）':''));option.value='workflow:'+flow.id;option.disabled=flow.roomRevision!==current.revision;el('target').append(option);}if(previous){if(!Array.from(el('target').options).some(option=>option.value===previous)){const option=node('option','原执行对象已变更，请重新选择');option.value=previous;option.disabled=true;el('target').append(option);}el('target').value=previous;}renderScope();}
function renderScope(){const id=el('target').value.slice(9),flow=el('target').value.startsWith('workflow:')?current.workflows.find(item=>item.id===id):undefined;el('structured').hidden=!flow?.context;const foreign=current.members.some(member=>(member.workspace||current.workspace)!==state.workspace);el('scope-label').hidden=!foreign;el('scope-confirm').required=foreign;el('work-scope').closest('details').hidden=!foreign;el('work-scope').textContent=current.members.map(member=>member.name+' · '+displayMemberWorkspace(member.workspace||current.workspace)).join('\n');el('run').disabled=current.control!=='active'||!workPending&&el('target').selectedOptions[0]?.disabled;}
function actionButton(parent,text,work){
  const button=node('button',text);button.type='button';button.addEventListener('click',()=>void perform(work));parent.append(button);return button;
}
function renderDecisions(){
  const signature=JSON.stringify([selectedId,current.questions,current.workflowApprovals,current.actionApprovals,current.browserRequests]);
  if(signature===decisionSignature)return;decisionSignature=signature;
  const previousNotes=new Map(Array.from(el('decisions').querySelectorAll('textarea[data-approval]')).map(field=>[field.dataset.approval,field]));
  const container=el('decisions');container.replaceChildren();
  renderRoomQuestions(container);
  for(const approval of current.workflowApprovals){
    const card=node('div',undefined,'card');
    card.append(node('h3','流程决策 · '+approval.title),node('pre',approval.prompt),node('p','有效至 '+new Date(approval.expiresAt).toLocaleString(),'muted'));
    const details=node('details');details.append(node('summary','原输入与前步结果'),node('pre',JSON.stringify({input:approval.input,previousResult:approval.previousResult},null,2)));
    card.append(details);
    const noteKey=JSON.stringify([selectedId,approval.turnId,approval.id,approval.digest]);
    const label=node('label','备注（可选）'),notes=previousNotes.get(noteKey)||node('textarea');notes.dataset.approval=noteKey;notes.maxLength=1000;label.append(notes);card.append(label);
    const actions=node('div',undefined,'actions');
    for(const [title,decision] of [['批准','approve'],['拒绝','reject']])actionButton(actions,title,async()=>{
      await request(roomPath()+'/workflow-approvals/'+approval.turnId+'/'+approval.id,'POST',{decision,digest:approval.digest,...(notes.value?{notes:notes.value}:{})});
      await loadTeam();report('已记录本次流程决定；应用写入仍需单独审批。');
    });
    card.append(actions);container.append(card);
  }
  for(const approval of current.actionApprovals){
    if(!['pending','dispatching','uncertain'].includes(approval.status))continue;
    const card=node('div',undefined,'card');card.append(node('h3','动作审批 · '+approval.member.name),node('p',approval.connection+'/'+approval.tool+' · '+(labels[approval.status]||approval.status)),node('pre',JSON.stringify(approval.arguments,null,2)));
    if(approval.result)card.append(node('pre',approval.result));
    if(approval.status==='pending'){
      const actions=node('div',undefined,'actions');
      for(const [title,decision] of [['批准本次动作','allow'],['拒绝本次动作','deny']])actionButton(actions,title,async()=>{
        await request(roomPath()+'/actions/'+approval.id,'POST',{decision,digest:approval.digest});await loadTeam();report('已提交原动作决定。');
      });
      card.append(actions);
    }
    container.append(card);
  }
  for(const question of current.browserRequests){
    const card=node('div',undefined,'card');card.append(node('h3','浏览器请求 · '+question.name),node('p',question.text),node('p','密码和验证码请在原浏览器中输入。','muted'));
    const actions=node('div',undefined,'actions');
    for(const [title,action] of [['接管原浏览器','takeover'],['回交并继续','continue'],['拒绝此步骤','decline']])actionButton(actions,title,async()=>{
      await request(roomPath()+'/browser-requests/'+question.turnId+'/'+question.questionId,'POST',{action});await loadTeam();
      report(action==='takeover'?'已请求接管，请在原浏览器完成操作后回交。':'已记录原浏览器答复。');
    });
    card.append(actions);container.append(card);
  }
}
function renderMessages(){
  const messages=el('messages');messages.replaceChildren();
  const roles={user:'工作请求',assistant:'成员答复',handoff:'交接',attachment:'文件',decision:'你的决定'};
  const dateFormat=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
  for(const message of historyRows){
    const article=node('article'),date=new Date(message.at),time=node('time',dateFormat.format(date));
    time.dateTime=date.toISOString();
    article.append(time,node('strong',message.name+' · '+(roles[message.role]||message.role)),node('pre',message.text));
    const run=runRows.get(message.requestId);
    if(message.role==='user'&&run?.workflow){
      const flow=run.workflow,details=node('details');
      details.append(node('summary','流程进度 · 第 '+(flow.step+1)+' / '+flow.total+' 步'));
      for(const result of flow.results)details.append(node('p',result.title+' · 第 '+result.visit+' 次访问'),node('pre',result.summary),...(result.route?[node('pre',JSON.stringify(result.route,null,2))]:[]));
      article.append(details);
    }
    const status=run?.status||message.status;
    if(message.status)article.append(node('p',run?.stop&&!run.stop.confirmed?'正在停止':labels[status]||status,'badge'));
    if(message.role==='user'&&run?.summary)article.append(node('pre',run.summary));
    if(message.role==='user'&&run&&!run.stop&&['running','queued','waiting_user'].includes(run.status)){
      actionButton(article,'停止这次工作',async()=>{
        const teamId=current.id,path='/teams/'+encodeURIComponent(teamId)+'/work/'+encodeURIComponent(run.requestId)+'/stop';
        await request(path,'POST',{version:run.controlVersion,requestId:'page-stop-'+run.controlVersion});
        if(selectedId===teamId)await loadTeam();report('已停止选定工作；其他工作继续，已发生的效果保留。');
      });
    }
    for(const attachment of message.attachments||[])actionButton(article,'下载 '+attachment.name,async()=>{
      const blob=await request(roomPath()+'/attachments/'+message.id+'/'+attachment.id,'GET',undefined,true);
      const url=URL.createObjectURL(blob),link=node('a');link.href=url;link.download=attachment.name;link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);report('已将原群组文件交给浏览器下载。');
    });
    messages.append(article);
  }
  if(!historyRows.length)messages.append(node('p','暂无团队动态。','muted'));
  el('older').hidden=!cursor;
}
function renderTeam(reset=false){
  el('editor').hidden=el('intro').hidden=true;
  el('team-name').textContent=current.title;
  const teamStatus=current.control==='active'?'':labels[current.control]||current.control;
  el('team-state').textContent=teamStatus;
  el('team-state').hidden=!teamStatus;
  el('member-count').textContent=current.members.length;
  el('current-members').replaceChildren(...current.members.map(member=>{
    const row=node('li'),workspace=member.workspace||current.workspace;
    const meta=node('small',workspace===current.workspace?'成员':displayMemberWorkspace(workspace),'muted member-meta');
    meta.title=workspace;row.append(memberAvatar(member.name),node('span',member.name,'member-name'),meta);return row;
  }));
  const flows=current.workflows;
  el('workflow-count').textContent=flows.length+' 个流程'+(flows.length?' · '+flows.map(flow=>flow.title).join('、'):'');
  const scheduled=current.routines.filter(rule=>rule.status==='scheduled').length;
  el('routine-count').textContent=scheduled+' 个已安排日程';
  el('routine-team').textContent=current.title;
  const runs=Array.from(runRows.values());
  el('work-count').textContent='进行中 '+runs.filter(run=>run.status==='running'||run.status==='waiting_user').length+' · 排队 '+runs.filter(run=>run.status==='queued').length;
  renderTargets(reset);renderWorkflowCatalog();renderRoutines();renderDecisions();renderMessages();renderList();
  const decisionCount=el('decisions').childElementCount;
  el('team-questions').hidden=!decisionCount;
  const openQuestion=current.questions[0],active=historyRows.find(row=>row.role==='user'&&row.requestId===openQuestion?.turnId);
  el('pending-work-title').textContent=active?.text||'需要处理的团队事项';
  el('pending-work-note').textContent=decisionCount+' 项待处理'+(openQuestion?' · '+openQuestion.name:'');
  showTeamView(reset||teamView==='questions'&&!decisionCount?'workflow':teamView);
}
async function loadTeam(reset=false,selected=selectedId){
  if(!selected)return;
  const version=++viewVersion,view=await request('/teams/'+encodeURIComponent(selected));
  view.routines=await request('/teams/'+encodeURIComponent(selected)+'/routines');
  if(version!==viewVersion)return;
  selectedId=selected;current=view;
  const merged=new Map((reset?[]:historyRows).map(message=>[message.id,message]));
  if(reset)runRows=new Map();
  for(const run of view.runs)runRows.set(run.requestId,run);
  for(const message of view.messages)merged.set(message.id,message);
  historyRows=Array.from(merged.values()).sort((a,b)=>a.id-b.id);cursor=reset?view.nextBefore:cursor;
  const index=state.teams.findIndex(team=>team.id===view.id);
  if(index>=0)state.teams[index]=view;else state.teams.push(view);
  if(reset){
    workPending=undefined;selectedRoutineId='';
    el('receipt').textContent='';el('message').value='';el('files').value='';el('scope-confirm').checked=false;
    el('work-panel').open=false;el('new-work').hidden=true;el('routine-history').hidden=true;
  }
  if(!editing&&!workflowEditing&&!routineEditing)renderTeam(reset);
}
async function refresh(){
  const picked=editing?new Set(Array.from(el('members').querySelectorAll('input:checked')).map(input=>input.value)):undefined;
  state=await request('/state');
  const workspace=el('workspace');
  workspace.textContent=displayMemberWorkspace(state.workspace);
  workspace.title=state.workspace;
  el('team-nav-project').textContent=workspace.textContent;
  el('team-nav-project').title=state.workspace;
  el('routine-workspace').textContent=workspace.textContent;
  el('create').disabled=el('sidebar-create').disabled=el('refresh').disabled=false;
  el('intro').hidden=Boolean(editing||selectedId);
  const missing = state.assistants.length < 2;
  el('intro-title').textContent = missing ? '先准备两位助手' : state.teams.length ? '选择一个团队' : '还没有团队';
  el('intro-note').textContent = missing ? '团队需要至少两位可选助手。先创建助手，再回来选择成员。' : '创建一个团队，让助手协作完成工作。';
  el('setup-assistants').hidden = !missing;
  el('intro-create').hidden = missing;
  renderList();
  if(editing)renderPicker(picked);else if(selectedId)await loadTeam();
}
for(const id of ['create','sidebar-create','intro-create'])el(id).addEventListener('click',()=>{
  if(busy)return;
  if(editing||workflowEditing||routineEditing){report('先保存或取消当前修改。',true);return;}
  if(state.assistants.length < 2) { el('intro').hidden=false; el('setup-assistants').focus(); return; }
  beginEdit(true);
});
el('setup-assistants').addEventListener('click',()=>void perform(async()=>{const link=await request('/assistants-link','POST',{});location.assign(link.url);}));
el('team-workflows').addEventListener('click',()=>{report('');showTeamView('workflow');});
el('team-dispatch').addEventListener('click',()=>{
  report('');showTeamView('dispatch');el('work-panel').open=true;
});
el('team-routines').addEventListener('click',()=>{
  report('');showTeamView('routines');el('new-routine').focus();
});
el('back-routines').addEventListener('click',()=>{
  if(routineEditing){report('请先保存或取消日程编辑。',true);return;}
  showTeamView('workflow');el('team-routines').focus();
});
el('team-questions').addEventListener('click',()=>{
  report('');showTeamView(teamView==='questions'?'overview':'questions');
});
el('close-inspector').addEventListener('click',()=>{showTeamView('overview');el('team-workflows').focus();});
el('edit').addEventListener('click',()=>beginEdit());el('cancel-edit').addEventListener('click',()=>{editing=undefined;el('editor').hidden=true;if(current)renderTeam();else el('intro').hidden=false;});
el('refresh').addEventListener('click',()=>void perform(async()=>{await refresh();report(editing||workflowEditing||routineEditing?'列表已刷新，你的修改已保留。':'已刷新团队状态。');}));
el('team-form').addEventListener('submit',event=>{event.preventDefault();void perform(async()=>{const members=Array.from(el('members').querySelectorAll('input:checked')).map(input=>{const [id,revision,workspace]=JSON.parse(input.value);return {id,revision,workspace};});if(members.length<2||members.length>8)throw new Error('请选择 2–8 位不同成员。');const body={title:el('title').value,members,...(editing.id?{revision:editing.revision}:{})},path=editing.id?'/teams/'+editing.id:'/teams',signature=JSON.stringify([path,body]);if(pending?.signature!==signature)pending={signature,id:crypto.randomUUID()};const saved=await request(path,editing.id?'PATCH':'POST',{...body,requestId:pending.id});editing=undefined;await refresh();await loadTeam(true,saved.id);report('团队已保存。');});});
el('target').addEventListener('change',()=>{el('scope-confirm').checked=false;renderScope();});
el('work-form').addEventListener('submit',event=>{event.preventDefault();void perform(async()=>{const value=el('target').value,isFlow=value.startsWith('workflow:'),flow=isFlow?current.workflows.find(item=>item.id===value.slice(9)):undefined;
const memberId=flow?(flow.steps[0].memberId||current.members[0].id):value.slice(7),budget={maxEstimatedCostUsd:Number(el('cost').value),maxDurationMs:Math.round(Number(el('duration').value)*60000),...(el('tokens').value?{maxTotalTokens:Number(el('tokens').value)}:{})};
const input=flow?.context&&el('input-mode').value==='json'?JSON.parse(el('message').value):undefined,foreign=current.members.some(member=>(member.workspace||current.workspace)!==state.workspace);if(foreign&&!el('scope-confirm').checked)throw new Error('请先核对并选择本次全部成员与项目范围。');
const body={revision:current.revision,memberId,message:el('message').value,budget,...(flow?{workflow:{id:flow.id,revision:flow.revision}}:{}),...(input===undefined?{}:{input}),...(el('files').value.trim()?{files:el('files').value.split(/\r?\n/).filter(Boolean)}:{}),...(foreign?{scope:current.members.map(member=>({id:member.id,revision:member.revision,workspace:member.workspace||current.workspace}))}:{})};
const signature=JSON.stringify([selectedId,value,el('message').value,budget,el('files').value,el('input-mode').value]);if(workPending?.signature!==signature)workPending={signature,id:crypto.randomUUID(),body};el('new-work').hidden=false;const accepted=await request(roomPath()+'/work','POST',{...workPending.body,requestId:workPending.id});el('receipt').textContent='工作已提交 · '+(labels[accepted.status]||accepted.status)+'。进度与结果会显示在团队记录中。';await loadTeam();report('工作已提交。');});});
el('new-work').addEventListener('click',()=>{workPending=undefined;el('new-work').hidden=true;el('receipt').textContent='填写新的工作要求，确认后点击开始工作。';renderScope();});
el('older').addEventListener('click',()=>void perform(async()=>{const view=await request(roomPath()+'?before='+cursor),merged=new Map(historyRows.map(message=>[message.id,message]));for(const run of view.runs)runRows.set(run.requestId,run);for(const message of view.messages)merged.set(message.id,message);historyRows=Array.from(merged.values()).sort((a,b)=>a.id-b.id);cursor=view.nextBefore;renderMessages();}));
async function open() {
  const ticket = location.hash.slice(1);
  if (ticket) {
    history.replaceState(null, '', location.pathname);
    token = (await request('/session', 'POST', { ticket })).token;
    sessionStorage.setItem(key, token);
  } else token = sessionStorage.getItem(key);
  if (!token) throw new Error('请从 Kada 的 rooms browser 命令打开团队页面。');
  await refresh();
  if (state.teams.length) await loadTeam(true, state.teams[0].id);
  void loadWorkbenchNavigation().catch(() => {
    // The team page has its own session and can open independently of the workbench.
  });
  void showWorkspaceConversations({ workspace: state.workspace }, leave).catch(() => {});
}
${workflowEditorScript}
${teamRoutinesScript}
${teamQuestionScript}
${workspaceConversationScript}
setInterval(async()=>{if(busy||refreshing||editing||workflowEditing||routineEditing||!token||document.hidden||!current||!current.active&&!current.routines.some(rule=>rule.status==='scheduled'))return;refreshing=true;try{await loadTeam();}catch(error){report(error.message,true);}finally{refreshing=false;}},2000);
open().catch(error=>report(error.message,true));
</script></body></html>`;
