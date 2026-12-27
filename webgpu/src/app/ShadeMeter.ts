import type { Color, PerspectiveCamera } from 'three/webgpu';
import { LIGHT_SCALE } from '../core/photometry';
import { madeUp, OPEN_SHADE } from '../core/shade';
import { facing, type Pose } from '../navigation/pose';
import type { Site } from '../navigation/Site';
import { speciesFor, speciesInfo } from '../scene/foliage/species';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan } from '../scene/plan';
import type { SkyAndLightingSystem } from '../scene/SkyAndLightingSystem';

/** The light outdoors: where the sun is, and its beam and the light of the sky on level ground, in lux. */
export interface Daylight { sun: Vec3; beam: number; sky: number }

/** The most a camera opens up for shade, in stops, so that white in the sun still has texture, and how far it goes along with what it measures. */
const MOST = 1.8, FOLLOWS = 0.75;
/** Where in the picture it measures, from -1 to 1 to the right and up: the part below the sky. What is near the middle counts most. */
const SPOTS = [0.3, -0.06, -0.4, -0.74].flatMap((up) => [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8].map((right) => ({ up, right, counts: Math.exp(-1.2 * (right ** 2 + (up + 0.15) ** 2)) })));
/** Ways to the sky, straight up and aslant to all sides, each with the share of its light that comes from around there. */
const SKYWARD: readonly (readonly [way: Vec3, share: number])[] = [[[0, 1, 0], 0.32], ...[1, 3, 5, 7].map((i) => [[0.78 * Math.sin(i * Math.PI / 4), 0.626, 0.78 * Math.cos(i * Math.PI / 4)], 0.17] as [Vec3, number])];
/** Share of the daylight that ground and walls throw even into a corner. */
const THROWN = 0.02;
const REACH = 60, OVERHEAD = 12, OFF = 0.06, CELL = 0.5;

/** The height of the land, worked out once for every cell of a grid: it is asked for along many rays, and is no cheap thing to know. */
export function remembered(ground: Site['ground'], cell: number): Site['ground'] {
  const known = new Map<number, number>();
  return (x, z) => {
    const i = Math.round(x / cell), k = Math.round(z / cell), key = (i + 32768) * 65536 + k + 32768;
    let y = known.get(key);
    if (y === undefined) known.set(key, y = ground(i * cell, k * cell));
    return y;
  };
}

/** Where a ray meets the home or the land; null in the sky. */
function met(site: Site, land: Site['ground'], eye: Vec3, d: Vec3): Vec3 | null {
  let far = site.space.raycast(eye, d, REACH)?.distance ?? Infinity;
  if (d[1] < -0.01) {
    // The land is a height for every place, so the ray's end is found by going to where it would be on level ground, a few times over.
    let t = 0;
    for (let i = 0; i < 5 && t < REACH; i++) t = Math.max(0, eye[1] - land(eye[0] + d[0] * t, eye[2] + d[2] * t)) / -d[1];
    far = Math.min(far, t);
  }
  far -= OFF;
  return far < REACH ? [eye[0] + d[0] * far, eye[1] + d[1] * far, eye[2] + d[2] * far] : null;
}

/** The crown of a tree: its middle, 1 / its radii, and how much of the light a metre of it takes, as an exponent. */
type Crown = readonly [x: number, y: number, z: number, wide: number, high: number, dense: number];

/** What keeps light from a place: the home and the trees around it. */
export class Shade {
  readonly land: Site['ground'];
  private readonly crowns: readonly Crown[];
  private readonly known = new Map<number, number>();

  constructor(readonly site: Site) {
    const { plants = [] } = site.plan as Partial<Pick<HomePlan, 'plants'>>, land = this.land = remembered(site.ground, 0.6);
    this.crowns = plants.flatMap(({ species: name, x, z, y, height, spread }) => {
      const species = speciesFor(name), info = species && speciesInfo(species), palm = species?.endsWith('palm');
      if (info?.kind !== 'tree') return [];
      const wide = info.spread * (spread ?? height / info.height) / 2;
      return [[x, (y ?? land(x, z)) + height * (palm ? 0.9 : species === 'old-oak' ? 0.73 : 0.62), z, 1 / wide, 1 / (height * (palm ? 0.14 : species === 'old-oak' ? 0.28 : 0.4)), (palm ? 0.55 : 0.95) / wide] as const];
    });
  }

