import type { Node } from 'three/webgpu';
import { Fn, If, abs, attribute, cameraViewMatrix, cross, dFdx, dFdy, float, floor, fract, length, max, mix, normalWorldGeometry, normalize, positionWorld, sin, smoothstep, step, time, varying, vec2, vec3, vec4 } from 'three/tsl';
import { noiseAt } from '../../rendering/tsl/noise';
import { stoppedAt } from './shelter';
import { weather } from './weather';

type F = Node<'float'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>;
type Sum<T> = T & { assign(v: unknown): void; addAssign(v: unknown): void; mulAssign(v: unknown): void };

/** Two numbers of its own for a cell of a grid. */
export const dice = (cell: V2): V2 => { const p = fract(vec3(cell.x, cell.y, cell.x).mul(vec3(0.1031, 0.103, 0.0973))).toVar(), q = p.add(p.dot(p.yzx.add(33.33))).toVar(); return fract(q.xx.add(q.yz).mul(q.zy)) as unknown as V2; };

/** The slope of the rings that rain draws on water: each drop opens one that widens to a hand's breadth and is gone. `span`: metres a pixel covers, for they are not seen from far off. */
export const rainRings = (at: V2, span: F): V2 => Fn(() => {
  const slope = vec2(0).toVar() as unknown as Sum<V2>;
  If(weather.rain.greaterThan(0.01), () => {
    for (const [wide, rate, shift] of [[0.46, 0.7, 0], [0.29, 1, 41.3]] as const) {
      const p = at.div(wide).add(shift).toVar(), cell = floor(p).toVar(), turn = time.mul(rate).add(dice(cell as unknown as V2).x.mul(9)).toVar(), age = fract(turn).toVar(), own = dice(cell.add(floor(turn).mul(17.7)) as unknown as V2).toVar();
      const from = fract(p).sub(own.mul(0.5).add(0.25)).toVar(), far = length(from).toVar(), front = far.sub(age.mul(0.26)).mul(42);
      slope.addAssign(from.div(far.max(0.02)).mul(sin(front)).mul(smoothstep(4.7, 1, abs(front))).mul(age.oneMinus().pow(2)).mul(step(own.y, weather.rain)));
    }
    slope.mulAssign(smoothstep(0.09, 0.012, span).mul(0.95));
  });
  return slope;
})() as unknown as V2;

/** How far rain has broken the mirror of a water whose rings are too small to see from here: 0 to 1, by the metres a pixel covers. */
export const pelted = (span: F): F => smoothstep(0.012, 0.12, span).mul(weather.rain) as unknown as F;

/** Where the water's edge stands: it laps at the bank, a hand's breadth up and back, never all along at once. In metres, to add to its depth. */
export const lapping = (at: V2): F => sin(time.mul(0.95).add(at.x.mul(0.83)).add(at.y.mul(0.61))).mul(sin(time.mul(0.37).add(at.x.mul(0.19)).sub(at.y.mul(0.27))).mul(0.4).add(0.6)).mul(0.022).mul(weather.wind.min(1.4)) as unknown as F;

/** Metres from a pane at which rain may come down, and metres that a gust carries it in under a roof for each metre that it falls. */
const BEFORE_PANE = [0.4, 1, 1.8, 2.8] as const, DRIVEN = 0.6;
/** How much of the rain reaches a pane, by the attribute `weatherside` (see `weathersides`). Under eaves it is the lower part, where the rain drives in. */
const rained = (): F => {
  const side = attribute<'float'>('weatherside', 'float'), p = positionWorld;
  const reached = (way: Node<'float'>): F => {
    const out = normalize(normalWorldGeometry).xz.mul(way).toVar(), roof = stoppedAt(p.xz.add(out.mul(0.1)) as unknown as V2).sub(p.y).toVar(), open = (far: number): Node<'float'> => step(stoppedAt(p.xz.add(out.mul(far)) as unknown as V2), p.y.add(0.3));
    return BEFORE_PANE.reduce<Node<'float'>>((sum, far, i) => sum.max(open(far).mul(i === 0 ? 1 : smoothstep(far - 0.5, far + 0.5, roof.mul(DRIVEN)))), roof.lessThan(0.3).select(float(1), float(0))) as unknown as F;
  };
  return varying(Fn(() => {
    const wet = float(0).toVar() as unknown as Sum<F>;
    If(side.abs().greaterThan(0.5), () => {
      wet.assign(reached(side.greaterThan(1.5).select(float(1), side.sign())));
      If(side.greaterThan(1.5), () => { wet.assign(wet.max(reached(float(-1)))); });
    });
    return wet;
  })()) as unknown as F;
};

