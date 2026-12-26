import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { lightnessOf, woodFinish } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { inset, level, type Shop } from './shape';

/** Stained wood when the color could be a wood, paint over wood when it could not. */
export function stained(color: string): Surface {
  const n = Number.parseInt(color.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, light = lightnessOf(color), warm = r >= g && g >= b - 2 && r - b > 18;
  return light < 0.17 ? { finish: 'ebony', color } : warm && light < 0.8 ? { finish: woodFinish(color), color } : { finish: 'paintedWood', color };
}
/** The piece's own color as wood, or the room's. */
export const timber = (p: Piece, fallback: Surface = p.palette.wood): Surface => (p.item.color ? stained(p.item.color) : fallback);

export interface SlabOptions { /** Rounding of the top edge, and of the bottom one. */ edge?: number; under?: number; steps?: number; bottom?: boolean; /** Metres the bottom is smaller all around. */ taper?: number; room?: boolean }
/** A top or shelf cut to an outline of [x, z] points, its edges eased or rounded over. */
export function slab(k: Shop, brush: Brush, outline: readonly Vec2[], y0: number, y1: number, { edge = 0.003, under = Math.min(edge, 0.003), steps = edge > 0.008 ? 3 : 1, bottom = false, taper = 0, room = false }: SlabOptions = {}): void {
  const rings: Vec3[][] = [level(inset(outline, under + taper), y0), level(inset(outline, taper * 0.6), y0 + under)], n = k.b.segments(steps, 1);
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; rings.push(level(inset(outline, edge * (1 - Math.cos(a))), y1 - edge + edge * Math.sin(a))); }
  k.loft(brush, rings, { flat: rings.length - 1, last: 'soft', level: true, ...(bottom ? { first: 'soft' as const } : {}) });
  const xs = outline.map((q) => q[0]), zs = outline.map((q) => q[1]);
  k.block([Math.min(...xs) * 0.94, y0, Math.min(...zs) * 0.94], [Math.max(...xs) * 0.94, y1, Math.max(...zs) * 0.94], room);
}

/** Boards side by side from -d/2 to d/2 with their grain along X, hollowed joints between them; `ends` caps them with a cross board. */
export function planks(k: Shop, brush: Brush, w: number, d: number, y0: number, y1: number, count: number, ends = 0): void {
  const step = d / count, x = w / 2 - ends;
  for (let i = 0; i < count; i++) k.brick(brush, [-x, y0, -d / 2 + step * i], [x, y1 - (i % 2) * 0.0007, -d / 2 + step * (i + 1)], { bevel: 0.003, shift: i * 1.37 });
  if (ends > 0) for (const s of [-1, 1]) k.brick(brush, [s > 0 ? x : -w / 2, y0, -d / 2 - 0.002], [s > 0 ? w / 2 : -x, y1 + 0.0006, d / 2 + 0.002], { bevel: 0.003, shift: 5 + s });
  k.block([-w / 2 + 0.02, y0, -d / 2 + 0.02], [w / 2 - 0.02, y1 - 0.004, d / 2 - 0.02], true);
}

/** A square leg from floor to `h`, narrowing by `taper` toward the foot on its two inner faces. */
export function squareLeg(k: Shop, brush: Brush, x: number, z: number, h: number, size: number, taper = 0, y0 = 0): void {
  const sx = Math.sign(x) || 1, sz = Math.sign(z) || 1, e = 0.0025, half = size / 2, ring = (y: number, cut: number): Vec3[] => {
    const x0 = sx * -half + sx * cut, x1 = sx * half, z0 = sz * -half + sz * cut, z1 = sz * half, [a, b] = [Math.min(x0, x1), Math.max(x0, x1)], [c, d] = [Math.min(z0, z1), Math.max(z0, z1)];
    return ([[b, c + e], [b, d - e], [b - e, d], [a + e, d], [a, d - e], [a, c + e], [a + e, c], [b - e, c]] as Vec2[]).map(([u, v]) => [x + u, y, z + v]);
  };
  k.loft(brush, taper > 0 ? [ring(y0, taper), ring(h * 0.72, 0), ring(h, 0)] : [ring(y0, 0), ring(h, 0)], { along: true, last: 'hard' });
  if (size > 0.05) k.block([x - half, y0, z - half], [x + half, h, z + half]);
}
/** Wood turned between two points: `profile` lists [radius, share of the way]. `last` closes an end that shows. */
export function spun(k: Shop, brush: Brush, from: Vec3, to: Vec3, profile: readonly Vec2[], segments = 8, last: 'soft' | 'hard' | null = null): void {
  k.b.along(from, to, (length) => k.turned(brush, [0, 0, 0], profile.map(([r, t]): Vec2 => [r, t * length]), { segments, last }));
}
/** A leg turned on a lathe, `r` at its widest. */
export function turnedLeg(k: Shop, brush: Brush, x: number, z: number, h: number, r: number, y0 = 0): void {
  spun(k, brush, [x, y0, z], [x, h, z], ([[0.42, 0], [0.55, 0.012], [0.62, 0.05], [0.44, 0.085], [0.52, 0.11], [0.95, 0.5], [0.9, 0.62], [0.6, 0.68], [1, 0.7], [1, 0.73], [0.62, 0.75], [1, 0.78], [1, 1]] as const).map(([a, y]): Vec2 => [a * r, y]), 12);
}

