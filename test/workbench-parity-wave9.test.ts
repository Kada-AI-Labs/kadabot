import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import test from 'node:test';
import { fauxAssistantMessage } from '@earendil-works/pi-ai';
import { channelsHubPage } from '../src/legacy-pages/channels-hub-page.js';
import { createClient } from '../src/client.js';
import { DailyBudget } from '../src/daily-budget.js';
import { memoryManagementPage } from '../src/legacy-pages/memory-management-page.js';
import { serve } from '../src/server.js';
import { parseKadaFeedBlocks, synthesizeProactiveFeedBriefing } from '../src/workbench-feed-briefing.js';
import { scriptedFixture } from './helpers.js';

test('new Wave 9 standalone pages have syntactically valid embedded JS', () => {
  for (const [label, html] of [
    ['memoryManagementPage', memoryManagementPage],
    ['channelsHubPage', channelsHubPage],
  ] as const) {
    const match = /<script nonce="[^"]+">([\s\S]*?)<\/script>/.exec(html);
    assert(match, `${label} should embed a nonce-protected script`);
    assert.doesNotThrow(() => new Function(match[1]!), `${label} inline script must parse cleanly`);
  }
});

test('parseKadaFeedBlocks validates URLs, sanitizes paths, and caps at 4 cards', () => {
  const raw = [
    '```kada-feed',
    JSON.stringify({
      title: '1: # AI 浏览器新动态',
      emoji: '🤖',
      summary: "已完成总结。\nfile_exists: x.txt: ENOENT 'C:\\Users\\a\\x.txt'",
      sourceUrl: 'https://example.com/news',
      sourceLabel: '阅读原文',
      actionLabel: '讨论',
    }),
    '```',
    '```kada-feed',
    JSON.stringify([
      { title: '不安全链接测试', summary: '应过滤 javascript URL', sourceUrl: 'javascript:alert(1)' },
      { title: '第 3 条', summary: '正常内容' },
      { title: '第 4 条', summary: '正常内容' },
      { title: '第 5 条（应截断）', summary: '超出上限' },
    ]),
    '```',
  ].join('\n');
  const posts = parseKadaFeedBlocks(raw);
  assert.equal(posts.length, 4);
  assert.equal(posts[0]!.title, 'AI 浏览器新动态');
  assert.equal(posts[0]!.sourceUrl, 'https://example.com/news');
  assert(!posts[0]!.summary.includes('ENOENT'));
  assert.equal(posts[1]!.sourceUrl, undefined);
});

test('synthesizeProactiveFeedBriefing skips local-test and parses live external model blocks', async t => {
  const fixture = await scriptedFixture(() => fauxAssistantMessage('ignored'));
  t.after(() => fixture.close());
  const budget = new DailyBudget(fixture.settings.dataDir, async () => ({ estimatedCostUsd: 0, totalTokens: 0 }), async () => {});

  // local-test must never trigger external briefing generation
  const skipped = await synthesizeProactiveFeedBriefing({
    models: fixture.models,
    modelRef: { provider: 'local-test', modelId: 'scripted' },
    dailyBudget: budget,
    workspace: fixture.workspace,
    settings: { enabled: true, scheduleTime: '08:00', timeZone: 'Asia/Shanghai', instructions: '关注 AI' },
    activeRoutines: [],
    recentDeliveries: [],
    openWorkItems: [],
    webEnabled: false,
  });
  assert.deepEqual(skipped, []);

  // Mock external provider + live web search returns fenced kada-feed blocks; unverified URLs are filtered out
  const fakeModels = {
    getModel: () => ({ provider: 'mock-ext', id: 'mock-1', api: 'openai-responses', cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 } }),
    completeSimple: async () => fauxAssistantMessage([
      '```kada-feed',
      JSON.stringify([
        { title: '今日模型早报', emoji: '📰', summary: '本地助手工具链持续完善。', sourceUrl: 'https://example.org/post', actionLabel: '立即开始' },
        { title: '幻觉外链过滤测试', summary: '未检索到的外链应被拦截。', sourceUrl: 'https://fabricated.invalid/fake' },
      ]),
      '```',
    ].join('\n')),
  } as unknown as typeof fixture.models;
  const fakeFetch = (async () => ({
    ok: true,
    json: async () => ({ results: [{ title: '示例资讯', url: 'https://example.org/post', summary: '工具链更新摘要', date: '2026-12-04' }] }),
  })) as unknown as typeof fetch;
  const generated = await synthesizeProactiveFeedBriefing({
    models: fakeModels,
    modelRef: { provider: 'mock-ext', modelId: 'mock-1' },
    dailyBudget: budget,
    workspace: fixture.workspace,
    settings: { enabled: true, scheduleTime: '08:00', timeZone: 'Asia/Shanghai', instructions: '关注 AI 工具链动态' },
    activeRoutines: [],
    recentDeliveries: [],
    openWorkItems: [],
    webEnabled: true,
    deepseekKey: 'test-key',
    fetchImpl: fakeFetch,
  });
  assert.equal(generated.length, 1);
  assert.equal(generated[0]!.title, '今日模型早报');
  assert.equal(generated[0]!.sourceUrl, 'https://example.org/post');
  assert.equal(generated[0]!.actionLabel, '立即开始');
  const searched: string[] = [];
  const fromProject = await synthesizeProactiveFeedBriefing({
    models: fakeModels, modelRef: {provider:'mock-ext', modelId:'mock-1'},
    dailyBudget: budget, workspace: fixture.workspace,
    settings: { enabled:true, scheduleTime:'09:00', timeZone:'Asia/Shanghai', instructions:'行业动态' },
    activeRoutines:[], recentDeliveries:[], openWorkItems:[], webEnabled:true, deepseekKey:'',
    projectSearch: async () => ({
      search: async query => {
        searched.push(query);
        return {provider:'mcp:research', results:[{title:'示例资讯',url:'https://example.org/post'}]};
      },
      fetch: async () => undefined,
    }),
  });
  assert.deepEqual(searched, ['行业动态']);
  assert.deepEqual(fromProject.map(item => item.sourceUrl), ['https://example.org/post']);
});

