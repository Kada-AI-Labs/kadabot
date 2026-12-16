import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';
import { workspaceIcon } from './workspace-shell.js';
import { settingsFormGroup, settingsLinkRow, settingsPageHeader } from './settings-components.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
// Grouped hairline rows and expandable setup guidance follow rakazo@e64d732 (Apache-2.0),
// apps/web/src/pages/settings/MessagingSettingsPanel.tsx and apps/web/src/components/settings/SettingsRows.tsx.
// Paired device rows and badges follow OpenMausBot@3aec210 (Apache-2.0),
// src/components/PairedPhones.tsx and src/components/SettingsPrimitives.tsx.
// Device hierarchy and empty state follow Codync@9dae3e2 (Apache-2.0),
// apps/desktop/src/renderer/views/settings/AuthorizedDevicesSection.tsx.
// Underline tabs follow suparagent@f2ae9d0 (Apache-2.0), frontend/components/chat/TeamPanel.tsx.
export const channelsHubPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>消息渠道与设备 · Kada</title>
<style>
${kadaWebTheme}
${workspaceSettingsStyle}
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg); }
.settings-management .kada-titlebar #workspace { max-width: min(240px, 45vw); }
.channels-settings {     font-size: var(--settings-font-body);line-height:var(--line-body); }
.channels-settings .settings-subtitle { margin-top: var(--settings-space-1); font-size: var(--settings-font-control);line-height:var(--line-control); }
.channels-settings #status:not(:empty) { margin: 0; padding: 0; border: 0; background: transparent; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); overflow-wrap: anywhere; }
.channels-settings #status.error { color: var(--error); }

#groups { border-radius: var(--settings-radius-card); }
.channel-tab-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 0 var(--settings-space-2); border-bottom: 1px solid var(--line); }
.channels-settings [role=tabpanel] { display: flex; flex-direction: column; gap: var(--settings-group-gap); min-width: 0; }
.channel-tabs { display: flex; gap: var(--settings-space-1); max-width: 100%; overflow-x: auto; margin-bottom: -1px; }
.channel-tabs button { display: inline-flex; flex: none; align-items: center; gap: var(--settings-space-1); min-height: var(--settings-control-height); padding: 0 var(--settings-space-2); border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent; color: var(--muted); font-weight: 500; white-space: nowrap; }
.channel-tabs button:hover, .channel-tabs button[aria-selected=true] { color: var(--ink); }
.channel-tabs button[aria-selected=true] { border-bottom-color: var(--brand); font-weight: 600; }
.channel-filters { display: flex; flex-wrap: wrap; gap: var(--settings-space-1); margin-inline-start: auto; padding: var(--settings-space-1) 0 var(--settings-space-1); }
.channel-filters button { min-height: var(--settings-control-height); padding: 0 var(--settings-space-2); border: 1px solid var(--line); border-radius:var(--settings-radius-control); background: var(--surface); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); }
.channel-filters button:hover { background: var(--panel); }
.channel-filters button[aria-pressed=true] { border-color: var(--brand-border); background: var(--brand-soft); color: var(--brand-ink); }

