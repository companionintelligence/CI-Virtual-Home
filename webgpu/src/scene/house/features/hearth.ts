import type { Brush, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../../furniture/kit';
import { television } from '../../furniture/parts/c/television';
import type { FireplaceFeature } from '../types';
import { blend, fired, lightnessOf, woodFinish } from '../surfaces';
import { panelled } from './bench';

export type HearthStyle = NonNullable<FireplaceFeature['style']>;
/** How far a chimney breast stands out, and how high the ceiling is over a point of it. */
export interface Breast { d: number; top(x: number, z: number): number }
/** A hearth against a wall at z = 0, looking along +Z, centered on x = 0. */
export interface Hearth {
  style: HearthStyle; /** Width of the chimney breast, or of the mantelpiece where there is none. */ w: number;
  /** Without a breast, a mantelpiece or a hanging firebox stands on the bare wall. */ breast: Breast | null;
  /** Finish of a plastered breast. */ plaster: Surface; color?: string | undefined; /** No fire in an open hearth: a stove stands before it. */ cold?: boolean;
}
/** What was built: where it burns, how far its face stands out, and the top of its shelf. */
export interface Built { fire: Vec3; lumens: number; face: number; shelf: number }

const IRON: Surface = { finish: 'blackMetal', color: '#26272a' }, SOOT: Surface = { finish: 'paint', color: '#0d0c0b' }, LOOSE = { bake: false, occlude: false } as const;
const flat = (points: readonly Vec2[], z: number): Vec3[] => points.map(([x, y]) => [x, y, z]);
const rect = (x0: number, y0: number, x1: number, y1: number): Vec2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const between = (p: Piece, a: number, c: number): number => a + (c - a) * p.random();
const TRADITIONAL = new Set<Piece['palette']['style']>(['farmhouse', 'cottage', 'craftsman', 'mediterranean', 'tropical']);
/** Brickwork's color without its mortar: deeper and stronger. */
function brickOf(color: string): string { const rgb = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16)), mean = (rgb[0]! + rgb[1]! + rgb[2]!) / 3; return `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, mean + (v - mean) * 1.22)) * 0.9).toString(16).padStart(2, '0')).join('')}`; }
/** Timber in dark browns, painted joinery in any other color. */
const joinery = (color: string): Surface => { const [r, , b] = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16)); return r! - b! > 18 && lightnessOf(color) < 0.55 ? { finish: woodFinish(color), color } : { finish: 'paintedWood', color }; };

export function buildHearth(p: Piece, look: Hearth): Built {
  switch (look.style) {
    case 'modern': return look.breast ? linear(p, look, look.breast, false) : hanging(p, look);
    case 'tv-breast': return linear(p, look, look.breast ?? { d: 0.42, top: () => p.ceiling }, true);
    case 'mantel': return mantel(p, look);
    default: return masonry(p, look, look.breast ?? { d: 0.45, top: () => p.ceiling });
  }
}

/** The chimney breast, with an opening in its face. */
function chimneyBreast(p: Piece, skin: Surface, w: number, { d, top }: Breast, hole: readonly Vec2[], ease: number): void {
  const { b } = p, brush = p.paint(skin), x = w / 2, xs = hole.map((q) => q[0]), ys = hole.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), at = (u: number, v: number): number => top(Math.min(x - 0.01, Math.max(0.01 - x, u)), Math.min(d, Math.max(0.01, v)));
  // Its upper edge follows a sloping ceiling.
  const n = 12, line = Array.from({ length: n + 1 }, (_, i): Vec2 => { const u = x - ease - (w - 2 * ease) * i / n; return [u, at(u, d)]; }), edge = line.filter(([u, y], i) => { const a = line[i - 1], c = line[i + 1]; return !a || !c || Math.abs(a[1] + (c[1] - a[1]) * (u - a[0]) / (c[0] - a[0]) - y) > 1e-3; });
  b.polygon(brush, flat([[-x + ease, 0], [x - ease, 0], ...edge], d), { holes: [flat(hole, d)] });
  b.polygon(brush, [[x, 0, d - ease], [x, 0, 0], [x, at(x, 0), 0], [x, at(x, d), d - ease]]); b.polygon(brush, [[-x, 0, 0], [-x, 0, d - ease], [-x, at(-x, d), d - ease], [-x, at(-x, 0), 0]]);
  if (ease > 0) { b.quad(brush, [x - ease, 0, d], [ease, 0, -ease], [0, at(x, d), 0], { bake: false }); b.quad(brush, [-x, 0, d - ease], [ease, 0, ease], [0, at(-x, d), 0], { bake: false }); }
  const h = Math.min(at(x, 0), at(-x, 0), at(x, d), at(-x, d));
  b.occluder([-x, 0, 0], [x0, h, d]); b.occluder([x1, 0, 0], [x, h, d]); b.occluder([x0, y1, 0], [x1, h, d]); b.occluder([x0, 0, 0], [x1, y0, d]); b.occluder([x0, y0, 0], [x1, y1, 0.02]);
  b.collider([-x, 0, 0], [x, h, d]);
}

