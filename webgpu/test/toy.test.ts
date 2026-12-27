import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faces, frontOf, lowest, openedFor, openTo, outlookOn } from '../src/app/outlook';
import { riseOf, skylineOf, TURN, type Skyline } from '../src/app/skyline';
import { homeTop, type HomeView } from '../src/scene/OpenHome';
import type { HomePlan, PackedBatch } from '../src/scene/plan';
import { planPlace, type Planned } from '../src/scene/planPlace';
import { DAY, hourOf, onDome, shareAt, shareOf, type Dome } from '../src/ui/arc';
import { arrange, boxOf, type Box, type Form, type Label } from '../src/ui/labels';
import { cutAt, EAST, extent, faceAt, littleFaces, littleHouse, littlePlan, NORTH, outline, placeOf, reachOf, skyAt, SOUTH, WEST, type LittlePlan, type LittlePose } from '../src/ui/littleHouse';
import { floorIn, floorNames, theFloor } from '../src/ui/words';

const homes = join(import.meta.dirname, '../public/homes'), ids = readdirSync(homes).filter((f) => f !== 'index.json').map((f) => f.replace('.json', '')), options = { quality: 0.4, texelsPerMetre: 2 };
const known = new Map<string, Planned>();
const planned = (id: string): Planned => {
  let own = known.get(id);
  if (!own) {
    const answer = planPlace(id === 'coastal' ? { kind: 'coastal', options } : { kind: 'house', source: JSON.parse(readFileSync(join(homes, `${id}.json`), 'utf8')) as unknown, options });
    if (!answer.ok) throw new Error(answer.message);
    known.set(id, own = answer);
  }
  return own;
};
const plan = (id: string): HomePlan => planned(id).plan;
/** A pose of the little house: its floors apart by so many metres, or with everything over a storey taken away. */
const pose = (house: LittlePlan, over: Partial<LittlePose>, part: (index: number, lid: boolean) => { lift: number; shown: number } = () => ({ lift: 0, shown: 1 })): LittlePose => ({ azimuth: house.front, hour: 12, parts: house.storeys.flatMap((_, i) => [part(i, false), part(i, true)]), walls: [Infinity, Infinity, Infinity, Infinity], ...over });
const middle = (points: readonly number[]): [number, number] => { let x = 0, y = 0; for (let i = 0; i < points.length; i += 2) { x += points[i]!; y += points[i + 1]!; } return [x / points.length * 2, y / points.length * 2]; };

describe('the outline of a storey', () => {
  it('joins rooms, and finds the walls around them', () => {
    const { area, edges } = outline([{ x0: 0, z0: 0, x1: 4, z1: 3 }, { x0: 4, z0: 0, x1: 9, z1: 3 }]);
    expect(area).toEqual([{ x0: 0, z0: 0, x1: 9, z1: 3 }]);
    expect(edges).toHaveLength(4);
    expect(edges).toEqual(expect.arrayContaining([{ side: SOUTH, at: 3, from: 0, to: 9 }, { side: NORTH, at: 0, from: 0, to: 9 }, { side: EAST, at: 9, from: 0, to: 3 }, { side: WEST, at: 0, from: 0, to: 3 }]));
  });
  it('goes around a corner and around a court', () => {
    const sum = (rects: readonly { x0: number; z0: number; x1: number; z1: number }[]): number => rects.reduce((n, r) => n + (r.x1 - r.x0) * (r.z1 - r.z0), 0);
    const bend = outline([{ x0: 0, z0: 0, x1: 10, z1: 4 }, { x0: 0, z0: 4, x1: 4, z1: 10 }]), court = outline([{ x0: 0, z0: 0, x1: 10, z1: 10 }], [{ x0: 3, z0: 3, x1: 6, z1: 6 }]);
    expect(sum(bend.area)).toBe(64);
    expect(bend.edges).toHaveLength(6);
    expect(sum(court.area)).toBe(91);
    expect(court.edges).toHaveLength(8);
  });
});

