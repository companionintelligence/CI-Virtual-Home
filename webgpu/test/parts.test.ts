import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { createHouse } from '../src/scene/house/context';
import { WALL_OUT, fitToMetric } from '../src/scene/house/metric';
import { planHouse } from '../src/scene/house/planHouse';
import { roofTopAt, roofsOf } from '../src/scene/house/roofs/model';
import { capOf } from '../src/scene/house/roofs/placed';
import { buildShell } from '../src/scene/house/shell';
import { buildSite } from '../src/scene/house/site';
import type { HouseSpec } from '../src/scene/house/types';
import { distanceToOutline } from '../src/scene/landscape/outline';
import { PLAN_LIMITS, type LotPlan } from '../src/scene/plan';
import { createGround } from '../src/scene/terrain';
import { FINISH_BITS, WALL_SIDE } from '../src/scene/walls';
import { by, opening } from '../src/scene/office/layout';
import { flaws } from './support/flaws';
import { gapsOf } from './support/gaps';
import { holesOf, shellOf } from './support/holes';
import { faultsOf, Solid } from './support/inspect';
import { WalkSpace } from '../src/navigation/WalkSpace';
import { regionOf } from '../src/scene/OpenHome';
import type { Vec3 } from '../src/scene/geometry/MeshBuilder';
import { dock } from './fixtures/parts/dock';
import { fronts } from './fixtures/parts/fronts';
import { galleries } from './fixtures/parts/galleries';
import { field } from './fixtures/parts/field';
import { corner } from './fixtures/parts/corner';
import { perch } from './fixtures/parts/perch';
import { pier } from './fixtures/parts/pier';
import { bend } from './fixtures/parts/bend';
import { wood } from './fixtures/parts/wood';
import { glazed } from './fixtures/parts/glazed';
import { lane } from './fixtures/parts/lane';
import { rooftop } from './fixtures/parts/rooftop';
import { stop } from './fixtures/parts/stop';
import { hall } from './fixtures/parts/hall';
import { bigroof } from './fixtures/parts/bigroof';
import { butterfly } from './fixtures/parts/butterfly';
import { frozen, snowed } from './fixtures/parts/snowed';
import { cloister } from './fixtures/parts/cloister';
import { indoors } from './fixtures/parts/indoors';
import { orchard } from './fixtures/parts/orchard';
import { cornerwindow } from './fixtures/parts/cornerwindow';
import { closerow } from './fixtures/parts/closerow';
import { archroof } from './fixtures/parts/archroof';
import { pipes } from './fixtures/parts/pipes';
import { slates } from './fixtures/parts/slates';
import { lookout } from './fixtures/parts/lookout';
import { pilot } from './fixtures/parts/pilot';
import { ridges } from './fixtures/parts/ridges';
import { rosewindow } from './fixtures/parts/rosewindow';
import { sawtooth } from './fixtures/parts/sawtooth';
import { thatch } from './fixtures/parts/thatch';
import { townhouse } from './fixtures/parts/townhouse';
import { walledGarden } from './fixtures/parts/walledGarden';
import { waterside } from './fixtures/parts/waterside';

const modules = import.meta.glob<Record<string, unknown>>('./fixtures/parts/*.ts', { eager: true });
/** The small buildings that show the parts, which docs/PARTS.md describes. */
const examples = Object.values(modules).flatMap((m) => Object.values(m)).filter((v): v is HouseSpec => typeof v === 'object' && v !== null && Array.isArray((v as Partial<HouseSpec>).levels));

describe.each(examples.map((spec) => [spec.id, spec] as const))('%s', (_, spec) => {
  const plan = planHouse(spec);
  it('can be built as it is written', () => { expect(plan.problems).toEqual([]); });
  it('has whole, well lit surfaces', () => { for (const m of plan.batches) expect(flaws(m), `${m.level} ${m.kind}`).toBe(0); });
  it('shows the back of nothing', () => {
    expect(holesOf(shellOf(spec)).map(({ at, size, gap, from }) => `${from}: ${Math.round(size * 1e4)} cm2 at ${at.map((v) => v.toFixed(2))}, open for ${gap.toFixed(2)} m`)).toEqual([]);
  });
  it('lets no daylight in but through its glass and its doors', () => { expect(gapsOf(plan).map((g) => `${g.room} ${g.side} ${g.min.map((v) => v.toFixed(2)).join()} ${g.max.map((v) => v.toFixed(2)).join()} ${g.rays}`)).toEqual([]); }, 30_000);
});

