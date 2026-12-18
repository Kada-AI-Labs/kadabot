// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  sessionStorage.setItem('kada.workbench', 'workspace');
});

afterEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  vi.unstubAllGlobals();
});

function pendingResponse() {
  let begin!: () => void;
  const started = new Promise<void>(resolve => { begin = resolve; });
  let send!: (response: Response) => void;
  const response = new Promise<Response>(resolve => { send = resolve; });
  return { fetch: () => { begin(); return response; }, started, send };
}

it('recovers a rejected workbench ticket while entering settings through the original desktop project', async () => {
  const { api } = await import('../api');
  sessionStorage.setItem('kada.workbench.workspace', '/original');
  const requestLink = vi.fn(async () => ({url: location.origin + '/workbench?open#' + 'x'.repeat(43)}));
  vi.stubGlobal('kadaWorkbench', {requestLink});
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({error:'本机工作区连接已失效。'}, {status:401,headers:{'X-Kada-Workbench-Session':'required'}}))
    .mockResolvedValueOnce(Response.json({token:'new-workbench',workspace:'/original'}))
    .mockResolvedValueOnce(Response.json({url:'/skills-catalog#new'}))
    .mockResolvedValueOnce(Response.json({token:'fresh-skills'}))
    .mockResolvedValueOnce(Response.json({workspace:'/original',catalog:[]}));
  vi.stubGlobal('fetch', fetch);
  await expect(api('skills','state')).resolves.toMatchObject({workspace:'/original'});
  expect(requestLink).toHaveBeenCalledExactlyOnceWith('/original');
  expect(fetch.mock.calls.map(([path]) => path)).toEqual([
    '/workbench/links/skills','/workbench/session','/workbench/links/skills','/skills-catalog/session','/skills-catalog/state',
  ]);
  expect(new Headers(fetch.mock.calls[2]?.[1]?.headers).get('authorization')).toBe('Bearer new-workbench');
});

it('reopens a stale settings read only once and never repeats a write', async () => {
  const { api } = await import('../api');
  let grants = 0, reads = 0, writes = 0;
  vi.stubGlobal('fetch', vi.fn(async (path: string) => {
    if (path === '/workbench/links/skills') return Response.json({url:'/skills-catalog#new'});
    if (path === '/skills-catalog/session') return Response.json({token:'token-' + ++grants});
    if (path === '/skills-catalog/state' && ++reads === 2) return Response.json({workspace:'/original',catalog:[]});
    if (path === '/skills-catalog/toggle') writes++;
    return Response.json({error:'expired'}, {status:401});
  }));
  await expect(api('skills','state')).resolves.toMatchObject({workspace:'/original'});
  expect(grants).toBe(2);
  await expect(api('skills','toggle','POST',{name:'skill',enabled:true})).rejects.toMatchObject({status:401});
  expect(writes).toBe(1);
  expect(grants).toBe(2);
  await expect(api('skills','state')).rejects.toMatchObject({status:401});
  expect(grants).toBe(4);
});

it('restores a previously authorized settings tab after the cached project session was rejected', async () => {
  const { api } = await import('../api');
  sessionStorage.setItem('kada.workbench.workspace', '/original');
  localStorage.setItem('kada.workbench', 'reconnected');
  localStorage.setItem('kada.workbench.workspace', '/original');
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({error:'本机工作区连接已失效。'}, {status:401,headers:{'X-Kada-Workbench-Session':'required'}}))
    .mockResolvedValueOnce(Response.json({workspace:'/original'}))
    .mockResolvedValueOnce(Response.json({url:'/skills-catalog#new'}))
    .mockResolvedValueOnce(Response.json({token:'fresh-skills'}))
    .mockResolvedValueOnce(Response.json({workspace:'/original',catalog:[]}));
  vi.stubGlobal('fetch', fetch);
  await expect(api('skills','state')).resolves.toMatchObject({workspace:'/original'});
  expect(sessionStorage.getItem('kada.workbench')).toBe('reconnected');
  expect(fetch.mock.calls[1]?.[0]).toBe('/workbench/session');
  expect(new Headers(fetch.mock.calls[2]?.[1]?.headers).get('authorization')).toBe('Bearer reconnected');
});

