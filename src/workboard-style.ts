import { lightWorkspaceStyle } from './light-workspace-style.js';
import { productThemeStyle, productRailStyle } from './product-ui-style.js';

export const workboardStyle = String.raw`
  ${lightWorkspaceStyle}
  ${productThemeStyle}
  ${productRailStyle}
  .board-window { --board-inset: var(--page-gutter, 100px); --board-content-width: calc(var(--page-frame, 1040px) - var(--board-inset) * 2); --board-detail-width: 340px; --board-row-title-size: 17px; --board-row-title-line: 28px; --board-row-description-size: 14px; --board-row-description-line: 24px; }
  .light-workspace .board-window .workspace-sidebar { background: var(--sidebar, var(--surface, Canvas)); backdrop-filter: blur(18px) saturate(1.3); }
  .board-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--surface, Canvas); color: var(--ink, CanvasText); font-size:var(--font-body);line-height:var(--line-body); }
  .board-main [hidden], #menu-add-item[hidden] { display: none !important; }
  #toolbar, .actions, .board-actions { display: flex; align-items: center; gap: 9px; }
  .board-identity { min-width: 0; }
  #project { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted, GrayText); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #toolbar { justify-content: end; flex-wrap: wrap; padding: 4px 0 0; min-height: 0; background: transparent; border: 0; -webkit-backdrop-filter: none; backdrop-filter: none; }
  @media (min-width: 681px) {
    .board-toolbar { -webkit-app-region: drag; }
    .board-toolbar button { -webkit-app-region: no-drag; }
  }
  .board-view { display: inline-flex; gap: 3px; padding: 3px; border: 1px solid var(--line, GrayText); border-radius: var(--control-radius, 8px); background: var(--panel, Canvas); }
  #toolbar[data-empty=true] .board-view { padding:0; border:0; background:transparent; }
  .board-view button { min-height: 28px; padding: 3px 13px; border: 1px solid transparent; border-radius: 5px; background: transparent; color: var(--muted, GrayText); font-size:var(--font-control);line-height:var(--line-control); }
  .board-view button[aria-pressed=true] { background: var(--surface, Canvas); border-color: var(--line, GrayText); color: var(--ink, CanvasText); font-weight: 600; box-shadow: 0 1px 3px color-mix(in srgb, var(--ink, CanvasText) 10%, transparent); }
  #add-item { display: inline-flex; align-items: center; gap: 6px; min-height: var(--settings-control-height); padding: 6px 13px; font-size:var(--font-control);line-height:var(--line-control); font-weight: 600; }
  #add-item, #prepare-item { background: var(--primary, CanvasText); color: var(--primary-fg, Canvas); border: 1px solid var(--primary, CanvasText); border-radius: var(--control-radius, 8px); }
  #group-options:not(:empty) { margin-top: 5px; padding-top: 5px; border-top: 1px solid var(--line, GrayText); }
  #board-menu { --popover-top: 60px; }
  .action { white-space: nowrap; }
  button.quiet { border-color: transparent; background: transparent; }
  .board-heading { display: flex; flex:none; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 24px; box-sizing: border-box; width: min(100%, var(--page-frame, 1040px)); margin: 0 auto var(--page-header-gap, 42px); padding: var(--page-top, 48px) var(--board-inset) 0; }
  .board-heading h1 { margin: 0; color: var(--ink, CanvasText); font-size:var(--page-title-size, 36px);line-height:var(--page-title-line, 44px);font-weight:600;letter-spacing:0;overflow-wrap:anywhere; }
  .board-heading p { color: var(--muted, GrayText); font-size:var(--page-subtitle-size, 15px); line-height:var(--page-subtitle-line, 24px); margin: 10px 0 0; text-wrap: pretty; }
  .board-tools { display: flex; flex:none; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--settings-space-3); box-sizing: border-box; width: min(100%, var(--page-frame, 1040px)); margin: 0 auto 24px; padding-inline: var(--board-inset); }
  .board-search { display: flex; align-items: center; gap: 8px; height:40px; min-height:40px; border: 1px solid transparent; border-radius: var(--control-radius, 8px); background: var(--panel, Canvas); padding: 6px 12px; width: 260px; max-width: 100%; box-shadow: none; }
  .board-search .workspace-icon { width: 15px; height: 15px; color: var(--muted, GrayText); }
  .board-search input { min-width: 0; width: 100%; border: 0; background: transparent; color: var(--ink, CanvasText); font-size:var(--font-control); line-height:var(--line-control); padding: 0; }
  .board-search input::placeholder { color: var(--muted, GrayText); opacity: 1; }
  .board-search:focus-within { outline: 2px solid var(--focus, Highlight); outline-offset: 2px; }
  .board-search input:focus-visible { outline: none; }
  #app .board-main .board-search input { min-height:0;padding:0;border:0;border-radius:0;background:transparent; }
  .board-filters { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 3px; padding: 3px; border: 0; border-radius: 9px; background: var(--panel, Canvas); }
  .board-filters button { display: inline-flex; align-items: center; gap: 5px; min-height: 34px; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--muted, GrayText); padding: 3px 12px; font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; white-space: nowrap; }
  .board-filters button[aria-pressed=true] { color: var(--ink, CanvasText); background: var(--surface, Canvas); font-weight: 600; box-shadow: none; }
  .board-filters small { font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 400; font-variant-numeric: tabular-nums; color: var(--muted, GrayText); }
  #status, #calendar-status { width: min(calc(100% - var(--board-inset) * 2), var(--board-content-width)); margin: 10px auto; font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted, GrayText); overflow-wrap: anywhere; }
  #status:empty, #calendar-status:empty { display: none; }
  #status.error, .dialog-error { color: var(--error, CanvasText); }
  .save-recovery { align-self: center; margin: 8px var(--board-inset); }
  .board-stage { display: grid; grid-template-columns: minmax(0,1fr); grid-template-rows:minmax(0,1fr); flex: 1; min-width: 0; min-height: 0; gap: 0; }
  #board { min-width: 0; min-height:0; overflow: auto; padding: 0 var(--board-inset) var(--page-bottom, 64px); }
  #board.empty-board { display:block; }
  #board > * { width: min(100%, var(--board-content-width)); margin-inline: auto; }
  .board-list-head { display: grid; grid-template-columns: minmax(0,1fr) 104px 114px; gap: var(--page-row-gap, 20px); padding: 0 0 16px calc(var(--page-row-icon, 40px) + var(--page-row-gap, 20px)); font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted, GrayText); }
  .column { padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
  .column + .column { margin-top: 32px; }
  .column h2 { display: flex; align-items: center; min-width: 0; margin: 0 0 14px; padding: 0; border: 0; font-size:var(--font-control);line-height:var(--line-control); font-weight: 550; color: var(--muted, GrayText); overflow-wrap: anywhere; }
  .column.over { background: var(--brand-soft, var(--tint, Canvas)); border-radius: var(--control-radius, 8px); outline: 1px solid var(--brand-border, var(--control-line, GrayText)); }
  .count { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted, GrayText); margin-left: 8px; font-weight: 400; font-variant-numeric: tabular-nums; }
  .cards { display: grid; gap: 14px; list-style: none; margin: 0; padding: 0; }
  .column .cards:empty { min-height: 8px; }
  button.card, .day article.card { display: grid; grid-template-columns: var(--page-row-icon, 40px) minmax(0,1fr) 104px 114px; align-items: center; width: 100%; min-height: 72px; gap: var(--page-row-gap, 20px); border: 1px solid transparent; border-radius: 0; padding: 8px 0; background: transparent; color: var(--ink, CanvasText); text-align: start; }
  @media (hover: hover) {
    button.card:hover:not([aria-current=true]) { background: var(--hover, var(--panel, Canvas)); }
    .board-view button:hover:not([aria-pressed=true]), .board-filters button:hover:not([aria-pressed=true]) { background: var(--hover, var(--panel, Canvas)); }
    #add-item:hover:not(:disabled), #prepare-item:hover:not(:disabled) { background: var(--primary-hover, var(--primary, CanvasText)); border-color: var(--primary-hover, var(--primary, CanvasText)); }
  }
  button.card[aria-current=true] { background: var(--brand-soft, var(--selected, Canvas)); border-color: var(--brand-border, var(--control-line, GrayText)); border-radius: var(--control-radius, 8px); }
  .card-copy { display: grid; min-width: 0; gap: 6px; }
  .card-title { font-size:var(--board-row-title-size); font-weight: 500; line-height:var(--board-row-title-line); overflow-wrap: anywhere; }
  .card-summary { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size:var(--board-row-description-size);line-height:var(--board-row-description-line); color: var(--muted, GrayText); overflow: hidden; text-overflow: ellipsis; white-space: normal; overflow-wrap:anywhere; }
  .card-assignee { font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted, GrayText); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .card .meta { display: grid; min-width: 0; gap: 4px; color: var(--muted, GrayText); font-size:var(--font-caption);line-height:var(--line-caption); text-align: start; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .card-priority { display: inline-flex; justify-self: start; align-items: center; padding: 1px 6px; border-radius: 5px; background: var(--panel, Canvas); color: var(--muted, GrayText); font-size:var(--font-caption); line-height:var(--line-caption); }
  .card:is([data-priority=high],[data-priority=urgent]) .card-priority { background: var(--amber-bg, var(--panel, Canvas)); color: var(--amber-ink, var(--ink, CanvasText)); }
  .card > svg { width: 24px; height: 24px; justify-self:center; align-self:start; margin-top:9px; stroke-width:1.65; color: var(--muted, GrayText); }
  .card > .card-chevron { display: none; }
  [data-status=done] .card-title { color: var(--muted, GrayText); }
  .meta, .empty { color: var(--muted, GrayText); font-size:var(--font-caption);line-height:var(--line-caption); font-variant-numeric: tabular-nums; }
  #board > .board-empty { display:grid; grid-template-columns:var(--page-row-icon, 40px) minmax(0,1fr) auto; align-items:start; column-gap:var(--page-row-gap, 20px); min-height:0; padding:8px 0; border:0; border-radius:0; background:transparent; box-shadow:none; text-align:start; overflow-wrap:anywhere; }
  .board-empty-symbol { display:grid; place-items:center; width:var(--page-row-icon, 40px); height:44px; margin-top:1px; color:var(--muted, GrayText); background:transparent; border:0; border-radius:0; }
  .board-empty-symbol .workspace-icon { width:24px; height:24px; stroke-width:1.65; }
  .board-empty-copy { min-width:0; }
  .board-empty-copy h2 { margin:0; color:var(--ink, CanvasText); font-size:var(--board-row-title-size); line-height:var(--board-row-title-line); font-weight:500; }
  .board-empty-copy p { margin:6px 0 0; color:var(--muted, GrayText); font-size:var(--board-row-description-size); line-height:var(--board-row-description-line); text-wrap:pretty; }
  #board .board-empty .board-empty-action { display:inline-flex; align-items:center; justify-content:center; gap:6px; margin:0; min-height:36px; padding:6px 8px; border-color:transparent; background:transparent; color:var(--muted, GrayText); font-size:var(--font-control);line-height:var(--line-control); font-weight:500; }
  .board-empty-action .workspace-icon { width:16px; height:16px; }
  .board-group-list { display: none; }
  #deadline-controls { width: min(calc(100% - var(--board-inset) * 2), var(--board-content-width)); margin: 0 auto 24px; padding: 0; gap: 6px; border: 0; border-radius: 0; background: transparent; }
  #deadline-controls h2 { font-size:var(--font-section);line-height:var(--line-section); font-weight: 600; margin: 0 auto 0 0; font-variant-numeric: tabular-nums; }
  #deadline-controls button { min-height: var(--settings-control-height); min-width: var(--settings-control-height); padding: 5px 9px; font-size:var(--font-control);line-height:var(--line-control); border: 1px solid var(--control-line, GrayText); border-radius: var(--control-radius, 8px); background: var(--surface, Canvas); }
  .day { margin-top: 32px; border: 0; border-radius: 0; }
  .day:first-child { margin-top: 0; }
  .day h2 { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px; margin: 0 0 14px; padding: 0; border: 0; background: transparent; font-size:var(--font-control);line-height:var(--line-control); font-weight: 550; font-variant-numeric: tabular-nums; }
  .day h2 time { font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 400; color: var(--muted, GrayText); font-variant-numeric: tabular-nums; }
  .day article.card { grid-template-columns: var(--page-row-icon, 40px) minmax(0,1fr) 114px; }
  .day .cards > li:last-child > .card { border-bottom-color: transparent; }
  .day button.card[aria-current=true] { border-color: var(--brand-border, var(--control-line, GrayText)); }
  dialog { padding: 23px; width: min(600px, calc(100vw - 28px)); overflow: auto; background: var(--surface, Canvas); color: var(--ink, CanvasText); border: 1px solid var(--line, GrayText); border-radius: var(--panel-radius, 12px); box-shadow: var(--dialog-shadow, none); }
  .board-window:has(#editor:modal)::after { content: none; }
  #editor::backdrop { background: var(--window-veil, transparent); }
  #editor[open] { display: flex; flex-direction: column; max-height: calc(100dvh - 40px); overflow: hidden; }
  #editor-content { min-height: 0; overflow: auto; margin-inline: -4px; padding-inline: 4px; }
  #editor-content[inert] { opacity: .7; }
  .dialog-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
  .dialog-head h2 { font-size:var(--font-section);line-height:var(--line-section); margin: 0; }
  #item-detail { padding: 0; max-height: calc(100dvh - 28px); background: var(--inspector-bg, var(--surface, Canvas)); border-color: var(--line, GrayText); border-radius: var(--panel-radius, 12px); -webkit-backdrop-filter: blur(24px) saturate(1.3); backdrop-filter: blur(24px) saturate(1.3); }
  #item-detail[open] { display: flex; flex-direction: column; overflow: hidden; }
  #item-detail .workspace-inspector-bar { flex: none; padding: 10px 20px; background: var(--toolbar, var(--surface, Canvas)); border-bottom: 1px solid var(--line, GrayText); }
  #item-detail .workspace-inspector-bar h2 { color: var(--muted, GrayText); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; }
  #item-detail .kada-brand-mark { display: none; }
  .detail-content { overflow: auto; min-height: 0; padding: 18px 20px; font-size:var(--font-control); line-height:var(--line-control); }
  #detail-title { margin: 0 0 12px; font-size:var(--font-section); font-weight: 600; line-height:var(--line-section); overflow-wrap: anywhere; }
  #detail-objective { margin: 0; color: var(--muted, GrayText); line-height:var(--line-body); white-space: pre-wrap; overflow-wrap: anywhere; }
  #detail-facts { margin: 20px 0 0; border-top: 1px solid var(--line, GrayText); font-variant-numeric: tabular-nums; }
  #detail-facts:empty { display: none; }
  .detail-fact { display: grid; grid-template-columns: 60px minmax(0,1fr); gap: 12px; border-bottom: 1px solid var(--line, GrayText); }
  .detail-fact dt { padding-block: 10px; color: var(--muted, GrayText); }
  .detail-fact dd { margin: 0; padding: 10px 0 10px 12px; border-left: 1px solid var(--line, GrayText); overflow-wrap: anywhere; }
  #item-detail > .actions { margin: 0; padding: 16px 20px; border-top: 1px solid var(--line, GrayText); background: var(--surface, Canvas); flex: none; flex-wrap: wrap; }
  #item-detail .actions button { font-size:var(--font-control);line-height:var(--line-control); min-height: var(--settings-control-height); }
  #prepare-item { flex: 1 1 100%; }
  .detail-status-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 16px; }
  .detail-status-actions button { flex: 1; min-height: var(--settings-control-height); padding: 5px 9px; border: 1px solid var(--control-line, GrayText); border-radius: var(--control-radius, 8px); background: var(--surface, Canvas); color: var(--ink, CanvasText); font-size:var(--font-caption);line-height:var(--line-caption); white-space: nowrap; }
  @media (hover: hover) { .detail-status-actions button:hover:not(:disabled) { background: var(--hover, var(--panel, Canvas)); } }
  #detail-run-note { padding: 12px; margin-top: 16px; border: 1px solid var(--line, GrayText); border-radius: var(--control-radius, 8px); background: var(--panel, Canvas); color: var(--muted, GrayText); font-size:var(--font-caption); line-height:var(--line-caption); }
  #detail-run-note:empty { display: none; }
  #run-retry { margin-top: 12px; }
  form { display: grid; gap: 13px; margin: 0; }
  label { display: grid; gap: 6px; font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; }
  input, select, textarea { width: 100%; min-width: 0; }
  textarea { min-height: 110px; resize: vertical; }
  .item-form .item-title input { font-size:var(--font-section);line-height:var(--line-section); }
  .item-form .item-property { grid-template-columns: 110px minmax(0,1fr); align-items: center; }
  .priority-field { min-width: 0; padding: 0; border: 0; margin: 0; }
  .priority-field legend { padding: 0; font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 500; margin-bottom: 6px; }
  .priority-segments { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 3px; padding: 3px; border: 1px solid var(--line, GrayText); background: var(--panel, Canvas); border-radius: var(--control-radius, 8px); }
  .priority-segments label { position: relative; display: grid; place-items: center; min-height: var(--settings-control-height); border: 1px solid transparent; border-radius: 5px; font-size:var(--font-control);line-height:var(--line-control); cursor: pointer; }
  .priority-segments input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .priority-segments label:has(:checked) { background: var(--surface, Canvas); color: var(--ink, CanvasText); border-color: var(--line, GrayText); box-shadow: 0 1px 3px color-mix(in srgb, var(--ink, CanvasText) 10%, transparent); }
  .priority-segments label:has(:focus-visible) { outline: 2px solid var(--focus, Highlight); outline-offset: -2px; }
  .priority-segments input:focus-visible { outline: none; }
  .item-property .workspace-zone-status { grid-column: 2; }
  form > .actions { justify-content: end; margin-top: 7px; flex-wrap: wrap; }
  .edit-block { border-top: 1px solid var(--line, GrayText); margin-top: 22px; padding-top: 10px; }
  .edit-block summary { min-height: 34px; font-size:var(--font-control);line-height:var(--line-control); cursor: pointer; }
  .edit-block form { margin-top: 12px; }
  .group-position { display: grid; grid-template-columns: 90px 1fr; align-items: center; font-size:var(--font-caption);line-height:var(--line-caption); gap: 10px; }
  .group-order { min-width: 0; }
  .group-order summary { padding: 8px 12px; cursor: pointer; }
  .sharing h3 { font-size:var(--font-section);line-height:var(--line-section); overflow-wrap: anywhere; margin: 0 0 20px; }
  .sharing-heading { display: grid; grid-template-columns: 34px 1fr; gap: 0 10px; margin-bottom: 16px; }
  .sharing-heading .workspace-icon { grid-row: span 2; width: 30px; height: 30px; }
  .sharing-heading h4 { margin: 0; font-size:var(--font-body);line-height:var(--line-body); }
  .sharing-heading p { margin: 2px 0 0; font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted, GrayText); }
  .sharing-fields, .sharing-new, .sharing-roles { padding: 0; border: 0; margin: 0; min-width: 0; }
  .sharing-new { display: grid; gap: 11px; }
  .sharing label.permission { display: flex; gap: 9px; align-items: center; font-weight: 400; min-height: 34px; }
  .sharing input:is([type=checkbox],[type=radio]) { width: auto; margin: 0; }
  .sharing-accounts { margin: 12px 0; padding: 0; list-style: none; }
  .sharing-accounts li { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--line, GrayText); padding: 10px 0; }
  .sharing-identity { display: flex; align-items: center; gap: 9px; min-width: 0; }
  .sharing-avatar { display: grid; place-items: center; width: 30px; height: 30px; background: var(--brand-soft, var(--tint, Canvas)); color: var(--brand-ink, var(--link, LinkText)); border-radius: var(--control-radius, 8px); }
  .sharing-roles { display: flex; gap: 9px; flex-wrap: wrap; }
  .sharing-roles label { display: flex; gap: 5px; align-items: center; min-height: 34px; }
  .sharing-roles label:has(:checked) { color: var(--link, LinkText); }
  .sharing-tools { justify-content: end; flex-wrap: wrap; }
  .dialog-error { font-size:var(--font-caption);line-height:var(--line-caption); margin: 8px 0 0; }
  .dialog-error:empty { display: none; }
  #editor .save-recovery { margin: 12px 0 0; }
  #toggle .board-menu-icon { display: none; }
  @media (min-width: 1000px) {
    .board-stage.has-detail { grid-template-columns: minmax(0,1fr) var(--board-detail-width); }
    .board-stage.has-detail #board { padding-inline:var(--page-row-gap, 20px); }
    #item-detail:not(:modal) { position: static; align-self: stretch; width: 100%; max-height: 100%; margin: 0; border: 0; border-left: 1px solid var(--line, GrayText); border-radius: 0; box-shadow: none; }
  }
  @media (max-width: 900px) {
    .light-workspace .workspace-frame { grid-template-columns: minmax(0,1fr); }
    .light-workspace .workspace-sidebar { position: absolute; z-index: 4; inset: var(--workspace-header-height) auto 0 0; width: 214px; box-shadow: var(--dialog-shadow, none); }
    .board-window { --board-inset: var(--page-gutter, 32px); }
    .board-heading { gap: 20px; }
    .board-search { flex: 1 1 220px; }
    .board-filters { gap: 6px; }
    .board-list-head { grid-template-columns: minmax(0,1fr) 90px; }
    .board-list-head span:nth-child(2), .card-assignee { display: none; }
    button.card { grid-template-columns: var(--page-row-icon, 40px) minmax(0,1fr) 90px; }
    .day article.card { grid-template-columns: var(--page-row-icon, 40px) minmax(0,1fr) 90px; }
    #item-detail { width: min(460px, calc(100vw - 24px)); max-height: calc(100dvh - 28px); }
    #editor :is(input,textarea,select), .board-search input { font-size:var(--font-section);line-height:var(--line-section); }
    #item-detail .actions button, .sharing-tools button { min-height: 44px; }
  }
  @media (min-width: 681px) {
    .board-main button.action,#editor :is(button,input,select) { min-height:var(--settings-control-height); }
    .light-workspace .board-window, .light-workspace .board-window.sidebar-closed { grid-template-columns:var(--rail-width) minmax(0,1fr); }
    .light-workspace .board-window #sidebar, .light-workspace .board-window #toggle { display: none; }
  }
  @media (max-width: 680px) {
    .board-window { --board-inset: var(--page-gutter, 20px); --board-row-title-size:16px; --board-row-title-line:25px; }
    .light-workspace .workspace-sidebar { inset-block-end: calc(61px + env(safe-area-inset-bottom)); }
    .board-identity { flex: 1 1 100%; }
    .board-heading h1 { font-size:var(--page-title-size, 28px);line-height:var(--page-title-line, 36px); }
    .board-view { gap: 2px; }
    .board-view button { min-height: 44px; padding-inline: 10px; font-size:var(--font-control);line-height:var(--line-control); }
    #toolbar { min-width: 0; width:100%; justify-content:space-between; gap:8px; padding-top:0; }
    .board-actions { gap: 4px; }
    #add-item { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 6px 12px; }
    .board-heading { gap:16px; padding-top:var(--page-top, 26px); margin-bottom:var(--page-header-gap, 32px); }
    .board-tools { margin-bottom: 20px; gap: 10px; }
    .board-search { width: 100%; border: 1px solid transparent; background: var(--panel, Canvas); border-radius: var(--control-radius, 8px); min-height: 44px; padding-inline: 12px; }
    .board-search input { font-size:var(--font-section); line-height:var(--line-section); }
    .board-search input::placeholder { color: var(--muted, GrayText); opacity: 1; }
    .board-filters { width: 100%; justify-content: space-between; gap: 3px; }
    .board-filters button { flex: 1; justify-content: center; min-height: 44px; font-size:var(--font-control);line-height:var(--line-control); padding-inline: 6px; }
    .board-filters small { font-size:var(--font-caption);line-height:var(--line-caption); }
    .board-list-head { display: none; }
    .column h2 { margin: 0 0 14px; font-size:var(--font-control);line-height:var(--line-control); }
    .column + .column, .day + .day { margin-top: 28px; }
    .day h2 { padding: 0; font-size:var(--font-control);line-height:var(--line-control); }
    button.card, .day article.card { grid-template-columns: var(--page-row-icon, 28px) minmax(0,1fr); grid-template-rows: auto auto; gap: 4px var(--page-row-gap, 10px); padding: 8px 0; min-height: 84px; }
    .card > svg:first-child { grid-column: 1; grid-row: 1 / span 2; align-self: start; width: 24px; height: 24px; margin-top: 9px; }
    .card-copy { grid-column: 2; grid-row: 1; gap: 6px; }
    .card-assignee { display: block; grid-column: 2; grid-row: 2; max-width: 50%; font-size:var(--font-caption); line-height:var(--line-caption); color: var(--muted, GrayText); }
    .card .meta { grid-column: 2; grid-row: 2; display: flex; justify-content: end; flex-wrap: wrap; gap: 3px 7px; padding-left: 50%; text-align: end; font-size:var(--font-caption); line-height:var(--line-caption); overflow-wrap: anywhere; }
    .day article.card .meta { justify-content: start; padding-left: 0; text-align: start; }
    #board > .board-empty { grid-template-columns:var(--page-row-icon, 28px) minmax(0,1fr); column-gap:var(--page-row-gap, 10px); }
    .board-empty-symbol { width:var(--page-row-icon, 28px); }
    #board .board-empty .board-empty-action { grid-column:2; justify-self:start; min-height:44px; margin-top:10px; }
    #deadline-controls { margin: 0 auto 24px; padding: 0; gap: 4px; }
    #deadline-controls h2 { font-size:var(--font-section);line-height:var(--line-section); }
    #deadline-controls button { min-height: 44px; min-width: 44px; }
    #board { overscroll-behavior-y: contain; }
    #item-detail { width: calc(100vw - 16px); max-height: calc(100dvh - 16px); border-radius: 16px; }
    #item-detail .workspace-inspector-bar { padding: 10px 14px 4px; min-height: 54px; }
    #item-detail .workspace-inspector-bar h2 { font-size:var(--font-control);line-height:var(--line-control); }
    #item-detail .workspace-icon-button { width: 44px; height: 44px; }
    .detail-content { padding: 14px 20px 20px; font-size:var(--font-body);line-height:var(--line-body); }
    #detail-title { font-size:var(--font-section);line-height:var(--line-section); margin-bottom: 12px; }
    #detail-objective { font-size:var(--font-body);line-height:var(--line-body); }
    #detail-facts { margin-top: 21px; }
    .detail-fact { grid-template-columns: 68px minmax(0,1fr); font-size:var(--font-control);line-height:var(--line-control); }
    .detail-status-actions button { min-height: 44px; font-size:var(--font-control);line-height:var(--line-control); }
    #detail-run-note { font-size:var(--font-control); line-height:var(--line-control); margin-top: 17px; }
    #item-detail > .actions { padding: 13px 20px max(16px,env(safe-area-inset-bottom)); border-top: 1px solid var(--line, GrayText); }
    #item-detail .actions button { min-height: 44px; font-size:var(--font-body);line-height:var(--line-body); }
    #editor { width: calc(100vw - 16px); max-height: calc(100dvh - 16px); padding: 20px 18px; border-radius: 16px; }
    #editor .dialog-head { margin-bottom: 16px; }
    .item-form .item-property { grid-template-columns: minmax(0,1fr); gap: 6px; }
    .item-property .workspace-zone-status { grid-column: 1; }
    #editor label { font-size:var(--font-control);line-height:var(--line-control); }
    #editor :is(input,select,textarea) { min-height: 44px; }
    .priority-segments label { min-height: 44px; }
    #editor .item-title input { font-size:var(--font-section);line-height:var(--line-section); }
    #editor form > .actions { position: sticky; bottom: 0; z-index: 1; background: var(--surface, Canvas); padding: 12px 0 0; margin-top: 6px; }
    #editor form > .actions > button { min-height: 46px; width: 100%; font-size:var(--font-body);line-height:var(--line-body); }
    .board-main button, #editor button, #board-menu button, .sharing-roles label, .sharing label.permission { min-height: 44px; }
  }
`;
