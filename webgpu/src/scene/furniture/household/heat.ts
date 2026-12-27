import type { Surface, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { spread, type Shop } from '../parts/a/shape';
import { bend } from '../parts/b/shapes';
import { jitter } from '../parts/d/shapes';
import { blend, board, BRASS, CHROME, IRON, oneOf, outward, sideways, str, TAU, texts, wood } from '../things/make';
import { aged, hungOver, made, rosette, used, yes } from './parts';

const COPPER: Surface = { finish: 'copper', color: '#a9623f' };
const PIPES = ['floor', 'wall', 'none'] as const, OLD = new Set(['farmhouse', 'cottage', 'mediterranean', 'industrial', 'craftsman']);
interface Feed { /** Where the radiator is tapped, on its left and its right end. */ x: number; y: number; z: number; wall: number; old: boolean; skin: Surface }

/** The valve on one end and the return on the other, with the pipes that come up through the floor or out of the wall. `valve: 'left'` or `'right'` says where one turns it. */
function feed(p: Piece, { x, y, z, wall, old, skin }: Feed): void {
  const from = oneOf(p, 'pipes', PIPES), side = oneOf(p, 'valve', ['right', 'left']) === 'right' ? 1 : -1, { b } = p, use = used(p);
  if (from === 'none') return;
  const metal = old ? BRASS : CHROME, r = old ? 0.0105 : 0.0075, pipe: Surface = old ? skin : use > 0.6 ? COPPER : { finish: 'gloss', color: skin.color ?? '#e9e7e0' }, white: Surface = { finish: 'plastic', color: aged('#efede6', use) };
  for (const s of [-1, 1]) {
    const px = s * (x + 0.042), main = s === side;
    // The union into the radiator: a nut with flats on a round tail.
    b.cylinder(p.paint(metal), [s * x, y, z], [px, y, z], 0.0085, { segments: 10, bevel: 0 }); sideways(b, [s * (x + 0.006) - (s < 0 ? 0.012 : 0), y, z], () => b.lathe(p.paint(metal), [0, 0, 0], [[0, 0], [0.0145, 0], [0.0155, 0.0015], [0.0155, 0.0105], [0.0145, 0.012], [0, 0.012]], 6, 30));
    b.lathe(p.paint(metal), [px, y, z], [[r + 0.002, -0.034], [0.0125, -0.03], [0.0125, -0.02], [0.0105, -0.016], [0.0135, -0.004], [0.0135, 0.014], [0.0105, 0.018], [0.0105, 0.026], [0, 0.026]], 12, 40);
    if (from === 'floor') { b.cylinder(p.paint(pipe), [px, 0, z], [px, y - 0.03, z], r, { segments: 9, bevel: 0, caps: false }); rosette(p, [px, 0, z], r, old ? BRASS : white); }
    else { b.tube(p.paint(pipe), bend([[px, y - 0.03, z], [px, y - 0.075, z], [px, y - 0.075, wall]], 0.028, b.segments(4, 2)), r, { segments: 9, caps: false }); rosette(p, [px, y - 0.075, wall], r, old ? BRASS : white, true); }
    if (!main) { b.lathe(p.paint(old ? metal : white), [px, y + 0.022, z], [[0.0125, 0], [0.013, 0.002], [0.012, 0.03], [0.0095, 0.034], [0, 0.035]], 14); continue; }
    if (old) {
      // A wheel of dark wood on a brass spindle.
      b.cylinder(p.paint(metal), [px, y + 0.02, z], [px, y + 0.052, z], 0.005, { segments: 8 }); b.lathe(p.paint(wood('#3b2519', 'walnut')), [px, y + 0.046, z], [[0.008, 0], [0.019, 0.003], [0.0245, 0.0085], [0.0245, 0.0125], [0.019, 0.017], [0.008, 0.0185]], 18, 60); b.lathe(p.paint(metal), [px, y + 0.0635, z], [[0.0075, 0], [0.006, 0.0025], [0, 0.003]], 10);
    } else {
      // The head that keeps the warmth: a collar with its mark, then a ribbed grip.
      b.lathe(p.paint(white), [px, y + 0.022, z], [[0.0145, 0], [0.0175, 0.003], [0.0175, 0.02], [0.0215, 0.023]], 18); b.box(p.paint({ finish: 'plastic', color: '#b03a30' }), [px - 0.001, y + 0.03, z + 0.0172], [px + 0.001, y + 0.041, z + 0.0182], { bake: false, occlude: false });
      const n = b.quality > 0.7 ? 40 : 14, at = (q: number, up: number): Vec3[] => Array.from({ length: n }, (_, i): Vec3 => { const a = i / n * Math.PI * 2, k = b.quality > 0.7 && i % 2 ? 0.93 : 1; return [px + Math.cos(a) * q * k, y + up, z - Math.sin(a) * q * k]; });
      ring3(p, white, [at(0.0215, 0.045), at(0.0232, 0.048), at(0.0222, 0.084), at(0.0185, 0.0905)]);
    }
  }
}
function ring3(p: Piece, surface: Surface, rings: Vec3[][]): void {
  const n = rings[0]!.length, points = rings.flat(), top = points.push([rings.at(-1)!.reduce((s, q) => s + q[0], 0) / n, rings.at(-1)![0]![1] + 0.001, rings.at(-1)!.reduce((s, q) => s + q[2], 0) / n]) - 1, faces: [number, number, number][] = [];
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, c = j * n + (i + 1) % n; faces.push([a, c + n, a + n], [a, c, c + n]); }
  for (let i = 0; i < n; i++) faces.push([top, (rings.length - 1) * n + i, (rings.length - 1) * n + (i + 1) % n]);
  p.b.mesh(p.paint(surface), points, faces, 32);
}

