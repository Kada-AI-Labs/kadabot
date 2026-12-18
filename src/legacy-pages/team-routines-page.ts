import { routineWatchMarkup,routineWatchScript } from '../team-routine-watch-editor.js';

export const teamRoutinesMarkup=String.raw`
<section id="routine-panel" class="team-group" aria-labelledby="routine-page-title">
<header class="group-heading"><h2 id="routine-page-title">定时日程</h2><button id="new-routine" type="button">＋ 新建日程</button></header>
<div class="routine-layout" id="routine-layout">
<div id="routine-list" class="settings-card"></div>
<div>
<section id="routine-detail" hidden><h3 id="routine-detail-title"></h3><dl id="routine-detail-facts"></dl>
  <details id="routine-actions"><summary>日程操作</summary><div id="routine-commands" class="actions"></div></details>
  <div class="actions kada-action-row"><button id="edit-routine" type="button">编辑日程</button></div>
</section>
<div id="routine-pending" class="settings-card" hidden><p id="r-pending-summary" class="muted"></p><div class="actions"><button id="r-retry" type="button">重试原保存</button><button id="r-read-request" type="button">读取原请求结果</button><button id="r-retire-request" type="button">停止继续原请求，保留已受理规则</button></div></div>
<form id="routine-form" hidden><fieldset id="routine-fields" class="settings-fields"><h3 id="routine-heading"></h3><p id="routine-version" class="muted"></p>
<div class="kada-preference"><label for="r-target">执行对象</label><div><select id="r-target"></select><p id="r-scope" class="muted"></p></div></div>
<div class="kada-preference"><label for="r-objective">工作说明</label><textarea id="r-objective" required maxlength="8000"></textarea></div>
<label class="choice"><input id="r-continuity" type="checkbox"><span>参考上次完成报告（仅同一执行对象，最多 2000 字符；不增加动作权限）</span></label>
<div id="r-input-group" hidden><label for="r-input-mode">流程输入</label><select id="r-input-mode"><option value="text">使用工作说明文本</option><option value="json">JSON 对象</option></select><label for="r-input" id="r-input-label" hidden>每次运行的 JSON 对象<textarea id="r-input"></textarea></label></div>
<div class="kada-preference"><label for="r-kind">何时运行</label><select id="r-kind"><option value="daily">每日</option><option value="weekly">每周</option><option value="once">单次</option><option value="interval">固定间隔</option><option value="cron">Cron</option><option value="webhook">应用事件 / Webhook</option><option value="message">新会话消息</option><option value="keep">保留原触发设置</option></select></div>
<div id="r-webhook-group" hidden><label for="r-event-type">已选应用事件类型<input id="r-event-type" maxlength="120"></label><label for="r-event-equals">需要精确匹配的交付字段（JSON 对象，至少一项）<textarea id="r-event-equals" placeholder='{"objectId":"所选对象"}'></textarea></label><p class="muted">保存原规则不会连接账号；随后在应用事件订阅页选择此规则，或配置原签名 Webhook。</p></div>
<div id="r-message-group" hidden><label for="r-message-source">监听原会话<select id="r-message-source"></select></label><label for="r-message-keyword">消息包含的关键词<input id="r-message-keyword" maxlength="200"></label><p class="muted">仅监听绑定之后的新用户消息，不回放旧消息，不监听模型回复、自动报告或受保护登录/凭据答复。</p></div>
<p id="r-trigger-declaration" class="muted"></p>
<p id="r-original" class="muted" hidden></p><div class="row"><label for="r-time" id="r-time-label">时间<input id="r-time" type="time"></label><label for="r-weekday" id="r-weekday-label" hidden>星期<select id="r-weekday"><option value="1">周一</option><option value="2">周二</option><option value="3">周三</option><option value="4">周四</option><option value="5">周五</option><option value="6">周六</option><option value="0">周日</option></select></label></div>
<label for="r-at" id="r-once-label" hidden>运行时间（浏览器本地时区）<input id="r-at" type="datetime-local"></label>
<div id="r-interval-group" hidden><label for="r-every">间隔（分钟）<input id="r-every" type="number" min="1" step="1"></label><label for="r-anchor">首次时间（浏览器本地时区）<input id="r-anchor" type="datetime-local"></label></div>
<label for="r-cron" id="r-cron-label" hidden>Cron 表达式<input id="r-cron" placeholder="0 9 * * 1-5"></label><label for="r-zone" id="r-zone-label">IANA 时区<input id="r-zone"></label><p id="r-local-zone" class="muted"></p>
${routineWatchMarkup}
<div class="row"><label for="r-cost">每次费用上限（USD）<input id="r-cost" type="number" min="0.000001" step="any" required></label><label for="r-duration">每次时长上限（分钟）<input id="r-duration" type="number" min="0.01" step="any" required></label><label for="r-tokens">每次 token 上限（可选）<input id="r-tokens" type="number" min="1" step="1"></label></div>
<label id="r-scope-label" class="choice" hidden><input id="r-scope-confirm" type="checkbox"><span>允许此日程按所列原成员与项目范围重复运行；应用写入仍须逐次批准</span></label>
<p class="muted">已有触发条件会保留。团队或流程设置变化后，请重新选择执行对象并保存。</p>
<div class="kada-action-row actions"><button id="cancel-routine-edit" type="button">取消编辑</button><button type="submit" class="primary">保存日程</button></div></fieldset></form>
</div>
</div>
<div id="routine-history" class="settings-card" hidden><h3 id="routine-history-title">最近发生项</h3><div id="routine-history-rows"></div></div>
</section>`;

