import { describe, expect, it } from 'vitest';
import { Site } from '../src/navigation/Site';
import { EYE } from '../src/navigation/visitor';
import { cast } from '../src/scene/furniture/parts/c/probe';
import { at, home, mid, type HomeLook, type Storey } from '../src/scene/homes/kit';
import type { House } from '../src/scene/house/context';
import { WALL_OUT } from '../src/scene/house/metric';
import { planHouse } from '../src/scene/house/planHouse';
import { roofsOf } from '../src/scene/house/roofs/model';
import { createGround } from '../src/scene/terrain';
import { holesOf, shellOf } from './support/holes';

const LOOK: HomeLook = { id: 'try', name: 'Try', styleKey: 'cottage', style: 'A home for tests', people: [{ id: 'a', name: 'A', age: 40, does: 'tests', room: 'Living room' }], lot: { w: 30, d: 30, street: 'S', ground: 'lawn' }, palette: { wall: '#ddd9cc', trim: '#ffffff', roof: '#555555', accent: '#a05030', door: '#3a5a4a', interior: '#efe9dc', floor: 'oak', material: 'timber' } } as HomeLook;
type Box = [number, number, number, number];

/** One storey with a wing whose walls are 0.3 higher than those that carry the big roof. */
function winged(main: Box, wing: Box, roof: (ground: Storey) => object, door: 'E' | 'S'): House {
  const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.5, knee: 2.5, outline: [[...main], { box: [...wing], h: 2.8 }] }), room = ground.room('Living room', [...main], { use: 'living', ceiling: { kind: 'vault', rise: 5 } } as never), side = ground.room('Garden room', [...wing], { use: 'living' });
  h.roof([...main], { from: ground, overhang: 0.6, ...roof(ground) } as never); h.roof([...wing], { type: 'flat', overhang: 0.2, from: ground } as never);
  room.frontDoor('W', mid()); room.door(side, mid(), { style: 'cased', w: 1.4 }); room.window('N', at(main[0] + 1.5)); side.window(door, mid(), { w: 1.4 });
  process.env.KIT_DRAFT = '1';
  try { return shellOf(h.done().spec); } finally { delete process.env.KIT_DRAFT; }
}
const holes = (house: House): string[] => holesOf(house).map(({ at: p, size, from }) => `${from}: ${Math.round(size * 1e4)} cm2 at ${p.map((v) => v.toFixed(2)).join()}`);

describe('a wing with walls a little higher than those of the house', () => {
  it('leaves the high side of a lean-to roof whole', () => {
    const house = winged([-8, -4, 3, 4], [3, -1, 7, 3], () => ({ type: 'shed', high: 'E', ridge: 'z', pitch: 12 }), 'E'), [big] = roofsOf(house);
    expect(big!.rising).toEqual([]);
    expect(big!.ends.E).toBe('high');
    expect(holes(house)).toEqual([]);
  });

  it('leaves a gable standing that is as wide as the wing before it', () => {
    const house = winged([-8, -4, 3, 4], [3, -4, 7, 4], () => ({ type: 'gable', ridge: 'x', pitch: 35 }), 'E');
    expect(roofsOf(house)[0]!.ends.E).toBe('gable');
    expect(holes(house)).toEqual([]);
  });

  it('stands before a gable that rises beside it and over it', () => { expect(holes(winged([-8, -4, 3, 4], [3, -1, 7, 4], () => ({ type: 'gable', ridge: 'x', pitch: 35 }), 'E'))).toEqual([]); });

  it('still stops the eaves that would run into its walls', () => {
    const house = winged([-8, -4, 3, 4], [-8, 4, 3, 7], () => ({ type: 'gable', ridge: 'x', pitch: 35 }), 'S');
    expect(roofsOf(house)[0]!.rising).toHaveLength(1);
    expect(roofsOf(house)[0]!.ends.S).toBe('abut');
    expect(holes(house)).toEqual([]);
  });

  it('is cut out of the eaves only where it stands', () => { expect(holes(winged([-8, -4, 3, 4], [-4, 4, 1, 7], () => ({ type: 'gable', ridge: 'x', pitch: 35 }), 'S'))).toEqual([]); });
});

