import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { outOfWall } from '../c/common';
import { leg, mirror, rod } from '../d/shapes';
import { frame } from '../o/boards';
import { ALLOY, BLACK, BRASS, IRON, LOOSE, PAPER, RUBBER, STEEL, painted, timber } from '../o/common';
import { eased, ink, papers, rolled, variant } from './boards2';
import { curled, leaf, pencil, pin } from './common';

const PALE = { finish: 'pine', color: '#dcc095' } as const, OAK = { finish: 'whiteOak', color: '#d3b88d' } as const;
const hang = (b: MeshBuilder, brush: Brush, x: number, y: number, z: number, w: number, h: number): void => b.quad(brush, [x, y, z], [w, 0, 0], [0, h, 0], { bake: false });

/** Runs `build` in the slope of an easel's front legs, y along them from the floor and z toward the viewer. */
const leaning = (b: MeshBuilder, foot: number, degrees: number, build: () => void): void => b.place([0, 0, foot], 0, build, { pitch: -degrees });

/** A studio easel: two splayed legs with a third hinged behind them, a bar across and a ledge at `shelf`. */
function easel(p: Piece, shelf: number, build: () => void): void {
  const { b } = p, wood = p.paint(timber(p, PALE)), brass = p.paint(BRASS), head = 1.33, z = (y: number): number => 0.195 - 0.195 * y / head, x = (y: number): number => 0.27 - 0.232 * y / head;
  mirror((s) => leg(b, wood, [s * 0.27, 0, 0.195], [s * 0.038, head, 0], 0.036, 0.02, { caps: true }));
  leg(b, wood, [0, 0, -0.215], [0, head - 0.05, z(head) - 0.03], 0.034, 0.02, { caps: true });
  leaning(b, 0.195, 8.34, () => {
    b.box(wood, [-x(0.27) - 0.012, 0.25, -0.023], [x(0.27) + 0.012, 0.285, -0.01], eased(b)); b.box(wood, [-0.05, head - 0.1, -0.024], [0.05, head - 0.055, -0.01], eased(b));
    b.box(wood, [-0.3, shelf - 0.022, 0.01], [0.3, shelf, 0.056], eased(b)); b.box(wood, [-0.3, shelf, 0.048], [0.3, shelf + 0.012, 0.056], eased(b, 0.002));
    mirror((s) => { b.cylinder(brass, [s * x(shelf - 0.05), shelf - 0.05, 0.01], [s * x(shelf - 0.05), shelf - 0.05, 0.02], 0.0085, { segments: 8, bevel: 0.002 }); b.cylinder(brass, [s * x(0.27), 0.268, 0.01], [s * x(0.27), 0.268, 0.0125], 0.0055, { segments: 6, bevel: 0 }); });
    build();
  });
  rod(b, brass, [-0.03, head - 0.075, -0.026], [0.03, head - 0.075, -0.026], 0.005); b.tube(brass, [[0, 0.27, z(0.27) - 0.02], [0, 0.225, -0.02], [0, 0.27, -0.177]], 0.0016, { segments: 5, smooth: 3, caps: false });
}

function threads(p: Piece): void {
  const { b } = p, w = 0.61, h = 0.47, y = 0.6;
  easel(p, y, () => b.place([0, y + h / 2 + 0.001, 0.012], 0, () => {
    b.box(p.paint({ finish: 'plywood', color: '#b99a6c' }), [-w / 2 + 0.004, -h / 2 + 0.004, 0.003], [w / 2 - 0.004, h / 2 - 0.004, 0.01], { ...LOOSE, skip: ['S'] }); hang(b, p.paint({ finish: 'cork' }), -w / 2 + 0.01, -h / 2 + 0.01, 0.01, w - 0.02, h - 0.02); frame(p, p.paint(timber(p, PALE)), w, h, 0.02, 0.018, 0);
    const card = (cx: number, cy: number, cw: number, ch: number, color: string, tilt: number): void => b.place([cx, cy, 0.0115], 0, () => outOfWall(b, [0, 0, 0], () => leaf(b, ink(p, 'note', cw / ch, '#f3efe3', 'paper', color), cw, ch, { rise: curled(0.007, tilt > 0 ? 1 : -1, -1, 0.35), columns: 2, rows: 4, back: p.paint(PAPER) })), { roll: tilt });
    const from: Vec3 = [-0.195, 0.05, 0.0165];
    card(-0.195, -0.015, 0.135, 0.175, '#4b4f55', 1.5);
    for (const [px, py, cx, cy, color, tilt] of [[-0.005, 0.15, 0.2, 0.14, '#c0402f', -2], [0.03, 0.005, 0.21, 0, '#3b8a55', 1.5], [-0.02, -0.14, 0.195, -0.142, '#2f63a0', -1]] as const) {
      card(cx, cy, 0.126, 0.094, color, tilt); const to: Vec3 = [cx - 0.036, cy + 0.028, 0.0165];
      b.tube(p.paint({ finish: 'cotton', color }), [from, [px, py + 0.0045, 0.0165], to], 0.0019, { segments: 5, caps: false });
      for (const [x, q] of [[px, py], [to[0], to[1]]] as const) pin(p, [x, q, 0.0115], color);
    }
    pin(p, [from[0], from[1], 0.0125], '#3b3e42');
  }));
}

