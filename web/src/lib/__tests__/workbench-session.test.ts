// Deferred source only. Do not run until the user starts testing.
import assert from 'node:assert/strict';
import { afterEach, it as test, vi } from 'vitest';

const restores: (() => void)[] = [];
afterEach(() => { for (const restore of restores.splice(0).reverse()) restore(); });

class BrowserStorage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

function browser(bridge?: { requestLink: (workspace?: string) => Promise<{ url: string }> }) {
  const session = new BrowserStorage(), saved = new BrowserStorage();
  const globals = { location: { pathname: '/workbench', search: '?view=followups', hash: '', origin: 'http://127.0.0.1:4317' }, history: { replaceState() {} }, window: { kadaWorkbench: bridge }, sessionStorage: session, localStorage: saved };
  for (const [key, value] of Object.entries(globals)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    restores.push(() => { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else Reflect.deleteProperty(globalThis, key); });
  }
  const originalFetch = globalThis.fetch;
  restores.push(() => { globalThis.fetch = originalFetch; });
  return { session, saved };
}

async function freshWorkbench() {
  vi.resetModules();
  return import('../workbench');
}

test('a new workbench tab restores its prior origin-scoped project grant', async () => {
  const { saved } = browser();
  saved.setItem('kada.workbench', 'authorized-project-a');
  saved.setItem('kada.workbench.workspace', 'C:\\projects\\a');
  globalThis.fetch = async (_input, init) => {
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer authorized-project-a');
    return Response.json({ workspace: 'C:\\projects\\a' });
  };
  const workbench = await freshWorkbench();
  assert.deepEqual(await workbench.workbenchApi('/threads'), { workspace: 'C:\\projects\\a' });
});

test('native recovery keeps the original project and replays the exact rejected request once', async () => {
  const command = { requestId: 'original-request', message: 'original message' };
  let nativeCalls = 0, effects = 0;
  const bodies: (string | null | undefined)[] = [];
  const { session } = browser({ requestLink: async workspace => {
    nativeCalls++; assert.equal(workspace, 'C:\\projects\\a');
    command.message = 'later edit';
    return { url: 'http://127.0.0.1:4317/workbench?open#' + 'a'.repeat(43) };
  } });
  session.setItem('kada.workbench', 'expired');
  session.setItem('kada.workbench.workspace', 'C:\\projects\\a');
  globalThis.fetch = async (input, init) => {
    assert.equal(init?.credentials, 'omit');
    if (input === '/workbench/session') return Response.json({ token: 'renewed-project-a' });
    bodies.push(typeof init?.body === 'string' ? init.body : undefined);
    if (new Headers(init?.headers).get('Authorization') === 'Bearer expired') return Response.json({ error: 'expired' }, { status: 401, headers: { 'X-Kada-Workbench-Session': 'required' } });
    effects++;
    return Response.json({ accepted: true });
  };
  const workbench = await freshWorkbench();
  assert.deepEqual(await workbench.workbenchApi('/threads/original/messages', command), { accepted: true });
  assert.equal(nativeCalls, 1); assert.equal(effects, 1);
  assert.deepEqual(bodies, [JSON.stringify({ requestId: 'original-request', message: 'original message' }), JSON.stringify({ requestId: 'original-request', message: 'original message' })]);
});

test('a permission rejection never invokes desktop reauthorization', async () => {
  let nativeCalls = 0;
  const { session } = browser({ requestLink: async () => { nativeCalls++; throw new Error('must not run'); } });
  session.setItem('kada.workbench', 'authorized');
  globalThis.fetch = async () => Response.json({ error: 'not allowed' }, { status: 403 });
  const workbench = await freshWorkbench();
  await assert.rejects(workbench.workbenchApi('/threads'), (error: unknown) => error instanceof Error && 'status' in error && error.status === 403);
  assert.equal(nativeCalls, 0);
});

test('a stale tab never switches to another project cached by a different tab', async () => {
  const { session, saved } = browser();
  session.setItem('kada.workbench', 'expired-project-a');
  saved.setItem('kada.workbench', 'authorized-project-b');
  let calls = 0;
  globalThis.fetch = async (_input, init) => {
    calls++; assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer expired-project-a');
    return Response.json({ error: 'expired' }, { status: 401, headers: { 'X-Kada-Workbench-Session': 'required' } });
  };
  const workbench = await freshWorkbench();
  await assert.rejects(workbench.workbenchApi('/threads'));
  assert.equal(calls, 1);
  assert.equal(saved.getItem('kada.workbench'), 'authorized-project-b');
});

test('a desktop link for another origin is rejected before exchanging its ticket', async () => {
  browser({ requestLink: async () => ({ url: 'https://elsewhere.invalid/workbench?open#' + 'b'.repeat(43) }) });
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('must not send'); };
  const workbench = await freshWorkbench();
  await assert.rejects(workbench.openWorkbenchSession(), /无效的工作区地址/);
  assert.equal(calls, 0);
});

test('an upstream 401 never repeats an operation or discards a valid workspace grant', async () => {
  let nativeCalls = 0, calls = 0;
  const { session } = browser({ requestLink: async () => { nativeCalls++; throw new Error('must not run'); } });
  session.setItem('kada.workbench', 'authorized');
  globalThis.fetch = async () => { calls++; return Response.json({ error: 'provider credential rejected' }, { status: 401 }); };
  const workbench = await freshWorkbench();
  await assert.rejects(workbench.workbenchApi('/voice-transcribe', {}));
  assert.equal(calls, 1); assert.equal(nativeCalls, 0);
  assert.equal(session.getItem('kada.workbench'), 'authorized');
});
