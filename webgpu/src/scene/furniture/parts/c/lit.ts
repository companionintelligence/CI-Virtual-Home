import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';

/** A field of light to paint on, its corner at the lower left. `bend` gives the place of a point across a curved screen and out from it. */
export interface Glass { w: number; h: number; z: number; bend?: (x: number, out: number) => Vec2 }

/** Shapes on a lit panel, of one color or with one for each corner that run into each other. Those that overlap take a higher `level`, a quarter of a millimetre in front. */
export const lit = (p: Piece, { w, h, z, bend = (x, out) => [x, out] }: Glass) => (points: readonly Vec2[], colors: string | readonly string[], level = 0): void => {
  const corners = points.map(([x, y], i) => { const [px, pz] = bend(Math.min(w, Math.max(0, x)) - w / 2, z + level * 0.00025); return { at: [px, Math.min(h, Math.max(0, y)), pz] as Vec3, brush: p.paint({ finish: 'gloss', color: typeof colors === 'string' ? colors : colors[i]! }, 'screen') }; });
  if (corners.reduce((sum, { at: a }, i) => { const c = corners[(i + 1) % corners.length]!.at; return sum + a[0] * c[1] - c[0] * a[1]; }, 0) < 0) corners.reverse();
  const { brush } = corners[0]!, first = brush.batch.vertices;
  p.b.polygon(brush, corners.map((c) => c.at), { bake: false });
  corners.forEach((c, i) => { if (first + i < brush.batch.vertices) brush.batch.tints[first + i] = c.brush.tint; });
};
