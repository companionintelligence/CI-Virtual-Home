import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const HARL = '#e9e6dc', FRAME = { frame: '#f1efe8', grid: '2x2' } as const;
/** A narrow house of two low storeys with two more under a slate roof of 62 degrees, and a tall window in the top of its north gable. */
export const steep = example('steep', 'House under a steep roof', {
  asDrawn: true, lot: { w: 26, d: 30, street: 'S' }, palette: { wall: HARL, material: 'stucco', roof: '#5b6670', trim: '#f1efe8', door: '#2f5f8a' }, styleKey: 'cottage',
  hero: { level: 'l2', at: [-3.2, 2.4], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    { id: 'l1', name: 'Ground floor', y: 0, height: 2.4, floor: 'tile', footprint: [{ x: -3.8, z: -5.2, w: 7.6, d: 10.4 }], stairs: { type: 'timber', at: [3.1, 2.4], rot: 180, to: 'l2', w: 0.9, run: 3.2, autoVoid: true },
      openings: [opening('S', -2.4, 'door', 1, 2.05, 0, { color: '#2f5f8a', id: 'front' }), opening('S', 1, 'window', 0.9, 1.1, 0.8, FRAME), opening('N', -1.6, 'window', 0.9, 1.1, 0.8, FRAME), opening('W', 0, 'window', 0.9, 1.1, 0.8, FRAME)],
      rooms: [room('01', 'Kitchen', [-3.8, -5.2, 3.8, 5.2], { floor: { kind: 'tile' } }, [put('dining-table', [-1.4, 0.4], 90), by('W', -3.8, -3, 'open-shelving'), put('lounge-chair', [0.8, -3.6], 200), put('round-dining-table', [1.2, 3.6])])] },
    { id: 'l2', name: 'First floor', y: 2.6, height: 2.3, floor: 'oak', footprint: [{ x: -3.8, z: -5.2, w: 7.6, d: 10.4 }], stairs: { type: 'timber', at: [0.6, 2.2], rot: 0, to: 'l3', w: 0.9, run: 3.2, autoVoid: true },
      openings: [opening('S', -2.2, 'window', 0.9, 1.2, 0.7, FRAME), opening('S', 0.6, 'window', 0.9, 1.2, 0.7, FRAME), opening('N', -2, 'window', 0.9, 1.2, 0.7, FRAME), opening('E', -3.4, 'window', 0.9, 1.2, 0.7, FRAME)],
      rooms: [room('02', 'Living room', [-3.8, -5.2, 3.8, 5.2], { floor: { kind: 'oak' } }, [put('sofa', [-2.6, 0], 90), put('lounge-chair', [-1.6, -3.4], 160), put('writing-desk', [2.4, -4.2], 0), by('W', -3.8, 3.8, 'open-shelving')])] },
    { id: 'l3', name: 'Bedrooms', y: 5, height: 2.4, knee: 0.5, floor: 'oak', footprint: [{ x: -3.3, z: -5.2, w: 6.6, d: 10.4 }], stairs: { type: 'timber', at: [-0.6, -2.2], rot: 180, to: 'l4', w: 0.9, run: 3.2, autoVoid: true },
      openings: [opening('S', -1.2, 'window', 0.9, 1.2, 0.7, FRAME), opening('S', 1.2, 'window', 0.9, 1.2, 0.7, FRAME), opening('N', 1.2, 'window', 0.9, 1.2, 0.7, FRAME)],
      rooms: [room('03', 'Bedroom', [-3.3, -5.2, 3.3, 5.2], { floor: { kind: 'oak' } }, [put('platform-bed', [-1.9, 3.8], 90), put('lounge-chair', [1.9, 3.6], 200), put('platform-bed', [1.8, -3.8], 270), put('writing-desk', [-1.4, -4.4], 0)])] },
    { id: 'l4', name: 'Roof room', y: 7.6, height: 2.7, knee: 0.35, floor: 'oak', footprint: [{ x: -2, z: -5.2, w: 4, d: 10.4 }],
      openings: [opening('N', 0, 'window', 1, 2, 0.3, FRAME), opening('S', 0, 'window', 0.9, 1.2, 0.7, FRAME)],
      rooms: [room('04', 'Roof room', [-2, -5.2, 2, 5.2], { floor: { kind: 'oak' } }, [put('writing-desk', [0.9, -4], 90), put('task-chair', [0.2, -4], 270), put('daybed', [-1, 3.6], 90), put('lounge-chair', [1, 3.9], 200)])] },
  ],
  roofs: [{ over: { x: -3.8, z: -5.2, w: 7.6, d: 10.4 }, y: 5, type: 'gable', ridge: 'z', pitch: 62, overhang: 0.25, rake: 0.05, finish: 'slate', chimney: { at: [0, 4.2], w: 0.7, d: 0.9, h: 0.8, material: 'stucco', color: HARL } }],
  site: [{ type: 'path', path: [[-2.4, 5.4], [-2.4, 15]], w: 1.2, surface: 'gravel' }],
  entry: { level: 'l1', side: 'S', at: -2.4 },
});
