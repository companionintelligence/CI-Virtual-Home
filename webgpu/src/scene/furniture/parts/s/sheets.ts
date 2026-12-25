import type { Finish, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { DRAWINGS } from '../../../prints/names';
import type { Piece, PieceSet } from '../../kit';
import { LOOSE, about, blend, times } from '../c/common';
import { BRASS } from '../o/common';
import { both, curled, leaf, magnet, pencil, type Rise } from './common';

const WHITE = '#f6f4ee', paper = (color: string): Surface => ({ finish: 'paper', color });
const kind = (p: Piece): number => (typeof p.item.n === 'number' ? p.item.n : 1);

interface Laid { y?: number; turn?: number; rise?: Rise; columns?: number; rows?: number; color?: string; inks?: readonly string[]; finish?: Finish }
/** A printed sheet on the table or on what lies there already. */
function laid(p: Piece, name: string, w: number, d: number, [x, z]: Vec2, { y = 0.001, turn = 0, rise = () => 0, columns = 4, rows = 6, color = WHITE, inks = [], finish = 'paper' }: Laid = {}): void {
  p.b.place([x, y, z], turn, () => { leaf(p.b, p.print(`sheets:${name}`, [color, ...inks], w / d, finish), w, d, { rise, columns, rows, back: p.paint(paper(blend(color, '#8a8172', 0.12))) }); });
}
/** Two pages side by side, their outer corners curling. */
const pair = (p: Piece, left: string, right: string, finish: Finish = 'paper'): void => { for (const s of [-1, 1] as const) laid(p, s < 0 ? left : right, 0.164, 0.232, [s * 0.0915, 0], { turn: s * -2.7, finish, rise: both(curled(0.014 + s * 0.003, s, -1), curled(0.005, s, 1)) }); };
/** A letter that was folded in three: its ends stand up a little from the folds. */
const unfolded = (low: number, high: number): Rise => (_, v) => (v < 1 / 3 ? low * Math.pow(1 - v * 3, 1.2) : v > 2 / 3 ? high * Math.pow(v * 3 - 2, 1.2) : 0);

/** A paper clip of colored wire lying along X. */
function clip(p: Piece, [x, y, z]: Vec3, turn: number, color: string): void {
  const { b } = p, n = b.segments(2, 1), bend = (cx: number, r: number, from: number): Vec2[] => times(n, (i): Vec2 => { const a = from + (i + 1) / (n + 1) * Math.PI; return [cx + Math.sin(a) * r, -Math.cos(a) * r]; });
  const wire: Vec2[] = [[-8, -5], [19, -5], ...bend(19, 5, 0), [19, 5], [-20, 5], ...bend(-20, 3.8, Math.PI).map(([u, v]): Vec2 => [u, v + 1.2]), [-20, -2.6], [12, -2.6], ...bend(12, 2.6, 0), [12, 2.6], [-9, 2.6]];
  b.place([x, y + 0.0012, z], turn, () => { b.tube(p.paint({ finish: 'gloss', color }), wire.map(([u, v]): Vec3 => [u / 960, 0, v / 960]), 0.0012, { segments: 5 }); });
}
/** A folded newspaper: a few loose layers, their fold toward the reader. */
function newspaper(p: Piece, name: string, [x, z]: Vec2, y: number, turn: number): void {
  const { b } = p, w = 0.24, d = 0.18, t = 0.008, color = '#d9d5c8';
  b.place([x, y, z], turn, () => {
    for (let i = 0; i < 3; i++) { const e = about(p, 0.0015); b.box(p.paint(paper(blend(color, '#8f8a7c', i * 0.12))), [-w / 2 + 0.002 + e, i * t / 3, -d / 2 + 0.001 + i * 0.0012], [w / 2 - 0.002 + e, (i + 1) * t / 3 - 0.0005, d / 2 - t / 2], { ...LOOSE, skip: ['B'] }); }
    b.grid(p.paint(paper(color)), 1, 5, (u, v): Vec3 => { const a = v * Math.PI; return [(u - 0.5) * w, t / 2 - Math.cos(a) * t / 2, d / 2 - t / 2 + Math.sin(a) * t / 2]; });
    laid(p, name, w, d - t / 2, [0, -t / 4], { y: t, color, columns: 6, rise: both((u, v) => 0.002 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI), curled(0.006, 1, 1, 0.7)) });
  });
}

