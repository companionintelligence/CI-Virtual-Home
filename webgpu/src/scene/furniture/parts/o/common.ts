import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { lightnessOf, woodFinish } from '../../../house/surfaces';
import type { Piece } from '../../kit';

export const TAU = Math.PI * 2;
export const BLACK: Surface = { finish: 'plastic', color: '#1b1c1e' }, SLATE: Surface = { finish: 'plastic', color: '#4d5154' }, PALE: Surface = { finish: 'plastic', color: '#d8d8d3' };
export const STEEL: Surface = { finish: 'brushedSteel' }, ALLOY: Surface = { finish: 'aluminium' }, CHROME: Surface = { finish: 'chrome' }, IRON: Surface = { finish: 'blackMetal' }, RUBBER: Surface = { finish: 'rubber' }, BRASS: Surface = { finish: 'brass' };
export const PAPER: Surface = { finish: 'paper', color: '#f2f0e9' }, CARD: Surface = { finish: 'paper', color: '#b98c5e' }, CERAMIC: Surface = { finish: 'porcelain', color: '#efece4' };
/** For parts too small to carry baked light. */
export const LOOSE = { bake: false, occlude: false } as const;
/** A thin bevel for anything seen up close. */
export const EASED = { bevel: 0.003 } as const;
export const painted = (color: string): Surface => ({ finish: 'paint', color });

export const pick = <T>(random: () => number, list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))]!;
/** `v` moved by up to `by` either way. */
export const vary = (random: () => number, v: number, by: number): number => v + (random() * 2 - 1) * by;
/** What a hanging piece is fixed to, above the floor: the ceiling, or in a room open to its roof the height given as `top`. */
export const lidOf = ({ item, ceiling }: Piece): number => (typeof item.top === 'number' ? item.top : ceiling);
/** An exact count for MeshBuilder.grid, which scales the one it is given. */
const exactly = (b: MeshBuilder, n: number): number => n / b.quality;

/** Wood in the item's own color: painted when it is a pale neutral, with its grain otherwise. */
export function timber({ item, palette }: Piece, fallback: Surface = palette.wood): Surface {
  const color = item.color;
  if (!color) return fallback;
  const n = Number.parseInt(color.slice(1), 16), r = n >> 16, blue = n & 255;
  return { finish: lightnessOf(color) > 0.8 && r - blue < 34 ? 'paintedWood' : woodFinish(color), color };
}

/** A stuffed or molded block: outline, edges and faces all curve. Its grain runs over the top from front to back. `bend` moves every point, for dished seats and curved backs. */
export function pad(b: MeshBuilder, brush: Brush, center: Vec3, size: Vec3, { corner = 4, edge = 3, columns = 18, rows = 10, bend }: { /** 2 is an ellipse, higher is squarer. */ corner?: number; edge?: number; /** Around, over the top and under. */ columns?: number; /** From side to side. */ rows?: number; /** Gets the point and its place in the block, -1 to 1. */ bend?: (p: Vec3, x: number, y: number, z: number) => Vec3 } = {}): void {
  const power = (v: number, e: number): number => Math.sign(v) * Math.pow(Math.abs(v), 2 / e), [w, h, d] = size;
  b.grid(brush, columns, rows, (u, v) => {
    const a = (0.125 - u) * TAU, t = (v - 0.5) * Math.PI, x = power(Math.sin(t), corner), c = Math.cos(t), y = power(Math.sin(a), edge) * power(c, edge), z = power(Math.cos(a), edge) * power(c, corner), p: Vec3 = [center[0] + x * w / 2, center[1] + y * h / 2, center[2] + z * d / 2];
    return bend ? bend(p, x, y, z) : p;
  }, { closed: true });
}

/** A square bar from its foot to its head, tapering from `s0` to `s1`, with eased corners and the grain along it. */
export function post(b: MeshBuilder, brush: Brush, foot: Vec3, head: Vec3, s0: number, s1 = s0, ease = 0.003): void {
  const ring = (c: Vec3, s: number): Vec3[] => { const r = s / 2, e = Math.min(ease, r / 2); return ([[r - e, r], [r, r - e], [r, e - r], [r - e, -r], [e - r, -r], [-r, e - r], [-r, r - e], [e - r, r]] as const).map(([x, z]) => [c[0] + x, c[1], c[2] + z]); };
  const low = ring(foot, s0), high = ring(head, s1);
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; b.polygon(brush, [low[i]!, low[j]!, high[j]!, high[i]!], { upright: true, bake: false }); }
}

