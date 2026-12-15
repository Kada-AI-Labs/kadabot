// React adapter for Kada's existing LobeHub MIT assets and alias map; no script evaluation.
// Source and full license: src/provider-brand-icons.ts (Lobe Icons 5034719d101444e1e5931831bdc1a858c9111f8a).
import { providerBrandIcons } from '../../../../src/provider-brand-icons';

const brands = new Map([
  ['deepseek', 'deepseek'], ['anthropic', 'claude'], ['claude', 'claude'],
  ['openai', 'openai'], ['codex', 'openai'], ['google', 'gemini'], ['gemini', 'gemini'], ['vertex', 'gemini'],
  ['amazon', 'bedrock'], ['bedrock', 'bedrock'], ['aws', 'bedrock'],
]);
// SVG paints (including the Gemini gradient) need a rendered, zero-size definition tree.
export function ProviderDefinitions() { return <div className="absolute size-0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: providerBrandIcons }} />; }
export function ProviderMark({ provider }: { provider: string }) {
  const brand = brands.get(provider.toLowerCase().split(/[-_]/)[0] ?? '') ?? 'other';
  return <svg className="settings-provider-mark" data-brand={brand} viewBox="0 0 24 24" aria-hidden="true"><use href={`#provider-brand-${brand}`} /></svg>;
}

// Colour layers adapted from the Simple Icons 11.15.0 (CC0) outlines in src/brand-icons.ts.
// The calendar's date is a path so the logo does not depend on a system font.
export function AppBrandMark({ app }: { app: 'gmail' | 'calendar' }) {
  return <svg className="settings-provider-mark app-brand" data-brand={app} viewBox="0 0 24 24" aria-hidden="true">
    {app === 'gmail' ? <>
      <path fill="#4285f4" d="M0 7.18v12.19C0 20.27.73 21 1.64 21h3.82V11.27Z" />
      <path fill="#34a853" d="M24 7.18v12.19c0 .9-.73 1.63-1.64 1.63h-3.82v-9.73Z" />
      <path fill="#ea4335" d="m5.45 4.64 6.55 4.91 6.55-4.91v7.09L12 16.64l-6.55-4.91Z" />
      <path fill="#c5221f" d="M0 7.64V5.46C0 3.43 2.31 2.28 3.93 3.49l1.53 1.15v7.09Z" />
      <path fill="#fbbc04" d="M24 7.64V5.46c0-2.03-2.31-3.18-3.93-1.97l-1.53 1.15v7.09Z" />
    </> : <>
      <path fill="#fff" d="M5 5h14v14H5z" />
      <path fill="#4285f4" d="M18.32 0H1.89A1.9 1.9 0 0 0 0 1.9v16.42h5.68V5.68h12.64Z" />
      <path fill="#1967d2" d="M18.32 0h3.79A1.9 1.9 0 0 1 24 1.9v3.78h-5.68Z" />
      <path fill="#fbbc04" d="M18.32 5.68H24v12.64h-5.68Z" />
      <path fill="#ea4335" d="M18.32 24v-5.68H24Z" />
      <path fill="#34a853" d="M5.68 18.32h12.64V24H5.68Z" />
      <path fill="#188038" d="M0 18.32h5.68V24H1.89A1.9 1.9 0 0 1 0 22.1Z" />
      <path fill="none" stroke="#1a73e8" strokeWidth="1.18" d="M8 10.05c.6-1.89 3.67-1.52 3.67.33 0 1-.74 1.52-1.77 1.52h-.66.66c1.18 0 1.99.57 1.99 1.61 0 1.99-3.28 2.47-3.99.26m5.46-3.33 2.26-1.57v6.92" />
    </>}
  </svg>;
}
