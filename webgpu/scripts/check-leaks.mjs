// Goes from home to home and back, and fails if the GPU holds more after the second round than after the first: node scripts/check-leaks.mjs [home]... [--tier=2] [--webgl]
import './help.mjs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const args = process.argv.slice(2), homes = args.filter((a) => !a.startsWith('--')), options = args.filter((a) => a.startsWith('--')).map((a) => a.slice(2)).join('&');
if (homes.length === 0) homes.push('aurora', 'lakecabin', 'payorote');
const port = 5900 + Math.floor(Math.random() * 90), server = await createServer({ cacheDir: resolve(process.env.TMPDIR ?? '/tmp', `leaks-vite-${port}`), server: { port, hmr: false, watch: null }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { console.error(e.stack ?? e.message); process.exitCode = 1; });
  await page.goto(`${server.resolvedUrls.local[0]}sandbox/home.html?house=${homes[0]}&lean&${options}`);
  await page.waitForFunction(() => window.ready, null, { timeout: 60_000 });
  const round = async () => {
    const held = {};
    for (const home of homes) held[home] = await page.evaluate(async (id) => {
      await window.visit(id);
      const { memory, resources } = window.lab.renderer.info, names = {};
      for (const { type, name } of resources) names[`${type} ${name}`] = (names[`${type} ${name}`] ?? 0) + 1;
      return { memory: { ...memory }, names };
    }, home);
    return held;
  };
  // The first round compiles shaders and grows the shared textures to the largest home.
  await round();
  const first = await round(), second = await round();
  for (const home of homes) {
    // The size of a shader changes with the number of digits in its names.
    for (const held of [first[home], second[home]]) { held.memory.total -= held.memory.programsSize; delete held.memory.programsSize; }
    const grown = Object.entries(second[home].memory).filter(([key, value]) => value > first[home].memory[key]).map(([key, value]) => `${key} +${value - first[home].memory[key]}`);
    const extra = Object.entries(second[home].names).filter(([key, n]) => n > (first[home].names[key] ?? 0)).map(([key, n]) => `${n - (first[home].names[key] ?? 0)} x ${key}`);
    console.log(home, `${(second[home].memory.total / 1e6).toFixed(1)} MB, ${second[home].memory.textures} textures, ${second[home].memory.geometries} geometries`, grown.length ? `LEAK ${grown.join(', ')}\n   ${extra.slice(0, 12).join('\n   ')}` : 'ok');
    if (grown.length) process.exitCode = 1;
  }
} finally { await browser.close(); await server.close(); }
