import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { silhouette } from '../c/vessels';
import type { Opening } from './joinery';
import { clamp, ease, level, oval, ripple, roundRect, spread, type Shop } from './shape';

/** Cream, linen, gray, black and brown fill most of a shelf; muted reds, blues and greens stand between them. */
const QUIET = ['#e0d8c7', '#d2c7b2', '#bcae95', '#9c907c', '#878581', '#5c5f61', '#2a2b2d', '#4a3a2e', '#7c6148', '#d9cebb'], STRONG = ['#6a3b36', '#8d5346', '#39495a', '#71818f', '#4a584d', '#ab9160'];
export const pick = <T>(list: readonly T[], random: () => number): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))]!;
const between = (random: () => number, a: number, c: number): number => a + (c - a) * random();

const quiet = ({ random, palette }: Piece): boolean => random() < (palette.style === 'modern' || palette.style === 'scandi' ? 0.74 : 0.64);

/**
 * Books standing in a row from `x0` toward `x1`, spines to +Z. Some were pushed in further than others, some carry a title, and where one was taken out, or where the
 * row ends in the open, the next one leans. Returns where the row ends.
 */
export function books(k: Shop, p: Piece, x0: number, x1: number, y: number, room: number, z1: number, depth: number, /** Nothing stands behind the last one. */ open = true): number {
  const { random, palette } = p, paper = k.paint({ finish: 'paper', color: '#e6dfce' }), gilt = k.paint({ finish: 'brass' }), run = Math.floor(random() * 3), tall = Math.min(room - 0.025, between(random, 0.2, 0.27)), own = [palette.accent, palette.fabric2.color ?? palette.accent], near = y < 1.75;
  let x = x0, color = '', left = 0, height = 0, count = 0, still = 3 + Math.floor(random() * 9);
  while (x < x1 - 0.012) {
    // Sets share a quiet binding; a strong one stands alone.
    if (left-- <= 0) { const plain = quiet(p); color = plain ? pick(QUIET, random) : random() < 0.25 ? pick(own, random) : pick(STRONG, random); left = plain ? Math.floor(random() * (run + 2)) : 0; }
    const t = Math.min(x1 - x, random() < 0.34 ? between(random, 0.009, 0.017) : between(random, 0.016, 0.044)), h = tall * between(random, 0.74, 1), d = Math.min(depth - 0.012, h * between(random, 0.62, 0.8)), front = z1 - random() * 0.01 - (random() < 0.22 ? 0.006 + random() * 0.014 : 0), back = front - d, cover = k.paint({ finish: random() < 0.3 ? 'leather' : random() < 0.4 ? 'paper' : 'cotton', color }), last = x + t >= x1 - 0.012;
    const tilt = count > 1 && height > 0.1 && (last ? open && random() < 0.62 : count >= still) ? between(random, 7, 17) : 0, slope = tilt * Math.PI / 180, along = Math.min(h, height / Math.cos(slope)) * Math.sin(slope), leans = tilt > 0 && x + along + t < x1 + (last ? 0.04 : -0.06);
    if (count >= still) still = count + 5 + Math.floor(random() * 14);
    if (leans) x += along + 0.001;
    const bind = (x: number, y: number): void => {
      k.sheet(cover, 2, 1, (u, v) => [x + t * u, y + h * v, front - 0.004 * Math.pow(2 * u - 1, 2)]);
      k.mesh(cover, [[x, y, back], [x, y, front - 0.004], [x, y + h, front - 0.004], [x, y + h, back], [x + t, y, front - 0.004], [x + t, y, back], [x + t, y + h, back], [x + t, y + h, front - 0.004]], [[0, 0], [d, 0], [d, h], [0, h], [0, 0], [d, 0], [d, h], [0, h]], [0, 0, 0, 0, 1, 1, 1, 1], [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7], [0.55, 0.8, 0.9, 0.6, last || leans ? 1 : 0.7, 0.5, 0.6, last || leans ? 1 : 0.85]);
      if (y < 1.5) k.b.quad(paper, [x + 0.0018, y + h - 0.0025, front - 0.0055], [t - 0.0036, 0, 0], [0, 0, back - front + 0.008], { bake: false });
      const mark = random();
      if (t > 0.022 && mark < 0.34) for (const v of [0.16, 0.8]) k.b.quad(gilt, [x + t * 0.12, y + h * v, front + 0.0006], [t * 0.76, 0, 0], [0, 0.003, 0], { bake: false });
      else if (near && t > 0.013 && mark < 0.8) {
        // A title runs down the spine in two or three words, or stands on a label.
        const bright = lightnessOf(color) > 0.5, ink = k.paint({ finish: 'paper', color: blend(color, bright ? '#3b342d' : '#e9dfc8', 0.62) }), wide = Math.min(0.0062, t * 0.24);
        if (t > 0.026 && mark > 0.66) { const label = k.paint({ finish: 'paper', color: bright ? '#5a3a30' : '#e6dcc6' }), text = k.paint({ finish: 'paper', color: bright ? '#e9dfc8' : '#4a4038' }); k.b.quad(label, [x + t * 0.1, y + h * 0.66, front + 0.0005], [t * 0.8, 0, 0], [0, h * 0.15, 0], { bake: false }); for (const v of [0.705, 0.755]) k.b.quad(text, [x + t * 0.24, y + h * v, front + 0.0011], [t * (v > 0.73 ? 0.52 : 0.36), 0, 0], [0, 0.0034, 0], { bake: false }); }
        else for (let from = 0.9, words = 1 + Math.floor(random() * 3); words > 0; words--) { const long = between(random, 0.09, 0.2); k.b.quad(ink, [x + t / 2 - wide / 2, y + h * (from - long), front + 0.0006], [wide, 0, 0], [0, h * long, 0], { bake: false }); from -= long + 0.03; }
      }
    };
    if (leans) k.at([x, y, 0], () => bind(0, 0), { roll: tilt }); else bind(x, y);
    x += t * (leans ? Math.cos(slope) : 1) + 0.0008; height = leans ? h * Math.cos(slope) : h; count++;
  }
  k.block([x0, y, z1 - depth * 0.7], [x, y + tall * 0.8, z1 - 0.01]);
  return x;
}

