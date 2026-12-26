import { add, type Vec3 } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { garment, hat, tote } from '../parts/a/garments';
import { Shop } from '../parts/a/shape';
import { between, jitter } from '../parts/d/shapes';
import { blend, board, BRASS, cloth, hung, IRON, num, oneOf, outward, rope, screw, spreadOut, str, STEEL, texts, wood, words, paper, hoop, many } from './make';

/** What people take off at the door: how long it is, how wide, of what stuff and in which color, and its buttons. */
const WORN = { jacket: [0.72, 1.12, 'wool', '#34363b'], coat: [1.05, 1.05, 'wool', '#5a4a3c'], oilskin: [0.98, 1.1, 'gloss', '#cfa52a'], overall: [1.12, 1.02, 'cotton', '#35506e'], 'lab-coat': [1.02, 1, 'cotton', '#eceae2'], uniform: [0.8, 1.02, 'wool', '#27354d'], 'work-jacket': [0.76, 1.12, 'canvas', '#d9641e'], child: [0.52, 0.72, 'canvas', '#c8a02c'], robe: [1.05, 1, 'terry', '#d9d2c2'] } as const;
type Worn = keyof typeof WORN | 'hat' | 'bag';

/**
 * Clothes on hooks, each on its own: `wears` says what hangs there from left to right (jacket, coat, oilskin, overall, lab-coat, uniform, work-jacket, child, robe, hat, bag), `colors` in which colors, `buttons` in which
 * colors its buttons are. `board` puts the hooks on a board; `mended` shows where a pocket has been sewn. A work jacket has bands that light finds.
 */
function onHooks(p: Piece): void {
  const { b, w, h, d } = p, zw = -d / 2, wears = texts(p.item.wears, ['jacket']), colors = texts(p.item.colors, []), k = new Shop(p), y = h - 0.03, planked = p.item.board !== false && (wears.length > 1 || p.item.board === true), back = zw + (planked ? 0.018 : 0), plate = p.paint(str(p.item.hook, 'brass') === 'brass' ? BRASS : IRON);
  oneOf(p, 'hook', ['brass', 'iron']);
  if (planked) { board(p, wood(str(p.item.wood, '#a67c50')), [-w / 2, y - 0.055, zw], [w / 2, y + 0.03, back], 0.005); for (const s of [-1, 1]) screw(p, [s * (w / 2 - 0.03), y - 0.012, back], 0.005); }
  wears.forEach((name, i) => {
    if (!(name in WORN) && name !== 'hat' && name !== 'bag') throw new Error(`on-hooks: wears has "${name}", but can only be ${[...Object.keys(WORN), 'hat', 'bag'].join(', ')}`);
    const worn = name as Worn, x = wears.length === 1 ? 0 : -w / 2 + (i + 0.5) * w / wears.length;
    // A forged hook with a ball at its end, and a second one above it for a hat.
    b.box(plate, [x - 0.011, y - 0.05, back], [x + 0.011, y + 0.012, back + 0.003], { bevel: 0.0015, bake: false }); for (const e of [-0.042, 0.004]) screw(p, [x, y + e, back + 0.003], 0.0035);
    b.tube(plate, [[x, y - 0.032, back + 0.002], [x, y - 0.045, back + 0.022], [x, y - 0.038, back + 0.045], [x, y - 0.012, back + 0.054]], 0.0042, { segments: 9, smooth: 4 }); b.ellipsoid(plate, [x, y - 0.008, back + 0.055], [0.0075, 0.0075, 0.0075], { segments: 12 }); b.tube(plate, [[x, y - 0.016, back + 0.002], [x, y - 0.006, back + 0.026], [x, y + 0.014, back + 0.038]], 0.0036, { segments: 8, smooth: 3 }); b.ellipsoid(plate, [x, y + 0.016, back + 0.039], [0.006, 0.006, 0.006], { segments: 10 });
    const at: Vec3 = [x, y - 0.02, back + 0.07];
    if (worn === 'hat') { k.at([x, y - 0.04, back + 0.004], () => hat(k, k.paint(cloth(colors[i] ?? '#5d5344', 'wool')), k.paint(cloth('#2b2723', 'cotton'))), { pitch: 82 }); return; }
    if (worn === 'bag') { k.at([x, y - 0.03, back + 0.045], () => tote(k, k.paint(cloth(colors[i] ?? '#a8442f', 'canvas')), k.paint(cloth('#6d5a40', 'canvas')), p.random)); return; }
    const [length, wide, finish, usual] = WORN[worn], color = colors[i] ?? usual, stuff = k.paint({ finish, color }), long = Math.min(length, h - 0.06);
    b.place(at, jitter(p, 5), () => {
      const { ring, face } = garment(k, stuff, { length: long, random: p.random, loose: true, wide, deep: finish === 'gloss' ? 1.1 : 0.96, look: worn === 'robe' ? 'robe' : 'coat', ...(worn === 'jacket' ? { buttons: texts(p.item.buttons, ['#8d8f90', '#8d8f90', '#22335c', '#8d8f90', '#8d8f90']) } : worn === 'uniform' ? { buttons: texts(p.item.buttons, ['#c9a24a', '#c9a24a', '#c9a24a', '#c9a24a']) } : worn === 'lab-coat' ? { buttons: ['#dcd9cf', '#dcd9cf', '#dcd9cf', '#dcd9cf'] } : worn === 'child' ? { buttons: ['#2a221c', '#2a221c', '#2a221c'] } : p.item.buttons ? { buttons: texts(p.item.buttons, []) } : {}) });
      b.tube(p.paint(cloth(blend(color, '#000000', 0.4), 'cotton')), [[-0.02, -0.008, -0.03], [-0.008, 0.012, -0.012], [0.008, 0.012, -0.012], [0.02, -0.008, -0.03]], 0.0016, { segments: 5, smooth: 3 });
      if (worn === 'work-jacket') for (const t of [0.45, 0.78]) k.loft(k.paint({ finish: 'gloss', color: '#d6d9d6' }), [ring(t - 0.035, 1.05), ring(t + 0.035, 1.05)], { along: true });
      if (p.item.mended !== undefined) { const s = oneOf(p, 'mended', ['left', 'right']) === 'right' ? 1 : -1, thread = p.paint(cloth(str(p.item.thread, '#8f8c86'))), low = 0.31 + 0.275 * (long - 0.2); for (let j = 0; j < 9; j++) { const q = face(s * (0.062 + j * 0.0085), low); b.along(add(q, [0, 0, 0.0052]), add(q, [0.003, 0.01, 0.0055]), (l) => b.box(thread, [-0.0006, 0, -0.0006], [0.0006, l, 0.0006], { bake: false, occlude: false })); } }
    });
  });
  k.done();
}

