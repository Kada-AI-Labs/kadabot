import { useEffect, useState } from 'react';
import { Folder, MoreHorizontal, Plus, X } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Link } from 'react-router-dom';
import { Popover } from '@base-ui/react/popover';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { openCommandPalette } from '@/components/shell/ProductShell';
import { productDestinations, useCurrentDestination } from '@/components/shell/ProductRail';
import type { DirectoryPayload } from './types';
import { statusLabels } from './types';
import { useMedia, when } from './shared';

function relativeTime(createdAt: number, now: number) {
  const minutes = Math.floor((now - createdAt) / 60000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return minutes + '分钟前';
  if (minutes < 1440) return Math.floor(minutes / 60) + '小时前';
  if (minutes < 10080) return Math.floor(minutes / 1440) + '天前';
  const day = new Date(createdAt);
  return (day.getMonth() + 1) + '/' + day.getDate();
}

export function ThreadSidebar({
  directory,
  selected,
  open,
  onOpenChange,
  onSelect,
  onNew,
  prompts, activePrompt, onPrompt, onDiscard, busy,
}: {
  directory?: DirectoryPayload;
  selected?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  prompts: { key: string; title: string }[];
  activePrompt?: string;
  onPrompt: (key: string) => void;
  onDiscard: (key: string) => void;
  busy: boolean;
}) {
  const [filter, setFilter] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const mobile = useMedia('(max-width: 899px)');
  const activeView = useCurrentDestination();
  useEffect(() => {
    if (mobile) onOpenChange(false);
  }, [mobile, onOpenChange]);
  const visibleDrafts = prompts.filter(row => row.title.toLowerCase().includes(filter.toLowerCase()));
  const groups = [
    ['pending', '待处理'],
    ['running', '进行中'],
    ['delivered', '最近'],
    ['closed', '已归档'],
  ];
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, [open]);
  const body = (
    <>
      <div className="native-thread-heading">
        <h2 className="sr-only">会话</h2>
        <label className="native-thread-search">
          <KadaIcon name="search" size={18} />
          <input value={filter} onChange={event => setFilter(event.target.value)} placeholder="搜索" aria-label="筛选会话" />
        </label>
        <Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Popover.Trigger render={<Button variant="ghost" size="icon" className="native-sidebar-action" />} aria-label="会话目录选项">
            <MoreHorizontal className="size-4" />
          </Popover.Trigger>
          <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={6} className="native-popover-positioner">
            <Popover.Popup className="native-popover native-tools-menu" aria-label="会话目录选项">
              <Button variant="ghost" className="native-menu-action" onClick={() => { setMenuOpen(false); if (mobile) onOpenChange(false); openCommandPalette(); }}><KadaIcon name="search" size={20} />搜索页面与会话</Button>
              <Button variant="ghost" className="native-menu-action" onClick={() => { setMenuOpen(false); onNew(); if (mobile) onOpenChange(false); }}><Plus />新聊天</Button>
            </Popover.Popup>
          </Popover.Positioner></Popover.Portal>
        </Popover.Root>
      </div>
      <Button
        variant="ghost"
        className="native-new-thread"
        aria-current={!selected && !activePrompt && activeView === 'new' ? 'page' : undefined}
        onClick={() => {
          onNew();
          if (mobile) onOpenChange(false);
        }}
      >
        <span>新聊天</span><Plus className="size-4" />
      </Button>
      <nav
        className="native-thread-list min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]"
        aria-label="会话列表"
      >
        {visibleDrafts.length > 0 && (
          <section className="mb-5">
            <h2 className="native-thread-group-title">草稿</h2>
            {visibleDrafts.map(row => (
              <div className="flex items-center" key={row.key}>
                <Button variant="ghost" className="native-thread min-w-0 flex-1" disabled={busy}
                  aria-current={row.key === activePrompt ? 'page' : undefined}
                  onClick={() => { onPrompt(row.key); if (mobile) onOpenChange(false); }}>
                  <span className="min-w-0 flex-1 truncate">{row.title}</span>
                </Button>
                <Button variant="ghost" size="icon" aria-label={'移除草稿 ' + row.title}
                  disabled={busy} onClick={() => onDiscard(row.key)}><X /></Button>
              </div>
            ))}
          </section>
        )}
        {groups.map(([key, label]) => {
          const rows =
            directory?.threads.filter(
              (thread) =>
                (key === 'delivered'
                  ? !['pending', 'running', 'closed', 'archived'].includes(thread.group)
                  : key === 'closed'
                    ? ['closed', 'archived'].includes(thread.group)
                    : thread.group === key) &&
                thread.title.toLowerCase().includes(filter.toLowerCase()),
            ) ?? [];
          return (
            rows.length > 0 && (
              <section className="mb-5" key={key}>
                <h2 className="native-thread-group-title">
                  {label} <span className="ml-1 tabular-nums">{rows.length}</span>
                </h2>
                {rows.map((thread) => (
                  <Button
                    variant="ghost"
                    key={thread.id}
                    className="native-thread"
                    title={thread.title + ' · ' + when(thread.createdAt)}
                    aria-current={selected === thread.id ? 'page' : undefined}
                    onClick={() => {
                      onSelect(thread.id);
                      if (mobile) onOpenChange(false);
                    }}
                  >
                    <span className="native-thread-dot" data-state={key} aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{thread.title}</span>
                    <span className="sr-only">{statusLabels[thread.status]}</span>
                    <time dateTime={new Date(thread.createdAt).toISOString()}>{relativeTime(thread.createdAt, now)}</time>
                  </Button>
                ))}
              </section>
            )
          );
        })}
        {directory && !filter && !directory.threads.length && !visibleDrafts.length &&
          <p className="native-thread-hint">暂无历史会话</p>}
        {filter && !visibleDrafts.length &&
          !directory?.threads.some((thread) =>
            thread.title.toLowerCase().includes(filter.toLowerCase()),
          ) && <p className="p-2 text-xs text-muted-foreground">没有匹配的会话</p>}
      </nav>
      {mobile && (
        <nav className="native-sidebar-pages" aria-label="所有页面">
          {productDestinations.map((item) => (
            <Link key={item.view} to={item.path} aria-current={item.view === activeView ? 'page' : undefined} onClick={() => onOpenChange(false)}>
              <KadaIcon name={item.view} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      )}
      <div className="native-thread-workspace">
        <Folder aria-hidden="true" />
        <p className="truncate" title={directory?.workspace}>
          {directory?.workspace.split(/[\\/]/).at(-1) ?? '本机工作区'}
        </p>
      </div>
    </>
  );
  if (mobile)
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="native-sidebar-sheet top-0! left-0! flex! h-full! w-[280px]! max-w-[calc(100%-40px)]! translate-x-0! translate-y-0! flex-col! gap-0! rounded-l-none! p-4! pt-8!"
          aria-label="会话目录"
        >
          <DialogTitle className="sr-only">会话目录</DialogTitle>
          <DialogDescription className="sr-only">切换或创建当前工作区的会话</DialogDescription>
          {body}
        </DialogContent>
      </Dialog>
    );
  return open ? (
    <aside
      className="native-thread-sidebar"
      data-testid="thread-sidebar"
    >
      {body}
    </aside>
  ) : null;
}
