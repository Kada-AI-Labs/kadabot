// React adaptation of src/mcp-connections-page.ts and its revision-scoped tool controls.
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check, ChevronDown, Globe, Plus, ShieldCheck, Terminal, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { PageLoad, SegmentedControl, SettingRow, SettingsActionGrid, SettingsBentoRow, SettingsEmptyState, SettingsPageHeader, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { BrandDefinitions, McpBrandMark, ProviderDefinitions, ProviderMark } from '@/components/settings/ProviderMark';
import { useUnsavedChanges } from '@/components/settings/SettingsShell';
import { OAuthLink } from '@/components/settings/OAuthLink';
import { useDiscardConfirmation } from '@/components/settings/useDiscardConfirmation';
import { api, message, safeAuthUrl, useRouteState } from '@/lib/api';

type Connection = { id: string; transport: string; revision: string; enabled: boolean; allowedTools: string[]; approvalTools?: string[]; test?: { status: string; message?: string; tools?: { name: string; description?: string }[] }; oauth?: { credentialsSaved: boolean } };
type State = { connections: Connection[] };
type Mode = 'remote' | 'stdio';
type RemoteProtocol = 'http' | 'sse';
type Entry = { id: string; key: string; value: string };
type Draft = {
  mode: Mode;
  id: string;
  protocol: RemoteProtocol;
  url: string;
  oauth: boolean;
  headers: Entry[];
  command: string;
  args: string;
  env: Entry[];
};

const idPattern = /^[a-z0-9][a-z0-9-]{0,31}$/;
const envPattern = /^[A-Za-z_][A-Za-z0-9_]*$/;
const headerPattern = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const signature = (values: string[]) => JSON.stringify([...values].sort());

function emptyDraft(): Draft {
  return { mode: 'remote', id: '', protocol: 'http', url: '', oauth: false, headers: [], command: '', args: '', env: [] };
}

export function parseArgs(input: string): string[] {
  const args: string[] = [];
  let current = '', quote: '"' | "'" | null = null, hasToken = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === '\\' && quote === '"' && i + 1 < input.length) { current += input[++i]!; }
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch; hasToken = true;
    } else if (/\s/.test(ch)) {
      if (hasToken) { args.push(current); current = ''; hasToken = false; }
    } else {
      current += ch; hasToken = true;
    }
  }
  if (quote) throw new Error('启动参数中存在未闭合的引号。');
  if (hasToken) args.push(current);
  return args;
}

function collectMap(entries: Entry[], keyPattern: RegExp, keyLabel: string): Record<string, string> | undefined {
  const rows = entries.map(row => ({ key: row.key.trim(), value: row.value.trim() })).filter(row => row.key || row.value);
  if (!rows.length) return undefined;
  const out: Record<string, string> = {};
  for (const row of rows) {
    if (!row.key || !keyPattern.test(row.key)) throw new Error(`${keyLabel}格式无效。`);
    if (!row.value || !envPattern.test(row.value)) throw new Error(`「${row.key}」对应的环境变量名格式无效。`);
    out[row.key] = row.value;
  }
  return out;
}

export function buildMcpPayload(draft: Draft): Record<string, unknown> {
  const id = draft.id.trim();
  if (!idPattern.test(id)) throw new Error('连接标识需为 1–32 位小写字母、数字或短横线。');
  if (draft.mode === 'stdio') {
    const command = draft.command.trim();
    if (!command) throw new Error('请填写启动命令。');
    const args = parseArgs(draft.args);
    const env = collectMap(draft.env, envPattern, '环境变量名');
    return { id, transport: 'stdio', command, ...(args.length ? { args } : {}), ...(env ? { env } : {}) };
  }
  let parsed: URL;
  try { parsed = new URL(draft.url.trim()); }
  catch { throw new Error('请填写完整的 HTTP 或 HTTPS 服务地址。'); }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('服务地址仅支持标准 HTTP/HTTPS，且不含查询参数或凭据。');
  }
  const headers = draft.oauth ? undefined : collectMap(draft.headers, headerPattern, '请求头名称');
  return { id, transport: draft.protocol, url: parsed.href, ...(draft.oauth ? { oauth: true } : headers ? { headers } : {}) };
}

function draftHasContent(draft: Draft) {
  return Boolean(draft.id.trim() || draft.url.trim() || draft.command.trim() || draft.args.trim() || draft.oauth ||
    draft.headers.some(row => row.key.trim() || row.value.trim()) || draft.env.some(row => row.key.trim() || row.value.trim()));
}