/** Books lying flat, one on another, from `y` up. Returns the top of the pile. */
export function pile(k: Shop, p: Piece, x: number, y: number, z: number, count: number, size = 0.21): number {
  const { random, palette } = p, paper = k.paint({ finish: 'paper', color: '#ece5d6' });
  let top = y, w = size;
  for (let i = 0; i < count; i++) {
    const t = between(random, 0.018, 0.034), d = w * between(random, 1.18, 1.34), cover = k.paint({ finish: 'cotton', color: quiet(p) ? pick(QUIET, random) : random() < 0.4 ? palette.accent : pick(STRONG, random) }), at = top;
    k.at([x + (random() - 0.5) * 0.014, at, z + (random() - 0.5) * 0.014], () => {
      k.brick(cover, [-w / 2, 0, -d / 2], [w / 2, 0.003, d / 2], { bevel: 0.0008 }); k.brick(cover, [-w / 2, t - 0.003, -d / 2], [w / 2, t, d / 2], { bevel: 0.0008 });
      k.brick(paper, [-w / 2 + 0.003, 0.003, -d / 2 + 0.004], [w / 2 - 0.004, t - 0.003, d / 2 - 0.004], { bevel: 0, skip: 'TB' });
      k.brick(cover, [-w / 2, 0.003, -d / 2], [-w / 2 + 0.003, t - 0.003, d / 2], { bevel: 0, skip: 'TB' });
    }, { turn: 90 + (random() - 0.5) * 26 });
    k.block([x - w * 0.55, top, z - w * 0.45], [x + w * 0.55, top + t, z + w * 0.45]);
    top += t; w *= between(random, 0.84, 0.97);
  }
  return top;
}

/** A woven basket with a rolled rim and something soft showing over it. */
export function basket(k: Shop, p: Piece, min: Vec3, max: Vec3, { cane = '#a9814f', round = 0.03, full = true }: { cane?: string; round?: number; full?: boolean } = {}): void {
  const w = max[0] - min[0], d = max[2] - min[2], x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2, h = max[1] - min[1], weave = k.paint({ finish: 'wicker', color: cane }), corner = k.b.segments(round > 0.08 ? 5 : 2, 2);
  const ring = (by: number, y: number): Vec3[] => level(roundRect(w - 2 * by, d - 2 * by, Math.max(0.004, round - by), corner), min[1] + y).map(([a, b, c]) => [a + x, b, c + z]);
  k.loft(weave, [ring(0.022, 0), ring(0.002, h * 0.7), ring(-0.002, h - 0.01), ring(0.007, h), ring(0.02, h * 0.6)], { first: 'hard', tone: [0.8, 1, 1, 0.9, 0.35] });
  if (full) { const soft = k.paint({ finish: 'wool', color: p.random() < 0.5 ? p.palette.fabric2.color ?? '#cbb9a0' : '#dcd3c2' }), wave = ripple(p.random, 0.14); k.sheet(soft, 6, 4, (u, v) => { const a = u * 2 - 1, c = 1 - v * 2, f = (1 - a * a) * (1 - c * c); return [x + a * (w / 2 - 0.014), min[1] + h * 0.62 + h * 0.36 * Math.pow(f, 0.4) + wave(a * 0.2, c * 0.2) * 0.022 * f, z + c * (d / 2 - 0.014)]; }); }
  for (const s of [-1, 1]) k.rod(weave, [[x + s * w * 0.12, max[1] - h * 0.24, z + d / 2 - 0.001], [x + s * w * 0.09, max[1] - h * 0.13, z + d / 2 + 0.012], [x, max[1] - h * 0.1, z + d / 2 + 0.014]], 0.005, { segments: 5, ends: null });
  k.block(min, max);
}

