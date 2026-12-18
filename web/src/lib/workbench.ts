import { ApiError } from './api-error';

declare global {
  interface Window {
    kadaWorkbench?: { requestLink: (expectedWorkspace?: string) => Promise<{ url: string }> };
  }
}

// Workboard and setting-page grants remain independent of this project session.
const sessionKey = 'kada.workbench';
const workspaceKey = sessionKey + '.workspace';
export const disconnected = '工作区连接已过期，请重新连接。';
export const needsConnection = '请连接本机工作区。';
let ticket: string | undefined;
let opening: Promise<void> | undefined;
const initialPath = location.pathname;
if (['/workbench', '/workboard'].includes(initialPath) && location.hash) {
  ticket = location.hash.slice(1); history.replaceState(history.state, '', location.pathname + location.search);
}
export function takeSurfaceTicket(path: string) { if (path !== initialPath) return; const value = ticket; ticket = undefined; return value; }

function rememberSession(token: string, workspace?: string) {
  sessionStorage.setItem(sessionKey, token);
  sessionStorage.removeItem(workspaceKey);
  // Local storage is origin/port scoped; cookies would also reach other loopback ports.
  localStorage.setItem(sessionKey, token);
  localStorage.removeItem(workspaceKey);
  if (workspace) rememberWorkbenchWorkspace(workspace);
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

async function exchangeSession(value: string, expectedWorkspace?: string) {
  const response = await fetch('/workbench/session', { method: 'POST', credentials: 'omit', redirect: 'error', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket: value }) });
  const result: unknown = await response.json();
  if (response.status === 401) throw new ApiError(disconnected, 401);
  if (!response.ok) throw new ApiError(result && typeof result === 'object' && 'error' in result && typeof result.error === 'string' ? result.error : '本机工作区连接未完成。', response.status);
  if (!result || typeof result !== 'object' || !('token' in result) || typeof result.token !== 'string' || !result.token) throw new Error('本机后台返回了无效的工作区连接。');
  const workspace = 'workspace' in result && typeof result.workspace === 'string' ? result.workspace : undefined;
  if (workspace && expectedWorkspace && workspace !== expectedWorkspace) throw new ApiError('此链接属于其他工作区。', 409);
  rememberSession(result.token, workspace);
}

export async function connectWorkbench(value: string) {
  // The CLI prints { url, ... }. Accept that output without asking people to
  // extract the secret by hand. Never send the document or navigate to its URL.
  let address = value.trim();
  if (address.startsWith('{')) {
    try {
      const entry: unknown = JSON.parse(address);
      address = entry && typeof entry === 'object' && 'url' in entry && typeof entry.url === 'string' ? entry.url : '';
    } catch { address = ''; }
  }
  const link = URL.parse(address);
  if (!link || link.origin !== location.origin || link.username || link.password || link.pathname !== '/workbench' ||
      !link.searchParams.has('open') || !/^#[A-Za-z0-9_-]{43}$/.test(link.hash)) {
    throw new Error('请使用这台电脑上 Kada 生成的工作台链接。');
  }
  await exchangeSession(link.hash.slice(1), sessionStorage.getItem(workspaceKey) ?? undefined);
}

export function savedWorkbenchWorkspace() {
  return sessionStorage.getItem(workspaceKey) ?? undefined;
}

export async function connectLocalWorkbench(expectedWorkspace?: string) {
  try {
    const response = await fetch('/workbench/local-session', {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expectedWorkspace ? { expectedWorkspace } : {}),
    });
    if (!response.ok) return false;
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object' || !('token' in result) || typeof result.token !== 'string' || !result.token) return false;
    const workspace = 'workspace' in result && typeof result.workspace === 'string' ? result.workspace : undefined;
    if (workspace && expectedWorkspace && workspace !== expectedWorkspace) return false;
    rememberSession(result.token, workspace);
    return true;
  } catch {
    return false;
  }
}

async function desktopSession(expectedWorkspace?: string) {
  const desktop = window.kadaWorkbench;
  if (!desktop) throw new ApiError(needsConnection, 401);
  const result = await desktop.requestLink(expectedWorkspace);
  const link = new URL(result.url, location.origin);
  if (link.origin !== location.origin || link.username || link.password || link.pathname !== '/workbench' || link.search !== '?open' || !/^#[A-Za-z0-9_-]{43}$/.test(link.hash)) throw new Error('本机后台返回了无效的工作区地址。');
  await exchangeSession(link.hash.slice(1), expectedWorkspace);
}

// A newer grant from another tab is usable only for the original workspace.
// Verify its actual scope on the server before retrying even a rejected write.
async function restoreSavedSession(expected: string) {
  const saved = localStorage.getItem(sessionKey);
  if (!saved || localStorage.getItem(workspaceKey) !== expected) return false;
  const response = await fetch('/workbench/session', {
    headers: { Authorization: 'Bearer ' + saved }, credentials: 'omit', redirect: 'error',
  });
  if (!response.ok || (await response.json()).workspace !== expected) return false;
  if (sessionStorage.getItem(sessionKey) || sessionStorage.getItem(workspaceKey) !== expected) return false;
  sessionStorage.setItem(sessionKey, saved);
  return true;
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
      // A tab already bound to a workspace may never adopt a different one.
      const saved = initialPath === '/workbench' ? localStorage.getItem(sessionKey) : null;
      if (saved && !sessionStorage.getItem(workspaceKey)) {
        sessionStorage.setItem(sessionKey, saved);
        const workspace = localStorage.getItem(workspaceKey);
        if (workspace) sessionStorage.setItem(workspaceKey, workspace);
        return;
      }
    }
    const expected = sessionStorage.getItem(workspaceKey) ?? undefined;
    if (!window.kadaWorkbench && expected && await restoreSavedSession(expected)) return;
    if (renew && !window.kadaWorkbench) throw new ApiError(disconnected, 401);
    if (!window.kadaWorkbench && await connectLocalWorkbench(expected)) return;
    await desktopSession(expected);
  })().then(() => { opening = undefined; }, error => { opening = undefined; throw error; });
  return opening;
}

export function openWorkbenchSession() { return establishSession(); }

// Called only by first-party settings routes without a standalone ticket.
export async function openSettingsWorkspace() {
  if (!sessionStorage.getItem(sessionKey) && !sessionStorage.getItem(workspaceKey) && !window.kadaWorkbench) {
    const saved = localStorage.getItem(sessionKey);
    const workspace = localStorage.getItem(workspaceKey);
    if (saved && workspace) {
      sessionStorage.setItem(sessionKey, saved);
      sessionStorage.setItem(workspaceKey, workspace);
    }
  }
  await openWorkbenchSession();
}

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
  if (sessionRejected(response)) {
    const expected = sessionStorage.getItem(workspaceKey);
    if (sessionStorage.getItem(sessionKey) === token) {
      forgetSession(token);
      await establishSession(true);
    } else {
      await openWorkbenchSession();
      if (!expected || sessionStorage.getItem(workspaceKey) !== expected) throw new ApiError(disconnected, 401);
    }
    request.signal?.throwIfAborted();
    // The first request was rejected before execution. Keep its exact body and IDs.
    token = sessionStorage.getItem(sessionKey);
    response = await send(token);
  }
  if (sessionRejected(response)) {
    forgetSession(token);
    throw new ApiError(disconnected, 401);
  }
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
