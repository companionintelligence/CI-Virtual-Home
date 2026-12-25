import type { Vec2 } from '../../../geometry/MeshBuilder';
import type { Film } from '../../../house/types';
import { atLight, blend, tone } from '../../../prints/color';
import type { Piece } from '../../kit';
import { INK, LOOSE, TAU, between, times } from './common';
import { FILMS } from './films';
import { lit, type Glass } from './lit';

const SUN = '#fff0d2';
/** Slow dunes under a glowing sky, the kind of picture a set shows when nobody is watching. */
export function dunes(p: Piece, glass: Glass, { tones, sun = true, hills = 6, steps: n = 30 }: { /** The sky's top and foot, and the nearest hill. */ tones?: readonly [string, string, string]; sun?: boolean; hills?: number; steps?: number } = {}): void {
  const { w, h } = glass, draw = lit(p, glass), warm = p.random() < 0.55, [high, low, near] = tones ?? (warm ? ['#33426f', '#f2a77c', '#7a3a4c'] as const : ['#1f3f5c', '#8fc6c0', '#1c4a52'] as const);
  const crests = times(hills, (_, t) => { const o = p.random() * TAU, q = between(p, 0.8, 1.5), base = h * (0.5 - t * 0.42), rise = h * (0.05 + t * 0.045); return times(n + 1, (_i, u) => base + rise * Math.sin(u * q * TAU * 0.6 + o) + rise * 0.45 * Math.sin(u * q * TAU * 1.35 + o * 2.3)); });
  /** What each hill leaves in sight once those in front of it stand there. */
  const skyline = times(hills + 1, (k) => times(n + 1, (i) => Math.max(0, ...crests.slice(k).map((c) => c[i]!)))), foot = Math.min(...skyline[0]!), sky = (y: number): string => blend(low, high, Math.pow(Math.max(0, (y - foot) / (h - foot)), 0.8)), bands = 6;
  const strip = (from: readonly number[], to: readonly number[], color: (y: number, top: boolean) => string): void => {
    for (let i = 0; i < n; i++) if (to[i]! - from[i]! > 1e-5 || to[i + 1]! - from[i + 1]! > 1e-5) { const [x0, x1] = [i / n * w, (i + 1) / n * w], [a, c] = [from[i]!, from[i + 1]!], [e, f] = [Math.max(a, to[i]!), Math.max(c, to[i + 1]!)]; draw([[x0, a], [x1, c], [x1, f], [x0, e]], [color(a, false), color(c, false), color(f, true), color(e, true)]); }
  };
  for (let i = 0; i < bands; i++) { const y0 = foot + (h - foot) * i / bands, y1 = foot + (h - foot) * (i + 1) / bands; if (!glass.bend && y0 > Math.max(...skyline[0]!)) draw([[0, y0], [w, y0], [w, y1], [0, y1]], [sky(y0), sky(y0), sky(y1), sky(y1)]); else strip(skyline[0]!.map((v) => Math.max(v, y0)), skyline[0]!.map((v) => Math.max(v, y1)), sky); }
  const x = w * between(p, 0.3, 0.7), y = h * between(p, 0.6, 0.68), r = h * 0.085, ground = (u: number): number => skyline[0]![Math.round(Math.min(1, Math.max(0, u / w)) * n)]!;
  if (sun) {
    const rim = (k: number, i: number): Vec2 => { const u = x + Math.cos(i / 28 * TAU) * r * k; return [u, Math.max(ground(u), y + Math.sin(i / 28 * TAU) * r * k)]; }, glow = ([u, v]: Vec2): string => blend(sky(v), SUN, 0.6 * Math.pow(Math.max(0, 1 - (Math.hypot(u - x, v - y) / r - 1) / 2), 2));
    for (const [k0, k1] of [[1, 1.7], [1.7, 3]] as const) for (let i = 0; i < 28; i++) { const halo = [rim(k0, i), rim(k1, i), rim(k1, i + 1), rim(k0, i + 1)]; draw(halo, halo.map(glow), 1); }
    draw(times(28, (i) => rim(1, i)), SUN, 2);
  }
  for (let k = 0; k < hills; k++) {
    const t = k / (hills - 1), color = blend(blend(low, near, 0.25 + t * 0.7), '#101a2a', t * 0.35), front = skyline[k + 1]!, edge = skyline[k]!.map((v, i) => Math.max(front[i]!, v - h * (0.005 + 0.016 * t * (0.5 + 0.5 * Math.sin(i * 0.4 + k)))));
    // Haze lies in the valley before each hill.
    const haze = blend(color, low, 0.3 - t * 0.2);
    strip(front, edge, (_, top) => (top ? color : haze)); strip(edge, skyline[k]!, () => tone(color, 0.06));
  }
}

