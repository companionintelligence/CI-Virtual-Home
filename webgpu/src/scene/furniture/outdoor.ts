import { type Vec2, type Vec3 } from '../geometry/MeshBuilder';
import type { Piece, PieceSet } from './kit';
import { car } from './parts/d/car';
import { bicycle, wheel } from './parts/d/cycle';
import { ash, flames, logs } from './parts/d/fire';
import { gardenChair, gardenSofa, lounger, parasol, parasolFoot, roundTable, slats, teak, weatherproof } from './parts/d/garden';
import { hammock, monkeyBars, sandbox, swingSet } from './parts/d/play';
import { blocked } from './parts/d/walls';
import { birdBath, hotTub, turtlePool } from './parts/d/water';
import { LOOSE, RAD, TAU, add, around, bar, between, blend, disc, leg, limb, loft, mirror, pick, ring, roundedRect, spread, varied } from './parts/d/shapes';

function gardenBench(p: Piece): void {
  const { b, w, h, d } = p, wood = p.paint(teak(p)), a = w / 2, c = d / 2, y = h;
  slats(p, wood, [-a, y - 0.045, -c], [a, y, c], 'x', 0.115, 0.009, 0.005);
  mirror((s) => {
    const x = s * (a - 0.24);
    b.box(wood, [x - 0.04, 0, -c + 0.035], [x + 0.04, y - 0.047, c - 0.035], { bevel: 0.006, upright: true }); b.box(wood, [x - 0.052, 0, -c + 0.02], [x + 0.052, 0.035, c - 0.02], { bevel: 0.004, ...LOOSE });
    for (const z of [-c + 0.12, c - 0.12]) b.cylinder(p.paint({ finish: 'brushedSteel' }), [x, y - 0.001, z], [x, y + 0.0012, z], 0.008, { segments: 7 });
  });
  b.box(wood, [-a + 0.2, y - 0.17, -0.02], [a - 0.2, y - 0.075, 0.02], { bevel: 0.004, bake: false });
}

function patioSet(p: Piece): void {
  const wood = p.paint(teak(p)), r = p.item.r ?? 0.55, cloth = weatherproof(p, p.palette.fabric2.color), { b } = p;
  roundTable(p, wood, r, 0.74);
  // The chairs stand drawn out, or pushed in as far as a railing behind them asks for.
  const seat = box(0, -0.025, 0.5, 0.55, 0.86);
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU + 0.02 * i;
    [0.27, 0.17, 0.07, -0.03].some((out) => { let free = false; b.place(around(a, r + out, 0), a * RAD + 180 + (i === 1 ? 9 : i === 3 ? -5 : 0), () => { free = !blocked(p, seat); if (free) { gardenChair(p, wood, cloth); b.collider(seat.min, seat.max); } }); return free; });
  }
  // A jug and glasses left on a tray.
  const glass = p.paint({ finish: 'gloss', color: '#e6f0ee' }, 'glass'), lemonade = p.paint({ finish: 'gloss', color: '#e6c766' });
  b.place([0, 0.74, 0], 20, () => {
    b.lathe(p.paint({ finish: 'ceramic', color: '#e9e4d8' }), [0, 0, 0], [[0.165, 0], [0.18, 0.012], [0.176, 0.015], [0.16, 0.005], [0, 0.005]], 28, 40);
    b.lathe(lemonade, [-0.03, 0.007, 0], [[0.046, 0], [0.052, 0.06], [0.05, 0.1], [0, 0.1]], 16, 40); b.lathe(glass, [-0.03, 0.006, 0], [[0.05, 0], [0.057, 0.06], [0.048, 0.14], [0.052, 0.18]], 18); b.tube(glass, [[0.026, 0.15, 0], [0.066, 0.145, 0], [0.066, 0.08, 0], [0.03, 0.06, 0]], 0.005, { segments: 6, smooth: 3 });
    for (const [x, z] of [[0.09, 0.06], [0.08, -0.075]] as const) { b.lathe(glass, [x, 0.006, z], [[0.028, 0], [0.034, 0.1]], 14); b.lathe(lemonade, [x, 0.008, z], [[0.026, 0], [0.03, 0.055], [0, 0.055]], 12, 40); }
  });
}

function outdoorTable(p: Piece): void {
  const { b, w, h, d } = p, color = p.item.color, white = color === '#ecebe6', wood = p.paint(teak(p)), frame = p.paint(white ? { finish: 'aluminium', color: '#e9e8e3' } : p.palette.metal), a = w / 2, c = d / 2;
  slats(p, wood, [-a, h - 0.024, -c], [a, h, c], 'x', 0.092, 0.012, 0.003);
  mirror((s) => { for (const z of [1, -1]) { b.box(frame, [s * (a - 0.07) - 0.0225, 0.008, z * (c - 0.07) - 0.0225], [s * (a - 0.07) + 0.0225, h - 0.024, z * (c - 0.07) + 0.0225], { bevel: 0.003, upright: true }); b.cylinder(p.paint({ finish: 'rubber', color: '#1f1f1f' }), [s * (a - 0.07), 0, z * (c - 0.07)], [s * (a - 0.07), 0.008, z * (c - 0.07)], 0.018, { segments: 8 }); } b.box(frame, [s * (a - 0.07) - 0.0125, h - 0.069, -c + 0.092], [s * (a - 0.07) + 0.0125, h - 0.024, c - 0.092], { bevel: 0.002, ...LOOSE }); b.box(frame, [-a + 0.092, h - 0.069, s * (c - 0.07) - 0.0125], [a - 0.092, h - 0.024, s * (c - 0.07) + 0.0125], { bevel: 0.002, ...LOOSE }); });
  if (w > 1.8) b.box(frame, [-0.02, h - 0.06, -c + 0.082], [0.02, h - 0.024, c - 0.082], LOOSE);
}

function outdoorSofa(p: Piece): void {
  const { w, d, palette } = p, cloth = weatherproof(p, p.item.color), accents = [p.paint({ finish: 'canvas', color: palette.accent }), p.paint({ finish: 'canvas', color: palette.fabric2.color ?? '#b7a58c' })];
  gardenSofa(p, p.paint({ finish: 'whiteOak', color: blend(palette.wood.color ?? '#9c6b43', '#b8895a', 0.6) }), { w, d, cloth, accents: w < 1.3 ? accents.slice(0, 1) : accents });
}

