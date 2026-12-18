import type { Config, DomesticChannelConfig, TelegramConfig, DiscordConfig, SlackConfig, TeamsConfig } from './config.js';
import type { RemoteDevices } from './remote-devices.js';
import { ImChannelSettings, ImChannelSettingsError, imChannelKeys, validTransport, type ImChannelKey, type ImChannelConfig } from './im-channel-settings.js';
import { runDomesticChannel } from './domestic-channels.js';
import { runTelegram } from './telegram.js';
import { runDiscord } from './discord.js';
import { runSlack } from './slack.js';
import { runTeams } from './teams.js';
import { SerialQueue } from './util.js';

type RuntimeState = { state: 'off' | 'connecting' | 'connected' | 'error'; detail?: string; updatedAt?: number };
const names: Record<ImChannelKey, string> = { feishu: '飞书', dingtalk: '钉钉', wecom: '企业微信', telegram: 'Telegram', discord: 'Discord', slack: 'Slack', teams: 'Microsoft Teams' };
const env = (kind: ImChannelKey, field: string) => `KADA_IM_${kind.toUpperCase()}_${field.toUpperCase()}`;
function redact(error: unknown, value: ImChannelConfig) {
  let text = error instanceof Error ? error.message : typeof error === 'string' ? error : '连接失败';
  for (const [key, secret] of Object.entries(value)) {
    if (['secret', 'botToken', 'appToken', 'clientSecret', 'pairingToken'].includes(key) && typeof secret === 'string') {
      text = text.replaceAll(secret, '[credential]');
    }
  }
  return text.replace(/[A-Za-z0-9_-]{20,}/g, '[credential]').slice(0, 300);
}

