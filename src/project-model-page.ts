import { kadaWebTheme } from './web-theme.js';
import { kadaBrandSymbol } from './kada-brand.js';
import { workspaceConversationScript, workspaceIcons, workspaceShellStyle, workspaceToolbarActions } from './workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from './workspace-settings.js';
import { workspaceFeedbackScript } from './workspace-feedback.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

export const projectModelPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>项目模型 · Kada</title>
  <style>
    ${kadaWebTheme}
    ${workspaceShellStyle}
    ${workspaceSettingsStyle}
    main { display: flex; flex-direction: column; }
    .settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
    .kada-titlebar { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 12px; }
    .workspace-settings .kada-titlebar h1 { grid-column: 2; min-width: 0; color: var(--muted); font-size: 13px; font-weight: 450; text-align: start; }
    .kada-titlebar h1::before { content: '/'; margin-right: 8px; }
    .kada-titlebar .workspace-toolbar-actions { grid-column: 3; justify-self: end; }
    .model-back { display: inline-flex; align-items: center; justify-self: start; font-size: 13px; color: var(--muted); text-decoration: none; }
    @media (hover: hover) { .model-back:hover { color: var(--ink); } }
    .kada-content { flex: 1; display: flex; flex-direction: column; width: min(100%,860px); margin-inline: auto; padding: 28px 32px; }
    .model-heading { margin-bottom: 24px; }
    .model-heading h1 { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 650; letter-spacing: -.02em; }
    #project { margin: 6px 0 0; color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
    .kada-preference { grid-template-columns: 130px minmax(0,1fr); align-items: start; padding: 20px; }
    .kada-preference > label { padding-top: 9px; font-weight: 500; }
    .model-choice { display: flex; align-items: start; gap: 12px; }
    .model-choice > button { flex: none; }
    .model-field { flex: 1; min-width: 0; }
    :is(#check,#reset,#save) { min-height: 36px; font-size: 13px; }
    #check, #reset { border-color: transparent; background: transparent; color: var(--muted); }
    @media (hover: hover) { #check:hover:not(:disabled), #reset:hover:not(:disabled) { background: var(--hover); } }
    #selected, #status { color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
    #selected { margin: 13px 0 0; }
    #status { min-height: 21px; margin: 16px 0 0; }
    #status:empty { display: none; }
    #status.error { color: var(--error); }
    #model-hint { margin-top: 9px; color: var(--muted); font-size: 12px; }
    #save { min-width: 135px; }
    .model-rule { display: none; }
    .kada-action-row { margin-top: 20px; padding-top: 0; }
    @media(min-width:681px) {
      .settings-shell .settings-window { min-height: 0; height: 100%; overflow: hidden; }
      .kada-content { min-height: 0; overflow: auto; }
    }
    @media(max-width:680px) {
      .kada-content { padding: 26px 20px; }
      .kada-preference { grid-template-columns: minmax(0,1fr); gap: 8px; }
      .kada-preference > label { padding-top: 0; }
      #status { margin-left: 0; }
      .model-choice { gap: 8px; }
      :is(#model,#check,#reset,#save,#model-search) { min-height: 44px; }
      :is(#model,#model-search) { font-size: 16px; }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}
${workspaceIcons}
${settingsProductRailMarkup({ panel: 'model', includeBaseIcons: false, includeBrandSymbol: false })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a id="model-back" href="/workbench?view=settings" class="model-back">← 返回设置</a><h1>项目模型</h1>${workspaceToolbarActions()}</header>
  <div class="kada-content">
    <header class="model-heading"><h1>项目模型</h1><p id="project"></p></header>
    <section id="settings" aria-label="模型设置" hidden>
      <div class="kada-preference">
        <label for="model">默认模型</label>
        <div>
          <div class="model-choice"><div class="model-field workspace-model-options"><input id="model-search" class="workspace-model-search" type="search" aria-label="搜索模型" placeholder="搜索模型或供应商" aria-describedby="model-search-status"><select id="model" aria-describedby="model-search-status"></select><p id="model-search-status" class="workspace-model-status" role="status"></p></div><button type="button" id="check">检查连接</button></div>
          <p id="selected"></p>
          <p id="model-hint" class="kada-help"></p>
        </div>
      </div>
    </section>
    <p id="status" role="status" aria-live="polite"></p>
    <div class="model-rule" id="model-rule" hidden></div>
    <div class="kada-action-row" id="model-actions" hidden>
      <button type="button" id="reset">恢复全局模型</button>
      <button type="button" id="save" class="primary">保存项目模型</button>
    </div>
  </div>
</main>
<script nonce="__MODEL_NONCE__">
${workspaceConversationScript}
${workspaceSettingsScript}
${workspaceFeedbackScript}
const field = id => document.getElementById(id);
const model = field('model'), check = field('check'), save = field('save'), reset = field('reset'), status = field('status');
const sessionKey = 'kada-project-model-session';
let token, settings, catalog = [], busy = false;

const label = ref => ref ? ref.provider + ' / ' + ref.modelId : '未设置';
const chosen = () => catalog.find(item => JSON.stringify(refOf(item)) === model.value);
const refOf = item => ({ provider: item.provider, modelId: item.id });
const modelSearch = workspaceSelectSearch(model, field('model-search'), field('model-search-status'));
const unsaved = workspaceUnsaved(() => chosen() ? refOf(chosen()) : null);
const leave = () => { if (busy || !unsaved.allow()) return false; unsaved.discard(); return true; };
document.querySelector('.model-back').addEventListener('click', event => { if (!leave()) event.preventDefault(); });
document.querySelectorAll('.product-rail a[href], .settings-nav-item[href]').forEach(link => {
  link.addEventListener('click', event => { if (!leave()) event.preventDefault(); });
});

async function request(path, method = 'GET', value) {
  const response = await fetch('/project-model/' + path, { method, headers: {
    ...(token ? {Authorization: 'Bearer ' + token} : {}), ...(value ? {'Content-Type': 'application/json'} : {}),
  }, ...(value ? {body: JSON.stringify(value)} : {}) });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(sessionKey);
    throw new Error(result.error || '设置请求失败');
  }
  return result;
}

function controls() {
  const item = chosen();
  model.title = item ? label(refOf(item)) : '';
  model.disabled = busy || !catalog.length;
  field('model-search').disabled = busy || !catalog.length;
  check.disabled = busy || !item;
  save.disabled = busy || !item || item.check?.status !== 'available';
  reset.disabled = busy || !settings?.override;
  field('model-hint').textContent = busy ? '' : !item ? '请先选择模型。' : !item.configured ? '此供应商尚未配置凭据，请先连接模型账号。'
    : item.check?.status === 'available' ? '连接已验证，可以保存为此项目的默认模型。' : '保存前，请先点击“检查连接”。';
}

async function refresh(preferred) {
  settings = await request('state');
  field('project').textContent = settings.project.split(/[\\/]/).filter(Boolean).at(-1) || settings.project;
  field('project').title = settings.project;
  field('selected').textContent = (settings.override ? '当前项目模型 ' : '继承全局模型 ') + label(settings.selected);
  model.replaceChildren();
  catalog = settings.providers.flatMap(provider => provider.models.map(item => ({ ...item, provider: provider.id, configured: provider.authentication.configured })))
    .sort((a, b) => Number(b.configured) - Number(a.configured));
  const available = document.createElement('optgroup'); available.label = '已配置的供应商';
  const other = document.createElement('optgroup'); other.label = '其他模型（需连接账号）';
  for (const item of catalog) {
    const option = document.createElement('option');
    option.value = JSON.stringify(refOf(item));
    option.textContent = label(refOf(item)) + (item.configured ? '' : ' · 未配置凭据');
    (item.configured ? available : other).append(option);
  }
  if (available.childElementCount) model.append(available);
  if (other.childElementCount) model.append(other);
  const selected = preferred || settings.selected;
  const index = catalog.findIndex(item => selected && item.provider === selected.provider && item.id === selected.modelId);
  model.value = catalog.length ? JSON.stringify(refOf(catalog[index < 0 ? 0 : index])) : '';
  modelSearch.sync();
  if (!preferred) unsaved.reset();
  field('settings').hidden = field('model-actions').hidden = field('model-rule').hidden = false;
  controls();
}

async function perform(action, progress, control) {
  if (busy) return;
  busy = true;
  status.classList.remove('error', 'available');
  status.textContent = progress;
  controls();
  workspaceButtonBusy(control, true, progress.endsWith('…') ? progress : progress + '…');
  try { await action(); }
  catch (error) { status.classList.add('error'); status.textContent = error.message; }
  finally { busy = false; workspaceButtonBusy(control, false); controls(); }
}

model.addEventListener('change', () => {
  status.classList.remove('error');
  const previous = chosen()?.check;
  status.classList.toggle('available', previous?.status === 'available');
  status.textContent = previous?.message || (previous?.status === 'available' ? '连接检查通过' : '');
  controls();
});
check.addEventListener('click', () => void perform(async () => {
  const selected = refOf(chosen());
  const started = performance.now();
  const checked = await request('check', 'POST', selected);
  const elapsed = Math.round(performance.now() - started);
  await refresh(selected);
  if (checked.status !== 'available') throw new Error(checked.message || '连接检查失败');
  status.classList.add('available');
  status.textContent = '连接检查通过 · 检查耗时 ' + elapsed + ' ms';
}, '检查中…', check));
save.addEventListener('click', () => void perform(async () => {
  const selected = refOf(chosen());
  await request('model', 'POST', selected);
  await refresh(selected);
  unsaved.reset();
  status.textContent = '已保存项目模型';
}, '正在保存', save));
reset.addEventListener('click', () => void perform(async () => {
  await request('model', 'DELETE');
  await refresh();
  status.textContent = '已恢复全局模型';
}, '正在恢复', reset));

async function open() {
  const ticket = location.hash.slice(1);
  if (ticket) {
    history.replaceState(null, '', location.pathname);
    token = (await request('session', 'POST', {ticket})).token;
    sessionStorage.setItem(sessionKey, token);
  } else token = sessionStorage.getItem(sessionKey);
  if (!token) throw new Error('请从 Kada 的 model browser 命令打开项目设置。');
  await refresh();
  void showWorkspaceConversations({}, leave).catch(() => {});
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; });
</script>
</body>
</html>`;