function chart(p: Piece): void {
  const { b } = p, iron = p.paint(p.item.color ? painted(p.item.color) : IRON), rubber = p.paint(RUBBER), w = 0.54, h = 0.76, y = 0.43, x = (q: number): number => 0.262 - 0.232 * q / 1.3;
  // One rod bent over at the head makes both front legs.
  leaning(b, 0.195, 8.3, () => {
    b.tube(iron, [[-0.262, 0.008, 0], [-0.03, 1.29, 0], [-0.02, 1.318, 0], [0, 1.329, 0], [0.02, 1.318, 0], [0.03, 1.29, 0], [0.262, 0.008, 0]], 0.0065, { segments: 7 });
    b.tube(iron, [[-x(0.27), 0.27, 0], [0, 0.31, 0], [x(0.27), 0.27, 0]], 0.005, { segments: 6, smooth: 3, caps: false }); rod(b, iron, [-x(1.23), 1.23, 0], [x(1.23), 1.23, 0], 0.005);
    mirror((s) => b.tube(iron, [[s * x(y), y - 0.006, 0], [s * x(y), y - 0.006, 0.034], [s * x(y), y + 0.016, 0.04]], 0.005, { segments: 6 }));
    b.box(p.paint({ finish: 'paper', color: '#ddd3bd' }), [-w / 2, y, 0.008], [w / 2, y + h, 0.016], { ...eased(b, 0.0015), skip: ['S'] }); hang(b, ink(p, 'seating', w / h, '#f2e9d6'), -w / 2 + 0.0015, y + 0.0015, 0.016, w - 0.003, h - 0.003);
  });
  b.tube(iron, [[0, 0.008, -0.21], [0, 1.24, -0.004]], 0.006, { segments: 7 }); b.tube(iron, [[0, 0.3, 0.15], [0, 0.27, 0], [0, 0.3, -0.161]], 0.0015, { segments: 5, smooth: 2, caps: false });
  for (const [cx, cz] of [[-0.262, 0.194], [0.262, 0.194], [0, -0.211]] as const) b.cylinder(rubber, [cx, 0, cz], [cx, 0.024, cz], 0.011, { segments: 8, top: 0.009, bevel: 0.002 });
}

function wayfinder(p: Piece): void {
  const { b } = p, w = 0.46, base = p.item.color ?? '#2f4c53', y0 = 0.012, y1 = 1.342, t = 0.014, steel = p.paint(STEEL);
  b.box(steel, [-0.29, 0, -0.17], [0.29, 0.01, 0.17], { bevel: 0.002 });
  b.box(p.paint(painted(base)), [-w / 2, y0, -t], [w / 2, y1, t], { ...eased(b, 0.002), skip: ['S'] }); hang(b, ink(p, 'wayfinder', (w - 0.004) / (y1 - y0 - 0.004), base, 'paint'), -w / 2 + 0.002, y0 + 0.002, t, w - 0.004, y1 - y0 - 0.004);
  for (const s of [-1, 1]) for (const x of [-0.15, 0.15]) { b.box(steel, [x - 0.025, 0.01, s > 0 ? t : -t - 0.004], [x + 0.025, 0.055, s > 0 ? t + 0.004 : -t], LOOSE); b.box(steel, [x - 0.025, 0.01, s > 0 ? t : -t - 0.035], [x + 0.025, 0.014, s > 0 ? t + 0.035 : -t], LOOSE); b.cylinder(steel, [x, 0.036, s * (t + 0.004)], [x, 0.036, s * (t + 0.0065)], 0.006, { segments: 6, bevel: 0 }); }
  // A pin with a round head, stuck in at a slant.
  const at: Vec3 = [0.122, 0.6, t], head: Vec3 = [0.143, 0.646, t + 0.034], orange = p.paint({ finish: 'gloss', color: '#e5711f' });
  rod(b, steel, at, head, 0.0024, 6, false); b.ellipsoid(orange, head, [0.02, 0.02, 0.02], { segments: 16 }); b.along(at, head, (l) => b.lathe(orange, [0, l - 0.034, 0], [[0.0045, 0], [0.0062, 0.004], [0.009, 0.019]], 10));
}

