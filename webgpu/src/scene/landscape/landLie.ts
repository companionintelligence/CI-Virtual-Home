import { ClampToEdgeWrapping, CustomBlending, DataTexture, DataUtils, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, LinearFilter, MaxEquation, Mesh, NodeMaterial, OrthographicCamera, QuadMesh, RedFormat, RenderTarget, RGBAFormat, Vector3, Vector4, type Node, type WebGPURenderer } from 'three/webgpu';
import { attribute, Break, atan, float, Fn, fract, If, int, Loop, max, min, positionGeometry, select, smoothstep, texture, uniform, uv, varying, vec2, vec4 } from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import type { Vec2 } from '../geometry/MeshBuilder';
import { COLUMNS, GAP, lieOf, ROWS, TOWARD, type Rim } from './farLand';
import type { F, V2 } from './landNodes';
import { movedAt } from './plotNodes';
import { PLOTS_SIDE, type Plots } from './plots';

/** Steps along a ray at most, metres of the first, and how each grows from the last. */
const STEPS = 90, FIRST = 9, FURTHER = 1.055, MORE = 3;
/** Metres past which nothing throws a shadow. */
const END = 9500;
/** Metres over the shadow's upper edge up to which light is still coming in: at once, and for each metre that a place is away. And how far the land's mesh may lie under the picture. */
const SOFT = { from: 1.1, per: 0.0016 }, UNDER = { from: 0.8, per: 0.0022 };
/** Directions in which the sky is looked for, and steps along each, every one so many times as long as the last. */
const AROUND = 8, OUTWARD = 9, LONGER = 1.95;
/** The sun is taken to have moved once it is so far from where it was, as the cosine of the angle: about a sixth of a degree. */
const MOVED = 0.999996;
/** Metres from the home past which trees throw their shadow in this picture, for nearer ones have a map; how dark it is, how much of its card a tree fills, the flattest light that still draws a shadow of its own, as the ground sees it, and half the metres that one is long at most; and what share of that bare twigs hold back. */
const TREES_FROM = 88, TREE_SHADE = 0.82, FILLS = 0.86, FLATTEST = 0.07, LONGEST = 34, TWIGS = 0.34;

/**
 * How a country lies, as pictures over the columns and rows of `farLand`, in one texture because a material may only read sixteen. The first holds its fall toward the east and the
 * south, its woods and how hollow it is. The second is drawn again whenever the sun has moved: red is the height up to which other hills throw their shadow there, so that a wall can be
 * dark at its foot and bright at its edge, and green the share of the sky that is seen; blue is the shade of single trees. Where people farm, the third says how their fields are moved to run with the land.
 */
export class LandLie implements Disposable {
  private readonly target: RenderTarget;
  private readonly high: DataTexture;
  private readonly shape: DataTexture;
  private readonly quad: QuadMesh;
  private readonly copy: NodeMaterial;
  private readonly toward = uniform(new Vector3(0, 1, 0));
  /** How its fields are moved to run with the land, see `Plots`, and what paints that into the third picture. */
  private readonly moved: DataTexture | null = null;
  private readonly parting: NodeMaterial | null = null;
  private readonly grid: { rim: Rim; start: number };
  /** The shadows of trees, laid into the second picture after that of the hills. */
  private trees: Mesh<InstancedBufferGeometry, NodeMaterial> | null = null;
  private readonly lieAt: (p: Node) => Node<'vec2'>;
  private readonly flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private drawn: Vector3 | null = null;

