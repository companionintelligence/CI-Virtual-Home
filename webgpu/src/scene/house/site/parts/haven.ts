import type { Brush, MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Ferry, LandingStage, LockGate, Moored } from '../../parts';
import { blend, woodFinish } from '../../surfaces';
import { rowboat } from '../boat';
import type { Entry, Garden } from '../garden';
import { stand } from '../paving';
import { gap, mix, slab, toward } from '../shapes';
import { boot, coil, HEMP, IRON, rope, RUBBER, tyre, ZINC } from './craft';
import { alongLine, LOOSE, mixed } from './kit';

/** How high the water stands at a place, or null on land, and where its bed is. */
interface Lake { at(x: number, z: number): number | null; bed(x: number, z: number): number }

/** The lines of a hull: half its width and the height of its rail over the water, `t` from 0 at the stern to 1 at the bow. */
interface Lines { l: number; wide(t: number): number; sheer(t: number): number; /** Share of its width at the water. */ foot?: number; /** How far the bow leans out over the water, in metres. */ rake?: number }
const PLAIN = { bake: false } as const;
const place = ({ l, rake = 0 }: Lines, t: number, up: number): number => (t - 0.5) * l - rake * (1 - up) * t * t;
/** The skin of a hull from under the water to its rail: red below, a pale line, its own color above, a bulwark inside and a deck. */
function skin(b: MeshBuilder, zone: string, lines: Lines, { color, band, deck, sunk, line = '#d8d3c4' }: { color: string; band: string; deck: string; /** Metres from the rail down to the deck. */ sunk: number; line?: string }): void {
  const { wide, sheer, foot = 0.88 } = lines, n = b.segments(22, 12), hull = b.batch(zone, { finish: 'paintedWood', color }), low = b.batch(zone, { finish: 'paintedWood', color: boot(color) }), pale = b.batch(zone, { finish: 'paintedWood', color: line }), rail = b.batch(zone, { finish: 'paintedWood', color: band }), floor = b.batch(zone, { finish: 'decking', color: deck });
  for (const s of [1, -1]) {
    const side = (y0: (t: number) => number, y1: (t: number) => number, out: number) => (u: number, v: number): Vec3 => { const t = s > 0 ? u : 1 - u, y = mix(y0(t), y1(t), v), up = Math.max(0, y) / sheer(t); return [place(lines, t, up), y, s * (wide(t) * mix(foot, 1, Math.pow(up, 0.7)) + out)]; };
    b.grid(low, n, 1, side(() => -0.3, () => 0.09, 0)); b.grid(pale, n, 1, side(() => 0.09, () => 0.14, 0.003)); b.grid(hull, n, 3, side(() => 0.14, (t) => sheer(t) - 0.02, 0));
    b.grid(hull, n, 1, (u, v): Vec3 => { const t = s > 0 ? 1 - u : u, y = sheer(t) - sunk * (1 - v); return [place(lines, t, y / sheer(t)), y, s * Math.max(0.004, wide(t) - 0.05)]; });
    // The rail, and a strake that takes the knocks.
    const path = (drop: number, out: number): Vec3[] => Array.from({ length: n + 1 }, (_, k): Vec3 => { const t = k / n, y = sheer(t) - drop; return [place(lines, t, y / sheer(t)), y, s * (wide(t) * mix(foot, 1, Math.pow(y / sheer(t), 0.7)) + out)]; });
    b.sweep(rail, s > 0 ? [[-0.07, -0.03], [0.025, -0.03], [0.025, 0.025], [-0.07, 0.025]] : [[-0.025, -0.03], [0.07, -0.03], [0.07, 0.025], [-0.025, 0.025]], path(0, 0));
    b.sweep(rail, s > 0 ? [[-0.01, -0.035], [0.035, -0.025], [0.035, 0.025], [-0.01, 0.035]] : [[-0.035, -0.025], [0.01, -0.035], [0.01, 0.035], [-0.035, 0.025]], path(sunk * 0.82 + 0.06, 0));
  }
  b.grid(floor, n, 2, (u, v): Vec3 => { const y = sheer(u) - sunk; return [place(lines, u, y / sheer(u)), y, mix(wide(u) - 0.03, -wide(u) + 0.03, v)]; }, { uv: (p) => [p[0], p[2]] });
  if (wide(0) > 0.1) { const o = wide(0), y = sheer(0), px = place(lines, 0, 1), f = foot * o; b.polygon(low, [[px, -0.3, -f], [px, -0.3, f], [px, 0.12, f + (o - f) * 0.2], [px, 0.12, -f - (o - f) * 0.2]], PLAIN); b.polygon(hull, [[px, 0.12, -f - (o - f) * 0.2], [px, 0.12, f + (o - f) * 0.2], [px, y, o], [px, y, -o]], PLAIN); b.polygon(hull, [[px + 0.05, y - sunk, o], [px + 0.05, y - sunk, -o], [px + 0.05, y, -o], [px + 0.05, y, o]], PLAIN); b.box(rail, [px - 0.025, y - 0.03, -o], [px + 0.07, y + 0.025, o], { bevel: 0.006 }); }
  b.tube(rail, [[place(lines, 1, 0) + 0.01, -0.25, 0], [place(lines, 1, 0.5) + 0.02, sheer(1) * 0.5, 0], [place(lines, 1, 1) + 0.02, sheer(1) + 0.1, 0]], 0.05, { segments: 7 });
}
/** Two short posts with a bar through them, for ropes. */
function bitts(b: MeshBuilder, iron: Brush, [x, y, z]: Vec3, r = 0.045): void {
  for (const s of [-1, 1]) b.lathe(iron, [x, y, z + s * 0.13], [[r, 0], [r, 0.2], [r * 1.35, 0.215], [r * 1.3, 0.25], [0, 0.26]], b.segments(10, 6));
  b.cylinder(iron, [x, y + 0.12, z - 0.24], [x, y + 0.12, z + 0.24], r * 0.5, { segments: 7 });
}
/** A house on a deck with windows all around under a roof that stands over: x0 to x1 and as wide as 2 `half`. */
function cabin(b: MeshBuilder, zone: string, x0: number, x1: number, half: number, y: number, h: number, wall: string, roof: string, { sill = 0.55, panes = 3, lean = 0.05 }: { sill?: number; panes?: number; lean?: number } = {}): void {
  const board = b.batch(zone, { finish: 'paintedWood', color: wall }), top = b.batch(zone, { finish: 'paintedWood', color: roof }), glass = b.batch(zone, { finish: 'gloss', color: '#28343a' }), trim = b.batch(zone, { finish: 'oak', color: '#8a5f38' }), s0 = y + h * sill, s1 = y + h * 0.9;
  // The walls lean in a little toward the roof.
  const at = (x: number, v: number, z: number): Vec3 => { const k = (v - y) / h * lean; return [mix(x, (x0 + x1) / 2, k), v, z * (1 - k)]; };
  const wallOf = (p: Vec2, q: Vec2, n: number): void => {
    const on = (t: number, v: number, off: number): Vec3 => { const [x, , z] = at(mix(p[0], q[0], t), v, mix(p[1], q[1], t)), dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); return [x - dz / l * off, v, z + dx / l * off]; };
    b.polygon(board, [on(0, y, 0), on(1, y, 0), on(1, y + h, 0), on(0, y + h, 0)]);
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]), m = 0.09 / long;
    for (let k = 0; k < n; k++) {
      const a = mix(m, 1 - m, k / n) + m * 0.35, c = mix(m, 1 - m, (k + 1) / n) - m * 0.35, frame = (da: number, dv: number, off: number): Vec3[] => [on(a - da, s0 - dv, off), on(c + da, s0 - dv, off), on(c + da, s1 + dv, off), on(a - da, s1 + dv, off)];
      b.polygon(trim, frame(m * 0.28, 0.025, 0.008), PLAIN); b.polygon(glass, frame(0, 0, 0.014), PLAIN);
    }
  };
  wallOf([x1, half], [x1, -half], panes); wallOf([x0, half], [x1, half], Math.max(1, Math.round((x1 - x0) / 0.75))); wallOf([x1, -half], [x0, -half], Math.max(1, Math.round((x1 - x0) / 0.75))); wallOf([x0, -half], [x0, half], 2);
  b.roundedBox(top, [x0 - 0.08, y + h - 0.02, -half - 0.08], [x1 + 0.16, y + h + 0.06, half + 0.08], 0.03, { segments: 2 });
}
const LAMP = '#d9d2ba';
/** A mast with a lamp at its head and stays to both sides. */
function mast(b: MeshBuilder, zone: string, x: number, y: number, h: number, half: number, color = '#b98d58'): void {
  const wire = b.batch(zone, { finish: 'steel', color: '#6d7173' }, 'surface', false);
  b.cylinder(b.batch(zone, { finish: 'pine', color }), [x, y, 0], [x, y + h, 0], 0.05, { top: 0.03, segments: 9 });
  for (const s of [-1, 1]) b.tube(wire, [[x - 0.5, y, s * half], [x, y + h * 0.88, 0]], 0.006, { segments: 5, caps: false });
  b.cylinder(b.batch(zone, { finish: 'gloss', color: LAMP }), [x + 0.05, y + h * 0.93, 0], [x + 0.05, y + h * 0.93 + 0.12, 0], 0.045, { segments: 9 });
}

