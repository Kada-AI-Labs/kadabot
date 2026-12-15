import { brandIcon } from './brand-icons.js';
import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';
import { resourceListSurface, settingsEmptyCard, settingsFormGroup, settingsPageHeader } from './settings-components.js';

// App/event/account/config editor and explicit lifecycle actions adapted from fixed OpenMausBot sources.
// Provenance: third_party/OpenMausBot/SUBSCRIPTION-SOURCES.json; execution remains native LocalRoutines.
// OpenMausBot@3aec210 (Apache-2.0): src/components/TriggerCard.tsx, src/components/automations/AppEventsSection.tsx,
// and src/components/SettingsPrimitives.tsx (trigger header, status badges, quick pause/resume, and stats).
// rakazo@e64d732 (Apache-2.0): apps/web/src/pages/routines/routine-editor/trigger-cards.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (service and sync strip, hairline rows, and linked routine box).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (surface hierarchy).
// V2 grouping uses Kada's shared settings builders; subscription mutations and recovery remain unchanged.
export function subscriptionDocument(nonce: string) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>应用事件订阅 · Kada</title>
<style>${kadaWebTheme}${workspaceSettingsStyle}
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.subscription-crumb { display: inline-flex; align-items: center; gap: var(--settings-space-2); color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; }
.subscription-crumb > span { color: color-mix(in srgb, var(--muted) 55%, transparent); }
.settings-management .subscription-titlebar #project { max-width: min(240px, 45vw); }
.subscription-page {     color: var(--ink); font-size: var(--settings-font-body);line-height:var(--line-body); }
.subscription-page .page-head p { margin: var(--settings-space-1) 0 0; font-size: var(--settings-font-control);line-height:var(--line-control); }
.subscription-page .actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1); }
.subscription-page .workspace-icon { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.subscription-page button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 500; }
.subscription-page :is(.sync-bar,.detail-head) button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.settings-management .subscription-page #notice:not(:empty) { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border-color: var(--brand-border); border-radius: var(--settings-radius-control); background: var(--brand-soft); color: var(--brand-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.subscription-page .warning, .settings-management .subscription-page #pending:not([hidden]) { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border: 1px solid color-mix(in srgb, var(--amber-ink) 28%, transparent); border-radius: var(--settings-radius-control); background: var(--amber-bg); color: var(--amber-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.subscription-page .warning.error, .settings-management .subscription-page #notice.error { border-color: color-mix(in srgb, var(--error) 22%, transparent); background: var(--error-bg); color: var(--error); }
.settings-management .subscription-page #pending:not([hidden]) { display: grid; gap: var(--settings-space-2); }
.settings-management .subscription-page #pending h2 { margin: 0; font-size: var(--settings-font-control);line-height:var(--line-control); }

