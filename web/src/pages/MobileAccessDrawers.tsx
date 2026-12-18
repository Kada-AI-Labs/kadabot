import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/sonner';
import { api, message } from '@/lib/api';
import { qrSvg } from '@/lib/qr-svg';
import { brandIcon } from '../../../src/brand-icons';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CopyActionButton, SettingRow, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';

export type NativeMobileState = { configured: boolean; hasHostConfig?: boolean; source: 'local' | 'config' | null; name: string | null; defaultName: string; discovery: boolean; relayOrigin: string | null; hasRelayToken: boolean; pushRelayOrigin: string | null; origin: string; id: string | null; relayConnected: boolean; relayProblem: string | null };
export type RemoteWebState = { configured: boolean; origin: string | null; portalUrl: string; pushEnabled: boolean };
type Props<T> = { current: T; close: () => void; reload: () => Promise<unknown> };
type Offer = { url: string; expiresAt: number };

function ErrorMessage({ problem }: { problem: string }) { return problem ? <p className="voice-problem" role="alert"><AlertTriangle />{problem}</p> : null; }
function MobileTitle() { return <><span className="settings-icon-well channel-mark" dangerouslySetInnerHTML={{ __html: brandIcon('phone') }} />手机 App</>; }

export function NativeMobileDrawer({ current, close, reload }: Props<NativeMobileState>) {
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState(''), [discovery, setDiscovery] = useState(current.discovery), [confirming, setConfirming] = useState(false);
  const [offer, setOffer] = useState<Offer>(), [remaining, setRemaining] = useState(0);
  useEffect(() => { setDiscovery(current.discovery); }, [current.discovery]);
  const offerSvg = useMemo(() => {
    try { return offer ? qrSvg(offer.url) : ''; } catch { return ''; }
  }, [offer]);
  useEffect(() => {
    if (!offer) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((offer.expiresAt - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setOffer(undefined);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [offer]);
  async function save(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setProblem(''); const element = event.currentTarget, form = new FormData(element); const body = { name: String(form.get('name') ?? '').trim(), discovery, relayOrigin: String(form.get('relayOrigin') ?? '').trim() || undefined, relayToken: String(form.get('relayToken') ?? '').trim() || undefined, pushRelayOrigin: String(form.get('pushRelayOrigin') ?? '').trim() || undefined }; try { await api('channels', 'mobile/configure', 'POST', body); const secret = element.elements.namedItem('relayToken') as HTMLInputElement;
    secret.value = '';
    setOffer(undefined);
    toast.success('已保存并启用'); await reload(); } catch (error) { setProblem(message(error)); } finally { setBusy(false); } }
  async function disable() { setBusy(true); try { await api('channels', 'mobile/disable', 'POST', {}); await reload(); close(); } catch (error) { setProblem(message(error)); } finally { setBusy(false); setConfirming(false); } }
  async function generateOffer(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setProblem(''); const form = new FormData(event.currentTarget); try { const result = await api<Offer>('channels', 'mobile/offer', 'POST', { accountId: String(form.get('accountId') || 'owner').trim(), deviceId: String(form.get('deviceId') || 'phone-1').trim() }); setOffer(result); } catch (error) { setProblem(message(error)); } finally { setBusy(false); } }
  return <><SettingsSlideDrawer open onOpenChange={open => { if (!open && !busy) close(); }} title={<MobileTitle />} footer={<>{current.source === 'local' && <Button variant="destructive" type="button" disabled={busy} onClick={() => setConfirming(true)}>{current.hasHostConfig ? '恢复配置文件设置' : '停用'}</Button>}<div className="ml-auto flex gap-2"><Button variant="ghost" type="button" disabled={busy} onClick={close}>取消</Button><Button data-primary="true" type="submit" form="native-mobile-config" disabled={busy}>{current.source === 'local' ? '保存修改' : '保存并启用'}</Button></div></>}>
    <div className="binding-fields">
      <form key={[current.source, current.name, current.relayOrigin, current.pushRelayOrigin].join('|')} id="native-mobile-config" className="binding-fields" autoComplete="off" onSubmit={save}>
        <div className="channel-status-row"><span className="binding-state" data-state={current.configured ? 'ready' : 'idle'}>{current.configured ? '已启用' : '未启用'}{current.configured && current.id && <small> · {current.id}</small>}{current.relayOrigin && <small> · {current.relayConnected ? '中继已连接' : current.relayProblem || '中继未连接'}</small>}</span></div>
        <SettingRow label="电脑名称" htmlFor="mobile-name"><Input id="mobile-name" name="name" required defaultValue={current.name ?? (current.defaultName || '我的电脑')} disabled={busy} /></SettingRow>
        <SettingRow label="局域网附近发现" htmlFor="mobile-discovery" description="允许同一局域网下的手机自动发现这台电脑"><Switch id="mobile-discovery" checked={discovery} disabled={busy} onCheckedChange={setDiscovery} /></SettingRow>
        <details className="binding-guide"><summary>高级：私有加密中继与推送<ChevronDown /></summary><div className="setup-reference binding-fields"><SettingRow label="中继地址" htmlFor="mobile-relay"><Input id="mobile-relay" name="relayOrigin" placeholder="https://relay.example.com" defaultValue={current.relayOrigin ?? ''} disabled={busy} /></SettingRow><SettingRow label="中继登记密钥" htmlFor="mobile-token"><InputRevealLabelsProvider show="显示凭据" hide="隐藏凭据"><Input id="mobile-token" name="relayToken" type="password" placeholder={current.hasRelayToken ? '地址不变时，留空保留原密钥' : '填写中继登记密钥（可选）'} disabled={busy} /></InputRevealLabelsProvider></SettingRow><SettingRow label="推送中继地址" htmlFor="mobile-push"><Input id="mobile-push" name="pushRelayOrigin" placeholder="https://push.example.com" defaultValue={current.pushRelayOrigin ?? ''} disabled={busy} /></SettingRow></div></details>
      </form>
      {current.configured && <section className="channel-qr mobile-pair-card"><h3>配对手机 App</h3><form className="binding-fields mobile-pair-form" onChange={() => setOffer(undefined)} onSubmit={generateOffer}><SettingRow label="账户名称" htmlFor="offer-account"><Input id="offer-account" name="accountId" defaultValue="owner" disabled={busy} /></SettingRow><SettingRow label="设备名称" htmlFor="offer-device"><Input id="offer-device" name="deviceId" defaultValue="phone-1" disabled={busy} /></SettingRow><Button type="submit" variant="outline" disabled={busy}>{busy ? '正在生成…' : '生成配对二维码'}</Button></form>{offer && remaining > 0 && <><div className="qr-box">{offerSvg ? <span dangerouslySetInnerHTML={{ __html: offerSvg }} /> : <p>二维码生成失败，请复制链接。</p>}</div><p className="channel-qr-hint">二维码将在 {remaining} 秒后失效</p><div className="channel-qr-actions"><CopyActionButton text={offer.url} copyLabel="复制配对链接" /><Button type="button" variant="ghost" onClick={() => setOffer(undefined)}>隐藏二维码</Button></div></>}</section>}
      <details className="binding-guide"><summary>使用说明<ChevronDown /></summary><div className="setup-reference"><p>原生 Android / iOS 应用当前构建自仓库 <code>mobile/</code> 目录。离开局域网访问需要 HTTPS 反向代理或自托管 <code>relay/</code> 私有中继。</p></div></details>
      <ErrorMessage problem={problem} />
    </div>
  </SettingsSlideDrawer><AlertDialog open={confirming} onOpenChange={setConfirming}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{current.hasHostConfig ? '恢复配置文件设置？' : '停用手机 App？'}</AlertDialogTitle><AlertDialogDescription>{current.hasHostConfig ? '这会移除本机覆盖设置，手机访问将按配置文件继续运行。' : '这会停止本机手机访问，但会保留电脑密钥身份。'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>取消</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={event => { event.preventDefault(); void disable(); }}>{current.hasHostConfig ? '确认恢复' : '确认停用'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>;
}

export function RemoteWebDrawer({ current, close, reload }: Props<RemoteWebState>) {
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState(''), [token, setToken] = useState('');
  async function pair(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setProblem(''); const form = new FormData(event.currentTarget); try { const result = await api<{ token: string; portalUrl: string }>('channels', 'remote-web/pair', 'POST', { accountId: String(form.get('accountId') || 'owner').trim(), deviceId: String(form.get('deviceId') || 'web-phone').trim() }); setToken(result.token); await reload(); } catch (error) { setProblem(message(error)); } finally { setBusy(false); } }
  let portalQr = ''; try { portalQr = qrSvg(current.portalUrl); } catch { /* fall back to link */ }
  return <SettingsSlideDrawer open onOpenChange={open => { if (!open && !busy) close(); }} title={<><span className="settings-icon-well channel-mark" dangerouslySetInnerHTML={{ __html: brandIcon('remote') }} />手机网页版</>}>
    <div className="binding-fields">
      <div className="channel-status-row"><span className="binding-state" data-state={current.configured ? 'ready' : 'idle'}>{current.configured ? <>远程已启用 · {current.origin}{current.pushEnabled ? ' · 推送已开启' : ' · 推送未开启'}</> : '仅本机可用'}</span></div>
      <section className="channel-qr"><h3>网页版入口</h3><p className="mobile-code-line"><code>{current.portalUrl}</code></p>{portalQr && <div className="qr-box" dangerouslySetInnerHTML={{ __html: portalQr }} />}<div className="channel-qr-actions"><a href={current.portalUrl} target="_blank" rel="noopener noreferrer">打开手机网页版</a><CopyActionButton text={current.portalUrl} copyLabel="复制网址" /></div></section>
      <section className="channel-qr mobile-pair-card"><h3>生成配对令牌</h3><form className="binding-fields mobile-pair-form" onChange={() => setToken('')} onSubmit={pair}><SettingRow label="账户名称" htmlFor="web-account"><Input id="web-account" name="accountId" defaultValue="owner" disabled={busy} /></SettingRow><SettingRow label="设备名称" htmlFor="web-device"><Input id="web-device" name="deviceId" defaultValue="web-phone" disabled={busy} /></SettingRow><Button type="submit" data-primary="true" disabled={busy}>{busy ? '正在生成…' : '生成配对令牌'}</Button></form>{token && <div className="mobile-token-box"><code className="mobile-code-line">{token}</code><div className="channel-qr-actions"><CopyActionButton text={token} copyLabel="复制令牌" /></div><p className="channel-qr-hint">请在手机网页版中粘贴登录。令牌在移除配对前持续有效，请妥善保管。</p></div>}</section>
      <details className="binding-guide"><summary>外网 HTTPS 配置参考（高级）<ChevronDown /></summary><div className="setup-reference"><p>如需外网手机浏览器访问，在 <code>harness.config.json</code> 中配置 HTTPS 反向代理地址 <code>remoteOrigin</code> 与可选 <code>remotePush</code>。</p></div></details>
      <ErrorMessage problem={problem} />
    </div>
  </SettingsSlideDrawer>;
}
