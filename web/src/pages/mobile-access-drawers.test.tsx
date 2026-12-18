// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NativeMobileDrawer, RemoteWebDrawer, type NativeMobileState } from './MobileAccessDrawers';
import ChannelsHubPage from './ChannelsHubPage';

vi.mock('@/components/settings/SettingsShell', () => ({ useProject: vi.fn(), useSettings: () => ({ allowLeave: () => true }) }));
vi.mock('@/components/ui/sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
let root: Root;
beforeEach(() => { vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true); vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }); vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} })); sessionStorage.setItem('kada-channels-hub-session', 'test'); root = createRoot(document.body.appendChild(document.createElement('div'))); });
afterEach(async () => { await act(async () => root.unmount()); vi.unstubAllGlobals(); sessionStorage.clear(); document.body.replaceChildren(); });
const native = { configured: false, source: null, name: null, defaultName: '我的电脑', discovery: true, relayOrigin: null, hasRelayToken: false, pushRelayOrigin: null, origin: 'http://localhost', id: null, relayConnected: false, relayProblem: null } as const;
const remote = { configured: true, origin: 'https://example.test', portalUrl: 'https://example.test/mobile', pushEnabled: true };
const click = async (label: string) => { const button = [...document.querySelectorAll('button')].find(el => el.textContent?.trim().startsWith(label)); expect(button).toBeTruthy(); await act(async () => button!.click()); };

it('configures native mobile and generates a pair QR link', async () => {
  const calls: string[] = [];
  let serverState: NativeMobileState = { ...native };
  vi.stubGlobal('fetch', async (url: string) => {
    calls.push(url);
    if (url.endsWith('/configure')) serverState = { ...serverState, configured: true, source: 'local', name: '我的电脑', id: 'comp-1' };
    if (url.endsWith('/offer')) return Response.json({ url: 'kada://pair?token=abc', expiresAt: Date.now() + 60_000 });
    return Response.json(serverState);
  });
  function Harness() {
    const [current, setCurrent] = useState<NativeMobileState>(serverState);
    return <MemoryRouter><NativeMobileDrawer current={current} close={vi.fn()} reload={async () => setCurrent({ ...serverState })} /></MemoryRouter>;
  }
  await act(async () => root.render(<Harness />));
  await click('保存并启用'); expect(calls).toContain('/channels/mobile/configure');
  await click('生成配对二维码'); expect(calls).toContain('/channels/mobile/offer'); expect(document.body.textContent).toContain('复制配对链接');
});

it('generates a remote web one-time token without persisting it', async () => {
  vi.stubGlobal('fetch', async (url: string) => url.endsWith('/pair') ? Response.json({ token: 'one-time-token', portalUrl: remote.portalUrl }) : Response.json({}));
  await act(async () => root.render(<MemoryRouter><RemoteWebDrawer current={remote} close={vi.fn()} reload={vi.fn(async () => {})} /></MemoryRouter>));
  await click('生成配对令牌'); expect(document.body.textContent).toContain('one-time-token'); expect(JSON.stringify(sessionStorage)).not.toContain('one-time-token');
});

it('revokes non-IM devices and leaves IM devices without a revoke action', async () => {
  const state = {
    workspace: '/project',
    devices: [{ accountId: 'a', deviceId: 'phone', hasAssistantChat: true }, { accountId: 'channel', deviceId: 'im-feishu', hasAssistantChat: false, isImChannel: true }],
    remoteWeb: remote,
    nativeMobile: native,
    realtimeVoice: { configured: false, source: null },
    voiceNotes: { configured: false, source: null },
    ...Object.fromEntries(['feishu', 'dingtalk', 'wecom', 'telegram', 'discord', 'slack', 'teams'].map(name => [name, { name, configured: false, status: 'off' }])),
  };
  const urls: string[] = []; vi.stubGlobal('fetch', async (url: string) => { urls.push(url); return Response.json(url.endsWith('/state') ? state : { ok: true }); });
  await act(async () => root.render(<MemoryRouter initialEntries={['/channels?tab=devices']}><ChannelsHubPage /></MemoryRouter>));
  expect(document.body.textContent).toContain('IM 渠道'); expect([...document.querySelectorAll('button')].filter(el => el.textContent?.includes('移除配对'))).toHaveLength(1); await click('移除配对'); await click('确认移除'); expect(urls).toContain('/channels/devices/revoke');
});
