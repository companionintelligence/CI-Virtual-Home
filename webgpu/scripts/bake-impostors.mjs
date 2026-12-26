// Bakes the pictures of distant plants to compressed KTX2: pnpm bake:impostors [folder for the raw texels] [--only=oak,birch]. Run it again after changing a pictured species or impostorAtlas.ts.
import './help.mjs';
import { writeFileSync } from 'node:fs';
import { encodeToKTX2 } from 'ktx2-encoder';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7), raw = process.argv.slice(2).find((a) => !a.startsWith('--'));
const server = await createServer({ server: { port: 5197, strictPort: false }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
let sheets;
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e));
  page.on('console', (m) => { if (m.type() === 'error') console.error(m.text()); });
  await page.goto(`${server.resolvedUrls.local[0]}scripts/bake/index.html${only ? `?only=${only}` : ''}`);
  sheets = await (await page.waitForFunction(() => window.ready, null, { timeout: 600_000 })).jsonValue();
} finally { await browser.close(); await server.close(); }

for (const { name, srgb, width, height, data: text } of sheets) {
  const data = new Uint8Array(Buffer.from(text, 'base64'));
  if (raw) writeFileSync(`${raw}/${name}.rgba`, data);
  const file = await encodeToKTX2(data, { generateMipmap: true, isKTX2File: true, isUASTC: false, qualityLevel: 60, compressionLevel: 4, isPerceptual: srgb, isSetKTX2SRGBTransferFunc: srgb, imageDecoder: async () => ({ width, height, data }) });
  writeFileSync(new URL(`../public/impostors/${name}.ktx2`, import.meta.url), file);
  console.log(name, width, height, `${(file.length / 1000).toFixed(0)} kB`);
}
