import type { Vec3 } from '../geometry/MeshBuilder';
import type { Piece, PieceSet } from './kit';
import { plantedBowl } from './greenery';
import { fruits } from './parts/b/tableware';
import { tableClock } from './parts/c/clocks';
import { pile } from './parts/c/books';
import { TAU, about, between, blend, lightnessOf, pick } from './parts/c/common';
import { recordPlayer, speakers, telescope } from './parts/c/instruments';
import { centerpiece, sculpture, trayVignette } from './parts/c/ornaments';
import { pastimes } from './parts/c/pastimes';
import { bunch, plume, spray, type Spray } from './parts/c/sprays';
import { openBowl, partner, thrown, type Form } from './parts/c/vessels';

const EARTHS = ['#8d9a8c', '#c2a184', '#d9cfbc', '#6b7f86', '#b4704c', '#e6dfd0', '#54605c'] as const;
const POTTERY: Record<Piece['palette']['style'], readonly Form[]> = {
  modern: ['column', 'bottle', 'shoulder'], farmhouse: ['olive', 'column', 'round'], cottage: ['olive', 'round', 'shoulder'], mediterranean: ['olive', 'shoulder', 'round'], 'mid-century': ['gourd', 'bottle', 'trumpet'],
  industrial: ['column', 'shoulder', 'bottle'], scandi: ['column', 'gourd', 'round'], tropical: ['trumpet', 'olive', 'round'], craftsman: ['shoulder', 'olive', 'bottle'],
};
const TWIGS: Record<Piece['palette']['style'], readonly Spray[]> = {
  modern: ['eucalyptus', 'dried', 'blossom'], farmhouse: ['olive', 'eucalyptus', 'dried'], cottage: ['blossom', 'beech', 'eucalyptus'], mediterranean: ['olive', 'olive', 'dried'], 'mid-century': ['beech', 'dried', 'blossom'],
  industrial: ['dried', 'eucalyptus', 'beech'], scandi: ['blossom', 'dried', 'eucalyptus'], tropical: ['beech', 'olive', 'eucalyptus'], craftsman: ['beech', 'blossom', 'olive'],
};

function vase(p: Piece): void {
  const { item, palette } = p, height = item.h ?? 0.26, form = pick(p, POTTERY[palette.style]), color = item.color ?? pick(p, EARTHS), twig = pick(p, TWIGS[palette.style]);
  const mouth = thrown(p, { height, form, color, dipped: p.random() < 0.4 ? partner(p, color) : undefined, flutes: p.random() < 0.22 && form !== 'bottle' ? 14 : 0 });
  spray(p, twig, mouth, Math.max(0.24, height * 0.95), Math.min(0.2, 0.08 + height * 0.25), twig === 'dried' ? 5 : 3);
}

/** A stoneware jug with a pulled handle and a pinched lip, full of flowers. */
function flowerJug(p: Piece): void {
  const { b, h, item } = p, height = h * 0.47, color = item.color ?? pick(p, ['#ece5d6', '#8fa3ad', '#c9b48f', '#7f8f7c']), mouth = thrown(p, { height, form: 'olive', color, dipped: p.random() < 0.35 && lightnessOf(color) < 0.8 ? partner(p, color) : undefined }), clay = p.paint({ finish: 'ceramic', color: blend(color, '#8a5a36', 0.1) }), r = mouth.r + 0.004;
  b.tube(clay, [[r * 0.9, height * 0.95, 0], [r + height * 0.14, height * 0.97, 0], [r + height * 0.25, height * 0.8, 0], [r + height * 0.2, height * 0.56, 0], [height * 0.3, height * 0.42, 0]], height * 0.034, { segments: 8, smooth: 4, taper: (t) => 1.12 - 0.35 * Math.sin(t * Math.PI) });
  const lip = (u: number, v: number): Vec3 => { const a = (u - 0.5) * 2.2, k = (1 - v) * height * 0.03, out = height * 0.085 * (1 - v * 0.95) * Math.cos(a); return [-out + v * 0.002, -v * height * 0.16 + k * 0.4, Math.sin(a) * (r * 0.62) * (1 - v * 0.7)]; };
  b.place([-r + 0.002, height - 0.002, 0], 0, () => { b.grid(clay, 6, 3, (u, v) => lip(1 - u, v)); b.grid(clay, 6, 3, (u, v) => { const [x, y, z] = lip(u, v); return [x + 0.002, y, z]; }); });
  bunch(p, mouth, h - height, Math.max(0.1, h * 0.27));
}

