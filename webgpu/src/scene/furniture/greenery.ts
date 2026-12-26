import { add, cross, lerp, scale, subtract, unit, type Brush, type Vec3 } from '../geometry/MeshBuilder';
import type { Piece, PieceDef, PieceSet } from './kit';
import { GOLDEN, SHAPES, blade, frond, greens, lengthWithin, lying, pot, sheet, stalk, thinLeaf, trunk, veined, type LeafShape, type Sheet } from './parts/d/plants';
import { LOOSE, TAU, around, bar, between, blend, clamp, jitter, pick, ring, varied } from './parts/d/shapes';
import { besideWalls } from './parts/d/walls';

interface Broad extends Sheet { width: number; /** Half-widths, 0-1, from the stalk to where the leaf is widest and begins to close. */ side: LeafShape; /** Where that is, 0-1. */ close: number; /** How bluntly it ends: 1 is a point, 2 a half circle. */ blunt: number; columns?: number; rows?: number; /** Metres the edge waves. */ ripple?: number; /** How dark the base is, deep in the plant. */ depth?: number; rib?: Brush }
const FIG: LeafShape = (v) => 0.3 + 0.2 * Math.sin(Math.PI * Math.min(1, v / 0.5)) + 0.7 * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, v - 0.18) / 0.82)), OVAL: LeafShape = (v) => Math.pow(Math.sin(v * Math.PI / 2), 0.82);
/**
 * A broad leaf seen from near: its rows bend round its end, so that the outline stays a curve all the way, its halves arch away from the midrib and level out, and the midrib and
 * the veins that leave it lie in it. Phones get as many corners as desktops, since these are what one sees of a leaf.
 */
function broad(p: Piece, brush: Brush, { width, side, close, blunt, columns = 6, rows = 6, ripple = 0, depth = 0.6, rib, ...on }: Broad): void {
  const { b } = p, put = sheet(on), arch = Math.sin(on.fold ?? 0) * 0.5, phase = on.heading * 5 + on.length * 40, few = 1 / Math.max(0.5, b.quality), light = (_: number, v: number): number => depth + (1 - depth) * Math.min(1, v * 1.7);
  const at = (s: number, t: number, over = 0): Vec3 => { const q = Math.abs(s), end = close + (1 - close) * Math.pow(1 - Math.pow(q, blunt), 1 / blunt), v = t * end, x = s * (width / 2) * side(Math.min(1, t * 1.0001)); return put(x, v, over - Math.abs(x) * q * arch + ripple * q * q * Math.sin(v * 13 + phase + (s > 0 ? 1.7 : 0))); };
  // Columns crowd toward the edge, where the end turns fastest.
  const across = (u: number): number => Math.sin((1 - 2 * u) * Math.PI / 2 * 0.94) / Math.sin(Math.PI / 2 * 0.94);
  veined(brush, () => b.grid(brush, columns * few, rows * few, (u, v) => at(across(u), v), { shade: light }), { size: Math.min(2.4, Math.max(0.6, width * 16)) });
  if (rib) b.grid(rib, 1, rows * few, (u, v) => { const t = v * 0.97, half = Math.max(0.0007, width * 0.013 * (1 - v * 0.85)); return put((0.5 - u) * 2 * half, t, 0.0009); }, { shade: light });
}

/** Upright canes with big glossy leaves held out all the way up. */
function rubberPlant(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.155, h: Math.min(0.33, h * 0.21) }), burgundy = p.random() < 0.22, leaves = burgundy ? ['#4c5236', '#6a4a41', '#565139', '#5f4a3f', '#495637'].map((color) => thinLeaf(p, varied(p, color, 0.08))) : greens(p, '#3b5c31', 5), rib = thinLeaf(p, burgundy ? '#8f6158' : '#6f8d52');
  const bark = p.paint({ finish: 'bark', color: '#75624f' }), sheath = thinLeaf(p, '#a2503f'), canes = h > 1.2 ? 2 : 1;
  for (let c = 0; c < canes; c++) {
    const top = c === 0 ? h - 0.13 : h * between(p, 0.62, 0.74), a0 = p.random() * TAU, foot = around(a0, canes > 1 ? 0.045 : 0.01, base.y - 0.01), lean = around(a0, between(p, 0.02, 0.07), 0), bow = around(a0 + 1.6, 0.02, 0);
    const cane = (t: number): Vec3 => [foot[0] + lean[0] * t + bow[0] * Math.sin(t * Math.PI), foot[1] + (top - foot[1]) * t, foot[2] + lean[2] * t + bow[2] * Math.sin(t * Math.PI)];
    trunk(b, bark, [0, 0.25, 0.5, 0.75, 1].map(cane), 0.0125, 0.0065, { segments: 6 });
    const bare = 0.07, n = Math.round((top - base.y) * (1 - bare) / 0.05);
    for (let i = 0; i < n; i++) {
      const t = bare + (1 - bare) * (i + 0.6) / n, at = cane(t), heading = i * GOLDEN + a0 + jitter(p, 0.3), tilt = 1.15 - 0.62 * t + jitter(p, 0.12), size = (0.27 - 0.08 * t) * between(p, 0.9, 1.08);
      const stem = stalk(b, leaves[0]!, { at, heading, tilt: tilt * 0.75, length: 0.035 }, 0.0032, 0.8, 1);
      broad(p, leaves[i % leaves.length]!, { at: stem.at(-1)!, heading, tilt, length: size, width: size * 0.5, side: OVAL, close: 0.5, blunt: 1.7, droop: 0.5 + jitter(p, 0.18), fold: 0.2, twist: jitter(p, 0.25), rows: 5, depth: 0.55, rib });
    }
    blade(b, sheath, { at: cane(1), heading: a0, tilt: 0.08, length: 0.1, width: 0.016, shape: SHAPES.lance, fold: 0.9, columns: 2, rows: 3, depth: 0.9 });
  }
}

/** A fan of long stalks, each with a torn paddle leaf. */
function birdOfParadise(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.12 + 0.06 * Math.min(1.1, h / 1.6), h: Math.min(0.4, h * 0.25) }), leaves = greens(p, '#456735', 5), rib = thinLeaf(p, '#a9bd78'), stems = greens(p, '#5b7a3f', 2, 0.06), reach = (h - base.y) / 1.32, fan = p.random() * Math.PI, n = h > 1.2 ? 12 : 9;
  for (let i = 0; i < n; i++) {
    const rank = i % 2 === 0 ? 0 : Math.PI, k = i / (n - 1), outer = 1 - k, heading = fan + rank + jitter(p, 0.55 + 0.5 * k), tilt = 0.06 + outer * 0.36 + jitter(p, 0.05), size = (0.5 + jitter(p, 0.06)) * Math.min(1.1, reach), long = (h - base.y) * (0.42 + 0.24 * k) + jitter(p, 0.03);
    const points = stalk(b, stems[i % 2]!, { at: around(fan + rank, base.r * 0.4 * outer, base.y - 0.01), heading, tilt, length: long, droop: 0.1 + outer * 0.16 }, 0.012, 0.55, 5, 6), at = points.at(-1)!, open = tilt + 0.22 + outer * 0.35, droop = 0.6 + outer * 0.45 + jitter(p, 0.15), brush = leaves[i % leaves.length]!;
    const on = sheet({ at, heading, tilt: open, length: size, droop, fold: 0.34, twist: jitter(p, 0.35) }), width = size * between(p, 0.4, 0.47);
    for (const side of [1, -1]) {
      // Wind tears each half on its own, and every strip hangs a little differently.
      const tears = 1 + Math.floor(p.random() * 4), cuts = [0, ...Array.from({ length: tears }, (_, q) => (q + 0.7 + p.random() * 0.6) / (tears + 0.7)), 1];
      for (let q = 0; q + 1 < cuts.length; q++) {
        const from = cuts[q]!, to = cuts[q + 1]!, last = to === 1, gap = 0.004 + 0.012 * p.random(), sag = 0.05 + 0.16 * p.random();
        veined(brush, () => b.grid(brush, 2, Math.max(2, Math.round((to - from) * 9)) + (last ? 2 : q === 0 ? 1 : 0), (u, v) => {
          const s = side > 0 ? 1 - u : -u, edge = Math.abs(s), w = last ? 1 - Math.pow(1 - v, 1.6) : q === 0 ? Math.pow(v, 1.8) : v, t = (from + (from > 0 ? gap * edge : 0)) * (1 - w) + (to - (last ? 0 : gap * edge)) * w, half = SHAPES.paddle(Math.min(1, t));
          return on(s * width / 2 * half, t + edge * half * 0.06 * (1 - t), -sag * edge * edge * half * width / 2);
        }, { shade: (_, v) => 0.6 + 0.4 * (from + (to - from) * v) }), { middle: side > 0 ? 1 : 0, lean: 0.3, size: 2.4 });
      }
    }
    b.grid(rib, 1, 7, (u, v) => on((0.5 - u) * 0.013 * (1 - v * 0.8), v * 0.97, 0.004), { shade: () => 0.95 });
  }
  blade(b, stems[0]!, { at: around(fan, 0.02, base.y), heading: fan, tilt: 0.03, length: (h - base.y) * 0.72, width: 0.022, shape: SHAPES.lance, fold: 1.1, columns: 2, rows: 4, depth: 0.7 });
}

