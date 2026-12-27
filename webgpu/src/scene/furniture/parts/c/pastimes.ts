import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece, PieceSet } from '../../kit';
import { ALLOY, BLACK, PAPER, board, book, mug, penCup, pick, sheets, vary } from '../o/common';
import { bottle, plate } from '../b/tableware';
import { variantOf } from '../b/shapes';
import { LOOSE, blend, times } from './common';

const COVERS = ['#2f3d46', '#a4553c', '#8a6a48', '#51604a'] as const;

/** A ballpoint lying along X, its tip toward +X. */
function pen(p: Piece, [x, y, z]: Vec3, turn: number, color: string): void {
  const { b } = p, tip = p.paint(ALLOY), r = 0.0045;
  b.place([x, y + r, z], turn, () => { b.cylinder(p.paint({ finish: 'gloss', color }), [-0.066, 0, 0], [0.048, 0, 0], r, { segments: 7, bevel: 0.001 }); b.cylinder(tip, [0.048, 0, 0], [0.066, 0, 0], r * 0.92, { top: 0.0012, segments: 7, bevel: 0 }); b.box(tip, [-0.06, r * 0.7, -0.0014], [-0.022, r * 1.6, 0.0014], { ...LOOSE, skip: ['B'] }); });
}
/** A notebook lying open: the pages swell out of the fold and fall toward their edges, half of them written on. */
function openBook(p: Piece, w: number, d: number, cover: string): void {
  const { b } = p, page = p.paint(PAPER), ink = p.paint({ finish: 'paper', color: '#a8b0b8' }), half = w / 2, low = 0.0028, high = (x: number): number => low + 0.0015 + 0.0085 * (1 - Math.exp(-Math.abs(x) * 95)) * (1 - 0.55 * Math.pow(x / half, 2)), top = b.quality > 0.7 ? 6 : 4;
  b.box(p.paint({ finish: 'linen', color: cover }), [-half - 0.003, 0, -d / 2 - 0.003], [half + 0.003, low, d / 2 + 0.003], { ...LOOSE, bevel: 0.0008, skip: ['B'] });
  for (const s of [-1, 1]) {
    // Closer together toward the fold.
    const across = (u: number): number => (s > 0 ? half * Math.pow(u, 1.7) : -half * Math.pow(1 - u, 1.7)), rim = high(half);
    b.grid(page, top / b.quality, 1 / b.quality, (u, v) => [across(u), high(across(u)), d / 2 - d * v]);
    for (const f of [-1, 1]) b.grid(page, top / b.quality, 1 / b.quality, (u, v) => { const x = across(f > 0 ? u : 1 - u); return [x, low + (high(x) - low) * v, f * d / 2]; });
    b.quad(page, [s * half, low, s * d / 2], [0, 0, -s * d], [0, rim - low, 0], { bake: false });
    for (let i = 0; i < (s < 0 ? 8 : 3); i++) { const z = -d * 0.36 + i * 0.0165, from = s < 0 ? -half + 0.014 : 0.022, long = (half - 0.036) * (i % 4 === 3 ? 0.6 : 1); b.grid(ink, 3 / b.quality, 1 / b.quality, (u, v) => { const x = from + long * u; return [x, high(x) + 0.0006, z + 0.0013 - 0.0026 * v]; }); }
  }
}
/** What lies on a desk somebody works at: an open notebook and a mug, closed ones and a cup of pens, or loose sheets with a telephone. */
function deskThings(p: Piece): void {
  const { b, random, palette } = p, look = variantOf(p, 3), cover = pick(random, [...COVERS, palette.accent]), clay: Surface = { finish: 'porcelain', color: pick(random, ['#e9e4d8', '#3c4a55', '#c9a27c', palette.accent]) };
  if (look === 0) {
    b.place([0, 0, 0.045], vary(random, 0, 5), () => { openBook(p, 0.28, 0.2, cover); pen(p, [0.075, 0.0135, 0.02], -62, '#24303c'); });
    b.place([0.095, 0, -0.105], 20 + random() * 50, () => mug(p, clay));
  } else if (look === 1) {
    b.place([-0.055, 0, 0.02], vary(random, 4, 4), () => book(p, 0.17, 0.235, 0.017, cover)); b.place([-0.05, 0.017, 0.028], vary(random, -9, 5), () => book(p, 0.145, 0.205, 0.013, pick(random, ['#d8cfbb', '#33505a', '#b9826a']))); pen(p, [-0.04, 0.03, 0.03], 70, '#8c2f2a');
    b.place([0.11, 0, -0.07], random() * 90, () => penCup(p, clay));
  } else {
    b.place([-0.05, 0, 0], vary(random, -5, 4), () => sheets(p, 0.205, 0.28, 3)); pen(p, [-0.03, 0.0095, 0.06], 38, '#27507a');
    b.place([0.115, 0, 0.055], vary(random, 6, 6), () => { board(b, p.paint(BLACK), [0, 0], 0.073, 0.148, 0.011, 0, 0.0085, { ease: 0.0016, corners: 3, bottom: false, bake: false }); b.box(p.paint({ finish: 'gloss', color: '#0d0f12' }), [-0.034, 0.0084, -0.0715], [0.034, 0.0089, 0.0715], { ...LOOSE, skip: ['B', 'N', 'S', 'E', 'W'] }); });
    b.place([0.11, 0, -0.095], 10 + random() * 60, () => mug(p, clay));
  }
}

