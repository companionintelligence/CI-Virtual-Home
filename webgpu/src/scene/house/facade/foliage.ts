import type { MeshBuilder, Vec3, Zone } from '../../geometry/MeshBuilder';
import { SHAPES, blade } from '../../furniture/parts/d/plants';
import { blend } from '../surfaces';

const GREENS = ['#4f6b3a', '#5f7d43', '#6d8a4c'] as const;

/** A shoot that hangs over an edge, with leaves to both sides. `heading` points away from the edge, in radians from local +Z toward +X. */
export function strand(b: MeshBuilder, zone: Zone, random: () => number, at: Vec3, heading: number, length: number): void {
  const color = GREENS[Math.floor(random() * 3)]!, leaf = b.batch(zone, { finish: 'leaf', color }, 'thin'), young = b.batch(zone, { finish: 'leaf', color: blend(color, '#c9d99a', 0.25) }, 'thin'), stem = b.batch(zone, { finish: 'leaf', color: blend(color, '#5a4a30', 0.4) });
  const out = 0.025 + random() * 0.03, sway = (random() - 0.5) * 0.14, n = Math.max(3, b.segments(Math.round(length / 0.034), 3)), [s, c] = [Math.sin(heading), Math.cos(heading)];
  const point = (t: number): Vec3 => { const reach = out * Math.min(1, t * 5) - 0.012 * t, x = sway * t * t + 0.008 * Math.sin(t * 9); return [at[0] + s * reach + c * x, at[1] + 0.012 * Math.sin(Math.min(1, t * 6) * Math.PI) - length * t, at[2] + c * reach - s * x]; };
  b.tube(stem, [0, 0.1, 0.35, 0.7, 1].map(point), 0.0016, { segments: 3, caps: false });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / n, side = i % 2 ? 1 : -1;
    blade(b, t > 0.72 ? young : leaf, { at: point(t), heading: heading + side * (0.55 + random() * 0.7), tilt: 1.05 + random() * 0.6, droop: 0.8, length: (0.048 + random() * 0.018) * (1.15 - 0.45 * t), width: 0.036 * (1.15 - 0.45 * t), shape: SHAPES.oval, fold: 0.3, columns: 2, rows: 3, depth: 0.85 });
  }
}
