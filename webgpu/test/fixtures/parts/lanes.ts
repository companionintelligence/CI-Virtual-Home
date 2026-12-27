import { part } from '../../../src/scene/house/parts';
import { cottage, example } from './base';

const PALE = '#edebe4';
/** A cottage on a slope between field walls, with a gate of every kind, a stile, posts at the road and a hedge one walks through. */
export const lanes = example('lanes', 'House between lanes', {
  lot: { w: 40, d: 34, ground: 'lawn', context: 'rural', street: 'S', open: true, land: { heights: [[-20, -17, 2.6], [20, -17, 1.4], [-20, 0, 0.5], [20, 0, -0.5], [-20, 17, -1.3], [20, 17, -2.2]], uneven: 0.12, pads: [{ rect: { x: -6, z: 0.6, w: 12, d: 8.6 }, y: -0.15, soft: 4 }] } as never }, palette: { wall: '#b3a68e', material: 'stone', roof: '#5b5b57', trim: PALE, door: '#5b6f7c' },
  ...cottage(2),
  site: [
    // Along the lane: a dry stone wall with a boarded gate, a farm gate for the field, and a stile.
    part({ type: 'field-wall', path: [[-19, 13], [-6, 13.6], [2.2, 13.4]], gaps: [{ at: 9.5, w: 3.8 }], steps: [15.5], fallen: true }), part({ type: 'gate', at: [-9.55, 13.44], rot: -2.6, kind: 'farm', w: 3.3, ajar: 0, posts: 'wood' }),
    part({ type: 'gate', at: [2.98, 13.4], kind: 'boarded', posts: 'stone', ajar: 62, color: '#6d8391' }), part({ type: 'field-wall', path: [[3.8, 13.4], [19, 13.4]], cope: 'flat', gaps: [{ at: 8, w: 1.1 }], moss: 0.8 }), part({ type: 'stile', at: [11.8, 13.4], rails: true }),
    part({ type: 'bollards', path: [[6, 15.2], [16, 15.2]], kind: 'timber', apart: 1.6 }), part({ type: 'bollards', path: [[-17, 15], [-12, 15]], kind: 'stone', apart: 1.7, chain: true }),
    { type: 'hedge', path: [[-12, -4], [12, -4]], h: 1.7, w: 0.7, gaps: [{ at: 9, w: 1.3 }] } as never, part({ type: 'gate', at: [-3, -4], kind: 'iron', w: 1, ajar: 35 }),
    part({ type: 'field-wall', path: [[-12, -9], [-3, -9.6], [6, -9]], material: 'earth' }), part({ type: 'gate', at: [8, -9], kind: 'picket', w: 1.1, color: '#e9e6dc' }), part({ type: 'gate', at: [12, -9], kind: 'farm', w: 3, color: '#9ba1a3', posts: 'iron', double: false }),
    part({ type: 'birds', at: [-1, 11.4], w: 6, d: 2.4, n: 9, cock: true }), part({ type: 'birds', at: [10.6, 10], w: 3, d: 3, n: 4, kind: 'goose' }), part({ type: 'birds', at: [6, 11], w: 3, d: 2, n: 4, kind: 'duck' }), { type: 'hen-house', at: [-4.6, 11.6], rot: 20, w: 3.4 } as never, part({ type: 'railings', path: [[-9, 9.6], [-9, 3], [-13, 3]], gates: [{ at: 3, w: 1.1, ajar: 40 }] }), part({ type: 'bollards', path: [[13, 4], [17, 4]], kind: 'iron', apart: 1.4 }), part({ type: 'bollards', path: [[13, 6], [17, 6]], kind: 'steel', apart: 1.4 }),
  ],
});
