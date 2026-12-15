import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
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

export function CompanionAvatar({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span className={`native-companion-avatar ${className}`} role="img" aria-label={name}>
      <img src={kadaIcon} alt="" draggable={false} />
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
