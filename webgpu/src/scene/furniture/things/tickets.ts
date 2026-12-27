import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter } from '../parts/d/shapes';
import { blend, board, BRASS, cell, cloth, enamel, front, IRON, num, outward, paint, paper, RUBBER, rubbed, screw, sideways, STEEL, str, TAU, texts, wheel, wood, words } from './make';

/** A ticket machine of olive steel: a small screen under a hood, sixteen keys, one large one, a coin slot polished by fingers, a tray, and the lock of its door. `truck`: it stands strapped to a sack truck with two luggage belts. `text` is what its screen says. */
function ticketMachine(p: Piece): void {
  const { b, w, h, d } = p, truck = p.item.truck === true, skin = str(p.item.color, '#646a45'), coat = p.paint(enamel(skin)), dark = p.paint(enamel(blend(skin, '#15170f', 0.55))), back = truck ? -d / 2 + 0.15 : -d / 2, low = truck ? 0.045 : 0, z = d / 2 - 0.05, a = truck ? w / 2 - 0.02 : w / 2, waist = h * 0.56, brow = h * 0.87;
  // Its side: a plinth, an upright front, a desk that leans back for the keys, and a brow over the screen.
  const side: Vec2[] = [[back, low + 0.07], [z, low + 0.07], [z, waist], [z - 0.07, waist + 0.2], [z - 0.07, brow], [z - 0.01, brow + 0.035], [z - 0.03, h - 0.02], [z - 0.07, h], [back, h]];
  sideways(b, [-a, 0, 0], () => b.prism(coat, side.map(([u, y]): Vec2 => [-y, u]).reverse(), 0, a * 2, { bottom: true }));
  b.box(dark, [-a + 0.02, low, back + 0.02], [a - 0.02, low + 0.075, z - 0.025]);
  // The door below, with its gap, its lock and three hinges.
  for (const [x0, y0, x1, y1] of [[-a + 0.03, low + 0.1, a - 0.03, low + 0.103], [-a + 0.03, waist - 0.033, a - 0.03, waist - 0.03], [-a + 0.03, low + 0.1, -a + 0.033, waist - 0.03], [a - 0.033, low + 0.1, a - 0.03, waist - 0.03]] as const) b.quad(dark, [x0, y0, z + 0.0006], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false });
  outward(b, [a - 0.075, waist * 0.62, z], () => { b.lathe(p.paint(STEEL), [0, 0, 0], [[0.017, 0], [0.017, 0.004], [0.013, 0.006], [0, 0.006]], 20); }); b.quad(dark, [a - 0.077, waist * 0.62 - 0.007, z + 0.0068], [0.004, 0, 0], [0, 0.014, 0], { bake: false });
  // The tray where the ticket falls, with a flap that has been lifted a great many times.
  const tray = low + 0.4, tw = 0.24; b.box(p.paint(IRON), [-tw / 2 - 0.02, tray, z], [tw / 2 + 0.02, tray + 0.15, z + 0.004], { bevel: 0.002 }); b.place([0, tray + 0.138, z + 0.006], 0, () => b.box(p.paint(STEEL), [-tw / 2, -0.12, 0], [tw / 2, 0, 0.004], { bevel: 0.0015 }), { pitch: -14 }); b.box(p.paint(STEEL), [-tw / 2 - 0.02, tray - 0.008, z], [tw / 2 + 0.02, tray, z + 0.04], { bevel: 0.002 });
  rubbed(p, STEEL, [0, tray - 0.03, z + 0.0005], [0.1, 0, 0], [0, 0.014, 0], { ground: skin });
  // Keys on the desk: sixteen small ones to the left, the large one to the right.
  const pitch = Math.atan2(0.07, 0.2) * 57.3, caps = words(p, 'paint', ['1', '2', '3', 'A', '4', '5', '6', 'B', '7', '8', '9', 'C', '+', '0', '-', '?'], ['#e9e4d2', '#22251c'], 1, { finish: 'gloss', columns: 4 }), big = p.paint(enamel(str(p.item.key, '#b7382b')));
  b.place([0, waist + 0.1, z - 0.035], 0, () => {
    b.box(p.paint(STEEL), [-a + 0.035, -0.09, 0], [a - 0.035, 0.09, 0.003], { bevel: 0.001 });
    for (let i = 0; i < 16; i++) { const x = -a + 0.068 + i % 4 * 0.043, y = 0.063 - Math.floor(i / 4) * 0.042; b.box(p.paint(enamel('#e9e4d2')), [x - 0.017, y - 0.016, 0.003], [x + 0.017, y + 0.016, 0.0115], { bevel: 0.003 }); front(b, caps, [x, y, 0.0118], 0.025, 0.025, cell(i, 4, 4)); }
    outward(b, [a - 0.115, -0.012, 0.003], () => { b.lathe(p.paint(STEEL), [0, 0, 0], [[0.055, 0], [0.055, 0.006], [0.047, 0.008], [0.047, 0]], 32); b.lathe(big, [0, 0, 0], [[0.044, 0], [0.044, 0.018], [0.038, 0.024], [0, 0.026]], 32); });
  }, { pitch: -pitch });
  // The screen behind its frame, and beside it the slot, bright where coins and fingers have been.
  const sy = (waist + 0.2 + brow) / 2, sz = z - 0.07, sw = Math.min(0.3, a * 2 - 0.2), sh = Math.min(0.24, brow - waist - 0.25), sx = -a + 0.04 + sw / 2, said = str(p.item.text, 'Please wait.\nThank you for\nyour patience.');
  b.box(p.paint(IRON), [sx - sw / 2 - 0.018, sy - sh / 2 - 0.018, sz], [sx + sw / 2 + 0.018, sy + sh / 2 + 0.018, sz + 0.014], { bevel: 0.004 }); front(b, words(p, 'type+left', said, ['#16231b', '#a9d79a'], sw / sh, { finish: 'gloss' }), [sx, sy, sz + 0.0146], sw, sh);
  const cx = (sx + sw / 2 + 0.018 + a) / 2; b.box(p.paint(BRASS), [cx - 0.024, sy - 0.02, sz], [cx + 0.024, sy + 0.09, sz + 0.012], { bevel: 0.004 }); b.quad(dark, [cx - 0.0025, sy + 0.018, sz + 0.0124], [0.005, 0, 0], [0, 0.044, 0], { bake: false }); rubbed(p, { finish: 'brass', color: '#e6c87c' }, [cx, sy + 0.038, sz + 0.0122], [0.013, 0, 0], [0, 0.034, 0]);
  outward(b, [cx, sy - 0.075, sz], () => b.lathe(p.paint(STEEL), [0, 0, 0], [[0.016, 0], [0.016, 0.006], [0.011, 0.012], [0, 0.012]], 20));
  const lean = Math.atan2(0.02, h - 0.055 - brow) * 57.3; b.place([0, (brow + h + 0.015) / 2, z - 0.02], 0, () => front(b, words(p, 'paint', 'TICKETS', [skin, '#ece6cf'], (a * 2 - 0.16) / 0.08, { finish: 'gloss' }), [0, 0, 0.001], a * 2 - 0.16, 0.08), { pitch: -lean });
  b.collider([-a, 0, back], [a, h, z]); if (!truck) return;
  // The sack truck: two bent tubes, cross bars, a shoe under the machine and two wheels behind it.
  const steel = p.paint(enamel('#8b2d22')), tube = 0.013, rear = back - 0.02, tall = Math.min(h - 0.03, 1.3), grip = p.paint(RUBBER);
  for (const s of [-1, 1]) { const x = s * a * 0.62; b.tube(steel, [[x, 0.03, rear], [x, tall - 0.12, rear], [x, tall - 0.03, rear - 0.03], [x, tall, rear - 0.085]], tube, { segments: 8 }); b.tube(grip, [[x, tall - 0.012, rear - 0.055], [x, tall + 0.003, rear - 0.092]], tube * 1.35, { segments: 8 }); sideways(b, [s * (a - 0.035), 0.09, rear - 0.032], () => wheel(p, 0.09, { rim: 0.036, wide: 0.034, spokes: 5, surface: RUBBER })); }
  for (const y of [0.14, 0.52, 0.9]) b.tube(steel, [[-a * 0.62, y, rear], [a * 0.62, y, rear]], tube * 0.8, { segments: 6 }); b.tube(p.paint(STEEL), [[-a + 0.03, 0.09, rear - 0.032], [a - 0.03, 0.09, rear - 0.032]], 0.008, { segments: 6 });
  b.box(steel, [-a * 0.7, 0.012, rear], [a * 0.7, 0.02, z - 0.12]); for (const s of [-1, 1]) b.box(dark, [s * a * 0.6 - 0.03, 0.02, back + 0.05], [s * a * 0.6 + 0.03, low, z - 0.14]);
  // Two luggage belts, one striped with age, each with its buckle a little out of the middle.
  ([[h * 0.185, '#7a4b2c'], [h * 0.52, '#39506b']] as const).forEach(([y, color], i) => { const belt = p.paint(cloth(color, 'canvas')), o = 0.0035, hw = 0.019, loop: Vec2[] = [[-a - o, rear - tube], [-a - o, z + o], [a + o, z + o], [a + o, rear - tube]]; loop.forEach(([x0, z0], k) => { const [x1, z1] = loop[(k + 1) % 4]!; b.quad(belt, [x0, y - hw, z0], [x1 - x0, 0, z1 - z0], [0, hw * 2, 0]); }); const bx = (i ? 1 : -1) * 0.07; for (const e of [-1, 1]) b.box(p.paint(BRASS), [bx - 0.02, y + e * 0.021 - 0.003, z + o], [bx + 0.02, y + e * 0.021 + 0.003, z + o + 0.005], { bevel: 0.001 }); for (const e of [-1, 0, 1]) b.box(p.paint(BRASS), [bx + e * 0.018 - 0.002, y - 0.021, z + o], [bx + e * 0.018 + 0.002, y + 0.021, z + o + 0.005], { bevel: 0.001 }); });
}

