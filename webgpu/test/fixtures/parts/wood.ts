import type { HousePart } from '../../../src/scene/house/parts';
import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BARK = '#5b4534', LARCH = '#c58a4c', RUST = '#7a4630', BLUE = '#4b4fa3';
/** A cabin beside an old oak, one limb of which goes in by its east wall and out by its north one, and palms that lean from the sea. */
export const wood = example('wood', 'Cabin with a limb', {
  lot: { w: 40, d: 36, context: 'rural' }, palette: { wall: BARK, material: 'timber', roof: RUST, trim: BARK, door: BLUE }, styleKey: 'scandi',
  hero: { level: 'l1', at: [-2.9, 1], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Cabin', y: 0.45, height: 3.3, floor: 'oak', footprint: [{ x: -3.3, z: -4, w: 6.6, d: 8 }],
    openings: [opening('W', 1.7, 'window', 2.4, 1.3, 0.9, { frame: BARK, grid: 'none' }), opening('S', 0.6, 'door', 1, 2.2, 0, { color: BLUE, id: 'front' }), opening('S', -1.8, 'window', 1.4, 1.3, 0.9, { frame: BARK, grid: 'none' }), opening('E', 2.6, 'window', 1.2, 1.2, 0.9, { frame: BARK, grid: 'none' })],
    rooms: [room('01', 'Living cabin', [-3.3, -4, 3.3, 4], { floor: { kind: 'oak' }, walls: { kind: 'timber', color: LARCH } }, [put('sofa', [-1.9, 2.6], 180), put('round-dining-table', [1.6, 2]), by('N', -4, -1.4, 'open-shelving')])],
  }],
  roofs: [{ over: { x: -3.3, z: -4, w: 6.6, d: 8 }, y: 3.75, type: 'shed', high: 'E', pitch: 14, overhang: 0.35, finish: 'seam', color: RUST }],
  features: [{ type: 'tree-limb', level: 'l1', at: [6.2, -0.4], to: [-7.4, -1.7], y: 1.55, rise: 0.45, r: 0.21 }] satisfies HousePart[] as never,
  site: [
    { type: 'tree', species: 'old-oak', at: [6.2, -0.4], h: 15 } as never,
    ...([[-11, 9, 6.4], [-13.6, 11, 7.2], [-9.2, 12.4, 5.6]] as const).map(([x, z, h]) => ({ type: 'tree', species: 'wind-palm', at: [x, z], h, rot: 75 }) as never),
    { type: 'path', path: [[0.6, 4.3], [0.6, 17]], w: 1.2, surface: 'gravel' },
  ],
  entry: { level: 'l1', side: 'S', at: 0.6 },
});
