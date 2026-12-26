import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { MeshBuilder, PART, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { contains, createHouse, type House } from '../src/scene/house/context';
import { buildFacade } from '../src/scene/house/facade';
import { digits } from '../src/scene/house/facade/entry';
import { frontsOf, type Front } from '../src/scene/house/facade/front';
import { fitToMetric, WALL_OUT } from '../src/scene/house/metric';
import { planHouse, type HousePlan } from '../src/scene/house/planHouse';
import { buildRoofs } from '../src/scene/house/roofs';
import { boundsOf, grown, roofsOf, storeyUnder, volumesOf, within, type RoofModel } from '../src/scene/house/roofs/model';
import { onSide, outwardOf, roofingOf } from '../src/scene/house/roofs/parts';
import { roomIn, underRoof } from '../src/scene/house/roofs/placed';
import { holds, inside } from '../src/scene/house/roofs/polygon';
import { leafOf } from '../src/scene/house/shell/doors';
import { Outside } from '../src/scene/house/shell/outside';
import type { HouseSpec } from '../src/scene/house/types';
import { wallPoint } from '../src/scene/house/walls';
import { packBatches, type HomePlan, type PackedBatch } from '../src/scene/plan';
import { FINISH_BITS, WALL_SIDE } from '../src/scene/walls';
import { FINISHES, SPECS, type Finish } from '../src/rendering/materials/finishes';
import { folded } from './fixtures/parts/folded';
import { flaws } from './support/flaws';
import { faultsOf, Solid, type Hit } from './support/inspect';

vi.setConfig({ testTimeout: 120_000 });
const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);

/** A home as a whole, and its roofs and facades by themselves. */
interface Home { spec: HouseSpec; house: House; batches: PackedBatch[]; own: Solid; plan: HousePlan; whole: Solid }
let latest: Home | null = null;
function home(spec: HouseSpec): Home {
  if (latest?.spec === spec) return latest;
  const house = createHouse(fitToMetric(spec), new MeshBuilder());
  house.b.part = PART.wall; buildFacade(house);
  house.b.part = PART.lid; buildRoofs(house);
  const plan = planHouse(spec, { texelsPerMetre: 2 }), { batches } = packBatches(house.b, house.zones, { texelsPerMetre: 2, storeys: plan.storeys ?? [] });
  return latest = { spec, house, batches, own: new Solid({ batches } as unknown as HomePlan), plan, whole: new Solid(plan) };
}
/** The finish of a triangle and the wall it is part of, as its corners carry them. */
function packed({ plan: { batches }, batch }: Solid, triangle: number): number {
  const k = batch[triangle]!, first = batches.slice(0, k).reduce((n, b) => n + b.indices.length / 3, 0), { indices, normals } = batches[k]!;
  return normals[indices[(triangle - first) * 3]! * 4 + 3]!;
}
const finishOf = (solid: Solid, h: Hit): Finish => FINISHES[packed(solid, h.triangle) & (1 << FINISH_BITS) - 1]!;
const at = (...p: number[]): string => p.map((v) => v.toFixed(2)).join(', ');

/** What one sees along a ray: faces from their front, and glass. */
const seen = (solid: Solid, from: Vec3, d: Vec3, reach?: number): Hit[] => solid.cast(from, d, reach).filter((h) => h.front || ['glass', 'thin'].includes(solid.kind(h.triangle)));
const DOWN: Vec3 = [0, -1, 0], SKY = 40;
/** How far out of the wall something stands at a place on it; NaN where nothing does. */
function proud({ own }: Home, f: Front, x: number, y: number, out = 0.9): number {
  const from = f.point(x, y, out), to = f.point(x, y, 0), d = to.map((v, i) => (v - from[i]!) / out) as unknown as Vec3;
  return out - (seen(own, from, d, out + 0.02)[0]?.t ?? NaN);
}
/** How far below a point of the wall's frame the first thing lies. */
const below = ({ own }: Home, f: Front, x: number, y: number, out: number): number => seen(own, f.point(x, y, out), DOWN)[0]?.t ?? Infinity;
const above = ({ own }: Home, f: Front, x: number, y: number, out: number): number => seen(own, f.point(x, y, out), [0, 1, 0])[0]?.t ?? Infinity;
/** Whether the test holds somewhere from `a` to `b`. */
const some = (a: number, b: number, test: (v: number) => boolean, step = 0.04): boolean => { for (let v = a; v <= b + 1e-9; v += step) if (test(v)) return true; return false; };

