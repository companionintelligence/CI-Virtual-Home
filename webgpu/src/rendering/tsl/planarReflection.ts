import { HalfFloatType, Matrix4, PerspectiveCamera, RenderTarget, Vector2, Vector4, WebGPUCoordinateSystem, type CoordinateSystem, type Mesh, type Node, type NodeBuilder, type Object3D, type Scene, type TextureNode, type WebGPURenderer } from 'three/webgpu';
import {
  Fn, all, cameraPosition, cameraProjectionMatrixInverse, cameraWorldMatrix, context, dot, float, frameId, int, interleavedGradientNoise, max, mix, normalWorld, positionView, positionWorld, screenCoordinate, screenSize, screenUV, select, smoothstep, step, texture, toneMappingExposure, uint, uniform, vec2, vec3, vec4, vogelDiskSample,
} from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import type { PackedBatch, PlanRoom } from '../../scene/plan';
import type { Lookout } from '../../scene/portals';
import { DETAIL_LAYER, FLOOR_LAYER } from '../layers';
import { windowFilm, withoutFilm } from '../toneMapping';
import { asShown } from './bpcemNode';

const exposure = toneMappingExposure as unknown as Node<'float'>;
type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>; type Bool = Node<'bool'>;
type Point = readonly [number, number, number];
/** Left, bottom, right and top of a part of the picture, from -1 to 1. */
type Part = readonly [number, number, number, number];
/** The way a plane faces, and how far out along that it lies. */
export interface Plane { normal: Point; at: number }

/** Something flat that mirrors: a looking glass, a polished floor or still water. */
export interface Flat extends Plane {
  kind: 'glass' | 'floor' | 'water';
  /** A rectangle around it, corner after corner. */ corners: readonly Point[];
  /** Its room by number, or the number of rooms for the garden. */ room: number;
  /** The one object that shows the image, where that must not stand in it. */ surface?: Mesh;
}

const TAPS = 8, WHOLE: Part = [-1, -1, 1, 1];
/** What a share of the picture counts for: all light comes back from a looking glass, and little from a floor. */
const WORTH: Record<Flat['kind'], number> = { glass: 1, water: 0.4, floor: 0.03 };
/** The least share of the picture for which an image is drawn, or for that of a looking glass seen from outside; and how much better another place for it has to be than the one it is in. */
const LEAST = 0.0003, INDOORS = 0.01, BETTER = 1.4;
/** Share by which an image comes or goes in a frame while the viewer moves. Once they stand still few more frames are drawn, and fewest without a pass that averages them. */
const FADES = 1 / 14, SETTLES = { averaged: 1 / 3, single: 1 } as const;
/** Metres of a flat thing that are off its plane. */
const OFF = 0.003;
/** How far the light of a rough floor is scattered, at most, as shares of the height of the picture, sideways and up. */
const SCATTER = [0.05, 0.09] as const;
/** Square metres from which a looking glass is one. */
const SMALL = 0.03;

const placed = new WeakMap<Scene, Set<PlanarReflection>>(), view = new Matrix4(), size = new Vector2(), clip = new Vector4(), corner = new Vector4();

/** Marks what is drawn for an image. Nothing in there may read it at the same time. */
const imaged = context({ imaged: true });
const outside = (room: V3, shown: () => V3): V3 => Fn((builder: NodeBuilder) => ((builder.context as { imaged?: boolean }).imaged ? room : shown()))() as unknown as V3;

/**
 * Draws without any image in what mirrors: for an image itself, and for the capture of a room, as images only fit the viewer's camera. Both have to draw in this same way: three.js keeps
 * one shader for a thing in a kind of picture, and two passes that ask for different ones throw away each other's in every frame.
 */
export function drawPlain(renderer: Pick<WebGPURenderer, 'contextNode'>, draw: () => void): void {
  const { contextNode } = renderer;
  renderer.contextNode = imaged;
  try { draw(); } finally { renderer.contextNode = contextNode; }
}

