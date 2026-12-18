import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename } from 'node:path';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import { memoryManagementPage } from './legacy-pages/memory-management-page.js';
import { tryServeSpaShell } from './web-spa.js';
import type { LocalRuntime } from './runtime.js';
import { isMemoryCreate, MemoryMutationError } from './user-memory.js';
import { Workspace } from './workspace.js';

const prefix = '/memory-management';

export function createMemoryManagementAccess(
  runtime: LocalRuntime,
  origin: string,
  readBody: (req: IncomingMessage) => Promise<Record<string, unknown>>,
): {
  link: (workspace: string) => Promise<{ url: string }>;
  handle: (req: IncomingMessage, res: ServerResponse, url: URL) => Promise<boolean>;
} {
  const sessions = createLocalBrowserSessions(), host = new URL(origin).host;
  async function link(workspace: string) {
    const project = (await Workspace.open(workspace, { create: false })).root;
    return { url: origin + prefix + '#' + sessions.ticket(project) };
  }
  async function handle(req: IncomingMessage, res: ServerResponse, url: URL) {
    const path = url.pathname;
    if (path !== prefix && !path.startsWith(prefix + '/')) return false;
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(body));
      return true;
    };
    if (req.headers.host !== host || req.headers.origin && req.headers.origin !== origin) return send(403, { error: '请使用 Kada 的本地记忆管理地址。' });
    if (path === prefix && req.method === 'GET') {
      if (await tryServeSpaShell(req, res, url)) return true;
      const nonce = randomBytes(18).toString('base64url');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` });
      res.end(memoryManagementPage.replace('__MEMORY_NONCE__', nonce));
      return true;
    }
    try {
      if (path === prefix + '/session' && req.method === 'POST') {
        const token = sessions.exchange((await readBody(req)).ticket);
        return token ? send(200, { token }) : send(401, { error: '请从 Kada 设置重新打开长期记忆。' });
      }
      const project = sessions.scope(req.headers.authorization);
      if (!project) return send(401, { error: '请从 Kada 设置重新打开长期记忆。' });
      if (path === prefix + '/state' && req.method === 'GET') {
        const enabled = runtime.isMemoryEnabled();
        const [memory, capture, review, candidates] = await Promise.all([
          runtime.managedMemory(project),
          enabled ? runtime.memoryCapture(project) : { enabled: false },
          enabled ? runtime.memoryReview(project) : { enabled: false },
          enabled ? runtime.memoryCandidates(project) : [],
        ]);
        return send(200, { workspace: project, workspaceName: basename(project), memory, capture, review, candidates });
      }
      if ((path === prefix + '/enabled' || path === prefix + '/capture' || path === prefix + '/review') && req.method === 'POST') {
        if (path === prefix + '/enabled' && req.headers.origin !== origin) return send(403, { error: '请使用 Kada 的本地记忆管理地址。' });
        const input = await readBody(req).catch(() => undefined);
        if (!input || typeof input.enabled !== 'boolean' || Object.keys(input).some(key => key !== 'enabled')) return send(400, { error: '请提供是否启用的布尔值。' });
        if (path === prefix + '/enabled') return send(200, await runtime.setMemoryEnabled(input.enabled));
        return send(200, path.endsWith('/capture') ? await runtime.memoryCapture(project, input.enabled) : await runtime.memoryReview(project, input.enabled));
      }
      if (path === prefix + '/preview' && req.method === 'GET') {
        return send(200, await runtime.memoryPreview(project, url.searchParams.get('id') ?? ''));
      }
      if (path === prefix + '/create' && req.method === 'POST') {
        const input = await readBody(req).catch(() => undefined);
        if (!input || !isMemoryCreate(input)) return send(400, { error: '请填写记忆内容、范围和类型。' });
        return send(200, await runtime.createMemory(input, project));
      }
      if (path === prefix + '/change' && req.method === 'POST') {
        const input = await readBody(req);
        if (Object.keys(input).some(key => !['id', 'action', 'text', 'expectedRevision', 'requestId'].includes(key)) ||
          typeof input.id !== 'string' || !input.id || (input.action !== 'correct' && input.action !== 'forget') ||
          typeof input.expectedRevision !== 'string' || typeof input.requestId !== 'string' ||
          input.text !== undefined && typeof input.text !== 'string') return send(400, { error: '请提供原始记忆、操作、版本和请求编号。' });
        return send(200, await runtime.changeMemory(input.id, { action: input.action, text: input.text as string | undefined,
          expectedRevision: input.expectedRevision, requestId: input.requestId }, project, undefined, true));
      }
      if (path === prefix + '/candidates' && req.method === 'POST') {
        const input = await readBody(req);
        if (Object.keys(input).some(key => key !== 'id' && key !== 'decision') || typeof input.id !== 'string' || !input.id ||
          input.decision !== 'accept' && input.decision !== 'reject') return send(400, { error: '请选择候选记忆并决定采纳或忽略。' });
        return send(200, await runtime.memoryCandidates(project, input.id, input.decision));
      }
      return send(404, { error: '未找到记忆管理操作。' });
    } catch (error) {
      if (error instanceof MemoryMutationError) return send(error.status, { error: !runtime.isMemoryEnabled() ? '长期记忆已暂停，请先开启长期记忆。'
        : error.status === 409 ? '记忆、来源或审核状态已发生变化，请重新进入此页后重试。'
        : error.status === 404 ? '当前项目中未找到这条记忆或候选。' : '无法保存记忆，请使用 1–640 个字符且不含凭据的文字，并保留原始版本。' });
      return send(500, { error: '记忆管理请求失败，请稍后重试。' });
    }
  }
  return { link, handle };
}
