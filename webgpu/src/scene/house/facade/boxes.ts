import type { SpeciesName } from '../../foliage/species';
import { plantOf } from '../../foliage/species';
import { part } from '../shell/joinery';
import { joinery, type Front } from './front';
import { strand } from './foliage';

const BLOOMS = ['#d1495b', '#e9c46a', '#f4a3b5', '#ffffff'] as const;
/** What grows in a box, with the height and the half width it is kept to. */
const GROWN: Record<'flowers' | 'trailing' | 'herbs', readonly (readonly [SpeciesName, number, number])[]> = {
  flowers: [['zinnia', 0.27, 0.15], ['daisy', 0.25, 0.14], ['zinnia', 0.24, 0.14]], trailing: [['vinca', 0.15, 0.17], ['zinnia', 0.23, 0.13]], herbs: [['rosemary', 0.3, 0.1], ['artemisia', 0.18, 0.13], ['fescue', 0.2, 0.09]],
};

/** A planted box under a window. */
export function buildWindowBox(f: Front): void {
  const { b, half, reach, room, random, fit: { hole, yard }, house } = f, asked = hole.opening?.box;
  if (!asked) return;
  const { plants = 'flowers', color = house.palette.trim, bloom } = typeof asked === 'object' ? asked : {}, w = 2 * half + 2 * Math.min(0.05, room.left, room.right), y1 = -Math.max(0.05, reach.below) - 0.006, y0 = y1 - 0.19, z0 = 0.008, z1 = 0.205, x = w / 2;
  const paint = f.brush(joinery(color)), iron = f.brush({ finish: 'blackMetal' });
  part(b, paint, [-x, y0, z0], [x, y1 - 0.016, z1], { skip: ['N', 'T'], bevel: 0.003 });
  // A lip around the top, with the soil just under it.
  for (const [a, c] of [[[-x - 0.012, z1 - 0.012], [x + 0.012, z1 + 0.012]], [[-x - 0.012, z0], [-x + 0.014, z1 - 0.012]], [[x - 0.014, z0], [x + 0.012, z1 - 0.012]]] as const) part(b, paint, [a[0], y1 - 0.034, a[1]], [c[0], y1, c[1]], { skip: ['N'], bevel: 0.0025 });
  b.quad(f.brush({ finish: 'soil' }), [-x + 0.01, y1 - 0.022, z1 - 0.01], [w - 0.02, 0, 0], [0, 0, -(z1 - z0 - 0.01)], { bake: false });
  for (const s of w > 1.9 ? [-1, 0, 1] : [-1, 1]) {
    const cx = s * (x - 0.16);
    part(b, iron, [cx - 0.011, y0 - 0.006, 0.002], [cx + 0.011, y0, z1 - 0.02], { skip: [] }); part(b, iron, [cx - 0.011, y0 - 0.15, 0.002], [cx + 0.011, y0 - 0.006, 0.008], { skip: ['N', 'T'] });
    b.cylinder(iron, [cx, y0 - 0.14, 0.006], [cx, y0 - 0.006, z1 - 0.05], 0.005, { segments: 5, bevel: 0, caps: false });
  }
  const grown = GROWN[plants], n = Math.max(3, Math.round(w / 0.19)), hue = Math.floor(random() * BLOOMS.length);
  for (let i = 0; i < n; i++) {
    const [species, height, radius] = grown[Math.floor(random() * grown.length)]!, at = -x + 0.09 + (w - 0.18) * i / (n - 1), [px, y, pz] = f.point(at + (random() - 0.5) * 0.03, y1 - 0.03, (z0 + z1) / 2 + 0.012 + (i % 2 ? 0.02 : -0.012));
    house.plants.push(plantOf(species, { x: px, z: pz, y }, random, { height: height * (0.9 + random() * 0.2), radius, bloom: plants === 'herbs' ? undefined : bloom ?? BLOOMS[(hue + (random() < 0.35 ? 1 : 0)) % BLOOMS.length] }));
  }
  if (plants !== 'herbs') { const m = Math.max(2, Math.round(w * (plants === 'trailing' ? 7 : 2.4))); for (let i = 0; i < m; i++) strand(b, yard, random, [-x + 0.05 + (w - 0.1) * (i + 0.2 + random() * 0.6) / m, y1 + 0.004, z1 + 0.004], 0, plants === 'trailing' ? 0.17 + random() * 0.3 : 0.1 + random() * 0.13); }
  f.claim({ below: -y0, out: z1 });
}
