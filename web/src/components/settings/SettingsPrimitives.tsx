import { Check, Copy, Terminal } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { KadaIcon } from '@/components/ui/kada-icon';
import { hubLabel, hubOf, hubSubPanels, settingsAccessNotice, settingsPath, type Panel } from './directory';
import { useEffect, useId, useRef, useState, type ReactNode, type ComponentProps, type MouseEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { PageEmptyState } from '@/components/ui/empty';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';
import { canOpen, message } from '@/lib/api';

export function SettingsPageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  // Only SettingsShell supplies a panel. Workbench headers share the presentation.
  const current = useOutletContext<Panel['key'] | null>();
  const hub = current && hubOf(current);
  return <>
    <header className="page-header settings-page-header">
      <div className="settings-page-heading">
        <h1>{hub ? hubLabel(hub) : title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="settings-header-actions">{action}</div>}
    </header>
    {hub && current && <SettingsHubNav hub={hub} current={current} />}
  </>;
}

export function useSettingsLinks(connecting = false) {
  const [blocked, setBlocked] = useState<Panel['key']>();
  function linkTo(key: Panel['key']) {
    return {
      to: settingsPath(key),
      onClick(event: MouseEvent<HTMLAnchorElement>) {
        if (settingsAccessNotice(key, connecting)) {
          event.preventDefault();
          setBlocked(key);
        } else setBlocked(undefined);
      },
    };
  }
  return { linkTo, blocked, notice: blocked ? settingsAccessNotice(blocked, connecting) : '' };
}

export function SettingsHubNav({ hub, current }: { hub: Panel['key']; current: Panel['key'] }) {
  const panels = hubSubPanels(hub);
  const { linkTo, notice } = useSettingsLinks();
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = nav.current;
    if (bar && bar.scrollWidth > bar.clientWidth) {
      bar.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [current]);
  if (!panels.length) return null;
  return <div className="settings-hub">
    <nav ref={nav} className="settings-hub-nav" aria-label={hubLabel(hub)}>
      {panels.map(({ key, label }) => key === current
        ? <span key={key} aria-current="page">{label}</span>
        : <Link key={key} {...linkTo(key)}>{label}
          {key === 'connections' && !canOpen(key) && <Terminal aria-label="需从终端打开" />}
        </Link>)}
    </nav>
    {notice && <p className="settings-access-notice" role="status">{notice}</p>}
  </div>;
}

export function SettingsDestination({ panel, children, variant = 'default' }: {
  panel: Panel['key']; children: ReactNode; variant?: 'default' | 'outline';
}) {
  const { linkTo, notice } = useSettingsLinks();
  return <>
    <Button variant={variant} nativeButton={false} render={<Link {...linkTo(panel)} />}>{children}</Button>
    {notice && <p role="status" className="settings-access-notice">{notice}</p>}
  </>;
}

export function SettingsBentoRow({ children, label }: { children: ReactNode; label: string }) {
  return <section className="settings-bento" aria-label={label}>{children}</section>;
}

export function SettingsActionGrid({ children, columns = 3, title }: { children: ReactNode; columns?: 2 | 3; title?: string }) {
  const heading = useId();
  const grid = <div className="settings-action-grid" data-columns={columns}>{children}</div>;
  return title ? <section className="settings-actions" aria-labelledby={heading}>
    <h2 id={heading}>{title}</h2>{grid}
  </section> : grid;
}

export function budgetPercent(used: number, limit: number | null) {
  if (limit === null || limit <= 0) return null;
  if (used >= limit) return 100;
  // Normalize decimal ratios such as $0.08 / $0.10 without rounding up to the cap.
  const percent = Math.max(0, used / limit * 100);
  const normalized = Number(percent.toPrecision(12));
  return normalized === 100 ? percent : normalized;
}

export function PrecisionMeter({ used, limit, compact = false }: {
  used: number; limit: number | null; compact?: boolean;
}) {
  const count = compact ? 20 : 28;
  const percent = budgetPercent(used, limit);
  const tone = percent === null ? 'idle' : percent >= 100 ? 'error' : percent >= 80 ? 'warning' : 'brand';
  const label = percent === null ? '按用量估算'
    : '已用 ' + (percent > 0 && percent < 1 ? '<1' : Math.floor(percent)) + '%';
  return <div className="precision-meter" data-tone={tone} data-compact={compact}>
    <div className="meter-ticks" {...(percent === null ? { 'aria-hidden': true } : {
      role: 'progressbar', 'aria-label': '每日预算使用进度', 'aria-valuenow': percent,
      'aria-valuetext': label,
    })}>
      {Array.from({ length: count }, (_, index) => {
        const fill = Math.min(100, (percent ?? 0) * count - index * 100);
        return <span key={index}>{fill > 0 && <i style={{ width: fill + '%' }} />}</span>;
      })}
    </div>
    <div className="meter-scale">
      <span>$0</span><span>{label}</span>
      <span>{percent === null ? '不限' : '$' + limit?.toLocaleString('en-US', { maximumFractionDigits: 6 })}</span>
    </div>
  </div>;
}

export function SettingsSlideDrawer({ open, onOpenChange, title, children, footer }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: ReactNode; children: ReactNode; footer?: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="settings-drawer" overlayClassName="settings-drawer-overlay"
      initialFocus={() => heading.current?.parentElement?.querySelector<HTMLElement>('[data-drawer-focus]') ?? heading.current}>
      <DialogTitle className="drawer-heading" tabIndex={-1} ref={heading}>{title}</DialogTitle>
      <div className="drawer-scroll">{children}</div>
      {footer && <footer className="drawer-footer">{footer}</footer>}
    </DialogContent>
  </Dialog>;
}

