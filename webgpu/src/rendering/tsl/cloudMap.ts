import {
  ClampToEdgeWrapping, Color, CustomBlending, HalfFloatType, LinearFilter, NoBlending, NodeMaterial, OneFactor, QuadMesh, RenderTarget, RepeatWrapping, Vector2, Vector3,
  type Blending, type CubeTexture, type Node, type NodeFrame, type RenderTarget3D, type TextureNode, type WebGPURenderer,
} from 'three/webgpu';
import { Break, Fn, If, Loop, asin, atan, cos, cubeTexture, dot, exp, float, floor, fract, ivec2, max, min, mix, mod, pow, select, sin, smoothstep, sqrt, texture, textureLoad, texture3D, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import { FIELD_SIZE, FIELD_SPAN, arrangeClouds, cloudField } from './cloudField';
import { createCloudNoise } from './cloudNoise';
import { createCloudShapes, shapeDistance } from './cloudShapes';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** Metres. */
const PLANET = 6_360_000, BASE = 1050, TOP = BASE + 1020, CIRRUS = 8600, DECK = 820;
/** Share of the light lost per metre in the thick of a cumulus. */
const EXTINCTION = 0.07;
/** The wind that carries all of it, in metres per second east and south. */
const WIND = new Vector2(4.6, 2.3);
/** The height whose drift the finished map is shifted by. */
const SHELL = 1400;
/**
 * Between two maps in a steady light: seconds the wind only shifts the last one, seconds it takes to draw the next, seconds the two are mixed. A map is drawn in strips, one
 * after the other, and at `most` so many in one frame: a slow device takes longer over it instead of stalling. A step of a second or more is no frame, and nothing waits after it.
 */
interface Pace { readonly rest: number; readonly draw: number; readonly fade: number; readonly strips: number; readonly most: number }
/** A strip takes a phone longer than all else in the sky, so that it gets thin ones, and few. */
const FINE: Pace = { rest: 8, draw: 4, fade: 5, strips: 64, most: 12 }, PLAIN: Pace = { rest: 45, draw: 20, fade: 8, strips: 128, most: 6 };
/** The same once the light has changed, and the seconds it must have stood still by then: while someone moves the sun, only rough pictures are drawn. */
const DRAW_SOON = 0.5, FADE_SOON = 0.5, STILL = 0.2;
/** A map older than this no longer looks like clouds when shifted. */
const STALE = 90;
/** How often whatever mirrors the clouds should follow while one map fades into the next. */
const MIX_STEPS = 8;

/** The light on the clouds, in scene units. */
export interface CloudLight {
  /** Toward whatever lights them most: the sun, the afterglow or the moon. */ key: Vector3;
  /** Its illuminance across its rays at the height of the cumulus. */ low: Color;
  /** The same in the ice clouds far above. */ high: Color;
  /** Illuminance from the sky above and from the ground below. */ above: Color; below: Color;
  /** Share of the sky's light that air in front of the clouds gives; the rest comes from beyond them. */ between: number;
}
export interface CloudWeather { /** Share of cumulus, 0 to 1. */ cover: number; /** How much of the cumulus is there while it comes or goes, 0 to 1; all of it when left out. */ heaped?: number; /** Share of thin ice cloud, 0 to 1. */ cirrus: number; /** 1 = a closed deck. */ overcast: number; haze: number }
/** One picture of the clouds, and the moment on the shared clock that it shows. */
interface Sheet { readonly target: RenderTarget; at: number }

/** The upper hemisphere as a rectangle: azimuth across, elevation up, with twice as many rows to a degree at the horizon as overhead. */
export const skyUv = (direction: V3): V2 => {
  const high = asin(direction.y.clamp(0, 1)).mul(2 / Math.PI);
  return vec2(atan(direction.x, direction.z).div(2 * Math.PI), high.mul(high.oneMinus().add(3)).div(3)) as unknown as V2;
};
const skyDirection = (at: V2): V3 => Fn(() => {
  const up = float(2).sub(sqrt(max(at.y.mul(-3).add(4), 1))).mul(Math.PI / 2).toVar(), turn = at.x.mul(2 * Math.PI).toVar();
  return vec3(sin(turn).mul(cos(up)), sin(up), cos(turn).mul(cos(up)));
})() as unknown as V3;

/** Henyey and Greenstein's phase function. */
const phase = (cosine: F, g: number): F => float((1 - g * g) / (4 * Math.PI)).div(pow(float(1 + g * g).sub(cosine.mul(2 * g)), 1.5)) as unknown as F;

/**
 * All clouds above the horizon as one picture, read with a single fetch (two while one fades into the next). The wind shifts the picture; every few seconds a new one is
 * drawn a strip at a time.
 */
export class CloudMap implements Disposable {
  private readonly noise: RenderTarget3D;
  private readonly shapes: RenderTarget3D;
  private readonly field = cloudField();
  private readonly fine: readonly [Sheet, Sheet];
  private readonly rough: Sheet;
  private readonly key = uniform(new Vector3(0, 1, 0));
  private readonly low = uniform(new Color());
  private readonly high = uniform(new Color());
  private readonly above = uniform(new Color());
  private readonly below = uniform(new Color());
  private readonly between = uniform(1);
  private readonly haze = uniform(1);
  /** Whether there is any cumulus. */
  private readonly heaped = uniform(0);
  private readonly cirrus = uniform(0);
  private readonly overcast = uniform(0);
  /** Metres the wind has carried everything since the clock started. */
  private readonly moved = uniform(new Vector2());
  /** Each pass looks through slightly different points of the clouds; their mean has no grain and no steps. This one's share, place along the ray and offset within a texel. */
  private readonly share = uniform(1);
  private readonly along = uniform(0.5);
  private readonly inner = uniform(new Vector2());
  /** The first pass over a picture replaces what is there, the others add to it. One material that changed its blending would have its pipeline built anew each time. */
  private readonly quads: readonly [QuadMesh, QuadMesh];
  private readonly passes: number;
  private readonly pace: Pace;
  private cover = -1;
  private now: number | null = null;
  private timed = false;
  private shown: Sheet;
  private next: Sheet;
  private readonly shownMap: TextureNode;
  private readonly nextMap: TextureNode;
  private readonly fade = uniform(0);
  /** Strips done of the picture being drawn, below zero while it waits, or null. */
  private work: { sheet: Sheet; done: number; seconds: number } | null = null;
  private mixing: { seconds: number; left: number } | null = null;

  constructor(private readonly renderer: WebGPURenderer, private readonly clear: CubeTexture, fine: boolean) {
    const width = fine ? 4096 : 2048, sheet = (size: number): Sheet => {
      const target = new RenderTarget(size, size / 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: ClampToEdgeWrapping, depthBuffer: false, generateMipmaps: false });
      target.texture.name = 'clouds';
      return { target, at: 0 };
    };
    this.passes = fine ? 4 : 2;
    this.pace = fine ? FINE : PLAIN;
    this.noise = createCloudNoise(renderer, fine ? 128 : 64);
    this.shapes = createCloudShapes(renderer, fine ? 128 : 64);
    this.fine = [sheet(width), sheet(width)];
    this.rough = sheet(width / 2);
    this.shown = this.next = this.fine[0];
    this.shownMap = texture(this.shown.target.texture) as unknown as TextureNode;
    this.nextMap = texture(this.next.target.texture) as unknown as TextureNode;
    const picture = this.look(skyDirection(uv().add(this.inner) as unknown as V2)).mul(this.share), quad = (blending: Blending): QuadMesh => {
      const material = new NodeMaterial();
      material.name = 'clouds';
      material.blending = blending;
      material.blendSrc = material.blendDst = OneFactor;
      material.fragmentNode = picture;
      return new QuadMesh(material);
    };
    this.quads = [quad(NoBlending), quad(CustomBlending)];
  }

  /** Draws the clouds in another light or weather: all of it at once, or a rough picture now and the fine one over the next frames. */
  refresh({ cover, heaped = 1, cirrus, overcast, haze }: CloudWeather, light: CloudLight, atOnce: boolean): void {
    if (cover > 0 && cover !== this.cover) arrangeClouds(this.cover = cover, this.field);
    this.heaped.value = cover > 0 ? heaped : 0;
    this.key.value.copy(light.key); this.low.value.copy(light.low); this.high.value.copy(light.high); this.above.value.copy(light.above); this.below.value.copy(light.below); this.between.value = light.between;
    this.haze.value = haze; this.cirrus.value = cirrus; this.overcast.value = overcast;
    this.redraw(atOnce);
  }

  /** Goes on with the picture under way. Returns whether what is seen has changed by more than the wind's shift since it last did so. */
  advance(delta: number): boolean {
    const { pace: { rest, draw, fade, strips, most } } = this, age = (this.now ?? 0) - this.shown.at;
    // The clock is known from the first frame on, and may stand anywhere by then.
    if (this.now !== null && !this.timed) {
      this.timed = true;
      if (age > rest) { this.redraw(true); return true; }
    }
    if (!this.work && !this.mixing) {
      if (age > STALE) { this.redraw(false); return true; }
      if (age > rest) this.begin(draw);
    }
    if (this.work) {
      const { work } = this, all = strips * this.passes, until = Math.min(all, work.done + Math.min(delta / work.seconds * all, delta < 1 ? most : Infinity));
      for (let strip = Math.max(0, Math.floor(work.done)); strip < Math.floor(until); strip++) this.draw(work.sheet, Math.floor(strip / strips), this.passes, strip % strips);
      work.done = until;
      if (until < all) return false;
      this.work = null;
      this.next = work.sheet;
      this.nextMap.value = work.sheet.target.texture;
      this.mixing = { seconds: work.seconds === draw ? fade : FADE_SOON, left: 1 };
    }
    if (!this.mixing) return false;
    const { mixing } = this, before = Math.ceil(mixing.left * MIX_STEPS), left = mixing.left -= delta / mixing.seconds;
    if (left <= 0) this.show(this.next);
    else this.fade.value = (1 - left) ** 2 * (1 + 2 * left);
    return Math.ceil(Math.max(0, left) * MIX_STEPS) < before;
  }

  /** What stands in a direction: its light, already weighted, and in alpha the share of the sky behind that still shows. */
  over(direction: V3): V4 {
    const read = (map: TextureNode, drift: Node<'vec2'>): V4 => {
      const t = this.reach(max(direction.y, 0) as unknown as F, SHELL), from = vec3(direction.x.sub(drift.x.div(t)), direction.y, direction.z.sub(drift.y.div(t))).normalize();
      return (map.sample(skyUv(from as unknown as V3) as never) as TextureNode).level(0 as never) as unknown as V4;
    };
    return Fn(() => {
      const seen = read(this.shownMap, this.drift(() => this.shown)).toVar();
      If(this.fade.greaterThan(0), () => { seen.assign(mix(seen, read(this.nextMap, this.drift(() => this.next)), this.fade)); });
      return mix(vec4(0, 0, 0, 1), seen, smoothstep(-0.003, 0, direction.y));
    })() as unknown as V4;
  }

  dispose(): void {
    for (const thing of [this.noise, this.shapes, this.field, this.fine[0].target, this.fine[1].target, this.rough.target, ...this.quads.map(({ material }) => material as NodeMaterial)]) thing.dispose();
  }

  /** Metres the wind has carried the clouds since a picture was drawn. */
  private drift(sheet: () => Sheet): Node<'vec2'> {
    return uniform(new Vector2()).onRenderUpdate(({ time }: NodeFrame, self: { value: Vector2 }) => {
      this.now = time;
      self.value.copy(WIND).multiplyScalar(time - sheet().at);
    }) as unknown as Node<'vec2'>;
  }

  private redraw(atOnce: boolean): void {
    const sheet = atOnce ? this.spare() : this.rough, passes = atOnce ? this.passes : 1;
    this.stamp(sheet);
    for (let pass = 0; pass < passes; pass++) this.draw(sheet, pass, passes);
    this.show(sheet);
    this.work = null;
    if (!atOnce) this.begin(DRAW_SOON, STILL);
  }

  private show(sheet: Sheet): void {
    this.shown = sheet;
    this.shownMap.value = sheet.target.texture;
    this.fade.value = 0;
    this.mixing = null;
  }

  private begin(seconds: number, wait = 0): void {
    this.work = { sheet: this.spare(), done: -wait / seconds * this.pace.strips * this.passes, seconds };
    this.stamp(this.work.sheet);
  }

  private spare(): Sheet { return this.shown === this.fine[0] ? this.fine[1] : this.fine[0]; }

  private stamp(sheet: Sheet): void {
    sheet.at = this.now ?? 0;
    this.moved.value.copy(WIND).multiplyScalar(sheet.at);
  }

  /** One pass over a picture or, with `strip`, over a part of its width. */
  private draw({ target }: Sheet, pass: number, passes: number, strip?: number): void {
    const { renderer } = this, previous = renderer.getRenderTarget(), { autoClear } = renderer, within = (step: number): number => (0.5 + pass * step) % 1 - 0.5;
    this.share.value = 1 / passes;
    this.along.value = (pass + 0.5) / passes;
    this.inner.value.set(within(0.7548777) / target.width, within(0.5698403) / target.height);
    target.scissorTest = strip !== undefined;
    target.scissor.set((strip ?? 0) * target.width / this.pace.strips, 0, strip === undefined ? target.width : target.width / this.pace.strips, target.height);
    try {
      renderer.autoClear = false;
      renderer.setRenderTarget(target);
      this.quads[pass === 0 ? 0 : 1].render(renderer);
    } finally { renderer.setRenderTarget(previous); renderer.autoClear = autoClear; }
  }

  private grain(p: V3): V4 { return texture3D(this.noise.texture as never, p).level(0 as never) as unknown as V4; }

  private look(direction: V3): V4 {
    return Fn(() => {
      const d = vec3(direction).toVar() as unknown as V3, up = max(d.y, 0.0015).toVar() as unknown as F, sky = (cubeTexture(this.clear, vec3(d.x, up, d.z)).level(0 as never) as unknown as { rgb: V3 }).rgb.toVar() as unknown as V3;
      const near = vec4(0, 0, 0, 1).toVar(), high = this.ice(d, up, sky).toVar(), deck = this.deck(d, up).toVar();
      If(this.heaped.greaterThan(0), () => { near.assign(mix(vec4(0, 0, 0, 1), this.cumulus(d, up, sky), this.heaped)); });
      const both = vec4(near.rgb.add(high.rgb.mul(near.a)), near.a.mul(high.a)).toVar();
      // The deck's structure darkens or brightens the even gray that is part of the sky itself.
      return vec4(both.rgb.add(sky.mul(max(deck.sub(1), 0)).mul(both.a)), both.a.mul(min(deck, 1)));
    })() as unknown as V4;
  }

  /** Metres along a ray to a height above the ground, on a round Earth. */
  private reach(up: F, height: number): F { const b = up.mul(PLANET); return sqrt(b.mul(b).add(2 * PLANET * height + height * height)).sub(b) as unknown as F; }

  /** How bright the underside of a closed deck is against its mean: thick and thin places, lit through from the side of the sun. */
  private deck(d: V3, up: F): F {
    return Fn(() => {
      const level = float(1).toVar();
      If(this.overcast.greaterThan(0.01), () => {
        const t = this.reach(up, DECK).toVar(), at = d.xz.mul(t).sub(this.moved.mul(DECK / SHELL)).toVar() as unknown as V2;
        const thick = (p: V2): F => {
          const wide = this.grain(vec3(p.div(11_000), 0.37) as unknown as V3), bent = p.add(wide.xy.sub(0.3).mul(900)) as unknown as V2, mid = this.grain(vec3(bent.div(3100), 0.71) as unknown as V3);
          return wide.z.mul(0.52).add(mid.z.mul(0.3)).add(mid.w.mul(0.18)) as unknown as F;
        };
        const here = thick(at).toVar(), toward = thick(at.add(this.key.xz.normalize().mul(320)) as unknown as V2), away = dot(d, this.key).clamp(-1, 1).toVar();
        const relief = here.sub(0.5).mul(-1.5).add(here.sub(toward).mul(1.6)), patch = exp(away.sub(1).mul(9)).mul(0.75).add(exp(away.sub(1).mul(60)).mul(0.5));
        level.assign(relief.mul(exp(t.div(-26_000))).add(1).mul(patch.add(0.9)).max(0.25));
      });
      return mix(float(1), level, this.overcast);
    })() as unknown as F;
  }

  /** Ice combed into streaks by the wind far above, too thin to hide the sky. */
  private ice(d: V3, up: F, sky: V3): V4 {
    return Fn(() => {
      const out = vec4(0, 0, 0, 1).toVar();
      If(this.cirrus.greaterThan(0.01), () => {
        const t = this.reach(up, CIRRUS).toVar(), at = d.xz.mul(t).sub(this.moved.mul(CIRRUS / SHELL)).toVar() as unknown as V2, wide = this.grain(vec3(at.div(58_000), 0.19) as unknown as V3).toVar();
        // Along the streaks and across them, bent a little by the wide swells.
        const u = at.x.mul(0.83).add(at.y.mul(0.56)).toVar(), v = at.y.mul(0.83).sub(at.x.mul(0.56)).add(wide.z.sub(0.5).mul(6500)).add(wide.w.sub(0.5).mul(1100)).toVar(), sum = float(0).toVar();
        // Heads of falling ice, each drawn out into a tail that lags behind and curls.
        for (let k = 0; k < 9; k++) {
          const s = 420 * k + 75 * k * k, head = this.grain(vec3(u.add(s).div(16_000), v.add(s * s / 30_000).div(7400), 0.63) as unknown as V3);
          sum.addAssign(smoothstep(0.47, 0.82, head.w.mul(0.6).add(head.z.mul(0.4))).mul(Math.exp(-k * 0.2)));
        }
        const strands = this.grain(vec3(u.div(17_000), v.div(1500), 0.31) as unknown as V3).w.mul(0.55).add(this.grain(vec3(u.div(6100), v.div(560), 0.87) as unknown as V3).w.mul(0.45)).toVar();
        const where = smoothstep(this.cirrus.mul(-0.36).add(0.68), this.cirrus.mul(-0.36).add(0.98), wide.z.mul(0.6).add(wide.w.mul(0.4)).add(0.12)), depth = sum.mul(smoothstep(0.28, 0.76, strands).mul(0.7).add(0.3)).mul(where).mul(0.42).toVar();
        const cosine = dot(d, this.key).toVar() as unknown as F, through = exp(depth.negate()).toVar(), air = exp(vec3(5.8e-6, 13.6e-6, 33.1e-6).mul(8000 * 0.66).add(this.haze.mul(1.6e-5 * 1200)).div(max(up, 0.03)).negate()).toVar();
        const glow = this.high.mul(mix(phase(cosine, 0.72), float(1 / (4 * Math.PI)), 0.45)).mul(1.7).add(this.above.mul(0.12));
        out.assign(vec4(glow.mul(air).add(sky.mul(air.oneMinus()).mul(this.between)).mul(through.oneMinus()), through));
      });
      return out;
    })() as unknown as V4;
  }

  private cumulus(d: V3, up: F, sky: V3): V4 {
    return Fn(() => {
      const level = sqrt(up.mul(up).oneMinus()).toVar(), to = this.reach(up, TOP).toVar(), cosine = dot(d, this.key).toVar() as unknown as F;
      // The same for the whole map, so that what is left of the steps after averaging is smooth.
      const jitter = this.along, stagger = fract(this.along.mul(1.618034).add(0.691));
      const t = this.reach(up, BASE - 40).toVar(), light = vec3(0).toVar(), clear = float(1).toVar(), far = float(0).toVar(), weight = float(0).toVar();
      const place = (at: F): V3 => vec3(d.x.mul(at).sub(this.moved.x), at.mul(up).add(at.mul(at).mul(level.mul(level)).div(2 * PLANET)).sub(BASE), d.z.mul(at).sub(this.moved.y)) as unknown as V3;
      const direct = mix(phase(cosine, 0.78), phase(cosine, -0.25), 0.35).toVar(), wide = mix(phase(cosine, 0.45), phase(cosine, -0.15), 0.4).toVar();
      // No more than a veil in front of the sun or the moon, whose light on the ground is never interrupted.
      const veil = smoothstep(Math.cos(7 * Math.PI / 180), Math.cos(2.5 * Math.PI / 180), cosine).mul(-0.95).add(1).toVar();
      const kind = vec4(0).toVar(), turn = vec2(0).toVar(), flip = float(1).toVar();
      /** Metres into the cloud found last, negative outside, before its surface is roughened. */
      const inside = (p: V3): F => {
        const from = p.xz.sub(kind.xy).toVar();
        from.subAssign(floor(from.div(FIELD_SPAN).add(0.5)).mul(FIELD_SPAN));
        const here = vec3(from.x.mul(turn.x).sub(from.y.mul(turn.y)).mul(flip), p.y, from.x.mul(turn.y).add(from.y.mul(turn.x))).div(kind.z);
        return shapeDistance(this.shapes, floor(kind.w) as unknown as F, here as unknown as V3).mul(kind.z).negate() as unknown as F;
      };
      (Loop as unknown as (options: object, body: () => void) => void)({ start: 0, end: 200, type: 'int', name: 'walk' }, () => {
        If(t.greaterThan(to).or(clear.lessThan(0.02)), () => { Break(); });
        const p = place(t as unknown as F).toVar() as unknown as V3;
        kind.assign(textureLoad(this.field, ivec2(mod(floor(p.xz.div(FIELD_SPAN / FIELD_SIZE)), FIELD_SIZE))));
        If(kind.z.lessThan(0), () => { t.addAssign(kind.z.negate().div(level).add(t.mul(0.001))); }).Else(() => {
          const angle = fract(kind.w).mul(4 * Math.PI).toVar();
          flip.assign(select(angle.greaterThan(2 * Math.PI), float(-1), float(1)));
          turn.assign(vec2(cos(angle), sin(angle)));
          const rough = min(kind.z.mul(0.2), 135).toVar(), smooth = inside(p).add(rough.mul(0.24)).toVar(), least = t.mul(0.0012).add(7);
          If(smooth.lessThan(0), () => { t.addAssign(smooth.mul(-0.9).add(least)); }).Else(() => {
            const shred = select(kind.w.greaterThanEqual(10), float(1), float(0)), grain = this.grain(p.div(440) as unknown as V3).toVar(), fine = this.grain(p.div(143).add(0.4) as unknown as V3).toVar();
            // Crisp billows on top, where the cloud still grows; torn edges toward the base and in shreds.
            const torn = max(shred, smoothstep(0, 170, p.y).mul(-0.5).add(0.5)).toVar(), relief = grain.x.add(fine.x.mul(0.3)).toVar();
            const depth = smooth.sub(relief.mul(rough)).sub(max(grain.z.mul(0.6).add(grain.w.mul(0.4)).sub(0.36), 0).mul(torn).mul(rough).mul(2.2)).toVar();
            If(depth.lessThan(0), () => { t.addAssign(max(depth.mul(-0.45), least)); }).Else(() => {
              const foot = smoothstep(0, 40, p.y.add(grain.z.sub(0.5).mul(90))), solid = smoothstep(0, t.mul(0.001).add(5).add(torn.mul(24)), depth).mul(foot).mul(shred.mul(-0.65).add(1)).mul(veil).mul(EXTINCTION).toVar();
              const step = t.mul(0.0015).add(7).add(depth.mul(0.14)).mul(jitter.mul(0.6).add(0.7)).toVar(), shade = float(0).toVar();
              // Toward the light, in strides that double.
              let away = 0;
              for (const stride of [18, 42, 95, 210, 440]) {
                const there = p.add(this.key.mul(stagger.mul(stride).add(away))).toVar() as unknown as V3, within = inside(there);
                shade.addAssign(smoothstep(-3, 12, stride < 50 ? within.add(rough.mul(0.24)).sub(this.grain(there.div(440) as unknown as V3).x.mul(rough)) : within).mul(smoothstep(-10, 40, there.y)).mul(stride * EXTINCTION));
                away += stride;
              }
              shade.mulAssign(veil);
              const many = exp(shade.mul(-0.25)).mul(0.17).add(exp(shade.mul(-0.05)).mul(0.13));
              const glow = this.low.mul(direct.mul(exp(shade.negate())).add(wide.mul(exp(shade.mul(-0.5))).mul(0.5)).add(many));
              // Light from all around reaches the billows, less of it the creases between them and the depths.
              const open = exp(depth.mul(-0.012)).mul(relief.mul(-1.1).add(1.3)).toVar(), high = smoothstep(0, 420, p.y);
              const ambient = this.above.mul(open.mul(0.8).add(0.2)).mul(high.mul(0.6).add(0.4)).mul(0.26).add(this.below.mul(exp(p.y.mul(-0.005)).mul(0.8).add(0.2)).mul(open.mul(0.4).add(0.6)).mul(0.3));
              const through = exp(solid.mul(step).negate()).toVar(), share = clear.mul(through.oneMinus()).toVar();
              light.addAssign(glow.add(ambient).mul(share)); far.addAssign(t.mul(share)); weight.addAssign(share);
              clear.mulAssign(through);
              t.addAssign(step);
            });
          });
        });
      });
      // The air in between takes the clouds' light and gives its own, until at the horizon only the sky's color is left.
      const air = exp(vec3(5.8e-6, 13.6e-6, 33.1e-6).add(this.haze.mul(1.6e-5)).mul(far.div(weight.max(1e-4))).negate()).toVar();
      return vec4(light.mul(air).add(sky.mul(air.oneMinus()).mul(this.between).mul(clear.oneMinus())), clear);
    })() as unknown as V4;
  }
}
