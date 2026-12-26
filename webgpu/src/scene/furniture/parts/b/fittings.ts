import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { hanging } from './lampParts';
import { classic } from './metalwork';
import { ball, slab } from './shapes';

/** Radius of a downlight's trim. */
export const CAN = 0.052;
/** A recessed downlight in a ceiling at `at`: a slim trim, a dark baffle, and the lens set back behind it. */
export function can(b: MeshBuilder, trim: Brush, baffle: Brush, lens: Brush, at: Vec3): void {
  b.lathe(trim, at, [[CAN - 0.0115, -0.0062], [CAN - 0.009, -0.0085], [CAN - 0.003, -0.0068], [CAN, -0.0035], [CAN, 0]], 18, 60);
  b.lathe(baffle, at, [[CAN - 0.02, -0.0012], [CAN - 0.0115, -0.0062]], 18);
  b.lathe(lens, at, [[0, -0.0013], [CAN - 0.02, -0.0012]], 14);
}

/** Height of a fan's blades over the floor. */
const BLADES = 2.62;
/** A ceiling fan, still: three slim blades in modern rooms, five elsewhere, palm-shaped ones in the tropics, and an opal light under the hub. */
export function ceilingFan(p: Piece): void {
  const { b, palette, ceiling, w } = p, s = palette.style, three = s === 'modern' || s === 'scandi' || s === 'mid-century', palm = s === 'tropical', white = s === 'cottage' || s === 'scandi';
  const metal = p.paint(white ? { finish: 'gloss', color: '#efece4' } : palette.metal), y = Math.min(BLADES, ceiling - 0.2), r = three ? 0.095 : 0.12, tip = w / 2, n = three ? 3 : 5;
  const blade = p.paint(palm ? { finish: 'wicker', color: '#a97f4c' } : s === 'cottage' ? { finish: 'paintedWood', color: '#efece4' } : s === 'industrial' ? palette.metal : palette.wood);
  hanging(p, metal, 0, 0, y + 0.1, ceiling, { rod: true, rose: 0.068 });
  b.lathe(metal, [0, y, 0], [[0.05, -0.05], [r * 0.82, -0.047], [r, -0.03], [r * 1.03, 0], [r, 0.035], [r * 0.8, 0.066], [0.045, 0.082], [0.022, 0.096], [0.0125, 0.12]], 30, 50);
  const outline: Vec2[] = [], root = r + (three ? 0.0 : 0.085), long = tip - root, half = palm ? 0.105 : three ? 0.052 : 0.066, steps = b.segments(palm ? 9 : 5, 3);
  if (palm) for (const side of [1, -1]) for (let i = 0; i <= steps; i++) { const t = side > 0 ? i / steps : 1 - i / steps; outline.push([side * half * Math.sin(Math.PI * Math.pow(Math.min(0.985, 0.1 + t * 0.9), 0.85)) + side * 0.004, root + long * t]); }
  else {
    outline.push([-half * (three ? 0.62 : 0.8), root], [half * (three ? 0.62 : 0.8), root]);
    // Its end is rounded.
    for (let i = 0; i <= steps; i++) { const a = i / steps * Math.PI; outline.push([half * Math.cos(a), tip - half * 0.55 + half * 0.55 * Math.sin(a)]); }
  }
  const phase = p.random() * 360 / n;
  b.turning('fan', [0, y, 0], [0, 1, 0], () => { for (let i = 0; i < n; i++) b.place([0, y + 0.004, 0], phase + i * 360 / n, () => {
    b.place([0, 0, 0], 0, () => {
      slab(b, blade, outline, 0, 0.0075, { bevel: 0.0022, bottom: true });
      if (!three) for (const x of [-0.02, 0.02]) for (const z of [root + 0.018, root + 0.05]) b.lathe(metal, [x, -0.0052, z], [[0, -0.002], [0.0045, -0.0012], [0.005, 0.0004]], 8);
    }, { roll: three ? 10 : 12 });
    if (!three) b.sweep(metal, [[-0.016, 0.0022], [0.016, 0.0022], [0.016, -0.0022], [-0.016, -0.0022]], [[0, -0.018, r * 0.9], [0, -0.012, r + 0.03], [0, -0.0035, root + 0.02], [0, -0.0035, root + 0.075]], { up: [0.2, 1, 0], caps: true });
  }); });
  const opal = p.paint({ finish: 'porcelain', color: '#f6efe0' }, 'shade'), low = y - 0.05;
  if (classic(p)) { b.lathe(metal, [0, low, 0], [[0.092, -0.022], [0.099, -0.018], [0.099, -0.006], [0.07, 0.002]], 28); b.lathe(opal, [0, low, 0], [[0, -0.098], [0.04, -0.092], [0.075, -0.07], [0.093, -0.038], [0.0945, -0.02]], 26); ball(b, metal, [0, low - 0.101, 0], 0.0065, 8); }
  else { b.lathe(metal, [0, low, 0], [[r * 0.84, -0.018], [r * 0.9, -0.015], [r * 0.9, 0], [r * 0.7, 0.004]], 28); b.lathe(opal, [0, low, 0], [[0, -0.034], [r * 0.5, -0.032], [r * 0.76, -0.026], [r * 0.85, -0.016]], 26); }
  p.lamp([0, low - (classic(p) ? 0.055 : 0.02), 0], 900);
}
