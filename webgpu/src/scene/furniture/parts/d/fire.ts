import type { Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { TAU, add, around, between, jitter } from './shapes';

/** Tongues of fire on crossed planes. A plane shows only its front, so each is drawn from both sides. */
export function flames(p: Piece, at: Vec3, w: number, h: number, planes = 3): void {
  const brush = p.paint({ finish: 'steel' }, 'flame');
  for (let i = 0; i < planes; i++) {
    const wide = w * (1 - 0.18 * (i % 2)), tall = h * between(p, 0.84, 1);
    p.b.place(at, i * 180 / planes + 25, () => { for (const s of [1, -1]) p.b.quad(brush, [-s * wide / 2, 0, 0], [s * wide, 0, 0], [0, tall, 0], { unitUv: true, bake: false }); });
  }
}

/** Split logs leaning together, charred where they meet. */
export function logs(p: Piece, at: Vec3, r: number, n = 6, lean = 0.62): void {
  const { b } = p, bark = p.paint({ finish: 'bark', color: '#6a5442' }), wood = p.paint({ finish: 'pine', color: '#c39a66' }), char = p.paint({ finish: 'bark', color: '#26211e' });
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + jitter(p, 0.25), thick = between(p, 0.026, 0.036), foot = add(at, around(a, r, thick * 0.8)), head = add(at, around(a + Math.PI, r * 0.18, r * lean * between(p, 0.85, 1.15))), t = 0.55, mid: Vec3 = [foot[0] + (head[0] - foot[0]) * t, foot[1] + (head[1] - foot[1]) * t, foot[2] + (head[2] - foot[2]) * t];
    b.cylinder(bark, foot, mid, thick, { segments: 8, caps: false }); b.cylinder(char, mid, head, thick, { top: thick * 0.72, segments: 8 });
    b.along(foot, mid, () => b.place([0, 0, 0], 0, () => b.lathe(wood, [0, 0, 0], [[thick, 0], [0, 0.002]], 8), { pitch: 180 }));
  }
}

/** A bed of gray ash and dark stones. */
export function ash(p: Piece, at: Vec3, r: number): void {
  p.b.lathe(p.paint({ finish: 'gravel', color: '#4d4844' }), at, [[r, 0], [r * 0.6, r * 0.06], [0, r * 0.11]], 20, 70);
  const stone = p.paint({ finish: 'rock', color: '#3a3633' });
  for (let i = 0; i < 9; i++) p.b.ellipsoid(stone, add(at, around(i / 9 * TAU + jitter(p, 0.2), r * between(p, 0.72, 0.88), r * 0.05)), [between(p, 0.024, 0.036), between(p, 0.016, 0.024), between(p, 0.024, 0.036)], { segments: 6 });
}