test('memory and channels pages and voice guardrails work through scoped workbench links without leaking secrets', async t => {
  const fixture = await scriptedFixture(() => fauxAssistantMessage('你好'));
  await fixture.runtime.close();

  const socket = createServer();
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = (socket.address() as { port: number }).port;
  await new Promise<void>(resolve => socket.close(() => resolve()));
  const config = { ...fixture.settings, port };
  const daemon = await serve(config, { models: fixture.models });
  t.after(async () => { await daemon.close(); await fixture.close(); });

  const origin = 'http://127.0.0.1:' + port;
  const client = createClient(config);
  const { url } = await client.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: fixture.workspace });
  const ticket = new URL(url).hash.slice(1);
  const post = (path: string, value: unknown, token?: string) => fetch(origin + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin, ...(token ? { authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(value),
  });
  const wbSession = await (await post('/workbench/session', { ticket })).json() as { token: string };
  const wbToken = wbSession.token;
  const wbGet = (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + wbToken } });

  const threads = await (await wbGet('/workbench/threads')).json();
  assert.equal(typeof threads.voiceCallAvailable, 'boolean');
  assert.equal(typeof threads.voiceNoteAvailable, 'boolean');

  for (const [linkName, expectedPath] of [
    ['memory', '/memory-management'],
    ['skills', '/skills-catalog'],
    ['connections', '/mcp-connections'],
    ['mcp', '/project-mcp'],
    ['channels', '/channels'],
    ['cloudComputers', '/cloud-computers'],
  ] as const) {
    const minted = await (await post('/workbench/links/' + linkName, {}, wbToken)).json() as { url: string };
    const parsed = new URL(minted.url);
    assert.equal(parsed.pathname, expectedPath);
    const htmlRes = await fetch(origin + expectedPath + '?legacy=1');
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers.get('content-security-policy') ?? '', /script-src 'nonce-/);
    const subSession = await (await post(expectedPath + '/session', { ticket: parsed.hash.slice(1) })).json() as { token: string };
    const stateRes = await fetch(origin + expectedPath + '/state', { headers: { authorization: 'Bearer ' + subSession.token } });
    assert.equal(stateRes.status, 200);
    const stateText = await stateRes.text();
    assert(!stateText.includes('API_KEY='), 'state must never leak raw secret values');
  }

  // Reject invalid WAV payload on /workbench/voice-transcribe
  const badWav = await fetch(origin + '/workbench/voice-transcribe', {
    method: 'POST',
    headers: { origin, authorization: 'Bearer ' + wbToken, 'content-type': 'audio/wav' },
    body: Buffer.from('not-a-wav'),
  });
  assert.equal(badWav.status, 400);
});