/** A small round camera on a bracket under a roof, looking down and forward. */
function doorCamera(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, r = Math.min(w, h * 0.5) / 2, skin = p.paint({ finish: 'plastic', color: str(p.item.color, '#1c1e20') });
  outward(b, [0, h - r, zw], () => b.lathe(skin, [0, 0, 0], [[r * 0.8, 0], [r * 0.8, 0.008], [r * 0.7, 0.011], [0, 0.011]], 24)); b.tube(skin, [[0, h - r, zw + 0.01], [0, h - r * 1.05, zw + d * 0.4], [0, h * 0.5, zw + d * 0.55]], r * 0.22, { segments: 8 });
  b.place([0, h * 0.42, zw + d * 0.42], 0, () => { outward(b, [0, 0, 0], () => { b.lathe(skin, [0, 0, 0], [[0, -0.002], [r * 0.7, 0], [r * 0.82, 0.006], [r * 0.82, d * 0.42], [r * 0.74, d * 0.45], [r * 0.66, d * 0.45], [r * 0.62, d * 0.42], [0, d * 0.42]], 28); b.lathe(p.paint({ finish: 'gloss', color: '#0a0d14' }), [0, d * 0.42, 0], [[r * 0.36, 0.0005], [r * 0.3, 0.005], [0, 0.007]], 20); }); b.box(p.paint({ finish: 'gloss', color: '#7fd07a' }, 'led'), [r * 0.42, -0.002, d * 0.4205], [r * 0.42 + 0.004, 0.002, d * 0.423], { bake: false }); }, { pitch: 24 });
}

