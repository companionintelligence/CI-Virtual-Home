import { add, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, spread } from '../parts/d/shapes';
import { bit, board, BRASS, cell, cord, dyed, enamel, frame, front, hung, IRON, LOOSE, num, outward, patch, RUBBER, rubbed, screw, sideways, STEEL, str, TAU, texts, wood, words, hoop, many } from './make';

/** A birch trunk with a railway's signal arm. `out` stands straight and means that somebody is asleep; otherwise the arm hangs at 45 degrees. A wire runs up from it to wherever the lever is. */
function signalArm(p: Piece): void {
  const { b, h } = p, bark = dyed(p, 'paper', '#dcd8cc'), dark = dyed(p, 'bark', '#3a342e'), out = p.item.out === true, phase = p.random() * 6, x = -p.w / 2 + 0.16, y = Math.min(h - 0.35, 1.62), z = -0.03;
  const lean = (t: number): Vec3 => [x + 0.03 * Math.sin(t * 2.6 + phase) - 0.03 * Math.sin(phase), t * h, z + 0.018 * Math.sin(t * 3.4 + phase * 2)], girth = (t: number, a: number): number => (0.098 - 0.03 * t + 0.03 * Math.exp(-t * 18)) * (1 + 0.035 * Math.sin(a * 3 + phase) + 0.02 * Math.sin(a * 5 + t * 6));
  const on = (a: number, t: number, off = 0): Vec3 => { const c = lean(t), r = girth(t, a) + off; return [c[0] + Math.cos(a) * r, c[1], c[2] - Math.sin(a) * r]; };
  b.grid(bark, 26, 30, (u, v) => on(u * TAU, v), { closed: true });
  b.polygon(p.paint(wood('#d9c49c', 'pine')), many(20, (i) => on(i / 20 * TAU, 1)), { bake: false });
  // Dark dashes across the bark and an eye wherever a branch was; none where hands have polished it.
  for (let i = 0; i < 90; i++) {
    const t = p.random(), a = p.random() * TAU, wide = between(p, 0.15, 0.9), tall = between(p, 0.004, 0.015) / h;
    if (t * h > 0.75 && t * h < 1.35) continue;
    b.grid(dark, 5, 1, (u, v) => on(a + (u - 0.5) * wide, t + (v - 0.5) * tall * Math.sin(Math.PI * (0.08 + 0.84 * u)), 0.0009));
  }
  for (const [t, a] of [[0.2, 4.4], [0.78, 5.3], [0.9, 3.9]] as const) b.grid(dark, 10, 4, (u, v) => on(a + Math.cos(u * TAU) * v * 0.26, t + Math.sin(u * TAU) * v * 0.028 * 2.6 / h + 0.004 * v, 0.0014 - v * 0.0006), { closed: true });
  ['#d8cfbb', '#d2c3a4', '#cbb48e'].forEach((color, i) => b.grid(p.paint({ finish: i === 2 ? 'gloss' : 'paper', color }), 24, 6, (u, v) => { const a = u * TAU, r = v * (1 - i * 0.2) * (1 + 0.12 * Math.sin(a * 3 + phase)); return on(4.71 + Math.cos(a) * r * 1.5, (1.05 + Math.sin(a) * r * 0.3) / h, 0.0006 + i * 0.0006 - v * 0.0004); }, { closed: true }));
  // Two clamps carry the bearing.
  const zf = lean(y / h)[2] + 0.115, cx = lean(y / h)[0];
  for (const s of [-1, 1]) { const t = (y + s * 0.075) / h; b.grid(p.paint(IRON), 26, 1, (u, v) => on(u * TAU, t + (v - 0.5) * 0.026 / h, 0.004), { closed: true }); b.box(p.paint(IRON), [cx - 0.022, y + s * 0.075 - 0.013, zf - 0.05], [cx + 0.022, y + s * 0.075 + 0.013, zf], LOOSE); }
  b.box(p.paint(IRON), [cx - 0.03, y - 0.12, zf - 0.008], [cx + 0.03, y + 0.12, zf + 0.004], { bevel: 0.003 });
  outward(b, [cx, y, zf], () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.026, 0], [0.026, 0.014], [0.015, 0.018], [0.015, 0.046], [0.011, 0.05], [0, 0.05]], 18));
  b.place([cx, y, zf + 0.024], 0, () => {
    const long = p.w - 0.14 - (cx + p.w / 2), red = enamel(str(p.item.color, '#b3271d')), wide = 0.115, tip = long + 0.02;
    // Enamelled iron, a little wider toward its end, its lower edge rolled.
    const arm: [number, number][] = [[-0.05, -0.05], [tip, -wide * 0.62], [tip, wide * 0.62], [-0.05, 0.05]];
    b.polygon(p.paint(red), arm.map(([u, v]): Vec3 => [u, v, 0.003]), { bake: false }); b.polygon(dyed(p, 'gloss', '#e9e6dc'), [...arm].reverse().map(([u, v]): Vec3 => [u, v, 0]), { bake: false });
    b.tube(p.paint(red), arm.map(([u, v]): Vec3 => [u, v, 0.0015]), 0.004, { closed: true, segments: 6 });
    const s0 = tip * 0.72, s1 = s0 + 0.085, half = (u: number): number => 0.05 + (wide * 0.62 - 0.05) * (u + 0.05) / (tip + 0.05);
    b.polygon(dyed(p, 'gloss', '#efece2'), [[s0, -half(s0) + 0.004, 0.0036], [s1, -half(s1) + 0.004, 0.0036], [s1, half(s1) - 0.004, 0.0036], [s0, half(s0) - 0.004, 0.0036]], { bake: false });
    for (const [u, v, r] of [[tip - 0.012, wide * 0.4, 0.02], [tip - 0.007, -wide * 0.2, 0.013], [tip * 0.45, -0.05, 0.007], [s1 - 0.02, 0.045, 0.006]] as const) rubbed(p, { finish: 'blackMetal', color: '#3a2c25' }, [u, v, 0.0038], [r, 0, 0], [0, r * 0.8, 0], { ground: '#d8d2c4' });
    // The spectacle: a casting with a red and a green glass, which weighs enough to bring the arm home when the wire breaks.
    b.prism(p.paint(IRON), [[-0.05, -0.036], [-0.05, 0.036], [-0.2, 0.06], [-0.2, -0.06]], 0, 0.001, { top: false });
    for (const [u, v, color] of [[-0.095, 0.052, '#c33226'], [-0.095, -0.052, '#2f8f5a']] as const) { outward(b, [u, v, -0.004], () => b.lathe(p.paint(IRON), [0, 0, 0], [[0.04, 0], [0.05, 0], [0.05, 0.012], [0.04, 0.012], [0.04, 0]], 24)); outward(b, [u, v, 0], () => b.lathe(p.paint({ finish: 'gloss', color }), [0, 0, 0], [[0.041, 0], [0.024, 0.006], [0, 0.008]], 20)); outward(b, [u, v, 0.001], () => b.place([0, 0, 0], 0, () => b.lathe(p.paint({ finish: 'gloss', color }), [0, 0, 0], [[0.041, 0], [0, 0]], 20), { pitch: 180 })); }
    b.box(p.paint(IRON), [-0.08, -0.02, -0.003], [0.01, 0.02, 0.006], { ...LOOSE, bevel: 0.002 });
    screw(p, [0.03, 0.022, 0.003], 0.006, STEEL); screw(p, [0.03, -0.022, 0.003], 0.006, STEEL);
  }, { roll: out ? 0 : -42 });
  // The wire: from a short crank on the arm to the ceiling, through an eye.
  const top = Math.max(h, p.ceiling - 0.005), foot: Vec3 = [cx + (out ? 0.03 : 0.018), y + (out ? 0.03 : 0.045), zf + 0.05];
  b.tube(p.paint(STEEL), [add(foot, [0, -0.01, -0.02]), foot, [cx + 0.02, y + 0.2, zf + 0.03], [cx + 0.02, top, zf + 0.03]], 0.0016, { segments: 5 });
  b.tube(p.paint(IRON), [[cx + 0.02, y + 0.42, zf - 0.03], [cx + 0.02, y + 0.42, zf + 0.022], [cx + 0.028, y + 0.42, zf + 0.03], [cx + 0.02, y + 0.42, zf + 0.038], [cx + 0.012, y + 0.42, zf + 0.03]], 0.0028, { segments: 5, smooth: 1 });
  b.occluder([x - 0.08, 0, z - 0.08], [x + 0.08, h, z + 0.08]);
}

