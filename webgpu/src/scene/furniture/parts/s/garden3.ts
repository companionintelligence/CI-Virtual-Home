import { lerp, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { GOLDEN, greens, sheet, thinLeaf } from '../d/plants';
import { LOOSE, TAU, add, around, between, jitter, spread, varied } from '../d/shapes';
import { BROAD, CRACK, EARTH, KITE, NOTCHED, OVAL, POINTED, WET, WHITE, WOOD, bead, crumbs, flowerpot, frond, herb, kept, leaf, shoot, stake, stem, trefoil, trowel } from './garden2';

const SIDES = [1, -1] as const, WEATHERED = '#94897a';

/** A bed of weathered boards round four posts, `z` from the middle, full of soil up to `fill`. */
function bed(p: Piece, [w, h, d]: Vec3, z: number, rows: number, fill: number): void {
  const { b } = p, t = 0.026, each = h / rows, x = w / 2, near = z + d / 2, far = z - d / 2, bevel = b.quality < 0.75 ? 0 : 0.004, board = (): Brush => p.paint({ finish: 'pine', color: varied(p, WEATHERED, 0.1) });
  for (let i = 0; i < rows; i++) {
    const y0 = i * each + 0.002, y1 = (i + 1) * each - 0.003, out = Math.abs(jitter(p, 0.003));
    b.box(board(), [-x + 0.0035, y0, near - t - out], [x - 0.0035, y1, near - out], { bevel, skip: i < rows - 1 ? ['N', 'B'] : ['B'], bake: false }); b.box(board(), [-x, y0, far], [x, y1, far + t], { skip: ['B'], bake: false });
    for (const s of SIDES) b.box(board(), [s > 0 ? x - t - 0.004 : -x + 0.004, y0, far + t], [s > 0 ? x - 0.004 : -x + 0.004 + t, y1, near - t + bevel], { skip: ['B', 'N', 'S'], bake: false });
  }
  for (const s of SIDES) for (const q of [near - t - 0.021, far + t + 0.021]) b.box(board(), [s * (x - t - 0.022) - 0.02, 0, q - 0.02], [s * (x - t - 0.022) + 0.02, h + 0.012, q + 0.02], { ...LOOSE, skip: ['B'] });
  b.grid(p.paint(EARTH), 7, 5, (u, v) => [(u - 0.5) * (w - 2 * t), fill + 0.007 * Math.sin(u * 17 + v * 5) + 0.004 * Math.sin(v * 23 + u * 9), near - t - v * (d - 2 * t)]);
}

/** Runner beans on their canes, one row behind the other in growth. */
function beans(p: Piece): void {
  const { b } = p, cane = p.paint({ finish: 'bamboo', color: '#bda56c' }), vine = thinLeaf(p, '#6c9140'), green = greens(p, '#5d9a3c', 4, 0.12), red = [thinLeaf(p, '#cf3a22'), thinLeaf(p, '#b92c1c')], y = 0.165, W = 0.74;
  bed(p, [W, 0.2, 0.49], 0, 2, y);
  for (const [side, tall, n, paint] of [[-1, 0.5, 5, '#7a5a96'], [1, 0.98, 10, '#d97f35']] as const) {
    const leaves = b.segments(n, n * 0.6);
    for (let i = 0; i < 4; i++) {
      const x = side * 0.178 + (i - 1.5) * 0.082, z = i % 2 ? -0.075 : 0.05, foot: Vec3 = [x, y - 0.02, z], head: Vec3 = [x * 0.98 + jitter(p, 0.012), 1.215 + jitter(p, 0.02), z * 0.4], turns = b.segments(side > 0 ? 5 : 3);
      b.cylinder(cane, foot, head, 0.006, { top: 0.0045, segments: 5, bevel: 0, caps: false });
      stem(b, vine, Array.from({ length: turns + 1 }, (_, k) => add(lerp(foot, head, k / turns * tall), around(k * 2.2 + i, 0.009, 0))), 0.0032, 0.5);
      for (let j = 0; j < leaves; j++) {
        const t = 0.05 + (tall - 0.05) * (j + between(p, 0.3, 1)) / leaves, size = between(p, 0.062, 0.084) * (1 - 0.25 * t), on = kept({ at: lerp(foot, head, t), heading: j * GOLDEN + i * 1.3, tilt: between(p, 0.7, 1.1), length: between(p, 0.035, 0.06), droop: 0.4 }, [0.37, 0.25], size * 0.95);
        leaf(b, vine, { ...on, width: 0.005, fold: 0.7 }); trefoil(b, green[(i + j) % 4]!, sheet(on)(0, 0.96), on.heading, on.tilt + 0.55, size, POINTED, 0.86);
      }
      // Flowers sit in twos along a stalk of their own.
      if (side > 0) for (const t of [0.4 + 0.05 * i, 0.72 + 0.04 * i]) {
        const on = kept({ at: lerp(foot, head, t), heading: i * 1.9 + t * 9, tilt: 0.85, length: 0.085, droop: -0.5 }, [0.37, 0.25], 0.018), put = sheet(on);
        leaf(b, vine, { ...on, width: 0.004, fold: 0.7 });
        for (const [k, v] of [0.55, 0.78, 1].entries()) for (const s of [0, 1]) leaf(b, red[s]!, { at: put(0, v), heading: on.heading + 1.5 + k * 2 + s * 2.6, tilt: 0.7 + 0.5 * s, length: 0.021, width: 0.02, fold: 0.5, droop: 0.9, depth: 0.85 });
      }
    }
    stake(p, [side * 0.178, y - 0.03, 0.195], side * 3, 0.034, 0.17, { finish: 'paintedWood', color: paint }, { t: 0.006 });
  }
}

/** Two tomato plants in pots, heavy with green fruit. */
function tomatoes(p: Piece): void {
  const { b } = p, green = greens(p, '#54803a', 4, 0.12), stalk = thinLeaf(p, '#73914a'), cane = p.paint({ finish: 'bamboo', color: '#b89f68' }), fruit = ['#93b04c', '#86a645', '#a3b85a'].map((color) => p.paint({ finish: 'gloss', color })), string = p.paint({ finish: 'linen', color: '#c5ab78' });
  const plant = (x: number, z: number, path: readonly Vec3[], trusses: readonly (readonly [number, number, number])[], count: number, top: number): void => {
    const leaves = b.segments(count, count * 0.72);
    flowerpot(p, [x, 0, z], 0.112, 0.2, { segments: 13 });
    b.cylinder(cane, [x - 0.012, 0.15, z - 0.012], [x - 0.02, top, z - 0.02], 0.006, { top: 0.005, segments: 5, bevel: 0 });
    const line = path.map(([a, y, c]): Vec3 => [x + a, y, z + c]), at = (t: number): Vec3 => { const k = Math.min(line.length - 2, Math.floor(t * (line.length - 1))); return lerp(line[k]!, line[k + 1]!, t * (line.length - 1) - k); };
    stem(b, stalk, line, 0.0065, 0.45);
    if (b.quality > 0.7) for (const t of [0.3, 0.52]) stem(b, string, [0, 1, 2].map((k) => add(at(t), around(k * TAU / 3, 0.0125, 0.002 * k))), 0.0024, 1, true);
    for (let i = 0; i < leaves; i++) {
      const t = 0.12 + 0.88 * i / (leaves - 1), bend = 0.95, on = kept({ at: at(t), heading: i * GOLDEN + x * 9, tilt: 0.7 + 0.25 * Math.sin(i * 2), droop: bend, length: between(p, 0.15, 0.2) * (1 - 0.3 * t) }, [0.375, 0.25], 0.09), long = on.length, put = sheet(on);
      leaf(b, stalk, { ...on, width: 0.006, fold: 0.8 });
      for (const [v, s] of [[0.4, 1], [0.46, -1], [0.74, 1], [0.78, -1], [0.97, 0]] as const) leaf(b, green[(i + Math.round(v * 10)) % 4]!, { at: put(0, v), heading: on.heading + s * 1.1, tilt: on.tilt + bend * v, length: long * (s ? 0.5 : 0.6), width: long * (s ? 0.33 : 0.42), edge: NOTCHED });
    }
    // Small leaves close to the stem fill the plant.
    for (let n = b.segments(12, 5), i = n; i > 0; i--) leaf(b, green[i % 4]!, { ...kept({ at: at(0.15 + 0.84 * i / n), heading: i * GOLDEN + 1, tilt: 0.75 + 0.3 * Math.sin(i * 3), length: 0.085, droop: 0.6 }, [0.375, 0.25], 0.02), width: 0.052 });
    trusses.forEach(([t, n, heading], i) => {
      const end = shoot(b, stalk, { at: at(t), heading, tilt: 1.1, droop: 1.6, length: 0.085 }, 0.0026, 2, 0.7).at(-1)!;
      for (let k = 0; k < n; k++) { const r = between(p, 0.0165, 0.022), s = ((k % 2) - 0.5) * 0.038; bead(b, fruit[(i + k) % 3]!, add(end, [s * Math.cos(heading) + jitter(p, 0.003), -0.012 - 0.024 * k, s * Math.sin(heading) + 0.006]), r, 0.9); }
    });
  };
  plant(-0.185, 0.0, [[0, 0.16, 0], [0.004, 0.38, 0.008], [-0.012, 0.6, 0], [-0.004, 0.82, 0.006], [-0.014, 1.02, 0]], [[0.36, 3, 0.4], [0.58, 2, 5.6], [0.72, 2, 0.9]], 10, 1.1);
  plant(0.105, -0.05, [[0, 0.16, 0], [0.006, 0.4, 0.006], [0.02, 0.62, 0.02], [0.09, 0.72, 0.06], [0.16, 0.66, 0.09], [0.19, 0.5, 0.1]], [[0.62, 3, 0.3], [0.86, 3, 0.8]], 8, 0.78);
  // The slate leans on the left pot.
  b.place([-0.19, 0.0025, 0.195], 4, () => {
    b.box(p.paint(WOOD), [-0.085, 0, -0.005], [0.085, 0.13, 0.005], LOOSE); b.quad(p.paint({ finish: 'paint', color: '#3d4244' }), [-0.073, 0.012, 0.0056], [0.146, 0, 0], [0, 0.106, 0], { bake: false });
    for (let i = 0; i < 9; i++) { const a = 0.18 * Math.sin(i * 5), x = -0.056 + (i % 5) * 0.026 + 0.004 * Math.sin(i * 3), y = i < 5 ? 0.072 : 0.03; b.quad(p.paint({ finish: 'paper', color: '#cfd0ca' }), [x, y, 0.0062], [0.0032 * Math.cos(a), 0.0032 * Math.sin(a), 0], [-0.03 * Math.sin(a), 0.03 * Math.cos(a), 0], { bake: false }); }
  }, { pitch: -24 });
}

/** Strawberries in a bed at knee height; a single ripe one hangs over the front board. */
function strawberries(p: Piece): void {
  const { b } = p, green = greens(p, '#4f8a3c', 4, 0.12), stalk = thinLeaf(p, '#83a05a'), white = thinLeaf(p, '#efeee6'), gold = p.paint({ finish: 'leaf', color: '#d8b13c' }), pale = p.paint({ finish: 'gloss', color: '#a9bf73' }), z0 = -0.03, top = 0.4;
  bed(p, [0.74, 0.42, 0.43], z0, 3, top - 0.01);
  for (const [i, [x, z]] of ([[-0.25, 0.075], [-0.03, 0.095], [0.22, 0.07], [-0.13, -0.09], [0.1, -0.08], [0.27, -0.1], [-0.28, -0.11]] as const).entries()) for (let j = 0, n = b.segments(6, 5); j < n; j++) {
    const on = kept({ at: [x, top - 0.01, z0 + z], heading: j * 1.2 + i * 1.9, tilt: 0.3 + 0.13 * j, droop: 0.5, length: between(p, 0.075, 0.11) }, [0.375, 0.25], 0.058);
    leaf(b, stalk, { ...on, width: 0.006, fold: 0.7 }); trefoil(b, green[(i + j) % 4]!, sheet(on)(0, 0.97), on.heading, on.tilt + 0.7, between(p, 0.05, 0.062), b.quality < 0.75 ? KITE : BROAD, 0.84);
  }
  for (const [x, z, y] of [[-0.17, 0.13, 0.1], [0.12, 0.14, 0.095], [0.3, 0.1, 0.085], [0.0, -0.02, 0.135], [-0.31, 0.05, 0.09]] as const) {
    const at: Vec3 = [x, top + y, z0 + z];
    stem(b, stalk, [[x - 0.02, top, z0 + z - 0.04], [x - 0.004, top + y * 0.6, z0 + z - 0.01], at], 0.0018, 0.8);
    b.place(at, x * 200, () => { for (let k = 0; k < 5; k++) leaf(b, white, { at: [0, 0, 0], heading: k / 5 * TAU, tilt: 1.25, length: 0.0165, width: 0.0165, droop: 0.2, fold: 0.1, depth: 0.85 }); bead(b, gold, [0, 0.003, 0], 0.005, 0.6, true); }, { pitch: 35 });
  }
  for (const [x, y, z] of [[-0.21, 0.045, 0.15], [-0.183, 0.03, 0.165], [0.2, 0.04, 0.155], [-0.015, 0.035, 0.165], [0.228, 0.028, 0.17]] as const) { bead(b, pale, [x, top + y, z0 + z], 0.0095, 1.25, x < 0); leaf(b, stalk, { at: [x, top + y + 0.009, z0 + z], heading: 3, tilt: 0.7, length: 0.055, width: 0.004, fold: 0.7 }); }
  // The ripe one: broad shoulders, a blunt tip, seeds in its skin and a crown of small leaves.
  const x = 0.075, z = z0 + 0.245, y = 0.352, long = 0.047, wide = (v: number): number => 0.0195 * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.35)), 0.5), on = (a: number, v: number, over = 0): Vec3 => [x + Math.cos(a) * (wide(v) + over), y - long * (1 - v) + 0.004, z - Math.sin(a) * (wide(v) + over)];
  stem(b, stalk, [[x - 0.03, top, z0 + 0.12], [x - 0.012, top + 0.055, z0 + 0.19], [x - 0.002, top + 0.034, z0 + 0.238], [x, y + 0.004, z]], 0.0022, 0.8);
  b.grid(p.paint({ finish: 'gloss', color: '#a9211a' }), 10, 6, (u, v) => on(u * TAU, v), { closed: true });
  const seeds = p.paint({ finish: 'paper', color: '#dcb765' }), corners: Vec3[] = [], faces: [number, number, number][] = [];
  for (let i = 0, n = b.segments(28); i < n; i++) { const v = 0.12 + 0.72 * (i + 0.5) / n, a = i * GOLDEN, k = corners.length; corners.push(on(a - 0.075, v, 0.0005), on(a, v - 0.034, 0.0005), on(a + 0.075, v, 0.0005), on(a, v + 0.034, 0.0005)); faces.push([k, k + 1, k + 2], [k, k + 2, k + 3]); }
  b.mesh(seeds, corners, faces);
  for (let k = 0; k < 7; k++) leaf(b, green[k % 2]!, { at: [x, y + 0.003, z], heading: k / 7 * TAU, tilt: 1.3, droop: 0.95, length: 0.022, width: 0.0105, depth: 0.8 });
}

