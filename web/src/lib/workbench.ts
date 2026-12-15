import { ApiError } from './api';

declare global {
  interface Window {
    kadaWorkbench?: { requestLink: (expectedWorkspace?: string) => Promise<{ url: string }> };
  }
}

// Workboard and setting-page grants remain independent of this project session.
const sessionKey = 'kada.workbench';
const workspaceKey = sessionKey + '.workspace';
let ticket: string | undefined;
let opening: Promise<void> | undefined;
const initialPath = location.pathname;
if (['/workbench', '/workboard'].includes(initialPath) && location.hash) {
  ticket = location.hash.slice(1); history.replaceState(history.state, '', location.pathname + location.search);
}
export function takeSurfaceTicket(path: string) { if (path !== initialPath) return; const value = ticket; ticket = undefined; return value; }

function rememberSession(token: string) {
  sessionStorage.setItem(sessionKey, token);
  sessionStorage.removeItem(workspaceKey);
  // Local storage is origin/port scoped; cookies would also reach other loopback ports.
  localStorage.setItem(sessionKey, token);
  localStorage.removeItem(workspaceKey);
}

export function rememberWorkbenchWorkspace(workspace: string) {
  sessionStorage.setItem(workspaceKey, workspace);
  if (sessionStorage.getItem(sessionKey) === localStorage.getItem(sessionKey)) localStorage.setItem(workspaceKey, workspace);
}

function forgetSession(token: string | null) {
  if (sessionStorage.getItem(sessionKey) === token) sessionStorage.removeItem(sessionKey);
  if (localStorage.getItem(sessionKey) === token) {
    localStorage.removeItem(sessionKey);
    localStorage.removeItem(workspaceKey);
  }
}

async function exchangeSession(value: string) {
  const response = await fetch('/workbench/session', { method: 'POST', credentials: 'omit', redirect: 'error', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket: value }) });
  const result: unknown = await response.json();
  if (!response.ok) throw new ApiError(result && typeof result === 'object' && 'error' in result && typeof result.error === 'string' ? result.error : '本机工作区连接未完成。', response.status);
  if (!result || typeof result !== 'object' || !('token' in result) || typeof result.token !== 'string' || !result.token) throw new Error('本机后台返回了无效的工作区连接。');
  rememberSession(result.token);
}

async function desktopSession(expectedWorkspace?: string) {
  const desktop = window.kadaWorkbench;
  if (!desktop) throw new Error('本机连接尚未就绪。启动 Kada 后会自动准备默认工作区。');
  const result = await desktop.requestLink(expectedWorkspace);
  const link = new URL(result.url, location.origin);
  if (link.origin !== location.origin || link.username || link.password || link.pathname !== '/workbench' || link.search !== '?open' || !/^#[A-Za-z0-9_-]{43}$/.test(link.hash)) throw new Error('本机后台返回了无效的工作区地址。');
  await exchangeSession(link.hash.slice(1));
}

function establishSession(renew = false) {
  if (opening) return opening;
  opening = (async () => {
    const openingTicket = takeSurfaceTicket('/workbench');
    if (openingTicket) {
      try { await exchangeSession(openingTicket); return; }
      catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401 || !window.kadaWorkbench) throw error;
        // A native startup link represents the desktop's newly selected workspace.
        await desktopSession();
        return;
      }
    }
    if (!renew) {
      const current = sessionStorage.getItem(sessionKey);
      if (current) {
        if (!localStorage.getItem(sessionKey)) {
          localStorage.setItem(sessionKey, current);
          const workspace = sessionStorage.getItem(workspaceKey);
          if (workspace) localStorage.setItem(workspaceKey, workspace);
        }
        return;
      }
      // Only a direct workbench entry restores the last authorized project.
      const saved = initialPath === '/workbench' ? localStorage.getItem(sessionKey) : null;
      if (saved) {
        sessionStorage.setItem(sessionKey, saved);
        const workspace = localStorage.getItem(workspaceKey);
        if (workspace) sessionStorage.setItem(workspaceKey, workspace);
        return;
      }
    }
    await desktopSession(sessionStorage.getItem(workspaceKey) ?? undefined);
  })().then(() => { opening = undefined; }, error => { opening = undefined; throw error; });
  return opening;
}

export function openWorkbenchSession() { return establishSession(); }

type WorkbenchRequest = Pick<RequestInit, 'method' | 'headers' | 'signal' | 'cache'> & { body?: string | Blob };

export async function workbenchFetch(path: string, options: WorkbenchRequest = {}) {
  const request = { ...options, headers: new Headers(options.headers) };
  await openWorkbenchSession();
  const send = (token: string | null) => {
    const headers = new Headers(request.headers);
    if (token) headers.set('Authorization', 'Bearer ' + token);
    else headers.delete('Authorization');
    return fetch('/workbench' + path, { ...request, headers, credentials: 'omit', redirect: 'error' });
  };
  let token = sessionStorage.getItem(sessionKey);
  let response = await send(token);
  const sessionRejected = (value: Response) => value.status === 401 && value.headers.get('X-Kada-Workbench-Session') === 'required';
  if (sessionRejected(response) && window.kadaWorkbench) {
    if (sessionStorage.getItem(sessionKey) === token) {
      forgetSession(token);
      await establishSession(true);
    } else await openWorkbenchSession();
    // The first request was rejected before execution. Keep its exact body and IDs.
    token = sessionStorage.getItem(sessionKey);
    response = await send(token);
  }
  if (sessionRejected(response)) forgetSession(token);
  return response;
}

export async function workbenchApi<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const payload = body === undefined ? undefined : JSON.stringify(body);
  const response = await workbenchFetch(path, { method: payload === undefined ? 'GET' : 'POST', headers: payload === undefined ? undefined : { 'Content-Type': 'application/json' }, body: payload, signal });
  const value: unknown = await response.json();
  if (!response.ok) throw new ApiError(value && typeof value === 'object' && 'error' in value && typeof value.error === 'string' ? value.error : '本机工作区连接未完成。', response.status);
  // Typed at the original local JSON boundary; the access handler owns validation.
  return value as T;
}
