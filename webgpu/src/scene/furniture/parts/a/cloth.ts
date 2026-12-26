import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { clamp, ease, inset, oval, ripple, roundRect, spread, type Shop } from './shape';

export interface PleatOptions { x0: number; x1: number; y0: number; y1: number; z: number; folds: number; /** Metres from the middle of a fold to its crest. */ depth: number; random: () => number; /** Held back at this height, toward its outer edge. */ tie?: { y: number; side: -1 | 1 } | null; /** Heading: sewn in pinches, or running in one even wave. */ pinched?: boolean; rows?: number }
/**
 * Cloth hanging in folds. They leave the heading evenly and fall as they like: some wide, some narrow, one or two sinking into their neighbors on the way down, all of it
 * drifting a little to the side, and the hem never quite level.
 */
export function pleats(k: Shop, brush: Brush, { x0, x1, y0, y1, z, folds, depth, random, tie = null, pinched = true, rows = 4 }: PleatOptions): void {
  const w = x1 - x0, h = y1 - y0, wander = ripple(random, w * 0.9), sway = ripple(random, 1.3), fine = k.b.quality >= 0.75, each = k.b.segments(8, 5), gather = (y: number): number => (!tie ? 0 : y > tie.y ? Math.exp(-(Math.pow((y - tie.y) / 0.62, 2))) : 1 - 0.3 * ease(0, tie.y, tie.y - y)), at = tie ? (tie.y - y0) / h : 0, levels = tie ? (fine ? [0, 0.1, at * 0.45, at * 0.66, at * 0.84, at * 0.95, at, at + 0.05, at + 0.12, at + 0.21, at + 0.32, 0.86, 0.94, 1] : [0, 0.12, at * 0.72, at, at + 0.12, 0.72, 0.94, 1]) : fine && rows > 3 ? [0, 0.12, 0.27, 0.43, 0.6, 0.77, 0.92, 1] : [...spread(fine ? 4 : rows, 0, 0.92), 1], outer = tie && tie.side > 0 ? x1 : x0;
  // Every fold from the heading down: how wide it is there, how far it stands out, and at which height it begins to sink away.
  const fall = Array.from({ length: folds }, (_, i) => ({ wide: 0.66 + random() * 0.84, out: 0.74 + random() * 0.4, sinks: i > 0 && i < folds - 1 && random() < 0.24 ? 0.3 + random() * 0.4 : -1 })), total = (v: number): number[] => { const loose = 1 - ease(0.35, 0.98, v), stops = [0]; for (const { wide, sinks } of fall) stops.push(stops[stops.length - 1]! + 1 + (wide * (sinks > v ? 1 - 0.38 * ease(0, 0.35, sinks - v) : 1) - 1) * loose); return stops.map((s) => s / stops[folds]!); }, edges = new Map<number, number[]>(), stops = (v: number): number[] => { const had = edges.get(v); if (had) return had; const made = total(v); edges.set(v, made); return made; };
  const point = (u: number, v: number): Vec3 => {
    const y = y0 + h * v, held = gather(y), head = ease(0.88, 0.99, v), b = stops(v), i = Math.min(folds - 1, Math.floor(u * folds + 1e-6)), f = u * folds - i, { out, sinks } = fall[i]!, stands = (1 + (out - 1) * (1 - head)) * (sinks > v ? 1 - 0.72 * ease(0, 0.35, sinks - v) : 1);
    const t = b[i]! + (b[i + 1]! - b[i]!) * f + wander(u * w, y * 0.4) * 0.03 * (1 - head) * Math.sin(u * Math.PI), q = f * 2 * Math.PI, deep = depth * (pinched ? 1 - 0.42 * head : 1) * (0.82 + 0.18 * sway(u * 5, y * 0.8)) * (1 - 0.35 * held) * (1 + 0.24 * (1 - v));
    // Both edges turn to the wall and no fold laps over, so the sunlit back never shows from the room.
    let x = x0 + w * t + w * (b[i + 1]! - b[i]!) * 0.05 * Math.sin(2 * q) * (1 - 0.6 * head);
    x = outer + (x - outer) * (1 - 0.62 * held) * (tie ? 1 : 1 + 0.02 * (1 - v));
    return [x + 0.014 * sway(y * 0.7, 3) * (1 - head) * (tie ? 0 : 1), y + (v < 1e-6 ? 0.009 * (1 + wander(u * w * 1.7, 5)) * Math.min(1, h / 2) : 0), z + deep * stands * (1 - Math.cos(q)) - Math.min(deep, depth) + held * 0.012];
  };
  k.sheet(brush, folds * each, levels.length - 1, (u, v) => { const n = levels.length - 1, i = Math.min(n - 1, Math.floor(v * n + 1e-6)), a = levels[i]!, b = levels[i + 1]!; return point(u, a + (b - a) * (v * n - i)); }, { exact: true, dim: ([, y, c]) => 0.56 + 0.44 * clamp((c - z) / depth * 0.5 + 0.6) - 0.1 * Math.exp(-(Math.pow((y - y1) / 0.05, 2))) });
  // A sash drawn tight around it, higher at the side where it is held.
  if (tie) k.b.grid(brush, 20, 3, (u, v) => { const a = u * 2 * Math.PI, c = Math.cos(a), full = 0.004 * Math.sin(v * Math.PI); return [outer - tie.side * w * 0.19 + (w * 0.19 + 0.003 + full) * c, tie.y + (v - 0.5) * 0.06 + 0.05 * c * tie.side, z + 0.012 - (depth * 0.65 + 0.005 + full) * Math.sin(a)]; }, { closed: true, shade: (u) => 0.72 - 0.24 * Math.sin(u * 2 * Math.PI) });
}