function flipChart(p: Piece): void {
  const { b } = p, black = p.paint(p.item.color ? painted(p.item.color) : BLACK), w = 0.58, h = 0.82, y = 0.47, slope = 9;
  leaning(b, 0.2, slope, () => {
    b.box(p.paint(painted('#c9ccca')), [-0.3, y - 0.012, -0.012], [0.3, 1.335, 0], { ...eased(b), skip: ['S'] }); hang(b, p.paint(painted('#e6e7e3')), -0.297, y - 0.009, 0, 0.594, 0.875);
    b.box(p.paint(PAPER), [-w / 2, y + 0.018, 0], [w / 2, y + 0.018 + h, 0.007], { ...LOOSE, skip: ['N', 'S'] });
    outOfWall(b, [0, y + 0.018 + h / 2, 0.0072], () => leaf(b, ink(p, 'loop', w / h, '#f5f4ef'), w, h, { rise: curled(0.075, 1, -1, 0.74), columns: 6, rows: 8, back: p.paint({ finish: 'paper', color: '#e9e7df' }) }));
    b.box(black, [-0.303, 1.288, -0.016], [0.303, 1.328, 0.016], eased(b, 0.006)); for (const x of [-0.2, 0.2]) b.cylinder(black, [x, 1.308, 0.016], [x, 1.308, 0.034], 0.014, { segments: 10, bevel: b.quality > 0.7 ? 0.003 : 0 });
    b.box(black, [-0.22, 1.005, -0.042], [0.22, 1.05, -0.012], { ...eased(b), skip: ['S'] }); b.box(black, [-0.034, 1.18, -0.048], [0.034, 1.24, -0.012], { ...eased(b), skip: ['S'] });
    b.box(black, [-0.29, y - 0.03, 0], [0.29, y - 0.02, 0.055], eased(b, 0.002)); b.box(black, [-0.29, y - 0.02, 0.05], [0.29, y - 0.008, 0.055], LOOSE);
    for (const [x, color, turn] of [[-0.17, '#3a8a50', 2], [0.0, '#b83a2d', -3], [0.16, '#2d3035', 1]] as const) b.place([x, y - 0.011, 0.026], turn, () => { b.cylinder(p.paint({ finish: 'gloss', color: '#e9e9e4' }), [-0.066, 0, 0], [0.018, 0, 0], 0.0088, { segments: 8, bevel: 0.002 }); b.cylinder(p.paint({ finish: 'gloss', color }), [0.018, 0, 0], [0.066, 0, 0], 0.0096, { segments: 8, bevel: 0.003 }); });
  });
  for (const [foot, top] of [[[-0.285, 0, 0.2], [-0.19, 1.02, 0.012]], [[0.285, 0, 0.2], [0.19, 1.02, 0.012]], [[0, 0, -0.213], [0, 1.2, -0.02]]] as const) { const knee: Vec3 = [foot[0] + (top[0] - foot[0]) * 0.34, top[1] * 0.34, foot[2] + (top[2] - foot[2]) * 0.34]; b.tube(p.paint(ALLOY), [[foot[0], 0.012, foot[2]], knee], 0.0085, { segments: 7, caps: false }); b.tube(black, [knee, top], 0.012, { segments: 8 }); b.cylinder(p.paint(RUBBER), [foot[0], 0, foot[2]], [foot[0], 0.028, foot[2]], 0.014, { segments: 8, top: 0.011, bevel: 0.002 }); b.cylinder(black, [knee[0], knee[1] - 0.018, knee[2]], [knee[0], knee[1] + 0.02, knee[2]], 0.0165, { segments: 8, bevel: 0.003 }); }
}

