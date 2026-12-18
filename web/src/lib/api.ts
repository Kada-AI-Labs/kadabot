import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from './api-error';
import { openSettingsWorkspace, workbenchApi } from './workbench';

import { settingsRoutes as routes, type SettingsRoute as RouteKey } from '../../../src/ui-routes';
export { routes, type RouteKey };
export type BearerRouteKey = Exclude<RouteKey, 'modelLogin'>;
export { ApiError };

// Capture once, before React mounts. Tickets never remain in the address bar or a referrer.
const initialPath = location.pathname;
const hash = location.hash.slice(1);
let initialTicket = Object.values(routes).some(route => route.path === initialPath) && hash && !['settings', 'app-bindings', 'connections'].includes(hash) ? hash : undefined;
if (initialTicket) history.replaceState(history.state, '', location.pathname + location.search);
const opening = new Map<BearerRouteKey, Promise<string>>();
const scopedExchanges = new Map<BearerRouteKey, Promise<{ token: string }>>();
const pendingTickets = new Map<RouteKey, string>();
const workbenchGrants = new Map<BearerRouteKey, string>();
let activeProject: string | undefined;

async function json<T>(path: string, method: string, token?: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, { method, credentials: 'omit', redirect: 'error', signal, headers: {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
  }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const value: unknown = await response.json();
  if (!response.ok) {
    const error = value && typeof value === 'object' && 'error' in value && typeof value.error === 'string'
      ? value.error : '暂时无法完成请求，当前输入已保留。';
    throw new ApiError(error, response.status);
  }
  // Typed only at the local JSON API boundary; each page follows its existing backend projection.
  return value as T;
}
export function canOpen(key: RouteKey) {
  return Boolean(sessionStorage.getItem(routes[key].storage) || sessionStorage.getItem('kada.workbench') || globalThis.window?.kadaWorkbench);
}
export function takeOpeningTicket(key: RouteKey) {
  const pending = pendingTickets.get(key);
  if (pending) { pendingTickets.delete(key); return pending; }
  if (routes[key].path !== initialPath) return;
  const ticket = initialTicket;
  initialTicket = undefined;
  return ticket;
}
export function queueOpeningTicket(key: RouteKey, value: string) { pendingTickets.set(key, value); }
function supersededSession() {
  return new ApiError('设置入口已更新，请重新打开。', 409);
}
function requireCurrentSession(key: BearerRouteKey, token: string) {
  if (sessionStorage.getItem(routes[key].storage) !== token || scopedExchanges.has(key)) throw supersededSession();
}
export async function session(key: BearerRouteKey): Promise<string> {
  const existing = opening.get(key);
  if (existing) return existing;
  const route = routes[key];
  const promise = openRoute();
  opening.set(key, promise);
  try { return await promise; }
  catch (error) {
    if (opening.get(key) === promise) opening.delete(key);
    throw error;
  }

  async function openRoute(): Promise<string> {
    let ticket = takeOpeningTicket(key);
    const workbench = sessionStorage.getItem('kada.workbench');
    // Whichever exchange started last owns the route, including a normal opening after a direct link.
    scopedExchanges.delete(key);
    if (!ticket) {
      const token = sessionStorage.getItem(route.storage);
      if (token && !workbench && !window.kadaWorkbench) return token;
      if (!workbench) {
        await openSettingsWorkspace();
        if (opening.get(key) !== promise || scopedExchanges.has(key)) throw supersededSession();
      }
    }
    const fromWorkbench = !ticket;
    if (fromWorkbench) {
      const link = await workbenchApi<{ url: string }>(`/links/${key}`, {});
      const target = new URL(link.url, location.origin);
      if (target.origin !== location.origin || target.pathname !== route.path || !target.hash) throw new Error('设置链接已变化，请从 Kada 重新打开。');
      ticket = target.hash.slice(1);
    }
    const { token } = await json<{ token: string }>(route.path + '/session', 'POST', undefined, { ticket });
    if (opening.get(key) !== promise || scopedExchanges.has(key)) throw supersededSession();
    sessionStorage.setItem(route.storage, token);
    if (fromWorkbench) workbenchGrants.set(key, token);
    return token;
  }
}
function forgetSession(key: BearerRouteKey, token: string) {
  if (sessionStorage.getItem(routes[key].storage) !== token) return;
  sessionStorage.removeItem(routes[key].storage);
  workbenchGrants.delete(key);
  opening.delete(key);
}
export async function api<T>(key: BearerRouteKey, path: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<T> {
  return requestRoute(key, path, method, body, signal, true);
}
async function requestRoute<T>(key: BearerRouteKey, path: string, method: string, body: unknown, signal: AbortSignal | undefined, recover: boolean): Promise<T> {
  const token = await session(key);
  signal?.throwIfAborted();
  requireCurrentSession(key, token);
  try {
    const value = await json<T>(`${routes[key].path}/${path}`, method, token, body, signal);
    signal?.throwIfAborted();
    if (method === 'GET') requireCurrentSession(key, token);
    const project = value && typeof value === 'object' ? (key === 'logins' && 'workspace' in value ? value.workspace : 'project' in value ? value.project : 'workspace' in value ? value.workspace : undefined) : undefined;
    if (key !== 'dailyBudget' && key !== 'connections' && path === 'state' && typeof project === 'string') {
      if (activeProject && activeProject !== project) {
        forgetSession(key, token);
        throw new ApiError('此入口属于另一个项目。请返回设置，从当前项目重新打开。', 409);
      }
      activeProject = project;
    }
    return value;
  }
  catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      const current = sessionStorage.getItem(routes[key].storage) === token && !scopedExchanges.has(key);
      const fromWorkbench = workbenchGrants.get(key) === token;
      if (current) forgetSession(key, token);
      // Only reopen a previously authorized read. Never resubmit form data.
      if (recover && current && fromWorkbench && method === 'GET' && path === 'state' &&
          (sessionStorage.getItem('kada.workbench') || window.kadaWorkbench)) {
        signal?.throwIfAborted();
        return requestRoute<T>(key, path, method, body, signal, false);
      }
    }
    throw error;
  }
}
export async function exchangeScopedLink(key: BearerRouteKey, value: string, fromWorkbench = false) {
  const url = new URL(value, location.origin);
  if (url.origin !== location.origin || url.pathname !== routes[key].path || !url.hash) throw new Error('请从当前项目重新打开原入口。');
  // Keep the current grant in use until the latest direct link succeeds.
  const exchange = json<{ token: string }>(routes[key].path + '/session', 'POST', undefined, { ticket: url.hash.slice(1) });
  scopedExchanges.set(key, exchange);
  try {
    const { token } = await exchange;
    if (scopedExchanges.get(key) !== exchange) throw supersededSession();
    sessionStorage.setItem(routes[key].storage, token);
    if (fromWorkbench) workbenchGrants.set(key, token);
    else workbenchGrants.delete(key);
    opening.set(key, Promise.resolve(token));
  } finally {
    if (scopedExchanges.get(key) === exchange) scopedExchanges.delete(key);
  }
}
export function message(error: unknown) {
  if (error instanceof TypeError && /^(Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.?)$/i.test(error.message)) {
    return '无法连接到 Kada，请确认本机服务正在运行。';
  }
  return error instanceof Error ? error.message : '请求失败，请稍后再试。';
}

