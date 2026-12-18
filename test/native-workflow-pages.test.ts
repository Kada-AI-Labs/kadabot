import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { nativeWorkflowEditorPage } from '../src/legacy-pages/native-workflow-editor-page.js';
import { nativeWorkflowSchedulesPage } from '../src/legacy-pages/native-workflow-schedules-page.js';

const definition = { id: 'original-flow', title: 'Original workflow', revision: 1, roomRevision: 1, maxVisits: 8,
  steps: [{ memberId: 'original-member', title: 'Read', instructions: 'Read original input.' }],
  canvas: { positions: [{ x: 25, y: 35 }], viewport: { x: 10, y: 10, zoom: 1 }, annotations: [] },
};
const member = { id: 'original-member', revision: 1, name: 'Original member', workspace: 'E:/original' };
const rule = { id: 'original-rule', revision: 1, objective: 'Original daily review', status: 'scheduled',
  workflow: { id: definition.id, revision: 1 }, room: { revision: 1 },
  schedule: { kind: 'daily', time: '09:00', timeZone: 'Asia/Shanghai' },
};
type BridgeRequest = { id: number; secret: string; action: string; body: Record<string, unknown> };
type TestEvent = { preventDefault(): void };

// A DOM/transport boundary double; the complete emitted page script runs unchanged in the VM.
function host(markup: string, { empty = false, rules = false, webkit = false } = {}) {
  const nodes = new Map<string, Element>(), elements: Element[] = [], calls: BridgeRequest[] = [];
  let pending: { body: { id: string; operation: string; requestId: string } } | null = null;
  let failSave = false;
  class Element {
    value = ''; checked = false; disabled = false; hidden = false; required = false; open = false;
    children: Element[] = []; dataset: Record<string, string> = {}; attributes = new Map<string, string>();
    events = new Map<string, ((event: TestEvent) => unknown)[]>();
    clientWidth = 640; clientHeight = 480; tagName: string;
    private identifier = ''; private text = ''; private classes = new Set<string>();
    constructor(tag: string) { this.tagName = tag.toUpperCase(); elements.push(this); }
    set id(value: string) { this.identifier = value; nodes.set(value, this); }
    get id() { return this.identifier; }
    set textContent(value: string) { this.text = value; this.children = []; }
    get textContent(): string { return this.text + this.children.map(child => child.textContent).join(''); }
    set className(value: string) { this.classes = new Set(value.split(/\s+/)); }
    get className() { return [...this.classes].join(' '); }
    classList = {
      add: (name: string) => this.classes.add(name),
      contains: (name: string) => this.classes.has(name),
      toggle: (name: string, on = !this.classes.has(name)) => { if (on) this.classes.add(name); else this.classes.delete(name); return on; },
    };
    append(...children: Element[]) { this.children.push(...children); if (this.tagName === 'SELECT' && !this.value) this.value = children[0]?.value || ''; }
    replaceChildren(...children: Element[]) { this.text = ''; this.children = []; this.value = ''; this.append(...children); }
    setAttribute(name: string, value: string) { this.attributes.set(name, value); if (name === 'class') this.className = value; }
    getAttribute(name: string) { return this.attributes.get(name) ?? null; }
    removeAttribute(name: string) { this.attributes.delete(name); }
    addEventListener(name: string, callback: (event: TestEvent) => unknown) { this.events.set(name, [...this.events.get(name) || [], callback]); }
    emit(name: string) { for (const callback of this.events.get(name) || []) callback({ preventDefault() {} }); }
    click() { this.emit('click'); }
    focus() {}
    reset() { for (const element of nodes.values()) { if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') element.value = ''; element.checked = false; } }
  }
  for (const match of markup.matchAll(/<([a-z][\w-]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)) {
    const element = new Element(match[1]!); element.id = match[3]!;
    element.hidden = /\bhidden\b/.test(match[2]!); element.disabled = /\bdisabled\b/.test(match[2]!);
  }
  const field = (id: string) => { const element = nodes.get(id); assert.ok(element, 'Missing page element: ' + id); return element; };
  const team = { id: 'original-team', revision: 1, title: 'Original team', workspace: member.workspace,
    members: [member], workflows: empty ? [] : [structuredClone(definition)], rules: rules ? [rule] : [], sources: [] };
  const window = { kadaWorkflowReply(_value: unknown) {}, KadaWorkflow: undefined as { postMessage(text: string): void } | undefined,
    webkit: undefined as { messageHandlers: { kadaWorkflow: { postMessage(text: string): void } } } | undefined };
  const transport = { postMessage(text: string) {
    const request: BridgeRequest = JSON.parse(text); calls.push(request);
    assert.equal(request.secret, '__KADA_WORKFLOW_SECRET__');
    queueMicrotask(() => {
      let value: unknown;
      switch (request.action) {
        case 'context': value = { roomId: team.id }; break;
        case 'state': value = structuredClone(team); break;
        case 'pending': value = pending; break;
        case 'definition': assert.equal(request.body.id, definition.id); value = structuredClone(definition); break;
        case 'models': value = []; break;
        case 'media': value = { images: null, video: null }; break;
        case 'save':
          if (failSave) { window.kadaWorkflowReply({ id: request.id, ok: false, status: 409, error: 'Original version changed' }); return; }
          value = { id: request.body.id, revision: 2 }; break;
        case 'receipt': value = { result: null }; break;
        case 'resume': case 'dismiss': value = null; pending = null; break;
        case 'detail': value = { history: [{ id: 'occurrence', scheduledAt: '2026-12-09T09:00:00Z', status: 'completed', roomSummary: 'Original result' }] }; break;
        default: assert.fail('Unexpected bridge action: ' + request.action);
      }
      window.kadaWorkflowReply({ id: request.id, ok: true, value });
    });
  } };
  if (webkit) window.webkit = { messageHandlers: { kadaWorkflow: transport } }; else window.KadaWorkflow = transport;
  const script = /<script nonce="test-native">([\s\S]*?)<\/script>/.exec(markup)![1]!;
  assert.match(markup, /script-src 'nonce-test-native'/);
  assert.doesNotMatch(markup, /<button[^>]*(?:id|aria-label)="[^"]*(?:refresh|刷新)/i);
  runInNewContext(script, {
    document: { getElementById: (id: string) => nodes.get(id), createElement: (tag: string) => new Element(tag),
      createElementNS: (_namespace: string, tag: string) => new Element(tag),
      querySelectorAll: () => elements.filter(element => ['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'FIELDSET'].includes(element.tagName)) },
    window, crypto, structuredClone, setTimeout, clearTimeout, confirm: () => true,
  });
  return { field, calls, setPending() { pending = { body: { id: 'original-save', operation: 'update', requestId: 'original-request' } }; }, failSave() { failSave = true; } };
}

test('native canvas initializes both transports, lists original flows, opens the real editor and supports zoom, fit and cancel', async () => {
  for (const webkit of [false, true]) {
    const page = host(nativeWorkflowEditorPage('test-native'), { webkit }); await setImmediate();
    const { field, calls } = page;
    assert.deepEqual(calls.map(row => row.action), ['context', 'pending', 'state']);
    assert.equal(field('intro').hidden, true); assert.equal(field('new-workflow').disabled, false);
    assert.match(field('workflow-list').textContent, /Original workflow1 个步骤/);
    field('workflow-list').children[0]!.click(); await setImmediate();
    assert.equal(field('workflow-editor').hidden, false); assert.equal(field('workflow-toolbar').hidden, false);
    assert.equal(field('new-workflow').hidden, true); assert.ok(field('wf-graph').children.length);
    assert.equal(field('wf-title').value, definition.title); assert.equal(field('wf-node-text').value, definition.steps[0]!.instructions);
    assert.deepEqual(calls.slice(3, 6).map(row => row.action), ['definition', 'models', 'media']);
    field('wf-zoom-in').click(); assert.equal(field('wf-zoom-reset').textContent, '110%');
    field('wf-zoom-out').click(); assert.equal(field('wf-zoom-reset').textContent, '100%');
    field('wf-zoom-fit').click(); assert.ok(Number.parseInt(field('wf-zoom-reset').textContent) > 0);
    field('wf-zoom-reset').click(); assert.equal(field('wf-zoom-reset').textContent, '100%');
    field('wf-cancel').click(); await setImmediate();
    assert.equal(field('workflow-editor').hidden, true); assert.equal(field('detail').hidden, false);
    assert.equal(field('new-workflow').hidden, false); assert.equal(calls.filter(row => row.action === 'save').length, 0);
  }
});

test('native empty canvas creates and saves through the original protected action, and failed saves retain the editor', async () => {
  const page = host(nativeWorkflowEditorPage('test-native'), { empty: true }); await setImmediate();
  const { field, calls } = page;
  assert.match(field('workflow-list').textContent, /尚无保存的流程.*新建流程/);
  field('new-workflow').click(); await setImmediate();
  field('wf-title').value = 'New original flow'; field('wf-title').emit('input');
  field('wf-node-text').value = 'Read only the shared input'; field('wf-node-text').emit('input');
  field('workflow-form').emit('submit'); await setImmediate();
  const saved = calls.find(row => row.action === 'save')!;
  assert.equal(saved.body.title, 'New original flow'); assert.equal(saved.body.room_revision, 1);
  assert.equal(saved.body.revision, 0); assert.equal(typeof saved.body.requestId, 'string');
  assert.equal(field('workflow-editor').hidden, true);
  field('new-workflow').click(); await setImmediate();
  field('wf-title').value = 'Preserve this edit'; field('wf-node-text').value = 'Original input'; field('wf-node-text').emit('input');
  page.failSave(); field('workflow-form').emit('submit'); await setImmediate();
  assert.equal(field('workflow-editor').hidden, false); assert.equal(field('wf-title').value, 'Preserve this edit');
  assert.match(field('status').textContent, /Original version changed/);
});

test('native canvas keeps receipt, resume and dismiss bound to the original pending journal', async () => {
  const page = host(nativeWorkflowEditorPage('test-native')); await setImmediate();
  page.setPending(); page.field('read-receipt').click(); await setImmediate();
  assert.equal(page.field('pending').hidden, false); assert.match(page.field('pending-label').textContent, /original-request/);
  page.field('resume-save').click(); await setImmediate(); assert.equal(page.field('pending').hidden, true);
  page.setPending(); page.field('dismiss-save').click(); await setImmediate();
  assert.equal(page.field('pending').hidden, true);
  assert.deepEqual(page.calls.filter(row => ['receipt', 'resume', 'dismiss'].includes(row.action)).map(row => row.action), ['receipt', 'resume', 'dismiss']);
  assert.equal(page.calls.filter(row => row.action === 'save').length, 0);
});

test('native schedules initialize, show empty/rule states, validate timing and save the original scope through either transport', async () => {
  for (const webkit of [false, true]) {
    const page = host(nativeWorkflowSchedulesPage('test-native'), { webkit }); await setImmediate();
    const { field, calls } = page;
    assert.deepEqual(calls.map(row => row.action), ['context', 'pending', 'state']);
    assert.match(field('rules').textContent, /尚无触发规则/);
    field('create').click(); await setImmediate(); assert.equal(field('form').hidden, false);
    field('kind').value = 'weekly'; field('kind').emit('change');
    assert.equal(field('weekday-field').hidden, false); assert.equal(field('zone').required, true);
    assert.equal(field('cron').required, false);
    field('objective').value = 'Read original input'; field('cost').value = '0.1'; field('minutes').value = '5';
    field('confirm').checked = true; field('form').emit('submit'); await setImmediate();
    const saved = calls.find(row => row.action === 'save')!;
    assert.equal(saved.body.operation, 'create'); assert.equal(saved.body.room_revision, 1);
    assert.deepEqual(saved.body.scope, [{ id: member.id, revision: 1, workspace: member.workspace }]);
    assert.deepEqual(saved.body.workflow, { id: definition.id, revision: 1 });
    assert.equal(field('form').hidden, true);
    field('create').click(); await setImmediate(); field('cancel').click(); assert.equal(field('form').hidden, true);
  }
});

test('native schedules keep rule history and pending controls on their existing finite bridge actions', async () => {
  const page = host(nativeWorkflowSchedulesPage('test-native'), { rules: true }); await setImmediate();
  assert.match(page.field('rules').textContent, /Original daily review.*已安排/);
  const actions = page.field('rules').children[0]!.children.at(-1)!;
  actions.children.at(-1)!.click(); await setImmediate();
  assert.equal(page.field('history').hidden, false); assert.match(page.field('history-rows').textContent, /Original result/);
  assert.deepEqual(page.calls.find(row => row.action === 'detail')!.body, { id: rule.id });
  page.setPending(); page.field('receipt').click(); await setImmediate();
  assert.equal(page.field('fields').disabled, true);
  page.field('create').click(); await setImmediate(); assert.equal(page.field('form').hidden, true);
  page.field('resume').click(); await setImmediate(); assert.equal(page.field('fields').disabled, false);
  page.setPending(); page.field('dismiss').click(); await setImmediate(); assert.equal(page.field('pending').hidden, true);
  assert.deepEqual(page.calls.filter(row => ['receipt', 'resume', 'dismiss'].includes(row.action)).map(row => row.action), ['receipt', 'resume', 'dismiss']);
  assert.equal(page.calls.filter(row => row.action === 'save').length, 0);
});
