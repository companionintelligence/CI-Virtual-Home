import { add, curve, dot, scale, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { pail } from './goods';
import { between, limb, mirror } from '../parts/d/shapes';
import { bit, BRASS, cell, chain, cloth, enamel, frame, front, grip, IRON, LOOSE, num, oneOf, outward, paper, rope, RUBBER, rubbed, sideways, STEEL, str, TAU, texts, wheel, words, dyed, many, type Cut } from './make';

const ORDERS = ['Full ahead', 'Half ahead', 'Slow ahead', 'Stand by', 'Stop', 'Finished with engines', 'Slow astern', 'Half astern', 'Full astern'] as const;
/** Where an order stands on the dial: degrees from the top, clockwise. */
const angleOf = (i: number): number => (i - 4) * 36;

/** A brass drum on a column with a white enamel dial on either face. The near handle has stuck at `order`; the far one, polished by use, stands at `other`. They stop at `Full ahead`, `Half ahead`, `Slow ahead`, `Stand by`, `Stop`, `Finished with engines` and the same three astern. */
function telegraph(p: Piece): void {
  const { b, h, w } = p, r = w * 0.3, y = h - r - 0.165, deep = 0.15, brass = p.paint(BRASS), dull = dyed(p, 'brass', '#8d7440'), order = ORDERS.indexOf(oneOf(p, 'order', ORDERS, 'Half ahead')), other = ORDERS.indexOf(oneOf(p, 'other', ORDERS, 'Stop'));
  // A foot with six bolts, a column with rings where its two castings meet.
  b.lathe(dull, [0, 0, 0], [[0.115, 0], [0.115, 0.014], [0.1, 0.02], [0.062, 0.03], [0.05, 0.05], [0.045, 0.06]], 32);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; b.cylinder(p.paint(IRON), [Math.cos(a) * 0.093, 0.016, Math.sin(a) * 0.093], [Math.cos(a) * 0.093, 0.03, Math.sin(a) * 0.093], 0.0085, { segments: 6, bevel: 0.001 }); }
  b.lathe(brass, [0, 0, 0], [[0.043, 0.058], [0.05, 0.064], [0.05, 0.074], [0.04, 0.082], [0.036, y - r - 0.03], [0.044, y - r - 0.022], [0.05, y - r - 0.01], [0.062, y - r + 0.012]], 28);
  outward(b, [0, y, 0], () => {
    const rim: readonly Vec2[] = [[0.028, 0.012], [0.022, 0.004], [0.01, 0], [0, 0.008], [0, 0.03], [0.008, 0.036]].map(([x, y]) => [r - x!, y! - deep / 2]); b.lathe(brass, [0, 0, 0], [...rim, ...rim.map(([x, y]): Vec2 => [x, -y]).reverse()], 56, 40);
  });
  const face = '#efece0', brush = words(p, 'paint', ORDERS.map((o) => o.toUpperCase().replace(/ /g, '\n')), [face, '#17181a'], 1, { finish: 'gloss', columns: 3 }), black = dyed(p, 'gloss', '#17181a');
  for (const side of [0, 180]) b.place([0, y, 0], side, () => {
    const z = deep / 2 - 0.013, rf = r - 0.026, at = (deg: number, k: number, up = 0): Vec3 => [Math.sin(deg * Math.PI / 180) * k, Math.cos(deg * Math.PI / 180) * k, z + up], shown = side === 0 ? order : other;
    outward(b, [0, 0, z], () => b.lathe(dyed(p, 'gloss', face), [0, 0, 0], [[rf, 0], [0, 0]], 48));
    ORDERS.forEach((_, i) => {
      const a = angleOf(i), k = rf * 0.74;
      b.place(at(a, k, 0.0006), 0, () => front(b, brush, [0, 0, 0], rf * 0.36, rf * 0.29, inner(cell(i, 3, 3))), { roll: -a });
      b.place(at(a + 18, rf * 0.68, 0.001), 0, () => b.quad(black, [-0.0012, -rf * 0.31, 0], [0.0024, 0, 0], [0, rf * 0.62, 0], { bake: false }), { roll: -a - 18 });
    });
    b.place(at(-162, rf * 0.68, 0.001), 0, () => b.quad(black, [-0.0012, -rf * 0.31, 0], [0.0024, 0, 0], [0, rf * 0.62, 0], { bake: false }), { roll: 162 });
    // Enamel that has jumped off at the rim, down to the black iron.
    for (let i = 0; i < 4; i++) { const a = between(p, 0, 360), q = at(a, rf * 0.97, 0.0006), s = between(p, 0.003, 0.008); rubbed(p, enamel('#2a2622'), q, [s, 0, 0], [0, s * 0.8, 0], { ground: face }); }
    // The hand of the dial, on the boss the handle turns.
    b.place([0, 0, z], 0, () => outward(b, [0, 0, 0], () => { b.prism(brass, [[-0.009, 0], [0.009, 0], [0.007, -rf * 0.3], [0.013, -rf * 0.31], [0, -rf * 0.44], [-0.013, -rf * 0.31], [-0.007, -rf * 0.3]].map(([x, q]) => [x!, q!] as const), 0.004, 0.0065, { bottom: true, bake: false }); }), { roll: -angleOf(shown) });
    outward(b, [0, 0, z], () => b.lathe(brass, [0, 0, 0], [[0.03, 0], [0.03, 0.012], [0.024, 0.02], [0.012, 0.024], [0, 0.025]], 24));
    b.place([0, 0, z + 0.012], 0, () => {
      const arm = p.paint(side === 0 ? { finish: 'brass', color: '#8d7440' } : BRASS);
      b.tube(arm, [[0, 0.016, 0.004], [0, r * 0.5, 0.01], [0, r + 0.004, 0.014], [0, r + 0.03, 0.014]], 0.0085, { segments: 8, smooth: 2 });
      b.lathe(arm, [0, r + 0.026, 0.014], [[0.012, 0], [0.014, 0.004], [0.012, 0.009]], 14);
      b.place([0, r + 0.034, 0.014], 0, () => grip(p, 0.105, 0.0165, side === 0 ? '#5d3a22' : '#86552f', side !== 0));
    }, { roll: -angleOf(shown) });
  });
  // The bell inside is rung through a slotted lid.
  b.place([0, y + r - 0.012, 0], 0, () => { b.lathe(brass, [0, 0, 0], [[0.05, 0], [0.05, 0.012], [0.04, 0.02], [0.014, 0.026], [0, 0.027]], 26); });
  sideways(b, [r - 0.006, y, 0], () => b.lathe(dull, [0, 0, 0], [[0.02, 0], [0.02, 0.006], [0.014, 0.012], [0, 0.013]], 6, 20));
}
/** The middle of a cell, without the margin of its neighbours. */
const inner = ([u0, v0, u1, v1]: Cut, k = 0.02): Cut => [u0 + k, v0 + k, u1 - k, v1 - k];

