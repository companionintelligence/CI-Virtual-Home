import type { PieceDef } from '../kit';

/** The two files of the household, each fetched when a home names one of its kinds; `things` fetches them together with its own. */
export const HOUSEHOLD_FILES = { inside: () => import('./inside'), outside: () => import('./outside') } as const;
type File = keyof typeof HOUSEHOLD_FILES;
type Boxes = NonNullable<PieceDef['solid']>;
export type HouseholdRow = readonly [file: File, width: number, height: number, depth: number, mount?: PieceDef['mount'], /** Height over the floor of what hangs on a wall. */ y?: number, solid?: Boxes];

/** Only its lower part stands in one's way, `h` high. */
const low = (h: number): Boxes => ({ w, d }) => [{ min: [-w / 2, 0, -d / 2], max: [w / 2, h, d / 2] }];

/** Only the posts at both ends. */
const poles = (wide: number): Boxes => ({ w, h }) => [-1, 1].map((s) => ({ min: [s * (w / 2 - wide / 2) - wide / 2, 0, -wide / 2], max: [s * (w / 2 - wide / 2) + wide / 2, h, wide / 2] }));

/** A gate bars its whole width. Open, only its posts stand there, and its leaf along the way it was swung. */
const ajar: Boxes = ({ w, h, d, open = 0 }) => (Math.abs(open) < 60 ? [{ min: [-w / 2, 0, -d / 2], max: [w / 2, h, d / 2] }] : [
  { min: [-w / 2, 0, -d / 2], max: [-w / 2 + 0.12, h, d / 2] }, { min: [w / 2 - 0.07, 0, -d / 2], max: [w / 2, h, d / 2] },
  { min: [-w / 2 + 0.09, 0, open > 0 ? 0 : 0.2 - w], max: [-w / 2 + 0.15, h, open > 0 ? w - 0.2 : 0] },
]);
/**
 * Ordinary things without which a home looks like a showroom: where each is built, how large it usually is and where it goes. docs/DESIGN.md says when to take which.
 * `used`, 0-1, is what all of them understand: 0 has just been bought, 0.3 is the usual, 1 has served for thirty years.
 */