/** Cloth folded and laid in a pile, folds to +Z. */
export function linens(k: Shop, { random, palette }: Piece, x0: number, x1: number, y0: number, z0: number, z1: number, layers: number, colors: readonly string[] = ['#e9e3d6', '#d9cfbd', palette.fabric2.color ?? '#b9ab95', '#f1ede4']): number {
  let y = y0;
  for (let i = 0; i < layers; i++) {
    const t = between(random, 0.026, 0.042), a = x0 + random() * 0.01, c = x1 - random() * 0.012, e = z1 - random() * 0.014, cloth = k.paint({ finish: BATHROOM.test(palette.room ?? '') ? 'terry' : random() < 0.5 ? 'knit' : 'cotton', color: pick(colors, random) }), at = y, wave = ripple(random, 0.2);
    // The fold is a round nose; the two layers under it show as a crease at each end.
    k.sheet(cloth, 3, 6, (u, v) => { const x = a + (c - a) * u, q = v < 0.67 ? v / 0.67 * Math.PI - Math.PI / 2 : Math.PI / 2, r = t / 2; return v < 0.67 ? [x, at + r + r * Math.sin(q) + (v > 0.3 ? wave(x, at) * 0.002 : 0), e - r + r * Math.cos(q)] : [x, at + t + wave(x, at + v) * 0.003, e - r + (z0 - e + r) * (v - 0.67) / 0.33]; });
    for (const [x, s] of [[a, -1], [c, 1]] as const) k.sheet(cloth, 1, 2, (u, v) => [x - s * 0.004 * (v === 0.5 ? 1 : 0), at + t * v, s > 0 ? e - t * 0.2 + (z0 - e) * u : z0 + (e - t * 0.2 - z0) * u], { dim: ([, h]) => (Math.abs(h - at - t / 2) < t * 0.1 ? 0.5 : 0.9) });
    k.b.quad(cloth, [c, at, z0], [a - c, 0, 0], [0, t, 0], { bake: false });
    y += t;
  }
  k.block([x0, y0, z0], [x1, y, z1 - 0.01]);
  return y;
}

/** A lidded box with a paper label. */
export function carton(k: Shop, min: Vec3, max: Vec3, color: string): void {
  const board = k.paint({ finish: 'paper', color }), lid = min[1] + (max[1] - min[1]) * 0.76, x = (min[0] + max[0]) / 2;
  k.brick(board, [min[0] + 0.002, min[1], min[2] + 0.002], [max[0] - 0.002, lid, max[2] - 0.002], { skip: 'NTB' }); k.brick(board, [min[0], lid - 0.012, min[2]], max, { skip: 'N' });
  k.b.quad(k.paint({ finish: 'paper', color: '#efe9dc' }), [x - 0.028, min[1] + (lid - min[1]) * 0.38, max[2] - 0.0012], [0.056, 0, 0], [0, 0.03, 0], { bake: false });
  k.block(min, max);
}

/** A turned pot, bowl or vase, hollow at the top. From 18 segments on it is one that stands near the eye, and its outline is a curve through the profile. */
export function pot(k: Shop, brush: Brush, at: Vec3, profile: readonly Vec2[], segments = 18): void {
  const [r, h] = profile[profile.length - 1]!, lip = h - Math.min(0.02, h * 0.3), deep = Math.max(0.006, h - Math.min(0.05, h * 0.7));
  const within = (y: number): Vec2 => { const i = Math.max(1, profile.findIndex(([, q]) => q >= y)), [r0, y0] = profile[i - 1]!, [r1, y1] = profile[i]!; return [Math.max(0.004, r0 + (r1 - r0) * clamp((y - y0) / Math.max(1e-6, y1 - y0)) - 0.005), y]; };
  const fine = k.b.quality >= 0.75 && segments >= 18 && profile.length > 5, rings = fine ? spread(10, 0, 1).map(silhouette(profile)) : profile;
  k.turned(brush, at, [...rings, [r - 0.004, h + 0.001], within(lip), within(deep)], { segments: fine ? 15 : segments, along: false, last: 'hard' });
}
export const VASES: readonly (readonly Vec2[])[] = [
  [[0.035, 0], [0.06, 0.04], [0.068, 0.09], [0.05, 0.15], [0.024, 0.19], [0.022, 0.215], [0.03, 0.23]], [[0.04, 0], [0.052, 0.03], [0.058, 0.12], [0.054, 0.19], [0.046, 0.21]], [[0.03, 0], [0.07, 0.035], [0.082, 0.075], [0.06, 0.115], [0.032, 0.125], [0.034, 0.14]],
];
export const BOWL: readonly Vec2[] = [[0.03, 0], [0.034, 0.008], [0.07, 0.026], [0.095, 0.052], [0.102, 0.066]];

