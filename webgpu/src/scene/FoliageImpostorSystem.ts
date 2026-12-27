import { CompressedArrayTexture, Group, LinearFilter, LinearMipmapLinearFilter, type CompressedTexture, type LightsNode, type Node, type Vector3, type WebGPURenderer } from 'three/webgpu';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import type { TierFeatures } from '../core/features';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { beside } from './coast/shape';
import type { Cutaway } from '../rendering/tsl/cutaway';
import type { SkyUniforms } from '../rendering/tsl/skyNode';
import type { WinterState } from '../rendering/tsl/winterNode';
import { Aside, hostOf, type Opened } from './foliage/aside';
import { linear } from './foliage/color';
import { PICTURED, sharpUpTo, type Pictured } from './foliage/impostorAtlas';
import { hasPicture, ImpostorField, type ImpostorAtlas, type Pictures } from './foliage/ImpostorField';
import { LawnField } from './foliage/LawnField';
import { keyOf } from './foliage/models';
import type { Needs } from './foliage/nursery';
import { isLight, PlantField, seedOf, type Standing } from './foliage/PlantField';
import { settled, speciesInfo, type SpeciesName } from './foliage/species';
import type { LandLie } from './landscape/landLie';
import { woodTrees } from './landscape/woods';
import { PlaneNoise, seeded } from './noise';
import { plotOf, type HomePlan } from './plan';

export type { ImpostorAtlas };

/** The trees and shrubs of hillsides, which are only ever pictures. */
const WILD = ['olive', 'cypress', 'viburnum'] as const satisfies readonly Pictured[];
/** What woods are made of, and how tall it grows there, in metres. */
const WOODS = { broad: { kinds: ['oak', 'linden', 'birch'], least: 9, most: 14 }, needles: { kinds: ['pine', 'spruce'], least: 10.5, most: 17 } } as const satisfies Record<string, { kinds: readonly Pictured[]; least: number; most: number }>;
/** The kinds in the woods around a lot: those that stand near the home as well, whose pictures are fetched anyway, and the first ones where those are too few. */
/** Those of the woods in winter. */
const SHED = { oak: 'bare-oak', linden: 'bare-linden', birch: 'bare-birch' } as const;
function kindsOf({ plants, ground }: Pick<HomePlan, 'plants' | 'ground'>): { broad: readonly Pictured[]; needles: readonly Pictured[] } | null {
  if (ground.kind !== 'lot' || ground.context === 'city' || ground.context === 'desert') return null;
  const near = new Set(plants.map((plant) => settled(plant).species)), some = (kinds: readonly Pictured[], least: number): readonly Pictured[] => { const here = kinds.filter((species) => near.has(species)); return here.length >= least ? here : [...here, ...kinds.filter((species) => !near.has(species))].slice(0, least); };
  // Broadleaf woods are never of one kind.
  return { broad: some(ground.winter ? WOODS.broad.kinds.map((kind) => SHED[kind]) : WOODS.broad.kinds, 2), needles: some(WOODS.needles.kinds, 1) };
}
/** The species that a home shows pictures of. */
export function picturedIn({ plants, ground }: Pick<HomePlan, 'plants' | 'ground'>): Pictured[] {
  const kinds = kindsOf({ plants, ground }), shown = new Set<SpeciesName>(ground.kind === 'lot' ? kinds ? [...kinds.broad, ...kinds.needles] : [] : WILD);
  for (const plant of plants) { const { species } = settled(plant); if (hasPicture({ species }, false)) shown.add(species); }
  return PICTURED.filter((species) => shown.has(species));
}

/** One texture out of the same pictures of several species. */
function stack(sheets: readonly CompressedTexture[]): CompressedArrayTexture {
  const { mipmaps, image: { width, height }, format, colorSpace } = sheets[0]!;
  const map = new CompressedArrayTexture(mipmaps!.map((level, m) => {
    const parts = sheets.map((sheet) => sheet.mipmaps![m]!.data as Uint8Array), size = parts[0]!.byteLength, data = new Uint8Array(size * parts.length);
    parts.forEach((part, i) => data.set(part, i * size));
    return { ...level, data };
  }), width, height, sheets.length, format);
  map.colorSpace = colorSpace; map.magFilter = LinearFilter; map.minFilter = LinearMipmapLinearFilter; map.anisotropy = 2;
  map.needsUpdate = true;
  return map;
}

