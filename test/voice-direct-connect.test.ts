import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { createServer as createHttpServer } from 'node:http';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { CredentialProtection } from '../src/credential-protection.js';
import { createRemoteCredential, createRemoteHandler } from '../src/remote.js';
import { LocalRuntime } from '../src/runtime.js';
import { serve } from '../src/server.js';
import { scriptedFixture } from './helpers.js';

function isolate(t: TestContext) {
  for (const name of ['OPENAI_API_KEY', 'GEMINI_API_KEY', 'SILICONFLOW_API_KEY', 'DASHSCOPE_API_KEY']) {
    const old = process.env[name];
    delete process.env[name];
    t.after(() => { if (old === undefined) delete process.env[name]; else process.env[name] = old; });
  }
}

test('concurrent voice saves are protected, survive a new runtime and never inherit environment keys for a UI provider', async t => {
  isolate(t);
  const fixture = await scriptedFixture(() => fauxAssistantMessage('ok'));
  t.after(() => fixture.close());
  const { runtime, settings, models } = fixture;
  const call = randomUUID(), note = randomUUID();
  process.env.GEMINI_API_KEY = randomUUID();
  const saved = await Promise.all([runtime.connectRealtimeVoice({ provider: 'gemini', apiKey: call }), runtime.connectVoiceNotes({ apiKey: note })]);
  assert.equal(saved[0].credentialSource, 'local');
  assert.equal(saved[0].voice, 'Aoede');
  assert.equal(saved[0].maxDurationMinutes, 15);
  const file = join(settings.dataDir, 'voice-settings.json'), raw = await readFile(file, 'utf8'), sealed = JSON.parse(raw);
  assert.equal(sealed.protection, process.platform === 'win32' ? 'windows-dpapi' : 'posix-user-key');
  if (process.platform !== 'win32') {
    for (const path of [file, join(settings.dataDir, 'credential-keys', sealed.wrappedKey)]) {
      assert.equal((await stat(path)).mode & 0o777, 0o600);
    }
  }
  await runtime.close();
  const fresh = new LocalRuntime(settings, { models });
  try {
    const live = await fresh.effectiveRealtimeVoice();
    assert.equal(live?.resolveToken(), call);
    assert.equal(await fresh.resolveVoiceNoteToken(), note);
    const state = await fresh.voiceSettingsState();
    assert.deepEqual([state.realtimeVoice, state.voiceNotes], saved);
    for (const secret of [note, call, process.env.GEMINI_API_KEY]) assert.ok(!JSON.stringify([state, saved, raw]).includes(secret));
    const rotated = randomUUID();
    assert.equal((await fresh.connectRealtimeVoice({ apiKey: rotated })).provider, 'gemini');
    assert.equal(live?.resolveToken(), rotated);
    await fresh.connectRealtimeVoice({ provider: 'openai', apiKey: randomUUID() });
    assert.equal(live?.resolveToken(), undefined);
    assert.equal((await fresh.effectiveRealtimeVoice())?.config.model, 'gpt-realtime');
    await fresh.disconnectRealtimeVoice();
    assert.equal(await fresh.hasRealtimeVoice(), false);
    assert.equal(await fresh.hasVoiceNotes(), true);
  } finally { await fresh.close(); }
});

test('file configuration binds all original fields, preserves legacy durations and prefers environment credentials', async t => {
  isolate(t);
  const config = { provider: 'openai' as const, model: 'original', tokenEnv: 'OPENAI_API_KEY', voice: 'alloy',
    transcribeModel: 'original-transcript', maxDurationMinutes: 90 };
  const fixture = await scriptedFixture(() => fauxAssistantMessage('ok'), { realtimeVoice: config });
  t.after(() => fixture.close());
  const { runtime, settings } = fixture, call = randomUUID(), note = randomUUID();
  const initial = (await runtime.voiceSettingsState()).realtimeVoice;
  assert.equal(initial.source, 'config');
  assert.equal(initial.configured, false);
  assert.equal(initial.credentialSource, 'none');
  await assert.rejects(runtime.connectRealtimeVoice({ apiKey: call, provider: 'gemini' }), { status: 409 });
  await runtime.connectRealtimeVoice({ apiKey: call });
  await runtime.connectVoiceNotes({ apiKey: note });
  assert.equal((await runtime.effectiveRealtimeVoice())?.resolveToken(), call);
  const other = { ...config, transcribeModel: 'different' };
  settings.realtimeVoice = other;
  assert.equal(await runtime.hasRealtimeVoice(), false);
  assert.equal((await runtime.voiceSettingsState()).realtimeVoice.hasLocalCredential, false);
  delete settings.realtimeVoice;
  assert.equal(await runtime.hasRealtimeVoice(), false);
  settings.realtimeVoice = config;
  const env = randomUUID();
  process.env.OPENAI_API_KEY = env;
  process.env.SILICONFLOW_API_KEY = '  ' + env + ' ';
  const state = await runtime.voiceSettingsState();
  for (const row of [state.realtimeVoice, state.voiceNotes]) {
    assert.equal(row.source, 'config');
    assert.equal(row.credentialSource, 'env');
    assert.equal(row.hasLocalCredential, true);
  }
  assert.equal((await runtime.effectiveRealtimeVoice())?.resolveToken(), env);
  assert.equal(await runtime.resolveVoiceNoteToken(), env);
  assert.equal((await runtime.disconnectRealtimeVoice()).configured, true);
  assert.equal((await runtime.disconnectVoiceNotes()).configured, true);
  delete process.env.OPENAI_API_KEY;
  delete process.env.SILICONFLOW_API_KEY;
  assert.equal(await runtime.hasRealtimeVoice(), false);
  assert.equal(await runtime.hasVoiceNotes(), false);
});

