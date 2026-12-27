import { BackSide, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, MeshBasicNodeMaterial, Sphere, Vector3, type Node, type NodeBuilder } from 'three/webgpu';
import { Fn, If, Loop, attribute, cameraPosition, cameraProjectionMatrixInverse, dot, exp, float, getViewPosition, max, min, modelViewProjection, positionWorld, pow, screenUV, smoothstep, uniform, varying, vec3, vec4 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { DETAIL_LAYER } from '../rendering/layers';
import { windowLight } from '../rendering/toneMapping';
import type { Aabb, Vec3 } from './geometry/MeshBuilder';
import type { Glazing, HomePlan, PlanRoom } from './plan';

type F = Node<'float'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;
type Four = [number, number, number, number];

/**
 * The part of a pane the sun reaches: its middle, half its width along `right`, half its height, and the floor below it. `rows` and `columns` are the metres its light
 * goes before it lands on something, the longest in each quarter of its height, from the bottom, and of its width.
 */
export interface Beam { center: Vec3; right: Vec3; halfWidth: number; halfHeight: number; floor: number; strength: number; rows: Four; columns: Four }

const COLUMNS = 5, ROWS = 4, LONGEST = 7, STEPS = 5;
/** Light that lands on a worktop or a wall this close to its pane has too little air to show in. */
const SHORT = 1;
/** Light a metre of room air scatters toward the viewer, as a share of the sun's. Clean air shows next to nothing; this is a room with some dust in it. */
const DUST = 0.0011;
/** The most that a metre of it may add to the picture. In a dim room, for which the camera is wide open, the beam would else hide what stands behind it. */
const BRIGHTEST = 0.13;

/** Metres from a point to the first solid thing along a ray, or `most`. The first one nearer than `enough` will do. */
function reach(from: Vec3, along: Vec3, boxes: readonly Aabb[], most: number, enough = 0): number {
  for (const { min: lo, max: hi } of boxes) {
    let enter = 0.02, leave = most;
    for (let k = 0; k < 3 && enter <= leave; k++) {
      const d = along[k]!, a = (lo[k]! - from[k]!) / d, b = (hi[k]! - from[k]!) / d;
      if (Math.abs(d) < 1e-6) { if (from[k]! < lo[k]! || from[k]! > hi[k]!) leave = -1; continue; }
      enter = Math.max(enter, Math.min(a, b)); leave = Math.min(leave, Math.max(a, b));
    }
    if (enter <= leave) most = enter;
    if (most < enough) break;
  }
  return most;
}

/** The boxes that light can meet within `far` metres of a pane, given by two opposite corners. */
function between(a: Vec3, b: Vec3, along: Vec3, far: number, boxes: readonly Aabb[]): Aabb[] {
  const [x0, y0, z0, x1, y1, z1] = [...[0, 1, 2].map((k) => Math.min(a[k]!, b[k]!) + Math.min(0, along[k]! * far) - 0.3), ...[0, 1, 2].map((k) => Math.max(a[k]!, b[k]!) + Math.max(0, along[k]! * far) + 0.3)] as [number, number, number, number, number, number];
  return boxes.filter(({ min, max }) => max[0] >= x0 && min[0] <= x1 && max[1] >= y0 && min[1] <= y1 && max[2] >= z0 && min[2] <= z1);
}

/** The lit part of a pane, from its middle: along its width and its height. */
interface Lit { center: Vec3; right: Vec3; outward: Vec3; low: number; high: number; bottom: number; top: number; floor: number; strength: number }
const placeOn = ({ center, right, outward }: Pick<Lit, 'center' | 'right' | 'outward'>, u: number, v: number, out: number): Vec3 => [center[0] + right[0] * u + outward[0] * out, center[1] + v, center[2] + right[2] * u + outward[2] * out];

/** Cuts a lit part down to the light that goes on into the room, and follows that to where it lands. */
function follow(lit: Lit, toSun: Vec3, occluders: readonly Aabb[]): Beam | null {
  const { center, right, floor, strength } = lit, along: Vec3 = [-toSun[0], -toSun[1], -toSun[2]], ends = [placeOn(lit, lit.low, lit.bottom, 0), placeOn(lit, lit.high, lit.top, 0)] as const;
  const near = between(...ends, along, LONGEST, occluders);
  // From just inside the pane, past its own frame.
  const goes = (u: number, v: number): number => reach(placeOn(lit, u, v, -0.1), along, near, Math.min(LONGEST, Math.max(0, center[1] + v - floor) / toSun[1]));
  const middles = (from: number, to: number, count: number): number[] => Array.from({ length: count }, (_, i) => from + (to - from) * (i + 0.5) / count), best = (values: number[]): number => Math.max(...values);
  /** From where on, going from `edge` inward, light comes far enough. */
  const past = (from: number, to: number, far: (at: number) => number): number => {
    const step = (to - from) / 8;
    let i = 0;
    while (i < 8 && far(from + step * (i + 0.5)) < SHORT) i++;
    return from + step * i;
  };
  const us = middles(lit.low, lit.high, 4), vs = middles(lit.bottom, lit.top, 4), onRow = (v: number): number => best(us.map((u) => goes(u, v))), onColumn = (u: number): number => best(vs.map((v) => goes(u, v)));
  const bottom = past(lit.bottom, lit.top, onRow), top = past(lit.top, lit.bottom, onRow), low = past(lit.low, lit.high, onColumn), high = past(lit.high, lit.low, onColumn);
  if (top - bottom < 0.05 || high - low < 0.05) return null;
  const u4 = middles(low, high, 4), v4 = middles(bottom, top, 4), far = v4.map((v) => u4.map((u) => goes(u, v)));
  return { center: placeOn(lit, (low + high) / 2, (bottom + top) / 2, 0), right, halfWidth: (high - low) / 2, halfHeight: (top - bottom) / 2, floor, strength, rows: far.map(best) as Four, columns: u4.map((_, i) => best(far.map((row) => row[i]!))) as Four };
}

/** The brightest beams through a home's panes, each cut down to the lit part of its pane. */
export function findBeams({ glazing, rooms, occluders }: Pick<HomePlan, 'glazing' | 'rooms' | 'occluders'>, toSun: Vec3, limit: number): Beam[] {
  if (toSun[1] < 0.02) return [];
  const levels = new Map(rooms.map((room: PlanRoom) => [room.id, room.box.min[1]])), panes: Lit[] = [];
  for (const { center, width, height, outward, zone } of glazing as Glazing[]) {
    const strength = outward[0] * toSun[0] + outward[1] * toSun[1] + outward[2] * toSun[2];
    if (strength < 0.08 || Math.abs(outward[1]) > 0.3) continue;
    const lit: Lit = { center, right: [outward[2], 0, -outward[0]], outward, low: Infinity, high: -Infinity, bottom: Infinity, top: -Infinity, floor: levels.get(zone) ?? center[1] - height / 2, strength };
    const above = between(placeOn(lit, -width / 2, -height / 2, 0), placeOn(lit, width / 2, height / 2, 0), toSun, 60, occluders);
    for (let i = 0; i < COLUMNS; i++) for (let j = 0; j < ROWS; j++) {
      const u = ((i + 0.5) / COLUMNS - 0.5) * width, v = ((j + 0.5) / ROWS - 0.5) * height;
      // From just outside the pane, past its own frame.
      if (reach(placeOn(lit, u, v, 0.25), toSun, above, 60, 60) < 60) continue;
      lit.low = Math.min(lit.low, u - width / COLUMNS / 2); lit.high = Math.max(lit.high, u + width / COLUMNS / 2); lit.bottom = Math.min(lit.bottom, v - height / ROWS / 2); lit.top = Math.max(lit.top, v + height / ROWS / 2);
    }
    if (lit.low < lit.high) panes.push(lit);
  }
  const size = (p: Lit): number => (p.high - p.low) * (p.top - p.bottom) * p.strength;
  return panes.sort((a, b) => size(b) - size(a)).slice(0, limit).flatMap((lit) => follow(lit, toSun, occluders) ?? []);
}

/** The depth of everything solid behind this pixel, if the pass being drawn knows it. */
const solidDepth = (builder: NodeBuilder): F | undefined => (builder.context as { solidDepth?: F }).solidDepth;
/** Between the values that hold in the middles of four quarters, at a place from -1 to 1. */
const quarter = (values: V4, at: F): F => dot(values, vec4(-0.75, -0.25, 0.25, 0.75).sub(at.clamp(-0.75, 0.75)).abs().mul(-2).add(1).max(0)) as unknown as F;

/**
 * Sunlight standing in the air of a room: a soft, additive volume behind each sunlit pane, in one draw. The way of the view ray through it is solved,
 * not marched along the depth buffer, so it is the same in both eyes and works without any post pass.
 */
export class Sunbeams implements Disposable {
  readonly mesh: Mesh;
  private readonly scope = new ResourceScope();
  private readonly geometry: InstancedBufferGeometry;
  private readonly place: InstancedBufferAttribute;
  private readonly span: InstancedBufferAttribute;
  private readonly rows: InstancedBufferAttribute;
  private readonly columns: InstancedBufferAttribute;
  private readonly toSun = uniform(new Vector3(0, 1, 0));
  private readonly light = uniform(new Color());
  private readonly shown = uniform(1);
  /** What a metre adds to the scene, before the camera. */
  private dust = 0;
  /** The same clipped shafts also constrain any visible airborne particles. */
  lit: readonly Beam[] = [];

  constructor(private readonly plan: HomePlan, private readonly limit: number) {
    const geometry = this.geometry = this.scope.own(new InstancedBufferGeometry()), corners: number[] = [];
    for (let i = 0; i < 8; i++) corners.push(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : 0);
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(corners), 3));
    geometry.setIndex([0, 1, 3, 0, 3, 2, 4, 7, 5, 4, 6, 7, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3, 2, 3, 7, 2, 7, 6, 0, 4, 5, 0, 5, 1]);
    // xyz of the lit part's middle, w = floor height; then the half width along the pane (x and z), half height, strength.
    const each = (name: string): InstancedBufferAttribute => {
      const made = new InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(DynamicDrawUsage) as InstancedBufferAttribute;
      geometry.setAttribute(name, made);
      return made;
    };
    this.place = each('beamPlace'); this.span = each('beamSpan'); this.rows = each('beamRows'); this.columns = each('beamColumns');
    geometry.instanceCount = 0;
    geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
    this.mesh = new Mesh(geometry, this.scope.own(this.material()));
    this.mesh.name = 'sunbeams';
    // Too faint for a pool or a polished floor to mirror.
    this.mesh.layers.set(DETAIL_LAYER);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
  }

  /** The sun moved or changed. `level` is its illuminance in scene units; the light through the pane has its color. */
  update(toSun: Vector3, color: Color, level: number): void {
    const beams = level > 0 ? findBeams(this.plan, [toSun.x, toSun.y, toSun.z], this.limit) : [];
    this.lit = beams;
    beams.forEach(({ center, right, halfWidth, halfHeight, floor, strength, rows, columns }, i) => {
      this.place.setXYZW(i, ...center, floor);
      this.span.setXYZW(i, right[0] * halfWidth, right[2] * halfWidth, halfHeight, strength);
      this.rows.setXYZW(i, ...rows);
      this.columns.setXYZW(i, ...columns);
    });
    this.place.needsUpdate = this.span.needsUpdate = this.rows.needsUpdate = this.columns.needsUpdate = true;
    this.geometry.instanceCount = beams.length;
    this.mesh.visible = beams.length > 0;
    this.toSun.value.copy(toSun);
    this.light.value.copy(color).multiplyScalar(level * DUST);
    this.dust = level * DUST;
  }

  /** Holds the beams back while the camera is set for a dark room. */
  expose(exposure: number): void { this.shown.value = 1 / (1 + this.dust * exposure / BRIGHTEST); }

  dispose(): void { this.scope.dispose(); }

  private material(): MeshBasicNodeMaterial {
    const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: BackSide, fog: false });
    material.name = 'sunbeams';
    const [place, span, rows, columns] = ['beamPlace', 'beamSpan', 'beamRows', 'beamColumns'].map((name) => attribute<'vec4'>(name, 'vec4')) as unknown as [V4, V4, V4, V4], corner = attribute<'vec3'>('position', 'vec3') as unknown as V3;
    const along = this.toSun.negate() as unknown as V3, farthest = max(max(rows.x, rows.y), max(rows.z, rows.w)) as unknown as F;
    material.positionNode = Fn(() => {
      const pane = place.xyz.add(vec3(span.x.mul(corner.x), span.z.mul(corner.y), span.y.mul(corner.x))).toVar();
      return pane.add(along.mul(min(pane.y.sub(place.w).max(0).div(this.toSun.y.max(0.02)), farthest).mul(corner.z)));
    })();
    // The far side of a beam often lies inside what the beam falls on, and hidden there it would take the light before it along. Where the depth of the scene is known,
    // the light ends at that, and its far side is drawn before everything.
    material.vertexNode = Fn((builder: NodeBuilder) => {
      const at = (modelViewProjection as unknown as V4).toVar();
      return solidDepth(builder) ? vec4(at.xy, (builder.renderer as unknown as { reversedDepthBuffer: boolean }).reversedDepthBuffer ? at.w : 0, at.w) : at;
    })() as unknown as V4;
    const middle = varying(place) as unknown as V4, extent = varying(span) as unknown as V4, tall = varying(rows) as unknown as V4, broad = varying(columns) as unknown as V4, longest = varying(farthest) as unknown as F;
    // Light that hides nothing: a picture developed surface by surface needs to know that it is added to what lies behind it.
    material.outputNode = Fn((builder: NodeBuilder) => {
      const eye = cameraPosition.toVar(), ray = positionWorld.sub(eye).toVar(), back = ray.length().toVar(), dir = ray.div(back).toVar(), solid = solidDepth(builder);
      const far = solid ? (getViewPosition(screenUV, solid, cameraProjectionMatrixInverse) as unknown as V3).length() : back;
      const wide = vec3(extent.x, 0, extent.y).toVar(), half = wide.length().max(1e-3).toVar(), right = wide.div(half).toVar(), out = vec3(right.z.negate(), 0, right.x).toVar();
      // Every point belongs to the point of the pane its light came through. That is linear along the view ray, so its way in and out can be solved.
      const steep = dot(along, out).toVar(), guard = steep.abs().max(0.02).mul(steep.lessThan(0).select(float(-1), float(1))).toVar();
      const onPane = (v: V3): V3 => {
        const depth = dot(v, out).div(guard).toVar(), at = v.sub(along.mul(depth));
        return vec3(dot(at, right).div(half), at.y.div(extent.z.max(1e-3)), depth) as unknown as V3;
      };
      const start = onPane(eye.sub(middle.xyz) as unknown as V3).toVar(), slope = onPane(dir as unknown as V3).toVar();
      const slab = (a: F, b: F): { enter: F; leave: F } => {
        const inverse = float(1).div(b.abs().max(1e-5).mul(b.lessThan(0).select(float(-1), float(1)))), p = float(-1).sub(a).mul(inverse).toVar(), q = float(1).sub(a).mul(inverse).toVar();
        return { enter: min(p, q) as unknown as F, leave: max(p, q) as unknown as F };
      };
      const across = slab(start.x as unknown as F, slope.x as unknown as F), upright = slab(start.y as unknown as F, slope.y as unknown as F), onward = slab(start.z.div(longest).mul(2).sub(1) as unknown as F, slope.z.div(longest).mul(2) as unknown as F);
      const enter = max(max(max(across.enter, upright.enter), onward.enter), 0.05).toVar(), leave = min(min(min(across.leave, upright.leave), onward.leave), far).toVar(), way = leave.sub(enter).max(0).toVar(), sum = float(0).toVar();
      If(way.greaterThan(0), () => {
        Loop(STEPS, ({ i }: { i: Node<'int'> }) => {
          const t = enter.add(way.mul(i.toFloat().add(0.5).div(STEPS))).toVar(), at = start.add(slope.mul(t)).toVar();
          const edge = smoothstep(1, 0.55, at.x.abs()).mul(smoothstep(1, 0.55, at.y.abs())), lands = min(quarter(tall, at.y as unknown as F), quarter(broad, at.x as unknown as F));
          // Thins out with the distance from the pane, and close to the viewer, who would otherwise look through a wall of light.
          sum.addAssign(edge.mul(smoothstep(0, 0.25, at.z)).mul(smoothstep(-0.2, 0.2, lands.sub(at.z))).mul(exp(at.z.mul(-0.32))).mul(smoothstep(0.3, 1.8, t)));
        });
      });
      // Dust throws light mostly onward: beams are brightest against the sun.
      const cosine = dot(dir, this.toSun), g = 0.55, phase = float(1 - g * g).div(pow(float(1 + g * g).sub(cosine.mul(2 * g)), 1.5));
      return vec4(this.light.mul(this.shown).mul(windowLight).mul(sum.mul(way).div(STEPS).mul(phase).mul(extent.w)), 0);
    })() as unknown as V4;
    return material;
  }
}