/** Two framed leaves hinged at the head, the same picture on both, a cord on either side to stop them. */
function aBoard(p: Piece, wood: Brush, name: string, ground: string, ...more: string[]): void {
  const { b } = p, w = 0.58, tall = 0.95, slope = 11.6, long = tall / Math.cos(slope / 57.3), wide = 0.046, t = 0.022, y0 = 0.16, ph = long - 0.055 - y0, pw = w - 2 * wide, face = ink(p, name, pw / ph, ground, 'paint', ...more), brass = p.paint(BRASS), back = p.paint(painted(ground));
  for (const side of [0, 180]) b.place([0, 0.0044, side ? -0.208 : 0.208], side, () => {
    mirror((s) => b.box(wood, [s > 0 ? w / 2 - wide : -w / 2, 0, -t], [s > 0 ? w / 2 : wide - w / 2, long, 0], { ...eased(b, 0.004), upright: true }));
    b.box(wood, [-pw / 2, long - 0.055, -t], [pw / 2, long, 0], eased(b)); b.box(wood, [-pw / 2, y0 - 0.05, -t], [pw / 2, y0, 0], eased(b));
    hang(b, face, -pw / 2, y0, -0.007, pw, ph); b.quad(back, [pw / 2, y0, -0.015], [-pw, 0, 0], [0, ph, 0], { bake: false });
    for (const x of [-0.17, 0.17]) { b.box(brass, [x - 0.022, long - 0.032, 0], [x + 0.022, long, 0.0022], LOOSE); for (const k of [-0.012, 0.012]) b.cylinder(brass, [x + k, long - 0.018, 0.002], [x + k, long - 0.018, 0.0038], 0.0032, { segments: 5, bevel: 0 }); }
  }, { pitch: -slope });
  for (const x of [-0.17, 0.17]) rod(b, brass, [x - 0.022, 0.9535, 0], [x + 0.022, 0.9535, 0], 0.0055, 7);
  mirror((s) => b.tube(p.paint({ finish: 'cotton', color: '#cfc4a8' }), [[s * (w / 2 - 0.02), 0.4, 0.11], [s * (w / 2 - 0.02), 0.345, 0], [s * (w / 2 - 0.02), 0.4, -0.11]], 0.0022, { segments: 5, smooth: 3, caps: false }));
}

function drawingStand(p: Piece): void {
  const { b } = p, wood = p.paint(timber(p, PALE)), brass = p.paint(BRASS), slope = 52;
  mirror((s) => {
    leg(b, wood, [s * 0.265, 0, 0.19], [s * 0.265, 0.372, -0.055], 0.018, 0.034, { caps: true }); leg(b, wood, [s * 0.243, 0, -0.19], [s * 0.243, 0.198, 0.165], 0.018, 0.034, { caps: true });
    b.cylinder(brass, [s * 0.225, 0.142, 0.08], [s * 0.281, 0.142, 0.08], 0.0065, { segments: 8, bevel: 0.0015 });
  });
  rod(b, wood, [-0.262, 0.045, 0.16], [0.262, 0.045, 0.16], 0.009, 8, false); rod(b, wood, [-0.24, 0.035, -0.135], [0.24, 0.035, -0.135], 0.009, 8, false);
  b.place([0, 0.205, 0.192], 0, () => {
    b.box(p.paint({ finish: 'plywood', color: '#d8bd90' }), [-0.305, 0, -0.014], [0.305, 0.37, 0], eased(b)); b.box(wood, [-0.305, -0.014, -0.014], [0.305, 0, 0.02], eased(b)); b.box(wood, [-0.305, 0, 0.012], [0.305, 0.01, 0.02], eased(b, 0.002));
    for (const y of [0.05, 0.31]) b.box(wood, [-0.27, y - 0.02, -0.03], [0.27, y + 0.02, -0.014], LOOSE);
    (['wave', 'run', 'lantern'] as const).forEach((pose, i) => { const x = (i - 1) * 0.2; b.place([x, 0.142 + (i === 1 ? 0.004 : 0), 0.001], 0, () => outOfWall(b, [0, 0, 0], () => leaf(b, ink(p, `robot-${pose}`, 0.705, '#f6f3ea'), 0.19, 0.27, { rise: curled(0.022, i === 0 ? -1 : 1, 1, 0.66), columns: 5, rows: 7, back: p.paint(PAPER) })), { roll: [1.2, -0.8, 0.6][i]! }); });
    pencil(p, [0.12, 0.0065], 0, '#c6502f', { length: 0.15 }); pencil(p, [-0.12, 0.0065], 180, '#2f4f6d', { length: 0.12 });
  }, { pitch: -slope });
}

