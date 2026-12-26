import { by, opening, room, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec } from '../../../src/scene/house/types';
import { rooms } from './kit';

const ROMAN = '#a58a6d', WHITE = '#e9e4d8', TEAK = '#7d4f31', MUSTARD = '#c08a2e', DARK = '#35342f';
const frame = { frame: DARK, grid: 'none' } as const;
const { look, bed, living, kitchen, bath, plain } = rooms({ style: 'mid-century', wood: TEAK, fabric: '#5f7568', accent: MUSTARD, wall: '#efe9da', floor: 'cherry', tone: '#a5673f' });

/** A split level: the hill falls by half a storey under the house and the house goes with it. The living rooms lie at the height of the street, the bedrooms half a flight up, and the garage and a den under them half a flight down, level with the lower garden. */
export const splitlevel: HouseSpec = {
  id: 'slope-splitlevel', name: 'Split level', author: 'Companion Intelligence', styleKey: 'mid-century',
  lot: {
    w: 32, d: 34, ground: 'lawn', context: 'suburb', street: 'S',
    land: {
      heights: [[-16, 17, 0.2], [0, 17, -0.3], [16, 17, -1.5], [-16, 0, 0.3], [0, 0, -0.3], [16, 0, -1.9], [-16, -17, 0.2], [0, -17, -0.6], [16, -17, -2.4]], uneven: 0.08,
      pads: [{ rect: { x: -11, z: -6, w: 10.4, d: 12.6 }, y: -0.14, soft: 2.4 }, { rect: { x: 1.4, z: -10, w: 8.8, d: 18.6 }, y: -1.72, wall: { kind: 'ashlar', color: ROMAN } }],
    },
  },
  palette: { wall: WHITE, trim: DARK, roof: '#5a5148', accent: MUSTARD, material: 'siding', door: MUSTARD, interior: '#efe9da', keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [
    // Listed first, the living floor builds the wall between the halves. The way up is drawn from the upper half, the way down from this one: each from the higher floor.
    {
      id: 'main', name: 'Living Floor', y: 0, height: 3.75, floor: 'cherry', footprint: [{ x: -8.6, z: -4.4, w: 9.2, d: 8.4, material: 'siding', color: WHITE }],
      stairs: { type: 'closed', at: [-1.4, -0.04], rot: 90, to: 'upper', w: 0.95, run: 2, riser: 'closed', treadWood: 'walnut', handrailSide: 'left' },
      openings: [
        opening('E', -1.17, 'door', 0.95, 2.2, 0, { style: 'cased' }),
        opening('S', -0.9, 'door', 1.05, 2.4, 0, { style: 'entry', leaf: 'single', color: MUSTARD, id: 'front', canopy: { kind: 'flat', depth: 1.2, color: DARK } }), opening('S', -5.2, 'window', 3.8, 2, 0.5, frame), opening('N', -6, 'slider', 3, 2.4, 0, frame), opening('N', -1.8, 'window', 2.2, 1.3, 1.05, frame), opening('W', 1.4, 'window', 1.2, 1.9, 0.6, frame)],
      partitions: [wallX(-0.6, -8.6, 0.6, [[-6, 2]], { doorStyle: 'cased' }), wallZ(-2.4, -0.6, 4, [[1.4, 1.6]], { doorStyle: 'cased' })],
      rooms: [living('03', 'Living Room', [-8.6, -0.6, -2.4, 4], 'S'), plain('04', 'Entry', [-2.4, -0.6, 0.6, 4], 'foyer', true), kitchen('05', 'Kitchen', [-8.6, -4.4, 0.6, -0.6], 'N', -4.3, [-6.4, -2.2], 6)],
    },
    {
      id: 'upper', name: 'Bedrooms', y: 1.6, height: 3, floor: 'cherry', split: true, voids: [{ x: 0.66, z: -1.68, w: 1.5, d: 1.02 }], footprint: [{ x: 0.6, z: -4.4, w: 7.4, d: 8.4, material: 'siding', color: WHITE }],
      openings: [opening('W', -0.04, 'door', 1, 2.4, 0, { style: 'cased' }), opening('S', 2.6, 'window', 1.7, 1.3, 0.95, frame), opening('S', 6.2, 'window', 1.7, 1.3, 0.95, frame), opening('N', 6, 'window', 1.7, 1.3, 0.95, frame), opening('N', 2.6, 'window', 0.9, 0.8, 1.5, frame), opening('E', 1.8, 'window', 1.1, 1.3, 0.95, frame)],
      partitions: [wallZ(4.2, -4.4, 4, [[-0.2, 0.92], [1.6, 0.92]]), wallX(-1.8, 0.6, 4.2, [[3.4, 0.92]]), wallX(0.6, 4.2, 8)],
      rooms: [bath('06', 'Bathroom', [0.6, -4.4, 4.2, -1.8], 'W'), bed('07', 'Garden Bedroom', [4.2, -4.4, 8, 0.6], 'E'), plain('08', 'Upper Hall', [0.6, -1.8, 4.2, 4]), bed('09', 'Street Bedroom', [4.2, 0.6, 8, 4], 'E')],
    },
    {
      id: 'lower', name: 'Garage and Den', y: -1.65, height: 3.25, floor: 'concrete', footprint: [{ x: 0.6, z: -4.4, w: 7.4, d: 8.4, material: 'brick', color: ROMAN }],
      stairs: { type: 'timber', at: [2.8, -1.17], rot: 270, to: 'main', w: 0.9, run: 2.2, riser: 'closed', treadWood: 'walnut' },
      openings: [opening('S', 4.5, 'garage', 4.8, 2.3, 0, { color: '#c9b79a' }), opening('N', 4.4, 'slider', 3.2, 2.4, 0, frame), opening('E', -2.4, 'window', 1.4, 1.2, 1.1, frame)],
      partitions: [wallX(-0.4, 0.6, 8, [[3.9, 0.92]])],
      rooms: [room('01', 'Garage', [0.6, -0.4, 8, 4], { ...look, program: 'garage', floor: { kind: 'concrete', color: '#a7a59d' } }, [by('E', 8, 1.6, 'steel-shelving', { w: 1.8, load: ['boxes', 'bins', 'parts', 'tins'] })]), living('02', 'Den', [0.6, -4.4, 8, -0.4], 'N', [5.9, -2.3])],
    },
  ],
  roofs: [{ over: { x: -8.6, z: -4.4, w: 9.2, d: 8.4 }, y: 3.75, type: 'gable', ridge: 'x', pitch: 14, overhang: 0.7, finish: 'shingle', color: '#5a5148', trim: DARK, gutters: true, ends: { E: 'abut' } }, { over: { x: 0.6, z: -4.4, w: 7.4, d: 8.4 }, y: 4.6, type: 'gable', ridge: 'x', pitch: 14, overhang: 0.7, finish: 'shingle', color: '#5a5148', trim: DARK, gutters: true }],
  features: [],
  site: [
    { type: 'driveway', at: [4.5, 10.6], w: 5, d: 12.8, surface: 'concrete', color: '#aaa69c' }, { type: 'car', at: [3.4, 8], rot: 180, color: '#c9a45a' }, { type: 'path', path: [[-0.9, 4.6], [-0.9, 17]], w: 1.4, surface: 'concrete', color: '#b3aea2' },
    { type: 'patio', at: [-6, -6.6], w: 6.6, d: 3.6, surface: 'flagstone', color: '#b0a48e' }, { type: 'patio-set', at: [-7, -6.6], r: 1 }, { type: 'steps', from: [2.6, -6.6], to: [-1, -6.6], w: 1.4, style: 'stone', color: '#b0a48e' }, { type: 'patio', at: [5.6, -6.6], w: 4.4, d: 3.6, surface: 'flagstone', color: '#b0a48e' }, { type: 'fire-bowl', at: [5.8, -7] }, { type: 'path', path: [[-3, -6.6], [-1, -6.6]], w: 1.3, surface: 'flagstone', color: '#b0a48e' },
    { type: 'planting', kind: 'border', along: [[-8.4, 5.4], [-2, 5.4]], side: 'both', depth: 1.5, mix: 'modern' }, { type: 'planting', kind: 'border', along: [[-14, -14.6], [12, -14.6]], side: 'both', depth: 2, mix: 'woodland' }, { type: 'tree', at: [-10.6, 10.6], species: 'maple', h: 7.4 }, { type: 'tree', at: [11.8, 9.4], species: 'birch', h: 7.6 }, { type: 'tree', at: [12.6, 7.4], species: 'birch', h: 6.4 }, { type: 'tree', at: [-12.4, -10], species: 'broad', h: 8.6 }, { type: 'tree', at: [11.6, -9.6], species: 'cherry', h: 4.8 },
    { type: 'fence', path: [[-15.4, 3], [-15.4, -16.4], [15.4, -16.4]], style: 'slat-h', h: 1.5, color: '#8f6a4a' }, { type: 'fence', path: [[15.4, -16.4], [15.4, 3]], style: 'post-rail', h: 1.05, color: '#8f6a4a' },
  ],
  entry: { level: 'main', side: 'S', at: -0.9 }, hero: { level: 'main', at: [-2.8, 0.2], rot: 270 },
};