  /** The share of light from one way that arrives at a place. */
  arrives(place: Vec3, way: Vec3, reach = REACH): number {
    if (this.site.space.raycast(place, way, reach) !== null) return 0;
    let passed = 0;
    for (const [x, y, z, wide, high, dense] of this.crowns) {
      const px = (place[0] - x) * wide, py = (place[1] - y) * high, pz = (place[2] - z) * wide, dx = way[0] * wide, dy = way[1] * high, dz = way[2] * wide;
      const a = dx * dx + dy * dy + dz * dz, b = px * dx + py * dy + pz * dz, square = b * b - a * (px * px + py * py + pz * pz - 1);
      if (square > 0) { const root = Math.sqrt(square); passed += Math.max(0, root - b) / a * dense - Math.max(0, -root - b) / a * dense; }
    }
    return Math.exp(-passed);
  }

  /** The share of the sky's light that arrives at a place. It changes slowly, so it is worked out once for every half metre. */
  open(place: Vec3): number {
    const [i, j, k] = place.map((v) => Math.round(v / CELL)) as [number, number, number], key = ((i + 4096) * 8192 + k + 4096) * 512 + j + 256;
    let share = this.known.get(key);
    if (share === undefined) this.known.set(key, share = SKYWARD.reduce((sum, [way, part]) => sum + part * this.arrives(place, way, OVERHEAD), 0));
    return share;
  }
}

/**
 * Stops to open up by because much of what the camera is turned to lies in the shade of the home and its trees, as anyone with a camera would. It is worked out from the
 * plan, never read back from a frame.
 */
export function shadeIn(site: Site, { x, y, z, yaw, pitch }: Readonly<Pose>, lens: { tan: number; aspect: number }, { sun, beam, sky }: Daylight, shade = new Shade(site)): number {
  if (sun[1] <= 0 || beam <= sky * 0.05) return 0;
  const eye: Vec3 = [x, y, z], full = sky + beam * 0.6;
  let seen = 0, all = 0, stops = 0;
  for (const { up, right, counts } of SPOTS) {
    const place = met(site, shade.land, eye, facing(yaw - Math.atan(right * lens.tan * lens.aspect), pitch + Math.atan(up * lens.tan)));
    if (!place) continue;
    seen++;
    all += counts;
    const direct = shade.arrives(place, sun), light = direct > 0.9 ? 1 : Math.min(1, (beam * 0.6 * direct + sky * shade.open(place)) / full + THROWN);
    stops -= counts * Math.log2(light * madeUp(light / OPEN_SHADE));
  }
  return seen < 4 ? 0 : Math.min(MOST, FOLLOWS * stops / all);
}

const luminance = ({ r, g, b }: Color): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Keeps the last measurement for as long as the view and the sun stay about where they were. */
export class ShadeMeter {
  private seen: { shade: Shade; revision: number; aspect: number; view: Pose } | null = null;
  private stops = 0;

  read(site: Site, view: Readonly<Pose>, { fov, aspect }: PerspectiveCamera, { sun, sunPosition, ambience, revision }: SkyAndLightingSystem): number {
    const { seen } = this;
    if (seen && seen.shade.site === site && seen.revision === revision && Math.abs(seen.aspect - aspect) < 0.05 && Math.hypot(seen.view.x - view.x, seen.view.y - view.y, seen.view.z - view.z) < 0.4 && Math.abs(Math.sin((seen.view.yaw - view.yaw) / 2)) < 0.06 && Math.abs(seen.view.pitch - view.pitch) < 0.1) return this.stops;
    const shade = seen?.shade.site === site ? seen.shade : new Shade(site);
    this.seen = { shade, revision, aspect, view: { ...view } };
    const [x, y, z] = sunPosition.direction, beam = sun.intensity * luminance(sun.color) / LIGHT_SCALE;
    this.stops = shadeIn(site, view, { tan: Math.tan(fov * Math.PI / 360), aspect }, { sun: [x, y, z], beam, sky: Math.max(0, luminance(ambience.outdoor) / LIGHT_SCALE - beam * Math.max(0, y)) }, shade);
    return this.stops;
  }
}
