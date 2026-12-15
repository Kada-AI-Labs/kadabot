// Shared presentation from Kada's existing Amuse-derived workspace pages
// (a71da98873f0, Apache-2.0); settings rows retain their original contract.
export const webPrimitives = String.raw`
  .board-empty,.product-page-empty,#notices .feed-empty,#followups-view .followups-empty {
    display:grid;align-content:center;justify-items:center;text-align:center;min-height:320px;
    gap:var(--space-heading);padding:48px 24px;border:1px solid var(--line);border-radius:14px;
    background:var(--surface);box-shadow:var(--card-shadow);overflow-wrap:anywhere;
  }
  .product-page-empty { grid-column:1 / -1; }
  .board-empty > span,.product-empty-icon,#notices .feed-empty-icon,#followups-view .followups-empty-icon {
    display:grid;place-items:center;width:48px;height:48px;border:1px solid var(--line);
    border-radius:12px;background:var(--panel);color:var(--muted);font-size:var(--font-hero);line-height:var(--line-hero);
  }
  #notices .feed-empty-icon svg { width:22px;height:22px; }
  .board-empty .workspace-icon,.product-empty-icon svg,#followups-view .followups-empty-icon svg { width:22px;height:22px; }
  .board-empty p,.product-page-empty h3,#notices .feed-empty h3,#followups-view .followups-empty strong {
    margin:var(--space-label) 0 0;font-size:var(--font-section);line-height:var(--line-section);font-weight:600;
  }
  .board-empty small,.product-page-empty p,#notices .feed-empty p,#followups-view .followups-empty p {
    max-width:380px;color:var(--muted);font-size:var(--font-control);line-height:var(--line-control);
  }
  :is(.overview-heading,.product-page-heading,.followups-heading) h2 {
    margin:0;font-size:var(--font-title);line-height:var(--line-title);font-weight:650;letter-spacing:-.02em;
  }
  .viewer-source,.followup-badge,.rule-status {
    display:inline-flex;align-items:center;flex:none;gap:var(--space-label);min-height:20px;
    padding:2px var(--space-heading);border:1px solid var(--line);border-radius:999px;
    background:var(--panel);color:var(--muted);font-size:var(--font-caption);line-height:var(--line-caption);
  }
`;
