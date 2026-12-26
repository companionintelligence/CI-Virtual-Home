import type { HouseSpec, Partition, Room, RoomItem } from '../../src/scene/house/types';

/** Metres from west to east and from north to south: west, north, east, south. */
export type Box = readonly [number, number, number, number];
export const boundsOf = ([x0, z0, x1, z1]: Box): { x: number; z: number; w: number; d: number } => ({ x: x0, z: z0, w: x1 - x0, d: z1 - z0 });
export const room = (name: string, box: Box, program: NonNullable<Room['program']>, items: RoomItem[], more: Partial<Room> = {}): Room => ({ name, program, bounds: boundsOf(box), floor: { kind: 'oak' }, walls: { kind: 'paint', color: '#ece6da' }, items, ...more } as Room);
export const put = (type: string, x: number, z: number, rot = 0, more: Record<string, unknown> = {}): RoomItem => ({ type, at: [x, z], rot, ...more } as RoomItem);
/** A wall with a door `door` metres from its start. */
export const wall = (from: [number, number], to: [number, number], door: number | null = null, more: Partial<Partition> = {}): Partition => ({ from, to, door, ...(door !== null && { doorW: 0.85, doorStyle: 'single' }), ...more } as Partition);
const window = (side: 'N' | 'E' | 'S' | 'W', at: number, w = 1.6, sill = 0.95): Record<string, unknown> => ({ side, at, type: 'window', w, h: 2.3 - sill, sill });

export const HOUSEHOLD = { members: [
  { name: 'Ada', age: 41, role: 'parent', work: 'freelance editor', room: 'Study' }, { name: 'Ben', age: 43, role: 'parent', work: 'nurse at the hospital' }, { name: 'Cleo', age: 9, role: 'child', work: 'primary school' },
] };

/**
 * A small home without a fault that the rules know of, for a couple who have a child and of whom one works at home. The street is in the
 * north and the garden in the south. The tests break one thing of it at a time.
 */