/** Arching fleshy wands lined with pairs of waxy leaflets. */
function zzPlant(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.145, h: Math.min(0.24, h * 0.29) }), leaves = greens(p, '#35582c', 5, 0.1), young = thinLeaf(p, '#7ba34a'), stems = thinLeaf(p, '#567a3c'), n = 11, tall = h - base.y;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.25), tilt = 0.05 + 0.3 * k, droop = 0.25 + 0.5 * k, long = lengthWithin(tilt, droop, 0.48 * tall, tall * 0.97) * between(p, 0.93, 1.02), fresh = i === 2, on = { at: around(heading, 0.025 + 0.05 * k, base.y - 0.01), heading, tilt, length: long, droop };
    stalk(b, fresh ? young : stems, on, 0.0105, 0.32, 5, 6);
    const put = sheet(on), pairs = Math.max(6, Math.round(long / 0.052) - 2), across: Vec3 = [Math.cos(heading), 0, -Math.sin(heading)];
    for (let j = 0; j < pairs; j++) {
      const v = 0.24 + 0.74 * (j + 0.4) / pairs, bend = tilt + droop * v, along: Vec3 = [Math.sin(heading) * Math.sin(bend), Math.cos(bend), Math.cos(heading) * Math.sin(bend)], up: Vec3 = [-Math.sin(heading) * Math.cos(bend), Math.sin(bend), -Math.cos(heading) * Math.cos(bend)], size = 0.088 * Math.sin(Math.PI * (0.3 + 0.5 * (j + 0.5) / pairs)) * between(p, 0.92, 1.08);
      for (const side of [1, -1]) {
        const open = 0.98 - 0.35 * v + jitter(p, 0.08), dir = add(add(scale(along, Math.cos(open)), scale(across, side * Math.sin(open))), scale(up, 0.2));
        blade(b, fresh ? young : leaves[(i + j + (side > 0 ? 2 : 0)) % leaves.length]!, { at: put(side * 0.004, v), ...lying(dir, along, up), length: size, width: size * 0.46, shape: SHAPES.oval, droop: 0.3, fold: 0.24, columns: 2, rows: 4, depth: 0.55 + 0.35 * v });
      }
    }
    blade(b, fresh ? young : leaves[i % 5]!, { at: put(0, 0.99), heading, tilt: tilt + on.droop, length: 0.07, width: 0.032, shape: SHAPES.oval, droop: 0.2, fold: 0.24, rows: 4, depth: 0.95 });
  }
}

/** A clump of dark pointed leaves with white hoods standing over it. */
function peaceLily(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.145, h: Math.min(0.26, h * 0.24) }), leaves = greens(p, '#2f5529', 6), rib = thinLeaf(p, '#6f9152'), stems = thinLeaf(p, '#5a7d3e'), tall = h - base.y, n = 24;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.3), tilt = 0.12 + 0.72 * k + jitter(p, 0.06), size = between(p, 0.21, 0.28) * Math.min(1.15, 0.5 + tall * 0.65), long = tall * (0.62 - 0.3 * k) * between(p, 0.88, 1.08);
    const points = stalk(b, stems, { at: around(heading, base.r * 0.35 * k, base.y - 0.01), heading, tilt: tilt * 0.8, length: long, droop: 0.25 + 0.2 * k }, 0.0045, 0.7, 3);
    blade(b, leaves[i % leaves.length]!, { at: points.at(-1)!, heading, tilt: tilt + 0.35, length: size, width: size * 0.37, shape: SHAPES.lance, droop: 0.85 + jitter(p, 0.25), fold: 0.3, twist: jitter(p, 0.25), ripple: 0.005, columns: 4, rows: 6, depth: 0.45 + 0.25 * k, rib });
  }
  const white = thinLeaf(p, '#f3f1e6'), cream = p.paint({ finish: 'wax', color: '#e6dba8' }), blooms = 3 + Math.floor(p.random() * 3);
  for (let i = 0; i < blooms; i++) {
    const heading = i * 2.2 + p.random(), top = h - 0.1 - 0.09 * i * p.random(), points = stalk(b, stems, { at: around(heading, 0.02, base.y), heading, tilt: 0.08 + 0.09 * i, length: top - base.y, droop: 0.12 }, 0.0035, 0.8, 3), at = points.at(-1)!;
    blade(b, white, { at, heading: heading + Math.PI, tilt: 0.18, length: 0.125, width: 0.08, shape: SHAPES.lance, droop: 0.45, fold: 0.5, columns: 4, rows: 6, depth: 0.9 });
    b.cylinder(cream, add(at, [0, 0.004, 0]), add(at, [Math.sin(heading) * 0.008, 0.058, Math.cos(heading) * 0.008]), 0.0065, { top: 0.005, segments: 7 });
  }
}

/** Slim green canes under arching feathered fronds. */
function indoorPalm(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.13 + 0.045 * Math.min(1.2, h / 1.9), h: Math.min(0.4, h * 0.21) }), leaves = greens(p, '#4a6f35', 5), stem = thinLeaf(p, '#6d8a4a'), old = p.paint({ finish: 'bark', color: '#84795a' }), tall = h - base.y, n = 11;
  for (let c = 0; c < 4; c++) { const a = c * 1.62 + 0.4; b.cylinder(old, around(a, 0.045, base.y - 0.01), around(a, 0.055, base.y + tall * (0.1 + 0.05 * (c % 3))), 0.013, { top: 0.009, segments: 7 }); }
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.25), tilt = 0.04 + 0.32 * k, droop = 0.5 + 1.15 * k + jitter(p, 0.08);
    frond(b, leaves, stem, { at: around(heading, 0.04 + 0.02 * k, base.y - 0.01), heading, tilt, length: lengthWithin(tilt, droop, 0.5 * tall, tall * between(p, 0.96, 1.04)), droop, leaflet: 0.3 * Math.min(1.1, tall / 1.5), width: 0.026, pairs: 17, bare: 0.42, spread: 1.05, hang: 0.75, rows: 3, radius: 0.0065, depth: 0.5 });
  }
}

