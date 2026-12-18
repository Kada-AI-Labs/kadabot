import { useRef, useState } from 'react';
import { api, message, useRouteState } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/sonner';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { PageLoad, SegmentedControl, SettingsSection, SettingRow, SettingsPageHeader, SettingsSlideDrawer, UnsavedFooterBar } from '@/components/settings/SettingsPrimitives';
import { useUnsavedChanges } from '@/components/settings/SettingsShell';
import { BudgetSummary, useBudgetUpdates, type Budget } from '@/components/settings/BudgetSummary';

const presets = ['2', '5', '10', '20'];
type Draft = { limit: string; zone: string; autoPause: boolean };
// The API stores null when the limit is off. Remember only the amount, never the enabled state.
const lastLimitKey = 'kada.dailyBudget.lastLimit';
const draftOf = (state: Budget): Draft => ({
  limit: state.limitUsd === null ? sessionStorage.getItem(lastLimitKey) ?? '' : String(state.limitUsd),
  zone: state.timeZone,
  autoPause: state.limitUsd !== null,
});
const zones = [...new Set(['UTC', Intl.DateTimeFormat().resolvedOptions().timeZone, ...Intl.supportedValuesOf('timeZone')])];

function ZonePicker({ budget, value, onSelect, onClose }: {
  budget: Budget; value: string; onSelect: (zone: string) => void; onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const search = query.trim().replaceAll(' ', '_').toLowerCase();
  const choices = [value, ...zones.filter(zone => zone !== value)].filter(zone => zone.toLowerCase().includes(search));
  // Some valid IANA aliases (e.g. US/Eastern) are absent from supportedValuesOf.
  if (search && !choices.some(zone => zone.toLowerCase() === search)) {
    try {
      const zone = new Intl.DateTimeFormat('en', { timeZone: query.trim() }).resolvedOptions().timeZone;
      if (!choices.includes(zone)) choices.unshift(zone);
    } catch { /* A partial query is still useful for filtering. */ }
  }
  const nextReset = new Intl.DateTimeFormat('zh-CN', {
    timeZone: budget.timeZone, month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(budget.resetsAt));
  return <SettingsSlideDrawer title="重置时区" open onOpenChange={open => { if (!open) onClose(); }}
    footer={<p className="caption">每天按所选时区的当地零点重置，保存预算后生效。</p>}>
    <div className="zone-search">
      <label htmlFor="budget-zone">搜索 IANA 时区</label>
      <Input data-drawer-focus id="budget-zone" type="search" autoComplete="off" placeholder="Asia/Shanghai"
        maxLength={128} value={query} onChange={event => setQuery(event.target.value)} />
      <p className="caption">下次重置 · {nextReset}（{budget.timeZone}）</p>
    </div>
    <div className="zone-options" role="group" aria-label="可用时区">
      {choices.map(zone => <button type="button" key={zone} aria-pressed={zone === value} onClick={() => onSelect(zone)}>
        {zone}{zone === value && <Check aria-hidden="true" />}
      </button>)}
      {!choices.length && <p role="status" className="caption">没有匹配的时区，请输入城市名或 IANA 时区。</p>}
    </div>
  </SettingsSlideDrawer>;
}

export function capSelection(value: string): Partial<Draft> {
  if (value === 'unlimited') return { autoPause: false };
  return value === 'custom' ? { autoPause: true } : { autoPause: true, limit: value };
}

export function DailyBudgetPage() {
  const { data, setData, error } = useRouteState<Budget>('dailyBudget');
  const [edits, setDraft] = useState<Draft>(), [busy, setBusy] = useState(false), [status, setStatus] = useState('');
  useBudgetUpdates(!!data && !busy, setData);
  const draft = edits ?? (data && draftOf(data));
  const [editingZone, setEditingZone] = useState(false);
  const [custom, setCustom] = useState(false);
  const amount = useRef<HTMLInputElement>(null);
  const parsedLimit = Number(draft?.limit);
  const invalidLimit = Boolean(draft?.autoPause &&
    (!draft.limit.trim() || !Number.isFinite(parsedLimit) || parsedLimit < 0.000001));
  const dirty = Boolean(data && draft && (draft.zone !== data.timeZone ||
    draft.autoPause !== (data.limitUsd !== null) ||
    (draft.autoPause && parsedLimit !== data.limitUsd)));
  useUnsavedChanges(dirty, busy);
  function patch(value: Partial<Draft>) { if (draft) setDraft({ ...draft, ...value }); setStatus(''); }
  function focusAmount() {
    amount.current?.focus();
    amount.current?.select();
  }
  async function save() {
    if (!draft || !dirty || busy || invalidLimit) return;
    try { new Intl.DateTimeFormat('en', { timeZone: draft.zone }); }
    catch {
      const text = '请使用有效的 IANA 时区，例如 Asia/Shanghai。';
      setStatus(text); toast.error(text); return;
    }
    setBusy(true); setStatus('');
    try {
      const saved = await api<Budget>('dailyBudget', 'save', 'POST', { limitUsd: draft.autoPause ? parsedLimit : null, timeZone: draft.zone });
      const remembered = saved.limitUsd ?? (parsedLimit || data?.limitUsd);
      if (remembered && Number.isFinite(remembered) && remembered >= 0.000001) {
        sessionStorage.setItem(lastLimitKey, String(remembered));
      }
      setData(saved); setDraft(undefined); setCustom(false); setStatus('预算已保存');
      toast.success('每日预算已保存');
    } catch (error) { setStatus(message(error)); toast.error(message(error)); }
    finally { setBusy(false); }
  }
  const selected = !draft?.autoPause ? 'unlimited' : custom || !presets.includes(draft.limit) ? 'custom' : draft.limit;
  const limit = !draft?.autoPause ? null : invalidLimit ? data?.limitUsd : parsedLimit;

  return <div className="settings-page reading-page budget-page"><SettingsPageHeader title="模型与用量" />
    {!data || !draft ? <PageLoad error={error} /> :
    <><form id="budget-form" noValidate onSubmit={event => { event.preventDefault(); void save(); }}>
      <SettingsSection title="今日用量与预算" description="费用由 Pi 估算，实际金额以供应商账单为准。">
        <BudgetSummary budget={data} limit={limit} />
      </SettingsSection>
      <SettingsSection title="每日限额">
        <div className="budget-limit-controls">
          <SegmentedControl label="快捷金额" value={selected} disabled={busy}
            options={[{ value: 'unlimited', label: '不限' }, ...presets.map(value => ({ value, label: '$' + value })), { value: 'custom', label: '自定义' }]}
            onChange={value => {
              setCustom(value === 'custom');
              patch(capSelection(value));
              if (value === 'custom') requestAnimationFrame(focusAmount);
            }} />
          {selected === 'custom' && <div className="cap-entry">
            <label htmlFor="budget-limit">每日上限</label>
            <div className="currency-input"><span id="budget-currency">USD</span>
              <Input ref={amount} id="budget-limit" aria-invalid={invalidLimit}
                aria-describedby={invalidLimit ? 'budget-currency budget-limit-hint' : 'budget-currency'}
                type="number" inputMode="decimal" min="0.000001" step="any"
                disabled={busy} required placeholder="金额" value={draft.limit}
                onChange={event => { setCustom(true); patch({ limit: event.target.value }); }} />
            </div>
            {invalidLimit && <small className="error w-full text-right" id="budget-limit-hint" role="alert">
              请输入大于 0 的美元金额（最低 0.000001）。
            </small>}
          </div>}
          <p className="caption">{!draft.autoPause && data.limitUsd !== null
            ? '保存后取消限额，任务不再因超支暂停。'
            : '本机各项目共用限额，达到上限后暂停新的模型任务。'}</p>
        </div>
        <SettingRow label="重置时区" description={draft.zone === data.timeZone ? '当地时间零点重置。' : '保存后按新时区重置。'}>
          <button type="button" className="zone-chip" disabled={busy} onClick={() => setEditingZone(true)}
            aria-haspopup="dialog" aria-label={'修改重置时区，已选 ' + draft.zone}>
            <Globe2 size={15} />{draft.zone}<ChevronDown size={14} />
          </button>
        </SettingRow>
      </SettingsSection>
      <UnsavedFooterBar dirty={dirty} busy={busy} disabled={invalidLimit} status={status} form="budget-form"
        onDiscard={() => { setDraft(undefined); setCustom(false); setStatus(''); }} />
    </form>
    {editingZone && <ZonePicker budget={data} value={draft.zone} onClose={() => setEditingZone(false)}
      onSelect={zone => { patch({ zone }); setEditingZone(false); }} />}
    </>}
  </div>;
}
