// Uses Kada's project-scoped SkillStore and Pi loader. No separate browser registry.
import { useRef, useState, type FormEvent } from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { toast } from '@/components/ui/sonner';
import { PageLoad, SettingsEmptyState, SettingsPageHeader, SettingsSlideDrawer } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, message, useRouteState } from '@/lib/api';
import './skills.css';

const sources = { project: '当前项目', user: '个人', bundled: '内置', managed: '已导入' };
type Skill = {
  name: string; description: string; source: keyof typeof sources; enabled: boolean;
  currentVersion?: string; issue?: string; shadowed?: (keyof typeof sources)[];
};
type Catalog = { workspace: string; workspaceName: string; catalog: Skill[] };
type Preview = { name: string; version: string; files: number; bytes: number };
const filters = [{ value: 'all', label: '全部来源' },
  ...Object.entries(sources).map(([value, label]) => ({ value, label }))];
function issueLabel(issue: string) {
  if (issue.includes('originating Agent')) return '已在来源应用中停用';
  if (issue.includes('model invocation')) return '此技能不允许模型自动调用';
  return '文件已变化、不可读或超出大小限制';
}

export default function SkillsCatalogPage() {
  const { data, setData, error } = useRouteState<Catalog>('skills');
  const [query, setQuery] = useState(''), [source, setSource] = useState('all');
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState('');
  const [adding, setAdding] = useState(false), [path, setPath] = useState('');
  const [preview, setPreview] = useState<Preview>();
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  useProject(data?.workspace);
  useUnsavedChanges(adding && Boolean(path.trim()), busy);
  const term = query.trim().toLowerCase();
  const enabledCount = data?.catalog.filter(item => item.enabled).length ?? 0;
  const rows = data?.catalog.filter(skill => (source === 'all' || source === skill.source)
    && [skill.name, skill.description].some(text => text.toLowerCase().includes(term))) ?? [];
  const replace = (catalog: Skill[]) => setData(current => current && { ...current, catalog });
  function close() {
    setAdding(false); setPath(''); setPreview(undefined); setProblem('');
  }
  async function change(work: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true; setBusy(true); setProblem('');
    try { await work(); }
    catch (error) { setProblem(message(error)); }
    finally { pending.current = false; setBusy(false); }
  }
  function toggle(skill: Skill, enabled: boolean) {
    void change(async () => {
      const result = await api<Pick<Catalog, 'catalog'>>('skills', 'toggle', 'POST', { name: skill.name, enabled });
      replace(result.catalog);
      toast.success((enabled ? '已启用 ' : '已停用 ') + skill.name);
    });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!path.trim()) { setProblem('请输入工作区内的技能文件夹路径。'); input.current?.focus(); return; }
    void change(async () => {
      if (!preview) {
        setPreview(await api<Preview>('skills', 'preview', 'POST', { path: path.trim() }));
        return;
      }
      try {
        const result = await api<Pick<Catalog, 'catalog'>>('skills', 'import', 'POST', { path: path.trim(), version: preview.version });
        replace(result.catalog); setQuery(''); setSource('all'); close();
        toast.success('已导入 ' + preview.name);
      } catch (error) { setPreview(undefined); throw error; }
    });
  }
  return <div className="settings-page reading-page skills-page">
    <SettingsPageHeader title="技能" action={data && <Button disabled={busy} onClick={() => { setProblem(''); setAdding(true); }}>
      <Plus />导入技能
    </Button>} />
    {!data ? <PageLoad error={error} /> : <>
      {data.catalog.length > 0 && <div className="list-toolbar">
        <ListSearchInput query={query} setQuery={setQuery} label="搜索技能" placeholder="搜索名称或说明…" />
        <SettingsFilterSelect value={source} onChange={setSource} label="按来源筛选" options={filters} />
      </div>}
      {!adding && problem && <p role="alert" className="error">{problem}</p>}
      {rows.length ? <>
        <div className="skills-summary"><span>当前项目 · {data.workspaceName}</span>
          <span>已启用 {enabledCount} / {data.catalog.length}</span></div>
        <ul className="skills-list" aria-label="技能列表">
          {rows.map(skill => <li key={skill.name}>
            <details>
              <summary>
                <ChevronRight aria-hidden="true" size={15} />
                <span><strong>{skill.name}</strong><small>{skill.issue ? issueLabel(skill.issue) : skill.description}</small></span>
                <span className="skill-origin">{sources[skill.source]}</span>
              </summary>
              <div className="skill-meta">
                {skill.issue && <p>{skill.description}</p>}
                <span>来源 · {sources[skill.source]}</span>
                {skill.currentVersion && <span>版本 · {skill.currentVersion.slice(0, 10)}</span>}
                {!!skill.shadowed?.length && <p>同名技能仅使用当前来源。</p>}
              </div>
            </details>
            <Switch aria-label={skill.name} checked={skill.enabled} disabled={busy || !!skill.issue}
              onCheckedChange={value => toggle(skill, value)} />
          </li>)}
        </ul>
        <p className="caption section-note">更改对新任务生效，正在进行的任务保留原版本。{enabledCount > 16 && '每个任务默认最多加载 16 项技能。'}</p>
      </> : data.catalog.length ? <SettingsEmptyState icon="skills" title="没有匹配的技能"
        action={<Button variant="ghost" onClick={() => { setQuery(''); setSource('all'); }}>清除筛选</Button>} />
        : <SettingsEmptyState icon="skills" title="暂无技能" description="导入技能文件夹，或将技能放入项目的 .pi/skills 目录。" />}
      <SettingsSlideDrawer open={adding} onOpenChange={open => { if (!open && !pending.current) close(); }} title="导入技能"
         footer={<div className="ml-auto flex items-center gap-2"><Button variant="ghost" disabled={busy} onClick={close}>取消</Button>
           <Button type="submit" form="skill-import" disabled={busy}>{busy ? '处理中…' : preview ? '确认导入' : '检查技能'}</Button></div>}>
        <form id="skill-import" onSubmit={submit}>
          <label className="form-field">技能文件夹
            <Input data-drawer-focus ref={input} placeholder="例如 imports/weekly-report" disabled={busy} value={path}
              onChange={e => { setPath(e.target.value); setPreview(undefined); setProblem(''); }} />
          </label>
          <p className="caption section-note">相对于 {data.workspace} 的路径。文件夹内需包含 SKILL.md。</p>
          {preview && <div className="skill-review" role="status">
            <strong>{preview.name}</strong>
            <p>{preview.files} 个文件 · {Math.ceil(preview.bytes / 1024)} KB · 版本 {preview.version.slice(0, 10)}</p>
            <p>导入到本机后，其他工作区也能使用。请先确认来源可靠，尤其是其中的脚本。</p>
          </div>}
          {problem && <p role="alert" className="error section-note">{problem}</p>}
        </form>
      </SettingsSlideDrawer>
    </>}
  </div>;
}
