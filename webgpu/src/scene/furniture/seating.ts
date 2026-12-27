import type { Brush, Surface, Vec2, Vec3 } from '../geometry/MeshBuilder';
import { lightnessOf } from '../house/surfaces';
import type { Piece, PieceDef, PieceSet } from './kit';
import { chairs } from './parts/a/chairs';
import { easyChairs } from './parts/a/easyChairs';
import { floorSeats } from './parts/a/floorSeats';
import { clamp, ease, made, spread, type Shop } from './parts/a/shape';
import { button, cloth, cord, corners, cushion, foot, number, pad, scatter, tufting, wrap, type Foot, type Post } from './parts/a/upholstery';

interface SofaLook {
  arm: 'track' | 'roll' | 'thin' | 'shelter' | 'none'; armW: number; armH: number; backH: number; seatH: number; legs: Foot | 'skirt'; legH: number;
  /** Separate back cushions, or a tight back. */ loose?: boolean; seats?: number; seatT?: number; backD?: number; finish?: Surface['finish']; piped?: boolean; pillows?: number;
}
function sofa(k: Shop, p: Piece, look: SofaLook): void {
  const { w, d, palette, random } = p, { armW, backH, seatH, legH, loose = true, seatT = 0.17, backD = 0.19 } = look, cover = cloth(p, look.finish), body = k.paint(cover), welt = look.piped ? body : null;
  const low = look.legs === 'skirt' ? 0.03 : legH, deck = seatH - seatT, inner = w - 2 * armW, zf = d / 2, zb = -d / 2 + backD + 0.05, n = look.seats ?? (inner < 0.85 ? 1 : Math.max(2, Math.min(3, Math.round(inner / 0.66))));
  pad(k, body, [-w / 2 + armW * 0.7, low, -d / 2 + 0.05], [w / 2 - armW * 0.7, deck + 0.01, zf - (look.legs === 'skirt' ? 0.012 : 0.022)], { r: 0.015, edge: 0.012, crown: 0, belly: 0, room: true });
  k.at([0, low, -d / 2 + backD / 2 + 0.055], () => pad(k, body, [-w / 2 + (look.arm === 'shelter' ? 0.01 : armW * 0.5), 0, -backD / 2], [w / 2 - (look.arm === 'shelter' ? 0.01 : armW * 0.5), backH - low, backD / 2], { r: 0.04, edge: 0.05, crown: 0.01, open: true, room: true }), { pitch: -4.5 });
  for (const s of [-1, 1] as const) arm(k, body, look, s, w, d, low, welt);
  const width = inner / n, seatD = zf - zb + 0.012;
  for (let i = 0; i < n; i++) {
    const x = -inner / 2 + width * (i + 0.5);
    k.at([x, deck, zb + seatD / 2 + (random() - 0.5) * 0.012], () => cushion(k, body, width - 0.006, seatD, seatT, { random, welt, sag: 0.012 + random() * 0.01, crown: 0.034 }), { turn: (random() - 0.5) * 1.2 });
    if (loose) { const high = backH + 0.05 - seatH; k.at([x, seatH + high / 2 - 0.004, zb - 0.012], () => cushion(k, body, width - 0.012, high, 0.13, { random, welt, crown: 0.05 + random() * 0.012, worn: 0.014, r: 0.085, bottom: true }), { pitch: 77 - random() * 3, turn: (random() - 0.5) * 4 }); }
  }
  if (look.legs === 'skirt') skirt(k, body, w / 2 - 0.039, -d / 2 + 0.03, d / 2 + 0.002);
  else { const wood = k.paint(look.legs === 'metal' ? palette.metal : palette.wood); for (const [x, z] of corners(w, d, look.legs === 'taper' ? 0.13 : 0.075, 0.08)) foot(k, wood, look.legs, x, z, legH + 0.012, look.legs === 'taper' ? 0.035 : 0); }
  const count = look.pillows ?? (n === 1 ? 1 : w > 1.9 ? 3 : 2), edge = inner / 2 - 0.25;
  if (count > 0) scatter(k, p, seatH + 0.005, zb + (loose ? 0.29 : 0.1), count === 1 ? [0] : count === 2 ? [-edge, edge] : [-edge, edge - 0.3, edge], n === 1 ? 0.4 : 0.45, undefined, look.arm !== 'none' && look.arm !== 'thin');
}

