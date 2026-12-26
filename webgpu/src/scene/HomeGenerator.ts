import { Box2, Box3, BufferAttribute, BufferGeometry, Color, DataUtils, Group, Mesh, Path, Shape, ShapeGeometry, Sphere, Vector2, Vector3, type Camera, type DataTexture, type EventDispatcher, type Material, type Scene, type WebGPURenderer } from 'three/webgpu';
import { cameraPosition, float, positionWorld, vec2, vec3 } from 'three/tsl';
import type { TierFeatures } from '../core/features';
import { candela, nits, POOL_LAMP } from '../core/photometry';
import { EYE_SECONDS, type RoomLight } from '../core/ExposureController';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { DETAIL_LAYER, FLOOR_LAYER } from '../rendering/layers';
import { windowFilm } from '../rendering/toneMapping';
import { hangPanes } from '../rendering/tsl/panes';
import { Sight, ZonedMesh } from '../rendering/ZonedMesh';
import type { F, V2, V3 } from '../rendering/materials/patterns';
import type { ProbeManager } from '../rendering/pipeline/ProbeManager';
import { lookingGlasses, type Flat } from '../rendering/tsl/planarReflection';
import { createRippleTexture, poolWaterMaterial } from '../rendering/tsl/waterNode';
import { DOWNLIGHT_LUMENS, LAMPS_PER_ZONE, OPEN_SKY, type ZoneLamp } from '../rendering/tsl/zoneLighting';
import { FoliageImpostorSystem, type ImpostorAtlas } from './FoliageImpostorSystem';
import type { LightField } from '../light/LightField';
import { directionTexture, HomeMaterials, lightTexture, mixLight, occlusionTexture, warmColor, type PoolLight } from './HomeMaterials';
import { openWaterView } from './landscape/around';
import { Landscape } from './landscape/Landscape';
import { OpenHome, type HomeView } from './OpenHome';
import { Pit } from './Pit';
import { lampsByDay } from './lamplit';
import { Life, spinning, swings, weathersides, type Spot } from './living/Life';
import type { ModelBatch } from './models/load';
import { modelLights, modelMaterial } from './models/modelMaterial';
import { Rolling } from './Rolling';
import type { HomePlan, Luminaire, PackedBatch, PlanRoom, WaterPlan } from './plan';
import { findPortals, Lookout } from './portals';
import { luminance, type Rgb } from './atmosphere';
import type { SkyAndLightingSystem } from './SkyAndLightingSystem';
import { RoomWhite, roomPaint } from './RoomWhite';
import { Contacts } from './Contacts';
import { RoomAir } from './RoomAir';
import { Sunbeams } from './Sunbeams';
import { builtInto } from './groundNormal';
import { createGround } from './terrain';

const WARM = 2700, FIRE = 1900;
/** Stops by which rooms of an opened home are drawn darker than from inside: from above one sees mostly pale walls and floors, which would lose their shades beside a sunlit garden. */
const SHOWN_DARKER = 0.45;
/** Turns the luminance around a viewer into the illuminance an incident meter would need to give the same exposure, a stop and a half brighter, as rooms are photographed. */
const LUX_PER_NIT = 5.2;
const FLAME = warmColor(FIRE).toArray() as unknown as Rgb;
/** The level of everything outdoors. */
const OUTSIDE = -1;
/** Names of materials on the land and when they are drawn: late, since what stands on it hides much of it. Plants themselves come right after the home. */
const LAND_ORDER: readonly (readonly [name: string, order: number])[] = [['plants.impostors', 6], ['plants', 0], ['grass.lawn', 4], ['grass', 3], ['', 5]];

/** Joins lamps that stand closest together until at most `limit` are left; the light they give stays the same. */
export function mergeLamps(lamps: readonly Luminaire[], limit: number): Luminaire[] {
  const groups = lamps.map((lamp) => ({ ...lamp }));
  while (groups.length > Math.max(1, limit)) {
    let best = [0, 1], nearest = Infinity;
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) {
      const p = groups[i]!.position, q = groups[j]!.position, d = Math.hypot(p[0] - q[0], p[2] - q[2]) + (groups[i]!.lumens + groups[j]!.lumens) * 1e-4;
      if (d < nearest) { nearest = d; best = [i, j]; }
    }
    const a = groups[best[0]!]!, b = groups[best[1]!]!, lumens = a.lumens + b.lumens, k = b.lumens / lumens;
    a.position = [a.position[0] + (b.position[0] - a.position[0]) * k, Math.max(a.position[1], b.position[1]), a.position[2] + (b.position[2] - a.position[2]) * k];
    a.lumens = lumens;
    groups.splice(best[1]!, 1);
  }
  return groups;
}

