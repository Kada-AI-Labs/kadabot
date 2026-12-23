import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer, request, type IncomingHttpHeaders } from 'node:http';
import { mkdtemp, mkdir, readFile, rename, rm, symlink, writeFile } from 'node:fs/promises';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { appPaths } from '../src/ui-routes.js';
import { serveWebAsset, tryServeSpaShell } from '../src/web-spa.js';
import { serve } from '../src/server.js';
import { createClient } from '../src/client.js';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { scriptedFixture } from './helpers.js';
import { gmailWatchProfilesSchema } from '../src/ports/gogcli-gmail-watch.js';
import { calendarWatchProfilesSchema } from '../src/ports/google-calendar-watch.js';
import { randomUUID } from 'node:crypto';

const migratedRoutes = [
  '/workbench', '/workboard', '/project-mcp', '/daily-budget', '/project-model', '/memory-management',
  '/mcp-connections', '/remote/model-login', '/browser-logins', '/skills-catalog', '/template-installs',
  '/saved-pages', '/channels', '/computer-work', '/cloud-computers', '/app-subscriptions',
  '/gmail-watches', '/calendar-watches', '/teaching',
];
const managementRoutes = ['/assistant-teams', '/project-assistants', '/organization-manager'];

test('all three event access handlers create and replay notification rules through real native validation', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('ready')); await f.runtime.close();
  const listener = createServer(); await new Promise<void>(done => listener.listen(0, '127.0.0.1', done)); const address = listener.address(); assert.ok(address && typeof address === 'object'); await new Promise<void>(done => listener.close(() => done()));
  const config = { ...f.settings, port: address.port,
    gmailWatches: gmailWatchProfilesSchema.parse([{ id: 'original-mail', account: 'owner@example.invalid', accessTokenEnv: 'UNUSED_MAIL', topic: 'projects/local/topics/mailbox', subscription: 'projects/local/subscriptions/mailbox', callbackOrigin: 'https://callback.invalid', pushServiceAccountEmail: 'push@local.iam.gserviceaccount.com' }]),
    calendarWatches: calendarWatchProfilesSchema.parse([{ id: 'original-calendar', account: 'owner@example.invalid', calendarId: 'original-calendar', accessTokenEnv: 'UNUSED_CAL', callbackSecretEnv: 'UNUSED_SECRET', callbackOrigin: 'https://callback.invalid' }]),
  }, server = await serve(config, { models: f.models }), client = createClient(config), origin = 'http://127.0.0.1:' + address.port;
  t.after(async () => { await server.close(); await f.close(); });
  const role = await server.runtime.assistants.create({ workspace: f.workspace, name: '原执行人', instructions: '保留原任务。', tools: ['read'] });
  const roleRef = { id: role.id, revision: role.revision };
  for (const [prefix, linkPath, fields] of [
    ['/app-subscriptions', '/v1/app-event-subscriptions/browser-link', { equals: { objectId: '42' } }],
    ['/gmail-watches', '/v1/gmail-watches/browser', { profileId: 'original-mail' }],
    ['/calendar-watches', '/v1/calendar-watches/browser', { profileId: 'original-calendar' }],
  ] as const) {
    const link = await client.request<{ url: string }>(linkPath, 'POST', { workspace: f.workspace });
    const call = (path: string, body: unknown, token?: string) => fetch(origin + prefix + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
    const session = await (await call('/session', { ticket: new URL(link.url).hash.slice(1) })).json();
    const state = await fetch(origin + prefix + '/state', { headers: { Authorization: 'Bearer ' + session.token } });
    assert.equal(state.status, 200, prefix);
    assert.equal('assistants' in await state.json(), false, prefix);
    const body = { requestId: randomUUID(), action: 'notify', objective: 'Only notify the original event.', ...fields };
    const first = await call('/rules', body, session.token); assert.ok(first.ok, prefix + ': ' + await first.text());
    const second = await call('/rules', body, session.token); assert.ok(second.ok, prefix + ': replay');
    if (prefix === '/app-subscriptions') {
      const task = { ...body, requestId: randomUUID(), action: 'task', budget: { maxEstimatedCostUsd: 0.5, maxDurationMs: 60000 } };
      assert.equal((await call('/rules', task, session.token)).status, 201);
      const pinned = { ...task, requestId: randomUUID(), assistant: roleRef };
      assert.equal((await call('/rules', pinned, session.token)).status, 201);
      const updated = await (await fetch(origin + prefix + '/state', { headers: { Authorization: 'Bearer ' + session.token } })).json();
      assert.equal('assistants' in updated, false);
      const original = updated.rules.find((row: { id: string }) => row.id === 'app-event-' + pinned.requestId);
      assert.deepEqual(original.assistant, roleRef);
      assert.equal(original.assistantName, role.name);
      const ordinary = updated.rules.find((row: { id: string }) => row.id === 'app-event-' + task.requestId);
      assert.equal(ordinary.assistant, undefined);
      assert.equal(ordinary.assistantName, undefined);
    }
  }
  const rules = (await server.runtime.routines.list()).filter(rule => rule.action === 'notify');
  assert.equal(rules.length, 3);
  for (const rule of rules) { assert.equal(rule.action, 'notify'); assert.equal(rule.overlapPolicy, undefined); assert.equal(rule.workspace, f.workspace); assert.equal(rule.status, 'scheduled'); }
});