/** An old banner in its working frame over a table: silk stretched on laced webbing, torn and half mended, hung from four pulleys. `down` 0-1 lets it down from under the ceiling to the height at which one sews; `tears` says how many holes the silk has. */
function bannerFrame(p: Piece): void {
  const { b, w, h, d } = p, ceiling = Math.min(p.ceiling, num(p.item.hung, p.ceiling)), down = Math.min(1, Math.max(0, num(p.item.down, 0))), y = ceiling - 0.34 - (h - 0.4) * down, pine = wood(str(p.item.wood, '#c09a66'), 'pine'), hw = w / 2, hd = d / 2, sw = hw - 0.17, sd = hd - 0.15, silk = str(p.item.color, '#2f4f80'), gold = str(p.item.gold, '#c79a3a');
  for (const s of [-1, 1]) { board(p, pine, [-hw, y - 0.03, s * (hd - 0.04) - 0.03], [hw, y + 0.03, s * (hd - 0.04) + 0.03], 0.006); board(p, pine, [s * (hw - 0.12) - 0.035, y + 0.03, -hd], [s * (hw - 0.12) + 0.035, y + 0.062, hd], 0.005); for (const e of [-1, 1]) outward(b, [s * (hw - 0.12), y + 0.046, e * hd - (e < 0 ? 0.012 : 0)], () => b.cylinder(p.paint(STEEL), [0, 0, 0], [0, 0.012, 0], 0.012, { segments: 6 })); }
  // Under an open roof its pulleys hang from two timbers, `beams` metres to either side of its middle, at the height `hung`.
  const beams = p.item.beams; if (Array.isArray(beams)) for (const s of [-1, 1]) board(p, wood(str(p.item.beam, '#8a6a48')), [s * (hw - 0.12) - 0.08, ceiling, -num(beams[0], hd)], [s * (hw - 0.12) + 0.08, ceiling + 0.19, num(beams[1], hd)], 0.008);
  // Webbing nailed along the bars, and a cord that laces the silk to it, so that it can be let out.
  const web = p.paint(cloth('#d8cfb8', 'canvas')); for (const s of [-1, 1]) b.box(web, [-sw, y - 0.0315, s * (hd - 0.075) - 0.02], [sw, y - 0.0298, s * (hd - 0.075) + 0.02], { bake: false, occlude: false });
  for (const s of [-1, 1]) { const n = Math.round(sw * 2 / 0.085); b.tube(p.paint(cloth('#efe8d6')), many(n * 2 + 1, (i): Vec3 => [-sw + i / (n * 2) * sw * 2, y - 0.0325, s * (i % 2 ? hd - 0.066 : sd - 0.006)]), 0.0013, { segments: 4 }); const m = Math.round(sd * 2 / 0.085); b.tube(p.paint(cloth('#efe8d6')), many(m * 2 + 1, (i): Vec3 => [s * (i % 2 ? hw - 0.15 : sw - 0.006), y - 0.0325, -sd + i / (m * 2) * sd * 2]), 0.0013, { segments: 4 }); }
  // The silk faces the people under it. What is gone is gone; where somebody has been at work, net holds the edges.
  const holes = Math.max(0, Math.round(num(p.item.tears, 7))), tears = many(holes, (i) => ({ u: (i + 0.5) / holes + jitter(p, 0.05), v: between(p, 0.15, 0.85), long: between(p, 0.1, 0.34), wide: between(p, 0.006, 0.02), lean: jitter(p, 0.5), net: i % 7 < 4 })), rag = (u: number, v: number): number => 0.5 + 0.5 * Math.sin(u * 211 + 7 * Math.sin(v * 97)) * Math.sin(v * 173 + 5 * Math.sin(u * 61)), torn = (u: number, v: number): typeof tears[number] | undefined => tears.find((t) => { const q = (v - t.v) / t.long; return Math.abs(q) < 1 && Math.abs(u - t.u - t.lean * (v - t.v) * 0.25) < t.wide * (1 - q * q) * (0.45 + rag(u, v)); });
  const picture = words(p, 'paint+frame+aged', texts(p.item.text, ['Many hands', '^One thread', 'Lower Valley Weavers']).join('\n'), [silk, gold, gold], sw / sd, { finish: 'velvet' }), sag = (u: number, v: number): number => 0.022 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + 0.003 * Math.sin(u * 40 + v * 9), face = (u: number, v: number): Vec3 => { const t = torn(u, v); return [-sw + u * sw * 2, y - 0.033 - sag(u, v) - (t ? 0.012 : 0), -sd + v * sd * 2]; };
  spreadOut(b, picture, 110, Math.max(34, Math.round(sd * 2 / 0.05)), face, { keep: (u, v) => !torn(u, v), shade: (u, v) => 0.86 + 0.14 * Math.cos(u * 46 + Math.sin(v * 6) * 2) });
  for (const t of tears) if (t.net) { const a = t.wide * 1.8, x0 = -sw + (t.u - a) * sw * 2, x1 = -sw + (t.u + a) * sw * 2, z0 = -sd + Math.max(0.02, t.v - t.long * 1.05) * sd * 2, z1 = -sd + Math.min(0.98, t.v + t.long * 1.05) * sd * 2, up = y - 0.031 - sag(t.u, t.v) * 0.9; b.grid(p.paint({ finish: 'sheer', color: blend(silk, '#d8b9a8', 0.4) }, 'thin'), 4, 6, (u, v) => [x0 + (x1 - x0) * u, up, z0 + (z1 - z0) * (1 - v)]); for (let i = 0; i < 22; i++) { const v = i / 21, side = i % 2 ? 1 : -1; b.box(p.paint(cloth('#d9b46a')), [-sw + (t.u + t.lean * (v - 0.5) * t.long * 0.5 + side * t.wide * 1.2) * sw * 2 - 0.004, up - 0.0065, z0 + (z1 - z0) * v - 0.0005], [-sw + (t.u + t.lean * (v - 0.5) * t.long * 0.5 + side * t.wide * 1.2) * sw * 2 + 0.004, up - 0.005, z0 + (z1 - z0) * v + 0.0005], { bake: false, occlude: false }); } }
  // Four ropes over four pulleys, gathered to one cleat's worth of rope at the wall end.
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const x = s * (hw - 0.12), z = e * (hd - 0.04), py = ceiling - 0.075; b.box(p.paint(IRON), [x - 0.02, ceiling - 0.006, z - 0.02], [x + 0.02, ceiling, z + 0.02], { bevel: 0.001 }); for (const q of [-1, 1]) b.box(p.paint(IRON), [x - 0.012, py - 0.022, z + q * 0.013 - 0.0015], [x + 0.012, ceiling - 0.004, z + q * 0.013 + 0.0015], { bevel: 0.0008, occlude: false }); outward(b, [x, py, z - 0.0095], () => b.lathe(p.paint(BRASS), [0, 0, 0], [[0, 0], [0.026, 0], [0.027, 0.002], [0.02, 0.0095], [0.027, 0.017], [0.026, 0.019], [0, 0.019]], 24));
    rope(p, [[x + s * 0.02, y + 0.06, z], [x + s * 0.0212, py, z], [x + s * 0.012, py + 0.019, z], [x - s * 0.006, py + 0.021, z]], 0.0042, '#c8b48c'); rope(p, hung([x - s * 0.006, py + 0.021, z], [-hw + 0.12 + 0.05, py + 0.016, e * (hd - 0.04) * (s > 0 ? 0.92 : 0.85)], s > 0 ? 0.03 : 0.004, 8), 0.0042, '#c8b48c', { plain: true }); hoop(b, p.paint(cloth('#c8b48c', 'canvas')), [x + s * 0.02, y + 0.068, z], 0.012, 0.0055, 1, 9);
  }
  // A card with the number of hours so far, pinned to the bar.
  if (p.item.card) { const card = words(p, 'ink', String(p.item.card), ['#efe9da', '#2c3550'], 2.4); b.box(p.paint(paper()), [0.3, y - 0.024, hd - 0.0098], [0.42, y + 0.026, hd - 0.0088], { bake: false, occlude: false }); b.place([0.36, y + 0.001, hd - 0.0084], 0, () => spreadOut(b, card, 1, 1, (u, v) => [(u - 0.5) * 0.118, (v - 0.5) * 0.048, 0], { single: true })); }
}

export const kinds = { 'on-hooks': onHooks, 'banner-frame': bannerFrame };
