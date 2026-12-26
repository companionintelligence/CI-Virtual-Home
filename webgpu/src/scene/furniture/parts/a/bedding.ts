import { cross, subtract, unit, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { clamp, ease, ripple, spread, type Shop } from './shape';
import { pad, pillow } from './upholstery';

/** What cloth is laid over: `w` wide about x = 0, `y` high, ending at z = `end`, its edges rounded by `r`. All cloth on it shares one grid of this `pitch`. */
export interface Bed { w: number; end: number; y: number; r: number; pitch: number; /** Metres further to the foot that the cloth at a point has been pushed. */ pushed?: (s: number, q: number) => number }
/** How far a cloth's upper side stands off the bed, `s` metres across it and `q` along it as if it were flat. */
export type Lie = (s: number, q: number) => number;
export interface DrapeOptions {
  /** It runs from here to here, or on over the far end when `foot` is more than 0. */ from: number; to: number; /** Metres it hangs down at the sides and over the far end. */ side: number; foot?: number;
  /** The cloth it lies on. */ on?: Lie; /** Loft of its filling, stitched down in boxes this wide if `boxes` is given. */ puff?: number; boxes?: number | undefined;
  /** Thickness at its hems. */ thick?: number; /** Depth of the hanging folds. */ fold?: number; random: () => number; print?: boolean;
  /** Metres it slides along the bed per metre across, as something thrown over does. */ skew?: number; /** Depth of the folds it lies in where it was thrown over in a bunch. */ bunched?: number; /** Where somebody has sat: across and along the bed. */ sat?: Vec2 | null;
  /** Cloths that will lie on this one: what is well under them is left out. */ under?: readonly { from: number; to: number; side: number }[];
}
/** Metres between two cloths, so that neither shows through the other. */
const APART = 0.013;
/** What a cloth on another rests on: it bridges the creases instead of following them all the way down. */
const spanned = (on: Lie, s: number, q: number, reach = 0.18): number => { const here = on(s, q); let crown = here; for (let i = 0; i < 8; i++) crown = Math.max(crown, on(s + reach * Math.round(Math.cos(i * 0.7854)), q + reach * Math.round(Math.sin(i * 0.7854)))); return here + (crown - here) * 0.55; };
/** Cloth laid over a bed: billows and creases on top, folds down the sides and the foot, its hems turned under. */
export function drape(k: Shop, brush: Brush, { w, end, y, r, pitch, pushed = () => 0 }: Bed, { from, to, side, foot = 0, on, puff = 0.02, boxes, thick = 0.03, fold = 0.02, random, print = false, skew = 0, bunched = 0, sat = null, under = [] }: DrapeOptions): Lie {
  const hw = w / 2 - r, zr = end - r, arc = r * Math.PI / 2, bend = ripple(random, 1.1), twist = ripple(random, 0.8), phase = [random() * 6, random() * 6, random() * 6, random() * 3, random() * 3], over = skew !== 0 || bunched > 0, row = pitch / (bunched > 0 ? 1.6 : 1);
  // The grid is the same for every cloth on a bed: where two lie on each other they bend at the same lines.
  const lines = (a: number, b: number, zero: number, step = pitch): number[] => { const out = [a]; for (let i = Math.ceil((a - zero) / step + 0.35); zero + i * step < b - step * 0.35; i++) out.push(zero + i * step); return [...out, b]; };
  const fall = (length: number): number[] => (length <= 0 ? [] : [...spread(Math.max(k.b.segments(2, 1), k.b.facets(r + puff, Math.PI / 2)) + 1, 0, arc).slice(1), ...lines(arc, arc + length, arc).slice(1)]);
  const across = [...fall(side).map((v) => -hw - v).reverse(), ...lines(-hw, hw, 0), ...fall(side).map((v) => hw + v)], along = [...lines(from, foot > 0 ? zr : to, zr, row), ...fall(foot).map((v) => zr + v)], s1 = across[across.length - 1]!, q0 = along[0]!, q1 = along[along.length - 1]!;
  /** 1 on the crowns and 0 in the creases between them. */
  const swell = (s: number, q: number): number => {
    // Short creases gather in some places and leave others smooth.
    const short = Math.pow(Math.abs(Math.sin((q * 0.94 + s * 0.38) * 14.5 + bend(q, s) * 3.1 + phase[3]!)), 0.8), some = clamp(0.5 + 0.9 * twist(q, s + 2));
    if (boxes) return Math.pow(Math.abs(Math.sin(Math.PI * s / boxes) * Math.sin(Math.PI * (q - zr) / boxes)), 0.42) * (1 - 0.34 * some * (1 - short));
    const wide = 0.54 * Math.pow(Math.abs(Math.sin((s * 0.9 + q * 0.42) * 6.6 + bend(s, q) * 1.7 + phase[3]!)), 0.75) + 0.46 * Math.pow(Math.abs(Math.sin((q * 0.85 - s * 0.5) * 5.4 + twist(s, q) * 1.9 + phase[4]!)), 0.75);
    return wide * 0.62 + 0.38 * (1 - some * (1 - short));
  };
  /** Where along the bed a point of the cloth lies: hems are never quite straight. */
  const lies = (s: number, q: number): number => q + pushed(s, q) + (over ? skew * s + 0.014 * bend(s * 1.3, 4) + (bunched > 0 ? (q - (from + to) / 2) * 0.16 * bend(s * 0.7, 9) : 0) : 0);
  const past = (s: number, q: number): readonly [number, number, number] => { const a = Math.max(0, Math.abs(s) - hw), b = Math.max(0, q - zr), h = Math.hypot(a, b); return [a, b, h > 0 ? Math.sqrt(Math.max(a, b) * h) : 0]; };
  const heights = along.map((q) => across.map((s) => {
    const at = lies(s, q), [a, b, down] = past(s, at), hem = Math.min(s1 - Math.abs(s), q - q0, q1 - q), c = b > 0 && a > 0 ? zr + Math.atan2(b, a) * 0.3 : b > 0 ? zr + 0.471 + hw - Math.abs(s) : q;
    // What hangs gathers into folds that begin at the edge, wander, and grow on the way down.
    const wave = 0.62 * Math.sin(c * 17 + bend(c, a) * 2.6 + phase[s > 0 ? 0 : 1]!) + 0.38 * Math.sin(c * 29 + twist(c, 1) * 2 + phase[2]!), seat = sat ? 0.86 * Math.exp(-((Math.pow((s - sat[0]) / 0.24, 2) + Math.pow((q - sat[1]) / 0.2, 2)))) : 0, body = puff * (0.28 + 0.72 * swell(s, q)) * (0.4 + 0.6 * ease(0, 0.1, hem)) * (1 - seat);
    const bunch = bunched > 0 ? bunched * Math.pow(Math.abs(Math.sin((q - from) * 26 + bend(s, q) * 2.4 + phase[3]!)), 1.4) * (0.45 + 0.55 * clamp(0.5 + twist(s, 3))) : 0;
    return (on ? spanned(on, s, at) + APART : 0) + body + bunch + fold * ease(0, 0.26, down - arc) * Math.pow(0.5 + 0.5 * wave, 1.3) * 1.7;
  }));
  const cell = (list: readonly number[], v: number): readonly [number, number] => { let i = 1; while (i < list.length - 1 && list[i]! < v) i++; return [i, clamp((v - list[i - 1]!) / (list[i]! - list[i - 1]!))]; };
  // Read off the two triangles of a cell, not the smooth shape behind them: the next cloth lies on what is there.
  const lie: Lie = (s, q) => { const [i, u] = cell(across, s), [j, v] = cell(along, q), near = heights[j - 1]!, far = heights[j]!; return v > u ? near[i - 1]! * (1 - v) + far[i - 1]! * (v - u) + far[i]! * u : near[i - 1]! * (1 - u) + near[i]! * (u - v) + far[i]! * v; };
  const point = (s: number, q: number): Vec3 => {
    const at = lies(s, q), [a, b, down] = past(s, at), h = Math.hypot(a, b), off = lie(s, q), x = clamp(s, -hw, hw), z = Math.min(at, zr);
    if (h === 0) return [x, y + off, z];
    const dx = a / h * Math.sign(s), dz = b / h, t = Math.max(0, down - arc), turn = Math.min(1, down / arc) * Math.PI / 2, out = (r + off) * Math.sin(turn) + t * 0.05, drop = t * (0.985 + 0.06 * bend(at + s, 7));
    return [x + dx * out, y - r - drop + (r + off) * Math.cos(turn), z + dz * out];
  };
  const e = 0.004, normal = (s: number, q: number): Vec3 => unit(cross(subtract(point(s, q + e), point(s, q - e)), subtract(point(s + e, q), point(s - e, q))));
  // Every hem turns under: two more rows beyond the edge, pushed in along the cloth's own normal and meeting on the diagonal at the corners.
  const S = [-2, -1, ...across.map((_, i) => i), across.length, across.length + 1], Q = [-2, -1, ...along.map((_, i) => i), along.length, along.length + 1];
  const at: Vec3[] = [], uv: Vec2[] = [], faces: number[] = [], shade: number[] = [];
  for (const j of Q) for (const i of S) {
    const si = clamp(i, 0, across.length - 1), qj = clamp(j, 0, along.length - 1), s = across[si]!, q = along[qj]!, hemS = Math.abs(i - si), hemQ = Math.abs(j - qj), hem = Math.max(hemS, hemQ);
    let p = point(s, q);
    if (hem > 0) {
      const s2 = s - Math.sign(s) * e, q2 = q + (qj === 0 ? e : -e), n = normal(si === 0 || si === across.length - 1 ? s2 : s, qj === 0 || qj === along.length - 1 ? q2 : q), inS = unit(subtract(point(s - Math.sign(s) * e * 2, q), p)), inQ = unit(subtract(point(s, q + (qj === 0 ? e * 2 : -e * 2)), p)), deep = hem === 1 ? 0.45 : 1, back = hem === 1 ? -0.16 : 0.6;
      const corner = (si === 0 || si === across.length - 1) && (qj === 0 || qj === along.length - 1);
      p = [0, 1, 2].map((m) => p[m]! - n[m]! * thick * deep + (hemS > 0 || corner ? inS[m]! * thick * back : 0) + (hemQ > 0 || corner ? inQ[m]! * thick * back : 0)) as unknown as Vec3;
    }
    at.push(p); shade.push(hem === 2 ? 0.45 : hem === 1 ? 0.8 : 1 - Math.min(0.42, puff * 12) * Math.pow(1 - swell(s, q), 1.3));
    uv.push(print ? [clamp((s + s1) / (2 * s1)), clamp(1 - (q - q0) / (q1 - q0))] : [s + (i - si) * 0.02, -q - (j - qj) * 0.02]);
  }
  const covered = (i: number, j: number): boolean => {
    const s = (n: number): number => Math.abs(across[clamp(n, 0, across.length - 1)]!), q = (n: number): number => along[clamp(n, 0, along.length - 1)]!;
    return under.some((top) => q(j - 3) > top.from + (j < 3 ? 0.015 : 0.04) && q(j - 2) < top.to - 0.04 && Math.max(s(i - 3), s(i - 2)) < hw + arc + top.side - 0.04);
  };
  for (let j = 1; j < Q.length; j++) for (let i = 1; i < S.length; i++) { const c = j * S.length + i, d = c - S.length; if (!covered(i, j)) faces.push(d - 1, c - 1, c, d - 1, c, d); }
  k.mesh(brush, at, uv, at.map((_, i) => i), faces, shade);
  return lie;
}

export interface Bedding {
  /** The mattress: size, height of its underside, and the z of its head end. */ w: number; l: number; y: number; z: number; t?: number;
  /** Metres the duvet hangs over the sides and the foot: little inside rails, and 0 at the foot where a footboard holds it. */ side?: number; foot?: number;
  /** Metres of frame outside the mattress for the duvet to hang over. */ frame?: number;
  cover: string; quilt?: unknown; /** Room between the mattress and what the pillows lean on. */ gap?: number; blanket?: string | null; pillows?: 'full' | 'one' | 'small'; r?: number;
}
const WHITE = '#f1eee7';
/** What a bed is covered with where the pattern asked for would read as a carpet. */
const QUILTS: Readonly<Record<string, string>> = { medallion: 'check', border: 'stripe', kilim: 'stripe', diamond: 'check' };
/** Whether plain cloth in this color would pass for skin. */
const fleshy = (hex: string): boolean => { const n = Number.parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, hue = (g - b) / (r - b), bright = (r + b) / 510; return r > g && g > b && (r - b) / r > 0.22 && hue > 0.12 && hue < 0.52 && bright > 0.5 && bright < 0.88; };
/** A made bed: mattress in a fitted sheet, duvet turned down over it, pillows in rows, a blanket across the foot. */
export function makeBed(k: Shop, p: Piece, { w, l, y, z, t = 0.24, side = 0.27, foot = side, frame = 0, cover, quilt, gap = 0.015, blanket = p.palette.fabric2.color ?? p.palette.accent, pillows = 'full', r = 0.055 }: Bedding): void {
  const { random, palette } = p, top = y + t, end = z + l - (foot > 0 ? 0 : 0.045), small = pillows === 'small', white = k.paint({ finish: 'cotton', color: WHITE }), turned = z + (small ? 0.3 : Math.min(0.6, l * 0.31)), checked = fleshy(cover), pattern = typeof quilt === 'string' && quilt !== 'solid' ? QUILTS[quilt] ?? quilt : checked ? 'check' : null;
  pad(k, white, [-w / 2, y, z], [w / 2, top, end], { r, edge: 0.05, crown: 0.008, belly: 0.002, room: true, step: 0.8 });
  const homely = ['cottage', 'farmhouse', 'craftsman', 'mediterranean'].includes(palette.style), box = small ? 0.22 : 0.4, boxes = random() < (homely ? 0.6 : 0.25) || pattern ? box : undefined, over = foot > 0 ? foot : 0.07, pale = lightnessOf(cover) > 0.6;
  const bed: Bed = { w: w + 0.012 + 2 * frame, end: end + 0.006 + frame, y: top + 0.012, r: 0.055 + frame, pitch: (boxes ? box : small ? 0.3 : 0.42) / k.b.segments(k.b.quality < 0.75 ? 4 : w > 1.9 ? 6 : 7, 2) };
  const brush = pattern ? p.print(`rug-${pattern}`, checked ? [WHITE, cover, blend(cover, '#7a4a36', 0.35), cover] : [cover, pale ? palette.accent : blend(cover, '#f6f1e6', 0.8), pale ? blend(palette.accent, cover, 0.5) : palette.accent, blend(cover, pale ? '#6d6257' : '#f6f1e6', 0.45)], (w + 2 * side + 3 * frame) / (end - turned + over + 1.5 * frame), 'cotton') : k.paint({ finish: random() < 0.5 ? 'linen' : 'cotton', color: cover });
  // Between rails the blanket is tucked in beside the duvet. Without them it hangs lower than the duvet does.
  const lining = { from: turned - 0.02, to: turned + Math.min(0.27, l * 0.14), side: Math.max(0.02, side - 0.04) }, throwOver = { from: end - Math.min(0.72, l * 0.36), to: end - Math.min(0.2, l * 0.1), side: foot > 0 || frame > 0 ? Math.min(y + t - 0.1, side + 0.09) : side + 0.02 };
  // Nobody makes a bed with a ruler: the turned edge runs askew, and one in three was left open on the side somebody got up from.
  const left = random() < 0.5 ? -1 : 1, open = !small && !pattern && random() < 0.34 ? 0.2 + random() * 0.14 : 0, askew = small ? 0 : (random() - 0.5) * 0.07, still = Math.min(end - 0.3, throwOver.from - 0.1), push = (s: number): number => askew * s * 2 / w + open * ease(-0.25, 1, s * left * 2 / w);
  bed.pushed = (s, q) => push(s) * (1 - ease(turned + 0.05, still, q));
  const half = w / 2 + throwOver.side, loose = blanket !== null && foot > 0 && random() < 0.75, skew = loose ? (random() < 0.5 ? -1 : 1) * Math.tan((3 + random() * 6) * Math.PI / 180) : 0, bunched = loose && random() < 0.6 ? 0.024 + random() * 0.014 : 0, slide = Math.abs(skew) * half + (loose ? 0.05 : 0);
  if (loose) { throwOver.to -= Math.min(0.1, slide * 0.6); throwOver.from -= 0.02; }
  const sat: Vec2 | null = !small && open === 0 && random() < 0.4 ? [left * (w / 2 - 0.2), (turned + 0.3 + throwOver.from) / 2] : null;
  const duvet = drape(k, brush, bed, { sat, fold: 0.03, from: turned, to: end, side, foot: over, puff: small ? 0.018 : pattern ? 0.024 : boxes ? 0.032 : 0.044, boxes, thick: small ? 0.016 : 0.03, print: pattern !== null, random, under: [...(small ? [] : [lining]), ...(blanket && slide < 0.12 ? [{ ...throwOver, from: throwOver.from + slide, to: throwOver.to - slide }] : [])] });
  // The top of the duvet folded back on itself, its pale lining up.
  if (!small) drape(k, k.paint({ finish: 'cotton', color: pattern || !pale ? WHITE : blend(cover, WHITE, 0.55) }), bed, { ...lining, on: duvet, puff: 0.024, thick: 0.026, fold: 0.014, random });
  if (blanket) drape(k, k.paint({ finish: random() < 0.5 ? 'knit' : 'wool', color: fleshy(blanket) ? '#e4dccb' : blanket }), bed, { ...throwOver, on: duvet, puff: 0.018, thick: 0.014, fold: 0.022, skew, bunched, random });
  // Each row leans on what is behind it, first the headboard and then the row before.
  let rest = -gap, slope = 0;
  const row = (n: number, pw: number, ph: number, pt: number, lean: number, brushes: readonly Brush[], overlap = 0, cells = k.b.quality < 0.75 ? 8 : 11): void => {
    const a = lean * Math.PI / 180, dz = rest - ph * 0.86 * Math.tan(slope) + pt * 0.46 / Math.cos(a) + ph * 0.86 * Math.sin(a);
    for (let i = 0; i < n; i++) k.at([(i - (n - 1) / 2) * (pw - overlap) + (random() - 0.5) * 0.02, top + 0.002, z + dz + random() * 0.012], () => pillow(k, brushes[i % brushes.length]!, pw, ph, pt, { random, chop: random() < 0.4 ? 0.04 : 0, cells, soft: pw > 0.5 && ph > 0.4 }), { pitch: -lean - random() * 3, turn: (random() - 0.5) * 9, roll: (random() - 0.5) * 6 });
    rest = dz + pt * 0.46 / Math.cos(a); slope = a;
  };
  const deep = k.paint({ finish: 'linen', color: pattern || pale ? palette.fabric2.color ?? palette.accent : cover }), accent = k.paint({ finish: 'velvet', color: blend(palette.accent, pale ? '#efe6d6' : '#2a231e', 0.4) });
  // A child's pillow lies flat.
  if (small) { k.at([0, top + 0.035, z + 0.3], () => pillow(k, white, Math.min(0.42, w * 0.62), 0.27, 0.08, { random, soft: true }), { pitch: -84 }); return; }
  const n = w > 1.25 ? 2 : 1, pw = Math.min(0.74, (w - 0.04) / n);
  if (pillows === 'one') { row(1, pw, 0.44, 0.18, 52, [white]); row(1, 0.38, 0.36, 0.14, 60, [accent]); return; }
  row(n, pw, 0.48, 0.19, 15, [white], 0, 6); row(n, pw - 0.04, 0.45, 0.18, 21, [deep]);
  if (n === 2) { row(random() < 0.5 ? 2 : 1, 0.44, 0.44, 0.16, 27, [accent, white], -0.06, 8); if (random() < 0.5) row(1, 0.56, 0.29, 0.13, 32, [k.paint({ finish: 'knit', color: '#e3dac8' })], 0, 8); } else row(1, 0.42, 0.42, 0.15, 27, [accent]);
}
