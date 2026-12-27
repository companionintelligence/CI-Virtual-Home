import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { mix } from '../../house/site/shapes';
import { bit, blend, board, BRASS, cloth, cord, enamel, hung, IRON, letters, num, oneOf, STEEL, str, texts, wood } from './make';

/** A wooden peg with a spring, over a line at the origin. */
function peg(p: Piece, [x, y, z]: Vec3, n?: string): void {
  const pine = wood('#c9a874', 'pine');
  for (const s of [-1, 1]) bit(p, pine, [x - 0.007, y - 0.045, z + (s < 0 ? -0.011 : 0.003)], [x + 0.007, y + 0.03, z + (s < 0 ? -0.003 : 0.011)]);
  bit(p, STEEL, [x - 0.009, y - 0.004, z - 0.0125], [x + 0.009, y + 0.004, z + 0.0125]);
  if (n) letters(p, enamel('#2a2c33'), n, [x, y - 0.026, z + 0.0116], 0.012);
}
/** A football shirt that hangs by its shoulders and turns a little in the draught. */
function jersey(p: Piece, x: number, y: number, size: number, color: string, trim: string, n: string, k: number): void {
  const { b } = p, w = 0.44 * size, h = 0.62 * size, stuff = p.paint(cloth(blend(color, k % 2 ? '#1c3b28' : '#7fae7a', 0.06 + 0.05 * (k % 3))), 'thin'), edge = p.paint(cloth(trim), 'thin'), wave = (u: number, v: number): number => 0.014 * Math.sin(u * 9 + k * 2.1) * v + 0.02 * Math.sin(k * 1.7) * v;
  const body = (z: number) => (u: number, v: number): Vec3 => { const neck = Math.max(0, 1 - Math.abs(u - 0.5) * 6.4) * (1 - v) * 0.06 * size; return [(u - 0.5) * w * (1 - 0.04 * Math.sin(v * 3.1)), -v * h - neck - (1 - v) * Math.abs(u - 0.5) * 0.05, z * (0.35 + 0.65 * Math.min(1, v * 3)) + wave(u, v)]; };
  b.place([x, y, 0], 44 + ((k * 37) % 23) - 11, () => {
    b.grid(stuff, b.segments(9, 6), b.segments(7, 4), (u, v) => body(0.02)(u, 1 - v)); b.grid(stuff, 4, 3, (u, v) => body(-0.016)(1 - u, 1 - v));
    b.grid(edge, 6, 1, (u, v) => { const [q, r, z] = body(0.023)(u, 1 - 0.035 * (1 - v)); return [q, r, z]; });
    for (const s of [-1, 1]) b.grid(stuff, 3, 4, (u, v): Vec3 => { const along = s > 0 ? 1 - v : v, out = along * 0.2 * size, across = (u - 0.5) * 0.17 * size * (1 - 0.15 * along); return [s * (w / 2 - 0.02 + out * 0.42 + across * 0.75), -0.075 * size - out * 0.95 + across * 0.55, 0.012 * Math.sin(u * 4 + along * 3) + 0.008]; });
    letters(p, cloth(trim), n, [0, -h * 0.48, 0.032 + wave(0.5, 0.5)], 0.19 * size);
  });
}
/** A goalkeeper's glove, stiff and curved as though it still held a ball: its palm looks to the front. */
function glove(p: Piece, x: number, y: number, s: 1 | -1, palm: string, back: string): void {
  const { b } = p, face = p.paint(cloth(palm, 'canvas')), rear = p.paint(cloth(back, 'canvas'));
  b.place([x, y, 0], s * 14, () => {
    b.roundedBox(rear, [-0.042, -0.075, -0.018], [0.042, 0, 0.018], 0.014); b.roundedBox(rear, [-0.056, -0.165, -0.022], [0.056, -0.065, 0.016], 0.018); b.roundedBox(face, [-0.053, -0.163, 0.002], [0.053, -0.07, 0.024], 0.012);
    const finger = (fx: number, long: number, lean: number): void => { const path = (o: number): Vec3[] => [[fx, -0.155, o], [fx + lean * 0.4, -0.155 - long * 0.5, o + 0.012], [fx + lean, -0.155 - long * 0.92, o + 0.045]]; b.tube(rear, path(-0.004), 0.0155, { segments: b.segments(8, 5), smooth: 2 }); b.tube(face, path(0.007), 0.0135, { segments: b.segments(8, 5), smooth: 2 }); };
    [-0.039, -0.013, 0.013, 0.039].forEach((fx, k) => { finger(fx, [0.075, 0.09, 0.093, 0.082][k]!, fx * 0.35); });
    b.tube(rear, [[s * 0.045, -0.1, 0], [s * 0.078, -0.13, 0.016], [s * 0.088, -0.165, 0.036]], 0.0165, { segments: b.segments(8, 5), smooth: 2 });
    bit(p, cloth('#22252a', 'canvas'), [-0.044, -0.052, -0.021], [0.044, -0.026, 0.021], 0.004);
  });
}
/** A line with numbered pegs and what is drying on it. It hangs from the ceiling by its two ends; `h` is how far down the lowest hem comes. */
function pegLine(p: Piece): void { p.b.place([0, p.ceiling - p.h, 0], 0, () => { strung(p); }); }
function strung(p: Piece): void {
  const { w, h, item } = p, kind = oneOf(p, 'kind', ['jerseys', 'gloves', 'nothing'] as const), n = Math.max(1, Math.round(num(item.n, kind === 'gloves' ? 1 : 14))), color = str(item.color, kind === 'gloves' ? '#d8752c' : '#2f7a4a'), trim = str(item.trim, '#f0ede2'), high = kind === 'gloves' ? 0.42 : kind === 'jerseys' ? 0.78 : 0.2, top = Math.min(h - 0.03, high), at = (t: number): number => top - 0.05 * 4 * t * (1 - t);
  cord(p, hung([-w / 2, top, 0], [w / 2, top, 0], 0.05, 14), 0.003, cloth('#d9d2c0', 'linen'), 1);
  for (const s of [-1, 1]) { cord(p, [[s * (w / 2 - 0.004), top, 0], [s * (w / 2 - 0.004), h - 0.012, 0]], 0.003, cloth('#d9d2c0', 'linen'), 1); bit(p, IRON, [s * (w / 2 - 0.012) - 0.012, h - 0.014, -0.012], [s * (w / 2 - 0.012) + 0.012, h, 0.012]); }
  const turns = texts(item.text, Array.from({ length: n }, (_, k) => String(k + 1)));
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n, x = mix(-w / 2 + (kind === 'jerseys' ? 0.18 : 0.04), w / 2 - (kind === 'jerseys' ? 0.18 : 0.04), t), y = at(t), big = k === num(item.big, 8) - 1 ? 1.3 : k === 0 ? 0.78 : 0.9 + 0.05 * (k % 3);
    if (kind === 'gloves') { glove(p, x - 0.075, y - 0.03, -1, color, trim); glove(p, x + 0.075, y - 0.05, 1, color, trim); for (const s of [-1, 1]) peg(p, [x + s * 0.075, y - (s < 0 ? 0 : 0.02), 0]); } else {
      const size = Math.min(big, (top - 0.12) / 0.66);
      // The peg holds it at the back of its neck.
      if (kind === 'jerseys') jersey(p, x, y - 0.024 + 0.06 * size, size, color, trim, turns[k % turns.length]!, k);
      peg(p, [x, y, 0], turns[k % turns.length]!);
    }
  }
}

