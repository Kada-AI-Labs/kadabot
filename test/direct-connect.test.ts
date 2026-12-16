import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { createModels, fauxAssistantMessage, fauxProvider } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { CloudComputers } from '../src/cloud-computers.js';
import { cloudProviderSchema, createCloudProvider } from '../src/ports/cloud-provider.js';
import { LocalRuntime } from '../src/runtime.js';
import { serve } from '../src/server.js';
import { until } from './helpers.js';

async function fixture(t: TestContext) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'kada-direct-connect-')));
  const workspace = join(root, 'project'), dataDir = join(root, 'data'), home = join(root, 'home');
  await Promise.all([join(workspace, '.git'), dataDir, home].map(path => mkdir(path, { recursive: true })));
  t.after(() => rm(root, { recursive: true, force: true }));
  return { workspace, dataDir, home, root };
}

test('E2B and Boat freeze the resolved credential, detect rotation and reject malformed keys', async () => {
  for (const provider of ['boat', 'e2b']) {
    const config = cloudProviderSchema.parse({ provider, id: provider, name: provider, tokenEnv: 'KADA_TEST_RESOLVER' });
    let token: string | undefined = randomUUID();
    const original = token;
    const client = createCloudProvider(config, async (_url, init) => {
      const headers = new Headers(init?.headers);
      assert.equal(headers.get(provider === 'boat' ? 'Authorization' : 'X-API-Key'), (provider === 'boat' ? 'Bearer ' : '') + original);
      return Response.json(provider === 'boat' ? { sandboxes: [] } : []);
    }, () => token);
    assert.equal(client.credentialHash, createHash('sha256').update(original).digest('hex'));
    assert.equal(client.credentialCurrent(), true);
    token = randomUUID();
    assert.equal(client.credentialCurrent(), false);
    assert.deepEqual(await client.list(), []);
    for (const value of [undefined, '', 'a b', 'x\n', '中文', 'k'.repeat(8193)]) {
      assert.throws(() => createCloudProvider(config, undefined, () => value), { status: 503 });
    }
  }
});

test('local provider keys stay sealed, reopen on first use and rotate without stale bindings', async t => {
  const { dataDir, workspace } = await fixture(t);
  const e2b = randomUUID(), boat = randomUUID();
  const first = new CloudComputers(dataDir, []);
  const saved = await Promise.all([first.connectProvider({ provider: 'e2b', apiKey: e2b }),
    first.connectProvider({ provider: 'boat', apiKey: boat, id: 'second_boat', name: 'Boat 2' })]);
  assert.deepEqual(saved.map(item => [item.id, item.api, item.tokenEnv, item.source, item.credentialSource]), [
    ['e2b', 'https://api.e2b.dev', 'E2B_API_KEY', 'local', 'local'],
    ['second_boat', 'https://boat.dev/api/v1', 'BOAT_API_TOKEN', 'local', 'local'],
  ]);
  assert.equal(saved[0].domain, 'e2b.dev');
  assert.equal(saved[0].template, 'desktop');
  const binding = await first.managementBinding(workspace, 'e2b');
  const file = join(dataDir, 'cloud-providers.json'), raw = await readFile(file, 'utf8'), envelope = JSON.parse(raw);
  assert.equal(envelope.protection, process.platform === 'win32' ? 'windows-dpapi' : 'posix-user-key');
  if (process.platform !== 'win32') {
    assert.equal((await stat(file)).mode & 0o777, 0o600);
    assert.equal((await stat(join(dataDir, 'credential-keys', envelope.wrappedKey))).mode & 0o777, 0o600);
  }
  await first.close();
  const reopened = new CloudComputers(dataDir, [], { fetch: async (_url, init) => {
    assert.equal(new Headers(init?.headers).get('X-API-Key'), e2b);
    return Response.json([]);
  } });
  assert.deepEqual(await reopened.managementBinding(workspace, 'e2b'), binding);
  assert.deepEqual((await reopened.inventory(workspace, 'e2b')).machines, []);
  const state = await reopened.state(workspace);
  assert.deepEqual(state.providers, saved);
  for (const secret of [boat, e2b]) assert.ok(!JSON.stringify([state, saved, raw]).includes(secret));
  await reopened.connectProvider({ id: 'e2b', apiKey: randomUUID() });
  assert.notEqual((await reopened.managementBinding(workspace, 'e2b')).bindingKey, binding.bindingKey);
  await reopened.disconnectProvider('second_boat');
  await reopened.close();
  const again = new CloudComputers(dataDir, []);
  assert.deepEqual((await again.state(workspace)).providers.map(row => row.id), ['e2b']);
  await again.close();
});

