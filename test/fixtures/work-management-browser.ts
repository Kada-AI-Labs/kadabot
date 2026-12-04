import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fauxAssistantMessage, fauxToolCall, type ToolResultMessage, type TranscriptContext } from '@earendil-works/pi-ai';
import { createClient } from '../../src/client.js';
import { serve } from '../../src/server.js';
import { localCalendarDay } from '../../src/work-items.js';
import { hasTool, scriptedFixture, until } from '../helpers.js';

// Native Pi, work items and continuation queue with a local faux provider; no account or model service.
const call = (name: string, args: Parameters<typeof fauxToolCall>[1]) =>
  fauxAssistantMessage(fauxToolCall(name, args), { stopReason: 'toolUse' });
const rows = (context: TranscriptContext) => context.messages.slice(context.messages.findLastIndex(row => row.role === 'user'))
  .filter((row): row is ToolResultMessage => row.role === 'toolResult');
const value = (row: ToolResultMessage) => JSON.parse(row.content.filter(part => part.type === 'text').map(part => part.text).join(''));
const budget = { maxEstimatedCostUsd: 1, maxDurationMs: 1_800_000, maxTotalTokens: 100000 };
const initialWork = '整理供应商比选报告\n对比三家供应商的报价、交期与付款条件。保留原始资料来源，待补信息明确标记，输出可供采购评审的文字报告。';
const pendingWork = [
  '核对供应商报价明细\n逐项核对报价单中的数量、含税单价与总价，列出差异及其原始来源。仅使用当前项目资料，不发送邮件或修改外部系统。',
  '整理项目周报\n汇总本周交付、进行中的工作和下周计划，保留负责人、截止日期与风险。将未确认事项单独列出，生成一份便于团队阅读的文字周报。',
  '准备评审会议材料\n整理比选结论、待确认问题与建议议程。每条结论标注本地来源，不代替负责人作采购决定，也不创建日历邀请。',
  '归档采购资料目录\n列出本轮采购资料的文件名称、用途与版本说明，生成归档清单。保留所有原始文件，不删除、覆盖或移动历史资料。',
];
const evidenceIndex = process.argv.indexOf('--evidence');
assert(evidenceIndex === -1 || process.argv[evidenceIndex + 1], '--evidence requires an output path.');
const evidencePath = evidenceIndex === -1 ? undefined : resolve(process.argv[evidenceIndex + 1]!);
const state = { targetId: '', selected: { id: '', revision: 1 }, entered: 0, aborted: 0,
  receipts: new Map<string, string>(), attempts: new Map<string, number>(), files: new Map<string, string>() };
const fixture = await scriptedFixture(async (context, signal) => {
  const result = rows(context);
  const inputs = context.messages.filter(row => row.role === 'user').map(row => String(row.content));
  const text = inputs.at(-1) ?? '';
  if (JSON.stringify(context.messages.filter(row => row.role === 'system')).includes('WORK_MANAGEMENT_WORKER')) {
    const assignment = inputs.findLast(input => input.startsWith('NEW_ASSISTANT_WORK: '));
    const message = assignment ? assignment.slice('NEW_ASSISTANT_WORK: '.length).split('\nPrepare a new brief for this assignment with this total budget: ')[0]! : initialWork;
    const title = message.split('\n')[0]!.trim();
    const path = title.slice(0, 60).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-') + '.txt';
    if (hasTool(context, 'task_prepare')) return call('task_prepare', {
      outcome: title, deliverables: [path], inputs: ['采购资料.txt'], scope: ['仅处理当前项目的本地合成资料'],
      assumptions: [], questions: [], criteria: [{ text: '文件完整保留本项要求，并明确标识本地合成验收。', method: 'inspect' }],
      checks: [{ type: 'file_exists', path }],
    });
    if (!assignment) {
      state.entered++;
      assert(signal, 'The original active Pi generation must have an abort signal.');
      await new Promise<void>(done => signal.aborted ? done() : signal.addEventListener('abort', () => { state.aborted++; done(); }, { once: true }));
      return fauxAssistantMessage('当前工作已停止；不声明已交付。');
    }
    const content = '本地合成验收\n\n' + message + '\n';
    const written = result.find(row => row.toolName === 'write');
    if (!written) {
      state.attempts.set(message, (state.attempts.get(message) ?? 0) + 1);
      return call('write', { path, content });
    }
    assert(!written.isError, 'The native write must succeed before submitting a delivery.');
    state.files.set(path, content);
    return call('task_submit', { summary: title + '已整理，文件可核对。', artifacts: [path],
      criteria: [{ id: 1, status: 'passed', evidence: '核对实际本地文件；原要求及合成验收说明完整。' }] });
  }
  if (text.startsWith('请加入后续工作：\n')) {
    const message = text.slice('请加入后续工作：\n'.length);
    if (!result.length) return call('continue_thread', {
      thread_id: state.targetId, assistant: state.selected, message, budget, queue: true,
    });
    assert(!result[0]!.isError, JSON.stringify(result[0]));
    state.receipts.set(message, value(result[0]!).request_id);
    return fauxAssistantMessage('已加入原助手的后续工作，每项开始前仍需确认方案。');
  }
  return fauxAssistantMessage('已记录项目协作信息；后续工作保留原预算与逐项方案确认。');
}, { maxDurationMs: 3_600_000 });

