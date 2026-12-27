import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat, Vector2 } from 'three/webgpu';
import { float, positionWorld, select, texture, uniform, vec2 } from 'three/tsl';
import type { Disposable } from '../core/ResourceScope';
import type { Aabb } from './geometry/MeshBuilder';
import type { F, V2 } from '../rendering/materials/patterns';

/** Points across and along, and metres of land around a home that count as well. */
const POINTS = 64, AROUND = 6;
/** Metres above the ground of whatever stands beyond. */
const FAR = 50;

/** The height of the land around a home, for what the rain throws up from it. It is read where the corners of a surface are placed and costs a pixel nothing. */
export class GroundHeight implements Disposable {
  private readonly data = new Uint16Array(POINTS * POINTS);
  private readonly map = new DataTexture(this.data, POINTS, POINTS, RedFormat, HalfFloatType);
  private readonly corner = uniform(new Vector2());
  private readonly span = uniform(new Vector2(1, 1));
  /** Metres that a corner stands above the ground below it. */
  readonly above: F;

  constructor() {
    this.map.name = 'ground.height';
    this.map.magFilter = this.map.minFilter = LinearFilter;
    const at = (positionWorld.xz as unknown as V2).sub(this.corner as unknown as V2).div(this.span as unknown as V2), within = at.x.greaterThan(0).and(at.x.lessThan(1)).and(at.y.greaterThan(0)).and(at.y.lessThan(1));
    const place = at.mul(POINTS - 1).add(0.5).div(POINTS);
    this.above = select(within, positionWorld.y.sub((texture(this.map, vec2(place)).level(float(0)) as unknown as { r: F }).r), float(FAR)) as unknown as F;
  }

  load({ min, max }: Aabb, height: (x: number, z: number) => number): void {
    const x = min[0] - AROUND, z = min[2] - AROUND, w = max[0] - min[0] + 2 * AROUND, d = max[2] - min[2] + 2 * AROUND;
    for (let j = 0, i = 0; j < POINTS; j++) for (let k = 0; k < POINTS; k++) this.data[i++] = DataUtils.toHalfFloat(height(x + w * k / (POINTS - 1), z + d * j / (POINTS - 1)));
    this.corner.value.set(x, z);
    this.span.value.set(w, d);
    this.map.needsUpdate = true;
  }

  dispose(): void { this.map.dispose(); }
}