test('workbench routes share the SPA, while management links retain standalone HTML and independent authorization', async t => {
  assert.deepEqual([...appPaths].sort(), [...migratedRoutes].sort());
  const f = await scriptedFixture(() => fauxAssistantMessage('ready')); await f.runtime.close();
  const listener = createServer(); await new Promise<void>(done => listener.listen(0, '127.0.0.1', done));
  const address = listener.address(); assert.ok(address && typeof address === 'object');
  await new Promise<void>(done => listener.close(() => done()));
  const config = { ...f.settings, port: address.port }, server = await serve(config, { models: f.models });
  t.after(async () => { await server.close(); await f.close(); });
  const origin = `http://127.0.0.1:${config.port}`;
  for (const route of migratedRoutes) {
    const response = await fetch(origin + route); assert.equal(response.status, 200, route);
    assert.match(await response.text(), /id="root"/, route);
    const csp = response.headers.get('content-security-policy') ?? '';
    assert.match(csp, /script-src 'self';/); assert.doesNotMatch(csp, /unsafe-eval/);
    assert.match(response.headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/);
    if (route === '/workbench') {
      assert.match(csp, /media-src 'self';/);
      assert.match(csp, /object-src 'none';/);
      assert.equal(response.headers.get('permissions-policy'), 'microphone=(self), camera=(), geolocation=()');
    }
    assert.equal((await fetch(origin + route, { headers: { Origin: 'https://foreign.invalid' } })).status, 403, route);
    const legacy = await fetch(origin + route + '?legacy=1'); assert.equal(legacy.status, 200, route);
    assert.match(legacy.headers.get('content-security-policy') ?? '', /script-src 'nonce-/, route);
  }
  for (const route of managementRoutes) {
    const page = await fetch(origin + route);
    assert.equal(page.status, 200, route);
    assert.match(page.headers.get('content-security-policy') ?? '', /script-src 'nonce-/, route);
    assert.doesNotMatch(await page.text(), /id="root"/, route);
    assert.equal((await fetch(origin + route + '/state')).status, 401, route);
  }
  const shell = new URL('../dist/web/index.html', import.meta.url), backup = new URL('../dist/web/index.batch4-test-backup.html', import.meta.url);
  await rename(shell, backup);
  try { for (const route of migratedRoutes) { const response = await fetch(origin + route); assert.equal(response.status, 200, route); assert.match(response.headers.get('content-security-policy') ?? '', /script-src 'nonce-/, route); assert.doesNotMatch(await response.text(), /id="root"/, route); } }
  finally { await rename(backup, shell); }
  for (const route of migratedRoutes.filter(route => route !== '/remote/model-login')) assert.equal((await fetch(origin + route + '/state')).status, 401, route);
});

test('model login preserves its configured public HTTPS origin, assets and Secure one-time cookie', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('ready'));
  await f.runtime.close();
  const socket = createServer(); await new Promise<void>(done => socket.listen(0, '127.0.0.1', done));
  const address = socket.address(); assert.ok(address && typeof address === 'object');
  const port = address.port; await new Promise<void>(done => socket.close(() => done()));
  const remoteOrigin = 'https://login.batch2.test', config = { ...f.settings, port, remoteOrigin };
  const server = await serve(config, { models: f.models });
  t.after(async () => { await server.close(); await f.close(); });
  const origin = `http://127.0.0.1:${port}`, headers = { Host: 'login.batch2.test', Origin: remoteOrigin };
  // Node fetch owns its Host header; raw HTTP models the configured reverse proxy accurately.
  const remote = (path: string, init: { method?: string; headers?: Record<string, string>; body?: string } = {}) => new Promise<Response>((done, reject) => {
    const outgoing = request(origin + path, { method: init.method, headers: { ...headers, ...init.headers } }, response => {
      const chunks: Buffer[] = []; response.on('data', chunk => chunks.push(Buffer.from(chunk)));
      response.on('end', () => done(new Response(Buffer.concat(chunks).toString(), { status: response.statusCode,
        headers: Object.fromEntries(Object.entries(response.headers).filter((entry): entry is [string, string | string[]] => entry[1] !== undefined).map(([key, value]) => [key, Array.isArray(value) ? value.join(', ') : value])),
      })));
    }); outgoing.on('error', reject); outgoing.end(init.body);
  });
  const response = await remote('/remote/model-login'); assert.equal(response.status, 200);
  const html = await response.text(), asset = /src="(\/assets\/[^" ]+\.js)"/.exec(html)?.[1];
  if (asset) {
    assert.match(html, /id="root"/);
    const script = await remote(asset); assert.equal(script.status, 200); assert.match(script.headers.get('content-type') ?? '', /javascript/);
    assert.equal((await remote(asset, { headers: { Origin: 'https://untrusted.test' } })).status, 403);
  } else assert.match(response.headers.get('content-security-policy') ?? '', /nonce-/);
  assert.equal((await remote('/remote/model-login', { headers: { Origin: 'https://untrusted.test' } })).status, 403);
  const link = await createClient(config).request<{ url: string }>('/v1/settings/models/login-link', 'POST', {});
  assert.equal(new URL(link.url).origin, remoteOrigin);
  const [id, ticket] = new URL(link.url).hash.slice(1).split(':');
  const exchange = () => remote('/remote/model-login/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ticket }) });
  const session = await exchange(); assert.equal(session.status, 200);
  assert.match(session.headers.get('set-cookie') ?? '', /HttpOnly; SameSite=Strict; Max-Age=900; Secure/);
  assert.equal((await exchange()).status, 401);
});

async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), 'kada-web-spa-'));
  const web = join(directory, 'web');
  await mkdir(join(web, 'assets'), { recursive: true });
  await writeFile(join(web, 'index.html'), '<!doctype html><div id="root"></div>');
  await writeFile(join(web, 'assets', 'app-x8AvB123.js'), 'export const app = true;');
  await writeFile(join(web, 'assets', 'app-x8AvB123.css'), 'body{margin:0}');
  await writeFile(join(web, 'assets', 'kada-3d-x8AvB123.glb'), 'glTF-stub');
  await writeFile(join(directory, 'private.txt'), 'private');
  let origin = '';
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', origin);
    if (await serveWebAsset(req, res, url, web)) return;
    if (await tryServeSpaShell(req, res, url, web)) return;
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('legacy-page');
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  origin = `http://127.0.0.1:${address.port}`;
  return { directory, web, origin, async close() {
    server.closeAllConnections();
    await new Promise<void>(resolve => server.close(() => resolve()));
    await rm(directory, { recursive: true, force: true });
  } };
}

