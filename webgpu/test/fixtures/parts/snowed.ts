import { by, opening, put, room } from '../../../src/scene/office/layout';
import { hall } from './hall';
import { example } from './base';

const STONE = '#8d8578';
/** A stone cottage two days after snow fell, with what snow lies on: a porch roof, a dry stone wall, pickets, steps, a bench, bare trees and a hedge. */
export const snowed = example('snowed', 'Cottage in the snow', {
  lot: { w: 30, d: 28, street: 'S', winter: { snow: 0.13, trodden: [[[-3.4, 4.6], [-6, 6.4], [-8.4, 6.8]]] } }, palette: { wall: STONE, material: 'stone', roof: '#4c5257', trim: '#e6e0d2', door: '#8c2f2b' }, styleKey: 'cottage',
  hero: { level: 'l1', at: [-4.7, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.7, floor: 'oak', footprint: [{ x: -5, z: -3.5, w: 10, d: 7 }],
    openings: [opening('S', -3, 'window', 1.6, 1.4, 0.8, { frame: '#e6e0d2', grid: '2x2' as never }), opening('S', 3, 'window', 1.6, 1.4, 0.8, { frame: '#e6e0d2', grid: '2x2' as never }), opening('S', 0, 'door', 1, 2.15, 0, { color: '#8c2f2b', id: 'front' }), opening('E', 0, 'window', 1.4, 1.4, 0.8, { frame: '#e6e0d2' }), opening('N', 1, 'window', 2.2, 1.4, 0.8, { frame: '#e6e0d2' })],
    rooms: [room('01', 'Living room', [-5, -3.5, 5, 3.5], { floor: { kind: 'oak' } }, [put('sofa', [-2.4, -1]), put('lounge-chair', [-3.6, 1], 60), put('round-dining-table', [2.6, -0.2]), by('E', 5, -2.2, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -5, z: -3.5, w: 10, d: 7 }, y: 2.7, type: 'gable', ridge: 'x', pitch: 42, overhang: 0.35, finish: 'slate' as never }],
  features: [{ type: 'chimney', level: 'l1', at: [3.4, 0] } as never],
  site: [
    { type: 'path', path: [[0, 4], [0, 14]], w: 1.4, surface: 'stone' }, { type: 'fence', from: [-13, 12.6], to: [-1, 12.6], style: 'picket' } as never, { type: 'fence', from: [1, 12.6], to: [13, 12.6], style: 'picket' } as never,
    { type: 'wall-low', from: [-12.6, -6], to: [-12.6, 12], h: 1, material: 'stone' } as never, { type: 'hedge', from: [12.6, -6], to: [12.6, 11], h: 1.3 } as never,
    { type: 'tree', at: [-8, 7.6], species: 'apple' } as never, { type: 'tree', at: [8.6, 5.4], species: 'oak' } as never, { type: 'tree', at: [-9.6, -7.6], species: 'spruce' } as never, { type: 'tree', at: [7, -8.4], species: 'birch' } as never,
    { type: 'bench', at: [-3.4, 4.4] } as never, { type: 'pergola', at: [8, -1], w: 3, d: 3.4 } as never, { type: 'patio', at: [8, -1], w: 3.6, d: 4, surface: 'brick' }, { type: 'bed', at: [3.2, 4.6], w: 3, d: 0.9, mix: 'cottage' } as never,
    { type: 'deck', at: [0.6, -5.6], w: 5, d: 3.2, h: 0.4 } as never, { type: 'steps', at: [0.6, -7.5], w: 1.6, count: 2, rot: 180 } as never,
  ],
  entry: { level: 'l1', side: 'S', at: 0 },
});
/** The hall on a clear morning after a hard frost. */
export const frozen = { ...hall, id: 'parts-frozen', name: 'Hall in the frost', lot: { ...hall.lot, winter: { frost: 1 } } };
