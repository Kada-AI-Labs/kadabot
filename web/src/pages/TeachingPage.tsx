// Port of Kada's original Rakazo/Apache-2.0 teaching flow. Native takeover, frame IDs and Skill save are unchanged.
import { useEffect, useRef, useState } from 'react';
import { ListChecks, MonitorCheck, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { CopyActionButton, GuidedEmptyCanvas, PageLoad, SettingsDestination, SettingsGuideCard, SettingsGuideGrid, SettingsEmptyState, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { SettingsFilterSelect } from '@/components/settings/SettingsFilterSelect';
import { useProject, useUnsavedChanges } from '@/components/settings/SettingsShell';
import { api, message, useRouteState } from '@/lib/api';
import '@/components/settings/automation.css';
import './teaching.css';

type Profile = { profile: string | null; driver: string; title: string };
type Item = { id: string; project: string; name: string; goal: string; status: 'recording' | 'draft' | 'saved'; expiresAt: number; savedPath?: string; savedVersion?: string; releasePending?: boolean; events: unknown[]; playbook?: { steps: string[]; whenToUse: string; inputs: string[]; howToCheck: string; whatToReturn: string; approvalBoundaries: string; failureHandling: string } };
type State = { profiles: Profile[]; items: Item[] };
type Frame = { id: string; mimeType: string; data: string; width: number; height: number };
export default function TeachingPage() {
  const { data, error, reload } = useRouteState<State>('teaching');
  return data ? <Teaching data={data} reload={reload} /> : <div className="settings-page reading-page"><SettingsPageHeader title="示范教助手" /><PageLoad error={error} /></div>;
}
function Teaching({ data, reload }: { data: State; reload: () => Promise<State> }) {
  const [creating, setCreating] = useState(false), [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false), [status, setStatus] = useState(''), [selectedId, setSelectedId] = useState(''), [query, setQuery] = useState(''), [filter, setFilter] = useState('all');
  const [sensitive, setSensitive] = useState(true), [enter, setEnter] = useState(false), [text, setText] = useState(''), [keys, setKeys] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null), frame = useRef<Frame | undefined>(undefined), screenVersion = useRef(0), running = useRef(false), alive = useRef(true), pendingStart = useRef<{ fingerprint: string; id: string } | undefined>(undefined);
  const current = data.items.find(row => row.status === 'recording'), active = useRef(current); active.current = current;
  const items = data.items.filter(row => row.status !== 'recording'), selected = items.find(row => row.id === selectedId);
  const visible = items.filter(row => (filter === 'all' || row.status === filter) && [row.name, row.goal].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  useProject(current?.project || items[0]?.project); useUnsavedChanges(dirty, busy);
  useEffect(() => { alive.current = true; return () => { alive.current = false; screenVersion.current++; frame.current = undefined; }; }, []);
  async function observe() {
    const recording = active.current; if (!recording) return;
    const version = ++screenVersion.current;
    const result = await api<Frame>('teaching', recording.id + '/frame', 'POST', {});
    const bytes = Uint8Array.from(atob(result.data), character => character.charCodeAt(0)), bitmap = await createImageBitmap(new Blob([bytes], { type: result.mimeType }));
    try { const screen = canvas.current; if (!alive.current || version !== screenVersion.current || active.current?.id !== recording.id || !screen) return; screen.width = bitmap.width; screen.height = bitmap.height; screen.getContext('2d')?.drawImage(bitmap, 0, 0); screen.hidden = false; frame.current = result; } finally { bitmap.close(); }
  }
  useEffect(() => { if (current) void observe().catch(error => { if (alive.current) setStatus('画面读取失败：' + message(error)); }); }, [current?.id]);
  async function perform(work: () => Promise<void>) {
    if (running.current) return; running.current = true; setBusy(true); setStatus('');
    try { await work(); } catch (error) { frame.current = undefined; if (alive.current) setStatus(message(error)); }
    finally { try { await observe(); } catch (error) { frame.current = undefined; if (alive.current) setStatus(prior => [prior, '画面读取失败：' + message(error)].filter(Boolean).join(' ')); } running.current = false; if (alive.current) setBusy(false); }
  }
  async function input(value: unknown) {
    const recording = active.current, original = frame.current; if (!recording || !original) throw new Error('等待画面更新后再输入。'); frame.current = undefined;
    const result = await api<{ unknown?: boolean }>('teaching', recording.id + '/input', 'POST', { requestId: crypto.randomUUID(), frameId: original.id, input: value, sensitive });
    if (result.unknown) throw new Error('输入结果未确认。请核对画面，不要重复输入。');
  }
  const [point, setPoint] = useState({ x: 0.5, y: 0.5 });
  const showPrimary = !creating && !current && selected?.status !== 'draft';
  const empty = !items.length && !creating && !current;
  const authorized = data.profiles.length > 0;
  const create = <Button data-primary={showPrimary || undefined} variant={showPrimary ? 'default' : 'outline'} disabled={busy || Boolean(current) || !data.profiles.length} onClick={() => { setCreating(true); setSelectedId(''); }}>新建示范</Button>;
  return <div className={`settings-page automation-page teaching-react ${!items.length ? 'reading-page' : ''}`}>
    <SettingsPageHeader title="示范教助手" description={current ? '正在录制' : undefined} action={!empty && create} />
    <p className="caption automation-status" role="status">{status}</p>
    {items.length > 0 && !authorized && !current && <SettingsEmptyState icon="teaching" title="准备桌面操作权限" description="开启本机桌面驱动后，即可录屏示范并将步骤沉淀为助手技能。" />}
    {creating && !current && <form className="settings-section-card automation-form" onChange={() => setDirty(true)} onSubmit={event => {
      event.preventDefault(); const form = new FormData(event.currentTarget), target = data.profiles.find((_, index) => String(index) === form.get('profile')); if (!target) return;
      const fields = { name: form.get('name'), goal: form.get('goal'), profile: target.profile, driver: target.driver }, fingerprint = JSON.stringify(fields);
      if (pendingStart.current?.fingerprint !== fingerprint) pendingStart.current = { fingerprint, id: crypto.randomUUID() };
      const requestId = pendingStart.current.id;
      void perform(async () => { await api('teaching', 'start', 'POST', { ...fields, requestId }); const next = await reload(); active.current = next.items.find(row => row.status === 'recording'); setCreating(false); setDirty(false); });
    }}><fieldset disabled={busy}><h2>新建桌面示范</h2><label>技能名称<Input name="name" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={64} /></label><label>已有桌面<select name="profile">{data.profiles.map((profile, index) => <option key={profile.driver + profile.profile} value={index}>{profile.title}</option>)}</select></label><label>示范目标<Textarea name="goal" required maxLength={300} /></label><p className="caption">录制过程限时 10 分钟；敏感输入默认开启且不写入步骤。</p><div className="automation-actions"><Button type="button" variant="ghost" onClick={() => { setCreating(false); setDirty(false); }}>取消</Button><Button data-primary="true" type="submit">接管并开始示范</Button></div></fieldset></form>}
    {current && <section className="settings-section-card teaching-session"><header><div><h2>{current.name}</h2><p className="caption">正在录制 · 限时 10 分钟 · 敏感输入不写入步骤</p></div><Button variant="destructive" disabled={busy} onClick={() => void perform(async () => { const id = current.id; await api('teaching', id + '/stop', 'POST', {}); screenVersion.current++; frame.current = undefined; const next = await reload(); active.current = next.items.find(row => row.status === 'recording'); setText(''); setKeys(''); setSelectedId(id); })}>停止录制</Button></header>
      <canvas ref={canvas} hidden role="img" aria-label="桌面画面" onClick={event => { if (busy) return; const box = event.currentTarget.getBoundingClientRect(), value = { x: Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)), y: Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)) }; setPoint(value); void perform(() => input({ kind: 'click', ...value, button: 'left', count: 1 })); }} />
      <div className="setting-row"><div className="row-copy"><label htmlFor="teaching-sensitive">敏感输入</label><p>密码与验证码保持开启；文字与按键不写入步骤。</p></div><Switch id="teaching-sensitive" checked={sensitive} disabled={busy} onCheckedChange={setSensitive} /></div><div className="setting-row"><label htmlFor="teaching-enter">输入后按 Enter</label><Switch id="teaching-enter" checked={enter} disabled={busy} onCheckedChange={setEnter} /></div>
      <label className="teaching-text">文字<Textarea name="text" value={text} disabled={busy} onChange={event => setText(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} /></label><div className="automation-actions"><Button variant="outline" disabled={busy} onClick={() => { const value = text; setText(''); void perform(() => input({ kind: 'type', ...point, text: value, pressEnter: enter })); }}>输入文字</Button>{(['up', 'down'] as const).map(direction => <Button key={direction} variant="outline" disabled={busy} onClick={() => void perform(() => input({ kind: 'scroll', ...point, direction, amount: 3 }))}>{direction === 'up' ? '向上滚动' : '向下滚动'}</Button>)}</div><label className="teaching-text">快捷键<Input name="keys" value={keys} disabled={busy} onChange={event => setKeys(event.target.value)} placeholder="Ctrl+S" autoComplete="off" /></label><Button variant="outline" disabled={busy} onClick={() => { const value = keys; setKeys(''); void perform(() => input({ kind: 'shortcut', keys: value })); }}>发送快捷键</Button>
    </section>}
    {empty && <GuidedEmptyCanvas icon="teaching" title={authorized ? '还没有示范记录' : '准备桌面操作权限'}
      description={authorized ? '在已授权的桌面演示操作' : '开启本机桌面驱动后，即可录屏示范并将步骤沉淀为助手技能。'}
      action={authorized ? create : <SettingsDestination panel="skills">查看技能目录</SettingsDestination>}>
      <SettingsGuideGrid title="从示范到技能">
        <SettingsGuideCard icon={<MonitorCheck />} title="核对桌面权限" description="关闭无关敏感窗口" />
        <SettingsGuideCard icon={<Video />} title="录制 ≤ 10 分钟" description="默认排除敏感输入" />
        <SettingsGuideCard icon={<ListChecks />} title="审阅后再使用" description="核对步骤、输入和审批范围" />
      </SettingsGuideGrid>
    </GuidedEmptyCanvas>}
    {items.length > 0 && <div className="asset-split"><aside className="asset-list" aria-label="示范记录"><ListSearchInput query={query} setQuery={setQuery} label="搜索示范记录" placeholder="搜索示范…" /><SettingsFilterSelect label="筛选示范记录" value={filter} onChange={setFilter} disabled={busy} options={[{ value: 'all', label: '全部记录' }, { value: 'draft', label: '待审阅' }, { value: 'saved', label: '已保存' }]} /><nav>{visible.map(item => <Button className="asset-choice" variant="ghost" key={item.id} aria-current={selectedId === item.id ? 'true' : undefined} disabled={busy} onClick={() => { setSelectedId(item.id); setCreating(false); }}><span><strong>{item.name}</strong><small>{item.playbook?.steps.length || 0} 个步骤 · {item.status === 'saved' ? '已保存' : '草稿待审阅'}</small></span></Button>)}{!visible.length && <p className="caption section-note">没有符合筛选条件的记录</p>}</nav></aside><section className="teaching-detail-react">{!selected ? <SettingsEmptyState icon="teaching" title="选择示范记录" description="查看步骤并保存为助手技能。" /> : <><h2>{selected.name}</h2><p className="caption">{selected.goal}</p>{selected.releasePending && <p className="error">桌面控制权尚未交还，请先确认交还结果。</p>}{selected.playbook && <><ol>{selected.playbook.steps.map((step, index) => <li key={index}>{step}</li>)}</ol><details className="automation-disclosure"><summary>技能草稿详情</summary><dl>{Object.entries({ 使用场景: selected.playbook.whenToUse, 所需输入: selected.playbook.inputs.join('、'), 验证方式: selected.playbook.howToCheck, 交付内容: selected.playbook.whatToReturn, 审批边界: selected.playbook.approvalBoundaries, 失败处理: selected.playbook.failureHandling }).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details></>}{selected.status === 'draft' ? <div className="automation-actions"><p className="caption">保存前请核对录制的步骤。</p><Button data-primary={!current && !creating} variant={current || creating ? 'outline' : 'default'} disabled={busy} onClick={() => void perform(async () => { await api('teaching', selected.id + '/save', 'POST', { requestId: crypto.randomUUID(), confirmed: true }); await reload(); setStatus('已保存为项目技能。'); })}>已审阅，保存</Button></div> : <div className="automation-info"><strong>已保存技能</strong><code>{selected.savedPath} · {selected.savedVersion}</code>{selected.savedPath && <CopyActionButton text={selected.savedPath} copyLabel="复制技能路径" />}</div>}</>}</section></div>}
  </div>;
}
