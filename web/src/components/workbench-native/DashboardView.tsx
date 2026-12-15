import { useRef } from 'react';
import { ChevronRight, CircleDashed, Inbox, ListChecks, PackageCheck, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Button } from '@/components/ui/button';
import { SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { overview } from './api';
import type { PreviewTarget, ThreadSummary } from './types';
import { statusLabels } from './types';
import { ArtifactFileCard } from './ChatInlineCards';
import { ErrorState, LoadingState, useResource, when } from './shared';
import { CollectionStart } from './CollectionStart';
import { hasOverviewActivity } from './view-state';

export function DashboardView({ onOpen, onNew, onPreview, onBoard }: {
  onOpen: (id: string) => void;
  onNew: () => void;
  onPreview: (target: PreviewTarget) => void;
  onBoard: () => void;
}) {
  const { data, error } = useResource(overview);
  const pending = useRef<HTMLElement>(null);
  const running = useRef<HTMLElement>(null);
  const delivered = useRef<HTMLElement>(null);
  if (error) return <ErrorState error={error} />;
  if (!data) return <LoadingState />;
  const active = hasOverviewActivity(data);
  const taskCount = data.counts.open + data.counts.parked + data.counts.done;
  function showSection(section: HTMLElement | null, emptyMessage: string) {
    if (!section) return toast.info(emptyMessage);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'nearest' });
  }
  const metrics = [
    { label: '待我处理', value: data.pending.length, Icon: Inbox, action: () => showSection(pending.current, '目前没有需要你确认的事项') },
    { label: '正在进行', value: data.running.length, Icon: CircleDashed, action: () => showSection(running.current, '目前没有进行中的会话') },
    { label: '待办任务', value: data.counts.open, Icon: ListChecks, action: onBoard },
    { label: '最近交付', value: data.delivered.length, Icon: PackageCheck, action: () => showSection(delivered.current, '最近还没有交付记录') },
  ];
  const list = (title: string, rows: ThreadSummary[], ref: typeof pending) => rows.length > 0 && (
    <section className="native-overview-section" data-group={ref === pending ? 'pending' : 'running'} ref={ref} tabIndex={-1} aria-label={title}>
      <h2 className="native-section-heading">{title}<span>{rows.length}</span></h2>
      {rows.map(row => (
        <Button variant="ghost" key={row.id} className="native-work-row" onClick={() => onOpen(row.id)}>
          <span className="min-w-0 flex-1">
            <strong className="native-row-title">{row.title}</strong>
            {row.summary && <span className="native-row-copy">{row.summary}</span>}
          </span>
          <span className="native-status-text text-xs text-muted-foreground">
            <span className="native-status-dot" aria-hidden="true" />{statusLabels[row.status] ?? row.status}
          </span>
          <ChevronRight className="size-4" />
        </Button>
      ))}
    </section>
  );
  return (
    <div className="native-view native-dashboard-view" data-testid="dashboard-view">
      <SettingsPageHeader title="工作面板" action={<>
        <Button variant="ghost" onClick={onBoard}><KadaIcon name="tasks" size={16} monochrome />任务看板</Button>
        <Button className="native-primary" onClick={onNew}><Plus />新会话</Button>
      </>} />
      <section className="native-metrics" aria-label="任务概况">
        {metrics.map(({ label, value, Icon, action }) => (
          <Button key={label} variant="ghost" className="native-metric" onClick={action}>
            <span><Icon aria-hidden="true" />{label}</span>
            <strong>{value}</strong>
            <ChevronRight aria-hidden="true" />
          </Button>
        ))}
      </section>
      {!active ? (
        <CollectionStart icon="dashboard" title="还没有工作记录" description="在这里查看会话进展和交付成果。"
          action={<Button className="native-primary" onClick={onNew}><Plus />开始会话</Button>}
          heading="从哪里开始" cards={[
            { icon: 'new', title: '讨论目标', description: '梳理问题和下一步', onClick: onNew },
            { icon: 'tasks', title: '查看任务看板', description: '安排优先级和截止时间', onClick: onBoard },
            { icon: 'library', title: '准备交付材料', description: '从报告或清单开始', onClick: onNew },
          ]} />
      ) : <>
        <div className="native-overview-lists native-content-pairs">
          {list('待我处理', data.pending, pending)}
          {list('正在进行', data.running, running)}
        </div>
        <div className="native-dashboard-lower">
        <div className="native-dashboard-plan">
        {data.upcoming.length > 0 && <section className="native-overview-section">
          <h2 className="native-section-heading">接下来</h2>
          {data.upcoming.map(item => (
            <Button variant="ghost" key={item.id} className="native-upcoming-row" onClick={onBoard}>
              <span>{item.title}</span>
              <time dateTime={item.dueDate ?? item.dueAt}>
                {item.dueDate?.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1/$2/$3') ?? when(item.dueAt)}
              </time>
              <ChevronRight />
            </Button>
          ))}
        </section>}
        {taskCount > 0 && <section className="native-overview-section">
          <h2 className="native-section-heading">任务概况<span>共 {taskCount} 项</span></h2>
          <Button variant="ghost" className="native-task-summary" onClick={onBoard}>
            {([['open', '待办'], ['parked', '搁置'], ['done', '已完成']] as const).map(([key, label]) => (
              <span key={key} data-status={key}><span className="native-status-dot" aria-hidden="true" />{label} <strong>{data.counts[key]}</strong></span>
            ))}
            <ChevronRight aria-label="查看任务看板" />
          </Button>
        </section>}
        </div>
        {data.delivered.length > 0 && <section className="native-overview-section native-recent" ref={delivered} tabIndex={-1} aria-label="最近交付">
          <h2 className="native-section-heading">最近交付</h2>
          <div className="native-recent-files">
            {data.delivered.map(task => (
              <div key={task.id} className="native-dashboard-delivery min-w-0">
                <Button variant="ghost" className="native-delivery-title" onClick={() => onOpen(task.id)}>{task.title}<ChevronRight /></Button>
                <p className="mb-3 text-xs text-muted-foreground">{when(task.completedAt)}{task.assistant && ' · ' + task.assistant}</p>
                <div className="grid gap-2">{task.files.map(file => (
                  <ArtifactFileCard key={file.index} threadId={task.id} file={file} onPreview={onPreview} />
                ))}</div>
              </div>
            ))}
          </div>
        </section>}
        </div>
      </>}
    </div>
  );
}
