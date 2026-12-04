import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createAssistantMessageEventStream, createModels, fauxAssistantMessage, fauxProvider } from '@earendil-works/pi-ai';
import { DailyBudget, dailyBudgetModels, nextLocalMidnight } from '../src/daily-budget.js';

test('Pi streaming records usage once, blocks new calls at the daily limit and resumes after disabling it', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'kada-budget-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const notices: string[] = [];
  const budget = new DailyBudget(directory, async () => ({ cost: 0, tokens: 0, unknownPrice: false }), async (_day, text) => { notices.push(text); });
  await budget.save({ limitUsd: .000001, timeZone: 'UTC' });
  const faux = fauxProvider({ provider: 'daily-budget-test', models: [{ id: 'scripted' }] });
  const models = createModels();
  models.setProvider(faux.provider);
  const message = fauxAssistantMessage('Original streamed reply.');
  message.usage = { input: 10, output: 5, cacheRead: 0, cacheWrite: 0, totalTokens: 15,
    cost: { input: .6, output: .4, cacheRead: 0, cacheWrite: 0, total: 1 } };
  const calls=t.mock.method(models,'streamSimple',()=>{
    const output=createAssistantMessageEventStream();
    output.push({type:'done',reason:'stop',message});
    output.end(message);
    return output;
  });
  const wrapped = dailyBudgetModels(models, budget, () => true), model = faux.getModel();
  const context = { messages: [{ role: 'user' as const, content: 'Hello', timestamp: Date.now() }] };
  const stream = wrapped.streamSimple(model, context);
  const events = [];
  for await (const event of stream) events.push(event.type);
  assert(events.includes('done'));
  const reply = await stream.result();
  assert.equal(reply.stopReason, 'stop');
  await budget.record(reply, true);
  assert(reply.usage.cost.total > 0);
  assert.equal((await budget.state()).usedUsd, reply.usage.cost.total);
  assert.equal((await budget.state()).tokens, reply.usage.totalTokens);
  const blocked = await wrapped.streamSimple(model, context).result();
  assert.equal(blocked.stopReason, 'error');
  assert.match(blocked.errorMessage ?? '', /Daily assistant budget reached/);
  await assert.rejects(wrapped.completeSimple(model, context), /Daily assistant budget reached/);
  assert.equal(calls.mock.callCount(), 1);
  assert.equal(notices.length, 1);
  await budget.save({ limitUsd: null, timeZone: 'UTC' });
  assert.equal((await wrapped.streamSimple(model, context).result()).stopReason, 'stop');
  assert.equal(calls.mock.callCount(), 2);
  t.mock.method(budget,'record',async()=>{throw new Error('Usage storage unavailable.');});
  const failed=await wrapped.streamSimple(model,context).result();
  assert.equal(failed.stopReason,'error');
  assert.match(failed.errorMessage??'',/Usage storage unavailable/);
});

test('daily reset follows the configured timezone across daylight-saving transitions', () => {
  assert.equal(nextLocalMidnight(new Date('2026-03-08T08:30:00Z'), 'America/Los_Angeles').toISOString(), '2026-03-09T07:00:00.000Z');
  assert.equal(nextLocalMidnight(new Date('2026-11-01T07:30:00Z'), 'America/Los_Angeles').toISOString(), '2026-11-02T08:00:00.000Z');
});
