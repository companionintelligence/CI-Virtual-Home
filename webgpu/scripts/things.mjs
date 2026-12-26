// Looks at single things from all sides: node scripts/things.mjs '<item>'... [--out=<folder>] [--name=<sheet>] [--views=front,left,right,back,above,near] [--size=420] [--quality=1] [--webgl]
// An item is a kind, or the JSON a home would list: '{"type":"telegraph","order":"Stop"}'. One row of a sheet for each item. A view is a name of VIEWS or turn/up/fill, `near@x,y,z` looks from
// 0.4 m at a point given in shares of its size from its middle. --single=<folder> writes one small picture for each kind, as docs/THINGS.md shows them. Needs ffmpeg and a graphics card.
import './help.mjs';
import { spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { build, loadConfigFromFile } from 'vite';

const VIEWS = { front: { turn: 0, up: 4 }, half: { turn: 28, up: 16 }, left: { turn: -65, up: 10 }, right: { turn: 65, up: 10 }, back: { turn: 180, up: 12 }, above: { turn: 20, up: 62 }, below: { turn: 30, up: -35 }, near: { turn: 18, up: 14, away: 0.4 } };
const { positionals, values: { out, name, views, size, quality, webgl, single, preset } } = parseArgs({ allowPositionals: true, options: { out: { type: 'string', default: 'things' }, name: { type: 'string', default: 'things' }, views: { type: 'string', default: 'half,left,right,above,near' }, size: { type: 'string', default: '420' }, quality: { type: 'string', default: '1' }, webgl: { type: 'boolean', default: false }, single: { type: 'string' }, preset: { type: 'string', default: 'overcast-morning' } } });
const items = positionals.map((p) => (p.startsWith('{') ? JSON.parse(p) : { type: p })), app = resolve(import.meta.dirname, '..'), work = mkdtempSync(join(tmpdir(), 'things-')), bundle = join(work, 'page');
if (items.length === 0) throw new Error("Which thing? node scripts/things.mjs telegraph '{\"type\":\"letters\",\"text\":\"Post\"}'");
process.on('exit', () => rmSync(work, { recursive: true, force: true }));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
const viewOf = (text) => {
  const [how, at] = text.split('@'), to = at?.split(',').map(Number), [turn, up, fill] = how.split('/').map(Number);
  return { ...(VIEWS[how] ?? { turn, up, ...(fill && { fill }) }), ...(to && { to }) };
};
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = createServer((request, response) => {
  const file = [bundle, join(app, 'public')].map((root) => join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname))).find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});
const { config } = await loadConfigFromFile({ command: 'build', mode: 'production' }, join(app, 'vite.config.ts'), app, 'error');
await build({ root: app, base: '/', configFile: false, publicDir: false, logLevel: 'error', resolve: config.resolve, build: { ...config.build, minify: false, outDir: bundle, emptyOutDir: true, rollupOptions: { input: join(app, 'sandbox/things.html') } } });
await new Promise((done) => { server.listen(0, 'localhost', done); });
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] }), px = Number(size);
try {
  const page = await browser.newPage({ viewport: { width: px, height: single ? Math.round(px * 0.8) : px }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error') console.log(`  ${m.text().slice(0, 400)}`); });
  const broken = new Promise((_, fail) => page.on('pageerror', fail));
  broken.catch(() => {});
  await page.goto(`http://localhost:${server.address().port}/sandbox/things.html?fov=30&stops=0.7&preset=${preset}&quality=${quality}${webgl ? '&webgl' : ''}&items=${encodeURIComponent(JSON.stringify(items))}`);
  await Promise.race([broken, page.waitForFunction(() => window.ready, null, { timeout: 180_000 })]);
  const list = views.split(/,(?![-\d.]+(?:,|$))/).map(viewOf), shots = [];
  if (single) {
    mkdirSync(single, { recursive: true });
    for (const [i, item] of items.entries()) {
      const png = join(work, `${i}.png`), { view, picture, type } = item;
      await page.evaluate(([n, v]) => window.look(n, v), [i, typeof view === 'string' ? viewOf(view) : VIEWS.half]); await page.screenshot({ path: png });
      spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '5', join(single, `${picture ?? type}.jpg`)]);
    }
    console.log(single, `${items.length} pictures`);
  } else {
    mkdirSync(out, { recursive: true });
    for (const i of items.keys()) for (const [k, view] of list.entries()) { const png = join(work, `${i}-${k}.png`); await page.evaluate(([n, v]) => window.look(n, v), [i, view]); await page.screenshot({ path: png }); shots.push(png); }
    const lay = shots.map((_, i) => `${(i % list.length) * (px + 4)}_${Math.floor(i / list.length) * (px + 4)}`).join('|'), file = join(out, `${name}.jpg`);
    const { status, stderr } = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...shots.flatMap((s) => ['-i', s]), ...(shots.length > 1 ? ['-filter_complex', `${shots.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${shots.length}:layout=${lay}:fill=white`] : []), '-frames:v', '1', '-q:v', '3', file]);
    if (status !== 0) throw new Error(`ffmpeg: ${stderr}`);
    console.log(file, items.map((i) => i.type).join(', '));
  }
} finally { await browser.close(); server.close(); }
