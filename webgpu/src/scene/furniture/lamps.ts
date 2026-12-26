import type { Brush, Surface, Vec2, Vec3 } from '../geometry/MeshBuilder';
import { blend, lightnessOf, woodFinish } from '../house/surfaces';
import type { Piece, PieceSet } from './kit';
import { bulb, candle, clothShade, finial, hanging, shadeColor, taper } from './parts/b/lampParts';
import { ceilingFan } from './parts/b/fittings';
import { classic } from './parts/b/metalwork';
import { ball, between, outward, variantOf } from './parts/b/shapes';
import { silhouette } from './parts/c/vessels';

/** Opal glass, etched so that it does not mirror the room. */
const opal = (p: Piece, color = '#efdfc4'): Brush => p.paint({ finish: 'plastic', color }, 'shade');
const flex = (p: Piece): Brush => p.paint({ finish: 'cotton', color: '#2a2623' });
/** Paint or metal in the item's own color; a dark one is blackened steel. */
const metalIn = (p: Piece): Surface => (p.item.color ? (lightnessOf(p.item.color) < 0.2 ? { finish: 'blackMetal', color: p.item.color } : brassy(p.item.color) ? { finish: 'brass', color: p.item.color } : { finish: 'plastic', color: p.item.color }) : p.palette.metal);
const brassy = (color: string): boolean => { const n = Number.parseInt(color.slice(1), 16), r = n >> 16, b = n & 255; return r > 120 && r - b > 55; };
/** The white of cloth, paper and opal glass. A hanging shade in any other color is painted metal, pale inside: glowing in that color it would dye the room. */
const undyed = (color: string): boolean => { const n = Number.parseInt(color.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return lightnessOf(color) >= 0.75 && r >= g && g >= b && r - b <= 32; };

/** Three legs from a hub at `hub`, spread to `spread` at the floor. */
function tripod(p: Piece, brush: Brush, hub: number, spread: number, r: number, top = 0.02): void {
  for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + Math.PI / 6, at = (k: number, y: number): Vec3 => [Math.cos(a) * k, y, Math.sin(a) * k]; p.b.tube(brush, [at(spread, 0.001), at(top, hub)], r, { segments: 8, taper: (t) => 0.78 + 0.34 * t }); }
}

/** The body of a table lamp up to `h`: a brass stem on marble, a turned baluster, or a glazed gourd. */
function tableBase(p: Piece, look: number, h: number): void {
  const { b, palette } = p, metal = p.paint(palette.metal), rounded = (stations: readonly Vec2[], n: number): readonly Vec2[] => { const curve = silhouette(stations); return b.quality < 0.75 ? stations : Array.from({ length: n + 1 }, (_, i) => curve(i / n)); };
  if (look === 0) {
    b.lathe(p.paint({ finish: 'marble' }), [0, 0, 0], [[0.078, 0], [0.078, 0.021], [0.075, 0.024], [0, 0.024]], 24); b.lathe(metal, [0, 0.024, 0], [[0.02, 0], [0.019, 0.005], [0.0065, 0.009], [0.0065, h - 0.024]], 12);
    ball(b, metal, [0, 0.11, 0], 0.024, 12); ball(b, metal, [0, 0.165, 0], 0.0145, 10);
  } else if (look === 1) {
    const s: Vec2[] = [[0.083, 0], [0.081, 0.018], [0.03, 0.034], [0.022, 0.05], [0.036, 0.075], [0.044, 0.105], [0.038, 0.145], [0.02, 0.192], [0.026, 0.208], [0.026, 0.216], [0.016, 0.226], [0.0135, h - 0.012]];
    b.lathe(p.paint(palette.wood), [0, 0, 0], s, 20, 36);
  } else {
    const glazed = p.paint({ finish: 'ceramic', color: blend(p.palette.accent, '#e9e3d6', 0.4) }), body: Vec2[] = [[0.052, 0.014], [0.071, 0.032], [0.088, 0.075], [0.082, 0.12], [0.058, 0.155], [0.041, 0.176], [0.047, 0.21], [0.021, 0.24]];
    b.lathe(p.paint(palette.wood), [0, 0, 0], [[0.057, 0], [0.057, 0.012], [0.05, 0.015]], 20); b.lathe(glazed, [0, 0, 0], rounded(body, 16), b.quality < 0.75 ? 24 : 30, 60); b.lathe(metal, [0, 0.238, 0], [[0.022, 0], [0.022, 0.006], [0.008, 0.009], [0.008, h - 0.238]], 10);
  }
}
const tableLook = (p: Piece): number => { const s = p.palette.style, first = s === 'modern' || s === 'mid-century' || s === 'industrial' ? 0 : s === 'farmhouse' || s === 'craftsman' ? 1 : 2; return typeof p.item.variant === 'number' || p.random() < 0.3 ? variantOf(p, 3) : first; };

/** Height above the floor that a hanging lamp's drop is counted from when it lists none, and how far each kind hangs down from there. */
export const HANGS_FROM = 2.65, DROPS: Readonly<Record<string, number>> = { 'pendant-lamp': 0.85, chandelier: 0.8 };
/** Where a hanging lamp's lower edge goes, and what it hangs from: the ceiling, or a branch above it. */
function hang(p: Piece, floor = 1.75): { low: number; top: number; branch: boolean } {
  const y = typeof p.item.y === 'number' ? p.item.y : undefined, wanted = (y ?? HANGS_FROM) - (typeof p.item.drop === 'number' ? p.item.drop : DROPS[p.item.type] ?? 0.85), branch = y !== undefined && y > p.ceiling + 0.35;
  return { low: Math.max(Math.min(floor, wanted), Math.min(wanted, p.ceiling - 0.4)), top: branch ? y : p.ceiling, branch };
}

