import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const DARK = '#2c3134', BRICK = '#8f5a44';
/** A town house in its row: a canted bay over two storeys, an open stair along its party wall and a turning one above, a lantern over them, and a walled yard with water. */
export const townhouse = example('townhouse', 'House in a row', {
  lot: { w: 8.6, d: 26, ground: 'urban', context: 'city', row: 'both' }, palette: { wall: BRICK, material: 'brick', roof: '#565d61', trim: '#ece6d8', door: '#31505a' }, styleKey: 'craftsman',
  hero: { level: 'l1', at: [-3.6, 2.4], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    { id: 'l1', name: 'Ground floor', y: 0, height: 3, floor: 'oak', footprint: [{ x: -4, z: -5, w: 8, d: 10 }],
      openings: [opening('S', 2.9, 'door', 1, 2.3, 0, { color: '#31505a', id: 'front' }), opening('N', -1, 'slider', 4, 2.4, 0, { frame: DARK, folding: { to: 'both' } })],
      stairs: { type: 'L', at: [3.1, 3], rot: 180, to: 'l2', w: 0.95, run: 3, turn: 'left', autoVoid: true },
      rooms: [room('01', 'Living room', [-4, -5, 4, 5], { floor: { kind: 'oak' } }, [put('sofa', [-1.6, 1.4], 180), put('lounge-chair', [-3, -0.4], 60), put('dining-table', [-1.2, -3]), by('W', -4, -2.6, 'open-shelving')])] },
    { id: 'l2', name: 'First floor', y: 3.2, height: 2.8, floor: 'oak', footprint: [{ x: -4, z: -5, w: 8, d: 10 }],
      openings: [opening('S', 2.4, 'window', 1.1, 1.7, 0.7, { grid: '2x2' }), opening('N', -2, 'window', 1.2, 1.7, 0.7, { grid: '2x2' }), opening('N', 1.6, 'window', 1.2, 1.7, 0.7, { grid: '2x2' })],
      rooms: [room('02', 'Study', [-4, -5, 4, 5], { floor: { kind: 'oak' } }, [put('writing-desk', [-2.4, -2.6]), put('task-chair', [-2.4, -1.8], 180), put('daybed', [-3, 1]), by('W', -4, -4, 'open-shelving')])] },
  ],
  roofs: [{ over: { x: -4, z: -5, w: 8, d: 10 }, y: 6, type: 'flat', overhang: 0, skylights: [{ at: [2.4, -1], w: 1.6, d: 2.6, lantern: { h: 0.5, roof: 'glass', color: '#ece6d8' } }] }],
  features: [{ type: 'bay', level: 'l1', side: 'S', at: -1.6, w: 2.8, depth: 0.8, form: 'canted', roof: 'none' }, { type: 'bay', level: 'l2', side: 'S', at: -1.6, w: 2.8, depth: 0.8, form: 'canted', roof: 'hip' }],
  site: [
    { type: 'patio', at: [0, -8.9], w: 8, d: 7, surface: 'brick' }, { type: 'rill', at: [-2.8, -9], w: 0.45, d: 5 }, { type: 'pool', shape: 'basin', at: [1.2, -9.4], w: 2.6, d: 1.6, fountains: 1, jetH: 0.5 } as never,
    part({ type: 'garden-wall', path: [[-4.1, -5.3], [-4.1, -12.6], [4.1, -12.6], [4.1, -5.3]], h: 2.3, material: 'brick', color: BRICK }), part({ type: 'espalier', from: [0.4, -12.3], to: [3.8, -12.3], h: 2, shape: 'fan' }),
  ],
  entry: { level: 'l1', side: 'S', at: 2.9 },
});