/** Two cast-iron levers in a wooden frame, one red and one black, with brass catches and handles worn silver. `pulled`: how many of them are over. */
function leverFrame(p: Piece): void {
  const { b, w, h } = p, d = Math.min(p.d, 0.36), oak = wood(str(p.item.color, '#7a5a3a')), pulled = num(p.item.pulled, 0);
  for (const s of [-1, 1]) { board(p, oak, [s * (w / 2 - 0.025) - 0.025, 0, -d / 2], [s * (w / 2 - 0.025) + 0.025, 0.2, d / 2], 0.004); }
  board(p, oak, [-w / 2 + 0.05, 0.02, -d / 2 + 0.02], [w / 2 - 0.05, 0.075, d / 2 - 0.02]); for (const x of [-w / 2 + 0.05, -0.02, w / 2 - 0.09]) board(p, oak, [x, 0.075, -d / 2 + 0.02], [x + 0.04, 0.165, d / 2 - 0.02]);
  b.box(p.paint(IRON), [-w / 2 + 0.05, 0.16, -d / 2 + 0.02], [w / 2 - 0.05, 0.168, d / 2 - 0.02], { bevel: 0.002 });
  [['#a3291f', -w * 0.19], ['#1f2124', w * 0.19]].forEach(([color, x], i) => b.place([x as number, 0.1, 0], 0, () => {
    const paint = dyed(p, 'gloss', color as string), long = h - 0.12, bright = dyed(p, 'brushedSteel', '#d2d3d1');
    b.box(paint, [-0.009, 0, -0.02], [0.009, long * 0.7, 0.02], { bevel: 0.003 }); b.cylinder(bright, [0, long * 0.68, 0], [0, long, 0], 0.0125, { segments: 12, bevel: 0.006 });
    rubbed(p, { finish: 'brushedSteel', color: '#c9c8c4' }, [0, long * 0.63, 0.0202], [0.006, 0, 0], [0, long * 0.05, 0], {});
    // The catch: a brass handle beside the grip that lifts a rod out of its notch.
    b.tube(p.paint(BRASS), [[0, long * 0.7, -0.03], [0, long * 0.8, -0.042], [0, long * 0.93, -0.036]], 0.005, { segments: 6, smooth: 2 }); b.cylinder(p.paint(STEEL), [0, 0.09, -0.028], [0, long * 0.7, -0.03], 0.0038, { segments: 6 });
    for (const y of [0.16, long * 0.55]) b.box(p.paint(IRON), [-0.012, y, -0.034], [0.012, y + 0.014, 0.022], { ...LOOSE, bevel: 0.002 });
  }, { pitch: i < pulled ? 16 : -16 }));
  const plates = words(p, 'engraved', texts(p.item.text, ['1', '2']), ['#b9924b', '#33261a'], 1, { finish: 'brass', columns: 2 });
  [-1, 1].forEach((s, i) => b.place([s * w * 0.19, 0.1685, d * 0.32], 0, () => patch(b, plates, [-0.022, 0.0006, 0.022], [0.044, 0, 0], [0, 0, -0.044], cell(i, 2, 1))));
}