test('invalid inputs, corrupt envelopes and unrecognized decrypted data cannot replace stored keys', async t => {
  isolate(t);
  const fixture = await scriptedFixture(() => fauxAssistantMessage('ok'));
  t.after(() => fixture.close());
  const { runtime, settings } = fixture, apiKey = randomUUID();
  const file = join(settings.dataDir, 'voice-settings.json');
  for (const input of [{ provider: 'unexpected' }, { tokenEnv: 'OTHER' }, { model: apiKey }, { voice: 'a b' },
    { maxDurationMinutes: 0 }, { maxDurationMinutes: 31 }, { maxDurationMinutes: 1.5 }, { apiKey: 'bad key' }]) {
    await assert.rejects(runtime.connectRealtimeVoice({ apiKey, ...input }), { status: 400 });
  }
  await assert.rejects(runtime.connectVoiceNotes({ apiKey: 'x'.repeat(8193) }), { status: 400 });
  await runtime.connectVoiceNotes({ apiKey });
  await assert.rejects(runtime.connectRealtimeVoice({ apiKey: randomUUID(), model: apiKey }), { status: 400 });
  const protection = new CredentialProtection(settings.dataDir, 'kada/voice-settings/v1');
  const unknown = await protection.seal(JSON.stringify({ version: 1, voiceNotes: { apiKey, other: true } }));
  const broken = { ...unknown, wrappedKey: '0'.repeat(64) };
  for (const raw of ['{bad json', 'null', JSON.stringify(broken), JSON.stringify(unknown)]) {
    await writeFile(file, raw);
    await assert.rejects(runtime.voiceSettingsState(), { status: 409 });
    await assert.rejects(runtime.connectRealtimeVoice({ apiKey }), { status: 409 });
    await assert.rejects(runtime.disconnectVoiceNotes(), { status: 409 });
    assert.equal(await readFile(file, 'utf8'), raw);
  }
});

test('a paired device sees live voice capabilities without acquiring credentials or speech synthesis', async t => {
  isolate(t);
  const fixture = await scriptedFixture(() => fauxAssistantMessage('ok'));
  t.after(() => fixture.close());
  const { runtime } = fixture;
  const { token, tokenHash } = createRemoteCredential(), call = randomUUID(), note = randomUUID();
  let handle: ReturnType<typeof createRemoteHandler>;
  const server = createHttpServer((req, res) => { void handle(req, res).catch(() => res.destroy()); });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise<void>(resolve => server.close(() => resolve())));
  const address = server.address();
  assert(address && typeof address !== 'string');
  const origin = 'http://127.0.0.1:' + address.port;
  handle = createRemoteHandler(runtime, { directory: join(fixture.directory, 'remote'), origin,
    devices: [{ accountId: 'test', deviceId: 'test', tokenHash }] });
  async function check(voice: boolean, notes: boolean) {
    const response = await fetch(origin + '/remote/api/session', { headers: { authorization: 'Bearer ' + token } });
    assert.equal(response.status, 200);
    const text = await response.text();
    assert(!text.includes(call) && !text.includes(note));
    const state = JSON.parse(text);
    assert.deepEqual([!!state.realtimeVoice, !!state.voiceInput, !!state.voiceOutput], [voice, notes, false]);
  }
  await check(false, false);
  await runtime.connectRealtimeVoice({ provider: 'gemini', apiKey: call });
  await runtime.connectVoiceNotes({ apiKey: note });
  await check(true, true);
  await runtime.disconnectRealtimeVoice();
  await check(false, true);
  await runtime.disconnectVoiceNotes();
  await check(false, false);
});