/** A cushion of thyme in flower, and three photographs of how it grew. */
function thyme(p: Piece): void {
  const { b } = p, front = 0.1, top = 0.2, green = greens(p, '#7c9465', 4, 0.12), pink = [thinLeaf(p, '#d8a3bd'), thinLeaf(p, '#c98bab')];
  bed(p, [0.75, 0.19, 0.35], front - 0.175, 2, 0.165);
  const rise = (x: number, z: number): number => { const q = Math.hypot(x / 0.34, (z + 0.075) / 0.16); return 0.16 + 0.085 * Math.sqrt(Math.max(0, 1 - q * q)) + 0.012 * Math.sin(x * 29 + 1) * Math.sin(z * 37); };
  b.grid(p.paint({ finish: 'moss', color: '#66804f' }), 18, 6, (u, v) => { const a = u * TAU, q = 1 - v, x = Math.cos(a) * 0.335 * q, z = -0.075 - Math.sin(a) * 0.152 * q; return [x, rise(x, z), z]; }, { closed: true });
  for (let i = 0, n = b.segments(190); i < n; i++) {
    const a = i * GOLDEN, q = Math.sqrt((i + 0.5) / n) * 0.97, x = Math.cos(a) * 0.335 * q, z = -0.075 + Math.sin(a) * 0.152 * q, at: Vec3 = [x, rise(x, z) - 0.002, z], heading = Math.atan2(x, z + 0.075) + jitter(p, 1);
    leaf(b, green[i % 4]!, { at, heading, tilt: 0.25 + q * 0.6 + jitter(p, 0.4), length: between(p, 0.016, 0.028), width: 0.011, depth: 0.7 });
    if (i % 2) for (const s of [0, 1]) leaf(b, pink[s]!, { at: add(at, [jitter(p, 0.012), 0.014 + s * 0.002, jitter(p, 0.012)]), heading: p.random() * TAU, tilt: 1.2, length: 0.009, width: 0.008, fold: 0.1, depth: 0.95 });
  }
  b.box(p.paint({ finish: 'pine', color: '#a39887' }), [-0.372, top - 0.006, front + 0.002], [0.372, top + 0.016, 0.248], { bevel: 0.003, bake: false });
  for (const s of SIDES) b.box(p.paint({ finish: 'pine', color: '#8c8173' }), [s * 0.33 - 0.02, 0, 0.17], [s * 0.33 + 0.02, top - 0.006, 0.21], { ...LOOSE, skip: ['B', 'T'] });
  for (const [i, [x, grown]] of ([[-0.215, 0.26], [0.005, 0.52], [0.225, 0.84]] as const).entries()) b.place([x, top + 0.0165, 0.175 + jitter(p, 0.006)], [5, -3, 4][i]!, () => {
    const flat = (color: string, points: readonly Vec2[], y: number, finish: 'paper' | 'gloss' = 'paper'): void => b.polygon(p.paint({ finish, color }), points.map(([a, c]) => [a * 0.044, y, -c * 0.044]), { bake: false }), patch = (cx: number, cy: number, rx: number, ry: number, n: number): Vec2[] => Array.from({ length: n }, (_, k) => [cx + Math.cos(k / n * TAU) * rx * (1 + 0.12 * Math.sin(k * 4)), cy + Math.sin(k / n * TAU) * ry]);
    b.box(p.paint({ finish: 'paper', color: '#eeebe3' }), [-0.052, 0, -0.056], [0.052, 0.0016, 0.052], { ...LOOSE, skip: ['B'] });
    flat('#5b4636', [[-1, -0.95], [1, -0.95], [1, 1.02], [-1, 1.02]], 0.002); flat('#8f8577', [[-1, -0.95], [1, -0.95], [1, -0.62], [-1, -0.62]], 0.0024); flat('#6f8b57', patch(0, 0.12, grown, 0.3 + grown * 0.42, 11), 0.0026);
    for (let k = 0; k < 3 + i * 3; k++) flat('#d49ab7', patch(Math.sin(k * 2.4) * grown * 0.66, 0.12 + Math.cos(k * 3.1) * (0.18 + grown * 0.26), 0.075, 0.075, 5), 0.003);
  });
}

