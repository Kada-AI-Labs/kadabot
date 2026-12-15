import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { resourcePermissions } from './organizations.js';
import { masterDetailSurface, settingsEmptyCard, settingsPageHeader } from './settings-components.js';

const organizationEmptyIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-15a3 3 0 0 1 0 6m4 9v-2a6 6 0 0 0-4-5"/></svg>';

// Adapted from Rakazo OrganizationMembersSettings/OrganizationSettingsPanel; sources retained in ORGANIZATION-SOURCES.json.
// rakazo@e64d732 (Apache-2.0): apps/web/src/components/spaces/OrganizationMembersSettings.tsx,
// apps/web/src/pages/settings/OrganizationSettingsPanel.tsx and apps/web/src/components/settings/SettingsRows.tsx
// (PersonRow member list, inline invite card and organization header).
// OpenMausBot@3aec210 (Apache-2.0): src/components/OrganizationSettings.tsx and
// src/components/SettingsPrimitives.tsx (grouped hairline cards and confirmation disclosures).
// suparagent@f2ae9d0 (Apache-2.0): frontend/components/chat/TeamPanel.tsx (underline tabs).
export function organizationDocument(owner: boolean, nonce: string) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>组织与权限 · Kada</title>
<style>${kadaWebTheme}${workspaceSettingsStyle}
.workspace-settings .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar .org-crumb { color: var(--muted); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 500; }
.org-separator { color: color-mix(in srgb, var(--muted) 55%, transparent); }
.settings-management .kada-titlebar #identity { max-width: min(240px, 45vw); }
.org-page {     font-size: var(--settings-font-body);line-height:var(--line-body); }
.org-actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-2); }
.org-page button { min-height: var(--settings-control-height); padding: var(--settings-space-1) var(--settings-space-3); font-size: var(--settings-font-control);line-height:var(--line-control); }
.org-page #notice:empty { display: none; }
.org-page #notice { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border: 1px solid var(--brand-border); border-radius: var(--settings-radius-control); background: var(--brand-soft); color: var(--brand-ink); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.org-page #notice.error { border-color: color-mix(in srgb, var(--error) 22%, transparent); background: var(--error-bg); color: var(--error); }
.org-page #pending { display: grid; gap: var(--settings-space-2); padding: var(--settings-space-3) var(--settings-space-3); border: 1px solid color-mix(in srgb, var(--amber-ink) 28%, transparent); border-radius: var(--settings-radius-control); background: var(--amber-bg); color: var(--amber-ink); }
.settings-management .org-page #invitations { display: grid; gap: var(--settings-space-2); margin: 0; }
.org-page :is(#pending, #invitations) h2 { margin: 0; font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 650; }
.settings-management .org-page #directory { gap: 0; padding: 0; overflow: auto; background: transparent; }
.settings-management .org-page #directory h2 { margin: 0; padding: var(--settings-space-2) var(--settings-space-3); border-bottom: 1px solid var(--line); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.settings-management .org-page #directory button { display: flex; align-items: flex-start; gap: var(--settings-space-2); width: 100%; min-height: var(--settings-control-height); padding: var(--settings-space-3); border: 0; border-bottom: 1px solid var(--line); border-inline-start: 2px solid transparent; border-radius: 0; background: transparent; box-shadow: none; text-align: start; }
.settings-management .org-page #directory button[aria-current=true] { border-inline-start-color: var(--brand); background: var(--brand-soft); }
.org-page #directory button[aria-current=true] strong { color: var(--brand-ink); }
.org-page #directory .c1-dot { margin-top: var(--settings-space-1); }
.org-page #directory .c1-row-copy :is(strong, small) { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.org-page #directory .c1-row-copy strong { font-size: var(--settings-font-control);line-height:var(--line-control); }
.org-page #directory .c1-row-copy small { margin: 0; font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.settings-management .org-page #detail { display: flex; flex-direction: column; min-width: 0; padding: 0; overflow: visible; }
.settings-content .settings-split > .org-detail-pane { padding: 0; }
.org-page #detail > .settings-empty { flex: 1; }
.org-page #detail > form { margin: var(--settings-space-3) var(--settings-space-4) var(--settings-space-4); }
.org-detail-head { display: flex; align-items: center; gap: var(--settings-space-3); padding: var(--settings-space-3) var(--settings-space-4) var(--settings-space-3); border-bottom: 1px solid var(--line); }
.org-detail-title { min-width: 0; flex: 1; }
.org-title-line { display: flex; align-items: center; gap: var(--settings-space-1); flex-wrap: wrap; }
.org-title-line h2 { margin: 0; font-size: var(--settings-font-section);line-height:var(--line-section); font-weight: 650; }
.org-page .org-detail-head p { margin: var(--settings-space-1) 0 0; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.org-initial { display: inline-grid; place-items: center; flex: none; width: 30px; height: 30px; border: 1px solid var(--line); border-radius: 50%; background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 650; }
.org-detail-head .org-initial { width: 34px; height: 34px; border-radius: var(--settings-radius-control); font-size: var(--settings-font-control);line-height:var(--line-control); }
.org-badge { display: inline-flex; align-items: center; flex: none; min-height: 19px; padding: 0 var(--settings-space-2); border: 1px solid var(--line); border-radius: var(--settings-radius-pill); background: var(--panel); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 550; }
.org-page :is(.org-initial, .org-badge).accent { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }
.org-badge.mint { border-color: color-mix(in srgb, var(--mint-ink) 20%, transparent); background: var(--mint-bg); color: var(--mint-ink); }
.org-badge.danger { border-color: color-mix(in srgb, var(--error) 20%, transparent); background: var(--error-bg); color: var(--error); }
.org-tabs { display: flex; gap: var(--settings-space-1); padding: var(--settings-space-1) var(--settings-space-3) 0; overflow-x: auto; border-bottom: 1px solid var(--line); background: transparent; }
.org-tabs button { display: inline-flex; align-items: center; gap: var(--settings-space-1); flex: none; min-height: var(--settings-control-height); padding: 0 var(--settings-space-2); border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent; color: var(--muted); white-space: nowrap; }
.org-tabs button:hover, .org-tabs button[aria-selected=true] { color: var(--ink); }
.org-tabs button[aria-selected=true] { border-bottom-color: var(--brand); font-weight: 600; }
.org-page :is(.org-tabs button, #directory button, summary):focus-visible { outline-offset: -2px; }
.org-tab-body { display: grid; align-content: start; gap: var(--settings-space-3); padding: var(--settings-space-3) var(--settings-space-4) var(--settings-space-4); }
.org-page :is(form, fieldset, label) { min-width: 0; }
.org-page :is(h3, p) { margin: 0; }
.org-page h3 { font-size: var(--settings-font-control);line-height:var(--line-control); }
.org-page :is(p, strong, button, summary, .c1-row-copy) { overflow-wrap: anywhere; }
.org-page .muted { color: var(--muted); }

.org-page :is(.card, form, .org-disclosure) { border: 0; border-top: 1px solid var(--line); border-radius: 0; background: transparent; }
.org-page :is(.card, form) { padding: var(--settings-space-3) 0; }
.org-page .card { display: grid; gap: var(--settings-space-1); }
.org-form { margin: 0; padding: 0; border: 0; }
.org-form > legend { max-width: 100%; padding: 0 0 var(--settings-space-2); font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 650; overflow-wrap: anywhere; }
.org-fields { display: grid; gap: var(--settings-space-2); }
.org-fields > p { font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.org-form > .org-actions { justify-content: flex-end; margin-top: var(--settings-space-2); }
.org-invite-line { display: flex; align-items: center; gap: var(--settings-space-2); }
.org-invite-line > label { flex: 1; }
.org-page label.c1-row { border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; font-size: var(--settings-font-control);line-height:var(--line-control); }
.org-page label.c1-row > :is(input:not([type=checkbox]),select) { width:min(60%,24rem);min-height:var(--settings-control-height);padding:var(--settings-space-1) var(--settings-space-2);font-size:var(--settings-font-control);line-height:var(--line-control); }
.org-page label:has(.switch input:enabled) { cursor: pointer; }
.org-page .switch { display: inline-flex; align-items: center; position: relative; flex: none; width: 32px; height: 18px; }
.org-page .switch input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.org-switch-track { width: 100%; height: 100%; border: 1px solid var(--control-line); border-radius: var(--settings-radius-pill); background: var(--panel); pointer-events: none; }
.org-switch-track::after { content: ''; display: block; width: 12px; height: 12px; margin: var(--settings-space-1); border-radius: 50%; background: var(--muted); }
.org-page .switch input:checked + .org-switch-track { border-color: var(--brand); background: var(--brand); }
.org-page .switch input:checked + .org-switch-track::after { margin-inline-start: 16px; background: var(--switch-thumb); }
.org-page .switch input:focus-visible + .org-switch-track { outline: 2px solid var(--focus); outline-offset: 2px; }
.org-page .switch input:disabled + .org-switch-track { opacity: .45; }
.org-page .access-fields { margin: 0; padding: var(--settings-space-2) 0; border: 0; border-top: 1px solid var(--line); border-radius: 0; background: transparent; box-shadow: none; }
.org-page .access-fields > legend { max-width: 100%; padding: 0 var(--settings-space-1); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.org-page .access-fields > label + label { margin-top: var(--settings-space-1); }

.org-page :is(.org-disclosure, .org-members > details) { margin: 0; padding: 0; }
.org-page .org-disclosure > summary { display: flex; align-items: center; gap: var(--settings-space-2); min-height: var(--settings-control-height); padding: var(--settings-space-2) 0; border-radius: 0; font-size: var(--settings-font-control);line-height:var(--line-control); font-weight: 550; }
.org-page :is(.org-disclosure, .org-members) summary { list-style: none; }
.org-page :is(.org-disclosure, .org-members) summary::-webkit-details-marker { display: none; }
.org-disclosure > summary::before { content: ''; flex: none; width: 6px; height: 6px; border: solid var(--muted); border-width: 0 1px 1px 0; transform: rotate(-45deg); }
.org-disclosure[open] > summary::before { transform: rotate(45deg); }
.org-page :is(.org-disclosure, .org-members) summary:hover { background: var(--hover); }
.org-page .org-disclosure[open] > summary { margin-bottom: var(--settings-space-2); border-bottom: 1px solid var(--line); }
.org-page .org-disclosure > :not(summary) { margin: 0 0 var(--settings-space-2); }
.org-page .org-disclosure > label.c1-row { border-bottom: 1px solid var(--line); }
.org-page .org-members { border: 0; border-radius: 0; background: transparent; }
.org-page .org-members > details { border: 0; border-radius: 0; }
.org-page .org-members > :not(:last-child) { border-bottom: 1px solid var(--line); }
.org-page .org-members .member-actions { display: grid; gap: var(--settings-space-2); padding: 0 var(--settings-space-3) var(--settings-space-2); }
.org-page .org-manage { padding: var(--settings-space-1) var(--settings-space-2); border: 1px solid var(--control-line); border-radius: var(--settings-radius-control); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
@media (max-width: 760px) {
  .settings-management .org-page #directory { border-inline-end: 0; border-bottom: 1px solid var(--line); }
}
@media (max-width: 680px) {
  .org-page .org-tabs button, .org-page .org-disclosure > summary { min-height: var(--settings-control-height); }
  .org-page label.c1-row > :is(input:not([type=checkbox]),select) { font-size:var(--font-section);line-height:var(--line-section); }
  .org-page .switch::before { content: ''; position: absolute; inset: -13px -6px; }
  .org-page .switch input { inset: -13px -6px; width: 44px; height: 44px; }
}
@media (max-width: 520px) {
  .org-invite-line { align-items: stretch; flex-direction: column; }
  .org-invite-line .org-actions { justify-content: flex-end; }
  .org-page label.c1-row:has(> :is(select, input:not([type=checkbox]))) { align-items: stretch; flex-direction: column; gap: var(--settings-space-1); }
  .org-page label.c1-row > :is(input:not([type=checkbox]), select) { width: 100%; font-size: var(--settings-font-section);line-height:var(--line-section); }
}
</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management ${owner ? 'product-ui settings-shell' : ''}">${owner ? settingsProductRailMarkup({ panel: 'organizations' }) : ''}
<main class="kada-window settings-window">
  <header class="kada-titlebar">
    <a class="settings-back" href="${owner ? '/workbench?view=settings' : '/remote'}">← ${owner ? '返回设置' : '返回会话'}</a>
    <span class="org-separator" aria-hidden="true">/</span><span class="org-crumb">组织与权限</span>
    <p id="identity"></p>
  </header>
  <div class="settings-content org-page">
    ${settingsPageHeader({ title: '组织与权限', level: 'h1', subtitle: '管理成员、项目与共享权限。', actions: owner ? '<button id="create" class="primary" type="button" disabled>创建组织</button>' : undefined })}
    <div hidden><span id="organization-count"></span><span id="kpi-organizations"></span><span id="kpi-active"></span><span id="kpi-seats-or-invites"></span></div>
    <p id="notice" role="status" aria-live="polite"></p>
    <section id="pending" aria-label="原操作结果" hidden></section>
    <section id="invitations" aria-label="我的组织邀请" hidden></section>
    ${masterDetailSurface({ id: 'organization-master-detail', empty: true, listLabel: '组织目录', splitClassName: 'layout', detailClassName: 'org-detail-pane', list: '<nav id="directory" aria-label="组织目录"><h2>组织目录</h2></nav>', detail: `<section id="detail">${settingsEmptyCard({ icon: organizationEmptyIcon, title: '选择组织', description: '查看成员、部门和共享权限。' })}</section>`, emptyState: settingsEmptyCard({ icon: organizationEmptyIcon, title: '还没有组织', description: owner ? '创建组织，与成员共享项目和资源。' : '接受邀请后，即可在这里查看组织。', actions: owner ? '<button id="organization-empty-create" type="button" data-mutation disabled>创建组织</button>' : undefined }) })}
  </div>
</main>
<script nonce="${nonce}">${settingsSidebarScript}const OWNER=${owner},PERMISSIONS=${JSON.stringify(resourcePermissions)};${organizationScript}</script></body></html>`;
}

const organizationScript = String.raw`
'use strict';
const byId=id=>document.getElementById(id), prefix=OWNER?'/organization-manager':'/remote/api';
const scopes={'shared-threads':'会话','shared-rooms':'团队','shared-work-items':'工作项','shared-templates':'模板','shared-pages':'页面与小应用'};
const flags={files:'文件与源码',controls:'任务控制',edits:'编辑数据',queue:'排队工作',assistantInput:'向具名助手发送新指令',approvals:'参与逐次动作审批'};
const roles={owner:'所有者',admin:'管理员',member:'成员',guest:'访客'};
let token=sessionStorage.getItem(OWNER?'kada-organizations':'kada-device-token')||'',state,identity,storageKey,currentId=null,sequence=0,busy=false;
let activeTab=0,editing=false;
function syncSurface(){byId('organization-master-detail').dataset.empty=String(!state?.organizations.length&&!editing);}
function el(tag,text,parent){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(parent)parent.append(node);return node;}
function notice(message,error=false){byId('notice').textContent=message;byId('notice').classList.toggle('error',error);}
function button(parent,title,run){const control=el('button',title,parent);control.type='button';control.addEventListener('click',()=>Promise.resolve().then(run).catch(error=>notice(error.message,true)));return control;}
function selectOrganization(id){for(const node of byId('directory').querySelectorAll('button'))node.setAttribute('aria-current',String(node.dataset.id===id));}
function fieldLabel(parent,title){
  const wrap=el('label',undefined,parent);wrap.className='c1-row';
  el('span',title,wrap).className='c1-row-copy';
  return wrap;
}
function input(parent,title,value=''){const control=el('input',undefined,fieldLabel(parent,title));control.value=value;return control;}
function check(parent,title,checked=false){
  const wrap=el('span',undefined,fieldLabel(parent,title));wrap.className='switch';
  const control=el('input',undefined,wrap);control.type='checkbox';control.checked=checked;
  const track=el('span',undefined,wrap);track.className='org-switch-track';track.setAttribute('aria-hidden','true');
  return control;
}
function select(parent,title,rows,value){const control=el('select',undefined,fieldLabel(parent,title));for(const row of rows){const option=el('option',row.label,control);option.value=row.id;}if(value!==undefined)control.value=value;return control;}
function archiveDot(archived){
  const dot=el('span');dot.className='c1-dot';dot.dataset.state=archived?'idle':'ready';
  dot.title=archived?'已归档':'启用中';dot.setAttribute('role','img');dot.setAttribute('aria-label',dot.title);
  return dot;
}
function renderDirectory(){
  syncSurface();
  const nav=byId('directory');nav.replaceChildren();el('h2','组织目录',nav);
  for(const row of state.organizations){
    const control=button(nav,undefined,()=>openOrganization(row.id));
    control.dataset.id=row.id;control.title=row.name;control.append(archiveDot(row.archived));
    const copy=el('span',undefined,control);copy.className='c1-row-copy';
    el('strong',row.name,copy);
    el('small',row.memberCount+' 人'+(row.role?' · '+roles[row.role]:''),copy);
  }
  selectOrganization(currentId);
  const count=state.organizations.length;
  byId('organization-count').textContent=' · '+count+' 个组织';
  byId('kpi-organizations').textContent=count;
  byId('kpi-active').textContent=state.organizations.filter(row=>!row.archived).length;
  byId('kpi-seats-or-invites').textContent=OWNER
    ?state.organizations.reduce((sum,row)=>sum+(row.memberCount||0),0)
    :(state.invitations??[]).length;
  if(!state.organizations.length)nav.append(settingsEmptyState('暂无组织', '新建或调整筛选后会显示在这里。'));
}
function badge(parent,title,kind){const node=el('span',title,parent);node.className='org-badge settings-badge'+(kind?' '+kind:'');}
function initial(parent,name,accent){
  const node=el('span',Array.from(name)[0]?.toUpperCase(),parent);
  node.className=accent?'org-initial accent':'org-initial';node.setAttribute('aria-hidden','true');
}
function details(parent,title){
  const box=el('details',undefined,parent);box.className='org-disclosure';el('summary',title,box);return box;
}
function disclosureRow(parent,title,subtitle,badgeText,kind){
  const box=details(parent),summary=box.firstElementChild;
  const copy=el('span',undefined,summary);copy.className='c1-row-copy';
  el('strong',title,copy);if(subtitle)el('small',subtitle,copy);
  if(badgeText)badge(summary,badgeText,kind);
  return box;
}
function pending(){const value=storageKey&&sessionStorage.getItem(storageKey);return value?JSON.parse(value):null;}
function lock(){const disabled=busy||!!pending();for(const fields of document.querySelectorAll('[data-mutation]'))fields.disabled=disabled;if(OWNER)byId('create').disabled=disabled||!state;}
function form(parent,title,submitTitle,run){
  const node=el('form',undefined,parent),fields=el('fieldset',undefined,node);fields.dataset.mutation='';fields.className='org-form';
  el('legend',title,fields);
  const content=el('div',undefined,fields);content.className='org-fields';
  const footer=el('div',undefined,fields);footer.className='org-actions';
  const submit=el('button',submitTitle,footer);submit.type='submit';submit.className='primary';
  node.addEventListener('submit',event=>{event.preventDefault();if(busy||pending())return;Promise.resolve().then(run).catch(error=>notice(error.message,true));});
  return {content,footer};
}
function fieldBefore(form,build){return build(form.content);}
function departmentName(org,id){if(!id)return '未分配部门';const names=[];let current=org.departments.find(row=>row.id===id);while(current){names.unshift(current.name);current=current.parentId?org.departments.find(row=>row.id===current.parentId):null;}return names.join(' / ');}
function departmentChoices(org){return [{id:'',label:'未分配部门'},...org.departments.map(row=>({id:row.id,label:departmentName(org,row.id)}))];}
function memberChoices(org){return org.members.filter(row=>row.role!=='guest').map(row=>({id:row.accountId,label:row.accountId+' · '+roles[row.role]}));}
function resourceKey(row){return row.scope+':'+row.id;}
function accessText(access){return access?(access.role==='participant'?'可参与':'可查看')+Object.keys(flags).filter(key=>access[key]).map(key=>' · '+flags[key]).join(''):'没有组织访问权限';}
function accessFields(parent,scope,current,maximum){
  const box=el('fieldset',undefined,parent);box.className='access-fields c1-surface';el('legend',maximum?'本规则授予权限':'本机允许委派的权限上限',box);
  const canParticipate=scope!=='shared-templates'&&(!maximum||maximum.role==='participant');
  const role=select(box,'访问角色',[{id:'viewer',label:'查看者'},...(canParticipate?[{id:'participant',label:'参与者'}]:[])],canParticipate&&current?.role==='participant'?'participant':'viewer'),items={};
  for(const flag of PERMISSIONS[scope])items[flag]=check(box,flags[flag],!!current?.[flag]);
  function update(){for(const [flag,control]of Object.entries(items)){control.disabled=!!maximum&&!maximum[flag]||flag!=='files'&&role.value!=='participant';if(control.disabled)control.checked=false;}}
  role.addEventListener('change',update);update();
  return()=>({role:role.value,...Object.fromEntries(Object.keys(flags).map(flag=>[flag,!!items[flag]?.checked]))});
}
async function api(path,body){
  const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(35000)});
  const value=await response.json();if(!response.ok){const error=new Error(value.error||'操作未完成');error.status=response.status;throw error;}return value;
}
function showPending(){
  const panel=byId('pending'),intent=pending();panel.replaceChildren();panel.hidden=!intent;
  if(intent){el('h2','原操作结果尚未确认',panel);el('p',intent.title,panel);el('p','保留原内容与请求编号，先确认结果再提交下一次修改。',panel);
    const actions=el('div',undefined,panel);actions.className='org-actions';
    button(actions,'重试原操作',()=>send(intent,true));button(actions,'读取原操作回执',()=>settle(intent));}
  lock();
}
async function finish(intent,result){
  sessionStorage.removeItem(storageKey);currentId=String(result.id);busy=false;showPending();await refresh(true);
  notice(intent.title+'：已记录。');
}
async function settle(intent){
  if(busy)return;busy=true;lock();try{const receipt=await api((intent.organizationId?'/organizations/'+intent.organizationId:'')+'/operations/'+encodeURIComponent(intent.body.requestId));
    if(receipt.result)await finish(intent,receipt.result);else notice('尚无已记录回执。请按原内容重试，暂不提交其他修改。');
  }finally{busy=false;showPending();}
}
async function send(intent,retry=false){
  if(busy)return;if(pending()&&!retry)throw new Error('请先处理原操作的未知结果。');
  sessionStorage.setItem(storageKey,JSON.stringify(intent));busy=true;showPending();notice('正在保存：'+intent.title);
  try{const result=await api(intent.path,intent.body);await finish(intent,result);}
  catch(error){notice(error.message,true);
    if(error.status&&error.status<500){
      try{const receipt=await api((intent.organizationId?'/organizations/'+intent.organizationId:'')+'/operations/'+encodeURIComponent(intent.body.requestId));
        if(receipt.result){await finish(intent,receipt.result);return;}
        sessionStorage.removeItem(storageKey);if(error.status===409)notice(error.message+'。请重新选择该组织，核对当前修订后再提交；原输入仍保留。',true);
      }catch(readError){notice('原操作结果尚未确认：'+readError.message,true);}
    }
  }finally{busy=false;showPending();}
}
function change(org,value,title){return send({organizationId:org.id,path:'/organizations/'+org.id+'/changes',title,body:{revision:org.revision,requestId:crypto.randomUUID(),...value}});}
function confirmChange(parent,org,title,description,value){
  const box=details(parent,title);let confirmed;
  const f=form(box,title,'确认'+title,()=>{if(!confirmed.checked)return;return change(org,value,title);});
  fieldBefore(f,parent=>{el('p',description,parent);confirmed=check(parent,'确认本次变更');confirmed.required=true;});
}
function accountsInput(parent,title,value=''){const control=input(parent,title,value);control.required=true;control.maxLength=80;control.pattern='[A-Za-z0-9][A-Za-z0-9_-]{0,79}';if(OWNER)control.setAttribute('list','paired-accounts');return control;}
function createOrganization(){
  if(busy||pending())return;sequence++;editing=true;syncSurface();currentId=null;selectOrganization(null);const panel=byId('detail');panel.replaceChildren();let name,owner;
  const f=form(panel,'创建组织','创建组织',()=>send({organizationId:null,path:'/organizations',title:'创建组织 '+name.value.trim(),body:{name:name.value.trim(),ownerAccountId:owner.value.trim(),requestId:crypto.randomUUID()}}));
  fieldBefore(f,parent=>{name=input(parent,'组织名称');name.required=true;name.maxLength=80;owner=accountsInput(parent,'所有者账户 ID');el('p','使用现有配对账户的精确 ID。组织角色用于管理成员，资源访问由规则单独授予。',parent).className='muted';});lock();
}
function renderMembers(org,parent){
  if(org.canManage){
    let accountId,departments;
    const f=form(parent,'邀请成员','创建邀请',()=>change(org,{action:'invite',accountId:accountId.value.trim(),departmentIds:departments.filter(row=>row.control.checked).map(row=>row.id)},'邀请成员'));
    fieldBefore(f,fields=>{
      const line=el('div',undefined,fields);line.className='org-invite-line';
      accountId=accountsInput(line,'受邀账户 ID');line.append(f.footer);
      departments=org.departments.map(row=>({id:row.id,control:check(fields,departmentName(org,row.id))}));
      el('p','邀请仅由指定账户接受，有效期七天；同一账户的新邀请替换旧待接受邀请。',fields).className='muted';
    });
  }
  const members=org.members.filter(row=>row.role!=='guest');
  if(!members.length)parent.append(settingsEmptyState('暂无成员', '新建或调整筛选后会显示在这里。'));
  const roster=el('div',undefined,parent);roster.className='c1-surface org-members';roster.hidden=!members.length;
  for(const member of members){
    const entry=el(member.manageable?'details':'div',undefined,roster);
    const row=el(member.manageable?'summary':'div',undefined,entry);row.className='c1-row';
    const departments=org.departments.filter(row=>row.members.includes(member.accountId));
    personRow(row,member.accountId,roles[member.role],departments.map(row=>departmentName(org,row.id)).join(' · ')||'未分配部门',member.role==='owner');
    if(member.manageable){
      const action=el('span','管理',row);action.className='org-manage';
      const box=el('div',undefined,entry);box.className='member-actions';
      const role=member.role==='admin'?'member':'admin';confirmChange(box,org,'设为'+roles[role],role==='member'?'降级后，该成员发出的待接受邀请将被撤回。':'授予组织成员、部门和规则管理权限。',{action:'set-member-role',accountId:member.accountId,role});
      confirmChange(box,org,'移除成员','撤回其项目、部门和账户专属规则；若其拥有项目，交由仍在项目的最早成员承接，无其他成员时由本次组织管理者承接。本机移除则由组织 owner 承接。已有工作、凭据和历史不搬移。',{action:'remove-member',accountId:member.accountId});
    }
  }
  if(!org.canManage)return;
  for(const row of org.invitations.filter(row=>row.kind!=='guest')){
    const box=el('div',undefined,parent);box.className='card';
    const title=el('div',undefined,box);title.className='org-title-line';el('strong',row.accountId,title);badge(title,'待接受邀请');
    el('p','有效期至 '+new Date(row.expiresAt).toLocaleString(),box).className='muted';
    const command=input(box,'邀请信息（可自行交付）','/join '+org.id+' '+row.id);command.readOnly=true;
    el('p','该账户也可在远程门户的组织邀请中接受。',box).className='muted';
    confirmChange(box,org,'撤回邀请','此链接将不能再加入组织。',{action:'cancel-invitation',invitationId:row.id});
  }
}
function personRow(row,accountId,role,subtitle,owner){
  initial(row,accountId,owner);
  const copy=el('span',undefined,row);copy.className='c1-row-copy';
  const line=el('span',undefined,copy);line.className='org-title-line';
  el('strong',accountId,line);if(role)badge(line,role,owner?'accent':undefined);
  el('small',subtitle,copy);
}
function renderGuests(org,parent){
  el('h3','限定范围访客',parent);
  if(org.guestAccess){el('p','访问到期：'+new Date(org.guestAccess.expiresAt).toLocaleString(),parent);el('p','只可访问明确邀请的资源，没有组织、部门或项目管理资格。',parent).className='muted';return;}
  const guests=org.members.filter(row=>row.role==='guest');
  if(!guests.length)el('p','暂无访客。',parent);
  for(const guest of guests){const box=el('div',undefined,parent);box.className='card';el('p',guest.accountId+' · '+(guest.guest.expiresAt>Date.now()?'当前访客':'访问已到期'),box);el('p','到期：'+new Date(guest.guest.expiresAt).toLocaleString(),box);for(const item of guest.guest.resources){const resource=org.resources.find(row=>row.scope===item.scope&&row.id===item.resourceId);el('p',(resource?.label||item.resourceId)+'：'+accessText(item.access),box);}if(org.canManage)confirmChange(box,org,'撤销此原访客','撤回这个成员代次的全部访客访问及未接受邀请，保留历史与原请求。',{action:'revoke-guest',accountId:guest.accountId,joinId:guest.joinId});}
  if(!org.canManage)return;
  for(const invite of org.invitations.filter(row=>row.kind==='guest')){const box=el('div',undefined,parent);box.className='card';el('p',invite.accountId+' · 访客邀请待接受 · '+new Date(invite.expiresAt).toLocaleString(),box);el('p','访问到期：'+new Date(invite.guest.expiresAt).toLocaleString(),box);for(const item of invite.guest.resources){const resource=org.resources.find(row=>row.scope===item.scope&&row.id===item.resourceId);el('p',(resource?.label||item.resourceId)+'：'+accessText(item.access),box);}const command=input(box,'原账户可自行接受','/join '+org.id+' '+invite.id);command.readOnly=true;confirmChange(box,org,'撤回此访客邀请','不能再用此邀请加入；已接受的其他访客代次不因此改变。',{action:'cancel-invitation',invitationId:invite.id});}
  let accountId,invitationExpiry,accessExpiry,projectFilter;const selections=[];const f=form(parent,'邀请已有配对账户作为访客','创建限定访客邀请',()=>{
    const resources=selections.filter(row=>row.checkbox.checked).map(row=>({scope:row.resource.scope,resourceId:row.resource.id,...(row.resource.projectId?{projectId:row.resource.projectId}:{}),access:row.read()}));
    if(!resources.length)throw new Error('至少明确选择一个已登记资源。');const expiresAt=new Date(invitationExpiry.value).getTime(),accessExpiresAt=new Date(accessExpiry.value).getTime();
    if(!Number.isFinite(expiresAt)||!Number.isFinite(accessExpiresAt))throw new Error('填写邀请和访问的准确到期时间。');
    return change(org,{action:'invite-guest',accountId:accountId.value.trim(),expiresAt,accessExpiresAt,resources},'邀请限定范围访客');
  });
  fieldBefore(f,parent=>{accountId=accountsInput(parent,'外部已有配对账户 ID');invitationExpiry=input(parent,'邀请到期时间（本地时区，七天内）');invitationExpiry.type='datetime-local';invitationExpiry.required=true;accessExpiry=input(parent,'访客访问到期时间（晚于邀请到期，九十天内）');accessExpiry.type='datetime-local';accessExpiry.required=true;
    projectFilter=select(parent,'浏览项目范围',[{id:'',label:'所有当前已登记资源'},...(org.projects||[]).filter(row=>!row.archived).map(row=>({id:row.id,label:row.name}))]);
    const summary=el('p','已选择 0 项原资源。',parent);summary.className='muted';function selectedSummary(){const chosen=selections.filter(row=>row.checkbox.checked);summary.textContent='已选择 '+chosen.length+' 项原资源：'+chosen.map(row=>row.resource.label+(row.box.hidden?'（当前筛选外）':'')).join('、');}
    for(const resource of org.resources.filter(row=>!row.archived&&(!row.projectId||(org.projects||[]).some(project=>project.id===row.projectId&&!project.archived)))){const box=details(parent,scopes[resource.scope]+' · '+resource.label);const checkbox=check(box,'明确允许此资源',false),controls=el('div',undefined,box),read=accessFields(controls,resource.scope,{role:'viewer'},resource.maximum);controls.hidden=true;checkbox.addEventListener('change',()=>{controls.hidden=!checkbox.checked;selectedSummary();});selections.push({resource,checkbox,read,box});}
    projectFilter.addEventListener('change',()=>{for(const row of selections)row.box.hidden=!!projectFilter.value&&row.resource.projectId!==projectFilter.value;selectedSummary();});
    el('p','只邀请明确账户，不发送邮件或注册新账户。访客不加入部门，不继承组织范围或后来新增的项目资源；项目筛选只改变当前显示，已选资源仍会提交。',parent).className='muted';
  });
}
function departmentForm(org,parent,department){
  let name,parentId,members;const f=form(parent,department?'修改部门':'新增部门','保存部门',()=>change(org,{action:'save-department',...(department?{id:department.id}:{}),name:name.value.trim(),parentId:parentId.value||null,members:members.filter(row=>row.control.checked).map(row=>row.id)},'保存部门'));
  fieldBefore(f,parent=>{name=input(parent,'部门名称',department?.name??'');name.required=true;name.maxLength=80;
    parentId=select(parent,'上级部门',departmentChoices(org).filter(row=>row.id!==department?.id).map(row=>({...row,label:row.id?row.label:'无上级部门'})),department?.parentId??'');
    members=org.members.filter(row=>row.role!=='guest').map(row=>({id:row.accountId,control:check(parent,row.accountId,department?.members.includes(row.accountId))}));});
}
function renderDepartments(org,parent){
  if(!org.departments.length)el('p','尚未设置部门。',parent);
  for(const row of org.departments){
    const box=disclosureRow(parent,departmentName(org,row.id),row.members.length+' 名成员');
    if(org.canManage){departmentForm(org,box,row);confirmChange(box,org,'移除部门','先移走子部门和资源；该部门规则与相关待接受邀请会一并撤回。',{action:'remove-department',id:row.id});}
    else el('p',row.members.join('、')||'暂无成员',box);
  }
  if(org.canManage)departmentForm(org,details(parent,'新增部门'));
}
function resourceForm(org,parent,resource){
  let picker,name,department,projectId,readAccess,selected;const f=form(parent,resource?'修改资源及上限':'登记资源','保存资源',()=>{
    if(!selected)throw new Error('选择一个原始本地资源。');
    return change(org,{action:'register-resource',resource:{scope:selected.scope,id:selected.id,label:name.value.trim(),departmentId:department.value||null,...(projectId.value?{projectId:projectId.value}:{}),maximum:readAccess()}},'保存资源与权限上限');});
  fieldBefore(f,parent=>{
    if(resource){selected=resource;el('p',scopes[resource.scope]+' · '+resource.id,parent);}
    else{picker=select(parent,'当前项目资源（模板来自本机目录）',[{id:'',label:'选择资源'},...state.resources.filter(row=>!org.resources.some(item=>resourceKey(item)===resourceKey(row))).map(row=>({id:resourceKey(row),label:scopes[row.scope]+' · '+row.label}))]);picker.required=true;}
    name=input(parent,'显示名称',resource?.label??'');name.required=true;name.maxLength=80;department=select(parent,'资源归属部门',departmentChoices(org),resource?.departmentId??'');const access=el('div',undefined,parent);
    projectId=select(parent,'项目成员访问边界',[{id:'',label:'保留原组织范围'},...(org.projects||[]).map(row=>({id:row.id,label:row.name+(row.archived?'（已归档）':'')}))],resource?.projectId||'');if(resource?.projectId)projectId.disabled=true;el('p','绑定项目后，只向当前项目成员继续应用组织、部门和账户规则；普通资源编辑不能解除这个边界。',parent).className='muted';
    function choose(){selected=resource??state.resources.find(row=>resourceKey(row)===picker.value);access.replaceChildren();if(selected){if(!resource)name.value=selected.label.slice(0,80);readAccess=accessFields(access,selected.scope,resource?.maximum);}}
    if(picker)picker.addEventListener('change',choose);choose();
    if(!resource){el('p','登记后以组织规则作为访问依据，旧直接分享不能绕过；请随后添加所需规则。',parent).className='muted';const acknowledged=check(parent,'将此资源切换为组织授权');acknowledged.required=true;}
  });
}
function grantForm(org,parent,grant){
  let resource,audience,member,department,descendants,decision,readAccess;const f=form(parent,grant?'修改规则':'新增规则','保存规则',()=>{
    const target=org.resources.find(row=>resourceKey(row)===resource.value);if(!target)throw new Error('请先由本机登记资源。');
    const to=audience.value==='organization'?{kind:'organization'}:audience.value==='account'?{kind:'account',accountId:member.value}:{kind:'department',departmentId:department.value,descendants:descendants.checked};
    return change(org,{action:'save-grant',scope:target.scope,resourceId:target.id,audience:to,decision:decision.value,...(decision.value==='allow'?{access:readAccess()}: {})},'保存资源规则');
  });
  fieldBefore(f,parent=>{
    resource=select(parent,'资源',[{id:'',label:'选择资源'},...org.resources.map(row=>({id:resourceKey(row),label:scopes[row.scope]+' · '+row.label+(row.archived?'（已停用）':'')}))],grant?resourceKey({scope:grant.scope,id:grant.resourceId}):'');resource.required=true;if(grant)resource.disabled=true;
    audience=select(parent,'受众',[{id:'organization',label:'整个组织'},{id:'department',label:'部门'},{id:'account',label:'指定成员'}],grant?.audience.kind??'organization');if(grant)audience.disabled=true;
    member=select(parent,'成员账户',grant?.decision==='deny'?[...memberChoices(org),...org.members.filter(row=>row.role==='guest').map(row=>({id:row.accountId,label:row.accountId+' · 访客（仅拒绝）'}))]:memberChoices(org),grant?.audience.accountId);department=select(parent,'部门',org.departments.map(row=>({id:row.id,label:departmentName(org,row.id)})),grant?.audience.departmentId);
    if(grant){member.disabled=true;department.disabled=true;}descendants=check(parent,'包含下级部门',!!grant?.audience.descendants);
    function showAudience(){
      const accountAudience=audience.value==='account',departmentAudience=audience.value==='department';
      member.closest('.c1-row').hidden=!accountAudience;
      department.closest('.c1-row').hidden=!departmentAudience;
      descendants.closest('.c1-row').hidden=!departmentAudience;
      member.required=accountAudience;department.required=departmentAudience;
    }
    audience.addEventListener('change',showAudience);showAudience();
    decision=select(parent,'规则决定',[{id:'allow',label:'允许'},{id:'deny',label:'拒绝'}],grant?.decision??'allow');const access=el('div',undefined,parent);
    function choose(){const selected=org.resources.find(row=>resourceKey(row)===resource.value);access.replaceChildren();access.hidden=decision.value!=='allow';if(selected&&decision.value==='allow')readAccess=accessFields(access,selected.scope,grant?.access,selected.maximum);}
    resource.addEventListener('change',choose);decision.addEventListener('change',choose);choose();
    el('p','账户规则优先于部门，再到整个组织；同层拒绝优先。允许权限始终受本机上限限制。',parent).className='muted';
  });
}
function renderResources(org,parent){
  el('h3',org.canManage?'资源与权限上限':'我能访问的资源',parent);
  if(!org.resources.length)el('p','暂无资源。',parent);
  for(const row of org.resources){
    const box=disclosureRow(parent,row.label+(row.archived?'（已停用）':''),departmentName(org,row.departmentId),scopes[row.scope]);
    el('p','资源 ID：'+row.id,box).className='muted';
    if(!OWNER)el('p','当前账户：'+accessText(row.access),box);
    if(row.projectId)el('p','归属项目：'+(org.projects.find(project=>project.id===row.projectId)?.name||row.projectId),box);
    if(org.canManage||row.canManage)el('p','本机委派上限：'+accessText(row.maximum),box);
    if(OWNER){resourceForm(org,box,row);confirmChange(box,org,row.archived?'恢复资源访问':'停用资源',row.archived?'按现有规则恢复后续访问。':'撤回后续访问，保留历史、规则和已确认工作。',{action:'archive-resource',scope:row.scope,resourceId:row.id,archived:!row.archived});}
  }
  if(OWNER)resourceForm(org,details(parent,'登记本地资源'));
  if(!org.canManage&&!org.resources.some(row=>row.canManage))return;
  const managed={...org,resources:org.resources.filter(row=>row.canManage)};
  el('h3','访问规则',parent);
  for(const row of org.grants){const resource=org.resources.find(item=>item.scope===row.scope&&item.id===row.resourceId),to=row.audience.kind==='organization'?'整个组织':row.audience.kind==='account'?row.audience.accountId:departmentName(org,row.audience.departmentId)+(row.audience.descendants?'及下级部门':'');
    const deny=row.decision==='deny';
    const box=disclosureRow(parent,scopes[row.scope]+' · '+(resource?.label??row.resourceId)+' → '+to,deny?'同层拒绝优先':accessText(row.access),deny?'拒绝':'允许',deny?'danger':'mint');
    grantForm(managed,box,row);
    confirmChange(box,org,'移除此规则','移除后重新按当前更广范围的规则计算权限。',{action:'remove-grant',id:row.id});
  }
  if(managed.resources.length)grantForm(managed,details(parent,'新增访问规则'));
  if(!org.canManage)return;
  const preview=details(parent,'查看指定成员的当前有效权限'),account=select(preview,'成员',memberChoices(org)),result=el('div',undefined,preview);
  button(preview,'读取有效权限',async()=>{const value=await api('/organizations/'+org.id+'/access/'+encodeURIComponent(account.value));result.replaceChildren();el('p','组织修订 '+value.revision,result);for(const row of value.resources)el('p',row.label+'：'+accessText(row.access),result);el('p','这是当前组织策略结果；实际输入、任务控制与审批仍受原会话、设备和逐次授权限制。',result).className='muted';});
}
function projectChange(org,row,value,title){return change(org,{projectId:row.id,projectRevision:row.revision,...value},title);}
function renderProjects(org,parent){
  el('p','项目成员身份是资源访问的额外边界；权限仍由当前组织规则和本机委派上限决定。项目交接不会替换正在执行的任务、模型账户或凭据。',parent).className='muted';
  if(!(org.projects||[]).length)el('p','暂无项目。',parent);
  for(const row of org.projects||[]){
    const box=disclosureRow(parent,row.name,'所有者 '+row.ownerAccountId+' · '+row.members.length+' 名成员',row.archived?'已归档':'启用中',row.archived?undefined:'mint');
    el('p','项目 ID：'+row.id,box).className='muted';if(OWNER)el('p','原工作区：'+row.workspace,box);
    for(const member of row.members){
      const slot=el('div',undefined,box);slot.className='card';
      const person=el('div',undefined,slot);person.className='c1-row';
      const owner=member.accountId===row.ownerAccountId;
      personRow(person,member.accountId,owner?'项目所有者':'项目成员','当前成员代次：'+member.joinId,owner);
      if(row.canManage&&member.accountId!==row.ownerAccountId)confirmChange(slot,org,'移除此项目成员','撤回这个项目的访问与账户专属规则；组织及其他项目资格不变。',{action:'remove-project-member',projectId:row.id,projectRevision:row.revision,accountId:member.accountId,joinId:member.joinId});
      if(!OWNER&&member.accountId===identity.accountId&&member.accountId!==row.ownerAccountId)confirmChange(slot,org,'退出此项目','停止本项目后续资源访问；原任务和历史保留。',{action:'leave-project',projectId:row.id,projectRevision:row.revision,joinId:member.joinId});
    }
    if(!row.canManage)continue;
    let name;const rename=form(box,'项目显示名称','保存名称',()=>projectChange(org,row,{action:'rename-project',name:name.value.trim()},'修改项目名称'));fieldBefore(rename,parent=>{name=input(parent,'名称',row.name);name.required=true;name.maxLength=80;});
    confirmChange(box,org,row.archived?'恢复项目访问':'归档此项目',row.archived?'恢复当前成员与规则决定的后续访问。':'停止本项目全部登记资源的后续访问，保留项目、成员和历史。',{action:'archive-project',projectId:row.id,projectRevision:row.revision,archived:!row.archived});
    if(row.archived)continue;
    const available=org.members.filter(member=>member.role!=='guest'&&!row.members.some(item=>item.accountId===member.accountId));
    if(available.length){let account;const add=form(box,'加入已有组织成员','加入项目',()=>{const selected=available.find(member=>member.accountId===account.value);if(!selected)throw new Error('选择当前组织成员。');return projectChange(org,row,{action:'add-project-member',accountId:selected.accountId,organizationJoinId:selected.joinId},'加入项目成员');});fieldBefore(add,parent=>{account=select(parent,'成员',[{id:'',label:'明确选择当前组织成员'},...available.map(member=>({id:member.accountId,label:member.accountId}))]);account.required=true;});}
    const successors=row.members.filter(member=>member.accountId!==row.ownerAccountId);
    if(successors.length){const transfer=details(box,'交接项目所有权');let account,confirmed;const f=form(transfer,'向当前项目成员交接','确认交接',()=>{const selected=successors.find(member=>member.accountId===account.value);if(!selected||!confirmed.checked)return;return projectChange(org,row,{action:'transfer-project',accountId:selected.accountId,joinId:selected.joinId},'交接项目所有权');});fieldBefore(f,parent=>{account=select(parent,'新项目 owner',[{id:'',label:'选择当前项目成员'},...successors.map(member=>({id:member.accountId,label:member.accountId}))]);account.required=true;el('p','原 owner 保留项目成员身份，但不再作为项目 owner 管理成员和项目规则；组织管理员的原权限不受影响。',parent);confirmed=check(parent,'确认将本项目管理权交给所选成员');confirmed.required=true;});}
  }
  if(!OWNER)return;let name,account;const f=form(parent,'登记当前工作区为组织项目','登记项目',()=>change(org,{action:'register-project',name:name.value.trim(),workspace:state.workspace,ownerAccountId:account.value},'登记组织项目'));fieldBefore(f,parent=>{el('p','工作区：'+state.workspace,parent);name=input(parent,'项目显示名称');name.required=true;name.maxLength=80;account=select(parent,'项目 owner',[{id:'',label:'明确选择当前组织成员'},...memberChoices(org)]);account.required=true;el('p','只登记归属，不自动分享整个文件夹或加入现有资源。随后在资源登记中明确绑定项目。',parent).className='muted';});
}
function renderGuestSettings(org,parent){
  renderGuests(org,parent);
  if(OWNER||org.members.find(row=>row.accountId===identity?.accountId)?.role==='owner'){
    let name;const f=form(parent,'组织名称','保存名称',()=>change(org,{action:'rename',name:name.value.trim()},'修改组织名称'));fieldBefore(f,parent=>{name=input(parent,'名称',org.name);name.required=true;name.maxLength=80;});
    confirmChange(parent,org,org.archived?'恢复组织':'归档组织',org.archived?'按现有成员和规则恢复后续访问。':'撤回组织资源后续访问，保留配置、历史和已确认工作。',{action:'archive',archived:!org.archived});
  }
}
function renderOrganizationTabs(org,parent){
  const tabs=[
    ['members','成员与邀请',renderMembers,org.members.filter(row=>row.role!=='guest').length],
    ['departments','部门',renderDepartments,org.departments.length],
    ['projects','项目',renderProjects,(org.projects||[]).length],
    ['resources','资源与规则',renderResources,org.resources.length],
    ['guests','访客与设置',renderGuestSettings],
  ];
  const bar=el('div',undefined,parent);bar.className='org-tabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','组织详情');
  const entries=tabs.map(([key,title,render,count],index)=>{
    const tab=el('button',title,bar);tab.type='button';tab.id='org-tab-'+key;tab.setAttribute('role','tab');
    if(count!==undefined)badge(tab,count);
    const panel=el('div',undefined,parent);panel.className='org-tab-body';panel.id='org-panel-'+key;panel.tabIndex=0;
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);tab.setAttribute('aria-controls',panel.id);
    tab.addEventListener('click',()=>activate(index));
    render(org,panel);
    return {tab,panel};
  });
  function activate(index){
    activeTab=index;
    for(const [position,{tab,panel}] of entries.entries()){
      const selected=position===index;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;panel.hidden=!selected;
    }
  }
  bar.addEventListener('keydown',event=>{
    let index=activeTab;
    switch(event.key){
      case 'ArrowLeft':index=(index+entries.length-1)%entries.length;break;
      case 'ArrowRight':index=(index+1)%entries.length;break;
      case 'Home':index=0;break;
      case 'End':index=entries.length-1;break;
      default:return;
    }
    event.preventDefault();activate(index);entries[index].tab.focus();
  });
  activate(activeTab);
}
async function openOrganization(id){
  if(busy)return;const version=++sequence;currentId=id;const org=await api('/organizations/'+id);if(version!==sequence)return;
  editing=false;syncSurface();selectOrganization(id);const panel=byId('detail');panel.replaceChildren();
  const head=el('header',undefined,panel);head.className='org-detail-head';initial(head,org.name,true);
  const copy=el('div',undefined,head);copy.className='org-detail-title';
  const title=el('div',undefined,copy);title.className='org-title-line';el('h2',org.name,title);
  badge(title,org.archived?'已归档':'启用中',org.archived?undefined:'mint');
  el('p',org.members.length+' 名成员 · '+org.departments.length+' 个部门 · '+org.resources.length+' 项资源',copy);
  renderOrganizationTabs(org,panel);lock();
}
async function refresh(reopen=false){
  if(busy)return;const version=++sequence;
  const pill=byId('identity');
  if(OWNER){
    const nextState=await api('/state');if(version!==sequence)return;
    state=nextState;pill.title=state.workspace;pill.textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;
  }else{
    const session=await api('/session');if(version!==sequence)return;
    if(!session.organizations)throw new Error('此宿主尚未提供组织管理。');
    const [organizations,invitations]=await Promise.all([api('/organizations'),api('/organization-invitations')]);
    if(version!==sequence)return;
    identity=session;state={organizations,invitations};pill.title=pill.textContent=identity.accountId+' / '+identity.deviceId;
  }
  storageKey='kada-organization-intent:'+(OWNER?'owner:'+state.workspace:identity.pairingId);showPending();
  let datalist=byId('paired-accounts');if(OWNER){if(!datalist){datalist=el('datalist',undefined,document.body);datalist.id='paired-accounts';}datalist.replaceChildren();for(const account of state.accounts)el('option',account,datalist).value=account;}
  renderDirectory();
  const invites=byId('invitations'),invitations=state.invitations??[];invites.replaceChildren();invites.hidden=!invitations.length;
  for(const invitation of invitations){const box=el('div',undefined,invites);box.className='card';el('h2','邀请加入 '+invitation.organizationName,box);el('p','有效期至 '+new Date(invitation.expiresAt).toLocaleString()+(invitation.departments.length?' · '+invitation.departments.map(row=>row.name).join('、'):''),box);
    if(invitation.kind==='guest'){el('p','限定访客访问到期：'+new Date(invitation.accessExpiresAt).toLocaleString(),box);for(const resource of invitation.resources)el('p',resource.label+'：'+accessText(resource.access),box);el('p','接受不会授予整个组织、部门、项目管理或本机目录访问。',box).className='muted';}
    form(box,'以当前账户加入','接受邀请',()=>send({organizationId:invitation.organizationId,path:'/organizations/'+invitation.organizationId+'/accept',title:'接受组织邀请',body:{invitationId:invitation.invitationId,requestId:crypto.randomUUID()}}));}
  lock();if(reopen&&currentId){if(state.organizations.some(row=>row.id===currentId))await openOrganization(currentId);else{currentId=null;selectOrganization(null);const empty=el('div');empty.className='settings-empty';el('strong','此组织当前不可访问。',empty);byId('detail').replaceChildren(empty);}}
}

if(OWNER)for(const id of ['create','organization-empty-create'])byId(id).addEventListener('click',createOrganization);
(async()=>{if(OWNER&&location.hash){const ticket=location.hash.slice(1);history.replaceState(null,'',location.pathname);const result=await api('/session',{ticket});token=result.token;sessionStorage.setItem('kada-organizations',token);}if(!token)throw new Error(OWNER?'请从原工作台重新打开组织管理。':'请先返回会话完成当前设备配对。');await refresh();})().catch(error=>notice(error.message,true));
`;