it('opens the cloud settings directly without exchanging a computer-work grant', async () => {
  const { api, routes } = await import('../api');
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ url: '/cloud-computers#ticket' }))
    .mockResolvedValueOnce(Response.json({ token: 'cloud' }))
    .mockResolvedValueOnce(Response.json({ workspace: '/project' }));
  vi.stubGlobal('fetch', fetch);
  await expect(api('cloudComputers', 'state')).resolves.toMatchObject({ workspace: '/project' });
  expect(fetch.mock.calls.map(([path]) => path)).toEqual([
    '/workbench/links/cloudComputers', '/cloud-computers/session', '/cloud-computers/state',
  ]);
  expect(fetch.mock.calls[2]?.[1]?.headers).toMatchObject({ Authorization: 'Bearer cloud' });
  expect(sessionStorage.getItem(routes.computers.storage)).toBeNull();
});

it.each([200, 401])('keeps the reopened settings grant when an earlier exchange finishes with %i', async status => {
  const { exchangeScopedLink, routes, session } = await import('../api');
  const first = pendingResponse();
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ url: '/project-model#first' }))
    .mockImplementationOnce(first.fetch)
    .mockResolvedValueOnce(Response.json({ token: 'reopened' }))
    .mockResolvedValue(Response.json({ error: 'unexpected new link' }, { status: 401 }));
  vi.stubGlobal('fetch', fetch);
  const opening = session('model');
  await first.started;
  await exchangeScopedLink('model', '/project-model#second');
  first.send(Response.json(status === 200 ? { token: 'first' } : { error: 'expired' }, { status }));
  await expect(opening).rejects.toMatchObject({ status: status === 200 ? 409 : 401 });
  expect(sessionStorage.getItem(routes.model.storage)).toBe('reopened');
  await expect(session('model')).resolves.toBe('reopened');
  expect(fetch).toHaveBeenCalledTimes(3);
});

it('a direct link cannot overwrite a newer session opened by the normal route', async () => {
  const { api, exchangeScopedLink, routes, session } = await import('../api');
  const first = pendingResponse();
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockImplementationOnce(first.fetch)
    .mockResolvedValueOnce(Response.json({ url: '/project-model#latest' }))
    .mockResolvedValueOnce(Response.json({ token: 'new' }))
    .mockResolvedValueOnce(Response.json({ workspace: '/current' }));
  vi.stubGlobal('fetch', fetch);
  const older = exchangeScopedLink('model', '/project-model#old');
  await first.started;
  await api('model', 'state');
  first.send(Response.json({ token: 'old' }));
  await expect(older).rejects.toMatchObject({ status: 409 });
  expect(sessionStorage.getItem(routes.model.storage)).toBe('new');
  await expect(session('model')).resolves.toBe('new');
});

it('a write cannot start on a previously valid grant while the destination changes', async () => {
  const { api, exchangeScopedLink } = await import('../api');
  const pending = pendingResponse();
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ token: 'old' }))
    .mockImplementationOnce(pending.fetch)
    .mockResolvedValueOnce(Response.json({}));
  vi.stubGlobal('fetch', fetch);
  await exchangeScopedLink('model', '/project-model#old');
  const next = exchangeScopedLink('model', '/project-model#new');
  await pending.started;
  const action = api('model', 'check', 'POST', { name: 'test' });
  pending.send(Response.json({ token: 'new' }));
  await expect(action).rejects.toMatchObject({ status: 409 });
  await next;
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('does not discard a new grant when the previous state request returns 401 late', async () => {
  const { api, exchangeScopedLink, session } = await import('../api');
  const first = pendingResponse();
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ token: 'first' }))
    .mockImplementationOnce(first.fetch)
    .mockResolvedValueOnce(Response.json({ token: 'reopened' }))
    .mockResolvedValue(Response.json({ error: 'unexpected new link' }, { status: 401 }));
  vi.stubGlobal('fetch', fetch);
  await exchangeScopedLink('model', '/project-model#first');
  const state = api('model', 'state');
  await first.started;
  await exchangeScopedLink('model', '/project-model#second');
  first.send(Response.json({ error: 'expired' }, { status: 401 }));
  await expect(state).rejects.toMatchObject({ status: 401 });
  await expect(session('model')).resolves.toBe('reopened');
});

it('still removes a rejected current grant', async () => {
  const { api, exchangeScopedLink, routes } = await import('../api');
  vi.stubGlobal('fetch', vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ token: 'rejected' }))
    .mockResolvedValueOnce(Response.json({ error: 'expired' }, { status: 401 })));
  await exchangeScopedLink('model', '/project-model#first');
  await expect(api('model', 'state')).rejects.toMatchObject({ status: 401 });
  expect(sessionStorage.getItem(routes.model.storage)).toBeNull();
});

