import type { Node } from 'three/webgpu';
import { float, floor, Fn, If, int, Loop, mix, smoothstep, sin, uv, vec2, vec4 } from 'three/tsl';
import { fbm, noise, rand, wrap, type V2 } from '../../rendering/materials/patterns/noise';

/** Trees along one side of the picture of a stand, and rows of them one behind the other. */
export const TREES = 16, ROWS_OF_TREES = 32;
/** Metres from one tree to the next, about: a picture is as wide as `TREES` of them. */
export const TREE_APART = 7;
/** Rows below a place whose trees may reach up to it. */
const REACH = 7;
interface Habit { /** Half the width of the smallest and of the largest crown, in trees apart, and how many rows high for each of that. */ least: number; most: number; tall: number; needles: boolean }
const HABITS = { broad: { least: 0.36, most: 0.86, tall: 6.2, needles: false }, needles: { least: 0.36, most: 0.64, tall: 9.4, needles: true } } as const satisfies Record<string, Habit>;
export type Stand = keyof typeof HABITS;

/**
 * Woods as they are seen from across a valley: crown over crown, each hiding the foot of those behind it, large ones among small ones, with dark between them. Red and green are the way
 * a crown faces, to the right and up (0.5 is neither), blue how much light gets there and alpha a tone of its own for each tree, 1 in the gaps between them.
 */
export const standFace = (stand: Stand): Node<'vec4'> => Fn(() => {
  const { least, most, tall, needles } = HABITS[stand], at = uv().toVar() as unknown as V2, sizes = vec2(TREES, ROWS_OF_TREES), p = at.mul(sizes).toVar(), out = vec4(0.5, 0.5, 0.1, 1).toVar();
  // Leaves gather in tufts, which are what makes a crown's outline and its own small shadows.
  const tuft = fbm(at, vec2(TREES * 5, TREES * 5) as unknown as V2, 3, 7).toVar(), lean = vec2(noise(at, vec2(TREES * 5, TREES * 5) as unknown as V2, 8), noise(at, vec2(TREES * 5, TREES * 5) as unknown as V2, 9)).toVar(), row = floor(p.y).toVar(), column = floor(p.x).toVar();
  // From the farthest row to the nearest, which is the lowest in the picture and covers the others.
  Loop({ start: int(-1), end: int(REACH), type: 'int', name: 'back' } as never, { start: int(-1), end: int(2), type: 'int', name: 'aside' } as never, (({ back, aside }: { back: Node<'int'>; aside: Node<'int'> }) => {
    const cell = vec2(column.add(float(aside)), row.sub(float(back))).toVar(), kept = wrap(cell as unknown as V2, sizes as unknown as V2).toVar() as unknown as V2, own = rand(kept, 21).toVar(), more = rand(kept, 27).toVar();
    // Stands are of one age: old trees by old ones, young ones by young ones, with gaps where one has fallen.
    const age = noise(kept.div(sizes) as unknown as V2, vec2(3, 4) as unknown as V2, 31).mul(0.62).add(0.45).add(own.z.sub(0.5).mul(0.6)).clamp(0, 1), half = mix(float(least), float(most), age).toVar(), high = half.mul(tall).mul(more.x.mul(0.4).add(0.8)).toVar();
    const x = p.x.sub(cell.x).sub(own.x.sub(0.5).mul(0.95).add(0.5)).toVar(), t = p.y.sub(cell.y).sub(own.y).div(high).toVar();
    If(t.greaterThan(0).and(t.lessThan(1)).and(more.y.greaterThan(0.09)), () => {
      const wide = needles ? t.oneMinus().pow(0.82).mul(sin(t.mul(high).mul(4.4).add(more.z.mul(6))).mul(0.12).add(0.94)) : t.pow(2.6).oneMinus().max(0).sqrt().mul(smoothstep(-0.05, 0.34, t));
      const s = x.div(half.mul(wide).max(1e-3)).toVar(), rim = s.abs().add(tuft.mul(needles ? 0.55 : 0.42)).toVar();
      If(rim.lessThan(1), () => {
        const up = needles ? float(0.3).sub(t.mul(0.1)) : t.mul(1.5).sub(0.62), light = smoothstep(-0.05, needles ? 0.7 : 0.62, t).mul(0.8).add(0.2).mul(s.mul(s).mul(-0.3).add(1)).mul(tuft.mul(0.75).add(1));
        out.assign(vec4(s.mul(0.62).add(lean.x.mul(0.8)).mul(0.5).add(0.5), up.add(lean.y.mul(0.8)).mul(0.5).add(0.5), light, more.z.mul(0.8).add(own.z.mul(0.2))));
      });
    });
  }) as never);
  return out.clamp(0, 1);
})() as unknown as Node<'vec4'>;
