import {
  DataTexture, FloatType, HalfFloatType, InterpolationSamplingMode, InterpolationSamplingType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, NodeMaterial, QuadMesh, RenderTarget, RepeatWrapping, RGBAFormat, RGFormat,
  SRGBColorSpace, UnsignedByteType, Vector2, Vector3, type Node, type Texture, type TextureNode, type WebGPURenderer,
} from 'three/webgpu';
import { Fn, Loop, bitAnd, float, floor, int, ivec2, outputStruct, screenCoordinate, struct, texture, uniform, uv, varying, vec2, vec3, vec4 } from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import { placed } from '../tsl/placed';
import { FINISHES, finishIndex, packPair, packSwap, packWear, through, wearOf, type FamilyName, type Finish } from './finishes';
import { PATTERNS } from './patterns';
import { FAMILY_NAMES, createPainter, type PatternPainter } from './patterns/families';
import { rand, type F, type V2, type V3, type V4 } from './patterns/noise';

/** Texels of the table per finish. */
const ROW = 4;
/** Each texel averages a block of this many samples across. */
const SAMPLES = 2;
/** The average color of a finish is gathered in a grid of this many cells across, each from as many samples across. */
const CELLS = 8;

/** Samples a texel gathers, 4 by 4 with the middle ones three times as heavy: edges come out smooth where a plain average leaves steps that show up close. */
const REACH = [-1, 0, 1, 2], WEIGHT = [1, 3, 3, 1];

interface Slot { size: 0 | 1; layer: number }

/** All finishes of one size: an array of color + take and one of slope + roughness + height, a layer per finish. */
interface SizeClass { texels: number; target: RenderTarget; layers: (Finish | null)[]; color: TextureNode; relief: TextureNode }

/**
 * The baked finishes. Patterns are drawn into two pairs of texture arrays, one pair for finishes with fine structure and one of half that size for the rest, so one
 * material can show every finish. A small table says where each finish lives and how to read it.
 *
 * color:  rgb = albedo, darkened where the relief shuts out the sky (sRGB, so mips average real light), a = how much paint takes: 1 on the face, less in joints
 * relief: rg = slope of the relief along u and v, over the finish's own range, b = roughness, a = height (1 = face)
 * table:  0 = repeats per metre along u and v, layer + 1 (negative in the small class), range of the slopes
 *         1 = depth in metres where parallax shows or 0, metalness, units that may swap places (`packSwap`), how many times finer the relief repeats up close; below 0 how far runs of roofing differ in tone
 *         2 = 1 / average color of the face, whether a paint hides the metal
 *         3 = sheen and roughness gained from afar (`packPair`), slow drift of tone with what rain and hands leave (`packWear`), share of light a thin sheet lets through, how vivid it may be painted
 */
export class FinishAtlas implements Disposable {
  readonly table: DataTexture;
  readonly classes: readonly [SizeClass, SizeClass];
  private readonly rows = new Float32Array(FINISHES.length * ROW * 4);
  private readonly slots = new Map<Finish, Slot>();
  /** What `use` last asked for. */
  private wanted: ReadonlySet<Finish> = new Set();
  /** Finishes that materials were built on directly, with how many: they stay as long as those do. */
  private readonly held = new Map<Finish, number>();
  private readonly painters = new Map<FamilyName, PatternPainter>(FAMILY_NAMES.map((name) => [name, createPainter(name)]));
  private readonly finisher = createFinisher();
  private readonly quad = new QuadMesh(this.finisher.finish);

  constructor(private readonly renderer: WebGPURenderer, texels: number, anisotropy: number) {
    this.table = new DataTexture(this.rows, ROW, FINISHES.length, RGBAFormat, FloatType);
    this.table.name = 'finish.table';
    this.table.minFilter = this.table.magFilter = NearestFilter;
    const make = (name: string, size: number): SizeClass => {
      const target = createLayers(size, 2, anisotropy), [color, relief] = target.textures as [Texture, Texture];
      color.name = `finish.${name}.color`; relief.name = `finish.${name}.relief`;
      return { texels: size, target, layers: [null, null], color: placed(color), relief: placed(relief) };
    };
    this.classes = [make('large', texels), make('small', texels / 2)];
    FINISHES.forEach((name) => { this.describe(name); });
    this.warm();
  }