function loungerSet(p: Piece): void {
  const { b, palette } = p, wood = p.paint({ ...teak(p), color: blend(palette.wood.color ?? '#9c6b43', '#b8895a', 0.6) }), cloth = weatherproof(p, p.item.color ?? '#ece6da'), accent = p.paint({ finish: 'canvas', color: palette.accent });
  for (const s of [-1, 1]) b.place([s * 0.675, 0, 0], s * -2, () => lounger(p, wood, { w: 0.68, seat: 0.29, rise: s > 0 ? 0.62 : 0.5, cloth, accent }));
  // Between them a small table with a drink and a rolled towel.
  roundTable(p, wood, 0.2, 0.42);
  const glass = p.paint({ finish: 'gloss', color: '#e6f0ee' }, 'glass'); b.lathe(glass, [0.06, 0.42, 0.04], [[0.03, 0], [0.037, 0.12]], 16); b.lathe(p.paint({ finish: 'gloss', color: '#d9a04a' }), [0.06, 0.423, 0.04], [[0.028, 0], [0.034, 0.075], [0, 0.075]], 14, 40);
  const towel = p.paint({ finish: 'wool', color: blend(palette.accent, '#ffffff', 0.55) });
  b.place([0.675, 0.372, 0.62], 4, () => { b.cylinder(towel, [-0.19, 0.055, 0], [0.19, 0.055, 0], 0.055, { segments: 14, bevel: 0.012 }); b.cylinder(towel, [-0.193, 0.055, 0], [0.193, 0.055, 0], 0.03, { segments: 10 }); });
}

function pairOfLoungers(p: Piece): void {
  const wood = p.paint(teak(p)), cloth = weatherproof(p, '#ece6da'), accent = p.paint({ finish: 'canvas', color: p.palette.accent });
  for (const s of [-1, 1]) p.b.place([s * 0.6, 0, 0], s * 3, () => lounger(p, wood, { w: 0.68, seat: 0.29, rise: s > 0 ? 0.45 : 0.6, cloth, accent, wheels: true }));
}
/** Low enough to stand on a pool's ledge. */
function sunLounger(p: Piece): void { lounger(p, p.paint(p.item.color ? teak(p) : { ...teak(p), color: '#c9b08c' }), { w: p.w, l: p.d, seat: 0.17, rise: 0.36, cloth: weatherproof(p, '#eeeae0'), accent: p.paint({ finish: 'canvas', color: p.palette.accent }) }); }

function umbrellaTable(p: Piece): void {
  const wood = p.paint(teak({ ...p, item: {} } as Piece)), cloth = p.paint({ finish: 'canvas', color: p.item.color ?? p.palette.accent }, 'thin'), r = p.w / 2;
  roundTable(p, wood, 0.5, 0.74); parasolFoot(p); parasol(p, cloth, { r, rim: 2.06, apex: 2.42, foot: 0.07 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; p.b.place(around(a, 0.78, 0), a * RAD + 180, () => stool(p)); }
}
function stool(p: Piece): void {
  const { b } = p, wood = p.paint(teak({ ...p, item: {} } as Piece));
  for (const x of [1, -1]) for (const z of [1, -1]) leg(b, wood, [x * 0.17, 0, z * 0.15], [x * 0.135, 0.43, z * 0.12], 0.034, 0.034);
  for (const z of [1, -1]) bar(b, wood, [-0.155, 0.17, z * 0.137], [0.155, 0.17, z * 0.137], 0.016, 0.03); mirror((s) => bar(b, wood, [s * 0.155, 0.21, -0.135], [s * 0.155, 0.21, 0.135], 0.016, 0.03));
  slats(p, wood, [-0.185, 0.43, -0.16], [0.185, 0.45, 0.16], 'x', 0.056, 0.01);
}

function picnicTable(p: Piece): void {
  const { b, w } = p, wood = p.paint(teak(p)), a = w / 2, y = 0.76, bolt = p.paint({ finish: 'brushedSteel' });
  slats(p, wood, [-a, y - 0.038, -0.365], [a, y, 0.365], 'x', 0.138, 0.01, 0.005);
  for (const z of [1, -1]) slats(p, wood, [-a, 0.432, z * 0.56 - 0.138], [a, 0.47, z * 0.56 + 0.138], 'x', 0.133, 0.01, 0.005);
  mirror((s) => {
    const x = s * (a - 0.3);
    for (const z of [1, -1]) { leg(b, wood, [x + z * 0.021, 0, z * 0.62], [x + z * 0.021, y - 0.038, -z * 0.17], 0.04, 0.09, { soft: 0.005 }); b.cylinder(bolt, [x - 0.05, 0.405, z * 0.3], [x + 0.05, 0.405, z * 0.3], 0.007, { segments: 6 }); }
    b.box(wood, [x - 0.066, 0.392, -0.69], [x - 0.026, 0.43, 0.69], { bevel: 0.005 }); b.box(wood, [x - 0.066, y - 0.128, -0.35], [x - 0.026, y - 0.038, 0.35], { bevel: 0.005 });
    bar(b, wood, [x - s * 0.045, 0.43, 0], [s * 0.16, y - 0.045, 0], 0.09, 0.036, { bevel: 0.004 });
  });
}

function fireBowl(p: Piece): void {
  const { b, w, h } = p, r = w / 2, rim = 0.47 * h / 0.78, iron = p.paint({ finish: 'steel', color: p.item.color ?? '#4a3d35' }), deep = r * 0.52;
  b.lathe(iron, [0, rim - deep, 0], [[0, 0], [r * 0.32, deep * 0.07], [r * 0.62, deep * 0.3], [r * 0.86, deep * 0.66], [r * 0.97, deep * 0.96], [r, deep * 0.985], [r, deep], [r * 0.955, deep], [r * 0.83, deep * 0.68], [r * 0.6, deep * 0.36], [r * 0.3, deep * 0.14], [0, deep * 0.08]], 36, 50);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.35; b.tube(iron, [around(a, r * 0.9, rim - deep * 0.34), around(a, r * 0.88, rim - deep * 0.7), around(a, r * 0.76, rim * 0.4), around(a, r * 0.72, 0.04), around(a, r * 0.75, 0.016), around(a, r * 0.84, 0.0135)], 0.013, { segments: 8 }); }
  b.tube(iron, ring([0, rim * 0.3, 0], r * 0.76, [1, 0, 0], [0, 0, 1], 28), 0.008, { segments: 6, closed: true });
  // Drop rings at the sides to carry it by.
  mirror((s) => { b.box(iron, [s * (r - 0.012) - 0.014, rim - 0.034, -0.015], [s * (r - 0.012) + 0.014, rim - 0.016, 0.015], { bevel: 0.004, ...LOOSE }); b.tube(iron, ring([s * (r + 0.001), rim - 0.062, 0], 0.037, [0, 0, 1], [s * 0.12, 0.993, 0], 14), 0.0055, { segments: 6, closed: true }); });
  ash(p, [0, rim - deep * 0.42, 0], r * 0.72); logs(p, [0, rim - deep * 0.36, 0], r * 0.44, 6, 0.85); flames(p, [0, rim - deep * 0.3, 0], r * 0.95, h - rim + deep * 0.3); p.lamp([0, rim + 0.16, 0], 900);
}

