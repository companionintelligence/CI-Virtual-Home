import { by, opening, put, room } from '../../../src/scene/office/layout';
import type { Opening, Side } from '../../../src/scene/house/types';
import { example } from './base';

const BRICK = '#6a2c2a', OAK = '#6d5337', tall = (side: Side, at: number): Opening[] => [-0.5, 0.5].map((d) => opening(side, at + d, 'window', 0.7, 2.6, 1.3, { frame: OAK, grid: '2x4' as never, surround: { kind: 'stone', color: '#cfc4ae' } as never }));
const bays = [-6.4, -3.2, 0, 3.2, 6.4], piers = [-7.72, -4.8, -1.6, 1.6, 4.8, 7.72];
/** A tall hall with its roof on buttresses: brick ones in two stages along its long sides, and one of stone in three beside its door. */
export const hall = example('hall', 'Hall on buttresses', {
  lot: { w: 26, d: 32, street: 'S' }, palette: { wall: BRICK, material: 'brick', roof: '#5a4334', trim: '#cfc4ae', door: '#a9c6d6' }, styleKey: 'craftsman',
  hero: { level: 'l1', at: [-3.9, 4], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Hall', y: 0, height: 5.2, floor: 'oak', footprint: [{ x: -4.2, z: -8, w: 8.4, d: 16 }],
    openings: [opening('S', 0, 'double-door' as never, 1.7, 2.5, 0, { color: '#a9c6d6', id: 'front' }), ...bays.flatMap((z) => [...tall('E', z), ...tall('W', z)]), opening('N', 0, 'window', 2.2, 2.2, 1, { frame: OAK, grid: '3x3' as never })],
    rooms: [room('01', 'Hall', [-4.2, -8, 4.2, 8], { floor: { kind: 'oak' }, ceiling: { kind: 'vault', rise: 4 } }, [put('farmhouse-table', [0, 0], 90), put('lounge-chair', [-2, 5], 140), put('sofa', [1.6, 4.4], 200), by('N', -8, -3, 'bookshelf', { w: 1.2 }), put('floor-lamp', [2.9, 5])])],
  }],
  roofs: [{ over: { x: -4.2, z: -8, w: 8.4, d: 16 }, y: 5.2, type: 'gable', ridge: 'z', pitch: 52, overhang: 0.25, finish: 'tile', color: '#5a4334' }],
  features: [
    { type: 'buttresses', level: 'l1', side: 'E', at: piers }, { type: 'buttresses', level: 'l1', side: 'W', at: piers },
    { type: 'buttresses', level: 'l1', side: 'S', at: [-2.4, 2.4], material: 'stone', stages: 3, w: 0.7, out: 1.1 },
  ],
  site: [{ type: 'path', path: [[0, 8.3], [0, 16]], w: 1.8, surface: 'stone' }, { type: 'tree', at: [9, 3], species: 'oak' } as never, { type: 'fence', from: [-11, 12], to: [-2, 12] } as never],
  entry: { level: 'l1', side: 'S', at: 0 },
});
