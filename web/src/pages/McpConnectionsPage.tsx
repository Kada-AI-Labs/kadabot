// React adaptation of src/mcp-connections-page.ts and its revision-scoped tool controls.
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, Globe, Plus, ShieldCheck, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { toast } from '@/components/ui/sonner';
import { PageLoad, SettingRow, SettingsActionGrid, SettingsBentoRow, SettingsEmptyState, SettingsPageHeader, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, message, safeAuthUrl, useRouteState } from '@/lib/api';

type Connection = { id: string; transport: string; revision: string; enabled: boolean; allowedTools: string[]; approvalTools?: string[]; test?: { status: string; message?: string; tools?: { name: string; description?: string }[] }; oauth?: { credentialsSaved: boolean } };
type State = { connections: Connection[] };
const signature = (values: string[]) => JSON.stringify([...values].sort());

export default function McpConnectionsPage() {
  const { data, error, reload } = useRouteState<State>('connections');
  const [query, setQuery] = useState(''), [selected, setSelected] = useState<string>();
  const [register, setRegister] = useState(false), [definition, setDefinition] = useState('');
  const [busy, setBusy] = useState(false), [detailDirty, setDetailDirty] = useState(false), [status, setStatus] = useState(''), [authorization, setAuthorization] = useState('');
  useUnsavedChanges(Boolean(definition.trim()) || detailDirty, busy);
  const rows = data?.connections.filter(row => `${row.id} ${row.transport}`.toLowerCase().includes(query.trim().toLowerCase())) ?? [];
  function discardTools() { return !detailDirty || window.confirm('工具选择尚未保存。放弃这些修改并继续？'); }
  async function perform(work: () => Promise<string>) {
    if (busy) return;
    setBusy(true); setStatus(''); setAuthorization('');
    try { const text = await work(); setStatus(text); toast.success(text); }
    catch (error) { setStatus(message(error)); toast.error(message(error)); }
    finally { setBusy(false); }
  }
  async function action(connection: Connection, action: string, input?: unknown, saving = false) {
    if (!saving && !discardTools()) return;
    await perform(async () => {
      const result = await api<{ authorizationUrl?: string; test?: { status: string; message?: string } }>('connections', `connections/${encodeURIComponent(connection.id)}/${action}`, 'POST', input);
      if (action === 'login') {
        const url = result.authorizationUrl && safeAuthUrl(result.authorizationUrl);
        if (!url) throw new Error('登录地址无效。');
        setAuthorization(url);
      }
      await reload();
      if (action === 'test' && result.test?.status === 'failed') throw new Error(result.test.message || '连接测试失败');
      return ({ test: '连接测试通过', enable: '工具选择已保存', disable: '已停用连接', approval: '批准范围已保存', login: '请打开登录链接', logout: '已退出登录' })[action] || '连接已更新';
    });
  }
  const active = data?.connections.find(connection => connection.id === selected);
  function closeDrawer() {
    if (busy || !discardTools()) return;
    setRegister(false);
    setSelected(undefined);
    setDetailDirty(false);
    setAuthorization('');
    setStatus('');
  }
  const add = <Button data-primary="true" disabled={!data || busy} onClick={() => setRegister(true)}>
    <Plus />{definition.trim() ? '继续编辑连接' : '添加连接'}
  </Button>;
  return <div className="settings-page reading-page connections-page">
    <SettingsPageHeader title="MCP 连接" action={!!data?.connections.length && add} />
    {!data ? <PageLoad error={error} /> : <>
      {data.connections.length > 0 || query ? <>
        <div className="list-toolbar">
          <ListSearchInput query={query} setQuery={setQuery} disabled={busy} label="搜索连接" placeholder="搜索连接…" />
          <small>{rows.length} 个连接</small>
        </div>
        <SettingsActionGrid columns={2}>
          {rows.map(connection => <button key={connection.id} className="settings-action-card horizontal app-card"
            type="button" disabled={busy} aria-haspopup="dialog" aria-expanded={selected === connection.id}
            onClick={() => setSelected(connection.id)}>
            <span className="settings-icon-well"><Globe aria-hidden="true" /></span>
            <span className="row-copy"><strong>{connection.id}</strong><small>{connection.transport}</small></span>
            <span className="binding-state" data-state={connection.test?.status === 'failed' ? 'error' : connection.enabled ? 'ready' : 'idle'}>
              {connection.test?.status === 'failed' ? '测试失败' : connection.enabled ? '已启用' : '已停用'}
            </span>
            <ArrowRight className="card-arrow" />
          </button>)}
        </SettingsActionGrid>
        {!rows.length && <SettingsEmptyState icon="connections" title="没有匹配的连接" action={<Button variant="ghost" disabled={busy} onClick={() => setQuery('')}>清除搜索</Button>} />}
      </> : <SettingsBentoRow label="连接与权限">
        <article className="bento-card connection-hero">
          <span className="settings-icon-well"><Globe /></span>
          <h2 className="bento-title">尚未添加连接</h2>
          <p className="caption">粘贴 MCP 服务的 JSON 配置，测试后选择可用工具。</p>
          {add}
        </article>
        <div className="capability-grid">
          <div className="bento-card"><Terminal /><strong>本地服务</strong><span className="caption">stdio</span></div>
          <div className="bento-card"><Globe /><strong>远程服务</strong><span className="caption">HTTP · SSE</span></div>
          <div className="bento-card"><ShieldCheck /><strong>逐次审批</strong><span className="caption">发送消息或修改文件前可要求批准</span></div>
        </div>
      </SettingsBentoRow>}
      <SettingsSlideDrawer open={register || Boolean(active)} onOpenChange={open => { if (!open) closeDrawer(); }}
        title={register ? '添加或更新连接' : active?.id}
        footer={register ? <>
          <Button variant="ghost" type="button" disabled={busy} onClick={closeDrawer}>收起</Button>
          <Button type="submit" form="connection-register" data-primary="true" disabled={busy}>保存连接</Button>
        </> : active && <>
          <Button variant="ghost" disabled={busy} onClick={closeDrawer}>关闭</Button>
          <Button variant="outline" disabled={busy} onClick={() => void action(active, 'test')}>测试连接</Button>
        </>}>
        {register && <form id="connection-register" className="inline-editor" onSubmit={event => {
      event.preventDefault(); if (!discardTools()) return;
      void perform(async () => {
        let input: unknown;
        try { input = JSON.parse(definition); } catch { throw new Error('连接定义需为 JSON 对象。'); }
        if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('连接定义需为 JSON 对象。');
        const saved = await api<Connection>('connections', 'connections', 'POST', input);
        await reload(); setQuery(''); setSelected(saved.id); setDefinition(''); setRegister(false); return '已保存连接定义';
      });
    }}><label htmlFor="connection-definition">连接定义 JSON（stdio / http / sse）</label><Textarea id="connection-definition" data-drawer-focus required spellCheck={false} value={definition} disabled={busy} placeholder={'{"id":"my-app","transport":"http","url":"https://example.com/mcp"}'} onChange={event => setDefinition(event.target.value)} /><p className="caption">使用相同 ID 可更新定义；更新后需重新测试并选择工具。</p></form>}
        {active && <ConnectionDetail key={JSON.stringify(active)} connection={active} busy={busy} onDirty={setDetailDirty}
          action={(kind, input, saving) => void action(active, kind, input, saving)} />}
        {authorization && <div className="auth-event"><a href={authorization} target="_blank" rel="noopener noreferrer">继续 OAuth 登录 ↗</a></div>}
        {status && <p role="status" className="caption section-note">{status}</p>}
      </SettingsSlideDrawer>
    </>}
  </div>;
}

