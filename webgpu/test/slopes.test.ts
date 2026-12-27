import { describe, expect, it } from 'vitest';
import { shutOff } from '../src/navigation/reach';
import { Site } from '../src/navigation/Site';
import { planHouse } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import type { LotPlan } from '../src/scene/plan';
import { createGround } from '../src/scene/terrain';
import { farmhouse } from './fixtures/slopes/farmhouse';
import { walkout } from './fixtures/slopes/walkout';
import { flaws } from './support/flaws';
import { faultsOf, Solid } from './support/inspect';
import { misfitsOf } from './support/slopes';

const modules = import.meta.glob<Record<string, unknown>>('./fixtures/slopes/*.ts', { eager: true }), houses = Object.values(modules).flatMap((m) => Object.values(m)).filter((v): v is HouseSpec => typeof v === 'object' && v !== null && 'levels' in v);

describe.each(houses.map((h) => [h.id, h] as const))('%s', (_, spec) => {
  const plan = planHouse(spec, { texelsPerMetre: 2 }), solid = new Solid(plan);
  it('stands on its slope without a problem', () => { expect(plan.problems).toEqual([]); });
  it('is made of sound faces', () => { expect(plan.batches.reduce((sum, b) => sum + flaws(b), 0)).toBe(0); });
  it('goes with its ground: no earth inside, no light under the walls, nothing that floats or is buried', () => { expect(misfitsOf(plan, spec, solid)).toEqual([]); });
  it('lets one walk to every room', () => { expect(shutOff(plan, new Site(plan, createGround(plan.ground))).filter((s) => s.kind === 'room')).toEqual([]); });
  it('has rooms without holes', () => { expect(faultsOf(solid)).toEqual([]); });
});

describe('what goes wrong on a slope', () => {
  /** A finished home on ground that somebody moved up or down afterwards. */
  const moved = (spec: HouseSpec, by: number): Set<string> => {
    const plan = planHouse(spec, { texelsPerMetre: 1 }), ground = plan.ground as LotPlan, land = ground.land!, raised = { ...land, heights: land.heights!.map(([x, z, y]) => [x, z, y + by] as const), pads: land.pads!.map((p) => ({ ...p, ...(p.y !== undefined && { y: p.y + by }), ...(p.along && { along: p.along.map(([x, z, y]) => [x, z, y + by] as const) }) })) };
    return new Set(misfitsOf({ ...plan, ground: { ...ground, land: raised, cuts: [] } as unknown as LotPlan }, spec).map((m) => m.kind));
  };
  it('sees things float and light under the walls where the ground lies too low', () => { const kinds = moved(farmhouse, -0.8); expect(kinds).toContain('gap under a wall'); expect(kinds).toContain('in the air'); });
  it('sees earth in the rooms and buried things where it lies too high', () => { const kinds = moved(farmhouse, 0.6); expect(kinds).toContain('earth in a room'); expect(kinds).toContain('buried'); });

  it('sees a small thing hang over a yard, though its own sides are right beside it', () => {
    const [x, z] = farmhouse.site!.map((i) => (i as { at?: readonly [number, number] }).at).find(Array.isArray) as [number, number], spec = { ...farmhouse, site: [...farmhouse.site!, { type: 'kettle-and-mug', at: [x + 1.2, z], y: 4 }] } as HouseSpec;
    expect(misfitsOf(planHouse(spec, { texelsPerMetre: 1 }), spec).map((m) => `${m.kind}: ${m.what}`)).toContain('in the air: kettle-and-mug');
  });

  const problems = (spec: HouseSpec): string => planHouse(spec, { texelsPerMetre: 1 }).problems.join('\n');
  it('tells of a window under ground and of a door in the air', () => {
    const [garden, main] = walkout.levels as [HouseSpec['levels'][number], HouseSpec['levels'][number]];
    expect(problems({ ...walkout, levels: [{ ...garden, openings: [...garden.openings ?? [], { side: 'S', at: 0, type: 'window', w: 1.2, h: 1.2, sill: 1 }] }, main] })).toMatch(/under ground/);
    expect(problems({ ...walkout, levels: [garden, { ...main, openings: [...main.openings ?? [], { side: 'N', at: 0.3, type: 'door', w: 0.95, h: 2.4, sill: 0 }] }] })).toMatch(/up in the air/);
  });
});