/** The pull cord of a bus along a wall, through rings on straps, to a bell. `bell`: which end it hangs at, or none. */
function bellCord(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, color = str(p.item.color, '#3d5f47'), bell = str(p.item.bell, 'right'), y = h - 0.045, n = Math.max(2, Math.round(w / 0.6) + 1), xs = spread(-w / 2 + 0.03, w / 2 - (bell === 'none' ? 0.03 : 0.17), n), s = bell === 'left' ? -1 : 1, z = zw + 0.045;
  for (const x of xs) {
    outward(b, [x * s, y, zw], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0.014, 0], [0.014, 0.003], [0.006, 0.006], [0.0045, 0.012], [0.0045, 0.03]], 14));
    hoop(b, p.paint(BRASS), [x * s, y, z], 0.011, 0.0028, 0, 12);
  }
  // The cord sags a little between its rings, and most where people have hung on it.
  const line = xs.slice(1).flatMap((x, i) => hung([xs[i]! * s, y - 0.006, z], [x * s, y - 0.006, z], i === Math.floor(n / 2) - 1 ? 0.045 : between(p, 0.012, 0.022), 8).slice(i === 0 ? 0 : 1));
  b.tube(p.paint({ finish: 'rubber', color }), line, 0.0052, { segments: 8 });
  const at = line[0]!; b.cylinder(p.paint(BRASS), add(at, [s * -0.012, 0, 0]), add(at, [s * 0.006, 0, 0]), 0.0085, { segments: 10 });
  // A little further along hangs the pull itself.
  const mid = line[Math.floor(line.length * 0.5)]!;
  b.cylinder(p.paint(BRASS), add(mid, [-0.012, 0, 0]), add(mid, [0.012, 0, 0]), 0.0075, { segments: 10 });
  b.tube(p.paint({ finish: 'rubber', color }), [mid, add(mid, [0, -0.05, 0]), add(mid, [0.002, -0.1, 0])], 0.0038, { segments: 6 });
  b.place(add(mid, [0.002, -0.17, 0]), 0, () => { b.lathe(dyed(p, 'plastic', '#1f2023'), [0, 0, 0], [[0, 0], [0.012, 0.003], [0.016, 0.014], [0.013, 0.034], [0.01, 0.055], [0.012, 0.068], [0.007, 0.074], [0, 0.075]], 16); });
  if (bell === 'none') return;
  const bx = s * (w / 2 - 0.075), by = y - 0.03;
  board(p, wood('#6d4c30', 'walnut'), [bx - 0.075, by - 0.085, zw], [bx + 0.075, by + 0.075, zw + 0.016], 0.004);
  outward(b, [bx, by, zw + 0.016], () => { b.lathe(p.paint(STEEL), [0, 0, 0], [[0.006, 0], [0.006, 0.018]], 10); b.lathe(dyed(p, 'gloss', '#b22a20'), [0, 0.006, 0], [[0.053, 0], [0.055, 0.002], [0.054, 0.012], [0.044, 0.024], [0.026, 0.032], [0, 0.034]], 34); b.lathe(p.paint(BRASS), [0, 0.04, 0], [[0.007, 0], [0.007, 0.003], [0, 0.005]], 6, 20); });
  b.tube(p.paint(IRON), [[bx - s * 0.07, y - 0.004, zw + 0.02], [bx - s * 0.066, by - 0.04, zw + 0.022], [bx - s * 0.05, by - 0.058, zw + 0.022]], 0.003, { segments: 6 }); b.ellipsoid(p.paint(STEEL), [bx - s * 0.047, by - 0.056, zw + 0.022], [0.0075, 0.0075, 0.0075], { segments: 10 });
  cord(p, [[xs[n - 1]! * s, y - 0.006, z], [bx - s * 0.076, y - 0.004, zw + 0.03], [bx - s * 0.068, y - 0.004, zw + 0.021]], 0.0042, { finish: 'rubber', color });
}

