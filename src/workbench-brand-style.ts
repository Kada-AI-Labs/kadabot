import { lightWorkspaceStyle } from './light-workspace-style.js';
import { productThemeStyle, productRailStyle } from './product-ui-style.js';

/** Amuse AppShell/Composer layout adapted to Kada's existing controls; see FRONTEND-SOURCES.json. */
export const workbenchBrandStyle = String.raw`
  ${lightWorkspaceStyle}
  ${productThemeStyle}
  ${productRailStyle}
  .workbench-desktop .workspace-frame { --workspace-sidebar-width:248px; --workspace-header-height:52px; grid-template-columns:58px var(--workspace-sidebar-width) minmax(0,1fr); }
  .workbench-desktop .workspace-frame.sidebar-closed { grid-template-columns:58px minmax(0,1fr); }
  .workbench-desktop .product-context { padding:12px; gap:0; background:var(--sidebar); }
  .product-context-head { display:flex; align-items:center; gap:5px; }
  .product-context-search { display:flex; align-items:center; min-width:0; flex:1; gap:7px; min-height:32px; padding:5px 9px; border:1px solid var(--control-line); border-radius:8px; background:var(--surface); color:var(--muted); box-shadow:inset 0 1px 2px var(--line); }
  .product-context-search input { min-width:0; width:100%; border:0; background:transparent; font-size:13px; }
  .product-context-search input:focus-visible { outline:none; }
  .product-context-search input::placeholder { color:var(--muted); }
  .product-context-search kbd { flex:none;padding:1px 4px;border:1px solid var(--line);border-radius:4px;background:var(--panel);color:var(--muted);font:11px/1.3 var(--ui-font); }
  .product-context-search:focus-within { outline:2px solid var(--focus); outline-offset:1px; }
  .workbench-desktop #sidebar-close { display:inline-grid; width:30px; height:34px; padding:7px; flex:none; }
  .product-context-caption { display:flex; align-items:center; justify-content:space-between; margin:16px 8px 5px; color:var(--muted); font-size:11px; font-weight:600; letter-spacing:.05em; text-transform:uppercase; }
  .workbench-desktop .product-context #new { background:transparent; border:0; margin:0; width:32px; height:32px; padding:7px; }
  .workbench-desktop .product-context .workspace-project { padding:0; border:0; flex:1; gap:8px; }
  .workbench-desktop .product-context .thread-button { padding:7px 10px; min-height:36px; font-size:13px; border-radius:8px; line-height:1.45; }
  .workbench-desktop .product-context .thread-button[aria-current] { background:var(--selected); color:var(--brand-ink); font-weight:550; }
  .workbench-desktop .product-context .thread-button + .thread-button { margin-top:2px; }
  .product-context #context-empty { padding:10px 12px; }
  .product-context-footer { flex:none; display:flex; align-items:center; gap:8px; margin-top:12px; padding:10px 2px 0; border-top:1px solid var(--line); color:var(--muted); font-size:12px; }
  .product-context-footer > span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .product-context-footer button { flex:none; width:30px; height:30px; padding:6px; }
  @media(hover:hover) { .product-context #new:hover, .workbench-desktop .product-context .thread-button:hover:not([aria-current]) { background:var(--hover); } }
  @media(min-width:681px) {
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) { grid-template-columns:58px minmax(0,1fr); }
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) #sidebar { display:none; }
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) .main { grid-template-rows:minmax(0,1fr); }
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) .toolbar { display:none; }
  }
  .workbench-desktop .toolbar { grid-template-columns: auto minmax(0,1fr) auto; padding-inline: 20px; gap: 12px; background:var(--toolbar); border-bottom:1px solid var(--line); }
  .workbench-desktop .toolbar h1 { text-align: center; font-size: 15px; font-weight: 600; translate: none; grid-column: auto; grid-row: auto; }
  .workbench-desktop #app:is([data-view=new],[data-view=inbox]) .toolbar { grid-template-columns: auto minmax(0,1fr) auto; padding-inline: 20px; background:var(--toolbar); }
  .workbench-desktop #app:is([data-view=new],[data-view=inbox]) .toolbar h1 { grid-column: auto; grid-row: auto; text-align: start; }
  .workbench-desktop #app:is([data-view=new],[data-view=inbox]) .toolbar-start { order: 0; justify-self: start; }
  .workbench-desktop .toolbar-start, .workbench-desktop .toolbar-end { gap: 4px; }
  .workbench-desktop #back:disabled, .workbench-desktop #forward:disabled, .workbench-desktop #notifications { display: none; }
  .workbench-desktop .toolbar .workspace-icon-button { width: 33px; height: 36px; }
  .workbench-desktop .assistant-select { position: relative; display: inline-flex; align-items: center; }
  .workbench-desktop .assistant-select::after { content: ''; position: absolute; right: 11px; top: 50%; width: 5px; height: 5px; border-right: 1.5px solid var(--muted); border-bottom: 1.5px solid var(--muted); transform: translateY(-65%) rotate(45deg); pointer-events: none; }
  .workbench-desktop .assistant-select select { appearance: none; -webkit-appearance: none; max-width: 172px; height: 32px; border: 1px solid var(--line); background: var(--panel); padding: 0 26px 0 11px; border-radius: 999px; font-size: 12.5px; font-weight: 500; color: var(--ink); cursor: pointer; transition: background .15s ease, border-color .15s ease; }
  @media (hover: hover) { .workbench-desktop .assistant-select select:not(:disabled):hover { border-color: var(--control-line); background: var(--hover); } }
  .workbench-desktop .assistant-select select:disabled { opacity: .82; cursor: default; }
  .workbench-desktop #app[data-disconnected="true"] { grid-template-columns: minmax(0,1fr); background: var(--inspector-bg); }
  .workbench-desktop #app[data-disconnected="true"] :is(.product-rail,#sidebar,.toolbar,#mobile-navigation,.composer-area) { display: none; }
  .workbench-desktop #app[data-disconnected="true"] .main { grid-template-rows: minmax(0,1fr); background: var(--inspector-bg); }
  .workbench-desktop #app[data-disconnected="true"] .stage { background: var(--inspector-bg); }
  .workbench-desktop .connect-gate { width: min(100%, 420px); margin-inline: auto; padding: 36px 32px 30px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); box-shadow: var(--card-shadow); text-align: center; }
  .workbench-desktop .connect-gate h2 { font-size: 21px; font-weight: 650; letter-spacing: -.02em; color: var(--ink); }
  .workbench-desktop .connect-gate .connect-lead { margin-top: 10px; font-size: 13.5px; line-height: 1.65; color: var(--muted); }
  .workbench-desktop .connect-gate .connect-status { margin-top: 16px; padding: 9px 12px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--error) 22%, var(--line)); background: var(--error-bg); color: var(--error); font-size: 12.5px; line-height: 1.5; }
  .workbench-desktop .connect-gate .connect-tip { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--line); font-size: 12px; line-height: 1.6; color: var(--muted); }
  .workbench-desktop .stage { --chat-top: 34px; --chat-gutter: 32px; --avatar-size: 29px; --message-gap: 13px; --message-font: 14.5px; --reading-width: 820px; --preview-width: 420px; --preview-inset: 18px; }
  .workbench-desktop .column { gap: 25px; }
  .workbench-desktop .scroll { padding-top: var(--chat-top); }
  .workbench-desktop .message p { max-width: min(90%, 740px); font-size: var(--message-font); line-height: 1.62; padding: 10px 14px; }
  .workbench-desktop .message.user p { border-radius: 16px 16px 5px 16px; background: var(--user-bubble); color:var(--user-ink); }
  .workbench-desktop .message.assistant p { padding: 2px 0; background: transparent; border: 0; box-shadow: none; }
  .workbench-desktop .markdown { min-width: 0; max-width: 100%; width: 100%; font-size: var(--message-font,14.5px); line-height: 1.62; overflow-wrap: anywhere; }
  .workbench-desktop .markdown > :first-child { margin-top: 0; }
  .workbench-desktop .markdown > :last-child { margin-bottom: 0; }
  .workbench-desktop .markdown p { max-width: none; margin-block: 0 12px; white-space: normal; }
  .workbench-desktop .markdown :is(h1,h2,h3,h4,h5,h6) { font-size: 16px; font-weight: 600; line-height: 1.4; margin: 22px 0 10px; }
  .workbench-desktop .markdown :is(ul,ol) { margin: 9px 0 15px; padding-left: 22px; }
  .workbench-desktop .markdown pre { max-width: 100%; overflow: auto; padding: 13px; border-radius: 8px; background: var(--panel); font: 12px/1.7 ui-monospace,monospace; white-space: pre; }
  .workbench-desktop .markdown code { background: var(--panel); padding: 2px 4px; border-radius: 4px; font-size: .9em; }
  .workbench-desktop .markdown pre code { padding: 0; }
  .workbench-desktop .markdown table { display: block; width: max-content; max-width: 100%; overflow: auto; border-collapse: collapse; margin: 17px 0; font-size: 13px; font-variant-numeric: tabular-nums; }
  .workbench-desktop .markdown :is(th,td) { padding: 9px 12px; border-bottom: 1px solid var(--line); text-align: start; }
  .workbench-desktop .markdown th { background: var(--panel); font-weight: 500; color: var(--muted); }
  .workbench-desktop .markdown blockquote { margin: 15px 0; padding-left: 13px; border-left: 2px solid var(--line); color: var(--muted); }
  .workbench-desktop .delivery .reply-bubble { font-size: var(--message-font); line-height: 1.62; border: 0; background: transparent; box-shadow: none; padding: 2px 0; }
  .workbench-desktop .delivery details { margin-top: 13px; }
  .workbench-desktop .delivery details summary { font-size: 12px; }
  .workbench-desktop .empty img { width: 53px; margin-bottom: 20px; }
  .workbench-desktop .empty h2 { font-size: 22px; font-weight: 650; letter-spacing: -.02em; }
  .workbench-desktop .empty p { font-size: 14px; margin-top: 13px; line-height: 1.7; }
  .workbench-desktop .stage:has(.empty) .scroll { padding-bottom: 55px; }
  .workbench-desktop .composer-area { padding: 12px var(--chat-gutter) 22px; }
  .workbench-desktop .composer { display: grid; grid-template-columns:36px minmax(0,1fr) 36px; align-items:center; gap:0 8px; min-height:56px; padding:9px 10px; border:1px solid var(--control-line); border-radius:16px; background:var(--surface); box-shadow:var(--card-shadow); transition:border-color .16s ease,box-shadow .16s ease; }
  .workbench-desktop .composer textarea { grid-column:2; grid-row:1; width:100%; min-height:36px; max-height:min(160px,25dvh); padding:6px 0; font-size:14.5px; line-height:1.62; background:transparent; }
  .workbench-desktop .composer:focus-within { border-color:var(--focus); box-shadow:var(--card-shadow),0 0 0 3px color-mix(in srgb,var(--focus) 18%,transparent); }
  .workbench-desktop .composer:has(textarea:focus-visible) { outline:2px solid var(--focus); outline-offset:2px; }
  .workbench-desktop .composer-controls { display:contents; }
  .workbench-desktop .composer #attach { grid-column:1;grid-row:1;width:36px;height:36px;display:grid;place-items:center;padding:8px;border-radius:var(--control-radius);color:var(--muted); }
  .workbench-desktop .composer #attach span { display:none; }
  .workbench-desktop .composer #attach::after { content: none; }
  .workbench-desktop .composer .send { grid-column:3;grid-row:1;width:36px;height:36px;min-height:36px;border-radius:50%;padding:0;background:var(--primary);color:var(--primary-fg, #ffffff); }
  .workbench-desktop .composer .send svg { width: 17px; height: 17px; }
  .workbench-desktop .composer-model { text-align:center;font-size:11px;line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
  .workbench-desktop .composer-note { width: min(100%,var(--reading-width)); margin-inline: auto; font-size: 12px; color: var(--muted); padding: 8px 0 0; }
  .workbench-desktop .reference { display: flex; align-items: center; gap: 9px; }
  .workbench-desktop .reference span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .workbench-desktop .reference button { width: 25px; height: 25px; padding: 4px; border-radius: 6px; }
  @media (hover: hover) { .workbench-desktop .reference button:hover { background: var(--hover); } }
  .workbench-desktop .status-text { font-size: 12px; line-height: 1.7; }
  .workbench-desktop .task-activity { margin-top: 8px; color: var(--link); }
  .workbench-desktop :is(.brief,.approval-card,.file-row,.followup-receipt) { border:1px solid var(--line);border-radius:var(--panel-radius);box-shadow:var(--card-shadow); }
  .workbench-desktop .brief { width: min(100%,620px); padding: 18px 20px; background:var(--surface); }
  .workbench-desktop .brief h2 { font-size: 16px; line-height: 1.4; }
  .workbench-desktop .state-card-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
  .workbench-desktop .state-card-head .status-text { font-size: 12px; }
  .workbench-desktop .brief-section { grid-template-columns: 86px minmax(0,1fr); font-size: 13px; line-height: 1.7; gap: 14px; padding-block: 9px; }
  .workbench-desktop .brief .actions { gap: 10px; margin-top: 18px; }
  .workbench-desktop .brief .actions button { min-height: 38px; font-size: 13px; font-weight: 500; padding-inline: 14px; }
  .workbench-desktop .task-question { max-width: 610px; --question-space: 14px; }
  .workbench-desktop .question-title { font-size: 15px; line-height: 1.4; }
  .workbench-desktop .question-detail { margin-top: 10px; font-size: 14.5px; line-height: 1.62; }
  .workbench-desktop .question-choices { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 14px; }
  .workbench-desktop .question-choice { min-height: 36px; padding: 8px 12px; font-size: 13px; border: 1px solid var(--control-line); border-radius: var(--control-radius); background:var(--surface); }
  .workbench-desktop .question-receipt { padding-left: 13px; border-left: 2px solid var(--line); }
  .workbench-desktop .question-original { color: var(--muted); }
  .workbench-desktop .question-answer { margin-top: 13px; }
  .workbench-desktop .question-answer-head, .workbench-desktop .question-option-history { display: flex; gap: 10px; flex-wrap: wrap; margin-block: 7px; }
  .workbench-desktop .approval-card { width: min(100%,620px); padding: 20px; background:var(--surface); }
  .workbench-desktop .approval-tool { display: flex; gap: 10px; align-items: center; margin-top: 15px; font-size: 14px; }
  .workbench-desktop .approval-tool > svg { width: 35px; height: 35px; padding: 7px; background: var(--brand-selection); border-radius: 8px; }
  .workbench-desktop .approval-arguments { font-size: 13px; padding: 13px; margin-block: 12px; }
  .workbench-desktop .approval-arguments > div { display: flex; gap: 8px; }
  .workbench-desktop .approval-arguments dt { flex: none; }
  .workbench-desktop .approval-arguments dt::after { content: '：'; }
  .workbench-desktop .approval-arguments dd { margin: 0; min-width: 0; }
  .workbench-desktop .file-row { min-height: 52px; padding: 10px 12px; margin-top: 14px; font-size: 13px; background: var(--panel); }
  .workbench-desktop .file-row > svg { width: 33px; height: 37px; padding: 7px; background: var(--brand-selection); color: var(--link); border-radius: 7px; }
  .workbench-desktop .file-row small { font-size: 12px; }
  .workbench-desktop .followup-receipt { padding:12px 14px;background:var(--panel); }
  .workbench-desktop .followup-receipt strong { font-size:14px;line-height:1.6;font-weight:550; }
  .workbench-desktop .followup-receipt > .workspace-icon { width:28px;height:28px;padding:5px;border-radius:7px;background:var(--surface);color:var(--muted); }
  .workbench-desktop .followup-option:has(input:checked) { background:var(--brand-soft);border-color:var(--brand-border); }
  .workbench-desktop .followup-option input { accent-color:var(--brand); }
  @media(hover:hover) {
    .workbench-desktop :is(.file-row,.followup-receipt,.question-choice):hover:not(:disabled),.workbench-desktop .composer #attach:hover { background:var(--hover); }
    .workbench-desktop .composer .send:hover:not(:disabled) { background:var(--primary-hover); }
  }
  .workbench-desktop .delivery-history h2 { font-size: 14px; }
  .workbench-desktop .inbox { padding:42px 32px; scrollbar-gutter:stable; }
  .workbench-desktop .inbox .column { width:min(100%,800px);gap:0; }
  .workbench-desktop .inbox h2 { font-size:22px;margin:0 0 24px;font-weight:650; }
  .workbench-desktop .inbox h2 span { font-size:14px; }
  .workbench-desktop .inbox-row { min-height:100px;gap:6px 14px;padding:20px 0;border:0;border-radius:0;background:transparent; }
  .workbench-desktop .inbox-row[data-unread]:first-of-type { background:transparent;border-radius:0; }
  .workbench-desktop .inbox-row strong { font-size:14.5px;font-weight:550; }
  .workbench-desktop .inbox-row time { font-size:12px; }
  .product-feed-action { grid-column:3/-1;font-size:13px;color:var(--muted);margin-top:7px; }
  .workbench-desktop .work-queue { padding-top: 15px; }
  .workbench-desktop .queue-current, .workbench-desktop .queue-items > li { display: flex; flex-wrap: wrap; align-items: start; gap: 10px; padding: 13px; }
  .workbench-desktop .queue-mark { display: none; }
  .workbench-desktop .queue-body h3, .workbench-desktop .work-queue h2 { font-size: 14px; }
  .workbench-desktop .queue-budget { font-size: 12px; color: var(--muted); }
  .workbench-desktop .queue-actions .subtle { font-size: 12px; padding-inline: 7px; border: 0; }
  .workbench-desktop .queue-help { margin-top: 10px; }
  .workbench-desktop dialog.quicklook { border-radius: var(--panel-radius);background:var(--inspector-bg);box-shadow:var(--dialog-shadow); }
  .workbench-desktop .file-preview-title { font-size: 15px; margin-inline: 16px; }
  .workbench-desktop .quicklook .workspace-inspector-bar { min-height:48px;padding:8px 12px;background:var(--toolbar); }
  .workbench-desktop .quicklook .workspace-inspector-bar p,.workbench-desktop .quicklook .subtle { font-size:13px; }
  .workbench-desktop .preview-content iframe { background:var(--surface); }
  .workbench-desktop #settings-popover h2 { font-size: 12px; }
  .workbench-desktop #settings-popover button { min-height: 36px; font-size: 13px; }
  .workbench-desktop #reference-dialog :is(label,input,button) { font-size: 14px; min-height: 36px; }
  .workbench-desktop .followup-choices h2 { font-size: 16px; }
  .workbench-desktop .followup-option label { font-size: 14px; }
  .workbench-desktop .followups-layout { grid-template-columns: minmax(0,1.4fr) minmax(235px,1fr); gap: 23px; }
  .workbench-desktop .followups-heading h2, .workbench-desktop .followups-inspector h2 { font-size: 22px; }
  .workbench-desktop .followups-heading button, .workbench-desktop .followups-tabs button, .workbench-desktop .followups-search input { font-size: 13px; }
  .workbench-desktop .followups-row { grid-template-columns: 23px minmax(90px,1fr) auto 16px; gap: 10px; padding-inline: 6px; }
  .workbench-desktop .followups-next { display: none; }
  .workbench-desktop .followups-row strong { font-size: 14px; }
  .workbench-desktop .followups-row small, .workbench-desktop .followups-state { font-size: 11px; }
  .workbench-desktop .followups-inspector > p, .workbench-desktop .followups-facts li, .workbench-desktop .followups-inspector .actions button { font-size: 13px; }
  .workbench-desktop #followup-dialog { max-width: min(680px,calc(100vw - 32px)); font-size: 14px; padding: 23px; background:var(--surface); }
  .workbench-desktop #followup-dialog .dialog-bar h2 { font-size: 18px; }
  .workbench-desktop #followup-context { font-size: 15px; }
  .workbench-desktop #followup-dialog :is(label,input,select,textarea), .workbench-desktop #followup-executor { font-size: 14px; }
  .workbench-desktop .followup-badge { background:var(--panel); }
  .workbench-desktop #followup-saved { background:var(--panel); }
  .workbench-desktop #followup-dialog[data-mode=new] .followup-budget-summary { background:var(--brand-soft); }
  .workbench-desktop #followup-adjust { color:var(--brand-ink); }
  .workbench-desktop #followup-notice[data-tone=error] { background:var(--error-bg); }
  .workbench-desktop .report-title { font-size: 22px; }
  .workbench-desktop .report-section h2 { font-size: 16px; }
  .workbench-desktop .report-section p, .workbench-desktop .report-table { font-size: 14px; }
  .followups-mobile-back { display: none; }
  @media (min-width:1000px) {
    .workbench-desktop #app[data-docked] { --workspace-header-height:52px; }
    .workbench-desktop #app[data-docked] dialog.quicklook { background:var(--inspector-bg); }
    .workbench-desktop #app[data-docked] .thread-heading { font-size:22px; }
    .workbench-desktop .stage.preview-open .scroll { margin-inline-end: calc(var(--preview-width) + 8px); }
    .workbench-desktop .stage.preview-open .composer-area { margin-inline-end: calc(var(--preview-width) + 8px); }
  }
  @media (max-width:900px) { .workbench-desktop .workspace-frame { --workspace-sidebar-width:220px; } .workbench-desktop .followups-layout { grid-template-columns: minmax(0,1fr); } }
  @media (max-width:680px) {
    .workbench-desktop .workspace-frame, .workbench-desktop .workspace-frame.sidebar-closed { height:100dvh;border:0;border-radius:0;grid-template-columns:minmax(0,1fr);--workspace-header-height:calc(56px + env(safe-area-inset-top)); }
    .product-rail { display:none; }
    .workbench-desktop .product-context { top:0;bottom:0;padding:16px;width:min(300px,85vw); }
    .workbench-desktop #sidebar-close { width:44px;height:44px; }
    .product-context-search { min-height:44px; }
    .product-context-search input { font-size:16px; }
    .product-context-search kbd { display:none; }
    .workbench-desktop .product-context .thread-button { min-height:44px; }
    .workbench-desktop .product-context #new { width:44px;height:44px; }
    .workbench-desktop .workspace-mobile-nav { gap:0; }
    .workbench-desktop .main { grid-template-rows: auto minmax(0,1fr) auto; }
    .workbench-desktop .toolbar, .workbench-desktop #app:is([data-view=new],[data-view=inbox]) .toolbar { padding-inline: 8px; gap: 4px; }
    .workbench-desktop .toolbar h1 { font-size: 15px; font-weight: 600; }
    .workbench-desktop .toolbar-mark, .workbench-desktop #search { display: none; }
    .workbench-desktop .toolbar .workspace-icon-button { width: 44px; height: 44px; }
    .workbench-desktop .assistant-select select { max-width: 112px; font-size: 13px; padding: 0 24px 0 10px; min-height: 36px; height: 36px; }
    .workbench-desktop .connect-gate { padding: 28px 20px 24px; border-radius: 16px; }
    .workbench-desktop .stage { --chat-gutter:16px;--chat-top:22px;--avatar-size:25px;--message-gap:9px;--message-font:16px; }
    .workbench-desktop .column { gap: 22px; }
    .workbench-desktop .composer textarea { min-height:44px;font-size:16px; }
    .workbench-desktop .composer-model { display:none; }
    .workbench-desktop .composer { grid-template-columns:44px minmax(0,1fr) 44px;gap:4px;padding:6px; }
    .workbench-desktop .composer .send { width: 44px; height: 44px; background-clip: border-box; }
    .workbench-desktop .empty h2 { font-size: 22px; }
    .workbench-desktop .empty p { font-size: 13px; }
    .workbench-desktop .brief, .workbench-desktop .task-question { width: 100%; margin-inline-start: 0; }
    .workbench-desktop .brief-section { grid-template-columns: 66px minmax(0,1fr); gap: 8px; }
    .workbench-desktop .brief .actions button, .workbench-desktop .question-choice { min-height: 44px; }
    .workbench-desktop .file-row { flex-wrap: wrap; }
    .workbench-desktop .composer-area { padding-bottom: 15px; }
    .workbench-desktop .followups-layout { grid-template-columns: 1fr; }
    .workbench-desktop .followups-view { padding: 16px 16px 24px; }
    .workbench-desktop .followups-layout { min-height: 0; gap: 0; }
    .workbench-desktop .followups-heading { justify-content: end; margin-bottom: 15px; }
    .workbench-desktop .followups-heading h2 { display: none; }
    .workbench-desktop .followups-heading button { min-height: 44px; font-size: 13px; padding-inline: 14px; }
    .workbench-desktop .followups-tabs { gap: 0; padding: 3px; border-radius: 10px; }
    .workbench-desktop .followups-tabs button { min-height: 44px; padding: 5px 2px; font-size: 12px; border-radius: 8px; }
    .workbench-desktop .followups-search { margin: 14px 0 12px; padding: 8px 12px; min-height: 44px; border: 0; background: var(--panel); border-radius: 10px; }
    .workbench-desktop .followups-search input { font-size: 16px; line-height: 1.5; }
    .workbench-desktop .followups-row { min-height: 80px; grid-template-columns: 22px minmax(0,1fr) auto 14px; gap: 9px; padding: 13px 7px; }
    .workbench-desktop .followups-row strong { font-size: 15px; line-height: 1.6; }
    .workbench-desktop .followups-row small { font-size: 12px; line-height: 1.7; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .workbench-desktop .followups-state { font-size: 11px; padding-inline: 7px; }
    .workbench-desktop .followups-inspector { display: none; }
    .workbench-desktop .followups-view[data-detail] .followups-main { display: none; }
    .workbench-desktop .followups-view[data-detail] .followups-inspector { display: block; border: 0; padding: 0 0 16px; }
    .workbench-desktop .followups-mobile-back { display: inline-flex; align-items: center; min-height: 44px; padding: 0; color: var(--link); font-size: 13px; margin-bottom: 13px; }
    .workbench-desktop .followups-inspector h2 { font-size: 22px; line-height: 1.4; margin-bottom: 13px; }
    .workbench-desktop .followups-inspector > p { font-size: 14px; line-height: 1.8; }
    .workbench-desktop .followups-facts li { font-size: 13px; line-height: 1.8; gap: 11px; }
    .workbench-desktop .followups-inspector .actions { margin-block: 20px; gap: 9px; }
    .workbench-desktop .followups-inspector .actions button { min-height: 44px; font-size: 14px; }
    .workbench-desktop .followups-highlight { padding: 14px; gap: 12px; }
    .workbench-desktop .followups-highlight strong { font-size: 16px; line-height: 1.4; }
    .workbench-desktop .followups-highlight small { font-size: 12px; }
    .workbench-desktop .followups-recent h3 { font-size: 16px; }
    .workbench-desktop .followups-run { font-size: 13px; line-height: 1.7; flex-wrap: wrap; gap: 9px; }
    .workbench-desktop .followups-empty { padding: 24px 0; font-size: 14px; line-height: 1.8; }
    .workbench-desktop .toolbar-start #back, .workbench-desktop .toolbar-start #forward { display: none; }
    .workbench-desktop .toolbar #toggle { display: inline-grid; }
    .workbench-desktop .stage:has(.empty) .scroll { padding-bottom: 25px; }
    .workbench-desktop .message.user p { max-width: 92%; }
    .workbench-desktop .composer-model { font-size: 11px; }
    .workbench-desktop .composer #attach { width:44px;height:44px;min-height:44px; }
    .workbench-desktop .brief { padding: 17px 16px; }
    .workbench-desktop .brief-section { grid-template-columns: minmax(0,1fr); gap: 5px; font-size: 14px; }
    .workbench-desktop .brief-section h3 { font-size: 12px; color: var(--muted); font-weight: 500; }
    .workbench-desktop dialog.quicklook:modal { inset: 10px; width: calc(100vw - 20px); max-width: none; height: calc(100dvh - 20px); max-height: none; margin: 0; }
    .workbench-desktop .quicklook:modal[open] { display: flex; flex-direction: column; }
    .workbench-desktop .quicklook:modal .preview-content { flex: 1; min-height: 0; overflow: auto; }
    .workbench-desktop .quicklook:modal .preview-content iframe { height: 100%; min-height: 260px; }
    .workbench-desktop .quicklook .workspace-inspector-bar { flex: none; min-height: 54px; }
    .workbench-desktop #close-quicklook { min-width: 44px; min-height: 44px; }
    .workbench-desktop #followup-dialog :is(input,select,textarea), .workbench-desktop #reference-dialog input { font-size: 16px; }
    .workbench-desktop .inbox { padding:20px; }
    .workbench-desktop .inbox h2 { font-size:22px;margin-bottom:18px; }
    .workbench-desktop .inbox-row strong { font-size:15px;line-height:1.65; }
    .workbench-desktop .inbox-row { gap:7px 9px;padding:18px 0; }
  }
`;
