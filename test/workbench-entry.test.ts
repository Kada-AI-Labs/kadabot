import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { fauxAssistantMessage, getCurrentTools } from '@earendil-works/pi-ai';
import { getCurrentSystemPrompt } from '@earendil-works/pi-ai/utils/transcript';
import { createClient } from '../src/client.js';
import { serve } from '../src/server.js';
import { scriptedFixture, until } from './helpers.js';
import { createWorkbenchSessions } from '../src/workbench-sessions.js';
import { sessionLifetime } from '../src/local-browser-sessions.js';

async function openWorkbench(t: TestContext, respond: Parameters<typeof scriptedFixture>[0]) {
  const f = await scriptedFixture(respond);
  await f.runtime.close();
  const slot = createServer();
  await new Promise<void>(done => slot.listen(0, '127.0.0.1', done));
  const port = (slot.address() as { port: number }).port;
  await new Promise<void>(done => slot.close(() => done()));
  const config = { ...f.settings, port }, origin = 'http://127.0.0.1:' + port;
  let server = await serve(config, { models: f.models });
  t.after(async () => { await server.close(); await f.close(); });
  const link = await createClient(config).request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: f.workspace });
  const session = await fetch(origin + '/workbench/session', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ticket: new URL(link.url).hash.slice(1) }) });
  const { token } = await session.json();
  const restart = async () => {
    await server.close();
    server = await serve(config, { models: f.models });
    return server.runtime;
  };
  return { f, server, origin, token, restart };
}

test('an authorized workbench survives a daemon restart while settings need their own fresh grant', async t => {
  const { f, origin, token, restart } = await openWorkbench(t, () => assert.fail('No model needed'));
  const grant = async () => {
    const link = await fetch(origin + '/workbench/links/skills', {method:'POST', headers:{origin,authorization:'Bearer ' + token}});
    assert.equal(link.status, 200);
    const { url } = await link.json();
    const exchange = await fetch(origin + '/skills-catalog/session', {
      method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({ticket:new URL(url).hash.slice(1)}),
    });
    assert.equal(exchange.status, 200);
    return (await exchange.json()).token;
  };
  const state = (key: string) => fetch(origin + '/skills-catalog/state', {headers:{authorization:'Bearer ' + key}});
  const old = await grant();
  await restart();
  assert.equal((await state(old)).status,401);
  const response = await fetch(origin + '/workbench/session',{headers:{authorization:'Bearer ' + token}});
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(), {workspace:f.workspace});
  assert.equal((await state(await grant())).status,200);
  assert.equal((await state(token)).status,401);
});

test('workbench restart recovery does not extend expiry or cross origins or daemon credentials', t => {
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const origin = 'http://127.0.0.1:4317', key = 'c'.repeat(64);
  const first = createWorkbenchSessions(origin, key);
  const ticket = first.ticket('workspace-a');
  const grant = first.exchange(ticket)!;
  assert.equal(first.exchange(ticket),undefined);
  assert.equal(first.scope(ticket),undefined);
  const second = createWorkbenchSessions(origin, key);
  assert.equal(second.exchange(first.ticket('workspace-b')),undefined);
  assert.equal(second.scope(grant),'workspace-a');
  assert.equal(second.scope((grant[0] === 'B' ? 'A' : 'B') + grant.slice(1)),undefined);
  assert.equal(createWorkbenchSessions(origin, 'd'.repeat(64)).scope(grant),undefined);
  assert.equal(createWorkbenchSessions('http://127.0.0.1:5417', key).scope(grant),undefined);
  now += sessionLifetime;
  assert.equal(second.scope(grant),undefined);
});

test('the skills page previews a scoped folder, rejects changes, and imports once with per-project switches', async t => {
  const { f, server, origin, token } = await openWorkbench(t, () => assert.fail('no model call'));
  const post = (path: string, body: object, bearer?: string) => fetch(origin + path, {
    method: 'POST', headers: { origin, 'content-type': 'application/json', ...(bearer ? {authorization: 'Bearer ' + bearer} : {}) },
    body: JSON.stringify(body),
  });
  const { url } = await (await post('/workbench/links/skills', {}, token)).json();
  const ticket = new URL(url).hash.slice(1);
  const session = await (await post('/skills-catalog/session', {ticket})).json();
  assert.equal((await post('/skills-catalog/session', {ticket})).status, 401);
  const change = (action: string, body: object) => post('/skills-catalog/' + action, body, session.token);
  assert.equal((await post('/skills-catalog/preview', {path: 'draft'}, token)).status, 401);
  assert.equal((await change('preview', {path: '../outside'})).status, 400);
  assert.equal((await change('preview', {path: 'draft', workspace: f.directory})).status, 400);
  const path = 'draft', name = 'weekly-report';
  const dir = join(f.workspace, path);
  await mkdir(dir);
  const update = (body: string) => writeFile(join(dir, 'SKILL.md'), '---\nname: weekly-report\ndescription: Summarize reports.\n---\n' + body);
  await update('First');
  const preview = await (await change('preview', {path})).json();
  assert.equal(preview.name, name);
  assert.equal(await server.runtime.managedSkillHead(name), undefined);
  await update('Second');
  assert.equal((await change('import', {path, version: preview.version})).status, 409);
  assert.equal(await server.runtime.managedSkillHead(name), undefined);
  const { version } = await (await change('preview', {path})).json();
  for (const attempt of [1,2]) {
    const imported = await (await change('import', {path, version})).json();
    assert.equal(imported.catalog.filter((row: {name:string}) => row.name === name).length, 1, 'attempt ' + attempt);
  }
  const disabled = await (await change('toggle', {name, enabled:false})).json();
  assert.equal(disabled.catalog.find((row: {name:string}) => row.name === name).enabled, false);
  assert.equal((await server.runtime.skillCatalog(f.directory)).find(row => row.name === name)?.enabled, true);
});