/** Rubber boots that stand in their own oilskin trousers, pushed down around them so that one can jump in. */
function seaBoots(p: Piece): void {
  const { b, h, w } = p, boot = p.own('rubber', '#1f2222'), brush = p.paint(boot), skin = { finish: 'gloss', color: str(p.item.trousers, '#cf6420') } as const, cloth_ = p.paint(skin), inside = dyed(p, 'cotton', '#6d5f45'), apart = 0.092;
  mirror((s) => b.place([s * apart, 0, -0.02], s * 9, () => {
    limb(b, brush, [{ at: [0, 0.052, 0.185], wide: 0.03, deep: 0.026 }, { at: [0, 0.053, 0.155], wide: 0.047, deep: 0.037 }, { at: [0, 0.06, 0.08], wide: 0.05, deep: 0.044 }, { at: [0, 0.088, 0.018], wide: 0.044, deep: 0.056 }, { at: [0, 0.14, -0.028], wide: 0.045, deep: 0.06 }, { at: [0, 0.22, -0.034], wide: 0.053, deep: 0.062 }, { at: [0, 0.34, -0.03], wide: 0.06, deep: 0.068 }], { segments: 18, spans: 3, dome: 0.4 });
    b.ellipsoid(brush, [0, 0.055, -0.052], [0.044, 0.05, 0.05], { segments: 16 });
    // A sole with a heel, its edge scuffed pale; a cap over the toes.
    const sole = (from: number, to: number, y0: number, y1: number, k: number): void => b.prism(brush, many(22, (i) => { const a = i / 22 * TAU, z = Math.sin(a); return [Math.cos(a) * (0.05 * k) * (z < 0 ? 0.92 : 1), (from + to) / 2 - z * (to - from) / 2] as const; }), y0, y1, { bottom: true, bake: false });
    sole(-0.112, -0.012, 0, 0.026, 0.94); sole(-0.01, 0.205, 0.006, 0.026, 1.04); sole(-0.11, 0.206, 0.024, 0.034, 1.02);
    b.ellipsoid(dyed(p, 'rubber', '#34393a'), [0, 0.05, 0.15], [0.05, 0.034, 0.058], { segments: 16 });
    rubbed(p, { finish: 'rubber', color: '#8b9084' }, [s * 0.012, 0.083, 0.155], [0.016, 0, 0.004], [0, -0.003, -0.022], { ground: '#34393a' });
  }));
  // Each leg of the trousers has slid down over its boot in folds; above, both open into one waist that has kept the last man's hurry.
  const turns = [p.random() * 6, p.random() * 6], leg = (s: number, u: number, v: number, k = 1): Vec3 => {
    const a = u * TAU, fall = (1 - v), fold = Math.sin(v * 34 + 1.2 * Math.sin(a + turns[0]!) + s) * 0.012 * (0.35 + fall) + Math.sin(a * 5 + v * 9 + turns[1]!) * 0.006, r = 0.082 + 0.014 * Math.sin(v * 3) + fold;
    return [s * (apart + 0.004 - v * 0.012) + Math.cos(a) * r * k, 0.135 + v * (h * 0.5 - 0.1), -0.045 - Math.sin(a) * r * 1.02 * k];
  };
  for (const s of [-1, 1]) b.grid(cloth_, 26, 26, (u, v) => leg(s, u, v), { closed: true });
  const waist = (u: number, v: number, k = 1): Vec3 => {
    const a = u * TAU, c = Math.cos(a), q = Math.sin(a), y0 = h * 0.5 + 0.02, sag = 0.035 * Math.sin(a * 2 + 0.6) + 0.02 * Math.sin(a * 3 + turns[0]!), fold = Math.sin(v * 15 + Math.sin(a * 2 + turns[1]!)) * 0.012 * (1 - v * 0.6) + Math.sin(a * 7 + v * 4) * 0.007 * v;
    const rx = 0.085 + apart * (0.92 + 0.08 * v), rz = 0.105 + 0.03 * v;
    return [Math.sign(c) * Math.pow(Math.abs(c), 0.8) * (rx + fold) * k, y0 - 0.075 * (1 - v) * Math.pow(Math.abs(c), 1.5) + v * (h * 0.46) + sag * v, -0.045 - q * (rz + fold) * k];
  };
  b.grid(cloth_, 44, 20, (u, v) => waist(u, v), { closed: true });
  b.grid(cloth_, 44, 3, (u, v) => { const q = waist(u, 1, 1 - v * 0.05); return [q[0], q[1] + Math.sin(v * Math.PI) * 0.004, q[2]]; }, { closed: true });
  b.grid(inside, 44, 6, (u, v) => { const q = waist(u, 1 - v * 0.8, 0.95 - v * 0.08); return q; }, { closed: true, shade: (_, v) => 0.75 - v * 0.6 });
  b.polygon(inside, many(24, (i) => waist(i / 24, 0.22, 0.86)), { bake: false });
  // Braces: out over the edge, down, and laid open to the left and right like arms.
  const web = p.paint(cloth(str(p.item.braces, '#3b3f45'), 'canvas')), over = (f: (v: number) => Vec3, v: number, out: Vec3): Vec3 => {
    // A strap lies on the ridges of the folds and does not follow them down.
    const near = [-0.07, -0.035, 0, 0.035, 0.07].map((e) => f(Math.min(1, Math.max(0, v + e)))), far = Math.max(...near.map((q) => dot(q, out))) + 0.004, q = near[2]!; return add(q, scale(out, far - dot(q, out)));
  };
  for (const [u, s, z] of [[0.97, 1, 0.12], [0.53, -1, 0.05], [0.05, 1, -0.16], [0.45, -1, -0.12]] as const) {
    const tangent: Vec3 = [Math.sin(u * TAU), 0, Math.cos(u * TAU)], out: Vec3 = [Math.cos(u * TAU), 0, -Math.sin(u * TAU)], at = (v: number): Vec3 => over((t) => waist(u, t), v, out), down = (v: number): Vec3 => over((t) => leg(s, u, t), v, out), low = down(0.02);
    const run = [waist(u, 0.8, 0.92), add(waist(u, 1, 0.94), [0, 0.004, 0]), add(waist(u, 1, 0.98), [0, 0.0095, 0]), ...curve([add(waist(u, 1), [out[0] * 0.005, 0.004, out[2] * 0.005]), at(0.86), at(0.6), at(0.3), down(0.8), down(0.5), down(0.24), low, [low[0] + s * 0.008, 0.07, low[2] + z * 0.08], [low[0] + s * 0.03, 0.018, low[2] + z * 0.22], [low[0] + s * 0.075, 0.004, low[2] + z * 0.45], [low[0] + s * 0.14, 0.003, low[2] + z * 0.8], [low[0] + s * 0.19, 0.003, low[2] + z * 0.95]], Math.round(5 * b.quality))];
    b.sweep(web, [[-0.0015, -0.016], [-0.0015, 0.016], [0.0015, 0.016], [0.0015, -0.016]], run, { smooth: true, up: tangent });
    b.place(add(at(0.74), scale(out, 0.002)), 90 - u * 360 + 180, () => { frame(p, STEEL, [0, 0, 0], 0.03, 0.022, { wide: 0.004, deep: 0.004 }); }, {});
  }
  b.occluder([-w * 0.35, 0.02, -0.15], [w * 0.35, h * 0.9, 0.06]);
}

