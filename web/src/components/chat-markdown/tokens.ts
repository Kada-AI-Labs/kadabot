// The imported diagram renderer consumes Kada's palette, including the active theme.
export type ResolvedAppearance = 'light' | 'dark';
export interface ColorTokens {
  card: string; mutedForeground: string; foreground: string; accent: string;
  secondary: string; muted: string; destructiveFill: string; destructiveForeground: string;
}
export function webTokensForAppearance(_appearance: ResolvedAppearance): ColorTokens {
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(name).trim();
  return { card: color('--panel'), foreground: color('--ink'), mutedForeground: color('--muted'),
    accent: color('--hover'), secondary: color('--panel'), muted: color('--sidebar'),
    destructiveFill: color('--panel'), destructiveForeground: color('--error') };
}
export const cssVariableName = (_name: string) => '--muted';
export const pageIconBars = ['var(--muted)', 'var(--muted)', 'var(--brand)', 'var(--brand)'];
