import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const webDirectory = fileURLToPath(new URL('../dist/web/', import.meta.url));
const routes = new Set(['/project-mcp', '/project-assistants', '/daily-budget', '/project-model', '/memory-management', '/mcp-connections', '/remote/model-login', '/assistant-teams', '/browser-logins', '/skills-catalog', '/template-installs', '/saved-pages', '/channels', '/organization-manager', '/computer-work', '/cloud-computers', '/app-subscriptions', '/gmail-watches', '/calendar-watches', '/teaching', '/workbench', '/workboard']);
const mime: Record<string, string> = {
  js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp', ico: 'image/x-icon', woff2: 'font/woff2',
};
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'",
};

function local(req: IncomingMessage, url: URL) {
  return req.headers.host === url.host && (!req.headers.origin || req.headers.origin === url.origin);
}
function reject(res: ServerResponse, status: number) {
  res.writeHead(status, { ...securityHeaders, 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(status === 404 ? 'Web asset not found.' : 'Web asset request rejected.');
  return true;
}

/** Public compiled assets only. Authorization still belongs to each existing page API. */
export async function serveWebAsset(req: IncomingMessage, res: ServerResponse, url: URL, directory = webDirectory) {
  const rawPath = (req.url ?? '').split('?')[0] ?? '';
  if (!url.pathname.startsWith('/assets/') && !rawPath.startsWith('/assets/')) return false;
  if (!local(req, url)) return reject(res, 403);
  if (req.method !== 'GET' && req.method !== 'HEAD') return reject(res, 405);
  let path: string;
  try { path = decodeURIComponent(rawPath); } catch { return reject(res, 400); }
  if (!/^\/assets\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(path) || path.includes('..')) return reject(res, 400);
  const type = mime[path.split('.').at(-1) ?? ''];
  if (!type) return reject(res, 404);
  try {
    const root = await realpath(join(directory, 'assets'));
    const file = await realpath(join(directory, path.slice(1)));
    const within = relative(root, file);
    if (isAbsolute(within) || within === '..' || within.startsWith('..' + sep)) return reject(res, 403);
    if (!(await stat(file)).isFile()) return reject(res, 404);
    const bytes = await readFile(file);
    res.writeHead(200, { ...securityHeaders, 'Content-Type': type, 'Content-Length': bytes.length,
      'Cache-Control': 'public, max-age=31536000, immutable' });
    res.end(req.method === 'HEAD' ? undefined : bytes);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT' || (error as NodeJS.ErrnoException).code === 'ENOTDIR') return reject(res, 404);
    throw error;
  }
}

/** A missing frontend build deliberately leaves the existing nonce-protected HTML handler in charge. */
export async function tryServeSpaShell(req: IncomingMessage, res: ServerResponse, url: URL, directory = webDirectory) {
  if (req.method !== 'GET' || !routes.has(url.pathname) || url.searchParams.get('legacy') === '1') return false;
  if (!local(req, url)) return reject(res, 403);
  let html: Buffer;
  try { html = await readFile(join(directory, 'index.html')); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
  // Every entry can reach workbench recording and isolated previews in this same document.
  res.writeHead(200, { ...securityHeaders, 'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()', 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
  return true;
}