/** A row of a small thing laid over an edge: how far from the middle of the edge (before it above zero), its shift along x, and half its width. */
type Laid = readonly [at: number, x: number, half: number];
const SOCK: readonly Laid[] = [[-0.13, 0, 0.034], [-0.07, 0, 0.033], [0.02, 0, 0.032], [0.07, 0, 0.033], [0.1, 0.004, 0.039], [0.125, 0.016, 0.049], [0.15, 0.036, 0.048], [0.18, 0.056, 0.038], [0.21, 0.072, 0.033], [0.235, 0.083, 0.027], [0.25, 0.088, 0.014]], PALM: readonly Laid[] = [[-0.075, 0, 0.037], [-0.03, 0, 0.036], [0.02, 0, 0.035], [0.055, 0.002, 0.041], [0.095, 0, 0.045], [0.125, 0, 0.044], [0.133, 0, 0.038]], FINGERS = [[-0.033, 0.058], [-0.011, 0.076], [0.0115, 0.082], [0.034, 0.07]] as const;
/** Lays something flat and soft over an edge at height `y` between `front` and `back`. */
function over(k: Shop, brush: ReturnType<Shop['paint']>, x: number, y: number, front: number, back: number, turn: number, rows: readonly Laid[], thick: number): void {
  const half = (front - back) / 2, zc = (front + back) / 2, n = k.b.quality > 0.7 ? 14 : 8, r = Math.min(half, 0.014), arc = r * Math.PI / 2, flat = half - r, a0 = turn * Math.PI / 180, first = rows[0]![0], last = rows.at(-1)![0], ends = k.b.quality > 0.7 ? 22 : 11;
  const ring = (at: number): Vec3[] => {
    let i = 0; while (i < rows.length - 2 && rows[i + 1]![0] < at) i++; const [s0, x0, h0] = rows[i]!, [s1, x1, h1] = rows[i + 1]!, t = Math.max(0, Math.min(1, (at - s0) / (s1 - s0))), wide = h0 + (h1 - h0) * t, dx = x0 + (x1 - x0) * t, m = Math.abs(at), sign = at < 0 ? -1 : 1, out = thick + 0.001;
    // Along the top, around the edge, then straight down.
    const q = m < flat ? 0 : Math.min(1, (m - flat) / arc) * Math.PI / 2, down = Math.max(0, m - flat - arc), py = y - r + Math.cos(q) * (r + out) - down, pz = sign * (Math.min(m, flat) + Math.sin(q) * (r + out));
    return Array.from({ length: n }, (_, j): Vec3 => { const a = j / n * TAU, c = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.7) * wide, e = Math.sin(a) * thick * (1 - 0.25 * Math.cos(c * 60)), lx = dx + c + (m > flat ? down * Math.sin(a0) * sign : 0); return [x + lx, py + Math.cos(q) * e, zc + pz + sign * Math.sin(q) * e]; });
  };
  k.loft(brush, Array.from({ length: ends }, (_, i) => ring(first + (last - first) * i / (ends - 1))), { along: true, first: 'soft', last: 'soft' });
}

