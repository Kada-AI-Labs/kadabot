// UI adapted from Apache-2.0 references for Kada's Settings shell and install flows.
// rakazo@e64d732: apps/web/src/components/bot-templates/bot-templates-dialog.tsx and
// apps/web/src/components/settings/SettingsRows.tsx (detail headers, badges, cards and disclosures).
// OpenMausBot@3aec210: src/components/TemplateCard.tsx and src/components/SettingsPrimitives.tsx
// (component summary chips, disclosure rows and import/version preview structure).
// suparagent@f2ae9d0: frontend/components/chat/TemplatesGallery.tsx (search and filter toolbar).
import { kadaWebTheme } from '../web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from '../workspace-settings.js';
import { settingsProductRailMarkup } from '../workbench-product-shell.js';
import { brandIcons } from '../brand-icons.js';
import { assistantAppearanceUi,assistantAppearanceCss } from '../assistant-appearance-ui.js';
import { workspaceIcon, workspaceIcons } from '../workspace-shell.js';
import { masterDetailSurface, settingsEmptyCard, settingsPageHeader } from '../settings-components.js';

export function templateInstallDocument(owner: boolean, nonce: string) {
  const title = owner ? '模板与方法' : '共享模板';
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>模板安装 · Kada</title><style>${assistantAppearanceCss}</style>
<style>${kadaWebTheme}${workspaceSettingsStyle}
.workspace-settings .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar .template-crumb { color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; }
.settings-management .kada-titlebar .template-separator { color: color-mix(in srgb, var(--muted) 55%, transparent); }
.settings-management .kada-titlebar #project { max-width: min(240px, 45vw); }
.template-settings {     font-size: var(--settings-font-body);line-height:var(--line-body); }
.template-settings #detail button { padding: var(--settings-space-1) var(--settings-space-3); min-height: var(--settings-control-height); font-size: var(--settings-font-control);line-height:var(--line-control); }
.template-settings #notice:not(:empty) { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border-color: var(--brand-border); border-radius: var(--settings-radius-control); background: var(--brand-soft); color: var(--brand-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.template-settings #notice.error { border-color: color-mix(in srgb, var(--error) 22%, transparent); background: var(--error-bg); color: var(--error); }
.template-filters { display: flex; flex-wrap: wrap; gap: var(--settings-space-1); }
.workspace-settings .template-filters button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-2); border: 1px solid var(--line); border-radius:var(--settings-radius-control); background: var(--surface); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.workspace-settings .template-filters button:hover { background: var(--panel); color: var(--ink); }
.workspace-settings .template-filters button[aria-pressed=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); font-weight: 550; }
#catalog { min-width: 0; }
.template-group { padding: var(--settings-space-2) 0 var(--settings-space-1); }
.template-group:not([hidden]) ~ .template-group { border-top: 1px solid var(--line); }
.template-group h2 { display: flex; align-items: center; justify-content: space-between; gap: var(--settings-space-1); margin: 0; padding: 0 var(--settings-space-3) var(--settings-space-1); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 600; }
.workspace-settings #catalog .template-choice { width: 100%; align-items: flex-start; justify-content: flex-start; min-height: var(--settings-control-height); padding: var(--settings-space-2) var(--settings-space-3); gap: var(--settings-space-2); border: 0; border-inline-start: 2px solid transparent; border-radius: 0; background: transparent; text-align: start; }
.workspace-settings #catalog .template-choice:hover { background: var(--hover); }
.workspace-settings #catalog .template-choice[aria-current=true] { border-inline-start-color: var(--brand); background: var(--brand-soft); }
#catalog .template-choice:focus-visible, #detail .template-disclosure > summary:focus-visible { outline-offset: -2px; }
.template-choice .c1-dot { margin-top: var(--settings-space-1); }
.template-choice[aria-current=true] strong { color: var(--brand-ink); }
.template-choice .c1-row-copy :is(strong, small) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.template-choice .c1-row-copy strong { font-size: var(--settings-font-control);line-height:var(--line-control); }
.template-choice .c1-row-copy small { margin: 0; font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.template-version, .template-badge { display: inline-flex; align-items: center; max-width: 100%; min-height: 19px; padding: 0 var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-pill); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
.template-version { display: inline-block; background: var(--surface); overflow-wrap: anywhere; }
.template-choice .template-version { flex: none; max-width: 35%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.template-badge { background: var(--panel); }
.template-badge.warn, .template-recovery { border-color: color-mix(in srgb, var(--amber-ink) 28%, transparent); background: var(--amber-bg); color: var(--amber-ink); }
.template-badge.mint { border-color: color-mix(in srgb, var(--mint-ink) 22%, transparent); background: var(--mint-bg); color: var(--mint-ink); }
.template-badge.accent { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }
.template-badge.danger { border-color: color-mix(in srgb, var(--error) 22%, transparent); background: var(--error-bg); color: var(--error); }
#detail { display: flex; flex-direction: column; min-width: 0; padding: var(--settings-space-4) var(--settings-space-4) var(--settings-space-4); gap: var(--settings-space-3); overflow-wrap: anywhere; container-type: inline-size; }
#detail > .settings-empty { flex: 1; }
.settings-content .settings-split > .template-detail-pane { padding: 0; }
#detail :is(.lead-tile, .settings-empty-icon) svg { width: var(--settings-glyph-size); height: var(--settings-glyph-size); fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.detail-head { display: flex; align-items: flex-start; gap: var(--settings-space-3); flex-wrap: wrap; }
.lead-tile { display: grid; place-items: center;   flex: none; border: 1px solid var(--line);   color: var(--muted); }
.detail-title-wrap { flex: 1 1 140px; min-width: 0; }
.detail-title-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-2); }
.detail-title-row h2 { margin: 0; font-size: var(--settings-font-section);line-height:var(--line-section); font-weight: 650; }
#detail .detail-sub { margin: var(--settings-space-1) 0 0; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.detail-head > button { margin-inline-start: auto; }
#detail .danger-ghost { min-height: 27px; border-color: transparent; background: transparent; color: var(--error); }
#detail .danger-ghost:hover:not(:disabled) { background: var(--error-bg); }
.chip-row { display: flex; flex-wrap: wrap; gap: var(--settings-space-1); }
.chip { padding: var(--settings-space-1) var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-control); background: var(--inspector-bg); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
#detail :is(form, fieldset, label) { min-width: 0; }
#detail :is(form, .template-fields, .version-changes, .template-options) { display: grid; gap: var(--settings-space-2); }
#detail :is(.version-changes, .remote-preview, .component-notice, .template-fields):empty { display: none; }
#detail .template-fields { margin: 0; padding: 0; border: 0; background: transparent; }
#detail :is(.card-box, .template-disclosure) { border: 0; border-top: 1px solid var(--line); border-radius: 0; }
#detail .card-box { display: grid; gap: var(--settings-space-2); margin: 0; padding: var(--settings-space-3) 0; background: transparent; }
#detail .card-box > legend { max-width: 100%; padding: 0 var(--settings-space-1); background: transparent; font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 600; }
#detail :is(p, h3, h4) { margin: 0; }
#detail :is(h3, h4) { font-size: var(--settings-font-control);line-height:var(--line-control); }
#detail .muted { color: var(--muted); }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--settings-space-2); }
#detail .field { display: grid; align-content: start; gap: var(--settings-space-1); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; color: var(--muted); }
#detail .field :is(input,select,textarea) { width:100%;min-width:0;min-height:var(--settings-control-height);padding:var(--settings-space-1) var(--settings-space-2);color:var(--ink);font-size:var(--settings-font-control);line-height:var(--line-control); }
#detail .field select { padding-right: var(--settings-space-6); }
#detail .field textarea { min-height: 8rem; resize: vertical; }
#detail .check { justify-content: space-between; min-height: var(--settings-control-height); padding: var(--settings-space-2) 0; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; font-size: var(--settings-font-caption);line-height:var(--line-caption); cursor: pointer; }
#detail .check input[type=checkbox]:disabled { opacity: .45; cursor: not-allowed; }
#detail .check:has(input:disabled) { cursor: not-allowed; }
#detail .template-disclosure { padding: 0; background: transparent; }
#detail .template-disclosure > summary { display: flex; align-items: center; gap: var(--settings-space-2); min-height: var(--settings-control-height); margin: 0; padding: var(--settings-space-2) 0; border-radius: 0; background: transparent; font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 550; list-style: none; }
.template-disclosure > summary::-webkit-details-marker { display: none; }
.template-disclosure > summary::before { content: ''; flex: none; width: 6px; height: 6px; border: solid var(--muted); border-width: 0 1px 1px 0; transform: rotate(-45deg); }
#detail .template-disclosure[open] > summary { border-bottom: 1px solid var(--line); }
.template-disclosure[open] > summary::before { transform: rotate(45deg); }
#detail .template-disclosure > summary:hover { background: var(--panel); }
.template-disclosure-body { display: grid; gap: var(--settings-space-2); padding: var(--settings-space-2) 0 var(--settings-space-3); }
#detail pre { min-width:0;margin:0;padding:var(--settings-space-2);border:0;border-radius:var(--settings-radius-control);background:var(--panel);color:var(--ink);white-space:pre-wrap;overflow-wrap:anywhere;font:var(--font-caption)/var(--line-caption) var(--mono-font); }
#detail .template-recovery { display: grid; gap: var(--settings-space-2); padding: var(--settings-space-3); border: 0; border-radius: var(--settings-radius-control); }
#detail .action-foot { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: var(--settings-space-2); padding-top: var(--settings-space-2); border-top: 1px solid var(--line); }
#detail .foot-note { flex: 1 1 190px; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
#detail .action-foot button { max-width: 100%; white-space: normal; }
@container (max-width: 360px) {
  .form-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 760px) {
  #catalog { border-inline-end: 0; border-bottom: 1px solid var(--line); max-height: 260px; overflow: auto; }
}
@media (max-width: 680px) {
  .template-settings #detail button, #detail .template-disclosure > summary, .workspace-settings .template-filters button { min-height: var(--settings-control-height); }
  #detail .field :is(input, select, textarea), .template-toolbar .c1-search-bar input { font-size: var(--settings-font-section);line-height:var(--line-section); }
  #detail .field :is(input, select, textarea), .template-toolbar .c1-search-bar { min-height: 44px; }
}
</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management ${owner ? 'product-ui settings-shell' : ''}">${owner ? settingsProductRailMarkup({ panel: 'templates' }) : brandIcons + workspaceIcons}
<main class="kada-window settings-window">
  <header class="kada-titlebar">
    <a class="settings-back" href="${owner ? '/workbench?view=settings' : '/remote'}">← ${owner ? '返回设置' : '返回会话'}</a>
    <span class="template-separator" aria-hidden="true">/</span><span class="template-crumb">${title}</span>
    <p id="project" class="muted"></p>
  </header>
  <div class="settings-content template-settings">
    ${settingsPageHeader({ title, level: 'h1', subtitle: owner ? '管理模板、安装请求与版本。' : '浏览共享模板，选择要安装的内容。' })}
    <div hidden><span data-template-kpi></span><span data-template-kpi></span><span data-template-kpi></span></div>
    <p id="notice" role="status" aria-live="polite"></p>
    ${masterDetailSurface({ id: 'template-master-detail', empty: true, listLabel: '模板目录', splitClassName: 'template-layout', detailClassName: 'template-detail-pane', list: `
      <div class="template-toolbar settings-list-tools">
        <label class="c1-search-bar">${workspaceIcon('search')}<input id="template-search" type="search" placeholder="搜索模板、请求${owner ? '或电脑' : ''}…" aria-label="搜索模板与安装请求${owner ? '及其他电脑' : ''}"></label>
        <div class="template-filters" role="group" aria-label="筛选模板状态"><button type="button" data-filter="" aria-pressed="true">全部</button></div>
        <select id="template-filter" aria-label="筛选模板状态" hidden><option value="">全部状态</option></select>
      </div>
        <nav id="catalog" aria-label="模板与安装请求"><div id="template-empty" class="settings-empty settings-empty-card" role="status" hidden></div></nav>`, detail: `<section id="detail" aria-label="模板详情">${settingsEmptyCard({ icon: workspaceIcon('snapshot'), title: '选择模板或安装请求', description: '查看内容与安装状态。' })}</section>`, emptyState: settingsEmptyCard({ icon: workspaceIcon('snapshot'), title: owner ? '还没有模板' : '还没有共享模板', description: owner ? '收到的安装请求与已安装模板会显示在这里。' : '共享的模板会显示在这里。' }) })}
  </div>
