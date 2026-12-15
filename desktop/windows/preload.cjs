// Adapted from Suparagent desktop/preload.js, f2ae9d0f5cc40e9acca9133be1b7abe9cb9af4fc (Apache-2.0).
// Kada changes: fixed startup actions and a main-window-only workspace link; no config/API-key IPC.
const { contextBridge, ipcRenderer } = require('electron');
const splashArgument = process.argv.find(value => value.startsWith('--kada-splash-url='));
const splashUrl = splashArgument?.slice('--kada-splash-url='.length);

if (splashUrl && window.top === window && window.location.protocol === 'http:' && window.location.hostname === '127.0.0.1') {
  contextBridge.exposeInMainWorld('kadaWorkbench', {
    requestLink: expectedWorkspace => ipcRenderer.invoke('kada:workbench-link', expectedWorkspace),
  });
}

if (splashUrl && window.location.href === splashUrl && window.top === window) {
  const listeners = new Set();
  let currentState;
  const invoke = channel => ipcRenderer.invoke(channel);
  const bridge = {
    retry: () => invoke('kada:retry'),
    chooseWorkspace: () => invoke('kada:choose-workspace'),
    importConfig: () => invoke('kada:import-config'),
    onState(listener) {
      if (typeof listener !== 'function') throw new TypeError('Expected a state listener');
      listeners.add(listener);
      if (currentState) listener(currentState);
      return () => listeners.delete(listener);
    },
  };
  contextBridge.exposeInMainWorld('kadaDesktop', bridge);
  function render(state) {
    currentState = state;
    document.getElementById('heading').textContent = state.status === 'error' ? '暂时无法连接' : '正在准备你的工作台';
    document.getElementById('message').textContent = state.message;
    document.getElementById('workspace').textContent = state.workspacePath || '默认工作区';
    document.getElementById('configuration').textContent = state.configPath || '桌面默认配置 · ~/.kada';
    const progress = document.getElementById('progress');
    progress.hidden = state.status === 'error';
    progress.value = state.step || 0;
    document.getElementById('retry').hidden = state.status !== 'error';
    document.getElementById('details').hidden = !state.diagnostics;
    document.getElementById('diagnostics').textContent = state.diagnostics || '';
    document.getElementById('error-code').textContent = state.status === 'error' ? state.code || 'BOOT_FAILED' : '本机连接 · 数据保留在你的电脑';
    document.getElementById('startup').setAttribute('aria-busy', String(Boolean(state.busy)));
    for (const button of document.querySelectorAll('button')) button.disabled = Boolean(state.busy);
    for (const listener of listeners) listener(state);
  }
  window.addEventListener('DOMContentLoaded', () => {
    ipcRenderer.on('kada:state', (_event, state) => render(state));
    const action = fn => { void fn().catch(() => render({ ...currentState, status: 'error', busy: false, message: '操作未能完成，请重试。' })); };
    document.getElementById('retry').addEventListener('click', () => action(bridge.retry));
    document.getElementById('choose-workspace').addEventListener('click', () => action(bridge.chooseWorkspace));
    document.getElementById('import-config').addEventListener('click', () => action(bridge.importConfig));
    void invoke('kada:state').then(render).catch(() => render({ status: 'error', message: '桌面连接已断开，请重新启动 Kada。' }));
  }, { once: true });
}
