// UI adapted for Kada's Settings shell and theme tokens.
// rakazo@e64d732 (Apache-2.0): apps/web/src/pages/space/Artifacts.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (IndexPane / PreviewPane, search, filters and hairline rows).
// OpenMausBot@3aec210 (Apache-2.0): src/components/published-apps/PublishedAppsPage.tsx,
// src/components/published-apps/PublishedAppCard.tsx and src/components/SettingsPrimitives.tsx
// (status and visibility pills, version bar and preview frame).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (underline inspector tabs).
import { workspaceSettingsStyle } from '../workspace-settings.js';

export const savedPagesStyle = String.raw`
${workspaceSettingsStyle}
  .workspace-settings .settings-window:has(.pages-header) {
    display: flex; flex-direction: column; min-width: 0; background: var(--inspector-bg);
  }
  body.workspace-settings .pages-header,
  body.workspace-settings .pages-header:has(> #settings-nav-toggle:not([hidden])) {
    position: sticky; inset-block-start: 0; z-index: 10;
    display: flex; align-items: center; flex-wrap: nowrap; gap: var(--settings-space-2);
  }
  .pages-header .settings-back { white-space: nowrap; }
  .pages-header :is(.pages-crumb, #project) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pages-crumb, .pages-separator { color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); }
  .pages-crumb { font-weight: 500; }
  .pages-separator { opacity: .55; }
  .pages-header #project {
    flex: 0 1 auto; min-width: 0; max-width: 240px; margin: 0 0 0 auto; padding: var(--settings-space-1) var(--settings-space-2);
    border: 1px solid var(--line); border-radius: var(--settings-radius-pill);
    background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption);
  }
  .pages-header #project:empty { display: none; }

  .pages-content {
        container-type: inline-size;
    color: var(--ink); font-size: var(--settings-font-body);line-height:var(--line-body);
  }
  .pages-content :is(h1,h2,h3,h4,p,pre) { margin: 0; overflow-wrap: anywhere; }
  .pages-content .muted { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
  .pages-inspector :is(h2,h3,h4) { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 650; }
  .pages-content .actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1); }
  .pages-content .actions.pages-submit { justify-content: flex-end; }
  .pages-content button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
  .pages-content :is(button,input):disabled { opacity: .55; cursor: not-allowed; }

  .pages-content #notice {
    padding: var(--settings-space-2) var(--settings-space-3); border: 1px solid var(--brand-border); border-radius: var(--settings-radius-control);
    background: var(--brand-soft); color: var(--brand-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption);
  }
  .pages-content #notice.error {
    border-color: color-mix(in srgb, var(--error) 22%, transparent);
    background: var(--error-bg); color: var(--error);
  }
  .pages-roster {
    min-width: 0; border-inline-end: 1px solid var(--line); background: var(--inspector-bg);
  }
  #pages-master-detail > .settings-split { grid-template-columns:var(--settings-list-width) minmax(0,1fr); }
  .settings-content .pages-roster > .pages-roster-header {
    display: flex; flex-direction: row; align-items: center; flex-wrap: wrap; gap: var(--settings-space-2); padding: var(--settings-space-2) var(--settings-space-3); border-bottom: 1px solid var(--line);
  }
  .pages-roster .c1-search-bar {
    flex: 1 1 72px; width: auto; min-width: 0;
    min-height:var(--settings-control-height);padding-inline:var(--settings-space-2);
  }
  .pages-roster .c1-search-bar input { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
  .pages-filters { display: flex; gap: var(--settings-space-1); }
  .pages-content .pages-filters button {
    flex: 1; border-color: var(--line);
    border-radius:var(--settings-radius-control); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: nowrap;
  }
  .pages-content .pages-filters button[aria-pressed=true], .pages-badge.accent {
    border-color: var(--brand-border); background: var(--brand-soft);
    color: var(--brand-ink);
  }
  .pages-filters button[aria-pressed=true] { font-weight: 600; }

  .pages-roster #catalog { max-height: min(65dvh, 540px); overflow: auto; }
  .pages-content #catalog .page-choice {
    width: 100%; min-height: 0; padding: var(--settings-space-2) var(--settings-space-3); gap: var(--settings-space-2); align-items: flex-start;
    border: 0; border-bottom: 1px solid var(--line); border-inline-start: 2px solid transparent;
    border-radius: 0; background: transparent; text-align: start;
  }
  .pages-content #catalog .page-choice:hover:not(:disabled) { background: var(--hover); }
  .pages-content #catalog .page-choice[aria-current=true] {
    border-inline-start-color: var(--brand); background: var(--brand-soft);
  }
  .page-choice[aria-current=true] strong { color: var(--brand-ink); }
  .page-choice .c1-dot { margin-top: var(--settings-space-1); }
  .page-choice :is(strong,small) { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .page-choice strong { font-size: var(--settings-font-control);line-height:var(--line-control); }
  .page-choice small { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
  .page-version, .pages-badge {
    display: inline-flex; align-items: center; flex: none; min-height: 19px; padding: 0 var(--settings-space-2);
    border: 1px solid var(--line); border-radius: var(--settings-radius-pill);
    color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; white-space: nowrap;
  }
  .page-version { background: var(--surface); }
  .pages-badge { background: var(--panel); }
  .pages-badge.mint {
    border-color: color-mix(in srgb, var(--mint-ink) 20%, transparent);
    background: var(--mint-bg); color: var(--mint-ink);
  }
  .pages-badge.warn, #data-pending {
    border-color: color-mix(in srgb, var(--amber-ink) 28%, transparent);
    background: var(--amber-bg); color: var(--amber-ink);
  }

  .settings-content .settings-split > .pages-inspector { min-width: 0; padding: 0; }
  .page-detail-heading {
    display: flex; align-items: flex-start; flex-wrap: wrap; gap: var(--settings-space-2); padding: var(--settings-space-3) var(--settings-space-4) var(--settings-space-3);
    border-bottom: 1px solid var(--line);
  }
  .page-detail-heading .c1-hero-icon {
      border: 1px solid var(--line);
     color: var(--muted);
  }
  .page-detail-heading .c1-hero-icon svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); }
  .page-detail-copy { flex: 1 1 140px; min-width: 0; }
  .page-title-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1); }
  .page-title-row #title { font-size: var(--settings-font-section);line-height:var(--line-section); }
  .page-detail-heading #meta { margin-top: var(--settings-space-1); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
  .page-detail-heading .page-version-controls { margin-inline-start: auto; }
  .page-version-controls #version { min-height: 28px; padding-block: var(--settings-space-1); font-size: var(--settings-font-caption);line-height:var(--line-caption); }

  .pages-tabs {
    display: flex; gap: var(--settings-space-1); overflow-x: auto; padding: var(--settings-space-1) var(--settings-space-4) 0;
    border-bottom:1px solid var(--line);background:transparent;
  }
  .pages-content .pages-tabs button {
    display: inline-flex; align-items: center; flex: none; gap: var(--settings-space-1); min-height: var(--settings-control-height); padding: 0 var(--settings-space-2);
    border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent;
    color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; white-space: nowrap;
  }
  .pages-content .pages-tabs button:hover:not(:disabled), .pages-content .pages-tabs button[aria-selected=true] { color: var(--ink); }
  .pages-content .pages-tabs button[aria-selected=true] { border-bottom-color: var(--brand); font-weight: 600; }
  .pages-content :is(.pages-tabs button,.page-choice,.pages-tab-panel):focus-visible { outline-offset: -3px; }
  .pages-tab-panel { display: grid; gap: var(--settings-space-3); padding: var(--settings-space-3) var(--settings-space-4) var(--settings-space-4); }

  .pages-preview, .pages-card, .pages-data-empty {
    min-width: 0; border: 0; border-radius: 0; background: transparent;
  }
  .pages-preview { overflow: hidden; }
  .pages-preview-bar {
    display: flex; align-items: center; gap: var(--settings-space-2); padding: var(--settings-space-2) var(--settings-space-3);
    border-bottom: 1px solid var(--line); background: var(--surface);
    color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption);
  }
  .pages-preview-dots { display: flex; gap: var(--settings-space-1); }
  .pages-preview-dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--control-line); }
  #preview { display: block; width: 100%; height: 62dvh; min-height: 320px; border: 0; background: var(--surface); }
  .pages-preview-idle, .pages-data-empty { display: grid; place-items: center; align-content: center; padding: var(--settings-space-4); min-height: 126px; text-align: center; }
  .pages-data-empty { display: block; min-height: 0; padding-block: var(--settings-space-6); }
  #preview:not([hidden]) + .pages-preview-idle, #data-panel:not([hidden]) + .pages-data-empty { display: none; }

  #page-sharing { border: 0; border-radius: 0; background: transparent; box-shadow: none; }
  #page-sharing > .c1-row { flex-wrap: wrap; padding-inline: 0; }
  #page-sharing .c1-row-copy { flex-basis: 155px; }
  #page-sharing .actions { margin-inline-start: auto; }
  #share-link { display: block; margin-top: var(--settings-space-1); color: var(--link); font-size: var(--settings-font-caption);line-height:var(--line-caption); overflow-wrap: anywhere; }

  .pages-card { padding: var(--settings-space-3) var(--settings-space-3); }
  #import-form { padding:14px 0;border-bottom:1px solid var(--line); }
  .pages-stack, .pages-form-grid { display: grid; gap: var(--settings-space-2); min-width: 0; }
  .pages-form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pages-full { grid-column: 1 / -1; }
  #delivery-context { white-space: pre-wrap; }
  :is(#delivery-search-status,#organization-meta,#organization-grants,#revisions,#data-meta):empty { display: none; }
  .pages-field { display: grid; gap: var(--settings-space-1); min-width: 0; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
  .pages-field-actions { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--settings-space-2); }
  .pages-field-actions .pages-field { flex: 1 1 160px; }
  .pages-content :is(.pages-field, .review) :is(input, select, textarea) {
    width: 100%; min-height: 30px; font-size: var(--settings-font-control);line-height:var(--line-control);
  }
  .pages-field textarea { min-height: 84px; resize: vertical; }
  .pages-switches {
    overflow: hidden; border: 0; border-radius: 0; background: transparent;
  }
  .pages-switch-row {
    display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-2);
    min-height: 36px; padding: var(--settings-space-1) var(--settings-space-2); font-size: var(--settings-font-caption);line-height:var(--line-caption); cursor: pointer;
  }
  .pages-switch-row:not([hidden]) ~ .pages-switch-row { border-top: 1px solid var(--line); }
  .pages-subsection { border-top: 1px solid var(--line); padding-top: var(--settings-space-2); }
  .pages-card-heading { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--settings-space-2); }
  .pages-card-heading strong { flex: 1 1 140px; min-width: 0; }
  .pages-content .review {
    display: grid; gap: var(--settings-space-1); min-width: 0; padding: var(--settings-space-3) 0; border: 0; border-bottom: 1px solid var(--line);
    border-radius: 0; background: transparent; font-size: var(--settings-font-control);line-height:var(--line-control); overflow-wrap: anywhere;
  }
  .review :is(p,pre) { white-space: pre-wrap; }
  .review > button { justify-self: start; }

  #data-panel { padding-block-start: 0; }
  #data-panel > summary { min-height: 34px; padding: var(--settings-space-2) 0; }
  #data-panel[open] > summary { margin-bottom: var(--settings-space-2); }
  .pages-content #data-value, .pages-content pre {
    min-height:112px;padding:var(--settings-space-2);border:1px solid transparent;border-radius:var(--settings-radius-control);
    background:var(--panel);color:var(--ink);
    font:var(--font-caption)/var(--line-caption) var(--mono-font); white-space: pre-wrap;
  }
  .pages-content pre { min-height: 0; }
  .pages-content #data-value:focus { border-color:var(--brand);background:var(--surface); }

  @container (max-width: 660px) {
    #pages-master-detail > .settings-split { grid-template-columns: minmax(0, 1fr); }
    .pages-layout {  align-content: start; }
    .pages-roster { border-inline-end: 0; border-bottom: 1px solid var(--line); }
    .pages-roster #catalog { max-height: 220px; }
  }
  @container (max-width: 460px) {
    .pages-form-grid { grid-template-columns: minmax(0, 1fr); }
    .pages-tab-panel { padding: var(--settings-space-3); }
  }
  @media (max-width: 680px) {
    .pages-header #project { max-width: 25%; }
    .pages-content :is(button,.pages-switch-row,.c1-search-bar), .pages-content #data-panel > summary { min-height: 44px; }
    .pages-content :is(.pages-field,.review) :is(input,select,textarea),
    .pages-roster .c1-search-bar input, .page-version-controls #version { font-size: var(--settings-font-section);line-height:var(--line-section); }
    .pages-content :is(.pages-field,.review) :is(input,select,textarea), .page-version-controls #version { min-height: 44px; }
    #preview { height: 52dvh; }
  }
`;
