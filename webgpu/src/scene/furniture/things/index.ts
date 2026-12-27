import type { Vec3 } from '../../geometry/MeshBuilder';
import { HOUSEHOLD, HOUSEHOLD_FILES } from '../household';
import type { Piece, PieceDef, PieceSet } from '../kit';

/** What a file of things exports: a builder for each kind it holds. */
export type Builders = Readonly<Record<string, (p: Piece) => void>>;
/** The files, each fetched when a home names one of its kinds, and what of them is built where. */
const FILES = {
  ...HOUSEHOLD_FILES,
  botany: () => import('./botany'), everyday: () => import('./everyday'), large: () => import('./large'), lake: () => import('./lake'), mesa: () => import('./mesa'),
  desk: () => import('./desk'), ropes: () => import('./ropes'), walls: () => import('./walls'), larder: () => import('./larder'), trades: () => import('./trades'),
  work: () => import('./work'), road: () => import('./road'), glass: () => import('./glass'), parish: () => import('./parish'), pavilion: () => import('./pavilion'), bakery: () => import('./bakery'), removal: () => import('./removal'), practice: () => import('./practice'), byre: () => import('./byre'),
} satisfies Record<string, () => Promise<{ kinds: Builders }>>;
type File = keyof typeof FILES;

type Boxes = NonNullable<PieceDef['solid']>;
type Row = readonly [file: File, width: number, height: number, depth: number, mount?: PieceDef['mount'], /** Height over the floor of what hangs on a wall. */ y?: number, solid?: Boxes];
/** Only its lower part stands in one's way, `h` high. */
export const upTo = (h: number): Boxes => ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, h, d / 2] }];

const NONE: Boxes = () => [];
/** A frame one walks through. */
const POSTS: Boxes = ({ w, h, d }) => [-1, 1].map((s) => ({ min: [s * (w / 2 - 0.05) - 0.05, 0, -d / 2], max: [s * (w / 2 - 0.05) + 0.05, h, d / 2] }));

/** A post in the middle. */
const STEM: Boxes = ({ h }) => [{ min: [-0.06, 0, -0.06], max: [0.06, h, 0.06] }];
/** A post at the left end that carries something over one's head. */
const POST: Boxes = ({ w, h }) => [{ min: [-w / 2, 0, -0.07], max: [-w / 2 + 0.14, h, 0.07] }];

