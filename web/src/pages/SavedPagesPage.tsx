import { useRef, useState } from 'react';
import { AppWindow, FileChartColumn, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { AssetDetails } from '@/components/settings/AssetDetails';
import * as editor from '@/components/settings/pages-editor.js';
import '@/components/settings/pages-editor.css';
import { GuidedEmptyCanvas, PageLoad, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useSettings } from '@/components/settings/SettingsShell';
import { message, useRouteState } from '@/lib/api';
import type { AssetController, PagesState } from '@/lib/assets';

export default function SavedPagesPage() {
  const { data, error, reload } = useRouteState<PagesState>('pages');
  const [query, setQuery] = useState(''), [filter, setFilter] = useState('all'), [selected, setSelected] = useState('');
  const [editing, setEditing] = useState(false), [busy, setBusy] = useState(false), [primary, setPrimary] = useState(false), [status, setStatus] = useState({ text: '', error: false });
  const controller = useRef<AssetController | undefined>(undefined), { allowLeave } = useSettings();
  useProject(data?.workspace);
  const rows = data?.pages.filter(page => (filter === 'all' || (filter === 'archived' ? page.archived : !page.archived)) && [page.title, 'v' + page.currentVersion, page.visibility].join('\n').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) ?? [];
  const empty = !data?.pages.length && !editing;
  const savePage = <Button variant={primary ? 'outline' : 'default'} data-primary={!primary || undefined} disabled={!data || busy || editing} onClick={() => controller.current?.action()}>保存页面</Button>;
  return <div className={`settings-page asset-page ${empty ? 'reading-page' : ''}`}><SettingsPageHeader title="保存的页面" action={!empty && savePage} />{!data ? <PageLoad error={error} /> : <>
    <p className={status.error ? 'error asset-status' : 'caption asset-status'} role="status">{status.text}</p>
    {empty && <GuidedEmptyCanvas icon="pages" title="保存对话中的网页" description="在当前项目中预览、管理版本和分享页面" action={savePage}>
      <SettingsGuideGrid title="页面用途">
        <SettingsGuideCard icon={<FileChartColumn />} title="归档交互报告" description="保留报告和看板版本" />
        <SettingsGuideCard icon={<AppWindow />} title="独立预览小应用" description="试用筛选、计算和图表" />
        <SettingsGuideCard icon={<Share2 />} title="复用与分享" description="设为私有、指定成员或链接分享" />
      </SettingsGuideGrid>
    </GuidedEmptyCanvas>}
    <div className="asset-split" data-empty={empty} hidden={empty}>{data.pages.length > 0 && <aside className="asset-list" aria-label="保存的页面"><ListSearchInput query={query} setQuery={setQuery} label="搜索保存的页面" placeholder="搜索页面…" /><SettingsFilterSelect label="按访问状态筛选" value={filter} onChange={setFilter} disabled={busy || editing} options={[{ value: 'all', label: '全部页面' }, { value: 'active', label: '可访问' }, { value: 'archived', label: '已归档' }]} /><nav>{rows.map(page => <Button variant="ghost" className="asset-choice" key={page.id} aria-current={selected === page.id ? 'true' : undefined} disabled={busy} onClick={() => { if (page.id !== selected && allowLeave(true)) void controller.current?.open(page.id).catch(error => setStatus({ text: message(error), error: true })); }}><span><strong>{page.title}</strong><small>{page.archived ? '已归档' : page.visibility === 'private' ? '仅自己' : page.visibility === 'people' ? '组织授权成员' : '持有者链接'} · v{page.currentVersion}</small></span></Button>)}{!rows.length && <p className="caption section-note">没有匹配的页面</p>}</nav></aside>}<AssetDetails kind="pages" module={editor} state={data} selected={selected} controller={controller} refresh={reload} onSelected={setSelected} onMode={setEditing} onBusy={setBusy} onPrimary={setPrimary} report={(text, error = false) => setStatus({ text, error })} /></div>
  </>}</div>;
}
