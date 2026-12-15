// Adapted from src/skills-catalog-page.ts; original Apache-2.0 provenance: BATCH3-SOURCES.json.
import { useRef, useState } from 'react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ChevronDown, FolderOpen, ToggleRight, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from '@/components/ui/sonner';
import { GuidedEmptyCanvas, PageLoad, SettingsDestination, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, message, useRouteState } from '@/lib/api';

type SkillCatalogEntry = { name: string; description: string; source: 'project' | 'user' | 'bundled' | 'managed'; currentVersion?: string; versions: string[]; enabled: boolean; issue?: string; shadowed?: SkillCatalogEntry['source'][] };
type State = { workspace: string; workspaceName: string; catalog: SkillCatalogEntry[] };
const sources = { project: '项目技能', user: '个人技能', bundled: '随附技能', managed: '已保存技能' };
export default function SkillsCatalogPage() {
  const { data, setData, error } = useRouteState<State>('skills');
  const [query, setQuery] = useState(''), [filter, setFilter] = useState('all'), [source, setSource] = useState('');
  const [expanded, setExpanded] = useState(''), [busy, setBusy] = useState(''), [status, setStatus] = useState('');
  const search = useRef<HTMLInputElement>(null);
  useProject(data?.workspace); useUnsavedChanges(false, Boolean(busy));
  const visible = data?.catalog.filter(skill => (filter === 'all' || (filter === 'enabled' ? skill.enabled : !skill.enabled)) && (!source || source === skill.source))
    .filter(skill => [skill.name, skill.description, sources[skill.source]].join('\n').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) ?? [];
  async function toggle(skill: SkillCatalogEntry) {
    if (busy) return;
    setBusy(skill.name);
    try {
      const result = await api<Pick<State, 'catalog'>>('skills', 'toggle', 'POST', { name: skill.name, enabled: !skill.enabled });
      setData(current => current && { ...current, catalog: result.catalog });
      const text = `${skill.enabled ? '已停用' : '已启用'} ${skill.name}。`; setStatus(text); toast.success(text);
    } catch (error) { setStatus(message(error)); toast.error(message(error)); }
    finally { setBusy(''); }
  }
  return <div className="settings-page reading-page skills-page"><SettingsPageHeader title="技能目录" />
    {!data ? <PageLoad error={error} /> : !data.catalog.length ? (
      <GuidedEmptyCanvas icon="skills" title="暂无技能" description="加载后可查看来源和版本"
        action={<SettingsDestination panel="teaching">示范教助手</SettingsDestination>}>
        <SettingsGuideGrid title="技能来源与范围">
          <SettingsGuideCard icon={<FolderOpen />} title="项目技能" description="可将审阅过的示范保存为技能" />
          <SettingsGuideCard icon={<UserRound />} title="个人与随附技能" description="同名技能可在详情中核对版本" />
          <SettingsGuideCard icon={<ToggleRight />} title="选择启用范围" description="按项目启用或停用技能" />
        </SettingsGuideGrid>
      </GuidedEmptyCanvas>
    ) : <Tabs className="settings-section-card" value={filter} onValueChange={value => setFilter(String(value))}><TabsList variant="line" className="assistant-tabs" aria-label="筛选状态">{[['all', '全部', data.catalog.length], ['enabled', '已启用', data.catalog.filter(skill => skill.enabled).length], ['disabled', '未启用', data.catalog.filter(skill => !skill.enabled).length]].map(([key, label, count]) => <TabsTrigger key={key} value={key}>{label}<span className="count-badge">{count}</span></TabsTrigger>)}</TabsList>
      <div className="list-toolbar"><ListSearchInput inputRef={search} query={query} setQuery={setQuery} disabled={Boolean(busy)} label="搜索技能名称或说明" placeholder="搜索技能…" /><SettingsFilterSelect label="筛选技能来源" value={source} onChange={setSource} disabled={Boolean(busy)} options={[{ value: '', label: '全部来源' }, ...Object.entries(sources).map(([value, label]) => ({ value, label }))]} /></div>
      {['all', 'enabled', 'disabled'].map(key => <TabsContent value={key} key={key}>{visible.map(skill => <article className="skill-entry" data-skill-name={skill.name} key={skill.name}><div className="skill-row"><span className="settings-icon-well"><KadaIcon name="skills" size={20} /></span><Button variant="ghost" className="skill-open" aria-expanded={expanded === skill.name} aria-controls={`skill-${skill.name}`} onClick={() => setExpanded(expanded === skill.name ? '' : skill.name)}><span><strong>{skill.name}</strong><small>{skill.issue ? '无法加载' : skill.description}</small></span><span className="binding-state" data-state={skill.issue ? 'error' : skill.enabled ? 'ready' : 'idle'}>{skill.issue ? '异常' : skill.enabled ? '已启用' : '已停用'}</span><ChevronDown /></Button><Switch aria-label={`启用技能 ${skill.name}`} checked={skill.enabled} disabled={Boolean(busy) || Boolean(skill.issue)} onCheckedChange={() => void toggle(skill)} /></div>
        {expanded === skill.name && <div id={`skill-${skill.name}`} className="asset-disclosure"><p>{skill.description}</p><p className="caption">来源：{sources[skill.source]} · {skill.issue ? '异常停用' : skill.enabled ? '已在当前项目启用' : '已停用'}</p><details><summary>版本与来源详情</summary><p className="caption">当前版本 <code>{skill.currentVersion || '—'}</code></p>{skill.versions.map(version => <p key={version}><code>{version}</code></p>)}{skill.shadowed?.length && <p className="caption">同名来源：{skill.shadowed.map(value => sources[value]).join('、')}</p>}</details>{skill.issue && <p className="error">{skill.issue}</p>}</div>}
      </article>)}{!visible.length && <GuidedEmptyCanvas icon="skills" title="没有匹配的技能"
        description="换个关键词或清除筛选"
        action={<Button variant="outline" disabled={Boolean(busy)} onClick={() => {
          setQuery(''); setFilter('all'); setSource(''); search.current?.focus();
        }}>清除筛选</Button>} />}</TabsContent>)}
      <p className="caption section-note" role="status">{status || (query || source || filter !== 'all' ? `显示 ${visible.length} / ${data.catalog.length} 项技能` : '')}</p>
    </Tabs>}
  </div>;
}
