// Layout and interaction patterns adapted for Kada's room API and theme from
// suparagent f2ae9d0 (TeamPanel), Codync 9dae3e2 (RoutinesView), and rakazo e64d732
// (RoutineList, SettingsRows), plus OpenMausBot 3aec210 (SettingsPrimitives).
// Each cited reference is Apache-2.0. See the corresponding cankao repository for license and attribution.
// The topology keeps the existing room dispatch handler and shared provider/appearance assets;
// its DOM-measured curves describe presentation, without changing workflow routing.
import { workflowEditorMarkup,workflowEditorScript,workflowEditorStyle } from './team-workflow-editor.js';
import { teamRoutinesMarkup,teamRoutinesScript } from './team-routines-page.js';
import { teamQuestionScript } from './team-question-page.js';
import { kadaWebTheme } from './web-theme.js';
import { kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcon, workspaceIcons, workspaceNavigation, workspaceShellStyle } from './workspace-shell.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { providerBrandIcons, providerBrandStyle, providerBrandIconScript } from './provider-brand-icons.js';
import { assistantAppearanceUi } from './assistant-appearance-ui.js';
import { masterDetailSurface, settingsEmptyCard, settingsPageHeader } from './settings-components.js';

export const assistantTeamsPage=String.raw`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>团队 · Kada</title>
<style>
${kadaWebTheme}
${workspaceShellStyle}
${workspaceSettingsStyle}
${providerBrandStyle}
.team-shell { --window-width: 1460px; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
.settings-shell .team-shell { min-width: 0; min-height: 0; background: var(--inspector-bg); }
.team-toolbar { display: flex; align-items: center; gap: var(--settings-space-2); }
.team-title { flex: 1; display: flex; align-items: center; justify-content: space-between; min-width: 0; gap: var(--settings-space-2); }
.team-title .toolbar { flex: none; padding-inline-end: 0; }
.team-title h1 { min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.team-title-copy { display: flex; align-items: center; min-width: 0; }
.team-title-copy p { margin: 0 0 0 var(--settings-space-3); padding-inline-start: var(--settings-space-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.team-crumb { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; white-space: nowrap; }
.team-crumb::before { content: "/"; margin-inline-end: 9px; color: var(--muted); font-weight: 400; }
.team-project { margin-inline-start: auto; min-width: 0; max-width: 50%; padding: var(--settings-space-1) var(--settings-space-2); overflow: hidden;
  border: 1px solid var(--line); border-radius: var(--settings-radius-pill); background: var(--surface); color: var(--muted);
  font-size: var(--settings-font-caption);line-height:var(--line-caption); text-overflow: ellipsis; white-space: nowrap; }
.team-project:empty { display: none; }
#workflow-toolbar { gap: clamp(var(--settings-space-2), 1.35vw, var(--settings-space-5)); }
#workflow-toolbar .team-title-copy { flex: 1; }
#workflow-toolbar .team-title-copy h1 { flex: none; }
#wf-version { border-inline-start: 1px solid var(--line); }
.wf-view-controls { flex: none; display: flex; align-items: center; gap: var(--settings-space-1); }
.wf-view-controls button { min-width: 34px; padding: 0 var(--settings-space-1); }
#wf-zoom-reset { min-width: 58px; font-variant-numeric: tabular-nums; }
@media (max-width: 800px) { #wf-version { display: none; } }
h2 { font-size: var(--settings-font-title); font-weight: 650; margin: 0 0 var(--settings-space-3); line-height:var(--line-title); }
h3 { font-size: var(--settings-font-section); font-weight: 600; margin: 0 0 var(--settings-space-2); line-height:var(--line-section); }
input:not([type=checkbox]), select, textarea { width: 100%; display: block; margin: var(--settings-space-1) 0 var(--settings-space-3); }
textarea { min-height: 5rem; resize: vertical; }
label { font-weight: 550; }
.team-shell fieldset { border: 0; padding: 0; margin: 0; min-inline-size: 0; background: transparent; }
.team-shell input[type=checkbox] { appearance: auto; -webkit-appearance: checkbox; position: static; flex: none; width: 17px; height: 17px; min-height: 17px; margin: 0; padding: 0; border: initial; border-radius: 3px; background: initial; box-shadow: none; accent-color: var(--brand); transition: none; }
.team-shell input[type=checkbox]::before { content: none; }
.team-shell :is(input:not([type=checkbox]), select, textarea) { min-width: 0; background-color: var(--panel); box-shadow: none; }
.toolbar, .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--settings-space-2); }
.toolbar button { display: inline-flex; align-items: center; justify-content: center; gap: var(--settings-space-1); }
.toolbar button .workspace-icon { width: 16px; height: 16px; }
.actions { margin: var(--settings-space-2) 0; }
.team-content { min-height: 0; overflow: auto; }
.team-shell .layout.settings-split { grid-template-columns:var(--settings-list-width) minmax(0,1fr); }
.team-body { min-width: 0; min-height: 0; position: relative; }
.team-list-heading { margin: 0 var(--settings-space-2) var(--settings-space-2); }
.team-shell .team-list-heading button { display: flex; align-items: center; gap: var(--settings-space-2); width: 100%; border: 0; background: transparent; text-align: start; }
.team-list-heading .workspace-icon { width: 16px; height: 16px; }
#teams { list-style: none; padding: 0; margin: 0; }
.team-shell #teams button { display:block;width:100%;min-height:52px;padding:11px 16px;text-align:start;
  border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent; }
.team-shell #teams button[aria-current] { background: var(--brand-soft); color: var(--brand-ink); }
.team-shell #teams button:hover:not(:disabled):not([aria-current]) { background: var(--hover); }
.team-list-name { display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-2); font-size: var(--settings-font-control);line-height:var(--line-control); overflow-wrap: anywhere; }
.team-list-meta { display: block; margin-top: var(--settings-space-1); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.team-dot { flex: 0 0 7px; height: 7px; border-radius: 50%; background: var(--mint-ink); }
.team-dot[data-tone=attention] { background: var(--amber-ink); }
#empty { margin: var(--settings-space-1) var(--settings-space-2); }
.muted { color: var(--muted); overflow-wrap: anywhere; font-size: var(--settings-font-control);line-height:var(--line-control); }
.team-heading { display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-2); padding: var(--settings-space-3) var(--settings-space-4) var(--settings-space-2); }
.team-heading > div { min-width: 0; overflow-wrap: anywhere; }
.team-heading h2 { margin: 0; font-size: var(--settings-font-section);line-height:var(--line-section); }
.team-heading p { margin: var(--settings-space-1) 0 0; color: var(--amber-ink); }
.team-heading button { flex: none; }
.team-sections { display: flex; gap: var(--settings-space-3); padding-inline: var(--settings-space-4); border-bottom: 1px solid var(--line); }
.team-shell .team-section { display: inline-flex; align-items: center; justify-content: center; gap: var(--settings-space-1); min-height: 40px;
  padding: var(--settings-space-2) var(--settings-space-1) var(--settings-space-1); border: 0; border-bottom: 2px solid transparent; border-radius: 0;
  background: transparent; color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); }
.team-shell .team-section[aria-selected=true] { border-bottom-color: var(--brand); color: var(--ink); font-weight: 650; }
.team-section:hover { color: var(--ink); }
.team-tab-panel { min-width: 0; padding: var(--settings-space-4) var(--settings-space-4) var(--settings-space-4); }
.team-tab-panel > * + * { margin-top: var(--settings-space-3); }
.team-badge { display: inline-flex; align-items: center; min-height: 19px; padding: var(--settings-space-1) var(--settings-space-1); border-radius: var(--settings-radius-pill);
  background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption); font-weight: 550; line-height:var(--line-caption); }
.team-badge[data-tone=attention] { background: var(--amber-bg); color: var(--amber-ink); }
.team-badge[data-tone=running] { background: var(--mint-bg); color: var(--mint-ink); }
.kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--settings-space-2); }
.kpi-grid.work-kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--settings-space-2); }
.team-shell .kpi-card { display: block; min-width: 0; padding: var(--settings-space-2) var(--settings-space-3); border: 1px solid var(--line);
  border-radius: var(--settings-radius-control); background: var(--panel); text-align: start; }
.team-shell button.kpi-card[aria-pressed=true], .team-shell .filter-pills button[aria-pressed=true] {
  background: var(--brand-soft); border-color: var(--brand-border); color: var(--brand-ink); }
.kpi-label { display: block; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.kpi-value { display: block; margin-top: var(--settings-space-1); font-size: var(--settings-font-title); line-height:var(--line-title); font-weight: 650; font-variant-numeric: tabular-nums; }
.team-topology-stage { min-width: 0; padding: var(--settings-space-4) var(--settings-space-3); border: 0; border-radius: 10px;
  background-color: var(--inspector-bg); background-image: radial-gradient(circle, var(--control-line) .75px, transparent .85px); background-size: 18px 18px; }
.topology-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--settings-space-3); }
.topology-heading { flex: 1 1 180px; min-width: 0; margin: 0; color: var(--muted); font-size: var(--settings-font-control); line-height: var(--line-control); overflow-wrap: anywhere; }
.topology-summary { display: flex; flex-wrap: wrap; align-items: center; gap: var(--settings-space-3); margin: 0; padding: 0; list-style: none;
  color: var(--muted); font-size: var(--settings-font-caption); line-height: var(--line-caption); }
.topology-summary li { display: inline-flex; align-items: baseline; gap: var(--settings-space-1); }
.topology-summary strong { color: var(--muted); font-weight: 500; font-variant-numeric: tabular-nums; }
.team-topology-stage > .question-link { margin-top: var(--settings-space-3); }
.topology-canvas { position: relative; min-width: 0; }
.members { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.06fr) minmax(0, 1fr); align-items: center;
  gap: var(--settings-space-3) clamp(18px, 2vw, 26px); min-height: 360px; margin: 0; padding: var(--settings-space-6) 0; list-style: none; }
.members[data-member-count="2"] { grid-template-columns: repeat(2, minmax(0, 1fr)); max-width: 680px; margin-inline: auto; gap: var(--settings-space-3) clamp(32px, 5vw, 80px); }
.member-card { min-width: 0; }
.team-shell .topology-node { position: relative; display: flex; align-items: center; gap: 10px; width: 100%; min-width: 0; min-height: 76px;
  padding: 11px 12px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); box-shadow: var(--card-shadow); text-align: start;
  font-size: var(--settings-font-body); line-height: var(--line-body); transition: border-color .15s ease, box-shadow .15s ease; }
.team-shell .topology-node:is(:hover,:focus-visible):not(:disabled) { border-color: var(--brand-border); background: var(--surface); }
.team-shell .topology-node:active:not(:disabled) { background: var(--brand-soft); }
.team-shell .topology-node:disabled { background: var(--surface); color: var(--ink); box-shadow: var(--card-shadow); }
.topology-node .member-avatar { flex-basis: 36px; width: 36px; height: 36px; overflow: hidden;
  background: color-mix(in srgb, var(--member-color, var(--brand)) 14%, var(--surface)); color: var(--ink); }
.member-avatar img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.topology-copy { flex: 1; min-width: 0; }
.topology-line, .topology-meta { display: flex; align-items: center; min-width: 0; gap: var(--settings-space-1); }
.topology-node .member-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; overflow-wrap: normal; }
.topology-hub, .member-project, .member-capabilities { flex: none; padding-inline: var(--settings-space-1); border-radius: var(--settings-radius-pill);
  font-size: var(--settings-font-caption); line-height: var(--line-caption); font-weight: 500; white-space: nowrap; }
.topology-hub { background: var(--brand-soft); color: var(--brand-ink); }
.member-project { flex: 0 1 auto; min-width: 0; max-width: 35%; overflow: hidden; background: var(--panel); color: var(--muted); text-overflow: ellipsis; }
.member-activity { display: inline-flex; flex: none; align-items: center; gap: var(--settings-space-1); color: var(--mint-ink);
  font-size: var(--settings-font-caption); line-height: var(--line-caption); font-weight: 500; white-space: nowrap; }
.member-activity::before { content: ""; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.member-activity[data-tone=attention] { color: var(--amber-ink); }
.topology-meta { margin-top: var(--settings-space-1); color: var(--muted); font-size: var(--settings-font-caption); line-height: var(--line-caption); font-weight: 400; }
.topology-meta .provider-brand { width: 15px; height: 15px; border-radius: 0; background: transparent; }
.topology-meta .provider-brand svg { width: 15px; height: 15px; }
.member-model { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.member-thinking { flex: none; white-space: nowrap; }
.member-capabilities { border: 1px solid var(--line); background: var(--panel); font-variant-numeric: tabular-nums; }
.member-routine { display: inline-flex; flex: none; }
.member-routine svg { width: 13px; height: 13px; }
.topology-dispatch { position: absolute; top: -9px; inset-inline-end: var(--settings-space-2); padding-inline: var(--settings-space-1); border-radius: var(--settings-radius-pill);
  background: var(--surface); color: var(--brand-ink); font-size: var(--settings-font-caption); line-height: var(--line-caption); opacity: 0; transition: opacity .15s ease; }
.topology-node:is(:hover,:focus-visible):not(:disabled) .topology-dispatch { opacity: 1; }
.topology-links { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.topology-connection { opacity: .55; transition: opacity .15s ease; }
.topology-connection.is-highlighted { opacity: .95; }
.topology-links path { fill: none; stroke: var(--brand); stroke-width: 1.75; }
.topology-links circle { fill: var(--brand); }
@media (prefers-reduced-motion: reduce) { .team-shell .topology-node, .topology-connection, .topology-dispatch { transition: none; } }
@media (prefers-contrast: more) { .team-shell .topology-node { border-color: var(--control-line); } .topology-connection { opacity: 1; } }
.member-choice { display: flex; align-items: center; gap: var(--settings-space-2); min-width: 0; }
.member-avatar { display: inline-grid; place-items: center; flex: 0 0 34px; height: 34px; border-radius: 50%;
  background: var(--brand-soft); color: var(--brand-ink); font-weight: 650; }
.member-name { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: var(--settings-font-body);line-height:var(--line-body); font-weight: 600; }
.member-name small { display: block; margin-top: var(--settings-space-1); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 450; }
.member-meta { margin-inline-start: auto; text-align: end; font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.team-shell .question-link { display: flex; width: 100%; align-items: center; gap: var(--settings-space-2); padding: var(--settings-space-2) var(--settings-space-3);
  border: 1px solid var(--line); background: var(--amber-bg); color: var(--amber-ink); text-align: start; }
.question-link strong { margin-inline-end: 6px; }
.question-link .workspace-icon:last-child { margin-inline-start: auto; }
.team-group { min-width: 0; border: 1px solid var(--line); border-radius: var(--settings-radius-control); background: var(--surface); overflow: hidden; }
.group-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--settings-space-2); padding: var(--settings-space-2) var(--settings-space-3);
  border-bottom: 1px solid var(--line); background: var(--panel); }
.group-heading h2 { margin: 0; font-size: var(--settings-font-body);line-height:var(--line-body); }
.group-heading button { display: inline-flex; align-items: center; gap: var(--settings-space-1); }
.workflow-list button { display: flex; align-items: center; gap: var(--settings-space-2); width: 100%; text-align: start;
  border: 0; border-radius: 0; padding: var(--settings-space-3) var(--settings-space-3); background: transparent; }
.workflow-list button + button { border-top: 1px solid var(--line); }
.workflow-list button > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.workflow-list strong, .workflow-list small { display: block; }
.workflow-list small { margin-top: var(--settings-space-1); color: var(--muted); }
.workflow-list > p, #routine-list > p { padding: var(--settings-space-3); margin: 0; }
.choice { display: flex; gap: var(--settings-space-2); align-items: start; font-weight: 400; padding: var(--settings-space-2) 0; border-bottom: 1px solid var(--line); }
.team-shell .choice input { margin-top: var(--settings-space-1); }
.choice span { overflow-wrap: anywhere; }
.choice small { display: block; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; gap: var(--settings-space-3); }
.row > label { flex: 1 1 160px; }
#editor { display: grid; grid-template-rows: auto minmax(0, 1fr); width: min(100%, 780px); min-height: 100%; margin-inline: auto; padding: var(--settings-space-8) clamp(var(--settings-space-5), 3vw, 40px); }
#team-form { display: flex; flex-direction: column; min-width: 0; }
.team-shell #team-fields .kada-preference { grid-template-columns: minmax(100px, 20%) minmax(0, 1fr); padding: var(--settings-space-3) 0 var(--settings-space-5); border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; }
#team-fields h3 { margin-top: var(--settings-space-5); }
#team-fields .kada-preference label { font-size: var(--settings-font-body);line-height:var(--line-body); }
#team-fields .kada-preference input { margin:0;min-height:var(--settings-control-height);font-size:var(--settings-font-control);line-height:var(--line-control); }
#team-form > .actions { position: sticky; bottom: 0; margin: auto 0 0; padding-block: var(--settings-space-4); border-top: 1px solid var(--line); background: var(--surface); }
#team-form > .actions button { min-width: 105px; min-height: var(--settings-control-height); font-size: var(--settings-font-control);line-height:var(--line-control); }
#members { margin-bottom: var(--settings-space-6); }

.member-choice { min-height: 52px; padding: var(--settings-space-2); border-bottom: 1px solid var(--line); cursor: pointer; }
.member-choice:has(input:checked) { background: var(--brand-soft); }
.team-shell .member-choice input { appearance: none; -webkit-appearance: none; width: 19px; height: 19px; min-height: 19px;
  display: inline-grid; place-items: center; border: 1px solid var(--control-line); border-radius: 5px; background: var(--surface); }
.team-shell .member-choice input:checked { background: var(--brand-ink); color: var(--surface); border-color: var(--brand-ink); }
.team-shell .member-choice input:checked::before { content: "✓"; position: static; width: auto; height: auto; background: none;
  transform: none; font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 700; }
.filter-bar, .filter-pills { display: flex; flex-wrap: wrap; align-items: center; gap: var(--settings-space-1); }
.filter-bar { justify-content: space-between; }
.team-shell .filter-pills button { min-height:var(--settings-control-height);padding:var(--settings-space-1) var(--settings-space-2);border-radius:var(--settings-radius-control);font-size:var(--settings-font-caption);line-height:var(--line-caption); }
.team-shell #work-search { width: min(100%, 238px); margin: 0; min-height: 32px; font-size: var(--settings-font-control);line-height:var(--line-control); }
#work-panel { padding:0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent; }
#work-panel > summary { padding: var(--settings-space-2) var(--settings-space-3); background: var(--panel); color: var(--ink); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
#work-panel[open] > summary { border-bottom: 1px solid var(--line); }
#work-form { padding: var(--settings-space-1) var(--settings-space-3) 0; }
#work-form .kada-preference { gap: var(--settings-space-2) var(--settings-space-4); padding: var(--settings-space-2) 0; border: 0; border-radius: 0; background: transparent; }
#work-form .work-message { display: block; }
#work-form .work-message label { display: block; margin-bottom: var(--settings-space-1); }
#work-form :is(.kada-preference,.row) :is(input, select, textarea) { margin: 0; }
#work-form .row { gap: var(--settings-space-2); padding-top: var(--settings-space-2); }
#work-form .row > label { flex: 1 1 130px; font-size: var(--settings-font-control);line-height:var(--line-control); }
#work-form .row input { margin-top: var(--settings-space-1); }
#work-form .attach-project { padding: 0; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; }
#work-form .attach-project summary { min-height: 35px; padding: var(--settings-space-2) 0; }
#work-form .work-scope-details { margin: var(--settings-space-1) 0 var(--settings-space-2); padding-inline: var(--settings-space-3); border-color: var(--brand-border); background: var(--inspector-bg); font-size: var(--settings-font-control);line-height:var(--line-control); }
#work-form #run { min-height: var(--settings-control-height); font-size: var(--settings-font-control);line-height:var(--line-control); }
#work-scope { margin: var(--settings-space-1) 0 0; white-space: pre-wrap; }
#receipt:not(:empty) { margin: 0 var(--settings-space-3) var(--settings-space-2); }
pre { white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; margin: var(--settings-space-2) 0; }
.work-cards { display: grid; gap: var(--settings-space-2); min-width: 0; }
.work-card { min-width:0;padding:14px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;overflow-wrap:anywhere; }
.work-card > * + * { margin-top: var(--settings-space-2); }
.work-card time, #messages time { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.work-card-header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--settings-space-1); }
.work-card-header time { margin-inline-start: auto; }
.work-assignment { display: flex; flex-wrap: wrap; align-items: center; gap: var(--settings-space-2); padding: var(--settings-space-1) var(--settings-space-2);
  border-radius: var(--settings-radius-control); background: var(--panel); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.work-log, #history { padding: 0; border: 0; background: transparent; }
.work-log > summary, #history > summary { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.work-log > pre, .work-log .work-event, #messages { padding-inline: var(--settings-space-2); }
.work-event { padding-block: var(--settings-space-2); border-top: 1px solid var(--line); }
.work-event pre { margin: var(--settings-space-1) 0; }
.work-event time { display: block; }
#older { margin: var(--settings-space-2); }
.card { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border: 1px solid var(--line); border-radius: var(--settings-radius-control);
  background: var(--amber-bg); overflow-wrap: anywhere; }
.card + .card { margin-top: var(--settings-space-2); }
.card h3 { margin-bottom: var(--settings-space-1); }
.team-question h3 { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: var(--settings-space-1) var(--settings-space-2); }
.team-question h3 small { color: var(--amber-ink); }
.team-question .question-text { margin: var(--settings-space-1) 0; font-weight: 600; white-space: pre-wrap; }
.team-question textarea { margin-bottom: var(--settings-space-2); }
.team-question .actions:last-child { margin: var(--settings-space-1) 0 0; }
.routine-layout { min-width: 0; }
.team-shell #routine-list, .team-shell #routine-history { padding: 0; border: 0; border-radius: 0; background: transparent; }
.routine-row + .routine-row { border-top: 1px solid var(--line); }
.routine-row-main { display: flex; align-items: center; gap: var(--settings-space-1); }
.routine-row[data-selected] .routine-row-main { background: var(--brand-soft); color: var(--brand-ink); }
.routine-select { display: flex; align-items: center; flex: 1; min-width: 0; gap: var(--settings-space-3); line-height:var(--line-body); text-align: start; }
#routine-list .routine-select { border: 0; background: transparent; padding: var(--settings-space-3); }
.routine-select strong { font-size: var(--settings-font-body);line-height:var(--line-body); font-weight: 550; }
.routine-select strong, .routine-select small { display: block; overflow-wrap: anywhere; }
.routine-select small { margin-top: var(--settings-space-1); color: var(--muted); }
.routine-row button.routine-switch { appearance: none; position: relative; display: inline-flex; align-items: center;
  width: 44px; min-height: 44px; height: 44px; flex: 0 0 44px; padding: 0; margin-right: var(--settings-space-2); border: 0; border-radius: var(--control-radius); background: transparent; }
.routine-switch::after { content: ""; position: absolute; right: 3px; top: calc(50% - 11px); width: 38px; height: 22px; border: 1px solid var(--control-line); border-radius: var(--settings-radius-pill); background: var(--panel); }
.routine-switch::before { content:"";position:absolute;z-index:1;right:20px;top:calc(50% - 8px);width:16px;height:16px;border-radius:50%;background:var(--ink);box-shadow:none;transition:transform .15s ease; }
.routine-switch[aria-checked=true]::after { background: var(--brand); border-color: var(--brand); }
.routine-switch[aria-checked=true]::before { transform: translateX(15px); background: var(--surface); }
@media (prefers-reduced-motion: reduce) { .routine-switch::before { transition: none; } }
#routine-form, #routine-detail { padding: var(--settings-space-3); border: 0; border-top: 1px solid var(--line); border-radius: 0; background: transparent; }
#routine-form .kada-preference { padding-inline: 0; border-width: 0 0 1px; border-radius: 0; background: transparent; }
#routine-form .kada-preference :is(input, select, textarea) { margin: 0; }
#routine-detail dl { margin: var(--settings-space-4) 0; }
#routine-detail .kada-preference { grid-template-columns: minmax(83px, 27%) minmax(0, 1fr); padding: var(--settings-space-3) 0; border-width: 0 0 1px; border-radius: 0; background: transparent; font-size: var(--settings-font-body);line-height:var(--line-body); }
#routine-detail .kada-preference:last-child { border-bottom: 0; }
#routine-pending { margin: var(--settings-space-3); background: var(--amber-bg); }
.routine-watch-settings { margin: var(--settings-space-4) 0; background: var(--inspector-bg); }
#routine-detail dd { margin: 0; overflow-wrap: anywhere; }
#edit-routine { background: var(--tint); border-color: var(--line); }
#r-scope { margin: var(--settings-space-1) 0 0; }
#status { margin: 0; padding: var(--settings-space-2) var(--settings-space-8); position: sticky; bottom: 0; z-index: 1; background: var(--toolbar);
  border-top: 1px solid var(--line); color: var(--muted); overflow-wrap: anywhere; }
#status:empty { display: none; }
#status.error { color: var(--error); }

.team-shell #routine-history { padding: var(--settings-space-3); border-top: 1px solid var(--line); }
${workflowEditorStyle}
.workspace-settings .team-shell { grid-template-columns: minmax(0, 1fr); }
.workspace-settings .team-content:has(#workflow-editor:not([hidden])) { max-width: none; padding: 0; }
.team-content #team-master-detail > .layout:has(#workflow-editor:not([hidden])) { grid-template-columns: minmax(0, 1fr); min-height: 0; height: 100%;
  border: 0; border-radius: 0; box-shadow: none; }
.layout:has(#workflow-editor:not([hidden])) .team-list { display: none; }
@media (min-width: 801px) {
  .team-body:has(#workflow-editor:not([hidden])) { display: flex; flex-direction: column; overflow: hidden; }
  .team-shell #workflow-editor { flex: 1; min-width: 0; min-height: 0; }
  .team-shell .wf-layout > div { min-height: 0; }
}
@media (max-width: 900px) {
  .layout, .team-shell .layout.settings-split { grid-template-columns: minmax(0, 1fr); min-height: 0; }
  .team-list { border-inline-end: 0; border-bottom: 1px solid var(--line); }
  #teams { display: flex; gap: var(--settings-space-1); overflow-x: auto; padding: var(--settings-space-1); }
  #teams li, #teams li + li { flex: none; min-width: 120px; max-width: 220px; margin: 0; }
}
@media (max-width: 860px) {
  .topology-links { display: none; }
  .members, .members[data-member-count="2"] { display: flex; flex-direction: column; align-items: stretch; min-height: 0; max-width: none;
    gap: var(--settings-space-3); padding: var(--settings-space-5) 0 var(--settings-space-1); }
  .topology-header { flex-direction: column; }
  .topology-heading { flex: none; }
  .team-topology-stage { padding: var(--settings-space-3); }
}
@media (max-width: 680px) {
  .settings-shell .team-shell { height: auto; min-height: 100dvh; overflow: visible; grid-template-rows: auto auto; }
  .team-content { overflow: visible; }
  #workflow-toolbar { flex-wrap: wrap; }
  #workflow-toolbar .toolbar { flex: 1 1 auto; }
  #workflow-toolbar .team-title-copy { flex-basis: 100%; }
  .team-heading, .team-sections, .team-tab-panel { padding-inline: var(--settings-space-3); }
  .team-sections { gap: var(--settings-space-2); }
  .team-shell .team-section { flex: 1; flex-wrap: wrap; gap: var(--settings-space-1); padding-inline: 0; font-size: var(--settings-font-caption);line-height:var(--line-caption); }
  .kpi-grid.work-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  #editor { padding: var(--settings-space-5) var(--settings-space-3); }
  .team-shell #team-fields .kada-preference { grid-template-columns: minmax(0, 1fr); }
  #team-fields .kada-preference input { font-size:var(--font-section);line-height:var(--line-section); }
  #team-fields .kada-preference input { min-height: 44px; font-size: var(--settings-font-section);line-height:var(--line-section); }
}
</style></head><body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}${workspaceIcons}${providerBrandIcons}
${settingsProductRailMarkup({ panel: 'teams', includeBaseIcons: false, includeBrandSymbol: false })}
<svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol id="i-team-members" viewBox="0 0 24 24"><circle cx="9" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2H2zM16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5v2h-4"/></symbol>
  <symbol id="i-team-flow" viewBox="0 0 24 24"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M8 5h5v7m-5 7h5v-7h3"/></symbol>
  <symbol id="i-team-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></symbol>
  <symbol id="i-team-work" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/></symbol>
  <symbol id="i-team-chevron" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
  <symbol id="i-team-repeat" viewBox="0 0 24 24"><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3"/></symbol>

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
${settingsPageHeader({
  id: 'team-page-header', title: '团队', level: 'h1',
  subtitle: '让助手协作完成任务。',
})}
${masterDetailSurface({
  id: 'team-master-detail', empty: true, listLabel: '团队列表',
  splitClassName: 'layout', listClassName: 'team-list', detailClassName: 'team-body',
  list: String.raw`
  <div hidden>
    ${workspaceNavigation('teams')}
    <section class="workspace-project" aria-label="项目会话">
      <p class="workspace-project-name">${workspaceIcon('folder')}<span id="team-nav-project"></span></p>
      <nav class="workspace-threads" id="team-threads" aria-label="最近会话" hidden></nav>
      <nav id="settings-threads" hidden></nav>
    </section>
  </div>
  <div class="team-list-heading settings-list-tools"><button id="create" type="button" disabled>${workspaceIcon('add')}新建团队</button></div>
  <ul id="teams"></ul><div id="empty" class="settings-list-empty" hidden><strong>暂无团队</strong><p>新建团队后会显示在这里。</p></div>
  `,
  detail: String.raw`
