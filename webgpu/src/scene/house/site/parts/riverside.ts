import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Pumpkin, Sailboat, Sheep, Sunflowers } from '../../parts';
import { blend } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { gap, mix, slab, toward } from '../shapes';
import { alongLine, mixed } from './kit';

/** One sheep that looks along +X: a body of wool, four thin legs, a dark or pale face that grazes or looks up. */
function sheep(g: Garden, zone: string, wool: string, face: string, pose: 'graze' | 'stand' | 'lie', random: () => number): void {
  const { b } = g, coat = b.batch(zone, { finish: 'boucle', color: blend(wool, '#6d6250', random() * 0.16) }), skin = b.batch(zone, { finish: 'cotton', color: face }), down = pose === 'lie' ? 0.3 : 0, belly = 0.56 - down, n = b.segments(14, 8);
  // One fleece from rump to breast, in soft lumps, flatter below and along the back.
  const lump = random() * 6, fleece = (u: number, v: number): Vec3 => { const a = u * 2 * Math.PI, t = mix(1, -1, v), r = Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.abs(t), 3.2))), bump = 1 + 0.035 * Math.sin(a * 5 + t * 7 + lump) * Math.sin(t * 9 - a * 2), up = Math.sin(a); return [t * 0.53 + 0.02 * Math.sin(a * 3), belly + 0.02 + (up > 0 ? 0.26 : 0.29) * up * r * bump + 0.03 * t * t, Math.cos(a) * (0.27 - 0.03 * t) * r * bump]; };
  b.grid(coat, n + 4, n, fleece, { closed: true }); b.ellipsoid(coat, [-0.54, belly + 0.02, 0], [0.045, 0.1, 0.035], { segments: 8 });
  if (pose !== 'lie') for (const [x, z] of [[0.3, 0.12], [0.3, -0.12], [-0.32, 0.13], [-0.32, -0.13]] as const) b.cylinder(skin, [x, -0.04, z], [x, belly - 0.16, z], 0.032, { top: 0.042, segments: b.segments(8, 5), bevel: 0 });
  // The neck leads down to the grass, or up.
  const head: Vec3 = pose === 'graze' ? [0.74, 0.17, 0.05 * (random() - 0.5)] : [0.68, belly + 0.36, 0.1 * (random() - 0.5)], nose: Vec3 = pose === 'graze' ? [head[0] + 0.08, 0.03, head[2]] : [head[0] + 0.17, head[1] - 0.07, head[2]];
  b.tube(coat, [[0.3, belly + 0.06, 0], [(0.42 + head[0]) / 2, (belly + 0.12 + head[1]) / 2 + 0.03, head[2] / 2], head], 0.12, { segments: b.segments(10, 6), smooth: 2, taper: (t) => 1.1 - 0.42 * t });
  b.tube(skin, [head, nose], 0.075, { segments: b.segments(10, 6), taper: (t) => 1.05 - 0.4 * t });
  for (const s of [-1, 1]) b.ellipsoid(skin, [head[0] - 0.02, head[1] + 0.035, head[2] + s * 0.1], [0.028, 0.02, 0.065], { segments: b.segments(8, 5) });
}

/** A flock on a piece of grass, each where the ground carries it, no two alike and none in the way of another. */
export function buildSheep(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, w = 14, d = 5, n = 7, color = '#e6dfcc', face = '#3b352e', rot = 0 } = item as unknown as Sheep, random = g.random(i, 'sheep'), stood: Vec2[] = [];
  if (n < 1 || n > 24) { g.problem(`sheep ${i}: ${n} are no flock, it can be 1 to 24`); return; }
  for (let tries = 0; stood.length < n && tries < n * 30; tries++) {
    const p: Vec2 = [at[0] + (random() - 0.5) * w, at[1] + (random() - 0.5) * d];
    if (stood.some((q) => gap(p, q) < 1.5)) continue;
    // Most of a flock grazes the same way, into the wind.
    const turn = rot + (random() < 0.75 ? (random() - 0.5) * 80 : random() * 360), pose = stood.length === 1 ? 'stand' : random() < 0.6 ? 'graze' : random() < 0.6 ? 'lie' : 'stand', a = turn * Math.PI / 180, ahead: Vec2 = [Math.cos(a) * 0.35, -Math.sin(a) * 0.35];
    const front = g.standAt(p[0] + ahead[0], p[1] + ahead[1], item.y), back = g.standAt(p[0] - ahead[0], p[1] - ahead[1], item.y), zone = house.yardAt(...p), size = 0.92 + random() * 0.16;
    stood.push(p);
    b.place([p[0], (front + back) / 2, p[1]], turn, () => sheep(g, zone, color, face, pose, random), { roll: Math.atan2(front - back, 0.7) * 180 / Math.PI, scale: size });
    g.take('object', slab(p, 1.2, 0.6, turn), i);
  }
}

