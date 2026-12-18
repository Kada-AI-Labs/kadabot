// Declarative port of src/{gmail,calendar}-watch-page.ts, retaining original journals and lifecycle scopes.
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AppBrandMark } from './ProviderMark';
import { Button } from '@/components/ui/button';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { api, message } from '@/lib/api';
import { Textarea } from '@/components/ui/textarea';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CopyActionButton, ExternalKeyLink, GuidedEmptyCanvas, SettingRow, SettingsEmptyState, SettingsPageHeader, SettingsSection, SettingsSlideDrawer } from './SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { SetupDrawer } from './SetupInstructions';
import { useProject, useSettings, useUnsavedChanges } from './SettingsShell';
import { useWatchIntents, type WatchKind } from '@/lib/watch-intents';
import './automation.css';

type Profile = { id: string; account: string; callbackUrl: string } & ({ topic: string; subscription: string; labelIds: string[]; renewalMinutes: number; pushServiceAccountEmail?: string } | { calendarId: string; channelMinutes: number });
type Rule = { id: string; revision: number; status: string; action: string; objective: string; budget?: { maxEstimatedCostUsd: number; maxDurationMs: number }; event?: { source: string; type: string; equals?: Record<string, string> } };
type Watch = { id: string; name: string; profileId: string; account: string; calendarId?: string; state: string; enabled: boolean; revision: number; routineId: string; routineRevision: number; currentProfile: boolean; received: number; filtered: number; expiration?: number; cursor?: string; problem?: string; pending?: { kind: string; requestId: string }; pendingEvents?: number; channels?: { id: string; state: string; resourceId?: string; expiration?: number }[] };
type GoogleProgress = { enabled: boolean; syncing: boolean; lastSyncAt?: number; lastError?: string; syncedCount: number };
type GoogleState = {
  connected: boolean; email: string | null; hasClientConfig: boolean; clientSource: 'local' | 'env' | null; redirectUri: string;
  gmail: GoogleProgress & { recent: { id: string; at: number; from?: string; subject?: string }[] };
  calendar: GoogleProgress & { calendarId: string; calendarSummary?: string; recent: { id: string; at: number; summary?: string; start?: string }[] };
  calendars: { id: string; summary: string; primary?: boolean; timeZone?: string }[];
};
type Login = { needsClientConfig: true } | { needsClientConfig: false; authUrl: string; state: string };
export type WatchState = { workspace: string; profiles: Profile[]; watches: Watch[]; rules: Rule[]; problem?: string; google?: GoogleState };
export type { GoogleState, Rule };
type Mode = { kind: 'list' } | { kind: 'watch'; id: string } | { kind: 'create'; ruleId: string } | { kind: 'rule' };
const states: Record<string, string> = { registering: '正在登记', active: '已登记', paused: '本机暂停接收', renewing: '正在续期', stopping: '正在停止', unknown: '远端结果未知', error: '操作被拒绝', outdated: '来源或任务已更改', 'resync-required': '同步位置已失效', stopped: '已确认停止' };
const stamp = (value?: number) => value ? new Date(value).toLocaleString() : '尚未确认';
function ProfileDetails({ profile }: { profile: Profile }) {
  return <div className="automation-info"><p><code>{profile.account} · {profile.id}</code></p>{'calendarId' in profile ? <><p>日历 <code>{profile.calendarId}</code></p><p>请求期限 {profile.channelMinutes} 分钟，实际期限由 Google 返回。</p></> : <><p>主题 <code>{profile.topic}</code></p><p>推送订阅 <code>{profile.subscription}</code></p>{profile.pushServiceAccountEmail && <p>推送服务账户 <code>{profile.pushServiceAccountEmail}</code></p>}<p>标签 {profile.labelIds.join('、') || '全部标签'} · 维护间隔 {profile.renewalMinutes} 分钟</p></>}<p>回调 <code>{profile.callbackUrl}</code></p><CopyActionButton text={profile.callbackUrl} copyLabel="复制回调" /></div>;
}
export function WatchPage({ kind, data, reload }: { kind: WatchKind; data: WatchState; reload: () => Promise<WatchState> }) {
  const gmail = kind === 'gmailWatches', title = gmail ? 'Gmail 邮箱事件' : '日历推送', sourceTitle = gmail ? '邮箱' : '日历';
  const [mode, setMode] = useState<Mode>({ kind: 'list' }), [query, setQuery] = useState(''), [filter, setFilter] = useState('all'), [dirty, setDirty] = useState(false);
  const [confirmation, setConfirmation] = useState<{ row: Watch; action: 'renew' | 'stop' }>();
  const { confirmLeave } = useSettings();
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const intents = useWatchIntents(kind, data.workspace, async (action, id) => {
    await reload();
    setDirty(false);
    if (action === 'rule' && !gmail) setSourcesOpen(true);
    setMode(action === 'rule' ? gmail ? { kind: 'create', ruleId: id } : { kind: 'list' } : { kind: 'watch', id });
  });
  const [googleDirty, setGoogleDirty] = useState(false), [googleBusy, setGoogleBusy] = useState(false);
  useProject(data.workspace); useUnsavedChanges(dirty || googleDirty, intents.busy || googleBusy);
  const legacy = !data.google || data.profiles.length > 0 || data.watches.length > 0 || !!intents.journal.pending;
  const legacyData = data.google && !data.profiles.some(profile => profile.id === 'google-oauth')
    ? { ...data, rules: data.rules.filter(row => row.event?.equals?.profileId !== 'google-oauth') } : data;
  const visible = data.watches.filter(row => (filter === 'all' || (filter === 'active' ? row.state === 'active' : row.state !== 'active')) && [row.name, row.account, row.calendarId, row.profileId, states[row.state]].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const selected = mode.kind === 'watch' ? data.watches.find(row => row.id === mode.id) : undefined;
  const editing = mode.kind === 'rule' || mode.kind === 'create';
  function open(next: Mode) {
    if (intents.locked || (editing && mode.kind === next.kind)) return;
    confirmLeave(() => {
      setDirty(false);
      setMode(next);
    }, true);
  }
  const acknowledgement = gmail ? '我授权 Kada 管理此账号的全部邮箱通知，已核对通知主题、订阅和接收地址，确认不会影响其他应用。' : '我授权 Kada 登记、按原期限续期并清理本机旧通知通道。首次同步只记录当前位置，不处理已有日程，也不补发遗漏的事件。';
  const empty = !data.watches.length && !editing && !intents.journal.pending;
  const needsRule = empty && !legacyData.rules.some(rule => rule.status === 'scheduled');
  const actions = <>
    <Button variant={needsRule ? 'default' : 'outline'} disabled={intents.locked} onClick={() => open({ kind: 'rule' })}>创建事件任务</Button>
    <Button variant={editing || needsRule ? 'outline' : 'default'} disabled={intents.locked} onClick={() => open({ kind: 'create', ruleId: '' })}>登记{sourceTitle}通知</Button>
  </>;
  return <div className="settings-page reading-page automation-page">
    <SettingsPageHeader title={title} action={legacy && !empty && <div className="automation-actions">{actions}</div>} />
    {data.google && <GoogleWatch key={kind} kind={kind} routeKey={kind} google={data.google} rules={data.rules} reload={reload}
      busy={googleBusy} setBusy={setGoogleBusy} setDirty={setGoogleDirty} shared={!data.google.connected} />}
    {legacy && <>
    <p role="status" className={intents.error || data.problem ? 'error automation-status' : 'caption automation-status'}>{intents.error || data.problem || intents.status}</p>
    {intents.journal.pending && <section className="pending-intent" aria-label="操作记录">
      <h2>{intents.journal.pending.confirmedId ? '已保存' : '操作结果尚未确认'}</h2>
      <p>{intents.journal.pending.title}</p>
      {!intents.journal.pending.confirmedId && <p className="caption">请求编号 {intents.journal.pending.body.requestId}。不会自动重复提交。停止等待不会取消已发出的请求。</p>}
      <div className="automation-actions">
        <Button variant="outline" disabled={intents.busy} onClick={() => void intents.settle()}>
          {intents.journal.pending.confirmedId ? '查看已保存记录' : '查看处理结果'}
        </Button>
        {!intents.journal.pending.confirmedId && <>
          <Button variant="outline" disabled={intents.busy} onClick={() => void intents.retry()}>继续提交</Button>
          <Button variant="ghost" disabled={intents.busy} onClick={intents.dismiss}>停止等待</Button>
        </>}
      </div>
    </section>}
    <SettingsSection className="event-source" title={`${sourceTitle}来源`}>
      <div className="setting-row watch-source">
        <AppBrandMark app={gmail ? 'gmail' : 'calendar'} />
        <div className="row-copy">
          <strong>{gmail ? 'Gmail 账号' : 'Google 日历'}</strong>
          <p>{data.profiles.length ? data.profiles.map(row => row.account).join(' · ') : gmail ? '收到新邮件时，提醒你或交给助手跟进' : '日程有变化时，提醒你或交给助手跟进'}</p>
        </div>
        <Button variant="outline" disabled={intents.locked} aria-haspopup="dialog" aria-expanded={sourcesOpen}
          onClick={() => setSourcesOpen(true)}>
          {data.profiles.length ? '查看来源' : '来源配置说明'}
        </Button>
      </div>
      <SetupDrawer open={sourcesOpen} onOpenChange={setSourcesOpen}
        title={<><AppBrandMark app={gmail ? 'gmail' : 'calendar'} />{gmail ? 'Gmail 邮箱通知' : 'Google 日历通知'}</>}
        description={gmail ? '每个邮箱只能有一组推送设置。请先确认其他应用没有使用它。' : '首次同步只记录当前状态，之后才会跟进新增或变更的日程。'}
        steps={gmail ? [
          ['选择要接收通知的邮箱', '确认你有权为这个 Google 账号开启邮件通知。'],
          ['设置邮件推送', '在 Google 创建消息主题和推送订阅，按下方参考将邮箱和接收地址添加到本机。'],
          ['重启 Kada 并登记通知', '创建事件任务，选择这个邮箱，再确认通知范围。'],
        ] : [
          ['选择要跟进的日历', '确认 Google 账号有权查看这份日历。'],
          ['设置日程推送', '按下方参考在本机添加账号、日历和接收地址，并单独保存授权凭据。'],
          ['重启 Kada 并登记通知', '创建事件任务，选择这份日历，确认后开始同步。'],
        ]}>
        <p>在 <code>harness.config.json</code> 的 <code>{kind}</code> 数组中为每个来源添加一项。Kada 不会自动创建云端资源。</p>
        <p>填写 <code>id</code>、<code>account</code>、<code>callbackOrigin</code>（HTTPS）和指向 OAuth 访问令牌的环境变量名 <code>accessTokenEnv</code>。</p>
        {gmail
          ? <p>另填 <code>topic</code>、<code>subscription</code> 和 <code>pushServiceAccountEmail</code>，可选 <code>labelIds</code> 和 <code>renewalMinutes</code>。</p>
          : <p>另填 <code>calendarId</code>（实际日历 ID，不能用 <code>primary</code>）和回调密钥的环境变量名 <code>callbackSecretEnv</code>，可选 <code>channelMinutes</code>。</p>}
        {data.profiles.map(profile => <ProfileDetails key={profile.id} profile={profile} />)}
      </SetupDrawer>
    </SettingsSection>
    {empty && <GuidedEmptyCanvas icon={kind} title={`还没有${sourceTitle}通知`}
      description={gmail ? '每个邮箱仅能登记一条通知' : '首次同步后，仅跟进新变化'}
      action={actions} />}
    {data.watches.length > 0 && <SettingsSection title={`${sourceTitle}通知`}>
      <div className="list-toolbar"><ListSearchInput query={query} setQuery={setQuery} label={`搜索${sourceTitle}通知`} placeholder={`搜索${sourceTitle}通知…`} /><SettingsFilterSelect label={`筛选${sourceTitle}通知`} value={filter} onChange={setFilter} disabled={intents.busy || editing} options={[{ value: "all", label: "全部通知" }, { value: "active", label: "已登记" }, { value: "other", label: "其他状态" }]} /></div>
      <nav className="automation-list" aria-label={`${sourceTitle}通知`}>{visible.map(row => <Button key={row.id} variant="ghost" aria-current={selected?.id === row.id ? 'true' : undefined} disabled={intents.locked} onClick={() => open({ kind: 'watch', id: row.id })}><span><strong>{row.name}</strong><small>{row.account}{row.calendarId && ` / ${row.calendarId}`}</small></span><span className="caption">{states[row.state] || row.state}</span></Button>)}</nav>
      {!visible.length && <SettingsEmptyState icon={kind} title="没有符合筛选条件的通知"
        action={<Button variant="ghost" disabled={intents.busy || editing} onClick={() => { setQuery(''); setFilter('all'); }}>清除筛选</Button>} />}
    </SettingsSection>}
    {editing && <WatchForm key={mode.kind} mode={mode} data={legacyData} gmail={gmail} disabled={intents.locked} acknowledgement={acknowledgement}
      onDirty={() => setDirty(true)} onCancel={() => open({ kind: 'list' })} onCreateRule={() => open({ kind: 'rule' })}
      onSubmit={(action, fields) => void intents.mutate(action, action === 'rule' ? '/rules' : '/watches', fields, action === 'rule' ? `创建${sourceTitle}事件任务` : `登记${sourceTitle}通知`)} />}
    {selected && <SettingsSection title="通知设置"><div className="automation-detail"><header><div><h3>{selected.name}</h3><p className="caption">{states[selected.state] || selected.state} · 受理 {selected.received} · 过滤 {selected.filtered} · 版本 {selected.revision}</p></div>{selected.currentProfile && selected.state !== 'stopped' && <Button variant="outline" disabled={intents.locked} onClick={() => void intents.mutate('enabled', `/watches/${selected.id}/enabled`, { revision: selected.revision, enabled: !selected.enabled }, '修改本机接收状态')}>{selected.enabled ? '暂停本机接收' : '恢复本机接收'}</Button>}</header>
      {selected.problem && <p className="error">{selected.problem}</p>}{selected.pending && <p className="caption">待确认操作 {selected.pending.kind} / {selected.pending.requestId}</p>}{Boolean(selected.pendingEvents) && <p>保留的事件批次：{selected.pendingEvents} 项待确认。</p>}{selected.state === 'resync-required' && <p className="error">同步位置已失效。自动同步已停止，遗漏的事件不会自动补发。</p>}{!selected.currentProfile && <p className="error">来源或密钥已更改。请先恢复登记时的配置。</p>}
      <p><code>{selected.account}{selected.calendarId && ` / ${selected.calendarId}`}</code></p><p className="caption">到期 {stamp(selected.expiration)} · 游标 {selected.cursor || '尚未确认基准'}</p><p>{data.rules.find(row => row.id === selected.routineId)?.objective}</p><p className="caption">关联任务 {selected.routineId} · 版本 {selected.routineRevision}</p>
      {selected.channels && <details className="automation-disclosure"><summary>本机保留的原通道（{selected.channels.length}）</summary>{selected.channels.map(channel => <div className="automation-info" key={channel.id}><code>{channel.id}</code><p className="caption">{channel.state} · 到期 {stamp(channel.expiration)}</p><p>{channel.resourceId || '资源编号尚未确认，等待携带准确原通道令牌的回调。'}</p><CopyActionButton text={channel.id} copyLabel="复制通道编号" /></div>)}</details>}
      {data.profiles.filter(row => row.id === selected.profileId).map(profile => <details className="automation-disclosure" key={profile.id}><summary>原云端来源配置</summary><ProfileDetails profile={profile} /></details>)}
      {selected.currentProfile && selected.state !== 'stopped' && <><p className="caption">暂停后，{gmail ? '邮箱仍会推送通知' : '日历推送和同步进度都会保留'}。</p><div className="automation-actions"><Button variant="outline" disabled={intents.locked} onClick={() => setConfirmation({ row: selected, action: 'renew' })}>续期</Button><Button variant="destructive" disabled={intents.locked} onClick={() => setConfirmation({ row: selected, action: 'stop' })}>{gmail ? '停止全部邮箱通知' : '停止本机通知通道'}</Button></div></>}
    </div></SettingsSection>}
    <AlertDialog open={Boolean(confirmation)} onOpenChange={open => { if (!open) setConfirmation(undefined); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{confirmation?.action === 'stop' ? gmail ? '停止全部邮箱通知？' : '停止本机通知通道？' : '续订此来源的通知？'}</AlertDialogTitle><AlertDialogDescription>{confirmation?.action === 'stop' ? gmail ? '这会停止此邮箱向所有项目和应用推送通知。已有任务和历史记录会保留。' : '将关闭本机登记的所有通知通道。不会删除日程或影响其他应用的独立通道。若缺少原登记信息，结果将保留为待确认。' : gmail ? '请确认此账号的通知仍由本机管理。续期会保留同步进度，但可能替换其他应用的邮箱推送设置。' : '将创建新通道并清理本机旧通道，保留同步进度。结果待确认的请求不会重复提交。'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel variant="ghost">取消</AlertDialogCancel><AlertDialogAction variant={confirmation?.action === 'stop' ? 'destructive' : 'default'} onClick={() => { if (confirmation) { const { row, action } = confirmation; void intents.mutate(action, `/watches/${row.id}/${action}`, { revision: row.revision, [gmail ? 'acknowledgeMailboxWatch' : 'acknowledgeChannelLifecycle']: true }, action === 'stop' ? '停止通知' : '续订通知'); } setConfirmation(undefined); }}>确认{confirmation?.action === 'stop' ? '停止' : '续期'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </>}
  </div>;
}

export function GoogleAccountsSection({ google, rules, reload, routeKey = 'gmailWatches', kind }: { google: GoogleState; rules: Rule[]; reload: () => Promise<unknown>; routeKey?: WatchKind | 'channels'; kind?: WatchKind }) {
  const [busy, setBusy] = useState(false);
  const [gmailDirty, setGmailDirty] = useState(false), [calendarDirty, setCalendarDirty] = useState(false);
  useUnsavedChanges(gmailDirty || calendarDirty, busy);
  useEffect(() => { if (!google.connected) setCalendarDirty(false); }, [google.connected]);
  if (!google.connected || kind) return <GoogleWatch kind={kind ?? 'gmailWatches'} google={google} rules={rules} reload={reload} busy={busy} setBusy={setBusy} setDirty={setGmailDirty} shared={!google.connected} routeKey={routeKey} />;
  return <>
    <GoogleWatch kind="gmailWatches" google={google} rules={rules} reload={reload} busy={busy} setBusy={setBusy} setDirty={setGmailDirty} connectedOnly routeKey={routeKey} showAccount />
    <GoogleWatch kind="calendarWatches" google={google} rules={rules} reload={reload} busy={busy} setBusy={setBusy} setDirty={setCalendarDirty} connectedOnly routeKey={routeKey} showAccount={false} />
  </>;
}

function GoogleWatch({ kind, google, rules, reload, busy, setBusy, setDirty, connectedOnly, shared, routeKey, showAccount }: {
  kind: WatchKind; google: GoogleState; rules: Rule[]; reload: () => Promise<unknown>;
  busy: boolean; setBusy: (value: boolean) => void; setDirty: (value: boolean) => void;
  connectedOnly?: boolean; shared?: boolean; routeKey?: WatchKind | 'channels'; showAccount?: boolean;
}) {
  const gmail = kind === 'gmailWatches', app = gmail ? 'gmail' : 'calendar';
  const progress = google[app];
  const [drawer, setDrawer] = useState(false);
  const [waiting, setWaiting] = useState<Extract<Login, { needsClientConfig: false }>>();
  const [error, setError] = useState('');
  const [disconnect, setDisconnect] = useState(false);
  const [adding, setAdding] = useState(false);
  const [action, setAction] = useState('notify');
  const [manual, setManual] = useState(false);
  const [pollError, setPollError] = useState('');
  useEffect(() => {
    setAdding(false);
    setDrawer(false);
    setAction('notify');
    setDirty(false);
    setPollError('');
  }, [google.email, setDirty]);
  const fastPoll = (routeKey === 'channels' ? [google.gmail, google.calendar] : [progress])
    .some(item => item.syncing || (item.enabled && !item.lastSyncAt && !item.lastError));

  useEffect(() => {
    if (showAccount === false) return;
    if (waiting && google.connected) {
      setWaiting(undefined);
      setError('');
      toast.success('Google 账号已连接，正在自动同步');
      return;
    }
    if ((!waiting && !google.connected) || busy) return;
    let active = true;
    const delay = waiting || fastPoll ? 2000 : 30_000;
    let timer: number;
    async function poll() {
      try { await reload(); if (active) setPollError(''); }
      catch (cause) { if (active) setPollError(message(cause)); }
      if (active) timer = window.setTimeout(poll, delay);
    }
    timer = window.setTimeout(poll, delay);
    return () => { active = false; window.clearTimeout(timer); };
  }, [showAccount, waiting, google.connected, busy, fastPoll, reload]);

  useEffect(() => {
    if (!waiting) return;
    const timeout = window.setTimeout(() => {
      setWaiting(undefined);
      setError('登录链接已过期，请重新登录。');
    }, 600_000);
    return () => window.clearTimeout(timeout);
  }, [waiting]);

  async function begin(credentials?: { clientId: string; clientSecret: string }) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const authPath = routeKey === 'channels' ? 'google/gmail/auth/begin' : 'google/auth/begin';
      const result = await api<Login>(routeKey ?? kind, authPath, 'POST', credentials ?? {});
      if (result.needsClientConfig) { setDrawer(true); return; }
      setDrawer(false);
      setDirty(false);
      setWaiting(result);
      window.open(result.authUrl, '_blank', 'noopener,noreferrer');
    } catch (cause) { setError(message(cause)); }
    finally { setBusy(false); }
  }

  function closeEditor() {
    setAdding(false);
    setAction('notify');
    setDirty(false);
  }

  async function submit(path: string, body: object = {}) {
    if (busy) return;
    setBusy(true);
    setManual(path === 'sync');
    setError('');
    try {
      if (path === 'sync' && routeKey === 'channels') {
        await api(routeKey, 'google/gmail/sync', 'POST', body);
        await api(routeKey, 'google/calendar/sync', 'POST', body);
      } else {
        const googlePath = routeKey === 'channels' ? `google/${gmail ? 'gmail' : 'calendar'}/${path}` : 'google/' + path;
        await api(routeKey ?? kind, googlePath, 'POST', body);
      }
      if (path === 'auth/cancel') setWaiting(undefined);
      if (path === 'disconnect' || path === 'rules') closeEditor();
      await reload();
    } catch (cause) { setError(message(cause)); }
    finally { setBusy(false); setManual(false); }
  }

  const problem = (error || pollError) && <p role="alert" className="error automation-status">{error || pollError}</p>;
  if (!google.connected) return connectedOnly ? null : <>
    <GuidedEmptyCanvas icon={kind} mark={shared ? <><AppBrandMark app="gmail" /><AppBrandMark app="calendar" /></> : <AppBrandMark app={app} />} title="连接 Google 账号"
      description="登录一次 Google 账号，即可自动同步 Gmail 新邮件与 Google 日历变化，无需配置公网地址或手动重启。"
      action={waiting ? <div className="google-waiting">
        <span role="status"><Spinner />正在等待 Google 登录完成…</span>
        <a href={waiting.authUrl} target="_blank" rel="noopener noreferrer">在浏览器中打开 Google 登录</a>
        <Button variant="ghost" disabled={busy} onClick={() => void submit('auth/cancel', { state: waiting.state })}>取消</Button>
      </div> : <>
        <Button data-primary="true" disabled={busy} onClick={() => void begin()}>{busy && <Spinner />}使用 Google 登录</Button>
        {google.hasClientConfig && <Button variant="ghost" disabled={busy} onClick={() => { setError(''); setDrawer(true); }}>更换登录凭据</Button>}
      </>} />
    {!drawer && problem}
    <SettingsSlideDrawer open={drawer} title="配置 Google 登录凭据" onOpenChange={open => {
      if (busy) return;
      setDrawer(open);
      if (!open) { setDirty(false); setError(''); }
     }} footer={<div className="ml-auto flex items-center gap-2">
       <Button variant="ghost" disabled={busy} onClick={() => { setDrawer(false); setDirty(false); setError(''); }}>取消</Button>
       <Button form="google-client" type="submit" data-primary="true" disabled={busy}>
         {busy && <Spinner />}保存并前往 Google 登录
       </Button>
     </div>}>
      <form id="google-client" className="automation-form google-client" onChange={() => setDirty(true)} onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void begin({ clientId: String(fields.get('clientId')), clientSecret: String(fields.get('clientSecret')) });
      }}>
        <fieldset disabled={busy}>
          <p className="caption">首次连接需要 Google OAuth 客户端凭据。Kada 会在本机加密保存，邮箱和日历共用一次登录。</p>
          <div className="google-client-field">
            <div className="setting-label-line">
              <label htmlFor="google-client-id">Client ID</label>
              <ExternalKeyLink href="https://console.cloud.google.com/apis/credentials" label="前往 Google Cloud 获取" />
            </div>
            <Input id="google-client-id" name="clientId" data-drawer-focus required autoComplete="off" spellCheck={false} />
          </div>
          <InputRevealLabelsProvider show="显示 Client Secret" hide="隐藏 Client Secret">
            <label htmlFor="google-client-secret">Client Secret<Input id="google-client-secret" name="clientSecret" type="password" disabled={busy} required autoComplete="new-password" /></label>
          </InputRevealLabelsProvider>
           <div className="google-redirect"><span>重定向地址（Redirect URI）</span>
             <div className="google-redirect-box"><code>{google.redirectUri}</code><CopyActionButton type="button" text={google.redirectUri} copyLabel="复制重定向地址" /></div>
          </div>
          <details className="binding-guide">
             <summary>如何获取登录凭据？<ChevronDown aria-hidden="true" /></summary>
            <ol>
              <li>在 <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer">Google Cloud 控制台</a> 选择项目，启用 Gmail API 和 Google Calendar API。</li>
              <li>配置 OAuth 同意屏幕。若应用处于测试阶段，将登录邮箱添加为测试用户。</li>
              <li>创建 OAuth 客户端 ID，应用类型选「桌面应用」。将 Client ID 和 Client Secret 填到上方。桌面客户端使用本机回调，无需登记公网地址。</li>
            </ol>
          </details>
          {problem}
        </fieldset>
      </form>
    </SettingsSlideDrawer>
  </>;

  const linked = rules.filter(rule => rule.event?.equals?.profileId === 'google-oauth'
    && rule.event.type === app + '-watch' && rule.status !== 'cancelled' && rule.status !== 'completed');
  const status = !progress.enabled ? 'idle' : progress.lastError ? 'error' : 'ready';
  const { calendarId, calendarSummary } = google.calendar;
  const recent = gmail
    ? google.gmail.recent.map(row => ({ ...row, title: row.subject || '（无主题）', detail: row.from }))
    : google.calendar.recent.map(row => ({ ...row, title: row.summary || '日程变更', detail: row.start?.includes('T') ? new Date(row.start).toLocaleString() : row.start }));
  const toggle = gmail ? '自动同步新邮件' : '自动同步日历变化';
  return <>
    {problem}
    <SettingsSection title={gmail ? 'Gmail 同步' : 'Google 日历同步'}>
      <div className="setting-row watch-source google-account">
        <AppBrandMark app={app} />
        <div className="row-copy">
          <div className="google-identity">
            {showAccount !== false && <strong>{google.email}</strong>}
            <span className="binding-state" data-state={status}>{status === 'ready' ? '自动同步中' : status === 'error' ? '同步异常' : '已暂停'}</span>
          </div>
          <p aria-live="polite" className={progress.lastError ? 'error' : undefined}>
            {progress.lastError || (progress.lastSyncAt ? '上次同步 ' + stamp(progress.lastSyncAt) + ' · 已同步 ' + progress.syncedCount + ' 条变化'
              : progress.enabled ? '正在建立首次同步起点…' : '尚未同步')}
          </p>
        </div>
        {showAccount !== false && <div className="automation-actions">
          <Button variant="outline" disabled={busy || progress.syncing} onClick={() => void submit('sync')}>
            {(manual || progress.syncing) && <Spinner />}立即同步
          </Button>
          <Button variant="ghost" disabled={busy} onClick={() => setDisconnect(true)}>断开连接</Button>
        </div>}
      </div>
      <SettingRow label={toggle} htmlFor={`google-enabled-${kind}`} description="Kada 运行时每分钟同步一次，首次同步只记录起点。">
        <Switch id={`google-enabled-${kind}`} aria-label={toggle} checked={progress.enabled} disabled={busy}
          onCheckedChange={enabled => void submit('settings', { enabled })} />
      </SettingRow>
      {!gmail && <SettingRow label="监听日历" htmlFor={`google-calendar-${kind}`} className="google-calendar">
        <select id={`google-calendar-${kind}`} value={calendarId} disabled={busy} onChange={event => void submit('settings', { calendarId: event.target.value })}>
          <option value="primary">{google.calendars.find(row => row.primary)?.summary || '主日历'} (primary)</option>
          {calendarId !== 'primary' && !google.calendars.some(row => row.id === calendarId) && <option value={calendarId}>{calendarSummary || calendarId}</option>}
          {google.calendars.filter(row => row.id !== 'primary' && (!row.primary || row.id === calendarId)).map(row =>
            <option key={row.id} value={row.id}>{row.summary}</option>)}
        </select>
      </SettingRow>}
    </SettingsSection>
    <SettingsSection title={gmail ? '收到新邮件时' : '日程有变化时'}
      action={!adding && <Button variant="outline" disabled={busy} onClick={() => setAdding(true)}>+ 添加规则</Button>}>
      {!linked.length && !adding && <p className="caption google-rule-empty">添加规则后，Kada 可以发出本机通知，或按预算交给助手执行。</p>}
      {linked.map(rule => <div className="setting-row google-rule" key={rule.id}>
        <div className="row-copy"><strong>{rule.objective}</strong></div>
        <span className="binding-state" data-state="source">{rule.action === 'task' ? '助手任务' : '本机通知'}{rule.status === 'paused' && ' · 已暂停'}</span>
        <Button variant="ghost" disabled={busy} onClick={() => void submit('rules/' + encodeURIComponent(rule.id) + '/delete', { revision: rule.revision })}>移除</Button>
      </div>)}
      {adding && <form className="automation-form" onChange={() => setDirty(true)} onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void submit('rules', { action, objective: fields.get('objective'), ...(action === 'task' ? { budget: {
          maxEstimatedCostUsd: Number(fields.get('cost')), maxDurationMs: Number(fields.get('minutes')) * 60000,
        } } : {}) });
      }}>
        <fieldset disabled={busy}>
          <label>执行方式<select value={action} onChange={event => setAction(event.target.value)}>
            <option value="notify">仅本机通知</option><option value="task">按预算交给助手执行</option>
          </select></label>
          <label>{action === 'task' ? '任务目标' : '通知内容'}<Textarea name="objective" required maxLength={16000}
            placeholder={gmail ? '例如：收到重要邮件时整理要点并提醒我' : '例如：会议时间变动时提前通知我'} /></label>
          {action === 'task' && <div className="form-pair">
            <label>每次最高费用（美元）<Input type="number" name="cost" required min="0.001" step="0.001" max="1000" defaultValue="0.5" /></label>
            <label>每次最长运行（分钟）<Input type="number" name="minutes" required min="1" step="1" max="1440" defaultValue="10" /></label>
          </div>}
          <div className="automation-actions">
            <Button type="submit" data-primary="true">保存规则</Button>
            <Button type="button" variant="ghost" onClick={closeEditor}>取消</Button>
          </div>
        </fieldset>
      </form>}
    </SettingsSection>
    {!!recent.length && <SettingsSection title={gmail ? '最近同步的邮件' : '最近同步的日程'}>
      {recent.map((row, index) => <div className="setting-row google-recent" key={row.id + '-' + row.at + '-' + index}>
        <div className="row-copy"><strong>{row.title}</strong>{row.detail && <p>{row.detail}</p>}</div>
        <time className="caption" dateTime={new Date(row.at).toISOString()}>{stamp(row.at)}</time>
      </div>)}
    </SettingsSection>}
    <AlertDialog open={disconnect} onOpenChange={setDisconnect}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>断开 Google 账号连接？</AlertDialogTitle>
          <AlertDialogDescription>本机所有项目的 Gmail 和日历同步都会停止。Kada 将清除登录令牌、同步进度和最近记录，保留登录凭据和规则。下次连接后，已启用的规则将用于新连接的账号。</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost">取消</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => void submit('disconnect')}>断开连接</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}

