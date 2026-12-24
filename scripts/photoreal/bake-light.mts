#!/usr/bin/env -S node --experimental-strip-types
// The light bake of the photoreal homes (assets/photoreal.ts reads it):
//
//   node --experimental-strip-types scripts/photoreal/bake-light.mts [--houses lakecabin,mesamariposa] [--hours day,golden] [--rays 2048]
//   node --experimental-strip-types scripts/photoreal/bake-light.mts --only sees     the lines of sight alone, into the files there are (seconds)
//
// It opens the home in the player (built with ?no=photoreal, walls up, roof on), takes every opaque triangle with its mean colour,
// and path-traces two things per room on the CPU: irradiance on a grid of probes (order-1 spherical harmonics) and what the room
// looks like from its middle (an octahedral map, for reflections). Out: assets/photoreal/light-<house>-<hour>.ts. Seeded: a rerun
// on the same tree writes the same bytes. Re-run after a change to one of these homes' layout, colours or hours.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { ROOT, loadPlaywright, serve, stubGoogleFonts, parseArgs } from '../portal-lib.mts';
import { buildBvh, createTracer, mulberry, type Job, type Light, type Mesh } from './tracer.mts';

const args = parseArgs(process.argv.slice(2)), HOUSES = (args.houses || 'lakecabin,mesamariposa').split(','), HOURS = (args.hours || 'day,golden').split(',');
const RAYS = Number(args.rays || 2048), OCTA = 64, OCTA_RAYS = Number(args['octa-rays'] || 192), STEP = .28, BOUNCES = 5;
const THREADS = Math.max(1, Math.min(Number(args.threads || 16), os.availableParallelism() - 4));
const half = (() => { const f = new Float32Array(1), u = new Uint32Array(f.buffer); return (v: number) => { f[0] = Math.max(-65504, Math.min(65504, v)); const x = u[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) return e < -10 ? s : s | (((m | 0x800000) >> (1 - e)) + 0x1000 >> 13); return s | Math.min(0x7bff, (e << 10) + ((m + 0x1000) >> 13)); }; })();

// Runs in the page: world-space triangles with the mean linear colour of what is drawn on them.
const EXTRACT = `(() => {
  const { scene } = __houseDebug(), T = __THREE, lin = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), means = new Map();
  const mean = t => { if (!t) return [1, 1, 1]; if (means.has(t.source)) return means.get(t.source);
    let d = t.image.data, n = t.format === T.RGBAFormat ? 4 : 0;
    if (!d) { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.drawImage(t.image, 0, 0, 32, 32); d = x.getImageData(0, 0, 32, 32).data; n = 4; }
    const m = [0, 0, 0]; let k = 0; const step = Math.max(1, Math.floor(d.length / n / 4096)) * n; if (n) for (let i = 0; i < d.length; i += step, k++) for (let c = 0; c < 3; c++) m[c] += lin(d[i + c] / 255);
    const r = k ? m.map(v => v / k) : [1, 1, 1]; means.set(t.source, r); return r; };
  const pos = [], col = [], em = [], two = [], solid = [], M = new T.Matrix4(), I = new T.Matrix4(), v = new T.Vector3(), ic = new T.Color(); let seenLights = [];
  scene.updateMatrixWorld(true);
  scene.traverseVisible(o => {
    if (o.isDirectionalLight && o.castShadow) seenLights.push({ dir: o.position.clone().sub(o.target.position).normalize().toArray(), color: o.color.toArray(), intensity: o.intensity });
    if (!o.isMesh || !o.geometry.attributes.position || o.name === 'Sky' || /shadow|sky/i.test(o.name)) return;
    const g = o.geometry, p = g.attributes.position, ix = g.index, vc = g.attributes.color, mats = [].concat(o.material), total = ix ? ix.count : p.count;
    // what stands between two rooms: walls, floors and ceilings, never a door (it opens), a pane or a piece of furniture
    let root = o, door = false; while (root.parent && root.parent !== scene) { if (root.userData.door) door = true; root = root.parent; }
    const wall = !door && (/^(wall|floor|ceiling|finish)$/.test(root.userData.role) || root.userData.isWall) ? 1 : 0;
    const groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: total, materialIndex: 0 }];
    for (let q = 0; q < (o.isInstancedMesh ? o.count : 1); q++) {
      M.copy(o.matrixWorld); let tint = [1, 1, 1];
      if (o.isInstancedMesh) { o.getMatrixAt(q, I); M.multiply(I); if (o.instanceColor) { o.getColorAt(q, ic); tint = ic.toArray(); } }
      if (Math.hypot(M.elements[12], M.elements[14]) > 60 && o.isInstancedMesh) continue;
      for (const gr of groups) {
        const m = mats[gr.materialIndex || 0]; if (!m || !m.visible || !m.color || m.userData.surface === 'water') continue;
        if (m.transparent && (m.opacity < .9 || m.transmission > 0)) continue;             // panes let the light by
        const c = m.color.toArray(), t = mean(m.map), e = m.emissive ? m.emissive.toArray().map(x => x * (m.emissiveIntensity ?? 1)) : [0, 0, 0], bounce = m.userData.bounce;
        for (let i = gr.start; i < Math.min(total, gr.start + gr.count); i += 3) {
          const a = [0, 0, 0];
          for (let k = 0; k < 3; k++) { const j = ix ? ix.getX(i + k) : i + k; v.fromBufferAttribute(p, j).applyMatrix4(M); pos.push(v.x, v.y, v.z); for (let w = 0; w < 3; w++) a[w] += (m.vertexColors && vc ? vc.getComponent(j, w) : 1) / 3; }
          for (let w = 0; w < 3; w++) { col.push(Math.min(.92, c[w] * t[w] * a[w] * tint[w])); em.push(bounce ? 0 : Math.min(8, e[w])); }
          two.push(m.side === T.DoubleSide ? 1 : 0); solid.push(wall);
        }
      }
    }
  });
  const b64 = a => { const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  return { pos: b64(new Float32Array(pos)), col: b64(new Float32Array(col)), em: b64(new Float32Array(em)), two: b64(new Uint8Array(two)), solid: b64(new Uint8Array(solid)), sun: seenLights[0], look: __houseLighting };
})()`;

