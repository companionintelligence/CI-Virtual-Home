import { If, Loop, abs, cos, float, floor, fract, int, max, mix, select, sin, vec2, vec3 } from 'three/tsl';
import { fbm, noise, ramp, rand, wrap, type F, type Family, type Pair, type Tone, type Uniforms, type V2, type V3 } from './noise';

/** Pieces lying over each other on a bed: gravel, chips, leaves, blades of grass, and the yarn and hair of carpets, curled cloth and fur. Lengths are metres. */
export interface Scatter {
  /** Length and width of a piece; about how far apart they lie, no less than half their reach either way; how many lie over each other. */
  piece: Pair; spread: Pair; layers: number;
  /** Share of the places that hold a piece, and how much pieces differ in size. */
  share: number; differ: number;
  /** 0 = oval, 1 = broken into flat faces. `pointed` narrows the far end, and `leafy` both. */
  facets: number; pointed: number; leafy: number;
  /** How round their backs are, how far each may lie above the last, and how much they tip. */
  dome: number; stack: number; tip: number;
  /** Directions they lie in: 1 any, 0 along u. How far each bends sideways, in half widths, and all of them flow together, in metres. */
  turn: number; curl: number; sway: number;
  /** Strength of a leaf's midrib, and of streaks along a piece. */
  rib: number; streak: number;
  low: Tone; high: Tone; accent: Tone; accents: number;
  bed: Tone; bedHigh: Tone;
  /** Size of the grains and of the patches in the bed. */
  grain: Pair; patch: Pair;
  /** How much the patches thin the pieces out and shift their tone. */
  patchy: number;
  roughness: number;
}

const TURN = Math.PI * 2;

