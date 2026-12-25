import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { downlightCurve as drawn } from '../src/rendering/tsl/zoneLighting';
import { bakeOcclusion, downlightCurve, OCCLUSION_DEFAULTS, prepareBake, type OcclusionAtlas } from '../src/scene/geometry/occlusionBake';
import { MeshBuilder, type Surface, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { readVertex } from '../src/scene/foliage/meshlets';
import type { HomePlan, Luminaire } from '../src/scene/plan';
import { BLADE, drawBladesPlain, FINE, MASS, QUAD, type BladeInput, type BladeLevel } from '../src/wasm/blades';
import { bakeFast } from '../src/wasm/fastBake';
import { drawBlades, quadsOf } from '../src/wasm/fastBlades';

const plaster: Surface = { finish: 'plaster' }, downlight = (zone: string, position: Vec3): Luminaire => ({ zone, kind: 'downlight', position, lumens: 800, facing: [0, -1, 0] });

/** Plans a home as an engine with or without WebAssembly does. */
async function plan(id: string, wasm: boolean): Promise<HomePlan> {
  vi.resetModules();
  if (!wasm) vi.stubGlobal('WebAssembly', undefined);
  const { planPlace } = await import('../src/scene/planPlace'), source: unknown = id ? JSON.parse(readFileSync(join(import.meta.dirname, `../public/homes/${id}.json`), 'utf8')) : undefined;
  const answer = planPlace({ kind: id ? 'house' : 'coastal', source, options: {} });
  if (!answer.ok) throw new Error(answer.message);
  return answer.plan;
}
afterEach(() => { vi.unstubAllGlobals(); });

it('has compiled kernels that match their source', () => {
  expect(() => execFileSync('node', [join(import.meta.dirname, '../scripts/build-wasm.mjs'), '--check'], { stdio: 'pipe' })).not.toThrow();
});

describe.each(['', 'aurora', 'palms'])('home %s', (id) => {
  it('is shaded the same with and without WebAssembly', async () => {
    const fast = await plan(id, true), plain = await plan(id, false);
    expect(Buffer.compare(fast.atlas.data, plain.atlas.data)).toBe(0);
    // It is a picture, not a blank.
    for (const channel of [0, 1]) expect(new Set(fast.atlas.data.filter((_, i) => i % 2 === channel)).size).toBeGreaterThan(100);
  }, 60_000);
});

describe('lamplight past solids', () => {
  /** One byte of the texel nearest to a point, on the first chart that lies through it and faces `normal`. */
  const read = (b: MeshBuilder, { data, width, slots }: OcclusionAtlas, channel: 0 | 1, at: Vec3, normal: Vec3): number => {
    for (let c = 1; c < b.charts.length; c++) {
      const chart = b.charts[c]!, away = at.map((v, k) => v - chart.origin[k]!), along = (e: Vec3): number => away.reduce((sum, v, k) => sum + v * e[k]!, 0) / e.reduce((sum, v) => sum + v * v, 0), u = along(chart.du), v = along(chart.dv);
      if (chart.normal.some((n, k) => Math.abs(n - normal[k]!) > 1e-3) || Math.abs(along(chart.normal)) > 1e-3 || u < 0 || u > 1 || v < 0 || v > 1) continue;
      const [x, y, w, h] = slots.subarray(c * 4, c * 4 + 4) as unknown as [number, number, number, number];
      return data[((y + Math.round(v * (h - 1))) * width + x + Math.round(u * (w - 1))) * 2 + channel]!;
    }
    throw new Error('no surface there');
  };
  const up: Vec3 = [0, 1, 0], scene = (): MeshBuilder => {
    const b = new MeshBuilder();
    b.box(b.batch('room', plaster), [0, -0.2, 0], [5, 0, 5]);
    b.box(b.batch('room', plaster), [1.8, 0.7, 1.8], [3.2, 0.75, 3.2]);
    b.box(b.batch('next door', plaster), [10, -0.2, 0], [15, 0, 5]);
    b.box(b.batch('next door', plaster), [12, 0.7, 2], [13, 0.75, 3]);
    return b;
  };

  it('is worked out in WebAssembly here', () => { const b = scene(); expect(bakeFast(prepareBake(b.charts, b.occluders, OCCLUSION_DEFAULTS, []).input)).not.toBeNull(); });

  it('leaves a shadow with soft edges under a table and none elsewhere', () => {
    const b = scene(), atlas = bakeOcclusion(b.charts, b.occluders, OCCLUSION_DEFAULTS, [downlight('room', [2.5, 2.7, 2.5])]), floor = (x: number): number => read(b, atlas, 1, [x, 0, 2.5], up);
    expect(atlas.channels).toBe(2);
    expect(atlas.data.length).toBe(atlas.width * atlas.height * 2);
    expect(floor(2.5)).toBe(0);
    expect(floor(4.5)).toBe(255);
    const edge = Array.from({ length: 12 }, (_, i) => floor(3 + i * 0.1));
    expect([...edge].sort((p, q) => p - q)).toEqual(edge);
    expect(edge.some((v) => v > 20 && v < 235)).toBe(true);
    expect(read(b, atlas, 1, [2.5, 0.75, 2.5], up)).toBe(255);
    // The lamp belongs to the other room.
    expect(read(b, atlas, 1, [12.5, 0, 2.5], up)).toBe(255);
    expect(read(b, atlas, 0, [12.5, 0, 2.5], up)).toBeLessThan(240);
  });

  it('weighs lamps by the light they give', () => {
    const b = scene(), under = (lamps: Luminaire[]): number => read(b, bakeOcclusion(b.charts, b.occluders, OCCLUSION_DEFAULTS, lamps), 1, [2.5, 0, 2.5], up);
    const round = (x: number, lumens: number): Luminaire => ({ zone: 'room', kind: 'pendant', position: [x, 0.5, 2.5], lumens, facing: [0, -1, 0] }), high = downlight('room', [2.5, 2.7, 2.5]);
    const some = under([high, round(4, 600)]), more = under([high, round(4, 6000)]);
    expect(some).toBeGreaterThan(5);
    expect(more).toBeGreaterThan(some + 30);
    expect(more).toBeLessThan(255);
  });

  it('looks past the shade around a lamp', () => {
    const b = scene(), lamp: Luminaire = { zone: 'room', kind: 'pendant', position: [4.2, 0.6, 4.2], lumens: 400, facing: [0, -1, 0] }, open = bakeOcclusion(b.charts, b.occluders, OCCLUSION_DEFAULTS, [lamp]);
    b.occluder([4, 0.4, 4], [4.4, 0.8, 4.4]);
    expect(Buffer.compare(bakeOcclusion(b.charts, b.occluders, OCCLUSION_DEFAULTS, [lamp]).data.filter((_, i) => i % 2 === 1), open.data.filter((_, i) => i % 2 === 1))).toBe(0);
  });

  it('is full where there is no lamp, and beside the ramp for parts with their own shade', () => {
    const b = scene(), atlas = bakeOcclusion(b.charts, b.occluders), { data, width, shadeRow } = atlas;
    expect(read(b, atlas, 1, [2.5, 0, 2.5], up)).toBe(255);
    expect(Array.from({ length: 256 }, (_, i) => data[(shadeRow * width + i) * 2])).toEqual(Array.from({ length: 256 }, (_, i) => i));
    expect(data.subarray(shadeRow * width * 2, (shadeRow + 4) * width * 2).filter((_, i) => i % 2 === 1).every((v) => v === 255)).toBe(true);
  });

  it('uses the beam the shader draws', () => { for (let i = 0; i <= 100; i++) expect(downlightCurve(i / 100)).toBe(drawn(i / 100)); });
});

describe('blades of a plant', () => {
  /** One quad: the corners' places along and across the blade, and the half of a folded one they lie on. */
  const quad = (t0: number, t1: number, left: number, right: number): number[] => {
    const t = [t0, t0, t1, t1], side = [left, right, right, left];
    return [...t, ...t, ...side, ...side.map(Math.abs), ...side.map(Math.sign), 0x1234, 0x1234, 0x1234, 0x1234];
  };
  // A folded leaf of four quads, a card in its stead, and a long blade of two.
  const quads = Float32Array.from([...quad(0, 0.5, -1, 0), ...quad(0, 0.5, 0, 1), ...quad(0.5, 1, -0.6, 0), ...quad(0.5, 1, 0, 0.6), ...quad(0, 1, -0.8, 0.8), ...quad(0, 0.5, -1, 1), ...quad(0.5, 1, -0.5, 0.5)]);
  const outlines = Int32Array.of(0, 4, 0, 4, 1, 0, 5, 2, 1, 5, 2, 1);
  interface Look { bend?: number; fold?: number; long?: boolean; what?: number; lean?: number }
  const blade = (foot: Vec3, along: Vec3, up: Vec3, length: number, width: number, { bend = 0, fold = 0, long = false, what = 0, lean = 0 }: Look = {}): number[] =>
    [...foot, ...along, ...up, 0, 1, 0, 0.2, 0.5, 0.1, length, width, 1, lean, 0.7, 1, 1, 1, 0.25, bend, fold, 0, 1, long ? 2 : 0, long ? 3 : 1, 2, what];
  const input = (blades: number[]): BladeInput => ({ blades: Float32Array.from(blades), count: blades.length / BLADE, quads, outlines });
  const near: BladeLevel = { simple: false, few: 1, widen: 1, many: 1, grow: 1 }, far: BladeLevel = { simple: true, few: 0.4, widen: 1.7, many: 0.2, grow: 2.4 };
  expect(quads.length).toBe(7 * QUAD);

  it('gives the same words with and without WebAssembly', () => {
    let seed = 7;
    const random = (from = -1, to = 1): number => { seed = Math.imul(seed, 1664525) + 1013904223 >>> 0; return from + (to - from) * seed / 2 ** 32; };
    const unit = (): Vec3 => { const v: Vec3 = [random(), random(), random()], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const some = input(Array.from({ length: 3000 }, (_, i) => {
      const along = unit();
      // Some point the way they face, which leaves their sides to choice, and some are straight.
      return blade([random(-4, 4), random(0, 6), random(-4, 4)], along, i % 50 === 0 ? along : unit(), random(0.02, 0.6), random(0.005, 0.2), { bend: i % 7 === 0 ? 0 : random(-1.8, 1.8), fold: random(-0.9, 0.9), long: i % 5 === 0, what: i % 4, lean: random(0, 1) });
    }).flat());
    for (const level of [near, far]) {
      const plain = drawBladesPlain(some, level);
      expect(plain.length).toBeGreaterThan(4000);
      expect(Buffer.compare(Buffer.from(drawBlades(some, level).buffer), Buffer.from(plain.buffer))).toBe(0);
    }
  });

  it('draws a leaf where it grows, bent along its length', () => {
    const corners = (look: Look, long = 0.4): Vec3[] => { const words = drawBlades(input(blade([1, 2, 3], [1, 0, 0], [0, 1, 0], long, 0.1, look)), near); return Array.from({ length: words.length / 4 }, (_, i) => readVertex(words, i).p); };
    const straight = corners({}), xs = straight.map((p) => p[0]), zs = straight.map((p) => p[2]);
    expect(straight).toHaveLength(16);
    expect(Math.min(...xs)).toBeCloseTo(1, 3); expect(Math.max(...xs)).toBeCloseTo(1.4, 3);
    expect(Math.max(...zs) - Math.min(...zs)).toBeCloseTo(0.1, 3);
    for (const p of straight) expect(p[1]).toBeCloseTo(2, 3);
    // A quarter turn over 0.4 m is an arc with a radius of 0.4 / (pi / 2).
    const tip = corners({ bend: Math.PI / 2 }).reduce((a, b) => (b[0] > a[0] ? b : a)), radius = 0.8 / Math.PI;
    expect(tip[0]).toBeCloseTo(1 + radius, 3); expect(tip[1]).toBeCloseTo(2 - radius, 3);
  });

  it('thins ordinary blades and those that are one of very many each by its own share', () => {
    const row = Array.from({ length: 1000 }, (_, i) => blade([0, 1, 0], [0, 1, 0], [1, 0, 0], 0.3, 0.02, { what: i % 2 ? MASS : i % 4 ? FINE : 0 })), all = input(row.flat());
    expect(quadsOf(all, false)).toEqual({ few: 2000, many: 2000 });
    expect(quadsOf(all, true)).toEqual({ few: 250, many: 500 });
    expect(drawBlades(all, near).length / 16).toBe(4000);
    const words = drawBlades(all, far).length / 16;
    expect(words).toBeGreaterThan(250 * 0.4 + 500 * 0.2 - 4); expect(words).toBeLessThan(250 * 0.4 + 500 * 0.2 + 4);
  });
});