interface Chamber { w: number; y0: number; y1: number; front: number; deep: number; /** How much narrower each side gets toward the back. */ splay: number; lining: Surface; floor: Surface }
/** The fire's chamber: splayed cheeks, and a back that leans toward the flue. */
function chamber(p: Piece, { w, y0, y1, front, deep, splay, lining, floor }: Chamber): void {
  const { b } = p, brush = p.paint(lining), back = front - deep, throat = front - Math.min(0.17, deep * 0.55), top = y1 + 0.08, knee = y0 + (y1 - y0) * 0.45, at = (z: number): number => w / 2 - splay * (front - z) / deep, o = { bake: true };
  b.polygon(brush, [[at(back), y0, back], [at(front), y0, front], [at(front), top, front], [at(throat), top, throat], [at(back), knee, back]], o);
  b.polygon(brush, [[-at(front), y0, front], [-at(back), y0, back], [-at(back), knee, back], [-at(throat), top, throat], [-at(front), top, front]], o);
  b.polygon(brush, [[-at(back), y0, back], [at(back), y0, back], [at(back), knee, back], [-at(back), knee, back]], o);
  b.polygon(brush, [[-at(back), knee, back], [at(back), knee, back], [at(throat), top, throat], [-at(throat), top, throat]], o);
  b.quad(p.paint(SOOT), [-at(front), top, throat], [2 * at(front), 0, 0], [0, 0, front - throat], { bake: false });
  // The bricks of its floor lie on the slab that goes on in front of it.
  const bed = y0 + 0.002;
  b.polygon(p.paint(floor), [[-at(front), bed, front], [at(front), bed, front], [at(back), bed, back], [-at(back), bed, back]], o);
}
/** The underside of a lintel or arch: a strip `t` deep behind the edge that runs through `points`, listed right to left. */
function soffit(p: Piece, brush: Brush, points: readonly Vec2[], front: number, t: number): void {
  for (let i = 0; i + 1 < points.length; i++) { const [ax, ay] = points[i]!, [cx, cy] = points[i + 1]!; p.b.polygon(brush, [[ax, ay, front - t], [ax, ay, front], [cx, cy, front], [cx, cy, front - t]], { bake: false }); }
}