type Hull = NonNullable<Moored['hulls']>[number];
const bluff = (half: number, stern: number, from: number, power: number) => (t: number): number => half * (t < 0.22 ? mix(stern, 1, Math.sin(t / 0.22 * Math.PI / 2)) : t < from ? 1 : Math.pow(Math.max(0.0006, 1 - Math.pow((t - from) / (1 - from), power)), 0.62));
/** What each kind measures and is painted, before a home says otherwise. */
const HULLS: Readonly<Record<Hull, { l: number; half: number; colors: readonly string[] }>> = {
  lighter: { l: 13.5, half: 1.9, colors: ['#2b2f31', '#3c3a35'] }, tug: { l: 9, half: 1.45, colors: ['#1f3d34', '#26333f'] }, launch: { l: 6.6, half: 1.05, colors: ['#e4e0d2', '#7a4f2e'] }, smack: { l: 8.2, half: 1.4, colors: ['#2f5d86', '#8c3a2c'] }, skiff: { l: 3.7, half: 0.66, colors: ['#4d6b52', '#7b5a3a'] },
};
/** Draws one hull along +x on water at y = 0. Returns where its ropes are made fast, bow and stern, and how high. */
function hullOf(b: MeshBuilder, zone: string, kind: Hull, color: string, random: () => number): { bow: Vec3; stern: Vec3 } {
  const { l, half } = HULLS[kind], iron = b.batch(zone, IRON), hemp = b.batch(zone, HEMP, 'surface', false), rubber = b.batch(zone, RUBBER);
  if (kind === 'skiff') { rowboat(b, zone, { length: l, beam: half * 2, color, seats: [-0.95, 0.1, 1].map((v) => ({ at: v, color: '#a98a62' })) }); return { bow: [l / 2 - 0.2, 0.44, 0], stern: [-l / 2 + 0.05, 0.33, 0] }; }
  if (kind === 'lighter') {
    const lines: Lines = { l, wide: bluff(half, 0.62, 0.86, 2.2), sheer: (t) => 0.82 + 0.34 * Math.pow(Math.max(0, (t - 0.72) / 0.28), 2) + 0.16 * Math.pow(Math.max(0, (0.2 - t) / 0.2), 2), foot: 0.95 }, y = 0.72, x = (t: number): number => (t - 0.5) * l;
    skin(b, zone, lines, { color, band: '#8d7434', deck: '#7d6e58', sunk: 0.12 });
    // A long hatch under boards with a tarpaulin drawn over half of it, and a low cabin at the stern.
    const coam = b.batch(zone, { finish: 'paintedWood', color: '#6e2f27' }), lid = mixed(b, zone, { finish: 'decking', color: '#8b7a5f' }, random, 0.13), h0 = x(0.27), h1 = x(0.84), arch = (z: number): number => y + 0.5 + 0.16 * (1 - Math.pow(z / (half * 0.72), 2));
    for (const s of [-1, 1]) b.box(coam, [h0, y, s * half * 0.72 - 0.03], [h1, y + 0.5, s * half * 0.72 + 0.03], { bevel: 0.008 });
    for (const px of [h0, h1]) b.prism(coam, [[px - 0.03, -half * 0.72], [px + 0.03, -half * 0.72], [px + 0.03, half * 0.72], [px - 0.03, half * 0.72]], y, y + 0.52);
    for (const [px, s] of [[h0 - 0.031, -1], [h1 + 0.031, 1]] as const) { const pts: Vec3[] = [-1, -0.5, 0, 0.5, 1].map((q): Vec3 => [px, arch(q * half * 0.72), q * half * 0.72]), face: Vec3[] = [[px, y + 0.4, half * 0.72], [px, y + 0.4, -half * 0.72], ...pts]; b.polygon(coam, s > 0 ? face : face.reverse(), PLAIN); }
    const planks = b.segments(26, 14), cut = Math.floor(planks * 0.45);
    for (let k = 0; k < planks; k++) { const a = mix(h0, h1, k / planks) + 0.008, c = mix(h0, h1, (k + 1) / planks) - 0.008, tone = lid(); if (k < cut) for (const s of [-1, 1]) b.quad(tone, s > 0 ? [a, arch(half * 0.76), half * 0.76] : [a, arch(0), 0], [c - a, 0, 0], s > 0 ? [0, arch(0) - arch(half * 0.76), -half * 0.76] : [0, arch(half * 0.76) - arch(0), -half * 0.76], PLAIN); }
    b.grid(b.batch(zone, { finish: 'canvas', color: '#4f5b4a' }), 14, 12, (u, v): Vec3 => { const z = mix(half * 0.79, -half * 0.79, v), e = Math.abs(v - 0.5) > 0.49 ? -0.3 : 0, px = mix(h0 + (h1 - h0) * cut / planks - 0.12, h1 + 0.05, u); return [px, arch(Math.min(half * 0.76, Math.abs(z))) + 0.03 + 0.018 * Math.sin(u * 21) * Math.sin(v * 9) + e, z]; });
    for (let k = 0; k < 4; k++) { const px = mix(h0 + (h1 - h0) * 0.5, h1 - 0.2, k / 3); b.tube(hemp, [-0.8, -0.76, -0.57, -0.38, -0.19, 0, 0.19, 0.38, 0.57, 0.76, 0.8].map((q): Vec3 => [px + 0.03 * q, arch(Math.min(0.76, Math.abs(q)) * half) + 0.05 - (Math.abs(q) > 0.76 ? 0.24 : 0), q * half]), 0.009, { segments: 5, caps: false }); }
    cabin(b, zone, x(0.05), x(0.2), half * 0.62, y, 0.95, '#7a6a35', '#3a3d3b', { sill: 0.5, panes: 2, lean: 0.03 });
    b.cylinder(iron, [x(0.08), y + 1, half * 0.36], [x(0.08), y + 1.62, half * 0.36], 0.05, { segments: 9 }); b.lathe(iron, [x(0.08), y + 1.62, half * 0.36], [[0.09, 0], [0.02, 0.07], [0, 0.07]], 9);
    b.box(coam, [x(0) - 0.42, -0.25, -0.035], [x(0) + 0.02, y + 0.45, 0.035], { bevel: 0.01 }); b.tube(b.batch(zone, { finish: 'pine', color: '#a57b46' }), [[x(0) - 0.2, y + 0.5, 0], [x(0.03), y + 0.72, 0.1], [x(0.045), y + 0.72, 0.22]], 0.035, { segments: 7 });
    bitts(b, iron, [x(0.92), y + 0.22, 0]); bitts(b, iron, [x(0.025), y + 0.14, 0]); coil(b, hemp, [x(0.89), y + 0.13, half * 0.36], 0.2, 5, 0.014);
    return { bow: [x(0.92), y + 0.4, half * 0.1], stern: [x(0.03), y + 0.36, 0] };
  }
  if (kind === 'tug') {
    const lines: Lines = { l, wide: bluff(half, 0.7, 0.5, 2.1), sheer: (t) => 0.7 + 0.72 * Math.pow(Math.max(0, (t - 0.35) / 0.65), 2), rake: 0.35, foot: 0.86 }, x = (t: number): number => (t - 0.5) * l, y = 0.46;
    skin(b, zone, lines, { color, band: '#8f6a2c', deck: '#6f665a', sunk: 0.26 });
    cabin(b, zone, x(0.4), x(0.62), half * 0.6, 0.55, 1.75, '#c9b27a', '#e2ddcf', { sill: 0.56, panes: 3 });
    const stack = b.batch(zone, { finish: 'gloss', color: '#23272a' }), red = b.batch(zone, { finish: 'gloss', color: '#9a2f26' });
    b.box(b.batch(zone, { finish: 'paintedWood', color: '#7a6a4a' }), [x(0.2), y, -half * 0.5], [x(0.39), y + 0.55, half * 0.5], { bevel: 0.02 });
    b.lathe(stack, [x(0.32), y + 0.5, 0], [[0.23, 0], [0.21, 0.62]], b.segments(16, 9)); b.lathe(red, [x(0.32), y + 1.12, 0], [[0.212, 0], [0.208, 0.26]], b.segments(16, 9)); b.lathe(stack, [x(0.32), y + 1.38, 0], [[0.21, 0], [0.225, 0.02], [0.205, 0.22], [0.17, 0.22], [0.17, 0.1], [0, 0.1]], b.segments(16, 9));
    mast(b, zone, x(0.645), 0.72, 2.6, half * 0.7); bitts(b, iron, [x(0.12), y + 0.06, 0], 0.06); bitts(b, iron, [x(0.86), 0.98, 0]);
    for (const t of [0.22, 0.38, 0.54, 0.7]) for (const s of [-1, 1]) { const yy = lines.sheer(t) - 0.38, z = s * (lines.wide(t) * 0.97 + 0.08); tyre(b, rubber, [x(t), yy, z], 0.27, 0.15, 16); b.tube(hemp, [[x(t), yy + 0.25, z], [x(t), lines.sheer(t) + 0.02, s * (lines.wide(t) + 0.01)]], 0.009, { segments: 5, caps: false }); }
    // A mat of old rope over its nose.
    b.ellipsoid(b.batch(zone, { finish: 'wicker', color: '#7c6a4c' }), [l / 2 - 0.02, lines.sheer(1) - 0.2, 0], [0.14, 0.32, 0.2], { segments: 14 });
    coil(b, hemp, [x(0.15), y + 0.02, half * 0.45], 0.24, 5, 0.016);
    return { bow: [x(0.86), 1.16, 0], stern: [x(0.12), y + 0.26, 0] };
  }
  if (kind === 'launch') {
    const lines: Lines = { l, wide: bluff(half, 0.82, 0.42, 1.8), sheer: (t) => 0.55 + 0.2 * Math.pow(Math.max(0, (t - 0.4) / 0.6), 2), rake: 0.5, foot: 0.82 }, x = (t: number): number => (t - 0.5) * l;
    skin(b, zone, lines, { color, band: '#7d5230', deck: '#b08a55', sunk: 0.1, line: '#8b3329' });
    cabin(b, zone, x(0.47), x(0.72), half * 0.72, 0.45, 0.72, '#f0ece0', '#7d5230', { sill: 0.42, panes: 2, lean: 0.12 });
    // Canvas on hoops over the well behind it, laced down at the edge.
    const cloth = b.batch(zone, { finish: 'canvas', color: '#36506b' }), z = half * 0.86, x0 = x(0.06), x1 = x(0.46);
    b.grid(cloth, 12, 12, (u, v): Vec3 => { const a = v * Math.PI, sag = 0.035 * Math.pow(Math.sin(u * Math.PI * 3), 2); return [mix(x0, x1, u), 0.46 + (0.62 - sag + 0.1 * u) * Math.pow(Math.sin(a), 0.62), z * Math.cos(a) * mix(0.96, 1, u)]; });
    b.polygon(cloth, [[x0, 0.46, -z * 0.96], ...Array.from({ length: 13 }, (_, k): Vec3 => { const a = Math.PI * (k / 12); return [x0, 0.46 + 0.62 * Math.pow(Math.sin(a), 0.62), z * 0.96 * Math.cos(a)]; }).slice(0, -1)], PLAIN);
    for (const u of [0.02, 0.35, 0.68, 0.98]) b.tube(b.batch(zone, HEMP, 'surface', false), Array.from({ length: 11 }, (_, k): Vec3 => { const a = k / 10 * Math.PI; return [mix(x0, x1, u), 0.462 + (0.63 + 0.1 * u) * Math.pow(Math.sin(a), 0.62), z * Math.cos(a) * 1.005]; }), 0.007, { segments: 5, caps: false });
    bitts(b, iron, [x(0.88), 0.55, 0], 0.028); for (const s of [-1, 1]) b.ellipsoid(b.batch(zone, { finish: 'plastic', color: '#d8d4c6' }), [x(0.3), 0.34, s * (half + 0.09)], [0.085, 0.2, 0.085], { segments: 10 });
    return { bow: [x(0.88), 0.66, 0], stern: [x(0.02), 0.56, half * 0.5] };
  }
  const lines: Lines = { l, wide: bluff(half, 0.74, 0.45, 2), sheer: (t) => 0.72 + 0.62 * Math.pow(Math.max(0, (t - 0.4) / 0.6), 2) + 0.1 * Math.pow(Math.max(0, (0.25 - t) / 0.25), 2), rake: 0.6, foot: 0.84 }, x = (t: number): number => (t - 0.5) * l, y = 0.42;
  skin(b, zone, lines, { color, band: '#e0d9c6', deck: '#8b8172', sunk: 0.34 });
  cabin(b, zone, x(0.14), x(0.36), half * 0.55, y, 1.8, '#ece7d9', '#b5543a', { sill: 0.56, panes: 3 });
  mast(b, zone, x(0.62), y + 0.05, 3.6, half * 0.86); b.tube(b.batch(zone, { finish: 'pine', color: '#b98d58' }), [[x(0.61), y + 0.9, 0], [x(0.38), y + 2.5, 0.1]], 0.035, { segments: 7 }); b.tube(hemp, [[x(0.62), y + 3.3, 0], [x(0.385), y + 2.48, 0.1]], 0.007, { segments: 5, caps: false });
  // Boxes for the catch, a heap of net with corks, a drum to haul it.
  for (let k = 0; k < 4; k++) { const c = b.batch(zone, { finish: 'plastic', color: ['#c9732e', '#3f7a8c', '#c9732e', '#d0cdbf'][k]! }), px = x(0.45) + (k % 2) * 0.05, py = y + 0.02 + (k % 3) * 0.24, pz = k === 3 ? -0.35 : 0.38; b.box(c, [px - 0.36, py, pz - 0.21], [px + 0.36, py + 0.22, pz + 0.21], { bevel: 0.015, skip: ['T'] }); b.quad(c, [px - 0.33, py + 0.03, pz + 0.18], [0.66, 0, 0], [0, 0, -0.36], PLAIN); }
  const net = b.batch(zone, { finish: 'wicker', color: '#3e6b62' }), cork = b.batch(zone, { finish: 'plastic', color: '#d38b3a' });
  b.grid(net, 16, 6, (u, v): Vec3 => { const a = u * 2 * Math.PI, r = 1 - v * v, k = 1 + 0.12 * Math.sin(a * 3 + v * 5) + 0.06 * Math.sin(a * 7); return [x(0.72) + Math.cos(a) * 0.48 * r * k, y + 0.1 + 0.34 * Math.sqrt(v) * (1 + 0.1 * Math.sin(a * 4)) - 0.03, -Math.sin(a) * 0.4 * r * k]; }, { closed: true });
  for (let k = 0; k < 9; k++) { const a = k * 0.7; b.ellipsoid(cork, [x(0.72) + Math.cos(a) * 0.36, y + 0.32 - 0.02 * k, Math.sin(a) * 0.28], [0.05, 0.035, 0.035], { segments: 7 }); }
  b.cylinder(iron, [x(0.54), y + 0.5, -half * 0.5], [x(0.54), y + 0.5, half * 0.5], 0.09, { segments: 12 }); for (const s of [-1, 1]) { b.cylinder(iron, [x(0.54), y + 0.5, s * half * 0.5 - 0.015], [x(0.54), y + 0.5, s * half * 0.5 + 0.015], 0.2, { segments: 14 }); b.box(iron, [x(0.54) - 0.03, y, s * half * 0.56 - 0.02], [x(0.54) + 0.03, y + 0.56, s * half * 0.56 + 0.02], LOOSE); }
  for (const s of [-1, 1]) { b.ellipsoid(cork, [x(0.52), 0.42, s * (half + 0.12)], [0.15, 0.19, 0.15], { segments: 12 }); b.tube(hemp, [[x(0.52), 0.6, s * (half + 0.12)], [x(0.52), lines.sheer(0.52) + 0.03, s * half]], 0.008, { segments: 5, caps: false }); }
  bitts(b, iron, [x(0.87), 0.86, 0]);
  return { bow: [x(0.87), 1.04, 0], stern: [x(0.05), 0.82, half * 0.5] };
}

