import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
const dist = resolve('dist');
const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf8'));
const visited = new Set(), assets = new Set();
function walk(key) {
  if (visited.has(key)) return;
  visited.add(key);
  const item = manifest[key];
  if (!item) throw new Error('Missing manifest entry: ' + key);
  if (item.file) assets.add(item.file);
  for (const css of item.css || []) assets.add(css);
  for (const dependency of item.imports || []) walk(dependency);
}
for (const [key, item] of Object.entries(manifest)) if (item.isEntry) walk(key);
if (!assets.size) throw new Error('No production entry assets found.');
const totals = { js: { raw: 0, gzip: 0 }, css: { raw: 0, gzip: 0 } };
for (const file of assets) {
  const kind = file.endsWith('.js') ? 'js' : file.endsWith('.css') ? 'css' : null;
  if (!kind) continue;
  const bytes = readFileSync(resolve(dist, file));
  totals[kind].raw += bytes.length;
  totals[kind].gzip += gzipSync(bytes).length;
}
console.log('Initial static entry bundle (excludes dynamic routes):');
for (const [kind, sizes] of Object.entries(totals)) console.log(kind.toUpperCase() + ': ' + (sizes.raw / 1024).toFixed(1) + ' KiB raw / ' + (sizes.gzip / 1024).toFixed(1) + ' KiB gzip');
for (const [kind, name] of [['js', 'MAX_ENTRY_JS_GZIP_KIB'], ['css', 'MAX_ENTRY_CSS_GZIP_KIB']]) {
  const limit = Number(process.env[name]);
  if (Number.isFinite(limit) && limit > 0 && totals[kind].gzip > limit * 1024) {
    console.error(name + ' exceeded: ' + limit + ' KiB'); process.exitCode = 1;
  }
}
