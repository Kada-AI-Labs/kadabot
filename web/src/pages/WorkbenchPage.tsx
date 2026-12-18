import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useThreadData } from '@/components/workbench-native/useThreadData';
import { connectionRequired, WorkspaceReconnect } from '@/components/WorkspaceReconnect';
import { connectLocalWorkbench, savedWorkbenchWorkspace } from '@/lib/workbench';
import { latestRead, deliverOnce, newPromptDraft } from '@/lib/workbench-state';
import { useBlocker, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, FileText, ListChecks, Mail, MoreHorizontal, PanelLeft, PanelLeftClose, PanelRight } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { Popover } from '@base-ui/react/popover';
import { toast } from 'sonner';
import { ThemeToggle, openCommandPalette } from '@/components/shell/ProductShell';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { message, type RouteKey } from '@/lib/api';
import * as api from '@/components/workbench-native/api';
import type {
  ChatDraft,
  DirectoryPayload,
  DraftUpdate,
  FollowUpRule,
  PreviewTarget,
  ReportPayload,
} from '@/components/workbench-native/types';
import { emptyDraft } from '@/components/workbench-native/types';
import { ChatTranscript } from '@/components/workbench-native/ChatTranscript';
import {
  ChatComposer,
  type ComposerSelection,
  type SendDraft,
} from '@/components/workbench-native/ChatComposer';
import {
  ActiveQuestionCard,
  ScheduleReceipts,
  ApprovalCard,
  BriefConfirmationCard,
  DeliveryCard,
  DeliveryHistorySection,
  RunControlBar,
  WorkQueuePanel,
} from '@/components/workbench-native/ChatInlineCards';
import { ThreadSidebar } from '@/components/workbench-native/ThreadSidebar';
import { CompanionHeader } from '@/components/workbench-native/CompanionHeader';
import { InspectorDrawer } from '@/components/workbench-native/InspectorDrawer';
import { FollowupDialog, type ScheduleTarget } from '@/components/workbench-native/FollowupDialog';
import { FeedView } from '@/components/workbench-native/FeedView';
import { DashboardView } from '@/components/workbench-native/DashboardView';
import { IdeasView } from '@/components/workbench-native/IdeasView';
import { LibraryView } from '@/components/workbench-native/LibraryView';
import { FollowupsView } from '@/components/workbench-native/FollowupsView';
import { ReportReaderView } from '@/components/workbench-native/ReportReaderView';
import { EmptyState, ErrorState, LoadingState } from '@/components/workbench-native/shared';
import '@/components/workbench-native/workbench-native.css';

