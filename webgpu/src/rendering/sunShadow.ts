import { Box3, DepthTexture, DirectionalLight, DoubleSide, FrontSide, ShadowNode, Vector2, Vector3, type LightShadow, type Material, type Node, type NodeFrame, type Object3D, type OrthographicCamera } from 'three/webgpu';
import { Fn, If, Loop, float, floor, int, ivec2, max, min, mix, normalWorldGeometry, reference, select, smoothstep, texture, textureLoad, uniform, vec2, vec4 } from 'three/tsl';
import { CLOSED_LAYER, DETAIL_LAYER, MOVING_LAYER } from './layers';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;
type Filter = NonNullable<LightShadow['filterNode']>;
interface Inputs { depthTexture: DepthTexture; shadowCoord: V3; shadow: LightShadow; filterFn?: Filter }
interface Builder { renderer: { reversedDepthBuffer: boolean; backend?: { isWebGLBackend?: boolean } }; material: { side?: number; receivedShadowPositionNode?: Node | null; /** Light that leaves and cloth let through. */ passed?: Node | null } }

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

/** Half of what the sun is wide in the sky, as the tangent of its angle. */
const SUN_RADIUS = 0.00465;
/** Texels the edge of a shadow is soft to each side: at least so many, or the map would show, and at most, as far as the reads around lie close enough. */
export const EDGE = { least: 1.35, most: 7 } as const;
/** Four times four places are asked how far off stands what gives shade, so many texels apart. */
const STRIDE = 4, ASKED = 4;
/** Sixteen places over a disc, no line, ring or curl among them: a spot of sun no wider than the disc takes on the shape they make together. They never turn, so nothing crawls. */
export const DISC = [
  [-0.133, 0.107], [0.128, -0.222], [-0.235, -0.303], [0.217, 0.336], [0.703, 0.039], [-0.721, 0.026], [-0.457, 0.563], [0.665, -0.305],
  [0.501, -0.539], [-0.666, 0.344], [0.179, -0.745], [-0.124, 0.756], [0.668, 0.386], [-0.704, -0.388], [0.34, 0.748], [-0.356, -0.806],
] as const;

/** Four of them, one to each side. */
const RIM = [4, 5, 10, 11];
/** What the places that were asked weigh together when each of them is in the shade: 4, and a little less where one falls out at the rim. */
const ALL_SHADED = 3.74;

/**
 * The sun is a disc, not a point: what stands on a table has a hard edge of shade, and the edge of a window ten metres away is as soft as a hand is wide. So first a few places around
 * tell how far off the shade comes from, and then a disc of reads is as wide as the sun is seen from here past that edge (R. Fernando, Percentage-closer soft shadows, 2005).
 */
