import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { workspaceSettingsScript } from '../src/workspace-settings.js';
import { workspacePopoverScript } from '../src/workspace-shell.js';
import { settingsProductRailMarkup, settingsPanelGroups } from '../src/workbench-product-shell.js';
import { settingsPanels } from '../src/ui-routes.js';

test('standalone and React settings expose the same personal destinations except browser appearance', () => {
  const destinations = ['model', 'modelLogin', 'dailyBudget', 'memory', 'connections', 'mcp', 'skills',
    'channels', 'logins', 'cloudComputers'];
  assert.deepEqual(settingsPanels.map(panel => panel.key), ['appearance', ...destinations]);
  assert.deepEqual(settingsPanelGroups.flatMap(group => group.panels.map(panel => panel.key)), destinations);
});

test('each settings page keeps its searchable sidebar and marks only its current settings destination', () => {
  for (const group of settingsPanelGroups) for (const panel of group.panels) {
    const markup = settingsProductRailMarkup({ panel: panel.key });
    const sidebar = /<aside[^>]*id="settings-nav-sidebar"[\s\S]*?<\/aside>/.exec(markup)?.[0];
    assert(sidebar);
    assert.match(sidebar, /aria-label="设置分组"/);
    assert.match(sidebar, /id="settings-nav-filter" type="search"[^>]*aria-label="搜索设置"/);
    assert.match(sidebar, new RegExp('data-settings-panel="' + panel.key + '"[^>]*aria-current="page"'));
    assert.equal([...sidebar.matchAll(/aria-current="page"/g)].length, 1);
    for (const otherGroup of settingsPanelGroups) for (const other of otherGroup.panels) assert(sidebar.includes('data-settings-panel="' + other.key + '"'));
  }
});

test('model search narrows candidates without changing selection and keeps it visible on no match', () => {
  const listeners = new Map<string, () => void>();
  const input = { value: '', addEventListener: (event: string, fn: () => void) => listeners.set(event, fn) };
  const status = { textContent: '' };
  const rows = [{ value: '', textContent: '使用项目默认模型' }, { value: 'deepseek', textContent: 'DeepSeek Flash · deepseek' },
    { value: 'model-id', textContent: 'Longshine · Other' }];
  const select = { value: 'deepseek', options: rows, replaceChildren(...next: typeof rows) { this.options = next; },
    addEventListener() {} };
  const api = runInNewContext(workspaceSettingsScript + '\n({workspaceSelectSearch})');
  const search = api.workspaceSelectSearch(select, input, status);
  input.value = 'longshine'; listeners.get('input')!();
  assert.equal(select.value, 'deepseek');
  assert.deepEqual(select.options.map(row => row.value), ['deepseek', 'model-id']);
  input.value = 'model-id'; listeners.get('input')!();
  assert.deepEqual(select.options.map(row => row.value), ['deepseek', 'model-id']);
  input.value = 'no-such-model'; listeners.get('input')!();
  assert.equal(select.value, 'deepseek');
  assert.deepEqual(select.options.map(row => row.value), ['deepseek']);
  assert.match(status.textContent, /没有匹配.*保留/);
  input.value = ''; listeners.get('input')!();
  assert.equal(select.options.length, 3);
  assert.equal(select.value, 'deepseek');
  select.options = [{ value: 'fresh', textContent: 'Fresh' }]; select.value = 'fresh'; search.sync();
  assert.equal(select.value, 'fresh'); assert.equal(select.options.length, 1);
});

test('unsaved guard retains rejected edits, includes avatar state and releases only explicit discard or save', () => {
  const events = new Map<string, (event: { preventDefault(): void; returnValue?: string }) => void>();
  let value = { name: 'saved', avatar: 'old' }, answer = false, confirmations = 0;
  const api = runInNewContext(workspaceSettingsScript + '\n({workspaceUnsaved})', {
    window: { addEventListener: (name: string, fn: (event: { preventDefault(): void }) => void) => events.set(name, fn) },
    confirm() { confirmations++; return answer; },
  });
  const guard = api.workspaceUnsaved(() => value);
  guard.reset(); assert.equal(guard.dirty(), false);
  value = { name: 'edited', avatar: 'new' };
  assert.equal(guard.allow(), false); assert.equal(guard.dirty(), true);
  let blocked = false;
  events.get('beforeunload')!({ preventDefault() { blocked = true; } });
  assert.equal(blocked, true);
  answer = true; assert.equal(guard.allow(), true); assert.equal(guard.dirty(), true);
  guard.discard(); assert.equal(guard.dirty(), false);
  value = { name: 'next edit', avatar: 'new' }; assert.equal(guard.dirty(), true);
  guard.reset(); assert.equal(guard.dirty(), false); assert.equal(confirmations, 2);
});

test('menus fit below headers and above mobile bars and flip beside a low trigger', () => {
  const api = runInNewContext(workspacePopoverScript + '\n({workspacePopoverPlacement})');
  const room = { left: 16, top: 64, right: 374, bottom: 240 };
  const position = api.workspacePopoverPlacement({ left: 340, right: 380, top: 15, bottom: 55 }, room, { width: 230, height: 300 }, false);
  assert(position.left >= room.left && position.left + 230 <= room.right);
  assert(position.top >= room.top && position.top + position.maxHeight <= room.bottom);
  const above = api.workspacePopoverPlacement({ left: 20, right: 60, top: 220, bottom: 240 }, room, { width: 230, height: 100 }, true);
  assert.equal(above.top, 112); assert.equal(above.maxHeight, 148);
});

test('leaving several unsaved regions confirms once and preserves all regions on cancellation', () => {
  let answer = false, prompts = 0;
  const api = runInNewContext(workspaceSettingsScript + '\n({workspaceLeave})', { confirm() { prompts++; return answer; } });
  let first = true, second = true;
  const guards = [{ dirty: () => first, discard() { first = false; } }, { dirty: () => second, discard() { second = false; } }];
  assert.equal(api.workspaceLeave(guards), false); assert.equal(first, true); assert.equal(second, true); assert.equal(prompts, 1);
  answer = true; assert.equal(api.workspaceLeave(guards), true); assert.equal(first, false); assert.equal(second, false); assert.equal(prompts, 2);
});

test('file candidates search full task descriptions while keeping the selected file index', () => {
  const listeners = new Map<string, () => void>();
  const input = { value: '', addEventListener: (event: string, fn: () => void) => listeners.set(event, fn) }, status = { textContent: '' };
  const rows = [{ value: '0', textContent: '报价.html', dataset: { search: '供应商和交付时间' } },
    { value: '1', textContent: '行程.html', dataset: { search: '下周出差安排' } }];
  const select = { value: '0', options: rows, replaceChildren(...next: typeof rows) { this.options = next; } };
  const api = runInNewContext(workspaceSettingsScript + '\n({workspaceSelectSearch})');
  api.workspaceSelectSearch(select, input, status, '文件');
  input.value = '出差'; listeners.get('input')!();
  assert.equal(select.options.length, 2); assert.equal(select.value, '0');
  input.value = '不存在'; listeners.get('input')!();
  assert.match(status.textContent, /没有匹配的文件/); assert.equal(select.value, '0');
});
