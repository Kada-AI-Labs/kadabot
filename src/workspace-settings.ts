import { lightWorkspaceStyle } from './light-workspace-style.js';
import { workspaceFeedbackStyle } from './workspace-feedback.js';

export const workspaceSettingsStyle = String.raw`
  ${lightWorkspaceStyle}
  ${workspaceFeedbackStyle}
  body.workspace-settings { min-height: 100dvh; overflow: auto; }
  .workspace-settings .settings-window { width: 100%; min-height: 100dvh; margin: 0; border: 0; border-radius: 0; box-shadow: none; background: var(--surface); }
  .workspace-settings .kada-titlebar { min-height: 68px; padding: 12px 24px; border-radius: 0; background: var(--toolbar); }
  .workspace-settings .kada-titlebar h1 { font-size: 15px; font-weight: 550; }
  .workspace-settings :is(input:not([type=checkbox]),select,textarea) { font-size: 14px; min-height: 40px; }
  .workspace-settings .primary { background: var(--primary); border-color: var(--primary); color: white; }
  @media (hover: hover) { .workspace-settings .primary:hover:not(:disabled) { background: var(--primary-hover); } }
  .workspace-model-options { display: grid; gap: 8px; min-width: 0; }
  .workspace-model-search { width: 100%; }
  .workspace-model-search::placeholder { color: var(--muted); opacity: 1; }
  .workspace-model-status { margin: 0; color: var(--muted); font-size: 12px; font-weight: 400; line-height: 1.7; }
  .workspace-model-status:empty { display: none; }
  @media (max-width: 680px) {
    .workspace-settings .kada-titlebar { min-height: calc(56px + env(safe-area-inset-top)); padding: max(8px,env(safe-area-inset-top)) 12px 8px; }
    .workspace-settings :is(input:not([type=checkbox]),select,textarea) { font-size: 16px; min-height: 44px; }
    .workspace-settings :is(button,.model-back) { min-height: 44px; }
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