/** A long-tailed bicycle with a box before its rider, cut flat out of a sheet: x right, z down, its hubs level with the origin. */
function cargoBike(b: MeshBuilder, brush: Brush, k: number): void {
  const t = 0.0045, plate = (...outline: Vec2[]): void => b.prism(brush, outline.map(([x, z]): Vec2 => [x * k, z * k]), 0, t, { bake: false }), strip = (x0: number, z0: number, x1: number, z1: number, wide = 0.032): void => { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * wide / 2, nz = (x1 - x0) / l * wide / 2; plate([x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x0 - nx, z0 - nz]); };
  for (const [x, z, r] of [[-0.33, 0, 0.17], [0.42, 0.055, 0.115]] as const) { b.lathe(brush, [x * k, 0, z * k], [[(r - 0.032) * k, 0], [r * k, 0], [r * k, t], [(r - 0.032) * k, t], [(r - 0.032) * k, 0]], 16, 30); b.cylinder(brush, [x * k, 0, z * k], [x * k, t, z * k], 0.026 * k, { segments: 6, bevel: 0 }); }
  plate([0.02, -0.17], [0.335, -0.17], [0.285, 0.035], [0.065, 0.035]); strip(0.0, -0.17, 0.355, -0.17, 0.028);
  for (const [x0, z0, x1, z1] of [[-0.33, 0, -0.1, 0.055], [-0.1, 0.055, 0.3, 0.075], [0.3, 0.075, 0.42, 0.055], [-0.1, 0.055, -0.18, -0.29], [-0.33, 0, -0.155, -0.19], [-0.155, -0.17, -0.015, -0.13], [0.01, 0.06, -0.035, -0.38], [-0.035, -0.375, -0.13, -0.35]] as const) strip(x0, z0, x1, z1); strip(-0.255, -0.3, -0.115, -0.31, 0.045);
}

function fields(p: Piece): void {
  const { b } = p, wood = p.paint(timber(p, OAK)), w = 0.54, h = 0.45, y = 0.76, alloy = p.paint(ALLOY), orange = '#df7722';
  mirror((s) => {
    b.box(wood, [s * 0.288 - 0.016, 0.04, -0.018], [s * 0.288 + 0.016, 1.34, 0.018], { ...eased(b, 0.004), upright: true }); b.box(wood, [s * 0.288 - 0.018, 0.012, -0.215], [s * 0.288 + 0.018, 0.048, 0.215], eased(b, 0.006)); for (const z of [-0.19, 0.19]) b.cylinder(p.paint(RUBBER), [s * 0.288, 0, z], [s * 0.288, 0.013, z], 0.012, { segments: 8, bevel: 0 });
    for (const q of [y + 0.05, y + h - 0.05]) b.cylinder(p.paint(BRASS), [s * 0.288, q, 0.018], [s * 0.288, q, 0.0215], 0.007, { segments: 7, bevel: 0.001 });
  });
  for (const [y0, y1] of [[0.24, 0.29], [1.27, 1.305]] as const) b.box(wood, [-0.272, y0, -0.011], [0.272, y1, 0.011], eased(b));
  b.box(p.paint(painted('#cfd0cb')), [-w / 2, y, -0.008], [w / 2, y + h, 0.004], { ...LOOSE, skip: ['S'] }); hang(b, ink(p, 'fields', (w - 0.02) / (h - 0.02), '#eeefeb', 'gloss'), -w / 2 + 0.01, y + 0.01, 0.004, w - 0.02, h - 0.02); b.place([0, y + h / 2, 0], 0, () => frame(p, alloy, w, h, 0.012, 0.012, 0));
  b.box(alloy, [-0.17, y - 0.012, 0.0], [0.17, y - 0.008, 0.05], LOOSE); b.box(alloy, [-0.17, y - 0.008, 0.046], [0.17, y + 0.002, 0.05], LOOSE);
  b.place([-0.05, y + 0.001, 0.025], 2, () => { b.cylinder(p.paint({ finish: 'gloss', color: '#e9e9e4' }), [-0.066, 0, 0], [0.018, 0, 0], 0.0085, { segments: 8, bevel: 0.002 }); b.cylinder(p.paint({ finish: 'gloss', color: orange }), [0.018, 0, 0], [0.062, 0, 0], 0.0092, { segments: 8, bevel: 0.002 }); });
  outOfWall(b, [w / 2 - 0.0635, y + 0.01 + (h - 0.02) / 4 - 0.009, 0.0045], () => cargoBike(b, p.paint({ finish: 'gloss', color: orange }), 0.078));
}