/** A small tree of big violin-shaped leaves: a bare trunk, and branches that rise from it with their leaves held up and out. */
function fiddleLeaf(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: Math.min(0.21, 0.13 + h * 0.036), h: Math.min(0.4, 0.1 + h * 0.15) }), leaves = greens(p, '#4a6b33', 6, 0.12), rib = thinLeaf(p, '#7f9a55'), bark = p.paint({ finish: 'bark', color: '#7a6853' }), tall = h - base.y, fork = base.y + tall * 0.4;
  const lean = around(p.random() * TAU, 0.05, 0), crotch: Vec3 = [lean[0], fork, lean[2]], full = Math.min(1, 0.62 + tall * 0.2);
  trunk(b, bark, [[0, base.y - 0.02, 0], [lean[0] * 0.1, base.y + tall * 0.13, -lean[2] * 0.4], [lean[0] * 0.9, base.y + tall * 0.27, lean[2] * 0.2], crotch], 0.026, 0.017, { knots: 0.05 });
  const grow = (from: Vec3, to: Vec3, r: number, n: number, first: number): void => {
    const knee = lerp(from, to, 0.5), bow: Vec3 = [knee[0] + (to[0] - from[0]) * 0.28, knee[1] - 0.03, knee[2] + (to[2] - from[2]) * 0.28], at = (t: number): Vec3 => add(add(scale(from, Math.pow(1 - t, 2)), scale(bow, 2 * t * (1 - t))), scale(to, t * t));
    trunk(b, bark, [0, 0.33, 0.66, 1].map(at), r, r * 0.45, { segments: 6 });
    for (let i = 0; i < n; i++) {
      // The last ones stand up round the bud and close the end of the branch.
      const t = 0.3 + 0.7 * i / (n - 1), heading = first + i * GOLDEN + jitter(p, 0.3), tilt = 1.1 - 0.85 * t + jitter(p, 0.12), size = between(p, 0.27, 0.35) * (1 - 0.3 * Math.pow(t, 3)) * full;
      const stem = stalk(b, rib, { at: at(t), heading, tilt: tilt * 0.8, length: 0.035 }, 0.0036, 0.8, 1);
      broad(p, leaves[(i + Math.round(first * 3)) % leaves.length]!, { at: stem.at(-1)!, heading, tilt, length: size, width: size * 0.66, side: FIG, close: 0.72, blunt: 2.3, droop: 0.42 + 0.3 * (1 - t) + jitter(p, 0.18), fold: 0.24, twist: jitter(p, 0.25), ripple: 0.007, depth: 0.55, rib });
    }
  };
  const a0 = p.random() * TAU, tips = [0, 1, 2, 3].map((i) => { const a = a0 + i * TAU / 4 + jitter(p, 0.3), r = (i === 0 ? 0.08 : between(p, 0.2, 0.32)) * full; return [crotch[0] + Math.sin(a) * r, fork + (h - 0.17 - fork) * (1 - 0.2 * i * between(p, 0.7, 1.1)), crotch[2] + Math.cos(a) * r] as Vec3; });
  tips.forEach((tip, i) => grow(crotch, tip, 0.0125, i === 0 ? 11 : 8, i * 1.3));
}

/** Stiff upright swords, banded and edged with yellow. */
function snakePlant(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.13, h: Math.min(0.26, h * 0.29) }), dark = greens(p, '#3c5837', 3, 0.08), pale = greens(p, '#7f9672', 3, 0.08), gold = thinLeaf(p, '#c3b85c'), n = 14, edged = p.random() < 0.75;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.4), long = (h - base.y) * (1 - 0.5 * k) * between(p, 0.94, 1.04), width = between(p, 0.052, 0.066), shape = SHAPES.strap, inner = edged ? 0.84 : 1;
    const on = sheet({ at: around(heading, base.r * (0.2 + 0.55 * k), base.y - 0.015), heading, tilt: 0.02 + 0.2 * k, length: long, droop: jitter(p, 0.1), fold: 0.42, twist: jitter(p, 1.2) }), cuts = [0];
    // Wide dark bands between thin pale ones, their edges ragged.
    while (cuts.at(-1)! < 1) cuts.push(Math.min(1, cuts.at(-1)! + (cuts.length % 2 ? between(p, 0.04, 0.075) : between(p, 0.018, 0.034)) / long)); if (cuts.length % 2) cuts.pop(); cuts[cuts.length - 1] = 1; while (cuts.length > 3 && 1 - cuts.at(-2)! < 0.02 / long) cuts.splice(-3, 2);
    const rag = (s: number, v: number): number => (v <= 0 || v >= 1 ? v : v + (Math.sin(s * 7 + v * 60 + i) + 0.7 * Math.sin(s * 15 + v * 93)) * 0.0034 / long);
    for (let j = 0; j + 1 < cuts.length; j++) b.grid((j % 2 ? pale : dark)[(i + j) % 3]!, 4, 1, (u, v) => { const s = 1 - 2 * u, t = rag(s, cuts[j + v]!); return on(s * inner * width / 2 * shape(t), t); }, { shade: (_, v) => 0.5 + 0.5 * Math.min(1, cuts[j + Math.round(v)]! * 2) });
    if (edged) for (const side of [1, -1]) b.grid(gold, 1, 7, (u, v) => on(side * width / 2 * shape(v * 0.985) * (side > 0 ? 1 - u * 0.16 : 0.84 + u * 0.16), v * 0.985), { shade: (_, v) => 0.6 + 0.4 * v });
  }
}

/** Broad hearts slit into fingers toward the edge, with holes beside the midrib. */
function monstera(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.19, h: 0.3 }), leaves = greens(p, '#36592c', 6), rib = thinLeaf(p, '#8ba75c'), stems = thinLeaf(p, '#58793c'), tall = h - base.y, n = 11;
  const outline = (v: number): number => Math.min(1, 0.55 + v / 0.3 * 0.45) * Math.pow(Math.cos(Math.max(0, v - 0.2) / 0.8 * Math.PI / 2), 0.78);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.25), young = i < 2, size = young ? 0.17 : between(p, 0.28, 0.36), long = tall * (0.9 - 0.46 * k) * between(p, 0.94, 1.06), tilt = 0.12 + 0.5 * k;
    const points = stalk(b, stems, { at: around(heading, 0.05, base.y - 0.01), heading, tilt, length: long, droop: 0.36 }, 0.0075, 0.65, 4, 6), brush = leaves[i % leaves.length]!;
    const on = sheet({ at: points.at(-1)!, heading, tilt: tilt + 0.78 + jitter(p, 0.15), length: size, droop: 0.65, fold: 0.13, twist: jitter(p, 0.3) }), half = size * 0.52, shade = (at: number): number => 0.62 + 0.38 * at;
    // The lobes behind the stalk close the heart, and the halves arch over.
    const reach = (s: number, v: number): Vec3 => { const edge = Math.abs(s), o = outline(v); return on(s * half * o, v - 0.3 * Math.pow(edge, 1.5) * Math.pow(Math.max(0, 1 - v * 1.6), 1.4), -0.12 * s * s * half * o); };
    if (young) b.grid(brush, 6, 7, (u, v) => reach(1 - 2 * u, v), { shade: (_, v) => shade(v) });
    else for (const side of [1, -1]) {
      const cut = 7, strip = (from: number, to: number, a: number, c: number, columns: number, rows: number, bend = 0): void => b.grid(brush, columns, rows, (u, v) => { const e = side > 0 ? 1 - u : u, s = from + (to - from) * e; return reach(side * s, a + (c - a) * v + bend * e * (1 - a)); }, { shade: () => shade(a) });
      strip(0, 0.13, 0, 1, 1, 6);
      for (let f = 0; f < cut; f++) {
        const a = f / cut, c = (f + 1) / cut, gap = 0.2 / cut, hole = f > 0 && f < cut - 2;
        strip(0.13, 0.27, a + (hole ? gap * 0.8 : 0), c - (hole ? gap * 0.3 : 0), 1, 1); strip(0.27, 0.4, a, c, 1, 1);
        b.grid(brush, 2, 2, (u, v) => { const e = side > 0 ? 1 - u : u, open = gap * Math.pow(e, 0.8), t = (a + (f > 0 ? open : 0)) * (1 - v) + (c - (f < cut - 1 ? open : 0)) * v; return reach(side * (0.4 + 0.6 * e) * (1 - 0.07 * e * Math.pow(2 * v - 1, 2)), t + 0.05 * e * e * (1 - t)); }, { shade: () => shade(a) });
      }
    }
    b.grid(rib, 1, 5, (u, v) => on((0.5 - u) * 0.009 * (1 - v * 0.75), v * 0.95, 0.003), { shade: () => 0.95 });
  }
}

/** A fountain of feathery fronds. */
function fern(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.095, h: 0.15 }), leaves = greens(p, '#5d8238', 6), stem = thinLeaf(p, '#74904a'), n = 22, half = 0.32, tall = h - base.y;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.3), tilt = 0.08 + 0.75 * k, droop = 1.2 + 0.5 * k + jitter(p, 0.2);
    frond(b, leaves, stem, { at: around(heading, 0.018 + 0.03 * k, base.y - 0.005), heading, tilt, length: lengthWithin(tilt, droop, half * between(p, 0.86, 1), tall * between(p, 0.9, 1.05)), droop, leaflet: 0.048, width: 0.0175, pairs: 12, bare: 0.08, spread: 1.35, hang: 0.3, rows: 3, radius: 0.0016, depth: 0.42 });
  }
}

