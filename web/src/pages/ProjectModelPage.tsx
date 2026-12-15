// React adaptation of src/project-model-page.ts; same provider checks and project model API.
import { useEffect, useRef, useState } from 'react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ArrowRight, Check, Activity, ChevronsUpDown, Signal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';

import {
  PageLoad, SettingsEmptyState, SettingsActionGrid, SettingsBentoRow, SettingsSlideDrawer, SettingsPageHeader,
  SettingsSection, UnsavedFooterBar, useSettingsLinks,
} from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { ProviderDefinitions, ProviderMark } from '@/components/settings/ProviderMark';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { BudgetCountdown, BudgetSummary, useBudgetUpdates, type Budget } from '@/components/settings/BudgetSummary';
import { api, canOpen, message, useRouteState } from '@/lib/api';

type Ref = { provider: string; modelId: string };
type ModelCheck = { status: 'available' | 'unavailable'; message?: string };
type Model = { id: string; name: string; check?: ModelCheck };
type State = { project: string; override: Ref | null; selected: Ref | null; providers: { id: string; authentication: { configured: boolean }; models: Model[] }[] };
const key = (ref: Ref | null | undefined) => ref ? JSON.stringify([ref.provider, ref.modelId]) : '';

export default function ProjectModelPage() {
  const { data, setData, error } = useRouteState<State>('model');
  const { linkTo, notice } = useSettingsLinks();
  const [selection, setSelection] = useState<Ref | null>(null);
  const initialized = useRef(false), list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(''), [provider, setProvider] = useState('');
  const [pending, setPending] = useState<'check' | 'save' | 'reset' | null>(null);
  const [status, setStatus] = useState('');
  const [details, setDetails] = useState(false);
  const [timing, setTiming] = useState<{ model: string; ms: number }>();
  const [budget, setBudget] = useState<Budget>();
  useEffect(() => {
    if (!canOpen('dailyBudget')) return;
    let active = true;
    void api<Budget>('dailyBudget', 'state').then(value => {
      if (active) setBudget(value);
    }).catch(() => { /* Account-wide usage is optional on a project-only link. */ });
    return () => { active = false; };
  }, []);
  useBudgetUpdates(!!budget, setBudget);
  const busy = pending !== null;
  useProject(data?.project);
  useEffect(() => {
    if (!data || initialized.current) return;
    // Merely visiting the catalog must not create a draft or a leave-page warning.
    setSelection(data.selected);
    initialized.current = true;
  }, [data]);
  const catalog = data?.providers.flatMap(provider => provider.models.map(model => ({ ...model, provider: provider.id, configured: provider.authentication.configured })))
    .sort((a, b) => Number(b.configured) - Number(a.configured)) ?? [];
  const selected = catalog.find(model => key({ provider: model.provider, modelId: model.id }) === key(selection));
  const current = catalog.find(model => model.provider === data?.selected?.provider && model.id === data.selected.modelId);
  const availableCount = catalog.filter(model => model.check?.status === 'available').length;
  const dirty = Boolean(data && selection && key(selection) !== key(data.selected));
  useUnsavedChanges(dirty, busy);
  const normalized = query.trim().toLowerCase();
  const filtered = catalog.filter(model => (!provider || model.provider === provider) && `${model.provider} ${model.id} ${model.name}`.toLowerCase().includes(normalized));
  const providers = data?.providers.filter(item => item.models.length) ?? [];
  const showCatalog = catalog.length > 1 || (catalog.length === 1 && (!selected || dirty));
  const showSearch = catalog.length > 5 || Boolean(query);
  const showProvider = providers.length > 1 || Boolean(provider);
  const selectedIndex = filtered.findIndex(model => model === selected);
  const search = useRef<HTMLInputElement>(null);
  async function perform(action: 'check' | 'save' | 'reset', target = selection) {
    if (busy || action !== 'reset' && !target) return;
    setPending(action); setStatus('');
    try {
      const started = performance.now();
      const checked = action === 'check' ? await api<ModelCheck>('model', 'check', 'POST', target) : undefined;
      const elapsed = Math.round(performance.now() - started);
      if (checked) setTiming({ model: key(target), ms: elapsed });
      if (action !== 'check') await api('model', 'model', action === 'reset' ? 'DELETE' : 'POST', action === 'reset' ? undefined : selection);
      const next = await api<State>('model', 'state'); setData(next);
      if (action === 'reset') setSelection(next.selected);
      if (checked && checked.status !== 'available') throw new Error(checked.message || '连接检查失败');
      if (action === 'check') {
        // The current model reports success in place, including the elapsed time.
        setStatus(key(target) === key(next.selected) ? '' : `检查通过 · ${elapsed} ms`);
      } else setStatus(action === 'reset' ? '已恢复默认模型' : '模型已保存');
    } catch (error) { setStatus(message(error)); }
    finally { setPending(null); }
  }
  const connected = current?.check?.status === 'available';
  const checkButton = (target: Ref | null, hero = false) => <Button variant={hero ? 'ghost' : 'outline'} disabled={busy || !target}
    aria-busy={pending === 'check'} onClick={() => void perform('check', target)}>
    <Activity />{pending === 'check' ? '检查中…' : hero ? '测速检查' : '检查连接'}
  </Button>;
  const switchModel = () => {
    if (!showCatalog) { setDetails(true); return; }
    const control = search.current ?? list.current?.querySelector<HTMLButtonElement>('[tabindex="0"]');
    if (!control) { setProvider(''); setQuery(''); }
    control?.focus();
    control?.scrollIntoView({ block: 'nearest' });
  };
  const accounts = <Button variant="outline" nativeButton={false} render={<Link {...linkTo('modelLogin')} />}>账号与密钥</Button>;
  return <div className="settings-page reading-page model-page"><ProviderDefinitions /><SettingsPageHeader title="模型与用量" />
    {!data ? <PageLoad error={error} /> : <>
    <SettingsBentoRow label="项目模型概览">
      <article className="bento-card hero-instrument model-hero">
        <div className="bento-label">
          <h2>当前默认模型</h2>
          <span className="binding-state signal-status" role="status" data-state={connected ? 'ready' : current?.check ? 'error' : 'idle'}>
            <Signal size={15} aria-hidden="true" />{connected ? '连接正常' : current?.check ? '连接失败' : '待检查'}
            {timing && timing.model === key(data.selected) && ' · ' + timing.ms + ' ms'}
          </span>
        </div>
        <div className="model-identity">
          {data.selected ? <ProviderMark provider={data.selected.provider} /> : <KadaIcon name="model" />}
          <strong className="bento-title">{data.selected?.modelId || '未设置'}</strong>
          {data.selected && <code>{data.selected.provider}</code>}
        </div>
        {data.selected && !current && <p className="caption">该模型不在可用列表中。</p>}
        {current && !current.configured && <p className="caption">尚未登录该供应商。</p>}
        <div className="bento-foot">
          {catalog.length > 0 ? <Button disabled={busy} onClick={switchModel}><ChevronsUpDown />切换模型</Button> : accounts}
          {checkButton(current ? data.selected : null, true)}
        </div>
      </article>
      <article className="bento-card hero-instrument compact-budget">
        {budget ? <BudgetSummary budget={budget} compact /> : <>
          <h2 className="bento-label">今日预算</h2>
          <strong className="bento-title">每日支出与限额</strong>
          <p className="caption">本机各项目共用每日限额</p>
        </>}
        <div className="bento-foot">
          {budget && <div className="usage-reset"><span>{budget.tokens.toLocaleString('zh-CN')} tokens</span><BudgetCountdown budget={budget} /></div>}
          <Link className="bento-link" {...linkTo('dailyBudget')}>管理预算<ArrowRight /></Link>
        </div>
      </article>
    </SettingsBentoRow>
    {notice && <p className="settings-access-notice" role="status">{notice}</p>}
    {dirty && selection && <SettingsSection title="已选模型">
      <div className="setting-row current-model">
        <ProviderMark provider={selection.provider} />
        <div className="row-copy"><strong>{selected?.name || selection.modelId}</strong><small>{selection.provider}</small></div>
        <div className="action-row">{checkButton(selection)}</div>
      </div>
      {selected && !selected.configured && <div className="action-row model-login-hint"><p className="caption">尚未登录该供应商。</p>{accounts}</div>}
      {selected?.configured && selected.check?.status !== 'available' && <p className="caption section-note">检查连接通过后才能保存。</p>}
    </SettingsSection>}
    {showCatalog && <SettingsSection title="可用模型">
      {(showSearch || showProvider) && <div className="list-toolbar">
        {showSearch && <ListSearchInput inputRef={search} query={query} setQuery={setQuery} disabled={busy} label="搜索模型" placeholder="搜索模型…" />}
        {showProvider && <SettingsFilterSelect value={provider} onChange={setProvider} disabled={busy} label="按供应商筛选" options={[{ value: '', label: '全部供应商' }, ...providers.map(item => ({ value: item.id, label: item.id }))]} />}
        <small className="tabular-nums">{normalized || provider ? '匹配 ' + filtered.length : '已通过检查 ' + availableCount + ' / ' + catalog.length}</small>
      </div>}
      <div ref={list} className="model-catalog" role="listbox" aria-label="模型" onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        const buttons = [...(list.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : event.key === 'ArrowDown' ? Math.min(index + 1, buttons.length - 1) : event.key === 'ArrowUp' ? Math.max(0, index - 1) : undefined;
        if (next !== undefined) { event.preventDefault(); buttons[next]?.focus(); }
      }}>{filtered.map((model, index) => { const ref = { provider: model.provider, modelId: model.id }, active = key(selection) === key(ref);
        return <button key={key(ref)} role="option" type="button" className="model-option" aria-selected={active} disabled={busy} tabIndex={index === Math.max(0, selectedIndex) ? 0 : -1} onClick={() => { setSelection(ref); setStatus(''); }}><ProviderMark provider={model.provider} /><span className="row-copy"><strong>{model.name || model.id}</strong><small>{model.provider}{model.name !== model.id && <> · {model.id}</>} · {model.configured ? model.check?.status === 'available' ? '检查通过' : '已配置账号' : '未配置凭据'}</small></span><Check className={active ? 'selected-tick' : 'invisible'} /></button>;
      })}</div>
      {!filtered.length && <SettingsEmptyState icon="model" title="没有匹配的模型" action={<Button variant="ghost" onClick={() => {
        setQuery(''); setProvider(''); search.current?.focus();
      }}>清除筛选</Button>} />}
    </SettingsSection>}
    <SettingsActionGrid title="模型与供应商">
      <button className="settings-action-card horizontal" type="button" onClick={() => setDetails(true)} aria-haspopup="dialog" aria-expanded={details}>
        <span className="settings-icon-well"><KadaIcon name="model" size={18} /></span>模型详情<ArrowRight className="card-arrow" />
      </button>
      <Link className="settings-action-card horizontal" {...linkTo('modelLogin')}>
        <span className="settings-icon-well"><KadaIcon name="modelLogin" size={18} /></span>接入供应商<ArrowRight className="card-arrow" />
      </Link>
      <Link className="settings-action-card horizontal" {...linkTo('dailyBudget')}>
        <span className="settings-icon-well"><KadaIcon name="dailyBudget" size={18} /></span>每日预算<ArrowRight className="card-arrow" />
      </Link>
    </SettingsActionGrid>
    <SettingsSlideDrawer open={details} onOpenChange={setDetails} title="模型详情" footer={<>
      {current && checkButton(data.selected)}
      {data.override && <Button variant="outline" disabled={busy} onClick={() => void perform('reset')}>
        {pending === 'reset' ? '切换中…' : '使用默认模型'}
      </Button>}
      {(!current?.configured || catalog.length === 1) && accounts}
    </>}>
      <div className="model-details">
        <strong className="bento-title">{current?.name || data.selected?.modelId || '暂无可用模型'}</strong>
        {data.selected && <code>{data.selected.provider} / {data.selected.modelId}</code>}
        <p className="caption">共 {catalog.length} 个模型，{availableCount} 个已通过检查</p>
        {catalog.length === 1 && <p className="caption">当前仅有一个模型。可在「账号与密钥」接入其他供应商。</p>}
        {current?.check?.message && <p>{current.check.message}</p>}
        <p role="status">{status || (connected && timing?.model === key(data.selected) ? `连接正常 · ${timing.ms} ms` : '')}</p>
        {notice && <p role="status" className="settings-access-notice">{notice}</p>}
      </div>
    </SettingsSlideDrawer>
    <UnsavedFooterBar dirty={dirty} busy={pending === 'save'} status={status} onSave={() => void perform('save')} disabled={busy || selected?.check?.status !== 'available'} label="保存模型" />
    </>}
  </div>;
}
