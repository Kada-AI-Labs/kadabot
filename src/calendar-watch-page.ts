import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

// Official Calendar channel lifecycle on the existing owner ticket/intent UI; no provider setup service.
// Sources and native adaptation: third_party/GoogleApis/CALENDAR-WATCH-SOURCES.json.
export function calendarWatchDocument(nonce:string){return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>日历推送 · Kada</title><style>${kadaWebTheme}${workspaceSettingsStyle}
section, form, fieldset { min-width: 0; }
.settings-shell .settings-window { background: var(--inspector-bg); }
.watch-page { display: grid; gap: 14px; }
.watch-page .c1-hero, .watch-page .c1-footer, .watch-page .actions { flex-wrap: wrap; }
.watch-page #notice:not(:empty), .watch-page #pending:not([hidden]) { margin: 0; }
.watch-page .layout { min-height: min(580px, 70dvh); }
.settings-management .watch-page .layout > nav { gap: 0; padding: 8px; }
.settings-management .watch-page .layout > nav .c1-row { display: flex; min-height: 52px; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: transparent; box-shadow: none; }
.settings-management .watch-page .layout > nav .c1-row:last-child { border-bottom: 0; }
.settings-management .watch-page .layout > nav .c1-row:is(:hover,[aria-current=true]) { border-radius: 8px; background: var(--brand-soft); color: var(--brand-ink); }
.watch-page .layout > section > .settings-empty:only-child { min-height: min(440px, 55dvh); }
.watch-page #detail > h2 { margin: 0 0 14px; }
.watch-form { margin: 0; padding: 0; border: 0; background: transparent; }
.watch-form > .c1-surface > div:empty { display: none; }
.watch-form > .c1-surface > div:not(.c1-row) > p { margin: 8px 16px; }
.watch-form > .c1-surface > p { margin: 0; padding: 10px 16px; }
.watch-form .c1-row:has(textarea) { align-items: start; }
.watch-form .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: min(52%, 22rem); min-width: 0; box-sizing: border-box; }
.settings-management .watch-form .c1-row.check { gap: 16px; }
.watch-form .c1-row-copy { font-size: 13px; }
.watch-form textarea { min-height: 6rem; }
.watch-form .c1-footer { justify-content: flex-end; margin-bottom: 12px; }
.watch-actions { margin: 14px 0 0; padding: 0; }
.watch-page :is(p,summary,.c1-row-copy) { overflow-wrap: anywhere; }
.watch-page details { margin: 12px 0; }
.watch-page .actions { display: flex; gap: 8px; }
.muted { color: var(--muted); }
[hidden] { display: none !important; }
@media (max-width: 520px) {
  .watch-form .c1-row:has(:is(select,textarea,input:not([type=checkbox]))) { align-items: stretch; flex-direction: column; gap: 6px; }
  .watch-form .c1-row > :is(input:not([type=checkbox]),select,textarea) { width: 100%; }
}
</style></head><body class="kada-desktop kada-controls light-workspace workspace-settings settings-management product-ui settings-shell">${settingsProductRailMarkup({ panel: 'calendarWatches' })}<main class="kada-window settings-window"><header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>日历推送</h1><p id="project" class="muted"></p></header><div class="settings-content"><div class="watch-page">
  <header class="c1-hero">
    <div class="c1-hero-main"><span class="c1-hero-icon" aria-hidden="true">▦</span><div class="c1-hero-copy"><h2 class="c1-hero-title">日历推送<span id="watch-dot" class="c1-dot" role="img" title="读取中" aria-label="读取中"></span></h2><p id="watch-overview" class="c1-hero-meta" aria-live="polite">读取中…</p></div></div>
    <button id="reload" type="button">刷新</button>
  </header>
  <p id="notice" role="status" aria-live="polite"></p><section id="pending" hidden></section><div class="layout"><nav id="watches" aria-label="本项目日历通知"></nav><section id="detail"><div class="settings-empty"><span class="settings-empty-icon" aria-hidden="true">▦</span><strong>选择日历通知</strong><p>也可登记新的通知来源。</p></div></section></div>
  <footer class="c1-footer">
    <div class="actions"><button id="profiles" type="button" disabled>已配置来源</button><button id="rule" type="button" disabled>创建事件任务</button></div>
    <button id="new" class="primary" type="button" disabled>登记日历通知</button>
  </footer>
