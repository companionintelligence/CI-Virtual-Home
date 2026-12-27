import { part } from '../../../src/scene/house/parts';
import { cottage, example } from './base';

const GREEN = '#2f5d4a', PALE = '#edebe4';
/** A house on a quay with three boats before it, sheds over the water, and beside it the gates of a small lock. */
export const haven = example('haven', 'House at a haven', {
  lot: { w: 40, d: 30, ground: 'gravel' as never, context: 'city', street: 'S', water: { kind: 'canal', sides: ['N'], width: 24, edge: 'wall', farBank: 'docks', y: -1.6 } as never }, palette: { wall: '#8a5b47', material: 'brick', roof: '#8a4a34', trim: PALE, door: GREEN },
  ...cottage(3),
  site: [
    part({ type: 'quay', from: [20, -15.34], to: [-20, -15.34], wall: false, bollards: 7, ladders: [0.45] }),
    part({ type: 'moored', from: [-18, -15.5], to: [19, -15.5], hulls: ['tug', 'skiff', 'lighter', 'launch'] }), part({ type: 'moored', from: [16, -38.9], to: [-10, -38.9], hulls: ['smack', 'lighter'], y: 0 }),
    { type: 'path', path: [[2.6, 9.3], [2.6, 15]], w: 1.6, surface: 'stone' },
  ],
});