export class ImChannelManager {
  readonly settings: ImChannelSettings;
  private readonly runtime = new Map<ImChannelKey, RuntimeState>();
  private readonly aborts = new Map<ImChannelKey, AbortController>();
  private readonly runs = new Map<ImChannelKey, Promise<void>>();
  private readonly retryTimers = new Map<ImChannelKey, ReturnType<typeof setTimeout>>();
  private readonly changes = new SerialQueue();
  private readonly shutdown = new AbortController();
  private feishuRevision = 0;
  private feishuQr?: { deviceCode: string; domain: string; expiresAt: number; revision: number };
  private closed = false;
  constructor(private readonly config: Config, private readonly devices: RemoteDevices) { this.settings = new ImChannelSettings(config); }
  private legacy(kind: ImChannelKey) { return (this.config as unknown as Record<string, unknown>)[kind] as Record<string, unknown> | undefined; }
  private ready(value: ImChannelConfig) {
    if (!validTransport(value)) return false;
    if (value.type === 'feishu' || value.type === 'dingtalk' || value.type === 'wecom') return Boolean(value.appId && value.userId && value.secret);
    return Boolean(value.userId && (value.type === 'telegram' ? value.botToken : value.type === 'discord' ? value.botToken : value.type === 'slack' ? value.appToken && value.botToken : value.clientId && value.tenantId && value.clientSecret));
  }
  private synthetic(kind: ImChannelKey, value: ImChannelConfig) {
    const pairingTokenEnv = env(kind, 'PAIRING_TOKEN'), secretEnv = env(kind, 'SECRET');
    if (value.type === 'feishu' || value.type === 'dingtalk' || value.type === 'wecom') return { appId: value.appId, userId: value.userId!, secretEnv, pairingTokenEnv } as DomesticChannelConfig;
    if (value.type === 'telegram') return { userId: value.userId, botTokenEnv: env(kind, 'BOT_TOKEN'), pairingTokenEnv } as TelegramConfig;
    if (value.type === 'discord') return { userId: value.userId, botTokenEnv: env(kind, 'BOT_TOKEN'), pairingTokenEnv } as DiscordConfig;
    if (value.type === 'slack') return { userId: value.userId, appTokenEnv: env(kind, 'APP_TOKEN'), botTokenEnv: env(kind, 'BOT_TOKEN'), pairingTokenEnv } as SlackConfig;
    return { clientId: value.clientId, tenantId: value.tenantId, userId: value.userId, clientSecretEnv: secretEnv, pairingTokenEnv } as TeamsConfig;
  }
  private async start(kind: ImChannelKey, value: ImChannelConfig) {
    if (this.closed) return;
    await this.stop(kind);
    if (this.closed) return;
    if (!value.enabled || !this.ready(value)) { this.runtime.set(kind, { state: 'off', updatedAt: Date.now() }); return; }
    const controller = new AbortController(); this.aborts.set(kind, controller); this.runtime.set(kind, { state: 'connecting', updatedAt: Date.now() });
    const settings = this.synthetic(kind, value);
    const run = (async () => {
      try {
        const onConnected = () => { if (!controller.signal.aborted && !this.closed) this.runtime.set(kind, { state: 'connected', updatedAt: Date.now() }); };
        if (kind === 'feishu' || kind === 'dingtalk' || kind === 'wecom') await runDomesticChannel(this.config, kind, controller.signal, { settings: settings as DomesticChannelConfig, secret: (value as any).secret, pairingToken: value.pairingToken, domain: value.type === 'feishu' ? value.domain : undefined, onConnected });
        else if (kind === 'telegram') await runTelegram(this.config, controller.signal, { settings: settings as TelegramConfig, botToken: (value as any).botToken, pairingToken: value.pairingToken, onConnected });
        else if (kind === 'discord') await runDiscord(this.config, controller.signal, { settings: settings as DiscordConfig, botToken: (value as any).botToken, pairingToken: value.pairingToken, onConnected });
        else if (kind === 'slack') await runSlack(this.config, controller.signal, { settings: settings as SlackConfig, appToken: (value as any).appToken, botToken: (value as any).botToken, pairingToken: value.pairingToken, onConnected });
        else await runTeams(this.config, controller.signal, { settings: settings as TeamsConfig, clientSecret: (value as any).clientSecret, pairingToken: value.pairingToken, onConnected });
      } catch (error) {
        if (controller.signal.aborted || this.closed) return;
        this.runtime.set(kind, { state: 'error', detail: redact(error, value), updatedAt: Date.now() });
        const timer = setTimeout(async () => {
          this.retryTimers.delete(kind);
          if (this.closed) return;
          try {
            await this.changes.run(async () => {
              if (controller.signal.aborted || this.closed) return;
              const next = await this.settings.get(kind);
              if (next?.enabled) await this.start(kind, next);
            });
          } catch {
            if (!controller.signal.aborted && !this.closed) this.runtime.set(kind, { state: 'error', detail: '渠道重连失败。', updatedAt: Date.now() });
          }
        }, 5000);
        timer.unref();
        this.retryTimers.set(kind, timer);
      }
    })();
    this.runs.set(kind, run); void run.finally(() => { if (this.runs.get(kind) === run) this.runs.delete(kind); });
  }
  private async stop(kind: ImChannelKey) { const timer = this.retryTimers.get(kind); if (timer) { clearTimeout(timer); this.retryTimers.delete(kind); } const controller = this.aborts.get(kind); if (controller) { controller.abort(); this.aborts.delete(kind); } await this.runs.get(kind)?.catch(() => undefined); this.runs.delete(kind); this.runtime.set(kind, { state: 'off', updatedAt: Date.now() }); }
  async startConfigured() {
    await this.changes.run(async () => {
      if (this.closed) return;
      const values = await this.settings.all();
      for (const kind of imChannelKeys) {
        const value = values[kind];
        if (value?.enabled) await this.start(kind, value);
      }
    });
  }
  async close() {
    this.closed = true;
    this.shutdown.abort();
    for (const controller of this.aborts.values()) controller.abort();
    await this.changes.run(async () => { await Promise.all(imChannelKeys.map(kind => this.stop(kind))); });
  }
  async state() {
    const values = await this.settings.all();
    const result: Record<string, unknown> = {};
    for (const kind of imChannelKeys) {
      const legacy = this.legacy(kind), local = values[kind];
      const configFields = legacy ? Object.fromEntries(Object.entries(legacy).filter(([key]) => ['appId', 'userId', 'clientId', 'tenantId', 'domain'].includes(key))) : {};
      const configSecrets = legacy ? { secret: Boolean((legacy.secretEnv as string | undefined) && process.env[legacy.secretEnv as string]), botToken: Boolean((legacy.botTokenEnv as string | undefined) && process.env[legacy.botTokenEnv as string]), appToken: Boolean((legacy.appTokenEnv as string | undefined) && process.env[legacy.appTokenEnv as string]), clientSecret: Boolean((legacy.clientSecretEnv as string | undefined) && process.env[legacy.clientSecretEnv as string]) } : {};
      const projection = local ? this.settings.publicState(kind, local) : { source: legacy ? 'config' : null, enabled: Boolean(legacy), fields: configFields, secrets: configSecrets, hasSecret: Boolean(configSecrets.secret), hasBotToken: Boolean(configSecrets.botToken), hasAppToken: Boolean(configSecrets.appToken), hasClientSecret: Boolean(configSecrets.clientSecret) };
      const status = this.runtime.get(kind) ?? { state: local?.enabled && this.ready(local) ? 'connecting' : 'off' };
      const envVars = Object.entries(legacy ?? {}).flatMap(([key, value]) => key.endsWith('Env') && typeof value === 'string' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(value) ? [value] : []);
      result[kind] = { name: names[kind], configured: Boolean(legacy || local), configKey: kind, envVars, groupCount: (legacy as any)?.groups?.length ?? ((legacy as any)?.group ? 1 : 0), privateChatCount: (legacy as any)?.privateChats?.length ?? 0, ...projection, status: status.state, detail: status.detail, updatedAt: status.updatedAt, canEnable: Boolean(local && this.ready(local)) };
    }
    return result;
  }
  private mutate<T>(kind: ImChannelKey, work: () => Promise<T>) {
    return this.changes.run(async () => {
      if (this.closed) throw new ImChannelSettingsError(503, 'Kada 正在关闭。');
      const result = await work();
      if (kind === 'feishu') this.feishuRevision++;
      return result;
    });
  }
  private async saveChannel(kind: ImChannelKey, input: Record<string, unknown>) {
    const existing = await this.settings.get(kind);
    const deviceId = 'im-' + kind;
    const userId = input.userId === undefined ? existing?.userId : input.userId;
    const enabled = kind === 'feishu' && !userId ? false : input.enabled ?? existing?.enabled ?? true;
    const token = existing?.pairingToken ?? (await this.devices.pair('channel', deviceId)).token;
    let saved: ImChannelConfig;
    try {
      saved = await this.settings.connect(kind, { ...input, enabled }, token, deviceId);
    } catch (error) {
      if (!existing) await this.devices.revoke('channel', deviceId).catch(() => undefined);
      throw error;
    }
    await this.start(kind, saved);
    return saved;
  }
  async connect(kind: ImChannelKey, input: unknown) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ImChannelSettingsError(400, '连接信息无效。');
    if (('enabled' in input && typeof input.enabled !== 'boolean') || 'pairingToken' in input || 'deviceId' in input || ('type' in input && input.type !== kind))
      throw new ImChannelSettingsError(400, '渠道类型、配对或启用参数无效。');
    await this.mutate(kind, () => this.saveChannel(kind, input as Record<string, unknown>));
    return (await this.state())[kind];
  }
  async toggle(kind: ImChannelKey, enabled: boolean) {
    await this.mutate(kind, async () => {
      const current = await this.settings.get(kind);
      if (enabled && current && !this.ready(current)) throw new ImChannelSettingsError(400, '请先检查用户 ID 和凭据。');
      const saved = await this.settings.toggle(kind, enabled);
      await this.start(kind, saved);
    });
    return (await this.state())[kind];
  }
  async disconnect(kind: ImChannelKey) {
    await this.mutate(kind, async () => {
      await this.settings.disconnect(kind);
      await this.stop(kind);
      await this.devices.revoke('channel', 'im-' + kind);
    });
    return (await this.state())[kind];
  }
  async test(kind: ImChannelKey) {
    const value = await this.settings.get(kind); if (!value) return { ok: false, detail: '尚未保存本机渠道。' };
    if (!validTransport(value)) return { ok: false, detail: '请先更正渠道 ID 和凭据格式。' };
    try {
      const signal = AbortSignal.any([this.shutdown.signal, AbortSignal.timeout(15_000)]); let response: Response;
      if (kind === 'telegram') response = await fetch(`https://api.telegram.org/bot${(value as any).botToken}/getMe`, { signal, redirect: 'error' });
      else if (kind === 'discord') response = await fetch('https://discord.com/api/v10/users/@me', { signal, redirect: 'error', headers: { Authorization: 'Bot ' + (value as any).botToken } });
      else if (kind === 'slack') response = await fetch('https://slack.com/api/auth.test', { signal, redirect: 'error', headers: { Authorization: 'Bearer ' + (value as any).botToken } });
      else if (kind === 'dingtalk') response = await fetch('https://api.dingtalk.com/v1.0/oauth2/accessToken', { method: 'POST', signal, redirect: 'error', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ appKey: (value as any).appId, appSecret: (value as any).secret }) });
      else if (kind === 'feishu') { const origin = (value as any).domain === 'lark' ? 'https://open.larksuite.com' : 'https://open.feishu.cn'; response = await fetch(origin + '/open-apis/auth/v3/tenant_access_token/internal', { method: 'POST', signal, redirect: 'error', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app_id: (value as any).appId, app_secret: (value as any).secret }) }); }
      else if (kind === 'wecom') { const state = this.runtime.get(kind)?.state; return state === 'connected' ? { ok: true, detail: '企业微信长连接已建立。' } : { ok: false, detail: 'Bot ID 和 Secret 格式有效，启用后将通过企业微信长连接建立会话。' }; }
      else response = await fetch(`https://login.microsoftonline.com/${(value as any).tenantId}/oauth2/v2.0/token`, { method: 'POST', signal, redirect: 'error', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: (value as any).clientId, client_secret: (value as any).clientSecret, grant_type: 'client_credentials', scope: 'https://api.botframework.com/.default' }) });
      let data: any = null; try { data = await response.json(); } catch { return { ok: false, detail: `平台返回 HTTP ${response.status}。` }; }
      const failure = (message: unknown) => ({ ok: false, detail: redact(message ?? `平台返回 HTTP ${response.status}。`, value) });
      if (kind === 'feishu') return response.ok && data?.code === 0 ? { ok: true, detail: '凭据验证成功。' } : failure(data?.msg);
      if (kind === 'slack' || kind === 'telegram') return response.ok && data?.ok === true ? { ok: true, detail: '凭据验证成功。' } : failure(data?.error ?? data?.description);
      if (kind === 'dingtalk') return response.ok && Boolean(data?.accessToken) ? { ok: true, detail: '凭据验证成功。' } : failure(data?.message);
      if (kind === 'teams') return response.ok && Boolean(data?.access_token) ? { ok: true, detail: '凭据验证成功。' } : failure(data?.error_description);
      return response.ok ? { ok: true, detail: '凭据验证成功。' } : { ok: false, detail: `平台返回 HTTP ${response.status}。` };
    } catch { return { ok: false, detail: '无法连接平台或凭据验证超时。' }; }
  }
  async beginFeishuQr(domain: 'feishu' | 'lark') {
    const origin = domain === 'lark' ? 'https://accounts.larksuite.com' : 'https://accounts.feishu.cn';
    let init: Response;
    try { init = await fetch(origin + '/oauth/v1/app/registration', { method: 'POST', redirect: 'error', signal: AbortSignal.any([this.shutdown.signal, AbortSignal.timeout(15_000)]), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ action: 'init' }) }); } catch { throw new ImChannelSettingsError(502, '无法连接飞书扫码注册服务。'); }
    let initData: Record<string, any>;
    try { initData = await init.json() as Record<string, any>; } catch { throw new ImChannelSettingsError(502, '飞书扫码注册服务返回了无效响应。'); }
    if (!init.ok || !initData || !Array.isArray(initData.supported_auth_methods) || !initData.supported_auth_methods.includes('client_secret')) throw new ImChannelSettingsError(502, '飞书扫码注册暂不支持应用密钥。');
    let response: Response;
    try { response = await fetch(origin + '/oauth/v1/app/registration', { method: 'POST', redirect: 'error', signal: AbortSignal.any([this.shutdown.signal, AbortSignal.timeout(15_000)]), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ action: 'begin', archetype: 'PersonalAgent', auth_method: 'client_secret', request_user_info: 'open_id' }) }); } catch { throw new ImChannelSettingsError(502, '无法连接飞书扫码注册服务。'); }
    if (!response.ok) throw new ImChannelSettingsError(502, '无法创建飞书扫码注册。');
    let data: Record<string, unknown>; try { data = await response.json() as Record<string, unknown>; } catch { throw new ImChannelSettingsError(502, '飞书扫码注册服务返回了无效响应。'); } const deviceCode = data?.device_code ?? data?.deviceCode; const url = data?.verification_uri_complete ?? data?.url ?? data?.verification_uri;
    if (typeof deviceCode !== 'string' || !/^[\x21-\x7e]{1,512}$/.test(deviceCode) || typeof url !== 'string') throw new ImChannelSettingsError(502, '飞书注册接口未返回有效二维码。');
    let parsed: URL;
    try { parsed = new URL(url); } catch { throw new ImChannelSettingsError(502, '飞书注册接口返回了无效链接。'); }
    const hostname = parsed.hostname.toLowerCase();
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !(hostname === 'feishu.cn' || hostname.endsWith('.feishu.cn') || hostname === 'larksuite.com' || hostname.endsWith('.larksuite.com'))) throw new ImChannelSettingsError(502, '飞书注册接口返回了无效链接。');
    const interval = Number(data.interval), expires = Number(data.expires_in);
    const expiresIn = Number.isFinite(expires) && expires > 0 ? Math.min(expires, 3600) : 600;
    this.feishuQr = { deviceCode, domain, expiresAt: Date.now() + expiresIn * 1000, revision: this.feishuRevision };
    return { deviceCode, url, interval: Number.isFinite(interval) && interval > 0 ? interval : 5, expiresIn, domain };
  }
  async pollFeishuQr(deviceCode: string, domain: 'feishu' | 'lark', signal?: AbortSignal) {
    const qr = this.feishuQr;
    if (!qr || qr.deviceCode !== deviceCode || qr.domain !== domain || qr.expiresAt <= Date.now() || qr.revision !== this.feishuRevision)
      return { status: 'failed' as const, error: '二维码已失效，请重新扫码。' };
    if (!/^[\x21-\x7e]{1,512}$/.test(deviceCode)) throw new ImChannelSettingsError(400, '无效的飞书注册设备码。');
    const origin = domain === 'lark' ? 'https://accounts.larksuite.com' : 'https://accounts.feishu.cn';
    let response: Response;
    try { response = await fetch(origin + '/oauth/v1/app/registration', { method: 'POST', redirect: 'error', signal: AbortSignal.any([this.shutdown.signal, AbortSignal.timeout(15_000)]), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ action: 'poll', device_code: deviceCode, tp: 'ob_app' }) }); } catch { throw new ImChannelSettingsError(502, '无法连接飞书扫码注册服务。'); }
    let data: Record<string, any>; try { data = await response.json() as Record<string, any>; } catch { throw new ImChannelSettingsError(502, '飞书扫码注册服务返回了无效响应。'); }
    if (!data || typeof data !== 'object') throw new ImChannelSettingsError(502, '飞书扫码注册服务返回了无效响应。');
    if (data.error === 'authorization_pending' || data.error === 'slow_down' || data.status === 'pending') return { status: 'pending' as const };
    if (!response.ok || data.error) return { status: 'failed' as const, error: '飞书扫码授权未完成，请重新扫码。' };
    const appId = data.client_id ?? data.app_id, appSecret = data.client_secret ?? data.app_secret, userId = data.user_info?.open_id;
    if (typeof appId !== 'string' || typeof appSecret !== 'string' || !appSecret || !appId) return { status: 'failed' as const, error: '飞书注册尚未完成或返回格式无法识别。' };
    return this.mutate('feishu', async () => {
      if (signal?.aborted || this.feishuQr !== qr || qr.revision !== this.feishuRevision || qr.expiresAt <= Date.now())
        throw new ImChannelSettingsError(409, '扫码请求已取消或渠道已更改。');
      const owner = typeof userId === 'string' ? userId.trim() : '';
      const saved = await this.saveChannel('feishu', {
        appId, secret: appSecret, domain: data.user_info?.tenant_brand === 'lark' ? 'lark' : domain,
        userId: owner, enabled: Boolean(owner),
      });
      this.feishuQr = undefined;
      return { status: 'succeeded' as const, appId, domain: saved.type === 'feishu' ? saved.domain : domain,
        ...(saved.userId ? { userId: saved.userId } : {}), hasUserId: Boolean(saved.userId) };
    });
  }
}