/** Whether someone gets from one place to another on foot, within `slack` metres of it. */
function leads(space: WalkSpace, from: Vec3, to: Vec3, slack = 0.4): boolean {
  const end = space.path(from, to)?.at(-1);
  return end !== undefined && Math.hypot(end[0] - to[0], end[2] - to[2]) < slack && Math.abs(end[1] - to[1]) < 0.35;
}
describe('on foot', () => {
  const spaceOf = (spec: HouseSpec): WalkSpace => new WalkSpace(planHouse(spec));
  it('bridges carry people over the water', () => {
    const space = spaceOf(cloister);
    expect(leads(space, [7.4, 0.1, 1.6], [14.2, 0.1, 0])).toBe(true);
    const other = spaceOf(orchard);
    expect(leads(other, [-6.6, 0, -4.6], [-6.6, 0, -13.8])).toBe(true);
  });
  it('a jetty and a boat house can be walked, and a folded wall lets people out to them', () => {
    const space = spaceOf(waterside);
    expect(leads(space, [-1, 0, 0], [-1, 0.16, -23])).toBe(true);
    expect(leads(space, [9, 0, -13], [7.1, 0.16, -21])).toBe(true);
  });
  it('a row climbs its street a step at each house, makes way for the home and is walked around', () => {
    const { neighbours = [] } = planHouse(closerow), space = spaceOf(closerow), wide = 6.6 + 2 * WALL_OUT, tops = [-2, -1, 1].map((n, k) => { const { min, max } = neighbours[k]!; expect(Math.abs((min[0] + max[0]) / 2 - n * wide), `house ${n}`).toBeLessThan(0.5); return max[1] - n * 0.3; });
    // The first has the chimney that the second does without.
    expect(Math.abs(tops[1]! - tops[2]!)).toBeLessThan(0.05);
    expect(tops[0]! - tops[1]!).toBeGreaterThan(0.5);
    // Nobody gets through a house from the street to the gardens behind.
    const through = space.path([-7, -0.9, 7], [-7, -0.6, -7]) ?? [];
    expect(through.every(([x, , z]) => Math.abs(z) > 3.4 || Math.abs(x) < 3.5)).toBe(true);
  });
  it('the paths to the front doors of a row belong to the ground, where the home is shown opened', () => {
    const { min, max } = regionOf(planHouse(closerow));
    // The walls, the eaves and the steps before the door; the other houses and what lies before them are out of it.
    expect([min.x, max.x].every((x) => Math.abs(x) < 5) && min.z > -6 && max.z < 6, `the home reaches from ${min.x.toFixed(1)}, ${min.z.toFixed(1)} to ${max.x.toFixed(1)}, ${max.z.toFixed(1)}`).toBe(true);
  });
  it('the houses of a row wear the canopy, the steps, the lamp and the base of the home, and keep the small dormers they were built with', () => {
    const plan = planHouse(closerow), points: Vec3[] = plan.batches.flatMap(({ positions: p }) => Array.from({ length: p.length / 3 }, (_, i): Vec3 => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!])), wide = 6.6 + 2 * WALL_OUT, [lx, ly, lz] = plan.luminaires.find(({ position: [x, y, z] }) => Math.abs(x - 1.7) < 1.2 && y > 1.8 && y < 2.6 && z > 3.5)!.position;
    const [first, second, home, last] = [-2, -1, 0, 1].map((n) => {
      // Counted from where each stands, and a step of the row lower or higher.
      const near = points.map(([x, y, z]): Vec3 => [x - n * wide, y - n * 0.3, z]).filter(([x]) => Math.abs(x) < wide / 2 + 0.1);
      return {
        canopy: near.filter(([x, y, z]) => Math.abs(x - 1.7) < 0.8 && y > 2.5 && y < 3.2 && z > 4 && z < 4.6).length, steps: near.filter(([x, y, z]) => Math.abs(x - 1.7) < 0.9 && y < 0.38 && z > 4 && z < 6).length, base: near.filter(([, y, z]) => Math.abs(y - 0.6) < 0.004 && Math.abs(z - 3.54) < 0.006).length,
        dormer: Math.max(...near.filter(([x, y, z]) => Math.abs(x + 0.6) < 1.4 && y > 8 + z && y < 7.2 && z < -1 && z > -3.6).map(([x]) => Math.abs(x + 0.6))),
        lamp: near.filter(([x, y, z]) => Math.abs(x - lx) < 0.12 && Math.abs(y - ly) < 0.25 && z < lz && z > 3.56).length,
        // The covers of the lowest tiles go on beside the dormer that stands close to the eave.
        tiles: near.filter(([x, y, z]) => x > 1.3 && x < 2.6 && z > 3.2 && z < 3.45 && y > 4 && y < 4.9).length,
      };
    });
    for (const house of [first!, second!, last!]) { expect(house.canopy).toBe(home!.canopy); expect(house.steps).toBeGreaterThan(50); expect(house.base).toBeGreaterThan(9); expect(house.dormer).toBeLessThan(0.75); expect(house.tiles).toBeGreaterThan(home!.tiles * 0.8); expect(house.lamp).toBeGreaterThan(home!.lamp * 0.8); }
    expect(home!.canopy).toBeGreaterThan(50); expect(home!.dormer).toBeGreaterThan(0.9); expect(home!.tiles).toBeGreaterThan(20); expect(home!.lamp).toBeGreaterThan(100);
  });
  it('a garden wall is passed through its gates alone', () => {
    const space = spaceOf(walledGarden), shut = structuredClone(walledGarden);
    for (const item of shut.site as unknown as { type: string; gates?: { kind?: string; ajar?: number }[] }[]) if (item.type === 'garden-wall') item.gates = [];
    expect(leads(space, [-1, 0, 4], [-1, 0, -1.5])).toBe(true);
    const way = new WalkSpace(planHouse(shut)).path([10, 0, 4], [10, 0, -1]);
    // Only through the house, or not at all.
    expect(way === null || way.some((p) => p[0] < -4.5) || Math.abs(way.at(-1)![2] + 1) > 1).toBe(true);
  });
  it('nobody walks through a lift or a stove, and a low step leads up to the raised floor', () => {
    const plan = planHouse(indoors), space = new WalkSpace(plan), inside = (x: number, z: number): boolean => plan.colliders.some((c) => x > c.min[0] && x < c.max[0] && z > c.min[2] && z < c.max[2] && c.min[1] < 1 && c.max[1] > 1);
    expect(leads(space, [0, 3.2, -1], [1.45, 3.2, -3.05])).toBe(false);
    for (const [x, z] of [[-0.9, -0.95], [-5.6, 0]] as const) expect(inside(x, z), `${x}, ${z}`).toBe(true);
    expect(leads(space, [0, 0, 1], [4.4, 0.42, 2])).toBe(true);
  });
  it('steps beside the seats lead up to the hall, and those of a dock onto it', () => {
    const plan = planHouse(sawtooth), high = plan.walkable.filter(({ y, rect }) => y > 0.7 && rect.z + rect.d > 5);
    expect(high.length).toBeGreaterThan(0);
  });
});

