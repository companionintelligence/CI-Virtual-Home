import { opening, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec } from '../../../src/scene/house/types';
import { rooms } from './kit';

const LIME = '#e6dcc8', TILE = '#a8623f', BLUE = '#4f6d74', STONE = '#b5a78e';
const frame = { frame: '#6d5a45', grid: 'none' } as const;
const { bed, living, kitchen, bath, plain } = rooms({ style: 'mediterranean', wood: '#9a7046', fabric: '#8d8670', accent: BLUE, wall: '#f2ebdd', floor: 'terracotta', tone: '#b98460' });

/**
 * A long house across the fall of a hill, one room deep, so that every room looks over three terraces: one to sit on, one with the pool, whose far
 * edge spills over the wall, and an orchard. Stairs lead down one side.
 */
export const longhouse: HouseSpec = {
  id: 'slope-longhouse', name: 'Long house over three terraces', author: 'Companion Intelligence', styleKey: 'mediterranean',
  lot: {
    w: 34, d: 44, ground: 'meadow', context: 'rural', street: 'N',
    land: {
      heights: [[-17, -22, 1.2], [17, -22, 0.9], [-17, -8, 0], [17, -8, -0.1], [-17, 4, -1.5], [17, 4, -1.7], [-17, 22, -5.4], [17, 22, -5.9]], uneven: 0.12,
      pads: [
        { rect: { x: -13, z: -10.4, w: 26, d: 9 }, y: -0.14, soft: 2.5 },
        { rect: { x: -11.5, z: 11.6, w: 23, d: 5.6 }, y: -4.2, wall: { kind: 'dry-stone' } },
        { rect: { x: -11.5, z: 4.2, w: 23, d: 7.1 }, y: -2.1, wall: { kind: 'dry-stone' } },
        { rect: { x: -11.5, z: -2, w: 23, d: 5.9 }, y: -0.14, wall: { kind: 'dry-stone', rail: 'metal' } },
      ],
    },
  },
  palette: { wall: LIME, trim: '#8a7355', roof: TILE, accent: BLUE, material: 'stucco', door: BLUE, interior: '#f2ebdd', keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [{
    id: 'main', name: 'House', y: 0, height: 3.1, floor: 'terracotta', footprint: [{ x: -11, z: -7.4, w: 22, d: 5.4, material: 'stucco', color: LIME }],
    openings: [
      opening('N', 0.6, 'door', 1.1, 2.4, 0, { style: 'entry', leaf: 'single', color: BLUE, id: 'front' }), opening('N', -8, 'window', 1, 1.1, 1.3, frame), opening('N', -4.4, 'window', 0.8, 0.7, 1.7, frame), opening('N', 5, 'window', 1.4, 1.1, 1.3, frame), opening('N', 9.2, 'window', 1, 1.1, 1.3, frame),
      opening('S', -8.4, 'slider', 2.4, 2.4, 0, frame), opening('S', -4.4, 'window', 1.2, 1.6, 0.8, frame), opening('S', -0.6, 'slider', 3.2, 2.4, 0, frame), opening('S', 4, 'slider', 2.8, 2.4, 0, frame), opening('S', 8.8, 'slider', 2.2, 2.4, 0, frame), opening('W', -4.6, 'window', 1.2, 1.4, 0.95, frame), opening('E', -4.6, 'window', 1.2, 1.4, 0.95, frame),
    ],
    partitions: [wallX(-3.7, -6, -2.8, [[-4.4, 0.8]]), wallZ(-6, -7.4, -2, [[-2.8, 0.92]]), wallZ(-2.8, -7.4, -2, [[-2.8, 0.92]]), wallZ(2, -7.4, -2, [[-4, 1.6]], { doorStyle: 'cased' }), wallZ(6.6, -7.4, -2, [[-2.8, 0.92]])],
    rooms: [bed('01', 'West Bedroom', [-11, -7.4, -6, -2], 'N'), bath('02', 'Bathroom', [-6, -7.4, -2.8, -3.7]), plain('06', 'Passage', [-6, -3.7, -2.8, -2]), living('03', 'Hall and Living Room', [-2.8, -7.4, 2, -2], 'S', [0.3, -3.9]), kitchen('04', 'Kitchen', [2, -7.4, 6.6, -2], 'N', 2.3, [4.4, -3.8], 6), bed('05', 'East Bedroom', [6.6, -7.4, 11, -2], 'N')],
  }],
  roofs: [{ over: { x: -11, z: -7.4, w: 22, d: 5.4 }, y: 3.1, type: 'gable', ridge: 'x', pitch: 20, overhang: 0.35, finish: 'tile', color: TILE, trim: '#8a7355', gutters: true }],
  features: [],
  site: [
    { type: 'patio', at: [0, 0.5], w: 21, d: 4.6, surface: 'terracotta', color: '#b98460' }, { type: 'pergola', at: [4.4, 0.4], w: 6, d: 3.6, style: 'timber', climber: 'wisteria' }, { type: 'outdoor-table', at: [4.4, 0.4], w: 2.2 }, { type: 'outdoor-sofa', at: [-3, -0.6], rot: 0 },
    { type: 'pool', at: [0.6, 9.5], w: 11, d: 3.6, shape: 'rect', depth: 1.4, spill: 'S', coping: { w: 0.4, color: '#cfc3ac' }, tile: '#6f9ea3' }, { type: 'sun-lounger', at: [-7.4, 8.6], rot: 0 }, { type: 'sun-lounger', at: [-9, 8.6], rot: 0 },
    { type: 'steps', from: [9.4, 6.9], to: [9.4, 3.4], w: 1.5, style: 'stone' }, { type: 'steps', from: [9.4, 14.6], to: [9.4, 11], w: 1.5, style: 'stone' }, { type: 'steps', from: [-6, 21], to: [-6, 16.8], w: 1.3, style: 'stone' },
    ...[-9, -5, -1, 3, 6.6].map((x) => ({ type: 'tree', at: [x, 14.4] as [number, number], species: 'olive', h: 3.4 })), { type: 'planting', kind: 'border', along: [[-11, 5], [7.8, 5]], side: 'right', depth: 0.9, mix: 'mediterranean' }, { type: 'planting', kind: 'border', along: [[-11, 12.4], [7.8, 12.4]], side: 'right', depth: 0.8, mix: 'mediterranean' },
    { type: 'path', path: [[0.6, -8], [0.6, -22]], w: 1.5, surface: 'gravel', color: '#c2b291' }, { type: 'driveway', at: [9.2, -15.4], w: 3.4, d: 13, surface: 'gravel', color: '#c2b291' }, { type: 'car', at: [9.2, -11.6], rot: 0, color: '#d8d4c8' },
    { type: 'tree', at: [-13.6, 6], species: 'columnar', h: 7 }, { type: 'tree', at: [-13.8, 9.4], species: 'columnar', h: 6.2 }, { type: 'tree', at: [13.8, 2], species: 'columnar', h: 7.4 }, { type: 'tree', at: [-7, -14], species: 'broad', h: 8 }, { type: 'tree', at: [14, -17], species: 'cherry', h: 4.8 },
    { type: 'wall-low', path: [[-16.4, -21], [-16.4, 20]], h: 0.8, surface: 'stone', color: STONE }, { type: 'rock', at: [12.8, 18.5], r: 0.8 }, { type: 'rock', at: [13.8, 17.8], r: 0.5 },
  ] as HouseSpec['site'],
  entry: { level: 'main', side: 'N', at: 0.6 }, hero: { level: 'main', at: [-2.4, -4.8], rot: 90 },
};
