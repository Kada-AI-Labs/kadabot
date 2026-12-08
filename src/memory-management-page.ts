import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
// UI patterns adapted from suparagent @ f2ae9d0 (Apache-2.0), frontend/components/chat/MemoryPanel.tsx
// (Proposed review tab and cards) and TeamPanel.tsx (three-column KPIs and underline tabs).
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
html, body { min-width: 0; }
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.memory-page { display: grid; gap: 16px; --memory-warning-line: color-mix(in srgb, var(--amber-ink) 27%, transparent); }
.memory-page .settings-page-head { gap: 12px; margin: 0; }
.memory-page .settings-subtitle { margin-top: 3px; font-size: 12.5px; }
.memory-page .settings-page-head .actions { align-items: center; }
#refresh, #add-memory { min-height: 31px; padding: 4px 11px; font-size: 12.5px; font-weight: 500; white-space: nowrap; }
#add-memory { display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--primary); border-radius: var(--control-radius); background: var(--primary); text-decoration: none; }
#add-memory:hover { background: var(--primary-hover); }
#add-memory .workspace-icon { width: 15px; height: 15px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.memory-rules .memory-group-title { margin: 0 0 7px 2px; color: var(--muted); font-size: 12.5px; font-weight: 600; }
.memory-page .c1-surface { border-radius: 12px; }
.memory-rules .c1-row { min-height: 54px; }
.workspace-settings button.memory-switch { position: relative; flex: none; width: 36px; min-height: 21px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--ink) 18%, transparent); }
.memory-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(15,23,42,.24); }
.workspace-settings button.memory-switch[aria-checked="true"] { background: var(--brand); }
.memory-switch[aria-checked="true"]::after { transform: translateX(15px); }
.memory-page button:disabled { opacity: .55; cursor: default; }
.memory-kpis { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; }
.memory-kpis .memory-kpi { min-width: 0; padding: 11px 14px; border: 1px solid var(--line); border-radius: 11px; background: var(--surface); box-shadow: var(--card-shadow); text-align: start; }
.memory-kpi-label { display: block; color: var(--muted); font-size: 11.5px; }
.memory-kpi-value { display: block; margin-top: 2px; font-size: 19px; line-height: 1.2; font-weight: 650; }
#memory-scope-count { padding-top: 3px; font-size: 15px; }
.memory-kpis .memory-kpi.has-pending { border-color: var(--memory-warning-line); background: color-mix(in srgb, var(--amber-bg) 55%, var(--surface)); color: var(--amber-ink); }
.memory-kpi.has-pending .memory-kpi-label { color: inherit; }
.memory-kpis button.memory-kpi:hover:not(:disabled) { background: var(--panel); }
.memory-kpis button.has-pending:hover:not(:disabled) { background: var(--amber-bg); }
.memory-tabs { display: flex; gap: 4px; padding: 6px 16px 0; border-bottom: 1px solid var(--line); }
.memory-tabs button { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; margin-bottom: -1px; padding: 0 10px; border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent; color: var(--muted); font-size: 13px; font-weight: 500; }
.memory-tabs button:hover:not(:disabled), .memory-tabs button[aria-selected="true"] { background: transparent; color: var(--ink); }
.memory-tabs button[aria-selected="true"] { border-bottom-color: var(--brand); font-weight: 600; }
.memory-tabs button:focus-visible { outline-offset: -3px; }
.memory-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; border-bottom: 1px solid var(--line); background: var(--inspector-bg); }
.memory-toolbar .c1-search-bar { flex: 1 1 190px; min-width: 0; max-width: 250px; min-height: 29px; padding: 0 9px; border: 1px solid var(--control-line); border-radius: var(--control-radius); background: var(--surface); }
.memory-toolbar .c1-search-bar input { font-size: 12px; }
.memory-filters { display: flex; flex-wrap: wrap; gap: 5px; }
.memory-filters button { min-height: 27px; padding: 2px 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 12px; white-space: nowrap; }
.memory-filters button[aria-pressed="true"] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 550; }
#pending-note { margin: 0; padding: 10px 16px; border-bottom: 1px solid var(--line); background: var(--inspector-bg); color: var(--muted); font-size: 12px; }
#facts { min-width: 0; }
.memory-entry { display: block; min-height: 0; padding: 13px 16px; }
.memory-row { display: flex; align-items: start; justify-content: space-between; gap: 12px; }
.memory-row .memory-actions { flex: none; }
.memory-text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ink); font-size: 13.5px; line-height: 1.5; font-weight: 550; }
.memory-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; margin-top: 5px; color: var(--muted); font-size: 12px; }
.memory-pill { display: inline-flex; align-items: center; min-height: 19px; padding: 0 7px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 11px; font-weight: 550; white-space: nowrap; }
.memory-pill.warning { border-color: var(--memory-warning-line); background: var(--amber-bg); color: var(--amber-ink); }
.memory-pill.accent { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }
.memory-entry blockquote { margin: 7px 0 0; padding: 4px 10px; border-inline-start: 2px solid var(--control-line); border-radius: 0 6px 6px 0; background: var(--inspector-bg); color: var(--muted); font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; }
.memory-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: 4px; }
.memory-actions button { min-height: 27px; padding: 2px 9px; border-radius: 7px; font-size: 12px; }
.memory-actions button.quiet { color: var(--muted); background: transparent; border-color: transparent; }
.memory-actions button.forget { color: var(--error); }
@media (hover: hover) {
  .memory-filters button:not([aria-pressed="true"]):hover:not(:disabled), .memory-actions button.quiet:hover:not(:disabled) { background: var(--panel); }
  .memory-actions button.forget:hover:not(:disabled) { background: var(--error-bg); }
}
.memory-editor { display: grid; gap: 8px; margin-top: 10px; }
.memory-editor label { font-size: 13px; font-weight: 550; }
.memory-editor textarea { width: 100%; min-width: 0; min-height: 76px; border-color: var(--brand-border); resize: vertical; }
.memory-page #status:not(:empty) { margin: 0; }
#results { margin: 0; padding: 6px 16px; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 12px; }
#results:empty { display: none; }
.memory-page .settings-empty { min-height: 0; padding: 36px 20px; gap: 4px; }
@media (max-width: 680px) {
  #refresh, #add-memory, .memory-tabs button, .memory-filters button, .memory-actions button, .memory-toolbar .c1-search-bar { min-height: 44px; }
  .memory-toolbar .c1-search-bar input { font-size: 16px; }
  .memory-switch::before { content: ''; position: absolute; inset: -12px -4px; }
}
@media (max-width: 580px) {
  .memory-kpis { grid-template-columns: minmax(0,1fr); }
  .memory-toolbar .c1-search-bar { max-width: none; }
  .memory-row { flex-direction: column; }
  .memory-row .memory-actions { align-self: flex-end; }
}
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'memory', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>长期记忆</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <section class="memory-page" aria-labelledby="memory-title">
      <header class="settings-page-head">
        <div>
          <h2 id="memory-title">长期记忆</h2>
          <p class="settings-subtitle">管理跨对话生效的个人偏好与项目事实，审阅自动提取的候选记忆。</p>
        </div>
        <div class="actions">
          <button id="refresh" type="button" disabled>刷新</button>
          <a id="add-memory" class="primary" href="/workbench?view=new" aria-label="去聊天添加记忆" hidden>${workspaceIcon('add')}去聊天添加</a>
        </div>
      </header>
      <section class="memory-rules" aria-labelledby="memory-rules-title">
        <h3 class="memory-group-title" id="memory-rules-title">记录规则</h3>
        <div class="c1-surface">
          <div class="c1-row">
            <div class="c1-row-copy">
              <strong id="capture-label">自动记录偏好</strong>
              <small id="capture-description">对话结束后自动提取稳定偏好与项目背景线索</small>
            </div>
            <button id="capture" class="memory-switch" type="button" role="switch" aria-checked="false" aria-labelledby="capture-label" aria-describedby="capture-description" disabled></button>
          </div>
          <div class="c1-row">
            <div class="c1-row-copy">
              <strong id="review-label">写入前审核</strong>
              <small id="review-description">新提取的候选记忆先进入「待审候选」，由你采纳后再写入</small>
            </div>
            <button id="review" class="memory-switch" type="button" role="switch" aria-checked="false" aria-labelledby="review-label" aria-describedby="review-description" disabled></button>
          </div>
        </div>
      </section>
      <div class="memory-kpis" role="group" aria-label="长期记忆统计">
        <div class="memory-kpi">
          <span class="memory-kpi-label">已生效记忆</span>
          <span id="memory-count" class="memory-kpi-value">—</span>
        </div>
        <div class="memory-kpi">
          <span class="memory-kpi-label">范围分布</span>
          <span id="memory-scope-count" class="memory-kpi-value">—</span>
        </div>
        <button id="pending-kpi" class="memory-kpi" type="button" aria-controls="pending-panel" disabled>
          <span class="memory-kpi-label">待审候选</span>
          <span id="pending-count" class="memory-kpi-value">—</span>
        </button>
      </div>
      <div class="c1-surface">
        <div class="memory-tabs" role="tablist" aria-label="长期记忆视图">
          <button id="saved-filter" type="button" role="tab" data-tab="saved" aria-controls="saved-panel" aria-selected="true" disabled>已保存记忆 <span id="saved-badge" class="memory-pill">—</span></button>
          <button id="pending-filter" type="button" role="tab" data-tab="pending" aria-controls="pending-panel" aria-selected="false" tabindex="-1" disabled>待审候选 <span id="pending-badge" class="memory-pill">—</span></button>
        </div>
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
          <p id="pending-note">以下内容由对话自动提取；在你点击「采纳」前不会写入长期记忆，忽略后不会重复推荐。</p>
        </div>
      </div>
      <p id="status" role="status" aria-live="polite">正在读取长期记忆…</p>
    </section>
  </div>
