// Adapted from Suparagent desktop/main.js, f2ae9d0f5cc40e9acca9133be1b7abe9cb9af4fc (Apache-2.0).
// Kada changes: existing Node/Pi service, one-time links, tray lifecycle and local-splash-only desktop IPC.
const { app, BrowserWindow, Menu, Tray, nativeImage, nativeTheme, dialog, ipcMain, session, shell, screen } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { startBackend, sanitize } = require('./backend.cjs');
const { sameOrigin, isSplash, lockDown } = require('./origin.cjs');
const { createSystemTray } = require('./tray.cjs');
const { acquireSingleInstance, activateExistingWindow } = require('./single-instance.cjs');

app.setName('Kada');
app.setPath('userData', path.join(app.getPath('appData'), 'Kada'));
app.setAppUserModelId('com.kada.desktop');
const splashPath = path.join(__dirname, 'splash.html');
const splashUrl = pathToFileURL(splashPath).href;
const icoPath = path.join(__dirname, 'icon.ico');
const iconPath = fs.existsSync(icoPath) ? icoPath : path.join(__dirname, 'icon.png');
const settingsPath = path.join(app.getPath('userData'), 'desktop-settings.json');
const children = new Set();
const gestures = new WeakMap();
let window;
let tray;
let backend;
let origin = null;
let quitting = false;
let shutdown;
let operation = Promise.resolve();
let settings = {};
let settingsError;
let state = { status: 'loading', step: 0, busy: true, message: '正在读取桌面设置…' };

function argument(name) {
  const index = process.argv.indexOf('--' + name);
  if (index >= 0) {
    if (!process.argv[index + 1] || process.argv[index + 1].startsWith('--')) throw new Error('缺少 --' + name + ' 参数。');
    return process.argv[index + 1];
  }
  return process.argv.find(value => value.startsWith('--' + name + '='))?.slice(name.length + 3);
}

function loadSettings() {
  let saved = {};
  try {
    saved = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error();
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error('无法读取 desktop-settings.json。请修复该文件后重启；原设置未被覆盖。');
  }
  settings = {};
  for (const key of ['configPath', 'configCwd', 'workspacePath']) {
    if (saved[key] !== undefined && (typeof saved[key] !== 'string' || !path.isAbsolute(saved[key]) || saved[key].includes('\0'))) throw new Error('桌面设置中的目录无效，请修复 desktop-settings.json 后重启。');
    if (saved[key]) settings[key] = saved[key];
  }
  if (saved.windowBounds && ['width', 'height', 'x', 'y'].every(key => Number.isSafeInteger(saved.windowBounds[key]))) settings.windowBounds = saved.windowBounds;
  settings.trayNoticeShown = saved.trayNoticeShown === true;
  const config = argument('config'), cwd = argument('config-cwd'), workspace = argument('workspace');
  if (config) settings.configPath = path.resolve(config);
  if (cwd || config) settings.configCwd = path.resolve(cwd || path.dirname(settings.configPath));
  settings.configCwd ||= settings.configPath ? path.dirname(settings.configPath) : app.isPackaged ? os.homedir() : path.resolve(__dirname, '../..');
  if (workspace) settings.workspacePath = path.resolve(workspace);
  // Pin a discovered legacy configuration so later launches retain its cwd-relative data directory.
  if (!settings.configPath && fs.existsSync(path.join(settings.configCwd, 'harness.config.json'))) settings.configPath = path.join(settings.configCwd, 'harness.config.json');
}

