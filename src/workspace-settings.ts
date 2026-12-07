import { lightWorkspaceStyle } from './light-workspace-style.js';
import { productThemeStyle, productRailStyle } from './product-ui-style.js';
import { workspaceFeedbackStyle } from './workspace-feedback.js';

export const workspaceSettingsStyle = String.raw`
  ${lightWorkspaceStyle}
  ${productThemeStyle}
  ${productRailStyle}
  ${workspaceFeedbackStyle}
  body.workspace-settings { min-height: 100dvh; overflow: auto; font-size: 14px; line-height: 1.6; font-variant-numeric: tabular-nums; }
  .workspace-settings .workspace-frame { --workspace-sidebar-width:var(--settings-sidebar-width); }
  .workspace-settings .settings-window { width: 100%; min-height: 100dvh; margin: 0; border: 0; border-radius: 0; box-shadow: none; background: var(--surface); }
  body.workspace-settings :is(.kada-titlebar,.workspace-toolbar) { min-height:var(--toolbar-height); flex:none; padding:8px 20px; padding-inline-end:calc(20px + var(--desktop-controls-inset)); border-bottom:1px solid var(--line); border-radius:0; background:var(--toolbar); backdrop-filter:blur(18px) saturate(1.3); }
  .workspace-settings :is(.kada-titlebar,.workspace-toolbar) h1 { margin: 0; font-size: 15px; line-height: 1.4; font-weight: 600; letter-spacing: -.01em; }
  .workspace-settings :is(.kada-titlebar,.workspace-toolbar) a:is(.model-back,.settings-back,[href="/workbench"],[href="/remote"],[href="/remote/"]) { display: inline-flex; align-items: center; flex: none; gap: 6px; min-height: 32px; padding: 5px 9px; border: 1px solid transparent; border-radius: var(--control-radius); background: transparent; color: var(--muted); font-size: 13px; font-weight: 500; text-decoration: none; }
  .workspace-settings :is(.workspace-sidebar,.kada-source-list) { background: var(--sidebar); border-right: 1px solid var(--line); backdrop-filter: blur(18px) saturate(1.2); }
  .workspace-settings :is(.workspace-sidebar,.kada-source-list) :is(button,a)[aria-current] { background: var(--brand-soft); color: var(--brand-ink); font-weight: 550; }
  .workspace-settings :is(h2,h3) { color: var(--ink); letter-spacing: -.015em; }
  .workspace-settings :where(h2) { font-size: 22px; line-height: 1.3; font-weight: 650; }
  .workspace-settings :where(h3) { font-size: 16px; line-height: 1.4; font-weight: 600; }
  .workspace-settings :where(.kada-panel,.settings-card,fieldset,details) { min-inline-size: 0; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: none; }
  .workspace-settings :where(.kada-panel,.settings-card,fieldset) { padding: 16px; }
  .workspace-settings :where(fieldset) { margin: 0; }
  .workspace-settings .settings-fields { margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; }
  .workspace-settings .kada-preference { gap: 10px 16px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); font-size: 14px; }
  .workspace-settings :where(.kada-panel,.settings-card,fieldset) > .kada-preference { padding-inline: 0; border-width: 0 0 1px; border-radius: 0; background: transparent; }
  .workspace-settings :where(.kada-panel,.settings-card,fieldset) > .kada-preference:last-child { border-bottom: 0; }
  .workspace-settings :where(details) { padding: 0 16px; }
  .workspace-settings :where(details) > summary { min-height: 40px; padding: 10px 0; color: var(--ink); font-size: 13px; font-weight: 550; cursor: pointer; }
  .workspace-settings :where(details[open]) > summary { margin-bottom: 12px; border-bottom: 1px solid var(--line); }
  .workspace-settings :where(legend) { padding-inline: 5px; color: var(--muted); font-size: 13px; font-weight: 600; }
  .workspace-settings :where(button,input,select,textarea) { color: var(--ink); border-color: var(--control-line); background: var(--surface); font-family: inherit; font-size: 13px; font-variant-numeric: tabular-nums; }
  .workspace-settings :is(input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea) { min-height: 36px; }
  .workspace-settings select { appearance: none; -webkit-appearance: none; min-height: 36px; padding: 6px 30px 6px 10px; background-color: var(--surface); background-image: linear-gradient(45deg, transparent 50%, var(--muted) 50%), linear-gradient(135deg, var(--muted) 50%, transparent 50%), linear-gradient(45deg, var(--muted) 50%, transparent 50%), linear-gradient(135deg, transparent 50%, var(--muted) 50%); background-position: calc(100% - 14px) calc(50% + 2.5px), calc(100% - 10px) calc(50% + 2.5px), calc(100% - 10px) calc(50% - 3.5px), calc(100% - 14px) calc(50% - 3.5px); background-size: 4px 4px; background-repeat: no-repeat; cursor: pointer; }
  .workspace-settings input[type=checkbox] { appearance: none; -webkit-appearance: none; position: relative; flex: none; width: 38px; height: 22px; min-height: 22px; margin: 0; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb,var(--ink) 18%,transparent); box-shadow: inset 0 1px 2px rgba(15,23,42,.12); cursor: pointer; vertical-align: middle; transition: background-color .16s ease; }
  .workspace-settings input[type=checkbox]::before { content: ''; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 50%; background: #ffffff; box-shadow: 0 1px 3px rgba(15,23,42,.24); transition: transform .18s cubic-bezier(.25,.8,.25,1); }
  .workspace-settings input[type=checkbox]:checked { background: var(--brand); }
  .workspace-settings input[type=checkbox]:checked::before { transform: translateX(16px); }
  .workspace-settings input[type=radio] { accent-color: var(--brand); }
  .workspace-settings :is(.workspace-icon-button,.secondary) { background: var(--panel); }
  .workspace-settings :is(.kada-titlebar,.workspace-toolbar) .workspace-icon-button { background: transparent; }
  .workspace-settings button.primary, .settings-management #new.primary { background: var(--primary); border-color: var(--primary); color: var(--primary-fg); }
  .settings-management #new { margin: 0; }
  .workspace-settings :is(button,a,input,select,textarea,summary):focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
  .workspace-settings .error { color: var(--error); }
  .workspace-settings .available { color: var(--mint-ink); }
  .settings-management .settings-window { max-width: none; padding: 0; }
  .settings-management .kada-titlebar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .settings-management .kada-titlebar h1 { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); font-size: 13px; font-weight: 500; letter-spacing: 0; }
  .settings-management .kada-titlebar h1::before { content: '/'; color: color-mix(in srgb, var(--muted) 55%, transparent); font-weight: 400; }
  .settings-management .kada-titlebar p { margin: 0 0 0 auto; min-width: 0; }
  .settings-management .kada-titlebar p:not(:empty) { max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 4px 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 12px; }
  .settings-management .settings-content { width: 100%; max-width: 1120px; min-width: 0; margin-inline: auto; padding: 24px 32px 32px; scrollbar-width: thin; }
  .settings-management .settings-content > .c1-stack { width: min(100%, 780px); display: grid; gap: 14px; }
  .c1-hero { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 13px; background: var(--surface); box-shadow: var(--card-shadow); }
  .c1-hero-main { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
  .c1-hero-icon { display: inline-grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 10px; background: var(--panel); color: var(--ink); }
  .c1-hero-icon svg, .c1-search-bar svg { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
  .c1-hero-icon svg { width: 20px; height: 20px; }
  .c1-hero-copy { min-width: 0; }
  .c1-hero-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 16px; font-weight: 650; letter-spacing: -.02em; color: var(--ink); }
  .c1-hero-meta { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; line-height: 1.5; }
  .c1-surface { border: 1px solid var(--line); border-radius: 13px; background: var(--surface); box-shadow: var(--card-shadow); overflow: hidden; }
  .c1-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 52px; padding: 11px 16px; border-bottom: 1px solid var(--line); }
  .c1-row:last-child { border-bottom: 0; }
  .c1-row-copy { min-width: 0; flex: 1; }
  .c1-row-copy strong, .c1-row-copy label { display: block; font-size: 13.5px; font-weight: 550; color: var(--ink); }
  .c1-row-copy small { display: block; margin-top: 2px; color: var(--muted); font-size: 12px; line-height: 1.5; }
  .c1-row-control { flex: none; display: flex; align-items: center; gap: 8px; }
  .c1-search-bar { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 11px; border-radius: 9px; background: var(--panel); color: var(--muted); }
  .c1-search-bar:focus-within { outline: 2px solid var(--focus); outline-offset: 1px; }
  .c1-search-bar input { flex: 1; min-width: 0; min-height: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; outline: none !important; font-size: 13px; color: var(--ink); }
  .c1-dot { display: inline-block; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--muted); opacity: .45; }
  .c1-dot[data-state="ready"] { background: var(--mint-ink); opacity: 1; }
  .c1-dot[data-state="warn"] { background: var(--amber-ink); opacity: 1; }
  .c1-dot[data-state="error"] { background: var(--error); opacity: 1; }
  .c1-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; }
  .settings-page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
  .settings-page-head > div { min-width: 0; }
  .settings-page-head h2 { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 650; letter-spacing: -.02em; }
  .settings-page-head .settings-subtitle { margin: 6px 0 0; color: var(--muted); font-size: 13px; }
  .settings-help { margin: 0 0 18px; color: var(--muted); font-size: 13px; }
  .settings-page-head .actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; margin: 0 0 0 auto; }
  .settings-management .settings-content > :is(.settings-card,article) { min-width: 0; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: var(--card-shadow); }
  .settings-management .layout { display: grid; grid-template-columns: minmax(240px,280px) minmax(0,1fr); gap: 0; min-height: calc(100dvh - 196px); border: 1px solid var(--line); border-radius: 14px; background: var(--surface); box-shadow: var(--card-shadow); overflow: hidden; }
  .settings-management .layout > nav, .settings-management .layout > section:first-child { min-width: 0; min-height: 0; background: var(--sidebar); border: 0; border-right: 1px solid var(--line); border-radius: 0; padding: 14px 12px; display: flex; flex-direction: column; gap: 6px; overflow-y: auto; align-self: stretch; }
  .settings-management .layout > nav h2 { margin: 14px 10px 4px; color: var(--muted); font-size: 12px; font-weight: 600; }
  .settings-management .layout > nav h2:first-child { margin-top: 0; }
  .settings-management .layout > section:first-child > h2 { margin: 0 0 12px; font-size: 15px; font-weight: 600; }
  .settings-management .layout > nav button { width: 100%; flex: none; margin: 0; min-height: 36px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); text-align: start; font-size: 13px; white-space: normal; overflow-wrap: anywhere; box-shadow: var(--card-shadow); }
  .settings-management .layout > nav button:is([aria-current=true],[aria-pressed=true],[aria-selected=true]) { background: var(--brand-soft); border-color: var(--brand-border); color: var(--brand-ink); font-weight: 550; }
  .settings-management .layout > section:last-child { min-width: 0; min-height: 0; border: 0; border-radius: 0; background: var(--surface); padding: 24px 28px; overflow-y: auto; }
  .settings-management .layout > section > h2:first-child { margin-top: 0; }
  .settings-empty { display: grid; place-content: center; justify-items: center; text-align: center; gap: 8px; min-height: 260px; padding: 32px 24px; color: var(--muted); }
  .settings-empty-icon { display: grid; place-items: center; width: 44px; height: 44px; margin-bottom: 4px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); color: var(--muted); font-size: 22px; }
  .settings-empty strong { color: var(--ink); font-size: 15px; font-weight: 600; }
  .settings-empty p { max-width: 360px; margin: 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
  .settings-list-empty { margin: 0; padding: 24px 12px; text-align: center; color: var(--muted); font-size: 13px; line-height: 1.6; }
  .settings-management .settings-content > section + section { margin-top: 20px; }
  .settings-management :is(.check,label:has(> input[type=checkbox])) { display: flex; align-items: center; gap: 10px; font-weight: 450; }
  .settings-management input[type=checkbox] { flex: none; margin: 0; }
  .settings-management :is(#notice,#status):empty { display: none; }
  .settings-management :is(#notice,#status):not(:empty) { margin: 0 0 18px; padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); color: var(--muted); font-size: 13px; }
  .settings-management :is(#notice,#status).error { background: var(--error-bg); color: var(--error); }
  .settings-management #pending:not([hidden]) { margin: 0 0 18px; padding: 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--amber-bg); color: var(--amber-ink); }
  .settings-management #pending h2 { margin-top: 0; color: var(--amber-ink); font-size: 16px; }
  .settings-management #invitations:empty { display: none; }
  @media (hover: hover) {
    .workspace-settings button.primary:hover:not(:disabled), .settings-management #new.primary:hover:not(:disabled) { background: var(--primary-hover); }
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar) a:is(.model-back,.settings-back,[href="/workbench"],[href="/remote"],[href="/remote/"]):hover { background: var(--hover); color: var(--ink); }
    .settings-management .layout > nav button:hover:not(:disabled):not([aria-current=true]):not([aria-pressed=true]):not([aria-selected=true]) { background: var(--hover); }
  }
  .workspace-model-options { display: grid; gap: 8px; min-width: 0; }
  .workspace-model-search { width: 100%; }
  .workspace-model-search::placeholder { color: var(--muted); opacity: 1; }
  .workspace-model-status { margin: 0; color: var(--muted); font-size: 12px; font-weight: 400; line-height: 1.7; }
  .workspace-model-status:empty { display: none; }
  .workspace-settings .settings-nav-sidebar { padding:12px 10px;background:var(--sidebar);border-right:1px solid var(--line);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3); }
  .settings-shell > .settings-nav-sidebar { position:fixed;inset:0 auto 0 var(--rail-width);z-index:101;width:var(--settings-sidebar-width);height:100dvh;min-height:0;overflow-y:auto;overscroll-behavior:contain;visibility:hidden;transform:translateX(calc(-100% - var(--rail-width)));box-shadow:var(--dialog-shadow);transition:transform .18s ease,visibility .18s; }
  .settings-shell > .settings-nav-sidebar[data-open="true"] { visibility:visible;transform:translateX(0); }
  .workspace-settings #settings-nav-close { display:inline-grid;place-items:center;flex:none;width:32px;min-height:32px;padding:6px;border:0;border-radius:8px;background:transparent;color:var(--muted); }
  .settings-nav-dismiss { position:fixed;inset:0;z-index:100;margin:0;padding:0;border:0;border-radius:0;background:var(--window-veil); }
  .workspace-settings #settings-nav-toggle { display:inline-flex;align-items:center;justify-content:center;flex:none;min-height:32px;margin:0;padding:5px 9px;border:1px solid var(--control-line);border-radius:8px;background:var(--surface);color:var(--ink);font-size:13px;white-space:nowrap; }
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
    .settings-management .layout { grid-template-columns: minmax(0,1fr); min-height: 0; }
    .settings-management .layout > nav, .settings-management .layout > section:first-child { border-right: 0; border-bottom: 1px solid var(--line); }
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
    .settings-shell > .settings-nav-sidebar { inset-inline-start:0;width:min(300px,calc(100vw - 32px));padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(12px,env(safe-area-inset-bottom)); }
    .workspace-settings :is(#settings-nav-close,#settings-nav-toggle) { min-height:44px; }
    .workspace-settings #settings-nav-close { width:44px; }
    .workspace-settings :is(input:not([type=checkbox]):not([type=radio]),select,textarea) { font-size: 16px; min-height: 44px; }
    .workspace-settings :is(button,.model-back,.settings-back,summary) { min-height: 44px; }
    .workspace-settings .kada-preference { grid-template-columns: minmax(0,1fr); }
    .settings-management .settings-content { padding: 20px 16px max(20px,env(safe-area-inset-bottom)); }
    .settings-management .kada-titlebar { gap: 8px; }
    .settings-management .kada-titlebar p { margin-left: auto; }
    .settings-management .layout > nav, .settings-management .layout > section { padding: 16px; }
    .settings-management .layout > nav button { min-height: 44px; }
  }
  @media (prefers-contrast: more) {
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar,.workspace-sidebar,.kada-source-list,.settings-nav-sidebar) { -webkit-backdrop-filter:none;backdrop-filter:none; }
  }
  @media (prefers-reduced-motion: reduce) { .settings-shell > .settings-nav-sidebar { transition:none; } }
`;

export const settingsFilterScript = String.raw`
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
