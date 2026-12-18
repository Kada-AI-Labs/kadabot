import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename } from 'node:path';
import { channelsHubPage } from './legacy-pages/channels-hub-page.js';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import type { RemoteDevices } from './remote-devices.js';
import type { LocalRuntime } from './runtime.js';
import { VoiceSettingsError } from './voice-settings.js';
import { Workspace } from './workspace.js';
import { tryServeSpaShell } from './web-spa.js';
import type { ImChannelManager } from './im-channel-manager.js';
import { ImChannelSettingsError, type ImChannelKey } from './im-channel-settings.js';
import { GoogleSyncError, type GoogleSync } from './google-sync.js';
import { googleWatchAction } from './google-watch-access.js';
import { NativeMobileError, type NativeMobile } from './native-mobile.js';

const prefix = '/channels';
const envNames = (...values: (string | undefined)[]) => values.filter((value): value is string => typeof value === 'string' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(value));

export function createChannelsHubAccess(
  runtime: LocalRuntime,
  devices: RemoteDevices,
  origin: string,
  readBody: (req: IncomingMessage) => Promise<Record<string, unknown>>,
  imManager?: ImChannelManager,
  googleSync?: GoogleSync,
  nativeMobile?: NativeMobile,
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
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(body));
      return true;
    };
    if (req.headers.host !== host || (!['GET', 'HEAD'].includes(req.method ?? '') || req.headers.origin !== undefined) && req.headers.origin !== origin) {
      return send(403, { error: '请使用 Kada 的本地渠道管理地址。' });
    }
    if (await tryServeSpaShell(req, res, url)) return true;
    if (path === prefix && req.method === 'GET') {
      const nonce = randomBytes(18).toString('base64url');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` });
      res.end(channelsHubPage.replace('__CHANNELS_NONCE__', nonce));
      return true;
    }
    try {
      if (path === prefix + '/session' && req.method === 'POST') {
        const token = sessions.exchange((await readBody(req)).ticket);
        return token ? send(200, { token }) : send(401, { error: '请从 Kada 设置重新打开消息渠道与设备。' });
      }
      const project = sessions.scope(req.headers.authorization);
      if (!project) return send(401, { error: '请从 Kada 设置重新打开消息渠道与设备。' });
      const voice = /^\/channels\/(voice-call|voice-notes)\/(connect|disconnect)$/.exec(path);
      if (voice && req.method === 'POST') {
        const input = await readBody(req).catch(() => undefined);
        if (!input || voice[2] === 'disconnect' && Object.keys(input).length) return send(400, { error: '请检查语音连接信息。' });
        const call = voice[1] === 'voice-call';
        if (voice[2] === 'connect') return send(200, call ? await runtime.connectRealtimeVoice(input) : await runtime.connectVoiceNotes(input));
        return send(200, call ? await runtime.disconnectRealtimeVoice() : await runtime.disconnectVoiceNotes());
      }
      if (path === prefix + '/state' && req.method === 'GET') {
        const config = runtime.config;
        let googleProblem: string | undefined;
        const google = await googleSync?.publicState(origin).catch(error => {
          if (!(error instanceof GoogleSyncError)) throw error;
          googleProblem = error.message;
          return undefined;
        });
        let imProblem: string | undefined;
        const channels = await imManager?.state().catch(error => {
          if (!(error instanceof ImChannelSettingsError)) throw error;
          imProblem = error.message;
          return undefined;
        });
        // Project only an explicit allowlist; credential values and device grants never leave the server.
        const domestic = (key: 'feishu' | 'dingtalk' | 'wecom', name: string) => {
          const channel = config[key];
          return { name, configured: Boolean(channel), configKey: key,
            envVars: envNames(channel?.secretEnv ?? key.toUpperCase() + '_APP_SECRET', channel?.pairingTokenEnv ?? key.toUpperCase() + '_PAIRING_TOKEN'),
            groupCount: channel?.groups?.length ?? (channel?.group ? 1 : 0), privateChatCount: channel?.privateChats?.length ?? 0 };
        };
        return send(200, { workspace: project, workspaceName: basename(project),
          feishu: domestic('feishu', '飞书'), dingtalk: domestic('dingtalk', '钉钉'), wecom: domestic('wecom', '企业微信'),
          telegram: { name: 'Telegram', configured: Boolean(config.telegram), configKey: 'telegram', envVars: envNames(config.telegram?.botTokenEnv ?? 'TELEGRAM_BOT_TOKEN', config.telegram?.pairingTokenEnv ?? 'TELEGRAM_PAIRING_TOKEN') },
          discord: { name: 'Discord', configured: Boolean(config.discord), configKey: 'discord', envVars: envNames(config.discord?.botTokenEnv ?? 'DISCORD_BOT_TOKEN', config.discord?.pairingTokenEnv ?? 'DISCORD_PAIRING_TOKEN') },
          slack: { name: 'Slack', configured: Boolean(config.slack), configKey: 'slack', envVars: envNames(config.slack?.appTokenEnv ?? 'SLACK_APP_TOKEN', config.slack?.botTokenEnv ?? 'SLACK_BOT_TOKEN', config.slack?.pairingTokenEnv ?? 'SLACK_PAIRING_TOKEN') },
          teams: { name: 'Microsoft Teams', configured: Boolean(config.teams), configKey: 'teams', envVars: envNames(config.teams?.clientSecretEnv ?? 'TEAMS_CLIENT_SECRET', config.teams?.pairingTokenEnv ?? 'TEAMS_PAIRING_TOKEN') },
          remoteWeb: { configured: Boolean(config.remoteOrigin), origin: config.remoteOrigin ?? null, portalUrl: (config.remoteOrigin ?? origin) + '/remote', pushEnabled: Boolean(config.remotePush) },
          nativeMobile: nativeMobile ? await nativeMobile.publicState() : { configured: Boolean(config.nativeMobile), source: config.nativeMobile ? 'config' : null, name: config.nativeMobile?.name ?? null, defaultName: '', discovery: Boolean(config.nativeMobile?.discovery), relayOrigin: config.nativeMobile?.relayOrigin ?? null, hasRelayToken: false, pushRelayOrigin: config.nativeMobile?.pushRelayOrigin ?? null, origin: config.remoteOrigin ?? origin, id: null, relayConnected: false, relayProblem: null },
          ...channels, imProblem,
          ...await runtime.voiceSettingsState(),
          google, googleProblem,
          googleRules: google ? (await runtime.routines.list()).filter(row => row.workspace === project && row.event?.source === 'webhook' && (row.event.type === 'gmail-watch' || row.event.type === 'calendar-watch') && row.event.equals?.profileId === 'google-oauth').map(row => ({ id: row.id, revision: row.revision, status: row.status, action: row.action, objective: row.objective, budget: row.budget, event: row.event })) : [],
          devices: (await devices.list()).map(device => ({ accountId: device.accountId, deviceId: device.deviceId, hasAssistantChat: Boolean(device.assistantChatTaskId), isImChannel: device.accountId === 'channel' && device.deviceId.startsWith('im-') })) });
      }
      if (path === prefix + '/mobile/configure' && req.method === 'POST' && nativeMobile) return send(200, await nativeMobile.configure(await readBody(req)));
      if (path === prefix + '/mobile/disable' && req.method === 'POST' && nativeMobile) { const body = await readBody(req); if (Object.keys(body).length) return send(400, { error: '停用请求不应包含内容。' }); return send(200, await nativeMobile.disable()); }
      if (path === prefix + '/mobile/offer' && req.method === 'POST' && nativeMobile) return send(200, await nativeMobile.offer(await readBody(req)));
      const pair = /^\/channels\/remote-web\/pair$/.test(path);
      if (pair && req.method === 'POST') { const body = await readBody(req); const schema = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/; if (typeof body.accountId !== 'string' || typeof body.deviceId !== 'string' || !schema.test(body.accountId) || !schema.test(body.deviceId) || body.accountId === 'channel') return send(400, { error: '账户名称或设备名称无效。' }); const result = await devices.pair(body.accountId, body.deviceId); return send(200, { ...result, portalUrl: (runtime.config.remoteOrigin ?? origin) + '/remote' }); }
      const revoke = /^\/channels\/devices\/revoke$/.test(path);
      if (revoke && req.method === 'POST') { const body = await readBody(req); const schema = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/; if (typeof body.accountId !== 'string' || typeof body.deviceId !== 'string' || !schema.test(body.accountId) || !schema.test(body.deviceId)) return send(400, { error: '账户名称或设备名称无效。' }); if (body.accountId === 'channel' && body.deviceId.startsWith('im-')) return send(409, { error: 'IM 渠道设备请在「即时通讯」标签中断开。' }); if (nativeMobile) await nativeMobile.revokeDevice(body.accountId, body.deviceId); else await devices.revoke(body.accountId, body.deviceId); return send(200, { ok: true }); }
      const google = /^\/channels\/google\/(gmail|calendar)\/(.+)$/.exec(path);
      if (google && req.method === 'POST' && googleSync) {
        const actionPath = google[2]!;
        return send(actionPath === 'rules' ? 201 : 200, await googleWatchAction(googleSync, runtime.routines, origin, project,
          google[1] as 'gmail' | 'calendar', actionPath, await readBody(req)));
      }
      const im = /^\/channels\/im\/(feishu|dingtalk|wecom|telegram|discord|slack|teams)\/(connect|toggle|disconnect|test)$/.exec(path);
      if (im && req.method === 'POST' && imManager) {
        const kind = im[1] as ImChannelKey, action = im[2], body = await readBody(req);
        if (action === 'connect') return send(200, await imManager.connect(kind, body));
        if (action === 'toggle') {
          if (typeof body.enabled !== 'boolean' || Object.keys(body).length !== 1) return send(400, { error: '请选择是否启用渠道。' });
          return send(200, await imManager.toggle(kind, body.enabled));
        }
        if (Object.keys(body).length) return send(400, { error: '请检查渠道操作参数。' });
        if (action === 'disconnect') return send(200, await imManager.disconnect(kind));
        return send(200, await imManager.test(kind));
      }
      const qr = /^\/channels\/im\/feishu\/qr\/(begin|poll)$/.exec(path);
      if (qr && req.method === 'POST' && imManager) {
        const body = await readBody(req), domain = body.domain ?? 'feishu';
        if (domain !== 'lark' && domain !== 'feishu') return send(400, { error: '请选择飞书版本。' });
        if (qr[1] === 'begin') return send(200, await imManager.beginFeishuQr(domain));
        if (typeof body.deviceCode !== 'string') return send(400, { error: '无效的飞书注册设备码。' });
        const controller = new AbortController();
        res.once('close', () => controller.abort());
        return send(200, await imManager.pollFeishuQr(body.deviceCode, domain, controller.signal));
      }
      return send(404, { error: '未找到渠道管理操作。' });
    } catch (error) {
      if (error instanceof VoiceSettingsError) return send(error.status, { error: error.message });
      if (error instanceof ImChannelSettingsError) return send(error.status, { error: error.message });
      if (error instanceof GoogleSyncError) return send(error.status, { error: error.message });
      if (error instanceof NativeMobileError) return send(error.status, { error: error.message });
      if (error instanceof SyntaxError || error instanceof Error && error.message === 'Expected a JSON object') return send(400, { error: '请提交有效的 JSON 对象。' });
      if (error instanceof Error && error.message === 'Request body exceeds its allowed size') return send(413, { error: '提交内容过大。' });
      if (error instanceof Error && error.message === 'Device already paired. Revoke it before pairing again.') return send(409, { error: '该设备已配对，请更换设备名称或先移除原配对。' });
      if (error instanceof Error && error.name === 'ZodError') return send(400, { error: '请检查提交内容。' });
      return send(500, { error: '渠道与设备状态暂时无法读取，请稍后重试。' });
    }
  }
  return { link, handle };
}
