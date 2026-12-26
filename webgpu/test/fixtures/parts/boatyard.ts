import { part } from '../../../src/scene/house/parts';
import { cottage, example } from './base';

const PALE = '#edebe4';
/** Boats beside a lake: in the water, on the bank, turned over, on a trailer, and the ferry that has landed next door. */
export const boatyard = example('boatyard', 'House with boats', {
  lot: { w: 40, d: 32, ground: 'lawn', context: 'waterfront', water: { kind: 'lake', sides: ['N'] } }, palette: { wall: '#6f675c', material: 'timber', roof: '#565d61', trim: PALE, door: '#a4553d' },
  ...cottage(5),
  site: [
    part({ type: 'landing-stage', from: [8, -15.6], to: [8, -23.4] }), part({ type: 'ferry', at: [8, -28.2], rot: 0 }),
    part({ type: 'jetty', from: [-8, -15], to: [-8, -25], tyres: true, boat: 'left' }), part({ type: 'boat', at: [-4.4, -20.5], rot: 78, kind: 'flat', bailer: true }),
    part({ type: 'boat', at: [-13.5, -8], rot: 70, patch: '#c9c2ae', bailer: true, hook: true }), part({ type: 'boat', at: [-16.5, -8], rot: 84, lies: 'over', color: '#6d4a33' }), part({ type: 'boat', at: [-9.6, -7.6], rot: 96, kind: 'flat', winch: false, color: '#4a4238', inside: '#5a5044' }), part({ type: 'boat', at: [14.5, -1], rot: 90, lies: 'trailer', color: '#d8d2c0' }),
    { type: 'path', path: [[2.6, 11.3], [2.6, 16]], w: 1.4, surface: 'gravel' },
  ],
});
