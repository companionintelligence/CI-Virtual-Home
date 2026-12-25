import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardNodeMaterial, type DataTexture, type Vector3, type LightsNode, type Node } from 'three/webgpu';
import { attribute, float, floor, max, mix, mx_noise_float, normalWorldGeometry, positionWorld, smoothstep, uv, vec2, vec3 } from 'three/tsl';
import type { TierFeatures } from '../../core/features';
import { ResourceScope, type Disposable } from '../../core/ResourceScope';
import type { MaterialLibrary } from '../../rendering/materials/ArchitecturalMaterials';
import { SPECS } from '../../rendering/materials/finishes';
import type { RoomProbe } from '../../rendering/tsl/bpcemNode';
import { openWaterMaterial } from '../../rendering/tsl/waterNode';
import { buildCoast, coastGeometry } from '../coast/Coast';
import { plotMesh } from '../coast/mesh';
import { LAWN_TONE, lawnTone } from '../foliage/LawnField';
import { lightAsGrowth } from '../foliage/plantMaterial';
import type { Finish } from '../geometry/MeshBuilder';
import { plotOf, type HomePlan, type LotPlan } from '../plan';
import type { SkyAndLightingSystem } from '../SkyAndLightingSystem';
import { createClumpTexture } from './clumps';
import { drawn, farWoods, fields, grow, grownNormal, hiddenBy, landView, roofs, TREETOPS, type F, type Ground, type V2, type V3 } from './landNodes';
import { lotMesh, type LandMesh } from './lotMesh';
import { plateSides } from './plate';
import { TREES_TO } from './woods';

export interface LandscapeContext {
  plan: HomePlan; features: TierFeatures; ground(x: number, z: number): number; /** Middle of the home. */ middle: Vector3; library: MaterialLibrary; lighting: SkyAndLightingSystem; /** Sun and open sky. */ lights: LightsNode; /** Scrolling water normals. */ ripples: DataTexture;
  /** What stands around the open water, see `openWaterView`. */ around?: RoomProbe | null;
}

type Cover = LotPlan['cover'];
/** How each kind of ground is drawn. `dry` is how far patches of it turn to straw; `mown` ground varies as the blades on it do. */
const COVERS: Readonly<Record<Cover, { finish: Finish; tint: readonly [number, number, number]; dry: number; mown: boolean; rough: number }>> = {
  lawn: { finish: 'lawn', tint: [1, 1, 1], dry: 0, mown: true, rough: 0.05 }, meadow: { finish: 'meadow', tint: [1, 1, 1], dry: 0.5, mown: false, rough: 0.12 }, forest: { finish: 'forestFloor', tint: [1, 1, 1], dry: 0.25, mown: false, rough: 0.16 },
  desert: { finish: 'desertGround', tint: [0.9, 0.75, 0.6], dry: 0.1, mown: false, rough: 0.12 }, gravel: { finish: 'gravel', tint: [1, 1, 1], dry: 0, mown: false, rough: 0.06 }, urban: { finish: 'pavers', tint: [0.92, 0.9, 0.87], dry: 0, mown: false, rough: 0.07 },
};
/** The kinds that are plants, whose edge no one laid. */
const GROWN: ReadonlySet<Cover> = new Set(['lawn', 'meadow', 'forest']);
/** Between the buildings of a city lies one worn sheet of asphalt. */
const ROADS = { finish: 'asphalt', tint: [1.5, 1.46, 1.4], dry: 0, mown: false, rough: 0.13 } as const satisfies (typeof COVERS)[Cover];
/** Metres from a river to where a city's paving begins. */
const PARK = 15;
/** What lies beyond a lot. */
const BEYOND: Readonly<Record<LotPlan['context'], Cover>> = { suburb: 'lawn', waterfront: 'lawn', city: 'urban', rural: 'meadow', forest: 'forest', desert: 'desert', hillside: 'meadow' };

/** The land to the horizon: terrain, and the open water in it. */
export class Landscape implements Disposable {
  readonly group = new Group();
  private readonly scope = new ResourceScope();
  private readonly clumps = this.scope.own(createClumpTexture());
  /** The terrain, each part with as many of its corners as belong to the home's own lot; these come first. */
  private readonly lands: { mesh: Mesh; lot: number }[] = [];
  /** What the home's own land is cut out with, and its ground where that is not among `lands`, once they were needed: see `alone`. */
  private readonly plate: Mesh[] = [];
  private cut: (() => { sides: BufferGeometry; top: Mesh | null }) | null = null;

