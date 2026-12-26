import { DataTexture, DataUtils, EnvironmentNode, HalfFloatType, LinearFilter, MeshStandardNodeMaterial, RGBAFormat, Vector2, type Node, type NodeBuilder, type Object3D, type TextureNode } from 'three/webgpu';
import { mix, positionWorld, smoothstep, texture, uniform, vec2, vec3 } from 'three/tsl';
import type { Disposable } from '../core/ResourceScope';
import { LIGHT_SCALE } from '../core/photometry';
import { madeUp } from '../core/shade';
import { openShade } from '../rendering/toneMapping';
import { FIELDS } from '../light/layout';
import type { LightField } from '../light/LightField';
import type { F, V2, V3 } from '../rendering/materials/patterns';
import type { V4 } from '../rendering/materials/finishSurface';
import { luminance, type Rgb } from './atmosphere';
import type { Aabb } from './geometry/MeshBuilder';
import { fillIn, groundNormal } from './groundNormal';

/** Metres over which the grid gives way to open land, and heights above the ground between which a crown rises out of what lies on it. */
const EDGE = 1.5, LOW = 1.2, HIGH = 4;
/** Metres above the land between which a thing no longer lies on it: a lawn on a terrace has the land, and its dark, below itself. */
const CLEAR = { from: 0.15, to: 0.35 };
/** How bright open land is against the sky over it, as a slope sees both. */
const LAND = 0.2;
/** Ground under a building has less than this share of the open sky's light. */
const COVERED = 0.25;

/** The ambient light of the open sky, made dimmer or brighter by what stands around. */
class Overcast extends EnvironmentNode {
  constructor(sky: Node, private readonly share: V3) { super(sky); }
  override setup(builder: NodeBuilder): null {
    super.setup(builder);
    const { irradiance, radiance } = builder.context as unknown as { irradiance: V3; radiance: V3 };
    irradiance.mulAssign(this.share);
    // Lamps brighten the ground, but the sky it mirrors stays what it is.
    radiance.mulAssign(this.share.min(1));
    return null;
  }
}

/**
 * Light on the land around a home and on the plants there, computed beforehand: darker along walls and under trees, warm where windows shine at night. Both take their
 * light from the open sky, and this says how much of it arrives.
 */
export class GroundLight implements Disposable {
  private readonly open: DataTexture;
  /** One map for both, read at the land and at the plants. */
  private readonly maps: readonly TextureNode[];
  private readonly corner = uniform(new Vector2());
  private readonly span = uniform(new Vector2(1, 1));
  private readonly shares: readonly V3[];
  private readonly shaded = new WeakSet<object>();
  private light: { field: LightField; data: Uint16Array; texture: DataTexture; /** On a slope: per place how much more of the sky level ground sees. */ leaning: Float32Array | null } | null = null;
  /** Buildings that have made way for an opened home, and with what the light was last mixed. */
  private gone: readonly Aabb[] = [];
  private last: [sky: Rgb, fire: Rgb] | null = null;

  constructor() {
    this.open = shares(Uint16Array.from([1, 1, 1, -1e4], (v) => DataUtils.toHalfFloat(v)), 1, 1);
    const at = (positionWorld.xz as unknown as V2).sub(this.corner as unknown as V2).div(this.span as unknown as V2).toVar() as unknown as V2;
    this.maps = Array.from({ length: FIELDS }, (_, field) => texture(this.open, vec2(at.x, at.y.add(field).div(FIELDS))) as unknown as TextureNode);
    const rim = at.oneMinus().min(at).mul(this.span as unknown as V2).toVar() as unknown as V2, within = smoothstep(0, EDGE, rim.x.min(rim.y) as unknown as F);
    this.shares = this.maps.map((map, field) => {
      const here = map as unknown as V4, up = positionWorld.y.sub(here.w).toVar() as unknown as F, over = map.sample(vec2(at.x, at.y.add(1).div(FIELDS))) as unknown as V4;
      const light = field ? here.xyz : mix(here.xyz, over.xyz, smoothstep(CLEAR.from, CLEAR.to, up));
      return mix(vec3(1), light, within.mul(smoothstep(HIGH, LOW, up))) as unknown as V3;
    });
  }

