import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { PersonaEditor, toneLabels } from './PersonaEditor';
import { Prose } from './Prose';
import { ArrowLeft, ArrowUpRight, CalendarClock, CheckCircle2, ChevronRight, ExternalLink, FileText, Fingerprint, Globe, List, Pencil, ShieldCheck, X } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { StreamStatus } from '@/lib/chat-stream';
import { message } from '@/lib/api';
import { fileIdentity, previewFile, request, routines, threadPath } from './api';
import { scheduleSummary, scheduleTitle } from './schedule-display';
import type { DirectoryPayload, FilePreview, FollowUpRule, PreviewTarget, ReportPayload, ThreadDetail, ThreadSummary } from './types';
import { statusLabels } from './types';
import { animateCompanionFlight, AsyncButton, CompanionAvatar, CopyButton, ErrorState, FileIcon, Fold, LoadingState, resolveCompanionMood, useMedia, when } from './shared';

const approvalStatusLabels: Record<string, string> = { pending: '待批准', allowed: '已批准', denied: '已拒绝', dispatching: '执行中', completed: '已完成', uncertain: '结果待核对', expired: '已过期', stale: '已失效' };

type InspectorProps = {
  open: boolean;
  avatarRef?: RefObject<HTMLButtonElement | null>;
  consumeFlightRect?: () => DOMRect | null;
  onClose: () => void;
  task?: ThreadDetail;
  directory?: DirectoryPayload;
  streamStatus: StreamStatus;
  scheduleRevision: number;
  target?: PreviewTarget;
  onPreview: (target: PreviewTarget) => void;
  onReport: (report: ReportPayload, target: PreviewTarget) => void;
  onSchedule: (rule?: FollowUpRule) => void;
  onOpenThread: (id: string) => void;
  onSettings: (key: 'model' | 'memory') => Promise<void>;
  tab?: string;
  onTabChange: (tab: string) => void;
  onFollowups: () => void;
  name?: string;
  onProfileSaved: (value: DirectoryPayload['preferences']) => void;
};

// The narrow-screen dialog can mount its portal after the drawer's own layout effect.
function InspectorAvatar({ name = 'Kada', task, avatarRef, consumeFlightRect }: Pick<
  InspectorProps, 'name' | 'task' | 'avatarRef' | 'consumeFlightRect'
>) {
  useLayoutEffect(() => {
    const flight = animateCompanionFlight(avatarRef?.current, consumeFlightRect?.(), 360);
    return () => flight?.cancel();
  }, [avatarRef, consumeFlightRect]);
  return <CompanionAvatar name={name} state={resolveCompanionMood({ task })} interactive avatarRef={avatarRef} />;
}

