import type { HomeSpecInput } from '../schema/HomeSpec';
/** Written by scripts/aim-rooms.mjs. */
import landings from './landings.json';

const oak = { finish: 'whiteOak', color: '#b5936a' } as const, walnut = { finish: 'walnut', color: '#6f4f38' } as const, cedar = { finish: 'cedar' } as const, steel = { finish: 'blackMetal', color: '#2f2e2c' } as const;
const plaster = { finish: 'plaster', color: '#ece7de' } as const, concrete = { finish: 'boardConcrete', color: '#a09f9c' } as const, travertine = { finish: 'travertine', color: '#cdc3b1' } as const, paver = { finish: 'travertinePaver', color: '#cfc7b8' } as const, stone = { finish: 'honedStone', color: '#d8d2c6' } as const;
const floor = { finish: 'hardwood', color: '#b8986f' } as const, linen = { finish: 'linen', color: '#e2d9c8' } as const, gravel = { finish: 'gravel', color: '#bdae95' } as const;

/**
 * Modern Coastal Hillside Residence. A living wing runs east-west along the contour; a bedroom wing turns south from its end and
 * cantilevers over the slope. Together they hold a travertine terrace and an infinity pool facing the sea. Below them the hill steps
 * down in planted beds behind low concrete walls; behind them a walled court of gravel and olives leads from the drive to the door.
 */