describe.each(['coastal', ...ids])('the little %s', (id) => {
  const home = plan(id), house = littlePlan(home), n = house.storeys.length;

  it('has the storeys, the rooms and the front door of the big one', () => {
    expect(n).toBe(home.storeys.length);
    expect(house.home).toBe(homeTop(home.storeys));
    expect(house.storeys.map((s) => s.empty)).toEqual(home.storeys.map((s) => s.empty === true));
    expect(house.storeys.flatMap((s) => s.rooms.map((r) => r.id)).sort()).toEqual(home.rooms.filter((r) => r.indoor).map((r) => r.id).sort());
    expect(house.door).not.toBeNull();
    for (const t of house.trees) expect(t.x > house.lot.x0 && t.x < house.lot.x1 && t.z > house.lot.z0 && t.z < house.lot.z1).toBe(true);
    // It is worked out again on every visit, and written into the pages of the site.
    expect(JSON.stringify(house).length).toBeLessThan(40_000);
  });

  it('is drawn whole from every side and at every hour, without a hole or a stray point', () => {
    for (const azimuth of [0, 1, 2.2, 3.4, 4.5, 5.6]) for (const hour of [6, 12, 21]) {
      const faces = littleFaces(house, pose(house, { azimuth, hour })), [x0, y0, x1, y1] = extent(faces), { side, up, down } = reachOf(house, house.top);
      expect(faces.every((f) => f.points.length >= 6 && f.points.every(Number.isFinite))).toBe(true);
      // It turns inside the arc of its sky, and never over it. Eaves and trees may stand out a little.
      expect(Math.max(-x0, x1)).toBeLessThanOrEqual(side + 0.5);
      expect(-y0).toBeLessThanOrEqual(up + 1.2);
      expect(y1).toBeLessThanOrEqual(down + 0.5);
      expect(faces.some((f) => f.part === 'roof')).toBe(true);
    }
  });

  it('answers for the room under a finger once its roof is off, from every side', () => {
    const top = house.home, { floor, rooms } = house.storeys[top]!, missed: string[] = [];
    // A room that others reach into has no place that is only its own, and a narrow one hides behind its walls.
    const large = rooms.filter((r) => !r.other && Math.min(r.x1 - r.x0, r.z1 - r.z0) > 2.1 && (r.x1 - r.x0) * (r.z1 - r.z0) > 12 && !rooms.some((o) => o !== r && Math.min(o.x1, r.x1) - Math.max(o.x0, r.x0) > 0.5 && Math.min(o.z1, r.z1) - Math.max(o.z0, r.z0) > 0.5));
    for (let turn = 0; turn < 8; turn++) {
      const azimuth = turn * Math.PI / 4 + 0.4, faces = littleFaces(house, pose(house, { azimuth, walls: [0.3, 0.3, 0.3, 0.3] }, (i, lid) => (i > top || lid ? { lift: 5, shown: 0 } : { lift: 0, shown: 1 })));
      const found = (r: { id: string; x0: number; z0: number; x1: number; z1: number }): boolean => [0.35, 0.5, 0.65].some((u) => [0.35, 0.5, 0.65].some((v) => faceAt(faces, ...placeOf(house, azimuth, [r.x0 + (r.x1 - r.x0) * u, floor, r.z0 + (r.z1 - r.z0) * v]))?.room === r.id));
      missed.push(...large.filter((r) => !found(r)).map((r) => `${r.name} from ${turn * 45}`));
    }
    expect(missed).toEqual([]);
  });

  it('is a picture with a name of its own', () => {
    const svg = littleHouse(house, pose(house, {}), { title: 'A & B' });
    expect(svg).toMatch(/^<svg [^>]*viewBox="[-\d. ]+"/);
    expect(svg).toContain('aria-label="A &#38; B"');
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg.length).toBeLessThan(60_000);
  });
});

