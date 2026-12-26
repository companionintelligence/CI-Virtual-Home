import { length, lerp, subtract, type Brush, type MeshBuilder, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';

/** One level of a lofted shell. */
export interface Ring {
  y: number; /** Half its width and half its depth. */ x: number; z: number;
  /** Squareness: 2 is an oval, 10 nearly a rectangle. */ n?: number; /** The same for the half toward -Z. */ back?: number;
  cx?: number; cz?: number; /** Light that reaches it, 0-1. */ light?: number;
}

const bent = (v: number, e: number): number => Math.sign(v) * Math.pow(Math.abs(v), e);
/** A point of a ring; `u` runs once around it, counter-clockwise from above, starting at +X. */
export function onRing({ x, z, n = 2, back = n, cx = 0, cz = 0 }: Ring, u: number): Vec2 {
  const a = u * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = 2 / (s > 0 ? back : n);
  return [cx + x * bent(Math.abs(c) < 1e-9 ? 0 : c, e), cz - z * bent(Math.abs(s) < 1e-9 ? 0 : s, e)];
}
export const outline = (b: MeshBuilder, ring: Ring, columns: number): Vec2[] => { const n = b.segments(columns, 5); return Array.from({ length: n }, (_, i) => onRing(ring, i / n)); };

/** A skin through a fixed number of closed sections, however coarse curves are on this device. */
export const skin = (b: MeshBuilder, brush: Brush, columns: number, rows: number, at: (u: number, row: number) => Vec3, light?: (u: number, row: number) => number): void =>
  b.grid(brush, columns, (rows - 1) / b.quality, (u, v) => at(u, Math.round(v * (rows - 1))), { closed: true, ...(light ? { shade: (u: number, v: number) => light(u, Math.round(v * (rows - 1))) } : {}) });

/** A shell through rings, listed up the outside and down the inside. Repeating a ring keeps a crease there. */
export function loft(b: MeshBuilder, brush: Brush, rings: readonly Ring[], columns = 28): void {
  skin(b, brush, columns, rings.length, (u, j) => { const r = rings[j]!, [x, z] = onRing(r, u); return [x, r.y, z]; }, rings.some((r) => r.light !== undefined) ? (_, j) => rings[j]!.light ?? 1 : undefined);
}
/** Between two rings, `steps` more on a quarter round that leaves `from` upright and reaches `to` level. */
export function rounded(from: Ring, to: Ring, steps: number): Ring[] {
  return Array.from({ length: steps }, (_, i) => {
    const a = (i + 1) / steps * Math.PI / 2, s = Math.sin(a), c = 1 - Math.cos(a), mix = (p: number | undefined, q: number | undefined, t: number, otherwise: number): number => (p ?? otherwise) + ((q ?? otherwise) - (p ?? otherwise)) * t;
    return { y: from.y + (to.y - from.y) * s, x: mix(from.x, to.x, c, 0), z: mix(from.z, to.z, c, 0), n: mix(from.n, to.n, c, 2), back: mix(from.back ?? from.n, to.back ?? to.n, c, 2), cx: mix(from.cx, to.cx, c, 0), cz: mix(from.cz, to.cz, c, 0), ...(from.light === undefined && to.light === undefined ? {} : { light: mix(from.light, to.light, s, 1) }) };
  });
}

/** An upright solid with softened top edges, and holes whose rings match a loft of as many columns. */
export function slab(b: MeshBuilder, brush: Brush, ring: readonly Vec2[], y0: number, y1: number, { bevel = 0.003, holes = [], bottom = false }: { bevel?: number; holes?: readonly (readonly Vec2[])[]; bottom?: boolean } = {}): void {
  const area = ring.reduce((sum, p, i) => { const q = ring[(i + 1) % ring.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0), points = area < 0 ? [...ring] : [...ring].reverse(), n = points.length;
  const inset = points.map((p, i): Vec2 => {
    const o = points[(i + n - 1) % n]!, q = points[(i + 1) % n]!, normal = (s: Vec2, t: Vec2): Vec2 => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]) || 1; return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l]; };
    const g = normal(o, p), h = normal(p, q), k = bevel / Math.max(0.3, 1 + g[0] * h[0] + g[1] * h[1]);
    return [p[0] - (g[0] + h[0]) * k, p[1] - (g[1] + h[1]) * k];
  });
  b.prism(brush, inset, y0, y1, { holes, sides: null });
  points.forEach((p, i) => {
    const j = (i + 1) % n, q = points[j]!, s = inset[i]!, t = inset[j]!;
    b.polygon(brush, [[p[0], y1 - bevel, p[1]], [q[0], y1 - bevel, q[1]], [t[0], y1, t[1]], [s[0], y1, s[1]]], { bake: false });
  });
  b.prism(brush, points, y0, y1 - bevel, { top: false, bottom });
}

