import { Box3, DirectionalLight, DoubleSide, ShadowNode, Vector2, Vector3, type DepthTexture, type LightShadow, type Material, type Node, type NodeFrame, type Object3D, type OrthographicCamera } from 'three/webgpu';
import { Fn, If, float, floor, min, mix, normalWorldGeometry, reference, select, smoothstep, texture, uniform, vec2, vec4 } from 'three/tsl';
import { CLOSED_LAYER, DETAIL_LAYER } from './layers';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;
type Filter = NonNullable<LightShadow['filterNode']>;
interface Inputs { depthTexture: DepthTexture; shadowCoord: V3; shadow: LightShadow }
interface Builder { renderer: { reversedDepthBuffer: boolean }; material: { receivedShadowPositionNode?: Node | null } }

/** Where one comparison goes, in texels from the middle of the filter, and what it counts for. `f` is the place within the texel, 0 to 1. */
const TAPS: Record<3 | 5, (f: V2) => (readonly [at: V2, weight: V2])[]> = {
  3: (f) => { const a = f.mul(-2).add(3).toVar(), b = f.mul(2).add(1).toVar(); return [[float(2).sub(f).div(a).sub(1), a], [f.div(b).add(1), b]] as unknown as [V2, V2][]; },
  5: (f) => { const a = f.mul(-3).add(4).toVar(), b = f.mul(3).add(1).toVar(); return [[float(3).sub(f.mul(2)).div(a).sub(2), a], [f.add(3).div(7), vec2(7)], [f.div(b).add(2), b]] as unknown as [V2, V2][]; },
};
/** Texels from the middle to where a filter has all but ended. */
const REACH: Record<3 | 5, number> = { 3: 1.7, 5: 2.5 };
/** Metres a surface may lie in front of itself, for curves made of flat faces. */
const SLACK = 0.008;

/**
 * Soft edges without noise: a tent over 3 or 5 texels each way, made of 4 or 9 bilinear comparisons (I. Castano's arrangement). The place looked up is lifted off the
 * surface by as much as the filter is wide, and less the more squarely the light meets it: a flat surface never shades itself, and nothing more than that lift is skipped.
 */
const tentShadow = (size: number, texels: 3 | 5, slack = SLACK): Filter => (Fn as unknown as (body: (inputs: Inputs, builder: Builder) => F) => Filter)(({ depthTexture, shadowCoord, shadow }, { renderer, material }) => {
  const camera = (shadow as unknown as { camera: OrthographicCamera }).camera;
  // Metres per texel, and the depth of a metre.
  const metric = uniform(new Vector2()).onRenderUpdate((_: NodeFrame, self: { value: Vector2 }) => { self.value.set(Math.max(camera.right - camera.left, camera.top - camera.bottom) / size, 1 / (camera.far - camera.near)); }) as unknown as V2;
  const at = shadowCoord.xy.mul(size).toVar(), lift = float(slack).toVar(), grazing = float(1).toVar();
  // Leaves and grass bring a place of their own, already lifted, and normals that are not those of their mesh.
  if (!material.receivedShadowPositionNode) {
    const seen = (reference('matrixWorldInverse', 'mat4', camera) as unknown as { mul(v: Node): { xyz: V3 } }).mul(vec4(normalWorldGeometry, 0)).xyz.toVar() as unknown as V3, normal = seen.mul(select(seen.z.lessThan(0), float(-1), float(1))).toVar() as unknown as V3;
    const off = normal.xy.length().mul(REACH[texels]).toVar();
    at.addAssign(vec2(normal.x, normal.y.negate()).mul(off));
    lift.addAssign(normal.z.mul(off).mul(metric.x));
    // Where light all but misses a surface, a texel covers a metre of it.
    grazing.assign(smoothstep(0.026, 0.056, normal.z));
  }
  // Ground deeper than the map reaches, as under a lake, still takes the shade of what is in it.
  const level = (renderer.reversedDepthBuffer ? shadowCoord.z.add(lift.mul(metric.y)).max(0) : shadowCoord.z.sub(lift.mul(metric.y)).min(1)).toVar();
  const middle = floor(at.add(0.5)).toVar() as unknown as V2, taps = TAPS[texels](at.add(0.5).sub(middle).toVar() as unknown as V2).map(([place, weight]) => [place.toVar(), weight] as const), lit = float(0).toVar();
  for (const [y, tall] of taps) for (const [x, wide] of taps) {
    lit.addAssign((texture(depthTexture, middle.sub(0.5).add(vec2(x.x, y.y)).div(size)) as unknown as { compare(depth: Node): F }).compare(level).mul(wide.x).mul(tall.y));
  }
  return lit.div(texels === 3 ? 16 : 144).mul(grazing) as unknown as F;
});

