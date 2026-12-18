// Port of src/browser-logins-page.ts. Secrets stay in form memory; durable intents contain metadata only.
import { useEffect, useRef, useState } from 'react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ChevronDown } from 'lucide-react';
import { BitwardenMark } from '@/components/settings/ProviderMark';
import type { BrowserLogin, BrowserLoginTarget } from '../../../src/browser-logins';
import { loginPageCheck } from '../../../src/ports/saved-login-origin';
import type { BitwardenLoginReference } from '../../../src/ports/bitwarden-logins';
import { Button } from '@/components/ui/button';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/sonner';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { GuidedEmptyCanvas, PageLoad, SettingsEmptyState, SettingsPageHeader, SettingsSection, SettingsSlideDrawer, SettingRow } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, ApiError, message, useRouteState } from '@/lib/api';

type State = { workspace: string; project: string; entries: BrowserLogin[]; tasks: { id: string; title: string; control?: string }[]; profiles: string[] };
type LinkedState = { connected: boolean; accountId?: string; server?: string; items?: number };
type VaultItem = { reference: BitwardenLoginReference; title: string; origins: string[] };
type Target = { target: BrowserLoginTarget; available: boolean; label?: string; project?: string; origin?: string; browserProfile?: string | null; problem?: string; logins: BrowserLogin[] };
type Metadata = Pick<BrowserLogin, 'name' | 'origin' | 'browserProfile'> & { expectedRevision: number };
type SaveIntent = { kind: 'save'; requestId: string; metadata: Metadata & { external?: BitwardenLoginReference }; link?: boolean };
type FillIntent = { kind: 'fill'; taskId: string; target: BrowserLoginTarget; login: { name: string; revision: number; requestId: string }; knownState?: 'unknown' };
type Intent = SaveIntent | FillIntent;
type FillReceipt = { state: 'unknown' | 'submitted' | 'refused'; text: string };
const fillStatus: Record<FillReceipt['state'], string> = { submitted: '已提交填充', refused: '已拒绝填充', unknown: '状态未确认' };
type Editor = { kind: 'local'; metadata: Metadata; frozen?: boolean } | { kind: 'connect' } | { kind: 'linked'; row?: BrowserLogin; items: VaultItem[] };