/** A curtain pole or track along x at height `y`, held off a wall whose face is at `wall`. */
export function pole(k: Shop, p: Piece, w: number, y: number, z: number, wall: number, slim = false): 'track' | 'pole' | 'pipe' {
  const { style } = p.palette, metal = k.paint(p.palette.metal), hw = w / 2;
  if (!slim && (style === 'modern' || style === 'scandi')) { k.brick(k.paint({ finish: 'aluminium', color: style === 'modern' ? '#2a2a2b' : '#ece9e2' }), [-hw, y - 0.004, z - 0.013], [hw, y + 0.016, z + 0.013], { bevel: 0.002 }); for (const x of w > 2.4 ? [-hw + 0.1, 0, hw - 0.1] : [-hw + 0.1, hw - 0.1]) k.brick(metal, [x - 0.012, y + 0.014, wall], [x + 0.012, y + 0.02, z + 0.008], { bevel: 0.001 }); return 'track'; }
  const r = slim ? 0.006 : style === 'industrial' ? 0.0135 : 0.0125, long = hw + (slim ? 0.01 : 0.035), wood = !slim && (style === 'farmhouse' || style === 'cottage' || style === 'tropical'), brush = wood ? k.paint(p.palette.wood) : metal;
  k.rod(brush, [[-long, y, z], [long, y, z]], r, { segments: slim ? 7 : 10 });
  for (const s of [-1, 1]) {
    if (slim) k.at([s * long, y, z], () => k.turned(brush, [0, 0, 0], [[r, -0.002], [0.01, 0.002], [0.01, 0.01], [0.004, 0.014]], { segments: 8 }), { roll: -s * 90 });
    else k.at([s * long, y, z], () => k.turned(brush, [0, 0, 0], style === 'industrial' ? [[r, -0.012], [0.019, -0.01], [0.019, 0.012], [0.015, 0.016]] : style === 'mediterranean' || style === 'cottage' ? [[r, -0.002], [0.018, 0], [0.018, 0.006], [0.01, 0.012], [0.022, 0.028], [0.024, 0.04], [0.016, 0.056], [0.005, 0.062]] : [[r, -0.002], [0.02, 0], [0.021, 0.012], [0.016, 0.018]], { segments: 12 }), { roll: -s * 90 });
  }
  for (const x of w > 2.6 ? [-hw + 0.05, 0, hw - 0.05] : [-hw + 0.05, hw - 0.05]) {
    k.at([x, y - (slim ? 0 : 0.012), wall], () => k.turned(metal, [0, 0, 0], [[slim ? 0.012 : 0.024, 0], [slim ? 0.012 : 0.024, 0.004], [slim ? 0.009 : 0.018, 0.007]], { segments: 10 }), { pitch: 90 });
    k.rod(metal, [[x, y - (slim ? 0 : 0.012), wall + 0.004], [x, y - (slim ? 0 : 0.012), z]], slim ? 0.004 : 0.0065, { segments: 6, ends: null });
    if (!slim) k.rod(metal, Array.from({ length: 6 }, (_, i): Vec3 => { const a = -Math.PI + i / 5 * Math.PI; return [x, y + 0.002 + (r + 0.004) * Math.sin(a), z + (r + 0.004) * Math.cos(a)]; }), 0.0045, { segments: 5 });
  }
  return style === 'industrial' && !slim ? 'pipe' : 'pole';
}
/** Rings around a pole, one over each fold. */
export function rings(k: Shop, brush: Brush, xs: readonly number[], y: number, z: number, r: number): void {
  for (const x of xs) k.rod(brush, Array.from({ length: 8 }, (_, i): Vec3 => { const a = i / 8 * 2 * Math.PI; return [x + 0.002 * Math.sin(a), y - r * 0.32 + r * Math.sin(a), z + r * Math.cos(a)]; }), r > 0.015 ? 0.0028 : 0.0018, { segments: 5, closed: true });
}

