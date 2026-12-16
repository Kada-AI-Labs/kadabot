import { hash } from 'node:crypto';
import type { BigIntStats } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';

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

type Encoding = 'br' | 'gzip';
interface CachedFile {
  version: string;
  raw: Buffer;
  etag: string;
  bytes: number;
  br?: Promise<Buffer>;
  gzip?: Promise<Buffer>;
}

const hashedAsset = /-[A-Za-z0-9_-]{8}\.(?:js|css|svg|png|webp|jpg|jpeg|ico|woff2)$/;
const maxBytes = 24 * 1024 * 1024;
const maxEntries = 256;
const cache = new Map<string, CachedFile>();
let cachedBytes = 0;

function touch(key: string, entry: CachedFile) {
  cache.delete(key);
  cache.set(key, entry);
  return entry;
}

function trimCache() {
  while (cachedBytes > maxBytes || cache.size > maxEntries) {
    const [key, entry] = cache.entries().next().value!;
    cachedBytes -= entry.bytes;
    cache.delete(key);
  }
}

async function readCached(key: string, file: string, info: BigIntStats) {
  const version = [info.dev, info.ino, info.size, info.mtimeNs, info.ctimeNs].join(':');
  const hit = cache.get(key);
  if (hit?.version === version) return touch(key, hit);
  const raw = await readFile(file);
  // A weak validator identifies the same content across wire encodings.
  const entry: CachedFile = { version, raw, etag: `W/"${hash('sha256', raw, 'base64url')}"`, bytes: raw.length };
  const current = cache.get(key);
  if (current?.version === version) return touch(key, current);
  if (current) {
    cache.delete(key);
    cachedBytes -= current.bytes;
  }
  if (entry.bytes <= maxBytes) {
    cache.set(key, entry);
    cachedBytes += entry.bytes;
    trimCache();
  }
  return entry;
}

function preferredEncoding(header: string | undefined): Encoding | undefined {
  if (!header) return;
  const weights = new Map<string, number>();
  for (const token of header.split(',')) {
    const match = /^\s*(br|gzip|\*)\s*(?:;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/i.exec(token);
    if (match) weights.set(match[1]!.toLowerCase(), Number(match[2] ?? 1));
  }
  const fallback = weights.get('*') ?? 0;
  const br = weights.get('br') ?? fallback;
  const gzip = weights.get('gzip') ?? fallback;
  if (br > 0 && br >= gzip) return 'br';
  if (gzip > 0) return 'gzip';
}

const compressBr = promisify(brotliCompress);
const compressGzip = promisify(gzip);

function compressed(key: string, entry: CachedFile, encoding: Encoding) {
  const pending = entry[encoding];
  if (pending) return pending;
  const result = encoding === 'br'
    ? compressBr(entry.raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } })
    : compressGzip(entry.raw, { level: 6 });
  return entry[encoding] = result.then(bytes => {
    // An in-flight compression may outlive the cached file.
    if (cache.get(key) === entry) {
      entry.bytes += bytes.length;
      cachedBytes += bytes.length;
      trimCache();
    }
    return bytes;
  }, error => {
    delete entry[encoding];
    throw error;
  });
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
  const extension = path.split('.').at(-1) ?? '';
  const type = mime[extension];
  if (!type) return reject(res, 404);
  try {
    const key = directory + '\0' + path;
    let entry = cache.get(key);
    if (entry && hashedAsset.test(path)) {
      touch(key, entry);
    } else {
      const root = await realpath(join(directory, 'assets'));
      const file = await realpath(join(directory, path.slice(1)));
      const within = relative(root, file);
      if (isAbsolute(within) || within === '..' || within.startsWith('..' + sep)) return reject(res, 403);
      const info = await stat(file, { bigint: true });
      if (!info.isFile()) return reject(res, 404);
      entry = await readCached(key, file, info);
    }
    const encoding = entry.raw.length >= 1024 && ['js', 'css', 'svg'].includes(extension)
      ? preferredEncoding(req.headers['accept-encoding']) : undefined;
    const bytes = encoding ? await compressed(key, entry, encoding) : entry.raw;
    const etag = entry.etag;
    const unchanged = req.headers['if-none-match']?.split(',').some(value => {
      const tag = value.trim();
      return tag === '*' || tag === etag || tag === etag.slice(2);
    });
    res.writeHead(unchanged ? 304 : 200, { ...securityHeaders, 'Content-Type': type, 'Content-Length': bytes.length,
      'Cache-Control': 'public, max-age=31536000, immutable', Vary: 'Accept-Encoding', ETag: etag,
      ...(encoding && { 'Content-Encoding': encoding }) });
    res.end(unchanged || req.method === 'HEAD' ? undefined : bytes);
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
  try {
    const file = join(directory, 'index.html');
    const info = await stat(file, { bigint: true });
    if (!info.isFile()) return false;
    html = (await readCached(directory + '\0/index.html', file, info)).raw;
  }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
  // Every entry can reach workbench recording and isolated previews in this same document.
  res.writeHead(200, { ...securityHeaders, 'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()', 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
  return true;
}
