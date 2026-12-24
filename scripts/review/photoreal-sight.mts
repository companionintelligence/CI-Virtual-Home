#!/usr/bin/env -S node --experimental-strip-types
// Does the photoreal player skip anything a visitor could have seen? (assets/photoreal.ts, "what cannot be seen is not drawn")
//
//   node --experimental-strip-types scripts/review/photoreal-sight.mts lakecabin        (about 30 s; needs a GPU)
//
// It stands at random places in every room and in every doorway, looks a random way, draws the picture with and without the skipping and
// counts the pixels that differ. Run it after a bake. Expect a few dozen pixels of half a million: parts under two pixels across.
import { loadPlaywright, serve, stubGoogleFonts, ROOT } from '../portal-lib.mts';
import fs from 'node:fs';
import path from 'node:path';
const house = process.argv[2] || 'lakecabin', spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'houses', `${house}.json`), 'utf8'));
const b = await (await loadPlaywright()).chromium.launch({ headless: true, channel: 'chromium', args: ['--use-gl=angle', '--use-angle=default', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
const srv = await serve(ROOT), p = await b.newPage({ viewport: { width: 960, height: 540 } }); await stubGoogleFonts(p, srv.origin);
await p.goto(`${srv.url('room-creator.html')}?mode=view&house=${house}&shot=orbit&play=0&tod=day&surfaceAudit=1&no=reflections`); await p.waitForFunction(() => document.documentElement.dataset.viewer === 'ready', null, { timeout: 120000 });
const rooms = spec.levels.flatMap((l: any) => l.rooms.filter((r: any) => r.program !== 'outdoor').map((r: any) => ({ name: r.name, y: l.y || 0, ...r.bounds })));
const text = fs.readFileSync(path.join(ROOT, 'assets', 'photoreal', `light-${house}-day.ts`), 'utf8'), meta = JSON.parse(text.match(/LIGHT_META = (\{.*\});/)![1]);
const out: any = await p.evaluate(async ({ rooms, meta }: any) => {
  const S = (window as any).__houseViewer.surfaceAudit, D = (window as any).__houseDebug(), P = (window as any).__houseViewer.photoreal, r = D.renderer, gl = r.getContext(), c = D.camera, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4);
  let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, out: any = { size: [w, h], frames: 0, worst: [], calls: [0, 0] }; const real = P.cull;
  const shoot = (px: Uint8Array, on: boolean) => { P.cull = on ? real : () => {}; S.render(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return S.metrics().drawCalls; };
  S.setCamera({ position: [rooms[0].x + rooms[0].w / 2, rooms[0].y + 1.5, rooms[0].z + rooms[0].d / 2], target: [0, 1, 0], fov: 62 }); for (let i = 0; i < 80; i++) S.render(); await new Promise(f => setTimeout(f, 1500));
  out.near = c.near; const spots: any[] = [];
  for (const q of rooms) for (let k = 0; k < 14; k++) { const e = Math.min(.4, q.w * .3, q.d * .3); spots.push([q.name, q.x + e + rnd() * (q.w - 2 * e), q.y + 1 + rnd() * .9, q.z + e + rnd() * (q.d - 2 * e)]); }
  for (const [a, , ax, line, from, to] of meta.doors) for (let k = 0; k < 8; k++) { const v = from + (to - from) * (.35 + .3 * rnd()), u = line - .45 + .9 * rnd(); spots.push([meta.rooms[a].name + ' doorway', ax ? v : u, meta.rooms[a].y + 1 + rnd() * .7, ax ? u : v]); }
  for (const [name, x, y, z] of spots) { const q = { name }, t = rnd() * 6.283; c.position.set(x, y, z); c.lookAt(x + Math.cos(t), y - .15 + rnd() * .3, z + Math.sin(t)); c.updateMatrixWorld(true);
    const off = shoot(B, false), on = shoot(A, true); out.frames++; out.calls[0] += off; out.calls[1] += on; let n = 0, m = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 8) n++; if (d > m) m = d; } if (n) out.worst.push([n, m, q.name, +x.toFixed(2), +y.toFixed(2), +z.toFixed(2), +t.toFixed(2)]);
  }
  P.cull = real; out.differ = out.worst.length; out.worst = out.worst.sort((a: any, b: any) => b[0] - a[0]).slice(0, 14); out.calls = out.calls.map((v: number) => Math.round(v / out.frames)); return out; }, { rooms, meta });
console.log(house, JSON.stringify({ ...out, worst: undefined })); for (const w of out.worst) console.log('  ', w.join(' ')); await b.close(); await srv.close();
if (out.worst.length && out.worst[0][0] > out.size[0] * out.size[1] * .0005) { console.error(`${house}: something a visitor can see is skipped`); process.exitCode = 1; }
