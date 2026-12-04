import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { createInterface } from 'node:readline';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { createClient } from '../../src/client.js';
import { serve } from '../../src/server.js';
import { hasTool, scriptedFixture, until } from '../helpers.js';

// Synthetic Pi tasks and a local MCP only; never connects to an account or model service.
const call = (name: string, args: Record<string, unknown>) =>
  fauxAssistantMessage(fauxToolCall(name, args), { stopReason: 'toolUse' });
const budget = { maxEstimatedCostUsd: .25, maxDurationMs: 1_200_000 };
const question = { question: '以哪一份原始报价为准？', options: ['采用第二版', '核对两份'],
  detail: '两份报价的有效期不同，先确定比较依据。' };
let action = '';
const fixture = await scriptedFixture(context => {
  const app = JSON.stringify(context.messages.filter(message => message.role === 'system')).includes('CHAT_STATE_APP');
  const inputs = context.messages.filter(message => message.role === 'user').map(message => String(message.content))
    .filter(input => !input.startsWith('AUTO_HISTORY_CONTEXT '));
  const clarifyPlan = inputs.some(input => input.includes('先确认比选依据，再整理报告方案'));
  const chain = inputs.some(input => input.includes('逐项补充比选资料'));
  const plan = app || inputs.some(input => input.includes('整理执行方案')) || clarifyPlan && inputs.includes('采用第二版');
  if (clarifyPlan && !inputs.includes('采用第二版')) return call('ask_user', question);
  if (!plan) {
    if (chain && inputs.includes('采用第二版') && !inputs.includes('仍待补')) return call('ask_user', {
      question: '付款条款是否完整？', options: ['已完整', '仍待补'], detail: '这是一项单独的信息确认，不是执行批准。',
    });
    if (chain && inputs.includes('仍待补')) return fauxAssistantMessage('已记录付款条款仍待补。');
    if (inputs.includes('采用第二版')) return fauxAssistantMessage('收到，我会以第二版报价继续比选，付款条款保留待补。');
    if (inputs.includes('先使用第二份报价，付款条款继续标记待补。')) return fauxAssistantMessage('收到，我会以第二份报价继续比选，付款条款保留待补。');
    return call('ask_user', question);
  }
  if (hasTool(context, 'task_prepare')) return call('task_prepare', {
    outcome: app ? '将比选结论整理为项目文档' : '供应商比选报告',
    deliverables: [app ? '文档回执.txt' : '供应商比选报告.txt'],
    inputs: ['报价单 A.txt', '报价单 B.txt', '报价单 C.txt'],
    scope: ['仅使用当前项目的三份本地报价；付款条款待补'],
    assumptions: [], questions: [], budget,
    criteria: [{ text: '报价、交期与来源一致，付款条款明确标记待补', method: 'inspect' }],
    checks: [{ type: 'file_exists', path: app ? '文档回执.txt' : '供应商比选报告.txt' }],
  });
  if (app && !context.messages.some(message => message.role === 'toolResult' && message.toolName === action)) {
    return call(action, { title: '供应商比选报告', location: '采购资料/比选报告',
      content: 'B 报价最低，C 交期最短。付款条款待补。' });
  }
  const path = app ? '文档回执.txt' : '供应商比选报告.txt';
  if (!context.messages.some(message => message.role === 'toolResult' && message.toolName === 'write')) {
    return call('write', { path, content: app ? '请核对本地合成应用动作回执。' : 'B 报价最低，C 交期最短。付款条款待补。' });
  }
  return call('task_submit', { summary: app ? '本地合成应用动作流程已结束，回执可核对。' : '已整理供应商比选报告，付款条款待补。',
    artifacts: [path], criteria: [{ id: 1, status: 'passed', evidence: '本地合成资料与回执已保存。' }] });
}, { maxDurationMs: 3_600_000 });
const effects = join(fixture.directory, 'document-effects.jsonl');
const script = `const fs=require('node:fs');require('node:readline').createInterface({input:process.stdin}).on('line',line=>{const r=JSON.parse(line);if(r.id===undefined)return;let result;if(r.method==='initialize')result={protocolVersion:r.params.protocolVersion,serverInfo:{name:'Synthetic project documents',version:'1'},capabilities:{tools:{}}};if(r.method==='tools/list')result={tools:[{name:'create_document',title:'创建文档',inputSchema:{type:'object',properties:{title:{type:'string'},location:{type:'string'},content:{type:'string'}},required:['title','location','content']}}]};if(r.method==='tools/call'){fs.appendFileSync(process.argv[1],JSON.stringify(r.params.arguments)+'\\n');result={content:[{type:'text',text:'Synthetic document created in the current project.'}]};}console.log(JSON.stringify({jsonrpc:'2.0',id:r.id,result}));});`;
await fixture.runtime.mcp.configure({ id: 'projectdocs', transport: 'stdio', command: process.execPath, args: ['-e', script, effects] });
const checked = await fixture.runtime.mcp.test('projectdocs');
await fixture.runtime.mcp.enable('projectdocs', ['create_document'], checked.revision);
await fixture.runtime.mcp.setApproval('projectdocs', ['create_document'], checked.revision);
action = (await fixture.runtime.mcp.tools()).find(tool => tool.name.startsWith('mcp_projectdocs_'))!.name;
const role = await fixture.runtime.assistants.create({ workspace: fixture.workspace, name: '项目文档助手',
  instructions: 'CHAT_STATE_APP: only the synthetic project documents tool and the local receipt.', tools: [action, 'write'] });
