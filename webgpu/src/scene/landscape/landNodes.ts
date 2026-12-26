import type { Node, Texture } from 'three/webgpu';
import { atan, cameraPosition, dFdx, dFdy, float, floor, fract, hash, length, max, mix, mx_noise_float, normalWorldGeometry, normalize, positionWorld, smoothstep, texture, transformNormalToView, vec2, vec3 } from 'three/tsl';
import { CLUMPS } from './clumps';

export type F = Node<'float'>; export type V2 = Node<'vec2'>; export type V3 = Node<'vec3'>;

/** Land as it is painted, layer over layer: its color, the slope of what grows on it, and how much of the ground that hides. */
export interface Ground { color: V3; slope: V2; hidden: F }
export interface Growth {
  /** Metres from one clump to the next: tufts 0.3, shrubs 1.7, treetops 7. */ size: number; /** Radians the pattern is turned. */ turn: number;
  /** Share of the ground covered, 0 to 1. */ cover: F; /** Color of a clump by its tone, 0 to 1. */ color: (tone: F) => V3; /** How much the clumps stand out. */ relief: number; /** How much darker they are at the foot, 0 to 1. */ depth: number;
}

/** A value from 0 to 1 for each whole number, below zero too, where `hash` alone gives the same one for all. */
export const drawn = (n: Node<'float'>): F => hash(n.add(1 << 20)) as unknown as F;

/** The view of the land in this pixel. */
export function landView(): { at: V2; far: F; /** Metres of ground across the pixel, the long way. */ span: F; noise: (metres: number, seed?: number) => F } {
  const at = positionWorld.xz as unknown as V2;
  return {
    at, far: length(at.sub(cameraPosition.xz)).toVar() as unknown as F, span: max(length(dFdx(at)), length(dFdy(at))).toVar() as unknown as F,
    noise: (metres, seed = 0) => mx_noise_float(vec3(at.x.div(metres), seed * 7.31, at.y.div(metres))) as unknown as F,
  };
}

/** Share of the ground that plants hide: standing apart on it, they close up as the view over them gets flatter. `upright` is their height against their width. */
export function hiddenBy(cover: Node<'float'>, upright: number): F {
  const facing = normalWorldGeometry.dot(normalize(cameraPosition.sub(positionWorld))).clamp(0.01, 0.99);
  return cover.mul(-1.15).mul(facing.mul(facing).oneMinus().sqrt().div(facing).mul(upright).add(1)).exp().oneMinus() as unknown as F;
}

/** Grows clumps over the ground. Their outlines soften as they shrink below a pixel, so the cover a stretch has stays the same however far off it is. */
export function grow(ground: Ground, map: Texture, span: F, { size, turn, cover, color, relief, depth }: Growth): Ground {
  const at = positionWorld.xz, c = Math.cos(turn), s = Math.sin(turn), tile = size * CLUMPS, read = texture(map, vec2(at.x.mul(c).sub(at.y.mul(s)), at.x.mul(s).add(at.y.mul(c))).div(tile)).toVar();
  const soft = span.div(size).mul(0.9).clamp(0, 1.1).toVar(), floorOf = cover.oneMinus().toVar(), mask = smoothstep(floorOf.sub(soft), floorOf.add(0.16).add(soft), read.z.add(soft.mul(0.12))).toVar();
  const leaning = read.xy.sub(0.5).mul(1 / 0.175).toVar(), slope = vec2(leaning.x.mul(c).add(leaning.y.mul(s)), leaning.y.mul(c).sub(leaning.x.mul(s))).mul(relief), shade = read.z.sub(0.62).mul(depth).add(1);
  return { color: mix(ground.color, color(read.w as unknown as F).mul(shade), mask) as unknown as V3, slope: mix(ground.slope, slope, mask) as unknown as V2, hidden: max(ground.hidden, mask) as unknown as F };
}

