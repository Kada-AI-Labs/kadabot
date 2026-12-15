import { useRef, useState } from 'react';
import { Files, FolderOpen, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AssetDetails } from '@/components/settings/AssetDetails';
import * as editor from '@/components/settings/templates-editor.js';
import '@/components/settings/templates-editor.css';
import { GuidedEmptyCanvas, PageLoad, SettingsDestination, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useSettings } from '@/components/settings/SettingsShell';
import { message, useRouteState } from '@/lib/api';
import type { AssetController, TemplatesState } from '@/lib/assets';

const labels: Record<string, string> = { pending: '待确认安装', approved: '待完成安装', installed: '已安装', declined: '已拒绝', cancelled: '已取消' };
export default function TemplateInstallPage() {
  const { data, error, reload } = useRouteState<TemplatesState>('templates');
  const [query, setQuery] = useState(''), [filter, setFilter] = useState(''), [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false), [status, setStatus] = useState({ text: '', error: false });
  const controller = useRef<AssetController | undefined>(undefined), { allowLeave } = useSettings();
  useProject(data?.workspace);
  const requests = data?.requests.map(row => ({ key: 'request:' + row.id, name: row.name, version: row.release, label: labels[row.status] ?? row.status, group: '安装请求' })) ?? [];
  const installed = data?.installed.filter(row => row.status === 'complete').map(row => { const source = data.catalog.find(source => source.slug === row.slug && source.digest === row.digest); return { key: 'version:' + row.requestId, name: source?.name || row.slug, version: source?.release, label: '已安装', group: '已安装模板' }; }) ?? [];
  const remote = data?.remoteSources.map(row => ({ key: 'remote:' + row.computerId, name: row.name, version: '', label: '远程来源', group: '其他电脑' })) ?? [];
  const catalog = data?.catalog.map(row => ({ key: 'catalog:' + row.slug, name: row.name, version: row.release, label: '本机模板', group: '本机目录' })) ?? [];
  const pending = data && sessionStorage.getItem('kada-template-import:' + data.workspace) ? [{ key: 'import', name: '原模板导入待确认', version: '', label: '待确认', group: '其他电脑' }] : [];
  const rows = [...requests, ...installed, ...catalog, ...remote, ...pending], visible = rows.filter(row => (!filter || row.label === filter) && [row.name, row.version, row.label].join('\n').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  function choose(key: string) { if (!busy && allowLeave(true)) void controller.current?.open(key).catch(error => setStatus({ text: message(error), error: true })); }
  return <div className={`settings-page asset-page ${!rows.length ? 'reading-page' : ''}`}><SettingsPageHeader title="模板与方法" />{!data ? <PageLoad error={error} /> : <>
    <p className={status.error ? 'error asset-status' : 'caption asset-status'} role="status">{status.text}</p>
    {!rows.length && <GuidedEmptyCanvas icon="templates" title="安装第一个模板"
      description="收到安装请求后可核对版本"
      action={<SettingsDestination panel="skills">查看技能目录</SettingsDestination>}>
      <SettingsGuideGrid title="模板使用">
        <SettingsGuideCard icon={<Files />} title="方法与工作流" description="组合技能、助手和分工" />
        <SettingsGuideCard icon={<FolderOpen />} title="按项目复用" description="确认项目、工具与预算" />
        <SettingsGuideCard icon={<ShieldCheck />} title="核验与版本管理" description="核对来源和依赖，预览版本变更" />
      </SettingsGuideGrid>
    </GuidedEmptyCanvas>}
    <div className="asset-split" hidden={!rows.length}><aside className="asset-list" aria-label="模板目录"><ListSearchInput query={query} setQuery={setQuery} label="搜索模板与安装请求及其他电脑" placeholder="搜索模板、请求或电脑…" /><SettingsFilterSelect label="筛选模板状态" value={filter} onChange={setFilter} disabled={busy} options={[{ value: '', label: '全部状态' }, ...[...new Set(rows.map(row => row.label))].map(label => ({ value: label, label }))]} /><nav>{['安装请求', '已安装模板', '本机目录', '其他电脑'].map(group => <section key={group} hidden={!visible.some(row => row.group === group)}><h2>{group}</h2>{visible.filter(row => row.group === group).map(row => <Button key={row.key} variant="ghost" className="asset-choice" aria-current={selected === row.key ? 'true' : undefined} disabled={busy} onClick={() => choose(row.key)}><span><strong>{row.name}</strong><small>{row.label}{row.version && ' · ' + row.version}</small></span></Button>)}</section>)}{!visible.length && <p className="caption section-note">没有匹配的模板</p>}</nav></aside>
      <AssetDetails kind="templates" module={editor} state={data} selected={selected} controller={controller} refresh={reload} onSelected={setSelected} onMode={() => {}} onBusy={setBusy} onPrimary={() => {}} report={(text, error = false) => setStatus({ text, error })} />
    </div>
  </>}</div>;
}
