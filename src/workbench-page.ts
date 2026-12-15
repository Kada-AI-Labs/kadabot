import { kadaButtonStyle, kadaWebTheme } from './web-theme.js';
import { workspaceIcon, workspaceIcons, workspaceShellStyle, workspacePopoverScript } from './workspace-shell.js';
import { workbenchFollowupMarkup, workbenchFollowupScript, workbenchFollowupStyle } from './workbench-followup-page.js';
import { followupsViewMarkup, followupsViewScript, followupsViewStyle } from './workbench-followups-view.js';
import { reportViewMarkup, reportViewScript, reportViewStyle } from './workbench-report-page.js';
import { workbenchBrandStyle } from './workbench-brand-style.js';
import { overviewMarkup, overviewScript, overviewStyle } from './workbench-overview-page.js';
import { feedViewStyle, feedViewScript } from './workbench-feed-view.js';
import { workspaceFeedbackStyle, workspaceFeedbackScript } from './workspace-feedback.js';
import { workbenchPreviewScript } from './workbench-preview.js';
import { productShellMarkup, productMobileMarkup, productSettingsMarkup } from './workbench-product-shell.js';
import { productPagesMarkup, productPagesStyle, productPagesScript } from './workbench-product-pages.js';
import { settingsFilterScript } from './workspace-settings.js';
import { kadaCompanionHeaderMarkup, kadaCompanionScript, kadaCompanionStyle, kadaCompanionSvg } from './kada-companion.js';