/** A round light switch of black bakelite with a brass lever, as electricians screwed them to a block of wood long ago. */
function leverSwitch(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, r = Math.min(w, h) / 2, y = h / 2;
  outward(b, [0, y, zw], () => { b.lathe(p.paint(wood('#5b3f29')), [0, 0, 0], [[r, 0], [r, 0.01], [r * 0.93, 0.014], [0, 0.014]], 36); b.lathe(p.paint(enamel('#15161a')), [0, 0.014, 0], [[r * 0.78, 0], [r * 0.78, 0.006], [r * 0.68, d * 0.34], [r * 0.4, d * 0.42], [0, d * 0.43]], 36); b.lathe(p.paint(BRASS), [0, 0.014 + d * 0.41, 0], [[r * 0.27, 0], [r * 0.25, 0.003], [0, 0.004]], 20); });
  b.place([0, y, zw + 0.014 + d * 0.4], 0, () => { outward(b, [0, 0, 0], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[r * 0.07, 0], [r * 0.06, d * 0.22], [r * 0.12, d * 0.27], [r * 0.13, d * 0.32], [r * 0.07, d * 0.36], [0, d * 0.365]], 14)); }, { pitch: p.item.on === true ? 28 : -28 });
  for (const s of [-1, 1]) screw(p, [s * r * 0.87, y, zw + 0.0142], 0.003);
}

