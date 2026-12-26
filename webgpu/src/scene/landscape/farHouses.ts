import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshStandardNodeMaterial, type LightsNode, type Node } from 'three/webgpu';
import { attribute, cameraPosition, float, fract, length, max, mix, normalWorldGeometry, smoothstep, uv, vec3 } from 'three/tsl';
import { nits } from '../../core/photometry';
import type { ResourceScope } from '../../core/ResourceScope';
import type { WinterState } from '../../rendering/tsl/winterNode';
import type { Vec2, Vec3 } from '../geometry/MeshBuilder';
import type { Country } from './country';
import { FACE, facade, STRETCH, STRETCHES } from './farFacade';
import { drawnIn } from './farLand';
import type { F, V2, V3 } from './landNodes';
import type { LandLie } from './landLie';
import type { FarHouse } from './settlements';

type Rgb = readonly [number, number, number];
/** What walls and roofs are made of there: plaster, stone and brick under tile and slate. */
const WALLS: readonly Rgb[] = [[0.6, 0.56, 0.48], [0.5, 0.43, 0.335], [0.64, 0.61, 0.56], [0.39, 0.35, 0.29], [0.54, 0.42, 0.31], [0.3, 0.16, 0.115]], ROOFS: readonly Rgb[] = [[0.225, 0.098, 0.062], [0.262, 0.13, 0.082], [0.105, 0.106, 0.115], [0.18, 0.08, 0.053], [0.142, 0.124, 0.11]];
const TIMBER: Rgb = [0.18, 0.125, 0.082], STONE: Rgb = [0.45, 0.42, 0.36], DECK: Rgb = [0.27, 0.262, 0.25], BRICK: Rgb = [0.24, 0.13, 0.095];
/** Metres that walls reach into the ground, for it falls beside them, and how far eaves stand out. */
const FOOT = 3.5, EAVE = 0.45;
/** Metres under the eaves over which a wall lies in their shade, and what light is left at the top of it. */
const SHADED = 0.9, UNDER_EAVES = 0.5;
/** Metres from one window to the next and from one storey to the next, about, for each kind: a wall has a whole number of both. */
const BAYS: Readonly<Record<FarHouse['kind'], readonly [number, number]>> = { house: [2.7, 2.75], barn: [5, 6], church: [4.4, 9], tower: [6, 5], block: [3.1, 3] };
/** Metres of walls from which on a house is a block of flats, which is seen from everywhere and has a lift. */
const TALL = 9;
/** Share of the houses drawn in full, the nearest first, that have a chimney. */
const CHIMNEYS = 0.55;
/** Height of the eyes in the home, around which far land is drawn in. */
const EYE = 5;
/** How rough the glass of their windows is. */
const PANES = 0.16;

export interface FarHousesMesh { positions: Float32Array; normals: Float32Array; uvs: Float32Array; /** Color, and what a face is, see `FACE`. */ paints: Float32Array; /** Where its corners really are, seen from above, and how high. */ real: Float32Array; high: Float32Array; indices: Uint32Array }

