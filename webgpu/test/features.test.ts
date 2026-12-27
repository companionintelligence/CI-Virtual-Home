import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MeshBuilder, type Vec2 } from '../src/scene/geometry/MeshBuilder';
import { createHouse, type House, type HouseLevel } from '../src/scene/house/context';
import { buildFacade } from '../src/scene/house/facade';
import { buildFeatures } from '../src/scene/house/features';
import { baysOf } from '../src/scene/house/features/bay';
import { builtinsOf } from '../src/scene/house/features/builtin';
import { fireplacesOf } from '../src/scene/house/features/fireplaces';
import { porchesOf } from '../src/scene/house/features/porch';
import { buildPost, type PostOptions } from '../src/scene/house/features/posts';
import { fitToMetric, WALL_IN } from '../src/scene/house/metric';
import { buildRoofs } from '../src/scene/house/roofs';
import { buildShell } from '../src/scene/house/shell';
import { buildStairs, floorHoles } from '../src/scene/house/stairs';
import { railEnds } from '../src/scene/house/stairs/flights';
import { railOf } from '../src/scene/house/stairs/guards';
import { GUARD } from '../src/scene/house/stairs/looks';
import { ahead, planStairs, riserOf, runOf, STAIR, type StairPlan } from '../src/scene/house/stairs/plan';
import type { BalconyFeature, BayFeature, BuiltinFeature, Feature, FireplaceFeature, HouseSpec, PorchFeature, Stairs, StyleKey } from '../src/scene/house/types';
import { OUTWARD, perimeter } from '../src/scene/house/walls';
import { packBatches, type HomePlan, type PackedBatch } from '../src/scene/plan';
import type { Rect } from '../src/scene/schema/HomeSpec';
import { flaws } from './support/flaws';
import { Solid } from './support/inspect';

const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);
const holds = (r: Rect, x: number, z: number, by = 0): boolean => x > r.x - by && x < r.x + r.w + by && z > r.z - by && z < r.z + r.d + by;
const at = (...p: number[]): string => p.map((v) => v.toFixed(2)).join(', ');

type Built = { house: House; batches: PackedBatch[] };
/** A home without its garden, furniture and lamps, or only some of its parts. */
function build(spec: HouseSpec, parts = [buildShell, buildStairs, buildFacade, buildRoofs, buildFeatures]): Built {
  const house = createHouse(fitToMetric(spec), new MeshBuilder());
  for (const part of parts) try { part(house); } catch (error) { house.problem(String(error instanceof Error ? error.stack : error)); }
  return { house, batches: packBatches(house.b, house.zones, { texelsPerMetre: 2, luminaires: house.luminaires }).batches };
}
/** Faces of the stairs and features that are wound against their normals or have no area. */
const unsound = (spec: HouseSpec): string[] => build(spec, [buildStairs, buildFeatures]).batches.flatMap((m) => { const n = flaws(m); return n > 0 ? [`${m.level} ${m.kind}: ${n}`] : []; });

/** The middles of a stair's treads and landings, and points to both sides of them. */
function treads({ flights, landings, winding: w }: StairPlan): { x: number; z: number; y: number }[] {
  return [
    ...flights.flatMap((f) => Array.from({ length: f.risers - 1 }, (_, k) => [-0.3, 0, 0.3].map((s) => { const [x, z] = ahead(f.at, f.rot, s * f.w, (k + 0.5) * f.going); return { x, z, y: f.y0 + (k + 1) * riserOf(f) }; })).flat()),
    ...landings.map((l) => ({ x: l.at[0], z: l.at[1], y: l.y })),
    ...(w ? Array.from({ length: w.risers - 1 }, (_, k) => { const [x, z] = ahead(w.at, w.start + w.sweep * (k + 0.5) / (w.risers - 1), 0, w.radius * 0.62); return { x, z, y: w.y0 + (k + 1) * riserOf(w) }; }) : []),
  ];
}
/** Height of the floor or stair closest to `y` at a point. */
const footing = ({ walkable }: House, [x, z]: Vec2, y: number): number => walkable.filter((w) => holds(w.rect, x, z)).map(({ rect, y: y0, rise }) => (rise ? y0 + (rise.y1 - y0) * (rise.axis === 'x' ? (x - rect.x) / rect.w : (z - rect.z) / rect.d) : y0)).reduce((best, h) => (Math.abs(h - y) < Math.abs(best - y) ? h : best), -99);
/** Whether something at waist height stands between two points of a floor. */
const fenced = ({ b }: House, [ax, az]: Vec2, [bx, bz]: Vec2, y: number): boolean => b.colliders.some(({ min, max }) => min[1] < y + 0.7 && max[1] > y + 0.7 && Math.min(ax, bx) < max[0] + 0.03 && Math.max(ax, bx) > min[0] - 0.03 && Math.min(az, bz) < max[2] + 0.03 && Math.max(az, bz) > min[2] - 0.03);

