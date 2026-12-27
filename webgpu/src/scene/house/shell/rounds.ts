import type { Brush, MeshBuilder, QuadOptions, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { WALL_IN } from '../metric';
import { volumeAt, wallPoint, type WallHole } from '../walls';
import { cased } from './doors';
import { DEEP, inFrame, onFace, type Fit } from './holes';
import { OPPOSITE, sidesOf, skinOf } from './inside';
import { casingProfile, rim } from './joinery';
import type { Outside } from './outside';

export const isRound = ({ opening }: Pick<WallHole, 'opening'>): boolean => opening?.head === 'round';

/** A circle around a point, counter-clockwise from its right. Chords stay within two millimetres of it. */
export function circle(b: MeshBuilder, y: number, r: number): Vec2[] {
  const n = 4 * Math.max(3, Math.round(b.segments(Math.ceil(2 * Math.PI / Math.sqrt(0.016 / Math.max(r, 0.05))), 12) / 4));
  return Array.from({ length: n }, (_, i): Vec2 => { const a = 2 * Math.PI * i / n; return [r * Math.cos(a), y + r * Math.sin(a)]; });
}

/** Where the bars of a rose stand, as shares of its radius, and how many panes lie in each ring: one, six and twelve around it. */
const ROSE = { rings: [0.27, 0.64], spokes: [6, 12] } as const;

/** What is wrong with a round window as it is written; null when it can be built. */
export function roundTrouble({ opening: o, w, sill, head, kind, run: { side } }: WallHole): string | null {
  const where = `the round window at ${o!.at} on ${side}`;
  if (kind !== 'window' && kind !== 'glass') return `${where} is a ${kind}: only a window can be round`;
  if (Math.abs(head - sill - w) > 0.02) return `${where} is ${w.toFixed(2)} wide and ${(head - sill).toFixed(2)} high: a round one needs both the same, and room for its square under the roof`;
  if (o!.shutters || o!.box || o!.canopy || o!.blinds) return `${where} takes no shutters, box, canopy or blind`;
  return null;
}

/** A round window: the corners of its hole closed on both faces, its lining, a ring of wood and the panes in it. */
export function roundWindow(fit: Fit, outside: Outside): void {
  const { house, b, hole, w, out, mid, yard, zone, frame, trim, style, board, boarded } = fit, { run, at, sill, room } = hole, r = w / 2, way = run.side === 'S' || run.side === 'W' ? 1 : -1, loop = circle(b, r, r), quarter = loop.length / 4;
  const [x, , z] = wallPoint(run, at, 0, -0.1), volume = volumeAt(run.level, x, z), outer: Surface = volume ? outside.cladding({ level: run.level, volume }, run.side, run.line, at, sill + w * 0.6) : board, line = run.line - (run.side === 'S' || run.side === 'E' ? 1 : -1) * WALL_IN, inner = room ? skinOf(house, room, OPPOSITE[run.side], line) : trim;
  // Drawn in world coordinates, so that the pattern of the wall runs on.
  const piece = (brush: Brush, points: readonly Vec3[], options: QuadOptions = {}): void => { b.polygon(brush, points.map(([px, py, pz]) => wallPoint(run, at + way * px, sill + py, pz)), options); };
  const front = b.batch(yard, outer), back = b.batch(zone, inner);
  for (let q = 0; q < 4; q++) {
    const arc = Array.from({ length: quarter + 1 }, (_, i) => loop[(q * quarter + i) % loop.length]!), corner: Vec2 = [q === 0 || q === 3 ? r : -r, q < 2 ? w : 0], ring = [corner, ...arc.slice().reverse()];
    piece(front, ring.map(([u, v]): Vec3 => [u, v, out])); piece(back, ring.map(([u, v]): Vec3 => [u, v, -WALL_IN]).reverse());
  }
  const lining = (brush: Brush, z0: number, z1: number): void => loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length]!; piece(brush, [[p[0], p[1], z0], [p[0], p[1], z1], [q[0], q[1], z1], [q[0], q[1], z0]]); });
  const ring = hole.opening?.surround, reveal: Surface = ring?.kind === 'stone' ? { finish: 'concrete', color: ring.color ?? '#cfc8bb' } : boarded ? board : sidesOf(outer);
  lining(b.batch(yard, reveal), mid + DEEP, out); lining(b.batch(zone, style.windows ? trim : sidesOf(inner)), -WALL_IN, mid - DEEP);
  inFrame(fit, () => {
    const f = Math.min(0.06, r * 0.12), inside = r - f, rose = (hole.opening?.grid ?? 'rose') === 'rose', crossed = hole.opening?.grid === '2x2', m = rose ? 0.017 : 0.012, deep = DEEP - 0.012, wood = [b.batch(yard, frame), b.batch(zone, frame)] as const;
    rim(b, wood[0], loop, f, mid, mid + DEEP, 'front'); rim(b, wood[1], loop, f, mid - DEEP, mid, 'back');
    b.polygon(b.batch(yard, { finish: 'gloss', color: '#131b18' }, 'glass', false), circle(b, r, inside).map(([u, v]): Vec3 => [u, v, mid]), { bake: false });
    const strip = (path: Vec3[], closed: boolean): void => {
      b.sweep(wood[0], [[-m, mid], [-m, mid + deep], [m, mid + deep], [m, mid]], path, { up: [0, 0, 1], closed, caps: false });
      b.sweep(wood[1], [[m, mid], [m, mid - deep], [-m, mid - deep], [-m, mid]], path, { up: [0, 0, 1], closed, caps: false });
    };
    const spoke = (turn: number, r0: number, r1: number): void => { const [c, s] = [Math.cos(turn), Math.sin(turn)]; strip([[c * r0, r + s * r0, 0], [c * r1, r + s * r1, 0]], false); };
    if (rose) {
      const radii = [...ROSE.rings.map((k) => k * inside), inside + 0.004];
      for (const k of radii.slice(0, 2)) strip(circle(b, r, k).map(([u, v]): Vec3 => [u, v, 0]), true);
      ROSE.spokes.forEach((n, ring) => { for (let i = 0; i < n; i++) spoke(Math.PI / 2 + 2 * Math.PI * (i + (ring === 0 ? 0 : 0.5)) / n, radii[ring]! + m * 0.6, radii[ring + 1]! - (ring === 0 ? m * 0.6 : 0)); });
    } else if (crossed) for (let i = 0; i < 4; i++) spoke(Math.PI / 2 * i, i % 2 === 0 ? m * 0.8 : 0, inside + 0.004);
  });
  // What the corners keep from the sun and the sky.
  const c = r * 0.29;
  inFrame(fit, () => { for (const x0 of [-r, r - c]) for (const y0 of [0, w - c]) b.occluder([x0, y0, -WALL_IN], [x0 + c, y0 + c, out]); });
  if (cased(house, hole)) onFace(fit, 'in', () => b.sweep(b.batch(zone, trim), casingProfile(style.casing, 0.004), loop.map(([u, v]): Vec3 => [u, v, 0]), { up: [0, 0, 1], closed: true, caps: false }));
}
