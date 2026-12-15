import { mkdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createConnection, createServer } from 'node:net';
import { loadEnvFile } from 'node:process';
import { parseArgs } from 'node:util';
import { loadConfig } from './config.js';
import { createClient, type HarnessClient } from './client.js';
import type { serve } from './server.js';

type HostErrorCode = 'PORT_IN_USE' | 'INCOMPATIBLE_DAEMON' | 'BOOT_FAILED';
type HostError = Error & { code: HostErrorCode };
let mode: 'managed' | 'attached' | undefined;
let server: Awaited<ReturnType<typeof serve>> | undefined;
let client: HarnessClient;
let origin = '';
let workspace = '';
let stopping: Promise<void> | undefined;
let boot: Promise<void>;

function failure(code: HostErrorCode, message: string): HostError {
  return Object.assign(new Error(message), { code });
}

function send(message: Record<string, unknown>) {
  if (process.connected) process.send?.({ protocol: 1, ...message }, () => {});
}

// Only fixed, user-facing diagnostics cross IPC; dependency errors may contain credentials.
function report(error: unknown, requestId?: string) {
  const known = error instanceof Error && ['PORT_IN_USE', 'INCOMPATIBLE_DAEMON', 'BOOT_FAILED'].includes((error as HostError).code);
  send({ type: 'error', requestId, code: known ? (error as HostError).code : 'BOOT_FAILED',
    message: known ? (error as HostError).message : '后台未能完成操作，请重试或重新选择项目与配置。' });
}

function portOccupied(port: number): Promise<boolean> {
  return new Promise((resolvePort, reject) => {
    const socket = createConnection({ host: '127.0.0.1', port });
    socket.setTimeout(1500);
    socket.once('connect', () => { socket.destroy(); resolvePort(true); });
    socket.once('timeout', () => { socket.destroy(); resolvePort(true); });
    socket.once('error', error => {
      socket.destroy();
      if ((error as NodeJS.ErrnoException).code === 'ECONNREFUSED') resolvePort(false);
      else reject(failure('BOOT_FAILED', '无法探测本机后台端口，请检查本机网络设置。'));
    });
  });
}

function findFreeLoopbackPort(startPort: number): Promise<number> {
  const tryBind = (port: number) => new Promise<number | null>(resolveBind => {
    const probe = createServer();
    probe.unref();
    probe.once('error', () => resolveBind(null));
    probe.listen(port, '127.0.0.1', () => {
      const address = probe.address();
      const chosen = typeof address === 'object' && address ? address.port : null;
      probe.close(() => resolveBind(chosen));
    });
  });
  return (async () => {
    for (let port = startPort + 1; port <= startPort + 30; port++) {
      const chosen = await tryBind(port);
      if (chosen) return chosen;
    }
    const ephemeral = await tryBind(0);
    if (ephemeral) return ephemeral;
    throw failure('PORT_IN_USE', `本机端口 ${startPort} 已被占用，且无法分配临时回环端口。`);
  })();
}

async function mintLink(selectedWorkspace = workspace) {
  let result: { url: string };
  try {
    result = await client.request<{ url: string }>('/v1/workbench/link', 'POST', { workspace: selectedWorkspace });
  } catch (error) {
    if ((error as { status?: number }).status === 401) {
      throw failure('INCOMPATIBLE_DAEMON', '该端口的 Kada 使用另一数据目录或令牌。请导入与该后台对应的原配置，或手动停止该服务。');
    }
    throw failure('BOOT_FAILED', '无法打开工作台。请确认项目目录仍存在、后台已就绪，并检查所选配置。');
  }
  const url = typeof result?.url === 'string' ? URL.parse(result.url) : null;
  if (!url || url.origin !== origin || url.username || url.password || url.pathname !== '/workbench' || url.search !== '?open' || !/^#[A-Za-z0-9_-]{43}$/.test(url.hash)) {
    throw failure('INCOMPATIBLE_DAEMON', '后台未返回受支持的一次性工作台链接，请更新或重新选择后台。');
  }
  workspace = selectedWorkspace;
  return url.pathname + url.search + url.hash;
}

