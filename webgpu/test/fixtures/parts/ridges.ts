import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const OAK = '#7c6f5e', BLACK = { frame: '#2b2d2e' } as const;
/** What stands on ridges: ventilators on a barn, and an open floor with a rail on a steep shed. */
export const ridges = example('ridges', 'On the ridge', {
  asDrawn: true, lot: { w: 36, d: 28 }, palette: { wall: '#ded6c5', material: 'stone', roof: '#8a4f38', trim: OAK, door: '#31453d' }, styleKey: 'farmhouse',
  hero: { level: 'l1', at: [-8, 2.6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [{
    id: 'l1', name: 'Barn and shed', y: 0, height: 3.4, floor: 'concrete', footprint: [{ x: -10, z: -3.5, w: 14, d: 7 }, { x: 6, z: -4.5, w: 5.4, d: 9, material: 'timber' }],
    openings: [opening('S', -3, 'door', 1.1, 2.2, 0, { color: '#31453d', id: 'front' }), ...[-8, -5.5, -0.5, 2].map((x) => opening('S', x, 'window', 1.1, 1.3, 1, BLACK)), opening('N', -6, 'window', 1.1, 1.3, 1, BLACK), opening('N', 0, 'window', 1.1, 1.3, 1, BLACK), opening('S', 8.7, 'glass', 2.4, 2.3, 0, { ...BLACK, edgeZ: 4.5 }), opening('E', 0, 'window', 1.6, 1.4, 1, { ...BLACK, edgeZ: 11.4 })],
    rooms: [
      room('01', 'Barn', [-10, -3.5, 4, 3.5], { floor: { kind: 'concrete' }, ceiling: { kind: 'vault' } }, [put('dining-table', [-3, 0]), put('sofa', [1.6, -2.4]), by('N', -3.5, -8.5, 'open-shelving'), put('writing-desk', [-8, -1])]),
      room('02', 'Shed', [6, -4.5, 11.4, 4.5], { floor: { kind: 'oak' }, ceiling: { kind: 'vault' } }, [put('lounge-chair', [8, 2.4], 200), put('writing-desk', [10.6, -3], 270)]),
    ],
  }],
  roofs: [
    { over: { x: -10, z: -3.5, w: 14, d: 7 }, y: 3.4, type: 'gable', ridge: 'x', pitch: 45, overhang: 0.35, finish: 'tile', color: '#8a4f38', tops: [{ kind: 'ventilator', at: -4, color: OAK }, { kind: 'ventilator', at: 4, w: 1.1, h: 1.5, top: 'pyramid', pitch: 52, color: OAK, ball: '#c9a24a' }, { kind: 'ladder', side: 'S', at: -5.6 }] },
    { over: { x: 6, z: -4.5, w: 5.4, d: 9 }, y: 3.4, type: 'gable', ridge: 'z', pitch: 55, overhang: 0.2, finish: 'seam', color: '#3d4144', tops: [{ kind: 'platform', at: 1, ladder: 'W' }] },
  ],
  entry: { level: 'l1', side: 'S', at: -3 },
});