describe('rooms that are open to their roof', () => {
  const built = (h: ReturnType<typeof home>): House => { process.env.KIT_DRAFT = '1'; try { return shellOf(h.done().spec); } finally { delete process.env.KIT_DRAFT; } };

  it('has windows that rise past the top of its wall under the high side of a lean-to', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.6, knee: 2.6, outline: [[-6, -4, 6, 4]] }), room = ground.room('Living room', [-6, -4, 6, 4], { use: 'living', ceiling: { kind: 'vault', rise: 2 } } as never);
    h.roof([-6, -4, 6, 4], { type: 'shed', high: 'N', pitch: 12, overhang: 0.35, from: ground } as never);
    room.frontDoor('S', mid()); for (const x of [-3, 3]) room.window('N', at(x), { w: 1.4, h: 2.3, sill: 0.9 });
    const house = built(h), tall = house.holes.filter((o) => o.run.side === 'N');
    expect(tall.map((o) => o.head.toFixed(2))).toEqual(['3.20', '3.20']);
    expect(holes(house)).toEqual([]);
  });

  it('has a wall over the opening to a room with a lower ceiling', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.4, knee: 2.4, outline: [[-6, -4, 6, 4]] }), high = ground.room('Living room', [-6, -4, 2, 4], { use: 'living', ceiling: { kind: 'vault', rise: 4 } } as never), low = ground.room('Hall', [2, -4, 6, 0], { use: 'hall' }), other = ground.room('Study', [2, 0, 6, 4], { use: 'study', ceiling: { kind: 'vault', rise: 1.6 } } as never);
    h.roof([-6, -4, 6, 4], { type: 'gable', ridge: 'x', pitch: 45, overhang: 0.4, from: ground } as never);
    high.open(low); high.frontDoor('W', mid()); high.door(other, mid()); high.window('S', at(-3)); other.window('S', mid());
    expect(holes(built(h))).toEqual([]);
  });

  it('lie behind a wall that stands back and goes up to both slopes of a valley', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.5, knee: 2.5, outline: [[-8, -4, -2, 4], [-2, -4, 2, 2.5], [2, -4, 8, 4]] }), vault = { ceiling: { kind: 'vault', rise: 2 } }, west = ground.room('Living room', [-8, -4, -2, 4], { use: 'living', ...vault } as never), hall = ground.room('Hall', [-2, -4, 2, 2.5], { use: 'hall', ...vault } as never), east = ground.room('Study', [2, -4, 8, 4], { use: 'study', ...vault } as never);
    for (const [x0, x1, high] of [[-8, 0, 'W'], [0, 8, 'E']] as const) h.roof([x0, -4, x1, 4], { type: 'shed', high, ridge: 'z', pitch: 9, overhang: 1, rake: 1, from: ground } as never);
    hall.frontDoor('S', at(-1)); hall.door(west, mid()); hall.door(east, mid());
    const house = built(h), slopes = roofsOf(house), wall = 2.5 + WALL_OUT, open: string[] = [], t = [...house.b.batches.values()].flatMap(({ positions: p, indices, indexCount }) => [...indices.subarray(0, indexCount)].flatMap((i) => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!]));
    for (let x = -0.45; x < 0.5; x += 0.1) for (let y = 2.4; y < Math.max(...slopes.map((m) => m.under(x, wall) + m.lift)) - 0.015; y += 0.02) if (Math.abs((cast(t, [x, y, wall + 0.9], [0, 0, -1], 3)[0]?.away ?? 9) - 0.9) > 0.03) open.push(`${x.toFixed(2)}, ${y.toFixed(2)}`);
    expect(open).toEqual([]);
  });

  it('is of glass and reaches up to the edge of a thick thatch, under the reed over a window', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.4, knee: 2.4, outline: [[-6, -2, 6, 5], [-1.3, -5.5, 3.4, -2]] }), room = ground.room('Living room', [-6, -2, 6, 5], { use: 'living', ceiling: { kind: 'vault', rise: 4 } } as never), glass = ground.room('Glass room', [-1.3, -5.5, 3.4, -2], { use: 'sunroom', ceiling: { kind: 'glass' } } as never);
    h.roof([-6, -2, 6, 5], { type: 'gable', ridge: 'x', pitch: 50, finish: 'thatch', overhang: 0.42, from: ground, dormers: [{ side: 'N', at: 0.7, w: 3, style: 'eyebrow' }] } as never);
    h.roof([-1.3, -5.5, 3.4, -2], { type: 'glass', ridge: 'z', pitch: 13, ends: { S: 'abut' }, from: ground } as never);
    room.frontDoor('S', mid()); room.door(glass, mid(), { style: 'french', w: 1.6 }); glass.window('N', mid(), { w: 2 }); room.window('W', mid());
    const house = built(h);
    expect(holes(house)).toEqual([]);
    // It ends at the board before the cut thatch.
    expect(Math.max(...roofsOf(house)[1]!.faces.flatMap((f) => f.region.shapes.flatMap((o) => o.outline.map((p) => p[1]))))).toBeCloseTo(-2.237, 2);
  });

  it.each(['gable', 'hip'])('stops whoever walks to the foot of its slope before their eyes are among the rafters, under a %s roof', (type) => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.4, outline: [[-5, -3, 5, 3]] }), loft = h.storey('l2', { name: 'Loft', over: ground, ceiling: 2.4, knee: 0.9, outline: [[-5, -3, 5, 3]] }), room = ground.room('Living room', [-5, -3, 5, 3], { use: 'living' });
    loft.room('Bedroom', [-5, -3, 5, 3], { use: 'bed-main', ceiling: { kind: 'vault', rise: 3 } } as never); h.roof([-5, -3, 5, 3], { type, ridge: 'x', pitch: 45, overhang: 0.4, from: loft } as never); room.frontDoor('S', at(-2));
    process.env.KIT_DRAFT = '1';
    const plan = planHouse(h.done().spec), site = new Site(plan, createGround(plan.ground)), { box: { min, max } } = plan.rooms.find((r) => r.name === 'Bedroom')!, near: string[] = [];
    const over = plan.batches.filter((m) => m.level === 1).flatMap(({ positions: p, indices }) => [...indices].flatMap((i) => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!]));
    delete process.env.KIT_DRAFT;
    let places = 0, least = Infinity;
    for (let x = min[0] + 0.15; x < max[0]; x += 0.15) for (let z = min[2] + 0.15; z < max[2]; z += 0.15) if (site.space.canStand(x, z, min[1])) {
      const free = cast(over, [x, min[1] + EYE - 1, z], [0, 1, 0], 6)[0]!.away - 1;
      places++; least = Math.min(least, free);
      if (free < 0.05) near.push(`${x.toFixed(2)}, ${z.toFixed(2)}: ${free.toFixed(2)}`);
    }
    expect(near).toEqual([]);
    // And no sooner than they have to: two metres and a half between the slopes, and all along the room.
    expect(least).toBeLessThan(0.2); expect(places).toBeGreaterThan(type === 'hip' ? 600 : 1000);
  });

  it('has a large dormer right over the wall that carries the roof, with the room behind it', () => {
    const h = home(LOOK), ground = h.storey('l1', { name: 'Ground floor', ceiling: 2.4, outline: [[-5, -3, 5, 3]] }), loft = h.storey('l2', { name: 'Loft', over: ground, ceiling: 2.4, knee: 0.9, outline: [[-5, -3, 5, 3]] }), room = ground.room('Living room', [-5, -3, 5, 3], { use: 'living' }), up = loft.room('Bedroom', [-5, -3, 5, 3], { use: 'bed-main', ceiling: { kind: 'vault', rise: 3 } } as never);
    h.roof([-5, -3, 5, 3], { type: 'gable', ridge: 'x', pitch: 50, finish: 'thatch', overhang: 0.42, from: loft, dormers: [{ side: 'S', at: 0.4, w: 1.7, h: 1, style: 'eyebrow' }] } as never);
    room.frontDoor('S', at(-2)); up.window('W', mid());
    const house = built(h), [over] = roofsOf(house)[0]!.placed.dormers;
    expect(over!.front).toBeCloseTo(0.05, 3); expect(over!.room?.name).toBe('Bedroom');
    expect(holes(house)).toEqual([]);
  });
});