export default function McpConnectionsPage() {
  const { data, error, reload } = useRouteState<State>('connections');
  const [query, setQuery] = useState(''), [selected, setSelected] = useState<string>();
  const [register, setRegister] = useState(false), [jsonMode, setJsonMode] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft), [definition, setDefinition] = useState('');
  const [busy, setBusy] = useState(false), [detailDirty, setDetailDirty] = useState(false);
  const [problem, setProblem] = useState(''), [status, setStatus] = useState(''), [authorization, setAuthorization] = useState('');
  const dirtyRegister = jsonMode ? Boolean(definition.trim()) : draftHasContent(draft);
  useUnsavedChanges(dirtyRegister || detailDirty, busy);
  const rows = data?.connections.filter(row => `${row.id} ${row.transport}`.toLowerCase().includes(query.trim().toLowerCase())) ?? [];

  const { confirmDiscard, discardDialog } = useDiscardConfirmation();
  const [detailVersion, setDetailVersion] = useState(0);
  function discardTools(proceed: () => void) {
    if (busy) return;
    if (detailDirty) confirmDiscard('工具选择尚未保存。继续后将放弃这些修改。', proceed);
    else proceed();
  }

  async function perform(work: () => Promise<string>, showInlineError = false) {
    if (busy) return;
    setBusy(true); setStatus(''); setProblem(''); setAuthorization('');
    try { const text = await work(); setStatus(text); toast.success(text); }
    catch (error) {
      const text = message(error);
      if (showInlineError) setProblem(text);
      else setStatus(text);
      toast.error(text);
    }
    finally { setBusy(false); }
  }

  async function action(connection: Connection, kind: string, input?: unknown) {
    await perform(async () => {
      const result = await api<{ authorizationUrl?: string; test?: { status: string; message?: string } }>('connections', `connections/${encodeURIComponent(connection.id)}/${kind}`, 'POST', input);
      if (kind === 'login') {
        const url = result.authorizationUrl && safeAuthUrl(result.authorizationUrl);
        if (!url) throw new Error('登录地址无效。');
        setAuthorization(url);
      }
      await reload();
      if (detailDirty) setDetailVersion(version => version + 1);
      if (kind === 'test' && result.test?.status === 'failed') throw new Error(result.test.message || '连接测试失败');
      return ({ test: '连接测试通过', enable: '工具选择已保存', disable: '已停用连接', approval: '批准范围已保存', login: '请打开登录链接', logout: '已退出登录' })[kind] || '连接已更新';
    });
  }

  const active = data?.connections.find(connection => connection.id === selected);

  function closeModal() {
    discardTools(() => {
      setRegister(false);
      setSelected(undefined);
      setDetailDirty(false);
      setAuthorization('');
      setProblem('');
      setStatus('');
    });
  }

  function submitConnection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void perform(async () => {
      let input: unknown;
      if (jsonMode) {
        try { input = JSON.parse(definition); }
        catch { throw new Error('连接定义需为合法的 JSON 对象。'); }
        if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('连接定义需为 JSON 对象。');
      } else {
        input = buildMcpPayload(draft);
      }
      const saved = await api<Connection>('connections', 'connections', 'POST', input);
      await reload();
      setQuery('');
      setSelected(saved.id);
      setDraft(emptyDraft());
      setDefinition('');
      setJsonMode(false);
      setRegister(false);
      return '已保存连接';
    }, true);
  }

  function updateEntry(kind: 'headers' | 'env', id: string, field: 'key' | 'value', value: string) {
    setDraft(prev => ({ ...prev, [kind]: prev[kind].map(row => row.id === id ? { ...row, [field]: value } : row) }));
    setProblem('');
  }

  function addEntry(kind: 'headers' | 'env') {
    setDraft(prev => ({ ...prev, [kind]: [...prev[kind], { id: crypto.randomUUID(), key: '', value: '' }] }));
  }

  function removeEntry(kind: 'headers' | 'env', id: string) {
    setDraft(prev => ({ ...prev, [kind]: prev[kind].filter(row => row.id !== id) }));
    setProblem('');
  }

  const canSubmit = jsonMode
    ? Boolean(definition.trim())
    : Boolean(draft.id.trim() && (draft.mode === 'remote' ? draft.url.trim() : draft.command.trim()));

  const add = <Button data-primary="true" disabled={!data || busy} onClick={() => { setProblem(''); setRegister(true); }}>
    <Plus />{dirtyRegister ? '继续编辑连接' : '添加连接'}
  </Button>;

  return <div className="settings-page reading-page connections-page">
    <ProviderDefinitions />
    <BrandDefinitions />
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
            <McpBrandMark identity={connection.id} />
            <span className="row-copy"><strong>{connection.id}</strong><small>{connection.transport === 'stdio' ? '本地命令' : connection.transport.toUpperCase()}</small></span>
            <span className="binding-state" data-state={connection.test?.status === 'failed' ? 'error' : connection.enabled ? 'ready' : 'idle'}>
              {connection.test?.status === 'failed' ? '测试失败' : connection.enabled ? '已启用' : '已停用'}
            </span>
            <ArrowRight className="card-arrow" />
          </button>)}
        </SettingsActionGrid>
        {!rows.length && <SettingsEmptyState icon="connections" title="没有匹配的连接" action={<Button variant="ghost" disabled={busy} onClick={() => setQuery('')}>清除搜索</Button>} />}
      </> : <SettingsBentoRow label="连接与权限">
        <article className="bento-card connection-hero">
          <ProviderMark provider="mcp" />
          <h2 className="bento-title">尚未添加连接</h2>
          <p className="caption">连接远程或本地 MCP 服务，测试后选择可用工具。</p>
          {add}
        </article>
        <div className="capability-grid">
          <div className="bento-card"><Globe /><strong>远程服务</strong><span className="caption">HTTP · SSE · OAuth</span></div>
          <div className="bento-card"><Terminal /><strong>本地命令</strong><span className="caption">本机 stdio 工具服务</span></div>
          <div className="bento-card"><ShieldCheck /><strong>逐次审批</strong><span className="caption">发送消息或修改文件前可要求批准</span></div>
        </div>
      </SettingsBentoRow>}
      <SettingsSlideDrawer open={register || Boolean(active)} onOpenChange={open => { if (!open) closeModal(); }}
        title={register ? '添加连接' : active?.id}
        footer={register ? <>
          <Button variant="ghost" type="button" disabled={busy} onClick={() => { setJsonMode(mode => !mode); setProblem(''); }}>
            {jsonMode ? '返回表单' : '粘贴 JSON'}
          </Button>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" type="button" disabled={busy} onClick={closeModal}>取消</Button>
            <Button type="submit" form="connection-register" data-primary="true" disabled={busy || !canSubmit}>
              {busy && <Spinner />}保存连接
            </Button>
          </div>
        </> : active && <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" disabled={busy} onClick={closeModal}>关闭</Button>
          <Button variant="outline" disabled={busy} onClick={() => discardTools(() => void action(active, 'test'))}>测试连接</Button>
        </div>}>
        {register && <form id="connection-register" className="binding-fields" autoComplete="off" noValidate onSubmit={submitConnection}>
          {jsonMode ? <div className="inline-editor">
            <label htmlFor="connection-definition">连接定义 JSON</label>
            <Textarea id="connection-definition" data-drawer-focus required spellCheck={false} value={definition} disabled={busy}
              placeholder={'{"id":"notion","transport":"http","url":"https://example.com/mcp"}'}
              onChange={event => { setDefinition(event.target.value); setProblem(''); }} />
          </div> : <>
            <div className="setup-provider" role="group" aria-label="选择服务类型">
              {([
                { key: 'remote', icon: Globe, title: '远程服务', use: 'HTTP / SSE 接口' },
                { key: 'stdio', icon: Terminal, title: '本地命令', use: '本机 stdio 进程' },
              ] as const).map(item => {
                const Icon = item.icon;
                return <button type="button" key={item.key} aria-pressed={draft.mode === item.key} disabled={busy}
                  onClick={() => { setDraft(prev => ({ ...prev, mode: item.key })); setProblem(''); }}>
                  <Icon aria-hidden="true" /><strong>{item.title}</strong><small>{item.use}</small>
                  {draft.mode === item.key && <Check className="provider-check" aria-hidden="true" />}
                </button>;
              })}
            </div>
            <SettingRow label="连接标识" htmlFor="mcp-id">
              <Input id="mcp-id" data-drawer-focus required spellCheck={false} autoCapitalize="none" maxLength={32}
                placeholder="例如 notion 或 github" value={draft.id} disabled={busy}
                onChange={event => { setDraft(prev => ({ ...prev, id: event.target.value.toLowerCase() })); setProblem(''); }} />
            </SettingRow>
            {draft.mode === 'remote' ? <>
              <SettingRow label="服务地址" htmlFor="mcp-url">
                <Input id="mcp-url" type="url" required spellCheck={false} autoCapitalize="none"
                  placeholder="https://example.com/mcp" value={draft.url} disabled={busy}
                  onChange={event => { setDraft(prev => ({ ...prev, url: event.target.value })); setProblem(''); }} />
              </SettingRow>
              <SettingRow label="协议">
                <SegmentedControl label="传输协议" value={draft.protocol} disabled={busy}
                  options={[{ value: 'http', label: 'HTTP' }, { value: 'sse', label: 'SSE' }]}
                  onChange={protocol => { setDraft(prev => ({ ...prev, protocol })); setProblem(''); }} />
              </SettingRow>
              <SettingRow label="OAuth 登录" description="保存后可发起浏览器授权" htmlFor="mcp-oauth">
                <Switch id="mcp-oauth" checked={draft.oauth} disabled={busy}
                  onCheckedChange={oauth => { setDraft(prev => ({ ...prev, oauth })); setProblem(''); }} />
              </SettingRow>
              {!draft.oauth && <details className="binding-guide">
                <summary>高级选项<ChevronDown aria-hidden="true" /></summary>
                <div className="binding-fields px-3 pt-1 pb-3.5">
                  <div className="kv-rows">
                    <span className="caption">请求头（右侧填本机环境变量名）</span>
                    {draft.headers.map(row => <div className="kv-row" key={row.id}>
                      <Input placeholder="Header 名称" aria-label="请求头名称" spellCheck={false} value={row.key} disabled={busy}
                        onChange={event => updateEntry('headers', row.id, 'key', event.target.value)} />
                      <Input placeholder="环境变量名" aria-label="环境变量名" spellCheck={false} value={row.value} disabled={busy}
                        onChange={event => updateEntry('headers', row.id, 'value', event.target.value)} />
                      <Button type="button" variant="ghost" size="icon-sm" disabled={busy} aria-label="删除请求头"
                        onClick={() => removeEntry('headers', row.id)}><Trash2 /></Button>
                    </div>)}
                    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => addEntry('headers')}>
                      <Plus />添加请求头
                    </Button>
                  </div>
                </div>
              </details>}
            </> : <>
              <SettingRow label="启动命令" htmlFor="mcp-command">
                <Input id="mcp-command" required spellCheck={false} autoCapitalize="none"
                  placeholder="例如 npx 或 uvx" value={draft.command} disabled={busy}
                  onChange={event => { setDraft(prev => ({ ...prev, command: event.target.value })); setProblem(''); }} />
              </SettingRow>
              <SettingRow label="启动参数" htmlFor="mcp-args">
                <Input id="mcp-args" spellCheck={false} autoCapitalize="none"
                  placeholder="-y @modelcontextprotocol/server-filesystem" value={draft.args} disabled={busy}
                  onChange={event => { setDraft(prev => ({ ...prev, args: event.target.value })); setProblem(''); }} />
              </SettingRow>
              <details className="binding-guide">
                <summary>高级选项<ChevronDown aria-hidden="true" /></summary>
                <div className="binding-fields px-3 pt-1 pb-3.5">
                  <div className="kv-rows">
                    <span className="caption">环境变量（右侧填本机环境变量名）</span>
                    {draft.env.map(row => <div className="kv-row" key={row.id}>
                      <Input placeholder="变量名" aria-label="变量名" spellCheck={false} value={row.key} disabled={busy}
                        onChange={event => updateEntry('env', row.id, 'key', event.target.value)} />
                      <Input placeholder="来源环境变量" aria-label="来源环境变量名" spellCheck={false} value={row.value} disabled={busy}
                        onChange={event => updateEntry('env', row.id, 'value', event.target.value)} />
                      <Button type="button" variant="ghost" size="icon-sm" disabled={busy} aria-label="删除变量"
                        onClick={() => removeEntry('env', row.id)}><Trash2 /></Button>
                    </div>)}
                    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => addEntry('env')}>
                      <Plus />添加环境变量
                    </Button>
                  </div>
                </div>
              </details>
            </>}
          </>}
          {problem && <p role="alert" className="voice-problem">{problem}</p>}
        </form>}
        {active && <ConnectionDetail key={detailVersion + JSON.stringify(active)} connection={active} busy={busy} onDirty={setDetailDirty}
          action={(kind, input) => discardTools(() => void action(active, kind, input))}
          onSave={(kind, input, otherDirty) => {
            const save = () => void action(active, kind, input);
            if (otherDirty) confirmDiscard('另一组工具选择尚未保存。继续后将放弃那组修改，只保存当前范围。', save);
            else save();
          }}>
          {authorization && <div className="auth-event oauth-stage" aria-live="polite">
            <p className="oauth-instruction">点击下方按钮前往完成授权，授权完成后返回测试连接。</p>
            <OAuthLink url={authorization} label="前往完成授权" />
          </div>}
        </ConnectionDetail>}
        {status && !register && !authorization && <p role="status" className="caption section-note">{status}</p>}
        {discardDialog}
      </SettingsSlideDrawer>
    </>}
  </div>;
}

