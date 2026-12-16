// React adapter for Kada's official vendor brand sprites (no hand-drawn brand paths, no script evaluation).
// Sources and full licenses:
// - src/provider-brand-icons.ts (@lobehub/icons-static-svg@1.107.0 MIT, simple-icons@16.41.0 CC0-1.0, E2B official brand, Boat Apache-2.0)
// - src/brand-icons.ts (@iconify-json/logos@1.2.21 CC0-1.0, simple-icons CC0-1.0, IconPark Apache-2.0, Ant Design MIT, TDesign MIT)
// - AppBrandMark: verbatim official google-gmail & google-calendar vectors from @iconify-json/logos@1.2.21 (CC0-1.0).
import { useId } from 'react';
import { providerBrandIcons, resolveProviderBrand } from '../../../../src/provider-brand-icons';
import { brandId, brandIcons, brandIconStyle } from '../../../../src/brand-icons';

// SVG paint servers need a rendered, zero-size definition tree in the document.
export function ProviderDefinitions() {
  return <div className="absolute size-0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: providerBrandIcons }} />;
}

export function BrandDefinitions() {
  return <>
    <div className="absolute size-0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: brandIcons }} />
    <style>{brandIconStyle}</style>
  </>;
}

export function ProviderMark({ provider }: { provider: string }) {
  const brand = resolveProviderBrand(provider);
  return <svg className="settings-provider-mark" data-brand={brand} viewBox="0 0 24 24" aria-hidden="true">
    <use href={`#provider-brand-${brand}`} />
  </svg>;
}

