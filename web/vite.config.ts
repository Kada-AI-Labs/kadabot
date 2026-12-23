import { defineConfig, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { appPaths } from '../src/ui-routes';
import { mermaidParserSource } from './mermaid-parser-source';

const backend: ProxyOptions = {
  target: 'http://127.0.0.1:4318',
  changeOrigin: true,
  configure(proxy, options) {
    const origin = new URL(String(options.target)).origin;
    proxy.on('proxyReq', (outgoing, incoming) => {
      // Preserve the backend's Origin boundary while forwarding same-origin dev requests.
      if (incoming.headers.origin === `http://${incoming.headers.host}`) outgoing.setHeader('Origin', origin);
    });
  },
};

export default defineConfig({
  plugins: [mermaidParserSource(), react(), tailwindcss()],
  assetsInclude: ['**/*.glb'],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    outDir: '../dist/web', emptyOutDir: true,
    rollupOptions: { output: {
      chunkFileNames: 'assets/chunk-[name]-[hash].js',
      // Retain Mermaid's own grammar/theme modules instead of merging its parsers
      // into one 690 kB chunk. These chunks remain behind import('mermaid').
      onlyExplicitManualChunks: true,
      manualChunks(id) {
        const file = id.replaceAll('\\', '/');
        // Keep the shared React runtime cacheable across shell and page edits.
        if (/\/node_modules\/(react|react-dom|scheduler)\//.test(file)) return 'react-runtime';
        if (file.includes('/node_modules/three/')) return 'three-runtime';
        if (file.includes('/node_modules/@mermaid-js/parser/dist/')) return 'mermaid-parser-' + file.split('/').at(-1)!.replace(/\.mjs$/, '');
        if (file.includes('/node_modules/mermaid/dist/')) return 'mermaid-' + file.split('/').at(-1)!.replace(/\.mjs$/, '');
        if (file.includes('/node_modules/es-toolkit/')) return 'mermaid-toolkit';
        if (file.includes('/node_modules/langium/lib/')) return 'mermaid-langium';
      },
    } },
  },
  server: {
    port: 5173,
    proxy: Object.fromEntries([...appPaths, '/page-preview'].map(path => [path + '/', backend])),
  },
});