function arm(k: Shop, body: Brush, { arm: kind, armW, armH, backD = 0.19, legs }: SofaLook, s: 1 | -1, w: number, d: number, low: number, welt: Brush | null): void {
  if (kind === 'none') return;
  const x = s * w / 2, z0 = -d / 2 + 0.03, z1 = d / 2 - (legs === 'skirt' ? 0.02 : 0);
  if (kind === 'roll') {
    const at = s * (w / 2 - armW), posts = [z1, z1 - 0.12, (z0 + z1) / 2, z0 + 0.04].map((z): Post => ({ at: [at, z], out: [s, 0], top: armH }));
    const [front] = wrap(k, body, posts, low, { t: armW - 0.045, roll: armW * 0.47, rows: 3 });
    cord(k, welt ?? body, front.map(([a, y, z]): Vec3 => [a, y, z + 0.003]));
    k.block([Math.min(at, x), low, z0], [Math.max(at, x), armH - 0.02, z1], true);
    return;
  }
  const min: Vec3 = [s > 0 ? x - armW : x, low, z0], max: Vec3 = [s > 0 ? x : x + armW, armH, z1];
  pad(k, body, min, max, { r: kind === 'thin' ? 0.02 : 0.028, edge: kind === 'thin' ? 0.024 : 0.03, crown: kind === 'thin' ? 0.002 : 0.007, room: true });
  if (kind === 'track' && backD > 0) cord(k, welt ?? body, ([[0.02, 0.012], [armW - 0.02, 0.012], [armW - 0.008, 0.04], [armW - 0.008, armH - low - 0.045], [armW - 0.03, armH - low - 0.016], [0.03, armH - low - 0.016], [0.008, armH - low - 0.045], [0.008, 0.04]] as Vec2[]).map(([a, y]): Vec3 => [min[0] + a, low + y, z1 - 0.006]), 0.0035);
}

/** Cloth hanging to the floor around a body that reaches `x` to both sides. */
function skirt(k: Shop, body: Brush, x: number, back: number, front: number): void {
  const nx = Math.max(6, Math.round(x / 0.08)), plan = (y: number, out: number, wave: number): Vec3[] => {
    const a = x + out, near = front + out, far = back - out, side = (n: number, from: number, to: number, at: (q: number, hang: number) => Vec3): Vec3[] => Array.from({ length: n }, (_, i) => at(from + (to - from) * i / n, wave * Math.cos(i * 2.4)));
    return [...side(nx, -a, a, (q, hang) => [q, y, near + hang]), ...side(6, near, far, (q, hang) => [a + hang, y, q]), ...side(nx, a, -a, (q, hang) => [q, y, far - hang]), ...side(6, far, near, (q, hang) => [-a - hang, y, q])];
  };
  k.loft(body, [plan(0.012, 0.006, 0.006), plan(0.1, 0.002, 0.004), plan(0.19, -0.004, 0)], { tone: [0.7, 1, 0.85] });
  cord(k, body, plan(0.19, -0.002, 0), 0.005);
}

