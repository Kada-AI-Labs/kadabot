import { randomUUID } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { isIP, type LookupFunction } from 'node:net';
import { join } from 'node:path';
import type { Models, MutableModels } from '@earendil-works/pi-ai';
import { ModelRuntime } from '@earendil-works/pi-coding-agent';
import { Agent, fetch as request, type RequestInit as ClientInit } from 'undici';
import { z } from 'zod';
import { publicCredentialAddress } from './application-credentials.js';
import { CredentialProtection, type ProtectedCredentialFile } from './credential-protection.js';
import { compatibleProvider } from './models.js';
import { atomicJson, readJson, SerialQueue } from './util.js';

export class CustomProviderError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);
function normalizeBase(raw: string) {
  const invalid = new CustomProviderError(400, '请填写公网 HTTPS 地址或本机回环地址，不要包含账号、参数或片段。');
  let url: URL;
  try { url = new URL(raw); } catch { throw invalid; }
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (url.username || url.password || /[?#\\\s]/.test(raw) || !/^https?:\/\//i.test(raw) ||
      (!loopback.has(url.hostname) && (url.protocol !== 'https:' ||
        (isIP(host) ? !publicCredentialAddress(host) : !host.includes('.') || /(?:^|\.)(localhost|local|internal)\.?$/i.test(host))))) throw invalid;
  return url.href.replace(/\/+$/, '');
}

// As in routine-http, validate every DNS answer and use those exact addresses for the socket.
async function addresses(host: string) {
  if (host === 'localhost') return [{ address: '127.0.0.1', family: 4 }];
  if (isIP(host)) return [{ address: host, family: isIP(host) }]; // checked by normalizeBase
  const rows = await lookup(host, { all: true, verbatim: true });
  if (!rows.length || rows.some(row => !publicCredentialAddress(row.address))) {
    throw new CustomProviderError(400, '接口域名必须仅解析到公网地址。');
  }
  return rows;
}
const safeLookup: LookupFunction = (host, options, callback) => {
  void addresses(host).then(rows => {
    if (options.all) callback(null, rows);
    else callback(null, rows[0]!.address, rows[0]!.family);
  }, error => callback(error, '', 0));
};
const dispatcher = new Agent({ connect: { lookup: safeLookup } });
function endpointFetch(base: string): typeof fetch {
  return async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.origin !== new URL(base).origin || !url.href.startsWith(base + '/')) throw new Error('接口地址不一致。');
    // Use fetch and dispatcher from the same Undici version (Node 24 embeds an older one).
    const response = await request(url, { ...init as ClientInit, redirect: 'error', dispatcher });
    return new Response(response.body as BodyInit | null, { status: response.status, statusText: response.statusText,
      headers: [...response.headers.entries()] });
  };
}

const modelId = z.string().trim().min(1).max(256).regex(/^[^\s,\x00-\x1f\x7f]+$/);
const name = z.string().trim().min(1).max(128).regex(/^[^\x00-\x1f\x7f]+$/);
const model = z.object({ id: modelId, name: name.optional() }).transform(m => ({ id: m.id, name: m.name || m.id }));
const connection = z.object({
  baseUrl: z.string().trim().min(1).max(2048).transform(normalizeBase),
  apiKey: z.string().trim().max(8192).regex(/^[!-~]*$/).optional(),
});
const draft = connection.extend({ name, models: z.array(model).min(1).max(512) });
const providerId = z.string().regex(/^kada-custom-[a-f0-9-]{36}$/);
const entry = draft.extend({ id: providerId, api: z.literal('openai-completions') });
const store = z.object({ version: z.literal(1), entries: z.array(entry).max(100) });
type Entry = z.infer<typeof entry>;

function checkPublic(fields: string[], keys: (string | undefined)[]) {
  if (keys.some(key => key && fields.some(field => field === key || key.length >= 6 && field.includes(key)))) {
    throw new CustomProviderError(400, '请只在密钥框中填写密钥。');
  }
}
function publicEntry({ apiKey, ...visible }: Entry) { return { ...visible, hasKey: !!apiKey }; }

export class CustomModelProviders {
  private readonly file: string;
  private readonly protection: CredentialProtection;
  private readonly changes = new SerialQueue();
  private entries: Entry[] = [];
  private unavailable = false;

  constructor(dataDir: string, private readonly models: Models,
    private readonly invalidate?: (id: string, remaining: string[]) => Promise<void>) {
    this.file = join(dataDir, 'custom-model-providers.json');
    this.protection = new CredentialProtection(dataDir, 'kada/custom-model-providers/v1');
  }

