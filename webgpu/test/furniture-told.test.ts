import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planFlight } from '../src/navigation/flight';
import { Site } from '../src/navigation/Site';
import { EYE } from '../src/navigation/visitor';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { FILMS } from '../src/scene/furniture/parts/c/films';
import { placeItem } from '../src/scene/furniture/registry';
import { MeshBuilder, type BatchKind, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { MEAL } from '../src/scene/house/furnish';
import { planHouse } from '../src/scene/house/planHouse';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Partition, Room, RoomItem, Told } from '../src/scene/house/types';
import { packBatches, type HomePlan, type PlanRoom } from '../src/scene/plan';
import { SKETCHES } from '../src/scene/prints/names';
import { canPaint } from '../src/scene/prints/paint';
import { createGround } from '../src/scene/terrain';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, test = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(test, housePalette(test), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
function built(item: Omit<PlacedItem, 'at'> & Told): MeshBuilder {
  const b = new MeshBuilder(1);
  if (!placeItem({ b, zone: 'room', level: 'l1', item: { ...item, y: 0 } as unknown as PlacedItem, at: [0, 0], floor: 0, turn: 0, palette, ceiling: 3, seed: 'a', luminaires: [], items: [] })) throw new Error(`nothing builds ${item.type}`);
  return b;
}
const triangles = (b: MeshBuilder): number => [...b.batches.values()].reduce((sum, m) => sum + m.indexCount / 3, 0);
const corners = (b: MeshBuilder, kind: BatchKind): Vec3[] => [...b.batches.values()].filter((m) => m.kind === kind).flatMap(({ positions: p, vertices }) => Array.from({ length: vertices }, (_, i): Vec3 => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!]));
const sound = (b: MeshBuilder): string[] => packBatches(b, [room]).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`);

/** A home as it is filed, with one of its pieces told otherwise. */
const filed = (id: string): HouseSpec => JSON.parse(readFileSync(join(import.meta.dirname, '../public/homes', `${id}.json`), 'utf8')) as HouseSpec;
function told(id: string, type: string, how: Record<string, unknown>): { plan: HomePlan & { problems: string[] }; item: RoomItem & { at: [number, number] } } {
  const spec = filed(id), item = spec.levels.flatMap((l) => (l.rooms ?? []).flatMap((r) => r.items ?? [])).find((i) => i.type === type) as RoomItem & { at: [number, number] };
  return { plan: planHouse(Object.assign(item, how) && spec, { texelsPerMetre: 2 }) as HomePlan & { problems: string[] }, item };
}

describe('pictures that a home shows', () => {
  it.each(Object.keys(FILMS) as (keyof typeof FILMS)[])('%s runs on a television, on its stand and on the wall', (picture) => {
    for (const [type, w, h] of [['tv-stand', 1.3], ['wall-tv', 1.1, 0.7], ['wall-tv', 1.3, 0.75]] as const) {
      const b = built({ type, w, ...(h && { h }), picture }), plain = built({ type, w, ...(h && { h }) }), shown = corners(b, 'screen'), glass = corners(plain, 'screen'), edge = (all: Vec3[], k: 0 | 1, by: 'min' | 'max'): number => Math[by](...all.map((p) => p[k]));
      expect(sound(b)).toEqual([]);
      expect(triangles(b), type).toBeLessThanOrEqual(3500);
      expect(shown.length).toBeGreaterThan(glass.length);
      // It fills the glass, and nothing of it lies beside the glass.
      for (const k of [0, 1] as const) for (const by of ['min', 'max'] as const) expect(edge(shown, k, by)).toBeCloseTo(edge(glass, k, by), 3);
    }
  });
  it.each(SKETCHES)('%s stands on an easel', (picture) => {
    const b = built({ type: 'easel', picture });
    expect(b.prints.map((p) => p.name)).toEqual([picture]); expect(canPaint(picture)).toBe(true);
    expect(sound(b)).toEqual([]); expect(triangles(b)).toBeLessThanOrEqual(2500);
  });
  it('rules a week on a whiteboard', () => { const b = built({ type: 'whiteboard', w: 0.9, h: 0.6, picture: 'week' }); expect(sound(b)).toEqual([]); expect(triangles(b)).toBeLessThanOrEqual(2500); });
  it('says so where a piece has no such picture', () => {
    expect(told('cocoon', 'easel', { picture: 'dragon' }).plan.problems.filter((p) => p.includes('shows no'))).toEqual([]);
    expect(told('cocoon', 'easel', { picture: 'rowboat' }).plan.problems.filter((p) => p.includes('shows no'))).toEqual(['furniture: "easel" shows no "rowboat"']);
  }, 60_000);
});

describe('pieces that a home tells of', () => {
  it.each([['familyhome', 'trestle-table', 1.2, 0.5], ['onestory', 'pedestal-dining-table', 0.75, 0.75], ['sunnyhome', 'trestle-table', 1.1, 0.475]] as const)('%s lays no meal on a desk', (id, type, long, deep) => {
    const meal = (laid?: false): string[] => {
      const { plan, item: { at: [x, z], rot = 0 } } = told(id, type, { laid }), aside = (rot as number) % 180 !== 0, table = plan.items.find((i) => i.type === type)!;
      return plan.items.filter((i) => i.level === table.level && MEAL.test(i.type) && Math.abs(i.at[0] - x) < (aside ? deep : long) && Math.abs(i.at[2] - z) < (aside ? long : deep)).map((i) => i.type);
    };
    expect(meal().length).toBeGreaterThan(0); expect(meal(false)).toEqual([]);
  }, 60_000);
  it('turns a telescope down', () => {
    const lens = (tilt?: number): Vec3 => { const all = corners(built({ type: 'telescope', ...(tilt !== undefined && { tilt }) }), 'mirror'); return [0, 1, 2].map((k) => all.reduce((sum, p) => sum + p[k]!, 0) / all.length) as unknown as Vec3; }, up = lens(), level = lens(0), down = lens(30);
    expect(up[1]).toBeGreaterThan(level[1] + 0.1); expect(down[1]).toBeLessThan(level[1] - 0.2);
    for (const [, , z] of [up, level, down]) expect(z).toBeGreaterThan(0.4);
  });
  it('closes a door to the eye, and lets a visitor through', () => {
    const at = (shut?: true): { sight: number; leaves: number; way: Vec3 | null; flown: boolean } => {
      const spec = filed('palnknoll'), wall = spec.levels.find((l) => l.id === 'l1')!.partitions!.find((p) => p.from[0] === 7 && p.from[1] === -3.9 && p.to[0] === 8.5) as Partition;
      Object.assign(wall, { doorShut: shut });
      const plan = planHouse(spec, { texelsPerMetre: 2 }), { box: { min: [, y] } } = plan.rooms.find((r) => r.name === 'Powder Room')!, { space, air } = new Site(plan, createGround(plan.ground)), arrival = new Site(plan, createGround(plan.ground)).arrival(plan.viewpoint.eye), eye: Vec3 = [7.75, y + 1.2, -3], way = space.grid.nearest([7.75, y, -5.3], 0.8, [arrival.x, arrival.y - EYE, arrival.z]);
      // How far one sees through the doorway from the dining table.
      let sight = Infinity;
      for (const { positions: p, indices } of plan.batches) for (let i = 0; i < indices.length; i += 3) {
        const [ax, ay, az, bx, by, bz, cx, cy, cz] = [0, 1, 2].flatMap((k) => [0, 1, 2].map((n) => p[indices[i + k]! * 3 + n]!)) as [number, number, number, number, number, number, number, number, number];
        const side = (ux: number, uy: number, vx: number, vy: number): number => (vx - ux) * (eye[1] - uy) - (vy - uy) * (eye[0] - ux), s = [side(ax, ay, bx, by), side(bx, by, cx, cy), side(cx, cy, ax, ay)] as const, sum = s[0] + s[1] + s[2];
        if (sum !== 0 && s.every((v) => v * sum >= 0)) { const far = eye[2] - (s[1] * az + s[2] * bz + s[0] * cz) / sum; if (far > 0) sight = Math.min(sight, far); }
      }
      return { sight, leaves: plan.leaves!.filter((l) => l.y === y && Math.abs(l.from[1] + 3.9) < 0.2).length, way, flown: way !== null && planFlight(air, arrival, { x: way[0], y: way[1] + EYE, z: way[2], yaw: 0, pitch: 0 }) !== null };
    }, open = at(), shut = at(true);
    expect(open.sight).toBeGreaterThan(2.5); expect(open.leaves).toBe(1);
    expect(shut.sight).toBeLessThan(1); expect(shut.leaves).toBe(0);
    for (const { way, flown } of [open, shut]) { expect(way).not.toBeNull(); expect(flown).toBe(true); }
  }, 60_000);
});