function firepit(p: Piece): void {
  const { b, palette } = p, r = p.item.r ?? 2, slab = p.paint({ finish: 'flagstone' }), rock = p.paint({ finish: 'fieldstone', color: p.item.color ?? '#a39a8c' }), caps = [0, 1, 2].map(() => p.paint({ finish: 'concrete', color: varied(p, p.item.color ?? '#b3aa9b', 0.09) })), k = 0.72;
  b.prism(slab, ring([0, 0, 0], r, [1, 0, 0], [0, 0, 1], 48).map(([x, , z]): Vec2 => [x, z]), 0, 0.04);
  b.lathe(rock, [0, 0.04, 0], [[k - 0.01, 0], [k - 0.02, 0.24]], 32); b.lathe(p.paint({ finish: 'steel', color: '#3a332e' }), [0, 0.04, 0], [[k - 0.2, 0.3], [k - 0.2, 0.06]], 32);
  // Cap stones, each its own length.
  let a = 0; while (a < TAU - 0.25) { const end = TAU - a < 0.75 ? TAU : a + between(p, 0.36, 0.52), at = (q: number, t: number): Vec2 => [Math.sin(t) * q, Math.cos(t) * q], s = a + 0.008, e = end - 0.008, m = (s + e) / 2; b.prism(pick(p, caps), [at(k - 0.22, s), at(k + 0.03, s), at(k + 0.035, m), at(k + 0.03, e), at(k - 0.22, e), at(k - 0.215, m)], 0.28, 0.35 + between(p, -0.004, 0.004)); a = end; }
  b.occluder([-k * 0.7, 0, -k * 0.7], [k * 0.7, 0.34, k * 0.7]);
  ash(p, [0, 0.12, 0], k - 0.2); logs(p, [0, 0.16, 0], 0.3, 7, 0.9); flames(p, [0, 0.18, 0], 0.66, 0.72, 4); p.lamp([0, 0.55, 0], 1400);
  const wood = p.paint(teak({ ...p, item: {} } as Piece)), cloth = weatherproof(p, palette.fabric2.color);
  for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4 * TAU; b.place(add(around(t, r * 0.72, 0), [0, 0.04, 0]), t * RAD + 180 + between(p, -7, 7), () => lowChair(p, wood, cloth)); }
}
/** A wide reclining chair of boards. */
function lowChair(p: Piece, wood: ReturnType<Piece['paint']>, cloth: ReturnType<Piece['paint']>): void {
  const { b } = p;
  mirror((s) => { bar(b, wood, [s * 0.27, 0.36, 0.3], [s * 0.27, 0.08, -0.46], 0.024, 0.11, { bevel: 0.004 }); leg(b, wood, [s * 0.305, 0, 0.3], [s * 0.305, 0.53, 0.3], 0.028, 0.09); bar(b, wood, [s * 0.305, 0.542, 0.37], [s * 0.305, 0.535, -0.4], 0.115, 0.022, { bevel: 0.006 }); bar(b, wood, [s * 0.305, 0.3, -0.36], [s * 0.305, 0.53, -0.38], 0.028, 0.07, { bevel: 0.004 }); });
  for (let i = 0; i < 6; i++) { const t = i / 5; bar(b, wood, [-0.29, 0.408 - t * 0.17, 0.31 - t * 0.46], [0.29, 0.408 - t * 0.17, 0.31 - t * 0.46], 0.02, 0.078, { bevel: 0.004 }); }
  b.place([0, 0.23, -0.17], 0, () => { for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.092, long = 0.7 - 0.03 * Math.pow(Math.abs(i - 2.5), 1.6); leg(b, wood, [x, 0, 0], [x, long, 0], 0.08, 0.018, { caps: true }); } bar(b, wood, [-0.29, 0.31, -0.018], [0.29, 0.31, -0.018], 0.02, 0.07); bar(b, wood, [-0.26, 0.55, -0.018], [0.26, 0.55, -0.018], 0.02, 0.05); b.place([0, 0.12, 0.012], 0, () => limb(b, cloth, [{ at: [0, 0.05, 0.05], wide: 0.16, deep: 0.028 }, { at: [0, 0.17, 0.06], wide: 0.19, deep: 0.055 }, { at: [0, 0.29, 0.045], wide: 0.16, deep: 0.028 }], { segments: 14, square: 0.6, dome: 0.4 })); }, { pitch: -24 });
}

