import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test from 'node:test';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { serve } from '../src/server.js';
import { fakeRoutineClock, hasTool, scriptedFixture, until } from './helpers.js';

test('workbench saves scoped report follow-ups once and retains draft/version boundaries', async t => {
  const clock = fakeRoutineClock(Date.UTC(2026, 11, 1, 8));
  const f = await scriptedFixture(context => hasTool(context, 'task_submit')
    ? fauxAssistantMessage(fauxToolCall('task_submit', { summary: 'Scheduled result returned.', artifacts: [] }), { stopReason: 'toolUse' })
    : fauxAssistantMessage('Ready.'));
  await f.runtime.close();
  const socket = createServer();
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(resolve => socket.close(() => resolve()));
  const config = { ...f.settings, port };
  const daemon = await serve(config, { models: f.models, routineClock: clock });
  t.after(async () => { await daemon.close(); await f.close(); });
  const origin = 'http://127.0.0.1:' + port;
  const chat = await daemon.runtime.create('Current report conversation.', f.workspace, [], { chat: true, prepare: true });
  await until(() => daemon.runtime.status(chat.id), row => row.status === 'answered');
  const other = await daemon.runtime.create('Other local conversation.', f.workspace, [], { chat: true, prepare: true });
  const outsideWorkspace = join(f.directory, 'outside'); await mkdir(outsideWorkspace);
  const outside = await daemon.runtime.create('Other project.', outsideWorkspace, [], { chat: true, prepare: true });
  const link = await createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: f.workspace });
  let token = '';
  const post = (path: string, data: unknown) => fetch(origin + path, { method: 'POST', headers: {
    origin, 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}),
  }, body: JSON.stringify(data) });
  const session = await post('/workbench/session', { ticket: new URL(link.url).hash.slice(1) });
  token = (await session.json()).token;
  const get = (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + token } });
  const route = '/workbench/threads/' + chat.id + '/routines';
  const input = { requestId: randomUUID(), objective: 'Update the report using current project sources.',
    schedule: { kind: 'weekly', weekday: 2, time: '09:00', timeZone: 'UTC' },
    budget: { maxEstimatedCostUsd: .25, maxDurationMs: 60_000 } };

  const initial = await get(route);
  assert.equal(initial.status, 200);
  const projectFollowups = await get('/workbench/routines');
  assert.equal(projectFollowups.status, 200);
  assert.deepEqual((await projectFollowups.json()).routines, []);
  assert((await (await fetch(origin + '/health')).json()).capabilities.includes('workbench-routines'));
  assert.equal((await initial.json()).routines.length, 0);
  const preview = await post(route + '/preview', { schedule: input.schedule });
  assert.equal(preview.status, 200);
  assert.equal((await preview.json()).nextRunAt, '2026-12-01T09:00:00.000Z');
  const create = daemon.runtime.routines.create.bind(daemon.runtime.routines);
  daemon.runtime.routines.create = async (...args) => { await create(...args); throw new Error('Synthetic failure after persisted rule.'); };
  try { assert.equal((await post(route, input)).status, 500, 'An uncertain server failure must not be presented as a rejected save.'); }
  finally { daemon.runtime.routines.create = create; }
  const saved = await post(route, input);
  assert.equal(saved.status, 201);
  const rule = await saved.json();
  assert.equal(rule.status, 'scheduled'); assert.equal(rule.reportTo, chat.id); assert.equal(rule.workspace, f.workspace);
  assert.equal(rule.nextRunAt, '2026-12-01T09:00:00.000Z'); assert.equal(rule.lastOccurrence, undefined);
  const projectList = (await (await get('/workbench/routines')).json()).routines;
  assert.equal(projectList[0].sourceId, chat.id);
  assert.equal(projectList[0].sourceTitle, 'Current report conversation.');
  await daemon.runtime.routines.create({ ...input, id:'outside-project-rule', action:'task',workspace:outsideWorkspace,reportTo:outside.id });
  assert.equal((await(await get('/workbench/routines')).json()).routines.length,1,'The project list must not expose another workspace routine.');
  const replay = await post(route, input);
  assert.equal(replay.status, 201); assert.equal((await replay.json()).id, rule.id);
  assert.equal((await daemon.runtime.routines.list()).length, 2);
  assert.equal((await post(route, { ...input, objective: 'Changed intent with same request.' })).status, 409);
  assert.equal((await post(route, { ...input, requestId: randomUUID(), workspace: outsideWorkspace })).status, 400);
  assert.equal((await post(route, { ...input, requestId: randomUUID(), reportTo: other.id })).status, 400);
  assert.equal((await post(route, { ...input, requestId: randomUUID(), assistant: { id: randomUUID(), revision: 1 } })).status, 400);
  assert.equal((await post(route, { ...input, requestId: randomUUID(), schedule: { ...input.schedule, timeZone: 'Invalid/Zone' } })).status, 400);
  assert.equal((await post(route, { ...input, requestId: randomUUID(), budget: { ...input.budget, maxEstimatedCostUsd: 0 } })).status, 400);
  assert.equal((await get('/workbench/threads/' + outside.id + '/routines')).status, 404);
  assert.equal((await get('/workbench/threads/' + other.id + '/routines/' + rule.id)).status, 404);
  assert.equal((await post('/workbench/threads/' + other.id + '/routines/' + rule.id + '/pause', { requestId: randomUUID(), expectedRevision: 1 })).status, 404);

  const edit = { ...input, requestId: randomUUID(), expectedRevision: 1,
    schedule: { ...input.schedule, time: '09:30' } };
  const updated = await post(route + '/' + rule.id, edit);
  assert.equal(updated.status, 200); assert.equal((await updated.json()).revision, 2);
  assert.equal((await post(route + '/' + rule.id, { ...edit, requestId: randomUUID() })).status, 409);
  const repeatedEdit = await post(route + '/' + rule.id, edit);
  assert.equal(repeatedEdit.status, 200); assert.equal((await repeatedEdit.json()).revision, 2);
  const revisedCreate = await post(route, input);
  assert.equal(revisedCreate.status, 409);
  assert.equal((await revisedCreate.json()).current.id, rule.id, 'A lost creation response can reconcile the same rule after a later edit.');
  const pause = { expectedRevision: 2, requestId: randomUUID() };
  assert.equal((await post(route + '/' + rule.id + '/pause', pause)).status, 200);
  const detail = await (await get(route + '/' + rule.id)).json();
  assert.equal(detail.status, 'paused'); assert.equal(detail.schedule.time, '09:30');
  const resume = await post(route + '/' + rule.id + '/resume', { expectedRevision: 2, requestId: randomUUID() });
  assert.equal(resume.status, 200); assert.equal((await resume.json()).status, 'scheduled');
  assert.equal((await post(route + '/' + rule.id + '/pause', pause)).status, 200);
  assert.equal((await (await get(route + '/' + rule.id)).json()).status, 'scheduled', 'Replaying pause must not pause after a later resume.');
  assert.equal((await get('/v1/routines')).status, 401);
  const snapshot = await (await get('/workbench/threads/' + chat.id)).json();
  assert.equal(snapshot.followUp.executor, 'Kada');
  assert.equal(snapshot.followUp.routines[0].id, rule.id);
  clock.advanceTo(Date.UTC(2026, 11, 1, 9, 30));
  const delivered = await until(() => daemon.runtime.status(chat.id), row => row.threadReports.length === 1);
  assert.match(delivered.threadReports[0]!.summary, /Scheduled result/);
  const history = (await (await get(route + '/' + rule.id)).json()).history;
  assert.equal(history.length, new Set(history.map((row: { id: string }) => row.id)).size);
});
