import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { budgetSummaryScript } from '../src/legacy-pages/daily-budget-page.js';
import { workspaceSnapshotPage } from '../src/legacy-pages/workspace-snapshot-page.js';

test('budget summaries distinguish no limit, exhausted allowance and incomplete pricing', () => {
  const { budgetSummary } = runInNewContext(budgetSummaryScript + '\n({budgetSummary})');
  const state = { limitUsd: null, usedUsd: .057202896, remainingUsd: null, priceKnown: true, blocked: false,
    tokens: 1003284, timeZone: 'Asia/Shanghai', resetsAt: '2026-12-03T16:00:00.000Z' };
  const unlimited = budgetSummary(state);
  assert.match(unlimited.used, /0\.0572/); assert.equal(unlimited.remaining, '未设上限');
  assert.equal(unlimited.limit, '未设上限'); assert.match(unlimited.reset, /00:00/);
  const blocked = budgetSummary({ ...state, limitUsd: .05, remainingUsd: 0, blocked: true, priceKnown: false });
  assert.match(blocked.status, /新模型工作已暂停/); assert.match(blocked.pricing, /未定价/);
  assert.match(blocked.remaining, /0/);
});

test('snapshot sidebar targets an element in the rendered page and its toggle is reversible', async () => {
  const ids = [...workspaceSnapshotPage.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]!);
  const nodes = new Map(ids.map(id => {
    const classes = new Set<string>(), events = new Map<string, (event: unknown) => void>();
    return [id, { textContent: '', disabled: false, events, setAttribute() {}, querySelectorAll: () => [],
      addEventListener(name: string, handler: (event: unknown) => void) { events.set(name, handler); },
      classList: { contains: (name: string) => classes.has(name), add: (name:string) => classes.add(name), remove: (name:string) => classes.delete(name), toggle(name: string) { if (classes.has(name)) { classes.delete(name); return false; } classes.add(name); return true; } } }];
  }));
  const script = /<script nonce="[^"]+">([\s\S]*?)<\/script>/.exec(workspaceSnapshotPage)![1]!;
  await runInNewContext(script, {
    document: { getElementById: (id: string) => nodes.get(id), querySelectorAll: () => [], addEventListener() {} },
    window: { addEventListener() {} }, history: { length: 1, replaceState() {} }, location: { hash: '', pathname: '/workspace-snapshots' },
    sessionStorage: { getItem: () => null }, ResizeObserver: class { observe() {} },
  });
  const control = nodes.get('toggle-sidebar')!;
  control.events.get('click')!({ currentTarget: control });
  assert.equal(nodes.get('snapshot-window')!.classList.contains('sidebar-closed'), true);
  control.events.get('click')!({ currentTarget: control });
  assert.equal(nodes.get('snapshot-window')!.classList.contains('sidebar-closed'), false);
});
