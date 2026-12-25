import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SCHEME_STYLES, schemeOf as theirs } from '../../assets/house-scheme';
import { MeshBuilder, type Vec2, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { contains, createHouse, type House, type HouseLevel } from '../src/scene/house/context';
import { fitToMetric, WALL_IN } from '../src/scene/house/metric';
import { planHouse } from '../src/scene/house/planHouse';
import { roofsOf, within } from '../src/scene/house/roofs/model';
import { ceilingWells } from '../src/scene/house/roofs/placed';
import { buildShell } from '../src/scene/house/shell';
import { Interior, type Doorway } from '../src/scene/house/shell/interior';
import { Outside } from '../src/scene/house/shell/outside';
import { leafOf } from '../src/scene/house/shell/doors';
import { SCHEMES, ceilingOf, floorsOf } from '../src/scene/house/shell/scheme';
import { fillHole, overDrop } from '../src/scene/house/shell/windows';
import { flightBox, heading, planStairs, riserOf } from '../src/scene/house/stairs/plan';
import { claddingSurface, floorSurface } from '../src/scene/house/surfaces';
import type { HouseSpec, StyleKey } from '../src/scene/house/types';
import { OUTWARD, perimeter, wallPoint, wallTop, volumeAt, type WallHole } from '../src/scene/house/walls';
import { OFFICES } from '../src/scene/office';
import { packBatches, type HomePlan, type PackedBatch } from '../src/scene/plan';
import { planPlace } from '../src/scene/planPlace';
import { flaws } from './support/flaws';
import { Solid } from './support/inspect';

const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);
const at = (...p: number[]): string => p.map((v) => v.toFixed(2)).join(', ');

interface Built { house: House; batches: PackedBatch[]; solid: Solid; storeys: Interior[] }
const homes = new Map<string, Built>();
/** The shell of a home alone, without stairs, roofs or furniture. */
function shellOf(spec: HouseSpec): Built {
  const known = homes.get(spec.id);
  if (known) return known;
  const house = createHouse(fitToMetric(spec), new MeshBuilder());
  buildShell(house);
  const { batches } = packBatches(house.b, house.zones, { texelsPerMetre: 2 }), built = { house, batches, solid: new Solid({ batches } as unknown as HomePlan), storeys: house.levels.map((level) => new Interior(house, level)) };
  homes.set(spec.id, built);
  return built;
}

const nameOf = ({ kind, run, at: u }: WallHole): string => `${run.level.id} ${run.side} ${kind} at ${u.toFixed(2)}`;
/** Whether something stands in a line of sight through a wall, `u` along it and at height `y`. */
const stopped = ({ solid }: Built, { run }: WallHole, u: number, y: number): boolean => { const [x, , z] = OUTWARD[run.side]; return solid.cast(wallPoint(run, u, y, 0.6), [-x, 0, -z], 1).length > 0; };
/** Points along and across a doorway, `v` in front of its wall. */
const across = ({ screen, at: u }: Doorway, v: number, aside = 0): Vec2 => (screen.axis === 'x' ? [u + aside, screen.line + v] : [screen.line + v, u + aside]);
/** The floor nearest a height at a point; NaN where there is none. */
const footing = ({ walkable }: House, [x, z]: Vec2, y: number): number => walkable.filter((w) => !w.rise && contains(w.rect, x, z, 1e-6)).reduce((best, w) => (Number.isNaN(best) || Math.abs(w.y - y) < Math.abs(best - y) ? w.y : best), NaN);
/** Triangles drawn even from afar. */
const trianglesOf = (b: MeshBuilder): number => [...b.batches.values()].filter((m) => !m.small).reduce((sum, m) => sum + m.indexCount / 3, 0);

it('keeps the ceilings, trim and tile of every style equal to the source, apart from the shadow gap', () => {
  expect(Object.keys(SCHEMES).sort()).toEqual([...SCHEME_STYLES].sort());
  for (const style of SCHEME_STYLES as StyleKey[]) {
    const { ceiling, trim: { reveal: _, ...trim }, tile } = theirs({ style });
    expect(SCHEMES[style], style).toEqual({ ceiling, trim, tile });
  }
});