function ceramicBowl(p: Piece): void {
  const { w, d, item } = p, r = Math.min(w, d) / 2, deep = item.h ?? Math.min(0.17, r * 0.62), color = item.color ?? pick(p, EARTHS);
  if (item.planted) { plantedBowl(p, r); return; }
  openBowl(p, r, deep, color, lightnessOf(color) > 0.6 ? blend(color, pick(p, ['#7d8f8a', '#a37a58']), 0.45) : blend(color, '#efe6d4', 0.7));
  if (r < 0.2 && p.random() < 0.6) fruits(p, [0, 0, 0], r * 0.88, 5, deep * 0.9);
}

/** Feathery grass in a tall stoneware jar on the floor. */
function pampas(p: Piece): void {
  const { h, w, item } = p, height = h * 0.42, color = item.color ?? pick(p, ['#d8cdba', '#8f8a80', '#b08a68', '#e3dccd']), { at, r } = thrown(p, { height, form: pick(p, ['shoulder', 'olive', 'gourd']), color, dipped: p.random() < 0.4 ? partner(p, color) : undefined, segments: 22, rows: 10 }), n = 5, first = p.random() * TAU, straw = pick(p, ['#dcc9a6', '#e6d8bd', '#cdb48c']);
  for (let i = 0; i < n; i++) { const heading = first + i / n * TAU + about(p, 0.3), long = (h - height + 0.08) * (i === 0 ? 1 : between(p, 0.8, 0.98)), tilt = i === 0 ? 0.02 : Math.asin(Math.min(0.5, (w / 2 - 0.05) * between(p, 0.7, 1) / long)) * 0.7; plume(p, [at[0] - Math.sin(heading) * r * 0.4, at[1] - 0.08, at[2] - Math.cos(heading) * r * 0.4], heading, tilt, long, blend(straw, '#f2e9d6', p.random() * 0.3)); }
}

/** Things people set out on shelves, tables and floors. */
export const decor: PieceSet = {
  vase: { size: [0.2, 0.56, 0.2], mount: 'top', build: vase }, 'flower-jug': { size: [0.24, 0.47, 0.21], mount: 'top', build: flowerJug }, 'ceramic-bowl': { size: [0.32, 0.1, 0.32], mount: 'top', build: ceramicBowl },
  'pampas-vase': { size: [0.37, 1.2, 0.37], solid: ({ w }) => [{ min: [-w * 0.35, 0, -w * 0.35], max: [w * 0.35, 0.6, w * 0.35] }], build: pampas },
  'tray-vignette': { size: [0.42, 0.12, 0.3], mount: 'top', build: trayVignette }, centerpiece: { size: [0.28, 0.24, 0.19], mount: 'top', build: centerpiece }, sculpture: { size: [0.21, 0.25, 0.16], mount: 'top', build: sculpture },
  'book-stack': { size: [0.22, 0.09, 0.17], mount: 'top', build: (p) => { pile(p, typeof p.item.n === 'number' ? p.item.n : pick(p, [2, 3, 3, 4]), { long: p.w, deep: p.d, top: p.item.color }); } },
  'table-clock': { size: [0.2, 0.23, 0.09], mount: 'top', build: tableClock }, 'record-player': { size: [0.45, 0.13, 0.36], mount: 'top', build: recordPlayer }, speakers: { size: [1.48, 0.28, 0.22], mount: 'top', build: speakers },
  ...pastimes,
  telescope: { size: [0.69, 1.69, 1.09], solid: () => [{ min: [-0.3, 0, -0.3], max: [0.3, 1.2, 0.3] }], build: telescope },
};
