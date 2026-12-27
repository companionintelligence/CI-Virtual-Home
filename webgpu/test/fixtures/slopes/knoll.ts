import { opening, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec } from '../../../src/scene/house/types';
import { rooms } from './kit';

const OAK = '#b48a5a', BONE = '#ddd6c6', BLACK = '#2e3133', SAGE = '#7d8a6d';
const frame = { frame: BLACK, grid: 'none' } as const;
const { bed, living, kitchen, bath } = rooms({ style: 'scandi', wood: OAK, fabric: '#8a9180', accent: SAGE, wall: '#f0ece2', floor: 'white-oak', tone: '#cfb891' });

/** A pavilion on a knoll in a meadow: glass on all sides under one thin roof, on a plinth just wide enough to walk around it. The path winds up to it and nothing else touches the hill. */
export const knoll: HouseSpec = {
  id: 'slope-knoll', name: 'Pavilion on a knoll', author: 'Companion Intelligence', styleKey: 'scandi',
  lot: {
    w: 44, d: 48, ground: 'meadow', context: 'rural', street: 'S',
    land: {
      heights: [[-22, 24, -3.5], [22, 24, -3.4], [-22, -24, -3.6], [22, -24, -3.2], [-22, 0, -3.2], [22, 0, -3], [-8, -4, -0.3], [8, -4, -0.3], [0, 5, -0.6], [0, -12, -0.7]], uneven: 0.2,
      pads: [{ rect: { x: -8.4, z: -8, w: 16.8, d: 10.4 }, y: -0.14, wall: { kind: 'concrete' } }, { rect: { x: 6.4, z: 16.4, w: 6.6, d: 7.6 }, y: -3.42, soft: 3 }],
      street: { y: -3.5 }, country: { kind: 'rolling', opens: 0 },
    },
  },
  palette: { wall: BONE, trim: BLACK, roof: '#4c5050', accent: SAGE, material: 'timber', door: OAK, interior: '#f0ece2', keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [{
    id: 'main', name: 'Pavilion', y: 0, height: 3.1, floor: 'white-oak', footprint: [{ x: -6.6, z: -6.2, w: 13.2, d: 6.8, material: 'timber', color: OAK }],
    openings: [opening('S', -1.2, 'door', 1.1, 2.4, 0, { style: 'entry', leaf: 'glazed', color: BLACK, id: 'front' }), opening('S', -4.2, 'slider', 4, 2.6, 0, frame), opening('S', 3.2, 'slider', 4.6, 2.6, 0, frame), opening('N', -4.4, 'slider', 3.6, 2.6, 0, frame), opening('N', 1, 'window', 1.4, 0.8, 1.7, frame), opening('N', 4.4, 'slider', 3.6, 2.6, 0, frame), opening('W', -2.8, 'slider', 4.2, 2.6, 0, frame), opening('E', -1.4, 'window', 2.4, 2.1, 0.5, frame)],
    partitions: [wallZ(-0.4, -6.2, -2.4), wallZ(2.4, -6.2, -2.4), wallX(-2.4, -0.4, 6.6, [[1.8, 0.92], [3.2, 0.92]])],
    rooms: [living('01', 'Meadow Room', [-6.6, -6.2, -0.4, 0.6], 'W'), bath('02', 'Bathroom', [-0.4, -6.2, 2.4, -2.4]), bed('03', 'Bedroom', [2.4, -6.2, 6.6, -2.4], 'E'), kitchen('04', 'Kitchen', [-0.4, -2.4, 6.6, 0.6], 'E', -2.3, [2.8, -0.9], 4)],
  }],
  roofs: [{ over: { x: -6.6, z: -6.2, w: 13.2, d: 6.8 }, y: 3.1, type: 'flat', parapet: 0.1, overhang: 1.2, color: '#4c5050', trim: BLACK, finish: 'membrane' }],
  features: [],
  site: [
    { type: 'patio', at: [0, 1.5], w: 13.2, d: 1.5, surface: 'concrete', color: '#bdb8ab' }, { type: 'path', path: [[-1.2, 2.6], [-1.6, 6], [-5.4, 9.6], [-3.4, 14.4], [2.6, 17.6], [2.2, 24]], w: 1.2, surface: 'gravel', smooth: true, color: '#b3a88f' },
    { type: 'driveway', at: [9.6, 20.4], w: 5.4, d: 7, surface: 'gravel', color: '#b3a88f' }, { type: 'car', at: [8.4, 19.4], rot: 180, color: '#7f8a84' }, { type: 'sun-lounger', at: [-7.5, -3.8], rot: 270 },
    { type: 'garden-bench', at: [-8.6, 12.6], rot: 140 }, { type: 'firepit', at: [11.6, -6.4] }, { type: 'pond', at: [-13.4, 15.6], w: 6.4, d: 4.4, shape: 'organic' },
    ...([[-16, 4, 'broad', 10], [15.4, 8, 'broad', 9], [17, 5.4, 'birch', 7.6], [-17.4, -14, 'birch', 9], [-15.4, -15.6, 'birch', 8], [14.6, -17, 'maple', 8], [-9.6, 17.8, 'willow', 6.6]] as const).map(([x, z, species, h]) => ({ type: 'tree', at: [x, z] as [number, number], species, h })),
    ...([[9.8, 3.4, 0.9], [10.8, 4.2, 0.5], [-10.8, -8.6, 0.8], [4.6, 10.4, 0.7], [5.3, 11, 0.4]] as const).map(([x, z, r]) => ({ type: 'rock', at: [x, z] as [number, number], r })),
    { type: 'planting', kind: 'meadow', poly: [[-18, -20], [18, -20], [18, -11], [-18, -11]] }, { type: 'planting', kind: 'meadow', poly: [[2, 6], [16, 5], [15, 14], [5, 14]] }, { type: 'fence', path: [[-21, 23], [-21, -23], [21, -23], [21, 23]], style: 'post-rail', h: 1.1, color: '#8d7a60' },
  ],
  entry: { level: 'main', side: 'S', at: -1.2 }, hero: { level: 'main', at: [-0.8, -4.6], rot: 270 },
};