export const HOUSEHOLD: Readonly<Record<string, HouseholdRow>> = {
  'coat-hooks': ['inside', 1.2, 1.12, 0.32, 'wall', 0.62], 'shoe-line': ['inside', 1.1, 0.32, 0.36, 'floor', undefined, low(0.12)], 'plain-shelf': ['inside', 0.9, 0.2, 0.22, 'wall', 1.5],
  'washing-line': ['inside', 4.2, 1.95, 0.4, 'floor', undefined, poles(0.1)], 'rotary-line': ['inside', 2.4, 1.95, 2.4, 'floor', undefined, ({ h }) => [{ min: [-0.06, 0, -0.06], max: [0.06, h, 0.06] }]], 'clothes-horse': ['inside', 1.7, 1, 0.55],
  'ironing-board': ['inside', 1.25, 0.9, 0.4], iron: ['inside', 0.13, 0.14, 0.25, 'top'], 'sewing-machine': ['inside', 0.44, 0.33, 0.26, 'top'], 'treadle-machine': ['inside', 0.9, 1.05, 0.44],
  broom: ['inside', 0.42, 1.42, 0.36], 'mop-bucket': ['inside', 0.36, 1.35, 0.5], dustpan: ['inside', 0.24, 0.37, 0.09, 'wall', 0.95], vacuum: ['inside', 0.34, 1.02, 0.56], 'stick-vacuum': ['inside', 0.26, 1.18, 0.16, 'wall', 0.06],
  'broom-cupboard': ['inside', 0.6, 2.05, 0.42], 'step-stool': ['inside', 0.44, 0.72, 0.5], 'folding-table': ['inside', 1.22, 0.74, 0.61], 'tool-board': ['inside', 1.1, 0.75, 0.09, 'wall', 1.05], 'fuse-box': ['inside', 0.34, 0.5, 0.11, 'wall', 1.5],
  router: ['inside', 0.26, 0.21, 0.19, 'top'], 'extension-lead': ['inside', 0.8, 0.09, 0.42, 'floor', undefined, () => []], 'paper-basket': ['inside', 0.28, 0.31, 0.28], 'recycling-boxes': ['inside', 0.4, 0.68, 0.34], 'moving-boxes': ['inside', 1.05, 1.1, 0.46],
  'column-radiator': ['inside', 0.9, 0.68, 0.19], 'panel-radiator': ['inside', 1, 0.72, 0.12], 'low-radiator': ['inside', 1.4, 0.32, 0.19], 'bathroom-radiator': ['inside', 0.5, 1.45, 0.11],
  'sofa-bed': ['inside', 1.75, 0.84, 0.95], 'sofa-bed-open': ['inside', 1.75, 0.84, 2.1], 'wall-bed': ['inside', 1.56, 2.2, 0.45], 'wall-bed-open': ['inside', 1.56, 2.2, 2.2],
  'walk-in-shower': ['inside', 1.4, 2, 0.9, 'floor', undefined, () => []], 'shower-stool': ['inside', 0.36, 0.44, 0.32], 'grab-rail': ['inside', 0.5, 0.09, 0.09, 'wall', 0.95], 'shower-curtain': ['inside', 1.7, 2, 0.15, 'floor', undefined, () => []], 'laundry-sack': ['inside', 0.36, 0.72, 0.34, 'wall', 0.85], 'laundry-frame': ['inside', 0.6, 0.68, 0.42], 'toilet-brush': ['inside', 0.1, 0.38, 0.1, 'floor', undefined, () => []],
  'medicine-cupboard': ['inside', 0.34, 0.42, 0.14, 'wall', 1.35], 'razor-socket': ['inside', 0.09, 0.14, 0.03, 'wall', 1.3],
  'high-chair': ['outside', 0.5, 0.95, 0.58], 'stair-gate': ['outside', 0.85, 0.78, 0.06, 'floor', undefined, ajar], 'child-bicycle': ['outside', 0.48, 0.76, 1.08], scooter: ['outside', 0.4, 0.86, 0.72], slide: ['outside', 0.6, 1.5, 2.6], 'play-house': ['outside', 1.35, 1.5, 1.15], trampoline: ['outside', 3.05, 2.5, 3.05], pushchair: ['outside', 0.5, 1.03, 0.92],
  'walking-frame': ['inside', 0.6, 0.86, 0.52], 'stair-lift': ['inside', 3.8, 3, 0.4, 'floor', undefined, () => []], 'care-bed': ['inside', 1.02, 1.95, 2.1, 'floor', undefined, () => []],
  'garden-shed': ['outside', 2.1, 2.25, 1.6], 'log-store': ['outside', 1.7, 1.6, 0.6], 'compost-bin': ['outside', 1, 0.9, 1], 'wall-ladder': ['outside', 2.6, 0.44, 0.13, 'wall', 1.1], 'garden-hose': ['outside', 0.5, 0.54, 0.32, 'wall', 0.7], 'hose-cart': ['outside', 0.6, 0.95, 0.5],
  parasol: ['outside', 2.4, 2.4, 2.4, 'floor', undefined, ({ w }) => [{ min: [-Math.min(0.26, w * 0.4), 0, -Math.min(0.26, w * 0.4)], max: [Math.min(0.26, w * 0.4), 2, Math.min(0.26, w * 0.4)] }]], 'stacked-chairs': ['outside', 0.56, 1.1, 0.62], 'bird-feeder': ['outside', 0.5, 1.7, 0.5, 'floor', undefined, ({ h }) => [{ min: [-0.05, 0, -0.05], max: [0.05, h, 0.05] }]],
  'drive-lamp': ['outside', 0.2, 3.4, 0.95, 'floor', undefined, ({ w, h, d }) => { const z = d > 0.5 ? -d / 2 + 0.1 : 0, r = Math.min(0.09, w / 2); return [{ min: [-r, 0, z - r], max: [r, h, z + r] }]; }], 'satellite-dish': ['outside', 0.66, 0.74, 0.62, 'wall', 2.6], 'tv-aerial': ['outside', 0.8, 1.7, 1.2, 'floor', undefined, () => []],
  'letter-box': ['outside', 0.36, 0.34, 0.13, 'wall', 1.15], 'meter-cupboard': ['outside', 0.42, 0.56, 0.2, 'wall', 0.7],
  'cat-flap': ['inside', 0.22, 0.24, 0.03, 'wall', 0.12], 'cat-tree': ['inside', 0.6, 1.35, 0.5], 'dog-basket': ['inside', 0.85, 0.26, 0.65], aquarium: ['inside', 0.9, 1.25, 0.4],
};