function bbqGrill(p: Piece): void {
  const { b, h } = p, enamel = p.paint({ finish: 'gloss', color: p.item.color ?? '#26292c' }), steel = p.paint({ finish: 'brushedSteel' }), black = p.paint({ finish: 'blackMetal' }), k = h / 1.05, y0 = 0.6 * k, y1 = 0.87 * k, wood = p.paint({ finish: 'whiteOak', color: '#a87b4e' });
  // Cart: legs, a lower shelf, doors and wheels on the left.
  mirror((s) => { for (const z of [0.2, -0.2]) b.box(black, [s * 0.32 - 0.018, s < 0 ? 0.1 : 0.03, z - 0.018], [s * 0.32 + 0.018, y0 + 0.02, z + 0.018], { bevel: 0.003, upright: true, bake: false }); if (s > 0) for (const z of [0.2, -0.2]) b.cylinder(p.paint({ finish: 'rubber', color: '#1c1c1c' }), [0.32, 0, z], [0.32, 0.03, z], 0.022, { segments: 9 }); });
  b.box(black, [-0.34, 0.16, -0.22], [0.34, 0.185, 0.22], { bevel: 0.004 });
  for (const s of [-1, 1]) { b.box(enamel, [s > 0 ? 0.004 : -0.3, 0.2, 0.204], [s > 0 ? 0.3 : -0.004, y0 - 0.03, 0.222], { bevel: 0.004, bake: false }); b.tube(steel, [[s * 0.03, 0.34, 0.222], [s * 0.03, 0.345, 0.246], [s * 0.03, 0.49, 0.246], [s * 0.03, 0.495, 0.222]], 0.0055, { segments: 7 }); b.box(black, [s > 0 ? 0.305 : -0.312, 0.19, -0.2], [s > 0 ? 0.312 : -0.305, y0 - 0.02, 0.2], LOOSE); }
  for (const z of [0.2, -0.2]) b.place([-0.352, 0.09, z], 0, () => { b.lathe(p.paint({ finish: 'rubber', color: '#232323' }), [0, -0.016, 0], [[0.064, 0], [0.084, 0], [0.09, 0.007], [0.09, 0.025], [0.084, 0.032], [0.064, 0.032]], 22, 45); b.lathe(steel, [0, -0.012, 0], [[0, 0], [0.062, 0], [0.066, 0.004], [0.066, 0.02], [0.05, 0.024], [0, 0.026]], 20, 45); }, { roll: 90 });
  b.box(black, [-0.302, 0.19, -0.212], [0.302, y0 - 0.02, -0.204], { bevel: 0.002, ...LOOSE }); for (const y of [0.3, 0.42]) b.box(black, [-0.24, y, -0.216], [0.24, y + 0.03, -0.212], { bevel: 0.0015, ...LOOSE });
  // Fire box with its control panel, and the hood raised on a rounded front.
  b.box(black, [-0.35, y0, -0.25], [0.35, y1, 0.235], { bevel: 0.01 }); b.box(steel, [-0.345, y0 + 0.02, 0.235], [0.345, y0 + 0.135, 0.262], { bevel: 0.006, bake: false });
  const hood = (z: number): number => y1 + (h - y1) * Math.min(1, Math.sin(Math.min(1, (0.262 - z) / 0.24) * Math.PI / 2)), line = [0.262, 0.255, 0.235, 0.2, 0.15, 0.09, 0.02, -0.08, -0.18, -0.235, -0.25].map((z): Vec2 => [z, z < -0.2 ? h - Math.pow(-0.2 - z, 1.3) * 0.7 : hood(z)]);
  b.grid(enamel, 1, line.length - 1, (u, v) => { const [z, y] = line[Math.round(v * (line.length - 1))]!; return [(u - 0.5) * 0.7, y, z]; });
  mirror((s) => b.polygon(enamel, (s > 0 ? [[-0.25, y1], ...[...line].reverse(), [0.262, y1]] as Vec2[] : [[0.262, y1], ...line, [-0.25, y1]] as Vec2[]).filter((q, i, all) => i === 0 || Math.hypot(q[0] - all[i - 1]![0], q[1] - all[i - 1]![1]) > 1e-4).map(([z, y]): Vec3 => [s * 0.35, y, z]), { bake: false }));
  b.polygon(enamel, [[0.35, y1, -0.25], [-0.35, y1, -0.25], [-0.35, line.at(-1)![1], -0.25], [0.35, line.at(-1)![1], -0.25]], { bake: false }); b.box(steel, [-0.352, y1 - 0.006, -0.252], [0.352, y1 + 0.006, 0.265], { bevel: 0.002, ...LOOSE });
  b.cylinder(steel, [-0.28, y1 + 0.05, 0.3], [0.28, y1 + 0.05, 0.3], 0.011, { segments: 10 }); for (const x of [-0.23, 0.23]) b.cylinder(steel, [x, y1 + 0.047, 0.25], [x, y1 + 0.05, 0.297], 0.008, { segments: 8, bevel: 0 });
  b.place([0, y1 + 0.115, 0.168], 0, () => { b.lathe(steel, [0, -0.01, 0], [[0.034, 0], [0.036, 0.012], [0.032, 0.016]], 16, 40); disc(b, p.paint({ finish: 'gloss', color: '#f1efe8' }), [0, 0.0045, 0], 0.032, 0.001, 16); b.box(p.paint({ finish: 'gloss', color: '#b3261d' }), [-0.0012, 0.006, -0.024], [0.0012, 0.0075, 0.004], LOOSE); }, { pitch: 42 });
  for (const x of [-0.2, 0, 0.2]) b.place([x, y0 + 0.078, 0.262], 0, () => { b.lathe(steel, [0, 0, 0], [[0.03, 0], [0.03, 0.004], [0.026, 0.006]], 16, 40); b.lathe(black, [0, 0.004, 0], [[0.022, 0], [0.02, 0.022], [0.018, 0.025], [0, 0.026]], 14, 45); b.box(steel, [-0.0015, 0.0295, -0.017], [0.0015, 0.031, -0.004], LOOSE); }, { pitch: 90 });
  // Side shelves with a rail for tools, and what the cook left there.
  mirror((s) => { b.box(steel, [s > 0 ? 0.354 : -0.55, y1 - 0.012, -0.215], [s > 0 ? 0.55 : -0.354, y1 + 0.012, 0.215], { bevel: 0.006 }); b.box(black, [s * 0.44 - 0.09, y1 - 0.05, -0.17], [s * 0.44 + 0.09, y1 - 0.012, -0.15], LOOSE); });
  b.tube(steel, [[-0.51, y1 - 0.02, 0.214], [-0.51, y1 - 0.02, 0.24], [-0.39, y1 - 0.02, 0.24], [-0.39, y1 - 0.02, 0.214]], 0.004, { segments: 6 });
  for (const [i, x] of [-0.485, -0.45, -0.415].entries()) { b.box(wood, [x - 0.009, y1 - 0.15, 0.232], [x + 0.009, y1 - 0.03, 0.246], { bevel: 0.004, ...LOOSE }); b.box(steel, [x - 0.004, y1 - 0.27, 0.237], [x + 0.004, y1 - 0.15, 0.241], LOOSE); if (i === 0) b.box(steel, [x - 0.03, y1 - 0.37, 0.2375], [x + 0.03, y1 - 0.265, 0.2405], { bevel: 0.001, ...LOOSE }); if (i === 1) for (const q of [-0.01, 0.01]) b.box(steel, [x + q - 0.002, y1 - 0.35, 0.237], [x + q + 0.002, y1 - 0.265, 0.241], LOOSE); if (i === 2) b.box(wood, [x - 0.018, y1 - 0.34, 0.23], [x + 0.018, y1 - 0.268, 0.244], { bevel: 0.004, ...LOOSE }); }
  b.box(wood, [0.375, y1 + 0.012, -0.12], [0.535, y1 + 0.03, 0.14], { bevel: 0.004, bake: false }); b.lathe(p.paint({ finish: 'gloss', color: '#8f2f22' }), [0.405, y1 + 0.012, -0.165], [[0.022, 0], [0.024, 0.004], [0.024, 0.09], [0.012, 0.115], [0.011, 0.14], [0, 0.142]], 12, 45);
}

