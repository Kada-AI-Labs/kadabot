import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { workbenchPreviewScript } from '../src/workbench-preview.js';

function fixture() {
  const content = { children: [] as any[], attributes: new Map<string,string>(),
    replaceChildren(...children: any[]) { this.children = children; },
    append(...children: any[]) { this.children.push(...children); },
    setAttribute(name: string, value: string) { this.attributes.set(name, value); },
    removeAttribute(name: string) { this.attributes.delete(name); } };
  const nodes = new Map<string, any>([['preview-content', content], ['preview-history', { replaceChildren() {} }]]);
  const byId = (id: string) => { if (!nodes.has(id)) nodes.set(id, { setAttribute() {}, classList: { add() {} } }); return nodes.get(id); };
  const calls: unknown[] = [];
  const fileStates: { taskId: string; fileIndex: number; state: string }[] = [];
  let request = async () => { throw new Error('Temporary local failure'); };
  const quicklook = { open: false, show() { this.open = true; }, showModal() { this.open = true; } };
  const api = runInNewContext('let preview;\n' + workbenchPreviewScript + '\n({showPreview})', {
    byId, quicklook, wide: { matches: true }, closePreview() { quicklook.open = false; },
    openInspector() { quicklook.show(); },
    rememberInspectorFile(record: { id: string; file: { index: number } }, state: string) { fileStates.push({ taskId: record.id, fileIndex: record.file.index, state }); },
    element: (tag: string, text: string) => ({ tag, textContent: text, children: [] as unknown[], setAttribute() {}, append(...children: unknown[]) { this.children.push(...children); } }),
    button: (text: string, click: () => Promise<void>) => ({ textContent: text, click }),
    api: async (path: string, body: unknown) => { calls.push([path, body]); return request(); },
    taskPath: (id: string) => '/threads/' + id,
    icon: () => ({}), deliveryTime: () => ({}),
  });
  return { api, content, quicklook, nodes, calls, fileStates, respond: (next: typeof request) => { request = next; } };
}

test('preview retry keeps the same verified file identity and restores content without reopening the panel', async () => {
  const f = fixture(), file = { index: 2, sha256: 'verified-digest', deliveryId: 'original-delivery', name: '原文件.txt' };
  await f.api.showPreview('task-1', file);
  assert.equal(f.quicklook.open, true);
  const retry = f.content.children.find(row => row.textContent === '重新打开文件');
  assert(retry);
  assert.match(f.content.children[0].textContent, /原交付文件和任务记录保留/);
  assert.deepEqual(f.fileStates, []);
  f.respond(async () => ({ kind: 'text', text: '原交付内容' }) as never);
  await retry.click();
  assert.equal(f.content.children[0].textContent, '原交付内容');
  assert.deepEqual(f.calls[0], f.calls[1]);
  assert.equal(f.content.attributes.has('aria-busy'), false);
  assert.deepEqual(f.fileStates, [{ taskId: 'task-1', fileIndex: 2, state: 'read' }]);
});

test('a changed-file response is recorded as changed without claiming that its content was read', async () => {
  const f = fixture();
  f.respond(async () => { throw Object.assign(new Error('Changed after verification'), { status: 409 }); });
  await f.api.showPreview('task-1', { index: 2, sha256: 'original-digest', name: '资料.txt' });
  assert.deepEqual(f.fileStates, [{ taskId: 'task-1', fileIndex: 2, state: 'changed' }]);
  assert.equal(f.nodes.get('open-file').disabled, true);
  assert.match(f.content.children[0].textContent, /文件已在验收后变化/);
});

test('a previous preview response cannot replace a later selected delivery', async () => {
  const f = fixture();
  let settle!: (value: unknown) => void;
  f.respond(() => new Promise(resolve => { settle = resolve; }) as never);
  const old = f.api.showPreview('task-old', { index: 1, sha256: 'old', name: '旧文件' });
  f.respond(async () => ({ kind: 'text', text: '新文件内容' }) as never);
  await f.api.showPreview('task-new', { index: 2, sha256: 'new', name: '新文件' });
  settle({ kind: 'text', text: '过期返回' }); await old;
  assert.equal(f.content.children[0].textContent, '新文件内容');
});