/** The brake pedal of a driving-school car, bolted through the floor. Its rubber has lost its ribs on the side where the foot lands. `down` when it is being used. */
function brakePedal(p: Piece): void {
  const { b } = p, iron = dyed(p, 'blackMetal', '#3b3d40'), down = p.item.down === true;
  b.box(p.paint(STEEL), [-0.055, 0, -0.075], [0.055, 0.004, 0.045], { bevel: 0.0015 });
  for (const x of [-0.042, 0.042]) for (const z of [-0.062, 0.032]) { b.cylinder(iron, [x, 0.004, z], [x, 0.0055, z], 0.0095, { segments: 14, bevel: 0 }); b.cylinder(iron, [x, 0.005, z], [x, 0.0115, z], 0.0068, { segments: 6, bevel: 0.001 }); }
  for (const s of [-1, 1]) b.box(iron, [s * 0.021 - 0.002, 0.004, -0.055], [s * 0.021 + 0.002, 0.052, -0.012], { bevel: 0.001, occlude: false });
  sideways(b, [-0.027, 0.036, -0.034], () => { b.cylinder(p.paint(STEEL), [0, 0, 0], [0, 0.054, 0], 0.0055, { segments: 10 }); b.cylinder(iron, [0, 0.0535, 0], [0, 0.059, 0], 0.009, { segments: 6, bevel: 0.001 }); });
  b.tube(p.paint(STEEL), many(41, (k): Vec3 => { const a = k / 8 * TAU; return [-0.016 + k * 0.0008, 0.036 + Math.cos(a) * 0.011, -0.034 + Math.sin(a) * 0.011]; }), 0.0016, { segments: 5 });
  b.place([0, 0.036, -0.034], 0, () => {
    b.tube(iron, [[0, 0, 0], [0, 0.03, 0.012], [0, 0.066, 0.055], [0, 0.1, 0.066]], 0.0085, { segments: 8, smooth: 2 });
    b.place([0, 0.104, 0.074], 0, () => {
      b.box(iron, [-0.029, -0.026, -0.008], [0.029, 0.026, -0.003], { ...LOOSE, bevel: 0.002 });
      const pad = (u: number, v: number): Vec3 => { const worn = Math.max(0, u - 0.52) * 2, rib = Math.pow(Math.abs(Math.sin(u * Math.PI * 7)), 0.5) * 0.0042 * (1 - Math.min(1, worn * 1.5)); return [(u - 0.5) * 0.068, (v - 0.5) * 0.062, 0.006 + rib - 0.0035 * worn * Math.sin(v * Math.PI)]; };
      b.box(p.paint(RUBBER), [-0.034, -0.031, -0.0045], [0.034, 0.031, 0.0045], { ...LOOSE, bevel: 0.002 }); b.grid(p.paint(RUBBER), 56, 6, pad); b.grid(dyed(p, 'gloss', '#2c2c2e'), 8, 8, (u, v) => { const q = pad(0.66 + u * 0.28, 0.14 + v * 0.72); return [q[0], q[1], q[2] + 0.0004 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)]; });
    }, { pitch: -38 });
  }, { pitch: down ? 22 : 0 });
}
/** A round red lamp from the back of a car in a chrome ring, cracked, with the wire that feeds it. `lit` while somebody brakes. */
function tailLamp(p: Piece): void {
  const { b, w, d } = p, r = w / 2, zw = -d / 2, lit = p.item.lit === true, red = str(p.item.color, '#a81e18'), c: Vec3 = [0, p.h - r, zw];
  outward(b, c, () => {
    b.lathe(p.paint(RUBBER), [0, 0, 0], [[r, 0], [r, 0.006], [r * 0.95, 0.009]], 40); b.lathe(p.paint({ finish: 'chrome' }), [0, 0.006, 0], [[r * 0.97, 0], [r * 0.97, 0.009], [r * 0.92, 0.015], [r * 0.84, 0.015], [r * 0.81, 0.01]], 44);
    // The glass is stepped in rings, which throw the light out.
    const steps = many(7, (i) => { const q = r * 0.83 * (1 - i / 7), y = 0.012 + (d - 0.018) * Math.sqrt(1 - Math.pow(1 - i / 7, 2)); return [[q, y], [q - r * 0.02, y + 0.0022]] as [number, number][]; }).flat();
    b.lathe(dyed(p, 'gloss', lit ? '#e0150a' : red), [0, 0, 0], steps.slice(0, 10), 44, 20); b.lathe(p.paint({ finish: 'gloss', color: lit ? '#c80a04' : red }, lit ? 'led' : undefined), [0, 0, 0], [...steps.slice(9), [0, d - 0.004]], 44, 20);
  });
  // A crack from the rim to the middle, mended with a drop of glue.
  const crack = [[0.8, 0.5], [0.55, 0.42], [0.42, 0.2], [0.16, 0.14], [-0.05, -0.12]].map(([x, y]): Vec3 => { const q = Math.hypot(x!, y!) / 0.83; return [x! * r, c[1] + y! * r, zw + 0.0135 + (d - 0.018) * Math.sqrt(Math.max(0, 1 - q * q)) + 0.0012]; });
  b.tube(dyed(p, 'gloss', '#e8b9ad'), crack, 0.0007, { segments: 4 });
  for (const a of [0.9, 3.5]) { const q: Vec3 = [Math.cos(a) * r * 0.89, c[1] + Math.sin(a) * r * 0.89, zw + 0.0205]; screw(p, q, 0.0035, STEEL); }
  cord(p, [[0.004, c[1] - r * 0.9, zw + 0.005], [0.006, c[1] - r - 0.02, zw + 0.005], [0.004, (c[1] - r) * 0.5, zw + 0.005], [0, 0, zw + 0.005]], 0.0032, { finish: 'plastic', color: '#26272a' }, 2);
  for (const y of [0.3, 0.75]) bit(p, { finish: 'plastic', color: '#55585b' }, [-0.005, (c[1] - r) * y, zw], [0.009, (c[1] - r) * y + 0.006, zw + 0.0095]);
}

