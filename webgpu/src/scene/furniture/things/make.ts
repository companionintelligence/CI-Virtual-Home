import { add, cross, dot, length, lerp, scale, subtract, unit, type Brush, type MeshBuilder, type Surface, type Vec3 } from '../../geometry/MeshBuilder';
import { blend } from '../../house/surfaces';
import type { Piece } from '../kit';
import { strokesOf } from '../../prints/words';
import { paintable } from '../paintable';
import { LOOSE, TAU } from '../parts/d/shapes';

export { LOOSE, TAU, blend };
export const BRASS: Surface = { finish: 'brass' }, STEEL: Surface = { finish: 'brushedSteel' }, IRON: Surface = { finish: 'blackMetal' }, CHROME: Surface = { finish: 'chrome' }, RUBBER: Surface = { finish: 'rubber' };
/** As many of something as said, each from its number. */
export const many = <T>(n: number, one: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => one(i));
/** A ring of wire around the x, y or z axis (0, 1, 2). */
export const hoop = (b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, r: number, thick: number, around: 0 | 1 | 2 = 1, n = 28, sides = 6): void => { b.tube(brush, many(n, (i): Vec3 => { const c = Math.cos(i / n * TAU) * r, s = Math.sin(i / n * TAU) * r; return around === 1 ? [x + c, y, z + s] : around ? [x + s, y + c, z] : [x, y + c, z + s]; }), thick, { segments: sides, closed: true }); };
/** A brush of one finish in one colour. */
export const dyed = (p: Piece, finish: Surface['finish'], color: string): Brush => p.paint({ finish, color });
export const paint = (color: string): Surface => ({ finish: 'paintedWood', color });
export const enamel = (color: string): Surface => ({ finish: 'gloss', color });
export const wood = (color: string, finish: 'oak' | 'pine' | 'walnut' | 'cherry' | 'whiteOak' | 'plywood' = 'oak'): Surface => ({ finish, color });
export const paper = (color = '#f1ede1'): Surface => ({ finish: 'paper', color });
export const cloth = (color: string, finish: 'cotton' | 'wool' | 'linen' | 'canvas' | 'velvet' = 'cotton'): Surface => ({ finish, color });

export const num = (v: unknown, usual: number): number => (typeof v === 'number' ? v : usual);
export const str = (v: unknown, usual: string): string => (typeof v === 'string' ? v : usual);
/** One of a few words that an option may be; anything else is a mistake that names what there is. */
export function oneOf<T extends string>(p: Piece, option: string, list: readonly T[], usual: T = list[0]!): T {
  const v = p.item[option];
  if (v === undefined) return usual;
  if (typeof v === 'string' && (list as readonly string[]).includes(v)) return v as T;
  throw new Error(`${p.item.type}: ${option} is ${JSON.stringify(v)}, but can only be ${list.join(', ')}`);
}
/** Lines of text from an option: a text or a list of texts. */
export const texts = (v: unknown, usual: readonly string[]): readonly string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.map(String) : usual);

/** A part of a picture: left, bottom, right, top, 0-1. */
export type Cut = readonly [number, number, number, number];
export const cell = (i: number, columns: number, rows: number): Cut => { const x = i % columns, y = rows - 1 - Math.floor(i / columns) % rows; return [x / columns, y / rows, (x + 1) / columns, (y + 1) / rows]; };
/** Letters: see `writeWords` for how they are laid out. `look` is a hand and its flags, such as `chalk+left+dusty`; a list becomes the cells of a sheet with so many `columns`. */
export function words(p: Piece, look: string, text: string | readonly string[], colors: readonly string[], aspect: number, { finish = 'paper', columns = 1, seed }: { finish?: Surface['finish']; columns?: number; seed?: number } = {}): Brush {
  const list = typeof text === 'string' ? [text] : text, rows = Math.ceil(list.length / columns);
  return p.print(`words:${look}${list.length > 1 ? `[${columns}x${rows}]` : ''}|${list.join('\f')}`, colors.map(paintable), aspect, finish, seed);
}