/** A path with rounded corners for a rod or pipe, which pinches where it turns in less than its own width. */
export function bend(path: readonly Vec3[], r: number, steps = 1): Vec3[] {
  const out: Vec3[] = [path[0]!];
  for (let i = 1; i + 1 < path.length; i++) {
    const p = path[i]!, toward = (q: Vec3): Vec3 => { const l = length(subtract(q, p)); return lerp(p, q, Math.min(r, l / 2) / l); }, from = toward(path[i - 1]!), to = toward(path[i + 1]!);
    for (let j = 0; j <= steps; j++) { const t = j / steps; out.push(lerp(lerp(from, p, t), lerp(p, to, t), t)); }
  }
  out.push(path[path.length - 1]!);
  return out;
}

export interface Drape {
  /** [y, z] points from the front hem over the top to the back hem. */ path: readonly Vec2[];
  width: number; thickness?: number; /** Depth of the folds at the hem. */ folds?: number; /** Folds across the width. */ waves?: number; phase?: number;
  /** Share of the width it is gathered to where it hangs. */ gather?: number; /** Metres between rows where it hangs straight. */ spacing?: number; columns?: number;
  /** A band woven flat near the front hem: how far up it starts, and how wide it is. */ band?: { brush: Brush; up: number; wide: number };
}
/** Cloth hung over something: it has thickness, soft hems, and folds that open away from its highest point. A few wide folds have smaller ones between them. */
export function drape(b: MeshBuilder, brush: Brush, { path, width, thickness = 0.008, folds = 0.012, waves = 1.6, phase = 0, gather = 1, spacing = 0.07, columns = 14, band }: Drape): void {
  const n = path.length - 1, spans = Array.from({ length: n }, (_, i) => Math.hypot(path[i + 1]![0] - path[i]![0], path[i + 1]![1] - path[i]![1])), total = spans.reduce((sum, l) => sum + l, 0), crest = Math.max(...path.map((q) => q[0])), low = Math.min(...path.map((q) => q[0]));
  const way = (i: number): Vec2 => { const k = Math.min(n - 1, Math.max(0, i)), o = path[k]!, q = path[k + 1]!, l = spans[k]!; return [(q[0] - o[0]) / l, (q[1] - o[1]) / l]; }, turn = (i: number): Vec2 => { const o = way(i - 1), q = way(i), l = Math.hypot(o[0] + q[0], o[1] + q[1]) || 1; return [(o[0] + q[0]) / l, (o[1] + q[1]) / l]; };
  // Between bends it follows a cubic whose ends run halfway between the two directions that meet there.
  const section = (metres: number): { y: number; z: number; ny: number; nz: number } => {
    let i = 0, s = metres; while (i < n - 1 && s > spans[i]!) s -= spans[i++]!;
    const l = spans[i]!, k = Math.min(1, s / l), from = turn(i), to = turn(i + 1), at = (a: 0 | 1): number => path[i]![a] + (path[i + 1]![a] - path[i]![a]) * k * k * (3 - 2 * k) + l * k * (1 - k) * ((1 - k) * from[a] - k * to[a]), run = (a: 0 | 1): number => way(i)[a] * 6 * k * (1 - k) + from[a] * (1 - k) * (1 - 3 * k) + to[a] * k * (3 * k - 2), dy = run(0), dz = run(1), q = Math.hypot(dy, dz) || 1;
    return { y: at(0), z: at(1), ny: -dz / q, nz: dy / q };
  };
  // The outermost columns stand close to the edges, so the cloth keeps its thickness up to a rounded hem.
  const half = Math.ceil(Math.max(b.segments(columns * 2), 10 * waves + 4) / 2), around = half * 2 / b.quality, edge = 1 / half;
  const lesser = waves < 2 ? 0.41 : 0;
  const along = (k: number, hem: number): number => (k < edge ? hem * k / edge - 1 : k > 1 - edge ? 1 - hem * (1 - k) / edge : (1 - hem) * ((k - edge) / (1 - 2 * edge) * 2 - 1));
  const cloth = (paint: Brush, rows: readonly (readonly [metres: number, thick: number])[], wide: number): void => {
    const lines = rows.map(([s, thick]) => ({ ...section(s), thick }));
    skin(b, paint, around, lines.length, (u, j) => {
      const { y, z, ny, nz, thick } = lines[j]!, front = u < 0.5, fall = Math.min(1, (crest - y) / Math.max(0.05, crest - low)), across = wide / 2 * (gather + (1 - gather) * fall), x = along(front ? u * 2 : 2 - u * 2, Math.min(0.2, thickness * 0.6 / across)), deep = folds * (0.2 + 0.8 * fall), a = x * waves * Math.PI + phase + fall * 0.7, a2 = a * 2.2 + phase, slope = deep * waves * Math.PI * (Math.cos(a) + 2.2 * lesser * Math.cos(a2)) / across;
      const out = thick / 2 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x), 10))) / Math.hypot(1, slope) * (front ? 1 : -1), away = out + deep * (Math.sin(a) + lesser * Math.sin(a2));
      return [x * across - out * slope, y + ny * away - (1 - Math.cos(x * 1.4)) * folds * 0.2 + Math.sin(x * 2.3 + phase) * folds * 0.45 * fall, z + nz * away];
    });
  };
  const rows: [number, number][] = [[0, thickness / 4], [0.003, thickness]];
  let start = 0;
  for (const [i, l] of spans.entries()) { const steps = Math.max(1, Math.round(l / spacing)); for (let k = i === 0 ? 1 : 0; k < steps; k++) rows.push([start + l * k / steps, thickness]); start += l; }
  cloth(brush, [...rows, [total - 0.003, thickness], [total, thickness / 4]], width);
  if (band) cloth(band.brush, [[band.up, thickness * 0.9], [band.up + 0.0015, thickness + 0.0018], [band.up + band.wide - 0.0015, thickness + 0.0018], [band.up + band.wide, thickness * 0.9]], width * 1.002);
}

