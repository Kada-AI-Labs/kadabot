import assert from 'node:assert/strict';
import test from 'node:test';
import { fauxAssistantMessage, fauxToolCall, type ToolResultMessage } from '@earendil-works/pi-ai';
import { fakeRoutineClock, hasTool, scriptedFixture, until } from './helpers.js';
import { workbenchFollowUp, workbenchProjectRoutines } from '../src/workbench-routines.js';
import { webExtension } from '../src/web.js';
import { Workspace } from '../src/workspace.js';

const call = (name: string, args: Record<string, unknown>) =>
  fauxAssistantMessage(fauxToolCall(name, args), { stopReason: 'toolUse' });

test('a personal schedule waits for a choice, runs at local 09:00 and returns a cited result to the source chat', async t => {
  const start = Date.UTC(2026, 11, 18, 0, 59);
  const clock = fakeRoutineClock(start);
  const source = 'https://example.org/updates';
  const choices = ['搜索免费 API 额度变化', '搜索 AI Agent 落地案例'];
  const requests: string[] = [];
  const saved = process.env.DEEPSEEK_API_KEY;
  delete process.env.DEEPSEEK_API_KEY;
  t.after(() => { if (saved !== undefined) process.env.DEEPSEEK_API_KEY = saved; });
  let key = 'fixture-before';
  const f = await scriptedFixture(context => {
    const last = context.messages.findLastIndex(m => m.role === 'user');
    const text = JSON.stringify(context.messages[last]?.content);
    const results = context.messages.slice(last + 1).filter((m): m is ToolResultMessage => m.role === 'toolResult');
    if (hasTool(context, 'task_submit')) {
      if (!results.length) return call('web_search', { query: 'API updates', count: 1 });
      if (!results.some(row => row.toolName === 'web_fetch')) return call('web_fetch', { url: source });
      return call('task_submit', { summary: '本期已核对额度 ' + source, artifacts: [] });
    }
    if (text.includes('INDEPENDENT_THREAD_REPORT')) return fauxAssistantMessage('已收到日报。');
    if (!text.includes(choices[0]!)) return call('ask_user', {
      question: '每天早上九点搜什么？', options: choices, detail: '选定后每天执行，每次上限 1 美元、2 分钟。',
    });
    if (!results.length) return call('routines_info', {});
    const info = JSON.parse(results[0]!.content.find(part => part.type === 'text')!.text);
    if (results.length === 1) return call('routine_create', {
      displayTitle: '免费 API 额度变化', objective: '联网搜索免费 API 额度变化并核实来源。', schedule: { kind: 'daily', time: '09:00', timeZone: 'Asia/Shanghai' },
      budget: info.suggestedBudget,
    });
    return fauxAssistantMessage('已安排。');
  }, {}, async workspace => [webExtension(await Workspace.open(workspace), {
    models: { getAuth: async provider => {
      assert.equal(provider, 'deepseek');
      return { auth: { apiKey: key } };
    } },
    fetch: async (url, init) => {
      requests.push(String(url));
      assert.equal(init?.redirect, 'error');
      assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer ' + key);
      key = 'fixture-rotated';
      return Response.json(String(url).endsWith('/search')
        ? { results: [{ title: 'Updates', url: source, snippet: 'Example' }] }
        : { title: 'Updates', content: 'Verified example' });
    },
  })], { routineClock: clock });
  t.after(() => f.close());
  const chat = await f.runtime.create('帮我没有搜索agent 每天9点发我', f.workspace, [], {
    chat: true, origin: 'workbench', directExecution: true,
  });
  const waiting = await until(() => f.runtime.status(chat.id), s => s.status === 'waiting_user' && s.submission?.status === 'done');
  assert.deepEqual(waiting.userQuestion?.options, choices);
  assert.equal((await f.runtime.routines.list()).length, 0);
  const answer = () => f.runtime.answerQuestion(chat.id, waiting.userQuestion!.id, 'pick-1', choices[0]!);
  await answer();
  await until(() => f.runtime.status(chat.id), s => s.status === 'answered');
  await answer();
  const receipt = await workbenchFollowUp(f.runtime, chat);
  assert.equal(receipt?.routines.length, 1);
  assert.equal(receipt.routines[0]!.displayTitle, '免费 API 额度变化');
  assert.equal(receipt.routines[0]!.objective, '联网搜索免费 API 额度变化并核实来源。');
  assert.equal(receipt.routines[0]!.nextRunAt, new Date(start + 60000).toISOString());
  assert.equal((await workbenchProjectRoutines(f.runtime, chat.workspace)).routines[0]!.id, receipt.routines[0]!.id);
  assert.deepEqual(requests, []);
  await until(async () => clock.waitingAt(start + 60000), Boolean);
  clock.advanceTo(start + 60000);
  const delivered = await until(() => f.runtime.status(chat.id), s => s.threadReports.length === 1);
  assert.deepEqual(requests, ['https://api.deepseek.com/v1/tools/search', 'https://api.deepseek.com/v1/tools/fetch']);
  assert(delivered.threadReports[0]!.summary.includes(source));
  assert(!JSON.stringify(delivered).includes('fixture-rotated'));
});
