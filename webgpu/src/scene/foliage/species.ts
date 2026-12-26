import { seeded } from '../noise';
import type { Plant } from '../plan';

/**
 * Every plant that can grow in a garden, by name. Pure data, so a home can be planned in a worker. A `Plant` stands at its usual size
 * when its height is the species' `height`; its crown is `spread` metres wide times the plant's own `spread` (or, without one, grown
 * with its height). `plantOf` works in metres instead.
 */
export type PlantKind = 'tree' | 'shrub' | 'flower' | 'groundcover' | 'grass' | 'climber' | 'hedge';
export interface SpeciesInfo {
  kind: PlantKind; /** Usual height and crown width, metres. */ height: number; spread: number;
  /** Usual colors as seen in daylight; a plant's own `leaf` and `bloom` replace them. */ leaf: string; bloom?: readonly string[];
  /** Stands in water. */ aquatic?: boolean;
}

export const SPECIES = {
  oak: { kind: 'tree', height: 9, spread: 8, leaf: '#5d7a33' },
  linden: { kind: 'tree', height: 8, spread: 5.4, leaf: '#64863a' },
  maple: { kind: 'tree', height: 4.6, spread: 4.6, leaf: '#678536' },
  birch: { kind: 'tree', height: 8, spread: 3.8, leaf: '#6d8e3c' },
  willow: { kind: 'tree', height: 7.5, spread: 7.4, leaf: '#8a9f4e' },
  cherry: { kind: 'tree', height: 5.2, spread: 5, leaf: '#6f8a42', bloom: ['#efc6d3', '#f3d9df'] },
  apple: { kind: 'tree', height: 4, spread: 3.8, leaf: '#5f8038', bloom: ['#c23a2e'] },
  citrus: { kind: 'tree', height: 3, spread: 2.4, leaf: '#3f6a2a', bloom: ['#f0a020'] },
  olive: { kind: 'tree', height: 5, spread: 4.6, leaf: '#7f8c66' },
  spruce: { kind: 'tree', height: 8, spread: 3.6, leaf: '#3c5434' },
  pine: { kind: 'tree', height: 8, spread: 6, leaf: '#4b6a3a' },
  cypress: { kind: 'tree', height: 9, spread: 1.7, leaf: '#3c5530' },
  palm: { kind: 'tree', height: 6, spread: 4.6, leaf: '#5c7f36' },
  'fan-palm': { kind: 'tree', height: 5.5, spread: 2.8, leaf: '#637f3e' },

  hydrangea: { kind: 'shrub', height: 1.3, spread: 1.3, leaf: '#4f7a35', bloom: ['#9fb3d9', '#ebe6d8', '#d8a7c4'] },
  viburnum: { kind: 'shrub', height: 1.4, spread: 1.4, leaf: '#4c6e34' },
  rhododendron: { kind: 'shrub', height: 1.2, spread: 1.4, leaf: '#46682f', bloom: ['#d595a6', '#c86f94', '#f1ede4'] },
  laurel: { kind: 'shrub', height: 1.4, spread: 1.2, leaf: '#43702f' },
  juniper: { kind: 'shrub', height: 1, spread: 1.6, leaf: '#546f4f' },
  yew: { kind: 'shrub', height: 1.9, spread: 0.66, leaf: '#33502c' },
  boxwood: { kind: 'shrub', height: 0.7, spread: 0.85, leaf: '#456a2e' },
  'topiary-ball': { kind: 'shrub', height: 0.8, spread: 0.84, leaf: '#3f652b' },
  'topiary-cone': { kind: 'shrub', height: 1.6, spread: 0.78, leaf: '#3f652b' },
  rosemary: { kind: 'shrub', height: 1.2, spread: 0.95, leaf: '#50653f', bloom: ['#8590c8'] },
  rose: { kind: 'shrub', height: 0.85, spread: 0.8, leaf: '#4a6b34', bloom: ['#c46b7b', '#d8a7c4', '#f1ede4', '#b45a4b'] },
  agave: { kind: 'shrub', height: 0.8, spread: 1.15, leaf: '#8aa392' },
  yucca: { kind: 'shrub', height: 1.5, spread: 1.05, leaf: '#6d8a4e' },
  saguaro: { kind: 'shrub', height: 2.6, spread: 1.3, leaf: '#5f7548' },
  'prickly-pear': { kind: 'shrub', height: 1.1, spread: 1.2, leaf: '#7c9a5c', bloom: ['#e0a13c'] },

  lavender: { kind: 'flower', height: 0.62, spread: 0.7, leaf: '#8a9a7c', bloom: ['#8f7cb8', '#7a6aa8'] },
  delphinium: { kind: 'flower', height: 1.4, spread: 0.5, leaf: '#56803c', bloom: ['#8590c8', '#b9a7d6', '#f1ede4'] },
  salvia: { kind: 'flower', height: 0.5, spread: 0.45, leaf: '#5f7f48', bloom: ['#6a5fb0', '#8069b8', '#b98cc4'] },
  allium: { kind: 'flower', height: 0.85, spread: 0.36, leaf: '#7d9a5a', bloom: ['#a18ac1', '#9b88c0'] },
  daisy: { kind: 'flower', height: 0.38, spread: 0.5, leaf: '#5a8038', bloom: ['#f4f1e8'] },
  tulip: { kind: 'flower', height: 0.42, spread: 0.36, leaf: '#7f9f72', bloom: ['#c46b7b', '#d6a04b', '#b45a4b'] },
  zinnia: { kind: 'flower', height: 0.4, spread: 0.5, leaf: '#55803a', bloom: ['#e8853a', '#c46b7b', '#f2d45b'] },
  iris: { kind: 'flower', height: 0.75, spread: 0.4, leaf: '#6f9058', bloom: ['#6f6bb8'], aquatic: true },
  'water-lily': { kind: 'flower', height: 0.12, spread: 1.1, leaf: '#5a7d3a', bloom: ['#f3e6ea', '#e6a9bd'], aquatic: true },

  fern: { kind: 'groundcover', height: 0.65, spread: 1, leaf: '#5f8d38' },
  hosta: { kind: 'groundcover', height: 0.42, spread: 0.8, leaf: '#6a9148', bloom: ['#cfc4e0'] },
  vinca: { kind: 'groundcover', height: 0.2, spread: 0.65, leaf: '#446d30', bloom: ['#8f86c9'] },
  sedum: { kind: 'groundcover', height: 0.17, spread: 0.5, leaf: '#90a552', bloom: ['#c98aa3', '#d6bf66'] },
  echeveria: { kind: 'groundcover', height: 0.13, spread: 0.44, leaf: '#8fae9c' },
  artemisia: { kind: 'groundcover', height: 0.28, spread: 0.6, leaf: '#b4bdae' },
  lettuce: { kind: 'groundcover', height: 0.17, spread: 0.34, leaf: '#86b04a' },
  tomato: { kind: 'groundcover', height: 0.95, spread: 0.5, leaf: '#4c7a33', bloom: ['#c4301f'] },

  miscanthus: { kind: 'grass', height: 1.6, spread: 1, leaf: '#9a9f62', bloom: ['#d8c7a4'] },
  'fountain-grass': { kind: 'grass', height: 0.9, spread: 0.85, leaf: '#8c9a55', bloom: ['#cdb795'] },
  'dry-grass': { kind: 'grass', height: 0.6, spread: 0.6, leaf: '#b3a472', bloom: ['#cdb27c'] },
  fescue: { kind: 'grass', height: 0.31, spread: 0.38, leaf: '#8fa38a' },
  reed: { kind: 'grass', height: 1.8, spread: 0.7, leaf: '#87974f', bloom: ['#6b4a30'], aquatic: true },

  ivy: { kind: 'climber', height: 1, spread: 1, leaf: '#3f6a30' },
  wisteria: { kind: 'climber', height: 1, spread: 1, leaf: '#6f9446', bloom: ['#a893cd', '#8f7fc4'] },
  'climbing-rose': { kind: 'climber', height: 1, spread: 1, leaf: '#4a7034', bloom: ['#f0a0bd', '#f4e3e6'] },
  vine: { kind: 'climber', height: 1, spread: 1, leaf: '#64883c', bloom: ['#574068'] },

  /** Half a metre of clipped hedge along the plant's own x, and the face that closes one of its ends. */
  hedge: { kind: 'hedge', height: 1.2, spread: 0.7, leaf: '#35562a' },
  'hedge-end': { kind: 'hedge', height: 1.2, spread: 0.7, leaf: '#35562a' },

  /** The habit of a willow, all in flower. A plant grows from its number in this list, so what is new comes last. */
  'weeping-cherry': { kind: 'tree', height: 7.5, spread: 7.4, leaf: '#7d9a45', bloom: ['#eab8cc', '#b9a2d8'] },
  /** A few metres of a vineyard's row along the plant's own x, seen from across a valley. */
  'vine-row': { kind: 'shrub', height: 1.5, spread: 5.7, leaf: '#5b6d33' },
  /** What stands in winter where the same without `bare-` stood in summer; `leaf` is the bark of its twigs. */
  'bare-oak': { kind: 'tree', height: 9, spread: 8, leaf: '#6a5e52' },
  'bare-linden': { kind: 'tree', height: 8, spread: 5.4, leaf: '#6b5a4c' },
  'bare-birch': { kind: 'tree', height: 8, spread: 3.8, leaf: '#5c4a42' },
  'bare-apple': { kind: 'tree', height: 4, spread: 3.8, leaf: '#665a4d' },
  'bare-viburnum': { kind: 'shrub', height: 1.4, spread: 1.4, leaf: '#6d5747' },
  /** Bent one way by a wind that never stops; it leans to where its `rot` looks. */
  'wind-palm': { kind: 'tree', height: 5.4, spread: 7, leaf: '#5c7f36' },
  /** A forest oak whose crown begins above a house, and the leafy end of one of its limbs. */
  'old-oak': { kind: 'tree', height: 13, spread: 12.5, leaf: '#5d7a33' },
  'oak-bough': { kind: 'shrub', height: 1.1, spread: 4, leaf: '#5d7a33' },
  /** Plants of old gardens, yards and shores. */
  hollyhock: { kind: 'flower', height: 1.9, spread: 0.7, leaf: '#5b7d3c', bloom: ['#c9698a', '#7a2433', '#f0dfc4', '#e3a7b4'] },
  elder: { kind: 'shrub', height: 2.75, spread: 2.5, leaf: '#587a35', bloom: ['#f1ecd6'] },
  honeysuckle: { kind: 'climber', height: 1, spread: 1, leaf: '#54783c', bloom: ['#f3e3b8'] },
  fig: { kind: 'shrub', height: 2.7, spread: 2.7, leaf: '#527436', bloom: ['#5b3f52'] },
  pear: { kind: 'tree', height: 5.6, spread: 3.4, leaf: '#587c38', bloom: ['#b9a83f'] },
  /** One pole each: in a row 0.3 m apart, or leaning together. */
  'runner-bean': { kind: 'groundcover', height: 2.2, spread: 0.46, leaf: '#557f38', bloom: ['#c8321f'] },
  'cane-tomato': { kind: 'groundcover', height: 1.75, spread: 0.52, leaf: '#4c7a33', bloom: ['#c4301f'] },
  dahlia: { kind: 'flower', height: 1, spread: 0.8, leaf: '#4a6d33', bloom: ['#a3243a', '#e08a3c', '#e9b7c0', '#5e1f38', '#f0e2c8'] },
  /** An agave in the year it flowers, its stalk as high as a house. */
  'agave-bloom': { kind: 'shrub', height: 5.2, spread: 1.7, leaf: '#8aa392', bloom: ['#e6b422'] },
  'dry-reed': { kind: 'grass', height: 1.95, spread: 0.8, leaf: '#c2a873', bloom: ['#b39a78'], aquatic: true },
  'old-pine': { kind: 'tree', height: 12.4, spread: 6.6, leaf: '#4b6a3a' },
  leek: { kind: 'groundcover', height: 0.52, spread: 0.42, leaf: '#7b9a80' },
  /** Leafy side shoots of fruit trees that are trained on a wall. */
  spur: { kind: 'flower', height: 0.26, spread: 0.32, leaf: '#58793a' },
  'fig-spur': { kind: 'flower', height: 0.28, spread: 0.42, leaf: '#527436' },
} as const satisfies Record<string, SpeciesInfo>;
export type SpeciesName = keyof typeof SPECIES;
export const speciesInfo = (name: SpeciesName): SpeciesInfo => SPECIES[name];
/** Trees whose twigs hang almost to the ground. */
export const weeps = (name: SpeciesName): boolean => name === 'willow' || name === 'weeping-cherry';

