import type { Surface, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { fruits } from '../b/tableware';
import { pile } from './books';
import { TAU, about, between, blend, lightnessOf, pick, rounded, slab, times } from './common';
import { spray, type Spray } from './sprays';
import { openBowl, partner, thrown, type Form } from './vessels';

/** An unlit pillar candle that has burned before: a rim worn soft around a shallow pool. */
export function pillar(p: Piece, [x, y, z]: Vec3, r: number, h: number, color = '#eee3cc'): void {
  const { b } = p;
  b.lathe(p.paint({ finish: 'wax', color }), [x, y, z], [[r - 0.002, 0], [r, 0.003], [r, h - 0.006], [r - 0.003, h - 0.001], [r - 0.006, h], [r - 0.011, h - 0.003], [r * 0.45, h - 0.007], [0, h - 0.007]], 16, 50);
  b.tube(p.paint({ finish: 'cotton', color: '#2b241e' }), [[x, y + h - 0.008, z], [x + 0.001, y + h + 0.001, z], [x + 0.004, y + h + 0.007, z]], 0.0012, { segments: 5 });
}

/** A tray with a raised rim. Returns the height things on it stand at. */
export function tray(p: Piece, w: number, d: number, kind: number): number {
  const { b, palette } = p, r = [0.028, 0.05, d * 0.42][kind]!, surface: Surface = kind === 0 ? palette.wood : kind === 1 ? { finish: palette.metal.finish === 'chrome' ? 'brushedSteel' : 'brass' } : { finish: 'ceramic', color: '#dcd3c3' }, brush = p.paint(surface), floor = [0.008, 0.004, 0.007][kind]!, high = [0.03, 0.02, 0.022][kind]!, t = [0.009, 0.0035, 0.007][kind]!;
  slab(b, brush, [0, 0], w - 0.004, d - 0.004, r, 0.001, floor, { ease: 0.0005, corners: 5 });
  // Walked counter-clockwise, so that a profile's x points outward.
  const path = rounded(w, d, r, b.segments(6, 3)).reverse().map(([x, z]): Vec3 => [x, 0, z]), lean = kind === 0 ? 0 : 0.006;
  b.sweep(brush, [[-t - lean, floor - 0.001], [-t, high - 0.002], [-t + 0.0015, high], [-0.0015, high], [0, high - 0.002], [-lean, 0]], path, { closed: true });
  b.occluder([-w / 2, 0, -d / 2], [w / 2, floor, d / 2]);
  return floor;
}

export function trayVignette(p: Piece): void {
  const { b, w, d, item } = p, kind = Math.floor(item.variant ?? p.random() * 3) % 3, y = tray(p, w, d, kind), side = p.random() < 0.5 ? 1 : -1;
  const pot = (x: number, z: number, height: number, form: Form, color: string, twig: Spray | null): void => { const mouth = thrown(p, { height, form, at: [x, y, z], color, segments: 16, rows: 8 }); if (twig) spray(p, twig, mouth, height * 1.1, 0.06, 1); };
  if (kind !== 1 || p.random() < 0.6) b.place([-0.09 * side, y, 0.01], about(p, 7), () => { pile(p, pick(p, [2, 2, 3]), { long: 0.205, deep: 0.15 }); });
  else pot(-0.1 * side, 0, 0.15, 'round', pick(p, ['#cfc4b0', '#8e988c', '#b98a68']), 'dried');
  const second = Math.floor(p.random() * 3);
  if (second === 0) { pillar(p, [0.1 * side, y, -0.045], 0.034, between(p, 0.09, 0.12)); pillar(p, [0.135 * side, y, 0.045], 0.028, between(p, 0.055, 0.075)); }
  if (second === 1) { b.place([0.105 * side, y, 0.03], 0, () => { openBowl(p, 0.062, 0.05, pick(p, ['#6f7f78', '#a9795a', '#d9cfbd']), '#e9e1d0', 18); }); pillar(p, [0.085 * side, y, -0.075], 0.03, 0.1); }
  if (second === 2) { pot(0.105 * side, -0.035, 0.135, pick(p, ['bottle', 'gourd', 'shoulder']), pick(p, ['#5f7472', '#b77b58', '#d8cdb8', '#7d6a58']), p.random() < 0.6 ? 'olive' : null); pillar(p, [0.13 * side, y, 0.065], 0.027, 0.06); }
}

/** The middle of a table: a group of small vases, or a bowl of fruit beside a candle. */
export function centerpiece(p: Piece): void {
  const { b, item, palette } = p, kind = Math.floor(item.variant ?? p.random() * 3) % 3, color = item.color ?? pick(p, ['#8f9f95', '#b9805c', '#d5c9b4', palette.accent]), mate = partner(p, color);
  const pot = (form: Form, height: number, x: number, z: number, tone: string, twig: Spray | null, reach = 0.12): void => { const mouth = thrown(p, { height, form, at: [x, 0, z], color: tone, dipped: p.random() < 0.3 ? partner(p, tone) : undefined, segments: 18, rows: 8 }); if (twig) spray(p, twig, mouth, reach, 0.07, 1); };
  if (kind === 1) {
    b.place([-0.035, 0, 0], 0, () => { openBowl(p, 0.1, 0.07, color, blend(color, '#efe6d6', 0.6), 26); fruits(p, [0, 0, 0], 0.088, 4, 0.063); });
    pillar(p, [0.105, 0, 0.03], 0.03, between(p, 0.1, 0.14)); pillar(p, [0.095, 0, -0.05], 0.024, 0.065); return;
  }
  const twig = pick<Spray>(p, ['olive', 'blossom', 'dried', 'eucalyptus']);
  if (kind === 0) { pot('bottle', 0.22, -0.07, 0, color, twig, 0.1); pot('gourd', 0.125, 0.045, 0.055, mate, null); pot('shoulder', 0.1, 0.105, -0.045, blend(color, mate, 0.5), 'dried', 0.09); return; }
  pot('column', 0.145, -0.09, 0.015, color, null); pot('round', 0.1, 0.005, 0.04, mate, twig, 0.12); pot('bottle', 0.17, 0.095, -0.035, blend(color, '#2f2a26', 0.35), 'dried', 0.08);
}

/** Small sculpture: balanced stones, a ring, a pierced form, a loop, nested arches. */
export function sculpture(p: Piece): void {
  const { b, h, item, palette } = p, color = item.color, light = color ? lightnessOf(color) : 1, kind = Math.floor(p.random() * 5);
  const pale: Surface[] = [{ finish: 'travertine', ...(color ? { color } : {}) }, { finish: 'plaster', color: color ?? '#e8e1d4' }, { finish: 'marble', ...(color ? { color } : {}) }], dark: Surface[] = [{ finish: 'bronze' }, color ? { finish: 'walnut', color } : palette.wood];
  const middling: Surface[] = [{ finish: 'clay', color }, { finish: 'honedStone', color }], stands: Surface[] = [palette.wood, { finish: 'marble' }, { finish: 'blackMetal' }];
  const body = pick(p, light > 0.6 ? pale : light > 0.42 ? middling : dark), brush = p.paint(body), plinth = p.paint(body.finish === 'walnut' ? stands[1]! : pick(p, stands)), base = 0.028;
  if (kind !== 0 && kind !== 4) { const r = kind === 1 ? 0.052 : 0.045; if (kind === 3) slab(b, plinth, [0, 0], 0.12, 0.09, 0.004, 0, base, { ease: 0.003, corners: 2 }); else b.lathe(plinth, [0, 0, 0], [[r - 0.003, 0], [r, 0.003], [r, base - 0.004], [r - 0.004, base], [0, base]], 28, 40); }
  if (kind === 0) {
    let y = 0; const sizes = [[0.082, 0.03, 0.062], [0.062, 0.026, 0.05], [0.048, 0.03, 0.04], [0.034, 0.02, 0.029], [0.02, 0.016, 0.019]] as const, stones: Surface[] = [body, { finish: 'honedStone', color: '#8d8a83' }, { finish: 'travertine' }, { finish: 'honedStone', color: '#55585a' }];
    sizes.forEach(([a, c, e], i) => { const k = h / 0.245; b.place([about(p, 0.005), y + c * k, about(p, 0.004)], p.random() * 180, () => { b.grid(p.paint(stones[i % 4]!), 13, 6, (u, v) => { const t = u * TAU, s = (v - 0.5) * Math.PI, m = Math.pow(Math.cos(s), 0.8), lump = 1 + 0.05 * Math.sin(t * 2 + i) * Math.cos(s); return [Math.cos(t) * a * m * lump, Math.sin(s) * c * k, -Math.sin(t) * e * m * lump]; }, { closed: true }); }, { roll: about(p, 5), pitch: about(p, 4) }); y += 2 * c * k * 0.965; });
    b.occluder([-0.06, 0, -0.045], [0.06, y * 0.5, 0.045]); return;
  }
  if (kind === 1) { const r = (h - base) / 2 - 0.012, first = p.random() * TAU; b.place([0, base + r + 0.008, 0], about(p, 12), () => { b.tube(brush, times(28, (i): Vec3 => { const a = i / 28 * TAU; return [Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 2 + first) * 0.004]; }), 0.0145, { segments: 9, closed: true, taper: (t) => 1 + 0.32 * Math.cos(t * TAU + TAU / 4) }); }); }
  if (kind === 2) {
    // A closed form with one opening off its middle, heavier at the foot.
    const tall = (h - base) / 2; b.place([0, base + tall - 0.004, 0], about(p, 18), () => { b.grid(brush, 30, 11, (u, v) => { const a = u * TAU, c = v * TAU, sa = Math.sin(a), ca = Math.cos(a), thick = 0.025 - 0.011 * sa + 0.004 * ca, wide = 0.043, up = tall - 0.03; const out = Math.cos(c) * thick, deep = Math.sin(c) * thick * 1.35; return [ca * (wide + out) + 0.004 * sa, sa * (up + out * 1.05), deep]; }, { closed: true }); }, { roll: about(p, 7) });
  }
  if (kind === 3) { const k = (h - base) / 2 - 0.012; b.place([0, base + k + 0.01, 0], 0, () => { b.tube(brush, times(44, (i): Vec3 => { const a = i / 44 * TAU; return [(Math.sin(a) + 1.6 * Math.sin(2 * a)) * k * 0.3, (Math.cos(a) - 1.6 * Math.cos(2 * a)) * k * 0.36 - k * 0.02, -Math.sin(3 * a) * 0.02]; }), 0.0095, { segments: 8, closed: true }); }); }
  if (kind === 4) {
    const t = 0.022, deep = 0.022, n = b.segments(12, 6);
    for (const [i, r] of [0.095, 0.066, 0.037].entries()) {
      const own = i === 1 ? p.paint({ ...body, color: blend(body.color ?? '#cbb89c', '#7a5a40', 0.25) }) : brush, tall = Math.min(h - r - t / 2, 0.11 - i * 0.014);
      b.sweep(own, [[-t / 2, -deep], [-t / 2, deep], [t / 2, deep], [t / 2, -deep]], [[-r, 0, 0], ...times(n + 1, (_, k): Vec3 => [-Math.cos(k * Math.PI) * r, tall + Math.sin(k * Math.PI) * r, 0]), [r, 0, 0]], { up: [0, 0, 1] });
    }
    b.occluder([-0.1, 0, -0.02], [0.1, 0.16, 0.02]); return;
  }
  b.occluder([-0.045, 0, -0.045], [0.045, h * 0.6, 0.045]);
}
