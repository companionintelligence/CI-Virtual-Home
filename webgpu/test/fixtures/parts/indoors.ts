import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const OAK = '#b98f61', GREEN = '#6f8377', IRON = '#2b3033', frame = { frame: '#f1efe8', grid: 'none' } as const, all = { x: -6, z: -4, w: 12, d: 8 };
/** A tall room with a stove, steps to sit on and a gallery that a lift goes to, a wall of doors with a seat in it, and a bed built into a wall. */
export const indoors = example('indoors', 'House with a warm middle', {
  lot: { w: 28, d: 24, ground: 'lawn', context: 'rural' }, palette: { wall: '#7b6a58', material: 'siding', roof: '#51565a', door: GREEN, trim: '#efebe0', keep: ['wall', 'trim'] }, styleKey: 'scandi',
  hero: { level: 'l1', at: [-5.7, 2.6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.7, floor: 'oak', footprint: [all],
    openings: [opening('S', -3.6, 'window', 2, 2, 0.5, frame), opening('S', 1.6, 'slider', 3.4, 2.4, 0, { frame: IRON }), opening('S', -0.9, 'door', 1, 2.2, 0, { color: GREEN, id: 'front' }), opening('E', 2.4, 'window', 1.6, 1.4, 0.9, frame), opening('W', 0.4, 'window', 1.6, 1.4, 0.9, frame)],
    partitions: [{ from: [2.6, -4], to: [2.6, 0.4], doors: [{ at: 3.6, w: 0.9, h: 2.1 }] }, { from: [2.6, 0.4], to: [6, 0.4] }],
    rooms: [
      room('01', 'Living room', [-6, -4, 2.6, 4], { floor: { kind: 'oak' } }, [put('sofa', [-3.6, 1.2], 180), put('lounge-chair', [-1.6, 0.2], 270), put('coffee-table', [-3.5, 0]), put('dining-table', [1.4, 2], 90)]),
      room('02', 'Bed corner', [2.6, -4, 6, 0.4], { floor: { kind: 'oak' }, walls: { kind: 'paint', color: '#e8e2d4' } }, [put('bedside-cabinet', [5.7, -2.6], 270), put('single-bed', [5.3, -1]), put('floor-lamp', [3.1, -0.3]), put('cushioned-bench', [3.4, -2])]),
      room('03', 'Reading corner', [2.6, 0.4, 6, 4], { floor: { kind: 'oak' }, floorOffset: 0.42 }, [put('lounge-chair', [4.4, 2.8], 200, { y: 0.42 }), put('floor-lamp', [5.6, 3.5], 0, { y: 0.42 })]),
    ],
  }, {
    id: 'l2', name: 'Gallery', y: 2.95, height: 2.5, floor: 'oak', footprint: [all], voids: [{ x: -5.4, z: -0.6, w: 5.6, d: 4 }, { x: 0.7, z: -3.85, w: 1.5, d: 1.6 }],
    openings: [opening('S', -3.6, 'window', 2, 1.4, 0.8, frame), opening('W', -1, 'window', 1.6, 1.3, 0.9, frame), opening('E', 0, 'window', 2, 1.3, 0.9, frame)],
    rooms: [room('04', 'Gallery', [-6, -4, 6, 4], { floor: { kind: 'oak' }, ceiling: { kind: 'vault', rise: 2 } }, [put('writing-desk', [4, -2.6]), put('task-chair', [4, -1.9], 180), by('N', -4, -3.4, 'open-shelving'), by('N', -4, -2.2, 'open-shelving'), put('daybed', [4.4, 2.4])])],
  }],
  roofs: [{ over: all, y: 5.45, type: 'gable', ridge: 'x', pitch: 38, overhang: 0.25, finish: 'slate' }],
  features: [
    { type: 'stove', level: 'l1', at: [-0.9, -0.95], rot: 250, style: 'round' }, { type: 'cupboards', level: 'l1', from: [-6, -4], to: [-0.3, -4], h: 2.7, color: GREEN, doors: 'framed', nook: { at: 3, w: 1.5, color: '#c98f5a' } },
    { type: 'lift', level: 'l1', to: 'l2', at: [1.45, -3.05] }, { type: 'box-bed', level: 'l1', from: [2.6, -4], to: [6, -4], color: '#d8c19a', fabric: '#6e8590' },
    { type: 'indoor-steps', level: 'l1', at: [1.55, 3.05], rot: 270, w: 1.6, tiers: 1, rise: 0.42, deep: 0.8, stair: 'none', material: 'timber', color: OAK },
    { type: 'stove', level: 'l1', at: [-5.4, 0], rot: 90, style: 'tiled', h: 2, bench: 0 },
  ],
  site: [{ type: 'path', path: [[-0.9, 4.3], [-0.9, 12]], w: 1.3, surface: 'gravel' }],
  entry: { level: 'l1', side: 'S', at: -0.9 },
});
