import { HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NodeMaterial, QuadMesh, RenderTarget, RepeatWrapping, UnsignedByteType, type Node, type Texture, type WebGPURenderer } from 'three/webgpu';
import { exp, float, floor, Fn, Loop, int, max, mix, texture, uv, vec2, vec4 } from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import { fbm, noise, rand, wrap, type F, type V2, type V4 } from '../../rendering/materials/patterns/noise';
import { FACE, rockFace, type Rock } from './rockFace';
import { standFace, type Stand } from './standFace';
import { townFace } from './townFace';

/** Clumps along one side of the picture of what grows. */
export const CLUMPS = 24;
/** Steepest slope that the picture of a wall holds, and the steepest ledge over a place, or pillar beside it, in metres per metre. */
export const STEEP = 3, OVER = 4;
/** Texels from a place at which its wall is searched for what throws a shadow on it. */
const LOOKS = [1, 2, 3, 5, 8, 13, 21, 34, 55] as const;
/** Slope of a clump that is as high as it is wide, in the picture. */
const LEANS = 0.175;

/** The order of the pictures in their texture. */
const CLUMP = 0, BROAD = 1, NEEDLES = 2, SWELLS = 3, TONE = 4, RELIEF = 5, FORM = 6, COLOR = 7;
/** Cells of a noise along one side of the picture of them, how far they swing against our own noise (as far as MaterialX's, by which the looks were found), and how much of the ground that a pixel covers counts when one of the smaller copies is chosen: less keeps them crisp far off. */
const CELLS = 64, SWING = 0.885, CRISP = 0.5;

/** Seen from above, clumps of leaves on a picture that comes round: red is their height, green a tone of its own for each. Large ones stand among small ones, and all are lobed. */
const clumpFace = (): Node<'vec4'> => Fn(() => {
  const at = uv().toVar() as unknown as V2, high = float(0).toVar(), tone = float(0.5).toVar(), grain = fbm(at, vec2(CLUMPS * 6, CLUMPS * 6) as unknown as V2, 3, 5).toVar(), bent = vec2(noise(at, vec2(CLUMPS * 2, CLUMPS * 2) as unknown as V2, 11), noise(at, vec2(CLUMPS * 2, CLUMPS * 2) as unknown as V2, 12)).mul(0.16).toVar();
  for (const [cells, least, most, salt, tall] of [[CLUMPS, 0.42, 0.92, 21, 1], [CLUMPS * 2, 0.34, 0.8, 31, 0.6]] as const) {
    const p = at.mul(cells).add(bent.mul(cells / CLUMPS)).toVar(), home = floor(p).toVar();
    Loop({ start: int(-1), end: int(2), type: 'int', name: 'cy' } as never, { start: int(-1), end: int(2), type: 'int', name: 'cx' } as never, (({ cx, cy }: { cx: Node<'int'>; cy: Node<'int'> }) => {
      const cell = home.add(vec2(float(cx), float(cy))).toVar(), kept = wrap(cell as unknown as V2, float(cells) as unknown as F).toVar() as unknown as V2, own = rand(kept, salt).toVar(), more = rand(kept, salt + 7).toVar(), off = p.sub(cell).sub(own.xy.sub(0.5).mul(0.8).add(0.5)).toVar();
      // Few are large, most are small.
      const r = mix(float(least), float(most), own.z.mul(own.z)).toVar(), t = off.length().div(r).toVar(), dome = t.mul(t).oneMinus().max(0).sqrt().mul(r.mul(0.7).add(0.42)).mul(tall).mul(grain.mul(0.62).add(1)).mul(more.y.mul(0.3).add(0.78)).toVar();
      tone.assign(dome.greaterThan(high).select(more.x, tone)); high.assign(max(high, dome));
    }) as never);
  }
  return vec4(high.min(1), tone.add(grain.mul(0.12)).clamp(0, 1), 0, 1);
})() as unknown as Node<'vec4'>;

/** Reads the picture of what grows. */
export type Clumps = LandPictures['clumps'];

/** The pictures from which far land is made, painted once by the graphics card: what grows, seen from above, stands of trees from the side, a wall of the country's rock, and a town, where there is one. They share a texture, since a material may only read sixteen. */
export class LandPictures implements Disposable {
  private readonly target: RenderTarget;
  private painted = false;

  /** `texels` are those of one side. */
  constructor(private readonly texels: number, anisotropy: number, private readonly rock: Rock | null, private readonly town = false) {
    this.target = new RenderTarget(texels, texels, { depth: town ? 8 : rock ? 6 : 4, type: UnsignedByteType, depthBuffer: false, generateMipmaps: true, mipmapsAutoUpdate: false, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, anisotropy });
    this.target.texture.name = 'land.pictures';
  }

  private read(at: Node, layer: number, runs?: readonly [Node, Node]): V4 {
    const seen = (texture(this.target.texture, at as never) as unknown as { depth(layer: number): { grad(x: Node, y: Node): { toVar(): V4 }; toVar(): V4 } }).depth(layer);
    return (runs ? seen.grad(...runs) : seen).toVar();
  }

  /** Clumps from above, `at` in tiles: slope in x and y (0.5 is level), height, tone. `runs` is how fast `at` changes across the screen, where it jumps. */
  readonly clumps = (at: Node, runs?: readonly [Node, Node]): V4 => this.read(at, CLUMP, runs);

  /** Four soft noises, each -1 to 1 and one every cell, `at` in cells. `span` is how many of them a pixel covers: what is finer evens out. Working one out takes as long as looking up a dozen. */
  readonly swells = (at: Node, span: Node): V4 => (texture(this.target.texture, (at as V2).div(CELLS) as never) as unknown as { depth(layer: number): { level(n: Node): V4 } }).depth(SWELLS).level((span as F).mul(this.texels / CELLS * CRISP).max(1).log2()).mul(2).sub(1).toVar() as unknown as V4;

