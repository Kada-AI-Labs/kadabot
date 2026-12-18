// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ProductShell } from '@/components/shell/ProductShell';
import GmailWatchesPage from '@/pages/GmailWatchesPage';
import BrowserLoginsPage from '@/pages/BrowserLoginsPage';
import SkillsCatalogPage from '@/pages/SkillsCatalogPage';
import McpConnectionsPage from '@/pages/McpConnectionsPage';
import { ProjectMcpPage } from '@/pages/ProjectMcpPage';
import { WatchPage } from './WatchPage';
import { SettingsShell } from './SettingsShell';
import { settingsHome } from './directory';

let root: Root;
let router: ReturnType<typeof createMemoryRouter>;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  // The memory router builds a Node Request with a jsdom AbortSignal.
  vi.stubGlobal('Request', class extends Request {
    constructor(input: RequestInfo | URL, init?: RequestInit) { super(input, { ...init, signal: null }); }
  });
  HTMLElement.prototype.scrollTo = vi.fn();
  HTMLElement.prototype.scrollIntoView = vi.fn();
  sessionStorage.setItem('kada.workbench', 'workspace');
  router = createMemoryRouter([{
    Component: ProductShell,
    children: [{
      Component: SettingsShell,
      children: [
        { path: '/workbench', element: null },
        { path: '/browser-logins', Component: BrowserLoginsPage },
        { path: '/skills-catalog', Component: SkillsCatalogPage },
        { path: '/mcp-connections', Component: McpConnectionsPage },
        { path: '/project-mcp', Component: ProjectMcpPage },
        { path: '/gmail-watches', Component: GmailWatchesPage },
        { path: '/watch-draft', element: <WatchPage kind="gmailWatches" reload={vi.fn()}
          data={{ workspace: '/example', profiles: [], watches: [], rules: [] }} /> },
      ],
    }, { path: '/workboard', element: <p>工作看板</p> }],
  }], { initialEntries: [settingsHome] });
  root = createRoot(document.body.appendChild(document.createElement('div')));
});