  /** `height`: of the ground at a place. `built`: where nobody sees it, on a lot that is not level. */
  load(field: LightField | null, height: (x: number, z: number) => number, built: ((x: number, z: number) => boolean) | null = null): void {
    this.light?.texture.dispose();
    this.light = this.last = null;
    this.gone = [];
    for (const map of this.maps) map.value = this.open;
    if (!field) return;
    const { x, z, step, columns, rows } = field.ground, data = new Uint16Array(columns * rows * FIELDS * 4), heights = Float32Array.from({ length: columns * rows }, (_, i) => height(x + i % columns * step, z + Math.floor(i / columns) * step));
    if (built) fillIn(columns, rows, (i) => !built(x + i % columns * step, z + Math.floor(i / columns) * step), (i, from) => { heights[i] = heights[from]!; });
    for (let i = 0; i < columns * rows * FIELDS; i++) data[i * 4 + 3] = DataUtils.toHalfFloat(heights[i % heights.length]!);
    this.corner.value.set(x - step / 2, z - step / 2);
    this.span.value.set(columns * step, rows * step);
    // A slope turns away from a part of the sky, which the light worked out for it knows, and the open sky it is compared with has to know as well.
    const kept = (v: number, end: number): number => Math.min(end - 1, Math.max(0, v)), near = (k: number, j: number): number => heights[kept(j, rows) * columns + kept(k, columns)]! / step;
    const leaning = built ? heights.map((_, i) => { const up = groundNormal(near, i % columns, Math.floor(i / columns), 1)[1]; return 2 / (1 + up + (1 - up) * LAND); }) : null;
    this.light = { field, data, texture: shares(data, columns, rows * FIELDS), leaning };
    for (const map of this.maps) map.value = this.light.texture;
  }

  /** Compares the light that has just been mixed, as it is shown in deep shade, with that of the open `sky`. */
  mixed(sky: Rgb, fire: Rgb): void {
    this.last = [sky, fire];
    if (!this.light) return;
    const { field: { ground: { map } }, data, texture: sent, leaning } = this.light, { x: shade, y: wanted } = openShade.value, per = LIGHT_SCALE / shade, lux: [number, number, number] = [0, 0, 0];
    for (let i = 0; i < map.length; i += 4) {
      // What grows below raised ground sees no light at all: the place beside it counts there.
      if (i > map.length / FIELDS && !(map[i]! | map[i + 1]! | map[i + 2]! | map[i + 3]!)) { data.copyWithin(i, i - 4, i - 1); continue; }
      const flame = DataUtils.fromHalfFloat(map[i + 3]!);
      for (let k = 0; k < 3; k++) lux[k] = DataUtils.fromHalfFloat(map[i + k]!) + flame * fire[k]!;
      const brighter = madeUp(luminance(lux) * per, wanted) * (leaning?.[i / 4] ?? 1);
      for (let k = 0; k < 3; k++) data[i + k] = DataUtils.toHalfFloat(Math.min(6e4, lux[k]! * brighter / Math.max(1e-6, sky[k]!)));
    }
    if (this.gone.length > 0) this.uncover();
    sent.needsUpdate = true;
  }

  /** `gone`: the buildings around the lot that have made way. The ground they stood on never saw the sky; it gets the light of the ground beside it. */
  clear(gone: readonly Aabb[]): void {
    if (gone.length === 0 && this.gone.length === 0) return;
    this.gone = gone;
    if (this.last) this.mixed(...this.last);
  }

  private uncover(): void {
    const { field: { ground: { x, z, step, columns, rows } }, data } = this.light!, from = Int32Array.from({ length: columns * rows }, (_, i) => i);
    const share = (i: number): number => (DataUtils.fromHalfFloat(data[i * 4]!) + DataUtils.fromHalfFloat(data[i * 4 + 1]!) + DataUtils.fromHalfFloat(data[i * 4 + 2]!)) / 3;
    fillIn(columns, rows, (i) => share(i) >= COVERED, (i, beside) => { from[i] = from[beside]!; });
    from.forEach((source, i) => {
      const px = x + i % columns * step, pz = z + Math.floor(i / columns) * step;
      if (source !== i && this.gone.some(({ min, max }) => px > min[0] && px < max[0] && pz > min[2] && pz < max[2])) data.copyWithin(i * 4, source * 4, source * 4 + 3);
    });
  }

  /** Puts everything below `land` that is lit by the open sky under this light. */
  shade(land: Object3D): void {
    land.traverse((object) => {
      for (const material of [(object as unknown as { material?: unknown }).material ?? []].flat()) {
        if (!(material instanceof MeshStandardNodeMaterial) || this.shaded.has(material)) continue;
        this.shaded.add(material);
        const share = this.shares[material.name.startsWith('plants') ? 1 : 0]!, own = material as unknown as { setupEnvironment(builder: NodeBuilder): Node | null }, before = own.setupEnvironment;
        own.setupEnvironment = (builder) => { const node = before.call(material, builder); return node instanceof EnvironmentNode && node.envNode ? new Overcast(node.envNode, share) as unknown as Node : node; };
      }
    });
  }

  dispose(): void {
    this.light?.texture.dispose();
    this.light = null;
    this.open.dispose();
  }
}

/** Shares of the open sky's light per color, and the height of the ground. */
function shares(data: Uint16Array, columns: number, rows: number): DataTexture {
  const map = new DataTexture(data as Uint16Array<ArrayBuffer>, columns, rows, RGBAFormat, HalfFloatType);
  map.name = 'light.ground';
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}
