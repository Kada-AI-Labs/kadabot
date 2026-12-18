import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Config } from '../config.js';
import type { LocalRuntime } from '../runtime.js';
import type { ComputerBridge } from '../computer.js';
import type { CloudComputers } from '../cloud-computers.js';
import type { createCloudComputerAccess } from '../cloud-computers-access.js';
import type { createCloudDesktopViewer } from '../cloud-desktop-viewer.js';
import type { DesktopOwnershipRecovery } from '../desktop-ownership-recovery.js';
import type { RemoteDevices } from '../remote-devices.js';
import type { NativeMobile } from '../native-mobile.js';
import type { NativeComputerLinks } from '../native-computer-links.js';
import type { TemplateLibrary } from '../template-library.js';
import type { RemoteTemplateCatalog } from '../remote-template-catalog.js';
import type { TemplateInstallRequests } from '../template-install-requests.js';
import type { TemplateVersions } from '../template-versions.js';
import type { Organizations } from '../organizations.js';
import type { SavedPages } from '../saved-pages.js';
import type { createChartPreviews } from '../chart-preview.js';
import type { createPagePreviews } from '../page-preview.js';
import type { createRemoteHandler } from '../remote.js';
import type { BrowserHandlers } from './bootstrap.js';
import { errorText } from '../util.js';
import { MemoryMutationError } from '../user-memory.js';

export const SERVER_CAPABILITIES = [
  'ordinary-chat', 'desktop-workbench', 'workbench-approvals', 'workbench-queue', 'workbench-queue-edit',
  'workbench-work-stop', 'workbench-routines', 'workbench-report-reader', 'work-memory-view',
  'assistant-settings', 'project-model-page', 'project-mcp-page', 'mcp-connections-page', 'workspace-snapshot-page',
  'named-assistants', 'project-assistants-page', 'assistant-teams-page', 'assistant-memory', 'assistant-collaboration',
  'assistant-directory', 'assistant-directory-refresh', 'assistant-channel-binding', 'assistant-rooms',
  'voice-notes', 'chart-preview', 'page-preview', 'local-threads', 'thread-reports', 'thread-models',
  'thinking-levels', 'task-handoff', 'remote-web', 'routines', 'routine-assistants', 'browser-profiles',
  'member-browser', 'room-browser', 'workflow-approvals', 'workflow-triggers', 'workflow-message-triggers',
  'room-questions', 'room-work-stops', 'template-library', 'template-install', 'template-components',
  'template-install-requests', 'template-versions', 'template-version-browser', 'organizations',
  'organization-sharing', 'organization-browser', 'saved-browser-logins', 'app-event-subscriptions',
  'app-event-subscriptions-browser', 'gmail-watches', 'calendar-watches', 'saved-pages', 'remote-computer-work',
  'computer-delivery-outbox', 'computer-work-browser', 'native-computer-routing', 'native-client-management',
  'http-computer', 'cloud-computers', 'cloud-desktop', 'cloud-desktop-work', 'cloud-desktop-viewer',
  'cloud-desktop-recovery', 'realtime-voice', 'native-mobile', 'page-data', 'page-collaboration',
  'saved-pages-browser',
] as const;

export async function readJsonBody(request: IncomingMessage, limit = 65_536): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > limit) throw new Error('Request body exceeds its allowed size');
    chunks.push(Buffer.from(chunk));
  }
  const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Expected a JSON object');
  return parsed as Record<string, unknown>;
}

export function sendJson(res: ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

export function sendRouteError(res: ServerResponse, error: unknown): void {
  const details = error && typeof error === 'object' ? (error as { status?: unknown; code?: unknown }) : {};
  const status = typeof details.status === 'number' && details.status >= 400 && details.status < 600
    ? details.status
    : details.code === 'ENOENT' ? 404 : 400;
  sendJson(res, status, {
    error: errorText(error),
    ...(error instanceof MemoryMutationError && error.current ? { current: error.current } : {}),
  });
}

export interface ServerServices {
  config: Config;
  origin: string;
  runtime: LocalRuntime;
  isReady: () => boolean;
  devices: RemoteDevices;
  nativeMobile: NativeMobile;
  nativeComputerLinks: NativeComputerLinks;
  cloudComputers: CloudComputers;
  cloudDesktopViewer: ReturnType<typeof createCloudDesktopViewer>;
  pairedCloudViewer?: ReturnType<typeof createCloudDesktopViewer>;
  cloudComputerBrowser: ReturnType<typeof createCloudComputerAccess>;
  desktopOwnershipRecovery: DesktopOwnershipRecovery;
  systemDesktopSource: (profile: string | null) => ComputerBridge | undefined;
  organizations: Organizations;
  templates: TemplateLibrary;
  remoteTemplateCatalog: RemoteTemplateCatalog;
  templateRequests: TemplateInstallRequests;
  templateVersions: TemplateVersions;
  savedPages: SavedPages;
  sharedPageReads: (key: string) => number;
  chartPreviews: ReturnType<typeof createChartPreviews>;
  pagePreviews: ReturnType<typeof createPagePreviews>;
  remote: ReturnType<typeof createRemoteHandler>;
  browsers: BrowserHandlers;
}

export interface RouteContext {
  req: IncomingMessage;
  res: ServerResponse;
  url: URL;
  services: ServerServices;
  body: typeof readJsonBody;
  send: (status: number, data: unknown) => true;
}

export type RouteModule = (ctx: RouteContext) => Promise<boolean>;
