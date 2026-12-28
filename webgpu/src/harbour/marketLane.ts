import type { Brush, Surface, Vec3 } from '../scene/geometry/MeshBuilder';
import { OUTSIDE, type Build } from '../scene/homes/build/kit';
import { deck } from './layout';

// One accessible level, with a continuous 6 m central street. Each shop's
// local origin is its threshold. In front of each workbench is a 2.35 m lobby.
export const laneStops = {
  shed: { feet: [-63, deck, 3.35], target: [-63, deck + 1.18, 4.6] },
  garden: { feet: [-75, deck, 3.35], target: [-75, deck + 1.18, 4.6] },
  charts: { feet: [-75, deck, -7.35], target: [-75, deck + 1.18, -8.6] },
  bakery: { feet: [-63, deck, -7.35], target: [-63, deck + 1.18, -8.6] },
} satisfies Record<string, { feet: Vec3; target: Vec3 }>;

type Shop = keyof typeof laneStops;

// Stand on the opposite side of the workbench so visitors can see the
// host's face and hands over the object both are discussing.
export function laneHost(id: Shop): Vec3 {
  const [x, y, z] = laneStops[id].feet;
  return [x + 0.42, y, z + Math.sign(z) * 2.8];
}

export function buildMarketLane(h: Build, city: boolean) {
  const { b } = h,
    rnd = h.random('lane-planting');
  const paint = (finish: Surface['finish'], color: string) => b.batch(OUTSIDE, { finish, color });
  const cream = paint('limewash', '#e3d4b9'),
    brick = paint('handBrick', '#a96a52'),
    stone = paint('ashlar', '#a29883');
  const timber = paint('cedar', '#ae7752'),
    beam = paint('walnut', '#523a2c'),
    oak = paint('oak', '#c49762'),
    charcoal = paint('charredWood', '#353638');
  const metal = paint('blackMetal', '#344240'),
    gold = paint('brass', '#c59750'),
    copper = paint('bronze', '#b86640'),
    ivory = paint('paintedWood', '#f5edd5');
  const blue = paint('paintedWood', '#254c61'),
    green = paint('paintedWood', '#236352'),
    rust = paint('paintedWood', '#9e4730');
  const slate = paint('slate', '#4c545b'),
    roof = paint('patina', '#56857c'),
    clay = paint('honedStone', '#ab5736');
  const canvas = paint('canvas', '#f2e0ba'),
    teal = paint('canvas', '#337f79'),
    red = paint('canvas', '#b4482e');
  const paper = paint('cotton', '#f4dbad'),
    dough = paint('plaster', '#d69243'),
    crust = paint('plaster', '#ad5a28');
  const cup = paint('ceramic', '#fff2d5'),
    pot = paint('ceramic', '#bc6747'),
    soil = paint('mulch', '#41372e');
  const leaves = [paint('plaster', '#376447'), paint('plaster', '#637b42'), paint('plaster', '#8fa055')];
  const glass = b.batch(OUTSIDE, { finish: 'gloss', color: '#b1d4ce' }, 'glass', false);
  const bulb = b.batch(OUTSIDE, { finish: 'plaster', color: '#ffe4a4' }, 'lens', false);
  const pi = Math.PI;
  function box(m: Brush, x: number, y: number, z: number, w: number, height: number, d: number, solid = false) {
    b.box(m, [x - w / 2, y, z - d / 2], [x + w / 2, y + height, z + d / 2], {
      bake: false,
      bevel: 0,
      collide: solid,
      occlude: solid,
    });
  }
  function rod(m: Brush, a: Vec3, c: Vec3, r: number, top = r) {
    b.cylinder(m, a, c, r, { top, segments: 8, bevel: 0 });
  }
  function post(m: Brush, x: number, y: number, z: number, r: number, height: number, top = r) {
    rod(m, [x, y, z], [x, y + height, z], r, top);
  }
  function egg(m: Brush, p: Vec3, size: Vec3) {
    b.ellipsoid(m, p, size, { segments: 8 });
  }
  function panel(m: Brush, points: Vec3[]) {
    b.polygon(m, points, { bake: false });
    if (m !== glass) b.polygon(m, [...points].reverse(), { bake: false });
  }
  function lamp(x: number, y: number, z: number, drop: number) {
    post(metal, x, y + 0.13, z, 0.012, drop);
    post(metal, x, y + 0.105, z, 0.27, 0.13, 0.08);
    egg(bulb, [x, y, z], [0.108, 0.165, 0.108]);
    h.luminaires.push({ zone: OUTSIDE, kind: 'pendant', position: b.toWorld([x, y, z]), lumens: 480, facing: [0, -1, 0] });
  }
  function bench(x: number, z: number, w: number, d: number, y: number, finish: Brush) {
    box(finish, x, y - 0.087, z, w, 0.087, d, true);
    b.collider([x - w / 2, 0, z - d / 2], [x + w / 2, y - 0.087, z + d / 2]);
    for (const side of [-1, 1]) {
      for (const s of [-1, 1]) box(beam, x + side * (w / 2 - 0.105), 0, z + s * (d / 2 - 0.098), 0.093, y - 0.087, 0.093);
      box(beam, x, y - 0.21, z + side * (d / 2 - 0.11), w - 0.14, 0.13, 0.061);
    }
  }
  function plant(x: number, y: number, z: number, r: number, tall = false) {
    const base = y + r * 1.28;
    b.lathe(
      pot,
      [x, y, z],
      [
        [0, 0],
        [r * 0.66, 0],
        [r, r * 1.17],
        [r * 1.07, r * 1.17],
        [r * 1.07, r * 1.4],
        [r * 0.93, r * 1.4],
        [r * 0.91, r * 1.26],
      ],
      16,
    );
    post(soil, x, base - r * 0.06, z, r * 0.91, r * 0.06);
    // Each leaf has a rib and two curved halves. Drooping outer leaves
    // surround the shorter, nearly upright centre growth.
    for (let k = 0; k < 9; k++) {
      const angle = k * 2.399 + rnd() * 0.38,
        c = Math.cos(angle),
        d = Math.sin(angle);
      const l = r * (1 + k * 0.117 + rnd() * 0.34);
      const height = r * ((tall ? 4.8 : 2.3) + rnd() * 0.68 - k * 0.13);
      function leaf(t: number, side: number): Vec3 {
        const w = Math.sin(pi * t) * r * 0.39;
        return [
          x + c * l * t - d * w * side,
          base + height * (1.7 * t - 0.85 * t * t) - w * Math.abs(side) * 0.42 - r * (k / 9) * t * t * t,
          z + d * l * t + c * w * side,
        ];
      }
      for (const side of [-1, 1]) {
        const m = leaves[(k + (side > 0 ? 1 : 0)) % 3];
        const left = leaf(0.37, side),
          right = leaf(0.73, side),
          stem = leaf(0, 0),
          tip = leaf(1, 0);
        const a = leaf(0.37, 0),
          b = leaf(0.73, 0);
        panel(m, [stem, left, a]);
        panel(m, [a, left, right]);
        panel(m, [a, right, b]);
        panel(m, [b, right, tip]);
      }
    }
    if (!tall) {
      const height = base + 3.03 * r;
      rod(leaves[0], [x, base, z], [x + r * 0.2, height, z], 0.007);
      for (let k = 0; k < 6; k++) {
        const a = (k * pi) / 3;
        egg(
          k % 2 ? red : rust,
          [x + r * (0.2 + 0.3 * Math.cos(a)), height, z + r * 0.31 * Math.sin(a)],
          [0.22 * r, 0.22 * r, 0.22 * r],
        );
      }
      egg(dough, [x + r * 0.2, height + r * 0.08, z], [0.24 * r, 0.24 * r, 0.24 * r]);
    }
  }
  function opening(x: number, w: number, trim: Brush) {
    box(stone, x, 0, 0, w, 0.74, 0.22, true);
    box(ivory, x, 0.74, 0, w + 0.06, 0.087, 0.38);
    b.quad(glass, [x - w / 2, 0.82, 0], [w, 0, 0], [0, 1.82, 0], { bake: false });
    b.collider([x - w / 2, 0.8, -0.065], [x + w / 2, 2.67, 0.065]);
    for (const i of [-2, -1, 0, 1, 2]) box(trim, x + (i * w) / 4, 0.81, 0.028, 0.057, 1.86, 0.089);
    for (const y of [0.81, 1.93, 2.59]) box(trim, x, y, 0.028, w, 0.066, 0.09);
  }
  function shell(id: Shop, wall: Brush, trim: Brush) {
    const width = 4.5,
      isGlass = id === 'garden',
      shed = id === 'shed';
    const door = shed ? 2.54 : 1.24;
    const panelW = width - door;
    for (const s of [-1, 1]) {
      if (isGlass) {
        box(stone, 4.45 * s, 0, -4, 0.18, 0.65, 8, true);
        b.quad(glass, [4.45 * s, 0.65, -4 + 4 * s], [0, 0, -8 * s], [0, 2.65, 0], { bake: false });
        b.collider([s * 4.45 - 0.05, 0.65, -8], [s * 4.45 + 0.05, 3.3, 0]);
      } else {
        box(wall, s * 4.46, 0, -4, 0.18, 3.34, 8, true);
        box(stone, s * 4.46, 0, -4, 0.24, 0.44, 8.14);
      }
      for (const x of [door, width]) box(trim, s * x, 0, 0, 0.16, 3.35, 0.24, true);
      if (shed) {
        const x = s * (door + panelW / 2);
        box(blue, x, 0, 0, panelW, 2.83, 0.16, true);
        for (let i = -5; i < 6; i++) box(trim, x + i * 0.17, 0.03, 0.088, 0.026, 2.68, 0.04);
        for (const y of [0.13, 2.55]) box(beam, x, y, 0.132, panelW, 0.17, 0.08);
        rod(beam, [x - 0.85, 0.21, 0.145], [x + 0.85, 2.57, 0.145], 0.075);
      } else opening(s * (door + panelW / 2), panelW, trim);
      for (let p = 0; p <= 4; p++) box(trim, 4.35 * s, 0, -p * 2, 0.16, 3.38, 0.16);
    }
    box(wall, 0, 0, -7.98, 9, 3.36, 0.2, true);
    box(trim, 0, 2.66, 0, 9.16, 0.7, 0.22, true);
    const flooring = paint(
      shed ? 'decking' : isGlass ? 'brickPaver' : id === 'charts' ? 'hardwood' : 'encaustic',
      shed ? '#967257' : isGlass ? '#b08a69' : id === 'charts' ? '#9c775a' : '#bea792',
    );
    b.quad(flooring, [-4.4, 0.009, 0], [8.8, 0, 0], [0, 0, -8], { bake: false });
    for (const z of [-0.1, -3.6, -7.8]) box(trim, 0, 3.27, z, 8.92, 0.17, 0.16);
    lamp(0, 2.59, -3.6, 0.78);
  }
  function roofPitch(pitch: number, finish: Brush, trim: Brush) {
    const rise = 4.56 * Math.tan((pitch * pi) / 180),
      peak = 3.36 + rise;
    for (const s of [-1, 1]) {
      b.place(
        [s * 2.43, peak - (2.43 * rise) / 4.56, -4],
        0,
        () => {
          box(finish, 0, 0, 0, 4.9 / Math.cos((pitch * pi) / 180), 0.13, 8.98);
          for (let k = -10; k <= 10; k++)
            box(finish, (k * 0.24) / Math.cos((pitch * pi) / 180), 0.123, 0, 0.04, 0.042, 8.96);
          for (const z of [-4.46, 4.46]) box(trim, 0, -0.11, z, 4.9 / Math.cos((pitch * pi) / 180), 0.22, 0.095);
        },
        { roll: -s * pitch },
      );
      box(trim, s * 4.86, 3.25 - (0.3 * rise) / 4.56, -4, 0.14, 0.18, 9.01);
      for (const z of [0, -3.6, -7.8]) rod(trim, [0, peak, z], [s * 4.46, 3.32, z], 0.076);
    }
    for (const z of [0, -7.99])
      panel(trim, [
        [-4.56, 3.34, z],
        [4.56, 3.34, z],
        [0, peak, z],
      ]);
    rod(finish, [0, peak + 0.1, -8.51], [0, peak + 0.1, 0.51], 0.133);
    return peak;
  }

  function skiff() {
    // The keel is supported across a pair of trestles. Strakes sweep into
    // the two stems, with contrasting rubbing strips and three fitted thwarts.
    for (const x of [-0.98, 0.98]) bench(x, -3.67, 0.32, 1.19, 0.65, beam);
    // Follow the sheer. A full-height box around the bow and stern also
    // hides the rowing thwart from a visitor standing beside the hull.
    for (let i = 0; i < 8; i++) {
      const lo = i / 4 - 1,
        hi = lo + 0.25;
      const half = 0.034 + 0.7 * (1 - Math.min(lo * lo, hi * hi));
      const top = 1.251 + 0.26 * Math.max(lo * lo, hi * hi);
      // The hollow interior has no unseen lid over the seats.
      for (const s of [-1, 1]) {
        const side = -3.67 + s * (half - 0.05);
        b.collider([2.36 * lo, 0.52, side - 0.05], [2.36 * hi, top, side + 0.05]);
      }
      b.collider([2.36 * lo, 0.52, -3.67 - half], [2.36 * hi, 1.05, -3.67 + half]);
    }
    const edge = (i: number, k: number, s: number): Vec3 => {
      const t = i / 8;
      return [t * (2.08 + k * 0.046), 0.56 + k * 0.11 + 0.26 * t * t, -3.67 + s * (1 - t * t) * (0.17 + k * 0.088)];
    };
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const points: Vec3[] = [];
        for (let i = -8; i < 8; i++) {
          const first = edge(i, k, s),
            second = edge(i + 1, k, s),
            third = edge(i + 1, k + 1, s),
            last = edge(i, k + 1, s);
          panel(k === 5 ? ivory : k === 0 ? rust : blue, [first, second, third]);
          panel(k === 5 ? ivory : k === 0 ? rust : blue, [first, third, last]);
          points.push(last);
        }
        points.push(edge(8, k + 1, s));
        b.tube(k === 5 ? oak : beam, points, k === 5 ? 0.031 : 0.009, { segments: 6 });
      }
    }
    for (let i = -8; i < 8; i++) panel(beam, [edge(i, 0, -1), edge(i + 1, 0, -1), edge(i + 1, 0, 1), edge(i, 0, 1)]);
    for (const i of [-4, 0, 4]) box(oak, i * 0.27, 0.99, -3.67, 0.29, 0.06, i === 0 ? 0.93 : 0.65);
    rod(timber, [-1.55, 1.08, -3.96], [1.64, 1.08, -3.88], 0.026);
    egg(oak, [1.51, 1.08, -3.88], [0.33, 0.039, 0.096]);
    // A removable tray spans the thwarts. The brass case holds the lens,
    // a sealed letter and a separate ticket with the repair mark.
    // Lift the tray above the gunwale so the letter and ticket are visible
    // from the festival stopping point as well as from beside the boat.
    for (const x of [-1.08, 0, 1.08]) box(beam, x, 1.05, -3.49, 0.16, 0.185, 0.28);
    b.place([0, 0.185, 0], 0, () => {
      box(timber, 0, 1.05, -3.49, 2.29, 0.04, 0.37);
      box(gold, 0, 1.09, -3.51, 0.29, 0.075, 0.207);
      box(blue, 0, 1.163, -3.51, 0.268, 0.005, 0.183);
      box(gold, 0, 1.106, -3.615, 0.29, 0.21, 0.024);
      box(blue, 0, 1.166, -3.601, 0.266, 0.139, 0.009);
      post(gold, 0, 1.163, -3.51, 0.079, 0.022);
      post(glass, 0, 1.184, -3.51, 0.067, 0.009);
      box(paper, 0.29, 1.09, -3.49, 0.207, 0.007, 0.136);
      for (const side of [-1, 1]) rod(rust, [0.29, 1.097, -3.49], [0.29 + side * 0.103, 1.097, -3.425], 0.002);
      post(rust, 0.29, 1.096, -3.49, 0.018, 0.004);
      box(ivory, -0.26, 1.09, -3.49, 0.142, 0.006, 0.209);
      box(blue, -0.26, 1.096, -3.414, 0.106, 0.002, 0.021);
      for (let k = 0; k < 4; k++) box(beam, -0.26, 1.096, -3.46 - 0.021 * k, 0.09, 0.002, 0.005);
      // Felix leaves the photograph face down. The studio stamp is a gull.
      // Keep the ticket and the sealed letter clear of the record rack.
      box(blue, -0.56, 1.09, -3.57, 0.342, 0.31, 0.019);
      box(teal, -0.56, 1.31, -3.558, 0.341, 0.063, 0.005);
      rod(charcoal, [-0.509, 1.31, -3.59], [-0.509, 1.31, -3.58], 0.149);
      box(beam, -0.56, 1.09, -3.6, 0.33, 0.046, 0.085);
      box(paper, -0.564, 1.094, -3.55, 0.218, 0.15, 0.008);
      box(gold, -0.564, 1.092, -3.534, 0.302, 0.025, 0.025);
      for (const s of [-1, 1]) {
        rod(blue, [-0.56, 1.17, -3.544], [-0.56 + s * 0.035, 1.203, -3.544], 0.007);
        rod(blue, [-0.56 + s * 0.035, 1.203, -3.544], [-0.56 + s * 0.073, 1.19, -3.544], 0.007, 0.001);
      }
    });
  }
  function boatShed() {
    shell('shed', timber, beam);
    const high = roofPitch(29, slate, beam);
    const awning = paint('canvas', '#23578c');
    for (const side of [-1, 1]) {
      const x = side * 3.56;
      b.place(
        [x, 2.49, 0.68],
        0,
        () => {
          box(awning, 0, 0, 0, 1.99, 0.046, 1.31);
          box(awning, 0, -0.152, 0.637, 1.99, 0.18, 0.041);
          box(ivory, 0, -0.12, 0.662, 1.99, 0.021, 0.012);
        },
        { pitch: 14 },
      );
      for (const dx of [-0.86, 0.86]) rod(beam, [x + dx, 1.91, 0.13], [x + dx, 2.33, 1.3], 0.032);
    }
    rod(blue, [0, high - 0.88, 0.02], [0, high - 0.88, 0.12], 0.61);
    rod(gold, [0, high - 0.88, 0.12], [0, high - 0.88, 0.15], 0.48);
    rod(metal, [0, high - 0.88, 0.155], [0, high - 0.88, 0.17], 0.412);
    for (const x of [-3.77, 3.77]) {
      for (const z of [-1.39, -3.56, -5.03, -6.35]) {
        const ht = 0.84 + rnd() * 0.24;
        b.lathe(
          timber,
          [x, 0, z],
          [
            [0.36, 0],
            [0.435, ht * 0.44],
            [0.43, ht * 0.56],
            [0.36, ht],
            [0, ht],
          ],
          16,
        );
        for (const [y, r] of [
          [0.12, 0.395],
          [0.44, 0.441],
          [0.85, 0.4],
        ])
          post(metal, x, y * ht, z, r, 0.047);
        b.collider([x - 0.43, 0, z - 0.43], [x + 0.43, ht, z + 0.43]);
      }
    }
    bench(0, -7.24, 5.86, 0.93, 0.91, oak);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.57,
        length = 1.28 + 0.3 * Math.cos(i);
      box(beam, x, 1.18, -7.71, 0.17, 0.074, 0.35);
      rod(timber, [x, 1.23, -7.61], [x + 0.1, 1.23 + length, -7.61], 0.027);
      egg(i % 2 ? rust : blue, [x + 0.09, 1.13 + length, -7.6], [0.093, 0.31, 0.048]);
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) box(oak, 3.41 * s, 1.45 + 0.24 * j, -6.62, 1.64, 0.094, 0.23);
      box(beam, 3.31 * s, 1.4, -6.62, 0.12, 0.9, 0.19);
      box(beam, 3.31 * s, 1.9, -7.24, 0.12, 0.12, 1.27);
      rod(metal, [s * 2.06, 2.73, -0.14], [s * 2.06, 2.47, -0.14], 0.029);
      rod(metal, [s * 2.06, 2.47, -0.37], [s * 2.06, 2.47, 0.02], 0.028);
      const coil = Array.from(
        { length: 77 },
        (_, i): Vec3 => [s * 2.06 + 0.29 * Math.cos(i * 0.43), 2.08 + 0.44 * Math.sin(i * 0.43), -0.31 + i * 0.004],
      );
      b.tube(oak, coil, 0.024, { segments: 6 });
    }
    skiff();
  }
  function garden() {
    shell('garden', stone, green);
    // A light glazed barrel vault assembled bay by bay. Every pane shares
    // its ends with the next hoop, leaving a continuous double ridge vent.
    const rib = (n: number, z: number): Vec3 => [4.53 * Math.cos((n * pi) / 12), 3.31 + 2.12 * Math.sin((n * pi) / 12), z];
    for (let n = 0; n <= 12; n++) {
      rod(green, rib(n, -8.12), rib(n, 0.13), n % 3 === 0 ? 0.061 : 0.036);
      if (n === 12) break;
      for (const z of [-8, -6.4, -4.8, -3.2, -1.6, 0]) rod(green, rib(n, z), rib(n + 1, z), 0.054);
      const pt = rib(n, 0.05),
        end = rib(n + 1, 0.05);
      b.quad(glass, pt, [end[0] - pt[0], end[1] - pt[1], 0], [0, 0, -8.13], { bake: false });
    }
    for (const z of [0, -8]) {
      panel(
        glass,
        Array.from({ length: 13 }, (_, i) => rib(i, z)),
      );
      for (let j = 1; j < 12; j++) rod(green, [0, 3.32, z], rib(j, z), 0.031);
    }
    box(roof, 0, 5.38, -4, 0.47, 0.13, 8.38);
    for (let i = 1; i < 8; i++) {
      for (const s of [-1, 1]) box(green, 4.46 * s, 0.59, -i, 0.078, 2.73, 0.076);
    }
    for (const s of [-1, 1]) {
      bench(3.25 * s, -4.39, 1.32, 6.14, 0.72, green);
      for (let j = 0; j < 6; j++) plant(3.25 * s, 0.73, -1.86 - j, 0.18 + rnd() * 0.13, true);
      for (const z of [-1.55, -5.78]) {
        const x = 3.06 * s;
        post(metal, x, 2.69, z, 0.009, 2.16);
        for (const a of [-0.2, 0.2]) rod(metal, [x, 2.72, z], [x + a, 2.32, z], 0.008);
        plant(x, 2.04, z, 0.205);
      }
      for (let j = 0; j < 3; j++) {
        const x = s * (0.61 + j * 0.78);
        plant(x, 0, -7.17, 0.32 + rnd() * 0.16, true);
        b.collider([x - 0.25, 0, -7.46], [x + 0.25, 1, -6.86]);
      }
    }
    bench(0, -3.8, 3.08, 1.12, 0.87, timber);
    for (let i = -2; i <= 2; i++) if (i !== 0) plant(i * 0.55, 0.87, -3.86 + rnd() * 0.26, 0.126 + rnd() * 0.068);
    // Hugo's rosemary, beside the working lamp. Slender, opposite pairs of leaves.
    b.place([0.298, 0.87, -3.518], 0, () => {
      post(blue, 0, 0, 0, 0.085, 0.173, 0.122);
      post(blue, 0, 0.146, 0, 0.129, 0.042);
      post(gold, 0, 0.153, 0, 0.131, 0.009);
      post(soil, 0, 0.188, 0, 0.112, 0.003);
      for (let k = -2; k <= 2; k++) {
        const height = 0.387 - 0.05 * Math.abs(k);
        const stem = (t: number): Vec3 => [0.063 * t * k, 0.19 + height * t, Math.sin(k * 4) * 0.073 * t];
        rod(beam, stem(0), stem(1), 0.006, 0.002);
        for (let j = 0; j < 9; j++) {
          const [x, y, z] = stem(0.12 + j * 0.102);
          for (const s of [-1, 1]) {
            const w = s * (0.067 - j * 0.004);
            panel(leaves[(j + k + 3) % 3], [
              [x, y, z], [x + w * 0.3, y + 0.035, z + w * Math.sin(j)],
              [x + w, y + 0.045, z + w * Math.cos(j)],
            ]);
          }
        }
      }
    });
    for (const s of [-1, 1]) {
      rod(ivory, [s * 0.65, 0.87, -3.42], [s * 0.65, 1.22, -3.49], 0.013);
      box(paper, s * 0.65, 1.19, -3.5, 0.18, 0.092, 0.015);
      box(green, s * 0.65, 1.248, -3.491, 0.118, 0.014, 0.003);
      box(rust, s * 0.65, 1.213, -3.491, 0.084, 0.01, 0.003);
    }
  }

  function bakery() {
    shell('bakery', cream, rust);
    roofPitch(19, city ? slate : clay, ivory);
    box(brick, -2.8, 3.35, -6.82, 0.83, 2.64, 0.84);
    for (const y of [5.77, 6.07]) box(stone, -2.8, y, -6.82, 1, 0.14, 1);
    // Traditional sprung valance, pale under the fabric with a rust stripe.
    b.place(
      [0, 2.55, 0.73],
      0,
      () => {
        for (let j = -9; j <= 9; j++) {
          if (Math.abs(j) < 3) continue;
          const fabric = j % 2 === 0 ? red : canvas;
          box(fabric, j * 0.46, 0, 0, 0.46, 0.033, 1.69);
          box(fabric, j * 0.46, -0.14, 0.842, 0.46, 0.17, 0.045);
          panel(
            fabric,
            Array.from(
              { length: 13 },
              (_, k): Vec3 => [j * 0.46 + 0.229 * Math.cos((k * pi) / 12), -0.135 - 0.15 * Math.sin((k * pi) / 12), 0.849],
            ),
          );
        }
      },
      { pitch: 12 },
    );
    for (const x of [-4.12, 4.12]) rod(metal, [x, 1.89, 0.14], [x, 2.36, 1.55], 0.033);
    // Bread oven and cooling racks.
    box(brick, -1.95, 0, -6.77, 3.14, 1.16, 2, true);
    b.ellipsoid(brick, [-1.95, 1.06, -6.77], [1.55, 1.54, 1.18], { segments: 24, from: 0.5 });
    panel(
      charcoal,
      Array.from(
        { length: 21 },
        (_, i): Vec3 => [-1.95 + 0.645 * Math.cos((i * pi) / 20), 1.01 + 0.63 * Math.sin((i * pi) / 20), -5.53],
      ),
    );
    box(charcoal, -1.95, 0.95, -5.58, 1.29, 0.064, 0.11);
    for (const s of [-1, 1]) rod(beam, [-2.24, 1.023 + s * 0.057, -5.47], [-1.68, 1.023 - s * 0.057, -5.47], 0.053);
    for (const i of [-3, -2, -1, 0, 1, 2, 3])
      egg(i % 3 === 0 ? bulb : clay, [-1.95 + i * 0.089, 1.01, -5.41], [0.052, 0.038, 0.039]);
    box(stone, -1.95, 0.81, -5.54, 2.48, 0.14, 0.62, true);
    for (let i = 0; i <= 12; i++) {
      const a = (pi * i) / 12;
      b.place(
        [-1.95 + 0.71 * Math.cos(a), 1.02 + 0.71 * Math.sin(a), -5.606],
        0,
        () => box(stone, 0, -0.078, 0, 0.208, 0.158, 0.194),
        { roll: i * 15 },
      );
    }
    post(brick, -2.8, 1.12, -6.85, 0.437, 2.51);
    const bun = (x: number, y: number, z: number, long: boolean) => {
      egg(crust, [x, y + 0.064, z], [0.163, 0.078, long ? 0.282 : 0.137]);
      egg(dough, [x, y + 0.102, z], [0.145, 0.076, long ? 0.254 : 0.13]);
      for (const s of [-1, 0, 1]) {
        const score = Array.from({ length: 6 }, (_, j): Vec3 => {
          const u = (j - 2.5) * 0.187,
            v = s * 0.37 + u * 0.336;
          return [x + u * 0.145, y + 0.1 + 0.074 * Math.sqrt(1 - u * u - v * v), z + v * (long ? 0.254 : 0.13)];
        });
        b.tube(paper, score, 0.007, { segments: 5 });
      }
    };
    for (const x of [0.93, 3.48]) box(beam, x, 0, -7.42, 0.108, 2.66, 0.68, true);
    for (let j = 0; j < 4; j++) {
      const y = 0.43 + j * 0.54;
      box(timber, 2.2, y, -7.42, 2.62, 0.063, 0.72, true);
      for (let i = 0; i < 5; i++) if (j + i !== 4) bun(1.23 + i * 0.474, y + 0.062, -7.42, j % 2 === 1);
    }
    box(rust, 0, 0, -3.78, 4.36, 0.87, 1, false);
    bench(0, -3.78, 4.57, 1.17, 0.95, stone);
    for (let i = -6; i <= 6; i++) box(ivory, i * 0.324, 0.083, -3.253, 0.017, 0.72, 0.043);
    for (const x of [-1.3, 1.35]) {
      box(beam, x, 0.95, -3.77, 1.3, 0.052, 0.78);
      for (const i of [-1, 0, 1]) {
        const u = x + i * 0.398;
        if (x < 0) {
          bun(u, 1.002, -3.74, false);
          egg(paper, [u, 1.172, -3.74], [0.07, 0.014, 0.058]);
          egg(dough, [u, 1.19, -3.74], [0.033, 0.012, 0.035]);
        } else {
          for (let j = 0; j <= i + 2; j++) post(crust, u, 1.002 + j * 0.034, -3.74, 0.152, 0.033);
          for (let j = 0; j < 13; j++)
            egg(
              paper,
              [
                u + 0.032 * Math.sqrt(j) * Math.cos(2.4 * j),
                1.003 + (i + 3) * 0.034,
                -3.74 + 0.032 * Math.sqrt(j) * Math.sin(2.4 * j),
              ],
              [0.007, 0.003, 0.014],
            );
        }
      }
    }
    // A tall tea urn with a tap, flanked by the night crew's supper.
    b.lathe(
      copper,
      [0, 0.95, -3.79],
      [
        [0.17, 0],
        [0.17, 0.05],
        [0.08, 0.12],
        [0.18, 0.21],
        [0.2, 0.32],
        [0.14, 0.45],
        [0.16, 0.485],
        [0.035, 0.56],
        [0, 0.56],
      ],
      20,
    );
    for (const side of [-1, 1]) {
      b.tube(
        beam,
        Array.from(
          { length: 9 },
          (_, i): Vec3 => [side * (0.126 + 0.177 * Math.sin((i * pi) / 8)), 1.275 + 0.084 * Math.cos((i * pi) / 8), -3.79],
        ),
        0.017,
        { segments: 8 },
      );
    }
    post(beam, 0, 1.5, -3.79, 0.046, 0.052);
    rod(gold, [0, 1.18, -3.64], [0, 1.18, -3.47], 0.022);
    post(gold, 0, 1.146, -3.47, 0.019, 0.11);
    // Seven nesting bowls and Hugo's eighth, already filled for Nell.
    function bowl(x: number, y: number, z: number, glaze: Brush) {
      b.lathe(glaze, [x, y, z], [
        [0.059, 0], [0.059, 0.014], [0.103, 0.059], [0.129, 0.119],
        [0.118, 0.119], [0.088, 0.055], [0, 0.026],
      ], 14);
      b.lathe(blue, [x, y, z], [[0.123, 0.1], [0.128, 0.11]], 14);
    }
    for (let k = 0; k < 7; k++) bowl(0.374, 0.95 + k * 0.033, -3.5, cup);
    box(teal, -0.337, 0.95, -3.46, 0.357, 0.009, 0.311);
    bowl(-0.336, 0.96, -3.46, cup);
    post(dough, -0.336, 1.049, -3.46, 0.111, 0.007);
    for (let i = 0; i < 3; i++) {
      const x = -0.336 + Math.cos(2.1 * i) * 0.062, z = -3.46 + Math.sin(2.1 * i) * 0.057;
      egg(paper, [x, 1.055, z], [0.042, 0.028, 0.036]);
      egg(leaves[1], [x, 1.081, z], [0.014, 0.003, 0.006]);
    }
    b.lathe(gold, [-0.538, 0.95, -3.535], [
      [0.026, 0], [0.056, 0.023], [0.073, 0.065], [0.067, 0.065], [0.05, 0.027], [0, 0.01],
    ], 12);
    rod(gold, [-0.605, 1.013, -3.52], [-0.754, 1.023, -3.492], 0.01);
    rod(beam, [-0.754, 1.023, -3.492], [-0.911, 1.023, -3.459], 0.021);
    for (const side of [-1, 1]) {
      const x = 3.46 * side;
      post(metal, x, 0.033, -1.73, 0.044, 0.79);
      post(oak, x, 0.78, -1.73, 0.49, 0.047);
      b.collider([x - 0.46, 0, -2.19], [x + 0.46, 0.83, -1.26]);
      for (const z of [-0.99, -2.47]) {
        post(beam, x, 0, z, 0.076, 0.405);
        post(rust, x, 0.401, z, 0.217, 0.079);
        b.collider([x - 0.2, 0, z - 0.2], [x + 0.2, 0.48, z + 0.2]);
      }
      plant(x, 0.827, -1.73, 0.09);
    }
  }

  function charts() {
    shell('charts', brick, blue);
    const high = roofPitch(23, roof, blue);
    // Signal tower with a glazed watch room, copper cap and a semaphore yard.
    const x = -2.57,
      z = -5.6,
      sill = high + 0.56;
    box(stone, x, 3.28, z, 2.62, sill - 3.28, 2.62, true);
    box(blue, x, sill, z, 3.26, 0.14, 3.26);
    for (let i = 0; i < 4; i++)
      b.place([x, sill + 0.14, z], i * 90, () => {
        b.quad(glass, [-1.26, 0, 1.26], [2.52, 0, 0], [0, 1.49, 0], { bake: false });
        for (const j of [-1, 0]) box(metal, j * 1.26, 0, 1.26, 0.086, 1.51, 0.086);
        panel(roof, [
          [-1.6, 1.54, 1.6],
          [1.6, 1.54, 1.6],
          [0, 2.48, 0],
        ]);
      });
    box(blue, x, sill + 1.58, z, 3.23, 0.13, 3.23);
    post(gold, x, sill + 0.22, z, 0.37, 0.9);
    post(beam, x, sill + 2.4, z, 0.048, 2.67);
    rod(beam, [x - 1.29, sill + 4.36, z], [x + 1.39, sill + 4.36, z], 0.044);
    for (const s of [-1, 1]) {
      rod(metal, [x + s * 1.27, sill + 4.39, z], [x + s * 1.27, sill + 1.61, z], 0.011);
      for (let j = 0; j < 3; j++)
        box([red, canvas, teal][(j + (s === 1 ? 1 : 0)) % 3], x + s * 1.27, sill + 2.21 + j * 0.62, z, 0.47, 0.44, 0.025);
    }
    for (const s of [-1, 1]) {
      const side = 3.7 * s;
      box(beam, side, 0, -4.75, 1.05, 1.85, 5.5, true);
      for (let j = 0; j < 7; j++) {
        const y = 0.12 + j * 0.239;
        for (let i = -1; i <= 1; i++) {
          const z0 = -4.75 + i * 1.83;
          box(timber, side - 0.533 * s, y, z0, 0.066, 0.21, 1.79);
          box(gold, side - 0.573 * s, y + 0.052, z0, 0.016, 0.082, 0.22);
          box(paper, side - 0.586 * s, y + 0.071, z0, 0.008, 0.049, 0.158);
        }
      }
      for (let i = 0; i < 8; i++) {
        const z0 = -6.84 + 0.22 * i;
        rod(ivory, [side - 0.52, 1.972, z0], [side + 0.52, 1.972, z0], 0.103);
        rod(beam, [side - 0.523 * s, 1.972, z0], [side - 0.55 * s, 1.972, z0], 0.069);
      }
    }
    // Flat chart, dividers and brass compass. The glass dial is centred on
    // the interaction target. Soundings and the plotted route stay in relief.
    bench(0, -3.74, 4.04, 1.68, 0.91, oak);
    b.place([0, 0.916, -3.74], -5, () => {
      box(paper, 0, 0, 0, 2.54, 0.009, 1.21);
      for (let k = -5; k <= 5; k++) box(teal, k * 0.2, 0.009, 0, 0.004, 0.002, 1.14);
      for (let k = -2; k <= 2; k++) box(teal, 0, 0.01, k * 0.2, 2.4, 0.002, 0.004);
      for (const s of [-1, 1]) rod(ivory, [s * 1.26, 0.063, -0.625], [s * 1.26, 0.063, 0.625], 0.06);
      for (let i = 0; i < 6; i++) {
        const u = -0.99 + i * 0.34,
          v = 0.31 * Math.sin(i * 1.53);
        rod(rust, [u, 0.021, v], [u + 0.34, 0.021, 0.31 * Math.sin((i + 1) * 1.53)], 0.009);
        post(rust, u, 0.012, v, 0.027, 0.016);
      }
    });
    post(beam, 0, 0.925, -3.61, 0.238, 0.103);
    post(gold, 0, 1.025, -3.61, 0.225, 0.071);
    post(ivory, 0, 1.094, -3.61, 0.189, 0.007);
    for (let k = 0; k < 16; k++) {
      const a = (k * pi) / 8;
      rod(
        metal,
        [0.147 * Math.cos(a), 1.103, -3.61 + 0.147 * Math.sin(a)],
        [0.18 * Math.cos(a), 1.103, -3.61 + 0.18 * Math.sin(a)],
        0.005,
      );
    }
    for (const s of [-1, 1])
      rod(s < 0 ? rust : blue, [0, 1.116, -3.61], [s * 0.056, 1.116, -3.61 + s * 0.161], 0.022, 0.002);
    post(gold, 0, 1.115, -3.61, 0.026, 0.023);
    // Nadia's ribbon microphone and its red live switch, clear of the compass dial.
    b.place([-0.57, 0.928, -3.612], 18, () => {
      post(metal, 0, 0, 0, 0.114, 0.029, 0.087);
      post(gold, 0, 0.029, 0, 0.021, 0.213);
      post(red, 0, 0.088, 0, 0.024, 0.033);
      rod(gold, [-0.092, 0.237, 0], [0.092, 0.237, 0], 0.012);
      for (const s of [-1, 1]) {
        post(gold, 0.09 * s, 0.235, 0, 0.012, 0.136);
        rod(gold, [0.062 * s, 0.368, 0], [0.106 * s, 0.368, 0], 0.017);
      }
      post(metal, 0, 0.269, 0, 0.067, 0.192);
      for (let j = 0; j < 7; j++) post(ivory, 0, 0.286 + j * 0.026, 0, 0.071, 0.01);
      post(gold, 0, 0.461, 0, 0.066, 0.029, 0.036);
      box(gold, 0, 0.278, 0.07, 0.019, 0.168, 0.006);
      b.tube(charcoal, [[-0.098, 0.008, 0], [-0.23, 0.008, 0.119], [-0.42, 0.008, 0.05],
        [-0.416, 0.008, -0.081], [-0.61, 0.008, -0.14]], 0.007, { segments: 5 });
    });
    for (const s of [-1, 1]) rod(gold, [0.69, 1.21, -3.44], [0.69 + 0.146 * s, 0.937, -3.32], 0.014, 0.005);
    for (let i = 0; i < 4; i++) {
      const x0 = -1.57 + i * 1.058;
      box(ivory, x0, 1.49, -7.78, 0.89, 1.23, 0.095);
      box(i % 2 ? teal : red, x0, 1.54, -7.712, 0.79, 1.13, 0.046);
      if (i % 2 === 1) box(canvas, x0, 1.77, -7.684, 0.79, 0.44, 0.017);
      else
        panel(canvas, [
          [x0 - 0.38, 1.55, -7.683],
          [x0 + 0.38, 2.105, -7.683],
          [x0 - 0.38, 2.66, -7.683],
        ]);
    }
  }

  // The old jetty has become a pedestrian street with a stone quay on two sides.
  box(stone, -69, -5, -2, 26, 4.988, 30);
  for (const x of [-81.83, -56.23]) {
    if (x < -80) box(stone, x, 0, -2, 0.32, 0.65, 30, true);
    else for (const z of [-11.16, 7.16]) box(stone, x, 0, z, 0.32, 0.54, 7.38, true);
  }
  for (const side of [-1, 1]) {
    const edge = -2 + side * 14.84;
    box(stone, -69, 0, edge, 26, 0.46, 0.31, true);
    box(beam, -69, 0.92, edge, 26, 0.066, 0.078, true);
    for (let i = 0; i < 14; i++) post(metal, -81.85 + i * 1.96, 0.46, edge, 0.024, 0.48);
    box(stone, -69, 0.004, -2 + side * 1.92, 25.25, 0.012, 0.31);
    for (let k = 0; k < 26; k++) box(beam, -81 + k, 0.017, -2 + side * 1.92, 0.015, 0.003, 0.31);
  }
  for (const x of [-81, -69, -57]) {
    for (const z of [-4.18, 0.18]) {
      const y = 0.44;
      box(stone, x, 0, z, 1.38, y, 1.19, true);
      box(soil, x, y, z, 1.27, 0.021, 1.08);
      for (let i = 0; i <= 6; i++) {
        const [u, v, w] = b.toWorld([
          x + (i ? 0.5 * Math.sin(i * 1.1) : 0),
          y + 0.021,
          z + (i ? 0.39 * Math.cos(i * 1.1) : 0),
        ]);
        h.plants.push({
          species: i ? 'lavender' : 'olive',
          height: i ? 0.43 + rnd() * 0.12 : 3.63 + rnd() * 0.67,
          x: u,
          y: v,
          z: w,
          tone: 0.82 + rnd() * 0.32,
          turn: rnd() * 360,
        });
      }
    }
    if (x !== -81)
      for (const z of [-13.94, 9.94]) {
        post(metal, x, 0, z, 0.067, 3.39);
        post(gold, x, 0, z, 0.129, 0.39);
        post(bulb, x, 3.27, z, 0.166, 0.38);
        post(metal, x, 3.64, z, 0.292, 0.24, 0.044);
        b.collider([x - 0.12, 0, z - 0.12], [x + 0.12, 3.92, z + 0.12]);
      }
  }
  for (const id of Object.keys(laneStops) as Shop[]) {
    const [x, , z] = laneStops[id].feet;
    b.place([x, 0, z > 0 ? 1 : -5], z > 0 ? 180 : 0, { shed: boatShed, garden, charts, bakery }[id]);
  }
}
