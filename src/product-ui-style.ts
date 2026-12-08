// Sequoia product chrome retains the adapted Amuse AppShell controls.
export const productThemeStyle = String.raw`
  body.product-ui {
    color:var(--ink);background:var(--surface);font:14.5px/1.62 var(--ui-font);font-variant-numeric:tabular-nums;padding:0;margin:0;-webkit-font-smoothing:antialiased;
  }
  .product-ui :is(button,input,textarea,select) { font-family:var(--ui-font); }
  .product-ui :is(input,textarea,select) { background:var(--surface); }
  .product-ui .settings-nav-sidebar { min-width:0;padding:0;background:var(--sidebar);border-right:1px solid var(--line);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3); }
  .settings-nav-head { position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;min-height:var(--toolbar-height);padding:8px 10px;border-bottom:1px solid var(--line);background:var(--sidebar); }
  .settings-nav-sidebar > nav { padding:12px 10px 18px; }
  .settings-nav-sidebar > .settings-nav-empty { margin-inline:10px; }
  .product-ui .settings-nav-search { display:flex;align-items:center;gap:7px;flex:1;min-width:0;min-height:32px;padding:5px 9px;margin:0;border:1px solid var(--control-line);border-radius:8px;background:var(--surface);color:var(--muted);box-shadow:inset 0 1px 2px var(--line); }
  .product-ui .settings-nav-search > .workspace-icon { width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round; }
  .product-ui .settings-nav-search input { min-width:0;min-height:0 !important;width:100%;margin:0 !important;padding:0 !important;border:0 !important;border-radius:0 !important;background:transparent !important;font-size:13px;box-shadow:none !important; }
  .product-ui .settings-nav-search input:focus-visible { outline:none; }
  .product-ui .settings-nav-search input::placeholder { color:var(--muted);opacity:1; }
  .settings-nav-search:focus-within { outline:2px solid var(--focus);outline-offset:1px; }
  .product-ui .settings-nav-sidebar section + section { margin-top:18px; }
  .product-ui .settings-nav-sidebar h3 { margin:0 8px 5px;color:var(--muted);font-size:11px;font-weight:600;line-height:1.5; }
  .product-ui .settings-nav-item { display:flex;align-items:center;gap:9px;width:100%;min-height:34px;margin:0;padding:6px 8px;border:0;border-radius:8px;background:transparent;color:var(--ink);font-size:13px;line-height:1.4;text-align:start;text-decoration:none; }
  .product-ui .settings-nav-item .workspace-icon { flex:none;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;color:var(--muted); }
  .product-ui .settings-nav-item span { min-width:0;overflow-wrap:anywhere; }
  .product-ui .settings-nav-item[aria-current="page"] { background:var(--brand-soft);color:var(--brand-ink);font-weight:550; }
  .product-ui .settings-nav-item[aria-current="page"] .workspace-icon { color:inherit; }
  .settings-nav-empty { margin:0;padding:12px 8px;color:var(--muted);font-size:13px;line-height:1.6; }
  .product-ui .product-settings-view { display:block;padding:0;background:var(--inspector-bg); }
  .product-ui .product-settings-sidebar { border-right:0;border-bottom:1px solid var(--line); }
  :is(.workspace-settings .settings-content,.product-settings-home) { width:100%;max-width:1040px;min-width:0;margin-inline:auto;padding:24px 28px 32px;scrollbar-width:thin; }
  .settings-page-head h2,.settings-content .settings-page-title,.product-ui .product-settings-view .product-page-heading h2 { margin:0;font-size:22px;line-height:1.3;font-weight:650;letter-spacing:-.02em; }
  .product-ui .product-settings-view .product-page-heading { margin:0 0 24px; }
  .product-ui .product-settings-view .product-page-heading p { margin-top:7px;font-size:13px;line-height:1.6;color:var(--muted); }
  .product-ui .product-settings-summary { margin:0 0 24px;padding:20px;border:1px solid var(--line);border-radius:var(--panel-radius);background:var(--surface);box-shadow:var(--card-shadow); }
  .product-settings-identity { display:flex;align-items:center;gap:12px; }
  .product-settings-identity > .workspace-icon { width:40px;height:40px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--muted); }
  .product-settings-identity > div { min-width:0; }
  .product-settings-identity p { margin:0;color:var(--muted);font-size:12px; }
  .product-settings-identity h3 { margin:2px 0 0;color:var(--ink);font-size:16px;font-weight:600;overflow-wrap:anywhere; }
  .product-ui .product-settings-boundary { margin:16px 0;color:var(--muted);font-size:13px;line-height:1.6; }
  .product-settings-shortcuts { display:flex;flex-wrap:wrap;gap:8px; }
  .product-ui .product-settings-shortcuts button { min-height:34px;padding:6px 10px;border:1px solid var(--control-line);border-radius:8px;background:var(--surface);color:var(--ink);font-size:13px; }
  .product-ui .product-settings-shortcuts button.primary { background:var(--primary);border-color:var(--primary);color:var(--primary-fg); }
  .product-ui .product-setting-groups section + section { margin-top:24px; }
  .product-ui .product-setting-groups h3 { margin:0 12px 8px;font-size:12px;line-height:1.4;font-weight:500;color:var(--muted); }
  .product-setting-card { overflow:hidden;border:1px solid var(--line);border-radius:var(--panel-radius);background:var(--surface);box-shadow:var(--card-shadow); }
  .product-ui .product-setting-groups button { width:100%;display:flex;align-items:center;gap:12px;min-height:64px;padding:11px 14px;border:0;border-radius:0;background:var(--surface);color:var(--ink);font-size:13px;line-height:1.45;text-align:start; }
  .product-ui .product-setting-groups button + button { border-top:1px solid var(--line); }
  .product-ui .product-setting-groups button .workspace-icon:first-child { width:28px;height:28px;padding:5px;border-radius:7px;background:var(--panel);color:var(--muted); }
  .product-ui .product-setting-groups button .workspace-icon:last-child { width:14px;height:14px;padding:0;margin-left:auto;background:transparent;color:var(--muted); }
  .product-setting-copy { display:grid;gap:3px;min-width:0; }
  .product-setting-copy strong { font-size:13px;font-weight:550; }
  .product-setting-copy small { color:var(--muted);font-size:12px;line-height:1.5; }
  .product-ui .product-setting-groups button:focus-visible { outline-offset:-3px; }
  @media(hover:hover) {
    .product-ui .settings-nav-item:hover:not([aria-current="page"]),.product-ui .product-setting-groups button:hover,.product-ui .product-settings-shortcuts button:hover:not(.primary) { background:var(--hover); }
    .product-ui .product-settings-shortcuts button.primary:hover { background:var(--primary-hover); }
  }
  @media(min-width:1021px) {
    #app[data-view=settings] > .main { grid-template-columns:var(--settings-sidebar-width) minmax(0,1fr);background:var(--inspector-bg); }
    #app[data-view=settings] > .main > .workspace-toolbar { grid-area:1 / 2;height:var(--toolbar-height);padding-inline:24px calc(24px + var(--desktop-controls-inset)); }
    .product-ui .product-settings-view:not([hidden]) { display:contents; }
    .product-ui .product-settings-sidebar { grid-area:1 / 1 / 3;min-height:0;overflow-y:auto;border-right:1px solid var(--line);border-bottom:0; }
    .product-settings-home { grid-area:2 / 2;min-height:0;overflow-y:auto;scrollbar-gutter:stable both-edges; }
  }
  @media(max-width:1020px) {
    .product-ui .product-settings-sidebar nav { display:none; }
    .product-ui .product-settings-sidebar .settings-nav-head { border-bottom:0; }
    .product-ui .product-settings-sidebar .settings-nav-empty { display:none; }
  }
  @media(max-width:680px) {
    .product-ui :is(input,textarea,select) { font-size:16px; }
    .product-ui .settings-nav-item { min-height:44px; }
    .product-ui .settings-nav-search { min-height:44px; }
    .product-ui .settings-nav-search input { font-size:16px; }
    :is(.workspace-settings .settings-content,.product-settings-home) { padding:16px 16px max(24px,env(safe-area-inset-bottom)); }
    .product-ui .product-settings-shortcuts button { min-height:44px; }
  }
  @media(prefers-contrast:more) { .product-ui .settings-nav-sidebar { -webkit-backdrop-filter:none;backdrop-filter:none; } }
`;

