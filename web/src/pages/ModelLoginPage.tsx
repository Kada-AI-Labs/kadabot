// React adaptation of Kada's Pots login interaction. Pi owns login and credential refresh.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Loader2, Plus } from 'lucide-react';
import { OAuthLink } from '@/components/settings/OAuthLink';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';
import { ProviderDefinitions, ProviderMark } from '@/components/settings/ProviderMark';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { CopyActionButton, ExternalKeyLink, PageLoad, SegmentedControl, SettingsActionGrid, SettingsPageHeader, SettingsSection, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { providerKeyLink } from '@/components/settings/provider-key-links';
import { useUnsavedChanges } from '@/components/settings/SettingsShell';
import { ApiError, loginApi, message, modelLoginTicket, routes, safeAuthUrl } from '@/lib/api';
import { connectionRequired } from '@/components/WorkspaceReconnect';
import { CustomProviderDialog, type CustomProvider } from './CustomProviderDialog';
import './model-login.css';

type Provider = { id: string; name: string; oauth: boolean; apiKey: boolean; replaces: boolean };
type Event = { type: 'device_code'; userCode: string; verificationUri: string; instructions?: string } | { type: 'auth_url'; url: string; instructions?: string } | { type: 'info' | 'progress'; message: string; links?: { url: string; label?: string }[] };
type Question = { id: string; message: string; placeholder?: string } & ({ type: 'select'; options: { id: string; label: string }[] } | { type: 'secret' | 'text' | 'manual_code' });
type State = { canManageCustom: boolean; expiresAt: number; sequence: number; running: string | null; result: { provider: string; ok: boolean; message: string } | null; events: Event[]; question: Question | null; providers: Provider[] };


const popular = ['openai', 'anthropic', 'google', 'deepseek', 'openrouter', 'siliconflow', 'xai', 'groq', 'mistral'];
const rank = (id: string) => popular.includes(id) ? popular.indexOf(id) : popular.length;

function localizeAuthText(
  text: string | undefined,
  providerName: string,
  kind: 'auth_url' | 'device_code' | 'info' | 'question',
) {
  const raw = text?.trim();
  if (!raw) {
    if (kind === 'auth_url') return `点击下方按钮前往 ${providerName} 登录，授权完成后会自动返回并保存。`;
    if (kind === 'device_code') return '打开验证页面并输入下方设备码，完成后会自动保存凭据。';
    return '';
  }
  if (/complete\s+(?:sign-?in|login)\s+in\s+your\s+browser/i.test(raw)
    || /paste\s+the\s+(?:final\s+)?redirect\s+url/i.test(raw)
    || /opening\s+browser|open\s+the\s+following\s+url/i.test(raw)) {
    return kind === 'question'
      ? '粘贴浏览器跳转后的完整回调链接或授权码'
      : `点击下方按钮前往 ${providerName} 登录，授权完成后会自动返回并保存。`;
  }
  if (/enter\s+(?:the\s+)?(?:user\s+|device\s+)?code|verification\s+code/i.test(raw)) {
    return '打开验证页面并输入下方设备码，完成后会自动保存凭据。';
  }
  if (/paste\s+(?:the\s+)?(?:authorization|auth)\s+code/i.test(raw)) {
    return '粘贴授权完成后页面显示的授权码';
  }
  if (/waiting\s+for\s+(?:browser|authorization|login|callback|sign-?in)/i.test(raw)) {
    return `正在等待 ${providerName} 完成授权…`;
  }
  return raw;
}

function isRedundantProgress(text: string) {
  return /waiting\s+for\s+(?:browser|authorization|login|callback|sign-?in)|正在等待/i.test(text);
}

export default function ModelLoginPage() {
  const [data, setData] = useState<State>();
  const [custom, setCustom] = useState<CustomProvider[]>([]);
  const [editing, setEditing] = useState<CustomProvider | 'new'>();
  const [removing, setRemoving] = useState<CustomProvider>();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'connected'>('all');
  const [provider, setProvider] = useState('');
  const [way, setWay] = useState<'api_key' | 'oauth'>('api_key');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<{ text: string; saved?: boolean }>();
  const locked = useRef(false), sequence = useRef(-1);
  const key = useRef<HTMLInputElement>(null);
  const [hasKey, setHasKey] = useState(false);
  useUnsavedChanges(hasKey, busy);
  function close() {
    setProvider(''); setHasKey(false); setEditing(undefined); setRemoving(undefined);
  }
  function credentialSaved(text: string) {
    close();
    setError('');
    setStatus({ text, saved: true });
    toast.success(text);
  }
  function expired() {
    close(); setData(undefined); setError('登录会话已过期，请重试。');
  }
  function failure(err: unknown) {
    if (err instanceof ApiError && err.status === 401 && !connectionRequired(err.message)) expired();
    else setError(message(err));
  }
  async function perform(work: () => Promise<void>) {
    if (locked.current) return;
    locked.current = true; setBusy(true); setError(''); setStatus(undefined);
    try { await work(); } catch (err) { failure(err); toast.error(message(err)); }
    finally { locked.current = false; setBusy(false); }
  }
  function render(next: State, opening = false) {
    if (!opening && next.sequence < sequence.current) return;
    sequence.current = next.sequence;
    setData(next);
    if (next.running) setProvider(next.running);
    else if (!opening && next.result) {
      if (next.result.ok) {
        credentialSaved('凭据已保存，可前往「当前模型」切换使用。');
      } else {
        const text = '登录未完成，请重新尝试。';
        setError(text);
        toast.error(text);
      }
    }
  }
  async function begin(recover = true): Promise<void> {
    const ticket = await modelLoginTicket();
    if (ticket) {
      const separator = ticket.indexOf(':');
      if (separator < 1) throw new Error('无法打开登录链接。');
      await loginApi('session', { id: ticket.slice(0, separator), ticket: ticket.slice(separator + 1) });
    }
    let state: State;
    try { state = await loginApi<State>('state'); }
    catch (error) {
      if (recover && !ticket && error instanceof ApiError && error.status === 401 &&
          (sessionStorage.getItem('kada.workbench') || window.kadaWorkbench)) {
        return begin(false);
      }
      throw error;
    }
    sessionStorage.setItem(routes.modelLogin.storage, 'active');
    render(state, true);
    if (state.canManageCustom) setCustom((await loginApi<{ providers: CustomProvider[] }>('custom-providers')).providers);
  }
  useEffect(() => {
    void perform(begin);
    window.addEventListener('pagehide', close);
    return () => window.removeEventListener('pagehide', close);
  }, []);
  useEffect(() => {
    if (!data?.running) return;
    let active = true, timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        if (!locked.current) {
          const next = await loginApi<State>('state');
          if (active && !locked.current) render(next);
        }
      } catch (err) { if (active) failure(err); }
      if (active) timer = setTimeout(poll, 1200);
    }
    timer = setTimeout(poll, 650);
    return () => { active = false; clearTimeout(timer); };
  }, [data?.running]);

  const matches = (value: string) => value.toLowerCase().includes(query.trim().toLowerCase());
  const providers = (data?.providers ?? []).filter(p => !['demo', 'local-test'].includes(p.id) && (p.apiKey || p.oauth));
  const visible = providers.filter(p => matches(p.id + ' ' + p.name) && (filter === 'all' || p.replaces))
    .sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));
  const saved = custom.filter(row => matches(row.name + ' ' + row.baseUrl));
  const selected = providers.find(p => p.id === provider);
  const selectedKeyLink = selected ? providerKeyLink(selected.id) : undefined;
  const question = data?.question;
  const providerEvents = data && (data.running === provider || data.result?.provider === provider) ? data.events : [];
  const hasInteractiveAuthEvent = providerEvents.some(event => event.type === 'auth_url' || event.type === 'device_code');
  const isFallbackManualCode = Boolean(question && question.type === 'manual_code' && hasInteractiveAuthEvent);
  const showFooterSubmit = Boolean(question && !isFallbackManualCode);
  function cancel() {
    if (busy) return;
    if (!data?.running) { close(); setError(''); return; }
    void perform(async () => {
      await loginApi('cancel', {});
      const state = await loginApi<State>('state');
      render(state, true);
      if (!state.running) close();
    });
  }
  async function start() {
    if (!selected || (way === 'api_key' && !hasKey)) return;
    const fields = { provider, replace: Boolean(selected.replaces) };
    if (way === 'api_key') {
      const apiKey = key.current?.value.trim();
      if (key.current) key.current.value = '';
      setHasKey(false);
      await loginApi('api-key', { ...fields, apiKey });
    } else await loginApi('start', { ...fields, way });
    render(await loginApi<State>('state'));
  }
  function submitAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question) return;
    const field = event.currentTarget.elements.namedItem('answer') as HTMLInputElement | HTMLSelectElement;
    const value = field.value.trim();
    if (!value) return;
    if (question.type !== 'select') field.value = '';
    void perform(async () => {
      await loginApi('answer', { id: question.id, value });
      render(await loginApi<State>('state'));
    });
  }
  function authLink(value: string, label: string, primary = true) {
    const url = safeAuthUrl(value);
    return url ? <OAuthLink url={url} label={label} primary={primary} /> : null;
  }

  const problem = error && <p className="error" role="alert">{error}</p>;
  return <div className="settings-page reading-page provider-page">
    <ProviderDefinitions />
    <SettingsPageHeader title="模型与用量" action={data?.canManageCustom &&
      <Button data-primary="true" disabled={busy || !!data.running} onClick={() => { setError(''); setStatus(undefined); setEditing('new'); }}>
        <Plus />添加自定义接口
      </Button>} />
    {!data ? <><PageLoad error={error} />{error && !connectionRequired(error) && <Button disabled={busy} onClick={() => void perform(begin)}>重试</Button>}</> : <>
      <div className="provider-filters">
        <ListSearchInput label="搜索供应商" placeholder="搜索供应商…" query={query} setQuery={setQuery} />
        <SegmentedControl label="连接状态" value={filter} onChange={setFilter}
          options={[{ value: 'all', label: '全部' }, { value: 'connected', label: '已连接' }]} />
      </div>
      {status && <p className="caption" role="status">
        {status.text} {status.saved && <Link className="text-brand underline underline-offset-4" to="/project-model">前往当前模型</Link>}
      </p>}
      {!selected && !removing && problem}
      {data.canManageCustom && !!saved.length && <SettingsSection title="自定义接口">
        {saved.map(row => <div key={row.id} className="setting-row custom-provider">
          <ProviderMark provider="openai" />
          <div className="row-copy"><strong>{row.name}</strong><small>{row.baseUrl} · {row.models.length} 个模型</small></div>
          <div className="action-row">
            <Button variant="outline" disabled={busy || !!data.running} onClick={() => { setError(''); setEditing(row); }}>编辑</Button>
            <Button variant="ghost" disabled={busy || !!data.running} onClick={() => { setError(''); setRemoving(row); }}>删除</Button>
          </div>
        </div>)}
      </SettingsSection>}
      {visible.length ? <SettingsActionGrid title="内置供应商">
        {visible.map(item => <button key={item.id} type="button" className="settings-action-card provider-card"
          disabled={busy || Boolean(data.running && data.running !== item.id)} aria-haspopup="dialog"
          aria-expanded={item.id === provider} onClick={() => {
            setProvider(item.id); setWay(item.apiKey ? 'api_key' : 'oauth'); setStatus(undefined); setError('');
          }}>
          <span className="card-line"><ProviderMark provider={item.id} />
            <span className="binding-state" data-state={item.replaces ? 'ready' : 'idle'}>
              {data.running === item.id ? '正在登录' : item.replaces ? '已连接' : '未连接'}
            </span>
          </span>
          <strong>{item.name}</strong>
          <span className="card-line caption">{[item.apiKey && 'API Key', item.oauth && 'OAuth'].filter(Boolean).join(' · ')}<ArrowRight className="card-arrow" /></span>
        </button>)}
      </SettingsActionGrid> : !saved.length && <p className="caption">{query ? '没有匹配的供应商。' : '暂无已连接的供应商。'}</p>}
      {selected && <SettingsSlideDrawer open onOpenChange={open => { if (!open) cancel(); }}
        title={<><ProviderMark provider={selected.id} />{selected.name}</>} footer={<div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" disabled={busy} onClick={cancel}>取消</Button>
          {!data.running && <Button type="submit" form="provider-login" data-primary="true"
            disabled={busy || (way === 'api_key' && !hasKey)}>
            {way === 'api_key'
              ? selected.replaces ? '替换并保存' : '保存并连接'
              : selected.replaces ? '替换并开始 OAuth 授权' : '开始 OAuth 授权'}
          </Button>}
          {showFooterSubmit && <Button data-primary="true" type="submit" form="login-question" disabled={busy}>提交</Button>}
        </div>}>
        <div className="login-auth">
          {!data.running && <form className="binding-fields model-fields" id="provider-login" onSubmit={event => { event.preventDefault(); void perform(start); }}>
            {selected.oauth && selected.apiKey && <SegmentedControl label="登录方式" value={way} disabled={busy}
              onChange={next => { setHasKey(false); setWay(next); }}
              options={[{ value: 'api_key', label: 'API Key' }, { value: 'oauth', label: 'OAuth' }]} />}
            {way === 'api_key' ? <div>
              <div className="setting-label-line"><label htmlFor="provider-key">API 密钥</label>{selectedKeyLink && <ExternalKeyLink href={selectedKeyLink.url} label={selectedKeyLink.label} />}</div>
              <InputRevealLabelsProvider show="显示密钥" hide="隐藏密钥">
                <Input ref={key} id="provider-key" data-drawer-focus type="password" required maxLength={8192} disabled={busy}
                  placeholder={'粘贴 ' + selected.name + ' API 密钥'} autoComplete="off" spellCheck={false}
                  onChange={event => setHasKey(!!event.target.value.trim())} />
              </InputRevealLabelsProvider>
              <small className="caption">由本机 Pi 管理凭据。</small>
            </div> : <p className="caption">将打开 {selected.name} 官方页面完成授权，完成后会自动返回并保存凭据。</p>}
            {selected.replaces && <p className="text-sm">本机已有 {selected.name} 凭据，保存后将覆盖原凭据。</p>}
          </form>}
          {problem}
          {data.running && <div role="status" className="oauth-status">
            <Loader2 className="oauth-spinner" aria-hidden="true" />
            <span>{showFooterSubmit ? '请完成以下步骤' : `正在等待 ${selected.name} 完成授权…`}</span>
          </div>}
          {!!providerEvents.length && <div className="oauth-events" aria-live="polite">
            {providerEvents.map((event, index) => {
              if (event.type === 'device_code') {
                return <div className="auth-event oauth-stage" key={index}>
                  <p className="oauth-instruction">{localizeAuthText(event.instructions, selected.name, 'device_code')}</p>
                  <div className="oauth-code-box">
                    <code>{event.userCode}</code>
                    <CopyActionButton text={event.userCode} copyLabel="复制设备码" aria-label="复制设备码" />
                  </div>
                  {authLink(event.verificationUri, '打开验证页面')}
                </div>;
              }
              if (event.type === 'auth_url') {
                return <div className="auth-event oauth-stage" key={index}>
                  <p className="oauth-instruction">{localizeAuthText(event.instructions, selected.name, 'auth_url')}</p>
                  {authLink(event.url, `前往 ${selected.name} 授权`)}
                </div>;
              }
              const note = localizeAuthText(event.message, selected.name, 'info');
              const links = event.links ?? [];
              if (!links.length && (!note || (data.running && isRedundantProgress(note)))) return null;
              return <div className="auth-event" key={index}>
                {note && <p className="oauth-note">{note}</p>}
                {links.map(link => <div key={link.url}>{authLink(link.url, link.label || '打开链接', false)}</div>)}
              </div>;
            })}
          </div>}
          {question && (isFallbackManualCode ? <details className="oauth-fallback">
            <summary><ChevronRight className="oauth-fallback-chevron" aria-hidden="true" />未能自动返回？手动粘贴回调链接</summary>
            <div className="oauth-fallback-body">
              <p className="caption">如果在浏览器完成登录后页面没有自动返回，可复制地址栏中的完整回调链接或授权码粘贴到下方。</p>
              <form id="login-question" key={question.id} className="oauth-fallback-form" onSubmit={submitAnswer}>
                <Input id="login-answer" name="answer" type="text" autoComplete="off" spellCheck={false}
                  aria-label="手动粘贴回调链接或授权码"
                  placeholder={question.placeholder ? `例如 ${question.placeholder}` : '粘贴回调链接或授权码'}
                  maxLength={8192} disabled={busy} />
                <Button type="submit" variant="outline" disabled={busy}>提交</Button>
              </form>
            </div>
          </details> : <form id="login-question" key={question.id} className="oauth-question" onSubmit={submitAnswer}>
            <label htmlFor="login-answer">{localizeAuthText(question.message, selected.name, 'question')}</label>
            {question.type === 'select' ? <select id="login-answer" name="answer" disabled={busy}>
              {question.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select> : question.type === 'secret' ? <InputRevealLabelsProvider show="显示" hide="隐藏">
              <Input id="login-answer" name="answer" type="password" autoComplete="off" spellCheck={false}
                placeholder={question.placeholder} maxLength={8192} disabled={busy} />
            </InputRevealLabelsProvider> : <Input id="login-answer" name="answer" type="text" autoComplete="off" spellCheck={false}
              placeholder={question.placeholder} maxLength={8192} disabled={busy} />}
          </form>)}
        </div>
      </SettingsSlideDrawer>}
      {editing && <CustomProviderDialog initial={editing === 'new' ? undefined : editing} onClose={close} onExpired={expired} onSave={row => {
        setCustom(current => [row, ...current.filter(item => item.id !== row.id)]);
        setQuery(''); credentialSaved('已保存「' + row.name + '」，可前往「当前模型」切换使用。');
      }} />}
      {removing && <SettingsSlideDrawer open onOpenChange={open => { if (!open && !busy) close(); }} title={'删除「' + removing.name + '」？'}
         footer={<div className="ml-auto flex items-center gap-2"><Button variant="ghost" disabled={busy} onClick={close}>取消</Button>
           <Button variant="destructive" disabled={busy} onClick={() => void perform(async () => {
            await loginApi('custom-providers/' + removing.id, undefined, 'DELETE');
            setCustom(current => current.filter(item => item.id !== removing.id)); close(); setStatus({ text: '自定义接口已删除。' });
           })}>确认删除</Button></div>}>
        <p>将移除接口、密钥和模型。使用这些模型的项目或助手需要重新选择模型。</p>{problem}
      </SettingsSlideDrawer>}
    </>}
  </div>;
}