  /** Woods seen from the side, `at` in pictures: see `standFace`. `runs` as above. */
  readonly stand = (stand: Stand, at: Node, runs: readonly [Node, Node]): V4 => this.read(at, stand === 'broad' ? BROAD : NEEDLES, runs);

  /** A town seen from a hill, `at` in pictures: see `townFace`. `runs` as above. */
  readonly houses = (at: Node, runs: readonly [Node, Node]): { form: V4; color: V4 } => ({ form: this.read(at, FORM, runs), color: this.read(at, COLOR, runs) });

  /** A place on a wall, in metres along it and up it: tone (0 dark to 1 pale), stain, and its slope along and up; the tangents above which light comes in over the ledges above it, and past what stands on either side, `before` it and after; and how open it lies, 0 to 1. `runs` is how fast both metres change across the screen, where they jump. */
  wall(along: Node, up: Node, runs?: readonly [Node, Node]): { tone: F; stain: F; slope: V2; over: F; before: F; after: F; open: F } {
    const at = vec2((along as F).div(FACE[0]), (up as F).div(FACE[1])), speed = runs?.map((run) => (run as V2).div(vec2(...FACE)).toVar()) as unknown as readonly [Node, Node] | undefined, a = this.read(at, TONE, speed), b = this.read(at, RELIEF, speed), tangents = b.xyz.mul(b.xyz).mul(OVER).toVar();
    return { tone: a.x as unknown as F, stain: a.y as unknown as F, slope: a.zw.sub(0.5).mul(2 * STEEP).toVar() as unknown as V2, over: tangents.x as unknown as F, before: tangents.y as unknown as F, after: tangents.z as unknown as F, open: b.w as unknown as F };
  }

  /** Paints them, once. */
  paint(renderer: WebGPURenderer): void {
    if (this.painted) return;
    this.painted = true;
    const { texels, target, rock } = this, previous = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), heights = new RenderTarget(texels, texels, { type: HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping }), blank = new NodeMaterial(), quad = new QuadMesh(blank);
    const draw = (to: RenderTarget, layer: number, name: string, node: Node<'vec4'>): void => { const material = new NodeMaterial(); material.name = `land.${name}`; material.fragmentNode = node; quad.material = material; renderer.setRenderTarget(to, layer); quad.render(renderer); material.dispose(); };
    /** What was painted `x` and `y` texels beside this one. */
    const beside = (x: number, y: number): V4 => (texture(heights.texture, uv().add(vec2(x / texels, y / texels)) as never) as unknown as { level(n: Node): V4 }).level(float(0));
    draw(heights, 0, 'clumps.height', clumpFace());
    draw(target, CLUMP, 'clumps', Fn(() => { const here = beside(0, 0).toVar(), k = texels / CLUMPS / 2 * LEANS * 0.72; return vec4(beside(1, 0).x.sub(beside(-1, 0).x).mul(k).add(0.5), beside(0, 1).x.sub(beside(0, -1).x).mul(k).add(0.5), here.x, here.y).clamp(0, 1); })() as unknown as Node<'vec4'>);
    draw(target, BROAD, 'broad', standFace('broad'));
    draw(target, NEEDLES, 'needles', standFace('needles'));
    draw(target, SWELLS, 'swells', Fn(() => { const at = uv() as unknown as V2, cells = vec2(CELLS) as unknown as V2; return vec4(...[61, 62, 63, 64].map((salt) => noise(at, cells, salt)) as unknown as [F, F, F, F]).mul(SWING / 2).add(0.5).clamp(0, 1); })() as unknown as Node<'vec4'>);
    if (rock) {
      const { node, free } = rockFace(rock), wide = FACE[0] / texels, tall = FACE[1] / texels, packed = (v: Node): F => (v as F).div(OVER).clamp(0, 1).sqrt() as unknown as F;
      draw(heights, 0, 'rock.height', node);
      draw(target, TONE, 'rock.tone', Fn(() => { const here = beside(0, 0).toVar(), held = (d: Node): F => (d as F).div(2 * STEEP).add(0.5).clamp(0, 1) as unknown as F; return vec4(here.y, here.z, held(beside(1, 0).x.sub(beside(-1, 0).x).div(2 * wide)), held(beside(0, 1).x.sub(beside(0, -1).x).div(2 * tall))); })() as unknown as Node<'vec4'>);
      draw(target, RELIEF, 'rock.relief', Fn(() => {
        const here = beside(0, 0).x.toVar(), found = vec4(0).toVar(), closed = float(0).toVar();
        for (const d of LOOKS) {
          const [above, before, after] = [beside(0, d), beside(-d, 0), beside(d, 0)].map((v) => v.x.sub(here)) as unknown as [F, F, F];
          found.assign(max(found, vec4(above.div(d * tall), before.div(d * wide), after.div(d * wide), 0)));
          if (d <= 13) closed.addAssign([above, before, after, beside(0, -d).x.sub(here)].reduce<F>((sum, v) => sum.add((v as F).div(d * 0.22).max(0)) as unknown as F, float(0) as unknown as F).mul(0.09));
        }
        return vec4(packed(found.x), packed(found.y), packed(found.z), exp(closed.negate()));
      })() as unknown as Node<'vec4'>);
      free();
    }
    if (this.town) { draw(target, FORM, 'town.form', townFace('form')); draw(target, COLOR, 'town.color', townFace('color')); }
    heights.dispose();
    blank.dispose();
    (renderer.backend as unknown as { generateMipmaps(map: Texture): void }).generateMipmaps(target.texture);
    renderer.setRenderTarget(previous, face);
  }

  dispose(): void { this.target.dispose(); }
}