/** Draws the mirror image that this camera is about to need most. */
export function drawMirrors(renderer: WebGPURenderer, scene: Scene, camera: PerspectiveCamera): void {
  for (const mirror of placed.get(scene) ?? []) mirror.draw(renderer, scene, camera);
}

/** Builds the shaders for what mirror images may show. */
export async function prepareMirrors(renderer: WebGPURenderer, scene: Scene): Promise<void> {
  for (const mirror of placed.get(scene) ?? []) await mirror.prepare(renderer, scene);
}

/** Narrows a projection to a part of its picture. */
function narrow(p: number[], [x0, y0, x1, y1]: Part): void {
  for (let k = 0; k < 16; k += 4) {
    p[k] = (2 * p[k]! - (x0 + x1) * p[k + 3]!) / (x1 - x0);
    p[k + 1] = (2 * p[k + 1]! - (y0 + y1) * p[k + 3]!) / (y1 - y0);
  }
}

/** Puts a camera where a mirror has the viewer's, for the `part` of the viewer's picture that the mirror takes up. */
export function aimMirror(camera: PerspectiveCamera, viewer: PerspectiveCamera, { normal: [a, b, c], at }: Plane, system: CoordinateSystem, reversed: boolean, part: Part = WHOLE): void {
  const [xx, xy, xz, , yx, yy, yz, , zx, zy, zz, , ex, ey, ez] = viewer.matrixWorld.elements as unknown as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
  const x = a * xx + b * xy + c * xz, y = a * yx + b * yy + c * yz, z = a * zx + b * zy + c * zz, over = a * ex + b * ey + c * ez - at;
  // The mirrored axes, with x turned round to stay right-handed; the image comes out flipped sideways.
  camera.matrixWorld.set(
    2 * a * x - xx, yx - 2 * a * y, zx - 2 * a * z, ex - 2 * a * over,
    2 * b * x - xy, yy - 2 * b * y, zy - 2 * b * z, ey - 2 * b * over,
    2 * c * x - xz, yz - 2 * c * y, zz - 2 * c * z, ez - 2 * c * over, 0, 0, 0, 1);
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  camera.near = viewer.near;
  camera.far = viewer.far;
  // Only what shows that part of the picture to the viewer can be seen in it, see `Sight`.
  const window = (camera.userData.mirrors ??= new PerspectiveCamera()) as PerspectiveCamera;
  window.matrixWorld.copy(viewer.matrixWorld);
  window.matrixWorldInverse.copy(viewer.matrixWorldInverse);
  narrow(window.projectionMatrix.copy(viewer.projectionMatrix).elements, part);
  camera.coordinateSystem = system;
  const p = camera.projectionMatrix.copy(viewer.projectionMatrix).elements;
  (camera as unknown as { _reversedDepth: boolean })._reversedDepth = reversed;
  p[8]! *= -1;
  p[12]! *= -1;
  narrow(p, [-part[2], part[1], -part[0], part[3]]);
  // The mirror takes the place of the near plane (Lengyel, Oblique View Frustum Depth Projection and Clipping), so nothing behind it is drawn.
  clip.set(x, -y, -z, -over);
  corner.set((Math.sign(clip.x) + p[8]!) / p[0]!, (Math.sign(clip.y) + p[9]!) / p[5]!, -1, 1 / viewer.far);
  clip.multiplyScalar(1 / clip.dot(corner));
  const webgpu = system === WebGPUCoordinateSystem, [scale, w] = reversed ? [-1, -1] : webgpu ? [1, 0] : [2, 1];
  p[2] = clip.x * scale;
  p[6] = clip.y * scale;
  p[10] = clip.z * scale + w;
  p[14] = clip.w * scale;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

/** What a camera has of a flat outline in its picture: the share of the picture that is, and the part around it. `m`: its projection times its view matrix. */
export function inPicture(corners: readonly Point[], m: ArrayLike<number>): { share: number; part: Part } | null {
  let shape = corners.map(([x, y, z]) => [0, 1, 3].map((k) => m[k]! * x + m[4 + k]! * y + m[8 + k]! * z + m[12 + k]!));
  // Cut off behind the camera and at the four sides of the picture.
  for (const side of [[0, 0, 1, -0.02], [1, 0, 1, 0], [-1, 0, 1, 0], [0, 1, 1, 0], [0, -1, 1, 0]]) {
    const within = shape.map(([x, y, w]) => side[0]! * x! + side[1]! * y! + side[2]! * w! + side[3]!);
    shape = shape.flatMap((q, i) => {
      const j = (i + 1) % shape.length, here = within[i]!, next = within[j]!, t = here / (here - next);
      return [...(here >= 0 ? [q] : []), ...(here >= 0 !== next >= 0 ? [q.map((v, k) => v + (shape[j]![k]! - v) * t)] : [])];
    });
  }
  if (shape.length < 3) return null;
  const xs = shape.map(([x, , w]) => x! / w!), ys = shape.map(([, y, w]) => y! / w!);
  return { share: Math.abs(xs.reduce((sum, x, i) => { const j = (i + 1) % xs.length; return sum + x * ys[j]! - xs[j]! * ys[i]!; }, 0)) / 8, part: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

/** The looking glasses among the mirrors of a home: all that is flat and large enough to see oneself in. Those in one plane count as one. */
export function lookingGlasses(batches: readonly Pick<PackedBatch, 'kind' | 'positions' | 'normals' | 'indices' | 'ranges'>[], rooms: readonly Pick<PlanRoom, 'indoor'>[]): Flat[] {
  const sheets: { zone: number; normal: Point; at: number; area: number; points: Point[] }[] = [];
  for (const { kind, positions: p, normals: n, indices, ranges } of batches) if (kind === 'mirror') for (const { zone, start, count } of ranges) for (let i = start; i < start + count; i += 3) {
    const points = [0, 1, 2].map((k): Point => { const o = indices[i + k]! * 3; return [p[o]!, p[o + 1]!, p[o + 2]!]; }) as [Point, Point, Point], [a, b, c] = points, u = b.map((v, k) => v - a[k]!), v = c.map((w, k) => w - a[k]!);
    const cross = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!], long = Math.hypot(...cross), o = indices[i]! * 4;
    if (long < 1e-7) continue;
    const way = Math.sign(cross[0]! * n[o]! + cross[1]! * n[o + 1]! + cross[2]! * n[o + 2]!) || 1, normal = cross.map((k) => k * way / long) as unknown as Point, at = normal[0] * a[0] + normal[1] * a[1] + normal[2] * a[2];
    const sheet = sheets.find((s) => s.zone === zone && s.normal[0] * normal[0] + s.normal[1] * normal[1] + s.normal[2] * normal[2] > 0.99995 && Math.abs(s.at - at) < 0.0015);
    if (sheet) { sheet.area += long / 2; sheet.points.push(...points); } else sheets.push({ zone, normal, at, area: long / 2, points: [...points] });
  }
  return sheets.filter(({ area }) => area > SMALL).map(({ zone, normal, at, points }): Flat => {
    const [x, y, z] = normal, flat = Math.hypot(x, z), across: Point = flat > 1e-3 ? [z / flat, 0, -x / flat] : [1, 0, 0], up: Point = [y * across[2] - z * across[1], z * across[0] - x * across[2], x * across[1] - y * across[0]];
    const along = (axis: Point): [number, number] => { const all = points.map((q) => q[0] * axis[0] + q[1] * axis[1] + q[2] * axis[2]); return [Math.min(...all), Math.max(...all)]; }, [l, r] = along(across), [d, t] = along(up);
    return { kind: 'glass', normal, at, room: rooms[zone]?.indoor ? zone : rooms.length, corners: ([[l, d], [r, d], [r, t], [l, t]] as const).map(([i, j]): Point => [0, 1, 2].map((k) => normal[k]! * at + across[k]! * i + up[k]! * j) as unknown as Point) };
  });
}

/** Whole pixels from `from` to `to`, two numbers from -1 to 1, on a side that has `count` of them, and `more` of them at either end. */
const pixels = (from: number, to: number, count: number, more: number): [number, number] => [Math.max(0, Math.floor((from + 1) / 2 * count - more)), Math.min(count, Math.ceil((to + 1) / 2 * count + more))];
/** Numbers from 0 to 1 that fill it evenly from the first on. */
const spread = (i: number, base: number): number => { let sum = 0; for (let k = i, f = 1 / base; k > 0; k = Math.floor(k / base), f /= base) sum += k % base * f; return sum; };

/**
 * The one true mirror image of a picture: what the viewer's camera would see from its mirrored place behind the looking glass, the floor or the water that shows most, drawn
 * once before the frame, and no more of it than that takes up. Everything else that mirrors reads the probe of its room, and so does this one while the image comes or goes.
 */
export class PlanarReflection implements Disposable {
  private readonly target: RenderTarget;
  private readonly image: TextureNode;
  private readonly camera = new PerspectiveCamera();
  private readonly plane = uniform(new Vector4(0, 1, 0, 0));
  private readonly amount = uniform(0);
  /** Turns a place on the screen, flipped sideways, into one in the image: a factor and an offset; and the first and last place in it. */
  private readonly window = uniform(new Vector4(1, 1, 0, 0));
  private readonly ends = uniform(new Vector4(0, 0, 1, 1));
  private readonly temporal: boolean;
  private flats: Flat[] = [];
  private floor: Flat | null = null;
  private lookout: Lookout | null = null;
  private closed = true;
  private inside = true;
  private shown: Flat | null = null;
  /** What was in the picture before this one. */
  private seen = new Set<Flat>();
  private readonly last = new Matrix4();
  private frame = 0;
  private remove = (): void => {};

  /** `temporal`: a later pass averages frames, so what is scattered may change with each of them, and edges come out smooth. */
  constructor(private readonly resolutionScale: number, { temporal = false }: { temporal?: boolean } = {}) {
    this.temporal = temporal;
    this.target = new RenderTarget(1, 1, { type: HalfFloatType, samples: temporal ? 0 : 4 });
    this.target.texture.name = 'mirror';
    this.image = texture(this.target.texture) as unknown as TextureNode;
    const { camera } = this;
    camera.matrixAutoUpdate = camera.matrixWorldAutoUpdate = false;
    // Its matrix is written by hand, with the mirror as near plane.
    camera.updateProjectionMatrix = () => {};
  }

  add(scene: Scene): void {
    const mirrors = placed.get(scene) ?? new Set();
    placed.set(scene, mirrors.add(this));
    this.remove = () => { mirrors.delete(this); };
  }

  /** What mirrors in a home, and what tells which of its rooms can be seen while it is closed. Returns what takes that away again. */
  load(flats: readonly Flat[], lookout: Lookout | null): () => void {
    const own = this.flats = [...flats];
    this.lookout = lookout;
    this.floor = this.shown = null;
    this.seen.clear();
    this.amount.value = 0;
    return () => { if (this.flats === own) this.load([], null); };
  }

  /** The floor under the viewer, if that is polished. `closed`: the home stands as it was built, so its looking glasses are where the plan has them. `inside`: the viewer is in it. */
  place(floor: Flat | null, { closed, inside }: { closed: boolean; inside: boolean }): void {
    if (floor?.at !== this.floor?.at || floor?.room !== this.floor?.room) {
      // The floor of the next room goes on with the image of the last one.
      if (floor && this.floor && this.shown === this.floor && floor.at === this.floor.at) this.shown = floor;
      if (floor && this.floor && this.seen.has(this.floor)) this.seen.add(floor);
      this.floor = floor;
    }
    this.closed = closed;
    this.inside = inside;
  }

  draw(renderer: WebGPURenderer, scene: Scene, viewer: PerspectiveCamera): void {
    viewer.updateMatrixWorld();
    view.multiplyMatrices(viewer.projectionMatrix, viewer.matrixWorldInverse);
    const step = !this.last.equals(view) ? FADES : this.temporal ? SETTLES.averaged : SETTLES.single, found = this.choose(viewer);
    this.last.copy(view);
    if (found.best === this.shown) this.amount.value = Math.min(1, this.amount.value + step);
    else if (this.shown && found.seen.has(this.shown) && this.seen.has(this.shown) && this.amount.value > step) this.amount.value -= step;
    else {
      this.shown = found.best;
      // What has just come into the picture shows it from the start.
      this.amount.value = found.best && !this.seen.has(found.best) ? 1 : 0;
    }
    this.seen = found.seen;
    if (this.shown) this.take(renderer, scene, viewer, this.shown);
  }

  /** Whatever stands in the scene gets its shaders for this image. */
  async prepare(renderer: WebGPURenderer, scene: Scene): Promise<void> {
    const before = renderer.getRenderTarget();
    this.camera.layers.set(0);
    for (const layer of [DETAIL_LAYER, FLOOR_LAYER]) this.camera.layers.enable(layer);
    renderer.setRenderTarget(this.target);
    let built: Promise<unknown> | undefined;
    drawPlain(renderer, () => { built = renderer.compileAsync(scene, this.camera); });
    renderer.setRenderTarget(before);
    await built;
  }

  /** What a looking glass shows: `room` where the image is another one's, and on its ground edge. */
  glass(room: V3): V3 { return outside(room, () => mix(room, this.at(vec2(0) as unknown as V2), this.shows.mul(step(0.9995, dot(normalWorld, this.plane.xyz)))) as unknown as V3); }

  /** What water shows whose ripples shift it by `offset` on the screen. `still`: what the garden's probe has there. */
  water(offset: V2, still: V3): V3 { return outside(still, () => mix(still, this.at(offset), this.shows) as unknown as V3); }

  /**
   * What a honed floor reflects: the mirrored room, scattered over a disc that grows with roughness, and with the way from the floor to the walls. Floors of other storeys, and rough ones, keep `room`.
   * `walls`: the corners of the room. Past them the image shows the one behind, or the sky over the garden, which would shine through at the foot of a wall.
   */
  over(room: V3, roughness: F, walls: { min: V4; max: V4 }): V3 {
    return outside(room, () => {
      const share = float(1).sub(smoothstep(0.85, 0.95, roughness)).mul(this.shows), height = this.plane.w;
      const pixel = this.temporal ? screenCoordinate.xy.add(float(frameId.mod(uint(32)) as unknown as F).mul(5.588238)) : screenCoordinate.xy;
      const turn = interleavedGradientNoise(pixel).mul(2 * Math.PI).toVar(), ahead = positionWorld.sub(cameraPosition).div(positionView.z.negate()).toVar();
      // What stands on the floor is mirrored sharp at its foot. The walls tell how far off the rest is.
      const away = positionWorld.sub(cameraPosition).toVar(), far = away.length().toVar(), ray = away.div(far).mul(vec3(1, -1, 1)).toVar(), safe = ray.greaterThanEqual(0).select(ray.max(1e-5), ray.min(-1e-5)).toVar();
      const toWalls = safe.greaterThan(0).select(walls.max.xyz, walls.min.xyz).sub(positionWorld).div(safe).toVar(), beyond = toWalls.x.min(toWalls.y).min(toWalls.z).max(0).toVar(), widened = beyond.div(beyond.add(far)).mul(1.6).min(1);
      // Seen from a standing eye, a rough floor smears a reflection toward the viewer more than sideways.
      const reach = vec2(screenSize.y.div(screenSize.x).mul(SCATTER[0]), SCATTER[1]).mul(roughness.mul(widened).add(0.03)).toVar();
      const swing = (x: number, y: number): V3 => cameraWorldMatrix.mul(vec4(cameraProjectionMatrixInverse.mul(vec4(-2 * x, -2 * y, 0, 0)).xyz, 0)).xyz.toVar() as unknown as V3;
      const across = swing(1, 0), down = swing(0, 1), drop = height.sub(cameraPosition.y).toVar();
      const between = (on: V2): Bool => all(on.greaterThan(walls.min.xz)).and(all(on.lessThan(walls.max.xz))) as unknown as Bool;
      // Whether what the image shows this far beside the pixel is mirrored by the floor of this room.
      const inside = (offset: V2): Bool => { const way = ahead.add(across.mul(offset.x)).add(down.mul(offset.y)).toVar(); return way.y.lessThan(-1e-4).and(between(cameraPosition.xz.add(way.xz.mul(drop.div(way.y.min(-1e-4)))) as unknown as V2)) as unknown as Bool; };
      const threshold = between(positionWorld.xz as unknown as V2).not().toVar();
      const sum = vec3(0).toVar(), total = float(0).toVar();
      for (let i = 0; i < TAPS; i++) {
        const offset = (vogelDiskSample(int(i), int(TAPS), turn) as unknown as V2).mul(reach).toVar() as unknown as V2, back = offset.negate() as unknown as V2;
        const tap = asShown(this.at(select(threshold.or(inside(offset)), offset, select(inside(back), back, vec2(0))) as unknown as V2), windowFilm as unknown as F).toVar();
        // Bright taps count for less, or a flame caught by one of them would sparkle.
        const weight = max(tap.x, tap.y, tap.z).mul(exposure).add(1).reciprocal().toVar();
        sum.addAssign(tap.mul(weight));
        total.addAssign(weight);
      }
      return mix(room, sum.div(total), share) as unknown as V3;
    });
  }

  dispose(): void {
    this.remove();
    this.target.dispose();
  }

  /** The image where the pixel is, shifted on the screen by `offset`. */
  private at(offset: V2): V3 {
    const { window, ends } = this;
    return (this.image.sample(vec2(screenUV.x.oneMinus(), screenUV.y).add(offset).mul(window.xy).add(window.zw).clamp(ends.xy, ends.zw) as unknown as V2) as unknown as { rgb: V3 }).rgb;
  }

  /** How much of the image is shown where the pixel is: none off its plane. */
  private get shows(): F { return step(dot(positionWorld, this.plane.xyz).sub(this.plane.w).abs(), OFF).mul(this.amount) as unknown as F; }

  /** Finds everything flat in the picture, and what of it is worth the image. */
  private choose(viewer: PerspectiveCamera): { best: Flat | null; seen: Set<Flat> } {
    const [, , , , , , , , , , , , x, y, z] = viewer.matrixWorld.elements as unknown as number[], seen = new Set<Flat>(), { lookout, floor } = this;
    let best: Flat | null = null, most = LEAST;
    if (this.closed) lookout?.look(view.elements, x!, y!, z!);
    for (const flat of floor ? [...this.flats, floor] : this.flats) {
      const { normal: [a, b, c], at, kind, corners, room, surface } = flat, glass = kind === 'glass';
      if (a * x! + b * y! + c * z! - at < 0.02 || surface?.visible === false || (glass && !(this.closed && lookout?.sees(room)))) continue;
      const found = inPicture(corners, view.elements);
      if (!found) continue;
      if (glass && lookout) { const min = [0, 1, 2].map((k) => Math.min(...corners.map((q) => q[k]!))), max = [0, 1, 2].map((k) => Math.max(...corners.map((q) => q[k]!))); if (!lookout.shows(room, min, max)) continue; }
      seen.add(flat);
      if (glass && !this.inside && found.share < INDOORS) continue;
      const worth = found.share * WORTH[kind] * (flat === this.shown ? BETTER : 1);
      if (worth > most) { most = worth; best = flat; }
    }
    return { best, seen };
  }

  /** Draws the image of one of them. */
  private take(renderer: WebGPURenderer, scene: Scene, viewer: PerspectiveCamera, flat: Flat): void {
    const { target, camera, resolutionScale } = this, { kind, normal, at, surface } = flat, glass = kind === 'glass';
    renderer.getDrawingBufferSize(size);
    // Ripples reach all over the picture, and floors go on in other rooms.
    const { x: wide, y: high } = size, part = kind === 'water' ? WHOLE : glass ? inPicture(flat.corners, view.elements)!.part : [-1, -1, 1, Math.min(1, horizon(viewer) + 0.02)] as const;
    const [x0, x1] = pixels(part[0], part[2], wide, glass ? 2 : 0), [y0, y1] = pixels(part[1], part[3], high, glass ? 2 : high * SCATTER[1]), w = x1 - x0, h = y1 - y0;
    // As sharp as the picture, unless that would take more than an image of all of it.
    const scale = glass ? Math.min(1, resolutionScale * Math.sqrt(wide * high / (w * h))) : resolutionScale, across = Math.max(1, Math.round(w * scale)), up = Math.max(1, Math.round(h * scale));
    if (across > target.width || up > target.height || across * up < target.width * target.height * 0.3) target.setSize(Math.ceil(across * 1.15 / 16) * 16, Math.ceil(up * 1.15 / 16) * 16);
    target.viewport.set(0, 0, across, up);
    // Shifted by part of a pixel in every frame, like the picture itself.
    const shift = this.temporal ? [2, 3].map((base) => (spread(this.frame % 16 + 1, base) - 0.5) / scale) : [0, 0];
    this.frame++;
    const toX = (x: number): number => (x + shift[0]!) / wide * 2 - 1, toY = (y: number): number => (y + shift[1]!) / high * 2 - 1;
    aimMirror(camera, viewer, flat, renderer.coordinateSystem, (renderer as unknown as { reversedDepthBuffer: boolean }).reversedDepthBuffer, [toX(x0), toY(y0), toX(x1), toY(y1)]);
    const u = across / target.width, v = up / target.height;
    this.window.value.set(wide / w * u, high / h * v, -(wide - x1) / w * u, -(high - y1) / h * v);
    this.ends.value.set(0.5 / target.width, 0.5 / target.height, (across - 0.5) / target.width, (up - 0.5) / target.height);
    this.plane.value.set(...normal, at);
    camera.layers.mask = viewer.layers.mask;
    if (!glass) { camera.layers.disable(DETAIL_LAYER); camera.layers.disable(FLOOR_LAYER); }

    const previous = renderer.getRenderTarget(), hidden: Object3D | null = surface?.visible ? surface : null;
    // Water lies outside, so the window film is laid over that and not over the image too. A floor mirrors daylight as bright as it comes in, and in the color the window has.
    const restore = glass ? null : withoutFilm(kind === 'water');
    if (hidden) hidden.visible = false;
    renderer.setRenderTarget(target);
    try { drawPlain(renderer, () => { renderer.render(scene, camera); }); } finally {
      renderer.setRenderTarget(previous);
      restore?.();
      if (hidden) hidden.visible = true;
    }
  }
}

/** Up to where in the picture, from -1 to 1, level ground can reach. */
function horizon({ matrixWorldInverse: { elements: m }, projectionMatrix: { elements: p }, matrixWorld: { elements: w } }: PerspectiveCamera): number {
  const x = -w[8]!, z = -w[10]!, y = m[1]! * x + m[9]! * z, away = -(m[2]! * x + m[10]! * z);
  return away > 0.05 ? p[5]! * y / away - p[9]! : 1;
}
