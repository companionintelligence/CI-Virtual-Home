import { around, bench, by, opening, put, rack, room, run, table, wallX, wallZ, type Office } from './layout';

const BLUE = '#697f89', NAVY = '#1d3a51', ORANGE = '#d9582b', OAK = '#c39a62', PLASTER = '#eceae3', FROST = '#dfe5e4';
const frame = { frame: NAVY, grid: 'none', surround: { kind: 'casing', color: '#e9ebe6', w: 0.09, sill: 0.05 } } as const;
const look = { style: 'industrial', palette: { wood: OAK, fabric: '#4f6470', accent: '#f0b323' }, floor: { kind: 'white-oak', color: '#c9b08a' }, walls: { kind: 'paint', color: PLASTER }, fixtures: { fan: false }, lock: true } as const;
const slab = { kind: 'concrete', color: '#9ba09f' } as const, units = { top: 'butcher', color: NAVY };

/** A two-bay garage with an annex. A young team builds and tests battery packs for cargo bikes. */
export const garageLab: Office = {
  id: 'garage-lab', name: 'Cargo bike lab',
  stops: [
    { id: 'desk', level: 'l1', at: [3.9, -0.2], y: 0.95, turn: 0 }, { id: 'table', level: 'l1', at: [4.95, 2.8], y: 0.8, turn: 180 },
    { id: 'studio', level: 'l1', at: [-2.9, 2.5], y: 0.65, turn: 90 }, { id: 'server', level: 'l1', at: [-5, -3.84], y: 0.98, turn: 0 },
  ],
  spec: {
    id: 'garage-lab', name: 'Cargo bike lab', author: 'Companion Intelligence', use: 'office', office: { headcount: 5, company: 'pannierwell' }, defaults: 2, styleKey: 'industrial',
    lot: { w: 23, d: 21, ground: 'lawn', context: 'suburb', street: 'S' },
    palette: { wall: BLUE, trim: '#e9ebe6', roof: '#4a5156', accent: ORANGE, material: 'siding', door: ORANGE, interior: PLASTER, keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 160 },
    levels: [{
      id: 'l1', name: 'Garage', y: 0, height: 3.5, floor: 'concrete', interior: PLASTER,
      footprint: [{ x: -6.8, z: -4.2, w: 7.2, d: 9, material: 'board-and-batten', color: BLUE }, { x: 0.4, z: -2.6, w: 6.2, d: 6.6, h: 3.04, material: 'siding', color: FROST }],
      openings: [
        opening('S', -3.2, 'garage', 4.8, 2.6, 0, { color: '#dfe3e0' }), opening('S', 1.7, 'door', 1.05, 2.4, 0, { style: 'entry', leaf: 'glazed', color: ORANGE, lantern: true, id: 'front', canopy: { kind: 'flat', depth: 1, color: NAVY }, ...frame }),
        opening('S', 4.8, 'window', 2.3, 2.1, 0.55, frame), opening('W', 0.15, 'door', 0.95, 2.4, 0, { leaf: 'single', color: ORANGE, ...frame }), opening('N', -1.6, 'window', 1.3, 1.6, 1.2, frame),
        opening('N', 3.6, 'window', 3, 1.95, 0.85, frame), opening('E', -0.6, 'window', 2.2, 1.95, 0.85, frame), opening('E', 2.8, 'window', 1.3, 2.1, 0.55, frame),
      ],
      partitions: [
        wallX(-0.6, -6.8, 0.4, [[-4.05, 0.92], [-0.7, 1.1]], { doorColor: NAVY }), wallZ(-3.2, -4.2, -0.6), wallZ(0.4, -2.6, 4, [[0.45, 0.95], [2.95, 0.95]], { doorStyle: 'glazed', doorColor: NAVY }),
        wallX(1.6, 0.4, 3, [[1.7, 1]], { doorStyle: 'cased' }), wallX(1.6, 3, 6.6, [[3.65, 0.9]], { style: 'glass', color: NAVY }), wallZ(3, 1.6, 4),
      ],
      rooms: [
        room('01', 'Workshop Bay', [-6.8, -0.6, 0.4, 4.8], { ...look, program: 'garage', floor: slab, ceiling: { kind: 'timber', color: '#b99a6c' }, walls: { kind: 'timber', color: '#c7a877' } }, [
          put('cargo-bike', [-2.9, 2.35], 160, { color: ORANGE }), put('hazard-line', [-4.75, 2.4], 90, { w: 3.6 }), put('hazard-line', [-1.05, 2.4], 90, { w: 3.6 }), put('hazard-line', [-2.9, 4.4], 0, { w: 3.6 }),
          by('W', -6.8, 2.75, 'drawer-bench', { w: 3.4, color: '#c8452f' }), by('W', -6.8, 2.75, 'tool-wall', { w: 3.4, h: 1.2 }), put('battery-kit', [-6.35, 2.1], 90, { y: 0.92 }), put('work-stool', [-5.75, 1.7], 80), put('work-stool', [-5.7, 3.35], 100),
          by('N', -0.6, -5.2, 'steel-shelving', { w: 1.2, load: ['parts', 'bins', 'bins', 'parts'] }), by('N', -0.6, -2.35, 'steel-shelving', { w: 1.8, load: ['boxes', 'parts', 'bins', 'tins'] }), by('E', 0.4, 1.72, 'test-rig'), by('E', 0.4, 4.05, 'carton-stack', { w: 0.95 }),
          ...[-4.9, -2.9, -0.9].flatMap((x) => [0.9, 3.4].map((z) => put('bay-lamp', [x, z], 0, { drop: 0.55, color: NAVY }))),
        ]),
        room('02', 'Back Room', [-6.8, -4.2, -3.2, -0.6], { ...look, floor: slab, walls: { kind: 'paint', color: '#e4e6e2', feature: { side: 'N', kind: 'paint', color: '#4f6a78' } } }, [
          ...rack('N', -4.2, -5), by('W', -6.8, -2.2, 'steel-shelving', { w: 1.8, load: ['parts', 'bins', 'tins', 'boxes'] }), by('E', -3.2, -2.9, 'filing-cabinet', { drawers: 3, h: 1.02 }), by('E', -3.2, -2.05, 'carton-stack', { w: 0.8 }), put('bar-light', [-5, -2.3], 0, { w: 1.5, drop: 0.4 }),
        ]),
        room('03', 'Kitchenette', [-3.2, -4.2, 0.4, -0.6], { ...look, program: 'kitchen', floor: { kind: 'tile', color: '#c9ccc7' }, kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: true, top: 'butcher', color: NAVY } }, [
          run('N', -4.2, -3.1, [['fridge', 0.7], ['sink-run', 1.5, units], ['dishwasher', 0.6], ['counter-run', 0.58, units]]), by('N', -4.2, -0.33, 'crockery-shelf', { w: 1.1 }), put('coffee-maker', [-0.05, -3.75], 0, { y: 0.9 }), put('kettle', [-0.5, -3.75], 0, { y: 0.9 }),
          put('bistro-table', [-2.25, -1.65], 0, { r: 0.38 }), around([-2.25, -1.65], 0.38, 2, 'shell-chair', { turn: 90 }), put('herb-pots', [-2.25, -1.65], 0, { y: 0.74 }), put('enamel-lamp', [-2.25, -1.65], 0, { drop: 1.45, color: ORANGE }),
        ]),
        room('04', 'Desk Room', [0.4, -2.6, 6.6, 1.6], { ...look, program: 'workspace', seats: 4 }, [
          bench([3.95, -0.6], 0, 2, { w: 1.5, color: '#5b7a7f' }), by('W', 0.4, -1.75, 'bookshelf', { w: 1 }), by('E', 6.6, 1.2, 'filing-cabinet', { drawers: 2, h: 0.72 }), put('rubber-plant', [6.1, -2.1]), by('W', 0.4, -0.6, 'whiteboard', { w: 1.1 }),
          put('bar-light', [3.2, -0.6], 0, { w: 1.5, drop: 0.7, frame: 'wood' }), put('bar-light', [4.7, -0.6], 0, { w: 1.5, drop: 0.7, frame: 'wood' }),
        ]),
        room('05', 'Entry', [0.4, 1.6, 3, 4], { ...look, program: 'foyer', floor: slab }, [put('door-mat', [1.7, 3.5], 180, { w: 1, d: 0.6 }), by('E', 3, 2.55, 'bench', { w: 1.1 }), by('E', 3, 2.55, 'wall-hooks', { w: 1, y: 1.6 }), put('snake-plant', [2.65, 3.6]), put('pendant-lamp', [1.7, 2.6], 0, { drop: 0.6, color: NAVY })]),
        room('06', 'Meeting Nook', [3, 1.6, 6.6, 4], { ...look, program: 'meeting', seats: 4, floor: { kind: 'carpet', color: '#6c7f86' } }, [
          table([4.95, 2.8], 0, { w: 1.6, d: 0.85, seats: 4, chairs: { color: '#d08a3a' } }), by('W', 3, 2.8, 'wall-screen', { w: 1.2, h: 0.69, y: 1.2 }), put('bar-light', [4.95, 2.8], 0, { w: 1.4, drop: 0.7, frame: 'wood' }), put('snake-plant', [6.25, 3.65]),
        ]),
      ],
    }],
    roofs: [
      { over: { x: -6.8, z: -4.2, w: 7.2, d: 9 }, y: 3.5, type: 'gable', ridge: 'z', pitch: 30, overhang: 0.32, finish: 'seam', color: '#4a5156', trim: '#e9ebe6', gutters: true },
      { over: { x: 0.4, z: -2.6, w: 6.2, d: 6.6 }, y: 3.04, type: 'flat', parapet: 0.18, overhang: 0, color: '#4a5156', trim: '#e9ebe6', finish: 'membrane' },
    ],
    site: [
      { type: 'driveway', at: [-3.2, 7.6], w: 5.4, d: 5.6, color: '#a5a49c' }, { type: 'path', path: [[1.7, 4.2], [1.7, 10.4]], w: 1.3, surface: 'concrete', color: '#aaa79e' }, { type: 'planting', kind: 'foundation', along: [[2.7, 4.7], [6.4, 4.7]], depth: 0.9, layers: 2, mix: 'modern' },
      { type: 'tree', at: [9, 6.2], species: 'maple', h: 6.2 }, { type: 'tree', at: [-9.3, -6], species: 'birch', h: 6.8 }, { type: 'tree', at: [8.2, -6.8], species: 'broad', h: 7 },
      { type: 'fence', path: [[-10.8, 4], [-10.8, -9.6], [10.8, -9.6], [10.8, 4]], style: 'slat-h', h: 1.7, color: '#a98e68' }, { type: 'path', path: [[-7.2, 0.15], [-8.8, 0.6], [-8.8, 6]], w: 1.1, surface: 'gravel' }, { type: 'patio', at: [3.4, -5], w: 5.6, d: 3.4, surface: 'concrete', color: '#b3b0a6' }, { type: 'picnic-table', at: [3.4, -5], rot: 0 }, { type: 'shrub', at: [-7.7, 4], form: 'grass' },
    ],
    entry: { level: 'l1', side: 'S', at: 1.7 },
  },
};
