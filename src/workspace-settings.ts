import { kadaButtonStyle } from './web-theme.js';
import { lightWorkspaceStyle } from './legacy-pages/light-workspace-style.js';
import { productThemeStyle, productRailStyle } from './legacy-pages/product-ui-style.js';
import { workspaceFeedbackStyle } from './workspace-feedback.js';
import { brandIconScript } from './brand-icons.js';

export const workspaceSettingsStyle = String.raw`
  ${lightWorkspaceStyle}
  ${productThemeStyle}
  ${productRailStyle}
  ${workspaceFeedbackStyle}
  ${kadaButtonStyle}
  body.workspace-settings { --control-radius:var(--settings-radius-control); min-height: 100dvh; overflow: auto; font-size:var(--font-body); line-height:var(--line-body); font-variant-numeric: tabular-nums; }
  .workspace-settings .workspace-frame { --workspace-sidebar-width:var(--settings-sidebar-width); }
  .workspace-settings .settings-window { width: 100%; min-height: 100dvh; margin: 0; border: 0; border-radius: 0; box-shadow: none; background: var(--surface); }
  body.workspace-settings :is(.kada-titlebar,.workspace-toolbar) { min-height:var(--toolbar-height); flex:none; padding:8px 24px; padding-inline-end:calc(24px + var(--desktop-controls-inset)); border-bottom:1px solid var(--line); border-radius:0; background:var(--toolbar); backdrop-filter:blur(18px) saturate(1.3); }
  .workspace-settings :is(.kada-titlebar,.workspace-toolbar) h1 { margin: 0; font-size:var(--font-body); line-height:var(--line-body); font-weight: 600; letter-spacing: -.01em; }
  .workspace-settings :is(.kada-titlebar,.workspace-toolbar) a:is(.model-back,.settings-back,[href="/workbench"],[href="/remote"],[href="/remote/"]) { display: inline-flex; align-items: center; flex: none; gap: 6px; min-height: 32px; padding: 5px 9px; border: 1px solid transparent; border-radius: var(--control-radius); background: transparent; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; text-decoration: none; }
  .workspace-settings :is(.workspace-sidebar,.kada-source-list) { background: var(--sidebar); border-right: 1px solid var(--line); backdrop-filter: blur(18px) saturate(1.2); }
  .workspace-settings :is(.workspace-sidebar,.kada-source-list) :is(button,a):is([aria-current=page],[aria-current=true]) { background: var(--brand-soft); color: var(--brand-ink); font-weight: 550; }
  .workspace-settings :is(h2,h3) { color: var(--ink); letter-spacing: -.015em; }
  .workspace-settings :where(h2) { font-size:var(--font-title); line-height:var(--line-title); font-weight: 650; }
  .workspace-settings :where(h3) { font-size:var(--font-section); line-height:var(--line-section); font-weight: 600; }
  .workspace-settings :where(.kada-panel,.settings-card,fieldset,details) { min-inline-size: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
  .workspace-settings :where(.kada-panel,.settings-card,fieldset) { padding: 0; }
  .workspace-settings :where(fieldset) { margin: 0; }
  .workspace-settings .settings-fields { margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; }
  .workspace-settings .kada-preference { gap: 10px 16px; padding: 14px 0; border: 0; border-bottom:1px solid var(--line); border-radius: 0; background: transparent; font-size:var(--font-body);line-height:var(--line-body); }
  .workspace-settings :where(.kada-panel,.settings-card,fieldset) > .kada-preference { padding-inline: 0; border-width: 0 0 1px; border-radius: 0; background: transparent; }
  .workspace-settings :where(details) { padding: 0; }
  .workspace-settings :where(details) > summary { min-height: 40px; padding: 10px 0; color: var(--ink); font-size:var(--font-control);line-height:var(--line-control); font-weight: 550; cursor: pointer; }
  .workspace-settings :where(details[open]) > summary { margin-bottom: 12px; border-bottom: 1px solid var(--line); }
  .workspace-settings :where(legend) { padding-inline: 5px; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); font-weight: 600; }
  .workspace-settings :where(input,select,textarea) { color: var(--ink); border:1px solid transparent; border-radius:var(--settings-radius-control); background-color: var(--panel); font-family:var(--ui-font); font-size:var(--font-control);line-height:var(--line-control); font-variant-numeric: tabular-nums; }
  .workspace-settings :is(input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea) { min-height: var(--settings-control-height); }
  .workspace-settings select { appearance: none; -webkit-appearance: none; min-height: var(--settings-control-height); padding: 5px 30px 5px 10px; background-color: var(--panel); background-image: linear-gradient(45deg, transparent 50%, var(--muted) 50%), linear-gradient(135deg, var(--muted) 50%, transparent 50%); background-position: calc(100% - 14px) calc(50% + 1px), calc(100% - 10px) calc(50% + 1px); background-size: 4px 4px; background-repeat: no-repeat; cursor: pointer; }
  .workspace-settings input[type=checkbox] { appearance: none; -webkit-appearance: none; position: relative; flex: none; width: 34px; height: 20px; min-height: 20px; margin: 0; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb,var(--ink) 18%,transparent); box-shadow:none; cursor: pointer; vertical-align: middle; transition: background-color .16s ease; }
  .workspace-settings input[type=checkbox]::before { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--switch-thumb); box-shadow:none; transition: transform .18s cubic-bezier(.25,.8,.25,1); }
  .workspace-settings input[type=checkbox]:checked { background: var(--brand); }
  .workspace-settings input[type=checkbox]:checked::before { transform: translateX(14px); }
  .workspace-settings input[type=radio] { accent-color: var(--brand); }
  .settings-management #new { margin: 0; }
  .workspace-settings .error { color: var(--error); }
  .workspace-settings .available { color: var(--mint-ink); }
  .settings-management .settings-window { max-width: none; padding: 0; }
  .settings-management .kada-titlebar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .settings-management .kada-titlebar h1 { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); font-weight: 500; letter-spacing: 0; }
  .settings-management .kada-titlebar:has(a) h1::before { content: '/'; color: var(--muted); font-weight: 400; }
  .settings-management .kada-titlebar p { margin: 0 0 0 auto; min-width: 0; }
  .settings-management .kada-titlebar p:not(:empty) { max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 4px 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel); color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); }
  .settings-management .settings-content > .c1-stack { width: 100%; display: grid; gap: 14px; }
  .c1-hero { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 14px 0; border: 0; border-bottom:1px solid var(--line); border-radius: 0; background: transparent; box-shadow: none; }
  .c1-hero-main { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
  .c1-hero-icon { display: inline-grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 10px; background: var(--panel); color: var(--ink); }
  .c1-hero-icon svg, .c1-search-bar svg { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
  .c1-hero-icon svg { width: 20px; height: 20px; }
  .c1-hero-copy { min-width: 0; }
  .c1-hero-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size:var(--font-section);line-height:var(--line-section); font-weight: 650; letter-spacing: -.02em; color: var(--ink); }
  .c1-hero-meta { margin: 2px 0 0; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); }
  .c1-surface { border: 0; border-radius: 0; background: transparent; box-shadow: none; overflow: visible; }
  .c1-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 52px; padding: 14px 0; border-bottom: 1px solid var(--line); }
  .c1-row-copy { min-width: 0; flex: 1; }
  .c1-row-copy strong, .c1-row-copy label { display: block; font-size:var(--font-body);line-height:var(--line-body); font-weight: 560; color: var(--ink); }
  .c1-row-copy small { display: block; margin-top: 2px; color: var(--muted); font-size:var(--font-caption); line-height:var(--line-caption); }
  .c1-row-control { flex: none; display: flex; align-items: center; gap: 8px; }
  .c1-search-bar { display: flex; align-items: center; gap: 8px; min-height: var(--settings-control-height); padding: 0 11px; border:1px solid transparent; border-radius:var(--settings-radius-control); background: var(--panel); color: var(--muted); transition:background-color .12s ease,border-color .12s ease; }
  .c1-search-bar:focus-within { border-color:var(--brand);background:var(--surface); }
  .c1-search-bar input { flex: 1; min-width: 0; min-height: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; outline: none !important; font-size:var(--font-control);line-height:var(--line-control); color: var(--ink); }
  .c1-dot { display: inline-block; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--muted); opacity: .45; }
  .c1-dot[data-state="ready"] { background: var(--mint-ink); opacity: 1; }
  .c1-dot[data-state="warn"] { background: var(--amber-ink); opacity: 1; }
  .c1-dot[data-state="error"] { background: var(--error); opacity: 1; }
  .c1-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; }
  .settings-page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
  .settings-page-head > div { min-width: 0; }
  .settings-page-head .settings-subtitle { margin: 6px 0 0; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); }
  .settings-help { margin: 0 0 18px; color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); }
  .settings-page-head .actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; margin: 0 0 0 auto; }
  .settings-management .settings-content > :is(.settings-card,article) { min-width: 0; padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
  .settings-management .layout:not(.settings-split) { display: grid; grid-template-columns: var(--settings-list-width) minmax(0,1fr); gap: 0; min-height: calc(100dvh - 196px); border: 0; border-top:1px solid var(--line); border-radius: 0; background: transparent; box-shadow: none; overflow: hidden; }
  .settings-management .layout:not(.settings-split) > nav, .settings-management .layout:not(.settings-split) > section:first-child { min-width: 0; min-height: 0; background: var(--sidebar); border: 0; border-right: 1px solid var(--line); border-radius: 0; padding: 14px 12px; display: flex; flex-direction: column; gap: 6px; overflow-y: auto; align-self: stretch; }
  .settings-management .layout:not(.settings-split) > nav h2 { margin: 14px 10px 4px; color: var(--muted); font-size:var(--font-caption);line-height:var(--line-caption); font-weight: 600; }
  .settings-management .layout:not(.settings-split) > nav h2:first-child { margin-top: 0; }
  .settings-management .layout:not(.settings-split) > section:first-child > h2 { margin: 0 0 12px; font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  .settings-management .layout:not(.settings-split) > nav button { width: 100%; flex: none; margin: 0; min-height: var(--settings-control-height); padding: 10px 12px; border: 0; border-bottom:1px solid var(--line); border-radius: 0; background: transparent; text-align: start; font-size:var(--font-control);line-height:var(--line-control); white-space: normal; overflow-wrap: anywhere; box-shadow: none; }
  .settings-management .layout:not(.settings-split) > nav button:is([aria-current=true],[aria-pressed=true],[aria-selected=true]) { background: var(--brand-soft); border-color: var(--brand-border); color: var(--brand-ink); font-weight: 550; }
  .settings-management .layout:not(.settings-split) > section:last-child { min-width: 0; min-height: 0; border: 0; border-radius: 0; background: var(--surface); padding: 24px 28px; overflow-y: auto; }
  .settings-management .layout:not(.settings-split) > section > h2:first-child { margin-top: 0; }
  .settings-empty { display: grid; place-content: center; justify-items: center; text-align: center; gap: 8px; min-height: 260px; padding: 32px 24px; color: var(--muted); }
  .settings-empty-icon { display: grid; place-items: center; width: 44px; height: 44px; margin-bottom: 4px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); color: var(--muted); font-size:var(--font-title);line-height:var(--line-title); }
  .settings-empty strong { color: var(--ink); font-size:var(--font-body);line-height:var(--line-body); font-weight: 600; }
  .settings-empty p { max-width: 360px; margin: 0; color: var(--muted); font-size:var(--font-control); line-height:var(--line-control); }
  .settings-list-empty { margin: 0; padding: 24px 12px; text-align: center; color: var(--muted); font-size:var(--font-control); line-height:var(--line-control); }
  .settings-management .settings-content > section + section { margin-top: 20px; }
  .settings-management :is(.check,label:has(> input[type=checkbox])) { display: flex; align-items: center; gap: 10px; font-weight: 450; }
  .settings-management input[type=checkbox] { flex: none; margin: 0; }
  .settings-management :is(#notice,#status):empty { display: none; }
  .settings-management :is(#notice,#status):not(:empty) { margin: 0 0 18px; padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); color: var(--muted); font-size:var(--font-control);line-height:var(--line-control); }
  .settings-management :is(#notice,#status).error { background: var(--error-bg); color: var(--error); }
  .settings-management #pending:not([hidden]) { margin: 0 0 18px; padding: 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--amber-bg); color: var(--amber-ink); }
  .settings-management #pending h2 { margin-top: 0; color: var(--amber-ink); font-size:var(--font-section);line-height:var(--line-section); }
  .settings-management #invitations:empty { display: none; }
  @media (hover: hover) {
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar) a:is(.model-back,.settings-back,[href="/workbench"],[href="/remote"],[href="/remote/"]):hover { background: var(--hover); color: var(--ink); }
    .settings-management .layout:not(.settings-split) > nav button:hover:not(:disabled):not([aria-current=true]):not([aria-pressed=true]):not([aria-selected=true]) { background: var(--hover); }
  }
  .workspace-model-options { display: grid; gap: 8px; min-width: 0; }
  .workspace-model-search { width: 100%; }
  .workspace-model-search::placeholder { color: var(--muted); opacity: 1; }
  .workspace-model-status { margin: 0; color: var(--muted); font-size:var(--font-caption); font-weight: 400; line-height:var(--line-caption); }
  .workspace-model-status:empty { display: none; }
  .settings-shell > .settings-nav-sidebar { position:fixed;inset:0 auto 0 var(--rail-width);z-index:101;width:var(--settings-sidebar-width);height:100dvh;min-height:0;overflow-y:auto;overscroll-behavior:contain;visibility:hidden;transform:translateX(calc(-100% - var(--rail-width)));box-shadow:var(--dialog-shadow);transition:transform .18s ease,visibility .18s; }
  .settings-shell > .settings-nav-sidebar[data-open="true"] { visibility:visible;transform:translateX(0); }
  .workspace-settings #settings-nav-close { display:inline-grid;place-items:center;flex:none;width:32px;min-height:32px;padding:6px;border:0;border-radius:8px;background:transparent;color:var(--muted); }
  .settings-nav-dismiss { position:fixed;inset:0;z-index:100;margin:0;padding:0;border:0;border-radius:0;background:var(--window-veil); }
  .workspace-settings #settings-nav-toggle { display:inline-flex;align-items:center;justify-content:center;flex:none;min-height:32px;margin:0;padding:5px 9px;border:1px solid var(--control-line);border-radius:8px;background:var(--surface);color:var(--ink);font-size:var(--font-control);line-height:var(--line-control);white-space:nowrap; }
  body.workspace-settings :is(.kada-titlebar,.workspace-toolbar):has(> #settings-nav-toggle:not([hidden])) { display:flex;align-items:center;flex-wrap:wrap;gap:8px; }
  @media (min-width: 681px) {
    body.settings-shell { display:grid; grid-template-columns:var(--rail-width) minmax(0,1fr); height:100dvh; overflow:hidden; }
    .settings-shell > .product-rail { height:100dvh; }
    .settings-shell .settings-window { min-width: 0; min-height: 0; height: 100dvh; overflow-y: auto; background: var(--inspector-bg); }
    .settings-shell .settings-window:not(.workspace-frame) { display: flex; flex-direction: column; }
    .settings-shell .settings-content { flex: 1 0 auto; }
    .settings-shell .workspace-frame.settings-window { overflow: hidden; height: 100dvh; }
    .settings-shell .workspace-sidebar > .workspace-brand, .settings-shell .team-brand .kada-brand-mark { display: none; }
  }
  @media (max-width: 820px) {
    .settings-management .layout:not(.settings-split) { grid-template-columns: minmax(0,1fr); min-height: 0; }
    .settings-management .layout:not(.settings-split) > nav, .settings-management .layout:not(.settings-split) > section:first-child { border-right: 0; border-bottom: 1px solid var(--line); }
  }
  @media (min-width: 1021px) {
    body.settings-shell { grid-template-columns:var(--rail-width) var(--settings-sidebar-width) minmax(0,1fr); }
    body.settings-shell:has(.workspace-frame) { grid-template-columns:var(--rail-width) minmax(0,1fr); }
    .settings-shell:not(:has(.workspace-frame)) > .settings-nav-sidebar { position:sticky;inset:auto;top:0;width:auto;visibility:visible;transform:none;box-shadow:none;transition:none; }
  }
  @media (min-width: 1180px) {
    body.settings-shell:has(.workspace-frame) { grid-template-columns:var(--rail-width) var(--settings-sidebar-width) minmax(0,1fr); }
    .settings-shell:has(.workspace-frame) > .settings-nav-sidebar { position:sticky;inset:auto;top:0;width:auto;visibility:visible;transform:none;box-shadow:none;transition:none; }
  }
  @media (max-width: 680px) {
    body.settings-shell { display: block; height: auto; overflow: auto; }
    .settings-shell > .product-rail { display: none; }
    body.workspace-settings :is(.kada-titlebar,.workspace-toolbar) { min-height: calc(56px + env(safe-area-inset-top)); padding: max(8px,env(safe-area-inset-top)) 12px 8px; padding-inline-end:calc(12px + var(--desktop-controls-inset)); }
    .settings-shell > .settings-nav-sidebar { inset-inline-start:0;width:min(300px,calc(100vw - 32px));padding-bottom:max(0px,env(safe-area-inset-bottom)); }
    .settings-shell > .settings-nav-sidebar .settings-nav-head { padding-top:max(8px,env(safe-area-inset-top)); }
    .workspace-settings :is(#settings-nav-close,#settings-nav-toggle) { min-height:44px; }
    .workspace-settings #settings-nav-close { width:44px; }
    .workspace-settings :is(input:not([type=checkbox]):not([type=radio]),select,textarea) { font-size:var(--font-section);line-height:var(--line-section); min-height: 44px; }
    .workspace-settings :is(button,.model-back,.settings-back,summary):where(:not(.c1-row,.settings-row)) { min-height: 44px; }
    .workspace-settings .kada-preference { grid-template-columns: minmax(0,1fr); }
    .settings-management .kada-titlebar { gap: 8px; }
    .settings-management .kada-titlebar p { margin-left: auto; }
    .settings-management .layout:not(.settings-split) > nav, .settings-management .layout:not(.settings-split) > section { padding: 16px; }
    .settings-management .layout:not(.settings-split) > nav button { min-height: 44px; }
  }
  @media (prefers-contrast: more) {
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar,.workspace-sidebar,.kada-source-list,.settings-nav-sidebar) { -webkit-backdrop-filter:none;backdrop-filter:none; }
  }
  @media (prefers-reduced-motion: reduce) { .settings-shell > .settings-nav-sidebar { transition:none; } }
`;