describe.each(specs.map((s) => [s.id, s] as const))('%s', (_, spec) => {
  it('builds without problems, with sound triangles', () => {
    const { house, batches } = shellOf(spec);
    expect([...new Set(house.problems)]).toEqual([]);
    expect(batches.flatMap((m) => { const n = flaws(m); return n > 0 ? [`${m.level} ${m.kind}: ${n}`] : []; })).toEqual([]);
  });

  it('closes every hole in its walls with a frame and a pane or leaf', () => {
    const built = shellOf(spec), open: string[] = [];
    for (const h of built.house.holes) {
      if (h.kind === 'bay' || (h.kind === 'door' && leafOf(h) === 'none')) continue;
      const { at: u, w, sill, head } = h, middle = (sill + head) / 2, rim = 0.02;
      const edges: [string, number, number][] = [['left', u - w / 2 + rim, middle], ['right', u + w / 2 - rim, middle], ['top', u, head - rim]];
      for (const [name, a, y] of edges) if (!stopped(built, h, a, y)) open.push(`${nameOf(h)}: no frame on the ${name}`);
      // A sliding panel may stand open, and then lies before or behind another one.
      const middles = [0.25, 0.5, 0.75].filter((t) => stopped(built, h, u + w * (t - 0.5), sill + (head - sill) * 0.45)).length;
      if (middles < (h.kind === 'slider' ? 1 : 3)) open.push(`${nameOf(h)}: open`);
    }
    expect(open).toEqual([]);
  });

  it('keeps windows below the ceilings and off the walls that meet theirs', () => {
    const { house, storeys } = shellOf(spec), out: string[] = [];
    for (const h of house.holes) {
      const { run: { level, side, line }, at: u, w, head, room } = h, kind = room?.spec.ceiling?.kind, [x, , z] = wallPoint(h.run, u, 0, -0.1), axis = side === 'N' || side === 'S' ? 'z' : 'x';
      if (h.kind === 'bay') continue;
      if (level.spec.knee === undefined && kind !== 'vault' && kind !== 'glass' && kind !== 'double' && head > Math.min(level.ceiling, wallTop(level, volumeAt(level, x, z))) - 0.04) out.push(`${nameOf(h)}: its head reaches the ceiling`);
      for (const s of storeys.find((o) => o.level === level)!.screens) if (s.solid && s.axis === axis && s.top > h.sill + 0.05 && Math.min(Math.abs(s.from - line), Math.abs(s.to - line)) < 0.1 && Math.abs(s.line - u) < w / 2) out.push(`${nameOf(h)}: a wall ends at its pane`);
    }
    expect(out).toEqual([]);
  });

  it('leaves every doorway open, with a floor on both sides and its rooms linked', () => {
    const { house, storeys } = shellOf(spec), out: string[] = [], { colliders } = house.b;
    for (const d of storeys.flatMap((s) => s.screens.flatMap((o) => o.doors))) {
      const name = `${d.screen.level.id} wall ${d.screen.index} door at ${at(...across(d, 0))}`, [a, b] = d.rooms;
      for (const v of [-0.4, -0.2, 0, 0.2, 0.4]) for (const aside of [-0.15, 0.15]) { const [x, z] = across(d, v, aside); if (colliders.some(({ min, max }) => x > min[0] && x < max[0] && z > min[2] && z < max[2] && min[1] < d.sill + 1.6 && max[1] > d.sill + 0.5)) out.push(`${name}: blocked ${v} in front`); }
      for (const v of [-0.3, 0, 0.3]) { const y = footing(house, across(d, v), d.sill); if (!(Math.abs(y - d.sill) < 0.45)) out.push(`${name}: no floor at ${v}`); }
      if (a !== b && d.screen.solid && !house.openings.some(({ rooms, center: [x, , z] }) => rooms.includes(a.zone) && rooms.includes(b.zone) && Math.hypot(x - across(d, 0)[0], z - across(d, 0)[1]) < 0.7)) out.push(`${name}: ${a.name} and ${b.name} are not linked`);
    }
    expect(out).toEqual([]);
  });

  it('sets bars across every door that opens onto a drop', () => {
    const built = shellOf(spec), { house } = built, { colliders } = house.b, out: string[] = [];
    for (const h of house.holes) if (overDrop(house, h)) for (const t of [-0.45, -0.2, 0, 0.2, 0.45]) {
      const u = h.at + t * h.w, barred = Array.from({ length: 16 }, (_, i) => 0.05 + 0.02 * i).some((v) => { const [x, y, z] = wallPoint(h.run, u, h.sill + 0.9, v); return colliders.some(({ min, max }) => x > min[0] && x < max[0] && y > min[1] && y < max[1] && z > min[2] && z < max[2]); });
      if (!stopped(built, h, u, h.sill + 1.08) || !barred) out.push(`${nameOf(h)}: open at ${u.toFixed(2)}`);
    }
    expect(out).toEqual([]);
  });

  it('lets the sun in through every pane, and people out through every door to the garden', () => {
    const { house: { holes, glazing, openings } } = shellOf(spec), out: string[] = [];
    for (const h of holes) {
      if (h.kind === 'bay' || h.beyond || !h.room) continue;
      const near = (c: Vec3): boolean => { const [x, , z] = wallPoint(h.run, h.at, 0); return Math.hypot(c[0] - x, c[2] - z) < h.w / 2 + 0.3 && c[1] > h.sill && c[1] < h.head; };
      if ((h.kind === 'window' || h.kind === 'glass' || h.kind === 'slider') && !glazing.some((g) => near(g.center))) out.push(`${nameOf(h)}: no light`);
      if ((h.kind === 'door' || h.kind === 'slider') && !openings.some((o) => o.rooms.includes(h.yard) && near(o.center))) out.push(`${nameOf(h)}: no way out`);
    }
    expect(out).toEqual([]);
  });

  it('has a floor and a ceiling in every room, except in stairwells and light wells', () => {
    const { house, solid, storeys } = shellOf(spec), out: string[] = [], models = roofsOf(house);
    for (const { level, inside, cellAt } of storeys.map((s) => ({ level: s.level, inside: s, cellAt: s.cellAt.bind(s) }))) {
      const wells = ceilingWells(models, level);
      for (const room of level.rooms) {
        if (!room.indoor) continue;
        const { x, z, w, d } = room.bounds;
        for (let i = 0.5; i < 6; i++) for (let j = 0.5; j < 6; j++) {
          const px = x + w * i / 6 + 0.013, pz = z + d * j / 6 + 0.007, cell = cellAt(px, pz);
          if (!cell || cell.over || cell.door || !inside.inside(px, pz)) continue;
          if (cell.floored && !solid.cast([px, cell.y0 + 0.4, pz], [0, -1, 0], 0.45).some((h) => h.front)) out.push(`${level.id} ${room.name}: no floor at ${at(px, pz)}`);
          const well = wells.some((r) => contains(r, px, pz)), above = solid.cast([px, cell.y1 - 0.3, pz], [0, 1, 0], 0.42).some((h) => h.front);
          if (cell.lidded && well === above) out.push(`${level.id} ${room.name}: ${well ? 'a light well is closed' : 'no ceiling'} at ${at(px, pz)}`);
        }
      }
    }
    expect(out).toEqual([]);
  });

  it('stands its corners closed, inside and out', () => {
    const built = shellOf(spec), { house, solid } = built, out: string[] = [];
    for (const level of house.levels) {
      const { footprint } = level.spec, y = level.floor + 0.3;
      for (const { side, line, from, to } of perimeter(footprint)) for (const u of [from + 0.02, from + 0.3, to - 0.3, to - 0.02]) {
        if (to - from < 0.7 || house.holes.some((h) => h.run.level === level && h.run.side === side && Math.abs(h.run.line - line) < 0.01 && Math.abs(h.at - u) < h.w / 2 + 0.25 && h.sill < y + 0.1)) continue;
        const [ox, , oz] = OUTWARD[side], start = wallPoint({ side, line }, u, y, 0.7);
        if (solid.cast(start, [-ox, 0, -oz], 0.9).length === 0) out.push(`${level.id} ${side} wall at ${at(start[0], start[2])}`);
      }
    }
    expect(out).toEqual([]);
  });

  it('ends low walls under the stairs that climb over them', () => {
    const { house, storeys } = shellOf(spec), out: string[] = [];
    for (const s of storeys.flatMap((o) => o.screens)) for (const f of planStairs(house).filter((p) => p.from === s.level).flatMap((p) => p.flights)) {
      const box = flightBox(f), [sin, cos] = heading(f.rot);
      for (let u = s.from + 0.05; u < s.to; u += 0.05) {
        const [x, z] = s.axis === 'x' ? [u, s.line] : [s.line, u], up = (x - f.at[0]) * sin + (z - f.at[1]) * cos;
        if (s.solid && s.spec.height !== undefined && contains(box, x, z, -0.03) && s.top > f.y0 + riserOf(f) * (1 + Math.floor(up / f.going)) - 0.02) { out.push(`${s.level.id} wall ${s.index} at ${at(x, z)}`); break; }
      }
    }
    expect(out).toEqual([]);
  });

  it('keeps windows and doors light', () => {
    const house = createHouse(fitToMetric(spec), new MeshBuilder()), outside = new Outside(house), heavy: string[] = [];
    for (const h of house.holes) {
      const before = trianglesOf(house.b);
      fillHole(house, outside, h);
      // By the leaf or sash, and as much again for a frame and its casings. An arch takes more.
      const n = trianglesOf(house.b) - before, leaf = leafOf(h), parts = h.kind === 'door' ? (leaf === 'double' || leaf === 'french' ? 2 : 1) : Math.max(1, Math.round(h.w / 1.25)), arched = h.opening?.head === 'arch' || h.opening?.head === 'segmental';
      if (n > 420 * (1 + parts) * (arched ? 1.6 : 1)) heavy.push(`${nameOf(h)}, ${h.w.toFixed(1)} m wide: ${n} triangles`);
    }
    expect(heavy).toEqual([]);
  });

  it('leaves no slit between the end of a wall and the next one', () => {
    const { storeys } = shellOf(spec), out: string[] = [];
    for (const it of storeys) for (const s of it.screens) for (const [tip, way] of [[s.from, -1], [s.to, 1]] as const) {
      const on = (d: number, aside = 0): Vec2 => (s.axis === 'x' ? [tip + way * d, s.line + aside] : [s.line + aside, tip + way * d]);
      let gap = 0.02;
      while (gap < 0.7 && it.inside(...on(gap)) && !it.screens.some((o) => o !== s && (o.axis === s.axis ? Math.abs(o.line - s.line) < 0.1 : Math.abs(o.line - on(gap)[s.axis === 'x' ? 0 : 1]) < 0.08) && (o.axis === s.axis ? tip + way * gap > o.from && tip + way * gap < o.to : s.line > o.from - 0.08 && s.line < o.to + 0.08))) gap += 0.02;
      const [left, right] = [-0.15, 0.15].map((aside) => on(gap / 2, aside)) as [Vec2, Vec2];
      if (s.solid && gap > 0.05 && gap < 0.69 && it.inside(...left) && it.inside(...right) && it.owner(...left) !== it.owner(...right)) out.push(`${s.level.id} wall ${s.index} ends ${gap.toFixed(2)} m short at ${at(...on(0))}`);
    }
    expect(out).toEqual([]);
  });

  it('keeps the sheets that close its walls against light out of the rooms', () => {
    const { house, storeys } = shellOf(spec), roofs = roofsOf(house).filter((m) => !m.beam), out = new Set<string>();
    // A room without a ceiling of its own ends at the roof.
    const air = (x: number, y: number, z: number): boolean => storeys.some((s) => { const c = s.cellAt(x, z); return c !== null && y > c.y0 + 0.01 && y < Math.min(c.y1, ...(c.roofed ? roofs.filter((m) => within(m.over, x, z)).map((m) => m.under(x, z)) : [])) - 0.01; });
    for (const m of house.b.batches.values()) if (m.zone === 'sky' && m.finish === 'plaster') for (let t = 0; t < m.indexCount; t += 3) for (const near of [-1, 0, 1, 2]) {
      const [x, y, z] = [0, 1, 2].map((c) => [0, 1, 2].reduce((sum, k) => sum + m.positions[m.indices[t + k]! * 3 + c]! * (near < 0 ? 1 / 3 : k === near ? 0.96 : 0.02), 0)) as [number, number, number];
      if (air(x, y, z)) out.add(at(x, y, z));
    }
    expect([...out].slice(0, 8)).toEqual([]);
  });

  it('has hardly a spot indoors that belongs to no room, not on the stairs either', () => {
    const { house, storeys } = shellOf(spec), out: string[] = [];
    for (const it of storeys) {
      const boxes = house.zones.filter((z) => z.indoor && z.level <= it.level.index).map((z) => z.box), y = it.level.floor + 1.6;
      let lost = 0;
      // Under a roof, what no room was drawn in is too low to stand in.
      if (it.level.spec.knee === undefined) it.each((cell, { x, z, w, d }) => {
        const n = Math.ceil(w / 0.1), m = Math.ceil(d / 0.1);
        if (!cell.door && !cell.over) for (let i = 0.5; i < n; i++) for (let j = 0.5; j < m; j++) {
          const px = x + w * i / n, pz = z + d * j / m;
          if (!boxes.some(({ min, max }) => y > min[1] && y < max[1] && px > min[0] - 0.4 && px < max[0] + 0.4 && pz > min[2] - 0.4 && pz < max[2] + 0.4)) lost += w * d / (n * m);
        }
      });
      if (lost > 3) out.push(`${it.level.id}: ${lost.toFixed(1)} m2`);
    }
    expect(out).toEqual([]);
  });

  it('gives neighboring rooms floors that suit them', () => {
    const { house } = shellOf(spec);
    for (const level of house.levels) for (const [room, floor] of floorsOf(house, level)) if (room.spec.floor) expect(floor.kind).toBe(typeof room.spec.floor === 'string' ? room.spec.floor : room.spec.floor.kind);
  });
});