/** The lamp itself and its light, its lower edge at `low` and `w` across. Returns where its cord starts. */
function pendant(p: Piece, look: 'dome' | 'globe' | 'drum' | 'basket' | 'bell' | 'enamel' | 'cylinder' | 'paper', low: number, w: number): number {
  const { b } = p, r = w / 2, metal = p.paint(p.palette.metal), color = p.item.color, lumens = w <= 0.2 ? 350 : w < 0.3 ? 600 : 750;
  if (look === 'cylinder') {
    // A slim glass or metal tube, hung in clusters.
    const h = w * 2.1; b.lathe(opal(p, color ?? '#f6efe0'), [0, low, 0], [[0, 0.004], [r * 0.7, 0.002], [r * 0.95, 0.012], [r, 0.03], [r, h * 0.82], [r * 0.9, h * 0.86]], 22); b.lathe(metal, [0, low + h * 0.82, 0], [[r * 1.02, 0], [r * 1.02, h * 0.1], [r * 0.9, h * 0.13], [0.011, h * 0.16], [0.011, h * 0.24], [0, h * 0.25]], 22); p.lamp([0, low + h * 0.42, 0], lumens); return low + h * 1.06;
  }
  if (look === 'globe') {
    b.ellipsoid(opal(p, color && lightnessOf(color) > 0.6 ? color : '#f6efe0'), [0, low + r, 0], [r, r, r], { segments: 28, to: 0.93 }); b.lathe(metal, [0, low + 2 * r - r * 0.075, 0], [[r * 0.27, 0], [r * 0.29, 0.004], [r * 0.29, 0.02], [r * 0.2, 0.034], [0.009, 0.042], [0.009, 0.075], [0, 0.076]], 20); p.lamp([0, low + r, 0], lumens); return low + 2 * r + 0.06;
  }
  if (look === 'drum') {
    const h = Math.min(0.28, w * 0.55), c = shadeColor(p); clothShade(p, low, low + h, r, r * 0.94, { color: c }); b.lathe(p.paint({ finish: 'linen', color: blend(c, '#ffffff', 0.4) }, 'shade'), [0, low + 0.006, 0], [[0, 0], [r - 0.006, 0.0002]], 28); bulb(p, [0, low + h - 0.02, 0], { down: true }); b.lathe(metal, [0, low + h - 0.02, 0], [[0.018, 0], [0.018, 0.02], [0.006, 0.03], [0.006, 0.07], [0, 0.071]], 12); p.lamp([0, low + h - 0.087, 0], lumens, 'shade'); return low + h + 0.05;
  }
  if (look === 'basket') {
    // Woven cane, open below and bright inside; the weave itself does not glow.
    const own = color ?? '#b8935e', cane = p.paint({ finish: 'wicker', color: own }), lit = p.paint({ finish: 'wicker', color: blend(own, '#fff6e6', 0.7) }, 'shade'), h = w * 0.62, wall: Vec2[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14; wall.push([r * (0.24 + 0.76 * Math.pow(Math.cos(t * 1.36), 0.8)) + (i % 2 ? 0.004 : 0), low + h * t]); }
    b.lathe(cane, [0, 0, 0], wall, 28, 70); b.lathe(lit, [0, 0, 0], [...wall].reverse().map(([x, y]) => [x - 0.006, y] as const), 24, 70); b.lathe(p.paint({ finish: 'wicker', color: color ?? '#a37f4e' }), [0, low, 0], [[r - 0.004, -0.008], [r + 0.008, -0.004], [r + 0.008, 0.008], [r - 0.004, 0.011]], 28); bulb(p, [0, low + h * 0.86, 0], { down: true, r: 0.032 }); b.lathe(metal, [0, low + h * 0.98, 0], [[r * 0.4, 0], [r * 0.38, 0.006], [0.01, 0.012], [0.01, 0.04], [0, 0.041]], 16); p.lamp([0, low + h * 0.86 - 0.074, 0], lumens, 'shade'); return low + h + 0.03;
  }
  if (look === 'paper') {
    // A round paper lantern: paper drawn in between rings of wire, open at both ends.
    const h = w * 0.86, rings = Math.max(7, Math.round(h / 0.034)), paper = p.paint({ finish: 'paper', color: color ?? '#f3ead6' }, 'shade'), wire = p.paint({ finish: 'blackMetal' }), wall: Vec2[] = [];
    for (let i = 0; i <= rings * 2; i++) { const a = (i / rings / 2 - 0.5) * 2.72; wall.push([r * Math.cos(a) * (i % 2 ? 0.978 : 1), low + h / 2 + h / 2 * Math.sin(a) / Math.sin(1.36)]); }
    b.lathe(paper, [0, 0, 0], wall, 24, 8); b.lathe(paper, [0, 0, 0], wall.filter((_, i) => i % 4 === 0).reverse().map(([x, y]): Vec2 => [x * 0.97 - 0.002, y]), 16, 70);
    for (const y of [low, low + h]) b.lathe(wire, [0, y, 0], [[r * 0.2, -0.003], [r * 0.225, 0], [r * 0.2, 0.003]], 18); b.tube(wire, [[-r * 0.21, low + h, 0], [0, low + h + 0.004, 0], [r * 0.21, low + h, 0]], 0.0022, { segments: 5 }); bulb(p, [0, low + h * 0.86, 0], { down: true });
    p.lamp([0, low + h * 0.5, 0], 400); return low + h;
  }
  // A spun metal reflector, pale inside: a hood, a bell, or an enameled cone with a neck.
  const bell = look === 'bell', enamel = look === 'enamel', h = w * (bell ? 0.72 : enamel ? 0.53 : 0.5), skin = p.paint(enamel ? { finish: 'gloss', color: color ?? '#e4e0d6' } : metalIn(p)), profile: Vec2[] = enamel ? [[1, 0.01], [0.985, 0.1], [0.895, 0.28], [0.695, 0.48], [0.44, 0.62], [0.268, 0.71], [0.21, 0.82], [0.2, 0.95], [0.12, 1]] : bell ? [[1, 0], [0.99, 0.03], [0.86, 0.17], [0.62, 0.36], [0.42, 0.6], [0.31, 0.82], [0.2, 0.95], [0.11, 1]] : Array.from({ length: 12 }, (_, i): Vec2 => [Math.cos(i * 0.132), Math.sin(i * 0.132)]), outer = profile.map(([x, y]): Vec2 => [x * r, low + y * h]), inner = profile.slice(0, -1).map(([x, y]): Vec2 => [x * r - 0.003, low + y * h - (y > 0.4 ? 0.003 : 0)]).reverse();
  b.lathe(skin, [0, 0, 0], outer, 32, 50); b.lathe(p.paint({ finish: 'gloss', color: '#f3ead8' }, 'shade'), [0, 0, 0], [[0, low + h * 0.93], ...inner], 28, 50); b.lathe(enamel ? p.paint({ finish: 'gloss', color: '#f4f0e6' }) : skin, [0, low, 0], [[r - 0.003, 0.0005], [r - 0.002, -0.0018], [r + 0.0015, -0.0012], [r + 0.0015, 0.003], [r - 0.0005, 0.0035]], 32);
  const glow = Math.min(0.036, r * 0.22); bulb(p, [0, low + h * 0.86, 0], { down: true, r: glow }); p.lamp([0, low + h * 0.86 - 0.026 - glow * 1.5, 0], lumens, 'dome'); b.lathe(metal, [0, low + h, 0], [[r * 0.13, -0.004], [Math.max(0.014, r * 0.13), 0.004], [0.013, 0.03], [0.008, 0.038], [0.008, 0.05], [0, 0.051]], 14); return low + h + 0.04;
}
/** An iron crook on the ground at `[u, v]` that holds a lamp whose cord starts at height `from`. */
function crook(p: Piece, [u, v]: Vec2, from: number): void {
  const { b } = p, iron = p.paint({ finish: 'blackMetal' }), tip = from + 0.15, at = (k: number, y: number): Vec3 => [u * k, y, v * k];
  b.lathe(iron, [u, 0, v], [[0.075, 0], [0.075, 0.006], [0.03, 0.012], [0.017, 0.05], [0.0125, 0.055]], 20); b.tube(flex(p), [[0, from, 0], [0, tip, 0]], 0.003, { segments: 5, caps: false });
  // The straight pole is a piece of its own: a curve through one long and many short stretches would fold back on itself.
  b.tube(iron, [at(1, 0.01), at(1, tip - 0.3)], 0.011, { segments: 8, caps: false }); b.tube(iron, [at(1, tip - 0.3), at(1, tip - 0.1), at(0.86, tip + 0.1), at(0.55, tip + 0.19), at(0.24, tip + 0.13), at(0, tip), at(-0.1, tip + 0.02), at(-0.13, tip + 0.07)], 0.011, { segments: 8, smooth: 4, taper: (t) => 1 - 0.35 * t });
}
function pendantLook(p: Piece, branch: boolean): Parameters<typeof pendant>[1] {
  const s = p.palette.style, { color } = p.item, light = color ? lightnessOf(color) : 1;
  if (branch && light >= 0.45) return 'paper';
  if (color && !undyed(color)) return light >= 0.45 && !(light < 0.75 && brassy(color)) ? 'enamel' : s === 'mediterranean' || s === 'farmhouse' || s === 'cottage' ? 'bell' : 'dome';
  if (p.w <= 0.2) return 'cylinder'; if (!color) return s === 'modern' || s === 'scandi' ? 'globe' : s === 'tropical' ? 'basket' : s === 'industrial' || s === 'farmhouse' ? 'bell' : s === 'mid-century' ? 'dome' : 'drum';
  return s === 'tropical' ? 'basket' : p.w >= 0.4 ? 'drum' : 'globe';
}