export const soundHome = (): HouseSpec => ({
  id: 'sound-home', name: 'Sound Home', lot: { w: 34, d: 36, ground: 'lawn', context: 'forest', street: 'N', land: { heights: [[-17, -18, 0.5], [17, -18, 0.6], [0, 18, -1]], uneven: 0.05, pads: [{ rect: { x: -13, z: -7, w: 23, d: 13 }, y: 0, blend: 3 }] } },
  palette: { wall: '#e8e2d4', trim: '#f4f1ea', roof: '#4a4640', accent: '#7d8f86', interior: '#ece6da', material: 'stucco', door: '#30433c' },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0.2, height: 3, floor: 'oak', footprint: [boundsOf([-8, -4.5, 8, 4.5])],
    openings: [
      { side: 'N', at: -0.15, type: 'door', style: 'entry', w: 1, h: 2.2, id: 'front', canopy: { kind: 'flat', depth: 1.2, w: 2.2 } },
      window('N', -5.6), window('N', -3), window('N', 3.8), window('N', 6.6), { side: 'N', at: 0.8, type: 'glass', w: 0.5, h: 2.2 },
      window('W', 2), { side: 'W', at: -1.6, type: 'slider', w: 1.8, h: 2.2 }, window('E', 2.6),
      window('S', -5.6, 2.6, 0.3), window('S', -3, 1.6), window('S', 0.2), window('S', 2.95, 0.8, 1.2), window('S', 6, 2.6, 0.3),
    ],
    partitions: [
      wall([-8, -0.3], [-1.5, -0.3], 5, { doorW: 1.2, doorStyle: 'cased' }), wall([-1.5, -4.5], [-1.5, 4.5], 2.2, { doors: [{ at: 4.75, w: 0.85 }] } as Partial<Partition>), wall([1.2, -4.5], [1.2, -0.5], 1.1),
      wall([-1.5, 0.7], [8, 0.7], 2.1, { doors: [{ at: 4.5, w: 0.85 }, { at: 6.4, w: 0.85 }, { at: 8.95, w: 0.85 }] } as Partial<Partition>), wall([1.2, -0.5], [8, -0.5], 0.6, { doors: [{ at: 2, w: 0.85 }, { at: 4.5, w: 0.85 }] } as Partial<Partition>),
      wall([1.2, -2.3], [2.4, -2.3]), wall([2.4, -4.5], [2.4, -0.5]), wall([5.2, -4.5], [5.2, -0.5]), wall([6.3, -0.5], [6.3, 0.7]), wall([1.9, 0.7], [1.9, 4.5]), wall([4, 0.7], [4, 4.5]),
    ],
    rooms: [
      room('Entry Hall', [-1.5, -4.5, 1.2, 0.7], 'foyer', [put('wall-hooks', -1.4, -3.2, 90), put('bench', -1.25, -3.2, 90, { w: 1 }), put('table-lamp', 0.9, 0.3)]),
      room('Living Room', [-8, -0.3, -1.5, 4.5], 'living', [
        put('sofa', -5.4, 0.25, 0, { w: 2.2 }), put('coffee-table', -5.4, 1.5, 0, { w: 1.1, d: 0.6 }), put('lounge-chair', -7.1, 1.6, 90), put('lounge-chair', -3.8, 1.7, 270), put('floor-lamp', -6.9, 0.2), put('patterned-rug', -5.4, 1.5, 0, { w: 3, d: 2 }),
        put('upright-piano', -1.95, 3.2, 270), put('daybed', -5.6, 3.6, 180, { w: 1.9 }), put('bookshelf', -7.75, 3.6, 90, { w: 1 }), put('chess-set', -5.4, 1.5, 0, { y: 0.45 }), put('record-player', -2.2, 1.6, 270),
      ], { ceiling: { kind: 'vault' } }),
      room('Kitchen', [-8, -4.5, -1.5, -0.3], 'kitchen-dining', [
        put('fridge', -7.45, -4.1), put('sink-run', -5.8, -4.15, 0, { w: 2.2 }), put('range', -4.3, -4.15), put('counter-run', -2.75, -4.15, 0, { w: 2.2 }),
        put('dining-table', -5.7, -1.65, 0, { w: 1.7, d: 0.9 }), put('dining-chair', -6.2, -1, 180), put('dining-chair', -5.3, -1, 180), put('dining-chair', -6.2, -2.3), put('dining-chair', -5.3, -2.3), put('dining-chair', -4.55, -1.65, 270), put('open-book', -5.7, -1.65, 0, { y: 0.76 }),
      ]),
      room('Coats', [1.2, -4.5, 2.4, -2.3], 'hall', [put('wardrobe', 1.8, -4.1, 0, { w: 1 })]),
      room('Guest Toilet', [1.2, -2.3, 2.4, -0.5], 'powder', [put('toilet', 2.05, -1.9, 0), put('pedestal-sink', 1.45, -1.5, 90)]),
      room('Study', [2.4, -4.5, 5.2, -0.5], 'study', [put('bookshelf', 4.9, -1.6, 270, { w: 1 }), put('club-chair', 2.9, -1.4, 90), put('easel', 4.8, -3.9, 0), put('floor-lamp', 2.7, -2.2)]),
      room('Laundry and Store', [5.2, -4.5, 8, -0.5], 'laundry', [put('washing-machine', 7.65, -3.8, 270), put('dryer', 7.65, -3.1, 270), put('steel-shelving', 7.7, -1.8, 270, { w: 1.2 }), put('laundry-basket', 5.6, -3.9)]),
      room('Corridor', [1.2, -0.5, 6.3, 0.7], 'hall', [put('wall-art', 3.6, 0.65, 180, { y: 1.5 }), put('plant-stand', 6.05, 0.45)]),
      room('Clothes Closet', [6.3, -0.5, 8, 0.7], 'hall', [put('wardrobe', 6.65, 0.1, 90, { w: 1.1 })]),
      room("Cleo's Room", [-1.5, 0.7, 1.9, 4.5], 'bed-kid', [put('single-bed', -0.9, 3.4, 180, { w: 0.95 }), put('kids-desk', 1.2, 4, 180), put('wardrobe', 1.55, 2.2, 270, { w: 1 }), put('small-toy', 0.4, 2.2), put('telescope', -1.1, 1.5), put('table-lamp', 1.2, 4, 0, { y: 0.74 })]),
      room('Bathroom', [1.9, 0.7, 4, 4.5], 'bath', [put('bathtub', 2.9, 4, 0, { w: 1.7 }), put('toilet', 3.65, 2.4, 270), put('vanity-sink', 2.2, 2.5, 90)]),
      room('Bedroom', [4, 0.7, 8, 4.5], 'bed-primary', [put('platform-bed', 5.1, 2.7, 90, { w: 1.6 }), put('nightstand', 4.3, 1.55, 90), put('nightstand', 4.3, 3.85, 90), put('table-lamp', 4.3, 1.55, 90, { y: 0.55 }), put('open-book', 4.3, 3.85, 90, { y: 0.55 }), put('guitar-stand', 7.5, 4, 225), put('club-chair', 7.4, 2.9, 270), put('dresser', 7.7, 1.8, 270, { w: 0.9 })]),
    ],
  }],
  roofs: [{ over: boundsOf([-8, -4.5, 8, 4.5]), y: 3.2, type: 'gable', ridge: 'x', pitch: 28, overhang: 0.5 }],
  entry: { level: 'l1', side: 'N', at: -0.15 },
  hero: { level: 'l1', at: [3.8, -3.7], surface: 'desk' },
  site: [
    { type: 'path', path: [[-0.15, -5.2], [-0.15, -18]], w: 1.4, surface: 'stone' }, { type: 'driveway', at: [11.5, -11], w: 3.2, d: 14 }, { type: 'carport', at: [11.5, -7], w: 3.4, d: 5.4 },
    { type: 'patio', at: [-10.4, -1.5], w: 4.4, d: 5 }, { type: 'patio-set', at: [-10.6, -1.5] }, { type: 'bench', at: [3, 9], rot: 180 }, { type: 'garden-beds', at: [9, 9], w: 4, d: 3 }, { type: 'fire-pit', at: [-6, 11] },
    { type: 'hedge', path: [[-16, -16], [-16, 16]], h: 1.2 }, { type: 'tree', at: [-12, 13], species: 'oval', h: 7 }, { type: 'tree', at: [12, 14], species: 'cherry', h: 5 },
  ],
} as unknown as HouseSpec);