describe('the little house', () => {
  it('is cut at the place that the knife is at', () => {
    const house = littlePlan(plan('aurora'));
    for (const axis of ['x', 'y', 'z'] as const) expect([0, 0.25, 0.5, 1].map((at) => cutAt(house, axis, at)).every((v, i, all) => i === 0 || v > all[i - 1]!)).toBe(true);
    const at = cutAt(house, 'x', 0.5), whole = littleFaces(house, pose(house, {})), half = littleFaces(house, pose(house, { cut: { axis: 'x', at, flip: false } })), rest = littleFaces(house, pose(house, { cut: { axis: 'x', at, flip: true } }));
    expect(half).not.toEqual(whole);
    expect(half).not.toEqual(rest);
    expect(half.some((f) => f.part === 'cut')).toBe(true);
  });
  it('shows nothing of the neighbours', () => {
    for (const id of ids) { const house = littlePlan(plan(id)); for (const s of house.storeys) if (s.empty) expect(littleFaces(house, pose(house, { walls: [0, 0, 0, 0] })).every((f) => f.room === null || !s.rooms.some((r) => r.id === f.room)), id).toBe(true); }
  });
  it('turns with the camera', () => {
    const house = littlePlan(plan('aurora')), [x] = placeOf(house, 0, [house.lot.x1, house.ground, (house.lot.z0 + house.lot.z1) / 2]), [back] = placeOf(house, Math.PI, [house.lot.x1, house.ground, (house.lot.z0 + house.lot.z1) / 2]);
    expect(x).toBeGreaterThan(0);
    expect(back).toBeCloseTo(-x, 6);
  });
  it('stands under a sky that knows day from night', () => {
    expect(skyAt(12).night).toBe(0);
    expect(skyAt(23).night).toBeGreaterThan(0.9);
    expect(skyAt(12).lamps).toBeLessThan(skyAt(18.2).lamps);
    expect(skyAt(12).height).toBeGreaterThan(skyAt(17).height);
    for (let hour = 0; hour <= 24; hour += 0.5) for (const c of [skyAt(hour).top, skyAt(hour, 1).horizon]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });
  it('has faces that lie where they are drawn', () => {
    const house = littlePlan(plan('aurora')), faces = littleFaces(house, pose(house, {})), door = faces.find((f) => f.part === 'door')!;
    expect(faceAt(faces, ...middle(door.points))?.part).toBe('door');
    expect(faceAt(faces, 1000, 1000)).toBeNull();
  });
});

describe('the arc of the day', () => {
  const dome: Dome = { x: 172, y: 190, rx: 150, ry: 160 };
  it('goes there and back', () => {
    for (let hour: number = DAY.from; hour <= DAY.to; hour += 0.25) expect(hourOf(shareOf(hour))).toBeCloseTo(hour, 9);
    expect([shareOf(0), shareOf(24), hourOf(0), hourOf(1)]).toEqual([0, 1, DAY.from, DAY.to]);
    for (let share = 0; share <= 1; share += 0.05) expect(shareAt(dome, ...onDome(dome, share))).toBeCloseTo(share, 9);
  });
  it('leaves room for a finger between the four hours it offers', () => {
    const at = [9, 12.8, 16.9, 17.88].map((hour) => onDome(dome, shareOf(hour)));
    for (let i = 1; i < at.length; i++) expect(Math.hypot(at[i]![0] - at[i - 1]![0], at[i]![1] - at[i - 1]![1])).toBeGreaterThan(44);
  });
  it('stays on the arc wherever the finger goes', () => {
    expect(shareAt(dome, -500, 190)).toBe(0);
    expect(shareAt(dome, 20, 400)).toBe(0);
    expect(shareAt(dome, 340, 400)).toBe(1);
    expect(shareAt(dome, 172, -900)).toBeCloseTo(0.5, 9);
  });
});

describe('from where an opened home is looked at', () => {
  /** As high all around, but for some directions. */
  const around = (rise: number, but: Record<number, number> = {}): Skyline => [Array.from({ length: 12 }, (_, i) => but[i * TURN] ?? rise)];
  it('stays where it is as long as nothing is in the way', () => {
    expect(outlookOn({ mode: 'dollhouse' }, around(10), 0, 32)).toEqual({ direction: 32, slope: 46 });
    expect(outlookOn({ mode: 'floors' }, around(10), 0, 200)).toEqual({ direction: 200, slope: 27 });
    expect(outlookOn({ mode: 'cut', cut: { axis: 'z', at: 0.5 } }, around(0), 0, 32)).toEqual({ direction: 32, slope: 24 });
    expect(outlookOn({ mode: 'cut', cut: { axis: 'y', at: 0.5 } }, around(0), 0, 200)).toEqual({ direction: 200, slope: 58 });
    expect(outlookOn({ mode: 'dollhouse' }, around(10), 0, 32, 30)).toEqual({ direction: 32, slope: 30 });
  });
  it('opens a dollhouse at the storey of the room one goes into, above it or below', () => {
    expect(openedFor({ mode: 'dollhouse', storey: 0 }, 0, 1, true)).toEqual({ mode: 'dollhouse', storey: 1 });
    expect(openedFor({ mode: 'dollhouse' }, 2, 1, false)).toEqual({ mode: 'dollhouse', storey: 1 });
    expect(openedFor({ mode: 'dollhouse', storey: 1 }, 1, 1, false)).toBeNull();
  });
  it('leaves a home as it is where one can go straight into the room', () => {
    expect(openedFor({ mode: 'floors' }, 2, 0, false)).toBeNull();
    expect(openedFor({ mode: 'cut', cut: { axis: 'z', at: 0.5 } }, 2, 0, false)).toBeNull();
    expect(openedFor({ mode: 'whole' }, 2, 0, true)).toBeNull();
  });
  it('brings back a room that the plane has cut away', () => {
    expect(openedFor({ mode: 'cut', cut: { axis: 'z', at: 0.25 } }, 2, 0, true)).toEqual({ mode: 'dollhouse', storey: 0 });
  });
  it('looks down over what is a little in the way, and goes round what is higher', () => {
    expect(outlookOn({ mode: 'floors' }, around(30), 0, 32)).toEqual({ direction: 32, slope: 33 });
    expect(outlookOn({ mode: 'floors' }, around(10, { 30: 57 }), 0, 32).direction).not.toBe(32);
    expect(outlookOn({ mode: 'floors' }, around(80), 0, 32).slope).toBe(60);
  });
  it('goes to the side a cut opens when one looks at the back of what is left', () => {
    expect(outlookOn({ mode: 'cut', cut: { axis: 'x', at: 0.5 } }, around(0), 0, 0).direction).toBe(58);
    expect(outlookOn({ mode: 'cut', cut: { axis: 'x', at: 0.5, flip: true } }, around(0), 0, 0).direction).toBe(302);
    expect(outlookOn({ mode: 'cut', cut: { axis: 'z', at: 0.5 } }, around(5, { 30: 57 }), 0, 32)).toEqual({ direction: 0, slope: 24 });
    expect(outlookOn({ mode: 'cut', cut: { axis: 'z', at: 0.5 } }, around(5, { 0: 57, 30: 57 }), 0, 32)).toEqual({ direction: -32, slope: 24 });
    expect(faces({ axis: 'z', at: 0.5 }, 330)).toBe(true); expect(faces({ axis: 'z', at: 0.5, flip: true }, 330)).toBe(false); expect(faces({ axis: 'y', at: 0.5 }, 200)).toBe(true);
  });
  it('leaves the half that is open to a direction', () => { expect([0, 1, 2, 3].map((quarter) => [openTo('x', (quarter + 0.5) * Math.PI / 2), openTo('z', (quarter + 0.5) * Math.PI / 2)])).toEqual([[false, false], [false, true], [true, true], [true, false]]); });
  it('sees a home over the houses beside it, but not through them', () => {
    const wall = (x: number, high: number): PackedBatch => ({ level: -1, kind: 'surface', positions: new Float32Array([x, 0, -8, x, high, -8, x, high, 8, x, 0, 8]), indices: new Uint16Array([0, 1, 2, 0, 2, 3]) } as unknown as PackedBatch);
    const house = { storeys: [{ floor: 0, outline: [{ x: -5, z: -5, w: 10, d: 10 }] }, { floor: 3, outline: [{ x: -5, z: -5, w: 10, d: 10 }] }] as unknown as HomePlan['storeys'] };
    const [low, high] = skylineOf({ ...house, batches: [wall(10, 11)] });
    expect(low![90 / TURN]).toBe(45); expect(high![90 / TURN]).toBe(35);
    expect([0, 180, 270].map((way) => low![way / TURN])).toEqual([0, 0, 0]);
    expect(skylineOf({ ...house, batches: [wall(60, 40)] })[0]!.every((rise) => rise === 0)).toBe(true);
  });
  it('finds a side of every home from which its rooms are seen', () => {
    for (const id of ids) for (const mode of ['dollhouse', 'floors', 'cut'] as const) {
      const { plan: home, skyline } = planned(id), view: HomeView = { mode, ...(mode === 'cut' && { cut: { axis: 'z', at: 0.5 } }) }, storey = lowest(view, home.storeys), { direction, slope } = outlookOn(view, skyline, storey, frontOf(home) * 180 / Math.PI);
      expect(riseOf(skyline, storey, direction), `${id}, ${mode}`).toBeLessThan(slope); expect(slope, `${id}, ${mode}`).toBeLessThan(50);
    }
  });
  it('measures from the front of the home', () => { expect(frontOf({ viewpoint: { eye: [10, 2, 0], target: [0, 1, 0] } } as unknown as HomePlan)).toBeCloseTo(Math.PI / 2, 9); });
});

describe('the names of the floors', () => {
  const called = (storeys: Parameters<typeof floorNames>[0], key: 'name' | 'short' = 'name'): string[] => floorNames(storeys).map((f) => f[key]);

  it('come from the plan, and no two floors of a home have the same', () => {
    expect(called([{ name: 'GROUND  FLOOR plan', floor: 0 }, { name: 'Loft', floor: 3 }, { name: 'loft', floor: 6 }])).toEqual(['Ground floor', 'Loft', 'Loft 2']);
    for (const id of ids) for (const key of ['name', 'short'] as const) expect(new Set(called(plan(id).storeys, key)).size, id).toBe(plan(id).storeys.length);
  });
  it('are counted from the ground where the plan has none, and say when a floor lies under it', () => {
    expect(called([{ floor: 0 }])).toEqual(['First floor']);
    expect(called([{ floor: -2.8 }, { name: ' ', floor: 0.2 }, { floor: 3.2 }])).toEqual(['Basement', 'First floor', 'Second floor']);
    // Over a ground floor lies the first.
    expect(called([{ floor: -2.8 }, { name: 'Ground Floor', floor: 0 }, { floor: 3 }, { floor: 6 }])).toEqual(['Basement', 'Ground floor', 'First floor', 'Second floor']);
  });
  it('are small inside a sentence, but for the one that is somebody’s', () => {
    expect(called(plan('mirage').storeys).map(theFloor)).toEqual(['the water level', 'Selam’s level', 'the bedroom level', 'the lane level']);
    expect(['Ground floor', 'Selam’s level', 'Children’s floor'].map(floorIn)).toEqual(['ground floor', 'Selam’s level', 'children’s floor']);
    expect(['Under the roof', 'By the lake', 'Roof', 'Overlook'].map(theFloor)).toEqual(['the floor under the roof', 'the floor by the lake', 'the roof', 'the overlook']);
  });
  it('are written out, unless more than three stand side by side', () => {
    expect(called(plan('aurora').storeys, 'short')).toEqual(['Ground floor', 'Upper floor', 'Roof pavilions']);
    expect(called(plan('mirage').storeys, 'short')).toEqual(['Water', 'Selam’s', 'Bedroom', 'Lane']);
    // Two of its four storeys are the home, but all four are in the row.
    expect(called(plan('walkup-duplex').storeys, 'short')).toEqual(['Ground', 'Gallery', 'Bedroom', 'Top']);
    expect(called(['Podium ground floor', 'Floor two', 'Floor three', 'Roof'].map((name, i) => ({ name, floor: i * 3 })), 'short')).toEqual(['Ground', 'Two', 'Three', 'Roof']);
    expect(called(['Floor of bedrooms', 'Floor of guests', 'Floor', 'Attic floor'].map((name, i) => ({ name, floor: i * 3 })), 'short')).toEqual(['Bedrooms', 'Guests', 'Floor', 'Attic']);
    expect(called(['East floor', 'East level', 'West floor', 'West level'].map((name, i) => ({ name, floor: i * 3 })), 'short')).toEqual(['1', '2', '3', '4']);
  });
});

describe('names on the picture', () => {
  const free: Box = { x0: 0, y0: 0, x1: 390, y1: 600 };
  const label = (id: string, x: number, y: number, rank: number, dot = 0): Label => ({ id, x, y, w: 90, h: 26, dot, rank });
  const overlap = (a: Box, b: Box): number => Math.min(a.x1 - b.x0, b.x1 - a.x0, a.y1 - b.y0, b.y1 - a.y0);

  it('writes out what matters most, and never over something else', () => {
    const labels = Array.from({ length: 60 }, (_, i) => label(`${i}`, (i * 97) % 390, (i * 61) % 600, (i * 37 % 60) / 60, i % 3 ? 0 : 22)), forms = arrange(labels, free, [{ x0: 0, y0: 0, x1: 390, y1: 60 }]), shown = labels.filter((l) => forms.get(l.id) !== 'off').map((l) => boxOf(l, forms.get(l.id)!));
    expect(shown.length).toBeGreaterThan(10);
    shown.forEach((a, i) => shown.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBeLessThanOrEqual(-5)));
    for (const b of shown) expect(b.x0 >= 0 && b.x1 <= 390 && b.y0 >= 65 && b.y1 <= 600).toBe(true);
  });
  it('keeps the larger room, and the dot of a moment that has no room for its name', () => {
    const forms = arrange([label('small', 200, 300, 0.2), label('large', 220, 305, 0.9), label('moment', 172, 335, 0.5, 22)], free, []);
    expect(forms).toEqual(new Map<string, Form>([['large', 'words'], ['moment', 'dot'], ['small', 'off']]));
  });
  it('does not flicker while the home turns', () => {
    const a = label('a', 100, 300, 0.5), at = (x: number, before: Map<string, Form>): Map<string, Form> => arrange([a, label('b', x, 300, 0.4)], free, [], before);
    let forms = at(196, new Map());
    expect(forms.get('b')).toBe('words');
    forms = at(188, forms);
    expect(forms.get('b')).toBe('words');
    forms = at(180, forms);
    expect(forms.get('b')).toBe('off');
    forms = at(188, forms);
    expect(forms.get('b')).toBe('off');
    forms = at(196, forms);
    expect(forms.get('b')).toBe('words');
  });
  it('lets one that is there already stay when another is hardly larger', () => {
    const labels = [label('a', 100, 300, 0.5), label('b', 120, 300, 0.55)];
    expect(arrange(labels, free, []).get('b')).toBe('words');
    expect(arrange(labels, free, [], new Map([['a', 'words']])).get('a')).toBe('words');
  });
});