/** What becomes of a species in winter; null for what dies down to the ground. Those not listed keep their leaves. */
const WINTER: Partial<Record<SpeciesName, SpeciesName | null>> = {
  oak: 'bare-oak', 'old-oak': 'bare-oak', 'oak-bough': null, linden: 'bare-linden', maple: 'bare-apple', birch: 'bare-birch', willow: 'bare-birch', cherry: 'bare-apple', apple: 'bare-apple', 'weeping-cherry': 'bare-birch', hydrangea: 'bare-viburnum', viburnum: 'bare-viburnum', rose: 'bare-viburnum',
  delphinium: null, salvia: null, allium: null, daisy: null, tulip: null, zinnia: null, iris: null, 'water-lily': null, hosta: null, fern: null, lettuce: null, tomato: null, sedum: null, echeveria: null, wisteria: null, 'climbing-rose': null, vine: null, lavender: null,
  hollyhock: null, elder: 'bare-viburnum', honeysuckle: null, fig: 'bare-viburnum', pear: 'bare-apple', 'runner-bean': null, 'cane-tomato': null, dahlia: null, spur: null, 'fig-spur': null, reed: 'dry-reed',
};
/** A plant as it stands in winter, or null. */
export function wintered<P extends Pick<Plant, 'species' | 'height' | 'spread' | 'leaf' | 'bloom'>>(plant: P): P | null {
  const { species, height, spread } = settled(plant), to = WINTER[species];
  if (to === undefined) return plant;
  if (to === null) return null;
  // As tall and as wide as it was, whatever it grows from now.
  const { leaf: _leaf, bloom: _bloom, ...rest } = plant;
  return { ...rest, species: to, height, spread: spread * speciesInfo(species).spread / speciesInfo(to).spread } as P;
}