/** A rosette of thick pointed leaves that leaves room round the heading `clear`. */
function aloe(p: Piece, at: Vec3, long: number, count: number, clear: number): void {
  const { b } = p, look = ['#7a9b76', '#8aa77f', '#6d8f6c'].map((color) => p.paint({ finish: 'leaf', color: varied(p, color, 0.05) })), n = b.segments(count, 6);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), first = i * GOLDEN + jitter(p, 0.12), off = Math.atan2(Math.sin(first - clear), Math.cos(first - clear)), heading = Math.abs(off) < 0.62 ? clear + (off < 0 ? -0.62 : 0.62) : first;
    const half = long * 0.105 * (0.72 + 0.28 * k), on = sheet(kept({ at: add(at, around(heading, 0.004 + long * 0.05 * k, -0.004)), heading, tilt: 0.1 + 0.95 * k, droop: -0.4 * k + 0.12, length: long * between(p, 0.86, 1.05) * (0.7 + 0.3 * Math.sin(Math.PI * (0.25 + 0.6 * k))) }, [0.36, 0.2], 0, false));
    // Its section: two edges, a shallow hollow above and a full back below.
    const section = (v: number, w: number): Vec3[] => [on(w, v, 0), on(0, v, -w * 0.18), on(-w, v, 0), on(0, v, -w * 0.95)], points = [...section(0, half * 0.92), ...section(0.42, half * 0.9), on(0, 1)];
    b.mesh(look[i % 3]!, points, [0, 1, 2, 3].flatMap((j): [number, number, number][] => { const c = (j + 1) % 4; return [[j, c + 4, j + 4], [j, c, c + 4], [j + 4, c + 4, 8]]; }), 50);
  }
}
function aloes(p: Piece): void {
  const { b } = p;
  let x = -0.35;
  for (const [i, [r, h]] of ([[0.054, 0.1], [0.067, 0.128], [0.082, 0.158], [0.099, 0.19]] as const).entries()) {
    const at: Vec3 = [x + r, 0, jitter(p, 0.012)], pot = flowerpot(p, at, r, h, { segments: 14 + i }), y = 0.045 + 0.012 * i;
    x += 2 * r + 0.032;
    aloe(p, pot.at, 0.105 + 0.022 * i, 8 + i, 0.55); crumbs(p, p.paint(EARTH), pot.at, pot.r * 0.8, 4, 0.004);
    // An empty label on its stick, at the edge of the soil.
    b.place(add(pot.at, around(0.55, pot.r * 0.78, 0)), jitter(p, 12), () => { b.box(p.paint(WOOD), [-0.0025, -0.01, -0.0015], [0.0025, y + 0.02, 0.0012], { ...LOOSE, skip: ['B', 'T'] }); b.box(p.paint(WHITE), [-0.02, y, 0.0013], [0.02, y + 0.028, 0.0035], { ...LOOSE, bevel: b.quality < 0.75 ? 0 : 0.0008 }); }, { pitch: -6, roll: jitter(p, 4) });
  }
}

