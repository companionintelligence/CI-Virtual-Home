import { If, abs, cos, exp, float, floor, fract, max, min, mix, select, vec2, vec3 } from 'three/tsl';
import { fbm, noise, ramp, rand, wrap, type F, type Family, type Pair, type Tone, type Uniforms, type V2, type V3 } from './noise';

/** Shapes that run along v: corrugated and seamed sheet, curved roof tiles, battens, poles, bark. Lengths are metres. */
export interface Profile {
  /** 0 = waves, 1 = flat sheet with standing seams, 2 = curved tiles in courses, 3 = boards with battens, 4 = poles, 5 = ridged bark, 6 = weather: patches as roughness, runs of rain as height. */
  shape: number;
  /** Ribs across, and courses or joints along v. */
  count: Pair;
  /** Width of a seam or batten; how high it stands. */
  rib: Pair;
  /** How far each course stands over the one below. */
  lip: number;
  low: Tone; high: Tone;
  /** Soft patches: size and strength; streaks that rain leaves along v. */
  cloud: Pair; clouded: number; streaked: number;
  /** Grain: its size, effect on tone and roughness, depth. */
  grain: Pair; grainTone: number; grainRough: number; grainDepth: number;
  /** Slow waves in a sheet. */
  dent: number;
  roughness: number;
}

const TURN = Math.PI * 2;

