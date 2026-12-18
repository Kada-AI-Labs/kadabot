import { join } from 'node:path';
import { z } from 'zod';
import type { Config, DomesticChannelConfig, TelegramConfig, DiscordConfig, SlackConfig, TeamsConfig } from './config.js';
import { CredentialProtection, type ProtectedCredentialFile } from './credential-protection.js';
import { atomicJson, readJson, SerialQueue } from './util.js';

export const imChannelKeys = ['feishu', 'dingtalk', 'wecom', 'telegram', 'discord', 'slack', 'teams'] as const;
export type ImChannelKey = typeof imChannelKeys[number];
const id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:@/-]{0,255}$/);
const user = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:@/-]{0,255}$/);
const secret = z.string().regex(/^[\x21-\x7e]{1,8192}$/);
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const feishu = z.object({ type: z.literal('feishu'), appId: id, userId: user.optional(), secret, domain: z.enum(['feishu', 'lark']).optional(), enabled: z.boolean(), pairingToken: token, deviceId: id }).strict();
const dingtalk = z.object({ type: z.literal('dingtalk'), appId: id, userId: user, secret, enabled: z.boolean(), pairingToken: token, deviceId: id }).strict();
const wecom = z.object({ type: z.literal('wecom'), appId: id, userId: user, secret, enabled: z.boolean(), pairingToken: token, deviceId: id }).strict();
const telegram = z.object({ type: z.literal('telegram'), userId: z.number().int().positive(), botToken: secret, enabled: z.boolean(), pairingToken: token, deviceId: id }).strict();
const discord = z.object({ type: z.literal('discord'), userId: z.string().regex(/^[1-9]\d{0,19}$/), botToken: secret, enabled: z.boolean(), pairingToken: token, deviceId: id }).strict();
const slack = z.object({ type: z.literal('slack'), userId: user, appToken: secret, botToken: secret, enabled: z.boolean(), pairingToken: token, deviceId: id }).strict();
const teams = z.object({ type: z.literal('teams'), clientId: id.toLowerCase(), tenantId: id.toLowerCase(), userId: id.toLowerCase(), clientSecret: secret, enabled: z.boolean(), pairingToken: token, deviceId: id }).strict();
const entry = z.discriminatedUnion('type', [feishu, dingtalk, wecom, telegram, discord, slack, teams]);
const schema = z.object({ version: z.literal(1), channels: z.partialRecord(z.enum(imChannelKeys), entry).optional() }).strict();
type Store = z.output<typeof schema>;
export type ImChannelConfig = z.output<typeof entry>;
// Keep the store readable if an older entry needs correction, but never start an invalid transport.
export function validTransport(value: ImChannelConfig) {
  switch (value.type) {
    case 'teams': return [value.clientId, value.tenantId, value.userId].every(item => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(item));
    case 'slack': return /^[UW][A-Z0-9]{2,31}$/.test(value.userId) && /^xapp-[A-Za-z0-9-]+$/.test(value.appToken) && /^xoxb-[A-Za-z0-9-]+$/.test(value.botToken);
    case 'telegram': return /^[1-9]\d*:[A-Za-z0-9_-]+$/.test(value.botToken);
    case 'discord': return /^[A-Za-z0-9_.-]+$/.test(value.botToken);
    default: return /^[A-Za-z0-9_-]{1,160}$/.test(value.appId) && (!value.userId || /^[A-Za-z0-9_@.-]{1,160}$/.test(value.userId));
  }
}
export type ImChannelInput = Partial<Omit<ImChannelConfig, 'type' | 'pairingToken' | 'deviceId'>> & { type?: ImChannelKey };

export class ImChannelSettingsError extends Error { constructor(readonly status: number, message: string) { super(message); } }
const names: Record<ImChannelKey, string> = { feishu: '飞书', dingtalk: '钉钉', wecom: '企业微信', telegram: 'Telegram', discord: 'Discord', slack: 'Slack', teams: 'Microsoft Teams' };