/** The view-space normal of grown ground over that of the bare one. */
export const grownNormal = (bare: V3, { slope, hidden }: Ground): V3 => normalize(mix(bare, transformNormalToView(normalize(normalWorldGeometry.sub(vec3(slope.x, 0, slope.y)))), hidden)) as unknown as V3;

export const TREETOPS = {
  broadleaf: (tone: F): V3 => mix(vec3(0.036, 0.062, 0.014), vec3(0.098, 0.128, 0.034), tone) as unknown as V3,
  conifer: (tone: F): V3 => mix(vec3(0.016, 0.034, 0.018), vec3(0.04, 0.066, 0.03), tone) as unknown as V3,
  maquis: (tone: F): V3 => mix(vec3(0.034, 0.042, 0.02), vec3(0.088, 0.094, 0.048), tone) as unknown as V3,
};

/**
 * Woods on far hills. Looking along the ground, a planar pattern shrinks to streaks, while real crowns stand up and hide each other; so
 * they are laid out by bearing and height as seen from the home, which they are too far from to give it away. Two layers of crowns, round
 * and slender, stand among each other; `needles` is the share of the slender ones. The pattern comes round every few degrees, which
 * stands of trees hide, a few hundred metres wide, each with a green and a share of slender crowns of its own.
 */
export function farWoods(ground: Ground, map: Texture, cover: F, needles: F, color: (tone: F) => V3): Ground {
  const p = positionWorld, reach = length(p.xz).toVar(), out = p.xz.div(reach).toVar(), bearing = atan(p.z, p.x), sway = mx_noise_float(vec3(out.mul(19), p.y.mul(0.024))).toVar(), stand = mx_noise_float(vec3(out.mul(6.3), p.y.mul(0.013).add(reach.mul(0.0017)))).toVar(), rise = p.y.div(reach).mul(15).add(reach.mul(0.0013)).add(sway.mul(0.1));
  // The bearing jumps by a full turn in the west: how fast the pattern runs across the screen is taken from the ground itself.
  const runs = (d: Node<'vec3'>): V2 => vec2(p.x.mul(d.z).sub(p.z.mul(d.x)).div(reach.mul(reach)).mul(9.55), d.y.div(reach).mul(15)) as unknown as V2, dx = runs(dFdx(p) as unknown as Node<'vec3'>).toVar(), dy = runs(dFdy(p) as unknown as Node<'vec3'>).toVar();
  const layer = (across: number, up: number, shift: number) => texture(map, vec2(bearing.mul(9.55 * across), rise.mul(up).add(shift))).grad(dx.mul(vec2(across, up)), dy.mul(vec2(across, up))).toVar(), round = layer(0.85, 0.9, 0), slender = layer(1.65, 0.8, 0.43);
  const read = mix(round, slender, smoothstep(-0.07, 0.07, slender.z.sub(round.z).add(needles.sub(0.5).mul(0.9).add(stand.mul(0.5))))).toVar(), mask = cover.mul(smoothstep(0.05, 0.3, read.z.add(cover.mul(0.35)))), lean = read.xy.sub(0.5).mul(2.4);
  // Seen from the side a crown faces the viewer and the sky at once.
  const facing = normalize(vec3(out.x.mul(-0.55).add(out.y.mul(lean.x)), lean.y.mul(-1).add(0.75), out.y.mul(-0.55).sub(out.x.mul(lean.x))));
  return { color: mix(ground.color, color(read.w.add(stand.mul(0.55)).clamp(0, 1) as unknown as F).mul(read.z.mul(0.75).add(0.55)).mul(sway.mul(0.3).add(1)).mul(vec3(stand.mul(0.34).add(1), stand.mul(0.1).add(1), stand.mul(-0.4).add(1))), mask) as unknown as V3, slope: mix(ground.slope, normalWorldGeometry.xz.sub(facing.xz.div(facing.y.max(0.2))), mask) as unknown as V2, hidden: max(ground.hidden, mask) as unknown as F };
}

