import { CLUSTER_QUADS, SPACE, SPACE_MIN, type Clusters, type QuadMesh } from './meshlets';
import type { Picture } from './detail';
import * as cottagers from './cottagers';
import * as flowers from './flowers';
import * as grasses from './grasses';
import * as shrubs from './shrubs';
import { reachOf, SPECIES, speciesInfo, type SpeciesName } from './species';
import { Sprout } from './sprout';
import * as trees from './trees';

const GROW: Record<SpeciesName, (s: Sprout, variant: number) => void> = {
  oak: trees.oak, linden: trees.linden, maple: trees.maple, birch: trees.birch, willow: trees.willow, cherry: trees.cherry, apple: trees.apple, citrus: trees.citrus, olive: trees.olive, spruce: trees.spruce, pine: trees.pine, cypress: trees.cypress,
  palm: trees.palm, 'wind-palm': trees.windPalm, 'old-oak': trees.oldOak, 'oak-bough': trees.oakBough, 'fan-palm': trees.fanPalm,
  hydrangea: shrubs.hydrangea, viburnum: shrubs.viburnum, rhododendron: shrubs.rhododendron, laurel: shrubs.laurel, juniper: shrubs.juniper, yew: shrubs.yew, boxwood: shrubs.boxwood, 'topiary-ball': shrubs.topiaryBall, 'topiary-cone': shrubs.topiaryCone,
  rosemary: shrubs.rosemary, rose: shrubs.rose, agave: shrubs.agave, yucca: shrubs.yucca, saguaro: shrubs.saguaro, 'prickly-pear': shrubs.pricklyPear, hedge: shrubs.hedge, 'hedge-end': shrubs.hedgeEnd,
  lavender: flowers.lavender, delphinium: flowers.delphinium, salvia: flowers.salvia, allium: flowers.allium, daisy: flowers.daisy, tulip: flowers.tulip, zinnia: flowers.zinnia, iris: flowers.iris, 'water-lily': flowers.waterLily,
  fern: flowers.fern, hosta: flowers.hosta, vinca: flowers.vinca, sedum: flowers.sedum, echeveria: flowers.echeveria, artemisia: flowers.artemisia, lettuce: flowers.lettuce, tomato: flowers.tomato,
  miscanthus: grasses.miscanthus, 'fountain-grass': grasses.fountainGrass, 'dry-grass': grasses.dryGrass, fescue: grasses.fescue, reed: grasses.reed, ivy: grasses.ivy, wisteria: grasses.wisteria, 'climbing-rose': grasses.climbingRose, vine: grasses.vine,
  'weeping-cherry': trees.weepingCherry, 'vine-row': grasses.vineRow,
  'bare-oak': trees.bareOak, 'bare-linden': trees.bareLinden, 'bare-birch': trees.bareBirch, 'bare-apple': trees.bareApple, 'bare-viburnum': trees.bareShrub,
  hollyhock: cottagers.hollyhock, elder: cottagers.elder, honeysuckle: cottagers.honeysuckle, fig: cottagers.fig, pear: cottagers.pear, 'runner-bean': cottagers.runnerBean, 'cane-tomato': cottagers.caneTomato, dahlia: cottagers.dahlia,
  'agave-bloom': cottagers.agaveBloom, 'dry-reed': cottagers.dryReed, 'old-pine': cottagers.oldPine, leek: cottagers.leek, spur: cottagers.spur, 'fig-spur': cottagers.figSpur,
};

export type Level = 0 | 1 | 2 | 3;
export const LEVELS: readonly Level[] = [0, 1, 2, 3];
/** A grown plant. Every level holds whole clusters; the last `cards` of them show pictures of twigs, in their near version at the finest level. */
export interface PlantModel { species: SpeciesName; variant: number; /** Times its usual size it is meant for. */ big: number; /** Height it was grown at, metres. */ height: number; pictures: ReadonlySet<Picture>; levels: readonly Clusters[]; /** What casts its shadow in place of a level. */ shade: Clusters | null }
/** Clipped plants cast the shadow of their body: the larger leaves of a coarse level would lay spots on the finer one that is seen. */
const CLIPPED: ReadonlySet<SpeciesName> = new Set(['hedge', 'hedge-end', 'topiary-ball', 'topiary-cone', 'boxwood']);

