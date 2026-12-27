import { part } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const DARK = '#2b2524', STONE = '#d8d0bf', YELLOW = '#d8a72c', CREAM = '#eee6d3';
const row = (side: 'N' | 'E' | 'S' | 'W', at: number[]): ReturnType<typeof opening>[] => at.map((a) => opening(side, a, 'window', 1.4, 2, 0.8, { frame: '#1d1b1a', grid: 'none' }));
/** An office block with a shop door cut out of its corner, and on its roof a small house with a lawn and a white fence. */
export const rooftop = example('rooftop', 'House on an office block', {
  lot: { w: 24, d: 22, ground: 'urban', context: 'city' }, palette: { wall: DARK, material: 'brick', roof: '#a2592f', trim: STONE, door: YELLOW }, styleKey: 'modern',
  hero: { level: 'l3', at: [-4.5, -2], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.8 },
  levels: [
    { id: 'l1', name: 'Shop', y: 0, height: 4.2, floor: 'tile', footprint: [{ x: -7, z: -6, w: 14, d: 9 }, { x: -7, z: 3, w: 11, d: 3 }],
      openings: [opening('E', 4.5, 'door', 1.1, 2.5, 0, { color: YELLOW, id: 'front', edge: 4 } as never), opening('S', -4.4, 'window', 3.4, 2.8, 0.5, { frame: '#1d1b1a', grid: 'none' }), opening('S', 0.4, 'window', 3.4, 2.8, 0.5, { frame: '#1d1b1a', grid: 'none' }), opening('E', -1, 'window', 3.4, 2.8, 0.5, { frame: '#1d1b1a', grid: 'none' })],
      rooms: [room('01', 'Shop', [-7, -6, 7, 3], { floor: { kind: 'tile' } }, [put('dining-table', [0, -1])]), room('02', 'Shop front', [-7, 3, 4, 6], { floor: { kind: 'tile' } }, [])] },
    { id: 'l2', name: 'Offices', y: 4.4, height: 3.2, floor: 'carpet' as never, footprint: [{ x: -7, z: -6, w: 14, d: 12 }],
      openings: [...row('S', [-5, -2, 1, 4]), ...row('E', [-4, -1, 2, 4.6]), ...row('N', [-5, -2, 1, 4]), ...row('W', [-4, -1, 2])],
      rooms: [room('03', 'Offices', [-7, -6, 7, 6], { floor: { kind: 'carpet' } as never }, [])] },
    { id: 'l3', name: 'House', y: 7.9, height: 2.6, floor: 'oak', footprint: [{ x: -5.4, z: -5, w: 9, d: 6 }],
      openings: [opening('S', 1.6, 'door', 1, 2.2, 0, { color: YELLOW, id: 'home' }), opening('S', -2.8, 'window', 2.2, 1.3, 0.9, { frame: '#f4f1e8' }), opening('E', -2, 'window', 1.6, 1.3, 0.9, { frame: '#f4f1e8' }), opening('N', -2, 'window', 2.2, 1.3, 0.9, { frame: '#f4f1e8' })],
      rooms: [room('04', 'Living room', [-5.4, -5, 3.6, 1], { floor: { kind: 'oak' } }, [put('sofa', [-2.4, -2.6]), put('round-dining-table', [1.6, -2.4]), by('W', -5.4, -4, 'open-shelving')])] },
  ],
  roofs: [{ over: { x: -7, z: -6, w: 14, d: 12 }, y: 7.9, type: 'flat', overhang: 0, parapet: 0.35, color: '#8e8a80', trim: STONE } as never, { over: { x: -5.4, z: -5, w: 9, d: 6 }, y: 10.5, type: 'gable', ridge: 'x', pitch: 25, overhang: 0.35, finish: 'tile', color: '#a2592f' }],
  facade: { zones: [{ level: 'l3', material: 'stucco', color: CREAM }] } as never,
  site: [
    part({ type: 'corner-entrance', corner: [7, 6], w: 3, d: 3 }),
    { type: 'turf', at: [-0.9, 3.4], w: 10.6, d: 4, y: 7.9 } as never, { type: 'fence', path: [[-6.4, 1.6], [-6.4, 5.4], [6.4, 5.4], [6.4, -5.4], [4.2, -5.4]], y: 7.9, style: 'picket', h: 1 } as never,
    { type: 'patio', at: [1.6, 1.9], w: 1.6, d: 1.2, surface: 'stone', y: 7.9 } as never, { type: 'patio', at: [5, -1], w: 2.4, d: 11, surface: 'gravel', y: 7.9 } as never, { type: 'planter', at: [-4.6, 4.6], w: 1.1, d: 1.1, h: 0.7, y: 7.9 } as never, { type: 'tree', at: [-4.6, 4.6], species: 'apple', h: 3, y: 8.6 } as never,
  ],
  entry: { level: 'l1', side: 'S', at: 0 },
});