/** A flat bar between two points: rectangular section, `w` across and `h` high. */
export function bar(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, w: number, h = w): void {
  b.sweep(brush, [[-w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2]], [from, to], { up: Math.abs(to[1] - from[1]) > Math.hypot(to[0] - from[0], to[2] - from[2]) * 3 ? [0, 0, 1] : [0, 1, 0] });
}

/** Points around a rectangle with round corners, counter-clockwise seen from above, `inset` meters inside its edge. */
export function roundRect(w: number, d: number, r: number, each: number, inset = 0): Vec2[] {
  const q = Math.max(1e-4, r - inset), x = w / 2 - r, z = d / 2 - r, out: Vec2[] = [];
  for (const [k, [cx, cz]] of ([[x, -z], [-x, -z], [-x, z], [x, z]] as const).entries()) for (let i = 0; i <= each; i++) { const a = Math.PI / 2 * (k + i / each); out.push([cx + Math.cos(a) * q, cz - Math.sin(a) * q]); }
  return out;
}

/** A board with round corners and an eased rim, between two heights: table tops, lids, trays, plates. */
export function board(b: MeshBuilder, brush: Brush, [cx, cz]: Vec2, w: number, d: number, r: number, y0: number, y1: number, { ease = 0.003, corners = 4, bottom = true, bake = true }: { ease?: number; corners?: number; bottom?: boolean; bake?: boolean } = {}): void {
  const each = b.segments(corners, 2), at = (inset: number, y: number): Vec3[] => roundRect(w, d, Math.max(r, ease + 1e-3), each, inset).map(([x, z]) => [cx + x, y, cz + z]), e = Math.min(ease, (y1 - y0) / 2.5);
  const rings = [at(bottom ? e : 0, y0), at(0, bottom ? y0 + e : y0), at(0, y1 - e), at(e, y1)], n = rings[0]!.length;
  b.grid(brush, exactly(b, n), exactly(b, 3), (u, v) => rings[Math.round(v * 3)]![Math.round(u * n) % n]!, { closed: true });
  b.polygon(brush, rings[3]!, { bake });
  if (bottom) b.polygon(brush, [...rings[0]!].reverse(), { bake: false });
}

export type Handle = 'knob' | 'bar' | 'cup' | 'edge';
/** A drawer or door front standing `out` of its carcass toward +Z, with a gap all round, and its handle. */
export function front(p: Piece, brush: Brush, x0: number, y0: number, x1: number, y1: number, z: number, handle: Handle | null, metal: Surface = p.palette.metal, { gap = 0.0015, out = 0.018, at = 0.5, long = 0.128, upright = false }: { gap?: number; out?: number; /** Height of the handle, 0-1. */ at?: number; long?: number; upright?: boolean } = {}): void {
  const { b } = p;
  b.box(brush, [x0 + gap, y0 + gap, z - 0.004], [x1 - gap, y1 - gap, z + out], { bevel: 0.0025, skip: ['N'], occlude: false, upright });
  if (handle) grip(p, [(x0 + x1) / 2, y0 + (y1 - y0) * at, z + out], handle, metal, Math.min(long, (x1 - x0) * 0.6));
}
export function grip(p: Piece, [x, y, z]: Vec3, handle: Handle, metal: Surface = p.palette.metal, long = 0.128): void {
  const { b } = p, brush = p.paint(metal);
  if (handle === 'knob') b.place([x, y, z], 0, () => b.lathe(brush, [0, 0, 0], [[0.006, 0], [0.005, 0.01], [0.013, 0.017], [0.014, 0.022], [0.009, 0.027], [0, 0.028]], 12), { pitch: 90 });
  else if (handle === 'bar') { b.tube(brush, [[x - long / 2, y, z], [x - long / 2, y, z + 0.026], [x + long / 2, y, z + 0.026], [x + long / 2, y, z]], 0.0045, { segments: 6 }); }
  else if (handle === 'cup') b.grid(brush, 8, 3, (u, v) => { const a = Math.PI * u, t = Math.PI / 2 * (1 - v), k = Math.pow(Math.sin(a), 0.6); return [x - Math.cos(a) * long * 0.4, y - 0.014 + 0.034 * Math.cos(t) * k, z + 0.001 + 0.026 * Math.sin(t) * k]; });
  else b.box(brush, [x - long / 2, y - 0.004, z - 0.002], [x + long / 2, y + 0.004, z + 0.012], { ...LOOSE, bevel: 0.002 });
}

