import { Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppearance, accents, type ThemeMode } from '@/components/shell/ProductShell';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Switch } from '@/components/ui/switch';
import { canOpen } from '@/lib/api';
import { hubLabel } from './directory';
import { SettingsActionGrid, SettingsPageHeader, SettingsSection, useSettingsLinks } from './SettingsPrimitives';

const modes = [['light', '浅色'], ['dark', '深色'], ['auto', '跟随系统']] as const;
const shortcuts = ['model', 'assistants', 'mcp', 'channels'] as const;
function ThemePreview({ mode }: { mode: ThemeMode }) {
  return <span className="theme-preview" data-preview={mode} aria-hidden="true">
    {(mode === 'auto' ? ['light', 'dark'] : [mode]).map(tone => (
      <span className="mini-desktop" data-tone={tone} key={tone}>
        <span className="mini-window">
          <span className="mini-traffic" />
          <span className="mini-list" />
          <span className="mini-content"><i /><i /><i /></span>
        </span>
      </span>
    ))}
  </span>;
}

export function AppearancePage({ connecting, notice }: { connecting: boolean; notice: string }) {
  const { mode, setMode, accent, setAccent, reduceMotion, setReduceMotion } = useAppearance();
  const { linkTo, notice: shortcutNotice } = useSettingsLinks(connecting);
  return <div className="settings-page reading-page appearance-page" data-testid="settings-hub-view">
    <SettingsPageHeader title="外观" />
    <section className="settings-section">
      <h2 id="mode-label">显示模式</h2>
      <div className="theme-choices" role="radiogroup" aria-labelledby="mode-label">
        <SettingsActionGrid>
          {modes.map(([value, label]) =>
            <label key={value} className="settings-action-card">
              <input className="sr-only" type="radio" name="kada-display-mode" checked={mode === value}
                value={value} onChange={() => setMode(value)} />
              <ThemePreview mode={value} />
              <span className="card-line">{label}{mode === value && <Check aria-hidden="true" />}</span>
            </label>)}
        </SettingsActionGrid>
      </div>
    </section>
    <SettingsSection title="强调色与动效">
      <div className="preference-line">
        <span id="accent-label">强调色</span>
        <div className="preference-colors" role="radiogroup" aria-labelledby="accent-label">
          {(Object.keys(accents) as Array<keyof typeof accents>).map(value =>
            <label key={value} title={accents[value]} data-swatch={value}>
              <input type="radio" name="kada-accent" aria-label={accents[value]} value={value}
                className="sr-only" checked={value === accent} onChange={() => setAccent(value)} />
              <span>{value === accent && <Check aria-hidden="true" />}</span>
            </label>)}
        </div>
      </div>
      <div className="preference-line">
        <label htmlFor="preferences-motion">减弱动态效果</label>
        <Switch id="preferences-motion" checked={reduceMotion} onCheckedChange={setReduceMotion} />
      </div>
    </SettingsSection>
    <SettingsActionGrid title="常用工作区配置" columns={2}>
      {shortcuts.map(key => <Link className="settings-action-card horizontal" key={key} {...linkTo(key)}
        aria-disabled={connecting || !canOpen(key)}>
        <span className="settings-icon-well"><KadaIcon name={key} size={18} /></span>
        {hubLabel(key)}
        <ArrowRight className="card-arrow" aria-hidden="true" />
      </Link>)}
    </SettingsActionGrid>
    {(notice || shortcutNotice) && <p className="settings-access-notice" role="status">{shortcutNotice || notice}</p>}
  </div>;
}