export function deriveLoginName(origin: string, existingNames: string[]): string {
  let value = '';
  try {
    value = new URL(origin).hostname.replace(/^www\./, '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  } catch { value = ''; }
  if (!value || !/^[a-z]/.test(value)) value = 'site-' + value;
  value = value.slice(0, 56).replace(/[^a-z0-9_-]+$/g, '');
  if (!/^[a-z][a-z0-9_-]{0,63}$/.test(value)) value = 'site';
  const names = new Set(existingNames);
  if (!names.has(value)) return value;
  for (let suffix = 2; ; suffix += 1) {
    const candidate = `${value.slice(0, Math.max(1, 64 - String(suffix).length - 1))}-${suffix}`;
    if (!names.has(candidate)) return candidate;
  }
}

function LoginEditor({ editor, profiles, existingNames, busy, status, onDirty, close, save, connect, link }: {
  onDirty: () => void;
  editor: Editor; profiles: string[]; existingNames: string[]; busy: boolean; status?: string; close: () => void;
  save: (metadata: Metadata, username: string, password: string) => void;
  connect: (value: { executable: string; sessionKey: string }) => void;
  link: (metadata: Metadata, external: BitwardenLoginReference) => void;
}) {
  const [item, setItem] = useState('');
  const chosen = editor.kind === 'linked' ? editor.items.find(row => row.reference.itemId === item) : undefined;
  const meta = editor.kind === 'local' ? editor.metadata : editor.kind === 'linked' ? editor.row : undefined;
  const title = editor.kind === 'connect' ? '连接已安装的 Bitwarden'
    : editor.kind === 'linked' ? '选择 Bitwarden 条目'
      : editor.frozen ? '重新输入原账号密码'
        : editor.metadata.expectedRevision ? '替换网站账号' : '添加网站账号';
  return <SettingsSlideDrawer open onOpenChange={open => { if (!open && !busy) close(); }} title={title} footer={
    <div className="ml-auto flex items-center gap-2">
      <Button variant="ghost" type="button" disabled={busy} onClick={close}>取消</Button>
      <Button type="submit" form="browser-login-editor" data-primary="true" disabled={busy}>
        {editor.kind === 'connect' ? '连接本次会话' : editor.kind === 'linked' ? '链接到当前项目' : editor.frozen ? '继续保存' : '保存'}
      </Button>
    </div>
  }>
    <form id="browser-login-editor" className="binding-fields login-editor" autoComplete="off"
      onInput={onDirty} onChange={onDirty} onSubmit={event => {
      event.preventDefault();
      if (busy) return;
      const form = event.currentTarget, fields = new FormData(form), value = (key: string) => String(fields.get(key) ?? '').trim();
      if (editor.kind === 'connect') {
        const body = { executable: value('executable'), sessionKey: String(fields.get('sessionKey') ?? '') };
        form.reset();
        connect(body);
        return;
      }
      let origin = value('origin');
      if (editor.kind === 'local' && !editor.frozen) {
        const field = form.elements.namedItem('origin') as HTMLInputElement;
        let url: URL | undefined;
        try { url = new URL(origin); } catch { /* Report the invalid origin below. */ }
        if (!url || !loginPageCheck(origin).ok || url.username || url.password || url.pathname !== '/' || url.search || url.hash || origin.includes('\\')) {
          field.setCustomValidity('请只填写 HTTPS 网站地址，例如 https://example.com，不含账号、密码、路径或查询参数。');
          field.reportValidity();
          return;
        }
        origin = url.origin;
      }
      const metadata = editor.kind === 'local' && editor.frozen
        ? editor.metadata
        : {
            name: editor.kind === 'linked' && editor.row ? editor.row.name : value('name') || deriveLoginName(origin, existingNames),
            origin,
            browserProfile: value('profile') || null,
            expectedRevision: editor.kind === 'local' ? editor.metadata.expectedRevision : editor.row?.revision ?? 0,
          };
      if (editor.kind === 'local') save(metadata, String(fields.get('username') ?? ''), String(fields.get('password') ?? ''));
      else if (chosen && chosen.origins.includes(metadata.origin)) link(metadata, chosen.reference);
    }}>
      {editor.kind === 'connect' ? <>
        <p className="caption">使用已安装 CLI 的绝对路径和已解锁的会话密钥。提交后立即清除输入。</p>
        <label className="form-field">Bitwarden CLI 路径<Input data-drawer-focus name="executable" required maxLength={4096} autoComplete="off" /></label>
        <label className="form-field">会话密钥
          <InputRevealLabelsProvider show="显示密钥" hide="隐藏密钥">
            <Input name="sessionKey" type="password" required maxLength={8192} autoComplete="off" />
          </InputRevealLabelsProvider>
        </label>
      </> : <>
        <p className="caption">密码仅加密存在本机，模型不可见；每次填表前都会由你确认。</p>
        {editor.kind === 'linked' && <label className="form-field">登录条目
          <select data-drawer-focus required value={item} onChange={event => setItem(event.target.value)}>
            <option value="">选择一份登录条目</option>
            {editor.items.map(row => <option key={row.reference.itemId} value={row.reference.itemId}>{row.title} · {row.reference.itemId}</option>)}
          </select>
        </label>}
        <label className="form-field">网站地址
          {editor.kind === 'linked'
            ? <select name="origin" required key={item}><option value="">选择精确网站</option>{chosen?.origins.map(origin => <option key={origin} value={origin}>{origin}</option>)}</select>
            : <Input data-drawer-focus={!editor.frozen || undefined} name="origin" type="url" onInput={event => event.currentTarget.setCustomValidity('')} placeholder="https://example.com" required maxLength={2048} defaultValue={meta?.origin ?? ''} disabled={editor.frozen} />}
        </label>
        {editor.kind === 'local' && <>
          <label className="form-field">账号<Input name="username" placeholder="邮箱或用户名" maxLength={512} autoComplete="off" /></label>
          <label className="form-field">密码
            <InputRevealLabelsProvider show="显示密码" hide="隐藏密码">
              <Input name="password" type="password" placeholder="填写登录密码" required maxLength={512} autoComplete="new-password" />
            </InputRevealLabelsProvider>
          </label>
        </>}
        <details className="binding-guide">
          <summary>高级选项<ChevronDown aria-hidden="true" /></summary>
          <div className="binding-fields px-3 pt-1 pb-3.5">
            <label className="form-field">识别名称
              <Input name="name" defaultValue={meta?.name ?? ''}
                disabled={editor.kind === 'local' && editor.frozen || editor.kind === 'linked' && Boolean(editor.row)}
                placeholder="留空则按网站自动生成" title="以小写字母开头，仅含小写字母、数字、下划线或短横线"
                pattern="[a-z][a-z0-9_\-]{0,63}" maxLength={64} autoComplete="off" />
              <small className="caption">可选；留空自动按网站域名生成。</small>
            </label>
            <label className="form-field">浏览器配置
              <select name="profile" defaultValue={meta?.browserProfile ?? ''} disabled={editor.kind === 'local' && editor.frozen}>
                <option value="">默认浏览器</option>
                {[...new Set([...profiles, ...(meta?.browserProfile ? [meta.browserProfile] : [])])].map(profile => <option key={profile} value={profile}>{profile}</option>)}
              </select>
            </label>
          </div>
        </details>
        {chosen && <p className="caption">原账号：{chosen.reference.accountId} · {chosen.reference.server}</p>}
      </>}
      {status && <p className="caption" role="status">{status}</p>}
    </form>
  </SettingsSlideDrawer>;
}

function FillTarget({ row, taskTitle, locked, fill, control, ownProject }: { row: Target; taskTitle: string; locked: boolean; fill: (login: BrowserLogin) => void; control: (action: string) => void; ownProject: string }) {
  const [name, setName] = useState(row.logins.length === 1 ? row.logins[0]!.name : '');
  const [approved, setApproved] = useState(false);
  return <section className="decision-entry">
    <h3>{row.label || '登录请求'}</h3>
    <p className="caption">任务：{taskTitle}</p>
    {row.problem && <p className="error">{row.problem}</p>}
    <p className="caption">{row.origin} · {row.browserProfile || '默认浏览器'}</p>
    {row.available && <>
      <label className="form-field">本次填充的登录资料
        <select value={name} disabled={locked} onChange={event => { setName(event.target.value); setApproved(false); }}>
          <option value="">选择匹配资料</option>
          {row.logins.map(login => <option key={login.name} value={login.name}>{login.name}</option>)}
        </select>
      </label>
      <SettingRow label="批准本次填充" description="审批主体：你">
        <Switch aria-label="批准本次填充" checked={approved} disabled={locked || !name} onCheckedChange={setApproved} />
      </SettingRow>
      {!approved && <p className="caption">开启「批准本次填充」后即可执行一次填充</p>}
    </>}
    <div className="action-row">
      {row.available && <Button variant="outline" disabled={locked || !name || !approved} onClick={() => {
        const login = row.logins.find(item => item.name === name);
        if (login) { setApproved(false); fill(login); }
      }}>填充一次</Button>}
      {[['takeover', '接管浏览器'], ['continue', '核对并回交'], ['decline', '拒绝']].map(([action, label]) =>
        <Button variant={action === 'decline' ? 'destructive' : 'outline'} key={action} disabled={locked} onClick={() => control(action!)}>{label}</Button>)}
      {row.available && row.project !== ownProject && <Button variant="outline" disabled={locked} onClick={() => control('project-link')}>管理成员项目资料</Button>}
    </div>
    <p className="caption">请在原浏览器核对登录结果与验证码。</p>
  </section>;
}

export default function BrowserLoginsPage() {
  const { data, error, reload } = useRouteState<State>('logins');
  const [query, setQuery] = useState(''), [filter, setFilter] = useState('all');
  const [linked, setLinked] = useState<LinkedState>({ connected: false }), [editor, updateEditor] = useState<Editor>();
  const [editorDirty, setEditorDirty] = useState(false);
  const [busy, setBusy] = useState(false), [status, setStatus] = useState(''), [receipt, setReceipt] = useState<BrowserLogin | FillReceipt>();
  const [intent, updateIntent] = useState<Intent>(), [remove, setRemove] = useState<BrowserLogin>();
  const [pending, setPending] = useState<{ task: State['tasks'][number]; targets: Target[] }[]>([]);
  const [taskLimit, setTaskLimit] = useState(20);
  const [targetProblem, setTargetProblem] = useState('');
  const [intentProblem, setIntentProblem] = useState(''), [projectLink, setProjectLink] = useState('');
  const intentRef = useRef<Intent | undefined>(undefined);
  const saveBody = useRef<(Metadata & { username: string; password: string; requestId: string }) | undefined>(undefined);
  const locked = useRef(false);
  const key = data ? 'kada-login-intent:' + data.workspace : '';

  function setEditor(next?: Editor) {
    updateEditor(next);
    setEditorDirty(next?.kind === 'local' && Boolean(next.frozen));
  }

  function setIntent(value?: Intent) {
    if (value) sessionStorage.setItem(key, JSON.stringify(value));
    else sessionStorage.removeItem(key);
    intentRef.current = value;
    updateIntent(value);
  }

  useProject(data?.workspace);
  useUnsavedChanges(Boolean(editor) && editorDirty, busy);

  useEffect(() => {
    if (!key) return;
    let alive = true;
    setIntentProblem('');
    intentRef.current = undefined;
    saveBody.current = undefined;
    updateIntent(undefined);
    setTaskLimit(20);
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const value: Intent = JSON.parse(raw);
        if (!['save', 'fill'].includes(value.kind) ||
            value.kind === 'save' && (!value.metadata || typeof value.requestId !== 'string') ||
            value.kind === 'fill' && (!value.target || !value.login || typeof value.taskId !== 'string')) {
          throw new Error('无法读取登录请求，记录已保留。请回到发起登录的会话核对。');
        }
        intentRef.current = value;
        updateIntent(value);
      }
    } catch (cause) { setIntentProblem(message(cause)); }
    void api<LinkedState>('logins', 'linked/state').then(value => { if (alive) setLinked(value); }).catch(cause => { if (alive) setStatus(message(cause)); });
    return () => { alive = false; };
  }, [key]);

  useEffect(() => {
    setProjectLink('');
    setPending([]);
    if (!data) return;
    const controller = new AbortController();
    setTargetProblem('');
    const tasks = data.tasks.slice(0, taskLimit);
    void (async () => {
      const rows: typeof pending = [];
      for (let i = 0; i < tasks.length; i += 20) {
        const results = await Promise.allSettled(tasks.slice(i, i + 20).map(async task => {
          const { targets } = await api<{ targets: Target[] }>('logins', 'tasks/' + task.id, 'GET', undefined, controller.signal);
          return { task, targets };
        }));
        if (controller.signal.aborted) return;
        for (const result of results) {
          if (result.status === 'rejected') setTargetProblem('部分会话的网页登录请求未能加载，请刷新后重试。');
          else if (result.value.targets.length) rows.push(result.value);
        }
      }
      setPending(rows);
    })();
    return () => controller.abort();
  }, [data, taskLimit]);

  useEffect(() => {
    const clear = () => { saveBody.current = undefined; };
    window.addEventListener('pagehide', clear);
    return () => { clear(); window.removeEventListener('pagehide', clear); };
  }, []);

  function notify(text: string, success = true) {
    setStatus(text);
    if (success) toast.success(text);
    else toast.error(text);
  }

  async function perform(work: () => Promise<void>) {
    if (locked.current || intentProblem) return;
    locked.current = true;
    setBusy(true);
    try { await work(); }
    catch (cause) { notify(message(cause), false); }
    finally { locked.current = false; setBusy(false); }
  }

  async function finish(value: BrowserLogin) {
    saveBody.current = undefined;
    setIntent();
    setEditor(undefined);
    setReceipt(value);
    notify(value.external ? 'Bitwarden 登录引用已链接到当前项目。' : '登录资料已保存到当前用户的保护存储。');
    await reload();
  }

  async function sendSave() {
    const body = saveBody.current, original = intentRef.current;
    if (!body || original?.kind !== 'save') return;
    try {
      await finish(await api<BrowserLogin>('logins', 'entries', 'POST', body, AbortSignal.timeout(45000)));
    } catch (cause) {
      if (cause instanceof ApiError && cause.status < 500) {
        const reply = await api<{ result: BrowserLogin | null }>('logins', 'operations/' + original.requestId);
        if (reply.result) { await finish(reply.result); return; }
        saveBody.current = undefined;
        setIntent();
        setEditor(undefined);
      }
      throw cause;
    }
  }

  function save(metadata: Metadata, username: string, password: string) {
    const original = intentRef.current;
    const next: SaveIntent = original?.kind === 'save' ? original : { kind: 'save', metadata, requestId: crypto.randomUUID() };
    saveBody.current = { ...next.metadata, username, password, requestId: next.requestId };
    setIntent(next);
    setEditor(undefined);
    void perform(sendSave);
  }

  function showFillReceipt(original: FillIntent, value: FillReceipt, hint: string) {
    setReceipt(value);
    if (value.state === 'unknown') setIntent({ ...original, knownState: 'unknown' });
    else setIntent();
    notify(fillStatus[value.state] + hint, value.state === 'submitted');
  }

  async function readReceipt() {
    const original = intentRef.current;
    if (!original) return;
    if (original.kind === 'save') {
      const reply = await api<{ result: BrowserLogin | null }>('logins', 'operations/' + original.requestId);
      if (reply.result) await finish(reply.result);
      else setStatus('还未收到保存结果，已保留本次请求和内容。');
    } else {
      const value = await api<FillReceipt>('logins', `tasks/${original.taskId}/receipt`, 'POST', {
        target: original.target, requestId: original.login.requestId,
      });
      showFillReceipt(original, value, '。请在原浏览器核对。');
    }
  }

  async function sendFill(original: FillIntent) {
    const value = await api<FillReceipt>('logins', `tasks/${original.taskId}/fill`, 'POST', {
      target: original.target, login: original.login,
    });
    showFillReceipt(original, value, '。请核对浏览器后回交。');
  }

  async function control(taskId: string, target: BrowserLoginTarget, action: string) {
    if (action === 'project-link') {
      const value = await api<{ url: string }>('logins', `tasks/${taskId}/project-link`, 'POST', { target });
      setProjectLink(value.url);
      return;
    }
    await api('logins', `tasks/${taskId}/control`, 'POST', { target, action });
    const original = intentRef.current;
    if (action !== 'takeover' && original?.kind === 'fill' && original.taskId === taskId && JSON.stringify(original.target) === JSON.stringify(target)) {
      setIntent();
    }
    setStatus(action === 'takeover' ? '已请求接管浏览器。' : action === 'continue' ? '已交还浏览器控制权，操作记录已保留。' : '已拒绝登录请求。');
    const value = await api<{ targets: Target[] }>('logins', `tasks/${taskId}`);
    setPending(current => value.targets.length > 0
      ? current.map(entry => entry.task.id === taskId ? { ...entry, targets: value.targets } : entry)
      : current.filter(entry => entry.task.id !== taskId));
  }

  function openLocal(row?: BrowserLogin) {
    saveBody.current = undefined;
    setStatus('');
    setEditor({ kind: 'local', metadata: { name: row?.name ?? '', origin: row?.origin ?? '', browserProfile: row?.browserProfile ?? null, expectedRevision: row?.revision ?? 0 } });
  }

  async function openLinked(row?: BrowserLogin) {
    const value = await api<{ items: VaultItem[] }>('logins', 'linked/items', 'GET', undefined, AbortSignal.timeout(240000));
    setStatus('');
    setEditor({ kind: 'linked', items: value.items, row });
  }

  const blocked = busy || Boolean(intent) || Boolean(intentProblem);
  const entries = data?.entries.filter(row =>
    (filter === 'all' || (filter === 'linked' ? Boolean(row.external) : !row.external)) &&
    [row.name, row.origin, row.browserProfile, row.external?.itemId, row.external?.accountId].join('\n').toLowerCase().includes(query.trim().toLowerCase())
  ) ?? [];
  const empty = !data?.entries.length;
  const addLogin = <Button data-primary="true" disabled={!data || blocked || Boolean(editor)} onClick={() => openLocal()}>添加网站账号</Button>;

  return <div className="settings-page reading-page browser-logins-page">
    <SettingsPageHeader title="网页登录资料"
      description="助手操作网页时安全代填账号密码；密码仅加密存在本机，模型不可见，每次填表前需你确认。"
      action={!empty && addLogin} />
    {!data ? <PageLoad error={error} /> : <>
      {intent && <section className="pending-intent">
        <h2>原{intent.kind === 'save' ? '保存' : '填充'}结果待确认</h2>
        <p className="caption">请求、目标和资料版本已保留。账号密码不会写入浏览器存储。</p>
        <div className="action-row">
          <Button variant="outline" disabled={busy} onClick={() => void perform(readReceipt)}>查看处理结果</Button>
          {intent.kind === 'save' && !intent.link && <Button variant="outline" disabled={busy} onClick={() => saveBody.current ? void perform(sendSave) : setEditor({ kind: 'local', metadata: intent.metadata, frozen: true })}>
            {saveBody.current ? '继续保存' : '重新输入原账号密码'}
          </Button>}
          {intent.kind === 'fill' && <>
            {!intent.knownState && <Button variant="outline" disabled={busy} onClick={() => void perform(() => sendFill(intent))}>继续提交</Button>}
            {[['takeover', '接管浏览器并核对'], ['continue', '已核对，交还控制权'], ['decline', '拒绝登录请求']].map(([action, label]) =>
              <Button key={action} variant={action === 'decline' ? 'destructive' : 'outline'} disabled={busy} onClick={() => void perform(() => control(intent.taskId, intent.target, action!))}>{label}</Button>)}
          </>}
          <Button variant="ghost" disabled={busy} onClick={() => {
            saveBody.current = undefined;
            setEditor(undefined);
            setIntent();
            setStatus('已停止等待，浏览器操作未取消。登录结果请在浏览器中核对。');
          }}>仅结束本页等待</Button>
        </div>
      </section>}

      {pending.length > 0 && <SettingsSection title="待审批的填充请求">
        {pending.flatMap(entry => entry.targets.map(row =>
          <FillTarget key={JSON.stringify([entry.task.id, row.target, row.available, row.logins.map(login => [login.name, login.revision])])}
            row={row} taskTitle={entry.task.title} locked={blocked} ownProject={data.project}
            fill={login => {
              const next: FillIntent = { kind: 'fill', taskId: entry.task.id, target: row.target, login: { name: login.name, revision: login.revision, requestId: crypto.randomUUID() } };
              setIntent(next);
              void perform(() => sendFill(next));
            }}
            control={action => void perform(() => control(entry.task.id, row.target, action))} />))}
      </SettingsSection>}

      {targetProblem && <p className="error" role="alert">{targetProblem}</p>}
      {data.tasks.length > taskLimit && <Button variant="outline" disabled={blocked || Boolean(editor)}
        onClick={() => setTaskLimit(limit => limit + 20)}>查看更早会话的登录请求</Button>}
      {empty ? <GuidedEmptyCanvas icon="logins" title="还没有保存网站账号"
        description="平时不必提前填写；需要助手自动登录常用网站时，再在这里加密保存即可。"
        action={addLogin} />
        : <SettingsSection title="已保存的网站账号">
          <div className="list-toolbar">
            <ListSearchInput query={query} setQuery={setQuery} disabled={blocked || Boolean(editor)} label="搜索登录资料" placeholder="搜索名称或网站…" />
            <SettingsFilterSelect label="资料来源" value={filter} onChange={setFilter} disabled={blocked || Boolean(editor)}
              options={[{ value: 'all', label: '全部来源' }, { value: 'local', label: '本地资料' }, { value: 'linked', label: 'Bitwarden' }]} />
          </div>
          {entries.map(row => <details className="tool-connection" key={row.name}>
            <summary>
              <span className="settings-icon-well"><KadaIcon name="logins" size={20} /></span>
              <span className="row-copy"><strong>{row.name}</strong><small>{row.origin}</small></span>
              <small className="binding-state" data-state="source">{row.external ? 'Bitwarden' : '本地资料'}</small>
              <ChevronDown />
            </summary>
            <div className="asset-disclosure">
              <p className="caption">浏览器配置：{row.browserProfile || '默认浏览器'} · 修订 {row.revision}</p>
              {row.external && <p className="caption">Bitwarden 引用：{row.external.accountId} · {row.external.server} · {row.external.itemId}</p>}
              <div className="action-row">
                <Button variant="outline" disabled={blocked || Boolean(editor)} onClick={() => openLocal(row)}>{row.external ? '改为本地资料' : '替换资料'}</Button>
                <Button variant="outline" disabled={blocked || !linked.connected || Boolean(editor)} onClick={() => void perform(() => openLinked(row))}>{row.external ? '更换 Bitwarden 资料' : '改用 Bitwarden'}</Button>
                <Button variant="destructive" disabled={blocked || Boolean(editor)} onClick={() => setRemove(row)}>删除资料</Button>
              </div>
            </div>
          </details>)}
          {!entries.length && <SettingsEmptyState icon="logins" title="没有匹配的登录资料"
            action={<Button variant="ghost" disabled={blocked} onClick={() => { setQuery(''); setFilter('all'); }}>清除筛选</Button>} />}
        </SettingsSection>}

      <details className="binding-guide browser-bitwarden">
        <summary>
          <span className="inline-identity">
            <BitwardenMark />
            <span>高级：关联 Bitwarden 密码库</span>
            {linked.connected && <span className="binding-state" data-state="ready">已连接</span>}
          </span>
          <ChevronDown aria-hidden="true" />
        </summary>
        <div className="browser-bitwarden-body">
          <SettingRow label="Bitwarden 连接"
            description={linked.connected ? `${linked.accountId} · ${linked.items} 个可用条目` : '仅在使用本机 Bitwarden CLI 时需要；直接点击上方「添加网站账号」即可本地加密保存。'}>
            <Button variant="outline" disabled={blocked || Boolean(editor)} onClick={() => { setStatus(''); setEditor({ kind: 'connect' }); }}>
              {linked.connected ? '更换连接' : '连接 Bitwarden'}
            </Button>
          </SettingRow>
          {linked.connected && <div className="action-row">
            <Button variant="outline" disabled={blocked || Boolean(editor)} onClick={() => void perform(() => openLinked())}>选择条目</Button>
            <Button variant="destructive" disabled={blocked || Boolean(editor)} onClick={() => void perform(async () => {
              setLinked(await api<LinkedState>('logins', 'linked/disconnect', 'POST', {}));
              notify('已断开本机内存中的 Bitwarden 连接。原项目引用和回执保留。');
            })}>断开</Button>
          </div>}
        </div>
      </details>

      {editor && <LoginEditor key={JSON.stringify(editor)} editor={editor}
        onDirty={() => setEditorDirty(true)}
        profiles={[...data.profiles, ...data.entries.flatMap(row => row.browserProfile ?? [])]}
        existingNames={data.entries.map(row => row.name)}
        busy={busy || intent !== undefined && !(intent.kind === 'save' && editor.kind === 'local' && editor.frozen)}
        status={status}
        close={() => { saveBody.current = undefined; setEditor(undefined); }} save={save}
        connect={body => void perform(async () => {
          setLinked(await api<LinkedState>('logins', 'linked/connect', 'POST', body, AbortSignal.timeout(240000)));
          setEditor(undefined);
          notify('Bitwarden 已连接。请选择条目并链接到当前项目。');
        })}
        link={(metadata, external) => {
          const next: SaveIntent = { kind: 'save', metadata: { ...metadata, external }, link: true, requestId: crypto.randomUUID() };
          setIntent(next);
          setEditor(undefined);
          void perform(async () => finish(await api<BrowserLogin>('logins', 'entries/link', 'POST',
            { ...metadata, external, requestId: next.requestId }, AbortSignal.timeout(240000))));
        }} />}

      <p className="caption section-note" role="status">{intentProblem || status}</p>
      {projectLink && <p className="caption section-note"><a className="settings-link" href={projectLink} target="_blank" rel="noopener noreferrer">管理原成员项目</a></p>}
      {receipt && <details className="asset-disclosure"><summary>请求记录</summary>
        <dl className="login-receipt">
          {'state' in receipt ? <>
            <dt>填充状态</dt><dd>{fillStatus[receipt.state]}</dd>
            <dt>说明</dt><dd>{receipt.text}</dd>
          </> : <>
            <dt>资料名称</dt><dd>{receipt.name}</dd>
            <dt>网站</dt><dd>{receipt.origin}</dd>
            <dt>浏览器配置</dt><dd>{receipt.browserProfile || '默认浏览器'}</dd>
            <dt>修订</dt><dd>{receipt.revision}</dd>
          </>}
        </dl>
      </details>}
      <AlertDialog open={Boolean(remove)} onOpenChange={open => { if (!open) setRemove(undefined); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除登录资料？</AlertDialogTitle>
            <AlertDialogDescription>{remove?.name}（{remove?.origin}）将从当前项目移除。不会删除外部密码库或网站上的账号。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost">取消</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => {
              const target = remove;
              setRemove(undefined);
              if (target) void perform(async () => {
                await api('logins', 'entries/remove', 'POST', { name: target.name, expectedRevision: target.revision });
                notify('登录资料已删除。');
                await reload();
              });
            }}>确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>}
  </div>;
}
