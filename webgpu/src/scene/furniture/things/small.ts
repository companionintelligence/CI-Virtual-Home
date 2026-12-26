import { type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { between, jitter, limb, mirror } from '../parts/d/shapes';
import { blend, board, BRASS, cell, cloth, cord, dyed, frame, front, LOOSE, lying, num, outward, paper, patch, rubbed, screw, STEEL, str, TAU, texts, wood, words, many } from './make';

/** An apple with its hollow and stalk, a little askew. */
function apple(p: Piece, [x, y, z]: Vec3, r: number, color: string): void {
  const { b } = p, blush = p.paint({ finish: 'gloss', color }), ribs = p.random() * 6;
  b.place([x, y + r * 0.9, z], p.random() * 360, () => {
    b.grid(blush, 18, 12, (u, v) => { const a = v * Math.PI, q = Math.sin(a) * r * (1 + 0.03 * Math.cos(u * TAU * 5 + ribs)), up = -Math.cos(a) * r * 0.9 - (v > 0.75 ? Math.pow((v - 0.75) / 0.25, 2) * r * 0.34 : 0); return [Math.cos(u * TAU) * q, up + (v < 0.12 ? (0.12 - v) * r : 0), -Math.sin(u * TAU) * q]; }, { closed: true });
    b.tube(p.paint(wood('#4a3524')), [[0, r * 0.55, 0], [r * 0.05, r * 0.86, 0], [r * 0.18, r * 1.08, 0]], r * 0.045, { segments: 5 });
  }, { roll: jitter(p, 22), pitch: jitter(p, 22) });
}
/** Apples in rows on newspaper, none touching the next, the way they keep until March. */
function appleRows(p: Piece): void {
  const { b, w, d } = p, nx = Math.max(1, Math.round(w / 0.115)), nz = Math.max(1, Math.round(d / 0.115)), sheet = p.paint(paper('#d9d5c8')), ink = p.paint(paper('#a9a69c')), reds = ['#a5352a', '#b54a2c', '#9a9a3c', '#b8a23e', '#8e2f28'];
  lying(b, sheet, [0, 0.0012, 0], w, d); for (let k = 0; k < Math.round(d / 0.05); k++) lying(b, ink, [(k % 3 - 1) * w * 0.02, 0.0018, (k + 0.5) / Math.round(d / 0.05) * d - d / 2], w * 0.86, 0.018);
  b.roughly(0.5, () => { for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if (p.random() > 0.06) apple(p, [((i + 0.5) / nx - 0.5) * w + jitter(p, 0.008), 0.002, ((k + 0.5) / nz - 0.5) * d + jitter(p, 0.008)], 0.033 + p.random() * 0.005, reds[Math.floor(p.random() * 5)]!); });
}
/** A wide fruit bowl of white glaze with a blue rim and one chip in it, apples, and whatever `cards` are kept there: a yellow one and a red one, soft at the corners. */
function bookingBowl(p: Piece): void {
  const { b, w, h } = p, r = w / 2, white = str(p.item.color, '#eeebe2'), glaze = dyed(p, 'gloss', white), chip = 0.62, lip = (u: number): number => 1 - 0.03 * Math.exp(-(Math.pow((u - chip) / 0.012, 2)));
  const out: readonly Vec2[] = [[0.3, 0.02], [0.32, 0.03], [0.55, 0.2], [0.8, 0.52], [0.95, 0.86], [0.985, 0.97], [0.99, 1]], into: readonly Vec2[] = [[0.985, 1.005], [0.96, 0.98], [0.93, 0.88], [0.77, 0.55], [0.5, 0.24], [0.25, 0.12], [0.001, 0.11]], turn = (line: readonly Vec2[], u: number, v: number): Vec3 => { const k = Math.round(v * (line.length - 1)), [q, y] = line[k]!, cut = y > 0.9 ? lip(u) : 1; return [Math.cos(u * TAU) * q * r * cut, y * h * (y > 0.95 ? 1 - (1 - cut) * 3 : 1), -Math.sin(u * TAU) * q * r * cut]; };
  b.lathe(glaze, [0, 0, 0], [[r * 0.27, 0], [r * 0.31, 0], [r * 0.3, h * 0.03]], 40); b.grid(glaze, 64, (out.length - 1) / b.quality, (u, v) => turn(out, u, v), { closed: true }); b.grid(glaze, 64, (into.length - 1) / b.quality, (u, v) => turn(into, u, v), { closed: true, shade: (_, v) => 1 - v * 0.35 });
  const blue = dyed(p, 'gloss', str(p.item.rim, '#2f5b93')); b.grid(blue, 64, 3, (u, v) => { const [x, y, z] = turn(v < 0.5 ? out : into, u, v < 0.5 ? 0.86 + v * 0.28 : (v - 0.5) * 0.4), k = 1 + (v < 0.5 ? 0.0011 : -0.0011) / r * 1.2; return [x * k, y + (v > 0.3 && v < 0.7 ? 0.0008 : 0), z * k]; }, { closed: true });
  const c = chip * TAU; b.place([Math.cos(c) * r * 0.962, h * 0.945, -Math.sin(c) * r * 0.962], chip * 360, () => rubbed(p, { finish: 'plaster', color: '#c7ad8c' }, [0.002, 0, 0], [0, 0, 0.008], [-0.001, 0.0065, 0], {}), {});
  const reds = ['#a5352a', '#b54a2c', '#9a9a3c', '#b8a23e', '#8e2f28'], floor = h * 0.13;
  for (let i = 0; i < 4; i++) { const a = i / 5 * TAU + 0.4; apple(p, [Math.cos(a) * r * 0.5, floor + h * 0.17, Math.sin(a) * r * 0.5], 0.036 + p.random() * 0.004, reds[i]!); } apple(p, [0.008, floor, 0.004], 0.038, reds[2]!); apple(p, [r * 0.12, floor + 0.062, -r * 0.16], 0.036, reds[0]!);
  (Array.isArray(p.item.cards) ? p.item.cards.map(String) : ['#e3b81f', '#b01a14']).forEach((color, i) => { const a = 5.12 + i * 0.52, q = 0.745 - i * 0.012; b.place([Math.cos(a) * q * r, h * 0.6 + i * 0.004, Math.sin(a) * q * r], Math.atan2(-Math.cos(a), -Math.sin(a)) * 57.3, () => {
    // They stand against the side. Pasteboard bent in a back pocket, its corners gone round and white.
    const cw = 0.036, ch = 0.052, warp = (x: number, y: number): number => 0.004 * Math.sin((x / cw + 1) * 1.6) + 0.003 * Math.pow(y / ch, 2), corner = (k: number): Vec2[] => many(24, (j) => { const a = j / 24 * TAU, q = (v: number): number => Math.sign(v) * Math.pow(Math.abs(v), 0.32); return [q(Math.cos(a)) * cw * k, q(Math.sin(a)) * ch * k]; }), at = ([x, y]: Vec2, up: number): Vec3 => [x, warp(x, y) + up, y];
    const card = p.paint(paper(color)), pale = p.paint(paper(blend(color, '#f4ead2', 0.5)));
    const face = (k: number, up: number, flip = false): void => { b.grid(up > 0.0015 || flip ? card : pale, 24, 3, (u, v) => { const q = corner(k * (1 - v * 0.999))[Math.round(u * 24) % 24]!; return at(flip ? [-q[0], q[1]] : [q[0], -q[1]], up); }, { closed: true }); };
    face(1, 0.0008); face(0.965, 0.0016); face(1, 0, true);
  }, { pitch: Math.atan2(h * 0.66, r * 0.36) * 57.3 }); });
}

/** A thick book open on a stand, one ruled line to each year; every so often the hand changes. `text`: the last lines written, one each. */
function lineBook(p: Piece): void {
  const { b, w, h, d } = p, oak = wood(str(p.item.stand, '#8c6238')), brown = { finish: 'leather' as const, color: str(p.item.color, '#5a3022') }, tilt = 32, bw = w * 0.92, bh = d * 0.92, lines = texts(p.item.text, ['1961 Jan 4', '1962 Dec 29', '1963 Dec 11', '1964 Jan 2', '1965 Dec 20', '1966 Jan 9', '1967 Dec 27', '1968 Dec 15', '1969 Dec 30', '1970 Jan 3', '1971 Dec 22', '1972 Jan 14', '1973 Dec 19', '1974 Jan 6', '1975 Jan 11', '1976 Dec 8', '1977 Dec 24', '1978 Jan 2', '1979 Jan 17', '1980 Dec 13']), hands = Math.max(1, num(p.item.hands, 5));
  // The stand: two cheeks, a sloping board and a ledge that keeps the book from sliding.
  const rise = Math.sin(tilt * Math.PI / 180) * bh, run = Math.cos(tilt * Math.PI / 180) * bh, low = Math.max(0.03, h - rise - 0.035);
  mirror((s) => { const x = s * w * 0.3; b.place([x, 0, 0], 90, () => outward(b, [0, 0, -0.009], () => b.prism(p.paint(oak), [[-run / 2 + 0.0, 0], [run / 2, 0], [run / 2, -(low + rise - 0.012)], [-run / 2, -(low - 0.012)]].map(([u, v]) => [u!, v!] as const).reverse(), 0, 0.018, { bottom: true }))); });
  board(p, oak, [-w * 0.3, 0.012, -0.01], [w * 0.3, 0.032, 0.01]);
  b.place([0, low, run / 2], 0, () => {
    b.box(p.paint(oak), [-w / 2, -0.014, -bh - 0.012], [w / 2, 0, 0.012], { bevel: 0.003 }); b.box(p.paint(oak), [-w / 2, 0, 0], [w / 2, 0.024, 0.012], { bevel: 0.003 });
    // Boards, two blocks of pages that swell toward the spine, and the leaves on top.
    const half = bw / 2, deep = 0.017; b.box(p.paint(brown), [-half - 0.005, 0.0002, -bh + 0.002], [half + 0.005, 0.0042, -0.002], { bevel: 0.0015 });
    const swell = (t: number, s: number): number => 0.0042 + deep * (s < 0 ? 1 : 0.8) * Math.pow(Math.sin(Math.min(1, 0.04 + t * 1.25) * Math.PI / 2 + (t > 0.77 ? (t - 0.77) * 0.7 : 0)), 0.7) * (t < 0.06 ? 0.55 + t * 7.5 : 1);
    const leaves = p.paint(paper('#ddd2b6')), edge = p.paint(paper('#c9bc9c'));
    mirror((s) => {
      const at = (t: number, z: number): Vec3 => [s * t * half, swell(t, s), -0.008 - z * (bh - 0.018)];
      b.grid(leaves, 18, 4, (u, v) => (s > 0 ? at(u, v) : at(1 - u, v)));
      b.quad(edge, s > 0 ? [half, 0.0042, -0.008] : [-half, 0.0042, -0.008 - (bh - 0.018)], [0, 0, s > 0 ? -(bh - 0.018) : bh - 0.018], [0, swell(1, s) - 0.0042, 0], { bake: false });
      const end = (z: number, flip: boolean): void => { const top = many(10, (i) => at(i / 9, z)), foot: Vec3[] = [[s * half, 0.0042, top[0]![2]], [0, 0.0042, top[0]![2]]], ring = [...top, ...foot]; b.polygon(edge, flip ? ring.reverse() : ring, { bake: false }); };
      end(0, s > 0); end(1, s < 0);
    });
    // Each page is ruled; the writing is by as many people as there have been keepers.
    const per = Math.max(1, Math.ceil(lines.length / 2)), inks = ['#2b3350', '#3a2d28', '#1f1f24', '#35506e', '#4b2a3a'], part = Math.ceil(lines.length / hands);
    for (let k = 0; k < hands; k++) {
      const own = lines.slice(k * part, (k + 1) * part); if (own.length === 0) break;
      const sheet = words(p, `${k % 5 === 1 ? 'pencil' : 'ink'}+left`, own, ['#ddd2b6', inks[k % 5]!], 7.5 / own.length);
      own.forEach((_, i) => {
        const n = k * part + i, s = n < per ? -1 : 1, ph = (bh - 0.05) / per, z = 0.022 - 0.008 - (bh - 0.018) + n % per * ph, x0 = s < 0 ? -0.95 * half : 0.13 * half, wide = 0.82 * half, cut = cell(i, 1, own.length), spans = 6;
        for (let q = 0; q < spans; q++) { const l = x0 + wide * q / spans, r = x0 + wide * (q + 1) / spans, yl = swell(Math.abs(l) / half, s) + 0.0007, yr = swell(Math.abs(r) / half, s) + 0.0007; patch(b, sheet, [l, yl, z + ph * 0.93], [r - l, yr - yl, 0], [0, 0, -ph * 0.93], [q / spans, cut[1], (q + 1) / spans, cut[3]]); }
      });
    }
    // A ribbon, and a pencil in the gutter, because ink freezes.
    b.tube(p.paint(cloth('#8c2b2b', 'velvet')), [[0.004, 0.016, -bh + 0.02], [0.003, 0.0135, -bh * 0.5], [0.004, 0.017, -0.012], [0.006, 0.0165, 0.004], [0.008, 0.009, 0.0125], [0.009, -0.006, 0.0165], [0.01, -0.03, 0.017]], 0.0016, { segments: 5, smooth: 1 });
    b.place([0.012, 0.0235, -bh * 0.3], 8, () => { b.cylinder(dyed(p, 'gloss', '#2f5d46'), [0, 0, 0], [0, 0, -0.14], 0.0036, { segments: 6, bevel: 0 }); b.cylinder(p.paint(wood('#d9bd8c', 'pine')), [0, 0, 0], [0, 0, 0.014], 0.0036, { top: 0.0005, segments: 6, bevel: 0 }); });
  }, { pitch: tilt });
}

/** A wall telephone with a dial, a bell on top and a handset on its hook. `off`: the handset lies on whatever is below, or hangs by its cord. */
function telephone(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, red = str(p.item.color, '#a92319'), shell = dyed(p, 'gloss', red), black = dyed(p, 'plastic', '#17181a'), off = p.item.off === true, bw = w * 0.86, y0 = 0.02, y1 = h - 0.075;
  board(p, wood('#5c4030', 'walnut'), [-w / 2, 0, zw], [w / 2, y1 + 0.03, zw + 0.016], 0.005);
  // The case slopes forward to its foot; its paint has gone at the edge where the receiver is hung up blind.
  const side: readonly Vec2[] = [[0, y0], [d * 0.82, y0], [d * 0.86, y0 + 0.012], [d * 0.62, y1 - 0.02], [d * 0.55, y1], [0, y1]], z0 = zw + 0.016;
  b.place([-bw / 2, 0, z0], -90, () => outward(b, [0, 0, -bw], () => b.prism(shell, side.map(([u, y]) => [u, -y] as const), 0, bw, { bottom: true })));
  const slope = Math.atan2(d * 0.24, y1 - y0 - 0.032), mid: Vec3 = [0, (y0 + 0.012 + y1 - 0.02) / 2 - 0.012, z0 + d * 0.74 + 0.0005];
  b.place(mid, 0, () => {
    const dr = bw * 0.36; outward(b, [0, 0, 0], () => { b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[dr * 1.12, 0], [dr * 1.12, 0.004], [dr * 1.05, 0.007], [dr * 1.0, 0.004]], 44); });
    const card = words(p, 'paint', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ' ', ' '], ['#efece0', '#1b1c1e'], 4 / 3, { finish: 'gloss', columns: 4 }); outward(b, [0, 0, 0.0035], () => b.lathe(dyed(p, 'gloss', '#efece0'), [0, 0, 0], [[dr, 0], [0, 0]], 40));
    // Ten holes in a steel wheel over ten numbers; the finger stop at the lower right.
    const wheel: Vec2[] = many(40, (i) => [Math.cos(i / 40 * TAU) * dr * 0.96, Math.sin(i / 40 * TAU) * dr * 0.96]), holes = many(10, (i): Vec2 => { const a = (62 + i * 27.5) * Math.PI / 180; return [Math.cos(a) * dr * 0.71, -Math.sin(a) * dr * 0.71]; });
    holes.forEach(([x, z], i) => { front(b, card, [x, -z, 0.0042], dr * 0.24, dr * 0.24, cell(i, 4, 3)); });
    outward(b, [0, 0, 0.007], () => b.prism(dyed(p, 'brushedSteel', '#c4c6c6'), wheel, 0, 0.0018, { bake: false, holes: holes.map(([x, z]) => many(14, (i): Vec2 => [x + Math.cos(i / 14 * TAU) * dr * 0.145, z + Math.sin(i / 14 * TAU) * dr * 0.145])) }));
    outward(b, [0, 0, 0.0075], () => b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[dr * 0.42, 0], [dr * 0.4, 0.003], [dr * 0.36, 0.004]], 28)); const label = str(p.item.text, '3'); outward(b, [0, 0, 0.011], () => b.lathe(p.paint(paper('#f0ead8')), [0, 0, 0], [[dr * 0.37, 0], [0, 0]], 24)); front(b, words(p, 'ink', label, ['#f0ead8', '#27304a'], 1.5), [0, 0, 0.0116], dr * 0.44, dr * 0.3);
    b.tube(p.paint({ finish: 'chrome' }), [[dr * 1.04, -dr * 0.5, 0.004], [dr * 0.95, -dr * 0.46, 0.012], [dr * 0.6, -dr * 0.3, 0.012]], 0.0022, { segments: 6, smooth: 1 });
  }, { pitch: -slope * 180 / Math.PI });
  rubbed(p, { finish: 'blackMetal', color: '#2c2522' }, [-bw / 2 + 0.018, y1 + 0.0003, z0 + d * 0.4], [0.013, 0, 0], [0, 0, -0.012], { ground: red });
  // Two bells with a hammer between them.
  mirror((s) => { b.cylinder(p.paint(STEEL), [s * 0.036, y1, z0 + 0.035], [s * 0.036, y1 + 0.016, z0 + 0.035], 0.004, { segments: 8 }); b.lathe(p.paint(BRASS), [s * 0.036, y1 + 0.012, z0 + 0.035], [[0.031, 0], [0.032, 0.002], [0.03, 0.013], [0.021, 0.025], [0.008, 0.031], [0, 0.032]], 30); b.lathe(p.paint(BRASS), [s * 0.036, y1 + 0.043, z0 + 0.035], [[0.0055, 0], [0.0055, 0.003], [0, 0.005]], 8); });
  b.cylinder(p.paint(STEEL), [0, y1, z0 + 0.05], [0.002, y1 + 0.022, z0 + 0.05], 0.0016, { segments: 5 }); b.ellipsoid(p.paint(BRASS), [0.002, y1 + 0.024, z0 + 0.05], [0.0055, 0.0055, 0.0055], { segments: 10 });
  // The hook at the left side with the receiver in it.
  const hx = -bw / 2 - 0.006, hy = y1 - 0.045, hz = z0 + 0.045; b.tube(p.paint({ finish: 'chrome' }), [[-bw / 2 + 0.01, hy, hz], [hx - 0.022, hy + (off ? 0.018 : 0), hz]], 0.0045, { segments: 8 }); for (const e of [-1, 1]) b.tube(p.paint({ finish: 'chrome' }), [[hx - 0.018, hy + (off ? 0.018 : 0), hz], [hx - 0.03, hy + (off ? 0.02 : 0.004), hz + e * 0.016], [hx - 0.046, hy + (off ? 0.026 : 0.01), hz + e * 0.017]], 0.0035, { segments: 7, smooth: 2 });
  const handset = (): void => { limb(b, black, many(5, (i) => ({ at: [0, 0.085 - i * 0.0425, i % 4 ? i % 2 ? -0.006 : -0.01 : 0.004] as Vec3, wide: i % 2 ? 0.0125 : 0.0135, deep: 0.0123 })), { segments: 14 }); for (const s of [-1, 1]) b.place([0, s * 0.086, 0.002], 0, () => outward(b, [0, 0, 0], () => b.lathe(black, [0, 0, 0], [[0.012, -0.012], [0.02, 0], [0.027, 0.014], [0.028, 0.022], [0.024, 0.0245], [0, 0.0225]], 26)), { pitch: s * -12 }); };
  const end: Vec3 = off ? [hx - 0.05, -0.16, zw + 0.04] : [hx - 0.036, hy - 0.052, hz + 0.004]; b.place(end, off ? 60 : 100, handset, { roll: off ? 176 : 0 });
  const from: Vec3 = off ? [end[0], end[1] + 0.09, end[2] + 0.005] : [end[0], end[1] - 0.09, end[2] - 0.006], to: Vec3 = [-bw / 2 + 0.03, y0, z0 + 0.03], low = Math.min(from[1], to[1]) - (off ? 0.12 : 0.1);
  cord(p, [from, [from[0] - 0.004, (from[1] + low) / 2, from[2]], [(from[0] + to[0]) / 2, low, z0 + 0.03], [to[0] + 0.004, (to[1] + low) / 2, z0 + 0.03], to], 0.0028, { finish: 'cotton', color: '#3b2620' });
}

