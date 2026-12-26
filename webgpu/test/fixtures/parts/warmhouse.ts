import { part } from '../../../src/scene/house/parts';
import { put } from '../../../src/scene/office/layout';
import { cottage, example } from './base';

const thing = (type: string, at: [number, number], { rot = 0, ...more }: Record<string, unknown> & { rot?: number } = {}): never => put(type as never, at, rot, more as never) as never;

/** A cottage behind twenty metres of glass, warm inside while there is frost on the lawn: benches, hanging orchids, pipes, a stove, and figs against its low wall. */
export const warmhouse = example('warmhouse', 'House behind glass', {
  lot: { w: 46, d: 32, ground: 'lawn', context: 'rural', street: 'S', open: true }, palette: { wall: '#f0e2b6', material: 'stucco', roof: '#b5603c', trim: '#eef0ec', door: '#5b6f5c' },
  ...cottage(-7),
  site: [
    part({ type: 'glasshouse', at: [2, 1.4], w: 20, d: 4.2, h: 3.9, eave: 1.9, color: '#eef0ec', base: { material: 'brick', color: '#9c5840', h: 0.6 }, door: 'left', inside: 'empty', steam: 0.8 }),
    part({ type: 'crop-rows', at: [2, 7], w: 8, crops: ['leeks', 'leeks'] }),
    ...[-5.4, -2.6, 0.2].map((x, i) => thing('staging', [x, 2.95], { rot: 180, w: 2.5, d: 0.7, h: i === 1 ? 1.2 : 1.05, load: ['mixed', 'orchids', 'seedlings'][i]!, metal: true })), thing('staging', [6.4, 2.8], { rot: 180, w: 2, d: 0.9, tiers: 3, load: 'cacti', h: 1.15 }),
    thing('hung-pots', [-3, 2.2], { y: -0.45 }), thing('hung-pots', [1, 2.2], { y: -0.45, with: 'ferns' }), thing('vanilla-vine', [2, 0.4], { y: 0.4, w: 12 }), thing('heating-pipes', [3.6, 3.15], { rot: 180, w: 3.4 }), thing('heating-pipes', [9.2, -0.45], { w: 4.4 }), thing('glasshouse-stove', [8, 0], { h: 3.2, lit: true }), thing('ladder', [5, 0.6], { h: 3.3 }),
    thing('pot-pyramid', [-9.4, 4.6], { umbrella: true, h: 1.2 }), thing('duck-house', [9, 8]), thing('crates', [5.6, 0], { look: 'fish', with: 'herbs', n: 2, w: 1.1, h: 0.45, d: 0.36 }),
    part({ type: 'espalier', from: [-7.8, 3.7], to: [-3, 3.7], tree: 'fig', shape: 'fan', h: 1.4, wires: true } as never),
  ],
});
