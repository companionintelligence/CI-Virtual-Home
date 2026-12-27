import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const LIME = '#e8dfcd', TILE = '#b06f4e', arched = { head: 'arch', frame: '#5b4a38', grid: 'none' } as const;
/** Two wings round a court with arches on two sides, a pool in its middle and a stone bridge in the garden. */
export const cloister = example('cloister', 'House round a court', {
  lot: { w: 32, d: 30, ground: 'lawn', context: 'hillside' }, palette: { wall: LIME, material: 'stucco', roof: TILE, door: '#5d6f55', trim: '#d9ccb2' }, styleKey: 'mediterranean',
  hero: { level: 'l1', at: [-10.2, -5.75], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'House', y: 0, height: 2.9, footprint: [{ x: -11, z: -6, w: 15, d: 5 }, { x: -11, z: -1, w: 5, d: 9 }],
    openings: [
      opening('S', -8.5, 'door', 1.2, 2.3, 0, { leaf: 'double', head: 'arch', color: '#5d6f55', id: 'front' }), opening('S', -4, 'door', 1.3, 2.3, 0, { leaf: 'french', ...arched }), opening('S', 0, 'door', 1.3, 2.3, 0, { leaf: 'french', ...arched }), opening('E', 3.4, 'door', 1.3, 2.3, 0, { leaf: 'french', ...arched }),
      opening('N', -8, 'window', 1, 1.5, 0.8, arched), opening('N', -2, 'window', 1, 1.5, 0.8, arched), opening('E', -3.5, 'window', 1, 1.5, 0.8, arched), opening('W', 3, 'window', 1, 1.5, 0.8, arched),
    ],
    rooms: [
      room('01', 'Long room', [-11, -6, 4, -1], { floor: { kind: 'terracotta' }, ceiling: { kind: 'beams' } }, [put('sofa', [1.4, -3.4], 270), put('farmhouse-table', [-5, -3.5]), put('lounge-chair', [-1.2, -4.6], 40), by('N', -6, -5, 'dresser', {})]),
      room('02', 'Hall', [-11, -1, -6, 8], { floor: { kind: 'terracotta' } }, [by('W', -11, 0, 'bookshelf', { w: 1.2 }), put('lounge-chair', [-8, 5], 130)]),
    ],
  }],
  roofs: [{ over: { x: -11, z: -6, w: 15, d: 5 }, y: 2.9, type: 'hip', ridge: 'x', pitch: 22, overhang: 0.35, finish: 'tile', color: TILE }, { over: { x: -11, z: -6, w: 5, d: 14 }, y: 2.9, type: 'hip', ridge: 'z', pitch: 22, overhang: 0.35, finish: 'tile', color: TILE }],
  site: [
    part({ type: 'arcade', from: [-5.78, 1.2], to: [4, 1.2], h: 2.6, deep: 1.8, bay: 1.75, on: 'columns', color: LIME, roofColor: TILE, floor: 'terracotta' }), part({ type: 'arcade', from: [6.2, 8.6], to: [6.2, 0.8], h: 2.7, bay: 2.5, on: 'piers', material: 'brick', color: '#b98a66' }),
    part({ type: 'garden-wall', path: [[-6, 8.6], [6.2, 8.6]], h: 2.5, material: 'render', color: LIME, coping: 'tile', copingColor: TILE, gates: [{ at: 6, w: 1.6, h: 2.1, head: 'round', kind: 'open' }] }),
    { type: 'patio', at: [0.2, 4.9], w: 11.4, d: 7, surface: 'terracotta' }, { type: 'pool', at: [0.4, 5], w: 4, d: 1.4 } as never, { type: 'path', path: [[-8.5, 8.4], [-8.5, 15]], w: 1.6, surface: 'stone' },
    { type: 'pond', at: [11, -3], w: 6, d: 9 }, part({ type: 'footbridge', from: [7.2, -4.2], to: [14.8, -4.2], style: 'stone', w: 1.4 }), part({ type: 'footbridge', from: [7.4, 0], to: [14.6, 0], style: 'timber', w: 1.1 }),
    ...[[-4.6, 7.6], [5, 7.6], [5, 2.6]].map(([x, z]) => part({ type: 'topiary', at: [x!, z!], shape: 'standard', w: 0.8, h: 1.8 })), { type: 'cypress', at: [8, 11] }, { type: 'cypress', at: [10, 11] }, { type: 'cypress', at: [12, 11] },
  ],
  entry: { level: 'l1', side: 'S', at: -8.5 },
});