export function InspectorDrawer({ open, avatarRef, consumeFlightRect, onClose, task, directory, streamStatus, scheduleRevision, target, onPreview, onReport, onSchedule, onOpenThread, onSettings, onProfileSaved, tab = 'activity', onTabChange, onFollowups, name = 'Kada' }: InspectorProps) {
  const [editing, setEditing] = useState(false);
  const profile = directory?.preferences.profile;
  const editable = !!directory && !task?.assistant;
  const docked = useMedia('(min-width: 1280px)');
  useEffect(() => {
    if (!open || !editable) setEditing(false);
  }, [open, editable]);
  const primaryTab = tab === 'approvals' || tab === 'profile' ? tab : 'activity';
  const previewing = tab === 'preview' && target;
  const pending = task?.approvals.some(item => item.status === 'pending' && !item.decision);
  const connectionLabel = task?.archived ? '已归档' : streamStatus === 'reconnecting' ? '重新连接中'
    : pending ? '等待你批准' : task ? statusLabels[task.status] ?? task.status : '新会话';
  const content = <div className="native-inspector flex h-full min-h-0 flex-col" data-testid="inspector-drawer">
    <header className="native-profile-header">
      <Button variant="ghost" size="icon" className="native-profile-close" aria-label="关闭检查器" onClick={onClose}><X /></Button>
      <div className="native-profile-portrait">
        <InspectorAvatar name={name} task={task} avatarRef={avatarRef} consumeFlightRect={consumeFlightRect} />
        {editable && <Button variant="ghost" size="icon" className="native-profile-edit" aria-label="编辑人设"
          onClick={() => { onTabChange('profile'); setEditing(true); }}><Pencil /></Button>}
      </div>
      <h2>{name}</h2>
      <p className="native-profile-connection" data-connected={Boolean(task && streamStatus === 'healthy' && !task.archived)} role="status">
        <span className="native-status-dot" aria-hidden="true" />{connectionLabel}
      </p>
    </header>
    <Tabs value={primaryTab} onValueChange={value => onTabChange(String(value))} className="min-h-0 flex-1 flex-col! gap-0!">
      <TabsList className="native-profile-tabs">
        <TabsTrigger value="activity" aria-label="任务与记录" title="任务与记录"><List /><span className="sr-only">任务与记录</span></TabsTrigger>
        <TabsTrigger value="approvals" aria-label="批准记录" title="批准记录"><ShieldCheck /><span className="sr-only">批准记录</span></TabsTrigger>
        <TabsTrigger value="profile" aria-label="个人资料" title="个人资料"><Fingerprint /><span className="sr-only">个人资料</span></TabsTrigger>
      </TabsList>
      <TabsContent value="activity" className="min-h-0 flex-1 overflow-y-auto">
        {previewing || tab === 'sources' ? <>
          <div className="native-inspector-detail-heading"><Button variant="ghost" size="icon-sm" aria-label="返回任务与记录" onClick={() => onTabChange('activity')}><ArrowLeft /></Button><h3>{previewing ? '交付预览' : '文件与来源'}</h3></div>
          {previewing ? <InspectorPreview key={JSON.stringify([previewing.threadId, previewing.file.index, fileIdentity(previewing.file)])} target={previewing} onReport={onReport} /> : <>
            {task?.files.map(file => <Button key={(file.deliveryId ?? '') + ':' + file.index} variant="ghost" className="native-profile-row" disabled={file.state !== 'verified'} onClick={() => { onPreview({ threadId: task.id, file }); onTabChange('preview'); }}>
              <span className="native-profile-row-icon"><FileIcon name={file.name} /></span><span className="native-profile-row-copy"><strong>{file.name.split(/[\\/]/).at(-1)}</strong><span>{file.state === 'verified' ? '已核验' : file.state === 'changed' ? '已变化' : '不可用'}</span></span><ChevronRight className="size-3.5" />
            </Button>)}
            {!task?.files.length && <p className="native-profile-empty">当前会话还没有交付文件。</p>}
            {task?.delivery?.verification && <Fold label="交付核验记录" className="native-profile-group mt-5"><p className="native-profile-note whitespace-pre-wrap">{task.delivery.verification}</p></Fold>}
          </>}
        </> : <InspectorActivity directory={directory} task={task} revision={scheduleRevision} onOpenThread={onOpenThread} onFollowups={onFollowups} onSchedule={onSchedule} onFiles={() => onTabChange('sources')} />}
      </TabsContent>
      <TabsContent value="approvals" className="min-h-0 flex-1 overflow-y-auto">
        <h3 className="native-profile-section-title">批准记录</h3>
        <p className="native-profile-note mb-4">当前会话</p>
        {task?.approvals.map(approval => <div key={approval.id} className="native-approval-record" data-testid="approval-record">
          <span className="native-profile-row-icon"><Globe /></span>
          <div className="min-w-0 flex-1">
            <Fold label={<span className="native-approval-record-title">{approval.source?.name ?? approval.connection}</span>}>
              <p className="native-profile-note mb-2">工具 · {approval.tool}</p>
              <pre className="native-code max-h-52 overflow-auto rounded-lg p-3 text-xs leading-6 whitespace-pre-wrap break-words">{JSON.stringify(approval.arguments, null, 2)}</pre>
              {approval.result && <p className="native-profile-note mt-2 whitespace-pre-wrap">{approval.result}</p>}
              {approval.status === 'pending' && !approval.decision && <Button variant="outline" className="mt-3" onClick={onClose}>回到会话处理</Button>}
            </Fold>
            <p className="native-profile-note">{approval.tool}</p>
            <p className="native-profile-note">{approvalStatusLabels[approval.status] ?? approval.status}{approval.createdAt ? ' · ' + when(approval.createdAt) : ''}</p>
          </div>
        </div>)}
        {!task?.approvals.length && <p className="native-profile-empty">当前会话还没有批准记录。需要批准的操作会继续在聊天中确认。</p>}
      </TabsContent>
      <TabsContent value="profile" className="min-h-0 flex-1 overflow-y-auto">
        {editable && <div className="native-personal-summary">
          <strong>{name}</strong>
          <Button variant="ghost" onClick={() => setEditing(true)}><Pencil />编辑</Button>
        </div>}
        <div className="native-personal-entries">
          {editable && <Button variant="ghost" className="native-personal-entry" data-kind="persona" onClick={() => setEditing(true)}>
            <strong>人设</strong><span>{toneLabels[profile?.tone ?? 'natural']} · 说话风格</span><small>个性偏好 <Pencil /></small>
          </Button>}
          <AsyncButton variant="ghost" className="native-personal-entry" data-kind="memory" action={() => onSettings('memory')}>
            <strong>记忆</strong><span>长期记忆</span><small>管理记忆 <ArrowUpRight /></small>
          </AsyncButton>
        </div>
        <AsyncButton variant="ghost" className="native-profile-row native-model-link" action={() => onSettings('model')}>
          <KadaIcon name="model" size={18} monochrome />模型与用量<ChevronRight className="ml-auto" />
        </AsyncButton>
      </TabsContent>
    </Tabs>
    {editing && editable && <PersonaEditor profile={profile} onSaved={onProfileSaved} onClose={() => setEditing(false)} />}
  </div>;
  if (!open) return null;
  if (docked) return <aside className="native-inspector-dock h-full shrink-0 border-l bg-background">{content}</aside>;
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}><DialogContent showCloseButton={false} className="native-inspector-sheet right-0! left-auto! flex! w-[min(420px,100%)]! max-w-full! translate-x-0! translate-y-0! flex-col! gap-0! rounded-r-none! p-0!">
    <DialogTitle className="sr-only">任务与助手详情</DialogTitle><DialogDescription className="sr-only">查看日程、会话记录、批准记录、个人资料和交付文件</DialogDescription>{content}
  </DialogContent></Dialog>;
}

