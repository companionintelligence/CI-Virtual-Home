import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LatheGeometry, Mesh, MeshBasicNodeMaterial, PlaneGeometry, SphereGeometry, Vector2, Vector3, type Node } from 'three/webgpu';
import { abs, atan, attribute, cross, float, fract, fwidth, max, mix, normalWorld, normalize, positionGeometry, smoothstep, step, time, uniform, uv, vec3 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { displayed } from './display';

type F = Node<'float'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;
const v3 = (n: unknown): V3 => n as V3;

/** Everything held in a headset is drawn over the panel, which is drawn over the home. */
export const PANEL_ORDER = 9_000;
const HANDS_ORDER = PANEL_ORDER + 10;

/** Something small that belongs to the wearer rather than to the home: it takes no light and no shadow, and reads the same at noon and at night. */
abstract class Prop implements Disposable {
  readonly mesh: Mesh;
  protected readonly scope = new ResourceScope();

  constructor(name: string, geometry: BufferGeometry, protected readonly material: MeshBasicNodeMaterial, order: number) {
    this.mesh = new Mesh(this.scope.own(geometry), this.scope.own(material));
    this.mesh.name = material.name = name;
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = order;
    this.scope.defer(() => this.mesh.removeFromParent());
  }

  hide(): void { this.mesh.visible = false; }
  dispose(): void { this.scope.dispose(); }
}

const POINTS = 56;

/** A line from the hand: towards a button it ends well before what is written there, along the way of a teleport it flows in dashes. */
export class Beam extends Prop {
  private readonly flow = uniform(0);
  private readonly length = uniform(1);
  private readonly refused = uniform(0);

  constructor() {
    const geometry = new BufferGeometry(), index: number[] = [];
    for (let i = 0; i < POINTS - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(POINTS * 6), 3).setUsage(DynamicDrawUsage));
    // Metres from the hand, and -1 or 1 across.
    geometry.setAttribute('along', new BufferAttribute(new Float32Array(POINTS * 4), 2).setUsage(DynamicDrawUsage));
    geometry.setIndex(index);
    super('xr.beam', geometry, new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: DoubleSide }), HANDS_ORDER);
    const place = attribute<'vec2'>('along', 'vec2'), edge = smoothstep(0.4, 1, abs(place.y) as unknown as F).oneMinus() as unknown as F;
    const dash = smoothstep(0.24, 0.34, abs(fract(place.x.mul(8).sub(time.mul(1.4)) as unknown as F).sub(0.5)) as unknown as F).oneMinus() as unknown as F;
    this.material.colorNode = displayed(v3(mix(vec3(0.9, 0.96, 0.97), vec3(0.93, 0.3, 0.2), this.refused)));
    const ending = smoothstep(0.15, 0.6, place.x.div(this.length)).oneMinus() as unknown as F;
    this.material.opacityNode = edge.mul(smoothstep(0.02, 0.12, place.x)).mul(mix(ending.mul(0.8), dash.mul(0.95), this.flow));
  }

  /** Draws it through points of the room, broad enough to be seen from the eye. */
  show(points: readonly Vector3[], eye: Vector3, { flows = false, valid = true } = {}): void {
    const position = this.mesh.geometry.getAttribute('position') as BufferAttribute, along = this.mesh.geometry.getAttribute('along') as BufferAttribute, n = Math.min(POINTS, points.length);
    if (n < 2) { this.hide(); return; }
    const way = new Vector3(), side = new Vector3();
    let run = 0;
    for (let i = 0; i < n; i++) {
      const p = points[i]!, a = points[Math.max(0, i - 1)]!, b = points[Math.min(n - 1, i + 1)]!;
      if (i > 0) run += p.distanceTo(a);
      side.copy(p).sub(eye);
      const wide = 0.0022 + side.length() * 0.0013;
      side.cross(way.subVectors(b, a)).normalize().multiplyScalar(wide);
      position.setXYZ(i * 2, p.x - side.x, p.y - side.y, p.z - side.z); position.setXYZ(i * 2 + 1, p.x + side.x, p.y + side.y, p.z + side.z);
      along.setXY(i * 2, run, -1); along.setXY(i * 2 + 1, run, 1);
    }
    position.needsUpdate = along.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, (n - 1) * 6);
    this.flow.value = flows ? 1 : 0; this.refused.value = valid ? 0 : 1; this.length.value = Math.max(0.01, run);
    this.mesh.visible = true;
  }
}

/** The dot where a ray meets the panel, with a ring that fills while a look rests on a button: light with a dark rim, to be seen on any panel. */
export class Cursor extends Prop {
  private readonly progress = uniform(0);

  constructor() {
    super('xr.cursor', new PlaneGeometry(1, 1), new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false }), HANDS_ORDER + 1);
    const p = uv().sub(0.5).mul(2), r = p.length().toVar() as unknown as F, soft = fwidth(r).mul(1.2) as unknown as F, turn = atan(p.x.negate(), p.y.negate()).div(2 * Math.PI).add(0.5) as unknown as F, filled = step(turn, this.progress);
    const within = (from: F, reach: number): F => smoothstep(reach, float(reach).add(soft), from).oneMinus() as unknown as F, ring = abs(r.sub(0.72)) as unknown as F;
    this.material.colorNode = displayed(v3(mix(vec3(0.04, 0.13, 0.18), vec3(0.96), max(within(r, 0.3), within(ring, 0.1)))));
    this.material.opacityNode = max(within(r, 0.44), within(ring, 0.2).mul(filled)) as unknown as F;
  }

  /** `width` is in metres; `rest` is the share of the wait that has passed. */
  show(at: Vector3, eye: Vector3, width: number, rest = 0): void {
    this.mesh.position.copy(at); this.mesh.scale.setScalar(width); this.progress.value = rest;
    // Within the room, whatever way that lies in the home.
    this.mesh.up.set(0, 1, 0); this.mesh.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), eye.clone().sub(at).normalize());
    this.mesh.visible = true;
  }
}