export type Pull = 'knob' | 'bar' | 'cup' | 'ring' | 'tab' | 'edge' | 'none';
export const pullFor = (style: Piece['palette']['style']): Pull => ({ modern: 'edge', farmhouse: 'cup', cottage: 'knob', mediterranean: 'ring', 'mid-century': 'knob', industrial: 'bar', scandi: 'tab', tropical: 'ring', craftsman: 'knob' } as const)[style];
/** A handle on a front that faces +Z at `z`. `upright` turns a bar for a door. */
export function pull(k: Shop, brush: Brush, kind: Pull, x: number, y: number, z: number, { width = 0.12, upright = false, leather }: { width?: number; upright?: boolean; leather?: Brush | undefined } = {}): void {
  if (kind === 'none' || kind === 'edge') return;
  if (kind === 'knob') k.at([x, y, z], () => k.turned(brush, [0, 0, 0], [[0.006, 0], [0.005, 0.012], [0.012, 0.017], [0.0145, 0.023], [0.009, 0.029]], { segments: 10, along: false }), { pitch: 90 });
  else if (kind === 'bar') {
    const h = width / 2, a: Vec3 = upright ? [x, y - h, z + 0.03] : [x - h, y, z + 0.03], c: Vec3 = upright ? [x, y + h, z + 0.03] : [x + h, y, z + 0.03];
    k.rod(brush, [a, c], 0.005, { segments: 6 });
    for (const t of [0.14, 0.86]) { const p: Vec3 = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, z]; k.rod(brush, [p, [p[0], p[1], z + 0.028]], 0.0038, { segments: 5, ends: null }); }
  } else if (kind === 'cup') {
    k.sheet(brush, 8, 3, (u, v) => { const a = Math.PI * u, q = v * Math.PI / 2; return [x + 0.042 * Math.cos(a), y - 0.012 + 0.024 * Math.sin(a) * Math.cos(q), z + 0.002 + 0.024 * Math.sin(q) * Math.pow(Math.sin(a), 0.5)]; });
    k.brick(brush, [x - 0.046, y + 0.011, z], [x + 0.046, y + 0.014, z + 0.004]);
  } else if (kind === 'ring') {
    k.at([x, y, z], () => k.turned(brush, [0, 0, 0], [[0.013, 0], [0.013, 0.003], [0.005, 0.005], [0.005, 0.011]], { segments: 10, along: false }), { pitch: 90 });
    k.rod(brush, Array.from({ length: 12 }, (_, i): Vec3 => { const a = i / 12 * 2 * Math.PI; return [x + 0.017 * Math.sin(a), y - 0.015 + 0.017 * Math.cos(a), z + 0.008]; }), 0.0024, { segments: 5, closed: true });
  } else k.sheet(leather ?? brush, 1, 5, (u, v) => { const a = (1 - v) * Math.PI; return [x + (u - 0.5) * 0.024, y + 0.02 * Math.cos(a), z + 0.002 + 0.02 * Math.pow(Math.sin(a), 0.7)]; });
}

