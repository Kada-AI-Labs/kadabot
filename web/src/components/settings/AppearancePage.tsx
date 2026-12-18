import { Check } from 'lucide-react';
import { useAppearance, accents, type ThemeMode } from '@/components/shell/ProductShell';
import { Switch } from '@/components/ui/switch';
import { SettingsActionGrid, SettingsPageHeader, SettingsSection } from './SettingsPrimitives';

const modes = [['light', '浅色'], ['dark', '深色'], ['auto', '跟随系统']] as const;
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

export function AppearancePage({ notice }: { notice: string }) {
  const { mode, setMode, accent, setAccent, reduceMotion, setReduceMotion } = useAppearance();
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
    {notice && <p className="settings-access-notice" role="status">{notice}</p>}
  </div>;
}