  /** Layer of the small class that holds what the weather leaves. It is baked by whoever first asks, and stays. */
  get weather(): number { return this.weathers ??= this.hold('weather').layer; }
  private weathers: number | null = null;

  /** Texture memory in bytes, mips included. */
  get bytes(): number { return this.classes.reduce((sum, { texels, layers }) => sum + texels * texels * layers.length * 8 * 4 / 3, 0); }

  /** Bakes a finish and keeps it until as many `release` calls; its place does not change meanwhile. */
  hold(name: Finish): Slot {
    this.held.set(name, (this.held.get(name) ?? 0) + 1);
    this.bake([name]);
    return this.slots.get(name)!;
  }

  release(name: Finish): void {
    const left = (this.held.get(name) ?? 0) - 1;
    if (left > 0) this.held.set(name, left); else this.held.delete(name);
  }

  /** Bakes what is missing. Finishes neither listed nor held stay until their place is needed, so going back to the last home costs nothing. */
  use(names: Iterable<Finish>): void {
    this.wanted = new Set(names);
    // Shaders ask for the weather in the middle of a frame. If the array had to grow then, that frame would lose the textures it is drawn with.
    if (this.weathers === null) this.held.set('weather', (this.held.get('weather') ?? 0) + 1);
    this.bake([...this.wanted, 'weather']);
    this.weathers ??= this.slots.get('weather')!.layer;
  }

  dispose(): void {
    for (const { target } of this.classes) target.dispose();
    this.table.dispose();
    for (const { material } of this.painters.values()) material.dispose();
    this.finisher.dispose();
    this.slots.clear();
  }

  private describe(name: Finish): void {
    const spec = PATTERNS[name], slot = this.slots.get(name);
    this.rows.set([
      1 / spec.size[0], 1 / spec.size[1], slot ? (slot.size === 0 ? slot.layer + 1 : -slot.layer - 1) : 1, spec.steep ?? 1,
      spec.relief ? spec.depth : 0, spec.metalness ?? 0, packSwap(spec), spec.fine ?? 0,
      ...spec.color.map((c) => 1 / c), spec.coated ? 1 : 0,
      packPair(spec.sheen ?? 0, spec.far ?? 0), packWear(name, spec.drift ?? 0.04), through(name), wearOf(name).vivid,
    ], finishIndex(name) * ROW * 4);
    this.table.needsUpdate = true;
  }

  private bake(names: Iterable<Finish>): void {
    const missing = [...names].filter((name) => !this.slots.has(name));
    if (missing.length === 0) return;
    const redo = new Set(missing), kept = (name: Finish | null): boolean => name !== null && (this.wanted.has(name) || this.held.has(name) || redo.has(name));
    for (const size of [0, 1] as const) {
      const here = this.classes[size], more = missing.filter((name) => (PATTERNS[name].small ?? false) === (size === 1)), lack = more.length - here.layers.filter((name) => !kept(name)).length;
      const vacate = (layer: number): void => { const name = here.layers[layer]; if (name) this.slots.delete(name); here.layers[layer] = null; };
      if (lack > 0) {
        // A larger array starts empty, so what it held is drawn again.
        here.layers.forEach((name, layer) => { if (kept(name)) redo.add(name!); else vacate(layer); });
        here.layers.push(...Array.from({ length: lack }, () => null));
        here.target.setSize(here.texels, here.texels, here.layers.length);
      }
      for (const name of more) {
        let layer = here.layers.indexOf(null);
        if (layer < 0) vacate(layer = here.layers.findIndex((other) => !kept(other)));
        here.layers[layer] = name;
        this.slots.set(name, { size, layer });
        this.describe(name);
      }
    }
    for (const here of this.classes) this.draw(here.target, here.texels, here.layers.flatMap((name, layer) => (name && redo.has(name) ? [{ name, layer }] : [])));
  }

  /** Compiles every pipeline while the first home is still being planned: the GPU process does so when it first draws with one. */
  private warm(): void {
    const target = createLayers(2, 2, 1);
    this.draw(target, 2, FAMILY_NAMES.map((family) => ({ name: FINISHES.find((name) => PATTERNS[name].family === family)!, layer: 0 })));
    target.dispose();
  }