it.each([
  ['flowerycottage', 'l1', 0.6, 4.4, 'Dining Room'], ['vanilla', 'l2', 2.4, -1.5, 'Landing'], ['familyhouse-nora', 'l1', 0.6, -1.2, 'Foyer'], ['riverbend', 'l2', 1.5, 0.2, 'East Hall'], ['walkup-duplex', 'l3', 2.4, -1, 'Upper Hall'], ['seraphine', 'l2', -5.8, 2, 'Nursery'],
] as const)('%s: air that no room of %s is drawn in goes to the room it opens to', (id, level, x, z, room) => {
  const { house } = shellOf(specs.find((s) => s.id === id)!);
  expect(house.roomAt(level, x, z)).toBeNull();
  expect(house.airAt(level, x, z)?.name).toBe(room);
});

const beamed = (house: House): HouseLevel[] => house.levels.filter((l) => l.rooms.some((r) => r.indoor && ceilingOf(house, r) === 'beams'));
const timbered = specs.filter((s) => beamed(createHouse(fitToMetric(s), new MeshBuilder())).length > 0);

it('has beams where a home or its style asks for them', () => { expect(timbered.map((s) => s.id).sort()).toEqual(['asymmetry', 'gardennook', 'lakecabin', 'mediterranean', 'onestory']); });