function wheelbarrow(p: Piece): void {
  const { b } = p, tray = p.paint({ finish: 'gloss', color: p.item.color ?? p.palette.accent }), steel = p.paint({ finish: 'gloss', color: '#2d3033' }), wood = p.paint({ finish: 'whiteOak', color: '#a87b4e' }), section = (w0: number, z0: number, z1: number, y: number, inset = 0): Vec3[] => roundedRect(w0 - inset * 2, z1 - z0 - inset * 2, 0.07, 3).map(([x, z]): Vec3 => [x, y, z + (z0 + z1) / 2]);
  wheel(p, [0, 0.185, 0.47], 0.185, { spokes: 0, tyre: 0.036, rim: tray, wide: 0.075, sides: '#262626' }); b.place([0, 0.185, 0.47], 0, () => b.lathe(tray, [0, -0.02, 0], [[0.02, 0], [0.12, 0.01], [0.12, 0.03], [0.02, 0.04]], 20, 30), { roll: 90 });
  mirror((s) => {
    b.tube(steel, [[s * 0.085, 0.185, 0.47], [s * 0.15, 0.27, 0.27], [s * 0.21, 0.315, -0.12], [s * 0.255, 0.45, -0.42], [s * 0.27, 0.545, -0.6]], 0.0155, { segments: 9, smooth: 3 }); b.cylinder(p.paint({ finish: 'rubber', color: '#b8402f' }), [s * 0.268, 0.53, -0.572], [s * 0.274, 0.582, -0.672], 0.02, { segments: 10 });
    b.tube(steel, [[s * 0.21, 0.33, -0.1], [s * 0.232, 0.05, -0.198], [s * 0.234, 0.022, -0.216], [s * 0.235, 0.013, -0.24], [s * 0.235, 0.013, -0.305], [s * 0.235, 0.024, -0.33], [s * 0.234, 0.05, -0.338], [s * 0.232, 0.41, -0.35]], 0.0125, { segments: 8 }); bar(b, steel, [s * 0.1, 0.2, 0.44], [s * 0.16, 0.36, 0.31], 0.02, 0.006);
  });
  bar(b, steel, [-0.228, 0.12, -0.1735], [0.228, 0.12, -0.1735], 0.024, 0.006); for (const z of [0.12, -0.14]) b.box(wood, [-0.2, 0.317, z - 0.03], [0.2, 0.338, z + 0.03], { bevel: 0.004, ...LOOSE });
  // A deep pressed tray: outside, rolled rim, inside.
  loft(b, tray, [section(0.34, -0.24, 0.14, 0.34), section(0.42, -0.31, 0.24, 0.4), section(0.6, -0.42, 0.42, 0.6)], { start: true, crease: 50 }); loft(b, tray, [section(0.6, -0.42, 0.42, 0.6, 0.004), section(0.42, -0.31, 0.24, 0.402, 0.004), section(0.34, -0.24, 0.14, 0.344, 0.004)].map((s) => [...s]), { crease: 50 }); b.tube(tray, section(0.605, -0.4225, 0.4225, 0.603), 0.0085, { segments: 7, closed: true });
  const soil = p.paint({ finish: 'soil' }), fill = section(0.5, -0.365, 0.335, 0.505, 0.004); b.mesh(soil, [...fill, [0.03, 0.61, 0.0], ...fill.map(([x, , z]): Vec3 => [x * 0.55 + 0.02, 0.585 + 0.012 * Math.sin(x * 31 + z * 17), z * 0.55])], fill.flatMap((_, i): [number, number, number][] => { const n = fill.length, j = (i + 1) % n; return [[i, j, n + 1 + j], [i, n + 1 + j, n + 1 + i], [n + 1 + i, n + 1 + j, n]]; }), 70);
  b.along([0.16, 0.56, -0.22], [-0.12, 0.66, 0.42], (l) => { b.cylinder(wood, [0, 0.05, 0], [0, l, 0], 0.014, { segments: 8 }); });
}

