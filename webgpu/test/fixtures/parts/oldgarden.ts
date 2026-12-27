import { part } from '../../../src/scene/house/parts';
import { cottage, example } from './base';

const PALE = '#edebe4';
/** A cottage on a slope in a garden that somebody has kept for fifty years: tall flowers at the wall, a kitchen garden with canes, fruit trees, and reeds at a pond. */
export const oldgarden = example('oldgarden', 'House in an old garden', {
  lot: { w: 40, d: 36, ground: 'lawn', context: 'rural', street: 'S', open: true, land: { heights: [[-20, -18, 1.8], [20, -18, 1.2], [-20, 0, 0.3], [20, 0, -0.3], [-20, 18, -1.1], [20, 18, -1.7]], uneven: 0.1, pads: [{ rect: { x: -6, z: 0.6, w: 12, d: 8.6 }, y: -0.15, soft: 3 }] } as never }, palette: { wall: '#d9d2c0', material: 'stucco', roof: '#a4593b', trim: PALE, door: '#5b6f7c' },
  ...cottage(2),
  site: [
    // On the south wall honeysuckle and wisteria; hollyhocks and dahlias at its foot.
    { type: 'climber', species: 'honeysuckle', from: [-4.9, 8.1], to: [-3, 8.1], h: 2.6 } as never, { type: 'climber', species: 'wisteria', from: [-0.9, 8.1], to: [1.6, 8.1], h: 2.7 } as never,
    ...['#7a2433', '#e3a7b4', '#f0dfc4'].map((color, i) => ({ type: 'flowers', kind: 'hollyhock', at: [3.7 + i * 0.55, 8.75 + (i % 2) * 0.35], r: 0.3, color }) as never), ...['#a3243a', '#e08a3c', '#e9b7c0'].map((color, i) => ({ type: 'flowers', kind: 'dahlia', at: [-2.6 + i * 0.95, 9.7], r: 0.4, color }) as never),
    { type: 'shrub', form: 'elder', at: [8.6, 7.2], r: 1.25 } as never, { type: 'shrub', form: 'fig', at: [-7.4, 6.6], r: 1.3 } as never, { type: 'shrub', form: 'agave-bloom', at: [8.4, 2.4], r: 0.85 } as never,
    { type: 'tree', species: 'pear', at: [-11, 10] } as never, { type: 'tree', species: 'old-pine', at: [13.5, -6] } as never, { type: 'tree', species: 'old-pine', at: [16.6, -9.5], h: 11 } as never,
    // Two rows of beans, tomatoes on canes, leeks and lettuce.
    part({ type: 'crop-rows', at: [-3, 13.4], w: 5, crops: ['beans', 'tomatoes', 'leeks', 'lettuce', 'leeks'] }), part({ type: 'crop-rows', at: [6.4, 13.2], w: 3.4, rot: 12, crops: ['dahlias', 'herbs'] }),
    { type: 'pond', at: [-3, -9], w: 8, d: 4.6 } as never, ...[-6.6, -6.1, -5.5, -5.9, -6.9].map((x, i) => ({ type: 'flowers', kind: i < 4 ? 'dry-reed' : 'bulrushes', at: [x, -9.6 + i * 0.32], r: 0.35, y: -0.2 }) as never),  part({ type: 'espalier', from: [-2.1, 1.75], to: [-4.9, 1.75], h: 2.3, shape: 'fan', tree: 'fig', old: 0.6 }), part({ type: 'espalier', from: [4.9, 1.75], to: [1.8, 1.75], h: 2.5, tree: 'pear', old: 1, apart: 3.1 }),
  ],
});
