// Walks around and through homes and prints what the views cost and what fills the GPU's memory: node scripts/measure.mjs [home | default]... [--tier=2] [--webgl] [--size=1920x1080] [--memory]
import './help.mjs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const args = process.argv.slice(2), homes = args.filter((a) => !a.startsWith('--')), flags = args.filter((a) => a.startsWith('--')).map((a) => a.slice(2)), size = flags.find((f) => f.startsWith('size='))?.slice(5) ?? '1920x1080', [width, height] = size.split('x').map(Number);
if (homes.length === 0) homes.push('default', 'aurora', 'mediterranean', 'city-one-bed');
const port = 5800 + Math.floor(Math.random() * 90), server = await createServer({ cacheDir: resolve(process.env.TMPDIR ?? '/tmp', `measure-vite-${port}`), server: { port, hmr: false, watch: null }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-webgpu-developer-features', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
const at = (list, share) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * share))], f = (v) => (v ?? NaN).toFixed(2);
try {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => { console.error(e.stack ?? e.message); process.exitCode = 1; });
  const first = homes[0] === 'default' ? '' : `house=${homes[0]}&`;
  await page.goto(`${server.resolvedUrls.local[0]}sandbox/home.html?${first}lean&${flags.filter((x) => !/^(size|memory)/.test(x)).join('&')}`);
  await page.waitForFunction(() => window.ready, null, { timeout: 90_000 });
  for (const home of homes) {
    const costs = await page.evaluate((id) => window.walk(id), home === 'default' ? null : home), worst = (key, n = 3) => [...costs].sort((a, b) => b[key] - a[key]).slice(0, n);
    const line = (key, digits = f) => `${key} median ${digits(at(costs.map((c) => c[key]), 0.5))}, 95 % ${digits(at(costs.map((c) => c[key]), 0.95))}, worst ${worst(key).map((c) => `${digits(c[key])} (${c.name})`).join(', ')}`;
    console.log(`${home}: ${costs.length} views at ${size}\n  ${costs[0].gpu === null ? 'gpu: no timer' : line('gpu')}\n  ${line('cpu')}\n  ${line('draws', String)}\n  ${line('triangles', (n) => `${Math.round(n / 1000)}k`)}`);
    if (!flags.includes('memory')) continue;
    const held = await page.evaluate(() => { const { memory, resources } = window.lab.renderer.info; return { total: memory.total, list: [...resources].map(({ type, name, size }) => ({ type, name, size })) }; }), groups = new Map();
    for (const { type, name, size } of held.list) { const key = `${type.replace(/s$/, '')} ${name || '(no name)'}`, g = groups.get(key) ?? { n: 0, size: 0 }; g.n++; g.size += size; groups.set(key, g); }
    console.log(`  memory ${(held.total / 1e6).toFixed(0)} MB`);
    for (const [key, { n, size }] of [...groups].sort((a, b) => b[1].size - a[1].size).slice(0, 24)) console.log(`    ${(size / 1e6).toFixed(1).padStart(6)} MB  ${n} x ${key}`);
  }
} finally { await browser.close(); await server.close(); }