/** A round log with cut ends; `charred` ones are black in the middle and glow. */
function log(p: Piece, from: Vec3, to: Vec3, r: number, charred = false): void {
  const { b } = p, bark = p.paint({ finish: 'bark', color: '#5d4a3b' }), wood = p.paint({ finish: 'pine', color: '#b98f5d' }), n = b.segments(9, 6), k = between(p, 0.86, 0.98);
  b.along(from, to, (L) => {
    if (charred) { const a = L * 0.2, c = L * 0.82; b.lathe(bark, [0, 0, 0], [[r, 0], [r * 1.02, a]], n, 80); b.lathe(p.paint({ finish: 'bark', color: '#211c19' }), [0, 0, 0], [[r * 1.02, a], [r * 0.93, L * 0.5], [r * k, c]], n, 80); b.lathe(bark, [0, 0, 0], [[r * k, c], [r * k, L]], n, 80); }
    else b.lathe(bark, [0, 0, 0], [[r, 0], [r * 1.03, L * 0.45], [r * k, L]], n, 80);
    b.lathe(wood, [0, 0, 0], [[0, 0], [r, 0]], n); b.lathe(wood, [0, 0, 0], [[r * k, L], [0, L]], n);
  });
}
export const flame = (p: Piece, at: Vec3, w: number, h: number, turn: number): void => p.b.place(at, turn, () => p.b.quad(p.paint({ finish: 'steel' }, 'flame'), [-w / 2, 0, 0], [w, 0, 0], [0, h, 0], { unitUv: true, bake: false }));
/** Glowing coals strewn over an oval. */
function embers(p: Piece, [x, y, z]: Vec3, rx: number, rz: number, count: number): void {
  const { b } = p, hot = p.paint({ finish: 'rock', color: '#ff4d14' }, 'led'), dull = p.paint({ finish: 'rock', color: '#8a1d08' }, 'led'), coal = p.paint({ finish: 'rock', color: '#1d1917' });
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + between(p, 0, 0.5), k = Math.sqrt((i + 0.5) / count), s = between(p, 0.009, 0.019);
    b.place([x + Math.cos(a) * rx * k, y + 0.01 * (1 - k), z + Math.sin(a) * rz * k], i * 47, () => b.box(i % 3 === 0 ? hot : i % 3 === 1 ? dull : coal, [-s, -s * 0.5, -s * 0.8], [s, s * 0.8, s * 0.8], { ...LOOSE, skip: ['B'] }), { pitch: between(p, -25, 25), roll: between(p, -25, 25) });
  }
}
/** Logs burning on an iron grate. */
export function logFire(p: Piece, y: number, z: number, wide: number): void {
  const { b } = p, iron = p.paint(IRON), w = Math.min(0.62, wide * 0.68), d = 0.2, up = 0.085, n = Math.max(4, Math.round(w / 0.1));
  for (let i = 0; i <= n; i++) { const x = -w / 2 + w * i / n; b.tube(iron, [[x, y + up, z - d / 2], [x, y + up - 0.006, z + d * 0.32], [x, y + up + 0.05, z + d / 2]], 0.0065, { segments: 5, smooth: 1 }); }
  for (const k of [-0.32, 0.26]) b.box(iron, [-w / 2 - 0.02, y + up - 0.022, z + d * k - 0.007], [w / 2 + 0.02, y + up - 0.008, z + d * k + 0.007], LOOSE);
  for (const s of [-1, 1]) for (const k of [-0.32, 0.26]) b.box(iron, [s * w * 0.4 - 0.008, y, z + d * k - 0.008], [s * w * 0.4 + 0.008, y + up - 0.02, z + d * k + 0.008], { ...LOOSE, skip: ['B', 'T'] });
  b.ellipsoid(p.paint({ finish: 'gravel', color: '#5b544d' }), [0, y - 0.004, z], [w * 0.62, 0.034, d * 0.72], { segments: 14, from: 0.5 });
  embers(p, [0, y + 0.03, z], w * 0.42, d * 0.42, 15); embers(p, [0, y + up + 0.012, z - 0.01], w * 0.4, d * 0.26, 10);
  const top = y + up, L = w * 1.02, log2 = (dy: number, dz: number, turn: number, size: number, r: number): void => { const a = turn * Math.PI / 180, c = L * size / 2, x = between(p, -0.02, 0.02); log(p, [x - Math.cos(a) * c, top + dy + r, z + dz - Math.sin(a) * c], [x + Math.cos(a) * c, top + dy + r * 1.05, z + dz + Math.sin(a) * c], r, true); };
  log2(0, 0.045, between(p, -4, 4), 1, 0.046); log2(0, -0.058, between(p, -5, 5), 0.94, 0.05); log2(0.082, 0, between(p, 10, 20), 0.84, 0.041); log2(0.13, -0.03, between(p, -24, -12), 0.6, 0.032);
  const h = 0.5; flame(p, [0, top + 0.01, z + 0.02], w * 0.92, h, 0); flame(p, [0, top + 0.03, z - 0.05], w, h * 0.92, 0); flame(p, [w * 0.08, top + 0.02, z], w * 0.7, h * 0.86, 38); flame(p, [-w * 0.08, top + 0.02, z], w * 0.7, h * 0.8, -38);
}

/** A long gas fire: a steel box behind glass, with flames along a bed of pebbles. */
function longFire(p: Piece, w: number, y0: number, y1: number, front: number, deep: number): void {
  const { b } = p, steel = p.paint({ finish: 'blackMetal', color: '#1b1c1e' }), frame = p.paint(IRON), back = front - deep, x = w / 2, h = y1 - y0, floor = y0 + 0.05, z = front - deep * 0.52;
  b.quad(steel, [-x, y0, back], [w, 0, 0], [0, h, 0]); b.quad(steel, [-x, y0, front], [0, 0, -deep], [0, h, 0]); b.quad(steel, [x, y0, back], [0, 0, deep], [0, h, 0]);
  b.quad(steel, [-x, y1, back], [w, 0, 0], [0, 0, deep]); b.quad(steel, [-x, floor, front - 0.02], [w, 0, 0], [0, 0, -deep + 0.02]); b.quad(steel, [-x, y0, front - 0.02], [w, 0, 0], [0, floor - y0, 0], { bake: false });
  // A frame of steel angle, standing a little proud.
  for (const s of [-1, 1]) b.box(frame, [Math.min(s * (x - 0.004), s * (x + 0.026)), y0 - 0.026, front - 0.02], [Math.max(s * (x - 0.004), s * (x + 0.026)), y1 + 0.026, front + 0.009], { ...LOOSE, bevel: 0.002, upright: true, skip: ['N'] });
  for (const [a, c] of [[y0 - 0.026, y0 + 0.004], [y1 - 0.004, y1 + 0.026]] as const) b.box(frame, [-x + 0.004, a, front - 0.02], [x - 0.004, c, front + 0.009], { ...LOOSE, bevel: 0.002, skip: ['N', 'E', 'W'] });
  b.quad(p.paint({ finish: 'gloss', color: '#131b18' }, 'glass'), [-x, y0, front - 0.012], [w, 0, 0], [0, h, 0], { bake: false });
  // The burner's slot glows under the stones.
  b.quad(p.paint({ finish: 'rock', color: '#ff6a24' }, 'led'), [-x + 0.08, floor + 0.004, z + 0.016], [w - 0.16, 0, 0], [0, 0, -0.032], { bake: false });
  const stones = [p.paint({ finish: 'rock', color: '#a7a29a' }), p.paint({ finish: 'rock', color: '#6d6963' })], n = Math.round(w / 0.052);
  for (let i = 0; i < n * 2; i++) {
    const row = i % 2 === 0 ? 1 : -1, r = between(p, 0.017, 0.03);
    b.place([-x + 0.05 + (w - 0.1) * ((i >> 1) + 0.5 + row * 0.2) / n, floor + r * 0.45, z + row * between(p, 0.03, deep * 0.3)], i * 73, () => b.ellipsoid(stones[i % 5 === 0 ? 1 : 0]!, [0, 0, 0], [r * 1.25, r * 0.72, r], { segments: 6 }));
  }
  const count = Math.max(2, Math.round(w / 0.34)), each = (w - 0.12) / count, tall = Math.min(0.32, h - 0.09);
  for (let i = 0; i < count; i++) { const at = -x + 0.06 + each * (i + 0.5); flame(p, [at, floor + 0.012, z + 0.012], each * 1.5, tall * between(p, 0.84, 1), between(p, -6, 6)); flame(p, [at + each * 0.3, floor + 0.012, z - 0.014], each * 1.3, tall * between(p, 0.66, 0.86), between(p, -8, 8)); }
}

