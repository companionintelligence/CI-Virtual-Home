import type { Brush, Finish, Vec2, Vec3 } from '../geometry/MeshBuilder';
import { blend, lightnessOf } from '../house/surfaces';
import type { Piece, PieceDef, PieceSet } from './kit';
import { braided, cowhide, pleats, pole, rings, rug, shaggy, under, wool, yarns } from './parts/a/cloth';
import { inset, level, made, ripple, roundRect, spread } from './parts/a/shape';
import { pillow } from './parts/a/upholstery';

const wallOf = (p: Piece): number => -p.d / 2;

/** A pair of lined curtains drawn aside, from just under the ceiling to the floor, sometimes with sheers behind them; `sheer` false keeps those away. */
const curtains = made((k, p) => {
  const { w, h, palette, random } = p, wall = wallOf(p), z = wall + 0.12, top = Math.max(Math.min(h + 0.03, p.ceiling - 0.06), Math.min(p.ceiling - 0.11, h * 1.32)), color = p.item.color ?? palette.fabric2.color ?? '#d8cdb8', kind = random(), cloth: Finish = lightnessOf(color) > 0.66 || (kind >= 0.6 && kind < 0.82) ? 'cotton' : kind < 0.6 ? 'linen' : 'velvet', drape = k.paint({ finish: cloth, color }, 'thin'), tied = random() < 0.25 && !['modern', 'scandi', 'industrial'].includes(palette.style) && p.item.y === undefined, veiled = p.item.sheer !== false && random() < 0.5 && w > 0.9;
  const hung = pole(k, p, w, top, z, wall), each = Math.min(w * 0.32, 0.78), folds = Math.max(3, Math.round(each / 0.105)), head = top - (hung === 'track' ? 0.006 : hung === 'pipe' ? -0.034 : 0.03), narrow = w < 0.75, sides = narrow ? [random() < 0.5 ? -1 : 1] : [-1, 1], wide = narrow ? w * 0.5 : each;
  k.hanging(() => {
    for (const s of sides) {
      // One is drawn a little further than the other.
      const drawn = wide * (narrow ? 1 : 0.86 + random() * 0.26), x0 = s < 0 ? -w / 2 + 0.015 : w / 2 - 0.015 - drawn, x1 = x0 + drawn;
      pleats(k, drape, { x0, x1, y0: 0.006, y1: head, z, folds, depth: Math.min(0.042, wide / folds * 0.42), random, pinched: hung === 'pole', tie: tied ? { y: 0.98, side: s as 1 | -1 } : null });
      if (hung === 'pole') rings(k, k.paint(palette.metal), spread(folds, x0 + drawn / folds * 0.5, x1 - drawn / folds * 0.5), top, z, 0.021);
    }
  });
  if (veiled && !narrow) {
    const sheer = k.paint({ finish: 'sheer', color: lightnessOf(color) > 0.8 ? '#f7f4ec' : '#f1ede3' }, 'thin'), rail = wall + 0.055, reach = Math.min(w * 0.4, each + 0.34);
    k.brick(k.paint({ finish: 'aluminium', color: '#dedbd3' }), [-w / 2 + 0.03, top - 0.018, rail - 0.006], [w / 2 - 0.03, top - 0.004, rail + 0.006], { bevel: 0.001 });
    k.hanging(() => { for (const s of [-1, 1]) pleats(k, sheer, { x0: s < 0 ? -w / 2 + 0.03 : w / 2 - 0.03 - reach, x1: s < 0 ? -w / 2 + 0.03 + reach : w / 2 - 0.03, y0: 0.02, y1: top - 0.016, z: rail, folds: Math.max(4, Math.round(reach / 0.085)), depth: 0.0115, random, pinched: false, rows: 3 }); });
  }
});

/** One short gathered panel on a slim rod across the lower half of a window. */
const cafe = made((k, p) => {
  const { w, h, palette, random } = p, wall = wallOf(p), z = wall + 0.045, color = p.item.color ?? '#efe9dc', cloth = k.paint({ finish: random() < 0.6 ? 'linen' : 'cotton', color }, 'thin'), y = h - 0.02;
  pole(k, p, w - 0.03, y, z, wall, true);
  const wide = w > 0.7, gap = wide ? 0.035 : 0, half = (w - 0.05 - gap) / (wide ? 2 : 1);
  k.hanging(() => { for (const s of wide ? [-1, 1] : [0]) { const x0 = s === 0 ? -half / 2 : s < 0 ? -w / 2 + 0.025 : gap / 2, folds = Math.max(4, Math.round(half / 0.068)); pleats(k, cloth, { x0, x1: x0 + half, y0: 0.004, y1: y - 0.012, z, folds, depth: 0.0125, random, pinched: false, rows: 3 }); rings(k, k.paint(palette.metal), spread(Math.max(3, Math.round(folds / 2)), x0 + half / folds * 0.5, x0 + half - half / folds * 0.5), y, z, 0.0115); } });
});