/** Six arms round a stem: scrolled ones with candle bulbs, or straight ones with opal globes. */
function chandelier(p: Piece): void {
  const { b, w } = p, { low, top } = hang(p, 1.95), metal = p.paint(metalIn(p)), r = w / 2 - 0.05, old = classic(p), h = 0.42, mid = low + h * 0.36, arms = 6, brass = p.paint(p.item.color ? metalIn(p) : p.palette.metal);
  if (old) {
    b.lathe(metal, [0, low, 0], [[0, 0], [0.012, 0.004], [0.017, 0.016], [0.01, 0.03], [0.026, 0.045], [0.034, 0.07], [0.024, 0.1], [0.012, 0.12], [0.015, 0.16], [0.03, 0.19], [0.028, 0.215], [0.012, 0.25], [0.01, h], [0.016, h + 0.01], [0.008, h + 0.025], [0, h + 0.026]], 18, 50);
    for (let i = 0; i < arms; i++) b.place([0, 0, 0], i * 360 / arms + 15, () => {
      b.tube(metal, [[0, mid - 0.075, 0.018], [0, mid - 0.13, r * 0.34], [0, mid - 0.115, r * 0.72], [0, mid - 0.04, r * 0.96], [0, mid + 0.015, r]], 0.0068, { segments: 7, smooth: 4, taper: (t) => 1.15 - 0.3 * t }); b.tube(metal, [[0, mid + 0.055, 0.012], [0, mid + 0.075, r * 0.22], [0, mid + 0.0, r * 0.42], [0, mid - 0.09, r * 0.5], [0, mid - 0.121, r * 0.6]], 0.0042, { segments: 5, smooth: 3 });
      b.lathe(metal, [0, mid + 0.012, r], [[0.007, 0], [0.03, 0.012], [0.034, 0.018], [0.03, 0.019], [0.013, 0.013]], 14); b.lathe(p.paint({ finish: 'wax', color: '#efe6d0' }), [0, mid + 0.024, r], [[0.0105, 0], [0.0105, 0.075], [0.008, 0.077]], 10); b.lathe(opal(p), [0, mid + 0.1, r], [[0.0075, 0], [0.0125, 0.018], [0.0115, 0.034], [0.005, 0.055], [0, 0.066]], 8);
    });
    const links = Math.max(1, Math.floor((top - low - h - 0.06) / 0.036)); for (let i = 0; i < Math.min(links, 40); i++) b.place([0, low + h + 0.04 + i * 0.036, 0], i % 2 ? 90 : 0, () => b.tube(metal, [[-0.009, -0.012, 0], [0, -0.022, 0], [0.009, -0.012, 0], [0.009, 0.012, 0], [0, 0.022, 0], [-0.009, 0.012, 0]], 0.0022, { segments: 5, closed: true }));
    b.lathe(metal, [0, top, 0], [[0, -0.06], [0.009, -0.056], [0.011, -0.04], [0.045, -0.03], [0.058, -0.016], [0.06, 0]], 20);
  } else {
    const y = low + 0.2, s = 0.066 + w * 0.012; b.lathe(brass, [0, y - 0.05, 0], [[0, 0], [0.014, 0.004], [0.022, 0.02], [0.022, 0.08], [0.012, 0.1], [0.0065, 0.105]], 14); hanging(p, brass, 0, 0, y + 0.05, top, { rod: true, rose: 0.062 });
    for (let i = 0; i < arms; i++) b.place([0, 0, 0], i * 360 / arms + 15, () => { const lift = i % 2 ? 0.075 : -0.055, end: Vec3 = [0, y + lift, r - s * 0.4]; b.tube(brass, [[0, y, 0.012], end], 0.0058, { segments: 7 }); b.along([0, y, 0], end, (l) => b.lathe(brass, [0, l - 0.004, 0], [[0.0058, -0.02], [0.021, 0], [0.024, 0.014], [0.02, 0.016]], 14)); const g: Vec3 = [0, y + lift * 1.12, r + s * 0.45]; b.ellipsoid(opal(p), g, [s, s, s], { segments: 18 }); });
  }
  p.lamp([0, old ? mid + 0.13 : low + 0.2, 0], 1800);
}

