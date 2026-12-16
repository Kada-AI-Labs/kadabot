import { ListChecks, Radio, SlidersHorizontal, X } from 'lucide-react';
// Declarative adaptation of src/subscription-page.ts; fixed Apache-2.0/MIT sources in BATCH4-SOURCES.json.
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CopyActionButton, GuidedEmptyCanvas, PageLoad, SettingsGuideCard, SettingsGuideGrid, SettingsEmptyState, SettingsPageHeader, SettingsSection, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { ConfigReference, SetupDrawer } from '@/components/settings/SetupInstructions';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useSettings, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, ApiError, message, useRouteState } from '@/lib/api';
import '@/components/settings/automation.css';

type Spec = { routineId: string; routineRevision: number; toolkit: string; slug: string; connectedAccountId: string; config: Record<string, unknown>; fields: Record<string, string>; payloadFilter?: Record<string, string> };
type Subscription = { id: string; name: string; revision: number; enabled: boolean; deleted: boolean; currentBroker: boolean; state: string; problem?: string; spec: Spec; remoteId?: string; creating: boolean; received: number; filtered: number; lastEventAt?: number };
type Rule = { id: string; revision: number; status: string; objective: string; action: string; budget?: { maxEstimatedCostUsd: number; maxDurationMs: number }; assistant?: { id: string; revision: number }; lastOccurrence?: unknown };
type State = { workspace: string; configured: boolean; source: string | null; callbackUrl?: string; problem?: string; subscriptions: Subscription[]; rules: Rule[]; assistants: { id: string; revision: number; name: string }[] };
type Intent = { confirmedId?: string; kind: 'rule' | 'subscription'; path: string; body: Record<string, unknown> & { requestId: string }; title: string };
type Inventory = { remoteError?: string; usage: { eventsToday: number | null }; limits: { eventsPerDay: number | null }; unbound?: unknown[]; triggers: { triggerId: string; toolkit: string; slug: string; connectedAccountId: string; bindingHash: string; remote?: { state: string; config?: Record<string, unknown> } }[] };
type EventType = { event: string; name: string; description: string; delivery: string; configFields: { name: string; type: string; required: boolean; default?: unknown; description?: string }[]; filterFields: string[] };
type CatalogEntry = { connection?: { status: string; accounts: { id: string; alias?: string; status: string }[] }; types?: EventType[]; error?: string };
type Mode = { kind: 'idle' } | { kind: 'rule' } | { kind: 'edit'; row?: Subscription; ruleId?: string } | { kind: 'detail'; row: Subscription } | { kind: 'inventory'; row?: Subscription; inventory: Inventory };
const statuses: Record<string, string> = { pending: '等待维护', active: '接收中', paused: '已暂停', unknown: '登记结果未知', outdated: '任务版本已变化', reconnect: '需要重新连接账户', removed: '已撤销', error: '需要处理' };
function object(text: FormDataEntryValue | null): Record<string, unknown> { const value: unknown = JSON.parse(String(text || '{}')); if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('请填写 JSON 对象。'); return Object.fromEntries(Object.entries(value)); }
function strings(text: FormDataEntryValue | null) { return Object.fromEntries(Object.entries(object(text)).map(([key, value]) => { if (typeof value !== 'string') throw new Error('字段路径与过滤值必须是字符串。'); return [key, value]; })); }
function matchesResult(intent: Intent, id: string) {
  if (intent.kind === 'rule') return id === 'app-event-' + intent.body.requestId;
  const target = intent.path.split('/')[2] ?? intent.body.id;
  return /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) && (!target || id === target);
}
function restoreIntent(key: string): { intent: Intent | null; error: string } {
  try {
    const raw = sessionStorage.getItem(key); if (!raw) return { intent: null, error: '' };
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || !('kind' in value) || value.kind !== 'rule' && value.kind !== 'subscription' || !('path' in value) || typeof value.path !== 'string' || !('title' in value) || typeof value.title !== 'string' || !('body' in value) || !value.body || typeof value.body !== 'object' || !('requestId' in value.body) || typeof value.body.requestId !== 'string' || (value.kind === 'rule' ? value.path !== '/rules' : !/^\/subscriptions(?:\/[a-f0-9-]{36}\/(?:adopt|remove|enabled))?$/.test(value.path))) throw new Error('无法读取待确认的操作。记录已保留，新的提交已暂停。');
    const intent: Intent = { kind: value.kind, path: value.path, title: value.title, body: { ...value.body, requestId: value.body.requestId } };
    if ('confirmedId' in value) {
      if (typeof value.confirmedId !== 'string' || !matchesResult(intent, value.confirmedId))
        throw new Error('保存记录不匹配，已暂停新提交。');
      intent.confirmedId = value.confirmedId;
    }
    return { intent, error: '' };
  } catch (error) { return { intent: null, error: message(error) }; }
}
export default function AppSubscriptionsPage() {
  const { data, error, reload } = useRouteState<State>('subscriptions');
  return data ? <Subscriptions data={data} reload={reload} /> : <div className="settings-page reading-page"><SettingsPageHeader title="应用事件" /><PageLoad error={error} /></div>;
}
function Subscriptions({ data, reload }: { data: State; reload: () => Promise<State> }) {
  const storageKey = 'kada-subscription-intent:' + data.workspace;
  const [restored] = useState(() => restoreIntent(storageKey));
  const [mode, setMode] = useState<Mode>({ kind: 'idle' }), [query, setQuery] = useState(''), [filter, setFilter] = useState('all'), [busy, setBusy] = useState(false), [dirty, setDirty] = useState(false), [status, setStatus] = useState(''), [failure, setFailure] = useState(restored.error);
  const [pending, setPending] = useState<Intent | null>(restored.intent);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [remove, setRemove] = useState<Subscription>(), [sync, setSync] = useState(false);
  const running = useRef(false), sequence = useRef(0);
  const { allowLeave } = useSettings();
  useProject(data.workspace); useUnsavedChanges(dirty, busy);
  const locked = busy || Boolean(pending) || Boolean(restored.error), editing = mode.kind === 'edit' || mode.kind === 'rule';
  const visible = data.subscriptions.filter(row => (filter === 'all' || (filter === 'active' ? row.state === 'active' : row.state !== 'active')) && [row.name, row.spec.toolkit, row.spec.slug, row.spec.connectedAccountId].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  function store(intent: Intent | null) { if (intent) sessionStorage.setItem(storageKey, JSON.stringify(intent)); else sessionStorage.removeItem(storageKey); setPending(intent); }
  async function receipt(intent: Intent) { return intent.kind === 'rule' ? { result: (await api<State>('subscriptions', 'state')).rules.find(row => row.id === 'app-event-' + intent.body.requestId) ?? null } : api<{ result: { id: string } | null }>('subscriptions', 'operations/' + encodeURIComponent(intent.body.requestId)); }
  async function showSaved(intent: Intent, id: string) {
    if (!matchesResult(intent, id)) throw new Error('保存结果与本次操作不匹配，请查看处理结果。');
    const confirmed = { ...intent, confirmedId: id };
    setPending(confirmed);
    setDirty(false);
    try {
      if (!intent.confirmedId) store(confirmed);
      const next = await reload();
      store(null);
      if (intent.kind === 'rule') setMode({ kind: 'edit', ruleId: id });
      else {
        const row = next.subscriptions.find(row => row.id === id);
        setMode(row ? { kind: 'detail', row } : { kind: 'idle' });
      }
      setStatus(intent.title + '已保存。');
    } catch (error) {
      setFailure('已保存，暂时无法显示最新记录。' + message(error));
    }
  }
  async function send(intent: Intent, readOnly = false) {
    if (running.current) return;
    running.current = true;
    sequence.current++;
    setBusy(true);
    setFailure('');
    setStatus('');
    try {
      if (intent.confirmedId) {
        await showSaved(intent, intent.confirmedId);
      } else if (readOnly) {
        const value = await receipt(intent);
        if (value.result) await showSaved(intent, value.result.id);
        else setStatus('还未收到结果。请核对后继续提交。');
      } else {
        store(intent);
        let result: { id: string };
        try {
          result = await api<{ id: string }>('subscriptions', intent.path.slice(1), 'POST', intent.body);
        } catch (error) {
          if (!(error instanceof ApiError) || error.status >= 500) throw error;
          const value = await receipt(intent);
          if (!value.result) {
            store(null);
            setFailure(message(error) + (error.status === 409 ? ' 请重新核对订阅，已填写的内容会保留。' : ''));
            return;
          }
          result = value.result;
        }
        await showSaved(intent, result.id);
      }
    } catch (error) { setFailure(message(error)); }
    finally { running.current = false; setBusy(false); }
  }
  function mutate(path: string, body: Record<string, unknown>, title: string, kind: Intent['kind'] = 'subscription') { if (!locked) void send({ kind, path, body: { ...body, requestId: crypto.randomUUID() }, title }); }
  function open(next: Mode) {
    if (locked || mode.kind === 'rule' && next.kind === 'rule' ||
        mode.kind === 'edit' && next.kind === 'edit' && mode.row?.id === next.row?.id ||
        dirty && !allowLeave()) return;
    sequence.current++;
    setDirty(false);
    setMode(next);
  }
  async function inspect(id: string) {
    if (locked || dirty && !allowLeave()) return;
    const version = ++sequence.current;
    try {
      const row = await api<Subscription>('subscriptions', 'subscriptions/' + id);
      if (version !== sequence.current) return;
      await reload();
      if (version === sequence.current) {
        setDirty(false);
        setMode({ kind: 'detail', row });
      }
    } catch (error) { if (version === sequence.current) setFailure(message(error)); }
  }
  async function inventory(row?: Subscription) {
    if (locked || dirty && !allowLeave()) return;
    const version = ++sequence.current;
    setBusy(true);
    try {
      const inventory = await api<Inventory>('subscriptions', 'inventory');
      if (version === sequence.current) {
        setDirty(false);
        setMode({ kind: 'inventory', row, inventory });
      }
    } catch (error) { if (version === sequence.current) setFailure(message(error)); }
    finally { setBusy(false); }
  }
  function edited() {
    sequence.current++;
    setDirty(true);
  }
  const selectedId = mode.kind === 'detail' ? mode.row.id : undefined;
  const selected = data.subscriptions.find(row => row.id === selectedId);
  const selectedRule = data.rules.find(row => row.id === selected?.spec.routineId);
  const empty = !data.subscriptions.length && mode.kind === 'idle' && !pending;
  const needsRule = empty && !data.rules.some(rule => rule.status === 'scheduled');
  const actions = <>
    <Button variant={needsRule ? 'default' : 'outline'} disabled={locked} onClick={() => open({ kind: 'rule' })}>创建事件任务</Button>
    <Button variant={editing || needsRule ? 'outline' : 'default'} disabled={locked} onClick={() => open({ kind: 'edit' })}>新增订阅</Button>
  </>;
  return <div className="settings-page reading-page automation-page"><SettingsPageHeader title="应用事件"
    action={!empty && <div className="automation-actions">{actions}</div>} />
    <p role="status" className={failure || data.problem ? 'error automation-status' : 'caption automation-status'}>{failure || data.problem || status}</p>
    {pending && <section className="pending-intent">
      <h2>{pending.confirmedId ? '已保存' : '操作结果尚未确认'}</h2>
      <p>{pending.title}</p>
      <div className="automation-actions">
        {!pending.confirmedId && <Button variant="outline" disabled={busy} onClick={() => void send(pending)}>继续提交</Button>}
        <Button variant="outline" disabled={busy} onClick={() => void send(pending, true)}>
          {pending.confirmedId ? '查看已保存记录' : '查看处理结果'}
        </Button>
      </div>
    </section>}
    <SettingsSection title="事件来源" className="event-source">
      <div className="setting-row">
        <span className="settings-icon-well"><Radio aria-hidden="true" /></span>
        <div className="row-copy">
          <div className="event-service-heading">
            <strong>事件接收服务</strong>
            <span className="binding-state" data-state={data.configured ? 'ready' : 'idle'}>{data.configured ? '已连接' : '未连接'}</span>
          </div>
          <p>连接外部应用事件后，自动通知或触发跟进任务</p>
        </div>
        <Button variant="outline" aria-haspopup="dialog" aria-expanded={sourceOpen} onClick={() => setSourceOpen(true)}>配置说明</Button>
      </div>
      <SetupDrawer open={sourceOpen} onOpenChange={setSourceOpen} title="连接事件接收服务"
        description={data.configured ? `当前通过${data.source === 'composio-direct' ? ' Composio 直连' : '中转服务'}接收应用事件。` : '选择接收方式，让助手在应用有新动态时及时跟进。'}
        steps={[
          ['选择接收方式', '使用已有的中转服务，或直接连接 Composio。每台电脑只需选择一种方式。'],
          ['添加服务和账号', '按下方参考填写服务信息，在本机单独保存访问凭据，然后重启 Kada。'],
          ['创建任务并订阅', '选择要跟进的应用和事件，决定只发通知还是交给助手处理。'],
        ]}>
        <p>在 <code>harness.config.json</code> 中选择以下一项。密钥字段只填写本机环境变量名。</p>
        <p><strong>中转服务</strong>　<code>appEventBroker</code> 需要 HTTPS 地址 <code>url</code> 和 <code>tokenEnv</code>。</p>
        <p><strong>Composio 直连</strong>　<code>appEventComposio</code> 需要 <code>userId</code>、<code>accountIds</code>、HTTPS 地址 <code>callbackOrigin</code>、<code>tokenEnv</code> 和 <code>webhookSecretEnv</code>。</p>
        {data.callbackUrl && <div className="setup-snippet"><code>{data.callbackUrl}</code><CopyActionButton text={data.callbackUrl} copyLabel="复制回调" /></div>}
      </SetupDrawer>
      {(data.configured || data.subscriptions.length > 0) && <div className="action-row">
        <Button variant="outline" disabled={locked} onClick={() => void inventory()}>查看远端清单</Button>
        <Button variant="outline" disabled={locked} onClick={() => setSync(true)}>同步全部订阅</Button>
      </div>}
    </SettingsSection>
    {empty && <GuidedEmptyCanvas icon="subscriptions" title="暂无订阅"
      description="先创建事件任务，再添加订阅"
      action={actions}>
      <SettingsGuideGrid title="订阅设置">
        <SettingsGuideCard icon={<Radio />} title="监听应用事件" description="指定账号与触发条件" />
        <SettingsGuideCard icon={<ListChecks />} title="自动跟进" description="本机通知或交给助手" />
        <SettingsGuideCard icon={<SlidersHorizontal />} title="控制频率与权限" description="限定字段和预算，敏感操作需审批" />
      </SettingsGuideGrid>
    </GuidedEmptyCanvas>}
    {data.subscriptions.length > 0 && <SettingsSection title="订阅">
      <div className="list-toolbar"><ListSearchInput query={query} setQuery={setQuery} label="搜索应用事件订阅" placeholder="搜索订阅或应用…" /><SettingsFilterSelect label="筛选订阅" value={filter} onChange={setFilter} disabled={busy || editing} options={[{ value: 'all', label: '全部订阅' }, { value: 'active', label: '接收中' }, { value: 'other', label: '其他状态' }]} /></div>
      <nav className="automation-list">{visible.map(row => <Button variant="ghost" key={row.id} disabled={locked} aria-current={selected?.id === row.id ? 'true' : undefined} onClick={() => void inspect(row.id)}><span><strong>{row.name}</strong><small>{row.spec.toolkit} / {row.spec.slug}</small></span><span className="caption">{statuses[row.state] || row.state}</span></Button>)}</nav>
      {!visible.length && <SettingsEmptyState icon="subscriptions" title="没有符合筛选条件的订阅"
        action={<Button variant="ghost" disabled={busy || editing} onClick={() => { setQuery(''); setFilter('all'); }}>清除筛选</Button>} />}
    </SettingsSection>}
    {mode.kind === 'rule' && <RuleForm data={data} disabled={locked} onDirty={edited} onCancel={() => open({ kind: 'idle' })} onSave={body => mutate('/rules', body, '创建事件任务', 'rule')} />}
    {mode.kind === 'edit' && <SubscriptionForm key={mode.row?.id || mode.ruleId || 'new'} data={data} row={mode.row} ruleId={mode.ruleId} disabled={locked} onDirty={edited} onCancel={() => open({ kind: 'idle' })} onSave={body => mutate('/subscriptions', body, '保存订阅')} />}
    {selected && <SettingsSection title="订阅设置"><div className="automation-detail"><header><div><h3>{selected.name}</h3><p className="caption">{statuses[selected.state]} · 接收 {selected.received} · 过滤 {selected.filtered} · 版本 {selected.revision}{selected.lastEventAt && ` · 最近事件 ${new Date(selected.lastEventAt).toLocaleString()}`}</p></div>{selected.currentBroker && !selected.deleted && <div className="automation-actions">{selectedRule?.status === 'scheduled' && <Button variant="outline" disabled={locked} onClick={() => open({ kind: 'edit', row: selected })}>编辑订阅</Button>}<Button variant="outline" disabled={locked} onClick={() => { if (!selected.enabled && (!selectedRule || selectedRule.status !== 'scheduled' || selectedRule.revision !== selected.spec.routineRevision)) { setFailure('先编辑订阅并选择当前已安排任务的版本。'); return; } mutate(`/subscriptions/${selected.id}/enabled`, { revision: selected.revision, enabled: !selected.enabled }, selected.enabled ? '暂停订阅' : '恢复订阅'); }}>{selected.enabled ? '暂停接收' : '恢复接收'}</Button></div>}</header>{selected.problem && <p className="error">{selected.problem}</p>}<p><code>{selected.spec.toolkit} / {selected.spec.slug} / {selected.spec.connectedAccountId}</code></p><p>{selectedRule?.objective || '暂无任务记录。'}</p><p className="caption">关联任务 {selected.spec.routineId} · 版本 {selected.spec.routineRevision}</p>{selectedRule?.budget && <p className="caption">每次预算 ${selectedRule.budget.maxEstimatedCostUsd} · {Math.round(selectedRule.budget.maxDurationMs / 60000)} 分钟</p>}{selectedRule?.assistant && <p className="caption">助手 {data.assistants.find(row => row.id === selectedRule.assistant?.id)?.name || selectedRule.assistant.id} · 固定版本 {selectedRule.assistant.revision}</p>}{Boolean(selectedRule?.lastOccurrence) && <EventReference title="最近任务" value={selectedRule?.lastOccurrence} />}{!selected.currentBroker && <p className="error">此订阅属于其他连接。请先恢复创建订阅时的连接。</p>}{selected.currentBroker && !selected.remoteId && (selected.creating || selected.state === 'unknown') && <Button variant="outline" disabled={locked} onClick={() => void inventory(selected)}>查找并恢复已有订阅</Button>}{selected.deleted ? <p className="caption">本机绑定已撤销；远端删除由原维护流程确认，历史回执保留。</p> : selected.currentBroker && <Button variant="destructive" disabled={locked} onClick={() => setRemove(selected)}>撤销订阅</Button>}</div></SettingsSection>}
    {mode.kind === 'inventory' && <SettingsSection title="当前服务远端清单"><p className="caption section-note">{mode.inventory.usage.eventsToday === null || mode.inventory.limits.eventsPerDay === null ? '此服务未提供独立事件配额计数。' : `${mode.inventory.usage.eventsToday} / ${mode.inventory.limits.eventsPerDay} 次事件`}</p>{mode.inventory.remoteError && <p className="error">{mode.inventory.remoteError}</p>}{mode.inventory.triggers.filter(binding => !mode.row || binding.slug === mode.row.spec.slug && binding.toolkit === mode.row.spec.toolkit && binding.connectedAccountId === mode.row.spec.connectedAccountId).map(binding => <details key={binding.triggerId} className="automation-disclosure"><summary>{binding.toolkit} / {binding.slug} / {binding.triggerId}</summary><div className="automation-info"><p>账号 {binding.connectedAccountId} · {binding.remote?.state || '未确认'}</p><EventReference title="服务设置" value={binding.remote?.config ?? {}} />{mode.row && !mode.row.remoteId && binding.remote && binding.remote.state !== 'missing' && <form onSubmit={event => { event.preventDefault(); if (mode.row) mutate(`/subscriptions/${mode.row.id}/adopt`, { revision: mode.row.revision, remoteId: binding.triggerId, bindingHash: binding.bindingHash }, '采用原订阅身份'); }}><label className="automation-check"><input type="checkbox" required />已核对原应用、账户和设置</label><Button variant="outline" type="submit" disabled={locked}>确认采用此绑定</Button></form>}</div></details>)}{!mode.inventory.triggers.length && <p className="caption section-note">没有已登记远端身份；未知创建结果保留，不自动重复创建。</p>}{Boolean(mode.inventory.unbound?.length) && <p className="caption">另有 {mode.inventory.unbound?.length} 项未绑定远端身份；不自动接管。</p>}</SettingsSection>}
    <AlertDialog open={Boolean(remove)} onOpenChange={open => { if (!open) setRemove(undefined); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>撤销订阅？</AlertDialogTitle><AlertDialogDescription>停止后续接收并撤销此绑定，保留原任务和历史。远端删除仍由原维护流程确认。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel variant="ghost">取消</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => { if (remove) mutate(`/subscriptions/${remove.id}/remove`, { revision: remove.revision }, '撤销订阅'); setRemove(undefined); }}>确认撤销</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <AlertDialog open={sync} onOpenChange={setSync}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>同步全部订阅？</AlertDialogTitle><AlertDialogDescription>维护当前服务全部订阅并接收事件；规则可能产生原生任务或通知。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel variant="ghost">取消</AlertDialogCancel><AlertDialogAction onClick={() => { setSync(false); if (locked) return; sequence.current++; setBusy(true); void api('subscriptions', 'sync', 'POST', {}).then(async () => { setStatus('同步已结束，各项结果见订阅记录。'); try { await reload(); } catch { setFailure('同步已结束，暂时无法显示最新记录。'); } }).catch(error => setFailure(message(error))).finally(() => setBusy(false)); }}>确认同步</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}
// Keep the original FormData keys and JSON scalar types, including numbers and null.
function EventFields({ name, label, help, initial, onDirty }: {
  name: 'equals' | 'fields' | 'filter'; label: string; help: string;
  initial?: Record<string, string>; onDirty: () => void;
}) {
  const optional = name === 'filter', limit = optional ? 10 : 32;
  const [rows, setRows] = useState<[string, unknown][]>(() => {
    const entries = Object.entries(initial ?? {});
    return entries.length || optional ? entries : [['', '']];
  });
  const [draft, setDraft] = useState<string>(), [error, setError] = useState('');
  const repeated = rows.some(([key], index) => key && rows.findIndex(([other]) => other === key) !== index);
  const value = JSON.stringify(Object.fromEntries(rows), null, 2);
  function apply() {
    try {
      const pairs = Object.entries(name === 'equals' ? object(draft ?? '') : strings(draft ?? ''));
      if (pairs.length > limit || (!optional && !pairs.length)) throw new Error(help);
      if (pairs.some(([key, item]) => !key || (item !== null && typeof item === 'object')))
        throw new Error('请填写名称，内容只能是文字、数字、布尔值或空值。');
      setRows(pairs);
      setDraft(undefined);
      onDirty();
    } catch (issue) {
      setError(issue instanceof SyntaxError ? '格式有误，请检查引号和逗号。' : message(issue));
    }
  }
  return <div className="event-fields" role="group" aria-label={label}>
    <strong>{label}</strong><p className="caption">{help}</p>
    <input type="hidden" name={name} value={value} />
    {rows.map(([key, item], index) => <div className="event-field-pair" key={index}>
      <Input required aria-label={`${label}名称 ${index + 1}`} placeholder="名称" value={key}
        ref={input => { input?.setCustomValidity(repeated ? '每一项的名称都需要不同。' : ''); }}
        onChange={event => setRows(rows.map((pair, i) => i === index ? [event.target.value, item] : pair))} />
      <Input required={name === 'fields'} aria-label={`${label}内容 ${index + 1}`}
        placeholder={name === 'fields' ? '事件中的位置' : '需要匹配的内容'} value={String(item)}
        onChange={event => setRows(rows.map((pair, i) => i === index ? [key, event.target.value] : pair))} />
      <Button type="button" variant="ghost" size="icon" aria-label={`移除第 ${index + 1} 项`}
        disabled={!optional && rows.length === 1} onClick={() => { setRows(rows.filter((_, i) => i !== index)); onDirty(); }}>
        <X aria-hidden="true" />
      </Button>
    </div>)}
    {repeated && <p className="error">每一项的名称都需要不同。</p>}
    <div className="automation-actions">
      <Button type="button" variant="outline" disabled={rows.length >= limit}
        onClick={() => { setRows([...rows, ['', '']]); onDirty(); }}>添加一项</Button>
      <Button type="button" variant="ghost" disabled={repeated} aria-haspopup="dialog"
        onClick={() => { setError(''); setDraft(value); }}>批量编辑</Button>
    </div>
    <SettingsSlideDrawer title={label} open={draft !== undefined} onOpenChange={open => { if (!open) setDraft(undefined); }}>
      <p>{help}</p>
      <ConfigReference>
        <p>{name === 'equals' ? '以 JSON 对象填写条件，例如 {"objectId":"所选对象"}。可使用数字、布尔值或 null。'
          : name === 'fields' ? '以 JSON 对象填写名称和路径，例如 {"objectId":"/data/id"}。' : '以 JSON 对象填写接收条件，值须为字符串。'}</p>
        <Textarea className="event-json" rows={8} aria-label={label} value={draft ?? ''} onChange={event => setDraft(event.target.value)} />
        {error && <p role="alert" className="error">{error}</p>}
        <Button type="button" onClick={apply}>应用到表单</Button>
      </ConfigReference>
    </SettingsSlideDrawer>
  </div>;
}

function EventReference({ title, value }: { title: string; value: unknown }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setOpen(true)}>{title}</Button>
    <SettingsSlideDrawer open={open} onOpenChange={setOpen} title={title}>
      <ConfigReference snippet={JSON.stringify(value, null, 2)} />
    </SettingsSlideDrawer>
  </>;
}

function RuleForm({ data, disabled, onDirty, onCancel, onSave }: { data: State; disabled: boolean; onDirty: () => void; onCancel: () => void; onSave: (body: Record<string, unknown>) => void }) {
  const [action, setAction] = useState('task'), [error, setError] = useState('');
  return <SettingsSection title="创建事件任务"><form className="automation-form" onChange={onDirty} onSubmit={event => { event.preventDefault(); try { const form = new FormData(event.currentTarget), body: Record<string, unknown> = { action, objective: String(form.get('objective')).trim(), equals: object(form.get('equals')) }; if (action === 'task') { body.budget = { maxEstimatedCostUsd: Number(form.get('cost')), maxDurationMs: Number(form.get('minutes')) * 60000 }; const role = data.assistants.find(row => row.id === form.get('assistant')); if (role) body.assistant = { id: role.id, revision: role.revision }; } onSave(body); } catch (error) { setError(message(error)); } }}><fieldset disabled={disabled}><label>事件到达后<select name="action" value={action} onChange={event => setAction(event.target.value)}><option value="task">交给助手完成任务</option><option value="notify">只发通知</option></select></label><label>任务要求或通知内容<Textarea name="objective" required maxLength={16000} /></label>
    <EventFields name="equals" label="事件匹配条件" help="至少添加一项条件。只有来源和所有条件都匹配时，才会触发任务。" onDirty={onDirty} />
    {action === 'task' && <><label>当前项目助手<select name="assistant"><option value="">项目默认助手</option>{data.assistants.map(row => <option key={row.id} value={row.id}>{row.name} · 版本 {row.revision}</option>)}</select></label><label>每次预算（美元）<Input type="number" name="cost" min="0.001" max="1000" step="0.001" defaultValue="0.5" required /></label><label>每次最长运行（分钟）<Input type="number" name="minutes" min="1" max="1440" step="1" defaultValue="10" required /></label></>}<p className="caption">保存后不会立即执行。启用并关联订阅后，任务仍需逐次审批。</p>{error && <p className="error">{error}</p>}<div className="automation-actions"><Button variant="ghost" type="button" onClick={onCancel}>取消</Button><Button data-primary="true" type="submit">保存事件任务</Button></div></fieldset></form></SettingsSection>;
}
function SubscriptionForm({ data, row, ruleId, disabled, onDirty, onCancel, onSave }: { data: State; row?: Subscription; ruleId?: string; disabled: boolean; onDirty: () => void; onCancel: () => void; onSave: (body: Record<string, unknown>) => void }) {
  const [app, setApp] = useState(''), [catalog, setCatalog] = useState<CatalogEntry>(), [eventId, setEventId] = useState(''), [loading, setLoading] = useState(false), [error, setError] = useState('');
  const version = useRef(0), type = catalog?.types?.find(type => type.event === eventId);
  async function loadCatalog() { const original = app.trim(); if (!/^[a-z][a-z0-9_-]{0,63}$/.test(original)) { setError('填写一个应用名。'); return; } const sequence = ++version.current; setLoading(true); try { const value = await api<Record<string, CatalogEntry>>('subscriptions', 'catalog?apps=' + encodeURIComponent(original)); if (sequence === version.current) { setCatalog(value[original]); setEventId(value[original]?.types?.[0]?.event || ''); } } catch (error) { setError(message(error)); } finally { if (sequence === version.current) setLoading(false); } }
  return <SettingsSection title={row ? '编辑订阅' : '新增应用事件订阅'}><form className="automation-form" onChange={onDirty} onSubmit={event => { event.preventDefault(); try {
    const form = new FormData(event.currentTarget), target = data.rules.find(rule => rule.id === form.get('routine'));
    if (!target || target.status !== 'scheduled') throw new Error('请选择已安排的事件任务。');
    if (!row && !type) throw new Error('先读取应用目录并选择事件。');
    const config = row?.spec.config || Object.fromEntries((type?.configFields || []).flatMap(field => { const value = form.get('config:' + field.name); if (value === '' || value === null) return []; return [[field.name, field.type === 'boolean' ? value === 'true' : ['number', 'integer'].includes(field.type) ? Number(value) : ['object', 'array'].includes(field.type) ? JSON.parse(String(value)) : String(value)]]; }));
    const filter = strings(form.get('filter')), spec = { routineId: target.id, routineRevision: target.revision, toolkit: row?.spec.toolkit || app.trim(), slug: row?.spec.slug || type?.event, connectedAccountId: row?.spec.connectedAccountId || form.get('account'), config, fields: strings(form.get('fields')), ...(Object.keys(filter).length ? { payloadFilter: filter } : {}) };
    onSave({ ...(row ? { id: row.id, revision: row.revision } : {}), name: String(form.get('name')).trim(), enabled: form.get('enabled') === 'on', spec });
  } catch (error) { setError(message(error)); } }}><fieldset disabled={disabled}><label>订阅名称<Input name="name" maxLength={80} defaultValue={row?.name} required /></label><label className="automation-check"><input type="checkbox" name="enabled" defaultChecked={Boolean(row?.enabled)} />保存后启用订阅</label><label>接收任务<select name="routine" required defaultValue={row?.spec.routineId || ruleId || ''}><option value="">选择任务</option>{data.rules.filter(rule => rule.status === 'scheduled').map(rule => <option value={rule.id} key={rule.id}>{rule.objective.slice(0, 80)} · 版本 {rule.revision}</option>)}</select></label>
    {row ? <><p className="caption">触发来源 {row.spec.toolkit} / {row.spec.slug} / {row.spec.connectedAccountId}。更换来源时请新建订阅并撤销旧绑定。</p><EventReference title="服务设置" value={row.spec.config} /></> : <><label>应用名称<Input name="app" value={app} required pattern="[a-z][a-z0-9_-]{0,63}" placeholder="例如 gmail 或 slack" onChange={event => { setApp(event.target.value); version.current++; setLoading(false); setCatalog(undefined); setEventId(''); }} /></label><Button variant="outline" type="button" disabled={loading} onClick={() => void loadCatalog()}>{loading ? '正在读取…' : '读取应用事件目录'}</Button>{catalog && <><p className="caption">账户状态：{catalog.connection?.status || '尚未取得'}</p>{catalog.error && <p className="error">{catalog.error}</p>}<label>已连接账户<select name="account" key={app + (catalog.connection?.accounts.map(row => row.id).join() || '')} required defaultValue={catalog.connection?.accounts.filter(row => /^active$/i.test(row.status)).length === 1 ? catalog.connection.accounts.find(row => /^active$/i.test(row.status))?.id : ''}><option value="">选择已连接账户</option>{catalog.connection?.accounts.filter(row => /^active$/i.test(row.status)).map(account => <option key={account.id} value={account.id}>{account.alias || account.id} · {account.id}</option>)}</select></label><label>发生的事件<select name="event" value={eventId} required onChange={event => setEventId(event.target.value)}>{catalog.types?.map(type => <option key={type.event} value={type.event}>{type.name}</option>)}</select></label></>}{type && <div key={type.event}><p className="caption">{type.description} · {type.delivery === 'poll' ? '定期获取' : '实时推送'}</p>{type.configFields.map(field => <label key={field.name}>{field.name}{field.description && <small>{field.description}</small>}{field.type === 'boolean' ? <select name={'config:' + field.name} required={field.required} defaultValue={field.default === undefined ? '' : String(field.default)}><option value="">使用服务默认值</option><option value="true">是</option><option value="false">否</option></select> : ['object', 'array'].includes(field.type) ? <Textarea name={'config:' + field.name} required={field.required} defaultValue={field.default === undefined ? '' : JSON.stringify(field.default, null, 2)} /> : <Input name={'config:' + field.name} required={field.required} type={['number', 'integer'].includes(field.type) ? 'number' : 'text'} step={field.type === 'integer' ? '1' : 'any'} defaultValue={field.default === undefined ? '' : String(field.default)} />}</label>)}{Boolean(type.filterFields.length) && <p className="caption">事件字段参考：{type.filterFields.join('、')}</p>}</div>}<p className="caption">账号和凭据由应用服务管理。</p></>}
    <EventFields name="fields" label="传给任务的信息" help="填写任务中使用的名称，以及它在事件中的位置。最多 32 项。" initial={row?.spec.fields} onDirty={onDirty} />
    <EventFields name="filter" label="接收条件（可选）" help="只接收符合全部条件的事件，最多 10 项。" initial={row?.spec.payloadFilter} onDirty={onDirty} />
    {error && <p className="error" role="alert">{error}</p>}<div className="automation-actions"><Button variant="ghost" type="button" onClick={onCancel}>取消</Button><Button data-primary="true" type="submit">保存订阅</Button></div></fieldset></form></SettingsSection>;
}
