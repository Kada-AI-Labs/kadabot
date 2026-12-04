import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { productLibraryModelScript, productPagesScript } from '../src/workbench-product-pages.js';
import { workbenchPage } from '../src/workbench-page.js';

test('library filtering retains task and file identities and exposes changed files as changed', () => {
  const { productLibraryFiles } = runInNewContext(productLibraryModelScript + '\n({productLibraryFiles})');
  const data = { delivered: [
    { id: 'first', title: '采购报价', completedAt: 10, files: [{ index: 0, name: '结果.html', state: 'verified', sha256: 'first-digest' }] },
    { id: 'second', title: '旅行计划', completedAt: 20, files: [
      { index: 2, name: '结果.html', state: 'changed' }, { index: 3, name: '照片.png', state: 'verified', sha256: 'image-digest' },
    ] },
  ] };
  const files = productLibraryFiles(data, '旅行', 'pages');
  assert.equal(files.length, 1);
  assert.equal(files[0].taskId, 'second'); assert.equal(files[0].index, 2);
  assert.equal(files[0].state, 'changed'); assert.equal(files[0].sha256, undefined);
  assert.equal(productLibraryFiles(data, '', 'images')[0].sha256, 'image-digest');
  assert.equal(productLibraryFiles(data, '采购', 'pages')[0].sha256, 'first-digest');
  assert.equal(productLibraryFiles(data, '无匹配').length, 0);
});

test('leaving the library while a read is pending does not replace the ideas page', async () => {
  const nodes = new Map<string, any>();
  const byId = (id: string) => {
    if (!nodes.has(id)) nodes.set(id, { textContent: '', hidden: false, children: [], setAttribute() {}, removeAttribute() {}, addEventListener() {}, append(...children: unknown[]) { this.children.push(...children); }, replaceChildren(...children: unknown[]) { this.children = children; } });
    return nodes.get(id);
  };
  let settle!: (value: unknown) => void;
  const context = { byId, closePreview() {}, closeReport() {}, followupDialog: { open: false }, rememberView() {},
    changeView: (name: string) => { api.setView(name); }, updateAddress() {}, workspaceLoading: () => () => {},
    element: (_tag: string, text = '', _class = '') => ({ textContent: text, children: [] as unknown[], append(...children: unknown[]) { this.children.push(...children); } }),
    button: () => ({ append() {} }), icon: () => ({}), api: () => new Promise(resolve => { settle = resolve; }),
  };
  const api = runInNewContext('let view;\n' + productPagesScript + '\n({openProductPage,setView:name=>view=name})', context);
  const pending = api.openProductPage('library');
  await api.openProductPage('ideas');
  const ideas = byId('product-content').children;
  assert.equal(byId('product-title').textContent, '点子');
  settle({ delivered: [] }); await pending;
  assert.equal(byId('product-content').children, ideas);
  assert.equal(byId('product-title').textContent, '点子');
});

test('the delivered workbench controller is syntactically valid JavaScript', () => {
  const source = /<script nonce="[^"]+">([\s\S]*?)<\/script>/.exec(workbenchPage)![1]!;
  assert.doesNotThrow(() => new Function(source));
});