/** An old flat-bottomed sailing barge with boards at its sides: tan sails on one mast, a leeboard, a flag at its masthead. It floats, so it is built once the water is known. */
export function buildSailboat(g: Garden, { item, i }: Entry, surface: number | null): void {
  const { b, house } = g, { at, rot = 0, l = 11, h = l * 1.15, color = '#3a3a34', sail = '#a4552f', trim = '#d9c79a', reach = 28 } = item as unknown as Sailboat;
  if (surface === null) { g.problem(`sailboat ${i} lies on no water`); return; }
  (house.afloat ??= []).push({ at, r: Math.max(l, h) / 2 });
  const zone = house.yardAt(...at), hull = b.batch(zone, { finish: 'paintedWood', color }), band = b.batch(zone, { finish: 'paintedWood', color: trim }), deck = b.batch(zone, { finish: 'decking', color: '#a58a62' }), spar = b.batch(zone, { finish: 'pine', color: '#b98d58' }), cloth = b.batch(zone, { finish: 'canvas', color: sail }, 'thin'), rope = b.batch(zone, { finish: 'linen', color: '#8d8371' }, 'surface', false), half = l * 0.155, n = b.segments(22, 12);
  // Full in the bow, a little narrower at the stern; `t` runs from the stern to the bow.
  const wide = (t: number): number => half * (t < 0.3 ? mix(0.72, 1, Math.sin(t / 0.3 * Math.PI / 2)) : t < 0.66 ? 1 : Math.sqrt(Math.max(0.0004, 1 - Math.pow((t - 0.66) / 0.34, 2.4)))), sheer = (t: number): number => l * (0.066 + 0.085 * Math.pow(Math.max(0, (t - 0.45) / 0.55), 2) + 0.03 * Math.pow(Math.max(0, (0.3 - t) / 0.3), 2)), x = (t: number): number => (t - 0.5) * l;
  b.place([at[0], surface, at[1]], rot, () => {
    for (const s of [1, -1]) {
      const side = (lo: (t: number) => number, hi: (t: number) => number, out: number) => (u: number, v: number): Vec3 => { const t = s > 0 ? u : 1 - u, k = mix(0.86, 1, v); return [x(t) - (1 - v) * 0.02 * l * t, mix(lo(t), hi(t), v), s * (wide(t) * k + out)]; };
      b.grid(hull, n, 3, side(() => -0.12, (t) => sheer(t) - 0.12, 0));
      b.grid(band, n, 1, side((t) => sheer(t) - 0.13, sheer, 0.02));
      // The leeboard hangs at the widest place like the wing of a beetle.
      const c = x(0.52), top = sheer(0.52) - 0.05, z = s * (half + 0.07), fan: Vec2[] = Array.from({ length: 9 }, (_, k): Vec2 => { const a = Math.PI * (1.06 + 0.5 * k / 8); return [c + Math.cos(a) * l * 0.2, top + Math.sin(a) * l * 0.1]; });
      const plate: Vec3[] = [[c, top, z], ...fan.map(([u, v]): Vec3 => [u, v, z])];
      b.polygon(band, s > 0 ? plate : [...plate].reverse()); b.polygon(band, s > 0 ? plate.map(([u, v]): Vec3 => [u, v, z - 0.05]).reverse() : plate.map(([u, v]): Vec3 => [u, v, z + 0.05]));
    }
    b.grid(deck, n, 2, (u, v): Vec3 => [x(u), sheer(u) - 0.1, mix(wide(u), -wide(u), v)]);
    b.polygon(hull, [[x(0), -0.12, -wide(0) * 0.86], [x(0), -0.12, wide(0) * 0.86], [x(0), sheer(0), wide(0)], [x(0), sheer(0), -wide(0)]]);
    b.box(band, [x(0.14), sheer(0.2) - 0.12, -half * 0.55], [x(0.36), sheer(0.2) + 0.42, half * 0.55], { bevel: 0.03, skip: ['B'] });
    b.box(hull, [x(0) - 0.28, -0.1, -0.03], [x(0), sheer(0) + 0.3, 0.03], { bevel: 0.01 });
    const mast = x(0.62), foot = sheer(0.62) - 0.12, r = l * 0.0095, boom = foot + l * 0.085, out = reach * Math.PI / 180, swing = (along: number): [number, number] => [mast - along * Math.cos(out), along * Math.sin(out)];
    b.cylinder(spar, [mast, foot, 0], [mast, h, 0], r, { top: r * 0.55, segments: b.segments(12, 7) });
    const [ex, ez] = swing(l * 0.52), [px, pz] = swing(l * 0.2), peak = h * 0.93, throat = h * 0.78;
    b.tube(spar, [[mast, boom, 0], [ex, boom + 0.12, ez]], r * 0.6, { segments: 7 });
    b.tube(spar, [[mast, throat, 0], [(mast + px) / 2 + 0.03 * l, (throat + peak) / 2 - 0.02 * h, pz / 2], [px, peak, pz]], r * 0.5, { segments: 7, smooth: 3 });
    // The wind fills the sails: they bulge away from the side the boom is on.
    const belly = (u: number, v: number): number => Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, 0.15 + v * 0.8)) * l * 0.045;
    b.grid(cloth, b.segments(12, 8), b.segments(12, 8), (u, v): Vec3 => { const foothold = mix(0, l * 0.5, u), head = mix(0, l * 0.19, u), k = mix(foothold, head, v), y = mix(boom + 0.08 + 0.1 * u, mix(throat - 0.05, peak - 0.06, u), v), [sx, sz] = swing(k + r); return [sx + belly(u, v) * Math.sin(out), y, sz + belly(u, v) * Math.cos(out)]; });
    const bow: Vec3 = [x(1) - 0.15, sheer(1) + 0.05, 0], high: Vec3 = [mast + 0.06, h * 0.8, 0], clew: Vec3 = [mast + l * 0.05, boom + 0.05, l * 0.07];
    b.grid(cloth, b.segments(10, 6), b.segments(10, 6), (u, v): Vec3 => { const a = (k: 0 | 1 | 2): number => mix(mix(bow[k], clew[k], u), high[k], v); return [a(0), a(1), a(2) + belly(u, v) * 0.7 * (1 - v)]; });
    b.tube(rope, [bow, [mast, h * 0.82, 0]], 0.012, { segments: 5, caps: false });
    for (const s of [1, -1]) b.tube(rope, [[mast - 0.35, sheer(0.6), s * half], [mast, h * 0.78, 0]], 0.01, { segments: 5, caps: false });
    b.grid(b.batch(zone, { finish: 'cotton', color: '#c23b2e' }, 'thin'), 8, 1, (u, v): Vec3 => [mast - 0.02 - u * l * 0.09, h - 0.05 - (1 - v) * mix(0.26, 0.05, u) - 0.04 * u, Math.sin(u * 7) * 0.06]);
  });
}