/** Stretches of a storey's holes, wide enough for a person, where one could walk off its floor. */
function openEdges(house: House, level: HouseLevel, holes: readonly Rect[]): string[] {
  const out: string[] = [], y = level.floor, step = 0.05, inside = (x: number, z: number): boolean => level.spec.footprint.some((r) => holds(r, x, z, -WALL_IN - 0.02)) && !holes.some((h) => holds(h, x, z));
  for (const e of perimeter(holes)) {
    const [ox, , oz] = OUTWARD[e.side], across = e.side === 'N' || e.side === 'S';
    for (let t = e.from + step, wide = 0; t < e.to; t += step) {
      const spot = (d: number): Vec2 => (across ? [t, e.line + oz * d] : [e.line + ox * d, t]), on = spot(0.3), off = spot(-0.25);
      wide = inside(...on) && Math.abs(footing(house, on, y) - y) < 0.05 && y - footing(house, off, y) > 0.45 && !fenced(house, on, off, y) ? wide + step : 0;
      if (wide > 0.22) { out.push(`${level.id} ${at(...on)}`); wide = 0; }
    }
  }
  return out;
}

/** What a spec asks for and the built home does not have. */
function missing(house: House): string[] {
  const { features = [] } = house.spec, out: string[] = [], bays = baysOf(house), count = (type: Feature['type']): number => features.filter((f) => f.type === type).length;
  const lie = (name: string, side: PorchFeature['side'], line: number, t: number, deep: number, y: number, slack: number): void => { const [ox, , oz] = OUTWARD[side], p: Vec2 = side === 'N' || side === 'S' ? [t, line + oz * deep] : [line + ox * deep, t]; if (Math.abs(footing(house, p, y) - y) > slack) out.push(`${name} at ${at(...p)}: no floor at ${y.toFixed(2)}`); };
  if (porchesOf(house).length !== count('porch') || bays.length !== count('bay') || fireplacesOf(house).filter((f) => !f.item).length !== count('fireplace') || builtinsOf(house).length + bays.filter((b) => typeof b.seat === 'object' && b.seat).length !== count('builtin')) out.push('a feature was not planned');
  for (const p of porchesOf(house)) lie(`porch ${p.side}`, p.side, p.line, (p.from + p.to) / 2, p.depth * 0.6, p.y, 0.01);
  for (const f of features) if (f.type === 'balcony' || f.type === 'terrace' || f.type === 'loggia') {
    const level = house.level(f.level), { side, from = 0, to = 0, depth = 1.2, rect } = f, lines = house.runs.filter((r) => r.level === level && r.side === side && r.to > from && r.from < to).map((r) => r.line);
    if (rect) lie(f.type, 'S', rect.z, rect.x + rect.w / 2, rect.d / 2, level.floor, 0.03); else lie(f.type, side!, side === 'S' || side === 'E' ? Math.max(...lines) : Math.min(...lines), (from + to) / 2, depth * 0.7, level.floor, 0.03);
  }
  for (const f of fireplacesOf(house)) {
    const near = (x: number, z: number): boolean => Math.hypot(x - f.back[0], z - f.back[1]) < 1.2, burns = house.luminaires.some((l) => l.kind === 'fire' && near(l.position[0], l.position[2]) && Math.abs(l.position[1] - f.room.floor) < 1.2);
    // A breast may be there for the pipe of a stove, which then stands before it. It has no fire of its own.
    if (!f.cold && !burns) out.push(`no fire at ${at(...f.back)}`);
    if (f.cold && (burns || !(f.room.spec.items ?? []).some((i) => /stove$/.test(i.type) && near(...i.at)))) out.push(`${burns ? 'a fire behind the stove' : 'no stove before the breast'} at ${at(...f.back)}`);
  }
  for (const { hole: { run, at: t }, half, deep, floor, lid } of bays) { const [ox, , oz] = OUTWARD[run.side], [x, z] = run.side === 'N' || run.side === 'S' ? [t, run.line] : [run.line, t]; if (!house.glazing.some((g) => Math.hypot(g.center[0] - x - ox * deep, g.center[2] - z - oz * deep) < half + 0.5 && g.center[1] > floor && g.center[1] < lid)) out.push(`no window in the bay at ${at(x, z)}`); }
  for (const { back, room, spec } of builtinsOf(house)) if (!house.b.occluders.some(({ min, max }) => holds({ x: min[0], z: min[2], w: max[0] - min[0], d: max[2] - min[2] }, ...back, 0.3) && max[1] > room.floor + 0.3 && min[1] < room.floor + 2)) out.push(`no ${spec.kind} at ${at(...back)}`);
  return out;
}