/** A full size galley trolley of dented aluminium: two doors with latches, a rail at each end, pedals red and green. `open` swings the near door. */
function galleyTrolley(p: Piece): void {
  const { b, w, h, d } = p, skin = p.paint(p.own('aluminium', '#9ea3a6')), edge = dyed(p, 'brushedSteel', '#8b9093'), plastic = dyed(p, 'plastic', '#3a3f45'), y0 = 0.115, y1 = h - 0.06, x = w / 2 - 0.004, z = d / 2 - 0.03, open = num(p.item.open, 0);
  const dents = many(13, (i) => ({ v: between(p, 0.05, 0.95), u: i % 3 ? (i % 2 ? between(p, 0.04, 0.16) : between(p, 0.84, 0.96)) : between(p, 0.2, 0.8), r: between(p, 0.035, 0.1), k: between(p, 0.008, 0.024) }));
  for (const s of [-1, 1]) {
    const side = (u: number, v: number): Vec3 => { const q = (s > 0 ? 1 - u : u) * 2 - 1; let into = 0; for (const e of dents) into += e.k * Math.exp(-(Math.pow((q * 0.5 + 0.5 - e.u) * d / e.r, 2) + Math.pow((v - e.v) * (y1 - y0) / e.r, 2))); // Riveted to the frame, the sheet gives way only between its edges.
      return [s * (x - Math.min(0.03, into) * Math.min(1, 6 * Math.sin(u * Math.PI)) * Math.min(1, 5 * Math.sin(v * Math.PI)) - 0.004), y0 + v * (y1 - y0), q * z]; };
    b.grid(skin, 34, 34, side);
    for (const q of [0.33, 0.66]) b.box(edge, [s > 0 ? x - 0.006 : -x, y0 + (y1 - y0) * q - 0.006, -z], [s > 0 ? x : -x + 0.006, y0 + (y1 - y0) * q + 0.006, z], { ...LOOSE, bevel: 0.002 });
  }
  b.occluder([-x + 0.02, y0, -z], [x - 0.02, y1, z - (open > 5 ? 0.09 : 0)]);
  // The frame, whose corners have met every seat of a thousand rows.
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const knocks = [0, 1, 2, 3].map(() => [p.random(), between(p, 0.003, 0.0065), between(p, 0.025, 0.042)] as const);
    b.grid(edge, 20, 48, (u, v) => { const a = (u + 0.025) * TAU, c = Math.cos(a), q = Math.sin(a), y = y0 - 0.012 + v * (y1 - y0 + 0.012); let into = 0; for (const [at, deep, wide] of knocks) into += deep * Math.exp(-Math.pow((v - at) * (y1 - y0) / wide, 2)); return [s * x + Math.sign(c) * Math.pow(Math.abs(c), 0.45) * 0.013 - s * into, y, e * z - Math.sign(q) * Math.pow(Math.abs(q), 0.45) * 0.012 - e * into]; }, { closed: true }); }
  b.box(edge, [-x - 0.006, y0 - 0.02, -z - 0.012], [x + 0.006, y0 + 0.004, z + 0.012], { bevel: 0.004 });
  // A top with a rim, and a tray of ice on it no longer; two rails of steel tube.
  b.box(plastic, [-x - 0.008, y1 - 0.004, -z - 0.016], [x + 0.008, y1 + 0.026, z + 0.016], { bevel: 0.008 });
  b.box(skin, [-x + 0.014, y1 + 0.02, -z + 0.006], [x - 0.014, y1 + 0.0272, z - 0.006], { bevel: 0.001, bake: false });
  for (const e of [-1, 1]) { b.tube(p.paint(STEEL), [[-x + 0.03, y1 + 0.02, e * (z - 0.02)], [-x + 0.03, y1 + 0.052, e * (z - 0.004)], [-x + 0.05, y1 + 0.058, e * (z + 0.02)], [x - 0.05, y1 + 0.058, e * (z + 0.02)], [x - 0.03, y1 + 0.052, e * (z - 0.004)], [x - 0.03, y1 + 0.02, e * (z - 0.02)]], 0.0075, { smooth: 3 }); }
  const sign = words(p, 'stencil', texts(p.item.text, ['Galley 17']).join('\n'), ['#9ea3a6', '#232a33'], 2.6, { finish: 'aluminium' }), wide = x * 2 - 0.02;
  for (const e of [1, -1]) {
    const ajar = e === 1 ? open : 0;
    b.place([-x * e + 0.004 * e, 0, e * (z + 0.002)], e === 1 ? -ajar : 180, () => {
      b.box(skin, [0, y0 + 0.008, 0], [wide, y1 - 0.008, 0.018], { bevel: 0.004 });
      frame(p, { finish: 'brushedSteel', color: '#8b9093' }, [wide / 2, (y0 + y1) / 2, 0.016], wide - 0.05, y1 - y0 - 0.075, { wide: 0.008, deep: 0.005 });
      for (const v of [0.16, 0.5, 0.84]) b.cylinder(edge, [0.002, y0 + (y1 - y0) * v - 0.03, 0.016], [0.002, y0 + (y1 - y0) * v + 0.03, 0.016], 0.006, { segments: 8 });
      // The latch turns; its red dot says shut.
      const ly = y1 - 0.075; b.box(plastic, [wide - 0.075, ly - 0.026, 0.018], [wide - 0.02, ly + 0.026, 0.026], { bevel: 0.003 }); outward(b, [wide - 0.047, ly, 0.026], () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0.019, 0], [0.019, 0.005], [0.015, 0.008], [0, 0.008]], 20));
      b.box(p.paint(STEEL), [wide - 0.053, ly - 0.05, 0.034], [wide - 0.041, ly + 0.014, 0.042], { bevel: 0.002, bake: false }); bit(p, enamel('#b3261c'), [wide - 0.0505, ly + 0.004, 0.042], [wide - 0.0435, ly + 0.011, 0.0432]);
      front(b, sign, [wide * 0.4, y1 - 0.075, 0.0186], wide * 0.52, wide * 0.2);
      // A card in its holder, for what is inside.
      const cy = y0 + (y1 - y0) * 0.62; bit(p, paper('#e6dfc9'), [wide / 2 - 0.045, cy, 0.018], [wide / 2 + 0.045, cy + 0.06, 0.0186]); frame(p, STEEL, [wide / 2, cy + 0.03, 0.018], 0.1, 0.07, { wide: 0.006, deep: 0.003 });
    });
  }
  if (open > 5) {
    // Inside: a lining on all sides, trays on their runners, and one drawer that has stuck half way.
    const lining = dyed(p, 'aluminium', '#7d8386'), tray = dyed(p, 'plastic', '#9fb0b8'), deep = z - 0.09, t = x - 0.034, n = 6;
    for (const s of [-1, 1]) b.box(lining, [s > 0 ? t : -x + 0.008, y0, deep], [s > 0 ? x - 0.008 : -t, y1, z - 0.002], LOOSE);
    b.box(lining, [-t, y1 - 0.03, deep], [t, y1, z - 0.002], LOOSE); b.box(lining, [-t, y0, deep - 0.01], [t, y1, deep], LOOSE);
    for (let i = 0; i < n; i++) { const y = y0 + 0.03 + i * (y1 - y0 - 0.07) / n, out = i === 3 ? 0.075 : 0, tall = i === 3 ? 0.09 : 0.03; b.box(tray, [-t + 0.004, y, deep], [t - 0.004, y + tall, z - 0.012 + out], { bevel: 0.004 }); b.box(lining, [-0.04, y + tall * 0.45, z - 0.012 + out], [0.04, y + tall * 0.45 + 0.008, z + out], LOOSE); b.box(edge, [-t, y - 0.007, deep], [t, y, z - 0.014], LOOSE); }
  }
  // Four castors in forks, the brake's two pedals between them.
  for (const s of [-1, 1]) for (const e of [-1, 1]) b.place([s * (x - 0.035), 0, e * (z - 0.06)], between(p, -40, 40), () => {
    b.cylinder(edge, [0, 0.085, 0], [0, y0 - 0.018, 0], 0.016, { segments: 12 });
    b.box(edge, [-0.018, 0.078, -0.02], [0.018, 0.086, 0.02], LOOSE); for (const q of [-1, 1]) b.box(edge, [q * 0.019 - 0.0015, 0.03, -0.012], [q * 0.019 + 0.0015, 0.082, 0.012], LOOSE);
    sideways(b, [-0.015, 0.045, 0], () => { b.cylinder(p.paint(RUBBER), [0, 0, 0], [0, 0.03, 0], 0.045, { segments: 22, bevel: 0.006 }); b.cylinder(edge, [0, -0.002, 0], [0, 0.032, 0], 0.022, { segments: 14, bevel: 0.002 }); });
  });
  for (const [s, color] of [[-1, '#a8251b'], [1, '#2c7a3d']] as const) { b.box(edge, [s * 0.04 - 0.006, 0.085, z - 0.03], [s * 0.04 + 0.006, 0.093, z + 0.03], LOOSE); b.box(p.paint({ finish: 'plastic', color }), [s * 0.04 - 0.022, 0.09, z + 0.006], [s * 0.04 + 0.022, 0.1, z + 0.036], { ...LOOSE, bevel: 0.003 }); }
  b.cylinder(edge, [-0.05, 0.089, z - 0.03], [0.05, 0.089, z - 0.03], 0.005, { segments: 6 });
}

