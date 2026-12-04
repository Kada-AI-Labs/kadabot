import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { workspaceFeedbackScript } from '../src/workspace-feedback.js';
import { followupsViewScript } from '../src/workbench-followups-view.js';

function element() {
  const attributes = new Map<string, string>(), classes = new Set<string>(), listeners = new Map<string, () => void>();
  return {
    attributes, listeners, children: [] as unknown[], textContent: '', value: '', id: '', className: '', inert: false, hidden: false, focused: false,
    parentElement: undefined as ReturnType<typeof element> | undefined,
    classList: { contains: (name: string) => classes.has(name), add: (name: string) => { classes.add(name); }, remove: (name: string) => { classes.delete(name); },
      toggle(name: string, value: boolean) { if (value) classes.add(name); else classes.delete(name); } },
    setAttribute(name: string, value: string) { attributes.set(name, value); }, removeAttribute(name: string) { attributes.delete(name); },
    addEventListener(name: string, action: () => void) { listeners.set(name, action); },
    append(...children: unknown[]) { this.children.push(...children); }, replaceChildren(...children: unknown[]) { this.children = children; },
    focus() { this.focused = true; }, getClientRects: () => [1],
    querySelector(_selector: string): ReturnType<typeof element> | null { return null; },
    querySelectorAll(_selector: string): ReturnType<typeof element>[] { return []; },
  };
}

test('time-zone suggestions filter without changing the saved value and explain an unmatched search', () => {
  const parent = element(), input = element(); input.parentElement = parent; input.value = 'UTC';
  const api = runInNewContext(workspaceFeedbackScript + '\n({workspaceTimeZone})', {
    document: { createElement: element }, Intl,
    Option: class { constructor(readonly text: string, readonly value: string) {} },
  });
  api.workspaceTimeZone(input, 'zones');
  const [list, status] = parent.children as ReturnType<typeof element>[];
  assert.equal(input.value, 'UTC');
  input.value = 'Shanghai'; input.listeners.get('input')!();
  assert(list!.children.some(row => (row as { value: string }).value === 'Asia/Shanghai'));
  assert.equal(status!.textContent, '');
  input.value = 'no-such-city'; input.listeners.get('input')!();
  assert.equal(list!.children.length, 0); assert.match(status!.textContent, /没有匹配的时区/);
  assert.equal(input.value, 'no-such-city');
  assert.equal(input.attributes.get('aria-label'), '时区');
  assert.equal(input.attributes.get('aria-describedby'), status!.id);
});

test('the compact sidebar isolates background, traps keyboard focus and restores its trigger on dismissal', () => {
  const fields = new Map(['app', 'sidebar', 'toggle', 'sidebar-dismiss', 'sidebar-close'].map(id => [id, element()]));
  const main = element(), first = element(), last = element();
  let modalOpen = false;
  const document = { activeElement: last, querySelector: (selector: string) => modalOpen && selector.includes('dialog:modal') ? element() : null, createElement: element,
    getElementById: (id: string) => fields.get(id), onKey: undefined as ((event: { key: string; shiftKey?: boolean; preventDefault(): void }) => void) | undefined,
    addEventListener(_name: string, action: typeof document.onKey) { this.onKey = action; } };
  fields.get('app')!.querySelector = () => main;
  fields.get('sidebar')!.querySelector = () => first;
  fields.get('sidebar')!.querySelectorAll = () => [first, last];
  const api = runInNewContext(workspaceFeedbackScript + '\n({workspaceSidebarControl})', { document });
  let compact = true;
  const set = api.workspaceSidebarControl(() => compact);
  set(true);
  assert.equal(main.inert, true); assert.equal(first.focused, true);
  assert.equal(fields.get('sidebar')!.attributes.get('aria-modal'), 'true');
  assert.equal(fields.get('sidebar-dismiss')!.hidden, false);
  let prevented = false;
  document.onKey!({ key: 'Tab', preventDefault() { prevented = true; } });
  assert.equal(prevented, true); assert.equal(first.focused, true);
  modalOpen = true;
  document.onKey!({ key: 'Escape', preventDefault() {} });
  assert.equal(main.inert, true);
  modalOpen = false;
  document.onKey!({ key: 'Escape', preventDefault() {} });
  assert.equal(main.inert, false); assert.equal(fields.get('sidebar-dismiss')!.hidden, true);
  assert.equal(fields.get('toggle')!.focused, true); assert.equal(fields.get('sidebar')!.attributes.has('aria-modal'), false);
  compact = false; set(true);
  assert.equal(main.inert, false); assert.equal(fields.get('sidebar-dismiss')!.hidden, true);
});

test('quick loads never add a skeleton and settled slow loads remove only their placeholder', () => {
  let nextTimer = 0;
  const timers = new Map<number, () => void>(), host = element();
  let removed = 0;
  const api = runInNewContext(workspaceFeedbackScript + '\n({workspaceLoading})', {
    document: { createElement: () => ({ ...element(), remove() { removed++; } }) },
    setTimeout(action: () => void) { timers.set(++nextTimer, action); return nextTimer; },
    clearTimeout(id: number) { timers.delete(id); },
  });
  const finishQuick = api.workspaceLoading(host); finishQuick();
  assert.equal(timers.size, 0); assert.equal(host.children.length, 0);
  const finishSlow = api.workspaceLoading(host);
  for (const action of timers.values()) action();
  assert.equal(host.children.length, 1); finishSlow(); assert.equal(removed, 1);
});

test('saving feedback disables duplicate submission and restores the original action', () => {
  const control = { ...element(), disabled: false };
  Object.defineProperty(control, 'firstElementChild', { get: () => control.children[0] });
  control.textContent = '保存工作项';
  const api = runInNewContext(workspaceFeedbackScript + '\n({workspaceButtonBusy})', { document: { createElement: element } });
  api.workspaceButtonBusy(control, true);
  assert.equal(control.disabled, true);
  assert.equal(control.attributes.get('aria-busy'), 'true');
  assert.equal(control.children.length, 2);
  api.workspaceButtonBusy(control, true);
  assert.equal(control.children.length, 2);
  api.workspaceButtonBusy(control, false);
  assert.equal(control.disabled, false);
  assert.equal(control.textContent, '保存工作项');
  assert.equal(control.attributes.has('aria-busy'), false);
  assert.equal(control.classList.contains('workspace-action-busy'), false);
});

test('the first follow-up starts a conversation when no source exists and otherwise opens the source picker', () => {
  const controls = new Map<string, ReturnType<typeof element>>();
  const byId = (id: string) => {
    if (!controls.has(id)) controls.set(id, element());
    return controls.get(id)!;
  };
  const directory = { threads: [] as { id: string; title: string }[] };
  let started = false, opened = false;
  Object.assign(byId('new-followup-dialog'), { showModal() { opened = true; } });
  runInNewContext(followupsViewScript, { byId, directory, icon: element, element: () => element(),
    select(id: unknown) { assert.equal(id, null); started = true; } });
  byId('new-followup').listeners.get('click')!();
  assert.equal(started, true); assert.equal(opened, false);
  directory.threads.push({ id: 'thread-1', title: '原会话' });
  byId('new-followup').listeners.get('click')!();
  assert.equal(opened, true);
  assert.equal((byId('new-followup-source').children[0] as { value: string }).value, 'thread-1');
});
