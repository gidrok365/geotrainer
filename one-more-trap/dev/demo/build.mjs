// npm run demo → .demo/index.html, one self-contained page. Preview only, never deployed to Telegram.
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const out = at('../../.demo');
await build({
  root: at('.'), configFile: false, logLevel: 'warn', base: './', publicDir: false,
  resolve: { alias: [{ find: 'node:sqlite', replacement: at('./sqlite.mjs') }, { find: /^sdk(\/.*)?$/, replacement: at('../sdk.mjs') }] },
  build: { outDir: out, emptyOutDir: true, target: 'es2022', assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, chunkSizeWarningLimit: 5000, rolldownOptions: { output: { codeSplitting: false } } },
});
let html = fs.readFileSync(`${out}/index.html`, 'utf8');
const read = (f) => fs.readFileSync(`${out}/${f.replace('./', '')}`, 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, f) => `<style>${read(f)}</style>`);
let js = ''; html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, f) => { js += read(f); return ''; });
html = html.replace('</body>', () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
fs.rmSync(`${out}/assets`, { recursive: true, force: true }); fs.writeFileSync(`${out}/index.html`, html);
console.log(`${out}/index.html`, Math.round(html.length / 1024), 'KB');