/** Boats that lie along a quay, one behind the other and none like the next, each on two ropes. */
export function buildMoored(g: Garden, { item, i }: Entry, lake: Lake): void {
  const { b, house } = g, { from, to, hulls = ['lighter', 'skiff', 'tug'], y: edge, colors = [], ropes = true } = item as unknown as Moored, long = gap(from, to), turn = alongLine(from, to), random = g.random(i, 'moored'), dir: Vec2 = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  const need = hulls.reduce((sum, k) => sum + (HULLS[k]?.l ?? 0) + 1, -1);
  if (hulls.some((k) => !HULLS[k])) { g.problem(`moored ${i} has a hull that is none of ${Object.keys(HULLS).join(', ')}`); return; }
  if (need > long + 0.5) { g.problem(`moored ${i}: ${hulls.length} boats need ${need.toFixed(1)} m of quay and have ${long.toFixed(1)}`); return; }
  // They lie on the side where the water is.
  const middle = toward(from, to, 0.5), side = ([1, -1] as const).find((s) => lake.at(middle[0] - dir[1] * s * 1.6, middle[1] + dir[0] * s * 1.6) !== null);
  if (side === undefined) { g.problem(`moored ${i} has no water beside its quay`); return; }
  const free = (long - need) / hulls.length, high = edge === undefined ? g.standAt(middle[0] + dir[1] * side * 0.6, middle[1] - dir[0] * side * 0.6) : g.up(edge);
  let s = free / 2;
  hulls.forEach((kind, k) => {
    const { l, half, colors: own } = HULLS[kind], off = half + 0.3 + random() * 0.15, c: Vec2 = [from[0] + dir[0] * (s + l / 2) - dir[1] * side * off, from[1] + dir[1] * (s + l / 2) + dir[0] * side * off], water = lake.at(...c), flip = kind !== 'skiff' && random() < 0.35, way = turn + (flip ? 180 : 0) + (random() - 0.5) * 1.6, a = way * Math.PI / 180;
    s += l + 1 + free;
    if (water === null) { g.problem(`moored ${i}: its ${kind} lies on land`); return; }
    const zone = house.yardAt(...c), hemp = b.batch(zone, HEMP, 'surface', false), iron = b.batch(zone, IRON), out = (p: Vec3): Vec3 => [c[0] + p[0] * Math.cos(a) + p[2] * Math.sin(a), water + p[1], c[1] - p[0] * Math.sin(a) + p[2] * Math.cos(a)];
    let fast: { bow: Vec3; stern: Vec3 } | null = null;
    b.place([c[0], water, c[1]], way, () => { fast = hullOf(b, zone, kind, colors[k] ?? own[Math.floor(random() * own.length)]!, random); b.collider([-l / 2, 0, -half], [l / 2, 1, half]); }, { pitch: (random() - 0.5) * 1.2 });
    g.take('object', slab(c, l, half * 2, way), i);
    if (!ropes || !fast) return;
    for (const [end, ahead] of [[(fast as { bow: Vec3 }).bow, 1.1], [(fast as { stern: Vec3 }).stern, -1.1]] as const) {
      const p = out(end), t = (p[0] - from[0]) * dir[0] + (p[2] - from[1]) * dir[1] + ahead * (flip ? -1 : 1) * (kind === 'skiff' ? 0.4 : 1), q: Vec2 = [from[0] + dir[0] * t + dir[1] * side * 0.32, from[1] + dir[1] * t - dir[0] * side * 0.32];
      // A ring in the stones, near the edge.
      b.place([q[0], high, q[1]], turn, () => { b.box(iron, [-0.07, -0.01, -0.07], [0.07, 0.014, 0.07], { ...LOOSE, bevel: 0.004 }); b.tube(iron, Array.from({ length: 12 }, (_, j): Vec3 => { const e = j / 12 * 2 * Math.PI; return [Math.cos(e) * 0.07, 0.03 + Math.max(0, Math.sin(e)) * 0.02, (0.07 - Math.sin(e) * 0.07) * -side]; }), 0.01, { segments: 6, closed: true }); });
      const brink: Vec3 = [q[0] - dir[1] * side * 0.4, high + 0.012, q[1] + dir[0] * side * 0.4];
      b.tube(hemp, [[q[0], high + 0.04, q[1]], brink], 0.014, { segments: 5, caps: false }); rope(b, hemp, brink, p, Math.min(0.3, gap([brink[0], brink[2]], [p[0], p[2]]) * 0.08), 0.014);
    }
  });
}

