import { createServer } from 'node:net';
import { createInterface } from 'node:readline';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { createClient } from '../../src/client.js';
import { serve } from '../../src/server.js';
import { fakeRoutineClock, hasTool, scriptedFixture, until } from '../helpers.js';

const call = (name: string, args: Record<string, unknown>) =>
  fauxAssistantMessage(fauxToolCall(name, args), { stopReason: 'toolUse' });
const branded = process.argv.includes('--brand');
const structured = { title:'供应商比选报告',subtitle:'12月1日 · 设计样例',description:'本次对比报价与交期，付款条款尚待补充。',summary:'B价格最低，C交期最短。',sections:[
  {id:'compare',title:'供应商对比',text:'只比较已提供的报价与交期。付款条件、税费与运费还需确认。',chart:{unit:'¥',max:1400,items:[{label:'A',value:1250},{label:'B',value:1180,highlight:true},{label:'C',value:1310}]},table:{columns:['供应商','报价','交期','付款条款'],rows:[['A','¥1,250','14天','未提供'],['B','¥1,180','21天','待补充'],['C','¥1,310','10天','未提供']]},sources:[{name:'报价单A.txt',artifact:1,note:'设计样例'},{name:'报价单B.txt',artifact:2,note:'设计样例'},{name:'报价单C.txt',artifact:3,note:'设计样例'}]},
  {id:'conclusion',title:'结论',text:'B价格最低，C交期最短。三家付款条件均需进一步核对。'},
  {id:'pending',title:'待补信息',text:'补充付款条件、税费、运费与报价有效期。'}]};
