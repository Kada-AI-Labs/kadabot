// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { DailyBudgetPage } from '@/pages/DailyBudgetPage';
import { toast } from '@/components/ui/sonner';
import { BudgetSummary, resetCountdown, CurrencyFigure, type Budget } from './BudgetSummary';

vi.mock('./SettingsShell', () => ({ useUnsavedChanges: vi.fn() }));
vi.mock('@/components/ui/sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function render(element: ReactElement) {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host;
}

it('distinguishes zero, sub-cent spend and ordinary dollar amounts', () => {
  expect(render(<CurrencyFigure value={0} />).textContent).toBe('$0.00');
  const tiny = render(<CurrencyFigure value={0.000123} />);
  expect(tiny.textContent).toContain('< $0.01');
  expect(tiny.querySelector('small')?.textContent).toBe('实际 $0.000123');
  expect(render(<CurrencyFigure value={0.0000004} />).textContent).toContain('实际 $0.0000004');
  expect(render(<CurrencyFigure value={1234.567} />).textContent).toBe('$1,234.57');
});

const example: Budget = {
  day: '2026-12-14', timeZone: 'Asia/Shanghai', resetsAt: '2026-12-14T16:00:00Z',
  limitUsd: null, usedUsd: 0, remainingUsd: null, tokens: 556141, blocked: false, priceKnown: true,
};

it.each([null, 0, -1])('omits the entire scale without a positive limit (%s)', limitUsd => {
  const summary = render(<BudgetSummary budget={{ ...example, limitUsd }} />);
  expect(summary.textContent).toContain('未设上限');
  expect(summary.textContent).toContain('556,141');
  expect(summary.textContent).not.toMatch(/%|实时统计|按用量估算/);
  expect(summary.querySelector('[role=progressbar], .budget-scale, .meter-ticks')).toBeNull();
});

it.each([
  [0, 0, 'brand'], [0.005, 0.5, 'brand'], [0.69, 69, 'brand'],
  [0.70, 70, 'warning'], [0.89, 89, 'warning'], [0.90, 90, 'error'], [1, 100, 'error'], [2, 100, 'error'],
] as const)('shows one continuous fill at $%s of $1', (usedUsd, percent, tone) => {
  const summary = render(<BudgetSummary budget={{ ...example, usedUsd, limitUsd: 1 }} />);
  const bar = summary.querySelector('[role=progressbar]')!;
  expect(bar.getAttribute('aria-valuenow')).toBe(String(percent));
  expect(bar.getAttribute('aria-valuetext')).toContain('上限 $1.00（' + (percent === 0.5 ? '<1' : percent) + '%）');
  expect(bar.getAttribute('data-tone')).toBe(tone);
  expect(bar.children).toHaveLength(1);
  expect(bar.querySelector('span')?.style.width).toBe(percent + '%');
});

it('labels the actual reset in the saved time zone and shows the spending scale in words', () => {
  const reset = Date.parse(example.resetsAt);
  const before = (minutes: number) => resetCountdown(example.resetsAt, reset - minutes * 60_000);
  expect(before(720)).toBe('12 小时后');
  expect(before(67)).toBe('1 小时 7 分钟后');
  expect(before(15)).toBe('15 分钟后');
  expect(before(0.5)).toBe('即将重置');
  expect(before(-1)).toBe('即将重置');
  const now = vi.spyOn(Date, 'now').mockReturnValue(reset - 72 * 60_000);
  try {
    const summary = render(<BudgetSummary budget={{ ...example, limitUsd: 10, usedUsd: 1.2 }} />);
    expect(summary.textContent).toContain('下次重置1 小时 12 分钟后00:00 · Asia/Shanghai');
    expect(summary.textContent).toContain('已用 $1.20 / 上限 $10.00（12%）');
  } finally { now.mockRestore(); }
});