function saveSettings() {
  if (settingsError) throw settingsError;
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  const temporary = settingsPath + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(settings, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(temporary, settingsPath);
}

function updateState(next) {
  state = { ...state, ...next, workspacePath: settings.workspacePath, configPath: settings.configPath };
  if (window && !window.isDestroyed() && isSplash(window.webContents.getURL(), splashPath)) window.webContents.send('kada:state', state);
}

async function showSplash(next) {
  updateState(next);
  if (!window || window.isDestroyed()) return;
  if (!isSplash(window.webContents.getURL(), splashPath)) await window.loadFile(splashPath);
  updateState({});
}

async function showError(error, diagnostics = '') {
  await showSplash({ status: 'error', step: 0, code: ['PORT_IN_USE', 'INCOMPATIBLE_DAEMON'].includes(error.code) ? error.code : 'BOOT_FAILED',
    message: sanitize(error.message || '操作未完成，请重新连接。'), diagnostics: sanitize(diagnostics || error.diagnostics || '') });
  tray?.show();
}

function runAction(action) {
  const next = operation.then(async () => {
    if (quitting) return;
    updateState({ busy: true });
    try { if (settingsError) throw settingsError; await action(); }
    catch (error) { await showError(error); }
    finally { updateState({ busy: false }); }
  });
  operation = next.catch(() => {});
  return operation;
}

function preferences(withSplash) {
  return { sandbox: true, contextIsolation: true, nodeIntegration: false, nodeIntegrationInSubFrames: false,
    nodeIntegrationInWorker: false, webSecurity: true, allowRunningInsecureContent: false, webviewTag: false, session: session.defaultSession,
    preload: path.join(__dirname, 'preload.cjs'), additionalArguments: withSplash ? ['--kada-splash-url=' + splashUrl] : [] };
}

function titleBarOverlayOptions() {
  return { height: 52, color: '#00000000', symbolColor: nativeTheme.shouldUseDarkColors ? '#edf0f7' : '#17202e' };
}

function windowBackgroundColor() {
  return nativeTheme.shouldUseDarkColors ? '#0f1118' : '#eef2f7';
}

function guard(contents, allowSplash = false) {
  lockDown(contents, { getOrigin: () => origin, splashPath, allowSplash,
    openExternal: url => { void shell.openExternal(url).catch(() => runAction(() => showError(new Error('无法打开外部浏览器，请检查系统默认浏览器设置。')))); },
    openChild: options => {
      // Keep Windows child windows within the draggable desktop layout.
      const child = new BrowserWindow({ ...options, parent: window, width: 1080, height: 800, minWidth: process.platform === 'win32' ? 681 : 640, minHeight: 480,
        ...(process.platform === 'win32' ? { titleBarStyle: 'hidden', titleBarOverlay: titleBarOverlayOptions() } : {}),
        show: false, backgroundColor: windowBackgroundColor(), icon: iconPath, autoHideMenuBar: true, webPreferences: { ...options.webPreferences, ...preferences(false) } });
      children.add(child);
      child.setMenu(null);
      guard(child.webContents);
      child.once('ready-to-show', () => child.show());
      child.on('closed', () => children.delete(child));
      return child.webContents;
    } });
  if (process.platform === 'win32') {
    contents.on('dom-ready', async () => {
      if (contents.isDestroyed()) return;
      // User-origin !important beats document :root defaults without relaxing page CSP.
      try { await contents.insertCSS(':root { --desktop-controls-inset: 144px !important; }', { cssOrigin: 'user' }); } catch {}
    });
  }
  contents.on('before-input-event', (_event, input) => { if (input.type === 'keyDown') gestures.set(contents, Date.now()); });
  contents.on('before-mouse-event', (_event, input) => { if (input.type === 'mouseDown') gestures.set(contents, Date.now()); });
  contents.on('did-navigate', () => gestures.delete(contents));
  contents.on('will-prevent-unload', event => { if (quitting) event.preventDefault(); });
}

function trustedMedia(contents, requestingOrigin, details) {
  return contents && !contents.isDestroyed() && origin && sameOrigin(contents.getURL(), origin) && sameOrigin(requestingOrigin, origin) &&
    details.isMainFrame !== false && (!details.requestingUrl || sameOrigin(details.requestingUrl, origin)) && Date.now() - (gestures.get(contents) || 0) <= 5000;
}

function installPermissions() {
  session.defaultSession.setPermissionCheckHandler((contents, permission, requestingOrigin, details) =>
    permission === 'media' && details.mediaType === 'audio' && Boolean(trustedMedia(contents, requestingOrigin, details)));
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    const audioOnly = details.mediaTypes?.length > 0 && details.mediaTypes.every(type => type === 'audio');
    callback(permission === 'media' && audioOnly && Boolean(trustedMedia(contents, details.requestingUrl, details)));
  });
}

function closeChildren() { for (const child of children) child.destroy(); children.clear(); }

