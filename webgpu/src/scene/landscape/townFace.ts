import type { Node } from 'three/webgpu';
import { abs, float, floor, Fn, fract, If, int, Loop, max, mix, select, smoothstep, uv, vec2, vec3, vec4 } from 'three/tsl';
import { fbm, rand, wrap, type V2, type V3 } from '../../rendering/materials/patterns/noise';

/** Houses along one side of the picture of a town, and rows of them one behind the other. */
const HOUSES = 14, ROWS = 22;
/** Metres from one house to the next, and that a row shows over the one before it, about. */
const APART = 12, OVER = 3.4;
/** Metres that the picture of a town is wide and high. */
export const TOWN = [HOUSES * APART, ROWS * OVER] as const;
/** Rows before a place whose houses may reach up to it. */
const REACH = 6;
/** Share of the places where trees stand, and of those where nothing does; of the houses that have a flat roof, and of the windows in which a light burns after dark. */
const GREEN = 0.27, EMPTY = 0.05, FLAT = 0.24, LIT = 0.3;
/** Metres of walls, of those under a flat roof, and of roofs, from the least to the most. */
const WALLS = [4.6, 8.6] as const, TALL = [7, 15] as const, ROOFS = [2.4, 3.9] as const;
type Rgb = readonly [number, number, number];
const PLASTER: readonly Rgb[] = [[0.56, 0.52, 0.44], [0.6, 0.58, 0.54], [0.45, 0.38, 0.29], [0.38, 0.36, 0.33], [0.29, 0.15, 0.105], [0.52, 0.42, 0.31]], TILES: readonly Rgb[] = [[0.2, 0.09, 0.058], [0.235, 0.122, 0.078], [0.1, 0.1, 0.108], [0.155, 0.075, 0.052], [0.135, 0.118, 0.105]];
/** Tar and gravel on flat roofs, glass by day, leaves, and what lies between the houses. */
const DECK: Rgb = [0.21, 0.205, 0.195], GLASS: Rgb = [0.035, 0.042, 0.05], LEAVES: readonly [Rgb, Rgb] = [[0.038, 0.064, 0.016], [0.086, 0.115, 0.032]], YARDS: Rgb = [0.05, 0.056, 0.034];

/** One of a list by a number from 0 to 1. */
const oneOf = (list: readonly Rgb[], by: Node<'float'>): V3 => list.slice(1).reduce<V3>((sum, tone, k) => select(by.greaterThan((k + 1) / list.length), vec3(...tone), sum) as unknown as V3, vec3(...list[0]!) as unknown as V3);

/**
 * A town as it is seen from a hill: roofs over roofs with the upper windows between them, trees in the gardens, each house hiding the foot of those behind it. As `form`, red and green
 * are the way a face looks, to the right and up (0.5 is neither), blue how much light gets there and alpha 1 where a window is lit after dark. As `color`, the root of its color, and a
 * number of its own for each house.
 */