.subscription-page .service-card { margin: 0; }
.subscription-page :is(.sync-bar,#sync) { display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:var(--settings-space-2);padding:14px 0;border-bottom:1px solid var(--line); }
.subscription-page .sync-left, .subscription-page .detail-main { display: flex; align-items: center; gap: var(--settings-space-2); min-width: 0; }
.subscription-page .sync-left { flex: 1 1 250px; }
.subscription-page .lead-tile { display: inline-grid; place-items: center; flex: none;   border: 1px solid var(--brand-border);   color: var(--brand-ink); }
.subscription-page .lead-tile svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.subscription-page .sync-left strong { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
.subscription-page :is(#provider,.meta-line) { margin: 0; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.subscription-page #sync { border-top: 1px solid var(--line); background: var(--inspector-bg); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.subscription-page .switch { display: inline-flex; flex: none; }
.subscription-page .switch input { width: 34px; height: 19px; min-height: 19px; }
.subscription-page .switch input::before { width: 15px; height: 15px; }
.subscription-page .switch input:checked { background: var(--brand); }
.subscription-page .switch input:checked::before { transform: translateX(15px); }
.subscription-page .switch input:disabled { opacity: .45; }
.subscription-page label:has(.switch input:enabled) { cursor: pointer; }
.subscription-page .settings-resource-toolbar h3 { margin: 0; font-size: var(--settings-font-control); line-height: var(--settings-line-body); font-weight: 550; }
.subscription-page .settings-resource-toolbar .filters { margin-inline-start: auto; }
.subscription-page .settings-resource-toolbar select { width: auto; }
.subscription-page .filters { display: flex; flex-wrap: wrap; gap: var(--settings-space-1); }
.subscription-page .filters button { flex: none; min-height: 28px; padding: 2px 10px; border-color: var(--line); border-radius:var(--settings-radius-control); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: nowrap; }
.subscription-page .filters button[aria-pressed=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 600; }
.subscription-page #subscriptions .sub-item { display: flex; align-items: flex-start; gap: var(--settings-space-2); width: 100%; padding: var(--settings-space-2) var(--settings-space-3); border: 0; border-bottom: 1px solid var(--line); border-inline-start: 2px solid transparent; border-radius: 0; background: transparent; text-align: start; }
.subscription-page #subscriptions .sub-item:hover { background: var(--hover); }
.subscription-page #subscriptions .sub-item[aria-current=true] { border-inline-start-color: var(--brand); background: var(--brand-soft); }
.subscription-page #subscriptions .sub-item[aria-current=true] strong { color: var(--brand-ink); }
.subscription-page #subscriptions .c1-dot { margin-top: var(--settings-space-1); }
.subscription-page #subscriptions :is(strong,small) { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.subscription-page #subscriptions strong { font-size: var(--settings-font-control);line-height:var(--line-control); }
.subscription-page #subscriptions small { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.subscription-page #subscriptions button:focus-visible { outline-offset: -2px; }

.settings-management .subscription-page #detail { display:flex;flex-direction:column;gap:var(--settings-space-3);padding:14px 0;overflow:visible; }
.subscription-page .settings-group:has(> .settings-group-surface > #detail > .settings-empty-card:only-child) { display: none; }
.subscription-page #detail > .settings-empty { flex: 1; }
.subscription-page .detail-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--settings-space-2); flex-wrap: wrap; }
.subscription-page .detail-main { flex: 1 1 220px; align-items: flex-start; }
.subscription-page .title-line { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1) var(--settings-space-2); }
.subscription-page #detail h2 { margin: 0; font-size: var(--settings-font-section);line-height:var(--line-section); font-weight: 650; }
.subscription-page .meta-line { margin-top: var(--settings-space-1); }
.subscription-page .badge { display: inline-flex; align-items: center; min-height: 19px; padding: 0 var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-pill); background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
.subscription-page .badge.mint { border-color: color-mix(in srgb, var(--mint-ink) 20%, transparent); background: var(--mint-bg); color: var(--mint-ink); }
.subscription-page .badge.warn { border-color: color-mix(in srgb, var(--amber-ink) 28%, transparent); background: var(--amber-bg); color: var(--amber-ink); }
.subscription-page .badge.danger { border-color: color-mix(in srgb, var(--error) 20%, transparent); background: var(--error-bg); color: var(--error); }
.subscription-page :is(.kv-card,.routine-box,.subscription-form,.disclosure) { min-width:0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none; }
.subscription-page :is(.kv-row,.subscription-form .c1-row) {    font-size: var(--settings-font-control);line-height:var(--line-control); }
.subscription-page .kv-row > span:first-child { flex: none; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.subscription-page .kv-value { min-width: 0; font-weight: 500; text-align: end; overflow-wrap: anywhere; }
.subscription-page code { display: inline-block; min-width: 0; padding: var(--settings-space-1) var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-control); background: var(--inspector-bg); color: var(--ink); font:var(--font-caption)/var(--line-caption) var(--mono-font); }
.subscription-page .routine-box { display:grid;gap:var(--settings-space-1);padding:14px 0;background:transparent; }
.subscription-page .routine-box strong { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
.subscription-page .routine-box p { color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.subscription-page .routine-box p + p { margin-top: var(--settings-space-1); }
.subscription-page .disclosure { padding:0; }
.subscription-page .disclosure > summary { padding: var(--settings-space-2) 0; min-height: 36px; font-size: var(--settings-font-control);line-height:var(--line-control); }
.subscription-page .disclosure[open] { padding-bottom: var(--settings-space-3); }
.subscription-page .disclosure[open] > summary { margin-bottom: var(--settings-space-2); }
.subscription-page .disclosure.danger { border-color: color-mix(in srgb, var(--error) 22%, transparent); }
.subscription-page .disclosure.danger > summary { color: var(--error); }
.subscription-page .inventory-results { display: grid; gap: var(--settings-space-2); }
.subscription-page .disclosure > .inventory-results:not(:empty) { margin-top: var(--settings-space-2); }
.subscription-page pre { margin: var(--settings-space-2) 0 0; padding: var(--settings-space-2) var(--settings-space-2); border-radius: var(--settings-radius-control); background: var(--panel); font-size: var(--settings-font-caption);line-height:var(--line-caption); white-space: pre-wrap; overflow-wrap: anywhere; }
.subscription-page pre + form { margin-top: var(--settings-space-2); }

.subscription-page .subscription-form { margin: 0; padding: 0; }
.subscription-form > legend { max-width: 100%; margin-inline: var(--settings-space-2); padding: 0 var(--settings-space-1); color: var(--ink); font-size: var(--settings-font-control);line-height:var(--line-control); }
.subscription-form .c1-footer { justify-content:flex-end;flex-wrap:wrap;margin:0;padding:14px 0; }
.subscription-form .form-fields > p, .subscription-form .catalog-results p { margin: var(--settings-space-2) var(--settings-space-3); }
.subscription-form .form-fields > :is(details,.routine-box) { margin: var(--settings-space-2) var(--settings-space-3); }
.subscription-form .catalog-lookup { margin: var(--settings-space-2) var(--settings-space-3); }
.subscription-form .c1-row:has(textarea) { align-items: start; }
.subscription-form .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: min(58%, 24rem); }
.subscription-form textarea { min-height: 6rem; }
.subscription-form .pair { display: flex; align-items: end; flex-wrap: wrap; gap: var(--settings-space-2); margin: var(--settings-space-2) 0; }
.subscription-form .pair .c1-row { display: grid; flex: 1 1 130px;   border: 0; }
.subscription-form .pair input:not([type=checkbox]) { width: 100%; }
.subscription-form .disclosure > p { margin-top: var(--settings-space-2); }
.subscription-page :is(p,code,button,summary,legend,h2,.c1-row-copy) { overflow-wrap: anywhere; }
.subscription-page p { margin: 0; }
.subscription-page .muted { color: var(--muted); }
@media (max-width: 680px) {
  .subscription-page button, .subscription-page :is(.sync-bar,.detail-head,.filters) button { min-height: var(--settings-control-height); }
}
@media (max-width: 520px) {
  .subscription-form .c1-row:has(> :is(select,textarea,input:not([type=checkbox]))) { align-items: stretch; flex-direction: column; gap: var(--settings-space-1); }
  .subscription-form .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: 100%; }
}
</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">${settingsProductRailMarkup({ panel: 'subscriptions' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar subscription-titlebar">
    <a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1 class="subscription-crumb">应用事件</h1><p id="project"></p>
  </header>
  <div class="settings-content subscription-page">
    ${settingsPageHeader({ title: '应用事件', subtitle: '应用中有新事件时，按你设定的规则提醒或执行任务。', actions: '<button id="rule" type="button" disabled>创建事件任务</button><button id="new" class="primary" type="button" disabled>新增订阅</button>' })}
    <div hidden>
      <span id="active-count">—</span><span id="scheduled-count">—</span><span id="attention-count">—</span>
    </div>
    <p id="notice" role="status" aria-live="polite"></p>
    <section id="pending" aria-label="待确认的操作" hidden></section>
    <div class="settings-form-stack">
    ${settingsFormGroup({ title: '事件服务', body: `<section class="service-card" aria-labelledby="provider-title">
      <div class="sync-bar">
        <div class="sync-left">
          ${brandIcon('app')}
          <div><strong id="provider-title">应用事件服务</strong><p id="provider"></p></div>
        </div>
        <div class="actions"><button id="inventory" type="button" disabled>远端清单</button><button id="sync-toggle" type="button" aria-expanded="false" aria-controls="sync">同步全部订阅</button></div>
      </div>
      <form id="sync" hidden>
        <label class="check"><span class="switch"><input id="sync-confirm" type="checkbox" required disabled></span><span>同步当前服务与账户，并向已批准的任务投递事件</span></label>
        <button type="submit" class="secondary" disabled>确认同步</button>
      </form>
    </section>` })}
    ${resourceListSurface({ label: '订阅目录', toolbar: `<h3 id="subscription-directory-title">订阅目录</h3>
          <div id="subscription-filters" class="filters" role="group" aria-label="筛选订阅">
            <button type="button" data-filter="all" aria-pressed="true">全部</button>
            <button type="button" data-filter="active" aria-pressed="false">接收中</button>
            <button type="button" data-filter="other" aria-pressed="false">其他</button>
          </div>
        `, body: '<nav id="subscriptions" aria-label="订阅目录"></nav>' })}
    <template id="subscription-empty-template">${settingsEmptyCard({ title: '还没有应用订阅', description: '新增订阅后，在这里查看接收状态。', icon: workspaceIcon('globe') })}</template>
    ${settingsFormGroup({ title: '订阅设置', body: `<section class="settings-detail" id="detail">${settingsEmptyCard({ title: '选择订阅', description: '选择订阅后查看事件与处理规则。', icon: workspaceIcon('globe') })}</section>` })}
    </div>
  </div>
</main>
<script nonce="${nonce}">${settingsSidebarScript}${subscriptionScript}</script></body></html>`;
}

const subscriptionScript = String.raw`
'use strict';
const byId=id=>document.getElementById(id),prefix='/app-subscriptions',statuses={pending:'等待维护',active:'接收中',paused:'已暂停',unknown:'登记结果未知',outdated:'任务版本已变化',reconnect:'需要重新连接账户',removed:'已撤销',error:'需要处理'};
const statusTones={active:'mint',pending:'warn',unknown:'warn',outdated:'warn',reconnect:'warn',error:'danger'};
let token=sessionStorage.getItem('kada-subscriptions')||'',state,storageKey,currentId=null,sequence=0,busy=false,subscriptionFilter='all';
function el(tag,text,parent){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(parent)parent.append(node);return node;}
function notice(message,error=false){byId('notice').textContent=message;byId('notice').classList.toggle('error',error);}
function button(parent,title,run){const control=el('button',title,parent);control.type='button';control.addEventListener('click',()=>Promise.resolve().then(run).catch(error=>notice(error.message,true)));return control;}
function selectSubscription(id){for(const node of byId('subscriptions').querySelectorAll('button'))node.setAttribute('aria-current',String(node.dataset.id===id));}
function fieldLabel(parent,title){
  const wrap=el('label',undefined,parent);wrap.className='c1-row';
  el('span',title,wrap).className='c1-row-copy';
  return wrap;
}
function input(parent,title,value='',textarea=false){const control=el(textarea?'textarea':'input',undefined,fieldLabel(parent,title));control.value=value;return control;}
function check(parent,title,checked=false){
  const wrap=el('span',undefined,fieldLabel(parent,title));wrap.className='switch';
  const control=el('input',undefined,wrap);control.type='checkbox';control.checked=checked;return control;
}
function select(parent,title,rows,value){const control=el('select',undefined,fieldLabel(parent,title));for(const row of rows){const option=el('option',row.label,control);option.value=row.id;}if(value!==undefined)control.value=value;return control;}
function statusDot(state){
  const dot=el('span');dot.className='c1-dot';
  dot.dataset.state=state==='active'?'ready':state==='error'?'error':['paused','removed'].includes(state)?'idle':'warn';
  dot.setAttribute('aria-hidden','true');
  return dot;
}
function summaryRow(parent,label,value,monospace=false){
  const row=el('div',undefined,parent);row.className='c1-row kv-row';
  el('span',label,row);
  const content=el('span',monospace?undefined:value,row);content.className='kv-value';
  if(monospace)el('code',value,content);
}
function renderSubscriptions(){
  const nav=byId('subscriptions');nav.replaceChildren();
  const rows=state.subscriptions.filter(row=>{
    const active=row.state==='active';
    return subscriptionFilter==='all'||(subscriptionFilter==='active'?active:!active);
  });
  for(const row of rows){
    const control=button(nav,undefined,()=>openSubscription(row.id));
    control.className='sub-item';control.dataset.id=row.id;control.title=row.name;
    control.append(statusDot(row.state));
    const copy=el('span',undefined,control);copy.className='c1-row-copy';
    el('strong',row.name,copy);
    el('small',statuses[row.state]??row.state,copy);
  }
  selectSubscription(currentId);
  if(!rows.length){const empty=byId('subscription-empty-template').content.firstElementChild.cloneNode(true);empty.querySelector('strong').textContent=state.subscriptions.length?'没有符合筛选条件的订阅':'还没有应用订阅';nav.append(empty);}
}
function details(parent,title){const box=el('details',undefined,parent);box.className='disclosure';el('summary',title,box);return box;}
function pending(){const raw=storageKey&&sessionStorage.getItem(storageKey);return raw?JSON.parse(raw):null;}
function lock(){
  const locked=busy||!!pending();
  for(const control of document.querySelectorAll('[data-mutation]'))control.disabled=locked;
  for(const id of ['new','rule','inventory','sync-confirm'])byId(id).disabled=!state||locked;
  byId('sync').querySelector('button[type=submit]').disabled=!state||locked||!byId('sync-confirm').checked;
}
function form(parent,title,submitTitle,run){
  const form=el('form',undefined,parent),fields=el('fieldset',undefined,form);fields.dataset.mutation='';fields.className='subscription-form';
  el('legend',title,fields);
  const content=el('div',undefined,fields);content.className='form-fields';
  const footer=el('div',undefined,fields);footer.className='c1-footer';
  const submit=el('button',submitTitle,footer);submit.type='submit';submit.className='secondary';
  form.addEventListener('submit',event=>{event.preventDefault();if(busy||pending())return;Promise.resolve().then(run).catch(error=>notice(error.message,true));});
  return {content};
}
function confirmChange(parent,title,submitTitle,confirmation,run){
  const f=form(parent,title,submitTitle,()=>{if(confirmed.checked)return run();});
  const confirmed=check(f.content,confirmation);confirmed.required=true;
}
async function api(path,body){const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(35000)});const result=await response.json();if(!response.ok){const error=new Error(result.error||'操作未完成');error.status=response.status;throw error;}return result;}
function showPending(){
  const panel=byId('pending'),intent=pending();panel.hidden=!intent;panel.replaceChildren();
  if(intent){
    el('h2','操作结果尚未确认',panel);el('p',intent.title,panel);
    const actions=el('div',undefined,panel);actions.className='actions';
    button(actions,'重试原内容',()=>send(intent,true));button(actions,'读取处理结果',()=>settle(intent));
  }
  lock();
}
async function receipt(intent){if(intent.kind==='rule'){const current=await api('/state');return {result:current.rules.find(row=>row.id==='app-event-'+intent.body.requestId)??null};}return api('/operations/'+encodeURIComponent(intent.body.requestId));}
async function finish(intent,result){sessionStorage.removeItem(storageKey);busy=false;currentId=intent.kind==='rule'?null:result.id;showPending();await refresh(true);if(intent.kind==='rule')editSubscription(undefined,result.id);notice(intent.title+'：已保存到本机。');}
async function settle(intent){if(busy)return;busy=true;lock();try{const row=await receipt(intent);if(row.result)await finish(intent,row.result);else notice('尚无已记录结果，请按原内容重试。');}finally{busy=false;showPending();}}
async function send(intent,retry=false){if(busy)return;if(pending()&&!retry)throw new Error('先处理操作结果。');sessionStorage.setItem(storageKey,JSON.stringify(intent));busy=true;showPending();notice('正在保存：'+intent.title);
  try{await finish(intent,await api(intent.path,intent.body));}
  catch(error){notice(error.message,true);if(error.status&&error.status<500){try{const row=await receipt(intent);if(row.result){await finish(intent,row.result);return;}sessionStorage.removeItem(storageKey);if(error.status===409)notice(error.message+'。请重新选择该订阅，核对当前版本后再提交；原输入保留。',true);}catch(readError){notice('原结果未确认：'+readError.message,true);}}}
  finally{busy=false;showPending();}}