/** A brass gauge of two plates that slide over each other, screwed across a crack: a grid on one, a hair cross on the other. `moved` in millimetres; `text` is the date it was fixed. */
function crackGauge(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, brass = p.paint(BRASS), moved = num(p.item.moved, 1.5) / 1000, hh = h * 0.56, y = h / 2;
  b.box(brass, [-w / 2, y - hh / 2, z], [w * 0.2, y + hh / 2, z + 0.0028], { bevel: 0.0008 }); b.box(brass, [-w * 0.16 + moved, y - hh * 0.36, z + 0.0028], [w / 2 + moved, y + hh * 0.36, z + 0.0056], { bevel: 0.0008 });
  for (const [x, up] of [[-0.42, 1], [-0.42, -1]] as const) screw(p, [w * x, y + up * hh * 0.33, z + 0.0028], 0.0045); for (const up of [1, -1]) screw(p, [w * 0.43 + moved, y + up * hh * 0.24, z + 0.0056], 0.0045);
  // The window with its grid under glass.
  const gx = moved, gw = w * 0.26, gh = hh * 0.56, dark = dyed(p, 'gloss', '#a9271d'), line = dyed(p, 'blackMetal', '#33281a'); b.box(dyed(p, 'gloss', '#efe9d8'), [gx - gw / 2, y - gh / 2, z + 0.0056], [gx + gw / 2, y + gh / 2, z + 0.006], LOOSE); frame(p, BRASS, [gx, y, z + 0.0056], gw, gh, { wide: 0.0025, deep: 0.0022 });
  for (let i = 1; i < 10; i++) b.quad(line, [gx - gw / 2 + gw * i / 10 - 0.0001, y - gh / 2, z + 0.0062], [i === 5 ? 0.0005 : 0.0002, 0, 0], [0, gh, 0], { bake: false }); for (let i = 1; i < 6; i++) b.quad(line, [gx - gw / 2, y - gh / 2 + gh * i / 6 - 0.0001, z + 0.0062], [gw, 0, 0], [0, i === 3 ? 0.0005 : 0.0002, 0], { bake: false });
  b.quad(dark, [-0.0003, y - gh / 2, z + 0.0065], [0.0006, 0, 0], [0, gh, 0], { bake: false }); b.quad(dark, [gx - gw / 2, y + moved * 0.4 - 0.0003, z + 0.0065], [gw, 0, 0], [0, 0.0006, 0], { bake: false });
  front(b, words(p, 'engraved', texts(p.item.text, ['mm']), ['#efe9d8', '#2b2115'], 1.7, { finish: 'gloss' }), [-w * 0.3, y, z + 0.003], w * 0.16, w * 0.094);
}