function sconce(p: Piece): void {
  const { b, h, d, palette } = p, wall = -d / 2, metal = p.paint(p.item.color && lightnessOf(p.item.color) < 0.75 ? metalIn(p) : palette.metal), s = palette.style, tint = p.item.color && lightnessOf(p.item.color) >= 0.75 ? p.item.color : '#efe5d0', lens = opal(p);
  if (s === 'modern' || s === 'tropical') {
    // A cylinder that washes the wall above and below.
    const r = 0.042, z = wall + 0.085, y0 = h * 0.12, y1 = h * 0.88; b.box(metal, [-0.03, h * 0.38, wall], [0.03, h * 0.62, wall + 0.012], { bevel: 0.002, skip: ['N'], occlude: false }); b.box(metal, [-0.012, h * 0.47, wall + 0.011], [0.012, h * 0.53, z], { occlude: false, bake: false });
    b.lathe(metal, [0, 0, z], [[r - 0.006, y0 + 0.012], [r - 0.004, y0], [r, y0 + 0.002], [r, y1 - 0.002], [r - 0.004, y1], [r - 0.006, y1 - 0.012]], 24); b.lathe(lens, [0, y0 + 0.012, z], [[0, 0], [r - 0.006, 0.0002]], 18); b.lathe(lens, [0, y1 - 0.012, z], [[r - 0.006, 0], [0, 0.0002]], 18); p.lamp([0, h * 0.5, z], 380, 'shade'); return;
  }
  if (s === 'mediterranean') {
    // An iron lantern on a scrolled bracket.
    const z = wall + 0.135, y = 0.03; outward(b, [0, h * 0.74, wall], () => b.lathe(metal, [0, 0, 0], [[0.036, 0], [0.034, 0.008], [0.012, 0.012]], 14)); b.tube(metal, [[0, h * 0.74, wall + 0.006], [0, h * 0.86, wall + 0.05], [0, h * 0.99, wall + 0.1], [0, h * 0.95, z], [0, h * 0.84, z]], 0.0068, { segments: 7, smooth: 3 }); lanternBody(p, metal, [0, y, z], 0.11, h * 0.78, false); p.lamp([0, y + 0.055 + h * 0.195, z], 360); return;
  }
  if (s === 'industrial') {
    const z = wall + 0.16; outward(b, [0, h * 0.62, wall], () => b.lathe(metal, [0, 0, 0], [[0.047, 0], [0.046, 0.012], [0.02, 0.02]], 18)); b.tube(metal, [[0, h * 0.62, wall + 0.01], [0, h * 0.95, wall + 0.05], [0, h * 0.98, z - 0.03], [0, h * 0.78, z]], 0.0075, { segments: 8, smooth: 4 });
    b.lathe(metal, [0, h * 0.34, z], [[0.092, 0], [0.09, 0.014], [0.06, 0.06], [0.026, 0.085], [0.024, 0.135], [0.01, 0.142]], 24); b.lathe(p.paint({ finish: 'gloss', color: '#f3ead8' }, 'shade'), [0, h * 0.34, z], [[0.024, 0.082], [0.057, 0.058], [0.0885, 0.002]], 22); bulb(p, [0, h * 0.34 + 0.082, z], { down: true, r: 0.021, holder: false }); p.lamp([0, h * 0.34 + 0.026, z], 400, 'dome'); return;
  }
  // An arm from a turned rose, with a cloth shade over it, or an opal globe.
  const z = wall + 0.115, globe = s === 'mid-century' || s === 'scandi', y = h * 0.42; outward(b, [0, h * 0.3, wall], () => b.lathe(metal, [0, 0, 0], [[0.044, 0], [0.043, 0.006], [0.035, 0.011], [0.012, 0.016], [0.0075, 0.03]], 22));
  b.tube(metal, [[0, h * 0.3, wall + 0.02], [0, h * 0.24, wall + 0.07], [0, h * 0.27, z - 0.012], [0, y, z]], 0.0065, { segments: 7, smooth: 4 }); b.lathe(metal, [0, y - 0.01, z], [[0.007, 0], [0.02, 0.008], [0.023, 0.016], [0.013, 0.018], [0.012, 0.045]], 14);
  if (globe) b.ellipsoid(opal(p, tint), [0, y + 0.068, z], [0.066, 0.066, 0.066], { segments: 20 }); else { clothShade(p, y + 0.015, h - 0.01, 0.074, 0.05, { z, color: tint }); bulb(p, [0, y + 0.03, z], { r: 0.017 }); }
  p.lamp([0, y + (globe ? 0.068 : 0.08), z], 350, globe ? 'pendant' : 'shade');
}