/** How far from the stem the longest leaf or shoot of a kind reaches, against half its `spread`; 1.15 for those not listed. */
const REACH: Partial<Record<SpeciesName, number>> = {
  oak: 1.25, linden: 1.3, birch: 1.3, cherry: 1.2, apple: 1.2, citrus: 1.5, olive: 1.4, pine: 1.3, cypress: 1.4, palm: 1.2, hydrangea: 1.75, viburnum: 1.5, rhododendron: 1.45, laurel: 1.6, juniper: 1.3, yew: 1.35, boxwood: 1.3, rosemary: 1.4, rose: 1.4,
  'topiary-ball': 1.2, 'topiary-cone': 1.25, 'prickly-pear': 1.4, lavender: 1.3, delphinium: 1.45, allium: 1.65, tulip: 1.65, iris: 1.35, fern: 1.25, lettuce: 1.35, miscanthus: 2.45, 'fountain-grass': 1.6, 'dry-grass': 1.65, fescue: 1.6, reed: 2.45,
  hollyhock: 1.2, elder: 1.35, fig: 1.6, pear: 1.3, 'runner-bean': 1.2, 'cane-tomato': 1.05, dahlia: 1.1, 'agave-bloom': 1.2, 'dry-reed': 2.2, 'old-pine': 1.3, leek: 1.3,
  'bare-viburnum': 1.4, 'wind-palm': 1.4, 'old-oak': 1.25, 'oak-bough': 1.4,
};
export const reachOf = (name: SpeciesName): number => REACH[name] ?? 1.15;