/** All that a narrow desk has room for beside a laptop: a cup of pens or a mug. */
function deskCup(p: Piece): void {
  const clay: Surface = { finish: 'porcelain', color: pick(p.random, ['#e9e4d8', '#3c4a55', '#c9a27c', p.palette.accent]) };
  p.b.place([0, 0, 0], p.random() * 90, () => { if (variantOf(p, 2) === 0) penCup(p, clay); else mug(p, clay); });
}

/** The morning's post: a magazine, two letters, and the keys dropped on top. */
function postPile(p: Piece): void {
  const { b, random, palette } = p, metal = p.paint(ALLOY), gray = p.paint({ finish: 'paper', color: '#9aa0a4' }), cover = pick(random, ['#5e7f86', '#b56a4a', '#7d8a5c', palette.accent]);
  b.place([-0.02, 0, 0], vary(random, -8, 4), () => {
    b.box(p.paint({ finish: 'gloss', color: blend(cover, '#e9e2d2', 0.2) }), [-0.105, 0, -0.14], [0.105, 0.0055, 0.14], { ...LOOSE, bevel: 0.001, skip: ['B'] });
    b.quad(p.paint({ finish: 'gloss', color: blend(cover, '#1e2428', 0.35) }), [-0.09, 0.0061, 0.115], [0.18, 0, 0], [0, 0, -0.165], { bake: false }); b.quad(p.paint({ finish: 'gloss', color: '#ece6d8' }), [-0.09, 0.0061, -0.083], [0.12, 0, 0], [0, 0, -0.032], { bake: false });
  });
  for (const [i, [w, d, color, x, z, turn]] of ([[0.225, 0.115, '#e8e2d3', 0.01, 0.035, 9], [0.165, 0.115, '#c8ab80', -0.015, -0.03, -14]] as const).entries()) b.place([x, 0.0055 + i * 0.0032, z], vary(random, turn, 4), () => {
    b.box(p.paint({ finish: 'paper', color }), [-w / 2, 0, -d / 2], [w / 2, 0.003, d / 2], { ...LOOSE, skip: ['B'] });
    for (const [j, long] of [0.06, 0.045].entries()) b.quad(gray, [-0.02, 0.0036, 0.006 + j * 0.012], [long, 0, 0], [0, 0, -0.0035], { bake: false }); b.quad(p.paint({ finish: 'paper', color: '#a5523f' }), [w / 2 - 0.029, 0.0036, -d / 2 + 0.034], [0.02, 0, 0], [0, 0, -0.025], { bake: false });
  });
  b.place([0.085, 0.0095, -0.045], random() * 360, () => {
    b.tube(metal, times(9, (i): Vec3 => { const a = i / 9 * 2 * Math.PI; return [Math.cos(a) * 0.0135, 0.002, Math.sin(a) * 0.0135]; }), 0.0012, { segments: 4, closed: true });
    for (const turn of [35, 78]) b.place([0, 0.0016 + turn * 2e-5, 0], turn, () => { b.cylinder(metal, [0.024, 0, 0], [0.024, 0.0022, 0], 0.0115, { segments: 9, bevel: 0 }); b.box(metal, [0.034, 0, -0.0035], [0.062, 0.0022, 0.0035], { ...LOOSE, skip: ['B'] }); });
    b.box(p.paint({ finish: 'leather', color: '#7c4a2e' }), [-0.068, 0, -0.011], [-0.014, 0.004, 0.011], { ...LOOSE, bevel: 0.0012, skip: ['B'] });
  });
}