export interface FrontOptions { look: 'plain' | 'shaker' | 'raised' | 'glass' | 'slats'; panel?: Brush | undefined }
/** A door or drawer front facing +Z, its back at `z` and `t` thick. */
export function front(k: Shop, brush: Brush, x0: number, y0: number, x1: number, y1: number, z: number, { look, panel = brush }: FrontOptions, t = 0.019, tall = y1 - y0 > x1 - x0): void {
  const w = x1 - x0, h = y1 - y0, rail = Math.min(0.055, w * 0.2, h * 0.3);
  if (look === 'plain' || w < 0.12 || h < 0.1) { k.board(brush, [x0, y0, z], [x1, y1, z + t], { bevel: 0.0022, upright: tall, skip: ['N'] }); return; }
  for (const [a, c] of [[x0, x0 + rail], [x1 - rail, x1]] as const) k.brick(brush, [a, y0, z], [c, y1, z + t], { skip: 'N' });
  for (const [a, c] of [[y0, y0 + rail], [y1 - rail, y1]] as const) k.brick(brush, [x0 + rail, a, z], [x1 - rail, c, z + t - 0.0004], { skip: 'NEW' });
  if (look === 'glass') return;
  const inner: [number, number, number, number] = [x0 + rail, y0 + rail, x1 - rail, y1 - rail], face = z + t - 0.009;
  if (look === 'slats') { const n = Math.max(3, Math.round((inner[2] - inner[0]) / 0.022)), step = (inner[2] - inner[0]) / n; for (let i = 0; i < n; i++) k.brick(panel, [inner[0] + step * (i + 0.18), inner[1], z], [inner[0] + step * (i + 0.82), inner[3], z + t - 0.003], { skip: 'NTB' }); }
  if (look === 'slats') { k.b.quad(panel, [inner[0], inner[1], z + 0.004], [inner[2] - inner[0], 0, 0], [0, inner[3] - inner[1], 0], { upright: tall }); return; }
  // The panel sits back in its frame, darker where it meets it.
  const e = 0.012, at = [0, e].flatMap((by): Vec3[] => [[inner[0] + by, inner[1] + by, face], [inner[2] - by, inner[1] + by, face], [inner[2] - by, inner[3] - by, face], [inner[0] + by, inner[3] - by, face]]);
  k.mesh(panel, at, at.map(([x, y]): Vec2 => (tall ? [y, x] : [x, y])), at.map((_, i) => i), [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7], [0.5, 0.5, 0.42, 0.42, 1, 1, 0.94, 0.94]);
  if (look !== 'raised') return;
  const m = 0.018, ring = (by: number, at: number): Vec3[] => [[inner[0] + by, inner[1] + by, at], [inner[2] - by, inner[1] + by, at], [inner[2] - by, inner[3] - by, at], [inner[0] + by, inner[3] - by, at]], field = [...ring(m * 0.35, face), ...ring(m, face + 0.006), ...ring(m, face + 0.006)];
  k.mesh(panel, field, field.map(([x, y]): Vec2 => (tall ? [y, x] : [x, y])), field.map((_, i) => i), [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 8, 9, 10, 8, 10, 11]);
}