/** What an opening asks for and does not have. */
function missing(h: Home, f: Front): string[] {
  const { half, h: tall, fit: { hole, walk } } = f, o = hole.opening, out: string[] = [], { surround, canopy, head } = o ?? {}, mid = Math.max(f.foot, 0) + (tall - Math.max(f.foot, 0)) * 0.55, where = `${hole.run.level.id} ${hole.run.side} ${hole.at.toFixed(2)}`;
  // Beside another opening or a corner there may be no wall for it.
  const both = (from: number, to: number, least: number): boolean => ([-1, 1] as const).every((s) => f.room[s < 0 ? 'left' : 'right'] < 0.03 || some(from, to, (x) => proud(h, f, s * (half + x), mid) >= least, 0.01));
  if (surround && head !== 'round' && surround.kind !== 'none' && surround.kind !== 'brick-soldier' && !both(0.006, 0.12, surround.kind === 'box-reveal' ? 0.05 : 0.012)) out.push(surround.kind ?? 'casing');
  if (surround?.kind === 'brick-soldier' && !(proud(h, f, 0.03, tall + 0.05) >= 0.005)) out.push('soldiers');
  if (surround?.sill && !walk && !(below(h, f, 0, 0.12, surround.sill * 0.7) < 0.2)) out.push('sill');
  if (o?.shutters && !both(0.03, 0.8, 0.03)) out.push('shutters');
  if (o?.box && !some(0.03, 0.3, (z) => below(h, f, half * 0.4, 0.3, z) < 0.75)) out.push('window box');
  if (canopy && !some(0.1, 0.8, (z) => above(h, f, 0.05, tall - 0.3, z) < 1.6, 0.1)) out.push('canopy');
  if (head && ['crown', 'pediment', 'keystone'].includes(head) && !some(0.02, 0.5, (y) => proud(h, f, 0, tall + y) >= 0.02)) out.push(head);
  if (o?.lantern && f.lamps.length === 0) out.push('lantern');
  return out.map((what) => `${where}: ${what}`);
}
/** What a roof asks for and does not have. */
function lacking(h: Home, m: RoofModel): string[] {
  const { own, house } = h, { roof, placed: { dormers, skylights, stack } } = m, out: string[] = [], down = (x: number, z: number): Hit | undefined => seen(own, [x, SKY, z], DOWN)[0];
  if (dormers.length !== (roof.dormers ?? []).length) out.push('dormers');
  for (const { side, u, base, eave, line, front, style } of dormers) {
    // Its front stands upright on the slope.
    const from = onSide(side, line, u, (base + eave) / 2, 6), [ox, oz] = outwardOf(side), hit = seen(own, from, [-ox, 0, -oz])[0];
    if (!hit || Math.abs(hit.t - 6 - front) > 0.3) out.push(`${style} dormer at ${u.toFixed(2)}, seen ${hit ? (hit.t - 6 - front).toFixed(2) : 'nothing'}`);
  }
  if (skylights.length !== (roof.skylights ?? []).length) out.push('skylights');
  // Beside its middle, where a bar may be.
  for (const s of skylights) if (![[0, 0], [0.13, 0.13], [-0.13, 0.13]].some(([dx, dz]) => { const hit = down(s.x + dx!, s.z + dz!); return hit && own.kind(hit.triangle) === 'glass' && Math.abs(SKY - hit.t - m.top(s.x + dx!, s.z + dz!)) < 0.35; })) out.push(`skylight at ${at(s.x, s.z)}`);
  if (roof.chimney) { const { x = 0, z = 0, w = 0, d = 0, top = 0 } = stack ?? {}; if (!stack || ![[0, 0], [0.45, 0.45], [-0.45, 0.45], [0.45, -0.45]].some(([i, k]) => { const hit = down(x + i! * w, z + k! * d); return hit && SKY - hit.t > top - 0.05; })) out.push('chimney'); }
  if (roof.planted && ![...house.plants].some((p) => p.y !== undefined && Math.abs(p.y - m.top(p.x, p.z)) < 0.2 && p.x > m.over.x0 && p.x < m.over.x1 && p.z > m.over.z0 && p.z < m.over.z1)) out.push('plants');
  for (const s of roof.gableGlass ?? []) {
    const { x0, x1, z0, z1 } = m.walls, across = s === 'N' || s === 'S', mid = across ? (x0 + x1) / 2 : (z0 + z1) / 2, line = s === 'N' ? z0 : s === 'S' ? z1 : s === 'E' ? x1 : x0, [ox, oz] = outwardOf(s), high = m.under(across ? mid : line - ox * 0.3, across ? line - oz * 0.3 : mid), y = m.plate + (high - m.plate) * 0.45;
    if (!some(-0.35, 0.35, (u) => { const hit = seen(own, onSide(s, line, mid + u, y, 1.2), [-ox, 0, -oz], 2)[0]; return hit !== undefined && own.kind(hit.triangle) === 'glass'; })) out.push(`glass in its ${s} gable`);
  }
  return out.map((what) => `roof ${m.index}: ${what}`);
}