/** Round leaves striped silver between the veins, plum underneath. */
function calathea(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.14, h: 0.21 }), dark = greens(p, '#36592f', 4, 0.08), pale = greens(p, '#a4bd94', 3, 0.06), plum = thinLeaf(p, '#6b3a4c'), stems = thinLeaf(p, '#6c5a4a'), tall = h - base.y, n = 15, veins = 6;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.25), size = between(p, 0.2, 0.26), tilt = 0.1 + 0.6 * k, long = tall * (0.8 - 0.42 * k);
    const at = stalk(b, stems, { at: around(heading, base.r * 0.4 * k, base.y - 0.01), heading, tilt, length: long, droop: 0.2 }, 0.004, 0.75, 3).at(-1)!, on = sheet({ at, heading, tilt: tilt + 0.5 + 0.35 * k, length: size, droop: 0.65, fold: 0.18, twist: jitter(p, 0.2) }), half = size * 0.4;
    const edge = (s: number, v: number, over = 0): Vec3 => { const t = Math.min(1, v + Math.abs(s) * 0.16 * (1 - v) * Math.min(1, v * 6)); return on(s * half * SHAPES.oval(t) * 1.02, t, over + 0.004 * s * s * Math.sin(v * 16 + i)); };
    for (const side of [1, -1]) for (let q = 0; q < veins; q++) for (const [brush, a, c] of [[dark[(q + i) % 4]!, 0, 0.56], [pale[(q + i) % 3]!, 0.56, 1]] as const) {
      const from = (q + a) / veins, to = (q + c) / veins;
      b.grid(brush, 2, 1, (u, v) => edge(side > 0 ? 1 - u : -u, from + (to - from) * v), { shade: () => 0.6 + 0.4 * from });
    }
    b.grid(plum, 2, 4, (u, v) => edge(1 - 2 * u, v, -0.0035), { shade: () => 0.8 });
  }
}

/** A rosette of thick tapering leaves. */
function aloe(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.085, h: 0.12, forms: ['clay', 'taper', 'bowl', 'cylinder'], segments: 20 }), leaves = greens(p, '#6d8f6a', 4, 0.08), n = 15, tall = h - base.y;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.12), long = tall * (1.02 - 0.1 * k) * between(p, 0.9, 1.05), on = sheet({ at: around(heading, 0.012 + 0.018 * k, base.y - 0.008), heading, tilt: 0.06 + 0.92 * k, length: long, droop: -0.35 * k + 0.1 }), wide = 0.034;
    b.grid(leaves[i % 4]!, 5, 4, (u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), half = wide / 2 * Math.pow(1 - v, 0.72) * (v < 0.1 ? 0.8 + 2 * v : 1); return on(c * half, v, half * (s > 0 ? 0.12 * s + 0.18 * c * c : 0.62 * s)); }, { closed: true, shade: (_, v) => 0.5 + 0.5 * Math.min(1, v * 2) });
  }
}

/** A little tree with fat round leaves. */
function jade(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.09, h: 0.115, forms: ['clay', 'bowl', 'cylinder', 'square'], segments: 20 }), leaves = greens(p, '#5c8a4c', 5, 0.1), edge = thinLeaf(p, '#8f9c56'), bark = p.paint({ finish: 'bark', color: '#8b7a62' }), tall = h - base.y;
  const cluster = (at: Vec3, heading: number, tilt: number): void => {
    for (let i = 0; i < 7; i++) { const a = heading + i * GOLDEN, t = i === 0 ? tilt * 0.5 : 0.55 + 0.11 * i; blade(b, i % 6 === 5 ? edge : leaves[(i + Math.round(Math.abs(heading) * 7)) % 5]!, { at: add(at, around(a, 0.006, -0.004 * i)), heading: a, tilt: t, length: 0.05, width: 0.036, shape: SHAPES.oval, droop: 0.2, fold: 0.16, columns: 2, rows: 4, depth: 0.72 }); }
  };
  const fork: Vec3 = [jitter(p, 0.01), base.y + tall * 0.3, jitter(p, 0.01)];
  trunk(b, bark, [[0, base.y - 0.01, 0], fork], 0.0145, 0.011, { segments: 7 });
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7 + jitter(p, 0.3), r = i === 0 ? 0.02 : between(p, 0.07, 0.13), tip: Vec3 = [Math.sin(a) * r, base.y + tall * (i === 0 ? 0.9 : between(p, 0.55, 0.85)), Math.cos(a) * r], mid = lerp(fork, tip, 0.55);
    trunk(b, bark, [fork, [mid[0] * 1.15, mid[1] - 0.01, mid[2] * 1.15], tip], 0.0078, 0.005, { segments: 5 });
    cluster(tip, a, 0.3); cluster([mid[0] * 1.1, mid[1] + 0.012, mid[2] * 1.1], a + 1.3, 0.8);
  }
}

/** A swollen trunk under a mop of long strands. */
function ponytail(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.16, h: 0.2, forms: ['bowl', 'taper', 'cylinder', 'belly'] }), leaves = greens(p, '#6b8b47', 5), bark = p.paint({ finish: 'bark', color: '#9a8a70' }), crown = base.y + (h - base.y) * 0.56, n = 46;
  b.lathe(bark, [0, base.y - 0.01, 0], [[0.085, 0], [0.108, 0.03], [0.11, 0.06], [0.086, 0.105], [0.046, 0.15], [0.03, 0.2], [0.024, crown - base.y], [0, crown - base.y + 0.02]], 14, 70);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + jitter(p, 0.3), long = between(p, 0.5, 0.66) * (0.75 + 0.3 * k);
    blade(b, leaves[i % 5]!, { at: around(heading, 0.012, crown - 0.03 * k), heading, tilt: 0.06 + 0.55 * k, length: long, width: 0.014, shape: SHAPES.needle, droop: 1.75 + 0.75 * k + jitter(p, 0.25), fold: 0.35, columns: 1, rows: 7, depth: 0.55 });
  }
}

/** Broad leaves at the foot of arching sprays of moth-like flowers. */
function orchid(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.07, h: 0.12, forms: ['cylinder', 'taper', 'bowl'], segments: 24 }), leaves = greens(p, '#42662f', 3), stem = thinLeaf(p, '#6c7a45'), stake = p.paint({ finish: 'bamboo', color: '#b59a63' }), color = pick(p, ['#f5f1ee', '#e3a9c6', '#f0d3e0', '#c990c0']), petals = [thinLeaf(p, color), thinLeaf(p, blend(color, '#ffffff', 0.4))], lip = thinLeaf(p, blend(color, '#a02560', 0.65)), gold = thinLeaf(p, '#e3b84a'), first = p.random() * 0.8 - 0.4;
  for (let i = 0; i < 6; i++) { const heading = (i % 2) * Math.PI + 1.2 + jitter(p, 0.4), size = 0.13 + 0.016 * i; blade(b, leaves[i % 3]!, { at: around(heading, 0.012, base.y - 0.005 + 0.004 * (5 - i)), heading, tilt: 0.75 + 0.1 * (i >> 1), length: size, width: 0.062, shape: SHAPES.oval, droop: 0.6, fold: 0.2, columns: 4, rows: 6, depth: 0.6 }); }
  for (const s of [0, 1]) {
    // Up beside its stake, then over in an arch with the flowers in two rows along it.
    const heading = first + (s ? 0.9 : -0.7), tall = (h - base.y) * (1 - 0.14 * s), foot = around(heading, 0.014, base.y - 0.01), line = [foot, add(foot, around(heading, 0.004, tall * 0.42)), add(foot, around(heading, 0.012, tall * 0.76)), add(foot, around(heading, 0.055, tall * 0.96)), add(foot, around(heading, 0.12, tall * 0.98)), add(foot, around(heading, 0.18, tall * 0.88)), add(foot, around(heading, 0.215, tall * 0.74))];
    b.tube(stem, line, 0.0026, { segments: 5, smooth: 3, taper: (t) => 1 - 0.5 * t, caps: false }); b.cylinder(stake, add(foot, around(heading + 1.6, 0.007, 0)), add(foot, around(heading + 1.6, 0.007, tall * 0.8)), 0.0022, { segments: 5 });
    for (let f = 0; f < 7; f++) {
      const t = 2.55 + 3.35 * f / 6, k = Math.min(5, Math.floor(t)), at = lerp(line[k]!, line[k + 1]!, t - k), side = f % 2 ? 1 : -1, face = heading + side * 0.75, size = 0.043 * (1 - 0.06 * f), center = add(at, around(face, 0.02, -0.014)), out: Vec3 = [Math.sin(face), 0.12, Math.cos(face)];
      b.tube(stem, [at, center], 0.0014, { segments: 5, caps: false });
      // Three narrow sepals behind, two broad petals before them, and the lip.
      const petal = (turn: number, l: number, wide: number, brush: Brush, lift: number, shape: (v: number) => number): void => { const c = Math.cos(turn), q = Math.sin(turn), dir: Vec3 = [Math.cos(face) * q + out[0] * lift, c, -Math.sin(face) * q + out[2] * lift]; blade(b, brush, { at: center, ...lying(dir, [Math.cos(face), 0, -Math.sin(face)], out), length: l, width: wide, shape, droop: 0.25, columns: 2, rows: 4, depth: 0.95 }); };
      for (const turn of [0, 2.15, -2.15]) petal(turn, size, size * 0.66, petals[0]!, 0.06, SHAPES.oval);
      for (const turn of [1.32, -1.32]) petal(turn, size * 1.12, size * 1.2, petals[1]!, 0.2, SHAPES.round);
      blade(b, lip, { at: center, heading: face, tilt: 1.75, length: size * 0.55, width: size * 0.42, shape: SHAPES.oval, droop: -0.9, rows: 3, depth: 0.95 }); blade(b, gold, { at: add(center, [0, 0.002, 0]), heading: face, tilt: 1.3, length: size * 0.2, width: size * 0.18, shape: SHAPES.round, rows: 2, depth: 0.95 });
    }
    for (let q = 0; q < 2; q++) b.ellipsoid(stem, add(line[6]!, around(heading, 0.008 + 0.012 * q, -0.012 - 0.018 * q)), [0.006 - 0.0015 * q, 0.008 - 0.002 * q, 0.006 - 0.0015 * q], { segments: 6 });
  }
}

