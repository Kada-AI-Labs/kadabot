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
.settings-shell .settings-window { background: var(--inspector-bg); }
#groups { display: grid; gap: 16px; }
.channel-group h3 { margin: 0 0 8px; color: var(--muted); font-size: 13px; }
.channel-group .c1-row { gap: 12px; }
.channel-group .c1-hero-icon { width: 32px; height: 32px; border-radius: 8px; font-size: 13px; }
.channel-group .c1-row-copy { overflow-wrap: anywhere; }
.channel-entry { margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; }
.channel-entry + .channel-entry { border-top: 1px solid var(--line); }
.channel-entry > summary.c1-row { margin: 0; padding: 10px 16px; border: 0; list-style: none; }
.channel-entry > summary::-webkit-details-marker { display: none; }
.channel-entry > summary:focus-visible { outline-offset: -2px; }
.channel-entry[open] > summary, .channel-entry > summary:hover { background: var(--panel); }
.channel-disclosure { color: var(--muted); font-size: 12px; font-weight: 400; }
.channel-hint { margin: 0; padding: 10px 16px 14px 60px; color: var(--muted); font-size: 12px; overflow-wrap: anywhere; white-space: pre-wrap; }
.channel-group .settings-empty { min-height: 132px; padding: 24px 16px; }
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">
${settingsProductRailMarkup({ panel: 'channels', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>消息渠道与设备</h1><p id="workspace"></p></header>
  <div class="settings-content">
    <div class="c1-stack">
      <header class="c1-hero">
        <div class="c1-hero-main"><span class="c1-hero-icon" aria-hidden="true">⌁</span><div class="c1-hero-copy"><h2 class="c1-hero-title">消息渠道与设备</h2><p id="channel-overview" class="c1-hero-meta" aria-live="polite"></p></div></div>
        <button id="refresh" type="button" disabled>刷新</button>
      </header>
      <p id="status" role="status" aria-live="polite">正在读取…</p>
      <div id="groups"></div>
    </div>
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
  const roster = element('div', undefined, 'c1-surface');
  group.append(element('h3', title), roster); groups.append(group);
  return roster;
}
function fillRow(row, mark, name, meta, ready, label) {
  const icon = element('span', mark, 'c1-hero-icon');
  icon.setAttribute('aria-hidden', 'true');
  const copy = element('span', undefined, 'c1-row-copy');
  copy.append(element('strong', name));
  if (meta) copy.append(element('small', meta));
  const controls = element('span', undefined, 'c1-row-control');
  const dot = element('span', undefined, 'c1-dot');
  dot.dataset.state = ready ? 'ready' : 'idle';
  dot.title = label;
  dot.setAttribute('role', 'img');
  dot.setAttribute('aria-label', label);
  controls.append(dot);
  row.append(icon, copy, controls);
  return controls;
}
function channelRow(mark, name, channel, meta, hint) {
  const item = element('details', undefined, 'channel-entry');
  const row = element('summary', undefined, 'c1-row');
  const controls = fillRow(row, mark, name, meta, channel.configured, channel.configured ? '已载入配置，连接待验证' : '未配置');
  const disclosure = element('span', '配置', 'channel-disclosure');
  controls.append(disclosure);
  item.addEventListener('toggle', () => { disclosure.textContent = item.open ? '收起' : '配置'; });
  item.append(row, element('p', hint, 'channel-hint'));
  return item;
}
function render(state) {
  groups.replaceChildren();
  field('workspace').textContent = state.workspaceName; field('workspace').title = state.workspace;
  const marks = { feishu:'飞', dingtalk:'钉', wecom:'企', telegram:'T', discord:'D', slack:'S', teams:'M' };
  const active = [...Object.keys(marks), 'remoteWeb', 'nativeMobile', 'realtimeVoice', 'voiceNotes'].filter(key => state[key].configured).length;
  field('channel-overview').textContent = state.devices.length + ' 台已配对设备 · ' + active + ' 个已配置渠道';
  const domestic = section('国内办公渠道');
  for (const key of ['feishu', 'dingtalk', 'wecom']) {
    const channel = state[key];
    domestic.append(channelRow(marks[key], channel.name, channel, channel.configured ? channel.groupCount + ' 个群聊 · ' + channel.privateChatCount + ' 个专属会话' : '',
      'config.json → ' + channel.configKey + '\n填写 appId、userId、secretEnv、pairingTokenEnv；可选 groups 与 privateChats。\n环境变量名称：' + channel.envVars.join('、')));
  }
  const global = section('国际即时通讯');
  for (const key of ['telegram', 'discord', 'slack', 'teams']) {
    const channel = state[key];
    const fields = key === 'teams' ? '填写 clientId、tenantId、userId、clientSecretEnv、pairingTokenEnv。' : key === 'slack' ? '填写 userId、appTokenEnv、botTokenEnv、pairingTokenEnv。' : '填写 userId、botTokenEnv、pairingTokenEnv。';
    global.append(channelRow(marks[key], channel.name, channel, '',
      'config.json → ' + channel.configKey + '\n' + fields + '\n环境变量名称：' + channel.envVars.join('、')));
  }
  const mobile = section('手机远程与实时语音');
  mobile.append(channelRow('↗', '手机 Web 远程入口', state.remoteWeb, state.remoteWeb.configured ? state.remoteWeb.origin + ' · 推送' + (state.remoteWeb.pushEnabled ? '已开启' : '未开启') : '',
    'config.json → remoteOrigin（已配置的 HTTPS 来源）、remotePush（可选）。通过 Kada 的设备配对流程授权手机访问。'));
  mobile.append(channelRow('▯', '原生移动端', state.nativeMobile, state.nativeMobile.configured ? state.nativeMobile.name : '',
    'config.json → nativeMobile.name；可选 discovery、relayOrigin、relayTokenEnv、pushRelayOrigin。使用中继时，将密钥存入 relayTokenEnv 指向的环境变量。'));
  const voice = state.realtimeVoice;
  mobile.append(channelRow('♪', '实时语音通话', voice, voice.configured ? (voice.provider === 'gemini' ? 'Gemini' : 'OpenAI') + ' · ' + voice.model + ' · ' + voice.voice : '',
    'config.json → realtimeVoice（provider、tokenEnv、model、voice、transcribeModel）。\n环境变量名称：' + voice.envVars.join('、')));
  mobile.append(channelRow('≋', '语音转写', state.voiceNotes, '',
    '无需独立的 config.json 配置键。设置环境变量 SILICONFLOW_API_KEY，并在支持语音消息的已配对渠道中使用。'));
  const devices = section('已配对设备');
  if (!state.devices.length) {
    const empty = element('div', undefined, 'settings-empty');
    empty.append(element('strong', '暂无配对设备'), element('p', '从 Kada 的设备配对入口连接。')); devices.append(empty);
  }
  for (const device of state.devices) {
    const row = element('div', undefined, 'c1-row');
    fillRow(row, '▯', device.deviceId, device.accountId + ' · ' + (device.hasAssistantChat ? '已关联助手' : '尚未关联助手'), true, '已配对');
    devices.append(row);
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