/** Calls back for the points of a grid over the roofs. */
function over(models: readonly RoofModel[], apart: number, call: (x: number, z: number) => void): void {
  const x0 = Math.min(...models.map((m) => m.over.x0)), x1 = Math.max(...models.map((m) => m.over.x1)), z0 = Math.min(...models.map((m) => m.over.z0)), z1 = Math.max(...models.map((m) => m.over.z1));
  for (let x = x0 + 0.013; x < x1; x += apart) for (let z = z0 + 0.017; z < z1; z += apart) call(x, z);
}

describe.each(specs.map((s) => [s.id, s] as const))('%s', (_, spec) => {
  it('builds its roofs and facades without a problem, in sound faces', () => {
    const { house, batches } = home(spec);
    expect([...new Set(house.problems)]).toEqual([]);
    expect(batches.filter((m) => flaws(m) > 0).map((m) => `${m.level} ${m.kind}: ${flaws(m)}`)).toEqual([]);
  });
  it('covers its rooms, with an underside to every roof', () => {
    const { house, plan, whole } = home(spec), models = roofsOf(house).filter((m) => m.type !== 'glass' && !m.beam), outside = new Outside(house), bad: string[] = [];
    over(models, 0.19, (x, z) => {
      const roofs = models.filter((m) => m.faces.some((f) => inside(f.whole, x, z, -0.03))), want = Math.min(...roofs.filter((m) => x > m.walls.x0 - 0.03 && x < m.walls.x1 + 0.03 && z > m.walls.z0 - 0.03 && z < m.walls.z1 + 0.03).map((m) => m.top(x, z))), hits = whole.cast([x, SKY, z], DOWN), first = hits.find((h) => h.front || whole.kind(h.triangle) === 'glass');
      if (!first) return;
      const y = SKY - first.t, room = plan.rooms[whole.zone[first.triangle]!], glass = whole.kind(first.triangle) === 'glass';
      if (want < Infinity && y < want - 0.12) bad.push(`past a roof at ${at(x, y, z)}`);
      else if (room?.indoor && !glass) bad.push(`into ${room.id} at ${at(x, y, z)}`);
      else if (!glass && roofs.some((m) => Math.abs(m.top(x, z) - y) < 0.03) && !outside.solid([x, y - 0.35, z])) {
        // Past the layers of the roof the sun must not shine on anything that faces up.
        const next = hits.find((h) => h.t > first.t + (h.front ? 0.35 : 1e-3));
        if (next?.front) bad.push(`through a roof at ${at(x, y, z)} onto ${at(SKY - next.t)}`);
      }
    });
    expect(bad.slice(0, 8)).toEqual([]);
  });
  it('keeps its roofs out of the air of its rooms', () => {
    const { house, plan, whole } = home(spec), outside = new Outside(house), bad: string[] = [];
    /** Height of something with the light of the sky right under a ceiling. */
    const poke = (x: number, z: number): number | null => {
      const hits = whole.cast([x, SKY, z], DOWN).filter((h) => whole.kind(h.triangle) === 'surface'), i = hits.findIndex((h) => !h.front && plan.rooms[whole.zone[h.triangle]!]?.indoor), next = i < 0 ? undefined : hits.slice(i + 1).find((h) => h.t > hits[i]!.t + 2e-3);
      return next?.front && !plan.rooms[whole.zone[next.triangle]!] && !outside.solid([x, SKY - next.t - 0.1, z]) ? SKY - next.t : null;
    };
    over(roofsOf(house), 0.17, (x, z) => { const y = poke(x, z); if (y !== null && [[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].every(([i, k]) => poke(x + i!, z + k!) !== null)) bad.push(at(x, y, z)); });
    expect(bad.slice(0, 8)).toEqual([]);
  });
  it('lets no daylight in over its walls', () => {
    const { plan, whole } = home(spec), ceilings = new Map(plan.rooms.map((r) => [r.id, r.box.max[1]]));
    expect(faultsOf(whole).filter((f) => f.toward[1] > 0 && (!f.at || f.at[1] > ceilings.get(f.room.split(' ')[0]!)! - 0.1)).map((f) => `${f.room}: ${f.kind} ${f.what} from ${at(...f.from)} toward ${at(...f.toward)}`)).toEqual([]);
  });
  it('dresses its openings and roofs with all they ask for', () => {
    const h = home(spec);
    expect([...frontsOf(h.house).flatMap((f) => missing(h, f)), ...roofsOf(h.house).filter((m) => !m.beam && !m.lidded).flatMap((m) => lacking(h, m))]).toEqual([]);
  });
  it('wears the roofing it asks for, also where a roof of another storey covers it', () => {
    const { house, own } = home(spec), models = roofsOf(house).filter((m) => m.type !== 'glass' && !m.beam && !m.lidded && !m.roof.planted), worn = models.map(() => new Map<string, number>()), bad: string[] = [];
    const storey = (m: RoofModel): number => Math.max(-Infinity, ...[storeyUnder(house, m)?.floor ?? -Infinity, ...m.carriers.map((v) => v.floor)]);
    over(models, 0.19, (x, z) => {
      const hits = seen(own, [x, SKY, z], DOWN), first = hits[0], tops = (slack: number): number[] => models.map((m) => (m.faces.some((f) => inside(f.whole, x, z, slack)) ? m.top(x, z) : -Infinity)), top = tops(-0.1), near = tops(0.1);
      models.forEach((m, i) => {
        if (first && Math.abs(SKY - first.t - top[i]!) < 0.004) { const what = finishOf(own, first); worn[i]!.set(what, (worn[i]!.get(what) ?? 0) + 1); }
        const apart = (o: RoofModel): number => Math.abs(storey(o) - storey(m));
        if (top[i] === -Infinity || !models.some((o, k) => top[k]! > top[i]! + 0.05 && apart(o) > 2 && apart(o) < Infinity) || models.some((o, k) => k !== i && near[k]! > top[i]! - 0.05 && !(apart(o) > 2))) return;
        // Taller walls stand in its way, and rooms that are open up to the other roof.
        if (volumesOf(house).some((v) => within(grown(v.bounds, 0.25), x, z) && v.floor < top[i]! + 0.3 && (top[i]! < v.top + 0.5 || (v.level.spec.knee !== undefined && v.level !== storeyUnder(house, m)) || v.level.rooms.some((r) => underRoof(r) && within(grown(boundsOf(r.bounds), 0.25), x, z))))) return;
        if (!m.faces.some((f) => holds(f.region, x, z)) && !hits.some((h) => Math.abs(SKY - h.t - top[i]!) < 0.004)) bad.push(`roof ${i} has a hole at ${at(x, top[i]!, z)}`);
      });
    });
    models.forEach((m, i) => { const all = [...worn[i]!], most = all.sort((p, q) => q[1] - p[1])[0]; if (most && most[1] > 3 && most[0] !== roofingOf(m).finish) bad.push(`roof ${m.index}: ${roofingOf(m).finish}, seen ${most[0]}`); });
    expect(bad.slice(0, 8)).toEqual([]);
  });
  it('keeps its downpipes clear of doors and windows', () => {
    const h = home(spec), bad: string[] = [];
    for (const f of frontsOf(h.house)) for (const u of [-0.95, -0.6, -0.2, 0.2, 0.6, 0.95]) for (const v of [0.25, 0.7]) {
      const from = f.point(u * f.half, v * f.h, 0.25), to = f.point(u * f.half, v * f.h, 0.02), hit = seen(h.own, from, to.map((q, i) => (q - from[i]!) / 0.23) as unknown as Vec3, 0.23)[0];
      if (hit && finishOf(h.own, hit) === 'aluminium' && !f.hole.opening?.canopy) bad.push(`${f.hole.run.level.id} ${f.hole.run.side} ${f.hole.at.toFixed(2)}`);
    }
    expect([...new Set(bad)]).toEqual([]);
  });
  it('lets nobody out through a door onto nothing, nor onto a roof that is no floor', () => {
    const { house, plan } = home(spec), floorAt = (x: number, y: number, z: number): boolean => plan.walkable.some(({ rect: r, y: low, rise }) => x > r.x - 0.02 && x < r.x + r.w + 0.02 && z > r.z - 0.02 && z < r.z + r.d + 0.02 && y > Math.min(low, rise?.y1 ?? low) - 0.25 && y < Math.max(low, rise?.y1 ?? low) + 0.25);
    expect(house.holes.filter((h) => (h.kind === 'slider' || (h.kind === 'door' && leafOf(h) !== 'none')) && h.run.level.index > 0).flatMap((h) => {
      const [x, y, z] = wallPoint(h.run, h.at, h.sill, 0.55), [cx, , cz] = wallPoint(h.run, h.at, 0, 0.1), barred = plan.colliders.some(({ min, max }) => cx > min[0] - 0.12 && cx < max[0] + 0.12 && cz > min[2] - 0.12 && cz < max[2] + 0.12 && min[1] < y + 0.7 && max[1] > y + 0.7);
      return barred || floorAt(x, y, z) ? [] : [`${h.run.level.id} ${h.run.side} ${at(x, y, z)}`];
    })).toEqual([]);
  });
  it('leaves the walls of an attic and the downpipes standing when the roof comes off', () => {
    const { house, own, whole } = home(spec), side = (solid: Solid, h: Hit): number => packed(solid, h.triangle) >> FINISH_BITS, bad: string[] = [];
    /** Whether a place is at the side of a dormer, which goes with its roof. */
    const cheek = (x: number, z: number): boolean => roofsOf(house).some((m) => m.placed.dormers.some(({ side: s, u, w, line }) => { const [along, deep] = s === 'N' || s === 'S' ? [x, z] : [z, x]; return Math.abs(Math.abs(along - u) - w / 2) < 0.15 && Math.abs(deep - line) < 1.2; }));
    for (const { bounds: r, floor, name, level } of house.rooms) {
      const { knee } = level.spec, roof = roofsOf(house).find((m) => storeyUnder(house, m) === level);
      if (knee === undefined) continue;
      // Past the furniture, at the knee walls, and higher up at the gables.
      const ends: Vec3[] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
      for (const [y, ways] of [[knee * 0.6, ends], [knee + 0.35, ends.filter((d) => (d[0] !== 0) === (roof?.ridge === 'x'))]] as const) for (const d of ways) {
        const half = (d[0] !== 0 ? r.w : r.d) / 2, from: Vec3 = [r.x + r.w / 2, floor + y, r.z + r.d / 2], along = (t: number): Vec3 => from.map((v, i) => v + d[i]! * t) as unknown as Vec3, past = along(half + 0.3);
        // There is no room over a flat ceiling or a slope, and what stands over the lower ceiling of the next room goes with that.
        if (!roomIn(house, from) || !roomIn(house, along(half - 0.1)) || (house.rooms.some((o) => o.indoor && o.level === level && contains(o.bounds, past[0], past[2])) && !roomIn(house, past))) continue;
        // A lamp in the room goes with its ceiling, and past its walls other rooms begin.
        const hit = seen(whole, from, d, half + 0.6).find((h) => h.t > half - 0.4 && whole.kind(h.triangle) !== 'glass' && side(whole, h) !== WALL_SIDE.none);
        if (hit && side(whole, hit) === WALL_SIDE.lid && !cheek(from[0] + d[0] * hit.t, from[2] + d[2] * hit.t)) bad.push(`${name} at ${y.toFixed(2)} toward ${d.join(' ')}, ${hit.t.toFixed(2)} away`);
      }
    }
    for (const run of house.runs) for (let u = run.from; u < run.to; u += 0.03) {
      const [ox, oz] = outwardOf(run.side), hit = seen(own, onSide(run.side, run.line, u, run.level.floor + 1.2, WALL_OUT + 0.4), [-ox, 0, -oz], 0.39)[0];
      if (hit && hit.t > 0.27 && finishOf(own, hit) === 'aluminium' && side(own, hit) === WALL_SIDE.lid && !cheek(...(([x, , z]) => [x, z] as const)(onSide(run.side, run.line, u, 0, WALL_OUT + 0.4 - hit.t)))) bad.push(`pipe at ${at(...onSide(run.side, run.line, u, run.level.floor + 1.2))}`);
    }
    expect(bad.slice(0, 8)).toEqual([]);
  });
});

it('writes house numbers in sound strokes', () => {
  const b = new MeshBuilder(), brush = b.batch('sky', { finish: 'blackMetal' });
  for (let n = 0; n < 10; n++) b.place([n, 0, 0], 0, () => { digits(b, brush, `${n}`, 0.12, 0, 0.006); });
  const { batches } = packBatches(b, [], { texelsPerMetre: 2 }), solid = new Solid({ batches } as unknown as HomePlan);
  expect(batches.map(flaws)).toEqual(batches.map(() => 0));
  for (let n = 0; n < 10; n++) expect(some(-0.06, 0.06, (x) => some(-0.06, 0.18, (y) => seen(solid, [n + x, y, 1], [0, 0, -1]).length > 0, 0.01), 0.01), `${n}`).toBe(true);
});

describe('matter by name', () => {
  const small = specs.find((s) => s.id === 'gardennook')!, finishesOf = (spec: HouseSpec): Set<Finish> => { const { plan } = home(spec), out = new Set<Finish>(); for (const { finishes } of plan.batches) for (const f of finishes) out.add(f); return out; };
  it.each([
    ['hand-brick', 'zinc', 'handBrick', 'zinc'], ['ashlar', 'slate', 'ashlar', 'roofSlate'], ['flint', 'thatch', 'flint', 'thatch'], ['larch', 'copper', 'larch', 'patina'], ['charred', 'seam', 'charredWood', 'seamMetal'],
    ['rammed-earth', 'membrane', 'rammedEarth', 'membrane'], ['zinc', 'zinc', 'zinc', 'zinc'], ['board-concrete', 'tile', 'boardConcrete', 'roofTile'],
  ] as const)('builds walls of %s under a roof of %s', (material, finish, wall, roof) => {
    const spec = structuredClone(small);
    spec.facade = [];
    for (const level of spec.levels) { for (const volume of level.footprint) { volume.material = material; volume.color = '#a8705a'; } }
    for (const r of spec.roofs ?? []) r.finish = finish;
    const found = finishesOf(spec);
    expect(found).toContain(wall); expect(found).toContain(roof);
  });
  it('counts the tiles of the picture as the tiles over an eave do', () => { expect((SPECS.roofTile.look as { count: readonly number[] }).count).toEqual([5, 4]); });
});

describe('a folded roof', () => {
  it('keeps its valleys where the floor under it steps up', () => {
    const spec = structuredClone((folded as unknown as { spec?: HouseSpec }).spec ?? folded as unknown as HouseSpec), [low] = spec.levels, high = structuredClone(low!), line = -1.6, up = 0.68;
    low!.footprint = [{ x: -8, z: -4, w: 6.4, d: 8 }]; low!.rooms = []; low!.openings = low!.openings!.filter((o) => o.at < line);
    Object.assign(high, { id: 'l2', name: 'Upper half', y: low!.y + up, height: low!.height - up, split: true, footprint: [{ x: line, z: -4, w: 9.6, d: 8 }], rooms: [], openings: [] });
    spec.levels = [low!, high];
    const edges = roofsOf(createHouse(fitToMetric(spec), new MeshBuilder())).map((m) => [m.over.x0, m.over.x1] as const);
    expect(edges).toHaveLength(5);
    // Each fold ends in its own gutter and never runs on under the next one.
    for (let i = 1; i < 5; i++) { const gutter = -8 + i * 3.2; expect(edges[i - 1]![1] - gutter, `fold ${i}`).toBeLessThan(0.2); expect(gutter - edges[i]![0], `fold ${i + 1}`).toBeLessThan(0.2); }
  });
});
