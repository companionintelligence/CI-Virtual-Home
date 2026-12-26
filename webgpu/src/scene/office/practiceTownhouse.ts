import type { Stairs } from '../house/types';
import { around, bench, by, opening, put, room, run, seat, table, wallX, wallZ, type Office } from './layout';

const STONE = '#ded0b4', GREEN = '#2f5d57', CREAM = '#f4efe3', WALNUT = '#8a5a3a', RUST = '#b5602c';
const sash = { frame: '#f6f2e8', grid: '2x2', surround: { kind: 'casing', color: '#f1e8d3', w: 0.14, sill: 0.08 } } as const, tall = { ...sash, head: 'pediment' } as const;
const look = { style: 'cottage', palette: { wood: WALNUT, fabric: '#5b7470', accent: RUST }, floor: { kind: 'herringbone', color: '#a97a50' }, walls: { kind: 'wainscot', color: '#e9e2d0', lower: CREAM }, fixtures: { fan: false }, lock: true } as const;
const units = { top: 'marble', color: GREEN }, stairs = (to: string): Stairs => ({ type: 'U', style: 'colonial', at: [-0.95, -0.95], rot: 180, turn: 'right', w: 1, autoVoid: true, riser: 'closed', stringer: CREAM, treadWood: 'walnut', to });

