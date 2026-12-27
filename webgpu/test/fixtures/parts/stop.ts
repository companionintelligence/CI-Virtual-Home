import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BOARD = '#5f7486', WHITE = '#f3f0e7', BLUE = '#2f6fb0';
/** A cottage at a bus stop: a brick shelter and one of steel, a pillar box, a flagpole, and a weathercock on the ridge. */
export const stop = example('stop', 'Cottage at the bus stop', {
  lot: { w: 28, d: 28, context: 'suburb' }, palette: { wall: BOARD, material: 'siding' as never, roof: '#5c4a3c', trim: WHITE, door: BLUE }, styleKey: 'cottage',
  hero: { level: 'l1', at: [-4.7, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 3, floor: 'oak', footprint: [{ x: -5, z: -3.5, w: 10, d: 7 }],
    openings: [opening('S', 0, 'door', 1, 2.2, 0, { color: BLUE, id: 'front' }), opening('S', -3, 'window', 1.8, 1.3, 0.9, { frame: WHITE, grid: '2x2' as never }), opening('S', 3, 'window', 1.8, 1.3, 0.9, { frame: WHITE, grid: '2x2' as never }), opening('E', 0, 'window', 1.4, 1.3, 0.9, { frame: WHITE })],
    rooms: [room('01', 'Living room', [-5, -3.5, 5, 3.5], { floor: { kind: 'oak' } }, [put('sofa', [-2.4, -1]), put('round-dining-table', [2.6, -0.2]), by('E', 5, -2.2, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -5, z: -3.5, w: 10, d: 7 }, y: 3, type: 'gable', ridge: 'x', pitch: 50, overhang: 0.3, finish: 'shingle' }],
  site: [
    { type: 'path', path: [[0, 4], [0, 14]], w: 1.4, surface: 'brick' }, part({ type: 'bus-shelter', at: [-7.4, 11.4], lamp: true }), part({ type: 'bus-shelter', at: [7.4, 11.4], style: 'steel', w: 4.2 }),
    part({ type: 'pillar-box', at: [2, 11.8], rot: 15 }), part({ type: 'flagpole', at: [8.6, 3.6], flag: ['#2f6f7a', '#e9b44c', '#2f6f7a', '#e9b44c'], h: 8 }), part({ type: 'weathercock', at: [3.6, 0] }),
  ],
  entry: { level: 'l1', side: 'S', at: 0 },
});
