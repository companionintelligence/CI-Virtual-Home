import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const HARL = '#9b9d9c', FRAME = { frame: '#f1efe8', grid: '2x2' } as const, BODY = { x: -3.3, z: -3.3, w: 6.6, d: 6.6 };
/** A tiny house in a climbing row of four, each a little higher than the one before, with walls of brick between their roofs. */
export const closerow = example('closerow', 'House in a climbing row', {
  asDrawn: true, styleKey: 'cottage', palette: { wall: HARL, material: 'stucco', roof: '#43474b', trim: '#f1efe8', door: '#f0b91e' },
  lot: {
    w: 20, d: 24, street: 'S', ground: 'lawn',
    land: { heights: [[-10, 12, -1.45], [0, 12, -1], [10, 12, -0.6], [-10, 3.6, -0.75], [0, 3.6, -0.3], [10, 3.6, 0.1], [-10, -3.6, -0.55], [0, -3.6, -0.1], [10, -3.6, 0.3], [-10, -12, 0.2], [0, -12, 0.6], [10, -12, 1]], uneven: 0, street: { y: -1.1, climb: 0.043 } },
  },
  hero: { level: 'l1', at: [-2.9, 0.4], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    { id: 'l1', name: 'Ground floor', y: 0.4, height: 2.4, floor: 'oak', plinth: { h: 0.6, material: 'stucco', color: '#6f7172', proud: 0.02 }, footprint: [BODY], stairs: { type: 'timber', at: [2.7, 1.2], rot: 180, to: 'l2', w: 0.85, run: 3, autoVoid: true },
      openings: [opening('S', 1.7, 'door', 0.95, 2.05, 0, { color: '#f0b91e', id: 'front', canopy: { kind: 'gable', depth: 0.8 } }), opening('S', -1.2, 'window', 1.5, 1.25, 0.8, FRAME), opening('N', 0.8, 'door', 0.9, 2.05, 0, { leaf: 'glazed' }), opening('N', -1.6, 'window', 1.2, 1.1, 0.95, FRAME)],
      rooms: [room('01', 'Living room', [-3.3, -3.3, 3.3, 3.3], { floor: { kind: 'oak' } }, [put('sofa', [-1.2, 1.6], 180), put('round-dining-table', [-1.4, -1.7]), put('lounge-chair', [-2.5, 1], 90), by('W', -3.3, -2.6, 'open-shelving')])] },
    { id: 'l2', name: 'Bedroom', y: 3, height: 2.4, knee: 0.9, floor: 'oak', footprint: [BODY], openings: [],
      rooms: [room('02', 'Bedroom', [-3.3, -3.3, 3.3, 3.3], { floor: { kind: 'oak' } }, [put('platform-bed', [-1.8, 0], 90), put('writing-desk', [0.2, 2.2], 180), put('task-chair', [0.2, 1.4]), put('lounge-chair', [0.4, -2], 40)])] },
  ],
  roofs: [{ over: BODY, y: 3.9, type: 'gable', ridge: 'x', pitch: 45, overhang: 0.3, finish: 'tile', color: '#43474b', dormers: [{ side: 'S', at: 0.2, w: 1.5, h: 1.9, style: 'gable' }, { side: 'N', at: -0.6, w: 1.8, h: 1.2, style: 'flat' }], chimney: { at: [-3.1, 0], w: 0.6, d: 0.9, material: 'brick', color: '#8d5a44' } }],
  features: [{ type: 'row', left: 2, right: 1, climb: 0.3, pairs: true, dormer: 1.3, doors: ['#7c8288', '#7a6552', '#8fa08c'] }],
  site: [{ type: 'path', path: [[1.7, 3.6], [1.7, 12]], w: 1.2, surface: 'gravel' }],
  entry: { level: 'l1', side: 'S', at: 1.7, stoop: { w: 1.5, depth: 0.8, material: 'concrete', color: '#a19f9a' } },
});
