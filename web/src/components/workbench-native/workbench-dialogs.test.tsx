// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { toast } from '@/components/ui/sonner';
import { FollowupDialog, type ScheduleTarget } from './FollowupDialog';
import { VoiceCallEntry } from './VoiceCallEntry';
import { DashboardView } from './DashboardView';
import { FollowupsView } from './FollowupsView';
import { IdeasView } from './IdeasView';
import { isScheduleConfirmation } from './schedule-display';
import { ActiveQuestionCard, ScheduleReceipts } from './ChatInlineCards';
import type { DirectoryPayload, FollowUpRule, ThreadDetail } from './types';

vi.mock('@/components/ui/sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const request = vi.fn<typeof globalThis.fetch>();
const onSaved = vi.fn(async () => {});
const onClose = vi.fn();
const routines = '/workbench/threads/chat/routines';
const nextRunAt = '2026-12-18T09:00:00Z';
const target: ScheduleTarget = {
  threadId: 'chat', title: '周报',
  preset: { objective: '汇总周报', kind: 'weekly', time: '09:00', weekday: 5 },
};
const rule: FollowUpRule = {
  id: 'report', revision: 4, workspace: '/example', reportTo: 'chat', status: 'scheduled',
  canEdit: true, objective: '汇总周报', schedule: { kind: 'daily', time: '09:00', timeZone: 'UTC' },
  budget: { maxEstimatedCostUsd: 1, maxDurationMs: 120000 },
};
let root: Root;

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('fetch', request.mockReset());
  sessionStorage.setItem('kada.workbench', 'test');
  root = createRoot(document.body.appendChild(document.createElement('div')));
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const button = (label: string) => [...document.querySelectorAll('button')]
  .find(el => el.textContent?.trim() === label || el.ariaLabel === label)!;
const click = (label: string) => act(async () => button(label).click());
const open = (selection = target) => act(async () =>
  root.render(<FollowupDialog target={selection} onClose={onClose} onSaved={onSaved} />));
const tick = (ms = 250) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const change = (selector: string, value: string) => act(async () => {
  const input = document.querySelector<HTMLInputElement>(selector)!;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
});
const payload = (index: number) => JSON.parse(String(request.mock.calls[index]?.[1]?.body));

it('waits for the selected topic and displays only the saved schedule for this chat', async () => {
  const answer = vi.fn(async () => {}), edit = vi.fn(), prefill = vi.fn();
  const task = { id: 'chat', control: 'active', userQuestion: {
    id: '1', text: '每天早上 9 点查什么？', options: ['免费 API 额度', 'Agent 案例'], createdAt: 1,
  }, followUp: { executor: 'Kada', routines: [] } } as unknown as ThreadDetail;
  const receipt = () => <ScheduleReceipts task={task} onSchedule={edit} onFollowups={vi.fn()} />;
  await act(async () => root.render(<>
    <ActiveQuestionCard task={task} answer={answer} prefill={prefill} busy={false} />
    {receipt()}
  </>));
  expect(answer).not.toHaveBeenCalled();
  await click('自行输入');
  expect(prefill).toHaveBeenCalledWith('');
  expect(answer).not.toHaveBeenCalled();
  await click('免费 API 额度');
  expect(answer).toHaveBeenCalledExactlyOnceWith('免费 API 额度');
  expect(document.body.textContent).not.toContain('下次');
  const saved = { ...rule, objective: '查询免费 API 额度', nextRunAt: '2026-12-18T01:00:00Z',
    schedule: { kind: 'daily', time: '09:00', timeZone: 'Asia/Shanghai' } };
  task.followUp!.routines = [saved, { ...rule, id: 'retired', status: 'cancelled' }, { ...rule, id: 'other', reportTo: 'elsewhere' }];
  await act(async () => root.render(receipt()));
  expect(document.querySelectorAll('.native-schedule-receipt')).toHaveLength(1);
  const item = document.querySelector<HTMLButtonElement>('.native-schedule-receipt')!;
  expect(item.textContent).toContain('09:00');
  expect(item.textContent).toContain('每天');
  await act(async () => item.click());
  expect(edit).toHaveBeenCalledWith(saved);
});

it('keeps the original job instructions in the editor and out of the schedule receipt', async () => {
  const edit = vi.fn();
  const legacy = { ...rule, objective: '每天早上 9 点（Asia/Shanghai）使用 web_search / web_fetch 搜索最近 24 小时 AI Agent 领域的最新动态（包括新模型），整理五条。',
    schedule: {kind: 'daily', time: '09:00', timeZone: 'Asia/Shanghai'}, nextRunAt: '2026-12-19T01:00:00Z' };
  const render = (saved: FollowUpRule) => act(async () => root.render(
    <ScheduleReceipts task={{id: 'chat', followUp: {routines: [saved]}} as ThreadDetail} onSchedule={edit} onFollowups={vi.fn()} />
  ));
  await render(legacy);
  const card = document.querySelector<HTMLButtonElement>('.native-schedule-receipt')!;
  expect(card.querySelector('strong')?.textContent).toBe('AI Agent 最新动态');
  expect(card.querySelector('small')?.textContent).toContain('每天 · 下次 12月19日 09:00');
  expect(card.textContent).not.toMatch(/web_search|web_fetch|Asia\/Shanghai|整理五条/);
  await act(async () => card.click());
  expect(edit.mock.calls[0]![0]).toBe(legacy);
  await render({...legacy, displayTitle: '行业简报', status: 'paused'});
  expect(card.querySelector('strong')?.textContent).toBe('行业简报');
  expect(card.querySelector('small')?.textContent).toBe('已暂停');
  await render({...legacy, schedule: { kind: 'weekly', weekday: 0, time: '09:00', timeZone: 'Asia/Shanghai' }});
  expect(card.querySelector('small')?.textContent).toContain('每周日');
});

it('folds a verbose confirmation only for the matching saved action, preserving failures', () => {
  const message = { role: 'assistant' as const, timestamp: 0, sequence: 3,
    text: '已经建好定时任务 ✅\n时间：每天 09:00（北京时间 Asia/Shanghai）\n内容：汇总本周项目进度和具体交付内容，附上来源。\n发送位置：这个对话。\n下次执行：明天早上九点。' };
  const create = { id: '2:0', kind: 'tool' as const, name: 'routine_create', text: JSON.stringify(rule) };
  expect(isScheduleConfirmation(message, [create], [rule], 'chat')).toBe(true);
  expect(isScheduleConfirmation(message, [create], [], 'chat')).toBe(false);
  expect(isScheduleConfirmation(message, [create], [rule], 'other')).toBe(false);
  expect(isScheduleConfirmation(message, [create], [{ ...rule, objective: '整理需求' }], 'chat')).toBe(false);
  expect(isScheduleConfirmation({ ...message, text: message.text + ' 部分失败。' }, [create], [rule], 'chat')).toBe(false);
  expect(isScheduleConfirmation({ ...message, streaming: true }, [create], [rule], 'chat')).toBe(false);
});

it('offers one start action on an empty dashboard and still opens the board', async () => {
  const onNew = vi.fn(), onBoard = vi.fn();
  request.mockResolvedValueOnce(Response.json({
    counts: { open: 0, parked: 0, done: 0 }, pending: [], running: [], delivered: [], upcoming: [],
  }));
  await act(async () => root.render(<DashboardView onOpen={vi.fn()} onNew={onNew} onBoard={onBoard} onPreview={vi.fn()} />));
  expect(document.querySelectorAll('button')).toHaveLength(2);
  await click('开始会话');
  await click('任务看板');
  expect(onNew).toHaveBeenCalledOnce();
  expect(onBoard).toHaveBeenCalledOnce();
});

it('copies an idea without starting a chat and fills the same prompt on selection', async () => {
  const onPrompt = vi.fn(), writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  await act(async () => root.render(<IdeasView onPrompt={onPrompt} />));
  const row = document.querySelector('li')!;
  await act(async () => row.querySelector<HTMLButtonElement>('[aria-label^="复制请求"]')!.click());
  expect(writeText).toHaveBeenCalledOnce();
  expect(onPrompt).not.toHaveBeenCalled();
  await act(async () => row.querySelector<HTMLButtonElement>('[aria-label^="填入会话"]')!.click());
  expect(onPrompt).toHaveBeenCalledWith(writeText.mock.calls[0]![0]);
});

it('can start a chat when existing schedules have no usable source conversation', async () => {
  const onNew = vi.fn(), onSchedule = vi.fn();
  const directory: DirectoryPayload = {
    workspace: '/example', project: '/example', threads: [], preferences: { executionMode: 'direct' },
    feedUnread: 0, inbox: [], brief: { enabled: false }, models: [], model: null,
    voiceCallAvailable: false, voiceNoteAvailable: false,
  };
  request.mockResolvedValueOnce(Response.json({ routines: [rule] }));
  await act(async () => root.render(<FollowupsView directory={directory} onNew={onNew} onSchedule={onSchedule} onOpen={vi.fn()} />));
  await click('开始会话');
  expect(onNew).toHaveBeenCalledOnce();
  expect(onSchedule).not.toHaveBeenCalled();
});

it('auto-previews the preset and debounces time changes without gating creation on a preview', async () => {
  // jsdom has randomUUID but no SubtleCrypto for the client-side receipt ID.
  vi.stubGlobal('crypto', { randomUUID: () => 'request-id', subtle: { digest: async () => new ArrayBuffer(32) } });
  request.mockResolvedValueOnce(Response.json({ nextRunAt }))
    .mockResolvedValueOnce(Response.json({ nextRunAt: '2026-12-18T10:30:00Z' }))
    .mockResolvedValueOnce(Response.json(rule));
  await open();
  const save = button('保存日程');
  expect(save.disabled).toBe(false);
  expect(document.body.textContent).toContain('正在计算下次运行时间…');
  expect(document.body.textContent).not.toContain('预览下次运行');
  await tick();
  expect(request.mock.calls[0]?.[0]).toBe(routines + '/preview');
  expect(payload(0)).toEqual({ schedule: { kind: 'weekly', time: '09:00', weekday: 5, timeZone: expect.any(String) } });
  expect(document.body.textContent).toContain('下次运行 · ');
  await change('[type=time]', '10:00');
  await tick(100);
  await change('[type=time]', '10:30');
  expect(save.disabled).toBe(false);
  await tick(249);
  expect(request).toHaveBeenCalledTimes(1);
  await tick(1);
  expect(request.mock.calls[1]?.[0]).toBe(routines + '/preview');
  expect(payload(1).schedule.time).toBe('10:30');
  await click('保存日程');
  expect(request.mock.calls[2]?.[0]).toBe(routines);
  expect(payload(2)).toEqual({ requestId: 'request-id', objective: '汇总周报', schedule: payload(1).schedule, budget: rule.budget });
  expect(toast.success).toHaveBeenCalledWith('日程已保存');
  expect(onSaved).toHaveBeenCalledOnce();
  expect(onClose).toHaveBeenCalledOnce();
});

it('aborts outdated previews, retries an inline error and allows an update during calculation', async () => {
  let resolveOld!: (response: Response) => void;
  request.mockResolvedValueOnce(Response.json(rule))
    .mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve; }))
    .mockResolvedValueOnce(Response.json({ error: '计算失败' }, { status: 400 }))
    .mockResolvedValueOnce(Response.json({ nextRunAt }))
    .mockResolvedValueOnce(Response.json(rule));
  await open({ ...target, rule });
  await tick();
  await change('[type=time]', '11:00');
  expect(request.mock.calls[1]?.[1]?.signal?.aborted).toBe(true);
  await tick();
  await act(async () => resolveOld(Response.json({ nextRunAt })));
  expect(document.querySelector('[role=alert]')?.textContent).toBe('计算失败');
  expect(button('保存日程').disabled).toBe(false);
  await click('重新计算');
  await tick();
  expect(document.body.textContent).toContain('下次运行 · ');
  await change('.native-field input:not([type])', '  ');
  expect(button('保存日程').disabled).toBe(true);
  await tick();
  expect(request).toHaveBeenCalledTimes(4);
  await change('.native-field input:not([type])', 'Asia/Shanghai');
  await click('保存日程');
  expect(request.mock.calls[4]?.[0]).toBe(routines + '/report');
  expect(payload(4)).toMatchObject({ expectedRevision: 4, schedule: { time: '11:00', timeZone: 'Asia/Shanghai' } });
  expect(onSaved).toHaveBeenCalledOnce();
});

