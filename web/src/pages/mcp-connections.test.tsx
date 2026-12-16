// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import McpConnectionsPage, { buildMcpPayload, parseArgs } from './McpConnectionsPage';

vi.mock('@/components/settings/SettingsShell', () => ({ useUnsavedChanges: vi.fn() }));
vi.mock('@/components/ui/sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  sessionStorage.setItem('kada-mcp-connections-session', 'mcp-session');
  root = createRoot(document.body.appendChild(document.createElement('div')));
});
afterEach(async () => {
  await act(async () => root.unmount());
  sessionStorage.clear(); vi.unstubAllGlobals(); document.body.replaceChildren();
});

const button = (label: string) => [...document.querySelectorAll('button')].find(el => el.textContent?.includes(label))!;
async function click(el: Element) { await act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); }
async function typeInto(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')!.set!;
  await act(async () => { setter.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}

it('parses quoted stdio args and builds valid remote and stdio MCP payloads', () => {
  expect(parseArgs('-y "@modelcontextprotocol/server-filesystem" "/my folder"')).toEqual([
    '-y', '@modelcontextprotocol/server-filesystem', '/my folder',
  ]);
  expect(buildMcpPayload({
    mode: 'remote', id: 'notion', protocol: 'http', url: 'https://mcp.notion.com/mcp',
    oauth: true, headers: [], command: '', args: '', env: [],
  })).toEqual({ id: 'notion', transport: 'http', url: 'https://mcp.notion.com/mcp', oauth: true });
  expect(buildMcpPayload({
    mode: 'stdio', id: 'fs', protocol: 'http', url: '', oauth: false, headers: [],
    command: 'npx', args: '-y @modelcontextprotocol/server-filesystem',
    env: [{ id: '1', key: 'API_KEY', value: 'MY_API_KEY' }],
  })).toEqual({
    id: 'fs', transport: 'stdio', command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-filesystem'], env: { API_KEY: 'MY_API_KEY' },
  });
});

it('submits structured remote connection without raw JSON and still supports JSON import', async () => {
  const posts: [string, unknown][] = [];
  const connections: unknown[] = [];
  vi.stubGlobal('fetch', async (url: string, options?: RequestInit) => {
    const body = options?.body ? JSON.parse(String(options.body)) : undefined;
    if (options?.method === 'POST') {
      posts.push([url, body]);
      const created = { id: body.id, transport: body.transport, revision: 'r1', enabled: false, allowedTools: [] };
      connections.push(created);
      return Response.json(created, { status: 201 });
    }
    return Response.json({ connections });
  });

  await act(async () => root.render(<McpConnectionsPage />));
  await click(button('添加连接'));

  expect(document.getElementById('connection-definition')).toBeNull();
  await typeInto(document.getElementById('mcp-id') as HTMLInputElement, 'notion');
  await typeInto(document.getElementById('mcp-url') as HTMLInputElement, 'https://mcp.notion.com/mcp');
  await click(document.getElementById('mcp-oauth')!);
  await click(button('保存连接'));

  expect(posts[0]).toEqual(['/mcp-connections/connections', {
    id: 'notion', transport: 'http', url: 'https://mcp.notion.com/mcp', oauth: true,
  }]);

  await click(button('关闭'));
  await click(button('添加连接'));
  await click(button('粘贴 JSON'));
  await typeInto(document.getElementById('connection-definition') as HTMLTextAreaElement, '{"id":"local-fs","transport":"stdio","command":"npx"}');
  await click(button('保存连接'));

  expect(posts[1]).toEqual(['/mcp-connections/connections', {
    id: 'local-fs', transport: 'stdio', command: 'npx',
  }]);
});

const authorizationUrl = 'https://auth.example.org:8443/authorize?state=opaque';
async function openConnection() {
  const posts: [string, unknown][] = [];
  const connection = {
    id: 'docs', transport: 'http', revision: 'r1', enabled: true, allowedTools: ['read'],
    test: { status: 'ok', tools: [{ name: 'read' }, { name: 'write' }] }, oauth: { credentialsSaved: false },
  };
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    if (options.method !== 'POST') return Response.json({ connections: [connection] });
    posts.push([url, options.body ? JSON.parse(String(options.body)) : undefined]);
    return Response.json({ authorizationUrl });
  });
  await act(async () => root.render(<McpConnectionsPage />));
  await click(button('docs'));
  return posts;
}

it('offers the full OAuth URL for navigation and copying while displaying only the host', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText }, userAgent: navigator.userAgent });
  await openConnection();
  await click(button('发起 OAuth 登录'));
  const card = document.querySelector('.oauth-stage')!;
  const link = card.querySelector<HTMLAnchorElement>('.auth-url a[data-primary="true"]')!;
  expect(link.href).toBe(authorizationUrl);
  expect(link.target).toBe('_blank');
  expect(link.rel).toBe('noopener noreferrer');
  expect(link.textContent).toContain('前往完成授权');
  expect(card.querySelector('.oauth-host')?.textContent).toBe('auth.example.org:8443');
  expect(card.textContent).not.toContain('opaque');
  await click(card.querySelector('[aria-label="复制授权地址"]')!);
  expect(writeText).toHaveBeenCalledWith(authorizationUrl);
});

it('keeps edits on cancel and only runs the newly confirmed action once', async () => {
  const posts = await openConnection();
  await click(document.getElementById('enabled-docs-write')!);
  await click(button('关闭'));
  expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('工具选择尚未保存');
  await click(button('继续编辑'));
  expect(document.querySelector<HTMLInputElement>('#enabled-docs-write')?.checked).toBe(true);
  await click(button('测试连接'));
  expect(posts).toHaveLength(0);
  await click(button('放弃更改'));
  expect(posts.map(([url]) => url)).toEqual(['/mcp-connections/connections/docs/test']);
  expect(document.querySelector<HTMLInputElement>('#enabled-docs-write')?.checked).toBe(false);
});

it.each([
  ['保存工具选择', 'enable', ['read', 'write']],
  ['保存批准范围', 'approval', ['read']],
] as const)('asks before discarding the other group for %s', async (label, kind, tools) => {
  const posts = await openConnection();
  await click(document.getElementById('enabled-docs-write')!);
  await click(document.getElementById('approval-docs-read')!);
  await click(button(label));
  expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('另一组工具选择');
  expect(posts).toHaveLength(0);
  await click(button('放弃更改'));
  expect(posts).toEqual([['/mcp-connections/connections/docs/' + kind, { revision: 'r1', tools }]]);
});