/** A low glazed fire in a plain breast, over a ledge, and a screen above it in a media room. */
function linear(p: Piece, { w, plaster, color }: Hearth, size: Breast, media: boolean): Built {
  const { b } = p, { d } = size, ow = Math.min(w - 0.3, 1.25), y0 = 0.46, y1 = y0 + (media ? 0.34 : 0.4), skin: Surface = color ? { finish: 'plaster', color } : plaster;
  chimneyBreast(p, skin, w, size, rect(-ow / 2, y0, ow / 2, y1), 0.005);
  longFire(p, ow, y0, y1, d, d - 0.05);
  // A slab let into the breast, just clear of the floor.
  const stone = p.paint(TRADITIONAL.has(p.palette.style) ? { finish: 'honedStone', color: '#8d867b' } : { finish: 'slate', color: '#4b4d50' }), out = d + 0.3;
  b.box(stone, [-w / 2 - 0.04, 0.24, 0], [w / 2 + 0.04, 0.3, out], { bevel: 0.004, skip: ['N'] });
  b.box(p.paint({ finish: 'paint', color: '#23221f' }), [-w / 2 + 0.05, 0, d], [w / 2 - 0.05, 0.24, d + 0.12], { skip: ['N', 'B', 'T'], occlude: false });
  b.collider([-w / 2 - 0.04, 0, d], [w / 2 + 0.04, 0.3, out]);
  if (media) { const tw = Math.min(1.34, w - 0.14), th = tw * 0.5625; b.place([0, 1.18, d + 0.025], 0, () => television({ ...p, w: tw, h: th, d: 0.05, item: { type: 'wall-tv' } })); }
  return { fire: [0, y0 + 0.16, d + 0.06], lumens: 620, face: d, shelf: 0 };
}

/** A long firebox hung on the wall, clear of the floor. */
function hanging(p: Piece, { w, color }: Hearth): Built {
  const { b } = p, d = 0.34, y0 = 0.225, y1 = 0.88, x = w / 2, e = 0.006, shell = p.paint(color && lightnessOf(color) > 0.35 ? { finish: 'plaster', color } : { finish: 'paint', color: color ?? '#26282b' }), ow = w - 0.24, a = y0 + 0.13, c = y1 - 0.13;
  b.polygon(shell, flat(rect(-x + e, y0 + e, x - e, y1 - e), d), { holes: [flat(rect(-ow / 2, a, ow / 2, c), d)] });
  // The body behind that face, with rounded arrises.
  const ring = (z: number, by: number): Vec3[] => flat(rect(-x + by, y0 + by, x - by, y1 - by), z), rings = [ring(0, 0), ring(d - e, 0), ring(d, e)];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.polygon(shell, [rings[r]![i]!, rings[r]![j]!, rings[r + 1]![j]!, rings[r + 1]![i]!], { bake: r === 0 }); }
  b.occluder([-x, y0, 0], [x, a, d]); b.occluder([-x, c, 0], [x, y1, d]); b.occluder([-x, a, 0], [-ow / 2, c, d]); b.occluder([ow / 2, a, 0], [x, c, d]); b.collider([-x, 0, 0], [x, y1, d]);
  longFire(p, ow, a, c, d, d - 0.05);
  return { fire: [0, a + 0.16, d + 0.06], lumens: 560, face: d, shelf: y1 };
}