async function connect(restart = false) {
  if (!settings.workspacePath) {
    const workspace = path.join(os.homedir(), 'Kada');
    fs.mkdirSync(workspace, { recursive: true });
    settings.workspacePath = workspace;
  }
  closeChildren();
  origin = null;
  await showSplash({ status: 'loading', step: 1, message: restart ? '正在重新连接本机后台…' : '正在连接本机后台…', diagnostics: '', code: undefined });
  if (restart && backend) {
    const previous = backend;
    backend = null;
    try { await session.defaultSession.closeAllConnections(); }
    finally { await previous.stop(); }
  }
  let result;
  if (!backend) {
    const launched = startBackend({ isPackaged: app.isPackaged, resourcesPath: process.resourcesPath, ...settings,
      onProgress: stage => {
        const stages = { config: [1, '正在读取配置与项目目录…'], connecting: [2, '正在查找兼容的本机后台…'], starting: [3, '正在启动 Kada 后台，恢复原任务…'] };
        if (stages[stage]) updateState({ step: stages[stage][0], message: stages[stage][1] });
      } });
    backend = launched;
    launched.exited.then(info => {
      if (backend !== launched || quitting) return;
      backend = null;
      const wasConnected = origin !== null;
      origin = null;
      tray?.setMode(undefined);
      if (wasConnected) void runAction(() => { closeChildren(); return showError(new Error(`桌面后台已退出（${info.code ?? info.signal ?? 'unknown'}），请重新连接。`), launched.diagnostics()); });
    });
    result = await launched.ready;
  } else {
    const ready = await backend.ready;
    result = { ...ready, ...await backend.mintLink(settings.workspacePath) };
  }
  if (quitting) return;
  origin = result.origin;
  tray?.setMode(result.mode);
  updateState({ step: 4, message: result.mode === 'attached' ? '已连接原有服务，正在打开工作台…' : '后台已启动，正在打开工作台…' });
  saveSettings();
  // This address contains only a single-use, two-minute ticket. Never persist or log it.
  try { await window.loadURL(origin + result.url); }
  catch { throw new Error('工作台页面未能打开，请重新连接。'); }
  tray?.show();
}

async function chooseWorkspace() {
  const result = await dialog.showOpenDialog(window, { title: '选择 Kada 项目目录', defaultPath: settings.workspacePath, properties: ['openDirectory'] });
  if (result.canceled || !result.filePaths[0]) return;
  settings.workspacePath = result.filePaths[0];
  saveSettings();
  await connect();
}

async function importConfig() {
  const file = await dialog.showOpenDialog(window, { title: '导入已有 Kada 配置（不会移动数据）', defaultPath: settings.configPath || os.homedir(),
    properties: ['openFile'], filters: [{ name: 'Kada 配置 · harness.config.json', extensions: ['json'] }] });
  if (file.canceled || !file.filePaths[0]) return;
  const configPath = file.filePaths[0];
  const directory = await dialog.showOpenDialog(window, { title: '选择原先运行 Kada 的目录',
    message: '相对 dataDir、.harness 和 .env 将继续从此目录读取。请选择原先启动 Kada 的目录。',
    defaultPath: path.dirname(configPath), properties: ['openDirectory'] });
  if (directory.canceled || !directory.filePaths[0]) return;
  settings.configPath = configPath;
  settings.configCwd = directory.filePaths[0];
  saveSettings();
  await connect(true);
}

function quit() {
  shutdown ??= (async () => {
    quitting = true;
    closeChildren();
    if (window && !window.isDestroyed() && !settingsError) {
      settings.windowBounds = window.isMaximized() ? window.getNormalBounds() : window.getBounds();
      try { saveSettings(); }
      catch { dialog.showErrorBox('无法保存桌面设置', '本次窗口位置未保存；原设置文件仍保留。'); }
    }
    window?.destroy();
    try { await session.defaultSession.closeAllConnections(); }
    finally {
      try { await backend?.stop(); }
      finally { tray?.destroy(); app.exit(0); }
    }
  })();
  return shutdown;
}

function registerIpc() {
  const trusted = event => window && !window.isDestroyed() && event.sender === window.webContents && event.senderFrame === window.webContents.mainFrame && isSplash(event.senderFrame.url, splashPath);
  const handle = (channel, action) => ipcMain.handle(channel, event => {
    if (!trusted(event)) throw new Error('Desktop actions are available only on the local startup page.');
    return action();
  });
  handle('kada:state', () => state);
  handle('kada:retry', () => runAction(() => connect(true)));
  handle('kada:choose-workspace', () => runAction(chooseWorkspace));
  handle('kada:import-config', () => runAction(importConfig));
  const workspacePages = new Set(['/workbench', '/workboard', '/project-mcp', '/project-assistants', '/daily-budget', '/project-model', '/memory-management', '/mcp-connections', '/remote/model-login', '/assistant-teams', '/browser-logins', '/skills-catalog', '/template-installs', '/saved-pages', '/channels', '/organization-manager', '/computer-work', '/cloud-computers', '/app-subscriptions', '/gmail-watches', '/calendar-watches', '/teaching']);
  ipcMain.handle('kada:workbench-link', async (event, expectedWorkspace) => {
    if (!window || window.isDestroyed() || event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame || !origin || !sameOrigin(event.senderFrame.url, origin) || !workspacePages.has(new URL(event.senderFrame.url).pathname)) {
      throw new Error('工作区连接仅用于当前 Kada 主窗口。');
    }
    if (expectedWorkspace !== undefined && (typeof expectedWorkspace !== 'string' || !path.isAbsolute(expectedWorkspace) || expectedWorkspace.includes('\0') || path.relative(fs.realpathSync(settings.workspacePath), expectedWorkspace) !== '')) {
      throw new Error('当前工作区与桌面目录不一致，连接未切换。');
    }
    if (!backend || quitting) throw new Error('本机后台尚未就绪。');
    const service = backend, localOrigin = origin;
    const link = await service.mintLink(settings.workspacePath);
    if (backend !== service || origin !== localOrigin) throw new Error('本机后台连接已变化。');
    // Only the native-selected workspace's short-lived link crosses this bridge.
    return { url: localOrigin + link.url };
  });
}