it.each([
  ['scheduled', '暂停日程', 'pause', '日程已暂停'],
  ['paused', '恢复日程', 'resume', '日程已恢复'],
] as const)('reports a successful %s status change', async (status, label, action, notice) => {
  const current = { ...rule, status };
  request.mockResolvedValueOnce(Response.json(current)).mockResolvedValueOnce(Response.json({}));
  await open({ ...target, rule: current });
  await click(label);
  expect(request.mock.calls[1]?.[0]).toBe(routines + '/report/' + action);
  expect(payload(1).expectedRevision).toBe(4);
  expect(toast.success).toHaveBeenCalledExactlyOnceWith(notice);
});

it('preselects the first open voice thread, remembers a valid choice and replaces a stale one on reopen', async () => {
  const threads = ['archived', 'closed', 'first', 'second'].map(id => ({ id, title: id, group: id, status: 'idle', createdAt: 0 }));
  const directory: DirectoryPayload = {
    workspace: '/example', project: '/example', threads, preferences: { executionMode: 'direct' },
    feedUnread: 0, inbox: [], brief: { enabled: false }, models: [], model: null,
    voiceCallAvailable: true, voiceNoteAvailable: false,
  };
  const render = (items = threads) => act(async () => root.render(
    <VoiceCallEntry disabled={false} directory={{ ...directory, threads: items }} onConfigure={vi.fn()} />,
  ));
  const select = () => document.querySelector<HTMLSelectElement>('[aria-label="选择通话会话"]')!;
  const replace = vi.fn();
  vi.stubGlobal('open', () => ({ closed: false, location: { replace } }));
  request.mockImplementation(async () => Response.json({ url: '/voice-call#ticket' }));
  await render();
  await click('发起语音通话');
  expect(select().value).toBe('first');
  expect(button('打开通话').disabled).toBe(false);
  expect(request).not.toHaveBeenCalled();
  await act(async () => {
    select().value = 'second';
    select().dispatchEvent(new Event('change', { bubbles: true }));
  });
  await click('打开通话');
  expect(request.mock.calls[0]?.[0]).toBe('/workbench/threads/second/voice-call');
  expect(replace).toHaveBeenCalledWith(location.origin + '/voice-call#ticket');
  await click('发起语音通话');
  expect(select().value).toBe('second');
  await click('打开通话');
  await render(threads.slice(0, 3));
  await click('发起语音通话');
  expect(select().value).toBe('first');
});