function ConnectionDetail({ connection, busy, onDirty, action }: { connection: Connection; busy: boolean; onDirty: (dirty: boolean) => void; action: (kind: string, input?: unknown, saving?: boolean) => void }) {
  const [tools, setTools] = useState(connection.allowedTools), [approvals, setApprovals] = useState(connection.approvalTools ?? []);
  const toolsDirty = signature(tools) !== signature(connection.allowedTools), approvalsDirty = signature(approvals) !== signature(connection.approvalTools ?? []);
  useEffect(() => { onDirty(toolsDirty || approvalsDirty); return () => onDirty(false); }, [toolsDirty, approvalsDirty, onDirty]);
  function save(kind: 'enable' | 'approval') {
    if ((kind === 'enable' && approvalsDirty || kind === 'approval' && toolsDirty) && !window.confirm('另一组工具选择尚未保存。放弃它并保存当前范围？')) return;
    action(kind, { revision: connection.revision, tools: kind === 'enable' ? tools : approvals }, true);
  }
  return <div className="connection-detail"><SettingRow label="启用连接" description={connection.test?.message || (connection.test?.status === 'ok' ? '测试通过' : '请先测试连接并选择工具')} htmlFor={`enable-${connection.id}`}><Switch id={`enable-${connection.id}`} checked={connection.enabled} disabled={busy || !connection.enabled && (connection.test?.status !== 'ok' || !connection.allowedTools.length)} onCheckedChange={value => action(value ? 'enable' : 'disable', value ? { revision: connection.revision, tools: connection.allowedTools } : undefined)} /></SettingRow>{connection.oauth && <div className="action-row"><Button variant="outline" disabled={busy} onClick={() => action('login')}>发起 OAuth 登录</Button><Button variant="destructive" disabled={busy || !connection.oauth.credentialsSaved} onClick={() => action('logout')}>退出登录</Button><small>{connection.oauth.credentialsSaved ? '已登录' : '未登录'}</small></div>}
    {connection.test?.status === 'ok' && <details className="tool-connection" open><summary>工具与单次批准<ChevronDown /></summary><fieldset disabled={busy}><legend className="caption section-note">已发现工具</legend>{connection.test.tools?.map(tool => <SettingRow label={<code>{tool.name}</code>} description={tool.description} key={tool.name} htmlFor={`enabled-${connection.id}-${tool.name}`}><Switch id={`enabled-${connection.id}-${tool.name}`} checked={tools.includes(tool.name)} onCheckedChange={checked => setTools(previous => checked ? [...previous, tool.name] : previous.filter(name => name !== tool.name))} /></SettingRow>)}<div className="action-row"><Button variant="outline" disabled={!tools.length} onClick={() => save('enable')}>保存工具选择</Button>{toolsDirty && <small>修改尚未保存</small>}</div>
      {connection.enabled && connection.allowedTools.length > 0 && <><p className="caption section-note">单次批准</p>{connection.allowedTools.map(name => <SettingRow key={name} label={<code>{name}</code>} htmlFor={`approval-${connection.id}-${name}`}><Switch id={`approval-${connection.id}-${name}`} checked={approvals.includes(name)} onCheckedChange={checked => setApprovals(previous => checked ? [...previous, name] : previous.filter(tool => tool !== name))} /></SettingRow>)}<div className="action-row"><Button variant="outline" onClick={() => save('approval')}>保存批准范围</Button>{approvalsDirty && <small>修改尚未保存</small>}</div></>}
    </fieldset></details>}
  </div>;
}
