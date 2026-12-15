import { readFileSync, readdirSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformWithEsbuild, type Plugin } from 'vite';

/**
 * @mermaid-js/parser 1.2.1 ships Langium bundled into a single 673 kB module.
 * Its published source maps contain the original MIT TypeScript. Build those
 * modules against the exact same Langium 4.2.1 so Rollup can split/tree-shake it.
 * No parser implementation or diagram syntax is replaced.
 */
export function mermaidParserSource(): Plugin {
  const prefix = fileURLToPath(new URL('./.mermaid-parser-source/', import.meta.url)).replaceAll('\\', '/');
  const directory = fileURLToPath(new URL('./node_modules/@mermaid-js/parser/dist/', import.meta.url));
  const sources = new Map<string, string>();
  for (const name of readdirSync(directory, { recursive: true })) {
    if (typeof name !== 'string' || !name.endsWith('.mjs.map') || !name.includes('mermaid-parser.core')) continue;
    const map = JSON.parse(readFileSync(resolve(directory, name), 'utf8')) as { sources: string[]; sourcesContent: string[] };
    for (const [index, source] of map.sources.entries()) {
      if (!/^\.\.\/(?:\.\.\/)*src\//.test(source)) continue;
      const path = source.slice(source.indexOf('src/'));
      const content = map.sourcesContent[index];
      if (typeof content === 'string') sources.set(path, content);
    }
  }
  if (!sources.has('src/parse.ts')) throw new Error('Mermaid parser source maps are missing; reinstall @mermaid-js/parser 1.2.1.');
  const directories = new Map<string, string[]>();
  for (const path of sources.keys()) {
    const directory = posix.dirname(path);
    directories.set(directory, [...(directories.get(directory) ?? []), path]);
  }
  for (const [directory, paths] of directories) {
    if (!sources.has(directory + '/index.ts')) sources.set(directory + '/index.ts',
      paths.map(path => `export * from ${JSON.stringify(prefix + path)};`).join('\n'));
  }
  const modules = [...sources.keys()].filter(path => path.endsWith('/module.ts'));
  sources.set('src/index.ts', ['src/parse.ts', 'src/language/generated/ast.ts', ...modules]
    .map(path => `export * from ${JSON.stringify(prefix + path)};`).join('\n'));
  return {
    name: 'mermaid-original-parser-modules', enforce: 'pre',
    async resolveId(source, importer) {
      if (source === '@mermaid-js/parser') return prefix + 'src/index.ts';
      if (source.startsWith(prefix)) return source;
      if (!importer?.startsWith(prefix)) return;
      if (!source.startsWith('.')) return this.resolve(source, fileURLToPath(new URL('./package.json', import.meta.url)), { skipSelf: true });
      let path = posix.normalize(posix.join(posix.dirname(importer.slice(prefix.length)), source)).replace(/\.js$/, '.ts');
      if (path.endsWith('/index.ts') && !sources.has(path)) path = path.replace(/index\.ts$/, 'module.ts');
      if (!sources.has(path)) throw new Error('Missing Mermaid original module: ' + path);
      return prefix + path;
    },
    async load(id) {
      if (!id.startsWith(prefix)) return;
      const source = sources.get(id.slice(prefix.length));
      if (source === undefined) throw new Error('Missing Mermaid source: ' + id);
      return transformWithEsbuild(source, id, { loader: 'ts', target: 'es2022' });
    },
  };
}
