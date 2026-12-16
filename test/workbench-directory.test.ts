import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { LocalRuntime } from '../src/runtime.js';
import { atomicJson } from '../src/util.js';
import { workbenchOverview } from '../src/workbench-overview.js';
import { workbenchProjectRoutines } from '../src/workbench-routines.js';
import { scriptedFixture, until } from './helpers.js';

test('a settled chat can start work, ask a question and settle again without stale sidebar or inbox state', async t => {
  const release = Promise.withResolvers<void>();
  const f = await scriptedFixture(async context => {
    const input = context.messages.findLast(msg => msg.role === 'user')?.content;
    if (input === 'Choose an output') {
      await release.promise;
      return fauxAssistantMessage(fauxToolCall('ask_user', { question: 'Which format?', options: ['CSV', 'JSON'] }), { stopReason: 'toolUse' });
    }
    return fauxAssistantMessage('Ready.');
  });
  t.after(async () => { release.resolve(); await f.close(); });
  const { runtime, workspace } = f;
  const { id } = await runtime.create('Prepare notes', workspace, [], { chat: true, prepare: true });
  await until(() => runtime.taskSummary(id), task => task.status === 'answered');
  const directory = () => runtime.workbenchDirectory(workspace);
  const overview = () => workbenchOverview(runtime, workspace);
  const first = await directory();
  assert.equal(first.rows[0]?.status, 'answered');
  assert.deepEqual(await directory(), first);
  assert.deepEqual((await overview()).running, []);
  await runtime.followUp(id, 'Choose an output', 'choose-output');
  await until(directory, value => value.rows[0]?.status === 'running');
  assert.deepEqual((await overview()).running.map(row => row.id), [id]);
  release.resolve();
  const waiting = await until(() => runtime.taskSummary(id), task => task.status === 'waiting_user' && task.submission?.status === 'done');
  const open = await directory();
  assert.equal(open.rows[0]?.group, 'pending');
  assert.deepEqual(open.inbox, await runtime.notifications(workspace));
  assert.equal(open.inbox[0]?.detail, 'Which format?');
  assert.equal(open.inbox[0]?.readAt, null);
  assert.equal((await overview()).pending[0]?.summary, 'Which format?');
  await runtime.readTaskNotifications(id);
  assert.equal(typeof (await directory()).inbox[0]?.readAt, 'number');
  await runtime.answerQuestion(id, waiting.userQuestion!.id, 'choose-csv', 'CSV');
  await until(() => runtime.taskSummary(id), task => task.status === 'answered' && task.submission?.requestId === 'user:choose-csv');
  assert.deepEqual(await directory(), first);
  assert.deepEqual((await overview()).pending, []);
});

test('directory and follow-ups honor the current original chat, workspace, rename, archive and reopen', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('Ready.'));
  t.after(() => f.close());
  const { runtime, workspace } = f;
  const other = join(f.directory, 'other');
  await mkdir(other);
  const loginTasks = () => runtime.browserLoginTasks(workspace);
  assert.deepEqual(await loginTasks(), []);
  const { id } = await runtime.create('Original', workspace, [], { chat: true, prepare: true });
  assert.deepEqual(await loginTasks(), [{ id, title: 'Original', kind: 'task', control: 'active' }]);
  await until(() => runtime.taskSummary(id), task => task.status === 'answered');
  const directory = () => runtime.workbenchDirectory(workspace);
  const routines = () => workbenchProjectRoutines(runtime, workspace);
  assert.deepEqual((await routines()).routines, []);
  for (const time of ['09:00', '10:00']) {
    await runtime.routines.create({ id: 'test-' + time.slice(0, 2), workspace, action: 'task', reportTo: id,
      objective: 'Send a summary', schedule: { kind: 'daily', time, timeZone: 'UTC' },
      budget: { maxEstimatedCostUsd: .25, maxDurationMs: 60_000 } });
  }
  assert.deepEqual((await routines()).routines.map(row => row.sourceTitle), ['Original', 'Original']);
  assert.deepEqual((await workbenchProjectRoutines(runtime, other)).routines, []);
  assert.deepEqual((await runtime.workbenchDirectory(other)).rows, []);
  assert.deepEqual((await directory()).rows.map(row => row.id), [id]);
  const renamed = await runtime.editThread(id, { revision: 0, title: 'Edited' });
  assert.equal((await loginTasks())[0]?.title, 'Edited');
  assert.equal((await directory()).rows[0]?.thread?.title, 'Edited');
  assert.deepEqual((await routines()).routines.map(row => row.sourceTitle), ['Edited', 'Edited']);
  const archived = await runtime.editThread(id, { revision: renamed.revision, archived: true });
  assert.deepEqual(await loginTasks(), []);
  assert.deepEqual((await directory()).rows, []);
  assert.deepEqual((await routines()).routines, []);
  await runtime.editThread(id, { revision: archived.revision, archived: false });
  const restored = await directory();
  assert.equal(restored.rows[0]?.thread?.title, 'Edited');
  assert.equal((await routines()).routines.length, 2);
  await runtime.close();
  const reopened = new LocalRuntime(f.settings, { models: f.models });
  try {
    assert.deepEqual(await reopened.workbenchDirectory(workspace), restored);
    assert.equal((await reopened.browserLoginTasks(workspace))[0]?.title, 'Edited');
    assert.deepEqual((await workbenchProjectRoutines(reopened, workspace)).routines.map(row => row.sourceTitle), ['Edited', 'Edited']);
  } finally { await reopened.close(); }
});

test('metadata snapshots isolate callers and observe external writes while the runtime stays open', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('Ready.'));
  t.after(() => f.close());
  const { runtime, workspace } = f;
  const { id } = await runtime.create('Original', workspace, [], { chat: true, prepare: true });
  await until(() => runtime.taskSummary(id), task => task.status === 'answered');
  await runtime.editThread(id, { revision: 0, title: 'Edited' });
  const directory = () => runtime.workbenchDirectory(workspace);
  await directory();
  const meta = await runtime.metadata(id);
  meta.thread!.title = 'Caller edit';
  (await directory()).rows[0]!.thread!.title = 'Caller edit';
  assert.equal((await runtime.metadata(id)).thread?.title, 'Edited');
  const file = join(f.directory, 'tasks', id, 'task.json');
  meta.thread!.title = 'External edit';
  await writeFile(file, JSON.stringify(meta));
  assert.equal((await runtime.browserLoginTasks(workspace))[0]?.title, 'External edit');
  assert.equal((await directory()).rows[0]?.thread?.title, 'External edit');
  await atomicJson(file, { ...meta, workspace: join(workspace, 'other') });
  assert.deepEqual(await runtime.browserLoginTasks(workspace), []);
  assert.deepEqual((await directory()).rows, []);
  await atomicJson(file, meta);
  assert.equal((await runtime.metadata(id)).workspace, workspace);
});
