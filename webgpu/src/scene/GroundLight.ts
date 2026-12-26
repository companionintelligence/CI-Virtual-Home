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

/** Metres over which the grid gives way to open land, and heights above the ground between which a crown rises out of what lies on it. */
const EDGE = 1.5, LOW = 1.2, HIGH = 4;
/** Metres above the land between which a thing no longer lies on it: a lawn on a terrace has the land, and its dark, below itself. */
const CLEAR = { from: 0.15, to: 0.35 };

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
  private light: { field: LightField; data: Uint16Array; texture: DataTexture } | null = null;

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

  /** `height`: of the ground at a place. */
  load(field: LightField | null, height: (x: number, z: number) => number): void {
    this.light?.texture.dispose();
    this.light = null;
    for (const map of this.maps) map.value = this.open;
    if (!field) return;
    const { x, z, step, columns, rows } = field.ground, data = new Uint16Array(columns * rows * FIELDS * 4);
    for (let j = 0, i = 3; j < rows * FIELDS; j++) for (let k = 0; k < columns; k++, i += 4) data[i] = DataUtils.toHalfFloat(height(x + k * step, z + j % rows * step));
    this.corner.value.set(x - step / 2, z - step / 2);
    this.span.value.set(columns * step, rows * step);
    this.light = { field, data, texture: shares(data, columns, rows * FIELDS) };
    for (const map of this.maps) map.value = this.light.texture;
  }

  /** Compares the light that has just been mixed, as it is shown in deep shade, with that of the open `sky`. */
  mixed(sky: Rgb, fire: Rgb): void {
    if (!this.light) return;
    const { field: { ground: { map } }, data, texture: sent } = this.light, { x: shade, y: wanted } = openShade.value, per = LIGHT_SCALE / shade, lux: [number, number, number] = [0, 0, 0];
    for (let i = 0; i < map.length; i += 4) {
      // What grows below raised ground sees no light at all: the place beside it counts there.
      if (i > map.length / FIELDS && !(map[i]! | map[i + 1]! | map[i + 2]! | map[i + 3]!)) { data.copyWithin(i, i - 4, i - 1); continue; }
      const flame = DataUtils.fromHalfFloat(map[i + 3]!);
      for (let k = 0; k < 3; k++) lux[k] = DataUtils.fromHalfFloat(map[i + k]!) + flame * fire[k]!;
      const brighter = madeUp(luminance(lux) * per, wanted);
      for (let k = 0; k < 3; k++) data[i + k] = DataUtils.toHalfFloat(Math.min(6e4, lux[k]! * brighter / Math.max(1e-6, sky[k]!)));
    }
    sent.needsUpdate = true;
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
