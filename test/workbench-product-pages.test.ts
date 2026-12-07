import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { productLibraryModelScript, productPagesScript } from '../src/workbench-product-pages.js';
import { workbenchPage } from '../src/workbench-page.js';
import { followupsViewScript, followupsViewStyle } from '../src/workbench-followups-view.js';
import { workboardPage } from '../src/workboard-page.js';
import { productShellMarkup, productMobileMarkup, workboardProductRailMarkup, settingsProductRailMarkup } from '../src/workbench-product-shell.js';

test('all product rails share six destinations and two utilities, and mobile keeps every destination reachable', () => {
  for (const markup of [productShellMarkup, workboardProductRailMarkup, settingsProductRailMarkup()]) {
    const labels = (group: string) => [...new RegExp('<div class="' + group + '">([\\s\\S]*?)</div>').exec(markup)![1]!
      .matchAll(/class="product-nav-button"[^>]*aria-label="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(labels('product-rail-main'), ['聊天', '动态', '点子', '任务', '跟进', '资源库']);
    assert.deepEqual(labels('product-rail-bottom'), ['工作面板', '设置']);
  }
  const destinations = (markup: string) => [...markup.matchAll(/data-mobile-view="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations(productMobileMarkup), ['new', 'inbox', 'tasks', 'library', 'settings']);
  assert.deepEqual(destinations(productShellMarkup), ['dashboard', 'followups', 'ideas']);
});

test('navigation binds without removed rail buttons and mobile settings updates its current page', () => {
  const node = () => ({ hidden: false, textContent: '', dataset: {} as Record<string, string>,
    attributes: new Map<string, string>(), listeners: new Map<string, () => void>(),
    setAttribute(name: string, value: string) { this.attributes.set(name, value); },
    removeAttribute(name: string) { this.attributes.delete(name); },
    addEventListener(name: string, listener: () => void) { this.listeners.set(name, listener); },
    hidePopover() {},
  });
  const nodes = new Map<string, ReturnType<typeof node>>();
  const byId = (id: string) => {
    if (id === 'product-new' || id === 'product-search') return undefined;
    if (!nodes.has(id)) nodes.set(id, node());
    return nodes.get(id)!;
  };
  const mobile = ['new','inbox','tasks','library','settings','dashboard','followups','ideas'].map(destination => {
    const control = node(); control.dataset.mobileView = destination; return control;
  });
  const app = { dataset: {} as Record<string, string> }, selections: unknown[] = [], routes: string[] = [];
  const declarations = ['renderMobileNavigation', 'changeView', 'openProductSettings'].map(name =>
    new RegExp('    function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n    \\}').exec(workbenchPage)![0]).join('\n');
  const bindings = workbenchPage.slice(workbenchPage.indexOf("    byId('new').addEventListener"),
    workbenchPage.indexOf("    byId('inbox').addEventListener"));
  const api = runInNewContext("let view='chat', directory=null;\n" + declarations + bindings + '\n({changeView})', {
    app, byId, selected: null, narrow: { matches: false }, navigator: { platform: 'MacIntel' },
    document: { querySelectorAll: () => mobile }, select: (id: unknown) => selections.push(id),
    stopVoiceInput() {}, closeFeedMenu() {}, feedSettingsDialog: { open: false }, renderTitle() {}, renderSidebar() {},
    closePreview() {}, closeReport() {}, followupDialog: { open: false }, rememberView() {}, updateAddress() {},
    returnToProductChat() {}, openLink: (route: string) => routes.push(route),
    openInbox: () => routes.push('inbox'), openOverview: () => routes.push('dashboard'),
    openFollowups: () => routes.push('followups'), openProductPage: (page: string) => routes.push(page),
    filterProductSettings() {},
  });
  mobile.find(control => control.dataset.mobileView === 'settings')!.listeners.get('click')!();
  assert.equal(app.dataset.view, 'settings');
  assert.deepEqual(mobile.filter(control => control.attributes.has('aria-current')).map(control => control.dataset.mobileView), ['settings']);
  api.changeView('chat');
  assert.deepEqual(mobile.filter(control => control.attributes.has('aria-current')).map(control => control.dataset.mobileView), ['new']);
  for (const destination of ['dashboard','followups','ideas','tasks','inbox','library']) {
    mobile.find(control => control.dataset.mobileView === destination)!.listeners.get('click')!();
  }
  assert.deepEqual(routes, ['dashboard','followups','ideas','workboard','inbox','library']);
  byId('new')!.listeners.get('click')!();
  byId('toolbar-new')!.listeners.get('click')!();
  assert.deepEqual(selections, [null, null]);
});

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

test('the contextual inspector keeps preview IDs and exposes three labelled tabs with one selected panel', () => {
  const inspector = /<dialog[^>]*id="quicklook"[\s\S]*?<\/dialog>/.exec(workbenchPage)?.[0];
  assert(inspector);
  assert.match(inspector, /role="tablist" aria-label="上下文检查器"/);
  for (const [tab, label] of [['preview', '快览'], ['sources', '依据'], ['followup', '跟进']]) {
    assert.match(inspector, new RegExp('role="tab"[^>]*data-inspector-tab="' + tab + '"[^>]*>' + label + '<'));
    assert.match(inspector, new RegExp('id="inspector-' + tab + '" role="tabpanel" aria-labelledby="inspector-tab-' + tab + '"'));
  }
  assert.equal([...inspector.matchAll(/aria-selected="true"/g)].length, 1);
  for (const id of ['quicklook-title', 'preview-name', 'preview-content', 'open-file', 'close-quicklook']) {
    assert.equal([...inspector.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1);
  }
  assert.match(workbenchPage, /id="inspector-toggle"[^>]*aria-controls="quicklook"[^>]*aria-expanded="false"/);
  assert.match(inspector, /核验范围：只显示本会话已记录的实际文件与交付状态，不自动推断未提供的依据/);
  assert.match(workbenchPage, /选择不会创建定时，也不会批准执行/);
  assert.match(workbenchPage, /'ArrowLeft', 'ArrowRight', 'Home', 'End'/);
  assert.match(workbenchPage, /'⌘\.' : 'Ctrl\+\.'/);
});

test('changing an inspector tab updates focus and panel visibility without submitting an action', () => {
  const names = ['preview', 'sources', 'followup'], focused: string[] = [];
  const tabs = names.map(name => ({ dataset: { inspectorTab: name }, tabIndex: -1,
    attributes: new Map<string, string>(),
    setAttribute(key: string, value: string) { this.attributes.set(key, value); },
    getAttribute() { return 'inspector-' + name; }, focus() { focused.push(name); },
  }));
  const panels = new Map(names.map(name => ['inspector-' + name, { hidden: false }]));
  const declaration = /    function selectInspectorTab\([^)]*\) \{[\s\S]*?\n    \}/.exec(workbenchPage)?.[0];
  assert(declaration);
  const api = runInNewContext('let inspectorTab="preview";\n' + declaration + '\n({selectInspectorTab})', {
    quicklook: { querySelectorAll: () => tabs }, byId: (id: string) => panels.get(id),
  });
  api.selectInspectorTab('sources', true);
  assert.deepEqual(tabs.map(tab => tab.attributes.get('aria-selected')), ['false', 'true', 'false']);
  assert.deepEqual(tabs.map(tab => tab.tabIndex), [-1, 0, -1]);
  assert.deepEqual([...panels.values()].map(panel => panel.hidden), [true, false, true]);
  assert.deepEqual(focused, ['sources']);
});

test('inspector sources retain historical delivery identity and do not promote missing or changed files', () => {
  const declaration = /    function inspectorFiles\([^)]*\) \{[\s\S]*?\n    \}/.exec(workbenchPage)?.[0];
  assert(declaration);
  const api = runInNewContext(declaration + '\n({inspectorFiles})');
  const task = { files: [
    { index: 1, name: '当前资料.txt', state: 'verified', sha256: 'current' },
    { index: 1, name: '历史资料.txt', state: 'verified', sha256: 'previous', deliveryId: 'previous-delivery' },
    { index: 2, name: '变化资料.txt', state: 'changed' },
    { index: 3, name: '候选资料.txt', state: 'unverified' },
  ] };
  const report = { report: { sections: [{ sources: [{ artifact: 1, name: '资料', note: '原报告引用' }, { artifact: 99, name: '未交付依据' }] }] },
    sources: [{ index: 1, state: 'verified', sha256: 'previous', deliveryId: 'previous-delivery' }, { index: 99, state: 'unavailable' }] };
  const rows = api.inspectorFiles(task, report, 'previous-delivery');
  assert.equal(rows.length, 5);
  assert.equal(rows[0].file.sha256, 'current'); assert.equal(rows[0].note, '本会话记录的文件');
  assert.equal(rows[1].file.sha256, 'previous'); assert.equal(rows[1].note, '原报告引用');
  assert.equal(rows[2].file.state, 'changed'); assert.equal(rows[3].file.state, 'unverified');
  assert.equal(rows[4].file.state, 'unavailable'); assert.equal(rows[4].file.deliveryId, 'previous-delivery');
  assert.equal(rows[4].name, '未交付依据');
  assert.equal(api.inspectorFiles({ files: [] }).length, 0);
});

test('follow-ups keep an explicit next-run callout, paused history and a return-to-thread action', () => {
  assert.match(followupsViewScript, /rule\.status === 'scheduled' && rule\.nextRunAt/);
  assert.match(followupsViewScript, /'followups-highlight followups-next-run'/);
  assert.match(followupsViewScript, /element\('small', '下次运行'\)/);
  assert.match(followupsViewScript, /element\('time', routineDate\(rule\.nextRunAt, rule\.schedule\.timeZone\), 'followups-next-time'\)/);
  assert.match(followupsViewScript, /'下次', 'followups-next-label'/);
  assert.match(followupsViewStyle, /@media \(min-width: 760px\)/);
  assert.match(followupsViewStyle, /\.followups-next \{ grid-column: 3; justify-content: end; justify-self: end;/);
  assert.match(followupsViewStyle, /\.followups-highlight \{[^}]*border-radius: 10px;[^}]*var\(--mint-bg[^}]*var\(--mint-ink/);
  assert.match(followupsViewScript, /'followups-paused'/);
  assert.match(followupsViewScript, /run\.taskStatus === 'completed'[\s\S]*?select\(run\.taskId\)/);
  assert.match(followupsViewScript, /select\(rule\.sourceId\), 'followups-thread-link'/);
  assert.match(followupsViewScript, /expectedRevision: rule\.revision/);
});

test('the workboard shares Sequoia toolbar metrics and keeps work items and calendar reachable', () => {
  assert.match(workboardPage, /id="items-view"[^>]*>工作项<\/button>/);
  assert.match(workboardPage, /id="deadlines"[^>]*>日历<\/button>/);
  for (const token of ['--rail-width', '--toolbar-height', '--desktop-controls-inset']) assert(workboardPage.includes('var(' + token));
  assert.match(workboardPage, /class="workspace-toolbar board-toolbar"/);
  assert.match(workboardPage, /:is\(\.kada-titlebar,\s*\.workspace-toolbar,\s*\.toolbar,\s*\.preview-bar,\s*\.cloud-toolbar\)\s*\{\s*-webkit-app-region:\s*drag;/);
  assert.match(workboardPage, /:is\(button,\s*a,\s*input,\s*select,\s*textarea,\s*summary,\s*label,\s*\[role="tab"\][^)]*\)\s*\{\s*-webkit-app-region:\s*no-drag;/);
});
