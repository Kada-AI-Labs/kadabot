import { kadaWebTheme } from './web-theme.js';
import { settingsSidebarScript, workspaceSettingsStyle } from './workspace-settings.js';
import { settingsProductRailMarkup } from './workbench-product-shell.js';

// Reuses Kada's Sequoia shell, adapted from Amuse AppShell @ a71da98873f0 (Apache-2.0).
// Grouped hairline rows and expandable setup guidance follow rakazo@e64d732 (Apache-2.0),
// apps/web/src/pages/settings/MessagingSettingsPanel.tsx and apps/web/src/components/settings/SettingsRows.tsx.
// Paired device rows and badges follow OpenMausBot@3aec210 (Apache-2.0),
// src/components/PairedPhones.tsx and src/components/SettingsPrimitives.tsx.
// Device hierarchy and empty state follow Codync@9dae3e2 (Apache-2.0),
// apps/desktop/src/renderer/views/settings/AuthorizedDevicesSection.tsx.
// Underline tabs and the KPI strip follow suparagent@f2ae9d0 (Apache-2.0), frontend/components/chat/TeamPanel.tsx.
export const channelsHubPage = String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>消息渠道与设备 · Kada</title>
<style>
${kadaWebTheme}
${workspaceSettingsStyle}
.settings-shell .settings-window { min-width: 0; background: var(--inspector-bg, #f7f8fa); }
.settings-management .kada-titlebar #workspace { max-width: min(240px, 45vw); }
.channels-settings { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 14px; font-size: 13.5px; }
.channels-settings .settings-page-head { gap: 12px; margin: 0; }
.channels-settings .settings-subtitle { margin-top: 3px; font-size: 12.5px; }
.channels-settings #refresh { min-height: 31px; padding: 0 11px; border: 1px solid var(--control-line, rgba(15, 23, 42, .14)); border-radius: 8px; background: var(--surface, #fff); font-size: 12.5px; font-weight: 500; }
.channels-settings #refresh:hover:not(:disabled) { background: var(--panel, #f3f5f8); }

.channel-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.channel-kpis .c1-surface { padding: 11px 14px; border-radius: 11px; }
.channel-kpi-label { display: block; color: var(--muted, #556274); font-size: 11.5px; }
.channel-kpi-value { display: block; margin-top: 2px; font-size: 18px; line-height: 1.25; font-weight: 650; }
.channel-kpi-value small { color: var(--muted, #556274); font-size: 12px; font-weight: 500; }
.channels-settings #status:not(:empty) { margin: 0; padding: 8px 12px; border-color: var(--brand-border, rgba(112, 64, 191, .24)); border-radius: 9px; background: var(--brand-soft, rgba(112, 64, 191, .09)); color: var(--brand-ink, #572da6); font-size: 12px; overflow-wrap: anywhere; }
.channels-settings #status.error { border-color: color-mix(in srgb, var(--error, #b42318) 24%, transparent); background: var(--error-bg, #feecec); color: var(--error, #b42318); }

#groups { border-radius: 12px; }
.channel-tab-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 0 10px; padding: 6px 16px 0; border-bottom: 1px solid var(--line); }
.channel-tabs { display: flex; gap: 4px; max-width: 100%; overflow-x: auto; margin-bottom: -1px; }
.channel-tabs button { display: inline-flex; flex: none; align-items: center; gap: 6px; min-height: 38px; padding: 0 10px; border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent; color: var(--muted, #556274); font-weight: 500; white-space: nowrap; }
.channel-tabs button:hover, .channel-tabs button[aria-selected=true] { color: var(--ink, #17202e); }
.channel-tabs button[aria-selected=true] { border-bottom-color: var(--brand, #7040bf); font-weight: 600; }
.channel-filters { display: flex; flex-wrap: wrap; gap: 5px; margin-inline-start: auto; padding: 3px 0 6px; }
.channel-filters button { min-height: 25px; padding: 0 9px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface, #fff); color: var(--muted, #556274); font-size: 11.5px; }
.channel-filters button:hover { background: var(--panel, #f3f5f8); }
.channel-filters button[aria-pressed=true], .channel-tile.ready, .channel-badge.accent { border-color: var(--brand-border, rgba(112, 64, 191, .24)); background: var(--brand-soft, rgba(112, 64, 191, .09)); color: var(--brand-ink, #572da6); }

.channel-group-head { display: flex; justify-content: space-between; gap: 4px 12px; flex-wrap: wrap; padding: 9px 16px; border-bottom: 1px solid var(--line); background: var(--inspector-bg, #f7f8fa); color: var(--muted, #556274); font-size: 11.5px; }
.channel-group-head h3 { margin: 0; color: inherit; font-size: inherit; line-height: inherit; letter-spacing: .02em; }
.channel-group:not([hidden]) ~ .channel-group:not([hidden]) { border-top: 1px solid var(--line); }
.channel-entry { margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; }
.channel-entry:not([hidden]) ~ .channel-entry:not([hidden]), .device-row + .device-row { border-top: 1px solid var(--line); }
.channel-entry > summary, .device-row { display: flex; align-items: center; gap: 11px; min-height: 54px; padding: 11px 16px; }
.channel-entry > summary { margin: 0; border: 0; list-style: none; }
.channel-entry > summary::-webkit-details-marker { display: none; }
.channel-entry > summary:hover { background: var(--hover, rgba(15, 23, 42, .036)); }
.channel-tabs button:focus-visible, .channel-entry > summary:focus-visible, #groups [role=tabpanel]:focus-visible { outline-offset: -2px; }
.channel-tile { display: inline-grid; place-items: center; flex: none; width: 32px; height: 32px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel, #f3f5f8); color: var(--muted, #556274); font-weight: 650; }
.channel-icon { width: 15px; height: 15px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.channel-copy { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.channel-title { display: flex; align-items: center; flex-wrap: wrap; gap: 3px 7px; }
.channel-title strong { font-size: 13.5px; font-weight: 550; }
.channel-title .device-id { min-width: 0; font: 600 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.channel-meta { display: block; margin-top: 1px; color: var(--muted, #556274); font-size: 12px; font-weight: 400; }
.channel-badge { display: inline-flex; align-items: center; flex: none; gap: 5px; min-height: 19px; padding: 0 7px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel, #f3f5f8); color: var(--muted, #556274); font-size: 11px; font-weight: 550; }
.channel-badge.mint { border-color: color-mix(in srgb, var(--mint-ink, #0f764b) 20%, transparent); background: var(--mint-bg, #e7f8ef); color: var(--mint-ink, #0f764b); }
.channel-disclosure { display: flex; align-items: center; flex: none; gap: 6px; color: var(--muted, #556274); font-size: 12px; font-weight: 400; }
.channel-disclosure .channel-icon { transition: transform .14s ease; }
.channel-entry[open] .channel-disclosure .channel-icon { transform: rotate(90deg); }
.channel-hint { display: grid; gap: 7px; padding: 11px 16px 13px 59px; border-top: 1px solid var(--line); background: var(--inspector-bg, #f7f8fa); color: var(--muted, #556274); font-size: 12px; overflow-wrap: anywhere; }
.channel-hint-line { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 6px; }
.channel-hint code { min-width: 0; padding: 1px 7px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface, #fff); color: var(--ink, #17202e); font: 11.5px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#groups .settings-empty { min-height: 132px; padding: 24px 16px; }

@media (max-width: 640px) {
  .channel-kpis { grid-template-columns: minmax(0, 1fr); }
  .channel-hint { padding-inline-start: 16px; }
  .channel-tabs button { padding-inline: 7px; }
}
@media (prefers-reduced-motion: reduce) {
  .channel-disclosure .channel-icon { transition: none; }
}
</style>
</head>
<body class="kada-desktop kada-controls light-workspace product-ui workspace-settings settings-shell settings-management">${settingsProductRailMarkup({ panel: 'channels', active: 'settings' })}
<main class="kada-window settings-window">
  <header class="kada-titlebar"><a class="settings-back" href="/workbench?view=settings">← 返回设置</a><h1>消息渠道与设备</h1><p id="workspace"></p></header>
  <div class="settings-content channels-settings">
    <header class="settings-page-head">
      <div><h2>消息渠道与设备</h2><p id="channel-overview" class="settings-subtitle" aria-live="polite"></p></div>
      <button id="refresh" type="button" disabled>刷新</button>
    </header>
    <div class="channel-kpis" role="group" aria-label="消息渠道与设备概览">
      <div class="c1-surface"><span class="channel-kpi-label">已配置渠道</span><strong class="channel-kpi-value"><span id="channel-count">—</span> <small>/ 11</small></strong></div>
      <div class="c1-surface"><span class="channel-kpi-label">已配对设备</span><strong class="channel-kpi-value" id="device-count">—</strong></div>
      <div class="c1-surface"><span class="channel-kpi-label">手机远程与语音</span><strong class="channel-kpi-value"><span id="mobile-count">—</span> <small>/ 4</small></strong></div>
    </div>
    <p id="status" role="status" aria-live="polite">正在读取…</p>
    <div id="groups" class="c1-surface">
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
const phoneIcon = 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM12 17h.01';
const sessionKey = 'kada-channels-hub-session';
let token, busy = true, selectedFilter = 'all';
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
  const group = element('section', undefined, 'channel-group');
  const head = element('div', undefined, 'channel-group-head');
  head.append(element('h3', title), element('span', caption));
  group.append(head);
  panel.append(group);
  return group;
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
function fillRow(row, mark, name, meta, ready, ...badges) {
  const tile = element('span', undefined, ready ? 'channel-tile ready' : 'channel-tile');
  tile.setAttribute('aria-hidden', 'true');
  if (typeof mark === 'string') tile.textContent = mark;
  else tile.append(mark);
  const title = element('span', undefined, 'channel-title');
  title.append(name, ...badges);
  const copy = element('span', undefined, 'channel-copy');
  copy.append(title, element('span', meta, 'channel-meta'));
  row.append(tile, copy);
}
function channelRow({ key, mark, name, configured, meta, configKey, guidance, envVars = [], open }) {
  const item = element('details', undefined, 'channel-entry');
  item.dataset.channel = key;
  item.dataset.configured = String(configured);
  item.open = open;
  const row = element('summary');
  const statusBadge = configured ? badge('已载入配置', 'mint', 'ready') : badge('未配置', '', 'idle');
  fillRow(row, mark, element('strong', name), meta, configured, statusBadge);
  const disclosure = element('span', undefined, 'channel-disclosure');
  const toggleLabel = element('span', open ? '收起' : '配置指引');
  disclosure.append(toggleLabel, svgIcon('m9 18 6-6-6-6'));
  row.append(disclosure);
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
    ['feishu', '飞', '填写 appId、userId、secretEnv、pairingTokenEnv。可选 groups 与 privateChats。'],
    ['dingtalk', '钉', '填写 appId、userId、secretEnv、pairingTokenEnv。可选 groups 与 privateChats。'],
    ['wecom', '企', '填写 appId、userId、secretEnv、pairingTokenEnv。可选 groups 与 privateChats。'],
  ];
  const internationalChannels = [
    ['telegram', 'T', '填写 userId、botTokenEnv、pairingTokenEnv。'],
    ['discord', 'D', '填写 userId、botTokenEnv、pairingTokenEnv。'],
    ['slack', 'S', '填写 userId、appTokenEnv、botTokenEnv、pairingTokenEnv。'],
    ['teams', 'M', '填写 clientId、tenantId、userId、clientSecretEnv、pairingTokenEnv。'],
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
      let meta = 'config.json → ' + channel.configKey;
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
    channelRow({ key: 'remoteWeb', mark: svgIcon('M7 17 17 7M7 7h10v10'), name: '手机 Web 远程入口', configured: remoteWeb.configured,
      meta: remoteWeb.configured ? remoteWeb.origin + ' · 推送' + (remoteWeb.pushEnabled ? '已开启' : '未开启') : 'config.json → remoteOrigin',
      configKey: 'remoteOrigin', guidance: '填写 HTTPS 来源，可选 remotePush。通过 Kada 的设备配对流程授权手机访问。', open: openRows.has('remoteWeb') }),
    channelRow({ key: 'nativeMobile', mark: svgIcon(phoneIcon), name: '原生移动端', configured: nativeMobile.configured,
      meta: nativeMobile.name || 'config.json → nativeMobile', configKey: 'nativeMobile.name',
      guidance: '可选 discovery、relayOrigin、relayTokenEnv、pushRelayOrigin。使用中继时，将密钥存入 relayTokenEnv 指向的环境变量。', open: openRows.has('nativeMobile') }),
    channelRow({ key: 'realtimeVoice', mark: svgIcon('M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3'),
      name: '实时语音通话', configured: realtimeVoice.configured,
      meta: realtimeVoice.configured ? [realtimeVoice.provider === 'gemini' ? 'Gemini' : 'OpenAI', realtimeVoice.model, realtimeVoice.voice].join(' · ') : 'config.json → realtimeVoice',
      configKey: 'realtimeVoice', guidance: '配置 provider、tokenEnv、model、voice、transcribeModel。', envVars: realtimeVoice.envVars, open: openRows.has('realtimeVoice') }),
    channelRow({ key: 'voiceNotes', mark: svgIcon('M4 12h2M9 7v10M14 5v14M19 9v6'), name: '语音转写', configured: voiceNotes.configured,
      meta: '环境变量 SILICONFLOW_API_KEY', guidance: '设置环境变量后，即可在支持语音消息的已配对渠道中使用，无需单独配置 config.json。',
      envVars: ['SILICONFLOW_API_KEY'], open: openRows.has('voiceNotes') }),
  );

  const paired = section(devicesPanel, '已配对设备', deviceCount + ' 台设备');
  if (!devices.length) {
    const empty = element('div', undefined, 'settings-empty');
    empty.append(element('strong', '暂无配对设备'), element('p', '从 Kada 的设备配对入口连接。'));
    paired.append(empty);
  }
  for (const device of devices) {
    const row = element('div', undefined, 'device-row');
    const assistantBadge = device.hasAssistantChat ? badge('已关联助手', 'accent') : badge('尚未关联助手');
    fillRow(row, svgIcon(phoneIcon), element('strong', device.deviceId, 'device-id'), '账户：' + device.accountId, true, badge('已配对', 'mint', 'ready'), assistantBadge);
    paired.append(row);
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