/** Keeps the pictures of the species that homes have asked for, in the block format of the GPU (BC, ETC2 or ASTC). */
class Library implements ImpostorAtlas {
  private readonly sheets = new Map<Pictured, { bright: CompressedTexture; normal: CompressedTexture }>();
  /** Has its decoder on the way before the first home is planned. Its workers go once the pictures of a home are there. */
  private spare: KTX2Loader | null;
  private work: Promise<void> = Promise.resolve();

  constructor(private readonly loaderFor: () => KTX2Loader, private readonly folder: string) {
    this.spare = loaderFor();
    this.spare.init().catch(() => { this.spare = null; });
  }

  load(plan: HomePlan): Promise<void> { return this.work = this.work.catch(() => undefined).then(() => this.fetch(picturedIn(plan).filter((species) => !this.sheets.has(species)))); }

  pictures(species: readonly Pictured[]): Pictures {
    const sheets = species.map((name) => { const own = this.sheets.get(name); if (!own) throw new Error(`The pictures of ${name} have not been loaded.`); return own; });
    return { bright: stack(sheets.map((s) => s.bright)), normal: stack(sheets.map((s) => s.normal)) };
  }

  dispose(): void { this.spare?.dispose(); this.spare = null; this.sheets.clear(); }

  private async fetch(species: readonly Pictured[]): Promise<void> {
    if (species.length === 0) return;
    const loader = this.spare ?? this.loaderFor();
    this.spare = null;
    try {
      await Promise.all(species.map(async (name) => {
        const [bright, normal] = await Promise.all([loader.loadAsync(`${this.folder}${name}.ktx2`), loader.loadAsync(`${this.folder}${name}.normal.ktx2`)]);
        this.sheets.set(name, { bright, normal });
      }));
    } finally { loader.dispose(); }
  }
}

/** The pictures of plants, which come home by home, see `ImpostorAtlas.load`. */
export const loadImpostorAtlas = (renderer: WebGPURenderer, base: string = import.meta.env.BASE_URL): ImpostorAtlas => new Library(() => new KTX2Loader().setTranscoderPath(`${base}basis/`).setWorkerLimit(2).detectSupport(renderer), `${base}impostors/`);

export interface FoliageContext { plan: HomePlan; features: TierFeatures; ground(x: number, z: number): number; sky: SkyUniforms; sunLux: Node<'float'>; lights: LightsNode; atlas: ImpostorAtlas; cutaway: Cutaway; winter?: WinterState | null; /** The hills around, which throw their shade on what stands far from the home. */ hills?: LandLie | null }

/** Triangles that everything that grows around a home may take together, and how many of them the grass may, by whether the tier runs on phones and headsets. */
export const PLANT_BUDGET = { light: { all: 118_000, grass: 22_000 }, full: { all: 340_000, grass: 140_000 } } as const;
const RAISED = 0.15;

const standing = (species: SpeciesName, at: { x: number; y: number; z: number }, random: () => number, { height, spread, yaw, tone, leaf, bloom }: { height: number; spread: number; yaw: number; tone: number; leaf?: string | undefined; bloom?: string | undefined }): Standing => {
  // Leaves of one species differ a little from plant to plant, some more yellow, some more blue; the sections of a hedge are one plant.
  const info = speciesInfo(species), warm = info.kind === 'hedge' ? 0 : random() - 0.5, leaves = linear(leaf ?? info.leaf);
  return { species, ...at, yaw, height, spread, tone, leaf: [leaves[0] * (1 + warm * 0.24), leaves[1], leaves[2] * (1 - warm * 0.3)], bloom: linear(bloom ?? info.bloom?.[0] ?? '#ffffff'), pick: random() };
};