/** A pike on a board, varnished brown, with the label that was enough to found a company. Its nose and its tail are longer than the board. */
function stuffedPike(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, oak = wood(str(p.item.color, '#4e3423'), 'walnut'), k = w * 0.98, y = h * 0.58, z = zw + 0.026 + 0.054 * k, back = '#4d3517', belly = '#c3a873', half = w * 0.37;
  board(p, oak, [-half, 0.02, zw], [half, h - 0.02, zw + 0.016], 0.005); board(p, oak, [-half + 0.022, 0.042, zw + 0.016], [half - 0.022, h - 0.042, zw + 0.026], 0.006);
  // From the bill to the root of the tail: x, height of the back and of the belly, half its thickness.
  const body: readonly (readonly [number, number, number, number])[] = [[-0.5, 0.012, -0.006, 0.008], [-0.47, 0.016, -0.012, 0.016], [-0.4, 0.024, -0.022, 0.026], [-0.33, 0.046, -0.04, 0.038], [-0.24, 0.064, -0.056, 0.048], [-0.08, 0.07, -0.068, 0.054], [0.1, 0.066, -0.066, 0.05], [0.22, 0.056, -0.054, 0.04], [0.33, 0.034, -0.032, 0.024], [0.4, 0.026, -0.024, 0.015], [0.43, 0.028, -0.026, 0.009]];
  const at = (v: number): readonly [number, number, number, number] => { const q = v * (body.length - 1), i = Math.min(body.length - 2, Math.floor(q)), t = q - i, m = (t * t * (3 - 2 * t)); return body[i]!.map((c, j) => c + (body[i + 1]![j]! - c) * (j === 0 ? t : m)) as unknown as readonly [number, number, number, number]; }, skin = (u: number, v: number, off = 0): Vec3 => { const [x, up, down, thick] = at(v), a = u * TAU, s = Math.sin(a), c = Math.cos(a), mid = (up + down) / 2; return [x * k, y + (mid + s * ((up - down) / 2 + off)) * k + 0.01 * Math.sin(v * 3), z + c * (thick * k + off)]; };
  // Three bands of colour from the back over the flank to the belly.
  const bands = [[back, 0.12, 0.38], [blend(back, belly, 0.2), 0.05, 0.12], [blend(back, belly, 0.42), -0.02, 0.05], [blend(back, belly, 0.7), -0.06, -0.02], [blend(back, belly, 0.35), 0.38, 0.54], [belly, 0.54, 0.94]] as const; for (const [color, u0, u1] of bands) b.grid(p.paint({ finish: 'gloss', color }), 10, 40, (u, v) => skin(u0 + (u1 - u0) * (1 - u), v));
  // Pale spots in uneven rows, long as beans, that lie on the skin.
  const spot = dyed(p, 'gloss', '#a98d57'); for (let i = 0; i < 130; i++) { const v = 0.27 + 0.62 * p.random(), u = -0.06 + 0.044 * (i % 5) + jitter(p, 0.012), s = between(p, 0.004, 0.0085); b.polygon(spot, many(12, (q) => skin(u + Math.sin(q / 12 * TAU) * s * 1.5, v + Math.cos(q / 12 * TAU) * s, 0.0007)), { bake: false }); }
  // The mouth, with its teeth, a glass eye and the gill cover.
  b.tube(dyed(p, 'gloss', '#3a2c22'), [0, 0.09, 0.17, 0.235].map((v, i) => { const q = skin(0.0 - i * 0.012, v, 0.001); return q; }), 0.0016, { segments: 5, smooth: 2 }); for (let i = 1; i < 9; i++) { const q = skin(-0.004 - i * 0.003, i * 0.024, 0.0014); b.cylinder(dyed(p, 'gloss', '#efe8d2'), q, [q[0], q[1] - 0.006, q[2] + 0.001], 0.0011, { top: 0.0002, segments: 4, bevel: 0 }); }
  const eye = skin(0.085, 0.235, 0.0004); b.ellipsoid(dyed(p, 'gloss', '#caa02c'), eye, [0.0085, 0.0085, 0.004], { segments: 14 }); b.ellipsoid(dyed(p, 'gloss', '#0f0e0d'), [eye[0], eye[1], eye[2] + 0.002], [0.0048, 0.0048, 0.0032], { segments: 12 });
  b.tube(dyed(p, 'gloss', '#2e2213'), [0.19, 0.12, 0.03, -0.06, -0.12].map((u, i) => skin(u, 0.33 + 0.03 * Math.sin(i / 4 * Math.PI), 0.001)), 0.0018, { segments: 5, smooth: 2 });
  // Fins, dry as paper, that open like fans from their roots; the tail is one with a notch.
  const web = dyed(p, 'gloss', '#7d5f33'), ray = dyed(p, 'gloss', '#523a1d'), fin = (root: Vec2, along: Vec2, out: Vec2, rays: number, forward = 0, notch = 0): void => {
    const to = (t: number, s: number): Vec3 => { const long = s * (notch ? 1 - notch * Math.pow(Math.sin(t * Math.PI), 1.5) : Math.pow(Math.sin((0.1 + t * 0.8) * Math.PI), 0.55)), wide = t + (t - 0.5) * s * (notch ? 3.4 : 0.5), side = forward ? 0.045 : 0; return [(root[0] + along[0] * wide + out[0] * long) * k, y + (root[1] + along[1] * wide + out[1] * long) * k, z + (side + forward * s + 0.003 * s * Math.sin(t * 9)) * k]; };
    for (const f of [0, 1]) b.grid(web, rays * 3, 5, (u, v) => { const q = to(f ? 1 - u : u, v); return [q[0], q[1], q[2] + (f ? -0.0007 : 0.0007)]; }, { shade: (_, v) => 0.7 + 0.3 * v }); for (let i = 0; i <= rays; i++) b.tube(ray, [0, 0.5, 0.985].map((s) => to(i / rays, s)), 0.0013, { segments: 5, taper: (t) => 1 - 0.7 * t });
  };
  fin([0.17, 0.054], [0.14, -0.02], [0.05, 0.072], 11); fin([0.33, -0.03], [-0.12, -0.02], [0.05, -0.062], 10); fin([0.0, -0.056], [0.045, 0], [0.045, -0.05], 7, 0.012); fin([-0.3, -0.024], [0.03, -0.022], [0.085, -0.03], 7, 0.02); fin([0.425, -0.026], [0, 0.054], [0.085, 0.002], 15, 0, 0.42);
  const label = texts(p.item.text, ['Fish, large']).join('\n'), lw = 0.15, lx = -w * 0.13; b.box(p.paint(paper('#e8dcbb')), [lx - lw / 2, 0.052, zw + 0.026], [lx + lw / 2, 0.052 + lw * 0.34, zw + 0.0268], LOOSE); front(b, words(p, 'type+aged', label, ['#e8dcbb', '#26221f'], 3), [lx, 0.052 + lw * 0.17, zw + 0.0271], lw * 0.84, lw * 0.28); for (const s of [-1, 1]) screw(p, [lx + s * lw * 0.46, 0.052 + lw * 0.17, zw + 0.027], 0.0022);
}