const cushions = made((k, p) => {
  const { w, d, palette, random } = p, size = Math.min(0.44, w / 1.5), n = w < 0.75 ? 2 : w < 1.45 ? 3 : 4, own = p.item.color, brushes = [k.paint({ finish: 'linen', color: palette.fabric.color ?? '#b9ae9c' }), k.paint({ finish: 'velvet', color: palette.accent }), k.paint({ finish: 'cotton', color: blend(palette.accent, '#efe6d6', 0.55) })], mine = own ? k.paint({ finish: 'velvet', color: own }) : null, welt = k.paint({ finish: 'cotton', color: blend(palette.accent, '#3a322b', 0.3) });
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + size * 0.5 + (w - size) * i / (n - 1), front = i % 2 === 1, s = size * (front ? 0.88 : 1) * (0.97 + random() * 0.06);
    k.at([x + (random() - 0.5) * 0.02, 0.005, -d / 2 + (front ? 0.15 : 0.06)], () => pillow(k, mine && i === Math.floor(n / 2) ? mine : brushes[(i + Math.floor(random() * 2)) % 3]!, s, s, 0.14, { random, chop: random() < 0.5 ? 0.06 : 0, welt: i === 0 ? welt : null }), { pitch: -9 - random() * 4, turn: (random() - 0.5) * 14, roll: (random() - 0.5) * 7 });
  }
});

