// React adaptation of src/model-login-page.ts. Pi still owns the complete auth interaction.
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, KeyRound, MonitorCheck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProviderDefinitions, ProviderMark } from '@/components/settings/ProviderMark';
import { Input } from '@/components/ui/input';
import { CopyActionButton, SegmentedControl, SettingsActionGrid, SettingsBentoRow, SettingsEmptyState, SettingsPageHeader, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { useUnsavedChanges } from '@/components/settings/SettingsShell';
import { ApiError, loginApi, message, modelLoginTicket, routes, safeAuthUrl } from '@/lib/api';

type Provider = { id: string; name: string; oauth: boolean; apiKey: boolean; replaces: boolean };
type Event = { type: 'device_code'; userCode: string; verificationUri: string; instructions?: string } | { type: 'auth_url'; url: string; instructions?: string } | { type: 'info' | 'progress'; message: string; links?: { url: string; label?: string }[] };
type Question = { id: string; message: string; placeholder?: string } & ({ type: 'select'; options: { id: string; label: string }[] } | { type: 'secret' | 'text' | 'manual_code' });
type State = { expiresAt: number; sequence: number; running: string | null; result: { provider: string; ok: boolean; message: string } | null; events: Event[]; question: Question | null; providers: Provider[] };

export default function ModelLoginPage() {
  const [data, setData] = useState<State>(), [busy, setBusy] = useState(false), [status, setStatus] = useState(''), [error, setError] = useState('');
  const [provider, setProvider] = useState(''), [way, setWay] = useState<'oauth' | 'api_key'>('oauth'), [expanded, setExpanded] = useState(false);
  const [replace, setReplace] = useState(false), [answer, setAnswer] = useState(''), [ended, setEnded] = useState(false);
  const ticketPromise = useRef<Promise<string | undefined> | undefined>(undefined), ticket = useRef<string | undefined>(undefined);
  const exchanged = useRef(false);
  const mounted = useRef(true), busyRef = useRef(false), polling = useRef(false), sequence = useRef(-1), questionId = useRef<string | undefined>(undefined);
  useUnsavedChanges(Boolean(answer), busy);
  useEffect(() => {
    mounted.current = true;
    const clear = () => { setAnswer(''); polling.current = false; };
    window.addEventListener('pagehide', clear);
    return () => { mounted.current = false; polling.current = false; window.removeEventListener('pagehide', clear); };
  }, []);
  function render(value: State) {
    if (!mounted.current || value.sequence < sequence.current) return;
    sequence.current = value.sequence;
    if (questionId.current !== value.question?.id) { questionId.current = value.question?.id; setAnswer(value.question?.type === 'select' ? value.question.options[0]?.id ?? '' : ''); }
    setData(value);
    const selected = value.providers.find(item => item.id === value.running) ?? value.providers.find(item => item.id === provider) ?? value.providers.find(item => item.oauth || item.apiKey);
    if (selected) {
      setProvider(selected.id);
      if (!selected.oauth) setWay('api_key'); else if (!selected.apiKey) setWay('oauth');
    }
    if (value.result) setStatus(value.result.message); else if (value.running) setStatus('正在登录…');
  }
  // Poll serially, never replaying a prompt answer or a one-time ticket.
  useEffect(() => {
    if (!data || ended) return;
    let active = true, timer: ReturnType<typeof setTimeout>;
    polling.current = true;
    const poll = async () => {
      try { if (!busyRef.current) { const next = await loginApi<State>('state'); if (active) { render(next); setError(''); } } }
      catch (error) { if (active) { setError(message(error)); if (error instanceof ApiError && error.status === 401) { polling.current = false; return; } } }
      if (active && polling.current) timer = setTimeout(() => void poll(), 1200);
    };
    timer = setTimeout(() => void poll(), 1200);
    return () => { active = false; clearTimeout(timer); };
  }, [Boolean(data), ended, provider]);
  async function perform(work: () => Promise<void>) {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setError('');
    try { await work(); }
    catch (error) { if (mounted.current) setError(message(error)); }
    finally { busyRef.current = false; if (mounted.current) setBusy(false); }
  }
  async function begin() {
    ticketPromise.current ??= modelLoginTicket();
    if (!exchanged.current) ticket.current ??= await ticketPromise.current;
    if (ticket.current) {
      const separator = ticket.current.indexOf(':');
      if (separator < 1) throw new Error('无法打开登录链接。');
      await loginApi('session', { id: ticket.current.slice(0, separator), ticket: ticket.current.slice(separator + 1) });
      ticket.current = undefined; exchanged.current = true;
    }
    const state = await loginApi<State>('state');
    sessionStorage.setItem(routes.modelLogin.storage, 'active'); setEnded(false); render(state);
  }
  const selected = data?.providers.find(item => item.id === provider), locked = busy || Boolean(data?.running);
  function authLink(value: string, label: string) {
    const url = safeAuthUrl(value);
    return url && <div className="auth-url"><a href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a><CopyActionButton text={url} copyLabel="复制地址" aria-label="复制授权地址" /></div>;
  }
  const canLogin = selected && (selected.oauth || selected.apiKey);
  const feedback = <>
    {status && <p className="caption" role="status">{status}</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </>;
  return <div className="settings-page reading-page provider-page">
    <ProviderDefinitions />
    <SettingsPageHeader title="模型与用量" />
    {!data && !ended && <SettingsBentoRow label="登录与安全">
      <article className="bento-card connection-hero hero-instrument">
        <div className="provider-examples" aria-hidden="true">
          <ProviderMark provider="openai" /><ProviderMark provider="anthropic" /><ProviderMark provider="google" />
        </div>
        <h2 className="bento-title">连接模型供应商</h2>
        <p className="caption">使用已有订阅或 API 密钥。</p>
        <Button data-primary="true" disabled={busy} onClick={() => void perform(begin)}>
          {busy ? '正在打开…' : '选择供应商'}<ArrowRight />
        </Button>
      </article>
      <div className="capability-grid">
        <div className="bento-card"><MonitorCheck /><strong>OAuth</strong><span className="caption">浏览器或设备码</span></div>
        <div className="bento-card"><KeyRound /><strong>API Key</strong><span className="caption">使用密钥登录</span></div>
        <div className="bento-card"><ShieldCheck /><strong>凭据保存在本机</strong><span className="caption">密钥与验证码不会写入对话记录</span></div>
      </div>
    </SettingsBentoRow>}
    {!expanded && feedback}
    {data && !ended && <>
      {data.providers.length ? <SettingsActionGrid title="供应商账号">
        {data.providers.map(item => <button key={item.id} type="button" className="settings-action-card provider-card"
          disabled={busy || Boolean(data.running && data.running !== item.id)} aria-haspopup="dialog"
          aria-expanded={expanded && item.id === provider} onClick={() => {
            if (provider !== item.id) {
              setProvider(item.id);
              setReplace(false);
              setWay(item.oauth ? 'oauth' : 'api_key');
            }
            setExpanded(true);
          }}>
          <span className="card-line"><ProviderMark provider={item.id} />
            <span className="binding-state" data-state={item.replaces ? 'ready' : 'idle'}>
              {data.running === item.id ? '正在登录' : item.replaces ? '本机已有凭据' : '未连接'}
            </span>
          </span>
          <strong>{item.name}</strong>
          <span className="card-line caption">{[item.oauth && 'OAuth', item.apiKey && 'API Key'].filter(Boolean).join(' · ') || '不支持网页登录'}
            <ArrowRight className="card-arrow" />
          </span>
        </button>)}
      </SettingsActionGrid> : <SettingsEmptyState icon="modelLogin" title="没有可用的供应商" description="请从 Kada 重新打开模型登录。" />}
      {selected && <SettingsSlideDrawer open={expanded} onOpenChange={open => {
        setExpanded(open);
        if (!open) setReplace(false);
      }} title={<><ProviderMark provider={selected.id} />{selected.name}</>} footer={<>
        <Button variant="destructive" disabled={busy} onClick={() => void perform(async () => {
          await loginApi('done', {});
          polling.current = false;
          sessionStorage.removeItem(routes.modelLogin.storage);
          setAnswer('');
          setData(undefined);
          setExpanded(false);
          setEnded(true);
          setStatus('登录链接已失效。');
        })}>结束登录会话</Button>
        {!data.running && canLogin && <Button data-primary="true"
          disabled={locked || !replace || !(way === 'oauth' ? selected.oauth : selected.apiKey)}
          onClick={() => void perform(async () => {
            await loginApi('start', { provider, way, replace: true });
            setReplace(false);
            render(await loginApi<State>('state'));
          })}>开始登录</Button>}
        {data.running && <Button variant="ghost" disabled={busy} onClick={() => void perform(async () => {
          await loginApi('cancel', {});
          setAnswer('');
          render(await loginApi<State>('state'));
        })}>取消</Button>}
        {data.question && <Button data-primary="true" type="submit" form="login-question" disabled={busy}>提交</Button>}
      </>}>
        <div className="login-auth">
          <div className="card-line">
            <strong>登录方式</strong>
            <span className="caption">{selected.replaces ? '本机已有凭据' : '未连接'}</span>
          </div>
          {canLogin ? <>
            <SegmentedControl label="登录方式" value={way} disabled={locked} onChange={setWay}
              options={[...(selected.oauth ? [{ value: 'oauth' as const, label: 'OAuth' }] : []),
                ...(selected.apiKey ? [{ value: 'api_key' as const, label: 'API Key' }] : [])]} />
            <p className="caption">{way === 'oauth' ? '按供应商提示在浏览器中授权或输入设备码。' : '开始登录后，按供应商提示填写 API 密钥。'}</p>
            <label className="checkbox-line">
              <input type="checkbox" checked={replace} disabled={locked} onChange={event => setReplace(event.target.checked)} />
              允许替换此电脑上已保存的登录信息
            </label>
          </> : <p className="caption">此供应商不支持在网页上登录。</p>}
          {feedback}
        <div aria-live="polite">{(data.running === provider || data.result?.provider === provider) && data.events.map((event, index) => <div className="auth-event" key={index}>{event.type === 'device_code' ? <><p>设备码：<code>{event.userCode}</code></p><CopyActionButton text={event.userCode} copyLabel="复制设备码" aria-label="复制设备码" /><p>{event.instructions}</p>{authLink(event.verificationUri, '打开设备码页面')}</> : event.type === 'auth_url' ? <><p>{event.instructions}</p>{authLink(event.url, '打开供应商授权页')}</> : <><p>{event.message}</p>{event.links?.map(link => <div key={link.url}>{authLink(link.url, link.label || '打开链接')}</div>)}</>}</div>)}</div>
        {data.question && <form id="login-question" className="inline-editor" onSubmit={event => { event.preventDefault(); const question = data.question; if (!question) return; const value = answer; setAnswer(''); void perform(async () => { await loginApi('answer', { id: question.id, value }); render(await loginApi<State>('state')); }); }}><label htmlFor="login-answer">{data.question.message}</label>{data.question.type === 'select' ? <select id="login-answer" value={answer} disabled={busy} onChange={event => setAnswer(event.target.value)}>{data.question.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select> : <Input id="login-answer" type={data.question.type === 'secret' ? 'password' : 'text'} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={data.question.placeholder} maxLength={8192} value={answer} disabled={busy} onChange={event => setAnswer(event.target.value)} />}</form>}
        </div>
      </SettingsSlideDrawer>}
    </>}
  </div>;
}
