import { useState, type FormEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { ProviderDefinitions, ProviderMark } from '@/components/settings/ProviderMark';
import { ExternalKeyLink, SegmentedControl, SettingRow, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { providerKeyLink } from '@/components/settings/provider-key-links';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { toast } from '@/components/ui/sonner';
import { Spinner } from '@/components/ui/spinner';
import { api, message } from '@/lib/api';

export const voiceServices = {
  realtimeVoice: { title: '实时语音通话', path: 'voice-call', mark: 'voice' },
  voiceNotes: { title: '语音转写', path: 'voice-notes', mark: 'transcript' },
};
const callProviders = {
  openai: { title: 'OpenAI Realtime', description: '低延迟实时对话', model: 'gpt-realtime', voice: 'alloy' },
  gemini: { title: 'Gemini Live', description: '多模态原生语音', model: 'gemini-2.5-flash-native-audio-preview-12-2025', voice: 'Aoede' },
};
const noteProviders = {
  qwen: { title: '通义千问', description: 'Qwen3 ASR 高精度转写', model: 'qwen3-asr-flash', keyHint: '阿里云百炼密钥' },
  siliconflow: { title: 'SiliconFlow', description: 'SenseVoice 语音转写', model: 'FunAudioLLM/SenseVoiceSmall', keyHint: 'SiliconFlow 密钥' },
};
type CallProvider = keyof typeof callProviders;
export type NoteProvider = keyof typeof noteProviders;
export type NoteRegion = 'cn' | 'intl';
type Connection = {
  configured: boolean; source: 'config' | 'local' | null; credentialSource: 'env' | 'local' | 'none'; hasLocalCredential: boolean;
};
export type VoiceConnections = {
  realtimeVoice: Connection & { provider: CallProvider | null; model: string | null; voice: string | null; maxDurationMinutes: number | null };
  voiceNotes: Connection & { provider?: NoteProvider | null; model?: string | null; region?: NoteRegion | null };
};
export type VoiceKind = keyof VoiceConnections;

export function VoiceConnectionDrawer({ kind, connections, reload, close }: {
  kind: VoiceKind; connections: VoiceConnections; reload: () => Promise<unknown>; close: () => void;
}) {
  const { title, path } = voiceServices[kind], current = connections[kind];
  const call = kind === 'realtimeVoice' ? connections.realtimeVoice : undefined;
  const notes = kind === 'voiceNotes' ? connections.voiceNotes : undefined;
  const locked = call?.source === 'config', env = current.credentialSource === 'env';
  const [provider, setProvider] = useState<CallProvider>(call?.provider ?? 'openai');
  const [noteProvider, setNoteProvider] = useState<NoteProvider>(notes?.provider ?? 'qwen');
  const [noteRegion, setNoteRegion] = useState<NoteRegion>(notes?.region ?? 'cn');
  const [hasKey, setHasKey] = useState(false), [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false), [problem, setProblem] = useState('');
  const savedCall = provider === call?.provider ? call : undefined;
  const savedNotes = noteProvider === notes?.provider ? notes : undefined;
  const service = call ? callProviders[provider].title : noteProviders[noteProvider].title;
  const keyPlaceholder = current.hasLocalCredential
    ? '粘贴新密钥'
    : '粘贴 ' + (call ? callProviders[provider].title + ' 密钥' : noteProviders[noteProvider].keyHint);
  const keyLink = providerKeyLink(call ? provider : noteProvider, call ? undefined : { region: noteRegion });
  const submitLabel = current.hasLocalCredential ? '更新配置' : '保存并连接';

  async function change(action: 'connect' | 'disconnect', body: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setProblem('');
    try {
      const state = await api<Connection>('channels', path + '/' + action, 'POST', body);
      if (action === 'disconnect') toast.success(state.configured ? '已移除本机备用密钥' : '已断开' + title);
      else toast.success(state.credentialSource === 'env' ? '已保存本机备用密钥' : '已连接 ' + service);
    } catch (error) {
      setProblem(message(error));
      setBusy(false);
      return;
    }
    close();
    try { await reload(); }
    catch { toast.error('连接已更新，暂时无法刷新状态。请重新打开本页。'); }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const apiKey = form.get('apiKey');
    if (typeof apiKey !== 'string' || !/^[\x21-\x7e]{1,8192}$/.test(apiKey)) {
      setProblem('密钥不能包含空格、换行或中文字符，最多 8192 个字符。');
      return;
    }
    if (!call) {
      const model = String(form.get('noteModel') ?? noteProviders[noteProvider].model).trim();
      if (!/^[A-Za-z0-9._/-]{1,100}$/.test(model) || model.includes('..')) {
        setProblem('请检查高级选项中的模型名称，可使用字母、数字、斜杠、点、下划线和短横线。');
        return;
      }
      return void change('connect', {
        provider: noteProvider,
        apiKey,
        model,
        ...(noteProvider === 'qwen' ? { region: noteRegion } : {}),
      });
    }
    if (locked) return void change('connect', { apiKey });
    const model = String(form.get('model')).trim(), voice = String(form.get('voice')).trim();
    const maxDurationMinutes = Number(form.get('maxDurationMinutes'));
    if (![model, voice].every(value => /^[A-Za-z0-9._-]{1,100}$/.test(value))) {
      setProblem('请检查高级选项中的模型和音色，可使用字母、数字、点、下划线和短横线。');
      return;
    }
    if (!Number.isInteger(maxDurationMinutes) || maxDurationMinutes < 1 || maxDurationMinutes > 30) {
      setProblem('最长通话时长应为 1 到 30 分钟的整数。');
      return;
    }
    void change('connect', { provider, apiKey, model, voice, maxDurationMinutes });
  }

  return <>
    <SettingsSlideDrawer open onOpenChange={open => { if (!open && !busy && !confirming) close(); }} title={title} footer={<>
      {current.hasLocalCredential && <Button type="button" variant="destructive" disabled={busy}
        onClick={() => { setProblem(''); setConfirming(true); }}>断开连接</Button>}
      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" type="button" disabled={busy} onClick={close}>取消</Button>
        <Button type="submit" form="voice-connection" data-primary="true" disabled={busy || !hasKey}>
          {busy && !confirming && <Spinner />}{submitLabel}
        </Button>
      </div>
    </>}>
      <form id="voice-connection" className="binding-fields" autoComplete="off" noValidate onSubmit={save}>
        <ProviderDefinitions />
        {call ? <>
          <div className="setup-provider" role="group" aria-label="选择语音服务">
            {(['openai', 'gemini'] as const).map(key =>
              <button key={key} type="button" aria-pressed={key === provider} disabled={busy || locked}
                onClick={() => { if (key !== provider) { setProvider(key); setHasKey(false); setProblem(''); } }}>
                <ProviderMark provider={key} /><strong>{callProviders[key].title}</strong><small>{callProviders[key].description}</small>
                {provider === key && <Check className="provider-check" aria-hidden="true" />}
              </button>)}
          </div>
          {locked && <p className="binding-help">服务和通话选项由本机配置指定，可在这里补充密钥。</p>}
        </> : <div className="setup-provider" role="group" aria-label="选择语音转写服务">
          {(['qwen', 'siliconflow'] as const).map(key =>
            <button key={key} type="button" aria-pressed={key === noteProvider} disabled={busy}
              onClick={() => { if (key !== noteProvider) { setNoteProvider(key); setHasKey(false); setProblem(''); } }}>
              <ProviderMark provider={key} /><strong>{noteProviders[key].title}</strong><small>{noteProviders[key].description}</small>
              {noteProvider === key && <Check className="provider-check" aria-hidden="true" />}
            </button>)}
        </div>}
        <SettingRow label="API 密钥" htmlFor="voice-key" labelAction={keyLink && <ExternalKeyLink href={keyLink.url} label={keyLink.label} />}>
          <InputRevealLabelsProvider show="显示密钥" hide="隐藏密钥">
            <Input key={call ? provider : noteProvider} type="password" id="voice-key" name="apiKey" autoComplete="off" autoCapitalize="none"
              required disabled={busy} spellCheck={false}
              placeholder={keyPlaceholder}
              onChange={event => { setHasKey(!!event.target.value.trim()); setProblem(''); }} />
          </InputRevealLabelsProvider>
        </SettingRow>
        {env && <p className="binding-help">当前优先使用环境变量。本机密钥仅作备用。</p>}
        {call ? <details className="binding-guide">
          <summary>高级选项<ChevronDown aria-hidden="true" /></summary>
          <div className="binding-fields px-3 pt-1 pb-3.5" key={provider}>
            <SettingRow label="模型" htmlFor="voice-model">
              <Input id="voice-model" name="model" readOnly={locked} spellCheck={false} autoCapitalize="none"
                defaultValue={savedCall?.model ?? callProviders[provider].model} disabled={busy} />
            </SettingRow>
            <SettingRow label="音色" htmlFor="voice-tone">
              <Input id="voice-tone" name="voice" readOnly={locked} spellCheck={false} autoCapitalize="none"
                defaultValue={savedCall?.voice ?? callProviders[provider].voice} disabled={busy} />
            </SettingRow>
            <SettingRow label={locked ? '最长通话时长（分钟）' : '最长通话时长（分钟，1–30）'} htmlFor="voice-duration">
              <Input id="voice-duration" name="maxDurationMinutes" type="number" min={1} max={locked ? 120 : 30}
                readOnly={locked} defaultValue={savedCall?.maxDurationMinutes ?? 15} disabled={busy} />
            </SettingRow>
          </div>
        </details> : <details className="binding-guide">
          <summary>高级选项<ChevronDown aria-hidden="true" /></summary>
          <div className="binding-fields px-3 pt-1 pb-3.5" key={noteProvider}>
            {noteProvider === 'qwen' && <SettingRow label="服务区域">
              <SegmentedControl label="阿里云百炼服务区域" value={noteRegion} disabled={busy}
                options={[{ value: 'cn' as const, label: '中国内地（北京）' }, { value: 'intl' as const, label: '国际（新加坡）' }]}
                onChange={setNoteRegion} />
            </SettingRow>}
            <SettingRow label="模型" htmlFor="voice-note-model">
              <Input id="voice-note-model" name="noteModel" spellCheck={false} autoCapitalize="none"
                defaultValue={savedNotes?.model ?? noteProviders[noteProvider].model} disabled={busy} />
            </SettingRow>
          </div>
        </details>}
        {!confirming && problem && <p role="alert" className="voice-problem">{problem}</p>}
      </form>
    </SettingsSlideDrawer>
    <AlertDialog open={confirming} onOpenChange={open => { if (!busy) { setConfirming(open); setProblem(''); } }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>断开「{title}」？</AlertDialogTitle>
          <AlertDialogDescription>{env ? '只移除本机备用密钥，当前环境变量仍然生效。'
            : locked ? '只移除本机密钥，保留原有服务设置。' : '将从本机移除这项连接和密钥。再次连接时需要重新输入密钥。'}</AlertDialogDescription>
        </AlertDialogHeader>
        {problem && <p role="alert" className="voice-problem">{problem}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy} variant="outline">取消</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={busy} onClick={event => {
            event.preventDefault(); void change('disconnect', {});
          }}>{busy && <Spinner />}确认断开</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}
