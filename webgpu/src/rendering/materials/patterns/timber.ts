import { If, abs, dFdx, exp, float, floor, fract, max, min, mix, select, sin, vec2, vec3 } from 'three/tsl';
import { fbm, noise, ramp, rand, spots, v2, wrap, type F, type Family, type Pair, type SurfaceNodes, type Tone, type Uniforms, type V2, type V3 } from './noise';

/** Boards of any species, laid in rows, herringbone or chevron; bare, painted, or as the print they leave in concrete. Lengths are metres. */
export interface Timber {
  /** 0 = rows along u, 1 = herringbone, 2 = chevron. */
  layout: number;
  /** Boards per tile, along and across; for a herringbone the units along the zigzag and the repeats across it. */
  boards: Pair;
  /** For rows: 0 lets boards run on, 1 ends them somewhere in each row, 2 at the tile's own columns, so that whole boards can swap places. */
  ends: number;
  /** Length of a herringbone or chevron board in widths. */
  slender: number;
  gap: number; /** Depth of the gap. */ groove: number; /** Width and depth of the eased edges. */ bevel: Pair;
  /** Thickness of the lower edge over the board below. */
  lap: number;
  /** Early and late wood. */
  light: Tone; dark: Tone;
  /** Growth rings: spacing, strength, and the share of boards cut through the middle of the log, which show arches. */
  rings: number; contrast: number; figure: number;
  /** Broad bands of darker heartwood along the board. */
  streaks: number;
  fiber: number; /** Share of places with an open pore. */ pores: number; /** Knots per metre of board, and their radius. */ knots: number; knot: number;
  /** Difference in tone from board to board. */
  tone: number;
  /** Depth of the grain, how far boards stand in and out, how much they lean, as a slope. */
  relief: number; proud: number; tilt: number;
  /** 1 covers the wood in `light`: only its relief shows. */
  covered: number;
  /** 1 leaves bubbles and clouds of cast concrete. */
  cast: number;
  /** Distance between screws along a board. */
  screws: number;
  roughness: number;
}

const defaults: Timber = {
  layout: 0, boards: [1, 1], ends: 1, slender: 6, gap: 0, groove: 0, bevel: [0, 0], lap: 0, light: [0.5, 0.35, 0.2], dark: [0.3, 0.18, 0.09], rings: 0.003, contrast: 0.7, figure: 0.6, streaks: 0.22, fiber: 0.1, pores: 0, knots: 0, knot: 0.01,
  tone: 0.1, relief: 0.0001, proud: 0, tilt: 0, covered: 0, cast: 0, screws: 0, roughness: 0.5,
};

const TURN = Math.PI * 2;

