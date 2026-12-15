// React adaptation of src/assistant-teams-page.ts. Original room APIs and pinned scopes are preserved.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ClipboardCheck, FileSearch, Plus, Workflow } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/sonner';
import { GuidedEmptyCanvas, PageLoad, SettingsEmptyState, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader, SettingsSection } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { TeamEditors } from '@/components/settings/TeamEditors';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, canOpen, downloadTeamAttachment, exchangeScopedLink, message, useRouteState } from '@/lib/api';
import { memberKey, teamLabels, type Member, type Question, type Run, type Team, type TeamMessage, type TeamsState, type WorkflowApproval } from '@/lib/teams';

type TeamDraft = { id?: string; revision?: number; title: string; members: Member[] };
const pathOf = (id: string) => 'teams/' + encodeURIComponent(id);
const label = (status: string) => teamLabels[status] || status;
const shortWorkspace = (workspace: string) => workspace.split(/[\\/]/).filter(Boolean).at(-1) || workspace;

export default function AssistantTeamsPage() {
  const { data, error, reload } = useRouteState<TeamsState>('teams');
  const [team, setTeam] = useState<Team>(), [draft, setDraft] = useState<TeamDraft>();
  const [busy, setBusy] = useState(false), [status, setStatus] = useState(''), [statusError, setStatusError] = useState(false);
  const [tab, setTab] = useState('members'), [query, setQuery] = useState('');
  const [editorGuard, setEditorGuard] = useState({ dirty: false, busy: false }), [workDirty, setWorkDirty] = useState(false), [workflowTarget, setWorkflowTarget] = useState('');
  const selected = useRef(''), viewVersion = useRef(0), mounted = useRef(true), pending = useRef<{ signature: string; id: string } | undefined>(undefined), busyRef = useRef(false);
  const navigate = useNavigate();
  useProject(data?.workspace);
  useUnsavedChanges(Boolean(draft) || editorGuard.dirty || workDirty, busy || editorGuard.busy);
  useEffect(() => () => { mounted.current = false; viewVersion.current++; }, []);
  function report(text: string, error = false) { if (mounted.current) { setStatus(text); setStatusError(error); } }
  async function loadTeam(id = selected.current, reset = false): Promise<Team> {
    const version = ++viewVersion.current;
    const [view, routines] = await Promise.all([api<Team>('teams', pathOf(id)), api<Team['routines']>('teams', pathOf(id) + '/routines')]);
    const next = { ...view, routines };
    if (version === viewVersion.current && mounted.current) {
      selected.current = id;
      setTeam(previous => {
        if (!previous || reset || previous.id !== next.id) return next;
        const messages = new Map(previous.messages.map(row => [row.id, row]));
        for (const row of next.messages) messages.set(row.id, row);
        const runs = new Map(previous.runs.map(row => [row.requestId, row]));
        for (const row of next.runs) runs.set(row.requestId, row);
        return { ...next, messages: [...messages.values()].sort((a, b) => a.id - b.id), runs: [...runs.values()], nextBefore: previous.nextBefore };
      });
      if (reset) { setTab('members'); setWorkflowTarget(''); setWorkDirty(false); }
    }
    return next;
  }
  useEffect(() => { if (data?.teams[0] && !selected.current) void loadTeam(data.teams[0].id, true).catch(error => report(message(error), true)); }, [data]);
  useEffect(() => {
    if (!team || draft || editorGuard.dirty || busy || !(team.active || team.routines.some(rule => rule.status === 'scheduled'))) return;
    let active = true, timer: ReturnType<typeof setTimeout>;
    const poll = async () => { try { if (!document.hidden && !busyRef.current) await loadTeam(); } catch (error) { if (active) report(message(error), true); } if (active) timer = setTimeout(() => void poll(), 2000); };
    timer = setTimeout(() => void poll(), 2000);
    return () => { active = false; clearTimeout(timer); };
  }, [team?.id, Boolean(team?.active), team?.routines.some(rule => rule.status === 'scheduled'), Boolean(draft), editorGuard.dirty, busy]);
  async function perform(work: () => Promise<string | void>) {
    if (busyRef.current) return false;
    busyRef.current = true; setBusy(true); report('');
    try { const text = await work(); if (text) { report(text); toast.success(text); } return true; }
    catch (error) { report(message(error), true); toast.error(message(error)); return false; }
    finally { busyRef.current = false; if (mounted.current) setBusy(false); }
  }
  function canSwitch() { if (draft || editorGuard.dirty || editorGuard.busy) { report('先保存或取消当前编辑。', true); return false; } return true; }
  function canReplaceWork() { return !workDirty || window.confirm('放弃尚未提交的工作目标与预算？'); }
  async function assistants() {
    if (busy || editorGuard.busy) return;
    try {
      if (!canOpen('assistants')) { const link = await api<{ url: string }>('teams', 'assistants-link', 'POST', {}); await exchangeScopedLink('assistants', link.url); }
      if (mounted.current) navigate('/project-assistants');
    } catch (error) { report(message(error), true); }
  }
  const choices = new Map<string, Member>();
  if (data) { for (const member of data.assistants) choices.set(memberKey(member, data.workspace), member); for (const member of draft?.members ?? []) choices.set(memberKey(member, data.workspace), member); }
  const teams = data?.teams.filter(team => team.title.toLowerCase().includes(query.trim().toLowerCase())) ?? [];
  const pendingCount = team ? team.questions.length + team.workflowApprovals.length + team.browserRequests.length + team.actionApprovals.filter(action => ['pending', 'dispatching', 'uncertain'].includes(action.status)).length : 0;
  const ready = Boolean(data && data.assistants.length >= 2);
  const createTeam = ready && !draft && !editorGuard.dirty && <Button
    variant={tab === 'members' ? 'default' : 'outline'} data-primary={tab === 'members' ? 'true' : undefined}
    disabled={busy || editorGuard.busy} onClick={() => {
      if (!canReplaceWork()) return;
      pending.current = undefined;
      setDraft({ title: '', members: [] });
    }}><Plus />新建团队</Button>;
  return <div className={`settings-page teams-page ${data?.teams.length || draft ? '' : 'reading-page'}`}>
    <SettingsPageHeader title="团队协作" action={data && data.teams.length > 0 && createTeam} />
    {!data ? <PageLoad error={error} /> : <>
      {data.teams.length === 0 && !draft ? <GuidedEmptyCanvas
        icon="teams" title="组建第一个团队"
        description={ready ? `已有 ${data.assistants.length} 位助手可加入团队` : '至少需要两位助手才能组队'}
        badge={<div className="member-readiness">
          <div role="meter" aria-label="组队所需助手" aria-valuenow={Math.min(2, data.assistants.length)} aria-valuemin={0} aria-valuemax={2}>
            <span data-ready={data.assistants.length > 0} /><span data-ready={ready} />
          </div>
          <span>{Math.min(2, data.assistants.length)} / 2 位助手就绪</span>
        </div>}
        action={ready ? createTeam : <Button data-primary="true" disabled={busy || editorGuard.busy} onClick={() => void assistants()}>管理助手</Button>}>
        <SettingsGuideGrid title="协作方式">
          <SettingsGuideCard icon={<FileSearch />} title="调研与撰写"
            description="一人查资料，一人撰写" />
          <SettingsGuideCard icon={<ClipboardCheck />} title="分析与复核"
            description="分开核对结论和证据" />
          <SettingsGuideCard icon={<Workflow />} title="流程审批与定时跟进"
            description="按日程执行，审批步骤由你确认" />
        </SettingsGuideGrid>
      </GuidedEmptyCanvas> : <div className="team-split">{data.teams.length > 0 && <aside className="team-list"><ListSearchInput query={query} setQuery={setQuery} label="搜索团队" placeholder="搜索团队…" /><nav aria-label="团队列表">{teams.map(item => <button type="button" key={item.id} className="assistant-choice" disabled={busy} aria-current={team?.id === item.id ? 'true' : undefined} onClick={() => { if (canSwitch()) void perform(async () => { await loadTeam(item.id, true); }); }}><KadaIcon name="teams" /><span><strong>{item.title}</strong><small>{item.members.length} 位成员</small></span></button>)}{!teams.length && <p className="caption section-note">没有匹配的团队</p>}</nav><Button variant="outline" className="section-note" disabled={busy} onClick={() => void assistants()}>管理助手</Button></aside>}
      <div className="team-detail">{draft ? <SettingsSection title={draft.id ? '编辑团队' : '新建团队'}><form className="inline-editor" onSubmit={event => { event.preventDefault(); void perform(async () => {
        if (draft.members.length < 2 || draft.members.length > 8) throw new Error('请选择 2–8 位不同成员。');
        const body = { title: draft.title, members: draft.members.map(member => ({ id: member.id, revision: member.revision, workspace: member.workspace || data.workspace })), ...(draft.id ? { revision: draft.revision } : {}) };
        const path = draft.id ? pathOf(draft.id) : 'teams', signature = JSON.stringify([path, body]);
        if (pending.current?.signature !== signature) pending.current = { signature, id: crypto.randomUUID() };
        const saved = await api<{ id: string }>('teams', path, draft.id ? 'PATCH' : 'POST', { ...body, requestId: pending.current.id });
        await reload(); await loadTeam(saved.id, true); setDraft(undefined); return '团队已保存';
      }); }}><fieldset disabled={busy}><label htmlFor="team-title">团队名称</label><Input id="team-title" autoFocus required maxLength={80} value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /><p className="caption section-note">选择 2 至 8 位助手。每位助手沿用所选版本和所属项目。</p><div className="member-picker">{[...choices].map(([key, member]) => <label className="member-pick" key={key}><input type="checkbox" checked={draft.members.some(item => memberKey(item, data.workspace) === key)} onChange={event => setDraft({ ...draft, members: event.target.checked ? [...draft.members, member] : draft.members.filter(item => memberKey(item, data.workspace) !== key) })} /><Avatar member={member} /><span className="row-copy"><strong>{member.name}</strong><small>{shortWorkspace(member.workspace || data.workspace)} · 修订 {member.revision}</small></span></label>)}</div><div className="action-row"><Button variant="ghost" onClick={() => setDraft(undefined)}>取消</Button><Button type="submit" data-primary="true">保存团队</Button></div></fieldset></form></SettingsSection>
        : team ? <><div className="team-heading"><div><h2>{team.title}</h2><small>{label(team.control)} · {label(team.status)}</small></div><Button variant="outline" disabled={busy || editorGuard.dirty} onClick={() => { pending.current = undefined; setDraft({ id: team.id, revision: team.revision, title: team.title, members: team.members }); }}>编辑团队</Button></div>
          <Tabs value={tab} onValueChange={value => { if (canSwitch()) setTab(String(value)); }}><TabsList variant="line" className="assistant-tabs team-tabs"><TabsTrigger value="members">成员 <span className="tabular-nums">{team.members.length}</span></TabsTrigger><TabsTrigger value="work">工作与派活{pendingCount > 0 && <span className="count-badge">{pendingCount}</span>}</TabsTrigger><TabsTrigger value="workflow">流程与日程</TabsTrigger></TabsList>
            <TabsContent value="members" keepMounted><Topology team={team} state={data} pendingCount={pendingCount} busy={busy} onPending={() => setTab('work')} onMember={id => { setWorkflowTarget('member:' + id); setTab('work'); }} /></TabsContent>
            <TabsContent value="work" keepMounted><TeamWork key={team.id} team={team} state={data} busy={busy} onDirty={setWorkDirty} requestedTarget={workflowTarget} perform={perform} refresh={loadTeam} /></TabsContent>
            <TabsContent value="workflow" keepMounted><TeamEditors state={data} team={team} refresh={() => loadTeam()} onDraft={setEditorGuard} report={report} workflowSaved={id => { setWorkflowTarget('workflow:' + id); }} /></TabsContent>
          </Tabs>
        </> : <PageLoad error={statusError ? status : ''} />}
      </div></div>}
      <p role="status" className={statusError ? 'error section-note' : 'caption section-note'}>{status}</p>
    </>}
  </div>;
}

