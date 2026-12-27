// Opens built homes the way a first visitor does, adds up what comes over the line, compressed as the site's host sends it, and fails over the limits:
// node scripts/check-budget.mjs [home | office | default]... [--dist=dist]
import './help.mjs';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { chromium, devices } from 'playwright';

const args = process.argv.slice(2), dist = resolve(args.find((a) => a.startsWith('--dist='))?.slice(7) ?? 'dist'), homes = args.filter((a) => !a.startsWith('--')), desktop = { viewport: { width: 1440, height: 900 } };
if (homes.length === 0) homes.push('default', 'aurora');
if (!existsSync(resolve(dist, 'tour.html'))) { console.error(`There is no build in ${dist}. Make one first: pnpm build`); process.exit(1); }

/** Megabytes that the first visit to a home may load. */
const VISITS = [
  { name: 'desktop', most: 6, device: desktop },
  { name: 'desktop on a slow line', most: 3, device: desktop, line: { effectiveType: '3g', saveData: false } },
  { name: 'phone', most: 3, device: devices['Pixel 7'] },
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ktx2': 'image/ktx2' };
/** Cloudflare compresses these on the way, as brotli of quality 4; everything else goes out as it is. */
const PACKED = /^text\/|^application\/(json|manifest|wasm)|svg/, pack = promisify(brotliCompress), params = { [constants.BROTLI_PARAM_QUALITY]: 4 };
const KINDS = [['basis', /^basis\//], ['impostors', /^impostors\//], ['light', /^light\//], ['home', /^homes\//], ['stories', /^stories\//], ['wasm', /\.wasm$/], ['fonts', /\.woff2$/], ['pictures', /\.(webp|png|jpg|svg|ico)$/], ['page', /./]];

let sent = new Map(), missing = new Set(), open = 0, last = 0;
const server = createServer(async (request, response) => {
  open++;
  const path = decodeURIComponent(new URL(request.url, 'http://home').pathname).slice(1) || 'index.html', file = resolve(dist, extname(path) ? path : `${path}.html`);
  try {
    if (!file.startsWith(dist + sep)) throw new Error('outside');
    const type = TYPES[extname(file)] ?? 'application/octet-stream', packed = PACKED.test(type), bytes = await readFile(file), body = packed ? await pack(bytes, { params }) : bytes;
    response.writeHead(200, { 'content-type': type, 'content-length': body.length, 'cache-control': 'max-age=600', ...(packed ? { 'content-encoding': 'br' } : {}) });
    if (request.method === 'HEAD') response.end();
    else { response.end(body); sent.set(path, (sent.get(path) ?? 0) + body.length); }
  } catch { missing.add(path); response.writeHead(404).end(); }
  open--; last = Date.now();
});
await new Promise((done) => { server.listen(0, '127.0.0.1', done); });

const mb = (bytes) => (bytes / 1e6).toFixed(2), { places } = JSON.parse(await readFile(resolve(dist, 'stories/index.json'), 'utf8'));
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
try {
  for (const home of homes) for (const { name, most, device, line } of VISITS) {
    const place = places.find((p) => p.id === home), context = await browser.newContext(device), page = await context.newPage();
    sent = new Map(); missing = new Set();
    if (line) await page.addInitScript((value) => { Object.defineProperty(Navigator.prototype, 'connection', { get: () => value }); }, line);
    await page.goto(`http://localhost:${server.address().port}/tour${home === 'default' ? '' : place?.kind === 'office' ? `?office=${home}` : `?home=${home}${place ? `&family=${place.story}` : ''}`}`);
    const ready = await (await page.waitForFunction(() => window.ready ?? (document.getElementById('cover')?.dataset.state === 'failed' ? { failed: document.getElementById('cover').innerText } : null), null, { timeout: 120_000 })).jsonValue();
    // What may come later, such as its light, has been asked for by now.
    while (open > 0 || Date.now() - last < 3000) await page.waitForTimeout(200);
    await context.close();
    const kinds = KINDS.map(([kind]) => [kind, [...sent].filter(([path]) => KINDS.find(([, own]) => own.test(path))[0] === kind).reduce((sum, [, size]) => sum + size, 0)]), whole = kinds.reduce((sum, [, size]) => sum + size, 0), over = whole > most * 1e6;
    console.log(`${home}, ${name}: ${ready.failed ? `not shown: ${ready.failed.replace(/\s+/g, ' ')}` : `${mb(whole)} of ${most} MB${over ? ', TOO MUCH' : ''} (${ready.backend}, tier ${ready.tier})`}`);
    console.log(`  ${kinds.filter(([, size]) => size > 0).sort((a, b) => b[1] - a[1]).map(([kind, size]) => `${kind} ${mb(size)}`).join(', ')}`);
    if (over) console.log(`  largest: ${[...sent].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([path, size]) => `${path} ${mb(size)}`).join(', ')}`);
    if (missing.size > 0) console.log(`  not there: ${[...missing].join(', ')}`);
    if (over || ready.failed) process.exitCode = 1;
  }
} finally { await browser.close(); server.close(); }
