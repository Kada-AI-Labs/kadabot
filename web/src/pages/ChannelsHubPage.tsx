// Configuration guidance and allowlisted metadata from src/channels-hub-page/access.ts.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronRight, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { brandIcon } from '../../../src/brand-icons';
import { BrandDefinitions } from '@/components/settings/ProviderMark';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GuidedEmptyCanvas, PageLoad, SettingsActionGrid, SettingsEmptyState, SettingsPageHeader, SettingsSection } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useSettings } from '@/components/settings/SettingsShell';
import { useRouteState } from '@/lib/api';
import { VoiceConnectionDrawer, voiceServices, type VoiceConnections, type VoiceKind } from './VoiceConnectionDrawer';
import { ChannelConnectionDrawer, type ChannelKey } from './ChannelConnectionDrawer';
import { GoogleAccountsSection, type GoogleState, type Rule } from '@/components/settings/WatchPage';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from '@/components/ui/sonner';
import { api, message } from '@/lib/api';
import { NativeMobileDrawer, RemoteWebDrawer, type NativeMobileState, type RemoteWebState } from './MobileAccessDrawers';

type Channel = { name: string; configured: boolean; configKey: string; envVars: string[]; groupCount?: number; privateChatCount?: number; source: 'config' | 'local' | null; enabled: boolean; status: string; detail?: string; fields: Record<string, unknown>; secrets: Record<string, boolean>; canEnable: boolean; hasSecret?: boolean; hasBotToken?: boolean; hasAppToken?: boolean; hasClientSecret?: boolean };
type State = VoiceConnections & { workspace: string; workspaceName: string; feishu: Channel; dingtalk: Channel; wecom: Channel; telegram: Channel; discord: Channel; slack: Channel; teams: Channel;
  remoteWeb: RemoteWebState; nativeMobile: NativeMobileState; googleProblem?: string; imProblem?: string;
  devices: { accountId: string; deviceId: string; hasAssistantChat: boolean; isImChannel?: boolean }[]; google?: GoogleState; googleRules?: Rule[] };
const domestic = ['feishu', 'dingtalk', 'wecom'] as const;
const international = ['telegram', 'discord', 'slack', 'teams'] as const;
const capabilities: Record<ChannelKey, string> = {
  feishu: '群聊机器人与私信', dingtalk: '工作群与专属会话', wecom: '企业群聊与私信',
  telegram: '机器人消息', discord: '服务器频道与私信', slack: '工作区频道与私信', teams: '团队消息与会话',
};

function ChannelMark({ mark }: { mark: string }) {
  return <span className="settings-icon-well channel-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: brandIcon(mark) }} />;
}