/** A round hearth in the open under a hood that hangs from the ceiling. */
export function drumHearth(p: Piece, hood: { r: number; y0: number; y1: number }, color: string): Built {
  const { b } = p, { r } = hood, skin = p.paint({ finish: 'plaster', color }), n = b.segments(40, 22), rim = 0.32, iron = p.paint(IRON), lip = r - 0.05;
  b.lathe(skin, [0, 0, 0], [[r * 0.9, 0], [r * 0.9, 0.05], [r + 0.03, 0.055], [r + 0.036, 0.064], [r + 0.036, rim - 0.012], [r + 0.028, rim], [lip, rim]], n);
  b.lathe(iron, [0, 0, 0], [[lip, rim], [lip - 0.006, rim + 0.004], [lip - 0.012, rim], [lip - 0.05, rim - 0.1], [0, rim - 0.11]], n);
  b.lathe(skin, [0, 0, 0], [[r - 0.03, hood.y0], [r - 0.006, hood.y0], [r, hood.y0 + 0.006], [r, hood.y1]], n);
  // Dark inside the hood.
  b.lathe(p.paint(SOOT), [0, 0, 0], [[0, hood.y0 + 0.3], [r - 0.05, hood.y0 + 0.24], [r - 0.03, hood.y0]], n);
  b.occluder([-r * 0.8, 0, -r * 0.8], [r * 0.8, rim - 0.05, r * 0.8]); b.occluder([-r * 0.8, hood.y0, -r * 0.8], [r * 0.8, hood.y1, r * 0.8]); b.collider([-r, 0, -r], [r, 1.9, r]);
  b.place([0, rim - 0.1, 0], 0, () => logFire(p, 0, 0, Math.min(0.72, r * 1.5)));
  return { fire: [0, rim + 0.22, r * 0.4], lumens: 760, face: r, shelf: 0 };
}

/** A slab in front of the fire, and the floor it burns on. */
function hearthSlab(p: Piece, stone: Surface, w: number, h: number, out: number): void { p.b.box(p.paint(stone), [-w / 2, 0, 0], [w / 2, h, out], { bevel: Math.min(0.006, h / 4), skip: ['N', 'B'] }); }

