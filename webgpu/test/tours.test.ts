import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import { leadTo } from '../src/player/placement';
import { aimOf, directedPlaces, markOf, tellingPlaces, type StoryPlace } from '../src/player/places';
import type { Story, StoryIndex } from '../src/player/story';
import { seenPoints } from '../src/player/surface';
import { composed, findView } from '../src/player/views';
import type { Aabb, Vec3 } from '../src/scene/geometry/MeshBuilder';
import type { HouseSpec, StageStop } from '../src/scene/house/types';
import { planHouse, type HousePlan } from '../src/scene/house/planHouse';
import type { HomePlan, PlanItem } from '../src/scene/plan';
import { planPlace } from '../src/scene/planPlace';
import { AFTER, SETUP } from '../src/scene/portals';
import { createGround } from '../src/scene/terrain';

const data = join(import.meta.dirname, '../public');
const read = <T>(file: string): T => JSON.parse(readFileSync(join(data, file), 'utf8')) as T;
const OPTIONS = { quality: 0.4, texelsPerMetre: 2 };
const boxOf = ({ at: [x, y, z], size: [w, h, d], turn }: PlanItem): Aabb => { const c = Math.abs(Math.cos(turn * Math.PI / 180)), s = Math.abs(Math.sin(turn * Math.PI / 180)), a = (w * c + d * s) / 2, b = (w * s + d * c) / 2; return { min: [x - a, y, z - b], max: [x + a, y + h, z + b] }; };
const over = (a: Aabb, b: Aabb): boolean => a.min[0] < b.max[0] && a.max[0] > b.min[0] && a.min[2] < b.max[2] && a.max[2] > b.min[2];
/** Plans a home with things of our own at its stops, instead of those its stories bring. */
const staged = (id: string, stops: readonly StageStop[]): HousePlan => planHouse({ ...read<HouseSpec>(`homes/${id}.json`), stage: stops }, OPTIONS);
/** The id of the piece of a kind that is nearest to a point, as the lists of the stories name it. */
const idOf = ({ type, at: [x, , z] }: PlanItem, level: number): string => `${type}@${x.toFixed(1)},${z.toFixed(1)},${level}`;