/** How far the green of one stand goes toward olive or toward blue. */
const GREENS = { red: 0.36, green: 0.08, blue: 0.3 };
/** The woods around a lot, as pictures. Their lower half stands in the raised ground of the woods. */
function woodsAround(plan: HomePlan, ground: (x: number, z: number) => number, count: number, hills: LandLie | null): Standing[] {
  const kinds = kindsOf(plan), random = seeded(plan.seed + 131);
  if (!kinds || plan.ground.kind !== 'lot') return [];
  return woodTrees(plan.ground, plan.seed, Math.min(1.4, Math.max(0.9, Math.sqrt(480 / count))), hills).map(({ x, z, needles, pick, share, green }) => {
    const kind = needles ? 'needles' : 'broad', { least, most } = WOODS[kind], of = kinds[kind], species = of[Math.min(of.length - 1, Math.floor(pick * of.length))]!, info = speciesInfo(species), height = least + (most - least) * share, young = share < 0;
    // Young trees at the edge are as wide as they are tall and hide their trunks in the growth around them.
    const tree = standing(species, { x, y: ground(x, z) - (young ? height * 0.27 : 0.4), z }, random, { height, spread: height / info.height * (young ? 1.25 + random() * 0.5 : 0.84 + random() * 0.34), yaw: random() * 2 * Math.PI, tone: (young ? 0.6 : 0.62) + random() * 0.32 });
    // Every stand has a green of its own, from olive to almost blue, and every tree in it a little of its own.
    const [r, g, b] = linear(info.leaf), warm = green - 0.46 + (random() - 0.5) * 0.4;
    return { ...tree, leaf: [r * (1 + warm * GREENS.red) * (0.9 + random() * 0.2), g * (1 + warm * GREENS.green), b * (1 - warm * GREENS.blue)] as typeof tree.leaf };
  });
}

/** Hillside trees that are only ever pictures: scattered in groves, clear of the home, the sea and the view back to the house. */
export function scatterDistant(plan: HomePlan, ground: (x: number, z: number) => number, count: number, hills: LandLie | null = null): Standing[] {
  const random = seeded(plan.seed + 99), groves = new PlaneNoise(plan.seed + 3), out: Standing[] = [], { min, max } = plan.bounds, cx = (min[0] + max[0]) / 2, cz = (min[2] + max[2]) / 2, [ex, , ez] = plan.viewpoint.eye;
  if (plan.ground.kind === 'lot') return woodsAround(plan, ground, count, hills);
  const { ways, seaLevel } = plan.ground, shore = seaLevel + 3;
  for (let tries = 0; out.length < count && tries < count * 40; tries++) {
    const a = random() * 2 * Math.PI, r = 30 + random() ** 1.35 * 430, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (groves.fbm(x / 42, z / 42, 3) < 0.44 + random() * 0.12) continue;
    // Keep the path from the opening viewpoint to the home, and the home's own view of the sea, open.
    const t = Math.min(1, Math.max(0, ((x - ex) * (cx - ex) + (z - ez) * (cz - ez)) / ((cx - ex) ** 2 + (cz - ez) ** 2)));
    if (Math.hypot(x - ex - (cx - ex) * t, z - ez - (cz - ez) * t) < 14 || (z > max[2] && z < max[2] + 60 && Math.abs(x - cx) < 9 + (z - max[2]) * 0.55)) continue;
    const y = ground(x, z), e = 1.5, steep = Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e);
    if (y < shore || steep > 0.75 || ways.some((w) => beside(w, x, z) < 1)) continue;
    const pick = random(), species = WILD[pick < 0.56 ? 0 : pick < 0.68 ? 1 : 2], size = (species === 'viburnum' ? 1.05 : 0.75) + random() * 0.6;
    out.push(standing(species, { x, y: y - 0.12, z }, random, { height: speciesInfo(species).height * size, spread: size, yaw: random() * 2 * Math.PI, tone: 0.8 + random() * 0.4 }));
  }
  return out;
}

/** The plants a home asks for, set down on its ground. What stands more than `RAISED` metres above that is part of something built. */
export function placeHeroes(plan: Pick<HomePlan, 'seed' | 'plants' | 'neighbours'>, ground: (x: number, z: number) => number): Standing[] {
  const random = seeded(plan.seed + 17);
  return plan.plants.map((plant) => {
    const { x, z, y, turn, tone, leaf, bloom } = plant, { species, height, spread } = settled(plant);
    const land = ground(x, z), { kind } = speciesInfo(species), foot = y ?? land - (kind === 'tree' ? 0.05 : 0.01);
    return { ...standing(species, { x, y: foot, z }, random, { height, spread, yaw: turn * Math.PI / 180, tone, leaf, bloom }), hung: kind === 'climber' || (foot - land > RAISED && hostOf(plan.neighbours ?? [], { x, y: foot, z }) < 0) };
  });
}

const tuftsIn = ({ grass }: Pick<HomePlan, 'grass'>): 'tuft'[] => (grass.some((g) => g.kind !== 'lawn') ? ['tuft'] : []);
/** What has to be grown and drawn for the plants of a home at a tier. */
export function needsOf(plan: Pick<HomePlan, 'seed' | 'plants' | 'grass'>, features: TierFeatures): Needs {
  const seeds = new Map(placeHeroes(plan, () => 0).map((plant) => { const seed = seedOf(plant, features); return [keyOf(seed), seed] as const; }));
  return { seeds: [...seeds.values()], pictures: tuftsIn(plan) };
}

