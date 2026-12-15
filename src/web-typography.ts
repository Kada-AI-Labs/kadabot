// Kada's shared UI roles extend the existing settings contract; no downloaded fonts.
export const webTypography = String.raw`
  :root {
    --ui-font:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Noto Sans SC","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;
    --mono-font:ui-monospace,"SFMono-Regular","Cascadia Mono",Menlo,Consolas,monospace;
    --font-caption:12px; --font-control:13px; --font-body:14px; --font-section:16px; --font-title:22px;
    --font-display:26px; --font-hero:32px; --font-glyph:20px; --font-hidden:0;
    --line-caption:18px; --line-control:20px; --line-body:20px; --line-prose:24px;
    --line-section:24px; --line-title:28px; --line-display:32px; --line-hero:40px; --line-glyph:1; --line-solid:1;
    --space-label:4px; --space-heading:8px; --space-row:12px; --space-section:16px; --space-group:24px;
  }
  :where(code,kbd,samp,pre) { font-family:var(--mono-font);font-size:var(--font-control);line-height:var(--line-control); }
  :where(small) { font-size:var(--font-caption);line-height:var(--line-caption); }
  :where(h1,h2) { font-size:var(--font-title);line-height:var(--line-title); }
  :where(h3,h4,h5,h6) { font-size:var(--font-section);line-height:var(--line-section); }
  :where(table,output,time) { font-variant-numeric:tabular-nums; }
`;