/** Drops on the panes that rain reaches: beads that grow, let go and come again elsewhere, and some that run down and leave a short trail of smaller ones. How they bend the pane across and up (xy), and how much of it they cover (z). */
export const beads = (): V3 => {
  const open = rained();
  return Fn(() => {
    const out = vec3(0).toVar() as unknown as Sum<V3>;
    If(weather.rain.mul(open).greaterThan(0.05).and(normalWorldGeometry.y.abs().lessThan(0.9)), () => {
      const n = normalize(normalWorldGeometry).toVar(), across = normalize(cross(vec3(0, 1, 0), n)).toVar(), p = vec2(positionWorld.dot(across), positionWorld.y).toVar(), pixel = length(p.fwidth()).toVar(), tilt = vec2(0).toVar() as unknown as Sum<V2>, cover = float(0).toVar() as unknown as Sum<F>;
      for (const [wide, shift, lasts] of [[0.037, 0, 0.045], [0.021, 7.7, 0.028]] as const) {
        // Rows moved against each other, and bare patches between, or one would see the grid.
        const row = floor(p.y.div(wide).add(shift)), q = vec2(p.x.div(wide).add(shift).add(dice(vec2(row, 5) as unknown as V2).x), p.y.div(wide).add(shift)).toVar(), cell = floor(q).toVar(), life = time.mul(dice(cell as unknown as V2).y.add(0.5).mul(lasts)).add(dice(cell as unknown as V2).x.mul(31)).toVar(), age = fract(life).toVar();
        const own = dice(cell.add(floor(life).mul(3.7)) as unknown as V2).toVar(), gone = smoothstep(0.95, 1, age).toVar(), from = fract(q).sub(own.mul(0.44).add(0.28)).add(vec2(0, gone.mul(gone).mul(0.7))).toVar(), r = fract(own.x.mul(57)).pow(3).mul(0.2).add(0.045).mul(smoothstep(0, 0.8, age).sqrt()).mul(gone.mul(0.6).oneMinus()).max(0.004), d = length(from).toVar();
        const lies = smoothstep(r, r.mul(0.72), d).mul(step(own.x, open.mul(0.36))).toVar();
        tilt.addAssign(from.div(r).mul(lies)); cover.assign(max(cover, lies));
      }
      const lane = p.x.div(0.075).toVar(), k = floor(lane).toVar(), own = dice(vec2(k, 3)).toVar(), fall = 1.9, runs = time.mul(own.x.mul(0.5).add(0.3)).add(own.y.mul(40)).toVar(), hurried = runs.add(sin(runs.mul(2.1)).mul(0.45)).mul(0.16).add(own.x).add(p.y.div(fall)).toVar();
      const lot = dice(vec2(k, floor(hurried)) as unknown as V2).toVar(), y = fract(hurried).mul(fall).toVar(), x = fract(lane).sub(lot.y.mul(0.6).add(0.2)).add(sin(p.y.mul(9).add(own.y.mul(60))).mul(0.018)).add(sin(p.y.mul(47).add(own.x.mul(90))).mul(0.008)).mul(0.075).toVar(), some = step(lot.x, open.mul(0.4)).toVar();
      const head = vec2(x.div(0.005), y.sub(0.02).div(0.0085)).toVar(), onHead = smoothstep(1, 0.7, length(head)).mul(some);
      // What it leaves behind tears into beads at once.
      const bead = p.y.div(0.011).add(own.x.mul(9)).toVar(), size = dice(vec2(floor(bead), k) as unknown as V2).x.mul(0.6).add(0.25).mul(smoothstep(0.26, 0.05, y)).toVar(), left = vec2(x.div(0.0026), fract(bead).sub(0.5).mul(2)).div(size.max(0.05)).toVar(), trail = smoothstep(1, 0.6, length(left)).mul(step(0.032, y)).mul(step(y, 0.26)).mul(some);
      tilt.assign(mix(tilt, left, trail)); tilt.assign(mix(tilt, head, onHead));
      out.assign(vec3(tilt, max(cover, max(onHead, trail.mul(0.8)))).mul(smoothstep(0.012, 0.0025, pixel)).mul(weather.rain));
    });
    return out;
  })() as unknown as V3;
};
/** The pane's own normal, in view space, with the drops on it. */
export const beaded = (normal: V3, drops: V3): V3 => { const n = normalWorldGeometry, across = vec3(n.z, 0, n.x.negate()).div(length(n.xz).max(0.1)); return normalize(normal.add(cameraViewMatrix.mul(vec4(across.mul(drops.x).add(vec3(0, 1, 0).mul(drops.y)).mul(0.5), 0)).xyz)) as unknown as V3; };
/** What one sees in a drop: the view upside down, the sky at its foot. `sky` is how bright that is. */
export const inDrop = (drops: V3, sky: V3): V3 => sky.mul(drops.z).mul(smoothstep(0.5, -0.9, drops.y).mul(0.4).add(0.06)) as unknown as V3;

