// node scripts/perf-calendar.mjs <before dist> [after dist]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const roots = process.argv.length > 2 ? process.argv.slice(2) : ['dist'];
const dir = await realpath(await mkdtemp(join(tmpdir(), 'kada-clock-')));
const rounds = 9, results = [], builds = [];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function compare(label, count, run, check) {
  const samples = builds.map(() => []);
  let expected;
  for (let r = -2; r < rounds; r++) {
    const order = [...builds.keys()];
    if (r % 2) order.reverse();
    for (const index of order) {
      const start = performance.now();
      const result = await run(builds[index]);
      const ms = performance.now() - start;
      check(result);
      const digest = hash(JSON.stringify(result));
      expected ??= digest;
      assert.equal(digest, expected);
      if (r >= 0) samples[index].push(ms);
    }
  }
  const times = samples.map(ms => {
    const sorted = ms.toSorted((a, b) => a - b);
    return { median: sorted[Math.floor(rounds / 2)], min: sorted[0], max: sorted.at(-1), ms };
  });
  results.push({ label, count, times, hash: expected, errors: 0, ratio: times[1] && times[0].median / times[1].median });
  console.error(label, count, times.map(t => t.median.toFixed(3)));
}

try {
  await mkdir(join(dir, '.git'));
  for (const root of roots) {
    const load = file => import(pathToFileURL(resolve(root, file)).href);
    const files = ['routine-schedule.js', 'work-items.js', 'daily-budget.js'];
    const [routine, { WorkItems }, budget] = await Promise.all(files.map(load));
    const hashes = await Promise.all(files.map(async file => hash(await readFile(resolve(root, file)))));
    builds.push({ root, hashes, routine, board: new WorkItems(dir, {}), budget });
  }

  // Every Monday morning in New York, every five minutes. The next slot crosses a weekend.
  const base = { kind: 'interval', everyMinutes: 5, timeZone: 'America/New_York', weekdays: [1],
    window: { start: '09:00', end: '10:00' }, anchorAt: '2025-01-01T00:00:00Z' };
  for (const [label, day, next, last] of [
    ['inside window', '2026-01-05T14:10Z', '2026-01-05T14:15Z', '2026-01-05T14:10Z'],
    ['between Mondays', '2026-01-08T21:00Z', '2026-01-12T14:00Z', '2026-01-05T14:55Z'],
    ['across spring DST', '2026-03-06T10:00Z', '2026-03-09T13:00Z', '2026-03-02T14:55Z'],
  ]) {
    const count = 8;
    await compare(label, count * 2, ({ routine }) => Array.from({ length: count }, (_, i) => {
      const at = Date.parse(day) + i * 30000;
      return [routine.nextRoutineTime(base, at), routine.latestRoutineTime(base, at)];
    }), pairs => {
      assert.equal(pairs.length, count);
      for (const pair of pairs) assert.deepEqual(pair, [Date.parse(next), Date.parse(last)]);
    });
  }
  for (const count of [16, 1000]) {
    const rows = Array.from({ length: count }, (_, i) => ({
      id: 'item-' + i, revision: 1, project: dir, workspace: dir, title: 'Review ' + i, objective: 'Inspect',
      status: 'open', createdAt: i, updatedAt: i, dueAt: '2026-03-08T04:' + String(i % 60).padStart(2, '0') + ':00Z',
      timeZone: i % 2 ? 'Asia/Shanghai' : 'America/New_York',
    }));
    await writeFile(join(dir, 'work-items.json'), JSON.stringify(rows));
    await compare('load timed board', count, ({ board }) => board.board(dir), view => {
      const items = view.columns[0].items;
      assert.equal(items.length, count);
      assert.ok(items.every((v, i) => v.id === rows[i].id && v.dueDay === (i % 2 ? '2026-03-08' : '2026-03-07')));
    });
  }
  const date = Date.parse('2026-03-08T05:01:00Z');
  await compare('next local reset', 32, ({ budget }) => Array.from({ length: 32 }, (_, n) =>
    budget.nextLocalMidnight(new Date(date + n * 60000), 'America/New_York').getTime()),
    values => assert.ok(values.every(value => value === Date.parse('2026-03-09T04:00:00Z'))));
  console.log(JSON.stringify({ node: process.version, rounds, builds: builds.map(({root, hashes}) => ({ root, hashes })), results }, null, 2));
} finally {
  await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
