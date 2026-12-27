import { ClampToEdgeWrapping, DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, Vector2, type Node } from 'three/webgpu';
import { Fn, If, cameraPosition, float, floor, max, mix, normalWorldGeometry, positionWorld, smoothstep, uniform, vec2, vec3, vec4 } from 'three/tsl';
import type { Disposable } from '../../core/ResourceScope';
import type { WinterPlan } from '../../scene/plan';
import { climbing, noiseAt } from './noise';
import { placed } from './placed';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;
type Sum<T> = T & { assign(v: unknown): void; addAssign(v: unknown): void };

/** Fresh snow, and what feet make of it. */
const SNOW = [0.74, 0.765, 0.8] as const, SLUSH = [0.47, 0.47, 0.46] as const, RIME = [0.76, 0.8, 0.85] as const;
/** A lawn that does not grow: what is green in it goes toward hay. */
const HAY = [1.22, 1.02, 0.56] as const;
/** Metres of snow from which on it hides what it lies on. */
const HIDES = 0.018;

/** What a place of the winter's map says. */
export interface Here { /** Share of the snow that fell there. */ lies: F; tread: F; /** 1 where nothing is above. */ open: F; /** Share of the morning spent in the shade. */ dark: F }

/**
 * Snow and frost as a state of the scene: every material outdoors reads the same few numbers, so that a home can be snowed in or thawed while it is shown. The thick snow is geometry
 * (house/winter.ts); this turns white what is thin, small or far away. A home without a winter is drawn without any of it.
 */
export class WinterState implements Disposable {
  /** How much of the snow and the frost is there, 0 to 1. */
  readonly amount = uniform(1);
  /** Metres that fell, and how hard it froze. */
  readonly snow = uniform(0);
  readonly frost = uniform(0);
  private readonly corner = uniform(new Vector2());
  private readonly span = uniform(new Vector2(1, 1));
  private readonly blank = mapOf(Uint16Array.from([1, 0, -1000, 0.5], (v) => DataUtils.toHalfFloat(v)), 1, 1);
  private readonly map = placed(this.blank);
  private own: DataTexture | null = null;

  /** `fine`: frost on leaves and twigs has a grain of its own. A weak device draws many of them over each other, and none is large enough there to show it. */
  constructor(private readonly fine = true) {}

  load(plan: WinterPlan | undefined): void {
    this.own?.dispose();
    this.own = null;
    this.amount.value = 1; this.snow.value = plan?.snow ?? 0; this.frost.value = plan?.frost ?? 0;
    if (plan) {
      const { x, z, step, w, h, data } = plan.map;
      this.own = mapOf(Uint16Array.from(data, (v) => DataUtils.toHalfFloat(v)), w, h);
      this.corner.value.set(x, z); this.span.value.set(w * step, h * step);
    }
    this.map.value = this.own ?? this.blank;
  }

  /** Looks a place up. What stands more than a hand's breadth under the highest thing over it is covered. */
  here(p: V3 = positionWorld as unknown as V3): Here {
    const at = (this.map.sample((p.xz as unknown as V2).sub(this.corner as unknown as V2).div(this.span as unknown as V2)).level(0 as never) as unknown as Node<'vec4'>).toVar();
    return { lies: at.x as unknown as F, tread: at.y as unknown as F, open: smoothstep(0.35, 0.12, at.z.sub(p.y)) as unknown as F, dark: at.w as unknown as F };
  }

  /** The open country past the lot, for which the map need not be read: the material of that land has no texture to spare. */
  private readonly beyond: Here = { lies: float(1) as unknown as F, tread: float(0) as unknown as F, open: float(1) as unknown as F, dark: float(0.5) as unknown as F };

  /** Under a roof: no snow of its own and next to no frost, without a look at the map. */
  private readonly under: Here = { lies: float(0) as unknown as F, tread: float(0) as unknown as F, open: float(0) as unknown as F, dark: float(0.5) as unknown as F };

  /** How far a depth of snow hides a surface that faces `up`, 1 straight up. */
  covers(up: F, { lies, open, tread }: Here): F {
    const depth = this.snow.mul(this.amount).mul(lies).mul(tread.mul(0.86).oneMinus()).mul(open);
    return smoothstep(0.32, 0.62, up).mul(smoothstep(0.1, 1, depth.div(HIDES).add(near(26).mul(0.35)))) as unknown as F;
  }

  /** Grass in winter. */
  dormant(color: V3): V3 { return mix(color, vec3(...HAY).mul(color.dot(vec3(0.3, 0.59, 0.11))), grain(0.8).mul(0.2).add(0.62)) as unknown as V3; }

