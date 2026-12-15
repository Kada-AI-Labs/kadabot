import { brandIcon } from './brand-icons.js';
import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';
import { resourceListSurface, settingsEmptyCard, settingsFormGroup, settingsPageHeader } from './settings-components.js';

// Official Calendar channel lifecycle on the existing owner ticket/intent UI; no provider setup service.
// Sources and native adaptation: third_party/GoogleApis/CALENDAR-WATCH-SOURCES.json.
// rakazo@e64d732 (Apache-2.0): apps/web/src/pages/shell/meetings/meeting-calendar.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (calendar source strip, hairline rows, violet confirmations).
// OpenMausBot@3aec210 (Apache-2.0): src/components/routines/CalendarEventCard.tsx and
// src/components/SettingsPrimitives.tsx (status header, channel disclosure, quick pause/resume).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (surface hierarchy).
// V2 grouping uses Kada's shared settings builders; channel lifecycle and intent recovery are retained.
export function calendarWatchDocument(nonce: string) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>日历推送 · Kada</title>
<style>${kadaWebTheme}${workspaceSettingsStyle}
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.calendar-watch-crumb { display: inline-flex; align-items: center; gap: var(--settings-space-2); color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; }
.calendar-watch-crumb > span { color: color-mix(in srgb, var(--muted) 55%, transparent); }
.settings-management .calendar-watch-titlebar #project { max-width: min(240px, 45vw); }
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
.watch-page :is(#source-preview,.meta-line,.life-hint) { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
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
.watch-page :is(.kv-card,.disclosure,.watch-form > .c1-surface) { min-width:0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none; }
.watch-page :is(.kv-row,.watch-form .c1-row) {    font-size: var(--settings-font-control);line-height:var(--line-control); }
.watch-page .kv-label { flex: none; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page .kv-value { min-width: 0; font-weight: 500; text-align: end; overflow-wrap: anywhere; }
.watch-page :is(code,.source-select,#watches small) { font-family:var(--mono-font); }
.watch-page code { display: inline-block; min-width: 0; padding: var(--settings-space-1) var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-control); background: var(--inspector-bg); color: var(--ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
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
.watch-page .form-preview { padding: var(--settings-space-2) var(--settings-space-3); overflow-wrap: anywhere; }
.watch-page .form-preview code + code { margin-inline-start: 5px; }
.watch-form .task-fields { border-top: 1px solid var(--line); }
.watch-page .channel-card { background:transparent; }
.watch-page .channel-card > summary { padding-inline: var(--settings-space-3); font-weight: 600; }
.watch-page .channel-card > summary small { float: inline-end; margin-inline-start: 8px; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 400; }
.watch-page .disclosure.channel-card { padding-inline: 0; }
.watch-page .channel-list { display: grid; gap: var(--settings-space-2); padding-inline: var(--settings-space-3); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.watch-page .channel-list p + p { margin-top: var(--settings-space-1); }
.watch-page .life-confirmations:not([hidden]) + .life-bar { margin-top: 0; }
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
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">${settingsProductRailMarkup({ panel: 'calendarWatches' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar calendar-watch-titlebar">
    <a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1 class="calendar-watch-crumb">日历推送</h1><p id="project"></p>
  </header>
  <div class="settings-content watch-page">
    ${settingsPageHeader({ title: '日历推送', subtitle: '日历变化时，按你设定的规则提醒或执行任务。', subtitleId: 'watch-overview', actions: '<button id="rule" type="button" disabled>创建事件任务</button><button id="new" class="primary" type="button" disabled>登记日历通知</button>' })}
    <div hidden>
      <span id="active-count">—</span><span id="source-count">—</span><span id="scheduled-count">—</span>
    </div>
    <p id="notice" role="status" aria-live="polite"></p>
    <section id="pending" aria-label="待确认的操作" hidden></section>
    <div class="settings-form-stack">
    ${settingsFormGroup({ title: '日历来源', body: `<section class="source-strip" aria-labelledby="source-title">
      <div class="strip-left">
        ${brandIcon('calendar')}
        <div><strong id="source-title">已连接的日历</strong> <span id="watch-dot" class="c1-dot" role="img" title="读取中" aria-label="读取中"></span><p id="source-preview">读取中…</p></div>
      </div>
      <button id="profiles" type="button" disabled>查看已配置来源</button>
    </section>` })}
    ${resourceListSurface({ label: '日历通知', toolbar: `<h3 id="watch-directory-title">日历通知</h3>
          <div id="watch-filters" class="filters" role="group" aria-label="筛选日历通知">
            <button type="button" data-filter="all" aria-pressed="true">全部</button>
            <button type="button" data-filter="active" aria-pressed="false">已登记</button>
            <button type="button" data-filter="other" aria-pressed="false">其他</button>
          </div>
        `, body: `<nav id="watches" aria-labelledby="watch-directory-title"></nav><div id="watch-list-empty" hidden>${settingsEmptyCard({ title: '还没有日历通知', description: '登记日历后，在这里查看通知状态。', icon: workspaceIcon('calendar') })}</div>` })}
    ${settingsFormGroup({ title: '通知设置', body: `<section class="settings-detail" id="detail">${settingsEmptyCard({ title: '选择日历通知', description: '选择通知后查看配置与处理规则。', icon: workspaceIcon('calendar') })}</section>` })}
    </div>
  </div>
</main>
<script nonce="${nonce}">${settingsSidebarScript}${calendarWatchScript}</script></body></html>`;
}

const calendarWatchScript=String.raw`
const prefix='/calendar-watches',byId=id=>document.getElementById(id),uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/,states={registering:'正在登记',active:'已登记',paused:'本机暂停',renewing:'正在续期',stopping:'正在停止',unknown:'原效果未知',error:'请求被拒绝',outdated:'原来源或任务变化','resync-required':'原同步游标过期',stopped:'原通道已停止'};
let token=sessionStorage.getItem('kada-calendar-watch-session')||'',state,journal,slot,stored,busy=false,healthy=true,editing=false,current=null;
const overviewCopy = byId('watch-overview').textContent;
byId('watch-overview').setAttribute('aria-live', 'polite');
const emptyDetail = byId('detail').firstElementChild;
const calendarTile = document.querySelector('.source-strip .brand-tile');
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
  byId('source-title').textContent = '已连接的日历';
  byId('source-preview').textContent = sources
    ? state.profiles.slice(0, 3).map(profile => profile.account + ' / ' + profile.calendarId).join(' · ')
      + (sources > 3 ? ' 等 ' + sources + ' 组' : '')
    : '尚未连接日历，请先配置日历来源。';

  const problem = state.watches.find(row => statusTone(row.state) === 'error') ||
    state.watches.find(row => statusTone(row.state) === 'warn');
  byId('watch-overview').textContent = state.problem ? '日历通知状态读取异常。' : overviewCopy;
  const dot = byId('watch-dot');
  dot.dataset.state = state.problem ? 'error' : problem ? statusTone(problem.state) : active ? 'ready' : 'idle';
  dot.title = state.problem || (problem && (states[problem.state] || problem.state)) ||
    (state.watches.length ? active + ' 项已登记 · 共 ' + state.watches.length + ' 项' : '暂无通知');
  dot.setAttribute('aria-label', dot.title);
  selectWatch(current);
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
  empty.querySelector('strong').textContent = state.watches.length ? '没有符合筛选条件的通知' : '还没有日历通知';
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
function serial(value){return JSON.stringify(canonical(value));}function canonical(value){return Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([key,value])=>[key,canonical(value)])):value;}
function stamp(value){return Number.isFinite(value)?new Date(value).toLocaleString():'未确认';}
function button(parent,title,work){const node=el('button',title,parent);node.type='button';node.addEventListener('click',()=>Promise.resolve().then(work).catch(error=>notice(error.message,true)));return node;}
function field(parent,title,value='',area=false){const box=fieldLabel(parent,title),node=el(area?'textarea':'input',undefined,box);node.value=value;return node;}
function check(parent,title){const box=fieldLabel(parent,title);box.classList.add('check');const node=el('input',undefined,box);node.type='checkbox';node.required=true;return node;}
function select(parent,title,rows,value=''){const box=fieldLabel(parent,title),node=el('select',undefined,box);for(const row of rows){const option=el('option',row.label,node);option.value=row.id;}node.value=value;return node;}
function form(parent, title, submit, work) {
  el('h2', title, parent);
  const node = el('form', undefined, parent);
  const fieldset = el('fieldset', undefined, node);
  fieldset.className = 'watch-form';
  const fields = el('div', undefined, fieldset);
  fields.className = 'c1-surface';
  node.addEventListener('submit', event => {
    event.preventDefault();
    if (busy || !healthy || journal.pending) return;
    Promise.resolve().then(work).catch(error => notice(error.message, true));
  });
  return {
    fields,
    submit(cancel) {
      const footer = el('div', undefined, fieldset);
      footer.className = 'c1-footer';
      if (cancel) button(footer, '取消', cancel);
      const confirm = el('button', submit, footer);
      confirm.type = 'submit';
      confirm.className = 'secondary';
      lock();
      return confirm;
    }
  };
}
function lock(){for(const node of byId('detail').querySelectorAll('fieldset'))node.disabled=busy||!healthy||!!journal?.pending;for(const id of ['new','rule','profiles'])byId(id).disabled=busy||!healthy||!!journal?.pending;for(const node of byId('watches').querySelectorAll('button'))node.disabled=busy;}
async function api(path,body){const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(45000)});const value=await response.json();if(!response.ok)throw new Error(value.error||'原操作未完成');return value;}
function valid(intent){return intent&&intent.workspace===state.workspace&&['rule','save','enabled','renew','stop'].includes(intent.kind)&&uuid.test(intent.body?.requestId)&&typeof intent.fingerprint==='string'&&(intent.kind==='rule'?intent.path==='/rules':intent.kind==='save'?intent.path==='/watches':new RegExp('^/watches/[a-f0-9-]{36}/'+intent.kind+'$').test(intent.path));}
function restore(){slot='kada-calendar-watch-intent:'+state.workspace;stored=sessionStorage.getItem(slot);journal={version:1,pending:null,last:null,intents:{}};if(!stored)return;try{const value=JSON.parse(stored);if(value.version!==1||!value.intents||typeof value.intents!=='object'||Array.isArray(value.intents)||value.pending&&!valid(value.pending)||value.last&&!valid(value.last)||Object.entries(value.intents).some(([key,row])=>!valid(row)||key!==row.fingerprint))throw new Error();journal=value;}catch{healthy=false;notice('原浏览器记录不可读；保留记录并停止新写入。',true);}}
function persist(){if(!healthy)throw new Error('原记录不可用。');if(sessionStorage.getItem(slot)!==stored){healthy=false;throw new Error('原记录已被其他页面改变，保留输入并停止写入。');}stored=JSON.stringify(journal);sessionStorage.setItem(slot,stored);}
function pendingView() {
  const panel = byId('pending');
  panel.replaceChildren();
  const intent = journal?.pending;
  panel.hidden = !intent;
  if (intent) {
    el('h2', '操作结果待确认', panel);
    el('p', intent.title + ' · ' + intent.body.requestId, panel);
    el('p', '未知登记不会盲目重发；若无法恢复，可明确停止原通道。结束本机等待不会撤销远端效果。', panel);
    const actions = el('div', undefined, panel);
    actions.className = 'actions';
    button(actions, '读取处理结果', () => settle(intent)).disabled = busy;
    button(actions, '明确续办原内容', () => send(intent)).disabled = busy;
    button(actions, '仅结束本机等待', () => {
      if (busy) return;
      journal.last = intent;
      journal.pending = null;
      persist();
      editing = false;
      pendingView();
      refresh(true).catch(error => notice(error.message, true));
    }).disabled = busy;
  }
  lock();
}
function intent(kind,path,fields,title){const fingerprint=serial([state.workspace,kind,path,fields]);if(journal.intents[fingerprint])return journal.intents[fingerprint];if(Object.keys(journal.intents).length>=256)throw new Error('原未决意图已到上限，先确认旧记录。');const next={kind,path,workspace:state.workspace,fingerprint,title,body:{...fields,requestId:crypto.randomUUID()}};journal.intents[fingerprint]=next;persist();return next;}
function validResult(original,result){if(!result||!Number.isSafeInteger(result.revision))return false;if(original.kind==='rule')return result.recorded===true&&result.revision===1&&typeof result.id==='string'&&result.id.startsWith('calendar-watch-rule-');return uuid.test(result.id)&&typeof result.state==='string'&&typeof result.enabled==='boolean'&&(original.kind==='save'?result.revision===1:result.id===original.path.split('/')[2]&&result.revision===original.body.revision+1);}
async function finish(original,result){if(!validResult(original,result)||journal.pending?.body.requestId!==original.body.requestId)throw new Error('原结果不匹配，不能清除另一个请求。');journal.last=original;journal.pending=null;if(journal.intents[original.fingerprint]?.body.requestId===original.body.requestId)delete journal.intents[original.fingerprint];persist();busy=false;editing=false;current=original.kind==='rule'?null:result.id;pendingView();await refresh(true);notice(original.title+'已由原记录确认。实际任务结果另行读取。');}
async function receipt(original){if(original.kind==='rule'){const value=await api('/rules/receipt',original.body);if(value.kind!=='rule'||value.requestId!==original.body.requestId)throw new Error('原规则回执身份不同。');return value;}const value=await api('/operations/'+encodeURIComponent(original.body.requestId));if(value.operation&&(value.operation.kind!==original.kind||original.kind!=='save'&&value.operation.watchId!==original.path.split('/')[2]))throw new Error('原通道回执身份不同。');return value;}
async function settle(original){if(busy)return;busy=true;pendingView();try{const value=await receipt(original);if(value.result)await finish(original,value.result);else notice(value.operation?.state==='failed'?'待确认操作已被拒绝。输入及原编号保留，可结束本机等待后明确处理。':'尚无确认完成的原结果，保留同一请求。');}catch(error){notice(error.message,true);}finally{busy=false;pendingView();}}
async function send(original){if(busy||!healthy)return;if(journal.pending&&journal.pending.body.requestId!==original.body.requestId)throw new Error('先处理待确认操作。');journal.pending=original;persist();busy=true;pendingView();try{const value=await api(original.path,original.body);if(original.kind==='rule'&&(value.kind!=='rule'||value.requestId!==original.body.requestId))throw new Error('原规则响应身份不同。');await finish(original,original.kind==='rule'?value.result:value);}catch(error){notice(error.message+'；原命令和编号仍保留。',true);}finally{busy=false;pendingView();}}
function mutate(kind,path,fields,title){return send(intent(kind,path,fields,title));}
function sourceSelect(parent, title) {
  const source = select(parent, title, [
    {id: '', label: '选择来源'},
    ...state.profiles.map(row => ({id: row.id, label: row.id + ' · ' + row.calendarId}))
  ]);
  source.className = 'source-select';
  source.required = true;
  const preview = el('div', undefined, parent);
  preview.className = 'form-preview';
  preview.hidden = true;
  source.addEventListener('change', () => {
    const profile = state.profiles.find(row => row.id === source.value);
    preview.replaceChildren();
    preview.hidden = !profile;
    if (profile) {
      el('code', profile.account, preview);
      el('code', profile.calendarId, preview);
    }
  });
  return source;
}
function profiles() {
  if (busy || journal.pending) return;
  editing = false;
  current = null;
  selectWatch(null);
  const panel = byId('detail');
  panel.replaceChildren();
  el('h2', '已配置日历来源', panel);
  for (const profile of state.profiles) {
    const box = el('details', undefined, panel);
    box.className = 'disclosure';
    el('summary', profile.id + ' · ' + profile.account, box);
    const fields = el('div', undefined, box);
    fields.className = 'kv-card';
    setting(fields, '账号', profile.account, true);
    setting(fields, '准确日历 ID', profile.calendarId, true);
    setting(fields, '回调', profile.callbackUrl, true);
    setting(fields, '请求通道期限', profile.channelMinutes + ' 分钟，实际期限由 Google 返回。');
  }
  if (!state.profiles.length) el('p','先在宿主配置 calendarWatches、原 OAuth 账号、日历 ID、HTTPS 回调和独立通道密钥。页面不会创建账号、云端应用或读取凭据。',panel);
  lock();
}
function createWatch(){if(busy||journal.pending)return;editing=true;current=null;selectWatch(null);const panel=byId('detail');panel.replaceChildren();let profile,rule,name,ack;const f=form(panel,'登记本项目日历通知','明确登记通知通道',()=>{const source=state.profiles.find(row=>row.id===profile.value),selected=state.rules.find(row=>row.id===rule.value);if(!source||!selected||selected.status!=='scheduled'||selected.event?.equals?.profileId!==source.id)throw new Error('选择同一来源当前已安排的原规则。');if(!ack.checked)return;return mutate('save','/watches',{name:name.value.trim(),profileId:source.id,routineId:selected.id,routineRevision:selected.revision,acknowledgeChannelLifecycle:true},'登记日历通知');});name=field(f.fields,'本机名称');name.maxLength=80;name.required=true;profile=sourceSelect(f.fields,'原日历来源');rule=select(f.fields,'原生事件任务',[{id:'',label:'选择规则'},...state.rules.filter(row=>row.status==='scheduled').map(row=>({id:row.id,label:row.objective.slice(0,80)+' · r'+row.revision}))]);rule.required=true;ack=check(f.fields,'我授权登记、按原期限续期并清理本机旧通知通道。首次同步只建立未来变化基准，不执行已有历史日程，也不修补之前丢失的事件。');f.submit();button(panel,'返回来源',profiles);}
function createRule(){if(busy||journal.pending)return;editing=true;current=null;selectWatch(null);const panel=byId('detail');panel.replaceChildren();let profile,action,objective,assistant,cost,minutes;const f=form(panel,'创建本机日历事件任务','只保存本机规则',()=>{const fields={profileId:profile.value,action:action.value,objective:objective.value.trim()};if(fields.action==='task'){fields.budget={maxEstimatedCostUsd:Number(cost.value),maxDurationMs:Number(minutes.value)*60000};if(assistant.value){const role=state.assistants.find(row=>row.id===assistant.value);fields.assistant={id:role.id,revision:role.revision};}}return mutate('rule','/rules',fields,'创建日历事件任务');});profile=sourceSelect(f.fields,'固定原日历来源');action=select(f.fields,'事件动作',[{id:'notify',label:'仅本机通知'},{id:'task',label:'按明确预算执行任务'}]);objective=field(f.fields,'通知内容或任务目标','',true);objective.required=true;objective.maxLength=16000;const task=el('div',undefined,f.fields);task.className='task-fields';assistant=select(task,'原项目助手',[{id:'',label:'项目默认'},...state.assistants.map(row=>({id:row.id,label:row.name+' · r'+row.revision}))]);cost=field(task,'每次最高估算费用（美元）','0.5');cost.type='number';cost.min='0.001';cost.max='1000';cost.step='0.001';minutes=field(task,'每次最长分钟','10');minutes.type='number';minutes.min='1';minutes.max='1440';function mode(){task.hidden=action.value!=='task';cost.required=minutes.required=action.value==='task';}action.addEventListener('change',mode);mode();el('p','事件只有原日历／事件编号、版本和变化类型，没有标题、正文或参会人。原动作审批及预算不由回调替代。',f.fields);f.submit();button(panel,'返回来源',profiles);}
function inspect(id) {
  if (busy) return;
  const row = state.watches.find(row => row.id === id);
  const panel = byId('detail');
  editing = false;
  current = row ? id : null;
  selectWatch(current);
  if (!row) {
    panel.replaceChildren(emptyDetail);
    lock();
    return;
  }
  panel.replaceChildren();

  const head = el('header', undefined, panel);
  head.className = 'detail-head';
  const main = el('div', undefined, head);
  main.className = 'detail-main';
  main.append(calendarTile.cloneNode(true));
  const copy = el('div', undefined, main);
  const title = el('div', undefined, copy);
  title.className = 'title-line';
  el('h2', row.name, title);
  const tone = statusTone(row.state);
  const badge = el('span', states[row.state] || row.state, title);
  badge.className='badge settings-badge ' + ({ready: 'mint', error: 'danger', warn: 'warn', idle: ''}[tone]);
  el('p', '受理 ' + row.received + ' · 过滤 ' + row.filtered + ' · 版本 ' + row.revision, copy).className = 'meta-line';

  const canManage = row.state !== 'stopped' && row.currentProfile;
  if (canManage) {
    const controls = el('fieldset', undefined, head);
    controls.className = 'watch-controls';
    button(controls, row.enabled ? '暂停本机接收' : '恢复本机接收', () => {
      if (busy || !healthy || journal.pending) return;
      return mutate('enabled', '/watches/' + id + '/enabled',
        {revision: row.revision, enabled: !row.enabled}, '修改本机接收状态');
    });
  }

  if (row.problem) el('p', row.problem, panel).className = 'warning error';
  if (row.pending) el('p', '待确认操作未决：' + row.pending.kind + ' / ' + row.pending.requestId, panel).className = 'warning';
  if (row.pendingEvents) el('p', '保留的原变化批次：' + row.pendingEvents + ' 项待确认', panel).className = 'warning';
  if (row.state === 'resync-required') el('p', 'Google 已拒绝原 sync token；不自动前移、全量重跑或宣称补齐缺口。可明确停止旧通道，再单独登记未来变化基准。', panel).className = 'warning error';
  if (row.state === 'stopped') el('p', '本机原通道已确认停止，规则与历史保留。', panel).className = 'warning';
  if (!row.currentProfile) el('p', '原来源或密钥已改变，需恢复相同配置后管理；不采用另一账号。', panel).className = 'warning';

  const settings = el('div', undefined, panel);
  settings.className = 'kv-card';
  setting(settings, '日历来源', row.account + ' / ' + row.calendarId, true);
  setting(settings, '有效期与游标', '到期 ' + stamp(row.expiration) + ' · ' + (row.cursor || '尚未确认基准'));
  setting(settings, '关联事件任务', row.routineId + ' · r' + row.routineRevision);

  const channels = el('details', undefined, panel);
  channels.className = 'disclosure channel-card';
  const summary = el('summary', '本机保留的原通道（' + row.channels.length + '）', channels);
  el('small', '查看 channelId / resourceId', summary);
  const list = el('div', undefined, channels);
  list.className = 'channel-list';
  for (const channel of row.channels) {
    const entry = el('div', undefined, list);
    const info = el('p', undefined, entry);
    el('code', channel.id, info);
    info.append(' · ' + channel.state + ' · 到期 ' + stamp(channel.expiration));
    el('p', channel.resourceId ? '原资源：' + channel.resourceId : '原资源编号尚未确认，等待携带准确原通道令牌的回调。', entry);
  }
  if (!row.channels.length) el('p', '暂无保留的通道。', list);

  if (canManage) lifecycle(panel, row);
  lock();
}
function lifecycle(panel, row) {
  const confirmations = el('div', undefined, panel);
  confirmations.className = 'life-confirmations';
  confirmations.hidden = true;
  const bar = el('div', undefined, panel);
  bar.className = 'life-bar';
  el('p', '本机暂停期间保留远端通道和同步游标。', bar).className = 'life-hint';
  const controls = el('fieldset', undefined, bar);
  controls.className = 'watch-controls actions';
  let closeConfirmation;
  for (const kind of ['renew', 'stop']) {
    const renew = kind === 'renew';
    const box = el('section', undefined, confirmations);
    box.className = renew ? 'life-box' : 'life-box danger';
    box.id = 'confirm-calendar-' + kind;
    box.hidden = true;
    const trigger = button(controls, renew ? '明确续期原来源…' : '停止本机原通知通道…', () => {
      if (busy || !healthy || journal.pending) return;
      if (!box.hidden) {
        close();
        return;
      }
      if (closeConfirmation) closeConfirmation();
      confirmations.hidden = false;
      box.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      closeConfirmation = close;
      ack.focus();
    });
    if (!renew) trigger.className = 'danger-ghost';
    trigger.setAttribute('aria-controls', box.id);
    trigger.setAttribute('aria-expanded', 'false');
    const f = form(box, renew ? '续期通知通道' : '撤销原通道', renew ? '确认续期' : '确认停止', () => {
      if (ack.checked) return mutate(kind, '/watches/' + row.id + '/' + kind,
        {revision: row.revision, acknowledgeChannelLifecycle: true}, renew ? '续期原日历通知' : '停止本机原日历通道');
    });
    const ack = check(f.fields, renew
      ? '我授权创建一个新通道并清理本机旧通道，保留原同步游标；不重复未知登记请求。'
      : '我授权按本机原 channelId/resourceId 撤销全部保留通道；不删除日程、不影响其他应用的独立通道。缺少原资源身份时结果继续待确认。');
    const confirm = f.submit(() => {
      close();
      trigger.focus();
    });
    confirm.disabled = true;
    ack.addEventListener('change', () => { confirm.disabled = !ack.checked; });
    function close() {
      box.hidden = true;
      confirmations.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      ack.checked = false;
      confirm.disabled = true;
      closeConfirmation = undefined;
    }
  }
}
async function refresh(reopen=false){if(busy)return;const next=await api('/state');state=next;if(!journal)restore();byId('project').title=state.workspace;byId('project').textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;watchRoster();pendingView();if(reopen&&current)inspect(current);if(state.problem)notice(state.problem,true);}
for (const filter of byId('watch-filters').querySelectorAll('button')) {
  filter.addEventListener('click', () => {
    watchFilter = filter.dataset.filter;
    for (const control of byId('watch-filters').querySelectorAll('button')) {
      control.setAttribute('aria-pressed', String(control === filter));
    }
    if (state) applyWatchFilter();
  });
}
byId('new').addEventListener('click',createWatch);byId('rule').addEventListener('click',createRule);byId('profiles').addEventListener('click',profiles);
(async()=>{if(location.hash){const ticket=location.hash.slice(1);history.replaceState(null,'',location.pathname);token=(await api('/session',{ticket})).token;sessionStorage.setItem('kada-calendar-watch-session',token);}if(!token)throw new Error('从原工作台重新打开日历推送管理。');await refresh();})().catch(error=>notice(error.message,true));
`;