  async restore() {
    try {
      const file = await readJson<ProtectedCredentialFile>(this.file).catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
      if (!file) return;
      this.entries = store.parse(JSON.parse(await this.protection.open(file))).entries;
      for (const row of this.entries) this.register(row);
    } catch {
      // Never overwrite an unreadable vault, or prevent unrelated Pi logins.
      this.unavailable = true;
    }
  }

  private register(row: Entry) {
    const provider = compatibleProvider(row, endpointFetch(row.baseUrl));
    if (this.models instanceof ModelRuntime) this.models.registerNativeProvider(provider);
    else (this.models as MutableModels).setProvider(provider);
  }

  list() {
    if (this.unavailable) throw new CustomProviderError(409, '无法读取自定义接口，请使用原系统账号恢复凭据。');
    return this.entries.map(publicEntry);
  }

  private find(id: string) {
    const row = this.entries.find(item => item.id === id);
    if (!row) throw new CustomProviderError(404, '找不到自定义接口。');
    return row;
  }

  private key(input: z.infer<typeof connection>, previous?: Entry) {
    if (!input.apiKey && previous?.apiKey && previous.baseUrl !== input.baseUrl) {
      throw new CustomProviderError(400, '更改接口地址后请重新输入密钥。');
    }
    const key = input.apiKey || previous?.apiKey;
    checkPublic([input.baseUrl], [key, ...this.entries.map(e => e.apiKey)]);
    if (!key && !loopback.has(new URL(input.baseUrl).hostname)) throw new CustomProviderError(400, '请填写 API 密钥。');
    return key;
  }

  private async persist(entries: Entry[]) {
    const next = store.parse({ version: 1, entries });
    await atomicJson(this.file, await this.protection.seal(JSON.stringify(next)));
    this.entries = next.entries;
  }

  save(input: unknown, id?: string) {
    return this.changes.run(async () => {
      this.list();
      const previous = id ? this.find(id) : undefined;
      const parsed = draft.safeParse(input);
      if (!parsed.success) throw new CustomProviderError(400, '请检查名称、接口地址、密钥和模型 ID，至少添加一个模型。');
      const { name, baseUrl, models } = parsed.data;
      const apiKey = this.key(parsed.data, previous);
      checkPublic([name, ...models.flatMap(m => [m.id, m.name])], [apiKey, ...this.entries.map(e => e.apiKey)]);
      try { await addresses(new URL(baseUrl).hostname.replace(/^\[|\]$/g, '')); }
      catch { throw new CustomProviderError(400, '接口地址无法解析或指向非公网地址。'); }
      const row: Entry = { id: id ?? 'kada-custom-' + randomUUID(), name, baseUrl, apiKey,
        api: 'openai-completions', models: [...new Map(models.map(m => [m.id, m])).values()] };
      await this.persist([...this.entries.filter(item => item.id !== id), row]);
      this.register(row);
      if (previous) await this.invalidate?.(previous.id, previous.baseUrl === baseUrl && previous.apiKey === apiKey
        ? row.models.map(m => m.id) : []);
      return publicEntry(row);
    });
  }

  remove(id: string) {
    return this.changes.run(async () => {
      this.list();
      this.find(id);
      await this.persist(this.entries.filter(item => item.id !== id));
      if (this.models instanceof ModelRuntime) this.models.unregisterProvider(id);
      else (this.models as MutableModels).deleteProvider(id);
      await this.invalidate?.(id, []);
    });
  }

  async discover(input: unknown) {
    this.list();
    const parsed = connection.extend({ id: providerId.optional() }).safeParse(input);
    if (!parsed.success) throw new CustomProviderError(400, '请检查接口地址和密钥。');
    const { id, baseUrl } = parsed.data;
    const key = this.key(parsed.data, id ? this.find(id) : undefined);
    try {
      const response = await endpointFetch(baseUrl)(baseUrl + '/models', {
        headers: key ? { Authorization: 'Bearer ' + key } : {},
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok || !response.body) {
        await response.body?.cancel();
        throw new CustomProviderError(502, '获取模型列表失败（HTTP ' + response.status + '），请检查地址和密钥。');
      }
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.byteLength;
        if (size > 2_000_000) throw new Error();
        chunks.push(Buffer.from(chunk));
      }
      const data = z.array(z.object({ id: modelId })).max(5000).parse(JSON.parse(Buffer.concat(chunks).toString()).data);
      const ids = [...new Set(data.map(m => m.id))];
      checkPublic(ids, [key, ...this.entries.map(e => e.apiKey)]);
      return ids.map(id => ({ id, name: id }));
    } catch (error) {
      if (error instanceof CustomProviderError) throw error;
      throw new CustomProviderError(502, '无法获取模型列表，请检查接口地址或手动填写模型 ID。');
    }
  }
}