/** Posts with two bars along a line, for a ferry and a stage. */
function railing(b: MeshBuilder, brush: Brush, path: readonly Vec3[], h = 1.05): void {
  for (const lift of [h, h * 0.52]) b.tube(brush, path.map(([x, y, z]): Vec3 => [x, y + lift, z]), lift === h ? 0.022 : 0.014, { segments: 7 });
  for (let k = 0; k + 1 < path.length; k++) { const p = path[k]!, q = path[k + 1]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[2] - p[2]) / 1.3)); for (let m = 0; m < n + (k + 2 === path.length ? 1 : 0); m++) { const t = m / n, at: Vec3 = [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)]; b.cylinder(brush, at, [at[0], at[1] + h, at[2]], 0.018, { segments: 7, bevel: 0 }); } }
}
/** A ring to throw to whoever fell in. It hangs flat against what is behind it, facing +z. */
function lifebuoy(b: MeshBuilder, zone: string, at: Vec3): void {
  const red = b.batch(zone, { finish: 'plastic', color: '#c4432c' }), white = b.batch(zone, { finish: 'plastic', color: '#ece8dc' }), arc = (from: number, to: number): Vec3[] => Array.from({ length: 6 }, (_, k): Vec3 => { const a = mix(from, to, k / 5); return [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0]; });
  b.place(at, 0, () => { for (let k = 0; k < 8; k++) b.tube(k % 2 ? white : red, arc(k * Math.PI / 4, (k + 1) * Math.PI / 4), 0.056, { segments: 9, caps: false }); });
}

