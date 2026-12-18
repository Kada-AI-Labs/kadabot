import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { kadaWebTheme } from '../src/web-theme.js';
import { workbenchPage } from '../src/legacy-pages/workbench-page.js';
import { remotePage } from '../src/legacy-pages/remote-page.js';
import { chartPage } from '../src/legacy-pages/chart-preview-page.js';
import { nativeWorkflowEditorPage } from '../src/legacy-pages/native-workflow-editor-page.js';
import { nativeWorkflowSchedulesPage } from '../src/legacy-pages/native-workflow-schedules-page.js';
import { createServer } from 'node:http';
import { Script } from 'node:vm';
import { join } from 'node:path';
import { CloudComputers } from '../src/cloud-computers.js';
import { createCloudComputerAccess } from '../src/cloud-computers-access.js';
import { createVoiceCallAccess } from '../src/voice-call-access.js';
import { scriptedFixture } from './helpers.js';

test('every host page resolves its shared typography roles without page-specific font stacks', async () => {
  const declarations = new Set([...kadaWebTheme.matchAll(/(--(?:font|line)-[\w-]+)\s*:/g)].map(match => match[1]));
  const sizes = new Set([...kadaWebTheme.matchAll(/--font-[\w-]+\s*:\s*(\d+)px/g)].map(match => Number(match[1])));
  assert.ok(sizes.has(12) && sizes.has(22) && sizes.has(26) && sizes.has(32));
  for (const dir of ['../src/', '../src/legacy-pages/']) {
    for (const name of (await readdir(new URL(dir, import.meta.url))).filter(name => name.endsWith('.ts'))) {
      const source = await readFile(new URL(dir + name, import.meta.url), 'utf8');
      for (const match of source.matchAll(/var\((--(?:font|line)-[\w-]+)\)/g)) {
        assert.ok(declarations.has(match[1]!), name + ' references missing ' + match[1]);
      }
      assert.doesNotMatch(source, /(?<![\w-])font-size\s*:\s*[\d.]+(?:px|rem|em)/, name + ' has a local font size');
      assert.doesNotMatch(source, /(?<![\w-])font-family\s*:\s*(?!var\()[^;}\n]+monospace/, name + ' has a local font stack');
    }
  }
  for (const document of [workbenchPage,remotePage,chartPage('nonce',{}),nativeWorkflowEditorPage('nonce'),nativeWorkflowSchedulesPage('nonce')]) {
    assert.ok(document.includes('--font-body:14px'), 'Host must include the typography source before using tokens');
  }
});

test('cloud management and voice hosts resolve typography while preserving browser IDs and security headers', async t => {
  const fixture = await scriptedFixture(() => { throw Error('Page rendering must not call a model'); });
  const computers = new CloudComputers(join(fixture.directory, 'cloud-ui'), []);
  let origin = '';
  const server = createServer((request, response) => {
    const url = new URL(request.url!, origin);
    void (url.pathname.startsWith('/voice-call') ? voice : cloud).handle(request, response, url)
      .catch(error => { response.writeHead(500); response.end(String(error)); });
  });
  t.after(async () => { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); await computers.close(); await fixture.close(); });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  origin = 'http://127.0.0.1:' + address.port;
  const cloud = createCloudComputerAccess(computers, origin, async () => ({}));
  const voice = createVoiceCallAccess(fixture.runtime, origin, async () => ({}));
  const cloudIds = ['project','notice','resources','recovery-panel','recovery-form','recovery-fields','recovery-provider','recovery-kind','recovery-operation-label','recovery-operation','recovery-machine-label','recovery-machine','recovery-inventory','recovery-unproved-label','recovery-unproved','recovery-release-label','recovery-release','recovery-reason-label','recovery-reason','recovery-preview','recovery-inventory-body','recovery-preview-body','recovery-apply','recovery-records','form','fields','provider','action','ttl-label','ttl','preview','preview-body','apply','operations'];
  const voiceIds = ['voice-target','voice-target-settings','voice-member','voice-cost','voice-duration','voice-tokens','voice-scope','voice-members','voice-status','voice-start','voice-end','voice-mute','voice-interrupt','voice-lines'];
  for (const [path, ids] of [['/cloud-computers', cloudIds], ['/voice-call', voiceIds]] as const) {
    const response = await fetch(origin + path + (path === '/cloud-computers' ? '?legacy=1' : '')), html = await response.text();
    assert.equal(response.status, 200);
    assert.ok(html.includes('--font-body:14px'));
    assert.match(html, /class="kada-desktop kada-controls light-workspace workspace-settings settings-management/);
    for (const id of ids) assert.equal([...html.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1, path + ': ' + id);
    const nonce = /<script[^>]* nonce="([^"]+)"/.exec(html)?.[1];
    assert.ok(nonce);
    assert.ok(response.headers.get('content-security-policy')?.includes("script-src 'nonce-" + nonce + "'"));
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.doesNotMatch(html, /<button[^>]*>[^<]*(?:刷新|refresh|reload)/i);
    if (path === '/voice-call') {
      assert.match(html, /id="voice-lines"[^>]*><\/section>/);
      assert.match(response.headers.get('content-security-policy')!, /https:\/\/api\.openai\.com wss:\/\/generativelanguage\.googleapis\.com; media-src blob:/);
      assert.equal(response.headers.get('permissions-policy'), 'microphone=(self), camera=(), geolocation=()');
    } else {
      const source = /<script nonce="[^"]+">([\s\S]*?)<\/script>/.exec(html)?.[1];
      assert.ok(source); new Script(source);
    }
  }
  const client = await fetch(origin + '/voice-call/script.js');
  assert.equal(client.status, 200); new Script(await client.text());
});