/** What an open shelf holds. */
export type Mood = 'books' | 'mixed' | 'linen' | 'baskets' | 'larder' | 'toys' | 'boxes';
const BATHROOM = /bath|powder|shower|spa\b|\bwc\b|toilet|sauna/i;
const KEEPS: readonly (readonly [RegExp, Mood])[] = [
  [/pantry|larder|scullery|cellar|^\S* ?kitchen(ette)?$/i, 'larder'], [new RegExp(`${BATHROOM.source}|laundry|linen|closet|dressing|wardrobe`, 'i'), 'linen'], [/\bplay|nursery|kid|child|toy|\bboy|\bgirl/i, 'toys'], [/garage|utility|storage|store ?room|mud ?room|\bshed\b|boiler/i, 'boxes'],
];
/** What goes on a shelf that would hold `mood` in a living room, by the use of the room it stands in. */
export const keeps = (p: Piece, mood: Mood): Mood => (mood === 'baskets' ? mood : KEEPS.find(([name]) => name.test(p.palette.room ?? ''))?.[1] ?? mood);

/** Jars, tins, packets and bottles, like beside like; packets alone where the piece is `lean` on triangles. */
function provisions(k: Shop, p: Piece, { x0, x1, y0, y1, z1 }: Opening, lean: boolean): void {
  const { random } = p, room = y1 - y0 - 0.025, lid = k.paint({ finish: 'oak', color: '#b98f5e' }), metal = k.paint({ finish: 'steel', color: '#b4b6b3' });
  let x = x0 + 0.01, kind = 0, left = 0, color = '', high = 0;
  while (x < x1 - 0.05) {
    if (left-- <= 0) { kind = lean ? 0.72 + random() * 0.17 : random(); left = Math.floor(random() * 3); color = kind < 0.42 ? pick(['#d6b06a', '#e9e0ca', '#7a3a2c', '#4b3327', '#b4623a', '#d5c09b', '#7f8748'], random) : kind < 0.7 ? pick(['#a8463a', '#d9b44e', '#4f6f5c', '#e6dcc4', '#3f5d78'], random) : pick(['#e3d3b2', '#b5673f', '#5f7a86', '#c9a24a', '#8d9b72', '#efe8d8'], random); high = between(random, 0.75, 1); }
    const r = kind < 0.42 ? between(random, 0.04, 0.048) : 0.037, z = z1 - 0.075 + (random() - 0.5) * 0.02;
    if (kind < 0.42) {
      const h = Math.min(room, 0.2 * high);
      k.turned(k.paint({ finish: 'gloss', color }), [x + r, y0, z], [[r * 0.93, 0], [r, 0.008], [r, h * 0.8], [r * 0.86, h * 0.88]], { segments: 13, along: false }); k.turned(lid, [x + r, y0, z], [[r * 0.92, h * 0.86], [r * 0.92, h - 0.003], [r * 0.86, h]], { segments: 13, along: false, last: 'hard' });
      x += 2 * r + 0.008;
    } else if (kind < 0.7) {
      const h = 0.108, label = k.paint({ finish: 'paper', color });
      for (let i = 0; i < (random() < 0.55 && room > 2 * h ? 2 : 1); i++) { const at: Vec3 = [x + r + (random() - 0.5) * 0.004, y0 + i * h, z]; k.turned(label, at, [[r, 0.007], [r, h - 0.007]], { segments: 10, along: false }); k.turned(metal, at, [[r, 0], [r + 0.0014, 0.0035], [r, 0.007]], { segments: 10, along: false }); k.turned(metal, at, [[r, h - 0.007], [r + 0.0014, h - 0.0035], [r - 0.003, h - 0.001]], { segments: 10, along: false, last: 'hard' }); }
      x += 2 * r + 0.006;
    } else if (kind < 0.9 || room < 0.24) {
      const w = Math.min(x1 - x - 0.004, between(random, 0.06, 0.095)), h = Math.min(room, 0.25 * high), t = 0.05; if (w < 0.04) return;
      k.brick(k.paint({ finish: 'paper', color }), [x, y0, z - t], [x + w, y0 + h, z + t * 0.4], { bevel: 0.002, skip: 'B' }); k.b.quad(k.paint({ finish: 'paper', color: '#f0e9da' }), [x + w * 0.14, y0 + h * 0.3, z + t * 0.4 + 0.0008], [w * 0.72, 0, 0], [0, h * 0.34, 0], { bake: false });
      x += w + 0.005;
    } else {
      const h = Math.min(room, 0.27); k.turned(k.paint({ finish: 'gloss', color: high > 0.88 ? '#3f4a2c' : '#8a5a22' }), [x + 0.034, y0, z], [[0.031, 0], [0.034, 0.006], [0.034, h * 0.58], [0.0125, h * 0.78], [0.0125, h - 0.02]], { segments: 10, along: false }); k.turned(lid, [x + 0.034, y0, z], [[0.0135, h - 0.022], [0.0135, h]], { segments: 8, along: false, last: 'hard' });
      x += 0.074;
    }
  }
  k.block([x0 + 0.02, y0, z1 - 0.12], [x1 - 0.02, y0 + 0.1, z1 - 0.05]);
}