/** Rolled arms and back at one height, deep-buttoned all around. */
const chesterfield = made((k, p) => {
  const { w, d, h, palette, random } = p, hide = k.paint(cloth(p, 'leather')), t = 0.15, top = h - 0.02, low = 0.085, seatH = 0.45, inner = w - 2 * t - 0.09, back = -d / 2 + t + 0.045, front = d / 2 - 0.02, rise = 0.15, row = seatH + 0.05, r = 0.07, x = inner / 2;
  // The inner face from the front of the left arm to that of the right one, with four posts from button to button.
  const arm = front - back - r, bend = r * Math.PI / 2, run = inner - 2 * r, length = 2 * (arm + bend) + run, count = Math.round(length / 0.2) * 4, step = length / count * 4;
  const posts = spread(count + 1, 0, length).map((s): Post => {
    const o = Math.min(s, length - s), side = s < length / 2 ? -1 : 1, a = clamp((o - arm) / bend) * Math.PI / 2, out: Vec2 = [side * Math.cos(a), -Math.sin(a)];
    return { at: [side * (o < arm + bend ? x - r + r * Math.cos(a) : x - r - (o - arm - bend)), o < arm ? front - o : back + r - r * Math.sin(a)], out, top };
  });
  // Buttons start half a step in from the front, and the folds die out before they reach it.
  const tuft = tufting(step, row, rise * 2, 0.024, row + rise), near = (s: number): number => ease(0.01, 0.08, Math.min(s, length - s)), at = (s: number): number => s + step / 2;
  const [one, two] = wrap(k, hide, posts, low, {
    t, from: row - rise / 2, roll: 0.095, rows: 4, dent: (s, y) => (y < seatH - 0.02 ? 0 : tuft.dent(at(s), y) * near(s)), tone: (s, y) => (y < seatH ? 1 : 1 - (1 - tuft.tone(at(s), y)) * near(s)),
    pleat: (s, over) => tuft.pleat(at(s)) * near(s) * (1 - ease(0.3, 0.9, over)),
  });
  for (const [ring, sign] of [[one, -1], [two, 1]] as const) {
    cord(k, hide, ring.map(([a, y, z]): Vec3 => [a, y, z + 0.004]));
    const studs = k.paint({ finish: 'brass' }); for (const at of ring.filter((_, i) => i > 4)) button(k, studs, [at[0] - sign * 0.012, at[1] - 0.008, at[2] + 0.013], 0.0055);
  }
  posts.forEach((q, i) => {
    if (i % 2 === 1 || i === 0 || i === count) return;
    const y = i % 4 === 2 ? row : row + rise, o = tuft.dent(at(i * step / 4), y) - 0.002;
    k.at([q.at[0] + q.out[0] * o, y, q.at[1] + q.out[1] * o], () => k.turned(hide, [0, 0, 0], [[0.012, 0], [0.009, 0.006]], { segments: 6 }), { turn: Math.atan2(-q.out[0], -q.out[1]) * 180 / Math.PI, pitch: 90 });
  });
  pad(k, hide, [-x - 0.135, low, back - 0.03], [x + 0.135, seatH - 0.15, front - 0.01], { r: 0.012, edge: 0.012, crown: 0, room: true });
  k.block([-w / 2, low, -d / 2], [w / 2, top - 0.12, back - 0.01], true);
  const n = inner < 0.9 ? 1 : inner < 1.5 ? 2 : 3, width = inner / n;
  for (let i = 0; i < n; i++) k.at([-inner / 2 + width * (i + 0.5), seatH - 0.15, (back + front) / 2 + 0.006], () => cushion(k, hide, width - 0.005, front - back + 0.01, 0.15, { random, welt: hide, sag: 0.012, crown: 0.03 }));
  const wood = k.paint(lightnessOf(palette.wood.color ?? '#ffffff') > 0.5 ? { finish: 'walnut', color: '#5a3e2b' } : palette.wood); for (const s of [-1, 1]) { foot(k, wood, 'bun', s * (x + t / 2 - 0.005), front - 0.075, low + 0.01); foot(k, wood, 'bun', s * (x + 0.035), back - 0.035, low + 0.01); if (w > 1.7) foot(k, wood, 'bun', 0, s > 0 ? front - 0.08 : back - 0.07, low + 0.01); }
});