/** A part of a picture on a flat patch from `origin` along two edges; it faces du x dv. */
export function patch(b: MeshBuilder, brush: Brush, origin: Vec3, du: Vec3, dv: Vec3, [u0, v0, u1, v1]: Cut = [0, 0, 1, 1]): void {
  const n = b.directionToWorld(unit(cross(du, dv))), t = b.directionToWorld(unit(du)), inset = (c: number): number => 0.002 + 0.996 * c;
  const [i, j, k, l] = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([s, q]) => {
    const at = b.toWorld(add(origin, add(scale(du, s), scale(dv, q)))), u = u0 + (u1 - u0) * s, v = v0 + (v1 - v0) * q;
    return brush.batch.vertex(...at, ...n, ...t, 1, brush.slot < 0 ? u : brush.slot + inset(u), brush.slot < 0 ? v : inset(v), brush.tint, 0, 0, 0);
  }) as [number, number, number, number];
  brush.batch.triangle(i, j, k); brush.batch.triangle(i, k, l);
}
/** A picture on a sheet that hangs, curls or is torn: `at` gives its points from its lower left corner to its upper right one, and `keep` leaves out what is gone. Its back shows the picture too, as cloth does, or not at all if `single`. */
export function spreadOut(b: MeshBuilder, brush: Brush, nu: number, nv: number, at: (u: number, v: number) => Vec3, { keep = () => true, single = false, shade = () => 1 }: { keep?: (u: number, v: number) => boolean; single?: boolean; shade?: (u: number, v: number) => number } = {}): void {
  const n1 = b.segments(nu, 3), n2 = b.segments(nv, 2);
  for (const back of single ? [false] : [false, true]) {
    const ids = many((n1 + 1) * (n2 + 1), (k) => {
      const u = k % (n1 + 1) / n1, v = Math.floor(k / (n1 + 1)) / n2, e = 0.004, du = subtract(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), dv = subtract(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))), n = scale(unit(cross(du, dv)), back ? -1 : 1);
      return brush.batch.vertex(...b.toWorld(add(at(u, v), scale(n, 0.0006))), ...b.directionToWorld(n), ...b.directionToWorld(unit(du)), 1, brush.slot < 0 ? u : brush.slot + 0.002 + 0.996 * u, brush.slot < 0 ? v : 0.002 + 0.996 * v, brush.tint, -1 - Math.round(shade(u, v) * 255), 0, 0);
    });
    for (let j = 0; j < n2; j++) for (let i = 0; i < n1; i++) { if (!keep((i + 0.5) / n1, (j + 0.5) / n2)) continue; const a = ids[j * (n1 + 1) + i]!, c = ids[j * (n1 + 1) + i + 1]!, e = ids[(j + 1) * (n1 + 1) + i + 1]!, f = ids[(j + 1) * (n1 + 1) + i]!; if (back) { brush.batch.triangle(a, e, c); brush.batch.triangle(a, f, e); } else { brush.batch.triangle(a, c, e); brush.batch.triangle(a, e, f); } }
  }
}
/** The same upright and facing +Z, its middle at `at`. */
export const front = (b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, w: number, h: number, cut?: Cut): void => { patch(b, brush, [x - w / 2, y - h / 2, z], [w, 0, 0], [0, h, 0], cut); };
/** The same lying down, to be read from +Z. */
export const lying = (b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, w: number, d: number, cut?: Cut): void => { patch(b, brush, [x - w / 2, y, z + d / 2], [w, 0, 0], [0, 0, -d], cut); };

/** Runs `build` with +Y pointing toward +Z: for turned work on an upright face. */
export const outward = (b: MeshBuilder, at: Vec3, build: () => void, roll = 0): void => { b.place(at, 0, () => { b.place([0, 0, 0], roll, build); }, { pitch: 90 }); };
/** Runs `build` with +Y pointing along +X, for what turns on an axle from left to right. */
export const sideways = (b: MeshBuilder, at: Vec3, build: () => void): void => { b.place(at, 0, build, { roll: -90 }); };