const TOYS = ['#c65b45', '#dba842', '#4f8a86', '#7fa35b', '#5b7fae', '#e8dcc4', '#d98a5f'];
/** Picture books, wooden blocks, a ball, a stack of rings. */
function toys(k: Shop, p: Piece, { x0, x1, y0, y1, z0, z1 }: Opening, lean: boolean): void {
  const { random } = p, room = y1 - y0, z = (z0 + z1) / 2 + 0.02, kind = random() * (lean ? 0.45 : 1), paint = (i: number, finish: 'paintedWood' | 'gloss' | 'paper' = 'paintedWood'): Brush => k.paint({ finish, color: TOYS[i % TOYS.length]! }), first = Math.floor(random() * TOYS.length), w = x1 - x0;
  let x = x0 + 0.02;
  if (kind < 0.45) for (let i = 0; i < 9 && x < x0 + w * 0.62; i++) { const t = between(random, 0.009, 0.018), h = Math.min(room - 0.03, between(random, 0.2, 0.3)); k.brick(paint(first + i * 3, 'paper'), [x, y0, z1 - 0.05 - h * 0.85], [x + t, y0 + h, z1 - 0.03 - random() * 0.012], { bevel: 0.001, skip: 'B' }); x += t + 0.001; }
  else if (kind < 0.75) {
    const s = 0.05; for (const [i, [u, v]] of ([[0, 0], [1, 0], [2, 0], [0.5, 1], [1.6, 1], [1, 2]] as const).entries()) if (u < 2 || w > 0.3) k.at([x + s * (u + 0.6), y0 + v * s, z + (random() - 0.5) * 0.016], () => k.brick(paint(first + i), [-s / 2, 0, -s / 2], [s / 2, s, s / 2], { bevel: 0.003, skip: v ? '' : 'B' }), { turn: (random() - 0.5) * 24 });
    x += s * 3.4;
  } else {
    let y = y0; for (let i = 0; i < 5; i++) { const r = 0.062 - i * 0.008, t = 0.023; if (y + t > y1 - 0.02) break; k.turned(paint(first + i), [x + 0.065, y, z], [[r - 0.007, 0], [r, t * 0.5], [r - 0.007, t]], { segments: 14, along: false, last: i === 4 ? 'soft' : null }); y += t; }
    x += 0.14;
  }
  const space = x1 - x, r = Math.min(0.075, space / 2 - 0.012, room / 2 - 0.02);
  if (r > 0.04 && !lean) k.turned(paint(first + 2, 'gloss'), [x + space / 2, y0, z], spread(7, -Math.PI / 2 + 0.25, Math.PI / 2).map((a): Vec2 => [Math.max(0.0005, r * Math.cos(a)), r + r * Math.sin(a)]), { segments: 14, along: false });
}