for (const name of ['A', 'B', 'C']) await writeFile(join(fixture.workspace, '报价单 ' + name + '.txt'), '合成报价 ' + name + '：付款条款待补。');
await fixture.runtime.close();
const socket = createServer();
await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
const port = (socket.address() as { port: number }).port;
await new Promise<void>(resolve => socket.close(() => resolve()));
const config = { ...fixture.settings, port }, daemon = await serve(config, { models: fixture.models });
const owner = createClient(config), ids: Record<string, string> = {};
for (const [key, title] of [['pending', '供应商比选'], ['free', '付款条款核对']]) {
  const task = await daemon.runtime.create('请对比三家供应商的报价和交期。', fixture.workspace, [], { prepare: true, chat: true });
  await until(() => daemon.runtime.status(task.id), row => row.status === 'waiting_user' && row.submission?.status === 'done');
  await daemon.runtime.editThread(task.id, { revision: 0, title }); ids[key!] = task.id;
}
const plan = await daemon.runtime.create('请根据三份报价整理执行方案，确认后生成报告。', fixture.workspace, [], { prepare: true, chat: true });
await until(() => daemon.runtime.status(plan.id), row => row.status === 'awaiting_confirmation');
await daemon.runtime.editThread(plan.id, { revision: 0, title: '比选执行方案' }); ids.plan = plan.id;
for (const [key, title] of [['allow', '项目文档'], ['deny', '文档操作核对']]) {
  const task = await daemon.runtime.create('请将比选结论整理为项目文档。', fixture.workspace, [],
    { prepare: true, assistant: { id: role.id, revision: 1 }, budget });
  const prepared = await until(() => daemon.runtime.status(task.id), row => row.status === 'awaiting_confirmation');
  await daemon.runtime.confirm(task.id, prepared.goal!.brief!.revision, prepared.briefDigest!);
  await until(() => daemon.runtime.status(task.id), row => row.approvals.some(item => item.status === 'pending'));
  await daemon.runtime.editThread(task.id, { revision: 0, title }); ids[key!] = task.id;
}
const link = () => owner.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace });
console.log(JSON.stringify({ type: 'ready', ...(await link()), port, ids, workspace: fixture.workspace }));
createInterface({ input: process.stdin }).on('line', line => {
  if (line === 'link') void link().then(value => console.log(JSON.stringify({ type: 'link', ...value })));
  if (line === 'status' || line === 'verify') void Promise.all(Object.entries(ids).map(async ([key, id]) => {
    const status = await daemon.runtime.status(id);
    return { key, id, status: status.status, approvals: status.approvals.map(item => ({ status: item.status, decision: item.decision })),
      questionHistory: await daemon.runtime.workbenchQuestionHistory(id) };
  })).then(async tasks => {
    let writes: unknown[] = [];
    try { writes = (await readFile(effects, 'utf8')).trim().split('\n').map(line => JSON.parse(line)); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    assert(writes.length <= 1, 'Only the explicitly allowed document may produce an effect.');
    if (line === 'verify') {
      assert.deepEqual(tasks.map(task => [task.key, task.status]), [
        ['pending', 'answered'], ['free', 'answered'], ['plan', 'completed'], ['allow', 'completed'], ['deny', 'completed'],
      ]);
      assert.deepEqual(writes, [{ title: '供应商比选报告', location: '采购资料/比选报告', content: 'B 报价最低，C 交期最短。付款条款待补。' }]);
      assert.deepEqual(tasks.find(task => task.key === 'allow')!.approvals, [{ status: 'completed', decision: 'allow' }]);
      assert.deepEqual(tasks.find(task => task.key === 'deny')!.approvals, [{ status: 'denied', decision: 'deny' }]);
      assert.equal(await readFile(join(fixture.workspace, '供应商比选报告.txt'), 'utf8'), 'B 报价最低，C 交期最短。付款条款待补。');
      const evidence = process.argv.indexOf('--evidence');
      if (evidence !== -1) await writeFile(process.argv[evidence + 1]!, JSON.stringify({ fixture: 'native Pi + synthetic local MCP',
        ordinaryAnswers: tasks.slice(0, 2).map(task => ({ key: task.key, status: task.status, receipts: task.questionHistory })),
        planDelivery: 'Original report file bytes matched', applicationEffects: writes,
        allowed: tasks.find(task => task.key === 'allow')!.approvals, denied: tasks.find(task => task.key === 'deny')!.approvals,
        tokensOrAccountsUsed: false }, null, 2));
    }
    console.log(JSON.stringify({ type: 'status', tasks, writes }));
  });
  if (line === 'close') void close();
});
let closing = false;
async function close() {
  if (closing) return; closing = true;
  await daemon.close(); await fixture.close(); process.exit(0);
}
process.on('SIGINT', () => void close());
process.on('SIGTERM', () => void close());
