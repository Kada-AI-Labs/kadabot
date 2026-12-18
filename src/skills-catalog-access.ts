import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename, isAbsolute } from 'node:path';
import { z } from 'zod';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import type { LocalRuntime } from './runtime.js';
import { skillsCatalogPage } from './legacy-pages/skills-catalog-page.js';
import { Workspace } from './workspace.js';
import { tryServeSpaShell } from './web-spa.js';

const prefix = '/skills-catalog';
const source = z.object({
  path: z.string().trim().min(1).max(1024).refine(path =>
    !isAbsolute(path) && !path.includes('\0') && !path.split(/[/\\]/).includes('..') && !path.includes(':')),
}).strict();
const reviewed = source.extend({ version: z.string().regex(/^[a-f0-9]{64}$/) });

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
      const workspace = await Workspace.open(project, { create: false });
      if (workspace.root !== project) return send(409, { error: '工作区已更改，请重新打开设置。' });
      if (path === prefix + '/state' && req.method === 'GET') return send(200, { workspace: project, workspaceName: basename(project), catalog: await runtime.skillCatalog(project) });
      if (req.method === 'POST' && (path === prefix + '/preview' || path === prefix + '/import')) {
        const preview = path === prefix + '/preview';
        const input = (preview ? source : reviewed).safeParse(await readBody(req));
        if (!input.success) return send(400, { error: '请选择工作区内的技能文件夹。' });
        const folder = input.data.path;
        try {
          const tree = await workspace.inspectTree(folder, undefined, { maxBytes: 131072, maxEntries: 64 });
          if (!('kind' in tree.root) || tree.files.length > 16) return send(400, { error: '请选择包含 SKILL.md 的文件夹，最多 16 个文件。' });
          if ('version' in input.data && typeof input.data.version === 'string') {
            const ref = await runtime.importSkill(project, folder, undefined, input.data.version);
            return send(200, { ...ref, catalog: await runtime.skillCatalog(project) });
          }
          const ref = await runtime.previewSkillImport(project, folder);
          return send(200, { ...ref, files: tree.files.length, bytes: tree.root.bytes });
        } catch (error) {
          const reason = error instanceof Error ? error.message : '';
          if (/source changed|version changed|changed while/i.test(reason)) return send(409, { error: '文件已变化，请重新检查后导入。' });
          if (/replace authored|current version|catalogue\/revision limit/i.test(reason)) {
            return send(409, { error: '有同名技能或已达版本上限，请先检查已有技能。' });
          }
          return send(400, { error: '无法读取技能。请检查工作区内的路径、SKILL.md 格式及文件大小。' });
        }
      }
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