  /** `fine`: twice as many places each way as the land has columns and rows. */
  constructor(readonly far: { shape: Float32Array; high: Float32Array; rim: Rim; start: number }, readonly reach: number, fine: boolean, plots: Plots | null) {
    const { shape, high: heights, rim, start } = far;
    this.grid = { rim, start };
    const times = fine ? 2 : 1;
    this.target = new RenderTarget(COLUMNS * times, ROWS * times, { depth: plots ? 3 : 2, type: HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping });
    this.target.texture.name = 'land.lie';
    const picture = (name: string, values: Float32Array, format: typeof RedFormat | typeof RGBAFormat): DataTexture => { const map = new DataTexture(Uint16Array.from(values, (v) => DataUtils.toHalfFloat(v)), COLUMNS + 1, ROWS + 1, format, HalfFloatType); map.name = name; map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true; return map; };
    this.high = picture('land.high', heights, RedFormat);
    this.shape = picture('land.shape', shape, RGBAFormat);
    /** From columns and rows, 0 to 1, to the picture that has a place at both ends. */
    const within = (at: Node<'vec2'>): Node<'vec2'> => at.mul(vec2(COLUMNS / (COLUMNS + 1), ROWS / (ROWS + 1))).add(vec2(0.5 / (COLUMNS + 1), 0.5 / (ROWS + 1))) as unknown as Node<'vec2'>;
    this.copy = new NodeMaterial();
    this.copy.name = 'land.lie';
    this.copy.fragmentNode = texture(this.shape, within(uv() as unknown as Node<'vec2'>) as never);
    const sides = uniform(new Vector4(rim.east, rim.west, rim.south, rim.north)), high = texture(this.high), turn = 2 * Math.PI, highest = float(heights.reduce((p, q) => Math.max(p, q), -Infinity));
    /** Metres to the first row in a direction. */
    const nearest = (c: F, s: F): F => { const x = c.greaterThan(0).select(sides.x, sides.y).div(c.abs().max(1e-5)), z = s.greaterThan(0).select(sides.z, sides.w).div(s.abs().max(1e-5)); return min(x, z).mul(GAP) as unknown as F; };
    /** Column and row of a place, 0 to 1: its bearing tells the column, for which the bunching of the columns has to be undone. */
    const lieAt = this.lieAt = Fn(([p]: [V2]) => {
      const far = p.length().max(1).toVar(), c = p.x.div(far).toVar(), s = p.y.div(far).toVar(), near = nearest(c as unknown as F, s as unknown as F).toVar();
      const bearing = atan(s, c).sub(start).div(turn).fract().mul(turn).toVar(), t = bearing.sub(bearing.sin().mul(TOWARD * 0.75)).toVar();
      for (let k = 0; k < 3; k++) t.subAssign(t.add(t.sin().mul(TOWARD)).sub(bearing).div(t.cos().mul(TOWARD).add(1)));
      const row = far.div(near).max(1).log().div(float(reach).div(near).log());
      return vec2(t.div(turn), row);
    }).setLayout({ name: 'landLieAt', type: 'vec2', inputs: [{ name: 'p', type: 'vec2' }] }) as unknown as (p: Node) => Node<'vec2'>, heightAt = (p: Node): F => high.sample(within(lieAt(p)) as never).level(0 as never).x as unknown as F;
    if (plots) {
      this.moved = new DataTexture(Uint16Array.from(plots.map, (v) => DataUtils.toHalfFloat(v)), PLOTS_SIDE, PLOTS_SIDE, RGBAFormat, HalfFloatType);
      this.moved.name = 'land.plots'; this.moved.minFilter = this.moved.magFilter = LinearFilter; this.moved.needsUpdate = true;
      const angle = uv().x.mul(turn).toVar(), bearing = angle.add(angle.sin().mul(TOWARD)).add(start), c = bearing.cos().toVar(), s = bearing.sin().toVar(), near = nearest(c as unknown as F, s as unknown as F).toVar();
      this.parting = new NodeMaterial();
      this.parting.name = 'land.plots';
      this.parting.fragmentNode = movedAt(this.moved, vec2(c, s).mul(near.mul(float(reach).div(near).pow(uv().y))) as unknown as V2);
    }
    const material = new NodeMaterial();
    material.name = 'land.shade';
    material.fragmentNode = Fn(() => {
      const at = uv().toVar(), angle = at.x.mul(turn).toVar(), bearing = angle.add(angle.sin().mul(TOWARD)).add(start), c = bearing.cos().toVar(), s = bearing.sin().toVar(), near = nearest(c as unknown as F, s as unknown as F).toVar(), far = near.mul(float(reach).div(near).pow(at.y)).toVar();
      const place = vec2(c, s).mul(far).toVar(), own = heightAt(place).add(far.mul(0.0025).add(0.5)).toVar(), { toward } = this, level = toward.xz.length().max(1e-4).toVar(), dir = toward.xz.div(level).toVar(), rise = toward.y.div(level).toVar();
      const dark = float(-9999).toVar(), d = float(FIRST).add(far.mul(0.006)).toVar();
      Loop(int(STEPS), () => {
        dark.assign(max(dark, heightAt(place.add(dir.mul(d))).sub(rise.mul(d))));
        If(rise.mul(d).add(dark).greaterThan(highest).or(d.greaterThan(END)), () => { Break(); });
        d.assign(d.mul(FURTHER).add(MORE));
      });
      const open = float(0).toVar();
      for (let k = 0; k < AROUND; k++) {
        const a = k / AROUND * turn, up = float(0).toVar();
        for (let n = 0, m = FIRST * 1.4; n < OUTWARD; n++, m *= LONGER) up.assign(max(up, heightAt(place.add(vec2(Math.cos(a), Math.sin(a)).mul(m))).sub(own).div(m)));
        open.addAssign(float(1).div(up.mul(up).add(1)));
      }
      return vec4(dark, open.div(AROUND), 0, 1);
    })();
    this.quad = new QuadMesh(material);
  }

