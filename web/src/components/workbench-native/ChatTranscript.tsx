// Adapted Apache-2.0 patterns: Rakazo ToolActivityDisclosure/message-hover-actions;
// Suparagent Conversation/items/WorkingStatus. See CHAT-NATIVE-SOURCES.json.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, Check, ChevronRight, Clock, ListChecks, Loader2, MoreHorizontal, Reply } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import {
  buildChatTimeline,
  prepareChatRows,
  hideUploadPaths,
  parseUserMessage,
  summarizeToolArgs,
  toolLabels,
  type ChatTimelineEntry,
  type ParsedAttachment,
  type ParsedUserMessage,
} from '@/lib/chat-transcript';
import type { ActivityItem, ThreadDetail, ThreadMessage } from './types';
import { liveStatuses } from './types';
import { CopyButton, FileIcon, Fold } from './shared';
import { Prose } from './Prose';
import { isScheduleConfirmation } from './schedule-display';

const LIVE_TOOL_STEP_WINDOW = 6;
const STICK_DISTANCE_PX = 80;
const messageTime = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' });
const messageDay = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' });
export function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.floor((now - since) / 1000));
  return (
    <span className="tabular-nums">
      {seconds >= 60
        ? `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`
        : `${seconds}s`}
    </span>
  );
}
export function WorkingStatusBar({
  since,
  waiting = false,
  tool,
}: {
  since: number;
  waiting?: boolean;
  tool?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground" role="status">
      {waiting ? (
        <Clock className="size-3.5" />
      ) : (
        <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
      )}
      <span className="truncate">
        {waiting ? '等待你处理' : tool ? `正在${toolLabels[tool] ?? tool}` : '正在思考'}
      </span>
      {!waiting && <Elapsed since={since} />}
    </div>
  );
}
export function AttachmentChip({ attachment }: { attachment: ParsedAttachment }) {
  return (
    <span
      data-testid="attachment-chip"
      title={attachment.workspaceHint ?? attachment.displayName}
      className="native-attachment"
    >
      <FileIcon name={attachment.displayName} />
      <span className="min-w-0 truncate">{attachment.displayName}</span>
      {attachment.ext && (
        <span className="text-[10px] uppercase text-muted-foreground">{attachment.ext}</span>
      )}
    </span>
  );
}
function MessageActions({
  text,
  timestamp,
  onQuote,
  user = false,
}: {
  text: string;
  timestamp?: number;
  onQuote: (text: string) => void;
  user?: boolean;
}) {
  return (
    <div
      className={`native-message-actions flex items-center gap-1 ${user ? 'justify-end' : ''}`}
      role="group"
      aria-label={user ? '用户消息操作' : '助手消息操作'}
    >
      <CopyButton text={text} label={user ? '复制用户消息' : '复制助手消息'} />
      <button className="native-icon" title="引用" aria-label="引用" onClick={() => onQuote(text)}>
        <Reply className="size-3.5" />
      </button>
      {timestamp !== undefined && <time
        dateTime={new Date(timestamp).toISOString()}
        className="ml-1 text-[11px] tabular-nums text-muted-foreground"
      >
        {messageTime.format(timestamp)}
      </time>}
    </div>
  );
}
function MessageTools({ children, user = false }: { children: ReactNode; user?: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="native-message-tools" data-open={open} onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <button ref={trigger} type="button" className="native-more-trigger"
        aria-label={user ? '用户消息选项' : '助手消息选项'}
        aria-expanded={open} onClick={() => setOpen(value => !value)}>
        <MoreHorizontal className="size-4" />
      </button>
      <div className="native-tool-content">{children}</div>
    </div>
  );
}
function sameMessage(a: ThreadMessage, b: ThreadMessage) {
  return a === b || (a.sequence === b.sequence && a.text === b.text &&
    a.timestamp === b.timestamp && a.streaming === b.streaming);
}

