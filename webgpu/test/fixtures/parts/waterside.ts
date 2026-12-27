import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BOARD = '#6f675c', DARK = '#30363a', RED = '#a4553d';
/** A house on a lake: a jetty, a boat house over the water and a wall that folds away toward them. */
export const waterside = example('waterside', 'House on a lake', {
  lot: { w: 32, d: 30, ground: 'lawn', context: 'waterfront', water: { kind: 'lake', sides: ['N'] } }, palette: { wall: BOARD, material: 'timber', roof: '#565d61', trim: DARK, door: RED }, styleKey: 'scandi',
  hero: { level: 'l1', at: [-4.7, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.8, floor: 'oak', footprint: [{ x: -5, z: -3, w: 10, d: 6 }],
    openings: [opening('N', -1, 'slider', 6, 2.4, 0, { frame: DARK, folding: { to: 'left' } }), opening('S', 2.6, 'door', 1, 2.2, 0, { color: RED, id: 'front' }), opening('S', -2, 'window', 2.4, 1.4, 0.9, { frame: DARK, grid: 'none' })],
    rooms: [room('01', 'Living room', [-5, -3, 5, 3], { floor: { kind: 'oak' } }, [put('sofa', [-2.4, 0.6], 180), put('lounge-chair', [0.4, 0.8], 180), put('round-dining-table', [2.8, -0.4]), by('E', 5, 1.4, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -5, z: -3, w: 10, d: 6 }, y: 2.8, type: 'gable', ridge: 'x', pitch: 34, overhang: 0.3, finish: 'seam' }],
  site: [
    { type: 'deck', at: [-1, -5], w: 8, d: 3.6, h: 0.16 },
    part({ type: 'jetty', from: [-1, -6.8], to: [-1, -24], head: { w: 5, d: 2.4 }, boat: 'left', ropes: true }),
    part({ type: 'boat-house', at: [9, -19], rot: 180 }),
    { type: 'path', path: [[2.6, 3.3], [2.6, 15]], w: 1.4, surface: 'gravel' },
  ],
  entry: { level: 'l1', side: 'S', at: 2.6 },
});
