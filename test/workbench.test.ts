import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test from 'node:test';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { BACKGROUND_CONTEXT } from '@earendil-works/chord/context';
import { createClient } from '../src/client.js';
import { serve } from '../src/server.js';
import { hasTool, scriptedFixture, until } from './helpers.js';

const source = '<!doctype html><meta charset="utf-8"><h1>报价摘要</h1><p>¥1,250</p>';
const call = (name: string, args: Record<string, unknown>) =>
  fauxAssistantMessage(fauxToolCall(name, args), { stopReason: 'toolUse' });

test('a workbench reply settling during pagination cannot return answered without the finished message', async t => {
  const release = Promise.withResolvers<void>();
  const fixture = await scriptedFixture(async () => {
    await release.promise;
    return fauxAssistantMessage('This is the final reply.');
  });
  await fixture.runtime.close();
  const socket = createServer();
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(resolve => socket.close(() => resolve()));
  const config = { ...fixture.settings, port };
  const daemon = await serve(config, { models: fixture.models });
  t.after(async () => { release.resolve(); await daemon.close(); await fixture.close(); });
  const client = createClient(config);
  const { url } = await client.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace });
  const { origin, hash } = new URL(url);
  const auth = await fetch(origin + '/workbench/session', { method: 'POST', headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ ticket: hash.slice(1) }) });
  assert.equal(auth.status, 200);
  const { token } = await auth.json();
  const { id } = await daemon.runtime.create('Read my note', fixture.workspace, [], { chat: true });
  const { root, storage } = daemon.runtime['active'].get(id)!;
  const read = root.entries.bind(root);
  t.mock.method(root, 'entries', async (...args: Parameters<typeof read>) => {
    const page = await read(...args);
    release.resolve();
    await until(() => storage.submissionByRequest(root.id, 'initial', BACKGROUND_CONTEXT), input => input?.status === 'done');
    return page;
  }, { times: 1 });
  const view = async () => {
    const response = await fetch(origin + '/workbench/threads/' + id, { headers: { authorization: 'Bearer ' + token } });
    assert.equal(response.status, 200);
    const snapshot = await response.json();
    if (snapshot.status === 'answered') assert.equal(snapshot.messages.at(-1)?.text, 'This is the final reply.');
    return snapshot;
  };
  await view();
  assert.equal((await view()).status, 'answered');
});

