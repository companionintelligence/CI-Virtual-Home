// Renders dev pages on real GPU hardware and fails on any console error: [SIZE=390x844] node scripts/shoot.mjs <out-dir> <path>...
import './help.mjs';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const [out, ...paths] = process.argv.slice(2), [width, height] = (process.env.SIZE ?? '1280x720').split('x').map(Number);
mkdirSync(out, { recursive: true });
// Its own cache and no reloading: several of these run side by side while the sources change.
const server = await createServer({ cacheDir: resolve(out, '.vite'), server: { port: 5300 + Math.floor(Math.random() * 600), strictPort: false, hmr: false, watch: null }, logLevel: 'silent' });
await server.listen();
const origin = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
let failed = false;
try {
  const queue = [...paths.entries()];
  const shoot = async (i, path) => {
    const page = await browser.newPage({ viewport: { width, height } });
    const problems = [], notes = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text().slice(0, 1500)}`); else if (m.type() === 'info') notes.push(m.text().slice(0, 1800)); });
    page.on('pageerror', (e) => problems.push(`pageerror: ${(e.stack || String(e.message)).slice(0, 1500)}`));
    // An uncaught error before the page is ready means it never will be. A 5xx or a missing export is a source file caught half written: try again shortly.
    let ready = null;
    for (let attempt = 0; attempt < 6 && !ready; attempt++) {
      problems.length = notes.length = 0;
      if (attempt > 0) await page.waitForTimeout(4000);
      let stop, halfWritten = false;
      const broken = new Promise((done) => { stop = () => setTimeout(done, 500, null); });
      const onError = (e) => { halfWritten ||= /does not provide an export/.test(e.message); stop(); }, onResponse = (r) => { if (r.status() >= 500) { halfWritten = true; stop(); } };
      page.on('pageerror', onError); page.on('response', onResponse);
      await page.goto(`${origin}${path}`);
      ready = await Promise.race([broken, page.waitForFunction(() => window.ready, null, { timeout: 60_000 }).then((h) => h.jsonValue(), (e) => { if (!halfWritten) problems.push(String(e).slice(0, 200)); return null; })]);
      page.off('pageerror', onError); page.off('response', onResponse);
      if (!halfWritten) break;
    }
    const file = join(out, `${i}.png`);
    await page.screenshot({ path: file });
    console.log(path, JSON.stringify(ready), file);
    for (const note of notes) console.log('  ', note);
    for (const p of [...new Set(problems)].slice(0, 6)) console.log('  ', p);
    if (!ready || problems.some((p) => !p.startsWith('warning'))) failed = true;
    await page.close();
  };
  // Two pages at a time: faster than one by one, and still few enough for one GPU that others share.
  await Promise.all([0, 1].map(async () => { for (let next = queue.shift(); next; next = queue.shift()) await shoot(...next); }));
} finally { await browser.close(); await server.close(); }
process.exit(failed ? 1 : 0);