/** Light from above, for things without any. */
const shaped = (color: V3): V3 => displayed(v3(color.mul(normalWorld.y.mul(0.32).add(0.68))));

/** A plain controller of our own shape, so nothing has to be fetched to show where the hand is. */
export class Wand extends Prop {
  constructor() {
    const profile = [[0, -0.062], [0.0115, -0.06], [0.0165, -0.05], [0.0155, -0.01], [0.0152, 0.018], [0.0205, 0.034], [0.0235, 0.046], [0.0215, 0.057], [0.013, 0.0625], [0, 0.0635]].map(([r, y]) => new Vector2(r, y));
    super('xr.controller', new LatheGeometry(profile, 24).rotateX(-Math.PI / 2), new MeshBasicNodeMaterial({ fog: false }), 0);
    const light = smoothstep(0.0025, 0.0035, abs(positionGeometry.z.add(0.043))).oneMinus();
    this.material.colorNode = mix(shaped(v3(vec3(0.2, 0.27, 0.29))), displayed(v3(vec3(0.77, 0.91, 0.86))), light);
  }

  show(frame: XRFrame, grip: XRSpace, space: XRReferenceSpace): void {
    const pose = frame.getPose(grip, space);
    this.mesh.visible = pose !== undefined && pose !== null;
    if (!pose) return;
    const { position: p, orientation: q } = pose.transform;
    this.mesh.position.set(p.x, p.y, p.z); this.mesh.quaternion.set(q.x, q.y, q.z, q.w);
  }
}

/** Joints that belong together, by their place in the list every hand reports: the wrist, four for the thumb, five for each finger. */
const BONES: readonly (readonly [number, number])[] = [[0, 1], [1, 2], [2, 3], [3, 4], ...[5, 10, 15, 20].flatMap((f) => [[0, f], [f, f + 1], [f + 1, f + 2], [f + 2, f + 3], [f + 3, f + 4]] as const), [1, 6], [6, 11], [11, 16], [16, 21], [5, 10], [10, 15], [15, 20]];

/** A hand drawn as rounded bones from joint to joint. */
export class Hand extends Prop {
  private readonly from: InstancedBufferAttribute;
  private readonly to: InstancedBufferAttribute;

  constructor() {
    const ball = new SphereGeometry(1, 12, 8), geometry = new InstancedBufferGeometry();
    geometry.setIndex(ball.index); geometry.setAttribute('position', ball.getAttribute('position')); geometry.setAttribute('normal', ball.getAttribute('normal'));
    const from = new InstancedBufferAttribute(new Float32Array(BONES.length * 4), 4).setUsage(DynamicDrawUsage), to = new InstancedBufferAttribute(new Float32Array(BONES.length * 4), 4).setUsage(DynamicDrawUsage);
    geometry.setAttribute('boneFrom', from); geometry.setAttribute('boneTo', to);
    geometry.instanceCount = BONES.length;
    super('xr.hand', geometry, new MeshBasicNodeMaterial({ fog: false }), 0);
    this.from = from; this.to = to;
    const a = attribute<'vec4'>('boneFrom', 'vec4') as unknown as V4, b = attribute<'vec4'>('boneTo', 'vec4') as unknown as V4;
    const axis = normalize(b.xyz.sub(a.xyz).add(1e-6)).toVar() as unknown as V3, side = normalize(cross(axis, mix(vec3(0, 1, 0), vec3(1, 0, 0), step(0.9, abs(axis.y))))).toVar() as unknown as V3, other = cross(side, axis);
    const g = positionGeometry, out = side.mul(g.x).add(axis.mul(g.y)).add(other.mul(g.z)).toVar() as unknown as V3, end = step(0.001, g.y);
    // Each half of the ball stays at one end of the bone.
    this.material.positionNode = mix(a.xyz, b.xyz, end).add(out.mul(mix(a.w, b.w, end)));
    this.material.colorNode = displayed(v3(vec3(0.86, 0.9, 0.92).mul(out.y.mul(0.24).add(0.76))));
  }

  show(frame: XRFrame, hand: XRHand, space: XRReferenceSpace): void {
    const joints = [...hand.values()].map((joint) => frame.getJointPose?.(joint, space));
    this.mesh.visible = joints.length === 25 && joints.every((j) => j);
    if (!this.mesh.visible) return;
    BONES.forEach(([i, k], n) => {
      for (const [target, pose] of [[this.from, joints[i]!], [this.to, joints[k]!]] as const) { const { x, y, z } = pose.transform.position; target.setXYZW(n, x, y, z, (pose.radius ?? 0.008) * 0.96); }
    });
    this.from.needsUpdate = this.to.needsUpdate = true;
  }
}