describe.each(timbered.map((s) => [s.id, s] as const))('the beams of %s', (_, spec) => {
  it('run from wall to wall in every such room, with the lamps between them', () => {
    const plan = planHouse(spec, { texelsPerMetre: 2 }), house = createHouse(fitToMetric(spec), new MeshBuilder()), beams = plan.items.filter((i) => i.type === 'ceiling-beam');
    for (const level of beamed(house)) for (const room of level.rooms.filter((r) => r.indoor && ceilingOf(house, r) === 'beams')) {
      const own = beams.filter((i) => i.zone === room.zone), short = Math.min(room.bounds.w, room.bounds.d);
      expect(own.filter((i) => i.size[0] > short - 2 * WALL_IN - 0.2).length, room.name).toBeGreaterThan(1);
    }
    const hit: string[] = [];
    for (const { type, at: [x, , z], size: [w] } of plan.items.filter((i) => /^(pendant-lamp|chandelier|ceiling-light|ceiling-fan)$/.test(i.type))) for (const { at: [bx, y, bz], size: [long, , thick], turn } of beams) {
      const dx = Math.abs(x - bx), dz = Math.abs(z - bz), [along, aside] = turn === 0 ? [dx, dz] : [dz, dx], lamp = plan.items.find((i) => i.type === type && i.at[0] === x && i.at[2] === z)!;
      if (Math.abs(lamp.at[1] + lamp.size[1] - y) < 0.4 && along < long / 2 && aside < thick / 2 + (type === 'ceiling-fan' ? w / 2 : 0.05)) hit.push(`${type} at ${at(x, z)}`);
    }
    for (const { kind, position: [x, y, z] } of plan.luminaires) if (kind === 'downlight') for (const { at: [bx, by, bz], size: [long, h, thick], turn } of beams) {
      const [along, aside] = turn === 0 ? [Math.abs(x - bx), Math.abs(z - bz)] : [Math.abs(z - bz), Math.abs(x - bx)];
      if (Math.abs(by + h - y) < 0.1 && along < long / 2 && aside < thick / 2 + 0.05) hit.push(`downlight at ${at(x, z)}`);
    }
    expect(hit).toEqual([]);
  });
});

