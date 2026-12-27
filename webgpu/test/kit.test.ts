import { describe, expect, it } from 'vitest';
import { at, balcony, bath, bed, companionCore, coreRack, desk, desks, dining, end, fireplace, garden, home, kitchen, lounge, meeting, mid, pad, pantry, playground, porch, shelves, slope, underStairs, type Design, type Home, type HomeLook, type Room } from '../src/scene/homes/kit';
import { starter18k } from '../src/scene/homes/starter18k';
import { fromDesign } from '../src/scene/office/designed';
import { recipes } from './fixtures/homes/recipes';
import { hasPlace, readDesigns } from '../scripts/designs.mjs';
import { buildHouse, planHouse } from '../src/scene/house/planHouse';
import { cast, soFar, within } from '../src/scene/furniture/parts/c/probe';
import { storyPlaces } from '../src/player/places';
import { planPlace } from '../src/scene/planPlace';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { holesOf, shellOf } from './support/holes';
import { createHouse } from '../src/scene/house/context';
import { fitToMetric } from '../src/scene/house/metric';
import { HOUSEHOLD } from '../src/scene/furniture/household';
import { buildFacade } from '../src/scene/house/facade';
import { buildRoofs } from '../src/scene/house/roofs';
import { woodFinish } from '../src/scene/house/surfaces';
import { usualRail } from '../src/scene/house/stairs/looks';
import { Interior } from '../src/scene/house/shell/interior';
import { landHeight, type Pad } from '../src/scene/landscape/land';
import { faultsOf, Solid } from './support/inspect';

const LOOK: HomeLook = { id: 'try', name: 'Try', styleKey: 'cottage', style: 'A home for tests', people: [{ id: 'a', name: 'A', age: 40, does: 'tests' }], lot: { w: 24, d: 26, street: 'S', ground: 'lawn' }, palette: { wall: '#ddd9cc', trim: '#ffffff', roof: '#555555', accent: '#336655' } };
/** One storey of two rooms beside each other, the kitchen in the west, with a front door. */
function small(): { h: Home; west: Room; east: Room } {
  const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), west = ground.room('Kitchen', [-5, -3, 0, 3], { use: 'kitchen-dining' }), east = ground.room('Living room', [0, -3, 5, 3], { use: 'living' });
  h.roof(ground, { type: 'gable', ridge: 'x', pitch: 35 });
  east.frontDoor('S', end(0.4)); west.door(east, mid());
  return { h, west, east };
}
/** A home as it is, with all that is wrong with it but for the Companion Core, which the small ones here do without. */
function drawn(h: Home): Design { process.env.KIT_DRAFT = '1'; try { const d = h.done(); return { ...d, problems: d.problems.filter((p) => !/Companion Core/.test(p)) }; } finally { delete process.env.KIT_DRAFT; } }
const faults = (h: Home): string => drawn(h).problems.join('\n');
const OPTIONS = { quality: 0.4, texelsPerMetre: 2 };

