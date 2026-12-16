import { useEffect, useState } from 'react';
import { AppBrandMark, BrandDefinitions, McpBrandMark, ProviderDefinitions } from '@/components/settings/ProviderMark';
import { ArrowRight, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { api, canOpen, message, useRouteState } from '@/lib/api';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';
import { CopyActionButton, PageLoad, SettingRow, SettingsEmptyState, SettingsActionGrid, SettingsBentoRow, SettingsPageHeader, SettingsSection, SettingsSlideDrawer, UnsavedFooterBar, useSettingsLinks } from '@/components/settings/SettingsPrimitives';
import { ConfigReference } from '@/components/settings/SetupInstructions';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';

const connectionsCommand = 'npm run harness -- mcp connections';
const toolNames = new Map([
  ['search_gmail_messages', '搜索 Gmail 邮件'],
  ['get_gmail_message_content', '读取 Gmail 邮件内容'],
  ['list-events', '查看日历日程'],
]);

type Tool = { id: string; tool: string };
type McpState = { project: string; tools: Tool[] | null; connections: { id: string; tools: string[] }[] };
type Candidate = { id: string; revision: string; canListCalendars?: boolean };
type Source = Candidate & { email?: string; account?: string; calendarId?: string; timeZone?: string; allowAssistant?: boolean };
type Binding = { source: Source | null; connections: Candidate[] };
type Bindings = { gmail: Binding; calendar: Binding };
const identity = (value: Candidate | null) => value ? JSON.stringify([value.id, value.revision]) : '';
const signature = (tools: Tool[] | null) => tools === null ? 'null' : JSON.stringify(tools.map(identityTool).sort());
const identityTool = (tool: Tool) => JSON.stringify([tool.id, tool.tool]);

export function ProjectMcpPage() {
  const { data, setData, error } = useRouteState<McpState>('mcp');
  const [bindings, setBindings] = useState<Bindings>(), [bindingsError, setBindingsError] = useState('');
  const [inherit, setInherit] = useState(true), [selected, setSelected] = useState<Tool[]>([]);
  const [query, setQuery] = useState(''), [busy, setBusy] = useState(false), [status, setStatus] = useState('');
  const [guide, setGuide] = useState(false);
  const navigate = useNavigate();
  const { linkTo, notice } = useSettingsLinks();
  useProject(data?.project);
  const dirty = Boolean(data && signature(inherit ? null : selected) !== signature(data.tools));
  const [bindingDirty, setBindingDirty] = useState({ gmail: false, calendar: false });
  useUnsavedChanges(dirty || bindingDirty.gmail || bindingDirty.calendar, busy);
  useEffect(() => {
    if (!data) return;
    setInherit(data.tools === null);
    setSelected(data.tools ?? data.connections.flatMap(connection => connection.tools.map(tool => ({ id: connection.id, tool }))));
  }, [data]);
  useEffect(() => { let active = true; void api<Bindings>('mcp', 'bindings').then(value => { if (active) setBindings(value); })
    .catch(error => { if (active) setBindingsError(message(error)); }); return () => { active = false; }; }, []);
  useEffect(() => {
    if (!data) return;
    const scroll = () => { const id = location.hash.slice(1); if (id === 'settings' || id === 'app-bindings') document.getElementById(id)?.scrollIntoView({ block: 'start' }); };
    requestAnimationFrame(scroll); window.addEventListener('hashchange', scroll);
    return () => window.removeEventListener('hashchange', scroll);
  }, [data]);
  async function saveTools() {
    if (busy || !dirty) return;
    setBusy(true); setStatus('');
    try {
      await api('mcp', 'tools', 'PUT', { tools: inherit ? null : selected });
      setData(await api<McpState>('mcp', 'state'));
      try { setBindings(await api<Bindings>('mcp', 'bindings')); setBindingsError(''); }
      catch (error) { setBindingsError(message(error)); }
      setStatus('工具设置已保存'); toast.success('工具设置已保存');
    } catch (error) { setStatus(message(error)); toast.error(message(error)); }
    finally { setBusy(false); }
  }
  const normalized = query.trim().toLowerCase();
  const connections = data?.connections.map(connection => ({ ...connection, tools: connection.tools.filter(tool =>
    connection.id.toLowerCase().includes(normalized) || tool.toLowerCase().includes(normalized) || toolNames.get(tool)?.toLowerCase().includes(normalized)) })).filter(connection => connection.tools.length);
  const [serverId, setServerId] = useState<string>();
  const server = data?.connections.find(connection => connection.id === serverId);
  function manageConnections() {
    if (canOpen('connections')) navigate('/mcp-connections');
    else setGuide(true);
  }
  return <div className="settings-page reading-page mcp-page"><ProviderDefinitions /><BrandDefinitions /><SettingsPageHeader title="应用与能力" />
    {!data ? <PageLoad error={error} /> : <>
      <SettingsBentoRow label="项目能力概览">
        <article className="bento-card hero-instrument" id="settings">
          <h2 className="bento-label">项目工具范围<SlidersHorizontal size={16} /></h2>
          <strong className="bento-title">{inherit ? '沿用全局工具' : `项目自选 · ${selected.length} 项工具`}</strong>
          <div className="bento-foot">
            <label htmlFor="inherit">使用全局工具设置</label>
            <Switch id="inherit" checked={inherit} disabled={busy} onCheckedChange={value => { setInherit(value); setStatus(''); }} />
          </div>
        </article>
        <article className="bento-card">
          <h2 className="bento-label">能力概况</h2>
          <dl className="capability-stats">
            <div><dt>MCP 服务</dt><dd>{data.connections.length}</dd></div>
            <div><dt>工具模式</dt><dd>{inherit ? '全局' : '自选'}</dd></div>
            <div><dt>应用绑定</dt><dd>{bindings ? [bindings.gmail, bindings.calendar].filter(item => item.source).length : '—'}</dd></div>
          </dl>
          <div className="bento-foot">
            <Link className="bento-link" {...linkTo('skills')}>技能目录<ArrowRight /></Link>
            <button type="button" className="bento-link" disabled={busy} onClick={manageConnections}>MCP 连接<ArrowRight /></button>
          </div>
        </article>
      </SettingsBentoRow>
      {notice && <p className="settings-access-notice" role="status">{notice}</p>}
      {!inherit && <SettingsSection title="选择工具"><div className="list-toolbar"><ListSearchInput query={query} setQuery={setQuery} label="搜索连接或工具" placeholder="搜索连接或工具" /><small>保存工具范围后生效</small></div>
        {connections?.map(connection => <details className="tool-connection" key={connection.id} open={normalized ? true : undefined}><summary><McpBrandMark identity={connection.id} /><strong>{connection.id}</strong><span className="caption tabular-nums">{selected.filter(tool => tool.id === connection.id).length} / {data.connections.find(item => item.id === connection.id)?.tools.length} 项</span><ChevronDown /></summary><fieldset disabled={busy} aria-label={connection.id}>{connection.tools.map(tool => <SettingRow key={tool} className="tool-row" label={toolNames.get(tool) ?? tool} htmlFor={`tool-${connection.id}-${tool}`}><Switch id={`tool-${connection.id}-${tool}`} checked={selected.some(item => item.id === connection.id && item.tool === tool)} onCheckedChange={checked => { setSelected(previous => checked ? [...previous, { id: connection.id, tool }] : previous.filter(item => identityTool(item) !== identityTool({ id: connection.id, tool }))); setStatus(''); }} /></SettingRow>)}</fieldset></details>)}
        {!connections?.length && <SettingsEmptyState icon="mcp" title={data.connections.length ? '没有匹配的连接或工具' : '暂无已启用的 MCP 工具'} description={data.connections.length ? undefined : '先在 MCP 连接中启用工具'} />}</SettingsSection>}
      <UnsavedFooterBar dirty={dirty} busy={busy && dirty} status={status} onSave={() => void saveTools()} label="保存工具范围" />
      <div id="app-bindings">
        {bindingsError && <p className="error" role="alert">{bindingsError}</p>}
        {!bindings && !bindingsError && <p className="caption" role="status">正在读取应用连接…</p>}
        <SettingsActionGrid title="应用连接" columns={2}>
          {bindings && (['gmail', 'calendar'] as const).map(kind => <BindingEditor key={kind} kind={kind}
            value={bindings[kind]} busy={busy} setBusy={setBusy}
            onSaved={source => setBindings(previous => previous && ({ ...previous, [kind]: { ...previous[kind], source } }))}
            onDirty={value => setBindingDirty(previous => previous[kind] === value ? previous : { ...previous, [kind]: value })} />)}
          {data.connections.map(connection => <button type="button" key={connection.id} className="settings-action-card horizontal app-card"
            aria-haspopup="dialog" aria-expanded={connection.id === serverId} onClick={() => setServerId(connection.id)}>
            <McpBrandMark identity={connection.id} /><strong>{connection.id}</strong>
            <span className="binding-state" data-state={connection.tools.length ? 'ready' : 'idle'}>{connection.tools.length} 项工具</span>
            <ArrowRight className="card-arrow" />
          </button>)}
        </SettingsActionGrid>
      </div>
      <SettingsSlideDrawer title={server?.id} open={Boolean(server)} onOpenChange={open => { if (!open) setServerId(undefined); }}
        footer={<Button variant="outline" disabled={busy} onClick={() => { setServerId(undefined); manageConnections(); }}>管理 MCP 连接</Button>}>
        <h3>已启用的工具</h3>
        <ul className="server-tools">{server?.tools.map(tool => <li key={tool}>{toolNames.get(tool) ?? tool}</li>)}</ul>
        {server?.tools.some(tool => toolNames.get(tool)) && <ConfigReference>
          <ul>{server.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
        </ConfigReference>}
      </SettingsSlideDrawer>
    </>}
    <Dialog open={guide} onOpenChange={setGuide}>
      <DialogContent>
        <DialogTitle>通过终端打开 MCP 连接</DialogTitle>
        <DialogDescription>MCP 连接属于本机全局配置，需要从 Kada 终端获取一次性管理链接。运行下方命令，再打开终端显示的链接。</DialogDescription>
        <div className="setup-snippet instrument-tray">
          <pre><code>{connectionsCommand}</code></pre>
          <CopyActionButton text={connectionsCommand} />
        </div>
      </DialogContent>
    </Dialog>
  </div>;
}

function draftOf(source: Source | null) {
  return { connection: identity(source), email: source?.email ?? '', account: source?.account ?? '', calendarId: source?.calendarId ?? '', timeZone: source?.timeZone ?? '', allowAssistant: source?.allowAssistant === true };
}
function BindingEditor({ kind, value, busy, setBusy, onDirty, onSaved }: { onSaved: (source: Source | null) => void; kind: 'gmail' | 'calendar'; value: Binding; busy: boolean; setBusy: (value: boolean) => void; onDirty: (dirty: boolean) => void }) {
  const { source } = value;
  const [draft, setDraft] = useState(() => draftOf(value.source));
  const [baseline, setBaseline] = useState(() => JSON.stringify(draftOf(value.source)));
  const [status, setStatus] = useState(''), [calendars, setCalendars] = useState<{ id: string; title: string; timeZone?: string }[]>([]);
  const dirty = JSON.stringify(draft) !== baseline;
  useEffect(() => { onDirty(dirty); }, [dirty, onDirty]);
  useEffect(() => {
    if (!dirty) { const next = draftOf(value.source); setDraft(next); setBaseline(JSON.stringify(next)); }
    // A tool-scope refresh updates availability, retaining any unsaved binding input.
  }, [value]);
  const name = kind === 'gmail' ? 'Gmail' : 'Google 日历';
  const eligible = value.connections.find(item => identity(item) === draft.connection);
  const sourceAvailable = source && value.connections.some(item => identity(item) === identity(source));
  const patch = (changes: Partial<typeof draft>) => { setDraft(previous => ({ ...previous, ...changes })); setStatus(''); };
  async function save(method: 'PUT' | 'DELETE') {
    if (busy || method === 'PUT' && !eligible) return;
    setBusy(true); setStatus('正在保存…');
    const body = eligible && method === 'PUT' ? { id: eligible.id, revision: eligible.revision, allowAssistant: draft.allowAssistant,
      ...(kind === 'gmail' ? { email: draft.email.trim() } : { account: draft.account.trim(), calendarId: draft.calendarId.trim(), timeZone: draft.timeZone.trim() }) } : undefined;
    try {
      const saved = await api<{ source: Source | null }>('mcp', kind + '-source', method, body);
      const next = draftOf(saved.source); onSaved(saved.source); setDraft(next); setBaseline(JSON.stringify(next));
      if (method === 'DELETE') setCalendars([]);
      setStatus(method === 'PUT' ? '已保存绑定' : '已解除绑定'); toast.success(`${name}${method === 'PUT' ? '绑定已保存' : '绑定已解除'}`);
    } catch (error) { setStatus(message(error)); toast.error(message(error)); }
    finally { setBusy(false); }
  }
  async function discover() {
    if (busy || !eligible?.canListCalendars || !draft.account.trim()) return;
    setBusy(true); setStatus('正在读取日历…');
    try { const result = await api<{ calendars: typeof calendars }>('mcp', 'calendar-options', 'POST', { id: eligible.id, revision: eligible.revision, account: draft.account.trim() }); setCalendars(result.calendars); setStatus(result.calendars.length ? '请选择日历' : '此账号没有可选日历'); }
    catch (error) { setStatus(message(error)); }
    finally { setBusy(false); }
  }
  const [open, setOpen] = useState(false);
  return <>
    <button className="settings-action-card horizontal app-card" type="button" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <AppBrandMark app={kind} />
      <span className="app-identity">
        <strong>{name}</strong>
        <span className="binding-state" data-state={dirty || (source && !sourceAvailable) ? 'warn' : sourceAvailable ? 'ready' : 'idle'}
        title={source ? kind === 'gmail' ? source.email : `${source.account} / ${source.calendarId}` : undefined}>
          {dirty ? '尚未保存' : sourceAvailable ? '已连接' : source ? '需更新' : '未连接'}
        </span>
      </span>
      <ArrowRight className="card-arrow" />
    </button>
    <SettingsSlideDrawer title={name + ' 绑定'} open={open} onOpenChange={setOpen} footer={<>
      <Button type="button" variant="destructive" disabled={busy || !source} onClick={() => void save('DELETE')}>解除{kind === 'gmail' ? ' Gmail ' : '日历'}绑定</Button>
      <Button data-primary="true" type="submit" form={kind + '-binding'} disabled={busy || !eligible}>保存 {name}</Button>
    </>}>
    <form id={kind + '-binding'} onSubmit={event => { event.preventDefault(); void save('PUT'); }}><fieldset className="binding-fields" disabled={busy}>
      <SettingRow label="MCP 连接" htmlFor={`${kind}-connection`}><select id={`${kind}-connection`} value={draft.connection} disabled={!value.connections.length} onChange={event => { patch({ connection: event.target.value }); setCalendars([]); }}><option value="">{value.connections.length ? '选择已启用的连接' : '无可用的只读连接'}</option>{value.connections.map(item => <option key={identity(item)} value={identity(item)}>{item.id}</option>)}{draft.connection && !eligible && <option value={draft.connection} disabled>{source?.id || '原连接'}（设置已变化，请重新选择）</option>}</select></SettingRow>
      {!eligible && <p className="caption binding-help" role="status">{value.connections.length
        ? '请选择一个已启用的只读连接，再保存绑定。'
        : `暂未找到可用的 ${name} 只读连接。请先在「MCP 连接」中完成授权并开放当前项目权限。`}</p>}
      <ConfigReference referenceLabel="配置要求">
        <p>测试连接后，将以下只读工具加入当前项目。后台访问无法使用每次都需批准的工具。</p>
        <ul>{(kind === 'gmail' ? ['search_gmail_messages', 'get_gmail_message_content'] : ['list-events']).map(tool =>
          <li key={tool}>{toolNames.get(tool)} · <code>{tool}</code></li>)}</ul>
      </ConfigReference>
      {kind === 'gmail' ? <SettingRow label="邮箱地址" htmlFor="gmail-email"><Input id="gmail-email" type="email" maxLength={320} required value={draft.email} onChange={event => patch({ email: event.target.value })} /></SettingRow> : <>
        <SettingRow label="账号别名" htmlFor="calendar-account"><Input id="calendar-account" maxLength={64} required value={draft.account} onChange={event => { patch({ account: event.target.value }); setCalendars([]); }} /></SettingRow>
        {eligible?.canListCalendars && <Button variant="outline" className="discover-button" disabled={!draft.account.trim()} onClick={() => void discover()}>读取可用日历</Button>}
        {calendars.length > 0 && <SettingRow label="可用日历" htmlFor="calendar-options"><select id="calendar-options" defaultValue="" onChange={event => { const selected = calendars.find(item => item.id === event.target.value); if (selected) patch({ calendarId: selected.id, timeZone: draft.timeZone || selected.timeZone || '' }); }}><option value="">选择日历</option>{calendars.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></SettingRow>}
        <SettingRow label="日历 ID" htmlFor="calendar-id"><Input id="calendar-id" placeholder="primary" maxLength={512} required value={draft.calendarId} onChange={event => patch({ calendarId: event.target.value })} /></SettingRow>
        <SettingRow label="IANA 时区" htmlFor="calendar-zone"><Input id="calendar-zone" placeholder="Asia/Shanghai" maxLength={128} required value={draft.timeZone} onChange={event => patch({ timeZone: event.target.value })} /></SettingRow>
      </>}
      <SettingRow label={`允许助手访问${kind === 'gmail' ? ' Gmail' : '日历'}`} htmlFor={`${kind}-allow`}><Switch id={`${kind}-allow`} checked={draft.allowAssistant} onCheckedChange={allowAssistant => patch({ allowAssistant })} /></SettingRow>
      {status && <p role="status" className="caption">{status}</p>}
    </fieldset></form>
    </SettingsSlideDrawer>
  </>;
}
