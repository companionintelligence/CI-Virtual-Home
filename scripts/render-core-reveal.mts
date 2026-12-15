#!/usr/bin/env -S node --experimental-strip-types
// Opt-in portrait shot. Only the disposable editor page gets this preset and roof pose.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { parseArgs } from 'node:util';
import type { FtueSeg, StoryTrack } from '../assets/story/track.js';
import { encodeArgs } from './film/ads-encode.mts';
import { chromiumFor, glArgs, glMode } from './film/ads-lib.mts';
import { LAUNCH_ARGS, loadPlaywright, ROOT, serve, stubGoogleFonts } from './portal-lib.mts';

const { values } = parseArgs({ options: {
  smoke: { type: 'boolean' }, video: { type: 'boolean' }, out: { type: 'string' }, help: { type: 'boolean' },
} });
if (values.help || !!values.smoke === !!values.video) {
  console.log('node --experimental-strip-types scripts/render-core-reveal.mts (--smoke | --video) [--out parent-directory]');
  process.exit(values.help ? 0 : 2);
}
const house = 'seraphine';
const settings = { shot: 'core-reveal', res: values.smoke ? '360' : '1080', aspect: '9:16', fps: 30 };

// Executed in Chromium. Seraphine's library desk sits under the west shed roof,
// beyond the upper slab. Approach through that opening, then level out at the Core.
async function begin(settings: { shot: string; res: string; aspect: string; fps: number }) {
  const runtime = './assets/story/runtime.js';
  const { presetFromStory } = await import(runtime);
  const { house, presets } = window.__houseDebug();
  const { hero, bounds } = house.anchors;
  const visibility = window.__houseVisibility;
  const roofs = visibility.trackedRoofs.map(obj => ({ obj, y: obj.position.y }));
  if (!roofs.length || !hero?.coreBox) throw new Error('Missing roof or Companion Core geometry');
  const key = `house:${house.id}:${settings.shot}`;
  const duration = 6, n = duration * 60 + 1;
  const seg: FtueSeg = {
    k: 'ftue', t0: 0, t1: duration, n, pos: [], look: [], fov: [], roof: [],
    cw: Array(n).fill(0), tan: Array(n).fill(0), compose: null, beats: ['core-reveal'],
  };
  const ease = (a: number, b: number, t: number) => {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const centre = new window.__THREE.Vector3((bounds.minX + bounds.maxX) / 2, 3.8, (bounds.minZ + bounds.maxZ) / 2);
  const core = new window.__THREE.Vector3(hero.x, hero.centreY, hero.z);
  const deg = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const aim = centre.clone().lerp(core, ease(0.08, 0.37, t));
    // Ease log distance to carry motion from a whole house down to a 23 cm device.
    const range = 48 * Math.pow(0.71 / 48, ease(0.105, 0.92, t));
    const pitch = deg * (32 + 54 * ease(0.12, 0.39, t) - 68 * ease(0.63, 0.97, t));
    const yaw = deg * (23 + 53 * ease(0.19, 0.94, t));
    const r = range * Math.cos(pitch);
    seg.pos.push(aim.x + r * Math.sin(yaw), aim.y + range * Math.sin(pitch), aim.z + r * Math.cos(yaw));
    seg.look.push(aim.x, aim.y, aim.z);
    seg.fov.push(53); // Keep both front corners in the portrait crop at the closest approach.
    seg.roof.push(1 - ease(0.24, 0.38, t));
  }
  const track: StoryTrack = {
    v: 1, duration, segs: [seg], beats: {}, core: hero.coreBox,
    events: { press: null, ramp: 0, cuts: [], enter: null },
    film: { parts: [], duration }, stats: { maxYawRate: 0, maxPitchRate: 0, cuts: 0, routed: 0, notes: [] },
  };
  const preset = presets[key] = presetFromStory(window.__THREE, track, { name: 'Core reveal' });
  const release = visibility.shotPose((frame, touch) => {
    if (frame.preset !== preset) return;
    const lift = 5 * ease(0.06, 0.38, frame.t);
    for (const { obj, y } of roofs) touch(obj).position.y = y + lift;
  });
  (window as any).__endReveal = () => {
    window.__houseRenderEnd();
    release();
    delete presets[key];
    if (roofs.some(({ obj, y }) => obj.position.y !== y)) throw new Error('Roof pose was not restored');
  };
  const info = window.__houseRenderBegin(settings);
  await window.__houseComposerWarm(settings);
  const canvas = document.createElement('canvas');
  canvas.width = info.w;
  canvas.height = info.h;
  const g = canvas.getContext('2d')!;
  const font = new FontFace('Reveal', 'url(./assets/fonts/manrope-latin-var.woff2)', { weight: '400 800' });
  (document.fonts as FontFaceSet & { add(face: FontFace): void }).add(await font.load());
  (window as any).__revealFrame = (i: number) => {
    window.__houseRenderFrames(i, 1, null);
    g.drawImage(window.__houseDebug().renderer.domElement, 0, 0);
    const t = i / (info.frames - 1);
    const opening = t < .5;
    const opacity = opening ? 1 - ease(.26, .36, t) : ease(.61, .7, t);
    if (opacity > 0) {
      g.save();
      g.scale(info.w / 1080, info.h / 1920);
      g.globalAlpha = opacity;
      const fade = g.createLinearGradient(0, 960, 0, 1770);
      fade.addColorStop(0, 'rgba(4,22,32,0)');
      fade.addColorStop(1, '#041620');
      g.fillStyle = fade;
      g.fillRect(0, 960, 1080, 960);
      g.fillStyle = '#fff';
      g.font = '800 79px Reveal';
      g.fillText(opening ? 'What runs this' : 'Companion Core', 84, 1360);
      g.font = '700 74px Reveal';
      g.fillText(opening ? 'smart home?' : 'Your own server.', 84, 1455);
      if (!opening) {
        g.fillStyle = '#85efce';
        g.font = '800 49px Reveal';
        g.fillText('Get it at ci.computer', 86, 1560);
      }
      g.restore();
    }
    return canvas.toDataURL('image/jpeg', .95).split(',')[1];
  };
  return info;
}

