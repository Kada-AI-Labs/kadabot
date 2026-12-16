import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename } from 'node:path';
import { channelsHubPage } from './channels-hub-page.js';
import { createLocalBrowserSessions } from './local-browser-sessions.js';
import type { RemoteDevices } from './remote-devices.js';
import type { LocalRuntime } from './runtime.js';
import { VoiceSettingsError } from './voice-settings.js';
import { Workspace } from './workspace.js';
import { tryServeSpaShell } from './web-spa.js';

const prefix = '/channels';
const envNames = (...values: (string | undefined)[]) => values.filter((value): value is string => typeof value === 'string' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(value));

export function createChannelsHubAccess(
  runtime: LocalRuntime,
  devices: RemoteDevices,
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
    if (req.headers.host !== host || (req.method === 'POST' || req.headers.origin !== undefined) && req.headers.origin !== origin) {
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
          remoteWeb: { configured: Boolean(config.remoteOrigin), origin: config.remoteOrigin ?? null, pushEnabled: Boolean(config.remotePush) },
          nativeMobile: { configured: Boolean(config.nativeMobile), name: config.nativeMobile?.name ?? null },
          ...await runtime.voiceSettingsState(),
          devices: (await devices.list()).map(device => ({ accountId: device.accountId, deviceId: device.deviceId, hasAssistantChat: Boolean(device.assistantChatTaskId) })) });
      }
      return send(404, { error: '未找到渠道管理操作。' });
    } catch (error) {
      if (error instanceof VoiceSettingsError) return send(error.status, { error: error.message });
      return send(500, { error: '渠道与设备状态暂时无法读取，请稍后重试。' });
    }
  }
  return { link, handle };
}