function ThreadSearch({ threads, query, setQuery, onSelect }: {
  threads: DirectoryPayload['threads'];
  query: string;
  setQuery: (query: string) => void;
  onSelect: (id: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const keyword = query.trim().toLocaleLowerCase();
  const matches = threads.filter(row => row.title.toLocaleLowerCase().includes(keyword));
  return (
    <div className="native-view native-search-view">
      <SettingsPageHeader title="搜索" description="" />
      <div className="native-collection-tools">
        <ListSearchInput query={query} setQuery={setQuery} inputRef={input} label="会话关键词" placeholder="搜索会话…" />
      </div>
      {matches.length ? (
        <ul className="native-search-results">
          {matches.map(row => (
            <li key={row.id}>
              <Button variant="ghost" className="native-search-row" onClick={() => onSelect(row.id)}>
                <KadaIcon name="new" size={24} />
                <span className="native-row-title">{row.title}</span>
                <ChevronRight aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<KadaIcon name="search" size={28} />} title={threads.length ? '没有匹配的会话' : '还没有会话'}
          action={threads.length > 0 && <Button variant="secondary" onClick={() => { setQuery(''); input.current?.focus(); }}>清除搜索</Button>} />
      )}
    </div>
  );
}

const titles: Record<string, string> = {
  new: '新会话',
  inbox: '动态',
  dashboard: '工作面板',
  ideas: '点子',
  library: '资源库',
  followups: '跟进',
  search: '搜索',
  tasks: '任务',
};
const starters = [
  { icon: FileText, label: '整理资料', prompt: '整理这份资料，提炼关键结论' },
  { icon: ListChecks, label: '规划工作', prompt: '帮我规划下一步工作' },
  { icon: Mail, label: '起草邮件', prompt: '帮我起草一封邮件，收件人是' },
];

// In-memory drafts survive leaving this route, but never go to persistent storage.
const savedDrafts = new Map<string, ChatDraft>();
const deliveries = new Map<string, ReturnType<typeof deliverOnce<{ id: string }>>>();
export default function WorkbenchPage() {
  const location = useLocation(),
    navigate = useNavigate(),
    query = new URLSearchParams(location.search);
  const glassQuery = query.get('glass') === '1' ? '&glass=1' : '';
  const selected = query.get('thread') ?? query.get('task') ?? undefined,
    view = selected ? 'chat' : (query.get('view') ?? 'new');
  const [directory, setDirectory] = useState<DirectoryPayload>(),
    [error, setError] = useState('');
  const [sessionOptionsOpen, setSessionOptionsOpen] = useState(false), [browseToolsOpen, setBrowseToolsOpen] = useState(false);
  useEffect(() => { setSessionOptionsOpen(false); setBrowseToolsOpen(false); }, [selected, view]);
  const [sidebarOpen, setSidebarOpen] = useState(() => matchMedia('(min-width:900px)').matches),
    [browseSidebarOpen, setBrowseSidebarOpen] = useState(false),
    [inspectorOpen, setInspectorOpen] = useState(Boolean(query.get('panel'))),
    [inspectorTab, setInspectorTab] = useState(
      query.get('panel') === 'sources'
        ? 'sources'
        : query.get('panel') === 'followups'
          ? 'followups'
          : ['activity', 'approvals', 'profile'].includes(query.get('panel') ?? '')
            ? query.get('panel') ?? 'activity'
            : 'activity',
    );
  const headerAvatarRef = useRef<HTMLButtonElement>(null);
  const inspectorAvatarRef = useRef<HTMLButtonElement>(null);
  const avatarFlightRef = useRef<DOMRect | null>(null);
  const consumeFlightRect = useCallback(() => {
    const rect = avatarFlightRef.current;
    avatarFlightRef.current = null;
    return rect;
  }, []);
  // Track the requested state even while the dialog portal is still mounting.
  const inspectorOpenRef = useRef(inspectorOpen);
  const changeInspectorOpen = useCallback((open: boolean) => {
    if (inspectorOpenRef.current === open) return;
    const source = open ? headerAvatarRef.current : inspectorAvatarRef.current;
    avatarFlightRef.current = source?.getBoundingClientRect() ?? null;
    inspectorOpenRef.current = open;
    setInspectorOpen(open);
  }, []);
  const openInspector = useCallback((tab?: string) => {
    if (tab) setInspectorTab(tab);
    changeInspectorOpen(true);
  }, [changeInspectorOpen]);
  const closeInspector = useCallback(() => changeInspectorOpen(false), [changeInspectorOpen]);
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget>(),
    [report, setReport] = useState<{ payload: ReportPayload; target: PreviewTarget }>(),
    [schedule, setSchedule] = useState<ScheduleTarget>();
  const toggleInspector = useCallback(() => {
    if (report) {
      setReport(undefined);
      openInspector('activity');
    } else changeInspectorOpen(!inspectorOpenRef.current);
  }, [changeInspectorOpen, openInspector, report]);
  const [drafts, setDrafts] = useState(() => new Map(savedDrafts)),
    [focusToken, setFocusToken] = useState(0),
    [sending, setSending] = useState(false),
    [composerBusy, setComposerBusy] = useState(false),
    [preferencesBusy, setPreferencesBusy] = useState(false),
    [scheduleRevision, setScheduleRevision] = useState(0);
  const [selection, setSelection] = useState<ComposerSelection>({
      executionMode: 'direct',
      model: '',
      thinking: '',
    }),
    [search, setSearch] = useState('');
  const active = useRef(selected),
    ownNavigation = useRef(false);
  active.current = selected;
  const promptKey = view === 'new' && typeof location.state?.prompt === 'string' &&
    location.state.prompt.startsWith('prompt:') ? String(location.state.prompt) : undefined;
  const draftKey = selected ?? promptKey ?? 'new';
  const draft = drafts.get(draftKey) ?? emptyDraft();
  const prompts = useMemo(() => [...drafts].filter(([key]) => key.startsWith('prompt:'))
    .map(([key, value]) => ({ key, title: value.text.trim().slice(0, 60) || value.attachmentName || '未发送' })), [drafts]);
  const hasDrafts = [...drafts.values()].some(
      (value) => value.text.trim() || value.reference || value.quote,
    ),
    busy = sending || composerBusy || preferencesBusy;
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !ownNavigation.current &&
      currentLocation.pathname + currentLocation.search !==
        nextLocation.pathname + nextLocation.search &&
      (busy || (hasDrafts && nextLocation.pathname !== '/workbench')),
  );
  useEffect(() => {
    const guard = (event: BeforeUnloadEvent) => {
      if (busy || hasDrafts) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [busy, hasDrafts]);
  const [directoryRead] = useState(() => latestRead<DirectoryPayload>());
  const refreshDirectory = useCallback(() => directoryRead.run(api.directory, setDirectory), [directoryRead]);
  const { task, streamStatus, refreshTask, loadOlder, loadingOlder } =
    useThreadData(selected, Boolean(directory), refreshDirectory, setError);
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        await api.openWorkbenchSession();
        const value = alive ? await refreshDirectory() : undefined;
        if (!alive || !value) return;
        setSelection((previous) => ({
          ...previous,
          executionMode: value.preferences.executionMode,
        }));
      } catch (failure) {
        const reason = message(failure);
        if (alive && !window.kadaWorkbench && connectionRequired(reason) && await connectLocalWorkbench(savedWorkbenchWorkspace())) {
          try {
            const value = alive ? await refreshDirectory() : undefined;
            if (!alive || !value) return;
            setSelection((previous) => ({
              ...previous,
              executionMode: value.preferences.executionMode,
            }));
            setError('');
            return;
          } catch (retryFailure) {
            if (alive) setError(message(retryFailure));
            return;
          }
        }
        if (alive) setError(reason);
      }
    })();
    return () => {
      alive = false;
      directoryRead.cancel();
    };
  }, [directoryRead, refreshDirectory]);
  useEffect(() => {
    setReport(undefined);
    setError('');
    setPreviewTarget((previous) => (previous?.threadId === selected ? previous : undefined));
  }, [selected]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (!event.defaultPrevented && !event.isComposing && (event.ctrlKey || event.metaKey) && event.key === '.') {
        if (document.querySelector('[role="alertdialog"], [role="dialog"]:not(.native-inspector-sheet)')) return;
        event.preventDefault();
        toggleInspector();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [toggleInspector]);
  useEffect(() => {
    const panel = new URLSearchParams(location.search).get('panel');
    if (panel) {
      openInspector(['sources', 'followups', 'preview', 'activity', 'approvals', 'profile'].includes(panel) ? panel : 'activity');
    }
  }, [location.search, openInspector]);
  useEffect(() => {
    if (view === 'tasks' && directory)
      void api.openLink('workboard', navigate).catch((error) => setError(message(error)));
  }, [view, Boolean(directory), navigate]);
  const setDraft = useCallback((key: string, update: DraftUpdate) => {
    const value =
      typeof update === 'function' ? update(savedDrafts.get(key) ?? emptyDraft()) : update;
    if (value.text || value.reference || value.quote) savedDrafts.set(key, value);
    else savedDrafts.delete(key);
    setDrafts(new Map(savedDrafts));
  }, []);
  const quoteMessage = useCallback((text: string) => {
    const quote = text.replace(/\s+/g, ' ').trim().slice(0, 600);
    setDraft(draftKey, previous => ({ ...previous, quote }));
    setFocusToken(value => value + 1);
  }, [draftKey, setDraft]);
  function select(id: string) {
    if (id !== selected) {
      setPreviewTarget(undefined);
      closeInspector();
    }
    navigate('/workbench?thread=' + encodeURIComponent(id) + glassQuery);
  }
  function newChat(text = '', key?: string) {
    setReport(undefined);
    setPreviewTarget(undefined);
    closeInspector();
    const prompt = text ? 'prompt:' + crypto.randomUUID() : key;
    if (text && prompt) setDraft(prompt, newPromptDraft(text));
    navigate('/workbench?view=new' + glassQuery, { state: prompt ? { prompt } : null });
    if (text) setFocusToken((value) => value + 1);
  }
  function prefill(text: string) {
    if (!selected && (draft.text || draft.reference || draft.quote)) return newChat(text);
    setDraft(draftKey, previous => ({
      ...previous, text: previous.text.trim() ? previous.text + '\n' + text : text,
    }));
    setFocusToken((value) => value + 1);
  }
  async function act(action: string, body: unknown = {}) {
    const id = selected;
    if (!id) return;
    await api.request(api.threadPath(id) + '/' + action, body);
    await syncAfterWrite();
  }
  async function syncAfterWrite() {
    try {
      await Promise.all([active.current === selected && refreshTask(), refreshDirectory()]);
    } catch {
      toast.info('操作已完成，暂时无法读取最新状态。');
    }
  }
  async function send(input: SendDraft, fromComposer = false) {
    if (sending) return;
    const id = selected,
      key = draftKey;
    if (task?.needsResume)
      throw new Error('原任务额度已结束，请先在交付下方恢复额度。输入已保留。');
    const fingerprint = JSON.stringify([id, input, !id ? selection : null, task?.userQuestion?.id]);
    const original = savedDrafts.get(key);
    let deliver = deliveries.get(key);
    if (!deliver) deliveries.set(key, deliver = deliverOnce<{ id: string }>());
    setSending(true);
    setError('');
    try {
      const modelSelection = selection.model ? JSON.parse(selection.model) : undefined;
      await deliver(fingerprint, requestId => api.request<{ id: string }>(
        id ? api.threadPath(id) + '/messages' : '/threads',
        {
          ...input,
          ...(id
            ? {
                requestId,
                ...(task?.userQuestion ? { questionId: task.userQuestion.id } : {}),
              }
            : {
                id: requestId,
                executionMode: selection.executionMode,
                ...(modelSelection ? { modelSelection } : {}),
                ...(selection.thinking ? { thinkingLevel: selection.thinking } : {}),
              }),
        },
      ), async receipt => {
        deliveries.delete(key);
        if (fromComposer && savedDrafts.get(key) === original) setDraft(key, emptyDraft());
        if (!id) {
          ownNavigation.current = true;
          try { navigate('/workbench?thread=' + encodeURIComponent(receipt.id) + glassQuery); }
          finally { ownNavigation.current = false; }
        }
        await Promise.all([id && active.current === id && refreshTask(), refreshDirectory()]);
      }, () => toast.info('消息已送达，暂时无法读取最新状态。'));
    } finally {
      setSending(false);
    }
  }
  function openPreview(target: PreviewTarget) {
    setPreviewTarget(target);
    openInspector('preview');
    if (selected !== target.threadId) navigate('/workbench?thread=' + target.threadId + glassQuery);
  }
  const scheduleTask = (rule?: FollowUpRule) => {
    if (task) {
      closeInspector();
      setSchedule({ threadId: task.id, title: task.title, ...(rule ? { rule } : {}) });
    }
  };
  const openSettings = (key: RouteKey | 'workboard') => api.openLink(key, navigate);
  const chatView = view === 'chat' || view === 'new' || !Object.hasOwn(titles, view);
  const pageTitle = report ? '报告' : chatView ? (selected ? '聊天' : '新会话') : titles[view];
  useEffect(() => { document.title = pageTitle + ' · Kada'; }, [pageTitle]);
  const historyOpen = chatView ? sidebarOpen : browseSidebarOpen;
  const hasMessages = Boolean(task?.messages.length || task?.before);
  const welcome = !hasMessages && !task?.archived;
  const setHistoryOpen = chatView ? setSidebarOpen : setBrowseSidebarOpen;
  const assistantName = task?.assistant?.name ?? directory?.preferences.profile?.name ?? 'Kada';
  const needsReconnect = connectionRequired(error);
  return (
    <div
      className="native-workbench flex h-full min-w-0 overflow-hidden"
      data-testid="native-workbench"
    >
      {!needsReconnect && <ThreadSidebar
        directory={directory}
        selected={selected}
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        onSelect={select}
        prompts={prompts}
        activePrompt={promptKey}
        onPrompt={key => newChat('', key)}
        onDiscard={key => {
          deliveries.delete(key);
          setDraft(key, emptyDraft());
          if (key === promptKey) newChat();
        }}
        busy={busy}
        onNew={() => newChat()}
      />}
      <main className="native-workbench-main flex min-h-0 min-w-0 flex-1 flex-col bg-background" data-chat={chatView && !report}>
        {!needsReconnect && (chatView && !report ? (
          <CompanionHeader
            name={assistantName}
            task={task}
            loading={Boolean(selected && !task && !error)}
            error={Boolean(error)}
            streamStatus={streamStatus}
            sidebarOpen={sidebarOpen}
            onSidebarToggle={() => setSidebarOpen((value) => !value)}
            inspectorOpen={inspectorOpen}
            avatarRef={headerAvatarRef}
            consumeFlightRect={consumeFlightRect}
            onProfile={() => openInspector('profile')}
            onInspectorToggle={toggleInspector}
            directory={directory}
            busy={busy}
            executionMode={task?.executionMode ?? selection.executionMode}
            onSessionOptions={() => setSessionOptionsOpen(true)}
            onConfigureVoice={() => api.openLink('channels', url => navigate(url + '?tab=mobile'))}
          />
        ) : <header
          className="native-workbench-header native-browse-header flex h-14 shrink-0 items-center gap-2 px-4"
          data-testid="workbench-header"
        >
          <Button variant="ghost" size="icon"
            className="native-browse-control"
            aria-label="切换会话侧栏"
            title={historyOpen ? '收起会话侧栏' : '打开会话侧栏'}
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen((value) => !value)}
          >
            {historyOpen ? <PanelLeftClose className="size-4" /> : <PanelLeft className="size-4" />}
          </Button>
          <span className="sr-only">Kada</span>
          <span className="flex-1" />
          {selected && streamStatus === 'reconnecting' && <span role="status" className="text-[11px] text-muted-foreground" data-testid="stream-reconnecting">重新连接中</span>}
          <Popover.Root open={browseToolsOpen} onOpenChange={setBrowseToolsOpen}>
            <Popover.Trigger render={<Button variant="ghost" size="icon" className="native-browse-control" />} aria-label="工作区工具" title="工作区工具"><MoreHorizontal /></Popover.Trigger>
            <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={6} className="native-popover-positioner"><Popover.Popup className="native-popover native-tools-menu">
              <Button variant="ghost" className="native-menu-action" onClick={() => { setBrowseToolsOpen(false); openCommandPalette(); }}><KadaIcon name="search" size={20} />搜索页面与会话</Button>
              <Button variant="ghost" className="native-menu-action" aria-pressed={inspectorOpen} onClick={() => { setBrowseToolsOpen(false); toggleInspector(); }}><PanelRight />任务与助手详情</Button>
              <div className="native-theme-option"><span>外观</span><ThemeToggle /></div>
            </Popover.Popup></Popover.Positioner></Popover.Portal>
          </Popover.Root>
        </header>)}
        {needsReconnect ? (
          <WorkspaceReconnect onConnected={async () => {
            await refreshDirectory();
            if (selected && directory) await refreshTask();
            setError('');
          }} />
        ) : !directory ? (
          error ? (
            <ErrorState error={error} />
          ) : (
            <LoadingState />
          )
        ) : report ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ReportReaderView
              payload={report.payload}
              target={report.target}
              onBack={() => setReport(undefined)}
            />
          </div>
        ) : chatView ? (
          <>
            {error && (
              <ErrorState
                error={error}
              />
            )}
            {selected && !task ? (
              !error && <LoadingState />
            ) : (
              <div className={welcome ? 'native-welcome' : 'native-conversation'} data-testid={welcome ? 'empty-welcome' : undefined}>
                {welcome && <h2>有什么想一起完成的？</h2>}
                {task && <ChatTranscript
                  task={task}
                  assistantName={assistantName}
                  loadingOlder={loadingOlder}
                  onLoadOlder={loadOlder}
                  onQuote={quoteMessage}
                >
                  {task.brief &&
                    ['awaiting_confirmation', 'clarifying'].includes(task.status) && (
                      <BriefConfirmationCard task={task} act={act} prefill={prefill} />
                    )}
                  {task.approvals.map((approval) => (
                    <ApprovalCard key={approval.id} approval={approval} task={task} act={act} />
                  ))}
                  {task.question && ['waiting_user', 'clarifying'].includes(task.status) && (
                    <ActiveQuestionCard
                      task={task}
                      busy={sending}
                      answer={(text) => send({ message: text })}
                      prefill={prefill}
                    />
                  )}
                  <DeliveryCard task={task} onPreview={openPreview} />
                  <DeliveryHistorySection task={task} onPreview={openPreview} />
                  <ScheduleReceipts task={task} onSchedule={scheduleTask}
                    onFollowups={() => navigate('/workbench?view=followups' + glassQuery)} />
                  <RunControlBar task={task} act={act} />
                </ChatTranscript>}
                {task?.workQueue && (
                  <WorkQueuePanel queue={task.workQueue} threadId={task.id} refresh={refreshTask} />
                )}
                <ChatComposer
                  key={draftKey}
                  welcome={welcome}
                  optionsOpen={sessionOptionsOpen}
                  onOptionsOpenChange={setSessionOptionsOpen}
                  draft={draft}
                  setDraft={(value) => setDraft(draftKey, value)}
                  task={task}
                  directory={directory}
                  selection={selection}
                  setSelection={(next) => {
                    setSelection(next);
                    if (next.executionMode !== selection.executionMode) {
                      setPreferencesBusy(true);
                      void api
                        .request('/preferences', { executionMode: next.executionMode })
                        .catch((error) => toast.error(message(error)))
                        .finally(() => setPreferencesBusy(false));
                    }
                  }}
                  sending={sending || preferencesBusy}
                  onSend={input => send(input, true)}
                  onPause={() => act('pause')}
                  onSchedule={scheduleTask}
                  onBusyChange={setComposerBusy}
                  focusToken={focusToken}
                />
                {welcome && <div className="native-starter-prompts" aria-label={`给 ${assistantName} 的起步建议`}>
                  {starters.map(({ icon: Icon, label, prompt }) => (
                    <Button key={label} variant="ghost" size="sm" className="native-starter-prompt"
                      disabled={busy || !!task?.userQuestion} onClick={() => prefill(prompt)}>
                      <Icon aria-hidden="true" />{label}
                    </Button>
                  ))}
                </div>}
              </div>
            )}
          </>
        ) : (
          <div key={view} className="native-browse-scroll min-h-0 flex-1 overflow-y-auto" data-testid="secondary-scroll">
            {view === 'inbox' ? (
              <FeedView
                directory={directory}
                onOpen={select}
                onPrompt={newChat}
                onPreview={openPreview}
                refreshDirectory={refreshDirectory}
              />
            ) : view === 'dashboard' ? (
              <DashboardView
                onOpen={select}
                onNew={() => newChat()}
                onPreview={openPreview}
                onBoard={() =>
                  void openSettings('workboard').catch((error) => toast.error(message(error)))
                }
              />
            ) : view === 'ideas' ? (
              <IdeasView onPrompt={newChat} />
            ) : view === 'library' ? (
              <LibraryView onPreview={openPreview} onNew={() => newChat()} />
            ) : view === 'followups' ? (
              <FollowupsView
                key={scheduleRevision}
                directory={directory}
                onSchedule={setSchedule}
                onOpen={select}
                onNew={() => newChat()}
              />
            ) : view === 'search' ? (
              <ThreadSearch threads={directory.threads} query={search} setQuery={setSearch} onSelect={select} />
            ) : error ? (
              <ErrorState error={error} />
            ) : (
              <LoadingState />
            )}
          </div>
        )}
      </main>
      <InspectorDrawer
        name={assistantName}
        onProfileSaved={preferences => {
          directoryRead.cancel();
          setDirectory(previous => previous ? { ...previous, preferences } : previous);
        }}
        directory={directory}
        streamStatus={streamStatus}
        scheduleRevision={scheduleRevision}
        onOpenThread={select}
        onSettings={openSettings}
        open={inspectorOpen && !report}
        avatarRef={inspectorAvatarRef}
        consumeFlightRect={consumeFlightRect}
        onClose={closeInspector}
        task={task}
        target={previewTarget}
        onPreview={openPreview}
        onReport={(payload, target) => {
          setReport({ payload, target });
          closeInspector();
        }}
        onSchedule={scheduleTask}
        tab={inspectorTab}
        onTabChange={setInspectorTab}
        onFollowups={() => {
          closeInspector();
          navigate('/workbench?view=followups' + glassQuery);
        }}
      />
      {schedule && (
        <FollowupDialog
          key={schedule.threadId + ':' + (schedule.rule?.id ?? 'new')}
          target={schedule}
          onClose={() => setSchedule(undefined)}
          onSaved={async () => {
            await syncAfterWrite();
            setScheduleRevision((value) => value + 1);
          }}
        />
      )}
      <AlertDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset();
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>{busy ? '当前操作尚未结束' : '离开工作台？'}</AlertDialogTitle>
          <AlertDialogDescription>
            {busy
              ? '请等上传、录音或请求结束，避免丢失正在处理的内容。'
              : '未发送的草稿保留在当前工作台。关闭或重新加载页面会清除这些草稿。'}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.state === 'blocked' && blocker.reset()}>
              留在这里
            </AlertDialogCancel>
            {!busy && (
              <Button onClick={() => blocker.state === 'blocked' && blocker.proceed()}>
                离开并保留草稿
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
