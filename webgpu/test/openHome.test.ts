import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Group, Mesh, Object3D, Ray, Vector3, Vector4 } from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { Cover, OpenHome, Spring, homeTop, piecesOf, regionOf, sortInto, type HomeView } from '../src/scene/OpenHome';
import type { HomeMaterials } from '../src/scene/HomeMaterials';
import { planHouse, type HousePlan } from '../src/scene/house/planHouse';
import type { HouseSpec } from '../src/scene/house/types';
import { FOOT, onGround } from '../src/scene/looseThings';
import { createGround } from '../src/scene/terrain';
import { FINISH_BITS, REACH_STEPS, WALL_SIDE, topOf } from '../src/scene/walls';
import { uphill } from './fixtures/slopes/uphill';

const folder = join(import.meta.dirname, '../public/homes'), ids = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => f.replace('.json', ''));
const plans = new Map<string, HousePlan>();
const planOf = (id: string): HousePlan => plans.get(id) ?? plans.set(id, planHouse(JSON.parse(readFileSync(join(folder, `${id}.json`), 'utf8')) as HouseSpec, { texelsPerMetre: 2 })).get(id)!;

/** What an opened home sets on the materials of its slices. */
const stand = (): HomeMaterials => {
  const cutaway = { ...Object.fromEntries(['walls', 'region', 'plane', 'dug'].map((name) => [name, { value: new Vector4() }])), ...Object.fromEntries(['partitions', 'cutting', 'glow', 'focus', 'room', 'covers'].map((name) => [name, { value: 0 }])) };
  return { cutaway: { ...cutaway, sunk: [] }, get: () => ({}) } as unknown as HomeMaterials;
};
const opened = (id: string, view: HomeView, eye: Vector3 | null = null): OpenHome => {
  const home = new OpenHome(planOf(id), [], stand());
  home.show(view, true);
  home.update(0, eye, true);
  return home;
};

describe('a spring', () => {
  it('arrives, and at the same time at every frame rate', () => {
    const at = (rate: number): number => { const s = new Spring(0, 4); for (let i = 0; i < rate / 2; i++) s.step(1 / rate); return s.value; };
    expect(at(30)).toBeCloseTo(at(120), 6);
    const s = new Spring(0, 4);
    let steps = 0;
    while (s.step(1 / 60)) if (++steps > 600) break;
    expect(steps).toBeLessThan(180);
    expect(s.value).toBe(4);
  });
});

describe.each(ids)('%s, opened', (id) => {
  const plan = planOf(id), { storeys } = plan, pieces = piecesOf(storeys), cover = new Cover(plan), region = regionOf(plan);

  it('parts from the ground to the sky without a gap', () => {
    const own = pieces.filter((p) => !p.lid);
    own.forEach((p, i) => { if (i > 0) expect(p.slice.low).toBe(own[i - 1]!.slice.high); });
    expect(pieces.at(-1)!.slice.high).toBeGreaterThan(100);
  });

  it('gives every surface to a piece, and a roof or a ceiling to one alone', () => {
    let lost = 0, twice = 0;
    for (const batch of plan.batches) {
      const shares = sortInto(batch, pieces, cover, region), seen = new Map<string, number>();
      for (const share of shares) if (share) {
        expect(share.ranges.reduce((sum, r) => sum + r.count, 0)).toBe(share.indices.length);
        for (let i = 0; i < share.indices.length; i += 3) { const key = `${share.indices[i]},${share.indices[i + 1]},${share.indices[i + 2]}`; seen.set(key, (seen.get(key) ?? 0) + 1); }
      }
      const every = new Map<string, number>();
      for (let i = 0; i < batch.indices.length; i += 3) { const key = `${batch.indices[i]},${batch.indices[i + 1]},${batch.indices[i + 2]}`; every.set(key, (every.get(key) ?? 0) + 1); }
      for (const [key, times] of every) {
        const side = batch.normals[Number(key.split(',')[0]) * 4 + 3]! >> FINISH_BITS, found = seen.get(key) ?? 0;
        if (side === WALL_SIDE.within) { if (found > 0) twice++; } else if (found < times) lost++; else if (side === WALL_SIDE.lid && found > times) twice++;
      }
    }
    expect({ lost, twice }).toEqual({ lost: 0, twice: 0 });
  });

  it('takes each roof off with the storey it lies on', () => {
    const wrong: string[] = [];
    storeys.forEach(({ roofs = [] }, i) => {
      for (const roof of roofs) for (let k = 1; k < REACH_STEPS; k += 3) for (let n = 1; n < REACH_STEPS; n += 3) {
        const x = roof.x0 + (roof.x1 - roof.x0) * n / REACH_STEPS, z = roof.z0 + (roof.z1 - roof.z0) * k / REACH_STEPS, y = topOf(roof, x, z);
        // Where two roofs cross, either will do; where one runs under a storey it goes with the storey.
        const rivals = storeys.flatMap(({ roofs: others = [], floor, outline }, j) => (j !== i && (others.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && Math.abs(topOf(r, x, z) - y) < 0.02) || (y > floor && outline.some((r) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d))) ? [j] : []));
        const under = cover.under(x, y, z);
        if (under !== i && !rivals.includes(under)) wrong.push(`${i} at ${x.toFixed(1)},${y.toFixed(1)},${z.toFixed(1)}: ${under}`);
      }
    });
    expect(wrong).toEqual([]);
  });

  it('lifts every storey off the one below, and shows and names all its rooms', () => {
    const home = opened(id, { mode: 'floors' }), rooms = home.rooms();
    expect(rooms.length).toBe(plan.rooms.filter((r) => r.indoor).length);
    for (const { room, storey, at } of rooms) {
      expect(at.y).toBeCloseTo(room.box.min[1] + 1.1 + storey * 4, 1);
      // At the foot of a slope the name stands where the roof was. There the place right over the floor counts.
      const parts = [1.1, 0.2].map((up) => home.partAt({ x: at.x, y: room.box.min[1] + up, z: at.z }));
      expect(parts.find((p) => !p.lid) ?? parts[0], room.name).toMatchObject({ storey, lid: false });
    }
  });
});