// Verbatim official vectors from @iconify-json/logos@1.2.21 (CC0-1.0).
// Unique React useId() prefixes prevent gradient/mask/filter ID collisions when rendered multiple times on a page.
export function AppBrandMark({ app }: { app: 'gmail' | 'calendar' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  if (app === 'gmail') {
    const g0 = `app-gmail-0-${uid}`;
    const g1 = `app-gmail-1-${uid}`;
    return <svg className="settings-provider-mark app-brand" data-brand="gmail" viewBox="0 0 256 204" aria-hidden="true">
      <defs>
        <linearGradient id={g0} x1="165" x2="165" y1="44" y2="166" gradientUnits="userSpaceOnUse">
          <stop stopColor="#60d673" />
          <stop offset=".17" stopColor="#42c868" />
          <stop offset=".39" stopColor="#0ebc5f" />
          <stop offset=".62" stopColor="#00a9bb" />
          <stop offset=".86" stopColor="#3c90ff" />
          <stop offset="1" stopColor="#3186ff" />
        </linearGradient>
        <linearGradient id={g1} x1="8" x2="184" y1="46.13" y2="46.13" gradientUnits="userSpaceOnUse">
          <stop offset=".08" stopColor="#ff63a0" />
          <stop offset=".3" stopColor="#fc413d" />
          <stop offset=".5" stopColor="#fc413d" />
          <stop offset=".65" stopColor="#fc413d" />
          <stop offset=".72" stopColor="#fc5c30" />
          <stop offset=".86" stopColor="#feb10c" />
          <stop offset=".91" stopColor="#fec700" />
          <stop offset=".96" stopColor="#ffdb0f" />
        </linearGradient>
      </defs>
      <path fill={`url(#${g0})`} d="M146 44h38v110c0 6.627-5.373 12-12 12h-20a6 6 0 0 1-6-6z" transform="translate(-11.636 -37.818)scale(1.45454)" />
      <path fill="#fc413d" d="M55.273 26.182H0v160c0 9.638 7.816 17.454 17.455 17.454h29.09a8.727 8.727 0 0 0 8.728-8.728z" />
      <path fill={`url(#${g1})`} d="M39.226 30.456c-8.033-6.752-20.018-5.714-26.77 2.319c-6.752 8.032-5.714 20.017 2.319 26.77l76.078 63.949a8 8 0 0 0 10.295 0l76.078-63.95c8.032-6.752 9.07-18.737 2.318-26.77c-6.752-8.032-18.737-9.07-26.769-2.318L96 78.18z" transform="translate(-11.636 -37.818)scale(1.45454)" />
    </svg>;
  }
  const c0 = `app-cal-0-${uid}`;
  const c1 = `app-cal-1-${uid}`;
  const f0 = `app-cal-f-${uid}`;
  const m0 = `app-cal-m0-${uid}`;
  const m1 = `app-cal-m1-${uid}`;
  return <svg className="settings-provider-mark app-brand" data-brand="calendar" viewBox="0 0 256 275" aria-hidden="true">
    <defs>
      <linearGradient id={c0} x1="83" x2="83" y1="76" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4fa0ff" />
        <stop offset="1" stopColor="#3186ff" />
      </linearGradient>
      <linearGradient id={c1} x1="89.06" x2="89.06" y1="21.75" y2="96.39" gradientUnits="userSpaceOnUse">
        <stop stopColor="#a9a8ff" />
        <stop offset=".8" stopColor="#3c90ff" />
      </linearGradient>
      <filter id={f0} width="152" height="112" x="20" y="-4" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
        <feFlood floodOpacity="0" result="BackgroundImageFix" />
        <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        <feGaussianBlur result="effect1_foregroundBlur" stdDeviation="6" />
      </filter>
    </defs>
    <mask id={m0} width="154" height="152" x="19" y="20" maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
      <path fill="#3c90ff" d="M19.867 49.392C17.818 33.82 29.94 20 45.645 20h100.71c15.706 0 27.827 13.82 25.778 29.392L166 96l6.133 46.608C174.182 158.18 162.061 172 146.355 172H45.645c-15.706 0-27.827-13.82-25.778-29.392L26 96z" />
    </mask>
    <mask id={m1} width="154" height="152" x="19" y="20" maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
      <path fill="#3186ff" d="M19.867 49.392C17.818 33.82 29.94 20 45.645 20h100.71c15.706 0 27.827 13.82 25.778 29.392L166 96l6.133 46.608C174.182 158.18 162.061 172 146.355 172H45.645c-15.706 0-27.827-13.82-25.778-29.392L26 96z" />
    </mask>
    <path fill="#bbe2ff" d="M20.824 48.078c0-26.641 21.596-48.239 48.238-48.239h117.917c26.641 0 48.238 21.598 48.238 48.239v50.918c0 26.641-21.597 48.239-48.238 48.239H69.062c-26.642 0-48.238-21.598-48.238-48.239z" />
    <path fill="#3c90ff" d="M.502 69.169c-3.432-26.082 16.871-49.23 43.177-49.23h168.683c26.306 0 46.609 23.148 43.178 49.23l-10.273 78.066l10.273 78.066c3.431 26.082-16.872 49.23-43.178 49.23H43.679c-26.307 0-46.609-23.148-43.177-49.23l10.272-78.066z" />
    <g mask={`url(#${m0})`} transform="translate(-32.775 -13.56)scale(1.67495)">
      <path fill={`url(#${c0})`} d="M0 0h166v76H0z" transform="matrix(1 0 0 -1 13 172)" />
    </g>
    <g mask={`url(#${m1})`} transform="translate(-32.775 -13.56)scale(1.67495)">
      <path fill={`url(#${c1})`} d="M32 27.2C32 16.596 40.596 8 51.2 8h89.6c10.604 0 19.2 8.596 19.2 19.2V96H32z" filter={`url(#${f0})`} />
    </g>
    <path fill="#fff" d="M93.438 209.77q-10.521 0-18.051-3.421q-7.528-3.422-12.746-9.153q-5.133-5.82-7.273-11.379q-2.137-5.558-1.711-6.758a3.47 3.47 0 0 1 1.711-1.882l9.497-3.765q1.196-.598 2.395-.17q1.196.34 2.822 3.935q1.714 3.592 4.79 7.613a24 24 0 0 0 7.529 6.245q4.368 2.226 10.779 2.225q10.351 0 16.426-5.99q6.16-5.986 6.16-15.226q0-10.01-6.503-15.4q-6.5-5.476-17.195-5.476h-8.981a3.17 3.17 0 0 1-2.225-.853q-.853-.94-.855-2.139v-9.153q0-1.284.854-2.14a3.06 3.06 0 0 1 2.226-.94h7.783q9.583 0 15.4-5.22q5.817-5.218 5.816-13.517q.002-8.21-5.218-13.258t-14.371-5.049q-5.135.001-8.898 1.712a19.3 19.3 0 0 0-6.502 4.791a38.3 38.3 0 0 0-4.705 6.33q-1.964 3.252-3.165 3.593q-1.195.256-2.31-.426l-8.983-4.364q-1.11-.599-1.454-1.882q-.342-1.284 2.055-5.989q2.48-4.788 7.526-9.752a35.2 35.2 0 0 1 11.807-7.7q6.758-2.74 15.741-2.738q16.681.001 26.434 8.81q9.752 8.73 9.753 23.099q0 9.926-4.79 17.196q-4.706 7.27-13.347 10.268v.341q10.438 3.08 16.425 11.291c4.05 5.421 6.075 11.891 6.074 19.419q0 16.17-11.293 26.522q-11.29 10.35-29.429 10.35zm85.841-1.967q-1.452 0-2.567-1.112a3.78 3.78 0 0 1-1.026-2.652v-95.131l-19.249 13.859q-1.026.77-2.396.514a3.3 3.3 0 0 1-2.052-1.283l-5.561-7.871a3.32 3.32 0 0 1-.6-2.397q.258-1.365 1.369-2.136l34.133-24.382q.43-.343.942-.514q.515-.256 1.197-.256h7.188q1.455.001 2.31 1.027q.941.94.941 2.396v116.174q0 1.542-1.112 2.652a3.35 3.35 0 0 1-2.568 1.112z" />
  </svg>;
}

// Verbatim official Bitwarden shield from Simple Icons 11.15.0 (CC0-1.0) in src/brand-icons.ts.
export function BitwardenMark({ tile = false }: { tile?: boolean }) {
  return <svg className={tile ? 'settings-provider-mark' : 'brand-inline-mark'} data-brand="bitwarden" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M3.75 0A3.75 3.75 0 000 3.75v16.5A3.75 3.75 0 003.75 24h16.5A3.75 3.75 0 0024 20.25V3.75A3.75 3.75 0 0020.25 0zm1.36 2.92h13.8c.208 0 .388.076.54.228a.737.737 0 01.227.539v9.2c0 .687-.134 1.367-.401 2.042a7.618 7.618 0 01-.995 1.797 11.097 11.097 0 01-1.413 1.528c-.547.495-1.052.906-1.515 1.234-.464.327-.947.636-1.45.928-.503.291-.86.489-1.072.593-.212.104-.381.184-.51.24a.687.687 0 01-.31.071.688.688 0 01-.312-.072 13.784 13.784 0 01-.51-.24 20.61 20.61 0 01-1.071-.592 19.133 19.133 0 01-1.45-.928 16.457 16.457 0 01-1.515-1.234 11.11 11.11 0 01-1.414-1.528 7.617 7.617 0 01-.994-1.797 5.502 5.502 0 01-.401-2.042v-9.2c0-.208.076-.387.227-.54a.737.737 0 01.54-.227zm6.9 2.3v13.62c.95-.502 1.801-1.05 2.552-1.64 1.877-1.47 2.815-2.907 2.815-4.313V5.22Z" />
  </svg>;
}

// Resolves a known service MCP connection ID (notion, github, slack, gmail, linear, etc.) to its official brand mark,
// falling back to the official Model Context Protocol emblem for generic/custom MCP servers.
const genericBrandIds = new Set(['app', 'phone', 'remote', 'voice', 'transcript', 'devices', 'globe', 'team', 'skill', 'template', 'organization', 'teach']);

export function McpBrandMark({ identity }: { identity?: string }) {
  const id = identity ? brandId(identity) : 'app';
  if (id === 'gmail' || id === 'calendar') return <AppBrandMark app={id} />;
  if (!genericBrandIds.has(id)) {
    return <span className="settings-icon-well channel-mark" aria-hidden="true">
      <svg className="brand-glyph" data-brand={id} viewBox="0 0 24 24"><use href={`#kada-brand-${id}`} /></svg>
    </span>;
  }
  return <ProviderMark provider="mcp" />;
}
