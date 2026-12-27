import { If, abs, exp, float, floor, fract, max, min, mix, mod, select, vec2, vec3 } from 'three/tsl';
import { fbm, noise, ramp, rand, spots, v2, voronoi, wrap, type F, type Family, type Pair, type SurfaceNodes, type Tone, type Uniforms, type V2, type V3 } from './noise';

/** Stone, brick, tile, concrete, plaster, paint, metal and bare ground: a body of matter, whole or laid in units with joints. Lengths are metres. */
export interface Mineral {
  /** 0 = courses, 1 = hexagons, 2 = irregular stones. */
  layout: number;
  /** Units per tile, across and up. */
  units: Pair;
  /** How far widths and heights differ, 0 to 1. Joints line up again after `band` units across and up; 0 across starts each course anywhere. Irregular stones shrink by up to `uneven` x, which leaves chips in a matrix. */
  uneven: Pair; band: Pair;
  joint: number; /** Depth of the joints. */ sunk: number; mortar: Tone; /** Roughness of what fills them, and how much paint it takes. */ filled: number; covered: number;
  /** Radius of the units' corners; for irregular stones how round they are. */
  corner: number; /** How far edges wander. */ ragged: number; /** Bites out of the edges. */ chipped: number; /** Rounding of the edges. */ arris: number;
  /** Distance over which a face curves away toward its edge, and how deep. */
  pillow: Pair;
  /** How far units stand in and out; how much their faces lean, as a slope. */
  proud: number; tilt: number;
  /** Thickness of a unit's lower edge over the course below. */
  lap: number;
  /** Tones the units are picked from; `accent` replaces a share of them. */
  low: Tone; high: Tone; accent: Tone; accents: number; /** How far units lean to red or to blue, as the fire or the bed they come from left them. */ hued: number; /** 1 lays `low` and `high` like a chessboard. */ alternate: number;
  /** 1 presses `accent` into every unit as rings about its corners and a star in its middle. */ motif: number;
  /** Large soft patches: size, and their effect on tone and roughness. */
  cloud: Pair; cloudTone: number; cloudRough: number;
  /** A second tone that shows in patches of `stainSize`. */
  stain: Tone; stainSize: Pair; stained: number;
  /** Relief of the face: size of its largest features, depth, and how much lighter it stands out. `cleft` breaks it into steps. */
  relief: Pair; reliefDepth: number; reliefTone: number; cleft: number;
  /** The finest texture: size of a grain, its effect on tone and roughness, and depth. */
  grain: Pair; grainTone: number; grainRough: number; grainDepth: number;
  /** Veins: how many cross the tile along u and v, their width in metres, how far they wander in spacings, strength. */
  vein: Tone; veins: Pair; veinWidth: number; veinBend: number; veined: number; /** Strength of the soft haze along them. */ smoke: number;
  /** Specks of another color: size, share of the places filled. */
  speck: Tone; specks: Pair; specked: number;
  /** Holes: size, share of the places filled, depth. */
  pits: Pair; pitted: number; pitDepth: number;
  roughness: number; /** Darkening in and beside the joints. */ grime: number;
}

const defaults: Mineral = {
  layout: 0, units: [1, 1], uneven: [0, 0], band: [1, 1], joint: 0, sunk: 0, mortar: [0.4, 0.38, 0.35], filled: 0.93, covered: 0.3, corner: 0, ragged: 0, chipped: 0, arris: 0, pillow: [1, 0], proud: 0, tilt: 0, lap: 0,
  low: [0.5, 0.5, 0.5], high: [0.5, 0.5, 0.5], accent: [0.5, 0.5, 0.5], accents: 0, hued: 0, alternate: 0, motif: 0, cloud: [0.5, 0.5], cloudTone: 0.05, cloudRough: 0.05, stain: [0.5, 0.5, 0.5], stainSize: [0.6, 0.6], stained: 0,
  relief: [0.05, 0.05], reliefDepth: 0, reliefTone: 0.12, cleft: 0, grain: [0.002, 0.002], grainTone: 0, grainRough: 0, grainDepth: 0, vein: [0.3, 0.3, 0.3], veins: [1, 3], veinWidth: 0.004, veinBend: 0.6, veined: 0, smoke: 0.4,
  speck: [0.2, 0.2, 0.2], specks: [0.01, 0.01], specked: 0, pits: [0.02, 0.02], pitted: 0, pitDepth: 0, roughness: 0.6, grime: 0,
};

