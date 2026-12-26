import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { DEEP } from '../shell/holes';
import { headPoints, part } from '../shell/joinery';
import { blend } from '../surfaces';
import { LAP, joinery, lineReveal, type Front } from './front';

/** Kept off the noses of the shell's own sills, which end at 30 and 42 millimetres. */
const clearOfSills = (depth: number): number => (Math.abs(depth - 0.03) < 0.004 ? 0.035 : Math.abs(depth - 0.042) < 0.004 ? 0.047 : depth);

/** What stands around a hole: boards, cut stone, bricks on end or a box that frames it. Boarded walls get boards without being asked. */
export function buildSurround(f: Front): void {
  const { fit: { boarded, head, board, hole }, sleek, house, wall } = f, s = hole.opening?.surround, brick = wall.finish === 'brick' || wall.finish === 'handBrick' || wall.finish === 'paintedBrick';
  const kind = s ? s.kind ?? 'casing' : boarded ? 'casing' : head.rise > 0 && brick ? 'brick-soldier' : 'none', thin = sleek && house.palette.cladding === 'timber';
  if (kind === 'casing') boards(f, s?.w ?? (s ? 0.1 : thin ? 0.032 : sleek ? 0.05 : 0.09), clearOfSills(s?.depth ?? (s ? 0.03 : sleek ? 0.026 : 0.028)), s?.color ?? (s ? '#f2efe9' : board.color ?? '#f2efe9'));
  else if (kind === 'stone') stones(f, s?.w ?? 0.16, s?.depth ?? 0.05, s?.color ?? '#cfc8bb');
  else if (kind === 'box-reveal') box(f, s?.w ?? 0.06, s?.depth ?? 0.22, s?.color ?? '#f2efe9');
  else if (kind === 'brick-soldier') soldiers(f, s?.color ?? (wall.finish === 'paintedBrick' ? wall.color ?? '#efece6' : brick ? blend(wall.color ?? '#8f4d3a', '#3a2620', 0.12) : '#8f4d3a'), wall.finish === 'paintedBrick');
  if (s?.sill !== undefined && !f.fit.walk) ledge(f, s.sill, kind === 'none' || kind === 'brick-soldier' ? { finish: 'concrete', color: '#b9b2a4' } : kind === 'stone' ? { finish: 'concrete', color: s.color ?? '#cfc8bb' } : joinery(s.color ?? '#f2efe9'));
}

/** Painted boards up both sides and over the head, with a sill or a fourth board under a window. */
function boards(f: Front, w: number, t: number, color: string): void {
  const { b, half, h, foot, sleek, room, fit: { head, walk, boarded, style, hole } } = f, brush = f.brush(joinery(color)), left = Math.min(w, room.left), right = Math.min(w, room.right), crowned = ['crown', 'pediment', 'keystone'].includes(hole.opening?.head ?? ''), own = hole.opening?.surround?.sill === undefined;
  if (!boarded || color !== f.fit.board.color) lineReveal(f, brush);
  const tall = Math.min(sleek ? w : style.casing.head ? w * 1.3 : w * 1.1, Math.max(0.03, room.above - (crowned ? 0.1 : 0.03))), cap = !sleek && !crowned && room.above > tall + 0.05, low = walk ? foot : Math.max(foot, 0);
  if (head.rise > 0) {
    const wide = Math.max(0.03, Math.min(left, right, room.above)), over = headPoints(b, head, half, -half, 26).map(([x, y]): Vec3 => [x, y, 0]);
    b.sweep(brush, [[-LAP, 0], [-LAP, t - 0.003], [-LAP + 0.003, t], [wide * 0.72, t], [wide * 0.76, t + 0.012], [wide - 0.004, t + 0.012], [wide, t + 0.008], [wide, 0]], [[half, low, 0], ...over, [-half, low, 0]], { up: [0, 0, 1] });
    f.claim({ left: wide, right: wide, above: wide, out: t + 0.012 });
  } else {
    for (const [x0, x1] of [[-half - left, -half + LAP], [half - LAP, half + right]] as const) if (x1 - x0 > 0.012) part(b, brush, [x0, low, -0.0025], [x1, h - LAP + 0.0025, t], { skip: ['N', 'T'], bevel: 0.0025, upright: true });
    part(b, brush, [-half - left, h - LAP, -0.0025], [half + right, h + tall, t + (sleek ? 0 : 0.003)], { skip: ['N'], bevel: 0.0025 });
    if (cap) part(b, brush, [-half - left - 0.018, h + tall, 0], [half + right + 0.018, h + tall + 0.022, t + 0.026], { skip: ['N'], bevel: 0.003 });
    f.claim({ left, right, above: tall + (cap ? 0.022 : 0), out: t });
  }
  if (walk || !own) return;
  const x0 = -half - left, x1 = half + right;
  if (boarded || !sleek) {
    // A sill with horns past the boards. Between masonry it is stone.
    const thick = boarded ? 0.042 : 0.062, nose = Math.max(0.056, t + 0.026), ear = sleek ? 0 : 0.022, box = hole.opening?.box;
    b.sweep(boarded ? brush : f.brush({ finish: 'concrete', color: '#b9b2a4' }), [[-0.004, 0.0085], [nose - 0.004, 0.004], [nose, 0], [nose, -thick + 0.008], [nose - 0.008, -thick], [-0.004, -thick]], [[x0 - ear, 0, 0], [x1 + ear, 0, 0]]);
    if (boarded && !sleek && !box) { part(b, brush, [x0 + 0.01, -thick - 0.07, 0], [x1 - 0.01, -thick, t * 0.8], { skip: ['N', 'T'], bevel: 0.002 }); f.claim({ below: thick + 0.07 }); }
    f.claim({ below: thick, out: nose });
  } else {
    part(b, brush, [x0, -Math.max(w, 0.02), 0], [x1, 0.008, t], { skip: ['N'], bevel: 0.0025 });
    f.claim({ below: w });
  }
}