/** A glazed square lantern with a pitched cap, `w` across and `h` tall without its ring. */
function lanternBody(p: Piece, metal: Brush, [x, y, z]: Vec3, w: number, h: number, wax = true): void {
  const { b } = p, r = w / 2, t = Math.max(0.006, w * 0.045), base = 0.02, eave = h * 0.76, plain = { bake: false, occlude: false }; b.box(metal, [x - r, y, z - r], [x + r, y + base, z + r], { bevel: 0.003, occlude: false }); b.box(metal, [x - r * 1.1, y + eave, z - r * 1.1], [x + r * 1.1, y + eave + 0.014, z + r * 1.1], { bevel: 0.003, occlude: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(metal, [x + sx * (r - t) - t / 2, y + base, z + sz * (r - t) - t / 2], [x + sx * (r - t) + t / 2, y + eave, z + sz * (r - t) + t / 2], { ...plain, skip: ['T', 'B'] });
  const glass = p.paint({ finish: 'steel', color: '#d8dfd8' }, 'glass'), k = r - t; for (let i = 0; i < 4; i++) b.place([x, y, z], i * 90, () => { b.quad(glass, [-k, base, k], [2 * k, 0, 0], [0, eave - base, 0], { bake: false }); b.box(metal, [-k, (base + eave) / 2 + h * 0.1, k - t / 3], [k, (base + eave) / 2 + h * 0.1 + t * 0.7, k + t / 3], { ...plain, skip: ['E', 'W'] }); });
  const cap = h - eave - 0.014, n = 4, ring = (q: number, up: number): Vec3[] => Array.from({ length: n }, (_, i): Vec3 => { const a = (i + 0.5) * Math.PI / 2; return [x + Math.cos(a) * q * Math.SQRT2, y + up, z - Math.sin(a) * q * Math.SQRT2]; }), low = ring(r * 1.04, eave + 0.013), high = ring(r * 0.3, eave + 0.014 + cap * 0.62);
  for (let i = 0; i < n; i++) b.polygon(metal, [low[i]!, low[(i + 1) % n]!, high[(i + 1) % n]!, high[i]!], plain); b.lathe(metal, [x, y + eave + 0.014 + cap * 0.6, z], [[r * 0.32, 0], [r * 0.32, cap * 0.2], [r * 0.4, cap * 0.22], [r * 0.14, cap * 0.36], [0, cap * 0.4]], 12);
  if (wax) candle(p, [x, y + base, z], Math.min(0.037, w * 0.19), h * 0.32, '#efe6d2'); else { b.lathe(p.paint({ finish: 'wax', color: '#efe6d0' }), [x, y + base, z], [[0.011, 0], [0.011, h * 0.24], [0.008, h * 0.25]], 10); b.lathe(opal(p), [x, y + base + h * 0.25, z], [[0.008, 0], [0.0135, 0.02], [0.012, 0.038], [0.005, 0.06], [0, 0.07]], 9); }
}

/** The heads a room may ask for on its lamps instead of cloth: an opal globe, or an enameled cone or cap, open below. `k` scales it, `neck` is where it sits on its stem. Returns whether it built one. */
function roomHead(p: Piece, metal: Brush, neck: number, k: number, lumens: number): boolean {
  const { b, item: { lamp, color } } = p;
  if (lamp === 'globe') {
    const r = 0.155 * k, y = neck + r * 0.95;
    b.lathe(metal, [0, neck, 0], [[0.011, -0.016], [0.02 + 0.03 * k, -0.004], [0.022 + 0.034 * k, 0.012 * k + 0.004]], 20); b.ellipsoid(opal(p, color && lightnessOf(color) > 0.6 ? color : '#f6efe0'), [0, y, 0], [r, r, r], { segments: 34 });
    p.lamp([0, y, 0], lumens); return true;
  }
  if (lamp !== 'cone' && lamp !== 'mushroom') return false;
  const skin = p.paint({ finish: 'gloss', color: color ?? blend(p.palette.accent, '#efe8da', 0.5) }), low = neck - 0.045 * k, wall: Vec2[] = lamp === 'cone' ? [[0.18, 0], [0.18, 0.004], [0.062, 0.232]] : [[0.19, 0], [0.186, 0.045], [0.166, 0.093], [0.128, 0.137], [0.075, 0.168]], [rim, high] = wall[wall.length - 1]!;
  b.lathe(skin, [0, low, 0], [...wall, [rim * 0.72, high + 0.007], [0.012 / k, high + 0.01]].map(([r, y]): Vec2 => [r! * k, y! * k]), 30, 50); b.lathe(p.paint({ finish: 'gloss', color: '#f3ead8' }, 'shade'), [0, low, 0], [[0, high - 0.004] as Vec2, ...[...wall].reverse()].map(([r, y]): Vec2 => [Math.max(0, r * k - 0.003), y * k]), 26, 50);
  b.lathe(metal, [0, low + high * k, 0], [[0.02 * k, 0.004], [0.02 * k, 0.02 * k], [0.008 * k, 0.032 * k], [0, 0.034 * k]], 14); b.tube(metal, [[0, neck - 0.01, 0], [0, low + high * k, 0]], 0.0035, { segments: 6 }); bulb(p, [0, neck, 0], { r: 0.024 + 0.006 * k });
  p.lamp([0, neck + 0.075, 0], lumens, 'dome'); return true;
}

const stand = (p: Piece, metal: Brush, r: number): void => { p.b.lathe(metal, [0, 0, 0], [[r - 0.003, 0], [r, 0.003], [r, 0.014], [r - 0.004, 0.018], [r * 0.4, 0.024], [0.02, 0.03], [0.0125, 0.045]], 32); };

export const lamps: PieceSet = {
  'floor-lamp': { size: [0.41, 1.65, 0.41], build(p) {
    if (p.item.lamp === 'tripod') { lamps['tripod-floor-lamp']!.build(p); return; }
    const { b, h } = p, metal = p.paint(p.palette.metal), top = h - 0.02, low = top - 0.26; stand(p, metal, 0.135); b.lathe(metal, [0, 0.04, 0], [[0.0115, 0], [0.0115, h * 0.42], [0.0155, h * 0.425], [0.0155, h * 0.445], [0.0095, h * 0.45], [0.0095, low - 0.01]], 12);
    if (roomHead(p, metal, low, 1, 1000)) return;
    clothShade(p, low, top, 0.2, 0.165); bulb(p, [0, low + 0.035, 0], { r: 0.031 }); b.tube(metal, [[0, low + 0.03, 0], [0, top, 0]], 0.0035, { segments: 6 }); finial(b, metal, [0, top - 0.006, 0]); b.tube(metal, [[0.032, low + 0.03, 0.01], [0.034, low - 0.085, 0.01]], 0.0012, { segments: 5 }); ball(b, metal, [0.034, low - 0.09, 0.01], 0.006, 8); p.lamp([0, low + 0.105, 0], 1000, 'shade');
  } },
  'tripod-floor-lamp': { size: [0.5, 1.64, 0.53], build(p) {
    const { b, h } = p, color = p.palette.wood.color ?? '#9a7148', wood = p.paint({ finish: woodFinish(color), color }), metal = p.paint(p.palette.metal), hub = h - 0.5, top = h - 0.02, low = top - 0.29; tripod(p, wood, hub, 0.255, 0.0145); b.lathe(metal, [0, hub - 0.035, 0], [[0.026, 0], [0.034, 0.008], [0.034, 0.04], [0.026, 0.05], [0.0105, 0.055], [0.0105, low - hub + 0.07]], 18);
    for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + Math.PI / 6, k = 0.255 - (0.235 * 0.46); b.tube(metal, [[0, hub * 0.46, 0], [Math.cos(a) * k, hub * 0.46, Math.sin(a) * k]], 0.0042, { segments: 6 }); }
    clothShade(p, low, top, 0.225, 0.19); bulb(p, [0, low + 0.04, 0], { r: 0.031 }); b.tube(metal, [[0, low + 0.03, 0], [0, top, 0]], 0.0035, { segments: 6 }); finial(b, metal, [0, top - 0.006, 0]); p.lamp([0, low + 0.11, 0], 1000, 'shade');
  } },
  'arc-floor-lamp': { size: [0.45, 2.15, 1.55], build(p) {
    const { b, h, d } = p, metal = p.paint(p.palette.metal.finish === 'blackMetal' ? p.palette.metal : { finish: 'brushedSteel' }), z0 = -d / 2 + 0.15, z1 = d / 2 - 0.2, low = 1.62; b.roundedBox(p.paint({ finish: 'marble' }), [-0.13, 0, z0 - 0.09], [0.13, 0.075, z0 + 0.09], 0.012, { segments: 2 }); b.lathe(metal, [0, 0.075, z0], [[0.03, 0], [0.028, 0.008], [0.015, 0.012]], 16);
    const arc: Vec3[] = [[0, 0.07, z0], [0, 0.75, z0]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI * 0.86; arc.push([0, 0.75 + (h - 0.79) * Math.sin(Math.min(Math.PI / 2 + (a - Math.PI / 2) * 0.62, a)), z0 + (z1 - z0) * (1 - Math.cos(a)) / (1 - Math.cos(Math.PI * 0.86))]); }
    const tip = arc[arc.length - 1]!; b.tube(metal, arc, 0.0115, { segments: 9, smooth: 3 }); b.tube(metal, [tip, [0, low + 0.2, z1]], 0.0045, { segments: 6 });
    const skin = p.paint(p.item.color ? metalIn(p) : { finish: 'chrome' }), r = 0.19, wall: Vec2[] = [[1, 0], [0.985, 0.17], [0.9, 0.44], [0.72, 0.69], [0.45, 0.89], [0.16, 1]].map(([x, y]): Vec2 => [x! * r, y! * r]); b.lathe(skin, [0, low, z1], [...wall, [0.012, r + 0.004], [0.01, r + 0.03], [0, r + 0.031]], 32); b.lathe(p.paint({ finish: 'gloss', color: '#f3ead8' }, 'shade'), [0, low - 0.0005, z1], [[0, r * 0.95], ...wall.map(([x, y]): Vec2 => [x - 0.003, y]).reverse()], 28); bulb(p, [0, low + r * 0.88, z1], { down: true, r: 0.034 }); p.lamp([0, low + 0.09, z1], 1100, 'dome');
  } },
  'column-lamp': { size: [0.32, 0.57, 0.32], mount: 'top', build(p) {
    // A fluted column on a stepped plinth.
    const { b } = p, brass = p.paint({ finish: 'brass' }), stone = p.paint({ finish: 'marble' }); b.box(stone, [-0.066, 0, -0.066], [0.066, 0.022, 0.066], { bevel: 0.003, skip: ['B'], bake: false }); b.box(brass, [-0.05, 0.022, -0.05], [0.05, 0.034, 0.05], { bevel: 0.0025, skip: ['B'], bake: false, occlude: false }); b.lathe(brass, [0, 0.034, 0], [[0.041, 0], [0.043, 0.005], [0.036, 0.012], [0.031, 0.018]], 18);
    const n = b.segments(36, 18), flute = (t: number): Vec2[] => Array.from({ length: n }, (_, i): Vec2 => { const a = i / n * 2 * Math.PI, r = (0.0275 - 0.004 * t) * (i % 3 === 0 ? 1 : 0.93); return [Math.cos(a) * r, Math.sin(a) * r]; }), foot = flute(0), head = flute(1), points: Vec3[] = [...foot.map(([x, z]): Vec3 => [x, 0.052, z]), ...head.map(([x, z]): Vec3 => [x, 0.292, z])]; b.mesh(brass, points, foot.flatMap((_, i) => { const j = (i + 1) % n; return [[i, n + i, n + j], [i, n + j, j]] as const; }), 12);
    b.lathe(brass, [0, 0.288, 0], [[0.0225, 0], [0.036, 0.018], [0.036, 0.024], [0.012, 0.03], [0.009, 0.036]], 18); ball(b, brass, [0, 0.338, 0], 0.016, 10); clothShade(p, 0.352, 0.552, 0.158, 0.105); bulb(p, [0, 0.36, 0]); b.tube(brass, [[0, 0.35, 0], [0, 0.55, 0]], 0.0032, { segments: 6 }); finial(b, brass, [0, 0.544, 0]); p.lamp([0, 0.425, 0], 520, 'shade');
  } },
  'table-lamp': { size: [0.3, 0.53, 0.3], mount: 'top', build(p) {
    if (p.item.lamp === 'tripod') { lamps['tripod-table-lamp']!.build(p); return; }
    // A home may ask for a lower or a higher one: it is the same lamp, smaller or larger.
    const { b } = p, metal = p.paint(p.palette.metal), build = (): void => {
      tableBase(p, tableLook(p), 0.31);
      if (roomHead(p, metal, 0.31, 0.76, 500)) return;
      clothShade(p, 0.3, 0.505, 0.15, 0.11); bulb(p, [0, 0.31, 0]); b.tube(metal, [[0, 0.3, 0], [0, 0.505, 0]], 0.0032, { segments: 6 }); finial(b, metal, [0, 0.498, 0]); p.lamp([0, 0.375, 0], 500, 'shade');
    };
    const k = p.h / 0.53;
    if (Math.abs(k - 1) < 0.02) build(); else b.place([0, 0, 0], 0, () => b.roughly(Math.min(1, 0.4 + 0.6 * k), build), { scale: k });
  } },
  'ginger-lamp': { size: [0.34, 0.57, 0.34], mount: 'top', build(p) {
    const { b } = p, color = p.item.color ?? p.palette.accent, jar = p.paint({ finish: 'porcelain', color }), band = p.paint({ finish: 'porcelain', color: blend(color, lightnessOf(color) > 0.55 ? '#33475c' : '#f1ece0', 0.75) }), wood = p.paint({ finish: 'ebony', color: '#2d211a' }), brass = p.paint({ finish: 'brass' });
    b.lathe(wood, [0, 0, 0], [[0.075, 0], [0.072, 0.014], [0.078, 0.02], [0.074, 0.026], [0.05, 0.026]], 20); b.lathe(jar, [0, 0.024, 0], [[0.068, 0], [0.084, 0.05], [0.108, 0.11], [0.1235, 0.165], [0.122, 0.2], [0.106, 0.235], [0.076, 0.258], [0.062, 0.262]], 28, 60); for (const [y0, r0, y1, r1] of [[0.034, 0.0718, 0.04, 0.0738], [0.226, 0.1128, 0.232, 0.109]] as const) b.lathe(band, [0, 0.024, 0], [[r0 + 0.0006, y0 - 0.024 + 0.006], [r1 + 0.0006, y1 - 0.024 + 0.006]].map(([r, y]): Vec2 => [r!, y!]), 28);
    b.lathe(jar, [0, 0.284, 0], [[0.065, 0], [0.063, 0.014], [0.045, 0.024], [0.022, 0.03]], 22); b.lathe(brass, [0, 0.31, 0], [[0.022, 0], [0.02, 0.006], [0.0075, 0.01], [0.0075, 0.07]], 14); clothShade(p, 0.37, 0.57, 0.17, 0.13, { color: '#f0e8d6' }); bulb(p, [0, 0.38, 0]); b.tube(brass, [[0, 0.37, 0], [0, 0.57, 0]], 0.0032, { segments: 6 }); finial(b, brass, [0, 0.563, 0]); p.lamp([0, 0.445, 0], 520, 'shade');
  } },
  'globe-lamp': { size: [0.26, 0.5, 0.26], mount: 'top', build(p) { const { b } = p, metal = p.paint(p.item.color ? metalIn(p) : p.palette.metal); b.lathe(metal, [0, 0, 0], [[0.077, 0], [0.08, 0.003], [0.08, 0.012], [0.074, 0.017], [0.02, 0.022], [0.0085, 0.03], [0.0085, 0.226], [0.036, 0.236], [0.044, 0.25]], 20); b.ellipsoid(opal(p), [0, 0.37, 0], [0.13, 0.13, 0.13], { segments: 28 }); p.lamp([0, 0.37, 0], 480); } },
  'mushroom-lamp': { size: [0.36, 0.37, 0.36], mount: 'top', build(p) {
    const { b } = p, skin = p.paint({ finish: 'gloss', color: p.item.color ?? '#e8e2d4' }), arc = (r: number, high: number, steps: number): Vec2[] => Array.from({ length: steps + 1 }, (_, i): Vec2 => { const a = i / steps * Math.PI / 2; return [r * Math.cos(a), 0.208 + high * Math.pow(Math.sin(a), 0.92)]; }); b.lathe(skin, [0, 0, 0], [[0.1, 0], [0.098, 0.014], [0.072, 0.03], [0.049, 0.062], [0.041, 0.11], [0.046, 0.16], [0.064, 0.206], [0, 0.207]], 24); b.lathe(skin, [0, 0, 0], [[0.18, 0.2], ...arc(0.18, 0.15, 7)], 32);
    b.lathe(p.paint({ finish: 'gloss', color: '#f5ecda' }, 'shade'), [0, 0, 0], [...arc(0.1765, 0.1465, 5).reverse(), [0.1765, 0.2005]], 24); b.lathe(skin, [0, 0.2, 0], [[0.1765, 0.0005], [0.1785, -0.0015], [0.18, 0.0005]], 32); b.lathe(opal(p), [0, 0.206, 0], [[0.03, 0], [0.04, 0.02], [0.03, 0.05], [0, 0.06]], 16); p.lamp([0, 0.236, 0], 450, 'dome');
  } },
  'tripod-table-lamp': { size: [0.29, 0.54, 0.29], mount: 'top', build(p) { const { b } = p, metal = p.paint(p.palette.metal); tripod(p, p.paint(p.palette.wood), 0.3, 0.125, 0.0095, 0.012); b.lathe(metal, [0, 0.286, 0], [[0.016, 0], [0.021, 0.006], [0.021, 0.024], [0.008, 0.03], [0.008, 0.05]], 14); clothShade(p, 0.32, 0.52, 0.145, 0.135); bulb(p, [0, 0.33, 0]); b.tube(metal, [[0, 0.32, 0], [0, 0.52, 0]], 0.0032, { segments: 6 }); finial(b, metal, [0, 0.513, 0]); p.lamp([0, 0.395, 0], 460, 'shade'); } },
  'desk-lamp': { size: [0.18, 0.47, 0.4], mount: 'top', build(p) {
    // A sprung arm: two pairs of thin rods, friction joints and a conical head over +Z.
    const { b } = p, skin = p.paint(p.item.color ? metalIn(p) : p.palette.metal), steel = p.paint({ finish: 'brushedSteel' }), foot: Vec3 = [0, 0.035, -0.09], elbow: Vec3 = [0, 0.275, -0.17], wrist: Vec3 = [0, 0.435, 0.045]; b.lathe(skin, [0, 0, -0.09], [[0.086, 0], [0.086, 0.014], [0.08, 0.019], [0.022, 0.024], [0.014, 0.03], [0.012, 0.045], [0, 0.046]], 22);
    for (const s of [-1, 1]) { b.tube(skin, [[s * 0.0125, foot[1], foot[2]], [s * 0.0125, elbow[1], elbow[2]]], 0.0042, { segments: 6 }); b.tube(skin, [[s * 0.0125, elbow[1], elbow[2]], [s * 0.0125, wrist[1], wrist[2]]], 0.0042, { segments: 6 }); }
    for (const q of [foot, elbow, wrist]) b.cylinder(steel, [-0.021, q[1], q[2]], [0.021, q[1], q[2]], 0.0095, { segments: 10, bevel: 0.002 }); b.along([0, foot[1] + 0.03, foot[2] - 0.002], [0, foot[1] + 0.12, foot[2] - 0.032], (l) => b.lathe(steel, [0, 0, 0], Array.from({ length: 9 }, (_, i): Vec2 => [0.004 + (i % 2) * 0.0018, l * i / 8]), 6, 80));
    b.place(wrist, 0, () => { b.lathe(skin, [0, -0.115, 0], [[0.0695, 0.0012], [0.0715, -0.0004], [0.071, 0.006], [0.034, 0.075], [0.026, 0.085], [0.024, 0.125], [0.016, 0.132], [0, 0.133]], 20); b.lathe(p.paint({ finish: 'gloss', color: '#f5ecda' }, 'shade'), [0, -0.115, 0], [[0, 0.082], [0.03, 0.074], [0.0695, 0.0012]], 20); bulb(p, [0, -0.014, 0], { down: true, r: 0.02, holder: false }); p.lamp([0, -0.085, 0], 450, 'dome'); }, { pitch: -24 });
  } },
  'wall-sconce': { size: [0.19, 0.3, 0.24], mount: 'wall', mountY: 1.5, build: sconce },
  'pendant-lamp': { size: [0.4, 0.75, 0.4], mount: 'ceiling', build(p) {
    const { low, top, branch } = hang(p), start = pendant(p, pendantLook(p, branch), low, p.w), metal = p.paint(p.palette.metal); if (p.item.crook) crook(p, p.item.crook as Vec2, start); else if (branch) { p.b.tube(flex(p), [[0, start, 0], [0, top, 0]], 0.003, { segments: 5 }); p.b.tube(metal, [[0, top, 0.02], [0, top + 0.02, 0], [0, top, -0.02], [0, top - 0.02, 0]], 0.0035, { segments: 6, closed: true }); } else hanging(p, metal, 0, 0, start, top);
  } },
  'ceiling-light': { size: [0.38, 0.1, 0.38], mount: 'ceiling', build(p) {
    const { b, w } = p, r = w / 2, y = p.ceiling, metal = p.paint(p.palette.metal), drum = classic(p); b.lathe(metal, [0, y, 0], [[r * 0.92, -0.052], [r * 0.99, -0.05], [r, -0.044], [r, 0]], 36); b.lathe(opal(p, p.item.color ?? '#f6efe0'), [0, y, 0], drum ? [[0, -0.1], [r * 0.3, -0.098], [r * 0.62, -0.087], [r * 0.85, -0.066], [r * 0.925, -0.05]] : [[0, -0.082], [r * 0.82, -0.081], [r * 0.9, -0.074], [r * 0.925, -0.05]], 32); if (drum) b.lathe(metal, [0, y - 0.1, 0], [[0, -0.018], [0.006, -0.016], [0.009, -0.009], [0.005, -0.003], [0.014, 0], [0.012, 0.003]], 12); p.lamp([0, y - 0.055, 0], Math.round(Math.min(1.1, Math.max(0.55, w / 0.38)) * 90) * 10);
  } },
  chandelier: { size: [0.8, 0.9, 0.76], mount: 'ceiling', build: chandelier },
  'ceiling-fan': { size: [1.42, 0.4, 1.42], mount: 'ceiling', build: ceilingFan },
  candelabra: { size: [0.3, 0.45, 0.12], mount: 'top', build(p) {
    const { b } = p, brass = p.paint(p.palette.metal.finish === 'chrome' || p.palette.metal.finish === 'brushedSteel' ? { finish: 'chrome' } : p.palette.metal), wax = p.item.color ?? '#efe6d2'; b.lathe(brass, [0, 0, 0], [[0.058, 0], [0.05, 0.011], [0.026, 0.02], [0.01, 0.034], [0.0135, 0.052], [0.008, 0.07], [0.0075, 0.14], [0.015, 0.152], [0.015, 0.162], [0.008, 0.172], [0.008, 0.212]], 16, 50);
    b.tube(brass, [[-0.118, 0.212, 0], [-0.116, 0.165, 0], [-0.07, 0.128, 0], [0, 0.156, 0], [0.07, 0.128, 0], [0.116, 0.165, 0], [0.118, 0.212, 0]], 0.0062, { segments: 6, smooth: 3 }); for (const x of [-0.118, 0, 0.118]) { b.lathe(brass, [x, 0.208, 0], [[0.006, 0], [0.026, 0.01], [0.014, 0.011], [0.0135, 0.03], [0.0115, 0.031]], 12); taper(p, [x, 0.232, 0], (x === 0 ? 0.2 : 0.18) + between(p, -0.018, 0.006), wax); }
  } },
  'candle-set': { size: [0.3, 0.27, 0.16], mount: 'top', build(p) { const color = p.item.color ?? '#ebe1cc'; p.b.box(p.paint(p.palette.wood), [-0.15, 0, -0.075], [0.15, 0.014, 0.075], { bevel: 0.004, skip: ['B'] }); for (const [x, z, r, h] of [[-0.085, -0.008, 0.038, 0.225], [0.004, 0.014, 0.036, 0.16], [0.09, -0.01, 0.036, 0.105]] as const) candle(p, [x, 0.014, z], r, h, color, 18); } },
  'candle-trio': { size: [0.3, 0.28, 0.16], mount: 'top', build(p) {
    const { b } = p, look = variantOf(p, 3), color = p.item.color ?? '#ebe1cc', brass = p.paint(p.palette.metal), stick = (x: number, z: number, h: number): void => { b.lathe(brass, [x, 0, z], [[0.037, 0], [0.032, 0.008], [0.009, 0.014], [0.0065, 0.024], [0.0065, h - 0.018], [0.0135, h - 0.008], [0.0125, h]], 14); taper(p, [x, h - 0.004, z], 0.2 + between(p, -0.03, 0.01), color); };
    if (look === 0) for (const [x, z, r, h] of [[-0.09, -0.012, 0.038, 0.2], [0.002, 0.022, 0.036, 0.13], [0.088, -0.014, 0.036, 0.085]] as const) { b.lathe(brass, [x, 0, z], [[r + 0.01, 0], [r + 0.013, 0.0045], [r + 0.006, 0.002], [r * 0.9, 0.002]], 18); candle(p, [x, 0.002, z], r, h, color, 18); }
    else if (look === 1) { stick(-0.08, -0.01, 0.16); stick(0.004, 0.02, 0.11); stick(0.085, -0.015, 0.065); }
    else { b.lathe(brass, [-0.075, 0, 0.012], [[0.05, 0], [0.053, 0.0045], [0.046, 0.002], [0.034, 0.002]], 18); candle(p, [-0.075, 0.002, 0.012], 0.0385, 0.11, color, 18); stick(0.015, -0.016, 0.14); stick(0.092, 0.006, 0.085); }
  } },
  lantern: { size: [0.22, 0.57, 0.22], mount: 'top', build(p) {
    const { b, w, h } = p, metal = p.paint(p.item.color ? { finish: 'blackMetal', color: p.item.color } : p.palette.metal.finish === 'chrome' || p.palette.metal.finish === 'brushedSteel' ? { finish: 'blackMetal' } : p.palette.metal), body = h - w * 0.36, n = b.segments(16, 8), r = w * 0.19; for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(metal, [sx * w * 0.4 - 0.012, 0, sz * w * 0.4 - 0.012], [sx * w * 0.4 + 0.012, 0.012, sz * w * 0.4 + 0.012], { bevel: 0.002, bake: false, occlude: false });
    lanternBody(p, metal, [0, 0.011, 0], w * 0.92, body); b.tube(metal, Array.from({ length: n }, (_, i): Vec3 => { const a = i / n * 2 * Math.PI; return [Math.cos(a) * r, body + r * 0.82 + Math.sin(a) * r, 0]; }), 0.0046, { segments: 6, closed: true });
  } },
};