/** A small ferry that goes back and forth: the same at both ends, a ramp up at each, a house for whoever steers on one side, benches under a roof on the other. */
export function buildFerry(g: Garden, { item, i }: Entry, surface: number | null): void {
  const { b, house } = g, { at, rot = 0, l = 15, w = 4.8, color = '#24507a', house: walls = '#ece7da', trim = '#c9742e', open = false } = item as unknown as Ferry;
  if (surface === null) { g.problem(`ferry ${i} lies on no water`); return; }
  if (l < 9 || l > 30 || w < 3.4 || w > 9) { g.problem(`ferry ${i} measures ${l} by ${w} m, it can be 9 to 30 by 3.4 to 9`); return; }
  const zone = house.yardAt(...at), hull = b.batch(zone, { finish: 'paintedWood', color }), low = b.batch(zone, { finish: 'paintedWood', color: boot(color) }), pale = b.batch(zone, { finish: 'paintedWood', color: walls }), mark = b.batch(zone, { finish: 'gloss', color: trim }), deck = b.batch(zone, { finish: 'asphalt', color: '#5d6163' }), zinc = b.batch(zone, ZINC), iron = b.batch(zone, IRON), wood = b.batch(zone, { finish: 'decking', color: '#a07a4c' }), rubber = b.batch(zone, RUBBER);
  const half = w / 2, y = 0.74, e = l / 2 - 1.2;
  b.place([at[0], surface, at[1]], rot, () => {
    // The hull is a long tank whose ends rise out of the water.
    const n = b.segments(18, 10), keel = (x: number): number => -0.3 + 0.75 * Math.pow(Math.max(0, (Math.abs(x) - e + 1.6) / 1.6), 1.7);
    for (const s of [1, -1]) {
      const side = (y0: (x: number) => number, y1: number, out: number) => (u: number, v: number): Vec3 => { const x = mix(-e, e, s > 0 ? u : 1 - u); return [x, Math.min(y1, mix(y0(x), y1, v)), s * (half + out)]; };
      b.grid(low, n, 1, side(keel, 0.16, 0)); b.grid(hull, n, 1, side((x) => Math.max(0.16, keel(x)), y, 0.001)); b.box(rubber, [-e, y - 0.2, s * half - 0.01], [e, y - 0.05, s * half + 0.07], { ...LOOSE, bevel: 0.02 });
      // Solid sides to the height of a hip, with a rail over them.
      const z = s * (half - 0.05), x0 = -e + 0.9, x1 = e - 0.9; b.box(pale, [x0, y, z - 0.035], [x1, y + 0.72, z + 0.035], { bevel: 0.012 }); b.box(mark, [x0 + 0.02, y + 0.5, z - 0.038], [x1 - 0.02, y + 0.62, z + 0.038], LOOSE); b.tube(zinc, [[x0, y + 0.7, z], [x0 + 0.12, y + 1.02, z], [x1 - 0.12, y + 1.02, z], [x1, y + 0.7, z]], 0.022, { segments: 7 });
      for (let k = 1, m = Math.round((x1 - x0) / 1.6); k < m; k++) b.cylinder(zinc, [mix(x0, x1, k / m), y + 0.72, z], [mix(x0, x1, k / m), y + 1.02, z], 0.016, { segments: 6, bevel: 0 });
      for (const px of [-e + 0.45, e - 0.45]) bitts(b, iron, [px, y, s * (half - 0.32)], 0.04);
      // Ramps: one is let down when it has landed.
      const down = open && s > 0, tip = down ? -9 : 62, a = tip * Math.PI / 180, long = 1.9, dx = Math.cos(a) * long, dy = Math.sin(a) * long, r = half - 0.5, foot: Vec3 = [s * e, y - 0.02, s * r];
      b.quad(deck, foot, [0, 0, -2 * s * r], [s * dx, dy, 0]); b.quad(hull, [s * e + s * 0.06 * Math.sin(a), y - 0.1, -s * r], [0, 0, 2 * s * r], [s * dx, dy, 0]);
      for (const q of [-1, 1]) { b.along([s * e, y - 0.04, q * r], [s * (e + dx), y - 0.04 + dy, q * r], (k) => b.box(iron, [-0.045, 0, -0.045], [0.045, k, 0.045], LOOSE)); const head: Vec3 = [s * (e - 0.35), y + 2.1, q * (half - 0.18)]; b.cylinder(zinc, [head[0], y, head[2]], head, 0.05, { segments: 9 }); b.tube(iron, [[head[0], head[1] - 0.05, head[2]], [s * (e + dx * 0.94), y + dy * 0.94, q * (r + 0.02)]], 0.01, { segments: 5, caps: false }); }
      b.box(mark, [Math.min(s * (e + dx * 0.98), s * (e + dx * 0.98) + 0.03), y + dy * 0.98 - 0.05, -r], [Math.max(s * (e + dx * 0.98), s * (e + dx * 0.98) + 0.03), y + dy * 0.98 + 0.03, r], LOOSE);
    }
    b.grid(low, n, 1, (u, v): Vec3 => { const x = mix(e, -e, u); return [x, keel(x), mix(half, -half, v)]; });
    for (const s of [1, -1]) b.quad(hull, [s * e, keel(e), s * half], [0, 0, -2 * s * half], [0, y - keel(e), 0], PLAIN);
    b.quad(deck, [-e, y, half], [2 * e, 0, 0], [0, 0, -w]);
    // White lines keep a lane free for bicycles and carts.
    for (const z of [-half + 1.55, half * 0.36]) for (let x = -e + 0.5; x < e - 1; x += 1.5) b.quad(pale, [x, y + 0.006, z + 0.04], [0.8, 0, 0], [0, 0, -0.08], PLAIN);
    b.place([0, y, -half + 0.78], 0, () => {
      // The house stands on a box of an engine room, reached by three rungs, so that one sees over a van.
      b.box(pale, [-1.5, 0, -0.68], [1.5, 1.25, 0.62], { bevel: 0.02 }); b.box(mark, [-1.52, 1.02, -0.7], [1.52, 1.12, 0.64], LOOSE); cabin(b, zone, -1, 1, 0.62, 1.25, 1.95, walls, trim, { sill: 0.46, panes: 2, lean: 0.06 });
      b.cylinder(iron, [-1.28, 1.25, 0.1], [-1.28, 2.5, 0.1], 0.075, { segments: 10 }); lifebuoy(b, zone, [0, 0.55, 0.68]); for (const v of [0.3, 0.6, 0.9]) b.tube(zinc, [[1.5, v, -0.2], [1.62, v, -0.2], [1.62, v, 0.2], [1.5, v, 0.2]], 0.014, { segments: 6 });
      b.cylinder(zinc, [0.2, 3.24, 0], [0.2, 4.7, 0], 0.03, { segments: 8 }); b.cylinder(b.batch(zone, { finish: 'gloss', color: LAMP }), [0.2, 4.7, 0], [0.2, 4.84, 0], 0.05, { segments: 9 }); b.box(zinc, [0.14, 4.1, -0.42], [0.26, 4.15, 0.42], LOOSE);
      b.grid(b.batch(zone, { finish: 'cotton', color: trim }, 'thin'), 7, 1, (u, v): Vec3 => [0.17 - u * 0.62, 4.62 - v * mix(0.36, 0.26, u) - 0.03 * u, 0.05 * Math.sin(u * 6)]);
    });
    b.place([0, y, half - 0.62], 0, () => {
      for (const x of [-2.1, 0, 2.1]) { b.cylinder(zinc, [x, 0, 0.42], [x, 2.25, 0.42], 0.03, { segments: 8 }); b.cylinder(zinc, [x, 0, -0.42], [x, 2.35, -0.42], 0.03, { segments: 8 }); }
      b.along([0, 2.24, 0.62], [0, 2.4, -0.66], (long) => b.box(b.batch(zone, { finish: 'corrugated', color: '#b9bdb9' }), [-2.35, 0, -0.02], [2.35, long, 0.02], { bake: false }));
      for (const z of [0.04, 0.17, 0.3]) b.box(wood, [-2, 0.44, z - 0.055], [2, 0.475, z + 0.055], { ...LOOSE, bevel: 0.006 }); for (const v of [0.66, 0.82]) b.box(wood, [-2, v - 0.05, 0.385], [2, v + 0.05, 0.415], { ...LOOSE, bevel: 0.006 }); for (const x of [-1.8, 0, 1.8]) b.box(iron, [x - 0.02, 0, 0], [x + 0.02, 0.44, 0.34], LOOSE);
    });
    b.collider([-l / 2, 0, -half], [l / 2, y + 0.9, half]);
  });
  g.take('object', slab(at, l, w, rot), i);
}