</main>
<template id="template-icon-request">${workspaceIcon('new')}</template>
<template id="template-icon-package">${workspaceIcon('snapshot')}</template>
<template id="template-icon-computer"><svg class="workspace-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/></svg></template>
<script nonce="${nonce}">${settingsSidebarScript}const OWNER=${owner};${assistantAppearanceUi}\n${templateInstallScript}</script></body></html>`;
}

const templateInstallScript = String.raw`
'use strict';
const byId=id=>document.getElementById(id), labels={agents:'助手',skills:'Skills',playbooks:'作业说明',rooms:'团队',routines:'定时任务',connections:'连接槽',presets:'Preset'};
const sessionKey='kada-template-installs', prefix=OWNER?'/template-installs':'/remote/api';
let token=sessionStorage.getItem(OWNER?sessionKey:'kada-device-token')||'', state, identity, openVersion=0, busy=false, currentItem='';
function el(tag,text,parent){const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(parent)parent.append(item);return item;}
function notice(text,error=false){byId('notice').textContent=text;byId('notice').classList.toggle('error',error);}
function button(parent,text,run){const item=el('button',text,parent);item.type='button';item.addEventListener('click',()=>Promise.resolve().then(run).catch(error=>notice(error.message,true)));return item;}
function catalogButton(parent,{key,name,version,meta,state,label,run}){
  const item=button(parent,undefined,run);item.dataset.key=key;item.dataset.status=label;
  item.className='c1-row template-choice';
  item.setAttribute('aria-current',String(key===currentItem));
  const dot=el('span',undefined,item);dot.className='c1-dot';dot.dataset.state=state;
  dot.setAttribute('aria-hidden','true');
  const copy=el('span',undefined,item);copy.className='c1-row-copy';
  el('strong',name,copy).title=name;
  const description=meta?label+' · '+meta:label;
  el('small',description,copy).title=description;
  if(version){const badge=el('span',version,item);badge.className='template-version';badge.title=version;}
}
function selectCatalog(key){currentItem=key;for(const item of byId('catalog').querySelectorAll('[data-key]'))item.setAttribute('aria-current',String(item.dataset.key===key));}
function filterCatalog(){
  const query=byId('template-search').value.trim().toLocaleLowerCase(),filter=byId('template-filter').value;
  for(const pill of document.querySelectorAll('.template-filters [data-filter]')){
    pill.setAttribute('aria-pressed',String(pill.dataset.filter===filter));
  }
  let count=0;
  for(const group of byId('catalog').querySelectorAll('.template-group')){
    let visible=false;
    for(const item of group.querySelectorAll('[data-key]')){
      item.hidden=(filter&&item.dataset.status!==filter)||!item.textContent.toLocaleLowerCase().includes(query);
      if(!item.hidden){count++;visible=true;}
    }
    group.hidden=!visible;
  }
  const empty=byId('template-empty');
  empty.hidden=count>0;
  empty.replaceChildren(...settingsEmptyState(query||filter?'没有匹配的模板':'暂无模板或安装请求','模板和安装请求会显示在这里。').children);
}
function field(parent,label,tag){
  const wrap=el('label',label,parent);
  wrap.className='field';
  return el(tag,undefined,wrap);
}
function input(parent,label,value,type='text'){
  const item=field(parent,label,type==='textarea'?'textarea':'input');
  if(type!=='textarea')item.type=type;
  item.value=value??'';
  return item;
}
function check(parent,label,checked=false){
  const wrap=el('label',undefined,parent);
  wrap.className='check';
  el('span',label,wrap);
  const item=el('input',undefined,wrap);
  item.type='checkbox';
  item.checked=checked;
  return item;
}
function group(parent,title){
  const box=el('fieldset',undefined,parent);
  box.className='card-box';
  el('legend',title,box);
  return box;
}
function disclosure(parent,title,open=false){
  const details=el('details',undefined,parent);
  details.className='template-disclosure';
  details.open=open;
  el('summary',title,details);
  return block(details,'template-disclosure-body');
}
function block(parent,className){
  const item=el('div',undefined,parent);
  item.className=className;
  return item;
}
function detailHeader(parent,{icon='package',title,label,tone='',release,subtitle}){
  const header=block(parent,'detail-head');
  header.append(brandIcon(title + ' ' + (subtitle || '')));
  const copy=block(header,'detail-title-wrap'),heading=block(copy,'detail-title-row');
  el('h2',title,heading);
  if(label)el('span',label,heading).className='template-badge settings-badge '+tone;
  if(release)el('span',release,heading).className='template-version';
  if(subtitle)el('p',subtitle,copy).className='detail-sub';
  return header;
}
function actionBar(parent,note){
  const actions=block(parent,'action-foot');
  if(note)el('p',note,actions).className='foot-note';
  return actions;
}
function draft(key){const saved=sessionStorage.getItem(key);return saved?JSON.parse(saved):null;}
function status(row){return ({pending:'待确认安装',approved:'待完成安装',installed:'已安装',declined:'已拒绝',cancelled:'已取消'})[row.status]||row.status;}
async function api(path,body){
  const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(35000)});
  const value=await response.json();if(!response.ok){const error=new Error(value.error||'操作未完成');error.status=response.status;throw error;}return value;
}
function showResult(row,parent){
  const applicant=row.peer??identity;
  const tone=({pending:'warn',approved:'accent',installed:'mint',declined:'danger'})[row.status];
  const subtitle=(applicant?'申请人 '+applicant.accountId+' / '+applicant.deviceId+' · ':'')+'请求 '+row.id;
  const header=detailHeader(parent,{icon:'request',title:row.name,label:status(row),tone:row.error?'danger':tone,release:row.release,subtitle});
  const selected=Object.entries(row.selection).filter(([,keys])=>keys.length);
  if(selected.length){
    const chips=block(parent,'chip-row');
    for(const [kind,keys] of selected)el('span',labels[kind]+' '+keys.length,chips).className='chip';
  }
  if(row.error)el('p',row.error,parent).className='error';
  if(row.result){
    const result=group(parent,'安装结果');
    for(const assistant of row.result.assistants)el('p','已创建助手：'+assistant.name,result);
    el('p','团队 '+row.result.rooms.length+' · 任务 '+row.result.routines.length+' · Skills '+row.result.skills.length+' · 连接槽 '+row.result.connections.length,result);
    el('p','任务保留暂停，连接首次登记禁用。新实例的使用权限由宿主在原共享入口设置。',result).className='muted';
  }
  return header;
}
async function refresh(){
  if(busy)return;
  if(OWNER){state=await api('/state');byId('project').title=state.workspace;byId('project').textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;}
  else{identity=await api('/session');if(!identity.templateInstalls)throw new Error('此宿主尚未提供模板安装请求。');const [templates,requests]=await Promise.all([api('/shared-templates'),api('/template-install-requests')]);state={templates,requests};byId('project').textContent=identity.accountId+' / '+identity.deviceId;}
  const requests=state.requests??[];
  const counts=OWNER
    ? [requests.filter(row=>row.status==='pending'||row.status==='approved').length,
      (state.installed??[]).filter(row=>row.status==='complete').length,(state.remoteSources??[]).length]
    : [(state.templates??[]).length,requests.length,requests.filter(row=>row.status==='installed').length];
  document.querySelectorAll('[data-template-kpi]').forEach((item,index)=>{item.textContent=String(counts[index]);});
  renderCatalog();
}
function renderCatalog(){
  const nav=byId('catalog'),empty=byId('template-empty'),filter=byId('template-filter'),selectedFilter=filter.value;
  nav.replaceChildren();
  const addGroup=title=>{
    const group=el('section',undefined,nav);
    group.className='template-group';
    el('h2',title,group);
    return group;
  };
  if(!OWNER){
    const shared=addGroup('共享模板');
    for(const row of state.templates??[])catalogButton(shared,{key:'template:'+row.slug,name:row.name,version:row.release,state:'ready',label:'已共享',run:()=>openTemplate(row.slug)});
  }
  const requests=addGroup(OWNER?'安装请求':'我的安装请求');
  for(const row of state.requests??[]){
    const tone=row.error||row.status==='declined'?'error':row.status==='installed'?'ready':row.status==='cancelled'?'':'warn';
    catalogButton(requests,{key:'request:'+row.id,name:row.name,version:row.release,meta:row.peer?.deviceId,state:tone,label:status(row),run:()=>openRequest(row.id)});
  }
  if(OWNER){
    const installed=addGroup('已安装模板');
    for(const row of state.installed??[]){
      if(row.status!=='complete')continue;
      const source=state.catalog.find(entry=>entry.slug===row.slug&&entry.digest===row.digest);
      catalogButton(installed,{key:'version:'+row.requestId,name:source?.name||row.slug,version:source?.release,state:'ready',label:'已安装',run:()=>openVersions(row.requestId)});
    }
    const remote=addGroup('其他电脑');
    for(const source of state.remoteSources??[])catalogButton(remote,{key:'remote:'+source.computerId,name:source.name,meta:source.origin,state:'',label:'远程来源',run:()=>openRemoteCatalog(source.computerId)});
    const pending=draft(remoteImportKey());
    if(pending)catalogButton(remote,{key:'import',name:'原模板导入待确认',state:'warn',label:'待确认',run:()=>showRemoteImport(pending)});
  }
  for(const group of nav.children){
    el('span',String(group.childElementCount-1),group.firstElementChild).className='template-badge settings-badge';
  }
  nav.append(empty);
  const statuses=new Set(Array.from(nav.querySelectorAll('[data-status]'),row=>row.dataset.status));
  byId('template-master-detail').dataset.empty=String(!nav.querySelector('[data-key]')&&!currentItem);
  filter.replaceChildren(new Option('全部状态',''),...Array.from(statuses,label=>new Option(label,label)));
  filter.value=statuses.has(selectedFilter)?selectedFilter:'';
  const pills=document.querySelector('.template-filters');
  pills.replaceChildren(...Array.from(filter.options,option=>{
    const pill=el('button',option.value?option.text:'全部');
    pill.type='button';
    pill.dataset.filter=option.value;
    return pill;
  }));
  filterCatalog();
}
byId('template-search').addEventListener('input',filterCatalog);
byId('template-filter').addEventListener('change',filterCatalog);
document.querySelector('.template-filters').addEventListener('click',event=>{
  const pill=event.target.closest('button[data-filter]');
  if(!pill)return;
  const filter=byId('template-filter');
  filter.value=pill.dataset.filter;
  filter.dispatchEvent(new Event('change',{bubbles:true}));
});
function remoteImportKey(){return 'kada-template-import:'+state.workspace;}
function remoteImportMatches(row,pending){return row&&row.requestId===pending.requestId&&row.computerId===pending.computerId&&row.sourceSlug===pending.slug&&row.targetSlug===pending.targetSlug&&row.digest===pending.digest;}
function showRemoteImport(pending){
  if(!OWNER)return;selectCatalog('import');const panel=byId('detail');panel.replaceChildren();
  detailHeader(panel,{icon:'computer',title:'原模板导入',label:'待确认',tone:'warn',subtitle:'请求 '+pending.requestId});
  const recovery=block(panel,'template-recovery');
  el('h3',pending.slug+' → '+pending.targetSlug,recovery);
  el('p','来源摘要 '+pending.digest,recovery);
  const actions=actionBar(panel,'此请求只导入本机模板目录，不安装助手、启用工具或运行任务。');
  async function performImport(readOnly){if(busy)return;busy=true;for(const control of actions.querySelectorAll('button'))control.disabled=true;
    try{const row=await api('/remote-imports'+(readOnly?'/'+encodeURIComponent(pending.requestId):''),readOnly?undefined:pending);
      if(row===null){notice('尚未找到原导入记录；保留同一请求供明确续办。');return;}
      if(!remoteImportMatches(row,pending))throw new Error('原导入回执目标不匹配，继续保留请求。');
      if(row.state!=='complete'){notice('原包已准备，尚未确认写入本机目录；可续办同一请求。');return;}
      const key=remoteImportKey();if(draft(key)?.requestId===pending.requestId)sessionStorage.removeItem(key);const intent=draft(key+':intent');if(intent?.requestId===pending.requestId)sessionStorage.removeItem(key+':intent');
      panel.replaceChildren();detailHeader(panel,{icon:'computer',title:'模板已导入本机目录',label:'已导入',tone:'mint',subtitle:row.targetSlug+' · '+row.digest});el('p','安装和版本采用仍需走原本机计划及逐次权限确认。',panel);notice('已确认原目录导入记录；没有自动安装。');
    }catch(error){notice(error.message,true);}finally{busy=false;for(const control of actions.querySelectorAll('button'))control.disabled=false;await refresh().catch(error=>notice(error.message,true));}
  }
  button(actions,'读取原回执',()=>performImport(true));button(actions,'按原字段续办',()=>performImport(false));button(actions,'仅结束本机等待',()=>{if(busy)return;const key=remoteImportKey();if(draft(key)?.requestId===pending.requestId){sessionStorage.setItem(key+':last',JSON.stringify(pending));sessionStorage.removeItem(key);}panel.replaceChildren();el('p','本机等待已结束，宿主原包与回执保留；未撤销已发生的目录导入。',panel);refresh().catch(error=>notice(error.message,true));});
  return ()=>performImport(false);
}
async function openRemoteCatalog(computerId){
  if(!OWNER||busy)return;const version=++openVersion;busy=true;let catalog;
  try{catalog=await api('/remote-catalogs/'+computerId);}finally{busy=false;}
  if(version!==openVersion)return;selectCatalog('remote:'+computerId);const panel=byId('detail');panel.replaceChildren();
  detailHeader(panel,{icon:'computer',title:catalog.name+' 的共享模板',label:'远程目录',subtitle:catalog.origin+' · 导入为本机目录条目，安装另外确认。'});
  const pending=draft(remoteImportKey());
  if(pending){
    const recovery=block(panel,'template-recovery');
    el('h3','原模板导入待确认',recovery);
    const actions=actionBar(recovery,'先处理原导入结果后再创建新导入请求。');
    button(actions,'处理原待确认导入',()=>showRemoteImport(pending));
  }
  for(const source of catalog.templates){
    const box=group(panel,source.name+' · '+source.release);
    if(source.summary||source.tagline)el('p',source.summary||source.tagline,box);
    el('p','许可证 '+source.license+' · 摘要 '+source.digest,box).className='muted';
    if(!source.canRequestInstall){el('p','当前仅有目录查看权限，不能取得原包。',box);continue;}
    const localSlug=input(box,'本机目录标识',source.slug),replace=check(box,'明确替换同名本机条目（将核对其当前摘要）'),previewArea=block(box,'remote-preview');let accepted;
    const actions=actionBar(box);
    const previewButton=button(actions,'预览此原包和本机目标',async()=>{if(busy||draft(remoteImportKey()))return;busy=true;previewButton.disabled=true;accepted=undefined;apply.disabled=true;
      try{const targetSlug=localSlug.value.trim(),prior=(state.catalog??[]).find(row=>row.slug===targetSlug);if(prior&&prior.digest!==source.digest&&!replace.checked)throw new Error('同名本机条目已存在，请换标识或明确选择替换。');
        const fields={computerId:catalog.computerId,bindingHash:catalog.bindingHash,selectionHash:catalog.selectionHash,slug:source.slug,digest:source.digest,targetSlug,...(prior&&replace.checked?{expectedDigest:prior.digest}:{})},review=await api('/remote-imports/preview',fields);if(version!==openVersion)return;
        accepted=fields;previewArea.replaceChildren();el('pre',JSON.stringify({source:review.source,name:review.template.name,release:review.template.release,license:review.template.license,counts:review.template.counts,digest:review.digest,targetSlug:review.targetSlug,replacing:review.local},null,2),previewArea);apply.disabled=false;
      }finally{busy=false;previewButton.disabled=false;}
    });
    const apply=button(actions,'确认导入这份原模板',()=>{if(busy||!accepted||draft(remoteImportKey()))return;const key=remoteImportKey(),fingerprint=JSON.stringify(accepted),intent=draft(key+':intent'),requestId=intent?.fingerprint===fingerprint?intent.requestId:crypto.randomUUID(),body={...accepted,requestId};sessionStorage.setItem(key+':intent',JSON.stringify({fingerprint,requestId}));sessionStorage.setItem(key,JSON.stringify(body));return showRemoteImport(body)();});apply.className='primary';apply.disabled=true;previewButton.disabled=!!pending;
    const invalidate=()=>{accepted=undefined;apply.disabled=true;previewArea.replaceChildren();};localSlug.addEventListener('input',invalidate);replace.addEventListener('change',invalidate);
  }
  if(!catalog.templates.length)el('p','当前原配对没有可见模板。',panel);
}
async function openTemplate(slug){
  if(busy)return;const version=++openVersion,source=await api('/shared-templates/'+encodeURIComponent(slug));if(version!==openVersion)return;
  selectCatalog('template:'+slug);const panel=byId('detail');panel.replaceChildren();
  detailHeader(panel,{title:source.name,label:'已共享',tone:'accent',release:source.release,subtitle:source.summary});
  if(!source.canRequestInstall){el('p','此模板仅授予目录查看权限；申请安装还需当前模板文件权限。',panel);return;}
  const pkg=source.document.package,form=el('form',undefined,panel),fields=el('fieldset',undefined,form),choices={};
  fields.className='template-fields';
  const key='kada-template-request:'+identity.pairingId+':'+slug+':'+source.digest,saved=draft(key);
  for(const [kind,title]of Object.entries(labels)){
    const rows=kind==='skills'?pkg.skills?.entries??[]:pkg[kind]??[];if(!rows.length)continue;
    const box=group(fields,title);choices[kind]=rows.map(row=>{const key=kind==='skills'?row.name:row.key;return{key,input:check(box,row.name||row.label||key,saved?.selection[kind]?.includes(key))};});
  }
  const actions=actionBar(form,'团队、任务和 Preset 的来源依赖会一起列入请求，由宿主确认项目、工具与预算。');
  const submit=el('button',saved?'重试原请求':'申请安装',actions);submit.type='submit';submit.className='primary';
  if(saved)fields.disabled=true;
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;
    const selection=Object.fromEntries(Object.keys(labels).map(kind=>[kind,(choices[kind]??[]).filter(row=>row.input.checked).map(row=>row.key)]));
    if(!Object.values(selection).some(rows=>rows.length)){notice('请选择至少一项模板内容。',true);return;}
    const pending=draft(key)??{requestId:crypto.randomUUID(),digest:source.digest,selection};sessionStorage.setItem(key,JSON.stringify(pending));fields.disabled=true;submit.disabled=true;busy=true;
    try{const row=await api('/shared-templates/'+encodeURIComponent(slug)+'/install-requests',pending);sessionStorage.removeItem(key);panel.replaceChildren();showResult(row,panel);notice('安装请求已提交，等待本机宿主批准。');}
    catch(error){notice(error.message,true);if(error.status&&error.status<500){sessionStorage.removeItem(key);fields.disabled=false;submit.textContent='申请安装';}else submit.textContent='重试原请求';}
    finally{busy=false;submit.disabled=false;await refresh().catch(error=>notice(error.message,true));}
  });
}
function skillChoice(parent,nameInput,sourceName,newOnly=false){
  const allow=newOnly?null:check(parent,'允许更新同名已有 Skill 的当前版本');
  return()=>{const name=nameInput?nameInput.value.trim():sourceName,current=state.skills.find(row=>row.name===name);
    if(current&&newOnly)throw new Error('新增依赖不能覆盖已有本机 Skill：'+name);
    if(current?.currentVersion&&!allow.checked)throw new Error('请明确选择是否更新已有 Skill：'+name);
    return{name,...(current?.currentVersion?{expectedVersion:current.currentVersion}:{})};};
}
function componentFields(selection,pkg,fields,newOnly=false,team){
  const readers=[];
  const plan={agents:[],skills:[],playbooks:[],rooms:[],routines:[],connections:[],presets:[]};
  if(newOnly)el('p','本次仅安装所列来源内容；定时任务保持暂停，连接首次登记禁用。',fields).className='muted';
  for(const kind of ['agents','presets'])for(const key of selection[kind]){
    const source=pkg[kind].find(item=>item.key===key),profile=kind==='presets'?source.bot:source,box=group(fields,labels[kind]+'：'+source.name);
    const grid=block(box,'form-grid');
    const name=input(grid,'新助手名称',profile.name||source.name),tools=input(grid,'允许工具（逗号分隔）','read');
    let adoptAppearance;if(profile.appearance){appearancePreview(box,profile.appearance,profile.name||source.name);adoptAppearance=check(box,'将此来源外观一并安装到新助手');}
    let seedChoice,seedScope;
    if(source.seed&&Object.keys(source.seed.memory).length){
      const notes=disclosure(box,'来源种子记忆（'+Object.keys(source.seed.memory).length+' 个文件）');
      for(const [path,text]of Object.entries(source.seed.memory)){el('h4',path,notes);el('pre',text,notes);}
      seedScope=field(box,'记忆范围','select');for(const [value,label]of [['shared','共享项目记忆'],['isolated','此助手私有记忆']]){const option=el('option',label,seedScope);option.value=value;}
      seedChoice=check(box,'导入上述笔记到新助手私有记忆，并允许只读记忆检索');seedChoice.addEventListener('change',()=>{if(seedChoice.checked){seedScope.value='isolated';const selected=tools.value.split(',').map(value=>value.trim()).filter(Boolean);if(!selected.includes('user_memory_search')){selected.push('user_memory_search');tools.value=selected.join(', ');}}});
      el('p','导入内容作为待核实的来源资料。当前仅直接本机助手会话使用原私有记忆；不写入共享项目记忆，不启用自动记忆。',box);
    }
    const details=disclosure(box,'调整本次人设与简介');
    const description=input(details,'简介',profile.description??source.description??''),instructions=input(details,'人设说明',kind==='presets'?profile.soul:source.soul,'textarea');
    name.required=true;name.maxLength=80;description.maxLength=1000;instructions.required=true;
    readers.push(()=>{if(!instructions.value.trim())throw new Error('请填写助手人设：'+name.value);
      const body={key,name:name.value.trim(),tools:tools.value.split(',').map(value=>value.trim()).filter(Boolean),skills:source.skills??[],playbooks:source.playbooks??[]};
      if(adoptAppearance?.checked)body.appearance='source';
      if(seedScope?.value==='isolated')body.memoryScope='isolated';
      if(seedChoice?.checked){if(seedScope.value!=='isolated'||!body.tools.includes('user_memory_search'))throw new Error('导入种子记忆需保留私有范围和 user_memory_search 工具。');body.seedMemory=true;}
      if(description.value!==(profile.description??source.description??''))body.description=description.value;
      if(instructions.value!==(profile.soul??''))body.instructions=instructions.value;
      plan[kind].push(body);});
  }
  for(const name of selection.skills){const box=group(fields,'Skill：'+name),read=skillChoice(box,null,name,newOnly);readers.push(()=>plan.skills.push(read()));}
  for(const key of selection.playbooks){const source=pkg.playbooks.find(row=>row.key===key),box=group(fields,'作业说明：'+source.name);
    const name=input(box,'安装为 Skill 名称',(newOnly?'playbook-':'')+key.replace(/_+/g,'-').replace(/-+/g,'-').replace(/-$/,'')),read=skillChoice(box,name,undefined,newOnly);name.required=true;
    readers.push(()=>plan.playbooks.push({key,...read()}));}
  for(const key of selection.rooms){const source=pkg.rooms.find(row=>row.key===key),box=group(fields,'来源团队：'+source.name),title=input(box,'团队名称',source.name);title.required=true;readers.push(()=>plan.rooms.push({key,title:title.value.trim()}));}
  for(const key of selection.connections){const source=pkg.connections.find(row=>row.key===key),box=group(fields,'禁用连接槽：'+source.label);
    el('p',source.mcp.transport+' · '+source.mcp.url,box);
    const grid=block(box,'form-grid'),id=input(grid,'本机连接名称',key.replaceAll('_','-'));
    const refs=source.mcp.valueNames.map(name=>({name,input:input(grid,name+' 对应的环境变量名','')}));
    id.required=true;refs.forEach(row=>row.input.required=true);readers.push(()=>plan.connections.push({key,id:id.value.trim(),headers:Object.fromEntries(refs.map(row=>[row.name,row.input.value.trim()]))}));}
  for(const key of selection.routines){const source=pkg.routines.find(row=>row.key===key),box=group(fields,'暂停任务：'+source.name);
    el('p','安排：'+JSON.stringify(source.schedule)+'；安装到此电脑并保持暂停。',box);
    const grid=block(box,'form-grid');
    const zone=input(grid,'IANA 时区',source.schedule.timeZone||Intl.DateTimeFormat().resolvedOptions().timeZone),cost=input(grid,'每次预算（美元）','0.5','number'),minutes=input(grid,'每次时长（分钟）',source.durationMinutes,'number');
    cost.min='0.001';cost.step='0.001';cost.required=true;minutes.min='1';minutes.step='1';minutes.required=true;
    readers.push(()=>plan.routines.push({key,runOn:'local',timeZone:zone.value.trim(),overlapPolicy:'skip',budget:{maxEstimatedCostUsd:Number(cost.value),maxDurationMs:Number(minutes.value)*60000}}));}
  if(team){const box=group(fields,'新增主团队'),title=input(box,'团队名称',team.title);title.required=true;el('p','来源成员：'+team.members.join(', '),box);readers.push(()=>{plan.team={title:title.value.trim(),members:[...team.members]};});}
  return()=>{for(const kind of Object.keys(plan))plan[kind]=[];readers.forEach(read=>read());return structuredClone(plan);};
}
function buildOwnerForm(view,parent){
  const form=el('form',undefined,parent),fields=el('fieldset',undefined,form);
  fields.className='template-fields';
  const read=componentFields(view.request.selection,view.source.document.package,fields);
  const actions=actionBar(form,'本次仅安装所列来源内容；定时任务保持暂停，连接首次登记禁用。');
  const approve=el('button','批准一次并安装到当前项目',actions);
  approve.type='submit';
  approve.className='primary';
  form.addEventListener('submit',async event=>{event.preventDefault();if(busy)return;
    try{await decide(view,{revision:view.request.revision,requestId:crypto.randomUUID(),action:'approve',plan:read()},fields,approve);}
    catch(error){notice(error.message,true);}});
}
async function decide(view,body,fields,control){
  if(busy)return;
  const key='kada-template-decision:'+state.workspace+':'+view.request.id,prior=draft(key);
  if(prior){const {requestId:oldId,...originalIntent}=prior,{requestId:newId,...nextIntent}=body;if(JSON.stringify(originalIntent)!==JSON.stringify(nextIntent))throw new Error('原决定结果尚未确认，请先重试原决定。');}
  const original=prior??body;
  sessionStorage.setItem(key,JSON.stringify(original));if(fields)fields.disabled=true;control.disabled=true;busy=true;notice('正在处理原安装请求…');
  try{const result=await api('/requests/'+view.request.id+'/decision',original);sessionStorage.removeItem(key);byId('detail').replaceChildren();showResult(result,byId('detail'));notice(result.status==='installed'?'安装已记录，任务和连接保留原授权状态。':'决定已保存。');}
  catch(error){notice(error.message,true);try{const current=await api('/requests/'+view.request.id);
      if(current.request.decision||current.request.status!=='pending'){sessionStorage.removeItem(key);busy=false;await openRequest(view.request.id);}
      else if(error.status&&error.status<500){sessionStorage.removeItem(key);if(fields)fields.disabled=false;}
    }catch(readError){notice('结果尚未确认，请按原请求重试。'+readError.message,true);}
    control.textContent='重试原决定';}
  finally{busy=false;control.disabled=false;await refresh().catch(error=>notice(error.message,true));}
}
async function openRequest(id){
  if(busy)return;const version=++openVersion,view=await api(OWNER?'/requests/'+id:'/template-install-requests/'+id);if(version!==openVersion)return;
  selectCatalog('request:'+id);const row=OWNER?view.request:view,panel=byId('detail');panel.replaceChildren();const header=showResult(row,panel);
  if(!OWNER){if(row.status==='pending'){let pending;button(actionBar(panel),'取消此待批准请求',async()=>{if(busy)return;pending??={revision:row.revision,requestId:crypto.randomUUID()};busy=true;
      try{const result=await api('/template-install-requests/'+id+'/cancel',pending);panel.replaceChildren();showResult(result,panel);notice('请求已取消。');}finally{busy=false;await refresh();}});}return;}
  const key='kada-template-decision:'+state.workspace+':'+id,pending=draft(key);
  if(row.status==='approved'){
    el('p','沿已批准的项目、工具与预算继续；已经创建或后来修改的配置保留。',panel);
    if(!view.sourceChanged){const {workspace,requestId,digest,...plan}=row.approvedPlan;
      const control=button(actionBar(panel),'继续原安装',()=>decide(view,{revision:row.decision.revision,requestId:row.decision.requestId,action:'approve',plan},null,control));control.className='primary';}
    else el('p','来源版本已变化或撤回；原请求保留，当前不能继续安装。',panel);return;
  }
  if(row.status!=='pending')return;
  if(pending){
    const recovery=block(panel,'template-recovery');
    const actions=actionBar(recovery,'上一笔决定结果尚未确认，先按原内容重试。');
    const control=button(actions,'重试原决定',()=>decide(view,pending,null,control));return;
  }
  const decline=button(header,'拒绝请求',()=>decide(view,{revision:row.revision,requestId:crypto.randomUUID(),action:'decline'},null,decline));
  decline.className='danger-ghost';
  if(view.sourceChanged){el('p','原模板版本已变化或撤回，请拒绝旧请求并重新申请。',panel);return;}
  buildOwnerForm(view,panel);
}
function versionKey(installation){return 'kada-template-version:'+state.workspace+':'+installation;}
async function applyVersion(installation,body){
  if(busy)return;const key=versionKey(installation),saved=draft(key);
  if(saved&&JSON.stringify(saved)!==JSON.stringify(body))throw new Error('请先处理原版本操作的未知结果。');
  sessionStorage.setItem(key,JSON.stringify(body));busy=true;notice('正在按原版本计划写入…');
  try{const result=await api('/versions/'+encodeURIComponent(installation)+'/apply',body);sessionStorage.removeItem(key);notice('版本操作已记录：'+result.status);}
  catch(error){notice(error.message,true);try{const history=await api('/versions/'+encodeURIComponent(installation)),known=history.operations.find(row=>row.requestId===body.requestId);
      if(known&&known.status!=='pending'||!known&&error.status&&error.status<500)sessionStorage.removeItem(key);
    }catch(readError){notice('原操作结果尚未确认，保留原计划。'+readError.message,true);}}
  finally{busy=false;await openVersions(installation).catch(error=>notice(error.message,true));}
}
function renderVersionChanges(preview,parent,force,onChange){
  const writes=disclosure(parent,'本次写入（'+preview.changes.length+'）',true);
  if(!preview.changes.length)el('p','没有需要改写的原生字段。',writes);
  for(const step of preview.changes){const box=disclosure(writes,step.item+' · '+({components:'新增组件',connection:'连接配置',role:'助手字段',skill:'Skill 版本',room:'团队',workflow:'流程版本引用',routine:'日程'})[step.kind]);
    if(step.kind==='components'){
      el('p','以下组件最后创建，引用本次已提交的助手、团队和依赖版本；日程保持暂停，连接保持禁用。',box);
      for(const role of step.preview.profiles){el('h4','新助手：'+role.name,box);if(role.appearance)appearancePreview(box,role.appearance,role.name);el('p','工具：'+role.tools.join(', ')+' · Skills：'+(role.skills??[]).map(pin=>pin.name).join(', '),box);el('pre',role.instructions,box);}
      for(const role of step.preview.profiles)if(role.seed){el('h4',role.name+' · 私有种子记忆',box);for(const file of role.seed.files){el('p',file.path+' · '+file.bytes+' 字节',box);el('pre','来源摘要：'+file.sha256,box);}}
      for(const role of step.preview.reusedAgents){el('p','复用助手：'+role.name+' · '+role.id+' · 修订 '+role.revision,box);el('p','原工具：'+role.tools.join(', ')+' · 模型：'+(role.model?role.model.provider+'/'+role.model.modelId:'项目默认'),box);}
      for(const room of step.preview.rooms)el('p','新团队：'+room.title+' · 来源成员：'+room.members.join(', '),box);
      for(const rule of step.preview.routines){el('h4','新暂停任务：'+rule.name,box);el('pre',JSON.stringify({objective:rule.objective,schedule:rule.schedule,budget:rule.budget,agent:rule.agent,room:rule.room},null,2),box);}
      for(const connection of step.preview.connections){el('h4','新禁用连接：'+connection.definition.id,box);el('pre',JSON.stringify(connection.definition,null,2),box);}
    }
    else if(step.kind==='connection'){el('p','原连接 '+step.id+' · 修订 '+step.before.revision,box);el('pre','原配置：\n'+JSON.stringify(step.before.definition,null,2)+'\n目标配置：\n'+JSON.stringify(step.definition,null,2),box);el('p','保持停用，工具须在原 MCP 管理页重新审阅；现有逐动作审批要求保留。此处仅映射环境变量名称，不读取凭据值。',box);}
    else if(step.kind==='skill')el('pre',(step.added?'新增依赖：'+step.name:'原版本 '+step.beforeVersion)+'\n目标版本 '+step.version+'\n'+(step.added?'按所列助手绑定导入；原同名 Skill 不覆盖':'禁用状态保留'),box);
    else if(step.kind==='role'){for(const [field,value]of Object.entries(step.patch)){el('h4',field==='appearance'?'外观':field,box);if(field==='appearance'){el('p','原外观',box);appearancePreview(box,step.before.appearance,step.before.name);el('p','目标外观',box);appearancePreview(box,value,step.patch.name||step.before.name);el('pre',appearanceDescription(value),box);}else el('pre','原值：\n'+(typeof step.before[field]==='string'?step.before[field]:JSON.stringify(step.before[field]))+'\n目标值：\n'+(typeof value==='string'?value:JSON.stringify(value)),box);}}
    else if(step.kind==='room'){if(step.title!==undefined)el('p',step.before.title+' → '+step.title,box);if(step.members)el('pre','成员修订：'+JSON.stringify(step.members.map(({roleItem,...member})=>member),null,2),box);el('p','原成员名单及工具、模型、浏览器和应用访问范围保留；已有权限只能收窄。',box);}
    else if(step.kind==='workflow'){el('p',step.before.title+' · 原流程版本 '+step.before.revision+' · 原团队版本 '+step.before.roomRevision,box);el('p','保留 '+step.before.stepCount+' 个节点的流程正文，仅同步团队版本引用。',box);el('p','依赖团队：'+step.roomItem,box);el('pre','正文摘要：'+step.before.contentHash,box);}
    else{if(step.linkOnly)el('p','此任务只同步流程与团队引用，不纳入模板管理。',box);if(step.workflowItem)el('p','采用本次迁移后的流程版本；原输入与执行预算保留。',box);el('p',step.beforeStatus==='paused'?'此任务保持暂停。':'此任务保持已安排状态，按原预算执行。',box);el('pre',JSON.stringify(step.patch,null,2),box);if(step.targetAccess){el('p','目标助手：'+step.targetAccess.name+' · '+(step.targetAccess.model?step.targetAccess.model.provider+'/'+step.targetAccess.model.modelId:'项目默认模型'),box);el('p','当前工具：'+step.targetAccess.tools.join(', '),box);if(step.targetAccess.browserProfile)el('p','浏览器配置：'+step.targetAccess.browserProfile,box);}}
  }
  const kept=disclosure(parent,'保留与未采用（'+preview.kept.length+'）',true);
  if(!preview.kept.length)el('p','没有额外保留项。',kept);
  const offered=new Set();for(const row of preview.kept){el('p',row.item+' · '+row.reason,kept);
    if(/^(?:(?:agent|preset):[a-z0-9_-]+:(?:name|description|instructions|skills|appearance)|room:[a-z0-9_-]+:title|team:title|routine:[a-z0-9_-]+:(?:objective|schedule)|connection:[a-z][a-z0-9_-]{0,27}:definition)$/.test(row.item)&&!offered.has(row.item)){
      offered.add(row.item);const control=check(kept,'明确采用来源值：'+row.item+'（仍受原生限制）',force.has(row.item));control.addEventListener('change',()=>{if(control.checked)force.add(row.item);else force.delete(row.item);onChange();});}
  }
}
async function openVersions(installation){
  if(!OWNER||busy)return;const version=++openVersion,history=await api('/versions/'+encodeURIComponent(installation));if(version!==openVersion)return;
  selectCatalog('version:'+installation);const panel=byId('detail');panel.replaceChildren();
  detailHeader(panel,{title:history.source.slug,label:'已安装',tone:'mint',release:history.source.release,subtitle:'原安装：'+installation});
  const key=versionKey(installation),saved=draft(key),known=saved?history.operations.find(row=>row.requestId===saved.requestId):null;
  if(known&&known.status!=='pending')sessionStorage.removeItem(key);
  const log=disclosure(panel,'版次历史（'+history.operations.length+'）');
  if(!history.operations.length)el('p','暂无版本操作记录。',log);
  for(const operation of [...history.operations].reverse()){
    el('p',operation.direction+' · '+operation.status+' · '+operation.source.release+' · 已写入 '+operation.changed.length+' 项',log);if(operation.error)el('p',operation.error,log).className='error';
    if(operation.unknown.length)el('p','未知结果保留：'+operation.unknown.join(', '),log);
  }
  if(history.pending){const operation=await api('/versions/'+encodeURIComponent(installation)+'/operations/'+history.pending);if(version!==openVersion)return;
    const recovery=block(panel,'template-recovery');
    el('h3','继续原操作',recovery);el('p','原计划、修订和请求 ID 保留，重试不会另起操作。',recovery);if(operation.error)el('p',operation.error,recovery).className='error';
    const actions=actionBar(recovery);
    button(actions,'继续原版本操作',()=>applyVersion(installation,operation.input)).className='primary';
    button(actions,'停止继续，保留已写入部分',async()=>{if(busy)return;busy=true;try{await api('/versions/'+encodeURIComponent(installation)+'/cancel',{operationId:history.pending,revision:history.revision});sessionStorage.removeItem(key);notice('待续操作已停止，已写入和未知结果保留。');}finally{busy=false;await openVersions(installation);}});return;
  }
  if(saved&&!known){
    const recovery=block(panel,'template-recovery');
    const actions=actionBar(recovery,'上一次请求结果未知，先按原计划重试。');
    button(actions,'重试原版本计划',()=>applyVersion(installation,saved));return;
  }
  const form=el('form',undefined,panel),fields=group(form,'版本升级与回滚计划');
  const grid=block(fields,'form-grid'),direction=field(grid,'操作','select');
  for(const [value,label]of [['upgrade','采用模板来源版本'],['rollback','回滚当前版次操作']]){const option=el('option',label,direction);option.value=value;}
  const candidates=(state.catalog??[]).filter(row=>row.id===history.source.packageId),source=field(grid,'同一模板包的来源版本','select');
  for(const row of candidates){const option=el('option',row.name+' · '+row.release+' · '+row.slug,source);option.value=row.slug;}
  const zone=input(grid,'来源未标注时区的任务统一使用（留空沿用原任务）','');zone.placeholder=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const refresh=check(fields,'同步此前已失配的已安装目标：任务采用当前助手设置，团队保留原访问范围');
  const migrateWorkflows=check(fields,'同步所改团队的已保存流程与任务版本引用（保留流程正文；运行中或排队的团队需先结束工作）');
  const dependencyChoices=disclosure(fields,'选择新增 Skill / playbook 依赖'),dependencies=dependencyChoices.parentElement;
  const connectionChoices=disclosure(fields,'选择已安装连接的来源配置'),connections=connectionChoices.parentElement;
  const componentBody=disclosure(fields,'补充新助手、团队、任务和连接'),components=componentBody.parentElement;
  const componentChoices=block(componentBody,'template-options'),componentNotice=el('p','',componentBody),componentInputs=el('fieldset',undefined,componentBody);
  componentNotice.className='component-notice';
  componentInputs.className='template-fields';
  let selectedDependencies=[],selectedConnections=[],componentChecks=[],readComponents,componentSequence=0,teamChoice,teamMembers=[];
  const changes=el('section',undefined,form);changes.className='version-changes';
  const actions=actionBar(form,'预览会列出本次写入与保留项。');
  const previewButton=el('button','预览具体变更',actions);previewButton.type='submit';
  const apply=el('button','采用此计划',actions);apply.type='button';apply.className='primary';apply.disabled=true;
  const force=new Set();let accepted=null,sequence=0;
  function invalidate(){accepted=null;apply.disabled=true;sequence++;}
  function renderDependencyChoices(){
    dependencyChoices.replaceChildren();selectedDependencies=[];dependencies.hidden=direction.value==='rollback';if(dependencies.hidden)return;
    const selected=candidates.find(row=>row.slug===source.value),managed=history.managedDependencies??[];
    el('p','只增加明确选中的依赖。预览会列出实际助手绑定；同名本机内容、被移除或禁用的原依赖保留。',dependencyChoices);
    for(const skill of selected?.skills??[]){if(managed.some(row=>row.kind==='skill'&&row.key===skill.name))continue;
      const choice=check(dependencyChoices,'新增 Skill：'+skill.name);choice.addEventListener('change',invalidate);selectedDependencies.push({choice,value:()=>({kind:'skill',key:skill.name})});}
    for(const playbook of selected?.playbooks??[]){if(managed.some(row=>row.kind==='playbook'&&row.key===playbook.key))continue;
      const box=el('div',undefined,dependencyChoices),choice=check(box,'新增 playbook：'+playbook.name),name=input(box,'本机 Skill 名称','playbook-'+playbook.key.replaceAll('_','-'));name.maxLength=64;name.pattern='[a-z0-9]+(?:-[a-z0-9]+)*';name.disabled=true;
      choice.addEventListener('change',()=>{name.disabled=!choice.checked;name.required=choice.checked;invalidate();});name.addEventListener('input',invalidate);selectedDependencies.push({choice,value:()=>({kind:'playbook',key:playbook.key,name:name.value.trim()})});}
    if(!selectedDependencies.length)el('p','此来源没有尚未纳入的 Skill / playbook。',dependencyChoices);
  }
  function renderConnectionChoices(){
    connectionChoices.replaceChildren();selectedConnections=[];connections.hidden=direction.value==='rollback';if(connections.hidden)return;
    const selected=candidates.find(row=>row.slug===source.value),managed=history.connections??[];
    el('p','只迁移原安装的已停用连接。启用中的连接需先在原 MCP 管理页停用，再重新打开此页面。',connectionChoices);
    for(const connection of selected?.connections??[]){const original=managed.find(row=>row.key===connection.key);if(!original)continue;
      const box=el('div',undefined,connectionChoices),choice=check(box,connection.label+' · '+original.id+(original.enabled?'（已启用）':original.current?'（已停用）':'（原配置已被替换或移除）'));
      choice.disabled=original.enabled!==false||!original.current;el('p',connection.transport+' · '+connection.url,box);const headers=[];
      for(const header of connection.valueNames){const ref=Object.entries(original.current?.headers??{}).find(([name])=>name.toLowerCase()===header.toLowerCase())?.[1]??'',field=input(box,header+' 对应的环境变量名',ref);field.pattern='[A-Za-z_][A-Za-z0-9_]*';field.disabled=true;field.addEventListener('input',invalidate);headers.push([header,field]);}
      choice.addEventListener('change',()=>{for(const [,field]of headers){field.disabled=!choice.checked;field.required=choice.checked;}invalidate();});selectedConnections.push({choice,value:()=>({key:connection.key,headers:Object.fromEntries(headers.map(([name,field])=>[name,field.value.trim()]))})});}
    if(!selectedConnections.length)el('p','此来源没有原安装已登记的连接。',connectionChoices);
  }
  function renderComponentChoices(){
    componentSequence++;componentChoices.replaceChildren();componentInputs.replaceChildren();componentInputs.disabled=true;componentNotice.textContent='';componentChecks=[];teamMembers=[];teamChoice=undefined;readComponents=undefined;components.hidden=direction.value==='rollback';if(components.hidden)return;
    const selected=candidates.find(row=>row.slug===source.value);
    el('p','选择新增内容后配置一次完整依赖；已有组件复用原身份、修订和权限。所有写入仍须在下方预览后采用。',componentChoices);
    for(const kind of ['agents','presets','rooms','routines','connections'])for(const item of selected?.[kind]??[]){if((history.components?.[kind]??[]).includes(item.key))continue;
      const choice=check(componentChoices,labels[kind]+'：'+(item.name??item.label));choice.addEventListener('change',()=>{componentSequence++;readComponents=undefined;componentInputs.disabled=true;componentNotice.textContent='选择已变化，请重新配置所选组件的依赖。';invalidate();});componentChecks.push({kind,key:item.key,choice});}
    if(selected?.team&&!history.hasTemplateTeam){const box=group(componentChoices,'来源主团队'),members=el('div',undefined,box);teamChoice=check(box,'新增主团队：'+selected.team.name);
      const changed=()=>{componentSequence++;readComponents=undefined;componentInputs.disabled=true;componentNotice.textContent='团队选择已变化，请重新配置完整依赖。';invalidate();};
      for(const agent of selected.agents){const choice=check(members,'团队成员：'+agent.name);choice.disabled=true;choice.addEventListener('change',changed);teamMembers.push({key:agent.key,choice});}
      teamChoice.addEventListener('change',()=>{for(const member of teamMembers)member.choice.disabled=!teamChoice.checked;changed();});}
    button(componentChoices,'配置所选组件与依赖',async()=>{
      if(busy)return;const selected=candidates.find(row=>row.slug===source.value),selection=Object.fromEntries(Object.keys(labels).map(kind=>[kind,componentChecks.filter(row=>row.kind===kind&&row.choice.checked).map(row=>row.key)]));
      if(!Object.values(selection).some(rows=>rows.length)&&!teamChoice?.checked)throw new Error('先选择至少一个新增组件。');const team=teamChoice?.checked?{members:teamMembers.filter(row=>row.choice.checked).map(row=>row.key)}:undefined;
      if(team&&(team.members.length<2||team.members.length>8))throw new Error('为主团队明确选择 2–8 位来源成员。');const requestVersion=++componentSequence;componentNotice.textContent='正在读取来源依赖…';
      try{const options=await api('/versions/'+encodeURIComponent(installation)+'/additions',{slug:selected.slug,digest:selected.digest,selection,...(team?{team}:{})});if(version!==openVersion||requestVersion!==componentSequence)return;
        componentInputs.replaceChildren();readComponents=componentFields(options.selection,options.source.document.package,componentInputs,true,options.team);componentInputs.disabled=false;componentNotice.textContent='复用原组件：'+Object.entries(options.reused).filter(([,keys])=>keys.length).map(([kind,keys])=>labels[kind]+' '+keys.join(', ')).join('；');invalidate();
      }catch(error){if(version===openVersion&&requestVersion===componentSequence)componentNotice.textContent='依赖读取未完成，原输入保留，可重试。';throw error;}
    });
    if(!componentChecks.length&&!teamChoice)el('p','此来源没有尚未安装的助手、团队、任务或连接。',componentChoices);
  }
  componentInputs.addEventListener('input',invalidate);componentInputs.addEventListener('change',invalidate);
  for(const control of [direction,source,refresh,migrateWorkflows,zone])control.addEventListener('change',()=>{invalidate();source.disabled=direction.value==='rollback';zone.disabled=direction.value==='rollback';if(control===direction||control===source){renderDependencyChoices();renderConnectionChoices();renderComponentChoices();}});
  renderDependencyChoices();renderConnectionChoices();renderComponentChoices();
  form.addEventListener('submit',async event=>{event.preventDefault();if(busy)return;const requestVersion=++sequence;
    const target={direction:direction.value,force:[...force],...(refresh.checked?{refreshTargets:true}:{}),...(migrateWorkflows.checked?{migrateWorkflows:true}:{})};
    if(target.direction==='upgrade'){const selected=candidates.find(row=>row.slug===source.value);if(!selected){notice('先在原模板库保存同一包的来源版本。',true);return;}target.slug=selected.slug;target.digest=selected.digest;
      const added=selectedDependencies.filter(row=>row.choice.checked).map(row=>row.value());if(added.length)target.dependencies=added;
      const migrated=selectedConnections.filter(row=>row.choice.checked).map(row=>row.value());if(migrated.length)target.connections=migrated;
      if(componentChecks.some(row=>row.choice.checked)||teamChoice?.checked){if(!readComponents){notice('请先配置所选组件与完整依赖。',true);return;}try{target.additions=readComponents();}catch(error){notice(error.message,true);return;}}
      if(zone.value.trim())target.timeZones=Object.fromEntries((selected.routines??[]).filter(row=>['daily','interval'].includes(row.schedule.type)).map(row=>[row.key,zone.value.trim()]));}
    previewButton.disabled=true;apply.disabled=true;try{const preview=await api('/versions/'+encodeURIComponent(installation)+'/preview',target);if(version!==openVersion||requestVersion!==sequence)return;
      accepted=preview;changes.replaceChildren();renderVersionChanges(preview,changes,force,invalidate);apply.disabled=false;notice('已列出具体写入和保留项，尚未应用。');
    }catch(error){notice(error.message,true);}finally{previewButton.disabled=false;}});
  apply.addEventListener('click',async()=>{if(!accepted||busy)return;const preview=accepted;fields.disabled=true;apply.disabled=true;
    previewButton.disabled=true;
    try{await applyVersion(installation,{...preview.target,requestId:crypto.randomUUID(),revision:preview.revision,previewDigest:preview.previewDigest});}
    catch(error){notice(error.message,true);fields.disabled=false;apply.disabled=false;previewButton.disabled=false;}});
}

(async()=>{
  if(OWNER&&location.hash){const response=await fetch(prefix+'/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ticket:location.hash.slice(1)})}),value=await response.json();if(!response.ok)throw new Error(value.error);token=value.token;sessionStorage.setItem(sessionKey,token);history.replaceState(null,'',location.pathname);}
  if(!token)throw new Error(OWNER?'请从当前项目工作台打开模板安装。':'请先返回会话连接此设备。');await refresh();
})().catch(error=>notice(error.message,true));
`;
