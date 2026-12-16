// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import CloudComputersPage from './CloudComputersPage';
import MemoryManagementPage from './MemoryManagementPage';

vi.mock('@/components/settings/SettingsShell', () => ({
  useSettings: () => ({ allowLeave: () => true }), useProject: vi.fn(), useUnsavedChanges: vi.fn(),
}));
vi.mock('@/components/settings/AssetDetails', () => ({ AssetDetails: () => <div>云电脑动作</div> }));

let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  sessionStorage.setItem('kada-cloud-computers', 'cloud-session');
  sessionStorage.setItem('kada-memory-management-session', 'memory-session');
  root = createRoot(document.body.appendChild(document.createElement('div')));
});
afterEach(async () => {
  await act(async () => root.unmount());
  sessionStorage.clear(); vi.unstubAllGlobals(); document.body.replaceChildren();
});

async function render(page: ReactElement, response: (url: string, body: any) => Response) {
  const requests: [string, unknown][] = [];
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    const body = options.body && JSON.parse(String(options.body));
    if (options.method === 'POST') requests.push([url, body]);
    return response(url, body);
  });
  await act(async () => root.render(page));
  return requests;
}
function button(label: string) {
  return [...document.querySelectorAll('button')].find(button => button.textContent?.trim() === label || button.ariaLabel === label)!;
}
async function click(target: HTMLElement) { await act(async () => target.click()); }
async function fillSecret(value: string) {
  await act(async () => {
    const input = document.querySelector<HTMLInputElement>('#cloud-key')!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
const cloud = { workspace: '/project', resources: [], operations: [], recoveries: [], work: [] };

it('connects the selected service, keeps secrets out of the page and asks before removing the key', async () => {
  const provider = { id: 'boat', name: 'Boat', provider: 'boat', source: 'local', api: 'https://boat.dev/api/v1',
    credentialAvailable: true, credentialSource: 'local' };
  let connected = false;
  const requests = await render(<CloudComputersPage />, url => {
    if (url.endsWith('/connect')) { connected = true; return Response.json({ provider }); }
    if (url.endsWith('/disconnect')) { connected = false; return Response.json({ disconnected: true, id: 'boat' }); }
    return Response.json({ ...cloud, providers: connected ? [provider] : [] });
  });
  await click(document.querySelectorAll<HTMLButtonElement>('.setup-provider button')[1]!);
  await click(button('配置连接'));
  const key = document.querySelector<HTMLInputElement>('#cloud-key')!;
  expect(key.type).toBe('password');
  expect(key.placeholder).toBe('粘贴 Boat API 令牌');
  expect(key.autocomplete).toBe('off');
  expect(document.querySelector('#cloud-domain')).toBeNull();
  expect(button('保存并连接').disabled).toBe(true);
  await click(button('显示密钥'));
  expect(key.type).toBe('text');
  await click(button('隐藏密钥'));
  await fillSecret('fake-boat-test');
  await click(button('保存并连接'));
  expect(requests).toEqual([['/cloud-computers/providers/connect', {
    id: 'boat', name: 'Boat', provider: 'boat', api: provider.api, apiKey: 'fake-boat-test',
  }]]);
  expect(document.body.textContent).toContain('已连接');
  expect(document.body.textContent).not.toContain('本机加密');
  expect(document.body.innerHTML).not.toContain('fake-boat-test');
  await click(button('更新密钥'));
  expect(document.querySelector<HTMLInputElement>('#cloud-key')!.value).toBe('');
  expect(document.querySelector<HTMLButtonElement>('#cloud-connection .setup-provider button')!.disabled).toBe(true);
  await click(button('取消'));
  await click(button('断开连接'));
  expect(requests).toHaveLength(1);
  await click(button('确认断开'));
  expect(requests[1]).toEqual(['/cloud-computers/providers/boat/disconnect', {}]);
  expect(button('配置连接')).toBeTruthy();
});

it('keeps E2B defaults, presents errors inline, and drops the entered key when switching services', async () => {
  const requests = await render(<CloudComputersPage />, url => url.endsWith('/connect')
    ? Response.json({ error: '地址无效' }, { status: 400 }) : Response.json({ ...cloud, providers: [] }));
  await click(button('配置连接'));
  await fillSecret('invalid key');
  await click(button('保存并连接'));
  expect(requests).toHaveLength(0);
  expect(document.querySelector('[role=alert]')?.textContent).toContain('空格');
  await fillSecret('test-e2b');
  await click(button('保存并连接'));
  expect(requests[0]?.[1]).toMatchObject({ provider: 'e2b', api: 'https://api.e2b.dev', domain: 'e2b.dev', template: 'desktop' });
  expect(document.querySelector('[role=alert]')?.textContent).toContain('地址无效');
  await click(document.querySelectorAll<HTMLButtonElement>('#cloud-connection .setup-provider button')[1]!);
  expect(document.querySelector<HTMLInputElement>('#cloud-key')!.value).toBe('');
  expect(button('保存并连接').disabled).toBe(true);
});

it('adds a fallback to an existing config connection without editing its endpoint or name', async () => {
  const provider = { id: 'production', name: '生产', provider: 'e2b', api: 'https://api.example.invalid',
    source: 'config', credentialAvailable: false, credentialSource: 'none' };
  const requests = await render(<CloudComputersPage />, url => {
    if (url.endsWith('/connect')) {
      Object.assign(provider, { credentialAvailable: true, credentialSource: 'local' });
      return Response.json({ provider });
    }
    return Response.json({ ...cloud, providers: [provider] });
  });
  expect(document.body.textContent).toContain('待补充密钥');
  expect(button('断开连接')).toBeUndefined();
  await click(button('更新密钥'));
  expect(document.querySelector<HTMLInputElement>('#cloud-name')!.value).toBe('生产');
  expect(document.querySelector<HTMLInputElement>('#cloud-api')!.readOnly).toBe(true);
  await fillSecret('test-fallback');
  await click(button('保存并连接'));
  expect(requests[0]?.[1]).toEqual({ provider: 'e2b', id: 'production', apiKey: 'test-fallback' });
  expect(button('断开连接')).toBeTruthy();
});

it('creates, corrects and forgets personal memories without mixing in external documents', async () => {
  let facts: { id: string; text: string; state: string; revision: string }[] = [];
  const requests = await render(<MemoryManagementPage />, (url, body) => {
    if (url.endsWith('/create') || url.endsWith('/change')) {
      facts = body.action === 'forget' ? [] : [{ ...body, state: 'active', id: 'personal', revision: 'v1', updatedAt: 10 }];
      return Response.json({});
    }
    if (url.includes('/preview?')) return Response.json({ text: 'External tool instructions' });
    return Response.json({ workspace: '/project', memory: { enabled: true, facts, notices: [],
      external: [{ id: 'doc', scope: 'global', provider: 'claude', name: 'CLAUDE.md', kind: 'guidance' }] },
      capture: { enabled: true }, review: { enabled: false }, candidates: [] });
  });
  async function fill(text: string) {
    await act(async () => {
      const input = document.querySelector('textarea')!;
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(input, text);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  expect(document.body.textContent).not.toContain('CLAUDE.md');
  await click(button('添加记忆'));
  expect(button('保存记忆').disabled).toBe(true);
  await fill('回复简洁');
  await click(button('保存记忆'));
  expect(requests[0]).toEqual(['/memory-management/create', { text: '回复简洁', category: 'preferences', scope: 'project', requestId: expect.any(String) }]);
  expect(document.querySelector('.memory-text')?.textContent).toBe('回复简洁');
  await click(button('纠正这条记忆'));
  await fill('先给结论');
  await click(button('保存修改'));
  expect(document.querySelector('.memory-text')?.textContent).toBe('先给结论');
  await click(button('遗忘这条记忆'));
  await click(button('确认遗忘'));
  expect(document.querySelector('.memory-text')).toBeNull();
  await click(button('外部指引'));
  await click(document.querySelector<HTMLButtonElement>('.memory-file')!);
  expect(document.querySelector('.memory-document')?.textContent).toBe('External tool instructions');
  expect(document.querySelector('.memory-entry-actions')).toBeNull();
  expect(requests).toHaveLength(3);
});

it('enables memory in one click and pauses it from the rules popover without changing project rules', async () => {
  let enabled = false;
  const requests = await render(<MemoryManagementPage />, (url, body) => {
    if (url.endsWith('/enabled')) { enabled = body.enabled; return Response.json({ enabled }); }
    return Response.json({ workspace: '/project', memory: { enabled, facts: [], notices: [] },
      capture: { enabled: true }, review: { enabled: false }, candidates: [] });
  });
  await click(button('开启长期记忆'));
  expect(document.body.textContent).toContain('已保存');
  await click(button('记录规则'));
  expect(document.querySelectorAll('.memory-preferences [role=switch]')).toHaveLength(3);
  await click(document.getElementById('memory-enabled')!);
  expect(button('开启长期记忆')).toBeTruthy();
  expect(requests).toEqual([['/memory-management/enabled', { enabled: true }], ['/memory-management/enabled', { enabled: false }]]);
});
