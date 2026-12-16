import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { fauxProvider, InMemoryCredentialStore, InMemoryModelsStore } from '@earendil-works/pi-ai';
import { ModelRuntime } from '@earendil-works/pi-coding-agent';
import { createModelLoginAccess } from '../src/model-login.js';
import { cloudModels } from '../src/models.js';
import { CustomModelProviders } from '../src/custom-model-providers.js';
import { ProviderSettings } from '../src/provider-settings.js';

async function listen(t: TestContext, server: Server) {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  return 'http://127.0.0.1:' + (server.address() as { port: number }).port;
}
const secret = 'fixture-private-token';
async function fixture(t: TestContext) {
  const dir = await mkdtemp(join(tmpdir(), 'kada-login-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const models = cloudModels();
  models.setProvider(fauxProvider({ provider: 'local-test', models: [{ id: 'scripted' }] }).provider);
  const settings = new ProviderSettings(dir, models);
  const custom = new CustomModelProviders(dir, models, (id, remaining) => settings.invalidateChecks(id, remaining));
  const server = createServer((req, res) => void access.handle(req, res, new URL(req.url!, origin)));
  const origin = await listen(t, server);
  const access = createModelLoginAccess(models, origin, undefined, async req => {
    let text = '';
    for await (const chunk of req) text += chunk;
    return JSON.parse(text);
  }, custom, dir);
  t.after(() => access.close());
  let cookie = '';
  async function call(action: string, body?: unknown, method = body ? 'POST' : 'GET', status = 200) {
    const result = await fetch(origin + '/remote/model-login/' + action, {
      method, headers: { cookie, origin, 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    const text = await result.text();
    assert.ok(!text.includes(secret));
    assert.equal(result.status, status, text.slice(0, 220));
    if (action === 'session') cookie = result.headers.get('set-cookie')!.split(';')[0]!;
    return JSON.parse(text);
  }
  async function open(provider?: string) {
    const [id, ticket] = new URL(access.create(provider).url).hash.slice(1).split(':');
    await call('session', { id, ticket });
  }
  return { models, dir, custom, call, open };
}

test('login catalog filters stubs and submits the first API key in one step, protecting replacement', async t => {
  const { models, call, open } = await fixture(t);
  await call('custom-providers', undefined, 'GET', 401);
  await open();
  const { providers } = await call('state');
  assert.ok(providers.every((p: any) => p.id !== 'local-test' && (p.oauth || p.apiKey)));
  assert.ok(providers.some((p: any) => p.id === 'openai' && p.oauth && p.apiKey && !p.replaces));
  const body = { provider: 'siliconflow', apiKey: secret };
  await call('api-key', body);
  const state = await call('state');
  assert.equal(state.result.ok, true);
  assert.equal(state.question, null);
  assert.equal(state.providers.find((p: any) => p.id === 'siliconflow').replaces, true);
  assert.equal((await models.getAuth('siliconflow'))?.auth.apiKey, secret);
  await call('api-key', body, 'POST', 409);
  await call('api-key', { ...body, replace: true });
  await open('openai');
  await call('custom-providers', undefined, 'GET', 403);
  await call('api-key', body, 'POST', 400);
});

test('authenticated CRUD, bounded discovery, protected storage, runtime restore and real Pi completion', async t => {
  const { dir, call, open, models } = await fixture(t);
  await open();
  let auth = '', mode = 'success';
  const origin = await listen(t, createServer(async (req, res) => {
    auth = req.headers.authorization ?? '';
    if (req.url === '/v1/chat/completions') {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      assert.equal(JSON.parse(raw).model, 'local-1');
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      res.end('data: {"id":"mock","model":"local-1","choices":[{"index":0,"delta":{"role":"assistant","content":"OK"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n');
      return;
    }
    assert.equal(req.url, '/v1/models');
    if (mode === 'redirect') { res.writeHead(302, { location: '/redirected' }); res.end(); return; }
    res.end(JSON.stringify({ data: [{ id: mode === 'echo' ? secret : 'local-1', name: secret }, { id: 'local-1' }] }));
  }));
  const connection = { baseUrl: origin + '/v1/', apiKey: secret };
  const path = 'custom-providers';
  const discover = path + '/discover';
  const found = await call(discover, connection);
  assert.deepEqual(found.models, [{ id: 'local-1', name: 'local-1' }]);
  assert.equal(auth, 'Bearer ' + secret);
  const { provider } = await call(path, { name: 'Test', ...connection, ...found });
  const id = provider.id;
  assert.equal(provider.hasKey, true);
  assert.equal(models.getModel(id, 'local-1')?.api, 'openai-completions');
  assert.equal((await call(path)).providers[0].name, 'Test');
  const file = await readFile(join(dir, 'custom-model-providers.json'), 'utf8');
  assert.ok(!file.includes(secret) && JSON.parse(file).ciphertext);
  const runtime = await ModelRuntime.create({ credentials: new InMemoryCredentialStore(), modelsPath: null,
    modelsStore: new InMemoryModelsStore(), refreshOnCreate: false, allowModelNetwork: false });
  const restored = new CustomModelProviders(dir, runtime);
  await restored.restore();
  assert.equal(runtime.getModel(id, 'local-1')?.name, 'local-1');
  const settings = new ProviderSettings(dir, runtime);
  const ref = { provider: id, modelId: 'local-1' };
  assert.equal((await settings.check(ref)).status, 'available');
  assert.equal(auth, 'Bearer ' + secret);
  await settings.select(ref, dir);
  assert.deepEqual(await settings.selected(undefined, dir), ref);
  await call(path + '/' + id, { name: 'Edited', baseUrl: connection.baseUrl, models: [{ id: 'other' }] }, 'PUT');
  assert.ok(!models.getModel(id, 'local-1') && models.getModel(id, 'other'));
  assert.equal((await settings.list()).find(p => p.id === id)?.models[0]?.check, undefined);
  await call(discover, { id, baseUrl: connection.baseUrl });
  assert.equal(auth, 'Bearer ' + secret);
  await call(discover, { id, baseUrl: origin + '/different' }, 'POST', 400);
  mode = 'echo';
  await call(discover, connection, 'POST', 400);
  mode = 'redirect';
  await call(discover, connection, 'POST', 502);
  await call(path + '/' + id, undefined, 'DELETE');
  assert.equal(models.getProvider(id), undefined);
  assert.deepEqual((await call(path)).providers, []);
  const reopened = new CustomModelProviders(dir, cloudModels());
  await reopened.restore();
  assert.deepEqual(reopened.list(), []);
});

test('discovery and save reject private destinations and embedded credentials, allow local keyless models', async t => {
  const { call, open } = await fixture(t);
  await open();
  const draft = { name: 'Local', models: [{ id: 'example' }] };
  for (const baseUrl of ['http://example.com/v1', 'https://10.0.0.1', 'https://169.254.169.254',
    'https://[::ffff:192.168.1.1]', 'https://[fc00::1]', 'https://user:pass@api.example.com', 'http://localhost/v1?token=key', 'file:///x']) {
    await call('custom-providers/discover', { baseUrl, apiKey: secret }, 'POST', 400);
    await call('custom-providers', { ...draft, baseUrl, apiKey: secret }, 'POST', 400);
  }
  await call('custom-providers', { ...draft, baseUrl: 'http://localhost:11434/v1', name: secret, apiKey: secret }, 'POST', 400);
  const result = await call('custom-providers', { ...draft, baseUrl: 'http://localhost:11434/v1' });
  assert.equal(result.provider.hasKey, false);
});
