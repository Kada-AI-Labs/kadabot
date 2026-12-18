// Presentation follows the user's Muse screenshots (2026-12-12); no Muse source/assets copied.
// Kada identity, Base UI controls and task/stream projections remain local.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ChevronRight, History, Loader2, Menu, MoreHorizontal, PanelLeftClose, PanelRight } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { ThemeToggle, openCommandPalette } from '@/components/shell/ProductShell';
import { Button } from '@/components/ui/button';
import type { StreamStatus } from '@/lib/chat-stream';
import { animateCompanionFlight, CompanionAvatar, resolveCompanionMood } from './shared';
import type { DirectoryPayload, ExecutionMode, ThreadDetail } from './types';
import { liveStatuses, statusLabels } from './types';
import { VoiceCallEntry } from './VoiceCallEntry';

export function CompanionHeader({
  name,
  task,
  loading,
  error,
  streamStatus,
  sidebarOpen,
  onSidebarToggle,
  inspectorOpen,
  onInspectorToggle,
  onProfile,
  avatarRef,
  consumeFlightRect,
  directory,
  busy,
  executionMode,
  onSessionOptions,
  onConfigureVoice,
}: {
  name: string;
  task?: ThreadDetail;
  loading: boolean;
  error: boolean;
  streamStatus: StreamStatus;
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  inspectorOpen: boolean;
  onInspectorToggle: () => void;
  onProfile: () => void;
  avatarRef?: RefObject<HTMLButtonElement | null>;
  consumeFlightRect?: () => DOMRect | null;
  directory?: DirectoryPayload;
  busy: boolean;
  executionMode: ExecutionMode;
  onSessionOptions: () => void;
  onConfigureVoice: () => Promise<void>;
}) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [completedHappy, setCompletedHappy] = useState(false);
  const previousTask = useRef<{ id: string; status: string } | null>(null);
  const previousInspectorOpen = useRef(inspectorOpen);
  const happyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const prev = previousTask.current;
    previousTask.current = task ? { id: task.id, status: task.status } : null;
    if (!task) {
      clearTimeout(happyTimer.current);
      setCompletedHappy(false);
      return;
    }
    const justCompleted =
      prev?.id === task.id && prev.status !== 'completed' && task.status === 'completed';
    if (justCompleted) {
      setCompletedHappy(true);
      clearTimeout(happyTimer.current);
      happyTimer.current = setTimeout(() => setCompletedHappy(false), 6000);
    } else if (prev?.id !== task.id || task.status !== 'completed') {
      clearTimeout(happyTimer.current);
      setCompletedHappy(false);
    }
  }, [task?.id, task?.status]);
  useEffect(() => () => clearTimeout(happyTimer.current), []);
  useLayoutEffect(() => {
    const wasOpen = previousInspectorOpen.current;
    previousInspectorOpen.current = inspectorOpen;
    if (!wasOpen || inspectorOpen) return;
    const flight = animateCompanionFlight(avatarRef?.current, consumeFlightRect?.(), 340);
    return () => flight?.cancel();
  }, [avatarRef, consumeFlightRect, inspectorOpen]);
  const approval = task?.approvals.some((item) => item.status === 'pending' && !item.decision);
  const waiting = approval || Boolean(task?.userQuestion) || Boolean(task &&
    ['awaiting_confirmation', 'clarifying', 'waiting_user', 'waiting_assistant', 'needs_attention'].includes(task.status));
  const failed = Boolean(task && ['failed', 'blocked', 'interrupted', 'budget_limited'].includes(task.status));
  const working = Boolean(task && !task.archived && !waiting && !failed &&
    (task.streamRunning || liveStatuses.has(task.status)));
  const companionMood = resolveCompanionMood({ task, error, happy: completedHappy });
  const status = task?.archived ? '已归档 · 只读'
    : approval ? '等待你批准'
      : task?.userQuestion?.credential ? '等待填写凭据'
        : task?.userQuestion?.browserSignIn ? '等待网页登录'
          : task?.userQuestion ? '等待你答复'
            : task ? (task.status === 'answered' || task.status === 'completed' ? '' : statusLabels[task.status] ?? task.status)
              : loading ? '正在读取会话' : '';
  const reconnecting = Boolean(task && streamStatus === 'reconnecting');

  return (
    <header className="native-companion-header" data-testid="workbench-header" data-inspector-open={inspectorOpen || undefined}>
      <div className="native-companion-leading">
        <Button
          variant="ghost"
          size="icon"
          className="native-companion-control"
          aria-label="切换会话侧栏"
          title={sidebarOpen ? '收起会话侧栏' : '打开会话侧栏'}
          aria-expanded={sidebarOpen}
          onClick={onSidebarToggle}
        >
          {sidebarOpen ? <PanelLeftClose /> : <Menu />}
        </Button>
      </div>
      <div className="native-companion-identity" aria-hidden={inspectorOpen || undefined} inert={inspectorOpen}>
        <CompanionAvatar
          name={name}
          state={companionMood}
          interactive
          onClick={onProfile}
          avatarRef={avatarRef}
          tabIndex={inspectorOpen ? -1 : undefined}
        />
        <div className="native-companion-nameplate">
          <h1><button type="button" className="native-profile-trigger" title={name} aria-label={'查看助手资料 · ' + name} onClick={onProfile} tabIndex={inspectorOpen ? -1 : undefined}>
            <span>{name}</span><ChevronRight aria-hidden="true" size={13} />
          </button></h1>
        </div>
        <div
          className="native-companion-status"
          data-tone={error || failed ? 'error' : waiting ? 'waiting' : working ? 'working' : 'idle'}
          role="status"
        >
          {working && <Loader2 className="size-3 animate-spin motion-reduce:animate-none" />}
          {status && <span>{status}</span>}
          {reconnecting && (
            <span className="native-stream-status" data-testid="stream-reconnecting">
              {status && ' · '}重新连接中
            </span>
          )}
          {error && <span>{status || reconnecting ? ' · ' : ''}读取遇到问题</span>}
        </div>
        {task?.title && <p className="sr-only">{task.title}</p>}
      </div>
      <div className="native-companion-trailing">
        <VoiceCallEntry task={task} directory={directory} disabled={busy} onConfigure={onConfigureVoice} />
        <Button variant="ghost" size="icon" className="native-companion-control native-history-control"
          aria-label="聊天记录" title={sidebarOpen ? '收起聊天记录' : '打开聊天记录'} aria-expanded={sidebarOpen} onClick={onSidebarToggle}>
          <History />
        </Button>
        <Button variant="ghost" size="icon" className="native-companion-control"
          aria-label={`会话选项（${executionMode === 'direct' ? '直接执行' : '先确认方案'}）`}
          title={`会话选项 · ${executionMode === 'direct' ? '直接执行' : '先确认方案'}`}
          disabled={!directory || loading} onClick={onSessionOptions}>
          <KadaIcon name="settings" size={18} />
        </Button>
        <Popover.Root open={toolsOpen} onOpenChange={setToolsOpen}>
          <Popover.Trigger
            render={<Button variant="ghost" size="icon" className="native-companion-control" />}
            aria-label="会话工具"
            title="会话工具"
          >
            <MoreHorizontal />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner side="bottom" align="end" sideOffset={8} className="native-popover-positioner">
              <Popover.Popup className="native-popover native-tools-menu" aria-label="会话工具">
                <Button variant="ghost" className="native-menu-action" onClick={() => {
                  setToolsOpen(false);
                  openCommandPalette();
                }}>
                  <KadaIcon name="search" size={20} />
                  <span>搜索页面与会话</span>
                  <kbd>Ctrl K</kbd>
                </Button>
                <Button
                  variant="ghost"
                  className="native-menu-action"
                  aria-pressed={inspectorOpen}
                  onClick={() => {
                    setToolsOpen(false);
                    onInspectorToggle();
                  }}
                >
                  <PanelRight />
                  <span>{inspectorOpen ? '收起助手详情' : '任务与助手详情'}</span>
                  <kbd>Ctrl .</kbd>
                </Button>
                <div className="native-theme-option">
                  <span>外观</span>
                  <ThemeToggle />
                </div>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </div>
    </header>
  );
}
