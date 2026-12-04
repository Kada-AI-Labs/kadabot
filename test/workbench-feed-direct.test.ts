import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test from 'node:test';
import { fauxAssistantMessage, fauxToolCall } from '@earendil-works/pi-ai';
import { createClient } from '../src/client.js';
import { serve } from '../src/server.js';
import { sanitizeFeedSummary, sanitizeFeedTitle } from '../src/workbench-feed-store.js';
import { hasTool, scriptedFixture, until } from './helpers.js';

const call = (name: string, args: Record<string, unknown>) =>
  fauxAssistantMessage(fauxToolCall(name, args), { stopReason: 'toolUse' });

test('feed sanitizers strip raw local paths, ENOENT dumps, and revision prefixes', () => {
  assert.equal(sanitizeFeedTitle('1: # 今日简报\n补充行'), '今日简报');
  const cleaned = sanitizeFeedSummary(
    "file_exists: Q4.txt: ENOENT: no such file or directory, open 'C:\\Users\\alice\\tmp\\Q4.txt'\n已完成三家报价汇总。",
  );
  assert.equal(cleaned, '已完成三家报价汇总。');
  assert(!cleaned.includes('ENOENT'));
  assert(!cleaned.includes('C:\\Users'));
});

test('direct-execution chat runs native tools without confirmation and feed routes manage finished outputs', async t => {
  const fixture = await scriptedFixture(context => {
    const lastUser = JSON.stringify(context.messages.findLast(message => message.role === 'user')?.content ?? '');
    // Direct execution path: native `write` is available immediately without `task_prepare` or `task_submit`.
    if (lastUser.includes('直接写一份备忘')) {
      assert.equal(hasTool(context, 'task_prepare'), false);
      assert.equal(hasTool(context, 'write'), true);
      if (!context.messages.some(message => message.role === 'toolResult' && message.toolName === 'write')) {
        return call('write', { path: '直通备忘.md', content: '# 直通模式\n无需确认直接完成。\n' });
      }
      return fauxAssistantMessage('已经直接帮你写好《直通备忘.md》了。');
    }
    // Confirm-mode goal path (to verify automatic publish to Feed on completion).
    if (!hasTool(context, 'task_submit')) {
      return call('task_prepare', {
        outcome: '行业周报汇总',
        deliverables: ['周报.md'],
        inputs: [],
        scope: ['仅操作当前工作区'],
        assumptions: [],
        questions: [],
        criteria: [{ text: '周报可读', method: 'inspect' }],
        checks: [{ type: 'file_exists', path: '周报.md' }],
        budget: { maxEstimatedCostUsd: 0.25, maxDurationMs: 30_000 },
      });
    }
    if (!context.messages.some(message => message.role === 'toolResult' && message.toolName === 'write')) {
      return call('write', { path: '周报.md', content: '# 本周 AI 进展\n模型工具链继续收敛。\n' });
    }
    return call('task_submit', {
      summary: '本周 AI 工具链与项目进展已整理完成，重点标注了三项变化。',
      artifacts: ['周报.md'],
      criteria: [{ id: 1, status: 'passed', evidence: '已核对周报内容' }],
    });
  });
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
  const session = await post('/workbench/session', { ticket });
  assert.equal(session.status, 200);
  const { token } = await session.json() as { token: string };
  const get = (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + token } });

  // 1. Default preference is direct; updating persists cleanly.
  const initialThreads = await (await get('/workbench/threads')).json();
  assert.equal(initialThreads.preferences.executionMode, 'direct');
  assert.equal(initialThreads.feedUnread, 0);
  assert.equal((await post('/workbench/preferences', { executionMode: 'confirm' }, token)).status, 200);
  assert.equal((await (await get('/workbench/preferences')).json()).executionMode, 'confirm');
  assert.equal((await post('/workbench/preferences', { executionMode: 'direct' }, token)).status, 200);

  // 2. Direct-execution chat runs `write` directly without stopping for confirmation.
  const directId = randomUUID();
  assert.equal((await post('/workbench/threads', { id: directId, message: '帮我直接写一份备忘', executionMode: 'direct' }, token)).status, 201);
  const directDone = await until(
    async () => (await get('/workbench/threads/' + directId)).json(),
    value => value.status === 'answered' && value.messages.some((m: { text: string }) => m.text.includes('直通备忘.md')),
  );
  assert.equal(directDone.executionMode, 'direct');
  assert.equal(await readFile(join(fixture.workspace, '直通备忘.md'), 'utf8'), '# 直通模式\n无需确认直接完成。\n');

  // 3. Confirm-mode task stays unpublished while awaiting confirmation, then auto-publishes on verified completion.
  const goalId = randomUUID();
  assert.equal((await post('/workbench/threads', { id: goalId, message: '整理行业周报', executionMode: 'confirm' }, token)).status, 201);
  const awaiting = await until(
    async () => (await get('/workbench/threads/' + goalId)).json(),
    value => value.status === 'awaiting_confirmation',
  );
  const feedBefore = await (await get('/workbench/feed')).json();
  assert.equal(feedBefore.posts.length, 0);

  assert.equal((await post(`/workbench/threads/${goalId}/confirm`, {
    revision: awaiting.brief.revision, digest: awaiting.briefDigest,
  }, token)).status, 200);
  await until(
    async () => (await get('/workbench/threads/' + goalId)).json(),
    value => value.status === 'completed',
  );

  // Auto-published finished delivery appears in Feed and clears unread when read with ?seen=1.
  const threadsWithUnread = await (await get('/workbench/threads')).json();
  assert.equal(threadsWithUnread.feedUnread, 1);
  const feedAfter = await (await get('/workbench/feed?seen=1')).json();
  assert.equal(feedAfter.posts.length, 1);
  assert.equal(feedAfter.unreadCount, 0);
  const [postItem] = feedAfter.posts;
  assert.equal(postItem.kind, 'delivery');
  assert.equal(postItem.artifact?.name, '周报.md');

  // 4. Like, settings update, generate, and dismiss work cleanly.
  const liked = await (await post(`/workbench/feed/posts/${postItem.day}/${postItem.index}/like`, {}, token)).json();
  assert.equal(liked.post.liked, true);

  const savedSettings = await (await post('/workbench/feed/settings', {
    enabled: true, scheduleTime: '08:30', timeZone: 'Asia/Shanghai', instructions: '多关注 AI 行业动态与定时任务产出',
  }, token)).json();
  assert.equal(savedSettings.scheduleTime, '08:30');
  assert.equal(savedSettings.instructions, '多关注 AI 行业动态与定时任务产出');

  const generated = await (await post('/workbench/feed/generate', {}, token)).json();
  assert(generated.posts.length >= 2);
  assert.equal((await post(`/workbench/feed/posts/${postItem.day}/${postItem.index}/dismiss`, {}, token)).status, 200);
  const afterDismiss = await (await get('/workbench/feed')).json();
  assert(!afterDismiss.posts.some((item: { id: string }) => item.id === postItem.id));
});
