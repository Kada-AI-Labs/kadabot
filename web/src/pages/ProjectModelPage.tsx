// React adaptation of src/project-model-page.ts; same provider checks and project model API.
import { useEffect, useRef, useState } from 'react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { toast } from '@/components/ui/sonner';

import {
  PageLoad, SettingsEmptyState, SettingsPageHeader,
  SettingsSection, UnsavedFooterBar, useSettingsLinks,
} from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { ProviderDefinitions, ProviderMark } from '@/components/settings/ProviderMark';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { BudgetSummary, useBudgetUpdates, type Budget } from '@/components/settings/BudgetSummary';
import { api, canOpen, message, useRouteState } from '@/lib/api';

type Ref = { provider: string; modelId: string };
type ModelCheck = { status: 'available' | 'unavailable'; message?: string };
type Model = { id: string; name: string; check?: ModelCheck };
type State = { project: string; override: Ref | null; selected: Ref | null; providers: { id: string; name?: string; authentication: { configured: boolean }; models: Model[] }[] };
const key = (ref: Ref | null | undefined) => ref ? JSON.stringify([ref.provider, ref.modelId]) : '';

export default function ProjectModelPage() {
  const { data, setData, error } = useRouteState<State>('model');
  const { linkTo, notice } = useSettingsLinks();
  const [selection, setSelection] = useState<Ref | null>(null);
  const initialized = useRef(false), list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(''), [provider, setProvider] = useState('');
  const [pending, setPending] = useState<'check' | 'save' | 'reset' | null>(null);
  const [status, setStatus] = useState('');
  const [checking, setChecking] = useState('');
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
  const preview = data?.selected?.provider === 'local-test' && data.selected.modelId === 'scripted';
  const providerNames = new Map(data?.providers.map(p => [p.id, p.name || p.id]));
  const allModels = data?.providers.flatMap(provider => provider.models.map(model => ({ ...model, provider: provider.id, configured: provider.authentication.configured })))
    .filter(model => model.provider !== 'local-test' || model.id !== 'scripted')
    .sort((a, b) => Number(b.provider.startsWith('kada-custom-')) - Number(a.provider.startsWith('kada-custom-')) || Number(b.configured) - Number(a.configured)) ?? [];
  const catalog = allModels.filter(model => model.configured);
  const selected = allModels.find(model => key({ provider: model.provider, modelId: model.id }) === key(selection));
  const current = allModels.find(model => model.provider === data?.selected?.provider && model.id === data.selected.modelId);
  const availableCount = catalog.filter(model => model.check?.status === 'available').length;
  const dirty = Boolean(data && selection && key(selection) !== key(data.selected));
  useUnsavedChanges(dirty, busy);
  const normalized = query.trim().toLowerCase();
  const filtered = catalog.filter(model => (!provider || model.provider === provider) && `${providerNames.get(model.provider)} ${model.id} ${model.name}`.toLowerCase().includes(normalized));
  const providers = [...new Set(catalog.map(model => model.provider))];
  const showCatalog = catalog.length > 0;
  const showSearch = catalog.length > 5 || Boolean(query);
  const needsSetup = preview || (current ? !current.configured : catalog.length === 0);
  const showProvider = providers.length > 1 || Boolean(provider);
  const selectedIndex = filtered.findIndex(model => model === selected);
  const search = useRef<HTMLInputElement>(null);
  async function perform(action: 'check' | 'save' | 'reset', target = selection) {
    if (busy || action !== 'reset' && !target) return;
    setPending(action); setStatus('');
    const needsCheck = action === 'check' || (action === 'save' && selected?.check?.status !== 'available');
    if (needsCheck && target) {
      setChecking(key(target));
      if (action === 'save') setStatus('正在验证连接…');
    }
    try {
      const started = performance.now();
      const checked = needsCheck && target ? await api<ModelCheck>('model', 'check', 'POST', target) : undefined;
      const elapsed = Math.round(performance.now() - started);
      if (checked && target) setTiming({ model: key(target), ms: elapsed });
      if (checked && checked.status !== 'available') {
        setData(await api<State>('model', 'state'));
        throw new Error(checked.message || '连接检查失败');
      }
      if (action !== 'check') await api('model', 'model', action === 'reset' ? 'DELETE' : 'POST', action === 'reset' ? undefined : selection);
      const next = await api<State>('model', 'state'); setData(next);
      if (action === 'reset') setSelection(next.selected);
      if (action === 'check') {
        // The current model reports success in place, including the elapsed time.
        setStatus(key(target) === key(next.selected) ? '' : `检查通过 · ${elapsed} ms`);
      } else {
        const done = action === 'reset' ? '已恢复默认模型' : checked ? `模型已保存 · ${elapsed} ms` : '模型已保存';
        setStatus(done);
        toast.success(done);
      }
    } catch (error) {
      const text = message(error);
      setStatus(text);
      toast.error(text);
    }
    finally { setPending(null); setChecking(''); }
  }
  const connected = current?.check?.status === 'available';
  const checkButton = (target: Ref) => <Button variant="outline" disabled={busy}
    aria-busy={checking === key(target)} onClick={() => void perform('check', target)}>
    {checking === key(target) ? '检查中…' : '检查连接'}
  </Button>;
  const accounts = <Button nativeButton={false} render={<Link {...linkTo('modelLogin')} />}>接入模型供应商</Button>;
  return <div className="settings-page reading-page model-page"><ProviderDefinitions /><SettingsPageHeader title="模型与用量" />
    {!data ? <PageLoad error={error} /> : <>
    <SettingsSection title="当前默认模型">
      <div className="model-identity">
        {data.selected && !preview ? <ProviderMark provider={data.selected.provider} />
          : <span className="settings-icon-well"><KadaIcon name="model" size={20} /></span>}
        <div className="row-copy">
          <div className="model-name">
            <strong>{preview ? '本地示例模型' : current?.name || data.selected?.modelId || '尚未选择模型'}</strong>
            {data.selected && !preview && <span>{providerNames.get(data.selected.provider) ?? data.selected.provider}</span>}
          </div>
          {preview ? <p>仅供预览，接入供应商后可使用真实模型。</p>
            : !data.selected ? <p>{needsSetup ? '接入供应商后即可选择模型。' : '从下方列表选择模型。'}</p>
            : !current ? <p>此模型已不在可用列表中。</p>
            : !current.configured ? <p>尚未配置此供应商的账号。</p>
            : <p role="status" className="model-connection" data-state={current.check?.status}>
              {connected ? '连接正常' : current.check ? '连接失败' : '未检查'}
              {connected && timing?.model === key(data.selected) && ' · ' + timing.ms + ' ms'}
              {!connected && current.check?.message && ' · ' + current.check.message}
            </p>}
        </div>
        <div className="action-row">
          {data.override && <Button variant="outline" disabled={busy} onClick={() => void perform('reset')}>
            {pending === 'reset' ? '切换中…' : '使用默认模型'}
          </Button>}
          {current?.configured && data.selected && checkButton(data.selected)}
          {needsSetup && accounts}
        </div>
      </div>
    </SettingsSection>
    <SettingsSection title="今日用量与预算" className="usage-section"
      action={<Link className="bento-link" {...linkTo('dailyBudget')}>设置预算上限<ArrowRight aria-hidden="true" /></Link>}>
      {budget ? <BudgetSummary budget={budget} /> : <p className="caption">本机各项目共用每日预算。</p>}
    </SettingsSection>
    {notice && <p className="settings-access-notice" role="status">{notice}</p>}
    {dirty && selection && !selected?.configured && <SettingsSection title="需要接入供应商">
      <div className="setting-row current-model">
        <ProviderMark provider={selection.provider} />
        <div className="row-copy"><strong>{selected?.name || selection.modelId}</strong><small>{providerNames.get(selection.provider)} · 尚未配置账号或密钥</small></div>
        <div className="action-row">{accounts}</div>
      </div>
    </SettingsSection>}
    {showCatalog && <SettingsSection title="可用模型">
      {(showSearch || showProvider || availableCount > 0) && <div className="list-toolbar">
        {showSearch && <ListSearchInput inputRef={search} query={query} setQuery={setQuery} disabled={busy} label="搜索模型" placeholder="搜索模型…" />}
        {showProvider && <SettingsFilterSelect value={provider} onChange={setProvider} disabled={busy} label="按供应商筛选" options={[{ value: '', label: '全部供应商' }, ...providers.map(id => ({ value: id, label: providerNames.get(id) ?? id }))]} />}
        <small className="tabular-nums">{normalized || provider ? '匹配 ' + filtered.length : availableCount > 0 ? '已验证 ' + availableCount + ' / ' + catalog.length : '共 ' + catalog.length + ' 个可用模型'}</small>
      </div>}
      <div ref={list} className="model-catalog" role="listbox" aria-label="模型" onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        const buttons = [...(list.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : event.key === 'ArrowDown' ? Math.min(index + 1, buttons.length - 1) : event.key === 'ArrowUp' ? Math.max(0, index - 1) : undefined;
        if (next !== undefined) { event.preventDefault(); buttons[next]?.focus(); }
      }}>{filtered.map((model, index) => { const ref = { provider: model.provider, modelId: model.id }, active = key(selection) === key(ref);
        return <button key={key(ref)} role="option" type="button" className="model-option" aria-selected={active} disabled={busy} tabIndex={index === Math.max(0, selectedIndex) ? 0 : -1} onClick={() => { setSelection(ref); setStatus(''); }}><ProviderMark provider={model.provider} /><span className="row-copy"><strong>{model.name || model.id}</strong><small>{providerNames.get(model.provider)}{model.name !== model.id && <> · {model.id}</>}{model.check?.status === 'available' && ' · 已验证'}</small></span><Check className={active ? 'selected-tick' : 'invisible'} /></button>;
      })}</div>
      {!filtered.length && <SettingsEmptyState icon="model" title="没有匹配的模型" action={<Button variant="ghost" onClick={() => {
        setQuery(''); setProvider(''); search.current?.focus();
      }}>清除筛选</Button>} />}
    </SettingsSection>}
    <UnsavedFooterBar dirty={dirty} busy={pending === 'save'} status={status} onSave={() => void perform('save')}
      onDiscard={() => { setSelection(data.selected); setStatus(''); }} disabled={busy || !selected?.configured}
      label={selected?.check?.status === 'available' ? '保存模型' : '验证并保存'} />
    </>}
  </div>;
}
