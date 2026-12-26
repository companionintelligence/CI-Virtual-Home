// Opens places at every quality level, on WebGPU and on WebGL 2, and fails when a shader does not compile or the picture stays empty: node scripts/check-shaders.mjs [place]... [--tier=0,1,2] [--on=webgl,webgpu]
import './help.mjs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const args = process.argv.slice(2), option = (name, standard) => (args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? standard).split(','), places = args.filter((a) => !a.startsWith('--'));
if (places.length === 0) places.push('flowerycottage', 'startup-loft');
const port = 5900 + Math.floor(Math.random() * 90), server = await createServer({ cacheDir: join(process.env.TMPDIR ?? '/tmp', `shaders-vite-${port}`), server: { port, hmr: false, watch: null }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
/** Outside in the sun, and in the middle of the largest room by day and by lamplight. */
const views = () => {
  const { box: { min, max } } = window.plan.rooms.filter((r) => r.indoor).sort((a, b) => (b.box.max[0] - b.box.min[0]) * (b.box.max[2] - b.box.min[2]) - (a.box.max[0] - a.box.min[0]) * (a.box.max[2] - a.box.min[2]))[0], middle = [(min[0] + max[0]) / 2, min[1] + 1.6, (min[2] + max[2]) / 2];
  return [{ eye: [0, 1.7, 18], weather: 'bright-midday' }, { eye: middle, weather: 'bright-midday' }, { eye: middle, weather: 'blue-hour' }].map((v) => ({ yaw: 0, pitch: 0, lens: 24, rise: 0, ...v }));
};
try {
  for (const on of option('on', 'webgl,webgpu')) for (const tier of option('tier', '0,1,2')) for (const place of places) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), faults = [];
    if (on === 'webgl') await page.addInitScript(() => { Object.defineProperty(navigator, 'gpu', { value: undefined, configurable: true }); });
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) faults.push(m.text()); });
    page.on('pageerror', (e) => faults.push(e.stack ?? e.message));
    let even = 0;
    try {
      await page.goto(`${server.resolvedUrls.local[0]}sandbox/stills.html?place=${place}&still=none&round=16&tier=${tier}`);
      await page.waitForFunction(() => window.ready, null, { timeout: 240_000 });
      for (const view of await page.evaluate(views)) even += await page.evaluate(async (still) => {
        const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${await window.take(still, 640, 360, 1)}`)).blob()), pen = new OffscreenCanvas(64, 36).getContext('2d');
        pen.drawImage(picture, 0, 0, 64, 36);
        const { data } = pen.getImageData(0, 0, 64, 36), light = Array.from({ length: 64 * 36 }, (_, i) => data[i * 4 + 1]), mean = light.reduce((a, b) => a + b) / light.length;
        return Math.sqrt(light.reduce((a, b) => a + (b - mean) ** 2, 0) / light.length) < 4 ? 1 : 0;
      }, view);
      if (even > 0) faults.push(`${even} empty pictures`);
    } catch (e) { faults.push(String(e)); }
    console.log(`${faults.length ? 'FAIL' : 'ok  '} ${on} level ${tier} ${place}`, faults.length ? `${faults.length} faults, the first:\n${faults[0].slice(0, 1200)}` : '');
    if (faults.length) process.exitCode = 1;
    await page.close();
  }
} finally { await browser.close(); await server.close(); }