let daemon: Awaited<ReturnType<typeof serve>> | undefined;
let input: ReturnType<typeof createInterface> | undefined;
let closing = false;
async function close(code = 0) {
  if (closing) return;
  closing = true;
  input?.close();
  await daemon?.close();
  await fixture.close();
  console.log(JSON.stringify({ type: 'closed', cleaned: true, directory: fixture.directory }));
  process.exit(code);
}
process.on('SIGINT', () => void close());
process.on('SIGTERM', () => void close());

try {
  await fixture.runtime.close();
  const socket = createServer();
  await new Promise<void>(ready => socket.listen(0, '127.0.0.1', ready));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(ready => socket.close(() => ready()));
  assert.notEqual(port, 4317, 'Never start the fixture on the production port.');
  const config = { ...fixture.settings, port };
  daemon = await serve(config, { models: fixture.models });
  const runtime = daemon.runtime, owner = createClient(config), origin = 'http://127.0.0.1:' + port;
  const foreignWorkspace = join(fixture.directory, '隔离项目');
  await mkdir(foreignWorkspace);
  await writeFile(join(fixture.workspace, '采购资料.txt'), '本地合成资料：供应商 A / B / C；报价、交期与付款条件均仅用于界面验收。\n');
  const role = await runtime.assistants.create({ workspace: fixture.workspace, name: '项目助理',
    instructions: 'WORK_MANAGEMENT_WORKER：只处理本地合成项目文件，保留每项实际要求，不使用外部账号。', tools: ['read', 'write'] });
  state.selected = { id: role.id, revision: 1 };
  const today = localCalendarDay(Date.now(), 'Asia/Shanghai');
  const day = (offset: number) => new Date(Date.parse(today + 'T12:00:00Z') + offset * 86_400_000).toISOString().slice(0, 10);
  const items = runtime.workItems;
  const seeds = [
    { key: 'compare', title: '整理供应商比选结论', objective: '对比价格、交期与付款条件，标注待补资料和原始来源。', priority: 'high', dueDate: day(1), assignee: state.selected },
    { key: 'payment', title: '确认采购付款条款', objective: '核对付款节点、账期和发票要求，将有分歧的条款交给负责人确认。', priority: 'urgent', dueDate: today },
    { key: 'weekly', title: '准备项目周报', objective: '汇总本周进展、交付与风险，保留负责人和下周计划。', priority: 'high', dueAt: today + 'T17:00:00+08:00', assignee: state.selected },
    { key: 'changes', title: '整理接口变更清单', objective: '列出本轮改动、影响范围与需要协作的事项，不更改实现。', dueDate: day(3), assignee: state.selected },
    { key: 'signature', title: '补齐合同签字页', objective: '等待采购负责人补齐签字页，再核对完整性。', status: 'parked', dueDate: day(5) },
    { key: 'newyork', title: '纽约同事材料回交', objective: '核对纽约项目同事的材料回交时间，按保存的当地日期显示。', status: 'parked', dueAt: today + 'T01:30:00Z', timeZone: 'America/New_York' },
    { key: 'tokyo', title: '东京评审资料核对', objective: '同一时刻按东京时区归入日历日期，不转换成日期截止。', dueAt: today + 'T01:30:00Z', timeZone: 'Asia/Tokyo' },
    { key: 'minutes', title: '归档上一轮评审纪要', objective: '纪要和待办已完成核对，原始资料保留在项目中。', status: 'done', dueDate: day(-1) },
    { key: 'milestone', title: '确认里程碑范围', objective: '已确认本轮范围、交付标准和跨团队协作边界。', status: 'done', dueDate: day(-2) },
    { key: 'review', title: '准备月度复盘', objective: '归纳交付成果与持续问题，准备下一轮改进建议。', priority: 'low', dueDate: day(10) },
  ];
  const itemIds: Record<string, string> = {};
  for (const { key, ...seed } of seeds) itemIds[key] = (await items.create({ workspace: fixture.workspace, timeZone: 'Asia/Shanghai', ...seed })).id;
  let board = await items.board(fixture.workspace);
  await items.editBoard(fixture.workspace, { action: 'rename-column', version: board.version, requestId: 'seed-open', columnId: 'open', title: '本周待办' });
  board = await items.board(fixture.workspace);
  const active = await items.editBoard(fixture.workspace, { action: 'add-column', version: board.version, requestId: 'seed-active', title: '推进中', status: 'open' });
  for (const key of ['weekly', 'changes']) {
    board = await items.board(fixture.workspace);
    const item = await items.get(itemIds[key]!);
    await items.editBoard(fixture.workspace, { action: 'move-card', version: board.version, requestId: 'seed-move-' + key,
      itemId: item.id, itemRevision: item.revision, columnId: active.columnId });
  }
  board = await items.board(fixture.workspace);
  await items.editBoard(fixture.workspace, { action: 'reorder-columns', version: board.version, requestId: 'seed-order',
    columnIds: ['open', active.columnId, 'parked', 'done'] });
  const foreignItem = await items.create({ workspace: foreignWorkspace, title: '隔离项目的采购事项', objective: '不应出现在当前项目的看板、日历或工作台。', dueDate: today, timeZone: 'Asia/Shanghai' });
  const source = await runtime.create('协助安排项目采购资料整理。', fixture.workspace, [], { chat: true });
  await until(() => runtime.status(source.id), row => row.status === 'answered');
  await runtime.editThread(source.id, { revision: 0, title: '项目协作' });
  const target = await runtime.startThread(source.id, { title: '项目助理的工作', message: initialWork,
    requestId: 'work-management-initial', assistant: state.selected, budget, reportBack: true });
  state.targetId = target.id;
  const prepared = await until(() => runtime.status(target.id), row => row.status === 'awaiting_confirmation');
  await runtime.confirm(target.id, prepared.goal!.brief!.revision, prepared.briefDigest!);
  await until(() => Promise.resolve(state.entered), count => count === 1);
  for (const [index, message] of pendingWork.entries()) {
    await runtime.followUp(source.id, '请加入后续工作：\n' + message, 'seed-queue-' + index);
    await until(() => runtime.status(source.id), row => row.status === 'answered' && state.receipts.has(message));
  }
  const foreignTask = await runtime.create('隔离项目的独立会话。', foreignWorkspace, [], { chat: true });
  await until(() => runtime.status(foreignTask.id), row => row.status === 'answered');
  const links = async () => ({
    workbench: (await owner.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace })).url,
    board: (await owner.request<{ url: string }>('/v1/work-items/board-link', 'POST', { workspace: fixture.workspace, manageSharing: true })).url,
  });
  const sessions = await links();
  const token = async (path: string, url: string) => {
    const response = await fetch(origin + path + '/session', { method: 'POST', headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({ ticket: new URL(url).hash.slice(1) }) });
    assert.equal(response.status, 200);
    return (await response.json() as { token: string }).token;
  };
  const workbenchToken = await token('/workbench', sessions.workbench), boardToken = await token('/workboard', sessions.board);
  async function snapshot(verify: boolean) {
    const [currentBoard, queue, task, foreignBoard, foreign] = await Promise.all([
      items.board(fixture.workspace), runtime.ownerWorkQueue(target.id), runtime.status(target.id),
      items.board(foreignWorkspace), runtime.status(foreignTask.id),
    ]);
    const scoped = (path: string, bearer: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + bearer } });
    const scope = {
      foreignThread: (await scoped('/workbench/threads/' + foreignTask.id, workbenchToken)).status,
      foreignItem: (await scoped('/workboard/items/' + foreignItem.id + '/accounts', boardToken)).status,
    };
    const files = [];
    for (const [path, content] of state.files) {
      const actual = await readFile(join(fixture.workspace, path), 'utf8');
      if (verify) assert.equal(actual, content, 'Actual native delivery bytes must match its original assignment.');
      files.push({ name: path, bytes: Buffer.byteLength(actual), matched: actual === content });
    }
    if (verify) {
      assert.deepEqual(scope, { foreignThread: 404, foreignItem: 404 });
      assert.deepEqual(foreignBoard.columns.flatMap(column => column.items), [{ ...foreignItem, dueDay: today }]);
      assert.equal(foreign.status, 'answered');
      assert(currentBoard.columns.every(column => column.items.every(item => item.workspace === fixture.workspace)));
      assert(task.workQueue.every(work => work.input.thread_id === target.id && work.input.assistant.id === role.id));
      assert([...state.attempts.values()].every(count => count === 1), 'Each original assignment must invoke native write at most once.');
      assert(task.budget.totalTokens <= (task.goal?.tokenLimit ?? 100000), 'Synthetic activity must stay within the original assignment token grant.');
    }
    const result = { type: verify ? 'verified' : 'status', at: new Date().toISOString(), fixture: 'native Pi + local faux provider',
      origin, workspace: fixture.workspace, today, month: today.slice(0, 7),
      board: currentBoard, queue, currentTask: { id: task.id, status: task.status, control: task.control, phase: task.goal?.phase,
        objective: task.objective, budget: task.budget, workQueue: task.workQueue.map(work => ({ id: work.id, order: work.order, status: work.status, message: work.input.message })) },
      scope, files, nativeWriteAttempts: Object.fromEntries(state.attempts), initialGeneration: { entered: state.entered, aborted: state.aborted },
      realModelOrAccountsUsed: false };
    if (verify && evidencePath) {
      await mkdir(dirname(evidencePath), { recursive: true });
      await writeFile(evidencePath, JSON.stringify(result, null, 2));
    }
    return result;
  }
  const baseline = await snapshot(true), cards = baseline.board.columns.flatMap(column => column.items);
  assert.equal(cards.length, seeds.length);
  assert.equal(baseline.queue.current?.id, 'initial');
  assert.equal(baseline.queue.current?.phase, 'working');
  assert.equal(baseline.queue.items.length, pendingWork.length);
  assert(baseline.queue.items.every(work => work.status === 'queued' && work.canEdit));
  assert.equal(cards.find(item => item.id === itemIds.newyork)?.dueDay, day(-1));
  assert.equal(cards.find(item => item.id === itemIds.tokyo)?.dueDay, today);
  const readyLinks = await links();
  console.log(JSON.stringify({ type: 'ready', port, origin, ...readyLinks, url: readyLinks.workbench,
    workspace: fixture.workspace, foreignWorkspace, today, month: today.slice(0, 7),
    ids: { source: source.id, target: target.id, foreignTask: foreignTask.id, foreignItem: foreignItem.id, items: itemIds,
      queue: Object.fromEntries(pendingWork.map(message => [message.split('\n')[0]!, state.receipts.get(message)])) } }));
  input = createInterface({ input: process.stdin });
  for await (const line of input) {
    try {
      if (line === 'close') { await close(); break; }
      if (line === 'status' || line === 'verify') console.log(JSON.stringify(await snapshot(line === 'verify')));
      else if (line === 'link' || line === 'link board' || line === 'link workbench') {
        const fresh = await links(), kind = line.slice(5);
        console.log(JSON.stringify({ type: 'link', ...fresh, url: kind === 'board' ? fresh.board : fresh.workbench }));
      } else console.log(JSON.stringify({ type: 'error', error: 'Use link [board|workbench], status, verify, or close.' }));
    } catch (error) {
      console.log(JSON.stringify({ type: 'error', command: line, error: error instanceof Error ? error.message : String(error) }));
    }
  }
  await close();
} catch (error) {
  console.error(error);
  await close(1);
}