describe('the kit for homes', () => {
  it('leaves the windows beside a lower wing open under a sloping roof, and the walls of that wing in one piece', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', knee: 2.5, outline: [[-5, -4, 3, 4], { box: [3, -1, 7, 3], h: 2.7 }] }), main = ground.room('Living room', [-5, -4, 3, 4], { use: 'living' }), wing = ground.room('Garden room', [3, -1, 7, 3], { use: 'living' });
    h.roof([-5, -4, 3, 4], { type: 'shed', high: 'N', pitch: 12, from: ground }); h.roof([3, -1, 7, 3], { type: 'flat', from: ground });
    main.window('E', at(-2.6), { w: 1.6, sill: 0.4, h: 1.8 }); main.door(wing, mid()); wing.window('E', mid(), { w: 1.4, sill: 0.6, h: 1.9 });
    const { spec } = drawn(h), house = createHouse(fitToMetric(spec), new MeshBuilder()), walls = new Interior(house, house.levels[0]!).screens.filter((s) => s.axis === 'z' && Math.abs(s.line - 3) < 0.1);
    expect(walls.length).toBeGreaterThan(0);
    for (const s of walls) { expect(s.from).toBeGreaterThan(-1.4); expect(s.to).toBeLessThan(3.4); }
    expect(spec.levels[0]!.footprint.length).toBe(2);
  });

  it('leaves the door in the next partition of the same line open under a roof', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Attic', knee: 2.5, outline: [[-5, -4, 5, 4]] }), a = ground.room('Room one', [-5, -4, 0, 0], { use: 'living' }), b = ground.room('Room two', [-5, 0, 0, 4], { use: 'living' }), c = ground.room('Room three', [0, -4, 5, 4], { use: 'living' });
    h.roof(ground, { type: 'gable', ridge: 'x', pitch: 35 }); a.door(c, at(-2), { style: 'glazed' }); b.door(c, at(2), { style: 'double', w: 1.4 }); a.door(b, mid());
    const { spec } = drawn(h), house = createHouse(fitToMetric(spec), new MeshBuilder()), walls = new Interior(house, house.levels[0]!).screens.filter((s) => s.axis === 'z' && Math.abs(s.line) < 0.1);
    expect(usualRail(house)).toBe('colonial'); expect(usualRail({ ...house, spec: { ...house.spec, rails: 'metal' } } as typeof house)).toBe('metal');
    for (const z of [-2, 2]) for (const s of walls.filter((s) => s.from < z && s.to > z)) expect(s.doors.some((d) => Math.abs(d.at - z) < 0.2), `${s.from} to ${s.to}`).toBe(true);
  });

  it('makes a home that the planner builds as it is drawn', () => {
    const { h, west } = small(), win = west.window('N', at(-2.5));
    kitchen(west, { walls: [{ side: 'N', units: 'fridge . sink dish . hob .' }], color: '#eeeeea' });
    const { spec, problems } = drawn(h), plan = planHouse(spec, OPTIONS);
    expect(problems).toEqual([]); expect(plan.problems).toEqual([]);
    const sink = plan.items.find((i) => i.type === 'sink-run')!;
    expect(Math.abs(sink.at[0] - win.at)).toBeLessThan(0.35);
    expect(plan.rooms.find((r) => r.name === 'Kitchen')!.box.max[1]).toBeCloseTo(spec.levels[0]!.height, 1);
  }, 60_000);

  it('draws one wall between two rooms, with the doors in it, and none where they are open to each other', () => {
    const { h } = small(), [wall, ...more] = drawn(h).spec.levels[0]!.partitions!;
    expect(more).toHaveLength(0); expect([wall!.from[0], wall!.to[0]]).toEqual([0, 0]); expect(Math.abs(wall!.to[1] - wall!.from[1])).toBeCloseTo(6, 1);
    const open = home(LOOK), g = open.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), a = g.room('A', [-5, -3, 0, 3]), b = g.room('B', [0, -3, 5, 3]);
    b.frontDoor('S', mid()); a.open(b); open.roof(g, { type: 'hip', pitch: 30 });
    expect(drawn(open).spec.levels[0]!.partitions ?? []).toHaveLength(0);
  });

  it('paints the board on a half wall when it is told to', () => {
    const boards = (cap?: string): number => { const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), a = g.room('A', [-5, -3, 0, 3]), b = g.room('B', [0, -3, 5, 3]); b.frontDoor('S', mid()); a.open(b); g.wall([0, -3], [0, 1], { style: 'half', height: 1.1, ...(cap && { cap }) }); h.roof(g, { type: 'hip', pitch: 30 }); return [...buildHouse(drawn(h).spec).b.batches].filter(([key]) => key.includes('|paintedWood|')).reduce((n, [, { indexCount }]) => n + indexCount, 0); };
    expect(boards('#f6f6f2')).toBeGreaterThan(boards());
  });

  it('keeps furniture with its room when a wall moves', () => {
    const place = (wall: number): number => { const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-6, -3, 6, 3]] }), w = g.room('West', [-6, -3, wall, 3]), e = g.room('East', [wall, -3, 6, 3]); e.frontDoor('S', end(0.4)); w.door(e, end(0.2)); h.roof(g, { type: 'gable', ridge: 'x', pitch: 30 }); return e.by('W', mid(), 'sideboard').p[0] - wall; };
    expect(place(1)).toBeCloseTo(place(-1), 5);
  });

  it('says what stands in the way, in the words of the plan', () => {
    const cases: [RegExp, (r: ReturnType<typeof small>) => void][] = [
      [/stands in the way of the door/, ({ west }) => { west.by('E', mid(), 'sideboard'); }],
      [/framed-print .* hangs in the doorway to Living room/, ({ west }) => { west.hang('E', mid(), 'framed-print', 1.4); }], [/framed-print .* hangs in the door in the south wall/, ({ east }) => { east.hang('S', end(0.4), 'framed-print', 1.4); }],
      [/stand in each other/, ({ east }) => { east.put('sofa', east.middle()); east.put('round-coffee-table', east.middle()); }],
      [/stands before the window/, ({ east }) => { const win = east.window('E', mid()); east.by('E', at(win.at), 'wardrobe'); }],
      [/through the .* wall/, ({ east }) => { east.put('sofa', [4.7, 0], 0); }],
      [/worktop; two people need 3 m/, ({ west }) => { kitchen(west, { walls: [{ side: 'N', units: 'sink hob' }], color: '#eeeeea' }); }],
      [/cannot be pushed back/, ({ west }) => { dining(west, west.at(1, 1), { seats: 6 }); }],
    ];
    for (const [words, spoil] of cases) { const all = small(); spoil(all); expect(faults(all.h), String(words)).toMatch(words); }
    // A lamp over a door is in nobody's way, and none beside the first step of a stair that hangs higher than the heads.
    const over = small(); over.west.hang('E', mid(), 'wall-sconce', 2.1); expect(faults(over.h)).toBe('');
    const beside = (high: number): string => {
      const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-6, -4, 0, 4]] }), hall = g.room('Hall', [-6, -4, 0, 4], { use: 'hall' }), up = h.storey('l2', { name: 'Upstairs', over: g, outline: [[-6, -4, 0, 4]] }), stair = (up.room('Upper room', [-6, -4, 0, 4]), hall.stairs(up, 'N', 0.9, 'W', { w: 0.95 }));
      hall.frontDoor('S', end(0.6)); h.roof(up, { type: 'hip', pitch: 25 }); hall.hang('N', at((stair.before.x0 + stair.before.x1) / 2), 'wall-sconce', high); return faults(h);
    };
    expect(beside(1.2)).toMatch(/wall-sconce .* stands in the way of the first step of the stair/); expect(beside(1.75)).toBe('');
  });

  it('lets a strip run from room to room, a sofa stand before an opening one only looks through, and a cushion lie on a step', () => {
    const strip = (open: boolean, type = 'runner-rug'): string => { const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), a = g.room('Living room', [-5, -3, 0, 3], { use: 'living' }), b = g.room('Way in', [0, -3, 5, 3], { use: 'hall' }); b.frontDoor('S', end(0.4)); if (open) a.open(b); else a.door(b, mid()); h.roof(g, { type: 'hip', pitch: 30 }); b.put(type, [0, 1.5], 90, { w: 0.8, d: 4 }); return faults(h); };
    expect(strip(true)).toBe(''); expect(strip(false)).toMatch(/through the west wall/); expect(strip(true, 'sofa')).toMatch(/through the west wall/);
    const before = (sill?: number): string => { const all = small(); all.east.outside('E', mid(), { type: 'door', style: 'cased', leaf: 'none', w: 1.6, h: 1.4, ...(sill && { sill }) } as never); all.east.by('E', mid(), 'loveseat'); return faults(all.h); };
    expect(before()).toMatch(/loveseat .* stands in the way of the door in the east wall/); expect(before(0.6)).toBe('');
    const garage = (type: string): string => { const all = small(); all.east.outside('E', mid(), { type: 'garage', w: 2.6, h: 2.2 } as never); all.east.put(type, [all.east.box.x1 - 0.75, (all.east.box.z0 + all.east.box.z1) / 2], 90, { w: 1.2, d: 1.2 }); return faults(all.h); };
    expect(garage('car')).not.toMatch(/before the window/); expect(garage('wardrobe')).toMatch(/stands before the window/);
    const rest = (y: number, type = 'floor-cushion'): string => {
      const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-6, -4, 0, 4]] }), hall = g.room('Hall', [-6, -4, 0, 4], { use: 'hall' }), up = h.storey('l2', { name: 'Upstairs', over: g, outline: [[-6, -4, 0, 4]] }), stair = (up.room('Upper room', [-6, -4, 0, 4]), hall.stairs(up, 'N', 0.9, 'W', { w: 1.2 }));
      hall.frontDoor('S', end(0.6)); h.roof(up, { type: 'hip', pitch: 25 }); const third = 3 * up.y / stair.risers; hall.put(type, [stair.foot[0] - 2.5 * (stair.box.x1 - stair.box.x0) / (stair.risers - 1), (stair.box.z0 + stair.box.z1) / 2], 0, { w: 0.3, d: 0.3, h: 0.08, y: third + y }); return faults(h);
    };
    expect(rest(0)).toBe(''); expect(rest(-0.4)).toMatch(/high where there are only/); expect(rest(0, 'floor-lamp')).toMatch(/high where there are only/);
  });

  it('hangs no louvre in a gable that a taller part of the house hides', () => {
    const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[0, -3, 6, 3], { box: [6, -2.5, 10, 2.5], h: 2.6 }] }), up = h.storey('l2', { name: 'Upper floor', over: g, outline: [[0, -3, 6, 3]] });
    g.room('Living room', [0, -3, 6, 3], { use: 'living' }).frontDoor('S', mid()); g.room('Shed', [6, -2.5, 10, 2.5]); up.room('Bedroom', [0, -3, 6, 3], { use: 'bed-guest' });
    h.roof(up, { type: 'gable', ridge: 'z', pitch: 45 }); h.roof([6, -2.5, 10, 2.5], { from: g, y: 2.6, type: 'gable', ridge: 'x', pitch: 45, gableWindow: 'louvre' });
    const slats = (x0: number, x1: number): number => planHouse(drawn(h).spec, { texelsPerMetre: 2 }).batches.reduce((n, { positions: p }) => { for (let i = 0; i < p.length; i += 3) if (p[i]! > x0 && p[i]! < x1 && p[i + 1]! > 3.2 && p[i + 1]! < 4.4 && Math.abs(p[i + 2]!) < 0.4) n++; return n; }, 0);
    expect(slats(10, 10.4)).toBeGreaterThan(20); expect(slats(5.6, 5.9)).toBe(0);
  });

  it('names whoever has a room that is not in the plan', () => {
    const has = (room: string): string => { const h = home({ ...LOOK, people: [{ id: 'a', name: 'A', age: 40, does: 'tests', room }] }), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), only = g.room('Living room, office below', [-5, -3, 5, 3], { use: 'living' }); only.frontDoor('S', mid()); h.roof(g, { type: 'hip', pitch: 30 }); return faults(h); };
    expect(has('Living room, office below')).toBe(''); expect(has('Living room')).toMatch(/the room of A is "Living room", and no room of the plan has that name/);
  });

  it('sets a downlight into a flat ceiling, and never across the edge of the slope beside it', () => {
    let lamps = 0;
    for (let deep = 2.2; deep < 3.8; deep += 0.1) {
      const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-4, -4, 4, 4]] }), hall = g.room('Hall', [-4, -4, 4, 4], { use: 'hall' }), up = h.storey('l2', { name: 'Loft', over: g, knee: 0.6, ceiling: 2.6, outline: [[-4, -4, 4, 4]] });
      up.room('North room', [-4, -4, 4, -4 + deep], { use: 'bed-kid' }); up.room('South room', [-4, -4 + deep, 4, 4], { use: 'bed-kid' }); hall.frontDoor('S', mid()); h.roof(up, { type: 'gable', ridge: 'x', pitch: 50 });
      const house = buildHouse(drawn(h).spec), solid = soFar(house.b);
      for (const { kind, position: [x, y, z] } of house.luminaires) if (kind === 'downlight' && y > 3) {
        lamps++;
        for (let k = 0; k < 8; k++) { const u = x + 0.09 * Math.cos(k * Math.PI / 4), v = z + 0.09 * Math.sin(k * Math.PI / 4), over = cast(within(solid, { min: [u - 0.01, y - 0.3, v - 0.01], max: [u + 0.01, y + 0.3, v + 0.01] }), [u, y - 0.25, v], [0, 1, 0], 0.5).find((s) => s.front); expect(over ? over.away - 0.25 : null, `a room ${deep.toFixed(1)} m deep, at ${x.toFixed(2)}, ${z.toFixed(2)}`).toBeCloseTo(0.02, 1); }
      }
    }
    expect(lamps).toBeGreaterThan(20);
  }, 60_000);

  it('does not hand over a home with faults', () => { expect(() => small().h.done()).toThrow(/try is not finished[^]*Companion Core is missing/); });

  it('puts whole pieces of a home where they go', () => {
    const h = home({ ...LOOK, id: 'pieces' }), g = h.storey('l1', { name: 'Ground floor', outline: [[-6, -4, 6, 4]] }), living = g.room('Living room', [-6, -4, 0, 4], { use: 'living' }), sleep = g.room('Bedroom', [0, 0, 6, 4], { use: 'bed-primary' }), wet = g.room('Bath', [0, -4, 6, 0], { use: 'bath' });
    living.frontDoor('S', 0.4); living.door(sleep, 0.2); living.door(wet, 0.2); h.roof(g, { type: 'hip', pitch: 25 });
    const group = lounge(living, { looks: 'N' }), rest = bed(sleep, 'S', mid());
    bath(wet, { with: ['toilet', 'basin', 'bath'] });
    expect(faults(h)).toBe('');
    const [, z] = group.sofa.p;
    expect(group.table.p[1]).toBeLessThan(z); expect(rest.p[1]).toBeGreaterThan(2);
    expect(sleep.things.filter((t) => t.item.type === 'nightstand')).toHaveLength(2);
  });

  it('leaves a kept thing where it is, a cold hearth without its fire, and an open gate passable', () => {
    const make = (extra: object, fire: boolean): ReturnType<typeof planHouse> => {
      const { h, east } = small(); fireplace(east, 'N', mid(), { style: 'painted-brick', w: 1.4, fire });
      east.put('small-stove', [2.5, -2.2], 0, { w: 0.5, h: 0.58, d: 0.46, y: 0.2, ...extra });
      return planHouse(drawn(h).spec, OPTIONS);
    };
    const stove = (plan: ReturnType<typeof planHouse>): readonly number[] => plan.items.find((i) => i.type === 'small-stove')!.at, kept = make({ kept: true }, false), moved = make({}, true);
    expect(stove(kept)[0]).toBeCloseTo(2.5, 2); expect(stove(kept)[2]).toBeCloseTo(-2.2, 2);
    expect(Math.hypot(stove(moved)[0]! - 2.5, stove(moved)[2]! + 2.2)).toBeGreaterThan(0.2);
    expect(kept.luminaires.filter((l) => l.kind === 'fire' && l.lumens > 700)).toHaveLength(0); expect(moved.luminaires.filter((l) => l.kind === 'fire' && l.lumens > 700)).toHaveLength(1);
    const boxes = (open?: number): number => HOUSEHOLD['stair-gate']![6]!({ w: 0.9, h: 0.78, d: 0.06, ...(open !== undefined && { open }) }).filter((s) => s.min[0] < 0.1 && s.max[0] > -0.1 && s.min[2] < 0.02 && s.max[2] > -0.02).length;
    expect(boxes()).toBe(1); expect(boxes(30)).toBe(1); expect(boxes(88)).toBe(0); expect(boxes(-88)).toBe(0);
  }, 60_000);

  it('gives a room in the roof the ribs it asks for, boards between them, and the lower band of its partitions', () => {
    const h = home(LOOK), low = h.storey('l1', { name: 'Ground floor', outline: [[-4, -3, 4, 3]] }), top = h.storey('l2', { name: 'Attic', over: low, outline: [[-4, -3, 4, 3]], knee: 0.6 }), hall = low.room('Hall', [-4, -3, 4, 3], { use: 'living' });
    const ribs = top.room('Boat room', [-4, -3, 0, 3], { use: 'study', walls: { kind: 'wainscot', color: '#ece6d8', lower: '#8d998e', h: 1 }, ceiling: { kind: 'beams', color: '#8f6f4a', between: '#e9e3d3' } as never }), wet = top.room('Bath', [0, -3, 4, 3], { use: 'bath', walls: { kind: 'tile', color: '#dccfb4', lower: '#eeebe0', h: 1.2 } });
    hall.frontDoor('S', mid()); ribs.door(wet, mid()); h.roof(low, { type: 'gable', ridge: 'x', pitch: 50, y: top.y } as never); ribs.window('W', mid(), { w: 0.9, h: 1.1, sill: 0.8, shutters: { style: 'board' } });
    const house = createHouse(fitToMetric(drawn(h).spec), new MeshBuilder()), asked = new Set<string>(), batch = house.b.batch.bind(house.b);
    house.b.batch = ((zone, surface, ...rest) => { asked.add(`${surface.finish} ${surface.color}`); return batch(zone, surface, ...rest); }) as typeof batch;
    buildRoofs(house); buildFacade(house); expect(house.problems.filter((p) => /shutters/.test(p))).toEqual([]);
    for (const look of ['shiplap #e9e3d3', `${woodFinish('#8f6f4a')} #8f6f4a`, 'paintedWood #8d998e', 'paint #ece6d8', 'paint #dccfb4']) expect([...asked]).toContain(look);
    expect([...asked].some((look) => /^(tile|ceramic|wallTile|subway)\w* #eeebe0$/.test(look)), [...asked].join()).toBe(true);
  });

  it('paints the partition beside a stair that goes on up under the same roof', () => {
    const h = home(LOOK), low = h.storey('l1', { name: 'Ground floor', outline: [[-4, -4, 4, 4]] }), first = h.storey('l2', { name: 'Attic', over: low, outline: [[-4, -4, 4, 4]], knee: 0.8 }), last = h.storey('l3', { name: 'Under the ridge', over: first, outline: [[-2.4, -4, 2.4, 4]], knee: 0.3 });
    const hall = low.room('Hall', [-4, -4, 4, 4], { use: 'living' }), landing = first.room('Landing', [-4, -4, 0.5, 4], { use: 'hall' }), room = first.room('Room', [0.5, -4, 4, 4], { use: 'bed-kid' }); last.room('Loft', [-2.4, -4, 2.4, 4], { use: 'study' });
    hall.frontDoor('S', mid()); hall.stairs(first, 'W', 0.6, 'N', { w: 0.9 }); landing.door(room, end(0.3)); landing.stairs(last, 'E', 0.4, 'S', { w: 0.9 }); h.roof(low, { type: 'gable', ridge: 'z', pitch: 58, y: first.y } as never);
    const lit = faultsOf(new Solid(planHouse(drawn(h).spec, { texelsPerMetre: 2 }))).filter((f) => f.room.includes('Landing') && f.what.includes('plaster'));
    expect(lit.map((f) => `${f.kind} ${f.what} at ${f.at?.map((v) => v.toFixed(2))}`)).toEqual([]);
  });

  it('builds porches, balconies, stores, places under stairs and places to play', () => {
    const h = home({ ...LOOK, id: 'built' }), g = h.storey('l1', { name: 'Ground floor', outline: [[-6, -4, 6, 4]] }), hall = g.room('Hall', [-6, -4, 0, 4], { use: 'hall' }), store = g.room('Pantry', [0, -4, 2.2, -1.4]), room = g.room('Room', [0, -1.4, 6, 4], { use: 'living' }), side = g.room('Side room', [2.2, -4, 6, -1.4]);
    const up = h.storey('l2', { name: 'Upstairs', over: g, outline: [[-6, -4, 6, 4]] }), above = up.room('Upper room', [-6, -4, 6, 4]);
    const door = hall.frontDoor('S', end(0.6)), stair = hall.stairs(up, 'N', 0.9, 'W', { w: 0.95 }); hall.door(store, end(0.2), { w: 0.76 }); hall.door(room, end(0.3)); room.door(side, end(0.4));
    above.outside('S', at(3), { w: 1.6, type: 'slider' }); h.roof(up, { type: 'hip', pitch: 25 });
    porch(door); balcony(above, 'S', 1.5, { from: 1.6, to: 4.4 }); expect(pantry(store, ['N', 'E']).length).toBeGreaterThan(2);
    const desk = underStairs(stair, 'S', 'shelves')!, yard = garden(h); playground(yard, [-5, -12, 4, -7]);
    expect(faults(h)).toBe('');
    expect(desk.p[1]).toBeLessThan(stair.box.z1); expect(h.site.map((i) => i.type)).toEqual(['swing-set', 'sandbox']);
    playground(yard, [-5, -12, -3, -10]); balcony(above, 'N'); pantry(side, ['N', 'S'], { d: 1.1 });
    for (const words of [/playground .* too small/, /balcony has no door/, /m to stand in/]) expect(faults(h)).toMatch(words);
  });

  it('lets a room that is open to the storey above hold things as high as both', () => {
    const tall = (open: boolean): string => {
      const { h, west } = small(), up = h.storey('l2', { name: 'Upstairs', over: west.storey, outline: [[-5, -3, 5, 3]] }); up.room('Landing', [-5, -3, 5, 3]);
      west.by('W', mid(), 'marble-run', { h: 4.6, w: 1.6 }); if (open) up.void([-5, -3, -1.5, 3]);
      return faults(h);
    };
    expect(tall(false)).toMatch(/marble-run at .* is 4.6 m high/); expect(tall(true)).not.toMatch(/marble-run/);
  });

  it('climbs with room for the head, and leaves the hole for it', () => {
    const two = (deep: number) => { const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -deep, 5, 3]] }), hall = g.room('Hall', [-5, -deep, 5, 3]), up = h.storey('l2', { name: 'Upstairs', over: g, outline: [[-5, -deep, 5, 3]] }); up.room('Landing', [-5, -deep, 5, 3]); hall.frontDoor('S', end(0.4)); const s = hall.stairs(up, 'W', 0.9, 'N'); h.roof(up, { type: 'gable', ridge: 'x', pitch: 30 }); return { h, s }; };
    const good = two(3), design = drawn(good.h), plan = planHouse(design.spec, OPTIONS), flight = plan.walkable.find((w) => w.rise)!;
    expect(good.s.riser).toBeLessThanOrEqual(0.19); expect(plan.problems).toEqual([]);
    // What one walks on begins half a tread before the lowest step.
    expect(flight.rect.z + flight.rect.d).toBeCloseTo(good.s.foot[1] + good.s.going / 2, 2);
    expect(faults(two(0.4).h)).toMatch(/stair/);
  }, 60_000);

  it('leaves an open well between the flights of a U, as wide as it is told, and the planner builds it so', () => {
    const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -5, 5, 5]] }), hall = g.room('Hall', [-5, -5, 5, 5]), up = h.storey('l2', { name: 'Upstairs', over: g, outline: [[-5, -5, 5, 5]] }); up.room('Landing', [-5, -5, 5, 5]); hall.frontDoor('S', end(0.4));
    const s = hall.stairs(up, 'W', 0.1, 'N', { kind: 'U', turn: 'right', w: 0.9, gap: 0.8 }); h.roof(up, { type: 'gable', ridge: 'x', pitch: 30 });
    expect(s.box.x1 - s.box.x0).toBeCloseTo(2.6, 2); expect(s.runs[1]!.at[0] - s.runs[0]!.at[0]).toBeCloseTo(1.7, 2); expect(s.over(s.box.x0 + 1.3, s.foot[1] - 0.6)).toBe(Infinity);
    const design = drawn(h), plan = planHouse(design.spec, OPTIONS), flights = plan.walkable.filter((w) => w.rise).map((w) => w.rect.x + w.rect.w / 2).sort((a, b) => a - b);
    expect(design.problems).toEqual([]); expect(plan.problems).toEqual([]); expect(flights).toHaveLength(2); expect(flights[1]! - flights[0]!).toBeCloseTo(1.7, 1);
  }, 60_000);

  it('stands a lantern on a roof over an attic: no ground is levelled for it, and its walls go down to the ceiling', () => {
    const lot = { w: 24, d: 26, street: 'S', ground: 'lawn' } as const, h = home({ ...LOOK, lot: { ...lot, land: slope(lot, [-1, -0.4, 0.4, 1]) } }), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -4, 5, 4]] }), hall = g.room('Hall', [-5, -4, 5, 4]);
    const up = h.storey('l2', { name: 'Attic', over: g, outline: [[-5, -4, 5, 4]], knee: 0.8, ceiling: 2.9 }), top = h.storey('l3', { name: 'Lantern', y: 6.7, aloft: true, outline: [[-1, -1, 1, 1]], ceiling: 2 });
    up.room('Attic', [-5, -4, 5, 4]); top.room('Lantern', [-1, -1, 1, 1], { whose: 'others', bare: true }); top.void([-0.9, -0.9, 0.9, 0.9]); hall.frontDoor('S', mid(), { ajar: 80 }); hall.stairs(up, 'W', at(1.5), 'N'); h.roof(up, { type: 'gable', ridge: 'x', pitch: 40 }); h.roof(top, { type: 'hip', pitch: 15 });
    const { spec } = drawn(h); expect(spec.lot.land!.pads!.every((p) => p.y < 1)).toBe(true);
    expect(holesOf(shellOf(spec)).filter(({ at: [x, y, z] }) => y > 4 && Math.abs(x) < 1.3 && Math.abs(z) < 1.3)).toEqual([]);
    // The leaf of a door that is left ajar reaches into the room; a shut one stays in its wall.
    const reach = (ajar: boolean): number => { const own = structuredClone(spec); if (!ajar) delete own.levels[0]!.openings![0]!.ajar; let far = Infinity; for (const b of shellOf(own).b.batches.values()) if (b.finish.toString() && b.zone === 'l1.0') for (let i = 0; i < b.vertices; i++) { const [x, y, z] = [b.positions[i * 3]!, b.positions[i * 3 + 1]!, b.positions[i * 3 + 2]!]; if (Math.abs(x) < 0.55 && y > 1 && y < 1.3 && z > 2 && z < 4) far = Math.min(far, z); } return far; };
    expect(reach(false)).toBeGreaterThan(3.7); expect(reach(true)).toBeLessThan(3.3);
  }, 60_000);

  it('opens a window in a gable to its full height', () => {
    const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-4, -4, 4, 4]] }), hall = g.room('Hall', [-4, -4, 4, 4]), up = h.storey('l2', { name: 'Under the roof', over: g, outline: [[-4, -4, 4, 4]], knee: 0.9 }), attic = up.room('Attic', [-4, -4, 4, 4]);
    hall.frontDoor('S', mid()); h.roof(up, { type: 'gable', ridge: 'x', pitch: 45 }); attic.window('E', mid(), { w: 1, h: 1.2, sill: 0.9 });
    const { spec } = drawn(h), plan = planHouse(spec, OPTIONS), win = plan.glazing.find((g) => g.zone === 'l2.0' && g.outward[0] > 0.9)!;
    expect(win.height).toBeGreaterThan(1); expect(win.center[1] + win.height / 2).toBeGreaterThan(spec.levels[1]!.y + 1.9);
  }, 60_000);

  it('keeps doors and windows under the slope of a roof, and beds out of the chimney', () => {
    const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -4, 5, 4]] }), hall = g.room('Hall', [-5, -4, 5, 4]), up = h.storey('l2', { name: 'Under the roof', over: g, outline: [[-5, -4, 5, 4]], knee: 0.9 }), a = up.room('A', [-5, -4, 0, 4]), b = up.room('B', [0, -4, 5, 4]);
    hall.frontDoor('S', mid()); h.roof(up, { type: 'gable', ridge: 'x', pitch: 40 }); fireplace(hall, 'E', mid());
    a.door(b, 0.1); b.window('E', at(3.2), { w: 1, h: 1.2, sill: 0.9 }); bed(b, 'E', mid());
    for (const words of [/door between A and B .* slope/, /window at 3.2 in the east wall .* roof leaves/, /chimney/]) expect(faults(h)).toMatch(words);
  });

  it('gives steps on a slope both of their ends, so that walls open for them', () => {
    const steps = starter18k.spec.site!.filter((i) => i.type === 'steps') as { at: number[]; from?: number[]; to?: number[] }[];
    expect(steps.length).toBeGreaterThan(2);
    for (const s of steps) { expect(s.from).toEqual(s.at); expect(Math.hypot(s.to![0]! - s.at[0]!, s.to![1]! - s.at[1]!)).toBeGreaterThan(0.2); }
  });

  it('builds the recipes of the guide', () => { const plan = planHouse(recipes.spec, OPTIONS); expect(recipes.problems).toEqual([]); expect(plan.problems).toEqual([]); }, 60_000);

  it('stands desks and shelves free in a room, at a point with a turn', () => {
    const { h, east } = small(), { desk: table, chair } = desk(east, [2.6, 0], 180), books = shelves(east, [4.4, 0], 270, 2.4);
    expect([table.p, table.rot]).toEqual([[2.6, 0], 180]); expect(chair!.p[1]).toBeLessThan(-0.4); expect(books.length).toBeGreaterThan(1); expect(new Set(books.map((b) => b.p[0])).size).toBe(1); expect(faults(h)).toBe('');
  });

  it('keeps the worktop out from under a window with a low sill, and says so where there is no room left', () => {
    const { h, west } = small(); west.window('N', at(-3.9), { w: 1.6, sill: 0.5, h: 1.6 });
    kitchen(west, { walls: [{ side: 'N', units: '. sink .' }], color: '#eeeeea' });
    const sink = drawn(h).spec.levels[0]!.rooms![0]!.items!.find((i) => i.type === 'sink-run')!;
    expect(sink.at[0]).toBeGreaterThan(-3.1);
    const narrow = small(); narrow.west.window('N', mid(), { w: 3.6, sill: 0.5, h: 1.6 }); kitchen(narrow.west, { walls: [{ side: 'N', units: 'fridge . sink dish . hob .' }], color: '#eeeeea' });
    expect(faults(narrow.h)).toMatch(/because the sill of the window at .* lies at 0\.5 m/);
  });

  it('levels the ground under the house, and leaves it to the design where the design does', () => {
    const lot = { w: 24, d: 26, street: 'S', ground: 'lawn' } as const, on = (pads: Pad[]): Pad[] => { const h = home({ ...LOOK, lot: { ...lot, land: { ...slope(lot, [-1, -0.4, 0.4, 1]), pads } } }), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), r = g.room('Living room', [-5, -3, 5, 3], { use: 'living' }); r.frontDoor('S', mid()); h.roof(g, { type: 'gable', ridge: 'x', pitch: 35 }); return drawn(h).spec.lot.land!.pads as Pad[]; };
    expect(on([])).toHaveLength(1); expect(on([])[0]!.y).toBeCloseTo(-0.06, 2);
    expect(on([pad([-6, -4, 6, 4], -0.2)])).toHaveLength(1);
  });

  it('builds a ramp of 1 in 12 with a level place at its turn, and refuses a steep one', () => {
    const lot = { w: 24, d: 26, street: 'S', ground: 'lawn' } as const, sloped = (top: number): Home => { const h = home({ ...LOOK, lot: { ...lot, land: slope(lot, [-0.6, -0.6, -0.6, -0.6]) } }), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), r = g.room('Living room', [-5, -3, 5, 3], { use: 'living' }); r.frontDoor('S', mid()); h.roof(g, { type: 'gable', ridge: 'x', pitch: 35 }); garden(h).ramp([[7.6, 4, -0.6], [0, 4, top]]); return h; };
    expect(faults(sloped(-0.02))).toBe('');
    const { spec } = drawn(sloped(-0.02)), plan = planHouse(spec, OPTIONS); expect(plan.problems).toEqual([]);
    expect(landHeight({ ...spec.lot, kind: 'lot' } as never)(3.8, 4)).toBeCloseTo(-0.31, 1);
    expect(faults(sloped(0.6))).toMatch(/1 in 6/);
  }, 60_000);

  it('lays nothing by itself in a room that is bare, or on a thing that is', () => {
    const laid = (bare: boolean): number => { const h = home(LOOK), g = h.storey('l1', { name: 'Ground floor', outline: [[-5, -3, 5, 3]] }), r = g.room('Living room', [-5, -3, 5, 3], { use: 'living', bare }); r.frontDoor('S', end(0.4)); h.roof(g, { type: 'gable', ridge: 'x', pitch: 35 }); r.by('N', mid(), 'sideboard'); dining(r, [0, 0.6], { seats: 4, on: null as never }); return planHouse(drawn(h).spec, OPTIONS).items.length; };
    expect(laid(true)).toBeLessThan(laid(false));
  }, 60_000);

  it('looks after the garden', () => {
    const tree = small(); garden(tree.h).tree('birch', [tree.h.front!.at, 7]);
    expect(faults(tree.h)).toMatch(/before the front door/);
    const bench = small(); garden(bench.h).put('garden-bench', [0, 0]);
    expect(faults(bench.h)).toMatch(/in the house/);
    // A pot stands on the table, not in it, and two pots at one height stand in each other.
    const set = (y: number, twice = false): string => { const { h } = small(), g = garden(h); g.put('outdoor-table', [-6, 9]); g.put('aloe-pot', [-6, 9], 0, { y }); if (twice) g.put('aloe-pot', [-6, 9], 0, { y: y + 0.1 }); return faults(h); };
    expect(set(0.8)).not.toMatch(/stand in each other/); expect(set(0.2)).toMatch(/aloe-pot at -6, 9 and outdoor-table stand in each other/); expect(set(0.8, true)).toMatch(/aloe-pot at -6, 9 and aloe-pot stand in each other/);
    expect(slope({ w: 20, d: 30, street: 'S' }, [-2, -1, 0, 1]).heights.map(([, z, y]) => [z, y]).sort((a, b) => a[0]! - b[0]!)[0]![1]).toBeCloseTo(1, 5);
  });

  it('keeps the height of a window in the gable of a tall room under the roof', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', outline: [[-4, -4, 4, 4]] }), upper = h.storey('l2', { name: 'Under the roof', over: ground, outline: [[-4, -4, 4, 4]], knee: 1 });
    h.roof(upper, { type: 'gable', ridge: 'z', pitch: 50, gableWindow: false });
    ground.room('Living room', [-4, -4, 4, 4], { use: 'living' }).frontDoor('S', end(0.4));
    upper.room('Studio', [-4, -4, 4, 4], { use: 'studio', ceiling: { kind: 'vault', rise: 4 } }).window('S', at(0), { w: 1.8, h: 1.8, sill: 1.6, head: 'round' });
    const glass = planHouse(drawn(h).spec, OPTIONS).glazing.filter((g) => g.center[1] > 4).map((g) => g.height);
    expect(Math.max(...glass)).toBeGreaterThan(1.5);
  });

  it('puts a thing beside another that stands free in the room', () => {
    const { h, east } = small(), chair = east.put('club-chair', [2.5, 0], 0), table = east.beside(chair, 0.1, 'side-table');
    expect(table.p[1]).toBeCloseTo(chair.p[1], 0); expect(Math.abs(table.p[0] - chair.p[0])).toBeGreaterThan(0.5);
    expect(faults(h)).toBe('');
  });

  it('opens no door into the slope of a roof', () => {
    // A roof of 45 degrees begins 0.9 m over this floor, at 3.7 m from the ridge. The store lies where it is lowest, and its door has to open toward the landing.
    const h = home(LOOK), box = [-4, -3.7, 4, 3.7] as const, ground = h.storey('l1', { name: 'Ground floor', outline: [[...box]] }), upper = h.storey('l2', { name: 'Under the roof', over: ground, outline: [[...box]], knee: 0.9, ceiling: 2.5 });
    ground.room('Hall', [...box], { use: 'living' }).frontDoor('S', mid());
    const landing = upper.room('Landing', [-4, -2.6, -1.9, 1.7], { use: 'hall' }), store = upper.room('Linen store', [-4, -3.7, -1.9, -2.6]), north = upper.room('North room', [-1.9, -3.7, 4, 0], { use: 'bed-primary' }), south = upper.room('South room', [-1.9, 0, 4, 3.7], { use: 'bed-kid' }), tub = upper.room('Bath', [-4, 1.7, -1.9, 3.7], { use: 'bath' });
    h.roof(upper, { type: 'gable', ridge: 'x', pitch: 45 });
    landing.door(store, end(0.1), { w: 0.76, h: 1.95 }); landing.door(tub, end(0.1), { w: 0.76 }); landing.door(north, at(-0.6)); landing.door(south, end(0.1));
    const leaves = (planHouse(drawn(h).spec, OPTIONS).leaves ?? []).filter((l) => l.y > 2);
    expect(leaves).toHaveLength(4);
    for (const l of leaves) for (const [, z] of [l.from, l.to]) expect(l.y + 0.9 + 3.7 - Math.abs(z)).toBeGreaterThan(l.y + l.high - 0.1);
  });

  it('names places for the stories of a home', () => {
    const { h, east } = small(), table = east.by('N', mid(), 'sideboard'); companionCore(east, table); east.place('letters', table); east.place('window-corner', east.at(-1, -1), { y: 1.2, seen: 'W' });
    garden(h).place('old-tree', [4, 9], { y: 0.5, seen: 'E' });
    const { spec } = h.done(), answer = planPlace({ kind: 'house', source: spec, options: OPTIONS });
    if (!answer.ok) throw new Error(answer.message);
    expect(storyPlaces(spec as Parameters<typeof storyPlaces>[0], answer.plan).filter((p) => p.named).map((p) => [p.type, p.room])).toEqual([['letters', 'Living room'], ['window-corner', 'Living room'], ['old-tree', null]]);
    // What stands in the garden and carries the id of a life is one as well.
    const site = [...(spec.site ?? []), { type: 'bench', id: 'her-bench', at: [6, 9] }];
    expect(storyPlaces({ ...spec, site } as unknown as Parameters<typeof storyPlaces>[0], answer.plan).find((p) => p.type === 'her-bench')).toMatchObject({ named: true, outdoors: true });
  }, 60_000);

  it('says so when the Core could not be set up', () => {
    const { h, east } = small(), table = east.by('N', mid(), 'sideboard'); companionCore(east, table);
    const { spec } = h.done(), levels = spec.levels.map((l) => ({ ...l, rooms: l.rooms?.map((r) => ({ ...r, items: r.items?.filter((i) => i.type !== 'companion-core') })) }));
    expect(planPlace({ kind: 'house', source: { ...spec, levels }, options: OPTIONS })).toMatchObject({ ok: false, problems: [expect.stringContaining('Companion Core')] });
  }, 60_000);
});