const rosette = (p: Piece, at: Vec3, color: string, r: number, n: number, fat = 0.62): void => {
  const brushes = greens(p, color, 3, 0.09);
  for (let i = 0; i < n; i++) { const k = i / (n - 1), heading = i * GOLDEN; blade(p.b, brushes[i % 3]!, { at: add(at, around(heading, r * 0.12 * k, r * 0.18 * (1 - k))), heading, tilt: 0.15 + 1.05 * k, length: r * (0.55 + 0.5 * k), width: r * fat * (0.6 + 0.4 * k), shape: SHAPES.paddle, droop: -0.3, fold: 0.3, columns: 2, rows: 3, depth: 0.6 }); }
};
/** A stem with a domed tip that follows a path in the plane facing south: deep folds lie in shade between its ribs, and along those stand pads of felt with a star of spines of all lengths. */
function column(p: Piece, brush: Brush, points: readonly Vec3[], r: number, ribs: number, spines: { brush: Brush; pad: Brush; every: number; long: number }): void {
  const { b } = p, runs = [0]; points.forEach((q, i) => { if (i > 0) runs.push(runs[i - 1]! + Math.hypot(q[0] - points[i - 1]![0], q[1] - points[i - 1]![1], q[2] - points[i - 1]![2])); });
  const total = runs.at(-1)!, at = (v: number): Vec3 => { const k = Math.min(points.length - 2, Math.max(0, runs.findIndex((l) => l >= v * total) - 1)); return lerp(points[k]!, points[k + 1]!, (v * total - runs[k]!) / (runs[k + 1]! - runs[k]!)); }, cap = r * 1.15 / total, n = ribs * 4, phase = p.random() * TAU;
  // Each year's growth is a little thicker or thinner than the last.
  const swell = (t: number): number => 1 + 0.045 * Math.sin(t * total * 17 + phase) + 0.02 * Math.sin(t * total * 41 + phase * 2);
  const on = (a: number, t: number, q: number): Vec3 => { const c = at(t), ahead = at(Math.min(1, t + 0.05)), back = at(Math.max(0, t - 0.05)), dx = ahead[0] - back[0], dy = ahead[1] - back[1], l = Math.hypot(dx, dy) || 1, side = Math.sin(a) * q * swell(t); return [c[0] + side * dy / l, c[1] - side * dx / l, c[2] + Math.cos(a) * q * swell(t)]; };
  // A row at every bend of the path, some between them, and the dome.
  const body = runs.slice(1).flatMap((to, i) => { const from = runs[i]!, parts = Math.max(1, Math.round((to - from) / (r * 2.6))); return Array.from({ length: parts }, (_, j) => (from + (to - from) * j / parts) / total * (1 - cap)); }), rows = [...body.map((t) => [t, 1] as const), ...[0, 0.36, 0.7, 1].map((w) => [1 - cap * (1 - Math.sin(w * Math.PI / 2)), Math.cos(w * Math.PI / 2)] as const)];
  b.grid(brush, n, (rows.length - 1) / b.quality, (u, v) => { const [t, k] = rows[Math.round(v * (rows.length - 1))]!, q = Math.round(u * n) % 4; return on(u * TAU, t, r * k * (q === 0 ? 1 : q === 2 ? 0.7 : 0.88)); }, { closed: true, shade: (u) => [1, 0.72, 0.38, 0.72][Math.round(u * n) % 4]! });
  const tufts = Math.floor(total * (1 - cap * 0.7) / spines.every), sharp: Vec3[] = [], thorns: [number, number, number][] = [], felt: Vec3[] = [], pads: [number, number, number][] = [];
  for (let i = 0; i < ribs; i++) for (let j = 1; j <= tufts; j++) {
    const a = i / ribs * TAU, t = Math.min(1 - cap * 0.6, (j - 0.5 * (i % 2) + jitter(p, 0.12)) * spines.every / total), o = on(a, t, r * 0.99), up = on(a, Math.min(1, t + 0.02), r * 0.99), rise = unit(subtract(up, o)), out = unit(subtract(on(a, t, r * 1.2), o)), across = unit(cross(rise, out)), size = r * 0.055 + 0.0012, first = felt.length, spin = p.random() * TAU;
    for (const [x, y] of [[-1, 0], [0, -1.4], [1, 0], [0, 1.4]] as const) felt.push(add(o, add(add(scale(across, x * size), scale(rise, y * size)), scale(out, 0.0008))));
    pads.push([first, first + 1, first + 2], [first, first + 2, first + 3]);
    for (let q = 0; q < 5; q++) {
      const last = q === 4, turn = spin + q * TAU / 4, flat = last ? 0.25 : 1, dir = unit(add(add(scale(across, Math.sin(turn) * flat), scale(rise, Math.cos(turn) * flat)), scale(out, last ? 1 : between(p, 0.35, 0.9)))), wide = scale(unit(cross(dir, Math.abs(dir[1]) > 0.9 ? across : [0, 1, 0])), 0.0004 + r * 0.004), k = sharp.length;
      sharp.push(add(o, wide), subtract(o, wide), add(o, scale(dir, spines.long * (last ? between(p, 1, 1.4) : between(p, 0.45, 0.95))))); thorns.push([k, k + 1, k + 2]);
    }
  }
  b.mesh(spines.pad, felt, pads, 180); b.mesh(spines.brush, sharp, thorns, 180);
}

function tallCactus(p: Piece): void {
  const { h } = p, base = pot(p, { r: 0.165, h: 0.28, forms: ['clay', 'taper', 'cylinder', 'bowl'], soil: false }), flesh = p.paint({ finish: 'leaf', color: varied(p, '#66855c', 0.08) }), star = { brush: p.paint({ finish: 'leaf', color: '#b59a6c' }, 'thin'), pad: p.paint({ finish: 'wool', color: '#cfc4a8' }, 'thin') }, side = p.random() < 0.5 ? 1 : -1, s = (h - base.y) / 1.24;
  p.b.polygon(p.paint({ finish: 'gravel' }), ring([0, base.y, 0], base.r + 0.001, [1, 0, 0], [0, 0, -1], 16), { bake: false });
  column(p, flesh, [0, 0.5, 1].map((k): Vec3 => [0.008 * Math.sin(k * 3), base.y - 0.01 + (h - base.y + 0.01) * k, 0]), 0.074, 11, { ...star, every: 0.063, long: 0.024 });
  const arm = (dir: number, y: number, out: number, up: number, r: number): void => {
    const turn = r * 1.5, low = base.y + y * s, elbow = Array.from({ length: 5 }, (_, i): Vec3 => { const a = i / 4 * Math.PI / 2; return [dir * (out - turn + Math.sin(a) * turn), low + turn - Math.cos(a) * turn, 0.008]; });
    column(p, flesh, [[dir * 0.045, low, 0.008], ...elbow, [dir * out, low + up * s, 0.008]], r, 7, { ...star, every: 0.06, long: 0.018 });
  };
  arm(side, 0.42, 0.155, 0.46, 0.043); arm(-side, 0.62, 0.14, 0.36, 0.038);
  if (p.random() < 0.6) for (let i = 0; i < 5; i++) blade(p.b, thinLeaf(p, '#e9a7bd'), { at: [0.012, h - 0.012, 0.03], heading: i * TAU / 5, tilt: 0.55, length: 0.032, width: 0.018, shape: SHAPES.oval, droop: 0.4, rows: 2, depth: 0.9 });
}