test('config keys fall back locally, respect the environment, and never move to another endpoint', async t => {
  const { dataDir, workspace } = await fixture(t);
  const tokenEnv = 'KADA_TEMP_' + randomUUID().replaceAll('-', '');
  const provider = { provider: 'boat' as const, id: 'account', name: 'My account', tokenEnv, api: 'https://example.invalid/v1' };
  const cloud = new CloudComputers(dataDir, [provider]);
  t.after(() => { delete process.env[tokenEnv]; });
  assert.equal((await cloud.state(workspace)).providers[0]?.credentialSource, 'none');
  await assert.rejects(cloud.disconnectProvider('account'), { status: 409 });
  const saved = await cloud.connectProvider({ id: provider.id, apiKey: randomUUID() });
  assert.equal(saved.source, 'config');
  assert.equal(saved.credentialSource, 'local');
  const binding = await cloud.managementBinding(workspace, provider.id);
  await cloud.close();
  const changed = new CloudComputers(dataDir, [{ ...provider, api: 'https://elsewhere.invalid' }]);
  assert.equal((await changed.state(workspace)).providers[0]?.credentialAvailable, false);
  await changed.close();
  const reopened = new CloudComputers(dataDir, [provider]);
  assert.deepEqual(await reopened.managementBinding(workspace, provider.id), binding);
  process.env[tokenEnv] = randomUUID();
  const fromEnv = (await reopened.state(workspace)).providers[0]!;
  assert.equal(fromEnv.credentialSource, 'env');
  assert.equal(fromEnv.hasLocalCredential, true);
  assert.notEqual((await reopened.managementBinding(workspace, provider.id)).bindingKey, binding.bindingKey);
  await reopened.disconnectProvider(provider.id);
  delete process.env[tokenEnv];
  assert.equal((await reopened.state(workspace)).providers[0]?.credentialSource, 'none');
  await reopened.close();
});

test('connect rejects unsafe input and does not overwrite a corrupt envelope or echo secret values', async t => {
  const { dataDir, workspace } = await fixture(t);
  const cloud = new CloudComputers(dataDir, []);
  const apiKey = randomUUID();
  for (const bad of [{ workspace }, { id: 'Upper' }, { name: ' ' }, { name: apiKey }, { provider: 'custom' }, { tokenEnv: 'PATH' },
    { api: 'http://not-loopback.invalid' }, { api: 'https://user:pw@example.invalid' }, { api: 'https://example.invalid?secret=x' },
    { domain: 'a..b' }, { template: 'a?b' }, { provider: 'boat', domain: 'boat.dev' },
    { apiKey: '' }, { apiKey: 'invalid key' }, { apiKey: '密钥' }, { apiKey: 'x'.repeat(8193) }]) {
    await assert.rejects(cloud.connectProvider({ provider: 'e2b', apiKey, ...bad }),
      (error: any) => error.status === 400 && !error.message.includes(apiKey));
  }
  await cloud.close();
  const file = join(dataDir, 'cloud-providers.json');
  await writeFile(file, 'invalid-' + apiKey);
  const reopened = new CloudComputers(dataDir, []);
  await assert.rejects(reopened.connectProvider({ provider: 'boat', apiKey }), { status: 409 });
  assert.equal(await readFile(file, 'utf8'), 'invalid-' + apiKey);
  await reopened.close();
});

test('unknown operations and bound machines in a different project block disconnect until deletion', async t => {
  const { dataDir, workspace, root } = await fixture(t);
  const id = 'bx_23456789', apiKey = randomUUID();
  let name = 'test', deleted = false, lost = true;
  const cloud = new CloudComputers(dataDir, [], { fetch: async (input, init) => {
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer ' + apiKey);
    if (String(input).endsWith('/me')) return Response.json({ user: { id: 'test-owner' } });
    if (init?.method === 'POST' && lost) { lost = false; throw new Error('Lost response'); }
    if (init?.method === 'PATCH') name = JSON.parse(String(init.body)).name;
    if (init?.method === 'DELETE') { deleted = true; return Response.json({}); }
    if (deleted) return Response.json({}, { status: 404 });
    return Response.json({ sandbox: { id, name, state: 'running' } });
  } });
  const apply = async (action: 'create' | 'delete') => {
    const plan = await cloud.preview(workspace, { provider: 'boat', action });
    return cloud.apply(workspace, { ...plan.input, requestId: randomUUID(), revision: plan.revision, previewDigest: plan.previewDigest });
  };
  await cloud.connectProvider({ provider: 'boat', apiKey });
  const unknown = await apply('create');
  assert.equal(unknown.status, 'unknown');
  await assert.rejects(cloud.disconnectProvider('boat'), { status: 409 });
  assert.equal((await cloud.resume(workspace, unknown.id)).status, 'complete');
  assert.equal((await cloud.state(root)).resources.length, 0);
  assert.equal((await cloud.state(workspace)).resources.length, 1);
  await assert.rejects(cloud.disconnectProvider('boat'), { status: 409 });
  assert.equal((await apply('delete')).status, 'complete');
  await cloud.disconnectProvider('boat');
  assert.equal((await cloud.state(workspace)).providers.length, 0);
  await cloud.close();
});