function ConnectionDetail({ connection, busy, onDirty, action, onSave, children }: {
  connection: Connection; busy: boolean; onDirty: (dirty: boolean) => void;
  action: (kind: string, input?: unknown) => void;
  onSave: (kind: 'enable' | 'approval', input: { revision: string; tools: string[] }, otherDirty: boolean) => void;
  children: React.ReactNode;
}) {
  const [tools, setTools] = useState(connection.allowedTools), [approvals, setApprovals] = useState(connection.approvalTools ?? []);
  const toolsDirty = signature(tools) !== signature(connection.allowedTools), approvalsDirty = signature(approvals) !== signature(connection.approvalTools ?? []);
  useEffect(() => { onDirty(toolsDirty || approvalsDirty); return () => onDirty(false); }, [toolsDirty, approvalsDirty, onDirty]);
  function save(kind: 'enable' | 'approval') {
    onSave(kind, { revision: connection.revision, tools: kind === 'enable' ? tools : approvals },
      kind === 'enable' ? approvalsDirty : toolsDirty);
  }
  return <div className="connection-detail"><SettingRow label="启用连接" description={connection.test?.message || (connection.test?.status === 'ok' ? '测试通过' : '请先测试连接并选择工具')} htmlFor={`enable-${connection.id}`}><Switch id={`enable-${connection.id}`} checked={connection.enabled} disabled={busy || !connection.enabled && (connection.test?.status !== 'ok' || !connection.allowedTools.length)} onCheckedChange={value => action(value ? 'enable' : 'disable', value ? { revision: connection.revision, tools: connection.allowedTools } : undefined)} /></SettingRow>{connection.oauth && <div className="action-row"><Button variant="outline" disabled={busy} onClick={() => action('login')}>发起 OAuth 登录</Button><Button variant="destructive" disabled={busy || !connection.oauth.credentialsSaved} onClick={() => action('logout')}>退出登录</Button><small>{connection.oauth.credentialsSaved ? '已登录' : '未登录'}</small></div>}
    {children}
    {connection.test?.status === 'ok' && <details className="tool-connection" open><summary>工具与单次批准<ChevronDown /></summary><fieldset disabled={busy}><legend className="caption section-note">已发现工具</legend>{connection.test.tools?.map(tool => <SettingRow label={<code>{tool.name}</code>} description={tool.description} key={tool.name} htmlFor={`enabled-${connection.id}-${tool.name}`}><Switch id={`enabled-${connection.id}-${tool.name}`} checked={tools.includes(tool.name)} onCheckedChange={checked => setTools(previous => checked ? [...previous, tool.name] : previous.filter(name => name !== tool.name))} /></SettingRow>)}<div className="action-row"><Button variant="outline" disabled={!tools.length} onClick={() => save('enable')}>保存工具选择</Button>{toolsDirty && <small>修改尚未保存</small>}</div>
      {connection.enabled && connection.allowedTools.length > 0 && <><p className="caption section-note">单次批准</p>{connection.allowedTools.map(name => <SettingRow key={name} label={<code>{name}</code>} htmlFor={`approval-${connection.id}-${name}`}><Switch id={`approval-${connection.id}-${name}`} checked={approvals.includes(name)} onCheckedChange={checked => setApprovals(previous => checked ? [...previous, name] : previous.filter(tool => tool !== name))} /></SettingRow>)}<div className="action-row"><Button variant="outline" onClick={() => save('approval')}>保存批准范围</Button>{approvalsDirty && <small>修改尚未保存</small>}</div></>}
    </fieldset></details>}
  </div>;
}