/** What somebody has put on it to dry: towel, socks, gloves, cloth. */
function drying(k: Shop, p: Piece, y: number, front: number, back: number, half: number): void {
  const list = texts(p.item.drying, []), tones = ['#8d9aa3', '#b9704f', '#d8cdb6', '#5f6f57'];
  // Only as much as finds room: what would hang over its end stays in the basket.
  const room: Readonly<Record<string, number>> = { towel: 0.4, cloth: 0.24, socks: 0.22, gloves: 0.26 }; let x = -half + Math.min(0.05, half * 0.2);
  for (const what of list) {
    if (what in room && x > -half * 0.8 && x + room[what]! > half + 0.02) break;
    if (what === 'towel') { hungOver(p, { x: x + 0.2, width: 0.4, y, front, back, long: Math.min(0.42, y * 0.55), behind: 0.16, color: str(p.item.cloth, '#7f98a0'), band: '#dfe4e2', folds: 0.006, thick: 0.009 }); x += 0.48; }
    else if (what === 'cloth') { hungOver(p, { x: x + 0.12, width: 0.24, y, front, back, long: 0.2, behind: 0.13, color: '#d9d3c4', finish: 'linen', thick: 0.004, folds: 0.007 }); x += 0.32; }
    else if (what === 'socks') { const c = k.paint({ finish: 'knit', color: tones[Math.floor(p.random() * 4)]! }); for (const s of [0, 1]) over(k, c, x + 0.055 + s * 0.11, y, front, back, jitter(p, 5), SOCK.map(([at, dx, half]) => [at - s * 0.025, dx * (s ? 1 : -1), half] as const), 0.005); x += 0.27; }
    else if (what === 'gloves') {
      const c = k.paint({ finish: 'knit', color: str(p.item.cloth, '#6b3f3a') });
      for (const s of [0, 1]) { const m = s ? 1 : -1, lift = s * 0.02, part = (rows: readonly Laid[], thick: number): void => over(k, c, x + 0.06 + s * 0.14, y, front, back, m * 4, rows.map(([at, dx, half]) => [at - lift, dx * m, half] as const), thick); part(PALM, 0.007); for (const [dx, long] of FINGERS) part([[0.115, dx * 0.92, 0.0095], [0.15, dx, 0.0105], [0.12 + long * 0.85, dx * 1.12, 0.0098], [0.12 + long, dx * 1.15, 0.005]], 0.0068); part([[0.055, 0.028, 0.013], [0.085, 0.05, 0.0135], [0.118, 0.064, 0.012], [0.132, 0.067, 0.006]], 0.007); }
      x += 0.3;
    }
    else throw new Error(`${p.item.type}: drying has "${what}", but can only be towel, socks, gloves, cloth`);
  }
}

