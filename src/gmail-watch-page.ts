import { brandIcon } from './brand-icons.js';
import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';
import { resourceListSurface, settingsEmptyCard, settingsFormGroup, settingsPageHeader } from './settings-components.js';

// Gogcli MIT watch start/status/renew/stop semantics adapted to original Kada owner DOM/tickets.
// Fixed source/license: third_party/Gogcli/GMAIL-WATCH-UI-SOURCES.json.
// OpenMausBot@3aec210 (Apache-2.0): src/components/EmailMailbox.tsx, src/components/TriggerCard.tsx,
// and src/components/SettingsPrimitives.tsx (mailbox source strip, status header, quick pause/resume).
// rakazo@e64d732 (Apache-2.0): apps/web/src/components/vault/BotEmailAddresses.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (header actions, hairline rows, violet confirmations).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (surface hierarchy).
// V2 grouping uses Kada's shared settings builders; the watch lifecycle and intent journal are retained.
export function gmailWatchDocument(nonce: string) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gmail 邮箱事件 · Kada</title>
<style>${kadaWebTheme}${workspaceSettingsStyle}
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.gmail-watch-crumb { display: inline-flex; align-items: center; gap: var(--settings-space-2); color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; }
.gmail-watch-crumb > span { color: color-mix(in srgb, var(--muted) 55%, transparent); }
.settings-management .gmail-watch-titlebar #project { max-width: min(240px, 45vw); }
.watch-page {     color: var(--ink); font-size: var(--settings-font-body);line-height:var(--line-body); }
.watch-page [hidden] { display: none !important; }
.watch-page p { margin: 0; }
.watch-page :is(p,button,summary,h2,.c1-row-copy,code) { overflow-wrap: anywhere; }
.watch-page .muted { color: var(--muted); }
.watch-page .workspace-icon { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.watch-page #watch-overview { margin-top: var(--settings-space-1); font-size: var(--settings-font-control);line-height:var(--line-control); }
.watch-page .actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1); }
.watch-page button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 500; }
.watch-page :is(.source-strip,.detail-head,.life-bar,.life-box) button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.settings-management .watch-page #notice:not(:empty) { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border-color: var(--brand-border); border-radius: var(--settings-radius-control); background: var(--brand-soft); color: var(--brand-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page :is(.warning,.life-box), .settings-management .watch-page #pending:not([hidden]) { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border: 1px solid color-mix(in srgb, var(--amber-ink) 28%, transparent); border-radius: var(--settings-radius-control); background: var(--amber-bg); color: var(--amber-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page :is(.warning.error,.life-box.danger), .settings-management .watch-page #notice.error { border-color: color-mix(in srgb, var(--error) 22%, transparent); background: var(--error-bg); color: var(--error); }
.settings-management .watch-page #pending:not([hidden]) { display: grid; gap: var(--settings-space-2); }
.settings-management .watch-page #pending h2 { margin: 0; font-size: var(--settings-font-control);line-height:var(--line-control); }