.channel-entry { margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; }
.channel-entry > summary, .device-row { display: flex; align-items: center;    }
.channel-entry > summary { margin: 0; border: 0; list-style: none; }
.channel-entry > summary::-webkit-details-marker { display: none; }
.channel-entry > summary:hover { background: var(--hover); }
.channel-tabs button:focus-visible, .channel-entry > summary:focus-visible, #groups [role=tabpanel]:focus-visible { outline-offset: -2px; }
.channels-settings .workspace-icon { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.channel-icon { width: 15px; height: 15px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.channel-copy { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.channel-title { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1) var(--settings-space-2); }
.channel-title strong { font-size: var(--settings-font-body);line-height:var(--line-body); font-weight: 550; }
.channel-title .device-id { min-width: 0; font:600 var(--font-control)/var(--line-control) var(--mono-font); }
.channel-meta { display: block; margin-top: var(--settings-space-1); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 400; }
.channel-badge { display: inline-flex; align-items: center; flex: none; gap: var(--settings-space-1); padding: 0; border: 0; background: transparent; color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 450; }
.channel-badge .c1-dot { display: none; }
.channel-status { display: inline-flex; align-items: center; gap: var(--settings-space-2); }
.channel-disclosure { display: flex; align-items: center; flex: none; gap: var(--settings-space-1); color: var(--muted); font-size: var(--settings-font-caption);line-height:var(--line-caption); font-weight: 400; }
.channel-disclosure .channel-icon { transition: transform .14s ease; }
.channel-entry[open] .channel-disclosure .channel-icon { transform: rotate(90deg); }
.channel-hint { display:grid;gap:var(--settings-space-2);padding:14px 0 14px 44px;border-bottom:1px solid var(--line);background:transparent;color:var(--muted);font-size:var(--settings-font-caption);line-height:var(--line-caption);overflow-wrap:anywhere; }
.channel-hint-line { display: flex; align-items: center; flex-wrap: wrap; gap: var(--settings-space-1) var(--settings-space-1); }
.channel-hint code { min-width:0;padding:var(--settings-space-1) var(--settings-space-2);border:0;border-radius:var(--settings-radius-control);background:var(--panel);color:var(--ink);font:var(--font-caption)/var(--line-caption) var(--mono-font); }
.device-row .settings-row-chevron { display: none; }

@media (max-width: 640px) {
  .channel-hint { padding-inline-start: var(--settings-space-4); }
  .channel-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; overflow: visible; }
  .channel-tabs button { min-width: 0; gap: var(--settings-space-1); padding-inline: var(--settings-space-1); white-space: normal; }
}
@media (prefers-reduced-motion: reduce) {
  .channel-disclosure .channel-icon { transition: none; }
}
</style>
<link rel="icon" href="/workbench/icon.svg">
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">${settingsProductRailMarkup({ panel: 'channels', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>消息渠道与设备</h1><p id="workspace"></p></header>
  <div class="settings-content channels-settings">
    ${settingsPageHeader({ title: '消息渠道与设备', subtitle: '连接常用消息渠道，查看已配对的设备。' })}
    <div hidden>
      <p id="channel-overview" aria-live="polite"></p><span id="channel-count">—</span><span id="device-count">—</span><span id="mobile-count">—</span>
    </div>
    <p id="status" role="status" aria-live="polite">正在读取…</p>
    <template id="channel-group-template">${settingsFormGroup({ title: '渠道', meta: '<span class="channel-caption"></span>', body: '<div class="channel-rows"></div>' })}</template>
    <template id="channel-row-template">${settingsLinkRow({ tag: 'summary', label: '渠道', icon: '<span></span>', valueHtml: '', chevron: workspaceIcon('forward') })}</template>
    <template id="device-row-template">${settingsLinkRow({ tag: 'div', label: '设备', className: 'device-row', icon: '<span></span>', valueHtml: '', chevron: '' })}</template>
    <div id="groups" class="settings-form-stack">
      <div class="channel-tab-bar">
        <div class="channel-tabs" role="tablist" aria-label="消息渠道与设备">
          <button id="im-tab" type="button" role="tab" aria-controls="im-panel" aria-selected="true">即时通讯 <span class="channel-badge">7</span></button>
          <button id="mobile-tab" type="button" role="tab" aria-controls="mobile-panel" aria-selected="false" tabindex="-1">手机与语音 <span class="channel-badge">4</span></button>
          <button id="devices-tab" type="button" role="tab" aria-controls="devices-panel" aria-selected="false" tabindex="-1">已配对设备 <span class="channel-badge" id="devices-tab-count">—</span></button>
        </div>
        <div id="im-filters" class="channel-filters" role="group" aria-label="即时通讯配置状态">
          <button type="button" data-filter="all" aria-pressed="true">全部</button>
          <button type="button" data-filter="true" aria-pressed="false">已配置</button>
          <button type="button" data-filter="false" aria-pressed="false">未配置</button>
        </div>
      </div>
      <div id="im-panel" role="tabpanel" aria-labelledby="im-tab" tabindex="0"></div>
      <div id="mobile-panel" role="tabpanel" aria-labelledby="mobile-tab" tabindex="0" hidden></div>
      <div id="devices-panel" role="tabpanel" aria-labelledby="devices-tab" tabindex="0" hidden></div>
    </div>
  </div>
</main>
<script nonce="__CHANNELS_NONCE__">${settingsSidebarScript}
const field = id => document.getElementById(id);
const status = field('status'), groups = field('groups');
const imPanel = field('im-panel'), mobilePanel = field('mobile-panel'), devicesPanel = field('devices-panel');
const tabs = [...groups.querySelectorAll('[role="tab"]')];
const filterBar = field('im-filters');
const filters = [...filterBar.querySelectorAll('button')];
const filterEmpty = element('p', '没有符合当前筛选的即时通讯渠道。', 'settings-list-empty');
const sessionKey = 'kada-channels-hub-session';
let token, selectedFilter = 'all';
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
function section(panel, title, caption) {
  const group = field('channel-group-template').content.firstElementChild.cloneNode(true);
  group.classList.add('channel-group');
  group.querySelector('h3').textContent = title;
  group.querySelector('.channel-caption').textContent = caption;
  panel.append(group);
  return group.querySelector('.channel-rows');
}
function svgIcon(pathData) {
  const namespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(namespace, 'svg');
  icon.setAttribute('class', 'channel-icon');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', pathData);
  icon.append(path);
  return icon;
}
function badge(label, tone, state) {
  const badge = element('span', label, tone ? 'channel-badge ' + tone : 'channel-badge');
  if (state) {
    const dot = element('span', undefined, 'c1-dot');
    dot.dataset.state = state;
    dot.setAttribute('aria-hidden', 'true');
    badge.prepend(dot);
  }
  return badge;
}
function fillRow(row, mark, name, meta, ...badges) {
  const tile = brandIcon(mark);
  const title = element('span', undefined, 'channel-title');
  title.append(name);
  const copy = row.querySelector('.c1-row-copy');
  copy.classList.add('channel-copy');
  copy.replaceChildren(title, element('span', meta, 'channel-meta'));
  row.querySelector('.settings-row-icon').replaceChildren(tile);
  const value = row.querySelector('.settings-row-value');
  value.classList.add('channel-status');
  value.replaceChildren(...badges);
}
function channelRow({ key, mark, name, configured, meta, configKey, guidance, envVars = [], open }) {
  const item = element('details', undefined, 'channel-entry');
  item.dataset.channel = key;
  item.dataset.configured = String(configured);
  item.open = open;
  const row = field('channel-row-template').content.firstElementChild.cloneNode(true);
  const statusBadge = configured ? badge('已配置', 'mint', 'ready') : badge('未配置', '', 'idle');
  fillRow(row, mark, element('strong', name), meta, statusBadge);
  const disclosure = element('span', undefined, 'channel-disclosure');
  const toggleLabel = element('span', open ? '收起' : '配置指引');
  disclosure.append(toggleLabel, svgIcon('m9 18 6-6-6-6'));
  row.querySelector('.settings-row-chevron').replaceChildren(disclosure);
  item.addEventListener('toggle', () => { toggleLabel.textContent = item.open ? '收起' : '配置指引'; });

  const hint = element('div', undefined, 'channel-hint');
  const config = element('div', undefined, 'channel-hint-line');
  if (configKey) config.append(element('span', '配置位置'), element('code', 'config.json → ' + configKey));
  config.append(element('span', guidance));
  hint.append(config);
  if (envVars.length) {
    const variables = element('div', undefined, 'channel-hint-line');
    variables.append(element('span', '环境变量名称'), ...envVars.map(name => element('code', name)));
    hint.append(variables);
  }
  item.append(row, hint);
  return item;
}
function applyFilter() {
  let matches = 0;
  for (const group of imPanel.querySelectorAll('.channel-group')) {
    let visible = 0;
    for (const row of group.querySelectorAll('.channel-entry')) {
      row.hidden = selectedFilter !== 'all' && row.dataset.configured !== selectedFilter;
      if (!row.hidden) visible++;
    }
    group.hidden = visible === 0;
    matches += visible;
  }
  filterEmpty.hidden = matches > 0;
}
function selectTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    field(tab.getAttribute('aria-controls')).hidden = !active;
  }
  filterBar.hidden = selected.id !== 'im-tab';
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});
for (const filter of filters) {
  filter.addEventListener('click', () => {
    selectedFilter = filter.dataset.filter;
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    applyFilter();
  });
}
function render(state) {
  const previousRows = [...groups.querySelectorAll('.channel-entry')];
  const openRows = new Set(previousRows.filter(row => row.open).map(row => row.dataset.channel));
  if (!previousRows.length && state.feishu.configured) openRows.add('feishu');
  imPanel.replaceChildren();
  mobilePanel.replaceChildren();
  devicesPanel.replaceChildren();

  const domesticChannels = [
    ['feishu', 'feishu', '填写 appId、userId、secretEnv、pairingTokenEnv。可选 groups 与 privateChats。'],
    ['dingtalk', 'dingtalk', '填写 appId、userId、secretEnv、pairingTokenEnv。可选 groups 与 privateChats。'],
    ['wecom', 'wecom', '填写 appId、userId、secretEnv、pairingTokenEnv。可选 groups 与 privateChats。'],
  ];
  const internationalChannels = [
    ['telegram', 'telegram', '填写 userId、botTokenEnv、pairingTokenEnv。'],
    ['discord', 'discord', '填写 userId、botTokenEnv、pairingTokenEnv。'],
    ['slack', 'slack', '填写 userId、appTokenEnv、botTokenEnv、pairingTokenEnv。'],
    ['teams', 'teams', '填写 clientId、tenantId、userId、clientSecretEnv、pairingTokenEnv。'],
  ];
  const { remoteWeb, nativeMobile, realtimeVoice, voiceNotes, devices } = state;
  const mobileActive = [remoteWeb, nativeMobile, realtimeVoice, voiceNotes].filter(channel => channel.configured).length;
  const active = mobileActive + [...domesticChannels, ...internationalChannels].filter(([key]) => state[key].configured).length;
  const deviceCount = String(devices.length);
  field('workspace').textContent = state.workspaceName;
  field('workspace').title = state.workspace;
  field('channel-overview').textContent = deviceCount + ' 台已配对设备 · ' + active + ' 个已配置渠道';
  field('channel-count').textContent = String(active);
  field('device-count').textContent = deviceCount;
  field('mobile-count').textContent = String(mobileActive);
  field('devices-tab-count').textContent = deviceCount;

  const imGroups = [
    [section(imPanel, '国内办公渠道', '飞书 · 钉钉 · 企业微信'), domesticChannels],
    [section(imPanel, '国际即时通讯', 'Telegram · Discord · Slack · Teams'), internationalChannels],
  ];
  for (const [group, channels] of imGroups) {
    for (const [key, mark, guidance] of channels) {
      const channel = state[key];
      let meta = '连接后可接收和回复消息';
      if (channel.configured) {
        meta = 'groupCount' in channel
          ? channel.groupCount + ' 个群聊 · ' + channel.privateChatCount + ' 个专属会话'
          : '已载入配置，连接待验证';
      }
      group.append(channelRow({ ...channel, key, mark, meta, guidance, open: openRows.has(key) }));
    }
  }
  imPanel.append(filterEmpty);
  applyFilter();

  const mobile = section(mobilePanel, '手机远程与实时语音', '4 项接入能力');
  mobile.append(
    channelRow({ key: 'remoteWeb', mark: 'remote', name: '手机 Web 远程入口', configured: remoteWeb.configured,
      meta: remoteWeb.configured ? remoteWeb.origin + ' · 推送' + (remoteWeb.pushEnabled ? '已开启' : '未开启') : '连接手机后可远程访问工作台',
      configKey: 'remoteOrigin', guidance: '填写 HTTPS 来源，可选 remotePush。通过 Kada 的设备配对流程授权手机访问。', open: openRows.has('remoteWeb') }),
    channelRow({ key: 'nativeMobile', mark: 'phone', name: '原生移动端', configured: nativeMobile.configured,
      meta: nativeMobile.name || '连接手机 App，接收消息与通知', configKey: 'nativeMobile.name',
      guidance: '可选 discovery、relayOrigin、relayTokenEnv、pushRelayOrigin。使用中继时，将密钥存入 relayTokenEnv 指向的环境变量。', open: openRows.has('nativeMobile') }),
    channelRow({ key: 'realtimeVoice', mark: 'voice',
      name: '实时语音通话', configured: realtimeVoice.configured,
      meta: realtimeVoice.configured ? [realtimeVoice.provider === 'gemini' ? 'Gemini' : 'OpenAI', realtimeVoice.model, realtimeVoice.voice].join(' · ') : '配置后可与助手实时通话',
      configKey: 'realtimeVoice', guidance: '配置 provider、tokenEnv、model、voice、transcribeModel。', envVars: realtimeVoice.envVars, open: openRows.has('realtimeVoice') }),
    channelRow({ key: 'voiceNotes', mark: 'transcript', name: '语音转写', configured: voiceNotes.configured,
      meta: '将收到的语音消息转为文字', guidance: '设置环境变量后，即可在支持语音消息的已配对渠道中使用，无需单独配置 config.json。',
      envVars: ['DASHSCOPE_API_KEY', 'SILICONFLOW_API_KEY'], open: openRows.has('voiceNotes') }),
  );

  const paired = section(devicesPanel, '已配对设备', deviceCount + ' 台设备');
  if (!devices.length) {
    const empty = settingsEmptyState('暂无配对设备', '从 Kada 的设备配对入口连接。');
    paired.append(empty);
  }
  for (const device of devices) {
    const row = field('device-row-template').content.firstElementChild.cloneNode(true);
    const assistantBadge = device.hasAssistantChat ? badge('已关联助手', 'accent') : badge('尚未关联助手');
    fillRow(row, 'devices', element('strong', device.deviceId, 'device-id'), '账户：' + device.accountId, badge('已配对', 'mint', 'ready'), assistantBadge);
    paired.append(row);
  }
}
async function refresh() { render(await request('state')); }

async function open() {
  const ticket = location.hash.slice(1);
  if (ticket) { history.replaceState(null, '', location.pathname); token = (await request('session', 'POST', { ticket })).token; sessionStorage.setItem(sessionKey, token); }
  else token = sessionStorage.getItem(sessionKey);
  if (!token) throw new Error('请从 Kada 设置打开消息渠道与设备。');
  await refresh(); status.textContent = '';
}
open().catch(error => { status.classList.add('error'); status.textContent = error.message; });
</script>
</body>
</html>`;
