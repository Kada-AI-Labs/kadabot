import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { BACKGROUND_CONTEXT as context } from '@earendil-works/chord/context';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { Questions } from '../src/questions.js';
import { serve } from '../src/server.js';
import { scriptedFixture, until } from './helpers.js';

const call = (name: string, args: Record<string, unknown>) => fauxAssistantMessage(fauxToolCall(name, args), { stopReason: 'toolUse' });

async function scopedWorkbench(t: TestContext, fixture: Awaited<ReturnType<typeof scriptedFixture>>) {
  await fixture.runtime.close();
  const socket = createServer();
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(resolve => socket.close(() => resolve()));
  const config = { ...fixture.settings, port }, daemon = await serve(config, { models: fixture.models });
  t.after(async () => { await daemon.close(); await fixture.close(); });
  const origin = 'http://127.0.0.1:' + port;
  const { url } = await createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace });
  const session = await fetch(origin + '/workbench/session', { method: 'POST', headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ ticket: new URL(url).hash.slice(1) }) });
  assert.equal(session.status, 200);
  const { token } = await session.json() as { token: string };
  const get = (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + token } });
  const post = (path: string, body: unknown) => fetch(origin + path, { method: 'POST', headers: { origin, 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
  return { runtime: daemon.runtime, get, post, async read(id: string) {
    const response = await get('/workbench/threads/' + id);
    assert.equal(response.status, 200);
    return response.json();
  } };
}

test('scoped question receipts contain only saved native answers, preserving exact and free text across replay', async t => {
  const fixture = await scriptedFixture(c => {
    const input = c.messages.filter(message => message.role === 'user').map(message => String(message.content));
    if (input.includes('请使用 JSON。\napi_key=synthetic-free-private')) return fauxAssistantMessage('已收到格式与排版信息。');
    if (input.includes('CSV')) return call('ask_user', { question: '是否缩进？', options: ['是', '否'] });
    return call('ask_user', { question: '选择格式？', options: ['CSV', 'XLSX'], detail: '只选择格式，不执行导出。' });
  });
  const page = await scopedWorkbench(t, fixture), id = randomUUID(), route = '/workbench/threads/' + id;
  assert.equal((await page.post('/workbench/threads', { id, message: '选择格式' })).status, 201);
  const first = await until(() => page.runtime.status(id), row => row.status === 'waiting_user' && row.submission?.status === 'done');
  const question = first.userQuestion!;
  assert.deepEqual((await page.read(id)).questionHistory, []);
  const input = { questionId: question.id, requestId: 'choose-format', message: 'CSV' };
  assert.equal((await page.post(route + '/messages', input)).status, 200);
  const second = await until(() => page.runtime.status(id), row => row.status === 'waiting_user' && row.submission?.status === 'done' && row.userQuestion?.id !== question.id);
  const active = page.runtime['active'].get(id)!;
  const originalAnswer = await active.harness.commit(tx => tx.submissionByRequest(active.root.id, 'user:choose-format'), context);
  assert(originalAnswer?.type === 'input' && originalAnswer.entry !== undefined);
  const receipt = { id: question.id, text: '选择格式？', options: ['CSV', 'XLSX'], detail: '只选择格式，不执行导出。', createdAt: question.createdAt,
    status: 'answered', answer: { text: 'CSV' }, answerSequence: Number(originalAnswer.entry) };
  assert.deepEqual((await page.read(id)).questionHistory, [receipt]);
  assert.equal((await page.read(id)).messages.find((message: { sequence: number }) => message.sequence === receipt.answerSequence).text, 'CSV');
  assert.equal((await page.post(route + '/messages', input)).status, 200);
  assert.deepEqual((await page.read(id)).questionHistory, [receipt]);
  assert.equal((await page.read(id)).userQuestion.id, second.userQuestion!.id);
  assert.equal((await page.post(route + '/messages', { ...input, message: 'XLSX' })).status, 409);
  const freeText = { questionId: second.userQuestion!.id, requestId: 'free-format', message: '请使用 JSON。\napi_key=synthetic-free-private' };
  assert.equal((await page.post(route + '/messages', freeText)).status, 200);
  await until(() => page.runtime.status(id), row => row.status === 'answered');
  const nativeFreeText = await active.harness.commit(tx => tx.submissionByRequest(active.root.id, 'user:free-format'), context);
  assert(nativeFreeText?.type === 'input' && nativeFreeText.entry !== undefined);
  const received = (await page.read(id)).questionHistory;
  assert.deepEqual(received, [receipt, { id: second.userQuestion!.id, text: '是否缩进？', options: ['是', '否'], createdAt: second.userQuestion!.createdAt,
    status: 'answered', answer: { text: '请使用 JSON。\n[凭据内容已省略]' }, answerSequence: Number(nativeFreeText.entry) }]);
  assert.equal((await page.post(route + '/messages', freeText)).status, 200);
  assert.deepEqual((await page.read(id)).questionHistory, received);
  assert.equal((await page.runtime.status(id)).messages.filter(message => message.role === 'user' && message.content === freeText.message).length, 1);
  assert(!Object.hasOwn(await page.runtime.status(id), 'questionHistory'));
  assert.equal((await page.post(route + '/messages', { requestId: 'same-text-new-turn', message: freeText.message })).status, 200);
  await until(() => page.runtime.status(id), row => row.status === 'answered' && row.submission?.requestId === 'user:same-text-new-turn');
  const duplicate = await page.read(id);
  const sameTextMessages = duplicate.messages.filter((message: { role: string; text: string }) => message.role === 'user' && message.text === '请使用 JSON。\n[凭据内容已省略]');
  assert.equal(sameTextMessages.length, 2);
  assert.equal(new Set(sameTextMessages.map((message: { sequence: number }) => message.sequence)).size, 2);
  assert.equal(sameTextMessages.filter((message: { sequence: number }) => message.sequence === nativeFreeText.entry).length, 1);
  assert.deepEqual(duplicate.questionHistory, received);
  for (let n = 0; n < 16; n++) {
    const requestId = 'later-turn-' + n;
    assert.equal((await page.post(route + '/messages', { requestId, message: '后续普通消息 ' + n })).status, 200);
    await until(() => page.runtime.status(id), row => row.status === 'answered' && row.submission?.requestId === 'user:' + requestId);
  }
  const latest = await page.read(id);
  assert.deepEqual(latest.questionHistory, received);
  assert(!latest.messages.some((message: { sequence: number }) => message.sequence === nativeFreeText.entry));
  assert(latest.before);
  const earlierResponse = await page.get(route + '?before=' + latest.before);
  assert.equal(earlierResponse.status, 200);
  const earlier = await earlierResponse.json();
  assert.ok(earlier.activity.some((item: { name?: string }) => item.name === 'ask_user'));
  assert.equal(new Set(earlier.activity.map((item: { id: string }) => item.id)).size, earlier.activity.length);
  assert(!JSON.stringify(earlier.activity).includes('synthetic-free-private'));
  assert.equal(earlier.messages.find((message: { sequence: number }) => message.sequence === nativeFreeText.entry).text, '请使用 JSON。\n[凭据内容已省略]');
  assert.deepEqual((await page.read(id)).questionHistory, received);
  const other = join(fixture.directory, 'other');
  await mkdir(other);
  const foreign = await page.runtime.create('Other project', other, [], { chat: true });
  assert.equal((await page.get('/workbench/threads/' + foreign.id)).status, 404);
  assert.equal((await page.get('/v1/tasks/' + id)).status, 401);
});

test('question history keeps eight chronological ordinary receipts and excludes unresolved and protected saved records', async t => {
  const fixture = await scriptedFixture(() => fauxAssistantMessage('工作区已就绪。'));
  const page = await scopedWorkbench(t, fixture), chat = await page.runtime.create('Seed original chat', fixture.workspace, [], { chat: true });
  const idle = await until(() => page.runtime.status(chat.id), row => row.status === 'answered');
  const active = page.runtime['active'].get(chat.id)!;
  await active.harness.commit(async tx => {
    const state = await tx.doc(Questions, active.root.id), submissionId = idle.submission!.id;
    for (let n = 1; n <= 10; n++) {
      const id = String(100 + n);
      state.questions[id] = { id, text: 'Question ' + n, options: ['CSV', 'XLSX'], createdAt: n, submissionId,
        revision: 1, epoch: 2, browserDriver: 'internal-driver', ...(n === 4 ? { retired: true as const } : { answer: { requestId: 'internal-' + n, text: 'CSV' } }) };
    }
    Object.assign(state.questions['110']!, { text: 'Question 10\npassword=synthetic-question-private', options: ['CSV', 'token=synthetic-option-private'],
      detail: 'Original context\napi_key=synthetic-detail-private', retired: true, answer: { requestId: 'internal-10', text: 'Free answer\nsecret=synthetic-answer-private' } });
    const base = { options: ['Yes', 'No'], submissionId, createdAt: 20 };
    state.questions['201'] = { ...base, id: '201', text: 'Old unresolved question' };
    state.questions['202'] = { ...base, id: '202', text: 'Current unanswered question' };
    state.current = '202';
    state.questions['203'] = { ...base, id: '203', text: 'Private credential destination', answer: { requestId: 'private-credential', text: 'Credential saved.' },
      credential: { name: 'private-reports', origin: 'https://private.invalid', auth: { type: 'bearer' }, expectedRevision: 0 } };
    state.questions['204'] = { ...base, id: '204', text: 'Private browser handoff', browserSignIn: 'login', browserDriver: 'private-browser', retired: true };
  }, context);
  const history = (await page.read(chat.id)).questionHistory;
  assert.deepEqual(history.map((entry: { id: string }) => entry.id), ['103', '104', '105', '106', '107', '108', '109', '110']);
  assert.deepEqual(history[1], { id: '104', text: 'Question 4', options: ['CSV', 'XLSX'], createdAt: 4, status: 'ended' });
  assert.deepEqual(history[7], { id: '110', text: 'Question 10\n[凭据内容已省略]', options: ['CSV', '[凭据内容已省略]'],
    detail: 'Original context\n[凭据内容已省略]', createdAt: 10, status: 'answered', answer: { text: 'Free answer\n[凭据内容已省略]' } });
  assert(!/private|requestId|submissionId|revision|epoch|browserDriver|credential|browserSignIn/.test(JSON.stringify(history)));
  assert.deepEqual((await page.read(chat.id)).questionHistory, history);
});

test('native protected credential questions remain outside workbench receipts after their saved answer', async t => {
  const fixture = await scriptedFixture(c => c.messages.some(message => message.role === 'user' && String(message.content).includes('Credential reports declined'))
    ? fauxAssistantMessage('No credential saved.')
    : call('request_credential', { name: 'reports', origin: 'https://api.example', auth: { type: 'bearer' }, label: 'Reports', reason: 'Read reports.' }));
  const page = await scopedWorkbench(t, fixture), chat = await page.runtime.create('Request a protected credential', fixture.workspace, [], { chat: true });
  const pending = await until(() => page.runtime.status(chat.id), row => row.status === 'waiting_user' && row.submission?.status === 'done');
  assert(pending.userQuestion?.credential);
  assert.deepEqual((await page.read(chat.id)).questionHistory, []);
  await page.runtime.provideCredential(chat.id, pending.userQuestion.id, undefined);
  await until(() => page.runtime.status(chat.id), row => row.status === 'answered');
  assert.deepEqual((await page.read(chat.id)).questionHistory, []);
});