  constructor(private readonly context: LandscapeContext) {
    this.group.name = 'land';
    const { ground } = context.plan;
    // Haze lies on the lowest land there is and thins out over the hills.
    context.lighting.fog.set({ baseHeight: ground.kind === 'lot' ? ground.grade : ground.seaLevel, falloff: 0.017 });
    if (ground.kind === 'lot') this.buildLot(ground);
    else {
      const [hill, ...others] = buildCoast({ ...context, ground, clumps: this.clumps }, this.scope);
      this.group.add(hill, ...others);
      this.cut = () => {
        const { lowest, ...sheet } = plotMesh(ground), top = new Mesh(this.scope.own(coastGeometry(sheet)), hill.material);
        top.name = 'terrain:plot'; top.receiveShadow = true;
        return { sides: plateSides(sheet.positions, sheet.indices, ground.plot, lowest), top };
      };
    }
  }

  /** Leaves only the home's own land, as a plate with cut sides, for a model of it in someone's own room. */
  alone(on: boolean): void {
    const { group, lands, plate, cut } = this;
    for (const child of group.children) child.visible = !on;
    for (const { mesh, lot } of lands) { mesh.visible = !on || lot > 0; mesh.geometry.setDrawRange(0, on ? lot : Infinity); }
    if (on && plate.length === 0 && cut) {
      const soil = this.scope.own(new MeshStandardNodeMaterial({ color: 0x4d3d2f, roughness: 0.95, metalness: 0 }));
      soil.name = 'earth.cut';
      soil.lightsNode = this.context.lights;
      const { sides, top } = cut(), mesh = new Mesh(this.scope.own(sides), soil);
      mesh.name = 'terrain:sides';
      plate.push(mesh, ...(top ? [top] : []));
      group.add(...plate);
    }
    for (const mesh of plate) mesh.visible = on;
  }

  dispose(): void { this.group.clear(); this.scope.dispose(); }