describe('steps of the garden that climb to a door on a slope', () => {
  it('are the way in, and no second flight stands on them', () => {
    // The hall stands on a slope, and its designer drew the steps to the porch.
    const flights = planHouse(JSON.parse(readFileSync('public/homes/epiphany.json', 'utf8')) as HouseSpec).walkable.filter(({ rect: r, rise }) => rise && r.x < 4.2 && r.x + r.w > 4.2 && r.z < 12.6 && r.z + r.d > 12.6);
    expect(flights).toHaveLength(1);
  });
});

describe('a wrong option', () => {
  it('costs a home that one thing, and not the rest of its furniture, garden or street', () => {
    const wrong = structuredClone(corner), whole = planHouse(corner), room = wrong.levels[0]!.rooms![0]!;
    (room.items as unknown[]).unshift({ ...(by('W', -5.5, 3.5, 'coat-hooks') as object), wears: ['a sail'] });
    (wrong.site as unknown[]).unshift({ type: 'bus-shelter', at: [-5, 7], color: 5 });
    const plan = planHouse(wrong), said = plan.problems.join();
    expect(said).toMatch(/"coat-hooks" at .* cannot be built/); expect(said).toMatch(/bus-shelter 0 cannot be built/);
    expect(plan.items.filter((i) => i.type !== 'coat-hooks').length).toBeGreaterThanOrEqual(whole.items.length); expect(plan.neighbours?.length).toBe(whole.neighbours?.length);
  });
});

describe('a square across the street', () => {
  const on = (land: object): ReturnType<typeof planHouse> => planHouse({ ...corner, levels: corner.levels.map((l) => ({ ...l, openings: [] })), lot: { ...corner.lot, land } } as HouseSpec);
  it('is level where the lot falls behind the street, and is refused where the street climbs', () => {
    expect(on({ heights: [[0, 0, -0.15], [0, 10, -0.15], [0, -10, -1.6]] }).problems.filter((p) => /square/.test(p))).toEqual([]);
    expect(on({ heights: [[0, 0, -0.15]], street: { climb: 0.05 } }).problems.join()).toMatch(/square lies level/);
  });
});

describe('a row that climbs a street', () => {
  it('brings no ground of the houses next door into the home', () => {
    const spec = { ...townhouse, lot: { ...townhouse.lot, land: { heights: [[0, 0, -0.15], [-4.3, 13, 0.45], [4.3, 13, 1.1], [-4.3, -13, -1], [4.3, -13, -0.5]], street: { climb: 0.08 } } } } as HouseSpec;
    const house = createHouse(fitToMetric(spec), new MeshBuilder(0.5)), within: string[] = [];
    for (const build of [buildShell, buildSite]) build(house);
    // A box that goes through the home has no corner in it: its triangles are looked at in steps.
    for (const { zone, positions: p, indices, indexCount } of house.b.batches.values()) if (zone === 'sky') for (let t = 0; t < indexCount; t += 3) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12 - i; j++) {
      const [x, y, z] = [0, 1, 2].map((k) => (p[indices[t]! * 3 + k]! * i + p[indices[t + 1]! * 3 + k]! * j + p[indices[t + 2]! * 3 + k]! * (12 - i - j)) / 12) as [number, number, number];
      if (Math.abs(x) < 3.7 && Math.abs(z) < 4.7 && y > 0.05 && y < 2.6) within.push(`${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`);
    }
    expect(within.slice(0, 5)).toEqual([]);
    expect(house.neighbours.length).toBeGreaterThan(1);
  });
});

describe('buttresses', () => {
  it('stop whoever walks along the wall, and stand on the ground', () => {
    const { colliders, batches } = planHouse(hall), piers = colliders.filter((c) => c.min[0] > 4.3 && c.min[0] < 4.5 && c.max[0] > 5);
    expect(piers).toHaveLength(6);
    expect(batches.length).toBeGreaterThan(0);
    for (const c of piers) expect(c.min[1]).toBeLessThan(0);
  });
});