/** Fields of one crop each, in rows that run along them where the land is not too `steep` for a plow, and `hedge`, 0 to 1, where a hedgerow parts two of them. */
export function fields({ at, far, noise }: ReturnType<typeof landView>, seed: number, steep: F): { color: V3; hedge: F } {
  const size = vec2(94, 62), on = vec2(at.x.mul(0.94).add(at.y.mul(0.34)), at.y.mul(0.94).sub(at.x.mul(0.34))).add(vec2(noise(41, 6), noise(41, 8)).mul(5)).div(size).toVar(), cell = floor(on).toVar(), pick = drawn(cell.x.mul(17).add(cell.y.mul(131)).add(seed % 61)).toVar(), along = pick.greaterThan(0.5).select(at.x, at.y) as unknown as F;
  const rows = fract(along.div(1.5)).sub(0.5).abs().mul(0.5).add(0.75), crop = mix(mix(vec3(0.21, 0.175, 0.075), vec3(0.075, 0.12, 0.03), smoothstep(0.2, 0.45, pick)), mix(vec3(0.27, 0.22, 0.1), vec3(0.12, 0.14, 0.045), smoothstep(0.7, 0.95, pick)), smoothstep(0.45, 0.7, pick));
  // A hedge stands on the line between two fields, where there is one.
  const line = floor(on.add(0.5)), off = on.sub(line).abs().mul(size).add(noise(3.3, 9).mul(1.1)), stands = (n: Node<'float'>): F => drawn(n.add(seed % 53)).greaterThan(0.3).select(float(1), float(0)) as unknown as F, near = vec2(far.mul(0.0012).add(1.5)), hedge = smoothstep(near.add(1.4), near, off);
  return {
    color: crop.mul(mix(rows, float(1), smoothstep(36, 120, far).max(smoothstep(0, 0.12, steep)).max(smoothstep(0.985, 0.95, normalWorldGeometry.y)))).mul(noise(48, 3).mul(0.3).add(noise(7, 5).mul(0.16)).add(1)) as unknown as V3,
    hedge: max(hedge.x.mul(stands(line.x.mul(23).add(cell.y.mul(191)))), hedge.y.mul(stands(line.y.mul(29).add(cell.x.mul(173)).add(7)))) as unknown as F,
  };
}

/** Streets, roofs and yards of a city as they lie to the horizon. */
export function roofs({ at, noise }: ReturnType<typeof landView>, seed: number, leafy: F): { color: V3; yards: F } {
  const block = vec2(82, 58), cell = floor(at.div(block)), inside = fract(at.div(block)).sub(0.5).abs().mul(block), street = smoothstep(36.5, 35.5, inside.x).mul(smoothstep(24.5, 23.5, inside.y)).toVar();
  const plot = floor(at.div(vec2(13.7, 19.3)).add(cell.mul(3.1))), pick = drawn(plot.x.mul(37).add(plot.y.mul(211)).add(seed % 89)).toVar(), tone = drawn(plot.x.mul(91).add(plot.y.mul(53)).add(7)), edge = fract(at.div(vec2(13.7, 19.3)).add(cell.mul(3.1))).sub(0.5).abs();
  const roof = mix(mix(vec3(0.19, 0.18, 0.17), vec3(0.42, 0.4, 0.37), tone), mix(vec3(0.17, 0.085, 0.055), vec3(0.09, 0.09, 0.095), tone), smoothstep(0.55, 0.6, pick)).mul(max(edge.x, edge.y).greaterThan(0.47).select(float(0.55), float(1)));
  return { color: mix(vec3(0.085, 0.085, 0.088), roof, street).mul(noise(60, 2).mul(0.2).add(1)) as unknown as V3, yards: street.mul(smoothstep(leafy.add(0.02), leafy.sub(0.02), pick)).mul(0.8) as unknown as F };
}