/** A Georgian town house. A small practice of architects draws, models and files its work over three floors. */
export const practiceTownhouse: Office = {
  id: 'practice-townhouse', name: 'Architecture practice',
  stops: [
    { id: 'desk', level: 'l2', at: [2.75, 2.5], y: 0.95, turn: 180 }, { id: 'table', level: 'l1', at: [2, 2.5], y: 0.8, turn: 0 },
    { id: 'studio', level: 'l2', at: [2.6, -2.2], y: 1, turn: 0 }, { id: 'server', level: 'l1', at: [2.6, -4.38], y: 1.08, turn: 0 },
  ],
  spec: {
    id: 'practice-townhouse', name: 'Architecture practice', author: 'Companion Intelligence', use: 'office', office: { headcount: 11, company: 'lintel-and-sill' }, defaults: 2, styleKey: 'cottage',
    lot: { w: 19, d: 19, ground: 'lawn', context: 'city', street: 'S', sidewalk: { material: 'concrete', width: 2 }, streetFurniture: ['bollard'] },
    palette: { wall: STONE, trim: '#f1e8d3', roof: '#4d545a', accent: GREEN, material: 'stucco', door: GREEN, interior: '#e9e2d0', keep: ['wall', 'trim', 'accent', 'door'] },
    lighting: { preset: 'day', sunBearing: 195 },
    levels: [
      {
        id: 'l1', name: 'Ground Floor', y: 0.42, height: 3.52, floor: 'herringbone', interior: '#e9e2d0', plinth: { h: 0.42, material: 'stone', color: '#b9ac92', proud: 0.05 },
        footprint: [{ x: -4.4, z: -4.6, w: 8.8, d: 9.2, material: 'stucco', color: STONE }],
        openings: [
          opening('S', -2.4, 'door', 1.1, 2.4, 0, { style: 'entry', leaf: 'single', transom: 0.42, head: 'arch', color: GREEN, id: 'front', surround: { kind: 'stone', color: '#f1e8d3', w: 0.18 } }), opening('S', 0.85, 'window', 1.15, 2.05, 0.75, sash), opening('S', 3.05, 'window', 1.15, 2.05, 0.75, sash),
          opening('N', -3, 'window', 1.15, 1.75, 1.25, sash), opening('W', -0.1, 'window', 1, 1.9, 0.9, sash), opening('E', 2.5, 'window', 1.1, 2.05, 0.75, sash),
        ],
        partitions: [
          wallX(1, -4.4, -0.4, [[-0.95, 0.88]], { doorStyle: 'cased' }), wallZ(-0.4, 0.4, 4.6, [[1.55, 0.92]], { doorColor: CREAM }), wallX(0.4, -0.4, 4.4, [[1.4, 0.92]], { doorColor: CREAM }), wallZ(-1.5, -4.6, 1, [[0.1, 1.2]], { doorStyle: 'cased' }), wallX(-1.2, -4.4, -1.5, [[-2.15, 0.88]], { doorColor: CREAM }),
          wallZ(0.8, -4.6, -1), wallX(-1, 0.8, 4.4, [[3.4, 0.92]], { doorColor: GREEN }),
        ],
        stairs: stairs('l2'),
        rooms: [
          room('01', 'Reception', [-4.4, 1, -0.4, 4.6], { ...look, program: 'foyer', walls: { kind: 'wainscot', color: '#c9d3c4', lower: CREAM } }, [
            put('reception-desk', [-3.1, 2.1], 0, { w: 1.8, panel: GREEN, wood: WALNUT }), put('task-chair', [-3.15, 1.42], 4, { color: '#5b7470' }), by('N', 1, -3.1, 'framed-poster', { w: 0.95, h: 0.7, y: 1.5, frame: 'brass', colors: [GREEN, '#efe6d2', RUST, '#7f9a8c'], variant: 0 }),
            put('door-mat', [-2.4, 4.0], 180, { w: 1, d: 0.6 }), by('E', -0.4, 4.0, 'umbrella-stand'), put('fiddle-leaf', [-3.95, 4.1], 0, { w: 0.7, d: 0.7, h: 1.9 }), by('W', -4.4, 3, 'framed-poster', { w: 0.7, h: 0.95, frame: 'brass', colors: ['#efe6d2', GREEN, RUST, '#c9b896'], variant: 1 }), put('pendant-lamp', [-3.1, 2.4], 0, { drop: 1, color: GREEN }),
          ]),
          room('02', 'Waiting Room', [-4.4, -1.2, -1.5, 1], { ...look, program: 'living' }, [by('W', -4.4, -0.1, 'loveseat', { w: 1.5, color: '#5b7470' }), put('round-coffee-table', [-2.85, -0.1], 0, { r: 0.35 }), put('vase', [-2.85, -0.1], 0, { y: 0.42 }), put('patterned-rug', [-2.95, -0.1], 90, { w: 1.9, d: 1.9 })]),
          room('03', 'Meeting Room', [-0.4, 0.4, 4.4, 4.6], { ...look, program: 'meeting', seats: 8, walls: { kind: 'wainscot', color: '#34605a', lower: '#2a504b' } }, [
            table([2, 2.55], 0, { w: 2.8, d: 1.15, seats: 8, ends: true, chair: 'conference-chair', chairs: { color: '#a8572c' }, look: { wood: WALNUT } }), by('N', 0.4, 2.75, 'wall-screen', { w: 1.5 }), put('patterned-rug', [2, 2.55], 0, { w: 3.5, d: 2.4 }), put('chandelier', [2, 2.55], 0, { w: 0.75, drop: 1.05 }), by('W', -0.4, 3.4, 'framed-poster', { w: 0.62, h: 0.85, frame: 'brass', colors: ['#efe6d2', '#8a5a3a', GREEN, RUST], variant: 2 }),
          ]),
          room('04', 'Comms Room', [0.8, -4.6, 4.4, -1], { ...look, floor: { kind: 'slate' }, walls: { kind: 'paint', color: '#e7e3d8', feature: { side: 'N', kind: 'paint', color: '#4a6b66' } } }, [
            by('E', 4.4, -3.6, 'server-cabinet'), by('E', 4.4, -2.35, 'steel-shelving', { w: 1.2, load: ['files', 'boxes', 'files', 'boxes'] }), by('W', 0.8, -3.7, 'filing-cabinet'), by('W', 0.8, -3.2, 'filing-cabinet'), by('W', 0.8, -2.3, 'tube-bin'), put('bar-light', [2.6, -2.8], 0, { w: 1.5, drop: 0.6 }),
          ]),
          room('05', 'Kitchenette', [-4.4, -4.6, -1.5, -1.2], { ...look, program: 'kitchen', floor: { kind: 'checker', color: '#ece6d6', color2: '#4f6b66' }, walls: { kind: 'tile', color: '#efe9db', h: 2 }, kitchen: { layout: 'single', island: false, sinkWall: 'N', windowOverSink: true, top: 'marble', color: GREEN } }, [
            run('N', -4.6, -4.28, [['fridge', 0.66], ['sink-run', 1.2, units], ['dishwasher', 0.6], ['counter-run', 0.22, units]]), by('E', -1.5, -2.75, 'console-table', { w: 0.9, d: 0.35 }), put('coffee-maker', [-1.79, -2.95], 270, { y: 0.85 }), put('kettle', [-1.79, -2.5], 270, { y: 0.85 }), put('bistro-table', [-3.65, -2.6], 0, { r: 0.34 }), around([-3.65, -2.6], 0.34, 2, 'bentwood-chair', { turn: 0 }),
          ]),
          room('06', 'Stair Hall', [-1.5, -4.6, 4.4, 1], { ...look, program: 'hall' }, [by('S', 0.4, 2.9, 'console-table', { w: 1.1, d: 0.3 }), put('vase', [2.9, 0.12], 180, { y: 0.85 }), by('E', 4.4, -0.3, 'framed-poster', { w: 0.5, h: 0.7, frame: 'brass', colors: [RUST, '#efe6d2', GREEN, '#c9b896'], variant: 0 })]),
        ],
      },
      {
        id: 'l2', name: 'Drawing Floor', y: 3.94, height: 3.52, floor: 'herringbone', interior: '#e9e2d0',
        footprint: [{ x: -4.4, z: -4.6, w: 8.8, d: 9.2, material: 'stucco', color: STONE }],
        openings: [
          ...[-2.4, 0.85, 3.05].map((x) => opening('S', x, 'window', 1.15, 2.2, 0.5, tall)), ...[-3, 2.6].map((x) => opening('N', x, 'window', 1.3, 2, 0.7, sash)), opening('E', 2.5, 'window', 1.1, 2, 0.7, sash), opening('E', -2.3, 'window', 1.1, 2, 0.7, sash), opening('W', 2.6, 'window', 1.1, 2, 0.7, sash), opening('W', -2, 'window', 1.1, 2, 0.7, sash),
        ],
        partitions: [
          wallZ(-1.5, -4.6, 0.6, [[-0.1, 0.92]], { doorColor: CREAM }), wallX(0.6, -4.4, -0.4, [[-0.95, 0.88]], { doorColor: CREAM }), wallZ(-0.4, 0.6, 4.6), wallZ(0.8, -4.6, 0.6, [[-0.25, 1.05]], { doorStyle: 'cased' }), wallX(0.6, -0.4, 4.4, [[2.6, 1.9]], { doorStyle: 'cased' }),
        ],
        stairs: stairs('l3'),
        rooms: [
          room('07', 'Partner Office North', [-4.4, -4.6, -1.5, 0.6], { ...look, program: 'study', walls: { kind: 'wainscot', color: '#d5c9ae', lower: CREAM } }, [seat([-3.55, -2.2], 90, { w: 1.7, color: '#5b7470', desk: { wood: WALNUT }, set: { w: 1.15 } }), by('S', 0.6, -3.2, 'bookshelf', { w: 1.6 }), by('N', -4.6, -4.0, 'filing-cabinet', { drawers: 2, h: 0.72 }), put('slipper-chair', [-2.1, -3.8], 300, { color: RUST }), put('desk-lamp', [-3.7, -2.92], 60, { y: 0.74 })]),
          room('08', 'Partner Office South', [-4.4, 0.6, -0.4, 4.6], { ...look, program: 'study', walls: { kind: 'wainscot', color: '#8fa89c', lower: CREAM } }, [seat([-2.5, 2.4], 180, { w: 1.7, color: '#a8572c', desk: { wood: WALNUT } }), by('W', -4.4, 1.35, 'bookshelf', { w: 1 }), put('patterned-rug', [-2.4, 2.3], 0, { w: 2.6, d: 2 }), by('E', -0.4, 2.8, 'framed-poster', { w: 0.95, h: 0.7, frame: 'brass', colors: [GREEN, '#efe6d2', RUST, '#7f9a8c'], variant: 1 }), put('fiddle-leaf', [-0.95, 4.1], 0, { w: 0.7, d: 0.7, h: 2 }), put('conference-chair', [-2.9, 3.85], 170, { color: '#5b7470' })]),
          room('09', 'Open Office', [-0.4, 0.6, 4.4, 4.6], { ...look, program: 'workspace', seats: 4 }, [bench([2, 2.95], 0, 2, { w: 1.5, color: '#5b7470', desk: { wood: WALNUT } }), put('bar-light', [2, 2.95], 0, { w: 2.2, drop: 1, frame: 'wood' }), by('W', -0.4, 3.2, 'pin-board', { w: 1.6, h: 1 }), put('monstera', [0.2, 4.05], 0, { w: 0.7, d: 0.7, h: 1 })]),
          room('10', 'Model Room', [0.8, -4.6, 4.4, 0.6], { ...look, program: 'studio' }, [
            put('flat-file', [2.6, -2.3], 0, { w: 2.2, d: 1, color: '#7f9a8c', top: WALNUT }), put('scale-model', [2.15, -2.3], 0, { y: 0.92 }), put('drawing-spread', [3.2, -2.25], -8, { y: 0.92, w: 0.85, d: 0.62 }), by('W', 0.8, -3, 'pinup-wall', { w: 2.2, h: 1.5 }), by('N', -4.6, 1.35, 'tube-bin'), by('E', 4.4, -0.55, 'bookshelf', { w: 1 }), by('E', 4.4, -3.9, 'plinth', { show: 'column', h: 1.3 }), put('work-stool', [2.4, -1.3], 170), put('bar-light', [2.6, -2.3], 0, { w: 1.9, drop: 1, frame: 'wood' }),
          ]),
          room('11', 'Landing', [-1.5, -4.6, 0.8, 0.6], { ...look, program: 'hall' }, []),
        ],
      },
      {
        id: 'l3', name: 'Archive Floor', y: 7.46, height: 3.12, floor: 'herringbone', interior: '#e9e2d0',
        footprint: [{ x: -4.4, z: -4.6, w: 8.8, d: 9.2, material: 'stucco', color: STONE }],
        openings: [...[-2.4, 0.85, 3.05].map((x) => opening('S', x, 'window', 1.15, 1.5, 0.8, sash)), ...[-3, 2.6].map((x) => opening('N', x, 'window', 1.15, 1.5, 0.8, sash)), opening('E', 2.5, 'window', 1, 1.5, 0.8, sash), opening('W', 2.6, 'window', 1, 1.5, 0.8, sash)],
        partitions: [
          wallZ(-1.5, -4.6, 0.6, [[-0.1, 0.92]], { doorColor: CREAM }), wallX(0.6, -4.4, 0, [[-0.95, 0.88]], { doorColor: CREAM }), wallZ(0, 0.6, 4.6), wallZ(0.8, -4.6, 0.6, [[-0.25, 0.92]], { doorColor: CREAM }), wallX(0.6, 0, 4.4, [[2.6, 1.4]], { doorStyle: 'cased' }),
        ],
        rooms: [
          room('12', 'Supply Room', [-4.4, -4.6, -1.5, 0.6], { ...look, program: 'garage', floor: { kind: 'oak', color: '#a97a50' }, walls: { kind: 'paint', color: '#e7e1d2' } }, [by('W', -4.4, -3.3, 'steel-shelving', { w: 1.8, load: ['paper', 'boxes', 'paper', 'tins'] }), by('W', -4.4, -1.2, 'steel-shelving', { w: 1.8, load: ['boxes', 'jars', 'boxes', 'paper'] }), by('E', -1.5, -3.6, 'carton-stack')]),
          room('13', 'Quiet Room', [-4.4, 0.6, 0, 4.6], { ...look, program: 'study', walls: { kind: 'wainscot', color: '#b9c4b4', lower: CREAM } }, [put('club-chair', [-3.3, 3.4], 125, { color: '#5b7470' }), put('club-chair', [-1.3, 3.5], 230, { color: RUST }), put('round-coffee-table', [-2.35, 2.9], 0, { r: 0.35 }), put('patterned-rug', [-2.3, 3], 0, { w: 2.6, d: 2 }), by('W', -4.4, 1.5, 'bookshelf', { w: 1.2 }), put('floor-lamp', [-3.95, 4.15]), put('book-stack', [-2.35, 2.9], 20, { y: 0.42 })]),
          room('14', 'Archive Room', [0.8, -4.6, 4.4, 0.6], { ...look, program: 'library', walls: { kind: 'paint', color: '#e7e1d2' } }, [
            ...[-4.1, -3.6, -3.1, -2.6].map((z) => by('E', 4.4, z, 'filing-cabinet', { color: '#6f8780' })), by('W', 0.8, -3.2, 'flat-file', { w: 1.5, color: '#7f9a8c' }), put('drawing-spread', [1.34, -3.2], 90, { y: 0.92, w: 1.1, d: 0.6, blue: true }), by('E', 4.4, -0.8, 'steel-shelving', { w: 1.8, load: ['files', 'boxes', 'files', 'boxes'] }), put('bar-light', [2.6, -2.4], 90, { w: 1.6, drop: 0.5, frame: 'wood' }),
          ]),
          room('15', 'Practice Library', [0, 0.6, 4.4, 4.6], { ...look, program: 'library' }, [by('W', 0, 2.4, 'bookshelf', { w: 1.8 }), by('E', 4.4, 1.25, 'bookshelf', { w: 1 }), table([2.45, 2.85], 0, { w: 1.9, d: 0.95, seats: 4, chairs: { color: '#5b7470' }, set: false, look: { wood: WALNUT } }), put('drawing-spread', [2.4, 2.85], 5, { y: 0.74, w: 1, d: 0.6 }), put('pendant-lamp', [2.45, 2.85], 0, { drop: 1, color: GREEN })]),
          room('16', 'Upper Landing', [-1.5, -4.6, 0.8, 0.6], { ...look, program: 'hall' }, []),
        ],
      },
    ],
    roofs: [{ over: { x: -4.4, z: -4.6, w: 8.8, d: 9.2 }, y: 10.58, type: 'hip', pitch: 26, overhang: 0.32, finish: 'slate', color: '#4d545a', trim: '#f1e8d3', gutters: true }],
    facade: { zones: [], bands: [{ y: 3.84, h: 0.2, material: 'stucco', color: '#f1e8d3', proud: 0.07 }, { y: 7.38, h: 0.16, material: 'stucco', color: '#f1e8d3', proud: 0.05 }, { y: 10.2, h: 0.3, material: 'stucco', color: '#f1e8d3', proud: 0.14 }] },
    features: [{ type: 'porch', level: 'l1', side: 'S', from: -3.45, to: -1.35, depth: 1.25, roof: 'flat', posts: { style: 'round', n: 2, size: 0.24, color: '#f1e8d3' }, rail: false, steps: true, floorColor: '#b9ac92' }],
    site: [
      { type: 'path', path: [[-2.4, 6.4], [-2.4, 9.4]], w: 1.6, surface: 'stone', color: '#b3a98f' }, { type: 'hedge', path: [[-1, 7.15], [4.8, 7.15]], h: 0.7, w: 0.5 }, { type: 'fence', path: [[-4.8, 7.6], [-3.4, 7.6]], style: 'iron', h: 1, color: '#22302e' }, { type: 'fence', path: [[-1.4, 7.6], [5, 7.6]], style: 'iron', h: 1, color: '#22302e' },
      { type: 'tree', at: [7.2, 6.6], species: 'maple', h: 6.8 }, { type: 'tree', at: [-7.4, -5.4], species: 'broad', h: 7.4 }, { type: 'patio', at: [0, -6.6], w: 6, d: 3, surface: 'stone', color: '#b3a98f' }, { type: 'planting', kind: 'foundation', along: [[0, 5], [4.2, 5]], depth: 0.6, layers: 1, mix: 'formal' }, { type: 'bench', at: [-1.6, -7.4], rot: 0 },
    ],
    hero: { level: 'l1', at: [2.6, -4.38], rot: 0, device: 'chalk', pose: 'prone', surface: 'shelf', shelfHeight: 1, shelfWidth: 1.3, surfaceColor: WALNUT },
    entry: { level: 'l1', side: 'S', at: -2.4 },
  },
};
