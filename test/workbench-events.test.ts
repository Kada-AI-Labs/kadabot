import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test from 'node:test';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { serve } from '../src/server.js';
import { workbenchEventJson } from '../src/workbench-events.js';
import { scriptedFixture, until } from './helpers.js';

test('events use the original workbench scope, reject owner/stale/cross-project/URL grants, and stop Pi watches on disconnect', async t => {
  const f = await scriptedFixture(() => fauxAssistantMessage('本地 Pi 回复'));
  await f.runtime.close();
  const listener = createServer();
  await new Promise<void>(done => listener.listen(0, '127.0.0.1', done));
  const address = listener.address(); assert.ok(address && typeof address === 'object');
  await new Promise<void>(done => listener.close(() => done()));
  const config = { ...f.settings, port: address.port }, daemon = await serve(config, { models: f.models });
  t.after(async () => { await daemon.close(); await f.close(); });
  const origin = 'http://127.0.0.1:' + address.port, client = createClient(config);
  const other = join(f.directory, 'other'); await mkdir(other);
  const local = await daemon.runtime.create('本地消息', f.workspace, [], { id: randomUUID(), chat: true });
  const outside = await daemon.runtime.create('外部消息', other, [], { chat: true });
  await until(() => daemon.runtime.status(local.id), status => status.status === 'answered');
  const grant = await client.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: f.workspace });
  const ticket = new URL(grant.url).hash.slice(1);
  const session = await (await fetch(origin + '/workbench/session', { method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify({ ticket }) })).json() as { token: string };
  const path = '/workbench/threads/' + local.id + '/events';
  const get = (target = path, token = session.token, caller = origin) => fetch(origin + target, { headers: { Authorization: 'Bearer ' + token, Origin: caller } });
  assert.equal((await fetch(origin + path)).status, 401);
  assert.equal((await fetch(origin + path + '?token=' + encodeURIComponent(session.token))).status, 401);
  assert.equal((await get(path, ticket)).status, 401);
  assert.equal((await get(path, 'stale-token')).status, 401);
  assert.equal((await get(path, (await readFile(join(config.dataDir, 'token'), 'utf8')).trim())).status, 401);
  assert.equal((await get('/workbench/threads/' + outside.id + '/events')).status, 404);
  assert.equal((await get(path, session.token, 'https://other.invalid')).status, 403);
  assert.equal((await fetch(origin + path, { method: 'POST', headers: { Authorization: 'Bearer ' + session.token } })).status, 405);
  const now = Date.now;
  Date.now = () => now() + 9 * 60 * 60_000;
  try { assert.equal((await get()).status, 401); } finally { Date.now = now; }
  let stopped = false;
  const watch = daemon.runtime.watchThreadEvents.bind(daemon.runtime);
  daemon.runtime.watchThreadEvents = async id => {
    const stream = await watch(id), stop = stream.stop;
    stream.stop = async () => { stopped = true; return stop(); };
    return stream;
  };
  const abort = new AbortController();
  const response = await fetch(origin + path, { headers: { Authorization: 'Bearer ' + session.token }, signal: abort.signal });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /text\/event-stream/);
  const reader = response.body!.getReader(), decoder = new TextDecoder();
  let frame = '';
  while (!frame.includes('\n\n')) {
    const chunk = await reader.read();
    assert.equal(chunk.done, false);
    frame += decoder.decode(chunk.value, { stream: true });
  }
  assert.match(frame, /event: events\ndata: \[\{"type":"snapshot"/);
  assert.match(frame, /本地 Pi 回复/);
  abort.abort(); await reader.cancel().catch(() => undefined);
  await until(async () => stopped, Boolean);
  daemon.runtime.watchThreadEvents = watch;

  const [snapshot] = JSON.parse(frame.split('data: ')[1]!.split('\n')[0]!);
  const entries = snapshot.entries as { id: number; kind: string }[];
  const reply = entries.findLast(row => row.kind === 'pi.assistant')!;
  assert.ok(reply && entries.some(row => row.id < reply.id));
  for (const invalid of ['0', '-2', '1.5', 'abc', '9007199254740992'])
    assert.equal((await get(path + '?from=' + invalid)).status, 400);
  const bounded = await get(path + '?from=' + reply.id);
  assert.equal(bounded.status, 200);
  const wire = bounded.body!.getReader();
  const readUntil = async (marker: string) => {
    let text = '';
    while (!text.includes(marker)) {
      const chunk = await wire.read();
      assert.equal(chunk.done, false);
      text += decoder.decode(chunk.value, { stream: true });
    }
    return text;
  };
  try {
    const [next] = JSON.parse((await readUntil('\n\n')).split('data: ')[1]!.split('\n')[0]!);
    assert.deepEqual(next.entries, entries.filter(row => row.id >= reply.id));
    assert.deepEqual(next.tools, snapshot.tools);
    await daemon.runtime.followUp(local.id, '追加一条新消息', 'range-followup');
    assert.match(await readUntil('追加一条新消息'), /追加一条新消息/);
  } finally {
    await wire.cancel();
  }
});

test('browser event projection omits provider signatures and extension data and uses the original credential redaction', () => {
  const frame = workbenchEventJson([{ type: 'snapshot', kind: 'extension', id: 1, conversationId: 1, data: { secret: 'private' }, thinkingSignature: 'opaque',
    text: 'password=secret', model: [{ content: [{ type: 'image', mimeType: 'image/png', data: 'imagebytes' }] }] }]);
  assert(!frame.includes('opaque')); assert(!frame.includes('private')); assert(!frame.includes('imagebytes'));
  assert(frame.includes('[凭据内容已省略]'));
  assert.equal(workbenchEventJson({ args: { data: 'ordinary tool data' } }), '{"args":{"data":"ordinary tool data"}}');
  assert.equal(workbenchEventJson({ args: { kind: 'request', data: 'ordinary tool data' } }), '{"args":{"kind":"request","data":"ordinary tool data"}}');
  assert.equal(workbenchEventJson({ type: 'message_start', message: { role: 'system', content: 'private instructions', sections: { private: 'instructions' } } }), '{"type":"message_start","message":{"role":"system","content":""}}');
});