/** A slotted or domed screw in an upright face. */
export function screw(p: Piece, at: Vec3, r = 0.005, surface: Surface = BRASS): void {
  const { b } = p, a = p.random() * Math.PI;
  outward(b, at, () => b.lathe(p.paint(surface), [0, 0, 0], [[r, 0], [r * 0.97, r * 0.26], [r * 0.86, r * 0.38], [0, r * 0.42]], 12, 40));
  if (b.quality > 0.7 && r > 0.0035) b.place([at[0], at[1], at[2] + r * 0.42], 0, () => b.quad(p.paint(IRON), [-r * 0.78, -r * 0.09, 0.0002], [r * 1.56, 0, 0], [0, r * 0.18, 0], { bake: false }), { roll: a * 57 });
}

/** A mark that use has left: a thin irregular patch lying on a face. Its edge fades out in steps between the `ground` it wears through and its own color. `u` and `v` span it. */
export function rubbed(p: Piece, surface: Surface, center: Vec3, u: Vec3, v: Vec3, { ground, depth = 0.0004 }: { ground?: string; depth?: number } = {}): void {
  const { b } = p, n = b.segments(30, 12), out = scale(unit(cross(u, v)), depth), phase = p.random() * 6;
  const ring = (k: number, lift: number): Vec3[] => many(n, (i) => { const a = i / n * TAU, r = k * (1 + (0.09 * Math.sin(a * 2 + phase) + 0.05 * Math.sin(a * 3 - phase * 2) + 0.03 * Math.sin(a * 7 + phase)) * k); return add(center, add(add(scale(u, Math.cos(a) * r), scale(v, Math.sin(a) * r)), scale(out, lift))); });
  const fade = ground && surface.color && b.quality > 0.7 ? 4 : 0;
  for (let i = 0; i < fade; i++) b.polygon(p.paint({ ...surface, color: blend(ground!, surface.color!, (i + 1) / (fade + 1.5)) }), ring(1 - i * 0.13, 1 + i * 0.7), { bake: false });
  b.polygon(p.paint(surface), ring(fade ? 0.46 : 0.8, 1 + fade * 0.7), { bake: false });
}

/** Points at equal steps along a path, so that what winds around it winds evenly. */
export function paced(path: readonly Vec3[], step: number): Vec3[] {
  const out: Vec3[] = [path[0]!];
  let left = step;
  for (let i = 1; i < path.length; i++) {
    let from = path[i - 1]!, far = length(subtract(path[i]!, from));
    while (far >= left) { from = lerp(from, path[i]!, left / far); out.push(from); far = length(subtract(path[i]!, from)); left = step; }
    left -= far;
  }
  if (length(subtract(out.at(-1)!, path.at(-1)!)) > step * 0.3) out.push(path.at(-1)!); else out[out.length - 1] = path.at(-1)!;
  return out;
}
/** Laid rope of three strands along a path. From afar, and where `plain` says so, it is one round cord. */
export function rope(p: Piece, path: readonly Vec3[], r: number, color = '#c9b48a', { plain = false, finish = 'canvas' }: { plain?: boolean; finish?: Surface['finish'] } = {}): void {
  const { b } = p, brush = p.paint({ finish, color });
  if (plain || b.quality < 0.7) { b.tube(brush, path, r, { segments: 6 }); return; }
  const at = paced(path, r * 1.5), turn = r * 7.5;
  let side: Vec3 | null = null;
  const frames = at.map((q, i) => { const d = unit(subtract(at[Math.min(at.length - 1, i + 1)]!, at[Math.max(0, i - 1)]!)), seed: Vec3 = side ?? (Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]); side = unit(subtract(seed, scale(d, dot(seed, d)))); return { q, s: side, o: cross(d, side) }; });
  for (let k = 0; k < 3; k++) b.tube(brush, frames.map(({ q, s, o }, i) => { const a = k / 3 * TAU + i * r * 1.5 / turn * TAU; return add(q, add(scale(s, Math.cos(a) * r * 0.5), scale(o, Math.sin(a) * r * 0.5))); }), r * 0.56, { segments: 5 });
}
/** Points of a cord that hangs between two others, `sag` metres deep. */
export const hung = (from: Vec3, to: Vec3, sag: number, n = 10): Vec3[] => many(n + 1, (i) => { const t = i / n, q = lerp(from, to, t); return [q[0], q[1] - sag * 4 * t * (1 - t), q[2]]; });