test('the scoped workbench reconnects to a real Pi conversation and opens its original verified delivery', async t => {
  const fixture = await scriptedFixture(context => {
    if (!hasTool(context, 'task_submit')) {
      const input = context.messages.findLast(message => message.role === 'user');
      if (!JSON.stringify(input?.content).includes('报价')) return fauxAssistantMessage('工作区已就绪。');
      return call('task_prepare', {
        outcome: '整理供应商报价', deliverables: ['报价摘要.html'], inputs: [], scope: ['仅操作工作区'],
        assumptions: [], questions: [], criteria: [{ text: '报价摘要可核对', method: 'inspect' }],
        checks: [{ type: 'file_exists', path: '报价摘要.html' }],
        budget: { maxEstimatedCostUsd: .25, maxDurationMs: 30000 },
      });
    }
    if (!context.messages.some(message => message.role === 'toolResult' && message.toolName === 'write')) {
      return call('write', { path: '报价摘要.html', content: source });
    }
    return call('task_submit', {
      summary: '三份报价已核对。', artifacts: ['报价摘要.html'],
      criteria: [{ id: 1, status: 'passed', evidence: '核对了报价摘要中的原始金额' }],
    });
  });
  await fixture.runtime.close();
  const socket = createServer();
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(resolve => socket.close(() => resolve()));
  const config = { ...fixture.settings, port };
  const daemon = await serve(config, { models: fixture.models });
  t.after(async () => { await daemon.close(); await fixture.close(); });
  const origin = 'http://127.0.0.1:' + port;
  const client = createClient(config);
  const other = join(fixture.directory, 'other');
  await mkdir(other);
  const outside = await daemon.runtime.create('其他项目会话', other, [], { chat: true, prepare: true });

  const shell = await fetch(origin + '/workbench?legacy=1');
  assert.equal(shell.status, 200);
  assert.match(shell.headers.get('content-security-policy') ?? '', /script-src 'nonce-/);
  assert.match(await shell.text(), /上下文检查器/);
  const { url } = await client.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace });
  const ticket = new URL(url).hash.slice(1);
  const post = (path: string, value: unknown, token?: string, caller = origin) => fetch(origin + path, {
    method: 'POST', headers: { 'content-type': 'application/json', origin: caller, ...(token ? { authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(value),
  });
  assert.equal((await post('/workbench/session', { ticket }, undefined, 'https://elsewhere.invalid')).status, 403);
  const session = await post('/workbench/session', { ticket });
  assert.equal(session.status, 200);
  const { token } = await session.json() as { token: string };
  assert.equal((await post('/workbench/session', { ticket })).status, 401);
  const get = (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + token } });
  assert.equal((await get('/v1/tasks')).status, 401);
  const budgetLink = await post('/workbench/links/dailyBudget', {}, token);
  assert.equal(budgetLink.status, 200);
  assert.equal(new URL((await budgetLink.json()).url).pathname, '/daily-budget');
  assert.equal((await get('/workbench/threads/' + outside.id)).status, 404);
  const id = randomUUID();
  const start = { id, message: '你好', workspace: other };
  assert.equal((await post('/workbench/threads', start, token)).status, 201);
  assert.equal((await post('/workbench/threads', start, token)).status, 201);
  assert.equal((await daemon.runtime.metadata(id)).workspace, fixture.workspace);
  const route = '/workbench/threads/' + id;
  const snapshot = async () => {
    const response = await get(route);
    assert.equal(response.status, 200);
    return response.json();
  };
  const replied = await until(snapshot, value =>
    value.status === 'answered' && value.messages.some((message: { text: string }) => message.text === '工作区已就绪。'),
  );
  assert(replied.messages.some((message: { text: string }) => message.text === '工作区已就绪。'));
  const input = { message: '把报价整理成对比页。', requestId: randomUUID() };
  assert.equal((await post(route + '/messages', input, token)).status, 200);
  assert.equal((await post(route + '/messages', input, token)).status, 200);
  const pending = await until(snapshot, value => value.status === 'awaiting_confirmation');
  assert.equal((await fetch(origin + '/workbench/overview')).status, 401);
  const overviewBefore = await (await get('/workbench/overview')).json();
  assert.deepEqual(overviewBefore.pending.map((task: { id: string }) => task.id), [id]);
  assert(!JSON.stringify(overviewBefore).includes(outside.id));
  assert.equal(pending.brief.budget.maxEstimatedCostUsd, .25);
  assert.equal(pending.messages.filter((message: { text: string }) => message.text === input.message).length, 1);
  const confirm = { revision: pending.brief.revision, digest: pending.briefDigest };
  assert.equal((await post(route + '/confirm', { ...confirm, digest: 'old' }, token)).ok, false);
  assert.equal((await post(route + '/confirm', confirm, token)).status, 200);
  const delivered = await until(snapshot, value => value.status === 'completed');
  const overviewAfter = await (await get('/workbench/overview')).json();
  assert.equal(overviewAfter.pending.length, 0);
  assert.equal(overviewAfter.delivered[0].id, id);
  assert.equal(overviewAfter.delivered[0].files[0].name, '报价摘要.html');
  assert.equal(overviewAfter.delivered[0].files[0].path, undefined);
  assert.equal(delivered.needsResume, false);
  const { deadlineAt } = await daemon.runtime.status(id);
  assert.ok(deadlineAt > Date.now());
  const clock = t.mock.method(Date, 'now', () => deadlineAt + 1);
  try { assert.equal((await snapshot()).needsResume, true); }
  finally { clock.mock.restore(); }
  assert.equal((await post(route + '/resume', {}, token)).status, 200);
  const resumed = await snapshot();
  assert.equal(resumed.needsResume, false);
  assert.equal(resumed.status, 'completed');
  assert.deepEqual(resumed.delivery, delivered.delivery);
  assert.deepEqual(resumed.files, delivered.files);
  assert.equal(delivered.files[0]?.name, '报价摘要.html');
  assert.equal(await readFile(join(fixture.workspace, '报价摘要.html'), 'utf8'), source);
  const previewRoute = route + '/files/0/preview';
  const preview = await post(previewRoute, { sha256: delivered.files[0]?.sha256 }, token);
  assert.equal(preview.status, 200);
  const result = await preview.json();
  assert.equal(result.kind, 'page');
  assert.equal(result.url, result.openUrl + '/document');
  const frame = await fetch(new URL(result.url, origin), { headers: { 'sec-fetch-dest': 'iframe', 'sec-fetch-site': 'same-origin' } });
  assert.equal(frame.status, 200);
  assert.match(frame.headers.get('content-security-policy') ?? '', /sandbox allow-scripts/);
  assert.match(await frame.text(), /报价摘要/);
  await writeFile(join(fixture.workspace, '报价摘要.html'), 'modified after verification');
  assert.equal((await post(previewRoute, { sha256: delivered.files[0]?.sha256 }, token)).status, 409);
  assert.equal((await (await get('/workbench/overview')).json()).delivered[0].files[0].state, 'changed');
  const directory = await (await get('/workbench/threads')).json();
  assert.equal(directory.project, fixture.workspace);
  assert.deepEqual(directory.threads.map((thread: { id: string }) => thread.id), [id]);
  assert.deepEqual(directory.inbox, await daemon.runtime.notifications(fixture.workspace));
  const item = await daemon.runtime.workItems.create({ workspace: fixture.workspace, title: '报价待办', objective: '把报价整理成对比页。', dueDate: '2026-12-03', timeZone: 'America/New_York' });
  const foreignItem = await daemon.runtime.workItems.create({ workspace: other, title: '别处任务', objective: 'Other project.', dueDate: '2026-12-02', timeZone: 'UTC' });
  const summary = await (await get('/workbench/overview')).json();
  assert.deepEqual(summary.upcoming.map((row: { id: string }) => row.id), [item.id]);
  assert.deepEqual(summary.counts, { open: 1, parked: 0, done: 0 });
  const prepare = '/workbench/work-items/' + item.id + '/prepare';
  const request = { revision: item.revision, requestId: randomUUID() };
  assert.equal((await post(prepare, request)).status, 401);
  assert.equal((await post('/workbench/work-items/' + foreignItem.id + '/prepare', request, token)).status, 404);
  assert.equal((await post(prepare, { ...request, confirmed: true }, token)).status, 400);
  const launched = await post(prepare, request, token);
  assert.equal(launched.status, 201);
  const launch = await launched.json();
  assert.deepEqual(await (await post(prepare, request, token)).json(), launch);
  const prepared = await until(() => daemon.runtime.status(launch.id), value => value.status === 'awaiting_confirmation');
  assert.equal(prepared.goal?.confirmation, undefined);
  assert.equal(prepared.workItem?.id, item.id);
  const launchedThread = (await (await get('/workbench/threads')).json()).threads.find((thread: { id: string }) => thread.id === launch.id);
  assert.deepEqual(launchedThread.workItem, { id: item.id, revision: item.revision });
  const refreshed = await (await get('/workbench/threads')).json();
  assert.deepEqual(refreshed.threads.map((row: { id: string }) => row.id), [launch.id, id]);
  assert.equal(refreshed.threads[0].group, 'pending');
  assert.deepEqual(refreshed.inbox, await daemon.runtime.notifications(fixture.workspace));
});