.watch-page .source-strip { display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:var(--settings-space-3);margin:0;padding:14px 0;border-bottom:1px solid var(--line); }
.watch-page :is(.strip-left,.detail-main) { display: flex; align-items: center; gap: var(--settings-space-2); min-width: 0; }
.watch-page .strip-left { flex: 1 1 250px; }
.watch-page .lead-tile { display: inline-grid; place-items: center; flex: none;   border: 1px solid var(--brand-border);   color: var(--brand-ink); }
.watch-page .lead-tile svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.watch-page .strip-left strong { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
.watch-page :is(#source-accounts,.meta-line,.life-hint) { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page .settings-resource-toolbar h3 { margin: 0; font-size: var(--settings-font-control); line-height: var(--settings-line-body); font-weight: 550; }
.watch-page .settings-resource-toolbar .filters { margin-inline-start: auto; }
.watch-page .settings-resource-toolbar select { width: auto; }
.watch-page .filters { display: flex; flex-wrap: wrap; gap: var(--settings-space-1); }
.watch-page .filters button { flex: none; min-height: 28px; padding: 2px 10px; border-color: var(--line); border-radius:var(--settings-radius-control); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: nowrap; }
.watch-page .filters button[aria-pressed=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 600; }
.watch-page #watches .watch-item { display: flex; align-items: flex-start; gap: var(--settings-space-2); width: 100%; padding: var(--settings-space-2) var(--settings-space-3); border: 0; border-bottom: 1px solid var(--line); border-inline-start: 2px solid transparent; border-radius: 0; background: transparent; text-align: start; }
.watch-page #watches .watch-item:hover:enabled { background: var(--hover); }
.watch-page #watches .watch-item[aria-current=true] { border-inline-start-color: var(--brand); background: var(--brand-soft); }
.watch-page #watches .watch-item[aria-current=true] strong { color: var(--brand-ink); }
.watch-page #watches .c1-dot { margin-top: var(--settings-space-1); }
.watch-page #watches :is(strong,small) { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.watch-page #watches strong { font-size: var(--settings-font-control);line-height:var(--line-control); }
.watch-page #watches small { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page #watches button:focus-visible { outline-offset: -2px; }

.settings-management .watch-page #detail { display:flex;flex-direction:column;gap:var(--settings-space-3);padding:14px 0;overflow:visible; }
.watch-page .settings-group:has(> .settings-group-surface > #detail > .settings-empty-card:only-child) { display: none; }
.watch-page #detail > .settings-empty { flex: 1; }
.watch-page .detail-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--settings-space-2); flex-wrap: wrap; }
.watch-page .detail-main { flex: 1 1 220px; align-items: flex-start; }
.watch-page .title-line { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1) var(--settings-space-2); }
.watch-page #detail h2 { margin: 0; font-size: var(--settings-font-section);line-height:var(--line-section); font-weight: 650; }
.watch-page .meta-line { margin-top: var(--settings-space-1); }
.watch-page .badge { display: inline-flex; align-items: center; min-height: 19px; padding: 0 var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-pill); background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
.watch-page .badge.mint { border-color: color-mix(in srgb, var(--mint-ink) 20%, transparent); background: var(--mint-bg); color: var(--mint-ink); }
.watch-page .badge.warn { border-color: color-mix(in srgb, var(--amber-ink) 28%, transparent); background: var(--amber-bg); color: var(--amber-ink); }
.watch-page .badge.danger { border-color: color-mix(in srgb, var(--error) 20%, transparent); background: var(--error-bg); color: var(--error); }
.watch-page :is(.kv-card,.routine-box,.disclosure,.watch-form > .c1-surface) { min-width:0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none; }
.watch-page :is(.kv-row,.watch-form .c1-row) {    font-size: var(--settings-font-control);line-height:var(--line-control); }
.watch-page .kv-label { flex: none; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page .kv-value { min-width: 0; font-weight: 500; text-align: end; overflow-wrap: anywhere; }
.watch-page :is(code,.source-select,#watches small) { font-family:var(--mono-font); }
.watch-page code { display: inline-block; min-width: 0; padding: var(--settings-space-1) var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-control); background: var(--inspector-bg); color: var(--ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page .routine-box { display:grid;gap:var(--settings-space-1);padding:14px 0;background:transparent; }
.watch-page .routine-box strong { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
.watch-page .routine-box p { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page .disclosure { padding:0; }
.watch-page .disclosure > summary { min-height: 36px; padding: var(--settings-space-2) 0; font-size: var(--settings-font-control);line-height:var(--line-control); }
.watch-page .disclosure[open] { padding-bottom: var(--settings-space-3); }
.watch-page .disclosure[open] > summary { margin-bottom: var(--settings-space-2); }
.watch-page .life-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--settings-space-2); margin-top: auto; padding-top: var(--settings-space-2); border-top: 1px solid var(--line); }
.watch-page .danger-ghost { border-color: transparent; background: transparent; color: var(--error); }
.watch-page .danger-ghost:hover:enabled { background: var(--error-bg); }
.watch-page #detail .life-box h2 { margin: 0 0 var(--settings-space-2); color: inherit; font-size: var(--settings-font-control);line-height:var(--line-control); }
.watch-page .life-box .watch-form > .c1-surface { border: 0; background: transparent; box-shadow: none; }
.watch-page .life-box .watch-form .check { padding: 0; }
.watch-page .life-box .c1-footer { padding: var(--settings-space-2) 0 0; border: 0; }

.watch-page :is(.watch-form,.watch-controls) { min-width: 0; margin: 0; padding: 0; border: 0; background: transparent; }
.watch-form > .c1-surface > div:empty { display: none; }
.watch-form > .c1-surface > p { padding:var(--settings-space-2) 0;border-top:1px solid var(--line); }
.watch-form .c1-row:has(textarea) { align-items: start; }
.watch-form .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: min(58%, 24rem); min-width: 0; box-sizing: border-box; }
.watch-form textarea { min-height: 6rem; }
.watch-form .check input { width: 34px; height: 19px; min-height: 19px; }
.watch-form .check input::before { width: 15px; height: 15px; }
.watch-form .check input:checked { background: var(--brand); }
.watch-form .check input:checked::before { transform: translateX(15px); }
.watch-form .check input:disabled { opacity: .45; }
.watch-form .check:has(input:enabled) { cursor: pointer; }
.watch-form .form-preview { margin: var(--settings-space-2) var(--settings-space-3); }
.watch-form .c1-footer { justify-content:flex-end;flex-wrap:wrap;gap:var(--settings-space-1);margin:0;padding:14px 0; }
.watch-page #detail > button { align-self: flex-start; }
@media (max-width: 680px) {
  .watch-page button, .watch-page :is(.source-strip,.detail-head,.life-bar,.life-box,.filters) button { min-height: var(--settings-control-height); }
}
@media (max-width: 520px) {
  .watch-form .c1-row:has(> :is(select,textarea,input:not([type=checkbox]))) { align-items: stretch; flex-direction: column; gap: var(--settings-space-1); }
  .watch-form .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: 100%; }
}
</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">${settingsProductRailMarkup({ panel: 'gmailWatches' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar gmail-watch-titlebar">
    <a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1 class="gmail-watch-crumb">Gmail 邮箱事件</h1><p id="project"></p>
  </header>
  <div class="settings-content watch-page">
    ${settingsPageHeader({ title: 'Gmail 邮箱事件', subtitle: '收到新邮件通知时，按你设定的规则提醒或执行任务。', subtitleId: 'watch-overview', actions: '<button id="rule" type="button" disabled>创建事件任务</button><button id="new" class="primary" type="button" disabled>登记邮箱通知</button>' })}
    <div hidden>
      <span id="active-count">—</span><span id="source-count">—</span><span id="scheduled-count">—</span>
    </div>
    <p id="notice" role="status" aria-live="polite"></p>
    <section id="pending" aria-label="待确认的操作" hidden></section>
    <div class="settings-form-stack">
    ${settingsFormGroup({ title: '邮箱来源', body: `<section class="source-strip" aria-labelledby="source-title">
      <div class="strip-left">
        ${brandIcon('gmail')}
        <div><strong id="source-title">已连接的 Gmail 邮箱</strong> <span id="watch-dot" class="c1-dot" role="img" title="读取中" aria-label="读取中"></span><p id="source-accounts">读取中…</p></div>
      </div>
      <button id="profiles" type="button" disabled>查看已配置来源</button>
    </section>` })}
    ${resourceListSurface({ label: '邮箱通知', toolbar: `<h3 id="watch-directory-title">邮箱通知</h3>
          <div id="watch-filters" class="filters" role="group" aria-label="筛选邮箱通知">
            <button type="button" data-filter="all" aria-pressed="true">全部</button>
            <button type="button" data-filter="active" aria-pressed="false">已登记</button>
            <button type="button" data-filter="other" aria-pressed="false">其他</button>
          </div>
        `, body: `<nav id="watches" aria-label="本项目 Gmail watch"></nav><div id="watch-list-empty" hidden>${settingsEmptyCard({ title: '还没有邮箱通知', description: '登记邮箱后，在这里查看通知状态。', icon: workspaceIcon('mail') })}</div>` })}
    ${settingsFormGroup({ title: '通知设置', body: `<section class="settings-detail" id="detail">${settingsEmptyCard({ title: '选择邮箱通知', description: '选择通知后查看配置与处理规则。', icon: workspaceIcon('mail') })}</section>` })}
    </div>
  </div>
</main>
<script nonce="${nonce}">${settingsSidebarScript}${gmailWatchScript}</script></body></html>`;
}

const gmailWatchScript=String.raw`
const prefix='/gmail-watches',byId=id=>document.getElementById(id),uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/,states={registering:'正在登记',active:'已登记',paused:'本机暂停接收',renewing:'正在续期',stopping:'正在停止',unknown:'远端结果未知',error:'操作被拒绝',outdated:'原任务已变化','resync-required':'原历史游标已过期',stopped:'已确认停止'};
const overviewCopy = byId('watch-overview').textContent;
byId('watch-overview').setAttribute('aria-live', 'polite');
const emptyDetail = byId('detail').firstElementChild;
const mailTile = document.querySelector('.source-strip .brand-tile');
let token=sessionStorage.getItem('kada-gmail-watch-session')||'',state,storageKey,storageRaw,journal,healthy=true,busy=false,currentId=null,reading=0,editing=false;
let watchFilter = 'all';
function el(tag,text,parent){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(parent)parent.append(node);return node;}
function statusTone(value) {
  if (value === 'active') return 'ready';
  if (['error','resync-required'].includes(value)) return 'error';
  return ['paused','stopped'].includes(value) ? 'idle' : 'warn';
}
function stateDot(value) {
  const dot = el('span');
  dot.className = 'c1-dot';
  dot.dataset.state = statusTone(value);
  dot.title = states[value] || value;
  dot.setAttribute('role', 'img');
  dot.setAttribute('aria-label', dot.title);
  return dot;
}
function watchRoster() {
  const nav = byId('watches');
  nav.replaceChildren();
  for (const row of state.watches) {
    const control = button(nav, undefined, () => inspect(row.id));
    control.className = 'watch-item';
    control.dataset.id = row.id;
    control.dataset.state = row.state;
    control.append(stateDot(row.state));
    const copy = el('span', undefined, control);
    copy.className = 'c1-row-copy';
    el('strong', row.name, copy);
    el('small', row.account, copy);
  }

  const active = state.watches.filter(row => row.state === 'active').length;
  const sources = state.profiles.length;
  byId('active-count').textContent = active;
  byId('source-count').textContent = sources;
  byId('scheduled-count').textContent = state.rules.filter(row => row.status === 'scheduled').length;
  byId('source-title').textContent = '已连接的 Gmail 邮箱';
  const accounts = [...new Set(state.profiles.map(profile => profile.account))];
  byId('source-accounts').textContent = sources
    ? accounts.slice(0, 3).join(' · ') + (accounts.length > 3 ? ' 等 ' + accounts.length + ' 个邮箱' : '')
    : '尚未连接邮箱，请先配置 Gmail 来源。';

  const problem = state.watches.find(row => statusTone(row.state) === 'error') ||
    state.watches.find(row => statusTone(row.state) === 'warn');
  byId('watch-overview').textContent = state.problem ? 'Gmail 邮箱通知状态读取异常。' : overviewCopy;
  const dot = byId('watch-dot');
  dot.dataset.state = state.problem ? 'error' : problem ? statusTone(problem.state) : active ? 'ready' : 'idle';
  dot.title = state.problem || (problem && (states[problem.state] || problem.state)) ||
    (state.watches.length ? active + ' 项已登记 · 共 ' + state.watches.length + ' 项' : '暂无通知');
  dot.setAttribute('aria-label', dot.title);
  applyWatchFilter();
}

function applyWatchFilter() {
  let visible = 0;
  for (const control of byId('watches').children) {
    const group = control.dataset.state === 'active' ? 'active' : 'other';
    control.hidden = watchFilter !== 'all' && watchFilter !== group;
    if (!control.hidden) visible++;
  }
  const empty = byId('watch-list-empty');
  empty.hidden = visible > 0;
  empty.querySelector('strong').textContent = state.watches.length ? '没有符合筛选条件的通知' : '还没有邮箱通知';
}

function setting(parent, title, value, code = false) {
  const row = el('div', undefined, parent);
  row.className = 'c1-row kv-row';
  el('span', title, row).className = 'kv-label';
  el(code ? 'code' : 'span', value, row).className = 'kv-value';
}
function fieldLabel(parent, title) {
  const label = el('label', undefined, parent);
  label.className = 'c1-row';
  el('span', title, label).className = 'c1-row-copy';
  return label;
}
function selectWatch(id){for(const node of byId('watches').querySelectorAll('button'))node.setAttribute('aria-current',String(node.dataset.id===id));}
function notice(text,error=false){byId('notice').textContent=text;byId('notice').className=error?'error':'';}
function canonical(value){return Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([key,item])=>[key,canonical(item)])):value;}
function serial(value){return JSON.stringify(canonical(value));}
function stamp(value){return Number.isFinite(value)?new Date(value).toLocaleString():'尚未确认';}
function input(parent,label,value='',multiline=false){const box=fieldLabel(parent,label),node=el(multiline?'textarea':'input',undefined,box);node.value=value;return node;}
function select(parent,label,rows,chosen=''){const box=fieldLabel(parent,label),node=el('select',undefined,box);for(const row of rows){const option=el('option',row.label,node);option.value=row.id;}node.value=chosen;return node;}
function check(parent,label){const box=fieldLabel(parent,label);box.classList.add('check');const node=el('input',undefined,box);node.type='checkbox';return node;}
function button(parent,title,work){const node=el('button',title,parent);node.type='button';node.addEventListener('click',()=>Promise.resolve().then(work).catch(error=>notice(error.message,true)));return node;}
function lock(){const held=busy||!healthy||!!journal?.pending;for(const node of document.querySelectorAll('#detail fieldset'))node.disabled=held;for(const id of ['new','rule','profiles'])byId(id).disabled=held;for(const node of byId('watches').querySelectorAll('button'))node.disabled=busy;}
function form(parent,title,submitTitle,work){el('h2',title,parent);const node=el('form',undefined,parent),fieldset=el('fieldset',undefined,node),fields=el('div',undefined,fieldset);fieldset.className='watch-form';fields.className='c1-surface';node.addEventListener('submit',event=>{event.preventDefault();if(busy||!healthy||journal.pending)return;Promise.resolve().then(work).catch(error=>notice(error.message,true));});return {node,fields,submit:()=>{const footer=el('div',undefined,fieldset);footer.className='c1-footer';const submit=el('button',submitTitle,footer);submit.type='submit';submit.className='secondary';lock();return submit;}};}
async function api(path,body){const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(40000)});const result=await response.json();if(!response.ok){const error=new Error(result.error||'原操作未完成');error.status=response.status;throw error;}return result;}
function intentValid(value){return value&&typeof value==='object'&&['save','renew','stop','enabled','rule'].includes(value.kind)&&typeof value.path==='string'&&typeof value.fingerprint==='string'&&typeof value.title==='string'&&value.body&&uuid.test(value.body.requestId)&&value.workspace===state.workspace&&(value.kind==='rule'?value.path==='/rules':value.kind==='save'?value.path==='/watches':new RegExp('^/watches/[a-f0-9-]{36}/'+value.kind+'$').test(value.path));}
function restore(){storageKey='kada-gmail-watch-intent:'+state.workspace;storageRaw=sessionStorage.getItem(storageKey);journal={version:1,workspace:state.workspace,pending:null,last:null,intents:{}};if(storageRaw){try{const saved=JSON.parse(storageRaw);if(saved.version!==1||saved.workspace!==state.workspace||!saved.intents||Array.isArray(saved.intents)||typeof saved.intents!=='object'||saved.pending&&!intentValid(saved.pending)||saved.last&&!intentValid(saved.last)||Object.entries(saved.intents).some(([key,value])=>!intentValid(value)||key!==value.fingerprint))throw new Error();journal=saved;}catch{healthy=false;notice('原待续记录不可读，已保留记录并停止新写入。',true);}}}
function persist(){if(!healthy)throw new Error('原待续记录不可用。');if(sessionStorage.getItem(storageKey)!==storageRaw){healthy=false;throw new Error('此原浏览器记录已变化，保留当前输入并停止新写入。');}const next=JSON.stringify(journal);sessionStorage.setItem(storageKey,next);storageRaw=next;}
function pendingView(){
  const panel = byId('pending');
  panel.replaceChildren();
  const original = journal?.pending;
  panel.hidden = !original;
  if (original) {
    el('h2', '操作结果尚未确认', panel);
    el('p', original.title, panel);
    el('p', '原编号 ' + original.body.requestId, panel).className = 'muted';
    const actions = el('div', undefined, panel);
    actions.className = 'actions';
    for (const [title, work] of [
      ['读取处理结果', () => settle(original)],
      ['明确续办原内容', () => send(original)],
      ['仅结束本机等待', () => dismissWait(original)]
    ]) button(actions, title, work).disabled = busy;
    el('p', original.kind === 'save'
      ? '登记结果未知时不会自动重发 watch；续办只查询原登记。需要改变邮箱级 watch 时，须回原记录明确授权续期或停止。'
      : '结束本机等待不取消远端效果，原编号与输入仍保留。', panel).className = 'muted';
  }
  lock();
}
function buildIntent(kind,path,fields,title){if(busy||!healthy||journal.pending)throw new Error('先处理待确认操作。');const fingerprint=serial([state.workspace,kind,path,fields]),saved=journal.intents[fingerprint];if(saved)return saved;if(Object.keys(journal.intents).length>=256)throw new Error('本浏览器待续历史已到上限，请先确认原记录。');const intent={kind,path,title,workspace:state.workspace,fingerprint,body:{...fields,requestId:crypto.randomUUID()}};journal.intents[fingerprint]=intent;persist();return intent;}
function validResult(intent,result){if(!result||typeof result!=='object'||!Number.isSafeInteger(result.revision)||result.revision<1)return false;if(intent.kind==='rule')return result.recorded===true&&typeof result.id==='string'&&result.id.startsWith('gmail-watch-rule-')&&result.revision===1;if(!uuid.test(result.id)||typeof result.enabled!=='boolean'||typeof result.state!=='string')return false;if(intent.kind==='save')return result.revision===1;return result.id===intent.path.split('/')[2]&&result.revision===intent.body.revision+1;}
async function receipt(intent){if(intent.kind==='rule'){const envelope=await api('/rules/receipt',intent.body);if(envelope.kind!=='rule'||envelope.requestId!==intent.body.requestId)throw new Error('原本机任务回执不匹配。');return envelope;}const row=await api('/operations/'+encodeURIComponent(intent.body.requestId));if(row.operation&&(row.operation.kind!==intent.kind||intent.kind!=='save'&&row.operation.watchId!==intent.path.split('/')[2]))throw new Error('原 watch 回执目标不匹配。');return row;}
async function finish(intent,result){if(!validResult(intent,result))throw new Error('原结果身份或版本不匹配，保留同一请求。');if(journal.pending?.body.requestId!==intent.body.requestId)throw new Error('迟到的原结果不能清除另一请求。');journal.last=intent;journal.pending=null;if(journal.intents[intent.fingerprint]?.body.requestId===intent.body.requestId)delete journal.intents[intent.fingerprint];persist();busy=false;editing=false;currentId=intent.kind==='rule'?null:result.id;pendingView();await refresh(true);if(intent.kind==='rule')createWatch(result.id);notice(intent.title+'已由原记录确认；实际任务执行和邮件事件另行读取。');}
async function settle(intent){if(busy)return;busy=true;pendingView();try{const row=await receipt(intent);if(row.result)await finish(intent,row.result);else if(row.operation?.state==='failed'){journal.last=intent;journal.pending=null;if(journal.intents[intent.fingerprint]?.body.requestId===intent.body.requestId)delete journal.intents[intent.fingerprint];persist();notice(row.operation.problem||'原操作确定被拒绝，未确认远端效果。原表单输入保留。',true);}else notice('尚无确认成功的原记录，继续保留待确认操作；不要换编号重新登记。');}catch(error){notice(error.message,true);}finally{busy=false;pendingView();}}
function dismissWait(intent){if(busy||journal.pending?.body.requestId!==intent.body.requestId)return;journal.last=intent;journal.pending=null;persist();editing=false;pendingView();notice('只结束本机等待；待确认操作、原输入及未知远端效果保留。');refresh(true).catch(error=>notice(error.message,true));}
async function send(intent){if(busy||!healthy)return;if(journal.pending&&journal.pending.body.requestId!==intent.body.requestId)throw new Error('先处理待确认操作。');journal.pending=intent;persist();busy=true;pendingView();notice('正在提交：'+intent.title);try{const response=await api(intent.path,intent.body);const result=intent.kind==='rule'?response.result:response;if(intent.kind==='rule'&&(response.kind!=='rule'||response.requestId!==intent.body.requestId))throw new Error('原事件任务响应不匹配。');await finish(intent,result);}catch(error){notice(error.message+'。原结果和编号已保留，可读处理结果。',true);}finally{busy=false;pendingView();}}
function mutate(kind,path,fields,title){return send(buildIntent(kind,path,fields,title));}
function configured(parent, profile) {
  const card = el('div', undefined, parent);
  card.className = 'kv-card';
  setting(card, '邮箱来源', profile.account + ' · ' + profile.id, true);
  setting(card, '原主题', profile.topic, true);
  setting(card, '原推送订阅', profile.subscription, true);
  setting(card, '原回调', profile.callbackUrl, true);
  if (profile.pushServiceAccountEmail) setting(card, '推送服务账户', profile.pushServiceAccountEmail, true);
  setting(card, '标签', profile.labelIds.length ? profile.labelIds.join('、') : '全部标签');
  setting(card, '维护间隔', profile.renewalMinutes + ' 分钟');
}