/** A slatted bench out of a school's changing room: brass numbers along its edge, a hook over each place. */
function numberBench(p: Piece): void {
  const { b, w, h, d, item } = p, n = Math.max(2, Math.round(num(item.n, 8))), color = str(item.color, '#b98f58'), pine = wood(color, 'pine'), post = enamel(str(item.frame, '#4b5a55')), high = Math.min(0.46, h * 0.28), at = (k: number): number => mix(-w / 2, w / 2, (k + 0.5) / n), rail = h - 0.12;
  for (const x of [-w / 2 + 0.1, 0, w / 2 - 0.1]) {
    board(p, post, [x - 0.018, 0, -d / 2 + 0.03], [x + 0.018, h - 0.03, -d / 2 + 0.06]); board(p, post, [x - 0.018, 0, d / 2 - 0.07], [x + 0.018, high - 0.03, d / 2 - 0.035]);
    for (const y of [high - 0.055, 0.12]) board(p, post, [x - 0.016, y, -d / 2 + 0.05], [x + 0.016, y + 0.028, d / 2 - 0.05]);
  }
  for (let k = 0; k < 4; k++) { const z = mix(-d / 2 + 0.085, d / 2 - 0.045, k / 3); board(p, wood(blend(color, '#5a3d20', (k % 2) * 0.12), 'pine'), [-w / 2, high - 0.026, z - 0.036], [w / 2, high, z + 0.036], 0.006); }
  board(p, pine, [-w / 2, high - 0.07, d / 2 - 0.03], [w / 2, high - 0.004, d / 2 - 0.008], 0.004);
  for (const y of [rail, high + 0.33]) board(p, pine, [-w / 2, y - 0.055, -d / 2 + 0.06], [w / 2, y + 0.055, -d / 2 + 0.082], 0.005);
  for (let k = 0; k < n; k++) {
    const x = at(k);
    b.cylinder(p.paint(BRASS), [x, high - 0.037, d / 2 - 0.009], [x, high - 0.037, d / 2 - 0.0045], 0.026, { segments: b.segments(18, 10), bevel: 0.001 });
    letters(p, enamel('#33291a'), String(k + 1), [x, high - 0.037, d / 2 - 0.004], 0.027);
    cord(p, [[x, rail + 0.03, -d / 2 + 0.082], [x, rail + 0.03, -d / 2 + 0.13], [x, rail + 0.055, -d / 2 + 0.145]], 0.0055, IRON); cord(p, [[x, rail - 0.02, -d / 2 + 0.082], [x, rail - 0.035, -d / 2 + 0.115], [x, rail - 0.01, -d / 2 + 0.13]], 0.0055, IRON);
  }
  // By itself on the first hook, where nobody may hang anything else: a brass whistle on a bootlace.
  if (item.whistle === true) {
    const x = at(0), y = rail - 0.3, z = -d / 2 + 0.118, lace = cloth('#1d1c1b', 'canvas');
    for (const s of [-1, 1]) cord(p, [[x + s * 0.004, rail - 0.03, z], [x + s * 0.014, rail - 0.16, z], [x + s * 0.003, y + 0.02, z]], 0.0022, lace);
    b.cylinder(p.paint(BRASS), [x - 0.009, y, z], [x + 0.009, y, z], 0.0125, { segments: b.segments(16, 9), bevel: 0.002 }); bit(p, BRASS, [x - 0.007, y - 0.045, z - 0.004], [x + 0.007, y - 0.004, z + 0.008], 0.002);
  }
  // Between the fourth and the fifth: a soup spoon with one edge filed flat.
  if (item.spoon === true && n > 4) {
    const x = (at(3) + at(4)) / 2, y = rail - 0.02, z = -d / 2 + 0.09, dull: Vec2[] = [[0.0045, 0], [0.004, -0.06], [0.005, -0.125]];
    b.cylinder(p.paint(IRON), [x, y, z - 0.006], [x, y, z + 0.01], 0.002, { segments: 5 });
    dull.slice(1).forEach(([r, v], k) => { const [q, o] = dull[k]!; bit(p, STEEL, [x - Math.max(r, q), y + v, z], [x + Math.max(r, q), y + o + 0.004, z + 0.002], 0.0005); });
    b.ellipsoid(p.paint(STEEL), [x, y - 0.152, z + 0.004], [0.019, 0.03, 0.007], { segments: b.segments(14, 8) });
  }
}