/** The first box of a studio that makes boxes: paper all round, without a seam or a flap that anybody could find, and in front of it a folded card. `text` is on the card. */
function lockedBox(p: Piece): void {
  const { b, w, h, d } = p, color = str(p.item.color, '#8397a3'), z = d / 2 - 0.05, pale = blend(color, '#ffffff', 0.07), card = '#f1ecdd';
  b.box(p.paint(paper(color)), [-w / 2, 0, -d / 2], [w / 2, h, z], { bevel: 0.0035 });
  // Where fingers have looked for the beginning, the blue has gone: along two edges, at a corner, and in the middle of the front.
  for (const [x, y, wide, tall] of [[w * 0.31, h * 0.86, 0.02, 0.0025], [-w * 0.42, h * 0.2, 0.005, 0.01], [w * 0.1, h * 0.55, 0.013, 0.008]] as const) rubbed(p, paper(pale), [x, y, z], [wide, 0, 0], [0, tall, 0], { ground: color });
  for (const x of [-w * 0.2, w * 0.36]) rubbed(p, paper(pale), [x, h, z - 0.012], [0.02, 0, 0], [0, 0, -0.005], { ground: color });
  b.place([-w * 0.12, 0, d / 2 - 0.012], -6, () => { for (const s of [0, 180]) b.place([0, 0, 0], s, () => b.place([0, 0, 0.011], 0, () => { b.box(p.paint(paper(card)), [-0.042, 0, -0.0005], [0.042, 0.042, 0], LOOSE); if (!s) front(b, words(p, 'ink', texts(p.item.text, ['Please do', 'not shake']).join('\n'), [card, '#2d3550'], 2), [0, 0.021, 0.0004], 0.072, 0.036); }, { pitch: -14 })); });
}