describe('winter', () => {
  const plan = planHouse(snowed), { ground } = plan, grade = ground.kind === 'lot' ? ground.grade : 0, map = ground.kind === 'lot' ? ground.winter!.map : null!;
  const depthAt = (x: number, z: number): number => { const i = Math.floor((x - map.x) / map.step), j = Math.floor((z - map.z) / map.step); const o = (j * map.w + i) * 4; return map.data[o]! * (1 - 0.86 * map.data[o + 1]!); };
  const highest = (x0: number, x1: number, z0: number, z1: number): number => { let y = -Infinity; for (const b of plan.batches) if (b.kind === 'snow') for (let i = 0; i < b.positions.length; i += 3) if (b.positions[i]! > x0 && b.positions[i]! < x1 && b.positions[i + 2]! > z0 && b.positions[i + 2]! < z1) y = Math.max(y, b.positions[i + 1]!); return y; };
  it('lays snow on the roof, the wall and the hedge', () => {
    expect(highest(-1, 1, -0.5, 0.5)).toBeGreaterThan(5.5);
    expect(highest(-12.8, -12.4, 0, 6)).toBeGreaterThan(grade + 1.03);
    expect(highest(12.3, 12.9, 0, 6)).toBeGreaterThan(grade + 1.3);
  });
  it('lays less of it on the path, under eaves and under trees', () => {
    const open = depthAt(5, 9);
    expect(open).toBeGreaterThan(0.6);
    expect(depthAt(0, 9)).toBeLessThan(open * 0.5);
    // The map tells what the sky sees, which is the roof there; the snow itself says how deep it is below.
    const under = (x0: number, x1: number, z0: number, z1: number): number[] => plan.batches.flatMap((b) => b.kind !== 'snow' ? [] : Array.from({ length: b.positions.length / 3 }, (_, i) => i).filter((i) => { const [x, y, z] = [0, 1, 2].map((k) => b.positions[i * 3 + k]!) as [number, number, number]; return y < 0.6 && x > x0 && x < x1 && z > z0 && z < z1; }).map((i) => b.uvs[i * 2]!));
    const mean = (of: number[]): number => of.reduce((sum, v) => sum + v, 0) / of.length;
    expect(mean([0, ...under(-2.4, 2.4, 3.4, 3.95)])).toBeLessThan(mean(under(3, 7, 7, 11)) * 0.6);
    expect(depthAt(8.2, 6)).toBeLessThan(open);
  });
  it('leaves no holes on a bank', () => {
    const bank = planHouse({ ...snowed, site: [], lot: { ...snowed.lot, winter: { snow: 0.13 }, land: { heights: [[-15, 5.5, 0], [15, 5.5, 0], [-15, 11.5, -4], [15, 11.5, -4], [-15, -14, 0], [15, -14, 0], [-15, 14, -4.2], [15, 14, -4.2]], uneven: 0.06, pads: [] } } });
    const bare = new Set<string>(), key = (x: number, z: number): string => `${x} ${z}`, side = (ax: number, az: number, bx: number, bz: number, x: number, z: number): number => (bx - ax) * (z - az) - (bz - az) * (x - ax);
    for (let x = -28; x < 28; x++) for (let z = 13; z < 23; z++) bare.add(key(x, z));
    for (const { kind, positions: p, indices } of bank.batches) if (kind === 'snow') for (let t = 0; t < indices.length; t += 3) {
      const [ax, az, bx, bz, cx, cz] = [0, 1, 2].flatMap((k) => [p[indices[t + k]! * 3]! * 2 + 0.37, p[indices[t + k]! * 3 + 2]! * 2 + 0.29]) as [number, number, number, number, number, number];
      for (let x = Math.ceil(Math.min(ax, bx, cx)); x <= Math.max(ax, bx, cx); x++) for (let z = Math.ceil(Math.min(az, bz, cz)); z <= Math.max(az, bz, cz); z++) { const s = [side(ax, az, bx, bz, x, z), side(bx, bz, cx, cz, x, z), side(cx, cz, ax, az, x, z)]; if (s.every((v) => v >= -1e-4) || s.every((v) => v <= 1e-4)) bare.delete(key(x, z)); }
    }
    expect([...bare]).toEqual([]);
  });
  it('is a state: without it the same house has the same walls and no snow', () => {
    const { winter: _winter, ...lot } = snowed.lot, summer = planHouse({ ...snowed, lot });
    expect(summer.batches.some((b) => b.kind === 'snow')).toBe(false);
    expect(summer.ground).not.toHaveProperty('winter');
    expect(plan.colliders.length).toBe(summer.colliders.length);
  });
  it('takes its light from the open sky wherever it lies, and says what of it lies on the ground', () => {
    const snow = plan.batches.filter((b) => b.kind === 'snow'), lying: number[] = [], up: number[] = [];
    expect([...new Set(snow.flatMap((b) => b.ranges.map((r) => r.zone)))]).toEqual([PLAN_LIMITS.zones]);
    for (const { positions: p, normals: n, indices } of snow) for (let i = 0; i < indices.length; i += 3) (n[indices[i]! * 4 + 3]! >> FINISH_BITS === WALL_SIDE.ground ? lying : up).push(p[indices[i]! * 3 + 1]! - grade);
    expect(Math.max(...lying)).toBeLessThan(0.4); expect(Math.max(...up)).toBeGreaterThan(5);
    expect(lying.length).toBeGreaterThan(up.length * 0.2);
  });
  it('lies on a bank as it does on level ground, and right up to garden steps', () => {
    const heights = [[-15, -14, 0.1], [15, -14, 0.1], [-15, 5, -0.1], [15, 5, -0.1], [-15, 11, -2.2], [15, 11, -2.2], [-15, 14, -2.3], [15, 14, -2.3]] as [number, number, number][];
    const hill = planHouse({ ...snowed, id: 'snowed-bank', lot: { ...snowed.lot, winter: { snow: 0.13 }, land: { heights, uneven: 0 } }, site: [{ type: 'steps', at: [-3, 8.4], w: 1.6 } as never, { type: 'path', path: [[-3, 5], [-3, 12]], w: 1.4, surface: 'stone' }] }), land = hill.ground as LotPlan, ground = createGround(land);
    /** The share of places in a part of the lot that have snow within 40 cm over them. */
    const covered = (x0: number, x1: number, z0: number, z1: number): number => {
      const step = 0.1, w = Math.round((x1 - x0) / step), d = Math.round((z1 - z0) / step), found = new Uint8Array(w * d);
      for (const { kind, positions: p, indices } of hill.batches) if (kind === 'snow') for (let t = 0; t < indices.length; t += 3) {
        const [a, b, c] = [0, 1, 2].map((k): Vec3 => { const v = indices[t + k]! * 3; return [p[v]!, p[v + 1]!, p[v + 2]!]; }) as [Vec3, Vec3, Vec3], area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
        if (Math.abs(area) < 1e-7) continue;
        for (let j = Math.max(0, Math.floor((Math.min(a[2], b[2], c[2]) - z0) / step - 0.5)); j < d && z0 + (j + 0.5) * step < Math.max(a[2], b[2], c[2]); j++) for (let i = Math.max(0, Math.floor((Math.min(a[0], b[0], c[0]) - x0) / step - 0.5)); i < w && x0 + (i + 0.5) * step < Math.max(a[0], b[0], c[0]); i++) {
          const x = x0 + (i + 0.5) * step, z = z0 + (j + 0.5) * step, u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / area, v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / area, over = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v - ground(x, z);
          if (u >= 0 && v >= 0 && u + v <= 1 && over > 0 && over < 0.4) found[j * w + i] = 1;
        }
      }
      return found.reduce((sum, one) => sum + one, 0) / found.length;
    };
    expect(ground(6, 6) - ground(6, 11)).toBeGreaterThan(1.2);
    expect(covered(3.4, 11, 6.6, 10.4)).toBeGreaterThan(0.98);
    const hole = land.cuts.find((c) => c.bank === 0 && distanceToOutline(c.outline, -3, 8.4) < 0)!.outline, west = Math.min(...hole.map((p) => p[0])), east = Math.max(...hole.map((p) => p[0]));
    expect(covered(west - 0.4, west, 6, 11)).toBeGreaterThan(0.9); expect(covered(east, east + 0.4, 6, 11)).toBeGreaterThan(0.9);
  });
  it('takes leaves off the trees and leaves nothing in flower', () => {
    const kinds = new Set(planHouse(frozen).plants.map((p) => p.species));
    expect(kinds.has('oak')).toBe(false); expect(kinds.has('bare-oak')).toBe(true);
  });
});

