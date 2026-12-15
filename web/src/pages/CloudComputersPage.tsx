import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Box, Check, ChevronDown, LockKeyhole, Plus, ReceiptText, ShieldCheck } from 'lucide-react';
import { AssetDetails } from '@/components/settings/AssetDetails';
import { cloudEditor, cloudRoute, connectionDefaults, services, type CloudConnection, type CloudState, type Service } from '@/components/settings/cloud-services';
import { PageLoad, SettingRow, SettingsBentoRow, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader, SettingsSection, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { useProject } from '@/components/settings/SettingsShell';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input, InputRevealLabelsProvider } from '@/components/ui/input';
import { KadaIcon } from '@/components/ui/kada-icon';
import { toast } from '@/components/ui/sonner';
import { Spinner } from '@/components/ui/spinner';
import type { AssetController } from '@/lib/assets';
import { api, message, useRouteState } from '@/lib/api';
import './computers.css';

function ServiceSelector({ value, onChange, disabled }: { value: Service; onChange: (provider: Service) => void; disabled?: boolean }) {
  return <div className="setup-provider" role="group" aria-label="选择云电脑">
    {(['e2b', 'boat'] as const).map(key => {
      const { icon: Icon, title, use } = services[key];
      return <button type="button" key={key} aria-pressed={value === key} disabled={disabled} onClick={() => onChange(key)}>
        <Icon aria-hidden="true" /><strong>{title}</strong><small>{use}</small>
        {value === key && <Check className="provider-check" aria-hidden="true" />}
      </button>;
    })}
  </div>;
}

type Draft = ReturnType<typeof connectionDefaults> & { existing?: CloudConnection };