interface Form { w?: number; h?: number; d?: number; /** Height over the floor. */ y?: number }
type Given = Readonly<Record<string, unknown>>;
const by = (key: string, forms: Readonly<Record<string, Form>>) => (item: Given): Form => (typeof item[key] === 'string' ? forms[item[key]] ?? {} : {});
/**
 * What of a kind has another size than usual when it is folded, leans, or comes in another make: whoever writes `look: 'pram'` should not have to know how long a pram is.
 * The kit gives these to a thing that says nothing else about its size.
 */
const FORMS: Readonly<Record<string, (item: Given) => Form>> = {
  'coat-hooks': ({ shelf, narrow, wears }) => ({ ...(shelf === true && { h: 1.26 }), ...(narrow === true && { d: JSON.stringify(wears ?? '').includes('rucksack') ? 0.27 : 0.21 }) }), 'plain-shelf': by('on', { none: { h: 0.05 } }), 'washing-line': by('on', { walls: { w: 2 } }),
  'clothes-horse': ({ folded, look }) => (folded === true ? { w: look === 'wood' ? 0.7 : 0.6, h: look === 'wood' ? 1.1 : 1.2, d: 0.2 } : look === 'wood' ? { w: 0.8, d: 0.6 } : {}), 'ironing-board': ({ leaning }) => (leaning === true ? { w: 0.38, h: 1.42, d: 0.18 } : {}),
  iron: ({ standing }) => (standing === true ? { h: 0.24, d: 0.2 } : {}), vacuum: by('look', { upright: { d: 0.4, h: 1.12 }, tub: { w: 0.52, h: 0.68 } }), router: by('look', { tower: { w: 0.12 }, flat: { h: 0.06 } }), 'fuse-box': by('look', { old: { w: 0.36 } }),
  'step-stool': ({ folded, look }) => (folded === true ? { d: 0.22 } : look === 'wood' ? { h: 0.45, d: 0.36 } : {}), 'folding-table': ({ folded, look }) => (folded === true ? { h: 0.66, d: 0.24 } : look === 'wood' ? { w: 1.6, d: 0.7 } : {}),
  'recycling-boxes': ({ n }) => (typeof n === 'number' ? { h: 0.32 * n + (n > 1 ? 0.03 : 0) } : {}), 'moving-boxes': ({ n }) => (typeof n === 'number' && n < 4 ? { w: 0.5, h: 0.37 * n + 0.06 } : {}), 'panel-radiator': ({ flat }) => (flat === true ? { d: 0.075 } : {}), 'low-radiator': ({ bench }) => (bench === true ? { h: 0.45, d: 0.3 } : {}),
  'shower-stool': by('look', { teak: { w: 0.45 }, fold: { h: 0.47, d: 0.36 } }), 'grab-rail': by('look', { bent: { h: 0.6 }, upright: { w: 0.09, h: 0.5 }, fold: { w: 0.1, h: 0.3, d: 0.75, y: 0.52 } }), 'razor-socket': by('look', { light: { w: 0.5, h: 0.08, d: 0.09, y: 1.8 } }),
  scooter: by('look', { child: { h: 0.7, d: 0.56 } }), slide: by('look', { wood: { h: 1.8, d: 3.1 } }), trampoline: ({ net }) => (net === false ? { h: 0.6 } : {}), pushchair: by('look', { pram: { w: 0.58, h: 1.05, d: 1.15 } }),
  'walking-frame': by('look', { rollator: { h: 0.92, d: 0.66 } }), 'compost-bin': by('look', { bin: { w: 0.75, d: 0.75 } }), 'wall-ladder': by('look', { wood: { w: 2.2, h: 0.36, d: 0.1 } }), parasol: ({ open }) => (open === false ? { w: 0.6, d: 0.6 } : {}),
  'drive-lamp': by('look', { post: { w: 0.3, h: 2.4, d: 0.3 }, low: { w: 0.16, h: 0.85, d: 0.16 } }), 'letter-box': by('look', { slot: { w: 0.28, h: 0.07, d: 0.03, y: 0.95 }, chest: { h: 0.42, d: 0.16 } }), aquarium: ({ stand }) => (stand === false ? { w: 0.6, h: 0.4, d: 0.3 } : {}),
  stamps: by('stand', { pad: { h: 0.09 }, none: { w: 0.15, h: 0.09 } }), 'ink-set': ({ pen }) => (pen === false ? { w: 0.14 } : {}), 'plumb-bob': by('in', { nothing: { h: 0.045 } }), 'plumb-line': ({ text }) => (text === undefined ? {} : { w: 0.16 }),
  'hook-board': by('holds', { mugs: { w: 1.2, h: 0.7, d: 0.11 } }), 'card-rack': by('look', { wood: { w: 0.2, h: 0.7 } }), pigeonholes: by('look', { card: { w: 0.5, h: 0.4, d: 0.24 } }), barometer: by('look', { banjo: { w: 0.26, h: 0.92, y: 1.15 } }),
  flask: ({ handle }) => (handle === false ? { w: 0.1 } : {}), 'tin-cups': ({ stacked, n }) => (stacked === true ? { w: 0.12, h: 0.08 + 0.027 * ((typeof n === 'number' ? n : 3) - 1) } : {}), 'lunch-tin': ({ open }) => (open === true ? { h: 0.05, d: 0.26 } : {}), 'bread-peel': ({ n }) => (n === 2 ? { w: 0.62 } : {}), 'flour-bin': ({ prints }) => (prints === false ? { d: 0.55 } : {}), 'toy-cows': ({ w, n }) => (typeof w === 'number' && w / (typeof n === 'number' ? n : 3) < 0.12 ? { h: 0.62 * w / (typeof n === 'number' ? n : 3) } : {}), 'tenor-horn': ({ stand }) => (stand === false ? { w: 0.34, h: 0.5, d: 0.26 } : {}), 'pantry-shelves': ({ sides }) => (sides === false ? { h: 1.2, d: 0.26, y: 0.7 } : {}),
  'pin-cushion': by('look', { loaf: { w: 0.17, d: 0.1 } }), 'hand-lens': by('look', { folding: { w: 0.1, d: 0.05 } }), 'old-radio': by('look', { cab: { w: 0.19, h: 0.1, d: 0.17 }, tape: { w: 0.14, h: 0.045, d: 0.27 } }),
  'rope-heap': by('look', { pail: { w: 0.34, h: 0.32, d: 0.34 } }), ladder: ({ look, lies }) => (lies === true ? { h: 0.07, d: 2.5 } : look === 'aluminium' ? { h: 2.9 } : look === 'steps' ? { w: 0.46, h: 1.25, d: 0.8 } : {}),
  'on-nail': by('what', { scissors: { w: 0.1, h: 0.28 }, key: { w: 0.2, h: 0.3 }, crank: { w: 0.62, h: 0.3, d: 0.09 }, napkin: { w: 0.26, h: 0.36 }, oranges: { w: 0.2, h: 0.4, d: 0.16 } }),
};
/** An item with the size that its options ask for, where it names none itself. */
export function inItsForm<T extends Given>(type: string, item: T): T & Form { const form = Object.hasOwn(FORMS, type) ? FORMS[type]!(item) : null; return form ? { ...form, ...item } : item; }
