import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const IRON = '#2b3033', LARCH = '#b08a5e', BRICK = '#a9705a', frame = { frame: IRON, grid: 'none' } as const, all = { x: -6, z: -3.5, w: 12, d: 7 };
/** A long brick house: slatted leaves that slide before its glass, windows gathered in one frame, a lattice of brick, blades to the west and a hoist in the gable. */
export const facade = example('facade', 'House with shutters that slide', {
  lot: { w: 30, d: 24, ground: 'lawn', context: 'rural' }, palette: { wall: BRICK, material: 'brick', roof: '#4d5357', trim: '#3a3f41', door: LARCH, interior: '#f0ede5' },
  hero: { level: 'l1', at: [-5.7, -1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.8, floor: 'oak', footprint: [all],
    openings: [opening('S', -2.4, 'slider', 4.4, 2.4, 0, { frame: IRON }), opening('S', 3.2, 'door', 1, 2.3, 0, { color: LARCH, id: 'front' }), opening('E', 0.6, 'window', 2, 1.5, 0.8, frame), opening('N', -3, 'window', 1.6, 1.3, 1, frame), opening('W', 0, 'window', 1.8, 2, 0.4, frame)],
    rooms: [room('01', 'Living room', [-6, -3.5, 6, 3.5], { floor: { kind: 'oak' } }, [put('sofa', [-3, -0.4]), put('lounge-chair', [-0.8, 1], 250), put('dining-table', [3, -0.6], 90), by('N', -3.5, 0.5, 'open-shelving'), by('N', -3.5, 4.4, 'wardrobe')])],
  }, {
    id: 'l2', name: 'Upper floor', y: 3, height: 2.5, floor: 'oak', footprint: [all],
    openings: [opening('S', -4, 'window', 1.3, 1.5, 0.7, frame), opening('S', -2.4, 'window', 0.9, 1.5, 0.7, frame), opening('S', -0.8, 'window', 1.3, 1.5, 0.7, frame), opening('S', 3.2, 'window', 1.4, 1.5, 0.7, frame), opening('N', 0, 'window', 3, 1.3, 0.8, frame), opening('W', 0, 'door', 1.1, 2.1, 0, { color: LARCH })],
    rooms: [room('02', 'Loft', [-6, -3.5, 6, 3.5], { floor: { kind: 'oak' } }, [put('headboard-bed', [-3.6, -2.2]), put('bedside-table', [-2.2, -3.1]), put('writing-desk', [2, -2.6]), put('daybed', [3.6, 1.6])])],
  }],
  roofs: [{ over: all, y: 5.5, type: 'gable', ridge: 'x', pitch: 42, overhang: 0.12, finish: 'seam', solar: { side: 'S', rows: 1 } }],
  features: [
    { type: 'screen', level: 'l1', side: 'S', at: -2.1, w: 6.4, y: 0.06, h: 2.46, style: 'slats', color: LARCH, sliding: { w: 1.5, at: [-2.4, -0.85, 2.3] } },
    { type: 'window-frame', level: 'l2', side: 'S', at: -2.4, w: 4.7, y: 0.66, h: 1.6, depth: 0.32, panel: LARCH }, { type: 'window-frame', level: 'l2', side: 'S', at: 3.2, w: 1.46, y: 0.66, h: 1.6, depth: 0.32 },
    { type: 'screen', level: 'l1', side: 'E', at: 0.6, w: 3, y: 0.3, h: 2.4, style: 'brick', color: BRICK, gap: 0.08 }, { type: 'screen', level: 'l1', side: 'W', at: 0, w: 2.1, y: 0.3, h: 2.2, style: 'louvres', color: '#d9d5ca' },
    { type: 'screen', level: 'l2', side: 'N', at: 0, w: 3.4, y: 0.6, h: 1.7, style: 'battens', color: LARCH }, { type: 'hoist', level: 'l2', side: 'W', at: 0, y: 3.1 },
  ],
  site: [{ type: 'patio', at: [-2.4, 5.4], w: 6.4, d: 3.6, surface: 'brick' }, { type: 'path', path: [[3.2, 3.8], [3.2, 12]], w: 1.3, surface: 'gravel' }, { type: 'tree', at: [8.5, 4], species: 'birch', h: 7 }],
  entry: { level: 'l1', side: 'S', at: 3.2 },
});