function InspectorActivity({ directory, task, revision, onOpenThread, onFollowups, onSchedule, onFiles }: Pick<InspectorProps, 'directory' | 'task' | 'onOpenThread' | 'onFollowups' | 'onSchedule'> & { revision: number; onFiles: () => void }) {
  const [rules, setRules] = useState<FollowUpRule[]>(), [error, setError] = useState('');
  const scheduleKey = task?.followUp?.routines.map(row => [row.id, row.revision, row.status, row.nextRunAt].join(':')).join('|');
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setRules(undefined);
    void routines(controller.signal).then(value => { if (!controller.signal.aborted) setRules(value.routines); }).catch(error => { if (!controller.signal.aborted) setError(message(error)); });
    return () => controller.abort();
  }, [revision, scheduleKey, task?.id]);
  const scheduled = rules?.filter(rule => rule.status === 'scheduled' || rule.status === 'paused') ?? [];
  const today = new Date(), yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const groups: { title: string; rows: ThreadSummary[] }[] = [
    { title: '今天', rows: [] }, { title: '昨天', rows: [] }, { title: '更早', rows: [] },
  ];
  for (const row of [...(directory?.threads ?? [])].sort((a, b) => b.createdAt - a.createdAt)) {
    const date = new Date(row.createdAt).toDateString();
    groups[date === today.toDateString() ? 0 : date === yesterday.toDateString() ? 1 : 2]!.rows.push(row);
  }
  return <>
    <Fold label={<span className="flex-1 text-left">{rules ? scheduled.length + ' 项预定任务' : '预定任务'}</span>} defaultOpen className="native-profile-group">
      <p className="native-profile-note mb-3">当前工作区</p>
      {error ? <ErrorState error={error} /> : !rules ? <LoadingState /> : scheduled.length ? scheduled.slice(0, 3).map(rule => <Button key={rule.id} variant="ghost" className="native-profile-row" onClick={() => onOpenThread(rule.sourceId ?? rule.reportTo)}>
        <span className="native-profile-row-icon"><CalendarClock /></span><span className="native-profile-row-copy"><strong>{scheduleTitle(rule)}</strong><span>{scheduleSummary(rule)}</span></span>
      </Button>) : <p className="native-profile-note py-3">还没有预定任务。</p>}
      <div className="native-profile-group-actions"><Button variant="ghost" onClick={onFollowups}>查看所有预定任务</Button>{task?.followUp && <Button variant="ghost" onClick={() => onSchedule()}>设置定时</Button>}</div>
    </Fold>
    {task?.files.length ? <Fold label={<span className="flex-1 text-left">交付文件 <span className="tabular-nums">{task.files.length}</span></span>} className="native-profile-group">
      <Button variant="ghost" className="native-profile-row" onClick={onFiles}><span className="native-profile-row-icon"><FileText /></span><span className="native-profile-row-copy"><strong>查看文件与来源</strong><span>{task.files.length} 个文件</span></span><ChevronRight className="size-3.5" /></Button>
    </Fold> : null}
    {groups.filter(group => group.rows.length).map(group => <Fold key={group.title} label={<span className="flex-1 text-left">{group.title}</span>} defaultOpen className="native-profile-group">
      {group.rows.map(row => <Button key={row.id} variant="ghost" className="native-profile-row" onClick={() => onOpenThread(row.id)}>
        <span className="native-profile-row-icon">{['completed', 'answered'].includes(row.status) ? <CheckCircle2 /> : <KadaIcon name="new" size={18} />}</span><span className="native-profile-row-copy"><strong>{row.title}</strong>{row.summary && <span className="line-clamp-2">{row.summary}</span>}<span>{statusLabels[row.status] ?? row.status} · {when(row.createdAt)}</span></span>
      </Button>)}
    </Fold>)}
    {!directory?.threads.length && <p className="native-profile-empty">开始聊天后，记录会出现在这里。</p>}
  </>;
}

