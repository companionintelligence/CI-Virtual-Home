import { opening, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec, Stairs } from '../../../src/scene/house/types';
import { rooms } from './kit';

const STONE = '#b3a78f', SLATE = '#565b60', GREEN = '#55695a', CREAM = '#efe8d8';
const sash = { frame: '#efe9dc', grid: '2x2', surround: { kind: 'stone', color: '#c9bfa9', w: 0.16 } } as const;
const { bed, living, kitchen, bath, plain } = rooms({ style: 'farmhouse', wood: '#8a6844', fabric: '#8c8270', accent: GREEN, wall: CREAM, floor: 'oak', tone: '#ab8558' });
const stairs = { type: 'colonial', at: [-0.52, -0.8], rot: 180, to: 'upper', w: 0.95, riser: 'closed', treadWood: 'oak', autoVoid: true } satisfies Stairs;

/** A stone farmhouse on a hillside that people have made level by hand, one dry wall after the other: a yard before the house, a kitchen garden above it and an orchard below. */
export const farmhouse: HouseSpec = {
  id: 'slope-farmhouse', name: 'Farmhouse among walls', author: 'Companion Intelligence', styleKey: 'farmhouse',
  lot: {
    w: 40, d: 44, ground: 'meadow', context: 'rural', street: 'S',
    land: {
      heights: [[-20, -22, 4], [20, -22, 2.4], [-20, -8, 1.6], [20, -8, 0.6], [-20, 6, -0.6], [20, 6, -1.4], [-20, 22, -2.2], [20, 22, -2.7]], uneven: 0.2,
      pads: [
        { rect: { x: -8, z: 12, w: 13, d: 5 }, y: -1.9, wall: { kind: 'dry-stone', color: '#a0968a' } },
        { rect: { x: -10, z: -16.6, w: 17, d: 6.6 }, y: 1.75, wall: { kind: 'dry-stone', color: '#a0968a' } },
        { rect: { x: -10, z: -9.4, w: 22, d: 18.4 }, y: -0.12, wall: { kind: 'dry-stone', color: '#a0968a', over: 0.45 } },
      ],
      street: { y: -2.45 },
    },
  },
  palette: { wall: STONE, trim: '#efe9dc', roof: SLATE, accent: GREEN, material: 'stone', door: GREEN, interior: CREAM, keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [
    {
      id: 'ground', name: 'Ground Floor', y: 0, height: 3.22, floor: 'oak', footprint: [{ x: -6, z: -6, w: 12, d: 7, material: 'stone', color: STONE }],
      openings: [opening('S', 0, 'door', 1.05, 2.4, 0, { style: 'entry', leaf: 'single', color: GREEN, id: 'front', surround: { kind: 'stone', color: '#c9bfa9', w: 0.2 } }), ...[-4.2, -2.1, 2.1, 4.2].map((x) => opening('S', x, 'window', 1.05, 1.6, 0.85, sash)), opening('N', -3.8, 'window', 1.2, 1.3, 1, sash), opening('N', 3.4, 'door', 0.95, 2.4, 0, { leaf: 'glazed', color: GREEN }), opening('W', -2.4, 'window', 1.05, 1.6, 0.85, sash), opening('E', -1, 'window', 1.05, 1.6, 0.85, sash)],
      partitions: [wallZ(-1.1, -6, 1, [[-0.2, 0.95]]), wallZ(1.1, -6, 1, [[-0.2, 0.95]])],
      stairs, rooms: [living('01', 'Sitting Room', [-6, -6, -1.1, 1], 'S'), plain('02', 'Hall', [-1.1, -6, 1.1, 1], 'foyer', true), kitchen('03', 'Kitchen', [1.1, -6, 6, 1], 'E', -5.2, [3.1, -1.6], 6, 90)],
    },
    {
      id: 'upper', name: 'Upper Floor', y: 3.22, height: 3, floor: 'oak', footprint: [{ x: -6, z: -6, w: 12, d: 7, material: 'stone', color: STONE }],
      openings: [...[-4.2, 0, 4.2].map((x) => opening('S', x, 'window', 1.05, 1.5, 0.75, sash)), opening('N', -3.8, 'window', 1.05, 1.5, 0.75, sash), opening('N', 3.6, 'window', 1.05, 1.5, 0.75, sash)],
      partitions: [wallZ(-1.1, -6, 1, [[0.3, 0.92]]), wallZ(1.1, -6, 1, [[0.3, 0.92], [-3.4, 0.92]]), wallX(-2.6, 1.1, 6)],
      rooms: [bed('04', 'West Bedroom', [-6, -6, -1.1, 1], 'W'), plain('05', 'Landing', [-1.1, -6, 1.1, 1]), bath('06', 'Bathroom', [1.1, -6, 6, -2.6]), bed('07', 'East Bedroom', [1.1, -2.6, 6, 1], 'E')],
    },
  ],
  roofs: [{ over: { x: -6, z: -6, w: 12, d: 7 }, y: 6.22, type: 'gable', ridge: 'x', pitch: 38, overhang: 0.25, finish: 'slate', color: SLATE, trim: '#efe9dc', gutters: true, chimney: { at: [-5.4, -2.5] } }],
  features: [],
  site: [
    { type: 'path', path: [[0, 1.4], [0, 8.8]], w: 1.5, surface: 'flagstone', color: '#aba294' }, { type: 'steps', from: [0, 12.8], to: [0, 8.6], w: 1.6, style: 'stone' }, { type: 'path', path: [[0, 12.8], [0, 15.8]], w: 1.4, surface: 'flagstone', color: '#aba294' }, { type: 'steps', from: [0, 18.8], to: [0, 16.4], w: 1.5, style: 'stone' }, { type: 'path', path: [[0, 18.9], [0, 22]], w: 1.4, surface: 'flagstone', color: '#aba294' },
    { type: 'driveway', at: [9.4, 13.3], w: 3.2, d: 17.4, surface: 'gravel', color: '#b0a48e' }, { type: 'car', at: [9.4, 6.6], rot: 180, color: '#4f6258' }, { type: 'patio', at: [-6.8, 4.8], w: 4.6, d: 4, surface: 'flagstone', color: '#aba294' }, { type: 'picnic-table', at: [-6.8, 4.8], rot: 90 },
    { type: 'steps', from: [3.4, -8], to: [3.4, -11.4], w: 1.3, style: 'stone' }, { type: 'garden-beds', at: [-4, -13.2], w: 8, d: 3.4 }, { type: 'greenhouse', at: [4.4, -14.2], w: 3.4, d: 2.3 },
    ...[-6.4, -3.2, 2.6].map((x) => ({ type: 'tree', at: [x, 14.4] as [number, number], species: 'cherry', h: 3.8 })), { type: 'tree', at: [15.6, 4], species: 'broad', h: 10 }, { type: 'tree', at: [-15, -2], species: 'broad', h: 9 }, { type: 'tree', at: [-14, 14], species: 'maple', h: 7 }, { type: 'tree', at: [13.6, -16], species: 'birch', h: 8 },
    { type: 'path', path: [[-7.4, -7.2], [5.2, -7.2]], w: 1.4, surface: 'flagstone', color: '#aba294' }, { type: 'planting', kind: 'border', along: [[-9.6, -8.9], [2.2, -8.9]], side: 'both', depth: 0.9, mix: 'woodland' },
    { type: 'planting', kind: 'foundation', along: [[-5.8, 1.4], [-1.2, 1.4]], depth: 0.9, mix: 'cottage' }, { type: 'planting', kind: 'foundation', along: [[1.2, 1.4], [5.8, 1.4]], depth: 0.9, mix: 'cottage' }, { type: 'planting', kind: 'border', along: [[-9.4, 8.2], [-1.4, 8.2]], side: 'left', depth: 1.1, mix: 'cottage' },
    { type: 'fence', path: [[-19, 21], [-19, -21], [19, -21], [19, 21]], style: 'post-rail', h: 1.1, color: '#8d7a60' }, { type: 'wall-low', path: [[-17, 20.6], [-1.6, 20.6]], h: 0.8, surface: 'stone', color: STONE },
  ] as HouseSpec['site'],
  entry: { level: 'ground', side: 'S', at: 0 }, hero: { level: 'ground', at: [-5.6, -4.8], rot: 90 },
};