const succulents = (p: Piece, floor: number, half: Vec3): void => {
  const { b } = p, [x, , z] = half, green = pick(p, ['#7fa36b', '#86a98d']);
  rosette(p, [-x * 0.64, floor, -z * 0.05], green, 0.052, 16); rosette(p, [-x * 0.02, floor, z * 0.45], '#9f8fa0', 0.04, 13); rosette(p, [x * 0.74, floor, z * 0.12], '#a3bd9c', 0.042, 13, 0.8); rosette(p, [-x * 0.36, floor, z * 0.62], '#6f9a72', 0.026, 9); rosette(p, [x * 0.38, floor, z * 0.6], '#b7a98a', 0.024, 9);
  for (let i = 0; i < 11; i++) blade(b, thinLeaf(p, varied(p, '#4f7a52', 0.08)), { at: [-x * 0.18 + Math.sin(i * GOLDEN) * 0.006, floor, -z * 0.45 + Math.cos(i * GOLDEN) * 0.006], heading: i * GOLDEN, tilt: 0.14 + 0.07 * i, length: 0.072 - 0.002 * i, width: 0.014, shape: SHAPES.needle, droop: -0.25, fold: 0.5, columns: 2, rows: 3, depth: 0.7 });
  column(p, p.paint({ finish: 'leaf', color: '#5f8a55' }), [[x * 0.34, floor - 0.004, -z * 0.35], [x * 0.34, floor + 0.05, -z * 0.35]], 0.027, 9, { brush: thinLeaf(p, '#d3c39a'), pad: thinLeaf(p, '#e6dcc0'), every: 0.0095, long: 0.006 });
  const pebble = p.paint({ finish: 'rock', color: '#8f887c' });
  for (let i = 0; i < 9; i++) b.ellipsoid(pebble, [x * 0.92 * Math.sin(i * 2.7 + 0.6), floor, z * 0.86 * Math.cos(i * 1.9)], [between(p, 0.006, 0.011), 0.005, between(p, 0.005, 0.009)], { segments: 6, from: 0.4 });
};

/** A shallow bowl that stands on a floor, full of succulents. */
export function plantedBowl(p: Piece, r: number): void {
  const base = pot(p, { r, h: Math.min(0.17, r * 0.6), forms: ['bowl'], saucer: false }), k = base.r * 0.8 / 0.1;
  p.b.place([0, 0, 0], p.random() * 360, () => succulents(p, base.y / k, [0.1, 0, 0.085]), { scale: k });
}

function succulentTray(p: Piece): void {
  const { b, w, d, palette } = p, brush = p.paint(p.item.color ? p.own('ceramic', '#9a9a94') : p.random() < 0.5 ? palette.wood : { finish: 'concrete', color: '#a5a29b' }), t = 0.009, h = 0.045;
  b.box(brush, [-w / 2, 0, -d / 2], [w / 2, 0.01, d / 2], { bevel: 0.002, bake: false });
  for (const s of [1, -1]) { b.box(brush, [-w / 2, 0.01, s > 0 ? d / 2 - t : -d / 2], [w / 2, h, s > 0 ? d / 2 : -d / 2 + t], { bevel: 0.002, ...LOOSE }); b.box(brush, [s > 0 ? w / 2 - t : -w / 2, 0.01, -d / 2 + t], [s > 0 ? w / 2 : -w / 2 + t, h, d / 2 - t], { bevel: 0.002, ...LOOSE }); }
  b.quad(p.paint({ finish: 'cork', color: '#b9ae9c' }), [-w / 2 + t, 0.036, d / 2 - t], [w - 2 * t, 0, 0], [0, 0, -d + 2 * t]);
  succulents(p, 0.037, [w / 2 - t, 0, d / 2 - t]);
}

/** A glazed case of brass bars with moss and small plants inside. */
function terrarium(p: Piece): void {
  const { b, w, h } = p, a = w / 2, eaves = h * 0.66, metal = p.paint(p.item.color ? p.own('blackMetal', '#2b2b2b') : p.palette.metal), glass = p.paint({ finish: 'gloss', color: '#e8f1ee' }, 'glass'), wire = (from: Vec3, to: Vec3): void => bar(b, metal, from, to, 0.005, 0.005, { bevel: 0 });
  const corners: readonly [number, number][] = [[1, 1], [1, -1], [-1, -1], [-1, 1]], low = corners.map(([x, z]): Vec3 => [x * a, 0.004, z * a]), high = corners.map(([x, z]): Vec3 => [x * a, eaves, z * a]), ridge: Vec3[] = [[0, h, a * 0.42], [0, h, -a * 0.42]];
  b.box(metal, [-a, 0, -a], [a, 0.006, a], { bake: false });
  corners.forEach((_, i) => { const j = (i + 1) % 4; wire(low[i]!, high[i]!); wire(high[i]!, high[j]!); wire(low[i]!, low[j]!); });
  wire(ridge[0]!, ridge[1]!); wire(high[0]!, ridge[0]!); wire(high[3]!, ridge[0]!); wire(high[1]!, ridge[1]!); wire(high[2]!, ridge[1]!);
  b.quad(glass, [-a, 0.03, a], [2 * a, 0, 0], [0, eaves - 0.03, 0], LOOSE); b.quad(glass, [a, 0.03, -a], [-2 * a, 0, 0], [0, eaves - 0.03, 0], LOOSE); b.quad(glass, [a, 0.03, a], [0, 0, -2 * a], [0, eaves - 0.03, 0], LOOSE); b.quad(glass, [-a, 0.03, -a], [0, 0, 2 * a], [0, eaves - 0.03, 0], LOOSE);
  for (const [i, j, k] of [[3, 0, 0], [1, 2, 1]] as const) b.polygon(glass, [high[i]!, high[j]!, ridge[k]!], { bake: false });
  b.polygon(glass, [high[0]!, high[1]!, ridge[1]!, ridge[0]!], { bake: false }); b.polygon(glass, [high[2]!, high[3]!, ridge[0]!, ridge[1]!], { bake: false });
  const bed = p.paint({ finish: 'soil' });
  b.box(bed, [-a + 0.004, 0.006, -a + 0.004], [a - 0.004, 0.036, a - 0.004], { skip: ['B'], ...LOOSE });
  const moss = p.paint({ finish: 'moss' }), near = (): number => jitter(p, 0.01), varies = (r: number): number => r * between(p, 0.82, 1.1), turn = p.random() * TAU;
  for (const [x, z, r] of [[-0.04, 0.045, 0.035], [0.05, -0.03, 0.04], [0.03, 0.055, 0.025]] as const) { const q = varies(r); b.ellipsoid(moss, [x + near(), 0.03, z + near()], [q, q * 0.8, q * 0.85], { segments: 10, from: 0.5 }); }
  rosette(p, [-0.045 + near(), 0.036, -0.02 + near()], '#7ba06c', varies(0.04), 11); rosette(p, [0.04 + near(), 0.05, 0.02 + near()], '#a08a9c', varies(0.03), 9);
  const fernLeaf = greens(p, '#6d9445', 3), stem = thinLeaf(p, '#7a9450');
  for (let i = 0; i < 9; i++) { const heading = turn + i * GOLDEN; frond(b, fernLeaf, stem, { at: add([0.012, 0.036, -0.05], around(heading, 0.004, 0)), heading, tilt: 0.15 + 0.08 * i, length: 0.095, droop: 0.9, leaflet: 0.02, width: 0.009, pairs: 7, bare: 0.12, rows: 2, radius: 0.0011, depth: 0.6 }); }
}

