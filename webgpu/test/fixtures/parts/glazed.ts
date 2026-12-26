import type { HousePart } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const WHITE = '#f2f0ea', ROSE = '#a65f4c', GREEN = '#2f6a4c';
/** A flower shop with a cold window beside a white hall: one opening of 4 x 8 m to the street, and one sheet of 3 x 4 m high in the gable behind. */
export const glazed = example('glazed', 'Hall with the tall window', {
  lot: { w: 30, d: 30, context: 'suburb' }, palette: { wall: WHITE, material: 'siding', roof: '#c9ccca', trim: WHITE, door: '#c08a2e' }, styleKey: 'modern',
  hero: { level: 'l1', at: [-3.1, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Hall and shop', y: 0, height: 7.4, floor: 'concrete' as never, footprint: [{ x: -3.5, z: -6, w: 7, d: 12 }, { x: 3.5, z: 0, w: 6, d: 6, h: 3.4, material: 'brick', color: ROSE } as never],
    openings: [opening('S', 0, 'window', 4, 8, 0.25, { frame: '#e9e7e0', grid: 'none', panes: 2 } as never), opening('N', 0, 'window', 3, 4, 4, { frame: '#a8231f', grid: 'none', panes: 1 } as never), opening('W', 3.6, 'door', 1, 2.3, 0, { color: '#c08a2e', id: 'front' }), opening('S', 5.7, 'window', 3, 2.6, 0.45, { frame: GREEN, grid: 'none', panes: 2 } as never), opening('S', 8.3, 'door', 1, 2.3, 0, { kind: 'glass', frame: GREEN, id: 'shop' } as never)],
    rooms: [room('01', 'Hall', [-3.5, -6, 3.5, 6], { floor: { kind: 'concrete' }, ceiling: { kind: 'vault', rise: 7 } } as never, [put('sofa', [-1.6, -2.5]), put('dining-table', [1.2, 1.5])]), room('02', 'Flower shop', [3.5, 0, 9.5, 6], { floor: { kind: 'tile' } }, [by('N', 0, 6, 'open-shelving'), put('round-dining-table', [5.6, 4.4])])],
    partitions: [{ from: [3.5, 0], to: [3.5, 6] }] as never,
  }],
  roofs: [{ over: { x: -3.5, z: -6, w: 7, d: 12 }, y: 7.4, type: 'gable', ridge: 'z', pitch: 40, overhang: 0.05, finish: 'seam', color: '#c9ccca' }, { over: { x: 3.5, z: 0, w: 6, d: 6 }, y: 3.4, type: 'flat', overhang: 0 }],
  features: [{ type: 'cold-window', level: 'l1', side: 'S', at: 5.7 }] satisfies HousePart[] as never,
  entry: { level: 'l1', side: 'W', at: 3.6 },
});