test('workbench persona follows the current project and updates the next Pi turn, including after restart', async t => {
  let instructions = '';
  const { server, origin, token, restart, f } = await openWorkbench(t, context => {
    instructions = getCurrentSystemPrompt(context.messages) ?? '';
    return fauxAssistantMessage('收到。');
  });
  const post = (path: string, value: unknown) => fetch(origin + '/workbench/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + token },
    body: JSON.stringify(value),
  });
  const profile = { name: '团子', address: '阿南', tone: 'concise', notes: '先告诉我交期' };
  assert.equal((await post('preferences', { profile: { ...profile, name: '  ' } })).status, 400);
  assert.equal((await post('preferences', { profile: { ...profile, tools: ['write'] } })).status, 400);
  assert.equal((await post('preferences', { profile })).status, 200);
  assert.deepEqual(await (await post('preferences', { executionMode: 'confirm' })).json(), { executionMode: 'confirm', profile });
  const id = randomUUID();
  assert.equal((await post('threads', { id, message: '请帮我看看报价。', executionMode: 'direct' })).status, 201);
  await until(() => server.runtime.status(id), row => row.status === 'answered');
  for (const text of [profile.name, profile.address, profile.notes]) assert(instructions.includes(text), text);
  const update = { ...profile, notes: '只列关键日期' };
  assert.equal((await post('preferences', { profile: update })).status, 200);
  instructions = '';
  await server.runtime.followUp(id, '继续。', 'next');
  await until(() => server.runtime.status(id), row => row.status === 'answered' && !!instructions);
  assert(instructions.includes(update.notes));
  assert(!instructions.includes(profile.notes));
  const resumed = await restart();
  assert.deepEqual((await resumed.feed.getPreferences(f.workspace)).profile, update);
  assert.equal((await resumed.feed.getPreferences(join(f.directory, 'other'))).profile, undefined);
  assert.deepEqual(await resumed.feed.updatePreferences(f.workspace, { profile: null }), { executionMode: 'confirm' });
  instructions = '';
  await resumed.followUp(id, '再看看。', 'after-reset');
  await until(() => resumed.status(id), row => row.status === 'answered' && !!instructions);
  assert(!instructions.includes(update.notes));
});

test('ordinary workbench chats keep personal task tools without advertising teams or named roles', async t => {
  let offered: ReturnType<typeof getCurrentTools> = [];
  const { f, server, origin, token, restart } = await openWorkbench(t, context => {
    offered = getCurrentTools(context.messages);
    return fauxAssistantMessage('收到。');
  });
  const ids: string[] = [];
  for (const executionMode of ['confirm', 'direct']) {
    offered = [];
    const id = randomUUID();
    ids.push(id);
    const response = await fetch(origin + '/workbench/threads', {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ id, message: '整理今天的待办。', executionMode }),
    });
    assert.equal(response.status, 201);
    await until(() => server.runtime.status(id), row => row.status === 'answered');
    const names = offered.map(tool => tool.name);
    for (const name of ['work_item_create', 'work_item_update', 'list_models', 'propose_model', 'routine_create', 'routine_update', 'start_thread']) {
      assert(names.includes(name), executionMode + ' missing ' + name);
    }
    assert.equal(names.includes('task_prepare'), executionMode === 'confirm');
    assert.deepEqual(names.filter(name => /^(teams?|assistants?)_/.test(name)), []);
    for (const tool of offered.filter(tool => ['work_item_create', 'work_item_update', 'routine_create', 'routine_update', 'start_thread'].includes(tool.name))) {
      const fields = (tool.parameters as { properties: Record<string, unknown> }).properties;
      for (const key of ['assignee', 'assistant', 'room', 'workflow', 'messageKeyword']) assert(!(key in fields), tool.name + '.' + key);
    }
  }
  const previous = await server.runtime.create('Old conversation', f.workspace, [], { chat: true });
  await until(() => server.runtime.status(previous.id), row => row.status === 'answered');
  const resumed = await restart();
  for (const id of [...ids, previous.id]) {
    offered = [];
    await resumed.followUp(id, '继续。', 'continue-' + id);
    await until(() => resumed.status(id), row => row.status === 'answered' && offered.length > 0);
    const names = offered.map(tool => tool.name);
    assert.equal(names.includes('team_create'), id === previous.id);
    assert.equal(names.includes('assistants_list'), id === previous.id);
    assert(names.includes('routine_create'));
  }
});