/** A ladder of two ropes with flat wooden steps, hung from `ceiling` down by its height; every fifth step is a long one that keeps it from turning. */
function ropeLadder(p: Piece): void {
  const { b, w, h, ceiling: top } = p, steps = Math.max(2, Math.round((h - 0.2) / 0.32)), pitch = (h - 0.12) / steps, x = 0.2, ash = p.own('oak', '#c79f6b'), hemp = str(p.item.rope, '#b59a6c');
  for (const s of [-1, 1]) {
    b.cylinder(p.paint(IRON), [s * x, top, 0], [s * x, top - 0.03, 0], 0.016, { segments: 10 });
    b.tube(p.paint(IRON), [[s * x, top - 0.02, 0], [s * x + 0.022, top - 0.045, 0], [s * x, top - 0.07, 0], [s * x - 0.022, top - 0.045, 0]], 0.0055, { closed: true, smooth: 3, segments: 6 });
    // Both parts of the rope run down beside each other and grip every step from above and below.
    for (const e of [-1, 1]) rope(p, many(steps * 6 + 1, (i): Vec3 => { const y = i / 6 * pitch, near = Math.abs((i % 6) / 6 - 0.5) * 2; return [s * x, top - 0.066 - y, e * (0.011 + 0.026 * Math.pow(near, 3)) * Math.min(1, i / 2 + 0.2)]; }), 0.0085, hemp);
  }
  for (let i = 1; i <= steps; i++) {
    const y = top - 0.066 - i * pitch, long = i % 5 === 3 ? w / 2 : 0.245, lean = between(p, -1.6, 1.6);
    b.place([0, y, 0], between(p, -1.5, 1.5), () => {
      b.box(p.paint(ash), [-long, -0.013, -0.052], [long, 0.013, 0.052], { bevel: 0.006 });
      // Bare feet have polished the middle of the lower steps.
      rubbed(p, { finish: 'oak', color: '#dcc095' }, [between(p, -0.03, 0.03), 0.0132, 0.012], [0.095, 0, 0], [0, 0, -0.034], { ground: String(ash.color) });
      for (const s of [-1, 1]) for (const e of [-1, 1]) b.tube(dyed(p, 'canvas', '#5d4a32'), [[s * x - 0.006, -0.024, e * 0.02], [s * x - 0.012, -0.03, 0], [s * x + 0.012, -0.03, 0]], 0.003, { segments: 5 });
    }, { roll: lean });
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.cylinder(dyed(p, 'canvas', '#6b5638'), [s * x, y + q * 0.022, -0.017], [s * x, y + q * 0.022, 0.017], 0.0115, { segments: 8, bevel: 0.003 });
  }
}