/** Everything that grows: models with levels of detail up close, pictures from many angles farther out, all lit by the same sun and sky. */
export class FoliageImpostorSystem implements Disposable {
  readonly group = new Group();
  private readonly scope = new ResourceScope();
  private readonly plants: PlantField;
  private readonly pictures: ImpostorField | null;
  private readonly lawn: LawnField;
  private readonly aside: Aside;
  /** Plants before this one have models. */
  private readonly near: number;
  /** Those that do not stand on the home's own land, and whether they are left out. */
  private readonly beyond: ReadonlySet<number>;
  private single = false;

  constructor(context: FoliageContext) {
    const { plan, features, ground, sky, lights, atlas, cutaway: cut, winter = null, hills = null } = context;
    this.group.name = 'foliage';
    const near = placeHeroes(plan, ground), all = [...near, ...scatterDistant(plan, ground, features.distantTrees, hills)], budget = isLight(features) ? PLANT_BUDGET.light : PLANT_BUDGET.full;
    this.near = near.length;
    const own = plotOf(plan.ground);
    this.beyond = new Set(all.flatMap(({ x, z }, i) => (x > own.x && x < own.x + own.w && z > own.z && z < own.z + own.d ? [] : [i])));
    // The woods around a lot are too far off to hide anything.
    this.aside = new Aside(plan.ground.kind === 'lot' ? near : all, plan, cut);
    try {
      this.plants = this.scope.own(new PlantField(near, {
        features, sky, lights, cut, winter, solid: plan.occluders, budget: { most: budget.all, now: (camera, least) => budget.all - this.lawn.prepare(camera, Math.max(budget.grass / 5, (budget.all - least) / 2)) }, also: tuftsIn(plan),
        // Taller trees keep their leaves longer: the distances are meant for one of five metres. None keeps them once its picture is as sharp. A long lens has fewer trees in view and shows them larger.
        pictured: (species, height, lens, zoom) => (!hasPicture({ species }, false) ? Infinity : Math.min(features.impostorDistance * Math.max(0.7, height / 5) * (isLight(features) ? 1 : zoom), height * lens / sharpUpTo(species))),
      }));
      const { detail } = this.plants, pictures = this.pictures = all.some((plant, i) => hasPicture(plant, i >= near.length)) ? this.scope.own(new ImpostorField(all, near.length, atlas, { detail, sky, lights, features, winter, hills })) : null;
      this.plants.onPictured = () => { pictures?.show(this.plants.pictured); };
      this.lawn = this.scope.own(new LawnField({ plan, features, ground, sky, lights, budget: budget.grass, detail, cut, winter }));
      this.group.add(...(pictures ? [pictures.mesh, pictures.shade] : []), this.plants.group, this.lawn.group);
    } catch (error) {
      this.scope.dispose();
      throw error;
    }
  }

  /** Triangles of plants and of grass in the view last drawn. */
  get triangles(): { plants: number; grass: number } { return { plants: this.plants.triangles, grass: this.lawn.triangles }; }

  /** Whether the last update moved any plant, or left a tree on its way: the picture has to be drawn anew. */
  get moving(): boolean { return this.aside.moving || this.aside.changed.length > 0; }

  /** Takes the plants along with a home that opens. Levels of detail follow the camera of each draw by themselves. */
  update(viewer: Vector3 | null, home: Opened | null = null, seconds = 0, atOnce = false): void {
    const { aside } = this;
    aside.update(viewer, home, seconds, atOnce);
    this.plants.enclose(!aside.opened);
    for (const i of aside.changed) this.place(i);
    const { meadow } = aside;
    if (meadow) this.lawn.move(meadow.above, meadow.lift, meadow.there);
  }

  /** Leaves out what grows beyond the lot, for a model of the home, and the blades of its lawn, which are too fine for one. */
  alone(on: boolean): void {
    if (on === this.single) return;
    this.single = on;
    this.lawn.group.visible = !on;
    for (const i of this.beyond) this.place(i);
  }

  private place(i: number): void {
    const { aside: { lift, there }, single, beyond } = this, up = lift[i] ?? 0, left = single && beyond.has(i) ? 0 : there[i] ?? 1;
    if (i < this.near) this.plants.move(i, up, left);
    this.pictures?.move(i, up, left);
  }

  dispose(): void {
    this.group.clear();
    this.scope.dispose();
  }
}