/** the floor inside the walls that no room is named for (a passage's end, a bay): the largest rectangles left over, each with probes of its own */
function unnamed(lv: any): any[] {
  const S = .1, f = lv.footprint, x0 = Math.min(...f.map((r: any) => r.x)), z0 = Math.min(...f.map((r: any) => r.z)), nx = Math.round((Math.max(...f.map((r: any) => r.x + r.w)) - x0) / S), nz = Math.round((Math.max(...f.map((r: any) => r.z + r.d)) - z0) / S);
  const within = (r: any, x: number, z: number, g: number) => x > r.x - g && x < r.x + r.w + g && z > r.z - g && z < r.z + r.d + g, free = new Uint8Array(nx * nz), out: any[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * S, z = z0 + (j + .5) * S; free[j * nx + i] = f.some((r: any) => within(r, x, z, 0)) && !(lv.rooms || []).some((r: any) => within(r.bounds, x, z, .12)) ? 1 : 0; }
  for (;;) {
    const h = new Int32Array(nx); let best = 0, b = [0, 0, 0, 0];
    for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) h[i] = free[j * nx + i] ? h[i] + 1 : 0; for (let i = 0; i < nx; i++) { let m = 1e9; for (let k = i; k < nx && h[k]; k++) { m = Math.min(m, h[k]); const w = k - i + 1; if (w >= 6 && m >= 6 && w * m > best) { best = w * m; b = [i, j - m + 1, w, m]; } } } }
    if (best < 60) return out;
    out.push({ name: `unnamed ${out.length + 1}`, bounds: { x: x0 + b[0] * S, z: z0 + b[1] * S, w: b[2] * S, d: b[3] * S } });
    for (let j = b[1]; j < b[1] + b[3]; j++) free.fill(0, j * nx + b[0], j * nx + b[0] + b[2]);
  }
}

const srv = await serve(ROOT);
const browser = await (await loadPlaywright()).chromium.launch({ channel: 'chromium', args: ['--use-angle=' + (process.platform === 'darwin' ? 'metal' : 'default'), '--ignore-gpu-blocklist'] });
const f32 = (s: string) => { const b = Buffer.from(s, 'base64'), a = new Float32Array(new SharedArrayBuffer(b.length)); new Uint8Array(a.buffer).set(b); return a; };
const linear = (h: string) => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });

/** which rooms can be seen from which, as a bit set a room: open lines between random points of the two, past nothing but walls, floors and ceilings */
function sightLines(pos: Float32Array, solid: Uint8Array, rooms: any[], tries = 640000): number[] {
  const kept: number[] = []; solid.forEach((s, i) => { if (s) for (let k = 0; k < 9; k++) kept.push(pos[i * 9 + k]); });
  const wall = new Float32Array(kept), mesh: Mesh = { pos: wall, albedo: wall, emit: wall, twoSided: new Uint8Array(0) }, { trace } = createTracer(mesh, buildBvh(wall)), r = mulberry(0x51647), out = rooms.map((_, i) => 1 << i);
  // (a room's box stops at its walls' faces: the visitor may stand in a doorway, so one end reaches to the middle of the wall)
  const point = (q: any, g: number) => [q.x - g + r() * (q.w + 2 * g), q.y + r() * q.h, q.z - g + r() * (q.d + 2 * g)];
  for (let a = 0; a < rooms.length; a++) for (let b = a + 1; b < rooms.length; b++) for (let k = 0; k < tries; k++) {
    const p = point(rooms[a], k & 1 ? .1 : .03), q = point(rooms[b], k & 1 ? .03 : .1), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
    if (l < .05 || !trace(p[0], p[1], p[2], d[0] / l, d[1] / l, d[2] / l, l, true)) { out[a] |= 1 << b; out[b] |= 1 << a; break; }
  }
  return out;
}

const seen = new Map<string, number[]>();   // (the hour does not move a wall)

async function run(workers: Worker[], job: Job, count: number, stride: number) {
  const out = new Float32Array(new SharedArrayBuffer(count * stride * 4)); let next = 0, done = 0; const chunk = job.mode === 'probe' ? 32 : 128;
  await new Promise<void>((ok, bad) => {
    const feed = (w: Worker) => { if (next < count) { const from = next; next = Math.min(count, next + chunk); w.postMessage({ from, to: next, job, out }); } };
    for (const w of workers) { w.removeAllListeners(); w.on('error', bad); w.on('message', (n: number) => { done += n; if (done === count) ok(); else feed(w); }); feed(w); }
  });
  return out;
}

