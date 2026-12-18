/** Shared Sequoia shell; semantic colors inherit from kadaWebTheme. */
export const lightWorkspaceStyle = String.raw`
  body.light-workspace {
    --window-gutter: 0px; --window-block-gutter: 0px;
    --window-width: none; --window-radius: 0px; --panel-radius: 12px; --control-radius: 8px;
    padding: 0; margin: 0; background: var(--surface); color: var(--ink); font:var(--font-body)/var(--line-body) var(--ui-font); font-variant-numeric: tabular-nums; overflow: hidden;
  }
  .light-workspace .workspace-frame {
    width: 100%; height: 100dvh; max-width: none; margin: 0; border: 0; border-radius: 0; box-shadow: none;
  }
  .light-workspace .workspace-sidebar { padding: 12px; gap: 12px; }
  .light-workspace .workspace-brand { min-height: 36px; padding-inline: 8px; margin-bottom: 4px; gap: 10px; font-size:var(--font-section);line-height:var(--line-section); font-weight: 650; }
  .light-workspace .workspace-brand .kada-brand-mark { width: 31px; height: 31px; }
  .light-workspace .workspace-nav { gap: 3px; }
  .light-workspace .workspace-nav .nav-button { padding: 9px 12px; gap: 11px; font-size:var(--font-control);line-height:var(--line-control); font-weight: 450; }
  .light-workspace #new:not(.primary) { margin-bottom: 10px; background: var(--surface); border: 1px solid var(--control-line); box-shadow: var(--card-shadow); }
  .light-workspace .workspace-nav .nav-button[aria-current], .light-workspace .thread-button[aria-current] { color: var(--brand-ink); background: var(--selected); font-weight: 550; }
  .light-workspace .workspace-project { gap: 4px; padding-top: 16px; border-top: 0; }
  .light-workspace .workspace-project-caption { margin: 0 12px 6px; font-size:var(--font-caption);line-height:var(--line-caption); color: var(--muted); letter-spacing: .04em; }
  .light-workspace .workspace-project-name { display: none; }
  .light-workspace .workspace-threads .thread-button { font-size:var(--font-control);line-height:var(--line-control); min-height: 36px; padding-inline: 10px; gap: 8px; }
  .light-workspace .thread-button svg { display: none; }
  :where(.light-workspace .workspace-frame) .workspace-icon { width: 18px; height: 18px; }
  .light-workspace .workspace-settings { margin-left: 6px; }
  #sidebar-close, .workspace-sidebar-dismiss { display: none; }
  .light-workspace :is(h1,h2,h3) { text-wrap: balance; }
  .light-workspace :is(p,.card-summary,.followups-row small) { text-wrap: pretty; }
  .light-workspace :is(.count,.board-filters small,.overview-counts dd,time,.meta) { font-variant-numeric: tabular-nums; }
  .light-workspace :lang(zh):is(p,h1,h2,h3,strong,small) { text-autospace: normal; text-spacing-trim: trim-start; }
  @media (hover: none) {
    .light-workspace :is(button,a,input,select,textarea,summary,label) { -webkit-tap-highlight-color: transparent; }
    .light-workspace button:active:not(:disabled) { background: var(--selected); }
    .light-workspace :is(button.primary,.send,#add-item):active:not(:disabled) { background: var(--primary-hover); color: var(--primary-fg, #ffffff); }
  }
  .workspace-mobile-nav, .product-mobile-links { display: none; }
  @media (max-width: 680px) {
    body.light-workspace.kada-desktop:has(.workspace-frame) { padding: 0; background: var(--surface); }
    .light-workspace .workspace-frame { width: 100%; height: 100dvh; margin: 0; border: 0; border-radius: 0; box-shadow: none; --workspace-header-height: calc(56px + env(safe-area-inset-top)); }
    .light-workspace .workspace-mobile-nav { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; flex: none; gap: 4px;
      padding: 5px 8px max(5px, env(safe-area-inset-bottom)); border-top: 1px solid var(--line); background: var(--surface); }
    .workspace-mobile-nav button { display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 3px;
      min-height: 51px; min-width: 0; padding: 5px 2px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); font: inherit; font-size:var(--font-caption); }
    .workspace-mobile-nav button[aria-current="page"], .product-mobile-links button[aria-current="page"] { color: var(--brand-ink); background: var(--brand-soft); font-weight: 550; }
    .product-mobile-links { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); flex: none; gap: 4px; margin-top: 12px; padding-block: 4px 12px; border-bottom: 1px solid var(--line); }
    .product-mobile-links button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-width: 0; min-height: 52px; padding: 6px 2px; border: 0; border-radius: var(--control-radius); background: transparent; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
    .light-workspace .workspace-mobile-nav .workspace-icon { width: 21px; height: 21px; }
    .light-workspace .workspace-sidebar { bottom: calc(61px + env(safe-area-inset-bottom)); padding-top: 13px; }
    .light-workspace .workspace-sidebar :is(.nav-button,.thread-button) { min-height: 44px; }
    .light-workspace .workspace-toolbar { min-height: calc(56px + env(safe-area-inset-top)); padding-top: env(safe-area-inset-top); }
    .light-workspace .workspace-toolbar .workspace-icon-button { width: 44px; height: 44px; }
    #sidebar-close { display: inline-grid; margin-left: auto; width: 44px; height: 44px; }
    .light-workspace .workspace-brand { padding-inline: 2px; gap: 7px; }
    .light-workspace .workspace-sidebar { z-index: 25; width: min(280px,85vw); }
    .workspace-sidebar-dismiss { display: block; position: absolute; inset: 0; z-index: 24; width: 100%; height: 100%; border: 0; padding: 0; border-radius: 0; background: var(--window-veil); }
  }
`;