it('keeps every doorway clear of the kitchen units with their backs to its wall', () => {
  const units = /^(counter-run|sink-run|corner-run|dishwasher|counter-filler|range|fridge|tall-cabinet)$/, hit: string[] = [];
  for (const spec of specs) for (const { screens, level } of shellOf(spec).storeys) for (const { axis, line, doors } of screens) for (const { type, at: spot, rot = 0, w = 0.6, d = 0.6 } of level.rooms.flatMap((r) => r.spec.items ?? [])) {
    if (!units.test(type) || !spot || (Math.abs(rot % 180) < 1) !== (axis === 'x')) continue;
    const [u, v] = axis === 'x' ? spot : [spot[1], spot[0]];
    if (Math.abs(v - line) - d / 2 < 0.2) for (const door of doors) if (Math.min(u + w / 2, door.at + door.w / 2) - Math.max(u - w / 2, door.at - door.w / 2) > 0.02) hit.push(`${spec.id} ${type} at ${at(...spot)}`);
  }
  expect(hit).toEqual([]);
});

it('stains floors no redder than wood gets, and paints bricks in a color no clay has', () => {
  const [r, g, b] = (/^#(..)(..)(..)$/.exec(floorSurface('honey-oak', '#a2592b').color!)!.slice(1) as [string, string, string]).map((v) => Number.parseInt(v, 16)) as [number, number, number];
  expect(r - g).toBeLessThan(50); expect(g).toBeGreaterThan(b);
  expect(floorSurface('oak')).toEqual({ finish: 'hardwood', color: '#b18a5e' });
  expect(claddingSurface('brick', '#aebfd0').finish).toBe('paintedBrick'); expect(claddingSurface('brick', '#8f4d3a').finish).toBe('brick');
});

it('meets a place of work in the street, before its front', { timeout: 120_000 }, () => {
  for (const { id } of OFFICES) {
    const made = planPlace({ kind: 'office', source: id, options: { texelsPerMetre: 2 } });
    if (!made.ok) throw new Error(made.message);
    const { eye } = made.plan.viewpoint!;
    expect(eye[1], id).toBeGreaterThan(1.4); expect(eye[1], id).toBeLessThan(2);
    expect(made.plan.rooms.some(({ indoor, box: { min, max } }) => indoor && eye.every((v, i) => v > min[i]! && v < max[i]!)), id).toBe(false);
  }
});
