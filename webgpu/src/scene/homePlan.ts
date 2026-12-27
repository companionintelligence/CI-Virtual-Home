import { beside, coastOf } from './coast/shape';
import { MeshBuilder, PART, fixedTo, type Aabb, type Zone } from './geometry/MeshBuilder';
import { OCCLUSION_DEFAULTS } from './geometry/occlusionBake';
import { buildBed, buildGardenWall, buildGround, buildPath, buildSteps, buildTerrace, wayOf } from './homes/build/grounds';
import { buildFireplace } from './homes/build/hearth';
import { buildCabinet } from './homes/build/joinery';
import { COURT, inside, NEAR, OUTSIDE, type Build } from './homes/build/kit';
import { between, outline, plantBed, plantOut, ribbon } from './homes/build/planting';
import { buildPool, poolReach } from './homes/build/pool';
import { buildBeam, buildPost, buildRoof } from './homes/build/roofs';
import { buildRoom } from './homes/build/rooms';
import { buildWall, findWalls } from './homes/build/walls';
import { floorAt, furnish } from './homes/furniture';
import { placeModel } from './models/placing';
import { hashOf } from './furniture/registry';
import { seeded } from './noise';
import { packBatches, PLAN_LIMITS, type HillsidePlan, type HomePlan, type PlanRoom } from './plan';
import { bottom, right, type HomeSpec, type Rect } from './schema/HomeSpec';
import { WALL_SIDE } from './walls';

export { COURT, OUTSIDE } from './homes/build/kit';
export { findWalls } from './homes/build/walls';

/** `quality` is 1 on a desktop; phones and headsets get fewer facets on round things. */
export function planHome(spec: HomeSpec, texelsPerMetre: number = OCCLUSION_DEFAULTS.texelsPerMetre, quality = 1, extend?: (h: Build, ground: HillsidePlan, bounds: Aabb) => void): HomePlan {
  const b = new MeshBuilder(quality), ceiling = spec.ceilingHeight, court = courtOf(spec), ground = landOf(spec), pool = spec.pool, reach = pool ? poolReach(pool.rect, pool.infinityEdge) : null;
  const outdoorZone = (x: number, z: number): Zone => (court.some((r) => inside(r, x, z, 0.3)) || (reach !== null && inside(reach, x, z, 0.3)) ? COURT : OUTSIDE);
  const h: Build = {
    spec, b, luminaires: [], glazing: [], openings: [], items: [], walkable: spec.rooms.map((r) => ({ rect: r.rect, y: 0 })), plants: [], grass: [], outdoorZone,
    zoneAt: (x, z) => spec.rooms.find((r) => inside(r.rect, x, z))?.id ?? outdoorZone(x, z), random: (name) => seeded(hashOf(`${spec.id}:${spec.seed}:${name}`)), ground: coastOf(ground).ground,
  };
  b.part = PART.wall;
  for (const wall of findWalls(spec.rooms)) buildWall(h, wall);
  for (const room of spec.rooms) buildRoom(h, room);
  b.part = PART.lid;
  for (const roof of spec.roofs) buildRoof(h, roof);
  for (const beam of spec.beams) { b.part = beam.top > 0 ? PART.lid : PART.loose; buildBeam(h, beam); }
  b.part = PART.wall;
  for (const post of spec.posts) buildPost(h, post);
  b.part = PART.loose;
  for (const terrace of spec.terraces) buildTerrace(h, terrace);
  const water = pool ? buildPool(h, pool) : null;
  for (const place of spec.grounds) buildGround(h, place);
  for (const flight of spec.steps) buildSteps(h, flight);
  for (const path of spec.paths) buildPath(h, path);
  for (const wall of spec.walls) buildGardenWall(h, wall);
  for (const bed of spec.beds) { buildBed(h, bed); plantBed(h, bed.rect, bed.y, bed.plants); }
  for (const cabinet of spec.cabinetry) buildCabinet(h, cabinet);
  for (const fire of spec.fireplaces) { b.part = fixedTo(({ S: WALL_SIDE.south, E: WALL_SIDE.east, N: WALL_SIDE.north, W: WALL_SIDE.west } as const)[fire.side]); buildFireplace(h, fire); }
  b.part = PART.loose;
  furnish(h);
  const aloft = spec.rooms.filter((r) => r.cantilever).map((r) => r.rect), built = [...spec.rooms.filter((r) => !r.cantilever), ...spec.terraces, ...spec.steps, ...spec.beds].map((o) => o.rect).concat(reach ?? []), roofed = spec.roofs.map(({ rect: r, overhang: o }) => ({ x: r.x - o.W, z: r.z - o.N, w: r.w + o.E + o.W, d: r.d + o.N + o.S }));
  // Under a wing that stands out over the hill things grow where there is room for them.
  const covers = (x: number, z: number): boolean => built.some((r) => inside(r, x, z, 0.25)) || ground.ways.some((w) => beside(w, x, z) < 0.1) || ([...roofed, ...aloft].some((r) => inside(r, x, z, 0.25)) && h.ground(x, z) > -1.25);
  plantOut(h, spec.planting, covers, [...[...built, ...roofed, ...aloft].map(outline), ...spec.paths.filter((p) => p.kind === 'gravel').map((p) => ribbon(wayOf(p)))], between(spec.viewpoint));

  const rooms: PlanRoom[] = spec.rooms.map(({ id, name, rect: r }) => ({ id, name, indoor: true, level: 0, box: { min: [r.x, 0, r.z], max: [right(r), ceiling, bottom(r)] }, capture: [r.x + r.w / 2, 1.55, r.z + r.d / 2] }));
  const yard = pool?.rect ?? court[0] ?? { x: -5, z: 5, w: 10, d: 10 }, facade = Math.min(...court.map((r) => r.z), yard.z);
  rooms.push({ id: COURT, name: 'Terrace', indoor: false, level: 0, box: { min: [-60, -12, facade], max: [60, 60, facade + 120] }, capture: [yard.x + yard.w / 2, 1.7, Math.max(facade + 1.5, yard.z - 0.6)] });
  const paved = [...spec.rooms, ...spec.terraces, ...spec.grounds].map((o) => o.rect), models = spec.models.map((model) => {
    const { at: [x, z], y = 0 } = model, zone = rooms.findIndex((r) => r.id === h.zoneAt(x, z));
    return placeModel(b, model, [x, (paved.some((r) => inside(r, x, z)) ? floorAt(h, { at: [x, z] }) : h.ground(x, z)) + y, z], zone < 0 ? PLAN_LIMITS.zones : zone);
  });
  const covered = [...built, ...roofed, ...aloft], bounds: Aabb = {
    min: [Math.min(...covered.map((r) => r.x)), Math.min(-1.2, ...spec.beds.map((o) => o.y - o.drop)), Math.min(...covered.map((r) => r.z))],
    max: [Math.max(...covered.map(right)), Math.max(...spec.roofs.map((r) => ceiling + 0.02 + r.raise + r.thickness)), Math.max(...covered.map(bottom))],
  };
  extend?.(h, ground, bounds);
  const storeys = [{ name: 'Ground floor', levels: [0], names: ['Ground floor'], floor: 0, ceiling, outline: spec.rooms.map((r) => r.rect) }];
  return {
    id: spec.id, name: spec.name, seed: spec.seed, ...packBatches(b, rooms, { texelsPerMetre, poolZones: water ? [water.zone] : [], luminaires: h.luminaires, storeys, lot: ground.plot }), storeys, rooms, openings: h.openings, luminaires: h.luminaires, glazing: h.glazing,
    colliders: b.colliders, occluders: b.occluders, walkable: h.walkable, waters: water ? [water] : [], plants: h.plants, grass: h.grass, ground, items: h.items, anchors: [], ...(models.length > 0 && { models }), bounds, viewpoint: spec.viewpoint, views: spec.views, ...(spec.landings && { landings: spec.landings }),
  };
}