const FANS: Record<number, (p: Piece) => void> = {
  1: (p) => { pair(p, 'page', 'page-again'); pencil(p, [0.004, 0.022], 72, '#d9a32c', { y: 0.0014 }); },
  2: (p) => { for (const [i, x, z, turn] of [[0, -0.068, 0.006, 13], [1, -0.002, 0, 2], [2, 0.066, 0.004, -10]] as const) laid(p, i === 2 ? 'letter-ringed' : 'letter', 0.166, 0.235, [x, z], { y: 0.001 + i * 0.0045, turn, rise: both(unfolded(0.004 + i * 0.004, 0.006 + i * 0.006), curled(0.003 * i, 1, -1)), columns: 3 }); },
  3: (p) => { pair(p, 'room', 'room-anew'); pencil(p, [0.05, 0.088], 12, '#4f9c60', { y: 0.0014, length: 0.13 }); },
  4: (p) => { newspaper(p, 'news-other', [-0.045, -0.035], 0, 7); newspaper(p, 'news', [0.045, 0.035], 0.0085, -9); },
  5: (p) => {
    for (const [i, color] of ['#c4392c', '#2f68b2', '#e6b422'].entries()) p.b.place([(i - 1) * 0.118, 0, 0.004 + about(p, 0.003)], about(p, 3), () => {
      for (let k = 0; k < 3; k++) p.b.place([0, 0.0008 + k * 0.0011, -0.092], (k - 1) * -7, () => { laid(p, 'bill', 0.088, 0.155, [0, 0.086], { y: 0, columns: 1, rows: 2, rise: curled(0.002 + k * 0.002, 0, -1), inks: ['#6b8fb5'], color: k === 1 ? '#f1ece0' : WHITE }); });
      clip(p, [0, 0.0036, -0.088], 84 + about(p, 8), color);
    });
  },
  6: (p) => { laid(p, 'brochure', 0.345, 0.22, [0, 0], { turn: 2, y: 0.0015, columns: 6, rows: 2, finish: 'plastic', rise: (u) => 0.011 * (u < 1 / 3 ? u * 3 : u < 2 / 3 ? 2 - u * 3 : (u * 3 - 2) * 1.2) }); },
  7: (p) => {
    const { b } = p, w = 0.18, d = 0.25;
    for (let i = 0; i < 5; i++) b.place([about(p, 0.008), i * 0.0024, about(p, 0.005)], about(p, 6), () => { b.box(p.paint(paper(i % 2 ? '#e9e5da' : '#f1eee5')), [-w / 2, 0, -d / 2], [w / 2, 0.002, d / 2], { ...LOOSE, skip: ['B'] }); if (i === 4) laid(p, 'article', w, d, [0, 0], { y: 0.0026, rise: curled(0.007, 1, -1, 0.7) }); });
    // A stone washed flat and smooth.
    b.place([0.022, 0.0142, 0.05], 24, () => { b.grid(p.paint({ finish: 'honedStone', color: '#85888a' }), 18, 8, (u, v): Vec3 => { const a = u * 2 * Math.PI, q = Math.pow(Math.sin(v * Math.PI), 0.75) * (1 + 0.05 * Math.sin(a * 2 + 1) + 0.03 * Math.sin(a * 3)); return [Math.cos(a) * 0.041 * q, 0.0088 * (1 - Math.cos(v * Math.PI)), -Math.sin(a) * 0.03 * q]; }, { closed: true }); });
  },
  8: (p) => { const folds: Rise = (u) => 0.0035 * Math.max(0, 1 - Math.min(...[0.17, 0.465, 0.535, 0.83].map((f) => Math.abs(u - f))) / 0.06); for (const s of [-1, 1] as const) laid(p, s < 0 ? 'jacket-down' : 'jacket', 0.31, 0.163, [s * 0.018, s * 0.052], { y: 0.003 + s * 0.002, turn: -s * 3.5, rise: both(folds, curled(0.007, s, s < 0 ? 1 : -1, 0.75)), columns: 14, rows: 3, finish: 'plastic' }); },
  9: (p) => { pair(p, 'flyer', 'flyer-over', 'plastic'); },
  10: (p) => { laid(p, 'form/bus', 0.18, 0.25, [-0.075, -0.01], { turn: 6, rise: curled(0.01, -1, 1) }); laid(p, 'head/boiler', 0.18, 0.25, [0.072, 0.008], { y: 0.003, turn: -5, rise: curled(0.018, 1, -1) }); },
};

const CHARTS = ['seats', 'rooms', 'peak', 'columns', 'bars', 'wet', 'land', 'yard', 'sound', 'tiles', 'rack', 'twice'] as const;
function printedSheet(p: Piece): void {
  const n = kind(p);
  laid(p, CHARTS[n - 1] ?? 'seats', 0.297, 0.21, [0, -0.009], { turn: 1.5, inks: n === 1 && p.item.color ? [p.item.color] : [], rise: both(curled(0.014, 1, 1), curled(0.006, -1, -1, 0.7)), columns: 7, rows: 5 });
  pencil(p, [about(p, 0.03), 0.104], 3 + about(p, 3), '#c33a2b', { y: 0.0014 });
}

