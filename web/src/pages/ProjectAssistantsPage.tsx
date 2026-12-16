import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ChevronRight, ClipboardList, Plus, Settings2, ShieldCheck, Upload } from 'lucide-react';
import { api, message, useRouteState } from '@/lib/api';
import { isPreviewModel, isSelectableModel, modelLabel } from '@/lib/model-picker';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/sonner';
import { AssistantRoleAvatar } from '@/components/settings/AssistantRoleAvatar';
import { CopyActionButton, GuidedEmptyCanvas, PageLoad, SegmentedControl, SettingRow, SettingsGuideCard, SettingsGuideGrid, SettingsPageHeader, SettingsSection, UnsavedFooterBar } from '@/components/settings/SettingsPrimitives';
import { useProject, useSettings, useUnsavedChanges } from '@/components/settings/SettingsShell';

type ModelRef = { provider: string; modelId: string };
type Skill = { name: string; version: string };
type Avatar = { mime: 'image/png' | 'image/jpeg' | 'image/webp'; data: string; crop: 'circle' | 'rounded' | 'square' };
type Appearance = { color: string; mascotExpression?: string; mascotBody?: string; avatar?: Avatar };
type Role = { id: string; revision: number; project: string; name: string; description: string; instructions: string;
  model: ModelRef | null; tools: string[]; memoryScope?: 'shared' | 'isolated'; skills?: Skill[];
  browserProfile?: string; thinkingLevel?: string; appearance?: Appearance | null; archived: boolean; editingBlocked?: boolean };
type State = { project: string; windows: boolean; roles: Omit<Role, 'instructions'>[];
  models: (ModelRef & { name: string; providerName?: string; configured?: boolean; thinkingLevels: string[] })[]; defaultModel: ModelRef | null;
  skills: { name: string; enabled: boolean; issue?: string; versions: string[] }[]; browserProfiles: { name: string; connected: boolean }[] };
type Draft = { name: string; description: string; instructions: string; model: ModelRef | null; tools: string;
  memoryScope: 'shared' | 'isolated'; skills: Skill[] | null; browserProfile: string; thinkingLevel: string;
  color: string; expression: string; body: string; avatar: Avatar | null; crop: Avatar['crop']; archived: boolean };
type Editor = { kind: 'loading' } | { kind: 'empty' } | { kind: 'editing'; current?: Role; draft: Draft; baseline: string };
const colors = ['green', 'blue', 'red', 'orange', 'purple', 'cyan', 'pink', 'yellow', 'teal', 'coral', 'silver', 'chrome'];
const modelKey = (model: ModelRef | null | undefined) => model ? JSON.stringify([model.provider, model.modelId]) : '';
const skillKey = (skill: Skill) => JSON.stringify([skill.name, skill.version]);
function draftOf(role?: Role): Draft {
  return { name: role?.name ?? '', description: role?.description ?? '', instructions: role?.instructions ?? '', model: role?.model ?? null,
    tools: role?.tools.join('\n') ?? '', memoryScope: role?.memoryScope ?? 'shared', skills: role?.skills ?? null,
    browserProfile: role?.browserProfile ?? '', thinkingLevel: role?.thinkingLevel ?? '', color: role?.appearance?.color ?? '',
    expression: role?.appearance?.mascotExpression ?? '', body: role?.appearance?.mascotBody ?? '', avatar: role?.appearance?.avatar ?? null,
    crop: role?.appearance?.avatar?.crop ?? 'circle', archived: role?.archived ?? false };
}
function appearanceOf(draft: Draft): Appearance | null {
  return draft.color ? { color: draft.color, ...(draft.expression.trim() ? { mascotExpression: draft.expression.trim() } : {}),
    ...(draft.body.trim() ? { mascotBody: draft.body.trim() } : {}), ...(draft.avatar ? { avatar: { ...draft.avatar, crop: draft.crop } } : {}) } : null;
}
function AssistantAvatar({ appearance, name, description, large = false }: { appearance?: Appearance | null; name: string; description?: string; large?: boolean }) {
  return <AssistantRoleAvatar appearance={appearance} name={name} description={description} large={large} />;
}