/** A deckchair: a beech frame on a notch and a sling of canvas that keeps the shape of who sat in it. */
function deckchair(p: Piece): void {
  const { b, w, h, d, item } = p, color = str(item.color, '#3f7a4e'), stripe = str(item.stripe, color), beech = wood('#c39a62', 'pine'), half = w / 2, bar = (a: Vec3, c: Vec3, r: number): void => { b.tube(p.paint(beech), [a, c], r, { segments: b.segments(8, 5) }); };
  const head: Vec2 = [h - 0.03, -d / 2 + 0.05], toe: Vec2 = [0.33, d / 2 - 0.09], rear: Vec2 = [0.02, -d / 2 + 0.12], foot: Vec2 = [0.02, d / 2 - 0.27];
  for (const s of [-1, 1]) {
    const x = s * (half - 0.018), i = s * (half - 0.05);
    bar([x, head[0], head[1]], [x, foot[0], foot[1]], 0.016); bar([i, toe[0], toe[1]], [i, rear[0], rear[1]], 0.016); bar([x + s * 0.006, h * 0.56, -d / 2 + 0.27], [i, 0.055, -d / 2 + 0.17], 0.011);
  }
  for (const [[y, z], x] of [[head, half - 0.018], [foot, half - 0.018], [toe, half - 0.05], [rear, half - 0.05]] as const) bar([-x, y, z], [x, y, z], 0.013);
  const rows = b.segments(16, 9), seat = (u: number, t: number): Vec3 => { const sag = 0.17 * Math.sin(Math.PI * Math.pow(t, 1.35)), y = mix(head[0], toe[0], t) - sag * 1.25, z = mix(head[1], toe[1], t) - sag * 0.35; return [(u - 0.5) * (w - 0.13), y - 0.012 * Math.sin(Math.PI * u), z]; }, bands = stripe === color ? 1 : 9;
  for (let k = 0; k < bands; k++) b.grid(p.paint(cloth(k % 2 ? stripe : color, 'canvas'), 'thin'), bands === 1 ? 4 : 1, rows, (u, v) => seat((k + u) / bands, 1 - v));
}

