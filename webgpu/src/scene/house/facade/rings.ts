import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { casingProfile } from '../shell/joinery';
import { circle } from '../shell/rounds';
import { blend } from '../surfaces';
import { joinery, type Front } from './front';

/** What stands around a round window: wedges of cut stone, one or two rings of bricks on edge, or a board. */
export function buildRing(f: Front): void {
  const { b, half: r, wall, fit: { boarded, board, hole }, random } = f, s = hole.opening?.surround, brick = wall.finish === 'brick' || wall.finish === 'handBrick' || wall.finish === 'paintedBrick', kind = s ? s.kind ?? 'casing' : boarded ? 'casing' : brick ? 'brick-soldier' : 'none';
  if (kind === 'none') return;
  if (kind === 'casing' || kind === 'box-reveal') {
    const w = s?.w ?? 0.1, t = s?.depth ?? (kind === 'casing' ? 0.03 : 0.16);
    b.sweep(f.brush(joinery(s?.color ?? board.color ?? '#f2efe9')), casingProfile({ w, t, shape: 'square' }, -0.004), circle(b, r, r).map(([x, y]): Vec3 => [x, y, 0]), { up: [0, 0, 1], closed: true, caps: false });
    f.claim({ left: w, right: w, above: w, out: t });
    return;
  }
  const stone = kind === 'stone', color = s?.color ?? (stone ? '#cfc8bb' : blend(wall.color ?? '#8f4d3a', '#3a2620', 0.12)), w = s?.w ?? (stone ? 0.22 : 0.215), t = stone ? s?.depth ?? 0.035 : 0.007, gap = stone ? 0.002 : 0.0045;
  // Blocks a third of a metre long, or bricks a hand wide where they touch the wood.
  const n = Math.max(8, 2 * Math.round(Math.PI * (r + w / 2) / (stone ? 0.36 : 0.08))), point = (a: number, k: number): Vec2 => [k * Math.cos(a), r + k * Math.sin(a)], joint = f.brush({ finish: 'concrete', color: stone ? blend(color, '#5c564c', 0.45) : '#a79e90' }), finish = wall.finish === 'paintedBrick' ? 'paintedWood' as const : 'clay' as const;
  const tone = (): Brush => f.brush({ finish: stone ? 'concrete' : finish, color: stone ? blend(color, random() < 0.5 ? '#8f8778' : '#fbf6ea', random() * 0.14) : blend(color, random() < 0.5 ? '#2b1a14' : '#d9a688', [0, 0.08, 0.16][Math.floor(random() * 3)]!) });
  for (let i = 0; i < n; i++) {
    const a0 = 2 * Math.PI * (i - 0.5) / n + Math.PI / 2, a1 = 2 * Math.PI * (i + 0.5) / n + Math.PI / 2, steps = stone ? 3 : 1, [low, high] = [r - 0.004, r + w], z = t + (stone ? 0 : random() * 0.0015), brush = tone();
    b.polygon(joint, [point(a0, low), ...Array.from({ length: steps + 1 }, (_, k) => point(a0 + (a1 - a0) * k / steps, high)), point(a1, low)].map(([x, y]): Vec3 => [x, y, 0.0015]), { bake: false });
    // Its inner edge follows the wood, its outer one the wall; the joints point to the middle.
    const from = (k: number): number => a0 + gap / k, to = (k: number): number => a1 - gap / k, arc = (k: number): Vec2[] => Array.from({ length: steps + 1 }, (_, j) => point(from(k) + (to(k) - from(k)) * j / steps, k));
    const ring = [...arc(high - gap), ...arc(low).reverse()];
    b.polygon(brush, ring.map(([x, y]): Vec3 => [x, y, z]), { bake: false });
    ring.forEach((p, k) => { const q = ring[(k + 1) % ring.length]!; b.polygon(brush, [[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], z], [p[0], p[1], z]], { bake: false }); });
  }
  f.claim({ left: w, right: w, above: w, out: t });
}
