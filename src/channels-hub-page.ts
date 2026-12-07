import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
export const channelsHubPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>消息渠道与设备 · Kada</title>
<style>
${kadaWebTheme}
${workspaceSettingsStyle}
* { box-sizing: border-box; }
html, body { min-width: 0; }
.settings-management .settings-content { max-width: 1100px; }
.settings-management .kada-titlebar h1 { flex: none; }
.settings-management .kada-titlebar #workspace { max-width: min(240px,45vw); }
.channel-group { margin-top: 26px; min-width: 0; }
.channel-group h3 { margin: 0 0 12px; font-size: 14px; font-weight: 600; }
.channel-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px; min-width: 0; }
.channel-card { display: flex; flex-direction: column; min-width: 0; gap: 10px; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: var(--card-shadow); }
.channel-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; }
.channel-header h4 { min-width: 0; margin: 0; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.channel-badge { flex: none; padding: 2px 8px; border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 11px; white-space: nowrap; }
.channel-badge.configured { background: var(--mint-bg); color: var(--mint-ink); }
.channel-summary { flex: 1; margin: 0; color: var(--muted); font-size: 13px; overflow-wrap: anywhere; white-space: pre-wrap; }
.channel-card details { border: 0; border-top: 1px solid var(--line); border-radius: 0; background: transparent; padding: 0; }
.channel-card details summary { color: var(--muted); font-size: 12px; }
.channel-card details[open] summary { margin-bottom: 8px; }
.channel-hint { margin: 0 0 4px; color: var(--muted); font-size: 12px; overflow-wrap: anywhere; white-space: pre-wrap; }
.device-card dl { display: grid; grid-template-columns: auto minmax(0,1fr); gap: 7px 14px; margin: 0; font-size: 12px; }
.device-card dt { color: var(--muted); }
.device-card dd { margin: 0; overflow-wrap: anywhere; }
.channel-grid > .settings-empty { grid-column: 1 / -1; min-height: 180px; border: 1px dashed var(--line); border-radius: 12px; }
.channel-note { margin: 24px 0 0; color: var(--muted); font-size: 12px; }
@media (prefers-color-scheme: dark) { .channel-card details { background: transparent; } }
@media (max-width: 760px) { .channel-grid { grid-template-columns: minmax(0,1fr); } }
@media (max-width: 680px) { .channel-card { padding: 16px; } .settings-management .kada-titlebar #workspace { max-width: 100%; } }
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'channels', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>消息渠道与设备</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <header class="settings-page-head"><div><h2>消息渠道与设备</h2><p class="settings-subtitle">在熟悉的聊天工具与设备上，与 Kada 保持连接。</p></div><div class="actions"><button id="refresh" type="button" disabled>刷新</button></div></header>
    <p id="status" role="status" aria-live="polite">正在读取渠道与设备状态…</p>
    <div id="groups"></div>
    <p class="channel-note">“已配置”表示已载入配置，并不代表连接已验证。密钥与配对令牌不会显示在此页面。</p>
  </div>
</main>
<script nonce="__CHANNELS_NONCE__">${settingsSidebarScript}
const field = id => document.getElementById(id);
const status = field('status'), groups = field('groups');
const sessionKey = 'kada-channels-hub-session';
let token, busy = true;
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
async function request(path, method = 'GET', value) {
  const response = await fetch('/channels/' + path, { method, headers: {
    ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(value ? { 'Content-Type': 'application/json' } : {})
  }, ...(value ? { body: JSON.stringify(value) } : {}) });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(sessionKey);
    throw new Error(result.error || '渠道与设备状态读取失败，请重试。');
  }
  return result;
}
function section(title) {
  const group = element('section', undefined, 'channel-group');
  const grid = element('div', undefined, 'channel-grid');
  group.append(element('h3', title), grid); groups.append(group);
  return grid;
}
function card(name, channel, summary, hint) {
  const item = element('article', undefined, 'channel-card'), header = element('div', undefined, 'channel-header');
  header.append(element('h4', name), element('span', channel.configured ? '已配置' : '未配置', 'channel-badge' + (channel.configured ? ' configured' : '')));
  const details = element('details');
  details.append(element('summary', '配置提示'), element('p', hint, 'channel-hint'));
  item.append(header, element('p', summary, 'channel-summary'), details);
  return item;
}
function render(state) {
  groups.replaceChildren();
  field('workspace').textContent = state.workspaceName; field('workspace').title = state.workspace;
  const domestic = section('国内办公渠道');
  for (const key of ['feishu', 'dingtalk', 'wecom']) {
    const channel = state[key];
    domestic.append(card(channel.name, channel, channel.configured ? '已载入渠道配置 · ' + channel.groupCount + ' 个群聊 · ' + channel.privateChatCount + ' 个专属会话' : '配置后，可在办公聊天中直接联系 Kada。',
      'config.json → ' + channel.configKey + '\n填写 appId、userId、secretEnv、pairingTokenEnv；可选 groups 与 privateChats。\n环境变量名称：' + channel.envVars.join('、')));
  }
  const global = section('国际即时通讯');
  for (const key of ['telegram', 'discord', 'slack', 'teams']) {
    const channel = state[key];
    const fields = key === 'teams' ? '填写 clientId、tenantId、userId、clientSecretEnv、pairingTokenEnv。' : key === 'slack' ? '填写 userId、appTokenEnv、botTokenEnv、pairingTokenEnv。' : '填写 userId、botTokenEnv、pairingTokenEnv。';
    global.append(card(channel.name, channel, channel.configured ? '已载入机器人与私聊配对配置。' : '连接后，在常用聊天工具中继续对话。',
      'config.json → ' + channel.configKey + '\n' + fields + '\n环境变量名称：' + channel.envVars.join('、')));
  }
  const mobile = section('手机远程与实时语音');
  mobile.append(card('手机 Web 远程入口', state.remoteWeb, state.remoteWeb.configured ? state.remoteWeb.origin + '\n远程推送' + (state.remoteWeb.pushEnabled ? '已开启' : '未开启') : '设置远程入口后，可以用手机浏览器访问 Kada。',
    'config.json → remoteOrigin（已配置的 HTTPS 来源）、remotePush（可选）。通过 Kada 的设备配对流程授权手机访问。'));
  mobile.append(card('原生移动端', state.nativeMobile, state.nativeMobile.configured ? '主机名称：' + state.nativeMobile.name : '配置主机名称后，在 Kada 移动端发现并配对这台电脑。',
    'config.json → nativeMobile.name；可选 discovery、relayOrigin、relayTokenEnv、pushRelayOrigin。使用中继时，将密钥存入 relayTokenEnv 指向的环境变量。'));
  const voice = state.realtimeVoice;
  mobile.append(card('实时语音通话', voice, voice.configured ? (voice.provider === 'gemini' ? 'Gemini' : 'OpenAI') + ' · ' + voice.model + '\n音色：' + voice.voice : '连接语音模型后，使用手机与 Kada 实时交谈。',
    'config.json → realtimeVoice（provider、tokenEnv、model、voice、transcribeModel）。\n环境变量名称：' + voice.envVars.join('、')));
  mobile.append(card('语音转写', state.voiceNotes, state.voiceNotes.configured ? '已检测到语音转写服务凭据配置。' : '设置语音服务后，可将语音消息转为文字交给 Kada。',
    '无需独立的 config.json 配置键。设置环境变量 SILICONFLOW_API_KEY，并在支持语音消息的已配对渠道中使用。'));
  const devices = section('已配对设备');
  if (!state.devices.length) {
    const empty = element('div', undefined, 'settings-empty');
    empty.append(element('span', '⌁', 'settings-empty-icon'), element('strong', '把 Kada 带到身边'), element('p', '还没有已配对设备。从 Kada 的设备配对入口连接手机或其他设备，它们会出现在这里。')); devices.append(empty);
  }
  for (const device of state.devices) {
    const item = element('article', undefined, 'channel-card device-card'), header = element('div', undefined, 'channel-header');
    header.append(element('h4', device.deviceId), element('span', '已配对', 'channel-badge configured'));
    const meta = element('dl');
    meta.append(element('dt', '账号'), element('dd', device.accountId), element('dt', '设备'), element('dd', device.deviceId),
      element('dt', '助手对话'), element('dd', device.hasAssistantChat ? '已关联' : '尚未关联'));
    item.append(header, meta); devices.append(item);
  }
}
async function refresh() { render(await request('state')); }
field('refresh').addEventListener('click', async () => {
  if (busy) return;
  busy = true; field('refresh').disabled = true; status.classList.remove('error'); status.textContent = '正在刷新…';
  try { await refresh(); status.textContent = '状态已刷新。'; }
  catch (error) { status.classList.add('error'); status.textContent = error.message; }
  finally { busy = false; field('refresh').disabled = false; }
});
async function open() {
  const ticket = location.hash.slice(1);
  if (ticket) { history.replaceState(null, '', location.pathname); token = (await request('session', 'POST', { ticket })).token; sessionStorage.setItem(sessionKey, token); }
  else token = sessionStorage.getItem(sessionKey);
  if (!token) throw new Error('请从 Kada 设置打开消息渠道与设备。');
  await refresh(); status.textContent = '';
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; }).finally(() => { busy = false; field('refresh').disabled = false; });
</script>
</body>
</html>`;