  /** Has trees throw shadows on the land, by their place, metres from its ground to the middle of each, and half its height and width. */
  plant(all: readonly { x: number; z: number; middle: number; high: number; wide: number; bare: boolean }[]): void {
    // The picture begins and ends at one bearing. A shadow that falls across it is drawn on both sides.
    const beside = ({ x, z }: { x: number; z: number }): boolean => { const [column] = this.place(x, z); return Math.min(column, 1 - column) * 2 * Math.PI * Math.hypot(x, z) < 3 * LONGEST; };
    const distant = all.filter(({ x, z }) => Math.hypot(x, z) > TREES_FROM), again = distant.filter(beside), far = [...distant, ...again];
    if (far.length === 0 || this.trees) return;
    const geometry = new InstancedBufferGeometry(), { toward } = this, turn = vec2(0.5 / (COLUMNS + 1), 0.5 / (ROWS + 1));
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.setAttribute('tree', new InstancedBufferAttribute(Float32Array.from(far.flatMap(({ x, z, middle, high }) => [x, z, middle, high * FILLS])), 4)); geometry.setAttribute('wide', new InstancedBufferAttribute(Float32Array.from(far.flatMap(({ wide, bare }, k) => [wide * FILLS, k < distant.length ? 0 : 1, bare ? TWIGS : 1])), 3));
    geometry.instanceCount = far.length;
    const material = new NodeMaterial(), corner = varying(positionGeometry.xy.mul(1.3)), dense = varying(attribute<'vec3'>('wide', 'vec3').z);
    material.name = 'land.trees';
    material.vertexNode = Fn(() => {
      const tree = attribute<'vec4'>('tree', 'vec4'), sort = attribute<'vec3'>('wide', 'vec3'), wide = sort.x, level = toward.xz.length().max(1e-4), dir = toward.xz.div(level).toVar(), foot = this.lieAt(tree.xy).toVar();
      // Where the ground falls away from the sun a shadow is longer.
      const fall = texture(this.shape, foot.mul(vec2(COLUMNS / (COLUMNS + 1), ROWS / (ROWS + 1))).add(turn) as never).level(0 as never).xy, rise = toward.y.div(level).sub(fall.dot(dir).mul(0.7)).toVar(), long = tree.w.div(rise.max(FLATTEST)).min(LONGEST), half = vec2(long.mul(long).add(wide.mul(wide)).sqrt(), wide);
      const place = tree.xy.sub(dir.mul(tree.z.div(rise.max(FLATTEST)).min(LONGEST))).add(dir.mul(half.x.mul(corner.x))).add(vec2(dir.y.negate(), dir.x).mul(half.y.mul(corner.y))), at = this.lieAt(place).toVar();
      // Around the first column and the last a tree keeps to its own side, and its copy to the other.
      const other = sort.y.mul(select(foot.x.lessThan(0.5), float(1), float(-1)));
      return vec4(foot.x.add(other).add(fract(at.x.sub(foot.x).add(0.5))).sub(0.5).mul(2).sub(1), at.y.mul(-2).add(1), 0, select(rise.greaterThan(FLATTEST), float(1), float(0)));
    })();
    const out = corner.length();
    material.fragmentNode = vec4(-9999, 0, smoothstep(float(1).add(out.fwidth().mul(0.7)), float(1).sub(out.fwidth().mul(0.7).add(0.16)), out).mul(dense).mul(TREE_SHADE), 1);
    material.depthTest = false; material.depthWrite = false; material.blending = CustomBlending; material.blendEquation = MaxEquation;
    this.trees = new Mesh(geometry, material);
    this.trees.frustumCulled = false;
    this.drawn = null;
  }

  /** Draws the picture when the sun stands elsewhere than it did. */
  follow(renderer: WebGPURenderer, toward: Vector3): void {
    if (this.drawn && this.drawn.dot(toward) > MOVED) return;
    const previous = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), { quad } = this;
    if (!this.drawn) {
      const shading = quad.material;
      [this.copy, null, this.parting].forEach((material, k) => { if (!material) return; quad.material = material; renderer.setRenderTarget(this.target, k); quad.render(renderer); });
      quad.material = shading;
    }
    this.toward.value.copy(this.drawn = (this.drawn ?? new Vector3()).copy(toward));
    renderer.setRenderTarget(this.target, 1);
    quad.render(renderer);
    if (this.trees) { const clears = renderer.autoClear; renderer.autoClear = false; renderer.render(this.trees, this.flat); renderer.autoClear = clears; }
    renderer.setRenderTarget(previous, face);
  }

  /** One of the pictures at a place given in columns and rows, 0 to 1. */
  at(place: V2, picture: 0 | 1 | 2): Node<'vec4'> { return (texture(this.target.texture, place as never) as unknown as { depth(layer: number): Node<'vec4'> }).depth(picture).toVar() as unknown as Node<'vec4'>; }

  /** The column and row of a place, 0 to 1, for what stands on the land. */
  place(x: number, z: number): Vec2 { return lieOf(x, z, { ...this.grid, reach: this.reach }); }

  /** The shares of the sun, `far` metres off and `y` high, and of the sky. Trees shade the ground alone, as far as it lies `open` to that. */
  light(place: V2, y: F, far: F, open: F | null = null): { sun: F; sky: F } { const seen = this.at(place, 1), soft = far.mul(SOFT.per).add(SOFT.from); return { sun: smoothstep(soft.negate(), soft, y.sub(seen.x).add(far.mul(UNDER.per).add(UNDER.from))).mul(open ? seen.z.mul(open).oneMinus() : 1) as unknown as F, sky: seen.y as unknown as F }; }

  dispose(): void { for (const thing of [this.target, this.high, this.shape, this.moved, this.copy, this.parting, this.quad.material as NodeMaterial, this.trees?.geometry, this.trees?.material]) thing?.dispose(); }
}