it('keeps the most recently opened direct link when two exchanges finish in reverse order', async () => {
  const { exchangeScopedLink, session } = await import('../api');
  const first = pendingResponse();
  vi.stubGlobal('fetch', vi.fn<typeof fetch>()
    .mockImplementationOnce(first.fetch)
    .mockResolvedValueOnce(Response.json({ token: 'second' })));
  const older = exchangeScopedLink('model', '/project-model#first');
  await exchangeScopedLink('model', '/project-model#second');
  first.send(Response.json({ token: 'first' }));
  await expect(session('model')).resolves.toBe('second');
  await expect(older).rejects.toMatchObject({ status: 409 });
});

it('does not start an action with a grant superseded while the action waited for a session', async () => {
  const { api, exchangeScopedLink, session } = await import('../api');
  const first = pendingResponse();
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ url: '/project-model#first' }))
    .mockImplementationOnce(first.fetch)
    .mockResolvedValueOnce(Response.json({ token: 'second' }))
    .mockResolvedValueOnce(Response.json({ catalog: [] }));
  vi.stubGlobal('fetch', fetch);
  const opening = session('model');
  await first.started;
  const update = api('model', 'check', 'POST', { name: 'sample', enabled: false });
  await exchangeScopedLink('model', '/project-model#second');
  first.send(Response.json({ token: 'first' }));
  await expect(opening).rejects.toMatchObject({ status: 409 });
  await expect(update).rejects.toMatchObject({ status: 409 });
  expect(fetch).not.toHaveBeenCalledWith('/project-model/check', expect.anything());
});

it.each(['before', 'after'])('rejects an obsolete project response %s the reopened project loads', async order => {
  const { api, exchangeScopedLink, routes } = await import('../api');
  const first = pendingResponse();
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ token: 'first' }))
    .mockImplementationOnce(first.fetch)
    .mockResolvedValueOnce(Response.json({ token: 'second' }))
    .mockResolvedValueOnce(Response.json({ workspace: '/current' }));
  vi.stubGlobal('fetch', fetch);
  await exchangeScopedLink('model', '/project-model#first');
  const older = api('model', 'state');
  await first.started;
  await exchangeScopedLink('model', '/project-model#second');
  if (order === 'after') await expect(api('model', 'state')).resolves.toMatchObject({ workspace: '/current' });
  first.send(Response.json({ workspace: '/old' }));
  await expect(older).rejects.toMatchObject({ status: 409 });
  if (order === 'before') await expect(api('model', 'state')).resolves.toMatchObject({ workspace: '/current' });
  expect(sessionStorage.getItem(routes.model.storage)).toBe('second');
});

it('rejects obsolete account-level budget data even without a project field', async () => {
  const { api, exchangeScopedLink } = await import('../api');
  const first = pendingResponse();
  vi.stubGlobal('fetch', vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ token: 'first' }))
    .mockImplementationOnce(first.fetch)
    .mockResolvedValueOnce(Response.json({ token: 'second' })));
  await exchangeScopedLink('dailyBudget', '/daily-budget#first');
  const older = api('dailyBudget', 'state');
  await first.started;
  await exchangeScopedLink('dailyBudget', '/daily-budget#second');
  first.send(Response.json({ limitUsd: 5 }));
  await expect(older).rejects.toMatchObject({ status: 409 });
});

it('still revokes a current grant for a different project', async () => {
  const { api, exchangeScopedLink, routes } = await import('../api');
  vi.stubGlobal('fetch', vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ token: 'model' }))
    .mockResolvedValueOnce(Response.json({ workspace: '/current' }))
    .mockResolvedValueOnce(Response.json({ token: 'memory' }))
    .mockResolvedValueOnce(Response.json({ workspace: '/other' })));
  await exchangeScopedLink('model', '/project-model#first');
  await api('model', 'state');
  await exchangeScopedLink('memory', '/memory-management#second');
  await expect(api('memory', 'state')).rejects.toMatchObject({ status: 409 });
  expect(sessionStorage.getItem(routes.memory.storage)).toBeNull();
  expect(sessionStorage.getItem(routes.model.storage)).toBe('model');
});
