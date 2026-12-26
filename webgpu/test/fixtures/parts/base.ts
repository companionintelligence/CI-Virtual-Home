import type { HouseSpec } from '../../../src/scene/house/types';
import { by, opening, put, room, type OfficeSpec } from '../../../src/scene/office/layout';

type Rest = Partial<OfficeSpec> & Pick<OfficeSpec, 'levels' | 'roofs' | 'entry'>;
/** A small building that shows a few parts in use, on a lot of its own. */
export const example = (id: string, name: string, { lot, palette, ...rest }: Omit<Rest, 'lot' | 'palette'> & { lot?: Partial<OfficeSpec['lot']>; palette?: Partial<OfficeSpec['palette']> }): HouseSpec => ({
  id: `parts-${id}`, name, author: 'Companion Intelligence', defaults: 2, styleKey: 'modern',
  lot: { w: 26, d: 24, ground: 'lawn', context: 'rural', street: 'S', ...lot },
  palette: { wall: '#e9e4d8', trim: '#f2efe6', roof: '#565d63', accent: '#c98797', material: 'stucco', door: '#4d6a58', interior: '#efece4', keep: ['wall', 'trim', 'accent', 'door'], ...palette },
  hero: { level: 'l1', at: [0, 0], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 }, site: [], ...rest,
});

const GREEN = '#2f5d4a', PALE = '#edebe4';
/** A plain cottage of one room, 10 by 6 m, whose north wall lies at `z`: what stands around it is what an example shows. */
export const cottage = (z: number): Pick<OfficeSpec, 'hero' | 'levels' | 'roofs' | 'entry'> => ({
  hero: { level: 'l1', at: [-4.7, z + 4], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Ground floor', y: 0, height: 2.9, floor: 'oak', footprint: [{ x: -5, z, w: 10, d: 6 }],
    openings: [opening('N', 0, 'slider', 3, 2.3, 0, { frame: PALE }), opening('N', -3.4, 'window', 1.4, 1.5, 0.8, { frame: PALE }), opening('S', 2.6, 'door', 1, 2.2, 0, { color: GREEN, id: 'front' }), opening('S', -2, 'window', 1.5, 1.5, 0.8, { frame: PALE })],
    rooms: [room('01', 'Living room', [-5, z, 5, z + 6], { floor: { kind: 'oak' } }, [put('sofa', [-2.4, z + 4.6], 180), put('round-dining-table', [1.4, z + 2.2]), by('E', 5, z + 4.4, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -5, z, w: 10, d: 6 }, y: 2.9, type: 'gable', ridge: 'x', pitch: 36, overhang: 0.25, finish: 'tile' as never }] as never,
  entry: { level: 'l1', side: 'S', at: 2.6 },
});
