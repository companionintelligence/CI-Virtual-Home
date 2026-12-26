import { part } from '../../../src/scene/house/parts';
import { put } from '../../../src/scene/office/layout';
import { cottage, example } from './base';

const thing = (type: string, at: [number, number], { rot = 0, ...more }: Record<string, unknown> & { rot?: number } = {}): never => put(type as never, at, rot, more as never) as never;
/** A yard on a slope where people work: everything that stands about there, and the cars and lorries of ordinary people at the road. */
export const workyard = example('workyard', 'House with a yard', {
  lot: { w: 46, d: 36, ground: 'lawn', context: 'rural', street: 'S', open: true, land: { heights: [[-23, -18, 2.8], [23, -18, 1.2], [-23, 0, 0.7], [23, 0, -0.6], [-23, 18, -1], [23, 18, -2.2]], uneven: 0.12, pads: [{ rect: { x: -6, z: -8.6, w: 12, d: 7.6 }, y: -0.15, soft: 4 }] } as never }, palette: { wall: '#c9bfa8', material: 'stucco', roof: '#a8593a', trim: '#edebe4', door: '#5b6f7c' },
  ...cottage(-8),
  site: [
    thing('concrete-mixer', [-9, 4], { rot: 30 }), thing('pallets', [-6.8, 4], { on: 'bricks', h: 1 }), thing('pallets', [-5, 4.3], { rot: 12 }), thing('crates', [-3, 3.6], { with: 'apples' }), thing('cable-drum', [-1, 4]), thing('heap', [1.4, 4.2], { kind: 'ash' }), thing('wood-pile', [4.2, 3]), thing('rubble-skip', [8, 4], { rot: -14 }),
    thing('hand-pump', [-12, 1]), thing('horse-trough', [-10.4, 0.6], { with: 'daisies' }), thing('cold-frame', [11, 1]), thing('trial-rails', [-14, 8], { rot: 6 }), thing('milk-ramp', [12, 8]), thing('rain-post', [6.6, 6.6]), thing('scaffold', [0, -1.25], { h: 5 }), thing('ladder', [-6, -6], { rot: 90, h: 3.6, d: 1 }), thing('hen-house', [15.4, 3], { rot: -30, w: 3.4 }), thing('milk-tank', [16, -4], { h: 0.9 }),
    thing('lorry', [-12, 14.6], { rot: 90 }), thing('lorry', [-3.6, 14.6], { rot: 90, body: 'library', w: 2.5, d: 7.2, h: 3.1, text: 'County library' }), thing('car', [4, 14.6], { rot: 90, variant: 1, rack: true, color: '#3d5f8a' }), thing('car', [9.6, 14.6], { rot: 90, variant: 1, rack: 'boat' }), thing('lorry', [16.4, 14.6], { rot: 90, body: 'bus' }),
    thing('washing-line', [-15, -4], { w: 5 }), part({ type: 'birds', at: [14, 0], n: 5 }),
  ],
});
