import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const STONE = '#9b9d98', IRON = '#2b3033';
/** A low house on a quay, with a crane across the water that one sees from its table. */
export const dock = example('dock', 'House at a dock', {
  lot: { w: 40, d: 30, ground: 'gravel' as never, context: 'waterfront', street: 'S', water: { kind: 'canal', sides: ['N'], width: 26, edge: 'wall' } as never }, palette: { wall: STONE, material: 'stone', roof: '#59616a', trim: '#edebe4', door: '#2f5d4a' }, styleKey: 'industrial',
  hero: { level: 'l1', at: [-4.7, 6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 3, floor: 'oak', footprint: [{ x: -5, z: 2, w: 10, d: 6 }],
    openings: [opening('N', 0, 'slider', 3, 2.4, 0, { frame: IRON }), opening('N', -3.4, 'window', 1.5, 1.9, 0.55, { frame: '#edebe4' }), opening('S', 2.6, 'door', 1, 2.2, 0, { color: '#2f5d4a', id: 'front' }), opening('S', -2, 'window', 1.5, 1.9, 0.55, { frame: '#edebe4' })],
    rooms: [room('01', 'Living room', [-5, 2, 5, 8], { floor: { kind: 'oak' } }, [put('sofa', [-2.4, 6.6], 180), put('round-dining-table', [1.4, 4.2]), by('E', 5, 6.4, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -5, z: 2, w: 10, d: 6 }, y: 3, type: 'gable', ridge: 'x', pitch: 34, overhang: 0.2, finish: 'slate' as never }],
  site: [
    part({ type: 'quay', from: [20, -15.34], to: [-20, -15.34], wall: false, drop: 0.8, bollards: 8, ladders: [0.42], rails: 4.13 }), part({ type: 'dock-crane', at: [-12, -11.57], rot: 180, number: 3, h: 18, reach: 10, turn: 20, color: '#8a5a3c' }),
    part({ type: 'dock-crane', at: [2, -47.6], number: 4, turn: 35, y: 0 }),
    { type: 'path', path: [[2.6, 8.3], [2.6, 15]], w: 1.6, surface: 'stone' },
  ],
  entry: { level: 'l1', side: 'S', at: 2.6 },
});
