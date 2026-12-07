import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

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
.settings-management .settings-content { max-width: 1040px; }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.memory-settings { display: flex; flex-wrap: wrap; gap: 14px 28px; padding: 16px 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); }
.memory-setting { display: flex; flex: 1 1 270px; align-items: center; justify-content: space-between; gap: 18px; min-width: 0; }
.memory-setting strong { display: block; font-size: 13px; font-weight: 550; }
.memory-setting small { display: block; color: var(--muted); font-size: 12px; }
.workspace-settings .memory-switch { position: relative; flex: none; min-height: 24px; width: 40px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb,var(--muted) 40%,var(--surface)); box-shadow: inset 0 0 0 1px var(--line); }
.memory-switch::after { content: ''; display: block; width: 20px; height: 20px; margin: 2px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px #0003; transform: translateX(0); }
.memory-switch[aria-checked=true] { background: #30b85b; }
.memory-switch[aria-checked=true]::after { transform: translateX(16px); }
.memory-switch:disabled { opacity: .5; }
.memory-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin: 22px 0 16px; }
.memory-filters { display: flex; flex-wrap: wrap; gap: 3px; padding: 3px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); }
.memory-filters button { padding: 6px 10px; border: 1px solid transparent; background: transparent; font-size: 12px; white-space: normal; }
.memory-filters button[aria-pressed=true] { border-color: var(--line); background: var(--surface); color: var(--ink); box-shadow: var(--card-shadow); }
#search { flex: 1 1 210px; max-width: 300px; min-width: 0; width: 100%; }
#facts { display: grid; gap: 12px; min-width: 0; }
.memory-card { min-width: 0; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: var(--card-shadow); }
.memory-text { margin: 0 0 12px; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 14px; }
.memory-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; color: var(--muted); font-size: 12px; }
.memory-pill { padding: 2px 8px; border-radius: 999px; background: var(--panel); color: var(--muted); }
.memory-card blockquote { margin: 14px 0 0; padding: 4px 12px; border-left: 2px solid var(--line); color: var(--muted); font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; }
.memory-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.memory-actions button { min-height: 32px; padding: 5px 10px; font-size: 12px; }
.memory-actions .forget { color: var(--error); background: transparent; border-color: transparent; }
.memory-editor { display: grid; gap: 8px; margin-top: 14px; }
.memory-editor label { font-size: 13px; font-weight: 550; }
.memory-editor textarea { width: 100%; min-width: 0; min-height: 100px; resize: vertical; }
.memory-editor .memory-actions { margin-top: 0; }
#results { margin: 0 0 12px; color: var(--muted); font-size: 12px; }
@media (prefers-color-scheme: dark) { .memory-switch[aria-checked=true] { background: #30d158; } }
@media (max-width: 680px) {
  .memory-filters { width: 100%; }
  .memory-filters button { flex: 1 1 auto; }
  #search { max-width: none; }
  .memory-card { padding: 16px; }
  .memory-setting { flex-basis: 100%; }
  .memory-actions button { min-height: 44px; }
}
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'memory', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>长期记忆</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <header class="settings-page-head"><div><h2>长期记忆</h2><p class="settings-subtitle">查看、纠正或遗忘 Kada 记住的个人偏好与项目背景。</p></div><div class="actions"><button id="refresh" type="button" disabled>刷新</button></div></header>
    <p id="status" role="status" aria-live="polite">正在读取长期记忆…</p>
    <div class="memory-settings" aria-label="记忆设置">
      <div class="memory-setting"><div><strong id="capture-label">自动记录新偏好</strong><small>从对话中保留有用的长期背景</small></div><button id="capture" class="memory-switch" type="button" role="switch" aria-checked="false" aria-labelledby="capture-label" disabled></button></div>
      <div class="memory-setting"><div><strong id="review-label">写入前先审核</strong><small>先放入待审候选，由你决定是否采纳</small></div><button id="review" class="memory-switch" type="button" role="switch" aria-checked="false" aria-labelledby="review-label" disabled></button></div>
    </div>
    <div class="memory-toolbar"><div class="memory-filters" role="group" aria-label="筛选记忆">
      <button type="button" data-filter="all" aria-pressed="true">全部</button><button type="button" data-filter="preferences" aria-pressed="false">偏好</button><button type="button" data-filter="work" aria-pressed="false">工作与项目</button><button type="button" data-filter="life" aria-pressed="false">个人生活</button><button id="pending-filter" type="button" data-filter="pending" aria-pressed="false">待审候选 · 0</button>
    </div><input id="search" type="search" placeholder="搜索记忆与来源" aria-label="搜索记忆与来源" disabled></div>
    <p id="results" role="status"></p><div id="facts" aria-label="记忆列表"></div>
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
  box.append(element('span', '✧', 'settings-empty-icon'), element('strong', title), element('p', description));
  list.append(box);
}
function button(text, action, className) {
  const control = element('button', text, className);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}
function card(fact, candidate) {
  const item = element('article', undefined, 'memory-card');
  item.append(element('p', fact.text, 'memory-text'));
  const meta = element('div', undefined, 'memory-meta');
  meta.append(element('span', candidate ? '待审核' : categories[fact.category] || '其他线索', 'memory-pill'),
    element('span', fact.scope === 'global' ? '全局' : '当前项目', 'memory-pill'),
    element('span', fact.certainty === 'stated' ? '明确说明' : '自动归纳'));
  const time = element('time');
  const at = fact.updatedAt || fact.createdAt;
  time.dateTime = new Date(at).toISOString();
  time.textContent = (candidate ? '提议于 ' : '更新于 ') + new Date(at).toLocaleString('zh-CN');
  meta.append(time);
  if (fact.state === 'stale') meta.append(element('span', '来源待更新', 'memory-pill'));
  item.append(meta);
  if (fact.evidence?.length) item.append(element('blockquote', fact.evidence[0].quote.slice(0, 220)));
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
    actions.append(button('保存纠正', () => {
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
    actions.append(button('编辑 / 纠正', () => {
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
  item.append(actions);
  return item;
}
function render() {
  list.replaceChildren();
  if (!state) return;
  const pending = state.candidates.filter(item => item.status === 'pending');
  field('pending-filter').textContent = '待审候选 · ' + pending.length;
  document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  if (!state.memory.enabled) {
    field('results').textContent = '';
    empty('让 Kada 慢慢了解你', '长期记忆尚未开启。在配置中启用 discovery 后，个人偏好与项目背景会在这里与你见面。');
    return;
  }
  const query = search.value.trim().toLocaleLowerCase();
  const facts = (filter === 'pending' ? pending : state.memory.facts.filter(item => item.state === 'active' || item.state === 'stale'))
    .filter(item => filter === 'all' || filter === 'pending' || filter === 'preferences' && item.category === 'preferences' ||
      filter === 'work' && (['work', 'projects', 'environment'].includes(item.category) || item.domain === 'work') ||
      filter === 'life' && (item.category === 'life' || item.domain === 'life'))
    .filter(item => !query || [item.text, ...(item.evidence || []).map(source => source.quote)].join('\n').toLocaleLowerCase().includes(query))
    .sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  field('results').textContent = facts.length + (filter === 'pending' ? ' 条待审候选' : ' 条记忆');
  if (!facts.length) empty(query ? '没有找到相关记忆' : filter === 'pending' ? '暂时没有待审候选' : '记忆从一次对话开始',
    query ? '换个关键词，或切换分类再看看。' : filter === 'pending' ? '需要你审核的新偏好会出现在这里。' : '告诉 Kada 你的偏好或项目背景，有用的长期信息会逐渐汇集在这里。');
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
document.querySelectorAll('.product-rail a,.settings-nav-item[href],.settings-back').forEach(link => link.addEventListener('click', event => {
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
