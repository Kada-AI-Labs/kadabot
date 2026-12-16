// Kada memory contracts retained; presentation references are recorded in third_party/Workbench/MEMORY-SETTINGS-SOURCES.json.
import { useEffect, useState } from 'react';
import { Check, ChevronRight, ClipboardCheck, FileText, Folder, Globe, MessageSquare, Monitor, Pencil, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, message, useRouteState } from '@/lib/api';
import './memory-management.css';

type Fact = { id: string; revision: string; text: string; scope: 'global' | 'project'; category: string; domain?: string; state: string; updatedAt: number; evidence?: { quote: string }[] };
type Candidate = Omit<Fact, 'revision' | 'updatedAt'> & { status: string; createdAt: number };
type Document = { id: string; scope: Fact['scope']; name: string; provider: string; kind: 'environment' | 'guidance' | 'memory' };
type State = { workspace: string; workspaceName: string; memory: { enabled: boolean; facts: Fact[]; notices: string[]; external?: Document[] }; capture: { enabled: boolean }; review: { enabled: boolean }; candidates: Candidate[] };
type Editor = { id: string; revision: string; text: string; requestId: string };
const categories: Record<string, string> = { preferences: '偏好', work: '工作', projects: '项目', life: '个人生活', notes: '笔记' };
const types = Object.entries(categories).map(([value, label]) => ({ value, label }));
const scopes = [{ value: 'project', label: '当前项目' }, { value: 'global', label: '全局' }];
const scopeFilters = [{ value: 'all', label: '全部范围' }, ...scopes];
const providers: Record<string, string> = { claude: 'Claude Code', codex: 'Codex', gemini: 'Gemini', cursor: 'Cursor', pi: 'Pi', shared: '本机', codebuddy: 'CodeBuddy', openclaw: 'OpenClaw', other: '其他' };
type Draft = { text: string; scope: string; category: string; requestId: string };

function Choice({ label, value, options, disabled, change }: {
  label: string; value: string; options: typeof scopes; disabled: boolean; change: (value: string) => void;
}) {
  return <Select items={options} value={value} onValueChange={next => { if (next) change(next); }} disabled={disabled}>
    <SelectTrigger className="settings-filter memory-filter" aria-label={label}><SelectValue /></SelectTrigger>
    <SelectContent align="start">{options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
  </Select>;
}

function ExternalDocuments({ documents }: { documents: Document[] }) {
  const [selected, setSelected] = useState<Document>();
  const [body, setBody] = useState<string>();
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    void api<{ text: string }>('memory', 'preview?id=' + encodeURIComponent(selected.id), 'GET', undefined, controller.signal)
      .then(result => setBody(result.text || '暂无可预览的文字。'))
      .catch(error => { if (!controller.signal.aborted) setBody(message(error)); });
    return () => controller.abort();
  }, [selected]);
  return <>
    <p className="memory-review-note">这里列出助手指引和本机环境。内容只读，不计入已保存的记忆。</p>
    {scopes.map(scope => {
      const rows = documents.filter(doc => doc.scope === scope.value);
      return rows.length > 0 && <section key={scope.value} className="memory-files">
        <h3>{scope.label}</h3>
        {rows.map(doc => <button type="button" className="memory-file" key={doc.id} onClick={() => { setBody(undefined); setSelected(doc); }}>
          {doc.kind === 'environment' ? <Monitor /> : <FileText />}
          <span>{doc.name}</span><small>{providers[doc.provider] ?? doc.provider}</small><ChevronRight />
        </button>)}
      </section>;
    })}
    <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(undefined); }}>
      <DialogContent className="memory-dialog memory-preview">
        <DialogHeader><DialogTitle>{selected?.name}</DialogTitle><DialogDescription>
          {selected && (providers[selected.provider] ?? selected.provider)} · {selected?.scope === 'global' ? '全局' : '当前项目'} · 只读
        </DialogDescription></DialogHeader>
        {body === undefined ? <Spinner /> : <div className="memory-document" tabIndex={0}>{body}</div>}
      </DialogContent>
    </Dialog>
  </>;
}
const filters = [{ value: 'all', label: '全部类型' }, { value: 'preferences', label: '偏好' }, { value: 'work', label: '工作与项目' }, { value: 'life', label: '个人生活' }];

