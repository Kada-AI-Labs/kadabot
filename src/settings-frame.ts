// Kada settings layout contract. Grouped rows / split panes adapt the existing
// rakazo@e64d732, OpenMausBot@3aec210 and Amuse@a71da98873f0 patterns (Apache-2.0).
export const settingsFrameStyle = String.raw`
  :root {
    --settings-space-1:4px; --settings-space-2:8px; --settings-space-3:12px;
    --settings-space-4:16px; --settings-space-5:20px; --settings-space-6:24px; --settings-space-8:32px;
    --settings-font-caption:var(--font-caption); --settings-font-control:var(--font-control); --settings-font-body:var(--font-body);
    --settings-font-section:var(--font-section); --settings-font-title:var(--font-title); --settings-font-kpi:var(--font-title);
    --settings-line-caption:var(--line-caption); --settings-line-body:var(--line-body); --settings-line-title:var(--line-title);
    --settings-radius-control:7px; --settings-radius-card:0px; --settings-radius-pill:999px;
    --settings-toolbar-height:48px; --settings-reading-width:740px; --settings-content-width:none;
    --settings-content-top:24px; --settings-content-inline:36px; --settings-content-bottom:40px;
    --settings-section-gap:20px; --settings-card-padding:18px; --settings-kpi-gap:12px;
    --settings-heading-gap:0px; --settings-group-gap:34px;
    --settings-row-height:52px; --settings-row-padding:14px; --settings-row-gap:12px;
    --settings-tile-size:32px; --settings-glyph-size:20px; --settings-disclosure-size:16px;
    --settings-control-height:32px; --settings-badge-height:20px;
    --settings-key-column:160px;
    --settings-list-width:272px; --settings-list-padding:16px; --settings-list-min-height:260px;
    --settings-nav-height:32px; --settings-nav-icon:16px; --settings-nav-group-gap:24px;
    --settings-selection-width:2px; --settings-empty-height:220px;
  }
  :is(.workspace-settings .settings-content,.product-settings-home) {
    width:100%;max-width:var(--settings-reading-width);min-width:0;margin-inline:auto;
    padding:var(--settings-content-top) var(--settings-content-inline) var(--settings-content-bottom);
    font-size:var(--settings-font-body);line-height:var(--settings-line-body);
  }
  .workspace-settings .settings-content:has(.settings-master-detail:not([data-empty="true"])),
  .workspace-settings .settings-content:has(.settings-split):not(:has(.settings-master-detail[data-empty="true"])) {
    max-width:var(--settings-content-width);padding-inline:0;padding-bottom:0;
  }
  .workspace-settings .settings-content:has(.settings-master-detail:not([data-empty="true"])) .settings-page-head,
  .workspace-settings .settings-content:has(.settings-split):not(:has(.settings-master-detail[data-empty="true"])) .settings-page-head { padding-inline:var(--settings-content-inline); }
  .workspace-settings .settings-content { display:flex;flex-direction:column;gap:var(--settings-section-gap);min-height:calc(100dvh - var(--settings-toolbar-height));flex:1 0 auto; }
  body.workspace-settings :is(.kada-titlebar,.workspace-toolbar) { height:var(--settings-toolbar-height);min-height:var(--settings-toolbar-height);padding-block:0;flex-wrap:nowrap; }
  .settings-content > .settings-stack { display:flex;flex-direction:column;gap:var(--settings-group-gap);flex:1;min-width:0; }
  .settings-stack > .settings-section { display:flex;flex-direction:column;gap:var(--settings-heading-gap);flex:1;min-width:0; }
  .settings-stack > .settings-section > :is(h2,h3,h4,header) { margin-block:0; }
  .settings-content > :is(.settings-stack,#settings:not(.settings-split)) { display:flex;flex-direction:column;gap:var(--settings-group-gap);flex:1;min-width:0; }
  .settings-content > :is(.settings-stack,#settings:not(.settings-split)):has(> .settings-page-head) { gap:var(--settings-section-gap); }
  .settings-content .settings-stack { width:100%;max-width:none;margin:0;padding:0;border:0;background:transparent; }
  .settings-content .settings-page-head,.product-settings-home > .product-page-heading {
    display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;
    gap:var(--settings-space-3) var(--settings-space-4);margin:0;flex:none;min-width:0;
  }
  .settings-page-head > div:first-child,.product-settings-home > .product-page-heading > div { min-width:0;flex:1 1 240px; }
  .settings-page-head :is(h1,h2,.settings-page-title),.product-settings-home > .product-page-heading h2 {
    margin:0;font-size:var(--settings-font-title);line-height:var(--settings-line-title);font-weight:640;letter-spacing:-0.025em;
  }
  .settings-page-head :is(p,.settings-subtitle),.product-settings-home > .product-page-heading p {
    margin:var(--settings-space-1) 0 0;color:var(--muted);font-size:var(--settings-font-control);line-height:var(--settings-line-body);overflow-wrap:anywhere;
  }
  .settings-page-head > :is(.actions,.toolbar,.login-actions,.page-actions),.settings-page-head > button {
    flex:0 0 auto;margin:0 0 0 auto;align-self:baseline;
  }
  .settings-page-head :is(.actions,.toolbar,.login-actions,.page-actions) { display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--settings-space-2);padding:0; }
  .workspace-settings .settings-page-head :is(button,a.primary) { display:inline-block;height:var(--settings-control-height);min-height:var(--settings-control-height);padding-block:0;white-space:nowrap; }
  .workspace-settings .settings-page-head button > .workspace-icon { display:inline-block;width:var(--settings-disclosure-size);height:var(--settings-disclosure-size);margin-inline-end:var(--settings-space-1);vertical-align:-3px; }
  .product-settings-home > .product-page-heading { margin-bottom:var(--settings-section-gap); }
  .workspace-settings :is(button:not([role=switch]),a.primary,input:not([type=checkbox],[type=radio],[type=file]),select):where(:not(.c1-row,.settings-row)) {
    min-height:var(--settings-control-height);font-size:var(--settings-font-control);line-height:var(--settings-line-body);
  }
  .workspace-settings .settings-content .c1-search-bar { min-height:var(--settings-control-height); }
  .workspace-settings .settings-content :is(input:not([type=checkbox],[type=radio],[type=file]),select,textarea) { min-height:var(--settings-control-height);border:1px solid transparent;border-radius:var(--settings-radius-control);background-color:var(--panel);box-shadow:none;transition:background-color .12s ease,border-color .12s ease; }
  .workspace-settings .settings-content :is(input:not([type=checkbox],[type=radio],[type=file]),select,textarea):focus { border-color:var(--brand);background-color:var(--surface); }
  .workspace-settings :where(button:not([role=switch]),a.primary):where(:not(.c1-row,.settings-row)) { padding:calc((var(--settings-control-height) - var(--settings-line-body) - 2px) / 2) var(--settings-space-3);border-radius:var(--settings-radius-control); }
  .workspace-settings .settings-content button.primary { min-height:var(--settings-control-height);border-radius:var(--settings-radius-control);padding-inline:13px;box-shadow:none; }
  .settings-content .settings-kpis { display:flex;flex-wrap:wrap;align-items:center;gap:var(--settings-space-2) var(--settings-space-5);margin:0;padding:0 0 var(--settings-space-3);border-bottom:1px solid var(--line);flex:none; }
  .settings-content .settings-kpis > :is(div,button,.c1-surface) { display:inline-flex;align-items:baseline;gap:var(--settings-space-2);min-width:0;max-width:100%;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;text-align:start; }
  .settings-content .settings-kpis > :is(div,button,.c1-surface) > :first-child { min-width:0;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption);font-weight:500;overflow-wrap:anywhere; }
  .settings-content .settings-kpis > :is(div,button,.c1-surface) > :last-child { min-width:0;margin-top:0;color:var(--ink);font-size:var(--settings-font-control);line-height:var(--settings-line-caption);font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere; }
  .settings-content .settings-kpis > :is(div,button,.c1-surface) > :last-child small { color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption);font-weight:500; }
  .workspace-settings .settings-content .settings-kpis > button { min-height:28px;padding:3px 10px;border:1px solid var(--line);border-radius:var(--settings-radius-pill);background:var(--surface); }
  @media(hover:hover) { .workspace-settings .settings-content .settings-kpis > button:hover:not(:disabled) { background:var(--hover); } }
  .workspace-settings .settings-content .settings-kpis > :is(.has-pending,.has-issue) { padding:2px 9px;border-radius:var(--settings-radius-pill); }
  .workspace-settings .settings-content .settings-kpis > .has-pending { background:var(--amber-bg);color:var(--amber-ink); }
  .workspace-settings .settings-content .settings-kpis > .has-issue { background:var(--error-bg);color:var(--error); }
  .workspace-settings .settings-content .settings-kpis > :is(.has-pending,.has-issue) > :is(:first-child,:last-child) { color:inherit; }
  @media(hover:hover) {
    .workspace-settings .settings-content .settings-kpis > button.has-pending:hover:not(:disabled) { background:var(--amber-bg); }
    .workspace-settings .settings-content .settings-kpis > button.has-issue:hover:not(:disabled) { background:var(--error-bg); }
  }
  .settings-content .settings-surface { display:flex;flex-direction:column;flex:1;min-height:var(--settings-list-min-height);min-width:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible; }
  .settings-content .settings-surface:not(:has(.settings-split)):not(.settings-split) { flex:0 0 auto;min-height:auto; }
  .settings-content .settings-surface.settings-split,.settings-content .settings-surface:has(> .settings-split) { flex:1;min-height:clamp(420px,calc(100dvh - 200px),680px); }
  .settings-content .settings-surface > :is([role=tabpanel],.settings-split,.settings-list-body) { flex:1;min-width:0; }
  .settings-surface > .settings-panel { flex:1;min-width:0; }
  .settings-panel { display:flex;flex-direction:column; }
  .settings-panel > .settings-list-body { flex:1; }
  .settings-list-body { display:flex;flex-direction:column;min-height:0;overflow:auto; }
  :is(.settings-surface,.settings-list-body) > .settings-list-empty { flex:1; }
  .settings-surface > .settings-footer { margin-top:auto; }
  .settings-content .settings-split { display:grid;grid-template-columns:var(--settings-list-width) minmax(0,1fr);gap:0;flex:1;min-width:0;min-height:var(--settings-list-min-height);padding:0;border-radius:0; }
  .settings-split > .settings-list { display:flex;flex-direction:column;gap:0;min-width:0;min-height:0;margin:0;padding:0;border:0;border-inline-end:1px solid var(--line);border-radius:0;background:var(--inspector-bg);overflow:hidden;align-self:stretch; }
  .settings-list > :is(nav,ul,.settings-list-body) { display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;margin:0;padding:0;overflow:auto;list-style:none; }
  .settings-list > :is(nav,ul):empty { display:none; }
  .settings-list > .settings-list-tools { display:flex;flex-direction:column;flex:none;gap:var(--settings-space-2);min-width:0;max-width:100%;padding:var(--settings-list-padding);border-bottom:1px solid var(--line); }
  .settings-list-tools > .c1-search-bar { flex:none;height:var(--settings-control-height); }
  .settings-list-tools :is(input,.c1-search-bar) { width:100%;max-width:100%;min-width:0; }
  .settings-list-tools :is(.pages-filters,.filters) { display:flex;flex-wrap:wrap;gap:var(--settings-space-1);min-width:0; }
  .settings-list-tools button { flex:1 1 auto;min-width:0;white-space:normal; }
  .settings-content .settings-list-tools :is(.pages-filters,.filters) button { min-height:28px;padding:2px var(--settings-space-2);white-space:nowrap;font-size:var(--settings-font-caption); }
  .settings-content .settings-list :is(.settings-list-empty,.settings-empty) { flex:1;min-height:0;margin:0; }
  .settings-split > .settings-detail { display:flex;flex-direction:column;gap:var(--settings-section-gap);min-width:0;min-height:0;padding:28px 36px;border:0;border-radius:0;background:var(--surface);overflow:auto; }
  .settings-detail > .settings-empty { flex:1; }
  .workspace-settings .settings-content :is(.c1-surface,.settings-card) { border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible; }
  .workspace-settings .c1-row,.workspace-settings .settings-row {
    display:flex;align-items:center;gap:var(--settings-row-gap);min-height:var(--settings-row-height);
    padding:var(--settings-row-padding) 0;height:auto;border-bottom:1px solid var(--line);background:transparent;
    font-size:var(--settings-font-control);line-height:var(--settings-line-body);
  }
  .settings-row > :is(.c1-row-copy,.channel-copy),.c1-row > .c1-row-copy { flex:1;min-width:0; }
  .workspace-settings .c1-row-copy :is(strong,label),.workspace-settings .settings-row strong { font-size:var(--settings-font-body);line-height:var(--settings-line-body);font-weight:560; }
  .workspace-settings .c1-row-copy small,.settings-row :is(small,.channel-meta) { display:block;margin-top:var(--settings-space-1);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption);overflow-wrap:anywhere; }
  .workspace-settings .settings-content .kv-row { display:grid;grid-template-columns:var(--settings-key-column) minmax(0,1fr);align-items:baseline;gap:var(--settings-row-gap); }
  .workspace-settings .kv-row > :last-child { min-width:0;text-align:end;overflow-wrap:anywhere; }
  .workspace-settings :is(.c1-hero-icon,.channel-tile,.lead-tile,.settings-empty-icon,.provider-brand,.settings-tile) { flex:none;width:var(--settings-tile-size);height:var(--settings-tile-size);border:1px solid var(--line);border-radius:var(--settings-radius-control);background:var(--panel);color:var(--muted); }
  .workspace-settings :is(.c1-hero-icon,.channel-tile,.lead-tile,.settings-empty-icon,.provider-brand,.settings-tile) svg { width:var(--settings-glyph-size);height:var(--settings-glyph-size); }
  .workspace-settings .settings-empty-icon svg.workspace-icon { fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round; }
  .workspace-settings .provider-brand.settings-inline-brand { width:var(--settings-glyph-size);height:var(--settings-glyph-size);border:0;background:transparent; }
  .workspace-settings .settings-badge { display:inline-flex;align-items:center;gap:var(--settings-space-1);min-height:var(--settings-badge-height);padding:0 var(--settings-space-2);border:1px solid var(--line);border-radius:var(--settings-radius-pill);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption); }
  .settings-empty,.settings-list-empty,.settings-content :is(.settings-empty,.settings-list-empty) { display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--settings-space-2);min-height:var(--settings-empty-height);min-width:0;margin:0;padding:var(--settings-space-6);text-align:center;color:var(--muted);font-size:var(--settings-font-control);line-height:var(--settings-line-body);overflow-wrap:anywhere; }
  .settings-empty::before,.settings-list-empty::before { content:'';display:block;flex:none;width:var(--settings-tile-size);height:var(--settings-tile-size);border:1px solid var(--line);border-radius:var(--settings-radius-control);background:linear-gradient(var(--muted),var(--muted)) 9px 10px / 14px 1px no-repeat,linear-gradient(var(--muted),var(--muted)) 9px 15px / 14px 1px no-repeat,linear-gradient(var(--muted),var(--muted)) 9px 20px / 9px 1px no-repeat,var(--panel); }
  .settings-empty > .settings-empty-icon,.settings-list-empty > .settings-empty-icon { display:inline-grid;place-items:center;width:38px;height:38px;margin-bottom:4px;border:0;border-radius:9px;background:var(--panel);color:var(--muted); }
  .settings-empty > .settings-empty-icon svg,.settings-list-empty > .settings-empty-icon svg { width:22px;height:22px; }
  .settings-empty:has(> .settings-empty-icon)::before,.settings-list-empty:has(> .settings-empty-icon)::before { display:none; }
  .settings-empty :is(strong,h3),.settings-list-empty strong { margin:0;color:var(--ink);font-size:var(--settings-font-control);line-height:var(--settings-line-body);font-weight:600; }
  .settings-empty p,.settings-list-empty p { max-width:320px;margin:0;font-size:var(--settings-font-control);line-height:var(--settings-line-body);color:var(--muted); }
  .settings-empty button { flex:none; }
  /* Three task-driven archetypes share markup and one surface, without default dashboard chrome. */
  .settings-form-stack { width:100%;max-width:100%;display:flex;flex-direction:column;gap:var(--settings-group-gap);min-width:0; }
  .settings-content > .settings-stack:has(> :is(.settings-group,.settings-resource-list)) { flex:0 0 auto; }
  .settings-content .settings-group { display:flex;flex-direction:column;gap:var(--settings-heading-gap);flex:0 0 auto;min-width:0;margin:0; }
  .settings-group-head { display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:var(--settings-space-1) var(--settings-space-3);padding:0 0 10px 0;border-bottom:1px solid var(--line);min-width:0; }
  .settings-group-head h3 { margin:0;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption);font-weight:600; }
  .settings-group-meta { min-width:0;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption);font-variant-numeric:tabular-nums;overflow-wrap:anywhere; }
  .settings-group-surface { min-width:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible; }
  .workspace-settings .settings-content .settings-form-row { display:flex;align-items:center;gap:var(--settings-row-gap);min-height:52px;padding:14px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent; }
  .workspace-settings .settings-content .settings-link-row { display:flex;align-items:center;gap:var(--settings-row-gap);width:100%;min-height:52px;margin:0;padding:14px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent;color:var(--ink);text-align:start;font-weight:500;box-shadow:none;list-style:none; }
  .settings-link-row::-webkit-details-marker { display:none; }
  .settings-row-icon { display:inline-grid;place-items:center;flex:none;width:var(--settings-glyph-size);height:var(--settings-glyph-size);color:var(--muted); }
  .settings-row-icon > .brand-tile { width:100%;height:100%;border:0;border-radius:0;background:transparent; }
  .settings-row-icon svg { width:18px;height:18px; }
  .settings-row-value { min-width:0;max-width:50%;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-size:var(--settings-font-control);font-weight:450;white-space:nowrap; }
  .settings-row-chevron { display:inline-flex;flex:none;color:var(--muted);opacity:.7; }
  .settings-row-chevron svg { width:var(--settings-disclosure-size);height:var(--settings-disclosure-size); }
  details[open] > .settings-link-row .settings-row-chevron { rotate:90deg; }
  @media(hover:hover) { .workspace-settings .settings-content .settings-link-row:hover:not(:disabled):not([aria-disabled="true"]) { background:var(--hover); } }
  .workspace-settings .settings-content :is(.settings-group-surface,.settings-resource-surface) .c1-row-copy strong { font-size:var(--settings-font-body);line-height:var(--settings-line-body);font-weight:560; }
  .settings-group-footer { min-width:0;padding:var(--settings-space-3) 0;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption); }
  .settings-group-footer:has(> [hidden]:only-child) { display:none; }
  .settings-group-footnote { margin:8px 0 0;padding-inline:0;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--settings-line-caption); }
  .settings-resource-list { display:flex;flex-direction:column;flex:0 0 auto;min-width:0;margin:0; }
  .settings-resource-surface { flex:0 0 auto;min-width:0;min-height:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible; }
  .settings-resource-toolbar { display:flex;align-items:center;justify-content:space-between;gap:var(--settings-space-2);min-width:0;padding:10px 0;border-bottom:1px solid var(--line); }
  .settings-resource-tools { display:flex;align-items:center;justify-content:flex-end;gap:var(--settings-space-2);flex:1 1 auto;min-width:0; }
  .settings-resource-tools > select { flex:none;width:auto;max-width:100%; }
  .settings-resource-tools > .c1-search-bar { flex:1 1 160px;min-width:0;max-width:240px; }
  .settings-content :is(.settings-group-surface,.settings-resource-surface) :is(.settings-empty,.settings-list-empty) { flex:0 0 auto;min-height:0;padding:44px 24px; }
  .settings-content .settings-empty.settings-empty-card { flex:0 0 auto;min-height:0;gap:var(--settings-space-2);padding:44px 28px; }
  .settings-empty-card > strong { font-size:var(--settings-font-section);line-height:var(--line-section);font-weight:620;letter-spacing:-0.015em; }
  .settings-empty-card > p { max-width:380px;font-size:var(--settings-font-control);line-height:var(--settings-line-body); }
  .settings-empty-actions { display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:var(--settings-space-2);margin-top:var(--settings-space-3); }
  .workspace-settings .settings-content .settings-empty-actions button:not(.primary) { border-color:transparent;border-radius:var(--settings-radius-control);background:var(--panel);padding-inline:13px;font-weight:550; }
  .settings-content .settings-master-detail { display:flex;flex-direction:column;flex:1;min-width:0;min-height:0; }
  .settings-content .settings-master-detail > .settings-split { flex:1;min-height:clamp(460px,calc(100dvh - 190px),700px);border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none;overflow:hidden; }
  .settings-content .settings-master-detail .settings-split > :is(.settings-list,.settings-detail) { background:transparent; }
  .settings-content .settings-master-detail[data-empty="true"] { flex:0 0 auto; }
  .settings-master-detail[data-empty="true"] > .settings-split { display:none; }
  .settings-master-empty { display:none;min-width:0;width:100%;margin:0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none;overflow:visible; }
  .settings-master-detail[data-empty="true"] > .settings-master-empty { display:block; }
  .settings-a11y-only { position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;clip-path:inset(50%);overflow:hidden;white-space:nowrap; }
  .product-ui .settings-nav-head { height:var(--settings-toolbar-height);min-height:var(--settings-toolbar-height);padding:var(--settings-space-2) var(--settings-space-3); }
  .product-ui .settings-nav-search { border-color:var(--line);border-radius:var(--settings-radius-control);box-shadow:none; }
  .product-ui .settings-nav-search:focus-within { border-color:var(--brand); }
  .product-ui .settings-nav-sidebar > nav { padding:var(--settings-space-3); }
  .product-ui .settings-nav-sidebar section + section { margin-top:var(--settings-nav-group-gap); }
  .product-ui .settings-nav-item { position:relative;min-height:var(--settings-nav-height);gap:var(--settings-space-2);padding:6px 9px;border-radius:6px;color:var(--muted);font-size:var(--settings-font-control);line-height:var(--settings-line-body); }
  .product-ui .settings-nav-item .workspace-icon { width:var(--settings-nav-icon);height:var(--settings-nav-icon); }
  .product-ui .settings-nav-item[aria-current=page]::before { content:'';position:absolute;left:0;top:calc(50% - 8px);width:var(--settings-selection-width);height:16px;border-radius:2px;background:var(--brand); }
  @media(hover:hover) { .product-ui .settings-nav-item:hover:not([aria-current=page]) { background:var(--hover);color:var(--ink); } }
  @media(min-width:681px) {
    .workspace-settings.settings-shell .settings-window { display:flex;flex-direction:column; }
    body.workspace-settings .settings-content,.product-settings-home { height:calc(100dvh - var(--settings-toolbar-height));min-height:0;flex:1 1 auto;overflow-y:auto;scrollbar-gutter:stable; }
  }
  @media(min-width:1021px) {
    body.workspace-settings.settings-shell :is(.kada-titlebar,.workspace-toolbar) { border-bottom-color:transparent;background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none; }
    body.workspace-settings.settings-shell .kada-titlebar :is(h1,.pages-crumb,.pages-separator,.template-crumb,.template-separator,.teaching-crumb,.gmail-watch-crumb,.calendar-watch-crumb,.subscription-crumb,.team-crumb,.org-crumb,.org-separator) { display:none; }
  }
  @media(max-width:820px) {
    .settings-content .settings-split { grid-template-columns:minmax(0,1fr); }
    .settings-split > .settings-list { border-inline-end:0;border-bottom:1px solid var(--line);max-height:320px; }
    .settings-content .settings-master-detail > .settings-split { min-height:0; }
    .settings-resource-toolbar { flex-wrap:wrap; }
    .settings-resource-tools { flex-basis:100%;flex-wrap:wrap; }
    .settings-resource-tools > .c1-search-bar { max-width:none; }
  }
  @media(max-width:680px) {
    :root { --settings-content-top:16px;--settings-content-inline:16px;--settings-content-bottom:24px;--settings-toolbar-height:56px;--settings-control-height:44px;--settings-nav-height:44px;--settings-key-column:112px; }
    :is(.workspace-settings .settings-content,.product-settings-home) { padding-bottom:max(var(--settings-content-bottom),env(safe-area-inset-bottom)); }
    .workspace-settings .settings-content .settings-kpis > button,.settings-content .settings-list-tools :is(.pages-filters,.filters) button { min-height:var(--settings-control-height); }
    .settings-page-head > :is(.actions,.toolbar,.login-actions,.page-actions),.settings-page-head > button { flex-wrap:wrap;max-width:100%; }
    .settings-page-head > div:first-child { flex-basis:100%; }
    .workspace-settings .settings-page-head :is(button,a.primary) { height:auto;min-height:var(--settings-control-height); }
    .settings-split > .settings-detail { padding:var(--settings-space-4); }
    .workspace-settings :is(input:not([type=checkbox],[type=radio]),select,textarea) { font-size:var(--font-section);line-height:var(--line-section); }
    body.workspace-settings :is(.kada-titlebar,.workspace-toolbar) { display:flex;align-items:center;height:var(--settings-toolbar-height);min-height:var(--settings-toolbar-height);padding-block:0; }
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar):has(button,a) > :is(h1,p,.workspace-toolbar-actions,.pages-crumb,.pages-separator,.template-crumb,.template-separator,.teaching-crumb) { display:none; }
    .product-ui .settings-nav-head { height:var(--settings-toolbar-height);min-height:var(--settings-toolbar-height);padding-block:0; }
  }
`;
