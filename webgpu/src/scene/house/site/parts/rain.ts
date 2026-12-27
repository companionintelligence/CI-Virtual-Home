import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { RainChain, RainTank } from '../../parts';
import { blend, woodFinish } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { slab } from '../shapes';
import { basin, chainOf } from './cover';
import { LOOSE, mixed } from './kit';

const SIZE: Readonly<Record<NonNullable<RainTank['style']>, readonly [w: number, h: number]>> = { butt: [0.6, 0.95], steel: [1.6, 1.9], timber: [1.5, 1.7], slim: [1.3, 1.5] };

export function buildRainTank(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, style = 'butt' } = item as unknown as RainTank, [w0, h0] = SIZE[style], w = item.w ?? w0, h = item.h ?? h0, r = w / 2, y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), random = g.random(i, 'tank'), foot = style === 'steel' ? 0.12 : style === 'slim' ? 0.1 : 0.24, deep = style === 'slim' ? 0.42 : w;
  const color = item.color ?? { butt: '#4f5a4a', steel: '#a8adad', timber: '#93704c', slim: '#4a5350' }[style], metal = b.batch(zone, { finish: 'brushedSteel', color: '#8f9494' }), brass = b.batch(zone, { finish: 'brass' }, 'surface', false), stone = b.batch(zone, { finish: 'concrete', color: '#a5a298' });
  b.place([at[0], y, at[1]], rot, () => {
    if (style === 'steel') b.cylinder(stone, [0, -0.1, 0], [0, foot, 0], r + 0.08, { segments: 32, bevel: 0.012 }); else b.box(stone, [-r - 0.05, -0.1, -deep / 2 - 0.05], [r + 0.05, foot, deep / 2 + 0.05], { bevel: 0.012, skip: ['B'], occlude: false });
    if (style === 'steel') {
      // Rolled ribs, a flat lid with a hatch.
      const ribs = Math.round(h / 0.076), wall: Vec2[] = Array.from({ length: ribs * 2 + 1 }, (_, k): Vec2 => [r + (k % 2 ? 0.012 : 0), foot + h * k / (ribs * 2)]);
      b.lathe(b.batch(zone, { finish: 'brushedSteel', color }), [0, 0, 0], [...wall, [r + 0.02, foot + h], [r + 0.02, foot + h + 0.03], [r * 0.3, foot + h + 0.14], [0, foot + h + 0.15]], 40, 60);
      b.cylinder(metal, [r * 0.45, foot + h + 0.1, 0], [r * 0.45, foot + h + 0.17, 0], 0.2, { segments: 20 });
    } else if (style === 'timber') {
      const n = Math.round(2 * Math.PI * r / 0.11), stave = mixed(b, zone, { finish: woodFinish(color), color }, random, 0.1), at2 = (a: number, d: number, v: number): Vec3 => [Math.sin(a) * d, v, Math.cos(a) * d];
      for (let k = 0; k < n; k++) { const p = k / n * 2 * Math.PI, q = (k + 1) / n * 2 * Math.PI - 0.012, c = stave(); b.polygon(c, [at2(p, r, foot), at2(q, r, foot), at2(q, r * 0.96, foot + h), at2(p, r * 0.96, foot + h)], { upright: true, bake: false }); b.polygon(c, [at2(p, r * 0.96, foot + h), at2(q, r * 0.96, foot + h), at2(q, r * 0.9, foot + h), at2(p, r * 0.9, foot + h)], { bake: false }); }
      // The joints between the staves are dark, not open.
      b.cylinder(b.batch(zone, { finish: 'plastic', color: '#2a2019' }), [0, foot + 0.01, 0], [0, foot + h - 0.04, 0], r * 0.93, { segments: 24, bevel: 0 });
      for (const v of [0.08, 0.36, 0.64, 0.9]) b.tube(metal, Array.from({ length: 36 }, (_, k) => at2(k / 18 * Math.PI, r - 0.04 * r * v * 2 * 0.5 + 0.006, foot + h * v)), 0.009, { segments: 5, closed: true });
      b.lathe(b.batch(zone, { finish: 'cedar', color: blend(color, '#5e5850', 0.4) }), [0, foot + h - 0.05, 0], [[r * 0.93, 0], [r * 0.93, 0.03], [0.02, 0.3], [0, 0.31]], 24);
    } else if (style === 'slim') {
      b.roundedBox(b.batch(zone, { finish: 'plastic', color }), [-r, foot, -deep / 2], [r, foot + h, deep / 2], 0.06, { segments: 4 });
      for (let k = 1; k < 5; k++) b.box(b.batch(zone, { finish: 'plastic', color: blend(color, '#121413', 0.2) }), [-r + 2 * r * k / 5 - 0.012, foot + 0.1, deep / 2 - 0.002], [-r + 2 * r * k / 5 + 0.012, foot + h - 0.1, deep / 2 + 0.004], LOOSE);
    } else {
      b.lathe(b.batch(zone, { finish: 'plastic', color }), [0, foot, 0], [[r * 0.82, 0], [r * 0.93, h * 0.25], [r, h * 0.5], [r * 0.95, h * 0.78], [r * 0.86, h - 0.02], [r * 0.9, h - 0.015], [r * 0.9, h + 0.02], [r * 0.4, h + 0.05], [0, h + 0.055]], 28);
      for (const v of [0.2, 0.5, 0.8]) b.tube(b.batch(zone, { finish: 'plastic', color: blend(color, '#0f1210', 0.25) }), Array.from({ length: 28 }, (_, k): Vec3 => [Math.cos(k / 14 * Math.PI) * r * (1.005 - Math.abs(v - 0.5) * 0.16), foot + h * v, Math.sin(k / 14 * Math.PI) * r * (1.005 - Math.abs(v - 0.5) * 0.16)]), 0.012, { segments: 6, closed: true });
    }
    // The tap, with room for a can under it.
    const face = style === 'slim' ? deep / 2 : style === 'butt' ? r * 0.88 : r;
    b.cylinder(brass, [0, foot + 0.16, face - 0.02], [0, foot + 0.16, face + 0.09], 0.012, { segments: 8 }); b.cylinder(brass, [0, foot + 0.165, face + 0.08], [0, foot + 0.1, face + 0.085], 0.01, { segments: 8 }); b.box(brass, [-0.035, foot + 0.18, face + 0.05], [0.035, foot + 0.188, face + 0.066], { ...LOOSE, bevel: 0.002 });
    b.collider([-r, 0, -deep / 2], [r, foot + h, deep / 2]); b.occluder([-r * 0.85, 0, -deep * 0.42], [r * 0.85, foot + h, deep * 0.42]);
  });
  g.take('object', slab([at[0], at[1]], w + 0.1, deep + 0.1, rot), i);
}

export function buildRainChain(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, h, color = '#8f6b4c' } = item as unknown as RainChain, y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]);
  b.place([at[0], y, at[1]], 0, () => { chainOf(b, b.batch(zone, { finish: 'copper', color }), 0, 0, h, 0.09); basin(b, zone, 0, 0, g.random(i, 'chain')); b.collider([-0.2, 0, -0.2], [0.2, 0.2, 0.2]); });
  g.take('object', slab([at[0], at[1]], 0.5, 0.5), i);
}