/** How high what lies under a rug is at a point of its own. */
export type Under = (x: number, z: number) => number;
export const under = ({ item }: Piece): Under | null => (typeof item.over === 'function' ? item.over as Under : null);
/** Metres between the points of a rug that follows what is under it. */
const FINE = 0.08;
/** The top of a rug: a flat field, or rings from its outline to its middle that follow what is under it. */
function field(k: Shop, brush: Brush, outline: readonly Vec2[], t: number, uv: (x: number, z: number) => Vec2, over: Under | null): void {
  const n = outline.length, rings = over ? k.b.segments(Math.max(2, Math.round(Math.max(...outline.map(([x, z]) => Math.hypot(x, z))) * 0.75 / FINE)), 2) : 1, at: Vec3[] = [[0, t + (over?.(0, 0) ?? 0), 0]], faces: number[] = [];
  for (let j = 1; j <= rings; j++) outline.forEach(([x0, z0], i) => {
    const x = x0 * j / rings, z = z0 * j / rings, a = 1 + (j - 1) * n + i, b = 1 + (j - 1) * n + (i + 1) % n;
    at.push([x, t + (over?.(x, z) ?? 0), z]);
    if (j === 1) faces.push(0, a, b); else faces.push(a - n, a, b, a - n, b, b - n);
  });
  k.laid(brush, at, at.map(([x, , z]) => uv(x, z)), faces);
}
/** An outline at a height above whatever is under it. */
const above = (outline: readonly Vec2[], y: number, over: Under | null): Vec3[] => outline.map(([x, z]) => [x, y + (over?.(x, z) ?? 0), z]);