  private draw(target: RenderTarget, texels: number, jobs: readonly { name: Finish; layer: number }[]): void {
    if (jobs.length === 0) return;
    const { renderer, finisher } = this, previous = renderer.getRenderTarget(), previousFace = renderer.getActiveCubeFace();
    const scratch = (across: number, format: typeof RGFormat | typeof RGBAFormat): RenderTarget => {
      const made = new RenderTarget(across, across, { count: 2, type: HalfFloatType, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter });
      Object.assign(made.textures[1]!, { type: FloatType, format });
      return made;
    };
    const samples = scratch(texels * SAMPLES, RGFormat), reduced = scratch(texels, RGBAFormat);
    finisher.read(samples, reduced);
    const pass = (to: RenderTarget, layer: number, material: NodeMaterial): void => { renderer.setRenderTarget(to, layer); this.quad.material = material; this.quad.render(renderer); };
    for (const { name, layer } of jobs) {
      const spec = PATTERNS[name], painter = this.painters.get(spec.family)!;
      painter.set(spec);
      finisher.size.value.set(...spec.size);
      finisher.depth.value = spec.depth;
      finisher.range.value = spec.steep ?? 1;
      finisher.color.value.set(...spec.color);
      pass(samples, 0, painter.material);
      pass(reduced, 0, finisher.reduce);
      pass(finisher.average, 0, finisher.gather);
      pass(target, layer, finisher.finish);
    }
    samples.dispose();
    reduced.dispose();
    for (const map of target.textures) (renderer.backend as unknown as { generateMipmaps(map: Texture): void }).generateMipmaps(map);
    renderer.setRenderTarget(previous, previousFace);
  }
}

function createLayers(texels: number, layers: number, anisotropy: number): RenderTarget {
  const target = new RenderTarget(texels, texels, {
    count: 2, depth: layers, type: UnsignedByteType, depthBuffer: false, generateMipmaps: true, mipmapsAutoUpdate: false, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, anisotropy,
  });
  target.textures[0]!.colorSpace = SRGBColorSpace;
  return target;
}

/**
 * Turns the samples of a pattern into its two textures. `reduce` averages the samples of each texel and takes the slope of the height; `gather` finds the average
 * color of the face; `finish` scales the pattern so that this becomes the finish's declared color, and darkens it where the relief shuts out the sky.
 */