/** A vine that spills over the rim and hangs, with a leaf every few centimetres. */
function vine(p: Piece, leaves: readonly Brush[], stem: Brush, from: Vec3, heading: number, out: number, drop: number, size: number, step: number, heart = true): void {
  const { b } = p, sway = jitter(p, 0.35), points: Vec3[] = [from, add(from, around(heading, out * 0.55, 0.025)), add(from, around(heading, out, -0.02))], n = Math.max(2, Math.round(drop / 0.09));
  for (let i = 1; i <= n; i++) points.push(add(from, around(heading + sway * i / n, out + 0.012 * Math.sin(i * 1.9 + heading), -0.02 - drop * i / n)));
  b.tube(stem, points, 0.0026, { segments: 5, caps: false, taper: (t) => 1 - 0.4 * t });
  let run = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, c = points[i]!, l = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), leavesHere = Math.max(1, Math.round(l / step));
    for (let j = 0; j < leavesHere; j++) {
      const at = lerp(a, c, (j + 0.5) / leavesHere), turn = heading + (++run % 2 ? 1 : -1) * between(p, 0.35, 1.25), k = size * (1.1 - 0.45 * i / points.length) * between(p, 0.85, 1.12);
      blade(b, leaves[run % leaves.length]!, { at, heading: turn, tilt: 1.15 + jitter(p, 0.25), length: k, width: k * (heart ? 0.8 : 0.95), shape: heart ? SHAPES.heart : SHAPES.ivy, droop: 0.9, fold: 0.2, columns: 2, rows: heart ? 4 : 5, depth: 0.75 });
    }
  }
}

/** A pot in a corded sling, its vines hanging from the ceiling's height. */
function hangingPlant(p: Piece): void {
  const { b, ceiling } = p, hook = typeof p.item.y === 'number' ? Math.min(p.item.y, ceiling) : Math.min(2.25, ceiling), potH = 0.15, r = 0.115, rim = Math.max(1.2, Math.min(hook - 0.34, ceiling - 0.5)), foot = rim - potH, kind = pick(p, ['pothos', 'ivy', 'spider'] as const);
  const cord = p.paint({ finish: 'cotton', color: '#a88f68' }), knot: Vec3 = [0, Math.min(rim + 0.42, ceiling - 0.08), 0], metal = p.paint(p.palette.metal), base = pot(p, { r, h: potH, forms: ['cylinder', 'taper', 'belly', 'ribbed'], at: [0, foot, 0], saucer: false, segments: 22 });
  b.lathe(metal, [0, ceiling - 0.012, 0], [[0, 0], [0.024, 0], [0.028, 0.004], [0.028, 0.012]], 14, 40);
  b.tube(metal, [[0, ceiling - 0.012, 0], [0, ceiling - 0.03, 0], [0.011, ceiling - 0.042, 0], [0, ceiling - 0.055, 0], [-0.01, ceiling - 0.045, 0]], 0.0022, { segments: 5, smooth: 2 });
  if (ceiling - 0.055 > knot[1]) b.cylinder(cord, knot, [0, ceiling - 0.052, 0], 0.0048, { segments: 5, caps: false });
  b.ellipsoid(cord, knot, [0.013, 0.022, 0.013], { segments: 8 });
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) / 4 * TAU, next = a + TAU / 8, low: Vec3 = [0, foot - 0.035, 0], q = (y: number, k: number, heading = a): Vec3 => around(heading, r * k, y);
    b.tube(cord, [knot, q(rim + 0.02, 1.06), q(rim - potH * 0.35, 1.07)], 0.004, { segments: 5, caps: false });
    for (const s of [1, -1]) b.tube(cord, [q(rim - potH * 0.35, 1.07), q(foot + potH * 0.2, 0.99, s > 0 ? next : a - TAU / 8), low], 0.0036, { segments: 5, caps: false });
  }
  b.ellipsoid(cord, [0, foot - 0.04, 0], [0.012, 0.016, 0.012], { segments: 8 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, l = between(p, 0.08, 0.13); b.cylinder(cord, [0, foot - 0.05, 0], [Math.sin(a) * 0.012, foot - 0.05 - l, Math.cos(a) * 0.012], 0.0016, { segments: 5, caps: false }); }
  if (kind === 'spider') {
    const green = greens(p, '#6b8f45', 4), cream = thinLeaf(p, '#dfe2ba');
    for (let i = 0; i < 40; i++) {
      const k = i / 39, heading = i * GOLDEN, on: Parameters<typeof sheet>[0] = { at: around(heading, 0.02, base.y), heading, tilt: 0.2 + 0.8 * k, length: between(p, 0.24, 0.34), droop: 1.5 + 0.4 * k };
      blade(b, green[i % 4]!, { ...on, width: 0.016, shape: SHAPES.needle, fold: 0.35, columns: 2, rows: 5, depth: 0.55 });
      const put = sheet(on); b.grid(cream, 1, 5, (u, v) => put((0.5 - u) * 0.005 * (1 - v * 0.9), v * 0.9, 0.0022), { shade: () => 0.9 });
    }
    return;
  }
  const ivy = kind === 'ivy', leaves = greens(p, ivy ? '#3f6334' : pick(p, ['#5f8a3a', '#6f9a3c']), 6), stem = thinLeaf(p, '#6d8248');
  for (let i = 0; i < 24; i++) { const heading = i * GOLDEN, k = i / 23; const at = stalk(b, stem, { at: around(heading, 0.03 + 0.05 * k, base.y - 0.005), heading, tilt: 0.25 + 0.75 * k, length: between(p, 0.05, 0.1), droop: 0.4 }, 0.0028, 0.8, 1).at(-1)!; blade(b, leaves[i % 6]!, { at, heading, tilt: 0.85 + 0.5 * k, length: ivy ? 0.072 : 0.09, width: ivy ? 0.07 : 0.074, shape: ivy ? SHAPES.ivy : SHAPES.heart, droop: 0.7, fold: 0.2, columns: 2, rows: ivy ? 5 : 4, depth: 0.7 }); }
  const vines = 10;
  for (let i = 0; i < vines; i++) { const a = i * TAU / vines + jitter(p, 0.25); vine(p, leaves, stem, around(a, r * 0.6, base.y + 0.01), a, r * 0.55 + between(p, 0, 0.02), between(p, 0.18, 0.6), ivy ? 0.068 : 0.074, 0.041, !ivy); }
}

/** A pot whose ivy runs down over the edge it stands on. */
function trailingIvy(p: Piece): void {
  const { b } = p, base = pot(p, { r: 0.085, h: 0.13, forms: ['clay', 'cylinder', 'belly', 'ribbed'], segments: 22 }), leaves = greens(p, '#446a35', 6), stem = thinLeaf(p, '#6d8248');
  for (let i = 0; i < 16; i++) { const heading = i * GOLDEN, k = i / 15, at = stalk(b, stem, { at: around(heading, 0.02 + 0.02 * k, base.y - 0.005), heading, tilt: 0.2 + 0.9 * k, length: between(p, 0.03, 0.06), droop: 0.4 }, 0.002, 0.8, 1).at(-1)!; blade(b, leaves[i % 6]!, { at, heading, tilt: 0.9 + 0.4 * k, length: 0.056, width: 0.054, shape: SHAPES.ivy, droop: 0.6, fold: 0.18, rows: 6, depth: 0.65 }); }
  for (let i = 0; i < 6; i++) {
    const a = (i - 2.5) * 0.42 + jitter(p, 0.1), long = between(p, 0.1, 0.17), points: Vec3[] = [[Math.sin(a) * 0.06, base.y + 0.01, Math.cos(a) * 0.06], [Math.sin(a) * 0.1, base.y + 0.03, Math.cos(a) * 0.1], [Math.sin(a) * 0.125, base.y - 0.045, Math.cos(a) * 0.125], [Math.sin(a) * 0.15, 0.012, Math.cos(a) * 0.15], [Math.sin(a) * (0.15 + long * 0.5), 0.008, Math.cos(a) * (0.15 + long * 0.45)], [Math.sin(a + 0.15) * (0.15 + long), 0.008, Math.cos(a) * (0.15 + long * 0.78)]];
    b.tube(stem, points, 0.0018, { segments: 5, smooth: 2, caps: false });
    for (let j = 0; j < 9; j++) { const t = 0.12 + 0.86 * j / 8, q = t * (points.length - 1), k = Math.min(points.length - 2, Math.floor(q)), at = lerp(points[k]!, points[k + 1]!, q - k), low = at[1] < 0.05; blade(b, leaves[(i + j) % 6]!, { at: add(at, [0, low ? 0.006 : 0, 0]), heading: a + (j % 2 ? 1.1 : -1.1), tilt: low ? 1.3 : 1.1, length: between(p, 0.04, 0.054), width: 0.048, shape: SHAPES.ivy, droop: low ? 0.2 : 0.8, fold: 0.14, rows: 6, depth: 0.8 }); }
  }
}

