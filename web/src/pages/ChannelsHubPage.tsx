// Configuration guidance and allowlisted metadata from src/channels-hub-page/access.ts.
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronRight, Globe, MessagesSquare, Mic, ShieldCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { brandIcon } from '../../../src/brand-icons';
import { BrandDefinitions } from '@/components/settings/ProviderMark';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GuidedEmptyCanvas, PageLoad, SettingsActionGrid, SettingsBentoRow, SettingsGuideCard, SettingsGuideGrid, SettingsEmptyState, SettingsPageHeader, SettingsSection } from '@/components/settings/SettingsPrimitives';
import { SetupDrawer } from '@/components/settings/SetupInstructions';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject } from '@/components/settings/SettingsShell';
import { useRouteState } from '@/lib/api';
import { VoiceConnectionDrawer, voiceServices, type VoiceConnections, type VoiceKind } from './VoiceConnectionDrawer';

type Channel = { name: string; configured: boolean; configKey: string; envVars: string[]; groupCount?: number; privateChatCount?: number };
type State = VoiceConnections & { workspace: string; workspaceName: string; feishu: Channel; dingtalk: Channel; wecom: Channel; telegram: Channel; discord: Channel; slack: Channel; teams: Channel;
  remoteWeb: { configured: boolean; origin: string | null; pushEnabled: boolean }; nativeMobile: { configured: boolean; name: string | null };
  devices: { accountId: string; deviceId: string; hasAssistantChat: boolean }[] };
const domestic = ['feishu', 'dingtalk', 'wecom'] as const;
const international = ['telegram', 'discord', 'slack', 'teams'] as const;
const officeFields = 'appId、userId、secretEnv、pairingTokenEnv，可选 groups 和 privateChats。';
const botFields = 'userId、botTokenEnv、pairingTokenEnv。';
const guidance = {
  feishu: ['准备飞书企业应用凭证', '在飞书开放平台为企业应用开启机器人能力。', officeFields],
  dingtalk: ['准备钉钉应用凭证', '在钉钉开放平台创建企业应用并添加机器人。', officeFields],
  wecom: ['准备企业微信应用凭证', '在企业管理后台确认应用身份和可见范围。', officeFields],
  telegram: ['创建 Telegram 机器人', '通过 BotFather 获取机器人令牌，并确认自己的账号。', botFields],
  discord: ['准备 Discord 机器人', '将机器人邀请到目标服务器，允许它接收和回复消息。', botFields],
  slack: ['准备 Slack 应用', '将应用安装到工作区，取得应用和机器人的访问凭据。', 'userId、appTokenEnv、botTokenEnv、pairingTokenEnv。'],
  teams: ['准备 Teams 应用', '确认应用所属的组织、登录账号和应用凭据。', 'clientId、tenantId、userId、clientSecretEnv、pairingTokenEnv。'],
} as const;
type ChannelKey = typeof domestic[number] | typeof international[number];
const capabilities: Record<ChannelKey, string> = {
  feishu: '群聊机器人与私信', dingtalk: '工作群与专属会话', wecom: '企业群聊与私信',
  telegram: '机器人消息', discord: '服务器频道与私信', slack: '工作区频道与私信', teams: '团队消息与会话',
};

function ChannelMark({ mark }: { mark: string }) {
  return <span className="settings-icon-well channel-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: brandIcon(mark) }} />;
}

const mobileKeys = ['remoteWeb', 'nativeMobile'] as const;
type EntryKey = ChannelKey | typeof mobileKeys[number];
type Entry = {
  name: string; mark: string; caption: string; description: string; configured: boolean;
  configKey?: string; fields: string; envVars?: string[]; details?: string;
  steps: readonly (readonly [string, string])[];
};

