import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BRICK = '#8a5a48', IRON = '#26313c', frame = { frame: IRON, grid: 'vertical' } as const;
/** Three saw teeth with north light over a workshop, its dock on the street and steps to sit on in the yard. */
export const sawtooth = example('sawtooth', 'Workshop with north light', {
  lot: { w: 30, d: 26, ground: 'urban', context: 'suburb' }, palette: { wall: BRICK, material: 'brick', roof: '#5a6166', door: '#c98797', trim: IRON }, styleKey: 'industrial',
  hero: { level: 'l1', at: [-7.75, 2.6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Workshop', y: 0, height: 3.4, floor: 'concrete', footprint: [{ x: -8, z: -4.5, w: 11, d: 10.5 }],
    openings: [
      opening('S', 1.4, 'door', 1.1, 2.4, 0, { leaf: 'glazed', color: '#c98797', id: 'front' }), opening('S', -5, 'garage', 3, 2.7, 0, { color: '#c9ccc8' }), opening('S', -1.4, 'window', 2.4, 2.1, 0.7, frame), opening('E', 1.6, 'slider', 4.4, 2.6, 0, { frame: IRON }),
      opening('E', -2.6, 'window', 1.8, 2.1, 0.7, frame), opening('W', -1, 'window', 2.4, 2.1, 0.7, frame),
    ],
    rooms: [room('01', 'Workshop', [-8, -4.5, 3, 6], { floor: { kind: 'concrete', color: '#a7a59d' }, ceiling: { kind: 'vault', rise: 1.8 }, walls: { kind: 'painted-brick', color: '#ece9e1' } }, [
      put('farmhouse-table', [-1.4, 0.4]), by('N', -4.5, -4.6, 'steel-shelving', { w: 2 }), by('N', -4.5, -2.2, 'steel-shelving', { w: 2 }), by('N', -4.5, 0.8, 'pinup-wall', {}), by('W', -8, -3, 'drawer-bench', { w: 2 }), put('work-stool', [-1.4, 1.4]), put('work-stool', [-2, -0.6]),
    ])],
  }],
  roofs: [-4.5, -1, 2.5].map((z) => ({ over: { x: -8, z, w: 11, d: 3.5 }, y: 3.4, type: 'shed', high: 'N', pitch: 24, overhang: 0.08, finish: 'seam', gableGlass: ['N'] })),
  site: [
    part({ type: 'loading-dock', at: [-5, 7.4], w: 3.6, d: 2.3, h: 0.9, steps: 'right' }), part({ type: 'canopy', at: [-5, 7.75], w: 4.6, d: 3, h: 3.5, roof: 'mono', pitch: 5, posts: 'front', color: '#d08a2c', roofColor: '#4b5155', soffit: '#b98f5f' }),
    part({ type: 'sitting-steps', at: [9.3, 3.6], rot: 0, w: 5.4, tiers: 3, stair: 'right', material: 'timber', cushions: '#4d6a78' }),
    part({ type: 'canopy', at: [8.2, -4.6], w: 6, d: 4.2, h: 2.6, roof: 'butterfly', pitch: 9, post: 'timber', color: '#a27b50', finish: 'planted', soffit: '#c39a62' }), part({ type: 'rain-tank', at: [12.4, -6.6], style: 'steel' }), part({ type: 'rain-tank', at: [3.75, -4], style: 'slim', rot: 90 }),
    { type: 'patio', at: [8.6, 0], w: 10.6, d: 11, surface: 'brick' }, { type: 'driveway', at: [-5, 10.8], w: 4.4, d: 4.4 }, { type: 'path', path: [[1.4, 6.3], [1.4, 13]], w: 1.5, surface: 'concrete' },
    { type: 'tree', at: [7, 7.6], species: 'birch', h: 7 }, { type: 'tree', at: [12.4, 8], species: 'birch', h: 6.4 },
  ],
  entry: { level: 'l1', side: 'S', at: 1.4 },
});