export const workbenchPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Kada 工作台</title>
  <style>
    ${kadaWebTheme}
    ${workspaceShellStyle}
    body { display: grid; place-items: center; }
    button { border: 0; background: none; }
    h1, h2, p { margin: 0; }
    svg { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .sidebar-assistants { flex: none; min-height: 0; max-height: 36%; overflow-y: auto; padding-top: 18px; }
    .sidebar-assistants h2 { margin: 0 10px 8px; font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 550; color: var(--muted); }
    .sidebar-assistants nav { display: grid; gap: 3px; }
    .sidebar-assistant { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 36px; padding: 7px 10px; border: 1px solid transparent; border-radius: 8px; color: var(--ink); text-align: start; font-size:var(--font-control);line-height:var(--line-control); }
    .sidebar-assistant > span:first-child { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sidebar-assistant[aria-current=true] { background: var(--brand-soft, var(--selected)); border-color: var(--brand-border, var(--line)); color: var(--brand-ink, var(--ink)); }
    .sidebar-status-dot { display: inline-block; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--muted); opacity: .45; }
    .sidebar-status-dot[data-tone=mint] { background: var(--mint-ink, var(--link)); opacity: 1; }
    .sidebar-status-dot[data-tone=amber] { background: var(--amber-ink, var(--warning)); opacity: 1; }
    #threads .thread-button > span:not(.sidebar-status-dot) { flex: 1; }
    #threads .sidebar-status-dot { margin-inline-start: auto; }
    @media (hover:hover) { .sidebar-assistant:hover { background: var(--hover); } }
    .main { display: grid; grid-template-rows: auto minmax(0, 1fr); min-width: 0; min-height: 0; }
    .toolbar { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 8px;
      padding: 0 clamp(12px, 1.4vw, 22px); }
    .toolbar h1 { text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .toolbar-start, .toolbar-end { display: flex; align-items: center; gap: clamp(1px, .6vw, 10px); }
    .toolbar-end { justify-content: flex-end; }
    .toolbar-mark { display: none; }
    #close-docked { display: none; }
    .stage {
      --chat-gutter: clamp(20px, 1.8vw, 28px);
      --chat-top: clamp(26px, 4vw, 63px);
      --message-font:var(--font-body);
      --message-gap: clamp(9px, 1vw, 16px);
      --avatar-size: clamp(30px, 2.7vw, 42px);
      --preview-width: clamp(320px, 29.5vw, 454px);
      --preview-inset: clamp(20px, 2.34vw, 36px);
      --reading-width: var(--reading-max-width);
      position: relative; min-height: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto;
    }
    .scroll { overflow: auto; min-width: 0; padding: var(--chat-top) var(--chat-gutter) 22px; }
    .column, .composer, .form-error, .reference { width: min(100%, var(--reading-width)); margin-inline: auto; }
    .column { display: flex; flex-direction: column; gap: clamp(20px, 2.55vw, 39px); }
    .message { display: flex; align-items: flex-start; gap: var(--message-gap); }
    .message.user { justify-content: flex-end; }
    .message img { width: var(--avatar-size); height: var(--avatar-size); margin-top: 7px; flex: none; }
    .message p, .reply-bubble { max-width: min(90%, 740px); padding: clamp(9px, .85vw, 13px) clamp(13px, 1.4vw, 22px);
      border-radius: 12px; font-size: var(--message-font); line-height:var(--line-prose); white-space: pre-wrap; overflow-wrap: anywhere; }
    .message.user p { background: var(--user-bubble, var(--tint)); color: var(--user-ink, var(--ink)); }
    .message.assistant p, .reply-bubble { border: 1px solid var(--line); background: var(--surface); box-shadow: 0 1px 3px color-mix(in srgb, var(--ink) 4%, transparent); }
    .reply-bubble { width: fit-content; max-width: 100%; }
    .inline-state { align-self: stretch; margin-inline-start: calc(var(--avatar-size) + var(--message-gap)); }
    .delivery, .task-question, .brief { position: relative; }
    .delivery .reply-bubble { font-size:var(--font-body);line-height:var(--line-prose); }
    .assistant-mark { position: absolute; inset: 6px auto auto calc(-1 * (var(--avatar-size) + var(--message-gap)));
      width: var(--avatar-size); height: var(--avatar-size); }
    .delivery details { margin-top: clamp(10px, 1.4vw, 21px); }
    .delivery details p { padding: 7px 0; }
    .delivery details summary { width: fit-content; max-width: 100%; list-style: none; }
    .delivery details summary::-webkit-details-marker { display: none; }
    .delivery details summary .workspace-icon { vertical-align: -.2em; margin-inline-end: .4em; color: var(--muted); }
    .status-text { color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); white-space: pre-line; overflow-wrap: anywhere; }
    .brief { padding: clamp(15px, 1.45vw, 23px); background: var(--surface); border: 1px solid var(--line); border-radius: var(--panel-radius); }
    .brief h2 { font-size:var(--font-body);line-height:var(--line-body); margin-bottom: 8px; font-weight: 650; }
    .brief p { overflow-wrap: anywhere; }
    .brief-section { margin-top: 7px; }
    .brief ul { margin: 4px 0; padding-left: 20px; }
    .actions { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; margin-top: 9px; }
    .question-head { display: flex; flex-wrap: wrap; align-items: center; gap: 9px 14px; }
    .question-head .status-text { padding: 3px 9px; border-radius: 8px; background: var(--panel); }
    .question-choices { gap: clamp(8px, 1.4vw, 21px); margin-top: clamp(10px, 1.4vw, 21px); }
    .file-row, .inbox-row { text-align: start; border-radius: var(--control-radius); }
    @media (hover: hover) { .file-row:hover, .inbox-row:hover { background: var(--hover); } }
    .file-row {
      display: flex; align-items: center; gap: clamp(9px, 1.1vw, 16px); width: 100%; min-height: clamp(44px, 3.6vw, 55px);
      margin-top: clamp(10px, 1.8vw, 27px); padding: 7px clamp(12px, 1.4vw, 21px);
      font-size:var(--font-control);line-height:var(--line-control); background: var(--panel); border: 1px solid var(--line);
    }
    .file-row svg { width: clamp(16px, 1.45vw, 22px); height: clamp(16px, 1.45vw, 22px); color: var(--muted); }
    .file-row span { flex: 1; min-width: 0; overflow-wrap: anywhere; font-weight: 520; }
    .file-row small { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; color: var(--muted); }
    .delivery-history { padding-top: clamp(12px, 1.5vw, 23px); border-top: 1px solid var(--line); }
    .delivery-history h2 { font-size:var(--font-body);line-height:var(--line-body); font-weight: 550; }
    .delivery-history .file-row { margin-top: 9px; }
    .delivery-history .file-row :is(time, .history-verified) {
      flex: none; padding-inline-start: 9px; border-inline-start: 1px solid var(--line);
      color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption);
    }
    .history-verified { display: inline-flex; align-items: center; gap: 5px; }
    .task-run-actions { gap: 0; padding-inline: 5px; border: 1px solid var(--line);
      border-radius: var(--control-radius); background: var(--panel); }
    .task-run-actions button + button { margin-inline-start: auto; }
    .file-row + .status-text { margin-top: 6px; }
    .stage:has(.empty) .scroll { display: grid; align-items: safe center; padding-block: 22px clamp(22px, 9vh, 92px); }
    .empty { margin-inline: auto; text-align: center; }
    .empty img { display: block; width: clamp(57px, 5.2vw, 80px); height: auto; margin: 0 auto clamp(14px, 1.8vw, 28px); }
    .empty h2 { font-size:var(--font-title);line-height:var(--line-title); font-weight: 650; letter-spacing: -.02em; }
    .empty p { color: var(--muted); margin-top: 12px; font-size:var(--font-body); line-height:var(--line-body); }
    .composer-area { padding: 1px var(--chat-gutter) clamp(14px, 2.1vw, 32px); }
    .composer { display: flex; align-items: flex-end; gap: clamp(6px, .85vw, 13px); min-height: clamp(57px, 4.4vw, 68px);
      padding: clamp(6px, .85vw, 13px); border: 1px solid var(--line); background: var(--surface);
      border-radius: 14px; box-shadow: 0 3px 8px color-mix(in srgb, var(--ink) 7%, transparent); }
    .composer #attach { width: 42px; height: 42px; position: relative; }
    .composer #attach::after { content: ""; position: absolute; inset: 8px -5px 8px auto; border-inline-end: 1px solid var(--line); }
    .composer:has(textarea:focus-visible) { outline: 2px solid var(--focus); outline-offset: -2px; }
    #app[data-view=new] .composer:has(textarea:focus-visible) { outline-color: color-mix(in srgb, var(--focus) 63%, var(--surface)); }
    .composer textarea { flex: 1; min-width: 0; display: block; min-height: 42px; max-height: min(170px, 32dvh); resize: vertical;
      padding: 7px 5px; background: transparent; border: 0; font-size:var(--font-body); line-height:var(--line-body); }
    @supports (field-sizing: content) { .composer textarea { field-sizing: content; resize: none; } }
    .composer textarea:focus-visible { outline: none; }
    .composer textarea::placeholder { color: var(--muted); }
    .send svg { width: 22px; height: 22px; }
    .form-error { color: var(--error); font-size:var(--font-control);line-height:var(--line-control); padding: 4px 4px 8px; overflow-wrap: anywhere; }
    .reference { color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); padding: 4px 7px; overflow-wrap: anywhere; }
    dialog.quicklook { position: absolute; margin: 0; inset: var(--chat-top) var(--preview-inset) auto auto;
      width: var(--preview-width); max-height: calc(100% - var(--chat-top) - var(--preview-inset)); z-index: 3;
      background: var(--inspector-bg, var(--surface)); color: var(--ink); border: 1px solid var(--line); border-radius: 12px;
      box-shadow: var(--dialog-shadow); }
    .quicklook:modal, .modal { position: fixed; inset: 0; margin: auto; width: min(440px, calc(100vw - 28px)); max-height: calc(100dvh - 28px); }
    dialog.quicklook:modal {
      --dialog-offset: min(11.5dvh, 88px);
      position: fixed; inset: var(--dialog-offset) 0 0; margin: auto;
      width: min(284px, calc(100vw - 48px)); max-height: calc(100dvh - var(--dialog-offset) - 24px);
    }
    .workspace-frame:has(.quicklook:modal)::after {
      --window-veil: color-mix(in srgb, var(--ink) 24%, transparent);
      inset-block-start: var(--workspace-header-height); border-start-start-radius: 0; border-start-end-radius: 0;
    }
    .quicklook .workspace-inspector-bar { padding: 8px 14px; min-height: 44px; border-bottom: 1px solid var(--line); background: var(--toolbar, var(--surface)); }
    .quicklook .workspace-inspector-bar p { flex: 1; min-width: 0; font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 600; color: var(--muted); }
    .quicklook .subtle { flex: none; font-size:var(--font-control);line-height:var(--line-control); color: var(--ink); }
    .quicklook .workspace-inspector-bar > :last-child { border-inline-start: 1px solid var(--line); border-start-start-radius: 0; border-end-start-radius: 0; }
    .preview-content { padding: 0 0 8px; }
    .file-preview-title { margin: 16px 16px 8px; font-size:var(--font-body); font-weight: 600; line-height:var(--line-body); overflow-wrap: anywhere; }
    .quicklook:has(iframe):not(:modal) .file-preview-title { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .dialog-bar { display: flex; gap: 5px; justify-content: flex-end; align-items: center; min-height: 36px; margin-bottom: 8px; }
    .dialog-bar h2 { font-weight: 650; font-size:var(--font-body);line-height:var(--line-body); margin-right: auto; }
    .preview-content iframe { display: block; border: 0; width: 100%; height: clamp(235px, 30.5dvh, 315px); background: var(--surface); }
    .quicklook:modal:has(iframe) .file-preview-title { margin: 4px 18px 2px; }
    .quicklook:modal .preview-content iframe { height: clamp(170px, 24dvh, 220px); }
    #preview-history { display: flex; align-items: center; flex-wrap: wrap; gap: 7px;
      margin: 0 clamp(14px, 1.65vw, 25px); padding-block: 10px; border-top: 1px solid var(--line);
      color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-variant-numeric: tabular-nums; }
    .preview-content pre { margin: 0; padding: 16px; max-height: 50dvh; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere;
      font:var(--font-control)/var(--line-control) var(--mono-font); }
    .preview-content p { padding: 16px; color: var(--muted); }
    .modal { padding: clamp(18px, 2.1vw, 32px); }
    .modal::backdrop { background: var(--window-veil); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); }
    #reference-dialog { width: min(500px, calc(100vw - 36px)); }
    .modal .dialog-bar { min-height: 0; }
    .modal .dialog-bar h2 { font-size:var(--font-section);line-height:var(--line-section); }
    .modal label { display: block; margin: 12px 0 5px; font-weight: 620; }
    .modal input { width: 100%; }
    .modal .actions { margin-top: 18px; padding-top: 13px; border-top: 1px solid var(--line); }
    #reference-dialog :is(label, input, button) { font-size:var(--font-body);line-height:var(--line-body); }
    #reference-dialog :is(input, button) { min-height: clamp(38px, 3vw, 46px); }
    #reference-dialog .actions button { padding-inline: 20px; font-weight: 550; }
    #reference-dialog .dialog-bar { margin-bottom: 20px; }
    #search-dialog {
      inset: clamp(64px, 14dvh, 136px) 0 auto;
      margin: 0 auto;
      width: min(560px, calc(100vw - 28px));
      max-height: min(540px, calc(100dvh - 110px));
      padding: 0;
      border: 1px solid var(--line);
      border-radius: 16px;
      background: var(--surface);
      box-shadow: 0 24px 64px color-mix(in srgb, #0f172a 22%, transparent), 0 0 0 1px color-mix(in srgb, var(--ink) 4%, transparent);
      overflow: hidden;
    }
    #search-dialog[open] { display: flex; flex-direction: column; animation: spotlight-in .16s cubic-bezier(.22,1,.36,1) both; }
    @keyframes spotlight-in { from { opacity: 0; transform: translateY(-8px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
    .spotlight-head {
      display: flex; align-items: center; gap: 10px;
      min-height: 54px; padding: 0 14px 0 16px;
      border-bottom: 1px solid var(--line);
      background: var(--surface);
    }
    .spotlight-head > svg { width: 18px; height: 18px; color: var(--muted); flex: none; }
    #search-dialog #thread-search {
      flex: 1; min-width: 0; min-height: 40px; margin: 0; padding: 6px 0;
      border: 0; border-radius: 0; background: transparent; box-shadow: none;
      color: var(--ink); font-size:var(--font-body); line-height:var(--line-body);
    }
    #search-dialog #thread-search:focus, #search-dialog #thread-search:focus-visible { outline: none; box-shadow: none; }
    #search-dialog #thread-search::placeholder { color: var(--muted); }
    #search-dialog #close-search {
      flex: none; min-width: auto; width: auto; height: auto; min-height: 44px;
      padding: 0 8px; border: 1px solid var(--line); border-radius: 6px;
      background: var(--panel); color: var(--muted);
      font:500 var(--font-caption)/var(--line-caption) var(--ui-font); letter-spacing: .02em;
    }
    @media (hover: hover) { #search-dialog #close-search:hover { background: var(--hover); color: var(--ink); } }
    .spotlight-section {
      padding: 10px 16px 4px;
      color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 600; letter-spacing: .04em;
    }
    #search-results {
      flex: 1; min-height: 0;
      display: grid; align-content: start; gap: 2px;
      max-height: min(360px, 46dvh); overflow-y: auto;
      margin: 0; padding: 6px 8px 10px;
    }
    #search-results .search-item {
      display: flex; align-items: center; gap: 10px;
      width: 100%; min-height: 44px; padding: 8px 10px;
      border: 1px solid transparent; border-radius: 10px;
      background: transparent; color: var(--ink);
      font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; text-align: start;
      transition: background .12s ease, color .12s ease;
    }
    #search-results .search-item > svg { width: 15px; height: 15px; color: var(--muted); flex: none; }
    #search-results .search-item-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #search-results .search-item-meta { display: inline-flex; align-items: center; gap: 6px; flex: none; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 450; }
    #search-results .search-item[data-active="true"],
    #search-results .search-item:focus-visible { background: var(--brand-soft); color: var(--brand-ink); outline: none; }
    #search-results .search-item[data-active="true"] > svg { color: var(--brand-ink); }
    @media (hover: hover) {
      #search-results .search-item:hover:not([data-active="true"]) { background: var(--hover); color: var(--ink); }
    }
    #search-results .search-empty { padding: 28px 12px; text-align: center; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); }
    .spotlight-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      min-height: 36px; padding: 6px 16px;
      border-top: 1px solid var(--line);
      background: var(--panel); color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption);
    }
    .spotlight-keys { display: inline-flex; align-items: center; gap: 10px; }
    .spotlight-keys kbd {
      display: inline-block; padding: 1px 5px; margin-right: 4px;
      border: 1px solid var(--line); border-radius: 4px;
      background: var(--surface); color: var(--ink); font:500 var(--font-caption)/var(--line-caption) var(--ui-font);
    }
    .queue-editor fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
    .queue-editor textarea { display: block; width: 100%; min-height: 92px; resize: vertical; }
    .queue-budget-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 10px; }
    .queue-editor .status-text { margin-top: 10px; }
    .settings { display: grid; gap: 3px; }
    .settings button { justify-content: flex-start; }
    #settings-popover {
      width: min(clamp(230px, 16.5vw, 254px), calc(100vw - 24px)); background: var(--toolbar); padding: 8px 10px;
    }
    #settings-popover h2 { color: var(--ink); font-size:var(--font-caption);line-height:var(--line-caption); }
    #settings-popover button { min-height: 34px; font-size:var(--font-control);line-height:var(--line-control); }
    #settings-popover button + button { border-top: 1px solid var(--line); border-top-left-radius: 0; border-top-right-radius: 0; }
    .inbox { overflow: auto; padding: clamp(16px, 1.9vw, 30px); }
    .inbox .column { width: 100%; gap: 14px; }
    .inbox h2 { margin: 4px 8px; font-size:var(--font-title);line-height:var(--line-title); font-weight: 650; letter-spacing: -.02em; }
    .inbox h2 span { margin-inline-start: 9px; font-weight: 450; color: var(--muted); }
    .inbox-row { display: grid; align-items: center; width: 100%; grid-template-columns: 10px auto minmax(0, 1fr) auto;
      gap: 1px clamp(7px, 1vw, 16px); min-height: clamp(66px, 7vw, 101px); padding: 10px clamp(10px, 1.35vw, 21px);
      border-bottom: 1px solid var(--line); border-radius: 0; background: var(--surface); overflow-wrap: anywhere; }
    .inbox-row strong { font-size:var(--font-body);line-height:var(--line-body); font-weight: 550; }
    .inbox-row strong { grid-column: 3; }
    .inbox-row > .workspace-icon { grid-row: 1 / span 2; grid-column: 2; color: var(--muted); }
    .inbox-row .status-text { grid-column: 3 / -1; }
    .inbox-row time { grid-column: 4; grid-row: 1; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-variant-numeric: tabular-nums; }
    .inbox-row[data-unread]:first-of-type { background: var(--tint); border-radius: var(--control-radius); }
    .inbox-dot { grid-row: 1 / span 2; width: 7px; height: 7px; border-radius: 50%; }
    .inbox-row[data-unread] .inbox-dot { background: var(--brand, var(--link)); }
    .brief { width: min(calc(100% - var(--avatar-size) - var(--message-gap)), 554px); box-shadow: var(--dialog-shadow); }
    .brief:not(.approval-card) { padding-inline: clamp(15px, 1.7vw, 26px); }
    .brief:not(.approval-card) h2 { margin-bottom: clamp(8px, .95vw, 14px); font-weight: 600; line-height:var(--line-body); }
    .brief-section { display: grid; grid-template-columns: minmax(76px, 25%) minmax(0, 1fr); gap: clamp(10px, .95vw, 14px);
      margin: 0; padding: 9px 0; border-bottom: 1px solid var(--line); font-size:var(--font-control); line-height:var(--line-control); }
    .brief-section strong { color: var(--muted); font-weight: 400; }
    .brief-section ul { margin: 0; padding: 0; list-style: none; }
    .brief .actions { margin-top: 15px; }
    .brief .actions button { min-height: 44px; padding-inline: 18px; }
    .brief:not(.approval-card) .actions { gap: clamp(7px, 1.1vw, 17px); margin-top: clamp(15px, 1.9vw, 29px); }
    .brief:not(.approval-card) .actions button { font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; }
    .brief:not(.approval-card) .actions .primary { min-width: min(100%, clamp(124px, 11.25vw, 172px)); }
    .brief:not(.approval-card) .actions button:not(.primary) { color: var(--muted); }
    .approval-card { width: min(100%, 585px); margin-inline: auto; box-shadow: 0 3px 12px color-mix(in srgb, var(--ink) 6%, transparent); }
    .approval-card h2 { display: flex; align-items: center; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--line); }
    .approval-card h2 svg {
      width: clamp(30px, 3vw, 46px); height: clamp(30px, 3vw, 46px); padding: clamp(6px, .8vw, 12px);
      border-radius: var(--control-radius); background: var(--panel);
    }
    .approval-tool { font:600 var(--font-control)/var(--line-control) var(--mono-font); overflow-wrap: anywhere; }
    .approval-arguments { margin: 8px 0; padding: 8px 10px; border-radius: var(--control-radius); background: var(--panel);
      max-height: 220px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; font-size:var(--font-caption);line-height:var(--line-caption); }
    .approval-card .actions button { flex: 1 1 105px; }
    .work-queue { padding-top: 12px; border-top: 1px solid var(--line); }
    .work-queue h2, .queue-body h3 { margin: 0; font-size:var(--font-body);line-height:var(--line-body); font-weight: 650; }
    .queue-count { margin-left: 8px; font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; color: var(--muted); }
    .queue-items { margin: 8px 0 0; padding: 0; list-style: none; border: 1px solid var(--line);
      border-radius: var(--panel-radius); background: var(--surface); }
    .queue-items > li { display: flex; flex-wrap: wrap; align-items: start; gap: 6px 14px; padding: 11px 13px; }
    .queue-items > li + li { border-top: 1px solid var(--line); }
    .queue-body { flex: 1 1 240px; min-width: 0; overflow-wrap: anywhere; }
    .queue-body h3, .queue-body details p { white-space: pre-wrap; }
    .queue-body .status-text, .queue-body details { margin-top: 3px; }
    .queue-body summary { color: var(--link); }
    .queue-blocked { color: var(--warning); }
    .queue-error { color: var(--error); margin-top: 4px; }
    .queue-actions { justify-content: flex-end; margin: 0 0 0 auto; }
    .queue-actions .subtle, .queue-pages .subtle { border: 1px solid var(--control-line); }
    .queue-actions .queue-stop { color: var(--error); }
    @media (hover: hover) { .queue-pages .subtle:hover:not(:disabled), .queue-actions .subtle:hover:not(:disabled) { background: var(--hover); } }
    @media (min-width: 1000px) {
      #app[data-docked][data-view=thread] { --window-width: 1400px; }
      #reference-dialog { inset-block-start: 30px; }
      .stage.preview-open .scroll { margin-inline-end: calc(var(--preview-width) + var(--preview-inset) + 23px); }
      .stage.preview-open .composer-area { margin-inline-end: calc(var(--preview-width) + var(--preview-inset) - 12px); }
      #app[data-docked][data-view=thread] .toolbar h1 { translate: none; }
      #app[data-docked][data-view=thread] #close-docked { display: inline-grid; }
      #app[data-docked] .stage { --preview-width: clamp(330px, 32vw, 492px); }
      #app[data-docked] .stage.preview-open :is(.scroll, .composer-area) { margin-inline-end: var(--preview-width); }
      #app[data-docked] .scroll { padding-top: 20px; }
      #app[data-docked] .thread-heading { margin: 0 0 16px; font-size:var(--font-section);line-height:var(--line-section); overflow-wrap: anywhere; }
      #app[data-docked] dialog.quicklook {
        inset: 0 0 0 auto; height: 100%; max-height: 100%; padding: 0 clamp(14px, 2.1vw, 32px);
        border: 0; border-inline-start: 1px solid var(--line); border-radius: 0; box-shadow: none; background: var(--inspector-bg, var(--sidebar));
      }
      #app[data-docked] .quicklook .workspace-inspector-bar { padding-inline: 0; }
      #app[data-docked] .quicklook .workspace-inspector-bar p { font-weight: 600; color: var(--ink); }
      #app[data-docked] #close-quicklook { display: none; }
      #app[data-docked] .preview-content {
        margin-block: 18px; padding: 0; background: var(--surface); border: 1px solid var(--line); border-radius: var(--panel-radius); overflow: hidden;
        box-shadow: var(--dialog-shadow);
      }
      #app[data-docked] .delivery .assistant-mark,
      #app[data-docked] .stage:has(#open-file:enabled) .delivery:not(:has(.file-row + .file-row)) .file-row { display: none; }
      #app[data-docked] .delivery { margin-inline-start: 0; }
      #app[data-docked] .delivery .reply-bubble { padding: 0; border: 0; background: transparent; box-shadow: none; }
    }
    @media (min-width: 681px) and (max-width: 900px) {
      .toolbar .workspace-icon-button { width: 31px; }
      .toolbar h1 { text-align: start; }
    }
    @media (max-width: 680px) {
      .kada-desktop:has(.workspace-frame) { --compact-block-gutter: clamp(8px, calc(19vw - 66px), 32px); }
      .toolbar { padding-inline: 7px; gap: 3px; }
      .toolbar .workspace-icon-button { width: 32px; height: 44px; }
      .toolbar h1 { font-size:var(--font-body);line-height:var(--line-body); }
      .toolbar-mark { display: flex; align-items: center; gap: 4px; padding: 0 7px 0 4px;
        border-inline-end: 1px solid var(--line); font-size:var(--font-body); line-height:var(--line-solid); font-weight: 620; }
      .toolbar-mark img { width: 24px; }
      .toolbar-start, .toolbar-end { gap: 0; }
      .stage { --chat-gutter: clamp(14px, 4.8vw, 25px); --avatar-size: 27px; --message-font:var(--font-body); --message-gap: 8px; }
      .stage .column { gap: 18px; }
      .scroll { padding: 24px var(--chat-gutter) 18px; }
      .inbox { padding: 16px 14px; }
      .message p, .reply-bubble { padding: 7px 12px; }
      .delivery .reply-bubble { font-size: var(--message-font); }
      .delivery details { margin-top: 8px; }
      .delivery .file-row { margin-top: 9px; min-height: 36px; font-size:var(--font-control);line-height:var(--line-control); }
      .delivery-history .file-row { flex-wrap: wrap; }
      .delivery-history .file-row time { order: 1; width: 100%; padding: 0; border: 0; }
      .inbox-row .status-text { grid-column: 3 / -1; }
      .composer-area { padding: 1px clamp(13px, 3.6vw, 18px) 20px; }
      .composer { min-height: 0; padding: 0 2px; align-items: flex-end; }
      .composer textarea, .modal input { font-size:var(--font-section);line-height:var(--line-section); }
      .composer textarea { min-height: 44px; padding: 10px 5px; }
      .composer textarea::placeholder { font-size:var(--font-control);line-height:var(--line-control); }
      .composer #attach { width: 44px; height: 44px; }
      .composer .send svg { width: 15px; height: 15px; }
      .quicklook .subtle { min-height: 44px; }
      .sidebar-assistant { min-height: 44px; }
      #reference-dialog :is(input, button) { min-height: 44px; }
      #reference-dialog input { font-size:var(--font-section);line-height:var(--line-section); }
      .question-choices button, .work-queue .actions button, .work-queue summary { min-height: 44px; }
      .queue-editor button { min-height: 44px; }
      .work-queue summary { padding-block: 10px; }
      .queue-body { flex-basis: 100%; }
      .work-queue, .approval-card { margin-inline-start: 0; }
      .approval-card { width: 100%; }
      .quicklook .workspace-inspector-bar { padding-top: 0; }
    }
    @media (max-width: 480px) {
      #back, #forward { display: none; }
      .toolbar .workspace-icon-button { width: 38px; }
      .delivery .file-row { min-height: 44px; }
      .inbox-row time { grid-column: 3; grid-row: 3; }
      .inbox-dot { grid-row: 1 / span 2; }
    }
    @media (max-width: 360px) {
      .toolbar-mark span { display: none; }
      .toolbar .workspace-icon-button { width: 32px; }
    }
    ${workbenchFollowupStyle}
    ${followupsViewStyle}
    ${reportViewStyle}
    ${workbenchBrandStyle}
    ${overviewStyle}
    ${workspaceFeedbackStyle}
    ${productPagesStyle}
    ${kadaCompanionStyle}
    ${feedViewStyle}
    .workbench-desktop :is(.overview-heading,.product-page-heading,.followups-heading,.feed-heading) h2 { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    .workbench-desktop :is(.overview-heading,.product-page-heading,.followups-heading,.feed-heading) p { margin-top:0; }
    #app .brief { min-width: 0; width: min(calc(100% - var(--avatar-size) - var(--message-gap)), 620px); box-shadow: none; }
    #app .brief .state-card-head { flex-wrap: wrap; align-items: flex-start; gap: 7px 12px; padding: 0; border: 0; }
    #app .brief .state-card-head h2 { min-width: 0; margin: 0; padding: 0; border: 0; overflow-wrap: anywhere; font-size:var(--font-body); line-height:var(--line-body); font-weight: 600; }
    #app .brief-status { flex: none; padding: 2px 8px; border-radius: 999px; background: var(--panel); }
    #app .brief-summary { margin-top: 8px; color: var(--muted); font-size:var(--font-control); line-height:var(--line-control); }
    #app .brief .brief-questions { margin: 9px 0 0; padding-inline-start: 18px; font-size:var(--font-control); line-height:var(--line-control); }
    #app .brief-workspace { margin-top: 10px; }
    #app .brief-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
    #app .brief-chip { min-width: 0; max-width: 100%; padding: 4px 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel); color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); overflow-wrap: anywhere; }
    #app .brief-choices { display: grid; grid-template-columns: minmax(0, 1fr); gap: 7px; margin-top: 16px; }
    #app .brief-choice { display: flex; align-items: center; gap: 11px; width: 100%; min-width: 0; min-height: 58px; padding: 12px 14px; border: 1px solid var(--line); border-radius: var(--control-radius); background: var(--surface); color: var(--ink); text-align: start; }
    #app .brief-choice-copy { display: grid; gap: 3px; flex: 1; min-width: 0; overflow-wrap: anywhere; }
    #app .brief-choice-copy strong { font-size:var(--font-control); line-height:var(--line-control); font-weight: 600; }
    #app .brief-choice-copy > span { color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); }
    #app .brief-choice > svg { color: var(--muted); }
    #app .brief-choice.is-primary { border-color: var(--primary); background: var(--primary); color: var(--primary-fg); }
    #app .brief-choice.is-primary :is(svg, .brief-choice-copy > span) { color: inherit; }
    #app .brief-choice.is-primary .brief-choice-copy > span { opacity: .85; }
    #app .brief-details { min-width: 0; margin-top: 12px; border-top: 1px solid var(--line); }
    #app .brief-details summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; padding-block: 9px; list-style: none; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); cursor: pointer; overflow-wrap: anywhere; }
    #app .brief-details summary::-webkit-details-marker { display: none; }
    #app .brief-details summary > svg { width: 14px; height: 14px; }
    #app .brief-details[open] > summary > svg { transform: rotate(90deg); }
    #app .brief-section { grid-template-columns: minmax(0, 86px) minmax(0, 1fr); gap: 12px; padding-block: 8px; border: 0; font-size:var(--font-caption);line-height:var(--line-caption); }
    #app .brief-section > * { min-width: 0; overflow-wrap: anywhere; }
    #app .brief-details li { white-space: pre-wrap; }
    #app .brief-verification { margin-top: 10px; }
    #app .brief-verification h3 { margin: 0; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; }
    #app .brief-details pre { max-width: 100%; max-height: 260px; margin: 8px 0; padding: 10px 12px; border: 1px solid var(--line); border-radius: var(--control-radius); background: var(--panel); color: var(--ink); font:var(--font-caption)/var(--line-caption) var(--mono-font); white-space: pre-wrap; overflow-wrap: anywhere; overflow: auto; }
    #app .brief-audit[open] > summary > svg { transform: rotate(90deg); }
    #app .question-choices { display: grid; grid-template-columns: minmax(0, 1fr); width: min(100%, 520px); gap: 7px; margin-top: 12px; }
    #app .question-choice { display: flex; align-items: center; gap: 10px; width: 100%; min-width: 0; min-height: 44px; padding: 10px 12px; border: 1px solid var(--control-line); border-radius: var(--control-radius); background: var(--surface); color: var(--ink); font-size:var(--font-control); line-height:var(--line-control); text-align: start; overflow-wrap: anywhere; }
    #app .question-choice-label { flex: 1; min-width: 0; }
    #app .question-choice-number { display: grid; place-items: center; flex: none; min-width: 22px; height: 22px; padding-inline: 4px; border: 1px solid var(--line); border-radius: 7px; background: var(--panel); color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
    #app .question-choice-arrow { flex: none; color: var(--muted); }
    #app .question-choice[data-selected] { border-color: var(--focus); background: var(--brand-soft); color: var(--brand-ink); }
    #app .question-choice.is-custom { width: fit-content; max-width: 100%; border-color: transparent; background: transparent; color: var(--muted); }
    #app .question-help { margin-top: 8px; }
    #app .approval-card { margin-inline: 0; margin-inline-start: calc(var(--avatar-size) + var(--message-gap)); }
    #app .approval-tool { display: inline-flex; align-items: center; gap: 7px; max-width: 100%; margin-block: 12px 8px; padding: 6px 9px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); color: var(--ink); font:500 var(--font-caption)/var(--line-caption) var(--mono-font); }
    #app .approval-tool > svg { width: 16px; height: 16px; padding: 0; background: none; color: var(--muted); }
    #app .approval-tool > span { min-width: 0; overflow-wrap: anywhere; }
    #app .approval-arguments { margin-block: 10px; padding: 4px 12px; border: 1px solid var(--line); background: var(--panel); }
    #app .approval-arguments > div { display: grid; grid-template-columns: minmax(0, 30%) minmax(0, 1fr); gap: 12px; padding-block: 8px; }
    #app .approval-arguments > div + div { border-top: 1px solid var(--line); }
    #app .approval-arguments dt { color: var(--muted); }
    #app .approval-arguments dt::after { content: none; }
    #app .approval-arguments dd { min-width: 0; margin: 0; color: var(--ink); white-space: pre-wrap; }
    #app .approval-card .actions { gap: 8px; margin-top: 14px; }
    #app .approval-card .actions button { min-height: 44px; }
    #app .approval-card .actions .subtle { color: var(--muted); }
    #app :is(.brief-choice, .question-choice):disabled { opacity:1;cursor:default;border-color:var(--line);background:var(--panel);color:var(--muted);box-shadow:none; }
    #app :is(.brief-choice, .question-choice, .brief-details summary, .approval-card .actions button):focus-visible { outline:var(--button-focus-width) solid var(--focus); outline-offset:var(--button-focus-offset); }
    @media (hover: hover) {
      #app :is(.brief-choice, .question-choice):hover:not(:disabled) { background: var(--hover); }
      #app .brief-choice.is-primary:hover:not(:disabled) { background: var(--primary); filter: brightness(.94); }
    }
    @media (max-width: 680px) {
      #app .brief { width: 100%; margin-inline-start: 0; }
      #app .brief > .assistant-mark, #app .kada-companion-header { display: none; }
      #app .brief-section, #app .approval-arguments > div { grid-template-columns: minmax(0, 1fr); gap: 3px; }
      #app .brief-choice { padding: 11px 12px; }
    }
    #app .toolbar-end { min-width: 0; }
    #app .composer { grid-template-columns: 36px minmax(0, 1fr) 36px 36px; }
    #app .composer #voice-input { grid-column: 3; grid-row: 1; display: grid; place-items: center; width: 36px; height: 36px; padding: 8px; border-radius: var(--control-radius); color: var(--muted); background: color-mix(in srgb, var(--panel) 68%, transparent); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
    #app .composer .send { grid-column: 4; }
    #app #voice-input[data-recording="true"] { color: var(--brand-ink); background: color-mix(in srgb, #f28a80 20%, var(--surface)); animation: voice-recording-pulse 1.8s ease-in-out infinite; }
    @keyframes voice-recording-pulse { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--brand) 18%, transparent); } 50% { box-shadow: 0 0 0 5px color-mix(in srgb, #f28a80 8%, transparent); } }
    #app .onboarding-setup { width: min(100%, 460px); margin: 26px auto 0; padding: 12px 14px; text-align: start; border: 1px solid var(--line); border-radius: 16px; background: color-mix(in srgb, var(--surface) 82%, transparent); box-shadow: var(--card-shadow); backdrop-filter: blur(20px) saturate(135%); -webkit-backdrop-filter: blur(20px) saturate(135%); }
    .onboarding-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 9px; }
    .onboarding-head h3 { margin: 0; font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 550; color: var(--muted); }
    .onboarding-dismiss { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border-radius: 50%; color: var(--muted); font-size:var(--font-section); line-height:var(--line-solid); }
    .onboarding-shortcuts { display: flex; flex-wrap: wrap; gap: 7px; }
    .onboarding-shortcut { min-height: 34px; padding: 6px 11px; border: 1px solid var(--line); border-radius: 999px; background: color-mix(in srgb, var(--panel) 76%, transparent); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; }
    @media (hover: hover) { #app .composer #voice-input:hover:not(:disabled), .onboarding-dismiss:hover, .onboarding-shortcut:hover { background: var(--hover); color: var(--ink); } }
    @media (prefers-color-scheme: dark) { #app #voice-input[data-recording="true"] { background: color-mix(in srgb, var(--brand) 22%, var(--surface)); } }
    @media (prefers-reduced-motion: reduce) { #app #voice-input[data-recording="true"] { animation: none; } }
    #execution-mode-toggle { display: inline-flex; align-items: center; justify-content: center; flex: none; gap: 5px; min-height: 32px; padding: 6px 11px; border: 1px solid var(--line); border-radius: 999px; background: color-mix(in srgb, var(--panel) 82%, transparent); color: var(--muted); font-size:var(--font-caption); font-weight: 500; line-height:var(--line-caption); white-space: nowrap; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
    #execution-mode-toggle svg { width: 14px; height: 14px; }
    #execution-mode-toggle[data-mode=direct] svg { color: var(--brand-ink); }
    #execution-mode-toggle[hidden], #app[data-disconnected=true] #execution-mode-toggle { display: none; }
    #execution-mode-toggle:disabled { cursor:default; opacity:1; }
    #execution-mode-toggle:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
    @media (hover: hover) { #execution-mode-toggle:hover:not(:disabled) { background: var(--hover); border-color: var(--control-line); color: var(--ink); } }
    @media (max-width: 680px) {
      #app:is([data-view=new], [data-view=thread]) .toolbar { grid-template-columns: auto minmax(0, 1fr); }
      #app:is([data-view=new], [data-view=thread]) #title { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      #app:is([data-view=new], [data-view=thread]) .toolbar-end { grid-column: 2; }
      #app #execution-mode-toggle { min-height: 44px; padding-inline: 8px; }
      #app #assistant-select-label select { max-width: 96px; height: 44px; min-height: 44px; }
      #app .composer { grid-template-columns: 44px minmax(0, 1fr) 44px 44px; }
      #app .composer #voice-input { width: 44px; height: 44px; }
      #app .toolbar-end { gap: 2px; }
      #app .toolbar-end #assistant-select-label { min-width: 0; }
      #app .toolbar-end #chat-assistant { max-width: 88px; }
      #app .onboarding-setup { padding: 10px 12px; }
      .onboarding-dismiss { width: 44px; height: 44px; margin-block: -8px; margin-inline-end: -8px; }
      .onboarding-shortcut { min-height: 44px; padding-inline: 10px; }
    }
    ${kadaButtonStyle}
  </style>
<link rel="icon" href="/workbench/icon.svg">
</head>
<body class="kada-desktop workbench-desktop light-workspace product-ui">
  ${workspaceIcons}
  <svg hidden aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <symbol id="i-clip" viewBox="0 0 24 24"><path d="M20 10l-8.8 8.8a4 4 0 0 1-5.7-5.6l8.8-8.9a2.6 2.6 0 1 1 3.7 3.7l-8.8 8.8a1.1 1.1 0 0 1-1.6-1.6l7.2-7.2"/></symbol>
    <symbol id="i-send" viewBox="0 0 24 24"><path d="M12 19V5m-6 6 6-6 6 6"/></symbol>
    <symbol id="i-mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></symbol>
    <symbol id="i-phone" viewBox="0 0 24 24"><path d="m5 3 4 4-2 3a14 14 0 0 0 7 7l3-2 4 4-2 2C10 21 3 14 3 5ZM15 3a6 6 0 0 1 6 6M15 7a2 2 0 0 1 2 2"/></symbol>
  </svg>
  <template id="file-icon"><svg aria-hidden="true"><use href="#i-file"/></svg></template>
  <template id="execution-direct-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/></svg></template>
  <template id="execution-confirm-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="m7 9 1 1 2-2m3 1h4m-10 6 1 1 2-2m3 1h4"/></svg></template>
  <template id="verified-icon">${workspaceIcon('verified')}</template>
  <template id="chat-icon">${workspaceIcon('chat')}</template>
  <template id="feed-sliders-icon">${workspaceIcon('sliders')}</template>
  <template id="quicklook-icon">${workspaceIcon('eye')}</template>
  <template id="calendar-icon">${workspaceIcon('calendar')}</template>
  <template id="back-icon">${workspaceIcon('back')}</template>
  <template id="forward-icon">${workspaceIcon('forward')}</template>
  <template id="folder-icon">${workspaceIcon('folder')}</template>
  <template id="search-icon">${workspaceIcon('search')}</template>
  <template id="close-icon">${workspaceIcon('close')}</template>
  <template id="more-icon">${workspaceIcon('more')}</template>
  <template id="clock-icon">${workspaceIcon('clock')}</template>
  <template id="globe-icon">${workspaceIcon('globe')}</template>
  <template id="eye-icon">${workspaceIcon('eye')}</template>
  <template id="product-tasks-icon"><svg class="workspace-icon" aria-hidden="true"><use href="#i-product-tasks"/></svg></template>
  <template id="send-icon">${workspaceIcon('send')}</template>
  <template id="queue-edit-icon">${workspaceIcon('new')}</template>
  <template id="queue-retry-icon">${workspaceIcon('forward')}</template>
  <template id="queue-stop-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg></template>
  <template id="kada-companion-template">${kadaCompanionSvg}</template>
  <div class="workspace-frame kada-window" id="app">
    ${productShellMarkup}
    <main class="main">
      <header class="toolbar workspace-toolbar">
        <div class="toolbar-start">
          <span class="toolbar-mark"><img src="/workbench/icon.svg" alt=""> <span>Kada</span></span>
          <button type="button" class="subtle" id="report-back" hidden>${workspaceIcon('back')}返回会话</button>
          <button type="button" class="workspace-icon-button" id="back" aria-label="返回上一页" disabled>${workspaceIcon('back')}</button>
          <button type="button" class="workspace-icon-button" id="forward" aria-label="前往下一页" disabled>${workspaceIcon('forward')}</button>
          <button type="button" class="workspace-icon-button" id="toggle" aria-label="切换侧栏" aria-controls="sidebar" aria-expanded="true">${workspaceIcon('pane')}</button>
          ${kadaCompanionHeaderMarkup}
        </div>
        <h1 id="title">Kada 工作台</h1>
        <div class="toolbar-end">
          <label class="assistant-select" id="assistant-select-label"><span class="sr-only">本次会话助手</span><select id="chat-assistant" aria-label="本次会话助手"><option value="">通用助手</option></select></label>
          <button type="button" id="execution-mode-toggle" aria-label="切换执行模式" hidden></button>
          <button type="button" class="workspace-icon-button" id="voice-call-btn" aria-label="发起实时语音通话" title="实时语音通话" hidden>${workspaceIcon('phone')}</button>
          <button type="button" class="workspace-icon-button" id="toolbar-new" aria-label="新对话" title="新对话">${workspaceIcon('new')}</button>
          <button type="button" class="workspace-icon-button" id="inspector-toggle" aria-label="上下文检查器" aria-controls="quicklook" aria-expanded="false" title="上下文检查器 (⌘.)" hidden>${workspaceIcon('pane')}</button>
          <button type="button" class="subtle" id="report-export" popovertarget="report-export-menu" hidden>${workspaceIcon('external')}导出</button>
          <button type="button" class="workspace-icon-button" id="search" aria-label="搜索会话" aria-haspopup="dialog">${workspaceIcon('search')}<kbd id="toolbar-search-shortcut" aria-hidden="true">⌘K</kbd></button>
          <button type="button" class="workspace-icon-button" id="notifications" aria-label="收件箱">${workspaceIcon('bell')}</button>
          <button type="button" class="workspace-icon-button" id="settings" aria-label="项目设置" popovertarget="settings-popover">${workspaceIcon('sliders')}</button>
          <button type="button" class="workspace-icon-button" id="close-docked" aria-label="切回浮动快览" title="切回浮动快览">${workspaceIcon('pane')}</button>
        </div>
      </header>
      <section id="stage" class="stage" aria-label="会话">
        <div class="scroll" id="scroll">
          <div class="column">
            <div>
              <h2 class="thread-heading" id="thread-heading" hidden></h2>
              <div class="column" id="column"></div>
            </div>
            <section class="inline-state work-queue" id="work-queue" aria-label="工作队列" tabindex="-1" hidden></section>
          </div>
        </div>
        <div class="composer-area">
          <p class="form-error" id="error" role="alert" hidden></p>
          <form class="composer" id="compose" hidden>
            <label for="message" class="sr-only">消息</label>
            <textarea id="message" rows="1" maxlength="32000" placeholder="给 Kada 发消息…" required></textarea>
            <div class="composer-controls">
              <button type="button" class="attach-file" id="attach" aria-label="添加文件" title="添加文件" popovertarget="attachment-menu">${workspaceIcon('add')}</button>
              <button type="button" class="workspace-icon-button" id="voice-input" aria-label="语音输入" title="语音输入" aria-pressed="false" data-recording="false">${workspaceIcon('mic')}</button>
              <button type="submit" class="send" id="send" aria-label="发送">${workspaceIcon('send')}</button>
            </div>
          </form>
          <p class="composer-note composer-model" id="composer-model"></p>
          <input type="file" id="attachment-file" hidden>
          <div id="reference" class="composer-note reference" hidden><span id="reference-name"></span><button type="button" id="reference-remove" aria-label="移除所选文件">${workspaceIcon('close')}</button></div>
          <p id="upload-state" class="composer-note" role="status" hidden></p>
        </div>
        <dialog class="quicklook workspace-inspector" id="quicklook" aria-labelledby="quicklook-title">
          <div class="workspace-inspector-bar">
            <p class="sr-only" id="quicklook-title">上下文检查器</p>
            <div class="inspector-tabs" role="tablist" aria-label="上下文检查器">
              <button type="button" role="tab" id="inspector-tab-preview" data-inspector-tab="preview" aria-controls="inspector-preview" aria-selected="true" tabindex="0">快览</button>
              <button type="button" role="tab" id="inspector-tab-sources" data-inspector-tab="sources" aria-controls="inspector-sources" aria-selected="false" tabindex="-1">依据</button>
              <button type="button" role="tab" id="inspector-tab-followup" data-inspector-tab="followup" aria-controls="inspector-followup" aria-selected="false" tabindex="-1">跟进</button>
            </div>
            <button type="button" class="workspace-icon-button" id="close-quicklook" aria-label="关闭上下文检查器">${workspaceIcon('close')}</button>
          </div>
          <section class="inspector-panel inspector-preview" id="inspector-preview" role="tabpanel" aria-labelledby="inspector-tab-preview" tabindex="0">
            <h2 class="file-preview-title" id="preview-name"></h2>
            <div class="preview-content" id="preview-content"></div>
            <p id="preview-history" hidden></p>
            <div class="inspector-preview-actions"><button type="button" class="subtle" id="open-file" disabled>${workspaceIcon('external')}<span id="open-file-label">打开文件</span></button></div>
          </section>
          <section class="inspector-panel inspector-context" id="inspector-sources" role="tabpanel" aria-labelledby="inspector-tab-sources" tabindex="0" hidden>
            <h2>文件与报告来源</h2><div id="inspector-source-list"></div>
            <div class="inspector-verification" id="inspector-verification" hidden></div>
            <p class="inspector-scope">核验范围：只显示本会话已记录的实际文件与交付状态，不自动推断未提供的依据</p>
            <p class="inspector-scope">已核验表示文件与验收时一致；已读取表示已在此处打开内容，不代表每项结论都已核实。</p>
          </section>
          <section class="inspector-panel inspector-context" id="inspector-followup" role="tabpanel" aria-labelledby="inspector-tab-followup" tabindex="0" hidden><h2>会话跟进</h2><div id="inspector-followup-content"></div></section>
        </dialog>
      </section>
      <section id="notices" class="inbox" hidden aria-label="动态"><div class="column" id="inbox-content"></div></section>
      ${overviewMarkup}
      ${followupsViewMarkup}
      ${reportViewMarkup}
      ${productPagesMarkup}
      ${productSettingsMarkup}
      ${productMobileMarkup}
    </main>
  </div>
  <div class="workspace-popover" id="attachment-menu" popover role="group" aria-label="添加资料">
    <button type="button" id="upload-file-button">${workspaceIcon('clip')}上传文件</button>
    <button type="button" id="reference-existing">${workspaceIcon('folder')}引用工作区文件</button>
  </div>
  <div class="workspace-popover" id="settings-popover" popover role="group" aria-labelledby="settings-title">
    <h2 id="settings-title">项目设置</h2>
    <button type="button" id="open-product-settings">${workspaceIcon('settings')}全部设置</button>
    <button type="button" id="open-dashboard">${workspaceIcon('pane')}工作面板</button>
    <button type="button" id="open-followups">${workspaceIcon('calendar')}定时跟进</button>
    <button type="button" id="open-workboard">${workspaceIcon('board')}工作看板</button>
    <button type="button" data-link="model">${workspaceIcon('sliders')}项目模型</button>
    <button type="button" data-link="assistants">${workspaceIcon('chat')}项目助手</button>
    <button type="button" data-link="teams">${workspaceIcon('folder')}项目团队</button>
    <button type="button" data-link="mcp">${workspaceIcon('board')}MCP 工具</button>
    <button type="button" id="dock-preview" aria-pressed="false">${workspaceIcon('pane')}常驻交付预览</button>
  </div>
  <dialog class="modal kada-controls" id="search-dialog" aria-labelledby="search-title">
    <h2 id="search-title" class="sr-only">搜索会话</h2>
    <div class="spotlight-head">
      ${workspaceIcon('search')}
      <input type="search" id="thread-search" aria-label="会话名称" placeholder="搜索当前项目的会话…" autofocus>
      <button type="button" id="close-search" aria-label="关闭搜索">Esc</button>
    </div>
    <p class="spotlight-section" id="search-section">最近会话</p>
    <div id="search-results" role="listbox" aria-live="polite"></div>
    <div class="spotlight-foot">
      <span class="spotlight-keys"><span><kbd>↑</kbd><kbd>↓</kbd>选择</span><span><kbd>↵</kbd>打开</span></span>
      <span id="search-count"></span>
    </div>
  </dialog>
  <dialog class="modal feed-settings-modal" id="feed-settings-dialog" aria-labelledby="feed-settings-title">
    <div class="dialog-bar">
      <h2 id="feed-settings-title">动态偏好</h2>
      <button type="button" class="feed-settings-close" id="feed-settings-close" aria-label="关闭动态设置">${workspaceIcon('close')}</button>
    </div>
    <form id="feed-settings-form">
      <fieldset id="feed-settings-fields">
        <label class="feed-settings-switch" for="feed-settings-enabled">
          <span>每日自动生成动态</span><input type="checkbox" role="switch" id="feed-settings-enabled">
        </label>
        <label for="feed-settings-time">每日推送时间</label>
        <input type="time" id="feed-settings-time" required aria-describedby="feed-settings-zone">
        <p class="feed-settings-zone" id="feed-settings-zone"></p>
        <label for="feed-settings-instructions">关注偏好</label>
        <textarea id="feed-settings-instructions" rows="4" maxlength="1000" placeholder="用一句话告诉 Kada 你想在动态里看到什么，例如：多关注 AI 行业动态、项目进展汇总和定时巡检结果…"></textarea>
        <div class="feed-settings-actions">
          <button type="submit" class="feed-button feed-button-primary" id="feed-settings-save">保存偏好</button>
          <button type="button" class="feed-button" id="feed-settings-generate">立即生成今日动态</button>
        </div>
      </fieldset>
      <p class="feed-settings-status" id="feed-settings-status" role="status" aria-live="polite" hidden></p>
    </form>
    <button type="button" class="feed-settings-link" id="feed-settings-routines">管理定时任务</button>
  </dialog>
  <dialog class="modal kada-controls" id="reference-dialog" aria-labelledby="reference-title">
    <form method="dialog" id="reference-form">
      <div class="dialog-bar"><h2 id="reference-title">引用工作区文件</h2></div>
      <label for="reference-path">工作区内的相对路径</label>
      <input id="reference-path" maxlength="4096" placeholder="资料/报价.pdf" autofocus>
      <div class="actions kada-action-row">
        <button type="button" id="reference-cancel">取消</button>
        <button type="submit" class="primary">确定</button>
      </div>
    </form>
  </dialog>
  <dialog class="modal kada-controls queue-editor" id="queue-edit-dialog" aria-labelledby="queue-edit-title" aria-describedby="queue-edit-note">
    <form id="queue-edit-form">
      <div class="dialog-bar"><h2 id="queue-edit-title">编辑排队工作</h2></div>
      <fieldset id="queue-edit-fields">
        <div class="queue-edit-body">
          <label for="queue-edit-message">工作要求</label>
          <textarea id="queue-edit-message" maxlength="32000" rows="4" required autofocus></textarea>
          <div class="queue-budget-fields">
            <div>
              <label for="queue-edit-cost">费用上限（US$）</label>
              <input id="queue-edit-cost" type="number" min="0" step="any" required>
            </div>
            <div>
              <label for="queue-edit-duration">时限（秒）</label>
              <input id="queue-edit-duration" type="number" min="0.001" step="0.001" required>
            </div>
          </div>
          <div class="queue-token-field">
            <label for="queue-edit-tokens">Token 用量上限（选填）</label>
            <input id="queue-edit-tokens" type="number" min="1" step="1" placeholder="不设上限">
          </div>
          <p id="queue-edit-error" class="status-text queue-error" role="alert" hidden></p>
        </div>
        <div class="queue-edit-footer">
          <p id="queue-edit-note" class="status-text queue-confirmation-note">${workspaceIcon('verified')}保存后仅更新待办要求和预算，执行前仍需确认新方案。</p>
          <div class="actions kada-action-row">
            <button type="button" id="queue-edit-cancel">取消修改</button>
            <button type="submit" class="primary" id="queue-edit-save">保存待办</button>
          </div>
        </div>
      </fieldset>
    </form>
  </dialog>
  ${workbenchFollowupMarkup}
  <script nonce="__WORKBENCH_NONCE__">
    ${workspaceFeedbackScript}
    ${workspacePopoverScript}
    ${settingsFilterScript}
    const route = '/workbench';
    const key = 'kada.workbench';
    const byId = id => document.getElementById(id);
    const app = byId('app');
    const field = byId('message');
    const quicklook = byId('quicklook');
    const searchDialog = byId('search-dialog');
    const searchField = byId('thread-search');
    const wide = matchMedia('(min-width: 1000px)');
    const narrow = matchMedia('(max-width: 680px)');
    const statuses = {
      initializing: '正在准备', queued: '已排队', running: '执行中', verifying: '验收中',
      awaiting_confirmation: '等待确认', waiting_user: '等待答复', clarifying: '正在澄清',
      waiting_assistant: '等待协作结果', paused: '已暂停', budget_limited: '已达到预算上限',
      needs_attention: '需要处理', blocked: '执行受阻', failed: '执行失败', cancelled: '已取消',
      completed: '已交付', interrupted: '当前工作已停止'
    };
    const live = new Set(['initializing', 'queued', 'running', 'verifying']);
    let token = sessionStorage.getItem(key);
    let onboardingDismissed = sessionStorage.getItem('kada.onboarding.dismissed') === 'true';
    let directory;
    let view = 'chat';
    const initial = new URLSearchParams(location.search);
    let docked = initial.get('preview') === 'docked';
    let selected = initial.get('task');
    let selectedAssistant = initial.get('assistant') || '';
    let executionMode = 'direct';
    let executionModeSaving = false;
    let feedDiscussionBusy = false;
    let current;
    let older = [];
    let before = null;
    let reference = '';
    let referenceName = '';
    let fileUpload;
    let uploading = false;
    let draft;
    let sending = false;
    let actingTask;
    let loading = false;
    let selectionVersion = 0;
    let taskReadVersion = 0;
    let voiceInput;
    let voiceHintTimer;
    let preview;
    let inspectorTab = 'preview', inspectorDismissed = false, inspectorReport, inspectorOwner;
    const inspectorFileStates = new Map();
    const deliveryDate = new Intl.DateTimeFormat('zh-CN', {
      month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
    const navigation = [];
    let navigationIndex = -1;
    const decidingApprovals = new Set();
    const queueDecisions = new Map();
    const queuePanel = byId('work-queue');
    const queueEditDialog = byId('queue-edit-dialog');
    const queueEditForm = byId('queue-edit-form');
    const queueEditFields = byId('queue-edit-fields');
    let queueEdit;
    let queuePageRequest = null;
    let queueReadError = '';
    let queueRenderKey;

    function element(tag, text = '', className = '') {
      const node = document.createElement(tag);
      node.textContent = text;
      node.className = className;
      return node;
    }
    function button(text, action, className = 'subtle') {
      const node = element('button', text, className);
      node.type = 'button';
      node.addEventListener('click', action);
      return node;
    }
    function icon(id) {
      return byId(id + '-icon').content.cloneNode(true);
    }
    function assistantMark(className = '') {
      const mark = element('img', '', className);
      mark.src = route + '/icon.svg';
      mark.alt = 'Kada';
      return mark;
    }
    function error(message = '') {
      const node = byId('error');
      node.textContent = message;
      node.hidden = !message;
    }
    async function api(path, payload, contentType = 'application/json') {
      const headers = token ? { Authorization: 'Bearer ' + token } : {};
      if (payload !== undefined) headers['Content-Type'] = contentType;
      const response = await fetch(route + path, {
        method: payload === undefined ? 'GET' : 'POST', headers,
        body: payload === undefined ? undefined : contentType === 'application/json' ? JSON.stringify(payload) : payload,
        signal: AbortSignal.timeout(contentType === 'audio/wav' ? 45000 : 25000)
      });
      const data = await response.json();
      if (response.status === 401) {
        sessionStorage.removeItem(key);
        token = null;
        stopVoiceInput(true);
        byId('voice-call-btn').hidden = true;
        connectionError = data.error || '工作台连接已失效，请从 Kada 重新打开。';
        app.dataset.disconnected = 'true';
        byId('compose').hidden = true;
      }
      if (!response.ok) throw Object.assign(new Error(data.error || '请求失败'), { status: response.status, current: data.current });
      return data;
    }
    const taskPath = id => '/threads/' + encodeURIComponent(id);
    function voiceHint(message, duration = 5000) {
      clearTimeout(voiceHintTimer);
      const notice = byId('upload-state');
      notice.textContent = message;
      notice.hidden = false;
      if (duration) voiceHintTimer = setTimeout(() => {
        if (notice.textContent === message) notice.hidden = true;
      }, duration);
    }
    function syncVoiceInput() {
      const control = byId('voice-input');
      const phase = voiceInput?.phase;
      const blocked = !token || view !== 'chat' || field.disabled || sending || uploading || feedDiscussionBusy || executionModeSaving;
      control.dataset.recording = String(phase === 'recording');
      control.setAttribute('aria-pressed', String(phase === 'recording'));
      control.setAttribute('aria-busy', String(phase === 'starting' || phase === 'transcribing'));
      const label = phase === 'recording' ? '停止听写' : phase === 'starting' ? '取消麦克风请求' : phase === 'transcribing' ? '正在转写录音' : '语音输入';
      control.setAttribute('aria-label', label);
      control.title = label;
      control.disabled = phase === 'transcribing' || phase === 'stopping' || !voiceInput && blocked;
      byId('send').disabled = blocked || Boolean(voiceInput);
      byId('attach').disabled = field.disabled || sending || uploading || Boolean(voiceInput);
    }
    function currentVoiceInput(session) {
      return voiceInput === session && !session.cancelled && session.selection === selectionVersion && session.token === token && view === 'chat';
    }
    function finishVoiceInput(session) {
      clearTimeout(session.timer);
      if (voiceInput !== session) return;
      voiceInput = undefined;
      syncVoiceInput();
    }
    function stopVoiceInput(cancel = false) {
      const session = voiceInput;
      if (!session || session.phase === 'stopping' && !cancel) return;
      session.cancelled ||= cancel;
      session.phase = 'stopping';
      try { session.stop(); }
      catch (failure) {
        if (!cancel) voiceHint(failure.message || '听写已停止，请重试。');
        finishVoiceInput(session);
      }
      if (cancel) finishVoiceInput(session);
      syncVoiceInput();
    }
    function insertVoiceText(session, text) {
      if (!currentVoiceInput(session)) return;
      if (field.value.slice(session.offset, session.offset + session.inserted.length) !== session.inserted) {
        throw new Error('输入内容已变化，请停止听写后重试。');
      }
      const inserted = session.space + text.trim();
      const value = field.value.slice(0, session.offset) + inserted + field.value.slice(session.offset + session.inserted.length);
      if (value.length > field.maxLength) throw new Error('消息已达到 32000 字符，请先发送或缩短内容。');
      field.value = value;
      session.inserted = inserted;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function encodeVoiceWav(chunks, samples, sampleRate) {
      const data = new DataView(new ArrayBuffer(44 + samples * 2));
      const write = (offset, text) => {
        for (let index = 0; index < text.length; index++) data.setUint8(offset + index, text.charCodeAt(index));
      };
      write(0, 'RIFF'); data.setUint32(4, 36 + samples * 2, true); write(8, 'WAVE');
      write(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true);
      data.setUint16(22, 1, true); data.setUint32(24, sampleRate, true);
      data.setUint32(28, sampleRate * 2, true); data.setUint16(32, 2, true); data.setUint16(34, 16, true);
      write(36, 'data'); data.setUint32(40, samples * 2, true);
      let offset = 44;
      for (const chunk of chunks) for (const value of chunk) {
        const sample = Math.max(-1, Math.min(1, value));
        data.setInt16(offset, Math.round(sample * (sample < 0 ? 0x8000 : 0x7fff)), true);
        offset += 2;
      }
      return new Blob([data.buffer], { type: 'audio/wav' });
    }
    async function recordVoiceClip(session, AudioContext) {
      const context = new AudioContext({ sampleRate: 16000 });
      let stream, source, processor, muted;
      const chunks = [];
      let samples = 0;
      try {
        await context.resume();
        if (!currentVoiceInput(session)) return;
        stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 }, video: false });
        if (!currentVoiceInput(session)) return;
        source = context.createMediaStreamSource(stream);
        processor = context.createScriptProcessor(4096, 1, 1);
        muted = context.createGain();
        muted.gain.value = 0;
        const limit = Math.min(context.sampleRate * 60, Math.floor((5 * 1024 * 1024 - 44) / 2));
        const stopped = new Promise(resolve => { session.stop = resolve; });
        processor.onaudioprocess = event => {
          if (session.phase !== 'recording') return;
          const chunk = event.inputBuffer.getChannelData(0).slice(0, limit - samples);
          chunks.push(chunk);
          samples += chunk.length;
          if (samples >= limit) stopVoiceInput();
        };
        source.connect(processor); processor.connect(muted); muted.connect(context.destination);
        session.phase = 'recording';
        session.timer = setTimeout(() => stopVoiceInput(), 60000);
        syncVoiceInput();
        voiceHint('正在录音，点击麦克风结束；最长 60 秒。');
        await stopped;
        if (!currentVoiceInput(session)) return;
        if (!samples) throw new Error('录音太短，请再试一次。');
        return encodeVoiceWav(chunks, samples, context.sampleRate);
      } finally {
        clearTimeout(session.timer);
        if (processor) { processor.onaudioprocess = null; processor.disconnect(); }
        source?.disconnect(); muted?.disconnect();
        stream?.getTracks().forEach(track => track.stop());
        if (context.state !== 'closed') await context.close();
      }
    }
    async function startVoiceInput() {
      if (voiceInput) { stopVoiceInput(); return; }
      if (!token || view !== 'chat' || field.disabled || sending || uploading || feedDiscussionBusy || executionModeSaving) return;
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!SpeechRecognition && !(directory?.voiceNoteAvailable && navigator.mediaDevices?.getUserMedia && AudioContext)) {
        voiceHint('当前环境未启用本地听写；可在配置中添加 SILICONFLOW_API_KEY 或 realtimeVoice 启用语音能力。');
        return;
      }
      const session = { selection: selectionVersion, token, phase: 'starting', cancelled: false,
        offset: field.value.length, inserted: '', space: field.value && !/\s$/.test(field.value) ? ' ' : '' };
      session.stop = () => finishVoiceInput(session);
      voiceInput = session;
      syncVoiceInput();
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.lang = 'zh-CN'; recognition.interimResults = true; recognition.continuous = false;
          session.stop = () => session.cancelled ? recognition.abort() : recognition.stop();
          recognition.onresult = event => {
            try { insertVoiceText(session, Array.from(event.results, result => result[0].transcript).join('')); }
            catch (failure) { voiceHint(failure.message); stopVoiceInput(true); }
          };
          recognition.onerror = event => {
            if (currentVoiceInput(session)) voiceHint(event.error === 'not-allowed' || event.error === 'service-not-allowed'
              ? '无法使用麦克风，请允许浏览器访问后重试。' : event.error === 'no-speech' ? '没有听到清晰语音，可以再试一次。' : '本次听写未完成，请重试。');
            finishVoiceInput(session);
          };
          recognition.onend = () => finishVoiceInput(session);
          recognition.start();
          session.phase = 'recording';
          session.timer = setTimeout(() => stopVoiceInput(), 60000);
          syncVoiceInput();
        } catch (failure) { voiceHint(failure.message || '无法开始听写，请稍后重试。'); finishVoiceInput(session); }
        return;
      }
      try {
        const clip = await recordVoiceClip(session, AudioContext);
        if (!clip || !currentVoiceInput(session)) return;
        session.phase = 'transcribing';
        session.stop = () => finishVoiceInput(session);
        syncVoiceInput();
        voiceHint('正在转写录音…', 0);
        const result = await api('/voice-transcribe', clip, 'audio/wav');
        if (!currentVoiceInput(session)) return;
        insertVoiceText(session, result.text);
        field.focus();
        voiceHint('已将语音加入输入框。');
      } catch (failure) {
        if (currentVoiceInput(session)) voiceHint(failure.name === 'NotAllowedError' || failure.name === 'SecurityError'
          ? '无法使用麦克风，请允许浏览器访问后重试。' : failure.message || '语音转写未完成，请重试。');
      } finally { finishVoiceInput(session); }
    }
    ${workbenchFollowupScript}
    ${followupsViewScript}
    ${reportViewScript}
    ${overviewScript}
    ${productPagesScript}
    ${kadaCompanionScript}
    const connectionHint = '请通过 Kada 提供的登录链接打开。';
    let connectionError = '';
    const chatDrafts = new Map();

    const sidebar = workspaceSidebarControl(() => narrow.matches);
    workspaceTimeZone(byId('followup-zone'), 'followup-time-zones');
    function sidebarStatusDot(status) {
      const dot = element('span', '', 'sidebar-status-dot');
      dot.dataset.tone = ['running','completed'].includes(status) ? 'mint' : ['awaiting_confirmation','waiting_user','clarifying'].includes(status) ? 'amber' : 'muted';
      dot.setAttribute('aria-hidden', 'true');
      return dot;
    }
    function renderSidebar() {
      const project = byId('sidebar-project');
      project.textContent = directory.workspace.split(/[\\/]/).filter(Boolean).at(-1) || directory.workspace;
      project.title = directory.workspace;
      byId('product-settings-project').textContent = project.textContent;
      byId('product-settings-project').title = directory.workspace;
      let colleagues = byId('sidebar-assistants');
      if (!colleagues) {
        colleagues = element('section', '', 'sidebar-assistants');
        colleagues.id = 'sidebar-assistants';
        colleagues.setAttribute('aria-label', '助手同事');
        byId('new').parentElement.before(colleagues);
      }
      const focusedAssistant = colleagues.contains(document.activeElement) ? document.activeElement.dataset.assistant : undefined;
      const assistants = directory.assistants || [];
      colleagues.hidden = !assistants.length;
      const assistantList = element('nav'); assistantList.setAttribute('aria-label', '助手同事');
      const activeAssistant = current?.assistant ? current.assistant.id + '@' + current.assistant.revision : selected ? '' : selectedAssistant;
      for (const assistant of assistants) {
        const value = assistant.id + '@' + assistant.revision;
        const node = button('', () => {
          if (sending || uploading) return;
          selectedAssistant = value;
          void select(null);
        }, 'sidebar-assistant');
        node.dataset.assistant = value;
        node.title = assistant.description ? assistant.name + ' · ' + assistant.description : assistant.name;
        node.setAttribute('aria-label', '与' + assistant.name + '开始新会话');
        if (activeAssistant === value) node.setAttribute('aria-current', 'true');
        node.append(element('span', assistant.name), sidebarStatusDot(current?.assistant?.id === assistant.id ? current.status : undefined));
        assistantList.append(node);
      }
      colleagues.replaceChildren(element('h2', '助手同事'), assistantList);
      if (focusedAssistant) assistantList.querySelector('[data-assistant="' + CSS.escape(focusedAssistant) + '"]')?.focus({ preventScroll: true });
      const threads = byId('threads');
      const focusedThread = threads.contains(document.activeElement) ? document.activeElement.dataset.threadId : undefined;
      const query = byId('context-search').value.trim().toLocaleLowerCase();
      const visible = directory.threads.filter(thread => thread.title.toLocaleLowerCase().includes(query));
      threads.replaceChildren(...visible.map(thread => {
        const node = button('', () => select(thread.id), 'thread-button');
        node.dataset.threadId = thread.id;
        node.append(byId('thread-icon').content.cloneNode(true), element('span', thread.title), sidebarStatusDot(thread.status));
        node.title = thread.title;
        node.setAttribute('aria-label', thread.title + ' · ' + (statuses[thread.status] || thread.status));
        if (view === 'chat' && thread.id === selected) node.setAttribute('aria-current', 'true');
        return node;
      }));
      byId('context-empty').hidden = visible.length > 0;
      byId('context-empty').textContent = query ? '没有匹配的会话' : '点击 + 开始新对话';
      if (focusedThread) threads.querySelector('[data-thread-id="' + CSS.escape(focusedThread) + '"]')?.focus({ preventScroll: true });
      byId('count').textContent = directory.feedUnread || '';
      byId('mobile-navigation').hidden = !token;
      renderMobileNavigation();
      for (const [id, active] of [['dashboard', view === 'dashboard'], ['inbox', view === 'inbox'], ['new', view === 'chat' && !selected], ['followups',view==='followups']]) {
        if (active) byId(id).setAttribute('aria-current', 'page');
        else byId(id).removeAttribute('aria-current');
      }
      for (const [id,active] of [['product-chat',view==='chat'||view==='report'],['product-ideas',view==='ideas'],['product-library',view==='library'],['product-settings',view==='settings']]) {
        byId(id).toggleAttribute('aria-current',active);
        if (active) byId(id).setAttribute('aria-current','page');
      }
      byId('inbox').setAttribute('data-unread', String(directory.feedUnread ?? 0));
    }
    function renderMobileNavigation() {
      for (const control of document.querySelectorAll('[data-mobile-view]')) {
        const active = control.dataset.mobileView === (view === 'chat' || view === 'report' ? 'new' : view);
        if (active) control.setAttribute('aria-current', 'page');
        else control.removeAttribute('aria-current');
      }
    }
    ${feedViewScript}
    async function refreshDirectory() {
      directory = await api('/threads');
      if (!executionModeSaving) executionMode = directory.preferences?.executionMode || 'direct';
      renderSidebar();
      renderAssistantChoice();
      if (view === 'chat' && !selected) byId('column').replaceChildren(empty());
      if (view === 'inbox') renderInbox();
      if (searchDialog.open) renderSearch();
    }
    function changeView(name) {
      if (name !== 'chat') stopVoiceInput(true);
      closeFeedMenu();
      if (name !== 'inbox' && feedSettingsDialog.open) feedSettingsDialog.close();
      view = name;
      app.dataset.view = ['dashboard','inbox','followups','report','library','ideas','settings'].includes(name) ? name : selected ? 'thread' : 'new';
      byId('stage').hidden = name !== 'chat';
      byId('notices').hidden = name !== 'inbox';
      byId('overview-view').hidden = name !== 'dashboard';
      byId('followups-view').hidden = name !== 'followups';
      byId('report-view').hidden = name !== 'report';
      byId('product-view').hidden = !['library','ideas'].includes(name);
      byId('product-settings-view').hidden = name !== 'settings';
      byId('report-back').hidden = name !== 'report';
      byId('report-export').hidden = name !== 'report';
      byId('toolbar-new').hidden = name !== 'chat';
      renderMobileNavigation();
      renderTitle();
      if (narrow.matches) sidebar(false);
      if (directory) renderSidebar();
    }
    function renderTitle() {
      const title = view === 'dashboard' ? '工作面板' : view === 'report' ? '报告阅读' : view === 'followups' ? '跟进' : view === 'inbox' ? '动态' : view === 'library' ? '资源库' : view === 'ideas' ? '点子' : view === 'settings' ? '设置' : current?.title || current?.assistant?.name || 'Kada';
      const heading = byId('thread-heading');
      heading.hidden = !app.hasAttribute('data-docked') || !selected || view !== 'chat';
      heading.textContent = title;
      byId('title').textContent = heading.hidden ? title : byId('sidebar-project').textContent;
      renderAssistantChoice();
      syncCompanion();
    }
    function renderAssistantChoice() {
      const control = byId('chat-assistant');
      const roles = directory?.assistants || [];
      const value = current?.assistant ? current.assistant.id + '@' + current.assistant.revision : selected ? '' : selectedAssistant;
      control.replaceChildren(new Option('通用助手', ''));
      for (const role of roles) control.add(new Option(role.name, role.id + '@' + role.revision));
      if (value && !Array.from(control.options).some(option => option.value === value)) {
        control.add(new Option(current?.assistant?.name || '原选择已变化，请重新选择助手', value));
      }
      control.value = value;
      control.disabled = Boolean(selected) || sending || uploading;
      control.title = selected ? '当前会话保留原助手；新对话可重新选择。' : '选择本次新对话的助手';
      byId('assistant-select-label').hidden = !token || view !== 'chat';
      byId('voice-call-btn').hidden = !(token && view === 'chat' && selected && directory?.voiceCallAvailable);
      byId('inspector-toggle').hidden = view !== 'chat' || !current;
      const modeControl = byId('execution-mode-toggle');
      const mode = selected ? current?.executionMode || executionMode : executionMode;
      const direct = mode === 'direct';
      const label = direct ? '直接执行' : '先确认方案';
      modeControl.hidden = !token || view !== 'chat';
      modeControl.disabled = Boolean(selected) || sending || uploading || executionModeSaving || feedDiscussionBusy;
      modeControl.dataset.mode = mode;
      modeControl.setAttribute('aria-pressed', String(direct));
      modeControl.setAttribute('aria-busy', String(executionModeSaving));
      modeControl.setAttribute('aria-label', label + (selected ? '，当前会话模式' : '，点击切换执行模式'));
      modeControl.replaceChildren(icon(direct ? 'execution-direct' : 'execution-confirm'), element('span', label));
      modeControl.title = (direct ? '直接执行：助手直接完成文件、查询与任务，仅高风险外发操作才询问你。'
        : '先确认方案：执行实质任务前先展示范围与预算方案由你确认。')
        + (selected ? '当前会话保留原模式；新对话可切换。' : direct ? '点击切换为先确认方案' : '点击切换为直接执行');
      const model = current?.model || directory?.model;
      const modelNote = byId('composer-model');
      modelNote.hidden = !token;
      modelNote.textContent = token ? (model ? model.provider + ' · ' + model.modelId : '尚未连接模型') : '';
    }
    function updateAddress(parameters) {
      const query = new URLSearchParams(parameters);
      if (parameters.view === 'new' && selectedAssistant) query.set('assistant', selectedAssistant);
      if (docked) query.set('preview', 'docked');
      history.replaceState(null, '', route + '?' + query);
    }
    function moveNavigation(offset) {
      const index = navigationIndex + offset;
      const entry = navigation[index];
      if (!entry) return;
      navigationIndex = index;
      updateNavigation();
      if (entry.view === 'inbox') openInbox(false);
      else if (entry.view === 'dashboard') void openOverview(false);
      else if(entry.view==='followups')void openFollowups(false);
      else if(['library','ideas'].includes(entry.view))void openProductPage(entry.view,false);
      else if(entry.view==='settings')openProductSettings(false);
      else void select(entry.id, false);
    }
    function updateNavigation() {
      byId('back').disabled = navigationIndex <= 0;
      byId('forward').disabled = navigationIndex >= navigation.length - 1;
    }
    function rememberView(name, id) {
      const last = navigation[navigationIndex];
      if (last?.view === name && last.id === id) return;
      navigationIndex += 1;
      navigation.splice(navigationIndex, navigation.length - navigationIndex, { view: name, id });
      updateNavigation();
    }
    function openInbox(remember = true) {
      if (!directory) return;
      closePreview();
      error();
      if (remember) rememberView('inbox', null);
      changeView('inbox');
      updateAddress({ view: 'inbox' });
      renderInbox();
      void refreshFeed();
    }
    function openProductSettings(remember = true) {
      closePreview(); closeReport();
      if (followupDialog.open) followupDialog.close();
      if (remember) rememberView('settings',null);
      changeView('settings'); updateAddress({view:'settings'});
    }
    function filterProductSettings() {
      const matches = filterSettingsDirectory(byId('product-settings-view'), byId('product-settings-filter').value);
      byId('product-settings-empty').hidden = matches > 0;
      byId('product-settings-home-empty').hidden = matches > 0;
    }
    function returnToProductChat() {
      if (view === 'chat') return;
      closePreview(); closeReport();
      rememberView('chat',selected || null); changeView('chat');
      updateAddress(selected ? {task:selected} : {view:'new'}); renderChat();
      if (selected) void refreshTask(selected,selectionVersion).catch(failure=>error(failure.message));
    }
    async function composeProductPrompt(prompt) {
      if (sending || uploading) return;
      await select(null);
      field.value = field.value.trim() ? field.value + '\n\n' + prompt : prompt;
      field.focus();
    }
    async function discussFeedPost(post) {
      if (feedDiscussionBusy || sending || uploading) return;
      const prompt = post.prompt || '关于动态「' + post.title + '」：\n' + post.summary;
      feedDiscussionBusy = true; renderInbox();
      try {
        if (!token) { await composeProductPrompt(prompt); return; }
        let receipt;
        try { receipt = await api('/threads', { id: crypto.randomUUID(), message: prompt, executionMode: 'direct' }); }
        catch (failure) {
          await composeProductPrompt(prompt);
          error('暂未开始讨论，内容已放入输入框。' + failure.message);
          return;
        }
        await select(receipt.id);
        try { await refreshDirectory(); }
        catch (failure) { error(failure.message); }
      } finally {
        feedDiscussionBusy = false;
        if (view === 'chat') renderChat();
        else if (view === 'inbox') renderInbox();
      }
    }
    let searchActiveIndex = 0;
    function setSearchActive(index) {
      const items = [...byId('search-results').querySelectorAll('.search-item')];
      if (!items.length) { searchActiveIndex = 0; return; }
      searchActiveIndex = ((index % items.length) + items.length) % items.length;
      items.forEach((item, i) => {
        item.dataset.active = String(i === searchActiveIndex);
        item.setAttribute('aria-selected', String(i === searchActiveIndex));
      });
      items[searchActiveIndex]?.scrollIntoView({ block: 'nearest' });
    }
    function renderSearch() {
      const query = searchField.value.trim().toLocaleLowerCase();
      const matches = directory.threads.filter(thread => thread.title.toLocaleLowerCase().includes(query));
      const results = byId('search-results');
      searchActiveIndex = 0;
      const section = byId('search-section');
      if (section) section.textContent = query ? '匹配会话' : '最近会话';
      const count = byId('search-count');
      if (count) count.textContent = matches.length ? '共 ' + matches.length + ' 个会话' : '无匹配结果';
      results.replaceChildren(...matches.map((thread, idx) => {
        const row = button('', () => {
          searchDialog.close();
          void select(thread.id);
        }, 'search-item');
        row.setAttribute('role', 'option');
        row.dataset.active = String(idx === 0);
        row.setAttribute('aria-selected', String(idx === 0));
        row.addEventListener('pointerenter', () => setSearchActive(idx));
        const meta = element('span', '', 'search-item-meta');
        meta.append(sidebarStatusDot(thread.status), element('span', statuses[thread.status] || ''));
        row.append(icon('chat'), element('span', thread.title, 'search-item-title'), meta);
        return row;
      }));
      if (!matches.length) results.append(element('p', query ? '没有匹配的会话' : '暂无会话', 'search-empty'));
    }
    function empty() {
      if (!token) {
        const card = element('div', '', 'empty connect-gate');
        card.append(createHeroCompanion(), element('h2', connectionError ? '登录链接已失效' : '打开本机工作台'));
        card.append(element('p', connectionError ? '请从 Kada 重新获取本机登录链接。' : connectionHint, 'connect-lead'));
        if (connectionError) card.append(element('p', connectionError, 'connect-status'));
        return card;
      }
      const node = element('div', '', 'empty');
      node.append(createHeroCompanion(), element('h2', '今天，想做成什么？'));
      node.append(element('p', '直接提问，或添加文件，让我帮你处理一件事。'));
      if (!selected && directory && !directory.model && !onboardingDismissed) {
        const setup = element('section', '', 'onboarding-setup');
        setup.setAttribute('aria-label', '首次使用快速配置');
        const head = element('div', '', 'onboarding-head');
        const dismiss = button('×', () => {
          onboardingDismissed = true;
          sessionStorage.setItem('kada.onboarding.dismissed', 'true');
          setup.remove();
        }, 'onboarding-dismiss');
        dismiss.setAttribute('aria-label', '关闭首次使用快速配置');
        head.append(element('h3', '首次使用快速配置'), dismiss);
        const shortcuts = element('div', '', 'onboarding-shortcuts');
        shortcuts.append(button('配置模型', () => openLink('model'), 'onboarding-shortcut'),
          button('设置动态偏好', () => openInbox(), 'onboarding-shortcut'),
          button('查看长期记忆', () => openLink('memory'), 'onboarding-shortcut'));
        setup.append(head, shortcuts);
        node.append(setup);
      }
      return node;
    }
    function messageRow(message) {
      const row = element('div', '', 'message ' + message.role);
      if (message.role === 'assistant') row.append(assistantMark());
      else row.append(element('span', '你', 'sr-only'));
      const content = element(message.role === 'assistant' ? 'div' : 'p', message.text, message.role === 'assistant' ? 'markdown' : '');
      if (message.role === 'assistant' && message.html) content.innerHTML = message.html;
      row.append(content);
      return row;
    }
    function renderQuestionReceipt(question) {
      const card = element('section', '', 'inline-state task-question question-receipt');
      card.dataset.questionReceipt = question.id;
      const original = element('div', '', 'question-original');
      original.append(element('p', '原问题', 'status-text question-part-label'), element('h2', question.text, 'question-title'));
      const options = element('div', '', 'question-option-history');
      options.append(element('span', '当时选项', 'question-history-label'));
      for (const option of question.options) {
        const label = element('span', option);
        if (question.status === 'answered' && option === question.answer.text) {
          label.className = 'question-option-answered';
          label.prepend(icon('verified'));
        }
        options.append(label);
      }
      original.append(options);
      if (question.detail) original.append(element('p', question.detail, 'status-text question-detail'));
      card.append(original);
      if (question.status === 'answered') {
        const answer = element('div', '', 'question-answer');
        const heading = element('div', '', 'question-answer-head');
        const received = element('p', '', 'status-text question-received');
        received.append(icon('verified'), '已收到');
        heading.append(element('span', '你的回答', 'status-text question-part-label'), received);
        answer.append(heading, element('p', question.answer.text));
        card.append(answer);
      } else if (question.status === 'ended') {
        card.append(element('p', '此问题已结束', 'status-text question-ended'));
      }
      return card;
    }
    function syncQuestionChoices() {
      for (const choice of byId('column').querySelectorAll('.question-choices button, .brief-choice')) {
        if (choice.dataset.questionOption !== undefined) {
          const chosen = choice.dataset.questionOption === field.value;
          choice.setAttribute('aria-pressed', String(chosen));
          choice.toggleAttribute('data-selected', chosen);
        }
        choice.disabled = sending || field.disabled || field.readOnly;
      }
    }
    function renderBrief(task) {
      const brief = task.brief;
      const card = element('section', '', 'inline-state brief');
      const heading = element('div', '', 'state-card-head');
      heading.append(element('h2', brief.outcome), element('span', task.status === 'awaiting_confirmation' ? '待你选择' : statuses[task.status], 'status-text brief-status'));
      card.append(assistantMark('assistant-mark'), heading);
      const budget = brief.budget;
      const deliverablePreview = brief.deliverables.slice(0, 2).map(name => '「' + name + '」').join('、') +
        (brief.deliverables.length > 2 ? '等 ' + brief.deliverables.length + ' 项交付物' : '');
      const inputPreview = brief.inputs.length ? '「' + brief.inputs[0] + '」' + (brief.inputs.length > 1 ? '等 ' + brief.inputs.length + ' 份资料' : '') : '';
      const lead = brief.inputs.length ? '准备参考' + inputPreview + '，完成后输出' + deliverablePreview + '。' : '准备直接执行并输出' + deliverablePreview + '。';
      card.append(element('p', lead, 'brief-summary'));
      if (brief.questions.length) {
        const questions = element('ul', '', 'brief-questions');
        questions.append(...brief.questions.map(question => element('li', question)));
        card.append(questions);
      }
      if (task.thread?.sourceWorkspace) card.append(element('p', '跨项目执行 · ' + task.workspace, 'status-text brief-workspace'));
      const duration = budget.maxDurationMs % 60000 === 0 ? budget.maxDurationMs / 60000 + ' 分钟' : budget.maxDurationMs / 1000 + ' 秒';
      const limits = ['上限 US$' + budget.maxEstimatedCostUsd, duration];
      if (budget.maxTotalTokens !== undefined) limits.push(budget.maxTotalTokens + ' token');
      if (task.budget.priceKnown === false) limits.push('价格未知');
      const chips = element('div', '', 'brief-chips');
      chips.append(element('span', '交付：' + brief.deliverables.slice(0, 2).join('、') + (brief.deliverables.length > 2 ? ' 等 ' + brief.deliverables.length + ' 项' : ''), 'brief-chip'));
      if (brief.inputs.length) chips.append(element('span', '资料：' + brief.inputs.length + ' 份', 'brief-chip'));
      chips.append(element('span', limits.join(' · '), 'brief-chip'));
      card.append(chips);
      if (task.status === 'awaiting_confirmation') {
        const choices = element('div', '', 'brief-choices');
        const confirming = actingTask === task.id + ':/confirm';
        card.setAttribute('aria-busy', String(confirming));
        const adjust = message => {
          if (sending || confirming || field.disabled || field.readOnly) return;
          field.value = message;
          syncQuestionChoices();
          field.focus();
          field.setSelectionRange(message.length, message.length);
        };
        for (const [title, subtitle, action, primary] of [
          [confirming ? '正在开始执行…' : '按此方案直接开始', '输出 ' + deliverablePreview + '，完成后自动核验交付',
            () => taskAction(task.id, '/confirm', { revision: brief.revision, digest: task.briefDigest }), true],
          [brief.inputs.length ? '调整分析范围或输出格式' : '只做要点梳理，调整输出形式', '先告诉我你想侧重的内容、格式或要增减的文件',
            () => adjust('请调整方案：'), false],
          ['调整预算、时限或补充要求', '修改费用/时间上限，或补充其他约束条件',
            () => adjust('请调整预算或补充要求：'), false],
        ]) {
          const choice = button('', action, 'brief-choice' + (primary ? ' is-primary' : ''));
          const copy = element('span', '', 'brief-choice-copy');
          copy.append(element('strong', title), element('span', subtitle));
          if (primary) choice.append(icon('forward'), copy);
          else choice.append(copy, icon('forward'));
          choice.disabled = sending || confirming;
          choices.append(choice);
        }
        card.append(choices);
      }
      const details = element('details', '', 'brief-details');
      const summary = element('summary');
      summary.append(element('span', '查看完整范围、验收标准与预算明细'), icon('forward'));
      details.append(summary);
      if (task.thread?.sourceWorkspace) {
        details.append(element('p', '执行目录 · ' + task.workspace + '\n来源项目 · ' + task.thread.sourceWorkspace, 'status-text'));
        const report = task.thread.reportBack ? '核验结果回传原聊天。' : '自动回传已关闭。';
        details.append(element('p', report + '方案与应用动作在执行项目确认。', 'status-text'));
      }
      const cost = ['已用 US$' + task.budget.estimatedCostUsd + ' / 上限 US$' + budget.maxEstimatedCostUsd];
      if (task.budget.priceKnown === false) cost.push('当前模型价格未知');
      const facts = [
        ['预期成果', [brief.outcome]], ['交付物', brief.deliverables], ['输入资料', brief.inputs],
        ['验收标准', brief.criteria.map(item => item.text)], ['执行范围', brief.scope], ['假设', brief.assumptions],
        ['待补充', brief.questions], ['任务预算', [cost.join(' · ')]], ['执行时限', [duration]],
        ['方案版本', [String(brief.revision)]], ['方案摘要', [task.briefDigest]],
      ];
      if (budget.maxTotalTokens !== undefined) facts.push(['Token 上限', [String(budget.maxTotalTokens)]]);
      for (const [label, values] of facts) {
        if (!values.length) continue;
        const list = element('ul');
        list.replaceChildren(...values.map(value => element('li', value)));
        const section = element('div', '', 'brief-section');
        section.append(element('strong', label), list);
        details.append(section);
      }
      const commands = brief.criteria.flatMap(item => item.verification ? [item.verification.command] : []);
      if (commands.length) {
        const verification = element('div', '', 'brief-verification');
        verification.append(element('h3', '核验命令'), ...commands.map(command => element('pre', command)));
        details.append(verification);
      }
      const audit = element('details', '', 'brief-audit');
      const auditSummary = element('summary');
      auditSummary.append(element('span', '方案与用量原始记录'), icon('forward'));
      audit.append(auditSummary, element('pre', JSON.stringify({ brief, budget: task.budget, workspace: task.workspace,
        sourceWorkspace: task.thread?.sourceWorkspace, reportBack: task.thread?.reportBack, briefDigest: task.briefDigest }, null, 2)));
      details.append(audit);
      card.append(details);
      return card;
    }
    function renderApprovals(task) {
      const labels = { pending: '等待决定', allowed: '已允许一次', dispatching: '正在执行', completed: '已执行',
        denied: '已拒绝', uncertain: '结果待核对', expired: '已过期', stale: '任务已变化' };
      return task.approvals.map(approval => {
        const card = element('section', '', 'inline-state brief approval-card');
        const deciding = decidingApprovals.has(task.id + ':' + approval.id);
        card.setAttribute('aria-busy', String(deciding));
        card.toggleAttribute('data-pending', approval.status === 'pending' && !approval.decision);
        const head = element('div', '', 'state-card-head');
        head.append(element('h2', '应用动作审批'), element('span', deciding ? '正在提交决定…' : approval.status === 'pending' ? '等待批准' : labels[approval.status] || approval.status, 'status-text brief-status'));
        const identity = element('p', '', 'approval-tool');
        identity.append(icon('file'), element('span', approval.connection + ' · ' + approval.tool));
        const argumentsList = element('dl', '', 'approval-arguments');
        for (const [name, value] of Object.entries(approval.arguments)) {
          const row = element('div');
          row.append(element('dt', name), element('dd', typeof value === 'string' ? value : JSON.stringify(value, null, 2)));
          argumentsList.append(row);
        }
        card.append(head, element('p', '助手请求执行一次外部操作', 'brief-summary'), identity,
          element('p', '工作区 · ' + task.workspace, 'status-text approval-workspace'), argumentsList);
        const source = approval.source ? '来自 ' + approval.source.name : '来自当前对话';
        card.append(element('p', source, 'status-text approval-source'));
        if (approval.status === 'pending') {
          card.append(element('p', '有效至 ' + new Date(approval.expiresAt).toLocaleString(), 'status-text'));
          card.append(element('p', '仅对本次所示参数生效。', 'status-text approval-scope'));
        }
        if (approval.result) card.append(element('p', approval.result, 'status-text'));
        if (approval.status === 'pending' && !approval.decision && task.control === 'active' && !task.archived) {
          const actions = element('div', '', 'actions');
          for (const [decision, label] of [['allow', '允许这一次'], ['deny', '拒绝']]) {
            const control = button(label, () => decideAction(task.id, approval, decision), decision === 'allow' ? 'primary' : 'subtle');
            control.disabled = deciding;
            actions.append(control);
          }
          card.append(actions);
        }
        return card;
      });
    }
    async function decideAction(id, approval, decision) {
      const pending = id + ':' + approval.id;
      if (decidingApprovals.has(pending)) return;
      const version = selectionVersion;
      decidingApprovals.add(pending);
      error();
      renderChat();
      try {
        await api(taskPath(id) + '/approvals/' + approval.id + '/' + decision, { digest: approval.digest });
        await refreshTask(id, version);
      } catch (failure) {
        if (id === selected && version === selectionVersion) error(failure.message);
      } finally {
        decidingApprovals.delete(pending);
        if (id === selected && version === selectionVersion) renderChat();
      }
    }
    function renderWorkQueue() {
      const queue = current?.workQueue;
      queuePanel.hidden = !queue;
      if (!queue) {
        queuePanel.replaceChildren();
        queueRenderKey = undefined;
        return;
      }
      const loadingPage = queuePageRequest !== null;
      const activeWork = queue.current?.canStop ? queue.current : null;
      const activeItem = activeWork && queue.items.find(work => work.id === activeWork.id);
      const pendingItems = queue.items.filter(work => work.id !== activeWork?.id);
      const pendingTotal = queue.total - (activeWork && activeWork.id !== 'initial' ? 1 : 0);
      const activeDecision = activeWork && queueDecisions.get(current.id + ':' + activeWork.id);
      const decisions = queue.items.map(work => queueDecisions.get(current.id + ':' + work.id));
      const renderKey = JSON.stringify([current.id, queue, loadingPage, queueReadError,
        current.status, current.brief?.budget,
        [activeDecision, ...decisions].map(decision => [decision?.busy, decision?.acceptedAtRead, decision?.error])]);
      if (renderKey === queueRenderKey) return;
      queueRenderKey = renderKey;
      const focused = queuePanel.contains(document.activeElement) ? document.activeElement : null;
      const focusKey = focused?.dataset.queueControl;
      const expanded = new Set([...queuePanel.querySelectorAll('details[open]')].map(details => details.dataset.workId));
      queuePanel.setAttribute('aria-busy', String(loadingPage));
      queuePanel.replaceChildren();
      if (activeWork) {
        const active = element('ul', '', 'queue-current-items');
        active.setAttribute('aria-label', '当前工作');
        active.append(queueItem(current.id, { ...activeWork, budget: activeItem?.budget ?? current.brief?.budget },
          queue.orderVersion, activeDecision, loadingPage, expanded.has(activeWork.id), activeWork));
        queuePanel.append(active);
      }
      const title = element('h2', '排队中');
      title.append(element('span', ' · ' + pendingTotal + ' 项', 'queue-count'));
      queuePanel.append(title);
      if (loadingPage) queuePanel.append(element('p', '正在读取队列…', 'status-text'));
      else if (!pendingItems.length) {
        queuePanel.append(element('p', pendingTotal ? '此页已无待办，可返回上一页。' : '暂无排队工作。', 'status-text'));
      }
      if (pendingItems.length) {
        const items = element('ul', '', 'queue-items');
        pendingItems.forEach(work => {
          items.append(queueItem(current.id, work, queue.orderVersion, queueDecisions.get(current.id + ':' + work.id),
            loadingPage, expanded.has(work.id), null));
        });
        queuePanel.append(items, element('p', '按顺序准备，执行前需确认新方案。', 'status-text queue-help'));
      }
      const pages = element('div', '', 'actions queue-pages');
      for (const [label, offset] of [['上一页', queue.previousOffset], ['下一页', queue.nextOffset]]) {
        if (offset === null) continue;
        const control = button(label, () => loadQueuePage(offset));
        control.dataset.queueControl = label;
        control.disabled = loadingPage;
        pages.append(control);
      }
      if (queueReadError) {
        const failure = element('p', queueReadError, 'status-text queue-error');
        failure.setAttribute('role', 'alert');
        queuePanel.append(failure);
      }
      if (pages.childElementCount) queuePanel.append(pages);
      if (focused) {
        const next = focusKey && queuePanel.querySelector('[data-queue-control="' + CSS.escape(focusKey) + '"]:not(:disabled)');
        (next || queuePanel).focus({ preventScroll: true });
      }
    }
    function queueItem(taskId, work, orderVersion, decision, loadingPage, expanded, activeWork) {
      const row = element('li', '', activeWork ? 'queue-current' : 'queue-item');
      const mark = element('span', '', 'queue-mark');
      mark.append(icon('file'));
      row.append(mark);
      const body = element('div', '', 'queue-body');
      const firstLine = work.message.split('\n')[0];
      const heading = firstLine.length > 96 ? firstLine.slice(0, 96) + '…' : firstLine;
      const truncated = heading !== work.message;
      body.append(element('h3', heading));
      const labels = { queued: '等待前项完成', blocked: '准备受阻', started: '当前工作' };
      const busy = Boolean(decision?.busy);
      row.setAttribute('aria-busy', String(busy));
      body.append(element('p', busy ? (activeWork ? '正在停止…' : '正在提交…') : activeWork ? statuses[current.status] : labels[work.status],
        'status-text' + (work.status === 'blocked' ? ' queue-blocked' : '')));
      let budget;
      if (work.budget) {
        const duration = work.budget.maxDurationMs;
        const timeLimit = duration % 60000 === 0 ? duration / 60000 + ' 分钟' : duration / 1000 + ' 秒';
        const limits = ['US$' + work.budget.maxEstimatedCostUsd, timeLimit];
        if (work.budget.maxTotalTokens !== undefined) limits.push(work.budget.maxTotalTokens + ' token');
        budget = element('p', '预算上限 · ' + limits.join(' · '), 'status-text queue-budget');
        if (!activeWork) body.append(budget);
      }
      if (activeWork) body.append(element('p', '停止后，后续待办和已发生的效果会保留。', 'status-text'));
      if (truncated) {
        const details = element('details');
        details.dataset.workId = work.id;
        details.open = expanded;
        const summary = element('summary', '查看完整要求');
        summary.dataset.queueControl = work.id + '-requirements';
        details.append(summary, element('p', work.message, 'status-text'));
        body.append(details);
      }
      if (work.error) body.append(element('p', work.error, 'status-text queue-blocked'));
      if (decision?.error) {
        const failure = element('p', decision.error, 'status-text queue-error');
        failure.setAttribute('role', 'alert');
        body.append(failure);
      }
      row.append(body);
      if (activeWork && budget) row.append(budget);
      const actions = element('div', '', 'actions queue-actions');
      const controlIcons = { edit: 'queue-edit', up: 'send', down: 'send', cancel: 'close', retry: 'queue-retry', stop: 'queue-stop' };
      const controls = [
        ['edit', '编辑待办', work.canEdit, () => openQueueEditor(taskId, work)],
        ['up', '上移', work.canMoveUp, () => decideQueuedWork(taskId, work, 'up', { orderVersion })],
        ['down', '下移', work.canMoveDown, () => decideQueuedWork(taskId, work, 'down', { orderVersion })],
        ['cancel', '取消待办', work.canCancel, () => decideQueuedWork(taskId, work, 'cancel')],
        ['retry', '继续准备', work.canRetry, () => decideQueuedWork(taskId, work, 'retry')],
        ['stop', '停止当前工作', activeWork?.canStop, () => decideQueuedWork(taskId, activeWork, 'stop')],
      ];
      for (const [action, label, allowed, run] of controls) {
        if (!allowed) continue;
        const control = button(label, run, action === 'stop' ? 'subtle queue-stop' : 'subtle');
        control.classList.add('queue-action-' + action);
        control.prepend(icon(controlIcons[action]));
        control.dataset.queueControl = work.id + '-' + action;
        const stateVersion = action === 'stop' ? activeWork.stateVersion : work.stateVersion;
        control.disabled = busy || loadingPage || (decision?.acceptedAtRead !== undefined && decision.stateVersion === stateVersion);
        control.setAttribute('aria-label', label + ' ' + heading);
        actions.append(control);
      }
      if (actions.childElementCount) row.append(actions);
      return row;
    }
    function loadQueuePage(offset) {
      if (queuePageRequest !== null) return;
      queuePageRequest = offset;
      queueReadError = '';
      renderWorkQueue();
      void refreshTask(selected, selectionVersion);
    }
    async function decideQueuedWork(id, work, action, details = {}, edit) {
      const key = id + ':' + work.id;
      const previous = queueDecisions.get(key);
      if (id !== selected || previous?.busy || queuePageRequest !== null) return;
      const decision = previous?.stateVersion === work.stateVersion ? previous : { stateVersion: work.stateVersion, requests: new Map() };
      if (decision.acceptedAtRead !== undefined) return;
      const version = selectionVersion;
      const selectedHere = () => id === selected && version === selectionVersion;
      const intent = JSON.stringify([action, details]);
      const requestId = decision.requests.get(intent) ?? crypto.randomUUID();
      decision.requests.set(intent, requestId);
      decision.busy = true;
      decision.error = '';
      queueDecisions.set(key, decision);
      if (edit) {
        queueEditFields.disabled = true;
        queueEditForm.setAttribute('aria-busy', 'true');
      }
      renderWorkQueue();
      try {
        await api(taskPath(id) + '/queue/' + work.id + '/' + action, { requestId, stateVersion: work.stateVersion, ...details });
        decision.requests.delete(intent);
        decision.acceptedAtRead = taskReadVersion;
        if (edit && queueEdit === edit) queueEditDialog.close();
      } catch (failure) {
        if (edit && queueEdit === edit) queueEditError(failure.message);
        else if (selectedHere()) decision.error = failure.message;
      }
      if (id === selected) {
        const readSelection = selectionVersion;
        try { await refreshTask(id, readSelection); }
        catch (failure) {
          if (id === selected && readSelection === selectionVersion) {
            queueReadError = (decision.acceptedAtRead !== undefined ? '决定已提交。' : '') + '队列读取失败 · ' + failure.message;
          }
        }
      }
      decision.busy = false;
      if (edit && queueEdit === edit) {
        queueEditFields.disabled = false;
        queueEditForm.removeAttribute('aria-busy');
        if (queueEditDialog.open && document.activeElement === queueEditDialog) byId('queue-edit-message').focus();
      }
      if (id === selected) renderWorkQueue();
    }
    function queueEditError(message = '') {
      const failure = byId('queue-edit-error');
      failure.textContent = message;
      failure.hidden = !message;
    }
    function openQueueEditor(id, work) {
      queueEdit = { id, work, selection: selectionVersion };
      byId('queue-edit-message').value = work.message;
      byId('queue-edit-cost').value = work.budget.maxEstimatedCostUsd;
      byId('queue-edit-duration').value = work.budget.maxDurationMs / 1000;
      byId('queue-edit-tokens').value = work.budget.maxTotalTokens ?? '';
      queueEditFields.disabled = false;
      queueEditForm.removeAttribute('aria-busy');
      queueEditError();
      queueEditDialog.showModal();
    }
    function saveQueueEditor(event) {
      event.preventDefault();
      const edit = queueEdit;
      if (!edit || queueEditFields.disabled || edit.selection !== selectionVersion) return;
      const message = byId('queue-edit-message').value;
      const maxEstimatedCostUsd = byId('queue-edit-cost').valueAsNumber;
      const maxDurationMs = Math.round(byId('queue-edit-duration').valueAsNumber * 1000);
      const tokens = byId('queue-edit-tokens');
      const maxTotalTokens = tokens.value === '' ? undefined : tokens.valueAsNumber;
      if (!message.trim() || !Number.isFinite(maxEstimatedCostUsd) || maxEstimatedCostUsd <= 0 ||
          !Number.isSafeInteger(maxDurationMs) || maxDurationMs < 1 ||
          (maxTotalTokens !== undefined && (!Number.isSafeInteger(maxTotalTokens) || maxTotalTokens < 1))) {
        queueEditError('请输入完整要求和有效的预算。费用和时限须大于 0。');
        return;
      }
      queueEditError();
      void decideQueuedWork(edit.id, edit.work, 'edit', { message, budget: { maxEstimatedCostUsd, maxDurationMs, maxTotalTokens } }, edit);
    }
    function renderState(task) {
      const actionWait = !task.userQuestion && task.approvals?.some(action => action.status === 'pending' && !action.decision);
      const asking = task.question && !actionWait && ['waiting_user', 'clarifying'].includes(task.status);
      const state = element('section', '', 'inline-state');
      const status = statuses[task.status];
      if (status && !task.delivery && !asking && !actionWait && !(task.status === 'awaiting_confirmation' && task.brief)) {
        state.append(element('p', status, 'status-text'));
      }
      if (asking) {
        state.classList.add('task-question');
        const head = element('div', '', 'question-head');
        head.append(element('h2', task.question, 'question-title reply-bubble'), element('span', status, 'status-text'));
        state.append(assistantMark('assistant-mark'), head);
        const question = task.userQuestion;
        if (question?.credential || question?.browserSignIn) state.append(element('p', '请在本机终端接回会话并处理该请求。', 'status-text'));
        else {
          if (question?.detail) state.append(element('p', question.detail, 'status-text question-detail'));
          if (question?.options.length) {
            const options = element('div', '', 'question-choices');
            options.setAttribute('role', 'group');
            options.setAttribute('aria-label', '选择答复');
            for (const [index, option] of question.options.entries()) {
              const choice = button('', () => {
                if (sending || field.disabled || field.readOnly) return;
                field.value = option;
                syncQuestionChoices();
                field.focus();
                byId('compose').requestSubmit();
              }, 'question-choice');
              choice.dataset.questionOption = option;
              const number = element('span', String(index + 1), 'question-choice-number');
              number.setAttribute('aria-hidden', 'true');
              const arrow = element('span', '→', 'question-choice-arrow');
              arrow.setAttribute('aria-hidden', 'true');
              choice.append(number, element('span', option, 'question-choice-label'), arrow);
              options.append(choice);
            }
            const custom = button('', () => {
              if (sending || field.disabled || field.readOnly) return;
              field.value = '';
              syncQuestionChoices();
              field.focus();
            }, 'question-choice is-custom');
            custom.append(icon('queue-edit'), element('span', '输入其他想法…', 'question-choice-label'));
            options.append(custom);
            state.append(options, element('p', '点选即可回复，或直接在下方输入补充。', 'status-text question-help'));
          }
        }
      } else if (task.status === 'interrupted') {
        state.append(element('p', '后续待办已保留。', 'status-text'));
      } else if (task.reason && ['failed', 'blocked', 'paused', 'needs_attention', 'budget_limited'].includes(task.status)) {
        state.append(element('p', task.reason, 'status-text'));
      }
      if (task.progress.steps.length && live.has(task.status)) {
        const steps = element('ul', '', 'status-text');
        for (const step of task.progress.steps) {
          const label = { pending: '待执行', running: '执行中', done: '完成' }[step.status];
          steps.append(element('li', label + ' · ' + step.title));
        }
        state.append(steps);
      }
      if (live.has(task.status) && task.progress.tools.length) {
        const names = { read: '读取文件', read_document: '读取文档', write: '写入交付文件', edit: '修改文件', bash: '执行工作区命令', task_verify: '核验结果', task_submit: '提交交付' };
        state.append(element('p', '正在' + [...new Set(task.progress.tools.map(tool => names[tool.name] || '处理任务'))].join('、'), 'status-text task-activity'));
      }
      if (['running', 'paused', 'budget_limited'].includes(task.status)) {
        const control = task.status === 'running' ? 'pause' : 'resume';
        if (control === 'resume') {
          const budget = task.resumeBudget;
          const limits = [budget.maxDurationMs / 60000 + ' 分钟'];
          if (budget.maxEstimatedCostUsd !== null) limits.push('US$' + budget.maxEstimatedCostUsd);
          if (budget.maxTotalTokens !== null) limits.push(budget.maxTotalTokens + ' token');
          state.append(element('p', '继续额度 · ' + limits.join(' · '), 'status-text'));
        }
        const actions = element('div', '', 'actions task-run-actions');
        actions.append(button(control === 'pause' ? '暂停' : '继续', () => taskAction(task.id, '/' + control, {})));
        actions.append(button(task.workQueue ? '取消全部工作' : '取消任务', () => {
          const question = task.workQueue ? '取消当前工作和全部未完成的待办？' : '取消这个任务？';
          if (confirm(question)) void taskAction(task.id, '/cancel', {});
        }));
        state.append(actions);
      }
      if (task.delivery) {
        state.classList.add('delivery');
        const content = element('div', task.delivery.summary, 'reply-bubble markdown');
        if (task.delivery.html) content.innerHTML = task.delivery.html;
        state.append(assistantMark('assistant-mark'), content);
        const files = task.files.filter(file => !file.deliveryId);
        const verified = files.filter(file => file.state === 'verified').length;
        const verification = element('details', '', 'status-text');
        const summary = element('summary');
        summary.append(icon('verified'), '已验收' + (verified ? ' · ' + verified + ' 个文件' : ''));
        summary.setAttribute('aria-label', '验收记录');
        verification.append(summary, element('p', task.delivery.verification));
        const reports = files.filter(file => /\.report\.json$/i.test(file.name));
        if (reports.length) verification.append(...files.filter(file=>!reports.includes(file)).map(file=>deliveryFile(task.id,file)));
        state.append(verification);
        state.append(...(reports.length ? reports : files).map(file => deliveryFile(task.id, file)));
      }
      if (task.needsResume && task.status === 'completed') {
        const limits = [task.resumeBudget.maxDurationMs / 60000 + ' 分钟'];
        if (task.resumeBudget.maxEstimatedCostUsd !== null) limits.unshift('US$' + task.resumeBudget.maxEstimatedCostUsd);
        if (task.resumeBudget.maxTotalTokens !== null) limits.push(task.resumeBudget.maxTotalTokens + ' token');
        state.append(element('p', '原任务额度已结束。继续修改将增加最多 ' + limits.join('、') + ' 的额度，原交付保留。', 'status-text resume-notice'));
        const actions = element('div', '', 'actions');
        actions.append(button('恢复额度后继续修改', () => taskAction(task.id, '/resume', {}), 'subtle'));
        state.append(actions);
      }
      return state;
    }
    function deliveryFile(taskId, file) {
      if (file.state !== 'verified') {
        return element('p', file.name + (file.deliveryId ? ' · 原核验文件不可用' : ' · 已在验收后变化'), 'status-text');
      }
      const row = button('', () => showPreview(taskId, file, row), 'file-row');
      row.setAttribute('aria-haspopup', 'dialog');
      row.setAttribute('aria-controls', 'quicklook');
      const label = element('small');
      label.append(/\.(?:report\.json|html?)$/i.test(file.name)?'查看报告':'查看文件',icon('forward'));
      row.append(icon('file'), element('span', file.name.replace(/\.(?:report\.json|html?)$/i,'')));
      if (file.deliveryId) {
        const verified = element('small', '', 'history-verified');
        verified.append(icon('verified'), '已验证');
        row.append(deliveryTime(file.completedAt), verified);
      }
      row.append(label);
      return row;
    }
    function deliveryTime(completedAt) {
      const date = new Date(completedAt);
      const time = element('time', deliveryDate.format(date));
      time.dateTime = date.toISOString();
      return time;
    }
    function renderDeliveryHistory(task) {
      const files = task.files.filter(file => file.deliveryId);
      if (!files.length) return;
      const section = element('section', '', 'inline-state delivery-history');
      section.append(element('h2', '历史交付'));
      section.append(...files.map(file => deliveryFile(task.id, file)));
      return section;
    }
    function messageRows(messages, questionHistory) {
      const ended = questionHistory.filter(question => question.status === 'ended');
      const answered = new Map(questionHistory.filter(question => question.status === 'answered' && question.answerSequence !== undefined)
        .map(question => [question.answerSequence, question]));
      const rows = [];
      for (const message of messages) {
        while (ended.length && ended[0].createdAt <= message.timestamp) rows.push(renderQuestionReceipt(ended.shift()));
        const receipt = message.role === 'user' && answered.get(message.sequence);
        rows.push(receipt ? renderQuestionReceipt(receipt) : messageRow(message));
        if (receipt) answered.delete(message.sequence);
      }
      rows.push(...ended.map(renderQuestionReceipt), ...questionHistory.filter(question => question.status === 'answered' && question.answerSequence === undefined).map(renderQuestionReceipt));
      return rows;
    }
    function renderChat(scrollToEnd = false) {
      app.dataset.disconnected = String(!token);
      if (view !== 'chat') return;
      const scroll = byId('scroll');
      const pinned = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 76;
      const column = byId('column');
      const previousScroll = scroll.scrollTop;
      renderTitle();
      if (!selected) column.replaceChildren(empty());
      else if (!current) column.replaceChildren(element('p', '正在读取会话…', 'status-text'));
      else {
        const seen = new Set(current.messages.map(message => message.sequence));
        const messages = [...older.filter(message => !seen.has(message.sequence)), ...current.messages];
        column.replaceChildren(...messageRows(messages, current.questionHistory ?? []));
        if (before ?? current.before) column.prepend(button('较早的消息', loadEarlier));
        if (current.brief && ['awaiting_confirmation', 'clarifying'].includes(current.status)) column.append(renderBrief(current));
        const state = renderState(current);
        if (state.childNodes.length) column.append(state);
        const followupSection = renderFollowup(current);
        if (followupSection) column.append(followupSection);
        if (current.approvals?.length) column.append(...renderApprovals(current));
        const history = renderDeliveryHistory(current);
        if (history) column.append(history);
      }
      renderWorkQueue();
      const blocked = Boolean(current?.archived || current?.status === 'cancelled' || current?.userQuestion?.credential || current?.userQuestion?.browserSignIn);
      byId('compose').hidden = !token || Boolean(selected && !current);
      field.disabled = blocked;
      byId('attach').disabled = blocked;
      byId('send').disabled = blocked || sending || uploading || feedDiscussionBusy || executionModeSaving;
      byId('attach').disabled = blocked || sending || uploading;
      byId('reference-existing').disabled = blocked || sending || uploading;
      byId('reference-remove').disabled = sending || uploading;
      if (blocked) stopVoiceInput(true);
      syncVoiceInput();
      field.placeholder = current?.userQuestion ? '答复 Kada…' : current ? '继续交代…' : '给 Kada 发消息…';
      syncQuestionChoices();
      renderInspector();
      syncDockedPreview();
      if (scrollToEnd || pinned) scroll.scrollTop = scroll.scrollHeight;
      else scroll.scrollTop = previousScroll;
      positionFollowup();
    }
    function setReference(value, name = value.split(/[\\/]/).at(-1)) {
      reference = value;
      referenceName = value ? name : '';
      const label = byId('reference');
      byId('reference-name').textContent = referenceName;
      label.title = value;
      label.hidden = !value;
    }
    async function select(id, remember = true) {
      stopVoiceInput(true);
      chatDrafts.set(selected || 'new',{message:field.value,reference,referenceName,draft,fileUpload});
      reportView=undefined;
      if (followupDialog.open) followupDialog.close();
      closePreview();
      inspectorDismissed = false; inspectorReport = undefined;
      if (remember) rememberView('chat', id);
      selected = id;
      current = undefined;
      older = [];
      before = null;
      queuePageRequest = null;
      queueReadError = '';
      const saved = chatDrafts.get(id || 'new');
      field.value = saved?.message || '';
      draft = saved?.draft;
      fileUpload = saved?.fileUpload;
      setReference(saved?.reference || '',saved?.referenceName);
      error();
      byId('upload-state').hidden = true;
      const version = ++selectionVersion;
      updateAddress(id ? { task: id } : { view: 'new' });
      changeView('chat');
      renderChat(true);
      if (!id) return field.focus();
      try { await refreshTask(id, version, true); }
      catch (failure) {
        if (version !== selectionVersion) return;
        byId('column').replaceChildren(element('p', failure.message, 'status-text'));
      }
    }
    async function refreshTask(id, version, end = false) {
      if (id !== selected || version !== selectionVersion) return;
      const read = ++taskReadVersion;
      const requestedPage = queuePageRequest;
      const offset = requestedPage ?? current?.workQueue?.offset ?? 0;
      const latest = () => id === selected && version === selectionVersion && read === taskReadVersion;
      let next;
      try { next = await api(taskPath(id) + '?queueOffset=' + offset); }
      catch (failure) {
        if (!latest()) return;
        if (requestedPage === null) throw failure;
        queuePageRequest = null;
        queueReadError = failure.message;
        renderWorkQueue();
        return;
      }
      if (!latest()) return;
      if (requestedPage !== null) queuePageRequest = null;
      for (const [key, decision] of queueDecisions) {
        if (key.startsWith(id + ':') && decision.acceptedAtRead !== undefined && read > decision.acceptedAtRead) {
          queueDecisions.delete(key);
        }
      }
      if (preview && !next.files.some(file => file.index === preview.file.index &&
          file.deliveryId === preview.file.deliveryId && file.sha256 === preview.file.sha256)) closePreview();
      if (inspectorReport && !next.files.some(file => file.index === inspectorReport.file.index &&
          file.deliveryId === inspectorReport.file.deliveryId && file.sha256 === inspectorReport.file.sha256 && file.state === 'verified')) inspectorReport = undefined;
      for (const file of next.files) {
        const identity = inspectorFileKey(id, file);
        if (file.state === 'verified' && inspectorFileStates.get(identity) === 'changed') inspectorFileStates.delete(identity);
      }
      if (JSON.stringify(next) === JSON.stringify(current)) { renderWorkQueue(); if (quicklook.open) renderInspector(); return; }
      current = next;
      renderChat(end);
      return true;
    }
    async function loadEarlier() {
      const id = selected, version = selectionVersion;
      const scroll = byId('scroll'), height = scroll.scrollHeight;
      try {
        const page = await api(taskPath(id) + '?before=' + (before ?? current.before));
        if (version !== selectionVersion) return;
        older = [...page.messages, ...older];
        before = page.before ?? 0;
        renderChat();
        scroll.scrollTop += scroll.scrollHeight - height;
      } catch (failure) { error(failure.message); }
    }
    async function taskAction(id, action, payload) {
      if (sending) return;
      sending = true;
      actingTask = id + ':' + action;
      error();
      const version = selectionVersion;
      renderChat();
      try {
        await api(taskPath(id) + action, payload);
        await refreshTask(id, version, true);
        await refreshDirectory();
      } catch (failure) {
        if (id === selected && version === selectionVersion) error(failure.message);
        await refreshTask(id, version).catch(() => {});
      } finally {
        sending = false;
        actingTask = undefined;
        byId('send').disabled = field.disabled;
        if (id === selected && version === selectionVersion) renderChat();
      }
    }
    async function send(event) {
      event.preventDefault();
      if (sending || uploading || voiceInput || feedDiscussionBusy || executionModeSaving || !field.value.trim()) return;
      const message = field.value.trim();
      const id = selected;
      const version = selectionVersion;
      const fingerprint = JSON.stringify([id, message, reference, id ? '' : selectedAssistant, id ? '' : executionMode]);
      if (draft?.fingerprint !== fingerprint) {
        const questionId = current?.userQuestion?.id;
        const assistant = !id && selectedAssistant ? { id: selectedAssistant.split('@')[0], revision: Number(selectedAssistant.split('@')[1]) } : undefined;
        draft = { fingerprint, requestId: crypto.randomUUID(),
          payload: { message, ...(reference ? { reference } : {}), ...(questionId ? { questionId } : {}),
            ...(assistant ? { assistant } : {}), ...(!id ? { executionMode } : {}) } };
      }
      const { requestId, payload } = draft;
      sending = true;
      syncCompanion();
      renderAssistantChoice();
      byId('send').disabled = true;
      field.readOnly = true;
      byId('attach').disabled = true;
      syncVoiceInput();
      syncQuestionChoices();
      error();
      try {
        if (id && current?.status === 'completed') {
          await refreshTask(id, version);
          if (version !== selectionVersion) return;
          if (current.needsResume) {
            error('原任务额度已结束，请先在交付下方恢复额度。已输入的修改要求会保留。');
            return;
          }
        }
        const receipt = await api(id ? taskPath(id) + '/messages' : '/threads',
          id ? { ...payload, requestId } : { ...payload, id: requestId });
        if (version === selectionVersion) {
          field.value = '';
          chatDrafts.delete(id || 'new');
          draft = undefined;
          setReference('');
          if (id) await refreshTask(id, version, true);
          else await select(receipt.id);
        }
        await refreshDirectory();
      } catch (failure) {
        if (version === selectionVersion) error(failure.message);
      } finally {
        sending = false;
        field.readOnly = false;
        byId('attach').disabled = field.disabled;
        byId('send').disabled = field.disabled;
        renderChat();
      }
    }
    function closePreview() {
      inspectorDismissed = true;
      if (quicklook.open) quicklook.close();
      byId('inspector-toggle').setAttribute('aria-expanded', 'false');
      byId('stage').classList.remove('preview-open');
    }
    function selectInspectorTab(name, focus = false) {
      inspectorTab = name;
      for (const tab of quicklook.querySelectorAll('[data-inspector-tab]')) {
        const active = tab.dataset.inspectorTab === name;
        tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
        byId(tab.getAttribute('aria-controls')).hidden = !active;
        if (active && focus) tab.focus({ preventScroll: true });
      }
    }
    function openInspector(name = inspectorTab, anchor) {
      inspectorDismissed = false;
      selectInspectorTab(name); renderInspector();
      if (!quicklook.open) {
        inspectorOwner = { view, selection: selectionVersion, anchor: preview?.anchor || anchor };
        if (wide.matches) quicklook.show(); else quicklook.showModal();
      }
      byId('stage').classList.toggle('preview-open', wide.matches);
      byId('inspector-toggle').setAttribute('aria-expanded', 'true');
    }
    function toggleInspector() {
      if (view !== 'chat' || !current || document.querySelector('dialog:modal:not(#quicklook)')) return;
      if (quicklook.open) { closePreview(); return; }
      const file = current.files.find(file => file.state === 'verified' && !file.deliveryId) ?? current.files.find(file => file.state === 'verified');
      if (inspectorTab === 'preview' && file) void showPreview(current.id, file, byId('inspector-toggle'));
      else {
        byId('preview-name').textContent = ''; byId('open-file').disabled = true;
        byId('preview-content').replaceChildren(element('p', '交付文件会显示在这里。也可以查看本会话的依据或跟进。'));
        openInspector(inspectorTab, byId('inspector-toggle'));
      }
    }
    const inspectorFileKey = (id, file) => JSON.stringify([id, file.deliveryId, file.index, file.sha256]);
    function rememberInspectorFile(record, state) {
      inspectorFileStates.set(inspectorFileKey(record.id, record.file), state);
      if (quicklook.open) renderInspector();
    }
    function inspectorFiles(task, report, deliveryId) {
      const files = task.files.map(file => ({ file, name: file.name, note: file.deliveryId ? '历史交付文件' : '本会话记录的文件' }));
      for (const source of report?.sources || []) {
        const file = { ...source, ...(deliveryId ? { deliveryId } : {}) };
        const reference = report.report.sections.flatMap(section => section.sources || []).find(reference => reference.artifact === source.index);
        const existing = files.find(row => row.file.index === file.index && row.file.deliveryId === file.deliveryId);
        if (existing) existing.note = reference?.note || '报告引用的来源文件';
        else files.push({ file, name: source.name || reference?.name || '未提供的来源文件', note: reference?.note || '报告引用的来源文件' });
      }
      return files;
    }
    function renderInspector() {
      if (!current) return;
      const focused = quicklook.contains(document.activeElement) ? document.activeElement.dataset.inspectorAction : undefined;
      const list = byId('inspector-source-list'); list.replaceChildren();
      const report = inspectorReport?.id === current.id ? inspectorReport.report : undefined;
      for (const { file, name, note } of inspectorFiles(current, report, inspectorReport?.file.deliveryId)) {
        const recorded = inspectorFileStates.get(inspectorFileKey(current.id, file));
        const state = recorded === 'changed' ? 'changed' : file.state;
        const row = element('article', '', 'inspector-source'), copy = element('div', '', 'inspector-source-copy');
        copy.append(element('strong', name), element('small', note)); row.append(icon('file'), copy);
        const tags = element('div', '', 'inspector-source-tags'), status = element('span', ({ verified: '已核验', changed: '已变化', unverified: '未核验' })[state] || '未提供', 'report-source-status');
        status.dataset.state = state === 'verified' ? 'verified' : state === 'changed' ? 'changed' : 'unavailable'; tags.append(status);
        if (state === 'verified' && recorded === 'read') tags.append(element('span', '已读取', 'report-source-status report-source-read'));
        row.append(tags);
        if (state === 'verified') {
          const open = button('快览', () => showPreview(current.id, file, byId('inspector-toggle')));
          open.dataset.inspectorAction = inspectorFileKey(current.id, file); row.append(open);
        }
        list.append(row);
      }
      if (!list.childNodes.length) list.append(element('p', '还没有记录的文件或报告来源。交付完成后，可在这里核对实际文件与来源。', 'inspector-empty'));
      const verification = byId('inspector-verification'); verification.hidden = !current.delivery?.verification;
      verification.replaceChildren(element('h3', '交付核验记录'), element('p', current.delivery?.verification || ''));
      const followups = byId('inspector-followup-content'); followups.replaceChildren();
      const rules = current.followUp ? current.followUp.routines : projectRoutines.filter(rule => rule.sourceId === current.id);
      for (const rule of rules) {
        const card = element('article', '', 'inspector-routine'), head = element('div', '', 'inspector-routine-head'), status = element('span', routineStatus(rule), 'inspector-routine-status');
        status.dataset.state = rule.status === 'scheduled' ? 'verified' : rule.status === 'paused' ? 'unavailable' : 'ended';
        head.append(element('h3', rule.objective), status); card.append(head);
        const facts = element('dl', '', 'inspector-facts');
        const limits = [rule.budget.maxDurationMs / 60000 + ' 分钟'];
        if (rule.budget.maxEstimatedCostUsd !== null) limits.unshift('US$' + rule.budget.maxEstimatedCostUsd);
        if (rule.budget.maxTotalTokens) limits.push(rule.budget.maxTotalTokens + ' token');
        for (const [label, value] of [['频率', scheduleLabel(rule.schedule).split(' · ')[0]], ['时区', rule.schedule.timeZone || '按触发条件'], ['每次上限', limits.join(' · ')]]) {
          const row = element('div'); row.append(element('dt', label), element('dd', value)); facts.append(row);
        }
        card.append(facts);
        if (rule.status === 'scheduled' && rule.nextRunAt) {
          const next = element('div', '', 'inspector-next-run'), time = element('time', routineDate(rule.nextRunAt, rule.schedule.timeZone));
          time.dateTime = new Date(rule.nextRunAt).toISOString(); next.append(icon('calendar'), element('small', '下次运行'), time); card.append(next);
        } else if (rule.status === 'paused') card.append(element('p', '定时已暂停，原会话与运行记录保留。', 'inspector-paused'));
        if (rule.canEdit) {
          const edit = button('编辑日程', () => { const task = current.followUp ? current : routineTask(rule); closePreview(); void editFollowup(task, rule); });
          edit.prepend(icon('queue-edit')); edit.dataset.inspectorAction = 'edit-' + rule.id; card.append(edit);
        }
        followups.append(card);
      }
      if (!rules.length) followups.append(element('p', '本会话尚未设置定时跟进。选择日程后，仍需在表单中确认创建。', 'inspector-empty'));
      const actions = element('div', '', 'inspector-actions');
      if (!rules.length && current.followUp && !current.archived) {
        const setup = button('设置定时', () => { const task = current; closePreview(); void openFollowup(task); });
        setup.prepend(icon('calendar')); setup.dataset.inspectorAction = 'setup'; actions.append(setup);
      }
      const all = button('查看全部跟进', () => void openFollowups());
      all.dataset.inspectorAction = 'all-followups'; actions.append(all); followups.append(actions, element('p', '选择不会创建定时，也不会批准执行。', 'inspector-scope'));
      if (focused) quicklook.querySelector('[data-inspector-action="' + CSS.escape(focused) + '"]')?.focus({ preventScroll: true });
    }
    function layoutPreview() {
      const active = docked && wide.matches;
      app.toggleAttribute('data-docked', active);
      byId('dock-preview').setAttribute('aria-pressed', String(docked));
      renderTitle();
      syncDockedPreview();
    }
    function togglePreviewLayout() {
      docked = !docked;
      inspectorDismissed = false;
      layoutPreview();
      if (!docked && !preview) closePreview();
      updateAddress(view === 'inbox' ? { view: 'inbox' } : selected ? { task: selected } : { view: 'new' });
    }
    function syncDockedPreview() {
      if (!app.hasAttribute('data-docked') || view !== 'chat' || !current || quicklook.open || inspectorDismissed) return;
      const file = current.files.find(file => file.state === 'verified' && !file.deliveryId)
        ?? current.files.find(file => file.state === 'verified');
      const focus = document.activeElement;
      if (file) void showPreview(current.id, file);
      else if (!quicklook.open) {
        byId('preview-name').textContent = '';
        byId('open-file').disabled = true;
        byId('preview-content').replaceChildren(element('p', '暂无可预览的交付文件。'));
        openInspector();
      }
      if (focus instanceof HTMLElement && focus !== document.body) focus.focus({ preventScroll: true });
    }
    ${workbenchPreviewScript}
    async function openLink(destination) {
      if (sending || uploading) return;
      chatDrafts.set(selected || 'new',{message:field.value,reference,referenceName,draft,fileUpload});
      if ((field.value.trim() || reference || [...chatDrafts.values()].some(saved=>saved.message.trim() || saved.reference)) &&
          !confirm('尚有未发送的消息或文件。离开工作台会丢弃这些输入，继续？')) return;
      try {
        const link = await api('/links/' + destination, {});
        location.assign(link.url);
      } catch (failure) {
        byId('settings-popover').hidePopover();
        changeView('chat');
        error(failure.message);
      }
    }
    async function refresh() {
      if (!token || loading || sending) return;
      loading = true;
      try {
        if (view === 'inbox') { await refreshFeed(); return; }
        await refreshDirectory();
        if (view === 'inbox') await refreshFeed();
        if (view === 'dashboard') await refreshOverview();
        if(view==='followups')await refreshFollowups();
        if (selected && view === 'chat') await refreshTask(selected, selectionVersion);
      } catch (failure) { error(failure.message); }
      finally { loading = false; }
    }
    byId('toggle').addEventListener('click', () => sidebar(byId('app').classList.contains('sidebar-closed')));
    narrow.addEventListener('change', () => sidebar(!narrow.matches));
    wide.addEventListener('change', () => { closePreview(); inspectorDismissed = false; layoutPreview(); });
    sidebar(!narrow.matches);
    byId('back').addEventListener('click', () => moveNavigation(-1));
    byId('forward').addEventListener('click', () => moveNavigation(1));
    byId('new').addEventListener('click', () => select(null));
    byId('toolbar-new').addEventListener('click', () => select(null));
    byId('product-new')?.addEventListener('click', () => select(null));
    byId('product-chat').addEventListener('click',returnToProductChat);
    const isApplePlatform = /Mac|iPhone|iPad|iPod/i.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent);
    const searchShortcutText = isApplePlatform ? '⌘K' : 'Ctrl K';
    const searchShortcutEl = byId('search-shortcut');
    if (searchShortcutEl) searchShortcutEl.textContent = searchShortcutText;
    byId('toolbar-search-shortcut').textContent = searchShortcutText;
    const searchShortcutLabel = isApplePlatform ? '⌘K' : 'Ctrl+K';
    byId('inspector-toggle').title = '上下文检查器 (' + (isApplePlatform ? '⌘.' : 'Ctrl+.') + ')';
    byId('inspector-toggle').setAttribute('aria-keyshortcuts', isApplePlatform ? 'Meta+.' : 'Control+.');
    byId('product-search')?.setAttribute('title', '搜索 (' + searchShortcutLabel + ')');
    byId('search')?.setAttribute('title', '搜索会话 (' + searchShortcutLabel + ')');
    byId('product-search')?.addEventListener('click',()=>byId('search').click());
    byId('context-search').addEventListener('input',renderSidebar);
    byId('product-ideas').addEventListener('click',()=>openProductPage('ideas'));
    byId('product-library').addEventListener('click',()=>openProductPage('library'));
    byId('product-settings').addEventListener('click',()=>openProductSettings());
    byId('product-settings-filter').addEventListener('input',filterProductSettings);
    byId('open-product-settings').addEventListener('click',()=>{byId('settings-popover').hidePopover();openProductSettings();});
    byId('open-dashboard').addEventListener('click',()=>{byId('settings-popover').hidePopover();void openOverview();});
    byId('open-followups').addEventListener('click',()=>{byId('settings-popover').hidePopover();void openFollowups();});
    for (const control of document.querySelectorAll('[data-mobile-view]')) control.addEventListener('click', () => {
      const destination = control.dataset.mobileView;
      if (destination === 'tasks') void openLink('workboard');
      else if (destination === 'dashboard') void openOverview();
      else if (destination === 'followups') void openFollowups();
      else if (destination === 'inbox') openInbox();
      else if (destination === 'settings') openProductSettings();
      else if (['library','ideas'].includes(destination)) void openProductPage(destination);
      else returnToProductChat();
    });
    byId('inbox').addEventListener('click', () => openInbox());
    byId('notifications').addEventListener('click', () => openInbox());
    byId('search').addEventListener('click', () => {
      if (!directory || document.querySelector('dialog:modal:not(#search-dialog)')) return;
      if (!searchDialog.open) {
        searchField.value = '';
        renderSearch();
        searchDialog.showModal();
      }
      searchField.focus();
    });
    searchField.addEventListener('input', renderSearch);
    searchField.addEventListener('keydown', event => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'ArrowDown') { event.preventDefault(); setSearchActive(searchActiveIndex + 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); setSearchActive(searchActiveIndex - 1); }
      else if (event.key === 'Enter') {
        const target = byId('search-results').querySelector('.search-item[data-active="true"]');
        if (target) { event.preventDefault(); target.click(); }
      }
    });
    searchDialog.addEventListener('click', event => { if (event.target === searchDialog) searchDialog.close(); });
    byId('close-search').addEventListener('click', () => searchDialog.close());
    byId('dock-preview').addEventListener('click', () => {
      byId('settings-popover').hidePopover();
      togglePreviewLayout();
    });
    byId('close-docked').addEventListener('click', () => {
      togglePreviewLayout();
      byId('settings').focus();
    });
    byId('workboard').addEventListener('click', () => openLink('workboard'));
    byId('assistant-settings').addEventListener('click', () => openLink('assistants'));
    byId('chat-assistant').addEventListener('change', event => {
      if (selected) return;
      selectedAssistant = event.target.value;
      updateAddress({ view: 'new' });
      if (directory) renderSidebar();
      syncCompanion();
    });
    byId('execution-mode-toggle').addEventListener('click', async () => {
      if (!token || view !== 'chat' || selected || sending || uploading || executionModeSaving || feedDiscussionBusy) return;
      const next = executionMode === 'direct' ? 'confirm' : 'direct';
      executionModeSaving = true; error(); renderChat();
      try {
        const preferences = await api('/preferences', { executionMode: next });
        executionMode = preferences.executionMode;
        directory.preferences = preferences;
      } catch (failure) { error(failure.message); }
      finally { executionModeSaving = false; renderChat(); }
    });
    byId('voice-input').addEventListener('click', () => void startVoiceInput());
    byId('voice-call-btn').addEventListener('click', async () => {
      if (!token || view !== 'chat' || !selected || !directory?.voiceCallAvailable) return;
      const control = byId('voice-call-btn'), id = selected, version = selectionVersion;
      stopVoiceInput(true);
      control.disabled = true;
      error();
      try {
        const result = await api(taskPath(id) + '/voice-call', {});
        if (selected === id && version === selectionVersion && view === 'chat') window.open(result.url, '_blank', 'noopener');
      } catch (failure) { if (selected === id && version === selectionVersion && view === 'chat') error(failure.message); }
      finally { control.disabled = false; }
    });
    window.addEventListener('pagehide', () => stopVoiceInput(true));
    byId('open-workboard').addEventListener('click',()=>openLink('workboard'));
    workspacePopover(byId('settings-popover'));
    workspacePopover(byId('attachment-menu'));
    for (const item of document.querySelectorAll('[data-link]')) item.addEventListener('click', () => openLink(item.dataset.link));
    byId('upload-file-button').addEventListener('click', () => {
      if (sending || uploading) return;
      byId('attachment-menu').hidePopover(); byId('attachment-file').click();
    });
    byId('attachment-file').addEventListener('change', async event => {
      const file = event.target.files?.[0];
      if (!file || sending || uploading || voiceInput) return;
      if (file.size > 5 * 1024 * 1024) { error('每个文件最多 5 MiB，请选择较小的文件。'); return; }
      if (!fileUpload || fileUpload.file.name !== file.name || fileUpload.file.size !== file.size || fileUpload.file.lastModified !== file.lastModified) fileUpload = { file, id: crypto.randomUUID() };
      const attempt = fileUpload, version = selectionVersion;
      uploading = true;
      const notice = byId('upload-state');
      notice.hidden = false; notice.textContent = '正在添加 ' + file.name + '…';
      error(); renderChat();
      try {
        const response = await fetch(route + '/files/' + attempt.id, { method: 'PUT', headers: {
          Authorization: 'Bearer ' + token, 'Content-Type': 'application/octet-stream', 'X-Kada-Filename': encodeURIComponent(file.name),
        }, body: file, signal: AbortSignal.timeout(45000) });
        const saved = await response.json();
        if (!response.ok) throw new Error(saved.error || '文件添加失败，请重试。');
        if (version === selectionVersion) setReference(saved.reference, saved.name);
        fileUpload = undefined;
        notice.hidden = true;
      } catch (failure) {
        if (version === selectionVersion) error(failure.message);
        notice.hidden = true;
      } finally { uploading = false; event.target.value = ''; renderChat(); }
    });
    byId('reference-remove').addEventListener('click', () => setReference(''));
    byId('reference-existing').addEventListener('click', () => {
      byId('attachment-menu').hidePopover();
      byId('reference-path').value = reference;
      byId('reference-dialog').showModal();
    });
    byId('reference-form').addEventListener('submit', () => setReference(byId('reference-path').value.trim()));
    byId('reference-cancel').addEventListener('click', () => byId('reference-dialog').close());
    queueEditForm.addEventListener('submit', saveQueueEditor);
    byId('queue-edit-cancel').addEventListener('click', () => queueEditDialog.close());
    queueEditDialog.addEventListener('cancel', event => {
      if (queueEditFields.disabled) event.preventDefault();
    });
    queueEditDialog.addEventListener('close', () => {
      if (queueEditDialog.open) return;
      const edit = queueEdit;
      queueEdit = undefined;
      if (!edit || edit.selection !== selectionVersion || queuePanel.hidden) return;
      const trigger = queuePanel.querySelector('[data-queue-control="' + CSS.escape(edit.work.id) + '-edit"]:not(:disabled)');
      (trigger || queuePanel).focus({ preventScroll: true });
    });
    byId('compose').addEventListener('submit', send);
    field.addEventListener('input', syncQuestionChoices);
    field.addEventListener('keydown', event => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); byId('compose').requestSubmit(); }
    });
    byId('close-quicklook').addEventListener('click', closePreview);
    byId('inspector-toggle').addEventListener('click', toggleInspector);
    for (const tab of quicklook.querySelectorAll('[data-inspector-tab]')) {
      tab.addEventListener('click', () => selectInspectorTab(tab.dataset.inspectorTab));
      tab.addEventListener('keydown', event => {
        const tabs = [...quicklook.querySelectorAll('[data-inspector-tab]')], index = tabs.indexOf(tab);
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        selectInspectorTab(tabs[next].dataset.inspectorTab, true);
      });
    }
    document.addEventListener('keydown', event => {
      if (!event.defaultPrevented && !event.isComposing && (isApplePlatform ? event.metaKey : event.ctrlKey) && !event.altKey && !event.shiftKey && event.key === '.' && view === 'chat' && current) {
        event.preventDefault(); toggleInspector(); return;
      }
      if (!event.defaultPrevented && !event.isComposing && (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault(); byId('search').click(); return;
      }
      if (!event.defaultPrevented && !event.isComposing && event.keyCode !== 229 && event.key === 'Escape' && searchDialog.open) {
        event.preventDefault(); searchDialog.close(); return;
      }
      if (!event.defaultPrevented && !event.isComposing && event.keyCode !== 229 && event.key === 'Escape' && quicklook.open && !quicklook.matches(':modal') && !followupDialog.open &&
          !document.querySelector('dialog:modal, [popover]:popover-open')) { event.preventDefault(); closePreview(); }
    });
    quicklook.addEventListener('close', () => {
      if (quicklook.open) return;
      const owner = inspectorOwner;
      inspectorDismissed = true;
      preview = undefined; inspectorOwner = undefined;
      byId('stage').classList.remove('preview-open');
      byId('inspector-toggle').setAttribute('aria-expanded', 'false');
      byId('preview-content').replaceChildren();
      byId('preview-history').hidden = true;
      if (!owner || owner.view !== view || (view === 'chat' && owner.selection !== selectionVersion) || document.querySelector('dialog:modal')) return;
      const anchor = [owner.anchor].find(control =>
        control?.isConnected && !control.matches(':disabled') && !control.closest('[hidden], [inert]') && control.getClientRects().length && getComputedStyle(control).visibility === 'visible');
      anchor?.focus({ preventScroll: true });
    });
    byId('open-file').addEventListener('click', async () => {
      const record = preview;
      if (!record) return;
      if(record.report){openReport(record,record.report);return;}
      if (record.openUrl) {
        window.open(record.openUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      try { await api(previewPath(record) + '/open', fileIdentity(record.file)); }
      catch (failure) { if (preview === record) byId('preview-content').replaceChildren(element('p', failure.message)); }
    });
    let polling = false;
    let followupPolledAt = 0;
    setInterval(async () => {
      if (view === 'dashboard') {
        if (!token || document.hidden || overviewBusy || Date.now() - overviewUpdatedAt < 10000) return;
        await refreshOverview(); return;
      }
      if(view==='followups'){
        if(!token||document.hidden||polling||followupDialog.open||Date.now()-followupPolledAt<10000)return;
        polling=true;followupPolledAt=Date.now();
        try{await refreshFollowups();}finally{polling=false;}
        return;
      }
      const activeApproval = current?.approvals?.some(approval => ['allowed', 'dispatching'].includes(approval.status));
      const scheduledFollowup = current?.followUp?.routines.some(rule => rule.status === 'scheduled');
      if (!token || document.hidden || polling || sending || queuePageRequest !== null || view !== 'chat' || !selected ||
          (!live.has(current?.status) && !activeApproval && !current?.workQueue?.poll && !scheduledFollowup)) return;
      if (!live.has(current?.status) && !activeApproval && !current?.workQueue?.poll && Date.now() - followupPolledAt < 10000) return;
      followupPolledAt = Date.now();
      polling = true;
      const version = selectionVersion;
      try {
        const changed = await refreshTask(selected, version);
        if (changed && version === selectionVersion && !live.has(current?.status)) await refreshDirectory();
      } catch (failure) { if (version === selectionVersion) error(failure.message); }
      finally { polling = false; }
    }, 1500);
    window.addEventListener('focus', refresh);
    async function start() {
      const ticket = location.hash.slice(1);
      if (ticket) {
        token = null;
        sessionStorage.removeItem(key);
        history.replaceState(null, '', route);
        const session = await api('/session', { ticket });
        token = session.token;
        sessionStorage.setItem(key, token);
      }
      if (!token) { selected = null; changeView('chat'); renderChat(); return; }
      connectionError = '';
      app.dataset.disconnected = 'false';
      await refreshDirectory();
      layoutPreview();
      if (initial.get('view') === 'inbox') openInbox();
      else if (initial.get('view') === 'dashboard') await openOverview();
      else if(initial.get('view')==='followups')await openFollowups();
      else if(['library','ideas'].includes(initial.get('view')))await openProductPage(initial.get('view'));
      else if(initial.get('view')==='settings'){
        openProductSettings();
        const panel=initial.get('panel');
        if(panel)await openLink(panel);
      }
      else if(initial.get('view')==='tasks')await openLink('workboard');
      else if(initial.get('view')==='search'){
        await select(selected || directory.threads[0]?.id || null);
        byId('search').click();
      }
      else await select(initial.get('view') === 'new' || initial.has('assistant') ? null : selected || directory.threads[0]?.id || null);
    }
    start().catch(failure => {
      selected = null;
      if (!token) {
        connectionError = failure.message;
        changeView('chat');
        renderChat();
        error();
      } else {
        renderChat();
        error(failure.message);
      }
    });
  </script>
</body>
</html>`;