/** Where on the color wheel a species flowers, in degrees from and to; those not listed flower in any color. */
const HUES: Partial<Record<SpeciesName, readonly [from: number, to: number]>> = {
  hydrangea: [195, 352], lavender: [215, 325], rosemary: [195, 290], vinca: [200, 340], hosta: [215, 330], delphinium: [190, 348], allium: [240, 350], salvia: [215, 368], iris: [200, 320], wisteria: [215, 350],
  rose: [285, 432], 'climbing-rose': [285, 432], tulip: [275, 432], zinnia: [285, 432], miscanthus: [300, 420], 'fountain-grass': [300, 420],
};
/** Whether a species has flowers of a color. Nearly white ones all of them have. */
export function bears(species: SpeciesName, color: string): boolean {
  const range = HUES[species], n = parseInt(color.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, most = Math.max(r, g, b), span = most - Math.min(r, g, b);
  if (!range || span < most * 0.2) return true;
  const hue = 60 * (most === r ? (g - b) / span + 6 : most === g ? (b - r) / span + 2 : (r - g) / span + 4) % 360;
  return [hue, hue + 360].some((h) => h >= range[0] && h <= range[1]);
}
/** What to plant for a flower of a color it does not have: an azalea is as round and full as a hydrangea, in yellow, orange and scarlet too, and an aster, a daisy in violet and blue, as low as a zinnia. */
export const flowering = (species: SpeciesName, color: string): SpeciesName => (bears(species, color) ? species : species === 'hydrangea' ? 'rhododendron' : species === 'zinnia' ? 'daisy' : species);

/** Every other name the house files use for a plant: tree species, shrub forms, flower kinds and the kinds a bed's `mix` lists. */
const ALSO: Readonly<Record<string, SpeciesName>> = {
  shade: 'oak', broad: 'oak', round: 'oak', oval: 'linden', layered: 'maple', conical: 'spruce', fir: 'spruce', columnar: 'yew', tree: 'oak', orange: 'citrus', lemon: 'citrus',
  shrub: 'viburnum', shrubs: 'viburnum', bush: 'viburnum', mound: 'viburnum', spreading: 'juniper', flowering: 'rhododendron', broadleaf: 'laurel', 'box-edging': 'boxwood', cactus: 'saguaro', silver: 'artemisia', succulent: 'echeveria', groundcover: 'vinca',
  spike: 'delphinium', bloom: 'zinnia', flowers: 'zinnia', flower: 'zinnia', herbs: 'rosemary', trailing: 'vinca',
  tussock: 'dry-grass', 'oat-grass': 'dry-grass', straw: 'dry-grass',
  'tomato-canes': 'cane-tomato', beans: 'runner-bean', bean: 'runner-bean', leeks: 'leek', bulrush: 'reed', bulrushes: 'reed', elderflower: 'elder',
  grass: 'fountain-grass', 'grass-tall': 'miscanthus', 'grass-low': 'fescue', climber: 'ivy',
};
const TREES: Readonly<Record<string, SpeciesName>> = { columnar: 'cypress' };

/** The species behind a name of a house file, or null when nothing grows by that name. `kind` settles names shared by a tree and a shrub. */
export function speciesFor(name: string, kind?: PlantKind): SpeciesName | null {
  if (kind === 'tree' && Object.hasOwn(TREES, name)) return TREES[name]!;
  if (kind === 'climber' && name === 'rose') return 'climbing-rose';
  return Object.hasOwn(SPECIES, name) ? name as SpeciesName : Object.hasOwn(ALSO, name) ? ALSO[name]! : null;
}

/** Kin of another size: what a gardener plants where a bed asks for one of these below, or above, a height in metres. */
const LOWER: Partial<Record<SpeciesName, readonly [height: number, SpeciesName]>> = { delphinium: [0.8, 'salvia'], miscanthus: [0.85, 'fountain-grass'], 'fountain-grass': [0.4, 'fescue'] }, TALLER: Partial<Record<SpeciesName, readonly [height: number, SpeciesName]>> = { yew: [3, 'cypress'], 'topiary-cone': [3.2, 'cypress'] };
/**
 * The species, height and crown width (against the usual one) a plan's plant really grows with. Nothing grows squeezed or stretched: one
 * that has little room beside it stays lower, one that is kept low stays narrower. A tree keeps its height and a climber its wall.
 */
export function settled({ species: name, height, spread }: Pick<Plant, 'species' | 'height' | 'spread'>): { species: SpeciesName; height: number; spread: number } {
  let species = speciesFor(name) ?? 'viburnum', info = speciesInfo(species);
  if (info.kind === 'hedge') return { species, height, spread: spread ?? 1 };
  const wide = info.spread * (spread ?? (info.kind === 'climber' ? 1 : height / info.height)), low = LOWER[species], tall = TALLER[species], kin = low && height < low[0] ? low[1] : tall && height > tall[0] ? tall[1] : null;
  if (kin) info = speciesInfo(species = kin);
  const most = info.kind === 'climber' ? 1.4 : species === 'topiary-ball' ? 1.1 : info.kind === 'tree' || CLIPPED.has(species) ? 1.7 : 1.35, up = height / info.height, across = wide / info.spread;
  if (info.kind === 'climber') return { species, height: info.height * Math.max(up, across / most), spread: Math.max(across, up / most) };
  return { species, height: info.kind === 'tree' ? height : info.height * Math.min(up, across * most), spread: Math.min(info.kind === 'tree' ? Math.max(across, up / most) : across, up * most) };
}
const CLIPPED: ReadonlySet<SpeciesName> = new Set(['yew', 'topiary-cone', 'boxwood', 'juniper', 'saguaro']);

type Layer = readonly (readonly [SpeciesName, number])[];
/** What a planting style puts at the back, in the middle and along the front of a bed, and between them, with weights. */
export interface Mix { back: Layer; mid: Layer; front: Layer; fill: Layer; trees: Layer; bloom?: readonly string[] }
export const MIXES = {
  cottage: { back: [['hydrangea', 3], ['delphinium', 2], ['viburnum', 2]], mid: [['lavender', 2], ['rose', 2], ['allium', 1], ['fountain-grass', 1]], front: [['daisy', 2], ['zinnia', 2], ['tulip', 1], ['vinca', 1]], fill: [['vinca', 2], ['daisy', 2], ['zinnia', 2], ['tulip', 1]], trees: [['cherry', 1], ['maple', 1]] },
  modern: { back: [['miscanthus', 3], ['topiary-cone', 1], ['yew', 1]], mid: [['fountain-grass', 2], ['topiary-ball', 2], ['boxwood', 1]], front: [['fescue', 2], ['vinca', 2], ['sedum', 1]], fill: [['vinca', 2], ['sedum', 2], ['artemisia', 2], ['boxwood', 1]], trees: [['birch', 2], ['maple', 1]], bloom: ['#efeadb'] },
  mediterranean: { back: [['rosemary', 2], ['yew', 1], ['topiary-cone', 1]], mid: [['lavender', 4], ['agave', 1], ['fountain-grass', 1]], front: [['artemisia', 2], ['sedum', 2], ['vinca', 1]], fill: [['artemisia', 2], ['lavender', 2], ['sedum', 2], ['vinca', 1]], trees: [['olive', 3], ['cypress', 1]] },
  desert: { back: [['yucca', 2], ['saguaro', 1], ['miscanthus', 1]], mid: [['agave', 3], ['prickly-pear', 1], ['fountain-grass', 1]], front: [['echeveria', 2], ['sedum', 1]], fill: [['echeveria', 1], ['sedum', 2]], trees: [['olive', 1], ['fan-palm', 1]], bloom: ['#d6a04b', '#c46b4b'] },
  woodland: { back: [['hydrangea', 2], ['viburnum', 2], ['rhododendron', 1], ['laurel', 0.3]], mid: [['fern', 3], ['juniper', 1], ['fountain-grass', 1]], front: [['vinca', 2], ['hosta', 2], ['daisy', 1]], fill: [['vinca', 2], ['hosta', 2], ['daisy', 1], ['fern', 1]], trees: [['birch', 2], ['maple', 2], ['spruce', 1]], bloom: ['#f1ede4', '#ebe6d8', '#9fb3d9'] },
  tropical: { back: [['laurel', 3], ['yucca', 1], ['miscanthus', 1]], mid: [['fern', 2], ['agave', 1], ['fountain-grass', 1]], front: [['vinca', 2], ['zinnia', 1], ['hosta', 1]], fill: [['vinca', 2], ['zinnia', 2], ['fern', 1], ['hosta', 1]], trees: [['fan-palm', 2], ['palm', 1]], bloom: ['#d65a4b', '#e0a13c', '#c44b7b'] },
  meadow: { back: [['miscanthus', 2], ['delphinium', 1]], mid: [['fountain-grass', 3], ['allium', 1], ['daisy', 1]], front: [['fescue', 2], ['daisy', 2], ['zinnia', 1]], fill: [['fescue', 1]], trees: [['birch', 1], ['linden', 1]], bloom: ['#efeadb', '#d6bf66', '#a18ac1', '#c46b7b'] },
  formal: { back: [['topiary-cone', 1]], mid: [['topiary-ball', 1]], front: [['boxwood', 1]], fill: [['vinca', 1]], trees: [['cypress', 1]] },
} as const satisfies Record<string, Mix>;
const BEDS: Readonly<Record<string, keyof typeof MIXES>> = { mixed: 'cottage', flowers: 'cottage', shrubs: 'woodland', grass: 'modern' };
export const mixFor = (name: string): Mix | null => MIXES[name as keyof typeof MIXES] ?? (BEDS[name] ? MIXES[BEDS[name]!] : null);

/** A plant from sizes in metres; what is left out takes the species' usual size and color, varied a little by `random`. */
export function plantOf(species: SpeciesName, at: { x: number; z: number; y?: number | undefined }, random: () => number, { height, radius, leaf, bloom }: { height?: number | undefined; radius?: number | undefined; leaf?: string | undefined; bloom?: string | undefined } = {}): Plant {
  const info = speciesInfo(species), size = 0.88 + random() * 0.24, blooms = info.bloom;
  return {
    species, ...at, height: height ?? info.height * (radius === undefined ? size : 2 * radius / info.spread), ...(radius === undefined ? {} : { spread: 2 * radius / info.spread }), turn: random() * 360, tone: 0.88 + random() * 0.24,
    ...(leaf ? { leaf } : {}), ...(bloom ? { bloom } : blooms ? { bloom: blooms[Math.floor(random() * blooms.length)]! } : {}),
  };
}

/** Visits the middles of the sections of a path; `parts` says how many a run of so many steps gets. */
const along = (path: readonly (readonly [number, number])[], step: number, parts: (steps: number) => number, visit: (x: number, z: number, dx: number, dz: number) => void): void => {
  for (let i = 0; i + 1 < path.length; i++) {
    const [x0, z0] = path[i]!, [x1, z1] = path[i + 1]!, run = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, parts(run / step));
    if (run > 1e-3) for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; visit(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, (x1 - x0) / run, (z1 - z0) / run); }
  }
};