/** A chain between points: every other link stands across. */
export function chain(p: Piece, path: readonly Vec3[], link = 0.03, surface: Surface = IRON): void {
  const { b } = p, wire = link * 0.13, pitch = link - wire * 2, at = paced(path, pitch), brush = p.paint(surface);
  at.slice(1).forEach((to, i) => b.along(at[i]!, to, (l) => {
    const h = l + wire * 2.2, w = link * 0.34, up = i % 2 === 0, ring = many(10, (k): Vec3 => { const a = k / 10 * TAU, x = Math.cos(a) * w, y = l / 2 + Math.sin(a) * w + Math.sign(Math.round(Math.sin(a) * 100)) * (h / 2 - w); return up ? [x, y, 0] : [0, y, x]; });
    b.tube(brush, ring, wire, { segments: 5, closed: true });
  }));
}

/** A wheel whose axle runs along the local Y: rim, hub and spokes, its middle at the origin. */
export function wheel(p: Piece, r: number, { rim = r * 0.09, wide = rim, hub = r * 0.16, spokes = 6, surface = IRON, spoke = rim * 0.45 }: { rim?: number; wide?: number; hub?: number; spokes?: number; surface?: Surface; spoke?: number } = {}): void {
  const { b } = p, brush = p.paint(surface), e = Math.min(rim, wide) * 0.2;
  b.lathe(brush, [0, 0, 0], [[r - rim, wide / 2 - e], [r - rim, -wide / 2 + e], [r - rim + e, -wide / 2], [r - e, -wide / 2], [r, -wide / 2 + e], [r, wide / 2 - e], [r - e, wide / 2], [r - rim + e, wide / 2], [r - rim, wide / 2 - e]], Math.round(26 + r * 30), 50);
  b.lathe(brush, [0, 0, 0], [[0, -wide * 0.7], [hub, -wide * 0.7], [hub, wide * 0.7], [0, wide * 0.7]], 14);
  for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; b.cylinder(brush, [Math.cos(a) * hub * 0.8, 0, Math.sin(a) * hub * 0.8], [Math.cos(a) * (r - rim * 0.7), 0, Math.sin(a) * (r - rim * 0.7)], spoke, { segments: 7, bevel: 0, caps: false }); }
}
/** A turned wooden grip around the local Y from 0 to `h`, polished lighter where a palm holds it. */
export function grip(p: Piece, h: number, r: number, color = '#8a5a34', worn = true): void {
  const { b } = p;
  b.lathe(p.paint(wood(color, 'cherry')), [0, 0, 0], [[r * 0.62, 0], [r * 0.8, h * 0.05], [r * 0.72, h * 0.12]], 14);
  b.lathe(p.paint(wood(worn ? blend(color, '#d9b487', 0.35) : color, 'cherry')), [0, 0, 0], [[r * 0.72, h * 0.12], [r, h * 0.42], [r * 0.96, h * 0.7], [r * 0.8, h * 0.88]], 14);
  b.lathe(p.paint(wood(color, 'cherry')), [0, 0, 0], [[r * 0.8, h * 0.88], [r * 0.84, h * 0.94], [r * 0.6, h], [0, h]], 14);
}
/** A picture frame around `w` by `h`, its back at z = 0. */
export function frame(p: Piece, surface: Surface, [x, y, z]: Vec3, w: number, h: number, { wide = 0.02, deep = 0.02 }: { wide?: number; deep?: number } = {}): void {
  const { b } = p, e = Math.min(0.004, wide * 0.25), a = w / 2 + wide / 2, c = h / 2 + wide / 2;
  b.sweep(p.paint(surface), [[-wide / 2, 0], [-wide / 2, deep * 0.8], [e - wide / 2, deep * 0.86], [wide / 2 - e, deep], [wide / 2, deep - e], [wide / 2, 0]], [[x - a, y - c, z], [x + a, y - c, z], [x + a, y + c, z], [x - a, y + c, z]], { closed: true, up: [0, 0, 1] });
}
/** A cord, wire or hose of a round section along a soft curve. */
export const cord = (p: Piece, path: readonly Vec3[], r: number, surface: Surface, smooth = 4): void => { p.b.tube(p.paint(surface), path, r, { segments: r > 0.006 ? 8 : 5, smooth }); };
/** A board of joinery between two corners, its edges eased. */
export const board = (p: Piece, surface: Surface, min: Vec3, max: Vec3, bevel = 0.003, upright = false): void => { p.b.box(p.paint(surface), min, max, { bevel, upright }); };
/** Small parts without a baked shadow of their own. */
export const bit = (p: Piece, surface: Surface, min: Vec3, max: Vec3, bevel = 0.001): void => { p.b.box(p.paint(surface), min, max, { ...LOOSE, bevel }); };