async function render(page: any, out: string) {
  const info = await page.evaluate(begin, settings);
  const grab = async (i: number) => {
    const jpg = await page.evaluate((i: number) => (window as any).__revealFrame(i), i);
    if (!jpg?.startsWith('/9j/')) throw new Error(`Missing JPEG at frame ${i}`);
    return Buffer.from(jpg, 'base64');
  };
  if (values.smoke) {
    const samples = [0, 0.23, 0.38, 0.45, 0.55, 0.72, 1].map(t => Math.round(t * (info.frames - 1)));
    const lift = samples[1];
    let lifted: Buffer;
    for (const i of samples) {
      const image = await grab(i);
      writeFileSync(path.join(out, `frame-${String(i).padStart(3, '0')}.jpg`), image, { flag: 'wx' });
      if (i === lift) lifted = image;
    }
    if (!(await grab(lift)).equals(lifted)) throw new Error('Roof lift changed after seeking back');
    console.log(`${info.w}×${info.h} frames ${samples.join(', ')}. Frame ${lift} repeated byte for byte.`);
    return;
  }

  async function* frames() {
    for (let i = 0; i < info.frames; i++) {
      yield await grab(i);
      if ((i + 1) % 30 === 0) console.log(`${i + 1}/${info.frames} frames`);
    }
  }
  const file = path.join(out, 'seraphine-core-reveal.mp4');
  const ff = spawn('ffmpeg', encodeArgs({ fps: info.fps, from: info, out: info, file }), { stdio: ['pipe', 'ignore', 'inherit'] });
  const [[code]] = await Promise.all([once(ff, 'close'), pipeline(frames(), ff.stdin)]);
  if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
  console.log(file);
}

const parent = path.resolve(values.out || tmpdir());
mkdirSync(parent, { recursive: true });
const out = mkdtempSync(path.join(parent, 'core-reveal-'));
console.log(out);
const pw = await loadPlaywright();
const srv = await serve(ROOT);
try {
  const browser = await pw.chromium.launch({ headless: true, executablePath: chromiumFor(pw).executablePath, args: process.env.PORTAL_GL === 'egl' ? LAUNCH_ARGS : glArgs(glMode(undefined)) });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1 });
    const errors: Error[] = [];
    page.on('pageerror', (e: Error) => errors.push(e));
    await stubGoogleFonts(page, srv.origin);
    if (values.smoke) await page.addInitScript(() => {
      window.__houseSupersample = 1;
      (window as any).__fillNoWarm = true;
    });
    await page.goto(srv.url(`room-creator.html?house=${house}`), { waitUntil: 'domcontentloaded' });
    await page.waitForFunction((id: string) => document.documentElement.dataset.houseReady === id, house, { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    try { await render(page, out); }
    finally { await page.evaluate(() => (window as any).__endReveal?.()); }
    if (errors.length) throw errors[0];
  } finally { await browser.close(); }
} finally { await srv.close(); }