describe.each(specs.map((s) => [s.id, s] as const))('%s', (_, spec) => {
  const { house, batches } = build(spec), stairs = planStairs(house);

  it('is sound', () => { expect(house.problems).toEqual([]); expect(unsound(spec)).toEqual([]); });

  it.runIf(stairs.length > 0)('climbs evenly from floor to floor, with room for a head over every tread', () => {
    for (const s of stairs) {
      const steps = s.winding ? [s.winding] : s.flights;
      expect(steps[0]!.y0).toBeCloseTo(s.base, 5); expect(steps.at(-1)!.y1).toBeCloseTo(s.top, 5);
      steps.forEach((f, i) => { expect(riserOf(f)).toBeLessThanOrEqual(STAIR.riser + 1e-6); if (i > 0) { expect(f.y0).toBeCloseTo(steps[i - 1]!.y1, 5); expect(riserOf(f)).toBeCloseTo(riserOf(steps[0]!), 5); } });
      for (const f of s.flights) expect(f.going).toBeGreaterThanOrEqual(STAIR.going - 1e-6);
      s.landings.forEach((l, i) => { const f = s.flights[i]!, [x, z] = ahead(f.at, f.rot, 0, runOf(f) + 0.05); expect(Math.hypot(x - l.at[0], z - l.at[1])).toBeLessThan(l.across); expect(l.y).toBeCloseTo(f.y1, 5); });
    }
    const solid = new Solid({ batches } as unknown as HomePlan);
    expect(stairs.flatMap((s) => treads(s).flatMap(({ x, y, z }) => { const hit = solid.cast([x, y + 0.03, z], [0, 1, 0], STAIR.headroom - 0.04)[0]; return hit ? [`${s.from.id}: ${(hit.t + 0.03).toFixed(2)} m over ${at(x, y, z)}, ${solid.finish(hit.triangle)}`] : []; }))).toEqual([]);
  });

  it.runIf(stairs.length > 0)('is walked from the first tread to the floor above', () => {
    expect(stairs.flatMap((s) => [...treads(s).map(({ x, y, z }) => ({ p: [x, z] as Vec2, y })), { p: ahead(s.head.at, s.head.rot, 0, 0.45), y: s.top }].flatMap(({ p, y }) => (Math.abs(footing(house, p, y) - y) < 0.2 ? [] : [`${s.from.id}: ${at(...p)} at ${y.toFixed(2)}, ${footing(house, p, y).toFixed(2)}`])))).toEqual([]);
  });

  it.runIf(stairs.length > 0)('shows its flights from below, and joins the rail of a winding one to the rail around its well', () => {
    const solid = new Solid({ batches } as unknown as HomePlan), out: string[] = [];
    for (const s of stairs) {
      for (const f of s.flights) for (let k = 3; k < f.risers - 1; k++) {
        const [x, z] = ahead(f.at, f.rot, 0, (k + 0.5) * f.going), y = f.y0 + (k + 1) * riserOf(f) - 0.34, hits = solid.cast([x, y, z], [0, 1, 0], 0.4), [ax, az] = ahead([0, 0], f.rot, 1, 0);
        // Nobody sees into the closed space under a flight.
        const boxed = [1, -1].every((side) => solid.cast([x, y, z], [ax * side, 0, az * side], f.w)[0]?.front === false);
        if (hits.length > 0 && !hits.some((h) => h.front) && !boxed && y > s.base + 0.3) out.push(`${s.from.id} open from below at ${at(x, y + hits[0]!.t, z)}`);
      }
      if (s.winding) for (const [x, z] of railEnds(house, s, railOf(house, s)).head) {
        const met = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).filter(([dx, dz]) => solid.cast([x, s.top + 0.9, z], [dx, 0, dz], 0.2).length > 0 || [-0.03, 0, 0.03].some((aside) => { const hit = solid.cast([x + dx * 0.09 + dz * aside, s.top + 1.4, z + dz * 0.09 + dx * aside], [0, -1, 0], 0.5)[0]; return hit !== undefined && Math.abs(1.4 - hit.t - GUARD.h) < 0.06; }));
        if (met.length < 2) out.push(`${s.from.id} a rail ends in the air at ${at(x, z)}`);
      }
    }
    expect(out).toEqual([]);
  });

  it('opens its floors inside the walls, once, and rails every edge', () => {
    for (const level of house.levels) {
      const holes = floorHoles(house, level);
      for (const h of holes) {
        for (const [u, v] of [[0.01, 0.01], [0.99, 0.01], [0.01, 0.99], [0.99, 0.99]] as const) expect(level.spec.footprint.some((r) => holds(r, h.x + h.w * u, h.z + h.d * v)), `${level.id} ${at(h.x, h.z, h.w, h.d)}`).toBe(true);
        expect(holes.filter((o) => o !== h && o.x < h.x + h.w - 1e-3 && o.x + o.w > h.x + 1e-3 && o.z < h.z + h.d - 1e-3 && o.z + o.d > h.z + 1e-3)).toEqual([]);
      }
      expect(openEdges(house, level, holes)).toEqual([]);
    }
  });

  it.runIf((spec.features ?? []).length > 0)('has all its porches, balconies, bays, hearths and built-ins', () => { expect(missing(house)).toEqual([]); });
});