const EASELS: readonly ((p: Piece) => void)[] = [
  threads, chart, wayfinder, flipChart,
  (p) => aBoard(p, p.paint(timber(p, PALE)), 'nib', '#2c312f'),
  (p) => aBoard(p, p.paint(timber(p, PALE)), 'shell', '#f0eee6', '#3a76a8'),
  (p) => aBoard(p, p.paint(painted(p.item.color ?? '#525c63')), 'show', p.item.color ?? '#5b656c'),
  drawingStand, fields,
];

/** Each picture and the white of its margin. */
const PRINTS = [['boat', '#f3f1ea'], ['gull', '#f3f1ea'], ['works', '#f3f0e6'], ['viaduct', '#f0ede4'], ['frond', '#f3f1ea'], ['whale', '#f1efe8']] as const;
function leaningPrint(p: Piece): void {
  const { b } = p, n = variant(p), [name, ground] = PRINTS[n - 1] ?? PRINTS[0], tall = name === 'frond', w = tall ? 0.36 : 0.54, h = tall ? 0.83 : 0.85, picture = ink(p, name, w / h, ground), core = p.paint({ finish: 'paper', color: '#e3ddcd' }), wood = p.paint(timber(p, OAK)), brass = p.paint(BRASS), slope = 10, x = tall ? -0.08 : -0.025;
  const mount = (k: number, t: number): void => { b.box(core, [-w * k / 2, 0, -t], [w * k / 2, h * k, 0], { ...eased(b, 0.0012), skip: ['S'] }); hang(b, picture, -w * k / 2 + 0.0012, 0.0012, 0, w * k - 0.0024, h * k - 0.0024); };
  b.place([x, 0.0018, 0.075], 1.5, () => {
    if (tall) b.place([0, 0.014, 0], 0, () => { mount(1, 0.006); b.place([0, h / 2, -0.012], 0, () => frame(p, wood, w + 0.028, h + 0.028, 0.02, 0.024, 0, 0.003)); }); else mount(1, 0.009);
    b.box(brass, [-0.02, 0.5, tall ? -0.0145 : -0.0115], [0.02, 0.56, tall ? -0.012 : -0.009], LOOSE);
  }, { pitch: -slope });
  leg(b, wood, [x, 0, -0.158], [x, 0.545, -0.038], 0.05, 0.012, { caps: true }); b.tube(p.paint({ finish: 'cotton', color: '#cbbf9f' }), [[x, 0.11, -0.13], [x, 0.09, -0.04], [x, 0.11, 0.042]], 0.0016, { segments: 5, smooth: 2, caps: false });
  if (name !== 'whale') { b.place([tall ? 0.17 : 0.155, 0.0022, 0.156], 0.6, () => mount(0.5, 0.006), { pitch: -19.4 }); return; }
  b.place([0.025, 0.0275, 0.119], 5, () => { rolled(b, p.paint({ finish: 'paper', color: '#efece2' }), p.paint({ finish: 'paper', color: '#e4e0d3' }), 0.0265, 0.5, { turns: 2.4 }); b.cylinder(p.paint({ finish: 'paper', color: '#b8372b' }), [-0.034, 0, 0], [0.034, 0, 0], 0.0275, { segments: 18, bevel: 0, caps: false }); });
}

export const boards: PieceSet = {
  'board-easel': { size: [0.62, 1.35, 0.45], build: (p) => (EASELS[variant(p) - 1] ?? threads)(p) },
  'leaning-print': { size: [0.6, 0.88, 0.34], build: leaningPrint },
  ...papers,
};