/** A raised pot of trailing leaves on slim legs. */
function plantStand(p: Piece): void {
  const { b, h, palette } = p, r = 0.125, rim = h * 0.7, potH = 0.2, foot = rim - potH, wooden = palette.style !== 'industrial' && palette.style !== 'modern', legs = p.paint(wooden ? palette.wood : palette.metal), hold = foot + 0.02;
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; if (wooden) b.cylinder(legs, around(a, r * 1.22, 0), around(a, r * 1.08, foot + 0.09), 0.0095, { top: 0.013, segments: 9 }); else b.cylinder(legs, around(a, r * 1.3, 0), around(a, r * 1.05, rim - 0.03), 0.0055, { segments: 7 }); }
  if (wooden) for (const a of [Math.PI / 4, -Math.PI / 4]) bar(b, legs, around(a + Math.PI, r * 1.1, hold - 0.012), around(a, r * 1.1, hold - 0.012), 0.022, 0.022);
  else for (const y of [rim - 0.05, foot * 0.4]) b.tube(legs, Array.from({ length: 20 }, (_, i) => around(i / 20 * TAU, r * (y > foot ? 1.06 : 1.2), y)), 0.005, { segments: 6, closed: true });
  if (!wooden) b.lathe(legs, [0, foot - 0.006, 0], [[0, 0], [r * 0.9, 0], [r * 0.9, 0.006], [0, 0.006]], 18, 30);
  const base = pot(p, { r, h: potH, at: [0, foot, 0], saucer: false, forms: ['cylinder', 'taper', 'ribbed', 'belly'], segments: 24 }), leaves = greens(p, pick(p, ['#55813c', '#456f3b', '#6d9245']), 6), stem = thinLeaf(p, '#73894c');
  for (let i = 0; i < 26; i++) {
    const k = i / 25, heading = i * GOLDEN + jitter(p, 0.2), at = stalk(b, stem, { at: around(heading, 0.02 + 0.05 * k, base.y - 0.005), heading, tilt: 0.1 + 0.75 * k, length: (h - rim) * (0.72 - 0.35 * k) * between(p, 0.85, 1.1), droop: 0.45 }, 0.0028, 0.7, 2).at(-1)!, size = between(p, 0.075, 0.105);
    blade(b, leaves[i % 6]!, { at, heading, tilt: 0.65 + 0.55 * k, length: size, width: size * 0.78, shape: SHAPES.heart, droop: 0.75, fold: 0.22, columns: 2, rows: 5, depth: 0.55 });
  }
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + jitter(p, 0.4); vine(p, leaves, stem, around(a, r * 0.65, base.y + 0.01), a, r * 0.5, between(p, 0.1, 0.24), 0.07, 0.05); }
}

/** An old trunk with a loose cloud of narrow silver leaves, set in pairs along its twigs. */
function oliveTree(p: Piece): void {
  const { b, h } = p, base = pot(p, { r: 0.21, h: 0.36, forms: ['clay', 'belly', 'square', 'taper'] }), leaves = greens(p, '#75875f', 6, 0.14), bark = p.paint({ finish: 'bark', color: '#988b75' }), young = p.paint({ finish: 'bark', color: '#8a8a6c' }), tall = h - base.y, fork: Vec3 = [0.03, base.y + tall * 0.4, -0.02], fruit = p.paint({ finish: 'wax', color: '#4a4a35' });
  trunk(b, bark, [[0, base.y - 0.02, 0], [0.03, base.y + tall * 0.1, 0.012], [-0.012, base.y + tall * 0.24, -0.02], fork], 0.036, 0.024, { segments: 10, knots: 0.13 });
  let count = 0;
  const twig = (from: Vec3, dir: Vec3, long: number): void => {
    const d = unit(dir), sag = around(Math.atan2(d[0], d[2]), long * 0.06, -long * 0.12), at = (t: number): Vec3 => add(add(from, scale(d, long * t)), scale(sag, t * t)), pairs = Math.round(long / 0.026);
    b.tube(young, [0, 0.5, 1].map(at), 0.0028, { segments: 5, caps: false, taper: (t) => 1 - 0.55 * t });
    for (let i = 0; i < pairs; i++) {
      const t = 0.12 + 0.88 * (i + 0.6) / pairs, o = at(t), turn = i * 1.57 + from[0] * 9;
      for (const s of [0, Math.PI]) {
        const side = unit(cross(d, [Math.sin(turn + s), 0.3, Math.cos(turn + s)])), out = unit(add(add(scale(d, 0.75), scale(side, 0.8)), [0, 0.12, 0])), size = between(p, 0.05, 0.07) * (1 - 0.25 * t);
        blade(b, leaves[count++ % 6]!, { at: o, heading: Math.atan2(out[0], out[2]), tilt: Math.acos(clamp(out[1], -1, 1)), length: size, width: 0.0135, shape: SHAPES.lance, droop: 0.35, columns: 1, rows: 3, depth: 0.72 });
      }
    }
    if (count % 5 === 0) b.ellipsoid(fruit, add(at(0.4), [0.006, -0.016, 0.004]), [0.007, 0.0095, 0.007], { segments: 6 });
  };
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + jitter(p, 0.35), r = between(p, 0.2, 0.32), tip: Vec3 = [Math.sin(a) * r, h - 0.2 - between(p, 0, 0.28), Math.cos(a) * r], mid = add(lerp(fork, tip, 0.5), add([0, 0.03, 0], around(a, 0.03, 0)));
    trunk(b, bark, [fork, mid, tip], 0.0125, 0.0045, { segments: 6 });
    twig(tip, add(around(a, 0.5, 0.75), around(a + 1.6, jitter(p, 0.4), 0)), between(p, 0.18, 0.24));
    for (let k = 0; k < 5; k++) { const t = 0.3 + 0.16 * k, s = a + (k % 2 ? 1 : -1) * between(p, 0.7, 1.7); twig(t < 0.5 ? lerp(fork, mid, t * 2) : lerp(mid, tip, t * 2 - 1), around(s, 0.8, between(p, 0.15, 0.9)), between(p, 0.16, 0.25)); }
  }
}

/** Sized by its pot: that is all it needs of a floor or a shelf, and leaves find their own way past walls. */
const potted = (r: number, h: number, build: (p: Piece) => void): PieceDef => ({ size: [2 * r, h, 2 * r], solid: () => [{ min: [-r, 0, -r], max: [r, 0.5, r] }], build: besideWalls(build) });
const onTop = (size: Vec3, build: (p: Piece) => void): PieceDef => ({ size, mount: 'top', build: besideWalls(build) });

export const greenery: PieceSet = {
  'rubber-plant': potted(0.17, 1.56, rubberPlant), 'bird-of-paradise': potted(0.2, 1.64, birdOfParadise), 'zz-plant': potted(0.17, 0.83, zzPlant), 'peace-lily': potted(0.17, 1.03, peaceLily), 'indoor-palm': potted(0.2, 1.91, indoorPalm),
  'fiddle-leaf': potted(0.23, 2.44, fiddleLeaf), 'snake-plant': potted(0.15, 0.87, snakePlant), monstera: potted(0.21, 1.31, monstera), calathea: potted(0.16, 0.83, calathea), 'ponytail-palm': potted(0.17, 1.01, ponytail),
  'tall-cactus': potted(0.18, 1.5, tallCactus), 'olive-tree-pot': potted(0.22, 1.59, oliveTree), 'plant-stand': potted(0.16, 0.92, plantStand),
  fern: onTop([0.2, 0.4, 0.2], fern), 'aloe-pot': onTop([0.2, 0.36, 0.2], aloe), 'jade-plant': onTop([0.2, 0.4, 0.2], jade), orchid: onTop([0.16, 0.53, 0.16], orchid), 'succulent-tray': onTop([0.36, 0.12, 0.2], succulentTray), terrarium: onTop([0.21, 0.25, 0.21], terrarium), 'trailing-ivy': onTop([0.2, 0.17, 0.2], trailingIvy),
  'hanging-plant': { size: [0.53, 0.82, 0.52], mount: 'ceiling', build: besideWalls(hangingPlant) },
};
