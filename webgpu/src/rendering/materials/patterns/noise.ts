import { Color, Vector2, Vector3, type Node, type UniformNode } from 'three/webgpu';
import { Fn, If, Loop, atan, bitXor, float, floor, int, mix, shiftRight, sin, uint, uniform, uvec3, vec2, vec3, vec4 } from 'three/tsl';

export type F = Node<'float'>;
export type V2 = Node<'vec2'>;
export type V3 = Node<'vec3'>;
export type V4 = Node<'vec4'>;
/** A linear albedo. */
export type Tone = readonly [number, number, number];
export type Pair = readonly [number, number];

/** What a pattern says about one point. */
export interface SurfaceNodes {
  /** 0 = deepest joint, 1 = face of the material. */
  height: F;
  /** Linear albedo. */
  albedo: V3;
  roughness: F;
  /** How much of a paint's color takes here: 1 on the face, less in joints and on inclusions, which keep their own. */
  take: F;
}

export const v2 = (x: F | number, y: F | number): V2 => vec2(x as F, y as F) as unknown as V2;
export const v3 = (x: F | number, y: F | number, z: F | number): V3 => vec3(x as F, y as F, z as F) as unknown as V3;
/** 0 to 1 as x runs from a to b, with a soft start and end; b may be below a. */
export const ramp = (a: F | number, b: F | number, x: F): F => {
  const t = x.sub(a as F).div(float(b as F).sub(a as F)).clamp(0, 1).toVar();
  return t.mul(t).mul(t.mul(-2).add(3)) as unknown as F;
};

/** Where a whole-numbered cell falls in a tile of `period` cells. The half keeps an inexact division from landing one period off. */
export const wrap = <T extends F | V2>(cell: T, period: F | V2 | number): T => { const at = cell as F, tile = period as F; return at.sub(floor(at.add(0.5).div(tile)).mul(tile)) as unknown as T; };

/** Three even random numbers for a whole-numbered cell (PCG, Jarzynski and Olano 2020). */
const pcg = Fn(([cell, salt]: [V2, F]) => {
  const v = uvec3(cell.x.toInt().toUint(), cell.y.toInt().toUint(), salt.toInt().toUint()).mul(uint(1664525) as unknown as Node<'uvec3'>).add(uint(1013904223) as unknown as Node<'uvec3'>).toVar();
  const stir = (): void => { v.x.addAssign(v.y.mul(v.z)); v.y.addAssign(v.z.mul(v.x)); v.z.addAssign(v.x.mul(v.y)); };
  stir();
  v.assign(bitXor(v as unknown as Node<'uint'>, shiftRight(v as unknown as Node<'uint'>, uvec3(16, 16, 16) as unknown as Node<'uint'>)));
  stir();
  return vec3(v).mul(1 / 4294967296);
}).setLayout({ name: 'pcg', type: 'vec3', inputs: [{ name: 'cell', type: 'vec2' }, { name: 'salt', type: 'float' }] });
export const rand = (cell: V2, salt: F | number): V3 => pcg(cell, float(salt as F)) as unknown as V3;

const PLACE = [{ name: 'at', type: 'vec2' }, { name: 'period', type: 'vec2' }] as const;

/** Gradient noise, about -1 to 1, that repeats after `period` whole cells. */
const gradientNoise = Fn(([at, period, salt]: [V2, V2, F]) => {
  const i = floor(at).toVar(), f = at.sub(i).toVar(), w = f.mul(f).mul(f).mul(f.mul(f.mul(6).sub(15)).add(10)).toVar();
  const corner = (x: number, y: number): F => rand(wrap(i.add(vec2(x, y)) as unknown as V2, period), salt).xy.mul(2).sub(1).dot(f.sub(vec2(x, y))) as unknown as F;
  return mix(mix(corner(0, 0), corner(1, 0), w.x), mix(corner(0, 1), corner(1, 1), w.x), w.y).mul(1.7);
}).setLayout({ name: 'gradientNoise', type: 'float', inputs: [...PLACE, { name: 'salt', type: 'float' }] });
/** `at` runs 0 to 1 over the tile, `cells` are whole numbers. */
export const noise = (at: V2, cells: V2, salt: F | number = 0): F => gradientNoise(at.mul(cells) as unknown as V2, cells, float(salt as F)) as unknown as F;