/** A plan on one sheet that was folded once, the corner at `side` curling, and the pencil on it. */
const plan = (p: Piece, name: string, side: -1 | 1, at: Vec2, turn: number, color: string, length = 0.13): void => {
  laid(p, name, 0.29, 0.2, [0, 0], { turn: side * 1.6, rise: both((u) => 0.0024 * Math.max(0, 1 - Math.abs(u - 0.5) * 4), curled(0.0175, side, 1), curled(0.006, -side as -1 | 1, -1)), columns: 8, rows: 5 }); pencil(p, at, turn, color, { y: 0.0014, length });
};
const PLANS: Record<number, (p: Piece) => void> = {
  1: (p) => { plan(p, 'week', 1, [0.082, 0.076], 14, '#2f6fb8', 0.125); },
  2: (p) => {
    const { b } = p, w = 0.29, d = 0.2, wire = p.paint({ finish: 'aluminium', color: '#6d7074' }), n = 13;
    b.box(p.paint(paper('#5f7f86')), [-w / 2 - 0.003, 0, -d / 2 - 0.002], [w / 2 + 0.003, 0.0016, d / 2 + 0.002], { ...LOOSE, skip: ['B'] });
    for (const s of [-1, 1]) b.box(p.paint(paper('#e8e4d9')), [s > 0 ? 0.006 : -w / 2, 0.0016, -d / 2], [s > 0 ? w / 2 : -0.006, s > 0 ? 0.0055 : 0.004, d / 2], { ...LOOSE, skip: ['B'] });
    laid(p, 'diary', w, d, [0, 0], { y: 0.004, columns: 12, rows: 1, rise: (u) => 0.002 * Math.min(1, Math.abs(u - 0.5) * 12) + (u > 0.5 ? 0.0015 : 0) });
    for (let i = 0; i < n; i++) { const z = (i / (n - 1) - 0.5) * (d - 0.018); b.grid(wire, 5, 2, (u, v): Vec3 => { const a = u * Math.PI, k = Math.sin(v * Math.PI) * 0.0011; return [-Math.cos(a) * (0.0078 + k), 0.0042 + Math.sin(a) * (0.0062 + k), z + u * 0.002 + (0.5 - v) * 0.0026]; }); }
    for (const [x, z, turn, color, y] of [[0.072, -0.03, 4, '#f2d14a', 0.0078], [0.082, -0.008, -7, '#ec8fab', 0.0086]] as const) laid(p, 'sticky', 0.04, 0.04, [x, z], { y, turn, color, rise: curled(0.007, 0, -1, 0.3), columns: 1, rows: 4 });
    pencil(p, [-0.075, 0.05], 28, '#c33a2b', { y: 0.0066 });
  },
  3: (p) => { laid(p, 'strip', 0.292, 0.09, [0, -0.02], { turn: 4, color: '#e9dfca', rise: (u) => 0.005 * Math.pow(Math.max(0, 1 - u * 2), 2), columns: 8, rows: 1 }); pencil(p, [0.056, 0.05], 32, '#4f9c60', { y: 0.0012 }); pencil(p, [-0.06, 0.068], -5, '#3f74b5', { length: 0.13 }); },
  4: (p) => { plan(p, 'parcels', -1, [0.075, 0.074], -9, '#d9553c'); },
  5: (p) => { plan(p, 'days', 1, [0.03, 0.074], -6, '#4a9150', 0.16); },
};

/** Paper that hangs on a wall or a door, its middle at (x, y); its picture faces +Z. */
function hung(p: Piece, name: string, w: number, h: number, [x, y]: Vec2, { turn = 0, off = 0.001, ...how }: Laid & { off?: number } = {}): void {
  p.b.place([x, y, off - p.d / 2], 0, () => { p.b.place([0, 0, 0], 0, () => { laid(p, name, w, h, [0, 0], { y: 0, columns: 5, rows: 7, rise: curled(0.0155, 1, -1, 0.66), ...how }); }, { pitch: 90 }); }, { roll: turn });
}
type Held = readonly [x: number, y: number, color: string, r?: number];
const held = (p: Piece, ...magnets: readonly Held[]): void => { for (const [x, y, color, r = 0.014] of magnets) magnet(p, [x, y, 0.0014 - p.d / 2], p.item.color ?? color, r); };