/** Folded cloth lying flat: `layers` rounded folds along its front, softer sides. */
export function folded(b: MeshBuilder, brush: Brush, center: Vec3, [w, h, d]: Vec3, layers: number, turn = 0): void {
  const each = h / layers, section: Vec2[] = [];
  for (let i = 0; i < layers; i++) for (const a of [-60, 0, 60]) section.push([each * (i + 0.5 + 0.5 * Math.sin(a * Math.PI / 180)), d / 2 - each * 0.5 + each * 0.5 * Math.cos(a * Math.PI / 180)]);
  section.push([h, d * 0.3], [h * 1.02, 0], [h, -d * 0.35], [h * 0.8, -d / 2 + 0.004], [h * 0.4, -d / 2], [0, -d / 2 + 0.006], [0, 0]);
  const count = section.length, ends = [0, 0, 0.012, 0.05, 0.28, 0.5, 0.74, 0.95, 0.988, 1, 1], shrink = [0, 0.72, 0.95, 1, 1, 1, 1, 1, 0.95, 0.72, 0], phase = (center[0] * 97 + center[1] * 211 + center[2] * 61 + turn) % (2 * Math.PI);
  b.place(center, turn, () => skin(b, brush, count / b.quality, ends.length, (u, j) => {
    // No edge of folded cloth runs straight, and its corners lie flatter than its middle.
    const [y, z] = section[(count - Math.round(u * count)) % count]!, edge = shrink[j]!, x = ends[j]! * 2 - 1, across = z * Math.min(1, 0.93 * edge + 0.07 * Math.sign(edge)), wave = (Math.sin(x * 2.6 + phase) + 0.5 * Math.sin(x * 5.3 - phase)) * Math.min(0.0045, d * 0.02);
    return [x * w / 2 + across / d * wave, (h / 2 + (y - h / 2) * edge) * (1 - 0.13 * Math.pow(Math.abs(x), 4) - 0.05 * Math.sin(phase + across * 14)), across + wave * (0.8 + 0.4 * across / d)];
  }));
}

/** A round thing: fruit, a ball, a bead. */
export const ball = (b: MeshBuilder, brush: Brush, at: Vec3, r: number, segments = 12, squash = 1): void => b.ellipsoid(brush, at, [r, r * squash, r], { segments });

/** Runs `build` with +Y pointing out of a wall or front (+Z), its base at `at`: for knobs, roses and dials. */
export const outward = (b: MeshBuilder, at: Vec3, build: () => void): void => b.place(at, 0, build, { pitch: 90 });

export const pickOf = <T>(list: readonly T[], roll: number): T => list[Math.min(list.length - 1, Math.floor(roll * list.length))]!;
/** Which of `n` looks an item has: its own `variant`, or a seeded one. */
export const variantOf = (p: Piece, n: number): number => (typeof p.item.variant === 'number' ? ((p.item.variant % n) + n) % n : Math.floor(p.random() * n));
export const between = (p: Piece, from: number, to: number): number => from + p.random() * (to - from);