function WatchForm({ mode, data, gmail, disabled, acknowledgement, onDirty, onCancel, onCreateRule, onSubmit }: {
  mode: Extract<Mode, { kind: 'rule' | 'create' }>; data: WatchState; gmail: boolean; disabled: boolean;
  acknowledgement: string; onDirty: () => void; onCancel: () => void; onCreateRule: () => void;
  onSubmit: (action: 'save' | 'rule', fields: Record<string, unknown>) => void;
}) {
  const [profileId, setProfileId] = useState(data.profiles.length === 1 ? data.profiles[0]!.id : '');
  const [action, setAction] = useState('notify'), [error, setError] = useState('');
  const creatingRule = mode.kind === 'rule', profile = data.profiles.find(row => row.id === profileId);
  const scheduledRules = data.rules.filter(row => row.status === 'scheduled');
  const needsRule = !creatingRule && !scheduledRules.length;
  return <SettingsSection title={creatingRule ? `创建本机${gmail ? 'Gmail' : '日历'}事件任务` : `登记${gmail ? '邮箱' : '日历'}通知`}><form className="automation-form" onChange={onDirty} onSubmit={event => {
    event.preventDefault(); if (disabled || !profile || needsRule) return;
    const fields = new FormData(event.currentTarget); setError('');
    if (creatingRule) {
      const body: Record<string, unknown> = { profileId, action, objective: fields.get('objective') };
      if (action === 'task') { body.budget = { maxEstimatedCostUsd: Number(fields.get('cost')), maxDurationMs: Number(fields.get('minutes')) * 60000 }; }
      onSubmit('rule', body);
    } else {
      if (!fields.has('consent')) return;
      const rule = scheduledRules.find(row => row.id === fields.get('rule'));
      if (!rule || rule.event?.source !== 'webhook' || rule.event.type !== (gmail ? 'gmail-watch' : 'calendar-watch') || (gmail ? rule.event.equals?.profileId && rule.event.equals.profileId !== profileId || rule.event.equals?.account && rule.event.equals.account.toLowerCase() !== profile.account.toLowerCase() : rule.event.equals?.profileId !== profileId)) { setError('选择已为此来源安排的事件任务。'); return; }
      onSubmit('save', { name: fields.get('name'), profileId, routineId: rule.id, routineRevision: rule.revision, [gmail ? 'acknowledgeMailboxWatch' : 'acknowledgeChannelLifecycle']: true });
    }
  }}>
    <fieldset disabled={disabled}>
      {!data.profiles.length && <p className="error" role="alert">尚未配置来源，请先查看上方「来源配置说明」</p>}
      {!creatingRule && <label>本机名称<Input name="name" required maxLength={80} /></label>}
      {!!data.profiles.length && <label>固定{gmail ? '邮箱' : '日历'}来源
        <select name="profileId" required value={profileId} onChange={event => setProfileId(event.target.value)}>
          <option value="">选择来源</option>
          {data.profiles.map(row => <option key={row.id} value={row.id}>{row.id} · {row.account}{'calendarId' in row && ` / ${row.calendarId}`}</option>)}
        </select>
      </label>}
      {profile && <details className="automation-disclosure"><summary>核对来源配置</summary><ProfileDetails profile={profile} /></details>}
      {creatingRule ? <>
        <label>事件动作<select name="action" value={action} onChange={event => setAction(event.target.value)}><option value="notify">仅本机通知</option><option value="task">按明确预算执行任务</option></select></label>
        <label>通知内容或任务目标<Textarea name="objective" maxLength={16000} required /></label>
        {action === 'task' && <>
          <label>每次最高估算费用（美元）<Input name="cost" type="number" required min="0.001" max="1000" step="0.001" defaultValue="0.5" /></label>
          <label>每次最长运行（分钟）<Input name="minutes" type="number" required min="1" max="1440" step="1" defaultValue="10" /></label>
        </>}
        <p className="caption">只保存本项目的规则，不会登记云端通知、执行任务或批准操作。事件不含邮件正文、日程标题或参会人。</p>
      </> : needsRule ? <div className="automation-actions">
        <p className="caption">还没有已安排的事件任务</p>
        <Button type="button" variant="outline" onClick={onCreateRule}>创建事件任务</Button>
      </div> : <>
        <label>事件任务<select name="rule" required defaultValue={mode.ruleId}>
          <option value="">选择当前已安排任务</option>
          {scheduledRules.map(row => <option key={row.id} value={row.id}>{row.objective.slice(0, 90)} · 版本 {row.revision}</option>)}
        </select></label>
        {gmail && <p className="caption">每个 Gmail 邮箱只能设置一组推送。Kada 无法查询当前由哪个应用管理，登记或续期可能替换其他应用的设置。</p>}
        <label className="automation-check"><input key={profileId} name="consent" type="checkbox" required />{acknowledgement}</label>
      </>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="automation-actions">
        <Button variant="ghost" type="button" onClick={onCancel}>取消</Button>
        {!needsRule && <Button data-primary="true" type="submit" disabled={!data.profiles.length}>
          {creatingRule ? '只保存本机规则' : '明确登记通知'}
        </Button>}
      </div>
    </fieldset>
  </form></SettingsSection>;
}