/** Every light a home's surfaces are lit by, with at most `limit` downlights and half as many other lamps in a room. */
export function zoneLamps(plan: HomePlan, limit: number): ZoneLamp[] {
  const index = new Map(plan.rooms.map((room, i) => [room.id, i])), at = (zone: string): number => index.get(zone) ?? OPEN_SKY, warm = warmColor(WARM), fire = warmColor(FIRE), lamps: ZoneLamp[] = [];
  const add = (zone: string, kind: ZoneLamp['kind'], position: ZoneLamp['position'], color: Color, level: number, reach: number, direction: ZoneLamp['direction'] = [0, -1, 0]): void => {
    lamps.push({ zone: at(zone), kind, position, color: color.clone().multiplyScalar(level), direction, reach });
  };
  for (const zone of new Set(plan.luminaires.map((l) => l.zone))) {
    const of = (kind: Luminaire['kind']): Luminaire[] => plan.luminaires.filter((l) => l.zone === zone && l.kind === kind);
    // Fires first: the row of a zone has room for a dozen.
    for (const lamp of of('fire')) add(zone, 'fire', lamp.position, fire, candela(lamp.lumens / Math.PI), 8, lamp.facing);
    for (const lamp of mergeLamps(of('downlight'), limit)) add(zone, 'down', lamp.position, warm, candela(lamp.lumens / DOWNLIGHT_LUMENS), 9, lamp.facing);
    // A dome sends all its light one way.
    const round = [...of('pendant'), ...of('shade'), ...of('dome').map((lamp) => ({ ...lamp, lumens: lamp.lumens * 2 }))];
    for (const lamp of mergeLamps(round, Math.ceil(limit / 2))) add(zone, 'round', lamp.position, warm, candela(lamp.lumens / (4 * Math.PI)), 6);
  }
  // Light that rooms spill through their glass onto the ground outside.
  const outdoors = new Set(plan.rooms.filter((r) => !r.indoor).map((r) => r.id));
  for (const yard of outdoors) {
    const doors = plan.openings.filter((o) => o.rooms.includes(yard) && !o.rooms.every((id) => outdoors.has(id))).sort((p, q) => q.halfWidth - p.halfWidth).slice(0, Math.ceil(limit / 2));
    for (const { rooms, center, normal, halfWidth } of doors) {
      const room = rooms[0] === yard ? rooms[1] : rooms[0], sign = rooms[1] === yard ? 1 : -1, lumens = plan.luminaires.filter((l) => l.zone === room && l.kind !== 'fire').reduce((sum, l) => sum + l.lumens, 0);
      add(yard, 'round', [center[0] - normal[0] * sign * 0.4, center[1] + 0.8, center[2] - normal[2] * sign * 0.4], warm, candela(lumens * 0.18 * Math.min(1, halfWidth / 1.5) / (2 * Math.PI)), 11);
    }
  }
  for (const water of plan.waters) if (water.lights.length > 0) {
    const lights = water.lights.map((position): Luminaire => ({ zone: water.zone, kind: 'pendant', position, lumens: POOL_LAMP.lumens, facing: [0, 1, 0] }));
    for (const lamp of mergeLamps(lights, Math.max(1, Math.min(3, limit - 1)))) add(water.zone, 'round', lamp.position, new Color(...POOL_LAMP.color), candela(lamp.lumens / (4 * Math.PI)), 7);
  }
  return lamps.filter((lamp, i) => lamps.slice(0, i).filter((other) => other.zone === lamp.zone).length < LAMPS_PER_ZONE);
}

/** Metres from which an opening makes one space of two rooms, and the wall that is left between them is no more than a post. */
const WIDE_OPEN = 2;

/** The space each room is part of, by the index of one of its rooms: rooms that flow into each other are one. */
export function spacesOf({ rooms, openings }: Pick<HomePlan, 'rooms' | 'openings'>): number[] {
  const index = new Map(rooms.map((room, i) => [room.id, i])), spaces = rooms.map((_, i) => i);
  for (const { rooms: ends, halfWidth } of openings) {
    const [a, b] = ends.map((id) => index.get(id) ?? -1) as [number, number];
    if (halfWidth * 2 < WIDE_OPEN || !rooms[a]?.indoor || !rooms[b]?.indoor) continue;
    const [kept, gone] = [spaces[a]!, spaces[b]!];
    spaces.forEach((space, i) => { if (space === gone) spaces[i] = kept; });
  }
  return spaces;
}

/** Steady noise from the clock alone, so both eyes and every device see the same flame. */
export const flicker = (t: number): number => 0.86 + 0.09 * Math.sin(t * 9.1 + 1.3 * Math.sin(t * 3.7)) + 0.05 * Math.sin(t * 15.7 + 1.1 * Math.sin(t * 2.3));

/** The middle of the pool's near end, where its light lands on the soffit. */
function poolLight(plan: HomePlan): (PoolLight & { zone: string }) | undefined {
  const pool = plan.waters.find((w) => w.kind === 'pool');
  if (!pool) return undefined;
  const xs = pool.outline.map((p) => p[0]), zs = pool.outline.map((p) => p[1]);
  return { zone: pool.zone, surface: pool.surface, reach: 9, center: [(Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...zs) * 0.75 + Math.max(...zs) * 0.25] };
}

/** Four half floats per vertex, in the memory they are mixed in. Browsers that do not know half floats yet get a copy in whole ones. */
function halfFloats(data: Uint16Array<ArrayBuffer>): { attribute: BufferAttribute; send(): void } {
  if (typeof Float16Array !== 'undefined') {
    const attribute = new BufferAttribute(new Float16Array(data.buffer, data.byteOffset, data.length) as unknown as Float32Array, 4);
    return { attribute, send: () => { attribute.needsUpdate = true; } };
  }
  const whole = new Float32Array(data.length), attribute = new BufferAttribute(whole, 4), copy = (): void => { for (let i = 0; i < data.length; i++) whole[i] = DataUtils.fromHalfFloat(data[i]!); };
  copy();
  return { attribute, send: () => { copy(); attribute.needsUpdate = true; } };
}

