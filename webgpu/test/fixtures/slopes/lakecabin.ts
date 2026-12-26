import { opening, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec } from '../../../src/scene/house/types';
import { rooms } from './kit';

const CEDAR = '#7d5a3c', PINE = '#c79f6e', IRON = '#3a3d3d', RED = '#8c3b2c';
const frame = { frame: IRON, grid: 'none' } as const;
const { bed, living, kitchen, bath, plain } = rooms({ style: 'craftsman', wood: '#9c6f45', fabric: '#6b6f5c', accent: RED, wall: '#ead9bd', floor: 'honey-oak', tone: PINE });

/**
 * A cabin over the shore of a lake: the back stands on the bank, the front on posts among the trees, so that the ground, the roots and the rain
 * stay as they were. One walks in level from the hill side, over a short bridge, and down to a landing by the water.
 */
export const lakecabin: HouseSpec = {
  id: 'slope-lakecabin', name: 'Cabin on posts over a lake', author: 'Companion Intelligence', styleKey: 'craftsman',
  lot: {
    w: 34, d: 44, ground: 'forest', context: 'forest', street: 'N', water: { y: -5.6 },
    land: {
      heights: [[-17, -22, 1.4], [17, -22, 1.1], [-17, -9, 0], [17, -9, -0.3], [-17, 0, -2.2], [17, 0, -2.6], [-17, 10, -4.6], [17, 10, -4.9], [-17, 16, -5.5], [17, 16, -5.6], [0, 22, -7]], uneven: 0.3,
      mounds: [{ at: [10, -4], r: 4, h: 0.8 }], pads: [{ rect: { x: -3, z: -12.4, w: 6, d: 3.4 }, y: -0.12, soft: 2 }],
      country: { kind: 'lakeside', opens: 180, drop: 5.6 },
    },
  },
  palette: { wall: CEDAR, trim: '#4d3a2a', roof: '#4a4f4c', accent: RED, material: 'timber', door: RED, interior: '#ead9bd', keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [{
    id: 'main', name: 'Cabin', y: 0, height: 3, floor: 'honey-oak', stands: 'posts', footprint: [{ x: -5.2, z: -7, w: 10.4, d: 8.2, material: 'board-and-batten', color: CEDAR }],
    openings: [
      opening('N', -0.6, 'door', 1, 2.4, 0, { style: 'entry', leaf: 'single', color: RED, id: 'front', lantern: true }), opening('N', -3.6, 'window', 0.9, 0.9, 1.5, frame), opening('N', 3, 'window', 1.6, 1.2, 1.2, frame), opening('W', -4.6, 'window', 1.3, 1.3, 1, frame), opening('W', -0.8, 'window', 1.5, 1.8, 0.6, frame),
      opening('E', -4.8, 'window', 1.2, 1.2, 1.2, frame), opening('E', -0.8, 'window', 1.5, 1.8, 0.6, frame), opening('S', -2.4, 'slider', 4, 2.4, 0, frame), opening('S', 3, 'window', 2.4, 1.9, 0.5, frame),
    ],
    partitions: [wallX(-2.8, -5.2, 5.2, [[-3.4, 0.92], [-0.6, 1.1]]), wallZ(-1.8, -7, -2.8), wallZ(0.8, -7, -2.8, [[-4.4, 0.92]])],
    rooms: [bed('01', 'Bedroom', [-5.2, -7, -1.8, -2.8], 'W'), plain('02', 'Entry', [-1.8, -7, 0.8, -2.8], 'foyer'), bath('03', 'Bathroom', [0.8, -7, 5.2, -2.8]), living('04', 'Lake Room', [-5.2, -2.8, 1, 1.2], 'S'), kitchen('05', 'Kitchen', [1, -2.8, 5.2, 1.2], 'E', -2.74)],
  }],
  roofs: [{ over: { x: -5.2, z: -7, w: 10.4, d: 8.2 }, y: 3, type: 'gable', ridge: 'z', pitch: 33, overhang: 0.6, finish: 'seam', color: '#4a4f4c', trim: '#4d3a2a', gutters: true, gableGlass: ['S'] }],
  features: [],
  site: [
    { type: 'deck', at: [0, 2.8], w: 10.4, d: 3, y: -0.12, color: '#8d6a48', rails: 'all', railStyle: 'timber' }, { type: 'deck', at: [-0.6, -8.2], w: 1.8, d: 2.2, y: -0.08, color: '#8d6a48', rails: ['E', 'W'], railStyle: 'timber' },
    { type: 'garden-bench', at: [-3.2, 2.2], rot: 0, y: -0.12 }, { type: 'path', path: [[-0.6, -9.6], [-0.6, -14], [2.4, -22]], w: 1.2, surface: 'gravel', smooth: true, color: '#a39682' },
    { type: 'path', path: [[-3, -10.4], [-8.4, -8.6], [-9.2, -2], [-7.6, 4], [-2.8, 10], [-1.2, 14.7]], w: 1.1, surface: 'gravel', smooth: true, color: '#a39682' }, { type: 'deck', at: [-1.2, 17.8], w: 2.4, d: 5.6, y: -5.28, color: '#8d6a48', rails: 'none' }, { type: 'firepit', at: [6.4, 7.4] },
    ...([[-12, -14, 'conical', 12], [-14, -4, 'conical', 13], [-13.4, 6, 'birch', 9], [12.4, -13, 'conical', 13], [14, 2, 'conical', 11], [11.6, 8, 'birch', 8], [-7.6, -16, 'birch', 8], [7.6, -18, 'conical', 10], [8.2, 1.6, 'birch', 9]] as const).map(([x, z, species, h]) => ({ type: 'tree', at: [x, z] as [number, number], species, h })),
    ...([[7.8, 5, 0.9], [8.8, 4.4, 0.5], [-6.4, 8, 0.7], [-5.4, 8.8, 0.4], [3.4, 9, 0.8], [-10.6, 0.4, 0.8], [9.6, -3, 0.9]] as const).map(([x, z, r]) => ({ type: 'rock', at: [x, z] as [number, number], r })),
    { type: 'planting', kind: 'border', along: [[-11, -9], [-10.6, 2]], side: 'both', depth: 1.4, mix: 'woodland' }, { type: 'planting', kind: 'border', along: [[4.4, 5.6], [-4.4, 5.8]], side: 'both', depth: 1.6, mix: 'woodland' },
  ],
  entry: { level: 'main', side: 'N', at: -0.6 }, hero: { level: 'main', at: [-4.7, -2.3], rot: 90 },
};