  /** How white frost makes a surface: most of all one that looks at the sky, and thinner where the sun of the morning has been. */
  rime(up: F, { open, dark }: Here, even = false): F {
    return Fn(() => {
      const white = float(0).toVar() as unknown as Sum<F>;
      If(this.frost.mul(this.amount).greaterThan(0.001), () => {
        const cold = smoothstep(0.15, 0.7, dark.add(grain(1.3).mul(0.2)));
        white.assign(this.frost.mul(this.amount).mul(smoothstep(-0.35, 0.85, up).mul(0.8).add(0.06)).mul(open.mul(0.85).add(0.15)).mul(cold.mul(0.42).add(0.58)).mul(even ? grain(2.3).mul(0.14).add(0.88) : near(60).mul(0.45).add(near(9).mul(0.35)).add(0.8)).clamp(0, 1));
      });
      return white;
    })() as unknown as F;
  }

  /** The color of something built or grown: snow where it can lie, a dusting on the relief of a wall, and frost. `rough` is the way the surface faces with its relief in it. `sheltered`: as under a roof, for a material that has no texture to spare. */
  whiten(color: V3, outdoors: F, rough: F, sheltered = false, geometric: F = normalWorldGeometry.y as unknown as F): V3 {
    const plain = color.toVar(), up = geometric.toVar() as unknown as F, facing = rough.toVar() as unknown as F;
    return Fn(() => {
      const seen = vec3(plain).toVar() as unknown as Sum<V3>;
      // Within the house there is no winter, and nothing is asked about it.
      If(outdoors.greaterThan(0), () => {
        // A wall is as open as the ground before it, not as the roof that ends over it.
        const here = sheltered ? this.under : this.here((positionWorld as unknown as V3).add((normalWorldGeometry as unknown as V3).mul(vec3(0.16, 0, 0.16))) as unknown as V3), white = float(0).toVar() as unknown as Sum<F>;
        // What hangs over or stands upright without a relief holds none.
        If(up.greaterThan(0.32), () => { white.assign(this.covers(up, here)); });
        const clings = smoothstep(0.16, 0.42, facing.sub(up.max(0))).mul(smoothstep(0, 0.05, this.snow.mul(this.amount))).mul(here.open).toVar();
        If(clings.greaterThan(0.001), () => { white.assign(max(white, clings.mul(smoothstep(-0.15, 0.4, grain(0.55))).mul(0.7))); });
        // Walls are too warm for frost.
        const frozen = mix(plain, vec3(...RIME), this.rime(facing, here).mul(smoothstep(0.1, 0.5, up).mul(0.8).add(0.05)));
        seen.assign(mix(frozen, mix(vec3(...SNOW), vec3(...SLUSH), here.tread.mul(0.7)), white));
      });
      return seen;
    })() as unknown as V3;
  }

  /** How white a leaf, a needle or a twig is under what lies on it. `up` is the way it faces, its relief included; `even` is for grass, which is as white as the ground between it. */
  onLeaves(up: F, even = false): F {
    const { open, dark } = this.here(), depth = this.snow.mul(this.amount), lying = smoothstep(0.2, 0.85, up.add(near(7).mul(0.55))).mul(smoothstep(0, 0.05, depth)).mul(open).mul(0.82);
    if (!this.fine) return max(lying, this.frost.mul(this.amount).mul(smoothstep(-0.35, 0.85, up).mul(0.8).add(0.06)).mul(open.mul(0.85).add(0.15)).mul(even ? 1 : 0.52).min(1)) as unknown as F;
    return max(lying, this.rime(up, { open, dark: (even ? dark : dark.max(0.4)) as unknown as F, lies: open, tread: float(0) as unknown as F }, even).mul(even ? 1.4 : 0.8).min(1)) as unknown as F;
  }
  /** Snow on leaves, by its share. */
  blanched(color: V3, share: F): V3 { return mix(color, vec3(...SNOW), share) as unknown as V3; }

  /** The land to the horizon. Woods, whose share is `wooded`, are bare and gray, with only some white between their trunks and on their twigs. `far`: a country with a shape of its own, given how steeply it lies there. */
  land(color: V3, wooded: F, far?: F): V3 {
    const up = far ?? normalWorldGeometry.y as unknown as F, here = far ? this.beyond : this.here(), lying = this.covers(up, here), hoar = this.rime(up, here, true), gray = color.dot(vec3(0.3, 0.59, 0.11)), wood = mix(mix(color, vec3(1.25, 1.02, 0.84).mul(gray).mul(1.5), 0.85), vec3(...SNOW), smoothstep(0, 0.05, this.snow.mul(this.amount)).mul(grain(0.9).mul(0.2).add(0.26)).add(this.frost.mul(this.amount).mul(0.12)).clamp(0, 1));
    return mix(mix(mix(this.dormant(color), vec3(...RIME), hoar.mul(0.92)), mix(vec3(...SNOW), vec3(...SLUSH), here.tread.mul(0.7)).mul(grain(0.07).mul(0.05).add(1)), lying), wood, wooded.clamp(0, 1)) as unknown as V3;
  }

