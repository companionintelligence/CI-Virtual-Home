import type { Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, about, between, blend, lightnessOf, pick, times } from './common';

const CLOTH = ['#7c3b2f', '#2f4a4f', '#c8a24c', '#e6dfcf', '#5d6b52', '#23262b', '#a8674a', '#8b9aa3', '#d8c3a5', '#4a3b52'] as const;

export interface Book { /** Along the spine. */ long: number; /** Spine to fore edge. */ deep: number; thick: number; color: string; /** Ribbons across the spine and a block on the cover, 0-3. */ dress?: number }

/** A hardback lying flat on y = 0, its rounded spine toward +Z, boards standing proud of the cut pages. */
export function hardback(p: Piece, { long, deep, thick, color, dress = 0 }: Book): void {
  const { b } = p, x = long / 2, back = deep / 2 - 0.006, t = 0.0028, cloth = p.paint({ finish: 'linen', color }), pages = p.paint({ finish: 'paper', color: pick(p, ['#e8dfca', '#efe9da', '#ded2b8']) }), over = lightnessOf(color) > 0.6 ? blend(color, '#3b3026', 0.7) : pick(p, ['#d9bf82', '#e9e1cf']);
  for (const y of [0, thick - t]) b.box(cloth, [-x, y, -deep / 2], [x, y + t, back], LOOSE);
  const bulge = Math.min(0.007, thick * 0.2), arc = (v: number, lift: number): readonly [number, number] => { const a = (v - 0.5) * Math.PI; return [thick / 2 + Math.sin(a) * (thick / 2 + lift), back + Math.cos(a) * (0.004 + bulge) + lift]; };
  const strip = (x0: number, x1: number, lift: number, brush = cloth): void => { b.grid(brush, 1 / b.quality, 5, (u, v): Vec3 => { const [y, z] = arc(v, lift); return [x0 + (x1 - x0) * u, y, z]; }); };
  strip(-x, x, 0);
  for (const s of [-1, 1]) b.mesh(cloth, times(6, (_, v): Vec3 => { const [y, z] = arc(v, 0); return [s * x, y, z]; }), times(4, (i): readonly [number, number, number] => (s > 0 ? [0, i + 2, i + 1] : [0, i + 1, i + 2])));
  b.box(pages, [-x + 0.004, t, -deep / 2 + 0.004], [x - 0.004, thick - t, back + 0.002], { ...LOOSE, skip: ['T', 'B', 'S'] });
  if (dress === 0) return;
  const foil = p.paint({ finish: 'paper', color: over });
  if (dress === 1) for (const at of [-0.36, 0.36]) strip(at * long - 0.003, at * long + 0.003, 0.0004, foil);
  if (dress === 2) strip(-0.3 * long, 0.12 * long, 0.0004, foil);
  if (dress === 3) { strip(0.2 * long, 0.36 * long, 0.0004, foil); b.quad(foil, [-x * 0.55, thick + 0.0004, deep * 0.16], [x * 1.1, 0, 0], [0, 0, -deep * 0.42], { bake: false }); }
}

/** Books lying on one another from `y` up, the largest below. Returns the height of the pile. */
export function pile(p: Piece, count: number, { long = 0.23, deep = 0.165, top }: { long?: number; deep?: number; /** Color of the uppermost. */ top?: string | undefined } = {}): number {
  const { b, palette } = p, colors = [...CLOTH, palette.accent, palette.fabric2.color ?? '#8a8f86'], first = Math.floor(p.random() * colors.length);
  let y = 0;
  for (let i = 0; i < count; i++) {
    const k = 1 - 0.17 * (count > 1 ? i / (count - 1) : 0), thick = between(p, 0.02, 0.036), color = i === count - 1 && top ? top : colors[(first + i * 3) % colors.length]!;
    b.place([about(p, 0.007), y, about(p, 0.006)], i === 0 ? 0 : about(p, 9), () => { hardback(p, { long: long * k * between(p, 0.96, 1), deep: deep * k * between(p, 0.95, 1), thick, color, dress: Math.floor(p.random() * 4) }); });
    y += thick + 0.0004;
  }
  b.occluder([-long / 2, 0, -deep / 2], [long / 2, y, deep / 2]);
  return y;
}
