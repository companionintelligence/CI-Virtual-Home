// Films what moves in a home when nobody acts, for whoever places or judges it: node scripts/film.mjs <shots.json> [--out=<folder>] [--only=<name>,...] [--size=1280x720] [--still] [--off]
// A shot is { name, place, seconds, still } with the camera of scripts/stills.json, and any of `weather`, `hour`, `mobile`, `to` (a second camera to glide to) and `at` (seconds on
// the one clock). Every frame is drawn on that clock, so a film is the same each time however busy the computer is. --still leaves one picture of each shot, --off films without the living things.
import './help.mjs';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const { positionals: [file], values: { out, only, size, still, off } } = parseArgs({ allowPositionals: true, options: { out: { type: 'string', default: 'film' }, only: { type: 'string' }, size: { type: 'string', default: '1280x720' }, still: { type: 'boolean', default: false }, off: { type: 'boolean', default: false } } });
if (!file) throw new Error('Which shots? node scripts/film.mjs <shots.json>');
const wanted = only?.split(','), shots = JSON.parse(readFileSync(file, 'utf8')).filter((s) => !wanted || wanted.some((w) => s.name.startsWith(w))), [width, height] = size.split('x').map(Number), RATE = 30;
const server = await createServer({ root: resolve(import.meta.dirname, '..'), cacheDir: join(tmpdir(), 'film-vite'), server: { port: 5900 + Math.floor(Math.random() * 90), hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });

/** Runs in the page: draws the next `count` pictures of a shot, two steps of the clock each. */
const draw = async ({ from, count, total, still, to }) => {
  const { lab } = window, { camera, renderer } = lab, pictures = [];
  for (let i = from; i < from + count; i++) {
    if (to) {
      const t = i / Math.max(1, total - 1), s = t * t * (3 - 2 * t), yaw = (still.yaw + (to.yaw - still.yaw) * s) * Math.PI / 180, eye = still.eye.map((v, k) => v + (to.eye[k] - v) * s);
      camera.position.set(...eye); camera.lookAt(eye[0] - Math.sin(yaw), eye[1], eye[2] - Math.cos(yaw));
    }
    lab.frame(); lab.frame();
    const bitmap = await createImageBitmap(renderer.domElement), sheet = new OffscreenCanvas(bitmap.width, bitmap.height);
    sheet.getContext('2d').drawImage(bitmap, 0, 0); bitmap.close();
    const bytes = new Uint8Array(await (await sheet.convertToBlob({ type: 'image/jpeg', quality: 0.93 })).arrayBuffer());
    let text = '';
    for (let k = 0; k < bytes.length; k += 0x8000) text += String.fromCharCode(...bytes.subarray(k, k + 0x8000));
    pictures.push(btoa(text));
  }
  return pictures;
};

let page = null, open = '';
try {
  for (const shot of shots) {
    const { name, place, seconds = 4, still: camera, to, weather, hour, mobile, at } = shot, address = `sandbox/stills.html?place=${place}&still=none${off ? '' : '&living'}${mobile ? '&mobile&tier=1' : ''}`;
    const light = `${address} ${weather} ${hour}`;
    if (light !== open) {
      await page?.close();
      page = await browser.newPage({ viewport: { width, height } });
      page.on('pageerror', (e) => { console.error(`${name}: ${e.stack ?? e.message}`); process.exitCode = 1; });
      page.on('console', (m) => { if (m.type() === 'error') console.error(`${name}: ${m.text().slice(0, 500)}`); });
      await page.goto(`${server.resolvedUrls.local[0]}${address}`);
      await page.waitForFunction(() => window.ready, null, { timeout: 240_000 });
      open = light;
    }
    const aimed = { rise: 0, ...camera, ...(weather ? { weather } : {}), ...(hour !== undefined ? { hour } : {}) };
    await page.evaluate(([s, w, h]) => window.take(s, w, h, 1), [aimed, width, height]);
    if (at !== undefined) await page.evaluate((t) => { const { lab } = window; lab.advance(t - lab.time); for (let i = 0; i < 40; i++) lab.frame(); }, at);
    const total = still ? 1 : Math.round(seconds * RATE), shown = { total, still: camera, to };
    if (still) { const [p] = await page.evaluate(draw, { from: 0, count: 1, ...shown }); writeFileSync(join(out, `${name}.jpg`), Buffer.from(p, 'base64')); console.log(join(out, `${name}.jpg`)); continue; }
    const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(RATE), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', join(out, `${name}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok) => ffmpeg.on('close', ok));
    for (let from = 0; from < total; from += 15) for (const p of await page.evaluate(draw, { from, count: Math.min(15, total - from), ...shown })) ffmpeg.stdin.write(Buffer.from(p, 'base64'));
    ffmpeg.stdin.end();
    await done;
    console.log(join(out, `${name}.mp4`));
  }
} finally { await browser.close(); await server.close(); }