describe('a dock', () => {
  it('has a crane that stops people at its feet and lets them pass between its legs', () => {
    const space = new WalkSpace(planHouse(dock));
    expect(leads(space, [-6, 0, -11.57], [-18, 0, -11.57])).toBe(true);
    const plan = planHouse(dock), feet = plan.colliders.filter((c) => Math.abs((c.min[0] + c.max[0]) / 2 + 12) < 3 && c.min[2] < -9 && c.max[2] > -14 && c.max[1] < 3);
    expect(feet.length).toBeGreaterThanOrEqual(4);
  });
  it('keeps trees out of the way of the crane', () => { for (const p of planHouse(dock).plants) expect(Math.hypot(p.x - 2, p.z + 47.6)).toBeGreaterThan(7); });
});

describe('whole sheets of glass', () => {
  const windows = (panes: number, w: number, h: number): HouseSpec => { const spec = structuredClone(glazed); const o = spec.levels[0]!.openings![0]!; Object.assign(o, { panes, w, h }); return spec; };
  it('keep the height they are given, up into the gable', () => {
    const house = createHouse(fitToMetric(structuredClone(glazed)), new MeshBuilder()), tall = house.holes.find((h) => h.run.side === 'S' && h.at === 0)!, high = house.holes.find((h) => h.run.side === 'N')!;
    expect([tall.sill, tall.head]).toEqual([0.25, 8.25]);
    expect(high.head - high.sill).toBe(4);
  });
  it('are no larger than glass is made', () => {
    expect(planHouse(windows(1, 4, 8)).problems.join()).toMatch(/a sheet of 3.9 by 8.0 m is larger than glass is made/);
    expect(planHouse(windows(2, 4, 8)).problems).toEqual([]);
  });
});

describe('a gallery block', () => {
  const plan = planHouse(galleries), space = new WalkSpace(plan);
  it('is climbed by its open stairs to both galleries', () => {
    expect(leads(space, [-10.8, 0, 9.5], [-6, 2.7, 6.4])).toBe(true);
    expect(leads(space, [-6, 2.7, 6.4], [-6, 9.12, 6.4])).toBe(true);
  });
  it('leads along the gallery to the door of the home and out to its balcony', () => { expect(leads(space, [-10.8, 9.12, 6.4], [-2.1, 9.14, 4.5])).toBe(true); expect(leads(space, [-2.1, 9.14, 4.5], [-1.5, 9.12, -6.2])).toBe(true); });
  it('lets its other flats make way where the home is opened', () => { expect(plan.neighbours!.filter((n) => n.min[1] < 1 && n.max[1] > 15).length).toBe(2); });
});
describe('a home hung around an old oak', () => {
  it('leaves the tree where its limb starts, however large it is', () => {
    for (const h of [13, 24]) { const spec = structuredClone(wood); Object.assign(spec.site!.find((i) => i.type === 'tree')!, { h }); const [oak] = planHouse(spec).plants.filter((p) => p.species === 'old-oak'); expect([oak!.x, oak!.z]).toEqual([6.2, -0.4]); }
  });
});
describe('raking posts', () => {
  it('reach the roof over their heads by themselves', () => {
    const top = (site: HouseSpec['site']): number => Math.max(...planHouse({ ...structuredClone(pier), site }).batches.flatMap(({ positions: p }) => Array.from({ length: p.length / 3 }, (_, i) => (Math.abs(p[i * 3 + 2]! - 8.9) < 0.045 && Math.abs(p[i * 3]!) < 4.61 && p[i * 3 + 1]! > 2.8 && p[i * 3 + 1]! < 3.7 ? p[i * 3 + 1]! : -9))));
    const under = roofsOf(createHouse(fitToMetric(structuredClone(pier)), new MeshBuilder())).find((m) => m.over.z1 > 5)!.under(0, 8.85);
    expect(top([])).toBe(-9);
    expect(top(pier.site)).toBeCloseTo(under, 1);
  });
});
describe('a footbridge to a gallery', () => {
  const spec = structuredClone(galleries); spec.site!.push({ type: 'footbridge', from: [6, 16.4], to: [6, 7.4], y: 2.68, style: 'steel', w: 1.5 } as never);
  it('opens the railing where it ends', () => {
    expect(leads(new WalkSpace(planHouse(spec)), [6, 2.71, 12], [6, 2.68, 6.4])).toBe(true);
    const shut = structuredClone(spec); shut.site!.find((i) => i.type === 'footbridge')!.y = 1.6; expect(leads(new WalkSpace(planHouse(shut)), [6, 1.63, 12], [6, 2.68, 6.4])).toBe(false);
  });
});
describe('an entrance cut out of a corner', () => {
  const plan = planHouse(rooftop), space = new WalkSpace(plan);
  it('leads past its column to the door of the shop', () => { expect(leads(space, [9, -0.15, 8], [5.2, 0.03, 4.5])).toBe(true); });
  it('carries a lamp under the storey above', () => { expect(plan.luminaires.some(({ position: [x, y, z] }) => Math.hypot(x - 5.5, z - 4.5) < 0.1 && y > 3.6)).toBe(true); });
});
describe('an area and a stepped lane', () => {
  const space = new WalkSpace(planHouse(lane));
  it('lead from the pavement down to the cellar kitchen and over to the front door', () => {
    expect(leads(space, [-3.5, -0.15, 7.5], [-0.5, -2.75, 4.9])).toBe(true);
    expect(leads(space, [2.6, -0.15, 9], [2.6, 0.45, 4.8])).toBe(true);
  });
  it('keep people from falling in', () => { expect(space.floorAt(0, 5, -0.15)).toBeNull(); });
  it('go down between the walls to the lower street', () => { expect(leads(space, [-5.3, -0.15, 12.2], [-5.3, -2.95, -8.5])).toBe(true); });
});