/** A cup of coffee on its saucer, the handle toward `turn` degrees. */
function cup(p: Piece, [x, y, z]: Vec3, turn: number, clay: Brush): void {
  const { b } = p, coffee = p.paint({ finish: 'gloss', color: '#2f1b10' });
  b.place([x, y, z], turn, () => {
    b.lathe(clay, [0, 0, 0], [[0.032, 0], [0.071, 0.0125], [0.0695, 0.0145], [0.034, 0.0055], [0, 0.005]], 16, 50);
    b.lathe(clay, [0, 0.0052, 0], [[0.021, 0], [0.034, 0.022], [0.0395, 0.054], [0.0378, 0.0545], [0.0355, 0.04]], 13, 55); b.lathe(coffee, [0, 0.0052, 0], [[0.0362, 0.042], [0, 0.042]], 13);
    b.tube(clay, [[0.035, 0.051, 0], [0.05, 0.053, 0], [0.0585, 0.043, 0], [0.053, 0.03, 0], [0.033, 0.023, 0]], 0.0034, { segments: 5, smooth: 1, caps: false });
    b.mark('cup', p.zone, [0, 0.05, 0], 0.07);
  });
}
/** Two cups across from each other and a plate of biscuits between them. */
function coffeeForTwo(p: Piece): void {
  const { b, w, random } = p, clay = p.paint(p.own('porcelain', pick(random, ['#ece7dc', '#e3ddd0', '#c7d0cd']))), crumb = p.paint({ finish: 'cork', color: '#b98a52' }), x = w / 2 - 0.075;
  cup(p, [-x, 0, 0.03], 200 + random() * 50, clay); cup(p, [x, 0, -0.03], 20 + random() * 50, clay);
  plate(b, clay, [0, 0, 0.015], 0.07, 15); for (const [u, v, y] of [[-0.018, 0.01, 0.0075], [0.02, 0.022, 0.0155]] as const) b.place([u, y, v], random() * 90, () => b.cylinder(crumb, [0, 0, 0], [0, 0.009, 0], 0.026, { segments: 10, bevel: 0.002 }), { pitch: y > 0.01 ? 9 : 0 });
}
/** An opened bottle of wine and two poured glasses. */
function wineForTwo(p: Piece): void {
  const { b, h, random } = p, white = random() < 0.4, clear = p.paint({ finish: 'gloss', color: '#e4ece9' }, 'glass'), wine = p.paint({ finish: 'gloss', color: white ? '#c9ad5c' : '#4c0f19' }), r = 0.037, at: Vec3 = [-0.01, 0, -0.055];
  bottle(b, p.paint({ finish: 'gloss', color: white ? '#6d7a3a' : '#1f2c1c' }), at, r, h - 0.012, 0.42, 14); b.lathe(p.paint({ finish: 'paper', color: '#ded3ba' }), at, [[r + 0.0006, 0.055], [r + 0.0006, 0.135]], 14); b.lathe(p.paint({ finish: 'cork' }), at, [[0.0085, h - 0.013], [0.0095, h - 0.002], [0, h]], 8);
  for (const [x, z] of [[-0.12, 0.05], [0.115, 0.04]] as const) {
    b.lathe(clear, [x, 0, z], [[0.033, 0.0005], [0.0325, 0.003], [0.0055, 0.008], [0.0038, 0.078], [0.02, 0.094], [0.0375, 0.125], [0.0385, 0.15], [0.032, 0.195]], 13, 60);
    b.lathe(wine, [x, 0, z], [[0.004, 0.084], [0.0195, 0.0955], [0.0345, 0.124], [0.0345, 0.1255], [0, 0.1255]], 11, 60);
  }
}

