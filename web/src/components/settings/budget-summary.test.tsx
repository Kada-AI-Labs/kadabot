// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { DailyBudgetPage } from '@/pages/DailyBudgetPage';
import { budgetCycle, CurrencyFigure, type Budget } from './BudgetSummary';
import { PrecisionMeter } from './SettingsPrimitives';

vi.mock('./SettingsShell', () => ({ useUnsavedChanges: vi.fn() }));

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

it('shows unrestricted spend without announcing a false zero percent', () => {
  const meter = render(<PrecisionMeter used={1} limit={null} />);
  expect(meter.textContent).toContain('不限');
  expect(meter.textContent).not.toContain('%');
  expect(meter.querySelector('[role=progressbar]')).toBeNull();
});

it.each([
  [0, 0, 'brand', 0], [0.005, 0.5, 'brand', 1], [0.25, 25, 'brand', 7],
  [0.8, 80, 'warning', 23], [1, 100, 'error', 28], [2, 100, 'error', 28],
] as const)('calibrates the bounded meter at $%s of $1', (used, percent, tone, lit) => {
  const meter = render(<PrecisionMeter used={used} limit={1} />);
  const bar = meter.querySelector('[role=progressbar]')!;
  expect(bar.getAttribute('aria-valuenow')).toBe(String(percent));
  expect(bar.getAttribute('aria-valuetext')).toBe('已用 ' + (percent === 0.5 ? '<1' : percent) + '%');
  expect(meter.firstElementChild?.getAttribute('data-tone')).toBe(tone);
  expect(bar.children).toHaveLength(28);
  expect(bar.querySelectorAll('i')).toHaveLength(lit);
});

it('warns at 80% even for a decimal cap', () => {
  const meter = render(<PrecisionMeter used={0.08} limit={0.10} />);
  expect(meter.textContent).toContain('已用 80%');
  expect(meter.firstElementChild?.getAttribute('data-tone')).toBe('warning');
});

it('clamps the 24-hour cycle while counting down to the actual reset', () => {
  const reset = '2026-12-15T00:00:00Z';
  const before = (minutes: number) => budgetCycle(reset, Date.parse(reset) - minutes * 60_000);
  expect(before(1500).elapsed).toBe(0);
  expect(before(720)).toEqual({ elapsed: 0.5, countdown: '还有 12 小时 0 分钟' });
  expect(before(67).countdown).toBe('还有 1 小时 7 分钟');
  expect(before(0.5).countdown).toBe('即将重置');
  expect(before(-1)).toEqual({ elapsed: 1, countdown: '即将重置' });
});

afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllGlobals();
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