function createFinisher() {
  const size = uniform(new Vector2(1, 1)), depth = uniform(0), range = uniform(1), texels = uniform(1), color = uniform(new Vector3()), blank = new DataTexture(new Uint8Array(4), 1, 1);
  const average = new RenderTarget(CELLS, CELLS, { type: HalfFloatType, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter });
  const paints = texture(blank), bodies = texture(blank), faces = texture(blank), reliefs = texture(blank), averages = texture(average.texture), step = size.div(texels);
  type At = Node<'ivec2'>;
  // Sizes are powers of two, so a mask wraps the texels around the tile.
  const load = (map: TextureNode, across: F, at: At, x = 0, y = 0): V4 => {
    const last = int(across).sub(1), place = at.add(ivec2(x, y));
    return map.load(ivec2(bitAnd(place.x as unknown as Node<'int'>, last), bitAnd(place.y as unknown as Node<'int'>, last))) as unknown as V4;
  };
  const Texel = struct({ first: 'vec4', second: 'vec4' }, 'FinishTexel'), here = ivec2(floor(uv().mul(texels))) as unknown as At;
  /** A pass that writes two textures. */
  const both = (name: string, build: () => { first: V4; second: V4 }): NodeMaterial => {
    const material = new NodeMaterial(), texel = Fn(() => Texel(build() as never))() as unknown as { get(name: string): V4 };
    material.name = `finish.${name}`;
    material.fragmentNode = outputStruct(texel.get('first'), texel.get('second'));
    return material;
  };

  const reduce = both('reduce', () => {
    const block = here.mul(SAMPLES).toVar() as unknown as At, across = texels.mul(SAMPLES) as unknown as F, paint = vec4(0).toVar(), body = vec2(0).toVar(), slope = vec2(0).toVar();
    const heights = REACH.map((y, row) => REACH.map((x, column) => {
      const point = load(bodies, across, block, x, y).xy.toVar(), share = WEIGHT[row]! * WEIGHT[column]! / 64;
      paint.addAssign(load(paints, across, block, x, y).mul(share));
      body.addAssign(point.mul(share));
      return point.x;
    }));
    // Each step between samples is held within the range on its own, so a sheer edge counts by how much of the texel it crosses and leaves no stairs.
    const toSlope = depth.div(step.mul(range)).toVar();
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
      const a = heights[y]![x]!, b = heights[y]![x + 1]!, c = heights[y + 1]![x]!, d = heights[y + 1]![x + 1]!, rise = vec2(b.add(d).sub(a).sub(c), c.add(d).sub(a).sub(b)).mul(toSlope).toVar();
      slope.addAssign(rise.div(rise.dot(rise).add(1).sqrt()).mul((x === 1 ? 2 : 1) * (y === 1 ? 2 : 1) / 16));
    }
    return { first: paint, second: vec4(body, slope) } as unknown as { first: V4; second: V4 };
  });

  /** The color at a texel, darkened by the share of the sky that the relief around it shuts out: along each direction the steepest rise hides what is below it. */
  const shaded = (at: At): V4 => {
    const paint = load(faces, texels as unknown as F, at).toVar(), height = load(reliefs, texels as unknown as F, at).x.toVar(), open = float(0).toVar();
    for (let d = 0; d < 8; d++) {
      const angle = d / 8 * 2 * Math.PI, steep = float(0).toVar();
      for (const reach of [2.24, 6]) {
        const dx = Math.round(Math.cos(angle) * reach), dy = Math.round(Math.sin(angle) * reach);
        steep.assign(steep.max(load(reliefs, texels as unknown as F, at, dx, dy).x.sub(height).mul(depth).div(vec2(dx, dy).mul(step).length())));
      }
      open.addAssign(steep.mul(steep).add(1).reciprocal().div(8));
    }
    // Light that bounces between the walls of a crevice makes it less dark, the more so the brighter they are.
    return vec4(paint.rgb.mul(open).div(paint.rgb.mul(open.oneMinus()).oneMinus()), paint.a) as unknown as V4;
  };

  const gather = new NodeMaterial();
  gather.name = 'finish.gather';
  gather.fragmentNode = Fn(() => {
    const sum = vec4(0).toVar(), corner = floor(screenCoordinate.xy).mul(CELLS).toVar();
    Loop(CELLS * CELLS, ({ i }) => {
      const k = float(i), face = shaded(ivec2(corner.add(vec2(k.mod(CELLS), floor(k.div(CELLS)))).add(0.5).div(CELLS * CELLS).mul(texels)).toVar() as unknown as At).toVar();
      sum.addAssign(vec4(face.rgb.mul(face.a), face.a));
    });
    return sum.div(CELLS * CELLS);
  })();

  const scale = varying(Fn(() => {
    const sum = vec4(0).toVar();
    Loop(CELLS * CELLS, ({ i }) => { sum.addAssign(averages.load(ivec2(int(i).mod(CELLS), int(i).div(CELLS)))); });
    return color.div(sum.rgb.div(sum.a.max(1e-4)).max(1e-4));
  })() as unknown as V3).setInterpolation(InterpolationSamplingType.FLAT, InterpolationSamplingMode.EITHER) as unknown as V3;
  const finish = both('finish', () => {
    const at = here.toVar() as unknown as At, face = shaded(at).toVar(), body = load(reliefs, texels as unknown as F, at).toVar(), tone = face.rgb.mul(scale).toVar();
    // Rounded up or down by chance, or the faintest clouds would turn into flat islands of another hue. The steps of sRGB grow with the tone.
    const chance = rand(vec2(at) as unknown as V2, 97).x.sub(0.5).div(255).toVar();
    return { first: vec4(tone.add(tone.pow(0.583).mul(2.275).mul(chance)).clamp(vec3(0), vec3(1)), face.a), second: vec4(body.zw.mul(0.5).add(0.5), body.yx).add(chance) } as unknown as { first: V4; second: V4 };
  });

  return {
    reduce, gather, finish, average, size, depth, range, color,
    read(samples: RenderTarget, reduced: RenderTarget): void { [paints.value, bodies.value] = samples.textures as [Texture, Texture]; [faces.value, reliefs.value] = reduced.textures as [Texture, Texture]; texels.value = reduced.width; },
    dispose(): void { reduce.dispose(); gather.dispose(); finish.dispose(); average.dispose(); blank.dispose(); },
  };
}