  private buildLot(plan: LotPlan): void {
    const { positions, normals, dug, wood, park, lot, beyond, water } = lotMesh(plan, this.context.features.terrainDetail / 176), outside = BEYOND[plan.context], n = positions.length / 3, tangents = new Float32Array(n * 4), uvs = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const nx = normals[i * 3]!, l = Math.hypot(1 - nx * nx, nx * normals[i * 3 + 1]!, nx * normals[i * 3 + 2]!); tangents.set([(1 - nx * nx) / l, -nx * normals[i * 3 + 1]! / l, -nx * normals[i * 3 + 2]! / l, 1], i * 4); uvs.set([positions[i * 3]!, -positions[i * 3 + 2]!], i * 2); }
    const shared: [string, BufferAttribute][] = [['position', new BufferAttribute(positions, 3)], ['normal', new BufferAttribute(normals, 3)], ['tangent', new BufferAttribute(tangents, 4)], ['uv', new BufferAttribute(uvs, 2)], ['dug', new BufferAttribute(dug, 2)], ['wood', new BufferAttribute(wood, 1)]];
    if (park) shared.push(['park', new BufferAttribute(park, 1)]);
    const add = (name: string, indices: Uint32Array, cover: Cover, own: number): void => {
      const geometry = this.scope.own(new BufferGeometry());
      for (const [key, value] of shared) geometry.setAttribute(key, value);
      geometry.setIndex(new BufferAttribute(indices, 1));
      const mesh = new Mesh(geometry, this.earth(plan, cover, name === 'lot', park !== null));
      mesh.name = `terrain:${name}`;
      mesh.receiveShadow = true;
      // It reaches the horizon on every side of the viewer.
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.lands.push({ mesh, lot: own });
    };
    if (outside === plan.cover && outside !== 'urban') { const all = new Uint32Array(lot.length + beyond.length); all.set(lot); all.set(beyond, lot.length); add('all', all, plan.cover, lot.length); }
    else { add('lot', lot, plan.cover, lot.length); add('beyond', beyond, outside, 0); }
    this.cut = () => ({ sides: plateSides(positions, lot, plotOf(plan)), top: null });
    if (water) this.buildOpenWater(water, plan);
  }

  /** Ground of one kind: its finish up close, broken up by slow noise so that no repeat shows, and by what grows on the land farther off. */
  private earth(plan: LotPlan, cover: Cover, own: boolean, park: boolean): MeshStandardNodeMaterial {
    const { library, lights } = this.context, { finish, tint, dry, mown, rough } = cover === 'urban' && !own ? ROADS : COVERS[cover], earth = this.scope.own(library.surface(finish)), at = uv() as unknown as V2, p = positionWorld, view = landView(), { far, noise } = view;
    earth.lightsNode = lights;
    const wide = vec2(at.x.mul(0.8).sub(at.y.mul(0.6)), at.x.mul(0.6).add(at.y.mul(0.8))).mul(0.19) as unknown as V2, detail = earth.colorNode as unknown as V3;
    const slow = noise(47).toVar(), middling = noise(7.7, 1).toVar(), quick = noise(1.1, 2).mul(smoothstep(90, 12, far)).toVar();
    let color = mix(detail, library.albedo(finish, wide), smoothstep(-0.35, 0.5, middling.add(slow)).mul(0.45).add(smoothstep(14, 60, far).mul(0.3))).mul(vec3(...tint)).toVar() as unknown as V3;
    color = color.mul(slow.mul(rough * 1.6).add(middling.mul(rough)).add(quick.mul(rough * 1.3)).add(1)) as unknown as V3;
    if (dry > 0) color = mix(color, color.mul(vec3(1.5, 1.16, 0.72)), smoothstep(0.02, 0.62, middling.mul(0.7).add(slow).add(quick.mul(0.3))).mul(dry)) as unknown as V3;
    const across = plan.street === 'E' || plan.street === 'W', u = across ? p.z : p.x, v = across ? p.x : p.z, half = (across ? plan.d : plan.w) / 2;
    let tufted = false;
    if (cover === 'urban') color = this.worn(color, view, !own);
    if (park && !own) color = this.riverside(color, view);
    // How far a point lies past the line of the lot, which nobody draws with a ruler.
    const line = noise(1.7, 31).mul(0.5).add(noise(0.45, 32).mul(0.2)).toVar(), past = max(u.abs().sub(half), v.abs().sub((across ? plan.w : plan.d) / 2)).add(line).toVar();
    if (mown) {
      lightAsGrowth(earth);
      // Each plot along the street is kept by someone else: another tone, another day since it was cut, stripes another way. What grows on the line between two is nobody's.
      const plot = floor(u.abs().sub(half).add(line).max(0).div(19)).mul(u.sign()).add(v.sign().mul(40)), who = drawn(plot.add(plan.seed % 97)).toVar(), other = smoothstep(-0.3, 0.3, past).toVar(), fresh = mix(float(1), smoothstep(0.35, 0.75, drawn(plot.add(plan.seed % 97 + 311))), other);
      color = color.mul(lawnTone(view.at, mix(u, v, who.greaterThan(0.5).select(float(1), float(0)).mul(other)) as unknown as F, far, fresh as unknown as F)).mul(mix(vec3(1), vec3(0.84, 0.88, 0.84).add(vec3(0.42, 0.26, 0.16).mul(who)), other as unknown as F)) as unknown as V3;
      tufted = true;
    }
    // Where other ground begins there, the two grow into each other.
    const next = own ? BEYOND[plan.context] : plan.cover;
    if (next !== cover && GROWN.has(next) && GROWN.has(cover)) {
      const { finish: beside, tint: shade, mown: cut } = COVERS[next], mean = SPECS[beside].color.map((c, k) => c * shade[k]! * (cut ? LAWN_TONE[k]! : 1));
      color = mix(color, vec3(mean[0]!, mean[1]!, mean[2]!).mul(middling.mul(0.24).add(quick.mul(0.3)).add(1)), own ? smoothstep(-0.8, 0.8, past) : smoothstep(0.8, -0.8, past)) as unknown as V3;
    }
    let bare: Ground = { color, slope: vec2(0) as unknown as V2, hidden: float(0) as unknown as F };
    // Tufts catch the light one by one. Close by the blades do that.
    if (tufted) bare = grow(bare, this.clumps, view.span, { size: 0.13, turn: 0.8, cover: smoothstep(3.5, 11, far).mul(smoothstep(70, 35, far)).mul(0.8) as unknown as F, color: (tone) => color.mul(mix(float(0.84), float(1.22), tone)) as unknown as V3, relief: 0.17, depth: 0.5 });
    const ground = own ? bare : this.country(plan, bare, view, park);
    earth.colorNode = this.shore(plan, ground.color, view, middling.mul(0.1).add(quick.mul(0.05)) as unknown as F);
    if (!own || tufted) earth.normalNode = grownNormal(earth.normalNode as unknown as V3, ground);
    earth.roughnessNode = float(0.94) as unknown as typeof earth.roughnessNode;
    return earth;
  }

  /** Ground that has seen some use: stains where things dripped and stood, and on asphalt the hairline cracks that wander across it. */
  private worn(color: V3, { far, noise }: ReturnType<typeof landView>, cracked: boolean): V3 {
    const stain = smoothstep(0.3, 0.62, noise(2.3, 11).add(noise(0.7, 12).mul(0.35))).mul(0.2), faded = smoothstep(0.2, 0.55, noise(4.6, 13)).mul(0.13), used = color.mul(stain.oneMinus().add(faded));
    if (!cracked) return used as unknown as V3;
    const wander = noise(0.9, 14).mul(0.07), crack = smoothstep(0.0035, 0.001, noise(5.5, 15).add(wander).abs()).mul(smoothstep(0.05, 0.3, noise(9, 16)));
    return used.mul(crack.mul(smoothstep(27, 9, far)).mul(0.45).oneMinus()) as unknown as V3;
  }

  /** A river with natural banks runs through a park: mown grass down to the water, a gravel path along it, and a curb where the paving begins. */
  private riverside(paved: V3, { at, far, noise }: ReturnType<typeof landView>): V3 {
    const { library } = this.context, away = attribute<'float'>('park', 'float').toVar(), side = away.add(noise(0.7, 23).mul(0.06)).toVar(), blur = far.mul(0.0015).add(0.015).toVar(), over = (metres: Node<'float'>): F => smoothstep(blur.negate(), blur, metres) as unknown as F;
    const grass = library.albedo('lawn', uv() as unknown as V2).mul(lawnTone(at, away as unknown as F, far)), path = library.albedo('gravel', uv() as unknown as V2).mul(vec3(1, 0.93, 0.8)), curb = vec3(0.4, 0.39, 0.37).mul(noise(1.4, 24).mul(0.12).add(1));
    return mix(mix(grass, path, over(float(1.1).sub(side.sub(8).abs()))), mix(curb, paved, over(away.sub(PARK + 0.16))), over(away.sub(PARK))) as unknown as V3;
  }

  /** What grows beyond the lots: rough grass, scrub, fields and woods, and bare rock where it is steep. */
  private country(plan: LotPlan, near: Ground, view: ReturnType<typeof landView>, park: boolean): Ground {
    const { far, span, noise } = view, { clumps } = this, p = positionWorld, out = p.xz.length(), steep = smoothstep(0.9, 0.7, normalWorldGeometry.y.add(noise(7.7, 1).mul(0.05))).toVar(), slow = noise(160, 3).toVar(), patch = noise(23, 4).toVar();
    if (plan.context === 'city') {
      // The farther off, the more of the roofs stand behind trees.
      const { color, yards } = roofs(view, plan.seed, smoothstep(170, 430, out).mul(0.36).add(0.22) as unknown as F), away = smoothstep(122, 128, out).mul(park ? smoothstep(PARK, PARK + 1, attribute<'float'>('park', 'float')) : float(1));
      // The town ends where the hills begin, and those are wooded.
      const hill = smoothstep(5, 24, p.y.sub(plan.grade).add(patch.mul(9))).mul(smoothstep(170, 300, out)).toVar(), town = grow({ ...near, color: mix(near.color, color, away) as unknown as V3 }, clumps, span, { size: 6.2, turn: 0.5, cover: yards.mul(away) as unknown as F, color: TREETOPS.broadleaf, relief: 0.5, depth: 0.7 });
      return farWoods({ ...town, color: mix(town.color, vec3(0.02, 0.031, 0.011), hill) as unknown as V3 }, clumps, hill as unknown as F, smoothstep(0.1, 0.4, slow.add(patch.mul(0.35))) as unknown as F, TREETOPS.broadleaf);
    }
    if (plan.context === 'desert') {
      const strata = mx_noise_float(p.mul(vec3(0.01, 0.42, 0.01))).mul(0.5).add(0.5), washed = mix(near.color, near.color.mul(vec3(1.12, 0.9, 0.72)), smoothstep(-0.1, 0.4, slow.add(patch.mul(0.4)))) as unknown as V3;
      const apart = smoothstep(-0.5, 0.45, patch.add(slow)).mul(0.17).add(0.05).mul(smoothstep(16, 60, out)).mul(smoothstep(14, 46, far)).mul(steep.oneMinus()), scrub = grow({ ...near, color: washed }, clumps, span, { size: 1.9, turn: 0.4, cover: hiddenBy(apart, 0.55).mul(0.85) as unknown as F, color: (tone) => mix(vec3(0.098, 0.096, 0.05), vec3(0.185, 0.17, 0.098), tone) as unknown as V3, relief: 0.5, depth: 0.5 });
      return { ...scrub, color: mix(scrub.color, mix(vec3(0.24, 0.115, 0.062), vec3(0.44, 0.27, 0.165), strata), steep) as unknown as V3 };
    }
    const rural = plan.context === 'rural' || plan.context === 'hillside', wild = plan.context === 'suburb' ? 0.6 : 0.85;
    let land = near, hedge = float(0) as unknown as F;
    if (rural) { const tilled = fields(view, plan.seed, steep as unknown as F), from = smoothstep(74, 82, out); land = { ...land, color: mix(land.color, tilled.color, from) as unknown as V3 }; hedge = tilled.hedge.mul(from).toVar() as unknown as F; }
    // Open land is darker where the grass stands long, and turns to bracken and straw by the patch.
    const long = smoothstep(56, 130, out).toVar(), rank = smoothstep(-0.25, 0.4, slow.mul(0.8).add(patch.mul(0.5))).toVar();
    land = { ...land, color: land.color.mul(mix(vec3(1), mix(vec3(0.95, 0.86, 0.72), vec3(0.56, 0.68, 0.5), rank).mul(patch.mul(0.3).add(noise(6, 6).mul(0.22)).add(0.98)), long)) as unknown as V3 };
    // Past the gardens nobody mows: grass stands in tufts, with scrub along the edges of the woods.
    const wood = attribute<'float'>('wood', 'float').add(patch.mul(0.12)).add(noise(6, 6).mul(0.1)).toVar();
    land = grow(land, clumps, span, { size: 0.46, turn: 1.1, cover: smoothstep(-0.5, 0.3, patch.add(slow)).mul(wild).mul(smoothstep(30, 62, out)).mul(smoothstep(140, 60, far)).mul(rural ? 0.6 : 1) as unknown as F, color: (tone) => mix(vec3(0.062, 0.09, 0.022), vec3(0.17, 0.16, 0.062), tone) as unknown as V3, relief: 0.25, depth: 0.3 });
    land = grow(land, clumps, span, { size: 2.3, turn: 0.35, cover: smoothstep(0.03, 0.26, wood).mul(0.8).add(smoothstep(0.2, 0.5, patch.add(slow.mul(0.5))).mul(0.5).mul(smoothstep(60, 110, out))).max(hedge) as unknown as F, color: TREETOPS.broadleaf, relief: 0.5, depth: 0.7 });
    const woods = smoothstep(0.24, 0.42, wood) as unknown as F, stand = smoothstep(-0.12, 0.22, slow.add(patch.mul(0.35))).toVar(), hill = smoothstep(TREES_TO - 150, TREES_TO - 30, out).toVar();
    // The ground of the woods stands as high as their lowest branches. Seen from the home it is leaves between the trunks, in the shade of the trees as far as those are there; right under them it is dark.
    const leafy = smoothstep(70, 150, out).toVar(), under = woods.mul(leafy.oneMinus()).toVar(), crowns = (tone: F): V3 => mix(TREETOPS.broadleaf(tone), TREETOPS.conifer(tone), stand.mul(mix(float(0.45), float(1), hill))).mul(mix(float(0.7), float(1.22), hill)) as unknown as V3;
    land = { color: mix(land.color, mix(vec3(0.013, 0.02, 0.007), vec3(0.03, 0.042, 0.014), patch.add(0.5)), under) as unknown as V3, slope: land.slope.mul(under.oneMinus()) as unknown as V2, hidden: max(land.hidden, under) as unknown as F };
    land = farWoods(land, clumps, woods.mul(leafy) as unknown as F, stand as unknown as F, crowns);
    return { ...land, color: mix(land.color, mix(vec3(0.12, 0.105, 0.085), vec3(0.25, 0.22, 0.175), patch.add(0.5)), steep.mul(smoothstep(200, 420, out)).mul(woods.oneMinus()).mul(0.65)) as unknown as V3 };
  }

  /** Ground that was dug: soil and stones on a bank, sand on a beach, and what the water over it leaves of its color. */
  private shore(plan: LotPlan, dry: V3, { far, noise }: ReturnType<typeof landView>, uneven: F): V3 {
    const sea = plan.cuts.find((c) => c.water)?.water;
    if (!sea && !plan.cuts.some((c) => c.bank !== 0)) return dry;
    const { library } = this.context, p = positionWorld, sunk = attribute<'vec2'>('dug', 'vec2').toVar(), dug = sunk.x, level = sunk.y, beach = sea?.edge === 'beach', stones = library.albedo(beach ? 'sand' : 'gravel', uv() as unknown as V2).mul(beach ? vec3(1.05) : vec3(0.62, 0.56, 0.46));
    // Across the water reeds and sedge stand before the bare bank and hide it.
    const bed = beach ? stones : mix(stones, vec3(0.105, 0.12, 0.042).mul(noise(9, 27).mul(0.6).add(noise(1.3, 28).mul(0.4)).add(1)), smoothstep(26, 90, far).mul(smoothstep(-0.55, 0.05, noise(17, 29)).mul(0.5).add(0.5)));
    // Stones and soil begin a little above the water, on the low bank of a pond as on the high one of a lake.
    const drop = beach ? float(0.38) : float(plan.grade).sub(level).max(0.1), ragged = dug.add(uneven.add(noise(3.1, 17).mul(0.07)).add(noise(0.24, 18).mul(smoothstep(40, 8, far)).mul(0.06)).mul(beach ? 1 : drop.mul(2).min(1)));
    const ground = mix(dry, bed, smoothstep(drop.mul(beach ? 0.26 : 0.47), drop.mul(beach ? 0.5 : 0.91), ragged).mul(smoothstep(2.2, 1, p.y.sub(level)))).toVar(), under = level.sub(p.y).toVar(), wet = smoothstep(0.03, 0.15, dug).toVar(), damp = smoothstep(-0.16, 0.02, under).mul(wet), deep = under.max(0).mul(wet);
    // Land that lies lower than the water without having been dug is dry. In water red goes first; past a couple of metres only its own color is left.
    // A pond stands still and is green to the bottom within half a metre.
    const still = sea ? level.sub(sea.level).abs().greaterThan(0.005).select(float(1), float(0)) : float(1), clear = deep.mul(vec3(-1.9, -0.75, -0.95).mul(beach ? 0.6 : 1.25)).mul(still.mul(1.8).add(1)).exp(), murk = beach ? vec3(0.012, 0.075, 0.082) : vec3(0.014, 0.03, 0.02);
    return mix(ground, ground.mul(vec3(0.5, 0.47, 0.43)), damp).mul(clear).add(murk.mul(clear.oneMinus())) as unknown as V3;
  }

  private buildOpenWater({ positions, depth, indices }: NonNullable<LandMesh['water']>, plan: LotPlan): void {
    const { features, lighting, ripples, around = null } = this.context, { level, edge } = plan.cuts.find((c) => c.water)!.water!, geometry = this.scope.own(new BufferGeometry());
    geometry.setAttribute('position', new BufferAttribute(positions, 3)); geometry.setAttribute('depth', new BufferAttribute(depth, 1)); geometry.setIndex(new BufferAttribute(indices, 1));
    const water = new Mesh(geometry, this.scope.own(openWaterMaterial({ variant: features.water, ripples, sky: lighting.sky, skyCube: lighting.skyCube, fog: lighting.fog, level, waves: edge === 'beach' ? 1 : 0.28, around, clear: true })));
    water.name = 'open-water';
    water.frustumCulled = false;
    water.renderOrder = 1;
    this.group.add(water);
  }
}
