import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { STYLES as THEIRS } from '../../assets/house-styles';
import { Settler, type Standing } from '../src/scene/furniture/parts/c/settle';
import { whoseIs } from '../src/scene/house/context';
import { planHouse, type HousePlan } from '../src/scene/house/planHouse';
import { fitToMetric } from '../src/scene/house/metric';
import { STYLES } from '../src/scene/house/styles';
import { landHeight } from '../src/scene/landscape/land';
import type { HouseSpec } from '../src/scene/house/types';
import { flaws } from './support/flaws';

const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);
/** A home's plan, who set down its furniture, and the seeds of the open shelves on rods, which take a cupboard's place before a window. */
interface Planned { plan: HousePlan; s: Settler; open: ReadonlySet<string> }
const plans = new Map<string, Planned>(), planned = (spec: HouseSpec): Planned => {
  const known = plans.get(spec.id); if (known) return known;
  const put = vi.spyOn(Settler.prototype, 'put'), plan = planHouse(spec, { texelsPerMetre: 2 }), s = put.mock.contexts[0] as Settler, open = new Set(put.mock.calls.flatMap(([, item, , , seed]) => ('open' in item && item.open === true ? [seed] : [])));
  put.mockRestore(); plans.set(spec.id, { plan, s, open });
  return { plan, s, open };
}, planOf = (spec: HouseSpec): HousePlan => planned(spec).plan;
/** What nobody stands before a window, and what hangs from a wall in a row. */
const LARGE = /^(shower-cubicle|fridge|wardrobe|armoire|tall-cabinet|pantry|pantry-cabinet|bookcase|bookshelf|upper-cabinets|range-hood)$/, ROWS = /hooks?$|-rail$|^upper-cabinets$|^hanging-shelf$/;

it('has all the homes, without credits', () => {
  expect(specs.length).toBe(36);
  for (const s of specs) expect(Object.keys(s)).not.toEqual(expect.arrayContaining(['author']));
});
it('keeps the style bundles equal to the source', () => { expect(STYLES).toEqual(THEIRS); });