describe('every option a house file may use', () => {
  const STYLES: readonly StyleKey[] = ['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman'], base = specs.find((s) => s.id === 'gardennook')!;
  /** A box of two storeys, two rooms on each, with a hip roof. */
  const made = (styleKey: StyleKey, features: Feature[], stairs: Stairs[] = []): HouseSpec => {
    const window = (side: 'N' | 'E' | 'S' | 'W', x: number) => ({ side, at: x, type: 'window' as const, w: 1.2, h: 1.3, sill: 0.9 }), storey = (id: string, y: number, names: [string, string]) => ({
      id, name: id, y, height: 2.9, floor: 'oak' as const, footprint: [{ x: -7, z: -5, w: 14, d: 10 }], partitions: [{ from: [1, -5] as Vec2, to: [1, 5] as Vec2, door: 8.4, doorW: 1 }], openings: [window('W', 3.6), window('E', 3.6)],
      rooms: [{ no: '1', name: names[0], bounds: { x: -7, z: -5, w: 8, d: 10 }, items: [] }, { no: '2', name: names[1], bounds: { x: 1, z: -5, w: 6, d: 10 }, items: [] }],
    }), ground = storey('l1', 0.3, ['Living Room', 'Den']);
    return {
      ...base, id: 'made', name: 'Made up', styleKey, facade: [], features, site: [], roofs: [{ over: { x: -7.3, z: -5.3, w: 14.6, d: 10.6 }, y: 6.1, type: 'hip', pitch: 24, overhang: 0.4 }], entry: { level: 'l1', side: 'S', at: -6 },
      levels: [{ ...ground, openings: [{ side: 'S', at: -6, type: 'door', w: 1, h: 2.1 }, ...ground.openings], ...(stairs.length > 0 ? { stairs } : {}) }, storey('l2', 3.2, ['Loft', 'Bedroom'])],
    } as unknown as HouseSpec;
  };
  const right = (spec: HouseSpec): void => { const { house } = build(spec); expect(house.problems).toEqual([]); expect(unsound(spec)).toEqual([]); expect(missing(house)).toEqual([]); for (const l of house.levels) expect(openEdges(house, l, floorHoles(house, l))).toEqual([]); };
  const pick = <T>(list: readonly T[], i: number): T => list[i % list.length]!;

  it.each(STYLES)('built-ins, %s', (style) => {
    const wall = (kind: BuiltinFeature['kind'], from: [number, number], to: [number, number], more: Partial<BuiltinFeature> = {}): BuiltinFeature => ({ type: 'builtin', level: 'l1', kind, from, to, ...more });
    right(made(style, [wall('media-wall', [-7, -3], [-7, 0.6]), wall('niche', [-3, -5], [-4.6, -5]), wall('niche', [-1, -5], [-1.8, -5], { h: 1.9, d: 0.3, color: '#d9c7ae' }), wall('wine-wall', [4, -5], [2.4, -5]), wall('bookcase-wall', [7, -1], [7, -4]), wall('window-seat', [2, 5], [4.6, 5], { color: '#8a9a8c' }), wall('bookcase-wall', [-5, -5], [-1, -5], { level: 'l2', h: 1.1, face: 'right' }), wall('window-seat', [3, 5], [4.2, 5], { level: 'l2' })]));
  });

  it.each(['modern', 'mantel', 'stone', 'painted-brick', 'tv-breast'] as const)('%s hearths', (style) => {
    const hearth = (level: string, x: number, more: Partial<FireplaceFeature>): FireplaceFeature => ({ type: 'fireplace', level, at: [x, -4.8], rot: 0, style, ...more });
    for (const look of ['farmhouse', 'modern'] as const) right(made(look, [hearth('l1', -3, { stack: 'outside' }), hearth('l1', 4, { stack: 'inside', w: 1.5, color: '#8b3f2e' }), hearth('l2', -5.4, { chimney: false }), hearth('l2', 6, { w: 1.4, stack: 'inside', chimney: { color: '#c9b79c' } as FireplaceFeature['chimney'] & object })]));
  });

  it('a chimney that shows its bricks in the storey that asks for them, and one lamp over a hatch', () => {
    const wears = (bare?: readonly string[], lantern?: 'gooseneck'): { asked: Set<string>; lamps: number } => {
      const spec = made('cottage', [{ type: 'fireplace', level: 'l1', at: [-3, -4.8], rot: 0, style: 'mantel', stack: 'inside', chimney: { color: '#94503a', material: 'brick', ...(bare && { bare }) } }]), hatch = { side: 'N' as const, at: 4, type: 'window' as const, w: 0.6, h: 0.45, sill: 1, ...(lantern && { lantern }) };
      spec.levels[0]!.openings!.push(hatch); const house = createHouse(fitToMetric(spec), new MeshBuilder()), asked = new Set<string>(), batch = house.b.batch.bind(house.b), upper = new Set(house.levels[1]!.rooms.map((r) => r.zone));
      house.b.batch = ((zone, surface, ...rest) => { if (upper.has(zone as never)) asked.add(`${surface.finish} ${surface.color}`); return batch(zone, surface, ...rest); }) as typeof batch;
      buildFacade(house); const lamps = house.luminaires.length; buildFeatures(house); expect(house.problems).toEqual([]); return { asked, lamps };
    };
    expect([...wears().asked]).not.toContain('brick #94503a'); expect([...wears(['l2']).asked]).toContain('brick #94503a');
    expect(wears(undefined, 'gooseneck').lamps).toBe(wears().lamps + 1);
  });

  it('bays of both forms, under every roof, on every foot', () => {
    const roofs = ['hip', 'shed', 'flat', 'gable', 'none'] as const, skirts = ['grade', 'oriel', 'none'] as const;
    for (let i = 0; i < 10; i++) {
      const bay = (level: string, x: number, k: number): BayFeature => ({ type: 'bay', level, side: 'S', at: x, w: 2.4, depth: pick([0.6, 0.9], k), form: pick(['box', 'canted'] as const, i), roof: pick(roofs, k), ...(level === 'l2' ? { skirt: pick(skirts, k) } : {}), ...(k % 2 ? { sill: 0.1, head: 2.5 } : {}) });
      right(made(pick(STYLES, i), [bay('l1', -2.5, i), bay('l2', -2.5, i + 1), bay('l1', 4, i + 2), { ...bay('l2', 0, i + 3), side: 'N' }]));
    }
  });

  it('porches under every roof, on every kind of post', () => {
    const roofs = ['shed', 'hip', 'gable', 'flat', 'none'] as const, posts = ['square', 'round', 'turned', 'tapered', 'steel'] as const, rails = [true, { style: 'spindle' }, { style: 'glass', h: 1 }, { style: 'metal' }, { style: 'timber' }, false] as const;
    for (let i = 0; i < 10; i++) right(made(pick(STYLES, i), [
      { type: 'porch', side: 'S', from: -7, to: pick([-2, 7], i), depth: 2.4, roof: pick(roofs, i), posts: { style: pick(posts, i + Math.floor(i / 5)) }, rail: pick(rails, i), floorY: pick([0.3, 0.12], i), steps: pick([true, false, { at: -6, w: 1.6 }], i) },
      { type: 'porch', side: 'E', from: -3, to: 2, depth: 1.8, roof: pick(roofs, i + 2), posts: { n: 3, style: pick(posts, i + 1), size: 0.22 }, rail: pick(rails, i + 3) },
    ] as PorchFeature[]));
  });

  it('balconies, terraces and loggias with every railing', () => {
    (['glass', 'metal', 'timber', 'parapet', 'none'] as const).forEach((rail, i) => right(made(pick(STYLES, i), [
      { type: 'balcony', level: 'l2', side: 'S', from: -4, to: 0, depth: 1.4, rail }, { type: 'balcony', level: 'l2', side: 'W', from: -2, to: 1, depth: 1, rail, floorColor: '#9a6b45' },
      { type: 'terrace', level: 'l2', rect: { x: 7, z: -3, w: 3, d: 4 }, rail }, { type: 'loggia', level: 'l2', rect: { x: 1.6, z: 5, w: 4, d: 1.6 }, rail, posts: 3 },
    ] as BalconyFeature[])));
  });

  it('stairs of every kind, either way round', () => {
    const kinds = ['timber', 'colonial', 'closed', 'spiral', 'L', 'U'] as const, hands = ['both', 'left', 'right', 'none'] as const;
    for (let i = 0; i < 12; i++) {
      const type = pick(kinds, i), stair = { type, to: 'l2', at: type === 'spiral' ? [-3, 0] : [-3.4, 2.4], rot: 180, w: pick([1, 1.2, 0.9], i), handrailSide: pick(hands, i + Math.floor(i / 4)), turn: pick(['left', 'right'] as const, Math.floor(i / 6)), riser: pick(['open', 'closed'] as const, i + Math.floor(i / 6)), autoVoid: true, ...(i > 5 ? { style: pick(['colonial', 'closed'] as const, i), split: 0.35, gap: 0.3, landing: 1.3, treadWood: 'walnut', stringer: '#2b2f33' } : {}) } as unknown as Stairs, spec = made(pick(STYLES, i), [], [stair]);
      right(spec);
      const { house, batches } = build(spec), [plan] = planStairs(house), solid = new Solid({ batches } as unknown as HomePlan);
      expect(plan!.style === 'spiral').toBe(type === 'spiral');
      for (const { x, y, z } of treads(plan!)) { expect(solid.cast([x, y + 0.03, z], [0, 1, 0], STAIR.headroom - 0.04)).toEqual([]); expect(Math.abs(footing(house, [x, z], y) - y)).toBeLessThan(0.2); }
    }
  });
});

it('builds posts without a gap from the ground to what they carry', () => {
  for (const style of ['steel', 'square', 'tapered', 'round', 'turned'] as PostOptions['style'][]) for (const size of [0.12, 0.22]) {
    const b = new MeshBuilder(), spans: [number, number][] = [];
    buildPost(b, 'yard-s', 2.6, { style, size, surface: { finish: 'paintedWood', color: '#ffffff' } });
    for (const { positions, indices, indexCount } of b.batches.values()) for (let i = 0; i < indexCount; i += 3) { const ys = [0, 1, 2].map((k) => positions[indices[i + k]! * 3 + 1]!); spans.push([Math.min(...ys), Math.max(...ys)]); }
    let top = 0;
    for (const [low, high] of spans.sort((p, q) => p[0] - q[0])) { expect(low, `${style} ${size}`).toBeLessThan(top + 0.01); top = Math.max(top, high); }
    expect(top).toBeGreaterThan(2.585);
  }
});
