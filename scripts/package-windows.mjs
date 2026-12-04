import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { cp, lstat, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { delimiter, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const desktop = join(root, 'desktop', 'windows');
const stage = join(desktop, 'stage');
const runtime = join(stage, 'runtime');
const app = join(stage, 'app-runtime');
const nodeVersion = '24.20.0';
const execFileAsync = promisify(execFile);

// voice-call-access.ts compiles this browser entry on demand; preserve its complete local closure.
const browserSources = [
  'src/voice-call-browser.ts',
  'src/ports/openai-realtime-engine.ts',
  'src/ports/gemini-live-engine.ts',
  'src/ports/gemini-ports.ts',
  'src/ports/voice-browser.ts',
  'src/ports/voice-call-link.ts',
  'src/ports/voice-search-result.ts',
];
const runtimeAssets = [
  'dist', 'package.json', 'package-lock.json', 'LICENSE', 'THIRD_PARTY_NOTICES.md',
  'skills', 'methods', 'docs/brand', 'third_party/Rakazo', 'third_party/noVNC',
  'scripts/document-extract.py', 'scripts/document-requirements.txt', ...browserSources,
];
const nativeAssets = [
  '@esbuild/win32-x64/esbuild.exe',
  '@earendil-works/pi-coding-agent/dist/index.js',
  '@earendil-works/pi-coding-agent/dist/bundle/cli.js',
  '@earendil-works/pi-coding-agent/dist/utils/image-resize-worker.js',
  '@earendil-works/pi-coding-agent/dist/extensions/codemode/worker.js',
  '@earendil-works/pi-coding-agent/dist/bundle/chunks/image-resize-worker.js',
  '@earendil-works/pi-coding-agent/dist/bundle/chunks/codemode-worker.js',
  '@earendil-works/pi-codemode/dist/runtime/worker.js',
  '@earendil-works/pi-tui/native/win32/prebuilds/win32-x64/win32-platform.node',
  '@silvia-odwyer/photon-node/photon_rs_bg.wasm',
  'quickjs-wasi/quickjs.wasm',
];

async function exists(path) {
  try { await lstat(path); return true; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

async function requireFile(path) {
  const info = await stat(path);
  if (!info.isFile() || !info.size) throw new Error(`Missing or empty required file: ${path}`);
}

async function sha256(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

function run(executable, args, cwd, env = process.env) {
  return new Promise((accept, reject) => {
    const child = spawn(executable, args, { cwd, env, stdio: 'inherit', windowsHide: true, shell: false });
    child.once('error', reject);
    child.once('exit', (code, signal) => code === 0 ? accept() : reject(new Error(
      `${executable} exited with ${signal ?? code}`,
    )));
  });
}

async function resetStage() {
  // The only recursive deletion is this fixed, repository-owned output directory.
  if (relative(desktop, stage) !== 'stage') throw new Error('Unexpected Windows staging path.');
  for (const path of [join(root, 'desktop'), desktop, stage]) {
    if (await exists(path) && (await lstat(path)).isSymbolicLink()) {
      throw new Error(`Refusing to stage through a symlink or junction: ${path}`);
    }
  }
  await rm(stage, { recursive: true, force: true });
  await mkdir(runtime, { recursive: true });
  await mkdir(app, { recursive: true });
}

async function download(url, destination) {
  const response = await fetch(url, { signal: AbortSignal.timeout(300_000), redirect: 'error' });
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  await writeFile(destination, Buffer.from(await response.arrayBuffer()));
}

async function downloadNode() {
  const base = `https://nodejs.org/dist/v${nodeVersion}/`;
  const name = `node-v${nodeVersion}-win-x64.zip`;
  const downloads = join(stage, 'node-download');
  await mkdir(downloads);
  const archive = join(downloads, name);
  const sums = join(downloads, 'SHASUMS256.txt');
  await download(base + 'SHASUMS256.txt', sums);
  const line = (await readFile(sums, 'utf8')).split(/\r?\n/).find(row => row.trim().split(/\s+/)[1] === name);
  const expected = line?.trim().split(/\s+/)[0];
  if (!expected || !/^[a-f0-9]{64}$/i.test(expected)) throw new Error(`Official SHA-256 missing for ${name}`);
  await download(base + name, archive);
  const actual = await sha256(archive);
  if (actual !== expected.toLowerCase()) throw new Error(`SHA-256 mismatch for ${name}; refusing to extract.`);
  // Windows 10/11 ships tar.exe with ZIP support; no downloader or unzip dependency is installed.
  await run('tar.exe', ['-xf', archive, '-C', downloads], root);
  return { directory: join(downloads, `node-v${nodeVersion}-win-x64`), sourceUrl: base + name, archiveSha256: actual };
}

async function stageNode(options) {
  const source = options['download-node']
    ? await downloadNode()
    : { directory: options['node-dir'] ? resolve(options['node-dir']) : dirname(process.execPath) };
  const executable = options['node-dir'] || options['download-node']
    ? join(source.directory, 'node.exe') : process.execPath;
  await requireFile(executable);
  await requireFile(join(source.directory, 'LICENSE'));
  const { stdout } = await execFileAsync(executable, ['-p',
    'JSON.stringify({version:process.versions.node,platform:process.platform,arch:process.arch})',
  ], { windowsHide: true, encoding: 'utf8' });
  const detected = JSON.parse(stdout);
  const version = /^24\.(\d+)\.(\d+)$/.exec(detected.version);
  if (!version || Number(version[1]) < 7 || detected.platform !== 'win32' || detected.arch !== 'x64') {
    throw new Error(`Need official Windows x64 Node 24.x >=24.7.0, received ${stdout.trim()}`);
  }
  if (options['download-node'] && detected.version !== nodeVersion) throw new Error('Downloaded Node version differs from its archive.');
  await cp(executable, join(runtime, 'node.exe'));
  await cp(join(source.directory, 'LICENSE'), join(runtime, 'LICENSE'));
  const manifest = {
    version: detected.version, platform: 'win32', arch: 'x64',
    sourceUrl: source.sourceUrl ?? `https://nodejs.org/dist/v${detected.version}/win-x64/node.exe`,
    sha256: await sha256(join(runtime, 'node.exe')),
    ...(source.archiveSha256 ? { archiveSha256: source.archiveSha256, verification: 'official-SHASUMS256' }
      : { verification: 'local-version-and-file-hash' }),
  };
  await writeFile(join(runtime, 'node-runtime-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const npmCandidates = [
    process.env.npm_execpath,
    join(source.directory, 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ];
  let npm;
  for (const candidate of npmCandidates) {
    if (candidate && candidate.endsWith('npm-cli.js') && await exists(candidate)) { npm = candidate; break; }
  }
  if (!npm) throw new Error('npm-cli.js not found. Run through npm or supply an official Node distribution with npm.');
  return { executable: join(runtime, 'node.exe'), npm };
}

async function copyAsset(path) {
  const destination = join(app, path);
  await mkdir(dirname(destination), { recursive: true });
  await cp(join(root, path), destination, { recursive: true, dereference: false,
    filter: async source => {
      if ((await lstat(source)).isSymbolicLink()) throw new Error(`Runtime assets must be real files: ${source}`);
      return true;
    },
  });
}

async function copyNotices(directory = 'third_party') {
  for (const entry of await readdir(join(root, directory), { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) await copyNotices(path);
    else if (entry.isFile() && (/(?:^|[-_.])(?:LICENSE|NOTICE)/i.test(entry.name)
      || entry.name === 'THIRD_PARTY_NOTICES.md' || entry.name === 'DESKTOP-SOURCES.json')) await copyAsset(path);
  }
}

async function stageApplication(node, env) {
  for (const asset of runtimeAssets) await copyAsset(asset);
  await copyNotices();
  // npm verifies lockfile integrity; keep optional platform binaries and all package-owned assets.
  await run(node.executable, [node.npm, 'ci', '--omit=dev', '--include=optional', '--ignore-scripts', '--no-audit', '--no-fund'], app, env);
  const lock = JSON.parse(await readFile(join(app, 'package-lock.json'), 'utf8'));
  const modules = join(app, 'node_modules');
  for (const [path, expected] of Object.entries(lock.packages)) {
    if (expected.dev || !path.startsWith('node_modules/@earendil-works/')) continue;
    const installed = JSON.parse(await readFile(join(app, path, 'package.json'), 'utf8'));
    if (installed.version !== expected.version) throw new Error(`Staged Pi version differs from lockfile: ${path}`);
  }
  for (const name of ['esbuild', '@esbuild/win32-x64']) {
    const installed = JSON.parse(await readFile(join(modules, name, 'package.json'), 'utf8'));
    if (installed.version !== '0.28.2') throw new Error(`Need ${name}@0.28.2, received ${installed.version}`);
  }
  for (const asset of nativeAssets) await requireFile(join(modules, asset));
}

async function main() {
  const { values: options } = parseArgs({ options: {
    target: { type: 'string', default: 'all' }, 'node-dir': { type: 'string' },
    'download-node': { type: 'boolean' }, 'skip-build': { type: 'boolean' },
    'stage-only': { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (options.help) {
    console.log('Usage: node scripts/package-windows.mjs [--target=all|nsis|portable] [--node-dir=<official-node-dir> | --download-node] [--skip-build] [--stage-only]');
    return;
  }
  if (!['all', 'nsis', 'portable'].includes(options.target)) throw new Error('Use --target=all, nsis or portable.');
  if (options['node-dir'] && options['download-node']) throw new Error('Use either --node-dir or --download-node.');
  if (process.platform !== 'win32' || process.arch !== 'x64') throw new Error('Package on Windows x64 with an x64 Node installation.');
  if (options['node-dir']) {
    const fromStage = relative(stage, resolve(options['node-dir']));
    if (!isAbsolute(fromStage) && fromStage !== '..' && !fromStage.startsWith('..' + sep)) {
      throw new Error('--node-dir must be outside the staging directory.');
    }
  }
  await resetStage();
  const node = await stageNode(options);
  const pathKey = Object.keys(process.env).find(key => key.toLowerCase() === 'path') ?? 'PATH';
  const env = { ...process.env, [pathKey]: `${dirname(node.executable)}${delimiter}${process.env[pathKey] ?? ''}` };
  if (!options['skip-build']) await run(node.executable, [node.npm, 'run', 'build'], root, env);
  await requireFile(join(root, 'dist', 'desktop-host.js'));
  await stageApplication(node, env);
  if (!await exists(join(desktop, 'icon.ico')) || !await exists(join(desktop, 'icon.png'))) {
    await run(node.executable, [join(root, 'scripts', 'build-win-icon.mjs')], root, env);
  }
  for (const file of ['main.cjs', 'preload.cjs', 'backend.cjs', 'origin.cjs', 'tray.cjs', 'single-instance.cjs', 'splash.html', 'package.json', 'icon.ico', 'icon.png']) {
    await requireFile(join(desktop, file));
  }
  console.log(`Staged Node and Kada runtime at ${stage}`);
  if (options['stage-only']) return;
  const builder = join(desktop, 'node_modules', 'electron-builder', 'out', 'cli', 'cli.js');
  await requireFile(builder);
  const targets = options.target === 'all' ? ['nsis', 'portable'] : [options.target];
  await run(node.executable, [builder, '--config', 'electron-builder.yml', '--win', ...targets, '--x64', '--publish', 'never'], desktop, env);
}

main().catch(error => { console.error(`Windows packaging failed: ${error.message}`); process.exitCode = 1; });
