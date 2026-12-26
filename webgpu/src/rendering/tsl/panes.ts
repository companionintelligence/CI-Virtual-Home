import type { Node } from 'three/webgpu';
import { Fn, cameraViewMatrix, cross, faceDirection, float, normalView, normalWorldGeometry, normalize, select, uv, vec3, vec4 } from 'three/tsl';

type V3 = Node<'vec3'>;

/** Radians by which a pane hangs out of true at most, and by which the seal around it draws its edges in. */
const TILT = 0.012, DRAWN = 0.006;
/** Panes narrower than this, in metres, lie flat: what they mirror is too small to tell. */
const WIDE = 0.3;
/** Steps in which a pane's own numbers are kept. */
const STEPS = 1023;

/** What there is of glass in a home: corners, the way they face and which of them belong together. */
interface Glazing { positions: ArrayLike<number>; /** Four numbers a corner, of which three are the normal in 32767ths. */ normals: ArrayLike<number>; indices: ArrayLike<number> }

/**
 * Gives every pane numbers of its own, kept in its texture coordinates: twice a whole number from 0 to `STEPS`, plus the place in the pane from 0 to 1. No two windows of a real
 * house hang alike, and one sees it in the sky they mirror. Curved glass gets the numbers of a pane that hangs true.
 */
export function hangPanes({ positions, normals, indices }: Glazing): Float32Array<ArrayBuffer> {
  const count = positions.length / 3, first = Int32Array.from({ length: count }, (_, i) => i), places = new Float32Array(count * 2).fill(STEPS - 0.5), panes = new Map<number, number[]>();
  const root = (i: number): number => { while (first[i] !== i) i = first[i] = first[first[i]!]!; return i; };
  for (let i = 0; i < indices.length; i += 3) for (const k of [1, 2]) { const a = root(indices[i]!), b = root(indices[i + k]!); if (a !== b) first[Math.max(a, b)] = Math.min(a, b); }
  for (let i = 0; i < count; i++) { const own = panes.get(root(i)); if (own) own.push(i); else panes.set(i, [i]); }
  for (const corners of panes.values()) {
    const n = [0, 1, 2].map((k) => normals[corners[0]! * 4 + k]! / 32767), flat = Math.hypot(n[0]!, n[2]!);
    if (corners.length < 3 || flat < 0.1 || corners.some((i) => n.some((v, k) => Math.abs(normals[i * 4 + k]! / 32767 - v) > 0.01))) continue;
    // Across and up in the plane of the pane.
    const across = [n[2]! / flat, 0, -n[0]! / flat], up = [n[1]! * across[2]!, n[2]! * across[0]! - n[0]! * across[2]!, -n[1]! * across[0]!], along = (axis: number[], i: number): number => axis[0]! * positions[i * 3]! + axis[1]! * positions[i * 3 + 1]! + axis[2]! * positions[i * 3 + 2]!;
    const [u, v] = [across, up].map((axis) => corners.map((i) => along(axis, i))) as [number[], number[]], [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
    if (u1 - u0 < WIDE || v1 - v0 < WIDE) continue;
    const seed = [u0 + u1, v0 + v1, along(n, corners[0]!)].reduce((h, value) => Math.imul(h ^ Math.round(value * 50), 0x9e3779b1) ^ (h >>> 15), 0x2545f491), roll = (turn: number): number => ((Math.imul(seed ^ (seed >>> 13), turn) >>> 9) % (STEPS + 1)) * 2;
    const [a, b] = [roll(0x85ebca6b), roll(0xc2b2ae35)];
    corners.forEach((i, k) => { places[i * 2] = a + (u[k]! - u0) / (u1 - u0); places[i * 2 + 1] = b + (v[k]! - v0) / (v1 - v0); });
  }
  return places;
}

/** 1 on glass that `hangPanes` found to be curved or narrow, 0 on panes. */
export const curvedGlass = (): Node<'float'> => { const off = uv().sub(STEPS - 0.5).abs(); return select(off.x.add(off.y).lessThan(1e-3), float(1), float(0)) as unknown as Node<'float'>; };

/** The normal of glass whose texture coordinates come from `hangPanes`, in view space: a little out of true, and drawn in along the seal around it. */
export const paneNormal = (): V3 => Fn(() => {
  const at = uv().toVar(), own = at.div(2).floor().toVar(), place = at.sub(own.mul(2)).sub(0.5).toVar(), n = normalize(normalWorldGeometry).toVar(), level = n.y.abs().greaterThan(0.99);
  const across = select(level, vec3(1, 0, 0), normalize(cross(vec3(0, 1, 0), n))).toVar(), up = cross(n, across).toVar(), out = own.div(STEPS).mul(2).sub(1).mul(TILT).add(place.mul(place).mul(place).mul(8 * DRAWN)).toVar();
  return normalView.add(cameraViewMatrix.mul(vec4(across.mul(out.x).add(up.mul(out.y)), 0)).xyz.mul(faceDirection)).normalize();
})() as unknown as V3;