/** The renderer keeps a record and its buffers for everything it has drawn until the material goes, and these materials outlive the home. */
const forget = (group: Group): void => group.traverse((object) => (object as unknown as EventDispatcher<{ dispose: object }>).dispatchEvent({ type: 'dispose' }));

/** A built home: meshes, water, land and plants. Disposing it releases everything it created; the materials stay for the next one. */
export class Home implements Disposable {
  readonly group = new Group();
  readonly bounds: Box3;
  readonly probes: ProbeManager;
  readonly ground: (x: number, z: number) => number;
  /** The land and everything that grows on it. */
  readonly landscape = new Group();
  foliage: FoliageImpostorSystem | null = null;
  private readonly scope = new ResourceScope();
  private readonly pool: ReturnType<typeof poolLight>;
  private air: RoomAir | null = null;
  /** Whether sparks or dust move in the room. Leaves outside are seen through a window, which counts by itself. */
  get airMoving(): boolean { return this.air?.inside ?? false; }
  /** The light on open ground as it is shown from here. */
  private readonly daylit = new Color();
  private life: Life | null = null;
  /** What lives in the home has come to rest, see `asleep`. */
  get resting(): boolean { return this.life?.resting ?? true; }
  /** It rains, but the home does not show it yet. */
  get gathering(): boolean { return this.life?.gathering ?? false; }
  /** Nobody has touched a phone for a while: all that lives comes to rest, so that the picture may stay as it is. */
  asleep = false;
  /** Where in a room something moves, and from how near one sees it. */
  get spots(): readonly Spot[] { return this.life?.spots ?? []; }
  private beams: Sunbeams | null = null;
  private contacts: Contacts | null = null;
  /** Sends the light computed beforehand again, after it has been mixed anew. */
  private readonly resend: (() => void)[] = [];
  private readonly solid: { mesh: Mesh; level: number; floor: boolean }[] = [];
  private readonly built: { mesh: Mesh; batch: PackedBatch }[] = [];
  private readonly waters: { object: Mesh; at: Vector3 }[] = [];
  private opening: OpenHome | null = null;
  /** What is cut out of the hill while the home is open, where it stands in one. */
  private pit: Pit | null = null;
  private land: Landscape | null = null;
  private sight: Sight | null = null;
  private rolling: Rolling | null = null;
  private unpacking = false;
  /** The cut that the sun's shadows were last drawn with. */
  private shaded = '';
  private readonly spaces: readonly number[];
  /** The share of each room's light that is shown, and where the viewer was then. */
  private readonly held: number[] = [];
  private readonly eye = new Vector3(Infinity);
  /** The floor of each room, as far as it is polished and mirrors truly. */
  private readonly floors: readonly (Flat | null)[];
  /** The buildings around the lot that throw no shadow. */
  private unbuilt = '';
  private now = 0;
  private storey: number | null = null;
  private white: RoomWhite | null = null;
  private paint: readonly Rgb[] = [];
  private revision = -1;
  private skies = -1;