try {
  for (const house of HOUSES) {
    const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'houses', `${house}.json`), 'utf8'));
    for (const hour of HOURS) {
      const t0 = Date.now(), page = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
      await stubGoogleFonts(page, srv.origin);
      await page.goto(`${srv.url('room-creator.html')}?mode=view&house=${house}&shot=orbit&play=0&tod=${hour}&surfaceAudit=1&no=photoreal,sky,batch`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.documentElement.dataset.viewer === 'ready', null, { timeout: 240000 });
      await page.evaluate(() => (window as any).__houseViewer.surfaceAudit.setCamera({ position: [18, 6, 18], target: [0, 1, 0], roof: 'on' }));
      const raw: any = await page.evaluate(EXTRACT); await page.context().close();
      const pos = f32(raw.pos), mesh: Mesh = { pos, albedo: f32(raw.col), emit: f32(raw.em), twoSided: new Uint8Array(new SharedArrayBuffer(pos.length / 9)) };
      mesh.twoSided.set(Buffer.from(raw.two, 'base64'));
      const bvh = buildBvh(pos), t1 = Date.now(), { trace, hit } = createTracer(mesh, bvh);
      const light: Light = { sunDir: raw.sun.dir, sun: raw.sun.color.map((v: number) => v * raw.sun.intensity), sky: raw.look.sky.map(linear).map((c: number[]) => { const l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; return c.map(v => l + (v - l) * .45); }), skyScale: 1.15 }   // a camera set for the room balances most of the sky's blue out;

      // ---- the probes: one grid a room, never sharing a texel with its neighbour, so light cannot leak through a partition
      const rooms: any[] = [];
      for (const [li, lv] of spec.levels.entries()) for (const r of [...(lv.rooms || []), ...unnamed(lv)]) {
        if (r.program === 'outdoor') continue;
        const { x, z, w, d } = r.bounds, inset = .1, h = lv.height + (r.ceiling?.rise || 0);
        rooms.push({ name: r.name, level: li, x: x + inset, z: z + inset, y: lv.y + .08, w: w - 2 * inset, d: d - 2 * inset, h: h - .16, nx: Math.ceil((w - .2) / STEP) + 1, nz: Math.ceil((d - .2) / STEP) + 1 });
      }
      const sees = seen.get(house) || sightLines(pos, Buffer.from(raw.solid, 'base64'), rooms); seen.set(house, sees); const file = path.join(ROOT, 'assets', 'photoreal', `light-${house}-${hour}.ts`);
      if (args.only === 'sees') {
        const text = fs.readFileSync(file, 'utf8'), meta = JSON.parse(text.match(/LIGHT_META = (\{.*\});/)![1]); if (meta.rooms.length !== rooms.length) throw new Error(`${house}: its rooms have changed: bake it whole`);
        fs.writeFileSync(file, text.replace(/LIGHT_META = \{.*\};/, () => `LIGHT_META = ${JSON.stringify({ ...meta, sees })};`));
        console.log(`${house} ${hour}: in ${((Date.now() - t0) / 1e3).toFixed(1)} s\n` + rooms.map((r, i) => `  ${r.name}: not ${rooms.filter((_, k) => !(sees[i] >> k & 1)).map(q => q.name).join(', ') || '(sees all)'}`).join('\n')); continue;
      }
      const NY = Math.ceil(Math.max(...rooms.map(r => r.h)) / .34) + 1, W = 64; let sx = 0, sz = 0, row = 0;
      for (const r of [...rooms].sort((a, b) => b.nz - a.nz || b.nx - a.nx)) { if (sx + r.nx > W) { sx = 0; sz += row; row = 0; } r.ax = sx; r.az = sz; sx += r.nx; row = Math.max(row, r.nz); }
      const D = sz + row, pts: number[] = [], where: number[] = [];
      for (const r of rooms) for (let k = 0; k < r.nz; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < r.nx; i++) {
        pts.push(r.x + r.w * i / (r.nx - 1), r.y + r.h * j / (NY - 1), r.z + r.d * k / (r.nz - 1)); where.push(((r.az + k) * NY + j) * W + r.ax + i);
      }
      const workers = Array.from({ length: THREADS }, () => new Worker(new URL('./tracer.mts', import.meta.url), { workerData: { photoreal: true, mesh, bvh } }));
      const probes = await run(workers, { points: new Float32Array(pts), rays: RAYS, bounces: BOUNCES, light, mode: 'probe', size: 0 }, pts.length / 3, 13), t2 = Date.now();

      // a probe buried in a wall or a wardrobe sees back faces: it takes the mean of its sound neighbours, ring by ring
      let base = 0, buried = 0;
      for (const r of rooms) {
        const n = r.nx * NY * r.nz, ok = new Uint8Array(n); for (let i = 0; i < n; i++) ok[i] = probes[(base + i) * 13 + 12] < .18 ? 1 : 0;
        buried += n - ok.reduce((a, b) => a + b, 0);
        for (let pass = 0; pass < 24 && ok.includes(0); pass++) { const was = ok.slice(); for (let k = 0; k < r.nz; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < r.nx; i++) {
          const o = (k * NY + j) * r.nx + i; if (was[o]) continue; const s = new Float64Array(12); let c = 0;
          for (const [a, b, e] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const I = i + a, J = j + b, K = k + e; if (I < 0 || J < 0 || K < 0 || I >= r.nx || J >= NY || K >= r.nz) continue; const q = (K * NY + J) * r.nx + I; if (!was[q]) continue; c++; for (let w = 0; w < 12; w++) s[w] += probes[(base + q) * 13 + w]; }
          if (c) { ok[o] = 1; for (let w = 0; w < 12; w++) probes[(base + o) * 13 + w] = s[w] / c; }
        } }
        // what is left of the sampling noise: a small binomial blur, inside the room only (light in the air is smooth; the room's edge is not crossed)
        const at = (i: number, j: number, k: number) => base + (Math.max(0, Math.min(r.nz - 1, k)) * NY + Math.max(0, Math.min(NY - 1, j))) * r.nx + Math.max(0, Math.min(r.nx - 1, i));
        for (let pass = 0; pass < 6; pass++) { const a = [[1, 0, 0], [0, 1, 0], [0, 0, 1]][pass % 3], was = probes.slice(base * 13, (base + n) * 13); for (let k = 0; k < r.nz; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < r.nx; i++) { const o = at(i, j, k), p = (at(i - a[0], j - a[1], k - a[2]) - base) * 13, q = (at(i + a[0], j + a[1], k + a[2]) - base) * 13; for (let w = 0; w < 12; w++) probes[o * 13 + w] = .5 * was[(o - base) * 13 + w] + .25 * (was[p + w] + was[q + w]); } }
        // the room's own level, at the height a person looks at it: the player's exposure of the room
        let m = 0, c = 0; for (let k = 0; k < r.nz; k++) for (let j = 1; j < NY * .7; j++) for (let i = 0; i < r.nx; i++) { const o = (base + (k * NY + j) * r.nx + i) * 13; m += Math.log(1e-3 + .2126 * probes[o] + .7152 * probes[o + 1] + .0722 * probes[o + 2]); c++; }
        r.mean = Math.exp(m / c); base += n;
      }

      // ---- where two rooms are open to each other (no wall, a wide doorway): the player blends their light across it, and their levels lean together
      const doors: number[][] = [];
      for (let a = 0; a < rooms.length; a++) for (let b = 0; b < rooms.length; b++) for (const ax of [0, 1]) {
        const A = rooms[a], B = rooms[b]; if (a === b || A.level !== B.level) continue;
        const [p, w, q, l] = ax ? ['z', 'd', 'x', 'w'] : ['x', 'w', 'z', 'd'], e = A[p] + A[w], gap = B[p] - e; if (gap < -.05 || gap > .45) continue;
        const from = Math.max(A[q], B[q]), to = Math.min(A[q] + A[l], B[q] + B[l]), at = e + gap / 2, reach = gap + .3; let run = NaN;
        for (let s = from + .05; s <= to + .1; s += .1) {
          let clear = 0; if (s <= to) for (const y of [1.05, 1.6, 2.0]) { const o = [0, A.y + y, 0]; o[ax ? 2 : 0] = e - .15; o[ax ? 0 : 2] = s; if (!trace(o[0], o[1], o[2], ax ? 0 : 1, 0, ax ? 1 : 0, reach, true)) clear++; }
          if (clear >= 2) { if (Number.isNaN(run)) run = s - .05; } else if (!Number.isNaN(run)) { if (s - run > .55) doors.push([a, b, ax, at, run, s - .05].map(v => Math.round(v * 1e3) / 1e3)); run = NaN; }
        }
      }
      const lv = rooms.map(r => Math.log(r.mean)); for (let i = 0; i < 5; i++) { const was = lv.slice(); for (const [a, b, , , s, t] of doors) { const k = .22 * Math.max(0, t - s - .9) / (t - s + .6); lv[a] += k * (was[b] - was[a]); lv[b] += k * (was[a] - was[b]); } }
      rooms.forEach((r, i) => { r.mean = Math.exp(lv[i]); });

      // ---- one reflection view a room, from the point nearest its middle with the most air round it
      const eyes: number[] = [];
      for (const r of rooms) { let best = -1, at = [0, 0, 0]; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const x = r.x + r.w * (.5 + a * .1), y = r.y + 1.45, z = r.z + r.d * (.5 + b * .1); let near = 9; for (let k = 0; k < 40; k++) { const u = 1 - 2 * (k + .5) / 40, t = k * 2.4, s = Math.sqrt(1 - u * u); if (trace(x, y, z, s * Math.cos(t), u, s * Math.sin(t), 9)) near = Math.min(near, hit.back && !mesh.twoSided[hit.tri] ? 0 : hit.t); } const score = near - .15 * Math.hypot(a, b); if (score > best) { best = score; at = [x, y, z]; } } r.eye = at; eyes.push(...at); }
      const octa = await run(workers, { points: new Float32Array(eyes), rays: OCTA_RAYS, bounces: 4, light, mode: 'octa', size: OCTA }, rooms.length * OCTA * OCTA, 4);
      await Promise.all(workers.map(w => w.terminate()));

      // three stacked blocks (r, g, b), each texel (c0, c1x, c1y, c1z)
      const vol = new Uint16Array(W * NY * 3 * D * 4);
      for (let i = 0; i < where.length; i++) { const o = where[i], x = o % W, y = Math.floor(o / W) % NY, z = Math.floor(o / W / NY); for (let c = 0; c < 3; c++) for (let q = 0; q < 4; q++) vol[((z * NY * 3 + y + c * NY) * W + x) * 4 + q] = half(probes[i * 13 + q * 3 + c]); }
      const refl = new Uint16Array(octa.length); for (let i = 0; i < octa.length; i++) refl[i] = half(octa[i]);
      const b64 = (a: Uint16Array) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'), r4 = (v: any): any => typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : Array.isArray(v) ? v.map(r4) : v;
      const meta = { house, hour, size: [W, NY, D], octa: OCTA, doors, rooms: rooms.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, r4(v)]))), sees };
      fs.writeFileSync(file, `// Generated by scripts/photoreal/bake-light.mts: do not edit. Half floats, base64.\nexport const LIGHT_META = ${JSON.stringify(meta)};\nexport const LIGHT_VOLUME = '${b64(vol)}';\nexport const LIGHT_ROOMS = '${b64(refl)}';\n`);
      console.log(`${house} ${hour}: ${pos.length / 9 | 0} triangles, ${rooms.length} rooms, ${where.length} probes (${buried} buried) x ${RAYS} rays; load ${((t1 - t0) / 1e3).toFixed(1)} s, probes ${((t2 - t1) / 1e3).toFixed(1)} s, all ${((Date.now() - t0) / 1e3).toFixed(1)} s, ${(fs.statSync(file).size / 1e6).toFixed(2)} MB`);
      console.log('  room level: ' + rooms.map(r => `${r.name} ${r.mean.toFixed(2)}`).join(', '));
    }
  }
} finally { await browser.close(); await srv.close(); }