export const townFace = (part: 'form' | 'color'): Node<'vec4'> => Fn(() => {
  const at = uv().toVar() as unknown as V2, sizes = vec2(HOUSES, ROWS), p = at.mul(sizes).toVar(), row = floor(p.y).toVar(), column = floor(p.x).toVar(), tuft = fbm(at, vec2(HOUSES * 14, ROWS * 5) as unknown as V2, 3, 17).toVar();
  const form = vec4(0.5, 0.8, 0.4, 0).toVar(), color = vec4(vec3(...YARDS), 0.98).toVar();
  // From the farthest row to the nearest, which is the lowest in the picture and covers the others.
  Loop({ start: int(-1), end: int(REACH), type: 'int', name: 'back' } as never, { start: int(-1), end: int(2), type: 'int', name: 'aside' } as never, (({ back, aside }: { back: Node<'int'>; aside: Node<'int'> }) => {
    const cell = vec2(column.add(float(aside)), row.sub(float(back))).toVar(), kept = wrap(cell as unknown as V2, sizes as unknown as V2).toVar() as unknown as V2, own = rand(kept, 41).toVar(), more = rand(kept, 47).toVar(), other = rand(kept, 53).toVar();
    // Metres from the middle of the house, and over its foot.
    const x = p.x.sub(cell.x).sub(own.x.sub(0.5).mul(0.55).add(0.5)).mul(APART).toVar(), y = p.y.sub(cell.y).sub(own.y.mul(0.9)).mul(OVER).toVar();
    If(own.z.lessThan(GREEN).and(y.greaterThan(0)), () => {
      const half = mix(float(2.4), float(4.6), more.x).toVar(), high = half.mul(mix(float(1.9), float(2.7), more.y)).toVar(), t = y.div(high).toVar(), s = x.div(half.mul(t.pow(2.4).oneMinus().max(0).sqrt()).mul(smoothstep(-0.05, 0.36, t)).max(1e-3)).toVar();
      If(t.lessThan(1).and(s.abs().add(tuft.mul(0.42)).lessThan(1)), () => {
        form.assign(vec4(s.mul(0.55).add(tuft.mul(0.4)).mul(0.5).add(0.5), t.mul(1.4).sub(0.4).mul(0.5).add(0.5), smoothstep(-0.05, 0.62, t).mul(0.75).add(0.25).mul(tuft.mul(0.6).add(1)), 0));
        color.assign(vec4(mix(vec3(...LEAVES[0]), vec3(...LEAVES[1]), more.z.add(tuft.mul(0.3)).clamp(0, 1)), own.z.div(GREEN)));
      });
    });
    If(own.z.greaterThan(GREEN + EMPTY).and(y.greaterThan(0)), () => {
      // Seen across a corner: a gable on one side, and the long wall under its eaves on the other.
      const flat = more.y.lessThan(FLAT).toVar(), half = mix(float(5), float(8.4), more.x).toVar(), wall = select(flat, mix(float(TALL[0]), float(TALL[1]), other.x.mul(other.x)), mix(float(WALLS[0]), float(WALLS[1]), other.x)).toVar(), roof = select(flat, float(1.1), mix(float(ROOFS[0]), float(ROOFS[1]), other.y)).toVar();
      const turned = select(other.z.greaterThan(0.5), float(1), float(-1)).toVar(), u = x.mul(turned).div(half).toVar(), corner = mix(float(-0.72), float(-0.02), more.z).toVar(), ridge = corner.sub(1).mul(0.5).toVar(), up = y.sub(wall).div(roof).toVar(), leans = select(flat, float(0.5), ridge.sub(corner)).toVar(), from = corner.add(leans.mul(up)).toVar(), hip = select(more.x.fract().greaterThan(0.7), float(0.3), float(0)).toVar();
      const number = fract(own.z.mul(37)).toVar(), gable = u.lessThan(corner).toVar();
      const onWall = u.abs().lessThan(1).and(y.lessThan(wall)), onGable = flat.not().and(up.greaterThanEqual(0)).and(up.lessThan(1)).and(u.greaterThan(ridge.add(1).mul(up).sub(1))).and(u.lessThan(from)), onRoof = up.greaterThanEqual(-0.06).and(up.lessThan(1)).and(u.greaterThan(select(flat, up.mul(0.5).sub(1), from.sub(0.02)))).and(u.lessThan(from.sub(corner).add(1.03).sub(hip.mul(up))));
      If(onWall.or(onGable), () => {
        const bay = u.mul(half).div(2.7).add(number.mul(9)).toVar(), storey = y.div(2.8).toVar(), window = abs(fract(bay).sub(0.5)).lessThan(0.2).and(abs(fract(storey).sub(0.52)).lessThan(0.26)).and(onWall).toVar(), burns = rand(vec2(floor(bay).add(kept.x.mul(40)), floor(storey).add(kept.y.mul(40))) as unknown as V2, 59).x.lessThan(LIT);
        const shade = smoothstep(-0.6, 4.6, y).mul(0.6).add(0.4).mul(select(gable.or(flat), float(1), smoothstep(0, 1, wall.sub(y)).mul(0.45).add(0.55)));
        form.assign(vec4(turned.mul(select(gable, float(-0.78), float(0.36))).mul(0.5).add(0.5), 0.5, shade, select(window.and(burns), float(1), float(0))));
        color.assign(vec4(select(window, vec3(...GLASS), oneOf(PLASTER, number)), more.z));
      });
      If(onRoof.and(onGable.not()), () => {
        const tiles = fract(y.div(0.5)).mul(0.16).add(0.92).mul(tuft.mul(0.22).add(1));
        form.assign(vec4(turned.mul(select(flat, float(0), float(0.24))).mul(0.5).add(0.5), select(flat, float(1), float(0.86)), select(flat, float(0.95), up.mul(0.2).add(0.8)), 0));
        color.assign(vec4(select(flat, vec3(...DECK), oneOf(TILES, fract(number.mul(7)))).mul(tiles), more.z));
      });
    });
  }) as never);
  return part === 'form' ? form.clamp(0, 1) : vec4(max(color.xyz, vec3(0)).sqrt(), color.w).clamp(0, 1);
})() as unknown as Node<'vec4'>;