export const scatter: Family<Scatter> = {
  defaults: {
    piece: [0.02, 0.014], spread: [0.018, 0.018], layers: 3, share: 1, differ: 0.6, facets: 0, pointed: 0, leafy: 0, dome: 1, stack: 0.35, tip: 0.2, turn: 1, curl: 0, sway: 0, rib: 0, streak: 0.1,
    low: [0.25, 0.24, 0.22], high: [0.5, 0.48, 0.44], accent: [0.4, 0.3, 0.2], accents: 0, bed: [0.08, 0.06, 0.045], bedHigh: [0.13, 0.1, 0.075], grain: [0.004, 0.004], patch: [0.6, 0.6], patchy: 0.2, roughness: 0.9,
  },
  sizes: ['grain', 'patch'],
  build(at: V2, u: Uniforms<Scatter>, size: V2, _depth: F) {
    const patch = fbm(at, u.patch as unknown as V2, 4, 11).toVar(), grain = noise(at, u.grain as unknown as V2, 12).toVar(), crumbs = fbm(at, floor(u.grain.div(6)).max(2) as unknown as V2, 5, 13).toVar();
    const height = crumbs.mul(0.14).add(grain.mul(0.02)).add(0.1).toVar(), color = vec3(mix(u.bed, u.bedHigh, ramp(-0.4, 0.5, crumbs.add(patch.mul(0.5)) as unknown as F))).mul(grain.mul(0.25).add(1)).toVar(), piece = float(0).toVar();
    const cells = floor(size.div(u.spread)).max(3).toVar(), pitch = size.div(cells).toVar(), share = u.share.mul(patch.mul(u.patchy).mul(1.6).add(1)).toVar();
    const flow = at.add(vec2(fbm(at, u.patch as unknown as V2, 3, 14), fbm(at, u.patch as unknown as V2, 3, 15)).mul(u.sway).div(size)).toVar();
    Loop({ start: int(0), end: int(u.layers), type: 'int', name: 'layer' } as never, (({ layer }: { layer: ReturnType<typeof int> }) => {
      const level = float(layer).toVar(), p = flow.mul(cells).add(vec2(level.mul(0.37), level.mul(0.61))).toVar(), i = floor(p).toVar(), salt = level.mul(4).add(20).toVar();
      Loop({ start: int(-1), end: int(2), type: 'int', name: 'gy' } as never, { start: int(-1), end: int(2), type: 'int', name: 'gx' } as never, (({ gx, gy }: { gx: ReturnType<typeof int>; gy: ReturnType<typeof int> }) => {
        const home = i.add(vec2(float(gx), float(gy))).toVar(), place = wrap(home, cells) as unknown as V2, a = rand(place, salt as unknown as F).toVar(), b = rand(place, salt.add(1) as unknown as F).toVar(), c = rand(place, salt.add(2) as unknown as F).toVar();
        const angle = a.z.sub(0.5).mul(TURN).mul(u.turn), side = vec2(cos(angle), sin(angle)).toVar(), to = p.sub(home).sub(a.xy).mul(pitch).toVar();
        const scale = float(1).sub(b.x.mul(u.differ)).toVar(), local = vec2(to.dot(side), to.dot(vec2(side.y.negate(), side.x))).div(u.piece.mul(0.5).mul(scale)).toVar();
        local.y.addAssign(local.x.mul(local.x).sub(0.4).mul(fract(b.z.mul(7.13)).sub(0.5).mul(2)).mul(u.curl));
        // A blade or a leaf narrows along its length.
        const along = local.x.clamp(-1, 1), narrow = mix(float(1), along.mul(-0.5).add(0.5).mul(1.4).min(1), u.pointed).mul(mix(float(1), along.mul(along).oneMinus().max(0.02), u.leafy.mul(0.55))).max(0.03).toVar();
        const l = vec2(local.x, local.y.div(narrow)).toVar(), round = l.length(), far = float(0).toVar();
        If(u.facets.greaterThan(0), () => {
          const cuts = rand(place, salt.add(3) as unknown as F).toVar();
          for (let k = 0; k < 6; k++) {
            const turn = c.x.mul(TURN).add(k * Math.PI / 3), reach = [cuts.x, cuts.y, cuts.z][k % 3]!.mul(k < 3 ? 0.35 : 0.22).add(0.66);
            far.assign(max(far, l.dot(vec2(cos(turn), sin(turn))).div(reach)));
          }
        });
        const d = mix(round, far, u.facets).toVar();
        If(d.lessThan(1).and(b.y.lessThan(share)), () => {
          const back = mix(d.mul(d).oneMinus().max(0).sqrt(), ramp(1, 0.72, d as unknown as F), u.facets.mul(0.7)).toVar(), crease = abs(local.y).mul(u.rib).toVar();
          const up = float(0.22).add(level.div(u.layers).mul(u.stack)).add(b.z.mul(0.12)).add(back.mul(u.dome).mul(0.4).mul(scale)).add(local.dot(c.yz.sub(0.5)).mul(u.tip)).add(crease.mul(0.12)).toVar();
          If(up.greaterThan(height), () => {
            height.assign(up); piece.assign(1);
            const lines = noise(vec2(local.x.mul(0.12).add(a.x), local.y.mul(0.5).add(a.y)) as unknown as V2, vec2(24, 24) as unknown as V2, 31).mul(u.streak);
            color.assign(mix(u.low, u.high, c.x.add(patch.mul(u.patchy).mul(0.5)).clamp(0, 1)));
            color.assign(mix(color, u.accent, select(c.y.lessThan(u.accents), c.z.mul(0.6).add(0.4), 0)));
            color.mulAssign(lines.add(1).add(ramp(0.16, 0, abs(local.y) as unknown as F).mul(u.rib).mul(0.35)).add(back.sub(0.7).mul(0.18)));
          });
        });
      }) as never);
    }) as never);
    color.mulAssign(grain.mul(0.07).add(1));
    return { height: height.clamp(0, 1) as unknown as F, albedo: color.max(0.002) as unknown as V3, roughness: u.roughness.add(grain.mul(0.04)).clamp(0.04, 1) as unknown as F, take: mix(float(0.6), float(1), piece) as unknown as F };
  },
};
