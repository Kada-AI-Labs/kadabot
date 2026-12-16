import { useCallback, useEffect, useRef, useState } from 'react';

export const routes = {
  mcp: { path: '/project-mcp', title: '应用与工具', storage: 'kada-project-mcp-session' },
  assistants: { path: '/project-assistants', title: '我的助手', storage: 'kada-project-assistants-session' },
  dailyBudget: { path: '/daily-budget', title: '每日预算', storage: 'kada-daily-budget' },
  model: { path: '/project-model', title: '模型', storage: 'kada-project-model-session' },
  memory: { path: '/memory-management', title: '长期记忆', storage: 'kada-memory-management-session' },
  connections: { path: '/mcp-connections', title: 'MCP 连接', storage: 'kada-mcp-connections-session' },
  modelLogin: { path: '/remote/model-login', title: '模型账号登录', storage: 'kada-model-login-active' },
  teams: { path: '/assistant-teams', title: '团队', storage: 'kada-assistant-teams-session' },
  logins: { path: '/browser-logins', title: '网页登录资料', storage: 'kada-browser-logins' },
  skills: { path: '/skills-catalog', title: '技能目录', storage: 'kada-skills-catalog-session' },
  templates: { path: '/template-installs', title: '模板与方法', storage: 'kada-template-installs' },
  pages: { path: '/saved-pages', title: '保存的页面', storage: 'kada-saved-pages' },
  channels: { path: '/channels', title: '消息渠道与设备', storage: 'kada-channels-hub-session' },
  organizations: { path: '/organization-manager', title: '组织与权限', storage: 'kada-organizations' },
  computers: { path: '/computer-work', title: '跨电脑派工', storage: 'kada-computer-work' },
  cloudComputers: { path: '/cloud-computers', title: '云电脑', storage: 'kada-cloud-computers' },
  subscriptions: { path: '/app-subscriptions', title: '应用事件', storage: 'kada-subscriptions' },
  gmailWatches: { path: '/gmail-watches', title: 'Gmail 邮箱事件', storage: 'kada-gmail-watch-session' },
  calendarWatches: { path: '/calendar-watches', title: '日历推送', storage: 'kada-calendar-watch-session' },
  teaching: { path: '/teaching', title: '示范教助手', storage: 'kada-teaching' },
} as const;
export type RouteKey = keyof typeof routes;
export type BearerRouteKey = Exclude<RouteKey, 'modelLogin'>;
export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

// Capture once, before React mounts. Tickets never remain in the address bar or a referrer.
const initialPath = location.pathname;
const hash = location.hash.slice(1);
let initialTicket = Object.values(routes).some(route => route.path === initialPath) && hash && !['settings', 'app-bindings', 'connections'].includes(hash) ? hash : undefined;
if (initialTicket) history.replaceState(history.state, '', location.pathname + location.search);
const opening = new Map<BearerRouteKey, Promise<string>>();
const pendingTickets = new Map<RouteKey, string>();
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
  // The project workbench does not grant machine-wide MCP administration.
  return Boolean(sessionStorage.getItem(routes[key].storage) || key !== 'connections' && sessionStorage.getItem('kada.workbench'));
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
export async function session(key: BearerRouteKey): Promise<string> {
  const existing = opening.get(key);
  if (existing) return existing;
  const route = routes[key];
  const promise = (async () => {
    let ticket = takeOpeningTicket(key);
    if (!ticket) {
      const token = sessionStorage.getItem(route.storage);
      const workbench = sessionStorage.getItem('kada.workbench');
      if (token && (key === 'dailyBudget' || key === 'connections' || activeProject || !workbench)) return token;
      if (!workbench || key === 'connections') throw new Error(`请从 Kada 重新打开${route.title}，或返回设置获取入口。`);
      const link = key === 'cloudComputers'
        ? await api<{ url: string }>('computers', 'cloud-link', 'POST', {})
        : await json<{ url: string }>(`/workbench/links/${key}`, 'POST', workbench);
      const target = new URL(link.url, location.origin);
      if (target.origin !== location.origin || target.pathname !== route.path || !target.hash) throw new Error('设置链接已变化，请从 Kada 重新打开。');
      ticket = target.hash.slice(1);
    }
    const { token } = await json<{ token: string }>(route.path + '/session', 'POST', undefined, { ticket });
    sessionStorage.setItem(route.storage, token);
    return token;
  })();
  opening.set(key, promise);
  try { return await promise; }
  catch (error) { opening.delete(key); throw error; }
}
export async function api<T>(key: BearerRouteKey, path: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<T> {
  const token = await session(key);
  try {
    const value = await json<T>(`${routes[key].path}/${path}`, method, token, body, signal);
    signal?.throwIfAborted();
    const project = value && typeof value === 'object' ? (key === 'logins' && 'workspace' in value ? value.workspace : 'project' in value ? value.project : 'workspace' in value ? value.workspace : undefined) : undefined;
    if (key !== 'dailyBudget' && key !== 'connections' && path === 'state' && typeof project === 'string') {
      if (activeProject && activeProject !== project) {
        opening.delete(key); sessionStorage.removeItem(routes[key].storage);
        throw new ApiError('此入口属于另一个项目。请返回设置，从当前项目重新打开。', 409);
      }
      activeProject = project;
    }
    return value;
  }
  catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      if (sessionStorage.getItem(routes[key].storage) === token) sessionStorage.removeItem(routes[key].storage);
      opening.delete(key);
    }
    throw error;
  }
}
export async function exchangeScopedLink(key: BearerRouteKey, value: string) {
  const url = new URL(value, location.origin);
  if (url.origin !== location.origin || url.pathname !== routes[key].path || !url.hash) throw new Error('请从当前项目重新打开原入口。');
  const { token } = await json<{ token: string }>(routes[key].path + '/session', 'POST', undefined, { ticket: url.hash.slice(1) });
  sessionStorage.setItem(routes[key].storage, token); opening.set(key, Promise.resolve(token));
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
  if (!workbench) return;
  const link = await json<{ url: string }>('/workbench/links/modelLogin', 'POST', workbench);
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

export async function downloadTeamAttachment(path: string, name: string) {
  const token = await session('teams');
  const response = await fetch('/assistant-teams/' + path, { credentials: 'omit', headers: { Authorization: `Bearer ${token}` } });
  if (response.status === 401) { sessionStorage.removeItem(routes.teams.storage); opening.delete('teams'); }
  if (!response.ok) throw new ApiError('无法下载原团队文件。', response.status);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