afterEach(() => {
  sessionStorage.clear();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

it('explains an empty or too-small custom cap, blocks submission, and keeps the draft on a failed save', async () => {
  sessionStorage.setItem('kada-daily-budget', 'test-session');
  const fetch = vi.fn(async (_url: string, request: RequestInit) => request.method === 'POST'
    ? Response.json({ error: '保存失败' }, { status: 400 }) : Response.json(example));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(<DailyBudgetPage />));
    await act(async () => host.querySelector<HTMLButtonElement>('.segmented button:last-child')!.click());
    const input = host.querySelector<HTMLInputElement>('#budget-limit')!;
    const save = host.querySelector<HTMLButtonElement>('footer button[type=submit]')!;
    expect(input.value).toBe('');
    expect(input.form?.noValidate).toBe(true);
    expect(host.querySelector('[role=alert]')?.textContent).toContain('请输入大于 0 的美元金额');
    expect(save.disabled).toBe(true);
    await act(async () => input.form!.requestSubmit());
    expect(fetch).toHaveBeenCalledTimes(1);
    for (const value of ['0', '-1', '0.0000001', '0.000001']) {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      expect(save.disabled).toBe(value !== '0.000001');
    }
    expect(host.querySelector('#budget-limit-hint')).toBeNull();
    await act(async () => save.click());
    expect(toast.error).toHaveBeenCalledWith('保存失败');
    expect(input.value).toBe('0.000001');
    expect(save.disabled).toBe(false);
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});

it('previews each quick cap without saving and clears the draft on returning to unlimited', async () => {
  const budget: Budget = {
    day: '2026-12-14', timeZone: 'UTC', resetsAt: '2026-12-15T00:00:00Z',
    limitUsd: null, usedUsd: 1, remainingUsd: null, tokens: 12, blocked: false, priceKnown: true,
  };
  sessionStorage.setItem('kada-daily-budget', 'test-session');
  const fetch = vi.fn(async () => Response.json(budget));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(<DailyBudgetPage />));
    const options = Array.from(host.querySelectorAll<HTMLButtonElement>('[aria-label="快捷金额"] button'));
    expect(options.map(option => option.textContent)).toEqual(['不限', '$2', '$5', '$10', '$20', '自定义']);
    const choose = async (label: string) => {
      await act(async () => options.find(option => option.textContent === label)!.click());
      expect(options.filter(option => option.ariaPressed === 'true').map(option => option.textContent)).toEqual([label]);
    };
    expect(host.querySelector('footer, [role=switch], #budget-limit, #budget-zone')).toBeNull();
    for (const cap of [2, 5, 10, 20]) {
      await choose('$' + cap);
      expect(host.querySelector('#budget-limit')).toBeNull();
      expect(host.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')).toBe(String(100 / cap));
      expect(host.querySelector('#budget-remaining')?.textContent).toBe('今日剩余 $' + (cap - 1).toFixed(2));
      expect(host.textContent).toContain('限额预览');
      expect(host.querySelector('footer')?.textContent).toContain('尚未保存');
    }
    await choose('自定义');
    const input = host.querySelector<HTMLInputElement>('#budget-limit')!;
    await new Promise(requestAnimationFrame);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('20');
    await choose('不限');
    expect(host.querySelector('footer, #budget-limit, [role=progressbar]')).toBeNull();
    expect(host.textContent).not.toContain('限额预览');
    expect(fetch).toHaveBeenCalledTimes(1);
    await choose('$10');
    await act(async () => host.querySelector<HTMLButtonElement>('footer button[type=button]')!.click());
    expect(host.querySelector('footer, #budget-limit, [role=progressbar]')).toBeNull();
    expect(options[0]?.ariaPressed).toBe('true');
    expect(fetch).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});

it('saves only the selected cap, then disables it without losing the remembered amount', async () => {
  let budget: Budget = {
    day: '2026-12-14', timeZone: 'UTC', resetsAt: '2026-12-15T00:00:00Z',
    limitUsd: null, usedUsd: 0, remainingUsd: null, tokens: 0, blocked: false, priceKnown: true,
  };
  const writes: unknown[] = [];
  sessionStorage.setItem('kada-daily-budget', 'test-session');
  vi.stubGlobal('fetch', async (_url: string, request: RequestInit) => {
    if (request.method === 'POST') {
      const change = JSON.parse(String(request.body));
      writes.push(change);
      budget = { ...budget, ...change };
    }
    return Response.json(budget);
  });
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(<DailyBudgetPage />));
    const click = async (selector: string) => act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());
    await click('.segmented button:nth-child(4)');
    expect(writes).toHaveLength(0);
    await click('footer button[type=submit]');
    expect(host.textContent).toContain('预算已保存');
    expect(toast.success).toHaveBeenCalledWith('每日预算已保存');
    expect(host.querySelector('#budget-limit, .draft-status')).toBeNull();
    await click('.segmented button:first-child');
    expect(host.textContent).toContain('保存后取消限额');
    await click('footer button[type=submit]');
    expect(writes).toEqual([{ limitUsd: 10, timeZone: 'UTC' }, { limitUsd: null, timeZone: 'UTC' }]);
    expect(sessionStorage.getItem('kada.dailyBudget.lastLimit')).toBe('10');
    expect(host.querySelector('[role=progressbar], .draft-status')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