const fractal = Fn(([at, period, octaves, salt]: [V2, V2, F, F]) => {
  const sum = float(0).toVar(), gain = float(0.55).toVar(), place = vec2(at).toVar(), cells = vec2(period).toVar();
  Loop(int(octaves), ({ i }) => {
    sum.addAssign(gradientNoise(place as unknown as V2, cells as unknown as V2, salt.add(float(i).mul(17)) as unknown as F).mul(gain));
    place.mulAssign(2); cells.mulAssign(2); gain.mulAssign(0.52);
  });
  return sum;
}).setLayout({ name: 'fractal', type: 'float', inputs: [...PLACE, { name: 'octaves', type: 'float' }, { name: 'salt', type: 'float' }] });
/** Fractal noise, about -1 to 1. */
export const fbm = (at: V2, cells: V2, octaves: number, salt: F | number = 0): F => fractal(at.mul(cells) as unknown as V2, cells, float(octaves), float(salt as F)) as unknown as F;

/**
 * Irregular cells around scattered points: x = distance to the nearest border, yz = offset to the cell's point, w = the cell's
 * number. Lengths are in metres; `unit` is the size of one grid cell, `round` the radius to which corners are worn.
 */
const scattered = Fn(([at, period, unit, jitter, salt, round]: [V2, V2, V2, F, F, F]) => {
  const i = floor(at).toVar(), f = at.sub(i).toVar(), best = float(1e9).toVar(), nearest = vec2(0).toVar(), home = vec2(0).toVar(), border = float(1e9).toVar(), worn = float(0).toVar();
  const point = (cell: V2): V2 => rand(wrap(i.add(cell) as unknown as V2, period), salt).xy.sub(0.5).mul(jitter).add(0.5).add(cell).sub(f).mul(unit) as unknown as V2;
  const grid = (reach: number, visit: (cell: V2) => void): void => { Loop({ start: int(-reach), end: int(reach + 1), type: 'int', name: 'gy' } as never, { start: int(-reach), end: int(reach + 1), type: 'int', name: 'gx' } as never, (({ gx, gy }: { gx: Node<'int'>; gy: Node<'int'> }) => { visit(vec2(float(gx), float(gy)) as unknown as V2); }) as never); };
  grid(1, (cell) => {
    const to = point(cell).toVar(), d = to.dot(to).toVar();
    If(d.lessThan(best), () => { best.assign(d); nearest.assign(to); home.assign(cell); });
  });
  grid(2, (cell) => {
    const to = point(home.add(cell) as unknown as V2).toVar(), across = to.sub(nearest).toVar(), d = across.dot(across).toVar();
    If(d.greaterThan(1e-12), () => { const far = nearest.add(to).mul(0.5).dot(across.mul(d.inverseSqrt())).toVar(); border.assign(border.min(far)); worn.addAssign(far.div(round.max(1e-4)).negate().exp()); });
  });
  If(round.greaterThan(0), () => { border.assign(worn.max(1e-30).log().mul(round).negate()); });
  const cell = wrap(i.add(home) as unknown as V2, period).toVar();
  return vec4(border, nearest, cell.x.add(cell.y.mul(period.x)));
}).setLayout({ name: 'scattered', type: 'vec4', inputs: [...PLACE, { name: 'unit', type: 'vec2' }, { name: 'jitter', type: 'float' }, { name: 'salt', type: 'float' }, { name: 'round', type: 'float' }] });
export const voronoi = (at: V2, cells: V2, size: V2, jitter: F | number, salt: number, round: F | number = 0): V4 => scattered(at.mul(cells) as unknown as V2, cells, size.div(cells) as unknown as V2, float(jitter as F), float(salt), float(round as F)) as unknown as V4;

