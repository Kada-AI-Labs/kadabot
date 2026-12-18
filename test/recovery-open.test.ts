import assert from 'node:assert/strict';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { LocalRuntime } from '../src/runtime.js';
import { Workspace } from '../src/workspace.js';
import { scriptedFixture, until } from './helpers.js';

test('a pause requested during recovery takes precedence over the startup directory snapshot', async t => {
  const fixture = await scriptedFixture(() => fauxAssistantMessage('Recovered'));
  const runtime = new LocalRuntime(fixture.settings, { models: fixture.models });
  const started = Promise.withResolvers<void>(), release = Promise.withResolvers<void>();
  t.after(async () => { release.resolve(); await runtime.close(); await fixture.close(); });
  const ids: string[] = [];
  t.mock.method(fixture.runtime, 'open', async (meta: { id: string }) => {
    ids.push(meta.id);
    throw new Error('Interrupted after metadata save');
  });
  for (const name of ['Pause before starting', 'Recover first']) {
    await assert.rejects(fixture.runtime.create(name, fixture.workspace, [], { chat: true }), /Interrupted after metadata save/);
    await delay(5);
  }
  await fixture.runtime.close();
  const open = runtime['open'].bind(runtime);
  t.mock.method(runtime, 'open', async (...args: Parameters<typeof open>) => {
    if (args[1] && args[0].id === ids[1]) { started.resolve(); await release.promise; }
    return open(...args);
  });
  const recovering = runtime.recover();
  await Promise.race([started.promise, recovering]);
  const paused = runtime.pause(ids[0]!);
  release.resolve();
  await Promise.all([recovering, paused]);
  assert.equal((await runtime.metadata(ids[0]!)).control, 'paused');
  assert.equal(await runtime.hasRequest(ids[0]!, 'initial'), false);
  assert.equal(await runtime.hasRequest(ids[1]!, 'initial'), true);
});

test('a request during recovery does not reopen a session still being initialized', async t => {
  const fixture = await scriptedFixture(() => fauxAssistantMessage('Acknowledged.'));
  const runtime = new LocalRuntime(fixture.settings, { models: fixture.models });
  t.after(async () => { await runtime.close(); await fixture.close(); });
  const task = await fixture.runtime.create('Existing conversation', fixture.workspace, [], { chat: true });
  await until(() => fixture.runtime.status(task.id), s => s.status === 'answered');
  await fixture.runtime.close();

  const open = Workspace.open;
  const started = Promise.withResolvers<void>();
  let initializing = false;
  t.mock.method(Workspace, 'open', async (...args: Parameters<typeof open>) => {
    if (args[0] !== fixture.workspace) return open(...args);
    if (initializing) throw new Error('The original workspace is still being initialized');
    initializing = true;
    started.resolve();
    try {
      await delay(120);
      return await open(...args);
    } finally {
      initializing = false;
    }
  });

  const recovering = runtime.recover();
  await Promise.race([started.promise, recovering]);
  const [, state] = await Promise.all([recovering, runtime.status(task.id)]);
  assert.equal(state.status, 'answered');
  await runtime.followUp(task.id, 'More context', 'resume-check');
  const settled = await until(() => runtime.status(task.id), s => s.status === 'answered' && s.submission?.requestId === 'user:resume-check');
  assert.equal(settled.messages.filter(message => message.role === 'user' && message.content === 'More context').length, 1);
});
