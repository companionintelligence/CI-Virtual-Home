import type { Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { lightnessOf } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { ALLOY, BLACK, LOOSE, RUBBER, STEEL, bar, pick } from '../o/common';
import { GLASS, GRAY, block, cord, dot, facing, knob, lit, patch, plastic, shell, smallDevice, strap, told, under, winding } from './gadgets2';
import { camera, glasses, timer } from './gadgets3';

const SCREEN = plastic('#262b33', 'gloss'), INKY = plastic('#26282b', 'rubber');

/** A sheet of dark glass let into a thin frame with a hair's gap around it, face up on y = 0; `border` lies around its display. */
function slate(p: Piece, w: number, d: number, r: number, h: number, frame: Surface, border: number): void {
  shell(p, frame, [0, 0], w, d, r, [[0.002, 0], [0, 0.0018], [0, h - 0.0018], [0.0006, h - 0.0004], [0.0016, h - 0.0003], [0.0018, h - 0.0014]], { corners: 4, lid: null });
  shell(p, GLASS, [0, 0], w - 0.0042, d - 0.0042, r - 0.0021, [[0, h - 0.0014], [0, h - 0.0004], [0.0008, h]], { corners: 4 });
  patch(p, SCREEN, [0, h + 0.0004, 0], w - 2 * border, d - 2 * border, r - border + 0.001);
}

function phone(p: Piece): void {
  const { b } = p, frame = plastic(pick(p.random, ['#8d9196', '#5a5f66', '#b0a08b', '#6d7d8c']), 'aluminium');
  b.place([0, 0.0012, 0], 0, () => {
    slate(p, 0.073, 0.149, 0.0125, 0.0066, frame, 0.0042);
    dot(p, plastic('#0a0b10', 'gloss'), [0, 0.0075, -0.0665], 0.0026, 8); dot(p, plastic('#46546a', 'gloss'), [0, 0.0079, -0.0665], 0.0011, 5);
    shell(p, GLASS, [0.012, -0.05], 0.036, 0.036, 0.009, [[0.001, -0.0017], [0, -0.0008], [0, 0.0004]], { lid: null });
    for (const [x, z, long] of [[0.0365, -0.03, 0.013], [-0.0365, -0.04, 0.01], [-0.0365, -0.024, 0.01]] as const) block(p, frame, [x - 0.0007, 0.0021, z - long / 2], [x + 0.0007, 0.0046, z + long / 2]);
  }, { pitch: 0.96 });
}

function stylus(p: Piece): void {
  const { b } = p, white = p.paint(plastic('#e9e7e1', 'gloss')), y = 0.0113;
  slate(p, 0.245, 0.172, 0.011, 0.0066, ALLOY, 0.0085);
  dot(p, plastic('#46546a', 'gloss'), [0, 0.0072, -0.0815], 0.0013, 5);
  b.along([0.03, y, 0.0875], [0.1265, y, -0.0335], (long) => {
    b.lathe(p.paint(GRAY), [0, 0, 0], [[0.0007, 0], [0.0013, 0.0045]], 8); b.lathe(white, [0, 0, 0], [[0.0013, 0.0045], [0.0042, 0.0175], [0.0043, long - 0.006], [0.003, long - 0.0008], [0, long]], 12, 30);
    b.lathe(p.paint(STEEL), [0, 0, 0], [[0.00455, long - 0.024], [0.00455, long - 0.02]], 12);
  });
}

function onStand(p: Piece): void {
  const { b } = p, wood = plastic('#c08f58', 'oak');
  facing(p, [0, 0.097, -0.012], () => {
    const arc = (s: number): Vec2[] => [0, 1, 2, 3, 4].map((i): Vec2 => { const a = (s > 0 ? i : 4 - i) / 8 * Math.PI; return [s * (0.055 + Math.cos(a) * 0.05), -0.045 - Math.sin(a) * 0.05]; });
    b.prism(p.paint(wood), [[0.105, 0.097], ...arc(1), ...arc(-1), [-0.105, 0.097]], 0, 0.01, { bake: false, bottom: true });
    b.place([0, 0.0102, 0.002], 0, () => { const back = plastic('#5a5f66', 'aluminium'); slate(p, 0.232, 0.162, 0.01, 0.0066, back, 0.0085); under(p, back, [0, 0, 0], 0.228, 0.158, 0.008); });
  }, { pitch: 70 });
  block(p, wood, [-0.115, 0, 0.012], [0.115, 0.0125, 0.052], 0.002); block(p, wood, [-0.115, 0.0103, 0.0425], [0.115, 0.025, 0.052], 0.002);
  bar(b, p.paint(wood), [0, 0.15, -0.034], [0, 0.0015, -0.082], 0.05, 0.008);
}

function reader(p: Piece): void {
  const { b } = p, cloth = plastic('#3f608a', 'linen'), lining = plastic('#7f8387', 'velvet');
  const cover = (x: number): void => { shell(p, cloth, [x, 0], 0.122, 0.174, 0.006, [[0.001, 0], [0, 0.001], [0, 0.0025], [0.001, 0.0034]], { corners: 2 }); patch(p, lining, [x, 0.0038, 0], 0.112, 0.164, 0.004); };
  cover(0.068);
  b.place([-0.007, 0.0065, 0], 0, () => { cover(-0.061); shell(p, lining, [-0.061, 0.038], 0.112, 0.088, 0.003, [[0, 0.0038], [0.0006, 0.0052]], { corners: 1 }); }, { roll: 3 });
  b.grid(p.paint(cloth), 4 / b.quality, 1, (u, v) => [-0.0085 + u * 0.017, 0.0034 + 0.0058 * Math.sin(Math.PI * (0.22 + 0.74 * (1 - u))), (0.5 - v) * 0.174]);
  shell(p, plastic('#303236'), [0.069, 0], 0.112, 0.16, 0.008, [[0.002, 0.0038], [0, 0.006], [0, 0.0098], [0.0015, 0.0118], [0.0075, 0.012]], { corners: 3 });
  b.quad(p.paint(plastic('#6b6c6b')), [0.0225, 0.0124, 0.0565], [0.093, 0, 0], [0, 0, -0.127], LOOSE); b.quad(p.paint(plastic('#c4c3bc', 'paper')), [0.0235, 0.0128, 0.0555], [0.091, 0, 0], [0, 0, -0.125], LOOSE);
}

function foamCase(p: Piece): void {
  const { b } = p, foam = plastic('#d2702c', 'rubber');
  shell(p, foam, [0, 0.0165], 0.25, 0.146, 0.034, [[0.009, 0], [0.001, 0.006], [0, 0.0125], [0.001, 0.0195], [0.007, 0.026], [0.0125, 0.0268], [0.017, 0.0248], [0.0185, 0.02]], { corners: 4, lid: GLASS });
  patch(p, SCREEN, [0, 0.0205, 0.0165], 0.2, 0.097, 0.005);
  b.tube(p.paint(foam), [[-0.07, 0.0135, -0.048], [-0.064, 0.0135, -0.069], [-0.044, 0.0135, -0.0805], [0, 0.0135, -0.081], [0.044, 0.0135, -0.0805], [0.064, 0.0135, -0.069], [0.07, 0.0135, -0.048]], 0.0105, { segments: 8, smooth: 2, caps: false });
}

function rugged(p: Piece): void {
  const x = -0.013, web = plastic('#6d7174', 'canvas');
  shell(p, INKY, [x, 0], 0.224, 0.17, 0.024, [[0.005, 0], [0, 0.005], [0, 0.0135], [0.004, 0.018], [0.0135, 0.019], [0.0155, 0.0155]], { lid: GLASS });
  patch(p, SCREEN, [x, 0.016, 0], 0.181, 0.127, 0.003);
  for (const s of [-1, 1]) for (const t of [-1, 1]) shell(p, INKY, [x + s * 0.0925, t * 0.0655], 0.044, 0.044, 0.016, [[0.001, 0.003], [0, 0.0185], [0.004, 0.0225]], { corners: 2 });
  strap(p, web, [[0.094, 0.011, -0.058], [0.108, 0.011, -0.053], [0.122, 0.011, -0.03], [0.126, 0.011, 0], [0.122, 0.011, 0.03], [0.108, 0.011, 0.053], [0.094, 0.011, 0.058]], 0.017, 0.003, { spans: 2 });
}

function calculator(p: Piece): void {
  const { b } = p;
  b.place([0, 0.0022, 0], 0, () => {
    shell(p, plastic('#bfc2c0'), [0, 0], 0.084, 0.144, 0.009, [[0.003, 0], [0, 0.003], [0, 0.0085], [0.0022, 0.0112]]);
    patch(p, plastic('#96999a'), [0, 0.0116, -0.0475], 0.074, 0.034, 0.004); patch(p, GLASS, [0, 0.012, -0.0425], 0.069, 0.0205, 0.0025); patch(p, plastic('#3a3f3a', 'gloss'), [0, 0.0124, -0.0425], 0.061, 0.0145, 0.001);
    b.quad(p.paint(plastic('#3b2a2c', 'gloss')), [0.0035, 0.012, -0.0565], [0.03, 0, 0], [0, 0, -0.0055], LOOSE);
    for (let i = 0; i < 20; i++) { const row = i >> 2, column = i & 3; knob(p, plastic(i === 19 ? '#cf6a28' : row === 0 || column === 3 ? '#83898d' : '#e5e2da'), [(column - 1.5) * 0.0186, 0.0112, -0.0165 + row * 0.0187], 0.0069, 0.0031, 9); }
  }, { pitch: 1.7 });
}

/** The band and both cups of headphones laid down: the cups stand on their rims, the band rests on the table behind them. */
function headphones(p: Piece): void {
  const { b, item } = p, skin = p.own('plastic', '#232427'), pale = item.color !== undefined && lightnessOf(item.color) > 0.85, soft = plastic(pale ? '#aca79d' : '#2d2d2f', 'leather'), hard = p.paint(skin), z = 0.055, n = b.segments(10, 6);
  for (const s of [-1, 1]) {
    b.place([s * 0.056, 0.04, z], 0, () => {
      b.lathe(p.paint(plastic('#55585c', 'canvas')), [0, 0, 0], [[0, 0.0072], [0.0215, 0.0072]], 16);
      b.lathe(p.paint(soft), [0, 0, 0], [[0.02, 0.008], [0.0285, 0], [0.0395, 0.0085], [0.0345, 0.0195]], 16, 85);
      b.lathe(hard, [0, 0, 0], [[0.035, 0.0185], [0.0355, 0.0285], [0.028, 0.037], [0, 0.0395]], 16, 60);
    }, { roll: -s * 90 });
    strap(p, STEEL, [[s * 0.0866, 0.0298, z - 0.063], [s * 0.0925, 0.0345, z - 0.036], [s * 0.0966, 0.0388, z - 0.004]], 0.0095, 0.0022, { spans: 1 });
    b.place([s * 0.0948, 0.04, z], 0, () => knob(p, STEEL, [0, 0, 0], 0.0088, 0.0042, 7), { roll: -s * 90 });
  }
  // Around the band, from its lower edge over its outer face and back along the padding: [out in mm, up as a share of half its width].
  const around = (k: number, v: number): Vec3 => { const a = Math.PI * v, q = Math.pow(Math.sin(a), 0.6), [out, up] = ([[0, -1], [3.5, -0.6], [3.5, 0.6], [0, 1], [-9.5, 0.6], [-9.5, -0.6]] as const)[k % 6]!, r = 0.0875 + out * 1e-3 * (0.4 + 0.6 * q); return [-r * Math.cos(a), 0.0301 - 0.0144 * Math.sin(a) + up * (0.0075 + 0.007 * q), z - 0.06 - r * Math.sin(a)]; };
  for (const [from, surface] of [[0, skin], [3, soft]] as const) b.grid(p.paint(surface), 3 / b.quality, n / b.quality, (u, v) => around(from + Math.round(u * 3), v));
  for (const v of [0, 1]) b.polygon(hard, [0, 1, 2, 3, 4, 5].map((k) => around(v ? k : 5 - k, v)), LOOSE);
  cord(p, pale ? plastic('#c9c5bb') : BLACK, [[-0.079, 0.0135, 0.0765], [-0.078, 0.004, 0.0865], [-0.05, 0.0013, 0.0915], [0.016, 0.0013, 0.0625], [0.036, 0.0013, 0.016], [0.006, 0.0013, -0.018], [-0.03, 0.0013, 0.004], [-0.024, 0.0013, 0.044], [0.004, 0.0036, 0.068], [0.03, 0.0013, 0.082]], 0.0013, 2 / b.quality);
  if (b.quality > 0.7) b.along([0.028, 0.0034, 0.0815], [0.062, 0.0034, 0.088], () => b.lathe(hard, [0, 0, 0], [[0.0034, 0], [0.0034, 0.018], [0.0016, 0.019], [0.0016, 0.032]], 5));
}

function backupDisk(p: Piece): void {
  const { b } = p;
  b.place([-0.054, 0, 0.004], 6, () => {
    shell(p, plastic('#1f2023'), [0, 0], 0.078, 0.112, 0.01, [[0.003, 0], [0, 0.0026], [0, 0.0072], [0.0011, 0.0078], [0.0011, 0.0084], [0, 0.009], [0, 0.012], [0.003, 0.0145]], { corners: 4 });
    patch(p, plastic('#2c2e32', 'rubber'), [0, 0.0149, 0], 0.066, 0.1, 0.006); lit(p, [0.0245, 0.0154, 0.0425]);
    block(p, BLACK, [-0.02, 0.004, -0.066], [-0.006, 0.0115, -0.054], 0.0015);
  });
  cord(p, plastic('#28292c', 'rubber'), [[-0.0736, 0.0077, -0.0585], [-0.071, 0.006, -0.0645], [-0.055, 0.0025, -0.0655], [-0.02, 0.0018, -0.057], ...winding([0.048, -0.004], 0.047, 0.36, -1.42, 0.0018, 0.004, 0.86)], 0.0019, 2 / b.quality);
  b.place([0.034, 0.0045, 0.045], -62, () => { block(p, BLACK, [-0.0065, -0.004, -0.02], [0.0065, 0.004, 0.004], 0.0014); block(p, STEEL, [-0.0058, -0.0022, 0.004], [0.0058, 0.0022, 0.016]); });
}

/** Half of a controller's outline, from the middle of its back around a grip to the middle of its front. The points `k` and `15 - k` lie across from each other. */
const PAD: readonly Vec2[] = [[0, -0.041], [0.022, -0.043], [0.042, -0.0445], [0.06, -0.041], [0.0715, -0.027], [0.0765, -0.006], [0.0785, 0.018], [0.0765, 0.039], [0.0605, 0.052], [0.053, 0.045], [0.0488, 0.036], [0.0445, 0.027], [0.0375, 0.0185], [0.027, 0.014], [0.014, 0.0125], [0, 0.0122]];
function gameController(p: Piece): void {
  const { b } = p, skin = plastic('#222326', 'rubber'), dark = plastic('#141517');
  const ring = Array.from({ length: 30 }, (_, i): Vec2 => (i < 16 ? [i, 1] : [30 - i, -1])).filter(([k]) => b.quality > 0.7 || k % 2 === (k < 8 ? 0 : 1)), n = ring.length;
  // Its section from below around the edge to the ridge along its middle: [share of the way out, share of half its height]; the belly hangs lower between the grips.
  const rows: readonly Vec2[] = [[0.62, -1], [0.92, -0.62], [1, 0], [0.94, 0.62], [0.76, 0.94], [0, 1]];
  b.grid(p.paint(skin), n / b.quality, 5 / b.quality, (u, v) => { const [k, s] = ring[(n - Math.round(u * n)) % n]!, [x, z] = PAD[k]!, [ox, oz] = PAD[15 - k]!, [out, rise] = rows[Math.round(v * 5)]!, t = (1 + out) / 2, at = oz + (z - oz) * t, wide = ox + (x - ox) * t; return [s * wide, Math.max(0.001, 0.0225 - 0.16 * at + rise * 0.0142 - (rise < -0.9 ? Math.min(0.0085, Math.max(0, 0.019 - wide * 0.4)) : 0)), at]; }, { closed: true });
  for (const s of [-1, 1]) { block(p, skin, [s * 0.0445 - 0.0155, 0.0235, -0.0495], [s * 0.0445 + 0.0155, 0.0368, -0.036], 0.003); b.place([s * 0.0465, 0, 0], 0, () => b.prism(p.paint(dark), [[0.0265, -0.034], [0.0265, -0.0475], [0.0185, -0.0525], [0.0105, -0.0545], [0.0035, -0.0525], [0.0004, -0.0485], [0.002, -0.044], [0.012, -0.04]], -0.0105, 0.0105, { bake: false, bottom: true }), { roll: 90 }); }
  b.place([0, 0.0368, 0], 0, () => {
    for (const [x, z] of [[-0.044, -0.02], [0.023, 0.0005]] as const) {
      dot(p, plastic('#0d0e10'), [x, 0.0005, z], 0.0118, 10);
      b.lathe(p.paint(dark), [x, 0, z], [[0.0046, 0], [0.0077, 0.0074]], 6); b.lathe(p.paint(RUBBER), [x, 0, z], [[0.0078, 0.0072], [0.0092, 0.0088], [0.0088, 0.0112], [0, 0.0098]], Math.max(10, 8 / b.quality), 30);
    }
    dot(p, plastic('#17181a'), [-0.022, 0.0005, 0.0005], 0.0125, 10);
    b.place([-0.022, 0, 0.0005], 0, () => { const a = 0.0035, c = 0.0105; b.prism(p.paint(plastic('#3d4044')), [[-a, -c], [a, -c], [a, -a], [c, -a], [c, a], [a, a], [a, c], [-a, c], [-a, a], [-c, a], [-c, -a], [-a, -a]], -0.001, 0.0036, LOOSE); });
    for (const [x, z, color] of [[0, -1, '#cda23a'], [1, 0, '#b4473c'], [0, 1, '#4d9461'], [-1, 0, '#4672a6']] as const) knob(p, plastic(color, 'gloss'), [0.044 + x * 0.0105, -0.0008, -0.02 + z * 0.0105], 0.0051, 0.0044, 7);
    for (const s of [-1, 1]) dot(p, GRAY, [s * 0.0105, 0.0006, -0.021], 0.0027, 6);
  }, { pitch: 9.1 });
}

export const gadgets: PieceSet = {
  glasses: { size: [0.17, 0.05, 0.14], mount: 'top', build: glasses },
  phone: { size: [0.076, 0.009, 0.16], mount: 'top', build: phone },
  tablet: { size: [0.26, 0.2, 0.18], mount: 'top', build: told(stylus, onStand, reader, foamCase, rugged) },
  'pocket-calculator': { size: [0.09, 0.018, 0.15], mount: 'top', build: calculator },
  headphones: { size: [0.2, 0.08, 0.19], mount: 'top', build: headphones },
  'backup-disk': { size: [0.2, 0.02, 0.13], mount: 'top', build: backupDisk },
  'game-controller': { size: [0.16, 0.06, 0.11], mount: 'top', build: gameController },
  camera: { size: [0.13, 0.08, 0.08], mount: 'top', build: camera },
  timer: { size: [0.12, 0.14, 0.1], mount: 'top', build: timer },
  'small-device': { size: [0.26, 0.2, 0.18], mount: 'top', build: smallDevice },
};
