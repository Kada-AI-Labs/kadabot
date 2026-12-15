import { useRef, useState } from 'react';
import { Bell, ChevronDown, Heart, MoreHorizontal, Plus, Sparkles, Sun, X } from 'lucide-react';
import { toast } from 'sonner';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Popover } from '@base-ui/react/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { feed, request, thread as loadThread } from './api';
import type { DirectoryPayload, FeedSettings, PreviewTarget } from './types';
import { statusLabels } from './types';
import { Prose } from './Prose';
import { isQuietSystemBrief } from './view-state';
import { AsyncButton, ErrorState, FileIcon, Fold, LoadingState, useResource, when } from './shared';
import { CollectionStart } from './CollectionStart';

export function FeedView({ directory, onOpen, onPrompt, onPreview, refreshDirectory }: {
  directory: DirectoryPayload;
  onOpen: (id: string) => void;
  onPrompt: (text: string) => void;
  onPreview: (target: PreviewTarget) => void;
  refreshDirectory: () => Promise<unknown>;
}) {
  const { data, error, reload } = useResource(feed), [settings, setSettings] = useState<FeedSettings>();
  const preferencesTrigger = useRef<HTMLButtonElement>(null);
  const [briefEnabled, setBriefEnabled] = useState(directory.brief.enabled),
    [morning, setMorning] = useState(directory.brief.settings?.morning ?? '08:00'),
    [zone, setZone] = useState(directory.brief.settings?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
  if (error) return <ErrorState error={error} />;
  if (!data) return <LoadingState />;
  const preferences = settings ?? data.settings;
  const unreadThreads = [...new Set(directory.inbox.flatMap(item => item.taskId && !item.readAt ? [item.taskId] : []))];
  const briefRows = directory.brief.enabled ? directory.brief.card?.rows ?? [] : [];
  const posts = data.posts.filter(post => !isQuietSystemBrief(post));
  const empty = !posts.length && !unreadThreads.length && !briefRows.length;
  return <div className="native-view native-feed-view" data-testid="feed-view" data-empty={empty}>
    <SettingsPageHeader title="动态" action={<>
    <Popover.Root onOpenChange={open => {
      if (!open) return;
      setSettings(data.settings);
      setBriefEnabled(directory.brief.enabled);
      setMorning(directory.brief.settings?.morning ?? '08:00');
      setZone(directory.brief.settings?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
    }}>
      <Popover.Trigger ref={preferencesTrigger} render={<Button variant="ghost" className="native-feed-preferences" />}
        aria-label="动态偏好" title="动态偏好" data-enabled={directory.brief.enabled}>
        <span className="native-status-dot" aria-hidden="true" />
        {directory.brief.enabled ? `每日简报 ${directory.brief.settings?.morning ?? '08:00'}` : '简报偏好'}
        <ChevronDown aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={8} collisionPadding={16} className="native-popover-positioner">
        <Popover.Popup className="native-popover native-feed-popup grid w-[min(360px,calc(100vw-32px))] gap-4 p-5">
          <Popover.Title className="text-sm font-semibold">动态偏好</Popover.Title>
          <label className="native-switch-field">自动生成动态<Switch aria-label="自动生成动态" checked={preferences.enabled} onCheckedChange={enabled => setSettings({ ...preferences, enabled })} /></label>
          <label className="native-field">关注内容<Textarea rows={3} maxLength={1000} value={preferences.instructions} onChange={event => setSettings({ ...preferences, instructions: event.target.value })} /></label>
          <label className="native-field">时间<Input type="time" value={preferences.scheduleTime} onChange={event => setSettings({ ...preferences, scheduleTime: event.target.value })} /></label>
          <label className="native-field">时区<Input value={preferences.timeZone} onChange={event => setSettings({ ...preferences, timeZone: event.target.value })} /></label>
          <AsyncButton action={async () => { await request('/feed/settings', { enabled: preferences.enabled, instructions: preferences.instructions, scheduleTime: preferences.scheduleTime, timeZone: preferences.timeZone }); await reload(); }}>保存偏好</AsyncButton>
          <Fold label="每日简报设置">
            <div className="grid gap-3 pt-3">
              <label className="native-switch-field">启用每日简报<Switch aria-label="启用每日简报" checked={briefEnabled} onCheckedChange={setBriefEnabled} /></label>
              <label className="native-field">简报推送时间<Input type="time" value={morning} onChange={event => setMorning(event.target.value)} /></label>
              <label className="native-field">简报时区<Input value={zone} onChange={event => setZone(event.target.value)} /></label>
              <AsyncButton variant="outline" action={async () => { await request('/brief/settings', { enabled: briefEnabled, morning, timeZone: zone }); await refreshDirectory(); }}>保存简报设置</AsyncButton>
            </div>
          </Fold>
        </Popover.Popup>
      </Popover.Positioner></Popover.Portal>
    </Popover.Root>
    <AsyncButton variant="outline" className="native-feed-generate" title="生成今日动态" action={async () => {
      await request('/feed/generate', {});
      const updated = await reload();
      if (updated.posts.every(isQuietSystemBrief)) toast.info('暂无新的定时产出或交付');
      else toast.success('动态已更新');
    }}><Sparkles aria-hidden="true" />生成动态</AsyncButton>
    </>} />
    {unreadThreads.length > 0 && <section className="native-feed-notices" aria-label="未读通知">
      <h2><Bell size={15} />未读通知</h2>
      {unreadThreads.map(taskId => <Button key={taskId} variant="ghost" onClick={() => onOpen(taskId)}><span className="native-status-dot" aria-hidden="true" /><span>{directory.threads.find(thread => thread.id === taskId)?.title ?? '任务有新进展'}</span></Button>)}
    </section>}
    {briefRows.length > 0 && <section className="native-feed-brief" aria-label="今日简报"><h2><Sun size={17} />今日简报</h2>
      {briefRows.map(row => <div className="native-feed-brief-row" key={row.key}>
        {row.taskId ? <Button variant="ghost" onClick={() => onOpen(row.taskId!)}><span>{row.title}</span><small>{statusLabels[row.detail] ?? row.detail.replace(/ · normal$/, ' · 普通')}</small></Button> : <p>{row.title}<small>{row.detail}</small></p>}
        <AsyncButton variant="ghost" size="icon-sm" aria-label={'忽略 ' + row.title} action={async () => { await request('/brief/dismiss', { key: row.key }); await refreshDirectory(); }}><X /></AsyncButton>
      </div>)}
    </section>}
    {empty && <CollectionStart icon="inbox" title="暂时没有新动态" description="在这里查看工作进展和每日简报。"
      action={<Button className="native-primary" onClick={() => onPrompt('我想推进一件事，请先帮我梳理目标和下一步。')}><Plus />开始会话</Button>}
      heading="安排今天的工作" cards={[
        { icon: 'tasks', title: '整理今日重点', description: '选出最重要的三件事',
          onClick: () => onPrompt('请根据我提供的待办，按截止时间和影响范围选出今天最重要的三件事。') },
        { icon: 'dashboard', title: '回顾项目进度', description: '汇总进展和风险',
          onClick: () => onPrompt('请根据当前项目的记录整理进展，列出已完成事项、风险和需要我决定的问题。') },
        { icon: 'settings', title: '设置每日简报', description: '选择推送时间和时区',
          onClick: () => preferencesTrigger.current?.click() },
      ]} />}
    {posts.map(post => <article key={post.id} className="native-feed-post" data-testid="feed-post">
      <span className="native-post-symbol" aria-hidden="true">{post.emoji ?? <KadaIcon name="inbox" size={26} />}</span>
      <div className="native-feed-post-content">
        <div className="native-feed-post-heading">
          <h2>{post.title}</h2><time dateTime={new Date(post.createdAt).toISOString()}>{when(post.createdAt)}</time>
          <Popover.Root><Popover.Trigger render={<Button variant="ghost" size="icon-sm" />} aria-label={post.title + '的更多操作'}><MoreHorizontal /></Popover.Trigger>
            <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={6} className="native-popover-positioner"><Popover.Popup className="native-popover native-tools-menu">
              <AsyncButton variant="ghost" className="native-menu-action" action={async () => { await request(`/feed/posts/${post.day}/${post.index}/dismiss`, {}); await reload(); }}>忽略这条动态</AsyncButton>
            </Popover.Popup></Popover.Positioner></Popover.Portal>
          </Popover.Root>
        </div>
        <Prose text={post.summary} className="native-feed-summary" />
        {post.artifact && <AsyncButton variant="outline" className="native-feed-attachment" action={async () => {
          const artifact = post.artifact!;
          const source = await loadThread(artifact.taskId);
          const file = source.files.find(file => file.index === artifact.index && file.name === artifact.name && file.sha256 === artifact.sha256);
          if (!file || file.state !== 'verified') throw new Error('交付文件已变化，请从来源会话查看当前文件。');
          onPreview({ threadId: source.id, file });
        }}><FileIcon name={post.artifact.name} /><span>{post.artifact.name.split(/[\\/]/).at(-1)}</span></AsyncButton>}
        {post.sourceLabel && <p className="native-feed-origin">{post.sourceUrl ? <a href={post.sourceUrl} target="_blank" rel="noreferrer">{post.sourceLabel}</a> : post.sourceLabel}</p>}
        <div className="native-feed-post-actions">
          <AsyncButton variant="ghost" size="icon-sm" aria-pressed={post.liked} aria-label={post.liked ? '取消喜欢' : '喜欢'} action={async () => { await request(`/feed/posts/${post.day}/${post.index}/like`, {}); await reload(); }}><Heart className={post.liked ? 'fill-current' : ''} /></AsyncButton>
          <Button variant="ghost" onClick={() => post.taskId ? onOpen(post.taskId) : onPrompt(post.prompt ?? '继续讨论：' + post.title)}><KadaIcon name="new" size={18} />讨论</Button>
        </div>
      </div>
    </article>)}
  </div>;
}