/** Blocks of cut stone with joints between them, a lintel and a sill. */
function stones(f: Front, w: number, t: number, color: string): void {
  const { b, half, h, foot, room, fit: { head, walk, hole }, random } = f, left = Math.min(w, room.left), right = Math.min(w, room.right), tall = Math.min(w * 1.3, Math.max(0.05, room.above)), joint = f.brush({ finish: 'concrete', color: blend(color, '#5c564c', 0.45) }), block = (): Brush => f.brush({ finish: 'concrete', color: blend(color, random() < 0.5 ? '#8f8778' : '#fbf6ea', random() * 0.14) }), gap = 0.002;
  lineReveal(f, f.brush({ finish: 'concrete', color }));
  const arched = head.rise > 0, spring = arched ? head.at(half) : h, rows = Math.max(1, Math.round((spring - foot) / 0.38)), size = (spring - foot) / rows;
  for (const [x0, x1] of [[-half - left, -half + LAP], [half - LAP, half + right]] as const) {
    if (x1 - x0 < 0.02) continue;
    b.quad(joint, [x0 + 0.004, foot, t - 0.006], [x1 - x0 - 0.008, 0, 0], [0, spring - foot, 0], { bake: false });
    for (let i = 0; i < rows; i++) part(b, block(), [x0, foot + i * size + (i > 0 ? gap : 0), -0.004], [x1, foot + (i + 1) * size - gap, t], { skip: ['N'], bevel: 0.004 });
  }
  if (arched) {
    const wide = Math.max(0.05, Math.min(left, right, room.above)), arc = headPoints(b, head, half, -half, 26);
    b.sweep(f.brush({ finish: 'concrete', color }), [[-LAP, 0], [-LAP, t - 0.004], [-LAP + 0.004, t], [wide - 0.004, t], [wide, t - 0.004], [wide, 0]], arc.map(([x, y]): Vec3 => [x, y, 0]), { up: [0, 0, 1] });
    const n = Math.max(5, Math.round(arc.length / 2) * 2 - 1);
    for (let i = 0; i <= n; i++) radial(f, joint, head, half, i / n, wide, t);
    f.claim({ left: wide, right: wide, above: wide, out: t });
  } else {
    const n = 2 * half > 2.2 ? Math.round(2 * half / 0.9) : 1, x0 = -half - left, wide = (2 * half + left + right) / n;
    if (n > 1) b.quad(joint, [x0 + 0.004, h, t - 0.006], [n * wide - 0.008, 0, 0], [0, tall - 0.004, 0], { bake: false });
    for (let i = 0; i < n; i++) part(b, block(), [x0 + i * wide + (i > 0 ? gap : 0), h - LAP, -0.005], [x0 + (i + 1) * wide - (i < n - 1 ? gap : 0), h + tall, t + 0.006], { skip: ['N'], bevel: 0.005 });
    f.claim({ left, right, above: tall, out: t + 0.006 });
  }
  if (walk || hole.opening?.surround?.sill !== undefined) return;
  b.sweep(f.brush({ finish: 'concrete', color: blend(color, '#8f8778', 0.08) }), [[-0.004, 0.009], [t + 0.024, 0.003], [t + 0.03, -0.003], [t + 0.03, -0.074], [-0.004, -0.074]], [[-half - left - 0.03, 0, 0], [half + right + 0.03, 0, 0]]);
  f.claim({ below: 0.074, out: t + 0.03 });
}
/** The joint between two stones of an arch. */
function radial(f: Front, brush: Brush, head: Front['fit']['head'], half: number, share: number, wide: number, t: number): void {
  const x = -half + 2 * half * share, y = head.at(x), e = 1e-3, slope = (head.at(Math.min(half, x + e)) - head.at(Math.max(-half, x - e))) / (Math.min(half, x + e) - Math.max(-half, x - e)), n = Math.hypot(slope, 1), [nx, ny] = [-slope / n, 1 / n], g = 0.002;
  f.b.polygon(brush, ([[-g, 0], [g, 0], [g, wide], [-g, wide]] as const).map(([s, r]): Vec3 => [x + ny * s + nx * r, y - nx * s + ny * r, t + 6e-4]), { bake: false });
}

