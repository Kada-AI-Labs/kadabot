// Adapted from Suparagent desktop/src/backend.js, f2ae9d0f5cc40e9acca9133be1b7abe9cb9af4fc (Apache-2.0).
// Kada changes: Node IPC, original daemon ownership, one-time workbench links, memory-only redacted diagnostics.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');

function sanitize(value) {
  return String(value)
    .replace(/(Bearer\s+)[^\s"']+/gi, '$1[redacted]')
    .replace(/(https?:\/\/[^\s#]+)#[^\s]+/gi, '$1#[redacted]')
    .replace(/((?:token|api[_-]?key|secret|password|authorization)\s*[=:]\s*)[^\s,;]+/gi, '$1[redacted]')
    .replace(/[A-Za-z0-9_+/=-]{32,}/g, '[redacted]')
    .replace(/[\x00-\x08\x0b-\x1f\x7f]/g, '');
}

function runtimeLayout(isPackaged, resourcesPath) {
  const runtimeRoot = isPackaged ? path.join(resourcesPath, 'app-runtime') : path.resolve(__dirname, '../..');
  const entry = path.join(runtimeRoot, 'dist', 'desktop-host.js');
  return {
    runtimeRoot,
    node: isPackaged ? path.join(resourcesPath, 'runtime', 'node.exe') : process.env.KADA_NODE_PATH || 'node',
    args: isPackaged || fs.existsSync(entry) ? [entry] : ['--import', 'tsx', path.join(runtimeRoot, 'src', 'desktop-host.ts')],
  };
}

function startBackend({ isPackaged, resourcesPath, configPath, configCwd, workspacePath, onProgress }) {
  const layout = runtimeLayout(isPackaged, resourcesPath);
  const args = [...layout.args];
  if (configPath) args.push('--config', path.resolve(configPath));
  if (configCwd) args.push('--config-cwd', path.resolve(configCwd));
  if (workspacePath) args.push('--workspace', path.resolve(workspacePath));
  const env = { ...process.env, KADA_DESKTOP_DATA_DIR: path.join(os.homedir(), '.kada') };
  delete env.ELECTRON_RUN_AS_NODE;
  delete env.NODE_OPTIONS;
  delete env.NODE_PATH;
  const child = spawn(layout.node, args, { cwd: layout.runtimeRoot, env, shell: false,
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'], windowsHide: true });
  let diagnostics = '';
  let settled = false;
  let closed = false;
  let stopping;
  let mode;
  let requestSequence = 0;
  const pending = new Map();
  const log = line => { diagnostics = (diagnostics + sanitize(line) + '\n').slice(-8192); };
  for (const stream of [child.stdout, child.stderr]) {
    readline.createInterface({ input: stream }).on('line', log);
  }
  let resolveReady, rejectReady, resolveExited;
  const ready = new Promise((resolve, reject) => { resolveReady = resolve; rejectReady = reject; });
  const exited = new Promise(resolve => { resolveExited = resolve; });
  function error(code, message) { return Object.assign(new Error(sanitize(message)), { code, diagnostics }); }
  function rejectPending(reason) {
    for (const item of pending.values()) { clearTimeout(item.timer); item.reject(reason); }
    pending.clear();
  }
  function fail(reason) {
    if (!settled) { settled = true; clearTimeout(startTimer); rejectReady(reason); }
  }
  const startTimer = setTimeout(() => {
    fail(error('BOOT_FAILED', '后台启动超时，请检查配置后重试。'));
    void stop();
  }, 120_000);

  child.on('message', message => {
    if (!message || message.protocol !== 1) return;
    if (message.type === 'progress') { onProgress?.(message.stage); return; }
    if (message.type === 'ready' && !settled && ['managed', 'attached'].includes(message.mode)) {
      try {
        const parsed = new URL(message.origin);
        if (parsed.protocol !== 'http:' || parsed.hostname !== '127.0.0.1' || parsed.origin !== message.origin || !/^\/workbench\?open#[A-Za-z0-9_-]{43}$/.test(message.url)) throw new Error();
      } catch { fail(error('INCOMPATIBLE_DAEMON', '后台返回了不受信任的工作台地址。')); void stop(); return; }
      mode = message.mode;
      settled = true;
      clearTimeout(startTimer);
      resolveReady({ mode, origin: message.origin, url: message.url });
      return;
    }
    if (message.type === 'error') {
      const reason = error(['PORT_IN_USE', 'INCOMPATIBLE_DAEMON', 'BOOT_FAILED'].includes(message.code) ? message.code : 'BOOT_FAILED', message.message);
      const item = pending.get(message.requestId);
      if (item) { clearTimeout(item.timer); pending.delete(message.requestId); item.reject(reason); }
      else if (!settled) { fail(reason); void stop(); }
      else log(reason.message);
    }
    if (message.type === 'link') {
      const item = pending.get(message.requestId);
      if (!item) return;
      clearTimeout(item.timer);
      pending.delete(message.requestId);
      if (typeof message.url === 'string' && /^\/workbench\?open#[A-Za-z0-9_-]{43}$/.test(message.url)) item.resolve({ url: message.url });
      else item.reject(error('INCOMPATIBLE_DAEMON', '后台返回了无效的工作台链接。'));
    }
  });
  child.once('error', cause => {
    const reason = error('BOOT_FAILED', `无法启动 Node 24 后台（${cause.code || 'SPAWN_FAILED'}）。请检查安装文件或 KADA_NODE_PATH。`);
    log(reason.message);
    fail(reason);
    rejectPending(reason);
    closed = true;
    resolveExited({ code: null });
  });
  child.once('exit', (code, signal) => {
    closed = true;
    const reason = error('BOOT_FAILED', `后台已退出（${code ?? signal ?? 'unknown'}）。请重新连接。`);
    fail(reason);
    rejectPending(reason);
    resolveExited({ code, signal });
  });
  child.on('disconnect', () => rejectPending(error('BOOT_FAILED', '桌面后台连接已断开，请重新连接。')));
  ready.catch(() => {});

  function stop() {
    stopping ??= (async () => {
      if (closed) return exited;
      rejectPending(error('BOOT_FAILED', '后台正在停止。'));
      const timer = setTimeout(() => {
        if (closed || !child.pid) return;
        // Only the Node process created above is a kill target; an attached daemon is never targeted.
        if (mode === 'attached' || process.platform !== 'win32') { child.kill(); return; }
        const killer = spawn(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'taskkill.exe'),
          ['/PID', String(child.pid), '/T', '/F'], { shell: false, windowsHide: true, stdio: 'ignore' });
        killer.on('error', () => { if (!closed) child.kill(); });
        killer.once('exit', code => { if (code !== 0 && !closed) child.kill(); });
      }, 25_000);
      if (child.connected) child.send({ type: 'shutdown' }, cause => { if (cause && !closed) child.disconnect(); });
      try { return await exited; } finally { clearTimeout(timer); }
    })();
    return stopping;
  }

  async function mintLink(workspace) {
    await ready;
    if (stopping || closed || !child.connected) throw error('BOOT_FAILED', '后台连接已断开，请重新连接。');
    const requestId = String(++requestSequence);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(requestId); reject(error('BOOT_FAILED', '打开工作台超时，请重试。')); }, 40_000);
      pending.set(requestId, { resolve, reject, timer });
      child.send({ type: 'mint-link', requestId, ...(workspace ? { workspace } : {}) }, cause => {
        if (!cause) return;
        const item = pending.get(requestId);
        if (item) { clearTimeout(timer); pending.delete(requestId); reject(error('BOOT_FAILED', '无法连接桌面后台。')); }
      });
    });
  }
  return { ready, exited, stop, mintLink, diagnostics: () => diagnostics };
}

module.exports = { startBackend, runtimeLayout, sanitize };