/** Fills an open shelf the way people do: books, a pot, folded cloth, a basket, and in the rooms that serve the house what is kept there. */
export function furnishShelf(k: Shop, p: Piece, bay: Opening, wanted: Mood, lean = false): void {
  const { x0, x1, y0, y1, z0, z1 } = bay, { random } = p, mood = keeps(p, wanted), w = x1 - x0, h = y1 - y0, d = z1 - z0 - 0.02, roll = random();
  if (w < 0.08 || h < 0.08) return;
  if (mood === 'larder' && (lean || roll > 0.12 || h < 0.2)) { provisions(k, p, bay, lean); return; }
  if (mood === 'toys' && (lean || roll > 0.18 || h < 0.2)) { toys(k, p, bay, lean); return; }
  if (mood === 'boxes' && (roll > 0.3 || h < 0.2)) { const n = Math.max(1, Math.round(w / 0.36)), each = w / n; for (let i = 0; i < n; i++) if (random() < 0.86) carton(k, [x0 + each * i + 0.014, y0, z0 + 0.03], [x0 + each * (i + 1) - 0.014 - random() * 0.03, y0 + Math.min(h - 0.05, between(random, 0.17, 0.27)), z1 - 0.03 - random() * 0.03], pick(['#b98c5e', '#c39a6c', '#d9d2c2', '#5b6a64', '#8b8f8c'], random)); return; }
  if (mood === 'baskets' || (mood !== 'books' && w < 0.52 && h > 0.2 && roll < 0.28)) { const n = Math.max(1, Math.floor(w / 0.6)), cell = w / n, half = Math.min(0.56, cell) / 2 - 0.012; for (let i = 0; i < n; i++) basket(k, p, [x0 + cell * (i + 0.5) - half, y0, z0 + 0.012], [x0 + cell * (i + 0.5) + half, y0 + Math.min(h - 0.05, 0.26), z1 - 0.016], { full: i === 0 }); return; }
  if (mood === 'linen') { const n = Math.max(1, Math.round(w / 0.4)), each = w / n; for (let i = 0; i < n; i++) linens(k, p, x0 + each * i + 0.03, x0 + each * (i + 1) - 0.03, y0, z0 + 0.02, z1 - 0.03, Math.max(2, Math.min(6, Math.floor((h - 0.06) / 0.036 * between(random, 0.6, 1))))); return; }
  if (mood === 'books' ? roll < 0.86 : roll < 0.62) {
    const end = books(k, p, x0 + 0.004 + (random() < 0.3 ? random() * w * 0.2 : 0), x0 + w * (mood === 'books' ? between(random, 0.62, 0.97) : between(random, 0.35, 0.7)), y0, h, z1 - 0.025, d - 0.02), space = x1 - end;
    if (space > 0.17 && h > 0.16 && random() < 0.36) pile(k, p, end + space / 2, y0, (z0 + z1) / 2 + 0.02, 2 + Math.floor(random() * 3), Math.min(0.17, space * 0.78, d * 0.7));
    else if (space > 0.2) ornament(k, p, end + space / 2, y0, (z0 + z1) / 2 + 0.02, Math.min(space, h, 0.3)); else if (space > 0.13 && h > 0.2) pot(k, k.paint({ finish: 'ceramic', color: pick(['#d9d2c4', '#8a9a8c', '#c9a27c', '#4b5358'], random) }), [end + space / 2, y0, (z0 + z1) / 2 + 0.02], pick(VASES, random).map(([r, y]): Vec2 => [r * 0.72, Math.min(y, h - 0.05) * 0.86]), 14);
    return;
  }
  const n = w > 0.55 ? 2 : 1;
  for (let i = 0; i < n; i++) ornament(k, p, x0 + w * (i + 0.5) / n + (random() - 0.5) * 0.04, y0, (z0 + z1) / 2 + 0.01, Math.min(h, d + 0.04, w / n));
}

/** One object in about `room` metres of space. */
export function ornament(k: Shop, p: Piece, x: number, y: number, z: number, room: number): void {
  const { random, palette } = p, kind = random(), glaze = k.paint({ finish: random() < 0.6 ? 'ceramic' : 'gloss', color: pick(['#e4ddcf', '#7d8f86', '#c08a62', '#3d474c', '#b9ab95', palette.accent], random) }), s = clamp(room / 0.27, 0.45, 1.1);
  if (kind < 0.38) pot(k, glaze, [x, y, z], pick(VASES, random).map(([r, h]): Vec2 => [r * s, h * s]), 16);
  else if (kind < 0.6) { const top = pile(k, p, x, y, z, 2 + Math.floor(random() * 2), Math.min(0.2, room * 0.72)); if (random() < 0.6) pot(k, glaze, [x, top, z], BOWL.map(([r, h]): Vec2 => [r * s * 0.55, h * s * 0.8]), 14); }
  else if (kind < 0.8) pot(k, glaze, [x, y, z], BOWL.map(([r, h]): Vec2 => [r * s, h * s]), 17);
  else { const side = Math.min(0.16, room * 0.6); carton(k, [x - side * 0.8, y, z - side * 0.6], [x + side * 0.8, y + side * 0.8, z + side * 0.6], pick(['#c9bda6', '#5b6a64', palette.accent, '#e2dacb'], random)); }
}