test('SPA shell serves only migrated routes with a restrictive local CSP and no-store', async () => {
  const f = await fixture();
  try {
    for (const route of migratedRoutes) {
      const response = await fetch(f.origin + route);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /id="root"/);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
      const csp = response.headers.get('content-security-policy') ?? '';
      assert.match(csp, /default-src 'none'/);
      assert.match(csp, /script-src 'self';/);
      assert.match(csp, /frame-ancestors 'none'/);
      assert.match(csp, /frame-src 'self';/);
      assert.doesNotMatch(csp, /unsafe-eval/);
    }
    assert.equal(await (await fetch(f.origin + '/unmigrated')).text(), 'legacy-page');
    assert.equal(await (await fetch(f.origin + '/project-mcp/state')).text(), 'legacy-page');
  } finally { await f.close(); }
});

test('legacy=1 and absent dist/web shell fall back without changing the legacy response', async () => {
  const f = await fixture();
  try {
    for (const route of migratedRoutes) assert.equal(await (await fetch(f.origin + route + '?legacy=1')).text(), 'legacy-page');
    assert.match(await (await fetch(f.origin + '/workbench')).text(), /id="root"/);
    await writeFile(join(f.web, 'index.html'), 'updated shell');
    assert.equal(await (await fetch(f.origin + '/workbench')).text(), 'updated shell');
    await rm(join(f.web, 'index.html'));
    for (const route of migratedRoutes) {
      assert.equal(await (await fetch(f.origin + route)).text(), 'legacy-page');
    }
  } finally { await f.close(); }
});

