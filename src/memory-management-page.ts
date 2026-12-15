import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';
import { workspaceTabsScript, workspaceTabsStyle } from './workspace-tabs.js';
import { resourceListSurface, settingsFormGroup, settingsPageHeader } from './settings-components.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
// UI patterns adapted from suparagent @ f2ae9d0 (Apache-2.0), frontend/components/chat/MemoryPanel.tsx
// (Proposed review tab and cards) and TeamPanel.tsx (underline tabs).
// Grouped rules and switches follow OpenMausBot @ 3aec210 (Apache-2.0), src/components/SettingsPrimitives.tsx.
// Hairline rows follow rakazo @ e64d732 (Apache-2.0), apps/web/src/components/settings/SettingsRows.tsx.
// Adapted to Kada's settings tokens, nonce-protected DOM rendering, and existing memory APIs.
export const memoryManagementPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>长期记忆 · Kada</title>
<style>
${kadaWebTheme}
${workspaceSettingsStyle}
${workspaceTabsStyle}
html, body { min-width: 0; }
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.memory-page {   --memory-warning-line: color-mix(in srgb, var(--amber-ink) 27%, transparent); }
.memory-page .settings-subtitle { margin-top: var(--settings-space-1); font-size: var(--settings-font-control);line-height:var(--line-control); }
.memory-page .settings-page-head .actions { align-items: center; }
#add-memory { min-height:var(--settings-control-height);padding:var(--settings-space-1) 13px;font-size:var(--settings-font-control);line-height:var(--line-control);font-weight:550;white-space:nowrap;box-shadow:none; }
#add-memory { display: inline-flex; align-items: center; gap: var(--settings-space-1); border: 1px solid var(--primary); border-radius:var(--settings-radius-control); background: var(--primary); text-decoration: none; }
#add-memory:hover { background: var(--primary-hover); }
#add-memory .workspace-icon { width: 15px; height: 15px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.memory-page .workspace-icon { fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.memory-tabs { padding: 0; }
.memory-toolbar { display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--settings-space-2);padding:10px 0;border-bottom:1px solid var(--line); }
.memory-toolbar .c1-search-bar { flex:1 1 190px;min-width:0;max-width:250px;min-height:var(--settings-control-height);padding:0 var(--settings-space-2); }
.memory-toolbar .c1-search-bar input { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.memory-filters { display: flex; flex-wrap: wrap; gap: var(--settings-space-1); }
.memory-filters button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); border: 1px solid var(--line); border-radius:var(--settings-radius-control); background: var(--surface); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: nowrap; }
.memory-filters button[aria-pressed="true"] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 550; }
#pending-note { margin: 0; padding: var(--settings-space-2) var(--settings-space-4); border-bottom: 1px solid var(--line); background: var(--inspector-bg); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
#facts { min-width: 0; }
.memory-entry { display:block;min-height:0;padding:14px 0; }
.memory-row { display: flex; align-items: start; justify-content: space-between; gap: var(--settings-space-3); }
.memory-row .memory-actions { flex: none; }
.memory-text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ink); font-size: var(--settings-font-body); line-height:var(--line-body); font-weight: 550; }
.memory-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--settings-space-1) var(--settings-space-2); margin-top: var(--settings-space-1); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.memory-pill { display: inline-flex; align-items: center; min-height: 19px; padding: 0 var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-pill); background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; white-space: nowrap; }
.memory-pill.warning { border-color: var(--memory-warning-line); background: var(--amber-bg); color: var(--amber-ink); }
.memory-pill.accent { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }
.memory-entry blockquote { margin: var(--settings-space-2) 0 0; padding: var(--settings-space-1) var(--settings-space-2); border-inline-start: 2px solid var(--control-line); border-radius: 0 var(--settings-radius-control) var(--settings-radius-control) 0; background: var(--inspector-bg); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: pre-wrap; overflow-wrap: anywhere; }
.memory-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--settings-space-1); }
.memory-actions button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); border-radius: var(--settings-radius-control); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.memory-actions button.quiet { color: var(--muted); background: transparent; border-color: transparent; }
.memory-actions button.forget { color: var(--error); }
@media (hover: hover) {
  .memory-filters button:not([aria-pressed="true"]):hover:not(:disabled), .memory-actions button.quiet:hover:not(:disabled) { background: var(--panel); }
  .memory-actions button.forget:hover:not(:disabled) { background: var(--error-bg); }
}
.memory-editor { display: grid; gap: var(--settings-space-2); margin-top: var(--settings-space-2); }
.memory-editor label { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 550; }
.memory-editor textarea { width:100%;min-width:0;min-height:76px;resize:vertical; }
.memory-page #status:not(:empty) { margin: 0; }
#results { margin:0;padding:var(--settings-space-1) 0;border-bottom:1px solid var(--line);color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--line-caption); }
#results:empty { display: none; }
@media (max-width: 680px) {
  #add-memory, .memory-filters button, .memory-actions button, .memory-toolbar .c1-search-bar { min-height: var(--settings-control-height); }
  .memory-toolbar .c1-search-bar input { font-size: var(--settings-font-section);line-height:var(--line-section); }
}
@media (max-width: 580px) {
  .memory-toolbar .c1-search-bar { max-width: none; }
  .memory-row { flex-direction: column; }
  .memory-row .memory-actions { align-self: flex-end; }
}
</style>
<link rel="icon" href="/workbench/icon.svg">
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'memory', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>长期记忆</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <section class="memory-page settings-form-stack" aria-labelledby="memory-title">
      ${settingsPageHeader({ title: '长期记忆', titleId: 'memory-title', subtitle: '管理跨对话保留的偏好与项目背景。', actions: `<a id="add-memory" class="primary" href="/workbench?view=new" aria-label="去聊天添加记忆" hidden>${workspaceIcon('add')}去聊天添加</a>` })}
      ${settingsFormGroup({ title: '记录规则', titleId: 'memory-rules-title', body: String.raw`
          <label class="settings-form-row c1-row" for="capture">
            <div class="c1-row-copy">
              <strong id="capture-label">自动记录偏好</strong>
              <small id="capture-description">对话结束后自动提取稳定偏好与项目背景线索</small>
            </div>
            <input id="capture" type="checkbox" role="switch" aria-checked="false" aria-labelledby="capture-label" aria-describedby="capture-description" disabled>
          </label>
          <label class="settings-form-row c1-row" for="review">
            <div class="c1-row-copy">
              <strong id="review-label">写入前审核</strong>
              <small id="review-description">新提取的候选记忆先进入「待审候选」，由你采纳后再写入</small>
            </div>
            <input id="review" type="checkbox" role="switch" aria-checked="false" aria-labelledby="review-label" aria-describedby="review-description" disabled>
          </label>` })}
      <div hidden>
        <span id="memory-count">—</span><span id="memory-scope-count">—</span>
        <button id="pending-kpi" type="button" aria-controls="pending-panel" disabled><span id="pending-count">—</span></button>
      </div>
      ${resourceListSurface({ label: '记忆与待审候选', toolbar: String.raw`<div class="memory-tabs workspace-tabs" role="tablist" aria-label="长期记忆视图">
          <button id="saved-filter" type="button" role="tab" data-tab="saved" aria-controls="saved-panel" aria-selected="true" disabled>已保存记忆 <span id="saved-badge" class="memory-pill workspace-tab-count">—</span></button>
          <button id="pending-filter" type="button" role="tab" data-tab="pending" aria-controls="pending-panel" aria-selected="false" tabindex="-1" disabled>待审候选 <span id="pending-badge" class="memory-pill workspace-tab-count" hidden>—</span></button>
        </div>`, body: String.raw`
        <div id="saved-panel" role="tabpanel" aria-labelledby="saved-filter" tabindex="0">
          <div id="memory-toolbar" class="memory-toolbar">
            <div class="memory-filters" role="group" aria-label="筛选记忆">
              <button type="button" data-filter="all" aria-pressed="true" disabled>全部</button>
              <button type="button" data-filter="preferences" aria-pressed="false" disabled>偏好</button>
              <button type="button" data-filter="work" aria-pressed="false" disabled>工作与项目</button>
              <button type="button" data-filter="life" aria-pressed="false" disabled>个人生活</button>
            </div>
            <label class="c1-search-bar">${workspaceIcon('search')}<input id="search" type="search" placeholder="搜索记忆与来源…" aria-label="搜索记忆与来源" disabled></label>
          </div>
          <p id="results" role="status"></p>
          <div id="facts" aria-label="记忆列表" hidden></div>
        </div>
        <div id="pending-panel" role="tabpanel" aria-labelledby="pending-filter" tabindex="0" hidden>
          <p id="pending-note" hidden>以下内容由对话自动提取；在你点击「采纳」前不会写入长期记忆，忽略后不会重复推荐。</p>
        </div>
      ` })}
      <p id="status" role="status" aria-live="polite">正在读取长期记忆…</p>
    </section>
  </div>
