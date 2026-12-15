import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename } from 'node:path';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import type { LocalRuntime } from './runtime.js';
import { skillsCatalogPage } from './skills-catalog-page.js';
import { Workspace } from './workspace.js';
import { tryServeSpaShell } from './web-spa.js';

const prefix = '/skills-catalog';

export function createSkillsCatalogAccess(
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
    if (req.headers.host !== host || req.headers.origin && req.headers.origin !== origin) return send(403, { error: '请使用 Kada 的本地技能目录地址。' });
    if (await tryServeSpaShell(req, res, url)) return true;
    if (path === prefix && req.method === 'GET') {
      const nonce = randomBytes(18).toString('base64url');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` });
      res.end(skillsCatalogPage.replace('__SKILLS_NONCE__', nonce));
      return true;
    }
    try {
      if (path === prefix + '/session' && req.method === 'POST') {
        const token = sessions.exchange((await readBody(req)).ticket);
        return token ? send(200, { token }) : send(401, { error: '请从 Kada 设置重新打开技能目录。' });
      }
      const project = sessions.scope(req.headers.authorization);
      if (!project) return send(401, { error: '请从 Kada 设置重新打开技能目录。' });
      if (path === prefix + '/state' && req.method === 'GET') return send(200, { workspace: project, workspaceName: basename(project), catalog: await runtime.skillCatalog(project) });
      if (path === prefix + '/toggle' && req.method === 'POST') {
        const input = await readBody(req);
        if (Object.keys(input).some(key => key !== 'name' && key !== 'enabled') || typeof input.name !== 'string' ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.name) || input.name.length > 64 || typeof input.enabled !== 'boolean') return send(400, { error: '请选择有效的技能名称和启用状态。' });
        return send(200, { catalog: await runtime.setSkillEnabled(project, input.name, input.enabled) });
      }
      return send(404, { error: '未找到技能目录操作。' });
    } catch {
      return send(500, { error: '技能目录请求失败，请重新进入技能目录后重试。' });
    }
  }
  return { link, handle };
}