/** Four plates that stand out of the wall like the sides of a box. They start a bevel's width inside it, so that their faces meet the lining. */
function box(f: Front, w: number, d: number, color: string): void {
  const { b, half, h, foot, room, fit: { walk } } = f, brush = f.brush(joinery(color)), left = Math.min(w, room.left), right = Math.min(w, room.right), over = Math.min(w, Math.max(0.03, room.above)), low = walk ? foot : 0;
  lineReveal(f, brush);
  if (left > 0.01) part(b, brush, [-half - left, low - 0.003, -0.003], [-half + LAP, h - LAP + 0.003, d], { skip: ['N', 'T', 'B'], bevel: 0.003, upright: true });
  if (right > 0.01) part(b, brush, [half - LAP, low - 0.003, -0.003], [half + right, h - LAP + 0.003, d], { skip: ['N', 'T', 'B'], bevel: 0.003, upright: true });
  part(b, brush, [-half - left, h - LAP, -0.003], [half + right, h + over, d], { skip: ['N'], bevel: 0.003 });
  if (!walk) {
    const back = f.fit.mid + DEEP - f.fit.out;
    b.sweep(brush, [[-0.004, 0.009], [d - 0.003, 0.003], [d, 0], [d, -w], [-0.004, -w]], [[-half - left, 0, 0], [half + right, 0, 0]]);
    // Over the wall's own sill, as far as the frame.
    b.polygon(brush, [[-half, 0.025, back], [-half, 0.009, 0], [half, 0.009, 0], [half, 0.025, back]], { bake: false });
  }
  f.claim({ left, right, above: over, below: walk ? 0 : w, out: d });
}