describe('things that stories bring along', () => {
  const plain = planHouse({ ...read<HouseSpec>('homes/aurora.json'), stage: [] }, OPTIONS), levelOf = (i: PlanItem): number => plain.rooms.find((r) => r.id === i.zone)!.level, first = (kind: RegExp): PlanItem => plain.items.find((i) => kind.test(i.type) && plain.rooms.find((r) => r.id === i.zone)?.indoor)!;
  const sofa = first(/^(sofa|mid-century-sofa|l-sectional|loveseat|tuxedo-sofa|slipcover-sofa|chesterfield-sofa)$/), stool = plain.items.find((i) => /stool/.test(i.type)), core = plain.items.find((i) => i.type === 'companion-core')!;

  it('lie on a seat and never on its back, and on nothing at the Core but its desk', () => {
    const plan = staged('aurora', [{ id: 'a', at: idOf(sofa, levelOf(sofa)), set: [{ thing: 'book-stack' }] }, { id: 'b', at: 'core', set: [{ thing: 'book-stack' }, { thing: 'desk-cup' }] }]), floor = plan.rooms.find((r) => r.id === sofa.zone)!.box.min[1];
    expect(plan.problems).toEqual(plain.problems);
    const [onSofa] = plan.staged!.a!, there = plan.staged!.b!;
    expect(onSofa!.box.min[1] - floor).toBeLessThan(0.62);
    expect(there).toHaveLength(2);
    const top = boxOf(core);
    for (const { box, type } of there) { expect(Math.hypot((box.min[0] + box.max[0]) / 2 - core.at[0], (box.min[2] + box.max[2]) / 2 - core.at[2]), type).toBeLessThan(1.5); expect(over(box, top) && box.min[1] > top.min[1] + 0.02, type).toBe(false); }
  }, 120_000);

  it('stand on the counter that a high stool stands at', () => {
    if (!stool) return;
    const plan = staged('aurora', [{ id: 'a', at: idOf(stool, levelOf(stool)), set: [{ thing: 'desk-cup' }] }]), [cup] = plan.staged!.a!, floor = plan.rooms.find((r) => r.id === stool.zone)!.box.min[1];
    expect(cup!.box.min[1] - floor).toBeGreaterThan(stool.size[1] - 0.05);
  }, 120_000);

  it('are gone after the Core is set up where that is all they are for, and are in nobody\'s way', () => {
    const plan = staged('aurora', [{ id: 'a', at: 'front-door', passing: true, set: [{ thing: 'laundry-basket' }] }]), [box] = plan.staged!.a!;
    expect(box!.passing).toBe(true);
    expect(plan.batches.flatMap((b) => b.ranges).some((r) => r.part === SETUP)).toBe(true);
    expect(plan.colliders).toHaveLength(plain.colliders.length);
    expect(plan.items).toHaveLength(plain.items.length);
  }, 120_000);

  it('hide nothing that stood in their place while the Core was set up, and are not hidden by it', () => {
    const plan = staged('aurora', [{ id: 'a', at: 'front-door', passing: true, set: [{ thing: 'laundry-basket' }] }, { id: 'b', at: 'front-door', set: [{ thing: 'laundry-basket' }] }]), before = plan.staged!.a![0]!, after = plan.staged!.b![0]!;
    expect(over(before.box, after.box)).toBe(true);
    for (const [{ box, turn }, gone, there] of [[before, AFTER, SETUP], [after, SETUP, AFTER]] as const) {
      const eye: Vec3 = [(box.min[0] + box.max[0]) / 2 + Math.sin(turn * Math.PI / 180) * 2, box.max[1] + 0.8, (box.min[2] + box.max[2]) / 2 + Math.cos(turn * Math.PI / 180) * 2];
      expect(seenPoints(plan, box, eye, [], gone).length).toBeGreaterThan(5);
      expect(plan.batches.flatMap((b) => b.ranges).some(({ part }) => part === there)).toBe(true);
    }
    // Every triangle belongs to a part.
    for (const { ranges, indices } of plan.batches) expect(ranges.reduce((sum, { count }) => sum + count, 0)).toBe(indices.length);
  }, 120_000);

  it('stand on the rim of a pool that has a wall of its own, and not at the foot of that wall', () => {
    const plan = staged('palnknoll', [{ id: 'a', at: 'pool@11.8,7.7,0', set: [{ thing: 'laundry-basket' }] }]), [basket] = plan.staged!.a!, water = plan.waters.reduce((high, w) => (w.surface > high.surface ? w : high));
    expect(basket!.box.min[1]).toBeGreaterThan(water.surface - 0.02);
    expect(basket!.box.min[1]).toBeLessThan(water.surface + 0.2);
  }, 120_000);

  it('are what a stop is told at, with the piece they lie on for the next best', () => {
    const at = idOf(sofa, levelOf(sofa)), plan = staged('aurora', [{ id: 'a', at, set: [{ thing: 'book-stack' }] }]), place: StoryPlace = { type: sofa.type, zone: sofa.zone, room: null, level: levelOf(sofa), outdoors: false, box: boxOf(sofa), facing: [0, 1] };
    const [things, piece, ...more] = directedPlaces([place], at, plan.staged!.a);
    expect(more).toEqual([]);
    expect(piece).toBe(place);
    expect(markOf(things!)).toEqual(plan.staged!.a![0]!.box);
    expect(aimOf(things!).box.max[1]).toBeLessThan(place.box.max[1]);
    expect(directedPlaces([place], 'sofa@90,90,0')).toEqual([]);
  }, 120_000);
});

describe('a pin', () => {
  // A thing behind a board that hides its left half from a camera at z = 3.
  const triangles = (boxes: readonly Aabb[]): Pick<HomePlan, 'batches'> => {
    const positions: number[] = [], indices: number[] = [];
    for (const { min, max } of boxes) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const n = positions.length / 3, x = (k: number): number => min[0] + (max[0] - min[0]) * k / 8, y = (k: number): number => min[1] + (max[1] - min[1]) * k / 8;
      positions.push(x(i), y(j), max[2], x(i + 1), y(j), max[2], x(i + 1), y(j + 1), max[2], x(i), y(j + 1), max[2]); indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    return { batches: [{ kind: 'surface', positions: Float32Array.from(positions), indices: Uint32Array.from(indices), ranges: [{ zone: 0, part: 0, start: 0, count: indices.length, bounds: { min: [-9, -9, -9], max: [9, 9, 9] } }] }] as unknown as HomePlan['batches'] };
  };
  const thing: Aabb = { min: [-0.5, 1, 0], max: [0.5, 1.5, 0.1] }, eye: Vec3 = [0, 1.25, 3];

  it('ends on what the camera sees of a thing', () => {
    expect(seenPoints(triangles([thing]), thing, eye).length).toBeGreaterThan(40);
    const half = seenPoints(triangles([thing, { min: [-2, 0, 1], max: [0, 3, 1.05] }]), thing, eye);
    expect(half.length).toBeGreaterThan(10);
    expect(Math.min(...half.map(([x]) => x))).toBeGreaterThan(-0.02);
    expect(seenPoints(triangles([thing, { min: [-2, 0, 1], max: [2, 3, 1.05] }]), thing, eye)).toEqual([]);
  }, 120_000);
  it('goes to the nearest of those points about half way up', () => {
    const card = { x: 20, y: 200, w: 400, h: 300 }, points = [[700, 300], [760, 340], [760, 260], [900, 300]] as const;
    expect(leadTo(card, { x: 640, y: 240, w: 300, h: 120, points })!.to).toEqual([700, 300]);
    expect(leadTo(card, { x: 640, y: 240, w: 300, h: 120 })!.to[0]).toBe(640);
  }, 120_000);
});

