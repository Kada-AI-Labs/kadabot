import { useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { KadaIcon } from '@/components/ui/kada-icon';
import type { Panel } from './directory';
import { CopyActionButton, SettingsSlideDrawer } from './SettingsPrimitives';

type Reference = {
  referenceLabel?: string;
  snippet?: string;
  children?: ReactNode;
};

export function ConfigReference({ referenceLabel = '配置文件参考（高级）', snippet, children }: Reference) {
  const [expanded, setExpanded] = useState(false);
  return <details className="binding-guide" onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>{referenceLabel}<ChevronDown aria-hidden="true" /></summary>
    {expanded && <div className="setup-reference">
      {children}
      {snippet && <div className="setup-snippet instrument-tray">
        <pre><code>{snippet}</code></pre>
        <CopyActionButton type="button" text={snippet} copyLabel="复制配置" />
      </div>}
    </div>}
  </details>;
}

type Guide = Reference & {
  title: ReactNode;
  description: string;
  steps: readonly (readonly [string, string])[];
  status?: ReactNode;
};

export function SetupDrawer({ open, onOpenChange, title, description, status, steps, ...reference }: Guide & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return <SettingsSlideDrawer title={title} open={open} onOpenChange={onOpenChange}>
    <div className="setup-intro">{status}<p>{description}</p></div>
    <ol className="setup-steps">
      {steps.map(([heading, detail], index) => <li key={heading}>
        <span aria-hidden="true">{index + 1}</span>
        <div><h3>{heading}</h3><p>{detail}</p></div>
      </li>)}
    </ol>
    <ConfigReference {...reference} />
  </SettingsSlideDrawer>;
}

export function SetupInstructions({ icon, action, selector, drawerTitle, title, description, ...guide }: Guide & {
  icon: Panel['key'];
  action: string;
  selector?: ReactNode;
  drawerTitle?: string;
}) {
  const [open, setOpen] = useState(false);
  return <>
    <section className="bento-card hero-instrument connection-hero setup-instructions">
      <span className="settings-icon-well" aria-hidden="true"><KadaIcon name={icon} size={24} /></span>
      <h2 className="bento-title">{title}</h2>
      <p className="caption">{description}</p>
      {selector}
      <Button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        {action}<ArrowRight aria-hidden="true" />
      </Button>
    </section>
    <SetupDrawer open={open} onOpenChange={setOpen} title={drawerTitle ?? title} description={description} {...guide} />
  </>;
}