describe('rooms under a roof', () => {
  it('a roof is whole over the low walls of a loft that has room for them, and open where they are too high', () => {
    const bare = (knee: number): number[] => {
      const spec = structuredClone(bigroof), loft = spec.levels[1]!;
      loft.knee = knee;
      const house = createHouse(fitToMetric(spec), new MeshBuilder(1));
      return Array.from({ length: 80 }, (_, i) => 3 + i * 0.02).filter((z) => roofTopAt(house, -4.5, z) === null);
    };
    expect(bare(0.35)).toEqual([]);
    expect(bare(0.6).length).toBeGreaterThan(3);
  });
  it('a loft floor may lie over the tops of its walls, where its own walls stand in from the eaves', () => {
    const high = structuredClone(bigroof), [ground, loft] = high.levels as [HouseSpec['levels'][number], HouseSpec['levels'][number]];
    ground.height = 2.3; high.roofs![0]!.y = 2.3; loft.y = 2.75; loft.footprint = [{ x: -6.4, z: -3.3, w: 12.8, d: 6.6 }]; loft.rooms![0]!.bounds = { x: -6.4, z: -3.3, w: 12.8, d: 6.6 }; high.roofs![0]!.dormers = [];
    const plan = planHouse(high);
    expect(plan.problems).toEqual([]);
    expect(gapsOf(plan).map((g) => `${g.room} ${g.side} ${g.min.map((v) => v.toFixed(2)).join()} ${g.max.map((v) => v.toFixed(2)).join()}`)).toEqual([]);
  }, 30_000);
  it('a bay of the loft under a large dormer is closed to its cheeks', () => {
    const spec = structuredClone(bigroof), loft = spec.levels[1]!, main = { x: -6.4, z: -3.5, w: 12.8, d: 7 }, bay = { x: -1.15, z: 3.5, w: 3.1, d: 0.5 };
    loft.knee = 0.6; loft.footprint = [main, bay]; loft.rooms = [{ ...loft.rooms![0]!, bounds: main }, { name: 'Window in the dormer', bounds: bay }];
    const house = shellOf(spec), { base, room } = roofsOf(house)[0]!.placed.dormers[0]!;
    expect(house.problems).toEqual([]);
    expect(base - room!.floor).toBeLessThan(1);
    expect(holesOf(house).map(({ at, size, gap, from }) => `${from}: ${Math.round(size * 1e4)} cm2 at ${at.map((v) => v.toFixed(2))}, open for ${gap.toFixed(2)} m`)).toEqual([]);
    // From inside one sees neither the top of its walls nor past it.
    expect(faultsOf(new Solid(planHouse(spec)), 4000).filter((f) => f.room.includes('dormer')).map((f) => `${f.kind} ${f.what} at ${f.at?.map((v) => v.toFixed(2))}`)).toEqual([]);
  });
  it('one looks out of a large dormer from a chair', () => {
    const house = createHouse(fitToMetric(structuredClone(bigroof)), new MeshBuilder(1)), { base, eave, room, glass } = roofsOf(house)[0]!.placed.dormers[0]!;
    expect(Math.min(eave, capOf(room!)) - 0.2 - glass! - room!.floor).toBeLessThan(1.1);
    expect(base - room!.floor).toBeGreaterThan(0.7);
  });
  it('a lantern is a storey of its own to look at, with few things in it or none listed at all', () => {
    expect(planHouse(lookout).storeys.at(-1)).toMatchObject({ name: 'Lantern', empty: false });
    const bare = structuredClone(lookout);
    delete bare.levels[2]!.rooms;
    const plan = planHouse(bare);
    expect(plan.problems).toEqual([]);
    expect(plan.rooms.some((r) => r.name === 'Lantern')).toBe(true);
  });
});

describe('a row on a slope', () => {
  it('steps go down to the ground before each door, in even risers', () => {
    const plan = planHouse(closerow), space = new WalkSpace(plan), ground = space.floorAt(1.7, 7.2, -0.5)!, door = 0.4;
    let last = ground, highest = 0;
    for (let z = 7.2; z > 4; z -= 0.02) { const y = space.floorAt(1.7, z, last + 0.1); if (y === null) continue; highest = Math.max(highest, y - last); last = y; }
    expect(door - last).toBeLessThan(0.05);
    expect(highest).toBeLessThan(0.2);
  });
});

it('sets a hen without a tail on the ridge, green on the side that looks west', () => {
  const hen = structuredClone(stop); Object.assign(hen.site!.find((i) => i.type === 'weathercock')!, { bird: 'hen', color: '#8a5a3c', west: '#6fa08c', rot: 135 });
  const plan = planHouse(hen); expect(plan.problems).toEqual([]);
  const green = plan.batches.filter((m) => m.finishes.includes('copper')); expect(green.length).toBeGreaterThan(0); expect(green.reduce((n, m) => n + flaws(m), 0)).toBe(0);
});