/** Every kind of thing: where it is built, how large it usually is, and where it goes. docs/THINGS.md shows them. */
const KINDS: Readonly<Record<string, Row>> = {
  ...HOUSEHOLD,
  telegraph: ['everyday', 0.5, 0.86, 0.26, 'top'], 'sea-boots': ['everyday', 0.66, 0.72, 0.42], 'galley-trolley': ['everyday', 0.305, 1.03, 0.81], 'rope-ladder': ['everyday', 0.86, 2.7, 0.12, 'ceiling'], 'rope-bucket': ['everyday', 0.26, 1.5, 0.26, 'ceiling'],
  hoist: ['everyday', 0.3, 1.5, 0.95, 'wall', 2.4],
  'signal-arm': ['everyday', 1.25, 2.5, 0.3], 'lever-frame': ['everyday', 0.36, 1.0, 0.56], 'bell-cord': ['everyday', 2.4, 0.3, 0.1, 'wall', 1.75], 'brake-pedal': ['everyday', 0.11, 0.17, 0.19, 'floor', undefined, NONE], 'tail-lamp': ['everyday', 0.13, 0.3, 0.05, 'wall', 2.15],
  'tortoise-door': ['everyday', 0.24, 0.28, 0.21, 'wall', 0], 'bread-hatch': ['everyday', 0.72, 0.56, 0.17, 'wall', 0.98], dumbwaiter: ['everyday', 0.8, 2.4, 0.6], 'height-marks': ['everyday', 1.02, 2.12, 0.13, 'floor', undefined, POSTS],
  'fruit-bowl-cards': ['everyday', 0.36, 0.13, 0.36, 'top'], 'line-book': ['everyday', 0.5, 0.3, 0.36, 'top'], telephone: ['everyday', 0.21, 0.34, 0.16, 'wall', 1.3], 'crack-gauge': ['everyday', 0.11, 0.06, 0.012, 'wall', 1.4], 'stuffed-pike': ['everyday', 1.25, 0.42, 0.18, 'wall', 1.5],
  movement: ['everyday', 1.0, 0.05, 0.5, 'top'],
  'locked-box': ['everyday', 0.19, 0.075, 0.16, 'top'], sticker: ['everyday', 0.15, 0.15, 0.006, 'wall', 1.45],
  'clock-wall': ['everyday', 1.35, 1.35, 0.09, 'wall', 0.95], 'tape-line': ['everyday', 0.97, 2.2, 3, 'floor', undefined, NONE], 'portrait-wall': ['everyday', 2.1, 2.13, 0.03, 'wall', 0.16], 'pad-frames': ['everyday', 1.8, 0.36, 0.025, 'wall', 1.35], 'game-shelf': ['everyday', 1.8, 2.1, 0.32],
  'frame-on-pegs': ['everyday', 1.05, 0.62, 0.2, 'wall', 1.5], 'door-guitar': ['everyday', 0.4, 1.02, 0.36],
  'marble-run': ['large', 2.4, 10, 0.4, 'wall', 0, NONE],
  'on-hooks': ['everyday', 0.52, 1.0, 0.24, 'wall', 0.82], 'banner-frame': ['everyday', 4.2, 1.5, 1.3, 'ceiling'],
  'pipe-organ': ['large', 5, 9, 1.9, 'floor', undefined, upTo(2.3)], 'worn-piano': ['large', 1.51, 1.71, 2.38, 'floor', undefined, upTo(1)],
  'gym-table': ['large', 4.2, 0.75, 0.95], 'year-stair': ['large', 2.6, 8.6, 2.6], 'chalked-dent': ['large', 0.6, 0.002, 0.24, 'floor', undefined, NONE], 'house-model': ['large', 0.68, 0.36, 0.44, 'top'], 'earth-cube': ['large', 1, 1.15, 1],
  'left-bouquets': ['large', 0.46, 0.68, 0.46], 'vanilla-vine': ['large', 6, 0.45, 0.4, 'ceiling'],
  'pillar-box': ['everyday', 0.5, 1.32, 0.52], grindstone: ['everyday', 1.9, 1.42, 0.68], 'glass-hive': ['everyday', 0.74, 1.15, 0.36], 'held-crate': ['everyday', 1.2, 2.2, 0.5], 'snow-keeper': ['everyday', 2.3, 1.4, 0.8],
  sign: ['everyday', 0.42, 0.3, 0.024, 'wall', 1.45], volumes: ['everyday', 0.5, 0.24, 0.17, 'top'], tin: ['everyday', 0.21, 0.09, 0.21, 'top'], vessel: ['everyday', 0.3, 0.28, 0.3], pole: ['everyday', 0.36, 2.3, 0.42], hive: ['everyday', 0.5, 1.15, 0.62], goal: ['everyday', 3, 2, 0.1, 'floor', undefined, POSTS], 'bar-counter': ['everyday', 2.4, 1.08, 0.72],
  wheelchair: ['everyday', 0.66, 0.95, 0.98], 'cab-seat': ['everyday', 1.0, 1.02, 0.72], 'quay-glasses': ['everyday', 0.24, 0.22, 0.34, 'wall', 1.1, NONE], 'two-radios': ['everyday', 0.2, 0.26, 0.11, 'top'], 'string-cups': ['everyday', 1.6, 1.75, 0.2, 'floor', undefined, NONE],
  'egg-timer': ['everyday', 0.2, 0.2, 0.11, 'wall', 1], 'pencil-jars': ['everyday', 1.4, 0.2, 0.09, 'top'], 'weekly-pile': ['everyday', 0.34, 1.32, 0.44], 'war-board': ['everyday', 2, 0.75, 0.86], 'threshold-shelf': ['everyday', 1.1, 0.34, 0.17, 'wall', 1.1], 'rope-end': ['everyday', 0.17, 0.036, 0.04, 'top'], 'oilskin-parcel': ['everyday', 0.27, 0.36, 0.05, 'wall', 1.2],
  'level-shower': ['everyday', 1.5, 2.1, 1.1], 'low-basin': ['everyday', 0.45, 0.66, 0.34, 'wall', 0], 'named-mugs': ['everyday', 0.38, 0.1, 0.11, 'top'], 'filed-portrait': ['everyday', 0.3, 0.38, 0.022, 'wall', 1], 'stowage-plan': ['everyday', 0.2, 0.28, 0.006, 'floor', undefined, NONE],
  'apple-rows': ['everyday', 0.8, 0.08, 0.5, 'top'], 'peg-line': ['everyday', 2.6, 1.25, 0.46, 'ceiling', undefined, NONE], 'number-bench': ['everyday', 1.8, 1.72, 0.4], deckchair: ['everyday', 0.6, 0.88, 1.05], 'pencil-row': ['everyday', 0.1, 0.012, 0.2, 'top'],
  microscope: ['lake', 0.2, 0.38, 0.26, 'top'], 'mud-cores': ['lake', 1.2, 1.5, 0.24], 'weather-hut': ['lake', 0.44, 0.44, 0.42, 'top'], 'life-jackets': ['lake', 0.5, 1.35, 0.19, 'wall', 0.35], 'bell-post': ['lake', 0.5, 2.1, 0.28, 'floor', undefined, POST],
  'dog-lead': ['lake', 0.16, 0.62, 0.05, 'wall', 1], 'white-disc': ['lake', 0.27, 0.72, 0.08, 'wall', 1.05], 'fire-guard': ['lake', 1.5, 0.62, 0.4],
  swan: ['lake', 0.56, 0.95, 1.25, 'floor', undefined, NONE], 'reed-nest': ['lake', 1.1, 0.3, 1.1, 'floor', undefined, NONE], 'reading-wardrobe': ['lake', 1.9, 2.15, 1.2], 'spoon-cupboard': ['lake', 0.7, 0.9, 0.95], 'soup-spoon': ['lake', 0.32, 0.025, 0.07, 'top'],
  'lab-fridge': ['lake', 0.95, 1.9, 0.7], 'rail-net': ['lake', 2, 0.9, 0.03, 'floor', undefined, NONE], 'hooded-towel': ['lake', 0.42, 0.72, 0.12, 'wall', 0.6], 'winter-graph': ['lake', 1.5, 0.62, 0.03, 'wall', 1.3], 'crate-cot': ['lake', 1.25, 0.6, 0.7], 'block-crate': ['lake', 0.62, 0.24, 0.42], 'gauge-staff': ['lake', 0.36, 1.95, 0.3],
  'spot-welder': ['large', 0.7, 1.45, 1.15, 'floor', undefined, ({ w, h, d }) => [{ min: [-w * 0.34, 0, -d / 2], max: [w * 0.34, h, d * 0.08] }]], 'coach-seat': ['large', 1.25, 0.92, 0.68], 'cobble-drum': ['large', 1.35, 1.4, 0.8], 'mould-rack': ['large', 1.5, 0.95, 0.5], 'drawer-wall': ['large', 2.6, 2.14, 0.32], 'chalk-door': ['large', 3.2, 2.9, 0.05, 'wall', 0.05],
  'hung-sign': ['large', 0.5, 1.5, 0.03, 'ceiling'], 'ices-chest': ['large', 1.4, 0.88, 0.68], 'pinned-glove': ['large', 0.34, 0.44, 0.06, 'wall', 1.7], 'track-mark': ['large', 1.4, 0.006, 0.6, 'floor', undefined, NONE], 'sand-crates': ['large', 3, 0.72, 1.05], 'carriage-lamp': ['large', 0.2, 0.4, 0.2, 'top'], 'ticket-roll': ['large', 0.3, 1.5, 0.3], 'charge-post': ['large', 0.3, 1.2, 0.2], 'step-edges': ['large', 3, 1.23, 2.1, 'floor', undefined, NONE],
  'van-table': ['large', 3.5, 0.75, 0.86], 'ring-on-nail': ['large', 0.13, 0.16, 0.04, 'wall', 1.5], 'music-stand': ['large', 0.6, 1.4, 0.5], 'chalk-outline': ['large', 0.4, 0.07, 0.3, 'floor', undefined, NONE], 'ghost-hatch': ['large', 0.96, 1.36, 0.2, 'wall', 0.82],
  'named-towels': ['large', 1.3, 0.7, 0.08, 'wall', 0.95], 'stone-trough': ['large', 0.8, 1.1, 0.5], 'hung-mask': ['large', 0.2, 0.32, 0.13, 'wall', 1.3], 'paper-hand': ['large', 0.3, 0.28, 0.24, 'top', undefined, NONE],
  'ticket-ceiling': ['everyday', 0.66, 1.1, 0.8, 'ceiling', undefined, NONE], 'ticket-machine': ['everyday', 0.62, 1.58, 0.6], 'door-camera': ['everyday', 0.09, 0.15, 0.15, 'wall', 2.1], 'lever-switch': ['everyday', 0.085, 0.085, 0.06, 'wall', 1.05], 'dented-cup': ['everyday', 0.2, 0.26, 0.14, 'top'], 'bathing-caps': ['everyday', 0.92, 0.27, 0.13, 'wall', 1.45], 'bagged-disc': ['everyday', 0.16, 0.14, 0.16, 'top'], 'pin-map': ['everyday', 1.6, 1.15, 0.09, 'wall', 0.95],
  scoreboard: ['everyday', 1.5, 0.95, 0.16],
  'chalk-arrow': ['everyday', 0.5, 0.36, 0.08, 'wall', 0.3], 'step-books': ['everyday', 2.5, 1.88, 0.1, 'wall', 0.75], 'room-curtain': ['everyday', 2.4, 2.1, 0.16], 'ridge-tent': ['everyday', 1.25, 1.15, 1.7], 'type-drawer': ['everyday', 1.1, 0.6, 0.045, 'wall', 1.12], tester: ['everyday', 0.3, 0.22, 0.26], 'coin-jars': ['everyday', 0.72, 0.13, 0.1, 'top'], 'trestle-bench': ['everyday', 1.5, 0.75, 0.75], 'labelled-bins': ['everyday', 2.2, 1.08, 0.66], 'snail-box': ['everyday', 0.33, 0.14, 0.2],
  'jar-bench': ['botany', 3.2, 1.3, 0.75, 'floor', undefined, upTo(1)], 'turning-table': ['botany', 1.2, 1.25, 1.2, 'floor', undefined, upTo(0.78)], 'copying-press': ['botany', 0.6, 1.1, 0.46], 'wash-tray': ['botany', 2, 0.84, 0.86], 'pinned-card': ['botany', 0.15, 0.1, 0.012, 'wall', 1.5], 'slip-on-stake': ['botany', 0.17, 1.05, 0.08],
  'seat-ribbon': ['botany', 0.4, 0.34, 0.28, 'top', undefined, NONE], 'cleat-rail': ['botany', 0.9, 1.5, 0.09, 'wall', 1.05, NONE], 'reed-bundle': ['botany', 0.7, 1.55, 0.7],
  'record-wall': ['mesa', 1.7, 1.9, 0.35], 'tennis-table': ['mesa', 2.74, 0.76, 1.525], 'toast-rack': ['mesa', 0.2, 0.13, 0.1, 'top'], 'bat-on-nail': ['mesa', 0.19, 0.38, 0.036, 'wall', 1.35], 'book-tower': ['mesa', 0.3, 0.85, 0.24], 'lever-pushchair': ['mesa', 0.52, 1.02, 0.84], 'portable-typewriter': ['mesa', 0.29, 0.24, 0.3, 'top'], 'page-line': ['mesa', 0.036, 0.32, 2.2, 'wall', 1.55],
  'zinc-labels': ['mesa', 1.6, 0.2, 0.5, 'floor', undefined, NONE], 'stone-basin': ['mesa', 0.42, 0.09, 0.42, 'floor', undefined, NONE], burrow: ['mesa', 1.1, 0.42, 1.2], 'low-umbrella': ['mesa', 2.1, 1.5, 1.9], 'five-sticks': ['mesa', 0.42, 0.2, 0.42, 'floor', undefined, NONE], 'pinhole-suns': ['mesa', 0.75, 0.003, 0.3, 'ceiling', undefined, NONE], 'comb-and-feather': ['mesa', 0.24, 0.02, 0.13, 'top'], 'run-posters': ['mesa', 0.46, 0.56, 0.24],
  metronome: ['desk', 0.115, 0.23, 0.115, 'top'], 'brass-scales': ['desk', 0.46, 0.46, 0.24, 'top'], stamps: ['desk', 0.26, 0.15, 0.19, 'top'], 'ink-set': ['desk', 0.26, 0.1, 0.14, 'top'], 'field-glasses': ['desk', 0.24, 0.12, 0.3, 'top'], 'plumb-bob': ['desk', 0.17, 0.09, 0.12, 'top'], 'pin-cushion': ['desk', 0.12, 0.09, 0.12, 'top'], 'hand-lens': ['desk', 0.22, 0.013, 0.09, 'top'],
  'date-stamp': ['desk', 0.26, 0.11, 0.17, 'top'], 'slot-gauge': ['desk', 0.38, 0.2, 0.14, 'floor', undefined, NONE], 'coin-tray': ['desk', 0.24, 0.036, 0.15, 'top'], 'old-radio': ['desk', 0.3, 0.19, 0.12, 'top'],
  'ferry-bench': ['everyday', 3.4, 0.88, 0.6], 'outline-wall': ['everyday', 1.7, 0.5, 0.09, 'wall', 1.3, NONE],
  'deck-number': ['everyday', 0.6, 0.002, 0.8, 'rug', undefined, NONE],
  handprints: ['trades', 0.86, 0.012, 0.36, 'floor', undefined, NONE], 'boathook-outline': ['trades', 2.5, 0.24, 0.1, 'wall', 1.7],
  enlarger: ['trades', 0.42, 0.95, 0.5, 'top'], 'dark-trays': ['trades', 0.9, 0.06, 0.3, 'top'], 'tenor-horn': ['trades', 0.42, 1.05, 0.42], 'violin-line': ['trades', 2.7, 0.86, 0.24, 'ceiling', undefined, NONE], 'clamp-rail': ['trades', 1.1, 0.72, 0.15, 'wall', 1.05],
  'damp-dial': ['trades', 0.13, 0.15, 0.13, 'top'], 'glue-cup': ['trades', 0.24, 0.085, 0.14, 'top'], 'school-model': ['trades', 0.74, 0.17, 0.5, 'top'], 'gutter-wall': ['trades', 1.7, 1.75, 0.16, 'wall', 0.35], 'paper-moon': ['trades', 1.3, 1.5, 1.3, 'ceiling'],
  'paper-kitchen': ['trades', 1.1, 1.35, 0.62], 'bus-mirror': ['trades', 0.62, 0.17, 0.15, 'wall', 1.75], porthole: ['trades', 0.36, 0.36, 0.07, 'wall', 1.35], 'toy-cows': ['trades', 0.42, 0.09, 0.12, 'top'], 'herb-drawer': ['trades', 0.4, 0.16, 0.3, 'top'], 'driver-seat': ['trades', 0.66, 1.2, 0.72],
  'small-stove': ['larder', 0.56, 0.62, 0.6], flask: ['larder', 0.14, 0.32, 0.11, 'top'], 'tin-cups': ['larder', 0.36, 0.085, 0.1, 'top'], 'sugar-bowl': ['larder', 0.24, 0.12, 0.14, 'top'], 'lunch-tin': ['larder', 0.22, 0.075, 0.14, 'top'], 'bread-peel': ['larder', 0.34, 2.3, 0.4], 'flour-bin': ['larder', 0.7, 0.82, 0.72],
  'crust-drum': ['larder', 0.3, 0.09, 0.24, 'top'], 'knife-rack': ['larder', 0.46, 0.42, 0.034, 'wall', 1.3], 'pantry-shelves': ['larder', 1.1, 2, 0.32], 'tray-shower': ['larder', 0.85, 2.05, 0.85, 'floor', undefined, NONE],
  'card-rack': ['walls', 0.36, 0.56, 0.045, 'wall', 1.05], 'hook-board': ['walls', 0.5, 0.4, 0.075, 'wall', 1.25], 'notice-board': ['walls', 0.8, 0.6, 0.04, 'wall', 1.15], pigeonholes: ['walls', 0.92, 0.64, 0.26, 'wall', 0.95],
  barometer: ['walls', 0.2, 0.2, 0.05, 'wall', 1.5], certificates: ['walls', 1, 0.46, 0.022, 'wall', 1.35], 'blind-mirror': ['walls', 0.52, 0.78, 0.04, 'wall', 1.15], 'line-plan': ['walls', 1.1, 0.16, 0.012, 'wall', 1.6], 'child-drawings': ['walls', 1.1, 0.7, 0.03, 'wall', 0.7], 'day-block': ['walls', 0.13, 0.22, 0.03, 'wall', 1.45], 'river-map': ['walls', 2.1, 0.05, 1.5, 'ceiling', undefined, NONE],
  'rope-coils': ['ropes', 1.3, 0.62, 0.15, 'wall', 1.5], 'rope-heap': ['ropes', 0.42, 0.06, 0.42], ladder: ['ropes', 0.44, 2.5, 0.75], 'climbing-harness': ['ropes', 0.36, 0.52, 0.13, 'wall', 1.05], 'plumb-line': ['ropes', 0.05, 1.75, 0.055, 'wall', 0.12], 'on-nail': ['ropes', 0.07, 0.26, 0.06, 'wall', 1.35],
  'hen-house': ['work', 1.7, 1.45, 1.7], 'concrete-mixer': ['work', 1.05, 1.5, 1.4], 'milk-tank': ['work', 2.5, 0.16, 2.5, 'floor', undefined, ({ w, d }) => [{ min: [-w * 0.4, -0.1, -d * 0.4], max: [w * 0.4, 0.5, d * 0.4] }]], pallets: ['work', 1.2, 0.72, 0.8], crates: ['work', 1.35, 0.26, 0.34], 'cable-drum': ['work', 1.1, 0.72, 1.1],
  'wood-pile': ['work', 2.4, 1.25, 0.36], scaffold: ['work', 4.4, 5.1, 1.35, 'floor', undefined, ({ w, d }) => [-1, 1].flatMap((s) => [-1, 1].map((e) => ({ min: [s * (w / 2 - 0.06) - 0.1, 0, e * (d / 2 - 0.06) - 0.1] as Vec3, max: [s * (w / 2 - 0.06) + 0.1, 2, e * (d / 2 - 0.06) + 0.1] as Vec3 })))], 'rubble-skip': ['work', 2.6, 1.1, 1.5],
  'hand-pump': ['work', 0.42, 1.35, 0.6], 'horse-trough': ['work', 1.5, 1.05, 0.62, 'floor', undefined, upTo(0.55)], 'cold-frame': ['work', 1.9, 0.42, 1.1], 'trial-rails': ['work', 11.2, 0.95, 0.3], 'rain-post': ['work', 0.2, 1.15, 0.2],
  'milk-ramp': ['work', 2.4, 1.4, 1.3, 'floor', undefined, upTo(0.7)], heap: ['work', 1.8, 0.55, 1.4], 'van-shutters': ['work', 4.2, 2.6, 0.12, 'wall', 0],
  lorry: ['road', 2.35, 3.05, 6.2], 'two-seater': ['parish', 1.62, 1.22, 4.06], 'tea-urn': ['parish', 0.44, 0.6, 0.48, 'top'], 'scraped-bricks': ['parish', 1.05, 0.07, 0.01, 'wall', 0.35], 'watch-hook': ['parish', 0.05, 0.17, 0.045, 'wall', 1.35], 'pegged-towel': ['parish', 0.46, 0.36, 0.04, 'top', undefined, NONE], 'souffle-dish': ['parish', 0.21, 0.15, 0.21, 'top'],
  'bell-rope': ['bakery', 0.13, 1.75, 0.09, 'ceiling', undefined, NONE], 'bread-oven': ['bakery', 2.2, 2.3, 2.1], 'bread-rack': ['bakery', 1.3, 1.8, 0.5], 'flour-sacks': ['bakery', 1.25, 0.72, 0.92], 'iron-beam': ['bakery', 4.2, 0.2, 0.14, 'ceiling', undefined, NONE], 'kept-bricks': ['bakery', 1.05, 0.066, 0.215, 'top'], 'finger-post': ['bakery', 1.8, 2.55, 0.7, 'floor', undefined, STEM],
  staging: ['glass', 2.4, 1.05, 0.72, 'floor', undefined, upTo(0.76)], 'hung-pots': ['glass', 2.2, 0.85, 0.42, 'ceiling', undefined, NONE], 'heating-pipes': ['glass', 3.6, 0.5, 0.2], 'glasshouse-stove': ['glass', 0.62, 2.2, 0.72, 'floor', undefined, ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, 1.1, d / 2] }]], 'pot-pyramid': ['glass', 0.62, 0.95, 0.62], 'duck-house': ['glass', 0.9, 0.85, 1.1],
  rover: ['removal', 0.7, 0.98, 0.94], 'inspection-camera': ['removal', 0.24, 0.52, 0.1, 'wall', 1.15], 'tying-rings': ['removal', 4.2, 0.95, 0.3, 'wall', 0.7, NONE], 'ear-tags': ['removal', 0.075, 1.1, 0.012, 'wall', 0.75], 'yard-sign': ['removal', 5.4, 4.4, 0.24, 'floor', undefined, POSTS],
  'blanket-door': ['removal', 0.84, 1.86, 0.13, 'ceiling', undefined, NONE], 'chain-hoist': ['removal', 0.66, 3.4, 2.6, 'ceiling', undefined, NONE], 'blind-arch': ['removal', 2.8, 2.6, 0.07, 'wall', 0, NONE], 'ramp-table': ['removal', 4, 0.75, 0.95],
  'firm-boxes': ['removal', 1.5, 1.05, 0.42], wrapped: ['removal', 1.1, 1.9, 0.6], 'sack-truck': ['removal', 0.52, 1.25, 0.62], 'leaning-boards': ['removal', 0.8, 2.3, 0.42], 'framed-receipt': ['removal', 0.3, 0.4, 0.02, 'wall', 1.3], 'empty-rooms': ['removal', 1.7, 0.6, 0.012, 'wall', 1.1], 'box-labels': ['removal', 1.3, 1.7, 0.008, 'wall', 0.7, NONE],
  'numbered-beam': ['pavilion', 5, 0.12, 0.07, 'ceiling', undefined, NONE], 'old-beam': ['pavilion', 5, 0.2, 0.17, 'ceiling', undefined, NONE], 'step-strip': ['pavilion', 0.6, 0.03, 5.2, 'floor', undefined, NONE], 'salt-ring': ['pavilion', 0.22, 0.05, 0.22, 'top'], 'tuned-glasses': ['pavilion', 0.52, 0.21, 0.1, 'top'], 'offcut-case': ['pavilion', 0.8, 0.4, 0.4], 'tuning-fork': ['pavilion', 0.07, 0.42, 0.06, 'wall', 1.15],
  // The things of a practice of architects.
  'light-table': ['practice', 2, 0.9, 0.95], barre: ['practice', 3.6, 0.72, 0.17, 'wall', 0.42], 'tree-line': ['practice', 4, 0.24, 0.14, 'ceiling', undefined, NONE], taximeter: ['practice', 0.2, 0.32, 0.15, 'top'],
  'punch-bowl': ['practice', 0.36, 0.27, 0.36, 'top'], 'numbered-kettle': ['practice', 0.28, 0.25, 0.2, 'top'], 'lath-room': ['practice', 6.4, 0.022, 3.6, 'floor', undefined, NONE], 'column-board': ['practice', 1.5, 1.05, 0.95],
  'card-corridor': ['practice', 0.46, 0.17, 0.12, 'top'], 'brass-semicolon': ['practice', 0.21, 0.016, 0.297, 'top'], 'hen-drawing': ['practice', 0.36, 0.48, 0.022, 'wall', 1.18], 'gym-card': ['practice', 0.24, 0.19, 0.02, 'wall', 1.45], 'pinned-drawings': ['practice', 2.4, 1.2, 0.014, 'wall', 1],
  'boot-brush': ['byre', 1, 0.13, 0.26, 'rug', undefined, NONE], 'glass-marble': ['byre', 0.026, 0.026, 0.026, 'top'], 'pod-label': ['byre', 0.16, 0.3, 0.06, 'top', undefined, NONE], 'bark-sack': ['byre', 0.66, 0.56, 0.6], 'perfume-tester': ['byre', 0.055, 0.1, 0.045, 'top'],
  'pencil-lane': ['byre', 6, 0.003, 0.5, 'rug', undefined, NONE], 'clay-pipe': ['byre', 0.42, 0.13, 0.13, 'top'], 'pod-frame': ['byre', 1.4, 0.07, 1.8, 'floor', undefined, NONE], 'sweating-crate': ['byre', 0.62, 0.34, 0.44, 'top'], 'pod-jars': ['byre', 1.1, 0.19, 0.09, 'top'], 'vanilla-posts': ['byre', 2.5, 1.95, 0.52], 'floor-grate': ['byre', 0.3, 0.006, 0.3, 'rug', undefined, NONE],
};

