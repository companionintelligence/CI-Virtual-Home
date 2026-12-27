import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BRICK = '#96604a', frame = { frame: '#eceae2', grid: '2x2' } as const;
/** A gardener's room in the corner of a walled garden. */
export const walledGarden = example('walled-garden', 'Walled garden', {
  lot: { w: 28, d: 24, street: 'S' }, palette: { wall: BRICK, material: 'brick', roof: '#6d6a66' }, styleKey: 'cottage',
  hero: { level: 'l1', at: [-6.4, -4.75], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Garden room', y: 0, height: 2.6, footprint: [{ x: -11, z: -5, w: 6, d: 7 }],
    openings: [opening('S', -8, 'door', 1.05, 2.15, 0, { leaf: 'glazed', color: '#4d6a58', id: 'front' }), opening('E', -1.5, 'slider', 2.6, 2.15, 0, { frame: '#eceae2' }), opening('S', -6.2, 'window', 0.9, 1.2, 0.9, frame), opening('S', -9.8, 'window', 0.9, 1.2, 0.9, frame), opening('W', -1.5, 'window', 1.4, 1.2, 0.9, frame)],
    rooms: [room('01', 'Garden room', [-11, -5, -5, 2], { floor: { kind: 'terracotta' }, ceiling: { kind: 'vault' } }, [put('farmhouse-table', [-8, -1.2], 90), by('W', -11, -3.6, 'bookshelf', { w: 1.2 }), put('lounge-chair', [-9.9, 1], 120), put('floor-lamp', [-10.5, 0.2]), by('N', -5, -9, 'dresser', {})])],
  }],
  roofs: [{ over: { x: -11, z: -5, w: 6, d: 7 }, y: 2.6, type: 'gable', ridge: 'z', pitch: 40, overhang: 0.22, finish: 'tile', color: '#a5644a' }],
  site: [
    part({ type: 'garden-wall', path: [[-5, 1.6], [12, 1.6], [12, -10.4], [-11, -10.4], [-11, -5]], h: 2.4, gates: [{ at: 4, w: 1.1, h: 2.1, head: 'round', color: '#4d6a58' }, { at: 11, w: 1.5, h: 1.3, kind: 'window', sill: 0.95, head: 'segmental' }, { at: 23, w: 2.1, head: 'moon', kind: 'open' }, { at: 39, w: 1.3, h: 2, kind: 'iron' }] }),
    part({ type: 'glasshouse', at: [5, -9.12], w: 7.5, d: 2.2, h: 2.35, eave: 1.65 }),
    part({ type: 'espalier', from: [7, 1.25], to: [11.6, 1.25], h: 2 }), part({ type: 'espalier', from: [-10.6, -10.05], to: [-3.6, -10.05], h: 2, shape: 'fan' }),
    part({ type: 'terrace-beds', at: [8, -1.4], w: 5.4, steps: 2, deep: 1.1, rise: 0.38, stair: 0, material: 'brick', color: BRICK }), part({ type: 'pleached', path: [[-10, 6], [-3, 6]], h: 3.2 }), part({ type: 'pleached', path: [[1, 6], [11, 6]], h: 3.2 }),
    ...[[-2.2, 0.6, 'ball'], [0.4, 0.4, 'ball'], [-3.5, -4.6, 'cone'], [-3.5, -7, 'cube'], [1, -6.4, 'standard'], [2.6, -5.6, 'cloud'], [-2.4, 4.2, 'column'], [0.4, 4.2, 'column'], [-2.6, -8.6, 'beehive']].map(([x, z, shape]) => part({ type: 'topiary', at: [x, z] as [number, number], shape: shape as 'ball', w: shape === 'column' ? 0.6 : 0.9 })),
    { type: 'path', path: [[-1, 9.6], [-1, -8]], w: 1.2, surface: 'brick' }, { type: 'path', path: [[-4.5, -1.5], [11.8, -4.4]], w: 1.1, surface: 'gravel' },
  ],
  entry: { level: 'l1', side: 'S', at: -8 },
});
