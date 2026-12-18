import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock, Plus } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SegmentedControl, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { message } from '@/lib/api';
import { request, routinePath, routines } from './api';
import { scheduleSummary, scheduleTitle } from './schedule-display';
import type { DirectoryPayload, FollowUpRule } from './types';
import type { SchedulePreset, ScheduleTarget } from './FollowupDialog';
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
    [source, setSource] = useState(''),
    [pendingPreset, setPendingPreset] = useState<SchedulePreset>();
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
      [scheduleTitle(rule), rule.objective, rule.sourceTitle].join(' ').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  const clearFilters = () => { setSearch(''); setTab('all'); searchInput.current?.focus(); };
  async function startCreate(preset?: SchedulePreset) {
    if (!sources.length) { onNew(); return; }
    if (sources.length === 1) {
      const only = sources[0]!;
      try {
        const task = await request<{ followUp: unknown; title: string }>(`/threads/${only.id}`);
        if (task.followUp) {
          onSchedule({ threadId: only.id, title: task.title, preset });
          return;
        }
      } catch { /* fall through to chooser */ }
    }
    setPendingPreset(preset);
    setSource(sources[0]?.id ?? '');
    setCreating(true);
  }
  const hasRoutines = data.routines.length > 0;
  return (
    <div
      className="native-view native-followups-view"
      data-testid="followups-view"
    >
      <SettingsPageHeader title="跟进" action={hasRoutines ? (
        <Button className="native-primary" onClick={() => void startCreate()}>
          <Plus />{sources.length ? '新建跟进' : '开始会话'}
        </Button>
      ) : undefined} />
      {hasRoutines && <div className="native-collection-tools">
        <ListSearchInput query={search} setQuery={setSearch} inputRef={searchInput} label="搜索跟进" placeholder="搜索跟进…" />
        <SegmentedControl value={tab} onChange={setTab} label="跟进状态" options={[
          { value: 'all', label: '全部' },
          { value: 'scheduled', label: '进行中' },
          { value: 'paused', label: '已暂停' },
          { value: 'ended', label: '已结束' },
        ]} />
      </div>}
      {!hasRoutines ? <CollectionStart icon="followups" title="还没有定时跟进"
        description={sources.length ? '选好时间，Kada 会在原会话里跟进。' : '开始会话后，就能安排下次跟进。'}
        action={sources.length
          ? <Button className="native-primary" onClick={() => void startCreate()}><Plus />新建跟进</Button>
          : <Button className="native-primary" onClick={onNew}><Plus />开始会话</Button>}
        heading="快速套用模板" cards={sources.length ? [
          { icon: 'templates', title: '每周项目周报', description: '每周五 17:00 汇总本周进展、风险与下周重点',
            onClick: () => void startCreate({ objective: '汇总当前项目本周进展、关键风险与下周优先事项，生成简洁周报。', kind: 'weekly', time: '17:00', weekday: 5 }) },
          { icon: 'inbox', title: '每日重点摘要', description: '每天 09:00 梳理待办变化与今日优先项',
            onClick: () => void startCreate({ objective: '核对当前项目最新变化与待办状态，列出今日最重要的三项推进重点。', kind: 'daily', time: '09:00' }) },
          { icon: 'calendarWatches', title: '里程碑提醒', description: '每周一 09:00 核对临期节点与交付缺口',
            onClick: () => void startCreate({ objective: '检查当前项目的临期里程碑与未完成交付物，标注阻塞项与建议动作。', kind: 'weekly', time: '09:00', weekday: 1 }) },
        ] : []} /> : <div className="native-followups-grid">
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
                <strong className="line-clamp-2 text-sm font-medium">{scheduleTitle(rule)}</strong>
                <span className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="size-3" />
                  {scheduleSummary(rule)}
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
              <h2 ref={detailHeading} tabIndex={-1} className="scroll-mt-5 text-lg font-medium outline-none">{scheduleTitle(detail)}</h2>
              <p className="mt-3 text-xs text-muted-foreground">
                {scheduleSummary(detail)}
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
                      title: selected!.sourceTitle ?? scheduleTitle(detail),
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
              onSchedule({ threadId: source, title: task.title, preset: pendingPreset });
              setPendingPreset(undefined);
            }}
          >
            下一步
          </AsyncButton>
        </div></>}
      </NativeDialog>
    </div>
  );
}
