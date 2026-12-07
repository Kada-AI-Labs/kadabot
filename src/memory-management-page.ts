import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
export const memoryManagementPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>长期记忆 · Kada</title>
<style>
${kadaWebTheme}
${workspaceSettingsStyle}
* { box-sizing: border-box; }
html, body { min-width: 0; }
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .settings-content { max-width: 844px; }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.memory-hero-actions { display: flex; align-items: center; gap: 8px; }
.c1-hero-icon .workspace-icon, .memory-hero-actions .workspace-icon, .memory-toolbar .workspace-icon { flex: none; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.memory-hero-actions .workspace-icon, .memory-toolbar .workspace-icon { width: 16px; height: 16px; }
#add-memory { display: inline-flex; align-items: center; gap: 5px; min-height: 36px; padding: 5px 10px; border: 1px solid var(--control-line); border-radius: 8px; background: var(--brand-soft); color: var(--brand-ink); font-size: 13px; font-weight: 550; text-decoration: none; white-space: nowrap; }
#refresh { display: grid; place-items: center; width: 36px; min-height: 36px; padding: 0; color: var(--muted); }
.workspace-settings .memory-switch { position: relative; flex: none; min-height: 24px; width: 40px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb,var(--muted) 40%,var(--surface)); box-shadow: inset 0 0 0 1px var(--line); }
.memory-switch::after { content: ''; display: block; width: 20px; height: 20px; margin: 2px; border-radius: 50%; background: var(--surface); }
.memory-switch[aria-checked=true] { background: var(--primary); }
.memory-switch[aria-checked=true]::after { transform: translateX(16px); }
.memory-switch:disabled { opacity: .5; }
.memory-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.memory-toolbar .c1-search-bar { flex: 1 1 175px; min-width: 0; }
.memory-filters { display: flex; flex-wrap: wrap; gap: 4px; }
.memory-filters button { min-height: 32px; padding: 5px 9px; border: 1px solid transparent; border-radius: 999px; background: transparent; color: var(--muted); font-size: 12px; white-space: nowrap; }
.memory-filters button[aria-pressed=true] { border-color: var(--control-line); background: var(--brand-soft); color: var(--brand-ink); }
#facts { min-width: 0; }
.memory-entry { display: block; }
.memory-row { display: flex; align-items: start; gap: 12px; }
.memory-row .memory-actions { flex: none; }
.memory-text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ink); font-size: 14px; font-weight: 550; }
.memory-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin-top: 4px; color: var(--muted); font-size: 12px; }
.memory-pill { padding: 2px 8px; border-radius: 999px; background: var(--panel); color: var(--muted); }
.memory-entry blockquote { margin: 6px 0 0; padding-inline-start: 8px; border-inline-start: 2px solid var(--line); color: var(--muted); font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; }
.memory-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: 4px; }
.memory-actions button { min-height: 32px; padding: 5px 9px; font-size: 12px; }
.memory-actions button:not(.primary) { color: var(--muted); background: transparent; border-color: transparent; }
.memory-actions button.forget { color: var(--error); }
@media (hover: hover) and (pointer: fine) {
  .memory-entry .memory-actions-quiet { opacity: 0; }
  .memory-entry:is(:hover,:focus-within) .memory-actions-quiet { opacity: 1; }
  .memory-filters button:not([aria-pressed=true]):hover, .memory-actions button:not(.primary):hover { background: var(--panel); }
}
.memory-editor { display: grid; gap: 8px; margin-top: 10px; }
.memory-editor label { font-size: 13px; font-weight: 550; }
.memory-editor textarea { width: 100%; min-width: 0; min-height: 100px; resize: vertical; }
#status, #results { margin: 0; color: var(--muted); font-size: 12px; }
#status.error { color: var(--error); }
#status:empty, #results:empty { display: none; }
@media (max-width: 680px) {
  .memory-filters { flex: 1 1 auto; }
  .memory-row { flex-wrap: wrap; }
  .memory-row .memory-actions { margin-inline-start: auto; }
  #add-memory, #refresh, .memory-actions button { min-height: 44px; }
}
@media (max-width: 480px) { .memory-row .c1-row-copy { flex-basis: 100%; } }
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'memory', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>长期记忆</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <section class="c1-stack" aria-label="长期记忆">
      <div class="c1-hero">
        <div class="c1-hero-main"><span class="c1-hero-icon">${workspaceIcon('product-memory')}</span><div class="c1-hero-copy"><h2 class="c1-hero-title" id="memory-count">长期记忆</h2></div></div>
        <div class="memory-hero-actions"><button id="refresh" type="button" aria-label="刷新" title="刷新" disabled>${workspaceIcon('refresh')}</button><a id="add-memory" href="/workbench?view=new" aria-label="去聊天添加记忆" hidden>${workspaceIcon('add')}去聊天添加</a></div>
      </div>
      <p id="status" role="status" aria-live="polite">正在读取长期记忆…</p>
      <div class="c1-surface" aria-label="记忆设置">
        <div class="c1-row"><div class="c1-row-copy"><strong id="capture-label">自动记录偏好</strong></div><button id="capture" class="memory-switch" type="button" role="switch" aria-checked="false" aria-labelledby="capture-label" disabled></button></div>
        <div class="c1-row"><div class="c1-row-copy"><strong id="review-label">写入前审核</strong></div><button id="review" class="memory-switch" type="button" role="switch" aria-checked="false" aria-labelledby="review-label" disabled></button></div>
      </div>
      <div class="memory-toolbar">
        <div class="c1-search-bar">${workspaceIcon('search')}<input id="search" type="search" placeholder="搜索记忆与来源" aria-label="搜索记忆与来源" disabled></div>
        <div class="memory-filters" role="group" aria-label="筛选记忆">
          <button type="button" data-filter="all" aria-pressed="true">全部</button><button type="button" data-filter="preferences" aria-pressed="false">偏好</button><button type="button" data-filter="work" aria-pressed="false">工作与项目</button><button type="button" data-filter="life" aria-pressed="false">个人生活</button><button id="pending-filter" type="button" data-filter="pending" aria-pressed="false">待审 · 0</button>
        </div>
      </div>
      <p id="results" role="status"></p><div id="facts" class="c1-surface" aria-label="记忆列表" hidden></div>
    </section>
  </div>
