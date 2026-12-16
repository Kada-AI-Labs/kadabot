import assert from 'node:assert/strict';
import test from 'node:test';
import { fauxAssistantMessage, fauxProvider } from '@earendil-works/pi-ai';
import { createProjectAssistantsAccess } from '../src/project-assistants-access.js';
import { scriptedFixture } from './helpers.js';

test('assistant settings check each provider once and keep only saved models when auth is missing', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('unused'));
  t.after(() => f.close());
  for (const provider of ['offline', 'missing']) {
    f.models.setProvider(fauxProvider({ provider, models: [{ id: 'one', reasoning: true }, { id: 'two', reasoning: true }] }).provider);
  }
  const selected = { provider: 'offline', modelId: 'one' };
  const saved = { provider: 'missing', modelId: 'two' };
  await f.runtime.assistants.create({ workspace: f.workspace, name: 'Saved', instructions: 'Summarize.', tools: ['read'], model: saved });
  const checkAuth = f.models.checkAuth.bind(f.models);
  const calls = t.mock.method(f.models, 'checkAuth', async (id: string) => {
    if (id === 'offline') throw new Error('credential store offline');
    return id === 'missing' ? undefined : checkAuth(id);
  });
  const settings = createProjectAssistantsAccess(f.runtime.assistants, f.models, 'http://127.0.0.1:1',
    async () => ({}), async () => [], () => [], async () => selected).settings;
  const state = await settings.state(f.workspace);
  const providersInCatalog = new Set(f.models.getModels().map(model => model.provider));
  assert.equal(calls.mock.callCount(), providersInCatalog.size);
  assert.deepEqual(new Set(calls.mock.calls.map(call => call.arguments[0])), providersInCatalog);
  const providers = await f.runtime.providers.list();
  for (const model of state.models) {
    assert.equal(model.configured, providers.find(row => row.id === model.provider)?.authentication.configured);
  }
  const retained = state.models.filter(model => ['offline', 'missing'].includes(model.provider));
  assert.deepEqual(retained.map(({ provider, modelId }) => ({ provider, modelId })), [selected, saved]);
  assert.ok(retained.every(model => !model.configured && model.name && model.thinkingLevels.includes('high')));
  assert.deepEqual(state.defaultModel, selected);
  assert.deepEqual(state.roles[0]?.model, saved);
});

test('assistant settings start the independent reads before awaiting the role list', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('unused'));
  t.after(() => f.close());
  const roles = Promise.withResolvers<never[]>();
  t.mock.method(f.runtime.assistants, 'list', () => roles.promise);
  const skills = t.mock.fn(async () => []);
  const defaultModel = t.mock.fn(async () => f.settings.model);
  const settings = createProjectAssistantsAccess(f.runtime.assistants, f.models, 'http://127.0.0.1:1',
    async () => ({}), skills, () => [], defaultModel).settings;
  const pending = settings.state(f.workspace);
  roles.resolve([]);
  assert.equal(skills.mock.callCount(), 1);
  assert.equal(defaultModel.mock.callCount(), 1);
  assert.deepEqual((await pending).roles, []);
});