function wallCalendar(p: Piece): void {
  const { b, d } = p, brass = p.paint(BRASS), z = -d / 2;
  hung(p, kind(p) === 2 ? 'hanging-drawn' : 'hanging', 0.29, 0.385, [0, 0.1955], { off: 0.003, inks: [p.item.color ?? '#8fb0ae'], rise: both(curled(0.016, 1, -1), curled(0.012, -1, -1, 0.68)), columns: 10, rows: 12 });
  b.place([0, 0.389, z], 0, () => { b.lathe(brass, [0, 0, 0], [[0.008, 0], [0.0075, 0.002], [0, 0.003]], 12); }, { pitch: 90 });
  b.tube(brass, [[0, 0.387, z + 0.002], [0, 0.382, z + 0.007], [0, 0.383, z + 0.0125], [0, 0.392, z + 0.014]], 0.0017, { segments: 6, smooth: 2 });
}

const FRIDGE: Record<number, (p: Piece) => void> = {
  1: (p) => { hung(p, 'list', 0.125, 0.325, [0.002, 0.166], { turn: -1.5, columns: 4, rows: 9 }); held(p, [-0.003, 0.311, '#2f62ad', 0.016]); },
  2: (p) => { hung(p, 'visit', 0.25, 0.32, [0, 0.165], { turn: 0.8 }); held(p, [-0.1, 0.311, '#c2352b'], [0.104, 0.308, '#c2352b']); },
  3: (p) => { hung(p, 'meals', 0.22, 0.325, [0, 0.168], { turn: -0.7 }); held(p, [-0.09, 0.316, '#d9a32c'], [0.09, 0.315, '#3f7fb5'], [-0.1, 0.236, '#c2352b', 0.011], [-0.1, 0.108, '#4f9c60', 0.011]); },
  4: (p) => { hung(p, 'stars', 0.25, 0.31, [0, 0.16], { turn: 1, rise: curled(0.0155, -1, -1, 0.66) }); held(p, [-0.098, 0.3, '#4f9c60'], [0.098, 0.303, '#e08a2c']); },
  5: (p) => {
    const { b } = p, inks = ['#c2352b', '#2f62ad', '#e0a92c', '#4f9c60', '#8a55a5', '#e0772c'];
    for (let i = 0; i < 9; i++) {
      const c = i % 3, x = (c - 1) * 0.087 + about(p, 0.002), y = 0.29 - Math.floor(i / 3) * 0.114 + about(p, 0.002);
      hung(p, c === 2 ? 'card-done' : 'card', 0.074, 0.096, [x, y], { turn: about(p, 3), columns: 2, rows: 3, rise: curled(0.007, i % 2 ? -1 : 1, -1, 0.5) });
      b.place([x, y + 0.037, 0.0014 - p.d / 2], 0, () => { b.lathe(p.paint({ finish: 'gloss', color: inks[(i * 5 + 1) % 6]! }), [0, 0, 0], [[0.0085, 0], [0.0085, 0.0045], [0.007, 0.006], [0, 0.006]], 9); }, { pitch: 90 });
    }
  },
  6: (p) => {
    hung(p, 'dots', 0.17, 0.112, [0.014, 0.17], { turn: -24, color: '#e3cf8d', columns: 6, rows: 5, rise: curled(0.0145, 1, 0, 0.25) });
    p.b.place([-0.048, 0.252, 0.0018 - p.d / 2], 0, () => { p.b.quad(p.paint({ finish: 'gloss', color: '#d8c890' }, 'frosted'), [-0.034, -0.011, 0], [0.068, 0, 0], [0, 0.022, 0]); }, { roll: 32 });
  },
};
function fridgeNote(p: Piece): void {
  const name = typeof p.item.n === 'number' ? DRAWINGS[p.item.n - 1] : undefined;
  hung(p, name ? `note/${name}` : 'note', 0.19, 0.265, [0, 0.135], { turn: 1.2, color: '#f1e7cf' }); held(p, [0.002, 0.2575, '#e8bb2c', 0.0155]);
}

const one = (of: Record<number, (p: Piece) => void>) => (p: Piece): void => { (of[kind(p)] ?? of[1]!)(p); };
export const sheets: PieceSet = {
  'page-fan': { size: [0.36, 0.03, 0.28], mount: 'top', build: one(FANS) }, 'printed-sheet': { size: [0.32, 0.012, 0.24], mount: 'top', build: printedSheet }, 'week-planner': { size: [0.3, 0.018, 0.21], mount: 'top', build: one(PLANS) },
  'wall-calendar': { size: [0.3, 0.42, 0.015], mount: 'wall', build: wallCalendar }, 'fridge-sheet': { size: [0.26, 0.34, 0.012], mount: 'front', build: one(FRIDGE) }, 'fridge-note': { size: [0.2, 0.28, 0.012], mount: 'front', build: fridgeNote },
};
