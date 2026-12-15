import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { message } from '@/lib/api';
import { reduceChatEvents, watchChatStream, type ChatStreamState, type StreamStatus } from '@/lib/chat-stream';
import { createThreadProjector, retainPartialReply } from '@/lib/chat-stream-view';
import { latestRead, mergeHistory, type HistoryPage } from '@/lib/workbench-state';
import { liveStatuses, type ThreadDetail } from './types';
import * as api from './api';

export function useThreadData(
  selected: string | undefined, ready: boolean, refreshDirectory: () => Promise<unknown>,
  setError: (error: string) => void,
) {
  const [detail, setDetail] = useState<ThreadDetail>();
  const [stream, setStream] = useState<{ id: string; state: ChatStreamState }>();
  const [streamStatus, setStreamStatus] = useState<StreamStatus>('connecting');
  const [loadingOlder, setLoadingOlder] = useState(false);
  const project = useMemo(createThreadProjector, [selected]);
  const task = useMemo(() => {
    if (!detail || detail.id !== selected) return;
    if (!stream || stream.id !== selected) return detail;
    return streamStatus === 'healthy'
      ? project(detail, stream.state)
      : retainPartialReply(detail, stream.state.generation?.message);
  }, [detail, selected, stream, streamStatus, project]);
  const page = useMemo(() => ({
    current: latestRead<ThreadDetail>(), older: latestRead<HistoryPage>(),
    detail: undefined as ThreadDetail | undefined,
    reconnecting: false,
    stopWatch: undefined as (() => void) | undefined,
    offset: 0, paged: false, loading: false, stopped: false, pending: false,
  }), [selected, ready]);

  const refreshTask = useCallback(async (offset?: number) => {
    if (!selected || !ready || page.stopped) return;
    if (offset !== undefined) page.offset = offset;
    const query = page.offset ? '?queueOffset=' + page.offset : '';
    await page.current.run(signal => api.thread(selected, query, signal), next => {
      const previous = page.detail;
      page.detail = page.paged && previous ? { ...next, ...mergeHistory(previous, next) } : next;
      if (page.reconnecting && !liveStatuses.has(next.status)) setStream(undefined);
      setDetail(page.detail);
      setError('');
    });
  }, [page, ready, selected, setError]);

  useEffect(() => {
    page.stopped = false;
    page.reconnecting = false;
    page.detail = undefined;
    setDetail(undefined);
    setStream(undefined);
    setLoadingOlder(false);
    setStreamStatus('connecting');
    return () => {
      page.stopped = true;
      page.stopWatch?.();
      page.stopWatch = undefined;
      page.current.cancel();
      page.older.cancel();
    };
  }, [page, ready, selected, refreshTask, setError]);

  const opened = task?.id;
  useEffect(() => {
    if (!opened) return;
    const controller = new AbortController();
    void api.request(api.threadPath(opened) + '/read', {}, controller.signal)
      .then(() => { if (!controller.signal.aborted) return refreshDirectory(); })
      .catch(error => { if (!controller.signal.aborted) toast.error(message(error)); });
    return () => controller.abort();
  }, [opened, refreshDirectory]);

  // A burst of metadata events during a read only needs one trailing read.
  const background = useCallback(async () => {
    if (page.stopped) return;
    if (page.loading) { page.pending = true; return; }
    page.loading = true;
    try {
      do {
        page.pending = false;
        try {
          await refreshTask();
          if (!page.stopped) await refreshDirectory();
        } catch (error) {
          if (!page.stopped) setError(message(error));
        }
      } while (page.pending && !page.stopped);
    } finally { page.loading = false; }
  }, [page, refreshTask, refreshDirectory, setError]);

  const live = task && (task.streamRunning || liveStatuses.has(task.status) || task.workQueue?.poll ||
    task.approvals.some(item => item.status === 'pending' && !item.decision));
  const scheduled = task?.followUp?.routines.some(rule => rule.status === 'scheduled');
  useEffect(() => {
    if (!selected || !ready || (!live && !scheduled && streamStatus !== 'reconnecting')) return;
    const timer = setInterval(() => {
      if (!document.hidden && !page.loading) void background();
    }, streamStatus === 'reconnecting' || live && streamStatus !== 'healthy' ? 1500 : 10000);
    return () => clearInterval(timer);
  }, [selected, ready, live, scheduled, streamStatus, page, background]);

  const startWatch = useCallback((from: number | null) => {
    if (!selected || page.stopped || !sessionStorage.getItem('kada.workbench')) return;
    page.stopWatch?.();
    const controller = new AbortController();
    let state: ChatStreamState | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame: number | undefined;
    void watchChatStream({
      id: selected, from: from ?? undefined, signal: controller.signal, getToken: () => sessionStorage.getItem('kada.workbench'),
      // Expanding the range must not hide a partial reply while the new snapshot loads.
      onStatus: status => {
        if (status === 'connecting' || controller.signal.aborted) return;
        page.reconnecting = status === 'reconnecting';
        setStreamStatus(status);
      },
      onEvents: events => {
        if (controller.signal.aborted) return;
        state = reduceChatEvents(state, events);
        if (events[0]?.type === 'snapshot' && state) {
          setStream({ id: selected, state });
        } else if (frame === undefined) frame = requestAnimationFrame(() => {
          frame = undefined;
          if (state && !controller.signal.aborted) setStream({ id: selected, state });
        });
        if (timer === undefined && events.some(event => [
          'snapshot', 'entry_appended', 'message_end', 'run_start', 'run_end',
          'tool_execution_start', 'tool_execution_end', 'task_failed', 'inbox_update',
        ].includes(event.type))) {
          timer = setTimeout(() => { timer = undefined; void background(); }, 80);
        }
      },
    });
    page.stopWatch = () => {
      controller.abort();
      clearTimeout(timer);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [selected, page, background]);

  useEffect(() => {
    if (!selected || !ready) return;
    let alive = true;
    page.loading = true;
    // Start the watch as soon as the page cursor is known, before React paints the transcript.
    void refreshTask()
      .then(() => { if (alive) startWatch(page.detail?.before ?? null); })
      .catch(error => {
        if (!alive) return;
        setError(message(error));
        startWatch(null);
      })
      .finally(() => {
        if (!alive) return;
        page.loading = false;
        if (page.pending) void background();
      });
    return () => { alive = false; };
  }, [selected, ready, page, refreshTask, background, setError, startWatch]);

  const olderInFlight = useRef<typeof page | null>(null);
  async function loadOlder() {
    const before = task?.before;
    if (!selected || !before || page.stopped || olderInFlight.current === page) return;
    olderInFlight.current = page;
    setLoadingOlder(true);
    try {
      await page.older.run(signal => api.request<HistoryPage>(
        api.threadPath(selected) + '?before=' + before, undefined, signal,
      ), older => {
        if (!page.detail || page.detail.before !== before) return;
        page.paged = true;
        page.detail = { ...page.detail, ...mergeHistory(older, page.detail) };
        setDetail(page.detail);
        startWatch(older.before);
      });
    } catch (error) {
      if (!page.stopped) toast.error(message(error));
    } finally {
      if (olderInFlight.current === page) {
        olderInFlight.current = null;
        if (!page.stopped) setLoadingOlder(false);
      }
    }
  }
  return { task, streamStatus, refreshTask, loadOlder, loadingOlder };
}
