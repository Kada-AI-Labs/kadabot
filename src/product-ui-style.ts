// Sequoia product chrome retains the adapted Amuse AppShell controls.
export const productThemeStyle = String.raw`
  body.product-ui {
    --window-gutter:0px;--window-block-gutter:0px;--window-radius:0px;--panel-radius:12px;--control-radius:8px;
    color:var(--ink);background:var(--surface);font:14.5px/1.62 var(--ui-font);font-variant-numeric:tabular-nums;padding:0;margin:0;-webkit-font-smoothing:antialiased;
  }
  .product-ui :is(button,input,textarea,select) { font-family:var(--ui-font); }
  .product-ui :is(input,textarea,select) { background:var(--surface); }
  .product-ui .product-settings-view { padding:28px 32px 40px;background:var(--inspector-bg); }
  .product-ui .product-settings-view .product-page-heading { width:min(100%,680px);margin:0 auto 24px; }
  .product-ui .product-settings-view .product-page-heading h2 { font-size:22px;line-height:1.3;font-weight:650;letter-spacing:-.02em; }
  .product-ui .product-settings-view .product-page-heading p { margin-top:7px;font-size:13px;line-height:1.6;color:var(--muted); }
  .product-ui .product-setting-groups { width:min(100%,680px);margin:auto; }
  .product-ui .product-setting-groups section + section { margin-top:24px; }
  .product-ui .product-setting-groups h3 { margin:0 12px 8px;font-size:12px;line-height:1.4;font-weight:500;color:var(--muted); }
  .product-setting-card { overflow:hidden;border:1px solid var(--line);border-radius:var(--panel-radius);background:var(--surface);box-shadow:var(--card-shadow); }
  .product-ui .product-setting-groups button { width:100%;display:flex;align-items:center;gap:12px;min-height:48px;padding:9px 14px;border:0;border-radius:0;background:var(--surface);color:var(--ink);font-size:13px;line-height:1.45;text-align:start; }
  .product-ui .product-setting-groups button + button { border-top:1px solid var(--line); }
  .product-ui .product-setting-groups button .workspace-icon:first-child { width:28px;height:28px;padding:5px;border-radius:7px;background:var(--panel);color:var(--muted); }
  .product-ui .product-setting-groups button .workspace-icon:last-child { width:14px;height:14px;padding:0;margin-left:auto;background:transparent;color:var(--muted); }
  .product-ui .product-setting-groups button:focus-visible { outline-offset:-3px; }
  @media(hover:hover) { .product-ui .product-setting-groups button:hover { background:var(--hover); } }
  @media(max-width:680px) {
    .product-ui :is(input,textarea,select) { font-size:16px; }
    .product-ui .product-settings-view { padding:20px 16px 30px; }
  }
`;

export const productRailStyle = String.raw`
  .product-rail { min-height:0;display:flex;flex-direction:column;align-items:center;gap:16px;padding:12px 8px;border-right:1px solid var(--line);background:var(--rail-bg);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3); }
  .product-profile { display:grid;place-items:center;flex:none;width:36px;height:36px;padding:3px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);box-shadow:var(--card-shadow);text-decoration:none; }
  .product-profile .kada-brand-mark { width:28px;height:28px; }
  .product-rail-main { flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding:0;overflow-y:auto; }
  .product-rail-bottom { flex:none;padding-top:10px; }
  .product-nav-button { display:grid;place-items:center;position:relative;flex:none;width:38px;height:38px;padding:9px;border:0;border-radius:9px;background:transparent;color:var(--muted);text-decoration:none; }
  .product-ui .product-nav-button .workspace-icon { width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round; }
  .product-nav-button[aria-current],.product-profile[aria-current] { background:var(--brand-soft);color:var(--brand-ink); }
  .product-nav-label { position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%); }
  .product-nav-button[data-unread]:not([data-unread="0"])::after { content:"";position:absolute;right:5px;top:5px;width:5px;height:5px;border-radius:50%;background:var(--brand); }
  .product-rail-separator { width:28px;height:1px;background:var(--line);margin:4px 0;flex:none; }
  .product-nav-button:focus-visible,.product-profile:focus-visible { outline-offset:-2px; }
  @media(hover:hover) { .product-nav-button:hover:not([aria-current]),.product-profile:hover:not([aria-current]) { background:var(--hover);color:var(--ink); } }
  @media(max-width:680px) { .product-rail { display:none; } }
`;