/** Average color of a mown lawn, for ground that is built like a floor rather than drawn as part of the land. */
export const LAWN_COLOR = '#576b2d';

/** Metres of a hedge that one `hedge` plant fills. */
export const HEDGE_STEP = 0.5;
/** A clipped hedge along a path, as one closed volume: a section every half metre, turned with the path. */
export function hedgeAlong(path: readonly (readonly [number, number])[], { height, width, y, leaf, seed = 1 }: { height: number; width: number; y?: number | undefined; leaf?: string | undefined; seed?: number }): Plant[] {
  const random = seeded(seed), out: Plant[] = [], tone = 0.95 + random() * 0.1, put = (x: number, z: number, dx: number, dz: number): void => {
    out.push({ species: 'hedge', x, z, ...(y === undefined ? {} : { y }), height, spread: width / SPECIES.hedge.spread, turn: Math.atan2(-dz, dx) * 180 / Math.PI + (random() < 0.5 ? 180 : 0), tone, ...(leaf ? { leaf } : {}) });
  };
  // Never more than half a metre each, or daylight would show between them.
  along(path, HEDGE_STEP, (steps) => Math.ceil(steps - 0.02), put);
  const first = path[0], last = path[path.length - 1];
  if (first && last && path.length > 1 && Math.hypot(first[0] - last[0], first[1] - last[1]) > 0.05) for (const [[x, z], [a, c]] of [[first, path[1]!], [last, path[path.length - 2]!]] as const) { out.push({ species: 'hedge-end', x, z, ...(y === undefined ? {} : { y }), height, spread: width / SPECIES.hedge.spread, turn: Math.atan2(-(z - c), x - a) * 180 / Math.PI, tone, ...(leaf ? { leaf } : {}) }); }
  // Corners are filled with a section of their own.
  for (let i = 1; i + 1 < path.length; i++) { const [x, z] = path[i]!, [a, c] = path[i - 1]!, r = Math.hypot(x - a, z - c) || 1; put(x, z, (x - a) / r, (z - c) / r); }
  return out;
}
