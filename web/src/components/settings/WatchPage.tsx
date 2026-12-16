// Declarative port of src/{gmail,calendar}-watch-page.ts, retaining original journals and lifecycle scopes.
import { useState } from 'react';
import { BellRing, CalendarCheck, ListChecks, Mail, MailOpen, Workflow } from 'lucide-react';
import { AppBrandMark } from './ProviderMark';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CopyActionButton, GuidedEmptyCanvas, SettingsEmptyState, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader, SettingsSection } from './SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { SetupDrawer } from './SetupInstructions';
import { useProject, useSettings, useUnsavedChanges } from './SettingsShell';
import { useWatchIntents, type WatchKind } from '@/lib/watch-intents';
import './automation.css';

type Profile = { id: string; account: string; callbackUrl: string } & ({ topic: string; subscription: string; labelIds: string[]; renewalMinutes: number; pushServiceAccountEmail?: string } | { calendarId: string; channelMinutes: number });
type Rule = { id: string; revision: number; status: string; action: string; objective: string; budget?: { maxEstimatedCostUsd: number; maxDurationMs: number }; event?: { source: string; type: string; equals?: Record<string, string> } };
type Watch = { id: string; name: string; profileId: string; account: string; calendarId?: string; state: string; enabled: boolean; revision: number; routineId: string; routineRevision: number; currentProfile: boolean; received: number; filtered: number; expiration?: number; cursor?: string; problem?: string; pending?: { kind: string; requestId: string }; pendingEvents?: number; channels?: { id: string; state: string; resourceId?: string; expiration?: number }[] };
export type WatchState = { workspace: string; profiles: Profile[]; watches: Watch[]; rules: Rule[]; assistants: { id: string; revision: number; name: string }[]; problem?: string };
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
  const { allowLeave } = useSettings();
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const intents = useWatchIntents(kind, data.workspace, async (action, id) => {
    await reload();
    setDirty(false);
    if (action === 'rule' && !gmail) setSourcesOpen(true);
    setMode(action === 'rule' ? gmail ? { kind: 'create', ruleId: id } : { kind: 'list' } : { kind: 'watch', id });
  });
  useProject(data.workspace); useUnsavedChanges(dirty, intents.busy);
  const visible = data.watches.filter(row => (filter === 'all' || (filter === 'active' ? row.state === 'active' : row.state !== 'active')) && [row.name, row.account, row.calendarId, row.profileId, states[row.state]].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const selected = mode.kind === 'watch' ? data.watches.find(row => row.id === mode.id) : undefined;
  const editing = mode.kind === 'rule' || mode.kind === 'create';
  function open(next: Mode) {
    if (intents.locked || (editing && mode.kind === next.kind) || (dirty && !allowLeave())) return;
    setDirty(false);
    setMode(next);
  }
  const acknowledgement = gmail ? '我授权 Kada 管理此账号的全部邮箱通知，已核对通知主题、订阅和接收地址，确认不会影响其他应用。' : '我授权 Kada 登记、按原期限续期并清理本机旧通知通道。首次同步只记录当前位置，不处理已有日程，也不补发遗漏的事件。';
  const empty = !data.watches.length && !editing && !intents.journal.pending;
  const needsRule = empty && !data.rules.some(rule => rule.status === 'scheduled');
  const actions = <>
    <Button variant={needsRule ? 'default' : 'outline'} disabled={intents.locked} onClick={() => open({ kind: 'rule' })}>创建事件任务</Button>
    <Button variant={editing || needsRule ? 'outline' : 'default'} disabled={intents.locked} onClick={() => open({ kind: 'create', ruleId: '' })}>登记{sourceTitle}通知</Button>
  </>;
  return <div className="settings-page reading-page automation-page">
    <SettingsPageHeader title={title} action={!empty && <div className="automation-actions">{actions}</div>} />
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
          {data.profiles.length ? '查看来源' : '如何配置'}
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
      action={actions}>
      {gmail ? <SettingsGuideGrid title="跟进重要邮件">
        <SettingsGuideCard icon={<Mail />} title="配置邮箱来源" description="确认邮箱通知未被占用" />
        <SettingsGuideCard icon={<MailOpen />} title="摘要与提醒" description="读取正文需另行授权" />
        <SettingsGuideCard icon={<Workflow />} title="交给事件任务" description="选本机提醒或限定助手预算" />
      </SettingsGuideGrid> : <SettingsGuideGrid title="跟进日程变化">
        <SettingsGuideCard icon={<CalendarCheck />} title="配置日历来源" description="选择要跟进的日历" />
        <SettingsGuideCard icon={<ListChecks />} title="准备会前资料" description="会议详情需单独授权" />
        <SettingsGuideCard icon={<BellRing />} title="跟进变更" description="本机提醒或让助手更新清单" />
      </SettingsGuideGrid>}
    </GuidedEmptyCanvas>}
    {data.watches.length > 0 && <SettingsSection title={`${sourceTitle}通知`}>
      <div className="list-toolbar"><ListSearchInput query={query} setQuery={setQuery} label={`搜索${sourceTitle}通知`} placeholder={`搜索${sourceTitle}通知…`} /><SettingsFilterSelect label={`筛选${sourceTitle}通知`} value={filter} onChange={setFilter} disabled={intents.busy || editing} options={[{ value: "all", label: "全部通知" }, { value: "active", label: "已登记" }, { value: "other", label: "其他状态" }]} /></div>
      <nav className="automation-list" aria-label={`${sourceTitle}通知`}>{visible.map(row => <Button key={row.id} variant="ghost" aria-current={selected?.id === row.id ? 'true' : undefined} disabled={intents.locked} onClick={() => open({ kind: 'watch', id: row.id })}><span><strong>{row.name}</strong><small>{row.account}{row.calendarId && ` / ${row.calendarId}`}</small></span><span className="caption">{states[row.state] || row.state}</span></Button>)}</nav>
      {!visible.length && <SettingsEmptyState icon={kind} title="没有符合筛选条件的通知"
        action={<Button variant="ghost" disabled={intents.busy || editing} onClick={() => { setQuery(''); setFilter('all'); }}>清除筛选</Button>} />}
    </SettingsSection>}
    {editing && <WatchForm key={mode.kind} mode={mode} data={data} gmail={gmail} disabled={intents.locked} acknowledgement={acknowledgement} onDirty={() => setDirty(true)} onCancel={() => open({ kind: 'list' })} onSubmit={(action, fields) => void intents.mutate(action, action === 'rule' ? '/rules' : '/watches', fields, action === 'rule' ? `创建${sourceTitle}事件任务` : `登记${sourceTitle}通知`)} />}
    {selected && <SettingsSection title="通知设置"><div className="automation-detail"><header><div><h3>{selected.name}</h3><p className="caption">{states[selected.state] || selected.state} · 受理 {selected.received} · 过滤 {selected.filtered} · 版本 {selected.revision}</p></div>{selected.currentProfile && selected.state !== 'stopped' && <Button variant="outline" disabled={intents.locked} onClick={() => void intents.mutate('enabled', `/watches/${selected.id}/enabled`, { revision: selected.revision, enabled: !selected.enabled }, '修改本机接收状态')}>{selected.enabled ? '暂停本机接收' : '恢复本机接收'}</Button>}</header>
      {selected.problem && <p className="error">{selected.problem}</p>}{selected.pending && <p className="caption">待确认操作 {selected.pending.kind} / {selected.pending.requestId}</p>}{Boolean(selected.pendingEvents) && <p>保留的事件批次：{selected.pendingEvents} 项待确认。</p>}{selected.state === 'resync-required' && <p className="error">同步位置已失效。自动同步已停止，遗漏的事件不会自动补发。</p>}{!selected.currentProfile && <p className="error">来源或密钥已更改。请先恢复登记时的配置。</p>}
      <p><code>{selected.account}{selected.calendarId && ` / ${selected.calendarId}`}</code></p><p className="caption">到期 {stamp(selected.expiration)} · 游标 {selected.cursor || '尚未确认基准'}</p><p>{data.rules.find(row => row.id === selected.routineId)?.objective}</p><p className="caption">关联任务 {selected.routineId} · 版本 {selected.routineRevision}</p>
      {selected.channels && <details className="automation-disclosure"><summary>本机保留的原通道（{selected.channels.length}）</summary>{selected.channels.map(channel => <div className="automation-info" key={channel.id}><code>{channel.id}</code><p className="caption">{channel.state} · 到期 {stamp(channel.expiration)}</p><p>{channel.resourceId || '资源编号尚未确认，等待携带准确原通道令牌的回调。'}</p><CopyActionButton text={channel.id} copyLabel="复制通道编号" /></div>)}</details>}
      {data.profiles.filter(row => row.id === selected.profileId).map(profile => <details className="automation-disclosure" key={profile.id}><summary>原云端来源配置</summary><ProfileDetails profile={profile} /></details>)}
      {selected.currentProfile && selected.state !== 'stopped' && <><p className="caption">暂停后，{gmail ? '邮箱仍会推送通知' : '日历推送和同步进度都会保留'}。</p><div className="automation-actions"><Button variant="outline" disabled={intents.locked} onClick={() => setConfirmation({ row: selected, action: 'renew' })}>续期</Button><Button variant="destructive" disabled={intents.locked} onClick={() => setConfirmation({ row: selected, action: 'stop' })}>{gmail ? '停止全部邮箱通知' : '停止本机通知通道'}</Button></div></>}
    </div></SettingsSection>}
    <AlertDialog open={Boolean(confirmation)} onOpenChange={open => { if (!open) setConfirmation(undefined); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{confirmation?.action === 'stop' ? gmail ? '停止全部邮箱通知？' : '停止本机通知通道？' : '续订此来源的通知？'}</AlertDialogTitle><AlertDialogDescription>{confirmation?.action === 'stop' ? gmail ? '这会停止此邮箱向所有项目和应用推送通知。已有任务和历史记录会保留。' : '将关闭本机登记的所有通知通道。不会删除日程或影响其他应用的独立通道。若缺少原登记信息，结果将保留为待确认。' : gmail ? '请确认此账号的通知仍由本机管理。续期会保留同步进度，但可能替换其他应用的邮箱推送设置。' : '将创建新通道并清理本机旧通道，保留同步进度。结果待确认的请求不会重复提交。'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel variant="ghost">取消</AlertDialogCancel><AlertDialogAction variant={confirmation?.action === 'stop' ? 'destructive' : 'default'} onClick={() => { if (confirmation) { const { row, action } = confirmation; void intents.mutate(action, `/watches/${row.id}/${action}`, { revision: row.revision, [gmail ? 'acknowledgeMailboxWatch' : 'acknowledgeChannelLifecycle']: true }, action === 'stop' ? '停止通知' : '续订通知'); } setConfirmation(undefined); }}>确认{confirmation?.action === 'stop' ? '停止' : '续期'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}

function WatchForm({ mode, data, gmail, disabled, acknowledgement, onDirty, onCancel, onSubmit }: { mode: Extract<Mode, { kind: 'rule' | 'create' }>; data: WatchState; gmail: boolean; disabled: boolean; acknowledgement: string; onDirty: () => void; onCancel: () => void; onSubmit: (action: 'save' | 'rule', fields: Record<string, unknown>) => void }) {
  const [profileId, setProfileId] = useState(''), [action, setAction] = useState('notify'), [error, setError] = useState('');
  const creatingRule = mode.kind === 'rule', profile = data.profiles.find(row => row.id === profileId);
  return <SettingsSection title={creatingRule ? `创建本机${gmail ? 'Gmail' : '日历'}事件任务` : `登记${gmail ? '邮箱' : '日历'}通知`}><form className="automation-form" onChange={onDirty} onSubmit={event => {
    event.preventDefault(); if (disabled) return; const fields = new FormData(event.currentTarget); setError('');
    if (creatingRule) {
      const body: Record<string, unknown> = { profileId, action, objective: fields.get('objective') };
      if (action === 'task') { body.budget = { maxEstimatedCostUsd: Number(fields.get('cost')), maxDurationMs: Number(fields.get('minutes')) * 60000 }; const role = data.assistants.find(row => row.id === fields.get('assistant')); if (role) body.assistant = { id: role.id, revision: role.revision }; }
      onSubmit('rule', body);
    } else {
      const rule = data.rules.find(row => row.id === fields.get('rule'));
      if (!profile || !rule || rule.status !== 'scheduled' || rule.event?.source !== 'webhook' || rule.event.type !== (gmail ? 'gmail-watch' : 'calendar-watch') || (gmail ? rule.event.equals?.profileId && rule.event.equals.profileId !== profileId || rule.event.equals?.account && rule.event.equals.account.toLowerCase() !== profile.account.toLowerCase() : rule.event.equals?.profileId !== profileId)) { setError('选择已为此来源安排的事件任务。'); return; }
      onSubmit('save', { name: fields.get('name'), profileId, routineId: rule.id, routineRevision: rule.revision, [gmail ? 'acknowledgeMailboxWatch' : 'acknowledgeChannelLifecycle']: true });
    }
  }}><fieldset disabled={disabled}>{!creatingRule && <label>本机名称<Input name="name" required maxLength={80} /></label>}<label>固定{gmail ? '邮箱' : '日历'}来源<select name="profileId" required value={profileId} onChange={event => setProfileId(event.target.value)}><option value="">选择来源</option>{data.profiles.map(row => <option key={row.id} value={row.id}>{row.id} · {row.account}{'calendarId' in row && ` / ${row.calendarId}`}</option>)}</select></label>{profile && <details className="automation-disclosure"><summary>核对来源配置</summary><ProfileDetails profile={profile} /></details>}
    {creatingRule ? <><label>事件动作<select name="action" value={action} onChange={event => setAction(event.target.value)}><option value="notify">仅本机通知</option><option value="task">按明确预算执行任务</option></select></label><label>通知内容或任务目标<Textarea name="objective" maxLength={16000} required /></label>{action === 'task' && <><label>当前项目助手<select name="assistant"><option value="">项目默认助手</option>{data.assistants.map(row => <option key={row.id} value={row.id}>{row.name} · 版本 {row.revision}</option>)}</select></label><label>每次最高估算费用（美元）<Input name="cost" type="number" required min="0.001" max="1000" step="0.001" defaultValue="0.5" /></label><label>每次最长运行（分钟）<Input name="minutes" type="number" required min="1" max="1440" step="1" defaultValue="10" /></label></>}<p className="caption">只保存本项目的规则，不会登记云端通知、执行任务或批准操作。事件不含邮件正文、日程标题或参会人。</p></> : <><label>事件任务<select name="rule" required defaultValue={mode.ruleId}><option value="">选择当前已安排任务</option>{data.rules.filter(row => row.status === 'scheduled').map(row => <option key={row.id} value={row.id}>{row.objective.slice(0, 90)} · 版本 {row.revision}</option>)}</select></label>{gmail && <p className="caption">每个 Gmail 邮箱只能设置一组推送。Kada 无法查询当前由哪个应用管理，登记或续期可能替换其他应用的设置。</p>}<label className="automation-check"><input type="checkbox" required />{acknowledgement}</label></>}
    {error && <p className="error" role="alert">{error}</p>}<div className="automation-actions"><Button variant="ghost" type="button" onClick={onCancel}>取消</Button><Button data-primary="true" type="submit">{creatingRule ? '只保存本机规则' : '明确登记通知'}</Button></div></fieldset></form></SettingsSection>;
}
