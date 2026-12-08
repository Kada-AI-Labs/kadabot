// Layout and interaction patterns adapted for Kada's room API and theme from
// suparagent f2ae9d0 (TeamPanel), Codync 9dae3e2 (RoutinesView), and rakazo e64d732
// (RoutineList, SettingsRows), plus OpenMausBot 3aec210 (SettingsPrimitives).
// Each cited reference is Apache-2.0. See the corresponding cankao repository for license and attribution.
import { workflowEditorMarkup,workflowEditorScript,workflowEditorStyle } from './team-workflow-editor.js';
import { teamRoutinesMarkup,teamRoutinesScript } from './team-routines-page.js';
import { teamQuestionScript } from './team-question-page.js';
import { kadaWebTheme } from './web-theme.js';
import { kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceShellStyle } from './workspace-shell.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

export const assistantTeamsPage=String.raw`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>团队 · Kada</title>
<style>
${kadaWebTheme}
${workspaceShellStyle}
${workspaceSettingsStyle}
.team-shell { --window-width: 1460px; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
.settings-shell .team-shell { min-width: 0; min-height: 0; background: var(--inspector-bg); }
.team-toolbar { display: flex; align-items: center; gap: 8px; }
.team-title { flex: 1; display: flex; align-items: center; justify-content: space-between; min-width: 0; gap: 10px; }
.team-title .toolbar { flex: none; padding-inline-end: 0; }
.team-title h1 { min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.team-title-copy { display: flex; align-items: center; min-width: 0; }
.team-title-copy p { margin: 0 0 0 12px; padding-inline-start: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.team-crumb { font-size: 13px; font-weight: 600; white-space: nowrap; }
.team-crumb::before { content: "/"; margin-inline-end: 9px; color: var(--muted); font-weight: 400; }
.team-project { margin-inline-start: auto; min-width: 0; max-width: 50%; padding: 4px 9px; overflow: hidden;
  border: 1px solid var(--line); border-radius: 999px; background: var(--surface); color: var(--muted);
  font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.team-project:empty { display: none; }
#workflow-toolbar { gap: clamp(8px, 1.35vw, 21px); }
#workflow-toolbar .team-title-copy { flex: 1; }
#workflow-toolbar .team-title-copy h1 { flex: none; }
#wf-version { border-inline-start: 1px solid var(--line); }
.wf-view-controls { flex: none; display: flex; align-items: center; gap: 2px; }
.wf-view-controls button { min-width: 34px; padding: 0 6px; }
#wf-zoom-reset { min-width: 58px; font-variant-numeric: tabular-nums; }
@media (max-width: 800px) { #wf-version { display: none; } }
h2 { font-size: 20px; font-weight: 650; margin: 0 0 12px; line-height: 1.3; }
h3 { font-size: 15px; font-weight: 600; margin: 0 0 8px; line-height: 1.4; }
input:not([type=checkbox]), select, textarea { width: 100%; display: block; margin: 6px 0 14px; }
textarea { min-height: 5rem; resize: vertical; }
label { font-weight: 550; }
.team-shell fieldset { border: 0; padding: 0; margin: 0; min-inline-size: 0; background: transparent; }
.team-shell input[type=checkbox] { appearance: auto; -webkit-appearance: checkbox; position: static; flex: none; width: 17px; height: 17px; min-height: 17px; margin: 0; padding: 0; border: initial; border-radius: 3px; background: initial; box-shadow: none; accent-color: var(--brand); transition: none; }
.team-shell input[type=checkbox]::before { content: none; }
.team-shell :is(input:not([type=checkbox]), select, textarea) { min-width: 0; background-color: var(--panel); box-shadow: none; }
.toolbar, .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.toolbar button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.toolbar button .workspace-icon { width: 16px; height: 16px; }
.actions { margin: 10px 0; }
.team-content { min-height: 0; overflow: auto; }
.team-page-header { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.team-page-header p { margin: 3px 0 0; }
.team-page-header .toolbar { padding: 0; }
.layout { display: grid; grid-template-columns: clamp(168px, 18vw, 200px) minmax(0, 1fr); min-width: 0; min-height: 580px;
  border: 1px solid var(--line); border-radius: 14px; background: var(--surface); box-shadow: var(--card-shadow); overflow: hidden; }
.team-body { min-width: 0; min-height: 0; position: relative; }
.team-list { min-height: 0; padding: 13px 9px; border-inline-end: 1px solid var(--line); background: var(--sidebar); }
.team-list-heading { margin: 0 8px 8px; }
.team-list h2 { margin: 0; color: var(--muted); font-size: 12px; font-weight: 600; }
#teams { list-style: none; padding: 0; margin: 0; }
#teams li + li { margin-top: 4px; }
.team-shell #teams button { display: block; width: 100%; min-height: 48px; padding: 8px 9px; text-align: start;
  border: 1px solid transparent; border-radius: 8px; background: transparent; }
.team-shell #teams button[aria-current] { background: var(--brand-soft); color: var(--brand-ink); }
.team-shell #teams button:hover:not(:disabled):not([aria-current]) { background: var(--hover); }
.team-list-name { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; overflow-wrap: anywhere; }
.team-list-meta { display: block; margin-top: 2px; color: var(--muted); font-size: 11px; }
.team-dot { flex: 0 0 7px; height: 7px; border-radius: 50%; background: var(--mint-ink); }
.team-dot[data-tone=attention] { background: var(--amber-ink); }
#empty { margin: 6px 8px; }
.muted { color: var(--muted); overflow-wrap: anywhere; font-size: 13px; }
.team-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 18px 10px; }
.team-heading > div { min-width: 0; overflow-wrap: anywhere; }
.team-heading h2 { margin: 0; font-size: 16px; }
.team-heading p { margin: 3px 0 0; color: var(--amber-ink); }
.team-heading button { flex: none; }
.team-sections { display: flex; gap: 14px; padding-inline: 18px; border-bottom: 1px solid var(--line); }
.team-shell .team-section { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 40px;
  padding: 8px 2px 6px; border: 0; border-bottom: 2px solid transparent; border-radius: 0;
  background: transparent; color: var(--muted); font-size: 13px; }
.team-shell .team-section[aria-selected=true] { border-bottom-color: var(--brand); color: var(--ink); font-weight: 650; }
.team-section:hover { color: var(--ink); }
.team-tab-panel { min-width: 0; padding: 16px 18px 18px; }
.team-tab-panel > * + * { margin-top: 14px; }
.team-badge { display: inline-flex; align-items: center; min-height: 19px; padding: 1px 6px; border-radius: 999px;
  background: var(--panel); color: var(--muted); font-size: 11px; font-weight: 550; line-height: 1.3; }
.team-badge[data-tone=attention] { background: var(--amber-bg); color: var(--amber-ink); }
.team-badge[data-tone=running] { background: var(--mint-bg); color: var(--mint-ink); }
.kpi-grid, .members { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.kpi-grid.work-kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.team-shell .kpi-card { display: block; min-width: 0; padding: 9px 11px; border: 1px solid var(--line);
  border-radius: 9px; background: var(--panel); text-align: start; }
.team-shell button.kpi-card[aria-pressed=true], .team-shell .filter-pills button[aria-pressed=true] {
  background: var(--brand-soft); border-color: var(--brand-border); color: var(--brand-ink); }
.kpi-label { display: block; color: var(--muted); font-size: 12px; }
.kpi-value { display: block; margin-top: 2px; font-size: 20px; line-height: 1.25; font-weight: 650; font-variant-numeric: tabular-nums; }
.members { padding: 0; list-style: none; }
.member-card { min-width: 0; padding: 11px 12px; border: 1px solid var(--line); border-radius: 9px; }
.member-identity, .member-choice { display: flex; align-items: center; gap: 9px; min-width: 0; }
.member-avatar { display: inline-grid; place-items: center; flex: 0 0 34px; height: 34px; border-radius: 50%;
  background: var(--brand-soft); color: var(--brand-ink); font-weight: 650; }
.member-card:nth-child(even) .member-avatar { background: var(--panel); color: var(--muted); }
.member-name { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: 14px; font-weight: 600; }
.member-name small { display: block; margin-top: 2px; font-size: 12px; font-weight: 450; }
.member-meta { margin-inline-start: auto; text-align: end; font-size: 12px; }
.member-actions { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;
  margin-top: 9px; padding-top: 8px; border-top: 1px solid var(--line); }
.member-actions button { font-size: 12px; }
.team-shell .question-link { display: flex; width: 100%; align-items: center; gap: 9px; padding: 9px 11px;
  border: 1px solid var(--line); background: var(--amber-bg); color: var(--amber-ink); text-align: start; }
.question-link strong { margin-inline-end: 6px; }
.question-link .workspace-icon:last-child { margin-inline-start: auto; }
.team-group { min-width: 0; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); overflow: hidden; }
.group-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px;
  border-bottom: 1px solid var(--line); background: var(--panel); }
.group-heading h2 { margin: 0; font-size: 14px; }
.group-heading button { display: inline-flex; align-items: center; gap: 5px; }
.workflow-list button { display: flex; align-items: center; gap: 10px; width: 100%; text-align: start;
  border: 0; border-radius: 0; padding: 11px 12px; background: transparent; }
.workflow-list button + button { border-top: 1px solid var(--line); }
.workflow-list button > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.workflow-list strong, .workflow-list small { display: block; }
.workflow-list small { margin-top: 2px; color: var(--muted); }
.workflow-list > p, #routine-list > p { padding: 12px; margin: 0; }
.choice { display: flex; gap: 9px; align-items: start; font-weight: 400; padding: 8px 0; border-bottom: 1px solid var(--line); }
.team-shell .choice input { margin-top: 4px; }
.choice span { overflow-wrap: anywhere; }
.choice small { display: block; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; gap: 12px; }
.row > label { flex: 1 1 160px; }
#editor { display: grid; grid-template-rows: auto minmax(0, 1fr); width: min(100%, 780px); min-height: 100%; margin-inline: auto; padding: 30px clamp(20px, 3vw, 40px); }
#team-form { display: flex; flex-direction: column; min-width: 0; }
.team-shell #team-fields .kada-preference { grid-template-columns: minmax(100px, 20%) minmax(0, 1fr); padding: 14px 0 22px; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; }
#team-fields h3 { margin-top: 22px; }
#team-fields .kada-preference label { font-size: 14px; }
#team-fields .kada-preference input { margin: 0; min-height: 36px; font-size: 13px; }
#team-form > .actions { position: sticky; bottom: 0; margin: auto 0 0; padding-block: 16px; border-top: 1px solid var(--line); background: var(--surface); }
#team-form > .actions button { min-width: 105px; min-height: 36px; font-size: 13px; }
#members { margin-bottom: 26px; }

.member-choice { min-height: 52px; padding: 8px; border-bottom: 1px solid var(--line); cursor: pointer; }
.member-choice:has(input:checked) { background: var(--brand-soft); }
.team-shell .member-choice input { appearance: none; -webkit-appearance: none; width: 19px; height: 19px; min-height: 19px;
  display: inline-grid; place-items: center; border: 1px solid var(--control-line); border-radius: 5px; background: var(--surface); }
.team-shell .member-choice input:checked { background: var(--brand-ink); color: var(--surface); border-color: var(--brand-ink); }
.team-shell .member-choice input:checked::before { content: "✓"; position: static; width: auto; height: auto; background: none;
  transform: none; font-size: 13px; font-weight: 700; }
.filter-bar, .filter-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.filter-bar { justify-content: space-between; }
.team-shell .filter-pills button { min-height: 28px; padding: 3px 8px; border-radius: 999px; font-size: 12px; }
.team-shell #work-search { width: min(100%, 238px); margin: 0; min-height: 32px; font-size: 13px; }
#work-panel { padding: 0; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); }
#work-panel > summary { padding: 8px 12px; background: var(--panel); color: var(--ink); font-size: 13px; font-weight: 600; }
#work-panel[open] > summary { border-bottom: 1px solid var(--line); }
#work-form { padding: 4px 12px 0; }
#work-form .kada-preference { gap: 8px 16px; padding: 10px 0; border: 0; border-radius: 0; background: transparent; }
#work-form .work-message { display: block; }
#work-form .work-message label { display: block; margin-bottom: 5px; }
#work-form :is(.kada-preference,.row) :is(input, select, textarea) { margin: 0; }
#work-form .row { gap: 8px; padding-top: 7px; }
#work-form .row > label { flex: 1 1 130px; font-size: 13px; }
#work-form .row input { margin-top: 3px; }
#work-form .attach-project { padding: 0; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; }
#work-form .attach-project summary { min-height: 35px; padding: 7px 0; }
#work-form .work-scope-details { margin: 4px 0 8px; padding-inline: 12px; border-color: var(--brand-border); background: var(--inspector-bg); font-size: 13px; }
#work-form #run { min-height: 36px; font-size: 13px; }
#work-scope { margin: 6px 0 0; white-space: pre-wrap; }
#receipt:not(:empty) { margin: 0 12px 10px; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; margin: 8px 0; }
.work-cards { display: grid; gap: 8px; min-width: 0; }
.work-card { min-width: 0; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; overflow-wrap: anywhere; }
.work-card > * + * { margin-top: 8px; }
.work-card time, #messages time { color: var(--muted); font-size: 12px; }
.work-card-header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; }
.work-card-header time { margin-inline-start: auto; }
.work-assignment { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; padding: 6px 8px;
  border-radius: 7px; background: var(--panel); font-size: 12px; }
.work-log, #history { padding: 0; border: 0; background: transparent; }
.work-log > summary, #history > summary { color: var(--muted); font-size: 12px; }
.work-log > pre, .work-log .work-event, #messages { padding-inline: 8px; }
.work-event { padding-block: 7px; border-top: 1px solid var(--line); }
.work-event pre { margin: 4px 0; }
.work-event time { display: block; }
#older { margin: 8px; }
.card { margin: 0; padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px;
  background: var(--amber-bg); overflow-wrap: anywhere; }
.card + .card { margin-top: 8px; }
.card h3 { margin-bottom: 5px; }
.team-question h3 { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 3px 10px; }
.team-question h3 small { color: var(--amber-ink); }
.team-question .question-text { margin: 6px 0; font-weight: 600; white-space: pre-wrap; }
.team-question textarea { margin-bottom: 8px; }
.team-question .actions:last-child { margin: 6px 0 0; }
.routine-layout { min-width: 0; }
.team-shell #routine-list, .team-shell #routine-history { padding: 0; border: 0; border-radius: 0; background: transparent; }
.routine-row + .routine-row { border-top: 1px solid var(--line); }
.routine-row-main { display: flex; align-items: center; gap: 4px; }
.routine-row[data-selected] .routine-row-main { background: var(--brand-soft); color: var(--brand-ink); }
.routine-select { display: flex; align-items: center; flex: 1; min-width: 0; gap: 13px; line-height: 1.35; text-align: start; }
#routine-list .routine-select { border: 0; background: transparent; padding: 12px; }
.routine-select strong { font-size: 14px; font-weight: 550; }
.routine-select strong, .routine-select small { display: block; overflow-wrap: anywhere; }
.routine-select small { margin-top: 3px; color: var(--muted); }
.routine-row button.routine-switch { appearance: none; position: relative; display: inline-flex; align-items: center;
  width: 44px; min-height: 44px; height: 44px; flex: 0 0 44px; padding: 0; margin-right: 8px; border: 0; border-radius: var(--control-radius); background: transparent; }
.routine-switch::after { content: ""; position: absolute; right: 3px; top: calc(50% - 11px); width: 38px; height: 22px; border: 1px solid var(--control-line); border-radius: 999px; background: var(--panel); }
.routine-switch::before { content: ""; position: absolute; z-index: 1; right: 20px; top: calc(50% - 8px); width: 16px; height: 16px; border-radius: 50%; background: var(--ink); box-shadow: 0 1px 3px var(--line); transition: transform .15s ease; }
.routine-switch[aria-checked=true]::after { background: var(--brand); border-color: var(--brand); }
.routine-switch[aria-checked=true]::before { transform: translateX(15px); background: var(--surface); }
@media (prefers-reduced-motion: reduce) { .routine-switch::before { transition: none; } }
#routine-form, #routine-detail { padding: 12px; border: 0; border-top: 1px solid var(--line); border-radius: 0; background: transparent; }
#routine-form .kada-preference { padding-inline: 0; border-width: 0 0 1px; border-radius: 0; background: transparent; }
#routine-form .kada-preference :is(input, select, textarea) { margin: 0; }
#routine-detail dl { margin: 15px 0; }
#routine-detail .kada-preference { grid-template-columns: minmax(83px, 27%) minmax(0, 1fr); padding: 12px 0; border-width: 0 0 1px; border-radius: 0; background: transparent; font-size: 14px; }
#routine-detail .kada-preference:last-child { border-bottom: 0; }
#routine-pending { margin: 12px; background: var(--amber-bg); }
.routine-watch-settings { margin: 18px 0; background: var(--inspector-bg); }
#routine-detail dd { margin: 0; overflow-wrap: anywhere; }
#edit-routine { background: var(--tint); border-color: var(--line); }
#r-scope { margin: 5px 0 0; }
#status { margin: 0; padding: 8px 30px; position: sticky; bottom: 0; z-index: 1; background: var(--toolbar);
  border-top: 1px solid var(--line); color: var(--muted); overflow-wrap: anywhere; }
#status:empty { display: none; }
#status.error { color: var(--error); }

.team-shell #routine-history { padding: 12px; border-top: 1px solid var(--line); }
${workflowEditorStyle}
.workspace-settings .team-shell { grid-template-columns: minmax(0, 1fr); }
.team-setup { width: min(100%, 560px); margin: 36px auto; padding: 36px 24px; text-align: center; }
.team-setup > .workspace-icon { display: block; width: 48px; height: 48px; padding: 11px; margin: 0 auto 16px;
  border: 1px solid var(--line); border-radius: 12px; background: var(--panel); color: var(--muted); }
.team-setup h2 { margin: 0 0 8px; font-size: 18px; }
.team-setup p { margin: 0 auto; color: var(--muted); font-size: 13px; line-height: 1.7; text-wrap: balance; }
.team-setup .actions { justify-content: center; margin: 18px 0 0; }
.workspace-settings .team-content:has(#workflow-editor:not([hidden])) { max-width: none; padding: 0; }
.layout:has(#workflow-editor:not([hidden])) { grid-template-columns: minmax(0, 1fr); min-height: 0; height: 100%;
  border: 0; border-radius: 0; box-shadow: none; }
.layout:has(#workflow-editor:not([hidden])) .team-list { display: none; }
@media (min-width: 801px) {
  .team-body:has(#workflow-editor:not([hidden])) { display: flex; flex-direction: column; overflow: hidden; }
  .team-shell #workflow-editor { flex: 1; min-width: 0; min-height: 0; }
  .team-shell .wf-layout > div { min-height: 0; }
}
@media (max-width: 900px) {
  .layout { grid-template-columns: minmax(0, 1fr); min-height: 0; }
  .team-list { border-inline-end: 0; border-bottom: 1px solid var(--line); }
  #teams { display: flex; gap: 4px; overflow-x: auto; padding: 2px; }
  #teams li, #teams li + li { flex: none; min-width: 120px; max-width: 220px; margin: 0; }
}
@media (max-width: 680px) {
  .settings-shell .team-shell { height: auto; min-height: 100dvh; overflow: visible; grid-template-rows: auto auto; }
  .team-content { overflow: visible; }
  #workflow-toolbar { flex-wrap: wrap; }
  #workflow-toolbar .toolbar { flex: 1 1 auto; }
  #workflow-toolbar .team-title-copy { flex-basis: 100%; }
  .team-heading, .team-sections, .team-tab-panel { padding-inline: 12px; }
  .team-sections { gap: 9px; }
  .team-shell .team-section { flex: 1; flex-wrap: wrap; gap: 3px; padding-inline: 0; font-size: 12px; }
  .members, .kpi-grid.work-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  #editor { padding: 20px 12px; }
  .team-shell #team-fields .kada-preference { grid-template-columns: minmax(0, 1fr); }
  #team-fields .kada-preference input { min-height: 44px; font-size: 16px; }
}
@media (max-width: 370px) { .members { grid-template-columns: minmax(0, 1fr); } }
</style></head><body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}${workspaceIcons}
${settingsProductRailMarkup({ panel: 'teams', includeBaseIcons: false, includeBrandSymbol: false })}
<svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol id="i-team-members" viewBox="0 0 24 24"><circle cx="9" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2H2zM16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5v2h-4"/></symbol>
  <symbol id="i-team-flow" viewBox="0 0 24 24"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M8 5h5v7m-5 7h5v-7h3"/></symbol>
  <symbol id="i-team-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></symbol>
  <symbol id="i-team-work" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/></symbol>
  <symbol id="i-team-chevron" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>

</svg>
<main class="kada-window workspace-frame settings-window team-shell">
<header class="kada-titlebar workspace-toolbar team-toolbar">
  <a class="settings-back" href="/workbench?view=settings">← 返回设置</a>
  <div class="team-title" id="team-toolbar"><span class="team-crumb" aria-current="page">团队</span><span class="team-project" id="workspace"></span></div>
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
</header>
<div class="team-content settings-content">
<header class="team-page-header" id="team-page-header">
  <div><h1 class="settings-page-title">团队</h1><p class="muted">管理协作成员、派活、流程和日程。</p></div>
  <div class="toolbar"><button id="refresh" type="button" disabled>${workspaceIcon('refresh')}刷新</button><button id="create" class="primary" type="button" disabled>${workspaceIcon('add')}新建团队</button></div>
</header>
<div class="layout">
<aside class="team-list" aria-label="团队列表">
  <div hidden>
    ${workspaceNavigation('teams')}
    <section class="workspace-project" aria-label="项目会话">
      <p class="workspace-project-name">${workspaceIcon('folder')}<span id="team-nav-project"></span></p>
      <nav class="workspace-threads" id="team-threads" aria-label="最近会话" hidden></nav>
      <nav id="settings-threads" hidden></nav>
    </section>
  </div>
  <div class="team-list-heading"><h2>已创建团队</h2></div>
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
<section id="detail" aria-labelledby="team-name" hidden>
  <header class="team-heading">
    <div><h2 id="team-name"></h2><p id="team-state" class="muted" hidden></p></div>
    <button id="edit" type="button">编辑团队</button>
  </header>
  <div id="team-tabs" class="team-sections" role="tablist" aria-label="团队功能">
    <button id="team-members" class="team-section" type="button" role="tab" aria-controls="member-panel" aria-selected="true">成员 <span id="member-tab-count" class="team-badge"></span></button>
    <button id="team-dispatch" class="team-section" type="button" role="tab" aria-controls="work-tab" aria-selected="false" tabindex="-1">工作与派活 <span id="work-count" class="team-badge"></span></button>
    <button id="team-workflows" class="team-section" type="button" role="tab" aria-controls="flow-tab" aria-selected="false" tabindex="-1">流程与日程 <span id="workflow-count" class="team-badge"></span></button>
  </div>
  <section id="member-panel" class="team-tab-panel" role="tabpanel" aria-labelledby="team-members" tabindex="0">
    <div class="kpi-grid">
      <div class="kpi-card"><span class="kpi-label">团队成员</span><strong id="member-count" class="kpi-value"></strong></div>
      <div class="kpi-card"><span class="kpi-label">已加载派活</span><strong id="total-work-count" class="kpi-value"></strong></div>
      <div class="kpi-card"><span class="kpi-label">待你处理</span><strong id="pending-count" class="kpi-value"></strong></div>
    </div>
    <button id="team-questions" class="question-link" type="button" aria-controls="work-tab" hidden>${workspaceIcon('team-work')}<span><strong id="pending-work-title"></strong><small id="pending-work-note"></small></span>${workspaceIcon('team-chevron')}</button>
    <ul id="current-members" class="members" aria-label="团队成员"></ul>
  </section>
  <section id="work-tab" class="team-tab-panel" role="tabpanel" aria-labelledby="team-dispatch" tabindex="0" hidden>
    <div id="work-kpis" class="kpi-grid work-kpis" aria-label="工作状态" role="group"></div>
    <div class="filter-bar">
      <div id="work-filters" class="filter-pills" aria-label="筛选工作状态" role="group"></div>
      <input id="work-search" type="search" aria-label="筛选任务或成员" placeholder="筛选任务或成员…">
    </div>
    <details id="work-panel" class="kada-disclosure"><summary>＋ 发起派活</summary><form id="work-form"><fieldset id="work-fields" class="settings-fields">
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

    <div id="decisions" hidden></div>
    <div id="work-cards" class="work-cards"></div>
    <p id="work-empty" class="muted" hidden></p>
    <details id="history" class="kada-disclosure">
      <summary>团队活动记录</summary>
      <div id="messages"></div>
      <button id="older" type="button" hidden>加载更早记录</button>
    </details>
  </section>
  <section id="flow-tab" class="team-tab-panel" role="tabpanel" aria-labelledby="team-workflows" tabindex="0" hidden>
    <section id="workflow-panel" class="team-group" aria-labelledby="workflow-panel-title">
      <header class="group-heading"><h2 id="workflow-panel-title">协作流程</h2><button id="new-workflow" type="button">${workspaceIcon('add')}新建流程</button></header>
      <div id="workflow-list" class="workflow-list"></div>
    </section>
    ${teamRoutinesMarkup}
  </section>
</section>
<section id="intro" class="team-setup" hidden>${workspaceIcon('team-members')}<h2 id="intro-title">还没有团队</h2><p id="intro-note">创建一个团队，让助手协作完成工作。</p><div class="actions"><button id="setup-assistants" type="button" hidden>管理项目助手</button><button id="intro-create" class="primary" type="button">新建团队</button></div></section>
<p id="status" role="status" aria-live="polite">正在载入团队…</p>
</div></div></div>
</main><script nonce="__TEAMS_NONCE__">${settingsSidebarScript}
const el=id=>document.getElementById(id),key='kada-assistant-teams-session';
let token,state,current,editing,pending,workPending,selectedId='',busy=false,refreshing=false,viewVersion=0,decisionSignature='',historyRows=[],runRows=new Map(),cursor;
let teamView='members', teamListSignature='', memberSignature='', workListSignature='', workFilter='all';
const teamDetails=new Map();
const workStatuses=[['attention','待处理'],['running','进行中'],['waiting','排队中'],['finished','已结束']];
const teamTabs=[['members','team-members','member-panel'],['dispatch','team-dispatch','work-tab'],['workflow','team-workflows','flow-tab']];
let decisionCards=[];
const leave=()=>{if(busy)return false;if(editing||workflowEditing||routineEditing){report('先保存或取消当前编辑。',true);return false;}return true;};
document.querySelectorAll('.product-rail a[href], .settings-nav-item[href], .team-shell .settings-back').forEach(link=>{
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
function pendingDecisions(team){
  return team.questions.length+team.workflowApprovals.length+team.browserRequests.length
    +team.actionApprovals.filter(action=>['pending','dispatching','uncertain'].includes(action.status)).length;
}
function renderList(){
  const teams=state.teams.map(team=>{
    return {id:team.id,title:team.title,members:team.members.length,...teamDetails.get(team.id)};
  });
  const signature=JSON.stringify([selectedId,teams]);
  if(signature===teamListSignature)return;
  const focusId=el('teams').contains(document.activeElement)?document.activeElement.dataset.teamId:undefined;
  teamListSignature=signature;
  el('teams').replaceChildren();
  el('empty').hidden=teams.length>0;
  for(const team of teams){
    const row=node('li'),button=node('button'),name=node('span',team.title,'team-list-name');
    button.type='button';
    button.dataset.teamId=team.id;
    if(team.tone){
      const dot=node('span',undefined,'team-dot');
      dot.dataset.tone=team.tone;
      dot.setAttribute('role','img');
      dot.setAttribute('aria-label',team.tone==='attention'?'有待处理事项':'有工作进行中');
      name.append(dot);
    }
    const counts=team.members+' 成员'+(team.workflows===undefined?'':' · '+team.workflows+' 流程');
    button.append(name,node('span',counts,'team-list-meta'));
    if(team.id===selectedId)button.setAttribute('aria-current','true');
    button.addEventListener('click',()=>void perform(async()=>{
      if(editing||workflowEditing||routineEditing)throw new Error('先保存或取消当前编辑。');
      if(team.id!==selectedId)await loadTeam(true,team.id);
    }));
    row.append(button);
    el('teams').append(row);
    if(team.id===focusId)button.focus({preventScroll:true});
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
  teamView=view;
  el('detail').hidden=false;
  for(const [name,tabId,panelId] of teamTabs){
    const selected=name===view,tab=el(tabId);
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    el(panelId).hidden=!selected;
  }
}
function showWorkflowEditor(show){
  el('workflow-editor').hidden=el('workflow-toolbar').hidden=!show;
  el('team-toolbar').hidden=el('team-page-header').hidden=show;
  if(show)el('detail').hidden=el('intro').hidden=true;
}
function beginEdit(create=false){
  if(workflowEditing||routineEditing){report('先保存或取消当前编辑。',true);return;}
  editing={id:create?undefined:current.id,revision:create?undefined:current.revision,members:create?[]:current.members};
  pending=undefined;el('editor-title').textContent=create?'新建团队':'编辑团队';
  el('title').value=create?'':current.title;
  el('editor').hidden=el('team-toolbar').hidden=false;
  el('detail').hidden=el('intro').hidden=true;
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
  const previousNotes=new Map(decisionCards.flatMap(card=>Array.from(card.querySelectorAll('textarea[data-approval]'))).map(field=>[field.dataset.approval,field]));
  const container=el('decisions');container.replaceChildren();
  renderRoomQuestions(container);
  for(const approval of current.workflowApprovals){
    const card=node('div',undefined,'card');
    card.dataset.turnId=approval.turnId;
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
    const card=node('div',undefined,'card');card.dataset.turnId=question.turnId;card.append(node('h3','浏览器请求 · '+question.name),node('p',question.text),node('p','密码和验证码请在原浏览器中输入。','muted'));
    const actions=node('div',undefined,'actions');
    for(const [title,action] of [['接管原浏览器','takeover'],['回交并继续','continue'],['拒绝此步骤','decline']])actionButton(actions,title,async()=>{
      await request(roomPath()+'/browser-requests/'+question.turnId+'/'+question.questionId,'POST',{action});await loadTeam();
      report(action==='takeover'?'已请求接管，请在原浏览器完成操作后回交。':'已记录原浏览器答复。');
    });
    card.append(actions);container.append(card);
  }
  decisionCards=Array.from(container.children);
}
const messageRoles={user:'工作请求',assistant:'成员答复',handoff:'交接',attachment:'文件',decision:'你的决定'};
const workDateFormat=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
function workTime(at){
  const date=new Date(at),time=node('time',workDateFormat.format(date));
  time.dateTime=date.toISOString();
  return time;
}
function renderAttachments(parent,message){
  for(const attachment of message.attachments||[])actionButton(parent,'下载 '+attachment.name,async()=>{
    const blob=await request(roomPath()+'/attachments/'+message.id+'/'+attachment.id,'GET',undefined,true);
    const url=URL.createObjectURL(blob),link=node('a');link.href=url;link.download=attachment.name;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);report('已将原群组文件交给浏览器下载。');
  });
}
function workEvent(message){
  const event=node('article',undefined,'work-event');
  const name=message.toName?message.name+' → '+message.toName:message.name;
  event.append(workTime(message.at),node('strong',(messageRoles[message.role]||message.role)+' · '+name),node('pre',message.text));
  renderAttachments(event,message);
  return event;
}
function workGroup(status){
  if(status==='waiting_user')return 'attention';
  if(status==='running')return 'running';
  if(status==='queued')return 'waiting';
  return status?'finished':'';
}
function workDisclosure(parent,id,label,openSections){
  const details=node('details',undefined,'kada-disclosure work-log');
  details.dataset.section=id;
  details.open=openSections.has(id);
  details.append(node('summary',label));
  parent.append(details);
  return details;
}
function renderWorkCard(requestMessage,run,events,decisions,openSections){
  const id=requestMessage.requestId;
  const status=current.active?.requestId===id?current.status:run?.status||requestMessage.status;
  const card=node('article',undefined,'work-card'),head=node('header',undefined,'work-card-header');
  const group=decisions.length?'attention':workGroup(status);
  card.dataset.workGroup=group;
  const statusText=run?.stop&&!run.stop.confirmed?'正在停止':decisions.length?'待你处理':labels[status]||status;
  const badge=node('span',statusText||'工作请求','team-badge');
  badge.dataset.tone=group;
  head.append(badge,workTime(requestMessage.at));
  card.append(head,node('pre',requestMessage.text));
  const assignment=node('div',undefined,'work-assignment');
  const handoff=events.findLast(event=>event.role==='handoff'&&event.toName);
  if(handoff)assignment.append(node('span',handoff.name),node('span','→'),node('strong',handoff.toName));
  else assignment.append(node('span','指派给'),node('strong',requestMessage.name));
  card.append(assignment);
  const workflow=run?.workflow,flow=workflow&&current.workflows.find(item=>item.id===workflow.id);
  if(flow)assignment.append(node('span',flow.title,'muted'));
  if(decisions.length){
    const inline=node('div');
    inline.append(...decisions);
    card.append(inline);
  }
  if(run?.summary)workDisclosure(card,id+'/result','查看执行结果',openSections).append(node('pre',run.summary));
  if(workflow){
    const log=workDisclosure(card,id+'/workflow','流程进度 · 第 '+(workflow.step+1)+' / '+workflow.total+' 步',openSections);
    for(const result of workflow.results){
      const row=node('div',undefined,'work-event');
      row.append(node('strong',result.title+(result.visit?' · 第 '+result.visit+' 次访问':'')),node('pre',result.summary));
      if(result.route)row.append(node('pre',JSON.stringify(result.route,null,2)));
      log.append(row);
    }
  }
  if(events.length){
    const log=workDisclosure(card,id+'/history','活动记录 · '+events.length,openSections);
    log.append(...events.map(workEvent));
  }
  const canStop=run&&!run.stop&&['running','queued','waiting_user'].includes(run.status);
  if(requestMessage.attachments?.length||canStop){
    const actions=node('div',undefined,'actions');
    renderAttachments(actions,requestMessage);
    if(canStop){
      actionButton(actions,'停止这次工作',async()=>{
        const teamId=current.id,path='/teams/'+encodeURIComponent(teamId)+'/work/'+encodeURIComponent(run.requestId)+'/stop';
        await request(path,'POST',{version:run.controlVersion,requestId:'page-stop-'+run.controlVersion});
        if(selectedId===teamId)await loadTeam();report('已停止选定工作；其他工作继续，已发生的效果保留。');
      });
    }
    card.append(actions);
  }
  return card;
}
function applyWorkFilters(){
  const query=el('work-search').value.trim().toLowerCase();
  let visible=0;
  for(const card of el('work-cards').children){
    card.hidden=!(workFilter==='all'||card.dataset.workGroup===workFilter)||!card.textContent.toLowerCase().includes(query);
    if(!card.hidden)visible++;
  }
  for(const card of el('decisions').children){
    card.hidden=!(workFilter==='all'||workFilter==='attention')||!card.textContent.toLowerCase().includes(query);
    if(!card.hidden)visible++;
  }
  el('decisions').hidden=Array.from(el('decisions').children).every(card=>card.hidden);
  const empty=el('work-empty');
  empty.hidden=visible>0;
  empty.textContent=query||workFilter!=='all'?'没有匹配的工作。':'暂无已加载的派活。';
  for(const button of document.querySelectorAll('[data-work-filter]')){
    button.setAttribute('aria-pressed',String(button.dataset.workFilter===workFilter));
  }
}
function selectWorkFilter(filter){
  workFilter=filter;
  applyWorkFilters();
}
function setupWorkFilters(){
  for(const [key,label] of [['all','全部'],...workStatuses]){
    const pill=node('button',label);
    pill.type='button';
    pill.dataset.workFilter=key;
    pill.addEventListener('click',()=>selectWorkFilter(key));
    el('work-filters').append(pill);
    if(key==='all')continue;
    const card=node('button',undefined,'kpi-card');
    card.type='button';
    card.dataset.workFilter=key;
    const value=node('strong','0','kpi-value');
    value.id='work-status-'+key;
    card.append(node('span',label,'kpi-label'),value);
    card.addEventListener('click',()=>selectWorkFilter(workFilter===key?'all':key));
    el('work-kpis').append(card);
  }
  el('work-search').addEventListener('input',applyWorkFilters);
}
function renderMessages(){
  const cards=el('work-cards'),unmatched=el('decisions'),messages=el('messages');
  el('older').hidden=!cursor;
  const signature=JSON.stringify([selectedId,current.active?.requestId,current.status,decisionSignature,current.workflows,historyRows,Array.from(runRows.values())]);
  if(signature===workListSignature)return;
  workListSignature=signature;
  const focused=document.activeElement;
  const openSections=new Set(Array.from(cards.querySelectorAll('details[open]'),details=>details.dataset.section));
  const eventsByRequest=new Map();
  for(const message of historyRows){
    if(!eventsByRequest.has(message.requestId))eventsByRequest.set(message.requestId,[]);
    eventsByRequest.get(message.requestId).push(message);
  }
  const decisionsByRequest=Map.groupBy(decisionCards,card=>card.dataset.turnId);
  const requests=historyRows.filter(message=>message.role==='user').reverse();
  const rendered=requests.map(message=>{
    const id=message.requestId,decisions=decisionsByRequest.get(id)||[];
    const events=eventsByRequest.get(id).filter(event=>event.role!=='user');
    eventsByRequest.delete(id);
    decisionsByRequest.delete(id);
    return renderWorkCard(message,runRows.get(id),events,decisions,openSections);
  });
  cards.replaceChildren(...rendered);
  unmatched.replaceChildren(...Array.from(decisionsByRequest.values()).flat());
  // Keep the full transcript accessible even when work cards are filtered.
  messages.replaceChildren(...historyRows.map(workEvent));
  if(!historyRows.length)messages.append(node('p','暂无团队动态。','muted'));

  const counts=new Map(workStatuses.map(([key])=>[key,0]));
  counts.set('attention',unmatched.childElementCount);
  for(const card of rendered){
    const key=card.dataset.workGroup;
    if(counts.has(key))counts.set(key,counts.get(key)+1);
  }
  for(const [key,count] of counts)el('work-status-'+key).textContent=count;
  el('total-work-count').textContent=requests.length;
  const badge=el('work-count');
  badge.textContent=decisionCards.length?decisionCards.length+' 待处理':requests.length;
  badge.dataset.tone=decisionCards.length?'attention':'';
  applyWorkFilters();
  if((cards.contains(focused)||unmatched.contains(focused))&&!focused.closest('[hidden]'))focused.focus({preventScroll:true});
}
function renderMembers(){
  const active=current.active;
  const signature=JSON.stringify([current.id,current.members,current.control,active?.memberId,active?.revision,active?.workspace,current.status]);
  if(signature===memberSignature)return;
  memberSignature=signature;
  el('current-members').replaceChildren(...current.members.map(member=>{
    const row=node('li',undefined,'member-card'),workspace=member.workspace||current.workspace;
    const identity=node('div',undefined,'member-identity'),name=node('span',member.name,'member-name');
    const meta=node('small',workspace===state.workspace?'当前项目':'跨项目 · '+displayMemberWorkspace(workspace),'muted');
    meta.title=workspace;
    name.append(meta);
    identity.append(memberAvatar(member.name),name);
    const actions=node('div',undefined,'member-actions'),button=node('button','派活给此成员');
    if(active?.memberId===member.id&&active.revision===member.revision&&(active.workspace||current.workspace)===workspace){
      const badge=node('span',labels[current.status],'team-badge');
      badge.dataset.tone=workGroup(current.status);
      actions.append(badge);
    }
    button.type='button';
    button.disabled=current.control!=='active';
    button.addEventListener('click',()=>{
      if(!leave())return;
      report('');
      showTeamView('dispatch');
      const target=el('target'),value='member:'+member.id;
      if(target.value!==value)el('scope-confirm').checked=false;
      target.value=value;
      renderScope();
      el('work-panel').open=true;
      el('work-scope').closest('details').open=!el('scope-label').hidden;
      el('message').focus();
    });
    actions.append(button);
    row.append(identity,actions);
    return row;
  }));
}
function renderTeam(reset=false){
  el('editor').hidden=el('intro').hidden=true;
  el('team-name').textContent=current.title;
  const teamStatus=current.control==='active'?'':labels[current.control]||current.control;
  el('team-state').textContent=teamStatus;
  el('team-state').hidden=!teamStatus;
  el('member-count').textContent=el('member-tab-count').textContent=current.members.length;
  el('workflow-count').textContent=current.workflows.length+current.routines.length;
  renderMembers();
  renderTargets(reset);
  renderWorkflowCatalog();
  renderRoutines();
  renderDecisions();
  const decisionCount=decisionCards.length;
  el('pending-count').textContent=decisionCount;
  el('team-questions').hidden=!decisionCount;
  el('pending-work-title').textContent=decisionCount+' 项需要你处理';
  el('pending-work-note').textContent='查看待处理工作';
  renderMessages();
  renderList();
  showTeamView(reset?'members':teamView);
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
  const tone=pendingDecisions(view)||view.status==='waiting_user'?'attention':view.status==='running'?'running':'';
  teamDetails.set(view.id,{workflows:view.workflows.length,tone});
  if(reset){
    workPending=undefined;selectedRoutineId='';workFilter='all';
    el('work-search').value='';el('history').open=false;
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
  el('create').disabled=el('refresh').disabled=false;
  el('intro').hidden=Boolean(editing||selectedId);
  const missing = state.assistants.length < 2;
  el('intro-title').textContent = missing ? '先准备两位助手' : state.teams.length ? '选择一个团队' : '还没有团队';
  el('intro-note').textContent = missing ? '团队需要至少两位可选助手。先创建助手，再回来选择成员。' : '创建一个团队，让助手协作完成工作。';
  el('setup-assistants').hidden = !missing;
  el('intro-create').hidden = missing;
  renderList();
  if(editing)renderPicker(picked);else if(selectedId)await loadTeam();
}
for(const id of ['create','intro-create'])el(id).addEventListener('click',()=>{
  if(busy)return;
  if(editing||workflowEditing||routineEditing){report('先保存或取消当前修改。',true);return;}
  if(state.assistants.length < 2) {
    if(selectedId)report('请先在我的助手中准备两位可选助手。',true);
    else el('setup-assistants').focus();
    return;
  }
  beginEdit(true);
});
el('setup-assistants').addEventListener('click',()=>void perform(async()=>{const link=await request('/assistants-link','POST',{});location.assign(link.url);}));
setupWorkFilters();
for(const [view,tabId] of teamTabs){
  el(tabId).addEventListener('click',()=>{
    if(!leave())return;
    report('');
    showTeamView(view);
  });
}
el('team-tabs').addEventListener('keydown',event=>{
  const index=teamTabs.findIndex(([,id])=>id===event.target.id);
  if(index<0)return;
  const last=teamTabs.length-1,previous=(index+last)%teamTabs.length,next=(index+1)%teamTabs.length;
  const destination={ArrowLeft:previous,ArrowRight:next,Home:0,End:last}[event.key];
  if(destination===undefined)return;
  event.preventDefault();
  if(!leave())return;
  const [view,tabId]=teamTabs[destination];
  showTeamView(view);
  el(tabId).focus();
});
el('team-questions').addEventListener('click',()=>{
  if(!leave())return;
  report('');
  el('work-search').value='';
  selectWorkFilter('attention');
  showTeamView('dispatch');
  const pending=el('work-tab').querySelector('#decisions:not([hidden]) :is(button,textarea), .work-card[data-work-group=attention]:not([hidden]) .card :is(button,textarea)');
  (pending||el('work-tab')).focus();
});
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
open().then(()=>report('')).catch(error=>report(error.message,true));
</script></body></html>`;