export function ProjectAssistantsPage() {
  const { data, setData, error } = useRouteState<State>('assistants');
  const [editor, setEditor] = useState<Editor>({ kind: 'loading' }), [busy, setBusy] = useState(false), [status, setStatus] = useState('');
  const [query, setQuery] = useState(''), [showArchived, setShowArchived] = useState(false), [tab, setTab] = useState('basics'), [modelQuery, setModelQuery] = useState('');
  const initialized = useRef(false), fileInput = useRef<HTMLInputElement>(null);
  const pending = useRef<{ signature: string; id: string } | null>(null);
  const { allowLeave, compact } = useSettings();
  const location = useLocation(), navigate = useNavigate();
  const detailOpen = compact && Boolean(location.state?.assistantDetail);
  const page = useRef<HTMLDivElement>(null);
  const listPosition = useRef(0);
  const trigger = useRef<HTMLElement | null>(null);
  const wasDetail = useRef(false);
  const editing = editor.kind === 'editing' ? editor : undefined;
  const dirty = Boolean(editing && JSON.stringify(editing.draft) !== editing.baseline);
  const blocked = editing?.current?.editingBlocked === true;
  useProject(data?.project); useUnsavedChanges(dirty && !blocked, busy);
  useLayoutEffect(() => {
    const scroll = page.current?.closest<HTMLElement>('.page-scroll');
    if (detailOpen) {
      scroll?.scrollTo(0, 0);
      page.current?.querySelector<HTMLElement>('.assistant-detail')?.focus({ preventScroll: true });
    } else if (wasDetail.current && compact) {
      scroll?.scrollTo(0, listPosition.current);
      const row = trigger.current?.isConnected ? trigger.current : page.current?.querySelector<HTMLElement>('.assistant-create');
      row?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: 'nearest' });
    }
    wasDetail.current = detailOpen;
  }, [compact, detailOpen]);

  function openEditor() {
    if (!compact || detailOpen) return;
    listPosition.current = page.current?.closest('.page-scroll')?.scrollTop ?? 0;
    navigate(location.pathname + location.search, { state: { assistantDetail: true } });
  }
  function render(role?: Role) {
    const draft = draftOf(role); setEditor({ kind: 'editing', current: role, draft, baseline: JSON.stringify(draft) });
    if (role?.archived) setShowArchived(true);
    pending.current = null; setModelQuery('');
  }
  useEffect(() => {
    if (!data || initialized.current) return;
    initialized.current = true;
    const chosen = (data.roles.find(role => !role.archived) ?? data.roles[0])?.id;
    if (!chosen) { setEditor({ kind: 'empty' }); return; }
    setBusy(true);
    void api<Role>('assistants', 'roles/' + chosen).then(role => render(role)).catch(error => setStatus(message(error))).finally(() => setBusy(false));
  }, [data]);
  const patch = (value: Partial<Draft>) => { setEditor(previous => previous.kind === 'editing' ? { ...previous, draft: { ...previous.draft, ...value } } : previous); setStatus(''); };
  async function selectRole(source: HTMLElement, id?: string) {
    if (busy) return;
    trigger.current = source;
    if (editing && editing.current?.id === id && (id || dirty)) { openEditor(); return; }
    if (!allowLeave()) return;
    if (!id) { render(); setStatus(''); setTab('basics'); openEditor(); requestAnimationFrame(() => document.getElementById('assistant-name')?.focus()); return; }
    setBusy(true); setStatus('');
    try { render(await api<Role>('assistants', 'roles/' + id)); setTab('basics'); openEditor(); }
    catch (error) { setStatus(message(error)); }
    finally { setBusy(false); }
  }
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]; event.currentTarget.value = '';
    if (!file || busy || blocked) return;
    setBusy(true); setStatus('');
    try {
      const mime = file.type;
      if (file.size > 65536 || !['image/png', 'image/jpeg', 'image/webp'].includes(mime)) throw new Error('头像需为 PNG、JPEG 或 WebP，大小不超过 64 KiB。');
      if (mime !== 'image/png' && mime !== 'image/jpeg' && mime !== 'image/webp') return;
      const bitmap = await createImageBitmap(file); bitmap.close();
      const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte);
      if (editing) patch({ avatar: { mime, data: btoa(binary), crop: editing.draft.crop }, color: editing.draft.color || 'green' });
    } catch (error) { setStatus(message(error)); toast.error(message(error)); }
    finally { setBusy(false); }
  }
  async function save() {
    if (!editing || !dirty || busy || blocked) return;
    const { draft, current } = editing;
    const model = draft.model, skills = draft.skills, appearance = appearanceOf(draft);
    const body = { name: draft.name, description: draft.description, instructions: draft.instructions,
      tools: draft.tools.split(/\r?\n/).map(value => value.trim()).filter(Boolean),
      ...(!current || modelKey(model) !== modelKey(current.model) ? { model } : {}),
      ...(draft.memoryScope !== (current?.memoryScope ?? 'shared') ? { memoryScope: draft.memoryScope } : {}),
      ...(draft.browserProfile !== (current?.browserProfile ?? '') ? { browserProfile: draft.browserProfile || null } : {}),
      ...(draft.thinkingLevel !== (current?.thinkingLevel ?? '') ? { thinkingLevel: draft.thinkingLevel || null } : {}),
      ...(JSON.stringify(skills) !== JSON.stringify(current?.skills ?? null) ? { skills } : {}),
      ...(JSON.stringify(appearance) !== JSON.stringify(current?.appearance ?? null) ? { appearance } : {}),
      ...(current ? { revision: current.revision, archived: draft.archived } : {}) };
    const path = current ? 'roles/' + current.id : 'roles', signature = JSON.stringify([path, body]);
    if (pending.current?.signature !== signature) pending.current = { signature, id: crypto.randomUUID() };
    setBusy(true); setStatus('');
    try {
      const saved = await api<Role>('assistants', path, current ? 'PATCH' : 'POST', { ...body, requestId: pending.current.id });
      setData(await api<State>('assistants', 'state')); render(saved); setStatus('助手设置已保存'); toast.success('助手设置已保存');
    } catch (error) { setStatus(message(error)); toast.error(message(error)); }
    finally { setBusy(false); }
  }
  function customModelLabel(model: ModelRef | null) {
    if (!model || isPreviewModel(model)) return '';
    return data?.models.find(item => modelKey(item) === modelKey(model))?.name || model.modelId;
  }
  function roleSubtitle(role: Pick<Role, 'description' | 'model'>) {
    const parts = [role.description.trim(), customModelLabel(role.model)].filter(Boolean);
    return parts.join(' · ');
  }
  const visible = data?.roles.filter(role => (showArchived || !role.archived) && `${role.name} ${role.description} ${customModelLabel(role.model)}`.toLowerCase().includes(query.trim().toLowerCase()));
  const draft = editing?.draft, current = editing?.current;
  const chosenModel = draft?.model ?? data?.defaultModel;
  const levels = data?.models.find(item => modelKey(item) === modelKey(chosenModel))?.thinkingLevels ?? [];
  const availableSkills: (Skill & { unavailable?: boolean })[] = data?.skills.filter(skill => skill.enabled && !skill.issue).flatMap(skill => skill.versions.map(version => ({ name: skill.name, version }))) ?? [];
  for (const skill of draft?.skills ?? []) if (!availableSkills.some(item => skillKey(item) === skillKey(skill))) availableSkills.push({ ...skill, unavailable: true });
  const selectedKey = modelKey(draft?.model);
  const search = modelQuery.trim().toLowerCase();
  const selectableModels = data?.models.filter(isSelectableModel) ?? [];
  const models = data?.models.filter(model => modelKey(model) === selectedKey || (isSelectableModel(model) &&
    `${model.name} ${model.providerName ?? model.provider} ${model.modelId}`.toLowerCase().includes(search))) ?? [];
  const command = current && data ? `npm run harness -- chat --assistant ${current.id}@${current.revision} --workspace '${data.project.replaceAll("'", data.windows ? "''" : "'\\''")}'` : '';
  const newDraft = Boolean(editing && !current);
  const showSave = !compact && dirty && !blocked;
  const emptyList = editor.kind === 'empty' || (compact && !detailOpen && !data?.roles.length && !dirty);
  const create = <Button variant={showSave ? 'outline' : 'default'} data-primary={!showSave || undefined}
    className="assistant-create" disabled={!data || busy || (!compact && newDraft)}
    onClick={event => void selectRole(event.currentTarget)}>
    {newDraft && dirty ? '继续新建' : <><Plus />新建助手</>}
  </Button>;
  return <div ref={page} className={`settings-page assistants-page ${compact || emptyList ? 'reading-page' : ''}`} data-detail={detailOpen}>
    {!detailOpen && <SettingsPageHeader title="我的助手" action={!emptyList && create} />}
    {!data ? <PageLoad error={error} /> : emptyList ? <GuidedEmptyCanvas icon="assistants" title="创建第一个助手"
      description="给日常工作设定专属角色和工具" action={create}>
      <SettingsGuideGrid title="设置第一个助手">
        <SettingsGuideCard icon={<ClipboardList />} title="说明职责" description="指定输入与交付格式" />
        <SettingsGuideCard icon={<Settings2 />} title="选择模型与技能" description="沿用项目或单独设置" />
        <SettingsGuideCard icon={<ShieldCheck />} title="限定访问范围" description="仅开放必要工具和记忆" />
      </SettingsGuideGrid>
    </GuidedEmptyCanvas> : <div className="assistant-split">
      <aside className="assistant-list" hidden={detailOpen}>
        <ListSearchInput query={query} setQuery={setQuery} label="搜索助手" placeholder="搜索助手" />
        <nav aria-label="已保存的助手">{visible?.map(role => {
          const selected = current?.id === role.id;
          return <button key={role.id} type="button" disabled={busy} className="assistant-choice"
            aria-current={!compact && selected ? 'true' : undefined}
            onClick={event => void selectRole(event.currentTarget, role.id)}>
            <AssistantAvatar appearance={role.appearance} name={role.name} description={role.description} />
            <span><strong>{role.name}</strong>{roleSubtitle(role) && <small>{roleSubtitle(role)}</small>}</span>
            {selected && dirty && <span className="assistant-draft">未保存</span>}
            {role.archived && <Badge variant="secondary">已归档</Badge>}
            {compact && <ChevronRight aria-hidden="true" />}
          </button>;
        })}</nav>
        {!visible?.length && <p role="status" className="caption list-no-results">暂无匹配的助手</p>}
        {(showArchived || data.roles.some(role => role.archived)) && <div className="archive-filter">
          <label htmlFor="show-archived">显示已归档</label>
          <Switch id="show-archived" checked={showArchived} onCheckedChange={setShowArchived} />
        </div>}
        {compact && status && <p role="status" className="caption">{status}</p>}
      </aside>
      <div className="assistant-detail" hidden={compact && !detailOpen} tabIndex={-1} aria-label="助手详情">{editor.kind === 'loading' ? <PageLoad error={status} /> : draft && <>
        {blocked && <p role="status" className="blocked-settings">有些设置受本机保护，请在该电脑上编辑。</p>}
        <form id="assistant-editor" onSubmit={event => { event.preventDefault(); void save(); }} onInvalidCapture={event => { const target = event.target; if (target instanceof HTMLElement) { const panel = target.closest<HTMLElement>('[data-tab]'); if (panel?.dataset.tab) setTab(panel.dataset.tab); } }}>
          <fieldset disabled={busy || blocked}><div className="assistant-identity"><AssistantAvatar appearance={appearanceOf(draft)} name={draft.name || '新建助手'} description={draft.description} /><div><h2>{draft.name.trim() || '新建助手'} {current?.archived && <Badge variant="secondary">已归档</Badge>}</h2>{(() => { const meta = [draft.description.trim(), customModelLabel(draft.model), draft.memoryScope === 'isolated' ? '私有记忆' : ''].filter(Boolean).join(' · '); return meta ? <p className="caption">{meta}</p> : null; })()}</div>{current && !current.archived && <Button variant="outline" nativeButton={false} render={<a className="chat-link" href={`/workbench?assistant=${encodeURIComponent(current.id + '@' + current.revision)}`} onClick={event => { if (!allowLeave(true)) event.preventDefault(); }} />}><KadaIcon name="new" size={18} />开始对话</Button>}</div>
          <Tabs value={tab} onValueChange={value => { if (typeof value === 'string') setTab(value); }}><TabsList variant="line" className="assistant-tabs" aria-label="助手设置分栏">{[['basics', '基础与指令'], ['model', '模型与能力'], ['appearance', '外观'], ['manage', '启动与管理']].map(([value, label]) => <TabsTrigger value={value} key={value}>{label}</TabsTrigger>)}</TabsList>
            <TabsContent value="basics" keepMounted data-tab="basics" className="assistant-tab-panel"><div className="form-field"><label htmlFor="assistant-name">名称</label><Input id="assistant-name" maxLength={80} required value={draft.name} onChange={event => patch({ name: event.target.value })} /></div><div className="form-field"><label htmlFor="assistant-description">说明</label><Textarea id="assistant-description" rows={2} maxLength={1000} placeholder="助手的用途" value={draft.description} onChange={event => patch({ description: event.target.value })} /></div><div className="form-field"><label htmlFor="assistant-instructions">指令</label><Textarea id="assistant-instructions" rows={8} maxLength={16000} required placeholder="工作方式、输出格式和限制" value={draft.instructions} onChange={event => patch({ instructions: event.target.value })} /></div></TabsContent>
            <TabsContent value="model" keepMounted data-tab="model" className="assistant-tab-panel"><SettingsSection title="模型与推理"><SettingRow label="模型" description="留空沿用项目模型" htmlFor="assistant-model"><div className="model-control">{(selectableModels.length > 5 || modelQuery.trim().length > 0) && <ListSearchInput query={modelQuery} setQuery={setModelQuery} label="搜索模型" placeholder="搜索模型或供应商" />}<select id="assistant-model" value={selectedKey} onChange={event => { const model = data.models.find(item => modelKey(item) === event.target.value); patch({ model: model ? { provider: model.provider, modelId: model.modelId } : null }); }}><option value="">使用项目默认模型</option>{models.map(model => <option key={modelKey(model)} value={modelKey(model)}>{modelLabel(model)}{!isPreviewModel(model) && ` · ${model.providerName ?? model.provider}`}</option>)}{draft.model && !models.some(model => modelKey(model) === selectedKey) && <option value={modelKey(draft.model)}>{modelLabel(draft.model)} · 当前目录不可用</option>}</select>{(selectableModels.length > 5 || modelQuery.trim().length > 0) && <small className="caption" role="status">{models.length} 个模型</small>}</div></SettingRow><SettingRow label="推理级别" description="控制思考深度" htmlFor="thinking-level"><select id="thinking-level" value={draft.thinkingLevel} onChange={event => patch({ thinkingLevel: event.target.value })}><option value="">使用 Pi 默认</option>{levels.map(level => <option key={level}>{level}</option>)}{draft.thinkingLevel && !levels.includes(draft.thinkingLevel) && <option value={draft.thinkingLevel}>{draft.thinkingLevel}（当前模型不支持）</option>}</select></SettingRow></SettingsSection>
              <SettingsSection title="能力与工作范围"><SettingRow label="默认浏览器" description="网页任务优先使用此登录资料" htmlFor="browser-profile"><select id="browser-profile" value={draft.browserProfile} onChange={event => patch({ browserProfile: event.target.value })}><option value="">使用默认浏览器</option>{data.browserProfiles.map(profile => <option key={profile.name} value={profile.name}>{profile.name}{profile.connected ? '' : '（未连接）'}</option>)}{draft.browserProfile && !data.browserProfiles.some(profile => profile.name === draft.browserProfile) && <option value={draft.browserProfile}>{draft.browserProfile}（暂不可用）</option>}</select></SettingRow><SettingRow label="记忆范围" description="共享项目记忆或单独保存" htmlFor="memory-scope"><select id="memory-scope" value={draft.memoryScope} onChange={event => patch({ memoryScope: event.target.value === 'isolated' ? 'isolated' : 'shared' })}><option value="shared">共享项目记忆</option><option value="isolated">此助手的私有记忆</option></select></SettingRow><SettingRow label="Skills" description="可固定技能版本" htmlFor="skill-mode"><select id="skill-mode" value={draft.skills === null ? 'project' : 'assigned'} onChange={event => patch({ skills: event.target.value === 'project' ? null : [] })}><option value="project">项目默认</option><option value="assigned">选择固定版本</option></select></SettingRow>{draft.skills !== null && <SettingRow label="固定的 Skills" description="可多选" htmlFor="assistant-skills"><select id="assistant-skills" multiple size={5} value={draft.skills.map(skillKey)} onChange={event => patch({ skills: Array.from(event.target.selectedOptions).flatMap(option => { const skill = availableSkills.find(item => skillKey(item) === option.value); return skill ? [{ name: skill.name, version: skill.version }] : []; }) })}>{availableSkills.map(skill => <option key={skillKey(skill)} value={skillKey(skill)}>{skill.name} · {skill.version.slice(0, 12)}{skill.unavailable ? '（暂不可用）' : ''}</option>)}</select></SettingRow>}<div className="form-field tools-field"><label htmlFor="assistant-tools">允许的工具</label><Textarea id="assistant-tools" spellCheck={false} rows={3} value={draft.tools} onChange={event => patch({ tools: event.target.value })} /><p className="caption">每行一个工具名</p></div></SettingsSection>
            </TabsContent>
            <TabsContent value="appearance" keepMounted data-tab="appearance" className="assistant-tab-panel"><SettingsSection title="头像与形象"><div className="appearance-toolbar"><span className="caption">自定义助手的外观</span><Button variant="outline" onClick={() => patch({ color: '', expression: '', body: '', avatar: null, crop: 'circle' })}>恢复默认外观</Button></div><div className="avatar-preview-row"><AssistantAvatar large appearance={appearanceOf(draft)} name={draft.name || '助手'} description={draft.description} /><div><div className="avatar-actions"><Button variant="outline" onClick={() => fileInput.current?.click()}><Upload />上传头像</Button><Button variant="destructive" disabled={!draft.avatar} onClick={() => patch({ avatar: null })}>移除头像</Button></div><p className="caption">PNG、JPEG 或 WebP，最多 64 KiB</p><input ref={fileInput} id="appearance-file" type="file" accept="image/png,image/jpeg,image/webp" aria-label="上传助手头像" hidden onChange={event => void upload(event)} /></div></div><div className="form-field"><label>头像裁剪</label><SegmentedControl label="头像裁剪" value={draft.crop} onChange={crop => patch({ crop })} disabled={busy || blocked} options={[{ value: 'circle', label: '圆形' }, { value: 'rounded', label: '圆角' }, { value: 'square', label: '方形' }]} /></div><div className="form-field"><label>主题色</label><div className="appearance-swatches" role="group" aria-label="主题色">{['', ...colors].map(color => <button key={color} type="button" aria-label={color || '使用默认外观'} title={color || '使用默认外观'} aria-pressed={draft.color === color} style={{ backgroundColor: color ? `var(--appearance-${color})` : 'var(--panel)' }} onClick={() => patch({ color })}>{!color && '↺'}</button>)}</div></div><div className="appearance-fields"><div className="form-field"><label htmlFor="appearance-expression">形象表情</label><Input id="appearance-expression" maxLength={80} placeholder="默认" value={draft.expression} onChange={event => patch({ expression: event.target.value })} /></div><div className="form-field"><label htmlFor="appearance-body">形象身体</label><Input id="appearance-body" maxLength={40} placeholder="默认" value={draft.body} onChange={event => patch({ body: event.target.value })} /></div></div></SettingsSection></TabsContent>
            <TabsContent value="manage" keepMounted data-tab="manage" className="assistant-tab-panel">{current ? <>{!current.archived && <SettingsSection title="终端启动"><div className="form-field"><label htmlFor="assistant-command">{data.windows ? '在 Kada 目录的 PowerShell 中运行' : '在 Kada 目录运行'}</label><p className="caption">直接从终端以当前助手身份启动交互会话。</p><div className="launch-command"><Input id="assistant-command" readOnly value={command} /><CopyActionButton text={command} /></div></div></SettingsSection>}<SettingsSection title="归档状态"><SettingRow label="归档此助手" description="新对话中隐藏，保留历史记录" htmlFor="assistant-archived"><Switch id="assistant-archived" checked={draft.archived} onCheckedChange={archived => patch({ archived })} /></SettingRow></SettingsSection></> : <p className="caption">保存助手后可获取启动命令并管理归档状态。</p>}</TabsContent>
          </Tabs></fieldset>
        </form>{!blocked && <UnsavedFooterBar dirty={dirty} busy={busy && dirty} status={status} form="assistant-editor" />}
      </>}</div>
    </div>}
  </div>;
}