function mantel(p: Piece, { w, breast: size, plaster, color }: Hearth): Built {
  const { b, palette: { style } } = p, old = TRADITIONAL.has(style), paint = joinery(color ?? (style === 'mid-century' ? '#7a4f33' : '#f1ede4')), stone: Surface = style === 'mediterranean' ? { finish: 'travertine' } : lightnessOf(paint.color!) < 0.45 ? { finish: 'marble', color: '#d9d4c9' } : old ? { finish: 'slate', color: '#4a4c4e' } : { finish: 'marble', color: '#e6e2da' };
  const outer = size ? w - 0.14 : w, front = size?.d ?? 0.2, slip = 0.1, ow = Math.min(1, Math.max(0.56, outer - 0.5)), y0 = 0.035, y1 = y0 + 0.7, shelf = size ? 1.26 : 1.21, wide = size ? w + 0.02 : w + 0.24;
  if (size) chimneyBreast(p, plaster, w, size, rect(-ow / 2, y0, ow / 2, y1), plaster.finish === 'brick' || plaster.finish === 'paintedBrick' ? 0 : 0.005); else b.collider([-w / 2, 0, 0], [w / 2, shelf, front]);
  chamber(p, { w: ow, y0, y1, front, deep: front - 0.02, splay: size ? 0.13 : 0.06, lining: { finish: 'brick', color: '#4b3c33' }, floor: { finish: 'brickPaver', color: '#4c4039' } });
  hearthSlab(p, stone, wide - 0.02, y0, front + 0.4);
  b.place([0, 0, front], 0, () => {
    // Slips of stone around the opening, and an iron bar over it.
    const slate = p.paint(stone), t = 0.018, x = ow / 2;
    for (const s of [-1, 1]) b.box(slate, [Math.min(s * x, s * (x + slip)), y0, size ? 0 : -front], [Math.max(s * x, s * (x + slip)), y1, t], { ...LOOSE, bevel: 0.002, upright: true, skip: ['N', 'B', 'T'] });
    b.box(slate, [-x - slip, y1, size ? 0 : -front], [x + slip, y1 + slip, t], { ...LOOSE, bevel: 0.002, skip: ['N', 'T'] });
    b.box(p.paint(IRON), [-x, y1 - 0.02, t - 0.03], [x, y1 + 0.002, t + 0.004], { ...LOOSE, bevel: 0.002, skip: ['T', 'E', 'W'] });
    mantelpiece(p, p.paint(paint), { half: outer / 2, x: x + slip - 0.014, head: y1 + slip - 0.014, shelf, wide, back: size ? 0 : -front, old });
  });
  logFire(p, y0, front - (size ? 0.2 : 0.12), size ? ow : ow * 0.86);
  return { fire: [0, y0 + 0.3, front + 0.05], lumens: 820, face: front, shelf };
}
/** Pilasters, a frieze and a molded shelf on a face at z = 0, around an opening `x` wide to each side and `head` high. */
function mantelpiece(p: Piece, brush: Brush, { half, x, head, shelf, wide, back, old }: { half: number; x: number; head: number; shelf: number; wide: number; back: number; old: boolean }): void {
  const { b } = p, t = old ? 0.062 : 0.05, leg = half - x, plinth = old ? 0.15 : 0.1, thick = old ? 0.034 : 0.05, crown = old ? 0.085 : 0.02, under = shelf - thick, frieze = under - crown, mid = (x + half) / 2;
  for (const s of [-1, 1]) {
    b.place([s * mid, 0, 0], 0, () => {
      const r = leg / 2;
      b.box(brush, [-r - 0.008, 0, back], [r + 0.008, plinth, t + 0.014], { ...LOOSE, bevel: 0.004, skip: ['N', 'B'] });
      b.quad(brush, [r, plinth, t], [0, 0, back - t], [0, frieze - plinth, 0], { upright: true }); b.quad(brush, [-r, plinth, back], [0, 0, t - back], [0, frieze - plinth, 0], { upright: true });
      b.place([0, 0, t], 0, () => {
        if (old && leg > 0.1) panelled(b, brush, -r, r, plinth, head - 0.03, 1, Math.min(0.034, leg * 0.22), 0.04); else b.quad(brush, [-r, plinth, 0], [leg, 0, 0], [0, head - 0.03 - plinth, 0], { upright: true });
        b.quad(brush, [-r, head - 0.03, 0], [leg, 0, 0], [0, frieze - head + 0.03, 0]);
        if (old) { b.box(brush, [-r - 0.006, head - 0.034, -0.01], [r + 0.006, head - 0.004, 0.014], { ...LOOSE, bevel: 0.005, skip: ['N'] }); if (frieze - head > 0.12) b.box(brush, [-r + 0.024, head + 0.036, 0], [r - 0.024, frieze - 0.03, 0.01], { ...LOOSE, bevel: 0.004, skip: ['N'] }); }
      });
    });
  }
  // The frieze sits back from the pilasters.
  const f = old ? t - 0.016 : t;
  b.quad(brush, [-x, head, f], [2 * x, 0, 0], [0, frieze - head, 0]); b.quad(brush, [-x, head, 0], [2 * x, 0, 0], [0, 0, f], { bake: false });
  if (old && frieze - head > 0.12 && x > 0.3) b.box(brush, [-0.2, head + 0.036, f], [0.2, frieze - 0.03, f + 0.014], { ...LOOSE, bevel: 0.006, skip: ['N'] });
  const run: Vec3[] = [[-half, frieze, back], [-half, frieze, t], [half, frieze, t], [half, frieze, back]];
  if (old) b.sweep(brush, [[-0.005, 0], [-0.005, crown], [0.07, crown], [0.07, crown - 0.012], [0.058, crown - 0.022], [0.05, crown - 0.044], [0.03, crown - 0.058], [0.014, crown - 0.062], [0.014, 0.01], [0.006, 0]], run, { caps: false });
  else b.sweep(brush, [[-0.005, 0], [-0.005, crown], [0.014, crown], [0.014, 0]], run, { caps: false });
  const out = t + (old ? 0.112 : 0.13);
  b.box(brush, [-wide / 2, under, back], [wide / 2, shelf, out], { bevel: old ? 0.009 : 0.003, skip: ['N'], bake: false });
  b.occluder([-half + 0.004, 0, back], [-x - 0.004, under, t - 0.006]); b.occluder([x + 0.004, 0, back], [half - 0.004, under, t - 0.006]); b.occluder([-x, head + 0.004, back], [x, under, f - 0.006]);
}

