import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/sonner';
import { api, message } from '@/lib/api';
import { ExternalKeyLink, SettingRow, SettingsSlideDrawer, SegmentedControl } from '@/components/settings/SettingsPrimitives';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { qrSvg } from '@/lib/qr-svg';
import { brandIcon } from '../../../src/brand-icons';

export type ChannelKey = 'feishu' | 'dingtalk' | 'wecom' | 'telegram' | 'discord' | 'slack' | 'teams';
type ChannelState = { name: string; source: 'config' | 'local' | null; configured: boolean; enabled: boolean; status: string; detail?: string; fields: Record<string, unknown>; secrets: Record<string, boolean>; hasSecret?: boolean; hasBotToken?: boolean; hasAppToken?: boolean; hasClientSecret?: boolean; canEnable: boolean };
const labels: Record<ChannelKey, string> = { feishu: '飞书', dingtalk: '钉钉', wecom: '企业微信', telegram: 'Telegram', discord: 'Discord', slack: 'Slack', teams: 'Microsoft Teams' };
const guides: Record<ChannelKey, { name: string; url: string; action: string }> = {
  feishu: { name: '飞书开放平台', url: 'https://open.feishu.cn/app', action: '前往飞书开放平台' },
  dingtalk: { name: '钉钉开放平台', url: 'https://open-dev.dingtalk.com', action: '前往钉钉开放平台' },
  wecom: { name: '企业微信管理后台', url: 'https://work.weixin.qq.com', action: '前往企业微信后台' },
  telegram: { name: 'BotFather', url: 'https://t.me/BotFather', action: '打开 BotFather 获取' },
  discord: { name: 'Discord Developer Portal', url: 'https://discord.com/developers/applications', action: '前往 Discord 开发者门户' },
  slack: { name: 'Slack API', url: 'https://api.slack.com/apps', action: '前往 Slack API' },
  teams: { name: 'Azure Bot Portal', url: 'https://portal.azure.com', action: '前往 Azure 控制台' },
};
const larkGuide = { name: 'Lark 开放平台', url: 'https://open.larksuite.com/app', action: '前往 Lark 开放平台' };
const fields: Record<ChannelKey, { key: string; label: string; placeholder: string; secret?: boolean }[]> = {
  feishu: [{ key: 'appId', label: 'App ID', placeholder: 'cli_...' }, { key: 'secret', label: 'App Secret', placeholder: '填写 App Secret', secret: true }, { key: 'userId', label: '用户 ID', placeholder: 'ou_...' }],
  dingtalk: [{ key: 'appId', label: 'App ID', placeholder: '应用 AppKey' }, { key: 'secret', label: 'App Secret', placeholder: '填写 App Secret', secret: true }, { key: 'userId', label: '用户 ID', placeholder: 'staffId' }],
  wecom: [{ key: 'appId', label: 'Bot ID', placeholder: '企业微信 Bot ID' }, { key: 'secret', label: 'App Secret', placeholder: '填写 App Secret', secret: true }, { key: 'userId', label: '用户 ID', placeholder: 'userid' }],
  telegram: [{ key: 'botToken', label: 'Bot Token', placeholder: '123456:AA...', secret: true }, { key: 'userId', label: '用户 ID', placeholder: '数字 Telegram 用户 ID' }],
  discord: [{ key: 'botToken', label: 'Bot Token', placeholder: 'Discord Bot Token', secret: true }, { key: 'userId', label: '用户 ID', placeholder: 'Discord Snowflake' }],
  slack: [{ key: 'appToken', label: 'App Token', placeholder: 'xapp-...', secret: true }, { key: 'botToken', label: 'Bot Token', placeholder: 'xoxb-...', secret: true }, { key: 'userId', label: '用户 ID', placeholder: 'U...' }],
  teams: [{ key: 'clientId', label: 'Client ID', placeholder: '应用 GUID' }, { key: 'tenantId', label: 'Tenant ID', placeholder: '租户 GUID' }, { key: 'clientSecret', label: 'Client Secret', placeholder: '填写 Client Secret', secret: true }, { key: 'userId', label: '用户 ID', placeholder: 'AAD Object ID' }],
};
function statusLabel(status: string, configured: boolean) { return !configured ? '未连接' : ({ connected: '已连接', connecting: '连接中…', error: '连接异常', off: '已停用' } as Record<string, string>)[status] ?? '未连接'; }
export function ChannelConnectionDrawer({ kind, current, close, reload }: { kind: ChannelKey; current: ChannelState; close: () => void; reload: () => Promise<unknown> }) {
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState(''), [confirming, setConfirming] = useState(false), [domain, setDomain] = useState<'feishu' | 'lark'>((current.fields.domain as 'feishu' | 'lark') ?? 'feishu');
  const [qr, setQr] = useState<{ deviceCode: string; url: string; interval: number; expiresIn: number; svg: string }>(), [prefill, setPrefill] = useState<Record<string, string>>({}), [qrHint, setQrHint] = useState('');
  useEffect(() => {
    if (!qr) return;
    const { deviceCode, interval } = qr;
    const controller = new AbortController();
    let active = true;
    let polling = false;
    async function poll() {
      if (polling || !active) return;
      polling = true;
      try {
        const result = await api<{ status: string; appId?: string; userId?: string; domain?: 'feishu' | 'lark'; error?: string }>('channels', 'im/feishu/qr/poll', 'POST', { deviceCode, domain }, controller.signal);
        if (!active) return;
        if (result.status === 'failed') {
          setQr(undefined);
          setProblem(result.error || '飞书扫码注册失败。');
        } else if (result.status === 'succeeded') {
          setProblem('');
          setDomain(result.domain ?? domain);
          setPrefill({ appId: result.appId ?? '', userId: result.userId ?? '' });
          setQrHint(result.userId ? '' : '机器人凭据已保存，请补充下方用户 ID 后保存修改。');
          setQr(undefined);
          toast.success('机器人创建成功');
          await reload();
        }
      } catch (error) {
        if (active) setProblem((typeof error === 'string' ? error : message(error)) || '飞书扫码注册失败。');
      } finally {
        polling = false;
      }
    }
    const timer = window.setInterval(() => void poll(), Math.max(2, interval || 5) * 1000);
    const expiry = window.setTimeout(() => {
      active = false;
      controller.abort();
      setQr(undefined);
      setProblem('二维码已过期，请重新扫码。');
    }, (qr.expiresIn || 600) * 1000);
    return () => { active = false; controller.abort(); window.clearInterval(timer); window.clearTimeout(expiry); };
  }, [qr, domain, reload]);
  const title = labels[kind];
  const platformGuide = kind === 'feishu' && domain === 'lark' ? larkGuide : guides[kind];
  async function save(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (busy || qr) return; setBusy(true); setProblem(''); const form = new FormData(event.currentTarget), body: Record<string, unknown> = { ...(kind === 'feishu' ? { domain } : {}), enabled: current.source !== 'local' || !current.canEnable || current.enabled }; fields[kind].forEach(field => { const value = String(form.get(field.key) ?? '').trim(); if (value || !field.secret) body[field.key] = kind === 'telegram' && field.key === 'userId' ? Number(value) : value; }); try { await api('channels', `im/${kind}/connect`, 'POST', body); toast.success(body.enabled ? '已保存，正在连接' : '已保存，渠道仍停用'); await reload(); close(); } catch (error) { setProblem(message(error)); } finally { setBusy(false); } }
  async function toggle(enabled: boolean) { setBusy(true); setProblem(''); try { await api('channels', `im/${kind}/toggle`, 'POST', { enabled }); await reload(); } catch (error) { setProblem(message(error)); } finally { setBusy(false); } }
  async function test() { setBusy(true); setProblem(''); try { const result = await api<{ ok: boolean; detail: string }>('channels', `im/${kind}/test`, 'POST', {}); result.ok ? toast.success(result.detail) : setProblem(result.detail); } catch (error) { setProblem(message(error)); } finally { setBusy(false); } }
  async function disconnect() { setBusy(true); try { await api('channels', `im/${kind}/disconnect`, 'POST', {}); toast.success('已断开并移除'); await reload(); close(); } catch (error) { setProblem(message(error)); } finally { setBusy(false); } }
  async function beginQr() {
    setBusy(true);
    setProblem('');
    setQrHint('');
    try {
      const registration = await api<{ deviceCode: string; url: string; interval: number; expiresIn: number }>('channels', 'im/feishu/qr/begin', 'POST', { domain });
      let svg = '';
      try { svg = qrSvg(registration.url); } catch { /* 超出二维码容量时仍可通过链接完成注册。 */ }
      setQr({ ...registration, svg });
    } catch (error) {
      setProblem(message(error));
    } finally {
      setBusy(false);
    }
  }
  return <><SettingsSlideDrawer open onOpenChange={open => { if (!open && !busy) close(); }} title={<><span className="settings-icon-well channel-mark" dangerouslySetInnerHTML={{ __html: brandIcon(kind) }} />{title}</>} footer={<>{current.source === 'local' && <Button variant="destructive" type="button" disabled={busy || !!qr} onClick={() => setConfirming(true)}>{busy ? '处理中…' : '断开并移除'}</Button>} {current.source === 'local' && <Button variant="outline" type="button" disabled={busy || !!qr} onClick={() => void test()}>{busy ? '测试中…' : '测试连接'}</Button>}<div className="ml-auto flex gap-2"><Button variant="ghost" type="button" disabled={busy} onClick={close}>取消</Button><Button data-primary="true" type="submit" form="channel-connection" disabled={busy || !!qr} aria-busy={busy}>{busy ? '正在保存…' : current.source === 'local' ? '保存修改' : '保存并连接'}</Button></div></>}> 
    <form key={kind + ':' + JSON.stringify(current.fields) + ':' + JSON.stringify(prefill)} id="channel-connection" className="binding-fields" autoComplete="off" onSubmit={save}>
      <div className="channel-status-row"><span className="binding-state" data-state={!current.configured ? 'idle' : current.status === 'connected' ? 'ready' : current.status === 'error' ? 'error' : current.status === 'connecting' ? 'warn' : 'idle'}>{current.source === 'config' ? '配置文件管理' : statusLabel(current.status, current.configured)}{current.detail && <small> · {current.detail}</small>}</span><SettingRow label="启用渠道" htmlFor="im-enabled"><Switch id="im-enabled" checked={current.enabled} disabled={busy || !!qr || current.source !== 'local' || !current.canEnable} onCheckedChange={value => void toggle(value)} /></SettingRow></div>
      {kind === 'feishu' && <section className="channel-qr"><h3>扫码一键创建机器人</h3><SegmentedControl label="飞书版本" value={domain} disabled={busy || !!qr} onChange={setDomain} options={[{ value: 'feishu', label: '飞书' }, { value: 'lark', label: 'Lark 国际版' }]} />{qr ? <>{qr.svg && <><p>请使用飞书扫码完成注册。</p><div className="qr-box" dangerouslySetInnerHTML={{ __html: qr.svg }} /></>}<div className="channel-qr-actions"><a href={qr.url} target="_blank" rel="noopener noreferrer">在飞书中打开</a><Button type="button" variant="ghost" disabled={busy} onClick={() => setQr(undefined)}>取消</Button></div></> : <Button type="button" variant="outline" disabled={busy || !!qr} aria-busy={busy} onClick={() => void beginQr()}>{busy ? '正在准备二维码…' : '扫码一键创建机器人'}</Button>}{qrHint && <p className="channel-qr-hint">{qrHint}</p>}</section>}
      {fields[kind].map((field, index) => <SettingRow key={field.key} label={field.label} htmlFor={'im-' + field.key} labelAction={index === 0 ? <ExternalKeyLink href={platformGuide.url} label={platformGuide.action} /> : undefined}>{field.secret ? <InputRevealLabelsProvider show="显示凭据" hide="隐藏凭据"><Input id={'im-' + field.key} name={field.key} type="password" required={current.source !== 'local' || !current.secrets[field.key]} placeholder={current.source === 'local' && current.secrets[field.key] ? '已保存，留空则保持不变' : field.placeholder} disabled={busy || !!qr} autoCapitalize="none" spellCheck={false} /></InputRevealLabelsProvider> : <Input id={'im-' + field.key} name={field.key} type="text" required pattern={kind === 'telegram' && field.key === 'userId' ? '[1-9][0-9]*' : undefined} defaultValue={prefill[field.key] ?? String(current.fields[field.key] ?? '')} placeholder={field.placeholder} disabled={busy || !!qr} autoCapitalize="none" spellCheck={false} />}</SettingRow>)}
      {problem && <p className="voice-problem" role="alert"><AlertTriangle />{problem}</p>}
      <details className="binding-guide"><summary>配置指引（如何获取凭证）<ChevronDown /></summary>
        <div className="setup-reference">
          <p>打开 <a href={platformGuide.url} target="_blank" rel="noopener noreferrer">{platformGuide.name}</a>，创建机器人并复制对应凭证。用户 ID 请填写平台中接收私信的账号。</p>
          {current.source === 'config' && <p>当前渠道来自 harness.config.json。请重新填写凭据，保存后会在本机建立加密配置，并由此页面直接管理。</p>}
        </div>
      </details>
    </form>
  </SettingsSlideDrawer><AlertDialog open={confirming} onOpenChange={setConfirming}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>断开「{title}」？</AlertDialogTitle><AlertDialogDescription>这会停止连接、撤销自动配对设备并移除本机加密配置。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>取消</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={event => { event.preventDefault(); setConfirming(false); void disconnect(); }}>确认断开</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>;
}
