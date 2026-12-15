import { rememberWorkbenchWorkspace, workbenchApi, workbenchFetch } from '@/lib/workbench';
export { openWorkbenchSession } from '@/lib/workbench';
import {
  ApiError,
  exchangeScopedLink,
  modelLoginTicket,
  queueOpeningTicket,
  routes,
  type RouteKey,
} from '@/lib/api';
import type {
  DeliveryFile,
  DirectoryPayload,
  FeedPayload,
  FilePreview,
  FollowUpRule,
  OverviewPayload,
  ThreadDetail,
} from './types';

// This is the same trusted local JSON boundary used by the Settings SPA.
export async function request<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  return workbenchApi<T>(path, body, signal);
}
async function decode<T>(response: Response): Promise<T> {
  const value: unknown = await response.json();
  if (!response.ok)
    throw new ApiError(
      value && typeof value === 'object' && 'error' in value && typeof value.error === 'string'
        ? value.error
        : '暂时无法完成请求，当前输入已保留。',
      response.status,
    );
  return value as T;
}
export const threadPath = (id: string) => '/threads/' + encodeURIComponent(id);
export const routinePath = (id: string, ruleId?: string) =>
  threadPath(id) + '/routines' + (ruleId ? '/' + encodeURIComponent(ruleId) : '');
export const fileIdentity = (file: DeliveryFile) => ({
  sha256: file.sha256,
  ...(file.deliveryId ? { deliveryId: file.deliveryId } : {}),
});
export async function directory(signal?: AbortSignal) {
  const value = await request<DirectoryPayload>('/threads', undefined, signal);
  if (!signal?.aborted) rememberWorkbenchWorkspace(value.workspace);
  return value;
}
export const thread = (id: string, query = '', signal?: AbortSignal) =>
  request<ThreadDetail>(threadPath(id) + query, undefined, signal);
export async function voiceCallLink(id: string) {
  const link = await request<{ url: string }>(threadPath(id) + '/voice-call', {});
  const target = new URL(link.url, location.origin);
  if (target.origin !== location.origin || target.pathname !== '/voice-call' || !target.hash)
    throw new Error('通话链接无效，请从当前会话重新打开。');
  return target.href;
}
export const overview = (signal?: AbortSignal) =>
  request<OverviewPayload>('/overview', undefined, signal);
export const feed = (signal?: AbortSignal) =>
  request<FeedPayload>('/feed?seen=1', undefined, signal);
export const routines = (signal?: AbortSignal) =>
  request<{ routines: FollowUpRule[] }>('/routines', undefined, signal);
export const previewFile = (threadId: string, file: DeliveryFile, signal?: AbortSignal) =>
  request<FilePreview>(
    threadPath(threadId) + '/files/' + file.index + '/preview',
    fileIdentity(file),
    signal,
  );
export async function uploadFile(file: File, id: string, signal?: AbortSignal) {
  if (file.size > 5 * 1024 * 1024) throw new Error('每个文件最多 5 MiB，请选择较小的文件。');
  return decode<{ reference: string; name: string }>(
    await workbenchFetch('/files/' + id, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Kada-Filename': encodeURIComponent(file.name),
      },
      body: file,
      signal,
    }),
  );
}
export async function transcribeWav(wav: Blob, signal?: AbortSignal) {
  return decode<{ text: string }>(
    await workbenchFetch('/voice-transcribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'audio/wav',
      },
      body: wav,
      signal,
    }),
  );
}
export async function openLink(key: RouteKey | 'workboard', navigate: (url: string) => void) {
  if (key === 'modelLogin') {
    const ticket = await modelLoginTicket();
    if (ticket) queueOpeningTicket('modelLogin', ticket);
    navigate(routes.modelLogin.path);
    return;
  }
  if (key === 'connections') {
    if (!sessionStorage.getItem(routes.connections.storage))
      throw new Error('请从 Kada 终端单独打开 MCP 连接管理。');
    navigate(routes.connections.path);
    return;
  }
  if (key === 'workboard') {
    const link = await request<{ url: string }>('/links/workboard', {}),
      target = new URL(link.url, location.origin);
    if (target.origin !== location.origin || target.pathname !== '/workboard' || !target.hash)
      throw new Error('请重新打开工作看板。');
    const result = await fetch('/workboard/session', {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket: target.hash.slice(1) }),
    });
    const { token } = await decode<{ token: string }>(result);
    sessionStorage.setItem('kada-workboard-session', token);
    navigate('/workboard');
    return;
  }
  if (key === 'cloudComputers') {
    // Cloud access is issued by the existing computer-work service.
    const { api } = await import('@/lib/api');
    const link = await api<{ url: string }>('computers', 'cloud-link', 'POST', {});
    await exchangeScopedLink(key, link.url);
  } else {
    const link = await request<{ url: string }>('/links/' + key, {});
    await exchangeScopedLink(key, link.url);
  }
  navigate(routes[key].path);
}