if (acquireSingleInstance(app, () => [window])) {
  app.on('before-quit', event => { event.preventDefault(); void quit(); });
  app.on('window-all-closed', () => {});
  app.on('activate', () => activateExistingWindow([window]));
  app.whenReady().then(async () => {
    try { loadSettings(); } catch (error) { settingsError = error; }
    const saved = settings.windowBounds;
    const bounds = saved && saved.width >= 960 && saved.height >= 680 ? saved : { width: 1280, height: 860 };
    const visible = saved && screen.getAllDisplays().some(display => saved.x < display.workArea.x + display.workArea.width && saved.x + saved.width > display.workArea.x && saved.y < display.workArea.y + display.workArea.height && saved.y + saved.height > display.workArea.y);
    window = new BrowserWindow({ ...bounds, ...(!visible ? { x: undefined, y: undefined } : {}), minWidth: 960, minHeight: 680,
      ...(process.platform === 'win32' ? { titleBarStyle: 'hidden', titleBarOverlay: titleBarOverlayOptions() } : {}),
      title: 'Kada', backgroundColor: windowBackgroundColor(), icon: iconPath, show: false, autoHideMenuBar: true, webPreferences: preferences(true) });
    window.setMenu(null);
    nativeTheme.on('updated', () => {
      for (const win of [window, ...children]) {
        if (win.isDestroyed()) continue;
        win.setBackgroundColor(windowBackgroundColor());
        if (process.platform === 'win32' && typeof win.setTitleBarOverlay === 'function') win.setTitleBarOverlay(titleBarOverlayOptions());
      }
    });
    guard(window.webContents, true);
    installPermissions();
    registerIpc();
    window.once('ready-to-show', () => window.show());
    window.on('close', event => {
      if (quitting) return;
      if (!tray) { event.preventDefault(); void quit(); return; }
      event.preventDefault();
      const bounds = window.isMaximized() ? window.getNormalBounds() : window.getBounds();
      settings.windowBounds = bounds;
      tray.hide(window);
      if (!settings.trayNoticeShown) { settings.trayNoticeShown = true; tray.notice(); }
      try { saveSettings(); } catch (error) { tray.show(); void runAction(() => showError(error)); }
    });
    window.on('resize', () => { if (!window.isMaximized() && !window.isMinimized()) settings.windowBounds = window.getBounds(); });
    window.on('move', () => { if (!window.isMaximized() && !window.isMinimized()) settings.windowBounds = window.getBounds(); });
    window.webContents.on('render-process-gone', () => { if (!quitting) void runAction(() => showError(new Error('工作台页面已退出，请重新连接。'))); });
    await window.loadFile(splashPath);
    try {
      tray = createSystemTray({ Tray, Menu, nativeImage, iconPath, getWindow: () => window,
        onOpen: () => { if (origin && sameOrigin(window.webContents.getURL(), origin)) tray.show(); else void runAction(() => connect()); },
        onReconnect: () => { void runAction(() => connect(true)); }, onChooseWorkspace: () => { void runAction(chooseWorkspace); },
        onImportConfig: () => { void runAction(importConfig); }, onQuit: () => { void quit(); } });
    } catch {
      settingsError ||= new Error('Kada 托盘图标无法加载，请修复安装文件后重启。');
    }
    await runAction(() => connect());
  }).catch(() => {
    dialog.showErrorBox('Kada 启动失败', '无法创建桌面窗口，请检查安装文件与桌面设置后重试。');
    void quit();
  });
}