/** The terraces around the pool, which share its light; without a pool, all of them. */
function courtOf({ terraces, pool }: HomeSpec): Rect[] {
  const all = terraces.map((t) => t.rect), near = pool ? all.filter((r) => r.x <= right(pool.rect) + NEAR && right(r) >= pool.rect.x - NEAR && r.z <= bottom(pool.rect) + NEAR && bottom(r) >= pool.rect.z - NEAR) : [];
  return near.length > 0 ? near : all;
}

/** Metres of the hill around all that was built on it that belong to the home. */
const AROUND = 2.5;

function landOf({ seed, terrain, rooms, terraces, pool, grounds, beds, steps, walls, paths }: HomeSpec): HillsidePlan {
  const under = (rect: Rect, y: number) => ({ rect, y }), grown = ({ x, z, w, d }: Rect, by: number): Rect => ({ x: x - by, z: z - by, w: w + 2 * by, d: d + 2 * by }), front = Math.max(...[...rooms, ...terraces].map((o) => bottom(o.rect)));
  const own = [...rooms, ...terraces, ...grounds, ...beds, ...steps, ...(pool ? [pool] : [])].map((o) => o.rect), x = Math.min(...own.map((r) => r.x)), z = Math.min(...own.map((r) => r.z));
  return {
    kind: 'hillside', seed, slope: terrain.slope, seaLevel: terrain.seaLevel, hills: terrain.hills, brow: terrain.brow ?? [[-60, front - 3], [60, front - 3]], coast: { shore: terrain.shore, capes: terrain.capes }, ways: paths.map(wayOf),
    plot: grown({ x, z, w: Math.max(...own.map(right)) - x, d: Math.max(...own.map(bottom)) - z }, AROUND),
    level: rooms.filter((r) => !r.cantilever).map((r) => r.rect), paved: [...terraces, ...beds, ...grounds].map((o) => under(o.rect, o.y)), pads: grounds.map(({ rect, y, soft }) => ({ rect: grown(rect, 0.6), y: y - 0.07, soft })),
    dug: [
      ...terraces.map((t) => under(t.rect, t.y - 0.5)), ...(pool ? [under(pool.rect, -pool.depth - 0.6)] : []), ...rooms.map((r) => under(r.rect, -0.6)), ...beds.map((o) => under(o.rect, o.y - 0.14)), ...steps.map((s) => under(s.rect, s.bottom - 0.2)),
      ...walls.map(({ from, to, base }) => under({ x: Math.min(from[0], to[0]) - 0.1, z: Math.min(from[1], to[1]) - 0.1, w: Math.abs(to[0] - from[0]) + 0.2, d: Math.abs(to[1] - from[1]) + 0.2 }, base + 0.02)),
    ],
  };
}