export default function CloudComputersPage() {
  const { data, error, reload } = useRouteState<CloudState>(cloudRoute);
  const [status, setStatus] = useState({ text: '', error: false });
  const [selected, setSelected] = useState<Service>('e2b');
  const [draft, setDraft] = useState<Draft>(), [removing, setRemoving] = useState<CloudConnection>();
  const [busy, setBusy] = useState(false), [editorBusy, setEditorBusy] = useState(false);
  const [problem, setProblem] = useState(''), [hasKey, setHasKey] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  const controller = useRef<AssetController | undefined>(undefined);
  useProject(data?.workspace);
  const providers = data?.providers ?? [];
  const ready = providers.some(item => item.credentialAvailable);
  const locked = busy || editorBusy;
  // A removed provider must not hide pending operations or their recovery controls.
  const hasHistory = data && (data.resources.length || data.operations.length || data.work.length || data.recoveries.length ||
    sessionStorage.getItem('kada-cloud-action:' + data.workspace) || sessionStorage.getItem('kada-cloud-recovery:' + data.workspace));

  function openConnection(provider: Service, existing?: CloudConnection) {
    const defaults = connectionDefaults(provider, providers);
    setProblem(''); setHasKey(false);
    setDraft(existing ? { ...defaults, id: existing.id, name: existing.name, api: existing.api,
      domain: existing.domain ?? defaults.domain, template: existing.template ?? defaults.template, existing } : defaults);
  }

  async function refreshConnections() {
    setStatus({ text: '', error: false });
    try {
      await reload();
      // The embedded controls build provider choices on mount. Drop previews tied to an old key.
      setEditorVersion(version => version + 1);
    } catch (error) { toast.error('连接已更新，请刷新页面。' + message(error)); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || locked) return;
    const { id, name, provider, api: address, domain, template, existing } = draft;
    const apiKey = new FormData(event.currentTarget).get('apiKey');
    if (typeof apiKey !== 'string' || !/^[\x21-\x7e]{1,8192}$/.test(apiKey)) {
      setProblem('密钥不能包含空格、换行或中文字符，最多 8192 个字符。'); return;
    }
    setBusy(true); setProblem('');
    try {
      const input = existing ? { id, provider, apiKey } : { id, name: name.trim(), provider, apiKey, api: address.trim(),
        ...(provider === 'e2b' ? { domain: domain.trim(), template: template.trim() } : {}) };
      await api(cloudRoute, 'providers/connect', 'POST', input);
      setDraft(undefined); setHasKey(false);
      toast.success(existing?.credentialSource === 'env' ? '已保存本机备用密钥' : '已连接 ' + services[provider].title);
      await refreshConnections();
    } catch (error) { setProblem(message(error)); }
    finally { setBusy(false); }
  }

  async function disconnect() {
    if (!removing || locked) return;
    setBusy(true); setProblem('');
    try {
      await api(cloudRoute, 'providers/' + removing.id + '/disconnect', 'POST', {});
      toast.success(removing.source === 'config' ? '已移除本机密钥' : '已断开 ' + removing.name);
      setRemoving(undefined);
      await refreshConnections();
    } catch (error) { setProblem(message(error)); }
    finally { setBusy(false); }
  }

  const hero = <section className="bento-card hero-instrument connection-hero setup-instructions">
    <span className="settings-icon-well" aria-hidden="true"><KadaIcon name={cloudRoute} size={24} /></span>
    <h2 className="bento-title">连接云电脑</h2>
    <p className="caption">为助手提供独立云端沙箱或远程桌面，任务结束后可随时停机。</p>
    <ServiceSelector value={selected} onChange={setSelected} />
    <Button type="button" aria-haspopup="dialog" aria-expanded={!!draft} disabled={locked} onClick={() => openConnection(selected)}>
      配置连接<ArrowRight aria-hidden="true" />
    </Button>
  </section>;

  return <div className="settings-page reading-page cloud-page" data-configured={ready}>
    <SettingsPageHeader title="云电脑" action={providers.length > 0 &&
      <Button variant="outline" disabled={locked} aria-haspopup="dialog" onClick={() => openConnection(providers.some(p => p.provider === 'e2b') ? 'boat' : 'e2b')}>
        <Plus aria-hidden="true" />连接云电脑
      </Button>} />
    {!data ? <PageLoad error={error} /> : <>
      {providers.length > 0 ? <SettingsSection title="已连接服务" className="cloud-services">
        {providers.map(item => {
          const { icon: Icon, title } = services[item.provider];
          const removable = item.source === 'local' || item.hasLocalCredential || item.credentialSource === 'local';
          return <article className="cloud-service" key={item.id}>
            <span className="settings-icon-well" aria-hidden="true"><Icon /></span>
            <div className="cloud-identity"><h3>{item.name}</h3><p>{title}</p></div>
            <div className="cloud-badges">
              <span className={item.credentialAvailable ? 'success' : 'warning'}>{item.credentialAvailable ? '已连接' : '待补充密钥'}</span>
              {item.credentialSource !== 'none' && <span>{item.credentialSource === 'env' ? '环境变量' : '本机加密'}</span>}
            </div>
            <div className="computer-actions">
              <Button variant="outline" disabled={locked} onClick={() => openConnection(item.provider, item)}>更新密钥</Button>
              {removable && <Button variant="destructive" disabled={locked} onClick={() => { setProblem(''); setRemoving(item); }}>断开连接</Button>}
            </div>
          </article>;
        })}
      </SettingsSection> : hasHistory ? hero : <SettingsBentoRow label="创建云电脑前">
        {hero}
        <SettingsGuideGrid title="配置与费用">
          <SettingsGuideCard icon={<Box />} title="运行环境" description="独立沙箱或远程桌面" />
          <SettingsGuideCard icon={<ShieldCheck />} title="安全隔离" description="凭据仅存本机，不写入对话" />
          <SettingsGuideCard icon={<ReceiptText />} title="费用可控" description="按时长计费，用完即停" />
        </SettingsGuideGrid>
      </SettingsBentoRow>}
      {(ready || Boolean(hasHistory)) && <>
        {status.text && <p role="status" className={status.error ? 'error automation-status' : 'caption automation-status'}>{status.text}</p>}
        <AssetDetails key={editorVersion} kind={cloudRoute} module={cloudEditor} state={data} selected="" controller={controller} refresh={reload}
          onSelected={() => {}} onMode={() => {}} onBusy={setEditorBusy} onPrimary={() => {}}
          report={(text, error = false) => setStatus({ text, error })} />
      </>}
    </>}
    <SettingsSlideDrawer open={!!draft} onOpenChange={open => { if (!open && !busy) setDraft(undefined); }}
      title={draft?.existing ? '更新密钥' : '连接云电脑'} footer={<>
        <Button type="button" variant="outline" disabled={busy} onClick={() => setDraft(undefined)}>取消</Button>
        <Button type="submit" form="cloud-connection" data-primary="true" disabled={locked || !draft?.name.trim() || !hasKey}>
          {busy && <Spinner />}保存并连接
        </Button>
      </>}>
      {draft && <form key={draft.provider} id="cloud-connection" className="binding-fields cloud-connection" autoComplete="off" noValidate onSubmit={save}>
        <ServiceSelector value={draft.provider} disabled={busy || !!draft.existing} onChange={key => { if (key !== draft.provider) openConnection(key); }} />
        <SettingRow label="连接名称" htmlFor="cloud-name">
          <Input id="cloud-name" value={draft.name} required maxLength={80} readOnly={!!draft.existing} disabled={busy}
            onChange={event => setDraft({ ...draft, name: event.target.value })} />
        </SettingRow>
        <SettingRow label="API 密钥" htmlFor="cloud-key">
          <InputRevealLabelsProvider show="显示密钥" hide="隐藏密钥">
            <Input id="cloud-key" type="password" name="apiKey" required autoComplete="off" spellCheck={false} autoCapitalize="none"
              placeholder={services[draft.provider].placeholder} aria-describedby="cloud-key-hint" disabled={busy}
              onChange={event => { setHasKey(!!event.target.value.trim()); setProblem(''); }} />
          </InputRevealLabelsProvider>
        </SettingRow>
        <p className="binding-help cloud-security" id="cloud-key-hint"><LockKeyhole aria-hidden="true" />密钥使用本机系统加密保存，不写入对话或配置文件。</p>
        {draft.existing?.credentialSource === 'env' && <p className="binding-help">当前优先使用环境变量。移除环境变量后，本机备用密钥才会生效。</p>}
        <details className="binding-guide">
          <summary>高级选项<ChevronDown aria-hidden="true" /></summary>
          <div className="binding-fields cloud-advanced">
            {(['api', 'domain', 'template'] as const).map(field => (field === 'api' || draft.provider === 'e2b') &&
              <SettingRow key={field} label={{ api: 'API 地址', domain: '域名', template: '模板' }[field]} htmlFor={'cloud-' + field}>
                <Input id={'cloud-' + field} value={draft[field]} spellCheck={false} autoCapitalize="none" readOnly={!!draft.existing}
                  disabled={busy} onChange={event => setDraft({ ...draft, [field]: event.target.value })} />
              </SettingRow>)}
          </div>
        </details>
        {problem && <p role="alert" className="cloud-problem">{problem}</p>}
      </form>}
    </SettingsSlideDrawer>
    <AlertDialog open={!!removing} onOpenChange={open => { if (!open && !busy) setRemoving(undefined); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>断开「{removing?.name}」？</AlertDialogTitle>
          <AlertDialogDescription>{removing?.source === 'config'
            ? '只移除本机加密密钥，保留原服务和环境变量。' : '将从本机移除这项连接和密钥。此操作不会停止云端服务或计费。'}</AlertDialogDescription>
        </AlertDialogHeader>
        {problem && <p role="alert" className="cloud-problem">{problem}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel variant="outline" disabled={busy}>取消</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={locked} onClick={event => { event.preventDefault(); void disconnect(); }}>
            {busy && <Spinner />}确认断开
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>;
}