/** Half a turned chessman from its foot up, for each kind: radii and heights in millimetres. */
const MEN: Record<'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king', readonly Vec2[]> = {
  pawn: [[11, 0], [10, 6], [4.5, 13], [4, 26], [8.5, 33], [0, 41]], rook: [[13, 0], [12, 7], [7, 14], [7, 36], [10.5, 41], [10.5, 50], [0, 50]], knight: [[13, 0], [12, 7], [7, 14], [9, 30], [0, 34]],
  bishop: [[13, 0], [12, 7], [5, 17], [5, 38], [8.5, 48], [3, 62], [0, 65]], queen: [[14.5, 0], [13.5, 8], [5.5, 20], [6, 52], [11.5, 68], [4, 71], [0, 77]], king: [[14.5, 0], [13.5, 8], [6, 20], [6.5, 58], [10.5, 76], [0, 80]],
};
/** The side of a knight's head, looking toward +Z: [z, y] from the nape down, around and up the face. */
const HEAD: readonly Vec2[] = [[-0.0085, 0.05], [-0.009, 0.029], [0.0085, 0.029], [0.0045, 0.041], [0.0145, 0.0405], [0.0155, 0.0465], [0.004, 0.0565], [-0.002, 0.0605]];
/** A game of chess some moves in, the men taken so far standing beside the board. */
function chessSet(p: Piece): void {
  const { b, random } = p, frame = p.paint({ finish: 'walnut', color: '#5d3b26' }), pale = p.paint({ finish: 'wax', color: '#d9bf92' }), dark = p.paint({ finish: 'wax', color: '#4a2f20' }), side = 0.3, sq = side / 8, y = 0.018, a = -side / 2 + sq / 2;
  board(b, frame, [0, 0], side + 0.044, side + 0.044, 0.006, 0, y, { ease: 0.002, corners: 1, bottom: false }); b.quad(pale, [-side / 2, y + 0.0006, side / 2], [side, 0, 0], [0, 0, -side], { bake: false });
  for (let i = 0; i < 32; i++) { const r = i >> 2, c = (i % 4) * 2 + (r % 2); b.quad(dark, [-side / 2 + c * sq, y + 0.0011, side / 2 - r * sq], [sq, 0, 0], [0, 0, -sq], { bake: false }); }
  const man = (kind: keyof typeof MEN, brush: Brush, [x, high, z]: Vec3, turn: number): void => b.place([x + vary(random, 0, 0.002), high, z + vary(random, 0, 0.002)], turn, () => {
    b.lathe(brush, [0, 0, 0], MEN[kind].map(([r, h]): Vec2 => [r / 1000, h / 1000]), kind === 'pawn' ? 7 : 8, 60);
    if (kind === 'knight') {
      for (const s of [-1, 1]) b.polygon(brush, (s > 0 ? [...HEAD].reverse() : HEAD).map(([v, h]): Vec3 => [s * 0.0045, h, v]), { bake: false });
      HEAD.forEach(([v, h], i) => { const [w, g] = HEAD[(i + 1) % HEAD.length]!; b.quad(brush, [-0.0045, h, v], [0.009, 0, 0], [0, g - h, w - v], { bake: false }); });
    }
    if (kind === 'king') { b.box(brush, [-0.0014, 0.077, -0.0014], [0.0014, 0.092, 0.0014], { ...LOOSE, skip: ['B'] }); b.box(brush, [-0.0045, 0.083, -0.0014], [0.0045, 0.0862, 0.0014], LOOSE); }
  });
  const white: readonly (readonly [keyof typeof MEN, number, number])[] = [['rook', 0, 0], ['king', 6, 0], ['rook', 5, 0], ['queen', 3, 1], ['bishop', 2, 3], ['knight', 5, 2], ['pawn', 0, 1], ['pawn', 1, 1], ['pawn', 4, 3], ['pawn', 5, 1], ['pawn', 6, 1], ['pawn', 7, 1]];
  const black: typeof white = [['rook', 0, 7], ['king', 6, 7], ['queen', 3, 6], ['bishop', 4, 6], ['knight', 2, 5], ['pawn', 0, 6], ['pawn', 1, 5], ['pawn', 3, 5], ['pawn', 5, 6], ['pawn', 6, 5], ['pawn', 7, 6]];
  for (const [men, brush, turn] of [[white, pale, 180], [black, dark, 0]] as const) for (const [kind, c, r] of men) man(kind, brush, [a + c * sq, y + 0.0012, -a - r * sq], turn);
  for (const [i, [kind, brush]] of ([['pawn', dark], ['knight', dark], ['pawn', pale], ['bishop', pale]] as const).entries()) man(kind, brush, [side / 2 + 0.046, 0, 0.13 - i * 0.034 - (i > 1 ? 0.12 : 0)], 40 * i);
}

/** What people leave on tables and desks while they are at something. */
export const pastimes: PieceSet = {
  'desk-things': { size: [0.32, 0.17, 0.3], mount: 'top', build: deskThings }, 'desk-cup': { size: [0.12, 0.17, 0.1], mount: 'top', build: deskCup }, 'post-pile': { size: [0.27, 0.02, 0.3], mount: 'top', build: postPile },
  'coffee-for-two': { size: [0.46, 0.06, 0.21], mount: 'top', build: coffeeForTwo }, 'wine-for-two': { size: [0.33, 0.31, 0.2], mount: 'top', build: wineForTwo }, 'chess-set': { size: [0.4, 0.11, 0.35], mount: 'top', build: chessSet },
};