function profiles() {
  if (busy || journal.pending) return;
  editing = false;
  currentId = null;
  selectWatch(null);
  const panel = byId('detail');
  panel.replaceChildren();
  el('h2', '宿主已配置的 Gmail 来源', panel);
  for (const profile of state.profiles) {
    const box = el('details', undefined, panel);
    box.className = 'disclosure';
    el('summary', profile.id + ' · ' + profile.account, box);
    configured(box, profile);
  }
  if (!state.profiles.length) el('p', '尚未配置 gmailWatches；先在原宿主配置实际账号、OAuth 引用和 Pub/Sub 资源。此处没有自动云端设置。', panel);
  lock();
}

function selectProfile(parent, label) {
  const control = select(parent, label, [
    {id: '', label: '选择来源'},
    ...state.profiles.map(row => ({id: row.id, label: row.id + ' · ' + row.account}))
  ]);
  control.className = 'source-select';
  control.required = true;
  return control;
}
function ruleSummary(parent,rule){parent.replaceChildren();if(!rule)return;el('p',rule.objective,parent);el('p','原版本 '+rule.revision+' · '+rule.status+' · '+(rule.action==='notify'?'仅通知':'任务'),parent).className='muted';if(rule.budget)el('p','每次预算 $'+rule.budget.maxEstimatedCostUsd+' · '+Math.round(rule.budget.maxDurationMs/60000)+' 分钟',parent);}
function createWatch(selectedRule){if(busy||journal.pending||!healthy)return;editing=true;currentId=null;selectWatch(null);const panel=byId('detail');panel.replaceChildren();let name,profile,rule,ack;const formView=form(panel,'登记邮箱 watch','明确登记邮箱级 watch',()=>{const original=state.profiles.find(row=>row.id===profile.value),target=state.rules.find(row=>row.id===rule.value);if(!original||!target||target.status!=='scheduled'||target.event?.source!=='webhook'||target.event.type!=='gmail-watch')throw new Error('选择当前原来源和已安排的 Gmail 事件任务。');if(target.event.equals?.profileId&&target.event.equals.profileId!==original.id||target.event.equals?.account&&target.event.equals.account.toLowerCase()!==original.account.toLowerCase())throw new Error('原事件任务的来源过滤与所选邮箱不匹配。');if(!ack.checked)return;return mutate('save','/watches',{name:name.value.trim(),profileId:original.id,routineId:target.id,routineRevision:target.revision,acknowledgeMailboxWatch:true},'登记 '+original.account+' 的邮箱 watch');});
name=input(formView.fields,'本机 watch 名称');name.maxLength=80;name.required=true;profile=selectProfile(formView.fields,'已配置邮箱来源');const source=el('div',undefined,formView.fields);source.className='form-preview';profile.addEventListener('change',()=>{source.replaceChildren();const row=state.profiles.find(row=>row.id===profile.value);if(row)configured(source,row);});
rule=select(formView.fields,'原生 Gmail 事件任务',[{id:'',label:'选择当前已安排任务'},...state.rules.filter(row=>row.status==='scheduled').map(row=>({id:row.id,label:row.objective.slice(0,90)+' · 版本 '+row.revision}))],selectedRule||'');rule.required=true;const summary=el('div',undefined,formView.fields);summary.className='routine-box form-preview';ruleSummary(summary,state.rules.find(row=>row.id===rule.value));rule.addEventListener('change',()=>ruleSummary(summary,state.rules.find(row=>row.id===rule.value)));
el('p','Gmail 每个邮箱只有一个 watch，登记或续期可能替换其他应用的 watch；没有可用于证明远端归属的查询接口。请先确认该邮箱由此宿主管理。',formView.fields).className='muted';ack=check(formView.fields,'我明确授权管理此账号的邮箱级 watch，并已确认主题、订阅、回调和其他应用占用。');ack.required=true;formView.submit();button(panel,'返回已配置来源',()=>{editing=false;profiles();});lock();}
function createRule(){if(busy||journal.pending||!healthy)return;editing=true;currentId=null;selectWatch(null);const panel=byId('detail');panel.replaceChildren();let profile,action,objective,assistant,cost,minutes;const f=form(panel,'创建本机 Gmail 事件任务','只保存原生任务',()=>{const body={profileId:profile.value,action:action.value,objective:objective.value.trim()};if(body.action==='task'){body.budget={maxEstimatedCostUsd:Number(cost.value),maxDurationMs:Number(minutes.value)*60000};if(assistant.value){const role=state.assistants.find(row=>row.id===assistant.value);if(!role)throw new Error('原助手目录已变化。');body.assistant={id:role.id,revision:role.revision};}}return mutate('rule','/rules',body,'创建 Gmail 原生事件任务');});
profile=selectProfile(f.fields,'固定邮箱来源');action=select(f.fields,'收到原 Gmail 事件后',[{id:'notify',label:'仅发本机通知'},{id:'task',label:'按预算交给原助手执行'}]);objective=input(f.fields,'通知内容或任务要求','',true);objective.maxLength=16000;objective.required=true;const task=el('div',undefined,f.fields);assistant=select(task,'固定当前项目助手',[{id:'',label:'原项目默认助手'},...state.assistants.map(row=>({id:row.id,label:row.name+' · 版本 '+row.revision}))]);cost=input(task,'每次最高估算费用（美元）','0.5');cost.type='number';cost.min='0.001';cost.max='1000';cost.step='0.001';minutes=input(task,'每次最长运行（分钟）','10');minutes.type='number';minutes.min='1';minutes.max='1440';minutes.step='1';function mode(){task.hidden=action.value!=='task';cost.required=minutes.required=action.value==='task';}action.addEventListener('change',mode);mode();el('p','这里只创建本项目原生 event 规则：webhook / gmail-watch，精确匹配所选 profileId。不会登记云端 watch、执行任务或批准动作；事件只含原消息编号和变化类型，不含邮件主题正文。',f.fields).className='muted';f.submit();button(panel,'返回已配置来源',()=>{editing=false;profiles();});}

