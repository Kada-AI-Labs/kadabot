import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { mintRealtimeVoice } from '../src/voice-calls.js';
import { siliconFlowVoiceTranscriber } from '../src/voice-notes.js';

const settings = { provider: 'openai' as const, tokenEnv: 'KADA_VOICE_TEST_' + randomUUID().replaceAll('-', ''),
  model: 'gpt-realtime', voice: 'alloy', transcribeModel: 'gpt-4o-mini-transcribe', maxDurationMinutes: 15 };

test('both providers use only the selected credential and return only the short-lived session', async t => {
  const env = randomUUID(), local = randomUUID();
  process.env[settings.tokenEnv] = env;
  t.after(() => { delete process.env[settings.tokenEnv]; });
  const sent: [string, string | null, string | null][] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    const headers = new Headers(init.headers);
    sent.push([new URL(url).hostname, headers.get('authorization'), headers.get('x-goog-api-key')]);
    return Response.json({ value: 'short-openai', name: 'short-gemini' });
  });
  assert.equal(await mintRealtimeVoice(settings), 'short-openai');
  assert.equal(await mintRealtimeVoice(settings, () => local), 'short-openai');
  assert.equal(await mintRealtimeVoice({ ...settings, provider: 'gemini' }, () => local), 'short-gemini');
  for (const value of [undefined, '', 'a b', 'bad\n', '中文', 'a'.repeat(8193)]) {
    await assert.rejects(mintRealtimeVoice(settings, () => value), { status: 503 });
    assert.throws(() => siliconFlowVoiceTranscriber(() => value), { status: 503 });
  }
  assert.deepEqual(sent, [['api.openai.com', 'Bearer ' + env, null], ['api.openai.com', 'Bearer ' + local, null],
    ['generativelanguage.googleapis.com', null, local]]);
});

test('provider failures and malformed or echoed credentials cannot expose the long-lived key', async t => {
  const token = randomUUID();
  const failingSource = () => { throw new Error(token); };
  await assert.rejects(mintRealtimeVoice(settings, failingSource),
    (error: any) => error.status === 503 && !error.message.includes(token));
  assert.throws(() => siliconFlowVoiceTranscriber(failingSource),
    (error: any) => error.status === 503 && !error.message.includes(token));
  const responses = [new Response(token, { status: 401 }), new Response(token), Response.json({ value: token })];
  t.mock.method(globalThis, 'fetch', async () => {
    const response = responses.shift();
    if (response) return response;
    throw new Error(token);
  });
  for (let index = 0; index < 4; index++) {
    await assert.rejects(mintRealtimeVoice(settings, () => token),
      (error: any) => error.status === 502 && !error.message.includes(token));
  }
});