/** A young fern with a trowel in its pot, and a cutting beside it. */
function fernAndCutting(p: Piece): void {
  const { b } = p, green = greens(p, '#6aa53f', 4, 0.12), rib = thinLeaf(p, '#8aa84e'), pot = flowerpot(p, [-0.11, 0, 0], 0.108, 0.185, { soil: WET, segments: 16 }), n = 12;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), heading = i * GOLDEN + 0.4, on = kept({ at: add(pot.at, around(heading, 0.008 + 0.016 * k, 0)), heading, tilt: 0.12 + 0.6 * k, droop: 0.95 + 0.35 * k + jitter(p, 0.15), length: between(p, 0.25, 0.3) * (0.86 + 0.14 * k) }, [0.36, 0.2], 0.036, false);
    shoot(b, rib, on, 0.0022, 3, 0.35); frond(b, green[i % 4]!, on, 11, (t) => 0.043 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.3 + t * 0.68)), 0.8), 0.14);
  }
  crumbs(p, p.paint(WET), pot.at, 0.08, 6, 0.007);
  const enamel = { finish: 'gloss', color: '#a83a2c' } as const;
  b.place(add(pot.at, [0.062, 0.066, 0.05]), 141, () => trowel(p, enamel, enamel), { roll: -72 });
  const small = flowerpot(p, [0.2, 0, 0.05], 0.062, 0.108, { soil: WET, segments: 13 }), needle = greens(p, '#5f8a58', 3, 0.12), bark = thinLeaf(p, '#83875a');
  for (let i = 0; i < 4; i++) {
    const on = { at: add(small.at, around(i * GOLDEN, i ? 0.007 : 0, 0)), heading: i * GOLDEN, tilt: i ? 0.24 : 0.03, droop: i ? -0.15 : 0.05, length: i ? 0.095 + 0.012 * i : 0.165 }, put = sheet(on), many = b.segments(i ? 14 : 24);
    shoot(b, bark, on, 0.0026, 1, 0.6);
    for (let j = 0; j < many; j++) { const v = 0.12 + 0.88 * j / (many - 1); leaf(b, needle[j % 3]!, { at: put(0, v), heading: j * GOLDEN + i, tilt: 0.85 - 0.45 * v, length: 0.031 - 0.008 * v, width: 0.0068, fold: 0.5, droop: 0.2, depth: 0.75 }); }
  }
}