test('assets have correct MIME, immutable cache, HEAD support, and bounded missing-file responses', async () => {
  const f = await fixture();
  try {
    for (const [name, mime] of [
      ['app-x8AvB123.js', 'text/javascript'],
      ['app-x8AvB123.css', 'text/css'],
      ['kada-3d-x8AvB123.glb', 'model/gltf-binary'],
    ]) {
      const response = await fetch(f.origin + '/assets/' + name);
      assert.equal(response.status, 200);
      assert.ok(response.headers.get('content-type')?.startsWith(mime!));
      assert.match(response.headers.get('cache-control') ?? '', /immutable/);
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    }
    const head = await fetch(f.origin + '/assets/app-x8AvB123.js', { method: 'HEAD' });
    assert.equal(head.status, 200); assert.equal(await head.text(), '');
    assert.equal((await fetch(f.origin + '/assets/missing.js')).status, 404);
    assert.equal((await fetch(f.origin + '/assets/app-x8AvB123.js', { method: 'POST' })).status, 405);
    const wrongHost = await new Promise<number>(resolve => {
      request(f.origin + '/assets/app-x8AvB123.js', { headers: { Host: 'attacker.invalid' } }, response => {
        response.resume(); resolve(response.statusCode!);
      }).end();
    });
    assert.equal(wrongHost, 403);
    assert.equal((await fetch(f.origin + '/project-mcp', { headers: { Origin: 'https://attacker.invalid' } })).status, 403);
  } finally { await f.close(); }
});

// Fetch transparently decompresses the body, so inspect the actual HTTP payload here.
function wire(url: string, headers: Record<string, string> = {}, method = 'GET') {
  return new Promise<{ status: number; headers: IncomingHttpHeaders; body: Buffer }>((resolve, reject) => {
    request(url, { headers, method }, response => {
      const chunks: Buffer[] = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('error', reject);
      response.on('end', () => resolve({
        status: response.statusCode!, headers: response.headers, body: Buffer.concat(chunks),
      }));
    }).on('error', reject).end();
  });
}

test('compressed assets negotiate wire bytes, validators and bodyless HEAD and 304 responses', async t => {
  const f = await fixture();
  t.after(() => f.close());
  const name = 'main-Ab_12-xy.js';
  const file = join(f.web, 'assets', name);
  const url = f.origin + '/assets/' + name;
  await writeFile(file, 'console.log("你好");\n'.repeat(200));
  const expected = await readFile(file);
  for (const [accept, encoding, decompress] of [
    ['gzip, br', 'br', brotliDecompressSync],
    ['br;q=0, gzip', 'gzip', gunzipSync],
    ['gzip;q=0, br;q=0', undefined, (bytes: Buffer) => bytes],
  ] as const) {
    const headers = { 'Accept-Encoding': accept };
    const get = await wire(url, headers);
    assert.equal(get.status, 200);
    assert.equal(get.headers.vary, 'Accept-Encoding');
    assert.equal(get.headers['content-encoding'], encoding);
    assert.equal(Number(get.headers['content-length']), get.body.length);
    assert.deepEqual(decompress(get.body), expected);
    assert.ok(get.headers.etag);
    const head = await wire(url, headers, 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body.length, 0);
    for (const field of ['content-length', 'content-encoding', 'cache-control', 'etag', 'vary']) {
      assert.equal(head.headers[field], get.headers[field], field);
    }
    const cached = await wire(url, { ...headers, 'If-None-Match': get.headers.etag });
    assert.equal(cached.status, 304);
    assert.equal(cached.body.length, 0);
    assert.equal(cached.headers.etag, get.headers.etag);
    assert.equal(cached.headers.vary, 'Accept-Encoding');
    assert.equal(cached.headers['content-security-policy'], get.headers['content-security-policy']);
  }
  assert.equal((await wire(url, { Origin: 'https://foreign.invalid' })).status, 403);
  assert.equal((await wire(url, {}, 'POST')).status, 405);
});

