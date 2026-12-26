import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { part } from '../shell/joinery';
import { cornice, joinery, type Front } from './front';

/** A crown moulding of a height and a reach: a flat top over a wave that runs back to the wall. */
const crown = (h: number, out: number): Vec2[] => [[0, h], [out, h], [out, h - 0.014], [out - 0.01, h - 0.02], [out * 0.66, h * 0.52], [out * 0.34, h * 0.24], [0.014, 0.012], [0.014, 0], [0, 0]];

/** The ornament over a hole: a crown, a pediment or a keystone. Arches are part of what stands around them. */
export function buildHead(f: Front): void {
  const { b, half, h, room, reach, fit: { hole } } = f, kind = hole.opening?.head, color = hole.opening?.surround?.color ?? f.fit.board.color ?? '#f2efe9';
  if (kind !== 'crown' && kind !== 'pediment' && kind !== 'keystone') return;
  const brush = f.brush(joinery(color)), y = h + reach.above, x0 = -half - reach.left, x1 = half + reach.right, t = Math.max(0.026, reach.out), free = room.above - reach.above;
  if (kind === 'keystone') {
    // A wedge that breaks through the head board.
    const low = h - 0.012, high = Math.min(h + room.above, y + 0.05), face = t + 0.022, [a, c] = [0.05, 0.078];
    const ring: Vec2[] = [[-a, low], [a, low], [c, high], [-c, high]];
    b.polygon(brush, ring.map(([x, v]): Vec3 => [x, v, face]), { bake: false });
    ring.forEach((p, i) => { const q = ring[(i + 1) % 4]!; b.polygon(brush, [[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], face], [p[0], p[1], face]], { bake: false }); });
    f.claim({ above: high - h, out: face });
    return;
  }
  const frieze = kind === 'crown' ? Math.min(0.11, Math.max(0, free - 0.1)) : Math.min(0.05, Math.max(0, free - 0.34));
  if (frieze > 0.02) part(b, brush, [x0, y - 0.001, 0], [x1, y + frieze, t * 0.8], { skip: ['N', 'T', 'B'] });
  const foot = y + frieze, tall = kind === 'crown' ? Math.min(0.09, Math.max(0.04, free - frieze - 0.02)) : 0.055, out = kind === 'crown' ? 0.1 : 0.075, base = t * 0.8;
  cornice(b, brush, crown(tall, out), x0, x1, foot, base);
  f.claim({ above: foot + tall - h, out: base + out });
  if (kind === 'crown') return;
  // A low gable on the cornice: its face, and mouldings up both slopes.
  const wide = (x1 - x0) / 2 + out - 0.012, cx = (x0 + x1) / 2, rise = Math.min(0.2 + 0.05 * (x1 - x0), Math.max(0.1, free - frieze - tall - 0.1)), low = foot + tall, w = 0.05, n = Math.hypot(wide, rise);
  b.polygon(brush, [[cx - wide, low, base + 0.012], [cx + wide, low, base + 0.012], [cx, low + rise, base + 0.012]], { bake: false });
  const section: Vec2[] = [[0, 0], [0, base + 0.02], [w * 0.35, base + 0.034], [w * 0.62, base + out - 0.012], [w, base + out], [w, 0]];
  b.sweep(brush, section, [[cx + wide, low - 0.002, 0], [cx, low + rise, 0], [cx - wide, low - 0.002, 0]], { up: [0, 0, 1] });
  f.claim({ above: low + rise + w * n / wide - h });
}
