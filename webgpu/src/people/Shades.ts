import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshBasicNodeMaterial, type Node } from 'three/webgpu';
import { attribute, smoothstep, uv } from 'three/tsl';
import type { Disposable } from '../core/ResourceScope';
import { DETAIL_LAYER } from '../rendering/layers';
import type { Figure } from './Figure';

type F = Node<'float'>;
/** Patches of shade for one figure: one under each shoe and a wide faint one under the body. */
const EACH = 3;
/** Metres over the ground, as for the shade of furniture. */
const LIFT = 0.004;
/** How far shade reaches from the middle of a shoe and of a body, and how dark it is there. */
const SHOE = 0.17, SHOE_DARK = 0.5, BODY = 0.52, BODY_DARK = 0.2;

/** The shade of figures on what they stand on. The light worked out beforehand knows nothing of them, and without it they would float. */
export class Shades implements Disposable {
  readonly mesh: Mesh;
  private readonly places: BufferAttribute;
  private readonly darks: BufferAttribute;

  constructor(private readonly most: number) {
    const n = most * EACH, corners = new Float32Array(n * 8), indices = new Uint16Array(n * 6), geometry = new BufferGeometry(), material = new MeshBasicNodeMaterial({ color: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    for (let i = 0; i < n; i++) { corners.set([-1, -1, -1, 1, 1, 1, 1, -1], i * 8); indices.set([0, 1, 2, 0, 2, 3].map((k) => i * 4 + k), i * 6); }
    this.places = new BufferAttribute(new Float32Array(n * 12), 3); this.darks = new BufferAttribute(new Float32Array(n * 4), 1);
    this.places.setUsage(DynamicDrawUsage); this.darks.setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', this.places); geometry.setAttribute('uv', new BufferAttribute(corners, 2)); geometry.setAttribute('dark', this.darks); geometry.setIndex(new BufferAttribute(indices, 1));
    material.opacityNode = smoothstep(0, 1, uv().length()).oneMinus().mul(attribute<'float'>('dark', 'float')) as unknown as F;
    material.name = 'shades';
    this.mesh = new Mesh(geometry, material);
    this.mesh.name = 'shades'; this.mesh.renderOrder = -1; this.mesh.frustumCulled = false; this.mesh.layers.set(DETAIL_LAYER);
  }

  /** `at`: which figure; `lift`: metres that its storey stands above its place; `share`: how much of it is there. */
  set(at: number, figure: Figure | null, lift = 0, share = 1): void {
    if (at >= this.most) return;
    const place = this.places.array as Float32Array, dark = this.darks.array as Float32Array;
    for (let k = 0; k < EACH; k++) {
      const i = at * EACH + k, foot = figure?.gait.feet[Math.min(k, 1) as 0 | 1];
      if (!figure || !foot || share <= 0) { dark.fill(0, i * 4, i * 4 + 4); continue; }
      const shoe = k < 2, { walker } = figure, size = shoe ? SHOE : BODY, high = shoe ? Math.max(0, foot.ankle[1] - walker.at[1] - 0.09 * figure.rig.scale) : 0, stairs = !shoe && walker.climbs() ? 0 : 1, yaw = shoe ? foot.yaw : walker.yaw, s = Math.sin(yaw), c = Math.cos(yaw), ahead = shoe ? 0.055 : -0.02 - 0.18 * figure.seated;
      const [x, z] = shoe ? [foot.ankle[0] + s * ahead, foot.ankle[2] + c * ahead] : [walker.at[0] + s * ahead, walker.at[2] + c * ahead], y = (shoe ? foot.swing === null ? foot.at[1] : Math.min(foot.at[1], foot.to[1]) : walker.at[1]) + LIFT * (shoe ? 1.4 : 1) + lift, wide = shoe ? size * 0.62 : size, long = shoe ? size : size * 0.8;
      [[-1, -1], [-1, 1], [1, 1], [1, -1]].forEach(([u, v], q) => { place[(i * 4 + q) * 3] = x + c * u! * wide + s * v! * long; place[(i * 4 + q) * 3 + 1] = y; place[(i * 4 + q) * 3 + 2] = z - s * u! * wide + c * v! * long; });
      dark.fill((shoe ? SHOE_DARK * Math.max(0, 1 - high / 0.16) : BODY_DARK * stairs) * share, i * 4, i * 4 + 4);
    }
    this.places.needsUpdate = this.darks.needsUpdate = true;
  }
  dispose(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as MeshBasicNodeMaterial).dispose(); }
}
