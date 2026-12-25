import { If, abs, cos, float, floor, fract, max, mix, select, sin, vec2, vec3 } from 'three/tsl';
import { fbm, noise, ramp, rand, v2, wrap, type F, type Family, type Pair, type Tone, type Uniforms, type V2, type V3 } from './noise';

/** Cloth, basketwork, rugs and knitting: threads that really pass over and under each other. */
export interface Weave {
  /** Threads per tile across and up, in whole repeats of the weave; stitches, when it is knitted. */
  threads: Pair;
  /** Threads after which the weave repeats: 2 plain, 4 twill, 0 knitted. `side` lays that many side by side as one. */
  repeat: number; side: number;
  /** Threads along v, and along u. */
  warp: Tone; weft: Tone;
  /** Width of the threads as a share of their spacing. */
  full: Pair;
  /** How far threads rise over each other, in thicknesses; `flat` makes strips of round yarn. */
  crimp: number; flat: number;
  /** Difference in tone from thread to thread, thick places in the yarn, and how long those are. */
  uneven: number; slub: number; slubSize: Pair;
  /** Lines of the yarn's twist, loose fibers, and fine hair that blurs it all. */
  twist: number; fiber: number; hair: Pair;
  /** Soft wear in patches. */
  worn: number;
  roughness: number;
}

const TURN = Math.PI * 2;

export const weave: Family<Weave> = {
  defaults: { threads: [120, 120], repeat: 2, side: 1, warp: [0.6, 0.57, 0.5], weft: [0.6, 0.57, 0.5], full: [0.95, 0.95], crimp: 0.6, flat: 0, uneven: 0.12, slub: 0.2, slubSize: [0.03, 0.03], twist: 0.1, fiber: 0.1, hair: [0.0006, 0.0006], worn: 0.04, roughness: 0.92 },
  sizes: ['slubSize', 'hair'],
  build(at: V2, u: Uniforms<Weave>, _size: V2, _depth: F) {
    const hair = noise(at, u.hair as unknown as V2, 31).toVar(), cloud = fbm(at, vec2(3, 3) as unknown as V2, 3, 33).toVar(), height = float(0).toVar(), color = vec3(0).toVar();
    If(u.repeat.lessThan(1), () => {
      // Each stitch is a V of two legs; every row grows out of the one below.
      const p = at.mul(u.threads).toVar(), x = fract(p.x).sub(0.5).toVar(), out = abs(x).toVar(), leg = out.sub(0.25).div(0.27).toVar(), hand = select(x.greaterThan(0), 1, -1).toVar();
      const y = p.y.sub(out.mul(1.5)).toVar(), t = fract(y).sub(0.5).toVar(), oval = leg.mul(leg).add(t.mul(t).mul(3.2)).oneMinus().max(0).sqrt().toVar();
      const own = rand(vec2(wrap(floor(p.x).mul(2).add(hand.max(0)), u.threads.x.mul(2)), wrap(floor(y), u.threads.y)) as unknown as V2, 41).toVar();
      height.assign(oval.mul(0.75).add(t.mul(0.22)).add(own.x.mul(u.uneven).mul(0.2)).add(sin(p.y.mul(3).add(leg.mul(hand).mul(0.5)).mul(TURN)).mul(u.twist)).add(hair.mul(u.fiber).mul(0.4)));
      color.assign(mix(u.weft, u.warp, own.y.mul(0.35).add(oval.mul(0.6)).clamp(0, 1)).mul(hair.mul(u.fiber).add(cloud.mul(u.worn)).add(1)));
    }).Else(() => {
      const sway = vec2(noise(at, u.slubSize as unknown as V2, 11), noise(at, u.slubSize as unknown as V2, 12)).mul(0.12), p = at.mul(u.threads).add(sway).toVar(), cell = floor(p).toVar(), f = p.sub(cell).sub(0.5).mul(2).toVar();
      const group = p.div(u.side).toVar(), place = floor(group), half = select(u.repeat.greaterThan(3), 0.5, 0);
      const wave = (along: F, other: F): F => cos(along.sub(0.5).add(other).add(half).mul(TURN).div(u.repeat)) as unknown as F;
      /** Tone and thickness of one thread at a place along it. */
      const thread = (id: F, along: F, cells: F, salt: number): { tone: F; thick: F } => {
        const pick = rand(v2(id, salt), 13), run = noise(v2(along, id.add(0.5).div(97)), v2(cells, 97), salt), fine = noise(v2(along, id.add(0.5).div(89)), v2(cells.mul(4) as unknown as F, 89), salt + 1);
        return { tone: pick.x.sub(0.5).mul(2).mul(u.uneven).add(run.mul(u.uneven).mul(0.8)).add(1) as unknown as F, thick: ramp(0.15, 0.7, run).mul(u.slub).add(fine.mul(u.slub).mul(0.25)).add(1) as unknown as F };
      };
      const a = thread(wrap(cell.x, u.threads.x) as unknown as F, at.y as unknown as F, u.slubSize.y as unknown as F, 21), b = thread(wrap(cell.y, u.threads.y) as unknown as F, at.x as unknown as F, u.slubSize.x as unknown as F, 25);
      const crown = (across: F, wide: F): F => { const t = abs(across).div(wide).toVar(); return select(t.lessThan(1), mix(t.mul(t).oneMinus().max(0).sqrt(), t.mul(t).mul(t).mul(t).mul(t).mul(t).oneMinus().max(0).sqrt().mul(0.6), u.flat), -9) as unknown as F; };
      const twists = (across: F, along: F): F => sin(along.mul(3).add(across.mul(1.1)).mul(TURN)).mul(u.twist) as unknown as F;
      const upright = crown(f.x as unknown as F, u.full.x.mul(a.thick) as unknown as F).add(wave(group.y as unknown as F, place.x as unknown as F).mul(u.crimp)).toVar(), lying = crown(f.y as unknown as F, u.full.y.mul(b.thick) as unknown as F).sub(wave(group.x as unknown as F, place.y as unknown as F).mul(u.crimp)).toVar();
      const over = upright.greaterThan(lying).toVar(), top = max(upright, lying).toVar(), open = top.lessThan(-4).toVar();
      const line = select(over, twists(f.x as unknown as F, p.y as unknown as F), twists(f.y as unknown as F, p.x as unknown as F)).toVar();
      height.assign(select(open, 0, top.add(u.crimp).div(u.crimp.mul(2).add(1)).add(line.mul(0.3)).add(hair.mul(u.fiber).mul(0.4))));
      color.assign(select(over, u.warp.mul(a.tone), u.weft.mul(b.tone)));
      color.mulAssign(line.mul(0.6).add(hair.mul(u.fiber)).add(cloud.mul(u.worn)).add(1));
      If(open, () => { color.assign(mix(u.warp, u.weft, 0.5).mul(0.35)); });
    });
    return { height: height.clamp(0, 1) as unknown as F, albedo: color.max(0.002) as unknown as V3, roughness: u.roughness.add(hair.mul(0.04)).clamp(0.04, 1) as unknown as F, take: float(1) as unknown as F };
  },
};
