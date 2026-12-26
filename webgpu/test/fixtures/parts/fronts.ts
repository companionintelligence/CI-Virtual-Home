import type { HousePart } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const WHITE = '#f1efe8', TEAK = '#8a5a34', COPPER = '#b06a3c';
const parts: HousePart[] = [
  { type: 'wall-number', level: 'l2', side: 'S', at: -0.7, value: 5 }, { type: 'wall-number', level: 'l2', side: 'S', at: 5.55, value: 6 }, { type: 'wall-number', level: 'l1', side: 'S', at: 0.95, value: 28, size: 0.7, y: 1.6 },
  { type: 'panel-rail', level: 'l2', side: 'S', from: -5, to: -1.6, depth: 1.4 }, { type: 'panel-rail', level: 'l2', side: 'S', from: 1.2, to: 4.6, depth: 1.4, colors: ['#7fbfa8', '#e2725b', '#f0d264'] },
  { type: 'framed-wall', level: 'l1', side: 'E', from: -4.22, to: 4.22, columns: 3, h: 3.22, fields: ['b..'], fills: { b: { material: 'boards' } } },
  { type: 'framed-wall', level: 'l2', side: 'E', from: -4.22, to: 4.22, columns: 3, fields: ['.gb'], fills: { b: { material: 'boards' }, g: { material: 'render', color: '#8f8d86' } } },
  { type: 'framed-wall', level: 'l1', side: 'W', from: -4.22, to: 4.22, columns: 5, material: 'steel', fields: ['mg.gm'], fills: { m: { material: 'enamel', color: '#d9a92e' }, g: { material: 'enamel', color: '#6f8aa0' } } },
];
/** A small hotel by the sea with painted numbers and colored balconies, a concrete frame on its east side and enamel panels on its west side. */
export const fronts = example('fronts', 'House of many fronts', {
  lot: { w: 30, d: 28, context: 'suburb' }, palette: { wall: WHITE, material: 'stucco', roof: '#d9d5c8', trim: WHITE, door: TEAK }, styleKey: 'modern',
  hero: { level: 'l1', at: [-4.6, 0], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [
    { id: 'l1', name: 'Ground floor', y: 0, height: 3, floor: 'tile', footprint: [{ x: -6, z: -4, w: 12, d: 8 }],
      openings: [opening('S', -0.6, 'door', 1.1, 2.3, 0, { color: TEAK, id: 'front' }), opening('S', -3.6, 'window', 2.2, 1.6, 0.8, { frame: WHITE, grid: 'none' }), opening('S', 3.6, 'window', 2.2, 1.6, 0.8, { frame: WHITE, grid: 'none' }), opening('E', 0, 'window', 2.2, 2.1, 0.5, { frame: COPPER, grid: 'none' }), opening('E', -2.75, 'window', 1.2, 1.5, 0.9, { frame: COPPER, grid: 'none' }), opening('W', 0, 'window', 1.3, 2.4, 0.3, { frame: '#f6f6f2', grid: 'none' })],
      rooms: [room('01', 'Hall', [-6, -4, 6, 4], { floor: { kind: 'tile' } }, [put('sofa', [-2.4, -1]), put('round-dining-table', [2.6, -0.2]), by('N', -4, 2, 'open-shelving')])] },
    { id: 'l2', name: 'Upper floor', y: 3.22, height: 3, floor: 'oak', footprint: [{ x: -6, z: -4, w: 12, d: 8 }],
      openings: [opening('S', -3.4, 'door', 2.4, 2.2, 0, { kind: 'french', frame: WHITE, id: 'five' } as never), opening('S', 2.9, 'door', 2.4, 2.2, 0, { kind: 'french', frame: WHITE, id: 'six' } as never), opening('E', 2.75, 'window', 2.2, 1.5, 0.8, { frame: COPPER, grid: 'none' }), opening('E', 0, 'window', 0.8, 2.1, 0.4, { frame: COPPER, grid: 'none' })],
      rooms: [room('02', 'Bedroom', [-6, -4, 6, 4], { floor: { kind: 'oak' } }, [])] },
  ],
  roofs: [{ over: { x: -6, z: -4, w: 12, d: 8 }, y: 6.22, type: 'flat', overhang: 0 }],
  features: [{ type: 'balcony', level: 'l2', side: 'S', from: -5, to: -1.6, depth: 1.4, rail: 'none' }, { type: 'balcony', level: 'l2', side: 'S', from: 1.2, to: 4.6, depth: 1.4, rail: 'none' }, ...parts] as never,
  site: [{ type: 'path', path: [[-0.6, 4.4], [-0.6, 14]], w: 1.4, surface: 'stone' }],
  entry: { level: 'l1', side: 'S', at: -0.6 },
});