/** Dry soil broken into plates that curl up at their rims. No sun reaches into the cracks: their sides are as dark as `deep`, the soil below. */
export function cracked(p: Piece, deep: Brush, plates: readonly (readonly Vec2[])[], y: number, color = '#a8947a'): void {
  const { b } = p, { batch } = deep;
  for (const outline of plates) {
    const n = outline.length, c: Vec2 = [outline.reduce((s, q) => s + q[0], 0) / n, outline.reduce((s, q) => s + q[1], 0) / n], up = between(p, 0.001, 0.0035), at = (k: number, over: number) => outline.map(([x, z]): Vec3 => [c[0] + (x - c[0]) * k, y + over, c[1] + (z - c[1]) * k]), rim = at(0.97, up), first = batch.vertices;
    b.mesh(p.paint({ finish: 'stucco', color: varied(p, color, 0.07) }), [...rim, [c[0], y - 0.0005, c[1]]], outline.map((_, i) => [i, (i + 1) % n, n]), 45);
    b.mesh(deep, [...at(1, -0.006), ...rim], outline.flatMap((_, i): [number, number, number][] => { const j = (i + 1) % n; return [[i, j, j + n], [i, j + n, i + n]]; }), 45);
    batch.charts.fill(-1 - 60, first, batch.vertices);
  }
}
/** A flat white moisture sensor. */
export const sensor = (p: Piece, at: Vec3, turn: number, h = 0.1): void => stake(p, at, turn, 0.022, h, WHITE, { t: 0.004, lean: 4, draw: (z) => p.b.quality > 0.75 && p.b.polygon(p.paint({ finish: 'plastic', color: '#9fa7a6' }), Array.from({ length: 6 }, (_, i): Vec3 => [Math.cos(i / 6 * TAU) * 0.0036, h - 0.016 + Math.sin(i / 6 * TAU) * 0.0036, z + 0.0005]), { bake: false }) });