afterEach(async () => {
  await act(async () => root.unmount());
  router.dispose();
  document.body.replaceChildren();
  sessionStorage.clear();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function search() {
  const event = new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

it('opens both tool tabs under the same sidebar entry, with independent grants', async () => {
  const calls: string[] = [];
  vi.stubGlobal('fetch', vi.fn(async (path: string) => {
    calls.push(path);
    switch (path) {
      case '/workbench/links/connections': return Response.json({url:'/mcp-connections#settings'});
      case '/workbench/links/mcp': return Response.json({url:'/project-mcp#project'});
      case '/mcp-connections/session': return Response.json({token:'connections'});
      case '/project-mcp/session': return Response.json({token:'mcp'});
      case '/mcp-connections/state': return Response.json({connections:[]});
      case '/project-mcp/state': return Response.json({project:'/example', connections:[], tools:null});
      case '/project-mcp/bindings': return Response.json({gmail:{source:null,connections:[]}, calendar:{source:null,connections:[]}});
      default: throw new Error(path);
    }
  }));
  await act(async () => root.render(<RouterProvider router={router} />));
  const nav = () => document.querySelector<HTMLAnchorElement>('a[data-panel="connections"]')!;
  await act(async () => nav().click());
  expect(document.querySelector('main h1')?.textContent).toBe('工具与连接');
  expect(document.querySelector('main')?.textContent).toContain('添加连接');
  await act(async () => document.querySelector<HTMLAnchorElement>('main a[href="/project-mcp"]')!.click());
  expect(nav().getAttribute('aria-current')).toBe('page');
  expect(document.querySelector('main')?.textContent).toContain('沿用全局工具');
  expect(calls.filter(path => path.endsWith('/session'))).toEqual(['/mcp-connections/session','/project-mcp/session']);
});

it('switches a skill and requires a fresh preview after editing the import path', async () => {
  vi.stubGlobal('PointerEvent', MouseEvent);
  const skill = {name:'weekly',description:'周报',enabled:true,source:'project'};
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({url:'/skills-catalog#workspace'}))
    .mockResolvedValueOnce(Response.json({token:'skills'}))
    .mockResolvedValueOnce(Response.json({workspace:'/example',workspaceName:'example',catalog:[skill]}))
    .mockResolvedValueOnce(Response.json({catalog:[{...skill,enabled:false}]}))
    .mockResolvedValueOnce(Response.json({name:'first',version:'a'.repeat(64),files:1,bytes:123}))
    .mockResolvedValueOnce(Response.json({name:'second',version:'b'.repeat(64),files:1,bytes:124}))
    .mockResolvedValueOnce(Response.json({catalog:[{...skill,name:'second',source:'managed'}]}));
  vi.stubGlobal('fetch',fetch);
  await act(async () => root.render(<RouterProvider router={router} />));
  await act(async () => document.querySelector<HTMLAnchorElement>('a[data-panel="skills"]')!.click());
  const toggle = () => document.querySelector<HTMLButtonElement>('[role=switch][aria-label="weekly"]')!;
  await act(async () => toggle().click());
  expect(toggle().getAttribute('aria-checked')).toBe('false');
  const click = (text: string) => act(async () => {
    [...document.querySelectorAll('button')].find(b => b.textContent === text)!.click();
  });
  const input = (path: string) => act(async () => {
    const field = document.querySelector<HTMLInputElement>('#skill-import input')!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field,path);
    field.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await click('导入技能');
  await input('imports/first');
  await click('检查技能');
  expect(document.querySelector('.skill-review')?.textContent).toContain('first');
  await input('imports/second');
  expect(document.querySelector('.skill-review')).toBeNull();
  await click('检查技能');
  await click('确认导入');
  expect(JSON.parse(String(fetch.mock.calls.at(-1)?.[1]?.body))).toEqual({path:'imports/second',version:'b'.repeat(64)});
  expect(document.querySelector('.skills-list')?.textContent).toContain('second');
});

it('uses the same discard dialog for watch drafts and navigation, preserving edits on cancel', async () => {
  const confirm = vi.fn();
  vi.stubGlobal('confirm', confirm);
  await router.navigate('/watch-draft');
  await act(async () => root.render(<RouterProvider router={router} />));
  const click = (text: string) => act(async () => {
    const button = [...document.querySelectorAll('button')].find(b => b.textContent === text);
    expect(button, text).toBeTruthy();
    button!.click();
  });
  const edit = async () => {
    const field = document.querySelector<HTMLTextAreaElement>('[name=objective]')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(field, '每日摘要');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  await click('创建事件任务');
  await edit();
  await click('登记邮箱通知');
  expect(document.querySelector('[role=alertdialog]')?.textContent).toContain('要放弃更改吗？');
  await click('继续编辑');
  expect(document.querySelector<HTMLTextAreaElement>('[name=objective]')?.value).toBe('每日摘要');
  await click('登记邮箱通知');
  await click('放弃更改');
  expect(document.querySelector('[name=objective]')).toBeNull();
  expect(document.querySelector('.automation-form [name=name]')).toBeTruthy();
  await click('创建事件任务');
  await edit();
  await act(async () => router.navigate('/workboard'));
  expect(router.state.location.pathname).toBe('/watch-draft');
  expect(document.querySelector('[role=alertdialog]')?.textContent).toContain('要放弃更改吗？');
  await click('放弃更改');
  expect(router.state.location.pathname).toBe('/workboard');
  expect(confirm).not.toHaveBeenCalled();
});

it.each(['teams', 'assistants', 'organizations'])('keeps old %s bookmarks on usable settings without issuing a management grant', async key => {
  const fetch = vi.fn<typeof globalThis.fetch>();
  vi.stubGlobal('fetch', fetch);
  await router.navigate(settingsHome + '&panel=' + key);
  await act(async () => root.render(<RouterProvider router={router} />));
  expect(document.querySelector('a[data-panel="logins"]')).toBeTruthy();
  expect(document.querySelector('a[data-panel="' + key + '"]')).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

it('shares one grant and loads only the visible page when reopening during the exchange', async () => {
  let issue!: (response: Response) => void;
  const grant = new Promise<Response>(resolve => { issue = resolve; });
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ url: '/gmail-watches#open' }))
    .mockImplementationOnce(() => grant)
    .mockImplementation(async () => Response.json({ workspace: '/example', profiles: [], watches: [], rules: [] }));
  vi.stubGlobal('fetch', fetch);
  await act(async () => root.render(<RouterProvider router={router} />));
  const open = () => router.navigate('/gmail-watches');
  await act(async () => open());
  await act(async () => router.navigate(settingsHome));
  await act(async () => open());
  await act(async () => open());
  await act(async () => issue(Response.json({ token: 'gmail' })));
  expect(document.querySelector('main')?.textContent).toContain('登记邮箱通知');
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    '/workbench/links/gmailWatches', '/gmail-watches/session', '/gmail-watches/state',
  ]);
});

it('does not let a queued settings search steal focus on the next page', async () => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
  vi.stubGlobal('fetch', vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ url: '/browser-logins#open' }))
    .mockResolvedValueOnce(Response.json({ token: 'logins' }))
    .mockResolvedValueOnce(Response.json({ workspace: '/example', project: '/example', tasks: [], profiles: [], entries: [
      { name: 'sample', origin: 'https://example.org', username: 'sample', revision: 1 },
    ] })));
  await act(async () => root.render(<RouterProvider router={router} />));
  await act(async () => { expect(search()).toBe(true); });
  await act(async () => document.querySelector<HTMLAnchorElement>('a[data-panel="logins"]')!.click());
  const input = document.querySelector<HTMLInputElement>('[aria-label="搜索登录资料"]')!;
  input.focus();
  await act(async () => vi.advanceTimersToNextFrame());
  expect(document.activeElement).toBe(input);

  await act(async () => { expect(search()).toBe(true); vi.advanceTimersToNextFrame(); });
  expect(document.activeElement?.getAttribute('aria-label')).toBe('搜索设置');
  await act(async () => router.navigate('/workboard'));
  expect(search()).toBe(false);
});
