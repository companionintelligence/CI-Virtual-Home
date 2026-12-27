import { Mesh, MeshBasicNodeMaterial, PlaneGeometry, Quaternion, Vector3, type Node } from 'three/webgpu';
import { float, fwidth, max, min, mix, smoothstep, toneMappingExposure, uniform, uv, vec2, vec3 } from 'three/tsl';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Vec3 } from '../scene/geometry/MeshBuilder';

/** Which way is up from the ground somewhere, and how far it bulges over a level disc that lies on it. */
export interface Lie { up: Vec3; over: number }
const UP: Vec3 = [0, 1, 0];
type F = Node<'float'>; type V2 = Node<'vec2'>;

/** The ring on the floor where someone is about to stand. When they cannot, it is red and crossed out, so color is not all that tells. */
export class FloorMarker implements Disposable {
  readonly mesh: Mesh;
  private readonly scope = new ResourceScope();
  private readonly level = uniform(0);
  private readonly refused = uniform(0);
  private readonly points = uniform(0);

  constructor() {
    const p = uv().sub(0.5).mul(2).toVar() as unknown as V2, r = p.length().toVar() as unknown as F, soft = fwidth(r).mul(1.2).add(0.004) as unknown as F;
    const below = (value: F, edge: number): F => smoothstep(float(edge).sub(soft), float(edge).add(soft), value).oneMinus() as unknown as F, band = (value: F, a: number, b: number): F => below(value, b).mul(below(value, a).oneMinus()) as unknown as F;
    const ring = band(r, 0.68, 0.78), glow = band(r, 0, 0.7).mul(r.mul(r)).mul(0.28), dot = below(r, 0.1);
    // An arrowhead outside the ring, towards -Z of the mesh.
    const tip = max(p.x.abs().sub(float(0.99).sub(p.y).mul(1.15)), float(0.82).sub(p.y)) as unknown as F, arrow = below(tip.add(1) as unknown as F, 1).mul(this.points);
    const q = vec2(p.x.add(p.y), p.x.sub(p.y)).mul(Math.SQRT1_2).abs().toVar() as unknown as V2, cross = below(min(q.x, q.y) as unknown as F, 0.05).mul(below(max(q.x, q.y) as unknown as F, 0.36));
    const material = this.scope.own(new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false }));
    material.name = 'floor.marker';
    // Divided by the exposure, so it is as bright at noon as at night.
    material.colorNode = mix(vec3(0.86, 0.93, 1), vec3(1, 0.2, 0.12), this.refused).div(toneMappingExposure as unknown as F);
    material.opacityNode = max(max(ring, glow), mix(max(dot, arrow), cross, this.refused)).mul(this.level).mul(0.95);
    this.mesh = new Mesh(this.scope.own(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), material);
    this.mesh.name = 'floor.marker';
    this.mesh.renderOrder = 20;
    this.mesh.visible = false;
    this.scope.defer(() => this.mesh.removeFromParent());
  }

  /** Shows it on the floor at a point, `size` metres across. With a heading it also tells which way one will face. On a slope it lies as the ground does. */
  show([x, y, z]: Vec3, valid: boolean, { size = 0.7, heading = null as number | null, level = 1, lies = null as Lie | null } = {}): void {
    const { mesh } = this, up = lies?.up ?? UP, off = 0.03 * size / 0.7 + (lies?.over ?? 0);
    mesh.position.set(x + up[0] * off, y + up[1] * off, z + up[2] * off); mesh.rotation.set(0, heading ?? 0, 0); mesh.scale.setScalar(size);
    if (lies) mesh.quaternion.premultiply(new Quaternion().setFromUnitVectors(new Vector3(...UP), new Vector3(...up)));
    this.level.value = level; this.refused.value = valid ? 0 : 1; this.points.value = heading !== null && valid ? 1 : 0;
    this.mesh.visible = level > 0.01;
  }
  fade(level: number): void { this.level.value = level; this.mesh.visible = level > 0.01; }
  hide(): void { this.mesh.visible = false; }

  dispose(): void { this.scope.dispose(); }
}
