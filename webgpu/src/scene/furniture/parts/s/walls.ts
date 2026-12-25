import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { DrawingName } from '../../../prints/names';
import type { Piece, PieceSet } from '../../kit';
import { about, LOOSE, outOfWall, rounded, slab, TAU, times } from '../c/common';
import { frame } from '../o/boards';
import { STEEL } from '../o/common';
import { pin } from './common';

const WHITE = '#faf8f2', SHEET: Surface = { finish: 'paper', color: '#ece8de' }, DIM: Surface = { finish: 'paper', color: '#a79f90' }, RED = '#c2392b', GREEN = '#3a8c54', PENCIL = '#8f9092', GOLD = '#bd8c37', LIT = { shade: () => 0.97 } as const, DARK = { shade: () => 0.62 } as const, FLAT = { bake: false } as const;
/** In front of a wall at -0.01. */
const PAPER = -0.0085;
const paper = (color: string): Surface => ({ finish: 'paper', color });
const chosen = (list: readonly ((p: Piece) => void)[]) => (p: Piece): void => { (list[(typeof p.item.n === 'number' ? p.item.n : 1) - 1] ?? list[0]!)(p); };

/** A flat outline facing +z. */
const shape = (p: Piece, color: Surface | Brush, points: readonly Vec2[], z: number, holes: readonly (readonly Vec2[])[] = []): void => { const lay = (list: readonly Vec2[]): Vec3[] => list.map(([x, y]) => [x, y, z]); p.b.polygon('batch' in color ? color : p.paint(color), lay(points), { ...FLAT, holes: holes.map(lay) }); };
const round = (x: number, y: number, r: number, n: number, ry = r): Vec2[] => times(n, (i): Vec2 => [x + Math.cos(i * TAU / n) * r, y + Math.sin(i * TAU / n) * ry]);
const panel = (x: number, y: number, w: number, h: number, r: number, steps = 3): Vec2[] => rounded(w, h, r, steps).map(([a, c]): Vec2 => [x + a, y + c]);
const patch = (p: Piece, color: string, x: number, y: number, w: number, h: number, z: number): void => { p.b.quad(p.paint(paper(color)), [x, y, z], [w, 0, 0], [0, h, 0], FLAT); };
/** A strip of masking tape across (x, y), `turn` in degrees. */
const strip = (p: Piece, [x, y, z]: Vec3, turn: number, long: number): void => { p.b.place([x, y, z + 0.0008], 0, () => { patch(p, '#d9c28c', -long / 2, -0.008, long, 0.016, 0); }, { roll: turn }); };
/** A round plate facing +z, `thick` before (x, y, z). */
const disc = (p: Piece, color: Surface, [x, y, z]: Vec3, r: number, thick: number, n = 12): void => { const m = p.b.segments(n, 8); p.b.cylinder(p.paint(color), [x, y, z], [x, y, z + thick], r, { segments: n, bevel: 0, caps: false }); shape(p, color, round(x, y, r, m), z + thick); };
/** A band of marker round an oval. */
const ringed = (p: Piece, x: number, y: number, rx: number, ry: number, z: number, wide = 0.0035, color = RED): void => { const n = p.b.segments(30, 14); shape(p, paper(color), times(n, (i): Vec2 => { const a = i * TAU / n, k = 1 + 0.05 * Math.sin(a * 2 + 1); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), z, [times(n, (i): Vec2 => { const a = i * TAU / n, k = 1 + 0.05 * Math.sin(a * 2 + 1); return [x + Math.cos(a) * (rx - wide) * k, y + Math.sin(a) * (ry - wide * (1 + 0.3 * Math.sin(a))) * k]; })]); };
/** A thread between two points, hanging or drawn `bow` to its left. */
function thread(p: Piece, color: string, a: Vec3, c: Vec3, bow = 0, lift = 0.002, r = 0.0011): void {
  const dx = c[0] - a[0], dy = c[1] - a[1], n = p.b.segments(bow ? 7 : 1, 1);
  p.b.tube(p.paint({ finish: 'cotton', color }), times(n + 1, (_, t): Vec3 => { const k = 4 * t * (1 - t); return [a[0] + dx * t - dy * bow * k, a[1] + dy * t + dx * bow * k, a[2] + (c[2] - a[2]) * t + lift * k]; }), r, { segments: 5, caps: false });
}

interface Hang { z?: number; tilt?: number; held?: 'pins' | 'tape' | 'top'; /** How far its corners stand off: lower left, lower right, upper left, upper right. */ lift?: readonly number[]; columns?: number; rows?: number }
/** A sheet hanging with its middle at (x, y), and what holds it. Its dark back shows as a line of shade along the lower edges. Returns how far before the wall it lies at a place. */
function hang(p: Piece, front: Brush, [x, y]: Vec2, w: number, h: number, { z = PAPER, tilt = 0, held, lift = [0.007, 0.009, 0.003, 0.004], columns = 12, rows = 8 }: Hang = {}): (x: number, y: number) => number {
  const { b } = p, from = p.random() * 6, reach = Math.min(w, h) * 0.42, back = p.paint(DIM), e = held === 'tape' ? 0.007 : Math.min(0.02, w * 0.1);
  const rise = (a: number, c: number): number => 0.0008 * (1 + Math.sin(a * 5 + from) * Math.sin(c * 4 + from)) + lift.reduce((sum, k, i) => sum + k * Math.pow(Math.max(0, 1 - Math.max(0, (i % 2 ? w / 2 - a : a + w / 2) + (i > 1 ? h / 2 - c : c + h / 2)) / reach), 2), 0);
  b.place([x, y, z], 0, () => {
    b.grid(front, columns, rows, (u, v) => { const a = (u - 0.5) * w, c = (v - 0.5) * h; return [a, c, rise(a, c)]; }, LIT);
    b.grid(back, columns, rows, (u, v) => { const a = (u - 0.5) * w, c = (v - 0.5) * h; return [a * (1 + 0.0012 / w) + 0.0008, c * (1 + 0.0012 / h) - 0.0014, rise(a, c) - 0.0012]; }, DARK);
    if (held === 'top') pin(p, [0, h / 2 - 0.012, rise(0, h / 2)], GOLD);
    else if (held) for (const i of [0, 1, 2, 3]) {
      const sx = i % 2 ? 1 : -1, sy = i > 1 ? 1 : -1, a = sx * (w / 2 - e), c = sy * (h / 2 - e);
      if (held === 'pins') b.roughly(0.75, () => { pin(p, [a, c, rise(a, c)], GOLD); }); else strip(p, [a, c, rise(sx * w / 2, sy * h / 2)], sx * sy * -45 + about(p, 6), 0.042);
    }
  }, { roll: tilt });
  return (a, c) => z + rise(a - x, c - y);
}
/** A small card that curls up at its foot, with its shade behind it and `lines` of writing. */
function note(p: Piece, front: Brush, [x, y, z]: Vec3, w: number, h: number, curl: number, tilt: number, lines = 0): void {
  const { b } = p, at = (u: number, v: number, down = 0): Vec3 => [(u - 0.5) * w + down * 0.6, (v - 0.5) * h - down, curl * Math.pow(1 - v, 2) * (down ? 0.55 : 1) - down * 0.4];
  b.place([x, y, z], 0, () => {
    b.grid(p.paint(DIM), 1, 2, (u, v) => at(u, v, 0.0018), DARK); b.grid(front, 1, 4, (u, v) => at(u, v), LIT);
    for (let i = 0; i < lines; i++) { const v = 0.74 - i * 0.2; b.quad(p.paint(paper('#6f7173')), [-w * 0.4, (v - 0.5) * h, curl * Math.pow(1.03 - v, 2) + 0.0007], [w * (i ? 0.4 + p.random() * 0.2 : 0.74), 0, 0], [0, 0.003, 0], FLAT); }
  }, { roll: tilt });
}
/** A picture behind a thin black frame. */
function framed(p: Piece, front: Brush | Surface, [x, y]: Vec2, w: number, h: number, wide = 0.009): void {
  p.b.place([x, y, 0], 0, () => { frame(p, p.paint({ finish: 'ebony', color: '#26231f' }), w, h, wide, 0.016, -0.01, 0.0025); p.b.quad('batch' in front ? front : p.paint(front), [wide / 2 - w / 2, wide / 2 - h / 2, -0.003], [w - wide, 0, 0], [0, h - wide, 0], FLAT); });
}

/** The large sheet's size and middle, and a place on its print, counted in its heights from the upper left. */
const W = 0.676, H = 0.43, MIDDLE: Vec2 = [0, 0.225], on = (u: number, v: number, z: number): Vec3 => [u * H - W / 2, MIDDLE[1] + H / 2 - v * H, z];
const sheet = (name: string, held: Hang['held'], color = WHITE) => (p: Piece): ((x: number, y: number) => number) => hang(p, p.print(`walls:${name}`, [color], W / H, 'paper'), MIDDLE, W, H, { held });

function planner(p: Piece): void {
  const before = sheet('planner', 'tape')(p);
  const colors = ['#e8c665', '#dc8f78', '#92b7d1', '#a5bf90', '#c3a6c4'];
  ['10110', '01101', '11010', '01001', '10010', '01100'].forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '0') return;
    const [x, y] = on(W / H * (0.03 + 0.188 * (i + 0.5)) + about(p, 0.012), 0.205 + 0.14 * j + about(p, 0.008), 0);
    note(p, p.paint(paper(colors[(i * 2 + j * 3) % 5]!)), [x, y, before(x, y) + 0.001], 0.098 + about(p, 0.006), 0.043, 0.007, about(p, 3.5), 2);
  }));
}
/** Four pages with their picture blocks, the third with a ringed paragraph. */
function proofs(p: Piece): void {
  const w = 0.166, h = 0.249;
  [['#d9a441', '#c2562f'], ['#7fa6b8', '#33586f'], ['#c9634b', '#eec9a0'], ['#8fa678', '#4b6a4c']].forEach(([a, c], i) => {
    const x = -0.264 + i * 0.176, y = 0.225 + about(p, 0.006), tilt = about(p, 1.1);
    hang(p, p.print('walls:proof', i === 2 ? [WHITE, RED] : [WHITE], w / h, 'paper'), [x, y], w, h, { held: 'top', tilt, columns: 4, rows: 8, lift: [0.008, 0.01, 0.002, 0.002] });
    p.b.place([x, y, -0.006], 0, () => { patch(p, a!, -0.42 * w, 0.02, 0.84 * w, 0.083, 0.0004); shape(p, paper(c!), i % 2 ? [[-0.42 * w, 0.02], [0.42 * w, 0.02], [0.42 * w, 0.045], [0.2 * w, 0.062], [-0.05 * w, 0.04], [-0.25 * w, 0.055], [-0.42 * w, 0.038]] : round(0.02 - i * 0.012, 0.06, 0.028, p.b.segments(24, 14)), 0.0009); }, { roll: tilt });
  });
}
/** A thick card with its stub behind punched holes. */
function ticket(p: Piece): void {
  const { b } = p, w = 0.7, h = 0.3, x = w * 0.235, n = b.segments(5, 3), bite = (cx: number, cy: number, r: number, from: number, sweep: number): Vec2[] => times(n + 1, (_, t): Vec2 => { const a = (from - sweep * t) * TAU / 4; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const rim = [...bite(-w / 2, -h / 2, 0.024, 1, 1), ...bite(x, -h / 2, 0.012, 2, 2), ...bite(w / 2, -h / 2, 0.024, 2, 1), ...bite(w / 2, h / 2, 0.024, 3, 1), ...bite(x, h / 2, 0.012, 4, 2), ...bite(-w / 2, h / 2, 0.024, 4, 1)], holes = times(11, (i) => round(x, -0.12 + i * 0.024, 0.0046, b.segments(7, 5)).reverse()), card = p.paint(paper('#e6d8b6'));
  b.place([0, 0.225, 0.0002], 0, () => {
    shape(p, p.print('walls:ticket', ['#efe2c2'], w / h, 'paper'), rim, 0, holes);
    shape(p, DIM, rim.map(([a, c]): Vec2 => [a + 0.0008, c - 0.0018]), -0.0026, holes);
    rim.forEach(([a, c], i) => { const [u, v] = rim[(i + 1) % rim.length]!; if (Math.hypot(u - a, v - c) > 1e-4) b.quad(card, [a, c, -0.0026], [u - a, v - c, 0], [0, 0, 0.0026], FLAT); });
    for (const [a, c] of [[-0.31, 0.118], [0.13, 0.118], [0.31, 0.118]] as const) pin(p, [a, c, 0], GOLD);
  }, { pitch: -1 });
}
function world(p: Piece): void {
  hang(p, p.print('walls:world', [WHITE], W / H, 'paper'), MIDDLE, W, H, { held: 'tape', columns: 8, rows: 6 });
  const pins = [[0.257, 0.492], [0.396, 0.469], [0.453, 0.621], [0.563, 0.709], [0.693, 0.584], [0.873, 0.473], [0.905, 0.639], [1.068, 0.534], [1.321, 0.496]].map(([u, v]) => on(u!, v!, -0.0072)), west = on(0.737, 0.415, -0.0072), up = ([x, y, z]: Vec3): Vec3 => [x, y, z + 0.0045];
  p.b.roughly(0.65, () => { for (const at of pins) pin(p, at, GOLD); pin(p, west, GREEN); });
  pins.forEach((at, i) => { const next = pins[i + 1]; if (next) thread(p, RED, up(at), up(next), next[0] > at[0] ? 0.2 : -0.2, 0.004); });
  thread(p, '#4f9a5c', up(pins[1]!), up(west), 0.24, 0.004, 0.0014);
}
/** Six photographs over the fields of their sheet. */
function photos(p: Piece): void {
  sheet('prints', 'pins')(p);
  ['wheel', 'goat', 'can', 'meadow', 'barn', 'wedge'].forEach((name, i) => {
    const w = 0.157, h = 0.113, [x, y] = on([0.275, 0.77, 1.26][i % 3]!, i < 3 ? 0.23 : 0.7, 0), tilt = about(p, 1.6);
    p.b.place([x, y, -0.0055], 0, () => {
      patch(p, '#efece4', -w / 2 - 0.003, -h / 2 - 0.003, w + 0.006, h + 0.006, 0);
      p.b.quad(p.print(`walls:${name}`, ['#d8d2c4'], w / h, 'gloss'), [-w / 2, -h / 2, 0.0005], [w, 0, 0], [0, h, 0], FLAT);
      strip(p, [0, h / 2 + 0.003, 0.0004], about(p, 8), 0.034);
    }, { roll: tilt });
  });
}
/** A seat seen from the front and an arrow, `side` -1 to the left, in white enamel. */
function signs(p: Piece): void {
  const { b } = p, white: Surface = { finish: 'porcelain', color: '#efede6' }, a = 0.335;
  for (const [side, color] of [[-1, '#2c5f9b'], [1, '#d8772a']] as const) b.place([side * 0.178, 0.225 + side * 0.002, -0.01], 0, () => {
    outOfWall(b, [0, 0, 0.002], () => { slab(b, p.paint({ finish: 'porcelain', color }), [0, 0], a, a, 0.026, 0, 0.006, { ease: 0.0035, corners: 4 }); });
    const z = 0.0083, k = 0.14, y = -0.03; shape(p, white, panel(0, 0, a - 0.024, a - 0.024, 0.018, 4), z, [[...panel(0, 0, a - 0.034, a - 0.034, 0.013, 4)].reverse()]);
    for (const [x0, y0, w, h, r] of [[0, 0.8, 0.72, 0.74, 0.17], [0, 0.29, 0.66, 0.17, 0.05], [-0.49, 0.36, 0.17, 0.66, 0.08], [0.49, 0.36, 0.17, 0.66, 0.08], [0, 0.09, 0.66, 0.12, 0.03]] as const) shape(p, white, panel(x0 * k, y + y0 * k, w * k, h * k, r * k, 3), z);
    shape(p, white, ([[1, 0], [0.45, 0.42], [0.45, 0.15], [-1, 0.15], [-1, -0.15], [0.45, -0.15], [0.45, -0.42]] as const).map(([u, v]): Vec2 => [side * u * 0.075, -0.09 + side * v * 0.075]), z);
    b.roughly(0.75, () => { for (const x of [-1, 1]) b.cylinder(p.paint(STEEL), [x * 0.148, 0.148, 0.007], [x * 0.148, 0.148, 0.0105], 0.0045, { segments: 8, bevel: 0.0015 }); });
  });
}
/** A map pin as a sign, with or without its hole. */
function pins(p: Piece): void {
  const n = p.b.segments(22, 12), r = 0.064, drop: Vec2[] = [...times(n + 1, (_, t): Vec2 => { const a = -0.62 + t * (Math.PI + 1.24); return [Math.cos(a) * r, 0.045 + Math.sin(a) * r]; }), [-0.022, -0.055], [0, -0.092], [0.022, -0.055]];
  for (const side of [-1, 1]) {
    framed(p, paper(WHITE), [side * 0.176, 0.225], 0.336, 0.336);
    p.b.place([side * 0.176, 0.225, -0.0025], 0, () => { shape(p, paper('#2d64a0'), drop, 0, side > 0 ? [round(0, 0.045, 0.026, p.b.segments(18, 9)).reverse()] : []); });
  }
}
const SHEETS = [planner, sheet('chart', 'pins'), proofs, sheet('boxes', 'tape'),
  (p: Piece): void => { const before = sheet('plans', 'pins')(p); for (const [u, color] of [[0.43, '#2f8a4a'], [0.95, '#e3ae22'], [1.46, '#e3ae22']] as const) { const [x, y] = on(u, 0.878, 0); shape(p, { finish: 'gloss', color }, round(x, y, 0.0165, p.b.segments(16, 9)), before(x, y) + 0.0016); } },
  sheet('park', 'pins', '#efe3c6'), ticket, world, photos, sheet('table', 'pins'), signs, pins];

/** One printed poster filling the size, or a smaller one at (x, y). */
const poster = (name: string, inks: readonly string[] = [WHITE], w = 0.478, h = 0.631, x = 0, y = 0.33) => (p: Piece): void => { hang(p, p.print(`walls:${name}`, inks, w / h, 'paper'), [x, y], w, h, { held: 'tape', tilt: about(p, 0.5), lift: [0.011, 0.008, 0.001, 0.002], columns: 8, rows: 10 }); };
/** Film with square holes along both edges, curling at its ends. */
function film(p: Piece): void {
  const { b } = p, h = 0.655, w = 0.232, n = Math.max(8, Math.round(16 * b.quality)), step = h / n, black = p.paint({ finish: 'rubber', color: '#0e0f11' }), bend = (y: number): number => -0.0075 + 0.013 * Math.pow(Math.max(0, Math.abs(y / h - 0.5) * 2.6 - 0.3), 2), at = (x: number, y: number): Vec3 => [x, y, bend(y)];
  const strip2 = (x0: number, x1: number): void => { b.grid(black, 1 / b.quality, n / b.quality, (u, v) => at(x0 + (x1 - x0) * u, v * h), LIT); }, hole = 0.0145, edge = 0.007;
  for (const side of [-1, 1]) {
    const x0 = side * w / 2, x1 = x0 - side * edge, x2 = x1 - side * hole; strip2(Math.min(x0, x1), Math.max(x0, x1));
    for (let i = 0; i < n; i++) { const y = i * step, k = (step - hole * 1.2) / 2, l = Math.min(x1, x2); for (const [a, c] of [[y, y + k], [y + step - k, y + step]] as const) b.grid(black, 1 / b.quality, 1 / b.quality, (u, v) => at(l + hole * u, a + (c - a) * v), LIT); }
  }
  strip2(-w / 2 + edge + hole, w / 2 - edge - hole);
  const picture = p.print('walls:seaside', ['#e8e2d0'], 1.5, 'gloss'), bar = p.paint(paper('#e6dfcb')), lay = (brush: Brush, x: number, y: number, high: number): void => { b.quad(brush, [x, y, bend(y) + 0.0009], [-2 * x, 0, 0], [0, high, bend(y + high) - bend(y)], FLAT); };
  for (let i = 0; i < 4; i++) { const y = h - 0.126 - i * 0.16; lay(picture, -0.08, y, 0.107); if (i === 2) ringed(p, 0, y - 0.019, 0.076, 0.0165, bend(y - 0.036) + 0.0009, 0.0048, '#d8301f'); else lay(bar, -0.055, y - 0.0255, 0.013); }
}
const POSTERS = [poster('market'), poster('warehouse'), poster('snow'), poster('dancers'),
  (p: Piece): void => { poster('festival', [WHITE], 0.228, 0.301, -0.123)(p); poster('festival', [WHITE, '#c8442f'], 0.228, 0.301, 0.123)(p); },
  poster('court', [WHITE, '#ecb765', '#584260', '#3d3048']),
  (p: Piece): void => { ([['tower', -0.127, 0.495], ['balloon', 0.127, 0.495], ['train', 0, 0.165]] as const).forEach(([name, x, y]) => { framed(p, p.print(`walls:film-${name}`, ['#1d2c4a'], 0.7576, 'paper'), [x, y], 0.242, 0.316); }); },
  poster('hearts', [WHITE], 0.48, 0.346), poster('cinema'), film];

/** A board in a thin pale frame; what is pinned to it lies at z = 0. */
function board(p: Piece, face: Surface, build: () => void): void {
  const { b, w, h, d } = p, z = -d / 2;
  b.box(p.paint(face), [-w / 2 + 0.008, 0.008, z], [w / 2 - 0.008, h - 0.008, z + 0.013], { skip: ['N'], occlude: false });
  b.place([0, h / 2, 0], 0, () => { frame(p, p.paint({ finish: 'whiteOak', color: '#d6bd95' }), w, h, 0.018, 0.021, z, 0.003); });
  b.place([0, h / 2, z + 0.0135], 0, build);
}
const CORK: Surface = { finish: 'cork', color: '#bd9160' }, HEADS = ['#c33b32', '#e2b13b', '#3d6f9a', '#efece4'];
/** Three columns of cards, the fourth on its way into the next. */
function kanban(p: Piece): void {
  board(p, CORK, () => {
    for (const x of [-0.104, 0.104]) { thread(p, '#efebe0', [x, 0.2, 0.003], [x + 0.002, -0.2, 0.003], 0, 0, 0.0013); for (const y of [0.2, -0.2]) pin(p, [x, y, 0], '#efece4'); }
    const cards: readonly (readonly [DrawingName, number, number, boolean?])[] = [['garage-door', -0.21, 0.137], ['lantern', -0.206, -0.002], ['window-bench', -0.212, -0.14], ['planter', -0.1, 0.066], ['hinge', 0.004, 0.15], ['skylights', 0.012, -0.112, true], ['chest', 0.21, 0.138, true], ['bicycle', 0.206, 0, true], ['sundial', 0.212, -0.138, true]];
    cards.forEach(([name, x, y, done], i) => {
      const w = 0.142, h = 0.112, tilt = about(p, 4);
      note(p, p.print(`walls:card/${name}`, done ? [WHITE, '#2f8a4a'] : [WHITE], w / h, 'paper'), [x, y, 0.0015 + (i === 3 ? 0.003 : 0)], w, h, 0.011 + p.random() * 0.007, tilt);
      pin(p, [x + about(p, 0.01), y + h / 2 - 0.011, 0.002 + (i === 3 ? 0.003 : 0)], HEADS[i % 3]!);
    });
  });
}
/** Six samples of wood, all but the palest with their label. */
function woods(p: Piece): void {
  board(p, { finish: 'paint', color: '#b4b4af' }, () => {
    ([['pine', '#ead9b8'], ['oak', '#d3a15f'], ['oak', '#b57a42'], ['cherry', '#8e4a2e'], ['walnut', '#5c3d2a'], ['ebony', '#110e0c']] as const).forEach(([finish, color], i) => {
      const x = (i % 3 - 1) * 0.194 + about(p, 0.003), y = i < 3 ? 0.114 : -0.092, w = 0.158, h = 0.126;
      p.b.place([x, y, 0], 0, () => {
        p.b.box(p.paint({ finish, color }), [-w / 2, -h / 2, 0], [w / 2, h / 2, 0.011], { bevel: 0.0025, skip: ['N'], occlude: false });
        if (i > 0) { patch(p, '#f1eee5', -0.037, -h / 2 - 0.03, 0.074, 0.022, 0.0012); for (const [k, long] of [[-0.0165, 0.05], [-0.0235, 0.03]] as const) patch(p, PENCIL, -0.028, -h / 2 + k + 0.0025, long, 0.0025, 0.0018); }
      }, { roll: about(p, 0.7) });
    });
  });
}
/** The plan of a workshop; threads lead from one bench to a chart and to a small drawing. */
function floorPlan(p: Piece): void {
  board(p, CORK, () => {
    const w = 0.4, h = 0.3, x = -0.085; hang(p, p.print('walls:workshop', [WHITE], w / h, 'paper'), [x, 0.01], w, h, { z: 0.0012, held: 'pins', columns: 8, rows: 6, lift: [0.008, 0.005, 0.002, 0.002] });
    const bench: Vec3 = [x + 0.03, 0.058, 0.007];
    note(p, p.print('walls:curve', [WHITE], 1.34, 'paper'), [0.215, 0.118, 0.0016], 0.128, 0.0955, 0.01, -3); pin(p, [0.215, 0.157, 0.002], HEADS[2]!);
    note(p, p.print('drawing:gear', ['#f6efd9'], 1, 'paper'), [0.218, -0.092, 0.0016], 0.066, 0.066, 0.008, 5); pin(p, [0.218, -0.067, 0.002], HEADS[2]!);
    pin(p, bench, '#dd7a2c'); for (const [a, c] of [[0.17, 0.09], [0.196, -0.075]] as const) { pin(p, [a, c, 0.003], '#dd7a2c'); thread(p, '#e07f2d', [bench[0], bench[1], 0.0115], [a, c, 0.0075], 0.03, 0, 0.0014); }
  });
}

/** A key on a split ring that hangs from (0, 0), and behind it a round tag. */
function key(p: Piece, tag: string, metal: Surface, lean: number): void {
  const { b } = p, m = b.segments(12, 8), bow = 0.0135, brush = p.paint(metal);
  shape(p, STEEL, round(0, -0.0085, 0.0125, m), 0, [round(0, -0.0085, 0.0099, m).reverse()]);
  b.place([0.004, -0.019, -0.0045], 0, () => { disc(p, { finish: 'gloss', color: tag }, [0, -0.02, 0], 0.0185, 0.003, 16); shape(p, STEEL, round(0, -0.0055, 0.0032, 7), 0.0034); }, { roll: lean + 38 });
  b.place([-0.002, -0.018, 0.001], 0, () => {
    const outline: Vec2[] = [...times(m, (_, t): Vec2 => { const a = -1.32 + t * (TAU - 0.5); return [Math.cos(a) * bow, -0.011 + Math.sin(a) * bow]; }), [-0.0034, -0.062], [0, -0.066], [0.0034, -0.062], [0.0034, -0.058], [0.0082, -0.056], [0.0082, -0.051], [0.005, -0.049], [0.0082, -0.046], [0.0082, -0.041], [0.0034, -0.039]];
    shape(p, brush, outline, 0.0012, [round(0, -0.0045, 0.0042, 7).reverse()]);
    if (b.quality > 0.7) outline.forEach(([x, y], i) => { const [u, v] = outline[(i + 1) % outline.length]!; b.quad(brush, [x, y, -0.0012], [u - x, v - y, 0], [0, 0, 0.0024], FLAT); });
  }, { roll: lean });
}
function keyBoard(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, face = z + 0.018, brass = p.paint({ finish: 'brass', color: '#d9ab4e' });
  b.box(p.paint({ finish: 'oak', color: '#a97843' }), [-w / 2, 0, z], [w / 2, h, face], { bevel: 0.004, skip: ['N'], occlude: false });
  ['roller', 'clipboard', 'brush'].forEach((name, i) => {
    const x = (i - 1) * 0.118;
    patch(p, '#a79f90', x - 0.0342, 0.1435, 0.0702, 0.0702, face + 0.0006); b.quad(p.print(`walls:${name}`, [WHITE], 1, 'paper'), [x - 0.035, 0.1445, face + 0.0014], [0.07, 0, 0], [0, 0.07, 0], FLAT);
    b.place([x, 0.121, face], 0, () => { b.lathe(brass, [0, 0, 0], [[0.0125, 0], [0.0105, 0.004], [0, 0.0065]], 11, 70); }, { pitch: 90 });
    b.tube(brass, [[x, 0.119, face + 0.003], [x, 0.106, face + 0.015], [x, 0.103, face + 0.0235], [x, 0.119, face + 0.031]], 0.003, { segments: 6, smooth: b.quality > 0.7 ? 2 : 0, taper: (t) => 1 + t * 0.35 });
    if (i < 2) b.place([x, 0.1055, face + 0.0225], 0, () => { key(p, i ? '#2f6f96' : '#b93a22', i ? { finish: 'steel' } : { finish: 'brass', color: '#d9ab4e' }, i ? 3 : -4); });
  });
}

/** A print on a stiff card, standing on its lower edge at the origin and leaning back by `lean` degrees. */
function standing(p: Piece, name: string, inks: readonly string[], w: number, h: number, [x, y, z]: Vec3, lean: number, turn = 0): void {
  p.b.place([x, y, z], turn, () => { p.b.box(p.paint(SHEET), [-w / 2, 0, -0.0022], [w / 2, h, 0], LOOSE); p.b.quad(p.print(`walls:${name}`, inks, w / h, 'paper'), [-w / 2, 0, 0.0006], [w, 0, 0], [0, h, 0], FLAT); }, { pitch: -lean });
}
/** A wooden block with a slot along its top, its middle at (x, z). */
const block = (p: Piece, x: number, z: number, w: number, d: number, h: number, turn = 0): void => {
  const s = 0.003, e = 0.0022; p.b.place([x, 0, z], turn, () => p.b.sweep(p.paint({ finish: 'oak', color: '#c39a66' }), [[-d / 2, 0], [-d / 2, h - e], [e - d / 2, h], [-s, h], [-s * 0.6, h * 0.4], [s * 0.6, h * 0.4], [s, h], [d / 2 - e, h], [d / 2, h - e], [d / 2, 0]], [[-w / 2, 0, 0], [w / 2, 0, 0]]));
};
const STANDS = [
  (p: Piece): void => { for (const [x, z, h, turn] of [[-0.133, 0.0, 0.26, 4], [0.055, 0.012, 0.16, -3], [0.182, 0.022, 0.08, -8]] as const) { const w = h * 0.72, k = 0.022 + h * 0.05; block(p, x, z, w * 0.62, 0.028 + h * 0.1, k, turn); standing(p, 'abstract', [WHITE], w, h - k * 0.45, [x, k * 0.42, z], 3, turn); } },
  (p: Piece): void => {
    const { b } = p, a = 0.262;
    b.place([-0.07, 0, -0.012], 5, () => {
      b.place([0, a / 2, 0], 0, () => { frame(p, p.paint({ finish: 'oak', color: '#b98a55' }), a, a, 0.018, 0.016, -0.004, 0.003); b.box(p.paint(paper('#8d7a5e')), [0.006 - a / 2, 0.006 - a / 2, -0.004], [a / 2 - 0.006, a / 2 - 0.006, 0.002], { ...LOOSE, skip: ['S'] }); b.quad(p.print('walls:tower-square', [WHITE], 1, 'paper'), [0.012 - a / 2, 0.012 - a / 2, 0.004], [a - 0.024, 0, 0], [0, a - 0.024, 0], FLAT); });
      b.box(p.paint({ finish: 'oak', color: '#a87c4b' }), [-0.022, 0.002, -0.0075], [0.022, a * 0.72, -0.0045], LOOSE);
    }, { pitch: -11 });
    standing(p, 'tower', [WHITE], 0.142, 0.2046, [0.122, 0.0005, 0.052], 17, -7);
  },
  (p: Piece): void => {
    const { b } = p, w = 0.455, h = 0.235; block(p, 0, 0.004, 0.34, 0.06, 0.026);
    b.place([0, 0.012, 0.004], 0, () => {
      b.box(p.paint(paper('#8f9294')), [-w / 2, 0, -0.0045], [w / 2, h, 0], { bevel: 0.001, bake: false, occlude: false });
      for (const [x, inks] of [[-0.111, ['#cfdde4', '#4f6a80']], [0.111, ['#f0b268', '#6b4350']]] as const) { patch(p, '#ece8de', x - 0.1005, 0.0245, 0.201, 0.187, 0.0006); b.quad(p.print('walls:court', [WHITE, ...inks], 0.2 / 0.186, 'paper'), [x - 0.1, 0.025, 0.0014], [0.2, 0, 0], [0, 0.186, 0], FLAT); }
    }, { pitch: -5 });
  },
];

export const walls: PieceSet = {
  'wall-sheet': { size: [0.7, 0.45, 0.02], mount: 'wall', mountY: 1.25, build: chosen(SHEETS) },
  poster: { size: [0.5, 0.66, 0.02], mount: 'wall', mountY: 1.2, build: chosen(POSTERS) },
  'task-board': { size: [0.64, 0.46, 0.035], mount: 'wall', mountY: 1.25, build: chosen([kanban, woods, floorPlan]) },
  'key-board': { size: [0.38, 0.24, 0.05], mount: 'wall', mountY: 1.4, build: keyBoard },
  'picture-stand': { size: [0.46, 0.28, 0.2], mount: 'top', build: chosen(STANDS) },
};