function build(at: V2, u: Uniforms<Mineral>, size: V2, depth: F): SurfaceNodes {
  const pitch = size.div(u.units).toVar(), id = vec2(0).toVar(), edge = float(1).toVar(), local = vec2(0).toVar(), up = float(0.5).toVar(), half = vec2(1).toVar();
  If(u.layout.lessThan(0.5), () => {
    const y = at.y.mul(u.units.y).toVar(), row = floor(y).toVar();
    const heights = (k: F): F => select(wrap(k, u.band.y).lessThan(0.5), float(0), rand(v2(wrap(k, u.units.y), 0), 31).x.sub(0.5).mul(u.uneven.y)) as unknown as F;
    const low = row.add(heights(row as unknown as F)).toVar(), top = row.add(1).add(heights(row.add(1) as unknown as F)).toVar();
    If(y.lessThan(low), () => { top.assign(low); row.subAssign(1); low.assign(row.add(heights(row as unknown as F))); }).ElseIf(y.greaterThan(top), () => { low.assign(top); row.addAssign(1); top.assign(row.add(1).add(heights(row.add(1) as unknown as F))); });
    const course = wrap(row, u.units.y).toVar(), free = u.band.x.lessThan(0.5).toVar(), x = at.x.add(select(free, rand(v2(course as unknown as F, 1), 36).x, 0)).mul(u.units.x).toVar(), column = floor(x).toVar();
    const widths = (k: F): F => select(free.not().and(wrap(k, u.band.x.max(1)).lessThan(0.5)), float(0), rand(v2(wrap(k, u.units.x), course as unknown as F), 35).x.sub(0.5).mul(u.uneven.x)) as unknown as F;
    const left = column.add(widths(column as unknown as F)).toVar(), right = column.add(1).add(widths(column.add(1) as unknown as F)).toVar();
    If(x.lessThan(left), () => { right.assign(left); column.subAssign(1); left.assign(column.add(widths(column as unknown as F))); }).ElseIf(x.greaterThan(right), () => { left.assign(right); column.addAssign(1); right.assign(column.add(1).add(widths(column.add(1) as unknown as F))); });
    id.assign(vec2(wrap(column, u.units.x), course));
    half.assign(vec2(right.sub(left), top.sub(low)).mul(0.5).mul(pitch));
    local.assign(vec2(x.sub(left.add(right).mul(0.5)), y.sub(low.add(top).mul(0.5))).mul(pitch));
    up.assign(y.sub(low).div(top.sub(low)));
    const q = abs(local).sub(half).add(u.corner);
    edge.assign(u.corner.sub(max(q, 0).length()).sub(min(max(q.x, q.y), 0)));
  }).ElseIf(u.layout.lessThan(1.5), () => {
    const here = at.mul(size), step = pitch.mul(vec2(1, 2)), a = mod(here, step).sub(step.mul(0.5)), b = mod(here.sub(step.mul(0.5)), step).sub(step.mul(0.5)), nearest = select(a.dot(a).lessThan(b.dot(b)), a, b).toVar();
    const place = floor(here.sub(nearest).div(pitch.mul(vec2(0.5, 1))).add(0.5));
    id.assign(wrap(place, u.units.mul(vec2(2, 1))));
    local.assign(nearest); half.assign(pitch.mul(0.5));
    edge.assign(pitch.x.mul(0.5).sub(max(abs(nearest.x), abs(nearest.x).mul(0.5).add(abs(nearest.y).mul(0.8660254)))));
  }).Else(() => {
    const cell = voronoi(at, u.units as unknown as V2, size, 0.86, 41, u.corner as unknown as F).toVar();
    id.assign(vec2(cell.w, 7)); local.assign(cell.yz.negate()); half.assign(pitch.mul(0.5)); edge.assign(cell.x.sub(rand(v2(cell.w as unknown as F, 7), 42).x.mul(u.uneven.x).mul(pitch.x).mul(0.5)));
  });

  const dice = rand(id as unknown as V2, 11).toVar(), more = rand(id as unknown as V2, 12).toVar(), jointed = u.joint.greaterThan(0);
  // Each unit is cut from its own place in the matter, so nothing runs on from one to the next.
  const body = select(jointed, at.add(dice.xy), at).toVar() as unknown as V2;
  const wander = float(0).toVar();
  If(u.ragged.greaterThan(0), () => { wander.addAssign(fbm(at, floor(size.mul(28)).max(1) as unknown as V2, 4, 51).mul(u.ragged)); });
  If(u.chipped.greaterThan(0), () => { wander.subAssign(ramp(0.32, 0.75, noise(at, floor(size.mul(55)).max(1) as unknown as V2, 52)).mul(u.chipped)); });
  const rim = edge.add(wander).sub(u.joint.mul(0.5)).toVar();

  const cloud = fbm(body, u.cloud as unknown as V2, 5, 61).toVar(), grain = noise(at, u.grain as unknown as V2, 62).toVar();
  const take = float(1).toVar(), height = float(0).toVar(), color = vec3(mix(u.low, u.high, mix(more.x, wrap(id.x.add(id.y), 2), u.alternate))).toVar(), rough = u.roughness.add(cloud.mul(u.cloudRough)).toVar();
  If(u.motif.greaterThan(0), () => {
    // Quarter rings of four tiles close into a circle, and the star between them has its points on the edges.
    const p = abs(local).div(half).toVar(), corner = p.oneMinus().length().toVar(), ink = ramp(0.012, -0.012, abs(corner.sub(0.62)).sub(0.09)).max(ramp(0.012, -0.012, corner.sub(0.3))), star = ramp(0.012, -0.012, p.x.sqrt().add(p.y.sqrt()).sub(0.86) as unknown as F).mul(ramp(0.1, 0.13, p.length() as unknown as F));
    color.assign(mix(color, u.accent, ink.max(star)));
  });
  If(more.y.lessThan(u.accents), () => { color.assign(mix(color, u.accent, more.z.mul(0.6).add(0.4))); });
  If(u.hued.greaterThan(0), () => { const lean = dice.x.add(more.z).sub(1).mul(u.hued).toVar(); color.mulAssign(vec3(lean.add(1), lean.mul(-0.12).add(1), lean.mul(-1.1).add(1))); });
  color.mulAssign(cloud.mul(u.cloudTone).add(1));
  If(u.stained.greaterThan(0), () => { color.assign(mix(color, u.stain, ramp(-0.1, 0.55, fbm(body, u.stainSize as unknown as V2, 5, 63)).mul(u.stained))); });
  If(u.veined.greaterThan(0), () => {
    // Veins follow the bedding of the stone: lines that wander but never close, thick and smoky in places, a hair in others, lost in between.
    // `stray` lets a second line leave the first and come back to it, as a branch does.
    const strands = (across: V2, wide: F, bend: F, salt: number, stray: number): V2 => {
      const run = body.dot(across).add(fbm(body, vec2(2, 2) as unknown as V2, 6, salt).mul(bend)).add(fbm(body, vec2(9, 9) as unknown as V2, 4, salt + 7).mul(bend).mul(0.12)).toVar();
      if (stray > 0) run.addAssign(ramp(-0.05, 0.6, fbm(body, vec2(4, 4) as unknown as V2, 3, salt + 11)).mul(fbm(body, vec2(5, 5) as unknown as V2, 5, salt + 13)).mul(stray));
      const line = floor(run.add(0.5)).toVar(), far = abs(run.sub(line)).div(across.div(size).length()).toVar(), own = rand(v2(wrap(line.add(420) as unknown as F, abs(across.x).max(1) as unknown as F), salt), 74).toVar();
      const swell = fbm(body.add(own.xy) as unknown as V2, vec2(5, 5) as unknown as V2, 3, salt + 3).add(own.z.sub(0.5).mul(0.9)).toVar(), width = wide.mul(ramp(-0.5, 0.7, swell as unknown as F).mul(2.6).add(0.1)).toVar(), lost = ramp(-0.42, 0.3, swell as unknown as F);
      return vec2(exp(far.div(width).negate()).mul(0.62).add(exp(far.div(width.mul(7)).negate()).mul(u.smoke)), exp(far.div(width.mul(26)).negate())).mul(lost) as unknown as V2;
    };
    const wide = u.veinWidth as unknown as F, bend = u.veinBend as unknown as F, along = u.veins as unknown as V2, main = strands(along, wide, bend, 71, 0).toVar(), branch = strands(along, wide.mul(0.5) as unknown as F, bend, 71, 0.9).toVar();
    const cross = strands(vec2(u.veins.y, u.veins.x.negate()) as unknown as V2, wide.mul(0.35) as unknown as F, bend.mul(1.6) as unknown as F, 91, 0.5).toVar(), share = main.x.max(branch.x.mul(0.7)).max(cross.x.mul(0.45)).mul(u.veined).clamp(0, 1).toVar();
    color.mulAssign(main.y.max(branch.y.mul(0.6)).mul(u.veined).mul(0.14).add(1));
    color.assign(mix(color, u.vein, share));
    take.subAssign(share.mul(0.7));
  });
  If(u.specked.greaterThan(0), () => {
    const large = spots(body, u.specks as unknown as V2, u.specked as unknown as F, 81), fine = spots(body, u.specks.mul(2) as unknown as V2, u.specked as unknown as F, 82);
    color.assign(mix(color, u.speck.mul(large.y.mul(0.9).add(0.55)), ramp(0, 0.35, large.x).mul(large.z.mul(0.7).add(0.3))));
    color.assign(mix(color, u.speck.mul(fine.y.mul(0.9).add(0.55)), ramp(0, 0.4, fine.x).mul(fine.z.mul(0.7).add(0.3))));
  });
  color.mulAssign(grain.mul(u.grainTone).add(1));
  rough.addAssign(grain.mul(u.grainRough));

  If(jointed, () => {
    const near = rim.div(u.arris.max(1e-5)).clamp(0, 1).oneMinus(), curve = rim.div(u.pillow.x.max(1e-5)).clamp(0, 1).oneMinus();
    height.subAssign(u.arris.mul(near.mul(near).oneMinus().sqrt().oneMinus()));
    height.subAssign(u.pillow.y.mul(curve.mul(curve)));
    height.subAssign(u.proud.mul(dice.z));
    height.addAssign(local.dot(more.yz.sub(0.5)).mul(2).mul(u.tilt));
    // Outside its edge a unit drops away steeply.
    height.addAssign(rim.min(0).mul(8));
  });
  height.subAssign(u.lap.mul(up));
  If(u.reliefDepth.greaterThan(0), () => {
    const rise = fbm(body, u.relief as unknown as V2, 6, 64).toVar(), steps = rise.mul(6).toVar(), stepped = floor(steps).add(ramp(0.72, 1, fract(steps) as unknown as F)).div(6);
    height.addAssign(mix(rise, stepped, u.cleft).mul(0.5).sub(0.3).mul(u.reliefDepth));
    color.mulAssign(rise.mul(u.reliefTone).add(1));
  });
  height.addAssign(grain.mul(0.5).sub(0.5).mul(u.grainDepth));
  If(u.pitted.greaterThan(0), () => {
    const pit = spots(body, u.pits as unknown as V2, u.pitted.mul(ramp(-0.35, 0.35, cloud as unknown as F)) as unknown as F, 91).toVar(), small = spots(body, u.pits.mul(3) as unknown as V2, u.pitted.mul(0.7) as unknown as F, 92), hole = max(ramp(0, 0.45, pit.x), ramp(0, 0.6, small.x).mul(0.5)).toVar();
    height.subAssign(hole.mul(u.pitDepth));
    color.mulAssign(hole.mul(0.3).oneMinus());
    rough.addAssign(hole.mul(0.25));
  });
  // The filling lies at its own level and a unit shows wherever it stands above it.
  const sand = noise(at, floor(size.div(0.0016)) as unknown as V2, 95).mul(u.joint.div(0.008).min(1)).toVar();
  // A trowel leaves it hollow by a millimetre or so, however deep it lies.
  const struck = float(0.0014).div(u.sunk.max(1e-5)).min(0.14).toVar(), hollow = ramp(0, 1, rim.negate().div(u.joint.mul(0.5).max(1e-5)) as unknown as F).mul(struck).add(struck.oneMinus());
  // It never reaches over a face, however low that lies.
  const bed = u.sunk.negate().mul(hollow).add(sand.mul(0.0004)).sub(u.lap.mul(up)).sub(ramp(0, 0.005, rim as unknown as F).mul(depth)).toVar();
  const inside = select(jointed, ramp(-0.0006, 0.0006, height.sub(bed) as unknown as F), float(1)).toVar();
  color.mulAssign(mix(float(1), height.sub(bed).div(0.003).max(0).negate().exp().oneMinus(), u.grime.mul(select(jointed, 1, 0))));
  // Under the edge of the course above it is dark, whatever the light, the further down the thicker that edge is.
  color.mulAssign(select(u.lap.greaterThan(0), mix(float(0.04), float(1), ramp(0, u.lap.mul(2.6).add(0.005), up.oneMinus().mul(half.y).mul(2) as unknown as F)), float(1)));
  const filling = u.mortar.mul(sand.mul(0.16).add(1)).mul(cloud.mul(0.12).add(1)).mul(u.grime.mul(0.4).oneMinus());
  return { height: select(jointed, max(bed, height), height).div(depth).add(1).clamp(0, 1), albedo: mix(filling, color, inside).max(0.002) as unknown as V3, roughness: mix(u.filled, rough.clamp(0.04, 1), inside) as unknown as F, take: mix(u.covered, take, inside) as unknown as F };
}

export const mineral: Family<Mineral> = { defaults, sizes: ['cloud', 'stainSize', 'relief', 'grain', 'specks', 'pits'], build };