/** Bulbs in two halves of a steel board: names on the left and right, two digits each. `score`: the two numbers; `lamps`: their color; `lit` false leaves it dark. */
function scoreboard(p: Piece): void {
  const { b, w, h, d } = p, z = d / 2, shell = dyed(p, 'gloss', str(p.item.color, '#17191b')), lit = p.item.lit !== false, score = (Array.isArray(p.item.score) ? p.item.score : [7, 6]).map((v) => Math.min(99, Math.max(0, Math.round(Number(v))))), names = texts(p.item.text, ['Home', 'Away']), y0 = Math.min(0.24, h * 0.2);
  b.box(shell, [-w / 2, y0, -d / 2], [w / 2, h, z - 0.012], { bevel: 0.006 }); frame(p, { finish: 'blackMetal', color: '#2b2f31' }, [0, (y0 + h) / 2, z - 0.014], w - 0.07, h - y0 - 0.07, { wide: 0.035, deep: 0.014 });
  for (const s of [-1, 1]) { b.box(p.paint(IRON), [s * w * 0.36 - 0.025, 0, -d / 2 + 0.02], [s * w * 0.36 + 0.025, y0 + 0.01, d / 2 - 0.02], { bevel: 0.003 }); b.box(p.paint(IRON), [s * w * 0.36 - 0.06, 0, -d / 2], [s * w * 0.36 + 0.06, 0.012, d / 2], { bevel: 0.002 }); }
  // Seven strokes of five lamps make a digit; a few of the lamps have gone for good.
  const strokes: readonly (readonly [number, number, number, number])[] = [[0, 2, 1, 2], [1, 2, 1, 1], [1, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 1, 0, 2], [0, 1, 1, 1]], on = ['012345', '12', '01643', '01236', '5612', '05623', '054326', '012', '0123456', '0156 23'];
  const off = dyed(p, 'gloss', '#57472a'), hot = p.paint({ finish: 'gloss', color: str(p.item.lamps, '#ffb01c') }, 'led'), rim = dyed(p, 'blackMetal', '#2c2f31'), tall = (h - y0) * 0.5, pitch = tall / 8, wide = pitch * 4, r = Math.min(0.019, pitch * 0.36), yb = y0 + (h - y0) * 0.13;
  [-1, 1].forEach((s, side) => {
    const digits = String(score[side] ?? 0).padStart(2, ' ');
    [...digits].forEach((digit, k) => {
      const cx = s * w * 0.255 + (k - 0.5) * (wide + pitch * 1.9), seen = new Set<string>();
      strokes.forEach(([x0, v0, x1, v1], i) => { for (let q = 0; q < 5; q++) {
        const u = x0 + (x1 - x0) * q / 4, v = v0 + (v1 - v0) * q / 4, key = `${u.toFixed(2)},${v.toFixed(2)}`, bright = lit && digit !== ' ' && on[Number(digit)]!.includes(String(i));
        if (seen.has(key) && !bright) continue;
        seen.add(key); const at: Vec3 = [cx - wide / 2 + u * wide, yb + v * tall / 2, z - 0.012];
        outward(b, at, () => { b.lathe(rim, [0, 0, 0], [[r * 1.3, 0], [r * 1.3, 0.004], [r, 0.004]], 16); b.lathe(bright && p.random() > 0.04 ? hot : off, [0, bright ? 0.0009 : 0, 0], [[r, 0.003], [r * 0.87, r * 0.5], [r * 0.5, r * 0.87], [0, r]], 16); });
      } });
    });
    front(b, words(p, 'paint', names.map((n) => n.toUpperCase()), ['#15181a', '#efe8d2'], 1.6, { finish: 'gloss', columns: 1 }), [s * w * 0.25, h - (h - y0) * 0.17, z - 0.0115], w * 0.36, (h - y0) * 0.16, cell(side, 1, 2));
  });
  for (const v of [0.3, 0.6]) outward(b, [0, yb + tall * v + tall * 0.05, z - 0.012], () => b.lathe(lit ? hot : off, [0, 0, 0], [[r, 0.001], [r * 0.75, r * 0.75], [0, r]], 12));
  // Rust where the rain stood, and a cable down the leg.
  for (let i = 0; i < 5; i++) rubbed(p, { finish: 'blackMetal', color: '#6b3a22' }, [between(p, -w * 0.45, w * 0.45), y0 + 0.012, z - 0.0118], [between(p, 0.008, 0.02), 0, 0], [0, 0.01, 0], { ground: str(p.item.color, '#17191b') });
  cord(p, [[w * 0.3, y0 + 0.05, -d / 2 - 0.003], [w * 0.33, 0.05, -d / 2 - 0.004], [w * 0.4, 0.006, -d / 2 + 0.01], [w * 0.47, 0.006, -d / 2 + 0.05]], 0.005, RUBBER);
}

export const kinds = { 'signal-arm': signalArm, 'lever-frame': leverFrame, 'bell-cord': bellCord, 'brake-pedal': brakePedal, 'tail-lamp': tailLamp, scoreboard };
