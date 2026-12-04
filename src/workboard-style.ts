import { lightWorkspaceStyle } from './light-workspace-style.js';

export const workboardStyle = String.raw`
  ${lightWorkspaceStyle}
  .board-window { --board-inset: 30px; --board-detail-width: 312px; }
  .board-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
  .board-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 22px; }
  .board-identity, #toolbar, .actions, .board-actions { display: flex; align-items: center; gap: 9px; }
  .board-identity { min-width: 0; }
  .board-identity h1 { margin: 0; font-size: 15px; font-weight: 550; white-space: nowrap; }
  .board-identity > svg { width: 15px; height: 15px; margin-left: 7px; color: var(--muted); }
  #project { font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #toolbar { justify-content: end; }
  .board-view { display: inline-flex; gap: 3px; }
  .board-view button { min-height: 32px; padding: 5px 13px; border: 0; background: transparent; font-size: 12px; }
  .board-view button[aria-pressed=true] { background: var(--panel); font-weight: 550; }
  #add-item { display: inline-flex; align-items: center; gap: 6px; min-height: 35px; padding: 6px 13px; font-size: 12px; background: var(--primary); color: white; border-color: var(--primary); }
  #group-options:not(:empty) { margin-top: 5px; padding-top: 5px; border-top: 1px solid var(--line); }
  #board-menu { --popover-top: 60px; }
  .action { white-space: nowrap; }
  button.quiet { border-color: transparent; background: transparent; }
  .board-heading { display: flex; align-items: start; justify-content: space-between; gap: 20px; padding: 28px var(--board-inset) 21px; }
  .board-heading h2 { font-size: 22px; font-weight: 650; letter-spacing: -.025em; margin: 0 0 7px; }
  .board-heading p { color: var(--muted); font-size: 12px; margin: 0; }
  .board-search { display: flex; align-items: center; gap: 7px; border: 1px solid var(--line); border-radius: var(--control-radius); padding: 6px 10px; max-width: 210px; }
  .board-search .workspace-icon { width: 15px; height: 15px; color: var(--muted); }
  .board-search input { min-width: 0; width: 100%; border: 0; background: transparent; font-size: 12px; padding: 0; }
  .board-filters { display: flex; align-items: center; gap: 20px; padding: 0 var(--board-inset) 15px; }
  .board-filters button { border: 0; border-radius: 0; background: transparent; color: var(--muted); padding: 4px 0 8px; font-size: 12px; border-bottom: 2px solid transparent; }
  .board-filters button[aria-pressed=true] { color: var(--ink); font-weight: 550; border-bottom-color: var(--primary); }
  .board-filters small { margin-left: 5px; font-size: 11px; font-weight: 400; }
  #status, #calendar-status { margin: 10px var(--board-inset); font-size: 12px; color: var(--muted); overflow-wrap: anywhere; }
  #status:empty, #calendar-status:empty { display: none; }
  #status.error, .dialog-error { color: var(--error); }
  .save-recovery { align-self: start; margin: 8px var(--board-inset); }
  .board-stage { display: grid; grid-template-columns: minmax(0,1fr); flex: 1; min-height: 0; gap: 0; }
  #board { min-width: 0; overflow: auto; padding: 0 25px 24px var(--board-inset); }
  .board-list-head { display: grid; grid-template-columns: minmax(0,1fr) 104px 114px; gap: 10px; padding: 10px; border-bottom: 1px solid var(--line); font-size: 11px; color: var(--muted); }
  .column, .day { padding-bottom: 8px; }
  .column + .column, .day + .day { margin-top: 10px; }
  .column h2, .day h2 { margin: 17px 10px 5px; font-size: 12px; font-weight: 550; }
  .column.over { background: var(--tint); border-radius: var(--control-radius); }
  .count { font-size: 11px; color: var(--muted); margin-left: 10px; font-weight: 400; }
  .cards { list-style: none; margin: 0; padding: 0; }
  .column .cards:empty { min-height: 8px; }
  button.card { display: grid; grid-template-columns: 16px minmax(0,1fr) 104px 114px; align-items: center; width: 100%; min-height: 70px; gap: 10px; border: 0; border-radius: 9px; padding: 12px 10px; background: transparent; text-align: start; }
  @media (hover: hover) { button.card:hover { background: var(--hover); } }
  button.card[aria-current] { background: var(--selected); }
  .card-copy { display: grid; min-width: 0; gap: 4px; }
  .card-title { font-size: 13px; font-weight: 500; overflow-wrap: anywhere; }
  .card-summary { font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .card-assignee { font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .card .meta { display: grid; gap: 4px; color: var(--muted); font-size: 11px; text-align: start; }
  .card-priority { color: var(--warning); }
  .card > svg { width: 15px; height: 15px; color: var(--muted); }
  .card > .card-chevron { display: none; }
  [data-status=done] .card-title { color: var(--muted); }
  .meta, .empty { color: var(--muted); font-size: 12px; }
  .board-empty { display: grid; justify-items: start; gap: 12px; padding: 42px 10px; }
  .board-empty > span { color: var(--muted); }
  .board-empty .workspace-icon { width: 30px; height: 30px; }
  .board-empty p { font-size: 15px; margin: 0; font-weight: 550; }
  .board-empty small { font-size: 12px; color: var(--muted); }
  .board-empty button { min-height: 44px; padding: 9px 15px; font-size: 13px; }
  .board-group-list { display: none; }
  #deadline-controls { margin: 8px var(--board-inset) 15px; }
  #deadline-controls h2 { font-size: 18px; margin: 0 auto 0 0; }
  #deadline-controls button { min-height: 34px; font-size: 12px; }
  dialog { padding: 23px; width: min(600px, calc(100vw - 28px)); overflow: auto; }
  .board-window:has(#editor:modal)::after { content: none; }
  #editor::backdrop { background: var(--window-veil); }
  #editor[open] { display: flex; flex-direction: column; max-height: calc(100dvh - 40px); overflow: hidden; }
  #editor-content { min-height: 0; overflow: auto; margin-inline: -4px; padding-inline: 4px; }
  #editor-content[inert] { opacity: .7; }
  .dialog-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
  .dialog-head h2 { font-size: 18px; margin: 0; }
  #item-detail { background: var(--surface); border-color: var(--line); border-radius: var(--panel-radius); }
  #item-detail[open] { display: flex; flex-direction: column; overflow: hidden; }
  #item-detail .workspace-inspector-bar { padding: 20px 23px 6px; }
  #item-detail .workspace-inspector-bar h2 { color: var(--muted); font-size: 12px; font-weight: 400; }
  #item-detail .kada-brand-mark { display: none; }
  .detail-content { overflow: auto; min-height: 0; padding: 15px 23px 18px; font-size: 12px; }
  #detail-title { margin: 0 0 14px; font-size: 21px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
  #detail-objective { margin: 0; color: var(--muted); line-height: 1.85; white-space: pre-wrap; overflow-wrap: anywhere; }
  #detail-facts { margin: 23px 0 0; }
  .detail-fact { display: grid; grid-template-columns: 63px minmax(0,1fr); gap: 10px; padding: 7px 0; }
  .detail-fact dt { color: var(--muted); }
  .detail-fact dd { margin: 0; overflow-wrap: anywhere; }
  #item-detail .actions { padding: 0 23px 23px; flex-wrap: wrap; }
  #item-detail .actions button { font-size: 12px; min-height: 35px; }
  #prepare-item { flex: 1 1 100%; }
  .detail-status-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 19px; }
  .detail-status-actions button { font-size: 11px; }
  #detail-run-note { padding: 13px; margin-top: 20px; border-radius: 8px; background: var(--panel); color: var(--muted); font-size: 12px; line-height: 1.8; }
  #detail-run-note:empty { display: none; }
  #run-retry { margin-top: 12px; }
  form { display: grid; gap: 13px; margin: 0; }
  label { display: grid; gap: 6px; font-size: 12px; font-weight: 500; }
  input, select, textarea { width: 100%; min-width: 0; }
  textarea { min-height: 110px; resize: vertical; }
  .item-form .item-title input { font-size: 18px; }
  .item-form .item-property { grid-template-columns: 110px minmax(0,1fr); align-items: center; }
  .priority-field { min-width: 0; padding: 0; border: 0; margin: 0; }
  .priority-field legend { padding: 0; font-size: 12px; font-weight: 500; margin-bottom: 6px; }
  .priority-segments { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 3px; padding: 3px; background: var(--panel); border-radius: var(--control-radius); }
  .priority-segments label { position: relative; display: grid; place-items: center; min-height: 38px; border-radius: 6px; font-size: 13px; cursor: pointer; }
  .priority-segments input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .priority-segments label:has(:checked) { background: var(--selected); color: var(--link); }
  .priority-segments label:has(:focus-visible) { outline: 2px solid var(--focus); outline-offset: -2px; }
  .priority-segments input:focus-visible { outline: none; }
  .item-property .workspace-zone-status { grid-column: 2; }
  form > .actions { justify-content: end; margin-top: 7px; flex-wrap: wrap; }
  .edit-block { border-top: 1px solid var(--line); margin-top: 22px; padding-top: 10px; }
  .edit-block summary { min-height: 34px; font-size: 13px; cursor: pointer; }
  .edit-block form { margin-top: 12px; }
  .group-position { display: grid; grid-template-columns: 90px 1fr; align-items: center; font-size: 12px; gap: 10px; }
  .group-order { min-width: 0; }
  .group-order summary { padding: 8px 12px; cursor: pointer; }
  .sharing h3 { font-size: 17px; overflow-wrap: anywhere; margin: 0 0 20px; }
  .sharing-heading { display: grid; grid-template-columns: 34px 1fr; gap: 0 10px; margin-bottom: 16px; }
  .sharing-heading .workspace-icon { grid-row: span 2; width: 30px; height: 30px; }
  .sharing-heading h4 { margin: 0; font-size: 14px; }
  .sharing-heading p { margin: 2px 0 0; font-size: 12px; color: var(--muted); }
  .sharing-fields, .sharing-new, .sharing-roles { padding: 0; border: 0; margin: 0; min-width: 0; }
  .sharing-new { display: grid; gap: 11px; }
  .sharing label.permission { display: flex; gap: 9px; align-items: center; font-weight: 400; min-height: 34px; }
  .sharing input:is([type=checkbox],[type=radio]) { width: auto; margin: 0; }
  .sharing-accounts { margin: 12px 0; padding: 0; list-style: none; }
  .sharing-accounts li { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--line); padding: 10px 0; }
  .sharing-identity { display: flex; align-items: center; gap: 9px; min-width: 0; }
  .sharing-avatar { display: grid; place-items: center; width: 30px; height: 30px; background: var(--tint); color: var(--link); border-radius: 8px; }
  .sharing-roles { display: flex; gap: 9px; flex-wrap: wrap; }
  .sharing-roles label { display: flex; gap: 5px; align-items: center; min-height: 34px; }
  .sharing-roles label:has(:checked) { color: var(--link); }
  .sharing-tools { justify-content: end; flex-wrap: wrap; }
  .dialog-error { font-size: 12px; margin: 8px 0 0; }
  .dialog-error:empty { display: none; }
  #editor .save-recovery { margin: 12px 0 0; }
  #menu-add-item, #toggle .board-menu-icon { display: none; }
  @media (min-width: 1000px) {
    .board-stage.has-detail { grid-template-columns: minmax(0,1fr) var(--board-detail-width); }
    #item-detail:not(:modal) { position: static; align-self: stretch; width: 100%; max-height: 100%; margin: 0; border: 0; border-left: 1px solid var(--line); border-radius: 0; box-shadow: none; }
  }
  @media (max-width: 900px) {
    .light-workspace .workspace-frame { grid-template-columns: minmax(0,1fr); }
    .light-workspace .workspace-sidebar { position: absolute; z-index: 4; inset: var(--workspace-header-height) auto 0 0; width: 214px; box-shadow: var(--dialog-shadow); }
    .board-window { --board-inset: 18px; }
    .board-toolbar { padding: 0 12px; }
    #project, .board-identity > svg { display: none; }
    #add-item { display: none; }
    #menu-add-item { display: flex; }
    .board-heading { padding-top: 22px; gap: 12px; flex-wrap: wrap; }
    .board-search { max-width: none; width: 100%; }
    .board-heading > div { flex: 1; }
    .board-filters { gap: 18px; }
    .board-list-head { grid-template-columns: minmax(0,1fr) 90px; }
    .board-list-head span:nth-child(2), .card-assignee { display: none; }
    button.card { grid-template-columns: 15px minmax(0,1fr) 90px; padding: 12px 7px; gap: 8px; }
    .card-title { font-size: 14px; }
    .card-summary { font-size: 12px; }
    #board { padding-right: var(--board-inset); }
    #item-detail { width: min(460px, calc(100vw - 24px)); max-height: calc(100dvh - 28px); }
    #editor :is(input,textarea,select), .board-search input { font-size: 16px; }
    #item-detail .actions button, .sharing-tools button { min-height: 40px; }
  }
  @media (max-width: 680px) {
    .board-window { --board-inset: 16px; }
    .light-workspace .workspace-sidebar { inset-block-end: calc(61px + env(safe-area-inset-bottom)); }
    .board-toolbar { flex-wrap: nowrap; gap: 4px; padding-inline: 8px; }
    .board-identity { gap: 2px; }
    .board-identity h1 { font-size: 18px; font-weight: 600; }
    .board-view { gap: 0; }
    .board-view button { min-height: 44px; padding-inline: 10px; font-size: 13px; }
    #toolbar { min-width: 0; gap: 1px; }
    .board-actions { gap: 1px; }
    #add-item { display: inline-flex; align-items: center; justify-content: center; width: 44px; min-height: 44px; padding: 0; background: var(--tint); color: var(--link); border: 0; }
    #add-item > span { display: none; }
    .board-heading { padding: 10px var(--board-inset) 13px; align-items: center; flex-wrap: nowrap; }
    .board-heading h2, .board-heading > div > p { display: none; }
    .board-heading > div { display: none; }
    .board-search { width: 100%; border: 0; background: var(--panel); border-radius: 10px; min-height: 44px; padding-inline: 12px; }
    .board-search input { font-size: 16px; line-height: 1.5; }
    .board-search input::placeholder { color: var(--muted); opacity: 1; }
    .board-filters { justify-content: space-between; gap: 5px; padding: 0 var(--board-inset) 8px; }
    .board-filters button { min-height: 44px; font-size: 13px; padding-inline: 3px; }
    .board-filters small { font-size: 11px; }
    .board-list-head { display: none; }
    .column h2, .day h2 { margin: 15px 0 4px; font-size: 12px; }
    .column + .column, .day + .day { margin-top: 8px; }
    button.card { grid-template-columns: 18px minmax(0,1fr); grid-template-rows: auto auto; gap: 4px 11px; padding: 13px 8px; min-height: 84px; }
    .card > svg:first-child { grid-column: 1; grid-row: 1 / span 2; align-self: start; width: 18px; height: 18px; margin-top: 3px; }
    .card-copy { grid-column: 2; grid-row: 1; gap: 3px; }
    .card-title { font-size: 15px; line-height: 1.55; font-weight: 550; }
    .card-summary { font-size: 12px; line-height: 1.7; }
    .card-assignee { display: block; grid-column: 2; grid-row: 2; max-width: 50%; font-size: 11px; line-height: 1.7; color: var(--link); }
    .card .meta { grid-column: 2; grid-row: 2; display: flex; justify-content: end; flex-wrap: wrap; gap: 3px 7px; padding-left: 50%; text-align: end; font-size: 11px; line-height: 1.7; }
    .board-empty { padding: 30px 0; }
    .board-empty p { font-size: 16px; }
    #deadline-controls { margin: 7px var(--board-inset) 12px; gap: 4px; }
    #deadline-controls h2 { font-size: 17px; }
    #deadline-controls button { min-height: 44px; min-width: 40px; }
    #board { overscroll-behavior-y: contain; }
    #item-detail { width: calc(100vw - 16px); max-height: calc(100dvh - 16px); border-radius: 16px; }
    #item-detail .workspace-inspector-bar { padding: 10px 14px 4px; min-height: 54px; }
    #item-detail .workspace-inspector-bar h2 { font-size: 13px; }
    #item-detail .workspace-icon-button { width: 44px; height: 44px; }
    .detail-content { padding: 14px 20px 20px; font-size: 14px; }
    #detail-title { font-size: 23px; margin-bottom: 12px; }
    #detail-objective { font-size: 14px; }
    #detail-facts { margin-top: 21px; }
    .detail-fact { padding-block: 8px; grid-template-columns: 68px minmax(0,1fr); font-size: 13px; }
    .detail-status-actions button { min-height: 44px; font-size: 13px; }
    #detail-run-note { font-size: 13px; line-height: 1.8; margin-top: 17px; }
    #item-detail > .actions { padding: 13px 20px max(16px,env(safe-area-inset-bottom)); border-top: 1px solid var(--line); }
    #item-detail .actions button { min-height: 44px; font-size: 14px; }
    #editor { width: calc(100vw - 16px); max-height: calc(100dvh - 16px); padding: 20px 18px; border-radius: 16px; }
    #editor .dialog-head { margin-bottom: 16px; }
    .item-form .item-property { grid-template-columns: minmax(0,1fr); gap: 6px; }
    .item-property .workspace-zone-status { grid-column: 1; }
    #editor label { font-size: 13px; }
    #editor :is(input,select,textarea) { min-height: 44px; }
    .priority-segments label { min-height: 44px; }
    #editor .item-title input { font-size: 18px; }
    #editor form > .actions { position: sticky; bottom: 0; z-index: 1; background: var(--surface); padding: 12px 0 0; margin-top: 6px; }
    #editor form > .actions > button { min-height: 46px; width: 100%; font-size: 14px; }
    .sharing-roles label, .sharing-tools button { min-height: 44px; }
  }
`;