/** A prize pumpkin on its bed of straw with its vines, a cloth over it against the sun. */
export function buildPumpkin(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 1.1, h = w * 0.68, color = '#d9822b', cloth = '#e9e3d2', vines = 1.6, straw = true } = item as unknown as Pumpkin, zone = house.yardAt(...at), y = g.standAt(at[0], at[1], item.y), random = g.random(i, 'pumpkin'), R = w / 2, ribs = 14, n = ribs * Math.max(4, Math.round(6 * b.quality));
  if (w < 0.2 || w > 2) { g.problem(`pumpkin ${i} is ${w} m wide, it can be 0.2 to 2`); return; }
  // It has sunk under its own weight: wider on one side, flat below.
  const round = (a: number, lift: number, grow = 0): Vec3 => { const f = Math.cos(lift), rib = 1 - 0.055 * Math.pow(Math.abs(Math.cos(a * ribs / 2)), 3) * f, lean = 1 + 0.07 * Math.cos(a - 0.8), dent = 1 - 0.32 * Math.pow(Math.max(0, (lift - 1.02) / 0.55), 2); return [Math.cos(a) * R * f * rib * lean * (1 + grow), Math.max(0, h * (0.44 + 0.56 * Math.sin(lift) * dent)) * (1 + grow * 0.8), Math.sin(a) * R * f * rib * lean * (1 + grow)]; };
  b.place([at[0], y, at[1]], rot, () => {
    if (straw) {
      const gold = mixed(b, zone, { finish: 'wicker', color: '#cdb26c' }, random, 0.18);
      b.lathe(b.batch(zone, { finish: 'mulch', color: '#c2a765' }), [0, -0.05, 0], [[R * 1.5, 0], [R * 1.36, 0.07], [R * 0.9, 0.11], [0, 0.11]], b.segments(20, 10));
      for (let k = 0; k < Math.round(90 * b.quality); k++) { const a = random() * 6.283, r = R * (0.85 + random() * 0.75), t = random() * 3.14, q = 0.09 + random() * 0.1, c: Vec3 = [Math.cos(a) * r, 0.03 + 0.05 * random(), Math.sin(a) * r]; b.tube(gold(), [[c[0] - Math.cos(t) * q, c[1], c[2] - Math.sin(t) * q], [c[0] + Math.cos(t) * q, c[1] + 0.02, c[2] + Math.sin(t) * q]], 0.004, { segments: 3, caps: false }); }
    }
    b.place([0, straw ? 0.05 : 0, 0], 0, () => {
      b.grid(b.batch(zone, { finish: 'wax', color }), n, b.segments(16, 9), (u, v) => round(-u * 2 * Math.PI, mix(-0.9, 1.56, v)), { closed: true });
      const green = b.batch(zone, { finish: 'bark', color: '#7b7a45' });
      b.tube(green, [[0, h * 0.6, 0], [0.01, h * 0.86, 0.01], [0.07, h * 0.98, 0.05], [0.17, h * 1.01, 0.09]], 0.034 * Math.sqrt(w), { segments: 7, smooth: 2, taper: (t) => 1.25 - 0.4 * t });
      if (cloth !== 'none') b.grid(b.batch(zone, { finish: 'cotton', color: cloth }, 'thin'), b.segments(26, 14), b.segments(12, 7), (u, v): Vec3 => { const a = mix(-0.35, 2.25, u), [px, py, pz] = round(a, mix(0.16 + 0.1 * Math.sin(a * 5), 1.5, v), 0.018); return [px, py + 0.006 + 0.01 * Math.abs(Math.sin(a * 9)) * (1 - v), pz]; });
    });
    // Vines creep out over the soil with leaves like small umbrellas.
    const stem = b.batch(zone, { finish: 'leaf', color: '#6d8a3c' }), leaf = [0, 0.12, 0.24].map((k) => b.batch(zone, { finish: 'leaf', color: blend('#4f7a34', '#a3a552', k) }, 'thin'));
    if (vines > 0) for (let k = 0; k < 5; k++) {
      const a = 0.5 + k * 1.26 + random() * 0.4, bend = (random() - 0.5) * 1.1, long = R + vines * (0.75 + random() * 0.4), point = (t: number): Vec3 => { const r = mix(R * 0.95, long, t), q = a + bend * t; return [Math.cos(q) * r, 0.045 + 0.03 * Math.sin(t * 9), Math.sin(q) * r]; };
      b.tube(stem, Array.from({ length: 7 }, (_, m) => point(m / 6)), 0.011, { segments: 5, caps: false, taper: (t) => 1.1 - 0.6 * t });
      const count = Math.round(vines * 6);
      for (let m = 0; m < count; m++) { const t = (m + 0.4) / count, [px, , pz] = point(t), s = 0.13 + random() * 0.1, up = 0.14 + random() * 0.16, ox = px + (random() - 0.5) * 0.24, oz = pz + (random() - 0.5) * 0.24, brush = leaf[Math.floor(random() * 3)]!, tilt = (random() - 0.5) * 0.5; b.tube(stem, [[px, 0.05, pz], [ox, up, oz]], 0.005, { segments: 4, caps: false }); b.grid(brush, 7, 2, (u, v): Vec3 => { const q = u * 5.7 + 0.3 + a, r = s * v * (0.86 + 0.14 * Math.cos(q * 5)); return [ox + Math.cos(q) * r, up + 0.05 * v * v * (u > 0.5 ? 1 : 0.4) + tilt * r * Math.cos(q), oz + Math.sin(q) * r]; }); }
    }
    b.collider([-R, 0, -R], [R, h, R]); b.occluder([-R * 0.7, 0, -R * 0.7], [R * 0.7, h * 0.9, R * 0.7]);
  });
  g.take('object', slab(at, w, w, rot), i);
}