describe('a dollhouse', () => {
  it('opens an apartment on the floor its family lives on', () => {
    const top = (id: string): number => homeTop(planOf(id).storeys);
    expect(planOf('studio-loft').storeys[top('studio-loft')]!.empty).toBeFalsy();
    expect(top('studio-loft')).toBeLessThan(planOf('studio-loft').storeys.length - 1);
    expect(top('aurora')).toBe(planOf('aurora').storeys.length - 1);
  });
  it('hides the storeys over the one asked for', () => {
    const home = opened('aurora', { mode: 'dollhouse', storey: 0 });
    expect(home.top).toBe(0);
    expect(new Set(home.rooms().map((r) => r.storey))).toEqual(new Set([0]));
  });
  it('leaves the ceilings below somebody inside where they belong as it closes', () => {
    const { storeys } = planOf('aurora'), home = opened('aurora', { mode: 'dollhouse' }), { parts } = home as unknown as { parts: { storey: number; lid: boolean; lift: Spring; shown: Spring }[] }, at = home.rest().min.clone().add(home.rest().max).multiplyScalar(0.5);
    const above = (lid: { storey: number; lid: boolean }): boolean => lid.lid && storeys[lid.storey]!.ceiling >= at.y, below = (lid: { storey: number; lid: boolean }): boolean => lid.lid && storeys[lid.storey]!.ceiling < at.y;
    at.y = storeys.at(-1)!.floor + 1.6;
    expect(parts.some(below)).toBe(true);
    home.show({ mode: 'whole' }, false, at);
    for (const part of parts) if (below(part)) expect(part.lift.value).toBe(0); else if (above(part)) expect(part.lift.value).toBeGreaterThan(1);
    // Seen from outside, all of them come down again.
    const other = opened('aurora', { mode: 'dollhouse' });
    other.show({ mode: 'whole' }, false, new Vector3(0, at.y, 60));
    for (const part of (other as unknown as { parts: typeof parts }).parts) if (part.lid) expect(part.lift.value).toBeGreaterThan(1);
  });
  it('lets the walls toward the viewer sink, and no others', () => {
    const home = new OpenHome(planOf('aurora'), [], stand()), materials = (home as unknown as { materials: { cutaway: { walls: { value: Vector4 } } } }).materials;
    home.show({ mode: 'dollhouse' }, true);
    home.update(0, new Vector3(0, 12, 60), true);
    home.update(0, new Vector3(0, 12, 60), true);
    const { x: south, y: east, z: north, w: west } = materials.cutaway.walls.value;
    expect(south).toBeGreaterThan(0); expect(south).toBeLessThan(1);
    for (const wall of [east, north, west]) expect(wall).toBeGreaterThan(3);
  });
});

