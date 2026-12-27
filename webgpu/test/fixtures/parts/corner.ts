import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const GREEN = '#1f4637', TEAL = '#1d6f73';
/** A narrow house in a town, which looks over a square with trees. */
export const corner = example('corner', 'House on the square', {
  lot: { w: 16, d: 20, ground: 'urban', context: 'city', street: 'S', square: {} } as never, palette: { wall: '#cdb08a', material: 'brick', roof: '#4d545b', trim: '#ddd4c0', door: TEAL }, styleKey: 'cottage',
  hero: { level: 'l2', at: [2, 0], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Shop', y: 0.15, height: 3.4, floor: 'oak', footprint: [{ x: -5.5, z: -1, w: 11, d: 9 }], openings: [opening('S', 2, 'window', 3, 2.2, 0.5, { frame: GREEN }), opening('S', -3, 'door', 1, 2.2, 0, { color: TEAL, id: 'front' })],
    rooms: [room('01', 'Shop', [-5.5, -1, 5.5, 8], { floor: { kind: 'oak' } }, [by('N', -1, 0, 'open-shelving')])],
  }, {
    id: 'l2', name: 'Flat', y: 3.9, height: 2.8, floor: 'oak', footprint: [{ x: -5.5, z: -1, w: 11, d: 9 }], openings: [-3.6, 0, 3.6].map((x) => opening('S', x, 'window', 1.4, 1.8, 0.6, { frame: '#efeae0', grid: '2x2' } as never)),
    rooms: [room('11', 'Main room', [-5.5, -1, 5.5, 8], { floor: { kind: 'oak' } }, [put('sofa', [0, 2]), put('round-dining-table', [3, 5])])],
  }],
  roofs: [{ over: { x: -5.5, z: -1, w: 11, d: 9 }, y: 6.7, type: 'hip', pitch: 24, overhang: 0.2, finish: 'slate' as never, color: '#4d545b' }],
  entry: { level: 'l1', side: 'S', at: -3 },
});
