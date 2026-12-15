// Kada memory contracts retained; presentation references are recorded in third_party/Workbench/MEMORY-SETTINGS-SOURCES.json.
import { useState } from 'react';
import { Check, ChevronRight, ClipboardCheck, Folder, Globe, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Popover } from '@base-ui/react/popover';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from '@/components/ui/sonner';
import { PageLoad, SettingRow, SettingsBentoRow, SettingsEmptyState, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { useProject, useSettings, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, message, useRouteState } from '@/lib/api';
import './memory-management.css';

type Fact = { id: string; revision: string; text: string; scope: 'global' | 'project'; category: string; domain?: string; state: string; updatedAt: number; evidence?: { quote: string }[] };
type Candidate = Omit<Fact, 'revision' | 'updatedAt'> & { status: string; createdAt: number };
type State = { workspace: string; workspaceName: string; memory: { enabled: boolean; facts: Fact[]; notices: string[] }; capture: { enabled: boolean }; review: { enabled: boolean }; candidates: Candidate[] };
type Editor = { id: string; revision: string; text: string; requestId: string };
const categories: Record<string, string> = { preferences: '偏好', work: '工作背景', projects: '项目线索', environment: '工作环境', life: '个人生活', notes: '其他线索' };
const filters = [{ value: 'all', label: '全部类型' }, { value: 'preferences', label: '偏好' }, { value: 'work', label: '工作与项目' }, { value: 'life', label: '个人生活' }];

export default function MemoryManagementPage() {
  const { data, error, reload } = useRouteState<State>('memory');
  const [query, setQuery] = useState(''), [filter, setFilter] = useState('all'), [tab, setTab] = useState('saved');
  const [busy, setBusy] = useState(false), [status, setStatus] = useState('');
  const [editor, setEditor] = useState<Editor>(), [forget, setForget] = useState<{ fact: Fact; requestId: string }>();
  const { allowLeave } = useSettings();
  useProject(data?.workspace); useUnsavedChanges(Boolean(editor), busy);

  async function perform(work: () => Promise<unknown>, text: string) {
    if (busy) return;
    setBusy(true); setStatus('');
    try { await work(); await reload(); setStatus(text); toast.success(text); return true; }
    catch (error) { setStatus(message(error)); toast.error(message(error)); return false; }
    finally { setBusy(false); }
  }

  const enabled = data?.memory.enabled === true;
  function toggleMemory(value: boolean) {
    return perform(() => api('memory', 'enabled', 'POST', { enabled: value }), value ? '已开启长期记忆' : '已暂停长期记忆');
  }
  const pending = data?.candidates.filter(candidate => candidate.status === 'pending').sort((a, b) => b.createdAt - a.createdAt) ?? [];
  const facts = data?.memory.facts.filter(fact => ['active', 'stale'].includes(fact.state)) ?? [];
  const needle = query.trim().toLowerCase();
  const narrowed = Boolean(needle || filter !== 'all');
  const editing = Boolean(editor);
  const visible = facts.filter(fact => filter === 'all' || filter === 'preferences' && fact.category === filter || filter === 'work' && (['work', 'projects', 'environment'].includes(fact.category) || fact.domain === 'work') || filter === 'life' && (fact.category === filter || fact.domain === 'life'))
    .filter(fact => [fact.text, ...(fact.evidence ?? []).map(item => item.quote)].join('\n').toLowerCase().includes(needle)).sort((a, b) => b.updatedAt - a.updatedAt);

  function metadata(fact: Fact | Candidate) {
    return <div className="memory-meta">
      <span>{fact.scope === 'global' ? <Globe aria-hidden="true" /> : <Folder aria-hidden="true" />}{fact.scope === 'global' ? '全局' : '当前项目'}</span>
      <span>{categories[fact.category] ?? '其他线索'}</span>
      <time>{new Date('updatedAt' in fact ? fact.updatedAt : fact.createdAt).toLocaleDateString('zh-CN')}</time>
      {fact.state === 'stale' && <span className="memory-stale">来源待更新</span>}
    </div>;
  }

  function sources(fact: Fact | Candidate, open = false) {
    if (!fact.evidence?.length) return null;
    const sourceMatch = Boolean(tab === 'saved' && needle && !fact.text.toLowerCase().includes(needle) && fact.evidence.some(item => item.quote.toLowerCase().includes(needle)));
    return <Collapsible defaultOpen={open} className="memory-evidence">
      <CollapsibleTrigger type="button" className="memory-evidence-trigger"><ChevronRight aria-hidden="true" />{sourceMatch ? '匹配的来源' : '查看来源'}<span className="memory-evidence-count">{fact.evidence.length}</span></CollapsibleTrigger>
      <CollapsibleContent><div className="memory-evidence-body">{fact.evidence.map((item, index) => <blockquote key={index}>{item.quote}</blockquote>)}</div></CollapsibleContent>
    </Collapsible>;
  }

  const rules = <SettingsGuideGrid title="记忆规则" layout={enabled ? 'grid' : 'bento'}>
    <SettingsGuideCard icon={<MessageSquare />} title="偏好与项目约定" description="在对话中告诉助手" />
    <SettingsGuideCard icon={<ClipboardCheck />} title="保存前确认" description="可逐条决定是否保留" />
    <SettingsGuideCard icon={<Globe />} title="记忆范围"
      description={enabled ? '每条记忆标明项目或全局范围' : '按项目或全局生效'} />
  </SettingsGuideGrid>;
  return <div className="settings-page reading-page memory-page" aria-busy={busy}>
    <SettingsPageHeader title="长期记忆" action={enabled && <div className="memory-header-actions">
      <Button variant={editing ? 'outline' : 'default'} data-primary={!editing || undefined} disabled={busy || editing} render={<a href="/workbench?view=new" onClick={event => { if (!allowLeave(true)) event.preventDefault(); }} />} nativeButton={false}><KadaIcon name="new" size={18} />在对话中添加</Button>
      <Popover.Root><Popover.Trigger render={<Button variant="outline" size="icon" disabled={busy || editing} />} aria-label="记录规则" title="记录规则"><KadaIcon name="settings" size={18} /></Popover.Trigger>
        <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={8} className="memory-preferences-positioner"><Popover.Popup className="memory-preferences" aria-label="记录规则">
          <h2>记录规则</h2>
          <SettingRow label="长期记忆" description="关闭后保留已有记忆，暂停在对话中使用" htmlFor="memory-enabled">
            <Switch id="memory-enabled" checked={enabled} disabled={busy} onCheckedChange={value => void toggleMemory(value)} />
          </SettingRow>
          {data && <>{(['capture', 'review'] as const).map(key => <SettingRow key={key} label={key === 'capture' ? '自动记录' : '保存前询问'} description={key === 'capture' ? '记录对话中的偏好和项目背景' : '先放入待确认，采纳后保存'} htmlFor={`memory-${key}`}><Switch id={`memory-${key}`} checked={data[key].enabled} disabled={busy || !enabled} onCheckedChange={value => void perform(() => api('memory', key, 'POST', { enabled: value }), '记忆设置已更新')} /></SettingRow>)}
            {busy && <p className="memory-setup-note" role="status">正在保存规则…</p>}
          </>}
        </Popover.Popup></Popover.Positioner></Popover.Portal>
      </Popover.Root>
    </div>} />

    {!data ? <PageLoad error={error} /> : <>
      {!enabled ? (
        <SettingsBentoRow label="启用长期记忆">
          <section className="bento-card hero-instrument connection-hero setup-instructions">
            <span className="settings-icon-well" aria-hidden="true"><KadaIcon name="memory" size={24} /></span>
            <h2 className="bento-title">开启长期记忆</h2>
            <p className="caption">让助手在新对话中记住你的偏好和项目约定。开启后会读取本机已有的助手指引和记忆。</p>
            <Button type="button" data-primary="true" disabled={busy} onClick={() => void toggleMemory(true)}>
              {busy && <Spinner />}开启长期记忆
            </Button>
          </section>
          {rules}
        </SettingsBentoRow>
      ) : <Tabs value={tab} onValueChange={value => setTab(String(value))} className="settings-section-card memory-tabs">
        <TabsList variant="line" className="assistant-tabs memory-tab-list">
          <TabsTrigger value="saved" disabled={busy || editing}>已保存<span className="memory-tab-count">{facts.length}</span></TabsTrigger>
          <TabsTrigger value="pending" disabled={!enabled || busy || editing}>待确认{pending.length > 0 && <span className="memory-tab-count">{pending.length}</span>}</TabsTrigger>
        </TabsList>
        <TabsContent value="saved">
          {enabled && (facts.length > 0 || narrowed) && <div className="list-toolbar memory-toolbar">
            <ListSearchInput query={query} setQuery={setQuery} disabled={busy || editing} label="搜索记忆与来源" placeholder="搜索记忆或来源…" />
            <Select items={filters} value={filter} onValueChange={value => setFilter(value ?? 'all')} disabled={busy || editing}>
              <SelectTrigger className="settings-filter memory-filter" aria-label="筛选记忆类型"><SelectValue /></SelectTrigger>
              <SelectContent align="end">{filters.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
            {narrowed && <span className="memory-result-count">{visible.length} 条结果</span>}
          </div>}
          {!visible.length ? <SettingsEmptyState icon="memory" title={narrowed ? '没有匹配的记忆' : '还没有记忆'} description={narrowed ? undefined : '在对话中告诉助手要记住什么'} action={narrowed && <Button variant="ghost" onClick={() => { setQuery(''); setFilter('all'); }}>清除筛选</Button>} />
            : <section className="memory-list" aria-label="已保存记忆">
              {visible.map(fact => <article className="memory-entry" key={fact.id} data-editing={editor?.id === fact.id}>
                {editor?.id === fact.id ? <form className="memory-inline-editor" onSubmit={event => { event.preventDefault(); void perform(() => api('memory', 'change', 'POST', { id: editor.id, action: 'correct', text: editor.text, expectedRevision: editor.revision, requestId: editor.requestId }), '记忆已纠正').then(ok => { if (ok) setEditor(undefined); }); }}>
                  <label htmlFor="memory-edit">纠正这条记忆</label>{metadata(fact)}
                  <Textarea id="memory-edit" autoFocus required maxLength={640} value={editor.text} disabled={busy} onChange={event => setEditor({ ...editor, text: event.target.value, requestId: crypto.randomUUID() })} />
                  {sources(fact)}
                  <div className="memory-editor-actions"><Button variant="ghost" disabled={busy} onClick={() => setEditor(undefined)}>取消</Button><Button type="submit" data-primary="true" disabled={busy || !editor.text.trim()}>{busy && <Spinner />}{busy ? '保存中…' : '保存修改'}</Button></div>
                </form> : <div className="memory-row">
                  <div className="memory-copy"><p className="memory-text">{fact.text}</p>{metadata(fact)}{sources(fact)}</div>
                  <div className="memory-entry-actions"><Button variant="ghost" size="icon-sm" disabled={busy || editing} aria-label="纠正这条记忆" title="纠正" onClick={() => setEditor({ id: fact.id, revision: fact.revision, text: fact.text, requestId: crypto.randomUUID() })}><Pencil /></Button><Button variant="destructive" size="icon-sm" disabled={busy || editing} className="memory-forget" aria-label="遗忘这条记忆" title="遗忘" onClick={() => setForget({ fact, requestId: crypto.randomUUID() })}><Trash2 /></Button></div>
                </div>}
              </article>)}
            </section>}
        </TabsContent>
        <TabsContent value="pending">
          {pending.length > 0 && <p className="memory-review-note">采纳前不会写入长期记忆，忽略后不会重复推荐。</p>}
          {pending.map(fact => <article className="memory-entry memory-candidate" key={fact.id}>
            <div className="memory-copy"><p className="memory-text">{fact.text}</p>{metadata(fact)}{sources(fact, true)}</div>
            <div className="memory-candidate-actions"><Button variant="ghost" disabled={busy} onClick={() => void perform(() => api('memory', 'candidates', 'POST', { id: fact.id, decision: 'reject' }), '已忽略候选记忆')}>忽略</Button><Button variant="outline" disabled={busy} onClick={() => void perform(() => api('memory', 'candidates', 'POST', { id: fact.id, decision: 'accept' }), '已采纳候选记忆')}><Check />采纳</Button></div>
          </article>)}
          {!pending.length && <SettingsEmptyState icon="memory" title="没有待确认的记忆" description="新记忆经你采纳后保存" />}
        </TabsContent>
      </Tabs>}
      {status && <p className="memory-feedback" role="status">{status}</p>}
      {data.memory.notices.length > 0 && <aside className="memory-notices" aria-label="记忆提示">{data.memory.notices.map(note => <p key={note}>{note}</p>)}</aside>}
      {enabled && facts.length === 0 && rules}
    </>}
    <AlertDialog open={Boolean(forget)} onOpenChange={open => { if (!open && !busy) setForget(undefined); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>遗忘这条记忆？</AlertDialogTitle><AlertDialogDescription>这条{forget?.fact.scope === 'global' ? '全局' : '项目'}记忆将不再用于后续对话。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel variant="ghost" disabled={busy}>取消</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={event => { event.preventDefault(); if (forget) void perform(() => api('memory', 'change', 'POST', { id: forget.fact.id, action: 'forget', expectedRevision: forget.fact.revision, requestId: forget.requestId }), '已遗忘这条记忆').then(ok => { if (ok) setForget(undefined); }); }}>确认遗忘</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}
