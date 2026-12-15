import { webTypography } from './web-typography.js';
import { webPrimitives } from './web-primitives.js';

// Native controls keep their DOM/form contract; migrated pages compose this
// fragment after legacy shell styles so button states have one source.
export const kadaButtonStyle = String.raw`
  :where(.kada-controls) button, button:is(.primary,.secondary,.subtle,.send) {
    appearance:none; min-height:var(--button-height);
    padding:var(--button-padding-block) var(--button-padding-inline);
    border:1px solid var(--control-line); border-radius:var(--control-radius);
    background:var(--surface); color:var(--ink);
    font:500 var(--font-control)/var(--line-control) var(--ui-font);
    transition:background-color .12s ease,border-color .12s ease,color .12s ease,box-shadow .12s ease;
  }
  button:is(.primary,.secondary,.subtle,.send) { display:inline-flex; align-items:center; justify-content:center; gap:var(--button-gap); }
  button.subtle { border-color:transparent; background:transparent; }
  :where(.kada-controls) button.workspace-icon-button, .workbench-desktop button.workspace-icon-button {
    display:inline-grid; place-items:center; flex:none; min-width:var(--button-icon-size); min-height:var(--button-icon-size);
    padding:0; border:1px solid transparent; border-radius:var(--control-radius); background:transparent; color:var(--muted);
  }
  :is(.kada-controls,.workbench-desktop) .composer button.send {
    display:inline-grid; place-items:center; flex:none; width:var(--button-icon-size); height:var(--button-icon-size);
    min-width:var(--button-icon-size); min-height:var(--button-icon-size); padding:0; border-radius:50%;
  }
  button:is(.primary,.send), :is(.kada-controls,.workbench-desktop) .composer button.send {
    border:1px solid var(--primary); background:var(--primary); color:var(--primary-fg); font-weight:600;
  }
  button.primary.accent { border-color:var(--accent-action); background:var(--accent-action); }
  :where(.kada-controls) button.danger { color:var(--error); }
  :where(.kada-controls) button:focus-visible, button:is(.primary,.secondary,.subtle,.send,.workspace-icon-button):focus-visible {
    outline:var(--button-focus-width) solid var(--focus); outline-offset:var(--button-focus-offset);
  }
  @media (hover:hover) {
    :where(.kada-controls) button:hover:not(:disabled), button:is(.secondary,.subtle,.workspace-icon-button):hover:not(:disabled) { background:var(--hover); }
    button:is(.primary,.send):hover:not(:disabled), :is(.kada-controls,.workbench-desktop) .composer button.send:hover:not(:disabled) { border-color:var(--primary-hover); background:var(--primary-hover); }
    button.primary.accent:hover:not(:disabled) { border-color:var(--accent-action-hover); background:var(--accent-action-hover); }
    :where(.kada-controls) button.danger:hover:not(:disabled) { background:var(--error-bg); }
  }
  :where(.kada-controls) button:active:not(:disabled), button:is(.secondary,.subtle,.workspace-icon-button):active:not(:disabled) { background:var(--selected); }
  button:is(.primary,.send):active:not(:disabled), :is(.kada-controls,.workbench-desktop) .composer button.send:active:not(:disabled) {
    border-color:var(--primary); background:var(--primary); box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--primary-fg) 10%,transparent);
  }
  button.primary.accent:active:not(:disabled) { border-color:var(--accent-action); background:var(--accent-action); }
  :where(.kada-controls) button.danger:active:not(:disabled) { background:var(--error-bg); }
  :where(.kada-controls) button:disabled, :root body button:is(.primary,.secondary,.subtle,.send,.workspace-icon-button):disabled,
  :is(.kada-controls,.workbench-desktop) .composer button.send:disabled {
    border-color:var(--line); background:var(--panel); color:var(--muted); box-shadow:none; opacity:1;
  }
  :where(.kada-controls) button[aria-busy=true], button:is(.primary,.secondary,.subtle,.send,.workspace-icon-button)[aria-busy=true] { cursor:progress; }
`;