</main>
<script nonce="__MEMORY_NONCE__">${settingsSidebarScript}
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
  document.querySelectorAll('.memory-page button:not(#refresh)').forEach(button => { button.disabled = disabled; });
  field('refresh').disabled = busy;
  search.disabled = disabled;
  for (const key of ['capture', 'review']) {
    field(key).setAttribute('aria-checked', String(state?.[key].enabled === true));
  }
  const input = list.querySelector('textarea');
  if (input) input.disabled = busy;
}
function empty(title, description) {
  const box = element('div', undefined, 'settings-empty');
  box.append(element('strong', title));
  if (description) box.append(element('p', description));
  list.append(box);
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
    }, label === '采纳' ? '已采纳候选记忆。' : '已忽略候选记忆。'), decision === 'accept' ? 'primary' : ''));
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
    }, 'primary'));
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
  pendingBadge.classList.toggle('warning', pending.length > 0);
  field('add-memory').hidden = !enabled;
  field('memory-toolbar').hidden = !enabled;
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));

  const results = field('results');
  if (!enabled || showingPending) results.textContent = '';
  if (!enabled) {
    empty('长期记忆未开启', '在配置中启用 discovery。');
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
field('refresh').addEventListener('click', () => {
  if (editing && !confirm('放弃尚未保存的纠正内容并刷新？')) return;
  if (editing) {
    editing = null;
    render();
  }
  void perform(refresh, '已刷新。');
});
for (const button of [savedTab, pendingTab]) {
  button.addEventListener('click', () => showTab(button));
  button.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') showTab(savedTab);
    else if (event.key === 'End') showTab(pendingTab);
    else showTab(button === savedTab ? pendingTab : savedTab);
  });
}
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