/** A breast of stone or brick with a raised hearth and a timber beam for a shelf. */
function masonry(p: Piece, { style, w, color, cold = false }: Hearth, size: Breast): Built {
  const { b, palette } = p, rough = style === 'stone', skin: Surface = rough ? { finish: 'stoneWall', color: color ?? '#a89f92' } : { finish: color && fired(color) ? 'brick' : 'paintedBrick', color: color ?? '#efece6' }, { d } = size, y0 = rough ? 0.26 : 0.2, ow = Math.min(0.95, Math.max(0.56, w - 0.56)), y1 = y0 + (rough ? 0.72 : 0.66), rise = rough ? 0.13 : 0;
  const arch = (r: number, n: number): Vec2[] => { const R = (ow * ow / 4 + rise * rise) / (2 * rise), a = Math.asin(ow / 2 / R); return Array.from({ length: n + 1 }, (_, i) => { const t = a - 2 * a * i / n; return [Math.sin(t) * (R + r), y1 - R + Math.cos(t) * (R + r)]; }); };
  const stones = 9, top: Vec2[] = rough ? arch(0, stones) : [[ow / 2, y1], [-ow / 2, y1]], hole: Vec2[] = [[-ow / 2, y0], [ow / 2, y0], ...top];
  chimneyBreast(p, skin, w, size, hole, 0);
  soffit(p, p.paint(skin), top, d, 0.1);
  chamber(p, { w: ow, y0, y1, front: d, deep: d - 0.03, splay: 0.12, lining: { finish: 'brick', color: '#43362e' }, floor: { finish: 'brickPaver', color: '#463b35' } });
  if (rough) {
    // Wedges of dressed stone around the arch, each a little out of line with the next.
    const inner = arch(0, stones), outer = arch(0.19, stones);
    for (let i = 0; i < stones; i++) {
      const key = i === (stones - 1) / 2, brush = p.paint({ finish: 'honedStone', color: blend(skin.color!, i % 2 ? '#6f675c' : '#d8d0c2', between(p, 0.06, 0.2)) }), out = d + (key ? 0.034 : between(p, 0.012, 0.022)), g = 0.03, mix = (a: Vec2, c: Vec2, t: number): Vec2 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], far = (q: Vec2, o: Vec2): Vec2 => mix(q, o, key ? 1.12 : between(p, 0.94, 1.02));
      const a = inner[i]!, c = inner[i + 1]!, e = outer[i]!, f = outer[i + 1]!, ring = [mix(a, c, g), far(mix(a, c, g), mix(e, f, g)), far(mix(c, a, g), mix(f, e, g)), mix(c, a, g)], cx = ring.reduce((s, q) => s + q[0], 0) / 4, cy = ring.reduce((s, q) => s + q[1], 0) / 4, face = ring.map((q): Vec2 => mix(q, [cx, cy], 0.05));
      b.polygon(brush, flat(face, out), { bake: false });
      for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; b.polygon(brush, [[...ring[k]!, out - 0.007], [...ring[m]!, out - 0.007], [...face[m]!, out], [...face[k]!, out]], { bake: false }); b.polygon(brush, [[...ring[k]!, d - 0.03], [...ring[m]!, d - 0.03], [...ring[m]!, out - 0.007], [...ring[k]!, out - 0.007]], { bake: false }); }
    }
  } else {
    // A course of bricks on end over the opening, on an iron bar.
    const n = Math.round((ow + 0.24) / 0.0755), each = (ow + 0.24) / n, painted = skin.finish === 'paintedBrick', body = painted ? skin.color! : brickOf(skin.color!), half = ow / 2 + 0.12;
    b.quad(p.paint({ finish: 'plaster', color: blend(skin.color!, '#8f877b', painted ? 0.1 : 0.62) }), [-half - 0.004, y1, d + 0.002], [2 * half + 0.008, 0, 0], [0, 0.22, 0], { bake: false });
    for (let i = 0; i < n; i++) { const x = -half + each * i, out = d + between(p, 0.008, 0.012); b.box(p.paint({ finish: 'plaster', color: blend(body, i % 3 ? '#5d554c' : '#b3aa9c', painted ? 0.02 : between(p, 0.04, 0.2)) }), [x + 0.0045, y1, d], [x + each - 0.0045, y1 + 0.213, out], { ...LOOSE, bevel: 0.0035, skip: ['N'], upright: true }); }
    b.box(p.paint(IRON), [-ow / 2 - 0.1, y1 - 0.008, d - 0.1], [ow / 2 + 0.1, y1, d + 0.006], LOOSE);
  }
  // The hearth: masonry under a thick slab with room to sit.
  const wide = w + (rough ? 0.24 : 0.16), out = d + 0.42, cap = 0.055, slab: Surface = rough ? { finish: 'flagstone', color: '#8f877b' } : { finish: 'slate', color: '#55575a' };
  b.box(p.paint(skin), [-wide / 2 + 0.02, 0, 0], [wide / 2 - 0.02, y0 - cap, out - 0.025], { skip: ['N', 'B', 'T'] });
  const edge = (x0: number, z0: number, x1: number, z1: number, n: number): Vec2[] => Array.from({ length: n }, (_, i) => { const t = i / n, k = rough ? between(p, -0.007, 0.007) : 0, l = Math.hypot(x1 - x0, z1 - z0); return [x0 + (x1 - x0) * t + (z1 - z0) / l * k, z0 + (z1 - z0) * t - (x1 - x0) / l * k]; });
  const outline = [...edge(-wide / 2, 0, -wide / 2, out, 4), ...edge(-wide / 2, out, wide / 2, out, 11), ...edge(wide / 2, out, wide / 2, 0, 4), [wide / 2, 0] as Vec2], inset = outline.map(([x, z]): Vec2 => [x * (1 - 0.012 / wide), z > 0.01 ? z - 0.006 * z / out : z]), stone = p.paint(slab);
  b.prism(stone, inset, y0 - cap, y0, { bottom: true, sides: null });
  for (let i = 0; i + 1 < outline.length; i++) { const [ax, az] = outline[i]!, [cx, cz] = outline[i + 1]!, [ex, ez] = inset[i]!, [gx, gz] = inset[i + 1]!, k = 0.006; b.polygon(stone, [[ax, y0 - cap + k, az], [cx, y0 - cap + k, cz], [cx, y0 - k, cz], [ax, y0 - k, az]], { bake: false }); b.polygon(stone, [[ax, y0 - k, az], [cx, y0 - k, cz], [gx, y0, gz], [ex, y0, ez]], { bake: false }); b.polygon(stone, [[ex, y0 - cap, ez], [gx, y0 - cap, gz], [cx, y0 - cap + k, cz], [ax, y0 - cap + k, az]], { bake: false }); }
  b.occluder([-wide / 2 + 0.026, 0, 0], [wide / 2 - 0.026, y0 - 0.01, out - 0.031]); b.collider([-wide / 2, 0, d], [wide / 2, y0, out]);
  const shelf = rough ? 1.42 : 1.32, beam = p.paint(joinery(rough ? '#5a3f2a' : palette.wood.color && lightnessOf(palette.wood.color) < 0.6 ? palette.wood.color : '#7b5636')), tall = rough ? 0.15 : 0.095, deep = rough ? 0.2 : 0.18, long = w * (rough ? 0.94 : 0.9);
  b.box(beam, [-long / 2, shelf - tall, d - 0.01], [long / 2, shelf, d + deep], { bevel: rough ? 0.014 : 0.006, skip: ['N'] });
  for (const s of [-1, 1]) {
    const x = s * long * 0.36;
    if (rough) b.box(p.paint({ finish: 'honedStone', color: blend(skin.color!, '#6f675c', 0.12) }), [x - 0.06, shelf - tall - 0.14, d - 0.01], [x + 0.06, shelf - tall, d + 0.12], { bevel: 0.012, skip: ['N', 'T'], occlude: false });
    else { const iron = p.paint(IRON); b.box(iron, [x - 0.018, shelf - tall - 0.13, d], [x + 0.018, shelf - tall, d + 0.006], { ...LOOSE, skip: ['N'] }); b.box(iron, [x - 0.018, shelf - tall - 0.006, d], [x + 0.018, shelf - tall, d + 0.15], LOOSE); }
  }
  if (!cold) logFire(p, y0, d - 0.21, ow);
  const room = (wide - ow) / 2;
  if (room > 0.36) stacked(p, -ow / 2 - room / 2 - 0.02, y0, d + 0.17, Math.min(0.36, room - 0.08));
  if (room > 0.24) irons(p, ow / 2 + Math.min(room / 2, 0.2), y0, d + 0.15);
  return { fire: [0, y0 + 0.3, d + 0.05], lumens: cold ? 0 : 880, face: d, shelf };
}