export const coastalHillside: HomeSpecInput = {
  version: 1, id: 'coastal-hillside', name: 'Modern Coastal Hillside Residence', seed: 20418, ceilingHeight: 3.3,
  palette: { style: 'modern', wood: oak, cabinet: { finish: 'paintedWood', color: '#b5936a' }, counter: stone, fabric: linen, fabric2: { finish: 'linen', color: '#a98f6d' }, metal: { finish: 'blackMetal' }, accent: '#a4694a', rug: 'diamond', concrete: '#a09f9c' },
  exterior: { finish: 'stucco', color: '#e9e4da' }, steel,
  exteriorAccents: [{ from: [-10, -4.5], to: [-10, 4], surface: concrete }, { from: [3, -4.5], to: [7.5, -4.5], surface: cedar }, { from: [12.5, -4.5], to: [12.5, 4], surface: concrete }],
  rooms: [
    { id: 'great-room', name: 'Living, dining and kitchen', rect: { x: -10, z: -4.5, w: 13, d: 8.5 }, floor, walls: plaster, ceiling: cedar, cove: true, downlights: { columns: 5, rows: 2, lumens: 1200 } },
    { id: 'gallery', name: 'Entry gallery', rect: { x: 3, z: -4.5, w: 4.5, d: 8.5 }, floor, walls: plaster, accents: [{ side: 'E', surface: oak }], downlights: { columns: 1, rows: 3, lumens: 1200 } },
    { id: 'study', name: 'Study', rect: { x: 7.5, z: -4.5, w: 5, d: 4 }, floor, walls: plaster, downlights: { columns: 2, rows: 1, lumens: 1300 } },
    { id: 'bath', name: 'Bath', rect: { x: 7.5, z: -0.5, w: 5, d: 4.5 }, floor: { finish: 'stoneFloor', color: '#c9bfae' }, walls: { finish: 'limewash', color: '#ddd5c7' }, accents: [{ side: 'N', surface: travertine }], downlights: { columns: 2, rows: 1, lumens: 1200 } },
    { id: 'bedroom', name: 'Bedroom', rect: { x: 6, z: 4, w: 6.5, d: 7 }, floor, walls: plaster, accents: [{ side: 'N', surface: oak }], cove: true, downlights: { columns: 2, rows: 2, lumens: 900 }, cantilever: true },
  ],
  openings: [
    { kind: 'slider', at: [-3.6, 4], width: 12, panels: 6, open: 0.67 },
    { kind: 'window', at: [-10, 2.6], width: 1.6, sill: 0.1, height: 3.1 },
    { kind: 'window', at: [-0.3, -4.5], width: 4.4, sill: 1.35, height: 0.75, panels: 3 },
    { kind: 'door', at: [3, 1.6], width: 2.4 },
    { kind: 'door', at: [5.25, -4.5], width: 1.3, leaf: cedar },
    { kind: 'slider', at: [4.45, 4], width: 2.4, panels: 2, open: 0 },
    { kind: 'door', at: [7.5, -2.5], width: 1.1 },
    { kind: 'door', at: [7.5, 1.8], width: 1, leaf: oak },
    { kind: 'door', at: [6.75, 4], width: 1.1 },
    { kind: 'window', at: [10, -4.5], width: 3, sill: 0.75, height: 2, panels: 2 },
    { kind: 'window', at: [12.5, 1.7], width: 2.4, sill: 1.05, height: 1.5 },
    { kind: 'slider', at: [6, 7.6], width: 5.2, panels: 4, open: 0.5 },
    { kind: 'window', at: [9.3, 11], width: 5.8, sill: 0.05, height: 3.1, panels: 4 },
  ],
  roofs: [
    { rect: { x: -10, z: -4.5, w: 17.5, d: 8.5 }, overhang: { N: 1.2, S: 2.6, E: 0, W: 1.8 }, thickness: 0.26, soffit: cedar, lights: { every: 2.4, lumens: 520 }, gutter: 'N' },
    { rect: { x: 6, z: -4.5, w: 6.5, d: 15.5 }, overhang: { N: 1.2, S: 2.2, E: 0.9, W: 1.2 }, thickness: 0.26, raise: 0.5, soffit: cedar, lights: { every: 2.6, lumens: 520 }, gutter: 'E' },
  ],
  beams: [
    { from: [-11.8, 4], to: [-10.05, 4], top: 3.3, depth: 0.3 }, { from: [-10.02, 4], to: [2.98, 4], top: 3.3, depth: 0.3 }, { from: [3.01, 4], to: [5.9, 4], top: 3.3, depth: 0.3 }, { from: [-10, 4.1], to: [-10, 6.5], top: 3.3, depth: 0.26 }, { from: [-3.6, 4.1], to: [-3.6, 6.5], top: 3.3, depth: 0.26 }, { from: [2.6, 4.1], to: [2.6, 6.5], top: 3.3, depth: 0.26 },
    { from: [6.3, -4], to: [6.3, 11.5], top: -0.37, depth: 0.42 }, { from: [12.2, -4], to: [12.2, 11.5], top: -0.37, depth: 0.42 }, { from: [6.4, 9.2], to: [12.1, 9.2], top: -0.37, depth: 0.3 }, { from: [6.4, 6.6], to: [12.1, 6.6], top: -0.37, depth: 0.3 },
  ],
  posts: [{ at: [6.3, 6.6], base: -9, top: -0.79, size: 0.2 }, { at: [12.2, 6.6], base: -9, top: -0.79, size: 0.2 }],
  cabinetry: [
    { kind: 'run', rect: { x: -2.6, z: -4.35, w: 4.6, d: 0.65 }, front: 'S', body: oak, counter: stone, fittings: [{ kind: 'hob', at: -0.9 }] },
    { kind: 'tall', rect: { x: 2, z: -4.35, w: 0.92, d: 0.67 }, height: 3.15, front: 'S', body: oak, fittings: [{ kind: 'fridge' }] },
    { kind: 'tall', rect: { x: -4.4, z: -4.35, w: 1.8, d: 0.67 }, height: 3.15, front: 'S', body: oak, fittings: [{ kind: 'oven' }] },
    { kind: 'island', rect: { x: -1.9, z: -2.5, w: 3.3, d: 1.15 }, front: 'N', body: oak, counter: stone, fittings: [{ kind: 'sink', at: 0.7 }] },
  ],
  fireplaces: [{ at: [-10, -0.6], side: 'W', width: 1.7, lumens: 2600 }],
  furniture: [
    // Living: a sectional and two chairs around the fire, all with the sea in view.
    { kind: 'wool-rug', at: [-7, -0.8], size: [4.2, 0.018, 3.4], turn: 90, options: { color: '#d9cfbc' } },
    { kind: 'sectional', at: [-5.35, -0.7], turn: 270, size: [3.3, 0.86, 1.8], options: { hand: 'right' } }, { kind: 'coffee-table', at: [-7.35, -0.7], turn: 90, surface: travertine },
    { kind: 'tray', at: [-7.4, -0.4], turn: 90 }, { kind: 'bowl', at: [-7.25, -1.05], options: { color: '#6f675c' } }, { kind: 'books', at: [-7.5, -1], turn: 70 },
    { kind: 'swivel-chair', at: [-8.05, -2.75], turn: 22, surface: { finish: 'boucle', color: '#d8cdb9' } }, { kind: 'swivel-chair', at: [-6.75, -2.95], turn: -8, surface: { finish: 'boucle', color: '#d8cdb9' } }, { kind: 'drum-table', at: [-7.42, -3.2] }, { kind: 'candles', at: [-7.42, -3.2] },
    { kind: 'arc-lamp', at: [-4.25, 1.15], turn: 235 },
    { kind: 'console-table', at: [-4.2, -0.6], turn: 90, size: [2.1, 0.74, 0.32] }, { kind: 'flowers', at: [-4.2, 0.1] }, { kind: 'sculpture', at: [-4.2, -1.35], turn: 90 },
    { kind: 'canvas', at: [-7.3, -4.3], y: 1.05, size: [2.4, 1.5, 0.045], options: { motif: 'tidal-lines' } }, 
    // Dining and kitchen.
    { kind: 'dining-table', at: [-0.7, 1.35], size: [2.6, 0.75, 1] }, { kind: 'bar-light', at: [-0.7, 1.35], size: [1.9, 0.08, 0.07], options: { drop: 0.95 } }, { kind: 'bowl', at: [-1.15, 1.35], options: { color: '#e9e2d4' } },
    { kind: 'dining-chair', at: [-1.55, 0.62], turn: 2 }, { kind: 'dining-chair', at: [-0.7, 0.6], turn: -3 }, { kind: 'dining-chair', at: [0.15, 0.63], turn: 1 }, { kind: 'dining-chair', at: [-1.55, 2.08], turn: 181 }, { kind: 'dining-chair', at: [-0.7, 2.1], turn: 177 }, { kind: 'dining-chair', at: [0.15, 2.07], turn: 183 },
    { kind: 'bar-stool', at: [-1.25, -1.05], turn: 178, size: [0.42, 0.66, 0.42], options: { color: '#8a5f3f' } }, { kind: 'bar-stool', at: [-0.3, -1.03], turn: 184, size: [0.42, 0.66, 0.42], options: { color: '#8a5f3f' } }, { kind: 'bar-stool', at: [0.65, -1.05], turn: 180, size: [0.42, 0.66, 0.42], options: { color: '#8a5f3f' } },
    { kind: 'fruit-bowl', at: [0.85, -1.95] }, { kind: 'orchid', at: [1.15, -1.65] }, { kind: 'cutting-boards', at: [0.35, -4.16] }, { kind: 'utensils', at: [-0.55, -4.14] }, { kind: 'oils', at: [-2.05, -4.14] }, { kind: 'kettle', at: [1.05, -4.05], turn: -30 }, { kind: 'coffee-maker', at: [1.6, -4.05] },
    // Entry gallery.
    { kind: 'runner', at: [5.35, -0.9], size: [1.1, 0.01, 4.8] }, { kind: 'console-table', at: [3.27, -2.1], turn: 90, size: [1.8, 0.82, 0.36] }, { kind: 'artwork', at: [3.09, -2.1], y: 1.15, size: [1.5, 1.5, 0.045], options: { motif: 'stone-balance' } },
    { kind: 'globe-lamp', at: [3.27, -2.75] }, { kind: 'fiddle-leaf', at: [7, -3.85] }, { kind: 'bench', at: [7.2, 0.15], turn: 270, size: [1.5, 0.46, 0.4] },
    // Study.
    { kind: 'wool-rug', at: [10.1, -2.3], size: [3, 0.018, 2.1], options: { color: '#b9a88c' } }, { kind: 'office-desk', at: [10, -2.7], size: [1.8, 0.74, 0.8], options: { color: '#6b4a34' } }, { kind: 'task-chair', at: [10, -3.3], turn: 6, surface: { finish: 'leather', color: '#7a5236' } }, { kind: 'laptop', at: [10, -2.82], turn: 180 }, { kind: 'desk-lamp', at: [10.7, -2.75], turn: 200 }, { kind: 'books', at: [9.35, -2.65], turn: 12 },
    { kind: 'bookshelf', at: [12.17, -2.35], turn: 270, size: [2.4, 2.3, 0.35], surface: walnut }, { kind: 'lounge-chair', at: [8.45, -1.35], turn: 128, surface: { finish: 'leather', color: '#7a5236' } }, { kind: 'floor-lamp', at: [7.95, -0.85] }, { kind: 'framed-print', at: [9.4, -0.6], y: 1.3, size: [0.7, 0.95, 0.04], options: { motif: 'contour-hills' } }, { kind: 'companion-core', at: [9.62, -2.95], turn: 172 },
    // Bath.
    { kind: 'vanity', at: [9.35, -0.17], size: [1.8, 1.95, 0.52] }, { kind: 'bathtub', at: [11.45, 1.75], turn: 270, size: [1.75, 0.95, 0.85] }, { kind: 'shower', at: [11.8, 0.05], size: [1.1, 2.1, 0.95] }, { kind: 'toilet', at: [8.3, 3.5], turn: 180 }, { kind: 'towel-ladder', at: [10.3, 3.72], turn: 180 }, { kind: 'bath-mat', at: [10.55, 1.75], turn: 90, size: [1, 0.028, 0.6] },
    { kind: 'side-table', at: [11.5, 3.15], size: [0.4, 0.45, 0.4] }, { kind: 'towels', at: [11.5, 3.15] }, { kind: 'bird-of-paradise', at: [12.05, 3.55] },
    // Bedroom.
    { kind: 'wool-rug', at: [9.75, 6.6], size: [4.4, 0.018, 3], options: { color: '#d3c7b2' } }, { kind: 'platform-bed', at: [9.75, 5.33], size: [2.9, 1.1, 2.3], options: { color: '#a98a66' } }, { kind: 'upholstered-bench', at: [9.75, 6.85], size: [1.5, 0.46, 0.42] }, { kind: 'throw', at: [10.05, 6.85], turn: 4, y: 0.47 },
    { kind: 'lounge-chair', at: [11.55, 9.55], turn: 215, surface: { finish: 'boucle', color: '#d8cdb9' } }, { kind: 'side-table', at: [11.85, 8.75], size: [0.42, 0.5, 0.42] }, { kind: 'tripod-lamp', at: [12.05, 10.4] }, { kind: 'curtains', at: [9.3, 10.9], size: [6, 3, 0.13], options: { color: '#e9e2d4' } },
    { kind: 'dresser', at: [12.05, 7.2], turn: 270, size: [1.6, 0.8, 0.5] }, { kind: 'round-mirror', at: [12.3, 7.2], y: 1.15, size: [0.9, 0.9, 0.04] }, { kind: 'vase', at: [12.05, 6.7], size: [0.16, 0.42, 0.16] },
    // Terrace.
    { kind: 'lounger', at: [-10.75, 8.3], turn: 90 }, { kind: 'lounger', at: [-10.75, 9.7], turn: 90 }, { kind: 'outdoor-sofa', at: [-7.2, 5.1], turn: 0 }, { kind: 'outdoor-sofa', at: [-9.35, 5.75], turn: 90, size: [1.2, 0.86, 0.85] }, { kind: 'fire-bowl', at: [-7.2, 6.35], size: [0.75, 0.5, 0.75] },
    { kind: 'planter', at: [5.5, 10.5], size: [0.6, 2.2, 0.6] },
  ],
  terraces: [
    { rect: { x: -12, z: 4, w: 18, d: 3 }, surface: paver, drop: 1.2 }, { rect: { x: -12, z: 7, w: 3, d: 4 }, surface: paver, drop: 1.4 }, { rect: { x: 3, z: 7, w: 3, d: 4 }, surface: paver, drop: 2 },
    { rect: { x: 3.75, z: -6.3, w: 3, d: 1.8 }, surface: paver, drop: 0.5 },
  ],
  pool: { rect: { x: -9, z: 7, w: 12, d: 4 }, depth: 1.4, infinityEdge: 'S', lights: 4, tile: { finish: 'poolTile', color: '#7fa9a8' } },
  grounds: [
    { rect: { x: -19, z: 2, w: 7, d: 9 }, y: -0.51, surface: gravel, soft: 4 },
    { rect: { x: -9.5, z: -9.4, w: 22, d: 4.75 }, y: -0.17, surface: gravel, soft: 2 },
    { rect: { x: -7, z: -18, w: 21, d: 8.4 }, y: -0.2, surface: { finish: 'gravel', color: '#c4b8a2' }, soft: 5 },
  ],
  steps: [{ rect: { x: -12.72, z: 4.6, w: 0.72, d: 1.8 }, side: 'W', top: 0, bottom: -0.51, surface: paver }],
  beds: [
    { rect: { x: -13.4, z: 11, w: 4.16, d: 1.2 }, y: -0.62, rim: 0.12, drop: 1.1, walls: ['S', 'W'], surface: concrete, plants: [{ kind: 'agave', count: 1 }, { kind: 'rosemary', count: 6, height: 0.6 }, { kind: 'lavender', count: 7 }] },
    { rect: { x: 3.24, z: 11, w: 2.76, d: 1.2 }, y: -0.62, rim: 0.12, drop: 1.6, walls: ['S', 'E'], surface: concrete, plants: [{ kind: 'rosemary', count: 4, height: 0.6 }, { kind: 'lavender', count: 5 }] },
    { rect: { x: -13.4, z: 12.2, w: 18.6, d: 2.1 }, y: -1.05, rim: 0.12, drop: 1.1, walls: ['S', 'W', 'E'], surface: concrete, plants: [{ kind: 'agave', count: 5 }, { kind: 'lavender', count: 26 }, { kind: 'rosemary', count: 12, height: 0.6 }, { kind: 'dry-grass', count: 16 }, { kind: 'artemisia', count: 10 }] },
    { rect: { x: -10.2, z: 14.3, w: 12.6, d: 2.5 }, y: -2.05, rim: 0.12, drop: 1.4, walls: ['S', 'W', 'E'], surface: concrete, plants: [{ kind: 'agave', count: 5 }, { kind: 'fountain-grass', count: 14 }, { kind: 'lavender', count: 18 }, { kind: 'rosemary', count: 10, height: 0.6 }, { kind: 'artemisia', count: 8 }] },
    { rect: { x: -11.95, z: -4.2, w: 1.78, d: 7.9 }, y: -0.5, rim: 0, drop: 0.2, walls: [], soil: { finish: 'gravel', color: '#b9ab93' }, plants: [{ kind: 'agave', count: 3 }, { kind: 'rosemary', count: 5, height: 0.55 }, { kind: 'dry-grass', count: 8 }, { kind: 'artemisia', count: 5 }, { kind: 'lavender', count: 5 }] },
    { rect: { x: -6.6, z: -10.9, w: 10.1, d: 1.28 }, y: -0.17, rim: 0, drop: 0.2, walls: [], soil: { finish: 'mulch', color: '#6d5a47' }, plants: [{ kind: 'agave', count: 4 }, { kind: 'lavender', count: 9 }, { kind: 'fountain-grass', count: 6 }, { kind: 'artemisia', count: 7 }, { kind: 'rosemary', count: 4, height: 0.7 }] },
    { rect: { x: 7, z: -10.9, w: 6.6, d: 1.28 }, y: -0.17, rim: 0, drop: 0.2, walls: [], soil: { finish: 'mulch', color: '#6d5a47' }, plants: [{ kind: 'agave', count: 3 }, { kind: 'lavender', count: 6 }, { kind: 'fountain-grass', count: 4 }, { kind: 'artemisia', count: 5 }] },
  ],
  walls: [
    { from: [-9.5, -9.5], to: [12.5, -9.5], base: -0.2, top: 1.55, thickness: 0.24, surface: concrete, gate: { at: 14.75, width: 2.7, leaf: cedar } },
    { from: [-7, -18.1], to: [14, -18.1], base: -0.2, top: 0.75, thickness: 0.24, surface: concrete },
    { from: [-7.1, -18], to: [-7.1, -9.6], base: -0.2, top: 0.75, thickness: 0.24, surface: concrete },
  ],
  paths: [
    { kind: 'slabs', points: [[5.25, -9.3], [5.25, -6.6]], width: 1.9, surface: travertine },
    { kind: 'stones', points: [[-13.2, 5.5], [-15.4, 5.9], [-17, 7.4], [-18.6, 8.6]], width: 0.85, surface: travertine },
    { kind: 'gravel', points: [[13.9, -13.6], [24, -12.6], [38, -14], [56, -19], [74, -29], [96, -46]], width: 4.2, surface: { finish: 'gravel', color: '#c4b8a2' } },
  ],
  terrain: { slope: 0.34, seaLevel: -42, hills: 46, brow: [[-60, 6], [-20, 8.5], [4, 8.5], [12.5, 2], [60, 0]] },
  planting: [
    { kind: 'olive', at: [-14.9, 3.1], height: 4.7 }, { kind: 'olive', at: [-1.6, -7.2], height: 4.8 }, { kind: 'olive', at: [9.8, -7.1], height: 4.4 }, { kind: 'olive', at: [16.2, 1.6], height: 5 }, { kind: 'olive', at: [-22, 15.5], height: 4.6 }, { kind: 'olive', at: [19, 14], height: 4.4 },
    { kind: 'cypress', at: [-8.3, -15.4], height: 8 }, { kind: 'cypress', at: [-8.6, -13.6], height: 7.2 }, { kind: 'cypress', at: [-8.4, -11.8], height: 7.6 }, { kind: 'cypress', at: [15.4, -17.5], height: 7.8 },
    // The gravel garden west of the terrace.
    { kind: 'boulder', at: [-13.9, 9.7], height: 0.75 }, { kind: 'boulder', at: [-13.1, 10.2], height: 0.42 }, { kind: 'agave', at: [-13.4, 8.6], height: 0.85 }, { kind: 'agave', at: [-14.4, 8.9], height: 0.6 }, { kind: 'agave', at: [-13.2, 3.5], height: 0.8 },
    { kind: 'lavender', at: [-13, 7.4], count: 5, spread: 0.9 }, { kind: 'lavender', at: [-15.4, 10.6], count: 9, spread: 1.6 }, { kind: 'dry-grass', at: [-17.2, 10.9], count: 14, spread: 2.2 }, { kind: 'dry-grass', at: [-19.6, 5.4], count: 14, spread: 2 }, { kind: 'rosemary', at: [-16.8, 2.1], count: 8, spread: 2 }, { kind: 'rosemary', at: [-15.2, -1.4], count: 8, spread: 2.6, height: 0.9 }, { kind: 'lavender', at: [-13.6, 0.6], count: 9, spread: 1.7 }, { kind: 'dry-grass', at: [-14.2, -3.8], count: 14, spread: 2.8 }, { kind: 'boulder', at: [-13.4, -1.6], height: 0.7 }, { kind: 'boulder', at: [-14.3, -1.1], height: 0.38 },
    // The entry court and the foot of its wall.
    { kind: 'boulder', at: [0.8, -6.3], height: 0.7 }, { kind: 'boulder', at: [1.7, -6.9], height: 0.4 }, { kind: 'agave', at: [2.3, -5.9], height: 0.8 }, { kind: 'lavender', at: [-4.8, -8.5], count: 12, spread: 2.4 }, { kind: 'dry-grass', at: [8.6, -8.4], count: 10, spread: 1.8 }, { kind: 'agave', at: [8, -6], height: 0.75 }, { kind: 'rosemary', at: [-7.6, -6], count: 6, spread: 1.4 },
    // The hill below the beds: scrub in drifts, stones the soil has washed from, and dry grass between them.
    { kind: 'rosemary', at: [-15, 14.5], count: 9, spread: 2.6 }, { kind: 'agave', at: [-14.2, 15.6], count: 3, spread: 1.4 }, { kind: 'boulder', at: [-15.6, 13.4], height: 1.1 }, { kind: 'boulder', at: [-4.5, 19.5], height: 1.2 }, { kind: 'boulder', at: [-3.1, 20.1], height: 0.6 }, { kind: 'boulder', at: [-9, 24], height: 0.55, count: 7, spread: 5 }, { kind: 'boulder', at: [11, 20], height: 0.6, count: 8, spread: 5 },
    { kind: 'lavender', at: [-1, 18.4], count: 12, spread: 2.4 }, { kind: 'artemisia', at: [3.8, 17.4], count: 12, spread: 2.2 }, { kind: 'rosemary', at: [6.4, 15.8], count: 10, spread: 2.4 }, { kind: 'boulder', at: [7.8, 13.6], height: 1.1 }, { kind: 'agave', at: [8.9, 12.6], count: 3, spread: 1.2 }, { kind: 'yucca', at: [13.8, 11.6], count: 3, spread: 1.6 },
    // Rocks and shade plants under the bedroom wing.
    { kind: 'boulder', at: [9.2, 11.6], height: 0.7, count: 9, spread: 3 }, { kind: 'boulder', at: [11, 14.5], height: 1.15, count: 2, spread: 1.6 }, { kind: 'agave', at: [11.8, 12.8], count: 5, spread: 2 }, { kind: 'dry-grass', at: [9.4, 14.4], count: 22, spread: 3.2 }, { kind: 'rosemary', at: [13.4, 14.4], count: 7, spread: 2, height: 0.8 }, { kind: 'grass', at: [6, 17.6], height: 0.48, spread: 4.5, count: 560 },
    { kind: 'juniper', at: [-19, 21], count: 7, spread: 4 }, { kind: 'rosemary', at: [-13, 30], count: 12, spread: 6 }, { kind: 'olive', at: [4, 31], count: 4, spread: 6, height: 2 }, { kind: 'rosemary', at: [16, 24], count: 12, spread: 5 }, { kind: 'juniper', at: [21, 7], count: 7, spread: 4 }, { kind: 'juniper', at: [-27, 6], count: 8, spread: 4.5 }, { kind: 'rosemary', at: [17, -8], count: 9, spread: 3 },
    // Maquis down to the cliffs and up the hill behind.
    { kind: 'olive', at: [0, 56], count: 34, spread: 46, height: 2.1 }, { kind: 'rosemary', at: [4, 52], count: 44, spread: 44, height: 1.3 }, { kind: 'juniper', at: [-6, 54], count: 36, spread: 46, height: 1.2 }, { kind: 'olive', at: [4, -48], count: 24, spread: 42, height: 2.4 }, { kind: 'rosemary', at: [0, -44], count: 26, spread: 40, height: 1.3 }, { kind: 'juniper', at: [6, -46], count: 22, spread: 42, height: 1.2 },
    { kind: 'grass', at: [-13, 25], height: 0.52, spread: 11, count: 2700 }, { kind: 'grass', at: [7, 26], height: 0.52, spread: 11, count: 2700 }, { kind: 'grass', at: [-4.6, 20.4], height: 0.46, spread: 4.6, count: 520 }, { kind: 'grass', at: [16, 14], height: 0.5, spread: 6.5, count: 900 }, { kind: 'grass', at: [-25, 13], height: 0.5, spread: 6.5, count: 1000 }, { kind: 'grass', at: [21, -3], height: 0.5, spread: 6, count: 800 }, { kind: 'grass', at: [-19, -6], height: 0.5, spread: 7, count: 1000 },
  ],
  viewpoint: { eye: [-18, 1.9, 9], target: [6, 0.6, 9.6] },
  landings: landings as unknown as HomeSpecInput['landings'],
  views: [
    { id: 'arrival', name: 'The gate', eye: [9.5, 1.5, -16.8], target: [3.4, 1.5, -4] }, { id: 'door', name: 'The front door', eye: [5.2, 1.5, -9.2], target: [5.2, 1.5, -4] },
    { id: 'pool-edge', name: 'Over the pool to the sea', eye: [-7.5, 1.6, 5.2], target: [2, -1.5, 22] }, { id: 'coast', name: 'The hill and the coast', eye: [-20, -1.3, 20], target: [10, -3, 24] }, { id: 'below', name: 'From the garden below', eye: [-4, -2.2, 24], target: [7, 0.4, 7] },
    { id: 'living', name: 'The living room', eye: [-9.2, 1.5, 2.4], target: [0, 0.9, -2.6] }, { id: 'island', name: 'Over the kitchen island', eye: [2.4, 1.55, -3.35], target: [-8, 0.8, 4] }, { id: 'bedroom', name: 'The bedroom and the pool', eye: [12, 1.55, 4.6], target: [6, 0.9, 10.4] },
  ],
};