function mailbox(p: Piece): void {
  const { b } = p, wood = p.paint({ finish: 'whiteOak', color: blend(p.palette.wood.color ?? '#8a6a4a', '#a8855c', 0.5) }), color = p.item.color ?? p.palette.cabinet.color ?? '#55626a', tin = p.paint({ finish: 'gloss', color }), door = p.paint({ finish: 'gloss', color: blend(color, '#000000', 0.25) }), brass = p.paint({ finish: 'brass' }), y = 1.05;
  b.box(wood, [-0.045, 0, -0.045], [0.045, y - 0.02, 0.045], { bevel: 0.007, upright: true }); b.box(wood, [-0.06, y - 0.02, -0.19], [0.06, y, 0.19], { bevel: 0.005, bake: false }); bar(b, wood, [0, y - 0.2, 0.05], [0, y - 0.03, 0.17], 0.04, 0.04); b.lathe(p.paint({ finish: 'gravel', color: '#8d867b' }), [0, 0, 0], [[0.13, 0], [0.1, 0.018], [0.05, 0.026]], 12, 70);
  // Tunnel-shaped box: straight sides under a half-round roof.
  const half = 0.095, side = 0.12, arch = (k: number, dz: number): Vec3[] => [[-half * k, 0, dz], ...Array.from({ length: 13 }, (_, i): Vec3 => { const a = Math.PI - i / 12 * Math.PI; return [Math.cos(a) * half * k, side + Math.sin(a) * half * k, dz]; }), [half * k, 0, dz]];
  b.place([0, y, 0], 0, () => {
    const back = arch(1, -0.24), n = back.length; b.grid(tin, n - 1, 1, (u, v) => { const o = back[Math.round(u * (n - 1))]!; return [o[0], o[1], 0.235 - 0.475 * v]; }, {}); b.quad(tin, [-half, 0, -0.24], [2 * half, 0, 0], [0, 0, 0.475], { bake: false });
    b.polygon(tin, back, { bake: false }); b.tube(tin, arch(1.02, 0.232), 0.0045, { segments: 6 });
    const front = arch(1.0, 0.243); b.polygon(door, [...front].reverse(), { bake: false }); b.grid(door, n - 1, 1, (u, v) => { const o = front[Math.round(u * (n - 1))]!; return [o[0], o[1], 0.243 - 0.012 * v]; });
    b.tube(brass, [[-0.022, 0.172, 0.243], [-0.02, 0.172, 0.262], [0.02, 0.172, 0.262], [0.022, 0.172, 0.243]], 0.004, { segments: 6 }); b.box(brass, [-0.045, 0.07, 0.243], [0.045, 0.115, 0.246], { bevel: 0.001, ...LOOSE });
    const red = p.paint({ finish: 'gloss', color: '#b3261d' }); b.cylinder(brass, [half, 0.1, 0.06], [half + 0.012, 0.1, 0.06], 0.009, { segments: 8 }); b.box(red, [half + 0.006, 0.095, 0.05], [half + 0.01, 0.25, 0.07], { bevel: 0.001, ...LOOSE }); b.box(red, [half + 0.006, 0.2, 0.0], [half + 0.01, 0.25, 0.05], { bevel: 0.001, ...LOOSE });
  });
}

function streetLamp(p: Piece): void {
  const { b, h } = p, iron = p.paint({ finish: 'gloss', color: p.item.color ?? '#1f2624' }), glass = p.paint({ finish: 'gloss', color: '#f3ead6' }, 'frosted'), top = h - 0.62;
  b.lathe(iron, [0, 0, 0], [[0.17, 0], [0.175, 0.02], [0.16, 0.05], [0.13, 0.08], [0.12, 0.42], [0.1, 0.5], [0.075, 0.56], [0.07, 0.62], [0.085, 0.66], [0.06, 0.7], [0.05, 0.8], [0.04, top - 0.2], [0.05, top - 0.17], [0.05, top - 0.14], [0.038, top - 0.1], [0.036, top - 0.02], [0.07, top], [0, top]], 20, 45);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; bar(b, iron, around(a, 0.122, 0.09), around(a, 0.112, 0.42), 0.016, 0.012, { bevel: 0.003 }); }
  mirror((s) => { b.cylinder(iron, [s * 0.02, top - 0.32, 0], [s * 0.24, top - 0.32, 0], 0.012, { segments: 8 }); b.ellipsoid(iron, [s * 0.25, top - 0.32, 0], [0.02, 0.02, 0.02], { segments: 9 }); });
  // Four panes between tapering bars, a hood and a finial.
  const at = (i: number, r: number, y: number): Vec3 => around((i + 0.5) / 4 * TAU, r, y);
  b.box(iron, [-0.1, top, -0.1], [0.1, top + 0.02, 0.1], { bevel: 0.004, ...LOOSE });
  for (let i = 0; i < 4; i++) { bar(b, iron, at(i, 0.125, top + 0.02), at(i, 0.2, top + 0.4), 0.014, 0.014); b.polygon(glass, [at(i, 0.122, top + 0.022), at(i + 1, 0.122, top + 0.022), at(i + 1, 0.196, top + 0.398), at(i, 0.196, top + 0.398)], { bake: false }); bar(b, iron, at(i, 0.2, top + 0.4), at(i + 1, 0.2, top + 0.4), 0.018, 0.018); }
  const hood = (r: number, y: number): Vec3[] => [0, 1, 2, 3].map((i) => at(i, r, y)); loft(b, iron, [hood(0.235, top + 0.405), hood(0.13, top + 0.5), hood(0.06, top + 0.54)], { start: true, end: true, crease: 20 }); b.lathe(iron, [0, top + 0.54, 0], [[0.03, 0], [0.012, 0.02], [0.022, 0.045], [0.01, 0.07], [0, 0.08]], 12, 50);
  b.lathe(p.paint({ finish: 'wax', color: '#fff3d9' }, 'lens'), [0, top + 0.1, 0], [[0.012, 0], [0.034, 0.05], [0.03, 0.1], [0, 0.13]], 12, 60); b.cylinder(iron, [0, top + 0.02, 0], [0, top + 0.1, 0], 0.014, { segments: 8 }); p.lamp([0, top + 0.18, 0], 2200);
}