export const settingsFilterScript = String.raw`
  ${brandIconScript}
  function settingsEmptyState(title, description = '') {
    const empty = document.createElement('div');
    empty.className = 'settings-empty';
    const heading = document.createElement('strong');
    heading.textContent = title;
    const detail = document.createElement('p');
    detail.textContent = description;
    empty.append(heading, detail);
    return empty;
  }
  function filterSettingsDirectory(root, query) {
    const search = query.trim().toLocaleLowerCase();
    let matches = 0;
    for (const group of root.querySelectorAll('[data-settings-group]')) {
      let visible = 0;
      for (const item of group.querySelectorAll('[data-settings-panel]')) {
        item.hidden = !(item.textContent + ' ' + item.dataset.settingsKeywords).toLocaleLowerCase().includes(search);
        if (!item.hidden) visible++;
      }
      group.hidden = visible === 0;
      matches += visible;
    }
    return matches;
  }
`;

export const settingsSidebarScript = String.raw`
  ${settingsFilterScript}
  function initSettingsSidebar() {
    const sidebar = document.getElementById('settings-nav-sidebar');
    if (!sidebar || sidebar.dataset.initialized === 'true') return;
    sidebar.dataset.initialized = 'true';
    const filter = document.getElementById('settings-nav-filter');
    const empty = document.getElementById('settings-nav-empty');
    const close = document.getElementById('settings-nav-close');
    const dismiss = document.getElementById('settings-nav-dismiss');
    const toolbar = document.querySelector('.settings-window :is(.kada-titlebar,.workspace-toolbar)');
    let toggle = document.getElementById('settings-nav-toggle');
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.type = 'button'; toggle.id = 'settings-nav-toggle'; toggle.textContent = '设置目录';
      if (toolbar) toolbar.prepend(toggle);
    }
    toggle.setAttribute('aria-controls', 'settings-nav-sidebar');
    const narrow = matchMedia(document.querySelector('body.settings-shell .workspace-frame') ? '(max-width: 1179px)' : '(max-width: 1020px)');
    const setOpen = (open, restoreFocus = false) => {
      const expanded = narrow.matches && open;
      sidebar.dataset.open = String(expanded);
      sidebar.inert = narrow.matches && !expanded;
      sidebar.setAttribute('aria-hidden', String(sidebar.inert));
      toggle.setAttribute('aria-expanded', String(expanded));
      dismiss.hidden = !expanded;
      if (expanded) filter.focus();
      else if (restoreFocus) toggle.focus();
    };
    const syncViewport = () => {
      toggle.hidden = close.hidden = !narrow.matches;
      setOpen(false, narrow.matches && sidebar.contains(document.activeElement));
    };
    const applyFilter = () => { empty.hidden = filterSettingsDirectory(sidebar, filter.value) > 0; };
    filter.addEventListener('input', applyFilter);
    toggle.addEventListener('click', () => setOpen(sidebar.dataset.open !== 'true'));
    close.addEventListener('click', () => setOpen(false, true));
    dismiss.addEventListener('click', () => setOpen(false, true));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && sidebar.dataset.open === 'true') { event.preventDefault(); setOpen(false, true); }
    });
    narrow.addEventListener('change', syncViewport);
    applyFilter(); syncViewport();
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSettingsSidebar, { once: true });
    else initSettingsSidebar();
  }
`;

