import { useRef, useState } from 'react';
import { Cloud, MonitorCheck, PackageCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AssetDetails } from '@/components/settings/AssetDetails';
import { GuidedEmptyCanvas, PageLoad, SettingsDestination, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { useProject, useSettings } from '@/components/settings/SettingsShell';
import type { AssetController } from '@/lib/assets';
import { api, exchangeScopedLink, message, useRouteState } from '@/lib/api';
import * as editor from '@/components/settings/computers-editor';
import '@/components/settings/computers-editor.css';
import './computers.css';

type State = { workspace: string; cloud: boolean; jobs: { id: string; computer: string; state: string; message: string; identityRetired?: unknown }[] };
export default function ComputerWorkPage() {
  const { data, error, reload } = useRouteState<State>('computers'), [query, setQuery] = useState(''), [selected, setSelected] = useState(''), [editing, setEditing] = useState(false), [busy, setBusy] = useState(false), [primary, setPrimary] = useState(false), [status, setStatus] = useState({ text: '', error: false });
  const controller = useRef<AssetController | undefined>(undefined), navigate = useNavigate(), { allowLeave } = useSettings();
  useProject(data?.workspace);
  function choose(id: string) { if (!busy && allowLeave(true)) void controller.current?.open(id).catch(error => setStatus({ text: message(error), error: true })); }
  async function cloud() {
    if (busy || !allowLeave(true)) return; setBusy(true);
    try { const link = await api<{ url: string }>('computers', 'cloud-link', 'POST', {}); await exchangeScopedLink('cloudComputers', link.url); navigate('/cloud-computers'); } catch (error) { setStatus({ text: message(error), error: true }); } finally { setBusy(false); }
  }
  const visible = data?.jobs.filter(job => [job.computer, job.state, job.message].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) ?? [];
  const empty = !data?.jobs.length && !editing;
  const connections = <Button variant="outline" disabled={busy || !data} onClick={() => {
    if (allowLeave(true)) controller.current?.connections?.();
  }}>电脑连接</Button>;
  const cloudLink = data?.cloud && <Button variant="outline" disabled={busy} onClick={() => void cloud()}>云电脑</Button>;
  const create = <Button data-primary={!primary || undefined} variant={primary ? 'outline' : 'default'} disabled={busy || !data} onClick={() => {
    if (allowLeave(true)) controller.current?.action();
  }}>新建派工</Button>;
  return <div className={`settings-page computer-page ${empty ? 'reading-page' : ''}`}><SettingsPageHeader title="跨电脑派工"
    action={!empty && <div className="computer-actions">{connections}{cloudLink}{create}</div>} />
    {!data ? <PageLoad error={error} /> : <><p className={status.error ? 'error automation-status' : 'caption automation-status'} role="status">{status.text}</p>
      {empty && <GuidedEmptyCanvas icon="computers" title="派工到另一台电脑" description="选择电脑和助手，说明交付目标" action={create}>
        <SettingsGuideGrid title="跨电脑协作">
          <SettingsGuideCard icon={<MonitorCheck />} title="安全配对" description="核对主机和助手" action={connections} />
          <SettingsGuideCard icon={<Cloud />} title="按需使用云电脑" description="配置后创建或找回"
            action={cloudLink || <SettingsDestination panel="cloudComputers" variant="outline">云电脑</SettingsDestination>} />
          <SettingsGuideCard icon={<PackageCheck />} title="跟踪进度与交付" description="查看远端进度、消息和成果" />
        </SettingsGuideGrid>
      </GuidedEmptyCanvas>}
      <div className={data.jobs.length || editing ? 'asset-split' : ''}>
      {(data.jobs.length > 0 || editing) && <aside className="asset-list" aria-label="派工记录"><ListSearchInput query={query} setQuery={setQuery} label="搜索派工记录" placeholder="搜索电脑或任务…" /><nav>{[...visible].reverse().map(job => <Button key={job.id} className="asset-choice" variant="ghost" disabled={busy} aria-current={selected === job.id ? 'true' : undefined} onClick={() => choose(job.id)}><span><strong>{job.computer}</strong><small>{job.identityRetired ? '旧电脑身份已隔离' : job.state} · {job.message.slice(0, 60)}</small></span></Button>)}{!visible.length && <p className="caption section-note">{data.jobs.length ? '没有匹配的派工' : '暂无派工记录'}</p>}</nav></aside>}
      <div hidden={!data.jobs.length && !editing}><AssetDetails kind="computers" module={editor} state={data} selected={selected} controller={controller} refresh={reload} onSelected={setSelected} onMode={setEditing} onBusy={setBusy} onPrimary={setPrimary} report={(text, error = false) => setStatus({ text, error })} /></div>
    </div></>}
  </div>;
}