const mobileKeys = ['remoteWeb', 'nativeMobile'] as const;
type EntryKey = ChannelKey | typeof mobileKeys[number];
const imKeys: readonly ChannelKey[] = [...domestic, ...international];
function isImChannel(key: EntryKey | undefined): key is ChannelKey { return key !== undefined && (imKeys as readonly string[]).includes(key); }
function ChannelStatus({ status, configured }: { status: string; configured: boolean }) {
  const label = !configured ? '未连接' : ({ config: '配置文件管理', connected: '已连接', connecting: '连接中…', error: '连接异常', off: '已停用' } as Record<string, string>)[status] ?? '未连接';
  return <span className="binding-state" data-state={!configured ? 'idle' : status === 'connected' ? 'ready' : status === 'error' ? 'error' : status === 'connecting' ? 'warn' : 'idle'}>
    {label}
  </span>;
}
function DeviceRow({ device, reload }: { device: State['devices'][number]; reload: () => Promise<unknown> }) {
  const [confirming, setConfirming] = useState(false), [busy, setBusy] = useState(false);
  async function revoke() { setBusy(true); try { await api('channels', 'devices/revoke', 'POST', { accountId: device.accountId, deviceId: device.deviceId }); toast.success('已移除设备配对'); await reload(); } catch (error) { toast.error(message(error)); } finally { setBusy(false); setConfirming(false); } }
  return <><div className="setting-row"><span className="settings-icon-well"><Smartphone aria-hidden="true" /></span><div className="row-copy"><strong>{device.deviceId}</strong><p>账户：{device.accountId}</p></div><small className="binding-state" data-state={device.isImChannel || device.hasAssistantChat ? 'ready' : 'idle'}>{device.isImChannel ? 'IM 渠道' : device.hasAssistantChat ? '已关联助手' : '手机或网页'}</small>{!device.isImChannel && <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirming(true)}>移除配对</Button>}</div><AlertDialog open={confirming} onOpenChange={setConfirming}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>移除设备配对？</AlertDialogTitle><AlertDialogDescription>这会撤销 {device.deviceId} 的设备访问。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>取消</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={event => { event.preventDefault(); void revoke(); }}>确认移除</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>;
}
export default function ChannelsHubPage() {
  const { data, error, reload } = useRouteState<State>('channels');
  const [query, setQuery] = useSearchParams();
  const requestedTab = query.get('tab');
  const tab = requestedTab === 'google' || requestedTab === 'mobile' || requestedTab === 'devices' ? requestedTab : 'im';
  const { confirmLeave } = useSettings();
  const setTab = (value: string) => {
    if (tab === value) return;
    const change = () => { const next = new URLSearchParams(query); next.set('tab', value); setQuery(next, { replace: true }); };
    if (tab === 'google') confirmLeave(change, true);
    else change();
  };
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<EntryKey>();
  const [voice, setVoice] = useState<VoiceKind>();
  const [refreshError, setRefreshError] = useState('');
  const pollChannels = tab === 'im' && !!data && imKeys.some(key => data[key].source === 'local' && data[key].enabled);
  const pollMobile = tab === 'mobile' && !!data?.nativeMobile.relayOrigin;
  useEffect(() => {
    setRefreshError('');
    if (!pollChannels && !pollMobile) return;
    let active = true;
    let timer: number;
    async function poll() {
      try { await reload(); if (active) setRefreshError(''); }
      catch (error) { if (active) setRefreshError(message(error)); }
      if (active) timer = window.setTimeout(poll, 4000);
    }
    timer = window.setTimeout(poll, 4000);
    return () => { active = false; window.clearTimeout(timer); };
  }, [pollChannels, pollMobile, reload]);
  const channel = selected && data && !data.imProblem && isImChannel(selected) ? data[selected] : undefined;
  const retry = <Button variant="outline" onClick={() => void reload().then(() => setRefreshError('')).catch(error => setRefreshError(message(error)))}>重试加载</Button>;
  function card(key: EntryKey, state: State) {
    const entry = isImChannel(key) ? { name: state[key].name, mark: key, caption: capabilities[key], configured: state[key].configured, configKey: key } : key === 'remoteWeb' ? { name: '手机网页版', mark: 'remote', caption: '远程网页工作台 · 点击管理', configured: state.remoteWeb.configured } : { name: '手机 App', mark: 'phone', caption: state.nativeMobile.name ? state.nativeMobile.name + ' · 点击管理' : '接收消息与通知 · 点击配置', configured: state.nativeMobile.configured };
    return <button key={key} type="button" className="settings-action-card horizontal channel-card"
      aria-haspopup="dialog" aria-expanded={selected === key} data-channel={key} onClick={() => setSelected(key)}>
      <ChannelMark mark={entry.mark} />
      <span className="row-copy"><strong>{entry.name}</strong><small>{entry.caption}</small></span>
      {isImChannel(key) ? <ChannelStatus status={state[key].source === 'config' ? 'config' : state[key].status} configured={state[key].configured} /> : <span className="binding-state" data-state={entry.configured ? 'ready' : 'idle'}>{key === 'remoteWeb' ? entry.configured ? '远程已启用' : '仅本机可用' : entry.configured ? '已启用' : '未启用'}</span>}
      <ChevronRight className="card-arrow" aria-hidden="true" />
    </button>;
  }
  function voiceCard(key: VoiceKind, state: State) {
    const item = state[key], service = voiceServices[key];
    const pending = !item.configured && item.source === 'config';
    const status = item.configured ? (item.credentialSource === 'env' ? '已连接 · 环境变量' : '已连接')
      : pending ? '待补充密钥' : '未连接';
    const caption = key === 'voiceNotes'
      ? (state.voiceNotes.provider === 'qwen' ? '通义千问' : state.voiceNotes.provider === 'siliconflow' ? 'SiliconFlow' : '通义千问 / SiliconFlow')
      : !state.realtimeVoice.provider ? '与助手交谈'
        : state.realtimeVoice.provider === 'gemini' ? 'Gemini Live' : 'OpenAI Realtime';
    const mark = key === 'voiceNotes' ? (state.voiceNotes.provider ?? service.mark) : (state.realtimeVoice.provider ?? service.mark);
    return <button key={key} type="button" className="settings-action-card horizontal channel-card voice-card"
      aria-haspopup="dialog" aria-expanded={voice === key} data-channel={service.path} onClick={() => setVoice(key)}>
      <ChannelMark mark={mark} />
      <span className="row-copy"><strong>{service.title}</strong><small>
        <span className="voice-caption">{caption} · </span>{item.configured ? '点击管理' : '点击连接'}
      </small></span>
      <span className="binding-state" data-state={item.configured ? 'ready' : pending ? 'warn' : 'idle'}>{status}</span>
      <ChevronRight className="card-arrow" aria-hidden="true" />
    </button>;
  }
  useProject(data?.workspace);
  const matches = (channel: Channel) => filter === 'all' || String(channel.status === 'connected') === filter;
  return <div className="settings-page reading-page channels-page">
    <BrandDefinitions />
    <SettingsPageHeader title="消息渠道与设备" />
    {refreshError && <p className="error" role="alert">{refreshError}</p>}
    {!data ? <PageLoad error={error} /> : <Tabs className="bento-tabs" value={tab} onValueChange={value => setTab(String(value))}>
    <div className="channel-toolbar">
      <TabsList className="settings-hub-nav" aria-label="消息渠道与设备">
        <TabsTrigger value="im">即时通讯 <span className="count-badge">{domestic.length + international.length}</span></TabsTrigger>
        <TabsTrigger value="google">邮箱与日历 {data.google?.connected && <span className="status-dot" aria-label="已连接" />}</TabsTrigger>
        <TabsTrigger value="mobile">手机与语音</TabsTrigger>
        <TabsTrigger value="devices">已配对设备 <span className="count-badge">{data.devices.length}</span></TabsTrigger>
      </TabsList>
      {tab === 'im' && <SettingsFilterSelect label="即时通讯连接状态" value={filter} onChange={setFilter}
        options={[{ value: 'all', label: '全部渠道' }, { value: 'true', label: '已连接' }, { value: 'false', label: '未连接' }]} />}
    </div>
    <TabsContent value="im" className="channel-groups">
      {data.imProblem ? <GuidedEmptyCanvas icon="channels" title="无法读取即时通讯设置" description={data.imProblem} action={retry} /> : <>
      {[{ title: '国内办公渠道', keys: domestic }, { title: '国际即时通讯', keys: international }].map(group => {
        const visible = group.keys.filter(key => matches(data[key]));
        return visible.length > 0 && <SettingsActionGrid title={group.title} columns={2} key={group.title}>
          {visible.map(key => card(key, data))}
        </SettingsActionGrid>;
      })}
      {![...domestic, ...international].some(key => matches(data[key])) && <SettingsEmptyState icon="channels"
        title="没有匹配的渠道" action={<Button variant="ghost" onClick={() => setFilter('all')}>显示全部渠道</Button>} />}
      </>}
    </TabsContent>
    <TabsContent value="google" className="google-sync-content">
      {data.google ? <GoogleAccountsSection google={data.google} rules={data.googleRules ?? []} reload={reload} routeKey="channels" />
        : <GuidedEmptyCanvas icon="channels" title="Google 同步服务暂不可用" description={data.googleProblem || '当前无法读取 Google 同步服务，请刷新重试。'} action={retry} />}
    </TabsContent>
    <TabsContent value="mobile">
      <div className="bento-card mobile-channels">
        {mobileKeys.map(key => card(key, data))}
        {voiceCard('realtimeVoice', data)}
        {voiceCard('voiceNotes', data)}
      </div>
    </TabsContent>
    <TabsContent value="devices">{data.devices.length ? <SettingsSection title="已配对设备">{data.devices.map(device => <DeviceRow key={device.accountId + ':' + device.deviceId} device={device} reload={reload} />)}</SettingsSection>
      : <GuidedEmptyCanvas icon="channels" title="尚未配对设备" description="配对后可查看关联的助手"
        action={<Button onClick={() => setTab('mobile')}>查看手机连接方式</Button>} />}
    </TabsContent>
  </Tabs>}
    {voice && data && <VoiceConnectionDrawer kind={voice} connections={data} close={() => setVoice(undefined)} reload={reload} />}
    {channel && isImChannel(selected) && data && <ChannelConnectionDrawer kind={selected} current={data[selected]} close={() => setSelected(undefined)} reload={reload} />}
    {selected === 'nativeMobile' && data && <NativeMobileDrawer current={data.nativeMobile} close={() => setSelected(undefined)} reload={reload} />}
    {selected === 'remoteWeb' && data && <RemoteWebDrawer current={data.remoteWeb} close={() => setSelected(undefined)} reload={reload} />}
  </div>;
}