/** Quads the coarser levels aim for, given those of the finest; each has about a third of the one before. A palm has its few cards at all of them. */
const coarse = (species: SpeciesName, full: number): [number, number, number] => { const { kind, height } = speciesInfo(species), least = CLUSTER_QUADS * (height > 0.9 ? 2 : 1); return species.endsWith('palm') ? [800, 800, 480] : kind === 'tree' ? [full * 0.32, full * 0.1, full * 0.032] : [Math.max(least, full * 0.32), Math.max(least, full * 0.1), Math.min(least, Math.max(CLUSTER_QUADS, full * 0.1))]; };
/** Shares of its cards that each level keeps, and draws larger. From the second on they show smaller leaves, which come out at about the same size. The crown of a tree falls into flat pieces when they get too large, that of a spruce first of all: its shoots are long. */
const CARDS = [1, 0.36, 0.14, 0.05] as const, CROWN = [1, 0.36, 0.16, 0.05] as const, FIR = [1, 0.45, 0.24, 0.06] as const;
/** The share for a plant with cards of this size: none may outgrow half of the plant, or most of it where it is a dot, or the square metre of a climber. */
const cardShare = (species: SpeciesName, level: Level, { card, folded }: Sprout): number => {
  const { kind, height, spread } = speciesInfo(species), wall = kind === 'climber', most = wall || level === 3 ? Math.min(height, spread) * 0.85 : Math.min(height * 0.5, spread * 0.6);
  return Math.min(1, Math.max(wall && level === 1 ? 1 : (species === 'spruce' ? FIR : kind === 'tree' ? CROWN : CARDS)[level] * (folded ? 2 : 1), (card / most) ** 2));
};
const heightOf = (species: SpeciesName, variant: number): number => (speciesInfo(species).kind === 'hedge' ? shrubs.HEDGE_HEIGHTS[variant % 3]! : speciesInfo(species).height);
/** The model for a plant of this height: any of `count`, chosen by a number from 0 to 1. */
export const variantFor = (species: SpeciesName, height: number, pick: number, count: number): number => {
  if (speciesInfo(species).kind !== 'hedge') return Math.min(count - 1, Math.floor(pick * count));
  const size = shrubs.HEDGE_HEIGHTS.reduce((best, h, i) => (Math.abs(Math.log(height / h)) < Math.abs(Math.log(height / shrubs.HEDGE_HEIGHTS[best]!)) ? i : best), 0);
  return size + 3 * Math.min(count - 1, Math.floor(pick * count));
};
/** Trees well above their usual height have models of their own. */
export const BIG = 1.6;
export const bigness = (species: SpeciesName, height: number): number => (speciesInfo(species).kind === 'tree' && !species.endsWith('palm') && height > speciesInfo(species).height * 1.3 ? BIG : 1);
/** What a model grows from: its species and variant, how rich the tier's plants are, and `big`. */
export type Seed = readonly [species: SpeciesName, variant: number, rich: number, big: number];
export const keyOf = ([species, variant, rich, big]: Seed): string => `${species}/${variant}/${rich.toFixed(3)}/${big}`;
/** Models by their keys. They grow once a session, here or in the nursery's worker. */
export const grown = new Map<string, PlantModel>();

/** Metres from the stem that whoever plants a garden keeps free for a species, less what the last step of `fitWithin` may miss. */
const roomOf = (species: SpeciesName): number => { const { kind, spread } = speciesInfo(species); return kind === 'climber' || kind === 'hedge' ? Infinity : reachOf(species) * spread / 2 * 0.98; };

export function growModel(species: SpeciesName, variant: number, rich: number, big = 1): PlantModel {
  const key = keyOf([species, variant, rich, big]), known = grown.get(key);
  if (known) return known;
  const s = new Sprout(Object.keys(SPECIES).indexOf(species) * 131 + variant * 7919 + 11, rich, big);
  GROW[species](s, variant);
  const first = s.mesh(0), budgets = coarse(species, first.quads), share = (level: Level): number | undefined => (s.pictures.size > 0 ? cardShare(species, level, s) : undefined);
  /** The coarsest level, thinned until none of its clusters is left almost empty and a small plant has only one: gardens hold hundreds of plants at this level. A clipped plant can do without its loose leaves. */
  const last = (): QuadMesh => {
    let aim = budgets[2], cut = share(3), m = s.mesh(2, aim, cut);
    const low = speciesInfo(species).height < 0.7, spills = (): boolean => m.quads > CLUSTER_QUADS && (low || (m.quads % CLUSTER_QUADS > 0 && m.quads % CLUSTER_QUADS < 16));
    for (let tries = 0; tries < 10 && spills(); tries++) { aim *= 0.93; cut = cut && cut * 0.93; m = s.mesh(2, aim, cut); }
    return CLIPPED.has(species) && spills() ? s.mesh(2, 0, 0) : m;
  };
  const levels = [first, s.mesh(1, budgets[0], share(1)), s.mesh(speciesInfo(species).kind === 'tree' ? 1 : 2, budgets[1], share(2)), last()].map((m) => m.finish(roomOf(species)));
  const model: PlantModel = { species, variant, big, height: heightOf(species, variant), pictures: s.pictures, levels, shade: CLIPPED.has(species) ? s.mesh(1, 0, 0).finish() : null };
  grown.set(key, model);
  return model;
}

/** Height and greatest half width of a level, empty corners of its last cluster left out. */
export function extentOf(words: Uint32Array, quads: number): { height: number; radius: number } {
  const k = SPACE / 65535;
  let height = 0, square = 0;
  for (let i = 0; i < quads * 16; i += 4) { const a = words[i]!; if (a === 0) continue; const x = (a & 65535) * k + SPACE_MIN[0], z = (words[i + 1]! & 65535) * k + SPACE_MIN[2]; height = Math.max(height, (a >>> 16) * k + SPACE_MIN[1]); square = Math.max(square, x * x + z * z); }
  return { height, radius: Math.sqrt(square) };
}