/** A thick throw folded in three, its last edge to the front with the fringe hanging from it. */
const throwBlanket = made((k, p) => {
  const { w, d, palette, random } = p, cloth = k.paint(p.own(random() < 0.5 ? 'wool' : 'knit', palette.fabric2.color ?? '#c9b79c')), phone = k.b.quality < 0.75, layers = 3, t = 0.082 / layers, thick = t * 0.52, wave = ripple(random, 0.3), fine = ripple(random, 0.13), z0 = -d / 2 + 0.024, z1 = d / 2 - 0.066, bends = phone ? 3 : 5, flats = phone ? 3 : 6, ends0 = random() * 6, ends1 = random() * 6, slide = (random() - 0.5) * 0.09, middle = (z0 + z1) / 2;
  // The middle line of the cloth seen from the side, [z, y], from its lowest edge at the back to and fro up to the last one.
  const line: Vec2[] = [], layer: number[] = [];
  for (let i = 0; i < layers; i++) {
    const s = i % 2 ? -1 : 1, [from, to] = s > 0 ? [z0, z1] : [z1, z0], y = t * (i + 0.5), short = i === layers - 1 ? -0.016 - random() * 0.012 : (i * 7 % 5 - 2) * 0.005 + (random() - 0.5) * 0.016;
    for (let q = 0; q <= flats; q++) { line.push([from + (to - s * short - from) * q / flats, y]); layer.push(i); }
    if (i < layers - 1) for (let q = 1; q < bends; q++) { const a = q / bends * Math.PI; line.push([to - s * short + s * Math.sin(a) * t * 0.72, y + t / 2 - Math.cos(a) * t / 2]); layer.push(i + q / bends); }
  }
  const n = line.length, out = line.map((_, i): Vec2 => { const [az, ay] = line[Math.max(0, i - 1)]!, [cz, cy] = line[Math.min(n - 1, i + 1)]!, l = Math.hypot(cz - az, cy - ay) || 1; return [-(cy - ay) / l, (cz - az) / l]; });
  /** Where the cloth lies `u` across from -1 to 1: it settles toward its edges, and no two layers end at the same place. */
  const at = (i: number, u: number, side: number): Vec3 => {
    const [z, y] = line[i]!, up = layer[i]! / layers, half = w / 2 - 0.026 + 0.02 * Math.sin(layer[i]! * 2.3 + (u > 0 ? ends0 : ends1)) - 0.012 * Math.pow(Math.min(1, Math.abs(z - middle) * 2 / (z1 - z0)), 9), x = u * half, edge = Math.min(1, (1 - Math.abs(u)) * half / 0.026), h = thick * side * (i === 0 || i === n - 1 ? 0.5 : 1) * Math.sqrt(0.16 + 0.84 * (1 - Math.pow(1 - edge, 2)));
    return [x + 0.004 * fine(z, layer[i]!), Math.max(0.001, y + out[i]![1] * h + up * (0.02 * wave(x, z) - 0.03 * Math.pow(Math.abs(u), 3))), z + out[i]![0] * h + (middle - z) * 0.07 * Math.pow(Math.abs(u), 6) + 0.013 * wave(x + 4, layer[i]! * 0.09) + slide * u * (layer[i]! / layers - 0.4) + 0.003 * fine(x, layer[i]!)];
  };
  const inner = [-0.985, ...spread(k.b.segments(9, 3) + 1, -0.95, 0.95), 0.985], stops = [-1, ...inner, 1], ring = (u: number): Vec3[] => [...line.map((_, i) => at(i, u, -1)), ...line.map((_, i) => at(n - 1 - i, u, 1))];
  k.loft(cloth, stops.map(ring), { along: true, tone: [0.62, ...inner.map(() => 1), 0.62] });
  for (const u of [-1, 1]) { const pts = ring(u), faces: number[] = []; for (let i = 0; i + 1 < n; i++) { const far = 2 * n - 1 - i; if (u > 0) faces.push(i, far, i + 1, i + 1, far, far - 1); else faces.push(i, i + 1, far, i + 1, far - 1, far); } k.mesh(cloth, pts, pts.map(([, y, z]): Vec2 => [z, y]), pts.map((_, i) => i), faces, pts.map(() => 0.7)); }
  k.block([-w / 2 + 0.03, 0, z0 + 0.02], [w / 2 - 0.03, t * (layers - 1), z1 - 0.01]);
  // Twisted ends of the yarn lie over the edge, side by side and none quite straight.
  const yarn = k.paint(p.own('wool', palette.fabric2.color ?? '#c9b79c')), ends = Math.round(w / (phone ? 0.05 : 0.03)), last = n - 1;
  for (let i = 0; i < ends; i++) { const u = -0.95 + 1.9 * i / (ends - 1), [x, y, z] = at(last, u, 0), o = (random() - 0.5) * 0.014, long = 0.05 + random() * 0.01; k.rod(yarn, [[x, y + 0.001, z - 0.006], [x + o * 0.4, y - 0.012, z + 0.011], [x + o, Math.max(0.005, y - 0.012 - long), z + 0.013 + Math.max(0, long + 0.017 - y) * 0.8]], (q) => 0.0036 + 0.0014 * q, { segments: phone ? 4 : 3, ends: null }); }
});

const dark = (color: string, by = 0.32): string => blend(color, '#2c241d', by);
const CREAM = '#e9e0cd';
/** Finish that gives a picture the relief of its weave. */
const WEAVE: Record<string, Finish> = { kilim: 'linen', stripe: 'linen', check: 'linen', flatweave: 'linen', hide: 'fur' };
const FRINGED = new Set(['kilim', 'medallion', 'diamond', 'flatweave']);
/** A rug with a woven picture, or plain when it has none. */
function woven(k: Parameters<typeof rug>[0], p: Piece, pattern: string, { round = false, t = p.h, fringed = FRINGED.has(pattern) }: { round?: boolean; t?: number; fringed?: boolean } = {}): void {
  const { w, random } = p, d = round ? w : p.d, colors = yarns(p), plain = pattern === 'solid', ground = colors[0]!, top = plain ? k.paint({ finish: 'rug', color: ground }) : p.print(`rug-${pattern}${round ? '-round' : ''}`, colors, w / d, WEAVE[pattern] ?? 'rug');
  const tape = k.paint({ finish: 'cotton', color: !plain ? dark(blend(ground, colors[1]!, 0.5), 0.25) : lightnessOf(ground) < 0.25 ? blend(ground, '#a59a8a', 0.4) : dark(ground, 0.2) });
  const stripe = k.paint({ finish: 'rug', color: lightnessOf(ground) < 0.3 ? blend(ground, '#b9ad9a', 0.34) : dark(ground, 0.24) }), line = k.paint({ finish: 'rug', color: blend(ground, CREAM, lightnessOf(ground) > 0.75 ? 0.9 : 0.55) }), pile = k.paint({ finish: 'rug', color: ground }), wide = Math.min(w, d) < 1.2 ? 0.7 : 1;
  rug(k, top, { w, d, t, round, random, over: under(p), print: !plain, bands: plain ? [[pile, 0.05 * wide], [stripe, 0.075 * wide], [pile, 0.026 * wide], [line, 0.016]] : [], edge: fringed && !round ? { fringe: k.paint({ finish: 'cotton', color: CREAM }), side: k.paint({ finish: 'rug', color: ground }) } : { bind: tape } });
}

