import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const mast = (at: [number, number], rot: number) => part({ type: 'floodlight', at, rot });
/** A clubhouse beside a small pitch with lamps, goals and a scoreboard. */
export const field = example('field', 'Clubhouse by the pitch', {
  lot: { w: 42, d: 36, ground: 'lawn', context: 'rural', street: 'N' }, palette: { wall: '#efece2', trim: '#f8f8f4', roof: '#565d63', door: '#7b2438' },
  hero: { level: 'l1', at: [0, -10], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Clubhouse', y: 0.15, height: 2.8, floor: 'oak', footprint: [{ x: -5, z: -13, w: 10, d: 5.6 }],
    openings: [opening('N', 0, 'door', 1, 2.1, 0, { color: '#7b2438', id: 'front' }), opening('S', 0, 'window', 4, 1.5, 0.8, { frame: '#f8f8f4' })],
    rooms: [room('01', 'Clubroom', [-5, -13, 5, -7.4], { floor: { kind: 'oak' } }, [put('sofa', [0, -9.4]), by('W', -5, -10.6, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -5, z: -13, w: 10, d: 5.6 }, y: 2.95, type: 'gable', ridge: 'x', pitch: 24, overhang: 0.4, finish: 'seam', color: '#565d63' }],
  site: [part({ type: 'pitch', at: [0, 5] }), mast([-9, -4.2], 25), mast([9, -4.2], -25), mast([-9, 14.2], 155), mast([9, 14.2], -155), part({ type: 'scoreboard', at: [6.6, -4.4], score: [3, 2] })],
  entry: { level: 'l1', side: 'N', at: 0 },
});