/** Sections side by side: columns of iron or steel joined below and above, on feet of their own or, slimmer, on two brackets. */
const columns = (low: boolean) => made((k: Shop, p) => {
  const { b, w, h, d } = p, wall = -d / 2, use = used(p), iron = oneOf(p, 'look', ['iron', 'steel'], OLD.has(p.palette.style) && !low ? 'iron' : 'steel') === 'iron', skin: Surface = { finish: 'gloss', color: aged(str(p.item.color, iron ? '#d9d5c8' : '#ecebe6'), iron ? use * 0.6 : use) }, brush = k.paint(skin);
  const bench = p.item.bench === true, top = bench ? h - 0.05 : h, r = iron ? 0.0165 : 0.0125, pitch = iron ? 0.06 : 0.046, deep = Math.max(0.06, d - 0.05), zc = wall + 0.04 + deep / 2, across = w - 0.13, n = Math.max(3, Math.floor(across / pitch)), y0 = iron ? 0.085 : low ? 0.06 : 0.075, x0 = -(n - 1) / 2 * pitch, zs = spread(Math.max(2, Math.round((deep - 2 * r) / (iron ? 0.052 : 0.042)) + 1), zc - deep / 2 + r, zc + deep / 2 - r);
  const front = zs.at(-1)!, back = zs[0]!, header = r * (iron ? 1.25 : 1.5), lift = iron ? 0.036 : 0.026;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * pitch;
    if (iron) {
      // Cast as one loop with its inner columns: broad in front, rounded over the top, a waist between the pipes that join it to the next.
      k.rod(brush, [[x, y0 + lift, front], [x, top - lift, front], [x, top - r - 0.004, front - 0.013], [x, top - r - 0.004, back + 0.013], [x, top - lift, back], [x, y0 + lift, back], [x, y0 + r + 0.004, back + 0.013], [x, y0 + r + 0.004, front - 0.013]], (t) => r * (1 + 0.1 * Math.cos(t * Math.PI * 4)), { segments: 8, closed: true, smooth: b.quality > 0.7 ? 2 : 1 });
      for (const z of zs.slice(1, -1)) k.rod(brush, [[x, y0 + r, z], [x, top - r, z]], r * 0.92, { segments: 7, ends: null });
    } else {
      for (const z of zs) k.rod(brush, [[x, y0 + 0.012, z], [x, top - 0.012, z]], r, { segments: 9, ends: null });
      // The heads: a rounded pressing that takes in all tubes of a section.
      for (const y of [y0, top - 0.03]) k.bar(brush, [[x, y + 0.015, back - r - 0.001], [x, y + 0.015, front + r + 0.001]], pitch * 0.9, 0.03, { bevel: 0.009, ends: 'soft' });
    }
  }
  for (const y of iron ? [y0 + lift, top - lift] : []) for (const z of zs.length > 2 ? [zs[Math.floor(zs.length / 2)]!] : [zc]) k.rod(brush, [[x0 - pitch * 0.42, y, z], [-x0 + pitch * 0.42, y, z]], header, { segments: 10, ends: 'hard' });
  const end = -x0 + (iron ? pitch * 0.42 : pitch * 0.45), tap = iron ? y0 + lift : y0 + 0.015;
  if (iron || low) for (const s of [-1, 1]) for (const z of [back, front]) {
    const x = s * (-x0 - (low && !iron ? pitch : 0));
    if (iron) k.rod(brush, [[x, y0 + 0.03, z], [x, 0.045, z + (z === front ? 0.004 : -0.004)], [x, 0.016, z + (z === front ? 0.012 : -0.008)], [x, 0, z + (z === front ? 0.014 : -0.009)]], (t) => r * (0.95 - 0.3 * Math.sin(t * 2.6) + 0.45 * t * t), { segments: 8, smooth: 2 });
    else k.brick(brush, [x - 0.012, 0, z - 0.008], [x + 0.012, y0 + 0.004, z + 0.008], { bevel: 0.002 });
  } else for (const s of [-1, 1]) for (const y of [y0 + 0.07, top - 0.09]) k.brick(k.paint({ finish: 'gloss', color: '#d8d6cf' }), [s * -x0 * 0.62 - 0.012, y - 0.02, wall], [s * -x0 * 0.62 + 0.012, y + 0.02, back - r * 0.4], { bevel: 0.002 });
  if (iron) { const x = -x0 + pitch * 0.42; sideways(b, [x, top - lift, zc], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.013, 0], [0.013, 0.006], [0.006, 0.008], [0.006, 0.014], [0, 0.015]], 6, 30)); k.brick(brush, [-0.007, top - lift - 0.006, wall], [0.007, top - lift + 0.004, back + 0.004], { bevel: 0.002 }); }
  k.block([x0 - pitch / 2, y0 + 0.01, back], [-x0 + pitch / 2, top - 0.02, front - r], true);
  feed(p, { x: end, y: tap, z: zc, wall, old: iron, skin });
  if (bench) board(p, wood(str(p.item.wood, '#a77f55')), [-w / 2 + 0.01, h - 0.03, wall + 0.012], [w / 2 - 0.01, h, d / 2], 0.006); if (bench) for (const s of [-1, 0, 1]) k.brick(k.paint(IRON), [s * (across / 2 - 0.1) - 0.01, top - 0.004, wall + 0.02], [s * (across / 2 - 0.1) + 0.01, h - 0.03, d / 2 - 0.03], { bevel: 0.001 });
  else drying(k, p, top + (iron ? 0.006 : 0.002), front + r + (iron ? 0.009 : 0), back - r - (iron ? 0.004 : 0), across / 2);
});