export const productRailStyle = String.raw`
  .product-rail { width:var(--rail-width);min-height:0;display:flex;flex-direction:column;align-items:center;gap:16px;padding:12px 8px;border-right:1px solid var(--line);background:var(--rail-bg);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3); }
  .product-profile { display:grid;place-items:center;flex:none;width:36px;height:36px;padding:3px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);box-shadow:var(--card-shadow);text-decoration:none; }
  .product-profile .kada-brand-mark { width:28px;height:28px; }
  .product-rail-main { flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding:0;overflow-y:auto; }
  .product-rail-bottom { flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding-top:10px;border-top:1px solid var(--line); }
  .product-nav-button { display:grid;place-items:center;position:relative;flex:none;width:38px;height:38px;padding:9px;border:0;border-radius:9px;background:transparent;color:var(--muted);text-decoration:none; }
  .product-ui .product-nav-button .workspace-icon { width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round; }
  .product-nav-button[aria-current],.product-profile[aria-current] { background:var(--brand-soft);color:var(--brand-ink); }
  .product-nav-label { position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%); }
  .product-nav-button[data-unread]:not([data-unread="0"])::after { content:"";position:absolute;right:5px;top:5px;width:5px;height:5px;border-radius:50%;background:var(--brand); }
  .product-nav-button,.product-profile { transition:background .15s ease,color .15s ease; }
  .product-nav-button:focus-visible,.product-profile:focus-visible { outline-offset:-2px; }
  @media(hover:hover) { .product-nav-button:hover:not([aria-current]),.product-profile:hover:not([aria-current]) { background:var(--hover);color:var(--ink); } }
  .product-nav-button:focus-visible:not([aria-current]),.product-profile:focus-visible:not([aria-current]) { background:var(--hover);color:var(--ink); }
  @media(min-width:681px) {
    .product-rail { -webkit-app-region:drag; }
    .product-rail > *, .product-rail :is(button,a,input,select,textarea,summary,label,[role="tab"],[tabindex]) { -webkit-app-region:no-drag; }
  }
  @media(max-width:680px) { .product-rail { display:none; } }
`;
