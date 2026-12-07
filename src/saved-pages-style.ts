import { workspaceSettingsStyle } from './workspace-settings.js';

export const savedPagesStyle = String.raw`
${workspaceSettingsStyle}
  .workspace-settings .settings-window:has(.pages-header) { display:flex;flex-direction:column;min-width:0;background:var(--inspector-bg); }
  body.workspace-settings .pages-header, body.workspace-settings .pages-header:has(> #settings-nav-toggle:not([hidden])) {
    display: flex; align-items: center; flex-wrap: nowrap; gap: 8px;
    height: var(--toolbar-height); min-height: var(--toolbar-height); padding: 4px 20px;
    padding-inline-end: calc(20px + var(--desktop-controls-inset));
  }
  .workspace-settings .pages-header h1 { min-width: 0; margin-inline-end: auto; color: var(--muted); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pages-header-actions { display: flex; align-items: center; gap: 6px; flex: none; }
  .pages-header-actions button { white-space: nowrap; }
  #project { margin: 0 0 8px; color: var(--muted); font-size: 12px; overflow-wrap: anywhere; }
  #project:empty { display: none; }
  .pages-content { width:min(100%,1240px);padding:24px 28px 36px;margin:0 auto; }
  .pages-layout { display:grid;grid-template-columns:minmax(200px,26%) minmax(0,1fr);align-items:stretch; }
  .pages-layout > * { min-width:0; }
  .pages-inspector { padding: 16px 20px; }
  .pages-roster { display: flex; flex-direction: column; border-inline-end: 1px solid var(--line); background: var(--sidebar); }
  .pages-roster-header { padding: 12px; border-bottom: 1px solid var(--line); }
  .workspace-settings #catalog .page-choice { width: 100%; gap: 9px; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; text-align: start; }
  .workspace-settings #catalog .page-choice[aria-current=true] { background: var(--brand-soft); }
  .page-choice[aria-current=true] strong { color: var(--brand-ink); }
  .page-choice strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .page-version { flex: none; color: var(--muted); font-size: 12px; }
  @media (hover:hover) { .workspace-settings #catalog .page-choice:hover:not(:disabled):not([aria-current=true]) { background: var(--panel); } }
  .page-detail-heading { margin-bottom: 8px; }
  .page-detail-heading h2, .page-detail-heading p { margin: 0; }
  .page-detail-controls .c1-row { padding-inline: 0; }
  .page-detail-controls .c1-row-control { flex-wrap: wrap; justify-content: flex-end; }
  #share-link { display: block; font-size: 12px; overflow-wrap: anywhere; }
  #settings .c1-row { margin: 0; padding-inline: 0; }
  #settings .c1-row > :is(input:not([type=checkbox]),select) { width: min(56%, 280px); min-width: 0; }
  .actions { display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0; }
  .actions > label { margin:0; }
  h2 { margin:0 0 14px;font-size:22px;line-height:1.3;font-weight:650;overflow-wrap:anywhere; }
  h3 { margin:24px 0 12px;font-size:16px; }
  .pages-content label:not(.c1-row,.c1-search-bar,.c1-row-copy) { display:grid;gap:7px;margin:14px 0;font-weight:500; }
  .pages-content label:has(> input[type=checkbox]):not(.c1-row) { display:flex;align-items:center;min-height:40px;font-weight:400; }
  .pages-content :is(input:not([type=checkbox]),select,textarea) { width:100%;box-sizing:border-box; }
  .pages-content .page-detail-controls select { width: auto; }
  .pages-content textarea { min-height:110px;resize:vertical; }
  .pages-content fieldset { border:0;border-radius:0;padding:0;margin:0;min-width:0;background:transparent; }
  form:not([hidden]),#organization-panel { margin-block:20px;padding:18px;border:1px solid var(--line);border-radius:12px;background:var(--inspector-bg); }
  iframe { display:block;width:100%;height:62dvh;min-height:320px;border:1px solid var(--line);border-radius:12px;background:var(--surface); }
  .review { border-bottom:1px solid var(--line);padding:14px 0;margin:0;white-space:pre-wrap;overflow-wrap:anywhere; }
  .muted { color:var(--muted);line-height:1.8;font-size:13px; }
  #notice { margin:0 0 12px;overflow-wrap:anywhere; }
  #notice:empty { display:none; }
  #notice.error { color:var(--error); }
  .pages-empty { min-height: 280px; }
  .pages-empty button { display: none; }
  [hidden] { display: none !important; }
  #delivery-search-status { margin:6px 0;font-size:12px; }
  #delivery-context { white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 18px; }
  pre { overflow-wrap:anywhere;white-space:pre-wrap; }
  summary { min-height:40px;padding-block:8px;cursor:pointer; }
  @media(min-width:681px) {
    .settings-shell .settings-window { min-height:0;height:100%;overflow:hidden; }
    .pages-content { display:flex;flex-direction:column;flex:1;min-height:0; }
    .pages-content > :is(#notice,.actions,#import-form) { flex:none; }
    #import-form { max-height:45dvh;overflow:auto; }
    .pages-layout { flex:1;min-height:0;align-items:stretch;grid-template-rows:minmax(0,1fr); }
    .pages-inspector,#catalog { min-height:0;overflow:auto; }
  }
  @media(max-width:760px) {
    .pages-layout { grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr); }
    .pages-roster { border-inline-end: 0; border-bottom: 1px solid var(--line); }
    #catalog { max-height:220px;overflow:auto; }
    iframe { height:52dvh; }
  }
  @media(max-width:680px) {
    .pages-content { padding:20px; }
    .pages-inspector { padding:16px; }
    body.workspace-settings .pages-header, body.workspace-settings .pages-header:has(> #settings-nav-toggle:not([hidden])) {
      gap: 5px; padding-inline-start: 10px; padding-inline-end: calc(10px + var(--desktop-controls-inset));
    }
    .pages-header a { min-height: 44px; white-space: nowrap; }
    .pages-header-actions button { padding-inline: 8px; }
    .page-detail-controls .c1-row { gap: 8px; }
    .page-detail-controls .c1-row-control { flex: 0 1 auto; }
    .pages-content label:has(> input[type=checkbox]),.pages-content summary { min-height:44px; }
    .pages-empty { min-height:240px;padding:18px 0; }
  }
`;
