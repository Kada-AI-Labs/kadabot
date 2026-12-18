// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import BrowserLoginsPage from './BrowserLoginsPage';
import GmailWatchesPage from './GmailWatchesPage';
import CalendarWatchesPage from './CalendarWatchesPage';
import ProjectModelPage from './ProjectModelPage';
import { ChatComposer } from '@/components/workbench-native/ChatComposer';
import { emptyDraft, type DirectoryPayload, type ThreadDetail } from '@/components/workbench-native/types';
import { routes } from '@/lib/api';
import { toast } from '@/components/ui/sonner';

vi.mock('@/components/settings/SettingsShell', () => ({
  useProject: vi.fn(), useUnsavedChanges: vi.fn(),
  useSettings: () => ({ compact: false, confirmLeave: (action: () => void) => action() }),
}));
vi.mock('@/components/ui/sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

let root: Root;
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('PointerEvent', MouseEvent);
  vi.stubGlobal('CSS', { escape: (id: string) => id });
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  root = createRoot(document.body.appendChild(document.createElement('div')));
});
afterEach(async () => {
  await act(async () => root.unmount());
  sessionStorage.clear();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

async function render(key: 'logins' | 'gmailWatches' | 'calendarWatches', page: ReactNode, replies: Record<string, unknown>) {
  const { storage, path } = routes[key];
  sessionStorage.setItem(storage, 'test-session');
  const fetch = vi.fn(async (url: string, _init: RequestInit) => Response.json(replies[url.slice(path.length + 1)]));
  vi.stubGlobal('fetch', fetch);
  await act(async () => root.render(<MemoryRouter>{page}</MemoryRouter>));
  return fetch;
}

async function click(label: string) {
  const button = [...document.querySelectorAll('button')].find(el => el.textContent?.trim() === label || el.ariaLabel === label);
  expect(button, label).toBeTruthy();
  await act(async () => button!.click());
}

const logins = { state: { workspace: '/example', entries: [], profiles: [], tasks: [] }, 'linked/state': { connected: false } };
const intentKey = 'kada-login-intent:/example';

it('uses distinct Chinese labels to show and hide passwords and Bitwarden session keys', async () => {
  await render('logins', <BrowserLoginsPage />, logins);
  await click('添加网站账号');
  const name = document.querySelector<HTMLInputElement>('[name=name]')!;
  expect(name.placeholder).toBe('留空则按网站自动生成');
  expect(name.title).toBe('以小写字母开头，仅含小写字母、数字、下划线或短横线');
  expect(document.querySelector<HTMLInputElement>('[name=origin]')?.placeholder).toBe('https://example.com');
  await click('显示密码');
  expect(document.querySelector<HTMLInputElement>('[name=password]')?.type).toBe('text');
  await click('隐藏密码');
  await click('取消');
  await click('连接 Bitwarden');
  expect(document.querySelector('.login-editor')).toBeTruthy();
  await click('显示密钥');
  expect(document.querySelector<HTMLInputElement>('[name=sessionKey]')?.type).toBe('text');
  await click('隐藏密钥');
  expect(document.querySelector<HTMLInputElement>('[name=sessionKey]')?.type).toBe('password');
});

it('reports saving and deleting local login details without persisting the password in markup or storage', async () => {
  const entry = { name: 'github-work', origin: 'https://example.com', browserProfile: null, revision: 3 };
  const fetch = await render('logins', <BrowserLoginsPage />, {
    ...logins, state: { ...logins.state, entries: [entry] }, entries: { ...entry, revision: 4 }, 'entries/remove': {},
  });
  await click('替换资料');
  document.querySelector<HTMLInputElement>('[name=password]')!.value = 'test-only-password';
  await click('保存');
  expect(toast.success).toHaveBeenCalledWith('登录资料已保存到当前用户的保护存储。');
  expect(document.body.innerHTML).not.toContain('test-only-password');
  expect(JSON.stringify(sessionStorage)).not.toContain('test-only-password');
  await click('删除资料');
  expect(fetch.mock.calls.some(([url]) => url.endsWith('/remove'))).toBe(false);
  await click('确认删除');
  expect(fetch.mock.calls.filter(([url]) => url.endsWith('/remove'))).toHaveLength(1);
  expect(toast.success).toHaveBeenLastCalledWith('登录资料已删除。');
});

it('connects and disconnects Bitwarden from the collapsible advanced section', async () => {
  await render('logins', <BrowserLoginsPage />, {
    ...logins, 'linked/connect': { connected: true, accountId: 'demo', items: 2 },
    'linked/disconnect': { connected: false },
  });
  await click('连接 Bitwarden');
  document.querySelector<HTMLInputElement>('[name=executable]')!.value = '/bin/bw';
  document.querySelector<HTMLInputElement>('[name=sessionKey]')!.value = 'test-session-secret';
  await click('连接本次会话');
  expect(document.body.innerHTML).not.toContain('test-session-secret');
  expect(toast.success).toHaveBeenCalledWith('Bitwarden 已连接。请选择条目并链接到当前项目。');
  await click('更换连接');
  expect(document.querySelector<HTMLInputElement>('[name=sessionKey]')?.value).toBe('');
  await click('取消');
  await click('断开');
  expect(toast.success).toHaveBeenLastCalledWith('已断开本机内存中的 Bitwarden 连接。原项目引用和回执保留。');
});

it('clears the Bitwarden session key and shows connection errors both inline and by toast', async () => {
  await render('logins', <BrowserLoginsPage />, logins);
  await click('连接 Bitwarden');
  document.querySelector<HTMLInputElement>('[name=executable]')!.value = '/bin/bw';
  const key = document.querySelector<HTMLInputElement>('[name=sessionKey]')!;
  key.value = 'test-session-secret';
  vi.stubGlobal('fetch', async () => Response.json({ error: '会话已失效' }, { status: 400 }));
  await click('连接本次会话');
  expect(key.value).toBe('');
  expect(document.querySelector('.section-note[role=status]')?.textContent).toBe('会话已失效');
  expect(toast.error).toHaveBeenCalledWith('会话已失效');
  expect(document.body.innerHTML).not.toContain('test-session-secret');
});

it('hides login approval controls for ordinary active chats without pending requests', async () => {
  const fetch = await render('logins', <BrowserLoginsPage />, {
    ...logins, state: { ...logins.state, tasks: [{ id: 'a', title: '普通聊天', control: 'active' }, { id: 'b', title: '另一个会话', control: 'active' }] },
    'tasks/a': { targets: [] }, 'tasks/b': { targets: [] },
  });
  expect(fetch.mock.calls.filter(([url]) => url.includes('/tasks/'))).toHaveLength(2);
  expect(document.body.textContent).not.toContain('待审批的填充请求');
  expect(document.body.textContent).not.toContain('选择任务');
});

it('preselects a single login and consumes explicit approval after each fill', async () => {
  const login = { name: 'github-work', revision: 3, origin: 'https://example.com' };
  const fetch = await render('logins', <BrowserLoginsPage />, {
    ...logins, state: { ...logins.state, tasks: [{ id: 'task', title: '登录' }] },
    'tasks/task': { targets: [{ available: true, target: { id: 'task' }, logins: [login] }] },
    'tasks/task/fill': { state: 'submitted', text: '请核对浏览器' },
  });
  expect(document.querySelector<HTMLSelectElement>('.decision-entry select')?.value).toBe(login.name);
  const approval = document.querySelector<HTMLElement>('[role=switch]')!;
  const fill = [...document.querySelectorAll('button')].find(el => el.textContent === '填充一次')!;
  const submissions = () => fetch.mock.calls.filter(([url]) => url.endsWith('/fill'));
  const guidance = '开启「批准本次填充」后即可执行一次填充';
  expect(approval.ariaChecked).toBe('false');
  expect(document.body.textContent).toContain(guidance);
  expect(fill.disabled).toBe(true);
  await click('填充一次');
  expect(submissions()).toHaveLength(0);
  await act(async () => approval.click());
  expect(document.body.textContent).not.toContain(guidance);
  expect(fill.disabled).toBe(false);
  await click('填充一次');
  expect(submissions()).toHaveLength(1);
  expect(JSON.parse(String(submissions()[0]?.[1].body)).login).toMatchObject({ name: login.name, revision: 3 });
  expect(toast.success).toHaveBeenCalledWith('已提交填充。请核对浏览器后回交。');
  expect(approval.ariaChecked).toBe('false');
  expect(fill.disabled).toBe(true);
  expect(document.body.textContent).toContain(guidance);
});

it.each([['unknown', '状态未确认'], ['submitted', '已提交填充'], ['refused', '已拒绝填充']])(
  'localizes %s and renders only the fill status and explanation', async (state, label) => {
    sessionStorage.setItem(intentKey, JSON.stringify({ kind: 'fill', taskId: 'task', target: {}, login: { requestId: 'sample' } }));
    const reply = { state, text: '请核对浏览器', internal: 'private' };
    await render('logins', <BrowserLoginsPage />, { ...logins, 'tasks/task/receipt': reply, 'tasks/task/fill': reply });
    await click(state === 'submitted' ? '继续提交' : '查看处理结果');
    expect(state === 'submitted' ? toast.success : toast.error).toHaveBeenCalledWith(expect.stringContaining(label!));
    expect(document.querySelector('.section-note[role=status]')?.textContent).toContain(label);
    const receipt = document.querySelector('.asset-disclosure')!;
    expect([...receipt.querySelectorAll('dl dd')].map(el => el.textContent)).toEqual([label, reply.text]);
    expect(receipt.querySelector('pre')).toBeNull();
    expect(receipt.textContent).not.toContain('private');
    expect(!!sessionStorage.getItem(intentKey)).toBe(state === 'unknown');
  });

it('limits saved login receipts to the four display fields', async () => {
  sessionStorage.setItem(intentKey, JSON.stringify({ kind: 'save', metadata: {}, requestId: 'example' }));
  const result = { name: 'docs', origin: 'https://example.org', browserProfile: null, revision: 2, external: { itemId: 'private' } };
  await render('logins', <BrowserLoginsPage />, { ...logins, 'operations/example': { result } });
  await click('查看处理结果');
  expect(toast.success).toHaveBeenCalledWith('Bitwarden 登录引用已链接到当前项目。');
  expect([...document.querySelectorAll('.asset-disclosure dl dd')].map(el => el.textContent))
    .toEqual(['docs', 'https://example.org', '默认浏览器', '2']);
  expect(document.body.textContent).not.toContain('private');
});

const preview = { provider: 'local-test', modelId: 'scripted' };
const offline = { provider: 'offline', modelId: 'cloud' };
const models = [
  { ...preview, name: 'scripted', configured: true, thinkingLevels: ['low'] },
  { ...offline, name: 'Cloud', configured: false, thinkingLevels: ['high'] },
  { provider: 'ready', modelId: 'scripted', name: 'Ready', configured: true, thinkingLevels: [] },
  { provider: 'legacy', modelId: 'old', name: 'Legacy', thinkingLevels: [] },
];
const labels = (select: HTMLSelectElement) => [...select.options].map(option => option.text);

it.each(['gmailWatches', 'calendarWatches'] as const)('keeps %s form values and limits on design system fields', async kind => {
  const gmail = kind === 'gmailWatches';
  await render(kind, gmail ? <GmailWatchesPage /> : <CalendarWatchesPage />, {
    state: { workspace: '/example', profiles: [], watches: [], rules: [] },
  });
  await click(gmail ? '登记邮箱通知' : '登记日历通知');
  const form = document.querySelector<HTMLFormElement>('.automation-form')!;
  expect(form.querySelector('[role=alert]')?.textContent).toBe('尚未配置来源，请先查看上方「来源配置说明」');
  expect(form.textContent).toContain('还没有已安排的事件任务');
  expect(form.querySelector('select[name=rule]')).toBeNull();
  const name = document.querySelector<HTMLInputElement>('input[name=name]')!;
  expect(name.dataset.slot).toBe('input');
  expect([name.required, name.maxLength]).toEqual([true, 80]);
  const create = [...form.querySelectorAll('button')].find(el => el.textContent === '创建事件任务')!;
  await act(async () => create.click());
  expect(document.querySelector('.automation-form [role=alert]')?.textContent).toContain('尚未配置来源');
  const action = document.querySelector<HTMLSelectElement>('select[name=action]')!;
  await act(async () => { action.value = 'task'; action.dispatchEvent(new Event('change', { bubbles: true })); });
  const objective = document.querySelector<HTMLTextAreaElement>('textarea[name=objective]')!;
  expect([objective.dataset.slot, objective.required, objective.maxLength]).toEqual(['textarea', true, 16000]);
  objective.value = '整理变更';
  const fields = new FormData(action.form!);
  expect(fields.get('objective')).toBe('整理变更');
  for (const [field, min, max, step, value] of [['cost', '0.001', '1000', '0.001', '0.5'], ['minutes', '1', '1440', '1', '10']] as const) {
    const input = action.form!.elements.namedItem(field) as HTMLInputElement;
    expect([input.dataset.slot, input.type, input.required, input.min, input.max, input.step, fields.get(field)])
      .toEqual(['input', 'number', true, min, max, step, value]);
  }
});

it.each(['gmailWatches', 'calendarWatches'] as const)('preselects the only %s source but never its cloud consent', async kind => {
  const gmail = kind === 'gmailWatches';
  const profile = { id: 'main', account: 'demo@example.com', callbackUrl: 'https://example.com/hook',
    ...(gmail ? { labelIds: [], topic: 'topic', subscription: 'subscription' } : { calendarId: 'calendar' }) };
  const rule = { id: 'rule', status: 'scheduled', revision: 1, objective: '通知',
    event: { source: 'webhook', type: gmail ? 'gmail-watch' : 'calendar-watch', equals: { profileId: 'main' } } };
  const fetch = await render(kind, gmail ? <GmailWatchesPage /> : <CalendarWatchesPage />, {
    state: { workspace: '/example', profiles: [profile], watches: [], rules: [rule] },
    watches: { id: '12345678-1234-4234-8234-123456789abc', revision: 1, enabled: true, state: 'active' },
  });
  await click('创建事件任务');
  expect(document.querySelector<HTMLSelectElement>('[name=profileId]')?.value).toBe('main');
  await click(gmail ? '登记邮箱通知' : '登记日历通知');
  const form = document.querySelector<HTMLFormElement>('.automation-form')!;
  expect(form.querySelector<HTMLSelectElement>('[name=profileId]')?.value).toBe('main');
  form.querySelector<HTMLInputElement>('[name=name]')!.value = '通知';
  form.querySelector<HTMLSelectElement>('[name=rule]')!.value = 'rule';
  const consent = form.querySelector<HTMLInputElement>('[type=checkbox]')!;
  expect(consent.checked).toBe(false);
  expect(consent.required).toBe(true);
  const writes = () => fetch.mock.calls.filter(([, init]) => init.method === 'POST');
  await click('明确登记通知');
  expect(writes()).toHaveLength(0);
  await act(async () => consent.click());
  await click('明确登记通知');
  expect(writes()).toHaveLength(1);
  expect(JSON.parse(String(writes()[0]?.[1].body))).toMatchObject({
    profileId: 'main', routineId: 'rule', [gmail ? 'acknowledgeMailboxWatch' : 'acknowledgeChannelLifecycle']: true,
  });
});

async function sessionOptions(model = '', task?: ThreadDetail) {
  const directory: DirectoryPayload = {
    workspace: '/example', project: '/example', threads: [], preferences: { executionMode: 'direct' },
    feedUnread: 0, inbox: [], brief: { enabled: false }, models, model: preview,
    voiceCallAvailable: false, voiceNoteAvailable: false,
  };
  await act(async () => root.render(<MemoryRouter><ChatComposer welcome={!task} draft={emptyDraft()} task={task}
    directory={directory} selection={{ executionMode: 'direct', model, thinking: '' }}
    sending={false} optionsOpen focusToken={0} setSelection={vi.fn()} setDraft={vi.fn()} onSend={vi.fn()}
    onPause={vi.fn()} onSchedule={vi.fn()} onBusyChange={vi.fn()} onOptionsOpenChange={vi.fn()} /></MemoryRouter>));
}

it('offers only usable chat models, retaining explicit choices after a configuration change', async () => {
  await sessionOptions();
  const select = document.querySelector<HTMLSelectElement>('select[aria-label="本次会话模型"]')!;
  expect(labels(select)).toEqual(['默认模型', 'Ready', 'Legacy']);
  await sessionOptions(JSON.stringify(offline));
  expect(select.value).toBe(JSON.stringify(offline));
  expect(labels(select)).toEqual(['默认模型', 'Cloud', 'Ready', 'Legacy']);
  await sessionOptions(JSON.stringify(preview));
  expect(select.selectedOptions[0]?.text).toBe('本地示例模型');
  const removed = JSON.stringify({ provider: 'removed', modelId: 'missing' });
  await sessionOptions(removed);
  expect(select.value).toBe(removed);
  expect(select.selectedOptions[0]?.text).toBe('当前目录不可用');
});

it('names only the local preview model in existing session details', async () => {
  await sessionOptions('', { model: preview, budget: { totalTokens: 1 } } as ThreadDetail);
  expect(document.querySelector('.native-session-details')?.textContent).toContain('本地示例模型');
  expect(document.body.textContent).not.toContain('scripted');
});

it('verifies and saves an unchecked model in one click, and blocks save when verification fails', async () => {
  sessionStorage.setItem(routes.model.storage, 'test-session');
  let selected: { provider: string; modelId: string } | null = null;
  let checkStatus: 'available' | 'unavailable' = 'available';
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${url}`);
    if (url === '/project-model/state') {
      return Response.json({
        project: '/example',
        override: selected,
        selected,
        providers: [{
          id: 'deepseek',
          name: 'DeepSeek',
          authentication: { configured: true },
          models: [{ id: 'deepseek-flash', name: 'DeepSeek V4.1 Flash' }],
        }],
      });
    }
    if (url === '/project-model/check') {
      return Response.json(checkStatus === 'available'
        ? { status: 'available' }
        : { status: 'unavailable', message: '密钥无效' });
    }
    if (url === '/project-model/model') {
      selected = JSON.parse(String(init?.body ?? '{}'));
      return Response.json(selected);
    }
    return Response.json({});
  });
  await act(async () => root.render(<MemoryRouter><ProjectModelPage /></MemoryRouter>));
  const option = document.querySelector<HTMLButtonElement>('[role="option"]')!;
  await act(async () => option.click());
  const saveButton = [...document.querySelectorAll('button')].find(el => el.textContent?.trim() === '验证并保存')!;
  expect(saveButton).toBeTruthy();
  expect(saveButton.disabled).toBe(false);
  await act(async () => saveButton.click());
  expect(calls).toContain('POST /project-model/check');
  expect(calls).toContain('POST /project-model/model');
  expect(selected).toEqual({ provider: 'deepseek', modelId: 'deepseek-flash' });

  // Now verify failure case blocks save
  calls.length = 0;
  selected = null;
  checkStatus = 'unavailable';
  await act(async () => root.render(<MemoryRouter key="fail"><ProjectModelPage /></MemoryRouter>));
  await act(async () => document.querySelector<HTMLButtonElement>('[role="option"]')!.click());
  const retryButton = [...document.querySelectorAll('button')].find(el => el.textContent?.trim() === '验证并保存')!;
  await act(async () => retryButton.click());
  expect(calls).toContain('POST /project-model/check');
  expect(calls).not.toContain('POST /project-model/model');
  expect(document.body.textContent).toContain('密钥无效');
});