/** A cup of thin silver with two handles and a dent, `text` engraved on it and, unless `piece` is false, a bishop of dark wood standing in it. */
function dentedCup(p: Piece): void {
  const { b, w, h } = p, tall = p.item.piece === false ? h : h * 0.8, r = w * 0.31, silver = p.paint({ finish: 'chrome', color: str(p.item.color, '#d8d6ce') }), bowl: Vec2[] = [[0.16, 0.36], [0.5, 0.4], [0.82, 0.5], [0.95, 0.66], [0.94, 0.84], [1, 0.985], [1.03, 1], [0.985, 1], [0.92, 0.84], [0.92, 0.66], [0.79, 0.52], [0.4, 0.43], [0.001, 0.42]];
  b.lathe(p.paint(enamel('#1d1a18')), [0, 0, 0], [[r * 0.82, 0], [r * 0.82, tall * 0.1], [r * 0.74, tall * 0.125], [0, tall * 0.125]], 36); b.lathe(silver, [0, 0, 0], [[r * 0.56, tall * 0.125], [r * 0.54, tall * 0.15], [r * 0.2, tall * 0.2], [r * 0.12, tall * 0.27], [r * 0.2, tall * 0.31], [r * 0.12, tall * 0.34], [r * 0.18, tall * 0.375]], 32);
  const dent = 0.08; b.grid(silver, 56, (bowl.length - 1) / b.quality, (u, v) => { const [q, y] = bowl[Math.round(v * (bowl.length - 1))]!, turn = Math.atan2(Math.sin((u - dent) * TAU), Math.cos((u - dent) * TAU)), k = 1 - 0.16 * Math.exp(-Math.pow(turn / 0.3, 2) - Math.pow((y - 0.76) / 0.12, 2)), x = q * r * k; return [Math.cos(u * TAU) * x, y * tall, -Math.sin(u * TAU) * x]; }, { closed: true });
  for (const s of [-1, 1]) b.tube(silver, [[s * r * 0.98, tall * 0.88, 0], [s * r * 1.35, tall * 0.92, 0], [s * r * 1.5, tall * 0.76, 0], [s * r * 1.22, tall * 0.6, 0], [s * r * 0.86, tall * 0.54, 0]], r * 0.055, { segments: 7 });
  const plate = words(p, 'engraved', str(p.item.text, 'Second'), ['#cfccc2', '#3a3833'], 2.6, { finish: 'brushedSteel' }); front(b, plate, [0, tall * 0.062, r * 0.83], r * 0.9, r * 0.9 / 2.6 * 0.6);
  if (p.item.piece === false) return;
  // The bishop of a set that is one short.
  const base = tall * 0.44, long = h - base - 0.002, q = r * 0.34; b.place([r * 0.14, base, -r * 0.06], 0, () => b.lathe(p.paint(wood('#3b2618', 'walnut')), [0, 0, 0], [[q, 0], [q, long * 0.06], [q * 0.72, long * 0.14], [q * 0.4, long * 0.3], [q * 0.34, long * 0.56], [q * 0.62, long * 0.6], [q * 0.36, long * 0.65], [q * 0.58, long * 0.76], [q * 0.44, long * 0.88], [q * 0.14, long * 0.95], [q * 0.16, long * 0.98], [0, long]], 24), { roll: -5 });
}