test('the workbench imports selected files only into its authenticated project and pins the chosen assistant on a new chat', async t => {
  const { f, server, origin, token } = await openWorkbench(t, () => fauxAssistantMessage('已读取本次请求。'));
  const foreign = join(f.directory, 'other-project'); await mkdir(foreign);
  const role = await server.runtime.assistants.create({ workspace: f.workspace, name: '报价助手', instructions: '处理原报价。', tools: ['read', 'write'] });
  const outside = await server.runtime.assistants.create({ workspace: foreign, name: '私有助手', instructions: 'Other scope.', tools: [] });
  const unauthorized = await fetch(origin + '/workbench/threads');
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.headers.get('X-Kada-Workbench-Session'), 'required');
  const foreignOrigin = await fetch(origin + '/workbench/threads', { headers: { origin: 'https://elsewhere.invalid' } });
  assert.equal(foreignOrigin.status, 403);
  assert.equal(foreignOrigin.headers.get('X-Kada-Workbench-Session'), null);
  const get = (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + token } });
  const post = (path: string, value: unknown) => fetch(origin + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(value) });
  const uploadId = randomUUID(), bytes = '供应商,价格\n晨星,120';
  const upload = (authorization = token, caller = origin, name = '报价.csv', body = bytes) => fetch(origin + '/workbench/files/' + uploadId, {
    method: 'PUT', headers: { authorization: 'Bearer ' + authorization, origin: caller, 'content-type': 'application/octet-stream', 'x-kada-filename': encodeURIComponent(name) }, body,
  });
  assert.equal((await upload('invalid')).status, 401);
  assert.equal((await upload(token, 'https://elsewhere.invalid')).status, 403);
  assert.equal((await upload(token, origin, '../bad.csv')).status, 400);
  const imported = await upload(); assert.equal(imported.status, 201);
  const file = await imported.json();
  assert.equal(await readFile(join(f.workspace, file.reference), 'utf8'), bytes);
  assert.deepEqual(await (await upload()).json(), file);
  assert.equal((await upload(token, origin, '报价.csv', 'changed')).status, 409);
  for (const key of ['assistants', 'teams', 'organizations']) {
    assert.equal((await post('/workbench/links/' + key, {})).status, 404);
  }
  const directory = await (await get('/workbench/threads')).json();
  assert.equal('assistants' in directory, false);
  assert.equal((await (await get('/workbench/state')).json()).assistants, undefined);
  assert.equal((await post('/workbench/threads', { id: randomUUID(), message: '非法助手。', assistant: { id: outside.id, revision: 1 } })).status, 404);
  const id = randomUUID(), input = { id, message: '处理这份报价。', reference: file.reference, assistant: { id: role.id, revision: role.revision } };
  assert.equal((await post('/workbench/threads', input)).status, 201);
  assert.equal((await post('/workbench/threads', input)).status, 201);
  const done = await until(() => server.runtime.status(id), row => row.status === 'answered');
  assert.equal(done.assistant?.id, role.id); assert.equal(done.assistant?.revision, 1);
  assert(done.messages.some(row => row.role === 'user' && JSON.stringify(row.content).includes(file.reference)));
  await server.runtime.assistants.update(role.id, { revision: 1, name: '报价助手更新' });
  assert.equal((await server.runtime.metadata(id)).assistant?.revision, 1);
  const view = await (await get('/workbench/threads/' + id)).json();
  assert.deepEqual(view.assistant, { id: role.id, revision: 1, name: '报价助手' });
});

test('root redirects to /workbench and local-session requires strict same-origin headers', async t => {
  const { origin } = await openWorkbench(t, () => fauxAssistantMessage('ok'));
  const root = await fetch(origin + '/', { redirect: 'manual' });
  assert.equal(root.status, 302);
  assert.equal(root.headers.get('location'), '/workbench');
  assert.equal((await fetch(origin + '/workbench/local-session', {
    method: 'POST', headers: { 'content-type': 'application/json', origin }, body: '{}',
  })).status, 403);
  assert.equal((await fetch(origin + '/workbench/local-session', {
    method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://elsewhere.invalid', 'sec-fetch-site': 'same-origin' }, body: '{}',
  })).status, 403);
  const mismatched = await fetch(origin + '/workbench/local-session', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin, 'sec-fetch-site': 'same-origin' },
    body: JSON.stringify({ expectedWorkspace: 'C:\\definitely-another-workspace' }),
  });
  assert.equal(mismatched.status, 409);
  const ok = await fetch(origin + '/workbench/local-session', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin, 'sec-fetch-site': 'same-origin' },
    body: '{}',
  });
  assert.equal(ok.status, 200);
  const { token, workspace } = await ok.json();
  assert.equal(typeof token, 'string');
  assert.equal(typeof workspace, 'string');
  const check = await fetch(origin + '/workbench/session', { headers: { authorization: 'Bearer ' + token } });
  assert.equal(check.status, 200);
  assert.equal((await check.json()).workspace, workspace);
});
