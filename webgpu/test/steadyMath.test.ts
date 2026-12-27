import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PlanRequest } from '../src/scene/planPlace';

type Curve = (...values: number[]) => number;
const curves = Math as unknown as Record<string, Curve>, NAMES = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'exp', 'expm1', 'sinh', 'log', 'cbrt', 'pow', 'hypot'], OTHERS = ['log2', 'log10', 'log1p', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh'], own = Object.fromEntries([...NAMES, ...OTHERS].map((n) => [n, curves[n]!]));
const root = join(import.meta.dirname, '..'), home = (id: string): PlanRequest => ({ kind: 'house', source: JSON.parse(readFileSync(join(root, `public/homes/${id}.json`), 'utf8')), options: {} });
afterEach(() => { Object.assign(Math, own); vi.resetModules(); });

const bits = new Float64Array(1), whole = new BigInt64Array(bits.buffer), order = (v: number): bigint => { bits[0] = v; return whole[0]!; };
/** The browser's own curves, each result moved by up to one unit in the last place, depending on what is asked. */
function disturb(): void {
  for (const name of NAMES) curves[name] = (...values) => {
    const v = own[name]!(...values), some = values.filter((x) => x !== 0);
    // What is exact is so in every browser.
    if (v === 0 || Math.abs(v) === 1 || !Number.isFinite(v) || (name === 'hypot' && some.length < 2) || (name === 'pow' && some.every(Number.isInteger))) return v;
    const way = values.reduce((h, x) => { const o = order(Math.abs(x)); return Math.imul(h ^ Number(o & 0xffffffffn) ^ Number(o >> 32n), 0x9e3779b1) ^ h >>> 15; }, 7) >>> 9, o = order(v);
    whole[0] = o + BigInt(way % 3 - 1);
    return bits[0]!;
  };
  for (const name of OTHERS) curves[name] = () => { throw new Error(`Math.${name} has no steady curve`); };
}

describe('the steady curves', () => {
  it('lie close to the true ones', async () => {
    const { steadily } = await import('../src/scene/geometry/steadyMath'), steady = steadily(() => Object.fromEntries(NAMES.map((n) => [n, curves[n]!])));
    expect(NAMES.filter((n) => steady[n] === own[n])).toEqual([]);
    const angles = Array.from({ length: 4001 }, (_, i) => (i - 2000) * 0.0237), parts = Array.from({ length: 2001 }, (_, i) => i / 1000 - 1), sizes = Array.from({ length: 2000 }, (_, i) => (i + 1) * 0.00913);
    const asked: Record<string, number[][]> = {
      ...Object.fromEntries(['sin', 'cos', 'tan', 'atan', 'exp', 'expm1', 'sinh', 'cbrt'].map((n) => [n, angles.map((a) => [a])])), asin: parts.map((v) => [v]), acos: parts.map((v) => [v]), log: sizes.map((v) => [v]),
      atan2: angles.flatMap((a, i) => [[a, angles[(i * 7) % 4001]!], [a, 0], [0, a], [a, a], [-0, a]]), pow: sizes.flatMap((v, i) => [[v, i % 7 * 0.37], [v, i % 9 - 4], [0, i % 3]]), hypot: sizes.map((v, i) => [v, sizes[i * 3 % 2000]!, ...(i % 2 ? [sizes[i * 5 % 2000]!] : []), ...(i % 5 ? [] : [1, 2])]),
    };
    for (const [name, list] of Object.entries(asked)) for (const values of list) {
      const wanted = own[name]!(...values), got = steady[name]!(...values);
      if (!Object.is(wanted, got) && !(Math.abs(got - wanted) <= Math.abs(wanted) * 4e-15)) expect.fail(`${name}(${values.join(', ')}) is ${got}, not ${wanted}`);
    }
  });

  it('give way to the browser\'s own when a home is planned, and also when it cannot be', async () => {
    const { planPlace } = await import('../src/scene/planPlace');
    expect(planPlace(home('lakecabin')).ok).toBe(true);
    expect(planPlace({ kind: 'custom', source: {}, options: {} }).ok).toBe(false);
    for (const n of NAMES) expect(curves[n]).toBe(own[n]);
  }, 60_000);
});

describe('a home', () => {
  it('is planned the same however a browser rounds its curves', async () => {
    const places: PlanRequest[] = [{ kind: 'coastal', options: {} }, home('asymmetry'), home('studio-loft'), { kind: 'office', source: 'garage-lab', options: {} }], planAll = async () => { vi.resetModules(); const { planPlace } = await import('../src/scene/planPlace'); return places.map((p) => { const answer = planPlace(p); if (!answer.ok) throw new Error(answer.message); return answer.plan; }); };
    const plain = await planAll();
    disturb();
    const other = await planAll();
    Object.assign(Math, own);
    plain.forEach(({ batches, atlas, ...rest }, i) => {
      const { batches: many, atlas: map, ...left } = other[i]!, name = String(rest.id);
      expect(many.length, name).toBe(batches.length);
      batches.forEach((batch, k) => { for (const [key, value] of Object.entries(batch)) if (ArrayBuffer.isView(value)) expect(Buffer.from(value.buffer, value.byteOffset, value.byteLength).equals(Buffer.from((many[k] as unknown as Record<string, Uint8Array>)[key]!.buffer, (many[k] as unknown as Record<string, Uint8Array>)[key]!.byteOffset, value.byteLength)), `${name}: ${key} of ${batch.kind} ${batch.level}`).toBe(true); });
      expect(map.slots, name).toEqual(atlas.slots);
      expect(left.luminaires, name).toEqual(rest.luminaires);
    });
    // As long as the whole suite allows: it plans four places twice, and beside the suite that takes many times as long as alone.
  }, 120_000);
});
