// The catalogue for whoever furnishes a home: node scripts/pieces.mjs [group]... [--out=<folder>]
// Draws every piece of src/scene/furniture/registry.ts on sheets by group, each with its name, its usual width x height x depth, where it goes, and the options it reads besides
// w, h, d, y and rot; `variants` shows the kinds that `n` chooses; pieces.json holds the same as a list. Needs ffmpeg and a graphics card.
import './help.mjs';
import { spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { build, loadConfigFromFile } from 'vite';

const { positionals, values: { out } } = parseArgs({ allowPositionals: true, options: { out: { type: 'string', default: 'pieces' } } }), app = resolve(import.meta.dirname, '..'), work = mkdtempSync(join(tmpdir(), 'pieces-')), bundle = join(work, 'page');
const GROUPS = ['seating', 'tables', 'beds', 'storage', 'kitchen', 'bathroom', 'lamps', 'textiles', 'decor', 'wallArt', 'greenery', 'kids', 'hobby', 'office', 'outdoor', 'core', 'architecture', 'staged', 'household', 'things', 'variants'], ACROSS = 6, ROWS = 5, W = 330, H = 250, LINES = 58;
process.on('exit', () => rmSync(work, { recursive: true, force: true }));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
mkdirSync(out, { recursive: true });

const plain = (text) => text.replace(/[\\:'%,;[\]]/g, (c) => (c === "'" ? '\u2019' : `\\${c}`)), line = (text, y, size, color) => `drawtext=text='${plain(text)}':x=6:y=${y}:fontsize=${size}:fontcolor=${color}`;
const metres = (v) => String(Math.round(v * 100) / 100), WHERE = { floor: '', wall: ', on a wall', ceiling: ', from the ceiling', top: ', on furniture', front: ', on a front', rug: ', flat on the floor' };
function sheet(name, shots) {
  const steps = shots.map(({ piece: { type, n, size: [w, h, d], mount, options } }, i) => {
    const text = options.join(', '), cut = text.length > 58 ? text.lastIndexOf(', ', 58) + 1 : text.length;
    return `[${i}:v]pad=${W}:${H + LINES}:0:0:0xf4f1ea,${[line(n ? `${type}, n: ${n}` : type, H + 4, 15, 'black'), line(`${metres(w)} x ${metres(h)} x ${metres(d)}${WHERE[mount]}`, H + 21, 11, '0x444444'), line(text.slice(0, cut) || ' ', H + 34, 10, '0x7a3b12'), line(text.slice(cut).trim().slice(0, 62) || ' ', H + 46, 10, '0x7a3b12')].join(',')}[p${i}]`;
  });
  const lay = shots.map((_, i) => `${(i % ACROSS) * (W + 4)}_${Math.floor(i / ACROSS) * (H + LINES + 4)}`).join('|'), join_ = shots.length > 1 ? `${shots.map((_, i) => `[p${i}]`).join('')}xstack=inputs=${shots.length}:layout=${lay}:fill=0xf4f1ea` : '[p0]null';
  const { status, stderr } = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...shots.flatMap(({ file }) => ['-i', file]), '-filter_complex', [...steps, join_].join(';'), '-frames:v', '1', '-q:v', '3', join(out, `${name}.jpg`)]);
  if (status !== 0) throw new Error(`ffmpeg: ${stderr}`);
  console.log(join(out, `${name}.jpg`), `${shots.length} pieces`);
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' }, list = [];
const server = createServer((request, response) => {
  const file = [bundle, join(app, 'public')].map((root) => join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname))).find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});
const { config } = await loadConfigFromFile({ command: 'build', mode: 'production' }, join(app, 'vite.config.ts'), app, 'error');
await build({ root: app, base: '/', configFile: false, publicDir: false, logLevel: 'warn', resolve: config.resolve, build: { ...config.build, minify: false, outDir: bundle, emptyOutDir: true, rollupOptions: { input: join(app, 'sandbox/pieces.html') } } });
await new Promise((done) => { server.listen(0, 'localhost', done); });
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
try {
  for (const group of positionals.length > 0 ? positionals : GROUPS) for (let part = 0, count = ACROSS * ROWS, more = true; more; part++) {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    page.on('console', (m) => { if (m.type() === 'error') console.log(`  ${group}: ${m.text().slice(0, 300)}`); });
    const broken = new Promise((_, fail) => page.on('pageerror', fail));
    broken.catch(() => {});
    await page.goto(`http://localhost:${server.address().port}/sandbox/pieces.html?group=${group}&from=${part * count}&count=${count}&fov=30&stops=0.7`);
    await Promise.race([broken, page.waitForFunction(() => window.ready, null, { timeout: 180_000 })]);
    const [pieces, left] = await page.evaluate(() => [window.pieces, window.left]), shots = [];
    for (const [i, piece] of pieces.entries()) {
      const file = join(work, `${group}-${part}-${i}.png`);
      await page.evaluate((n) => window.look(n), i); await page.screenshot({ path: file });
      shots.push({ piece, file });
      if (piece.fault) console.log(`  ${piece.type}: ${piece.fault}`);
    }
    list.push(...pieces.map(({ center: _center, fault: _fault, ...p }) => p));
    more = left > 0;
    sheet(`${group}-${part + 1}`, shots);
    await page.close();
  }
} finally { await browser.close(); server.close(); }
if (positionals.length === 0) writeFileSync(join(out, 'pieces.json'), JSON.stringify(list, null, 1));
