// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import BrowserLoginsPage from './BrowserLoginsPage';
import AssistantTeamsPage from './AssistantTeamsPage';
import { ProjectAssistantsPage } from './ProjectAssistantsPage';
import GmailWatchesPage from './GmailWatchesPage';
import CalendarWatchesPage from './CalendarWatchesPage';
import { ChatComposer } from '@/components/workbench-native/ChatComposer';
import { emptyDraft, type DirectoryPayload, type ThreadDetail } from '@/components/workbench-native/types';
import { routes } from '@/lib/api';

vi.mock('@/components/settings/SettingsShell', () => ({
  useProject: vi.fn(), useUnsavedChanges: vi.fn(), useSettings: () => ({ compact: false }),
}));

let root: Root;
beforeEach(() => {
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

async function render(key: 'logins' | 'assistants' | 'teams' | 'gmailWatches' | 'calendarWatches', page: ReactNode, replies: Record<string, unknown>) {
  const { storage, path } = routes[key];
  sessionStorage.setItem(storage, 'test-session');
  vi.stubGlobal('fetch', async (url: string) => Response.json(replies[url.slice(path.length + 1)]));
  await act(async () => root.render(<MemoryRouter>{page}</MemoryRouter>));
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
  await click('添加登录资料');
  await click('显示密码');
  expect(document.querySelector<HTMLInputElement>('[name=password]')?.type).toBe('text');
  await click('隐藏密码');
  await click('关闭并清除此页输入');
  await click('Bitwarden 连接');
  await click('连接 Bitwarden');
  await click('显示密钥');
  expect(document.querySelector<HTMLInputElement>('[name=sessionKey]')?.type).toBe('text');
  await click('隐藏密钥');
  expect(document.querySelector<HTMLInputElement>('[name=sessionKey]')?.type).toBe('password');
});

it.each([['unknown', '状态未确认'], ['submitted', '已提交填充'], ['refused', '已拒绝填充']])(
  'localizes %s and renders only the fill status and explanation', async (state, label) => {
    sessionStorage.setItem(intentKey, JSON.stringify({ kind: 'fill', taskId: 'task', target: {}, login: { requestId: 'sample' } }));
    const reply = { state, text: '请核对浏览器', internal: 'private' };
    await render('logins', <BrowserLoginsPage />, { ...logins, 'tasks/task/receipt': reply, 'tasks/task/fill': reply });
    await click(state === 'submitted' ? '继续提交' : '查看处理结果');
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
  expect([...document.querySelectorAll('.asset-disclosure dl dd')].map(el => el.textContent))
    .toEqual(['docs', 'https://example.org', '默认浏览器', '2']);
  expect(document.body.textContent).not.toContain('private');
});

const member = { id: 'docs', name: '资料助手', revision: 1, workspace: '/example' };
const preview = { provider: 'local-test', modelId: 'scripted' };
const offline = { provider: 'offline', modelId: 'cloud' };
const models = [
  { ...preview, name: 'scripted', configured: true, thinkingLevels: ['low'] },
  { ...offline, name: 'Cloud', configured: false, thinkingLevels: ['high'] },
  { provider: 'ready', modelId: 'scripted', name: 'Ready', configured: true, thinkingLevels: [] },
  { provider: 'legacy', modelId: 'old', name: 'Legacy', thinkingLevels: [] },
];
const labels = (select: HTMLSelectElement) => [...select.options].map(option => option.text);

it.each([null, offline, preview])('filters assistant models while keeping the saved selection %j', async model => {
  const role = { ...member, archived: false, description: '', instructions: '', tools: [], model };
  const archived = { ...role, id: 'other', name: '旧助手', archived: true };
  await render('assistants', <ProjectAssistantsPage />, {
    state: { project: '/example', roles: [role, archived], models, skills: [], browserProfiles: [], defaultModel: preview }, 'roles/docs': role,
  });
  const toggle = document.querySelector<HTMLElement>('.archive-filter [role=switch]')!;
  expect(document.body.textContent).not.toContain(archived.name);
  await act(async () => toggle.click());
  expect(toggle.getAttribute('aria-checked')).toBe('true');
  expect(document.body.textContent).toContain(archived.name);
  await click('模型与能力');
  const select = document.querySelector<HTMLSelectElement>('#assistant-model')!;
  expect(select.value).toBe(model ? JSON.stringify([model.provider, model.modelId]) : '');
  expect(labels(select)).toEqual(['使用项目默认模型', ...(model ? [model === offline ? 'Cloud · offline' : '本地示例模型'] : []), 'Ready · ready', 'Legacy · legacy']);
});

it.each(['gmailWatches', 'calendarWatches'] as const)('keeps %s form values and limits on design system fields', async kind => {
  const gmail = kind === 'gmailWatches';
  await render(kind, gmail ? <GmailWatchesPage /> : <CalendarWatchesPage />, {
    state: { workspace: '/example', profiles: [], watches: [], rules: [], assistants: [] },
  });
  await click(gmail ? '登记邮箱通知' : '登记日历通知');
  const name = document.querySelector<HTMLInputElement>('input[name=name]')!;
  expect(name.dataset.slot).toBe('input');
  expect([name.required, name.maxLength]).toEqual([true, 80]);
  await click('创建事件任务');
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

async function sessionOptions(model = '', task?: ThreadDetail) {
  const directory: DirectoryPayload = {
    workspace: '/example', project: '/example', threads: [], preferences: { executionMode: 'direct' },
    feedUnread: 0, inbox: [], brief: { enabled: false }, models, model: preview, assistants: [],
    voiceCallAvailable: false, voiceNoteAvailable: false,
  };
  await act(async () => root.render(<MemoryRouter><ChatComposer welcome={!task} draft={emptyDraft()} task={task}
    directory={directory} selection={{ assistant: '', executionMode: 'direct', model, thinking: '' }}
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

it('toggles the archive draft using the management switch', async () => {
  const role = { ...member, archived: false, description: '', instructions: '', tools: [], model: null };
  await render('assistants', <ProjectAssistantsPage />, {
    state: { project: '/example', roles: [role], models: [], skills: [], browserProfiles: [], defaultModel: null }, 'roles/docs': role,
  });
  await click('启动与管理');
  const control = document.querySelector<HTMLElement>('[data-tab=manage] [role=switch]')!;
  expect(control.getAttribute('aria-checked')).toBe('false');
  await act(async () => control.click());
  expect(control.getAttribute('aria-checked')).toBe('true');
});

it('keeps an unsubmitted budget on cancellation, then opens the requested team editor on confirm', async () => {
  const team = { id: 'one', title: '协作组', workspace: '/example', revision: 1, members: [member], control: 'active',
    status: 'idle', workflows: [], messages: [], runs: [], questions: [], workflowApprovals: [], actionApprovals: [], browserRequests: [] };
  await render('teams', <AssistantTeamsPage />, {
    state: { workspace: '/example', teams: [team], assistants: [member] }, 'teams/one': team, 'teams/one/routines': [],
  });
  await click('工作与派活');
  const cost = document.getElementById('work-cost') as HTMLInputElement;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(cost, '2');
    cost.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await click('新建团队');
  expect(document.querySelector('[role=alertdialog]')?.textContent).toContain('工作目标与预算');
  await click('继续编辑');
  expect(document.querySelector<HTMLInputElement>('#work-cost')?.value).toBe('2');
  await click('编辑团队');
  await click('放弃更改');
  expect(document.querySelector('.team-split')?.getAttribute('data-editing')).toBe('true');
  expect(document.querySelector('#work-cost')).toBeNull();
});