export const kadaWebTheme = String.raw`
  ${webTypography}
  ${webPrimitives}
  :root {
    color-scheme: light dark;
    --ink: #0f1419;
    --muted: #647082;
    --line: #eceef2;
    --card-border: transparent;
    --window-line: rgba(15, 23, 42, 0.12);
    --control-line: #dde1e8;
    --surface: #ffffff;
    --window-surface: #ffffff;
    --rail-bg: #f2f4f7;
    --sidebar: #f7f8fa;
    --toolbar: rgba(255, 255, 255, 0.9);
    --inspector-bg: #ffffff;
    --panel: #f3f4f7;
    --primary: #111318;
    --primary-hover: #242934;
    --primary-fg: #ffffff;
    --switch-thumb: #ffffff;
    --brand: #7040bf;
    --brand-ink: #572da6;
    --brand-soft: rgba(112, 64, 191, 0.085);
    --brand-border: rgba(112, 64, 191, 0.24);
    --selected: rgba(112, 64, 191, 0.085);
    --brand-selection: rgba(112, 64, 191, 0.10);
    --hover: #f5f6f9;
    --tint: #eaf2fc;
    --user-bubble: #eaf2fc;
    --user-ink: #16273e;
    --mint-bg: #e7f8ef;
    --mint-ink: #0f764b;
    --amber-bg: #fef3c7;
    --amber-ink: #9a4d09;
    --error-bg: #feecec;
    --error: #b42318;
    --warning: #9a4d09;
    --accent-action: var(--brand);
    --accent-action-hover: var(--brand-ink);
    --link: #572da6;
    --focus: #7040bf;
    --backdrop: radial-gradient(ellipse at 72% 100%, #ddebfb 0%, #eaf2fc 48%, #f2f6fb 100%);
    --window-shadow: 0 24px 64px rgba(15, 23, 42, 0.14), 0 6px 18px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.06);
    --dialog-shadow: 0 16px 48px rgba(15, 23, 42, 0.14), 0 2px 8px rgba(15, 23, 42, 0.08);
    --card-shadow: none;
    --window-veil: rgba(15, 23, 42, 0.24);
    --window-gutter: clamp(16px, 3.5vw, 54px);
    --window-block-gutter: clamp(16px, 7.5vh, 76px);
    --content-gutter: clamp(14px, 2.4vw, 25px);
    --window-radius: 16px;
    --panel-radius: 12px;
    --control-radius: 7px;
    --button-height: 34px;
    --button-padding-block: 6px;
    --button-padding-inline: 12px;
    --button-gap: 6px;
    --button-icon-size: 36px;
    --button-focus-width: 2px;
    --button-focus-offset: 2px;
    --rail-width: 58px;
    --sidebar-width: 244px;
    --settings-sidebar-width: 236px;
    --toolbar-height: 52px;
    --content-max-width: 1040px;
    --reading-max-width: 780px;
    --desktop-controls-inset: 0px;
    background: var(--backdrop);
    color: var(--ink);
    font:var(--font-body)/var(--line-body) var(--ui-font);
    accent-color: var(--primary);
    font-variant-numeric: tabular-nums;
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  body { margin: 0; }
  button, input, select, textarea { font: inherit; color: inherit; }
  input, select, textarea { background: var(--surface); }
  button, summary { cursor: pointer; }
  button:disabled { opacity:1;cursor:default;border-color:var(--line);background:var(--panel);color:var(--muted);box-shadow:none; }
  :is(input,textarea)::placeholder { color:var(--muted);opacity:1; }
  :focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
  a { color: var(--link); }
  dialog {
    max-height: calc(100dvh - 28px);
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--surface);
    color: var(--ink);
    box-shadow: var(--dialog-shadow);
  }
  dialog::backdrop { background: var(--window-veil); }
  .kada-desktop { min-height: 100dvh; padding: var(--window-gutter); background: var(--backdrop); }
  .kada-window {
    width: min(100%, var(--window-width, 1460px));
    min-width: 0;
    margin-inline: auto;
    border: 1px solid var(--window-line);
    border-radius: var(--window-radius);
    background: var(--window-surface);
    box-shadow: var(--window-shadow);
  }
  .kada-titlebar {
    padding: 11px var(--content-gutter);
    padding-inline-end: calc(var(--content-gutter) + var(--desktop-controls-inset));
    border-radius: var(--window-radius) var(--window-radius) 0 0;
    border-bottom: 1px solid var(--line);
    background: var(--toolbar);
    -webkit-backdrop-filter: blur(18px) saturate(1.3);
    backdrop-filter: blur(18px) saturate(1.3);
  }
  .kada-titlebar h1 { margin: 0; font-size:var(--font-section);line-height:var(--line-section); font-weight: 670; letter-spacing: -.02em; overflow-wrap: anywhere; }
  .kada-titlebar p { margin: 3px 0 0; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); overflow-wrap: anywhere; }
  :where(.workspace-toolbar, .toolbar, .preview-bar, .cloud-toolbar) { padding-inline-end: calc(var(--content-gutter) + var(--desktop-controls-inset)); }
  .kada-title-identity { display: flex; align-items: center; gap: 9px; min-width: 0; }
  .kada-title-identity > div { min-width: 0; }
  .kada-brand-mark { display: block; width: 29px; height: 29px; flex: none; }
  .kada-content { min-width: 0; padding: var(--content-gutter); }
  .kada-panel, .kada-sheet .kada-content > section {
    min-width: 0;
    border: 1px solid var(--line);
    border-radius: var(--panel-radius);
    padding: clamp(12px, 2.2vw, 19px);
    background: var(--surface);
  }
  .kada-sheet .kada-content > section + section { margin-top: 12px; }
  .kada-titlebar-actions, .kada-action-row {
    display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
  }
  .kada-titlebar-actions { justify-content: space-between; }
  .kada-action-row { justify-content: flex-end; }
  .kada-preference {
    display: grid; grid-template-columns: minmax(112px, 25%) minmax(0, 1fr);
    gap: 9px 14px; align-items: start; padding: 10px 0; border-bottom: 1px solid var(--line);
  }
  .kada-preference > label { padding-top: 5px; font-weight: 620; }
  .kada-preference :is(input:not([type=checkbox]), select, textarea) { width: 100%; }
  .kada-source-list {
    min-width: 0; margin: 0; padding: 10px; border: 0; border-right: 1px solid var(--line);
    background: var(--sidebar);
  }
  .kada-split-layout {
    display: grid;
    grid-template-columns: minmax(148px, var(--source-width, 21%)) minmax(0, 1fr);
    min-height: min(700px, 72vh);
  }
  .kada-split-layout > .kada-source-list { border-radius: 0 0 0 var(--window-radius); }
  .kada-source-heading { margin: 4px 9px 10px; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); font-weight: 620; }
  .kada-source-list button {
    display: block; width: 100%; border-color: transparent; background: transparent;
    text-align: start; overflow-wrap: anywhere;
  }
  .kada-source-list button small { display: block; margin-top: 1px; color: var(--muted); font-weight: 400; }
  .kada-source-list button:is([aria-current=page],[aria-current=true]) { background: var(--selected); font-weight: 650; }
  .kada-source-list button + button { margin-top: 3px; }
  .kada-disclosure { border-top: 1px solid var(--line); }
  .kada-disclosure > summary { min-height: 38px; padding: 8px 0; font-weight: 620; }
  ${kadaButtonStyle}
  :root body :is(.primary,.send) { color:var(--primary-fg); }
  :where(.kada-controls) :is(input:not([type=checkbox], [type=radio], [type=file]), select, textarea) {
    min-width: 0;
    min-height: 34px;
    padding: 6px 8px;
    border: 1px solid var(--control-line);
    border-radius: var(--control-radius);
    background: var(--surface);
  }
  @media (min-width: 681px) {
    :is(.kada-titlebar, .workspace-toolbar, .toolbar, .preview-bar, .cloud-toolbar) { -webkit-app-region: drag; }
    :is(.kada-titlebar, .workspace-toolbar, .toolbar, .preview-bar, .cloud-toolbar) :is(button, a, input, select, textarea, summary, label, [role="tab"], [tabindex], [contenteditable=true], [role="button"]) { -webkit-app-region: no-drag; }
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --ink: #edf0f7;
      --muted: #939db2;
      --line: rgba(255, 255, 255, 0.08);
      --card-border: transparent;
      --window-line: rgba(255, 255, 255, 0.12);
      --control-line: rgba(255, 255, 255, 0.14);
      --surface: #161922;
      --window-surface: #161922;
      --rail-bg: #0f1118;
      --sidebar: #13161f;
      --toolbar: rgba(22, 25, 34, 0.88);
      --inspector-bg: #161922;
      --elevated: #1b1f2b;
      --panel: #1f2433;
      --primary: #edf0f7;
      --primary-hover: #dce2ee;
      --primary-fg: #11131a;
      --brand: #9b74f5;
      --brand-ink: #c8b2ff;
      --brand-soft: rgba(155, 116, 245, 0.16);
      --brand-border: rgba(155, 116, 245, 0.34);
      --selected: rgba(155, 116, 245, 0.16);
      --brand-selection: rgba(155, 116, 245, 0.18);
      --hover: rgba(255, 255, 255, 0.055);
      --tint: #232a3b;
      --user-bubble: #232a3b;
      --user-ink: #e9eefb;
      --mint-bg: rgba(52, 211, 153, 0.14);
      --mint-ink: #6ee7b7;
      --amber-bg: rgba(251, 191, 36, 0.14);
      --amber-ink: #fcd34d;
      --error-bg: rgba(248, 113, 113, 0.16);
      --error: #fca5a5;
      --warning: #fcd34d;
      --accent-action: var(--brand);
      --accent-action-hover: var(--brand-ink);
      --link: #c8b2ff;
      --focus: #9b74f5;
      --backdrop: radial-gradient(ellipse at 72% 100%, #1a2540 0%, #151b2b 48%, #0c0f17 100%);
      --window-shadow: 0 24px 64px rgba(0, 0, 0, 0.48), 0 6px 18px rgba(0, 0, 0, 0.32), 0 1px 2px rgba(0, 0, 0, 0.24);
      --dialog-shadow: 0 16px 48px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.32);
      --card-shadow: none;
      --window-veil: rgba(0, 0, 0, 0.56);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
  }
  @media (prefers-contrast: more) {
    :root { --line: rgba(15, 23, 42, 0.3); --control-line: rgba(15, 23, 42, 0.45); --window-line: rgba(15, 23, 42, 0.35); --button-focus-width:3px; }
    :is(.workspace-toolbar,.product-rail) { -webkit-backdrop-filter:none; backdrop-filter:none; }
    :focus-visible { outline: 3px solid var(--focus) !important; outline-offset: 2px; }
  }
  @media (prefers-contrast: more) and (prefers-color-scheme: dark) {
    :root { --line: rgba(255, 255, 255, 0.3); --control-line: rgba(255, 255, 255, 0.45); --window-line: rgba(255, 255, 255, 0.35); }
  }
  @media (prefers-reduced-transparency: reduce) {
    :root { --toolbar: #ffffff; --rail-bg: #f2f4f7; }
    :is(.kada-titlebar, .workspace-toolbar, .workspace-sidebar, .workspace-popover, .product-rail) {
      -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
    }
  }
  @media (prefers-reduced-transparency: reduce) and (prefers-color-scheme: dark) {
    :root { --toolbar: #161922; --rail-bg: #0f1118; }
  }
  @media (max-width: 900px) { :root { --window-gutter: 16px; } }
  @media (max-width: 680px) {
    :root { --window-gutter: 0px; --button-height:44px; --button-icon-size:44px; }
    .kada-desktop { padding: 0; }
    .kada-window { border: 0; border-radius: 0; box-shadow: none; }
    .kada-titlebar { border-radius: 0; }
    .kada-preference { grid-template-columns: minmax(0, 1fr); gap: 4px; }
    .kada-preference > label { padding-top: 0; }
    .kada-source-list { border-right: 0; border-bottom: 1px solid var(--line); }
    .kada-split-layout { grid-template-columns: minmax(0, 1fr); min-height: 0; }
    .kada-split-layout > .kada-source-list { border-radius: 0; }
    :where(.kada-controls) :is(input:not([type=checkbox], [type=radio]), select, textarea) { font-size:var(--font-section);line-height:var(--line-section); }
    :where(.kada-controls) :is(button, input:not([type=checkbox], [type=radio]), select, textarea) { min-height: 44px; }
  }
`;