export function useRouteState<T>(key: BearerRouteKey) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const latest = useRef<{ controller: AbortController; result: Promise<T> } | null>(null);
  const reload = useCallback(() => {
    latest.current?.controller.abort();
    const controller = new AbortController();
    const result = api<T>(key, 'state', 'GET', undefined, controller.signal)
      .then(next => {
        controller.signal.throwIfAborted();
        setData(next);
        setError('');
        return next;
      }).catch((error): Promise<T> => {
        // Concurrent callers need the same authoritative state as the rendered page.
        if (controller.signal.aborted && latest.current && latest.current.controller !== controller)
          return latest.current.result;
        throw error;
      });
    latest.current = { controller, result };
    return result;
  }, [key]);
  useEffect(() => {
    let active = true;
    void reload().catch(error => { if (active) setError(message(error)); });
    return () => {
      active = false;
      latest.current?.controller.abort();
      latest.current = null;
    };
  }, [reload]);
  return { data, setData, error, setError, reload };
}

// Model sign-in owns an HttpOnly cookie and never uses or stores a Bearer token.
export async function loginApi<T>(action: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  const response = await fetch('/remote/model-login/' + action, {
    method, credentials: 'same-origin', redirect: 'error',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const value = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(routes.modelLogin.storage);
    throw new ApiError(typeof value.error === 'string' ? value.error : '原登录未完成。', response.status);
  }
  return value as T;
}
export async function modelLoginTicket() {
  const ticket = takeOpeningTicket('modelLogin');
  if (ticket) return ticket;
  if (sessionStorage.getItem(routes.modelLogin.storage)) return;
  const workbench = sessionStorage.getItem('kada.workbench');
  if (!workbench && !window.kadaWorkbench) return;
  const link = await workbenchApi<{ url: string }>('/links/modelLogin', {});
  const target = new URL(link.url, location.origin);
  if (target.origin !== location.origin || target.pathname !== routes.modelLogin.path) throw new Error('请从原地址重新打开模型登录。');
  return target.hash.slice(1);
}
export function safeAuthUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return url.href;
  } catch { /* Ignore malformed provider links, as in the original login page. */ }
}
