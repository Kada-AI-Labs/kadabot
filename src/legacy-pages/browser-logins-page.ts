import { brandIcon } from '../brand-icons.js';
import { kadaWebTheme } from '../web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from '../workspace-settings.js';
import { settingsProductRailMarkup } from '../workbench-product-shell.js';
import { workspaceIcon } from '../workspace-shell.js';
import { resourceListSurface, settingsEmptyCard, settingsFormGroup, settingsPageHeader } from '../settings-components.js';

const loginEmptyIcon = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9m-3 3 3 3m-6 0 3 3"/></svg>';

// OpenMaus LoginForm/private field lifecycle and owner sign-in cards adapted to existing Kada tickets.
// Fixed originals: third_party/OpenMausBot/LOGIN-SOURCES.json. Secret input stays only in this owner form.
// Bitwarden metadata/reference flow: OpenMausBot@3aec210054cdbafec0701100796335f0de1a5b8e server/host/bitwarden-vault.ts and server/vault/providers.ts (Apache-2.0).
// Vault filters, expandable credentials, and hairline rows follow rakazo@e64d732 (Apache-2.0),
// apps/web/src/components/vault/VaultSettings.tsx and apps/web/src/components/settings/SettingsRows.tsx.
// Surface and section headers follow OpenMausBot@3aec210 (Apache-2.0), src/components/SettingsPrimitives.tsx.
// Tab semantics follow suparagent@f2ae9d0 (Apache-2.0), frontend/components/chat/TeamPanel.tsx.
// Adapted to Kada's Settings shell, theme tokens, and owner login API.
export function browserLoginsDocument(nonce:string){return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>网页登录资料 · Kada</title><style>${kadaWebTheme}${workspaceSettingsStyle}
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #project { max-width: min(240px, 45vw); }
.login-settings {     font-size: var(--settings-font-body);line-height:var(--line-body); }
.login-settings :is(section, form, fieldset) { min-width: 0; }
.login-settings :is(h2, h3, p) { margin: 0; }
.login-settings .muted { color: var(--muted); overflow-wrap: anywhere; }
.login-settings .c1-surface { border-radius: var(--settings-radius-card); }
.login-settings .settings-page-head .settings-subtitle { margin-top: var(--settings-space-1); font-size: var(--settings-font-control);line-height:var(--line-control); }
.login-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--settings-space-1); }
.login-actions button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.login-actions button:not(.primary, .danger-ghost) { border-color:var(--control-line);border-radius:var(--settings-radius-control);background:transparent;padding-inline:11px;font-weight:500; }
.login-actions button:not(.primary, .danger-ghost):hover:not(:disabled) { background: var(--hover); }
.login-actions .danger-ghost { border-color: transparent; background: transparent; color: var(--error); }
.login-actions .danger-ghost:hover:not(:disabled) { background: var(--error-bg); }
.login-settings button:disabled { cursor:not-allowed; }
.login-settings input[type=checkbox]:disabled { opacity:.45;cursor:not-allowed; }
.login-settings .login-vault { gap: var(--settings-space-3); flex-wrap: wrap; }
.login-vault .c1-row-copy { overflow-wrap: anywhere; }
.login-vault #linked-status { color: var(--muted); font-size: var(--settings-font-caption); line-height: var(--settings-line-caption); }
.login-vault .c1-row-copy .login-vault-status { display:flex;align-items:center;gap:6px; }
.login-vault #linked-dot { display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--control-line); }
.login-vault #linked-dot[data-state=ready] { background:var(--mint-ink); }
.login-vault .login-actions { margin-inline-start: auto; }
.login-settings .c1-hero-icon {    color: var(--muted); }
.login-settings .c1-hero-icon svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); }
.login-badge { display: inline-flex; align-items: center; gap: var(--settings-space-1); min-height: 19px; padding: 0 var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-pill); background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
.login-badge.accent, .login-filters button[aria-pressed=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }

.login-tabs { display:flex;flex:none;min-width:0;max-width:100%;gap:2px;padding:2px;border-radius:var(--settings-radius-control);background:var(--panel);overflow-x:auto;scrollbar-width:none; }
.login-tabs::-webkit-scrollbar { display:none; }
.login-tabs button { display:inline-flex;flex:none;align-items:center;gap:var(--settings-space-1);min-height:28px;padding:4px 10px;border:0;border-radius:5px;background:transparent;color:var(--muted);font-weight:500;white-space:nowrap;box-shadow:none; }
.login-tabs button:hover:not(:disabled):not([aria-selected=true]) { background:var(--hover);color:var(--ink); }
.login-tabs button[aria-selected=true] { background:var(--surface);color:var(--ink);font-weight:600; }
.login-tabs .login-badge { min-height:0;padding:0 2px;border:0;border-radius:0;background:transparent;font-weight:500; }
.login-tabs button:focus-visible, .login-entry summary:focus-visible { outline-offset: -3px; }
.login-toolbar { display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--settings-space-2);padding:10px 0;border-bottom:1px solid var(--line);background:transparent; }
.login-list-tools { display: flex; align-items: center; justify-content: flex-end; flex: 1 1 auto; gap: var(--settings-space-2); min-width: 0; }
.login-list-tools > select { flex: none; width: auto; min-width: 108px; max-width: 180px; }
.login-list-tools .c1-search-bar { flex: 1 1 180px; min-width: 140px; max-width: 240px; }
.login-list-tools .c1-search-bar input { width: 100%; min-width: 0; }
.login-filters { display: flex; flex-wrap: wrap; gap: var(--settings-space-1); }
.login-filters button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); border-color: var(--line); border-radius:var(--settings-radius-control); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.login-toolbar .c1-search-bar { flex:1 1 180px;min-width:0;max-width:240px;min-height:var(--settings-control-height);padding:0 var(--settings-space-2); }
.login-toolbar .c1-search-bar input { font-size: var(--settings-font-caption);line-height:var(--line-caption); }

