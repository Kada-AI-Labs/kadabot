import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test from 'node:test';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { serve } from '../src/server.js';
import { scriptedFixture, until } from './helpers.js';

test('the workbench imports selected files only into its authenticated project and pins the chosen assistant on a new chat', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('已读取本次请求。'));
  await f.runtime.close();
  const slot = createServer(); await new Promise<void>(done => slot.listen(0, '127.0.0.1', done));
  const port = (slot.address() as { port: number }).port;
  await new Promise<void>(done => slot.close(() => done()));
  const config = { ...f.settings, port }, origin = 'http://127.0.0.1:' + port;
  const server = await serve(config, { models: f.models });
  t.after(async () => { await server.close(); await f.close(); });
  const client = createClient(config);
  const foreign = join(f.directory, 'other-project'); await mkdir(foreign);
  const role = await server.runtime.assistants.create({ workspace: f.workspace, name: '报价助手', instructions: '处理原报价。', tools: ['read', 'write'] });
  const outside = await server.runtime.assistants.create({ workspace: foreign, name: '私有助手', instructions: 'Other scope.', tools: [] });
  const link = await client.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: f.workspace });
  const session = await fetch(origin + '/workbench/session', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ticket: new URL(link.url).hash.slice(1) }) });
  const { token } = await session.json();
  const get = (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + token } });
  const post = (path: string, value: unknown) => fetch(origin + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(value) });
  const uploadId = randomUUID(), bytes = '供应商,价格\n晨星,120';
  const upload = (authorization = token, caller = origin, name = '报价.csv', body = bytes) => fetch(origin + '/workbench/files/' + uploadId, {
    method: 'PUT', headers: { authorization: 'Bearer ' + authorization, origin: caller, 'content-type': 'application/octet-stream', 'x-kada-filename': encodeURIComponent(name) }, body,
  });
  assert.equal((await upload('invalid')).status, 401);
  assert.equal((await upload(token, 'https://elsewhere.invalid')).status, 403);
  assert.equal((await upload(token, origin, '../bad.csv')).status, 400);
  const imported = await upload(); assert.equal(imported.status, 201);
  const file = await imported.json();
  assert.equal(await readFile(join(f.workspace, file.reference), 'utf8'), bytes);
  assert.deepEqual(await (await upload()).json(), file);
  assert.equal((await upload(token, origin, '报价.csv', 'changed')).status, 409);
  const directory = await (await get('/workbench/threads')).json();
  assert.deepEqual(directory.assistants.map((item: { id: string }) => item.id), [role.id]);
  assert.equal(directory.assistants[0].instructions, undefined);
  assert.equal((await post('/workbench/threads', { id: randomUUID(), message: '非法助手。', assistant: { id: outside.id, revision: 1 } })).status, 404);
  const id = randomUUID(), input = { id, message: '处理这份报价。', reference: file.reference, assistant: { id: role.id, revision: role.revision } };
  assert.equal((await post('/workbench/threads', input)).status, 201);
  assert.equal((await post('/workbench/threads', input)).status, 201);
  const done = await until(() => server.runtime.status(id), row => row.status === 'answered');
  assert.equal(done.assistant?.id, role.id); assert.equal(done.assistant?.revision, 1);
  assert(done.messages.some(row => row.role === 'user' && JSON.stringify(row.content).includes(file.reference)));
  await server.runtime.assistants.update(role.id, { revision: 1, name: '报价助手更新' });
  assert.equal((await server.runtime.metadata(id)).assistant?.revision, 1);
  const view = await (await get('/workbench/threads/' + id)).json();
  assert.deepEqual(view.assistant, { id: role.id, revision: 1, name: '报价助手' });
});