export const workspaceSettingsScript = String.raw`
  ${settingsSidebarScript}
  function workspaceSelectSearch(select, input, status, noun = '模型') {
    let rows;
    const filter = () => {
      const value = select.value, query = input.value.trim().toLocaleLowerCase();
      const matches = rows.filter(row => (row.option.textContent + ' ' + row.option.value + ' ' + (row.option.dataset?.search || '') + ' ' + (row.group?.label || '')).toLocaleLowerCase().includes(query));
      const matched = new Set(matches), visible = rows.filter(row => matched.has(row) || row.option.value === value);
      const groups = new Map(), children = [];
      for (const row of visible) {
        if (!row.group) children.push(row.option);
        else {
          if (!groups.has(row.group)) { const group = row.group.cloneNode(false); groups.set(row.group, group); children.push(group); }
          groups.get(row.group).append(row.option);
        }
      }
      select.replaceChildren(...children); select.value = value;
      status.textContent = query && !matches.length ? '没有匹配的' + noun + '，当前选择已保留。' : query ? '找到 ' + matches.length + ' 个' + noun + '，当前选择已保留。' : '';
    };
    const sync = () => {
      rows = [...select.options].map(option => ({ option, group: option.parentElement?.tagName === 'OPTGROUP' ? option.parentElement : undefined }));
      input.value = ''; filter();
    };
    input.addEventListener('input', filter);
    sync();
    return { sync };
  }
  function workspaceUnsaved(read) {
    let baseline;
    const snapshot = () => JSON.stringify(read());
    const dirty = () => baseline !== undefined && baseline !== snapshot();
    const reset = () => { baseline = snapshot(); };
    const allow = () => !dirty() || confirm('修改尚未保存。放弃这些修改并继续？选择取消可保留编辑。');
    window.addEventListener('beforeunload', event => {
      if (dirty()) { event.preventDefault(); event.returnValue = ''; }
    });
    return { dirty, reset, allow, discard: reset };
  }
  function workspaceLeave(guards) {
    if (!guards.some(guard => guard.dirty())) return true;
    if (!confirm('修改尚未保存。放弃这些修改并继续？选择取消可保留编辑。')) return false;
    for (const guard of guards) guard.discard();
    return true;
  }
`;
