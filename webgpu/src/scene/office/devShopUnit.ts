import { bench, by, opening, put, rack, room, run, table, around, wallX, wallZ, type Office } from './layout';

const SHEET = '#cbc9c3', FRAME = '#34323a', INK = '#33265a', AMBER = '#f0a030', PLASTER = '#efece6', ASH = '#cdb084';
const glass = { frame: FRAME, grid: 'none', surround: { kind: 'none' } } as const, panes = { style: 'glass', color: INK } as const;
const look = { style: 'modern', palette: { wood: ASH, fabric: '#6a6f86', accent: AMBER }, floor: { kind: 'concrete', color: '#b9b4aa' }, walls: { kind: 'paint', color: PLASTER }, fixtures: { fan: false }, lock: true } as const, felt = { kind: 'carpet', color: '#5d5f78' } as const, units = { top: 'terrazzo', color: '#5b5488' };

/** A unit in a business park. The team makes phone guides for museums, and shows one of its exhibitions at the end of the floor. */
export const devShopUnit: Office = {
  id: 'dev-shop-unit', name: 'Museum guide studio',
  stops: [
    { id: 'desk', level: 'l1', at: [-3.65, 2.4], y: 0.95, turn: 90 }, { id: 'table', level: 'l1', at: [0.1, -4.7], y: 0.8, turn: 0 },
    { id: 'studio', level: 'l1', at: [-4.4, -5.9], y: 1.0, turn: 0 }, { id: 'server', level: 'l1', at: [-8.2, -6.14], y: 0.98, turn: 0 },
  ],
  spec: {
    id: 'dev-shop-unit', name: 'Museum guide studio', author: 'Companion Intelligence', use: 'office', office: { headcount: 11, company: 'curatory' }, defaults: 2, styleKey: 'modern',
    lot: { w: 30, d: 25, ground: 'lawn', context: 'suburb', street: 'S', sidewalk: { material: 'concrete', width: 1.8 }, streetFurniture: ['bike-rack', 'bollard'] },
    palette: { wall: SHEET, trim: FRAME, roof: '#54535c', accent: AMBER, material: 'corrugated', door: INK, interior: PLASTER, keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 210 },
    levels: [{
      id: 'l1', name: 'Unit', y: 0, height: 4.3, floor: 'concrete', interior: PLASTER,
      footprint: [{ x: -10, z: -6.5, w: 20, d: 13, material: 'corrugated', color: SHEET }],
      openings: [
        opening('S', -8.2, 'door', 1.9, 2.4, 0, { style: 'entry', leaf: 'french', transom: 0.6, color: INK, id: 'front', ...glass }),
        ...[-4.1, 0.6, 5.3].map((x) => opening('S', x, 'glass', 4.2, 2.95, 0.12, glass)), opening('W', 5, 'window', 2, 2.4, 0.6, glass), opening('W', 2.1, 'window', 0.9, 1.2, 1.8, glass),
        opening('N', -4.4, 'window', 2.6, 1.1, 1.95, glass), opening('N', 0.1, 'window', 3.2, 2.1, 0.9, glass), opening('N', 3.8, 'window', 1.4, 2.1, 0.9, glass), opening('N', 7.6, 'window', 1.8, 1.75, 1.25, glass), opening('E', -3.6, 'window', 2.4, 2.3, 0.7, glass),
      ],
      partitions: [
        wallX(-2.9, -10, -6.4, [[-7, 0.92]], panes), wallX(-2.9, -6.4, -2.4, [[-3, 0.92]], panes), wallX(-2.9, -2.4, 2.6, [[2, 0.92]], panes), wallX(-2.9, 2.6, 5, [[4.4, 0.92]], panes),
        wallZ(-6.4, -6.5, -2.9), wallZ(-2.4, -6.5, -2.9), wallZ(2.6, -6.5, -2.9), wallZ(5, -6.5, -2.9), wallX(-1.9, 5.8, 7.9, [], { style: 'slats', color: ASH }),
        wallX(3.1, -10, -6.4), wallZ(-6.4, 3.1, 6.5, [[4.8, 1.6]], { doorStyle: 'cased' }), wallZ(-8, 1.1, 3.1, [[2.1, 0.85]], { doorStyle: 'glazed', doorColor: INK }), wallX(1.1, -10, -8),
      ],
      rooms: [
        room('01', 'Reception', [-10, 3.1, -6.4, 6.5], { ...look, program: 'foyer', walls: { kind: 'paint', color: PLASTER, feature: { side: 'N', kind: 'timber', color: ASH } } }, [
          put('reception-desk', [-8.75, 4.4], 0, { w: 1.9, panel: INK }), put('task-chair', [-8.8, 3.68], 8, { color: '#6a6f86' }), by('N', 3.1, -8.95, 'framed-poster', { colors: [INK, '#efe6d8', AMBER, '#7461d7'], variant: 0, y: 1.31 }), by('N', 3.1, -8.1, 'framed-poster', { colors: ['#7461d7', '#efe6d8', INK, AMBER], variant: 2, y: 1.31 }),
          put('door-mat', [-8.2, 5.85], 180, { w: 1.7, d: 0.9 }), put('fiddle-leaf', [-6.95, 3.62], 0, { w: 0.8, d: 0.8, h: 2 }), put('pendant-lamp', [-9.2, 4.4], 0, { drop: 1.1, color: INK }), put('pendant-lamp', [-8.3, 4.4], 0, { drop: 1.1, color: INK }),
        ]),
        room('02', 'Phone Booth', [-10, 1.1, -8, 3.1], { ...look, program: 'study', floor: felt, walls: { kind: 'paint', color: '#6d6490' } }, [by('N', 1.1, -9.15, 'writing-desk', { w: 1.1, d: 0.55 }), put('laptop', [-9.15, 1.5], -3, { y: 0.75 }), put('conference-chair', [-9.1, 2.2], 174, { color: AMBER }), by('N', 1.1, -9.15, 'pin-board', { w: 1.1, h: 0.7, y: 1.5 })]),
        room('03', 'Comms Room', [-10, -6.5, -6.4, -2.9], { ...look, walls: { kind: 'paint', color: '#e6e6e4', feature: { side: 'N', kind: 'paint', color: '#565b7c' } } }, [
          ...rack('N', -6.5, -8.2), by('W', -10, -4.6, 'server-cabinet'), by('W', -10, -3.6, 'steel-shelving', { w: 1, load: ['boxes', 'bins', 'boxes', 'files'] }), by('E', -6.4, -5.4, 'steel-shelving', { w: 1.6, load: ['tins', 'bins', 'files', 'boxes'] }), put('bar-light', [-8.2, -4.6], 0, { w: 1.5, drop: 0.5 }),
        ]),
        room('04', 'Device Lab', [-6.4, -6.5, -2.4, -2.9], { ...look, program: 'studio' }, [
          by('N', -6.5, -4.4, 'drawer-bench', { w: 3.2, vise: false, color: '#5b5488' }), put('device-stands', [-5.3, -6.05], 0, { y: 0.92 }), put('device-stands', [-4.45, -6], 0, { y: 0.92, w: 0.6 }), put('laptop', [-3.6, -5.95], -8, { y: 0.92 }), put('work-stool', [-5, -5.35], 175), put('work-stool', [-3.7, -5.3], 190),
          by('W', -6.4, -4.3, 'steel-shelving', { w: 1.6, load: ['boxes', 'bins', 'tins', 'bins'] }), by('E', -2.4, -4.4, 'pin-board', { w: 1.8, h: 1.1 }), put('bar-light', [-4.4, -5.4], 0, { w: 2.2, drop: 0.9 }), put('paper-piles', [-3, -5.95], 20, { w: 0.35, d: 0.4, y: 0.92 }),
        ]),
        room('05', 'Meeting Room', [-2.4, -6.5, 2.6, -2.9], { ...look, program: 'meeting', seats: 8, floor: felt }, [table([0.1, -4.7], 0, { w: 3, d: 1.15, seats: 8, chairs: { color: '#7461a7' } }), by('W', -2.4, -4.7, 'wall-screen', { w: 1.6, h: 0.92 }), by('E', 2.6, -5, 'whiteboard', { w: 2, h: 1.15 }), put('bar-light', [-0.6, -4.7], 0, { w: 1.4, drop: 0.9 }), put('bar-light', [0.9, -4.7], 0, { w: 1.4, drop: 0.9 })]),
        room('06', 'Huddle Room', [2.6, -6.5, 5, -2.9], { ...look, program: 'meeting', seats: 4, floor: felt }, [put('round-dining-table', [3.8, -4.9], 0, { r: 0.5 }), around([3.8, -4.9], 0.5, 4, 'conference-chair', { turn: 45, chairs: { color: AMBER } }), by('W', 2.6, -4.9, 'wall-screen', { w: 1.1, h: 0.63, y: 1.2 }), put('laptop', [3.85, -4.8], 30, { y: 0.75 }), put('pendant-lamp', [3.8, -4.9], 0, { drop: 1.6, color: INK })]),
        room('07', 'Kitchenette', [5, -6.5, 10, -1.9], { ...look, program: 'kitchen', floor: { kind: 'terrazzo' }, kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: true, top: 'terrazzo', color: '#5b5488' } }, [
          run('N', -6.5, 5.12, [['fridge', 0.8], ['counter-run', 0.75, units], ['sink-run', 1.8, units], ['dishwasher', 0.6], ['counter-run', 0.8, units]]), by('N', -6.5, 6.3, 'upper-cabinets', { w: 0.75, y: 1.45, color: '#5b5488' }), by('N', -6.5, 9.25, 'crockery-shelf', { w: 1.2 }),
          put('coffee-maker', [6.15, -6.05], 0, { y: 0.9 }), put('microwave', [9.4, -6.1], 0, { y: 0.9 }), put('kettle', [6.5, -6.02], 0, { y: 0.9 }),
          table([7.4, -3.75], 0, { w: 3, d: 0.95, seats: 8, chair: 'shell-chair', set: false }), put('fruit-bowl', [7.1, -3.75], 0, { y: 0.74 }), put('water-set', [7.9, -3.7], 10, { y: 0.74 }), ...[6.4, 7.4, 8.4].map((x) => put('enamel-lamp', [x, -3.75], 0, { drop: 1.6, color: AMBER })),
        ]),
        room('08', 'Open Office', [-10, -2.9, 10, 6.5], { ...look, program: 'workspace', seats: 14, ceiling: { kind: 'vault', rise: 3 } }, [
          bench([-4, 2.4], 90, 3, { w: 1.5, color: '#6a6f86' }), bench([0, 2.4], 90, 2, { w: 1.5, color: '#6a6f86' }), bench([4, 2.4], 90, 2, { w: 1.5, color: '#6a6f86' }),
          by('E', 10, 2.4, 'mural', { w: 6, h: 2.9, colors: ['#e8dcc8', INK, '#7461d7', AMBER, '#c9664a', '#7e9a92'] }), put('plinth', [8.3, 0.4], 270, { show: 'amphora' }), put('plinth', [8, 2.4], 270, { show: 'column', h: 1.7 }), put('plinth', [8.3, 4.4], 270, { show: 'ring' }), put('track-lights', [7.4, 1.2], 270, { w: 2.1, top: 4.2 }), put('track-lights', [7.4, 3.6], 270, { w: 2.1, top: 4.2 }),
          put('loveseat', [0.4, 5.75], 180, { color: '#7461a7' }), put('coffee-table', [0.4, 4.75], 0, { w: 1.1, d: 0.6 }), put('low-bookshelf', [4.6, 6.15], 180, { w: 1.6 }), put('fiddle-leaf', [-5.9, 5.97], 0, { w: 0.85, d: 0.85, h: 2.2 }), put('bird-of-paradise', [2.2, 5.85], 0, { w: 0.95, d: 0.95 }), put('rubber-plant', [-7.6, 0.6]), by('W', -10, -1.6, 'lockers', { w: 1.6 }),
          ...[-4, 0, 4].flatMap((x) => [1.7, 3.2].map((z) => put('bar-light', [x, z], 90, { w: 1.4, top: 4.2, drop: 1.6 }))), put('duct', [-0.5, -1.3], 0, { w: 14, top: 4.2 }),
        ]),
        room('09', 'Forecourt', [-6.4, 7, 9.4, 12.5], { program: 'outdoor', floorOffset: -0.11, lock: true }, [
          put('framed-poster', [0.6, 6.86], 0, { w: 2.8, h: 0.6, y: 3.56, colors: ['#efe6d8', AMBER, INK, '#7461d7'], variant: 2, mount: false }), put('car', [7.9, 9.85], 180, { color: '#6f8a8c', variant: 0 }),
          put('trough-planter', [-5.6, 7.5], 0, { w: 1.3 }), put('trough-planter', [2.7, 7.5], 0, { w: 1.3 }),
          put('garden-bench', [-3.8, 7.5], 0), put('garden-bench', [0.9, 7.5], 0),
        ]),
      ],
    }],
    roofs: [{ over: { x: -10, z: -6.5, w: 20, d: 13 }, y: 4.3, type: 'flat', parapet: 0.45, overhang: 0, color: '#54535c', trim: FRAME, finish: 'membrane', skylights: [{ at: [-2, 2.4], w: 2.4, d: 1.2 }, { at: [3.6, 2.4], w: 2.4, d: 1.2 }] }],
    facade: { zones: [], bands: [{ y: 3.35, h: 0.8, material: 'stucco', color: INK, proud: 0.07, sides: ['S'] }] },
    features: [{ type: 'porch', level: 'l1', side: 'S', from: -10, to: -6.4, depth: 2.4, roof: 'flat', roofColor: INK, posts: { style: 'steel', n: 2, color: FRAME }, rail: false, steps: false, floorColor: '#9d8562' }],
    site: [
      { type: 'path', path: [[-8.2, 8.85], [-8.2, 12.5]], w: 2, surface: 'concrete', color: '#b1aea5' },
      // A waiting terrace off the porch and two full-length visitor bays beside it.
      { type: 'patio', at: [-1.45, 8.35], w: 9.9, d: 3.1, surface: 'concrete', color: '#b1aea5' },
      { type: 'driveway', at: [6.4, 9.85], w: 5.8, d: 5.3, color: '#7d7c79' },
      ...[3.6, 6.4, 9.2].map((x) => ({ type: 'path' as const, path: [[x, 7.45], [x, 12.2]] as [number, number][], w: 0.09, color: '#ece9e0' })),
      { type: 'planting', kind: 'foundation', along: [[-5.8, 10.55], [2.8, 10.55]], depth: 1, layers: 2, mix: 'modern' },
      { type: 'tree', at: [-12.6, 8], species: 'maple', h: 6.6 }, { type: 'tree', at: [12.6, 8.4], species: 'maple', h: 6 }, { type: 'tree', at: [-12.4, -7], species: 'birch', h: 7 }, { type: 'tree', at: [12.6, -6], species: 'birch', h: 7.4 },
      { type: 'hedge', path: [[-14.2, -10.6], [14.2, -10.6]], h: 1.5, w: 0.8 }, { type: 'patio', at: [6.6, -8.4], w: 5.6, d: 3, surface: 'concrete', color: '#b9b5aa' }, { type: 'picnic-table', at: [6.6, -8.4], rot: 0 }, { type: 'patio', at: [-11.45, 7.25], w: 2.9, d: 3.3, surface: 'concrete', color: '#b1aea5' },
      { type: 'bicycle', at: [-11.95, 7.25], rot: 0 }, { type: 'bicycle', at: [-11, 7.25], rot: 180 },
    ],
    entry: { level: 'l1', side: 'S', at: -8.2 },
  },
};
