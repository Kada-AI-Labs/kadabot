import { workspaceSettingsStyle } from './workspace-settings.js';

export const savedPagesStyle = String.raw`
${workspaceSettingsStyle}
  .settings-shell .settings-window { display:flex;flex-direction:column;min-width:0;background:var(--inspector-bg); }
  .pages-header { display:flex; align-items:center; gap:16px; }
  .pages-header > div { flex:1;min-width:0; }
  .pages-header a { font-size:13px; color:var(--muted); text-decoration:none; }
  #project { color:var(--muted);font-size:12px;overflow-wrap:anywhere;margin:4px 0 0; }
  .pages-content { width:min(100%,1240px);padding:24px 28px 36px;margin:0 auto; }
  .pages-layout { display:grid;grid-template-columns:220px minmax(0,1fr);gap:20px;align-items:start; }
  .pages-layout > * { min-width:0; }
  .pages-layout > div { padding:22px;border:1px solid var(--line);border-radius:var(--panel-radius);background:var(--surface);box-shadow:var(--card-shadow); }
  #catalog { display:grid;align-content:start;gap:3px;padding:8px;border:1px solid var(--line);border-radius:var(--panel-radius);background:var(--sidebar);-webkit-backdrop-filter:blur(18px) saturate(1.2);backdrop-filter:blur(18px) saturate(1.2); }
  #catalog button { width:100%;text-align:start;min-height:36px;padding:8px 10px;border:0;background:transparent;overflow-wrap:anywhere;font-size:13px; }
  #catalog button[aria-current=true] { background:var(--brand-soft);color:var(--brand-ink);font-weight:550; }
  @media(hover:hover) { #catalog button:hover:not(:disabled) { background:var(--hover); } }
  .actions { display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0; }
  .actions > label { margin:0; }
  h2 { margin:0 0 14px;font-size:22px;line-height:1.3;font-weight:650;overflow-wrap:anywhere; }
  h3 { margin:24px 0 12px;font-size:16px; }
  label { display:grid;gap:7px;margin:14px 0;font-weight:500; }
  label:has(> input[type=checkbox]) { display:flex;align-items:center;min-height:40px;font-weight:400; }
  input:not([type=checkbox]),select,textarea { width:100%;box-sizing:border-box; }
  textarea { min-height:110px;resize:vertical; }
  .pages-content fieldset { border:0;border-radius:0;padding:0;margin:0;min-width:0;background:transparent; }
  form:not([hidden]),#organization-panel { margin-block:20px;padding:18px;border:1px solid var(--line);border-radius:12px;background:var(--inspector-bg); }
  iframe { display:block;width:100%;height:62dvh;min-height:320px;border:1px solid var(--line);border-radius:12px;background:var(--surface); }
  .review { border-bottom:1px solid var(--line);padding:14px 0;margin:0;white-space:pre-wrap;overflow-wrap:anywhere; }
  .muted { color:var(--muted);line-height:1.8;font-size:13px; }
  #notice { min-height:22px;margin:0;overflow-wrap:anywhere; }
  #notice.error { color:var(--error); }
  .pages-empty { display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:320px;padding:32px 16px;color:var(--muted);line-height:1.8;text-align:center; }
  .pages-empty h2 { color:var(--ink);font-size:20px;margin-bottom:8px; }
  .pages-empty p { max-width:40ch;margin:0; }
  .pages-empty button { margin-top:20px; }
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
    .pages-layout > div,#catalog { min-height:0;overflow:auto; }
  }
  @media(max-width:760px) {
    .pages-layout { grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:16px; }
    #catalog { max-height:220px;overflow:auto; }
    iframe { height:52dvh; }
  }
  @media(max-width:680px) {
    .pages-content { padding:20px; }
    .pages-layout > div { padding:16px; }
    #catalog button { min-height:44px; }
    .pages-header { gap:12px; }
    .pages-header a { display:inline-flex;align-items:center;min-height:44px; }
    label:has(> input[type=checkbox]),summary { min-height:44px; }
    .pages-empty { min-height:240px;padding:18px 0; }
  }
`;
