import { part } from '../../../src/scene/house/parts';
import { cottage, example } from './base';

const GREEN = '#2f5d4a', PALE = '#edebe4';
/** The same house at a narrow canal, with a lock whose beams reach over both banks. */
export const lockside = example('lockside', 'House at a lock', {
  lot: { w: 32, d: 28, ground: 'lawn', context: 'rural', street: 'S', water: { kind: 'canal', sides: ['N'], width: 10, edge: 'wall', farBank: 'trees', y: -1.3 } as never }, palette: { wall: '#e7e2d4', roof: '#555d61', trim: PALE, door: GREEN },
  ...cottage(3),
  site: [
    part({ type: 'lock-gate', at: [2, -19.3], rot: 90, w: 5.4, walls: 2.4 }), part({ type: 'lock-gate', at: [-11, -19.3], rot: 90, w: 5.4, walls: 2.4, ajar: 62 }),
    { type: 'path', path: [[2.6, 9.3], [2.6, 14]], w: 1.6, surface: 'stone' },
  ],
});
