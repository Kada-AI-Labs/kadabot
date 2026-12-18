// SPDX-License-Identifier: MIT
import { createHash, randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { z } from 'zod';
import type { Config } from './config.js';
import { CredentialProtection, type ProtectedCredentialFile } from './credential-protection.js';
import type { LocalRoutines } from './routines.js';
import { atomicJson, readJson, SerialQueue } from './util.js';
import { kadaWebTheme } from './web-theme.js';

const scopes = 'openid email https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar.readonly';
const gmailBase = 'https://gmail.googleapis.com/gmail/v1/users/me/';
const calendarBase = 'https://www.googleapis.com/calendar/v3/';
const secret = z.string().regex(/^[\x21-\x7e]{1,8192}$/);
const clientSchema = z.strictObject({ clientId: secret, clientSecret: secret });
const id = z.string().min(1).max(1024);
const calendarInfo = z.object({ id, summary: z.string(), primary: z.boolean().optional(), timeZone: z.string().optional() });
const change = z.object({
  id, summary: z.string().optional(), status: z.string().optional(), updated: z.string().optional(),
  etag: z.string().optional(), start: z.object({ dateTime: z.string().optional(), date: z.string().optional() }).optional(),
});
const progress = {
  enabled: z.boolean(), syncedCount: z.number().int().nonnegative(),
  lastSyncAt: z.number().optional(), lastError: z.string().optional(),
};
const recent = { id, at: z.number() };
const stateSchema = z.strictObject({
  version: z.literal(1),
  oauthClient: clientSchema.optional(),
  account: z.object({
    email: id, accessToken: secret, refreshToken: secret, expiresAt: z.number(), scopes: z.array(z.string()),
  }).optional(),
  gmail: z.object({
    ...progress, historyId: id.optional(),
    recent: z.array(z.object({ ...recent, from: z.string().optional(), subject: z.string().optional() })).max(10),
    // A page can contain more changes than we admit in a single tick.
    pageToken: z.string().optional(),
    pending: z.object({ ids: z.array(id), historyId: id, nextPageToken: z.string().optional() }).optional(),
  }),
  calendar: z.object({
    ...progress, calendarId: id, calendarSummary: z.string().optional(), syncToken: z.string().optional(),
    recent: z.array(z.object({ ...recent, summary: z.string().optional(), start: z.string().optional() })).max(10),
    timeMin: z.string().optional(), pageToken: z.string().optional(),
    pending: z.object({ items: z.array(change), nextPageToken: z.string().optional(), nextSyncToken: z.string().optional() }).optional(),
  }),
  calendars: z.array(calendarInfo),
});
const tokenSchema = z.object({
  access_token: secret, refresh_token: secret.optional(), expires_in: z.number().positive().default(3600), scope: z.string().optional(),
});
const gmailPage = z.object({
  historyId: id, nextPageToken: z.string().optional(),
  history: z.array(z.object({
    messagesAdded: z.array(z.object({ message: z.object({ id }) })).default([]),
  })).default([]),
});
const metadata = z.object({
  payload: z.object({ headers: z.array(z.object({ name: z.string(), value: z.string() })).optional() }).optional(),
});
const calendarPage = z.object({
  items: z.array(change).default([]), nextPageToken: z.string().optional(), nextSyncToken: z.string().optional(),
});
type State = z.output<typeof stateSchema>;
type Kind = 'gmail' | 'calendar';
type Login = { verifier: string; expiresAt: number; origin: string; clientId: string; exchanging?: boolean };
const empty = (): State => ({
  version: 1, calendars: [],
  gmail: { enabled: false, syncedCount: 0, recent: [] },
  calendar: { enabled: false, calendarId: 'primary', syncedCount: 0, recent: [] },
});

export class GoogleSyncError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function page(status: number, message: string) {
  const text = message.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
    + '<title>Kada · Google 登录</title><style>' + kadaWebTheme
    + 'body{font:var(--font-body)/var(--line-body) var(--ui-font);margin:15vh auto;max-width:480px;padding:24px;color:var(--ink);background:var(--canvas)}'
    + 'main{border:1px solid var(--line);border-radius:16px;padding:28px;background:var(--surface)}h1{font-size:var(--font-section);line-height:var(--line-section);margin:0}p{margin:12px 0 0;color:var(--muted)}</style></head>'
    + '<body><main><h1>Kada</h1><p>' + text + '</p></main></body></html>';
  return { ok: status === 200, status, html };
}

export class GoogleSync {
  private readonly file: string;
  private readonly protection: CredentialProtection;
  private readonly queue = new SerialQueue();
  private readonly pending = new Map<string, Login>();
  private readonly syncing = new Set<Kind>();
  private current?: State;
  private loading?: Promise<State>;
  private timer?: NodeJS.Timeout;
  private controller = new AbortController();
  private closed = false;

  constructor(config: Pick<Config, 'dataDir'>, private readonly routines: Pick<LocalRoutines, 'list' | 'receiveEvent'>) {
    this.file = join(config.dataDir, 'google-sync.json');
    this.protection = new CredentialProtection(config.dataDir, 'kada/google-sync/v1');
  }

  private async load(): Promise<State> {
    if (this.current) return this.current;
    return this.loading ??= this.restore().finally(() => { this.loading = undefined; });
  }

  private async restore() {
    try {
      const file = await readJson<ProtectedCredentialFile>(this.file).catch(error => {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      });
      this.current = file === undefined ? empty() : stateSchema.parse(JSON.parse(await this.protection.open(file)));
      return this.current;
    } catch {
      throw new GoogleSyncError(409, '无法读取本机 Google 凭据，请使用原系统账户恢复凭据。');
    }
  }

  // Publish only committed snapshots. The settings page can read one during slow network requests.
  private async save(next: State) {
    try {
      const value = stateSchema.parse(next);
      await atomicJson(this.file, await this.protection.seal(JSON.stringify(value)));
      this.current = value;
    } catch {
      throw new GoogleSyncError(500, '无法加密保存 Google 同步设置，请检查本机凭据和存储权限。');
    }
  }

  private client(state: State) {
    return state.oauthClient ?? clientSchema.safeParse({
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID, clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    }).data;
  }

  redirectUri(origin: string) { return origin + '/google-auth/callback'; }

  async beginLogin(origin: string, input?: { clientId?: string; clientSecret?: string }) {
    return this.queue.run(async () => {
      const current = await this.load();
      if (this.closed) throw new GoogleSyncError(503, 'Kada 正在关闭。');
      if (input?.clientId !== undefined || input?.clientSecret !== undefined) {
        const parsed = clientSchema.safeParse(input);
        if (!parsed.success || parsed.data.clientId === parsed.data.clientSecret || (parsed.data.clientSecret.length >= 8 && parsed.data.clientId.includes(parsed.data.clientSecret))) throw new GoogleSyncError(400, '请分别填写 Client ID 和 Client Secret，只能使用无空格的 ASCII 字符。');
        if (current.account) throw new GoogleSyncError(409, '更换登录凭据前，请先断开 Google 账号。');
        await this.save({ ...current, oauthClient: parsed.data });
        this.pending.clear();
      }
      const client = this.client(await this.load());
      const redirectUri = this.redirectUri(origin);
      if (!client) return { needsClientConfig: true as const, redirectUri, hasClientId: !!process.env.GOOGLE_OAUTH_CLIENT_ID };
      for (const [key, login] of this.pending) if (login.expiresAt <= Date.now()) this.pending.delete(key);
      const state = randomBytes(32).toString('base64url');
      const verifier = randomBytes(32).toString('base64url');
      this.pending.set(state, { origin, verifier, clientId: client.clientId, expiresAt: Date.now() + 600_000 });
      const params = new URLSearchParams({
        client_id: client.clientId, redirect_uri: redirectUri, response_type: 'code', scope: scopes,
        access_type: 'offline', prompt: 'consent', state, code_challenge_method: 'S256',
        code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      });
      return { needsClientConfig: false as const, authUrl: 'https://accounts.google.com/o/oauth2/v2/auth?' + params, state, redirectUri };
    });
  }

  cancelLogin(state: string) { this.pending.delete(state); }

  private async request<T>(url: string, schema: z.ZodType<T>, init: RequestInit) {
    const response = await fetch(url, {
      ...init, redirect: 'error', signal: AbortSignal.any([this.controller.signal, AbortSignal.timeout(15_000)]),
    });
    // Provider errors may echo a request parameter. Never persist or render their response bodies.
    if (!response.ok) {
      const message = response.status === 401 || (response.status === 400 && init.method === 'POST')
        ? 'Google 授权无效，请检查登录凭据并重新登录。'
        : response.status === 403 ? 'Google 拒绝访问，请确认已启用对应 API 并授予读取权限。'
        : 'Google 请求失败（' + response.status + '），请稍后重试。';
      throw new GoogleSyncError(response.status, message);
    }
    const result = schema.safeParse(await response.json());
    if (!result.success) throw new GoogleSyncError(502, 'Google 返回的数据不完整，请稍后重试。');
    return result.data;
  }

  private exchange(client: z.output<typeof clientSchema>, fields: Record<string, string>) {
    return this.request('https://oauth2.googleapis.com/token', tokenSchema, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: client.clientId, client_secret: client.clientSecret, ...fields }),
    });
  }

  private get<T>(accessToken: string, url: string, schema: z.ZodType<T>) {
    return this.request(url, schema, { headers: { Authorization: 'Bearer ' + accessToken } });
  }

  async handleCallback(url: URL, origin: string) {
    return this.queue.run(async () => {
      const key = url.searchParams.get('state') ?? '';
      const login = this.pending.get(key);
      if (this.closed || !login || login.origin !== origin || login.expiresAt <= Date.now()) {
        this.pending.delete(key);
        return page(400, 'Google 登录链接已失效，请返回 Kada 重试。');
      }
      if (login.exchanging) return page(400, '此登录链接已使用。');
      login.exchanging = true;
      const code = url.searchParams.get('code');
      try {
        if (url.searchParams.has('error')) return page(400, 'Google 登录已取消或未授权，请返回 Kada 重试。');
        const previous = await this.load();
        const client = this.client(previous);
        if (!code || !client || client.clientId !== login.clientId) return page(400, '登录参数已失效，请返回 Kada 重试。');
        const token = await this.exchange(client, {
          code, redirect_uri: this.redirectUri(origin), grant_type: 'authorization_code', code_verifier: login.verifier,
        });
        const info = await this.get(token.access_token, 'https://www.googleapis.com/oauth2/v2/userinfo',
          z.object({ email: id })).catch(() => undefined);
        const email = info?.email ?? (await this.get(token.access_token, gmailBase + 'profile', z.object({ emailAddress: id }))).emailAddress;
        const sameAccount = previous.account?.email.toLowerCase() === email.toLowerCase();
        const refreshToken = token.refresh_token ?? (sameAccount ? previous.account?.refreshToken : undefined);
        if (!refreshToken) return page(400, 'Google 未授予离线访问权限，请返回 Kada 重新授权。');
        const next = sameAccount ? structuredClone(previous) : { ...empty(), oauthClient: previous.oauthClient };
        next.account = {
          email, refreshToken, accessToken: token.access_token, expiresAt: Date.now() + token.expires_in * 1000,
          scopes: (token.scope || scopes).split(' '),
        };
        next.gmail.enabled = next.calendar.enabled = true;
        delete next.gmail.lastError;
        delete next.calendar.lastError;
        this.controller.signal.throwIfAborted();
        if (!this.pending.has(key)) return page(400, '此登录请求已取消。');
        await this.save(next);
        this.pending.clear();
        this.activate();
        return page(200, 'Google 登录成功，已自动开启 Gmail 与日历同步，现在可以关闭此页面返回 Kada。');
      } catch (error) {
        return error instanceof GoogleSyncError ? page(error.status, error.message) : page(502, 'Google 登录失败，请返回 Kada 重试。');
      } finally {
        this.pending.delete(key);
      }
    });
  }

  async start() {
    if ((await this.load()).account) this.activate();
  }

  private activate() {
    if (this.closed || this.controller.signal.aborted) return;
    if (!this.timer) {
      this.timer = setInterval(() => {
        if (!this.syncing.size) this.background('all');
      }, 60_000);
      this.timer.unref();
    }
    this.background('all');
  }

  private background(target: Kind | 'all') {
    void this.syncNow(target, true).catch(() => {
      if (!this.closed && !this.controller.signal.aborted) console.error('无法保存 Google 同步进度。');
    });
  }

  private stop() {
    clearInterval(this.timer);
    this.timer = undefined;
    this.pending.clear();
    this.controller.abort();
  }

  async close() {
    this.closed = true;
    this.stop();
    await this.queue.run(async () => {});
  }

  async disconnect(clearClient = false) {
    if (this.closed) throw new GoogleSyncError(503, 'Kada 正在关闭。');
    this.stop();
    await this.queue.run(async () => {
      if (this.closed) throw new GoogleSyncError(503, 'Kada 正在关闭。');
      this.stop();
      try {
        const current = await this.load();
        this.pending.clear();
        await this.save({ ...empty(), oauthClient: clearClient ? undefined : current.oauthClient });
      } finally {
        if (!this.closed) {
          this.controller = new AbortController();
          if (this.current?.account) this.activate();
        }
      }
    });
  }

  async updateSettings(kind: Kind, patch: { enabled?: boolean; calendarId?: string }) {
    const parsed = z.strictObject({ enabled: z.boolean().optional(), calendarId: id.optional() }).safeParse(patch);
    if (!parsed.success || (kind === 'gmail' && patch.calendarId !== undefined)
      || (patch.enabled === undefined && patch.calendarId === undefined)) throw new GoogleSyncError(400, '同步设置无效。');
    await this.queue.run(async () => {
      if (this.closed) throw new GoogleSyncError(503, 'Kada 正在关闭。');
      const next = structuredClone(await this.load());
      if (!next.account) throw new GoogleSyncError(409, '请先连接 Google 账号。');
      if (kind === 'calendar' && patch.calendarId && patch.calendarId !== next.calendar.calendarId) {
        const selected = next.calendars.find(row => patch.calendarId === 'primary' ? row.primary : row.id === patch.calendarId);
        if (!selected && patch.calendarId !== 'primary') throw new GoogleSyncError(400, '请选择账号中的日历。');
        next.calendar = {
          ...empty().calendar, enabled: next.calendar.enabled, calendarId: patch.calendarId, calendarSummary: selected?.summary,
        };
      }
      if (patch.enabled !== undefined) next[kind].enabled = patch.enabled;
      await this.save(next);
      if (next[kind].enabled) this.background(kind);
    });
  }

  async publicState(origin: string) {
    const state = await this.load();
    const client = this.client(state);
    const status = (kind: Kind) => {
      const { enabled, lastSyncAt, lastError, syncedCount } = state[kind];
      return { enabled, syncing: this.syncing.has(kind), lastSyncAt, lastError, syncedCount };
    };
    const { calendarId, calendarSummary } = state.calendar;
    return {
      connected: !!state.account, email: state.account?.email ?? null,
      hasClientConfig: !!client, clientSource: state.oauthClient ? 'local' as const : client ? 'env' as const : null,
      redirectUri: this.redirectUri(origin),
      gmail: { ...status('gmail'), recent: state.gmail.recent },
      calendar: { ...status('calendar'), calendarId, calendarSummary, recent: state.calendar.recent },
      calendars: state.calendars,
    };
  }

  private async refresh(state: State, account: NonNullable<State['account']>) {
    if (Date.now() < account.expiresAt - 60_000) return;
    const client = this.client(state);
    if (!client) throw new GoogleSyncError(401, '请重新配置 Google 登录凭据。');
    const token = await this.exchange(client, { grant_type: 'refresh_token', refresh_token: account.refreshToken });
    account.accessToken = token.access_token;
    account.expiresAt = Date.now() + token.expires_in * 1000;
    if (token.refresh_token) account.refreshToken = token.refresh_token;
    await this.save(state);
  }

  async syncNow(target: Kind | 'all', automatic = false) {
    const signal = this.controller.signal;
    return this.queue.run(async () => {
      if (this.closed || signal.aborted) return;
      const state = structuredClone(await this.load());
      const account = state.account;
      if (!account) throw new GoogleSyncError(409, '请先连接 Google 账号。');
      for (const kind of ['gmail', 'calendar'] as const) {
        // A manual sync is one-shot and does not change the automatic sync switch.
        if (signal.aborted || (target !== 'all' && target !== kind) || ((automatic || target === 'all') && !state[kind].enabled)) continue;
        const progress = state[kind];
        this.syncing.add(kind);
        try {
          await this.refresh(state, account);
          if (kind === 'gmail') await this.syncGmail(state.gmail, account);
          else await this.syncCalendar(state, account);
          progress.lastSyncAt = Date.now();
          delete progress.lastError;
        } catch (error) {
          if (signal.aborted) return;
          progress.lastError = error instanceof GoogleSyncError ? error.message : '同步暂未完成，将自动重试。';
        } finally {
          this.syncing.delete(kind);
        }
        if (!signal.aborted) await this.save(state);
      }
    });
  }

  private async dispatch(kind: Kind, eventId: string, data: Record<string, string>) {
    const type = kind + '-watch';
    let failed = false;
    for (const rule of await this.routines.list()) {
      if (rule.status !== 'scheduled' || rule.event?.source !== 'webhook' || rule.event.type !== type
        || rule.event.equals?.profileId !== 'google-oauth') continue;
      this.controller.signal.throwIfAborted();
      try {
        await this.routines.receiveEvent(rule.id, { source: 'webhook', type, eventId, data }, rule.revision);
      } catch (error) {
        if (this.controller.signal.aborted) throw error;
        failed = true;
        console.error('Google sync rule dispatch failed.', rule.id);
      }
    }
    // Keep the pending item until every rule has admitted it. Pi receipts deduplicate retries.
    if (failed) throw new GoogleSyncError(503, '部分规则暂未接收此事件，已保留同步进度，稍后重试。');
  }

  private async syncGmail(mail: State['gmail'], account: NonNullable<State['account']>) {
    const baseline = async () => {
      const profile = await this.get(account.accessToken, gmailBase + 'profile', z.object({ historyId: id }));
      mail.historyId = profile.historyId;
      delete mail.pending;
      delete mail.pageToken;
    };
    if (!mail.historyId) return baseline();
    if (!mail.pending) {
      const params = new URLSearchParams({ startHistoryId: mail.historyId, historyTypes: 'messageAdded', maxResults: '50' });
      if (mail.pageToken) params.set('pageToken', mail.pageToken);
      try {
        const result = await this.get(account.accessToken, gmailBase + 'history?' + params, gmailPage);
        const ids = new Set(result.history.flatMap(row => row.messagesAdded.map(item => item.message.id)));
        mail.pending = { ids: [...ids], historyId: result.historyId, nextPageToken: result.nextPageToken };
      } catch (error) {
        if (error instanceof GoogleSyncError && error.status === 404) return baseline();
        throw error;
      }
    }
    const batch = mail.pending;
    for (const messageId of batch.ids.slice(0, 10)) {
      const url = gmailBase + 'messages/' + encodeURIComponent(messageId) + '?format=metadata&metadataHeaders=From&metadataHeaders=Subject';
      const message = await this.get(account.accessToken, url, metadata).catch(error => {
        if (!(error instanceof GoogleSyncError && error.status === 404)) throw error;
        // A message can be deleted between the history and metadata requests.
        return undefined;
      });
      const header = (name: string) => message?.payload?.headers?.find(row => row.name.toLowerCase() === name)?.value;
      const eventId = createHash('sha256').update(JSON.stringify([account.email, messageId])).digest('hex');
      await this.dispatch('gmail', 'google-gmail-' + eventId, {
        profileId: 'google-oauth', account: account.email, messageId, historyId: batch.historyId, kind: 'message-added',
      });
      mail.recent.unshift({ id: messageId, at: Date.now(), from: header('from'), subject: header('subject') });
      mail.recent.splice(10);
      mail.syncedCount++;
      batch.ids.shift();
    }
    if (!batch.ids.length) {
      mail.pageToken = batch.nextPageToken;
      if (!mail.pageToken) mail.historyId = batch.historyId;
      delete mail.pending;
    }
  }

  private async syncCalendar(state: State, account: NonNullable<State['account']>) {
    const calendar = state.calendar;
    const listSchema = z.object({
      items: z.array(calendarInfo.extend({ summary: z.string().optional() })).default([]),
      nextPageToken: z.string().optional(),
    });
    const calendars: State['calendars'] = [];
    let token: string | undefined;
    do {
      const list = await this.get(account.accessToken, calendarBase + 'users/me/calendarList'
        + (token ? '?pageToken=' + encodeURIComponent(token) : ''), listSchema);
      calendars.push(...list.items.map(row => ({ ...row, summary: row.summary || row.id })));
      token = list.nextPageToken;
    } while (token);
    state.calendars = calendars;
    calendar.calendarSummary = calendars.find(row => calendar.calendarId === 'primary' ? row.primary : row.id === calendar.calendarId)?.summary;
    const base = calendarBase + 'calendars/' + encodeURIComponent(calendar.calendarId) + '/events?';
    let remaining = 10;
    for (let page = 0; page < 5 && remaining > 0; page++) {
      if (!calendar.pending) {
        const params = new URLSearchParams({ maxResults: '50', singleEvents: 'false', showDeleted: 'true' });
        if (calendar.syncToken) params.set('syncToken', calendar.syncToken);
        else params.set('timeMin', calendar.timeMin ??= new Date().toISOString());
        if (calendar.pageToken) params.set('pageToken', calendar.pageToken);
        try {
          const result = await this.get(account.accessToken, base + params, calendarPage);
          if (!result.nextPageToken && !result.nextSyncToken) throw new GoogleSyncError(502, '日历未返回同步位置，将自动重试。');
          calendar.pending = { ...result, items: calendar.syncToken ? result.items : [] };
        } catch (error) {
          if (!(error instanceof GoogleSyncError && error.status === 410 && calendar.syncToken)) throw error;
          delete calendar.syncToken;
          delete calendar.pageToken;
          delete calendar.timeMin;
          continue;
        }
      }
      const batch = calendar.pending;
      while (batch.items.length && remaining > 0) {
        const item = batch.items[0]!;
        const start = item.start?.dateTime ?? item.start?.date;
        const version = createHash('sha256').update(JSON.stringify([
          account.email, calendar.calendarId, item.id, item.etag, item.updated, item.status, start, item.summary,
        ])).digest('hex');
        await this.dispatch('calendar', 'google-calendar-' + version, {
          profileId: 'google-oauth', account: account.email, calendarId: calendar.calendarId,
          eventId: item.id, version, change: item.status === 'cancelled' ? 'deleted' : 'changed',
          ...(item.updated ? { updatedAt: item.updated } : {}),
        });
        calendar.recent.unshift({ id: item.id, at: Date.now(), summary: item.summary, start });
        calendar.recent.splice(10);
        calendar.syncedCount++;
        batch.items.shift();
        remaining--;
      }
      if (batch.items.length) break;
      calendar.pageToken = batch.nextPageToken;
      delete calendar.pending;
      if (!calendar.pageToken) {
        calendar.syncToken = batch.nextSyncToken;
        delete calendar.timeMin;
        break;
      }
    }
  }
}