export interface CaseOptions {
  /** Top, sides and back; fronts; what shows through the gaps. */ body: Brush; fronts?: Brush; shadow: Brush; metal: Brush; leather?: Brush | undefined; panel?: Brush | undefined;
  look?: FrontOptions['look']; pull?: Pull; /** Overhang and thickness of a separate top. */ top?: { brush?: Brush; t: number; over: number } | null;
  /** Rows from the top down; `h` is a share of the height. A row is drawers side by side, doors, or open shelves. */ rows: readonly { h: number; cells: number; kind: 'drawer' | 'door' | 'open' }[];
  /** Fronts lie over the case, or are set into it. */ inset?: boolean;
}
export interface Opening { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }
/** A case of drawers, doors and open shelves between two heights, back to -Z. Returns the open parts for filling. */
export function cabinet(k: Shop, { w, d }: { w: number; d: number }, y0: number, y1: number, { body, fronts = body, shadow, metal, leather, panel, look = 'plain', pull: handle = 'knob', top = null, rows, inset: set = false }: CaseOptions): Opening[] {
  const t = 0.02, h1 = y1 - (top?.t ?? 0), x = w / 2, zb = -d / 2, zf = d / 2 - (set ? 0.004 : 0.021), open: Opening[] = [], solid = rows.every((r) => r.kind !== 'open');
  k.board(body, [-x, y0, zb], [-x + t, h1, zf], { upright: true, room: true }); k.board(body, [x - t, y0, zb], [x, h1, zf], { upright: true });
  k.board(body, [-x + t, h1 - t, zb], [x - t, h1, zf], { skip: ['E', 'W'] }); k.board(body, [-x + t, y0, zb], [x - t, y0 + t, zf], { skip: ['E', 'W'] });
  if (solid) { k.b.quad(shadow, [-x + t, y0 + t, zf - 0.012], [w - 2 * t, 0, 0], [0, h1 - y0 - 2 * t, 0], { bake: false }); k.b.occluder([-x + t, y0 + t, zb], [x - t, h1 - t, zf - 0.02]); }
  k.b.box(body, [-x + t, y0 + t, zb], [x - t, h1 - t, zb + 0.008], { skip: solid ? ['S', 'T', 'B', 'E', 'W'] : ['T', 'B', 'E', 'W'], upright: true, occlude: !solid });
  if (top) slab(k, top.brush ?? body, [[x + top.over, d / 2 + top.over], [x + top.over, -d / 2], [-x - top.over, -d / 2], [-x - top.over, d / 2 + top.over]], h1, y1, { edge: Math.min(0.006, top.t / 3), room: true, bottom: true });
  const lo = set ? y0 + t : y0, hi = set ? h1 - t : h1, side = set ? t : 0, whole = rows.reduce((s, r) => s + r.h, 0), gap = 0.0035, left = -x + side, width = w - 2 * side, zd = set ? zf - 0.019 : zf + 0.001;
  let y = hi;
  rows.forEach((row, i) => {
    const high = (hi - lo) * row.h / whole, bottom = y - high, cell = width / row.cells, shelfZ = zb + 0.008;
    if (i > 0) k.board(body, [-x + t, y - 0.009, shelfZ], [x - t, y + 0.009, zf - (set && row.kind === 'open' ? 0 : 0.001)], { skip: ['N', 'E', 'W'], bevel: 0.0015 });
    for (let c = 0; c < row.cells; c++) {
      const a = left + cell * c, x0 = a + gap / 2 + (c === 0 && !set ? 0.001 : 0), x1 = a + cell - gap / 2 - (c === row.cells - 1 && !set ? 0.001 : 0);
      if (c > 0 && (row.kind === 'open' || set)) k.board(body, [a - 0.009, bottom + 0.009, shelfZ], [a + 0.009, y - 0.009, zf], { upright: true, skip: ['N', 'T', 'B'], bevel: 0.0015 });
      if (row.kind === 'open') { open.push({ x0: Math.max(-x + t, a + (c > 0 ? 0.009 : 0)), x1: Math.min(x - t, a + cell - (c < row.cells - 1 ? 0.009 : 0)), y0: bottom + (i === rows.length - 1 ? (set ? 0 : t) : 0.009), y1: y - (i === 0 ? (set ? 0 : t) : 0.009), z0: shelfZ, z1: zf }); continue; }
      if (set) k.b.quad(shadow, [a, bottom, zd - 0.004], [cell, 0, 0], [0, high, 0], { bake: false });
      front(k, fronts, x0, bottom + gap / 2, x1, y - gap / 2, zd, { look, ...(panel ? { panel } : {}) }, 0.019, row.kind === 'door');
      const zh = zd + 0.019, wide = x1 - x0;
      if (row.kind === 'drawer') {
        const mid = (y + bottom) / 2 + (handle === 'cup' ? 0.008 : 0);
        if (wide > 0.62 && handle !== 'edge') for (const s of [-1, 1]) pull(k, metal, handle, (x0 + x1) / 2 + s * wide * 0.27, mid, zh, { leather }); else pull(k, metal, handle, (x0 + x1) / 2, mid, zh, { width: Math.min(0.2, wide * 0.4), leather });
        if (handle === 'edge') k.b.quad(shadow, [x0, y - gap / 2 - 0.0015, zh - 0.006], [wide, 0, 0], [0, 0.0045, 0], { bake: false });
      } else {
        const right = row.cells === 1 ? 1 : c % 2 === 0 ? 1 : -1;
        pull(k, metal, handle === 'cup' ? 'knob' : handle, right > 0 ? x1 - 0.035 : x0 + 0.035, Math.min(y - 0.09, bottom + high * (bottom < 0.3 && high > 0.9 ? 0.52 : bottom > 0.9 ? 0.2 : 0.72)), zh, { upright: true, width: Math.min(0.18, high * 0.4), leather });
      }
    }
    y = bottom;
  });
  return open;
}