/** Five arched arms on twin-wheel castors, a gas spring up to `top`, and the plate under the seat. */
export function starBase(p: Piece, reach: number, top: number, metal: Surface, { glides = false }: { glides?: boolean } = {}): void {
  const { b } = p, arm = p.paint(metal), dark = p.paint(BLACK), spin = p.random() * 72, hub = 0.105;
  for (let i = 0; i < 5; i++) b.place([0, 0, 0], spin + i * 72, () => {
    b.tube(arm, [[0, hub, 0.03], [0, hub + 0.006, reach * 0.5], [0, 0.074, reach]], 0.021, { segments: 6, smooth: 2, taper: (t) => 1 - 0.36 * t });
    if (glides) { b.cylinder(dark, [0, 0, reach - 0.012], [0, 0.07, reach - 0.012], 0.018, { segments: 8, bevel: 0.003 }); return; }
    b.place([0, 0.03, reach - 0.008], p.random() * 360, () => {
      for (const s of [-1, 1]) b.cylinder(dark, [s * 0.007, 0, 0.012], [s * 0.026, 0, 0.012], 0.03, { segments: 9, bevel: 0 });
      b.box(dark, [-0.007, 0.004, -0.012], [0.007, 0.044, 0.022], LOOSE);
    });
  });
  b.cylinder(arm, [0, 0.07, 0], [0, 0.135, 0], 0.036, { top: 0.03, segments: 12 });
  b.cylinder(dark, [0, 0.135, 0], [0, top - 0.12, 0], 0.025, { segments: 10, bevel: 0 });
  b.cylinder(p.paint(CHROME), [0, top - 0.12, 0], [0, top - 0.02, 0], 0.014, { segments: 8, caps: false });
  b.box(dark, [-0.09, top - 0.045, -0.1], [0.09, top, 0.11], { bevel: 0.008, bake: false });
  b.tube(dark, [[0.06, top - 0.022, 0.05], [0.2, top - 0.03, 0.055]], 0.005, { segments: 5 });
  b.box(dark, [0.19, top - 0.036, 0.04], [0.245, top - 0.025, 0.07], { ...LOOSE, bevel: 0.003 });
  b.occluder([-reach * 0.5, 0.06, -reach * 0.5], [reach * 0.5, 0.11, reach * 0.5]);
}

/** Wallpapers for screens that are on: layered hills under a plain sky. Never an app. */
const VIEWS: readonly (readonly string[])[] = [['#7fa2b6', '#5f8498', '#43687a', '#2a4c58', '#183139'], ['#d0a37c', '#b57a5e', '#8a554f', '#563b46', '#2c2734'], ['#9ab59c', '#71967d', '#4b7662', '#2d5447', '#193933'], ['#a6adc6', '#808aab', '#5d6992', '#404a75', '#262e4f']];
export function wallpaper(p: Piece, w: number, h: number, z: number, y = 0, view = Math.floor(p.random() * VIEWS.length)): void {
  const { b } = p, tones = VIEWS[view % VIEWS.length]!, columns = 6, roll = p.random() * 6, ridge = (k: number, u: number): number => (k === 0 ? 1 : k > 4 ? 0 : Math.min(ridge(k - 1, u) - 0.03, 0.78 - k * 0.17 + 0.09 * Math.sin(u * (3 + k) + roll * k) + 0.04 * Math.sin(u * 9 + k * 2 + roll)));
  for (let k = 0; k < 5; k++) {
    const line = (j: number): Vec3[] => Array.from({ length: columns + 1 }, (_, i) => [-w / 2 + w * i / columns, y - h / 2 + h * Math.min(1, Math.max(0, ridge(j, i / columns))), z]), top = k === 0 ? [line(0)[0]!, line(0)[columns]!] : line(k), low = k === 4 ? [line(5)[0]!, line(5)[columns]!] : line(k + 1);
    b.polygon(p.paint({ finish: 'gloss', color: tones[k]! }, 'screen'), [...low, ...[...top].reverse()], { bake: false });
  }
}

