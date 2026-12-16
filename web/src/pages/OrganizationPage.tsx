import { useRef, useState } from 'react';
import { FolderLock, ShieldCheck, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AssetDetails } from '@/components/settings/AssetDetails';
import * as editor from '@/components/settings/organizations-editor.js';
import '@/components/settings/organizations-editor.css';
import { GuidedEmptyCanvas, PageLoad, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { useProject, useSettings } from '@/components/settings/SettingsShell';
import { message, useRouteState } from '@/lib/api';
import type { AssetController, OrganizationsState } from '@/lib/assets';

export default function OrganizationPage() {
  const { data, error, reload } = useRouteState<OrganizationsState>('organizations');
  const [query, setQuery] = useState(''), [selected, setSelected] = useState(''), [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false), [primary, setPrimary] = useState(false), [status, setStatus] = useState({ text: '', error: false });
  const controller = useRef<AssetController | undefined>(undefined), { allowLeave } = useSettings();
  useProject(data?.workspace);
  const rows = data?.organizations.filter(row => row.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) ?? [], empty = !data?.organizations.length && !editing;
  const create = <Button variant={primary ? 'outline' : 'default'} data-primary={!primary || undefined} disabled={!data || busy || editing} onClick={() => { if (allowLeave(true)) controller.current?.action(); }}>创建组织</Button>;
  return <div className={`settings-page asset-page ${empty ? 'reading-page' : ''}`}><SettingsPageHeader title="组织与权限" action={!empty && create} />{!data ? <PageLoad error={error} /> : <>
    <p className={status.error ? 'error asset-status' : 'caption asset-status'} role="status">{status.text}</p>
    {empty && <GuidedEmptyCanvas icon="organizations" title="创建第一个组织" description="邀请成员，按职责分配项目与助手权限" action={create}>
      <SettingsGuideGrid title="分配访问权限">
        <SettingsGuideCard icon={<Users />} title="成员角色" description="负责人管理成员" />
        <SettingsGuideCard icon={<FolderLock />} title="项目与助手范围" description="按需共享项目与助手" />
        <SettingsGuideCard icon={<ShieldCheck />} title="敏感操作审批" description="核对审批权限，离组时收回授权" />
      </SettingsGuideGrid>
    </GuidedEmptyCanvas>}
    <div className="asset-split" hidden={empty}>{data.organizations.length > 0 && <aside className="asset-list" aria-label="组织目录"><ListSearchInput query={query} setQuery={setQuery} label="搜索组织" placeholder="搜索组织…" /><nav>{rows.map(row => <Button variant="ghost" className="asset-choice" key={row.id} aria-current={selected === row.id ? 'true' : undefined} disabled={busy} onClick={() => { if (allowLeave(true)) void controller.current?.open(row.id).catch(error => setStatus({ text: message(error), error: true })); }}><span><strong>{row.name}</strong><small>{row.memberCount} 人 · {row.archived ? '已归档' : '启用中'}</small></span></Button>)}{!rows.length && <p className="caption section-note">没有匹配的组织</p>}</nav></aside>}<AssetDetails kind="organizations" module={editor} state={data} selected={selected} controller={controller} refresh={reload} onSelected={setSelected} onMode={setEditing} onBusy={setBusy} onPrimary={setPrimary} report={(text, error = false) => setStatus({ text, error })} /></div>
  </>}</div>;
}