export interface RugOptions { w: number; d: number; t: number; round?: boolean; /** Bound with tape along the edge, or left with a fringe on its short ends. */ edge: { bind: Brush; width?: number } | { fringe: Brush; side: Brush }; print?: boolean; /** Stripes woven in along the edge, from the outside in, with their widths. */ bands?: readonly (readonly [Brush, number])[]; random: () => number; over?: Under | null }
/** A rug lying on the floor or on another: a thin slab with rounded sides, bound or fringed. */
export function rug(k: Shop, top: Brush, { w, d, t, round = false, edge, print = false, bands = [], random, over = null }: RugOptions): void {
  const bound = 'bind' in edge, band = bound ? edge.width ?? 0.016 : 0, n = k.b.segments(over ? 88 : 56, 28), side = bound ? edge.bind : edge.side, r = Math.min(t, 0.014), outline = round ? oval(w / 2, d / 2, n) : roundRect(w, d, 0.012, 1, over ? [k.b.segments(Math.round(w / FINE), 4), k.b.segments(Math.round(d / FINE), 4)] : 1), ring = (by: number, y: number): Vec3[] => above(inset(outline, by), y, over), in0 = Math.max(r, band);
  k.loft(side, [ring(0.001, 0), ring(0, t * 0.45), ring(r * 0.35, t * 0.86), ring(r, t + (bound ? 0.0012 : 0)), ...(bound ? [ring(in0, t + 0.0014), ring(in0 + 0.002, t - 0.001)] : [])], { along: true, tone: [0.55, 0.85, 1] });
  const W = w - 2 * in0, D = d - 2 * in0, uv = (x: number, z: number): Vec2 => (print ? [x / W + 0.5, 0.5 - z / D] : [x, -z]);
  if (round || over) field(k, top, inset(outline, in0), t, uv, over);
  else {
    const flat = (by: number): Vec3[] => ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([x, z]): Vec3 => [x * (W / 2 - by), t, z * (D / 2 - by)]); let by = 0;
    for (const [brush, wide] of bands) { const at = [...flat(by), ...flat(by += wide)]; k.laid(brush, at, at.map(([x, , z]) => uv(x, z)), [0, 1, 2, 3].flatMap((i) => { const j = (i + 1) % 4; return [i, j, j + 4, i, j + 4, i + 4]; })); }
    const middle = flat(by); k.laid(top, middle, middle.map(([x, , z]) => uv(x, z)), [0, 1, 2, 0, 2, 3]);
  }
  if (!bound) fringe(k, edge.fringe, w, d, t, random, over);
}
/** Knotted warp ends lying on the floor beyond the two short sides. */
function fringe(k: Shop, brush: Brush, w: number, d: number, t: number, random: () => number, over: Under | null): void {
  const wide = d > w, across = wide ? w : d, half = (wide ? d : w) / 2, n = Math.round(across / (k.b.quality < 0.75 ? 0.04 : 0.019)), at: Vec3[] = [], uv: Vec2[] = [], faces: number[] = [], shade: number[] = [];
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const c = (i + 0.5) / n * across - across / 2, long = 0.05 + random() * 0.018, lean = (random() - 0.5) * 0.018, tone = 0.8 + random() * 0.2, base = at.length;
    for (const [o, half0, y] of [[-0.004, 0.0035, t * 0.7], [0.012, 0.0052, 0.0055], [long, 0.0032 + random() * 0.0016, 0.003]] as const) for (const e of [-1, 1]) { const a = c + e * half0 + lean * (o / long), b = s * (half + o), [x, z] = wide ? [a, b] : [b, -a]; at.push([x, y + (over?.(x, z) ?? 0), z]); uv.push([e * half0 + i * 0.01, o]); shade.push(tone * (o < 0.02 ? 0.8 : 1)); }
    for (const q of [0, 2]) { const [a, b, e, f] = [base + q, base + q + 1, base + q + 3, base + q + 2]; if (s > 0) faces.push(b, a, f, b, f, e); else faces.push(a, b, e, a, e, f); }
  }
  k.mesh(brush, at, uv, at.map((_, i) => i), faces, shade);
}
/** A round rug sewn from one long braid, wound from the middle outward, in bands of color. */
export function braided(k: Shop, r: number, t: number, colors: readonly string[], over: Under | null = null): void {
  const n = k.b.segments(48, 24), step = r / colors.length, circle = (a: number, y: number): Vec3[] => above(oval(a, a, n), y, over);
  k.loft(k.paint({ finish: 'knit', color: colors[colors.length - 1]! }), [circle(r - 0.002, 0), circle(r, t * 0.5), circle(r - t * 0.4, t)], { along: true, tone: [0.55, 0.9, 1] });
  colors.forEach((color, i) => {
    const parts = Math.max(1, Math.round(step / (over ? FINE : 0.24))), outer = i === colors.length - 1 ? r - t * 0.4 : step * (i + 1);
    for (let j = 0; j < parts; j++) {
      const a = step * i + (outer - step * i) * j / parts, b = step * i + (outer - step * i) * (j + 1) / parts, mid = (a + b) / 2, points: Vec3[] = [], uv: Vec2[] = [], faces: number[] = [];
      for (let m = 0; m <= n; m++) { const q = m / n * 2 * Math.PI; for (const c of [Math.max(a, 0.004), b]) { const x = c * Math.cos(q), z = -c * Math.sin(q); points.push([x, t + (over?.(x, z) ?? 0), z]); uv.push([c, q * mid]); } if (m > 0) { const e = m * 2; faces.push(e - 2, e - 1, e + 1, e - 2, e + 1, e); } }
      k.laid(k.paint({ finish: 'knit', color }), points, uv, faces);
    }
  });
}
/** Long pile that leans out over a soft edge. */
export function shaggy(k: Shop, brush: Brush, outline: readonly Vec2[], t: number, random: () => number, over: Under | null = null): void {
  const off = outline.map(() => (random() - 0.5) * Math.min(0.004, t * 0.12)), drawn = (by: number): Vec2[] => inset(outline, 0.012 + by).map(([x, z], i): Vec2 => { const l = Math.hypot(x, z) || 1; return [x + x / l * off[i]!, z + z / l * off[i]!]; }), ragged = drawn(0), top = drawn(t * 0.75);
  k.loft(brush, [above(drawn(0.001), 0, over), above(ragged, t * 0.22, over), above(drawn(t * 0.2), t * 0.72, over), above(top, t, over)], { along: true, tone: [0.36, 0.62, 0.9, 1] });
  field(k, brush, top, t, (x, z) => [x, -z], over);
}
/** A cowhide, `long` from neck to tail along Z: its legs, neck and tail pull the outline out of an oval. */
export function cowhide(k: Shop, print: Brush, wide: number, long: number, random: () => number, over: Under | null = null): void {
  const n = k.b.segments(96, 48), wave = ripple(random, 0.5), t = 0.007, legs: readonly (readonly [number, number, number])[] = [[0.72, 0.2, 0.17], [Math.PI - 0.72, 0.2, 0.17], [-0.78, 0.2, 0.19], [Math.PI + 0.78, 0.2, 0.19], [Math.PI / 2, 0.1, 0.2], [-Math.PI / 2, 0.08, 0.1]];
  const raw = Array.from({ length: n }, (_, i): Vec2 => {
    const a = i / n * 2 * Math.PI, r = legs.reduce((s, [at, out, w]) => { const o = Math.atan2(Math.sin(a - at), Math.cos(a - at)); return s + out * Math.exp(-(Math.pow(o / w, 2))); }, 0.76) + 0.028 * wave(Math.cos(a), Math.sin(a));
    return [r * Math.cos(a), -r * Math.sin(a)];
  }), rx = Math.max(...raw.map((q) => Math.abs(q[0]))), rz = Math.max(...raw.map((q) => Math.abs(q[1]))), outline = raw.map(([x, z]): Vec2 => [x / rx * wide / 2, z / rz * long / 2]);
  k.loft(k.paint({ finish: 'leather', color: '#cdb89a' }), [above(inset(outline, 0.004), 0, over), above(outline, t * 0.6, over), above(inset(outline, 0.003), t, over)], { along: true });
  field(k, print, inset(outline, 0.003), t, (x, z) => [x / wide + 0.5, 0.5 - z / long], over);
}

/** The darkest that wool can be dyed: a rug darker than this would show no weave. */
const DARKEST = 0.19;
/** The color of a rug; without one of its own a pale wool that suits the room's main cloth. */
export const wool = ({ item, palette }: Piece): string => { const own = item.color ?? blend(palette.fabric.color ?? '#b9ae9c', '#e8dfcc', 0.66), light = lightnessOf(own); return light < DARKEST ? blend(own, '#8d857b', (DARKEST - light) / (0.525 - light)) : own; };
/** Colors for a woven picture: the ground, a yarn that stands out from it, the room's accent, and a softer one. */
export const yarns = (p: Piece): string[] => { const ground = wool(p), { accent, fabric } = p.palette, pale = lightnessOf(ground) > 0.5; return [ground, pale ? blend(fabric.color ?? accent, '#3b3029', 0.5) : blend(ground, '#f0e6d2', 0.72), Math.abs(lightnessOf(accent) - lightnessOf(ground)) < 0.12 ? blend(accent, pale ? '#33291f' : '#f3ead8', 0.4) : accent, blend(accent, pale ? '#efe5d2' : '#201a16', 0.5)]; };