type Base = new (light: DirectionalLight) => ShadowNode & { light: DirectionalLight; renderShadow(frame: NodeFrame): void; setupShadowFilter(builder: unknown, inputs: Inputs): F; dispose(): void };
/** Shares of the uv square, 0 at its edges. */
const within = ({ x, y }: V3): V2 => min(vec2(x, y), vec2(x, y).oneMinus()) as unknown as V2;

/**
 * A shadow map with both faces of everything in it. With the far faces alone, as is usual, the inside of a wall or a slab counts as lit, and a filter wide enough to reach
 * in there lets a thread of sun through along every ceiling and corner.
 */
class SolidShadow extends (ShadowNode as unknown as Base) {
  override renderShadow(frame: NodeFrame): void {
    frame.scene!.traverse((object) => { if (object.castShadow && 'material' in object) for (const material of [object.material].flat() as Material[]) material.shadowSide ??= DoubleSide; });
    super.renderShadow(frame);
  }
}

/** Metres around the home that have shadows, and how far below and above the home. */
const LAND = 90, UNDER = 22, OVER = 28;
/** Metres over which the home's sharp shadows give way to those of the land. */
const BLEND = 0.9;

/** The shadows of the trees, houses and streets around, coarse and gone at the edge of the map. */
class LandShadow extends SolidShadow {
  constructor(light: DirectionalLight, private readonly sun: DirectionalLight) { super(light); }

  override renderShadow(frame: NodeFrame): void {
    const around: Object3D[] = [];
    this.light.shadow.camera.layers.mask = this.sun.shadow.camera.layers.mask;
    // What stands around a home casts nothing into the home's own map: between its neighbours no home would see a golden hour.
    frame.scene!.traverse((object) => { const batch = object.userData.batch as { level: number; kind: string } | undefined; if (batch?.level === -1 && !object.castShadow && (batch.kind === 'surface' || batch.kind === 'thin')) around.push(object); });
    for (const object of around) object.castShadow = true;
    super.renderShadow(frame);
    for (const object of around) object.castShadow = false;
  }
  override setupShadowFilter(builder: unknown, inputs: Inputs): F {
    const edge = within(inputs.shadowCoord);
    return mix(1, super.setupShadowFilter(builder, inputs), smoothstep(0, 0.08, min(edge.x, edge.y))) as unknown as F;
  }
}

/** The shadows of the sun or the moon from two maps: a sharp one that fits the home tightly, and beyond it one of the land around, drawn only when the light or the home changes. */
export class SunShadow extends SolidShadow {
  /** Lights nothing; it carries the map of the land. */
  private readonly around = new DirectionalLight();
  private readonly land: LandShadow;
  /** Metres the home's map spans across, up and along the light. */
  private readonly span = uniform(new Vector3());

  constructor(light: DirectionalLight, size: number, softness: 3 | 5, landSize: number) {
    super(light);
    this.land = new LandShadow(this.around, light);
    for (const [{ shadow }, texels, filter] of [[light, size, tentShadow(size, softness)], [this.around, landSize, tentShadow(landSize, 3, 0.1)]] as const) { shadow.mapSize.set(texels, texels); shadow.autoUpdate = false; shadow.filterNode = filter; }
    light.castShadow = this.around.castShadow = true;
    light.shadow.shadowNode = this;
    // Set explicitly, or the first camera to draw decides: a reflection that skips small props would drop their shadows too.
    light.shadow.camera.layers.enable(DETAIL_LAYER);
    light.shadow.camera.layers.enable(CLOSED_LAYER);
  }