function lifecycle(parent, row) {
  const bar = el('div', undefined, parent);
  bar.className = 'life-bar';
  el('p', '本机暂停期间，远端邮箱通知仍有效。', bar).className = 'life-hint';
  const actions = el('fieldset', undefined, bar);
  actions.className = 'actions watch-controls';
  let closeAction;
  for (const action of [
    {
      kind: 'renew', label: '明确续期…', title: '明确续期原邮箱 watch',
      confirm: '确认邮箱级续期', intentTitle: '续期原邮箱 watch',
      copy: '已确认仍由本机管理此原账号；续期保留原历史游标，不代替过期游标恢复。'
    },
    {
      kind: 'stop', label: '停止邮箱 watch…', title: '停止整个邮箱的远端 watch',
      confirm: '确认停止整个邮箱 watch', intentTitle: '停止整个邮箱 watch',
      copy: '我明确授权 Gmail users.stop：会停止此邮箱全部 watch，不只是本项目接收；原任务和历史保留。'
    }
  ]) {
    const card = el('section');
    card.className = action.kind === 'stop' ? 'life-box danger' : 'life-box';
    card.id = 'watch-confirm-' + action.kind;
    card.hidden = true;
    bar.before(card);

    const view = form(card, action.title, action.confirm, () => {
      if (ack.checked) return mutate(action.kind, '/watches/' + row.id + '/' + action.kind, {
        revision: row.revision, acknowledgeMailboxWatch: true
      }, action.intentTitle);
    });
    const ack = check(view.fields, action.copy);
    ack.required = true;
    const submit = view.submit();
    submit.disabled = true;
    ack.addEventListener('change', () => { submit.disabled = !ack.checked; });

    function close() {
      card.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      ack.checked = false;
      submit.disabled = true;
      closeAction = undefined;
    }
    const trigger = button(actions, action.label, () => {
      if (!card.hidden) {
        close();
        return;
      }
      closeAction?.();
      closeAction = close;
      card.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      ack.focus();
    });
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', card.id);
    if (action.kind === 'stop') trigger.className = 'danger-ghost';
    const cancel = button(submit.parentElement, '取消', () => {
      close();
      trigger.focus();
    });
    submit.before(cancel);
  }
}