<section id="editor" hidden>
  <h2 id="editor-title">新建团队</h2>
  <form id="team-form">
    <fieldset id="team-fields">
      <div class="kada-preference"><label for="title">团队名称</label><input id="title" required maxlength="80"></div>
      <h3>成员</h3>
      <p id="member-picker-hint" class="muted">选择 2–8 位成员。</p>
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
    <button id="team-members" class="team-section" type="button" role="tab" aria-controls="member-panel" aria-selected="true">成员 <span id="member-tab-count" class="team-badge settings-badge"></span></button>
    <button id="team-dispatch" class="team-section" type="button" role="tab" aria-controls="work-tab" aria-selected="false" tabindex="-1">工作与派活 <span id="work-count" class="team-badge settings-badge"></span></button>
    <button id="team-workflows" class="team-section" type="button" role="tab" aria-controls="flow-tab" aria-selected="false" tabindex="-1">流程与日程 <span id="workflow-count" class="team-badge settings-badge"></span></button>
  </div>
  <section id="member-panel" class="team-tab-panel" role="tabpanel" aria-labelledby="team-members" tabindex="0">
    <div class="team-topology-stage" aria-describedby="topology-summary">
      <header class="topology-header">
        <p id="topology-summary" class="topology-heading"></p>
        <ul class="topology-summary" aria-label="团队概况">
          <li class="settings-a11y-only"><strong id="member-count"></strong><span>位成员</span></li>
          <li><strong id="total-work-count"></strong><span>项任务</span></li>
          <li hidden><strong id="pending-count"></strong><span>项待处理</span></li>
        </ul>
      </header>
      <button id="team-questions" class="question-link" type="button" aria-controls="work-tab" hidden>${workspaceIcon('team-work')}<span><strong id="pending-work-title"></strong><small id="pending-work-note"></small></span>${workspaceIcon('team-chevron')}</button>
      <div id="topology-canvas" class="topology-canvas">
        <svg id="topology-links" class="topology-links" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg>
        <ul id="current-members" class="members" aria-label="团队成员"></ul>
      </div>
    </div>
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
  `,
  emptyState: settingsEmptyCard({
    id: 'intro', className: 'team-setup', icon: workspaceIcon('team-members'),
    title: '先准备两位助手', titleId: 'intro-title',
    description: '团队需要至少两位助手。', descriptionId: 'intro-note',
    actions: '<button id="setup-assistants" class="primary" type="button" disabled>管理项目助手</button><button id="intro-create" class="primary" type="button" hidden disabled>新建团队</button>',
  }),
})}
<p id="status" role="status" aria-live="polite">正在载入团队…</p>
</div>
</main><script nonce="__TEAMS_NONCE__">${settingsSidebarScript}
${providerBrandIconScript}
${assistantAppearanceUi}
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
function syncTeamLayout(){
  el('team-master-detail').dataset.empty=String(state.teams.length===0&&!editing&&!workflowEditing);
}
function renderList(){
  syncTeamLayout();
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
function memberAvatar(name,appearance,index=0){
  const avatar=node('span',Array.from(name)[0],'member-avatar');
  const color=appearance?.color;
  const tint=typeof color==='string'&&/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(color)?color:appearanceColors[color]||appearanceColors[['purple','blue','teal','orange','pink','cyan','green','silver'][index]];
  if(tint)avatar.style.setProperty('--member-color',tint);
  const imageAvatar=appearance?.avatar;
  let source;
  if(typeof imageAvatar==='string'&&imageAvatar.startsWith('data:image/'))source=imageAvatar;
  else if(imageAvatar&&['image/png','image/jpeg','image/webp'].includes(imageAvatar.mime)&&typeof imageAvatar.data==='string'&&imageAvatar.data.length<=87384&&/^[A-Za-z0-9+/]+={0,2}$/.test(imageAvatar.data))source='data:'+imageAvatar.mime+';base64,'+imageAvatar.data;
  if(source){
    const image=node('img');image.alt='';image.width=image.height=40;image.src=source;
    avatar.replaceChildren(image);
  }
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
  if(view==='members')scheduleTopologyLinks();
}
function showWorkflowEditor(show){
  el('workflow-editor').hidden=el('workflow-toolbar').hidden=!show;
  el('team-toolbar').hidden=el('team-page-header').hidden=show;
  if(show)el('detail').hidden=el('intro').hidden=true;
  syncTeamLayout();
}
function beginEdit(create=false){
  if(workflowEditing||routineEditing){report('先保存或取消当前编辑。',true);return;}
  editing={id:create?undefined:current.id,revision:create?undefined:current.revision,members:create?[]:current.members};
  pending=undefined;el('editor-title').textContent=create?'新建团队':'编辑团队';
  el('title').value=create?'':current.title;
  el('editor').hidden=el('team-toolbar').hidden=false;
  el('detail').hidden=el('intro').hidden=true;
  syncTeamLayout();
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
  empty.textContent=query||workFilter!=='all'?'没有匹配的任务。':'暂无任务。';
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
let topologyFrame=0;
function scheduleTopologyLinks(){
  if(topologyFrame)return;
  topologyFrame=requestAnimationFrame(()=>{topologyFrame=0;renderTopologyLinks();});
}
function highlightTopologyLinks(){
  const members=el('current-members'),hub=members.querySelector('[data-side="hub"] .topology-node');
  const hubHighlighted=hub?.matches(':hover,:focus-visible');
  for(const link of el('topology-links').children){
    const member=members.querySelector('[data-member-id="'+CSS.escape(link.dataset.memberId)+'"] .topology-node');
    link.classList.toggle('is-highlighted',Boolean(hubHighlighted||member?.matches(':hover,:focus-visible')));
  }
}
function renderTopologyLinks(){
  const svg=el('topology-links'),canvas=el('topology-canvas');
  svg.replaceChildren();
  if(el('member-panel').hidden||el('detail').hidden||window.matchMedia('(max-width: 860px)').matches)return;
  const bounds=canvas.getBoundingClientRect(),hub=el('current-members').querySelector('[data-side="hub"] .topology-node');
  if(!hub||!bounds.width||!bounds.height)return;
  svg.setAttribute('viewBox','0 0 '+bounds.width+' '+bounds.height);
  const center=hub.getBoundingClientRect(),namespace='http://www.w3.org/2000/svg';
  for(const row of el('current-members').querySelectorAll('.member-card:not([data-side="hub"])')){
    const peer=row.querySelector('.topology-node').getBoundingClientRect(),left=row.dataset.side==='left';
    const x1=(left?center.left:center.right)-bounds.left,y1=center.top+center.height/2-bounds.top;
    const x2=(left?peer.right:peer.left)-bounds.left,y2=peer.top+peer.height/2-bounds.top,mid=(x1+x2)/2;
    const group=document.createElementNS(namespace,'g'),path=document.createElementNS(namespace,'path');
    group.classList.add('topology-connection');group.dataset.memberId=row.dataset.memberId;
    path.setAttribute('d','M '+x1+' '+y1+' C '+mid+' '+y1+', '+mid+' '+y2+', '+x2+' '+y2);
    group.append(path);
    for(const [x,y] of [[x1,y1],[x2,y2]]){
      const dot=document.createElementNS(namespace,'circle');dot.setAttribute('cx',String(x));dot.setAttribute('cy',String(y));dot.setAttribute('r','1.5');group.append(dot);
    }
    svg.append(group);
  }
  highlightTopologyLinks();
}
const topologyObserver=new ResizeObserver(scheduleTopologyLinks);
topologyObserver.observe(el('topology-canvas'));
topologyObserver.observe(el('current-members'));
window.addEventListener('resize',scheduleTopologyLinks);
function memberRoutines(member){
  return current.routines.filter(rule=>{
    if(rule.room.memberId===member.id)return true;
    const flow=rule.workflow&&current.workflows.find(item=>item.id===rule.workflow.id&&item.revision===rule.workflow.revision);
    return flow?.steps.some(step=>step.memberId===member.id);
  });
}
function renderMembers(){
  const active=current.active;
  // Directory metadata must describe the saved member revision, not a later edit.
  const presentations=current.members.map(member=>state.assistants.find(role=>role.id===member.id&&role.revision===member.revision&&(role.workspace||state.workspace)===(member.workspace||current.workspace))||member);
  const signature=JSON.stringify([current.id,current.title,current.members,current.control,active?.memberId,active?.revision,active?.workspace,current.status,presentations,current.routines,current.workflows]);
  if(signature===memberSignature)return;
  memberSignature=signature;
  el('topology-summary').textContent=current.members.slice(0,3).map(member=>member.name).join('、')+(current.members.length>3?' 等 ':' · ')+current.members.length+' 位助手';
  const container=el('current-members'),focused=container.contains(document.activeElement)?document.activeElement.closest('.member-card')?.dataset.memberId:undefined;
  const pair=current.members.length===2,leftCount=Math.ceil((current.members.length-1)/2),rightCount=current.members.length-1-leftCount,rows=leftCount*2;
  container.dataset.memberCount=current.members.length;
  container.style.gridTemplateRows='repeat('+rows+', minmax(0, 1fr))';
  container.replaceChildren(...current.members.map((member,index)=>{
    const row=node('li',undefined,'member-card'),workspace=member.workspace||current.workspace;
    const hub=index===0,side=hub?'hub':pair?'right':index<=leftCount?'left':'right';
    row.dataset.memberId=member.id;row.dataset.side=side;
    row.style.gridColumn=pair?String(index+1):hub?'2':side==='left'?'1':'3';
    const position=side==='left'?index-1:index-leftCount-1;
    row.style.gridRow=hub||pair?'1 / span '+rows:String(1+position*2+(side==='right'?leftCount-rightCount:0))+' / span 2';
    const presentation=presentations[index],copy=node('span',undefined,'topology-copy'),line=node('span',undefined,'topology-line');
    const name=node('span',member.name,'member-name');name.title=member.name;line.append(name);
    if(hub)line.append(node('span','协作中心','topology-hub'));
    if(active?.memberId===member.id&&active.revision===member.revision&&(active.workspace||current.workspace)===workspace&&['running','waiting_user'].includes(current.status)){
      const activity=node('span',current.status==='waiting_user'?'待处理':'执行中','member-activity');
      if(current.status==='waiting_user')activity.dataset.tone='attention';
      line.append(activity);
    }
    if(workspace!==state.workspace){
      const project=node('span','跨项目 · '+displayMemberWorkspace(workspace),'member-project');project.title=workspace;line.append(project);
    }
    const meta=node('span',undefined,'topology-meta'),model=member.model||presentation.model;
    if(model)meta.append(providerBrandIcon(model.provider,true));
    const modelName=node('span',model?model.modelId:'项目默认','member-model');
    modelName.title=model?model.provider+'/'+model.modelId:'项目默认';meta.append(modelName);
    const thinkingLabels={off:'关闭',minimal:'极低',low:'低',medium:'中',high:'高',xhigh:'最高'};
    if(presentation.thinkingLevel!==undefined){
      const thinking=node('span','· '+(thinkingLabels[presentation.thinkingLevel]||presentation.thinkingLevel),'member-thinking');thinking.title='思考强度：'+thinking.textContent.slice(2);meta.append(thinking);
    }
    const toolCount=presentation.toolCount??0,skillCount=presentation.skillCount??0;
    if(toolCount+skillCount>0){
      const capabilities=node('span','+'+(toolCount+skillCount),'member-capabilities');capabilities.title=toolCount+' 个工具 · '+skillCount+' 项技能';meta.append(capabilities);
    }
    const routines=memberRoutines(member);
    if(routines.length){
      const routine=node('span',undefined,'member-routine');routine.title='日程：'+routines.map(rule=>rule.objective).join('、');routine.setAttribute('role','img');routine.setAttribute('aria-label',routine.title);routine.append(teamIcon('team-repeat'));meta.append(routine);
    }
    copy.append(line,meta);
    const button=node('button',undefined,'topology-node'),affordance=node('span','派活','topology-dispatch');affordance.setAttribute('aria-hidden','true');
    button.type='button';
    button.setAttribute('aria-label','向 '+member.name+' 派活');
    button.disabled=current.control!=='active';
    button.append(memberAvatar(member.name,presentation.appearance,index),copy,affordance);
    for(const event of ['pointerenter','pointerleave','focus','blur'])button.addEventListener(event,highlightTopologyLinks);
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
    row.append(button);
    return row;
  }));
  if(focused)container.querySelector('[data-member-id="'+CSS.escape(focused)+'"] .topology-node')?.focus({preventScroll:true});
  scheduleTopologyLinks();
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
  el('pending-count').closest('li').hidden=decisionCount===0;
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
  const missing = state.assistants.length < 2;
  el('create').disabled=missing;
  el('intro-create').disabled=el('setup-assistants').disabled=false;
  el('intro').hidden=Boolean(editing||workflowEditing||selectedId);
  el('intro-title').textContent = missing ? '先准备两位助手' : state.teams.length ? '选择一个团队' : '还没有团队';
  el('intro-note').textContent = missing ? '团队需要至少两位助手。' : '创建一个团队，让助手协作完成工作。';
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
el('edit').addEventListener('click',()=>beginEdit());el('cancel-edit').addEventListener('click',()=>{editing=undefined;el('editor').hidden=true;if(current)renderTeam();else el('intro').hidden=false;syncTeamLayout();});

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
