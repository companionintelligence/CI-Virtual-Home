import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend } from '../../../house/surfaces';
import type { Piece } from '../../kit';

/** Cloth of a lampshade: the item's color, or undyed linen. */
export const shadeColor = (p: Piece): string => p.item.color ?? '#efe5d0';

/** A bulb hanging from or standing in a holder at `at`. */
export function bulb(p: Piece, [x, y, z]: Vec3, { r = 0.027, down = false, holder = true }: { r?: number; down?: boolean; holder?: boolean } = {}): void {
  const { b } = p, s = down ? -1 : 1, opal = p.paint({ finish: 'porcelain', color: '#fff8ea' }, 'shade'), profile: Vec2[] = [[0.0125, 0], [r * 0.93, r * 1.15], [r, r * 1.6], [r * 0.8, r * 2.28], [0, r * 2.66]];
  b.place([x, y, z], 0, () => { b.lathe(opal, [0, 0.026, 0], profile, 10); if (holder) b.lathe(p.paint({ finish: 'plastic', color: '#2a2622' }), [0, 0, 0], [[0, 0], [0.0165, 0], [0.0165, 0.024], [0.013, 0.027]], 8); }, s < 0 ? { pitch: 180 } : {});
}

/** An open cloth shade between two rings, bound along both edges and held by three spokes from a ring at `x`, `z`. */
export function clothShade(p: Piece, y0: number, y1: number, r0: number, r1: number, { x = 0, z = 0, color = shadeColor(p), spokes = 'top' }: { x?: number; z?: number; color?: string; spokes?: 'top' | 'none' } = {}): void {
  const { b } = p, cloth = p.paint({ finish: 'linen', color }, 'shade'), bind = p.paint({ finish: 'linen', color: blend(color, '#5a4a36', 0.16) }), t = 0.0025, slope = (r1 - r0) / (y1 - y0), at = (y: number): number => r0 + (y - y0) * slope;
  const n = Math.round(14 + 70 * Math.min(0.2, Math.max(r0, r1)));
  b.lathe(cloth, [x, 0, z], [[r0, y0], [r1, y1]], n); b.lathe(cloth, [x, 0, z], [[r1 - t, y1], [r0 - t, y0]], n);
  for (const [lo, hi, up] of [[y0 - 0.001, y0 + 0.0085, false], [y1 - 0.0085, y1 + 0.001, true]] as const) { const edge: Vec2 = [at(up ? hi : lo) - t - 0.001, up ? hi : lo], band: Vec2[] = [[at(lo) + 0.0012, lo], [at(hi) + 0.0012, hi]]; b.lathe(bind, [x, 0, z], up ? [...band, edge] : [edge, ...band], n, 30); }
  if (spokes === 'none') return;
  const wire = p.paint({ finish: 'brass' }), y = y1 - 0.012; for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + 0.4; b.tube(wire, [[x + 0.01 * Math.cos(a), y, z + 0.01 * Math.sin(a)], [x + (at(y) - 0.003) * Math.cos(a), y + 0.004, z + (at(y) - 0.003) * Math.sin(a)]], 0.0019, { segments: 5, caps: false }); }
}
/** A stem's finial above a shade. */
export const finial = (b: MeshBuilder, metal: Brush, at: Vec3): void => b.lathe(metal, at, [[0.0105, 0], [0.0035, 0.004], [0.0035, 0.012], [0.0085, 0.021], [0, 0.033]], 8);

/** A flex from ceiling to lamp, and the rose it hangs from. */
export function hanging(p: Piece, metal: Brush, x: number, z: number, from: number, ceiling: number, { rose = 0.052, cord = '#24211e', rod = false }: { rose?: number; cord?: string; rod?: boolean } = {}): void {
  const { b } = p;
  if (ceiling - from > 0.005) b.tube(rod ? metal : p.paint({ finish: 'cotton', color: cord }), [[x, from, z], [x, ceiling, z]], rod ? 0.0065 : 0.0052, { segments: 6, caps: false });
  b.lathe(metal, [x, ceiling, z], [[0.0065, -0.042], [0.012, -0.032], [rose * 0.86, -0.022], [rose, -0.014], [rose, 0]], 20);
}

/** A lit candle: its rim softened by heat, a wick, and a flame. */
export function candle(p: Piece, [x, y, z]: Vec3, r: number, h: number, color: string, segments = 14): void {
  const { b } = p, wax = p.paint({ finish: 'wax', color }), flame = p.paint({ finish: 'paper', color: '#ffb45e' }, 'led'), pool = r > 0.02 ? 0.006 : 0.0015;
  b.lathe(wax, [x, y, z], [[r, 0], [r * 0.985, h - 0.004], [r * 0.93, h], [r * 0.8, h - 0.001], [r * 0.6, h - pool], [0, h - pool]], segments, 50);
  b.tube(p.paint({ finish: 'cotton', color: '#2a231d' }), [[x, y + h - pool, z], [x + 0.001, y + h - pool + 0.011, z]], 0.0011, { segments: 5 });
  const wick: Vec3 = [x + 0.001, y + h - pool + 0.006, z];
  b.turning('flame', wick, [0, 1, 0], () => b.lathe(flame, wick, [[0.0008, 0], [0.0052, 0.009], [0.0034, 0.02], [0, 0.033]], 6, 60)); b.mark('flame', p.zone, [wick[0], wick[1] + 0.014, z], 0.033);
}
/** A slim dinner candle. */
export const taper = (p: Piece, at: Vec3, h: number, color: string): void => candle(p, at, 0.0105, h, color, 9);