export const teamRoutinesScript=String.raw`
let routineEditing,routinePending,routineCommands=new Map();
let selectedRoutineId='',routineRenderKey='';
function routineIntentKey(teamId){return 'kada-team-routine-intent:'+state.workspace+':'+teamId;}
function renderRoutinePending(){el('routine-pending').hidden=!routinePending;el('r-pending-summary').textContent=routinePending?'正在核对保存结果：'+routinePending.body.objective+'。请核对后继续。':'';el('routine-fields').disabled=busy||!!routinePending;}
function clearRoutineIntent(){if(routinePending)sessionStorage.removeItem(routineIntentKey(routinePending.teamId));routinePending=undefined;renderRoutinePending();}
async function finishRoutineIntent(saved){selectedRoutineId=saved.id;routineRenderKey='';clearRoutineIntent();routineEditing=undefined;el('routine-form').hidden=true;await loadTeam();report('日程已保存，结果会回到本团队。');}
async function submitRoutineIntent(){const pending=routinePending;if(!pending)throw new Error('没有待确认的原设置。');
  try{const saved=await request(pending.path,pending.method,{...pending.body,requestId:pending.id});await finishRoutineIntent(saved);}
  catch(error){if(!pending.unknown&&error.status&&error.status<500)clearRoutineIntent();else{pending.unknown=true;sessionStorage.setItem(routineIntentKey(pending.teamId),JSON.stringify(pending));renderRoutinePending();}throw error;}
}
function routinePath(id,teamId=current.id){return '/teams/'+encodeURIComponent(teamId)+'/routines'+(id?'/'+encodeURIComponent(id):'');}
function routineScheduleText(schedule){switch(schedule.kind){case 'once':return '单次 · '+new Date(schedule.at).toLocaleString();case 'daily':return '每日 '+schedule.time+' · '+schedule.timeZone;case 'weekly':return ['周日','周一','周二','周三','周四','周五','周六'][schedule.weekday]+' '+schedule.time+' · '+schedule.timeZone;case 'interval':return '每 '+schedule.everyMinutes+' 分钟 · '+new Date(schedule.anchorAt).toLocaleString();case 'cron':return schedule.expression+' · '+schedule.timeZone;case 'event':return '原事件触发';}}
function renderRoutines(){
  const list=el('routine-list'),focused=list.contains(document.activeElement)?document.activeElement.dataset.routineControl:'';
  el('new-routine').disabled=!!routineEditing||current.control!=='active';
  const rules=[...current.routines].sort((a,b)=>(Date.parse(a.nextRunAt)||Infinity)-(Date.parse(b.nextRunAt)||Infinity));
  const selected=rules.find(rule=>rule.id===selectedRoutineId)??rules[0];
  selectedRoutineId=selected?.id||'';
  const renderKey=JSON.stringify([current.id,current.revision,current.members,current.workflows,rules,selectedRoutineId,Boolean(routineEditing)]);
  if(renderKey===routineRenderKey)return;
  routineRenderKey=renderKey;
  list.replaceChildren();
  if(!rules.length)list.append(node('p','此团队尚未安排日程。','muted'));
  for(const rule of rules){
    const row=node('article',undefined,'routine-row'),main=node('div',undefined,'routine-row-main');
    const select=node('button',undefined,'routine-select'),content=node('span');
    select.type='button';select.disabled=Boolean(routineEditing);select.dataset.routineControl=rule.id;
    const active=rule.status==='scheduled';
    content.append(node('strong',rule.objective),node('small',(active?'':routineStatus(rule)+' · ')+routineScheduleText(rule.schedule)));
    select.append(teamIcon('team-calendar'),content);
    if(rule.id===selectedRoutineId){row.dataset.selected='true';select.setAttribute('aria-current','true');}
    select.addEventListener('click',()=>{
      if(selectedRoutineId===rule.id)return;
      selectedRoutineId=rule.id;el('routine-history').hidden=true;renderRoutines();
    });
    main.append(select);
    if(rule.schedule.kind!=='once'&&(active||rule.status==='paused')){
      const toggle=actionButton(main,'',()=>routineAction(rule,active?'pause':'resume'));
      toggle.className='routine-switch';toggle.disabled=Boolean(routineEditing);
      toggle.dataset.routineControl=rule.id+'-switch';
      toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(active));toggle.setAttribute('aria-label',rule.objective);
    }
    row.append(main);list.append(row);
  }
  renderRoutineDetail(selected);
  if(focused)list.querySelector('[data-routine-control="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
}
function routineStatus(rule){return labels[rule.status]||(rule.status==='scheduled'?'已安排':rule.status);}
function renderRoutineDetail(rule){
  const detail=el('routine-detail');detail.hidden=!rule||Boolean(routineEditing);
  if(detail.hidden)return;
  el('routine-detail-title').textContent=rule.objective;
  const schedule=routineScheduleText(rule.schedule),zone=rule.schedule.timeZone;
  const workflow=rule.workflow&&current.workflows.find(item=>item.id===rule.workflow.id);
  const member=current.members.find(item=>item.id===rule.room.memberId);
  const target=rule.workflow
    ? '流程 '+(workflow?.title||'已保存的流程')
    : member?'成员 '+member.name:'原成员（已不可用）';
  const facts=el('routine-detail-facts');facts.replaceChildren();
  const rows=[['何时运行',zone?schedule.slice(0,-(' · '+zone).length):schedule],['时区',zone],['执行对象',target],
    ['费用上限','US$ '+rule.budget.maxEstimatedCostUsd+' / 次'],['时长上限',rule.budget.maxDurationMs/60000+' 分钟 / 次'],
    ['状态',routineStatus(rule)],...(rule.room.revision!==current.revision?[['执行设置','沿用保存时的团队设置']]:[])];
  if(rule.budget.maxTotalTokens!==undefined)rows.push(['Token 上限',rule.budget.maxTotalTokens]);
  if(rule.precheck)rows.push(['预检',routineWatchText(rule.precheck)]);
  if(rule.nextRunAt)rows.push(['下次运行',new Date(rule.nextRunAt).toLocaleString()]);
  for(const [label,value] of rows){
    if(value===undefined)continue;
    const row=node('div',undefined,'kada-preference');row.append(node('dt',label),node('dd',value));facts.append(row);
  }
  el('edit-routine').hidden=rule.status==='cancelled';
  const actions=el('routine-commands');actions.replaceChildren();
  if(rule.status==='scheduled')actionButton(actions,'现在执行',()=>routineAction(rule,'run'));
  if(rule.status!=='cancelled')actionButton(actions,'取消日程',()=>routineAction(rule,'cancel'));
  actionButton(actions,'发生记录',()=>loadRoutineHistory(rule));
}
async function loadRoutineHistory(rule){
  const view=await request(routinePath(rule.id));
  const records=[...new Map(view.history.map(row=>[row.id,row])).values()].reverse().slice(0,30);
  el('routine-history-title').textContent=rule.objective+' · 最近发生项';
  const list=el('routine-history-rows');list.replaceChildren();
  for(const row of records){
    const item=node('article');item.append(node('p',new Date(row.scheduledAt).toLocaleString()+' · '+routineWatchHistoryStatus(row)));
    renderRoutineWatchHistory(item,row);
    if(row.roomSummary||row.detail)item.append(node('pre',row.roomSummary||row.detail));
    list.append(item);
  }
  if(!records.length)list.append(node('p','尚无发生项。','muted'));
  el('routine-history').hidden=false;
}
async function routineAction(rule,action){const signature=JSON.stringify([rule.room.id,rule.id,rule.revision,action]);if(!routineCommands.has(signature))routineCommands.set(signature,crypto.randomUUID());await request(routinePath(rule.id,rule.room.id)+'/'+action,'POST',{revision:rule.revision,requestId:routineCommands.get(signature)});const notice=action==='run'?'已受理本次运行；实际结果见原团队记录。':'日程已'+({pause:'暂停',resume:'恢复',cancel:'取消'}[action])+'。';report(notice);try{await loadTeam();}catch(error){throw new Error(notice+' 状态读取失败，可重试原请求：'+error.message);}routineCommands.delete(signature);report(notice);}
function routineTargetChanged(){const value=el('r-target').value,flow=value.startsWith('workflow:')?routineEditing.team.workflows.find(item=>item.id===value.slice(9)):undefined;el('r-input-group').hidden=!flow?.context;el('r-input-label').hidden=!flow?.context||el('r-input-mode').value!=='json';el('r-trigger-declaration').textContent=flow?.steps[0]?.type==='trigger'?'本流程首节点声明：'+({manual:'手动',schedule:'定时',webhook:'应用事件',message:'会话消息'})[flow.steps[0].triggerType]+'。保存自动设置时须与它一致；手动执行仍在原运行入口。':'';}
function routineTimingChanged(){const kind=el('r-kind').value;for(const [wrapper,visible] of [['r-time-label',['daily','weekly'].includes(kind)],['r-weekday-label',kind==='weekly'],['r-once-label',kind==='once'],['r-interval-group',kind==='interval'],['r-cron-label',kind==='cron'],['r-zone-label',['daily','weekly','cron'].includes(kind)],['r-original',kind==='keep']])el(wrapper).hidden=!visible;for(const [id,required] of [['r-time',['daily','weekly'].includes(kind)],['r-at',kind==='once'],['r-every',kind==='interval'],['r-anchor',kind==='interval'],['r-cron',kind==='cron'],['r-zone',['daily','weekly','cron'].includes(kind)]]){el(id).required=required;el(id).disabled=busy||!required;}el('r-weekday').disabled=busy||kind!=='weekly';}
function routineTriggerTiming(){const kind=el('r-kind').value;el('r-webhook-group').hidden=kind!=='webhook';el('r-message-group').hidden=kind!=='message';
  for(const [id,needed]of [['r-event-type',kind==='webhook'],['r-event-equals',kind==='webhook'],['r-message-source',kind==='message'],['r-message-keyword',kind==='message']]){el(id).required=needed;el(id).disabled=busy||!needed;}
}
async function beginRoutine(rule){
  if(editing||workflowEditing||routineEditing)throw new Error('先保存或取消当前编辑。');
  const team=structuredClone(current),[sources,detail,messageSources]=await Promise.all([request('/routine-sources'),rule?request(routinePath(rule.id,team.id)):Promise.resolve(undefined),request('/message-sources')]);if(detail?.watchSource&&detail.watchSource.revision!==detail.routine.revision)throw new Error('原规则在读取期间变更，请重新打开该规则后重试。');rule=detail?.routine;
  routineEditing={rule,team,sources,watchSource:detail?.watchSource};const stored=sessionStorage.getItem(routineIntentKey(team.id));routinePending=stored?JSON.parse(stored):undefined;el('routine-form').reset();el('routine-form').hidden=false;el('routine-heading').textContent=rule?'修改原日程':'安排新日程';el('routine-version').textContent=current.title;
  const select=el('r-target');select.replaceChildren();for(const member of current.members){const option=node('option','成员：'+member.name);option.value='member:'+member.id;select.append(option);}for(const flow of current.workflows){const option=node('option','流程：'+flow.title);option.value='workflow:'+flow.id;option.disabled=flow.roomRevision!==current.revision;select.append(option);}
  if(rule){let original=rule.workflow?'workflow:'+rule.workflow.id:'member:'+rule.room.memberId;const flow=rule.workflow&&current.workflows.find(item=>item.id===rule.workflow.id);if(rule.room.revision!==current.revision||rule.workflow&&flow?.revision!==rule.workflow.revision||!Array.from(select.options).some(option=>option.value===original)){const option=node('option',rule.workflow?'原流程设置已变化，请重新选择':'原成员设置已变化，请重新选择');option.value=original='stale:'+original;option.disabled=true;select.append(option);}select.value=original;}
  el('r-objective').value=rule?.objective||'';el('r-input-mode').value=rule?.workflow?.input?'json':'text';el('r-input').value=rule?.workflow?.input?JSON.stringify(rule.workflow.input,null,2):'';
  el('r-continuity').checked=rule?.continuity===true;
  el('r-message-source').replaceChildren();const chooseSource=node('option','选择监听会话');chooseSource.value='';el('r-message-source').append(chooseSource);for(const source of messageSources){const option=node('option',source.title);option.value=source.id;el('r-message-source').append(option);}if(rule?.message&&!messageSources.some(source=>source.id===rule.message.taskId)){const option=node('option','原会话已不可用，请重新选择');option.value=rule.message.taskId;option.disabled=true;el('r-message-source').append(option);}if(rule?.message)el('r-message-source').value=rule.message.taskId;
  el('r-message-keyword').value=rule?.message?.keyword??'';el('r-event-type').value=rule?.event?.source==='webhook'?rule.event.type:'';el('r-event-equals').value=rule?.event?.source==='webhook'?JSON.stringify(rule.event.equals,null,2):'';
  el('r-kind').querySelector('[value=keep]').disabled=!rule;el('r-kind').value=rule?'keep':'daily';el('r-original').textContent=rule?'保留：'+routineScheduleText(rule.schedule):'';el('r-time').value='09:00';el('r-zone').value=Intl.DateTimeFormat().resolvedOptions().timeZone;el('r-local-zone').textContent='浏览器本地时区：'+Intl.DateTimeFormat().resolvedOptions().timeZone;
  el('r-cost').value=rule?.budget.maxEstimatedCostUsd??'';el('r-duration').value=rule?rule.budget.maxDurationMs/60000:'';el('r-tokens').value=rule?.budget.maxTotalTokens??'';
  const foreign=current.members.some(member=>(member.workspace||current.workspace)!==state.workspace);el('r-scope').hidden=!foreign;el('r-scope-label').hidden=!foreign;el('r-scope-confirm').required=foreign;el('r-scope').textContent=current.members.map(member=>member.name+' · '+displayMemberWorkspace(member.workspace||current.workspace)).join('；');routineTargetChanged();routineTimingChanged();routineTriggerTiming();beginRoutineWatch();renderRoutines();renderRoutinePending();if(detail?.messageSource?.problem)report('最近消息来源问题：'+detail.messageSource.problem,true);el('r-objective').focus();
}
el('new-routine').addEventListener('click',()=>void perform(()=>beginRoutine()));
el('edit-routine').addEventListener('click',()=>void perform(()=>{const selected=current.routines.find(rule=>rule.id===selectedRoutineId);if(selected)return beginRoutine(selected);}));
el('r-retry').addEventListener('click',()=>void perform(submitRoutineIntent));
el('r-read-request').addEventListener('click',()=>void perform(async()=>{const pending=routinePending;if(!pending)return;
  const value=await request(pending.method==='POST'?'/teams/'+pending.teamId+'/routine-requests/'+pending.id:pending.path+'/operations/'+pending.id),saved=value.routine??value.operation?.result;
  if(saved)await finishRoutineIntent(saved);else report('尚未找到已记录的原结果，继续保留并可重试原请求；这不代表它未受理。');
}));
el('r-retire-request').addEventListener('click',()=>void perform(async()=>{const pending=routinePending;if(!pending)return;
  const result=await request(pending.method==='POST'?'/teams/'+pending.teamId+'/routine-requests/'+pending.id+'/retire':pending.path+'/operations/'+pending.id+'/retire','POST',{});
  clearRoutineIntent();routineEditing=undefined;el('routine-form').hidden=true;await loadTeam();report(result.routine?'已停止继续此请求。已有规则保留其当前状态，需停止未来触发时请在列表暂停或取消；已受理工作保留。':'已阻止此原请求之后登记规则；没有删除原历史或任务。');
}));
el('r-target').addEventListener('change',routineTargetChanged);el('r-input-mode').addEventListener('change',routineTargetChanged);el('r-kind').addEventListener('change',()=>{routineTimingChanged();routineTriggerTiming();});
el('cancel-routine-edit').addEventListener('click',()=>void perform(async()=>{routineEditing=undefined;routinePending=undefined;el('routine-form').hidden=true;await loadTeam();report('已取消日程编辑。');}));
el('routine-form').addEventListener('submit',event=>{event.preventDefault();void perform(async()=>{
  if(routinePending)return submitRoutineIntent();
  const {rule,team}=routineEditing,value=el('r-target').value,isFlow=value.startsWith('workflow:'),flow=isFlow?team.workflows.find(item=>item.id===value.slice(9)):undefined;
  if(el('r-target').selectedOptions[0]?.disabled||isFlow&&!flow)throw new Error('请重新选择当前成员或流程。');
  const kind=el('r-kind').value,timeZone=el('r-zone').value,time=el('r-time').value;
  const schedule=kind==='keep'?undefined:['webhook','message'].includes(kind)?{kind:'event'}:kind==='once'?{kind,at:new Date(el('r-at').value).toISOString()}:kind==='interval'?{kind,anchorAt:new Date(el('r-anchor').value).toISOString(),everyMinutes:Number(el('r-every').value)}:kind==='cron'?{kind,expression:el('r-cron').value,timeZone}:{kind,time,timeZone,...(kind==='weekly'?{weekday:Number(el('r-weekday').value)}:{})};
  const trigger=kind==='message'?{message:{taskId:el('r-message-source').value,keyword:el('r-message-keyword').value},event:null}:kind==='webhook'?{message:null,event:{source:'webhook',type:el('r-event-type').value,equals:JSON.parse(el('r-event-equals').value)}}:kind!=='keep'&&rule?.message?{message:null,event:null}:{};
  if(kind==='message'&&(!flow||el('r-message-source').selectedOptions[0]?.disabled))throw new Error('请选择原工作流及当前可用的监听会话。');
  const foreign=team.members.some(member=>(member.workspace||team.workspace)!==state.workspace);if(foreign&&!el('r-scope-confirm').checked)throw new Error('请先核对日程使用的全部成员和项目。');
  const body={roomRevision:team.revision,memberId:flow?(flow.steps[0].memberId||team.members[0].id):value.slice(7),objective:el('r-objective').value,workflow:flow?{id:flow.id,revision:flow.revision}:null,
    continuity:el('r-continuity').checked,
    ...(flow?.context&&el('r-input-mode').value==='json'?{input:JSON.parse(el('r-input').value)}:{}),...(schedule?{schedule}:{}),...(rule?{revision:rule.revision}:{}),...(['webhook','message'].includes(kind)?{precheck:null}:routineWatchInput()),...trigger,
    budget:{maxEstimatedCostUsd:Number(el('r-cost').value),maxDurationMs:Math.round(Number(el('r-duration').value)*60000),...(el('r-tokens').value?{maxTotalTokens:Number(el('r-tokens').value)}:{})},
    ...(foreign?{scope:team.members.map(member=>({id:member.id,revision:member.revision,workspace:member.workspace||team.workspace}))}:{})};
  const path=routinePath(rule?.id,team.id),signature=JSON.stringify([path,body]);routinePending={signature,id:crypto.randomUUID(),body,path,method:rule?'PATCH':'POST',teamId:team.id,unknown:false};sessionStorage.setItem(routineIntentKey(team.id),JSON.stringify(routinePending));renderRoutinePending();await submitRoutineIntent();
});});
${routineWatchScript}
`;
