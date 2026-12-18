// node scripts/perf-activity.mjs <baseline dist> [candidate dist]
// Both builds use Pi SQLite and the same deterministic local model. Fixtures are disposable.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { BACKGROUND_CONTEXT } from '@earendil-works/chord/context';
import { createModels, fauxAssistantMessage, fauxProvider } from '@earendil-works/pi-ai';
import { AssistantEntry, UserEntry } from '@earendil-works/pi-durable';

const paths = process.argv.length > 2 ? process.argv.slice(2) : ['dist'];
const rounds = 9;
const epoch = Date.UTC(2032, 0, 1);
const temp = await realpath(await mkdtemp(join(tmpdir(), 'kada-activity-')));
const sides = [];
const results = [];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

async function setup(path) {
  const file = resolve(path, 'runtime.js');
  const { LocalRuntime } = await import(pathToFileURL(file).href);
  const dataDir = join(temp, String(sides.length));
  const workspace = join(dataDir, 'project');
  await mkdir(join(workspace, '.git'), { recursive: true });
  const local = fauxProvider({ provider: 'local-test', models: [{ id: 'scripted' }] });
  local.setResponses([() => fauxAssistantMessage('已收到。'), () => fauxAssistantMessage('可以。')]);
  const models = createModels();
  models.setProvider(local.provider);
  const runtime = new LocalRuntime({
    dataDir, port: 0, model: { provider: 'local-test', modelId: 'scripted' }, maxSubagents: 1,
    maxDurationMs: 30000, compactAtTokens: 90000, review: false, web: false, discovery: false,
  }, { models });
  const side = { runtime, workspace, path, sha256: digest(await readFile(file)), ids: [] };
  sides.push(side);
  for (const key of ['source', 'caller']) {
    const { id } = await runtime.create(key, workspace, [], { chat: true });
    const deadline = Date.now() + 20000;
    while ((await runtime.status(id)).status !== 'answered') {
      if (Date.now() > deadline) throw Error('Pi chat did not settle');
      await delay(20);
    }
    side[key] = id;
  }
}

async function seed({ runtime, source, ids }, count) {
  const active = runtime.active.get(source);
  await active.harness.commit(async tx => {
    for (let i = ids.length; i < count; i++) {
      const entry = await tx.appendEntry(active.root.id, {
        kind: UserEntry.kind, model: [{ role: 'user', content: '项目预算记录 ' + i, timestamp: epoch + i }],
      });
      const answer = await tx.appendEntry(active.root.id, {
        kind: AssistantEntry.kind, model: [fauxAssistantMessage('已核对。')],
      });
      await tx.createSubmission({
        type: 'input', conversationId: active.root.id, requestId: 'user:probe-' + i, status: 'done',
        entry: entry.id, answer: answer.id,
      });
      ids.push(entry.id);
    }
  }, BACKGROUND_CONTEXT);
}

async function measure(operation, count, read, verify, update = false) {
  const samples = sides.map(() => []);
  for (let round = -1; round < rounds; round++) {
    const order = [...sides.keys()];
    if (round % 2) order.reverse();
    for (const index of order) {
      const side = sides[index];
      if (update) await seed(side, side.ids.length + 1);
      const start = performance.now();
      const value = await read(side);
      const elapsed = performance.now() - start;
      verify(value, side);
      if (round >= 0) samples[index].push(elapsed);
    }
  }
  const stats = samples.map(ms => {
    const times = ms.toSorted((a, b) => a - b);
    return { min: times[0], median: times[Math.floor(rounds / 2)], max: times.at(-1), ms };
  });
  results.push({ operation, count, stats, errors: 0, ratio: stats[1] && stats[0].median / stats[1].median });
  console.error(operation, count, stats.map(s => s.median.toFixed(3)));
}

try {
  for (const path of paths) await setup(path);
  for (const count of [40, 2000]) {
    for (const side of sides) await seed(side, count);
    const activity = s => s.runtime.lastUserActivity(s.workspace);
    const verify = (time, s) => assert.equal(time, epoch + s.ids.length - 1);
    await measure('activity', count, activity, verify);
    await measure('search', count, s => s.runtime.searchHistory(s.caller, '项目预算', 8), (hits, s) => {
      assert.deepEqual(hits.map(h => [h.taskId, h.entryId, h.snippet]), s.ids.slice(-8).reverse()
        .map((id, i) => [s.source, id, '项目预算记录 ' + (count - i - 1)]));
    });
    await measure('open oldest hit', count, s => s.runtime.readHistory(s.caller, s.source, s.ids[0]), (msg, s) => {
      assert.deepEqual(msg, { taskId: s.source, entryId: s.ids[0], text: '项目预算记录 0', role: 'user', timestamp: epoch, truncated: false });
    });
    await measure('activity after append', count, activity, verify, true);
  }
  console.log(JSON.stringify({ node: process.version, rounds, builds: sides.map(({ path, sha256 }) => ({ path, sha256 })), results }, null, 2));
} finally {
  await Promise.all(sides.map(s => s.runtime.close()));
  await rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
