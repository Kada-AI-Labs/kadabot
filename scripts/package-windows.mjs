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
// Runtime assets kept beside dist/desktop-host.js (relative URLs resolve against dist/).
const runtimeAssets = [
  'package.json', 'package-lock.json', 'LICENSE', 'THIRD_PARTY_NOTICES.md',
  'dist/web', 'skills', 'methods', 'docs/brand', 'third_party/Rakazo', 'third_party/noVNC',
  'scripts/document-extract.py', 'scripts/document-requirements.txt', ...browserSources,
];
const externalRuntimeRoots = [
  'esbuild',
  '@esbuild/win32-x64',
  '@silvia-odwyer/photon',
  '@silvia-odwyer/photon-node',
  'quickjs-wasi',
  '@earendil-works/pi-tui',
  'ajv',
  'ajv-formats',
  'undici',
  'jsonc-parser',
];
const optionalDynamicExternals = [
  '@larksuiteoapi/node-sdk',
  'dingtalk-stream',
  '@wecom/aibot-node-sdk',
  'bonjour-service',
];
const nativeAssets = [
  '@esbuild/win32-x64/esbuild.exe',
  '@earendil-works/pi-tui/native/win32/prebuilds/win32-x64/win32-platform.node',
  '@silvia-odwyer/photon/photon_rs_bg.wasm',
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

async function requireWebBuild(base) {
  const web = join(base, 'dist', 'web');
  const index = join(web, 'index.html');
  await requireFile(index);
  const html = await readFile(index, 'utf8');
  const assets = [...html.matchAll(/\b(src|href)=["']\/assets\/([\w.-]+)["']/g)];
  if (!assets.some(([, attr, file]) => attr === 'src' && file.endsWith('.js'))
    || !assets.some(([, attr, file]) => attr === 'href' && file.endsWith('.css'))) {
    throw new Error(`Missing Vite script or stylesheet in ${index}`);
  }
  for (const [, , file] of assets) await requireFile(join(web, 'assets', file));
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

async function copyPrunedPackage(sourceDir, destinationDir) {
  await mkdir(dirname(destinationDir), { recursive: true });
  await cp(sourceDir, destinationDir, {
    recursive: true,
    dereference: false,
    filter: async source => {
      const info = await lstat(source);
      if (info.isSymbolicLink()) throw new Error(`Runtime package must not contain symlinks: ${source}`);
      const rel = relative(sourceDir, source).replaceAll('\\', '/');
      if (!rel) return true;
      const parts = rel.split('/');
      const base = parts.at(-1) ?? '';
      if (info.isDirectory()) {
        if (['test', 'tests', '__tests__', 'docs', 'doc', 'example', 'examples', '.github', 'darwin', 'linux'].includes(base)) return false;
        if (rel === 'native/win32/prebuilds/win32-arm64') return false;
        return true;
      }
      if (/^(?:LICENSE|NOTICE|COPYING)/i.test(base)) return true;
      if (/\.(?:d\.ts|d\.mts|d\.cts|map|ts|tsx|md|markdown|yml|yaml)$/i.test(base)) return false;
      if (/^(?:README|CHANGELOG|HISTORY|CONTRIBUTING)/i.test(base)) return false;
      return true;
    },
  });
}

async function collectPackageClosure(modulesDir, roots) {
  const seen = new Set();
  const queue = [...roots];
  while (queue.length > 0) {
    const pkg = queue.shift();
    if (!pkg || seen.has(pkg)) continue;
    const pkgDir = join(modulesDir, ...pkg.split('/'));
    if (!await exists(pkgDir)) continue;
    seen.add(pkg);
    const manifestPath = join(pkgDir, 'package.json');
    if (!await exists(manifestPath)) continue;
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    const next = [
      ...Object.keys(manifest.dependencies ?? {}),
      ...Object.keys(manifest.peerDependencies ?? {}),
      ...Object.keys(manifest.optionalDependencies ?? {}).filter(name => !name.startsWith('@esbuild/') || name === '@esbuild/win32-x64'),
    ];
    for (const dep of next) {
      if (!seen.has(dep) && await exists(join(modulesDir, ...dep.split('/')))) queue.push(dep);
    }
  }
  return [...seen].sort();
}

async function bundleBackend(modulesDir, externalPackages) {
  const { pathToFileURL } = await import('node:url');
  const { build, stop } = await import(pathToFileURL(join(modulesDir, 'esbuild', 'lib', 'main.js')).href);
  const outDist = join(app, 'dist');
  await mkdir(outDist, { recursive: true });
  const banner = {
    js: `import { createRequire as __kadaCreateRequire } from 'node:module'; const require = __kadaCreateRequire(import.meta.url);`,
  };
  const external = [...new Set([...externalPackages, ...optionalDynamicExternals])];
  const shared = {
    bundle: true,
    platform: 'node',
    target: 'node24',
    format: 'esm',
    minifySyntax: true,
    minifyWhitespace: true,
    external,
    banner,
    nodePaths: [modulesDir],
  };
  try {
    // Bundle desktop-host + server + pure-JS SDKs into one fast file so NSIS extracts ~400 files instead of ~25,000.
    await build({
      ...shared,
      entryPoints: [join(root, 'dist', 'desktop-host.js')],
      outfile: join(outDist, 'desktop-host.js'),
    });
    // Bundle worker threads and lazy Node-only provider entries loaded relative to import.meta.url beside desktop-host.js.
    const sideEntries = [
      [join(modulesDir, '@earendil-works', 'pi-durable', 'dist', 'images', 'node-worker.js'), 'node-worker.js'],
      [join(modulesDir, '@earendil-works', 'pi-codemode', 'dist', 'runtime', 'worker.js'), 'worker.js'],
      [join(modulesDir, '@earendil-works', 'pi-coding-agent', 'dist', 'utils', 'image-resize-worker.js'), 'image-resize-worker.js'],
      [join(modulesDir, '@earendil-works', 'pi-ai', 'dist', 'api', 'bedrock-converse-stream.js'), 'bedrock-converse-stream.js'],
    ];
    for (const [entry, name] of sideEntries) {
      await requireFile(entry);
      await build({
        ...shared,
        entryPoints: [entry],
        outfile: join(outDist, name),
      });
    }
  } finally {
    await stop();
  }
}

async function stageApplication(node, env) {
  for (const asset of runtimeAssets) await copyAsset(asset);
  await requireWebBuild(app);
  await copyNotices();
  // Install into a build-only temp folder so npm verifies lockfile integrity without shipping 24k loose files.
  const installDir = join(stage, 'npm-install');
  await mkdir(installDir, { recursive: true });
  await cp(join(root, 'package.json'), join(installDir, 'package.json'));
  await cp(join(root, 'package-lock.json'), join(installDir, 'package-lock.json'));
  await run(node.executable, [node.npm, 'ci', '--omit=dev', '--include=optional', '--ignore-scripts', '--no-audit', '--no-fund'], installDir, env);
  const lock = JSON.parse(await readFile(join(installDir, 'package-lock.json'), 'utf8'));
  const fullModules = join(installDir, 'node_modules');
  for (const [pkgPath, expected] of Object.entries(lock.packages)) {
    if (expected.dev || !pkgPath.startsWith('node_modules/@earendil-works/')) continue;
    const installed = JSON.parse(await readFile(join(installDir, pkgPath, 'package.json'), 'utf8'));
    if (installed.version !== expected.version) throw new Error(`Staged Pi version differs from lockfile: ${pkgPath}`);
  }
  for (const name of ['esbuild', '@esbuild/win32-x64']) {
    const installed = JSON.parse(await readFile(join(fullModules, name, 'package.json'), 'utf8'));
    if (installed.version !== '0.28.2') throw new Error(`Need ${name}@0.28.2, received ${installed.version}`);
  }
  const externalRuntimePackages = await collectPackageClosure(fullModules, externalRuntimeRoots);
  await bundleBackend(fullModules, externalRuntimePackages);
  const prunedModules = join(app, 'node_modules');
  await mkdir(prunedModules, { recursive: true });
  for (const pkg of externalRuntimePackages) {
    const srcPkg = join(fullModules, ...pkg.split('/'));
    if (!await exists(srcPkg)) continue;
    await copyPrunedPackage(srcPkg, join(prunedModules, ...pkg.split('/')));
  }
  for (const asset of nativeAssets) await requireFile(join(prunedModules, asset));
  await requireFile(join(app, 'dist', 'desktop-host.js'));
  await rm(installDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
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
  // --skip-build only reuses the backend. Never ship a stale SPA or fall back to legacy HTML.
  await run(node.executable, [node.npm, '--prefix', 'web', 'run', 'build'], root, env);
  await requireWebBuild(root);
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
  await requireWebBuild(join(desktop, 'dist', 'win-unpacked', 'resources', 'app-runtime'));
}

main().catch(error => { console.error(`Windows packaging failed: ${error.message}`); process.exitCode = 1; });