</main>
<script nonce="__MEMORY_NONCE__">${settingsSidebarScript}
const field = id => document.getElementById(id);
const status = field('status'), list = field('facts'), search = field('search');
const sessionKey = 'kada-memory-management-session';
const categories = { preferences: '偏好', work: '工作背景', projects: '项目线索', environment: '工作环境', life: '个人生活', notes: '其他线索' };
let token, state, filter = 'all', busy = true, editing = null;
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
  document.querySelectorAll('button').forEach(button => { button.disabled = busy; });
  search.disabled = busy || !state;
  for (const key of ['capture', 'review']) {
    field(key).disabled = busy || !state?.memory.enabled;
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
  meta.append(element('span', fact.scope === 'global' ? '全局' : '当前项目', 'memory-pill'));
  if (!candidate) meta.append(element('span', categories[fact.category] || '其他'));
  const time = element('time');
  const at = fact.updatedAt || fact.createdAt;
  time.dateTime = new Date(at).toISOString();
  time.textContent = new Date(at).toLocaleDateString('zh-CN');
  time.title = new Date(at).toLocaleString('zh-CN');
  meta.append(time);
  if (fact.state === 'stale') meta.append(element('span', '来源待更新', 'memory-pill'));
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
    input.addEventListener('input', () => { editing.text = input.value; editing.requestId = crypto.randomUUID(); });
    actions.append(button('保存', () => {
      if (!editing.text.trim()) { input.setCustomValidity('请填写纠正后的记忆。'); input.reportValidity(); return; }
      input.setCustomValidity('');
      void perform(async () => {
        await request('change', 'POST', { id: editing.id, action: 'correct', text: editing.text, expectedRevision: editing.revision, requestId: editing.requestId });
        await refresh();
        editing = null; render();
      }, '记忆已纠正。');
    }, 'primary'), button('取消', () => { editing = null; render(); controls(); }));
    editor.append(label, input, actions); item.append(editor);
    return item;
  } else {
    let forgetRequestId;
    actions.classList.add('memory-actions-quiet');
    actions.append(button('编辑', () => {
      if (editing && !confirm('放弃尚未保存的纠正内容？')) return;
      editing = { id: fact.id, text: fact.text, revision: fact.revision, requestId: crypto.randomUUID() };
      render(); controls(); field('memory-edit').focus();
    }), button('遗忘', () => {
      if (!confirm('确定遗忘这条' + (fact.scope === 'global' ? '全局' : '项目') + '记忆？它将不再用于后续对话。')) return;
      forgetRequestId ||= crypto.randomUUID();
      void perform(async () => {
        await request('change', 'POST', { id: fact.id, action: 'forget', expectedRevision: fact.revision, requestId: forgetRequestId });
        await refresh();
      }, '已遗忘这条记忆。');
    }, 'forget'));
  }
  row.append(actions);
  return item;
}
function render() {
  list.replaceChildren();
  if (!state) return;
  list.hidden = false;
  const pending = state.candidates.filter(item => item.status === 'pending');
  const memories = state.memory.facts.filter(item => item.state === 'active' || item.state === 'stale');
  field('memory-count').textContent = memories.length + ' 条记忆';
  field('add-memory').hidden = !state.memory.enabled;
  field('pending-filter').textContent = '待审 · ' + pending.length;
  document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  if (!state.memory.enabled) {
    field('results').textContent = '';
    empty('长期记忆未开启', '在配置中启用 discovery。');
    return;
  }
  const query = search.value.trim().toLocaleLowerCase();
  const facts = (filter === 'pending' ? pending : memories)
    .filter(item => filter === 'all' || filter === 'pending' || filter === 'preferences' && item.category === 'preferences' ||
      filter === 'work' && (['work', 'projects', 'environment'].includes(item.category) || item.domain === 'work') ||
      filter === 'life' && (item.category === 'life' || item.domain === 'life'))
    .filter(item => !query || [item.text, ...(item.evidence || []).map(source => source.quote)].join('\n').toLocaleLowerCase().includes(query))
    .sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  field('results').textContent = query || filter !== 'all' ? facts.length + (filter === 'pending' ? ' 条待审候选' : ' 条记忆') : '';
  if (!facts.length) empty(query ? '没有匹配的记忆' : filter === 'pending' ? '没有待审候选' : '暂无记忆',
    query ? '试试其他关键词或分类。' : filter === 'all' ? '在聊天中告诉 Kada 你想记住的内容。' : '');
  for (const fact of facts) list.append(card(fact, filter === 'pending'));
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
  editing = null; void perform(refresh, '已刷新。');
});
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; render(); controls(); }));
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