function mutate(path,body,title){return send({kind:'subscription',path,body:{requestId:crypto.randomUUID(),...body},title});}
function pairs(parent,title,initial,max,kind){
  const box=details(parent,title),list=el('div',undefined,box),rows=[];
  function add(key='',value=''){if(rows.length>=max)throw new Error('最多 '+max+' 项。');const row=el('div',undefined,list);row.className='pair';const name=input(row,kind==='fields'?'交付字段名':'事件字段路径',key),content=input(row,kind==='fields'?'事件字段路径':'精确匹配值',value);name.maxLength=kind==='fields'?80:200;content.maxLength=200;
    if(kind==='fields'){name.placeholder='messageId';content.placeholder='data.id';}else name.placeholder='data.label';const item={row,name,content};rows.push(item);button(row,'移除',()=>{rows.splice(rows.indexOf(item),1);row.remove();});}
  for(const [key,value]of Object.entries(initial??{}))add(key,value);if(!rows.length)add();button(box,'添加字段',()=>add());
  el('p',kind==='fields'?'仅选择任务需要的标量字段；对象与完整消息不直接交给模型。':'各字段使用精确匹配，忽略字母大小写。未填写的行不参与过滤。',box).className='muted';
  return()=>{const entries=rows.filter(row=>row.name.value.trim()||row.content.value.trim()).map(row=>{const key=row.name.value.trim(),value=row.content.value.trim();if(!key||!value)throw new Error('每行都需填写名称或路径及其值。');return [key,value];});if(new Set(entries.map(([key])=>key)).size!==entries.length)throw new Error('字段名称不能重复。');return Object.fromEntries(entries);};
}
function buildSettings(parent,type){
  const controls=type.configFields.map(field=>{
    const complex=['object','array'].includes(field.type),value=field.default===undefined?'':complex?JSON.stringify(field.default,null,2):String(field.default);
    const control=field.type==='boolean'?select(parent,field.name,[{id:'',label:'使用服务默认值'},{id:'true',label:'是'},{id:'false',label:'否'}],value):input(parent,field.name,value,complex);
    control.required=field.required;if(['integer','number'].includes(field.type)){control.type='number';control.step=field.type==='integer'?'1':'any';}
    if(field.description)el('p',field.description,parent).className='muted';return {field,control};
  });
  return()=>Object.fromEntries(controls.filter(row=>row.control.value!=='').map(({field,control})=>[field.name,field.type==='boolean'?control.value==='true':['integer','number'].includes(field.type)?Number(control.value):['array','object'].includes(field.type)?JSON.parse(control.value):control.value]));
}
function ruleSummary(rule,parent){parent.replaceChildren();if(!rule){el('p','选择当前项目的已安排事件任务。',parent);return;}el('p',rule.objective,parent);el('p','版本 '+rule.revision+' · '+rule.status+' · '+rule.action,parent).className='muted';if(rule.budget)el('p','每次预算 $'+rule.budget.maxEstimatedCostUsd+' · '+Math.round(rule.budget.maxDurationMs/60000)+' 分钟',parent);if(rule.assistant){const assistant=state.assistants.find(row=>row.id===rule.assistant.id);el('p','助手：'+(assistant?.name??rule.assistant.id)+' · 固定版本 '+rule.assistant.revision,parent);}}
function editSubscription(row,initialRule){
  if(busy||pending())return;sequence++;currentId=row?.id??null;selectSubscription(currentId);const panel=byId('detail');panel.replaceChildren();let name,enabled,rule,toolkit,account,event,chosen,readConfig,readFields,readFilter;
  const f=form(panel,row?'编辑原订阅':'新增应用事件订阅','保存订阅',()=>{
    const target=state.rules.find(item=>item.id===rule.value);if(!target||target.status!=='scheduled')throw new Error('选择当前已安排的 webhook 事件任务。');
    if(!row&&!chosen)throw new Error('先读取应用目录并选择事件。');
    const spec={routineId:target.id,routineRevision:target.revision,toolkit:row?.spec.toolkit??toolkit.value.trim(),slug:row?.spec.slug??chosen.event,connectedAccountId:row?.spec.connectedAccountId??account.value.trim(),config:row?.spec.config??readConfig(),fields:readFields()};
    const filter=readFilter();if(Object.keys(filter).length)spec.payloadFilter=filter;
    return mutate('/subscriptions',{...(row?{id:row.id,revision:row.revision}:{}),name:name.value.trim(),enabled:enabled.checked,spec},'保存订阅');
  });
  name=input(f.content,'订阅名称',row?.name??'');name.required=true;name.maxLength=80;enabled=check(f.content,'保存后启用订阅',!!row?.enabled);
  rule=select(f.content,'接收任务',[{id:'',label:'选择任务'},...state.rules.filter(item=>item.status==='scheduled').map(item=>({id:item.id,label:item.objective.slice(0,80)+' · 版本 '+item.revision}))],row?.spec.routineId??initialRule??'');rule.required=true;
  const summary=el('div',undefined,f.content);summary.className='routine-box';ruleSummary(state.rules.find(item=>item.id===rule.value),summary);rule.addEventListener('change',()=>ruleSummary(state.rules.find(item=>item.id===rule.value),summary));
  if(row){summaryRow(f.content,'触发来源',row.spec.toolkit+' / '+row.spec.slug+' / '+row.spec.connectedAccountId,true);el('pre',JSON.stringify(row.spec.config,null,2),details(f.content,'服务设置'));el('p','更换来源时，请新建订阅并撤销旧绑定。',f.content).className='muted';}
  else{
    toolkit=input(f.content,'应用名');toolkit.placeholder='gmail / slack / googlecalendar / github';toolkit.required=true;toolkit.pattern='[a-z][a-z0-9_-]{0,63}';
    let catalogVersion=0;
    button(f.content,'读取应用事件目录',async()=>{const app=toolkit.value.trim();if(!/^[a-z][a-z0-9_-]{0,63}$/.test(app))throw new Error('填写一个应用名。');const version=++catalogVersion,result=await api('/catalog?apps='+encodeURIComponent(app));if(version!==catalogVersion||toolkit.value.trim()!==app)return;
      catalog.replaceChildren();const connection=result[app]?.connection,accounts=connection?.accounts.filter(row=>/^active$/i.test(row.status))??[];account.replaceChildren();for(const row of [{id:'',alias:'选择已连接账户'},...accounts]){const option=el('option',row.alias?row.alias+(row.id?' · '+row.id:''):row.id,account);option.value=row.id;}if(accounts.length===1)account.value=accounts[0].id;el('p','账户状态：'+(connection?.status||'尚未取得'),catalog).className='muted';if(!accounts.length)el('p','此应用没有可用的已连接账户。先在原应用服务完成连接，再读取目录。',catalog).className='error';
      const types=result[app]?.types??[];if(result[app]?.error)el('p',result[app].error,catalog).className='error';if(!types.length){chosen=undefined;el('p','此应用暂无可用事件。',catalog);return;}
      event=select(catalog,'发生的事件',types.map(type=>({id:type.event,label:type.name})));const description=el('div',undefined,catalog),settings=el('div',undefined,catalog);
      function choose(){chosen=types.find(type=>type.event===event.value);description.replaceChildren();settings.replaceChildren();el('p',chosen.description,description);el('p',chosen.delivery==='poll'?'由已连接服务轮询接收。':'由已连接服务推送接收。',description).className='muted';readConfig=buildSettings(settings,chosen);if(chosen.filterFields.length)el('p','事件字段参考：'+chosen.filterFields.join('、'),description).className='muted';}
      event.addEventListener('change',choose);choose();
    }).className='catalog-lookup';
    account=select(f.content,'已连接账户',[{id:'',label:'先读取应用目录'}]);account.required=true;
    const catalog=el('div',undefined,f.content);catalog.className='catalog-results';
    toolkit.addEventListener('input',()=>{chosen=undefined;catalogVersion++;catalog.replaceChildren();account.replaceChildren();const option=el('option','先读取此应用目录',account);option.value='';});
    el('p','账号连接和凭据继续使用已配置的应用服务；此处只填写事件设置。',f.content).className='muted';
  }
  readFields=pairs(f.content,'交给任务的字段',row?.spec.fields,32,'fields');readFilter=pairs(f.content,'接收过滤条件',row?.spec.payloadFilter,10,'filters');lock();
}
function createRule(){
  if(busy||pending())return;sequence++;currentId=null;selectSubscription(null);const panel=byId('detail');panel.replaceChildren();let action,assistant,objective,cost,minutes,equals;
  const f=form(panel,'创建原生事件任务','保存事件任务',()=>{const body={requestId:crypto.randomUUID(),action:action.value,objective:objective.value.trim(),equals:JSON.parse(equals.value)};if(body.action==='task'){body.budget={maxEstimatedCostUsd:Number(cost.value),maxDurationMs:Number(minutes.value)*60000};if(assistant.value){const row=state.assistants.find(row=>row.id===assistant.value);body.assistant={id:row.id,revision:row.revision};}}return send({kind:'rule',path:'/rules',body,title:'创建事件任务'});});
  action=select(f.content,'事件到达后',[{id:'task',label:'交给助手完成任务'},{id:'notify',label:'只发通知'}]);objective=input(f.content,'任务要求或通知内容','',true);objective.required=true;objective.maxLength=16000;
  equals=input(f.content,'精确匹配的交付字段（JSON 对象，至少一项）','',true);equals.required=true;equals.placeholder='{"objectId":"所选对象"}';el('p','随后在订阅的“交给任务的字段”中映射这些名称。只接收来源与这些字段都匹配的事件。',f.content).className='muted';
  const settings=el('div',undefined,f.content);assistant=select(settings,'当前项目助手',[{id:'',label:'项目默认助手'},...state.assistants.map(row=>({id:row.id,label:row.name+' · 版本 '+row.revision}))]);
  cost=input(settings,'每次预算（美元）','0.5');cost.type='number';cost.min='0.001';cost.max='1000';cost.step='0.001';minutes=input(settings,'每次最长运行（分钟）','10');minutes.type='number';minutes.min='1';minutes.max='1440';minutes.step='1';
  function mode(){settings.hidden=action.value!=='task';cost.required=minutes.required=action.value==='task';}action.addEventListener('change',mode);mode();
  el('p','创建时不执行任务；启用并绑定订阅后，事件沿原生例行任务和逐次动作审批受理。',f.content).className='muted';lock();
}
async function inspectInventory(row,parent){
  if(busy||pending())return;const version=sequence;busy=true;lock();try{const inventory=await api('/inventory');if(version!==sequence)return;parent.replaceChildren();
    if(inventory.remoteError)el('p',inventory.remoteError,parent).className='warning error';
    const usage=el('div',undefined,parent);usage.className='kv-card';
    summaryRow(usage,'服务用量',inventory.usage.eventsToday===null||inventory.limits.eventsPerDay===null?'此直连服务未提供独立事件配额计数。':inventory.usage.eventsToday+' / '+inventory.limits.eventsPerDay+' 次事件');
    const candidates=row?inventory.triggers.filter(item=>item.slug===row.spec.slug&&item.toolkit===row.spec.toolkit&&item.connectedAccountId===row.spec.connectedAccountId):inventory.triggers;
    if(!candidates.length)el('p','没有对应的已登记远端身份；未知创建结果继续保留，不自动重复创建。',parent).className='muted';
    for(const binding of candidates){
      const box=details(parent);
      el('code',binding.toolkit+' / '+binding.slug+' / '+binding.triggerId,box.firstElementChild);
      const info=el('div',undefined,box);info.className='kv-card';
      summaryRow(info,'账号',binding.connectedAccountId,true);
      summaryRow(info,'远端状态',binding.remote?.state??'未确认');
      el('pre',JSON.stringify(binding.remote?.config??{},null,2),box);
      if(row&&!row.remoteId&&binding.remote&&binding.remote.state!=='missing'){
        confirmChange(box,'接回原远端订阅','确认采用此绑定','已核对原应用、账户和设置',()=>
          mutate('/subscriptions/'+row.id+'/adopt',{revision:row.revision,remoteId:binding.triggerId,bindingHash:binding.bindingHash},'采用原订阅身份'));
      }
    }
    if(!row&&inventory.unbound?.length)el('p','另有 '+inventory.unbound.length+' 项未绑定远端身份；此处不自动接管。',parent).className='muted';
  }finally{busy=false;lock();}}
