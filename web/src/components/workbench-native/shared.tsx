import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import {
  Check,
  CircleAlert,
  ChevronRight,
  Copy,
  FileCode,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
export { PageEmptyState as EmptyState } from '@/components/ui/empty';
import type { ComponentProps } from 'react';
import { message } from '@/lib/api';
import kadaIcon from '@/assets/kada-companion.png';
import type { ThreadDetail } from './types';
import { liveStatuses } from './types';

export type CompanionMood = 'idle' | 'working' | 'waiting' | 'happy' | 'error' | 'sleep';

const missingCompanionClips = new Set<string>();

export function resolveCompanionMood({
  task,
  error = false,
  happy = false,
}: {
  task?: ThreadDetail;
  error?: boolean;
  happy?: boolean;
}): CompanionMood {
  if (happy) return 'happy';
  const failed = Boolean(task && ['failed', 'blocked', 'interrupted', 'budget_limited'].includes(task.status));
  if (error || failed) return 'error';
  const approval = task?.approvals.some((item) => item.status === 'pending' && !item.decision);
  const waiting =
    approval ||
    Boolean(task?.userQuestion) ||
    Boolean(
      task &&
        ['awaiting_confirmation', 'clarifying', 'waiting_user', 'waiting_assistant', 'needs_attention'].includes(
          task.status,
        ),
    );
  if (waiting) return 'waiting';
  const working = Boolean(task && !task.archived && (task.streamRunning || liveStatuses.has(task.status)));
  if (working) return 'working';
  if (task && (task.archived || task.status === 'paused')) return 'sleep';
  return 'idle';
}

export function animateCompanionFlight(
  element: HTMLElement | null | undefined,
  from: DOMRect | null | undefined,
  duration: number,
) {
  if (!from || !element || typeof element.animate !== 'function' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.hasAttribute('data-reduce-motion')) return;

  const to = element.getBoundingClientRect();
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  const scale = to.width > 0 ? from.width / to.width : 1;
  return element.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      { transform: 'translate(0px, 0px) scale(1)' },
    ],
    { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
}

export function CompanionAvatar({
  name,
  state = 'idle',
  interactive = false,
  className = '',
  onClick,
  avatarRef,
  tabIndex,
}: {
  name: string;
  state?: CompanionMood;
  interactive?: boolean;
  className?: string;
  onClick?: () => void;
  avatarRef?: Ref<HTMLButtonElement | HTMLSpanElement>;
  tabIndex?: number;
}) {
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const [poked, setPoked] = useState(false);
  const [pokeHappy, setPokeHappy] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [failedUrl, setFailedUrl] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const pokeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const moodTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pokeFrame = useRef<number>(undefined);

  useEffect(
    () => () => {
      clearTimeout(pokeTimer.current);
      clearTimeout(moodTimer.current);
      if (pokeFrame.current !== undefined) cancelAnimationFrame(pokeFrame.current);
    },
    [],
  );

  const effectiveState: CompanionMood = pokeHappy ? 'happy' : state;
  const candidateUrl = reducedMotion ? '' : `/workbench/companion/${effectiveState}.mp4`;
  const clipUrl =
    candidateUrl && candidateUrl !== failedUrl && !missingCompanionClips.has(candidateUrl) ? candidateUrl : '';

  useEffect(() => {
    if (!clipUrl) {
      setVideoReady(false);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    setVideoReady(video.readyState >= 2);
    const playPromise = video.play?.();
    if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
  }, [clipUrl]);

  const poke = () => {
    clearTimeout(pokeTimer.current);
    clearTimeout(moodTimer.current);
    setPokeHappy(true);
    setPoked(false);
    if (pokeFrame.current !== undefined) cancelAnimationFrame(pokeFrame.current);
    pokeFrame.current = requestAnimationFrame(() => setPoked(true));
    pokeTimer.current = setTimeout(() => setPoked(false), 620);
    moodTimer.current = setTimeout(() => setPokeHappy(false), 3600);
  };

  const media = (
    <>
      <img className="native-companion-fallback" src={kadaIcon} alt="" draggable={false} />
      {clipUrl && (
        <video
          ref={videoRef}
          className={`native-companion-video${videoReady ? ' is-ready' : ''}`}
          src={clipUrl}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          onLoadedData={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => {
            missingCompanionClips.add(clipUrl);
            setFailedUrl(clipUrl);
            setVideoReady(false);
          }}
        />
      )}
    </>
  );

  if (interactive) {
    return (
      <button
        ref={avatarRef as Ref<HTMLButtonElement>}
        type="button"
        className={`native-companion-avatar native-companion-trigger ${className}`.trim()}
        data-companion-state={effectiveState}
        data-video-ready={videoReady ? 'true' : 'false'}
        data-poked={poked ? 'true' : undefined}
        aria-label={onClick ? '打开 ' + name + ' 的资料' : `${name}（点击互动）`}
        title={onClick ? '查看助手资料' : '点击与 ' + name + ' 互动'}
        tabIndex={tabIndex}
        onClick={() => {
          poke();
          onClick?.();
        }}
      >
        {media}
      </button>
    );
  }

  return (
    <span
      ref={avatarRef as Ref<HTMLSpanElement>}
      className={`native-companion-avatar ${className}`.trim()}
      data-companion-state={effectiveState}
      data-video-ready={videoReady ? 'true' : 'false'}
      role="img"
      aria-label={name}
      tabIndex={tabIndex}
    >
      {media}
    </span>
  );
}

export function CopyButton({
  text,
  label = '复制',
  className = '',
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false),
    timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? '已复制' : label}
      title={copied ? '已复制' : label}
      data-copied={copied}
      className={`native-icon ${className}`}
      onClick={() => {
        if (!navigator.clipboard?.writeText) { toast.error('当前浏览器不支持自动复制，请手动复制。'); return; }
        void navigator.clipboard
          .writeText(text)
          .then(() => {
            setCopied(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 1800);
          })
          .catch((error) => toast.error(message(error)));
      }}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      <span className="sr-only" role="status">
        {copied ? '已复制' : ''}
      </span>
    </Button>
  );
}
export function AsyncButton({
  action,
  children,
  disabled,
  ...props
}: Omit<ComponentProps<typeof Button>, 'onClick'> & { action: () => Promise<unknown> }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      {...props}
      disabled={disabled || busy}
      aria-busy={busy}
      onClick={() => {
        if (busy) return;
        setBusy(true);
        void action()
          .catch((error) => toast.error(message(error)))
          .finally(() => setBusy(false));
      }}
    >
      {children}
    </Button>
  );
}
export function FileIcon({ name }: { name: string }) {
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(name) ? (
    <ImageIcon />
  ) : /\.(csv|tsv|xlsx?)$/i.test(name) ? (
    <FileSpreadsheet />
  ) : /\.(html?|json|[jt]sx?|py|css)$/i.test(name) ? (
    <FileCode />
  ) : (
    <FileText />
  );
}
export function Fold({
  label,
  children,
  defaultOpen = false,
  className = '',
}: {
  label: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <Collapsible defaultOpen={defaultOpen} className={`native-fold group/fold ${className}`}>
      <CollapsibleTrigger className="flex min-w-0 items-center gap-2 rounded-lg py-1.5 text-[12px] text-muted-foreground hover:text-foreground">
        <ChevronRight className="size-3.5 transition-transform duration-150 group-data-open/fold:rotate-90" />
        {label}
      </CollapsibleTrigger>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  );
}
export function NativeDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="native-dialog max-h-[calc(100dvh-32px)] overflow-y-auto sm:max-w-[540px]">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description ?? '在当前工作区完成设置。'}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function LoadingState() {
  return (
    <div role="status" className="native-view-state">
      正在读取…
    </div>
  );
}
export function ErrorState({ error }: { error: string }) {
  return (
    <div role="alert" className="native-view-state">
      <CircleAlert aria-hidden="true" />
      <p>{error}</p>
    </div>
  );
}
export const when = (at?: number | string) =>
  at
    ? new Date(at).toLocaleString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '尚未安排';
export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query),
      change = () => setMatches(media.matches);
    change();
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, [query]);
  return matches;
}
export function useResource<T>(loader: (signal?: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T>(),
    [error, setError] = useState('');
  const reload = useCallback(async () => {
    const value = await loader();
    setData(value);
    setError('');
    return value;
  }, [loader]);
  useEffect(() => {
    const controller = new AbortController();
    setData(undefined);
    void loader(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) {
          setData(value);
          setError('');
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(message(error));
      });
    return () => controller.abort();
  }, [loader]);
  return { data, setData, error, reload };
}
