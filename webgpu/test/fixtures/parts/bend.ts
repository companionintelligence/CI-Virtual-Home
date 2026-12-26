import { part, type HousePart } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BRICK = '#8a4a38', BLUE = '#2c5560', WHITE = '#efeae0';
/** The rest of an inn at the bend of a river: its last bay is gone, and the bank before it is going. */
export const bend = example('bend', 'Inn at the bend', {
  lot: { w: 38, d: 30, ground: 'lawn', context: 'rural', street: 'E', water: { kind: 'river', sides: ['W'], width: 30, edge: 'wall' } as never }, palette: { wall: BRICK, material: 'brick', roof: '#4d545b', trim: WHITE, door: BLUE }, styleKey: 'cottage',
  hero: { level: 'l1', at: [-3.6, 0.6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Bar', y: 0.45, height: 3.25, floor: 'oak', footprint: [{ x: -9, z: -3.5, w: 9.6, d: 7 }],
    openings: [opening('W', 1.5, 'window', 1.1, 2.2, 0.08, { frame: BLUE, grid: '2x2' } as never), opening('E', 0, 'door', 1, 2.2, 0, { color: BLUE, id: 'front' }), opening('S', -5.8, 'window', 0.9, 1.5, 0.8, { frame: WHITE, grid: '2x2' } as never), opening('S', -2.6, 'window', 0.9, 1.5, 0.8, { frame: WHITE, grid: '2x2' } as never)],
    rooms: [room('01', 'Bar', [-9, -3.5, 0.6, 3.5], { floor: { kind: 'oak' } }, [put('farmhouse-table', [-5, 0], 90), by('N', -3.5, -5, 'open-shelving')])],
  }, {
    id: 'l2', name: 'First floor', y: 3.7, height: 2.8, floor: 'oak', footprint: [{ x: -9, z: -3.5, w: 9.6, d: 7 }],
    openings: [opening('S', -5.8, 'window', 0.9, 1.5, 0.8, { frame: WHITE, grid: '2x2' } as never), opening('S', -2.6, 'window', 0.9, 1.5, 0.8, { frame: WHITE, grid: '2x2' } as never)],
    rooms: [room('11', 'Landing', [-9, -3.5, 0.6, 3.5], { floor: { kind: 'oak' } }, [put('sofa', [-5, 0])])],
  }],
  roofs: [{ over: { x: -9, z: -3.5, w: 9.6, d: 7 }, y: 6.5, type: 'gable', ridge: 'x', pitch: 38, overhang: 0.06, finish: 'slate' as never, color: '#4d545b' }],
  features: [{ type: 'lost-rooms', level: 'l1', side: 'W', hearths: [-1.9], stair: [3.1, 0.1] }] satisfies HousePart[] as never,
  site: [part({ type: 'river-bank', from: [-19, -15], to: [-19, 15], trees: [0.24] }), { type: 'tree', species: 'willow', at: [-17.4, -7.4], h: 8 } as never],
  entry: { level: 'l1', side: 'E', at: 0 },
});
