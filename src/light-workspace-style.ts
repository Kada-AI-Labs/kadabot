/** Shared shell for the confirmed A workspace; page layouts remain with their owners. */
export const lightWorkspaceStyle = String.raw`
  body.light-workspace {
    --ui-font: "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei UI", sans-serif;
    --ink: #23242b; --muted: #606573; --line: #e6e7ec; --control-line: #d5d6df;
    --surface: #fff; --window-surface: #fff; --panel: #f7f8fa; --toolbar: #fff;
    --primary: #31323c; --primary-hover: #454651; --link: #624b90; --focus: #7961ac;
    --selected: #eae7f2; --tint: #f0edf7; --hover: #eeedf3; --brand-selection: #eeebf6;
    --sidebar: #f4f5f8; --window-gutter: 0px; --window-block-gutter: 0px;
    --window-width: none; --window-radius: 0px; --panel-radius: 12px; --control-radius: 8px;
    padding: 0; margin: 0; background: white; font: 14px/1.6 var(--ui-font); overflow: hidden;
  }
  .light-workspace .workspace-frame {
    --workspace-header-height: 68px; --workspace-sidebar-width: 214px; --workspace-row: 41px; --workspace-font-size: 13px;
    width: 100%; height: 100dvh; max-width: none; margin: 0; border: 0; border-radius: 0; box-shadow: none;
  }
  .light-workspace .workspace-sidebar { padding: 21px 15px 18px; gap: 15px; }
  .light-workspace .workspace-brand { min-height: 38px; padding-inline: 10px; margin-bottom: 8px; gap: 10px; font-size: 21px; font-weight: 700; }
  .light-workspace .workspace-brand .kada-brand-mark { width: 31px; height: 31px; }
  .light-workspace .workspace-nav { gap: 3px; }
  .light-workspace .workspace-nav .nav-button { padding: 9px 12px; gap: 11px; font-size: 13px; font-weight: 450; }
  .light-workspace #new { margin-bottom: 13px; background: white; border: 1px solid #dfe1e7; }
  .light-workspace .workspace-nav .nav-button[aria-current], .light-workspace .thread-button[aria-current] { color: #543d7e; background: var(--selected); font-weight: 550; }
  .light-workspace .workspace-project { gap: 4px; padding-top: 16px; border-top: 0; }
  .light-workspace .workspace-project-caption { margin: 0 12px 6px; font-size: 11px; color: var(--muted); letter-spacing: .04em; }
  .light-workspace .workspace-project-name { display: none; }
  .light-workspace .workspace-threads .thread-button { font-size: 12px; min-height: 38px; padding-inline: 12px; gap: 8px; }
  .light-workspace .thread-button svg { display: none; }
  .light-workspace .workspace-frame .workspace-icon { width: 18px; height: 18px; }
  .light-workspace .workspace-settings { margin-left: 6px; }
  #sidebar-close, .workspace-sidebar-dismiss { display: none; }
  .light-workspace :is(h1,h2,h3) { text-wrap: balance; }
  .light-workspace :is(p,.card-summary,.followups-row small) { text-wrap: pretty; }
  .light-workspace :is(.count,.board-filters small,.overview-counts dd,time,.meta) { font-variant-numeric: tabular-nums; }
  .light-workspace :lang(zh):is(p,h1,h2,h3,strong,small) { text-autospace: normal; text-spacing-trim: trim-start; }
  @media (hover: none) {
    .light-workspace :is(button,a,input,select,textarea,summary,label) { -webkit-tap-highlight-color: transparent; }
    .light-workspace button:active:not(:disabled) { background: var(--selected); }
    .light-workspace :is(button.primary,.send,#add-item):active:not(:disabled) { background: var(--primary-hover); color: white; }
  }
  .workspace-mobile-nav { display: none; }
  @media (max-width: 680px) {
    body.light-workspace.kada-desktop:has(.workspace-frame) { padding: 0; background: var(--surface); }
    .light-workspace .workspace-frame { width: 100%; height: 100dvh; margin: 0; border: 0; border-radius: 0; box-shadow: none; --workspace-header-height: calc(56px + env(safe-area-inset-top)); }
    .light-workspace .workspace-mobile-nav { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; flex: none; gap: 4px;
      padding: 5px 8px max(5px, env(safe-area-inset-bottom)); border-top: 1px solid var(--line); background: var(--surface); }
    .workspace-mobile-nav button { display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 3px;
      min-height: 51px; min-width: 0; padding: 5px 2px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); font: inherit; font-size: 11px; }
    .workspace-mobile-nav button[aria-current] { color: var(--link); background: var(--tint); font-weight: 550; }
    .light-workspace .workspace-mobile-nav .workspace-icon { width: 21px; height: 21px; }
    .light-workspace .workspace-sidebar { bottom: calc(61px + env(safe-area-inset-bottom)); padding-top: 13px; }
    .light-workspace .workspace-sidebar :is(.nav-button,.thread-button) { min-height: 44px; }
    .light-workspace .workspace-toolbar { min-height: calc(56px + env(safe-area-inset-top)); padding-top: env(safe-area-inset-top); }
    .light-workspace .workspace-toolbar .workspace-icon-button { width: 44px; height: 44px; }
    #sidebar-close { display: inline-grid; margin-left: auto; width: 44px; height: 44px; }
    .light-workspace .workspace-brand { padding-inline: 2px; gap: 7px; }
    .light-workspace .workspace-sidebar { z-index: 4; width: min(280px,85vw); }
    .workspace-sidebar-dismiss { display: block; position: absolute; inset: 0; z-index: 3; width: 100%; height: 100%; border: 0; padding: 0; border-radius: 0; background: var(--window-veil); }
  }
`;
