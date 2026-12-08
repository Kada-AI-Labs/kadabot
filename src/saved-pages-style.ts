// UI adapted for Kada's Settings shell and theme tokens.
// rakazo@e64d732 (Apache-2.0): apps/web/src/pages/space/Artifacts.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (IndexPane / PreviewPane, search, filters and hairline rows).
// OpenMausBot@3aec210 (Apache-2.0): src/components/published-apps/PublishedAppsPage.tsx,
// src/components/published-apps/PublishedAppCard.tsx and src/components/SettingsPrimitives.tsx
// (status and visibility pills, version bar and preview frame).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (underline inspector tabs).
import { workspaceSettingsStyle } from './workspace-settings.js';

export const savedPagesStyle = String.raw`
${workspaceSettingsStyle}
  .workspace-settings .settings-window:has(.pages-header) {
    display: flex; flex-direction: column; min-width: 0; background: var(--inspector-bg, #f7f8fa);
  }
  body.workspace-settings .pages-header,
  body.workspace-settings .pages-header:has(> #settings-nav-toggle:not([hidden])) {
    position: sticky; inset-block-start: 0; z-index: 10;
    display: flex; align-items: center; flex-wrap: nowrap; gap: 8px;
  }
  .pages-header .settings-back { white-space: nowrap; }
  .pages-header :is(.pages-crumb, #project) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pages-crumb, .pages-separator { color: var(--muted, #556274); font-size: 12.5px; }
  .pages-crumb { font-weight: 500; }
  .pages-separator { opacity: .55; }
  .pages-header #project {
    flex: 0 1 auto; min-width: 0; max-width: 240px; margin: 0 0 0 auto; padding: 3px 10px;
    border: 1px solid var(--line, rgba(15,23,42,.09)); border-radius: 999px;
    background: var(--panel, #f3f5f8); color: var(--muted, #556274); font-size: 12px;
  }
  .pages-header #project:empty { display: none; }

  .pages-content {
    display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 14px; container-type: inline-size;
    color: var(--ink, #17202e); font-size: 13.5px;
  }
  .pages-content :is(h1,h2,h3,h4,p,pre) { margin: 0; overflow-wrap: anywhere; }
  .pages-content .muted { color: var(--muted, #556274); font-size: 12px; }
  .pages-content :is(h2,h3,h4) { font-size: 13px; font-weight: 650; }
  .pages-heading {
    display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 12px;
  }
  .pages-heading .muted { margin-top: 3px; font-size: 12.5px; }
  .pages-content .actions { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
  .pages-content .actions.pages-submit { justify-content: flex-end; }
  .pages-content button { min-height: 27px; padding: 3px 9px; font-size: 12px; }
  .pages-content .pages-heading button { min-height: 31px; padding-inline: 11px; font-size: 12.5px; }
  .pages-content :is(button,input):disabled { opacity: .55; cursor: not-allowed; }

  .pages-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .pages-kpis .c1-surface { padding: 11px 14px; border-radius: 11px; }
  .pages-kpis span { display: block; color: var(--muted, #556274); font-size: 11.5px; }
  .pages-kpis strong { display: block; min-height: 1.25em; margin-top: 2px; font-size: 18px; line-height: 1.25; font-weight: 650; }

  .pages-content #notice {
    padding: 8px 12px; border: 1px solid var(--brand-border, rgba(112,64,191,.24)); border-radius: 9px;
    background: var(--brand-soft, rgba(112,64,191,.09)); color: var(--brand-ink, #572da6); font-size: 12px;
  }
  .pages-content #notice.error {
    border-color: color-mix(in srgb, var(--error, #b42318) 22%, transparent);
    background: var(--error-bg, #feecec); color: var(--error, #b42318);
  }

  .pages-layout { display: grid; grid-template-columns: minmax(180px, min(30%, 224px)) minmax(0, 1fr); min-height: 430px; border-radius: 12px; }
  .pages-roster {
    min-width: 0; border-inline-end: 1px solid var(--line, rgba(15,23,42,.09)); background: var(--inspector-bg, #f7f8fa);
  }
  .pages-roster-header {
    display: grid; gap: 7px; padding: 10px 11px; border-bottom: 1px solid var(--line, rgba(15,23,42,.09));
  }
  .pages-roster .c1-search-bar {
    min-height: 29px; padding-inline: 8px; border: 1px solid var(--control-line, rgba(15,23,42,.14));
    border-radius: 8px; background: var(--surface, #fff);
  }
  .pages-roster .c1-search-bar input { font-size: 12px; }
  .pages-filters { display: flex; gap: 4px; }
  .pages-content .pages-filters button {
    flex: 1; min-height: 24px; padding: 2px 6px; border-color: var(--line, rgba(15,23,42,.09));
    border-radius: 999px; color: var(--muted, #556274); font-size: 11px; white-space: nowrap;
  }
  .pages-content .pages-filters button[aria-pressed=true], .pages-badge.accent {
    border-color: var(--brand-border, rgba(112,64,191,.24)); background: var(--brand-soft, rgba(112,64,191,.09));
    color: var(--brand-ink, #572da6);
  }
  .pages-filters button[aria-pressed=true] { font-weight: 600; }

  .pages-roster #catalog { max-height: min(65dvh, 540px); overflow: auto; }
  .pages-content #catalog .page-choice {
    width: 100%; min-height: 0; padding: 10px 12px; gap: 8px; align-items: flex-start;
    border: 0; border-bottom: 1px solid var(--line, rgba(15,23,42,.09)); border-inline-start: 2px solid transparent;
    border-radius: 0; background: transparent; text-align: start;
  }
  .pages-content #catalog .page-choice:hover:not(:disabled) { background: var(--hover); }
  .pages-content #catalog .page-choice[aria-current=true] {
    border-inline-start-color: var(--brand, #7040bf); background: var(--brand-soft, rgba(112,64,191,.09));
  }
  .page-choice[aria-current=true] strong { color: var(--brand-ink, #572da6); }
  .page-choice .c1-dot { margin-top: 6px; }
  .page-choice :is(strong,small) { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .page-choice strong { font-size: 13px; }
  .page-choice small { font-size: 11px; }
  .page-version, .pages-badge {
    display: inline-flex; align-items: center; flex: none; min-height: 19px; padding: 0 7px;
    border: 1px solid var(--line, rgba(15,23,42,.09)); border-radius: 999px;
    color: var(--muted, #556274); font-size: 11px; font-weight: 550; white-space: nowrap;
  }
  .page-version { background: var(--surface, #fff); }
  .pages-badge { background: var(--panel, #f3f5f8); }
  .pages-badge.mint {
    border-color: color-mix(in srgb, var(--mint-ink, #0f764b) 20%, transparent);
    background: var(--mint-bg, #e7f8ef); color: var(--mint-ink, #0f764b);
  }
  .pages-badge.warn, #data-pending {
    border-color: color-mix(in srgb, var(--amber-ink, #9a4d09) 28%, transparent);
    background: var(--amber-bg, #fef7e6); color: var(--amber-ink, #9a4d09);
  }

  .pages-inspector { min-width: 0; }
  .pages-empty { min-height: 430px; }
  .page-detail-heading {
    display: flex; align-items: flex-start; flex-wrap: wrap; gap: 10px; padding: 14px 16px 12px;
    border-bottom: 1px solid var(--line, rgba(15,23,42,.09));
  }
  .page-detail-heading .c1-hero-icon {
    width: 34px; height: 34px; border: 1px solid var(--line, rgba(15,23,42,.09));
    border-radius: 9px; color: var(--muted, #556274);
  }
  .page-detail-heading .c1-hero-icon svg { width: 16px; height: 16px; }
  .page-detail-copy { flex: 1 1 140px; min-width: 0; }
  .page-title-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
  .page-title-row #title { font-size: 15px; }
  .page-detail-heading #meta { margin-top: 2px; font-size: 11.5px; }
  .page-detail-heading .page-version-controls { margin-inline-start: auto; }
  .page-version-controls #version { min-height: 28px; padding-block: 2px; font-size: 12px; }

  .pages-tabs {
    display: flex; gap: 4px; overflow-x: auto; padding: 2px 16px 0;
    border-bottom: 1px solid var(--line, rgba(15,23,42,.09)); background: var(--inspector-bg, #f7f8fa);
  }
  .pages-content .pages-tabs button {
    display: inline-flex; align-items: center; flex: none; gap: 5px; min-height: 35px; padding: 0 9px;
    border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent;
    color: var(--muted, #556274); font-size: 12.5px; font-weight: 500; white-space: nowrap;
  }
  .pages-content .pages-tabs button:hover:not(:disabled), .pages-content .pages-tabs button[aria-selected=true] { color: var(--ink, #17202e); }
  .pages-content .pages-tabs button[aria-selected=true] { border-bottom-color: var(--brand, #7040bf); font-weight: 600; }
  .pages-content :is(.pages-tabs button,.page-choice,.pages-tab-panel):focus-visible { outline-offset: -3px; }
  .pages-tab-panel { display: grid; gap: 12px; padding: 14px 16px 16px; }

  .pages-preview, .pages-card, .pages-data-empty {
    min-width: 0; border: 1px solid var(--line, rgba(15,23,42,.09)); border-radius: 10px; background: var(--inspector-bg, #f7f8fa);
  }
  .pages-preview { overflow: hidden; }
  .pages-preview-bar {
    display: flex; align-items: center; gap: 10px; padding: 7px 11px;
    border-bottom: 1px solid var(--line, rgba(15,23,42,.09)); background: var(--surface, #fff);
    color: var(--muted, #556274); font-size: 11.5px;
  }
  .pages-preview-dots { display: flex; gap: 5px; }
  .pages-preview-dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--control-line, rgba(15,23,42,.14)); }
  #preview { display: block; width: 100%; height: 62dvh; min-height: 320px; border: 0; background: var(--surface, #fff); }
  .pages-preview-idle, .pages-data-empty { display: grid; place-items: center; align-content: center; padding: 16px; min-height: 126px; text-align: center; }
  .pages-data-empty { display: block; min-height: 0; padding-block: 24px; }
  #preview:not([hidden]) + .pages-preview-idle, #data-panel:not([hidden]) + .pages-data-empty { display: none; }

  #page-sharing > .c1-row { padding: 10px 13px; flex-wrap: wrap; }
  #page-sharing .c1-row-copy { flex-basis: 155px; }
  #page-sharing .actions { margin-inline-start: auto; }
  #share-link { display: block; margin-top: 3px; color: var(--link, #572da6); font-size: 12px; overflow-wrap: anywhere; }

  .pages-card { padding: 12px 13px; }
  #import-form { background: var(--surface, #fff); box-shadow: var(--card-shadow); }
  .pages-stack, .pages-form-grid { display: grid; gap: 9px; min-width: 0; }
  .pages-form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pages-full { grid-column: 1 / -1; }
  #delivery-context { white-space: pre-wrap; }
  :is(#delivery-search-status,#organization-meta,#organization-grants,#revisions,#data-meta):empty { display: none; }
  .pages-field { display: grid; gap: 3px; min-width: 0; color: var(--muted, #556274); font-size: 11.5px; font-weight: 550; }
  .pages-field-actions { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
  .pages-field-actions .pages-field { flex: 1 1 160px; }
  .pages-content :is(.pages-field, .review) :is(input, select, textarea) {
    width: 100%; min-height: 30px; font-size: 12.5px;
  }
  .pages-field textarea { min-height: 84px; resize: vertical; }
  .pages-switches {
    overflow: hidden; border: 1px solid var(--line, rgba(15,23,42,.09)); border-radius: 8px; background: var(--surface, #fff);
  }
  .pages-switch-row {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    min-height: 36px; padding: 5px 10px; font-size: 12px; cursor: pointer;
  }
  .pages-switch-row:not([hidden]) ~ .pages-switch-row { border-top: 1px solid var(--line, rgba(15,23,42,.09)); }
  .pages-subsection { border-top: 1px solid var(--line, rgba(15,23,42,.09)); padding-top: 9px; }
  .pages-card-heading { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
  .pages-card-heading strong { flex: 1 1 140px; min-width: 0; }
  .pages-content .review {
    display: grid; gap: 5px; min-width: 0; padding: 9px 12px; border: 1px solid var(--line, rgba(15,23,42,.09));
    border-radius: 9px; background: var(--surface, #fff); font-size: 12.5px; overflow-wrap: anywhere;
  }
  #comments .review { background: var(--inspector-bg, #f7f8fa); }
  .review :is(p,pre) { white-space: pre-wrap; }
  .review > button { justify-self: start; }

  #data-panel { padding-block-start: 0; }
  #data-panel > summary { min-height: 34px; padding: 7px 0; }
  #data-panel[open] > summary { margin-bottom: 9px; }
  .pages-content #data-value, .pages-content pre {
    min-height: 112px; padding: 8px 10px; border: 1px solid var(--control-line, rgba(15,23,42,.14)); border-radius: 8px;
    background: var(--surface, #fff); color: var(--ink, #17202e);
    font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: pre-wrap;
  }
  .pages-content pre { min-height: 0; }

  @container (max-width: 660px) {
    .pages-layout { grid-template-columns: minmax(0, 1fr); align-content: start; }
    .pages-roster { border-inline-end: 0; border-bottom: 1px solid var(--line, rgba(15,23,42,.09)); }
    .pages-roster #catalog { max-height: 220px; }
    .pages-empty { min-height: 240px; }
  }
  @container (max-width: 460px) {
    .pages-form-grid { grid-template-columns: minmax(0, 1fr); }
    .pages-kpis { gap: 6px; }
    .pages-kpis .c1-surface { padding-inline: 9px; }
    .pages-tab-panel { padding: 12px; }
  }
  @media (max-width: 680px) {
    .pages-header #project { max-width: 25%; }
    .pages-content :is(button,.pages-switch-row,.c1-search-bar), .pages-content #data-panel > summary { min-height: 44px; }
    .pages-content .pages-heading button, .pages-content .pages-filters button,
    .pages-content .pages-tabs button, .pages-content #catalog .page-choice { min-height: 44px; }
    .pages-content :is(.pages-field,.review) :is(input,select,textarea),
    .pages-roster .c1-search-bar input, .page-version-controls #version { font-size: 16px; }
    .pages-content :is(.pages-field,.review) :is(input,select,textarea), .page-version-controls #version { min-height: 44px; }
    #preview { height: 52dvh; }
  }
`;