  /** The roof of a house far out in the country, as white as the land around it. */
  roof(color: V3): V3 { const up = normalWorldGeometry.y.abs() as unknown as F; return mix(mix(color, vec3(...RIME), this.rime(up, this.beyond, true).mul(0.8)), vec3(...SNOW), this.covers(up, this.beyond)) as unknown as V3; }

  /** How much of a lawn's blades shows: none where they are buried. */
  bare(at: V2, height: F): F { const { lies, tread } = this.here(vec3(at.x, 0, at.y) as unknown as V3); return smoothstep(0.75, 0.2, this.snow.mul(this.amount).mul(lies).mul(tread.mul(0.86).oneMinus()).div(height.max(0.01))) as unknown as F; }

  /** The snow itself: how it looks where it lies thick. `up` is its normal in the world; the result has the hollows of drifts and of footprints in it. */
  surface(normal: V3, tread: F): { color: V3; normal: V3; roughness: F } {
    const e = 0.012;
    // How the snow slopes along x and z, and how far it is trodden: next to nobody has been where most of it lies, and there nothing is asked about feet.
    const found = Fn(() => {
      const p = positionWorld as unknown as V3, slow = climbing(p.mul(1.9) as unknown as V3).toVar(), slope = slow.xz.mul(1.9 * 0.034).toVar() as unknown as Sum<V2>, dirt = float(0).toVar() as unknown as Sum<F>;
      If(tread.greaterThan(0.004), () => {
        const at = p.xz as unknown as V2, h = prints(at).toVar(), sunk = vec2(prints(at.add(vec2(e, 0)) as unknown as V2).sub(h), prints(at.add(vec2(0, e)) as unknown as V2).sub(h)).div(e);
        slope.addAssign(sunk.mul(tread).mul(-0.011));
        dirt.assign(tread.mul(grain(3.1).mul(0.5).add(0.62)).clamp(0, 1).mul(0.62).add(h.mul(tread).mul(0.25)).clamp(0, 1));
      });
      const shows = within(17).toVar();
      If(shows.greaterThan(0), () => { slope.addAssign(climbing(p.mul(17) as unknown as V3).xz.mul(tread.mul(0.004).add(0.0009).mul(17)).mul(shows)); });
      return vec4(slope, dirt, slow.w);
    })().toVar(), slope = vec3(found.x, 0, found.y);
    return {
      color: mix(vec3(...SNOW), vec3(...SLUSH), found.z).mul(found.w.mul(0.035).add(1)) as unknown as V3,
      normal: normal.sub(slope.sub(normal.mul(slope.dot(normal)))).normalize() as unknown as V3,
      roughness: float(0.93).sub(found.z.mul(0.4).min(0.25)) as unknown as F,
    };
  }

  dispose(): void { this.own?.dispose(); this.own = null; this.blank.dispose(); }
}

/** Noise of so many waves a metre, around 0. */
const grain = (waves: number): F => noiseAt((positionWorld as unknown as V3).mul(waves) as unknown as V3);
/** How much of so fine a grain shows from here: none of it once a wave is hardly wider than a pixel. */
const within = (waves: number): F => smoothstep(420 / waves, 250 / waves, (positionWorld as unknown as V3).distance(cameraPosition)) as unknown as F;
/** Noise that is only drawn where one is close enough to see it. */
const near = (waves: number): F => Fn(() => {
  const found = float(0).toVar() as unknown as Sum<F>, shows = within(waves).toVar();
  If(shows.greaterThan(0), () => { found.assign(grain(waves).mul(shows)); });
  return found;
})() as unknown as F;
/** Where soles have pressed: one print to a step of the grid, each turned its own way. */
const prints = (at: V2): F => {
  const cell = at.mul(3.3), i = floor(cell), any = (n: number): F => i.x.mul(127.1).add(i.y.mul(311.7)).add(n * 74.7).sin().mul(43758.5453).fract() as unknown as F;
  const from = cell.sub(i).sub(vec2(any(1).mul(0.24).add(0.38), any(2).mul(0.24).add(0.38))), turn = any(3).mul(6.283), c = turn.cos(), s = turn.sin(), u = from.x.mul(c).add(from.y.mul(s)).div(0.46), v = from.y.mul(c).sub(from.x.mul(s)).div(0.2);
  // Many have been trodden out again by the next.
  return smoothstep(1, 0.15, u.mul(u).add(v.mul(v))).mul(smoothstep(0.35, 0.6, any(4))) as unknown as F;
};

function mapOf(data: Uint16Array, w: number, h: number): DataTexture {
  const map = new DataTexture(data as Uint16Array<ArrayBuffer>, w, h, RGBAFormat, HalfFloatType);
  map.name = 'winter';
  map.magFilter = map.minFilter = LinearFilter; map.wrapS = map.wrapT = ClampToEdgeWrapping;
  map.needsUpdate = true;
  return map;
}