test('scoped voice routes change both Workbench entry points and real WAV dispatch without restarting', async t => {
  isolate(t);
  const fixture = await scriptedFixture(() => fauxAssistantMessage('你好'));
  await fixture.runtime.close();
  const socket = createServer();
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(resolve => socket.close(() => resolve()));
  const config = { ...fixture.settings, port }, origin = 'http://127.0.0.1:' + port;
  const daemon = await serve(config, { models: fixture.models });
  t.after(async () => { await daemon.close(); await fixture.close(); });
  const call = randomUUID(), note = randomUUID(), sent: string[] = [];
  const localFetch = globalThis.fetch;
  t.mock.method(globalThis, 'fetch', async (url: string | URL, init?: RequestInit) => {
    if (new URL(url).origin === origin) return localFetch(url, init);
    const headers = new Headers(init?.headers);
    sent.push(headers.get('authorization') ?? '');
    if (new URL(url).pathname.endsWith('/audio/transcriptions')) {
      assert.ok(init?.body instanceof FormData);
      assert.equal(init.body.get('model'), 'FunAudioLLM/SenseVoiceSmall');
      return Response.json({ text: '合成录音' });
    }
    assert.equal(new URL(url).hostname, 'api.openai.com');
    return Response.json({ value: 'temporary-session' });
  });
  const post = (path: string, body: unknown, token?: string, source: string | null = origin) => fetch(origin + path, {
    method: 'POST', headers: { 'content-type': 'application/json', ...(source ? { origin: source } : {}),
      ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body),
  });
  const get = (path: string, token: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + token } });
  async function exchange(url: string) {
    const link = new URL(url);
    const result = await post(link.pathname + '/session', { ticket: link.hash.slice(1) });
    assert.equal(result.status, 200);
    return (await result.json()).token as string;
  }
  const link = await createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace });
  const wb = await exchange(link.url);
  const channel = await exchange((await (await post('/workbench/links/channels', {}, wb)).json()).url);
  const callPath = '/channels/voice-call/', notesPath = '/channels/voice-notes/';
  for (const path of [callPath, notesPath]) {
    for (const action of ['connect', 'disconnect']) {
      assert.equal((await post(path + action, {}, channel, null)).status, 403);
      assert.equal((await post(path + action, {}, channel, 'https://elsewhere.invalid')).status, 403);
      assert.equal((await post(path + action, {}, wb)).status, 401);
      assert.equal((await post(path + action, {})).status, 401);
    }
  }
  const clean = async (response: Response) => {
    const text = await response.text();
    assert.ok(!text.includes(call) && !text.includes(note));
    assert.equal(response.status, 200, response.ok ? undefined : text);
    return JSON.parse(text);
  };
  async function availability(expected: boolean) {
    for (const path of ['/workbench/state', '/workbench/threads']) {
      const state = await clean(await get(path, wb));
      assert.equal(state.voiceCallAvailable, expected);
      assert.equal(state.voiceNoteAvailable, expected);
    }
    const state = await clean(await get('/channels/state', channel));
    assert.equal(state.realtimeVoice.configured, expected);
    assert.equal(state.voiceNotes.configured, expected);
  }
  const wav = Buffer.alloc(48);
  wav.write('RIFF'); wav.write('WAVE', 8);
  const transcribe = () => fetch(origin + '/workbench/voice-transcribe', {
    method: 'POST', headers: { origin, authorization: 'Bearer ' + wb, 'Content-Type': 'audio/wav' }, body: wav,
  });
  const thread = randomUUID(), voiceLink = '/workbench/threads/' + thread + '/voice-call-link';
  assert.equal((await post('/workbench/threads', { id: thread, message: '你好' }, wb)).status, 201);
  await availability(false);
  assert.equal((await post(voiceLink, {}, wb)).status, 409);
  assert.equal((await transcribe()).status, 503);
  assert.equal((await clean(await post(callPath + 'connect', { provider: 'openai', apiKey: call }, channel))).configured, true);
  assert.equal((await clean(await post(notesPath + 'connect', { apiKey: note }, channel))).configured, true);
  await availability(true);
  assert.deepEqual(await clean(await transcribe()), { text: '合成录音' });
  const voice = await exchange((await clean(await post(voiceLink, {}, wb))).url);
  const callUrl = '/voice-call/calls/' + randomUUID();
  const start = await clean(await post(callUrl + '/start', {}, voice));
  assert.equal(start.credential, 'temporary-session');
  assert.deepEqual(sent, ['Bearer ' + note, 'Bearer ' + call]);
  await clean(await post(callUrl + '/end', { lines: [] }, voice));
  await clean(await post(callPath + 'disconnect', {}, channel));
  await clean(await post(notesPath + 'disconnect', {}, channel));
  await availability(false);
  assert.equal((await post(voiceLink, {}, wb)).status, 409);
  assert.equal((await transcribe()).status, 503);
  const file = join(config.dataDir, 'voice-settings.json');
  await writeFile(file, 'corrupt');
  assert.equal((await post(notesPath + 'connect', { apiKey: note }, channel)).status, 409);
  assert.equal((await get('/channels/state', channel)).status, 409);
  assert.equal(await readFile(file, 'utf8'), 'corrupt');
});