const sunnyShadow = (size: number, slack = SLACK): Filter => (Fn as unknown as (body: (inputs: Inputs, builder: Builder) => F) => Filter)(({ depthTexture, shadowCoord, shadow }, { renderer, material }) => {
  const camera = (shadow as unknown as { camera: OrthographicCamera }).camera;
  const metric = uniform(new Vector2()).onRenderUpdate((_: NodeFrame, self: { value: Vector2 }) => { self.value.set(Math.max(camera.right - camera.left, camera.top - camera.bottom) / size, 1 / (camera.far - camera.near)); }) as unknown as V2;
  const at = shadowCoord.xy.mul(size).toVar(), across = vec2(0).toVar(), rise = float(0).toVar(), grazing = float(1).toVar();
  if (!material.receivedShadowPositionNode) {
    const seen = (reference('matrixWorldInverse', 'mat4', camera) as unknown as { mul(v: Node): { xyz: V3 } }).mul(vec4(normalWorldGeometry, 0)).xyz.toVar() as unknown as V3, normal = seen.mul(select(seen.z.lessThan(0), float(-1), float(1))).toVar() as unknown as V3;
    // Lifted off the surface by as much as is asked around: see `tentShadow`.
    across.assign(vec2(normal.x, normal.y.negate()).mul(normal.xy.length()));
    rise.assign(normal.z.mul(normal.xy.length()).mul(metric.x));
    grazing.assign(smoothstep(0.026, 0.056, normal.z));
  }
  const reversed = renderer.reversedDepthBuffer, asked = at.add(across.mul(EDGE.most)).toVar() as unknown as V2, first = floor(asked.div(STRIDE)).toVar() as unknown as V2, own = (reversed ? shadowCoord.z : shadowCoord.z.oneMinus()).toVar();
  const near = own.add(rise.mul(EDGE.most).add(slack).mul(metric.y)).toVar(), far = float(0).toVar(), shaded = float(0).toVar();
  (Loop as unknown as (options: object, body: (names: { i: Node<'int'> }) => void) => void)({ start: int(0), end: int(ASKED * ASKED), type: 'int', condition: '<', name: 'i' }, ({ i }) => {
    const place = first.add(vec2(ivec2(i.bitAnd(int(ASKED - 1)), i.div(int(ASKED))).sub(1) as never)).mul(STRIDE).toVar() as unknown as V2, off = asked.sub(place.add(0.5)).abs().div(STRIDE * 2).oneMinus().max(0) as unknown as V2;
    const depth = (textureLoad(depthTexture, ivec2(place.clamp(0, size - 1) as unknown as V2) as never) as unknown as F).toVar(), toward = reversed ? depth : depth.oneMinus(), weight = off.x.mul(off.y).mul(select(toward.greaterThan(near), float(1), float(0))).toVar();
    far.addAssign(toward.sub(own).mul(weight)); shaded.addAssign(weight);
  });
  // Where hardly any of them is in the shade, the edge narrows, so that none begins at once.
  const wide = max(EDGE.least, min(EDGE.most, far.div(max(shaded, 1e-4)).div(metric.y).mul(SUN_RADIUS).div(metric.x)).mul(smoothstep(0, 0.4, shaded))).toVar();
  const reach = wide.add(1).toVar(), middle = at.add(across.mul(reach)).toVar() as unknown as V2, lifted = own.add(rise.mul(reach).add(slack).mul(metric.y)), level = (reversed ? lifted.max(0) : lifted.oneMinus().min(1)).toVar(), lit = float(0).toVar();
  const ask = (places: readonly (readonly [number, number])[]): void => { for (const [x, y] of places) lit.addAssign((texture(depthTexture, middle.add(vec2(x, y).mul(wide)).div(size)) as unknown as { compare(depth: Node): F }).compare(level)); };
  // In the open sun and deep in the shade, which is nearly everywhere, four places at the rim agree with all that was asked around, and the other twelve would say the same.
  ask(DISC.filter((_, i) => RIM.includes(i)));
  If(lit.greaterThan(3.999).and(shaded.lessThan(1e-4)).or(lit.lessThan(0.001).and(shaded.greaterThan(ALL_SHADED))), () => { lit.mulAssign(DISC.length / RIM.length); }).Else(() => { ask(DISC.filter((_, i) => !RIM.includes(i))); });
  return lit.div(DISC.length).mul(grazing) as unknown as F;
});

