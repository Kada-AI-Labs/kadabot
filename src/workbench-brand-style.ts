import { lightWorkspaceStyle } from './light-workspace-style.js';
import { productThemeStyle, productRailStyle } from './product-ui-style.js';

/** Amuse AppShell/Composer layout adapted to Kada's existing controls; see FRONTEND-SOURCES.json. */
export const workbenchBrandStyle = String.raw`
  ${lightWorkspaceStyle}
  ${productThemeStyle}
  ${productRailStyle}
  .workbench-desktop .workspace-frame { grid-template-columns:var(--rail-width) var(--workspace-sidebar-width) minmax(0,1fr); }
  .workbench-desktop .workspace-frame.sidebar-closed { grid-template-columns:var(--rail-width) minmax(0,1fr); }
  .workbench-desktop .product-context { padding:12px; gap:0; background:var(--sidebar); }
  .product-context-head { display:flex; align-items:center; gap:5px; }
  .product-context-search { display:flex; align-items:center; min-width:0; flex:1; gap:7px; min-height:32px; padding:5px 9px; border:1px solid var(--control-line); border-radius:8px; background:var(--surface); color:var(--muted); box-shadow:inset 0 1px 2px var(--line); }
  .product-context-search input { min-width:0; width:100%; border:0; background:transparent; font-size:var(--font-control);line-height:var(--line-control); }
  .product-context-search input:focus-visible { outline:none; }
  .product-context-search input::placeholder { color:var(--muted); }
  .product-context-search kbd { flex:none;padding:1px 4px;border:1px solid var(--line);border-radius:4px;background:var(--panel);color:var(--muted);font:var(--font-caption)/var(--line-caption) var(--ui-font); }
  .product-context-search:focus-within { outline:2px solid var(--focus); outline-offset:1px; }
  .workbench-desktop #sidebar-close { display:inline-grid; width:30px; height:34px; padding:7px; flex:none; }
  .product-context-caption { display:flex; align-items:center; justify-content:space-between; margin:16px 8px 5px; color:var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight:600; letter-spacing:.05em; text-transform:uppercase; }
  .workbench-desktop .product-context #new { background:transparent; border:0; margin:0; width:32px; height:32px; padding:7px; }
  .workbench-desktop .product-context .workspace-project { padding:0; border:0; flex:1; gap:8px; }
  .workbench-desktop .product-context .thread-button { padding:7px 10px; min-height:36px; font-size:var(--font-control); border-radius:8px; line-height:var(--line-control); }
  .workbench-desktop .product-context .thread-button[aria-current] { background:var(--selected); color:var(--brand-ink); font-weight:550; }
  .workbench-desktop .product-context .thread-button + .thread-button { margin-top:2px; }
  .product-context #context-empty { padding:10px 12px; }
  .product-context-footer { flex:none; display:flex; align-items:center; gap:8px; margin-top:12px; padding:10px 2px 0; border-top:1px solid var(--line); color:var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
  .product-context-footer > span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .product-context-footer button { flex:none; width:30px; height:30px; padding:6px; }
  @media(hover:hover) { .product-context #new:hover, .workbench-desktop .product-context .thread-button:hover:not([aria-current]) { background:var(--hover); } }
  @media(min-width:681px) {
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) { grid-template-columns:var(--rail-width) minmax(0,1fr); }
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) #sidebar { display:none; }
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) .toolbar { grid-template-columns:minmax(0,1fr) auto; }
    .workbench-desktop #app:is([data-view=inbox],[data-view=dashboard],[data-view=followups],[data-view=library],[data-view=ideas],[data-view=settings]) .toolbar-start { display:none; }
    .workbench-desktop #app[data-disconnected="true"]::before { content:'';position:fixed;inset:0 0 auto;height:var(--toolbar-height);z-index:10;-webkit-app-region:drag; }
  }
  .workbench-desktop .toolbar { grid-template-columns: auto minmax(0,1fr) auto; height:var(--workspace-header-height); padding-inline:20px calc(20px + var(--desktop-controls-inset)); gap:12px; background:var(--toolbar); border-bottom:1px solid var(--line); }
  .workbench-desktop .toolbar h1 { min-width:0; margin:0; text-align:start; font-size:var(--font-body);line-height:var(--line-body); font-weight:600; translate:none; grid-column:auto; grid-row:auto; }
  .workbench-desktop .toolbar.has-companion h1#title { position:static; width:auto; height:auto; margin:0; padding:0; clip-path:none; overflow:hidden; white-space:nowrap; }
  .workbench-desktop .toolbar .kada-header-companion { position:relative; inset:auto; transform:none; flex:none; min-width:36px; min-height:36px; justify-content:center; animation:none; }
  .workbench-desktop .toolbar .kada-avatar-ring { width:32px; height:32px; padding:2px; }
  .workbench-desktop .toolbar .kada-companion-pill { display:none; }
  .workbench-desktop #toolbar-search-shortcut { font:var(--font-caption)/var(--line-caption) var(--ui-font); color:var(--muted); white-space:nowrap; }
  @media(min-width:681px) {
    .workbench-desktop .toolbar #search { display:inline-flex; align-items:center; gap:6px; width:auto; padding-inline:8px; }
  }
  .workbench-desktop .toolbar-start, .workbench-desktop .toolbar-end { gap: 4px; }
  .workbench-desktop #back:disabled, .workbench-desktop #forward:disabled, .workbench-desktop #notifications { display: none; }
  .workbench-desktop .toolbar .workspace-icon-button { width: 33px; height: 36px; }
  .workbench-desktop .assistant-select { position: relative; display: inline-flex; align-items: center; }
  .workbench-desktop .assistant-select::after { content: ''; position: absolute; right: 11px; top: 50%; width: 5px; height: 5px; border-right: 1.5px solid var(--muted); border-bottom: 1.5px solid var(--muted); transform: translateY(-65%) rotate(45deg); pointer-events: none; }
  .workbench-desktop .assistant-select select { appearance: none; -webkit-appearance: none; max-width: 172px; height: 32px; border: 1px solid var(--line); background: var(--panel); padding: 0 26px 0 11px; border-radius: 999px; font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; color: var(--ink); cursor: pointer; transition: background .15s ease, border-color .15s ease; }
  @media (hover: hover) { .workbench-desktop .assistant-select select:not(:disabled):hover { border-color: var(--control-line); background: var(--hover); } }
  .workbench-desktop .assistant-select select:disabled { opacity:1; cursor:default; }
  .workbench-desktop #app[data-disconnected="true"] { grid-template-columns: minmax(0,1fr); background: var(--inspector-bg); }
  .workbench-desktop #app[data-disconnected="true"] :is(.product-rail,#sidebar,.toolbar,#mobile-navigation,.composer-area) { display: none; }
  .workbench-desktop #app[data-disconnected="true"] .main { grid-template-rows: minmax(0,1fr); background: var(--inspector-bg); }
  .workbench-desktop #app[data-disconnected="true"] .stage { background: var(--inspector-bg); }
  .workbench-desktop .connect-gate { width: min(100%, 380px); margin-inline: auto; padding: 34px 28px 30px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); box-shadow: var(--card-shadow); text-align: center; }
  .workbench-desktop .connect-gate .kada-companion-pill { display: none; }
  .workbench-desktop .connect-gate h2 { font-size:var(--font-title);line-height:var(--line-title); font-weight: 650; letter-spacing: -.02em; color: var(--ink); }
  .workbench-desktop .connect-gate .connect-lead { margin-top: 8px; font-size:var(--font-control); line-height:var(--line-control); color: var(--muted); }
  .workbench-desktop .connect-gate .connect-status { margin-top: 14px; padding: 9px 12px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--error) 22%, var(--line)); background: var(--error-bg); color: var(--error); font-size:var(--font-caption); line-height:var(--line-caption); }
  .workbench-desktop .stage { --chat-top: 34px; --chat-gutter: 32px; --avatar-size: 29px; --message-gap: 13px; --message-font:var(--font-body); --reading-width: var(--reading-max-width); --preview-width: 420px; --preview-inset: 18px; }
  .workbench-desktop .column { gap: 25px; }
  .workbench-desktop .scroll { padding-top: var(--chat-top); }
  .workbench-desktop .message p { max-width: min(90%, 740px); font-size: var(--message-font); line-height:var(--line-body); padding: 10px 14px; }
  .workbench-desktop .message.user p { border-radius: 16px 16px 5px 16px; background: var(--user-bubble); color:var(--user-ink); }
  .workbench-desktop .message.assistant p { padding: 2px 0; background: transparent; border: 0; box-shadow: none; }
  .workbench-desktop .markdown { min-width: 0; max-width: 100%; width: 100%; font-size: var(--message-font,14.5px); line-height:var(--line-body); overflow-wrap: anywhere; }
  .workbench-desktop .markdown > :first-child { margin-top: 0; }
  .workbench-desktop .markdown > :last-child { margin-bottom: 0; }
  .workbench-desktop .markdown p { max-width: none; margin-block: 0 12px; white-space: normal; }
  .workbench-desktop .markdown :is(h1,h2,h3,h4,h5,h6) { font-size:var(--font-section); font-weight: 600; line-height:var(--line-section); margin: 22px 0 10px; }
  .workbench-desktop .markdown :is(ul,ol) { margin: 9px 0 15px; padding-left: 22px; }
  .workbench-desktop .markdown pre { max-width: 100%; overflow: auto; padding: 13px; border-radius: 8px; background: var(--panel); font:var(--font-caption)/var(--line-caption) var(--mono-font); white-space: pre; }
  .workbench-desktop .markdown code { background: var(--panel); padding: 2px 4px; border-radius: 4px; font-size:var(--font-control);line-height:var(--line-control); }
  .workbench-desktop .markdown pre code { padding: 0; }
  .workbench-desktop .markdown table { display: block; width: max-content; max-width: 100%; overflow: auto; border-collapse: collapse; margin: 17px 0; font-size:var(--font-control);line-height:var(--line-control); font-variant-numeric: tabular-nums; }
  .workbench-desktop .markdown :is(th,td) { padding: 9px 12px; border-bottom: 1px solid var(--line); text-align: start; }
  .workbench-desktop .markdown th { background: var(--panel); font-weight: 500; color: var(--muted); }
  .workbench-desktop .markdown blockquote { margin: 15px 0; padding-left: 13px; border-left: 2px solid var(--line); color: var(--muted); }
  .workbench-desktop .delivery .reply-bubble { font-size: var(--message-font); line-height:var(--line-prose); border: 0; background: transparent; box-shadow: none; padding: 2px 0; }
  .workbench-desktop .delivery details { margin-top: 13px; }
  .workbench-desktop .delivery details summary { font-size:var(--font-caption);line-height:var(--line-caption); }
  .workbench-desktop .empty img { width: 53px; margin-bottom: 20px; }
  .workbench-desktop .empty h2 { font-size:var(--font-title);line-height:var(--line-title); font-weight: 650; letter-spacing: -.02em; }
  .workbench-desktop .empty p { font-size:var(--font-body); margin-top: 13px; line-height:var(--line-body); }
  .workbench-desktop .stage:has(.empty) .scroll { padding-bottom: 55px; }
  .workbench-desktop .composer-area { padding: 12px var(--chat-gutter) 22px; }
  .workbench-desktop .composer { display: grid; grid-template-columns:36px minmax(0,1fr) 36px; align-items:center; gap:0 8px; min-height:56px; padding:9px 10px; border:1px solid var(--control-line); border-radius:16px; background:var(--surface); box-shadow:var(--card-shadow); transition:border-color .16s ease,box-shadow .16s ease; }
  .workbench-desktop .composer textarea { grid-column:2; grid-row:1; width:100%; min-height:36px; max-height:min(160px,25dvh); padding:6px 0; font-size:var(--font-body); line-height:var(--line-body); background:transparent; }
  .workbench-desktop .composer:focus-within { border-color:var(--focus); box-shadow:var(--card-shadow),0 0 0 3px color-mix(in srgb,var(--focus) 18%,transparent); }
  .workbench-desktop .composer:has(textarea:focus-visible) { outline:2px solid var(--focus); outline-offset:2px; }
  .workbench-desktop .composer-controls { display:contents; }
  .workbench-desktop .composer #attach { grid-column:1;grid-row:1;width:36px;height:36px;display:grid;place-items:center;padding:8px;border-radius:var(--control-radius);color:var(--muted); }
  .workbench-desktop .composer #attach span { display:none; }
  .workbench-desktop .composer #attach::after { content: none; }
  .workbench-desktop .composer .send { grid-column:3;grid-row:1;width:36px;height:36px;min-height:36px;border-radius:50%;padding:0;background:var(--primary);color:var(--primary-fg, #ffffff); }
  .workbench-desktop .composer .send:disabled { border:1px solid var(--line);background:var(--panel);color:var(--muted);box-shadow:none; }
  .workbench-desktop .composer .send svg { width: 17px; height: 17px; }
  .workbench-desktop .composer-model { text-align:center;font-size:var(--font-caption);line-height:var(--line-caption);overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
  .workbench-desktop .composer-note { width: min(100%,var(--reading-width)); margin-inline: auto; font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted); padding: 8px 0 0; }
  .workbench-desktop .reference { display: flex; align-items: center; gap: 9px; }
  .workbench-desktop .reference span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .workbench-desktop .reference button { width: 25px; height: 25px; padding: 4px; border-radius: 6px; }
  @media (hover: hover) { .workbench-desktop .reference button:hover { background: var(--hover); } }
  .workbench-desktop .status-text { font-size:var(--font-caption); line-height:var(--line-caption); }
  .workbench-desktop .task-activity { margin-top: 8px; color: var(--link); }
  .workbench-desktop :is(.brief,.approval-card,.file-row,.followup-receipt) { border:1px solid var(--line);border-radius:var(--panel-radius);box-shadow:var(--card-shadow); }
  .workbench-desktop .brief { width: min(100%,620px); padding: 18px 20px; background:var(--surface); }
  .workbench-desktop .brief h2 { font-size:var(--font-section); line-height:var(--line-section); }
  .workbench-desktop .state-card-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
  .workbench-desktop .state-card-head .status-text { font-size:var(--font-caption);line-height:var(--line-caption); }
  .workbench-desktop .brief-section { grid-template-columns: 86px minmax(0,1fr); font-size:var(--font-control); line-height:var(--line-control); gap: 14px; padding-block: 9px; }
  .workbench-desktop .brief .actions { gap: 10px; margin-top: 18px; }
  .workbench-desktop .brief .actions button { min-height: 38px; font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; padding-inline: 14px; }
  .workbench-desktop .task-question { max-width: 610px; --question-space: 14px; }
  .workbench-desktop .question-title { font-size:var(--font-body); line-height:var(--line-body); }
  .workbench-desktop .question-detail { margin-top: 10px; font-size:var(--font-body); line-height:var(--line-body); }
  .workbench-desktop .question-choices { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 14px; }
  .workbench-desktop .question-choice { min-height: 36px; padding: 8px 12px; font-size:var(--font-control);line-height:var(--line-control); border: 1px solid var(--control-line); border-radius: var(--control-radius); background:var(--surface); }
  .workbench-desktop .question-receipt { padding-left: 13px; border-left: 2px solid var(--line); }
  .workbench-desktop .question-original { color: var(--muted); }
  .workbench-desktop .question-answer { margin-top: 13px; }
  .workbench-desktop .question-answer-head, .workbench-desktop .question-option-history { display: flex; gap: 10px; flex-wrap: wrap; margin-block: 7px; }
  .workbench-desktop .approval-card { width: min(100%,620px); padding: 20px; background:var(--surface); }
  .workbench-desktop .approval-tool { display: flex; gap: 10px; align-items: center; margin-top: 15px; font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop .approval-tool > svg { width: 35px; height: 35px; padding: 7px; background: var(--brand-selection); border-radius: 8px; }
  .workbench-desktop .approval-arguments { font-size:var(--font-control);line-height:var(--line-control); padding: 13px; margin-block: 12px; }
  .workbench-desktop .approval-arguments > div { display: flex; gap: 8px; }
  .workbench-desktop .approval-arguments dt { flex: none; }
  .workbench-desktop .approval-arguments dt::after { content: '：'; }
  .workbench-desktop .approval-arguments dd { margin: 0; min-width: 0; }
  .workbench-desktop .file-row { min-height: 52px; padding: 10px 12px; margin-top: 14px; font-size:var(--font-control);line-height:var(--line-control); background: var(--panel); }
  .workbench-desktop .file-row > svg { width: 33px; height: 37px; padding: 7px; background: var(--brand-selection); color: var(--link); border-radius: 7px; }
  .workbench-desktop .file-row small { font-size:var(--font-caption);line-height:var(--line-caption); }
  .workbench-desktop .followup-receipt { padding:12px 14px;background:var(--panel); }
  .workbench-desktop .followup-receipt strong { font-size:var(--font-body);line-height:var(--line-body);font-weight:550; }
  .workbench-desktop .followup-receipt > .workspace-icon { width:28px;height:28px;padding:5px;border-radius:7px;background:var(--surface);color:var(--muted); }
  .workbench-desktop .followup-option:has(input:checked) { background:var(--brand-soft);border-color:var(--brand-border); }
  .workbench-desktop .followup-option input { accent-color:var(--brand); }
  @media(hover:hover) {
    .workbench-desktop :is(.file-row,.followup-receipt,.question-choice):hover:not(:disabled),.workbench-desktop .composer #attach:hover { background:var(--hover); }
    .workbench-desktop .composer .send:hover:not(:disabled) { background:var(--primary-hover); }
  }
  .workbench-desktop .delivery-history h2 { font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop .inbox { padding:28px 32px 40px; scrollbar-gutter:stable; }
  .workbench-desktop .inbox .column { width:min(100%,800px);gap:0; }
  .workbench-desktop .inbox h2 { font-size:var(--font-title);line-height:var(--line-title);margin:0 0 24px;font-weight:650; }
  .workbench-desktop .inbox h2 span { font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop .inbox-row { min-height:100px;gap:6px 14px;padding:20px 0;border:0;border-radius:0;background:transparent; }
  .workbench-desktop .inbox-row[data-unread]:first-of-type { background:transparent;border-radius:0; }
  .workbench-desktop .inbox-row strong { font-size:var(--font-body);line-height:var(--line-body);font-weight:550; }
  .workbench-desktop .inbox-row time { font-size:var(--font-caption);line-height:var(--line-caption); }
  .product-feed-action { grid-column:3/-1;font-size:var(--font-control);line-height:var(--line-control);color:var(--muted);margin-top:7px; }
  .workbench-desktop .work-queue { padding-top: 15px; }
  .workbench-desktop .queue-current, .workbench-desktop .queue-items > li { display: flex; flex-wrap: wrap; align-items: start; gap: 10px; padding: 13px; }
  .workbench-desktop .queue-mark { display: none; }
  .workbench-desktop .queue-body h3, .workbench-desktop .work-queue h2 { font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop .queue-budget { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted); }
  .workbench-desktop .queue-actions .subtle { font-size:var(--font-caption);line-height:var(--line-caption); padding-inline: 7px; border: 0; }
  .workbench-desktop .queue-help { margin-top: 10px; }
  .workbench-desktop dialog.quicklook { height:calc(100% - var(--chat-top) - var(--preview-inset));padding:0;border:1px solid var(--line);border-radius:var(--panel-radius);background:var(--inspector-bg);box-shadow:var(--dialog-shadow);-webkit-backdrop-filter:blur(24px) saturate(1.3);backdrop-filter:blur(24px) saturate(1.3); }
  .workbench-desktop dialog.quicklook[open] { display:flex;flex-direction:column;overflow:hidden; }
  .workbench-desktop .file-preview-title { font-size:var(--font-body);line-height:var(--line-body); margin-inline: 16px; }
  .workbench-desktop .quicklook .workspace-inspector-bar { min-height:48px;padding:8px 12px;background:var(--toolbar); }
  .workbench-desktop .quicklook .workspace-inspector-bar p,.workbench-desktop .quicklook .subtle { font-size:var(--font-control);line-height:var(--line-control); }
  .workbench-desktop .quicklook .workspace-inspector-bar { flex:none;gap:10px; }
  .workbench-desktop .quicklook .workspace-inspector-bar > #close-quicklook { display:inline-grid;border:0;border-radius:var(--control-radius); }
  .workbench-desktop .inspector-tabs { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));flex:1;min-width:0;gap:0;padding:0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent; }
  .workbench-desktop .inspector-tabs button { min-width:0;min-height:36px;padding:5px 8px;border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--muted);font-size:var(--font-control);line-height:var(--line-control);font-weight:500; }
  .workbench-desktop .inspector-tabs button[aria-selected=true] { background:transparent;border-bottom-color:var(--brand);color:var(--brand-ink);box-shadow:none; }
  .workbench-desktop #inspector-toggle[aria-expanded=true] { background:var(--brand-soft);color:var(--brand-ink); }
  .workbench-desktop .inspector-panel { flex:1;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain; }
  .workbench-desktop .inspector-preview { display:flex;flex-direction:column; }
  .workbench-desktop .inspector-preview > .file-preview-title { flex:none; }
  .workbench-desktop .inspector-preview .preview-content { flex:1;min-height:0;overflow:auto;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;background:transparent; }
  .workbench-desktop .inspector-preview .preview-content pre { max-height:none;overflow:visible; }
  .workbench-desktop .inspector-preview .preview-content iframe { height:100%;min-height:280px; }
  .workbench-desktop .inspector-preview-actions { display:flex;justify-content:flex-end;flex:none;padding:12px 16px;border-top:1px solid var(--line);background:var(--toolbar); }
  .workbench-desktop .inspector-preview-actions button,.workbench-desktop .inspector-context button { display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:6px 10px;border:1px solid var(--control-line);border-radius:var(--control-radius);background:var(--surface);font-size:var(--font-control);line-height:var(--line-control);color:var(--ink); }
  .workbench-desktop .inspector-context { padding:18px 16px; }
  .workbench-desktop .inspector-context > h2 { font-size:var(--font-body);line-height:var(--line-body);font-weight:600;margin:0 0 16px; }
  .workbench-desktop .inspector-source { display:grid;grid-template-columns:20px minmax(0,1fr) auto;align-items:start;gap:8px 10px;padding:13px 0;border-bottom:1px solid var(--line); }
  .workbench-desktop .inspector-source > svg { margin-top:2px;color:var(--muted); }
  .workbench-desktop .inspector-source-copy { grid-column:2 / -1;min-width:0; }
  .workbench-desktop .inspector-source-copy strong { display:block;font-size:var(--font-control);font-weight:550;line-height:var(--line-control);overflow-wrap:anywhere; }
  .workbench-desktop .inspector-source-copy small { display:block;margin-top:4px;color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption);overflow-wrap:anywhere; }
  .workbench-desktop .inspector-source-tags { display:flex;flex-wrap:wrap;align-self:center;gap:5px;grid-column:1 / 3; }
  .workbench-desktop .inspector-source > button { grid-column:3; }
  .workbench-desktop .inspector-scope,.workbench-desktop .inspector-empty { margin:16px 0 0;color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption);overflow-wrap:anywhere; }
  .workbench-desktop .inspector-empty { margin:0;padding:18px 0; }
  .workbench-desktop .inspector-verification { margin-top:18px;padding:14px 0 0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent; }
  .workbench-desktop .inspector-verification h3 { margin:0 0 8px;font-size:var(--font-control);line-height:var(--line-control);font-weight:600;text-wrap:balance; }
  .workbench-desktop .inspector-verification p { color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption);white-space:pre-wrap;overflow-wrap:anywhere; }
  .workbench-desktop .inspector-routine { padding-bottom:18px;margin-bottom:18px;border-bottom:1px solid var(--line); }
  .workbench-desktop .inspector-routine-head { display:flex;align-items:start;flex-wrap:wrap;gap:8px;margin-bottom:14px; }
  .workbench-desktop .inspector-routine-status { display:inline-flex;align-items:center;gap:6px;min-height:0;padding:0;border:0;border-radius:0;background:transparent;color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption); }
  .workbench-desktop .inspector-routine-status::before { content:"";width:6px;height:6px;flex:none;border-radius:50%;background:currentColor; }
  .workbench-desktop .inspector-routine h3 { flex:1;min-width:0;margin:0;font-size:var(--font-body);line-height:var(--line-body);font-weight:600;overflow-wrap:anywhere; }
  .workbench-desktop .inspector-facts { margin:0 0 14px;font-size:var(--font-control);line-height:var(--line-control);font-variant-numeric:tabular-nums; }
  .workbench-desktop .inspector-facts > div { display:grid;grid-template-columns:68px minmax(0,1fr);align-items:baseline;gap:10px;padding:6px 0; }
  .workbench-desktop .inspector-facts dt { color:var(--muted); }
  .workbench-desktop .inspector-facts dd { margin:0;overflow-wrap:anywhere; }
  .workbench-desktop .inspector-next-run { display:grid;grid-template-columns:18px minmax(0,1fr);gap:4px 8px;margin:14px 0;padding:0;background:transparent;color:var(--ink); }
  .workbench-desktop .inspector-next-run > svg { grid-row:1 / 3;color:var(--muted); }
  .workbench-desktop .inspector-next-run small { font-size:var(--font-caption);line-height:var(--line-caption);color:var(--muted); }
  .workbench-desktop .inspector-next-run time { grid-column:2;font-size:var(--font-body);line-height:var(--line-body);font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere; }
  .workbench-desktop .inspector-paused { margin:14px 0;padding:0;color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption); }
  .workbench-desktop .inspector-actions { display:flex;flex-wrap:wrap;gap:8px; }
  @media(hover:hover) { .workbench-desktop .inspector-tabs button:hover:not([aria-selected=true]),.workbench-desktop .inspector-context button:hover,.workbench-desktop .inspector-preview-actions button:hover:not(:disabled) { background:var(--hover); } }
  .workbench-desktop .preview-content iframe { background:var(--surface); }
  .workbench-desktop #settings-popover h2 { font-size:var(--font-caption);line-height:var(--line-caption); }
  .workbench-desktop #settings-popover button { min-height: 36px; font-size:var(--font-control);line-height:var(--line-control); }
  .workbench-desktop #reference-dialog :is(label,input,button) { font-size:var(--font-body);line-height:var(--line-body); min-height: 36px; }
  .workbench-desktop .followup-choices h2 { font-size:var(--font-section);line-height:var(--line-section); }
  .workbench-desktop .followup-option label { font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop .followups-layout { grid-template-columns: minmax(360px,440px) minmax(0,1fr); gap: 0; }
  .workbench-desktop .followups-heading h2, .workbench-desktop .followups-inspector h2 { font-size:var(--font-title);line-height:var(--line-title); }
  .workbench-desktop .followups-heading button, .workbench-desktop .followups-tabs button, .workbench-desktop .followups-search input { font-size:var(--font-control);line-height:var(--line-control); }
  .workbench-desktop .followups-row { grid-template-columns: 23px minmax(0,1fr) auto 16px; gap: 6px 10px; padding-inline: 6px; }
  .workbench-desktop .followups-row strong { font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop .followups-row small, .workbench-desktop .followups-state { font-size:var(--font-caption);line-height:var(--line-caption); }
  .workbench-desktop .followups-inspector > p, .workbench-desktop .followups-facts li, .workbench-desktop .followups-inspector .actions button { font-size:var(--font-control);line-height:var(--line-control); }
  .workbench-desktop #followup-dialog { max-width: min(680px,calc(100vw - 32px)); font-size:var(--font-body);line-height:var(--line-body); padding: 23px; background:var(--surface); }
  .workbench-desktop #followup-dialog .dialog-bar h2 { font-size:var(--font-section);line-height:var(--line-section); }
  .workbench-desktop #followup-context { font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop #followup-dialog :is(label,input,select,textarea), .workbench-desktop #followup-executor { font-size:var(--font-body);line-height:var(--line-body); }
  .workbench-desktop .followup-badge { background:var(--panel); }
  .workbench-desktop #followup-saved { background:var(--panel); }
  .workbench-desktop #followup-dialog[data-mode=new] .followup-budget-summary { background:var(--brand-soft); }
  .workbench-desktop #followup-adjust { color:var(--brand-ink); }
  .workbench-desktop #followup-notice[data-tone=error] { background:var(--error-bg); }
  .workbench-desktop .report-title { font-size:var(--font-title);line-height:var(--line-title); }
  .workbench-desktop .report-section h2 { font-size:var(--font-section);line-height:var(--line-section); }
  .workbench-desktop .report-section p, .workbench-desktop .report-table { font-size:var(--font-body);line-height:var(--line-body); }
  .followups-mobile-back { display: none; }
  @media (min-width:1000px) {
    .workbench-desktop #app[data-docked] dialog.quicklook { padding:0;background:var(--inspector-bg); }
    .workbench-desktop #app[data-docked] .quicklook .workspace-inspector-bar { padding-inline:12px; }
    .workbench-desktop #app[data-docked] #close-quicklook { display:inline-grid; }
    .workbench-desktop #app[data-docked] .inspector-preview .preview-content { margin:0;border:0;border-radius:0;box-shadow:none;background:transparent;overflow:auto; }
    .workbench-desktop #app[data-docked] .thread-heading { font-size:var(--font-title);line-height:var(--line-title); }
    .workbench-desktop .stage.preview-open :is(.scroll,.composer-area) { margin-inline-end:calc(var(--preview-width) + var(--preview-inset) + 16px); }
  }
  @media(max-width:999px) {
    .workbench-desktop dialog.quicklook:modal { inset:12px;width:min(520px,calc(100vw - 24px));height:min(760px,calc(100dvh - 24px));max-height:calc(100dvh - 24px);margin:auto; }
    .workbench-desktop .quicklook .workspace-inspector-bar { min-height:58px; }
    .workbench-desktop .inspector-tabs button,.workbench-desktop .inspector-context button,.workbench-desktop .inspector-preview-actions button,.workbench-desktop #close-quicklook { min-height:44px; }
  }
  @media (max-width:900px) { .workbench-desktop .followups-layout { grid-template-columns: minmax(0,1fr); } }
  @media (max-width:680px) {
    .workbench-desktop .workspace-frame, .workbench-desktop .workspace-frame.sidebar-closed { height:100dvh;border:0;border-radius:0;grid-template-columns:minmax(0,1fr);--workspace-header-height:calc(56px + env(safe-area-inset-top)); }
    .workbench-desktop .product-context { top:0;bottom:0;padding:16px;width:min(300px,85vw); }
    .workbench-desktop #sidebar-close { width:44px;height:44px; }
    .product-context-search { min-height:44px; }
    .product-context-search input { font-size:var(--font-section);line-height:var(--line-section); }
    .product-context-search kbd { display:none; }
    .workbench-desktop .product-context .thread-button { min-height:44px; }
    .workbench-desktop .product-context #new { width:44px;height:44px; }
    .workbench-desktop .workspace-mobile-nav { gap:0; }
    .workbench-desktop .main { grid-template-rows: auto minmax(0,1fr) auto; }
    .workbench-desktop .toolbar { padding-inline:8px calc(8px + var(--desktop-controls-inset)); gap:4px; }
    .workbench-desktop .toolbar h1 { font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
    .workbench-desktop .toolbar-mark, .workbench-desktop #search { display: none; }
    .workbench-desktop .toolbar .workspace-icon-button { width: 44px; height: 44px; }
    .workbench-desktop .toolbar .kada-header-companion { min-width:44px; min-height:44px; }
    .workbench-desktop .toolbar :is(#toolbar-new,#settings) { display:none; }
    .workbench-desktop .assistant-select select { max-width: 112px; font-size:var(--font-control);line-height:var(--line-control); padding: 0 24px 0 10px; min-height: 36px; height: 36px; }
    .workbench-desktop .connect-gate { padding: 28px 20px 24px; border-radius: 16px; }
    .workbench-desktop .stage { --chat-gutter:16px;--chat-top:22px;--avatar-size:25px;--message-gap:9px;--message-font:var(--font-body); }
    .workbench-desktop .column { gap: 22px; }
    .workbench-desktop .composer textarea { min-height:44px;font-size:var(--font-section);line-height:var(--line-section); }
    .workbench-desktop .composer-model { display:none; }
    .workbench-desktop .composer { grid-template-columns:44px minmax(0,1fr) 44px;gap:4px;padding:6px; }
    .workbench-desktop .composer .send { width: 44px; height: 44px; background-clip: border-box; }
    .workbench-desktop .empty h2 { font-size:var(--font-title);line-height:var(--line-title); }
    .workbench-desktop .empty p { font-size:var(--font-control);line-height:var(--line-control); }
    .workbench-desktop .brief, .workbench-desktop .task-question { width: 100%; margin-inline-start: 0; }
    .workbench-desktop .brief-section { grid-template-columns: 66px minmax(0,1fr); gap: 8px; }
    .workbench-desktop .brief .actions button, .workbench-desktop .question-choice { min-height: 44px; }
    .workbench-desktop .file-row { flex-wrap: wrap; }
    .workbench-desktop .composer-area { padding-bottom: 15px; }
    .workbench-desktop .followups-layout { grid-template-columns: 1fr; min-height: 0; gap: 0; }
    .workbench-desktop .followups-view { padding: 0; }
    .workbench-desktop .followups-heading { justify-content: space-between; margin-bottom: 14px; }
    .workbench-desktop .followups-heading h2 { display: none; }
    .workbench-desktop .followups-heading button { min-height: 44px; font-size:var(--font-control);line-height:var(--line-control); padding-inline: 14px; }
    .workbench-desktop .followups-tabs { gap: 0; padding: 0; border:0; border-bottom:1px solid var(--line); border-radius:0; background:transparent; }
    .workbench-desktop .followups-tabs button { min-height: 44px; padding: 5px 4px; font-size:var(--font-caption);line-height:var(--line-caption); border:0; border-bottom:2px solid transparent; border-radius:0; }
    .workbench-desktop .followups-tabs button[aria-pressed=true] { color:var(--brand-ink); border-bottom-color:var(--brand); background:transparent; }
    .workbench-desktop .followups-search { margin: 14px 0 12px; padding: 8px 12px; min-height: 44px; border:1px solid var(--line); background:var(--surface); border-radius:var(--control-radius); }
    .workbench-desktop .followups-search input { font-size:var(--font-section); line-height:var(--line-section); }
    .workbench-desktop .followups-row { min-height: 80px; grid-template-columns: 22px minmax(0,1fr) auto; gap: 5px 9px; padding: 13px 7px; }
    .workbench-desktop .followups-row strong { font-size:var(--font-body); line-height:var(--line-body); }
    .workbench-desktop .followups-row small { font-size:var(--font-caption); line-height:var(--line-caption); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .workbench-desktop .followups-state { font-size:var(--font-caption);line-height:var(--line-caption); padding:0; }
    .workbench-desktop .followups-inspector { display: none; }
    .workbench-desktop .followups-view[data-detail] .followups-main { display: none; }
    .workbench-desktop .followups-view[data-detail] .followups-inspector { display: block; border: 0; padding: 0 0 16px; }
    .workbench-desktop .followups-mobile-back { display: inline-flex; align-items: center; min-height: 44px; padding: 0; color: var(--link); font-size:var(--font-control);line-height:var(--line-control); margin-bottom: 13px; }
    .workbench-desktop .followups-inspector h2 { font-size:var(--font-title); line-height:var(--line-title); margin:0; }
    .workbench-desktop .followups-inspector > p { font-size:var(--font-body); line-height:var(--line-body); }
    .workbench-desktop .followups-facts li { font-size:var(--font-control); line-height:var(--line-control); gap: 11px; }
    .workbench-desktop .followups-inspector .actions { margin-block: 20px; gap: 9px; }
    .workbench-desktop .followups-inspector .actions button { min-height: 44px; font-size:var(--font-body);line-height:var(--line-body); }
    .workbench-desktop .followups-highlight { padding: 0 0 16px; gap: 9px; }
    .workbench-desktop .followups-highlight time { font-size:var(--font-section); line-height:var(--line-section); }
    .workbench-desktop .followups-highlight small { font-size:var(--font-caption);line-height:var(--line-caption); }
    .workbench-desktop .followups-recent h3 { font-size:var(--font-section);line-height:var(--line-section); }
    .workbench-desktop .followups-run { font-size:var(--font-control); line-height:var(--line-control); flex-wrap: wrap; gap: 9px; }
    .workbench-desktop .followups-empty { padding: 24px 0; font-size:var(--font-body); line-height:var(--line-body); }
    .workbench-desktop .toolbar-start #back, .workbench-desktop .toolbar-start #forward { display: none; }
    .workbench-desktop .toolbar #toggle { display: inline-grid; }
    .workbench-desktop .stage:has(.empty) .scroll { padding-bottom: 25px; }
    .workbench-desktop .message.user p { max-width: 92%; }
    .workbench-desktop .composer-model { font-size:var(--font-caption);line-height:var(--line-caption); }
    .workbench-desktop .composer #attach { width:44px;height:44px;min-height:44px; }
    .workbench-desktop .brief { padding: 17px 16px; }
    .workbench-desktop .brief-section { grid-template-columns: minmax(0,1fr); gap: 5px; font-size:var(--font-body);line-height:var(--line-body); }
    .workbench-desktop .brief-section h3 { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted); font-weight: 500; }
    .workbench-desktop dialog.quicklook:modal { inset: 10px; width: calc(100vw - 20px); max-width: none; height: calc(100dvh - 20px); max-height: none; margin: 0; }
    .workbench-desktop .quicklook:modal[open] { display: flex; flex-direction: column; }
    .workbench-desktop .quicklook:modal .preview-content { flex: 1; min-height: 0; overflow: auto; }
    .workbench-desktop .quicklook:modal .preview-content iframe { height: 100%; min-height: 260px; }
    .workbench-desktop .quicklook .workspace-inspector-bar { flex: none; min-height: 54px; }
    .workbench-desktop #close-quicklook { min-width: 44px; min-height: 44px; }
    .workbench-desktop #followup-dialog :is(input,select,textarea), .workbench-desktop #reference-dialog input { font-size:var(--font-section);line-height:var(--line-section); }
    .workbench-desktop .inbox { padding:20px; }
    .workbench-desktop .inbox h2 { font-size:var(--font-title);line-height:var(--line-title);margin-bottom:18px; }
    .workbench-desktop .inbox-row strong { font-size:var(--font-body);line-height:var(--line-body); }
    .workbench-desktop .inbox-row { gap:7px 9px;padding:18px 0; }
  }
`;