/** A flat display standing on local y = 0 at its middle, facing +Z, with its picture on or its glass dark. */
export function display(p: Piece, w: number, h: number, { on = true, shell = BLACK, thick = 0.028, view }: { on?: boolean; shell?: Surface; thick?: number; view?: number } = {}): void {
  const { b } = p, case_ = p.paint(shell), rim = 0.008, chin = 0.012;
  b.box(case_, [-w / 2, -h / 2, -0.012], [w / 2, h / 2, 0], { bevel: 0.002, bake: false });
  if (thick > 0.014) b.box(case_, [-w * 0.34, -h * 0.34, -thick], [w * 0.34, h * 0.3, -0.011], { bevel: 0.008, bake: false, occlude: false });
  if (on) b.place([0, (chin - rim) / 2, 0], 0, () => wallpaper(p, w - rim * 2, h - rim - chin, 0.002, 0, view));
  else b.quad(p.paint({ finish: 'gloss', color: '#0c0e11' }), [-w / 2 + rim, -h / 2 + chin, 0.002], [w - rim * 2, 0, 0], [0, h - rim - chin, 0], { bake: false });
}

/** A low keyboard with its keys, centered on the origin, typing side toward +Z. */
export function keyboard(p: Piece, { w = 0.43, d = 0.125, body = BLACK, keys = SLATE }: { w?: number; d?: number; body?: Surface; keys?: Surface } = {}): void {
  const { b } = p, rows = 5, step = 0.019, cap = p.paint(keys), top = 0.017;
  b.box(p.paint(body), [-w / 2, 0.002, -d / 2], [w / 2, 0.013, d / 2], { bevel: 0.003, ...LOOSE });
  const across = b.quality > 0.7 ? Math.floor((w - 0.014) / step) : 5, pitch = (w - 0.014) / across, deep = (d - 0.014) / rows;
  for (let r = 0; r < rows; r++) for (let i = 0; i < across; i++) {
    // The space bar takes the middle of the front row.
    const space = r === rows - 1 && i > across * 0.26 && i < across * 0.6;
    if (space && i > Math.floor(across * 0.26) + 1) continue;
    const wide = space ? Math.ceil(across * 0.6) - Math.floor(across * 0.26) - 1 : 1, x = -w / 2 + 0.007 + i * pitch, z = -d / 2 + 0.007 + r * deep;
    b.quad(cap, [x + 0.0012, top, z + deep - 0.0012], [pitch * wide - 0.0024, 0, 0], [0, 0, -deep + 0.0024], { bake: false });
  }
}
export function mouse(p: Piece, shell: Surface = BLACK): void {
  p.b.grid(p.paint(shell), 12, 4, (u, v) => { const a = u * TAU, t = v * Math.PI / 2; return [Math.cos(a) * 0.031 * Math.pow(Math.cos(t), 0.6), 0.002 + 0.032 * Math.sin(t) * (1 + 0.12 * Math.sin(a)), -Math.sin(a) * 0.054 * Math.pow(Math.cos(t), 0.6)]; }, { closed: true });
}
export function mug(p: Piece, glaze: Surface = CERAMIC): void {
  const { b } = p, clay = p.paint(glaze);
  b.lathe(clay, [0, 0, 0], [[0, 0], [0.034, 0], [0.039, 0.006], [0.041, 0.088], [0.0395, 0.092], [0.037, 0.088], [0.035, 0.02], [0, 0.016]], 16);
  b.lathe(p.paint({ finish: 'gloss', color: '#2b1a10' }), [0, 0, 0], [[0.0364, 0.074], [0, 0.074]], 12);
  b.tube(clay, [[0.039, 0.072, 0], [0.062, 0.07, 0], [0.066, 0.046, 0], [0.056, 0.026, 0], [0.038, 0.024, 0]], 0.0052, { segments: 6, smooth: 2, caps: false });
}
/** Loose sheets, one a little askew on the next. */
export function sheets(p: Piece, w: number, d: number, count: number, { surface = PAPER, thick = 0.003, skew = 6 }: { surface?: Surface; thick?: number; skew?: number } = {}): void {
  for (let i = 0; i < count; i++) p.b.place([vary(p.random, 0, 0.006), i * thick, vary(p.random, 0, 0.006)], vary(p.random, 0, skew), () => p.b.box(p.paint(surface), [-w / 2, 0.0005, -d / 2], [w / 2, thick, d / 2], { ...LOOSE, skip: ['B'] }));
}
/** A closed book lying flat: boards, spine and the cut pages between them. */
export function book(p: Piece, w: number, h: number, thick: number, cover: string): void {
  const { b } = p, cloth = p.paint({ finish: 'linen', color: cover }), t = 0.0025;
  b.box(cloth, [-w / 2, 0, -h / 2], [w / 2, t, h / 2], LOOSE); b.box(cloth, [-w / 2, thick - t, -h / 2], [w / 2, thick, h / 2], { ...LOOSE, bevel: 0.001 }); b.box(cloth, [-w / 2, t, -h / 2], [-w / 2 + t, thick - t, h / 2], { ...LOOSE, skip: ['T', 'B'] });
  b.box(p.paint({ finish: 'paper', color: '#e9e2d2' }), [-w / 2 + t, t, -h / 2 + 0.004], [w / 2 - 0.004, thick - t, h / 2 - 0.004], { ...LOOSE, skip: ['T', 'B', 'W'] });
}
/** Pens and pencils standing in a cup. */
export function penCup(p: Piece, cup: Surface, inks: readonly string[] = ['#c8452f', '#27507a', '#d9a530', '#3a3c40', '#5b7f5a'], count = 6): void {
  const { b } = p;
  b.lathe(p.paint(cup), [0, 0, 0], [[0, 0], [0.036, 0], [0.038, 0.003], [0.038, 0.1], [0.0355, 0.1], [0.0355, 0.01], [0, 0.01]], 14);
  for (let i = 0; i < count; i++) { const a = p.random() * TAU, r = 0.024, lean = 0.018 + p.random() * 0.012, x = Math.cos(a), z = Math.sin(a), tall = 0.135 + p.random() * 0.04; b.tube(p.paint({ finish: 'plastic', color: inks[i % inks.length]! }), [[-x * r * 0.4, 0.012, -z * r * 0.4], [x * (r + lean), tall, z * (r + lean)]], 0.0038, { segments: 5 }); }
}
/** A cardboard box with its taped seam and a blank label, standing on y = 0. */
export function carton(p: Piece, w: number, h: number, d: number, color = '#b98c5e', label = true): void {
  const { b } = p;
  b.box(p.paint({ finish: 'paper', color }), [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { bevel: 0.003, skip: ['B'] });
  b.box(p.paint({ finish: 'plastic', color: '#caa77a' }), [-w / 2 - 0.0008, h - 0.05, -0.024], [w / 2 + 0.0008, h + 0.001, 0.024], { ...LOOSE, skip: ['B', 'N', 'S'] });
  if (label) b.quad(p.paint(PAPER), [w * 0.08, h * 0.3, d / 2 + 0.0015], [w * 0.3, 0, 0], [0, h * 0.28, 0], { bake: false });
}
/** Castors under the corners of something `w` by `d`. */
export function castors(p: Piece, w: number, d: number, size = 0.05, inset = 0.05): void {
  const { b } = p, dark = p.paint(RUBBER), fork = p.paint(STEEL), r = size * 0.42;
  for (const x of [-w / 2 + inset, w / 2 - inset]) for (const z of [-d / 2 + inset, d / 2 - inset]) b.place([x, 0, z], p.random() * 90 - 45, () => {
    b.cylinder(dark, [-0.011, r, 0.01], [0.011, r, 0.01], r, { segments: 12, bevel: 0.004 });
    for (const s of [-1, 1]) b.box(fork, [s * 0.015 - 0.0015, r * 0.7, -0.01], [s * 0.015 + 0.0015, size, 0.022], LOOSE);
    b.box(fork, [-0.02, size - 0.004, -0.02], [0.02, size, 0.024], LOOSE);
  });
}
/** Potting soil in a round of radius `r`, a little heaped. */
export const soil = (p: Piece, y: number, r: number): void => p.b.lathe(p.paint({ finish: 'soil' }), [0, 0, 0], [[r, y], [r * 0.6, y + 0.012], [0, y + 0.018]], 14, 80);