</div></div></main><script nonce="${nonce}">${settingsSidebarScript}${calendarWatchScript}</script></body></html>`;}
const calendarWatchScript=String.raw`
const prefix='/calendar-watches',byId=id=>document.getElementById(id),uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/,states={registering:'正在登记',active:'已登记',paused:'本机暂停',renewing:'正在续期',stopping:'正在停止',unknown:'原效果未知',error:'请求被拒绝',outdated:'原来源或任务变化','resync-required':'原同步游标过期',stopped:'原通道已停止'};
let token=sessionStorage.getItem('kada-calendar-watch-session')||'',state,journal,slot,stored,busy=false,healthy=true,editing=false,current=null;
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
    control.className = 'c1-row';
    control.dataset.id = row.id;
    const copy = el('span', undefined, control);
    copy.className = 'c1-row-copy';
    el('strong', row.name, copy);
    el('small', row.account, copy);
    control.append(stateDot(row.state));
  }
  const active = state.watches.filter(row => row.state === 'active').length;
  const problem = state.watches.find(row => statusTone(row.state) === 'error') ||
    state.watches.find(row => statusTone(row.state) === 'warn');
  const overview = byId('watch-overview');
  overview.textContent = state.problem ? '读取异常' :
    state.watches.length ? active + ' 项已登记 · 共 ' + state.watches.length + ' 项' : '暂无通知';
  const dot = byId('watch-dot');
  dot.dataset.state = state.problem ? 'error' : problem ? statusTone(problem.state) : active ? 'ready' : 'idle';
  dot.title = state.problem || (problem && (states[problem.state] || problem.state)) || overview.textContent;
  dot.setAttribute('aria-label', dot.title);
}
function setting(parent, title, value) {
  const row = el('div', undefined, parent);
  row.className = 'c1-row';
  const copy = el('div', undefined, row);
  copy.className = 'c1-row-copy';
  el('strong', title, copy);
  el('small', value, copy);
  return row;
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
function form(parent,title,submit,work){el('h2',title,parent);const node=el('form',undefined,parent),fieldset=el('fieldset',undefined,node),fields=el('div',undefined,fieldset);fieldset.className='watch-form';fields.className='c1-surface';node.addEventListener('submit',event=>{event.preventDefault();if(busy||!healthy||journal.pending)return;Promise.resolve().then(work).catch(error=>notice(error.message,true));});return {fields,submit(){const footer=el('div',undefined,fieldset);footer.className='c1-footer';const node=el('button',submit,footer);node.type='submit';node.className='primary';lock();}};}
function lock(){for(const node of byId('detail').querySelectorAll('fieldset'))node.disabled=busy||!healthy||!!journal?.pending;for(const id of ['new','rule','profiles'])byId(id).disabled=busy||!healthy||!!journal?.pending;byId('reload').disabled=busy||editing;for(const node of byId('watches').querySelectorAll('button'))node.disabled=busy;}
async function api(path,body){const response=await fetch(prefix+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(45000)});const value=await response.json();if(!response.ok)throw new Error(value.error||'原操作未完成');return value;}
function valid(intent){return intent&&intent.workspace===state.workspace&&['rule','save','enabled','renew','stop'].includes(intent.kind)&&uuid.test(intent.body?.requestId)&&typeof intent.fingerprint==='string'&&(intent.kind==='rule'?intent.path==='/rules':intent.kind==='save'?intent.path==='/watches':new RegExp('^/watches/[a-f0-9-]{36}/'+intent.kind+'$').test(intent.path));}
function restore(){slot='kada-calendar-watch-intent:'+state.workspace;stored=sessionStorage.getItem(slot);journal={version:1,pending:null,last:null,intents:{}};if(!stored)return;try{const value=JSON.parse(stored);if(value.version!==1||!value.intents||typeof value.intents!=='object'||Array.isArray(value.intents)||value.pending&&!valid(value.pending)||value.last&&!valid(value.last)||Object.entries(value.intents).some(([key,row])=>!valid(row)||key!==row.fingerprint))throw new Error();journal=value;}catch{healthy=false;notice('原浏览器记录不可读；保留记录并停止新写入。',true);}}
function persist(){if(!healthy)throw new Error('原记录不可用。');if(sessionStorage.getItem(slot)!==stored){healthy=false;throw new Error('原记录已被其他页面改变，保留输入并停止写入。');}stored=JSON.stringify(journal);sessionStorage.setItem(slot,stored);}
function pendingView(){const panel=byId('pending');panel.replaceChildren();const intent=journal?.pending;panel.hidden=!intent;if(intent){el('h2','原请求结果待确认',panel);el('p',intent.title+' · '+intent.body.requestId,panel);button(panel,'读取原回执',()=>settle(intent)).disabled=busy;button(panel,'明确续办原内容',()=>send(intent)).disabled=busy;button(panel,'仅结束本机等待',()=>{if(busy)return;journal.last=intent;journal.pending=null;persist();editing=false;pendingView();refresh(true).catch(error=>notice(error.message,true));}).disabled=busy;el('p','未知登记不会盲目重发；若无法恢复，可明确停止原通道。结束本机等待不会撤销远端效果。',panel);}lock();}
function intent(kind,path,fields,title){const fingerprint=serial([state.workspace,kind,path,fields]);if(journal.intents[fingerprint])return journal.intents[fingerprint];if(Object.keys(journal.intents).length>=256)throw new Error('原未决意图已到上限，先确认旧记录。');const next={kind,path,workspace:state.workspace,fingerprint,title,body:{...fields,requestId:crypto.randomUUID()}};journal.intents[fingerprint]=next;persist();return next;}
function validResult(original,result){if(!result||!Number.isSafeInteger(result.revision))return false;if(original.kind==='rule')return result.recorded===true&&result.revision===1&&typeof result.id==='string'&&result.id.startsWith('calendar-watch-rule-');return uuid.test(result.id)&&typeof result.state==='string'&&typeof result.enabled==='boolean'&&(original.kind==='save'?result.revision===1:result.id===original.path.split('/')[2]&&result.revision===original.body.revision+1);}
async function finish(original,result){if(!validResult(original,result)||journal.pending?.body.requestId!==original.body.requestId)throw new Error('原结果不匹配，不能清除另一个请求。');journal.last=original;journal.pending=null;if(journal.intents[original.fingerprint]?.body.requestId===original.body.requestId)delete journal.intents[original.fingerprint];persist();busy=false;editing=false;current=original.kind==='rule'?null:result.id;pendingView();await refresh(true);notice(original.title+'已由原记录确认。实际任务结果另行读取。');}
async function receipt(original){if(original.kind==='rule'){const value=await api('/rules/receipt',original.body);if(value.kind!=='rule'||value.requestId!==original.body.requestId)throw new Error('原规则回执身份不同。');return value;}const value=await api('/operations/'+encodeURIComponent(original.body.requestId));if(value.operation&&(value.operation.kind!==original.kind||original.kind!=='save'&&value.operation.watchId!==original.path.split('/')[2]))throw new Error('原通道回执身份不同。');return value;}
async function settle(original){if(busy)return;busy=true;pendingView();try{const value=await receipt(original);if(value.result)await finish(original,value.result);else notice(value.operation?.state==='failed'?'原请求已被拒绝。输入及原编号保留，可结束本机等待后明确处理。':'尚无确认完成的原结果，保留同一请求。');}catch(error){notice(error.message,true);}finally{busy=false;pendingView();}}
async function send(original){if(busy||!healthy)return;if(journal.pending&&journal.pending.body.requestId!==original.body.requestId)throw new Error('先处理原请求。');journal.pending=original;persist();busy=true;pendingView();try{const value=await api(original.path,original.body);if(original.kind==='rule'&&(value.kind!=='rule'||value.requestId!==original.body.requestId))throw new Error('原规则响应身份不同。');await finish(original,original.kind==='rule'?value.result:value);}catch(error){notice(error.message+'；原命令和编号仍保留。',true);}finally{busy=false;pendingView();}}
function mutate(kind,path,fields,title){return send(intent(kind,path,fields,title));}
function configured(parent,profile){el('p','账号：'+profile.account,parent);el('p','准确日历 ID：'+profile.calendarId,parent);el('p','回调：'+profile.callbackUrl,parent);el('p','请求通道期限：'+profile.channelMinutes+' 分钟，实际期限由 Google 返回。',parent);}
function profiles(){if(busy||journal.pending)return;editing=false;current=null;selectWatch(null);const panel=byId('detail');panel.replaceChildren();el('h2','已配置日历来源',panel);for(const profile of state.profiles){const box=el('details',undefined,panel);el('summary',profile.id+' · '+profile.account,box);configured(box,profile);}if(!state.profiles.length)el('p','先在宿主配置 calendarWatches、原 OAuth 账号、日历 ID、HTTPS 回调和独立通道密钥。页面不会创建账号、云端应用或读取凭据。',panel);lock();}
function createWatch(){if(busy||journal.pending)return;editing=true;current=null;selectWatch(null);const panel=byId('detail');panel.replaceChildren();let profile,rule,name,ack;const f=form(panel,'登记本项目日历通知','明确登记通知通道',()=>{const source=state.profiles.find(row=>row.id===profile.value),selected=state.rules.find(row=>row.id===rule.value);if(!source||!selected||selected.status!=='scheduled'||selected.event?.equals?.profileId!==source.id)throw new Error('选择同一来源当前已安排的原规则。');if(!ack.checked)return;return mutate('save','/watches',{name:name.value.trim(),profileId:source.id,routineId:selected.id,routineRevision:selected.revision,acknowledgeChannelLifecycle:true},'登记日历通知');});name=field(f.fields,'本机名称');name.maxLength=80;name.required=true;profile=select(f.fields,'原日历来源',[{id:'',label:'选择来源'},...state.profiles.map(row=>({id:row.id,label:row.id+' · '+row.calendarId}))]);profile.required=true;rule=select(f.fields,'原生事件任务',[{id:'',label:'选择规则'},...state.rules.filter(row=>row.status==='scheduled').map(row=>({id:row.id,label:row.objective.slice(0,80)+' · r'+row.revision}))]);rule.required=true;ack=check(f.fields,'我授权登记、按原期限续期并清理本机旧通知通道。首次同步只建立未来变化基准，不执行已有历史日程，也不修补之前丢失的事件。');f.submit();button(panel,'返回来源',profiles);}
function createRule(){if(busy||journal.pending)return;editing=true;current=null;selectWatch(null);const panel=byId('detail');panel.replaceChildren();let profile,action,objective,assistant,cost,minutes;const f=form(panel,'创建本机日历事件任务','只保存本机规则',()=>{const fields={profileId:profile.value,action:action.value,objective:objective.value.trim()};if(fields.action==='task'){fields.budget={maxEstimatedCostUsd:Number(cost.value),maxDurationMs:Number(minutes.value)*60000};if(assistant.value){const role=state.assistants.find(row=>row.id===assistant.value);fields.assistant={id:role.id,revision:role.revision};}}return mutate('rule','/rules',fields,'创建日历事件任务');});profile=select(f.fields,'固定原日历来源',[{id:'',label:'选择来源'},...state.profiles.map(row=>({id:row.id,label:row.id+' · '+row.calendarId}))]);profile.required=true;action=select(f.fields,'事件动作',[{id:'notify',label:'仅本机通知'},{id:'task',label:'按明确预算执行任务'}]);objective=field(f.fields,'通知内容或任务目标','',true);objective.required=true;objective.maxLength=16000;const task=el('div',undefined,f.fields);assistant=select(task,'原项目助手',[{id:'',label:'项目默认'},...state.assistants.map(row=>({id:row.id,label:row.name+' · r'+row.revision}))]);cost=field(task,'每次最高估算费用（美元）','0.5');cost.type='number';cost.min='0.001';cost.max='1000';cost.step='0.001';minutes=field(task,'每次最长分钟','10');minutes.type='number';minutes.min='1';minutes.max='1440';function mode(){task.hidden=action.value!=='task';cost.required=minutes.required=action.value==='task';}action.addEventListener('change',mode);mode();el('p','事件只有原日历／事件编号、版本和变化类型，没有标题、正文或参会人。原动作审批及预算不由回调替代。',f.fields);f.submit();button(panel,'返回来源',profiles);}
function inspect(id){if(busy)return;current=id;editing=false;const row=state.watches.find(row=>row.id===id);if(!row)return;const panel=byId('detail');panel.replaceChildren();selectWatch(id);
const title=el('h2',row.name,panel);title.className='c1-hero-title';title.append(stateDot(row.state));
const settings=el('div',undefined,panel);settings.className='c1-surface';
setting(settings,'来源',row.account + ' / ' + row.calendarId);
setting(settings,'有效期与游标','到期 '+stamp(row.expiration)+' · '+(row.cursor||'尚未确认基准'));
setting(settings,'事件接收','受理 '+row.received+' · 过滤 '+row.filtered+' · 修订 '+row.revision);
setting(settings,'事件任务',row.routineId+' · r'+row.routineRevision);
if(row.problem)el('p',row.problem,panel).className='error';if(row.pending)el('p','原请求未决：'+row.pending.kind+' / '+row.pending.requestId,panel);if(row.pendingEvents)el('p','保留的原变化批次：'+row.pendingEvents+' 项待确认',panel);const channels=el('details',undefined,panel);el('summary','本机保留的原通道',channels);for(const channel of row.channels){el('p',channel.id+' · '+channel.state+' · '+stamp(channel.expiration),channels);el('p',channel.resourceId?'原资源：'+channel.resourceId:'原资源编号尚未确认，等待携带准确原通道令牌的回调。',channels);}if(row.state==='stopped'){el('p','本机原通道已确认停止，规则与历史保留。',panel);lock();return;}if(!row.currentProfile){el('p','原来源或密钥已改变，需恢复相同配置后管理；不采用另一账号。',panel);lock();return;}
const controls=el('fieldset',undefined,panel);controls.className='c1-surface watch-actions';
button(setting(controls,'本机接收','本机暂停期间保留远端通道和同步游标。'),row.enabled?'暂停':'恢复',()=>mutate('enabled','/watches/'+id+'/enabled',{revision:row.revision,enabled:!row.enabled},'修改本机接收状态'));if(row.state==='resync-required')el('p','Google 已拒绝原 sync token；不自动前移、全量重跑或宣称补齐缺口。可明确停止旧通道，再单独登记未来变化基准。',panel).className='error';for(const kind of ['renew','stop']){const box=el('details',undefined,panel);el('summary',kind==='renew'?'明确续期原来源':'停止本机原通知通道',box);let ack;const f=form(box,kind==='renew'?'续期通知通道':'撤销原通道',kind==='renew'?'确认续期':'确认停止',()=>{if(ack.checked)return mutate(kind,'/watches/'+id+'/'+kind,{revision:row.revision,acknowledgeChannelLifecycle:true},kind==='renew'?'续期原日历通知':'停止本机原日历通道');});ack=check(f.fields,kind==='renew'?'我授权创建一个新通道并清理本机旧通道，保留原同步游标；不重复未知登记请求。':'我授权按本机原 channelId/resourceId 撤销全部保留通道；不删除日程、不影响其他应用的独立通道。缺少原资源身份时结果继续待确认。');f.submit();}lock();}
async function refresh(reopen=false){if(busy)return;const next=await api('/state');state=next;if(!journal)restore();byId('project').title=state.workspace;byId('project').textContent=state.workspace.split(/[\\/]/).filter(Boolean).pop()||state.workspace;watchRoster();selectWatch(current);if(!state.watches.length)el('p','暂无通知。',byId('watches')).className='settings-list-empty';pendingView();if(reopen&&current)inspect(current);if(state.problem)notice(state.problem,true);}
byId('reload').addEventListener('click',()=>refresh(true).catch(error=>notice(error.message,true)));byId('new').addEventListener('click',createWatch);byId('rule').addEventListener('click',createRule);byId('profiles').addEventListener('click',profiles);
(async()=>{if(location.hash){const ticket=location.hash.slice(1);history.replaceState(null,'',location.pathname);token=(await api('/session',{ticket})).token;sessionStorage.setItem('kada-calendar-watch-session',token);}if(!token)throw new Error('从原工作台重新打开日历推送管理。');await refresh();})().catch(error=>notice(error.message,true));
`;