describe('the camera of a stop', () => {
  const { roles } = read<StoryIndex>('stories/index.json'), ids = readdirSync(join(data, 'stories')).filter((f) => f.endsWith('.json') && f !== 'index.json');

  it('stands where it was worked out to, unless something is there', () => {
    const answer = planPlace({ kind: 'house', source: read('homes/aurora.json'), options: OPTIONS });
    if (!answer.ok) throw new Error(answer.message);
    const { plan, places } = answer, site = new Site(plan, createGround(plan.ground)), place = places.find((p) => p.type === 'core')!, usual = findView(site, place, { framing: 'close' }, site.ground)!, at: Vec3 = [usual.eye[0] + 0.02, usual.eye[1], usual.eye[2]];
    expect(findView(site, place, { framing: 'close', at }, site.ground)!.eye).toEqual(at);
    for (const wrong of [[at[0], -9, at[2]], [900, at[1], 900], [...aimOf(place).focus]] as unknown as Vec3[]) expect(findView(site, place, { framing: 'close', at: wrong }, site.ground)!.eye).toEqual(usual.eye);
  }, 120_000);

  it('turns down for what stands low, and not for what is in the picture anyway', () => {
    const eye: Vec3 = [0, 1.55, 3], focus: Vec3 = [0, 1, 0], lens = { tan: 0.5, aspect: 1.6 }, parcel: Aabb = { min: [0.2, 0, 0.4], max: [0.6, 0.24, 0.7] }, table: Aabb = { min: [-0.3, 0.8, -0.2], max: [0.3, 1, 0.2] };
    const lowOf = (target: Vec3, box: Aabb): number => { const pitch = Math.atan2(target[1] - eye[1], Math.hypot(target[0] - eye[0], target[2] - eye[2])), ahead = Math.hypot(target[0] - eye[0], target[2] - eye[2]), [dx, dz] = [(target[0] - eye[0]) / ahead, (target[2] - eye[2]) / ahead]; return Math.min(...[box.min[0], box.max[0]].flatMap((x) => [box.min[2], box.max[2]].map((z) => Math.tan(Math.atan2(box.min[1] - eye[1], (x - eye[0]) * dx + (z - eye[2]) * dz) - pitch) / lens.tan))); };
    const plain = composed({ eye, focus }, lens, 0, 0.1), lower = composed({ eye, focus }, lens, 0, 0.1, { box: parcel, low: -0.7 });
    expect(lowOf(plain, parcel)).toBeLessThan(-0.75);
    expect(lowOf(lower, parcel)).toBeCloseTo(-0.7, 2);
    expect(composed({ eye, focus }, lens, 0, 0.1, { box: table, low: -0.7 })).toEqual(plain);
  }, 120_000);

  it('is never under water', () => {
    const answer = planPlace({ kind: 'house', source: read('homes/palnknoll.json'), options: OPTIONS });
    if (!answer.ok) throw new Error(answer.message);
    const { plan, places } = answer, site = new Site(plan, createGround(plan.ground)), pools = places.filter((p) => p.type === 'pool');
    expect(pools).toHaveLength(2);
    for (const pool of pools) for (const framing of ['close', 'medium', 'wide'] as const) { const view = findView(site, pool, { framing }, site.ground); if (view) expect(site.space.flooded(view.eye[0], view.eye[2], view.eye[1])).toBe(false); }
  }, 120_000);

  // What pnpm aim:tours wrote fits the homes as they are: run it again after a change to one of them.
  for (const part of [0, 1, 2, 3]) it.concurrent(`is worked out for the homes as they are, part ${part + 1}`, () => {
    if (!existsSync(join(import.meta.dirname, '../scripts/cameras.json'))) return;
    const stale: string[] = [];
    for (const file of ids.filter((_, i) => i % 4 === part)) {
      const story = read<Story>(`stories/${file}`), answer = planPlace(story.kind === 'office' ? { kind: 'office', source: story.place, options: OPTIONS } : { kind: 'house', source: read(`homes/${story.place}.json`), options: OPTIONS });
      if (!answer.ok) throw new Error(answer.message);
      const { plan, places } = answer, site = new Site(plan, createGround(plan.ground));
      for (const beat of story.beats) if (beat.camera.at) { const [place] = tellingPlaces(places, roles, beat, plan.staged), view = place && findView(site, place, beat.camera, site.ground); if (view?.eye.join() !== beat.camera.at.join()) stale.push(`${story.id}/${beat.id}`); }
    }
    expect(stale).toEqual([]);
  }, 240_000);
});
