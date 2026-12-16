import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { budgetPercent, BudgetProgress } from './SettingsPrimitives';

// Account-wide projection from DailyBudget.state() shared by the model and budget pages.
export type Budget = {
  limitUsd: number | null; timeZone: string; day: string; usedUsd: number; remainingUsd: number | null;
  tokens: number; resetsAt: string; priceKnown: boolean; blocked: boolean;
};

const cents = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const limits = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
const exact = new Intl.NumberFormat('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 12 });

export function CurrencyFigure({ value }: { value: number }) {
  const tiny = value > 0 && value < .01;
  const detail = '$' + exact.format(value);
  return <span className="currency-figure" title={detail}>
    {tiny ? '< $0.01' : '$' + cents.format(value)}
    {tiny && <small>实际 {detail}</small>}
  </span>;
}

// Refresh the account snapshot on minute boundaries and after a background tab wakes up.
// Abort an outstanding read when the user saves, so an older response cannot undo a write.
export function useBudgetUpdates(active: boolean, update: (next: Budget) => void) {
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    const refresh = async () => {
      clearTimeout(timer);
      if (document.hidden) return;
      try {
        const next = await api<Budget>('dailyBudget', 'state', 'GET', undefined, controller.signal);
        if (!controller.signal.aborted) update(next);
      } catch { /* Keep the last account snapshot if the connection is interrupted. */ }
      if (!controller.signal.aborted) schedule();
    };
    const schedule = () => { timer = setTimeout(refresh, 60_000 - Date.now() % 60_000); };
    schedule();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      controller.abort();
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [active, update]);
}

export function resetCountdown(resetsAt: string, now: number) {
  const minutes = Math.floor((Date.parse(resetsAt) - now) / 60_000);
  if (minutes < 1) return '即将重置';
  const hours = Math.floor(minutes / 60);
  return [hours && hours + ' 小时', minutes % 60 && minutes % 60 + ' 分钟'].filter(Boolean).join(' ') + '后';
}

function BudgetCountdown({ budget }: { budget: Budget }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 15_000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);
  const resetTime = new Intl.DateTimeFormat('zh-CN', {
    timeZone: budget.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(budget.resetsAt));
  return <>
    <time id="budget-reset" dateTime={budget.resetsAt}>{resetCountdown(budget.resetsAt, now)}</time>
    <small>{resetTime} · {budget.timeZone}</small>
  </>;
}

export function BudgetSummary({ budget, limit = budget.limitUsd }: { budget: Budget; limit?: number | null }) {
  const { usedUsd, priceKnown } = budget;
  const preview = limit !== budget.limitUsd;
  const percent = budgetPercent(usedUsd, limit);
  const cap = limit !== null && percent !== null ? '$' + limits.format(limit) : null;
  const used = usedUsd > 0 && usedUsd < .01 ? '< $0.01' : '$' + cents.format(usedUsd);
  const ratio = percent !== null && percent > 0 && percent < 1 ? '<1' : Math.floor(percent ?? 0);
  const label = `已用 ${used} / 上限 ${cap}（${ratio}%）`;
  const warning = budget.blocked ? '已达上限，新的模型任务已暂停'
    : percent === 100 ? (preview ? '保存后将暂停新的模型任务' : '今日花费已达上限')
    : percent !== null && percent >= 90 ? '接近上限' : '';
  return <div className="budget-summary">
    <dl className="budget-metrics">
      <div><dt>今日花费</dt>
        <dd id="budget-used"><CurrencyFigure value={usedUsd} />
          <small>{cap ? '/ ' + cap : '未设上限'}{preview && ' · 限额预览'}</small>
        </dd>
      </div>
      <div><dt>Token 用量</dt><dd id="budget-tokens">{budget.tokens.toLocaleString('zh-CN')}</dd></div>
      <div><dt>下次重置</dt><dd><BudgetCountdown budget={budget} /></dd></div>
    </dl>
    {percent !== null && limit !== null && <div className="budget-scale">
      <BudgetProgress percent={percent} label={label} />
      <div className="budget-scale-labels">
        <span>{label}</span>
        <span id="budget-remaining">今日剩余 ${limits.format(Math.max(0, limit - usedUsd))}</span>
      </div>
    </div>}
    {warning && <p className={percent === 100 || budget.blocked ? 'error' : 'warning'} role="status">{warning}</p>}
    {!priceKnown && <p className="warning" role="status">部分模型未定价，费用可能低估。</p>}
  </div>;
}