/** A cowhide, its neck and tail along the longer way. */
const hide = made((k, p) => {
  const { w, d, random } = p, over = under(p), print = p.print('rug-hide', [p.item.color ?? '#e8dcc6', '#6d4a30', '#3a2a20', '#a5794f'], Math.min(w, d) / Math.max(w, d), 'fur');
  if (w > d) k.at([0, 0, 0], () => cowhide(k, print, d, w, random, over && ((x, z) => over(z, -x))), { turn: 90 }); else cowhide(k, print, w, d, random, over);
});

const shag = made((k, p) => { const { w, d } = p, step = 0.055; shaggy(k, k.paint({ finish: 'fur', color: wool(p) }), roundRect(w, d, 0.05, 2, [Math.round(w / step / 2), Math.round(d / step / 2)]), p.h, p.random, under(p)); });
const BATH = '#dfe3df';
/** Rows of deep cotton loops tufted into a soft backing: it gives at its edge, lies a little uneven and is never quite straight. */
const bathMat = (round: boolean) => made((k, p) => {
  const { palette, random } = p, turned = p.d > p.w, w = turned ? p.d : p.w, d = turned ? p.w : p.d, color = p.item.color ?? (random() < 0.35 ? blend(palette.accent, '#f0ece4', 0.45) : BATH), pile = k.paint({ finish: 'terry', color }), phone = k.b.quality < 0.75, t = Math.min(p.h, 0.024), disc = round && Math.abs(w - d) < 0.02;
  // Each row is a rounded ridge between two furrows, along the shorter side.
  const ribs = Math.max(6, Math.round(w / (phone ? 0.075 : 0.05))), stops: readonly (readonly [number, number])[] = phone ? [[0, 0], [0.5, 1]] : [[0, 0], [0.27, 0.93], [0.73, 0.93]], lie = ripple(random, 0.45), stray = ripple(random, 0.16), corner = round ? Math.min(w, d) * 0.3 : 0.05, soft = 0.019;
  const rows: (readonly [x: number, rise: number])[] = [[-w / 2, -1], [-w / 2 + soft * 0.4, 0.3]];
  for (let i = 0; i < ribs; i++) for (const [at, rise] of stops) { const x = -w / 2 + soft + (w - 2 * soft) * (i + at) / ribs; if (i > 0 || at > 0) rows.push([x, rise]); }
  rows.push([w / 2 - soft * 0.4, 0.3], [w / 2, -1]);
  const reach = (x: number): number => { const a = Math.abs(x); return disc ? Math.sqrt(Math.max(0, w * w / 4 - a * a)) : d / 2 - (a > w / 2 - corner ? corner - Math.sqrt(Math.max(0, corner * corner - Math.pow(a - w / 2 + corner, 2))) : 0); };
  const across = phone ? [-1, 0, 1] : [-1, -0.4, 0.4, 1], at: Vec3[] = [], faces: number[] = [], n = across.length + 2;
  for (const [x, rise] of rows) {
    const half = Math.max(0.03, reach(x)), edge = Math.min(soft, half * 0.6), drift = 0.004 * stray(x, 3);
    for (let j = 0; j < n; j++) {
      const rim = j === 0 || j === n - 1, z = rim ? Math.sign(j - 1) * half : across[j - 1]! * (half - edge), up = rim || rise < 0 ? 0.001 : t * (0.7 + 0.3 * rise) + 0.0025 * lie(x, z);
      at.push([x + 0.003 * stray(z, 9) * (rise < 0 ? 1 : 0.5), up, z + drift * (rim ? 1 : 0.6)]);
    }
  }
  for (let i = 1; i < rows.length; i++) for (let j = 1; j < n; j++) { const c = i * n + j, a = c - n; faces.push(a - 1, a, c, a - 1, c, c - 1); }
  const lay = (): void => k.laid(pile, at, at.map(([x, , z]): Vec2 => [x, -z]), faces);
  if (turned) k.at([0, 0, 0], lay, { turn: 90 }); else lay();
});
/** Coir in a rubber tray, with a darker line woven in. */
const doorMat = made((k, p) => {
  const { w, d, h: t } = p, coir = k.paint({ finish: 'rug', color: p.item.color ?? '#8f7048' }), line = k.paint({ finish: 'rug', color: '#3d3026' }), y = t;
  k.loft(k.paint({ finish: 'rubber', color: '#26241f' }), [level(roundRect(w, d, 0.01, 2), 0), level(roundRect(w, d, 0.01, 2), 0.006), level(roundRect(w - 0.012, d - 0.012, 0.008, 2), 0.009), level(roundRect(w - 0.05, d - 0.05, 0.004, 2), 0.009)], { along: true });
  const block = roundRect(w - 0.03, d - 0.03, 0.006, 1); k.loft(coir, [level(block, 0.005), level(block, y - 0.003), level(inset(block, 0.003), y)], { along: true, tone: [0.55, 0.9, 1] });
  const field = (i: number): Vec3[] => ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([a, c]): Vec3 => [a * (w / 2 - i), y, c * (d / 2 - i)]), loop = (brush: Brush, a: number, b: number): void => { const outer = field(a), inner = field(b), at = [...outer, ...inner]; k.laid(brush, at, at.map(([x, , z]) => [x, -z]), [0, 1, 2, 3].flatMap((i) => { const j = (i + 1) % 4; return [i, j, j + 4, i, j + 4, i + 4]; })); };
  loop(coir, 0.018, 0.05); loop(line, 0.05, 0.062); loop(coir, 0.062, 0.076); loop(line, 0.076, 0.082); const mid = field(0.082); k.laid(coir, mid, mid.map(([x, , z]) => [x, -z]), [0, 1, 2, 0, 2, 3]);
});