/** All houses of a country as one mesh, each with four walls and a roof; the `fine` that lie nearest have the shade of their eaves and chimneys too. */
export function farHousesMesh({ settled: { houses }, base }: Pick<Country, 'settled' | 'base'>, fine: number): FarHousesMesh {
  const at: number[] = [], normals: number[] = [], uvs: number[] = [], paints: number[] = [], real: number[] = [], high: number[] = [], indices: number[] = [], eye = base + EYE;
  const build = ({ x, z, y, turn, w, d, h, roof, kind, tone }: FarHouse, i: number): void => {
    const c = Math.cos(turn), s = Math.sin(turn), pick = <T,>(list: readonly T[], by: number): T => list[Math.floor(((tone * by) % 1) * list.length)]!, wall = kind === 'barn' ? TIMBER : kind === 'church' || kind === 'tower' ? STONE : pick(WALLS, 7.3), top = kind === 'block' ? DECK : pick(ROOFS, 13.7), light = 0.86 + tone * 0.28;
    // Each house has a stretch of its own in the plane of windows, so that no two light the same.
    const own = (i % 97) * STRETCH * STRETCHES, spare = own + 4 * STRETCH;
    /** One face, by its corners in the axes of the house, going around it against the clock as seen from outside, each with its place in the plane of windows and what light is left there. */
    const face = (corners: readonly (readonly [...Vec3, number, number, number?])[], color: Rgb, what: number): void => {
      const first = at.length / 3, [p, q, r] = corners as unknown as [Vec3, Vec3, Vec3], less = (e: Vec3): Vec3 => [e[0] - p[0], e[1] - p[1], e[2] - p[2]], u = less(q), v = less(r), n: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
      for (const [a, b, e, across, up, left = 1] of corners) {
        const px = x + a * c - e * s, pz = z + a * s + e * c, bright = light * left;
        at.push(...drawnIn([px, y + b, pz], eye)); normals.push((n[0] * c - n[2] * s) / l, n[1] / l, (n[0] * s + n[2] * c) / l); real.push(px, pz); high.push(y + b);
        uvs.push(across, up); paints.push(color[0] * bright, color[1] * bright, color[2] * bright, what);
      }
      for (let k = 1; k + 1 < corners.length; k++) indices.push(first, first + k, first + k + 1);
    };
    const [bay, storey] = BAYS[kind], storeys = Math.max(1, Math.round(h / storey)), shows = kind === 'barn' ? FACE.barn : kind === 'tower' ? FACE.gable : kind === 'church' ? FACE.church : h > TALL ? FACE.block : FACE.house;
    /** A wall between two corners, the left one first as seen from outside, in the shade of the eaves or up to a gable `peak` metres high. */
    const side = (k: number, [ax, az]: Vec2, [bx, bz]: Vec2, eaves: boolean, peak = 0): void => {
      const long = Math.hypot(bx - ax, bz - az), bays = kind === 'barn' ? Math.max(1, Math.round(long / bay / 2 - 0.5) * 2 + 1) : Math.max(1, Math.round(long / bay)), from = own + k * STRETCH + STRETCH / 2 + (bays % 2) / 2;
      const corner = (t: number, b: number, left = 1): readonly [...Vec3, number, number, number] => [ax + (bx - ax) * t, b, az + (bz - az) * t, from + (t - 0.5) * bays, kind === 'tower' ? (b - h) / storey + 1.1 : b / h * storeys, left], shade = eaves ? h - Math.min(SHADED, h * 0.4) : h;
      face([corner(0, -FOOT), corner(1, -FOOT), corner(1, shade), corner(0, shade)], wall, shows);
      if (eaves) face([corner(0, shade), corner(1, shade), corner(1, h, UNDER_EAVES), corner(0, h, UNDER_EAVES)], wall, shows);
      // A gable has one small window, if people live under it.
      const under = (t: number, b: number): readonly [...Vec3, number, number] => [ax + (bx - ax) * t, b, az + (bz - az) * t, own + k * STRETCH + STRETCH / 2 + 0.5 + (t - 0.5) * long / bay, (b - h - peak * 0.32) / storey + 0.5];
      if (peak > 0) face([under(0, h), under(1, h), under(0.5, h + peak)], wall, kind === 'house' ? FACE.gable : FACE.blank);
    };
    /** A box without a floor. */
    const box = (mx: number, mz: number, wide: number, deep: number, from: number, to: number, color: Rgb): void => {
      const ring: readonly Vec2[] = [[mx - wide, mz + deep], [mx + wide, mz + deep], [mx + wide, mz - deep], [mx - wide, mz - deep]];
      ring.forEach(([ax, az], k) => { const [bx, bz] = ring[(k + 1) % 4]!; face([[ax, from, az, spare, 0], [bx, from, bz, spare, 0], [bx, to, bz, spare, 0], [ax, to, az, spare, 0]], color, FACE.blank); });
      face(ring.map(([ax, az]) => [ax, to, az, spare, 0, 0.7] as const), color, FACE.blank);
    };
    const a = w / 2, e = d / 2, up = h + roof, gabled = roof > 0 && kind !== 'tower' ? roof : 0;
    side(0, [-a, e], [a, e], roof > 0 && i < fine); side(1, [a, -e], [-a, -e], roof > 0 && i < fine); side(2, [a, e], [a, -e], false, gabled); side(3, [-a, -e], [-a, e], false, gabled);
    const on = (px: number, py: number, pz: number, along: number): readonly [...Vec3, number, number] => [px, py, pz, spare + STRETCH / 2 + along / 2, py];
    if (roof === 0) {
      // A flat roof lies behind its parapet, with a hut for the lift on a tall one.
      const deck = h - 0.5; face([on(-a, deck, e, -a), on(a, deck, e, a), on(a, deck, -e, a), on(-a, deck, -e, -a)], top, FACE.blank);
      if (h > TALL) box(a * (tone - 0.5), e * 0.2, Math.min(2.6, a * 0.4), Math.min(1.9, e * 0.4), deck, h + 2.3, wall);
      return;
    }
    if (kind === 'tower') { for (const [p, q] of [[[-a, e], [a, e]], [[a, e], [a, -e]], [[a, -e], [-a, -e]], [[-a, -e], [-a, e]]] as const) face([on(p[0], h, p[1], -a), on(q[0], h, q[1], a), on(0, up, 0, 0)], top, FACE.roof); return; }
    const o = a + EAVE, f = e + EAVE, low = h - EAVE * roof / e;
    face([on(-o, low, f, -o), on(o, low, f, o), on(o, up + 0.1, 0, o), on(-o, up + 0.1, 0, -o)], top, FACE.roof); face([on(o, low, -f, o), on(-o, low, -f, -o), on(-o, up + 0.1, 0, -o), on(o, up + 0.1, 0, o)], top, FACE.roof);
    if (kind === 'house' && i < fine * CHIMNEYS) box(((tone * 5.3) % 1 - 0.5) * w * 0.64, 0, 0.36, 0.28, up - 0.7, up + 0.75, BRICK);
  };
  [...houses].sort((p, q) => Math.hypot(p.x, p.z) - Math.hypot(q.x, q.z)).forEach(build);
  return { positions: new Float32Array(at), normals: new Float32Array(normals), uvs: new Float32Array(uvs), paints: new Float32Array(paints), real: new Float32Array(real), high: new Float32Array(high), indices: new Uint32Array(indices) };
}