async function start() {
  if (!process.send) throw failure('BOOT_FAILED', '桌面后台必须由 Kada 桌面窗口启动。');
  send({ type: 'progress', stage: 'config' });
  const args = parseArgs({ options: { config: { type: 'string' }, 'config-cwd': { type: 'string' }, workspace: { type: 'string' } } });
  const initialCwd = process.cwd();
  const configPath = resolve(initialCwd, args.values.config ?? join(args.values['config-cwd'] ?? initialCwd, 'harness.config.json'));
  const configCwd = resolve(initialCwd, args.values['config-cwd'] ?? (args.values.config ? dirname(configPath) : initialCwd));
  let exists = false;
  let config: Awaited<ReturnType<typeof loadConfig>>;
  try {
    process.chdir(configCwd);
    try { exists = (await stat(configPath)).isFile(); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    if (args.values.config && !exists) throw new Error('Missing selected configuration');
    try { loadEnvFile(join(configCwd, '.env')); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    config = await loadConfig(configPath);
    // This default belongs only to desktop startup; imported cwd-relative .harness stays untouched.
    if (!exists && process.env.HARNESS_DATA_DIR === undefined) config.dataDir = resolve(process.env.KADA_DESKTOP_DATA_DIR ?? join(homedir(), '.kada'));
    workspace = resolve(initialCwd, args.values.workspace ?? join(homedir(), 'Kada'));
    if (args.values.workspace === undefined) await mkdir(workspace, { recursive: true });
    if (!(await stat(workspace)).isDirectory()) throw new Error('Missing project directory');
  } catch {
    throw failure('BOOT_FAILED', '无法读取项目或配置。请选择现有项目目录，或导入原 harness.config.json（会保留其 .harness 和凭据）。');
  }
  client = createClient(config);
  origin = `http://127.0.0.1:${config.port}`;
  send({ type: 'progress', stage: 'connecting' });
  if (await client.healthy('desktop-workbench')) {
    try {
      // Minting also authenticates using this data directory's token, unlike public /health.
      const url = await mintLink();
      mode = 'attached';
      if (!stopping) send({ type: 'ready', mode, origin, url });
      return;
    } catch (error) {
      if (exists || process.env.HARNESS_PORT !== undefined) throw error;
      // Fresh desktop startup: another Kada checkout's daemon occupies 4317 with a different dataDir/token.
    }
  }
  if (await portOccupied(config.port)) {
    if (!exists && process.env.HARNESS_PORT === undefined) {
      // Fresh desktop default startup: do not conflict with an older CLI daemon or unrelated service on 4317.
      config.port = await findFreeLoopbackPort(config.port);
      client = createClient(config);
      origin = `http://127.0.0.1:${config.port}`;
    } else {
      if (await client.healthy()) throw failure('INCOMPATIBLE_DAEMON', '该 Kada 后台不支持当前工作台，请手动更新或停止旧服务。');
      throw failure('PORT_IN_USE', `本机端口 ${config.port} 已被其他服务或不兼容后台占用。请在原配置中明确调整端口，或手动停止占用服务。`);
    }
  }
  if (stopping) return;
  send({ type: 'progress', stage: 'starting' });
  try {
    server = await (await import('./server.js')).serve(config);
    mode = 'managed';
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'EADDRINUSE') throw failure('PORT_IN_USE', `本机端口 ${config.port} 已被占用，请手动处理占用服务后重试。`);
    if (code === 'ELOCKED') throw failure('INCOMPATIBLE_DAEMON', '所选数据目录正由另一个 Kada 使用，请导入对应配置或手动停止原服务。');
    throw failure('BOOT_FAILED', 'Kada 后台启动失败。请检查项目、配置、数据目录权限和 Node 24 运行时。');
  }
  if (!stopping) send({ type: 'ready', mode, origin, url: await mintLink() });
}

function shutdown(exitCode = 0) {
  stopping ??= (async () => {
    const deadline = setTimeout(() => process.exit(1), 20_000);
    try {
      await boot.catch(() => {});
      if (mode === 'managed') await server?.close();
      send({ type: 'stopped', mode });
      process.exitCode = exitCode;
    } catch {
      process.exitCode = 1;
    } finally {
      clearTimeout(deadline);
      process.exit(process.exitCode ?? exitCode);
    }
  })();
  return stopping;
}

process.on('message', (message: unknown) => {
  if (!message || typeof message !== 'object') return;
  const command = message as { type?: unknown; requestId?: unknown; workspace?: unknown };
  if (command.type === 'shutdown') { void shutdown(); return; }
  if (command.type !== 'mint-link' || stopping || typeof command.requestId !== 'string' || !/^[0-9]{1,12}$/.test(command.requestId)) return;
  const requestId = command.requestId;
  void (async () => {
    await boot;
    if (stopping) return;
    if (command.workspace !== undefined && (typeof command.workspace !== 'string' || !command.workspace.trim() || command.workspace.includes('\0'))) {
      throw failure('BOOT_FAILED', '请选择有效的本机项目目录。');
    }
    const selected = typeof command.workspace === 'string' ? resolve(command.workspace) : workspace;
    send({ type: 'link', requestId, url: await mintLink(selected) });
  })().catch(error => report(error, requestId));
});
process.once('disconnect', () => { void shutdown(); });
process.once('SIGINT', () => { void shutdown(); });
process.once('SIGTERM', () => { void shutdown(); });
process.on('uncaughtException', error => { report(error); void shutdown(1); });
process.on('unhandledRejection', error => { report(error); void shutdown(1); });
boot = start();
void boot.catch(error => { report(error); void shutdown(1); });