async function openSubscription(id){
  if(busy)return;const version=++sequence;currentId=id;const row=await api('/subscriptions/'+id);if(version!==sequence)return;
  selectSubscription(id);const panel=byId('detail');panel.replaceChildren();
  const header=el('header',undefined,panel);header.className='detail-head';
  const main=el('div',undefined,header);main.className='detail-main';
  main.append(brandIcon([row.name, row.spec.app, row.spec.source, row.spec.triggerKey].filter(Boolean).join(' ')));
  const copy=el('div',undefined,main);copy.className='c1-row-copy';
  const title=el('div',undefined,copy);title.className='title-line';
  el('h2',row.name,title);
  el('span',statuses[row.state]??row.state,title).className='badge settings-badge '+(statusTones[row.state]??'');
  const recent=row.lastEventAt?' · 最近事件 '+new Date(row.lastEventAt).toLocaleString():'';
  el('p','接收 '+row.received+' · 过滤 '+row.filtered+recent+' · 订阅版本 '+row.revision,copy).className='meta-line';

  const rule=state.rules.find(item=>item.id===row.spec.routineId);
  if(row.currentBroker&&!row.deleted){
    const actions=el('div',undefined,header);actions.className='actions';
    if(rule?.status==='scheduled')button(actions,'编辑订阅',()=>editSubscription(row)).dataset.mutation='';
    button(actions,row.enabled?'暂停接收':'恢复接收',()=>{
      if(!row.enabled&&(!rule||rule.status!=='scheduled'||rule.revision!==row.spec.routineRevision))throw new Error('先编辑订阅并选择当前已安排任务的版本。');
      return mutate('/subscriptions/'+row.id+'/enabled',{revision:row.revision,enabled:!row.enabled},row.enabled?'暂停订阅':'恢复订阅');
    }).dataset.mutation='';
  }

  if(row.problem)el('p',row.problem,panel).className=row.state==='error'?'warning error':'warning';
  const settings=el('div',undefined,panel);settings.className='kv-card';
  summaryRow(settings,'触发来源',row.spec.toolkit+' / '+row.spec.slug+' / '+row.spec.connectedAccountId,true);
  summaryRow(settings,'接收任务',row.spec.routineId+' · 版本 '+row.spec.routineRevision);
  const linked=el('div',undefined,panel);linked.className='routine-box';
  el('strong','关联原生例行任务',linked);
  if(rule)ruleSummary(rule,el('div',undefined,linked));
  else el('p','当前项目暂无此任务的记录。',linked);
  if(rule?.lastOccurrence)el('pre',JSON.stringify(rule.lastOccurrence,null,2),details(linked,'原生任务最近记录'));

  if(!row.currentBroker)el('p','此订阅属于原服务配置。恢复原连接后再管理，不向另一服务发送旧身份。',panel).className='warning';
  if(row.currentBroker&&!row.remoteId&&(row.creating||row.state==='unknown')){
    const inventory=details(panel,'核对登记结果并接回原身份');
    const loadInventory=button(inventory,'读取对应远端清单',()=>inspectInventory(row,content));loadInventory.dataset.mutation='';
    const content=el('div',undefined,inventory);content.className='inventory-results';
  }
  if(row.deleted)el('p','本机绑定已撤销；远端删除由原维护流程确认。未知身份先核对接回，再撤销远端，历史回执保留。',panel).className='muted';
  if(row.currentBroker&&!row.deleted){
    const removal=details(panel,'撤销订阅');removal.classList.add('danger');
    confirmChange(removal,'撤销当前绑定','确认撤销','停止后续接收并撤销此绑定，保留任务和历史',()=>
      mutate('/subscriptions/'+row.id+'/remove',{revision:row.revision},'撤销订阅'));
  }
  lock();
}
async function refresh(reopen=false){
  if(busy)return;
  const version=++sequence,next=await api('/state');if(version!==sequence)return;
  state=next;storageKey='kada-subscription-intent:'+state.workspace;
  byId('project').title=state.workspace;
  byId('project').textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;
  byId('provider-title').textContent='应用事件服务 · '+(state.configured?'已配置':'尚未配置');
  byId('provider').textContent=state.source==='composio-direct'?'Composio 直连 · 回调 '+state.callbackUrl+'（需配置签名密钥）':state.source==='broker'?'通过已连接的服务接收事件':'';
  byId('active-count').textContent=state.subscriptions.filter(row=>row.state==='active').length;
  byId('scheduled-count').textContent=state.rules.filter(row=>row.status==='scheduled').length;
  byId('attention-count').textContent=state.subscriptions.filter(row=>!['active','paused','removed'].includes(row.state)).length;
  if(state.problem)notice(state.problem,true);
  showPending();
  renderSubscriptions();if(reopen&&currentId)await openSubscription(currentId);
}
byId('new').addEventListener('click',()=>editSubscription());byId('rule').addEventListener('click',createRule);
for(const control of byId('subscription-filters').querySelectorAll('button')){
  control.addEventListener('click',()=>{
    byId('subscription-filters').querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
    control.setAttribute('aria-pressed','true');subscriptionFilter=control.dataset.filter;
    if(state)renderSubscriptions();
  });
}
byId('inventory').addEventListener('click',()=>{
  if(busy||pending())return;sequence++;currentId=null;selectSubscription(null);
  const panel=byId('detail');panel.replaceChildren();el('h2','当前服务远端清单',panel);
  const content=el('div',undefined,panel);content.className='inventory-results';
  inspectInventory(undefined,content).catch(error=>notice(error.message,true));
});
byId('sync-toggle').addEventListener('click',()=>{
  const sync=byId('sync');sync.hidden=!sync.hidden;
  byId('sync-toggle').setAttribute('aria-expanded',String(!sync.hidden));
});
byId('sync-confirm').addEventListener('change',lock);
byId('sync').addEventListener('submit',async event=>{event.preventDefault();if(busy||pending()||!byId('sync-confirm').checked)return;busy=true;lock();notice('正在维护当前服务订阅并接收事件…');try{await api('/sync',{});notice('本轮同步已返回；各订阅状态以原维护记录为准。');}catch(error){notice(error.message,true);}finally{busy=false;byId('sync-confirm').checked=false;await refresh(true).catch(error=>notice(error.message,true));lock();}});
(async()=>{if(location.hash){const ticket=location.hash.slice(1);history.replaceState(null,'',location.pathname);const session=await api('/session',{ticket});token=session.token;sessionStorage.setItem('kada-subscriptions',token);}if(!token)throw new Error('请从原工作台重新打开应用事件订阅。');await refresh();})().catch(error=>notice(error.message,true));
`;