function Avatar({ member }: { member: Member }) {
  const avatar = member.appearance?.avatar;
  const image = typeof avatar === 'string' && avatar.startsWith('data:image/') ? avatar : avatar && typeof avatar === 'object' && ['image/png', 'image/jpeg', 'image/webp'].includes(avatar.mime) && avatar.data.length <= 87384 && /^[A-Za-z0-9+/]+={0,2}$/.test(avatar.data) ? `data:${avatar.mime};base64,${avatar.data}` : undefined;
  return <span className="assistant-avatar">{image ? <img src={image} alt="" /> : [...member.name][0] || <KadaIcon name="assistants" />}</span>;
}

function Topology({ team, state, pendingCount, busy, onMember, onPending }: { team: Team; state: TeamsState; pendingCount: number; busy: boolean; onMember: (id: string) => void; onPending: () => void }) {
  const host = useRef<HTMLDivElement>(null), [paths, setPaths] = useState<string[]>([]);
  const left = Math.ceil((team.members.length - 1) / 2), right = team.members.length - 1 - left;
  useLayoutEffect(() => {
    const element = host.current; if (!element) return;
    const draw = () => {
      const bounds = element.getBoundingClientRect(), hub = element.querySelector<HTMLElement>('[data-side="hub"] .topology-node')?.getBoundingClientRect();
      if (!hub || !bounds.width) return;
      const next = [...element.querySelectorAll<HTMLElement>('[data-side]:not([data-side="hub"])')].map(row => {
        const peer = row.querySelector<HTMLElement>('.topology-node')!.getBoundingClientRect(), left = row.dataset.side === 'left';
        const x1 = (left ? hub.left : hub.right) - bounds.left, y1 = hub.top + hub.height / 2 - bounds.top, x2 = (left ? peer.right : peer.left) - bounds.left, y2 = peer.top + peer.height / 2 - bounds.top, mid = (x1 + x2) / 2;
        return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
      });
      setPaths(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    };
    const observer = new ResizeObserver(draw); observer.observe(element); for (const node of element.querySelectorAll('.topology-node')) observer.observe(node);
    draw(); return () => observer.disconnect();
  }, [team.id, JSON.stringify(team.members)]);
  return <section className="team-topology-stage"><div className="topology-heading"><p className="caption">{team.members.slice(0, 3).map(member => member.name).join('、')} · {team.members.length} 位助手</p><small>{team.messages.filter(row => row.role === 'user').length} 项任务</small></div>{pendingCount > 0 && <Button className="pending-link" variant="ghost" onClick={onPending}>{pendingCount} 项需要你处理 →</Button>}
    <div className="topology-canvas" ref={host}><svg className="topology-links" aria-hidden="true">{paths.map((path, index) => <path key={index} d={path} />)}</svg><ul className="topology-members" style={{ gridTemplateRows: `repeat(${Math.max(2, left * 2)}, minmax(40px, 1fr))` }}>{team.members.map((member, index) => {
      const side = index === 0 ? 'hub' : index <= left ? 'left' : 'right', position = side === 'left' ? index - 1 : index - left - 1;
      const presentation = state.assistants.find(role => memberKey(role, state.workspace) === memberKey(member, team.workspace)) ?? member;
      return <li key={memberKey(member, team.workspace)} data-side={side} style={{ gridColumn: side === 'hub' ? 2 : side === 'left' ? 1 : 3, gridRow: side === 'hub' ? `1 / span ${Math.max(2, left * 2)}` : `${1 + position * 2 + (side === 'right' ? left - right : 0)} / span 2` }}><button type="button" className="topology-node" disabled={busy || team.control !== 'active'} aria-label={`查看并向 ${member.name} 派活`} onClick={() => onMember(member.id)}><Avatar member={presentation} /><span className="topology-copy"><strong>{member.name}</strong>{side === 'hub' && <span className="topology-hub">协作中心</span>}<small>{member.model?.modelId || presentation.model?.modelId || '项目默认'}</small><small>{presentation.thinkingLevel ? `思考 ${presentation.thinkingLevel} · ` : ''}{(presentation.toolCount ?? 0) + (presentation.skillCount ?? 0)} 项能力{member.workspace && member.workspace !== state.workspace ? ' · 跨项目' : ''}</small>{team.active?.memberId === member.id && <small className="success">{label(team.status)}</small>}</span></button></li>;
    })}</ul></div>
  </section>;
}

type Perform = (work: () => Promise<string | void>) => Promise<boolean>;
function TeamWork({ team, state, busy, onDirty, requestedTarget, perform, refresh }: { team: Team; state: TeamsState; busy: boolean; onDirty: (dirty: boolean) => void; requestedTarget: string; perform: Perform; refresh: () => Promise<Team> }) {
  const [target, setTarget] = useState('member:' + (team.members[0]?.id || '')), [text, setText] = useState(''), [cost, setCost] = useState(''), [duration, setDuration] = useState(''), [tokens, setTokens] = useState(''), [files, setFiles] = useState(''), [mode, setMode] = useState('text'), [scope, setScope] = useState(false), [receipt, setReceipt] = useState('');
  const [open, setOpen] = useState(false), [query, setQuery] = useState(''), [filter, setFilter] = useState('all');
  const pending = useRef<{ signature: string; id: string; body: unknown } | undefined>(undefined);
  const [older, setOlder] = useState<TeamMessage[]>([]), [olderRuns, setOlderRuns] = useState<Run[]>([]), [cursor, setCursor] = useState(team.nextBefore);
  useEffect(() => { if (requestedTarget) { setTarget(requestedTarget); setOpen(true); setScope(false); } }, [requestedTarget]);
  useEffect(() => { onDirty(Boolean(text || files) && !receipt); return () => onDirty(false); }, [text, files, receipt, onDirty]);
  const flow = target.startsWith('workflow:') ? team.workflows.find(flow => flow.id === target.slice(9)) : undefined;
  const stale = target.startsWith('workflow:') ? !flow || flow.roomRevision !== team.revision : !team.members.some(member => 'member:' + member.id === target);
  const foreign = team.members.some(member => (member.workspace || team.workspace) !== state.workspace);
  const messages = [...new Map([...older, ...team.messages].map(row => [row.id, row])).values()].sort((a, b) => a.id - b.id);
  const runs = new Map([...olderRuns, ...team.runs].map(run => [run.requestId, run]));
  const requests = messages.filter(row => row.role === 'user').reverse();
  const group = (run: Run | undefined, row: TeamMessage) => {
    const status = team.active?.requestId === row.requestId ? team.status : run?.status || row.status || '';
    return status === 'waiting_user' ? 'attention' : status === 'running' ? 'running' : status === 'queued' ? 'waiting' : 'finished';
  };
  return <div className="team-work"><details className="tool-connection" open={open} onToggle={event => setOpen(event.currentTarget.open)}><summary>发起派活</summary><form className="inline-editor" onSubmit={event => { event.preventDefault(); void perform(async () => {
    if (stale) throw new Error('请重新选择当前执行对象。');
    if (foreign && !scope) throw new Error('请先核对并允许本次全部成员与项目范围。');
    const budget = { maxEstimatedCostUsd: Number(cost), maxDurationMs: Math.round(Number(duration) * 60000), ...(tokens ? { maxTotalTokens: Number(tokens) } : {}) };
    const body = { revision: team.revision, memberId: flow ? flow.steps[0]?.memberId || team.members[0]?.id : target.slice(7), message: text, budget,
      ...(flow ? { workflow: { id: flow.id, revision: flow.revision } } : {}), ...(flow?.context && mode === 'json' ? { input: JSON.parse(text) } : {}),
      ...(files.trim() ? { files: files.split(/\r?\n/).filter(Boolean) } : {}), ...(foreign ? { scope: team.members.map(member => ({ id: member.id, revision: member.revision, workspace: member.workspace || team.workspace })) } : {}),
    };
    const signature = JSON.stringify([team.id, target, text, budget, files, mode]);
    if (pending.current?.signature !== signature) pending.current = { signature, id: crypto.randomUUID(), body };
    const accepted = await api<{ status: string }>('teams', pathOf(team.id) + '/work', 'POST', { ...pending.current.body as object, requestId: pending.current.id });
    setReceipt('工作已提交 · ' + label(accepted.status)); await refresh(); return '工作已提交，进度与结果会显示在团队记录中';
  }); }}><fieldset disabled={busy}><label htmlFor="work-target">执行对象</label><select id="work-target" value={target} onChange={event => { setTarget(event.target.value); setScope(false); setReceipt(''); }}>{team.members.map(member => <option value={'member:' + member.id} key={member.id}>成员：{member.name}</option>)}{team.workflows.map(flow => <option key={flow.id} value={'workflow:' + flow.id} disabled={flow.roomRevision !== team.revision}>流程：{flow.title}{flow.roomRevision !== team.revision ? '（团队设置已变化）' : ''}</option>)}{stale && <option value={target} disabled>原执行对象已变化，请重新选择</option>}</select>
    {flow?.context && <><label htmlFor="work-input-mode">流程输入格式</label><select id="work-input-mode" value={mode} onChange={event => { setMode(event.target.value); setReceipt(''); }}><option value="text">文本</option><option value="json">JSON 对象</option></select></>}
    <label htmlFor="work-message">工作目标</label><Textarea id="work-message" required maxLength={8000} value={text} onChange={event => { setText(event.target.value); setReceipt(''); }} />
    <div className="budget-fields"><label htmlFor="work-cost">本次费用上限（USD）<Input id="work-cost" type="number" min="0.000001" step="any" required value={cost} onChange={event => { setCost(event.target.value); setReceipt(''); }} /></label><label htmlFor="work-duration">时长上限（分钟）<Input id="work-duration" type="number" min="0.01" step="any" required value={duration} onChange={event => { setDuration(event.target.value); setReceipt(''); }} /></label><label htmlFor="work-tokens">Token 上限（可选）<Input id="work-tokens" type="number" min="1" step="1" value={tokens} onChange={event => { setTokens(event.target.value); setReceipt(''); }} /></label></div>
    {foreign && <><p className="caption">{team.members.map(member => `${member.name} · ${shortWorkspace(member.workspace || team.workspace)}`).join('；')}</p><label className="checkbox-line"><input type="checkbox" required checked={scope} onChange={event => setScope(event.target.checked)} />允许本次工作使用所列全部成员与项目范围</label></>}
    <details><summary className="caption">附带项目文件</summary><label htmlFor="work-files">原项目相对路径（每行一个，最多 5 个）</label><Textarea id="work-files" value={files} onChange={event => { setFiles(event.target.value); setReceipt(''); }} /></details><div className="action-row">{pending.current && <Button variant="outline" onClick={() => { pending.current = undefined; setReceipt(''); }}>新一轮工作</Button>}<Button data-primary="true" type="submit" disabled={stale || team.control !== 'active'}>发送工作请求</Button></div><p className="caption" role="status">{receipt}</p>
  </fieldset></form></details>
    <TeamDecisions team={team} busy={busy} perform={perform} refresh={refresh} />
    <div className="list-toolbar"><ListSearchInput query={query} setQuery={setQuery} label="筛选任务或成员" placeholder="筛选任务或成员…" /><SettingsFilterSelect label="筛选工作状态" value={filter} onChange={setFilter} options={[{ value: 'all', label: '全部状态' }, { value: 'attention', label: '待处理' }, { value: 'running', label: '进行中' }, { value: 'waiting', label: '排队中' }, { value: 'finished', label: '已结束' }]} /></div>
    {requests.filter(row => (filter === 'all' || filter === group(runs.get(row.requestId), row)) && [row.text, row.name, ...messages.filter(item => item.requestId === row.requestId).map(item => item.text)].join('\n').toLowerCase().includes(query.trim().toLowerCase())).map(row => {
      const run = runs.get(row.requestId), events = messages.filter(item => item.requestId === row.requestId && item.role !== 'user'), status = team.active?.requestId === row.requestId ? team.status : run?.status || row.status || 'pending';
      return <article key={row.id} className="work-entry"><div className="action-row"><span className="count-badge">{run?.stop && !run.stop.confirmed ? '正在停止' : label(status)}</span><small>{new Date(row.at).toLocaleString('zh-CN')}</small></div><p className="memory-text">{row.text}</p><p className="caption">指派给 {row.name}</p><Attachments team={team} row={row} perform={perform} />
        {run?.summary && <details><summary>查看执行结果</summary><pre>{run.summary}</pre></details>}{run?.workflow && <details><summary>流程进度 · 第 {run.workflow.step + 1} / {run.workflow.total} 步</summary>{run.workflow.results.map((result, index) => <article key={index}><strong>{result.title}</strong><pre>{result.summary}</pre>{result.route !== undefined && <pre>{JSON.stringify(result.route, null, 2)}</pre>}</article>)}</details>}
        {events.length > 0 && <details><summary>活动记录 · {events.length}</summary>{events.map(event => <TeamEvent key={event.id} row={event} team={team} perform={perform} />)}</details>}
        {run && !run.stop && ['running', 'queued', 'waiting_user'].includes(run.status) && <Button variant="destructive" disabled={busy} onClick={() => void perform(async () => { await api('teams', `${pathOf(team.id)}/work/${encodeURIComponent(run.requestId)}/stop`, 'POST', { version: run.controlVersion, requestId: 'page-stop-' + run.controlVersion }); await refresh(); return '已停止选定工作，其他工作继续'; })}>停止这次工作</Button>}
      </article>;
    })}{!requests.length && <SettingsEmptyState icon="teams" title="暂无任务" description="选择成员或流程，填写目标和预算" />}
    <details className="history"><summary>团队活动记录</summary>{messages.map(row => <TeamEvent key={row.id} row={row} team={team} perform={perform} />)}{cursor && <Button variant="outline" disabled={busy} onClick={() => void perform(async () => { const page = await api<Team>('teams', pathOf(team.id) + '?before=' + cursor); setOlder(previous => [...previous, ...page.messages]); setOlderRuns(previous => [...previous, ...page.runs]); setCursor(page.nextBefore); })}>加载更早记录</Button>}</details>
  </div>;
}

function TeamEvent({ row, team, perform }: { row: TeamMessage; team: Team; perform: Perform }) {
  return <article className="work-event"><small>{new Date(row.at).toLocaleString('zh-CN')}</small><strong>{row.name}{row.toName ? ' → ' + row.toName : ''}</strong><pre>{row.text}</pre><Attachments row={row} team={team} perform={perform} /></article>;
}
function Attachments({ row, team, perform }: { row: TeamMessage; team: Team; perform: Perform }) {
  return <>{row.attachments?.map(file => <Button variant="outline" key={file.id} onClick={() => void perform(() => downloadTeamAttachment(`${pathOf(team.id)}/attachments/${row.id}/${file.id}`, file.name))}>下载 {file.name}</Button>)}</>;
}
function TeamDecisions({ team, busy, perform, refresh }: { team: Team; busy: boolean; perform: Perform; refresh: () => Promise<Team> }) {
  return <div className="team-decisions">{team.questions.map(question => <QuestionEditor key={question.turnId + '/' + question.id} question={question} team={team} busy={busy} perform={perform} refresh={refresh} />)}{team.workflowApprovals.map(approval => <WorkflowDecision key={approval.turnId + '/' + approval.id + '/' + approval.digest} team={team} approval={approval} busy={busy} perform={perform} refresh={refresh} />)}
    {team.actionApprovals.filter(approval => ['pending', 'dispatching', 'uncertain'].includes(approval.status)).map(approval => <section className="decision-entry" key={approval.id}><h3>动作审批 · {approval.member.name}</h3><p>{approval.connection} / {approval.tool} · {label(approval.status)}</p><pre>{JSON.stringify(approval.arguments, null, 2)}</pre>{approval.result && <pre>{approval.result}</pre>}{approval.status === 'pending' && <div className="action-row">{[['allow', '批准本次动作'], ['deny', '拒绝本次动作']].map(([decision, text]) => <Button variant="outline" key={decision} disabled={busy} onClick={() => void perform(async () => { await api('teams', `${pathOf(team.id)}/actions/${approval.id}`, 'POST', { decision, digest: approval.digest }); await refresh(); return '审批结果已提交'; })}>{text}</Button>)}</div>}</section>)}
    {team.browserRequests.map(question => <section className="decision-entry" key={question.turnId + '/' + question.questionId}><h3>浏览器请求 · {question.name}</h3><p>{question.text}</p><p className="caption">密码和验证码请在原浏览器中输入。</p><div className="action-row">{[['takeover', '接管原浏览器'], ['continue', '回交并继续'], ['decline', '拒绝此步骤']].map(([action, text]) => <Button variant="outline" key={action} disabled={busy} onClick={() => void perform(async () => { await api('teams', `${pathOf(team.id)}/browser-requests/${question.turnId}/${question.questionId}`, 'POST', { action }); await refresh(); return '已收到浏览器操作结果'; })}>{text}</Button>)}</div></section>)}
  </div>;
}
function QuestionEditor({ question, team, busy, perform, refresh }: { question: Question; team: Team; busy: boolean; perform: Perform; refresh: () => Promise<Team> }) {
  const key = 'kada-room-question:' + JSON.stringify([team.workspace, team.id, question.turnId, question.id]);
  const [draft, setDraft] = useState<{ text: string; pending?: { text: string; id: string } }>(() => { const saved = sessionStorage.getItem(key); return saved ? JSON.parse(saved) : { text: '' }; });
  function change(value: typeof draft) { sessionStorage.setItem(key, JSON.stringify(value)); setDraft(value); }
  async function answer(text: string) {
    if (!text.trim()) throw new Error('请选择一项或输入答复。');
    const pending = draft.pending?.text === text ? draft.pending : { text, id: crypto.randomUUID() };
    change({ text, pending });
    await api('teams', `${pathOf(team.id)}/questions/${encodeURIComponent(question.turnId)}/${question.id}`, 'POST', { requestId: pending.id, text: pending.text });
    sessionStorage.removeItem(key); await refresh(); return '已提交答复，该成员将继续工作';
  }
  return <section className="decision-entry"><h3>成员提问 · {question.name}</h3><p className="memory-text">{question.text}</p>{question.detail && <pre>{question.detail}</pre>}<div className="action-row">{question.options.map(option => <Button variant="outline" disabled={busy} key={option} onClick={() => void perform(() => answer(option))}>{option}</Button>)}</div><form className="inline-editor" onSubmit={event => { event.preventDefault(); void perform(() => answer(draft.text)); }}><Textarea aria-label="答复或补充说明" maxLength={32000} required value={draft.text} disabled={busy} onChange={event => change({ ...draft, text: event.target.value })} /><Button variant="outline" type="submit" disabled={busy}>发送本次答复</Button><p className="caption">原工作有效至 {new Date(question.deadlineAt).toLocaleString()} · 应用动作须另行审批</p></form></section>;
}
function WorkflowDecision({ team, approval, busy, perform, refresh }: { team: Team; approval: WorkflowApproval; busy: boolean; perform: Perform; refresh: () => Promise<Team> }) {
  const [notes, setNotes] = useState('');
  return <section className="decision-entry"><h3>流程决策 · {approval.title}</h3><pre>{approval.prompt}</pre><p className="caption">有效至 {new Date(approval.expiresAt).toLocaleString()}</p><details><summary>原输入与前步结果</summary><pre>{JSON.stringify({ input: approval.input, previousResult: approval.previousResult }, null, 2)}</pre></details><label>备注（可选）<Textarea maxLength={1000} value={notes} disabled={busy} onChange={event => setNotes(event.target.value)} /></label><div className="action-row">{[['approve', '批准'], ['reject', '拒绝']].map(([decision, text]) => <Button variant="outline" disabled={busy} key={decision} onClick={() => void perform(async () => { await api('teams', `${pathOf(team.id)}/workflow-approvals/${approval.turnId}/${approval.id}`, 'POST', { decision, digest: approval.digest, ...(notes ? { notes } : {}) }); await refresh(); return '已记录流程决定，应用写入仍需单独审批'; })}>{text}</Button>)}</div></section>;
}
