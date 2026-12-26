import { BufferAttribute, Group, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three/webgpu';
import type { TierFeatures } from '../core/features';
import type { ResourceScope } from '../core/ResourceScope';
import { DETAIL_LAYER } from '../rendering/layers';
import type { HomeMaterials } from './HomeMaterials';
import { modelLights, modelMaterial } from './models/modelMaterial';
import type { Roll } from './plan';

/** Marbles on their way: each follows its track at the times written in it, and begins again at the end. */
export class Rolling {
  readonly group = new Group();
  private readonly balls: readonly { mesh: Mesh; track: Roll['track']; long: number; r: number }[];

  constructor(rolls: readonly Roll[], materials: HomeMaterials, features: TierFeatures, scope: ResourceScope) {
    const lights = modelLights(materials, false);
    this.group.name = 'rolling';
    this.balls = rolls.map(({ zone, track, r, color }) => {
      const source = new MeshStandardMaterial({ color, roughness: 0.08 }), geometry = scope.own(new SphereGeometry(r, 20, 14)), n = geometry.getAttribute('position').count;
      // The same signs that a home's own walls carry: no tint, and the room whose light falls on it.
      geometry.setAttribute('paint', new BufferAttribute(new Uint8Array(n * 4).map((_, i) => (i % 4 === 3 ? 64 + zone : 128)), 4, true));
      const mesh = new Mesh(geometry, scope.own(modelMaterial(source, materials, features, lights, false)));
      source.dispose(); mesh.layers.set(DETAIL_LAYER); mesh.name = 'marble';
      this.group.add(mesh);
      return { mesh, track, r, long: track.at(-1)!.t };
    });
    this.update(0);
  }

  update(elapsed: number): void {
    for (const { mesh, track, long } of this.balls) {
      const t = elapsed % long;
      let i = 1;
      while (i < track.length - 1 && track[i]!.t < t) i++;
      const from = track[i - 1]!, to = track[i]!, k = to.t > from.t ? Math.min(1, Math.max(0, (t - from.t) / (to.t - from.t))) : 0;
      mesh.position.lerpVectors(new Vector3(...from.at), new Vector3(...to.at), k);
    }
  }
}
