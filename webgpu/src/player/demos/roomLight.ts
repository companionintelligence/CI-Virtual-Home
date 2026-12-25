import { DataUtils, Triangle, Vector3, Vector4 } from 'three/webgpu';
import type { LightField } from '../../light/LightField';
import type { HomePlan } from '../../scene/plan';

/** Metres around a thing within which surfaces tell its light, and how many of them are asked. */
const REACH = 1.6, SPOTS = 24;

/** Places in the light on file, and how much each counts. */
export type Spots = readonly { texel: number; share: number }[];

/** Reads the light on file for things that a story puts into a room, from what falls on the surfaces around them. */
export class RoomLight {
  /** Three corners and their places in the atlas, by triangle. */
  private readonly corners: Float32Array;
  private readonly charts: Float32Array;

  constructor({ batches, atlas: { width, height, shadeRow } }: Pick<HomePlan, 'batches' | 'atlas'>, private readonly light: Pick<LightField, 'map' | 'width'>, zone: number) {
    const corners: number[] = [], charts: number[] = [];
    for (const { kind, ranges, positions, occlusion, indices } of batches) {
      if (kind !== 'surface' && kind !== 'floor') continue;
      for (const { start, count } of ranges.filter((r) => r.zone === zone)) for (let i = start; i < start + count; i += 3) {
        const vertices = [indices[i]!, indices[i + 1]!, indices[i + 2]!], places = vertices.flatMap((v) => [occlusion[v * 2]! / 65535 * width, occlusion[v * 2 + 1]! / 65535 * height]);
        // Small parts have no chart; they stand among others that do.
        if (places.some((place, k) => k % 2 === 1 && place > shadeRow)) continue;
        for (const v of vertices) corners.push(positions[v * 3]!, positions[v * 3 + 1]!, positions[v * 3 + 2]!);
        charts.push(...places);
      }
    }
    this.corners = Float32Array.from(corners);
    this.charts = Float32Array.from(charts);
  }

  /** Where to read it for something at `at`: nearby, and on surfaces that face the way it does, if it faces one. */
  around(at: Vector3, facing: Vector3 | null): Spots {
    const { corners, charts, light: { width } } = this, found: { texel: number; share: number }[] = [], shape = new Triangle(), near = new Vector3(), normal = new Vector3(), part = new Vector3();
    for (let t = 0; t < charts.length / 6; t++) {
      const k = t * 9;
      if ([0, 1, 2].some((axis) => { const [a, b, c] = [corners[k + axis]!, corners[k + 3 + axis]!, corners[k + 6 + axis]!], p = at.getComponent(axis); return Math.min(a, b, c) > p + REACH || Math.max(a, b, c) < p - REACH; })) continue;
      shape.a.fromArray(corners, k); shape.b.fromArray(corners, k + 3); shape.c.fromArray(corners, k + 6);
      const away = shape.closestPointToPoint(at, near).distanceTo(at), area = shape.getArea();
      if (away > REACH || area < 1e-4 || !shape.getBarycoord(near, part)) continue;
      const alike = facing ? Math.max(0.02, shape.getNormal(normal).dot(facing)) : 1;
      // A step in from the edge, where the chart ends.
      const [u, v] = [0, 1].map((side) => [part.x, part.y, part.z].reduce((sum, w, corner) => sum + (w * 0.8 + 0.2 / 3) * charts[t * 6 + corner * 2 + side]!, 0)) as [number, number];
      found.push({ texel: Math.floor(v) * width + Math.floor(u), share: alike * Math.min(area, 0.3) / (away * away + 0.06) });
    }
    const most = found.sort((a, b) => b.share - a.share).slice(0, SPOTS), whole = most.reduce((sum, { share }) => sum + share, 0);
    return most.map(({ texel, share }) => ({ texel, share: share / whole }));
  }

  /** Lux as it is mixed now: red, green and blue, and that of fires. A last number below zero says that nothing is on file. */
  read(spots: Spots, into = new Vector4()): Vector4 {
    into.set(0, 0, 0, spots.length > 0 ? 0 : -1);
    for (const { texel, share } of spots) for (let i = 0; i < 4; i++) into.setComponent(i, into.getComponent(i) + DataUtils.fromHalfFloat(this.light.map[texel * 4 + i]!) * share);
    return into;
  }
}
