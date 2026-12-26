import { by, opening, put, room } from '../../../src/scene/office/layout';
import { example } from './base';

const BRICK = '#5a3a38', INK = '#26364f', frame = { frame: INK, grid: 'vertical' } as const;
/** Three saw teeth in dark zinc over a brick hall. Their free east ends are glass too, so that the street sees them glow. */
export const lanterns = example('lanterns', 'Hall under glowing saw teeth', {
  asDrawn: true, lot: { w: 30, d: 28, street: 'S', ground: 'urban' }, palette: { wall: BRICK, material: 'brick', roof: '#5b6266', trim: INK, door: '#e58aa0' }, styleKey: 'industrial',
  hero: { level: 'l1', at: [-5.4, 3.6], rot: 90, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 0.9 },
  levels: [{
    id: 'l1', name: 'Hall', y: 0.1, height: 4.2, floor: 'concrete', footprint: [{ x: -6.2, z: -5.5, w: 12.4, d: 11 }],
    openings: [opening('S', -4.4, 'door', 1.1, 2.3, 0, { color: '#e58aa0', id: 'front' }), ...[-1.4, 1.2, 3.8].map((x) => opening('S', x, 'window', 1.6, 3.2, 0.5, frame)), ...[-3, 0, 3].map((z) => opening('E', z, 'window', 1.6, 3.2, 0.5, frame)), opening('W', 0, 'window', 1.6, 3.2, 0.5, frame)],
    rooms: [room('01', 'Hall', [-6.2, -5.5, 6.2, 5.5], { floor: { kind: 'concrete', color: '#a7a59d' }, ceiling: { kind: 'vault', rise: 3.2 }, walls: { kind: 'painted-brick', color: '#ece9e1' } }, [put('farmhouse-table', [0, 0.4]), by('N', -5.5, -3, 'steel-shelving', { w: 2 }), by('N', -5.5, 1, 'steel-shelving', { w: 2 }), put('work-stool', [0.4, 1.4]), put('writing-desk', [3.4, -2])])],
  }],
  roofs: [0, 1, 2].map((i) => ({ over: { x: -6.2, z: -5.5 + i * 11 / 3, w: 12.4, d: 11 / 3 }, y: 4.3, type: 'shed', high: 'N', pitch: 28, overhang: 0.08, finish: 'zinc', color: '#5b6266', gableGlass: ['N', 'E'] } as const)),
  site: [{ type: 'path', path: [[-4.4, 5.8], [-4.4, 14]], w: 1.4, surface: 'concrete' }],
  entry: { level: 'l1', side: 'S', at: -4.4 },
});