/** The ground edge of a glass, seen from above. */
const rim = (k: Shop, brush: Brush, [x, y, z]: Vec3, r: number, n: number): void => k.loft(brush, [r, r - 0.002].map((a) => level(oval(a, a, n), y).map(([u, v, c]): Vec3 => [u + x, v, c + z])), { flat: 0 });
/** A clear glass standing at `at`, filled to `fill` of its height with water. */
export function tumbler(k: Shop, [x, y, z]: Vec3, fill: number, r = 0.034, h = 0.1): void {
  const glass = k.paint({ finish: 'gloss', color: '#e4eeec' }, 'glass'), base = k.paint({ finish: 'gloss', color: '#c9d8d6' }), n = k.b.quality < 0.75 ? 14 : 17;
  k.loft(glass, ([[r * 0.86, 0.004], [r * 0.93, h * 0.5], [r, h]] as const).map(([a, b]) => level(oval(a, a, n), y + b).map(([u, v, c]): Vec3 => [u + x, v, c + z])));
  k.turned(base, [x, y, z], [[r * 0.8, 0], [r * 0.87, 0.003], [r * 0.87, 0.008]], { segments: n, along: false, last: 'hard' }); rim(k, base, [x, y + h, z], r, n);
  if (fill > 0) k.loft(k.paint({ finish: 'gloss', color: '#d5e4e4' }, 'glass'), [level(oval(r * 0.92, r * 0.92, n), y + h * fill), level(oval(r * 0.3, r * 0.3, n), y + h * fill)].map((l) => l.map(([u, v, c]): Vec3 => [u + x, v, c + z])), { flat: 0, last: 'soft' });
}
/** A candle poured in a glass, or standing free when `bare`. */
export function candle(k: Shop, [x, y, z]: Vec3, r: number, h: number, bare = false): void {
  const wax = k.paint({ finish: 'wax', color: '#f1e8d6' });
  k.turned(wax, [x, y, z], [[r - 0.002, 0], [r, 0.002], [r, h * (bare ? 0.97 : 0.7)], [r - 0.004, h * (bare ? 1 : 0.71)], [r * 0.4, h * (bare ? 0.985 : 0.7)]], { segments: 12, along: false });
  if (!bare) { k.loft(k.paint({ finish: 'gloss', color: '#e2dccf' }, 'glass'), [0.001, h].map((a) => level(oval(r + 0.0025, r + 0.0025, 12), y + a).map(([u, v, c]): Vec3 => [u + x, v, c + z]))); rim(k, k.paint({ finish: 'gloss', color: '#d9d4c8' }), [x, y + h, z], r + 0.0025, 12); }
  k.rod(k.paint({ finish: 'cotton', color: '#2b2622' }), [[x, y + h * (bare ? 0.98 : 0.69), z], [x + 0.001, y + h * (bare ? 0.98 : 0.69) + 0.01, z]], 0.001, { segments: 5 });
}
/** A small standing frame with a mat and a landscape in quiet colors, leaning back on its strut. */
export function picture(k: Shop, p: Piece, x: number, y: number, z: number, w: number, h: number, turn: number): void {
  const { random, palette } = p, frame = k.paint(random() < 0.5 ? palette.metal : palette.wood), t = 0.011, hue = pick(['#8fa3a8', '#b9a07c', '#7f8f7a', '#a87f72'], random);
  k.at([x, y, z], () => {
    for (const s of [-1, 1]) { k.brick(frame, [s > 0 ? w / 2 - t : -w / 2, 0, -0.006], [s > 0 ? w / 2 : -w / 2 + t, h, 0.006], { bevel: 0.0015, skip: 'N' }); k.brick(frame, [-w / 2 + t, s > 0 ? h - t : 0, -0.006], [w / 2 - t, s > 0 ? h : t, 0.006], { bevel: 0.0015, skip: 'NEW' }); }
    k.brick(k.paint({ finish: 'paper', color: '#3a332c' }), [-w / 2 + 0.001, 0.001, -0.007], [w / 2 - 0.001, h - 0.001, -0.004], { bevel: 0, skip: 'S' });
    k.b.quad(k.paint({ finish: 'paper', color: '#f1ece1' }), [-w / 2 + t, t, 0.001], [w - 2 * t, 0, 0], [0, h - 2 * t, 0], { bake: false });
    const m = w * 0.16 + t, iw = w - 2 * m, ih = h - 2 * m, line = 0.36 + random() * 0.2; for (const [a, c, color] of [[0, line, hue], [line, 1, '#dfe3de']] as const) k.b.quad(k.paint({ finish: 'paper', color }), [-iw / 2, m + ih * a, 0.0016], [iw, 0, 0], [0, ih * (c - a), 0], { bake: false });
    k.brick(k.paint({ finish: 'paper', color: '#3a332c' }), [-0.012, 0.004, -h * 0.26], [0.012, 0.008, -0.006], { bevel: 0 });
  }, { turn, pitch: -9 });
  k.block([x - w / 2, y, z - 0.02], [x + w / 2, y + h * 0.9, z + 0.01]);
}