/** Where a ferry lands: a raft between tall piles that rises and falls with the water, a bridge down to it from the bank, a shelter with a bench. */
export function buildLandingStage(g: Garden, { item, i }: Entry, lake: Lake): void {
  const { b, house } = g, { from, to, w = 7, d = 3.2, color = '#8f8672', shelter = true, board = '#2f5b72', tyres = true } = item as unknown as LandingStage, long = gap(from, to), turn = alongLine(from, to), a = turn * Math.PI / 180, water = lake.at(...to), high = item.y === undefined ? g.standAt(...from) + 0.05 : g.up(item.y);
  if (water === null) { g.problem(`landing-stage ${i} has no water under its raft`); return; }
  if (long < d / 2 + 2.5) { g.problem(`landing-stage ${i}: its bridge would be ${(long - d / 2).toFixed(1)} m long, it needs 2.5`); return; }
  const zone = house.yardAt(...to), random = g.random(i, 'stage'), tone = mixed(b, zone, { finish: 'decking', color }, random, 0.1), zinc = b.batch(zone, ZINC), iron = b.batch(zone, IRON), side = b.batch(zone, { finish: 'paintedWood', color: '#54585a' }), rubber = b.batch(zone, RUBBER), hemp = b.batch(zone, HEMP, 'surface', false), pile = b.batch(zone, { finish: woodFinish('#6a5b49'), color: '#6a5b49' }), wet = b.batch(zone, { finish: woodFinish('#6a5b49'), color: '#33372f' }), y = 0.52, x0 = -d / 2, out = d / 2, half = w / 2, level = high - water, span = long - d / 2;
  // Seen from the raft: +x leads away from the bank.
  b.place([to[0], water, to[1]], turn, () => {
    b.box(side, [x0 + 0.04, -0.25, -half + 0.04], [out - 0.04, y - 0.05, half - 0.04], { bevel: 0.02, skip: ['B'] });
    for (let k = 0, n = Math.round(w / 0.145); k < n; k++) b.box(tone(), [x0, y - 0.04, mix(-half, half, k / n) + 0.003], [out, y, mix(-half, half, (k + 1) / n) - 0.003], { ...LOOSE, bevel: 0.004 });
    b.occluder([x0, 0, -half], [out, y - 0.01, half]);
    b.box(b.batch(zone, { finish: 'paintedWood', color: '#d6a531' }), [out - 0.16, y, -half + 0.1], [out - 0.06, y + 0.004, half - 0.1], LOOSE);
    b.box(rubber, [out, y - 0.3, -half + 0.05], [out + 0.09, y - 0.08, half - 0.05], { ...LOOSE, bevel: 0.03 });
    if (tyres) for (const z of [-half * 0.72, -half * 0.24, half * 0.24, half * 0.72]) { b.place([out + 0.17, y - 0.28, z], 90, () => tyre(b, rubber, [0, 0, 0], 0.3, 0.16, 18)); b.tube(hemp, [[out + 0.17, y - 0.02, z], [out - 0.02, y + 0.012, z]], 0.01, { segments: 5 }); }
    // Tall piles in collars hold the raft where it is.
    for (const z of [-half - 0.17, half + 0.17]) for (const x of [x0 + 0.5, out - 0.5]) {
      const p: Vec2 = [to[0] + x * Math.cos(a) + z * Math.sin(a), to[1] - x * Math.sin(a) + z * Math.cos(a)], foot = Math.min(lake.bed(...p) - water, -0.6) - 0.3, top = Math.max(2, level + 1.3), r = 0.13;
      b.cylinder(wet, [x, foot, z], [x, 0.34, z], r + 0.002, { segments: b.segments(14, 8), bevel: 0 }); b.cylinder(pile, [x, 0.34, z], [x, top, z], r, { segments: b.segments(14, 8), bevel: 0.015 }); b.lathe(zinc, [x, top - 0.01, z], [[r + 0.02, 0], [r + 0.02, 0.03], [0, 0.17]], b.segments(14, 8));
      b.box(iron, [x - 0.2, y - 0.16, Math.min(z, z - Math.sign(z) * 0.02) - 0.16], [x + 0.2, y - 0.09, z + 0.16], { ...LOOSE, bevel: 0.01 });
    }
    // The bridge: two trussed sides, boards with a lath on every other one, hinges above and small wheels below.
    const fall = (x: number): number => mix(y + 0.09, level, (x0 + 0.5 - x) / (span + 0.5)), c = -span - d / 2, e = x0 + 0.5, bw = 0.78, planks = Math.round((e - c) / 0.16);
    for (let k = 0; k < planks; k++) { const p = mix(c, e, k / planks), q = mix(c, e, (k + 1) / planks) - 0.006; b.along([p, fall(p), 0], [q, fall(q), 0], (l) => b.box(tone(), [-bw, 0, -0.016], [bw, l, 0.016], LOOSE)); if (k % 2 === 0) b.box(iron, [(p + q) / 2 - 0.015, fall((p + q) / 2) - 0.002, -bw + 0.1], [(p + q) / 2 + 0.015, fall((p + q) / 2) + 0.045, bw - 0.1], LOOSE); }
    for (const s of [-1, 1]) {
      const z = s * (bw + 0.03), n = Math.max(2, Math.round((e - c) / 1.2)), at = (k: number, up: number): Vec3 => { const x = mix(c, e, k / n); return [x, fall(x) + up, z]; };
      for (const up of [-0.03, 1.02]) b.tube(zinc, [at(0, up), at(n, up)], 0.028, { segments: 8 }); b.tube(zinc, [at(0, 0.5), at(n, 0.5)], 0.014, { segments: 6 });
      for (let k = 0; k <= n; k++) b.tube(zinc, [at(k, -0.03), at(k, 1.02)], 0.019, { segments: 7, caps: false }); for (let k = 0; k < n; k++) b.tube(zinc, k % 2 ? [at(k, 1), at(k + 1, 0)] : [at(k, 0), at(k + 1, 1)], 0.012, { segments: 6, caps: false });
      b.cylinder(rubber, [e - 0.1, y + 0.06, s * bw - 0.03], [e - 0.1, y + 0.06, s * bw + 0.03], 0.06, { segments: 12 });
      const p = mix(c, e, 0.5); b.collider([c, fall(c) - 0.2, z - 0.04], [e, Math.max(fall(c), fall(p)) + 1, z + 0.04]);
    }
    // A sill of stone where it begins.
    b.box(b.batch(zone, { finish: 'concrete', color: '#a7a297' }), [c - 0.45, level - 0.5, -bw - 0.25], [c + 0.02, level + 0.01, bw + 0.25], { bevel: 0.015 });
    const gate = bw + 0.12; railing(b, zinc, [[x0 + 0.06, y, gate], [x0 + 0.06, y, half - 0.06], [out - 0.9, y, half - 0.06]]); railing(b, zinc, [[x0 + 0.06, y, -gate], [x0 + 0.06, y, -half + 0.06], [out - 0.9, y, -half + 0.06]]);
    for (const s of [-1, 1]) bitts(b, iron, [out - 0.4, y, s * (half - 0.45)], 0.05);
    b.place([x0 + 0.1, y + 0.62, half * 0.72], 90, () => lifebuoy(b, zone, [0, 0, 0.09]));
    b.cylinder(zinc, [x0 + 0.2, y, -gate - 0.12], [x0 + 0.2, y + 2.9, -gate - 0.12], 0.032, { segments: 8 }); b.box(b.batch(zone, { finish: 'gloss', color: board }), [x0 + 0.17, y + 2.3, -gate - 0.72], [x0 + 0.2, y + 2.86, -gate - 0.02], { bevel: 0.006 }); b.box(b.batch(zone, { finish: 'gloss', color: '#ece7da' }), [x0 + 0.2, y + 2.52, -gate - 0.64], [x0 + 0.206, y + 2.6, -gate - 0.1], LOOSE);
    if (shelter && w >= 6) b.place([x0 + 0.72, y, -half * 0.58 - 0.24], 90, () => {
      // Glass on three sides, its back to the bank.
      const frame = b.batch(zone, { finish: 'gloss', color: '#46545a' }), pane = b.batch(zone, { finish: 'gloss', color: '#dbe9e4' }, 'glass', false), wood = b.batch(zone, { finish: 'decking', color: '#a07a4c' }), sw = Math.min(1.25, half - gate - 0.35) , sd = 0.52, h = 2.2;
      for (const [x, z] of [[-sw, -sd], [sw, -sd], [-sw, sd], [sw, sd]] as const) b.box(frame, [x - 0.03, 0, z - 0.03], [x + 0.03, h, z + 0.03], { ...LOOSE, bevel: 0.006 });
      b.box(frame, [-sw - 0.12, h, -sd - 0.12], [sw + 0.12, h + 0.08, sd + 0.2], { bevel: 0.02 });
      b.quad(pane, [-sw, 0.25, -sd], [2 * sw, 0, 0], [0, h - 0.35, 0]); for (const s of [-1, 1]) b.quad(pane, [s * sw, 0.25, s * sd], [0, 0, -2 * s * sd], [0, h - 0.35, 0]);
      for (const z of [-sd + 0.12, -sd + 0.25]) b.box(wood, [-sw + 0.06, 0.45, z - 0.055], [sw - 0.06, 0.485, z + 0.055], { ...LOOSE, bevel: 0.006 }); for (const x of [-sw * 0.7, sw * 0.7]) b.box(frame, [x - 0.02, 0, -sd + 0.06], [x + 0.02, 0.45, -sd + 0.28], LOOSE);
      b.collider([-sw, 0, -sd - 0.04], [sw, h, -sd + 0.3]);
    });
  });
  const local = (x: number, z: number): Vec2 => [to[0] + x * Math.cos(a) + z * Math.sin(a), to[1] - x * Math.sin(a) + z * Math.cos(a)];
  stand(g, { outline: [local(x0, half), local(out, half), local(out, -half), local(x0, -half)], holes: [] }, water + y, 0.25);
  // The bridge slopes: people go down it in short level stretches.
  const steps = Math.max(2, Math.ceil(Math.abs(level - y) / 0.14)), c = -span - d / 2;
  for (let k = 0; k < steps; k++) { const p = mix(c, x0 + 0.1, k / steps), q = mix(c, x0 + 0.1, (k + 1) / steps); stand(g, { outline: [local(p, 0.7), local(q, 0.7), local(q, -0.7), local(p, -0.7)], holes: [] }, water + mix(level, y + 0.05, (k + 0.5) / steps), 0.1); }
  g.take('deck', slab(to, d, w + 0.6, turn), i); g.take('deck', slab(toward(from, to, 0.5), long, 1.7, turn), i);
}