  constructor(private readonly renderer: WebGPURenderer, private readonly scene: Scene, readonly plan: HomePlan, readonly features: TierFeatures, private readonly lighting: SkyAndLightingSystem, readonly materials: HomeMaterials, private readonly atlas: ImpostorAtlas, private readonly light: LightField | null = null, private readonly models: readonly ModelBatch[] = []) {
    this.group.name = `home:${plan.id}`;
    this.landscape.name = 'landscape';
    this.bounds = new Box3(new Vector3(...plan.bounds.min), new Vector3(...plan.bounds.max));
    this.ground = createGround(plan.ground);
    this.probes = materials.probes;
    this.pool = poolLight(plan);
    this.spaces = spacesOf(plan);
    this.floors = plan.rooms.map(({ box: { min: [x0, y, z0], max: [x1, , z1] } }, room) => (features.screenSpace?.floorReflection ? { kind: 'floor', normal: [0, 1, 0], at: y, room, corners: [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]] } : null));
  }

  /** Builds it, in steps for a page that wants to answer between them. It is in the scene after the last. */
  *raise(): Generator<void, void> {
    const { scene, plan, features, lighting, materials, atlas, light } = this;
    try {
      const { width, height, data } = plan.atlas, index = new Map(plan.rooms.map((room, i) => [room.id, i]));
      this.white = light && new RoomWhite(plan, light);
      this.paint = light ? [] : roomPaint(plan);
      materials.groundLight.load(light, this.ground, builtInto(plan.ground));
      materials.groundHeight.load(plan.bounds, this.ground);
      this.mix();
      const map = light && this.scope.own(lightTexture(light.map, light.width, light.height));
      if (map) this.resend.push(() => { map.needsUpdate = true; });
      yield;
      materials.load({ place: plan.id, occlusion: this.scope.own(occlusionTexture(data, width, height)), light: map && { map, bent: this.scope.own(directionTexture(light.bent, light.width, light.height)) }, finishes: new Set(plan.batches.flatMap((b) => b.finishes)), prints: plan.prints, pool: this.pool });
      const lamplit = lampsByDay(plan);
      // What open water mirrors is caught like a room, as one zone more.
      const wide = openWaterView(plan.ground), around = plan.rooms.length;
      materials.zones.load([...plan.rooms.map((r, i) => ({ min: r.box.min, max: r.box.max, capture: r.capture, indoor: r.indoor, lamplit: lamplit[i]! })), ...(wide ? [{ ...wide, indoor: false }] : [])],
        plan.openings.map(({ rooms, center, normal, halfWidth }) => { const zones = rooms.map((id) => index.get(id)!) as [number, number]; return { zones, center, normal, halfWidth, halfHeight: center[1] - Math.max(...zones.map((zone) => plan.rooms[zone]!.box.min[1])) }; }), zoneLamps(plan, features.maxRoomLamps));
      const { white } = this;
      this.probes.known = white && ((zone) => white.light(zone));
      this.probes.paint = (zone) => this.paint[zone] ?? null;
      this.probes.load([...plan.rooms.map((r, zone) => ({ zone, indoor: r.indoor, capture: r.capture, box: r.box })), ...(wide ? [{ zone: around, indoor: false, capture: wide.capture, box: { min: wide.min, max: wide.max } }] : [])]);
      this.scope.defer(() => { this.probes.clear(); this.probes.known = null; materials.load({ occlusion: null }); materials.groundLight.load(null, this.ground); });
      yield;
      const gaps = findPortals(plan.rooms, [...plan.occluders, ...plan.screens ?? []]), sight = this.sight = new Sight([...plan.batches, ...this.models].flatMap((b) => b.ranges), { rooms: plan.rooms, gaps });
      plan.batches.forEach((batch, i) => { this.buildBatch(batch, sight, light?.vertices[i]); });
      this.buildModels(sight);
      if (plan.rolls) { this.rolling = new Rolling(plan.rolls, materials, features, this.scope); this.group.add(this.rolling.group); }
      const ripples = this.scope.own(createRippleTexture());
      const pools = plan.waters.flatMap((water) => this.buildWater(water, ripples, index.get(water.zone) ?? OPEN_SKY) ?? []);
      if (materials.mirror) this.scope.defer(materials.mirror.load([...lookingGlasses(plan.batches, plan.rooms), ...pools], new Lookout(gaps, plan.rooms)));
      const { sunlight, sunLux, library } = materials;
      yield;
      materials.winter?.load(plan.ground.kind === 'lot' ? plan.ground.winter : undefined);
      const land = this.land = this.scope.own(new Landscape({ renderer: this.renderer, winter: materials.winter, plan, features, ground: this.ground, middle: this.bounds.getCenter(new Vector3()), library, lighting, lights: sunlight, ripples, around: wide && materials.zones.probe(around) }));
      this.landscape.add(land.group);
      yield;
      this.foliage = this.scope.own(new FoliageImpostorSystem({ winter: materials.winter, plan, features, ground: this.ground, sky: lighting.sky, sunLux: sunLux as unknown as F, lights: sunlight, atlas, cutaway: materials.cutaway, hills: land.lie }));
      this.landscape.add(this.foliage.group);
      yield;
      materials.groundLight.shade(this.landscape);
      this.landscape.traverse((object) => { if (object instanceof Mesh && !(object.material as Material).transparent) object.renderOrder = LAND_ORDER.find(([name]) => (object.material as Material).name.startsWith(name))?.[1] ?? 0; });
      this.group.add(this.landscape);
      if (features.maxSunbeams > 0) {
        this.beams = this.scope.own(new Sunbeams(plan, features.maxSunbeams));
        this.probes.excluded.add(this.beams.mesh);
        this.group.add(this.beams.mesh);
        this.air = this.scope.own(new RoomAir(plan, this.ground, features.maxSunbeams, features.living > 0, features.screenSpace?.temporalAntialiasing ?? false));
        this.probes.excluded.add(this.air.mesh);
        this.group.add(this.air.mesh);
      }
      if (features.living > 0) {
        const life = this.life = new Life(plan, this.ground, lighting, this.built.slice(0, plan.batches.length).map(({ mesh }) => mesh), this.group, features.living as 1 | 2, features.screenSpace?.temporalAntialiasing ?? false);
        this.scope.defer(() => { life.dispose(); });
        for (const mesh of life.meshes) this.probes.excluded.add(mesh);
      }
      if (!features.ambientOcclusion) {
        this.contacts = this.scope.own(new Contacts(plan));
        this.group.add(this.contacts.mesh);
      }
      scene.add(this.group);
      this.scope.defer(() => { scene.remove(this.group); forget(this.group); this.group.clear(); });
      this.group.updateMatrixWorld(true);
      this.update(0);
    } catch (error) {
      this.scope.dispose();
      throw error;
    }
  }

  /** Resolves when everything that is worked out beside the page has arrived. A probe captured earlier lacks the pictures on the walls. */
  get ready(): Promise<void> { return this.materials.painted; }

  /** Where shadows are drawn sharp. Trees that stand toward the sun still cast into it; the shade around the home is the wide map's. */
  get shadowBounds(): Box3 { return this.bounds.clone(); }

  /** Shows the home and its lot by themselves, as a model in someone's own room, or with everything around them again. */
  alone(on: boolean): void {
    if (this.sight) this.sight.alone = on;
    if (this.opening) this.opening.alone = on;
    this.land?.alone(on);
    this.foliage?.alone(on);
  }

  /** Shows the parcel at the door and the box beside the Core, as on the day it came, or what stands there since. Returns whether that changed anything. */
  unpack(on: boolean): boolean {
    if (this.unpacking === on) return false;
    this.unpacking = on;
    if (this.sight) this.sight.unpacking = on;
    if (this.opening) this.opening.unpacking = on;
    this.lighting.invalidateShadow();
    return true;
  }

  /** Whose picture the buildings around the lot keep clear while the home is open. */
  set camera(camera: Camera | null) { this.watched = camera; if (this.opening) this.opening.camera = camera; }
  private watched: Camera | null = null;

  /** The home taken apart, once it has been. */
  get opened(): OpenHome | null { return this.opening?.opened ? this.opening : null; }

  /** Opens the home, or with `whole` closes it. It moves with every `update`; `atOnce` skips that, for a viewer at `eye`. */
  open(view: HomeView, atOnce = false, eye: Vector3 | null = null): void {
    if (!this.opening) {
      if (view.mode === 'whole') return;
      const { plan, built, materials, waters } = this;
      this.opening = this.scope.own(new OpenHome(plan, built, materials, waters));
      this.opening.alone = this.sight?.alone ?? false;
      this.opening.unpacking = this.unpacking;
      this.opening.camera = this.watched;
      this.probes.excluded.add(this.opening.group);
      this.group.add(this.opening.group);
      const { earth } = this.opening;
      if (earth && this.land) {
        this.pit = this.scope.own(new Pit(earth, this.land.group, { library: materials.library, lights: materials.sunlight }));
        this.landscape.add(this.pit.group);
        if (this.foliage) this.pit.mow(this.foliage.group);
      }
      this.group.updateMatrixWorld(true);
    }
    this.opening.show(view, atOnce, eye);
    if (atOnce) { this.opening.update(0, eye, true); this.digHill(); this.shadeCut(); this.foliage?.update(eye, this.opened, 0, true); }
    // Shaders are built beforehand for what is visible, and in the frames of an open home these are not.
    if (this.beams) this.beams.mesh.visible = !this.opened;
    if (this.contacts) this.contacts.mesh.visible = !this.opened;
  }

  /** `toward` is where the viewer looks, for the camera to be set for that part of a room; in a headset, where both eyes and a turning head must see one brightness, it stays out. */
  update(elapsed: number, viewer?: Vector3, toward?: Vector3 | null): void {
    const { lighting, materials } = this, passed = elapsed - this.now;
    this.now = elapsed;
    lighting.opened = this.opened !== null;
    this.land?.update(this.air?.still ? 0 : elapsed);
    if (this.revision !== lighting.revision) { this.revision = lighting.revision; this.placeBeams(); }
    // Everything the hour changes in a room changes together, and before its light is measured.
    const relit = this.skies !== lighting.skies;
    if (relit) { this.mix(); this.probes.relight(); }
    if (this.opening?.opened) {
      this.opening.update(passed, viewer ?? null);
      this.digHill();
      this.shadeCut();
      materials.cutaway.exposure.value = lighting.exposure.ev100;
      const { balance } = lighting.exposure;
      this.plan.rooms.forEach((room, i) => {
        const light = room.indoor && this.lightIn(i);
        if (!light) return;
        const { ev, balance: own } = lighting.exposure.settingsFor(light);
        materials.zones.meter(i, [own[0] / balance[0], own[1] / balance[1], own[2] / balance[2]], ev + SHOWN_DARKER);
      });
    }
    if (this.rolling) { this.rolling.group.visible = !this.opened; this.rolling.update(elapsed); }
    if (this.beams) { this.beams.mesh.visible = !this.opened; this.beams.expose(lighting.exposure.exposure); }
    if (this.contacts) this.contacts.mesh.visible = !this.opened;
    if (viewer) {
      this.air?.update(elapsed, viewer, lighting.sky.sunDirection.value, lighting.exposure.exposure, this.beams?.lit ?? [], !!this.opened, this.daylit.copy(lighting.ambience.outdoor).multiplyScalar(windowFilm.value), lighting.rain);
      this.life?.update({ elapsed, viewer, exposure: lighting.exposure.exposure, opened: this.opened !== null, reduced: this.air?.still ?? false, asleep: this.asleep });
      this.foliage?.update(viewer, this.opened, passed);
      const room = this.roomAt(viewer);
      materials.mirror?.place(room ? this.floors[this.plan.rooms.indexOf(room)]! : null, { closed: !this.opened, inside: room !== null });
      this.arrange(room?.level ?? OUTSIDE);
      materials.zones.viewer.value = room ? this.plan.rooms.indexOf(room) : OPEN_SKY;
      const light = room && this.lightIn(this.plan.rooms.indexOf(room), viewer, toward);
      if (light) lighting.exposure.setRoom(light, relit);
      else if (!room) lighting.exposure.setRoom(null);
      this.holdBack(room && !this.opened ? this.spaces[this.plan.rooms.indexOf(room)]! : null, viewer, toward ?? null, passed);
    }
    materials.zones.fireLevel.value = flicker(elapsed) * (0.35 + 0.65 * lighting.lampLevel.value);
    materials.sunLux.value = lighting.sun.intensity;
  }

  dispose(): void { this.scope.dispose(); }

  /** Takes the earth away before the rooms of an open home, as far as it is open by now. */
  private digHill(): void {
    const { pit, opening, opened } = this;
    if (!pit || !opening) return;
    // The land gets materials of its own for that, and those have to know the light around the home as well.
    if (pit.show(opened ? opening.opening : null, opening.dug)) this.materials.groundLight.shade(this.landscape);
  }

  /** The sun falls into the side a plane has opened, and where a building has made way, so its shadows are drawn anew when one of them has moved. */
  private shadeCut(): void {
    const { plane: { value: plane }, cutting: { value: cutting } } = this.materials.cutaway, now = cutting > 0 ? `${plane.x} ${plane.y} ${plane.z} ${plane.w.toFixed(3)}` : '', gone = this.opened?.cleared.join() ?? '';
    if (now === this.shaded && gone === this.unbuilt) return;
    if (gone !== this.unbuilt) this.materials.groundLight.clear((this.opened?.cleared ?? []).map((i) => this.plan.neighbours![i]!));
    this.lighting.invalidateShadow(gone !== this.unbuilt);
    this.shaded = now;
    this.unbuilt = gone;
  }

  /** The light measured in a room, once it has been: in all of it, or where a viewer in it stands and looks. */
  private lightIn(room: number, eye: Vector3 | null = null, toward: Vector3 | null = null): RoomLight | null {
    const reading = this.probes.reading(room, eye?.toArray(), toward?.toArray());
    if (!reading) return null;
    const paint = this.paint[room], seen = paint ? reading.color.map((c, k) => c / paint[k]!) as unknown as Rgb : reading.color;
    return { lux: reading.level / nits(1) * LUX_PER_NIT, color: this.white?.of(room) ?? seen };
  }

  /** Holds back what lies behind the doorways of the `space` the viewer is in, each space as a whole, so that its floors and ceilings run on evenly. */
  private holdBack(space: number | null, eye: Vector3, toward: Vector3 | null, passed: number): void {
    const { plan: { rooms }, spaces, held, probes, lighting: { exposure }, materials: { zones } } = this, levels = new Map<number, number>(), jumped = this.eye.distanceToSquared(eye) > 1;
    this.eye.copy(eye);
    rooms.forEach(({ indoor }, i) => {
      const at = spaces[i]!;
      if (indoor && space !== null && at !== space) levels.set(at, Math.max(levels.get(at) ?? 0, probes.reading(i, eye.toArray(), toward?.toArray())?.level ?? 0));
    });
    rooms.forEach(({ indoor }, i) => {
      if (!indoor) return;
      const share = exposure.heldBack((levels.get(spaces[i]!) ?? 0) / nits(1) * LUX_PER_NIT), before = held[i] ?? share;
      // Whoever comes in sees the room open up no faster than the eye gets used to it.
      zones.hold(i, held[i] = jumped || share <= before ? share : before * (share / before) ** (1 - Math.exp(-passed / EYE_SECONDS)));
    });
  }

  /** What stands nearest is drawn first, so that nothing behind it is shaded: the storey the viewer is on, the rest of the home, then plants, the land and the sky. */
  private arrange(storey: number): void {
    if (this.storey === storey) return;
    this.storey = storey;
    for (const { mesh, level, floor } of this.solid) mesh.renderOrder = level === storey ? (floor ? -3 : -4) : level === OUTSIDE || storey === OUTSIDE ? -2 : -1;
  }

  /** Works out the light on file for the hour, the sky and the lamps of this moment. */
  private mix(): void {
    const { light, lighting: { daylight, skies } } = this;
    this.skies = skies;
    if (!light) return;
    mixLight(light, this.plan.atlas.slots, daylight);
    this.white?.measure();
    this.materials.groundLight.mixed(daylight.sky, FLAME);
    this.materials.skyLux.value = Math.max(luminance(daylight.sky), 1e-3);
    for (const send of this.resend) send();
  }

  /** Light standing in the rooms. While the sun is low, the pipeline of tier 2 draws real shafts from the shadow map instead. */
  private placeBeams(): void {
    const { sun, sunPosition } = this.lighting, low = sunPosition.elevation * 57.3 < 16;
    this.beams?.update(this.lighting.sky.sunDirection.value, sun.color, sunPosition.elevation > 0 && !(low && this.features.screenSpace?.godrays) ? sun.intensity : 0);
  }

  /** The room the viewer is in, or in whose doorway they stand; null outdoors. */
  private roomAt({ x, y, z }: Vector3): PlanRoom | null {
    let best: PlanRoom | null = null, nearest = 0.45;
    for (const room of this.plan.rooms) {
      const { min, max } = room.box;
      if (!room.indoor || y < min[1] - 0.2 || y > max[1] + 0.6) continue;
      const away = Math.max(min[0] - x, x - max[0], min[2] - z, z - max[2], 0);
      // Rooms within rooms, such as an alcove: the smaller one counts.
      if (away < nearest || (best && away === nearest && max[0] - min[0] < best.box.max[0] - best.box.min[0])) { best = room; nearest = away; }
    }
    return best;
  }

  private buildBatch(batch: PackedBatch, sight: Sight, light?: Uint16Array<ArrayBuffer>): void {
    const geometry = this.scope.own(new BufferGeometry()), { kind, level, bounds } = batch;
    geometry.setAttribute('position', new BufferAttribute(batch.positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(batch.normals, 4, true));
    geometry.setAttribute('uv', new BufferAttribute(kind === 'glass' ? hangPanes(batch) : batch.uvs, 2));
    geometry.setAttribute('uv1', new BufferAttribute(batch.occlusion, 2, true));
    geometry.setAttribute('paint', new BufferAttribute(batch.tints, 4, true));
    if (light) {
      const { attribute, send } = halfFloats(light);
      geometry.setAttribute('light', attribute);
      this.resend.push(send);
    }
    geometry.setIndex(new BufferAttribute(batch.indices, 1));
    geometry.boundingBox = new Box3(new Vector3(...bounds.min), new Vector3(...bounds.max));
    geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new Sphere());
    if (this.features.living > 0 && kind === 'glass') geometry.setAttribute('weatherside', weathersides(this.plan, batch));
    const sway = this.features.living > 0 && kind === 'thin' ? swings(this.plan, this.plan.batches.indexOf(batch), batch.positions.length / 3, batch.positions) : null;
    if (sway) geometry.setAttribute('sway', sway);
    const spins = this.features.living > 0 && this.features.screenSpace?.temporalAntialiasing && kind === 'surface' ? spinning(this.plan, this.plan.batches.indexOf(batch), batch.positions.length / 3) : null;
    if (spins) geometry.setAttribute('spins', spins);
    const mesh = new ZonedMesh(geometry, this.materials.get(kind, batch.shimmer, false, sway ? 'sways' : spins ? 'spins' : null), batch.ranges, sight);
    mesh.name = `${level}/${kind}`;
    mesh.castShadow = batch.castShadow && (kind === 'surface' || kind === 'thin' || kind === 'shade');
    mesh.receiveShadow = !['glass', 'frosted', 'mist', 'lens', 'flame', 'milky'].includes(kind);
    mesh.userData.batch = { level, kind };
    if (kind === 'glass' || kind === 'frosted' || kind === 'mist') mesh.renderOrder = 2;
    else if (kind === 'flame') mesh.renderOrder = 1;
    else this.solid.push({ mesh, level, floor: kind === 'floor' });
    if (kind === 'floor') mesh.layers.set(FLOOR_LAYER);
    if (batch.small || kind === 'led' || kind === 'lens') mesh.layers.set(DETAIL_LAYER);
    // Where lamps light the room while it is drawn, a probe that caught them as well would count each twice and streak it across the walls.
    if (kind === 'lens' && !light) this.probes.excluded.add(mesh);
    this.group.add(mesh);
    this.built.push({ mesh, batch });
  }

  /** What the home's file brought along. It is drawn, opened and cut as everything else, in materials of its own. */
  private buildModels(sight: Sight): void {
    const { materials, features, models, scope } = this, made = new Map<Material, [Material, Material]>();
    if (models.length === 0) return;
    const [closed, open] = [modelLights(materials, false), modelLights(materials, true)];
    for (const batch of models) {
      const { source, level, small, castShadow, bounds, positions, normals, uvs, second, colors, tints, indices, ranges } = batch, geometry = scope.own(new BufferGeometry());
      const own = made.get(source) ?? [scope.own(modelMaterial(source, materials, features, closed, false)), scope.own(modelMaterial(source, materials, features, open, true))];
      made.set(source, own);
      geometry.setAttribute('position', new BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new BufferAttribute(normals, 4, true));
      geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
      geometry.setAttribute('paint', new BufferAttribute(tints, 4, true));
      if (second) geometry.setAttribute('uv1', new BufferAttribute(second, 2));
      if (colors) geometry.setAttribute('color', new BufferAttribute(colors, 3));
      geometry.setIndex(new BufferAttribute(indices, 1));
      geometry.boundingBox = new Box3(new Vector3(...bounds.min), new Vector3(...bounds.max));
      geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new Sphere());
      const mesh = new ZonedMesh(geometry, own[0], ranges, sight);
      mesh.name = `model:${source.name}`;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      mesh.userData.batch = { level, kind: 'surface' };
      mesh.userData.opens = own[1];
      if (own[0].transparent) mesh.renderOrder = 2; else this.solid.push({ mesh, level, floor: false });
      if (small) mesh.layers.set(DETAIL_LAYER);
      this.group.add(mesh);
      this.built.push({ mesh, batch });
    }
  }

  /** Returns the water that is worth a true mirror image. */
  private buildWater(plan: WaterPlan, ripples: DataTexture, zone: number): Flat | null {
    const outline = plan.outline.map(([x, z]) => new Vector2(x, -z)), over = plan.weir;
    // The sheet runs over the weir on an infinity edge.
    if (over) for (const p of outline) {
      const box = new Box2().setFromPoints(plan.outline.map(([x, z]) => new Vector2(x, -z)));
      if (over === 'S' && Math.abs(p.y - box.min.y) < 0.01) p.y -= 0.3; if (over === 'N' && Math.abs(p.y - box.max.y) < 0.01) p.y += 0.3;
      if (over === 'W' && Math.abs(p.x - box.min.x) < 0.01) p.x -= 0.3; if (over === 'E' && Math.abs(p.x - box.max.x) < 0.01) p.x += 0.3;
    }
    const shape = new Shape(outline);
    for (const hole of plan.holes ?? []) shape.holes.push(new Path(hole.map(([x, z]) => new Vector2(x, -z))));
    const geometry = this.scope.own(new ShapeGeometry(shape)), { mirror } = this.materials, hero = mirror && (plan.kind === 'pool' || plan.kind === 'pond') && plan === this.plan.waters.find((w) => w.kind === plan.kind);
    // While something else has the image, the garden's probe stands in for it.
    const court = this.materials.zones.probe(zone), away = positionWorld.sub(cameraPosition), still = court.radiance(vec3(away.x, away.y.abs(), away.z) as unknown as V3, float(0.05) as unknown as F).toVar() as unknown as V3;
    const planar = hero ? (offset: V2): V3 => mirror.water(offset.mul(vec2(0.35, 0.5)) as unknown as V2, still) : null;
    const material = this.scope.own(poolWaterMaterial({ variant: this.features.water, ripples, sky: this.lighting.sky, court, depth: plan.surface - plan.floor, lamps: (plan.lights.length > 0 ? this.lighting.lampLevel : float(0)) as unknown as F, pond: plan.kind === 'pond', planar, living: this.features.living > 0 }));
    const water = new Mesh(geometry, material);
    water.name = `water:${plan.kind}`;
    water.position.y = plan.surface;
    water.rotation.x = -Math.PI / 2;
    water.renderOrder = 1;
    this.group.add(water);
    const middle = (axis: 0 | 1): number => plan.outline.reduce((sum, p) => sum + p[axis], 0) / plan.outline.length;
    this.waters.push({ object: water, at: new Vector3(middle(0), plan.surface, middle(1)) });
    this.probes.excluded.add(water);
    if (!hero) return null;
    const { min, max } = new Box2().setFromPoints(outline), y = plan.surface;
    return { kind: 'water', normal: [0, 1, 0], at: y, room: this.plan.rooms.length, surface: water, corners: [[min.x, y, -min.y], [max.x, y, -min.y], [max.x, y, -max.y], [min.x, y, -max.y]] };
  }
}

