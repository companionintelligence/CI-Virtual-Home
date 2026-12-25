import { describe, expect, it } from 'vitest';
import { chartFlats } from '../src/scene/geometry/flats';
import { MeshBuilder, OPEN_CHART, type Batch, type Vec3 } from '../src/scene/geometry/MeshBuilder';

const ROOMS = [{ id: 'room', indoor: true }, { id: 'yard', indoor: false }], OAK = { finish: 'oak' } as const;
const corners = (batch: Batch): string[] => Array.from(batch.indices.subarray(0, batch.indexCount), (v) => [...batch.positions.subarray(v * 3, v * 3 + 3), ...batch.normals.subarray(v * 4, v * 4 + 4), ...batch.uvs.subarray(v * 2, v * 2 + 2), batch.tints[v]].join());
const spotOf = (b: MeshBuilder, batch: Batch, v: number): Vec3 => { const { origin, du, dv } = b.charts[batch.charts[v]!]!, s = batch.chartUvs[v * 2]!, t = batch.chartUvs[v * 2 + 1]!; return [0, 1, 2].map((k) => origin[k]! + du[k]! * s + dv[k]! * t) as unknown as Vec3; };

describe('charts for flat parts', () => {
  it('gives the large faces of a bevelled board built without shade a chart each and leaves its shape alone', () => {
    const b = new MeshBuilder(), brush = b.batch('room', OAK);
    b.box(brush, [0, 0.7, 0], [1.2, 0.74, 0.6], { bevel: 0.003, bake: false });
    const { batch } = brush, before = corners(batch), charts = b.charts.length;
    chartFlats(b, ROOMS);
    expect(corners(batch)).toEqual(before);
    const made = b.charts.slice(charts);
    expect(made.map((c) => c.normal.map(Math.round).join()).sort()).toEqual(['-1,0,0', '0,-1,0', '0,0,-1', '0,0,1', '0,1,0', '1,0,0']);
    for (const c of made) expect(c.shade).toBe(255);
    for (let i = 0; i < batch.indexCount; i++) {
      const v = batch.indices[i]!;
      expect(batch.charts[v]).not.toBe(OPEN_CHART);
      if (batch.charts[v]! > 0) spotOf(b, batch, v).forEach((x, k) => { expect(x).toBeCloseTo(batch.positions[v * 3 + k]!, 5); });
    }
    // The chamfers keep the corners they share, each known as the twin of a corner of a flat face.
    expect(batch.twins.length / 2).toBe(24);
    for (let i = 0; i < batch.twins.length; i += 2) for (let k = 0; k < 3; k++) expect(batch.positions[batch.twins[i]! * 3 + k]).toBe(batch.positions[batch.twins[i + 1]! * 3 + k]);
  });

  it('takes a border around something apart into its sides', () => {
    const b = new MeshBuilder(), brush = b.batch('room', OAK), outside: Vec3[] = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]], inside: Vec3[] = [[0.05, 0.05, 0], [1.95, 0.05, 0], [1.95, 1.95, 0], [0.05, 1.95, 0]];
    b.mesh(brush, [...outside, ...inside], outside.flatMap((_, i) => { const j = (i + 1) % 4; return [[i, j, 4 + j], [i, 4 + j, 4 + i]] as [number, number, number][]; }));
    const charts = b.charts.length;
    chartFlats(b, ROOMS);
    const sizes = b.charts.slice(charts).map(({ du, dv }) => [Math.hypot(...du), Math.hypot(...dv)].sort((p, q) => p - q));
    expect(sizes).toHaveLength(4);
    for (const [narrow, long] of sizes) { expect(narrow).toBeCloseTo(0.05); expect(long).toBeCloseTo(2); }
  });

  it('leaves small and round parts to their corners, and what stands outdoors without shade as it is', () => {
    const b = new MeshBuilder(), small = b.batch('room', OAK), round = b.batch('room', { finish: 'chrome' }), street = b.batch('yard', { finish: 'concrete' });
    b.box(small, [0, 0, 0], [0.3, 0.2, 0.1], { bake: false });
    b.cylinder(round, [1, 0, 1], [1, 2, 1], 0.05);
    b.box(street, [5, 0, 5], [9, 0.2, 9], { bake: false });
    const charts = b.charts.length;
    chartFlats(b, ROOMS);
    expect(b.charts).toHaveLength(charts);
    expect(new Set(small.batch.charts.subarray(0, small.batch.vertices))).toEqual(new Set([-256]));
    expect(new Set(street.batch.charts.subarray(0, street.batch.vertices))).toEqual(new Set([OPEN_CHART]));
  });
});
