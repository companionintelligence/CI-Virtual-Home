import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const LARCH = '#a88056', IRON = '#2b3033', TEAL = '#3f6f73';
/** A timber house by a pond: canopies of four kinds, footbridges, an orchard, terraces of vegetables, a glasshouse of its own and water kept from the roofs. */
export const orchard = example('orchard', 'House with an orchard', {
  lot: { w: 44, d: 34, ground: 'lawn', context: 'rural' }, palette: { wall: LARCH, material: 'timber', roof: '#565d61', trim: IRON, door: TEAL }, styleKey: 'scandi',
  hero: { level: 'l1', at: [-4.7, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.7, floor: 'oak', footprint: [{ x: -5, z: -3, w: 10, d: 6 }],
    openings: [opening('S', -2, 'slider', 3.4, 2.3, 0, { frame: IRON }), opening('S', 2.6, 'door', 1, 2.2, 0, { color: TEAL, id: 'front' }), opening('E', 0, 'window', 2.2, 1.6, 0.7, { frame: IRON, grid: 'none' }), opening('N', 1, 'slider', 2.6, 2.3, 0, { frame: IRON })],
    rooms: [room('01', 'Living room', [-5, -3, 5, 3], { floor: { kind: 'oak' }, ceiling: { kind: 'vault', rise: 2 } }, [put('sofa', [-2.4, -1]), put('lounge-chair', [-3.6, 1], 60), put('round-dining-table', [2.6, -0.2]), by('E', 5, -2.2, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -5, z: -3, w: 10, d: 6 }, y: 2.7, type: 'gable', ridge: 'x', pitch: 30, overhang: 0.3, finish: 'seam' }],
  features: [{ type: 'trusses', level: 'l1', at: [0, 0], count: 3 }],
  site: [
    part({ type: 'canopy', at: [-2, 5.2], w: 6, d: 3.6, h: 2.35, roof: 'mono', pitch: 6, posts: 'front', finish: 'slats', color: LARCH }), { type: 'patio', at: [-2, 5.2], w: 6.4, d: 3.8, surface: 'stone' },
    part({ type: 'canopy', at: [9.6, 1.6], w: 5.4, d: 5, h: 2.5, roof: 'gable', pitch: 26, color: LARCH, finish: 'shingle', lamps: 2 }), { type: 'patio', at: [9.6, 1.6], w: 5.6, d: 5.2, surface: 'gravel' },
    part({ type: 'canopy', at: [-11.4, 1], w: 5, d: 4, h: 2.6, roof: 'flat', posts: 'middle', post: 'branching', finish: 'planted', color: LARCH }), { type: 'patio', at: [-11.4, 1], w: 5.4, d: 4.4, surface: 'brick' },
    part({ type: 'canopy', at: [1, -4.6], w: 4, d: 2.6, h: 2.45, roof: 'mono', pitch: 7, posts: 'front', rot: 180, finish: 'glass', color: IRON, post: 'steel' }), { type: 'patio', at: [1, -4.8], w: 4.6, d: 3, surface: 'stone' },
    { type: 'pond', at: [-9, -9.5], w: 9, d: 5 }, part({ type: 'footbridge', from: [-6.6, -13.2], to: [-6.6, -5.8], style: 'steel', rise: 0.25 }), part({ type: 'footbridge', from: [-10.4, -13.2], to: [-10.4, -5.8], style: 'glass' }),
    part({ type: 'orchard', at: [11, -9.6], w: 12, d: 9, apart: 4 }), part({ type: 'terrace-beds', at: [-14.6, 8.2], w: 7, steps: 3, stair: 1, material: 'timber' }), part({ type: 'glasshouse', at: [0.6, -11], w: 5, d: 3, style: 'span', h: 2.7, color: TEAL, base: { material: 'brick' } }),
    part({ type: 'rain-tank', at: [5.8, -2.5], style: 'butt' }), part({ type: 'rain-tank', at: [-6.4, -2.2], style: 'timber' }), { type: 'path', path: [[2.6, 3.3], [2.6, 17]], w: 1.4, surface: 'gravel' },
  ],
  entry: { level: 'l1', side: 'S', at: 2.6 },
});