test('Qwen voice transcription supports Beijing and Singapore DashScope endpoints, DASHSCOPE_API_KEY, and base64 WAV dispatch', async t => {
  isolate(t);
  const fixture = await scriptedFixture(() => fauxAssistantMessage('你好'));
  t.after(() => fixture.close());
  const { runtime } = fixture;
  const qwenKey = randomUUID();
  const requests: Array<{ url: string; auth: string; body: Record<string, unknown> }> = [];
  t.mock.method(globalThis, 'fetch', async (url: string | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    requests.push({ url: String(url), auth: headers.get('authorization') ?? '', body });
    if (String(url).includes('dashscope-intl.aliyuncs.com')) {
      return Response.json({ choices: [{ message: { content: [{ type: 'text', text: '新加坡千问转写' }] } }] });
    }
    return Response.json({ choices: [{ message: { content: '北京千问转写' } }] });
  });

  // Connect Qwen (default cn / qwen3-asr-flash)
  const saved = await runtime.connectVoiceNotes({ provider: 'qwen', apiKey: qwenKey });
  assert.equal(saved.configured, true);
  assert.equal(saved.provider, 'qwen');
  assert.equal(saved.model, 'qwen3-asr-flash');
  assert.equal(saved.region, 'cn');
  assert.equal(saved.credentialSource, 'local');
  assert.ok(!JSON.stringify(saved).includes(qwenKey));

  const wav = Buffer.alloc(48);
  wav.write('RIFF');
  wav.write('WAVE', 8);

  const textCn = await runtime.transcribeRecording(wav);
  assert.equal(textCn, '北京千问转写');
  assert.equal(requests[0]?.url, 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions');
  assert.equal(requests[0]?.auth, 'Bearer ' + qwenKey);
  assert.equal(requests[0]?.body.model, 'qwen3-asr-flash');
  const content = ((requests[0]?.body.messages as Array<{ content: Array<{ type: string; input_audio: { data: string; format: string } }> }>)[0])?.content[0];
  assert.equal(content?.type, 'input_audio');
  assert.equal(content?.input_audio.format, 'wav');
  assert.ok(content?.input_audio.data.startsWith('data:audio/wav;base64,'));

  // Switch to intl region + custom model
  const intlSaved = await runtime.connectVoiceNotes({ provider: 'qwen', apiKey: qwenKey, region: 'intl', model: 'qwen3-asr-flash' });
  assert.equal(intlSaved.region, 'intl');
  const textIntl = await runtime.transcribeRecording(wav);
  assert.equal(textIntl, '新加坡千问转写');
  assert.equal(requests[1]?.url, 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions');

  // Guard accidental key paste into model field
  await assert.rejects(runtime.connectVoiceNotes({ provider: 'qwen', apiKey: qwenKey, model: qwenKey }), { status: 400 });

  // Disconnect local key -> DASHSCOPE_API_KEY env fallback works automatically
  await runtime.disconnectVoiceNotes();
  assert.equal(await runtime.hasVoiceNotes(), false);
  const envKey = randomUUID();
  process.env.DASHSCOPE_API_KEY = envKey;
  assert.equal(await runtime.hasVoiceNotes(), true);
  const envState = (await runtime.voiceSettingsState()).voiceNotes;
  assert.equal(envState.provider, 'qwen');
  assert.equal(envState.credentialSource, 'env');
  assert.equal(await runtime.transcribeRecording(wav), '北京千问转写');
  assert.equal(requests[2]?.auth, 'Bearer ' + envKey);
});