test('unresolved recoveries in any workspace retain their original local key', async t => {
  const { dataDir, workspace } = await fixture(t);
  const cloud = new CloudComputers(dataDir, []);
  await cloud.connectProvider({ provider: 'boat', apiKey: randomUUID() });
  await cloud.state(workspace);
  const path = join(dataDir, 'cloud-computers.json');
  const store = JSON.parse(await readFile(path, 'utf8'));
  const digest = 'a'.repeat(64);
  const record = {
    id: digest, workspace: join(workspace, 'other'), requestId: 'recover',
    input: { kind: 'rebind', provider: 'boat', machineId: 'bx_23456789' },
    fingerprint: digest, bindingHash: digest, credentialHash: digest, before: null, target: null,
    api: null, account: null, proof: 'original-id', phase: 'prepared', createdAt: 1, updatedAt: 1,
  };
  for (const status of ['pending', 'unknown', 'cancelled']) {
    await writeFile(path, JSON.stringify({ ...store, recoveries: [{ ...record, status }] }));
    assert.equal((await cloud.state(workspace)).recoveries.length, 0);
    if (status === 'cancelled') await cloud.disconnectProvider('boat');
    else await assert.rejects(cloud.disconnectProvider('boat'), { status: 409 });
  }
  await cloud.close();
});

test('UI sessions guard direct connection, disconnection and the persistent global memory switch', async t => {
  const { workspace, dataDir, home } = await fixture(t);
  const socket = createServer();
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(resolve => socket.close(() => resolve()));
  const config = { dataDir, port, maxSubagents: 1, maxDurationMs: 30000, discovery: false, web: false };
  const origin = 'http://127.0.0.1:' + port, apiKey = randomUUID();
  const options = { models: createModels(), discovery: { home } };
  const server = await serve(config, options);
  const client = createClient(config);
  const post = (path: string, data: unknown, token = '', from = origin) => fetch(origin + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', origin: from, authorization: 'Bearer ' + token },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  });
  const exchange = async (url: string) => {
    const { pathname, hash } = new URL(url);
    const response = await post(pathname + '/session', { ticket: hash.slice(1) });
    assert.equal(response.status, 200);
    return (await response.json()).token as string;
  };
  try {
    const cloud = await exchange((await client.request<{ url: string }>('/v1/cloud-computers/browser-link', 'POST', { workspace })).url);
    const workbench = await exchange((await client.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace })).url);
    const memory = await exchange((await (await post('/workbench/links/memory', {}, workbench)).json()).url);
    const state = async () => (await fetch(origin + '/memory-management/state', { headers: { authorization: 'Bearer ' + memory } })).json();
    const connect = '/cloud-computers/providers/connect', disconnect = '/cloud-computers/providers/boat/disconnect', enabled = '/memory-management/enabled';
    for (const [path, token] of [[connect, cloud], [disconnect, cloud], [enabled, memory]] as const) {
      assert.equal((await post(path, {}, token, 'https://elsewhere.invalid')).status, 403);
      assert.equal((await post(path, {}, token, '')).status, 403);
      assert.equal((await post(path, {})).status, 401);
      assert.equal((await post(path, {}, workbench)).status, 401);
    }
    for (const bad of [{ apiKey, provider: 'boat', workspace }, '{"apiKey":' + apiKey]) {
      const refused = await post(connect, bad, cloud);
      assert.equal(refused.status, 400);
      assert.ok(!(await refused.text()).includes(apiKey));
    }
    const response = await post(connect, { provider: 'boat', apiKey }, cloud);
    assert.equal(response.status, 200);
    const saved = await response.json();
    assert.equal(saved.provider.credentialSource, 'local');
    assert.ok(!JSON.stringify(saved).includes(apiKey));
    assert.deepEqual(await (await post(disconnect, {}, cloud)).json(), { disconnected: true, id: 'boat' });
    assert.equal((await post(disconnect, {}, cloud)).status, 404);
    assert.equal((await state()).memory.enabled, false);
    const create = '/memory-management/create';
    const entry = { text: '项目周报先写关键进展。', category: 'projects', scope: 'project', requestId: 'direct-entry' };
    assert.equal((await post(create, entry, memory)).status, 400);
    assert.equal((await post(create, entry, workbench)).status, 401);
    assert.equal((await post(create, entry, memory, 'https://elsewhere.invalid')).status, 403);
    for (const bad of [true, {}, { enabled: 'true' }, { enabled: true, extra: 1 }]) assert.equal((await post(enabled, bad, memory)).status, 400);
    assert.deepEqual(await (await post(enabled, { enabled: true }, memory)).json(), { enabled: true });
    assert.equal((await state()).memory.enabled, true);
    assert.equal(server.runtime.isMemoryEnabled(), true);
    for (const bad of [{ text: ' ' }, { text: 'x'.repeat(641) }, { text: 'api_key=SECRET_SENTINEL' }, { category: 'environment' }, { scope: 'other' }, { workspace }, { requestId: '' }])
      assert.equal((await post(create, { ...entry, ...bad }, memory)).status, 400);
    const created = await (await post(create, entry, memory)).json();
    assert.equal(created.state, 'active');
    assert.deepEqual(await (await post(create, entry, memory)).json(), created);
    assert.equal((await post(create, { ...entry, scope: 'global' }, memory)).status, 409);
    assert.equal((await state()).memory.facts.filter((fact: { text: string }) => fact.text === entry.text).length, 1);
    assert.deepEqual(await (await post(enabled, { enabled: false }, memory)).json(), { enabled: false });
    assert.equal((await state()).memory.enabled, false);
    await assert.rejects(server.runtime.memoryCapture(workspace), { status: 400 });
    assert.deepEqual(JSON.parse(await readFile(join(dataDir, 'memory-enabled.json'), 'utf8')), { version: 1, enabled: false });
  } finally { await server.close(); }
  const restarted = new LocalRuntime({ ...config, discovery: true }, options);
  try { assert.equal(restarted.isMemoryEnabled(), false); } finally { await restarted.close(); }
});