export type ShoeKind = 'sneaker' | 'loafer' | 'boot' | 'rain';
/** One shoe, toe to +Z, `s` its length in metres. One can look into it unless it stands under a shelf. */
export function shoe(k: Shop, at: Vec3, turn: number, kind: ShoeKind, color: string, s = 0.27, mirror: 1 | -1 = 1, shelved = false): void {
  const upper = k.paint({ finish: kind === 'sneaker' ? 'canvas' : kind === 'rain' ? 'gloss' : 'leather', color }), sole = k.paint({ finish: 'rubber', color: kind === 'sneaker' ? '#e9e5dc' : '#2a231e' }), inner = k.paint({ finish: 'cotton', color: '#a08c74' }), n = 2 * k.b.segments(6, 4), shaft = kind === 'boot' ? 0.1 : kind === 'rain' ? 0.17 : 0, tongue = kind === 'loafer' ? 0.066 : 0.082;
  // Half the width and the sideways bend, by distance from heel to toe.
  const wide = (t: number): number => (0.03 + 0.016 * Math.pow(Math.sin(Math.min(1, t * 1.25) * Math.PI), 2) + 0.009 * ease(0.35, 0.72, t)) * (1 - ease(0.86, 1, t) * 0.12) * (1 - ease(0.08, 0, t) * 0.1), bend = (t: number): number => mirror * 0.008 * Math.sin(t * Math.PI);
  const foot = (a: number, grow: number): Vec2 => { const t = 0.5 - 0.5 * Math.cos(a), side = Math.sin(a); return [bend(t) + Math.sign(side) * wide(t) * grow * Math.min(1, Math.abs(side) * 1.7), s * (t - 0.5) * (1 + (grow - 1) * 0.3)]; };
  /** The rim of the opening, `lift` above the ankle. */
  const mouth = (a: number, lift = 0, grow = 1): Vec3 => { const c = Math.cos(a), open = lift > 0 ? 1.12 : 1; return [bend(0.25) + 0.029 * open * grow * Math.sin(a), 0.084 + (tongue - 0.084) * (0.5 - 0.5 * c) + lift, s * (-0.262 - lift * 0.1) - (0.21 * s - (lift > 0 ? 0.008 : 0)) * grow * c]; };
  /** The upper from the sole, q = 0, over the foot to the opening, q = 1. */
  const skin = (a: number, q: number, out = 0): Vec3 => { const [x, z] = foot(a, 0.98), m = mouth(a), over = 1 - Math.cos(q * Math.PI / 2), up = Math.sin(q * Math.PI / 2); return [x + (m[0] - x) * over, 0.017 + (m[1] - 0.017) * up + out, z + (m[2] - z) * over + out * 0.5]; };
  // Points stand closer at toe and heel, with an edge and no corner across the tip, so that both are round.
  const ring = (point: (a: number) => Vec3): Vec3[] => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * Math.PI; return point(a - 0.22 * Math.sin(2 * a)); }), flat = (grow: number, y: number) => ring((a) => { const [x, z] = foot(a, grow); return [x, y, z]; });
  k.at(at, () => {
    k.loft(sole, [flat(1.01, 0), flat(1.04, 0.017), flat(0.95, 0.019)], { tone: [0.65] });
    k.loft(upper, [...[0, 0.36, 0.7, 1].map((q) => ring((a) => skin(a, q))), ...(shaft > 0 ? [ring((a) => mouth(a, shaft))] : [])], { tone: [0.7, 1, 1, 0.92] });
    if (shelved) k.loft(inner, [ring((a) => { const p = mouth(a); return [p[0], p[1] - 0.006, p[2]]; })], { last: 'soft', tone: [0.6] });
    else k.loft(inner, [ring((a) => mouth(a, shaft)), ring((a) => { const p = mouth(a, shaft, 0.8); return [p[0], p[1] - 0.034, p[2]]; })], { flat: 0, last: 'soft', inside: true, tone: [0.9, 0.5] });
    if (kind === 'sneaker') for (const q of [0.66, 0.8, 0.94]) k.sheet(sole, 2, 1, (u, v) => skin(Math.PI + (0.5 - u) * 1.3, q - 0.045 + 0.05 * v, 0.003));
    if (kind === 'loafer') k.sheet(upper, 4, 1, (u, v) => skin(Math.PI + (0.5 - u) * 2.2, 0.62 + 0.16 * v, 0.0025), { dim: () => 0.82 });
  }, { turn });
}