/** Four pencils on a strip of green felt, parallel, from soft to hard, all of one length. */
function pencilRow(p: Piece): void {
  const { b, w, d, item } = p, n = Math.max(1, Math.round(num(item.n, 4)));
  bit(p, cloth(str(item.color, '#3f6b4c'), 'wool'), [-w / 2, 0, -d / 2], [w / 2, 0.0025, d / 2]);
  for (let k = 0; k < n; k++) {
    const x = mix(-w / 2 + 0.014, w / 2 - 0.014, n > 1 ? k / (n - 1) : 0.5), y = 0.0063, z0 = -d / 2 + 0.012, z1 = d / 2 - 0.012, r = 0.0037;
    b.cylinder(p.paint(enamel(blend('#2f4a3a', '#c8a23a', k / Math.max(1, n - 1)))), [x, y, z1], [x, y, z0 + 0.022], r, { segments: 6, bevel: 0 });
    b.cylinder(p.paint(wood('#d9b98a', 'pine')), [x, y, z0 + 0.022], [x, y, z0 + 0.005], r, { top: 0.0012, segments: 6, bevel: 0 }); b.cylinder(p.paint(enamel('#26262a')), [x, y, z0 + 0.0055], [x, y, z0], 0.0012, { top: 0.0003, segments: 5, bevel: 0 });
  }
}

export const kinds = { 'peg-line': pegLine, 'number-bench': numberBench, deckchair, 'pencil-row': pencilRow };