/** Pressed steel sheets with fins between them, a grille on top and covers at its ends, on brackets. */
const panel = made((k: Shop, p) => {
  const { b, w, h, d } = p, wall = -d / 2, use = used(p), color = aged(str(p.item.color, '#efeee9'), use), skin: Surface = { finish: 'gloss', color }, brush = k.paint(skin), y0 = 0.13, x = w / 2 - 0.055, z1 = d / 2 - 0.004, z0 = Math.min(z1 - 0.022, wall + 0.034), flat = p.item.flat === true, double = z1 - z0 > 0.045;
  const ribs = Math.max(4, Math.round(2 * x / 0.04)), rows = b.quality > 0.7 ? [0, 0.035, 0.07, 0.93, 0.965, 1] : [0, 0.06, 0.94, 1], tall = h - y0 - 0.008;
  // The water runs between two sheets pressed into each other: a rib for each channel, fading into a flat hem.
  const face = (u: number, v: number): Vec3 => { const n = rows.length - 1, i = Math.min(n - 1, Math.floor(v * n + 1e-6)), t = rows[i]! + (rows[i + 1]! - rows[i]!) * (v * n - i), q = u * ribs * 4, dip = [0, 0, 1, 1][Math.floor(q + 1e-6) % 4]!, edge = u < 1e-6 || u > 1 - 1e-6 ? 0 : 1; return [-x + 2 * x * u, y0 + tall * t, z1 - (flat ? 0 : 0.006 * dip * edge * Math.min(1, Math.min(t, 1 - t) / 0.06)) - (t === 0 || t === 1 ? 0.003 : 0)]; };
  if (flat) k.board(brush, [-x, y0, z1 - 0.012], [x, y0 + tall, z1], { bevel: 0.003 }); else { k.sheet(brush, ribs * 4, rows.length - 1, face, { exact: true }); b.box(p.paint(skin), [-x, y0, z1 - 0.014], [x, y0 + tall, z1 - 0.008], { skip: ['S'], bake: false, occlude: false }); }
  if (double) {
    k.board(brush, [-x, y0, z0], [x, y0 + tall, z0 + 0.008], { bevel: 0.002 });
    // Covers with a rolled edge, and a grille through which one sees the fins.
    for (const s of [-1, 1]) k.brick(brush, [s > 0 ? x - 0.001 : -x - 0.004, y0 + 0.012, z0 - 0.002], [s > 0 ? x + 0.004 : -x + 0.001, h, z1 + 0.001], { bevel: 0.0015 });
    b.quad(p.paint({ finish: 'steel', color: '#4b4a47' }), [-x + 0.002, h - 0.012, z1 - 0.008], [2 * x - 0.004, 0, 0], [0, 0, z0 - z1 + 0.014], { bake: false });
    for (const z of [z0 + 0.004, z1 - 0.004, (z0 + z1) / 2]) k.brick(brush, [-x, h - 0.006, z - 0.004], [x, h, z + 0.004], { bevel: 0.001 });
    const step = b.quality > 0.7 ? 0.013 : 0.03, m = Math.floor((2 * x - 0.02) / step); for (let i = 0; i <= m; i++) { const u = -x + 0.01 + (2 * x - 0.02) * i / m; b.box(p.paint(skin), [u - step * 0.22, h - 0.006, z0 + 0.006], [u + step * 0.22, h - 0.001, z1 - 0.006], { bake: false, occlude: false, skip: ['N', 'S', 'B'] }); }
  }
  for (const s of [-1, 1]) k.brick(k.paint({ finish: 'gloss', color: '#dddbd4' }), [s * x * 0.7 - 0.016, y0 + 0.05, wall], [s * x * 0.7 + 0.016, h - 0.06, z0 + 0.002], { bevel: 0.002 });
  // The screw that lets the air out, and rust that has begun under the hem of an old one.
  sideways(b, [x + 0.003, h - 0.045, (z0 + z1) / 2], () => b.lathe(p.paint(CHROME), [0, 0, 0], [[0.009, 0], [0.009, 0.006], [0.004, 0.008], [0.004, 0.012], [0, 0.012]], 6, 30));
  if (use > 0.5) for (let i = 0; i < Math.round(use * 9); i++) { const u = -x + 0.02 + p.random() * (2 * x - 0.08), l = 0.008 + p.random() * 0.03; b.box(p.paint({ finish: 'steel', color: '#8a5a38' }), [u, y0 - 0.0006, z1 - 0.004], [u + l, y0 + 0.002 + p.random() * 0.005, z1 - 0.0024], { bake: false, occlude: false }); }
  k.block([-x, y0 + 0.01, z0], [x, h - 0.01, z1 - 0.01], true);
  feed(p, { x: x + 0.002, y: y0 + 0.028, z: (z0 + z1) / 2, wall, old: false, skin });
  if (p.item.shelf === true) { board(p, wood(str(p.item.wood, '#e6e2d8')), [-w / 2 + 0.02, h + 0.05, wall], [w / 2 - 0.02, h + 0.07, d / 2 + 0.03], 0.004); for (const s of [-1, 1]) k.brick(k.paint(IRON), [s * x * 0.72 - 0.01, h + 0.02, wall], [s * x * 0.72 + 0.01, h + 0.05, d / 2 - 0.01], { bevel: 0.002 }); }
  drying(k, p, h, z1, z0, x);
});

