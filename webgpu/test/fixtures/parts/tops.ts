import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const IRON = '#2b3033', frame = { frame: '#f1efe8', grid: '2x2' } as const, dark = { frame: IRON, grid: 'none' } as const;
/** Three roofs side by side: a pyramid with a cowl, a flat one with lanterns and panels, and two slopes that fall to one gutter. */
export const tops = example('tops', 'Lanterns, a cowl and the sun', {
  lot: { w: 34, d: 24, ground: 'lawn', context: 'rural' }, palette: { wall: '#ece7db', material: 'stucco', roof: '#8d5743', trim: '#f1efe8', door: '#4f6b5d', keep: ['wall', 'trim'] },
  hero: { level: 'l1', at: [-8.7, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.9, floor: 'oak', footprint: [{ x: -9, z: -2.5, w: 5, d: 5, h: 4.4 }, { x: -4, z: -3.5, w: 8, d: 6 }, { x: 4, z: -3.5, w: 7, d: 6 }],
    openings: [opening('S', -6.5, 'window', 1.6, 1.7, 0.8, frame), opening('W', 0, 'window', 1.2, 1.6, 0.8, frame), opening('S', -2, 'door', 1, 2.2, 0, { color: '#4f6b5d', id: 'front' }), opening('S', 1.4, 'slider', 3.4, 2.4, 0, { frame: IRON }), opening('S', 7.5, 'slider', 4.6, 2.4, 0, { frame: IRON }), opening('E', -0.5, 'window', 2.4, 1.4, 0.9, dark)],
    partitions: [{ from: [-4, -2.5], to: [-4, 2.5], doors: [{ at: 2.5, w: 1.2, h: 2.2 }] }, { from: [4, -3.5], to: [4, 2.5], doors: [{ at: 3.6, w: 1.6, h: 2.3 }] }],
    rooms: [
      room('01', 'Tower room', [-9, -2.5, -4, 2.5], { floor: { kind: 'oak' }, ceiling: { kind: 'vault', rise: 2.6 } }, [put('lounge-chair', [-7.4, 0.6], 60), put('lounge-chair', [-5.4, 0.8], 300), put('floor-lamp', [-8.4, -1.8]), by('N', -2.5, -6.4, 'open-shelving')]),
      room('02', 'Kitchen', [-4, -3.5, 4, 2.5], { floor: { kind: 'oak' } }, [put('dining-table', [0.4, 0.2], 90), put('sofa', [-2.4, -2.4]), by('N', -3.5, 1, 'open-shelving'), by('N', -3.5, 2.6, 'open-shelving')]),
      room('03', 'Studio', [4, -3.5, 11, 2.5], { floor: { kind: 'concrete' }, ceiling: { kind: 'vault', rise: 1.4 } }, [put('writing-desk', [7.5, -1.5]), put('task-chair', [7.5, -0.7], 180), by('N', -3.5, 5.6, 'open-shelving'), by('N', -3.5, 9.4, 'open-shelving')]),
    ],
  }],
  roofs: [
    { over: { x: -9, z: -2.5, w: 5, d: 5 }, y: 4.4, type: 'hip', pitch: 48, overhang: 0.15, finish: 'tile', color: '#a5644a', cowl: { h: 1.9, rot: 40 } },
    { over: { x: -4, z: -3.5, w: 8, d: 6 }, y: 2.9, type: 'flat', parapet: 0.35, finish: 'membrane', color: '#8f9290', skylights: [{ at: [-1.8, 0.9], w: 1.6, d: 1.6, lantern: { h: 0.7 } }, { at: [1.6, 0.9], w: 2.4, d: 1.4, lantern: { h: 0.35, roof: 'glass', color: '#f1efe8' } }], solar: { rows: 1, columns: 3 } },
    { over: { x: 4, z: -3.5, w: 3.5, d: 6 }, y: 2.9, type: 'shed', high: 'W', pitch: 12, overhang: 0.25, finish: 'seam', color: '#4b5155' }, { over: { x: 7.5, z: -3.5, w: 3.5, d: 6 }, y: 2.9, type: 'shed', high: 'E', pitch: 12, overhang: 0.25, finish: 'seam', color: '#4b5155', solar: { side: 'W', rows: 1 } },
  ],
  site: [{ type: 'patio', at: [4.4, 4.6], w: 12, d: 3.4, surface: 'stone' }, { type: 'path', path: [[-2, 2.8], [-2, 12]], w: 1.3, surface: 'gravel' }, { type: 'tree', at: [-10.6, 6], species: 'birch', h: 7 }],
  entry: { level: 'l1', side: 'S', at: -2 },
});
