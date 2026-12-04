export const kadaWebTheme = String.raw`
  :root {
    color-scheme: light;
    --ui-font: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", system-ui, sans-serif;
    --ink: #18212e;
    --muted: #546275;
    --line: #dce4ee;
    --window-line: #b4c9dd;
    --control-line: #c4d1df;
    --surface: #fcfdff;
    --window-surface: #fdfdfe;
    --panel: #f4f7fb;
    --toolbar: #f8fafd;
    --tint: #e2eefc;
    --selected: #d6e7f9;
    --hover: #eaf2fc;
    --primary: #343d48;
    --primary-hover: #454f5d;
    --accent-action: #1764ca;
    --accent-action-hover: #1254ab;
    --link: #345677;
    --focus: #3c6295;
    --error: #8f332f;
    --warning: #89532b;
    --sidebar: linear-gradient(155deg, #edf2f8, #e6edf7);
    --backdrop: radial-gradient(ellipse at 52% 104%, #d5eafe, transparent 64%), linear-gradient(110deg, #e5f1fe, #ddecfc);
    --window-shadow: 0 26px 40px #507da05c, 0 4px 15px #52769528;
    --dialog-shadow: 0 14px 29px #243e5c24, 0 3px 7px #26394f17;
    --window-veil: #34445b42;
    --window-gutter: clamp(16px, 3.5vw, 54px);
    --window-block-gutter: clamp(16px, 7.5vh, 76px);
    --content-gutter: clamp(14px, 2.4vw, 25px);
    --window-radius: 22px;
    --panel-radius: 16px;
    --control-radius: 10px;
    background: #e8f3ff;
    color: var(--ink);
    font: 14px/1.55 var(--ui-font);
    accent-color: var(--primary);
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  body { margin: 0; }
  button, input, select, textarea { font: inherit; color: inherit; }
  button, summary { cursor: pointer; }
  button:disabled { opacity: .55; cursor: default; }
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
  dialog::backdrop { background: #33455f45; }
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
    border-radius: var(--window-radius) var(--window-radius) 0 0;
    border-bottom: 1px solid var(--line);
    background: var(--toolbar);
  }
  .kada-titlebar h1 { margin: 0; font-size: 17px; font-weight: 670; letter-spacing: -.02em; overflow-wrap: anywhere; }
  .kada-titlebar p { margin: 3px 0 0; color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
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
  .kada-source-heading { margin: 4px 9px 10px; color: var(--muted); font-size: 13px; font-weight: 620; }
  .kada-source-list button {
    display: block; width: 100%; border-color: transparent; background: transparent;
    text-align: start; overflow-wrap: anywhere;
  }
  .kada-source-list button small { display: block; margin-top: 1px; color: var(--muted); font-weight: 400; }
  .kada-source-list button[aria-current] { background: var(--selected); font-weight: 650; }
  .kada-source-list button + button { margin-top: 3px; }
  .kada-disclosure { border-top: 1px solid var(--line); }
  .kada-disclosure > summary { min-height: 38px; padding: 8px 0; font-weight: 620; }
  :where(.kada-controls) button {
    min-height: 34px;
    padding: 5px 10px;
    border: 1px solid var(--control-line);
    border-radius: var(--control-radius);
    background: white;
    color: var(--ink);
  }
  @media (hover: hover) { :where(.kada-controls) button:hover:not(:disabled) { background: var(--hover); } }
  :where(.kada-controls) button.primary { border-color: var(--primary); background: var(--primary); color: white; font-weight: 650; }
  @media (hover: hover) { :where(.kada-controls) button.primary:hover:not(:disabled) { background: var(--primary-hover); } }
  :where(.kada-controls) button.primary.accent { border-color: var(--accent-action); background: var(--accent-action); }
  @media (hover: hover) { :where(.kada-controls) button.primary.accent:hover:not(:disabled) { background: var(--accent-action-hover); } }
  :where(.kada-controls) :is(input:not([type=checkbox], [type=radio], [type=file]), select, textarea) {
    min-width: 0;
    min-height: 34px;
    padding: 6px 8px;
    border: 1px solid var(--control-line);
    border-radius: var(--control-radius);
    background: white;
  }
  @media (max-width: 900px) { :root { --window-gutter: 16px; } }
  @media (max-width: 680px) {
    :root { --window-gutter: 0px; }
    .kada-desktop { padding: 0; }
    .kada-window { border: 0; border-radius: 0; box-shadow: none; }
    .kada-titlebar { border-radius: 0; }
    .kada-preference { grid-template-columns: minmax(0, 1fr); gap: 4px; }
    .kada-preference > label { padding-top: 0; }
    .kada-source-list { border-right: 0; border-bottom: 1px solid var(--line); }
    .kada-split-layout { grid-template-columns: minmax(0, 1fr); min-height: 0; }
    .kada-split-layout > .kada-source-list { border-radius: 0; }
    :where(.kada-controls) :is(input:not([type=checkbox], [type=radio]), select, textarea) { font-size: 16px; }
  }
`;