function InspectorPreview({ target, onReport }: { target: PreviewTarget; onReport: InspectorProps['onReport'] }) {
  const [preview, setPreview] = useState<FilePreview>(), [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    void previewFile(target.threadId, target.file, controller.signal).then(value => {
      if (!controller.signal.aborted) setPreview(value);
    }).catch(error => { if (!controller.signal.aborted) setError(message(error)); });
    return () => controller.abort();
  }, [target]);
  if (error) return <ErrorState error={error} />;
  if (!preview) return <LoadingState />;
  return <>
    {preview.kind === 'text' && <><div className="mb-2 flex justify-end"><CopyButton text={preview.text} label="复制文件内容" /></div><pre className="native-code max-w-full overflow-auto rounded-xl p-3 text-xs leading-6 whitespace-pre-wrap break-words" data-testid="quicklook-text">{preview.text}</pre></>}
    {preview.kind === 'page' && <iframe className="h-[60vh] w-full rounded-xl border bg-white" title={target.file.name} src={preview.url} sandbox="allow-scripts" referrerPolicy="no-referrer" />}
    {preview.kind === 'report' && <div className="native-report-preview" data-testid="report-quicklook">
      <h3 className="text-base font-semibold">{preview.report.title}</h3>
      <Prose text={preview.report.summary} />
      <p className="text-xs text-muted-foreground">{preview.report.sections.length} 个章节 · {preview.sources.length} 个来源</p>
      <Button className="native-primary" onClick={() => onReport(preview, target)}>阅读完整报告<ArrowUpRight /></Button>
    </div>}
    {preview.kind === 'file' && <p className="py-8 text-sm text-muted-foreground">请使用本机应用查看此文件。</p>}
    <AsyncButton variant="outline" className="mt-5" action={() => request(threadPath(target.threadId) + '/files/' + target.file.index + '/open', fileIdentity(target.file))}><ExternalLink className="size-3.5" />打开原文件</AsyncButton>
  </>;
}