/** The houses, villages and towns of a country. After dark some of their windows are lit. */
export function farHouses(country: Country, scope: ResourceScope, { lights, lamps, fine, hills, winter }: { lights: LightsNode; lamps: F; fine: number; /** What shades them. */ hills: LandLie; /** Snow and frost on their roofs. */ winter?: WinterState | null }): Mesh {
  const { positions, normals, uvs, paints, real, high, indices } = farHousesMesh(country, fine), lies = new Float32Array(high.length * 3), geometry = scope.own(new BufferGeometry());
  geometry.setAttribute('position', new BufferAttribute(positions, 3)); geometry.setAttribute('normal', new BufferAttribute(normals, 3)); geometry.setAttribute('uv', new BufferAttribute(uvs, 2)); geometry.setAttribute('paint', new BufferAttribute(paints, 4)); geometry.setAttribute('real', new BufferAttribute(real, 2));
  high.forEach((y, i) => { lies.set([...hills.place(real[i * 2]!, real[i * 2 + 1]!), y], i * 3); });
  geometry.setAttribute('lie', new BufferAttribute(lies, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  const material = scope.own(new MeshStandardNodeMaterial({ roughness: 0.85, metalness: 0, side: DoubleSide })), paint = attribute<'vec4'>('paint', 'vec4').toVar(), on = uv().toVar(), far = length(attribute<'vec2'>('real', 'vec2').sub(cameraPosition.xz)) as unknown as F;
  material.name = 'land.houses';
  material.lightsNode = lights;
  // Walls are darker at their foot, where what stands around them takes light away.
  const { color, glass, who, roof } = facade(on as unknown as Node<'vec2'>, paint as unknown as Node<'vec4'>), bare = color.mul(mix(mix(float(0.7), float(1), smoothstep(-0.1, 0.7, on.y)), float(1), roof)) as unknown as V3;
  // Snow lies on tiles and on whatever else looks up.
  material.colorNode = winter ? mix(bare, winter.roof(bare), max(roof, smoothstep(0.5, 0.7, normalWorldGeometry.y.abs()))) as unknown as V3 : bare;
  material.roughnessNode = mix(float(0.85), float(PANES), glass) as unknown as typeof material.roughnessNode;
  material.emissiveNode = mix(vec3(1, 0.5, 0.17), vec3(1, 0.68, 0.34), fract(who.mul(17))).mul(glass).mul(smoothstep(0.6, 0.62, who)).mul(lamps).mul(nits(60)) as unknown as typeof material.emissiveNode;
  const lie = attribute<'vec3'>('lie', 'vec3'), lit = hills.light(lie.xy as unknown as V2, lie.z as unknown as F, far);
  material.receivedShadowNode = (() => lit.sun.sqrt()) as unknown as typeof material.receivedShadowNode;
  material.aoNode = lit.sky as unknown as typeof material.aoNode;
  // They are drawn nearer than they stand: the haze has to know.
  material.userData.far = far;
  const mesh = new Mesh(geometry, material);
  mesh.name = 'land:houses';
  // No map of shadows reaches them; this is asked for that of the hills alone.
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
