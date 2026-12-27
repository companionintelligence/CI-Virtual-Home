import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const WHITE = '#efece3', sash = { frame: WHITE, grid: '2x2' } as const;
/** An old house under a slate roof that waits for the rest of its slates. */
export const slates = example('slates', 'Missing slates', {
  asDrawn: true, lot: { w: 28, d: 26 }, palette: { wall: '#a4583f', material: 'brick', roof: '#59626d', trim: WHITE, door: '#3c5a4a' }, styleKey: 'farmhouse',
  hero: { level: 'l1', at: [-4, 0], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 3, floor: 'oak', footprint: [{ x: -5.8, z: -4.4, w: 11.6, d: 8.8 }],
    openings: [opening('S', 0, 'door', 1, 2.2, 0, { color: '#3c5a4a', id: 'front' }), ...[-3.6, 3.6].map((x) => opening('S', x, 'window', 1.1, 1.6, 0.8, sash)), ...[-3.6, 0, 3.6].map((x) => opening('N', x, 'window', 1.1, 1.6, 0.8, sash)), opening('E', 0, 'window', 1.1, 1.6, 0.8, sash)],
    rooms: [room('01', 'Parlour', [-5.8, -4.4, 5.8, 4.4], { floor: { kind: 'oak' } }, [put('sofa', [2, -2]), put('lounge-chair', [3.6, 1], 240), by('N', -4.4, -1.8, 'open-shelving'), put('writing-desk', [-4, 2.6], 90)])],
  }],
  roofs: [{ over: { x: -5.8, z: -4.4, w: 11.6, d: 8.8 }, y: 3, type: 'gable', ridge: 'x', pitch: 48, overhang: 0.3, finish: 'slate', color: '#59626d', missing: { side: 'S', patches: 17, field: { at: 3, w: 2.6, from: 0.3 } }, tops: [{ kind: 'ladder', side: 'S', at: 1.1 }] }],
  entry: { level: 'l1', side: 'S', at: 0 },
});