describe.each(specs.map((s) => [s.id, s] as const))('%s', (_, spec) => {
  it('fits metric heights: doors 2.4 m, rooms 3.0 to 3.6 m, storeys still stacked', () => {
    const fitted = fitToMetric(spec);
    // A home designed here is built as it is drawn, with rooms as high as people build them.
    if (spec.asDrawn) {
      expect(fitted.levels.map((l) => [l.id, l.y])).toEqual(spec.levels.map((l) => [l.id, l.y]));
      // A storey reaches up to the floor over it.
      for (const l of fitted.levels) expect(l.height).toBeGreaterThanOrEqual(spec.levels.find((o) => o.id === l.id)!.height);
      for (const l of fitted.levels) for (const o of l.openings ?? []) if (l.knee === undefined) { expect(l.clear).toBeGreaterThan(2.19); /* A round window may reach up into the gable over a vault. */ if (o.head !== 'round') expect((o.sill ?? 0) + (o.h ?? 0)).toBeLessThanOrEqual(l.height + 0.01); }
      return;
    }
    for (const l of fitted.levels) {
      const source = spec.levels.find((o) => o.id === l.id)!, low = source.knee !== undefined || (source.height < 2 && l.height < 2);
      if (!low) { expect(l.clear).toBeGreaterThan(2.99); expect(l.clear).toBeLessThan(3.61); }
      for (const o of l.openings ?? []) { if (o.type === 'door' && !low) expect(o.h).toBe(2.4); expect((o.sill ?? 0) + (o.h ?? 0)).toBeLessThanOrEqual(l.height + 0.01); }
    }
    expect(fitted.levels.map((l) => l.id)).toEqual(spec.levels.map((l) => l.id));
  });
  it('plans without problems and with valid geometry', () => {
    const plan = planOf(spec);
    expect([...new Set(plan.problems)]).toEqual([]);
    expect(plan.batches.filter((m) => flaws(m) > 0).map((m) => `${m.level} ${m.kind}: ${flaws(m)}`)).toEqual([]);
  });
  it('has no large piece across a window, and no rail or cupboard across the boards around one or around a door', () => {
    const { s, open } = planned(spec), across: string[] = [];
    // In the neighbours' flats of an apartment building the blinds are down.
    for (const o of s.standing.filter((q) => q.room.indoor && !whoseIs(q.room.spec) && !open.has(q.seed) && (LARGE.test(q.type) || ROWS.test(q.type)))) for (const { kind, run: { side, line, level }, at, w, sill, head } of s.house.holes) {
      if (level !== o.room.level || (kind !== 'window' && kind !== 'door')) continue;
      const { min, max } = o.box, long = side === 'N' || side === 'S' ? 0 : 2, cross = 2 - long, near = side === 'N' || side === 'W' ? min[cross]! - line : line - max[cross]!, far = near + max[cross]! - min[cross]!;
      if (near > 0.5 || far < -0.2) continue;
      const wide = (by: number): number => Math.min(max[long]!, at + w / 2 + by) - Math.max(min[long]!, at - w / 2 - by), high = Math.min(max[1], head) - Math.max(min[1], sill), pane = wide(0) > 0 && high > 0 ? wide(0) * high / (w * (head - sill)) : 0;
      if (pane > 0.05 || (ROWS.test(o.type) && Math.abs(o.spot.ahead[long / 2]!) < 0.3 && high > 0.12 && wide(0.09) > 0.08)) across.push(`${o.type} of ${o.room.name}: ${pane.toFixed(2)} of the ${kind} at ${at.toFixed(2)}`);
    }
    expect(across).toEqual([]);
  });
  it('hangs nothing on a door leaf that stands open, and its lamps from the ceiling', () => {
    const { s } = planned(spec), wrong: string[] = [], where = (o: Standing): string => `${o.type} of ${o.room.name} at ${o.spot.at.map((v) => v.toFixed(2)).join()}`;
    for (const o of s.standing) {
      const { min, max } = o.box, [w, , d] = o.size;
      if (ROWS.test(o.type) && s.house.leaves.some(({ from, to, y, high }) => y < max[1] && y + high > min[1] && Math.abs(y - o.room.floor) < 0.5 && [0.1, 0.3, 0.5, 0.7, 0.9].some((k) => { const [u, v] = o.spot.from([from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]); return Math.abs(u) < w / 2 && Math.abs(v) < d / 2 + 0.05; }))) wrong.push(`${where(o)} hangs on a door`);
      const lid = o.type === 'pendant-lamp' && o.room.indoor ? s.lidOver(o.room, o.spot.at, o.room.floor + 1.7) ?? o.room.ceiling : null;
      if (lid !== null && Math.abs(max[1] - lid) > 0.06) wrong.push(`${where(o)} ends ${(lid - max[1]).toFixed(2)} below the ceiling`);
    }
    expect(wrong).toEqual([]);
  });
  it('has its ridge, its chimneys and its foot in the opening view', () => {
    const { storeys, ground, viewpoint: { eye: [x, y, z], target } } = planOf(spec), land = ground.kind === 'lot' && landHeight(ground) || (() => 0), run = Math.hypot(target[0] - x, target[2] - z), dx = (target[0] - x) / run, dz = (target[2] - z) / run, slope = Math.atan2(target[1] - y, run);
    const up = (px: number, py: number, pz: number): number => Math.tan(Math.atan2(py - y, (px - x) * dx + (pz - z) * dz) - slope) / 0.414, { footprint } = spec.levels.reduce((a, b) => (a.y < b.y ? a : b));
    for (const { x0, z0, x1, z1, tops } of storeys.flatMap((s) => s.roofs ?? [])) {
      const n = Math.sqrt(tops.length);
      tops.forEach((top, i) => { expect(up(x0 + (x1 - x0) * (i % n) / (n - 1), top, z0 + (z1 - z0) * Math.floor(i / n) / (n - 1))).toBeLessThan(0.88); });
    }
    // The foot is where the home comes out of the land: one that stands in a hill has it higher than the street.
    for (const r of footprint) for (const px of [r.x, r.x + r.w]) for (const pz of [r.z, r.z + r.d]) expect(up(px, land(px, pz), pz)).toBeGreaterThan(-0.95);
  });
});
