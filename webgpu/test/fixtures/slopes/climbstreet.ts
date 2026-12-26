import { by, opening, room, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec, Stairs } from '../../../src/scene/house/types';
import { rooms } from './kit';

const BRICK = '#8a4f3f', BLACK = '#2f3234', TEAL = '#2f5b5c';
const sash = { frame: '#efe9dc', grid: '2x2', surround: { kind: 'stone', color: '#d8cdb8', w: 0.14 } } as const, tall = { ...sash, head: 'arch' } as const;
const { look, bed, living, kitchen, bath, plain } = rooms({ style: 'cottage', wood: '#7a5138', fabric: '#7b6a63', accent: TEAL, wall: '#ece4d4', floor: 'herringbone', tone: '#a57a52' });
const stairs = (to: string): Stairs => ({ type: 'colonial', at: [-3.02, 3], rot: 180, to, w: 0.95, run: 4.25, riser: 'closed', treadWood: 'walnut', autoVoid: true });

/**
 * A narrow town house on a street that climbs one metre in nine. The street is at the sill of the workshop at one corner and a storey's third higher
 * at the other: a stoop bridges what is left to the front door, and the front garden steps along with it behind a low wall.
 */
export const climbstreet: HouseSpec = {
  id: 'slope-climbstreet', name: 'Town house on a steep street', author: 'Companion Intelligence', styleKey: 'cottage',
  lot: {
    w: 14, d: 30, ground: 'lawn', context: 'city', street: 'S', sidewalk: { material: 'concrete', width: 2 },
    land: {
      heights: [[-7, 15, -1.75], [7, 15, -0.2], [-7, 5, -1.7], [7, 5, -0.2], [-7, -5, -1.4], [7, -5, -0.2], [-7, -15, -0.6], [7, -15, 0.4]], uneven: 0,
      pads: [{ rect: { x: -6.6, z: -13.4, w: 13.2, d: 6.2 }, y: -0.12, wall: { kind: 'brick', color: BRICK } }],
      street: { y: -1, climb: 0.111 },
    },
  },
  palette: { wall: BRICK, trim: '#efe9dc', roof: '#4d4b4a', accent: TEAL, material: 'brick', door: TEAL, interior: '#ece4d4', keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [
    {
      id: 'cellar', name: 'Workshop', y: -3.05, height: 3.05, floor: 'concrete', footprint: [{ x: -3.6, z: -5, w: 7.2, d: 9.6, material: 'stone', color: '#a69b88' }], openings: [], partitions: [], stairs: stairs('first'),
      rooms: [room('01', 'Cellar', [-3.6, -5, 3.6, 4.6], { ...look, program: 'garage', floor: { kind: 'concrete', color: '#a3a099' }, walls: { kind: 'stone', color: '#b5ab99' } }, [by('E', 3.6, 1, 'drawer-bench', { w: 2.2 }), by('E', 3.6, -3, 'steel-shelving', { w: 1.8, load: ['jars', 'boxes', 'tins', 'bins'] })])],
    },
    {
      id: 'first', name: 'First Floor', y: 0.5, height: 3.3, floor: 'herringbone', plinth: { h: 0.5, material: 'stone', color: '#c4b9a4', proud: 0.05 }, footprint: [{ x: -3.6, z: -5, w: 7.2, d: 9.6, material: 'brick', color: BRICK }],
      openings: [opening('S', -2.3, 'door', 1.05, 2.4, 0, { style: 'entry', leaf: 'single', color: TEAL, id: 'front', transom: 0.36, surround: { kind: 'stone', color: '#d8cdb8', w: 0.18 } }), opening('S', 0.2, 'window', 1.1, 1.9, 0.7, tall), opening('S', 2.3, 'window', 1.1, 1.9, 0.7, tall), opening('N', 1.95, 'slider', 2.4, 2.4, 0, { frame: BLACK, grid: 'none' }), opening('N', -2.2, 'window', 1.05, 1.5, 1, sash)],
      partitions: [wallZ(-1.1, -1.4, 4.6, [[2.4, 1.1]], { doorStyle: 'cased' }), wallX(-1.4, -3.6, 3.6, [[1.4, 1.8], [-1.6, 0.8]], { doorStyle: 'cased' })],
      stairs: stairs('second'),
      rooms: [plain('02', 'Hall', [-3.6, -1.4, -1.1, 4.6], 'foyer', true), living('03', 'Front Room', [-1.1, -1.4, 3.6, 4.6], 'S'), kitchen('04', 'Kitchen', [-3.6, -5, 3.6, -1.4], 'N', -3.5, [1.6, -2.7], 4)],
    },
    {
      id: 'second', name: 'Second Floor', y: 3.8, height: 3.22, floor: 'herringbone', footprint: [{ x: -3.6, z: -5, w: 7.2, d: 9.6, material: 'brick', color: BRICK }],
      openings: [...[-2.3, 0.2, 2.3].map((x) => opening('S', x, 'window', 1.1, 1.8, 0.7, tall)), opening('N', 1.6, 'window', 1.2, 1.7, 0.8, sash), opening('N', -2.2, 'window', 1.05, 1.5, 1, sash)],
      partitions: [wallZ(-1.1, -5, 4.6, [[1.9, 0.92], [-2.1, 0.92]]), wallX(-1.4, -1.1, 3.6), wallX(-3, -3.6, -1.1, [[-1.6, 0.8]])],
      rooms: [plain('05', 'Landing', [-3.6, -3, -1.1, 4.6]), bath('06', 'Bathroom', [-3.6, -5, -1.1, -3]), bed('07', 'Garden Bedroom', [-1.1, -5, 3.6, -1.4], 'E'), bed('08', 'Street Bedroom', [-1.1, -1.4, 3.6, 4.6], 'E')],
    },
  ],
  roofs: [{ over: { x: -3.6, z: -5, w: 7.2, d: 9.6 }, y: 7.02, type: 'flat', parapet: 0.7, overhang: 0.18, color: '#4d4b4a', trim: '#d8cdb8', finish: 'membrane' }],
  features: [],
  site: [
    { type: 'path', path: [[-2.3, 9.4], [-2.3, 15]], w: 1.4, surface: 'brick', color: '#8c6455' }, { type: 'wall-low', path: [[-6.8, 14.4], [-3.2, 14.4]], h: 0.6, surface: 'brick', color: BRICK, cap: '#d8cdb8' }, { type: 'wall-low', path: [[-1.4, 14.4], [6.8, 14.4]], h: 0.6, surface: 'brick', color: BRICK, cap: '#d8cdb8' },
    { type: 'fence', path: [[-6.8, 14.2], [-6.8, -14.6], [6.8, -14.6], [6.8, 14.2]], style: 'privacy', h: 1.6, color: '#6d5a48' }, { type: 'planting', kind: 'border', along: [[-0.9, 13], [6.2, 13]], side: 'both', depth: 1.4, mix: 'formal' }, { type: 'planting', kind: 'foundation', along: [[-0.8, 5.1], [3.4, 5.1]], depth: 0.9, mix: 'cottage' }, { type: 'planting', kind: 'border', along: [[-5.4, 6], [-5.4, 13]], side: 'both', depth: 1.4, mix: 'cottage' },
    { type: 'deck', at: [1.6, -6.1], w: 3.4, d: 2, y: 0.42, color: '#8f6f50', rails: ['E', 'W'], railStyle: 'metal' }, { type: 'patio', at: [0.6, -10.6], w: 6.4, d: 4.2, surface: 'brick', color: '#8c6455' }, { type: 'patio-set', at: [1.4, -10.8], r: 1 },
    { type: 'planting', kind: 'border', along: [[-5.6, -8], [-5.6, -13]], side: 'both', depth: 1.3, mix: 'woodland' }, { type: 'planting', kind: 'border', along: [[5.6, -8], [5.6, -13]], side: 'both', depth: 1.3, mix: 'cottage' }, { type: 'tree', at: [4.6, 9.4], species: 'cherry', h: 4.6 }, { type: 'tree', at: [-4.4, -12], species: 'maple', h: 5.6 },
  ],
  entry: { level: 'first', side: 'S', at: -2.3, stoop: { w: 1.7, depth: 1.5, material: 'stone', color: '#c4b9a4', rail: 'metal' } }, hero: { level: 'first', at: [3.2, 0.8], rot: 270 },
};