export function SettingsGuideGrid({ title, layout = 'bento', children }: {
  title: string; layout?: 'grid' | 'bento'; children: ReactNode;
}) {
  if (layout === 'bento') return <section className="capability-grid" aria-label={title}>{children}</section>;
  return <section className="settings-guides" aria-label={title}>
    <h2>{title}</h2>
    <div className="settings-guide-grid" data-columns="3">{children}</div>
  </section>;
}

export function SettingsGuideCard({ icon, title, description, action, badge }: {
  icon: ReactNode; title: ReactNode; description: string; action?: ReactNode; badge?: ReactNode;
}) {
  const heading = useId();
  return <article className="bento-card settings-guide-card" aria-labelledby={heading}>
    <span className="settings-icon-well" aria-hidden="true">{icon}</span>
    <div className="settings-guide-copy">
      <h3 id={heading}>{title}</h3>
      <p>{description}</p>
    </div>
    {badge}
    {action && <div className="settings-guide-action">{action}</div>}
  </article>;
}

export function SettingsStatusGrid({ label, columns = 3, children }: {
  label: string; columns?: 3 | 4; children: ReactNode;
}) {
  return <dl className="settings-status-grid" data-columns={columns} aria-label={label}>{children}</dl>;
}

export function SettingsMetricCard({ label, children, description }: {
  label: string; children: ReactNode; description?: string;
}) {
  return <div className="settings-metric">
    <dt>{label}</dt>
    <dd>{children}</dd>
    {description && <dd className="caption">{description}</dd>}
  </div>;
}

export function GuidedEmptyCanvas({ icon, title, description, action, badge, children }: {
  icon: Panel['key']; title: string; description: string; action: ReactNode; badge?: ReactNode; children?: ReactNode;
}) {
  const heading = useId();
  const hero = <section className={children ? 'bento-card hero-instrument connection-hero' : 'settings-guided-empty'} aria-labelledby={heading}>
    <span className="settings-icon-well" aria-hidden="true"><KadaIcon name={icon} size={24} /></span>
    <h2 className="bento-title" id={heading}>{title}</h2>
    <p className="caption">{description}</p>
    {badge}
    <div className="settings-guided-actions">{action}</div>
  </section>;
  return children ? <SettingsBentoRow label={title}>{hero}{children}</SettingsBentoRow> : hero;
}
export function SettingsSection({ title, children, description, className, id }: { title: string; children: ReactNode; description?: string; className?: string; id?: string }) {
  return (
    <section id={id} className={cn('settings-section reveal', className)}>
      <h2>{title}</h2>
      <div className="settings-section-card">{children}</div>
      {description && <p className="caption section-note">{description}</p>}
    </section>
  );
}
export function SettingRow({ label, description, children, htmlFor, className }: { label: ReactNode; description?: ReactNode; children: ReactNode; htmlFor?: string; className?: string }) {
  return <div className={cn('setting-row', className)}><div className="row-copy"><label htmlFor={htmlFor}>{label}</label>{description && <p>{description}</p>}</div><div className="row-control">{children}</div></div>;
}
export function SettingsEmptyState({ title, description, action, icon }: { title: string; description?: string; action?: ReactNode; icon: Panel['key'] }) {
  return <PageEmptyState className="settings-empty" icon={<KadaIcon name={icon} size={20} />} title={title} action={action}>{description}</PageEmptyState>;
}
export function UnsavedFooterBar({ dirty, busy, status, onSave, onDiscard, label = '保存', form, disabled = false }: {
  dirty: boolean; busy: boolean; status?: string; onSave?: () => void; onDiscard?: () => void;
  label?: string; form?: string; disabled?: boolean;
}) {
  if (!dirty && !busy && !status) return null;
  return <footer className="unsaved-footer">
    <p role="status" aria-live="polite" className={dirty ? 'draft-status' : 'caption'}>{status || (dirty ? '尚未保存' : '已保存')}</p>
    {dirty && onDiscard && <Button type="button" variant="ghost" disabled={busy} onClick={onDiscard}>放弃</Button>}
    {(dirty || busy) && <Button data-primary="true" type={form ? 'submit' : 'button'} form={form}
      disabled={busy || !dirty || disabled} onClick={onSave}>{busy && <Spinner />}{busy ? '正在保存…' : label}</Button>}
  </footer>;
}
export function SegmentedControl<T extends string>({ value, onChange, options, label, disabled = false }: { value: T; onChange: (value: T) => void; options: readonly { value: T; label: string }[]; label: string; disabled?: boolean }) {
  return <div className="segmented" role="group" aria-label={label}>{options.map(option => <Button key={option.value} type="button" variant="ghost" disabled={disabled} aria-pressed={value === option.value} onClick={() => onChange(option.value)}>{option.label}</Button>)}</div>;
}
export function CopyActionButton({ text, copyLabel = '复制命令', ...props }: { text: string; copyLabel?: string } & Omit<ComponentProps<typeof Button>, 'children' | 'onClick'>) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);
  return <Button {...props} variant={props.variant ?? 'outline'} className={cn('copy-action', props.className)} aria-live="polite" data-copied={copied} onClick={() => {
    void navigator.clipboard.writeText(text).then(() => {
      clearTimeout(timeout.current); setCopied(true); timeout.current = setTimeout(() => setCopied(false), 1800);
    }).catch(error => toast.error(message(error)));
  }}>{copied ? <Check /> : <Copy />}{copied ? '已复制' : copyLabel}</Button>;
}
export function PageLoad({ error }: { error: string }) {
  return error ? <div className="load-status error" role="alert">{error}</div> : <div className="load-status" role="status"><Spinner />正在读取设置…</div>;
}