/** Bathing caps on a board with pegs, soft and a little fallen in, one with rubber roses. `colors`, from left to right; `roses` is the number of the one that has them, 0 for none. */
function bathingCaps(p: Piece): void {
  const { b, w, h, d } = p, colors = texts(p.item.colors, ['#eeeae0', '#b5392f', '#3f7a58', '#e9c3c6']), n = colors.length, pitch = w / n, zw = -d / 2, rose = num(p.item.roses, n), high = 0.055;
  board(p, paint(str(p.item.color, '#f1eee6')), [-w / 2, h - high, zw], [w / 2, h, zw + 0.018], 0.004); for (const s of [-1, 1]) screw(p, [s * (w / 2 - 0.02), h - high / 2, zw + 0.0182], 0.004);
  colors.forEach((color, i) => {
    const x = -w / 2 + (i + 0.5) * pitch, y = h - high / 2, r = Math.min(pitch * 0.44, 0.095), long = Math.min(h - high * 0.4, 0.23), deep = Math.min(d - 0.03, 0.1), skin = p.paint({ finish: 'rubber', color }), f = p.random() * 6;
    outward(b, [x, y, zw + 0.018], () => b.lathe(p.paint(wood('#b98d58')), [0, 0, 0], [[0.009, 0], [0.008, 0.045], [0.012, 0.055], [0.011, 0.062], [0, 0.064]], 14));
    // It hangs by its crown: the peg lifts it to a point, and the rim curls below.
    const at = (u: number, v: number): Vec3 => { const a = u * TAU, wide = r * Math.pow(Math.sin(Math.min(1, 0.06 + v * 1.02) * Math.PI / 2), 0.62) * (1 + 0.05 * Math.sin(a * 3 + f) * v), flat = 0.5 + 0.1 * v; return [x + Math.cos(a) * wide, y + 0.012 - v * long, zw + 0.02 + deep * 0.42 - Math.sin(a) * wide * flat * (deep / 0.1) * 0.95]; };
    b.grid(skin, 30, 10, at, { closed: true }); b.tube(skin, Array.from({ length: 24 }, (_, k) => at(k / 24, 1)), 0.0035, { segments: 6, closed: true });
    if (i + 1 !== rose) return;
    for (let k = 0; k < 7; k++) { const [px, py, pz] = at(0.75 + jitter(p, 0.17), 0.24 + k * 0.1), q = between(p, 0.013, 0.019), tone = p.paint({ finish: 'rubber', color: blend(color, k % 2 ? '#c2485e' : '#ffffff', 0.45) }); outward(b, [px, py, pz - 0.003], () => { for (const [e, up] of [[1, 0], [0.7, 0.35], [0.4, 0.65]] as const) b.lathe(tone, [0, up * q, 0], [[q * e * 0.55, 0], [q * e, q * 0.42], [q * e * 0.86, q * 0.4], [0, q * 0.12]], 7, 46); }, k * 47); }
  });
}