/** What of a surface rain changes. */
export interface Soaked { color: V3; roughness: F; normal: V3 }
/** Rain on whatever stands in the open: what is porous turns dark, what is smooth shines, and on level ground water stands in the hollows, with rings in it. `reached`: 0 to 1, how much of the rain arrives there. `holds`: how much of it stays on top: grass and soil drink it. */
export const soaked = ({ color, roughness, normal }: Soaked, reached: F, holds = 1): Soaked => {
  const film = Fn(() => {
    const out = vec4(0).toVar() as unknown as Sum<Node<'vec4'>>;
    If(weather.rain.greaterThan(0.01).and(reached.greaterThan(0.01)), () => {
      const up = normalWorldGeometry.y.toVar(), at = positionWorld.xz as unknown as V2, wet = weather.rain.mul(reached).toVar(), level = smoothstep(0.985, 0.998, up).toVar(), uneven = noiseAt(vec3(at.div(2.3), 3)).add(noiseAt(vec3(at.div(0.6), 7)).mul(0.35)).toVar();
      const stands = smoothstep(0.06, 0.24, uneven).mul(level).mul(wet).mul(holds).toVar(), rings = vec2(0).toVar() as unknown as Sum<V2>;
      If(stands.greaterThan(0.05), () => { rings.assign(rainRings(at, max(length(dFdx(at)), length(dFdy(at))) as unknown as F).mul(0.5)); });
      out.assign(vec4(wet.mul(smoothstep(-0.1, 0.5, up).mul(0.6).add(0.4)), stands, rings));
    });
    return out;
  })().toVar() as unknown as Node<'vec4'>, porous = smoothstep(0.3, 0.8, roughness);
  const flat = normalize(cameraViewMatrix.mul(vec4(film.z.negate(), 1, film.w.negate(), 0)).xyz);
  return {
    color: color.mul(mix(float(1), mix(float(0.9), float(0.5), porous), film.x)) as unknown as V3,
    roughness: mix(mix(roughness, roughness.mul(0.3).max(0.12), film.x.mul(holds)), 0.05, film.y) as unknown as F,
    normal: normalize(mix(normal, flat, film.y.mul(0.95))) as unknown as V3,
  };
};