const UserMessageBubble = memo(function UserMessageBubble({
  message,
  parsed,
  onQuote,
}: {
  message: ThreadMessage;
  parsed: ParsedUserMessage;
  onQuote: (text: string) => void;
}) {
  const copy = parsed.body || parsed.attachments.map((a) => a.displayName).join(', ');
  return (
    <article
      className="native-user-turn group/message ml-auto flex min-w-0 flex-col items-end"
      data-testid="user-turn"
      data-sequence={message.sequence}
    >
      {parsed.attachments.length > 0 && (
        <div className="flex max-w-full flex-wrap justify-end gap-2">
          {parsed.attachments.map((file, i) => (
            <AttachmentChip key={i} attachment={file} />
          ))}
        </div>
      )}
      {parsed.body && (
        <div
          className="native-user-bubble max-w-full whitespace-pre-wrap break-words"
          data-testid="user-bubble"
        >
          {parsed.body}
        </div>
      )}
      <MessageTools user><MessageActions text={copy} timestamp={message.timestamp} onQuote={onQuote} user /></MessageTools>
    </article>
  );
}, (a, b) => a.onQuote === b.onQuote && sameMessage(a.message, b.message));
function ToolStepRow({
  item,
  current,
}: {
  item: Extract<ActivityItem, { kind: 'tool' }>;
  current: boolean;
}) {
  const [all, setAll] = useState(false);
  const output = useRef<HTMLPreElement>(null);
  useLayoutEffect(() => {
    if (current && output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [item.output, current]);
  let formatted = item.text;
  try {
    formatted = JSON.stringify(JSON.parse(formatted), null, 2);
  } catch {
    /* Pi can truncate long arguments at the projection boundary. */
  }
  formatted = hideUploadPaths(formatted);
  return (
    <Collapsible key={current ? 'live' : 'settled'} defaultOpen={current} className="group/tool min-w-0" data-testid="tool-step">
      <CollapsibleTrigger className="native-step-trigger">
        {current ? (
          <Loader2 className="size-3 animate-spin text-amber-500 motion-reduce:animate-none" />
        ) : (
          <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
        )}
        <span className="max-w-[50%] truncate font-medium">{toolLabels[item.name] ?? item.name}</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">
          {summarizeToolArgs(item.name, item.text)}
        </span>
        <ChevronRight className="size-3 transition-transform duration-150 group-data-open/tool:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="native-code native-step-args">
          <div className="native-step-header">
            <code>{item.name}</code>
            <CopyButton text={formatted} label="复制工具参数" />
          </div>
          <pre
            data-testid="tool-json"
            className="max-h-72 overflow-auto whitespace-pre-wrap break-words p-3 text-xs"
          >
            {!all && formatted.length > 4000 ? formatted.slice(0, 4000) : formatted}
          </pre>
        </div>
        {!all && formatted.length > 4000 && (
          <button className="text-xs text-muted-foreground underline" onClick={() => setAll(true)}>
            展开全部（{formatted.length.toLocaleString()} 字符）
          </button>
        )}
        {item.output !== undefined && <pre ref={output} data-testid="tool-output" className="native-code my-2 max-h-56 overflow-auto whitespace-pre-wrap break-words p-3 text-[11px]">{hideUploadPaths(item.output)}</pre>}
      </CollapsibleContent>
    </Collapsible>
  );
}
export function TurnActivityDisclosure({
  activities,
  live = false,
  since,
  actions,
}: {
  activities: ActivityItem[];
  live?: boolean;
  since: number;
  actions?: ReactNode;
}) {
  const body = useRef<HTMLDivElement>(null);
  const previousLive = useRef(live);
  useLayoutEffect(() => {
    const node = body.current;
    const changed = previousLive.current !== live;
    previousLive.current = live;
    if (!node || !changed || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = node.animate([{ opacity: .65, transform: 'translateY(2px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(.2,.82,.3,1)' });
    return () => animation.cancel();
  }, [live]);
  const summary = live ? '正在处理' : '查看过程';
  const hidden = live ? Math.max(0, activities.length - LIVE_TOOL_STEP_WINDOW) : 0;
  return (
    <div ref={body}><Collapsible
      key={live ? 'working' : 'done'}
      data-testid="turn-activity"
      data-live={live}
      className="native-activity group/activity min-w-0"
    >
      <div className={actions ? 'native-turn-actions' : 'native-progress-summary'}>
        <CollapsibleTrigger
          className={actions ? 'native-icon' : 'inline-flex items-center gap-1.5 text-xs text-muted-foreground'}
          data-testid="turn-activity-trigger"
          aria-label={`${summary}（${activities.length} 步）`}
          title={summary}
        >
          {live ? <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" /> : <ListChecks className="size-4" />}
          {!actions && <><span>{summary}</span><ChevronRight className="size-3 group-data-open/activity:rotate-90" /></>}
          {live && <Elapsed since={since} />}
        </CollapsibleTrigger>
        {actions}
      </div>
      <CollapsibleContent>
        <div
          className="native-steps"
          data-testid="activity-body"
        >
          {hidden > 0 && (
            <p className="py-1 text-[11px] text-muted-foreground">+{hidden} 个更早步骤</p>
          )}
          {activities.slice(hidden).map((item, index) =>
            item.kind === 'thinking' ? (
              <Fold key={item.id} label="思考过程" defaultOpen>
                <p className="py-2 text-[13px] leading-6 whitespace-pre-wrap break-words text-muted-foreground">
                  {hideUploadPaths(item.text)}
                </p>
              </Fold>
            ) : (
              <ToolStepRow
                key={item.id}
                item={item}
                current={item.running ?? (live && hidden + index === activities.length - 1)}
              />
            ),
          )}
        </div>
      </CollapsibleContent>
    </Collapsible></div>
  );
}
function sameActivity(a: ActivityItem, b: ActivityItem) {
  if (a === b) return true;
  if (a.id !== b.id || a.text !== b.text) return false;
  if (a.kind === 'thinking') return b.kind === 'thinking';
  return b.kind === 'tool' && a.name === b.name && a.callId === b.callId &&
    a.output === b.output && a.running === b.running;
}

const AssistantMessageTurn = memo(function AssistantMessageTurn({
  message,
  activities,
  onQuote,
  assistantName,
  compactReceipt,
}: {
  compactReceipt: boolean;
  message: ThreadMessage;
  activities: ActivityItem[];
  onQuote: (text: string) => void;
  assistantName: string;
}) {
  // Errand Conversation.tsx: animate the same mounted body when streaming settles.
  const root = useRef<HTMLElement>(null), previousStreaming = useRef(Boolean(message.streaming));
  useLayoutEffect(() => {
    const settled = previousStreaming.current && !message.streaming;
    previousStreaming.current = Boolean(message.streaming);
    const body = root.current?.querySelector<HTMLElement>('[data-testid="assistant-prose"]');
    if (!settled || !body || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = body.animate([{ opacity: .65, transform: 'translate3d(-6px,4px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 260, easing: 'cubic-bezier(.2,.82,.3,1)' });
    return () => animation.cancel();
  }, [message.streaming]);
  const actions = !message.streaming && message.text && (
    <MessageActions text={message.text} timestamp={message.timestamp} onQuote={onQuote} />
  );
  return (
    <article
      ref={root}
      className="native-assistant-turn group/message flex min-w-0 gap-3"
      data-testid="assistant-turn"
      data-sequence={message.sequence}
      data-streaming={Boolean(message.streaming)}
    >
      <div className="native-assistant-body min-w-0 flex-1" aria-label={assistantName}>
        {message.text && <div className="native-assistant-content" data-testid="assistant-prose">
          {compactReceipt ? (
            <details className="native-schedule-confirmation">
              <summary>已安排<ChevronRight aria-hidden="true" /></summary>
              <Prose text={message.text} />
            </details>
          ) : <Prose text={message.text} streaming={message.streaming} />}
        </div>}
        {actions ? (
          <MessageTools>
            {activities.length ? <TurnActivityDisclosure activities={activities} since={message.timestamp} actions={actions} /> : actions}
          </MessageTools>
        ) : activities.length > 0 && (
          <TurnActivityDisclosure activities={activities} live={message.streaming} since={message.timestamp} />
        )}
      </div>
    </article>
  );
}, (a, b) => a.compactReceipt === b.compactReceipt && a.onQuote === b.onQuote && a.assistantName === b.assistantName &&
  sameMessage(a.message, b.message) && a.activities.length === b.activities.length &&
  a.activities.every((item, i) => sameActivity(item, b.activities[i]!)));
export function ChatTranscript({
  task,
  assistantName,
  onQuote,
  onLoadOlder,
  loadingOlder,
  children,
}: {
  task?: ThreadDetail;
  assistantName: string;
  onQuote: (text: string) => void;
  onLoadOlder: () => Promise<void>;
  loadingOlder: boolean;
  children: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null),
    column = useRef<HTMLDivElement>(null),
    returningTo = useRef<number | null>(null),
    stuck = useRef(true),
    [away, setAway] = useState(false);
  const knownRows = useRef<{ id?: string; rows: Set<Element> }>({ rows: new Set() });
  const animations = useRef(new Set<Animation>());
  const prefix = task?.streamPrefix;
  const messages = prefix?.messages ?? task?.messages;
  const tools = task?.streamTools;
  const activity = tools?.base ?? prefix?.activity ?? task?.activity;
  const questions = task?.questionHistory;
  const live = task && (task.streamRunning ?? liveStatuses.has(task.status));
  const partial = prefix ? task?.messages.at(-1) : undefined;
  const lastTimestamp = partial?.timestamp ?? messages?.at(-1)?.timestamp;
  const sequence = partial?.sequence;
  // Keep the same row keys across streaming and commit. A placeholder assigns
  // pending tools and question receipts without re-parsing history on each token.
  const timeline = useMemo(() => {
    if (!messages) return [];
    const rows = sequence === undefined || lastTimestamp === undefined ? messages : messages.concat({
      sequence, timestamp: lastTimestamp, text: '', streaming: true, role: 'assistant',
    });
    return buildChatTimeline(rows, activity, questions, live);
  }, [messages, activity, questions, sequence, lastTimestamp, live]);
  const schedules = task?.archived ? undefined : task?.followUp?.routines;
  const turns = useMemo(() => {
    function render(row: ChatTimelineEntry) {
      switch (row.kind) {
        case 'date':
          return (
            <div
              key={row.key}
              role="separator"
              aria-label={row.day}
              className="flex justify-center py-1"
            >
              <span className="native-chat-date">
                <time dateTime={new Date(row.timestamp).toISOString()}>
                  {messageDay.format(row.timestamp)} · {messageTime.format(row.timestamp)}
                </time>
              </span>
            </div>
          );
        case 'user':
          return (
            <UserMessageBubble
              key={row.key}
              message={row.message}
              parsed={row.parsed}
              onQuote={onQuote}
            />
          );
        case 'assistant':
          return (
            <AssistantMessageTurn
              key={row.key}
              message={row.message}
              activities={row.activities}
              compactReceipt={row.message === messages?.at(-1) && !live &&
                isScheduleConfirmation(row.message, row.activities, schedules, task?.id)}
              onQuote={onQuote}
              assistantName={assistantName}
            />
          );
        case 'question': {
          const { question, activities } = row;
          const clean = question.answer && parseUserMessage(question.answer.text);
          const answer = clean?.body || clean?.attachments.map(file => file.displayName).join(', ');
          const actions = <MessageActions text={question.text} timestamp={question.createdAt} onQuote={onQuote} />;
          return (
            <div key={row.key} className="native-question-exchange" data-testid="question-receipt">
              <div className="native-assistant-body group/message" aria-label={assistantName}>
                <div className="native-assistant-content whitespace-pre-wrap">
                  {question.text}
                  {question.detail && <p className="mt-2 text-sm">{question.detail}</p>}
                </div>
                <MessageTools>
                  {activities.length ? <TurnActivityDisclosure activities={activities} since={question.createdAt} actions={actions} /> : actions}
                </MessageTools>
              </div>
              {question.status === 'answered' && answer ? (
                <div className="native-user-turn group/message self-end" aria-label="你的答复">
                  <div className="native-user-bubble whitespace-pre-wrap">{answer}</div>
                  <MessageTools user><MessageActions text={answer} onQuote={onQuote} user /></MessageTools>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">{question.status === 'answered' ? '已答复' : '问题已结束'}</span>
              )}
            </div>
          );
        }
        case 'activity':
          return (
            <div key={row.key}>
              <TurnActivityDisclosure
                activities={row.activities}
                live={row.live}
                since={lastTimestamp ?? Date.now()}
              />
            </div>
          );
      }
    }
    return prepareChatRows(timeline, render);
  }, [timeline, lastTimestamp, onQuote, assistantName, live, messages, schedules, task?.id]);
  const rendered = useMemo(() => turns(tools?.updates, partial,
    prefix ? task?.activity.slice(prefix.activity.length) : undefined),
  [turns, tools, partial, prefix, task?.activity]);
  const anchor = useRef<{ element: HTMLElement; y: number; before: number } | null>(null);
  useLayoutEffect(() => {
    const saved = anchor.current;
    const element = scroller.current;
    if (!saved || !element || loadingOlder) return;
    anchor.current = null;
    if (saved.before !== task?.before && element.contains(saved.element)) {
      element.scrollTop += saved.element.getBoundingClientRect().top + element.scrollTop - saved.y;
      stuck.current = element.scrollHeight - element.clientHeight - element.scrollTop < STICK_DISTANCE_PX;
      setAway(!stuck.current);
    }
  }, [loadingOlder, task?.before]);
  useLayoutEffect(() => {
    const rows = [...(scroller.current?.querySelectorAll('article[data-testid$="-turn"]') ?? [])];
    const initial = knownRows.current.id !== task?.id || knownRows.current.rows.size === 0;
    if (!initial && stuck.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) for (const row of rows) {
      if (knownRows.current.rows.has(row)) continue;
      const animation = row.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(.2,.82,.3,1)' });
      animations.current.add(animation);
      animation.onfinish = () => animations.current.delete(animation);
    }
    knownRows.current = { id: task?.id, rows: new Set(rows) };
  }, [timeline.length, task?.id, task?.before, timeline.at(-1)?.key]);
  useLayoutEffect(() => {
    if (scroller.current && stuck.current)
      scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [rendered]);
  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element || !column.current || typeof ResizeObserver === 'undefined') return;
    // Tool disclosures, attachments and the composer can resize after React commits.
    const observer = new ResizeObserver(() => {
      if (stuck.current && returningTo.current === null) element.scrollTop = element.scrollHeight;
    });
    observer.observe(column.current);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => { for (const animation of animations.current) animation.cancel(); }, []);
  useEffect(() => {
    returningTo.current = null;
    stuck.current = true;
    setAway(false);
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [task?.id]);
  const older = async () => {
    const element = scroller.current;
    if (!element) return;
    returningTo.current = null;
    stuck.current = false;
    const first = element.querySelector<HTMLElement>('article[data-sequence]');
    if (first && task?.before)
      anchor.current = { element: first, y: first.getBoundingClientRect().top + element.scrollTop, before: task.before };
    await onLoadOlder();
  };
  function endReturn(element: HTMLDivElement) {
    const target = returningTo.current;
    if (target === null) return;
    returningTo.current = null;
    // Only correct a completed jump. An interrupted scroll belongs to the reader.
    if (element.scrollTop >= target - 1) element.scrollTop = element.scrollHeight;
    stuck.current = element.scrollHeight - element.clientHeight - element.scrollTop < STICK_DISTANCE_PX;
    setAway(!stuck.current);
  }
  return (
    <div className="native-transcript relative min-h-0 flex-1">
      <div
        ref={scroller}
        className="native-chat-scroll h-full overflow-y-auto [scrollbar-gutter:stable] [overflow-anchor:none]"
        data-testid="chat-scroll"
        data-empty={!task?.messages.length}
        onScrollEnd={event => endReturn(event.currentTarget)}
        onScroll={(event) => {
          const element = event.currentTarget;
          if (returningTo.current !== null) {
            if (element.scrollTop >= returningTo.current - 1) endReturn(element);
            return;
          }
          stuck.current =
            element.scrollHeight - element.scrollTop - element.clientHeight < STICK_DISTANCE_PX;
          setAway(!stuck.current);
        }}
      >
        <div
          ref={column}
          className="native-chat-column"
          role="log"
          aria-live="off"
          aria-label="会话记录"
        >
          {task?.before && (
            <Button
              variant="ghost"
              disabled={loadingOlder}
              className="native-history-button self-center text-xs text-muted-foreground"
              onClick={() => void older()}
            >
              {loadingOlder ? '正在读取…' : '加载更早消息'}
            </Button>
          )}
          {rendered}
          {children}
        </div>
      </div>
      {away && (
        <button
          aria-label="回到底部"
          className="native-jump-latest absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full border bg-background shadow-sm"
          title="回到底部"
          onClick={() => {
            const element = scroller.current;
            if (!element) return;
            const smooth = 'onscrollend' in element && !document.documentElement.hasAttribute('data-reduce-motion')
              && !matchMedia('(prefers-reduced-motion: reduce)').matches;
            const target = element.scrollHeight - element.clientHeight;
            returningTo.current = smooth && target > element.scrollTop + 1 ? target : null;
            stuck.current = returningTo.current === null;
            setAway(false);
            element.scrollTo({ top: target, behavior: smooth ? 'smooth' : 'instant' });
          }}
        >
          <ArrowDown className="size-4" />
        </button>
      )}
    </div>
  );
}