.login-entry { padding: 0; border: 0; border-radius: 0; }
.login-entry > summary { display:flex;align-items:center;gap:var(--settings-space-3);min-height:52px;margin:0;padding:14px 0;border:0;border-bottom:1px solid var(--line);list-style:none; }
.login-entry > summary::-webkit-details-marker { display: none; }
.login-entry > summary > .c1-row-copy { flex: 1; min-width: 0; }
.login-entry > summary:hover { background: var(--hover); }
.login-entry > summary > .workspace-icon { width: 15px; height: 15px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; color: var(--muted); transition: transform .14s ease; }
.login-entry[open] > summary > .workspace-icon { transform: rotate(90deg); }
.login-entry-title { display: flex; flex-wrap: wrap; align-items: center; gap: var(--settings-space-1) var(--settings-space-2); }
.login-entry-name { color:var(--ink);font-size:var(--settings-font-body);line-height:var(--settings-line-body);font-weight:560;overflow-wrap:anywhere; }
.login-entry .login-origin { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.login-entry .login-profile { max-width: 35%; overflow-wrap: anywhere; }
.login-entry-detail { display:grid;gap:var(--settings-space-2);padding:14px 0 14px 26px;border-bottom:1px solid var(--line);background:transparent;font-size:var(--settings-font-caption);line-height:var(--line-caption); }

.login-settings :is(#notice, #pending):not([hidden]) { margin: 0; }
.login-settings #notice:not(:empty) { padding: var(--settings-space-2) var(--settings-space-3); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.login-settings #pending:not([hidden]) { border-color: color-mix(in srgb, var(--amber-ink) 32%, transparent); }
.login-settings :is(#editor,#receipt,.login-target) { padding:14px 0; }
.login-settings :is(#editor, #receipt, .login-target, #pending) { display: grid; gap: var(--settings-space-2); }
.login-settings :is(#editor, #receipt, .login-target) :is(h2, h3) { font-size: var(--settings-font-body);line-height:var(--line-body); font-weight: 600; }
#editor { border-bottom: 1px solid var(--line); background: var(--inspector-bg); }
#editor p { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
#editor fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--settings-space-2); padding: 0; border: 0; background: transparent; }
#editor fieldset > :is(p, .login-actions) { grid-column: 1 / -1; }
#editor .login-actions { justify-content: flex-end; }
.login-field { display: grid; gap: var(--settings-space-1); min-width: 0; font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
.login-settings .login-field :is(input, select) { width: 100%; min-height: 32px; font-size: var(--settings-font-control);line-height:var(--line-control); }

#task { width: min(100%, 360px); }
.login-task-label { font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 550; }
.login-task-label small { display: block; font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 400; }
.login-target + .login-target { border-top: 1px solid var(--line); }
.login-target :is(.muted, .error) { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.login-target .error { padding: var(--settings-space-2) var(--settings-space-2); border-radius: var(--settings-radius-control); background: var(--error-bg); overflow-wrap: anywhere; }
.login-target .login-approval { justify-content: space-between; padding: var(--settings-space-2) var(--settings-space-3); border: 1px solid var(--line); border-radius: var(--settings-radius-control); background: var(--inspector-bg); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 550; }
.login-approval input[type=checkbox] { width: 34px; height: 20px; min-height: 20px; }
.login-approval input[type=checkbox]::before { width: 16px; height: 16px; }
.login-approval input[type=checkbox]:checked::before { transform: translateX(14px); }
#receipt pre { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border-radius: var(--settings-radius-control); background: var(--panel); white-space: pre-wrap; overflow-wrap: anywhere; }
@media (max-width: 680px) {
  .login-list-tools { flex-basis: 100%; flex-wrap: wrap; }
  .login-list-tools .c1-search-bar { max-width: none; }
  .login-approval { min-height: var(--settings-control-height); }
  .login-settings .login-vault .login-actions { flex-basis: 100%; margin-inline-start: 0; }
  .login-settings :is(.login-tabs button, .login-actions button, .login-filters button, .login-toolbar .c1-search-bar, .login-field input, select) { min-height: var(--settings-control-height); }
  .login-settings :is(.login-field input, .c1-search-bar input, select) { font-size: var(--settings-font-section);line-height:var(--line-section); }
}
@media (max-width: 600px) {
  #editor fieldset { grid-template-columns: minmax(0, 1fr); }
  .login-entry-detail { padding-inline-start: var(--settings-space-4); }
  .login-toolbar .c1-search-bar { max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .login-entry > summary > .workspace-icon, .login-approval input[type=checkbox], .login-approval input[type=checkbox]::before { transition: none; }
}
</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">${settingsProductRailMarkup({ panel: 'logins' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>网页登录资料</h1><p id="project" class="muted"></p></header>
  <div class="settings-content login-settings">
    ${settingsPageHeader({ title: '网页登录资料', subtitle: '自动填充前始终需要你确认。', actions: '<button id="new" class="primary" type="button" data-mutation>添加登录资料</button>' })}
    <p id="notice" role="status" aria-live="polite"></p>
    <section id="pending" class="c1-surface" hidden></section>
    <div hidden>
      <span id="login-count"></span><span id="local-count"></span><span id="linked-count"></span><span id="task-count"></span>
    </div>
    ${settingsFormGroup({ title:'外部密码库', body: `
      <div class="settings-form-row c1-row login-vault">
        ${brandIcon('bitwarden')}
        <div class="c1-row-copy">
          <strong>Bitwarden</strong>
          <small class="login-vault-status"><span id="linked-dot" aria-hidden="true"></span><span id="linked-status" role="status">读取中…</span></small>
        </div>
        <div class="login-actions"><button id="linked-connect" type="button" data-mutation>连接 Bitwarden</button><button id="linked-items" type="button" data-mutation data-linked hidden>选择条目</button><button id="linked-disconnect" type="button" data-mutation data-linked hidden>断开</button></div>
      </div>
    ` })}
    ${resourceListSurface({ label: '网页登录资料', toolbar: `
      <div id="login-tabs" class="login-tabs" role="tablist" aria-label="网页登录资料">
        <button id="entries-tab" type="button" role="tab" aria-controls="entries-panel" aria-selected="true">已保存资料 <span class="login-badge settings-badge" id="entries-tab-count">—</span></button>
        <button id="targets-tab" type="button" role="tab" aria-controls="targets-panel" aria-selected="false" tabindex="-1">登录待办 <span class="login-badge settings-badge" id="targets-tab-count">—</span></button>
      </div>
      <div id="login-list-tools" class="login-list-tools">
          <div class="login-filters" role="group" aria-label="资料来源" hidden>
            <button type="button" data-filter="all" aria-pressed="true">全部</button>
            <button type="button" data-filter="local" aria-pressed="false">本地资料</button>
            <button type="button" data-filter="linked" aria-pressed="false">Bitwarden</button>
          </div>
          <label class="c1-search-bar">${workspaceIcon('search')}<input id="login-search" type="search" placeholder="搜索名称或网站…" aria-label="搜索登录资料"></label>
          <select id="login-source-filter" aria-label="资料来源"><option value="all">全部来源</option><option value="local">本地资料</option><option value="linked">Bitwarden</option></select>
      </div>`, body: `
      <div id="entries-panel" role="tabpanel" aria-labelledby="entries-tab">
        <section id="editor" hidden></section>
        <section id="entries" aria-label="当前项目的登录资料"></section>
      </div>
      <div id="targets-panel" role="tabpanel" aria-labelledby="targets-tab" hidden>
        <div class="login-toolbar">
          <label for="task" class="login-task-label">选择任务或群组<small class="muted">每次填充单独批准</small></label>
          <select id="task" aria-label="任务或群组"></select>
        </div>
        <div id="targets">${settingsEmptyCard({ icon: loginEmptyIcon, title: '选择任务或群组', description: '查看登录待办并确认本次填充。' })}</div>
      </div>
    ` })}
    <section id="receipt" class="c1-surface" hidden></section>
  </div>
</main>
<template id="login-chevron">${workspaceIcon('forward')}</template>
<template id="login-empty-icon">${loginEmptyIcon}</template>
<template id="login-empty-card">${settingsEmptyCard({ icon: loginEmptyIcon, title: '还没有登录资料', description: '添加登录资料后，可在这里查看和管理。' })}</template>
<script nonce="${nonce}">${settingsSidebarScript}${script}</script></body></html>`;}

const script=String.raw`
'use strict';
const el=id=>document.getElementById(id),prefix='/browser-logins',authStorageKey='kada-browser-logins';
const tabs=Array.from(el('login-tabs').querySelectorAll('[role=tab]'));
const filters=Array.from(el('login-list-tools').querySelectorAll('[data-filter]'));
let token=sessionStorage.getItem(authStorageKey)||'',state,busy=false,storageKey,saveBody,editorFields,selected='',readVersion=0,linkedState={connected:false};
function node(tag,text,parent){const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(parent)parent.append(item);return item;}
function activateTab(activeTab){
  el('login-list-tools').hidden=activeTab!==el('entries-tab');
  for(const tab of tabs){
    const active=tab===activeTab;
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
    el(tab.getAttribute('aria-controls')).hidden=!active;
  }
}
function notice(text,error=false){el('notice').textContent=text;el('notice').className=error?'error':'';}
function pending(){const raw=storageKey&&sessionStorage.getItem(storageKey);return raw?JSON.parse(raw):undefined;}
function setPending(value){if(value)sessionStorage.setItem(storageKey,JSON.stringify(value));else sessionStorage.removeItem(storageKey);showPending();}
function button(parent,text,run,mutation=false){const item=node('button',text,parent);item.type='button';if(mutation)item.dataset.mutation='true';item.addEventListener('click',()=>Promise.resolve().then(run).catch(error=>notice(error.message,true)));return item;}
function fieldLabel(parent,label){
  const row=node('label',undefined,parent);
  row.className='login-field';
  node('span',label,row);
  return row;
}
function field(parent,label,value='',type='text'){
  const input=node('input',undefined,fieldLabel(parent,label));
  input.type=type;input.value=value;input.autocomplete=type==='password'?'new-password':'off';input.spellcheck=false;
  return input;
}
function lock(){
  const intent=pending(),locked=busy||!!intent;
  for(const item of document.querySelectorAll('[data-mutation]'))item.disabled=locked;
  for(const item of document.querySelectorAll('[data-linked]'))item.disabled=locked||!linkedState.connected;
  for(const target of document.querySelectorAll('.login-target')){
    const fill=target.querySelector('[data-fill]');
    if(!fill)continue;
    const approve=target.querySelector('input[type=checkbox]'),hasLogin=!!target.querySelector('select').value;
    approve.disabled=locked||!hasLogin;
    fill.disabled=locked||!hasLogin||!approve.checked;
  }
  el('task').disabled=locked;
  if(editorFields)editorFields.disabled=busy||intent?.kind==='fill'||intent?.link===true||intent?.kind==='save'&&!!saveBody;
}
async function api(path,body,timeoutMs=45000){const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',redirect:'error',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(timeoutMs)});const value=await response.json();if(!response.ok){const error=new Error(value.error||'操作未完成');error.status=response.status;throw error;}return value;}
function showReceipt(value){el('receipt').hidden=false;el('receipt').replaceChildren();node('h2','原请求回执',el('receipt'));node('pre',JSON.stringify(value,null,2),el('receipt'));}
function forgetInput(){saveBody=undefined;for(const input of el('editor').querySelectorAll('input[data-secret]'))input.value='';}
function showPending(){const panel=el('pending'),intent=pending();panel.replaceChildren();panel.hidden=!intent;if(intent){node('h2',intent.kind==='save'?(intent.link?'原链接结果待确认':'原保存结果待确认'):'原填充结果待确认',panel);node('p','原请求：'+(intent.requestId||intent.login.requestId),panel);node('p',intent.kind==='save'?(intent.link?'此链接请求不自动重发。先读取同一保存回执；结果未知时保留原请求。':'输入只留在本页内存，不写入浏览器存储。读取原回执或重试原内容。'):'保留原任务、成员、阶段和资料修订，不自动换一个请求再次登录。',panel);
    const actions=node('div',undefined,panel);actions.className='login-actions';
    button(actions,'读取原回执',readPending);
    if(intent.kind==='save'){if(!intent.link)button(actions,saveBody?'重试原保存内容':'重新输入原账号密码',()=>saveBody?sendSave():openEditor(undefined,intent.metadata));}
    else{if(!intent.knownState)button(actions,'续办原提交',()=>sendFill(intent));for(const [action,title]of [['takeover','接管原浏览器核对'],['continue','已核对，完成回交'],['decline','拒绝此原登录请求']])button(actions,title,()=>control(intent.taskId,intent.target,action));}
    button(actions,'仅结束本页等待，原回执保留',()=>{if(busy)return;forgetInput();el('editor').hidden=true;setPending(undefined);notice('已结束本页等待。原请求和未知结果仍保存在本机；此操作没有取消浏览器动作或证明登录成功。');});
  }lock();}
async function finishSave(result,fromReceipt=false){forgetInput();setPending(undefined);el('editor').hidden=true;editorFields=undefined;showReceipt(result);notice(fromReceipt?'已找到原保存回执；本次输入已清除，资料以原回执为准。':result.external?'Bitwarden 登录引用已链接到当前项目；密码仍由原管理器在本次批准的填充时读取。':'登录资料已保存到当前用户的保护存储。');await refresh();}
async function readPending(){if(busy)return;const intent=pending();if(!intent)return;busy=true;lock();try{const answer=intent.kind==='save'?await api('/operations/'+encodeURIComponent(intent.requestId)):await api('/tasks/'+intent.taskId+'/receipt',{target:intent.target,requestId:intent.login.requestId});if(intent.kind==='save'){if(answer.result){busy=false;await finishSave(answer.result,true);}else notice(intent.link?'尚无原链接回执；保留同一请求，勿重复提交。':'尚无原保存回执；保留同一请求和原内容重试。');}else{showReceipt(answer);if(answer.state==='unknown'){setPending({...intent,knownState:'unknown'});notice('原填充结果仍未知，请核对原浏览器后使用原接管/回交控件。');}else{setPending(undefined);notice('已读取原填充状态：'+answer.state+'。是否已登录仍由原浏览器确认。');}}}catch(error){notice(error.message,true);}finally{busy=false;showPending();}}
async function sendSave(){if(busy||!saveBody)return;busy=true;lock();try{const result=await api('/entries',saveBody);busy=false;await finishSave(result);}catch(error){notice(error.message,true);if(error.status&&error.status<500){try{const original=await api('/operations/'+encodeURIComponent(pending().requestId));if(original.result){busy=false;await finishSave(original.result,true);}else{forgetInput();setPending(undefined);notice('原保存未受理：'+error.message+'。请重新输入后提交。',true);}}catch(readError){notice('原保存结果尚未确认，保留原请求。'+readError.message,true);}}}finally{busy=false;showPending();}}
function showEditor(kind,title,description){
  const panel=el('editor');
  forgetInput();
  activateTab(el('entries-tab'));
  panel.dataset.kind=kind;
  panel.hidden=false;
  panel.replaceChildren();
  node('h2',title,panel);
  node('p',description,panel).className='muted';
  return panel;
}
function editorActions(parent,closeLabel,submitLabel){
  const actions=node('div',undefined,parent);
  actions.className='login-actions';
  button(actions,closeLabel,()=>{
    if(busy)return;
    forgetInput();
    el('editor').hidden=true;
    editorFields=undefined;
  });
  if(submitLabel){
    const submit=node('button',submitLabel,actions);
    submit.type='submit';
    submit.className='primary';
  }
}
function openEditor(row,frozen){
  if(!state||busy||pending()&&!frozen)return;
  const panel=showEditor('local',row?'替换登录资料':frozen?'重新输入登录资料':'保存登录资料','账号与密码只在此表单输入，保存后清除。每次自动填充均需你确认。');
  const form=node('form',undefined,panel),fields=node('fieldset',undefined,form);
  editorFields=fields;
  const meta=frozen||row||{},name=field(fields,'识别名称',meta.name||''),origin=field(fields,'网站地址',meta.origin||'','url');
  name.required=origin.required=true;name.pattern='[a-z][a-z0-9_-]{0,63}';name.maxLength=64;origin.maxLength=2048;
  const username=field(fields,'账号'),password=field(fields,'密码','','password');
  username.dataset.secret=password.dataset.secret='true';username.maxLength=password.maxLength=512;password.required=true;
  const profile=node('select',undefined,fieldLabel(fields,'原浏览器配置'));
  const profiles=[null,...new Set([...state.profiles,...state.entries.map(row=>row.browserProfile).filter(Boolean),...(meta.browserProfile?[meta.browserProfile]:[])])];for(const value of profiles){const option=node('option',value||'默认浏览器',profile);option.value=value||'';}profile.value=meta.browserProfile||'';if(frozen)name.disabled=origin.disabled=profile.disabled=true;
  editorActions(fields,'关闭并清除此页输入',frozen?'重试原保存':'保存本次输入');
  form.addEventListener('submit',event=>{event.preventDefault();if(busy)return;const intent=pending();if(intent&&intent.kind!=='save')return;const metadata=intent?.metadata||{name:name.value,origin:origin.value,browserProfile:profile.value||null,expectedRevision:row?.revision??0},requestId=intent?.requestId||crypto.randomUUID();saveBody={...metadata,username:username.value,password:password.value,requestId};setPending({kind:'save',requestId,metadata});void sendSave();});lock();password.focus();
}
function renderLinked(value){
  linkedState=value;
  const dot=el('linked-dot'),status=el('linked-status');
  dot.dataset.state=value.connected?'ready':'warn';
  dot.title=value.connected?'已连接本机 Bitwarden':'本机 Bitwarden 未连接';
  status.textContent=value.connected?'已连接 · '+value.accountId+' · '+value.items+' 个可用条目':'未连接';
  status.title=value.connected?value.server:'连接已解锁的本机 CLI 会话';
  el('linked-connect').textContent=value.connected?'更换连接':'连接 Bitwarden';
  el('linked-items').hidden=el('linked-disconnect').hidden=!value.connected;
  lock();
}
async function readLinkedState(){if(busy)return;busy=true;lock();try{renderLinked(await api('/linked/state'));}finally{busy=false;lock();}}
function openConnect(){
  if(busy||pending())return;
  const panel=showEditor('connect','连接已安装的 Bitwarden','填写已安装 CLI 的绝对路径和你已解锁会话的密钥。点击连接后才读取账号与条目元数据；输入不会写入浏览器存储，提交后立即清除。');
  const form=node('form',undefined,panel),fields=node('fieldset',undefined,form);
  editorFields=fields;
  const executable=field(fields,'已安装 CLI 的绝对路径'),key=field(fields,'已解锁会话的密钥','','password');
  executable.required=key.required=true;executable.maxLength=4096;key.maxLength=8192;executable.dataset.secret=key.dataset.secret='true';
  editorActions(fields,'关闭并清除此页输入','连接本次会话');
  form.addEventListener('submit',async event=>{event.preventDefault();if(busy||pending())return;busy=true;lock();const request=api('/linked/connect',{executable:executable.value,sessionKey:key.value},240000);executable.value=key.value='';try{renderLinked(await request);panel.hidden=true;editorFields=undefined;notice('Bitwarden 已连接。请选择登录条目，再链接到当前项目。');}catch(error){notice('连接结果尚未确认，输入已清除。先读取连接状态，再决定是否重新连接。'+error.message,true);}finally{busy=false;lock();}});lock();executable.focus();
}
async function disconnectLinked(){if(busy||pending())return;busy=true;lock();try{renderLinked(await api('/linked/disconnect',{}));if(['connect','linked'].includes(el('editor').dataset.kind)){forgetInput();el('editor').hidden=true;editorFields=undefined;}notice('已断开本机内存中的 Bitwarden 连接。原项目引用和回执保留；再次填充前需连接同一账号与服务器。');}catch(error){notice('断开结果尚未确认，请读取连接状态。'+error.message,true);}finally{busy=false;lock();}}
async function openLinkedEditor(row){
  if(!state||busy||pending())return;
  activateTab(el('entries-tab'));
  busy=true;lock();
  let focus;
  try{
    const value=await api('/linked/items',undefined,240000);
    const panel=showEditor('linked',row?'更换 Bitwarden 登录资料':'添加 Bitwarden 登录资料','选择登录条目与网站。每次填充均需你确认，密码仍由 Bitwarden 保存。');
    if(!value.items.length){
      node('p','这个已连接账号没有可链接的登录条目。',panel);
      editorFields=undefined;
      editorActions(panel,'关闭选择');
      focus=panel.querySelector('button');
      return;
    }
    const form=node('form',undefined,panel),fields=node('fieldset',undefined,form);
    editorFields=fields;
    const item=node('select',undefined,fieldLabel(fields,'登录条目')),origin=node('select',undefined,fieldLabel(fields,'网站地址')),name=field(fields,'识别名称',row?.name||''),profile=node('select',undefined,fieldLabel(fields,'浏览器配置'));
    focus=item;
    item.required=origin.required=name.required=true;name.pattern='[a-z][a-z0-9_-]{0,63}';name.maxLength=64;name.disabled=!!row;
    node('option','明确选择一份登录条目',item).value='';for(const [index,entry]of value.items.entries())node('option',entry.title+' · '+entry.reference.itemId,item).value=String(index);node('option','先选择原登录条目',origin).value='';const identity=node('p','',fields);identity.className='muted';item.addEventListener('change',()=>{const entry=item.value===''?undefined:value.items[Number(item.value)];origin.replaceChildren();node('option','明确选择一个精确网站',origin).value='';if(entry){for(const site of entry.origins)node('option',site,origin).value=site;identity.textContent='原账号：'+entry.reference.accountId+' · '+entry.reference.server;}else identity.textContent='';});
    const profiles=[null,...new Set([...state.profiles,...state.entries.map(entry=>entry.browserProfile).filter(Boolean)])];for(const value of profiles)node('option',value||'默认浏览器',profile).value=value||'';profile.value=row?.browserProfile||'';node('p',row?'将替换 '+row.name+'，已有记录会保留。':'同名资料请从列表中选择后更换。',fields).className='muted';
    editorActions(fields,'关闭选择','链接到当前项目');
    form.addEventListener('submit',event=>{event.preventDefault();if(busy||pending())return;const entry=item.value===''?undefined:value.items[Number(item.value)];if(!entry||!entry.origins.includes(origin.value)){notice('请选择原条目支持的精确网站。',true);return;}const metadata={name:name.value,origin:origin.value,browserProfile:profile.value||null,external:entry.reference,expectedRevision:row?.revision??0},requestId=crypto.randomUUID();setPending({kind:'save',link:true,requestId,metadata});void sendLink({...metadata,requestId});});
  }finally{busy=false;lock();focus?.focus();}
}
async function sendLink(body){if(busy)return;busy=true;lock();try{const result=await api('/entries/link',body,240000);busy=false;await finishSave(result);}catch(error){notice('原链接请求已保留，请读取同一保存回执，不要重复提交。'+error.message,true);}finally{busy=false;showPending();}}
function filterEntries(){
  if(!state)return;
  const panel=el('entries'),source=filters.find(filter=>filter.getAttribute('aria-pressed')==='true').dataset.filter;
  const query=el('login-search').value.trim().toLowerCase();
  let hasMatch=false;
  for(const entry of panel.querySelectorAll('.login-entry')){
    const matches=(source==='all'||entry.dataset.source===source)&&entry.dataset.search.includes(query);
    entry.hidden=!matches;
    hasMatch=hasMatch||matches;
  }
  panel.querySelector('.settings-empty').hidden=hasMatch;
}
function renderEntries(){
  const panel=el('entries');
  const expanded=new Set(Array.from(panel.querySelectorAll('details[open]'),row=>row.dataset.name));
  panel.replaceChildren();
  const linkedCount=state.entries.filter(row=>row.external).length;
  el('login-count').textContent='共 '+state.entries.length+' 份资料';
  el('local-count').textContent=(state.entries.length-linkedCount)+' 份';
  el('linked-count').textContent=linkedCount+' 份';
  el('entries-tab-count').textContent=state.entries.length;
  for(const row of state.entries){
    const profile=row.browserProfile||'默认浏览器';
    const entry=node('details',undefined,panel),summary=node('summary',undefined,entry);
    entry.className='login-entry';
    entry.dataset.name=row.name;
    entry.dataset.source=row.external?'linked':'local';
    entry.dataset.search=[row.name,row.origin,profile,row.external?.itemId,row.external?.accountId].join('\n').toLowerCase();
    entry.open=expanded.has(row.name);
    summary.append(brandIcon(row.origin || row.name));
    const copy=node('span',undefined,summary);
    copy.className='c1-row-copy';
    const title=node('span',undefined,copy);
    title.className='login-entry-title';
    node('span',row.name,title).className='login-entry-name';
    node('span',row.external?'Bitwarden':'本地资料',title).className=row.external?'login-badge accent':'login-badge';
    const origin=node('small',row.origin,copy);
    origin.className='login-origin';
    origin.title=row.origin;
    node('span',profile,summary).className='login-badge login-profile settings-badge';
    summary.append(el('login-chevron').content.cloneNode(true));
    const detail=node('div',undefined,entry);
    detail.className='login-entry-detail';
    const metadata=node('div',undefined,detail);
    metadata.className='muted';
    node('p','浏览器配置：'+profile+' · 修订 '+row.revision,metadata);
    if(row.external)node('p','Bitwarden 引用：'+row.external.accountId+' · '+row.external.server+' · '+row.external.itemId,metadata);
    const actions=node('div',undefined,detail);actions.className='login-actions';
    button(actions,row.external?'改为本地资料':'替换资料',()=>openEditor(row),true);
    button(actions,row.external?'更换 Bitwarden 资料':'改用 Bitwarden',()=>openLinkedEditor(row),true).dataset.linked='true';
    button(actions,'删除资料',async()=>{
      if(busy||pending())return;
      busy=true;lock();
      try{await api('/entries/remove',{name:row.name,revision:row.revision});notice('登录资料已删除。');}
      catch(error){notice(error.message,true);}
      finally{busy=false;await refresh();}
    },true).className='danger-ghost';
  }
  appendEmpty(panel,state.entries.length?'没有符合筛选条件的登录资料':'暂无保存的登录资料');
  filterEntries();
}
async function refresh(){
  if(busy)return;
  const select=el('task'),previous=select.value||selected;
  state=await api('/state');
  storageKey='kada-login-intent:'+state.workspace;
  const project=el('project');
  project.title=state.workspace;
  project.textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;
  renderEntries();
  el('task-count').textContent=state.tasks.length+' 个';
  el('targets-tab-count').textContent=state.tasks.length+' 个任务';
  select.replaceChildren();
  for(const row of [{id:'',title:'选择原任务或群组'},...state.tasks]){
    const option=node('option',row.title+(row.control?' · '+row.control:''),select);
    option.value=row.id;
  }
  if(state.tasks.some(row=>row.id===previous))select.value=previous;
  selected=select.value;
  if(!selected)targetsEmpty(state.tasks.length?'选择任务或群组':'暂无登录待办');
  showPending();
  await readLinkedState();
  if(selected)await readTargets();
}
function appendEmpty(panel,title){
  const empty=el('login-empty-card').content.firstElementChild.cloneNode(true);
  empty.querySelector('strong').textContent=title;
  empty.querySelector('p').textContent=panel.id==='targets'?'选择任务后，查看登录待办。':'添加登录资料后，可在这里查看和管理。';
  panel.append(empty);
}
function targetsEmpty(title){
  const panel=el('targets');
  panel.replaceChildren();
  appendEmpty(panel,title);
}
async function readTargets(){
  const id=el('task').value;selected=id;
  const version=++readVersion,panel=el('targets');
  if(!id){targetsEmpty('选择任务或群组');return;}
  targetsEmpty('正在读取登录待办…');
  let value;
  try{value=await api('/tasks/'+id);}
  catch(error){
    if(version!==readVersion||id!==selected)return;
    targetsEmpty('无法读取登录待办');
    throw error;
  }
  if(version!==readVersion||id!==selected)return;
  panel.replaceChildren();
  for(const row of value.targets){
    const target=node('section',undefined,panel);target.className='login-target';
    node('h3',row.label||'登录请求',target);
    node('p',JSON.stringify(row.target),target).className='muted target-identity';
    if(row.problem)node('p',row.problem,target).className='error';
    if(row.origin)node('p',row.origin+' · '+(row.browserProfile||'默认浏览器'),target).className='muted';
    const actions=document.createElement('div');
    actions.className='login-actions';
    if(row.available){
      const login=node('select',undefined,fieldLabel(target,'本次填充的登录资料'));
      for(const entry of [{name:'',revision:0},...row.logins]){
        node('option',entry.name||'选择匹配资料',login).value=entry.name;
      }
      login.dataset.mutation='true';
      const approval=node('label',undefined,target);approval.className='login-approval';
      node('span','批准本次填充',approval);
      const approve=node('input',undefined,approval);
      approve.type='checkbox';approve.dataset.mutation='true';approve.setAttribute('role','switch');
      const fill=button(actions,'填充一次',()=>{
        if(busy||pending()||!approve.checked)return;
        const entry=row.logins.find(entry=>entry.name===login.value);
        if(!entry)throw new Error('请选择当前匹配的原资料修订。');
        approve.checked=false;
        const intent={kind:'fill',taskId:id,target:row.target,login:{name:entry.name,revision:entry.revision,requestId:crypto.randomUUID()}};
        setPending(intent);return sendFill(intent);
      },true);
      fill.dataset.fill='true';
      fill.className='primary';
      login.addEventListener('change',()=>{approve.checked=false;lock();});
      approve.addEventListener('change',lock);
      if(!row.logins.length)node('p','没有与当前站点和浏览器匹配的资料。',target).className='muted';
      if(row.project!==state.project)button(actions,'管理成员项目资料',async()=>{
        if(busy||pending())return;
        const value=await api('/tasks/'+id+'/project-link',{target:row.target}),link=node('a','管理原成员项目',actions);
        link.href=value.url;link.target='_blank';link.rel='noopener noreferrer';
      },true);
    }
    for(const [action,title]of [['takeover','接管浏览器'],['continue','核对并回交'],['decline','拒绝']]){
      const controlButton=button(actions,title,()=>control(id,row.target,action));
      if(action==='decline')controlButton.className='danger-ghost';
    }
    target.append(actions);
    node('p','请在原浏览器核对登录结果与验证码。',target).className='muted';
  }
  if(!value.targets.length)targetsEmpty('暂无登录待办');
  lock();
}
async function sendFill(intent){if(busy)return;busy=true;lock();try{const value=await api('/tasks/'+intent.taskId+'/fill',{target:intent.target,login:intent.login});showReceipt(value);if(value.state==='unknown'){setPending({...intent,knownState:'unknown'});notice('本次填充结果未知，保留原回执，请接管原浏览器核对。');}else{setPending(undefined);notice('原填充状态：'+value.state+'。请核对实际登录，再完成原问题的回交。');}}catch(error){notice('原请求保留，请先读取同一回执。'+error.message,true);}finally{busy=false;showPending();}}
async function control(taskId,target,action){if(busy)return;busy=true;lock();try{await api('/tasks/'+taskId+'/control',{target,action});const intent=pending();if(action!=='takeover'&&intent?.kind==='fill'&&intent.taskId===taskId&&JSON.stringify(intent.target)===JSON.stringify(target))setPending(undefined);notice(action==='takeover'?'已请求接管原浏览器；账号、验证码和验证结果在原浏览器处理。':action==='continue'?'已沿原问题回交；填充回执和旧历史继续保留。':'已拒绝原登录问题；保存的资料没有删除。');}finally{busy=false;showPending();if(selected)await readTargets().catch(error=>notice(error.message,true));}}
for(const tab of tabs)tab.addEventListener('click',()=>activateTab(tab));
el('login-tabs').addEventListener('keydown',event=>{
  let tab;
  switch(event.key){
    case 'ArrowLeft':
    case 'ArrowRight': tab=tabs.find(item=>item!==event.target);break;
    case 'Home': tab=tabs[0];break;
    case 'End': tab=tabs[tabs.length-1];break;
    default: return;
  }
  event.preventDefault();
  activateTab(tab);
  tab.focus();
});
for(const filter of filters)filter.addEventListener('click',()=>{
  for(const item of filters)item.setAttribute('aria-pressed',String(item===filter));
  el('login-source-filter').value=filter.dataset.filter;
  filterEntries();
});
el('login-source-filter').addEventListener('change',()=>{
  for(const item of filters)item.setAttribute('aria-pressed',String(item.dataset.filter===el('login-source-filter').value));
  filterEntries();
});
el('login-search').addEventListener('input',filterEntries);
el('new').addEventListener('click',()=>openEditor());el('linked-connect').addEventListener('click',openConnect);el('linked-items').addEventListener('click',()=>openLinkedEditor().catch(error=>notice(error.message,true)));el('linked-disconnect').addEventListener('click',()=>disconnectLinked().catch(error=>notice(error.message,true)));el('task').addEventListener('change',()=>readTargets().catch(error=>notice(error.message,true)));addEventListener('pagehide',forgetInput);
(async()=>{if(location.hash){const ticket=location.hash.slice(1);history.replaceState(null,'',location.pathname);const value=await api('/session',{ticket});token=value.token;sessionStorage.setItem(authStorageKey,token);}if(!token)throw new Error('请从本机工作台重新打开网页登录。');await refresh();})().catch(error=>notice(error.message,true));
`;