describe('an office made with the kit', () => {
  /** Desks in the west, a table in the east, and behind them a room for the Core and a toilet. */
  function works(): { h: Home; store: Room; room: Room } {
    const h = home({ ...LOOK, office: { headcount: 4, company: 'try-and-sons' } }), ground = h.storey('l1', { name: 'Ground floor', outline: [[-7, -4, 7, 4]], ceiling: 3 });
    const room = ground.room('Desks', [-7, -4, 0, 4], { use: 'workspace' }), talk = ground.room('Meeting room', [0, 0, 7, 4], { use: 'workspace' }), store = ground.room('Back room', [0, -4, 4, 0]), wc = ground.room('Toilet', [4, -4, 7, 0], { use: 'bath' });
    h.roof(ground, { type: 'flat', parapet: 0.3 });
    room.frontDoor('S', end(0.4)); room.outside('N', mid()); room.door(talk, end(0.3)); room.door(store, 0.4); talk.door(wc, end(0.3)); room.windows('W', 3); talk.windows('S', 2);
    const [first] = desks(room, [-4, -0.4], 90, 2), table = meeting(talk, [3.6, 2.2], { seats: 4, w: 1.8 }), rack = coreRack(store, 'N', mid()); bath(wc, { with: ['toilet', 'basin'] });
    room.place('desk', first!); talk.place('table', table); room.place('studio', [-1.2, 2.6]); store.place('server', rack, { y: 1 }); room.place('first-order', [-6.6, 3.4], { y: 1.4, seen: 'E' });
    return { h, store, room };
  }
  it('is built as it is drawn, and stops where its stories do', () => {
    const { h } = works(), design = h.done(), plan = planHouse(design.spec, OPTIONS), office = fromDesign(design);
    expect(plan.problems).toEqual([]);
    expect([(design.spec as { use?: string }).use, plan.items.filter((i) => i.type === 'office-desk').length]).toEqual(['office', 4]);
    expect(office.stops.map((s) => s.id).sort()).toEqual(['desk', 'server', 'studio', 'table']);
    expect(office.spec.places?.map((p) => p.id)).toEqual(['first-order']);
  });
  it('ends its story at the Companion Core, not at the top of the shelf that holds it', () => {
    // Whatever is wrong with a home is kept, so each question gets an office of its own.
    const ends = (y?: number): { h: Home; at: number } => { const { h, store } = works(); h.places.splice(h.places.findIndex((p) => p.id === 'server'), 1); store.place('server', store.things.find((t) => t.item.type === 'rack-shelf')!, y === undefined ? {} : { y }); return { h, at: h.places.at(-1)!.y }; };
    expect(() => ends(1.9).h.done()).toThrow(/the place 'server' is at .* 1\.9 m high, and the Companion Core at/);
    const { h, at: high } = ends(); expect(high).toBeCloseTo((h.core!.y0 + h.core!.y1) / 2, 2); expect(() => h.done()).not.toThrow();
  });
  it('has to have what an office needs', () => {
    const { h, store } = works(); store.window('N', 0.2, { w: 0.6 }); h.places.length = 0;
    for (const what of [/without a window/, /its studio/]) expect(() => h.done()).toThrow(what);
  });
});