const report = '<!doctype html><meta charset="utf-8"><style>body{font:17px/1.6 system-ui;margin:28px;color:#18212e}h1{font-size:24px}table{border-collapse:collapse;width:100%}td,th{padding:10px;border:1px solid #dce4ee;text-align:left}.conclusion{padding:12px;background:#e2eefc;border-radius:10px}</style><h1>供应商比选报告</h1><p class="conclusion">B 报价最低；C 交期最短。</p><table><tr><th>供应商</th><th>报价</th><th>交期</th></tr><tr><td>A</td><td>¥1,250</td><td>14 天</td></tr><tr><td>B</td><td>¥1,180</td><td>21 天</td></tr><tr><td>C</td><td>¥1,310</td><td>7 天</td></tr></table><p>范围：仅核对报价与交期。付款条件尚待补充。</p>';
const fixture = await scriptedFixture(context => {
  if (!hasTool(context, 'task_submit')) {
    if (JSON.stringify(context.messages.at(-1)).includes('另一个会话')) return fauxAssistantMessage('这是另一个会话。');
    return call('task_prepare', { outcome: '供应商比选报告', deliverables: [branded?'供应商比选报告.report.json':'供应商比选报告.html'], inputs: [],
      scope: ['仅核对本地合成资料'], assumptions: [], questions: [], criteria: [{ text: '报告可核对', method: 'inspect' }],
      checks: [{ type: 'file_exists', path: branded?'供应商比选报告.report.json':'供应商比选报告.html' }], budget: { maxEstimatedCostUsd: .25, maxDurationMs: 1200000 } });
  }
  if (!context.messages.some(message => message.role === 'toolResult' && message.toolName === 'write')) {
    return call('write', { path: branded?'供应商比选报告.report.json':'供应商比选报告.html', content: branded?JSON.stringify(structured):report });
  }
  return call('task_submit', { summary: branded?'已整理三份报价。B报价最低，C交期最短，付款条款还需补充。':'已生成《供应商比选报告》。B 报价最低，C 交期最短，付款条件尚待补充。',
    artifacts: branded?['供应商比选报告.report.json','报价单A.txt','报价单B.txt','报价单C.txt']:['供应商比选报告.html'], criteria: [{ id: 1, status: 'passed', evidence: '合成报价与报告相符' }] });
});
await fixture.runtime.close();
const socket = createServer();
await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
const port = (socket.address() as { port: number }).port;
await new Promise<void>(resolve => socket.close(() => resolve()));
const clock = fakeRoutineClock(Date.UTC(2026, 11, branded?2:1, 8));
const config = { ...fixture.settings, port };
const daemon = await serve(config, { models: fixture.models, routineClock: clock });
if(branded)for(const [index,name] of ['A','B','C'].entries())await writeFile(join(fixture.workspace,'报价单'+name+'.txt'),'设计样例 '+name+'：报价'+[1250,1180,1310][index]+'元；交期'+[14,21,10][index]+'天。付款条件未提供。');
const other = await daemon.runtime.create('另一个会话', fixture.workspace, [], { prepare: true, chat: true });
await until(() => daemon.runtime.status(other.id), row => row.status === 'answered');
const task = await daemon.runtime.create(branded?'请对比三家供应商的报价和交期。':'请对 A、B、C 三家供应商的报价和交期做一个比选报告。', fixture.workspace, [], { prepare: true, chat: true });
const pending = await until(() => daemon.runtime.status(task.id), row => row.status === 'awaiting_confirmation');
await daemon.runtime.confirm(task.id, pending.goal!.brief!.revision, pending.briefDigest!);
await until(() => daemon.runtime.status(task.id), row => row.status === 'completed');
if(branded)await daemon.runtime.editThread(task.id,{revision:0,title:'供应商比选'});
const link = await createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace });
console.log(JSON.stringify({ type: 'ready', url: link.url, taskId: task.id, otherId: other.id, port }));
createInterface({ input: process.stdin }).on('line', line => {
  if(line==='seed'&&branded)void(async()=>{
    for(const [title,status,time]of [['每周报价复盘','scheduled','09:00'],['每日项目摘要','scheduled','18:00'],['月度费用整理','paused','09:00'],['会议材料归档','cancelled','09:00']]){
      const source=await daemon.runtime.create('另一个会话',fixture.workspace,[],{prepare:true,chat:true});await until(()=>daemon.runtime.status(source.id),s=>s.status==='answered');await daemon.runtime.editThread(source.id,{revision:0,title});
      const rule=await daemon.runtime.routines.create({objective:title==='每周报价复盘'?'对比报价与交期，补充付款条款':title==='每日项目摘要'?'汇总待办与风险':title,action:'task',workspace:fixture.workspace,reportTo:source.id,schedule:title==='每周报价复盘'?{kind:'weekly',weekday:1,time,timeZone:'Asia/Shanghai'}:{kind:'daily',time,timeZone:'Asia/Shanghai'},budget:{maxEstimatedCostUsd:.25,maxDurationMs:1200000},overlapPolicy:'skip',budgetPolicy:'pause'});
      if(status==='paused')await daemon.runtime.routines.pause(rule.id);if(status==='cancelled')await daemon.runtime.routines.cancel(rule.id);
    }console.log(JSON.stringify({type:'seeded'}));
  })().catch(error=>console.error(error.message));
  if (line === 'link') void createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace })
    .then(link => console.log(JSON.stringify({ type: 'link', url: link.url })));
  if (line === 'run') void (async () => {
    const rule = (await daemon.runtime.routines.list()).find(rule => rule.reportTo === task.id && rule.status === 'scheduled');
    if (!rule?.nextRunAt) throw new Error('Create or resume a follow-up before advancing the fixture clock.');
    clock.advanceTo(Date.parse(rule.nextRunAt));
    const history = await until(() => daemon.runtime.routines.history(rule.id, true), rows => rows.some(row => row.taskStatus === 'completed'));
    console.log(JSON.stringify({ type: 'delivered', taskId: history.find(row => row.taskStatus === 'completed')!.taskId }));
  })().catch(error => console.error(error.message));
});
let closing = false;
async function close() {
  if (closing) return; closing = true;
  await daemon.close(); await fixture.close(); process.exit(0);
}
process.on('SIGINT', () => void close());
process.on('SIGTERM', () => void close());
