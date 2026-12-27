import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const GREEN = '#22402f', CREAM = '#e9dfc6', TRIM = '#f1eee4', sash = (side: 'S' | 'N' | 'W', at: number, h = 1.9): ReturnType<typeof opening> => opening(side, at, 'window', 1.1, h, 0.6, { frame: TRIM, grid: '2x2' as never });
/** A town house at the top of a stepped lane: an area with railings before its cellar kitchen, and steps down to the kitchen's own door. */
export const lane = example('lane', 'House over a lane', {
  lot: { w: 14, d: 26, ground: 'urban', context: 'city' }, palette: { wall: CREAM, material: 'stucco', roof: '#59616a', trim: '#d9d0bd', door: GREEN }, styleKey: 'craftsman',
  hero: { level: 'l1', at: [-3.4, 2.4], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    { id: 'l0', name: 'Garden floor', y: -2.77, height: 3, floor: 'tile', footprint: [{ x: -4, z: -4, w: 8, d: 8 }],
      openings: [opening('S', -2.6, 'window', 1.1, 1.3, 0.9, { frame: TRIM, grid: '2x2' as never }), opening('S', -0.5, 'door', 0.9, 2, 0, { color: GREEN, id: 'kitchen' })],
      rooms: [room('00', 'Kitchen', [-4, -4, 4, 4], { floor: { kind: 'tile' } }, [put('dining-table', [0, 0]), by('N', -4, -2, 'open-shelving')])] },
    { id: 'l1', name: 'Ground floor', y: 0.45, height: 3.3, floor: 'oak', footprint: [{ x: -4, z: -4, w: 8, d: 8 }],
      openings: [opening('S', 2.6, 'door', 1, 2.4, 0, { color: GREEN, id: 'front' }), sash('S', -2.6, 2.3), sash('S', -0.2, 2.3), sash('N', -2, 2.3), sash('N', 1.8, 2.3), sash('W', 0, 2)],
      rooms: [room('01', 'Living room', [-4, -4, 4, 4], { floor: { kind: 'oak' } }, [put('sofa', [-1.6, 1.4], 180), put('lounge-chair', [-3, -0.4], 60), by('E', 4, -2, 'open-shelving')])] },
  ],
  roofs: [{ over: { x: -4, z: -4, w: 8, d: 8 }, y: 3.75, type: 'gable', ridge: 'x', pitch: 35, overhang: 0.2, finish: 'slate' as never }],
  site: [
    part({ type: 'area', at: [0, 4.22], w: 8, d: 1.7, deep: 2.62, bridge: { at: 2.6, w: 1.7 }, steps: 'left', rail: GREEN }),
    part({ type: 'stepped-lane', from: [-5.7, 12.6], to: [-5.7, -9], drop: 2.8, w: 2 }), { type: 'patio', at: [0, 9.5], w: 8.4, d: 6, surface: 'flagstone' as never },
  ],
  entry: { level: 'l1', side: 'S', at: 2.6, stoop: { w: 1.6, depth: 1.1, steps: 3, material: 'stone' } as never },
});