/** A silver disc in a small clear bag, written on in felt pen. It lies on its back; `h` high it leans at what is behind it. */
function baggedDisc(p: Piece): void {
  const { b, w, d } = p, up = p.item.leans === true, r = Math.min(w, up ? p.h : d) * 0.4, draw = (): void => {
    b.lathe(p.paint({ finish: 'chrome', color: '#cfd2d6' }), [0, 0.0015, 0], [[r, 0], [r, 0.0012], [r * 0.13, 0.0012], [r * 0.13, 0]], 48);
    const said = words(p, 'ink', str(p.item.text, 'The Lower Platform\nfour songs\nDO NOT LOSE'), ['#c3c6ca', '#20264a'], 2.4, { finish: 'brushedSteel' }); b.place([0, 0.0029, r * 0.55], 0, () => b.quad(said, [-r * 0.66, 0, r * 0.27], [r * 1.32, 0, 0], [0, 0, -r * 0.55], { bake: false }));
    const film = p.paint({ finish: 'gloss', color: '#eef2f2' }, 'glass'), e = r * 1.2; b.grid(film, 10, 8, (u, v) => [(u - 0.5) * 2 * e, 0.0042 + 0.0025 * Math.sin(u * 9 + v * 4) * Math.sin(v * 7), (0.5 - v) * 2 * e]);
    b.box(p.paint({ finish: 'plastic', color: '#3f78b4' }), [-e, 0.0015, -e - 0.004], [e, 0.0045, -e + 0.002], { bake: false }); b.box(p.paint(paper('#f3f1ea')), [-e, 0.0002, -e], [e, 0.0009, e], { bake: false });
  };
  if (up) b.place([0, r * 1.2 * Math.cos(0.24) + 0.002, -d / 2 + r * 1.2 * Math.sin(0.24) + 0.005], 0, draw, { pitch: 90 - 13.7 }); else draw();
}
/** A map of a coast on cork, darkened where fingers have gone along it, and a pin for every place: green flags, black heads, white heads. */
function pinMap(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, rim = 0.022, z = zw + 0.014, wide = w - 0.1, high = h - 0.1, mark = [num(p.item.flags, 11), num(p.item.black, 2), num(p.item.white, 7)] as const;
  b.box(p.paint({ finish: 'cork', color: '#b98d5c' }), [-w / 2 + rim, rim, zw], [w / 2 - rim, h - rim, zw + 0.011]); for (const s of [-1, 1]) { board(p, wood('#a77e4e'), [s > 0 ? w / 2 - rim : -w / 2, 0, zw], [s > 0 ? w / 2 : rim - w / 2, h, zw + 0.02], 0.002, true); board(p, wood('#a77e4e'), [rim - w / 2, s > 0 ? h - rim : 0, zw], [w / 2 - rim, s > 0 ? h : rim, zw + 0.02], 0.002); }
  front(b, p.print('map', ['#8fb0b8', '#e2d6b4', '#7d6a48'], wide / high, 'paper'), [0, h / 2, zw + 0.0125], wide, high);
  const spots: Vec2[] = [], total = mark[0] + mark[1] + mark[2];
  for (let i = 0; spots.length < total && i < 400; i++) { const u = between(p, 0.33, 0.8), v = between(p, 0.12, 0.88), at: Vec2 = [(u - 0.5) * wide, h / 2 + (v - 0.5) * high]; if (spots.every(([x, y]) => Math.hypot(x - at[0], y - at[1]) > 0.075)) spots.push(at); }
  const steel = p.paint(STEEL), green = p.paint(paint('#2f7d4c')), heads = [p.paint(enamel('#2f7d4c')), p.paint(enamel('#17181a')), p.paint(enamel('#f6f4ee'))];
  spots.forEach(([x, y], i) => { const kind = i < mark[0] ? 0 : i < mark[0] + mark[1] ? 1 : 2, long = kind === 0 ? 0.03 : 0.014; b.tube(steel, [[x, y, z - 0.002], [x, y, z + long]], 0.0009, { segments: 4 }); b.place([x, y, z + long], 0, () => outward(b, [0, 0, 0], () => b.lathe(heads[kind]!, [0, 0, 0], [[0, -0.004], [0.0045, -0.001], [0.0045, 0.002], [0, 0.005]], 10))); if (kind === 0) b.box(green, [x, y + 0.001, z + 0.013], [x + 0.03, y + 0.02, z + 0.0136], { bake: false }); });
}