</main>
<script nonce="__MEMORY_NONCE__">${settingsSidebarScript}
${workspaceTabsScript}
const field = id => document.getElementById(id);
const status = field('status'), list = field('facts'), search = field('search');
const savedTab = field('saved-filter'), pendingTab = field('pending-filter');
const savedPanel = field('saved-panel'), pendingPanel = field('pending-panel');
const filters = document.querySelectorAll('.memory-filters [data-filter]');
const sessionKey = 'kada-memory-management-session';
const categories = { preferences: '偏好', work: '工作背景', projects: '项目线索', environment: '工作环境', life: '个人生活', notes: '其他线索' };
let token, state, tab = 'saved', filter = 'all', busy = true, editing = null;
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
async function request(path, method = 'GET', value) {
  const response = await fetch('/memory-management/' + path, { method, headers: {
    ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(value ? { 'Content-Type': 'application/json' } : {})
  }, ...(value ? { body: JSON.stringify(value) } : {}) });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(sessionKey);
    throw new Error(result.error || '记忆请求失败，请重试。');
  }
  return result;
}
function controls() {
  const disabled = busy || !state?.memory.enabled;
  document.querySelectorAll('.memory-page button').forEach(button => { button.disabled = disabled; });
  search.disabled = disabled;
  for (const key of ['capture', 'review']) {
    field(key).checked = state?.[key].enabled === true;
    field(key).disabled = disabled;
    field(key).setAttribute('aria-checked', String(state?.[key].enabled === true));
  }
  const input = list.querySelector('textarea');
  if (input) input.disabled = busy;
}
function empty(title, description) {
  list.append(settingsEmptyState(title, description));
}
function button(text, action, className) {
  const control = element('button', text, className);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}
