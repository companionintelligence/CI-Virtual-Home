import { by, opening, room, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec } from '../../../src/scene/house/types';
import { rooms } from './kit';

const BRICK = '#8f5b45', PALE = '#d8cfbf', DARK = '#38393a', RUST = '#a8552f';
const frame = { frame: DARK, grid: 'none' } as const;
const { look, bed, living, kitchen, plain, bath } = rooms({ style: 'modern', wood: '#8a6242', fabric: '#7a6a5a', accent: RUST, wall: '#efe9de', floor: 'oak', tone: '#a87f55' });

/**
 * Above its street: the hill rises from the kerb, so the car stays below, in a garage dug into it, whose roof is the terrace of the living room.
 * Two brick terraces with stairs between them lead up to the front door.
 */
export const uphill: HouseSpec = {
  id: 'slope-uphill', name: 'Above the street', author: 'Companion Intelligence', styleKey: 'modern',
  lot: {
    w: 26, d: 38, ground: 'lawn', context: 'suburb', street: 'S',
    land: {
      heights: [[-13, 19, -3.6], [13, 19, -3.5], [-13, 8, -2.1], [13, 8, -1.9], [-13, 0, -0.3], [13, 0, -0.2], [-13, -18, 1.4], [13, -18, 1.9]], uneven: 0.1,
      pads: [
        { rect: { x: -7.6, z: -8.6, w: 15.2, d: 10.4 }, y: -0.12, soft: 4.4 },
        { rect: { x: -9.6, z: 6.6, w: 8.5, d: 4 }, y: -1.72, wall: { kind: 'brick', color: BRICK } },
        { rect: { x: -9.6, z: 2, w: 8.5, d: 4.2 }, y: -0.12, wall: { kind: 'brick', color: BRICK } },
        { rect: { x: -0.4, z: 6.6, w: 7.2, d: 6 }, y: -3.42, wall: { kind: 'brick', color: BRICK } },
      ],
      street: { y: -3.6 },
    },
  },
  palette: { wall: PALE, trim: DARK, roof: '#4b4845', accent: RUST, material: 'stucco', door: RUST, interior: '#efe9de', keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [
    {
      id: 'garage', name: 'Garage', y: -3.35, height: 3.35, floor: 'concrete', footprint: [{ x: -0.4, z: -1.4, w: 6.8, d: 8, material: 'brick', color: BRICK }],
      openings: [opening('S', 3.1, 'garage', 4.8, 2.4, 0, { color: '#6b5a4a' })],
      partitions: [wallX(1, -0.4, 6.4, [[1.2, 0.92]])],
      stairs: { type: 'timber', at: [1.6, -0.55], rot: 90, to: 'main', w: 1, riser: 'closed', treadWood: 'oak', autoVoid: true },
      rooms: [room('01', 'Garage', [-0.4, 1, 6.4, 6.6], { ...look, program: 'garage', floor: { kind: 'concrete', color: '#a5a39c' } }, [by('E', 6.4, 5, 'steel-shelving', { w: 1.8, load: ['boxes', 'bins', 'tins', 'parts'] })]), plain('02', 'Stair', [-0.4, -1.4, 6.4, 1])],
    },
    {
      id: 'main', name: 'Living Floor', y: 0, height: 3.25, floor: 'oak', footprint: [{ x: -6.8, z: -6, w: 13.2, d: 8, material: 'stucco', color: PALE }],
      openings: [
        opening('S', -5.2, 'door', 1.05, 2.4, 0, { style: 'entry', leaf: 'single', color: RUST, id: 'front', canopy: { kind: 'flat', depth: 1, color: DARK } }), opening('S', -2.6, 'window', 1.6, 1.8, 0.6, frame), opening('S', 3.1, 'slider', 4.8, 2.5, 0, frame),
        opening('N', -5.2, 'window', 1.8, 1.5, 0.95, frame), opening('N', -2.7, 'window', 0.8, 0.7, 1.7, frame), opening('N', 3.4, 'window', 2.4, 1.5, 0.95, frame), opening('W', -3.8, 'window', 1.4, 1.5, 0.95, frame), opening('E', 0.4, 'window', 1.4, 1.9, 0.6, frame), opening('N', -0.9, 'door', 0.95, 2.4, 0, { leaf: 'glazed', color: DARK }),
      ],
      partitions: [wallX(-1.6, -6.8, 6.4, [[-5.2, 0.92], [-0.9, 1.1], [2.4, 1.6], [5.75, 0.92]]), wallZ(-3.6, -6, -1.6), wallZ(-3.9, -1.6, 2, [[-0.6, 1]], { doorStyle: 'cased' }), wallZ(-1.8, -6, -1.6, [[-3, 0.85]]), wallZ(0, -6, -1.6), wallX(0.1, 0.4, 6.4), wallZ(0.4, -1.6, 0.1, [[-0.75, 1]], { doorStyle: 'cased' })],
      rooms: [
        living('03', 'Living Room', [-3.9, -1.6, 6.4, 2], 'S', [-1.6, 0.9]), plain('04', 'Entry', [-6.8, -1.6, -3.9, 2], 'foyer', true), bed('05', 'Garden Bedroom', [-6.8, -6, -3.6, -1.6], 'W'), bath('08', 'Bathroom', [-3.6, -6, -1.8, -1.6], 'W'), plain('06', 'Garden Lobby', [-1.8, -6, 0, -1.6]), kitchen('07', 'Kitchen', [0, -6, 6.4, -1.6], 'N', 0.3, [4.6, -3.2], 4),
      ],
    },
  ],
  roofs: [{ over: { x: -6.8, z: -6, w: 13.2, d: 8 }, y: 3.25, type: 'flat', parapet: 0.25, overhang: 0.35, color: '#4b4845', trim: DARK, finish: 'membrane' }],
  features: [{ type: 'terrace', level: 'main', rect: { x: -0.4, z: 2, w: 6.8, d: 4.6 }, rail: 'metal', railColor: DARK, floorColor: '#a08a70' }],
  site: [
    { type: 'driveway', at: [3.1, 12.8], w: 5, d: 12.4, surface: 'brick', color: '#8a7466' }, { type: 'car', at: [1.9, 10], rot: 180, color: '#7a3f30' },
    { type: 'steps', from: [-5.2, 14.2], to: [-5.2, 10.3], w: 1.6, style: 'brick', color: BRICK }, { type: 'steps', from: [-5.2, 9.4], to: [-5.2, 6], w: 1.6, style: 'brick', color: BRICK }, { type: 'path', path: [[-5.2, 14.3], [-5.2, 19]], w: 1.6, surface: 'brick', color: '#96604c' },
    { type: 'path', path: [[-5.2, 10.4], [-5.2, 9.3]], w: 1.6, surface: 'brick', color: '#96604c' }, { type: 'path', path: [[-5.2, 6.1], [-5.2, 2.4]], w: 1.6, surface: 'brick', color: '#96604c' },
    { type: 'planting', kind: 'border', along: [[-9.2, 8.4], [-6.3, 8.4]], side: 'both', depth: 1.3, mix: 'mediterranean' }, { type: 'planting', kind: 'border', along: [[-3.9, 8.4], [-1.6, 8.4]], side: 'both', depth: 1.3, mix: 'mediterranean' }, { type: 'planting', kind: 'border', along: [[-9.2, 5.2], [-6.4, 5.2]], side: 'both', depth: 0.7, mix: 'cottage' },
    { type: 'garden-bench', at: [-2.6, 5.2], rot: 180 }, { type: 'tree', at: [-8.4, 3.4], species: 'olive', h: 3.6 }, { type: 'outdoor-sofa', at: [4.6, 4.8], rot: 180, y: 0 },
    { type: 'tree', at: [10.2, 6], species: 'maple', h: 7 }, { type: 'tree', at: [-11, 13], species: 'cherry', h: 4.8 }, { type: 'tree', at: [9, -13.5], species: 'broad', h: 8.5 }, { type: 'tree', at: [-9, -14], species: 'birch', h: 7 },
    { type: 'planting', kind: 'border', along: [[7.6, 14], [7.6, 18]], side: 'left', depth: 1.6, mix: 'modern' }, { type: 'patio', at: [-1, -7.6], w: 7, d: 2.8, surface: 'brick', color: '#96604c' }, { type: 'patio-set', at: [-2.6, -7.6], r: 1 },
    { type: 'steps', from: [2.6, -8.4], to: [2.6, -11.6], w: 1.3, style: 'brick', color: BRICK, rail: 'none' }, { type: 'planting', kind: 'meadow', poly: [[-6, -12.5], [6, -12.5], [8, -17.5], [-8, -17.5]] }, { type: 'hedge', path: [[-12.4, 16], [-12.4, -18.4], [12.4, -18.4], [12.4, 4]], h: 1.5 },
  ] as HouseSpec['site'],
  entry: { level: 'main', side: 'S', at: -5.2 }, hero: { level: 'main', at: [-3.4, -1.2], rot: 0 },
};