/** Rungs between two uprights, warm for towels, with its valve and pipes. */
const ladder = made((k: Shop, p) => {
  const { b, w, h, d } = p, wall = -d / 2, use = used(p), finish = oneOf(p, 'finish', ['white', 'chrome', 'black', 'brass'], 'white'), skin: Surface = p.item.color ? { finish: 'gloss', color: p.item.color } : finish === 'white' ? { finish: 'gloss', color: aged('#efeeea', use) } : finish === 'chrome' ? CHROME : finish === 'brass' ? BRASS : { finish: 'gloss', color: '#1d1e20' }, brush = p.paint(skin), y0 = 0.22, x = w / 2 - 0.055, z = wall + 0.055, bow = yes(p.item.bowed, false) ? 0.028 : 0;
  for (const s of [-1, 1]) { k.at([s * x, 0, z], () => k.bar(brush, [[0, y0, 0], [0, h, 0]], 0.034, 0.026, { up: [0, 0, 1], bevel: 0.0105, ends: 'soft' })); for (const y of [y0 + 0.12, h - 0.12]) { b.tube(brush, [[s * x, y, z - 0.01], [s * x, y, wall]], 0.0085, { segments: 7, caps: false }); outward(b, [s * x, y, wall], () => b.lathe(brush, [0, 0, 0], [[0.02, 0], [0.019, 0.006], [0.009, 0.008]], 12)); } }
  // In groups, with gaps to push a towel through.
  const each = 0.042, gaps = h - y0 > 0.95 ? [0.36, 0.66] : [0.52], rungs: number[] = [];
  for (let y = y0 + 0.035; y < h - 0.02; y += each) if (!gaps.some((g) => Math.abs((y - y0) / (h - y0) - g) < 0.055 / (h - y0) * 1.0)) rungs.push(y);
  for (const y of rungs) b.tube(brush, bow ? [[-x, y, z + 0.006], [-x * 0.5, y, z + 0.006 + bow * 0.75], [0, y, z + 0.006 + bow], [x * 0.5, y, z + 0.006 + bow * 0.75], [x, y, z + 0.006]] : [[-x, y, z + 0.012], [x, y, z + 0.012]], 0.0105, { segments: 9, caps: false, smooth: bow ? 2 : 0 });
  k.block([-x, y0, z - 0.012], [x, h, z + 0.012]);
  feed(p, { x: x - 0.012, y: y0 - 0.005, z, wall, old: false, skin });
  const towels = texts(p.item.towels, ['#8fa3a5', '#ded6c6']); towels.slice(0, 2).forEach((color, i) => { const bar = rungs.filter((y) => y > y0 + (h - y0) * (i ? 0.12 : 0.64))[i ? 2 : 1] ?? h - 0.1, zf = z + 0.012 + bow * 0.9; hungOver(p, { x: (i ? -0.03 : 0.02), width: Math.min(x * 1.7, i ? 0.3 : 0.36), y: bar + 0.0105, front: zf + 0.0105, back: zf - 0.0105, long: i ? 0.2 : 0.4, behind: i ? 0.16 : 0.3, color, band: blend(color, '#ffffff', 0.4), folds: 0.006 }); });
});

export const kinds = { 'column-radiator': columns(false), 'low-radiator': columns(true), 'panel-radiator': panel, 'bathroom-radiator': ladder };
