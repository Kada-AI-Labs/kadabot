import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock, Plus } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SegmentedControl, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { message } from '@/lib/api';
import { request, routinePath, routines } from './api';
import type { DirectoryPayload, FollowUpRule } from './types';
import type { ScheduleTarget } from './FollowupDialog';
import { CollectionStart } from './CollectionStart';
import {
  AsyncButton,
  EmptyState,
  ErrorState,
  LoadingState,
  NativeDialog,
  useResource,
  when,
} from './shared';

const routineStatusLabels = { scheduled: '进行中', paused: '已暂停', completed: '已结束', cancelled: '已取消' } satisfies Record<FollowUpRule['status'], string>;

export function FollowupsView({
  directory,
  onSchedule,
  onOpen,
  onNew,
}: {
  directory: DirectoryPayload;
  onSchedule: (target: ScheduleTarget) => void;
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const { data, error } = useResource(routines),
    [search, setSearch] = useState(''),
    [tab, setTab] = useState('all'),
    [selected, setSelected] = useState<FollowUpRule>(),
    [detail, setDetail] = useState<FollowUpRule>(),
    [detailError, setDetailError] = useState('');
  const [creating, setCreating] = useState(false),
    [source, setSource] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const selectedRow = useRef<HTMLButtonElement | null>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const backToList = useRef<HTMLButtonElement>(null);
  const sources = directory.threads.filter(row => !['closed', 'archived'].includes(row.group));
  useEffect(() => {
    // An explicit narrow-screen selection should reveal its detail. Do not take
    // focus if the user has already moved to a filter, dialog or another row.
    if (!detail || !backToList.current?.getClientRects().length || document.activeElement !== selectedRow.current) return;
    detailHeading.current?.focus({ preventScroll: true });
    detailHeading.current?.scrollIntoView({ block: 'start' });
  }, [detail]);
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    setDetail(undefined);
    setDetailError('');
    void request<FollowUpRule>(
      routinePath(selected.sourceId ?? selected.reportTo, selected.id),
      undefined,
      controller.signal,
    )
      .then(setDetail)
      .catch((error) => {
        if (!controller.signal.aborted) setDetailError(message(error));
      });
    return () => controller.abort();
  }, [selected]);
  if (error) return <ErrorState error={error} />;
  if (!data) return <LoadingState />;
  const filtered = data.routines.filter(
    (rule) =>
      (tab === 'all' ||
        (tab === 'ended' && !['scheduled', 'paused'].includes(rule.status)) ||
        rule.status === tab) &&
      (rule.objective + rule.sourceTitle).toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  const clearFilters = () => { setSearch(''); setTab('all'); searchInput.current?.focus(); };
  return (
    <div
      className="native-view native-followups-view"
      data-testid="followups-view"
    >
      <SettingsPageHeader title="跟进" action={
        <span title={!sources.length ? '先开始一个来源会话' : undefined}>
          <Button className="native-primary" disabled={!sources.length} title={!sources.length ? '先开始一个来源会话' : undefined} onClick={() => setCreating(true)}>
            <Plus />新建跟进
          </Button>
        </span>
      } />
      <div className="native-collection-tools">
        {data.routines.length > 0 && <ListSearchInput query={search} setQuery={setSearch} inputRef={searchInput} label="搜索跟进" placeholder="搜索跟进…" />}
        <SegmentedControl value={tab} onChange={setTab} label="跟进状态" options={[
          { value: 'all', label: '全部' },
          { value: 'scheduled', label: '进行中' },
          { value: 'paused', label: '已暂停' },
          { value: 'ended', label: '已结束' },
        ]} />
      </div>
      {!data.routines.length ? <CollectionStart icon="followups" title="还没有跟进日程"
        description={sources.length ? '选择来源会话，安排定时跟进。' : '先开始一个会话，再安排定时跟进。'}
        readiness={<span className="native-source-readiness" data-enabled={sources.length > 0}>
          <span className="native-status-dot" aria-hidden="true" />已有 {sources.length} 个来源会话
        </span>}
        action={sources.length
          ? <Button className="native-primary" onClick={() => setCreating(true)}><Plus />新建跟进</Button>
          : <Button className="native-primary" onClick={onNew}><Plus />开始会话</Button>}
        heading="定时跟进示例" cards={[
          { icon: 'templates', title: '每周项目周报', description: '周五汇总进度与风险' },
          { icon: 'inbox', title: '每日重点摘要', description: '晨间梳理待办变化' },
          { icon: 'calendarWatches', title: '里程碑提醒', description: '核对临期交付缺口' },
        ]} /> : <div className="native-followups-grid">
        <nav aria-label="跟进日程">
          {filtered.length ? (
            filtered.map((rule) => (
              <Button
                variant="ghost"
                key={rule.id}
                className="native-followup-row"
                aria-current={selected?.id === rule.id ? 'true' : undefined}
                onClick={event => { selectedRow.current = event.currentTarget; setSelected(rule); }}
              >
                <strong className="line-clamp-2 text-sm font-medium">{rule.objective}</strong>
                <span className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="size-3" />
                  {when(rule.nextRunAt)}
                </span>
                <span className="mt-1 block truncate text-xs text-muted-foreground">
                  {rule.sourceTitle}
                </span>
              </Button>
            ))
          ) : (
            <EmptyState compact icon={<KadaIcon name="search" size={24} />} title="没有匹配的跟进" action={<Button variant="outline" onClick={clearFilters}>清除筛选</Button>}>试试其他关键词或状态。</EmptyState>
          )}
        </nav>
        <section className="native-followup-detail">
          {detailError ? (
            <ErrorState error={detailError} />
          ) : selected && !detail ? (
            <LoadingState />
          ) : detail ? (
            <>
              <Button ref={backToList} variant="ghost" className="native-followup-back" onClick={() => {
                if (!selectedRow.current?.isConnected) return;
                selectedRow.current.focus({ preventScroll: true });
                selectedRow.current.scrollIntoView({ block: 'center' });
              }}><ArrowLeft />返回跟进列表</Button>
              <h2 ref={detailHeading} tabIndex={-1} className="scroll-mt-5 text-lg font-medium outline-none">{detail.objective}</h2>
              <p className="mt-3 text-xs text-muted-foreground">
                下次运行 · {when(detail.nextRunAt)} · {routineStatusLabels[detail.status]}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                每次上限 ${detail.budget.maxEstimatedCostUsd} ·{' '}
                {detail.budget.maxDurationMs / 60000} 分钟
              </p>
              <div className="my-5 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    onSchedule({
                      threadId: selected!.sourceId ?? detail.reportTo,
                      title: selected!.sourceTitle ?? detail.objective,
                      rule: detail,
                    })
                  }
                >
                  编辑日程
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => onOpen(selected!.sourceId ?? detail.reportTo)}
                >
                  打开来源会话
                </Button>
              </div>
              <h3 className="border-t pt-4 text-sm font-medium">最近运行</h3>
              {detail.history?.map((row) => (
                <div key={row.id} className="border-b py-3 text-xs">
                  <p className="text-muted-foreground">
                    {when(row.scheduledAt)} · {row.taskStatus ?? row.status}
                  </p>
                  {row.taskSummary && <p className="mt-2 leading-6">{row.taskSummary}</p>}
                  {row.taskId && (
                    <Button variant="link" className="native-inline-link mt-2" onClick={() => onOpen(row.taskId!)}>
                      查看执行
                    </Button>
                  )}
                </div>
              ))}
              {!detail.history?.length && (
                <p className="mt-3 text-xs text-muted-foreground">尚无运行记录</p>
              )}
            </>
          ) : (
            <EmptyState compact icon={<KadaIcon name="followups" size={24} />} title="选择一个跟进">查看设置和执行记录。</EmptyState>
          )}
        </section>
      </div>}
      <NativeDialog open={creating} onOpenChange={setCreating} title="选择来源会话">
        {!sources.length ? <EmptyState compact icon={<KadaIcon name="new" size={24} />} title="先开始一个会话" action={<Button onClick={() => { setCreating(false); onNew(); }}>开始会话</Button>}>跟进需要保留原来的来源会话。</EmptyState> : <>
        <div className="native-field">
          <label htmlFor="followup-source">来源会话</label>
          <Select items={[{ value: '', label: '请选择会话' }, ...sources.map(row => ({ value: row.id, label: row.title }))]} value={source} onValueChange={value => setSource(value ?? '')}>
            <SelectTrigger id="followup-source" aria-label="来源会话"><SelectValue /></SelectTrigger>
            <SelectContent className="native-popover">{[{ value: '', label: '请选择会话' }, ...sources.map(row => ({ value: row.id, label: row.title }))].map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setCreating(false)}>
            取消
          </Button>
          <AsyncButton
            disabled={!sources.some(row => row.id === source)}
            action={async () => {
              const task = await request<{ followUp: unknown; title: string }>(
                `/threads/${source}`,
              );
              if (!task.followUp) throw new Error('请选择支持定时的本机会话。');
              setCreating(false);
              onSchedule({ threadId: source, title: task.title });
            }}
          >
            下一步
          </AsyncButton>
        </div></>}
      </NativeDialog>
    </div>
  );
}