/** Split logs piled beside the fire. */
function stacked(p: Piece, x: number, y: number, z: number, long: number): void {
  const r = 0.043;
  for (const [row, n] of [3, 2, 1].entries()) for (let i = 0; i < n; i++) { const at = z + (i - (n - 1) / 2) * r * 2.08, up = y + r + row * r * 1.78, a = between(p, -0.02, 0.02), l = long * between(p, 0.9, 1) / 2; log(p, [x - l, up, at - a], [x + l, up, at + a], r * between(p, 0.9, 1)); }
  p.b.occluder([x - long / 2, y, z - 0.12], [x + long / 2, y + 0.14, z + 0.12]);
}
/** A poker, a shovel and a brush on an iron stand. */
function irons(p: Piece, x: number, y: number, z: number): void {
  const { b } = p, iron = p.paint(IRON), brass = p.paint(p.palette.metal.finish === 'blackMetal' ? { finish: 'brass' } : p.palette.metal), h = 0.62;
  b.lathe(iron, [x, y, z], [[0.085, 0], [0.087, 0.008], [0.03, 0.02], [0.012, 0.03], [0.006, 0.05]], 16); b.cylinder(iron, [x, y + 0.03, z], [x, y + h + 0.05, z], 0.006, { segments: 6, bevel: 0 }); b.lathe(brass, [x, y + h + 0.05, z], [[0.006, 0], [0.016, 0.012], [0.016, 0.024], [0, 0.034]], 10);
  b.box(iron, [x - 0.075, y + h - 0.004, z - 0.005], [x + 0.075, y + h + 0.004, z + 0.005], LOOSE);
  for (const [i, dx] of [-0.066, 0, 0.066].entries()) {
    const zt = z + 0.016, foot = y + 0.1 + i * 0.012;
    b.cylinder(iron, [x + dx, foot, zt], [x + dx, y + h - 0.02, zt], 0.0045, { segments: 6, bevel: 0 }); b.cylinder(brass, [x + dx, y + h - 0.02, zt], [x + dx, y + h + 0.05, zt], 0.008, { segments: 8, bevel: 0.002 });
    if (i === 0) b.box(iron, [x + dx - 0.034, foot - 0.07, zt - 0.004], [x + dx + 0.034, foot + 0.02, zt + 0.006], { ...LOOSE, bevel: 0.002 }); else if (i === 2) b.lathe(p.paint({ finish: 'fur', color: '#3a2f28' }), [x + dx, foot - 0.07, zt], [[0.03, 0], [0.026, 0.05], [0.012, 0.07], [0.006, 0.08]], 8);
  }
}