test('cached files stay scoped to their build directory and mutable assets refresh or disappear', async t => {
  const f = await fixture();
  t.after(() => f.close());
  const other = await fixture();
  t.after(() => other.close());
  for (const build of [f, other]) {
    await writeFile(join(build.web, 'assets', 'main-Ab_12-xy.js'), build.origin);
    const result = await wire(build.origin + '/assets/main-Ab_12-xy.js', { 'Accept-Encoding': 'br' });
    assert.equal(result.headers['content-encoding'], undefined);
    assert.equal(result.body.toString(), build.origin);
  }
  const file = join(f.web, 'assets', 'app.css');
  const url = f.origin + '/assets/app.css';
  const headers = { 'Accept-Encoding': 'gzip' };
  await writeFile(file, 'a{}'.repeat(500));
  const first = await wire(url, headers);
  assert.ok(first.headers.etag);
  assert.equal(first.headers['cache-control'], 'no-cache');
  await writeFile(file + '.new', 'b{}'.repeat(500));
  await rename(file + '.new', file);
  const updated = await wire(url, { ...headers, 'If-None-Match': first.headers.etag });
  assert.equal(updated.status, 200);
  assert.notEqual(updated.headers.etag, first.headers.etag);
  assert.deepEqual(gunzipSync(updated.body), await readFile(file));
  await rm(file);
  assert.equal((await wire(url, headers)).status, 404);
});

test('the preferred representation is honored and a validator can skip a second transfer', async t => {
  const f = await fixture();
  t.after(() => f.close());
  const file = 'runtime-abCd1234.js';
  await writeFile(join(f.web, 'assets', file), 'const data = 123;\n'.repeat(200));
  const url = f.origin + '/assets/' + file;
  const raw = await wire(url, { 'Accept-Encoding': 'br;q=0.4, identity;q=1' });
  assert.equal(raw.status, 200);
  assert.equal(raw.headers['content-encoding'], undefined);
  assert.match(raw.headers['cache-control'] ?? '', /immutable/);
  assert.deepEqual(raw.body, await readFile(join(f.web, 'assets', file)));
  assert.ok(raw.headers.etag);
  const recheck = await wire(url, { 'Accept-Encoding': 'gzip', 'If-None-Match': raw.headers.etag });
  assert.equal(recheck.status, 304);
  assert.equal(recheck.body.length, 0);
  assert.equal(recheck.headers.etag, raw.headers.etag);
  assert.equal(recheck.headers.vary, 'Accept-Encoding');
});

test('raw and encoded traversal, nested paths and symlink escapes cannot expose files', async () => {
  const f = await fixture();
  const raw = (path: string) => new Promise<number>(resolve => {
    request(f.origin, { path }, response => { response.resume(); resolve(response.statusCode!); }).end();
  });
  try {
    for (const path of ['/assets/../private.txt', '/assets/%2e%2e/private.txt', '/assets/%252e%252e%252fprivate.txt',
      '/assets/..%5cprivate.txt', '/assets/nested/app.js', '/assets/%00.js']) {
      assert.equal(await raw(path), 400, path);
    }
    const escape = join(f.web, 'assets', 'escape.js');
    await writeFile(escape, 'original');
    assert.equal(await raw('/assets/escape.js'), 200);
    await rm(escape);
    // A directory junction exercises the same realpath boundary without Windows file-symlink privileges.
    try { await symlink(join(f.directory, 'private.txt'), join(f.web, 'assets', 'escape.js')); }
    catch (error) {
      if (process.platform !== 'win32' || (error as NodeJS.ErrnoException).code !== 'EPERM') throw error;
      await symlink(f.directory, join(f.web, 'assets', 'escape.js'), 'junction');
    }
    assert.equal((await fetch(f.origin + '/assets/escape.js')).status, 403);
  } finally { await f.close(); }
});