type Base = new (light: DirectionalLight) => ShadowNode & { light: DirectionalLight; shadowMap: { depthTexture: DepthTexture }; renderShadow(frame: NodeFrame): void; setupShadowFilter(builder: unknown, inputs: Inputs): F; dispose(): void };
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
/** The cosine past which a surface is turned away from the sun: relief on it may still lean toward it a little. */
const AWAY = -0.12;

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
  /** The way to the sun. */
  private readonly toward = uniform(new Vector3(0, 1, 0));
  /** Stands in where the edges of the sun cannot be worked out. */
  private readonly plain: Filter | null;
  /** The home's map without anybody in it, from the first time that somebody moves there. */
  private kept: DepthTexture | null = null;
  /** Whether nothing but people has moved since the map was drawn, whether `kept` is of the home as it stands, and whether the map holds nobody. */
  private stands = false;
  private copied = false;
  private empty = false;

  constructor(light: DirectionalLight, size: number, softness: 3 | 5 | 'sun', landSize: number) {
    super(light);
    this.plain = softness === 'sun' ? tentShadow(size, 5) : null;
    this.land = new LandShadow(this.around, light);
    for (const [{ shadow }, texels, filter] of [[light, size, softness === 'sun' ? sunnyShadow(size) : tentShadow(size, softness)], [this.around, landSize, tentShadow(landSize, 3, 0.1)]] as const) { shadow.mapSize.set(texels, texels); shadow.autoUpdate = false; shadow.filterNode = filter; }
    light.castShadow = this.around.castShadow = true;
    light.shadow.shadowNode = this;
    // Set explicitly, or the first camera to draw decides: a reflection that skips small props would drop their shadows too.
    light.shadow.camera.layers.enable(DETAIL_LAYER);
    light.shadow.camera.layers.enable(CLOSED_LAYER);
  }

  /** Fits the maps to a home, for light that comes from `toward`. */
  fit(home: Box3, toward: Vector3): void {
    const { light, around } = this, center = home.getCenter(new Vector3()), across = new Vector3(0, 1, 0).cross(toward).normalize(), up = toward.clone().cross(across), corner = new Vector3(), box = new Box3();
    this.toward.value.copy(toward);
    this.stands = false;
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
    const { renderer, material } = builder as Builder, at = inputs.shadowCoord, reversed = renderer.reversedDepthBuffer, { span } = this;
    // A map that compares depths can only be asked for comparisons in WebGL 2, not for the depths themselves.
    if (this.plain && renderer.backend?.isWebGLBackend) inputs.filterFn = this.plain;
    const oneSided = material.side === FrontSide && !material.receivedShadowPositionNode && !material.passed;
    return Fn(() => {
      const edge = within(at).mul(span.xy).toVar(), near = (reversed ? at.z.oneMinus() : at.z).mul(span.z), far = (reversed ? at.z : at.z.oneMinus()).mul(span.z);
      const own = smoothstep(0, BLEND, min(min(edge.x, edge.y), min(near.mul(0.25), far))).toVar(), lit = float(oneSided ? 0 : 1).toVar();
      const ask = (): void => {
        If(own.greaterThan(0), () => { lit.assign(super.setupShadowFilter(builder, inputs)); });
        If(own.lessThan(1), () => { lit.assign(mix(this.land as unknown as F, lit, own)); });
      };
      // What is turned away from the sun gets none of it, whatever stands in between, and that is half of all there is to see.
      if (oneSided) If(normalWorldGeometry.dot(this.toward).greaterThan(AWAY), ask); else ask();
      return lit;
    })() as unknown as F;
  }

  override dispose(): void {
    super.dispose();
    this.kept?.dispose();
    this.land.dispose();
    this.around.dispose();
  }

  /** Draws the shadows again with the next frame: those of the home, or those on the land around it as well. */
  redraw(land: boolean): void { this.stands = false; this.light.shadow.needsUpdate = true; if (land) this.around.shadow.needsUpdate = true; }

  /** Draws only the shadows of whoever moves again with the next frame. */
  moved(): void { this.light.shadow.needsUpdate = true; }

  /** All that stands is drawn once and kept. While people move, the map is put back to that, and only they are drawn on it. */
  override renderShadow(frame: NodeFrame): void {
    const renderer = frame.renderer as unknown as { autoClear: boolean; copyTextureToTexture(from: DepthTexture, to: DepthTexture): void; backend?: { isWebGLBackend?: boolean } }, map = this.shadowMap.depthTexture, { layers } = this.light.shadow.camera, moving: Object3D[] = [];
    frame.scene!.traverse((object) => { if (object.castShadow && object.layers.isEnabled(MOVING_LAYER)) moving.push(object); });
    const draw = (): void => { for (const object of moving) object.castShadow = false; super.renderShadow(frame); for (const object of moving) object.castShadow = true; };
    // WebGL 2 cannot copy such a map in every browser.
    if (!this.stands || renderer.backend?.isWebGLBackend) { draw(); this.stands = true; this.copied = false; }
    else if (this.copied) renderer.copyTextureToTexture(this.kept!, map);
    else {
      if (!this.empty) draw();
      if (moving.length > 0) { this.kept ??= this.like(map); renderer.copyTextureToTexture(map, this.kept); this.copied = true; }
    }
    this.empty = moving.length === 0;
    if (this.empty) return;
    const { mask } = layers;
    layers.set(MOVING_LAYER); renderer.autoClear = false;
    super.renderShadow(frame);
    layers.mask = mask; renderer.autoClear = true;
  }
  private like(map: DepthTexture): DepthTexture {
    const kept = new DepthTexture(this.light.shadow.mapSize.x, this.light.shadow.mapSize.y, map.type);
    kept.name = 'sun.kept'; kept.format = map.format;
    return kept;
  }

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