/** Letters as parts of the thing itself, upright and facing +Z, their middle at `at`: sprayed through a plate, painted, or cast in metal and `deep` high. No ground around them shows. */
export function letters(p: Piece, surface: Surface, text: string, [x, y, z]: Vec3, size: number, { thick = 0.15, deep = 0, stencil = false }: { thick?: number; deep?: number; stencil?: boolean } = {}): void {
  const { b } = p, brush = p.paint(surface), { wide, strokes } = strokesOf(text), t = thick * size / 2;
  for (const stroke of strokes) {
    const path = stroke.map(([u, v]): readonly [number, number] => [x + (u - wide / 2) * size, y + (v - 0.5) * size]), n = path.length;
    if (n === 1) { b.box(brush, [path[0]![0] - t * 1.2, path[0]![1] - t * 1.2, z - 0.0004], [path[0]![0] + t * 1.2, path[0]![1] + t * 1.2, z + Math.max(deep, 0.0004)], LOOSE); continue; }
    const side = path.map((_, i): readonly [number, number] => { const a = path[Math.max(0, i - 1)]!, c = path[i]!, e = path[Math.min(n - 1, i + 1)]!, l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, m = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1, d = i ? [(c[0] - a[0]) / l, (c[1] - a[1]) / l] : [(e[0] - c[0]) / m, (e[1] - c[1]) / m], g = i < n - 1 ? [(e[0] - c[0]) / m, (e[1] - c[1]) / m] : d, s = [-(d[1]! + g[1]!), d[0]! + g[0]!], q = Math.hypot(s[0]!, s[1]!) || 1, k = Math.min(1.6, 1 / Math.max(0.3, (s[0]! * -d[1]! + s[1]! * d[0]!) / q)); return [s[0]! / q * t * k, s[1]! / q * t * k]; });
    for (let i = 0; i + 1 < n; i++) {
      // The plate holds the insides of its letters with bridges.
      const [a, c] = [path[i]!, path[i + 1]!], cut = stencil && Math.hypot(c[0] - a[0], c[1] - a[1]) > size * 0.45 ? [[0, 0.44], [0.56, 1]] : [[0, 1]];
      for (const [f, g] of cut) { const at = (k: number, e: number, up: number): Vec3 => [a[0] + (c[0] - a[0]) * k + (side[i]![0] + (side[i + 1]![0] - side[i]![0]) * k) * e, a[1] + (c[1] - a[1]) * k + (side[i]![1] + (side[i + 1]![1] - side[i]![1]) * k) * e, z + up]; b.polygon(brush, [at(f!, -1, deep), at(g!, -1, deep), at(g!, 1, deep), at(f!, 1, deep)], { bake: false }); if (deep) for (const e of [-1, 1]) b.polygon(brush, e < 0 ? [at(f!, -1, 0), at(g!, -1, 0), at(g!, -1, deep), at(f!, -1, deep)] : [at(g!, 1, 0), at(f!, 1, 0), at(f!, 1, deep), at(g!, 1, deep)], { bake: false }); }
    }
  }
}

