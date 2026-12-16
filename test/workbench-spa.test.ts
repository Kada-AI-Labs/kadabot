import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test from 'node:test';
import { fauxAssistantMessage, fauxProvider, fauxText, fauxThinking, fauxToolCall, getSupportedThinkingLevels } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { cloudModels } from '../src/models.js';
import { serve } from '../src/server.js';
import { scriptedFixture, until } from './helpers.js';

test('GET /workbench/threads keeps configured cloud models and the unconfigured selection with its thinking levels', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('unused'));
  await f.runtime.close();
  const models = cloudModels();
  models.checkAuth = async id => id === 'siliconflow' ? { type: 'api_key', source: 'fixture' } : undefined;
  const selected = models.getModels().find(model => model.provider !== 'siliconflow' && model.reasoning);
  assert.ok(selected);
  const model = { provider: selected.provider, modelId: selected.id };
  const socket = createServer();
  await new Promise<void>(done => socket.listen(0, '127.0.0.1', done));
  const address = socket.address();
  assert.ok(address && typeof address === 'object');
  await new Promise<void>(done => socket.close(() => done()));
  const config = { ...f.settings, model, port: address.port };
  const server = await serve(config, { models });
  t.after(async () => { await server.close(); await f.close(); });
  const link = await createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: f.workspace });
  const { origin, hash } = new URL(link.url);
  const session = await fetch(origin + '/workbench/session', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ticket: hash.slice(1) }),
  });
  const { token } = await session.json();
  const response = await fetch(origin + '/workbench/threads', { headers: { authorization: 'Bearer ' + token } });
  assert.equal(response.status, 200);
  const directory = await response.json();
  assert.deepEqual(directory.model, model);
  assert.deepEqual(directory.models, models.getModels()
    .filter(entry => entry.provider === 'siliconflow' || (entry.provider === model.provider && entry.id === model.modelId))
    .map(entry => ({
      provider: entry.provider, modelId: entry.id, name: entry.name,
      configured: entry.provider === 'siliconflow', thinkingLevels: getSupportedThinkingLevels(entry),
    })));
});

test('workbench model/thinking choices are pinned and idempotent; folded evidence comes from the original Pi transcript', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('unused')); await f.runtime.close();
  const faux = fauxProvider({ provider: 'local-test', models: [{ id: 'scripted', reasoning: true }] });
  faux.setResponses(Array.from({ length: 12 }, () => context => context.messages.some(row => row.role === 'toolResult' && row.toolName === 'read')
    ? fauxAssistantMessage([fauxThinking('Use the original result.'), fauxText('Original Pi answer')])
    : fauxAssistantMessage([fauxThinking('Read the project source.'), fauxToolCall('read', { path: 'source.txt' })], { stopReason: 'toolUse' })));
  f.models.setProvider(faux.provider); await writeFile(join(f.workspace, 'source.txt'), 'Original source');
  const socket = createServer(); await new Promise<void>(done => socket.listen(0, '127.0.0.1', done)); const address = socket.address(); assert.ok(address && typeof address === 'object'); await new Promise<void>(done => socket.close(() => done()));
  const config = { ...f.settings, port: address.port }, server = await serve(config, { models: f.models }), origin = 'http://127.0.0.1:' + address.port;
  t.after(async () => { await server.close(); await f.close(); });
  const link = await createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: f.workspace });
  let token = '';
  const post = (path: string, body: unknown) => fetch(origin + '/workbench' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
  token = (await (await post('/session', { ticket: new URL(link.url).hash.slice(1) })).json()).token;
  const directory = await (await fetch(origin + '/workbench/threads', { headers: { Authorization: 'Bearer ' + token } })).json();
  const preview = directory.models.find((model: { provider: string }) => model.provider === 'local-test');
  assert.equal(preview.modelId, 'scripted');
  assert.equal(preview.configured, (await f.models.checkAuth('local-test')) !== undefined);
  assert.ok(preview.thinkingLevels.includes('high'));
  const id = randomUUID(), input = { id, message: 'Read the source.', executionMode: 'direct', modelSelection: { provider: 'local-test', modelId: 'scripted' }, thinkingLevel: 'high' };
  assert.equal((await post('/threads', input)).status, 201); assert.equal((await post('/threads', input)).status, 201);
  assert.equal((await post('/threads', { ...input, thinkingLevel: 'low' })).status, 409);
  await until(() => server.runtime.status(id), row => row.status === 'answered');
  const response = await fetch(origin + '/workbench/threads/' + id, { headers: { Authorization: 'Bearer ' + token } }), view = await response.json();
  assert.deepEqual(view.model, input.modelSelection); assert.equal(view.thinkingLevel, 'high');
  assert.ok(view.messages.some((row: { text: string }) => row.text === 'Original Pi answer'));
  assert.ok(view.activity.some((row: { kind: string; text: string }) => row.kind === 'thinking' && row.text === 'Read the project source.'));
  assert.ok(view.activity.some((row: { kind: string; name?: string; text: string }) => row.kind === 'tool' && row.name === 'read' && row.text.includes('source.txt')));
  assert.ok(view.activity.length <= 60); assert.ok(view.activity.every((row: object) => !('thinkingSignature' in row)));
});
