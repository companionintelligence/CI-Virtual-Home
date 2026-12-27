import { by, opening, put, room, run, table, wallX, wallZ } from '../../../src/scene/office/layout';
import type { HouseSpec } from '../../../src/scene/house/types';

const LARCH = '#a47a52', CHALK = '#ece7dc', SLATE = '#4a5258', MOSS = '#5e6f58';
const frame = { frame: '#33383a', grid: 'none' } as const;
const look = { style: 'modern', palette: { wood: '#b98d5e', fabric: '#6c7d78', accent: MOSS }, floor: { kind: 'white-oak', color: '#cdb48e' }, walls: { kind: 'paint', color: '#efece4' }, fixtures: { fan: false }, lock: true } as const;

/**
 * A walk-out: the lot falls four metres from the street to the garden. From above it is a low house with one storey; its bedrooms lie under that
 * in the hill and open to the garden. The hill is held beside the house by two walls that step down with it.
 */
export const walkout: HouseSpec = {
  id: 'slope-walkout', name: 'Walk-out over a garden', author: 'Companion Intelligence', styleKey: 'modern',
  lot: {
    w: 26, d: 40, ground: 'lawn', context: 'suburb', street: 'S',
    land: {
      heights: [[-13, 20, 0.1], [13, 20, 0], [-13, 6, -0.2], [13, 6, -0.35], [-13, -5, -3], [13, -5, -3.2], [-13, -19, -4.2], [13, -19, -4.4]], uneven: 0.1,
      pads: [
        // The street side lies level with the front door; behind the house the garden floor is a level lawn a storey lower.
        { rect: { x: -8.6, z: 3, w: 17.2, d: 6.5 }, y: -0.12, soft: 3 },
        { rect: { x: -9.4, z: -10.6, w: 18.8, d: 9.4 }, y: -3.5, wall: { kind: 'dry-stone' } },
      ],
    },
  },
  palette: { wall: CHALK, trim: '#3b4042', roof: SLATE, accent: MOSS, material: 'stucco', door: MOSS, interior: '#efece4', keep: ['wall', 'trim', 'accent', 'door'] },
  levels: [
    {
      id: 'garden', name: 'Garden Floor', y: -3.4, height: 3.4, floor: 'white-oak',
      footprint: [{ x: -6.5, z: -5, w: 13, d: 8.6, material: 'concrete', color: '#b9b5ab' }],
      openings: [opening('N', -4.4, 'slider', 2.6, 2.5, 0, frame), opening('N', -0.4, 'slider', 2.6, 2.5, 0, frame), opening('N', 4.2, 'slider', 3, 2.5, 0, frame), opening('E', -3.9, 'window', 1, 1.6, 0.9, frame)],
      partitions: [wallX(-0.6, -6.5, 6.5, [[-3, 0.92], [0.6, 0.92], [3.4, 1.4]]), wallZ(-2.4, -5, -0.6), wallZ(1.8, -5, -0.6), wallZ(-2.4, 0.9, 3.6), wallX(0.9, -6.5, 1.8, [[-4.4, 0.92], [0.9, 0.92]]), wallZ(1.8, 0.9, 3.6)],
      stairs: { type: 'timber', at: [2.35, 1.35], rot: 90, to: 'main', w: 1, riser: 'open', treadWood: 'oak', autoVoid: true },
      rooms: [
        room('01', 'Garden Bedroom', [-6.5, -5, -2.4, -0.6], { ...look, program: 'bed-guest' }, [by('W', -6.5, -2.9, 'upholstered-bed', { w: 1.6 }), put('patterned-rug', [-4.6, -2.9], 90, { w: 2.4, d: 1.8 })]),
        room('02', 'Bedroom', [-2.4, -5, 1.8, -0.6], { ...look, program: 'bed-guest' }, [by('W', -2.4, -2.8, 'upholstered-bed', { w: 1.4 }), by('S', -0.6, -1.1, 'bookshelf', { w: 1 })]),
        room('03', 'Garden Room', [1.8, -5, 6.5, -0.6], { ...look, program: 'living' }, [by('S', -0.6, 5.2, 'loveseat', { w: 1.6, color: '#6c7d78' }), put('round-coffee-table', [5.1, -2.6], 0, { r: 0.4 }), put('fiddle-leaf', [2.3, -4.4])]),
        room('04', 'Passage', [-6.5, -0.6, 6.5, 0.9], { ...look, program: 'hall' }, []),
        room('05', 'Utility', [-6.5, 0.9, -2.4, 3.6], { ...look, program: 'laundry', floor: { kind: 'concrete', color: '#a9a69e' } }, [by('S', 3.6, -4.6, 'steel-shelving', { w: 1.8, load: ['boxes', 'bins', 'tins', 'jars'] })]),
        room('06', 'Bathroom', [-2.4, 0.9, 1.8, 3.6], { ...look, program: 'bath', floor: { kind: 'tile', color: '#c9ccc7' } }, [by('S', 3.6, 1.2, 'shower-cubicle', { w: 0.9, d: 0.9 }), by('S', 3.6, 0.2, 'toilet'), by('S', 3.6, -1.1, 'vanity-sink', { w: 1.2 })]),
        room('07', 'Stair', [1.8, 0.9, 6.5, 3.6], { ...look, program: 'hall' }, []),
      ],
    },
    {
      id: 'main', name: 'Street Floor', y: 0, height: 3.3, floor: 'white-oak',
      footprint: [{ x: -6.5, z: -5, w: 13, d: 8.6, material: 'timber', color: LARCH }],
      openings: [
        opening('S', -0.4, 'door', 1.1, 2.4, 0, { style: 'entry', leaf: 'single', color: MOSS, id: 'front', canopy: { kind: 'flat', depth: 1.1, color: '#33383a' } }), opening('S', -4.4, 'window', 2.2, 1.2, 1.2, frame), opening('S', 4.4, 'window', 1.6, 1.2, 1.4, frame),
        opening('N', -3.6, 'slider', 4.2, 2.5, 0, frame), opening('N', 3.4, 'window', 4.4, 1.9, 0.6, frame), opening('E', -2.8, 'window', 1.8, 1.7, 0.8, frame), opening('W', -2.6, 'window', 1.4, 1.9, 0.6, frame),
      ],
      partitions: [wallX(0.6, -6.5, 1.5, [[-0.4, 1.3]], { doorStyle: 'cased' }), wallZ(-2.4, 0.6, 3.6, [[2.1, 0.92]]), wallZ(1.5, 0.6, 3.6, [[1.3, 1.1]], { doorStyle: 'cased' })],
      rooms: [
        room('08', 'Living Room', [-6.5, -5, 0.4, 0.6], { ...look, program: 'living' }, [by('W', -6.5, -0.7, 'bookshelf', { w: 1.6 }), put('sofa', [-3.6, -0.2], 180, { w: 2.3, color: '#6c7d78' }), put('patterned-rug', [-3.6, -2], 0, { w: 3, d: 2.2 }), put('round-coffee-table', [-3.6, -1.9], 0, { r: 0.45 }), put('club-chair', [-1.4, -2.2], 270, { color: '#a47a52' })]),
        room('09', 'Kitchen', [0.4, -5, 6.5, 0.6], { ...look, program: 'kitchen', kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: true, top: 'butcher', color: MOSS } }, [run('N', -5, 1.3, [['sink-run', 1.8, { top: 'butcher', color: MOSS }], ['dishwasher', 0.6], ['range', 0.6], ['counter-run', 1.2, { top: 'butcher', color: MOSS }], ['fridge', 0.7]]), table([3.4, -1.7], 0, { w: 1.9, d: 0.95, seats: 6, chair: 'shell-chair', set: false })]),
        room('10', 'Study', [-6.5, 0.6, -2.4, 3.6], { ...look, program: 'study' }, [by('S', 3.6, -4.4, 'office-desk', { w: 1.6 }), put('task-chair', [-4.4, 2.3], 0)]),
        room('11', 'Entry', [-2.4, 0.6, 1.5, 3.6], { ...look, program: 'foyer', floor: { kind: 'slate' } }, [put('door-mat', [-0.4, 3.0], 180, { w: 1, d: 0.6 }), by('W', -2.4, 1.2, 'bench', { w: 0.9 })]),
        room('12', 'Stair Head', [1.5, 0.6, 6.5, 3.6], { ...look, program: 'hall' }, []),
      ],
    },
  ],
  roofs: [{ over: { x: -6.5, z: -5, w: 13, d: 8.6 }, y: 3.3, type: 'shed', high: 'N', pitch: 7, overhang: 0.7, finish: 'seam', color: SLATE, trim: '#3b4042', gutters: true }],
  features: [],
  site: [
    { type: 'path', path: [[-0.4, 4.2], [-0.4, 20]], w: 1.5, surface: 'flagstone', color: '#aaa598' }, { type: 'driveway', at: [5.6, 13], w: 3.2, d: 14, surface: 'gravel', color: '#a89c88' }, { type: 'car', at: [5.6, 9.2], rot: 180, color: '#6f7f86' },
    { type: 'deck', at: [-3.6, -6.35], w: 5.4, d: 2.5, y: -0.12, color: '#9a7852', rails: 'all', railStyle: 'cable' },
    { type: 'patio', at: [0, -6.9], w: 12.6, d: 3.2, surface: 'flagstone', color: '#b3aea2' }, { type: 'patio-set', at: [4, -7], r: 1 }, { type: 'outdoor-sofa', at: [-3.6, -6], rot: 180 },
    { type: 'steps', from: [-8.4, -1.4], to: [-8.4, 5], w: 1.3, style: 'stone' },
    { type: 'path', path: [[2, -9.6], [2.4, -15], [5, -17]], w: 1, surface: 'gravel', smooth: true },
    { type: 'bed', poly: [[7.5, -0.6], [11.9, -0.6], [12, 2], [11.2, 5], [8.2, 5.2], [7.4, 2.4]], smooth: true, plants: 'mediterranean', rocks: '#a39c8e' },
    { type: 'pond', at: [-5.4, -14.6], w: 4.4, d: 3, shape: 'organic' }, { type: 'garden-bench', at: [-1.6, -15.4], rot: 60 },
    { type: 'planting', kind: 'border', along: [[8.6, -9.4], [8.6, -2]], side: 'right', depth: 1.2, mix: 'cottage' }, { type: 'planting', kind: 'border', along: [[-2, 5], [-2, 14]], side: 'right', depth: 1.4, mix: 'modern' },
    { type: 'tree', at: [-8.2, 12], species: 'birch', h: 7.5 }, { type: 'tree', at: [-10.4, 8.4], species: 'birch', h: 6.5 }, { type: 'tree', at: [9.4, -14], species: 'maple', h: 7 }, { type: 'tree', at: [-10.5, -13], species: 'broad', h: 8 }, { type: 'tree', at: [6.8, -17.4], species: 'cherry', h: 4.6 },
    { type: 'hedge', path: [[-12.4, 18], [-12.4, -18.6]], h: 1.3 }, { type: 'fence', path: [[12.6, 16], [12.6, -19.4]], style: 'slat-h', h: 1.3, color: '#8d7355' },
    { type: 'rock', at: [-8, -12.4], r: 0.6 }, { type: 'rock', at: [-7.2, -12.9], r: 0.35 }, { type: 'planting', kind: 'meadow', poly: [[-12, -16], [-1, -17], [4, -19], [-12, -19]] },
  ],
  entry: { level: 'main', side: 'S', at: -0.4 },
  hero: { level: 'main', at: [-6.1, -2.6], rot: 90 },
};
