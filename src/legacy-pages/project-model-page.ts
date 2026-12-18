import { kadaWebTheme } from '../web-theme.js';
import { kadaBrandSymbol } from '../kada-brand.js';
import { workspaceConversationScript, workspaceIcons, workspaceShellStyle, workspaceToolbarActions } from '../workspace-shell.js';
import { workspaceSettingsScript, workspaceSettingsStyle } from '../workspace-settings.js';
import { workspaceFeedbackScript } from '../workspace-feedback.js';
import { settingsProductRailMarkup } from '../workbench-product-shell.js';
import { providerBrandIcons, providerBrandIconScript, providerBrandStyle } from '../provider-brand-icons.js';
import { resourceListSurface, settingsFormGroup, settingsPageHeader } from '../settings-components.js';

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
    ${providerBrandStyle}
    main { display: flex; flex-direction: column; }
    .settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
    .kada-titlebar { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: var(--settings-space-3); }
    .workspace-settings .kada-titlebar h1 { grid-column: 2; min-width: 0; color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 450; text-align: start; }
    .kada-titlebar h1::before { content: '/'; margin-right: var(--settings-space-2); }
    .kada-titlebar .workspace-toolbar-actions { grid-column: 3; justify-self: end; }
    .model-back { display: inline-flex; align-items: center; justify-self: start; font-size: var(--settings-font-control);line-height:var(--line-control); color: var(--muted); text-decoration: none; }
    @media (hover: hover) { .model-back:hover { color: var(--ink); } }
    #project { margin: var(--settings-space-1) 0 0; color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); overflow-wrap: anywhere; }
    #active-model-hero { min-width: 0; }
    #active-model-hero .provider-brand svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); }
    .model-identity { flex: 1; min-width: 0; text-align: start; overflow-wrap: anywhere; }
    #selected { display: inline; font-weight: 650; font-size: var(--settings-font-section);line-height:var(--line-section); letter-spacing: -.02em; }
    #active-model-hero .provider-dot { margin-inline-start: 8px; vertical-align: .1em; }
    .model-vendor { display: block; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
    .model-catalog-toolbar { width: 100%; min-width: 0; }
    .model-search-box { display:flex;align-items:center;gap:var(--settings-space-2);padding-inline:var(--settings-space-2);border:1px solid transparent;border-radius:var(--settings-radius-control);background:var(--panel);color:var(--muted); }
    .model-search-box:focus-within { border-color:var(--brand);background:var(--surface); }
    .model-search-box svg { flex: none; width: 16px; height: 16px; }
    #model-search { padding-inline: 0; border: 0; background: transparent; outline: none; }
    .model-search-box kbd { flex: none; padding: var(--settings-space-1) var(--settings-space-1); border: 1px solid var(--control-line); border-radius: 4px; font: inherit; font-size: var(--settings-font-caption); line-height: var(--settings-line-caption); }
    #model-search-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    #model-filters { display: flex; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; gap: var(--settings-space-1); padding: var(--settings-space-2) var(--settings-space-1) var(--settings-space-1); }
    #model-filters::-webkit-scrollbar { display: none; }
    #model-filters button { display: inline-flex; align-items: center; justify-content: center; flex: none; gap: var(--settings-space-1); min-height: var(--settings-control-height); padding: 0 var(--settings-space-2); border-radius: var(--settings-radius-control); border-color: transparent; background: transparent; color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; white-space: nowrap; }
    #model-filters .provider-brand {    color: inherit; }
    #model-filters .provider-brand svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); }
    #model-filters button[aria-pressed="true"] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 600; }
    #model-list { max-height:clamp(200px,44vh,360px);overflow-y:auto;scrollbar-width:thin;padding:0; }
    .model-option { display:flex;align-items:center;gap:var(--settings-space-2);width:100%;min-height:52px;padding:14px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:transparent; }
    .model-option[aria-selected="true"] { background: var(--brand-soft); }
    .model-name { display: block; font-weight: 550; }
    .model-tick { flex: none; width: 18px; height: 18px; color: var(--brand-ink); visibility: hidden; }
    .model-option[aria-selected="true"] .model-tick { visibility: visible; }
    @media (hover: hover) {
      #model-filters button[aria-pressed="false"]:hover:not(:disabled), .model-option[aria-selected="false"]:hover:not(:disabled) { background: var(--panel); }
    }
    #model-empty { margin: var(--settings-space-2); color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); }
    :is(#check,#reset,#save) { min-height:var(--settings-control-height);font-size:var(--settings-font-control);line-height:var(--line-control); }
    #check { flex: none; background: var(--surface); }
    #reset { border-color: transparent; background: transparent; color: var(--muted); }
    @media (hover: hover) { #check:hover:not(:disabled), #reset:hover:not(:disabled) { background: var(--hover); } }
    #status, #model-hint { margin: var(--settings-space-1) 0 0; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); overflow-wrap: anywhere; }
    #status { margin-top: var(--settings-space-3); }
    :is(#status,#model-hint):empty { display: none; }
    #status.error { color: var(--error); }
    #status.available { color: var(--mint-ink); }
    #save { min-width: 82px; background: var(--primary); color: var(--primary-fg); }
    #save:hover:not(:disabled) { background: var(--primary-hover); }
    .model-footer { display:flex;align-items:center;justify-content:space-between;gap:var(--settings-space-3);padding:14px 0; }
    .model-footer:has(#model-hint:empty):has(#model-actions[hidden]) { display: none; }
    #model-actions { margin: 0 0 0 auto; padding: 0; border: 0; background: transparent; box-shadow: none; }
    @media(min-width:681px) {
      .settings-shell .settings-window { min-height: 0; height: 100%; overflow: hidden; }
      .settings-shell .model-content { flex: 1; min-height: 0; overflow: auto; }
    }
    @media(max-width:680px) {
      :is(#check,#reset,#save,#model-search,#model-filters button) { min-height: var(--settings-control-height); }
      #model-search { font-size: var(--settings-font-section);line-height:var(--line-section); }
      .model-search-box kbd { display: none; }
      #model-actions { bottom: max(4px,env(safe-area-inset-bottom)); }
    }
  </style>
</head>
<body class="kada-desktop kada-controls light-workspace workspace-settings product-ui settings-shell">
${kadaBrandSymbol}
${workspaceIcons}
${providerBrandIcons}
${settingsProductRailMarkup({ panel: 'model', includeBaseIcons: false, includeBrandSymbol: false })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a id="model-back" href="/workbench?view=settings" class="model-back">← 返回设置</a><h1>项目模型</h1>${workspaceToolbarActions()}</header>
  <div class="model-content settings-content">
    ${settingsPageHeader({ title: '项目模型', subtitle: '选择当前项目使用的模型。', subtitleId: 'project' })}
    <section id="settings" class="settings-form-stack" aria-label="模型设置" hidden>
      ${settingsFormGroup({ title: '当前模型', body: String.raw`<div id="active-model-hero" class="settings-form-row">
        <span id="active-model-icon"></span>
        <div class="model-identity">
          <span id="selected"></span><span id="active-model-dot"></span>
          <span id="active-model-provider" class="model-vendor"></span>
        </div>
        <button type="button" id="check" aria-describedby="model-hint">测试</button>
      </div>` })}
      ${resourceListSurface({ label: '选择模型', toolbar: String.raw`<div class="model-catalog-toolbar"><div class="model-search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><use href="#i-search"></use></svg>
          <input id="model-search" class="workspace-model-search" type="search" aria-label="搜索模型" placeholder="搜索模型…" aria-controls="model-list" aria-describedby="model-search-status" aria-keyshortcuts="Control+K Meta+K">
          <kbd id="model-shortcut" aria-hidden="true">Ctrl K</kbd>
        </div><div id="model-filters" role="group" aria-label="按供应商筛选"></div></div>`, body: String.raw`
        <select id="model" hidden aria-hidden="true" aria-describedby="model-search-status"></select>
        <p id="model-search-status" class="workspace-model-status" role="status"></p>
        <div id="model-list" role="listbox" aria-label="模型"></div>
        <p id="model-empty" hidden>没有匹配的模型</p>
        <template id="model-option">
          <button type="button" class="model-option settings-row" role="option">
            <span class="model-identity"><span class="model-name"></span><span class="model-vendor"></span></span>
            <span class="provider-dot"></span>
            <svg class="model-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>
          </button>
        </template>
        <div class="model-footer">
          <p id="model-hint"></p>
          <div class="kada-action-row" id="model-actions" hidden>
            <button type="button" id="reset" hidden>恢复全局</button>
            <button type="button" id="save" class="primary">保存</button>
          </div>
        </div>` })}
    </section>
    <p id="status" role="status" aria-live="polite"></p>

  </div>
</main>
<script nonce="__MODEL_NONCE__">
${workspaceConversationScript}
${workspaceSettingsScript}
${workspaceFeedbackScript}
${providerBrandIconScript}
const field = id => document.getElementById(id);
const model = field('model'), check = field('check'), save = field('save'), reset = field('reset'), status = field('status');
const search = field('model-search'), list = field('model-list'), filters = field('model-filters');
const sessionKey = 'kada-project-model-session';
let token, settings, catalog = [], busy = false;
let vendor = '', rows = [], heroProvider = null;

const refOf = item => ({ provider: item.provider, modelId: item.id });
const keyOf = item => JSON.stringify(refOf(item));
const chosen = () => catalog.find(item => keyOf(item) === model.value);
const vendorNames = new Map([
  ['deepseek', 'DeepSeek'], ['anthropic', 'Anthropic'], ['claude', 'Claude'],
  ['openai', 'OpenAI'], ['openai-codex', 'OpenAI Codex'], ['codex', 'OpenAI Codex'],
  ['google', 'Google Gemini'], ['gemini', 'Google Gemini'], ['google-gemini-cli', 'Google Gemini CLI'],
  ['google-vertex', 'Google Vertex AI'], ['vertex', 'Google Vertex AI'],
  ['amazon-bedrock', 'Amazon Bedrock'], ['bedrock', 'Amazon Bedrock'], ['aws', 'AWS'],
]);
const vendorName = id => vendorNames.get(id) || id;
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
  const saved = settings?.selected;
  const pending = item && (item.provider !== saved?.provider || item.id !== saved?.modelId);
  const ref = item ? refOf(item) : saved;
  if (heroProvider !== ref?.provider) {
    heroProvider = ref?.provider;
    field('active-model-icon').replaceChildren(providerBrandIcon(heroProvider || ''));
  }
  field('selected').textContent = ref?.modelId || '未设置';
  field('active-model-provider').textContent = ref ? vendorName(ref.provider) : '';
  const verified = item?.check?.status === 'available';
  const failed = item?.check?.status === 'unavailable';
  const stored = ref && !pending && settings?.override && !failed;
  providerDot(field('active-model-dot'), verified || stored ? 'ready' : pending || failed ? 'warn' : 'idle',
    verified ? '连接检查通过' : failed ? item.check.message || '测试未通过' :
    stored ? '已保存项目模型' : pending ? '尚未检查此选择' : '尚无检查结果');
  model.disabled = search.disabled = busy || !catalog.length;
  check.disabled = busy || !item;
  save.disabled = busy || !verified;
  save.hidden = !pending && !busy;
  reset.hidden = !settings?.override;
  reset.disabled = busy || !settings?.override;
  field('model-actions').hidden = save.hidden && reset.hidden;
  field('model-hint').textContent = busy || !item || verified ? '' :
    !item.configured ? '请先连接此供应商的账号。' : '保存前请测试连接。';
  updateList();
}

function updateList() {
  const query = search.value.trim().toLocaleLowerCase();
  const options = new Set(model.options);
  const visible = [];
  for (const { item, option, row } of rows) {
    const selected = option.value === model.value;
    // The native select retains its selected option even when search excludes it.
    const selectedMatches = !selected || (option.textContent + ' ' + option.value + ' ' +
      option.dataset.search + ' ' + option.parentElement?.label).toLocaleLowerCase().includes(query);
    row.hidden = !options.has(option) || !selectedMatches || !!vendor && item.provider !== vendor;
    row.disabled = busy;
    row.setAttribute('aria-selected', String(selected));
    row.tabIndex = -1;
    if (!row.hidden) visible.push(row);
  }
  const tabStop = visible.find(row => row === document.activeElement) ||
    visible.find(row => row.getAttribute('aria-selected') === 'true') || visible[0];
  if (tabStop) tabStop.tabIndex = 0;
  field('model-empty').hidden = visible.length > 0;
  for (const button of filters.children) {
    button.disabled = busy;
    button.setAttribute('aria-pressed', String(button.value === vendor));
  }
}

function brandKind(id) {
  return providerBrands.get(String(id || '').toLowerCase().split(/[-_]/)[0]) || 'other';
}

function catalogFilter(id) {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = id;
  button.title = id ? vendorName(id) : '全部';
  button.setAttribute('aria-label', button.title);
  if (!id) { button.textContent = '全部'; return button; }
  if (brandKind(id) !== 'other') button.append(providerBrandIcon(id, true));
  else button.textContent = vendorName(id);
  return button;
}

async function refresh(preferred) {
  settings = await request('state');
  field('project').textContent = settings.project.split(/[\\/]/).filter(Boolean).at(-1) || settings.project;
  field('project').title = settings.project;
  const query = search.value;
  model.replaceChildren();
  catalog = settings.providers.flatMap(provider => provider.models.map(item => ({ ...item, provider: provider.id, configured: provider.authentication.configured })))
    .sort((a, b) => Number(b.configured) - Number(a.configured));
  const available = document.createElement('optgroup'); available.label = '已配置的供应商';
  const other = document.createElement('optgroup'); other.label = '其他模型（需连接账号）';
  rows = catalog.map(item => {
    const option = document.createElement('option');
    option.value = keyOf(item);
    option.textContent = vendorName(item.provider) + ' / ' + item.id + (item.configured ? '' : ' · 未配置凭据');
    option.dataset.search = item.name;
    (item.configured ? available : other).append(option);
    const row = field('model-option').content.firstElementChild.cloneNode(true);
    row.value = option.value;
    row.prepend(providerBrandIcon(item.provider));
    row.querySelector('.model-name').textContent = item.id;
    row.querySelector('.model-vendor').textContent = vendorName(item.provider);
    const verified = item.check?.status === 'available';
    providerDot(row.querySelector('.provider-dot'), verified ? 'ready' : !item.configured || item.check ? 'warn' : 'idle',
      verified ? '连接检查通过' : item.check?.message || (!item.configured ? '未配置凭据' : '尚未检查'));
    return { item, option, row };
  });
  if (available.childElementCount) model.append(available);
  if (other.childElementCount) model.append(other);
  const selected = preferred || settings.selected;
  const index = catalog.findIndex(item => selected && item.provider === selected.provider && item.id === selected.modelId);
  model.value = catalog.length ? keyOf(catalog[index < 0 ? 0 : index]) : '';
  const configuredVendors = new Set(catalog.filter(item => item.configured).map(item => item.provider));
  const seenBrand = new Set();
  const filterVendors = [];
  for (const item of catalog) {
    const id = item.provider;
    if (filterVendors.includes(id)) continue;
    const kind = brandKind(id);
    if (configuredVendors.has(id)) {
      filterVendors.push(id);
      if (kind !== 'other') seenBrand.add(kind);
    } else if (kind !== 'other' && !seenBrand.has(kind)) {
      seenBrand.add(kind);
      filterVendors.push(id);
    }
  }
  if (!filterVendors.includes(vendor)) vendor = '';
  filters.replaceChildren(catalogFilter(''), ...filterVendors.map(catalogFilter));
  list.replaceChildren(...rows.map(({ row }) => row));
  modelSearch.sync();
  search.value = query;
  if (query) search.dispatchEvent(new Event('input'));
  if (!preferred) unsaved.reset();
  field('settings').hidden = false;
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

search.addEventListener('input', updateList);
filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  vendor = button.value;
  updateList();
});
list.addEventListener('click', event => {
  const row = event.target.closest('.model-option');
  if (!row || row.disabled) return;
  model.value = row.value;
  model.dispatchEvent(new Event('change', { bubbles: true }));
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) field('model-shortcut').textContent = '⌘K';
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !field('settings').hidden && !search.disabled) {
    event.preventDefault();
    search.focus();
    return;
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  if (event.target !== search && !list.contains(event.target)) return;
  const visible = rows.map(({ row }) => row).filter(row => !row.hidden && !row.disabled);
  if (!visible.length) return;
  event.preventDefault();
  const index = visible.indexOf(event.target);
  const next = event.key === 'ArrowDown' ? index + 1 : index === -1 ? visible.length - 1 : index - 1;
  (visible[next] || search).focus();
  updateList();
});
model.addEventListener('change', () => {
  const previous = chosen()?.check;
  status.classList.toggle('error', previous?.status === 'unavailable');
  status.classList.remove('available');
  status.textContent = previous?.status === 'unavailable' ? previous.message || '测试未通过' : '';
  search.dispatchEvent(new Event('input'));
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
  status.textContent = '测试通过 · ' + elapsed + ' ms';
}, '测试中…', check));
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