export class ImChannelSettings {
  private readonly file: string;
  private readonly protection: CredentialProtection;
  private readonly changes = new SerialQueue();
  private local?: Store;
  constructor(private readonly host: Pick<Config, 'dataDir'>) { this.file = join(host.dataDir, 'im-channels.json'); this.protection = new CredentialProtection(host.dataDir, 'kada/im-channels/v1'); }
  private async load(): Promise<Store> {
    try {
      const file = await readJson<ProtectedCredentialFile>(this.file).catch(error => { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; });
      this.local = file === undefined ? { version: 1, channels: {} } : schema.parse(JSON.parse(await this.protection.open(file)));
      return this.local;
    } catch { this.local = undefined; throw new ImChannelSettingsError(409, '无法读取本机消息渠道，请使用原系统账户恢复凭据。'); }
  }
  private async save(next: Store) {
    try { await atomicJson(this.file, await this.protection.seal(JSON.stringify(schema.parse(next)))); this.local = next; }
    catch { throw new ImChannelSettingsError(500, '无法加密保存消息渠道，请检查本机目录权限。'); }
  }
  async all() { return this.changes.run(async () => ({ ...(await this.load()).channels })); }
  async get(kind: ImChannelKey) { return this.changes.run(async () => (await this.load()).channels?.[kind]); }
  async connect(kind: ImChannelKey, raw: unknown, pairingToken: string, deviceId: string) {
    return this.changes.run(async () => {
      if (!token.safeParse(pairingToken).success) throw new ImChannelSettingsError(400, '渠道配对凭据无效。');
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new ImChannelSettingsError(400, `请检查${names[kind]}连接信息。`);
      const store = await this.load(), previous = store.channels?.[kind] as ImChannelConfig | undefined;
      const value = { ...(previous ?? {}), ...(raw as Record<string, unknown>), type: kind, pairingToken, deviceId } as Record<string, unknown>;
      if (kind === 'feishu' && !value.userId && value.enabled === true) throw new ImChannelSettingsError(400, '请先补充用户 ID。');
      if (kind === 'feishu' && value.userId === '') delete value.userId;
      for (const key of ['secret', 'botToken', 'appToken', 'clientSecret']) if (value[key] === '') delete value[key];
      for (const key of ['secret', 'botToken', 'appToken', 'clientSecret']) if (value[key] === undefined && previous && key in previous) value[key] = (previous as Record<string, unknown>)[key];
      const parsed = entry.safeParse(value);
      if (!parsed.success || !validTransport(parsed.data)) throw new ImChannelSettingsError(400, `请检查${names[kind]}的应用 ID、用户 ID 和凭据。`);
      const publics = Object.entries(parsed.data).filter(([key]) => !['secret', 'botToken', 'appToken', 'clientSecret', 'pairingToken'].includes(key)).map(([, value]) => value).filter((value): value is string => typeof value === 'string');
      const secrets = [parsed.data.type === 'feishu' || parsed.data.type === 'dingtalk' || parsed.data.type === 'wecom' ? parsed.data.secret : undefined, parsed.data.type === 'telegram' || parsed.data.type === 'discord' ? parsed.data.botToken : undefined, parsed.data.type === 'slack' ? parsed.data.appToken : undefined, parsed.data.type === 'slack' ? parsed.data.botToken : undefined, parsed.data.type === 'teams' ? parsed.data.clientSecret : undefined].filter(Boolean) as string[];
      if (secrets.some(value => publics.some(publicValue => publicValue === value || value.length >= 8 && publicValue.includes(value)))) throw new ImChannelSettingsError(400, '请只在凭据框中填写密钥，检查公开 ID 字段。');
      await this.save({ version: 1, channels: { ...(store.channels ?? {}), [kind]: parsed.data } });
      return parsed.data;
    });
  }
  async toggle(kind: ImChannelKey, enabled: boolean) { return this.changes.run(async () => { const store = await this.load(), value = store.channels?.[kind]; if (!value) throw new ImChannelSettingsError(404, '尚未保存本机渠道。'); const next = { ...value, enabled } as ImChannelConfig; await this.save({ version: 1, channels: { ...(store.channels ?? {}), [kind]: next } }); return next; }); }
  async disconnect(kind: ImChannelKey) { return this.changes.run(async () => { const store = await this.load(); if (!store.channels?.[kind]) throw new ImChannelSettingsError(404, '尚未保存本机渠道。'); const channels = { ...(store.channels ?? {}) }; delete channels[kind]; await this.save({ version: 1, channels }); }); }
  publicState(kind: ImChannelKey, config?: ImChannelConfig) {
    const value = config;
    if (!value) return { source: null, enabled: false, fields: {}, secrets: {}, hasSecret: false, hasBotToken: false, hasAppToken: false, hasClientSecret: false };
    const { secret: domesticSecret, botToken, appToken, clientSecret, pairingToken: _pairing, deviceId: _device, enabled: _enabled, ...fields } = value as Record<string, unknown>;
    return { source: 'local' as const, enabled: value.enabled, fields, secrets: { secret: Boolean(domesticSecret), botToken: Boolean(botToken), appToken: Boolean(appToken), clientSecret: Boolean(clientSecret) }, hasSecret: Boolean(domesticSecret), hasBotToken: Boolean(botToken), hasAppToken: Boolean(appToken), hasClientSecret: Boolean(clientSecret) };
  }
}

export type ImConfigProjection = { settings: DomesticChannelConfig | TelegramConfig | DiscordConfig | SlackConfig | TeamsConfig; secret?: string; pairingToken?: string };