test('live memory switch changes new Pi chats, preserves project settings and reopens before the first read', async t => {
  const { workspace, dataDir, home } = await fixture(t);
  const marker = '日报使用中文，编号 MEMORY_TEST_732。';
  await writeFile(join(workspace, 'AGENTS.md'), marker);
  const provider = fauxProvider({ provider: 'direct-test', models: [{ id: 'scripted' }] });
  const requests: boolean[] = [];
  provider.setResponses(Array.from({ length: 12 }, () => context => {
    requests.push(JSON.stringify(context.messages).includes('MEMORY_TEST_732'));
    return fauxAssistantMessage('收到。');
  }));
  const models = createModels(); models.setProvider(provider.provider);
  const options = { models, discovery: { home } };
  const config = { dataDir, port: 4317, model: { provider: 'direct-test', modelId: 'scripted' }, maxSubagents: 1,
    maxDurationMs: 30000, compactAtTokens: 90000, discovery: false, web: false, review: false };
  let runtime = new LocalRuntime(config, options);
  const chat = async () => {
    const task = await runtime.create('确认日报语言。', workspace, [], { chat: true });
    await until(() => runtime.status(task.id), value => value.status === 'answered');
    return runtime.metadata(task.id);
  };
  try {
    await assert.rejects(runtime.setMemoryEnabled(1 as unknown as boolean), { status: 400 });
    await runtime.setMemoryEnabled(true);
    const first = await chat();
    assert.equal(first.memoryTracking, true);
    assert.ok((await runtime.taskMemory(first.id)).current.length);
    await runtime.memoryReview(workspace, true);
    await runtime.setMemoryEnabled(false);
    await runtime.followUp(first.id, '再确认一次。', 'after-pause');
    await until(() => runtime.status(first.id), value => value.submission?.requestId === 'user:after-pause' && value.status === 'answered');
    assert.deepEqual((await runtime.taskMemory(first.id)).current, []);
    await runtime.setMemoryEnabled(true);
    await runtime.close();
    runtime = new LocalRuntime(config, options);
    assert.equal(runtime.isMemoryEnabled(), true);
    await runtime.setMemoryEnabled(false);
    assert.equal((await chat()).memoryTracking, undefined);
    // Prior turns remain in the transcript. Only new chats should have no memory history.
    assert.equal(requests[0], true);
    assert.equal(requests.at(-1), false);
    assert.deepEqual((await runtime.localMemory(workspace)).facts, []);
    await runtime.setMemoryEnabled(true);
    assert.equal((await runtime.memoryReview(workspace)).enabled, true);
    assert.ok((await runtime.localMemory(workspace)).facts.some(item => item.text.includes('MEMORY_TEST_732')));
  } finally { await runtime.close(); }
});
