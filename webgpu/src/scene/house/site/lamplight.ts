import type { MeshBuilder, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../sky';

/** How far light from a lamp is drawn, in distances of the lamp from what it lights. */
export const SPREAD = 2.6;
/** Lux that white stands for. */
export const WHITE_LUX = 90;

/**
 * Light of a lamp on the wall or the ground before it. Nothing out there is lit by lamps while it is drawn, so this lies on top and brightens what is there.
 * `at` is the place nearest to the lamp; `right` and `up` run along the surface and are as long as the lamp is far from it. It is drawn no further along `up` than `to`, both ways where `across` is given, which is the same for `right`.
 */
export function lamplight(b: MeshBuilder, at: Vec3, right: Vec3, up: Vec3, color: string, to = SPREAD, across?: number): void {
  const wide = across ?? SPREAD, low = across === undefined ? SPREAD : to;
  const { batch, tint } = b.batch(SKY, { finish: 'gloss', color }, 'glow', false), size = (v: Vec3): number => Math.hypot(...v), w = size(right), h = size(up);
  const normal: Vec3 = [(right[1] * up[2] - right[2] * up[1]) / (w * h), (right[2] * up[0] - right[0] * up[2]) / (w * h), (right[0] * up[1] - right[1] * up[0]) / (w * h)], n = b.directionToWorld(normal), t = b.directionToWorld([right[0] / w, right[1] / w, right[2] / w]);
  const [a, c, d, e] = ([[-wide, -low], [wide, -low], [wide, to], [-wide, to]] as const).map(([u, v]) => { const p = b.toWorld([at[0] + right[0] * u + up[0] * v, at[1] + right[1] * u + up[1] * v, at[2] + right[2] * u + up[2] * v]); return batch.vertex(p[0], p[1], p[2], n[0], n[1], n[2], t[0], t[1], t[2], 1, u, v, tint, 0, 0, 0); }) as [number, number, number, number];
  batch.triangle(a, c, d); batch.triangle(a, d, e);
}