const loaded = new Map<File, Builders>(), waiting = new Map<File, Promise<void>>();
function load(file: File): Promise<void> {
  let job = waiting.get(file);
  // No home stands without one of its things. Whoever needs what did not come may ask again.
  if (!job) waiting.set(file, job = (FILES[file] as () => Promise<{ kinds: Builders }>)().then(({ kinds }) => { loaded.set(file, kinds); }).catch((error: unknown) => { waiting.delete(file); throw error; }));
  return job;
}
/** Fetches what a home's file names, or every thing there is, and rejects when some of it does not come. Has to be done before such a home is planned; in Node, for scripts and tests, all of them are there from the start. */
export async function bring(source: unknown): Promise<void> {
  const files = new Set<File>();
  if (source === 'all') for (const file of Object.keys(FILES)) files.add(file as File);
  else for (const [, type] of (JSON.stringify(source) ?? '').matchAll(/"type":"([^"]+)"/g)) if (Object.hasOwn(KINDS, type!)) files.add(KINDS[type!]![0]);
  await Promise.all([...files].map(load));
}

const pieceOf = (type: string, [file, w, h, d, mount, mountY, solid]: Row): PieceDef => ({
  size: [w, h, d] as Vec3, ...(mount && { mount }), ...(mountY !== undefined && { mountY }), ...(solid && { solid }),
  build(p) {
    const kinds = loaded.get(file);
    if (kinds === undefined) throw new Error(`${type} was not brought: await bring(source) from furniture/things before planning a home`);
    if (!kinds[type]) throw new Error(`furniture/things/${file}.ts builds no ${type}`);
    kinds[type](p);
  },
});
/** The things people are made of, as pieces like all others. */
export const things: PieceSet = Object.fromEntries(Object.entries(KINDS).map(([type, row]) => [type, pieceOf(type, row)]));

if (import.meta.env?.SSR || import.meta.env?.MODE === 'test') await bring('all');