describe('a bus shelter', () => {
  it('has a lamp under its roof where it is asked for', () => {
    const lit = (lamp: boolean) => { const copy = structuredClone(stop), shelter = (copy.site as unknown as { type: string; at: [number, number]; lamp?: boolean }[]).find((i) => i.type === 'bus-shelter')!, [x, z] = shelter.at; shelter.lamp = lamp; return planHouse(copy).luminaires.filter((l) => Math.hypot(l.position[0] - x, l.position[2] - z) < 1); };
    expect(lit(false)).toEqual([]);
    const [lamp, ...more] = lit(true);
    expect(more).toEqual([]); expect(lamp!.facing).toEqual([0, -1, 0]);
    expect(lamp!.position[1]).toBeGreaterThan(1.9); expect(lamp!.position[1]).toBeLessThan(2.4);
  });
});

describe('told wrong', () => {
  const problems = (spec: HouseSpec, change: (copy: HouseSpec) => void): string => { const copy = structuredClone(spec); change(copy); return planHouse(copy).problems.join('; '); };
  it('says what does not fit', () => {
    expect(problems(waterside, (s) => { (s.site as unknown as { type: string; to: number[] }[]).find((i) => i.type === 'jetty')!.to = [-1, -10]; })).toMatch(/jetty \d+ ends on land/);
    expect(problems(townhouse, (s) => { s.lot.w = 14; })).toMatch(/row of houses needs a lot as wide/);
    expect(problems(rooftop, (s) => { Object.assign(s.site!.find((i) => i.type === 'corner-entrance')!, { corner: [-7, 6], out: 'SW' }); })).toMatch(/stands inside a room/);
    expect(problems(stop, (s) => { s.site!.find((i) => i.type === 'weathercock')!.at = [9, 9]; })).toMatch(/weathercock \d+ stands over no roof/);
    expect(problems(stop, (s) => { Object.assign(s.site!.find((i) => i.type === 'bus-shelter')!, { w: 1 }); })).toMatch(/too small to wait in/);
    expect(problems(galleries, (s) => { Object.assign(s.site!.find((i) => i.type === 'gallery-block')!, { ground: 3 }); })).toMatch(/the home's lower floor is at 9.14 m, its galleries are at 3.00 and 9.44/);
    expect(problems(galleries, (s) => { Object.assign(s.site!.find((i) => i.type === 'gallery-block')!, { at: [9, 0] }); })).toMatch(/its flat is/);
    const feature = (type: string, change: object) => (s: HouseSpec): void => { Object.assign((s.features as unknown as { type: string }[]).find((f) => f.type === type)!, change); };
    const item = (type: string, change: object) => (s: HouseSpec): void => { Object.assign((s.site as unknown as { type: string }[]).find((i) => i.type === type)!, change); };
    expect(problems(wood, feature('tree-limb', { to: [-3.9, -1.7] }))).toMatch(/ends too close behind the wall/);
    expect(problems(wood, feature('tree-limb', { to: [-7.4, 3.4] }))).toMatch(/runs through an opening at W/);
    expect(problems(wood, feature('tree-limb', { at: [6.2, 9], to: [-7.4, 9] }))).toMatch(/misses the rooms of l1/);
    expect(problems(wood, feature('tree-limb', { at: [6.2, 1.4] }))).toMatch(/grows from no tree: plant one at 6.2, 1.4/);
    expect(problems(wood, item('tree', { h: 7 }))).toMatch(/room for a crown of only \d\.\d m .*: with h: 1\d(\.5)? it stands over them/);
    expect(problems(bend, feature('lost-rooms', { hearths: [1.5] }))).toMatch(/the hearth at 1.5 has no room there/);
    expect(problems(bend, feature('lost-rooms', { stair: [1, 0.1] }))).toMatch(/the stair needs a storey above and 2 m/);
    expect(problems(field, item('pitch', { w: 8 }))).toMatch(/the long side first/);
    expect(problems(field, item('pitch', { goals: [9, 2] }))).toMatch(/do not suit a field 15 m wide/);
    expect(problems(field, item('floodlight', { h: 30 }))).toMatch(/30 m high: 4 to 18/);
    expect(problems(field, item('scoreboard', { score: [3, 2.5] }))).toMatch(/are not two whole numbers/);
    expect(problems(perch, item('stilts', { level: 'l7' }))).toMatch(/there is no storey l7/);
    expect(problems(pier, item('stilts', { style: 'splayed' }))).toMatch(/only 0.4 m are free under l1, splayed ones need 1.3 m/);
    expect(problems(pier, item('raking-posts', { lean: 2.4 }))).toMatch(/too flat to carry/);
    expect(problems(corner, (s) => { s.lot.square = { w: 12 }; })).toMatch(/a square of 12 by 36 m/);
    expect(problems(pier, (s) => { s.lot.square = {}; })).toMatch(/only a lot on a street in a city/);
    expect(problems(bend, item('river-bank', { drop: 5 }))).toMatch(/drops 5 m: 0.4 to 3.5/);
    expect(problems(glazed, feature('cold-window', { at: 9 }))).toMatch(/cold window at S 9: no window or glass wall there/);
    expect(problems(fronts, feature('wall-number', { at: -2.4 }))).toMatch(/wall number 5 at S -2.4 runs over the/);
    expect(problems(fronts, feature('wall-number', { value: 'A' }))).toMatch(/up to three figures/);
    const letters = (change: object) => (s: HouseSpec): void => { (s.features as unknown[]).push({ type: 'wall-text', level: 'l1', side: 'N', at: 0, text: 'Works & Son', ...change }); };
    expect(problems(fronts, letters({}))).toBe(''); expect(problems(fronts, letters({ text: 'Ж' }))).toMatch(/cannot be written/); expect(problems(fronts, letters({ at: 5 }))).toMatch(/runs over the end/); expect(problems(fronts, letters({ side: 'E', y: 1.4 }))).toMatch(/runs over the/);
    expect(problems(fronts, feature('framed-wall', { columns: 2 }))).toMatch(/a post at 0.00 stands before the window at 0.00/);
    expect(problems(fronts, feature('framed-wall', { fields: ['x..'] }))).toMatch(/no filling is given for "x"/);
    expect(problems(fronts, feature('panel-rail', { from: -2, to: 1 }))).toMatch(/list a balcony with rail none/);
    expect(problems(indoors, (s) => { s.features = [{ type: 'stove', level: 'l1', at: [40, 40] }]; })).toMatch(/no room there/);
    expect(problems(hall, (s) => { s.features = [{ type: 'buttresses', level: 'l1', side: 'E', at: [0.4] }]; })).toMatch(/stands before the window/);
    expect(problems(hall, (s) => { s.features = [{ type: 'buttresses', level: 'l1', side: 'E', at: [-1.6], h: 9 }]; })).toMatch(/higher than its wall/);
    expect(problems(dock, (s) => { (s.site as unknown as { type: string; h?: number }[]).find((i) => i.type === 'dock-crane')!.h = 90; })).toMatch(/90 m high, one like this has 14 to 40/);
    expect(problems(lane, (s) => { (s.site as unknown as { type: string; w: number }[]).find((i) => i.type === 'area')!.w = 5; })).toMatch(/steps of area 0 need/);
    expect(problems(lane, (s) => { (s.site as unknown as { type: string; to: number[] }[]).find((i) => i.type === 'stepped-lane')!.to = [-5.7, 6]; })).toMatch(/too short: 18 steps need/);
    expect(problems(hall, (s) => { s.lot.winter = { snow: 12 }; })).toMatch(/snow is 12, it goes from 0 to 0.4/);
    expect(problems(orchard, (s) => { s.levels[0]!.rooms![0]!.ceiling = { kind: 'flat' }; })).toMatch(/ceiling is flat/);
  });
  it('says which roofs cannot be built', () => {
    expect(problems(bigroof, (s) => { s.roofs![0]!.ends = { N: 'half-hip' }; })).toMatch(/half hip cuts off the top of a gable/);
    expect(problems(rosewindow, (s) => { s.levels[0]!.openings![0]!.sill = 8; })).toMatch(/room for its square under the roof/);
    expect(problems(rosewindow, (s) => { s.levels[0]!.openings![1]!.head = 'round'; })).toMatch(/only a window can be round/);
    expect(problems(archroof, (s) => { s.roofs![0]!.arch = 6; })).toMatch(/an arch over 10\.4 rises/);
    expect(problems(slates, (s) => { s.roofs![0]!.finish = 'shingle'; })).toMatch(/only a roof of slate loses slates/);
    expect(problems(slates, (s) => { s.roofs![0]!.missing = { side: 'E', patches: 3 }; })).toMatch(/no slope to the E to miss slates on/);
    expect(problems(pipes, (s) => { s.roofs![0]!.skylights = [{ at: [-3, 2.6], pipe: true, w: 1.4 }]; })).toMatch(/is a tube 0\.25 to 0\.9 across/);
    expect(problems(cornerwindow, (s) => { s.levels[0]!.openings![0]!.around = { side: 'N', w: 2 }; })).toMatch(/no outside corner at that end of its wall/);
    expect(problems(cornerwindow, (s) => { s.levels[0]!.openings![0]!.around!.w = 9; })).toMatch(/9 m wide on E, where it has from 0\.6 to 6\.9/);
    expect(problems(cornerwindow, (s) => { s.palette.material = 'siding'; })).toMatch(/whose corners need a post/);
    const rowIn = (s: HouseSpec): { climb: number; left: number } => s.features!.find((f) => f.type === 'row') as never;
    expect(problems(closerow, (s) => { rowIn(s).climb = -0.6; })).toMatch(/house 1 of the row stands .* deep in the ground/);
    expect(problems(closerow, (s) => { rowIn(s).left = 9; })).toMatch(/up to six more houses/);
    expect(problems(closerow, (s) => { s.levels[0]!.openings!.push(opening('W', 0, 'window', 1, 1, 1)); })).toMatch(/the W wall is shared with the next house of the row/);
    expect(problems(pilot, (s) => { s.levels[1]!.openings = [{ side: 'S', at: 0, type: 'window', w: 1.2, h: 1.2, sill: 0.9 }]; })).toMatch(/takes only doors that fit between its corners/);
    expect(problems(pilot, (s) => { s.levels[1]!.lookout = { gallery: 0.6 }; })).toMatch(/to cover the corners of the walls below/);
    expect(problems(lookout, (s) => { s.levels[0]!.rooms![0]!.ceiling = { kind: 'double' }; })).toMatch(/Hall is two storeys high, so Gallery over it has no floor/);
    expect(problems(bigroof, (s) => { s.levels[1]!.footprint = [{ x: -6.4, z: -3.4, w: 12.8, d: 6.8 }]; })).toMatch(/too high to look out over/);
    expect(problems(bigroof, (s) => { s.levels[1]!.knee = 0.6; })).toMatch(/the wall of Loft comes up through it at .*, where there is room for a knee of 0\.4/);
    expect(problems(ridges, (s) => { s.roofs![0]!.tops = [{ kind: 'ventilator', at: 0, w: 1.6, h: 1.8, top: 'pyramid', clock: [7, 40] }]; })).toBe('');
    expect(problems(ridges, (s) => { s.roofs![0]!.tops = [{ kind: 'ventilator', at: 9 }]; })).toMatch(/stands past the end of the ridge/);
    expect(problems(ridges, (s) => { s.roofs![0]!.tops = [{ kind: 'ladder', side: 'E', at: 0 }]; })).toMatch(/no slope to the E for a ladder/);
    expect(problems(butterfly, (s) => { s.roofs![1]!.y = 3.2; })).toMatch(/spouts empty the valley/);
    expect(problems(thatch, (s) => { s.roofs![0]!.pitch = 25; })).toMatch(/thatch keeps the rain out/);
    expect(problems(bigroof, (s) => { s.roofs![0]!.pitch = 30; })).toMatch(/as high as the roof lets it|no room for its dormer/);
  });
});
