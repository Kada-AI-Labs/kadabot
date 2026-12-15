import { randomBytes } from 'node:crypto';
import { tryServeSpaShell } from './web-spa.js';
import type { IncomingMessage,ServerResponse } from 'node:http';
import { CloudComputers,CloudComputerError } from './cloud-computers.js';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import { Workspace } from './workspace.js';
import { kadaWebTheme } from './web-theme.js';
import { workspaceSettingsStyle } from './workspace-settings.js';
import { settingsEmptyCard, settingsFormGroup, settingsLinkRow, settingsPageHeader } from './settings-components.js';
import type { CloudDesktopViewer,CloudViewerControl } from './cloud-desktop-viewer.js';

export function createCloudComputerAccess(cloud:CloudComputers,origin:string,readBody:(req:IncomingMessage)=>Promise<Record<string,unknown>>,control?:CloudViewerControl,viewers?:CloudDesktopViewer){
  const prefix='/cloud-computers',host=new URL(origin).host,sessions=createLocalBrowserSessions();
  async function link(workspace:unknown){if(typeof workspace!=='string'||!workspace)throw new CloudComputerError(400,'Choose the original project.');return {url:origin+prefix+'#'+sessions.ticket((await Workspace.open(workspace,{create:false})).root)};}
  async function handle(req:IncomingMessage,res:ServerResponse,url:URL){
    if(url.pathname!==prefix&&!url.pathname.startsWith(prefix+'/'))return false;
    const send=(status:number,value:unknown)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));return true;};
    if(req.headers.host!==host||req.headers.origin&&req.headers.origin!==origin||!['GET','HEAD'].includes(req.method??'')&&req.headers.origin!==origin)return send(403,{error:'Use the original local cloud computer page.'});
    if(await tryServeSpaShell(req,res,url))return true;
    if(url.pathname===prefix&&req.method==='GET'){const nonce=randomBytes(18).toString('base64url');res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`});res.end(cloudComputerDocument(nonce));return true;}
    if(url.pathname===prefix+'/session'&&req.method==='POST'){const token=sessions.exchange((await readBody(req)).ticket);return token?send(200,{token}):send(401,{error:'Open cloud computers again from the original workbench.'});}
    const workspace=sessions.scope(req.headers.authorization);if(!workspace)return send(401,{error:'Open cloud computers again from the original workbench.'});
    if((await Workspace.open(workspace,{create:false})).root!==workspace)return send(409,{error:'The original project directory changed.'});
    if(req.method==='POST'){
      const disconnect=/^\/cloud-computers\/providers\/([^/]+)\/disconnect$/.exec(url.pathname);
      try{
        if(url.pathname===prefix+'/providers/connect'){
          // JSON parser diagnostics can contain a slice of the submitted credential.
          const input=await readBody(req).catch(()=>{throw new CloudComputerError(400,'无法读取连接信息，请检查输入。');});
          return send(200,{provider:await cloud.connectProvider(input)});
        }
        if(disconnect)return send(200,await cloud.disconnectProvider(disconnect[1]!));
      }catch(error){
        if(error instanceof CloudComputerError)return send(error.status,{error:error.message});
        return send(500,{error:'无法更新云电脑连接，请稍后重试。'});
      }
    }
    if(url.pathname===prefix+'/state'&&req.method==='GET')return send(200,{...await cloud.state(workspace),viewerAvailable:!!viewers,viewers:viewers?.state(workspace)??[]});
    const action=/^\/cloud-computers\/(preview|apply)$/.exec(url.pathname);if(action&&req.method==='POST'){const value=await readBody(req);if(Object.hasOwn(value,'workspace'))throw new CloudComputerError(400,'The project is fixed by this original session.');return send(200,action[1]==='preview'?await cloud.preview(workspace,value):await cloud.apply(workspace,value));}
    const resume=/^\/cloud-computers\/operations\/([a-f0-9]{64})\/resume$/.exec(url.pathname);if(resume&&req.method==='POST')return send(200,await cloud.resume(workspace,resume[1]!));
    const refresh=/^\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/refresh$/.exec(url.pathname);if(refresh&&req.method==='POST')return send(200,await cloud.refresh(workspace,refresh[1]!));
    const desktop=/^\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/desktop$/.exec(url.pathname);if(desktop&&req.method==='POST')return send(200,await cloud.desktop(workspace,desktop[1]!,await readBody(req)));
    const controls=/^\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/control$/.exec(url.pathname);if(controls&&req.method==='POST'&&control){const value=await readBody(req);if(Object.keys(value).some(key=>!['action','machineId'].includes(key))||value.action!=='takeover'&&value.action!=='return')throw new CloudComputerError(400,'Choose takeover or return for this original cloud desktop.');const target=await cloud.controlTarget(workspace,controls[1]!,value.machineId);return send(200,await control(target.profile,target.driver,value.action));}
    const work=/^\/cloud-computers\/work\/([a-f0-9]{64})\/status$/.exec(url.pathname);if(work&&req.method==='POST')return send(200,await cloud.workStatus(workspace,work[1]!));
    const viewer=/^\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/viewer-link$/.exec(url.pathname);if(viewer&&req.method==='POST'&&viewers){const authorization=req.headers.authorization;return send(200,await viewers.open(workspace,viewer[1]!,await readBody(req),()=>sessions.scope(authorization)===workspace));}
    const viewerClose=/^\/cloud-computers\/viewers\/([A-Za-z0-9_-]{43})\/close$/.exec(url.pathname);if(viewerClose&&req.method==='POST'&&viewers)return send(200,await viewers.closeForProject(workspace,viewerClose[1]!));
    const inventory=/^\/cloud-computers\/providers\/([a-z][a-z0-9_-]{0,31})\/inventory$/.exec(url.pathname);if(inventory&&req.method==='POST')return send(200,await cloud.inventory(workspace,inventory[1]!));
    const recovery=/^\/cloud-computers\/recovery\/(preview|apply)$/.exec(url.pathname);if(recovery&&req.method==='POST'){const input=await readBody(req);if(Object.hasOwn(input,'workspace'))throw new CloudComputerError(400,'The original recovery project is fixed by this session.');return send(200,recovery[1]==='preview'?await cloud.recoveryPreview(workspace,input):await cloud.recoveryApply(workspace,input));}
    const recover=/^\/cloud-computers\/recoveries\/([a-f0-9]{64})\/(resume|stop)$/.exec(url.pathname);if(recover&&req.method==='POST')return send(200,recover[2]==='resume'?await cloud.recoveryResume(workspace,recover[1]!):await cloud.recoveryStop(workspace,recover[1]!));
    return send(405,{error:'This cloud computer action is unavailable.'});
  }
  return {link,handle};
}
// Grouped management surfaces reuse Kada's shared Sequoia settings contract.
const pageStyle=String.raw`
.cloud-content.settings-content{gap:var(--settings-section-gap);background:var(--inspector-bg)}
body.cloud-management{background:var(--inspector-bg)}
.cloud-management .settings-window{background:var(--inspector-bg)}
.cloud-content .settings-page-head,.cloud-management .cloud-content #notice{margin:0}
.cloud-management .cloud-content > section + section{margin-top:0}
.cloud-content :is(h2,h3,h4){margin:0;font-size:var(--settings-font-section);line-height:var(--line-section)}
.cloud-content p{margin:0;color:var(--muted);font-size:var(--settings-font-control);line-height:var(--line-body);overflow-wrap:anywhere}
.cloud-content .cloud-records{display:flex;flex-direction:column;gap:0;min-width:0;padding:0}
.cloud-content :is(#resources,#operations,#recovery-records){display:flex;flex-direction:column;min-width:0}
.cloud-content :is(#resources,.cloud-records,#recovery-records)>article{display:flex;flex-direction:column;gap:var(--settings-space-2);min-width:0;padding:14px 0;border:0;border-radius:0;background:transparent}
.cloud-content :is(#resources,.cloud-records,#recovery-records)>article+article{border-top:1px solid var(--line)}
.cloud-content .settings-group:has(#resources:empty),.cloud-content .settings-group:has(#operations:empty){display:none}
.cloud-content :is(#resources,.cloud-records,#recovery-records)>article :is(h3,h4){display:flex;align-items:center;flex-wrap:wrap;gap:var(--settings-space-2)}
.cloud-content .cloud-fields{display:flex;flex-direction:column;gap:0;padding:0;margin:0;border:0;background:transparent}
.cloud-fields>label{display:flex;align-items:center;gap:var(--settings-space-3);min-width:0;margin:0;font-size:var(--settings-font-control);line-height:var(--line-body)}
.cloud-fields>label>span{flex:1;min-width:0}
.cloud-content .cloud-fields label> :is(select,input:not([type=checkbox]),textarea){width:min(55%,300px)}
.cloud-content .cloud-fields label:has(input[type=checkbox]){min-height:var(--settings-control-height)}
.cloud-fields>.actions{justify-content:flex-end;padding:14px 0}
.cloud-content :is(input:not([type=checkbox]),select,textarea){display:block;width:100%;max-width:100%}
.cloud-content #recovery-inventory-body select[size]{appearance:auto;background-image:none;padding:var(--settings-space-2)}
.cloud-content textarea{min-height:5rem;resize:vertical}
.cloud-content .actions{display:flex;align-items:center;gap:var(--settings-space-2);flex-wrap:wrap}
.cloud-content .settings-group-footer>.actions{justify-content:flex-end}
.cloud-content .actions>button{border-radius:var(--settings-radius-control)}
.cloud-content button:disabled{border-style:solid;background:var(--panel);color:var(--muted)}
.cloud-content button.primary:disabled{border-color:var(--control-line)}
.cloud-content :is(#preview-body,#recovery-preview-body,#recovery-inventory-body):not(:empty){display:flex;flex-direction:column;gap:var(--settings-space-3);padding:14px 0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent}
.cloud-content :is(#preview-body,#recovery-preview-body,#recovery-inventory-body):empty{display:none}
.cloud-content pre{min-width:0;max-width:100%;margin:0;padding:var(--settings-space-3);border:1px solid var(--line);border-radius:var(--settings-radius-control);background:var(--panel);white-space:pre-wrap;overflow-wrap:anywhere}
.cloud-content .settings-badge[data-status=complete],.cloud-content .settings-badge[data-status=running]{color:var(--mint-ink);background:var(--mint-bg)}
.cloud-content .settings-badge[data-status=unknown],.cloud-content .settings-badge[data-status=pending]{color:var(--amber-ink);background:var(--amber-bg)}
.cloud-content .settings-badge[data-status=failed],.cloud-content .settings-badge[data-status=refused]{color:var(--error);background:var(--error-bg)}
.cloud-content #recovery-panel{margin:0;padding:0;border:0;border-radius:0;background:transparent}
.cloud-content #recovery-panel>summary{margin:0;list-style:none}
#recovery-panel>summary::-webkit-details-marker{display:none}
.cloud-recovery-content{display:flex;flex-direction:column;gap:var(--settings-space-4);padding:14px 0;border-top:1px solid var(--line)}
.cloud-recovery-content .cloud-fields>.settings-form-row{padding-inline:0}
.cloud-content .settings-row-chevron svg{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.cloud-content #recovery-records{padding-top:var(--settings-space-4);border-top:1px solid var(--line)}
@media(min-width:1021px){.cloud-management .kada-titlebar{border-bottom-color:transparent;background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none}.cloud-management .kada-titlebar h1{display:none}}
@media(max-width:680px){.cloud-content .cloud-fields label:has(> :is(select,input:not([type=checkbox]),textarea)){align-items:stretch;flex-direction:column}.cloud-content .cloud-fields label> :is(select,input:not([type=checkbox]),textarea){width:100%}.cloud-content .actions>button{flex:1 1 auto;white-space:normal}.cloud-management .kada-titlebar h1{flex:none}.cloud-management .kada-titlebar #project{max-width:55%}}
`;
const recoveryMarkup=`<details id="recovery-panel">${settingsLinkRow({ tag: 'summary', label: '账号与连接恢复', chevron: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>' })}
<div class="cloud-recovery-content"><p>接回已有电脑前，请核对账号与操作记录。本机解除连接后，云电脑仍可能保留并计费。</p>
<form id="recovery-form"><fieldset id="recovery-fields" class="cloud-fields">
<label class="settings-form-row"><span>供应商</span><select id="recovery-provider"></select></label>
<label class="settings-form-row"><span>恢复动作</span><select id="recovery-kind"><option value="rebind">重绑同一电脑的当前账号凭据</option><option value="adopt-create">接回原创建请求的既有电脑</option><option value="reconcile">只读对账原启停或删除结果</option><option value="release-local">仅解除本机引用，保留原云端未知事实</option></select></label>
<label id="recovery-operation-label" class="settings-form-row"><span>待恢复的操作</span><select id="recovery-operation"></select></label>
<label id="recovery-machine-label" class="settings-form-row"><span>电脑编号</span><input id="recovery-machine" pattern="(?:bx_[23456789abcdefghjkmnpqrstuvwxyz]{8}|[a-z0-9][a-z0-9-]{0,62})" maxlength="63"></label>
<label id="recovery-unproved-label" class="settings-form-row"><input id="recovery-unproved" type="checkbox"><span>所选电脑未被操作记录或管理名称证明；我已在供应商核对它属于原创建请求</span></label>
<label id="recovery-release-label" class="settings-form-row"><input id="recovery-release" type="checkbox"><span>我接受原电脑或原动作仍可能存在、计费或结果未知，仅解除本机引用</span></label>
<label id="recovery-reason-label" class="settings-form-row"><span>解除连接的说明</span><textarea id="recovery-reason" maxlength="1000"></textarea></label>
<div class="actions"><button id="recovery-inventory" type="button">读取当前账号与电脑</button><button id="recovery-preview" type="submit">预览恢复计划</button></div>
</fieldset></form><section id="recovery-inventory-body"></section><section id="recovery-preview-body"></section><div class="actions"><button id="recovery-apply" type="button" disabled>按所列恢复计划采用</button></div><section id="recovery-records"></section></div></details>`;
export function cloudComputerDocument(nonce:string){return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>云电脑 · Kada</title><style>${kadaWebTheme}${workspaceSettingsStyle}${pageStyle}</style></head>
<body class="kada-desktop kada-controls light-workspace workspace-settings settings-management cloud-management"><div class="settings-window"><header class="kada-titlebar"><h1>云电脑</h1><p id="project"></p></header>
<main class="settings-content cloud-content">
${settingsPageHeader({ title: '云电脑', subtitle: '管理项目的云电脑，先预览操作范围，再确认执行。' })}
<p id="notice" role="status" aria-live="polite"></p>
<template id="cloud-empty-template">${settingsEmptyCard({ title: '还没有云电脑', description: '预览创建动作，或展开下方设置找回已有电脑。', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18H6a4 4 0 0 1-.7-7.9A7 7 0 0 1 19 9a4.5 4.5 0 0 1-1 8.9h-1M9 14h6v6H9z"/></svg>' })}</template>
<div class="settings-form-stack">
${settingsFormGroup({ title: '项目云电脑', body: '<section aria-label="已绑定云电脑"><div id="resources"></div></section>' })}
${settingsFormGroup({ title: '云电脑动作', titleId: 'cloud-action-title', footnote: '创建、启停或删除均以电脑与供应商的实际结果为准。', body: `<form id="form"><fieldset id="fields" class="cloud-fields">
<label class="settings-form-row"><span>供应商</span><select id="provider"></select></label>
<label class="settings-form-row"><span>动作</span><select id="action"><option value="create">创建云电脑（会产生供应商费用）</option><option value="start">启动原云电脑</option><option value="stop">停止原云电脑并保留磁盘</option><option value="delete">删除原云电脑及磁盘数据</option></select></label>
<label id="ttl-label" class="settings-form-row"><span>最长开机时间（秒，300–28800）</span><input id="ttl" type="number" min="300" max="28800" step="1" value="28800"></label>
<div class="actions"><button id="preview" type="submit">预览具体动作</button></div></fieldset></form><section id="preview-body"></section>`, footer: '<div class="actions" hidden><button id="apply" class="primary" type="button" disabled>采用所列动作</button></div>' })}
${settingsFormGroup({ body: recoveryMarkup })}
${settingsFormGroup({ title: '操作记录', body: '<section id="operations" aria-label="云电脑操作记录"></section>' })}
</div></main></div><script nonce="${nonce}">${script}</script></body></html>`;}
const script=String.raw`
'use strict';
const el=id=>document.getElementById(id),prefix='/cloud-computers';let token=sessionStorage.getItem('kada-cloud-computers')||'',state,accepted,busy=false,sequence=0,recoveryAccepted,recoverySequence=0;
const labels={create:'创建',start:'启动',stop:'停止',delete:'删除',pending:'待处理',unknown:'结果未确认',complete:'原动作已记录',refused:'供应商已拒绝',running:'运行中',stopped:'已停止',failed:'未完成',cancelled:'恢复已停止'};
function notice(text,error=false){el('notice').textContent=text;el('notice').classList.toggle('error',error);}
function node(tag,text,parent){const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(parent)parent.append(item);return item;}
function button(parent,text,run){let actions=parent;if(parent.tagName==='ARTICLE'){actions=parent.querySelector(':scope > .actions')||node('div',undefined,parent);actions.className='actions';}const item=node('button',text,actions);item.type='button';item.addEventListener('click',()=>Promise.resolve().then(run).catch(error=>notice(error.message,true)));return item;}
function badge(parent,status){const item=node('span',labels[status]||status,parent);item.className='settings-badge';item.dataset.status=status;}
async function api(path,body){const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(path.includes('/recovery/')?190000:path.endsWith('/viewer-link')||path.endsWith('/inventory')?100000:60000)});const value=await response.json();if(!response.ok){const error=new Error(value.error||'操作未完成');error.status=response.status;throw error;}return value;}
function key(){return 'kada-cloud-action:'+state.workspace;}
function invalidate(){sequence++;accepted=undefined;el('apply').disabled=true;el('apply').parentElement.hidden=true;el('ttl-label').hidden=el('action').value!=='create';el('ttl').disabled=el('action').value!=='create';}
async function refresh(){if(busy)return;state=await api('/state');el('project').textContent=state.workspace.split(/[\\/]/).filter(Boolean).at(-1)||state.workspace;el('project').title=state.workspace;const selected=el('provider').value;el('provider').replaceChildren();for(const provider of state.providers){const option=node('option',provider.name+' · '+(provider.credentialAvailable?'凭据变量已配置':'凭据变量未配置'),el('provider'));option.value=provider.id;}if(state.providers.some(row=>row.id===selected))el('provider').value=selected;
  el('resources').replaceChildren();for(const resource of state.resources){const box=node('article',undefined,el('resources'));badge(node('h3',resource.provider,box),resource.machine.state);node('p',resource.machine.id+' · '+resource.machine.name,box);
    const connected=state.desktopConnections.find(row=>row.profile===resource.desktop.profile)?.status;node('p','助手电脑配置：'+resource.desktop.profile+' · '+(connected?.connected?'已连接':resource.desktop.enabled?'原配置待接回':'未连接'),box);
    if(resource.desktop.humanHeld&&!connected?.connected)node('p','原人工接管尚未回交。重连同一电脑配置后，再明确交回助手。',box);
    button(box,resource.desktop.enabled?'断开助手桌面连接':'将原桌面连接给本项目助手',()=>desktop(resource));
    if(resource.desktop.capabilities!=='workspace')button(box,'另行启用云终端与文件传输（新会话）',()=>desktop(resource,'workspace'));
    if(connected?.connected)button(box,connected.mode==='user'?'交回助手控制':'暂停助手的桌面操作',()=>desktopControl(resource,connected.mode==='user'?'return':'takeover'));
    if(connected?.connected&&state.viewerAvailable)button(box,'接管并打开远程画面',()=>openViewer(resource));
    if(resource.desktop.enabled)node('p','新会话可在助手设置里选择此配置，或使用 chat --browser-profile '+resource.desktop.profile+'。当前范围：'+(resource.desktop.capabilities==='workspace'?'桌面、云终端和双向文件传输':'原九项桌面工具')+'。旧会话不自动增加工具；远程画面先接管同一电脑，关闭后再交回助手。',box);
  }
  if(!state.resources.length){const empty=el('cloud-empty-template').content.firstElementChild.cloneNode(true);if(!state.providers.length)empty.querySelector('p').textContent='先在设置中配置供应商账号，再连接云电脑。';el('resources').append(empty);}
  el('operations').closest('.settings-group').hidden=!state.operations.length&&!state.work.length;
  renderRecovery();
  el('operations').replaceChildren();const operations=node('section',undefined,el('operations'));operations.className='cloud-records';node('h2','原动作记录',operations);if(!state.operations.length)node('p','暂无云电脑动作记录。预览不会向供应商发送动作。',operations);for(const operation of [...state.operations].reverse()){const box=node('article',undefined,operations);badge(node('h3',labels[operation.action],box),operation.status);node('pre',operation.id,box);if(operation.error)node('p',operation.error,box);if(operation.expectedId)node('p','原目标：'+operation.expectedId,box);if(operation.accountId)node('p','原记录账号：'+operation.accountId,box);if(operation.api)node('p','原接口：'+operation.api,box);const recovery=state.recoveries.find(row=>row.id===operation.recovery);if(operation.recoveryDisposition)node('p','原事实保留；后续处理：'+operation.recoveryDisposition+' · '+operation.recovery,box);else if(recovery&&['pending','unknown'].includes(recovery.status))node('p','请在原恢复记录继续：'+recovery.id,box);else if(['pending','unknown'].includes(operation.status))button(box,'继续原动作 / 读取原结果',()=>resume(operation.id));}
  const workRecords=node('section',undefined,el('operations'));workRecords.className='cloud-records';node('h2','云终端与文件记录',workRecords);if(!state.work.length)node('p','暂无云终端或文件传输记录。',workRecords);for(const work of [...state.work].reverse()){const box=node('article',undefined,workRecords);badge(node('h3',work.kind,box),work.state);node('pre',work.id+' · '+work.machineId,box);if(work.error)node('p',work.error,box);if(work.result)node('pre',JSON.stringify(work.result,null,2),box);if(work.file)node('pre',JSON.stringify(work.file,null,2),box);if(work.kind==='exec'&&['running','unknown'].includes(work.state))button(box,'读取同一原进程',async()=>{await api('/work/'+work.id+'/status',{});await refresh();notice('已读取原记录；未知或运行中不表示完成。');});}
  const saved=sessionStorage.getItem(key());if(saved){const body=JSON.parse(saved),known=state.operations.find(row=>row.requestId===body.requestId);if(known){sessionStorage.removeItem(key());if(['pending','unknown'].includes(known.status))notice('原动作已受理，请在原记录继续。');}else{el('fields').disabled=true;button(el('operations'),'重试原未知请求',()=>apply(body));}}
}
async function apply(body){if(busy)return;sessionStorage.setItem(key(),JSON.stringify(body));busy=true;el('fields').disabled=true;el('apply').disabled=true;try{const result=await api('/apply',body);sessionStorage.removeItem(key());notice(labels[result.status]+(result.error?'：'+result.error:''),result.status!=='complete');}catch(error){notice(error.message,true);if(error.status&&error.status<500)try{const fresh=await api('/state');if(!fresh.operations.some(row=>row.requestId===body.requestId))sessionStorage.removeItem(key());}catch(readError){notice('原请求结果仍未确认，请保留原请求。'+readError.message,true);}}finally{busy=false;invalidate();await refresh();if(!sessionStorage.getItem(key()))el('fields').disabled=false;}}
async function resume(id){if(busy)return;busy=true;try{const result=await api('/operations/'+id+'/resume',{});notice(labels[result.status]+(result.error?'：'+result.error:''),result.status!=='complete');}finally{busy=false;invalidate();await refresh();}}
async function desktop(resource,capabilities){if(busy)return;busy=true;try{await api('/providers/'+resource.provider+'/desktop',{enabled:capabilities?true:!resource.desktop.enabled,revision:resource.revision,machineId:resource.machine.id,...(capabilities?{capabilities}:{})});notice(capabilities?'原云终端与文件能力已明确连接；请用新会话或新助手版本采用，旧工具范围不扩展。':resource.desktop.enabled?'原桌面已断开；云电脑仍保留。':'原云桌面已连接给本项目；未启动新电脑或改变旧会话。');}finally{busy=false;invalidate();await refresh();}}
async function desktopControl(resource,action){if(busy)return;busy=true;try{await api('/providers/'+resource.provider+'/control',{action,machineId:resource.machine.id});notice(action==='takeover'?'助手已暂停桌面操作。要进入画面，请先交回这次单独暂停，再用接管并打开远程画面。':'原画面连接已关闭，控制已交回原助手；它须重新获取租约并截图。');}finally{busy=false;invalidate();await refresh();}}
async function openViewer(resource){if(busy)return;const tab=window.open('about:blank','_blank');if(!tab){notice('请允许打开本机远程画面窗口后重试。',true);return;}tab.opener=null;const slot='kada-cloud-viewer-open:'+state.workspace+':'+resource.provider,raw=sessionStorage.getItem(slot),input=raw?JSON.parse(raw):{requestId:crypto.randomUUID(),machineId:resource.machine.id,revision:resource.revision};sessionStorage.setItem(slot,JSON.stringify(input));busy=true;try{const result=await api('/providers/'+resource.provider+'/viewer-link',input);if(!result.url){tab.close();notice(result.error||'原接管已结束，或画面已经在原窗口打开。',true);}else if(tab.closed){const closed=await api('/viewers/'+result.id+'/close',{});notice(closed.held?'原窗口已关闭，回交尚未确认，请从项目处理。':'原窗口已关闭，原接管已回交。',closed.held);}else{tab.location.replace(result.url);notice('原电脑画面已打开；助手保持暂停，完成后从画面交回控制。');}sessionStorage.removeItem(slot);}catch(error){tab.close();notice('接管结果未确认，请保留原请求重试。'+error.message,true);}finally{busy=false;invalidate();await refresh();}}
const recoveryNames={rebind:'同一电脑账号重绑','adopt-create':'原创建认领',reconcile:'原生命周期对账','release-local':'仅解除本机引用',cancelled:'恢复已停止'};
function recoveryKey(){return 'kada-cloud-recovery:'+state.workspace;}
function recoveryChanged(){recoverySequence++;recoveryAccepted=undefined;el('recovery-apply').disabled=true;const kind=el('recovery-kind').value,provider=el('recovery-provider').value,resource=state.resources.find(row=>row.provider===provider),releaseBound=kind==='release-local'&&!!resource,select=el('recovery-operation'),selected=select.value;select.replaceChildren();
  for(const operation of state.operations.filter(row=>row.provider===provider&&(!row.recoveryDisposition||kind==='adopt-create'&&row.expectedId)&&(kind==='adopt-create'?row.action==='create':kind==='reconcile'?row.action!=='create'&&['pending','unknown'].includes(row.status):true))){const option=node('option',operation.action+' · '+operation.status+' · '+operation.id,select);option.value=operation.id;}if([...select.options].some(option=>option.value===selected))select.value=selected;
  for(const [label,ids,show]of [['recovery-operation-label',['recovery-operation'],kind!=='rebind'&&!releaseBound],['recovery-machine-label',['recovery-machine'],kind==='rebind'||kind==='adopt-create'||releaseBound],['recovery-unproved-label',['recovery-unproved'],kind==='adopt-create'],['recovery-release-label',['recovery-release'],kind==='release-local'],['recovery-reason-label',['recovery-reason'],kind==='release-local']]){el(label).hidden=!show;ids.forEach(id=>el(id).disabled=!show);}
  el('recovery-machine').readOnly=kind==='rebind'||releaseBound;el('recovery-machine').required=kind==='rebind'||kind==='adopt-create'||releaseBound;if(kind==='rebind'||releaseBound)el('recovery-machine').value=resource?.machine.id||'';el('recovery-release').required=kind==='release-local';el('recovery-reason').required=kind==='release-local';
}
function renderRecovery(){const selected=el('recovery-provider').value;el('recovery-provider').replaceChildren();const providers=new Map(state.providers.map(row=>[row.id,row.name]));for(const row of [...state.resources,...state.operations])if(!providers.has(row.provider))providers.set(row.provider,row.provider+'（原记录，当前未配置）');for(const [id,name]of providers){const option=node('option',name,el('recovery-provider'));option.value=id;}if(providers.has(selected))el('recovery-provider').value=selected;recoveryChanged();
  const records=el('recovery-records');records.replaceChildren();node('h3','原恢复记录',records);if(!state.recoveries.length)node('p','暂无账号重绑或原请求找回记录。',records);for(const row of [...state.recoveries].reverse()){const box=node('article',undefined,records);badge(node('h4',recoveryNames[row.kind],box),row.status);node('pre',row.id,box);if(row.error)node('p',row.error,box);if(row.target)node('p','原电脑：'+row.target.id+' · '+row.target.name,box);if(row.input.kind==='release-local')node('p','仅处理本机引用。云端存在、计费或原动作结果仍可能未知。',box);if(['pending','unknown'].includes(row.status)){button(box,'继续同一恢复',()=>recoveryControl(row.id,'resume'));button(box,'停止恢复，保留原请求栅栏',()=>recoveryControl(row.id,'stop'));}}
  const saved=sessionStorage.getItem(recoveryKey());el('recovery-fields').disabled=!!saved;if(saved){const body=JSON.parse(saved),known=state.recoveries.find(row=>row.requestId===body.requestId);if(known){sessionStorage.removeItem(recoveryKey());el('recovery-fields').disabled=false;}else button(records,'重试原未知恢复请求',()=>applyRecovery(body));}
}
async function recoveryControl(id,action){if(busy)return;busy=true;try{const row=await api('/recoveries/'+id+'/'+action,{});notice((labels[row.status]||recoveryNames[row.status]||row.status)+(row.error?'：'+row.error:''),row.status!=='complete'&&row.status!=='cancelled');}finally{busy=false;invalidate();await refresh();}}
async function applyRecovery(body){if(busy)return;sessionStorage.setItem(recoveryKey(),JSON.stringify(body));busy=true;el('recovery-fields').disabled=true;el('recovery-apply').disabled=true;try{const row=await api('/recovery/apply',body);sessionStorage.removeItem(recoveryKey());notice((labels[row.status]||row.status)+(row.error?'：'+row.error:''),row.status!=='complete');}catch(error){notice(error.message,true);if(error.status&&error.status<500)try{const fresh=await api('/state');if(!fresh.recoveries.some(row=>row.requestId===body.requestId))sessionStorage.removeItem(recoveryKey());}catch(readError){notice('原恢复请求结果未确认，请保留原请求。'+readError.message,true);}}finally{busy=false;invalidate();await refresh();}}
for(const id of ['recovery-provider','recovery-kind','recovery-operation','recovery-machine','recovery-unproved','recovery-release','recovery-reason'])el(id).addEventListener('change',recoveryChanged);
el('recovery-inventory').addEventListener('click',async()=>{if(busy)return;const provider=el('recovery-provider').value;busy=true;try{const value=await api('/providers/'+provider+'/inventory',{}),panel=el('recovery-inventory-body');panel.replaceChildren();node('h3','当前账号：'+(value.account.displayName||value.account.login||value.account.id),panel);node('p','账号 ID：'+(value.account.id||'供应商未报告稳定 ID')+' · '+value.api,panel);const select=node('select',undefined,panel);select.size=8;select.setAttribute('aria-label','当前账号原电脑库存');for(const entry of value.machines){const option=node('option',entry.machine.id+' · '+(entry.machine.name||'未命名')+' · '+entry.machine.state+(entry.claimedElsewhere?' · 其他项目已占用':''),select);option.value=entry.machine.id;option.disabled=entry.claimedElsewhere;}button(panel,'将选中 ID 填入原创建认领',()=>{if(el('recovery-kind').value!=='adopt-create'||el('recovery-provider').value!==provider){notice('请先选择同一供应商的原创建认领；当前原目标不会自动更改。',true);return;}const entry=value.machines.find(row=>row.machine.id===select.value&&!row.claimedElsewhere);if(!entry)return;el('recovery-machine').value=entry.machine.id;recoveryChanged();});notice('已读取当前账号库存；尚未认领、重命名或创建任何电脑。');}catch(error){notice(error.message,true);}finally{busy=false;}});
el('recovery-form').addEventListener('submit',async event=>{event.preventDefault();if(busy||sessionStorage.getItem(recoveryKey()))return;const kind=el('recovery-kind').value,releaseBound=kind==='release-local'&&state.resources.some(row=>row.provider===el('recovery-provider').value),input={kind,provider:el('recovery-provider').value,...(kind==='rebind'||kind==='adopt-create'||releaseBound?{machineId:el('recovery-machine').value}:{}),...(kind!=='rebind'&&!releaseBound?{operationId:el('recovery-operation').value}:{}),...(kind==='adopt-create'&&el('recovery-unproved').checked?{confirmUnproven:true}:{}),...(kind==='release-local'?{acknowledgeUnconfirmed:el('recovery-release').checked,reason:el('recovery-reason').value}:{})},version=++recoverySequence;el('recovery-preview').disabled=true;el('recovery-apply').disabled=true;try{const value=await api('/recovery/preview',input);if(version!==recoverySequence)return;recoveryAccepted=value;const panel=el('recovery-preview-body');panel.replaceChildren();node('h3',recoveryNames[kind]+'具体计划',panel);node('p',value.effects,panel);node('pre',JSON.stringify({account:value.account,before:value.before,target:value.target,proof:value.proof,rename:value.rename,operationId:value.operationId},null,2),panel);el('recovery-apply').disabled=false;notice('尚未采用所列恢复；新连接和旧任务权限不会自动开启。');}catch(error){notice(error.message,true);}finally{el('recovery-preview').disabled=false;}});
el('recovery-apply').addEventListener('click',()=>{if(recoveryAccepted&&!busy)void applyRecovery({input:recoveryAccepted.input,revision:recoveryAccepted.revision,previewDigest:recoveryAccepted.previewDigest,requestId:crypto.randomUUID()});});
for(const id of ['provider','action','ttl'])el(id).addEventListener('change',invalidate);
el('form').addEventListener('submit',async event=>{event.preventDefault();if(busy)return;const version=++sequence,input={provider:el('provider').value,action:el('action').value,...(el('action').value==='create'?{ttlSeconds:Number(el('ttl').value)}:{})};el('preview').disabled=true;el('apply').disabled=true;try{const result=await api('/preview',input);if(version!==sequence)return;accepted=result;el('preview-body').replaceChildren();node('h2',labels[input.action]+'具体计划',el('preview-body'));node('p',result.effects,el('preview-body'));node('pre',JSON.stringify({provider:input.provider,input:result.input,target:result.target,activeWork:result.activeWork},null,2),el('preview-body'));el('apply').disabled=false;el('apply').parentElement.hidden=false;notice('尚未向供应商发送所列动作。');}catch(error){notice(error.message,true);}finally{el('preview').disabled=false;}});
el('apply').addEventListener('click',()=>{if(accepted&&!busy)void apply({...accepted.input,revision:accepted.revision,previewDigest:accepted.previewDigest,requestId:crypto.randomUUID()});});

(async()=>{if(location.hash){const value=await api('/session',{ticket:location.hash.slice(1)});token=value.token;sessionStorage.setItem('kada-cloud-computers',token);history.replaceState(null,'',location.pathname);}if(!token)throw new Error('请从当前项目工作台打开云电脑。');await refresh();})().catch(error=>notice(error.message,true));
`;