  /** Fits the maps to a home, for light that comes from `toward`. */
  fit(home: Box3, toward: Vector3): void {
    const { light, around } = this, center = home.getCenter(new Vector3()), across = new Vector3(0, 1, 0).cross(toward).normalize(), up = toward.clone().cross(across), corner = new Vector3(), box = new Box3();
    // As three.js looks from a light to its target.
    for (let i = 0; i < 8; i++) { corner.set(i & 1 ? home.max.x : home.min.x, i & 2 ? home.max.y : home.min.y, i & 4 ? home.max.z : home.min.z).sub(center); box.expandByPoint(new Vector3(corner.dot(across), corner.dot(up), corner.dot(toward))); }
    box.expandByScalar(BLEND);
    const rise = toward.y, level = Math.sqrt(1 - rise * rise), low = home.min.y - center.y - UNDER, high = home.max.y - center.y + OVER, spread = LAND * rise, reach = LAND * level + high * rise;
    // While the sun is low, what stands farther off toward it keeps its shadow to itself, or no home between others would see a golden hour.
    this.place(light, center, toward, box, 6 + Math.min(1, Math.max(0, (rise - 0.17) / 0.25)) * reach);
    this.place(around, center, toward, new Box3(new Vector3(-LAND, low * level - spread, low * rise - LAND * level), new Vector3(LAND, high * level + spread, reach)), 30);
    this.span.value.set(box.max.x - box.min.x, box.max.y - box.min.y, light.shadow.camera.far - light.shadow.camera.near);
  }

  override setupShadowFilter(builder: unknown, inputs: Inputs): F {
    const at = inputs.shadowCoord, reversed = (builder as Builder).renderer.reversedDepthBuffer, { span } = this;
    return Fn(() => {
      const edge = within(at).mul(span.xy).toVar(), near = (reversed ? at.z.oneMinus() : at.z).mul(span.z), far = (reversed ? at.z : at.z.oneMinus()).mul(span.z);
      const own = smoothstep(0, BLEND, min(min(edge.x, edge.y), min(near.mul(0.25), far))).toVar(), lit = float(1).toVar();
      If(own.greaterThan(0), () => { lit.assign(super.setupShadowFilter(builder, inputs)); });
      If(own.lessThan(1), () => { lit.assign(mix(this.land as unknown as F, lit, own)); });
      return lit;
    })() as unknown as F;
  }

  override dispose(): void {
    super.dispose();
    this.land.dispose();
    this.around.dispose();
  }

  /** Draws the shadows again with the next frame: those of the home, or those on the land around it as well. */
  redraw(land: boolean): void { this.light.shadow.needsUpdate = true; if (land) this.around.shadow.needsUpdate = true; }

  /** `box` in the light's own space, around `center`; casters count from `reach` metres before it. */
  private place(light: DirectionalLight, center: Vector3, toward: Vector3, { min: a, max: b }: Box3, reach: number): void {
    const { shadow } = light, { camera } = shadow, size = shadow.mapSize.x, tx = (b.x - a.x) / (size - 2), ty = (b.y - a.y) / (size - 2);
    light.position.copy(center).addScaledVector(toward, b.z + reach);
    light.target.position.copy(center);
    light.updateMatrixWorld();
    light.target.updateMatrixWorld();
    // Snapped to whole texels, so that edges do not crawl as the light moves.
    camera.left = Math.floor(a.x / tx) * tx; camera.right = Math.ceil(b.x / tx) * tx; camera.bottom = Math.floor(a.y / ty) * ty; camera.top = Math.ceil(b.y / ty) * ty;
    camera.near = 0.1; camera.far = b.z + reach - a.z;
    camera.updateProjectionMatrix();
    shadow.needsUpdate = true;
  }
}