/** Two storeys over each other: the hall with the stair in the west, two rooms beside it on each floor. For what only a stair can show. */
export const soundHouse = (): HouseSpec => {
  const outline = [boundsOf([-4, -3.5, 4, 3.5])], openings = (more: Record<string, unknown>[]): unknown[] => [...more, window('N', 1), window('S', 0), window('S', 2.6), window('E', 1.8), window('E', -1.8)];
  const walls = (doors: Partial<Partition>): Partition[] => [wall([-1.4, -3.5], [-1.4, 3.5], 2.9, doors), wall([-1.4, 0], [4, 0])];
  const both = { doors: [{ at: 4.1, w: 0.85 }] } as Partial<Partition>;
  return { ...soundHome(), id: 'sound-house', name: 'Sound House', hero: { level: 'l1', at: [3.2, 2.9], surface: 'desk' },
    levels: [
      { id: 'l1', name: 'Ground floor', y: 0.2, height: 3, floor: 'oak', footprint: outline, stairs: [{ type: 'timber', at: [-3.4, 2.4], rot: 180, to: 'l2', w: 0.95, run: 3.8, autoVoid: true }], partitions: walls(both),
        openings: openings([{ side: 'N', at: -1.95, type: 'door', style: 'entry', w: 0.95, h: 2.2, id: 'front', canopy: { kind: 'flat', depth: 1.2, w: 2 } }]),
        rooms: [room('Hall', [-4, -3.5, -1.4, 3.5], 'foyer', [put('wall-hooks', -1.5, -2, 270)]), room('Kitchen', [-1.4, -3.5, 4, 0], 'kitchen', [put('sink-run', 1, -3.15, 0, { w: 1.8 }), put('toilet', 3.6, -0.6, 270)]), room('Living Room', [-1.4, 0, 4, 3.5], 'living', [put('sofa', 1, 0.6, 0, { w: 2 })])] },
      { id: 'l2', name: 'Upper floor', y: 3.4, height: 2.9, floor: 'oak', footprint: outline, partitions: walls(both), openings: openings([window('N', -1.95)]),
        rooms: [room('Landing', [-4, -3.5, -1.4, 3.5], 'hall', []), room('Bathroom', [-1.4, -3.5, 4, 0], 'bath', [put('bathtub', 1, -3, 0, { w: 1.7 }), put('toilet', 3.6, -1, 270)]), room('Bedroom', [-1.4, 0, 4, 3.5], 'bed-primary', [put('platform-bed', 1, 2.3, 180, { w: 1.6 }), put('single-bed', 3.4, 1.4, 180, { w: 0.9 })])] },
    ],
    roofs: [{ over: outline[0], y: 6.3, type: 'gable', ridge: 'x', pitch: 28, overhang: 0.5 }], entry: { level: 'l1', side: 'N', at: -1.95 },
  } as unknown as HouseSpec;
};