function wheelieBin(p: Piece): void {
  const { b, w, h, d } = p, body = p.paint({ finish: 'plastic', color: p.item.color ?? '#33403a' }), black = p.paint({ finish: 'rubber', color: '#1e1f1f' }), top = h - 0.09, at = (k: number, y: number, inset = 0): Vec3[] => roundedRect(w * k - inset * 2, (d - 0.08) * k - inset * 2, 0.05, 3).map(([x, z]): Vec3 => [x, y, z + 0.02 - (1 - k) * d * 0.28]);
  loft(b, body, [at(0.76, 0.035), at(0.78, 0.06), at(0.95, top - 0.05), at(0.95, top - 0.048, -0.012), at(0.95, top, -0.014), at(0.95, top, 0.004)], { start: true, crease: 35 });
  for (const x of [-0.11, 0, 0.11]) bar(b, body, [x, 0.14, d * 0.31], [x, top - 0.14, d * 0.425], 0.02, 0.012, { bevel: 0.004 });
  // Lid: domed, hinged at the back on a bar that is also the handle.
  loft(b, body, [at(0.99, top + 0.004), at(1.0, top + 0.012), at(1.0, top + 0.035), at(0.93, top + 0.056), at(0.6, top + 0.07)], { start: true, end: true, crease: 40 }); b.tube(body, [[-w * 0.4, top - 0.01, -d * 0.4], [-w * 0.4, top + 0.02, -d * 0.48], [w * 0.4, top + 0.02, -d * 0.48], [w * 0.4, top - 0.01, -d * 0.4]], 0.013, { segments: 8, smooth: 2 });
  mirror((s) => b.place([s * (w / 2 - 0.035), 0.1, -d * 0.31], 0, () => { b.lathe(black, [0, -0.022, 0], [[0.07, 0], [0.095, 0.002], [0.1, 0.01], [0.1, 0.034], [0.095, 0.042], [0.07, 0.044]], 20, 45); b.lathe(body, [0, -0.02, 0], [[0, 0], [0.072, 0], [0.072, 0.04], [0, 0.04]], 18, 30); }, { roll: 90 })); b.cylinder(p.paint({ finish: 'brushedSteel' }), [-w / 2 + 0.04, 0.1, -d * 0.31], [w / 2 - 0.04, 0.1, -d * 0.31], 0.009, { segments: 7, caps: false });
}

/** A round basin of cut stones and two bowls on a turned stem, with water that runs over every rim into the one below. */
function fountain(p: Piece): void {
  const { b, w } = p, r = w / 2, k = Math.min(1, r / 0.8), high = p.h / 1.51, y = (v: number): number => v * high, tone = blend(p.item.color ?? '#b8b2a7', '#a8977d', 0.4), cut = [0, 0.1, 0.2].map((t) => p.paint({ finish: 'concrete', color: blend(tone, '#6d6252', t) })), cast = cut[1]!, joint = p.paint({ finish: 'concrete', color: '#5d564c' }), wet = p.paint({ finish: 'gloss', color: blend(tone, '#4a453c', 0.55) });
  const water = p.paint({ finish: 'gloss', color: '#dcebea' }, 'glass'), white = p.paint({ finish: 'gloss', color: '#e6efee' }), rim = Math.max(0.05, 0.13 * k), n = Math.max(7, Math.round(r * TAU / 0.36));
  // Two courses of curved stones and a coping, each laid over the joints of the one below.
  const course = (inner: number, outer: number, y0: number, y1: number, shift: number): void => { for (let i = 0; i < n; i++) { const a0 = (i + shift) / n * TAU, a1 = a0 + TAU / n - 0.007 / r, arc = [0, 1 / 3, 2 / 3, 1].map((t) => a0 + (a1 - a0) * t), at = (a: number, q: number): Vec2 => [Math.sin(a) * q, Math.cos(a) * q]; b.prism(pick(p, cut), [...arc.map((a) => at(a, outer)), ...arc.reverse().map((a) => at(a, inner))], y0, y1, { bake: false }); } };
  b.lathe(joint, [0, 0, 0], [[r - 0.03, 0], [r - 0.03, 0.29]], 24, 45);
  course(r - rim, r - 0.016, 0, 0.142, 0); course(r - rim, r - 0.022, 0.148, 0.288, 0.5); course(r - rim - 0.012, r, 0.294, 0.35, 0.2);
  b.lathe(wet, [0, 0, 0], [[r - rim, 0.3], [r - rim, 0.07], [0, 0.07]], 28, 45); disc(b, water, [0, 0.292, 0], r - rim - 0.002, 0, 28);
  const r1 = 0.45 * k, r2 = 0.25 * k, bowl = (at: number, q: number, neck: number): void => { b.lathe(cast, [0, y(at), 0], [[neck, -0.17 * k], [neck * 1.5, -0.13 * k], [q * 0.5, -0.1 * k], [q * 0.86, -0.045 * k], [q, -0.014], [q, 0.006], [q * 0.97, 0.012]], 28, 45); b.lathe(wet, [0, y(at), 0], [[q * 0.97, 0.012], [q * 0.92, 0.002], [q * 0.8, -0.03 * k], [neck, -0.05 * k]], 28, 45); disc(b, water, [0, y(at) + 0.004, 0], q * 0.95, 0, 24); };
  b.lathe(cast, [0, 0.06, 0], [[0.2 * k, 0], [0.2 * k, 0.05], [0.13 * k, 0.1], [0.085 * k, 0.2], [0.075 * k, 0.32], [0.1 * k, y(0.52)], [0.07 * k, y(0.6)], [0.075 * k, y(0.89) - 0.06 - 0.15 * k]], 20, 60); bowl(0.89, r1, 0.075 * k);
  b.lathe(cast, [0, y(0.89) - 0.06 * k, 0], [[0.06 * k, 0], [0.07 * k, 0.06], [0.045 * k, 0.12], [0.05 * k, y(0.4) - 0.11 * k]], 16, 60); bowl(1.29, r2, 0.05 * k);
  // The jet, then a curtain in tongues over each rim, clear at its top and white where it breaks.
  const crest = y(1.29) + 0.22 * high; b.turning('still', [0, y(1.29), 0], [0, 1, 0], () => b.tube(white, [[0, y(1.29), 0], [0, crest - 0.05, 0], [0, crest, 0]], 0.012, { segments: 6, taper: (t) => 1 - 0.35 * t }));
  const curtain = (from: number, top: number, out: number, low: number, tongues: number, turn: number): void => {
    for (let i = 0; i < tongues; i++) {
      const a = turn + (i + between(p, -0.12, 0.12)) / tongues * TAU, half = Math.PI / tongues * between(p, 0.42, 0.78), at = (u: number, v: number): Vec3 => around(a + (u - 0.5) * 2 * half * (1 - 0.3 * v), from + (out - from) * v + 0.004 * Math.sin(u * 17 + i), top - (top - low) * v * v);
      b.grid(water, 3, 4, at);
      // The sheet tears into threads on its way, each from a height of its own, and they thin out toward the bottom.
      for (const u of [0.06, 0.35, 0.65, 0.94]) { const from = between(p, 0.3, 0.72), to = Math.min(1, from + between(p, 0.2, 0.5)), lean = between(p, -0.05, 0.05); b.tube(white, [from, (from + to) / 2, to].map((v) => at(u + lean * v, v)), between(p, 0.0018, 0.0034), { segments: 4, caps: false, taper: (t) => 0.2 + 3.2 * t * (1 - t) }); }
      // Foam where it lands: a few small patches, none of them round about the same point.
      b.turning('still', around(a, out, low), [0, 1, 0], () => { for (let j = 0; j < 3; j++) { const r = between(p, 0.013, 0.032) * k; b.lathe(white, around(a + between(p, -0.7, 0.7) * half, out + between(p, -0.035, 0.03), low + 0.001 + 0.0005 * j), [[r, 0], [r * 0.6, 0.005], [0, 0.003]], 7, 70); } });
    }
  };
  curtain(0.02, crest, r2 * 0.6, y(1.29) + 0.004, 4, 0.5); curtain(r2, y(1.29) + 0.01, r2 + 0.05, y(0.89) + 0.004, 6, 0); curtain(r1, y(0.89) + 0.01, Math.min(r1 + 0.07, r - rim - 0.03), 0.292, 8, 0.3);
  b.mark('jet', p.zone, [0, y(1.29) + 0.004, 0], 0.02 * k, crest - y(1.29)); b.mark('spray', p.zone, [0, y(1.29) + 0.004, 0], r2 * 0.6, crest - y(1.29)); b.mark('spray', p.zone, [0, y(0.89) + 0.004, 0], r2 + 0.05, y(0.4)); b.mark('spray', p.zone, [0, 0.292, 0], Math.min(r1 + 0.07, r - rim - 0.03), y(0.89) - 0.292);
}