/** A tin bucket on hemp rope over a brass ship's block. It hangs down by its height; `load`: what is in it. The mark in the rope is red. */
function bucket(p: Piece): void {
  const { b, h, ceiling: top, w } = p, r = w * 0.5, tall = r * 1.75, by = top - h, iron = p.paint(IRON), brass = p.paint(BRASS), load = oneOf(p, 'load', ['leaflets', 'soup', 'nothing'] as const);
  b.place([0, by, 0], 0, () => { pail(p, w, tall + 0.012, '', 'bucket'); });
  if (load === 'leaflets') for (let i = 0; i < 5; i++) b.place([between(p, -0.02, 0.02), by + 0.02 + i * 0.006, between(p, -0.02, 0.02)], p.random() * 180, () => b.box(dyed(p, 'paper', ['#e9dcae', '#f0ede4', '#dccf9c'][i % 3]!), [-r * 0.42, 0, -r * 0.5], [r * 0.42, 0.005, r * 0.5], LOOSE));
  if (load === 'soup') { b.lathe(dyed(p, 'gloss', '#2f5a8c'), [0, by + 0.016, 0], [[r * 0.6, 0], [r * 0.62, 0.02], [r * 0.62, tall * 0.62], [r * 0.64, tall * 0.63], [r * 0.6, tall * 0.68], [r * 0.2, tall * 0.76], [0, tall * 0.77]], 30); b.ellipsoid(dyed(p, 'gloss', '#17181a'), [0, by + 0.016 + tall * 0.82, 0], [0.013, 0.015, 0.013]); }
  // Ears riveted to the rim, the handle in them, a thimble spliced into the rope's end.
  for (const s of [-1, 1]) { b.box(iron, [s * (r - 0.001) - 0.002, by + tall - 0.024, -0.014], [s * (r - 0.001) + 0.003, by + tall + 0.02, 0.014], { ...LOOSE, bevel: 0.002 }); }
  const arch = by + 0.012 + tall + r * 0.95;
  b.tube(iron, many(13, (i): Vec3 => { const a = i / 12 * Math.PI; return [Math.cos(a) * (r + 0.004), by + tall + 0.006 + Math.sin(a) * (arch - by - tall), 0]; }), 0.0036, { segments: 6, smooth: 2 });
  b.tube(brass, many(10, (i): Vec3 => { const a = i / 10 * TAU; return [0, arch + 0.018 + Math.sin(a) * 0.02, Math.cos(a) * 0.013]; }), 0.004, { closed: true, segments: 6 });
  const block = top - 0.17, reach = block + 0.02, mark = arch + (reach - arch) * num(p.item.mark, 0.45), hemp = str(p.item.rope, '#b79d6d');
  rope(p, [[0, arch + 0.034, 0], [0, mark - 0.03, 0]], 0.0065, hemp); rope(p, [[0, mark - 0.03, 0], [0, mark + 0.03, 0]], 0.0069, '#a62f22'); rope(p, [[0, mark + 0.03, 0], [0, reach, 0]], 0.0065, hemp);
  b.cylinder(dyed(p, 'canvas', '#7b6440'), [0, arch + 0.036, 0], [0, arch + 0.075, 0], 0.009, { segments: 8 });
  // The block: two brass cheeks around a sheave, on a hook.
  b.place([-0.042, block, 0], 0, () => { outward(b, [0, 0, -0.012], () => { b.lathe(brass, [0, 0, 0], [[0, 0], [0.042, 0], [0.042, 0.005], [0.03, 0.006], [0.03, 0.018], [0.042, 0.019], [0.042, 0.024], [0, 0.024]], 26); }); outward(b, [0, 0, 0.012], () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0.011, 0], [0.011, 0.004], [0, 0.006]], 12)); });
  for (const e of [-1, 1]) b.prism(brass, [[-0.054, e * 0.016 - 0.002], [-0.03, e * 0.016 - 0.002], [-0.03, e * 0.016 + 0.002], [-0.054, e * 0.016 + 0.002]], block - 0.05, block + 0.06, { bottom: true, bake: false });
  b.box(brass, [-0.054, block + 0.052, -0.018], [-0.03, block + 0.064, 0.018], { ...LOOSE, bevel: 0.002 });
  b.tube(iron, [[-0.042, block + 0.06, 0], [-0.042, top - 0.06, 0], [-0.042, top - 0.02, 0.012], [-0.042, top + 0.001, 0]], 0.006, { segments: 8, smooth: 2 });
  b.cylinder(iron, [-0.042, top - 0.006, 0], [-0.042, top, 0], 0.024, { segments: 14 });
  rope(p, [[-0.012, reach - 0.02, 0], [-0.014, block + 0.026, 0], [-0.042, block + 0.036, 0], [-0.072, block + 0.02, 0], [-0.078, block - 0.02, 0], [-r * 0.9, by + (block - by) * 0.45, 0.01], [-r - 0.03, by + tall, 0.02], [-r - 0.045, by - 0.02, 0.02]].map(([x, y, z]): Vec3 => [x!, y!, z!]), 0.0065, hemp);
  b.occluder([-r * 0.7, by, -r * 0.7], [r * 0.7, by + tall, r * 0.7]);
}

