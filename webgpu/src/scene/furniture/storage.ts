import type { Vec2, Vec3 } from '../geometry/MeshBuilder';
import type { PieceSet } from './kit';
import { cases } from './parts/a/cases';
import { entry } from './parts/a/entry';
import { BOWL, candle, picture, pile, pot, VASES } from './parts/a/fillers';
import { slab } from './parts/a/joinery';
import { level, made, oval, roundRect, type Shop } from './parts/a/shape';
import { number } from './parts/a/upholstery';

/** A stoppered scent bottle, half full. */
function flask(k: Shop, [x, y, z]: Vec3, r: number, h: number, liquid: string, cap: 'gold' | 'glass'): void {
  const n = k.b.segments(10, 8), at = (a: number, c: number): Vec3[] => level(oval(a, a * 0.62, n), y + c).map(([u, v, w]): Vec3 => [u + x, v, w + z]), glass = k.paint({ finish: 'gloss', color: '#e6efee' }, 'glass'), top = k.paint(cap === 'gold' ? { finish: 'brass' } : { finish: 'gloss', color: '#d6dfe0' });
  k.loft(k.paint({ finish: 'gloss', color: liquid }), [at(r * 0.9, 0.004), at(r * 0.9, h * 0.5)], { last: 'hard' }); k.loft(glass, [at(r * 0.98, 0), at(r, h * 0.62), at(r * 0.5, h * 0.72), at(r * 0.26, h * 0.74), at(r * 0.26, h * 0.8)]);
  k.turned(top, [x, y, z], [[r * 0.34, h * 0.76], [r * 0.36, h * 0.97], [r * 0.28, h]], { segments: 8, along: false });
}
const dresserSet = made((k, p) => {
  const { w, random, palette, item } = p, variant = number(item.variant) ?? 0, clay = k.paint({ finish: 'ceramic', color: '#ece6da' }), brass = k.paint({ finish: 'brass' });
  if (variant === 0) {
    const lip = (by: number, y: number): Vec3[] => level(roundRect(0.27 - 2 * by, 0.15 - 2 * by, 0.03 - by, 2), y).map(([x, a, z]): Vec3 => [x - w * 0.2, a, z]); k.loft(brass, [lip(0.002, 0), lip(-0.001, 0.016), lip(0.004, 0.016), lip(0.006, 0.006)], { last: 'soft' });
    flask(k, [-w * 0.2 - 0.075, 0.006, -0.01], 0.03, 0.115, '#c98f4a', 'gold'); flask(k, [-w * 0.2 + 0.005, 0.006, 0.02], 0.026, 0.085, '#c5a2a6', 'glass'); candle(k, [-w * 0.2 + 0.085, 0.006, -0.012], 0.027, 0.055);
    picture(k, p, w * 0.3, 0, -0.01, 0.13, 0.18, -14);
  } else if (variant === 1) {
    picture(k, p, -w * 0.3, 0, -0.02, 0.15, 0.2, 12); picture(k, p, -w * 0.06, 0, 0.01, 0.1, 0.13, -6); pot(k, clay, [w * 0.2, 0, 0.02], BOWL.map(([r, y]): Vec2 => [r * 0.5, y * 0.5]), 16);
    for (const [x, z] of [[-0.012, 0.004], [0.014, -0.008]] as const) k.rod(brass, Array.from({ length: 10 }, (_, i): Vec3 => { const a = i / 10 * 2 * Math.PI; return [w * 0.2 + x + 0.0095 * Math.cos(a), 0.014, 0.02 + z + 0.0095 * Math.sin(a)]; }), 0.0012, { segments: 5, closed: true }); candle(k, [w * 0.38, 0, -0.02], 0.03, 0.07);
  } else {
    const wood = k.paint(palette.wood), x = -w * 0.24; k.brick(wood, [x - 0.1, 0.004, -0.065], [x + 0.1, 0.07, 0.065], { bevel: 0.003, skip: 'B' }); slab(k, wood, roundRect(0.206, 0.136, 0.004, 1).map(([a, z]): Vec2 => [a + x, z]), 0.072, 0.092, { edge: 0.005, bottom: true }); k.turned(brass, [x, 0, 0.066], [[0.004, 0.066]], { segments: 6 }); k.brick(brass, [x - 0.008, 0.058, 0.064], [x + 0.008, 0.082, 0.068], { bevel: 0.001 });
    const top = pile(k, p, w * 0.12, 0, 0, 2, 0.13); pot(k, k.paint({ finish: 'ceramic', color: palette.accent }), [w * 0.12, top, 0], BOWL.map(([r, y]): Vec2 => [r * 0.4, y * 0.5]), 12); pot(k, clay, [w * 0.37, 0, -0.01], VASES[random() < 0.5 ? 0 : 1]!.map(([r, y]): Vec2 => [r * 0.62, y * 0.78]), 14);
  }
});

export const storage: PieceSet = { ...cases, ...entry, 'dresser-set': { size: [0.5, 0.2, 0.18], mount: 'top', build: dresserSet } };