/**
 * Round or long spots, at most one per cell: x = 1 in the middle of a spot falling to 0 at its rim, yz = random numbers of the spot.
 * `share` is the part of the cells that hold one; the cell's shape is the spot's shape.
 */
const spotted = Fn(([at, period, share, salt]: [V2, V2, F, F]) => {
  // Each row is slid along, so that spots never line up in columns.
  const here = vec2(at.x.add(rand(v2(wrap(floor(at.y) as unknown as F, period.y), 3), salt.add(9) as unknown as F).x.mul(period.x)), at.y).toVar();
  const i = floor(here).toVar(), home = wrap(i as unknown as V2, period), own = rand(home, salt).toVar(), more = rand(home, salt.add(5) as unknown as F).toVar();
  // Many small ones, few large; two swells bend each outline so that none is a disc.
  const radius = own.z.mul(own.z).mul(own.z).mul(0.3).add(0.08).toVar(), middle = own.xy.sub(0.5).mul(float(1).sub(radius.mul(2.6))).add(0.5), to = here.sub(i).sub(middle).toVar(), turn = atan(to.y, to.x).toVar();
  const outline = sin(turn.mul(2).add(more.y.mul(6.28))).mul(0.2).add(sin(turn.mul(5).add(more.z.mul(6.28))).mul(0.1)).add(1);
  const inside = float(1).sub(to.length().div(radius.mul(outline))).max(0);
  return vec3(inside.mul(more.x.lessThan(share).select(1, 0)), more.y, more.z);
}).setLayout({ name: 'spotted', type: 'vec3', inputs: [...PLACE, { name: 'share', type: 'float' }, { name: 'salt', type: 'float' }] });
export const spots = (at: V2, cells: V2, share: F | number, salt: number): V3 => spotted(at.mul(cells) as unknown as V2, cells, float(share as F), float(salt)) as unknown as V3;

export type Value = number | Pair | Tone;
type NodeOf<T> = T extends number ? UniformNode<'float', number> : T extends Tone ? UniformNode<'vec3', Vector3> : UniformNode<'vec2', Vector2>;
export type Uniforms<T> = { readonly [K in keyof T]-?: NodeOf<T[K]> };

/** One uniform per parameter, of the type its default has. */
export function uniformsFor<T extends Record<keyof T, Value>>(defaults: T): Uniforms<T> {
  return Object.fromEntries(Object.entries<Value>(defaults).map(([key, value]) => [key, typeof value === 'number' ? uniform(value) : value.length === 2 ? uniform(new Vector2(...value)) : uniform(new Vector3(...value))])) as unknown as Uniforms<T>;
}

export function assign<T extends Record<keyof T, Value>>(uniforms: Uniforms<T>, values: T): void {
  for (const [key, value] of Object.entries<Value>(values)) {
    const node = uniforms[key as keyof T] as unknown as { value: unknown };
    if (typeof value === 'number') node.value = value; else (node.value as Vector2 | Vector3 | Color).set(...value as [number, number, number]);
  }
}

/** Whole cells per tile for something about `feature` metres across, so that it repeats without a seam. */
export const cellsFor = (size: Pair, feature: number | Pair): Pair => { const [x, y] = typeof feature === 'number' ? [feature, feature] : feature; return [Math.max(1, Math.round(size[0] / x)), Math.max(1, Math.round(size[1] / y))]; };

/** A family of finishes: one shader, whose parameters are uniforms. */
export interface Family<T extends Record<keyof T, Value>> {
  defaults: T;
  /** Parameters given as sizes in metres, which the shader reads as whole cells per tile. */
  sizes: readonly (keyof T)[];
  /** `at` runs 0 to 1 over a tile of `size` metres; `depth` is the metres that `height` spans. */
  build(at: V2, u: Uniforms<T>, size: V2, depth: F): SurfaceNodes;
}
export const inCells = <T extends Record<keyof T, Value>>({ defaults, sizes }: Family<T>, values: Partial<T>, size: Pair): T => {
  const all = { ...defaults, ...values };
  for (const key of sizes) all[key] = cellsFor(size, all[key] as number | Pair) as T[keyof T];
  return all;
};