/** Bus tickets stuck to the slope of a ceiling, row over row from its foot at the back up to the front: `h` and `d` say how high it rises over how much floor, `y` where its foot is. The ones with a red edge read the same from behind; `free` places of the lowest row still wait for theirs. */
function ticketCeiling(p: Piece): void {
  const { b, w, h, d, item, random } = p, long = Math.hypot(h, d), foot = num(item.y, 0) || p.ceiling - h, up: Vec2 = [h / long, d / long], colors = texts(item.colors, ['#e9b9ae', '#a9c4c9', '#e8d79c', '#c9d3ab', '#efe9da']).map((c) => p.paint(paper(c))), red = p.paint(paper('#b5392d')), ink = p.paint(paper('#4a4a4c'));
  const across = Math.max(1, Math.floor((w - 0.01) / 0.038)), rows = Math.max(1, Math.floor((long - 0.01) / 0.068)), free = Math.min(across, num(item.free, Math.round(across * 0.4)));
  /** A sheet on the slope: its middle, its size, how far it is turned and how far it stands off the boards. */
  const sheet = (brush: ReturnType<Piece['paint']>, u: number, v: number, wide: number, high: number, turn: number, off: number): void => {
    const c = Math.cos(turn), s = Math.sin(turn), put = (x: number, y: number): Vec3 => [u + x * c - y * s, foot + (v + x * s + y * c) * up[0] - off * up[1], -d / 2 + (v + x * s + y * c) * up[1] + off * up[0]], [o, e, n] = [put(-wide / 2, -high / 2), put(wide / 2, -high / 2), put(-wide / 2, high / 2)];
    b.quad(brush, o, [e[0] - o[0], e[1] - o[1], e[2] - o[2]], [n[0] - o[0], n[1] - o[1], n[2] - o[2]], { bake: false });
  };
  for (let r = 0; r < rows; r++) {
    // A roll lasts for some weeks, so its color goes on for a while.
    const lot = Math.floor(random() * colors.length);
    for (let i = 0; i < (r === 0 ? across - free : across); i++) {
      const u = (i - (across - 1) / 2) * 0.038 + between(p, -0.0015, 0.0015), v = 0.04 + r * 0.068 + between(p, -0.002, 0.002), turn = between(p, -0.035, 0.035), same = random() < 0.09, at = (x: number, y: number): Vec2 => [u + x * Math.cos(turn) - y * Math.sin(turn), v + x * Math.sin(turn) + y * Math.cos(turn)];
      if (same) sheet(red, u, v, 0.041, 0.069, turn, 0.001);
      sheet(colors[random() < 0.75 ? lot : Math.floor(random() * colors.length)]!, u, v, 0.034, 0.062, turn, 0.0018); sheet(ink, ...at(0, 0.021), 0.024, 0.007, turn, 0.0026); sheet(ink, ...at(0, -0.001), 0.022, 0.0025, turn, 0.0026); sheet(ink, ...at(-0.003, -0.007), 0.016, 0.0025, turn, 0.0026);
    }
  }
}

export const kinds = { 'ticket-ceiling': ticketCeiling,  'ticket-machine': ticketMachine, 'door-camera': doorCamera, 'lever-switch': leverSwitch, 'dented-cup': dentedCup, 'bathing-caps': bathingCaps, 'bagged-disc': baggedDisc, 'pin-map': pinMap };