describe('a cut', () => {
  const { rooms } = planOf('aurora'), indoor = rooms.filter((r) => r.indoor);
  it('names no room it has taken away, and puts names on what is left', () => {
    for (const flip of [false, true]) {
      const home = opened('aurora', { mode: 'cut', cut: { axis: 'x', at: 0.5, flip } }), { min, max } = regionOf(planOf('aurora')), plane = (min.x + max.x) / 2, shown = home.rooms();
      expect(shown.length).toBeGreaterThan(0); expect(shown.length).toBeLessThan(indoor.length);
      for (const { at } of shown) expect(flip ? at.x > plane : at.x < plane).toBe(true);
    }
  });
  it('finds the room behind the opened side', () => {
    const { min, max } = regionOf(planOf('aurora')), plane = (min.x + max.x) / 2, home = opened('aurora', { mode: 'cut', cut: { axis: 'x', at: 0.5 } }), { room, at } = home.rooms()[0]!;
    // From the east, where the plane has taken everything away.
    const found = home.pick(new Ray(new Vector3(max.x + 20, at.y, at.z), new Vector3(-1, 0, 0)))!;
    expect(found.box.min[0]).toBeLessThan(plane);
    expect(found.box.max[0]).toBeGreaterThanOrEqual(room.box.min[0]);
  });
});

it('carries pools and what stands on a roof with their own piece', () => {
  const plan = planOf('familyhome'), pond = new Object3D(), home = new OpenHome(plan, [{ mesh: new Mesh(), batch: plan.batches[0]! }].slice(1), stand(), [{ object: pond, at: new Vector3(200, 0, 200) }]);
  const storey = plan.storeys.findIndex((s) => s.roofs?.length), roof = plan.storeys[storey]!.roofs![0]!, x = (roof.x0 + roof.x1) / 2, z = (roof.z0 + roof.z1) / 2;
  expect(home.partAt({ x, y: topOf(roof, x, z) + 0.1, z }).lid).toBe(true);
  home.show({ mode: 'floors' }, true); home.update(0, null, true);
  expect(pond.position.y).toBe(0);
  expect(home.group).toBeInstanceOf(Group);
});

describe('a home in a hill', () => {
  const plan = planHouse(uphill, { texelsPerMetre: 2 }), { storeys, ground } = plan, land = createGround(ground), pieces = piecesOf(storeys), region = regionOf(plan);
  it('leaves everything that stands on the ground beside it to one piece, whatever its height', () => {
    const cover = new Cover(plan, (x, y, z) => y - land(x, z) < FOOT), { min, max } = region, marks = onGround(plan.batches, (x, z) => x > min.x - 1.5 && x < max.x + 1.5 && z > min.z - 1.5 && z < max.z + 1.5 && !cover.any(x, z), land);
    let found = 0, astray = 0;
    plan.batches.forEach((batch, b) => {
      const shares = sortInto(batch, pieces, cover, region, marks[b]), key = (of: ArrayLike<number>, i: number): string => `${of[i]},${of[i + 1]},${of[i + 2]}`, yard = new Set<string>(), { indices } = shares.at(-1) ?? { indices: [] };
      expect(shares).toHaveLength(pieces.length + 1);
      for (let i = 0; i < indices.length; i += 3) yard.add(key(indices, i));
      for (let t = 0; t < marks[b]!.length; t++) if (marks[b]![t]) { found++; if (!yard.has(key(batch.indices, t * 3))) astray++; }
      for (const share of shares.slice(0, -1)) if (share) for (let i = 0; i < share.indices.length; i += 3) if (yard.has(key(share.indices, i))) astray++;
    });
    expect(found).toBeGreaterThan(100); expect(astray).toBe(0);
  });
  it('counts no paving on the ground among the terraces of a storey over another', () => {
    const paved = plan.walkable.filter(({ rect: r, y, rise, ground: open }) => !rise && !open && Math.abs(y - land(r.x + r.w / 2, r.z + r.d / 2)) < FOOT), whole = new Cover(plan), cover = new Cover(plan, (x, y, z) => y - land(x, z) < FOOT);
    const over = (c: Cover): number => paved.filter(({ rect: r }) => storeys.some((_, i) => i > 0 && c.over(i, r.x + r.w / 2, r.z + r.d / 2))).length, rooms = storeys.slice(1).flatMap((s) => s.outline), inside = paved.filter(({ rect: r }) => rooms.some((o) => r.x + r.w / 2 > o.x && r.x + r.w / 2 < o.x + o.w && r.z + r.d / 2 > o.z && r.z + r.d / 2 < o.z + o.d)).length;
    expect(over(whole)).toBeGreaterThan(over(cover)); expect(over(cover)).toBe(inside);
  });
});