/** A round sticker where somebody stuck it. `text`: two lines at most. */
function sticker(p: Piece): void {
  const { b, w, h, d } = p, z = -d / 2, r = Math.min(w, h) / 2, y = h / 2, white = str(p.item.color, '#f0eee6');
  // One edge has come away and picked up the dust of the street.
  const lift = (u: number, k: number): number => 0.0005 + 0.009 * Math.pow(Math.max(0, Math.cos((u - 0.885) * TAU)), 14) * Math.pow(Math.max(0, (k - 0.72) / 0.28), 2), at = (u: number, k: number, up = 0): Vec3 => [Math.cos(u * TAU) * r * k, y + Math.sin(u * TAU) * r * k, z + lift(u, k) + up], face = p.paint(paper(white));
  b.grid(face, 56, 8, (u, v) => at(1 - u, Math.max(0.001, Math.pow(v, 0.6))), { closed: true, shade: (u, v) => 1 - Math.min(0.35, (lift(1 - u, Math.pow(v, 0.6)) - 0.0005) * 30) }); b.grid(p.paint(paper(blend(white, '#6d6557', 0.6))), 56, 1, (u, v) => at(u, 0.72 + v * 0.28, -0.0004), { closed: true });
  front(b, words(p, 'paint', texts(p.item.text, ['Lot', '214']).join('\n'), [white, str(p.item.ink, '#1f2023')], 1.3), [0, y, z + 0.0009], r * 1.25, r * 0.96);
  const ring = p.paint(paper(str(p.item.ink, '#1f2023'))); b.grid(ring, 56, 1, (u, v) => [Math.cos(u * TAU) * r * (0.9 - v * 0.035), y + Math.sin(u * TAU) * r * (0.9 - v * 0.035), z + lift(u, 0.9 - v * 0.035) + 0.0007], { closed: true });
}

