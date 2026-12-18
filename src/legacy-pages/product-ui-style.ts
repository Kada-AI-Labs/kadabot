import { settingsFrameStyle } from '../settings-frame.js';
import { brandIconStyle } from '../brand-icons.js';
// Sequoia product chrome retains the adapted Amuse AppShell controls.
export const productThemeStyle = String.raw`
  body.product-ui {
    color:var(--ink);background:var(--surface);font:var(--font-body)/var(--line-body) var(--ui-font);font-variant-numeric:tabular-nums;padding:0;margin:0;-webkit-font-smoothing:antialiased;
  }
  .product-ui :is(button,input,textarea,select) { font-family:var(--ui-font); }
  .product-ui :is(input,textarea,select) { background:var(--surface); }
  .product-ui .settings-nav-sidebar { min-width:0;padding:0;background:var(--sidebar);border-right:1px solid var(--line);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3); }
  .settings-nav-head { position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;min-height:var(--toolbar-height);padding:8px 10px;border-bottom:1px solid var(--line);background:var(--sidebar); }
  .settings-nav-sidebar > nav { padding:12px 10px 18px; }
  .settings-nav-sidebar > .settings-nav-empty { margin-inline:10px; }
  .product-ui .settings-nav-search { display:flex;align-items:center;gap:7px;flex:1;min-width:0;min-height:32px;padding:5px 9px;margin:0;border:1px solid var(--line);border-radius:var(--settings-radius-control);background:var(--surface);color:var(--muted);box-shadow:none; }
  .product-ui .settings-nav-search > .workspace-icon { width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round; }
  .product-ui .settings-nav-search input { min-width:0;min-height:0 !important;width:100%;margin:0 !important;padding:0 !important;border:0 !important;border-radius:0 !important;background:transparent !important;font-size:var(--font-control);line-height:var(--line-control);box-shadow:none !important; }
  .product-ui .settings-nav-search input:focus-visible { outline:none; }
  .product-ui .settings-nav-search input::placeholder { color:var(--muted);opacity:1; }
  .settings-nav-search:focus-within { outline:2px solid var(--focus);outline-offset:1px; }
  .product-ui .settings-nav-sidebar section + section { margin-top:18px; }
  .product-ui .settings-nav-sidebar h3 { margin:0 8px 5px;color:var(--muted);font-size:var(--font-caption);font-weight:600;line-height:var(--line-caption); }
  .product-ui .settings-nav-item { display:flex;align-items:center;gap:8px;width:100%;min-height:32px;margin:0;padding:6px 9px;border:0;border-radius:6px;background:transparent;color:var(--muted);font-size:var(--font-control);line-height:var(--line-control);text-align:start;text-decoration:none; }
  .product-ui .settings-nav-item .workspace-icon { flex:none;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;color:var(--muted); }
  .product-ui .settings-nav-item span { min-width:0;overflow-wrap:anywhere; }
  .product-ui .settings-nav-item[aria-current="page"] { background:var(--brand-soft);color:var(--brand-ink);font-weight:550; }
  .product-ui .settings-nav-item[aria-current="page"] .workspace-icon { color:inherit; }
  .settings-nav-empty { margin:0;padding:12px 8px;color:var(--muted);font-size:var(--font-control);line-height:var(--line-control); }
  .product-ui .product-settings-view { display:block;padding:0;background:var(--inspector-bg); }
  .product-ui .product-settings-sidebar { border-right:0;border-bottom:1px solid var(--line); }

  .product-ui .product-settings-summary { margin:0 0 var(--settings-group-gap);padding:0 0 20px;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none; }
  .product-settings-identity { display:flex;align-items:center;gap:12px; }
  .product-settings-identity > .workspace-icon { width:var(--settings-tile-size);height:var(--settings-tile-size);padding:calc((var(--settings-tile-size) - var(--settings-glyph-size) - 2px) / 2);border:1px solid var(--line);border-radius:var(--settings-radius-control);background:var(--panel);color:var(--muted); }
  .product-settings-identity > div { min-width:0; }
  .product-settings-identity p { margin:0;color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption); }
  .product-settings-identity h3 { margin:2px 0 0;color:var(--ink);font-size:var(--font-section);line-height:var(--line-section);font-weight:600;overflow-wrap:anywhere; }
  .product-ui .product-settings-boundary { margin:16px 0;color:var(--muted);font-size:var(--font-control);line-height:var(--line-control); }
  .product-settings-shortcuts { display:flex;flex-wrap:wrap;gap:8px; }
  .product-ui .product-settings-shortcuts button { min-height:32px;padding:5px 11px;border:1px solid var(--control-line);border-radius:var(--settings-radius-control);background:var(--surface);color:var(--ink);font-size:var(--font-control);line-height:var(--line-control); }
  .product-ui .product-settings-shortcuts button.primary { background:var(--primary);border-color:var(--primary);color:var(--primary-fg); }
  .product-ui .product-setting-groups section + section { margin-top:var(--settings-group-gap); }
  .product-ui .product-setting-groups h3 { margin:0;padding:0 0 10px;border-bottom:1px solid var(--line);font-size:var(--font-caption);line-height:var(--line-caption);font-weight:600;color:var(--muted); }
  .product-setting-card { overflow:visible;border:0;border-radius:0;background:transparent;box-shadow:none; }
  .product-ui .product-setting-groups button { width:100%;display:flex;align-items:center;gap:var(--settings-row-gap);min-height:var(--settings-row-height);padding:14px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;color:var(--ink);font-size:var(--settings-font-control);line-height:var(--settings-line-body);text-align:start; }
  .product-ui .product-setting-groups button .workspace-icon:first-child { width:var(--settings-tile-size);height:var(--settings-tile-size);padding:calc((var(--settings-tile-size) - var(--settings-glyph-size) - 2px) / 2);border:1px solid var(--line);border-radius:var(--settings-radius-control);background:var(--panel);color:var(--muted); }
  .product-ui .product-setting-groups button .workspace-icon:last-child { width:14px;height:14px;padding:0;margin-left:auto;background:transparent;color:var(--muted); }
  .product-setting-copy { display:grid;gap:var(--settings-space-1);min-width:0; }
  .product-setting-copy strong { font-size:var(--font-control);line-height:var(--line-control);font-weight:550; }
  .product-setting-copy small { color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption); }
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
    .product-ui :is(input,textarea,select) { font-size:var(--font-section);line-height:var(--line-section); }
    .product-ui .settings-nav-item { min-height:44px; }
    .product-ui .settings-nav-search { min-height:44px; }
    .product-ui .settings-nav-search input { font-size:var(--font-section);line-height:var(--line-section); }

    .product-ui .product-settings-shortcuts button { min-height:44px; }
  }
  @media(prefers-contrast:more) { .product-ui .settings-nav-sidebar { -webkit-backdrop-filter:none;backdrop-filter:none; } }
  ${settingsFrameStyle}
  ${brandIconStyle}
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