function card(fact, candidate) {
  const item = element('article', undefined, 'c1-row memory-entry');
  const row = element('div', undefined, 'memory-row');
  const copy = element('div', undefined, 'c1-row-copy');
  copy.append(element('p', fact.text, 'memory-text'));
  const meta = element('div', undefined, 'memory-meta');
  if (candidate) meta.append(element('span', '候选记忆', 'memory-pill accent'));
  meta.append(element('span', fact.scope === 'global' ? '全局' : '当前项目', 'memory-pill'));
  if (!candidate) meta.append(element('span', categories[fact.category] || '其他'));
  const time = element('time');
  const at = new Date(candidate ? fact.createdAt : fact.updatedAt);
  time.dateTime = at.toISOString();
  time.title = at.toLocaleString('zh-CN');
  time.textContent = candidate ? time.title : at.toLocaleDateString('zh-CN');
  meta.append(time);
  if (fact.state === 'stale') meta.append(element('span', '来源待更新', 'memory-pill warning'));
  copy.append(meta);
  if (fact.evidence?.length) copy.append(element('blockquote', fact.evidence[0].quote.slice(0, 220)));
  row.append(copy);
  item.append(row);
  const actions = element('div', undefined, 'memory-actions');
  if (candidate) {
    for (const [decision, label] of [['accept', '采纳'], ['reject', '忽略']]) actions.append(button(label, () => void perform(async () => {
      await request('candidates', 'POST', { id: fact.id, decision });
      await refresh();
    }, label === '采纳' ? '已采纳候选记忆。' : '已忽略候选记忆。'), decision === 'accept' ? 'secondary' : 'quiet'));
  } else if (editing?.id === fact.id) {
    const editor = element('div', undefined, 'memory-editor');
    const label = element('label', '纠正这条记忆'); label.htmlFor = 'memory-edit';
    const input = element('textarea'); input.id = 'memory-edit'; input.maxLength = 640; input.value = editing.text;
    input.addEventListener('input', () => {
      input.setCustomValidity('');
      editing.text = input.value;
      editing.requestId = crypto.randomUUID();
    });
    actions.append(button('取消', () => { editing = null; render(); controls(); }), button('保存纠正', () => {
      if (!editing.text.trim()) { input.setCustomValidity('请填写纠正后的记忆。'); input.reportValidity(); return; }
      void perform(async () => {
        await request('change', 'POST', { id: editing.id, action: 'correct', text: editing.text, expectedRevision: editing.revision, requestId: editing.requestId });
        await refresh();
        editing = null; render();
      }, '记忆已纠正。');
    }, 'secondary'));
    editor.append(label, input, actions); item.append(editor);
    return item;
  } else {
    let forgetRequestId;
    actions.append(button('纠正', () => {
      if (editing && !confirm('放弃尚未保存的纠正内容？')) return;
      editing = { id: fact.id, text: fact.text, revision: fact.revision, requestId: crypto.randomUUID() };
      render(); controls(); field('memory-edit').focus();
    }, 'quiet'), button('遗忘', () => {
      if (!confirm('确定遗忘这条' + (fact.scope === 'global' ? '全局' : '项目') + '记忆？它将不再用于后续对话。')) return;
      forgetRequestId ||= crypto.randomUUID();
      void perform(async () => {
        await request('change', 'POST', { id: fact.id, action: 'forget', expectedRevision: fact.revision, requestId: forgetRequestId });
        await refresh();
      }, '已遗忘这条记忆。');
    }, 'quiet forget'));
  }
  row.append(actions);
  return item;
}
function render() {
  list.replaceChildren();
  if (!state) return;
  const enabled = state.memory.enabled;
  if (!enabled) tab = 'saved';
  const showingPending = tab === 'pending';
  savedPanel.hidden = showingPending;
  pendingPanel.hidden = !showingPending;
  for (const button of [savedTab, pendingTab]) {
    const selected = button.dataset.tab === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
  const panel = showingPending ? pendingPanel : savedPanel;
  if (list.parentElement !== panel) panel.append(list);
  list.setAttribute('aria-label', showingPending ? '候选记忆列表' : '记忆列表');
  list.hidden = false;

  const pending = state.candidates.filter(item => item.status === 'pending');
  const memories = state.memory.facts.filter(item => item.state === 'active' || item.state === 'stale');
  const globalCount = memories.filter(item => item.scope === 'global').length;
  const projectCount = memories.length - globalCount;
  const memoryCount = String(memories.length);
  field('memory-count').textContent = memoryCount;
  field('saved-badge').textContent = memoryCount;
  field('memory-scope-count').textContent = '全局 ' + globalCount + ' · 当前项目 ' + projectCount;
  field('pending-count').textContent = String(pending.length);
  field('pending-kpi').classList.toggle('has-pending', pending.length > 0);
  const pendingBadge = field('pending-badge');
  pendingBadge.textContent = pending.length ? pending.length + ' 待处理' : '0';
  pendingBadge.hidden = pending.length === 0;
  field('pending-note').hidden = pending.length === 0;
  pendingBadge.classList.toggle('warning', pending.length > 0);
  field('add-memory').hidden = !enabled;
  field('memory-toolbar').hidden = !enabled;
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));

  const results = field('results');
  if (!enabled || showingPending) results.textContent = '';
  if (!enabled) {
    empty('长期记忆未开启', '在配置中开启长期记忆后，可记录偏好与项目背景。');
    return;
  }
  if (showingPending) {
    pending.sort((a, b) => b.createdAt - a.createdAt);
    if (!pending.length) empty('暂无待审候选', '当前没有等待确认的新记忆。');
    for (const fact of pending) list.append(card(fact, true));
    return;
  }

  const query = search.value.trim().toLocaleLowerCase();
  const facts = memories
    .filter(item => filter === 'all' || filter === 'preferences' && item.category === 'preferences' ||
      filter === 'work' && (['work', 'projects', 'environment'].includes(item.category) || item.domain === 'work') ||
      filter === 'life' && (item.category === 'life' || item.domain === 'life'))
    .filter(item => !query || [item.text, ...(item.evidence || []).map(source => source.quote)].join('\n').toLocaleLowerCase().includes(query))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  results.textContent = facts.length + ' 条记忆';
  if (!facts.length) {
    if (query || filter !== 'all') empty('没有匹配的记忆', '试试其他关键词或分类。');
    else empty('暂无记忆', '在聊天中告诉 Kada 你想记住的内容。');
  }
  for (const fact of facts) list.append(card(fact, false));
}
function showTab(button) {
  if (button.disabled) return;
  if (tab !== button.dataset.tab) {
    tab = button.dataset.tab;
    render();
    controls();
  }
  button.focus();
}
async function refresh() {
  state = await request('state');
  field('workspace').textContent = state.workspaceName; field('workspace').title = state.workspace;
  render();
}
async function perform(action, success) {
  if (busy) return;
  busy = true; controls(); status.classList.remove('error'); status.textContent = '正在更新…';
  try { await action(); status.textContent = success; }
  catch (error) { status.classList.add('error'); status.textContent = error.message; }
  finally { busy = false; controls(); }
}
for (const key of ['capture', 'review']) field(key).addEventListener('click', () => void perform(async () => {
  await request(key, 'POST', { enabled: !state[key].enabled }); await refresh();
}, '记忆设置已更新。'));

bindWorkspaceTabs(document.querySelector('.memory-tabs'), showTab);
field('pending-kpi').addEventListener('click', () => showTab(pendingTab));
for (const button of filters) button.addEventListener('click', () => { filter = button.dataset.filter; render(); controls(); });
search.addEventListener('input', () => { render(); controls(); });
document.querySelectorAll('.product-rail a,.settings-nav-item[href],.settings-back,#add-memory').forEach(link => link.addEventListener('click', event => {
  if (busy || editing && !confirm('放弃尚未保存的纠正内容并离开？')) { event.preventDefault(); return; }
  editing = null;
}));
window.addEventListener('beforeunload', event => { if (editing) event.preventDefault(); });
async function open() {
  const ticket = location.hash.slice(1);
  if (ticket) { history.replaceState(null, '', location.pathname); token = (await request('session', 'POST', { ticket })).token; sessionStorage.setItem(sessionKey, token); }
  else token = sessionStorage.getItem(sessionKey);
  if (!token) throw new Error('请从 Kada 设置打开长期记忆。');
  await refresh(); status.textContent = '';
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; }).finally(() => { busy = false; controls(); });
</script>
</body>
</html>`;
