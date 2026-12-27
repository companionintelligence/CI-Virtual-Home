import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const WHITE = '#f6f6f2', BAY = 3.2;
const glazed = (side: 'N' | 'S') => Array.from({ length: 10 }, (_, i) => opening(side, -7.2 + i * 1.6, side === 'S' && i === 5 ? 'slider' : 'glass', 1.52, 2.36, 0, { frame: WHITE, ...(side === 'S' && i === 5 && { id: 'front' }) }));
/** A pavilion of glass under a folded roof: five small gables in a row over one long room. */
export const folded = example('folded', 'Pavilion under a folded roof', {
  asDrawn: true, lot: { w: 30, d: 28, street: 'S' }, palette: { wall: WHITE, material: 'stucco', roof: WHITE, trim: WHITE, door: '#d9a92e' }, styleKey: 'modern',
  hero: { level: 'l1', at: [-7.4, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [{
    id: 'l1', name: 'Pavilion', y: 0.3, height: 2.5, floor: 'terrazzo', footprint: [{ x: -8, z: -4, w: 16, d: 8 }], openings: [...glazed('S'), ...glazed('N')],
    rooms: [room('01', 'Pavilion', [-8, -4, 8, 4], { floor: { kind: 'terrazzo' }, ceiling: { kind: 'vault', color: WHITE } }, [put('sofa', [-4, -1.4], 0), put('lounge-chair', [-4.6, 1.2], 160), put('dining-table', [3.6, 0]), by('W', -8, -2, 'open-shelving'), put('writing-desk', [6.6, -2.4])])],
  }],
  roofs: Array.from({ length: 5 }, (_, i) => ({ over: { x: -8 + i * BAY, z: -4, w: BAY, d: 8 }, y: 2.8, type: 'gable', ridge: 'z', pitch: 25, overhang: 0.7, rake: 0.7, finish: 'seam', color: WHITE, soffit: WHITE, gableGlass: ['N', 'S'], spouts: 'free', thick: 0.06 } as const)),
  site: [{ type: 'path', path: [[0.8, 5], [0.8, 14]], w: 1.4, surface: 'gravel' }],
  entry: { level: 'l1', side: 'S', at: 0.8 },
});