function build(at: V2, u: Uniforms<Timber>, size: V2, depth: F): SurfaceNodes {
  const id = vec2(0).toVar(), along = float(0).toVar(), across = float(0).toVar(), wide = float(1).toVar(), long = float(1).toVar(), toEnd = float(10).toVar(), here = at.mul(size).toVar();
  If(u.layout.lessThan(0.5), () => {
    const y = at.y.mul(u.boards.y), row = floor(y), x = at.x.mul(u.boards.x).add(rand(v2(row as unknown as F, 0), 21).x.mul(select(u.ends.lessThan(1.5), 1, 0))).toVar(), column = floor(x);
    wide.assign(size.y.div(u.boards.y)); long.assign(size.x.div(u.boards.x));
    id.assign(vec2(wrap(column, u.boards.x), wrap(row, u.boards.y)));
    along.assign(select(u.ends.greaterThan(0.5), x.sub(column), at.x).mul(long)); across.assign(fract(y).sub(0.5).mul(wide));
    If(u.ends.greaterThan(0.5), () => { toEnd.assign(min(along, long.sub(along))); });
  }).ElseIf(u.layout.lessThan(1.5), () => {
    // Laid at 45 degrees, so the zigzag runs along u: a diagonal step of one board width repeats it.
    const n = u.slender, w = size.x.div(u.boards.x.mul(Math.SQRT2)).toVar();
    const grid = vec2(here.x.sub(here.y), here.x.add(here.y)).mul(Math.SQRT1_2).div(w).toVar(), cell = floor(grid).toVar(), d = wrap(cell.x.sub(cell.y), n.mul(2)).toVar(), flat = d.lessThan(n).toVar();
    const start = select(flat, vec2(cell.x.sub(d), cell.y), vec2(cell.x, cell.y.sub(n.mul(2).sub(1).sub(d)))).toVar(), local = grid.sub(start).toVar();
    along.assign(select(flat, local.x, local.y).mul(w)); across.assign(select(flat, local.y, local.x).sub(0.5).mul(w));
    wide.assign(w); long.assign(n.mul(w)); toEnd.assign(min(along, long.sub(along)));
    id.assign(vec2(wrap(start.x.add(start.y), u.boards.x.mul(2)), wrap(start.x.sub(start.y), n.mul(2).mul(u.boards.y)).add(select(flat, float(0), float(0.5))).mul(2)));
  }).Else(() => {
    // Columns of boards cut at 45 degrees, mirrored at every joint.
    const span = size.x.div(u.boards.x), x = at.x.mul(u.boards.x), column = floor(x), odd = wrap(column, 2), run = fract(x).mul(span), slant = select(odd.greaterThan(0.5), run, span.sub(run)), y = here.y.add(slant).div(size.y).mul(u.boards.y), row = floor(y);
    wide.assign(size.y.div(u.boards.y).mul(Math.SQRT1_2)); long.assign(span.mul(Math.SQRT2));
    along.assign(run.mul(Math.SQRT2)); across.assign(fract(y).sub(0.5).mul(wide)); toEnd.assign(min(run, span.sub(run)));
    id.assign(vec2(column, wrap(row, u.boards.y)));
  });

  const r1 = rand(id as unknown as V2, 22).toVar(), r2 = rand(id as unknown as V2, 23).toVar(), r3 = rand(id as unknown as V2, 24).toVar();
  // Everything along the board repeats with the tile, so boards without ends close on themselves.
  const s = along.div(size.x).toVar(), wave = (times: number, phase: F): F => sin(s.mul(times).add(phase).mul(TURN)) as unknown as F;
  const lane = (length: number, width: number): { at: V2; cells: V2 } => { const cells = floor(size.x.div(length)).max(1), stripes = floor(float(0.8).div(width)); return { at: v2(s.add(r1.x) as unknown as F, across.div(0.8).add(r1.y) as unknown as F), cells: v2(cells as unknown as F, stripes as unknown as F) }; };
  const strip = (length: number, width: number, salt: number): F => { const l = lane(length, width); return noise(l.at, l.cells, salt); };

  const t = across.toVar(), knotted = float(0).toVar(), ringed = float(0).toVar();
  If(u.knots.greaterThan(0), () => {
    // Fibers part around a knot as water does around a post.
    const places = floor(size.x.div(0.7)).max(1), k = floor(s.mul(places)), pick = rand(vec2(k.add(id.x.mul(7)), id.y) as unknown as V2, 25).toVar(), radius = u.knot.mul(pick.z.mul(0.9).add(0.5)).toVar();
    If(rand(vec2(k.add(id.x.mul(7)), id.y) as unknown as V2, 26).x.lessThan(u.knots.mul(size.x).div(places)), () => {
      const to = vec2(fract(s.mul(places)).sub(pick.x.mul(0.6).add(0.2)).mul(size.x.div(places)).mul(0.72), t.sub(pick.y.sub(0.5).mul(wide).mul(0.7))).toVar(), d = to.length().toVar();
      ringed.assign(d.div(radius)); knotted.assign(ramp(1.12, 0.9, d.div(radius) as unknown as F));
      t.subAssign(to.y.mul(min(radius.mul(radius).mul(1.3).div(d.mul(d).max(1e-8)), 1)));
    });
  });

  // A board is a flat cut through nested cones around the heart of the log: near the heart the cut shows arches, far from it lines.
  const arched = r2.x.lessThan(u.figure), heart = select(arched, r2.y.sub(0.5).mul(wide), wide.mul(r2.y.add(0.9)).mul(select(r2.z.lessThan(0.5), 1, -1))).add(wave(1, r1.z).mul(0.007));
  const below = select(arched, r2.z.mul(0.035).add(0.012), r2.z.mul(0.1).add(0.03)).add(wave(1, r3.x).mul(0.013)).add(wave(2, r3.y).mul(0.007)).add(wave(5, r3.z).mul(0.0018));
  const bend = fbm(lane(0.35, 0.05).at, lane(0.35, 0.05).cells, 3, 27).mul(0.0045), reach = vec2(t.sub(heart), below).length().add(bend).div(u.rings).toVar();
  const year = floor(reach), part = reach.sub(year).toVar(), own = rand(v2(year.add(64) as unknown as F, id.x.add(id.y.mul(16)) as unknown as F), 28).toVar();
  const late = ramp(0.25, 0.9, part as unknown as F).mul(ramp(1, 0.94, part as unknown as F)).mul(own.x.mul(0.9).add(0.35)).toVar();
  const broad = strip(0.4, 0.012, 29).toVar(), band = strip(0.9, 0.034, 38).toVar(), fine = strip(0.045, 0.0011, 30).toVar(), hair = strip(0.12, 0.0024, 31).toVar();

  const wood = mix(u.light, u.dark, late.mul(u.contrast).add(broad.mul(0.6).add(band.mul(0.4)).mul(u.streaks)).add(hair.mul(0.12)).clamp(0, 1)).toVar();
  const cloud = fbm(at, floor(size.mul(3)).max(1) as unknown as V2, 4, 32).toVar(), pore = float(0).toVar();
  wood.mulAssign(fine.mul(u.fiber).add(1));
  If(u.pores.greaterThan(0), () => {
    const l = lane(0.016, 0.0013), m = lane(0.009, 0.0008);
    pore.assign(max(ramp(0, 0.5, spots(l.at, l.cells, u.pores.mul(ramp(0.75, 0.1, part as unknown as F)), 33).x), ramp(0, 0.6, spots(m.at, m.cells, u.pores.mul(0.6) as unknown as F, 34).x).mul(0.6)));
    wood.mulAssign(pore.mul(0.5).oneMinus());
  });
  If(knotted.greaterThan(0), () => {
    const rings = sin(ringed.mul(16).add(fine.mul(1.5))).mul(0.5).add(0.5);
    wood.assign(mix(wood, u.dark.mul(vec3(0.6, 0.5, 0.42)).mul(rings.mul(0.45).add(0.75)).mul(mix(float(0.55), float(1), ramp(1, 0.75, ringed as unknown as F))), knotted.mul(0.92)));
  });
  wood.mulAssign(mix(vec3(1.05, 0.99, 0.92), vec3(0.96, 1.01, 1.07), r3.y));
  const tone = r3.x.sub(0.5).mul(2).mul(u.tone).add(1);
  const color = mix(wood.mul(tone).mul(cloud.mul(0.05).add(1)), u.light.mul(cloud.mul(0.03).add(1)).mul(fine.mul(0.01).add(1)).mul(r3.x.sub(0.5).mul(u.tone).add(1)), u.covered).toVar();

  const edge = min(wide.mul(0.5).sub(abs(across)), toEnd).toVar(), rim = edge.sub(u.gap.mul(0.5)).toVar(), eased = rim.div(u.bevel.x.max(1e-5)).clamp(0, 1).oneMinus(), jointed = u.gap.greaterThan(0);
  const height = float(0).toVar(), rough = u.roughness.add(late.mul(-0.05)).add(pore.mul(0.15)).add(fine.mul(0.03)).add(cloud.mul(0.05)).add(broad.mul(0.03)).toVar();
  height.subAssign(late.oneMinus().mul(0.55).add(fine.mul(0.25)).add(pore.mul(0.6)).mul(u.relief));
  height.subAssign(u.proud.mul(r3.z));
  height.addAssign(across.mul(r1.z.sub(0.5).mul(2)).mul(u.tilt));
  height.subAssign(u.lap.mul(across.div(wide).add(0.5)));
  height.subAssign(eased.mul(eased.mul(0.4).add(0.6)).mul(u.bevel.y));
  If(u.cast.greaterThan(0), () => {
    const l = floor(size.div(0.036)) as unknown as V2, bubble = max(ramp(0, 0.5, spots(at, l, 0.13, 35).x), ramp(0, 0.6, spots(at, l.mul(3) as unknown as V2, 0.14, 36).x).mul(0.4)).toVar();
    height.subAssign(bubble.mul(0.003));
    const streak = fbm(at, floor(size.mul(vec2(2, 5))).max(1) as unknown as V2, 5, 37);
    color.mulAssign(streak.mul(0.16).add(1).mul(late.mul(0.06).oneMinus()).mul(bubble.mul(0.3).oneMinus()));
    rough.addAssign(streak.mul(0.06));
  });
  If(u.screws.greaterThan(0), () => {
    const step = floor(size.x.div(u.screws)).max(1), to = vec2(fract(s.mul(step)).sub(0.5).mul(size.x.div(step)), abs(across).sub(wide.mul(0.5).sub(0.022))).length().toVar(), head = ramp(0.0045, 0.0037, to as unknown as F).toVar();
    height.subAssign(ramp(0.0055, 0.0045, to as unknown as F).mul(0.0012));
    color.assign(mix(color.mul(ramp(0.0035, 0.007, to as unknown as F).mul(0.5).add(0.5)), vec3(0.2, 0.19, 0.18).mul(ramp(0.0008, 0.0014, to as unknown as F).mul(0.7).add(0.3)), head));
  });
  If(jointed, () => {
    // The share of a sample outside the gap, which may be narrower than one.
    const sample = max(size.x.mul(abs(dFdx(at.x))), 0.0008).toVar(), inside = min(float(0.5).sub(rim.div(sample)), u.gap.div(sample).min(1)).max(0).oneMinus().toVar();
    // Gaps collect dust and see no light.
    color.mulAssign(mix(mix(float(0.14), float(1), u.cast.max(u.covered.mul(0.35))), float(1), inside).mul(exp(rim.max(0).div(-0.0016)).mul(0.3).oneMinus()));
    rough.assign(mix(float(0.9), rough, inside));
    height.assign(mix(u.groove.negate(), height, inside));
  });
  color.mulAssign(select(u.lap.greaterThan(0), mix(float(0.3), float(1), ramp(0, 0.007, wide.mul(0.5).sub(across) as unknown as F)), float(1)));
  return { height: height.div(depth).add(1).clamp(0, 1) as unknown as F, albedo: color.max(0.002) as unknown as V3, roughness: rough.clamp(0.04, 1) as unknown as F, take: float(1) as unknown as F };
}

export const timber: Family<Timber> = { defaults, sizes: [], build };
