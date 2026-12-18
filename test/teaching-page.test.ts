import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { teachingPage } from '../src/legacy-pages/teaching-page.js';

test('teaching restores the active frame on entry and observes after successful, unknown and failed input', async () => {
  const markup = teachingPage('test-teaching');
  const source = /<script nonce="test-teaching">([\s\S]*?)<\/script>/.exec(markup)![1]!;
  class Element {
    value = ''; textContent = ''; hidden = false; disabled = false; width = 0; height = 0;
    checked = false; dataset: Record<string, string> = {}; children: Element[] = [];
    onclick: (() => void) | undefined;
    get options() { return this.children; }
    append(...children: Element[]) { this.children.push(...children); if (!this.value) this.value = children[0]?.value || ''; }
    replaceChildren(...children: Element[]) { this.children = children; this.value = ''; }
    querySelectorAll() { return []; }
    querySelector() { return undefined; }
    toggleAttribute() {}
    getContext() { return { drawImage() { draws++; } }; }
  }
  const nodes = new Map([...markup.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1]!, new Element()]));
  const field = (id: string) => nodes.get(id)!;
  const requests: { url: string; body?: { frameId: string } }[] = [];
  type Outcome = 'ok' | 'unknown' | 'failed';
  let mode: Outcome = 'ok', frames = 0, draws = 0;
  const recording = { id: 'recording', name: 'Original desktop', status: 'recording' };
  runInNewContext(source.slice(source.indexOf('      const el =')), {
    document: { getElementById: (id: string) => nodes.get(id), createElement: () => new Element(), querySelectorAll: () => [] },
    location: { hash: '', pathname: '/teaching' }, history: { replaceState() {} },
    sessionStorage: { getItem: () => 'original-session' }, addEventListener() {},
    settingsEmptyState: () => new Element(), crypto: { randomUUID: () => 'original-input' },
    atob, Blob, Uint8Array, createImageBitmap: async () => ({ width: 64, height: 32, close() {} }),
    async fetch(url: string, init: { body?: string }) {
      requests.push({ url, ...(init.body ? { body: JSON.parse(init.body) } : {}) });
      if (url === '/teaching/state') return Response.json({ profiles: [], items: [recording] });
      if (url.endsWith('/frame')) return Response.json({ id: 'frame-' + ++frames, data: 'AA==', mimeType: 'image/png' });
      assert.equal(url, '/teaching/recording/input');
      if (mode === 'failed') throw new Error('Input response lost');
      return Response.json({ unknown: mode === 'unknown' });
    },
  });
  const settle = () => new Promise<void>(resolve => setImmediate(resolve));
  await settle();
  assert.equal(frames, 1, 'An existing recording loads its frame on entry');
  assert.equal(field('screen').hidden, false);
  assert.equal(field('screen').width, 64);
  assert.equal(nodes.has('frame'), false, 'There is no manual frame control');
  const outcomes: Outcome[] = ['ok', 'unknown', 'failed'];
  for (const [index, outcome] of outcomes.entries()) {
    mode = outcome;
    field('text').value = 'Original input ' + index;
    field('type').onclick!();
    await settle();
    assert.equal(frames, index + 2, 'Every input outcome automatically observes the desktop');
    assert.equal(requests.at(-2)?.body?.frameId, 'frame-' + (index + 1), 'The next input uses the last automatic frame');
    if (outcome === 'unknown') assert.match(field('status').textContent, /结果未知.*不要重复输入/);
    if (outcome === 'failed') assert.match(field('status').textContent, /Input response lost/);
  }
  assert.equal(draws, 4);
  assert.equal(requests.filter(row => row.url.endsWith('/input')).length, 3, 'Observation never replays input');
});