/** Sunflowers in a row, heavy heads that all look one way. */
export function buildSunflowers(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, h = 2.1, apart = 0.5, rot = 0 } = item as unknown as Sunflowers, long = gap(from, to), n = Math.max(1, Math.round(long / apart)), random = g.random(i, 'sunflowers'), face = (rot - alongLine(from, to)) * Math.PI / 180;
  if (h < 0.8 || h > 3.5) { g.problem(`sunflowers ${i} are ${h} m high, they can be 0.8 to 3.5`); return; }
  for (let k = 0; k <= n; k++) {
    const [x, z] = toward(from, to, k / n), p: Vec2 = [x + (random() - 0.5) * 0.12, z + (random() - 0.5) * 0.12], zone = house.yardAt(...p), tall = h * (0.8 + random() * 0.3), stem = b.batch(zone, { finish: 'leaf', color: '#6f8a3f' }), leaf = b.batch(zone, { finish: 'leaf', color: blend('#4c7435', '#93a04c', random() * 0.35) }, 'thin'), petal = b.batch(zone, { finish: 'leaf', color: blend('#e8ac1f', '#f3cf4a', random() * 0.6) }, 'thin'), seed = b.batch(zone, { finish: 'mulch', color: '#4a321f' });
    b.place([p[0], g.standAt(p[0], p[1], item.y), p[1]], alongLine(from, to), () => {
      const a = face + (random() - 0.5) * 0.7, f: Vec2 = [Math.sin(a), Math.cos(a)], lean = 0.06 + random() * 0.05, top: Vec3 = [f[0] * lean, tall, f[1] * lean], neck: Vec3 = [f[0] * (lean + 0.09), tall + 0.015, f[1] * (lean + 0.09)];
      b.tube(stem, [[0, 0, 0], [0, tall * 0.55, 0], [top[0] * 0.5, tall * 0.93, top[2] * 0.5], top, neck], 0.016, { segments: b.segments(7, 5), smooth: 2, taper: (t) => 1.2 - 0.5 * t });
      for (let m = 0; m < 9; m++) { const y = tall * (0.12 + 0.088 * m + 0.03 * random()), q = m * 2.4 + random(), s = (0.44 - 0.036 * m) * (0.85 + random() * 0.3), cx = Math.cos(q), cz = Math.sin(q); b.grid(leaf, 2, 4, (u, v): Vec3 => { const r = 0.06 + v * s, across = (u - 0.5) * s * 0.95 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)), 0.8); return [cx * r - cz * across, y + 0.09 * Math.sin(v * 2.1) - 0.13 * v * v + Math.abs(u - 0.5) * 0.05, cz * r + cx * across]; }); }
      // The head hangs a little, its petals in two rows.
      const R = 0.085 + random() * 0.035, down = 0.25 + random() * 0.25, out: Vec3 = [f[0] * Math.cos(down), -Math.sin(down), f[1] * Math.cos(down)], right: Vec3 = [f[1], 0, -f[0]], up: Vec3 = [f[0] * Math.sin(down), Math.cos(down), f[1] * Math.sin(down)], at3 = (u: number, v: number, o: number): Vec3 => [neck[0] + right[0] * u + up[0] * v + out[0] * o, neck[1] + right[1] * u + up[1] * v + out[1] * o, neck[2] + right[2] * u + up[2] * v + out[2] * o], m = b.segments(16, 9);
      b.grid(seed, m, 2, (u, v): Vec3 => { const q = u * 2 * Math.PI, r = R * (1 - v); return at3(Math.cos(q) * r, Math.sin(q) * r, 0.03 + 0.018 * v); }, { closed: true });
      b.grid(stem, m, 2, (u, v): Vec3 => { const q = -u * 2 * Math.PI, r = R * 1.1 * (1 - v); return at3(Math.cos(q) * r, Math.sin(q) * r, 0.028 - 0.045 * v); }, { closed: true });
      const petals = 17, tri: [number, number, number][] = [], points: Vec3[] = [];
      for (let q = 0; q < petals; q++) { const c = q * 2 * Math.PI / petals, wide = 0.15, far = R * (1.75 + 0.35 * random()), o = points.length, ray = (turn: number, r: number, lift: number): Vec3 => at3(Math.cos(c + turn) * r, Math.sin(c + turn) * r, lift); points.push(ray(-wide * 0.6, R * 0.92, 0.028), ray(wide * 0.6, R * 0.92, 0.028), ray(wide, R * 1.35, 0.04), ray(0, far, 0.025), ray(-wide, R * 1.35, 0.04)); tri.push([o, o + 1, o + 2], [o, o + 2, o + 4], [o + 4, o + 2, o + 3]); }
      b.mesh(petal, points, tri, 60, { bake: false });
    });
  }
  g.take('object', slab(toward(from, to, 0.5), long + 0.3, 0.4, alongLine(from, to)), i);
}