const box = (x: number, z: number, w: number, d: number, h: number): { min: Vec3; max: Vec3 } => ({ min: [x - w / 2, 0, z - d / 2], max: [x + w / 2, h, z + d / 2] });
export const outdoor: PieceSet = {
  bicycle: { size: [0.58, 1.03, 1.77], build: bicycle }, car: { size: [1.8, 1.5, 4.4], build: car },
  // On a patio set `r` is the table's own radius; the chairs stand outside it.
  'patio-set': { size: [2.18, 0.87, 2.18], solid: ({ w }) => { const r = w > 2.1 ? 0.55 : w / 2; return [box(0, 0, 2 * r, 2 * r, 0.75)]; }, build: patioSet },
  'garden-bench': { size: [1.8, 0.48, 0.5], build: gardenBench }, 'outdoor-table': { size: [1.6, 0.74, 0.8], build: outdoorTable }, 'outdoor-sofa': { size: [1.9, 0.86, 0.85], build: outdoorSofa }, 'picnic-table': { size: [1.8, 0.76, 1.4], build: picnicTable },
  'sun-lounger': { size: [0.7, 0.48, 1.9], build: sunLounger }, 'lounger-set': { size: [2.05, 0.82, 1.9], build: loungerSet }, loungers: { size: [1.9, 0.82, 1.9], build: pairOfLoungers }, 'umbrella-table': { size: [2.2, 2.51, 2.2], solid: () => [box(0, 0, 1, 1, 0.75)], build: umbrellaTable },
  hammock: { size: [3.4, 1.5, 1], build: hammock }, 'swing-set': { size: [2.8, 2.25, 1.68], solid: ({ w }) => [1, -1].map((s) => box(s * (w / 2 - 0.1), 0, 0.2, 1.68, 2.2)), build: swingSet }, monkeybars: { size: [3.4, 2.28, 1.32], solid: ({ w, d }) => [1, -1].map((s) => box(s * (w / 2 - 0.1), 0, 0.16, d, 2.2)), build: monkeyBars }, sandbox: { size: [1.5, 0.37, 1.5], build: sandbox },
  'fire-bowl': { size: [0.9, 0.78, 0.9], build: fireBowl }, firepit: { size: [4, 0.95, 4], solid: ({ w }) => [box(0, 0, 1.5, 1.5, 0.36), ...spread(0, 3, 4).map((i) => { const [x, , z] = around((i + 0.5) / 4 * TAU, w * 0.36, 0); return box(x, z, 0.7, 0.7, 0.9); })], build: firepit }, 'bbq-grill': { size: [1.1, 1.05, 0.59], build: bbqGrill },
  'bird-bath': { size: [0.6, 0.94, 0.6], build: birdBath }, 'garden-fountain': { size: [1.6, 1.51, 1.6], build: fountain }, hottub: { size: [2.2, 0.8, 2.2], build: hotTub }, 'turtle-pool': { size: [8, 0.12, 6], solid: () => [], build: turtlePool },
  mailbox: { size: [0.22, 1.28, 0.52], build: mailbox }, wheelbarrow: { size: [0.6, 0.65, 1.36], build: wheelbarrow }, 'street-lamp': { size: [0.5, 3.4, 0.5], solid: () => [box(0, 0, 0.3, 0.3, 2.5)], build: streetLamp }, bin: { size: [0.58, 1.05, 0.72], build: wheelieBin },
};
