import { bench, by, opening, put, room, run, table, around, wallX, wallZ, type Office } from './layout';

const BRICK = '#a4573f', STEEL = '#243843', RED = '#b3303c', PLASTER = '#ece6da', OAK = '#b98a57', PINE = '#2f6f62';
const steel = { frame: STEEL, grid: 'vertical', head: 'segmental', surround: { kind: 'brick-soldier', color: '#7c3f2f', sill: 0.05 } } as const, shut = { ...steel, blinds: { color: '#d9d2c3', drop: 0.94 } };
const look = { style: 'industrial', palette: { wood: OAK, fabric: '#5d6468', accent: '#f5ae2b' }, floor: { kind: 'oak', color: '#a9764c' }, walls: { kind: 'painted-brick', color: PLASTER }, fixtures: { fan: false, pendants: 0 }, lock: true } as const;

/** A bay of a brick warehouse. A small team writes booking software for cinemas under their own screen. */
export const startupLoft: Office = {
  id: 'startup-loft', name: 'Cinema software loft',
  stops: [
    { id: 'desk', level: 'l1', at: [-2.6, 2.6], y: 0.95, turn: 0 }, { id: 'table', level: 'l1', at: [-2.8, -2.7], y: 0.8, turn: 0 },
    { id: 'studio', level: 'l1', at: [0.8, 1.7], y: 0.9, turn: 250 }, { id: 'server', level: 'l1', at: [-6.7, -4.28], y: 1.08, turn: 0 },
  ],
  spec: {
    id: 'startup-loft', name: 'Cinema software loft', author: 'Companion Intelligence', use: 'office', office: { headcount: 6, company: 'reelwick' }, defaults: 2, styleKey: 'industrial',
    lot: { w: 25, d: 17, ground: 'urban', context: 'city', street: 'S', sidewalk: { material: 'brick', width: 2.4 }, streetFurniture: ['bollard', 'bike-rack', 'bench'] },
    palette: { wall: BRICK, trim: STEEL, roof: '#4b4947', accent: RED, material: 'brick', door: STEEL, interior: PLASTER, keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 205 },
    levels: [{
      id: 'l1', name: 'Loft', y: 0, height: 3.9, floor: 'oak', interior: PLASTER, trimColor: STEEL,
      footprint: [{ x: -8.5, z: -4.5, w: 12.2, d: 9, material: 'brick', color: BRICK }, { x: 3.7, z: -4.5, w: 5.2, d: 9, material: 'brick', color: BRICK }],
      openings: [
        opening('S', -7, 'door', 1.7, 2.4, 0, { style: 'entry', leaf: 'double', transom: 0.5, color: RED, id: 'front', ...steel, canopy: { kind: 'flat', depth: 1.25, color: STEEL, extend: 0.5 } }),
        ...[-4.2, -1.4, 1.5].map((x) => opening('S', x, 'window', 2.1, 2.4, 0.7, steel)),
        opening('S', 5.5, 'garage', 2.6, 2.6, 0, { color: '#3b4147' }), opening('S', 7.85, 'door', 1, 2.4, 0, { ...steel, color: PINE, leaf: 'glazed', transom: 0.45 }),
        opening('W', 3, 'window', 1.4, 2.2, 0.9, steel), opening('W', 0.3, 'window', 1.1, 2.2, 0.9, steel),
        opening('N', -2.8, 'window', 2.2, 2.1, 0.9, steel), opening('N', 1.8, 'window', 1.6, 1.75, 1.25, steel), opening('N', 6.3, 'window', 2, 2.1, 0.9, shut),
      ],
      partitions: [
        wallZ(3.7, -4.5, 4.5), wallZ(-5.5, 1.5, 4.5, [[2.3, 1]], { doorStyle: 'glazed', doorColor: STEEL }), wallX(1.5, -8.5, -5.5), wallZ(-6, -0.9, 1.5, [[0.3, 0.85]], { doorStyle: 'glazed', doorColor: STEEL }),
        wallX(-0.9, -8.5, -4.9, [[-5.45, 0.88]], { doorColor: STEEL }), wallZ(-4.9, -4.5, -0.9), wallX(-0.9, -4.9, -0.7, [[-1.35, 0.9]], { style: 'glass', color: STEEL }), wallZ(-0.7, -4.5, -0.9),
      ],
      rooms: [
        room('01', 'Entry Lobby', [-8.5, 1.5, -5.5, 4.5], { ...look, program: 'foyer', floor: { kind: 'concrete', color: '#8f8a82' } }, [
          put('door-mat', [-7, 3.95], 180, { w: 1.5, d: 0.75 }), by('N', 1.5, -7.75, 'framed-poster', { colors: ['#b3303c', '#f3e6cf', '#243843', '#f5ae2b'], variant: 0 }), by('N', 1.5, -6.7, 'framed-poster', { colors: ['#196567', '#f3e6cf', '#f5ae2b', '#8f2430'], variant: 1 }),
          by('W', -8.5, 3, 'bench', { w: 1.3 }), put('coat-rack', [-8.1, 1.98]), put('rubber-plant', [-5.92, 4.08]), put('pendant-lamp', [-7, 3], 0, { drop: 0.7, color: STEEL }),
        ]),
        room('02', 'Phone Booth', [-8.5, -0.9, -6, 1.5], { ...look, program: 'study', floor: { kind: 'carpet', color: '#4d5f66' }, walls: { kind: 'paint', color: '#40606a' } }, [
          by('N', -0.9, -7.6, 'writing-desk', { w: 1.2, d: 0.6 }), put('laptop', [-7.62, -0.42], 4, { y: 0.75 }), put('desk-lamp', [-8.05, -0.55], 20, { y: 0.75 }), put('conference-chair', [-7.6, 0.2], 188, { color: '#c98a3a' }),
          by('N', -0.9, -7.6, 'pin-board', { w: 1.2, h: 0.75, y: 1.5 }), put('snake-plant', [-8.1, 1.15]),
        ]),
        room('03', 'Comms Room', [-8.5, -4.5, -4.9, -0.9], { ...look, floor: { kind: 'concrete', color: '#8d8a84' }, walls: { kind: 'paint', color: '#dfe2df', feature: { side: 'N', kind: 'paint', color: '#54707f' } } }, [
          by('W', -8.5, -3.5, 'server-cabinet'), by('W', -8.5, -2, 'steel-shelving', { w: 1.2, load: ['boxes', 'bins', 'files', 'boxes'] }), by('E', -4.9, -3.35, 'filing-cabinet'), by('E', -4.9, -2.55, 'filing-cabinet', { drawers: 3, h: 1.02 }), by('E', -4.9, -2.95, 'whiteboard', { w: 1.2, h: 0.8, y: 1.85 }),
          put('bar-light', [-6.7, -2.6], 0, { w: 1.5, drop: 0.5 }),
        ]),
        room('04', 'Meeting Room', [-4.9, -4.5, -0.7, -0.9], { ...look, program: 'meeting', seats: 6, floor: { kind: 'carpet', color: '#5b6b70' } }, [
          table([-2.8, -2.7], 0, { w: 2.4, d: 1.05, seats: 6, chairs: { color: '#8f3a3f' } }), by('W', -4.9, -2.7, 'wall-screen', { w: 1.45 }), by('E', -0.7, -2.9, 'whiteboard', { w: 1.8, h: 1.1 }), put('snake-plant', [-4.55, -4.1]), put('bar-light', [-2.8, -2.7], 0, { w: 1.8, drop: 0.9 }),
        ]),
        room('05', 'Kitchenette', [-0.7, -4.5, 3.7, -0.9], { ...look, program: 'kitchen', kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: true, top: 'butcher', color: '#2f5a60' }, floor: { kind: 'hex-tile', color: '#c9c6bd' }, walls: { kind: 'tile', color: '#e6e2d8', h: 2.2 } }, [
          run('N', -4.5, -0.58, [['fridge', 0.74], 0.02, ['counter-run', 0.8, { top: 'butcher', color: '#2f5a60' }], ['sink-run', 1.6, { top: 'butcher', color: '#2f5a60' }], ['dishwasher', 0.6], ['counter-run', 0.44, { top: 'butcher', color: '#2f5a60' }]]),
          by('N', -4.5, 0.58, 'upper-cabinets', { w: 0.8, y: 1.45, color: '#2f5a60' }), by('N', -4.5, 3.06, 'crockery-shelf', { w: 1 }), put('coffee-maker', [0.4, -4.05], 0, { y: 0.9 }), put('kettle', [0.85, -4.05], 0, { y: 0.9 }), put('microwave', [2.95, -4.1], 0, { y: 0.9 }),
          put('round-dining-table', [1.7, -2], 0, { r: 0.55 }), around([1.7, -2], 0.55, 4, 'bentwood-chair', { turn: 45 }), put('fruit-bowl', [1.7, -2], 0, { y: 0.75 }), put('enamel-lamp', [1.7, -2], 0, { drop: 1.5, color: '#b3303c' }),
        ]),
        room('06', 'Open Office', [-6, -0.9, 3.7, 4.5], { ...look, program: 'workspace', seats: 6, ceiling: { kind: 'beams', color: '#6d5138' }, walls: { kind: 'painted-brick', color: PLASTER, feature: { side: 'S', kind: 'brick', color: BRICK } } }, [
          bench([-2.6, 2.2], 0, 3, { w: 1.4, color: '#4c555a' }), by('E', 3.7, 1.8, 'projection-screen', { color: RED }), put('cinema-seats', [0.6, 2.35], 90, { color: RED }), put('film-projector', [0.45, 0.85], 90), put('circular-rug', [1.5, 1.7], 0, { r: 1.25, color: '#196567' }),
          by('W', -5.5, 3.65, 'framed-poster', { colors: ['#f5ae2b', '#243843', '#b3303c', '#f3e6cf'], variant: 2 }), put('monstera', [-4.95, 3.95], 0, { w: 0.8, d: 0.85, h: 1.1 }), put('rubber-plant', [-5.55, 1.05]), put('low-bookshelf', [2.6, 4.2], 180, { w: 1.1 }),
          ...[-4, -2.6, -1.2].map((x) => put('bar-light', [x, 2.2], 0, { w: 1.3, drop: 1.2 })), put('duct', [-1, 0.2], 0, { w: 8.6, drop: 0.25 }), put('track-lights', [2.4, 1.8], 90, { w: 1.8 }),
        ]),
        room('07', 'Neighbor Workshop', [3.7, -4.5, 8.9, 4.5], { ...look, palette: { wood: OAK, fabric: '#a8552f', accent: PINE }, floor: { kind: 'concrete', color: '#aaa59b' }, walls: { kind: 'painted-brick', color: '#dfe4da' } }, [
          by('W', 3.7, -2.7, 'drawer-bench', { w: 2.4, color: PINE }), by('W', 3.7, -2.7, 'tool-wall', { w: 1.8, y: 1.15 }), by('W', 3.7, -0.75, 'framed-poster', { colors: ['#f3ead8', PINE, '#d9772e', '#2b3a3c'], variant: 1, w: 0.7, h: 0.95 }), put('cargo-bike', [4.35, 1.35], 0, { color: '#d9772e' }),
          by('E', 8.9, -2.6, 'lumber-rack', { w: 3 }), by('E', 8.9, 0.55, 'steel-shelving', { w: 1.6, color: '#59686a', load: ['boxes', 'bins', 'paper', 'boxes'] }), by('E', 8.9, 2.35, 'timber-stack', { w: 1.8 }), by('N', -4.5, 4.7, 'leaning-sash'), by('N', -4.5, 6.35, 'work-bench-seat', { w: 1.5 }), put('door-mat', [7.85, 3.95], 180, { w: 1.05, d: 0.65 }),
          put('table-saw', [6.35, -2.35], 0), put('hazard-line', [6.35, -1.3], 0, { w: 2.2 }), put('sawhorse-set', [6.4, 0.55], 90, { w: 2.2 }), put('rocking-chair', [4.5, 3.35], 125, { color: '#a8552f' }), put('wood-stool', [5.55, 0.95], 20),
          ...[-2.35, 0.55].map((z) => put('bay-lamp', [6.35, z], 0, { drop: 1.1, color: PINE })), put('bay-lamp', [6.35, 3], 0, { drop: 1.1, color: PINE }), put('door-mat', [5.5, 3.95], 180, { w: 1.2, d: 0.6 }),
        ]),
      ],
    }],
    roofs: [{ over: { x: -8.5, z: -4.5, w: 17.4, d: 9 }, y: 3.9, type: 'flat', parapet: 0.75, overhang: 0, color: '#4b4947', trim: '#8f8a82', finish: 'membrane', skylights: [{ at: [-2.6, 2.2], w: 2.4, d: 1.1 }] }],
    facade: { zones: [], bands: [{ y: 3.72, h: 0.2, material: 'concrete', color: '#b9b4a8', proud: 0.05 }] },
    features: [{ type: 'wall-text', level: 'l1', side: 'S', at: -1.4, text: 'CINEMA', size: 0.29, y: 3.47, color: '#f9e5bc' }],
    site: [
      { type: 'driveway', at: [5.5, 6.6], w: 3.1, d: 3.8, color: '#958c80' },
      { type: 'path', path: [[-7, 4.6], [-7, 8.5]], w: 2, surface: 'concrete', color: '#8f8a7e' }, { type: 'planter', at: [-4.2, 5.3], w: 1.8, d: 0.6, color: '#4b4947' }, { type: 'planter', at: [1.5, 5.3], w: 1.8, d: 0.6, color: '#4b4947' }, { type: 'bicycle', at: [-1.4, 5.15], rot: 90 },
      { type: 'tree', at: [-10.6, 6.4], species: 'birch', h: 6 }, { type: 'tree', at: [10.6, 6.2], species: 'birch', h: 5.4 },
      { type: 'wall-low', path: [[-11.6, -7.6], [-11.6, 4]], t: 0.3, h: 2.3, surface: 'brick', color: '#8a4f40', cap: '#b9b4a8' }, { type: 'wall-low', path: [[11.6, -7.6], [11.6, 4]], t: 0.3, h: 2.3, surface: 'brick', color: '#8a4f40', cap: '#b9b4a8' }, { type: 'wall-low', path: [[-11.6, -7.6], [11.6, -7.6]], t: 0.3, h: 2.3, surface: 'brick', color: '#8a4f40', cap: '#b9b4a8' },
      { type: 'patio', at: [-2.4, -6], w: 9, d: 2.6, surface: 'brick', color: '#a39a8c' }, { type: 'bench', at: [-4.4, -6.7], rot: 0 },
    ],
    hero: { level: 'l1', at: [-6.7, -4.28], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 1.3, surfaceColor: OAK },
    entry: { level: 'l1', side: 'S', at: -7 },
  },
};
