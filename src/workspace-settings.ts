import { lightWorkspaceStyle } from './light-workspace-style.js';
import { workspaceFeedbackStyle } from './workspace-feedback.js';

export const workspaceSettingsStyle = String.raw`
  ${lightWorkspaceStyle}
  ${workspaceFeedbackStyle}
  body.workspace-settings { min-height: 100dvh; overflow: auto; font-size: 14px; line-height: 1.6; font-variant-numeric: tabular-nums; }
  .workspace-settings .settings-window { width: 100%; min-height: 100dvh; margin: 0; border: 0; border-radius: 0; box-shadow: none; background: var(--surface); }
  .workspace-settings :is(.kada-titlebar,.workspace-toolbar) { min-height: 52px; flex: none; padding: 8px 20px; border-bottom: 1px solid var(--line); border-radius: 0; background: var(--toolbar); backdrop-filter: blur(18px) saturate(1.3); }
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
  .workspace-settings :is(input:not([type=checkbox]):not([type=radio]),select,textarea) { min-height: 36px; }
  .workspace-settings :is(input[type=checkbox],input[type=radio]) { accent-color: var(--brand); }
  .workspace-settings :is(.workspace-icon-button,.secondary) { background: var(--panel); }
  .workspace-settings :is(.kada-titlebar,.workspace-toolbar) .workspace-icon-button { background: transparent; }
  .workspace-settings button.primary { background: var(--primary); border-color: var(--primary); color: var(--primary-fg, #fff); }
  .workspace-settings :is(button,a,input,select,textarea,summary):focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
  .workspace-settings .error { color: var(--error); }
  .workspace-settings .available { color: var(--mint-ink); }
  .settings-management .settings-window { max-width: none; padding: 0; }
  .settings-management .kada-titlebar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
  .settings-management .kada-titlebar p { margin: 0 0 0 auto; color: var(--muted); font-size: 12px; overflow-wrap: anywhere; }
  .settings-management .settings-content { width: min(100%,1120px); margin-inline: auto; padding: 28px; }
  .settings-management .layout > :is(nav,section), .settings-management .settings-content > :is(.settings-card,article) { min-width: 0; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); }
  .settings-management .layout > nav { align-self: start; padding: 8px; background: var(--sidebar); backdrop-filter: blur(18px); }
  .settings-management .layout > nav button { width: 100%; margin: 0; min-height: 36px; padding: 8px 10px; border-color: transparent; background: transparent; text-align: start; font-size: 13px; }
  .settings-management .layout > nav button:is([aria-current],[aria-pressed=true],[aria-selected=true]) { background: var(--brand-soft); color: var(--brand-ink); }
  .settings-management .settings-content > section + section { margin-top: 20px; }
  .settings-management :is(.check,label:has(> input[type=checkbox])) { display: flex; align-items: start; gap: 8px; font-weight: 400; }
  .settings-management input[type=checkbox] { width: auto; flex: none; margin-top: 4px; }
  .settings-management :is(#notice,#status) { color: var(--muted); font-size: 13px; }
  .settings-management :is(#notice,#status).error { color: var(--error); }
  @media (hover: hover) {
    .workspace-settings button.primary:hover:not(:disabled) { background: var(--primary-hover); }
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar) a:is(.model-back,.settings-back,[href="/workbench"],[href="/remote"],[href="/remote/"]):hover { background: var(--hover); color: var(--ink); }
    .settings-management .layout > nav button:hover:not(:disabled) { background: var(--hover); }
  }
  .workspace-model-options { display: grid; gap: 8px; min-width: 0; }
  .workspace-model-search { width: 100%; }
  .workspace-model-search::placeholder { color: var(--muted); opacity: 1; }
  .workspace-model-status { margin: 0; color: var(--muted); font-size: 12px; font-weight: 400; line-height: 1.7; }
  .workspace-model-status:empty { display: none; }
  @media (max-width: 680px) {
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar) { min-height: calc(56px + env(safe-area-inset-top)); padding: max(8px,env(safe-area-inset-top)) 12px 8px; }
    .workspace-settings :is(input:not([type=checkbox]):not([type=radio]),select,textarea) { font-size: 16px; min-height: 44px; }
    .workspace-settings :is(button,.model-back,.settings-back,summary) { min-height: 44px; }
    .workspace-settings .kada-preference { grid-template-columns: minmax(0,1fr); }
    .settings-management .settings-content { padding: 20px 16px max(20px,env(safe-area-inset-bottom)); }
    .settings-management .kada-titlebar { gap: 8px; }
    .settings-management .kada-titlebar p { flex-basis: 100%; margin: 0; }
    .settings-management .layout > :is(nav,section) { padding: 12px; }
    .settings-management .layout > nav button { min-height: 44px; }
  }
  @media (prefers-contrast: more) {
    .workspace-settings :is(.kada-titlebar,.workspace-toolbar,.workspace-sidebar,.kada-source-list) { backdrop-filter: none; }
  }
`;

export const workspaceSettingsScript = String.raw`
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
