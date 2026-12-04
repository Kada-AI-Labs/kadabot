// Light product language follows the supplied Muse screens and retained Amuse AppShell.
export const productThemeStyle = String.raw`
  body.product-ui {
    --ui-font:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei UI",system-ui,sans-serif;
    --ink:#171717;--muted:#686b70;--line:#e8e8e8;--control-line:#dedee0;
    --surface:#fff;--window-surface:#fff;--sidebar:#fcfcfc;--toolbar:#fff;--panel:#f6f6f6;
    --selected:#f0f0f0;--tint:#ededed;--hover:#f5f5f5;--brand-selection:#f0f0f0;
    --link:#0866c9;--primary:#242424;--primary-hover:#404040;--focus:#6b86a2;
    --window-gutter:0px;--window-block-gutter:0px;--window-radius:0px;--panel-radius:14px;--control-radius:10px;
    color:var(--ink);background:var(--surface);font:16px/1.65 var(--ui-font);padding:0;margin:0;-webkit-font-smoothing:antialiased;
  }
  .product-ui :is(button,input,textarea,select) { font-family:var(--ui-font); }
`;

export const productRailStyle = String.raw`
  .product-rail { min-height:0;display:flex;flex-direction:column;align-items:center;padding:14px 10px;border-right:1px solid var(--line);background:var(--sidebar); }
  .product-profile { display:grid;place-items:center;flex:none;width:44px;height:44px;padding:4px;border:0;border-radius:50%;background:var(--surface);color:var(--ink);box-shadow:0 2px 12px #0000000a;text-decoration:none; }
  .product-profile .kada-brand-mark { width:36px;height:36px; }
  .product-rail-main { flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;width:100%;padding:18px 0;overflow-y:auto; }
  .product-rail-bottom { flex:none;padding-top:10px; }
  .product-nav-button { display:grid;place-items:center;position:relative;flex:none;width:44px;height:44px;padding:10px;border:0;border-radius:50%;background:transparent;color:var(--ink);text-decoration:none; }
  .product-ui .product-nav-button .workspace-icon { width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round; }
  .product-nav-button[aria-current],.product-profile[aria-current] { background:var(--selected); }
  .product-nav-label { position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%); }
  .product-nav-button[data-unread]:not([data-unread="0"])::after { content:"";position:absolute;right:7px;top:7px;width:6px;height:6px;border-radius:50%;background:var(--accent-action); }
  .product-rail-separator { width:28px;height:1px;background:var(--line);margin:4px 0;flex:none; }
  @media(hover:hover) { .product-nav-button:hover,.product-profile:hover { background:var(--hover); } }
  @media(max-width:680px) { .product-rail { display:none; } }
`;