/** A block whose eight corners are where `at` puts those of a cube from 0 to 1: tapered, leaning or sloping, its edges taken off by `ease` metres. For cases, legs and lids that are no boxes. */
export function chunk(b: MeshBuilder, brush: Brush, at: (u: number, v: number, w: number) => Vec3, ease = 0.0015, upright = false): void {
  // A mesh's grain runs along X: what is to have it upright is built lying and set up.
  if (upright) { b.place([0, 0, 0], 0, () => chunk(b, brush, (u, v, w) => { const [x, y, z] = at(u, v, w); return [y, -x, z]; }, ease), { roll: 90 }); return; }
  const mid = at(0.5, 0.5, 0.5), long = [length(subtract(at(1, 0.5, 0.5), at(0, 0.5, 0.5))), length(subtract(at(0.5, 1, 0.5), at(0.5, 0, 0.5))), length(subtract(at(0.5, 0.5, 1), at(0.5, 0.5, 0)))], cut = long.map((l) => Math.min(0.3, ease / Math.max(1e-6, l)));
  // Three points for each corner, one on each face that meets there.
  const points: Vec3[] = [], id = (i: number, j: number, k: number, face: number): number => (i * 4 + j * 2 + k) * 3 + face;
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) for (const face of [0, 1, 2]) { const q = [i, j, k].map((c, n) => (n === face ? c : c ? 1 - cut[n]! : cut[n]!)) as [number, number, number]; points.push(at(...q)); }
  const triangles: [number, number, number][] = [], add3 = (a: number, c: number, e: number): void => { const [p, q, r] = [points[a]!, points[c]!, points[e]!], n = cross(subtract(q, p), subtract(r, p)); triangles.push(dot(n, subtract(scale(add(add(p, q), r), 1 / 3), mid)) >= 0 ? [a, c, e] : [a, e, c]); };
  const pick = (face: number, c: number, s: number, t: number): number => { const q = [0, 0, 0]; q[face] = c; q[(face + 1) % 3] = s; q[(face + 2) % 3] = t; return id(q[0]!, q[1]!, q[2]!, face); };
  for (const face of [0, 1, 2]) for (const c of [0, 1]) { add3(pick(face, c, 0, 0), pick(face, c, 1, 0), pick(face, c, 1, 1)); add3(pick(face, c, 0, 0), pick(face, c, 1, 1), pick(face, c, 0, 1)); }
  // The strips along the edges, and what is left of the corners.
  if (ease > 0) {
    for (const axis of [0, 1, 2]) for (const s of [0, 1]) for (const t of [0, 1]) { const f = (axis + 1) % 3, g = (axis + 2) % 3, end = (e: number, face: number): number => { const q = [0, 0, 0]; q[axis] = e; q[f] = s; q[g] = t; return id(q[0]!, q[1]!, q[2]!, face); }; add3(end(0, f), end(1, f), end(1, g)); add3(end(0, f), end(1, g), end(0, g)); }
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) add3(id(i, j, k, 0), id(i, j, k, 1), id(i, j, k, 2));
  }
  b.mesh(brush, points, triangles, 30);
}
/** A thread, a string or a strap wound on itself: `turns` rings that lie a little beside each other, around the local Y. */
export const wound = (b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, r: number, thick: number, turns: number, high: number, n = 22): void => { b.tube(brush, many(Math.round(turns * n) + 1, (i): Vec3 => { const t = i / (turns * n), a = i / n * TAU, k = r * (1 + 0.02 * Math.sin(a * 0.7 + i)); return [x + Math.cos(a) * k, y + high * t, z + Math.sin(a) * k]; }), thick, { segments: 5 }); };
