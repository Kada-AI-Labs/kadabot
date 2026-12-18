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

test('a browser reconnect accepts a fresh owner link only for the same local service and project', async () => {
  const { session, saved } = browser();
  const workbench = await freshWorkbench();
  const path = '/workbench?open#' + 'm'.repeat(43);
  session.setItem('kada.workbench.workspace', '/original');
  const unexpected = vi.fn<typeof globalThis.fetch>();
  globalThis.fetch = unexpected;
  await assert.rejects(workbench.connectWorkbench('https://foreign.invalid' + path), /工作台链接/);
  await assert.rejects(workbench.connectWorkbench('http://127.0.0.1:4455' + path), /工作台链接/);
  assert.equal(unexpected.mock.calls.length, 0);
  globalThis.fetch = async () => Response.json({ token:'wrong',workspace:'/different' });
  await assert.rejects(workbench.connectWorkbench(location.origin + path), /其他工作区/);
  assert.equal(session.getItem('kada.workbench'),null);
  assert.equal(saved.getItem('kada.workbench'),null);
  globalThis.fetch = async () => Response.json({ token:'right',workspace:'/original' });
  await workbench.connectWorkbench(location.origin + path);
  assert.equal(session.getItem('kada.workbench'),'right');
  assert.equal(saved.getItem('kada.workbench.workspace'),'/original');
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

test('a stale web tab can use another tab’s grant only after verifying the original workspace', async () => {
  const { session, saved } = browser();
  session.setItem('kada.workbench', 'stale');
  session.setItem('kada.workbench.workspace', '/project-a');
  saved.setItem('kada.workbench','new');
  saved.setItem('kada.workbench.workspace','/project-a');
  const calls: string[] = [];
  globalThis.fetch = async (input,init) => {
    const auth = new Headers(init?.headers).get('Authorization');
    calls.push(input + ' ' + auth);
    if(auth === 'Bearer stale') return Response.json({}, {status:401,headers:{'X-Kada-Workbench-Session':'required'}});
    return Response.json({workspace:'/project-a'});
  };
  const workbench = await freshWorkbench();
  await workbench.workbenchApi('/threads');
  assert.deepEqual(calls,['/workbench/threads Bearer stale','/workbench/session Bearer new','/workbench/threads Bearer new']);
  assert.equal(session.getItem('kada.workbench'),'new');
});

test('a stale tab cannot recover with a cached workspace label that disagrees with the server', async () => {
  const { session, saved } = browser();
  session.setItem('kada.workbench','stale');
  for(const storage of [saved,session]) storage.setItem('kada.workbench.workspace','/project-a');
  saved.setItem('kada.workbench','other');
  let attempts = 0;
  globalThis.fetch = async input => {
    if (input === '/workbench/session') return Response.json({workspace:'/project-b'});
    attempts++;
    return Response.json({}, {status:401,headers:{'X-Kada-Workbench-Session':'required'}});
  };
  const workbench = await freshWorkbench();
  await assert.rejects(workbench.workbenchApi('/threads',{message:'private'}),/工作区连接已过期/);
  assert.equal(attempts,1);
  assert.equal(session.getItem('kada.workbench'),null);
});

test('a desktop link for another origin is rejected before exchanging its ticket', async () => {
  browser({ requestLink: async () => ({ url: 'https://elsewhere.invalid/workbench?open#' + 'b'.repeat(43) }) });
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('must not send'); };
  const workbench = await freshWorkbench();
  await assert.rejects(workbench.openWorkbenchSession(), /无效的工作区地址/);
  assert.equal(calls, 0);
});

test('CLI output is accepted locally and only the same-origin ticket is exchanged', async () => {
  const { session } = browser();
  const workbench = await freshWorkbench();
  const ticket = 'x'.repeat(43);
  const calls: unknown[] = [];
  globalThis.fetch = async (path, init) => {
    calls.push([path, init?.body]);
    return Response.json({ token: 'authorized', workspace: '/a' });
  };
  await assert.rejects(workbench.connectWorkbench('{invalid'));
  await assert.rejects(workbench.connectWorkbench(JSON.stringify({ url: 'http://127.0.0.1:4444/workbench?open#' + ticket })));
  await workbench.connectWorkbench(JSON.stringify({ url: location.origin + '/workbench?open#' + ticket, other: 'ignored' }));
  assert.deepEqual(calls, [['/workbench/session', JSON.stringify({ ticket })]]);
  assert.equal(session.getItem('kada.workbench'), 'authorized');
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

test('a fresh browser tab auto-connects through same-origin local-session when available', async () => {
  const { session, saved } = browser();
  const calls: string[] = [];
  globalThis.fetch = async (input, init) => {
    calls.push(String(input));
    assert.equal(init?.method, 'POST');
    assert.equal(init?.credentials, 'omit');
    return Response.json({ token: 'local-direct-token', workspace: 'E:\\kada' });
  };
  const workbench = await freshWorkbench();
  await workbench.openWorkbenchSession();
  assert.deepEqual(calls, ['/workbench/local-session']);
  assert.equal(session.getItem('kada.workbench'), 'local-direct-token');
  assert.equal(saved.getItem('kada.workbench.workspace'), 'E:\\kada');
});