function channelEntry(key: EntryKey, data: State): Entry {
  switch (key) {
    case 'remoteWeb': return {
      name: '手机网页版', mark: 'remote', caption: '远程访问工作台', configured: data.remoteWeb.configured,
      description: '用手机浏览器查看任务进度，随时接着对话。',
      steps: [
        ['准备访问地址', '为这台电脑上的 Kada 准备一个手机可安全访问的网址。'],
        ['开启手机访问', '按下方参考填写网址，按需开启消息推送，再重启 Kada。'],
        ['配对手机', '用手机打开网址，按提示确认设备身份。'],
      ],
      configKey: 'remoteOrigin', fields: '使用 HTTPS 来源地址，可选 remotePush。',
      details: data.remoteWeb.configured ? [data.remoteWeb.origin, data.remoteWeb.pushEnabled ? '推送已开启' : '推送未开启'].filter(Boolean).join(' · ') : undefined,
    };
    case 'nativeMobile': return {
      name: '手机 App', mark: 'phone', caption: '接收消息与通知', configured: data.nativeMobile.configured,
      description: '将手机与这台电脑配对，出门也能收到助手的消息。',
      steps: [
        ['为电脑命名', '取一个在手机上容易辨认的名称。'],
        ['选择连接方式', '按下方参考开启附近发现，或设置远程中继，再重启 Kada。'],
        ['从手机发起配对', '在 App 中选择这台电脑，核对设备信息后确认。'],
      ],
      configKey: 'nativeMobile.name', fields: '可选 discovery、relayOrigin、relayTokenEnv、pushRelayOrigin。中继密钥存入 relayTokenEnv 指向的本机环境变量。',
      details: data.nativeMobile.name ?? undefined,
    };
    default: {
      const channel = data[key];
      const [first, detail, fields] = guidance[key];
      return {
        ...channel, mark: key, caption: capabilities[key], fields,
        description: `在 ${channel.name} 里给助手发消息，随时查看任务进度和结果。`,
        steps: [
          [first, detail],
          ['在本机添加渠道', '按下方参考填写应用和账号信息，将访问凭据单独保存在本机。'],
          ['完成配对', `重启 Kada，在 ${channel.name} 中向机器人发送私信，按提示完成配对。`],
        ],
        details: channel.configured && channel.groupCount !== undefined
          ? `${channel.groupCount} 个群聊 · ${channel.privateChatCount ?? 0} 个专属会话` : undefined,
      };
    }
  }
}