/** A thirsty planter and a watered one on a crate. */
function planters(p: Piece): void {
  const { b } = p, white: { finish: 'ceramic'; color: string } = { finish: 'ceramic', color: '#e6e3da' }, wood = (): Brush => p.paint({ finish: 'pine', color: varied(p, '#a88a63', 0.08) }), h = 0.15;
  const bevel = b.quality < 0.75 ? 0 : 0.002;
  for (let i = 0; i < 4; i++) { const z = -0.175 + i * 0.0885; b.box(wood(), [-0.33, h - 0.014, z], [0.33, h, z + 0.0825], { bevel, skip: ['B'], bake: false }); }
  for (const [y0, y1] of [[0.004, 0.064], [0.074, 0.132]] as const) { b.box(wood(), [-0.325, y0, 0.158], [0.325, y1, 0.17], { bevel, skip: ['B'], bake: false }); for (const s of SIDES) b.box(wood(), [s > 0 ? 0.313 : -0.325, y0, -0.17], [s > 0 ? 0.325 : -0.313, y1, 0.157], { ...LOOSE, skip: ['B', 'S'] }); }
  for (const s of SIDES) b.box(wood(), [s * 0.295 - 0.018, 0, 0.13], [s * 0.295 + 0.018, 0.135, 0.157], { ...LOOSE, skip: ['B', 'N', 'T'] });
  for (const [x, dry] of [[-0.165, true], [0.165, false]] as const) {
    const pot = flowerpot(p, [x, h, 0], 0.098, 0.13, { look: white, soil: dry ? CRACK : WET, segments: b.quality < 0.75 ? 22 : 16, rim: 1, fill: 0.86 });
    if (dry) {
      const m = 7, inner = Array.from({ length: m }, (_, i): Vec2 => { const a = (i + jitter(p, 0.2)) / m * TAU, q = pot.r * between(p, 0.42, 0.55); return [x + Math.cos(a) * q, Math.sin(a) * q]; }), rim = Array.from({ length: m }, (_, i): Vec2 => { const a = (i + 0.04) / m * TAU; return [x + Math.cos(a) * pot.r * 0.95, Math.sin(a) * pot.r * 0.95]; });
      cracked(p, p.paint(CRACK), [inner.map(([a, c]): Vec2 => [x + (a - x) * 0.92, c * 0.92]).reverse(), ...inner.map((q, i) => { const j = (i + 1) % m, near = (a: Vec2, c: Vec2, t: number): Vec2 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; return [near(rim[i]!, rim[j]!, 0.05), near(q, inner[j]!, 0.05), near(inner[j]!, q, 0.05), near(rim[j]!, rim[i]!, 0.05)]; })], pot.at[1] + 0.008);
    }
    herb(p, pot.at, greens(p, dry ? '#b5b184' : '#5f9a45', 4, 0.1), dry ? { stems: b.segments(8, 6), tall: 0.2, lean: 0.75, droop: 2.1, pairs: 4, size: 0.034, wide: 0.42, foot: 0.035, r: 0.002, space: [0.355, 0.2] } : { stems: b.segments(8, 6), tall: 0.18, lean: 0.38, droop: 0.12, pairs: 4, size: 0.04, wide: 0.62, edge: POINTED, foot: 0.03, r: 0.002, space: [0.355, 0.2] });
    sensor(p, add(pot.at, [0.052, -0.02, 0.05]), 0, 0.115);
  }
}