describe('the homes designed with it', () => {
  it('have no faults, are built as drawn, and have a Core and a bed for everybody', async () => {
    const designs = await readDesigns();
    expect(designs.has('starter18k')).toBe(true);
    for (const [id, { spec, people, problems }] of designs) {
      const plan = planHouse(spec, OPTIONS), items = spec.levels.flatMap((l) => (l.rooms ?? []).flatMap((r) => r.items ?? []));
      expect(problems, id).toEqual([]); expect(plan.problems, id).toEqual([]);
      expect(plan.anchors.some((a) => a.id === 'core'), id).toBe(true);
      expect(items.filter((i) => /bed$/.test(i.type)).reduce((n, i) => n + (Number(i.w ?? 1.8) > 1.3 && !/single|loft|toddler|house/.test(i.type) ? 2 : /bunk/.test(i.type) ? 2 : 1), 0), id).toBeGreaterThanOrEqual(people.filter((p) => p.age > 2).length);
    }
  }, 240_000);

  it('and the offices, where they are', async () => {
    for (const [id, design] of await readDesigns(undefined, 'office')) { expect(design.problems, id).toEqual([]); expect(planHouse(design.spec, OPTIONS).problems, id).toEqual([]); expect(fromDesign(design).stops, id).toHaveLength(4); }
  }, 240_000);

  it('know which stops of a story they still have a place for', () => {
    const spec = { levels: [{ rooms: [{ items: [{ type: 'sofa', at: [1, 2] }] }] }], places: [{ id: 'letters' }] };
    expect(['core', 'front-door', 'letters', 'sofa@1.2,2,0', 'sofa@4,2,0', 'sofa@1,2,1', 'tent'].map((w) => hasPlace(spec, w))).toEqual([true, true, true, true, false, false, false]);
  });
});
