// @vitest-environment jsdom
import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ModelLoginPage from './ModelLoginPage';
import { queueOpeningTicket } from '@/lib/api';
import { toast } from '@/components/ui/sonner';

vi.mock('@/components/settings/SettingsShell', () => ({ useUnsavedChanges: vi.fn() }));
vi.mock('@/components/ui/sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
let root: Root;
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  root = createRoot(document.body.appendChild(document.createElement('div')));
});
afterEach(async () => {
  await act(async () => root.unmount());
  sessionStorage.clear(); vi.unstubAllGlobals(); document.body.replaceChildren();
});
const secret = 'test-only-secret';
const calls = () => {
  const requests: { method: string; action: string; body: any }[] = [];
  let saved = false, running = false;
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    const action = url.split('/model-login/')[1]!;
    const body = options.body && JSON.parse(String(options.body));
    requests.push({ method: options.method!, action, body });
    if (action === 'api-key') saved = true;
    if (action === 'start') running = true;
    if (action === 'state') return Response.json({ canManageCustom: true, sequence: saved || running ? 1 : 0,
      events: running ? [{ type: 'device_code', userCode: 'ABCD', verificationUri: 'https://example.com/' }] : [],
      running: running ? 'openai' : null, result: saved ? { provider: 'openai', ok: true } : null,
      providers: [{ id: 'local-test', name: 'local-test' }, { id: 'demo', name: 'demo', apiKey: true },
        { id: 'openai', name: 'OpenAI', oauth: true, apiKey: true, replaces: saved }] });
    if (action.endsWith('discover')) return Response.json({ models: [{ id: 'test-model', name: 'test-model' }] });
    if (options.method === 'GET') return Response.json({ providers: [] });
    if (action.startsWith('custom-providers') && body) {
      return Response.json({ provider: { id: 'custom', name: body.name, models: body.models, baseUrl: body.baseUrl, hasKey: true } });
    }
    return Response.json({});
  });
  return requests;
};
async function render() {
  const requests = calls();
  queueOpeningTicket('modelLogin', 'one:ticket');
  await act(async () => root.render(<StrictMode><MemoryRouter><ModelLoginPage /></MemoryRouter></StrictMode>));
  return requests;
}
async function click(label: string) {
  const el = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === label || b.ariaLabel === label);
  expect(el, label).toBeTruthy();
  await act(async () => el!.click());
}
async function fill(id: string, value: string) {
  await act(async () => {
    const el = document.getElementById(id)!;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')!.set!.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
async function openCard() { await act(async () => document.querySelector<HTMLButtonElement>('.provider-card')!.click()); }

it('exchanges one ticket on mount, hides stubs and signs in directly without a first-use replacement prompt', async () => {
  const requests = await render();
  expect(requests.filter(r => r.action === 'session')).toHaveLength(1);
  expect(document.body.textContent).not.toMatch(/选择供应商|local-test|demo|不支持网页登录/);
  expect(document.querySelectorAll('.provider-card')).toHaveLength(1);
  await openCard();
  expect(document.querySelector('input[type=checkbox]')).toBeNull();
  expect(document.body.textContent).not.toContain('保存后将覆盖原凭据');
  await fill('provider-key', secret);
  expect(document.body.innerHTML).not.toContain(secret);
  await click('保存并连接');
  expect(requests.find(r => r.action === 'api-key')?.body).toEqual({ provider: 'openai', apiKey: secret, replace: false });
  expect(document.body.innerHTML).not.toContain(secret);
  expect(document.body.textContent).toContain('凭据已保存，可前往「当前模型」切换使用。');
  expect(toast.success).toHaveBeenCalledWith('凭据已保存，可前往「当前模型」切换使用。');
  expect(document.querySelector('a[href="/project-model"]')?.textContent).toBe('前往当前模型');
  await openCard();
  expect(document.body.textContent).toContain('本机已有 OpenAI 凭据，保存后将覆盖原凭据。');
  expect(document.querySelector('input[type=checkbox]')).toBeNull();
  const replace = document.querySelector<HTMLButtonElement>('button[form=provider-login]')!;
  expect(replace.textContent).toBe('替换并保存');
  expect(replace.disabled).toBe(true);
  await fill('provider-key', secret + '-new');
  expect(replace.disabled).toBe(false);
  await click('替换并保存');
  expect(requests.filter(r => r.action === 'api-key').at(-1)?.body)
    .toEqual({ provider: 'openai', apiKey: secret + '-new', replace: true });
  expect(document.body.innerHTML).not.toContain(secret);
});
it('renders the provider device code and a safe OAuth authorization link', async () => {
  const requests = await render(); await openCard(); await click('OAuth'); await click('开始 OAuth 授权');
  expect(requests.find(r => r.action === 'start')?.body).toEqual({ provider: 'openai', way: 'oauth', replace: false });
  expect(document.body.textContent).toContain('ABCD');
  expect(document.querySelector('.auth-url a')?.getAttribute('href')).toBe('https://example.com/');
});
it('makes the replacement explicit on the OAuth action and sends replace only for a connected provider', async () => {
  const requests = await render();
  await openCard();
  await fill('provider-key', secret);
  await click('保存并连接');
  await openCard();
  await click('OAuth');
  await click('替换并开始 OAuth 授权');
  expect(requests.find(r => r.action === 'start')?.body).toEqual({ provider: 'openai', way: 'oauth', replace: true });
});
it('keeps the login error in the drawer and notifies without returning the submitted secret', async () => {
  await render();
  await openCard();
  await fill('provider-key', secret);
  vi.stubGlobal('fetch', async () => Response.json({ error: '凭据无效' }, { status: 400 }));
  await click('保存并连接');
  expect(document.querySelector('[role=alert]')?.textContent).toBe('凭据无效');
  expect(toast.error).toHaveBeenCalledWith('凭据无效');
  expect(document.querySelector<HTMLInputElement>('#provider-key')?.value).toBe('');
  expect(document.body.innerHTML).not.toContain(secret);
  expect(document.querySelector('a[href="/project-model"]')).toBeNull();
});
it('localizes browser OAuth prompts and tucks manual callback input inside a collapsed plain-text fallback', async () => {
  const requests: { method: string; action: string; body: any }[] = [];
  let running = false;
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    const action = url.split('/model-login/')[1]!;
    const body = options.body && JSON.parse(String(options.body));
    requests.push({ method: options.method!, action, body });
    if (action === 'start') running = true;
    if (action === 'state') return Response.json({
      canManageCustom: false,
      sequence: running ? 1 : 0,
      events: running ? [{
        type: 'auth_url',
        url: 'https://auth.openai.com/oauth/authorize?client_id=test',
        instructions: 'Complete sign-in in your browser. If the callback does not complete, paste the final redirect URL here.',
      }] : [],
      question: running ? {
        id: 'q-1',
        type: 'manual_code',
        message: 'Complete login in your browser, or paste the final redirect URL here:',
        placeholder: 'http://127.0.0.1:1455/auth/callback',
      } : null,
      running: running ? 'openai' : null,
      result: null,
      providers: [{ id: 'openai', name: 'OpenAI', oauth: true, apiKey: true, replaces: false }],
    });
    return Response.json({});
  });
  queueOpeningTicket('modelLogin', 'one:ticket');
  await act(async () => root.render(<StrictMode><MemoryRouter><ModelLoginPage /></MemoryRouter></StrictMode>));
  await openCard();
  await click('OAuth');
  await click('开始 OAuth 授权');
  expect(document.body.textContent).not.toContain('Complete sign-in in your browser');
  expect(document.body.textContent).not.toContain('Complete login in your browser');
  expect(document.querySelector('.auth-url a')?.getAttribute('href')).toBe('https://auth.openai.com/oauth/authorize?client_id=test');
  const fallback = document.querySelector<HTMLDetailsElement>('details.oauth-fallback');
  expect(fallback).toBeTruthy();
  expect(fallback?.open).toBe(false);
  expect(document.querySelector('.drawer-footer button[type=submit]')).toBeNull();
  const input = document.getElementById('login-answer') as HTMLInputElement;
  expect(input.type).toBe('text');
  expect(document.querySelector('[data-slot="input-reveal"]')).toBeNull();
  await fill('login-answer', 'http://127.0.0.1:1455/auth/callback?code=ok');
  await click('提交');
  expect(requests.find(r => r.action === 'answer')?.body).toEqual({
    id: 'q-1',
    value: 'http://127.0.0.1:1455/auth/callback?code=ok',
  });
});
it('explains missing custom provider fields and focuses them before making requests', async () => {
  const requests = await render();
  await click('添加自定义接口');
  const count = requests.length;
  const invalid = async (action: string, id: string, error: string) => {
    await click(action);
    expect(document.querySelector('#custom-provider [role=alert]')?.textContent).toBe(error);
    expect(document.activeElement?.id).toBe(id);
    expect(requests).toHaveLength(count);
  };
  const urlError = '请填写有效的接口地址（需以 http:// 或 https:// 开头）。';
  await invalid('保存并连接', 'custom-name', '请先填写接口名称。');
  await invalid('获取模型列表', 'custom-url', urlError);
  await fill('custom-name', '本地');
  await fill('custom-url', 'file:///tmp');
  await invalid('保存并连接', 'custom-url', urlError);
  await fill('custom-url', 'https://');
  await invalid('获取模型列表', 'custom-url', urlError);
  await fill('custom-url', 'http://127.0.0.1:11434/v1');
  await invalid('保存并连接', 'custom-models', '请至少输入或勾选一个模型 ID。');
});
it('discovers and selects models, edits without returning the key, and confirms delete', async () => {
  const requests = await render();
  await click('添加自定义接口');
  await fill('custom-name', '中转 API');
  await fill('custom-url', 'https://api.example.com/v1');
  await fill('custom-key', secret);
  await click('获取模型列表');
  expect(document.body.textContent).toContain('已获取 1 个模型，请勾选要启用的模型，或在上方手动输入。');
  await act(async () => document.querySelector<HTMLInputElement>('.model-choices input')!.click());
  expect(document.body.textContent).not.toContain('已获取 1 个模型');
  expect(document.body.innerHTML).not.toContain(secret);
  await click('保存并连接');
  expect(requests.at(-1)?.body.models).toEqual([{ id: 'test-model', name: 'test-model' }]);
  expect(document.body.textContent).toContain('已保存「中转 API」，可前往「当前模型」切换使用。');
  expect(document.querySelector('a[href="/project-model"]')?.textContent).toBe('前往当前模型');
  expect(toast.success).toHaveBeenCalledWith('已保存「中转 API」，可前往「当前模型」切换使用。');
  await click('编辑');
  expect((document.querySelector('#custom-key') as HTMLInputElement).value).toBe('');
  await fill('custom-models', 'one, two\none');
  await click('保存并连接');
  expect(requests.at(-1)?.method).toBe('PUT');
  expect(requests.at(-1)?.body.apiKey).toBeUndefined();
  expect(requests.at(-1)?.body.models).toHaveLength(2);
  await click('删除');
  expect(requests.at(-1)?.method).toBe('PUT');
  await click('确认删除');
  expect(requests.at(-1)?.method).toBe('DELETE');
  expect(document.querySelector('a[href="/project-model"]')).toBeNull();
  expect(document.body.innerHTML).not.toContain(secret);
  expect(document.body.textContent).not.toContain('中转 API');
});
