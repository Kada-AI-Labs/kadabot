export const teamQuestionScript=String.raw`
const informationDrafts=new Map();
function storeInformationDraft(key,draft){sessionStorage.setItem('kada-room-question:'+key,JSON.stringify({text:draft.field.value,...(draft.pending?{pending:draft.pending}:{})}));}
function renderRoomQuestions(container){for(const question of current.questions||[]){const teamId=current.id,key=JSON.stringify([state.workspace,teamId,question.turnId,question.id]);let draft=informationDrafts.get(key);if(!draft){const saved=sessionStorage.getItem('kada-room-question:'+key),value=saved?JSON.parse(saved):undefined;draft={field:node('textarea'),pending:value?.pending};draft.field.value=value?.text||'';draft.field.maxLength=32000;draft.field.addEventListener('input',()=>storeInformationDraft(key,draft));informationDrafts.set(key,draft);}
  const card=node('section',undefined,'card team-question'),heading=node('h3','成员提问');
  card.dataset.turnId=question.turnId;
  heading.append(node('small',question.name,'muted'));
  card.append(heading,node('p',question.text,'question-text'));
  if(question.detail)card.append(node('pre',question.detail));
  const send=async()=>{const text=draft.field.value;if(!text.trim())throw new Error('请选择选项或输入本次问题的答复。');if(draft.pending?.text!==text)draft.pending={text,id:crypto.randomUUID()};storeInformationDraft(key,draft);await request('/teams/'+encodeURIComponent(teamId)+'/questions/'+encodeURIComponent(question.turnId)+'/'+encodeURIComponent(question.id),'POST',{requestId:draft.pending.id,text:draft.pending.text});sessionStorage.removeItem('kada-room-question:'+key);informationDrafts.delete(key);await loadTeam();report('已记录原问题答复，继续同一成员工作。');};
  if(question.options.length){
    const choices=node('div',undefined,'actions');
    for(const option of question.options)actionButton(choices,option,async()=>{draft.field.value=option;await send();});
    card.append(choices);
  }
  draft.field.setAttribute('aria-label','答复或补充说明');draft.field.placeholder='答复或补充说明';
  const actions=node('div',undefined,'actions');
  actionButton(actions,'发送本次答复',send).className='primary accent';
  const deadline=node('time',new Date(question.deadlineAt).toLocaleString());
  deadline.dateTime=new Date(question.deadlineAt).toISOString();
  const note=node('span','补充信息 · 原工作有效至 ','muted');note.append(deadline,' · 应用动作须另行审批');
  actions.append(note);card.append(draft.field,actions);container.append(card);
}}
`;
