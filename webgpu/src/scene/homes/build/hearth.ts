import type { Surface, Vec3 } from '../../geometry/MeshBuilder';
import { OUTWARD, OPPOSITE, SHADOW, tieHoles, type Build } from './kit';
import type { FireplaceSpec } from './rooms';

const OUTER = 0.15, DEEP = 0.5;

/** A long low fire in a concrete breast that reaches the ceiling, over a floating stone bench, with a niche for logs beside it. */
export function buildFireplace(h: Build, { at, side, width: w, lumens }: FireplaceSpec): void {
  const { b, spec } = h, { turn, normal } = OUTWARD[OPPOSITE[side]], zone = h.zoneAt(at[0] + normal[0] * 0.5, at[1] + normal[2] * 0.5), top = spec.ceilingHeight - 0.002, face = OUTER + DEEP, half = w / 2 + 1.05, y0 = 0.5, y1 = 1.02;
  const concrete: Surface = { finish: 'boardConcrete', ...(spec.palette.concrete ? { color: spec.palette.concrete } : {}) }, wall = b.batch(zone, concrete), steel = b.batch(zone, spec.steel), soot = b.batch(zone, { finish: 'paint', color: '#141312' }), stone = b.batch(zone, { finish: 'travertine' });
  b.place([at[0], 0, at[1]], turn, () => {
    const flat = (x0: number, a: number, x1: number, c: number, z: number): Vec3[] => [[x0, a, z], [x1, a, z], [x1, c, z], [x0, c, z]], n0 = w / 2 + 0.32, n1 = n0 + 0.42, n2 = 0.5, n3 = 2.05;
    b.polygon(wall, flat(-half, 0, half, top, face), { holes: [flat(-w / 2, y0, w / 2, y1, face), flat(n0, n2, n1, n3, face)] });
    for (const s of [-1, 1]) b.quad(wall, [s * half, 0, s > 0 ? face : OUTER], [0, 0, s > 0 ? -DEEP : DEEP], [0, top, 0]);
    b.occluder([-half, 0, OUTER], [half, y0, face]); b.occluder([-half, y1, OUTER], [half, top, face]); b.collider([-half, 0, OUTER], [half, top, face]);
    tieHoles(b, zone, [-half, 1.3, half, top], face, 1.2, 0.9);
    const lined = (brush: typeof wall, x0: number, a: number, x1: number, c: number, back: number): void => {
      const dw = x1 - x0, dh = c - a, dz = face - back;
      b.quad(brush, [x0, a, back], [dw, 0, 0], [0, dh, 0]); b.quad(brush, [x0, a, face], [dw, 0, 0], [0, 0, -dz]); b.quad(brush, [x0, c, back], [dw, 0, 0], [0, 0, dz]);
      b.quad(brush, [x0, a, face], [0, 0, -dz], [0, dh, 0]); b.quad(brush, [x1, a, back], [0, 0, dz], [0, dh, 0]);
    };
    lined(soot, -w / 2, y0, w / 2, y1, face - 0.38); lined(steel, n0, n2, n1, n3, face - 0.4);
    // A steel edge around the fire, a burner bed of lava stones, and the flames.
    for (const [x0, a, x1, c] of [[-w / 2 - 0.02, y0 - 0.02, w / 2 + 0.02, y0 + 0.012], [-w / 2 - 0.02, y1 - 0.012, w / 2 + 0.02, y1 + 0.02], [-w / 2 - 0.02, y0 + 0.012, -w / 2 + 0.012, y1 - 0.012], [w / 2 - 0.012, y0 + 0.012, w / 2 + 0.02, y1 - 0.012]] as const) b.box(steel, [x0, a, face - 0.03], [x1, c, face + 0.012], { skip: ['N'], bevel: 0.002, bake: false, occlude: false });
    b.box(steel, [-w / 2 + 0.1, y0, face - 0.3], [w / 2 - 0.1, y0 + 0.055, face - 0.1], { skip: ['B'], bake: false, occlude: false });
    b.quad(b.batch(zone, { finish: 'gravel', color: '#2b2826' }), [-w / 2 + 0.11, y0 + 0.058, face - 0.11], [w - 0.22, 0, 0], [0, 0, -0.18], { bake: false });
    b.quad(b.batch(zone, spec.steel, 'flame', false), [-w / 2 + 0.12, y0 + 0.05, face - 0.2], [w - 0.24, 0, 0], [0, y1 - y0 - 0.08, 0], { unitUv: true, bake: false });
    h.luminaires.push({ zone, kind: 'fire', position: b.toWorld([0, y0 + 0.24, face + 0.16]), lumens, facing: normal });
    // The bench floats over a shadow.
    b.box(b.batch(zone, SHADOW), [-half + 0.1, 0, face], [half + 0.55, 0.2, face + 0.24], { skip: ['N', 'B', 'T'], bake: false });
    b.box(stone, [-half - 0.02, 0.24, face], [half + 0.75, 0.33, face + 0.44], { skip: ['N'], bevel: 0.006, collide: true });
    logs(h, zone, n0, n2, n1, n3, face - 0.38);
  });
}

/** Split logs stacked end-on in a niche. */
function logs(h: Build, zone: string, x0: number, y0: number, x1: number, y1: number, back: number): void {
  const { b } = h, random = h.random('logs'), bark = b.batch(zone, { finish: 'bark', color: '#6a5442' }), wood = ['#cfae7f', '#c39f6d', '#d8bb90'].map((color) => b.batch(zone, { finish: 'pine', color })), r = 0.052;
  for (let row = 0, y = y0 + r; y < y1 - 0.42 + random() * 0.1; row++, y += r * 1.74) for (let x = x0 + r + (row % 2) * r; x < x1 - r * 0.9; x += r * 2.02) {
    const s = r * (0.86 + random() * 0.14), long = 0.29 + random() * 0.06, turn = random() * 6.3, n = 7, ring = Array.from({ length: n }, (_, i): readonly [number, number] => { const a = turn + i / n * 6.283, k = s * (0.9 + random() * 0.12); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
    b.polygon(wood[Math.floor(random() * 3)]!, ring.map(([px, py]): Vec3 => [px, py, back + long]), { bake: false });
    ring.forEach((p, i) => { const q = ring[(i + 1) % n]!; if ((p[1] + q[1]) / 2 > y - s * 0.3) b.quad(bark, [q[0], q[1], back + long], [p[0] - q[0], p[1] - q[1], 0], [0, 0, -0.16], { bake: false }); });
  }
}