const picture = made((k, p) => woven(k, p, typeof p.item.pattern === 'string' ? p.item.pattern : p.palette.rug, { round: p.item.shape === 'round' }));
const patterned = (p: Piece): void => (p.item.pattern === 'hide' ? hide : picture)(p);
const flatweave = made((k, p) => woven(k, p, 'flatweave'));
const runner = made((k, p) => woven(k, p, typeof p.item.pattern === 'string' ? p.item.pattern : p.palette.rug));
const area = made((k, p) => woven(k, p, 'solid'));
const play = made((k, p) => woven(k, p, 'play'));
const circular = made((k, p) => { const own = wool(p); braided(k, p.w / 2, p.h, [own, blend(own, '#f3ead8', 0.22), own, blend(own, '#3a2f26', 0.14), own], under(p)); });
const concentric = made((k, p) => { const [ground, deep, accent, soft] = yarns(p) as [string, string, string, string]; braided(k, p.w / 2, p.h, [accent, ground, soft, deep, ground, accent], under(p)); });

const lies = (size: Vec3, build: PieceDef['build']): PieceDef => ({ size, mount: 'rug', build });
export const textiles: PieceSet = {
  curtains: { size: [2.1, 2.43, 0.13], mount: 'wall', mountY: 0, build: curtains },
  'cafe-curtain': { size: [1, 0.78, 0.09], mount: 'wall', mountY: 0.95, build: cafe },
  'cushion-set': { size: [1.31, 0.43, 0.25], mount: 'top', build: cushions },
  'throw-blanket': { size: [0.73, 0.16, 0.59], mount: 'top', build: throwBlanket },
  'patterned-rug': lies([2, 0.012, 1.5], patterned),
  'flatweave-rug': lies([2.4, 0.008, 1.78], flatweave),
  'runner-rug': lies([0.8, 0.01, 2.5], runner),
  'area-rug': lies([3.2, 0.018, 2.2], area),
  'circular-rug': lies([4, 0.014, 4], circular),
  'concentric-rug': lies([3.2, 0.014, 3.2], concentric),
  'shag-rug': lies([2.4, 0.044, 1.7], shag),
  'hide-rug': lies([1.53, 0.012, 1.91], hide),
  'play-rug': lies([2, 0.012, 1.4], play),
  'bath-rug': lies([0.7, 0.028, 0.7], bathMat(true)),
  'bath-runner': lies([0.55, 0.028, 1.3], bathMat(false)),
  'bath-mat': lies([0.8, 0.028, 0.5], bathMat(false)),
  'door-mat': lies([0.75, 0.018, 0.45], doorMat),
};