export default function MemoryManagementPage() {
  const { data, error, reload } = useRouteState<State>('memory');
  const [query, setQuery] = useState(''), [filter, setFilter] = useState('all'), [tab, setTab] = useState('saved');
  const [busy, setBusy] = useState(false), [status, setStatus] = useState('');
  const [editor, setEditor] = useState<Editor>(), [forget, setForget] = useState<{ fact: Fact; requestId: string }>();
  const [scope, setScope] = useState('all'), [draft, setDraft] = useState<Draft>();
  useProject(data?.workspace); useUnsavedChanges(Boolean(editor || draft?.text), busy);
  function resetFilters() { setQuery(''); setFilter('all'); setScope('all'); }
  function add() {
    setStatus('');
    setDraft({ text: '', scope: scope === 'global' ? 'global' : 'project', category: filter === 'all' ? 'preferences' : filter, requestId: crypto.randomUUID() });
  }
  function updateDraft(fields: Partial<Draft>) {
    if (draft) setDraft({ ...draft, ...fields, requestId: crypto.randomUUID() });
    setStatus('');
  }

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
  const documents = data?.memory.external ?? [];
  const narrowed = Boolean(needle || filter !== 'all' || scope !== 'all');
  const editing = Boolean(editor);
  const visible = facts.filter(fact => scope === 'all' || scope === fact.scope)
    .filter(fact => filter === 'all' || fact.category === filter || filter === 'work' && fact.category === 'projects' || fact.category === 'notes' && fact.domain === filter)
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
    if (!fact.evidence?.length || !open && fact.evidence.length === 1 && fact.evidence[0]?.quote === fact.text) return null;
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
      <Button data-primary="true" disabled={busy || editing} onClick={add}><Plus />添加记忆</Button>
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
      ) : <Tabs value={tab === 'external' && !documents.length ? 'saved' : tab} onValueChange={value => { setTab(String(value)); setStatus(''); }} className="settings-section-card memory-tabs">
        <TabsList variant="line" className="assistant-tabs memory-tab-list">
          <TabsTrigger value="saved" disabled={busy || editing}>已保存<span className="memory-tab-count">{facts.length}</span></TabsTrigger>
          <TabsTrigger value="pending" disabled={!enabled || busy || editing}>待确认{pending.length > 0 && <span className="memory-tab-count">{pending.length}</span>}</TabsTrigger>
          {documents.length > 0 && <TabsTrigger value="external" disabled={busy || editing}>外部指引</TabsTrigger>}
        </TabsList>
        <TabsContent value="saved">
          {enabled && (facts.length > 0 || narrowed) && <div className="list-toolbar memory-toolbar">
            <ListSearchInput query={query} setQuery={setQuery} disabled={busy || editing} label="搜索记忆与来源" placeholder="搜索记忆或来源…" />
            <Choice label="筛选记忆范围" options={scopeFilters} value={scope} change={setScope} disabled={busy || editing} />
            <Choice label="筛选记忆类型" options={filters} value={filter} change={setFilter} disabled={busy || editing} />
          </div>}
          {!visible.length ? <SettingsEmptyState icon="memory" title={narrowed ? '没有匹配的记忆' : '还没有保存的记忆'} description={narrowed ? undefined : '添加一条偏好或项目约定，例如「周报先写结论，再列出待办」。'}
            action={narrowed ? <Button variant="ghost" onClick={resetFilters}>清除筛选</Button> : <Button variant="outline" disabled={busy} onClick={add}><Plus />添加记忆</Button>} />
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
        {documents.length > 0 && <TabsContent value="external"><ExternalDocuments documents={documents} /></TabsContent>}
      </Tabs>}
      {status && !draft && <p className="memory-feedback" role="status">{status}</p>}
      {data.memory.notices.length > 0 && <aside className="memory-notices" aria-label="记忆提示">{data.memory.notices.map(note => <p key={note}>{note}</p>)}</aside>}
    </>}
    <Dialog open={!!draft} onOpenChange={open => { if (!open && !busy) { setDraft(undefined); setStatus(''); } }}>
      <DialogContent className="memory-dialog" showCloseButton={!busy}>
        <DialogHeader><DialogTitle>添加记忆</DialogTitle>
          <DialogDescription>{draft?.scope === 'global' ? '所有项目的对话都可以使用这条记忆。' : '仅在当前项目的对话中使用这条记忆。'}</DialogDescription>
        </DialogHeader>
        {draft && <form onSubmit={async event => {
          event.preventDefault();
          if (await perform(() => api('memory', 'create', 'POST', draft), '已添加记忆')) {
            setDraft(undefined); resetFilters(); setTab('saved');
          }
        }}>
          <div className="memory-field"><label htmlFor="memory-new">记忆内容</label><span>{draft.text.length} / 640</span></div>
          <Textarea id="memory-new" autoFocus required maxLength={640} disabled={busy} value={draft.text}
            placeholder="例如，回答时先给结论，再说明原因。" onChange={event => updateDraft({ text: event.target.value })} />
          <div className="memory-choices">
            <div>适用范围<Choice label="适用范围" options={scopes} value={draft.scope} change={scope => updateDraft({ scope })} disabled={busy} /></div>
            <div>记忆类型<Choice label="记忆类型" options={types} value={draft.category} change={category => updateDraft({ category })} disabled={busy} /></div>
          </div>
          {status && <p role="alert">{status}</p>}
          <div className="memory-editor-actions">
            <Button type="button" variant="ghost" disabled={busy} onClick={() => { setDraft(undefined); setStatus(''); }}>取消</Button>
            <Button type="submit" disabled={busy || !draft.text.trim()} data-primary="true">{busy && <Spinner />}保存记忆</Button>
          </div>
        </form>}
      </DialogContent>
    </Dialog>
    <AlertDialog open={Boolean(forget)} onOpenChange={open => { if (!open && !busy) setForget(undefined); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>遗忘这条记忆？</AlertDialogTitle><AlertDialogDescription>这条{forget?.fact.scope === 'global' ? '全局' : '项目'}记忆将不再用于后续对话。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel variant="ghost" disabled={busy}>取消</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={event => { event.preventDefault(); if (forget) void perform(() => api('memory', 'change', 'POST', { id: forget.fact.id, action: 'forget', expectedRevision: forget.fact.revision, requestId: forget.requestId }), '已遗忘这条记忆').then(ok => { if (ok) setForget(undefined); }); }}>确认遗忘</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}
