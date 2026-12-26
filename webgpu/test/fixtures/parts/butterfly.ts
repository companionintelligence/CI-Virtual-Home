import { by, opening, put, room } from '../../../src/scene/office/layout';
import type { Roof } from '../../../src/scene/house/types';
import { example } from './base';

const EARTH = '#b9764a', STEEL = '#7a4630', PINE = '#c99a63', FRAME = { frame: '#3a2e28' }, HALL = { ceiling: { kind: 'vault', rise: 1.9, color: PINE }, floor: { kind: 'concrete', color: '#b8a48e' } } as const;
const wing = (x: number, high: 'E' | 'W'): Roof => ({ over: { x, z: -4.5, w: 11.5, d: 9 }, y: 2.5, type: 'shed', high, pitch: 9, overhang: 1.4, rake: 1.4, finish: 'seam', color: '#8b8a84', trim: STEEL, soffit: PINE, spouts: 'basin', gutters: false, gableGlass: ['N'] });
/** A long low house whose roof folds down to a valley across its middle, open to the north. At each end of the valley a spout pours into a stone basin. */
export const butterfly = example('butterfly', 'House with a butterfly roof', {
  asDrawn: true, lot: { w: 40, d: 30, ground: 'desert', context: 'desert' }, palette: { wall: EARTH, material: 'stucco', roof: '#8b8a84', trim: STEEL, door: '#7a2f3f' }, styleKey: 'modern',
  hero: { level: 'l1', at: [-10.4, 0], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.5, floor: 'concrete', footprint: [{ x: -11.5, z: -4.5, w: 23, d: 9 }],
    openings: [
      opening('S', -0.9, 'door', 1.1, 2.2, 0, { color: '#7a2f3f', id: 'front' }), opening('S', 6, 'window', 3, 1.4, 0.8, FRAME), opening('S', -6, 'window', 2.4, 1.2, 0.9, FRAME),
      opening('N', -7.4, 'slider', 4, 2.3, 0, FRAME), opening('N', 7.4, 'slider', 5, 2.3, 0, FRAME), opening('N', 1.2, 'window', 1.2, 2.2, 0.1, FRAME), opening('E', 0, 'window', 2, 2.1, 0.3, FRAME),
    ],
    partitions: [{ from: [-2, -4.5], to: [-2, 4.5], doors: [{ at: 1.5, w: 0.9, h: 2.1 }] }, { from: [2, -4.5], to: [2, 4.5], doors: [{ at: 1.5, w: 1.6, h: 2.2 }] }],
    rooms: [
      room('01', 'Hall', [-2, -4.5, 2, 4.5], HALL, [by('W', -2, -2, 'open-shelving')]),
      room('02', 'Living room', [2, -4.5, 11.5, 4.5], HALL, [put('sofa', [8.2, 1.4], 180), put('round-dining-table', [5, -1.6]), put('lounge-chair', [9.6, -1.2], 250), by('E', 11.5, 3, 'open-shelving')]),
      room('03', 'Bedroom', [-11.5, -4.5, -2, 4.5], HALL, [put('platform-bed', [-8, 1.6], 0), put('lounge-chair', [-5, -2], 140), by('W', -11.5, 3, 'open-shelving')]),
    ],
  }],
  roofs: [wing(-11.5, 'W'), wing(0, 'E')],
  site: [{ type: 'path', path: [[-0.9, 4.9], [-0.9, 15]], w: 1.5, surface: 'gravel' }],
  entry: { level: 'l1', side: 'S', at: -0.9 },
});