/** Ten small planters on a stand, eight of them watched. */
function nursery(p: Piece): void {
  const { b } = p, wood = (): Brush => p.paint({ finish: 'pine', color: varied(p, '#b0946c', 0.07) }), h = 0.17, green = greens(p, '#5f9a45', 4, 0.13);
  for (const z of spread(-0.15, 0.15, 5)) b.box(wood(), [-0.35, h - 0.016, z - 0.026], [0.35, h, z + 0.026], { ...LOOSE, skip: ['B'] });
  for (const s of SIDES) { for (const z of [-0.155, 0.155]) b.box(wood(), [s * 0.31 - 0.016, 0, z - 0.016], [s * 0.31 + 0.016, h - 0.016, z + 0.016], { ...LOOSE, skip: ['B', 'T'] }); b.box(wood(), [s * 0.31 - 0.01, 0.06, -0.14], [s * 0.31 + 0.01, 0.09, 0.14], { ...LOOSE, skip: ['N', 'S'] }); }
  for (let i = 0; i < 10; i++) {
    const x = ((i % 5) - 2) * 0.138 + jitter(p, 0.004), z = i < 5 ? -0.085 : 0.085, pot = flowerpot(p, [x, h, z], 0.05, 0.08, { look: { finish: 'ceramic', color: varied(p, '#a3a5a2', 0.05) }, soil: WET, segments: b.quality < 0.75 ? 18 : 12, rim: 1, fill: 0.86 });
    herb(p, add(pot.at, [i % 2 ? 0.006 : -0.008, 0, 0]), green, { stems: 1, tall: between(p, 0.055, 0.1), lean: 0.1, droop: 0.15, pairs: 2 + (i % 2), size: 0.036, wide: 0.6, edge: i % 3 ? OVAL : POINTED, r: 0.002, foot: 0 });
    if (i !== 2 && i !== 8) sensor(p, add(pot.at, [0.022, -0.016, 0.018]), jitter(p, 10), 0.085);
  }
}

export const BEDS = [beans, tomatoes, strawberries, thyme] as const, POTS = [aloes, fernAndCutting, planters, nursery] as const;