/** An L of seats: a run along the back and a chaise at one end, `side` 1 putting it at +X. */
const sectional = (modules: boolean) => made((k, p) => {
  const { w, h, palette, random, item } = p, l = number(item.l) ?? p.d, hand = item.hand ?? item.handed, side = hand === 'right' ? -1 : 1, body = k.paint(cloth(p, modules ? 'boucle' : undefined)), wood = k.paint(modules ? palette.wood : palette.metal);
  const deep = modules ? 0.92 : 0.96, low = modules ? 0.1 : 0.11, seatH = modules ? 0.41 : 0.45, backH = Math.min(h - 0.06, modules ? 0.72 : 0.8), armW = 0.17, seatT = modules ? 0.2 : 0.17, chaise = modules ? w / 3 : Math.min(1.02, w * 0.38), zb = -l / 2, backD = 0.2, deck = seatH - seatT;
  const sx = (x: number): number => x * side, box = (x0: number, x1: number): readonly [number, number] => [Math.min(sx(x0), sx(x1)), Math.max(sx(x0), sx(x1))];
  // x runs from the arm end (-w/2) to the chaise end (w/2) before the hand is applied.
  const arms = modules ? 0 : armW, run = w - chaise - arms, n = modules ? 2 : Math.max(2, Math.round(run / 0.72)), step = k.b.quality < 0.75 ? (n > 2 ? 0.23 : 0.17) : n > 2 ? 0.14 : 0.115;
  const seat = (x0: number, x1: number, depth: number): void => {
    const [a, c] = box(x0, x1), z0 = zb + backD + 0.05, z1 = zb + depth;
    k.at([(a + c) / 2, deck, (z0 + z1) / 2 + 0.006], () => cushion(k, body, c - a - 0.006, z1 - z0 + 0.012, seatT, { random, sag: 0.015, crown: 0.036, r: modules ? 0.07 : 0.045, step }));
    k.at([(a + c) / 2, seatH + (backH + 0.06 - seatH) / 2, z0 - 0.01], () => cushion(k, body, c - a - 0.014, backH + 0.06 - seatH, 0.14, { random, crown: 0.06, worn: 0.018, r: 0.06, bottom: true, step }), { pitch: 77, turn: (random() - 0.5) * 2.5 });
  };
  const frame = (x0: number, x1: number, depth: number, gap = 0): void => {
    const [a, c] = box(x0 + gap, x1 - gap);
    pad(k, body, [a, low, zb + 0.06], [c, deck + 0.01, zb + depth - 0.02], { r: 0.02, edge: 0.014, crown: 0, belly: 0, room: true });
    k.at([(a + c) / 2, low, zb + backD / 2 + 0.05], () => pad(k, body, [(a - c) / 2, 0, -backD / 2], [(c - a) / 2, backH - low, backD / 2], { r: 0.04, edge: 0.05, crown: 0.01, room: true }), { pitch: -4 });
    for (const [x, z] of [[a + 0.09, zb + 0.12], [c - 0.09, zb + 0.12], [c - 0.09, zb + depth - 0.1], [a + 0.09, zb + depth - 0.1]] as const) foot(k, wood, modules ? 'taper' : 'block', x, z, low + 0.012);
  };
  if (modules) { for (let i = 0; i < n; i++) frame(-w / 2 + run / n * i, -w / 2 + run / n * (i + 1), deep, 0.004); frame(w / 2 - chaise, w / 2, l, 0.004); }
  else {
    frame(-w / 2 + armW * 0.6, w / 2 - chaise, deep); frame(w / 2 - chaise, w / 2, l);
    const [a, c] = box(-w / 2, -w / 2 + armW);
    pad(k, body, [a, low, zb + 0.03], [c, 0.63, zb + deep], { r: 0.028, edge: 0.03, crown: 0.007, room: true });
  }
  for (let i = 0; i < n; i++) seat(-w / 2 + arms + run / n * i, -w / 2 + arms + run / n * (i + 1), deep);
  seat(w / 2 - chaise, w / 2, l);
  scatter(k, p, seatH + 0.008, zb + backD + 0.35, [sx(-w / 2 + arms + 0.26), sx(w / 2 - 0.3), sx(w / 2 - chaise - 0.32)], 0.47);
  const [a, c] = box(-w / 2, w / 2 - chaise), [e, f] = box(w / 2 - chaise, w / 2);
  p.b.collider([a, 0, zb], [c, h, zb + deep]); p.b.collider([e, 0, zb], [f, h, l / 2]);
});

const sofas = (size: Vec3, look: SofaLook): PieceDef => ({ size, build: made((k, p) => sofa(k, p, look)) });

export const seating: PieceSet = {
  sofa: sofas([2.2, 0.9, 0.95], { arm: 'track', armW: 0.17, armH: 0.63, backH: 0.82, seatH: 0.45, legs: 'block', legH: 0.1 }),
  loveseat: sofas([1.5, 0.85, 0.85], { arm: 'track', armW: 0.14, armH: 0.62, backH: 0.79, seatH: 0.44, legs: 'taper', legH: 0.13, backD: 0.16 }),
  'tuxedo-sofa': sofas([2.2, 0.8, 0.9], { arm: 'shelter', armW: 0.13, armH: 0.74, backH: 0.74, seatH: 0.44, legs: 'metal', legH: 0.13, loose: false, finish: 'velvet', backD: 0.15, pillows: 2 }),
  'mid-century-sofa': sofas([2, 0.83, 0.85], { arm: 'thin', armW: 0.075, armH: 0.6, backH: 0.77, seatH: 0.44, legs: 'taper', legH: 0.2, seats: 2, seatT: 0.13, backD: 0.13, finish: 'wool' }),
  'slipcover-sofa': sofas([2.13, 0.9, 0.96], { arm: 'roll', armW: 0.2, armH: 0.67, backH: 0.82, seatH: 0.47, legs: 'skirt', legH: 0.1, piped: true, finish: 'cotton' }),
  'chesterfield-sofa': { size: [2.23, 0.84, 0.92], build: chesterfield },
  'l-sectional': { size: [2.8, 0.91, 1.7], solid: () => [], build: sectional(false) },
  sectional: { size: [2.4, 0.76, 1.8], solid: () => [], build: sectional(false) },
  'modular-sectional': { size: [2.49, 0.87, 1.64], solid: () => [], build: sectional(true) },
  ...easyChairs, ...chairs, ...floorSeats,
};