function ChannelStatus({ configured }: { configured: boolean }) {
  return <span className="binding-state" data-state={configured ? 'ready' : 'idle'}>
    {configured ? '已连接' : '未连接'}
  </span>;
}
export default function ChannelsHubPage() {
  const { data, error, reload } = useRouteState<State>('channels');
  const [query, setQuery] = useSearchParams();
  const requestedTab = query.get('tab');
  const tab = requestedTab === 'mobile' || requestedTab === 'devices' ? requestedTab : 'im';
  const setTab = (value: string) => { const next = new URLSearchParams(query); next.set('tab', value); setQuery(next, { replace: true }); };
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<EntryKey>();
  const [voice, setVoice] = useState<VoiceKind>();
  const channel = selected && data && channelEntry(selected, data);
  function card(key: EntryKey, state: State) {
    const entry = channelEntry(key, state);
    return <button key={key} type="button" className="settings-action-card horizontal channel-card"
      aria-haspopup="dialog" aria-expanded={selected === key} data-channel={entry.configKey ?? key} onClick={() => setSelected(key)}>
      <ChannelMark mark={entry.mark} />
      <span className="row-copy"><strong>{entry.name}</strong><small>{entry.caption}</small></span>
      <ChannelStatus configured={entry.configured} />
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
  const matches = (channel: Channel) => filter === 'all' || String(channel.configured) === filter;
  return <div className="settings-page reading-page channels-page">
    <BrandDefinitions />
    <SettingsPageHeader title="消息渠道与设备" />
    {!data ? <PageLoad error={error} /> : <Tabs className="bento-tabs" value={tab} onValueChange={value => setTab(String(value))}>
    <div className="channel-toolbar">
      <TabsList className="settings-hub-nav" aria-label="消息渠道与设备">
        <TabsTrigger value="im">即时通讯 <span className="count-badge">{domestic.length + international.length}</span></TabsTrigger>
        <TabsTrigger value="mobile">手机与语音</TabsTrigger>
        <TabsTrigger value="devices">已配对设备 <span className="count-badge">{data.devices.length}</span></TabsTrigger>
      </TabsList>
      {tab === 'im' && <SettingsFilterSelect label="即时通讯连接状态" value={filter} onChange={setFilter}
        options={[{ value: 'all', label: '全部渠道' }, { value: 'true', label: '已连接' }, { value: 'false', label: '未连接' }]} />}
    </div>
    <TabsContent value="im" className="channel-groups">
      {[{ title: '国内办公渠道', keys: domestic }, { title: '国际即时通讯', keys: international }].map(group => {
        const visible = group.keys.filter(key => matches(data[key]));
        return visible.length > 0 && <SettingsActionGrid title={group.title} columns={2} key={group.title}>
          {visible.map(key => card(key, data))}
        </SettingsActionGrid>;
      })}
      {![...domestic, ...international].some(key => matches(data[key])) && <SettingsEmptyState icon="channels"
        title="没有匹配的渠道" action={<Button variant="ghost" onClick={() => setFilter('all')}>显示全部渠道</Button>} />}
    </TabsContent>
    <TabsContent value="mobile">
      <SettingsBentoRow label="手机远程与实时语音">
        <div className="bento-card mobile-channels">
          {mobileKeys.map(key => card(key, data))}
          {voiceCard('realtimeVoice', data)}
          {voiceCard('voiceNotes', data)}
        </div>
        <SettingsGuideGrid title="设置手机与语音">
      <SettingsGuideCard icon={<Globe />} title="手机网页版" description="用手机浏览器配对" />
      <SettingsGuideCard icon={<Smartphone />} title="手机 App" description="在附近或远程连接"
        action={<Button variant="outline" onClick={() => setTab('devices')}>查看配对设备</Button>} />
      <SettingsGuideCard icon={<Mic />} title="通话与转写" description="可单独开启语音转写" />
    </SettingsGuideGrid>
      </SettingsBentoRow>
    </TabsContent>
    <TabsContent value="devices">{data.devices.length ? <SettingsSection title="已配对设备">{data.devices.map(device => <div className="setting-row" key={device.accountId + ':' + device.deviceId}><span className="settings-icon-well"><Smartphone aria-hidden="true" /></span><div className="row-copy"><strong>{device.deviceId}</strong><p>账户：{device.accountId}</p></div><small className="binding-state" data-state={device.hasAssistantChat ? 'ready' : 'idle'}>{device.hasAssistantChat ? '已关联助手' : '尚未关联助手'}</small></div>)}</SettingsSection>
      : <GuidedEmptyCanvas icon="channels" title="尚未配对设备" description="配对后可查看关联的助手"
        action={<Button onClick={() => setTab('mobile')}>查看手机连接方式</Button>}>
        <SettingsGuideGrid title="配对步骤">
      <SettingsGuideCard icon={<Smartphone />} title="选择连接方式" description="从手机网页或 App 发起" />
      <SettingsGuideCard icon={<ShieldCheck />} title="核对设备身份" description="核对账号和设备编号" />
      <SettingsGuideCard icon={<MessagesSquare />} title="关联助手" description="查看设备对应的助手会话" />
    </SettingsGuideGrid>
      </GuidedEmptyCanvas>}
    </TabsContent>
  </Tabs>}
    {voice && data && <VoiceConnectionDrawer kind={voice} connections={data} close={() => setVoice(undefined)} reload={reload} />}
    {channel && <SetupDrawer open onOpenChange={open => { if (!open) setSelected(undefined); }}
      title={<><ChannelMark mark={channel.mark} />{channel.name}</>}
      status={<ChannelStatus configured={channel.configured} />}
      description={channel.description} steps={channel.steps} referenceLabel="配置文件字段（高级）">
      {channel.configKey && <p>在{tab === 'mobile' ? '本机配置文件' : <code>harness.config.json</code>}中设置 <code>{channel.configKey}</code>。</p>}
      <p>{channel.fields}</p>
      {channel.envVars && channel.envVars.length > 0 && <div>本机环境变量
        <ul>{channel.envVars.map(name => <li key={name}><code>{name}</code></li>)}</ul>
      </div>}
      {channel.details && <p>{channel.details}</p>}
    </SetupDrawer>}
  </div>;
}