/** A row of bricks on end over the head, along its curve if it has one, and bricks on edge for a sill. */
function soldiers(f: Front, color: string, painted: boolean): void {
  const { b, half, h, room, fit: { head, walk, hole }, random } = f, tall = Math.min(0.215, Math.max(0.1, room.above)), proud = 0.007, arched = head.rise > 0, mortar = f.brush({ finish: 'concrete', color: painted ? blend(color, '#2c2a28', 0.3) : '#a79e90' }), tones = painted ? [color, blend(color, '#ffffff', 0.05), blend(color, '#2c2a28', 0.05)] : [color, blend(color, '#2b1a14', 0.16), blend(color, '#d9a688', 0.14), blend(color, '#6b3a2b', 0.18)], brick = (): Brush => f.brush({ finish: 'concrete', color: tones[Math.floor(random() * tones.length)]! });
  const ear = arched ? 0 : Math.min(0.1, room.left, room.right), n = Math.max(3, Math.round((2 * half + 2 * ear) / 0.075) | 1), wide = (2 * half + 2 * ear) / n;
  // Two arches that spring from one pier meet in its middle.
  const low = -half - Math.max(ear, room.left), high = half + Math.max(ear, room.right), within = (ring: readonly Vec2[]): Vec2[] => trimmed(trimmed(ring, 1, low), -1, -high), out = (x: number, y: number, reach: number): Vec2 => { const [nx, ny] = arched ? normalAt(head, half, x) : [0, 1]; return [x + nx * reach, y + ny * reach]; };
  const strip = arched ? headPoints(b, head, -half, half, 26) : [[-half - ear, h], [half + ear, h]] as const;
  strip.slice(1).forEach((q, i) => { const p = strip[i]!, ring = within([[p[0], p[1]], [q[0], q[1]], out(q[0], q[1], tall), out(p[0], p[1], tall)]); if (ring.length > 2) b.polygon(mortar, ring.map(([x, y]): Vec3 => [x, y, 0.0015]), { bake: false }); });
  for (let i = 0; i < n; i++) {
    const x = -half - ear + (i + 0.5) * wide, w = wide / 2 - 0.0045, z = proud + random() * 0.0015, corner = (s: number, r: number): Vec2 => out(x + s * w, arched ? head.at(x + s * w) : h, r);
    const ring = within([corner(-1, 0.002), corner(1, 0.002), corner(1, tall - 0.004), corner(-1, tall - 0.004)]), brush = brick();
    if (ring.length < 3) continue;
    b.polygon(brush, ring.map(([u, v]): Vec3 => [u, v, z]), { bake: false, upright: true });
    ring.forEach((p, k) => { const q = ring[(k + 1) % ring.length]!; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-3) b.polygon(brush, [[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], z], [p[0], p[1], z]], { bake: false }); });
  }
  f.claim({ left: Math.min(ear + 0.1 * Number(arched), room.left), right: Math.min(ear + 0.1 * Number(arched), room.right), above: tall, out: proud });
  if (walk || hole.opening?.surround?.sill !== undefined) return;
  const over = Math.min(0.05, room.left, room.right), m = Math.max(3, Math.round((2 * half + 2 * over) / 0.075)), step = (2 * half + 2 * over) / m;
  // It hides the sill the wall already has.
  b.quad(mortar, [-half - over, -0.1, 0.002], [2 * half + 2 * over, 0, 0], [0, 0.1, 0], { bake: false });
  for (let i = 0; i < m; i++) b.place([-half - over + (i + 0.5) * step, 0.006, 0], 0, () => part(b, brick(), [-step / 2 + 0.0045, -0.104, -0.004], [step / 2 - 0.0045, 0, 0.05 + random() * 0.002], { skip: ['N'] }), { pitch: 6 });
  f.claim({ below: 0.105, out: 0.05 });
}
/** The part of a convex outline where `way · x` is at least `least`. */
function trimmed(ring: readonly Vec2[], way: 1 | -1, least: number): Vec2[] {
  return ring.flatMap((p, i): Vec2[] => { const q = ring[(i + 1) % ring.length]!, a = way * p[0] - least, c = way * q[0] - least, t = a / (a - c), cut: Vec2 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return a >= 0 ? (c >= 0 ? [p] : [p, cut]) : c > 0 ? [cut] : []; });
}
const normalAt = (head: Front['fit']['head'], half: number, x: number): Vec2 => { const a = Math.max(-half, x - 1e-3), c = Math.min(half, x + 1e-3), slope = (head.at(c) - head.at(a)) / (c - a), n = Math.hypot(slope, 1); return [-slope / n, 1 / n]; };

/** A sill that stands `depth` out from what surrounds the window; none when it is 0. */
function ledge(f: Front, depth: number, surface: Parameters<Front['brush']>[0]): void {
  const { b, half, reach, room } = f, nose = depth > 0 ? Math.max(0.02, reach.out) + depth : Math.max(0.012, reach.out), over = depth > 0 ? 0.03 : 0, thick = depth > 0 ? 0.06 : 0.04;
  b.sweep(f.brush(surface), [[-0.004, 0.009], [nose - 0.004, 0.003], [nose, -0.001], [nose, -thick + 0.008], [nose - 0.008, -thick], [-0.004, -thick]], [[-half - Math.min(room.left, reach.left + over), 0, 0], [half + Math.min(room.right, reach.right + over), 0, 0]]);
  f.claim({ below: thick, out: nose });
}