/** A beam that leans out over a door with a trolley, a chain and a hook that a man can hold; the hook hangs at its lower edge. The wall is behind it. */
function hoist(p: Piece): void {
  const { b, h, d } = p, iron = dyed(p, 'blackMetal', '#33363a'), red = dyed(p, 'gloss', str(p.item.color, '#8e3427')), zw = -d / 2, z1 = d / 2, by = h - 0.1, trolley = z1 - 0.2, down = h - 0.12;
  // An I beam on a plate, held up by a stay to the wall above.
  b.box(iron, [-0.09, by - 0.2, zw], [0.09, by + 0.1, zw + 0.012], { bevel: 0.002 });
  for (const s of [-1, 1]) for (const y of [by - 0.17, by + 0.07]) outward(b, [s * 0.066, y, zw + 0.012], () => b.cylinder(iron, [0, 0, 0], [0, 0.012, 0], 0.014, { segments: 6, bevel: 0.001 }));
  b.box(iron, [-0.004, by - 0.06, zw], [0.004, by + 0.06, z1], { occlude: false }); for (const s of [-1, 1]) b.box(iron, [-0.045, by + s * 0.06 - 0.005, zw], [0.045, by + s * 0.06 + 0.005, z1], { bevel: 0.002 });
  b.tube(iron, [[0, by - 0.18, zw + 0.012], [0, by - 0.066, zw + 0.26]], 0.011, { segments: 8 });
  // A geared block on two pairs of wheels.
  for (const s of [-1, 1]) for (const e of [-1, 1]) sideways(b, [s * 0.026 - 0.008, by - 0.034, trolley + e * 0.05], () => b.cylinder(p.paint(STEEL), [0, 0, 0], [0, 0.016, 0], 0.021, { segments: 16 }));
  for (const s of [-1, 1]) b.box(red, [s * 0.05 - 0.004, by - 0.2, trolley - 0.085], [s * 0.05 + 0.004, by + 0.0, trolley + 0.085], { bevel: 0.003, occlude: false });
  const gear = by - 0.175; sideways(b, [-0.052, gear, trolley], () => b.lathe(red, [0, 0, 0], [[0, -0.02], [0.05, -0.02], [0.072, -0.008], [0.075, 0.01], [0.075, 0.095], [0.072, 0.112], [0.05, 0.124], [0, 0.124]], 30));
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.cylinder(iron, [0.072, gear + Math.cos(a) * 0.05, trolley + Math.sin(a) * 0.05], [0.079, gear + Math.cos(a) * 0.05, trolley + Math.sin(a) * 0.05], 0.006, { segments: 6, bevel: 0.001 }); }
  const plate = words(p, 'paint', str(p.item.text, '500 kg'), [String(p.item.color ?? '#8e3427'), '#efe6cf'], 2.4, { finish: 'gloss' });
  for (const s of [-1, 1]) b.place([s * 0.0545, by - 0.045, trolley], s * 90, () => front(b, plate, [0, 0, 0], 0.13, 0.054));
  chain(p, [[0, gear - 0.06, trolley + 0.03], [0, by - down + 0.17, trolley + 0.03]], 0.034, { finish: 'brushedSteel', color: '#7c7a76' });
  for (const e of [-1, 1]) chain(p, [[0.086, gear, trolley + e * 0.06], [0.088, gear - Math.min(down, h - 0.4) * 0.72, trolley + e * 0.045]], 0.02, STEEL); chain(p, [[0.088, gear - Math.min(down, h - 0.4) * 0.72, trolley - 0.045], [0.088, gear - Math.min(down, h - 0.4) * 0.72 - 0.05, trolley], [0.088, gear - Math.min(down, h - 0.4) * 0.72, trolley + 0.045]], 0.02, STEEL);
  sideways(b, [0.078, gear, trolley], () => wheel(p, 0.072, { rim: 0.016, wide: 0.014, spokes: 5, surface: STEEL }));
  hook(p, [0, by - down + 0.17, trolley + 0.03], 0.17);
}
/** A forged hook with its latch under a swivel, `h` from the chain to its lowest point. */
function hook(p: Piece, [x, y, z]: Vec3, h: number): void {
  const { b } = p, iron = dyed(p, 'gloss', str(p.item.hook, '#c8641e')), r = h * 0.27, c = y - h + r + 0.012;
  b.cylinder(iron, [x, y + 0.008, z], [x, y - h * 0.2, z], h * 0.1, { segments: 14, top: h * 0.12 });
  b.tube(iron, [[x, y - h * 0.18, z], [x, y - h * 0.34, z], [x + r * 0.55, c + r * 0.85, z], [x + r, c, z], [x + r * 0.62, c - r * 0.78, z], [x, c - r, z], [x - r * 0.72, c - r * 0.7, z], [x - r * 1.02, c - r * 0.02, z], [x - r * 1.12, c + r * 0.45, z]], h * 0.085, { segments: 10, smooth: 3, taper: (t) => (t < 0.8 ? 0.8 + 0.35 * Math.sin(t / 0.8 * Math.PI) : 0.8 - (t - 0.8) * 2.6) });
  // Its paint has gone where the slings lie.
  b.tube(dyed(p, 'blackMetal', '#6a6864'), [[x + r * 0.9, c - r * 0.36, z], [x + r * 0.55, c - r * 0.7, z], [x, c - r * 0.93, z], [x - r * 0.62, c - r * 0.65, z]], h * 0.081, { segments: 10, smooth: 3 });
  b.tube(p.paint(STEEL), [[x + 0.004, y - h * 0.36, z], [x - r * 1.0, c + r * 0.36, z]], h * 0.02, { segments: 5 });
}

export const kinds = { telegraph, 'sea-boots': seaBoots, 'galley-trolley': galleyTrolley, 'rope-ladder': ropeLadder, 'rope-bucket': bucket, hoist };