/** Builds homes from specs, and replaces the previous one each time. */
export class HomeGenerator implements Disposable {
  private home: Home | null = null;
  private materials: { key: string; set: HomeMaterials } | null = null;

  constructor(private readonly renderer: WebGPURenderer, private readonly scene: Scene, private readonly lighting: SkyAndLightingSystem, private readonly atlas: ImpostorAtlas) {}

  get current(): Home | null { return this.home; }

  /** Builds a home that is already planned. `light`: what was computed for this very plan beforehand; without it the light is worked out while drawing. */
  show(plan: HomePlan, features: TierFeatures, light: LightField | null = null, models: readonly ModelBatch[] = []): Home {
    const steps = this.steps(plan, features, light, models);
    let step = steps.next();
    while (!step.done) step = steps.next();
    return step.value;
  }

  /** The same in steps, for a page that wants to answer between them. */
  *steps(plan: HomePlan, features: TierFeatures, light: LightField | null = null, models: readonly ModelBatch[] = []): Generator<void, Home> {
    // Freed first: a headset cannot hold two homes at once.
    this.clear();
    const home = this.home = new Home(this.renderer, this.scene, plan, features, this.lighting, this.materialsFor(features, light !== null, plan.ground.kind === 'lot' && plan.ground.winter !== undefined), this.atlas, light, models);
    yield* home.raise();
    this.lighting.setShadowBounds(home.shadowBounds);
    return home;
  }

  clear(): void {
    this.home?.dispose();
    this.home = null;
  }

  dispose(): void {
    this.clear();
    this.materials?.set.dispose();
    this.materials = null;
  }

  /** The materials outlive homes, and are made again only for a tier that draws them differently. */
  private materialsFor(features: TierFeatures, baked: boolean, wintry: boolean): HomeMaterials {
    const { materialSize, parallaxSteps, parallaxFadeEnd, roomProbeSize, diffuseCones, planarReflection, screenSpace, living } = features, key = JSON.stringify([materialSize, parallaxSteps, parallaxFadeEnd, roomProbeSize, diffuseCones, planarReflection, screenSpace?.floorReflection ?? null, living > 0, baked, ...(wintry ? ['winter'] : [])]);
    if (this.materials?.key !== key) {
      this.materials?.set.dispose();
      this.materials = { key, set: new HomeMaterials(this.renderer, this.scene, features, this.lighting, baked, wintry) };
    }
    return this.materials.set;
  }
}