/** A road race into the sunset, seen from behind one car. */
export function race(p: Piece, glass: Glass): void {
  const { w, h } = glass, draw = lit(p, glass), at = (x: number, y: number): Vec2 => [x * w, y * h], shape = (points: readonly Vec2[], color: string | readonly string[], level: number): void => { draw(points.map(([x, y]) => at(x, y)), color, level); };
  const sky = ['#ffb959', '#f79a63', '#e96f6c', '#cc437c', '#9a3a80', '#5f2f78', '#33246b']; sky.slice(1).forEach((color, i) => { const y0 = 0.5 + i / 12, y1 = 0.5 + (i + 1) / 12; shape([[0, y0], [1, y0], [1, y1], [0, y1]], [sky[i]!, sky[i]!, color, color], 0); });
  draw(times(32, (i): Vec2 => [w * 0.63 + Math.cos(i / 32 * TAU) * h * 0.19, h * 0.7 + Math.sin(i / 32 * TAU) * h * 0.19]), '#ffe794', 1);
  for (let i = 0; i < 4; i++) shape([[0.52, 0.56 + i * 0.045], [0.74, 0.56 + i * 0.045], [0.74, 0.566 + i * 0.049], [0.52, 0.566 + i * 0.049]], '#ff9260', 2);
  shape([[0, 0.45], [1, 0.45], [1, 0.63], [0.81, 0.76], [0.67, 0.62], [0.58, 0.6], [0.37, 0.78], [0.25, 0.68], [0, 0.83]], '#94416d', 3);
  shape([[0, 0], [1, 0], [1, 0.84], [0.89, 0.83], [0.79, 0.6], [0.5, 0.565], [0.37, 0.67], [0.33, 0.63], [0.16, 0.7], [0.12, 0.83], [0, 0.82]], '#493063', 4);
  shape([[0.49, 0.568], [0, 0.09], [0, 0], [1, 0], [1, 0.07], [0.58, 0.568]], '#3b2a52', 5);
  shape([[0.5, 0.566], [0.07, 0], [0.98, 0], [0.572, 0.566]], '#2a2140', 6);
  const X = (t: number, side: number, s: number): number => 0.536 - 0.012 * t + side * (0.037 + 0.42 * t) * s, Y = (t: number): number => 0.566 * (1 - t);
  for (const side of [-1, 1]) for (let i = 1; i < 10; i++) {
    const a = Math.pow((i - 1) / 9, 2), c = Math.pow(i / 9, 2), mark = (s0: number, s1: number, color: string): void => { shape([[X(a, side, s0), Y(a)], [X(a, side, s1), Y(a)], [X(c, side, s1), Y(c)], [X(c, side, s0), Y(c)]], color, 7); };
    mark(1, 1.13, i % 2 ? '#fcffed' : '#ff425c'); if (i % 2) mark(0.34, 0.38, '#fcffed');
  }
  const car = (x: number, y: number, k: number, body: string, level: number): void => {
    const part = (points: readonly Vec2[], color: string, over = 0): void => { shape(points.map(([u, v]): Vec2 => [x + u * k * h / w, y + v * k]), color, level + over); };
    part([[-0.2, -0.015], [0.2, -0.015], [0.19, 0.01], [-0.19, 0.01]], '#141026'); for (const s of [-0.17, 0.17]) part([[s - 0.035, 0], [s + 0.035, 0], [s + 0.03, 0.08], [s - 0.03, 0.08]], '#0f0f1c', 1);
    part([[-0.12, 0.13], [0.12, 0.13], [0.085, 0.2], [-0.085, 0.2]], '#8fd6e2', 1); part([[-0.1, 0.198], [0.1, 0.198], [0.085, 0.215], [-0.085, 0.215]], body, 2);
    part([[-0.19, 0.035], [0.19, 0.035], [0.18, 0.115], [0.13, 0.135], [-0.13, 0.135], [-0.18, 0.115]], body, 2); part([[-0.18, 0.15], [0.18, 0.15], [0.18, 0.165], [-0.18, 0.165]], tone(body, -0.12), 3);
    for (const s of [-1, 1]) part([[s * 0.17, 0.075], [s * 0.1, 0.08], [s * 0.1, 0.105], [s * 0.165, 0.1]], '#ff5a4a', 3);
  };
  car(0.63, 0.36, 0.42, '#f3c64a', 8); car(0.5, 0.07, 1.25, '#2fb9a8', 12);
}

/** A thin set close to the wall, on. */
export function television(p: Piece): void {
  const { b, w, h, d, item } = p, shell = p.paint({ finish: 'plastic', color: item.color ? atLight(item.color, 0.2, 0.6) : '#17181a' }), back = -d / 2, front = Math.min(d / 2, back + 0.042), rim = 0.007, chin = 0.012;
  b.box(shell, [-w * 0.3, h * 0.2, back], [w * 0.3, h * 0.74, front - 0.018], { ...LOOSE, bevel: 0.004, skip: ['N', 'S'] });
  b.box(shell, [-w / 2, 0, front - 0.018], [w / 2, h, front], { bevel: 0.0025, bake: false });
  // A dark glass front to the very edge, with the picture just inside it.
  b.quad(p.paint({ finish: 'gloss', color: '#08090a' }), [-w / 2 + 0.003, 0.003, front + 0.0004], [w - 0.006, 0, 0], [0, h - 0.006, 0], { bake: false });
  b.place([0, chin, 0], 0, () => { const glass = { w: w - 2 * rim, h: h - rim - chin, z: front + 0.0008 }, film = FILMS[item.picture as Film]; if (film) film(p, glass); else if (item.display === 'racing') race(p, glass); else dunes(p, glass); });
  b.box(p.paint(INK), [-0.02, 0.0005, front - 0.001], [0.02, 0.004, front + 0.0014], LOOSE);
}
