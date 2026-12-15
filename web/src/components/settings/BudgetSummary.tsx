import { useEffect, useState } from 'react';
import { ChevronDown, Globe2, Timer } from 'lucide-react';
import { api } from '@/lib/api';
import { budgetPercent, PrecisionMeter } from './SettingsPrimitives';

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
  const [dollars, fraction] = cents.format(tiny ? .01 : value).split('.');
  const detail = '$' + exact.format(value);
  return <span className="currency-figure" title={detail}>
    <span className="currency-digits">
      <span className="currency-symbol">{tiny && '< '}$</span>
      <strong>{dollars}</strong><span className="currency-cents">.{fraction}</span>
    </span>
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

export function budgetCycle(resetsAt: string, now: number) {
  const remaining = new Date(resetsAt).getTime() - now;
  const elapsed = Math.max(0, Math.min(1, 1 - remaining / 86_400_000));
  const minutes = Math.floor(remaining / 60_000);
  const countdown = minutes < 1 ? '即将重置' : `还有 ${Math.floor(minutes / 60)} 小时 ${minutes % 60} 分钟`;
  return { elapsed, countdown };
}

function useCycle(resetsAt: string) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 15_000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);
  return budgetCycle(resetsAt, now);
}

export function BudgetCountdown({ budget }: { budget: Budget }) {
  const { countdown } = useCycle(budget.resetsAt);
  return <time dateTime={budget.resetsAt} title={budget.timeZone}>{countdown}</time>;
}

export function BudgetCycleCard({ budget, zone, disabled, onEditZone }: {
  budget: Budget; zone: string; disabled: boolean; onEditZone: () => void;
}) {
  const { elapsed, countdown } = useCycle(budget.resetsAt);
  return <article className="bento-card hero-instrument budget-cycle">
    <div className="bento-label"><h2>Token 用量</h2><time className="day-badge" dateTime={budget.day}>{budget.day}</time></div>
    <div className="token-figure"><strong id="budget-tokens">{budget.tokens.toLocaleString('zh-CN')}</strong> tokens</div>
    <div className="instrument-tray cycle-tray">
      <div className="cycle-caption"><Timer size={15} />重置周期{zone !== budget.timeZone && ' · ' + budget.timeZone}</div>
      <time id="budget-reset" dateTime={budget.resetsAt}>{countdown}</time>
      <div className="cycle-track" aria-hidden="true"><span style={{ width: elapsed * 100 + '%' }} /></div>
      <div className="meter-scale"><span>00:00</span><span>24:00</span></div>
    </div>
    <div className="bento-foot">
      <span>{zone === budget.timeZone ? '当前时区' : '待保存时区'}</span>
      <button type="button" className="zone-chip" disabled={disabled} onClick={onEditZone} aria-haspopup="dialog" aria-label={'修改重置时区，已选 ' + zone}>
        <Globe2 size={14} />{zone}<ChevronDown size={14} />
      </button>
    </div>
  </article>;
}

export function BudgetSummary({ budget, compact = false, limit = budget.limitUsd }: {
  budget: Budget; compact?: boolean; limit?: number | null;
}) {
  const { usedUsd, priceKnown } = budget;
  const preview = limit !== budget.limitUsd;
  const percent = budgetPercent(usedUsd, limit);
  const reached = percent === 100;
  const near = percent !== null && percent >= 80;
  const remaining = limit === null ? null : Math.max(0, limit - usedUsd);
  const warning = budget.blocked ? '已达上限，新的模型任务已暂停'
    : reached ? '保存后将暂停新的模型任务' : near ? '接近上限' : '';
  return <>
    <div className="bento-label">
      <h2>{compact ? '今日预算' : '今日支出'}</h2>
      <span className="binding-state" data-state={reached ? 'error' : near ? 'warn' : limit === null ? 'live' : 'ready'}>
        {preview ? '限额预览' : reached ? '已达上限' : limit === null ? '实时统计' : '限额保护中'}
      </span>
    </div>
    <div className="budget-figures">
      <div id="budget-used"><CurrencyFigure value={usedUsd} /></div>
      <span className="budget-cap">{limit === null ? '未设上限' : '/ $' + limits.format(limit)}</span>
    </div>
    <div className="instrument-tray">
      <PrecisionMeter used={usedUsd} limit={limit} compact={compact} />
      {!compact && remaining !== null && <div id="budget-remaining">今日剩余 ${limits.format(remaining)}</div>}
      {!compact && <p className="budget-estimate">Pi 估算，仅供参考。实际费用以账单为准。</p>}
    </div>
    {warning && <p className={reached || budget.blocked ? 'error' : 'warning'} role="status">{warning}</p>}
    {!priceKnown && <p className="warning" role="status">部分模型未定价，费用可能低估。</p>}
  </>;
}
