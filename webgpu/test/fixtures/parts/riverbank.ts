import { part } from '../../../src/scene/house/parts';
import { opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

/** A hut beside a river: a barge under sail, a flock, a pumpkin and a row of sunflowers. */
export const riverbank = example('riverbank', 'Hut on a river bank', {
  lot: { w: 28, d: 26, ground: 'lawn', context: 'rural', water: { kind: 'lake', sides: ['N'] } }, palette: { wall: '#35302b', material: 'timber', roof: '#b1512f', trim: '#f1e8cf', door: '#f1e8cf' }, styleKey: 'farmhouse',
  hero: { level: 'l1', at: [-2.6, 0], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.5, floor: 'oak', footprint: [{ x: -3, z: -2.5, w: 6, d: 5 }],
    openings: [opening('S', 1, 'door', 1, 2.1, 0, { id: 'front' }), opening('S', -1.2, 'window', 1.4, 1.1, 0.8), opening('N', 0, 'window', 1.4, 1.1, 0.8)],
    rooms: [room('01', 'Room', [-3, -2.5, 3, 2.5], { floor: { kind: 'oak' } }, [put('sofa', [-0.6, -1.6], 0)])],
  }],
  roofs: [{ over: { x: -3, z: -2.5, w: 6, d: 5 }, y: 2.5, type: 'gable', ridge: 'x', pitch: 48, overhang: 0.4, finish: 'tile' }],
  site: [
    part({ type: 'sailboat', at: [-9, -34], rot: 12 }), part({ type: 'sheep', at: [8.5, -7], w: 9, d: 6, n: 6 }), part({ type: 'pumpkin', at: [-6.5, 7] }), part({ type: 'sunflowers', from: [-3, 4.2], to: [-0.6, 4.2] }),
    { type: 'path', path: [[1, 2.8], [1, 13]], w: 1.2, surface: 'brick' },
  ],
  entry: { level: 'l1', side: 'S', at: 1 },
});