/** The gates of a lock: two leaves that lean against each other, planked and strapped, with a foot board on top, and on narrow ones the long beams that people push. */
export function buildLockGate(g: Garden, { item, i }: Entry, lake: Lake): void {
  const { b, house } = g, { at, rot = 0, w = 5.2, h, ajar = 0, color = '#3a3f3c', beam = '#efe9da', walls = 1 } = item as unknown as LockGate, water = lake.at(...at);
  if (water === null) { g.problem(`lock-gate ${i} stands in no water`); return; }
  if (w < 2.4 || w > 26) { g.problem(`lock-gate ${i} is ${w} m wide, it can be 2.4 to 26`); return; }
  const zone = house.yardAt(...at), a = rot * Math.PI / 180, half = w / 2, bank = item.y === undefined ? Math.max(...[-1, 1].map((s) => g.standAt(at[0] + s * (half + 1.6) * Math.cos(a), at[1] - s * (half + 1.6) * Math.sin(a)))) : g.up(item.y), top = h ?? Math.max(0.7, bank - water + 0.12), rise = 20 * Math.PI / 180, leaf = half / Math.cos(rise), narrow = w <= 8, thick = narrow ? 0.24 : 0.42, foot = -0.6;
  const wood = b.batch(zone, { finish: woodFinish('#4a4238'), color }), plank = b.batch(zone, { finish: 'decking', color: blend(color, '#6b5b45', 0.4) }), wet = b.batch(zone, { finish: 'decking', color: blend(color, '#2b3a28', 0.55) }), white = b.batch(zone, { finish: 'paintedWood', color: beam }), iron = b.batch(zone, IRON), zinc = b.batch(zone, ZINC), stone = b.batch(zone, { finish: 'ashlar', color: '#99948a' }), board = b.batch(zone, { finish: 'decking', color: '#97876c' });
  b.place([at[0], water, at[1]], rot, () => {
    for (const s of [-1, 1]) {
      if (walls > 0) { const ground = bank - water, x0 = s > 0 ? half : -half - walls, x1 = s > 0 ? half + walls : -half; b.box(stone, [x0, -1, -1.5], [x1, ground - 0.24, 1.9], { bevel: 0.02 }); b.box(b.batch(zone, { finish: 'concrete', color: '#b5afa2' }), [x0 - 0.03, ground - 0.24, -1.53], [x1 + 0.03, ground + 0.03, 1.93], { bevel: 0.03 }); }
      // Each leaf turns about its heel post. Shut, both point against the higher water, toward -z; open they lie along the walls there.
      b.place([s * half, 0, 0], s > 0 ? 160 - ajar : 20 + ajar, () => {
        const z0 = -thick / 2, z1 = thick / 2, out = s > 0 ? -1 : 1, long = leaf - 0.015, post = narrow ? 0.17 : 0.26;
        // Local +x runs along the leaf, and `out` tells which face looks at the lower water.
        b.cylinder(wood, [0.02, foot, 0], [0.02, top + (narrow ? 0.34 : 0.1), 0], post * 0.8, { segments: b.segments(12, 8), bevel: 0.02 }); b.box(wood, [long - post, foot, z0], [long, top + 0.02, z1], { bevel: 0.015 });
        for (const y of [foot + 0.08, 0.32, ...(top > 1.3 ? [top * 0.55] : []), ...(top > 3 ? [top * 0.32, top * 0.78] : []), top - 0.14]) b.box(wood, [post * 0.7, y - 0.1, out > 0 ? 0 : z0], [long - post, y + 0.1, out > 0 ? z1 : 0], { ...LOOSE, bevel: 0.012 });
        const n = Math.max(6, Math.round((long - post) / 0.24)), back = out > 0 ? [z0 + 0.03, 0.0] : [0.0, z1 - 0.03];
        for (let k = 0; k < n; k++) { const p = mix(post * 0.7, long - post, k / n) + 0.004, q = mix(post * 0.7, long - post, (k + 1) / n) - 0.004; b.box(plank, [p, 0.3, back[0]!], [q, top - 0.03, back[1]!], { ...LOOSE, upright: true }); b.box(wet, [p, foot, back[0]!], [q, 0.3, back[1]!], { ...LOOSE, upright: true, skip: ['T'] }); }
        // A brace from the foot of the heel to the head of the other post, iron straps at the corners with their bolts.
        const face = out * (thick / 2 + 0.004); b.along([post, 0.05, out * thick * 0.3], [long - post, top - 0.22, out * thick * 0.3], (l) => b.box(wood, [-0.07, 0, -0.05], [0.07, l, 0.05], LOOSE));
        for (const y of [0.34, top - 0.14]) for (const [p, q] of [[-0.02, 0.62], [long - 0.5, long + 0.004]] as const) { b.box(iron, [p, y - 0.035, Math.min(face, face + out * 0.014)], [q, y + 0.035, Math.max(face, face + out * 0.014)], { ...LOOSE, bevel: 0.003 }); for (const t of [0.15, 0.5, 0.85]) b.ellipsoid(iron, [mix(p, q, t), y, face + out * 0.018], [0.018, 0.018, 0.012], { segments: 7 }); }
        // The foot board along its top with a rail on one side.
        const by = top + 0.05, z = -out * (thick / 2 + 0.16); for (const k of [0, 1]) b.box(board, [0.12, by - 0.045, z - 0.16 + k * 0.165], [long - 0.02, by, z - 0.005 + k * 0.165], { ...LOOSE, bevel: 0.006 });
        for (let k = 0, m = Math.max(2, Math.round(long / 1.1)); k <= m; k++) { const x = mix(0.2, long - 0.1, k / m); b.box(iron, [x - 0.02, by - 0.09, Math.min(z - 0.15, z1)], [x + 0.02, by - 0.045, Math.max(z + 0.15, z0)], LOOSE); b.tube(zinc, [[x, by - 0.05, z - out * 0.15], [x, by + 0.98, z - out * 0.17]], 0.016, { segments: 7 }); }
        for (const up of [0.52, 0.98]) b.tube(zinc, [[0.2, by + up, z - out * (0.15 + 0.02 * up)], [long - 0.1, by + up, z - out * (0.15 + 0.02 * up)]], up > 0.9 ? 0.02 : 0.012, { segments: 7 });
        // A rack on a post lifts the paddle: a toothed bar between two cheeks, a pinion, a square end for the key.
        const rx = long * 0.56, ry = top + (narrow ? 0.34 : 0.1); for (const q of [-0.07, 0.07]) b.box(iron, [rx + q - 0.012, top - 0.05, -0.045], [rx + q + 0.012, ry + 0.52, 0.045], LOOSE); b.box(zinc, [rx - 0.028, top - 0.3, -0.012], [rx + 0.028, ry + 0.78, 0.012], LOOSE); for (let k = 0; k < 16; k++) b.box(zinc, [rx + 0.028, top + k * 0.045 + 0.05, -0.012], [rx + 0.044, top + k * 0.045 + 0.072, 0.012], LOOSE);
        b.cylinder(iron, [rx + 0.085, ry + 0.36, -0.12], [rx + 0.085, ry + 0.36, 0.1], 0.02, { segments: 8 }); b.cylinder(iron, [rx + 0.085, ry + 0.36, -0.03], [rx + 0.085, ry + 0.36, 0.03], 0.055, { segments: 12 }); b.box(iron, [rx + 0.068, ry + 0.343, 0.1], [rx + 0.102, ry + 0.377, 0.17], LOOSE);
        if (narrow) {
          // The beam that balances the leaf reaches back over the bank, thick at its end and white there, so that one finds it in the dark.
          const reach = Math.min(3.4, 1.3 + w * 0.34), yy = top + 0.34, path = [long * 0.72, 0.1, -reach * 0.35, -reach] as const, size = [0.075, 0.12, 0.14, 0.18] as const, cuts = path.map((x, k): Vec3[] => [[x, yy - size[k]!, size[k]! * 0.9], [x, yy + size[k]! * 0.7, size[k]! * 0.9], [x, yy + size[k]! * 0.7, -size[k]! * 0.9], [x, yy - size[k]!, -size[k]! * 0.9]]);
          for (let k = 0; k < 3; k++) for (let m = 0; m < 4; m++) { const p = cuts[k]!, q = cuts[k + 1]!, o = (m + 1) % 4; b.polygon(k === 2 ? white : wood, [p[m]!, p[o]!, q[o]!, q[m]!], PLAIN); }
          b.polygon(wood, [...cuts[0]!].reverse(), PLAIN); b.polygon(white, cuts[3]!, PLAIN);
          b.collider([-reach, top, -0.2], [0, top + 0.6, 0.2]);
        }
        b.collider([0, foot, z0], [long, top + 0.9, z1]); b.occluder([0, foot, z0 + 0.05], [long, top, z1 - 0.05]);
      });
    }
  });
  g.take('object', slab(at, w + 0.4 + 2 * walls, 1.4, rot), i);
}