function inspect(id) {
  if (busy) return;
  editing = false;
  const row = state.watches.find(item => item.id === id);
  const panel = byId('detail');
  currentId = row ? id : null;
  selectWatch(currentId);
  if (!row) {
    panel.replaceChildren(emptyDetail);
    lock();
    return;
  }
  panel.replaceChildren();
  const canOperate = row.state !== 'stopped' && row.currentProfile;
  const head = el('div', undefined, panel);
  head.className = 'detail-head';
  const main = el('div', undefined, head);
  main.className = 'detail-main';
  main.append(mailTile.cloneNode(true));
  const copy = el('div', undefined, main);
  copy.className = 'c1-row-copy';
  const title = el('div', undefined, copy);
  title.className = 'title-line';
  el('h2', row.name, title);
  const tone = {ready: 'mint', error: 'danger', warn: 'warn', idle: ''}[statusTone(row.state)];
  el('span', states[row.state] || row.state, title).className = tone ? 'badge ' + tone : 'badge';
  el('p', '受理 ' + row.received + ' · 过滤 ' + row.filtered + ' · 版本 ' + row.revision, copy).className = 'meta-line';
  if (canOperate) {
    const controls = el('fieldset', undefined, head);
    controls.className = 'watch-controls';
    const label = row.enabled ? '暂停本机接收' : '恢复本机接收';
    button(controls, label, () => mutate('enabled', '/watches/' + row.id + '/enabled', {
      revision: row.revision, enabled: !row.enabled
    }, label));
  }

  if (row.problem) el('p', row.problem, panel).className = 'warning error';
  if (row.pending) el('p', '原远端请求未决：' + row.pending.kind + ' / ' + row.pending.requestId, panel).className = 'warning';
  if (row.pendingEvents) el('p', '原冻结事件批次仍待受理：' + row.pendingEvents, panel).className = 'warning';
  if (row.state === 'resync-required') el('p', 'Gmail 已拒绝旧历史游标。此处不自动清空、前移或猜测遗漏邮件；需在工作台明确处理后续工作。', panel).className = 'warning error';
  if (row.state === 'stopped') el('p', '远端邮箱 watch 已由原停止请求确认；原任务、历史和回执保留。', panel).className = 'warning';
  if (!row.currentProfile) el('p', '原来源配置已变化。恢复准确原账号、主题、订阅、回调和凭据引用后再操作。', panel).className = 'warning';

  const settings = el('div', undefined, panel);
  settings.className = 'kv-card';
  setting(settings, '邮箱来源', row.account + ' · ' + row.profileId, true);
  setting(settings, '有效期与游标', '到期 ' + stamp(row.expiration) + ' · ' + (row.cursor || '尚无确认基准'));

  const rule = el('div', undefined, panel);
  rule.className = 'routine-box';
  el('strong', '关联原生 Gmail 事件任务', rule);
  ruleSummary(el('div', undefined, rule), state.rules.find(item => item.id === row.routineId));
  el('p', '固定原任务 ' + row.routineId + ' · 版本 ' + row.routineRevision, rule);
  const profile = state.profiles.find(item => item.id === row.profileId);
  if (profile) {
    const box = el('details', undefined, panel);
    box.className = 'disclosure';
    el('summary', '原云端来源配置', box);
    configured(box, profile);
  }
  if (canOperate) lifecycle(panel, row);
  lock();
}

async function refresh(reopen=false){if(busy)return;const serial=++reading,next=await api('/state');if(serial!==reading)return;state=next;if(!journal)restore();byId('project').title=state.workspace;byId('project').textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;if(state.problem)notice(state.problem,true);watchRoster();selectWatch(currentId);pendingView();if(reopen&&currentId)inspect(currentId);}
const filters = byId('watch-filters').querySelectorAll('button');
for (const filter of filters) {
  filter.addEventListener('click', () => {
    watchFilter = filter.dataset.filter;
    for (const control of filters) control.setAttribute('aria-pressed', String(control === filter));
    if (state) applyWatchFilter();
  });
}
byId('new').addEventListener('click',()=>createWatch());byId('rule').addEventListener('click',createRule);byId('profiles').addEventListener('click',profiles);
(async()=>{if(location.hash){const ticket=location.hash.slice(1);history.replaceState(null,'',location.pathname);const session=await api('/session',{ticket});token=session.token;sessionStorage.setItem('kada-gmail-watch-session',token);}if(!token)throw new Error('请从原工作台重新打开 Gmail watch 管理。');await refresh();})().catch(error=>notice(error.message,true));
`;