export const profile: Family<Profile> = {
  defaults: { shape: 0, count: [8, 1], rib: [0.04, 0.018], lip: 0, low: [0.4, 0.4, 0.4], high: [0.45, 0.45, 0.45], cloud: [0.3, 0.6], clouded: 0.08, streaked: 0.05, grain: [0.002, 0.002], grainTone: 0.03, grainRough: 0.03, grainDepth: 0, dent: 0, roughness: 0.5 },
  sizes: ['cloud', 'grain'],
  build(at: V2, u: Uniforms<Profile>, size: V2, depth: F) {
    const cloud = fbm(at, u.cloud as unknown as V2, 5, 11).toVar(), grain = noise(at, u.grain as unknown as V2, 12).toVar(), streak = fbm(at, vec2(floor(size.x.div(0.03)).max(1), 1) as unknown as V2, 4, 13).toVar();
    const x = at.x.mul(u.count.x).toVar(), pitch = size.div(u.count).toVar(), column = floor(x).toVar(), f = fract(x).sub(0.5).toVar(), off = abs(f).mul(pitch.x).toVar();
    const height = float(0).toVar(), id = vec2(column, 0).toVar(), shade = float(1).toVar(), burnt = vec3(1).toVar(), extra = float(0).toVar();
    If(u.shape.lessThan(0.5), () => { height.assign(cos(f.mul(TURN)).mul(0.5).sub(0.5).mul(u.rib.y)); })
      .ElseIf(u.shape.lessThan(1.5), () => {
        // A folded seam stands on a sheet that is never quite flat.
        const edge = u.rib.x.mul(0.5).sub(off).toVar(), seam = ramp(-0.002, 0.0015, edge as unknown as F).toVar(), fold = exp(off.sub(u.rib.x.mul(0.5)).max(0).div(-0.006));
        height.assign(seam.oneMinus().negate().mul(u.rib.y).add(fbm(at, vec2(u.count.x, 2) as unknown as V2, 3, 14).mul(u.dent)));
        shade.assign(fold.mul(seam.oneMinus()).mul(0.25).oneMinus());
      }).ElseIf(u.shape.lessThan(2.5), () => {
        const y = at.y.mul(u.count.y).add(rand(vec2(wrap(column, u.count.x), 3) as unknown as V2, 15).x.sub(0.5).mul(0.045)).toVar(), row = floor(y), up = fract(y).toVar(); id.assign(vec2(wrap(column, u.count.x), wrap(row, u.count.y)));
        // A round cover beside a flat pan, each tile lapping the one below.
        const across = f.add(0.5).toVar(), cover = across.sub(0.3).div(0.3).toVar(), pan = across.sub(0.8).div(0.2).toVar(), roll = cover.mul(cover).oneMinus().max(0).sqrt(), dip = pan.mul(pan).mul(0.22).min(0.22), own = rand(id as unknown as V2, 16);
        height.assign(select(abs(cover).lessThan(1), roll.max(0.2), dip).sub(1).mul(u.rib.y).sub(u.lip.mul(up)).sub(own.z.mul(0.003)));
        const butt = up.oneMinus().mul(pitch.y).toVar();
        // Laid in courses, not rolled as one sheet: under the thick lower edge of every tile lies a dark line with a soft shade below it, which has to tell more from afar than the pans between the rolls do.
        const lap = mix(float(0.12), float(1), ramp(0, 0.016, butt as unknown as F)).mul(mix(float(0.66), float(1), ramp(0.008, 0.075, butt as unknown as F)));
        shade.assign(lap.mul(mix(float(0.5), float(1), select(abs(cover).lessThan(1), ramp(0, 0.5, roll as unknown as F), ramp(0.9, 0.2, abs(pan) as unknown as F).mul(0.42)))));
        // The lower edge is worn pale. Some burn darker than others, one in nine or so nearly brown, and what grows on them starts at the lower edge.
        const seared = ramp(0.86, 0.93, own.z as unknown as F).mul(0.34).oneMinus(), worn = ramp(0.14, 0.02, up as unknown as F).mul(0.12).add(1);
        burnt.assign(vec3(1, mix(float(1), float(0.94), own.x), mix(float(1), float(0.86), own.x)).mul(own.y.sub(0.5).mul(0.3).add(1)).mul(seared).mul(worn).mul(ramp(0.4, 0.06, up as unknown as F).mul(cloud.mul(0.5).add(0.5).max(0)).mul(0.24).oneMinus()));
      }).ElseIf(u.shape.lessThan(3.5), () => {
        const edge = u.rib.x.mul(0.5).sub(off).toVar(), batten = ramp(-0.0008, 0.0008, edge as unknown as F).toVar(), eased = edge.div(0.003).clamp(0, 1).oneMinus(), wood = noise(at, floor(size.div(vec2(0.0022, 0.12))) as unknown as V2, 17).toVar();
        height.assign(mix(u.rib.y.negate(), eased.mul(eased).mul(-0.002), batten).add(wood.mul(0.0002)));
        shade.assign(exp(edge.negate().max(0).div(-0.004)).mul(batten.oneMinus()).mul(0.4).oneMinus().mul(wood.mul(0.02).add(1)));
      }).ElseIf(u.shape.lessThan(4.5), () => {
        const own = rand(vec2(wrap(column, u.count.x), 5) as unknown as V2, 18).toVar(), t = f.mul(2.04).toVar(), y = at.y.mul(u.count.y).add(own.x).toVar(), to = abs(fract(y).sub(0.5)).mul(pitch.y).toVar(), rim = ramp(0.98, 0.8, abs(t) as unknown as F).toVar(), node = exp(to.mul(to).div(-0.00002)).mul(rim).toVar(), groove = exp(to.sub(0.004).mul(to.sub(0.004)).div(-0.000002)).mul(rim);
        id.assign(vec2(wrap(column, u.count.x), wrap(floor(y.add(0.5)), u.count.y)));
        height.assign(t.mul(t).oneMinus().max(0).sqrt().sub(1).mul(u.rib.y).add(node.mul(0.0016)).sub(groove.mul(0.0008)).sub(own.y.mul(0.003)));
        shade.assign(groove.mul(0.35).oneMinus().mul(noise(at, floor(size.div(vec2(0.0012, 0.09))) as unknown as V2, 19).mul(0.09).add(1)).mul(ramp(1, 0.86, abs(t) as unknown as F).mul(0.8).add(0.2)));
        extra.assign(node.mul(0.1));
      }).ElseIf(u.shape.greaterThan(5.5), () => {
        // Water keeps to its run for a metre and more, and leaves some of them out.
        const runs = fbm(at, vec2(u.count.x, 2) as unknown as V2, 3, 25), some = fbm(at, vec2(5, 2) as unknown as V2, 3, 26);
        height.assign(runs.mul(0.9).add(some.mul(0.8)).mul(0.5).add(0.5).clamp(0, 1).sub(1));
      }).Else(() => {
        // Plates that split apart as the trunk grows.
        const sway = vec2(fbm(at, vec2(floor(u.count.x.div(2)).max(1), 3) as unknown as V2, 4, 20), 0).mul(0.09), q = at.add(sway) as unknown as V2;
        const deep = abs(noise(q, vec2(u.count.x, u.count.y) as unknown as V2, 21)).toVar(), cross = abs(noise(q, vec2(u.count.x, u.count.y.mul(3)) as unknown as V2, 22)).toVar(), crack = min(deep.mul(1.5), cross.mul(2.4).add(0.12)).toVar(), flakes = fbm(at, vec2(u.count.x.mul(3), u.count.y.mul(4)) as unknown as V2, 4, 23);
        height.assign(ramp(0, 0.42, crack as unknown as F).sub(1).mul(u.rib.y).add(flakes.mul(u.rib.y).mul(0.22)));
        shade.assign(ramp(0, 0.35, crack as unknown as F).mul(0.65).add(0.35).mul(flakes.mul(0.35).add(1)));
      });
    const own = rand(id as unknown as V2, 24).toVar();
    const color = mix(u.low, u.high, own.x).mul(cloud.mul(u.clouded).add(1)).mul(streak.mul(u.streaked).add(1)).mul(grain.mul(u.grainTone).add(1)).mul(shade).mul(burnt).add(extra.mul(u.high));
    return {
      height: max(height.add(grain.mul(0.5).sub(0.5).mul(u.grainDepth)).div(depth).add(1), 0).min(1) as unknown as F, albedo: vec3(color).max(0.002) as unknown as V3,
      roughness: select(u.shape.greaterThan(5.5), cloud.mul(0.62).add(0.5), u.roughness.add(cloud.mul(0.06)).add(grain.mul(u.grainRough)).add(streak.mul(u.streaked).mul(0.3))).clamp(0.04, 1) as unknown as F, take: float(1) as unknown as F,
    };
  },
};