/** The movement of a tower clock taken apart on green baize, in rows as one lays out what has to go back together: sixty-one parts, or as many small ones less as `lost` says. */
function movement(p: Piece): void {
  const { b, w, h, d } = p, baize = dyed(p, 'wool', str(p.item.color, '#2f5a41')), brass = p.paint(BRASS), dull = dyed(p, 'brass', '#a98a45'), steel = p.paint(STEEL), up = 0.003, lost = num(p.item.lost, 0);
  b.box(baize, [-w / 2, 0, -d / 2], [w / 2, up, d / 2], { bevel: 0.001 });
  const at = (x: number, z: number): Vec3 => [x * w / 2, up, z * d / 2], ring = (r: number, n: number, from = 0): Vec2[] => many(n, (i): Vec2 => { const a = from + i / n * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; });
  // Two plates with the holes in which everything turns, and the four pillars that hold them apart: six.
  for (const [k, x] of [[0, -0.8], [1, -0.42]] as const) b.place(at(x, -0.4), 2 - k * 5, () => { b.prism(k ? dull : brass, [[-0.075, -0.1], [0.075, -0.1], [0.075, 0.1], [-0.075, 0.1]], 0, 0.005, { holes: ([[0, -0.065, 0.011], [0.035, -0.015, 0.008], [-0.03, 0.02, 0.013], [0.02, 0.065, 0.009]] as const).map(([hx, hz, r]) => ring(r, 14).map(([u, v]): Vec2 => [u + hx, v + hz])) }); });
  for (let i = 0; i < 4; i++) b.place(at(-0.9 + i * 0.13, 0.3), jitter(p, 7), () => { b.cylinder(brass, [0, 0.008, -0.05], [0, 0.008, 0.05], 0.006, { segments: 12 }); for (const z of [-0.05, 0.05]) b.cylinder(brass, [0, 0.008, z - 0.004], [0, 0.008, z + 0.004], 0.008, { segments: 12 }); });
  // Seven wheels, the great one first, each with its spokes, and before each the arbor it sits on, with its pinion: fourteen.
  let x = -0.2;
  [0.05, 0.04, 0.034, 0.028, 0.023, 0.019, 0.015].forEach((r, i) => {
    x += r / (w / 2) + 0.006; const teeth = Math.round(r * 1100), root = r * 0.93, spokes = i < 5 ? 5 : 0;
    b.place(at(x, i % 2 ? -0.28 : -0.46), p.random() * 360, () => { b.prism(i % 3 ? brass : dull, many(teeth * 4, (k): Vec2 => { const a = k / (teeth * 4) * TAU, q = k % 4 < 2 ? r : root; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0, 0.004, { holes: many(spokes, (s) => { const a0 = (s + 0.09) / spokes * TAU, a1 = (s + 0.91) / spokes * TAU, arc = (q: number, from: number, to: number): Vec2[] => many(6, (k): Vec2 => { const a = from + (to - from) * k / 5; return [Math.cos(a) * q, Math.sin(a) * q]; }); return [...arc(r * 0.78, a0, a1), ...arc(r * 0.3, a1 - 0.12, a0 + 0.12)]; }) }); b.cylinder(steel, [0, 0.004, 0], [0, 0.009, 0], r * 0.13 + 0.002, { segments: 10 }); });
    b.place(at(x, 0.12), 90 + jitter(p, 9), () => { const long = 0.05 + r * 0.6; b.cylinder(steel, [-long / 2, 0.007, 0], [long / 2, 0.007, 0], 0.0025, { segments: 8 }); b.cylinder(steel, [-0.012, 0.007, 0], [0.012, 0.007, 0], 0.0065, { segments: 8 }); });
    x += r / (w / 2) + 0.006;
  });
  // The pendulum in two, the pallets, the spring, the key and the two hands: seven.
  b.place(at(-0.24, 0.72), 90, () => { b.cylinder(steel, [0, 0.006, -0.17], [0, 0.006, 0.08], 0.003, { segments: 8 }); }); b.lathe(brass, at(0.02, 0.72), [[0.028, 0], [0.034, 0.006], [0.028, 0.012], [0, 0.0145]], 28);
  b.place(at(0.19, 0.7), 8, () => b.prism(steel, [[-0.03, 0.012], [-0.024, -0.002], [0, -0.014], [0.024, -0.002], [0.03, 0.012], [0.018, 0.004], [0, -0.004], [-0.018, 0.004]], 0, 0.006));
  b.place(at(0.34, 0.7), 0, () => b.tube(steel, many(60, (i): Vec3 => { const a = i / 60 * TAU * 4, r = 0.006 + i / 60 * 0.02; return [Math.cos(a) * r, 0.004, Math.sin(a) * r]; }), 0.0012, { segments: 4 }));
  b.place(at(0.48, 0.7), 24, () => { b.cylinder(steel, [0, 0.006, -0.03], [0, 0.006, 0.02], 0.004, { segments: 8 }); b.prism(steel, [...ring(0.014, 14)], 0.002, 0.007); });
  for (const [k, long] of [[0, 0.11], [1, 0.075]] as const) b.place(at(0.62 + k * 0.09, 0.66), jitter(p, 5), () => b.prism(dyed(p, 'gloss', '#1c1d20'), [[-0.004, 0.02], [0.004, 0.02], [0.006, -long * 0.5], [0, -long], [-0.006, -long * 0.5]], 0, 0.0016));
  // Screws, pins and washers in a square, so that a missing one is seen: thirty-four.
  for (let i = 0; i < 34 - Math.min(34, Math.max(0, lost)); i++) { const c = at(0.78 + (i % 6) * 0.036, 0.02 + Math.floor(i / 6) * 0.15), kind = i % 6; if (kind < 3) screw(p, [c[0], c[1] + 0.0022, c[2]], 0.0036); else if (kind < 5) b.cylinder(steel, [c[0], c[1] + 0.0016, c[2] - 0.006], [c[0], c[1] + 0.0016, c[2] + 0.006], 0.0015, { segments: 6 }); else b.prism(brass, ring(0.0055, 12), c[1], c[1] + 0.0012, { holes: [ring(0.0022, 8)] }); }
  // And the loupe that is needed for all of it.
  b.place(at(0.9, -0.62), 0, () => { b.lathe(dyed(p, 'gloss', '#1c1d20'), [0, 0, 0], [[0.02, 0], [0.018, 0.012], [0.013, h * 0.6], [0.0135, h - up]], 20); b.lathe(p.paint({ finish: 'chrome' }), [0, 0, 0], [[0.0128, h * 0.6], [0, h * 0.6 + 0.001]], 16); });
}

export const kinds = { 'apple-rows': appleRows, movement, 'fruit-bowl-cards': bookingBowl, 'line-book': lineBook, telephone, 'crack-gauge': crackGauge, 'stuffed-pike': stuffedPike, 'locked-box': lockedBox, sticker };
