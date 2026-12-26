import type { Surface } from '../../geometry/MeshBuilder';
import type { Piece } from '../kit';
import { makeBed } from '../parts/a/bedding';
import { type Shop } from '../parts/a/shape';
import { cushion, pad, scatter } from '../parts/a/upholstery';
import { blend, BRASS, IRON, oneOf, str, wood } from '../things/make';
import { aged, made, used } from './parts';

const CREAM = '#eee8dc';
/** A sofa somebody can sleep on: shut, or pulled out into a bed with bedding on it. `look` arms (slim ones) or none; `bed` colors the covers. */
const sofa = (open: boolean) => made((k: Shop, p: Piece) => {
  const { w, h, d, random } = p, use = used(p), look = oneOf(p, 'look', ['arms', 'none']), cover: Surface = { finish: 'linen', color: str(p.item.color, '#7b8791') }, cloth = k.paint(cover), dark = k.paint({ finish: 'linen', color: blend(cover.color!, '#000000', 0.18) }), deep = open ? 0.92 : d, z0 = -d / 2, arm = look === 'arms' ? 0.13 : 0, hw = w / 2, inner = w - 2 * arm, legs = k.paint(wood('#5a4230', 'walnut')), seat = 0.43;
  for (const s of [-1, 1]) for (const z of [z0 + 0.08, z0 + deep - 0.08]) k.turned(legs, [s * (hw - 0.08), 0, z], [[0.016, 0], [0.024, 0.1]], { segments: 10, last: null });
  if (arm) for (const s of [-1, 1]) pad(k, cloth, [s < 0 ? -hw : hw - arm, 0.09, z0 + 0.02], [s < 0 ? -hw + arm : hw, 0.62, z0 + deep], { r: 0.035, edge: 0.04, crown: 0.006, room: true });
  // The back: a frame, and cushions that lean on it.
  pad(k, cloth, [-hw + arm * 0.6, 0.09, z0], [hw - arm * 0.6, h - 0.1, z0 + 0.15], { r: 0.03, edge: 0.04, crown: 0.004, room: true });
  const n = inner > 1.35 ? 2 : 1, cw = inner / n;
  for (let i = 0; i < n; i++) k.at([-inner / 2 + cw * (i + 0.5), 0.46, z0 + 0.2], () => cushion(k, cloth, cw - 0.012, h - 0.46, 0.17, { random, r: 0.05, crown: 0.035, bottom: true }), { pitch: 78 });
  if (!open) {
    pad(k, cloth, [-hw + arm, 0.09, z0 + 0.12], [hw - arm, 0.27, z0 + deep - 0.03], { r: 0.012, edge: 0.012, crown: 0.001, room: true });
    // The seam behind which the bed is folded away, with its strap.
    k.brick(dark, [-hw + arm + (arm ? 0.02 : 0.09), 0.262, z0 + deep - 0.055], [hw - arm - (arm ? 0.02 : 0.09), 0.272, z0 + deep - 0.031], { bevel: 0.001 }); k.bar(dark, [[-0.07, 0.255, z0 + deep - 0.032], [-0.05, 0.215, z0 + deep - 0.015], [0.05, 0.215, z0 + deep - 0.015], [0.07, 0.255, z0 + deep - 0.032]], 0.028, 0.004, { up: [0, 0, 1], smooth: 1 });
    for (let i = 0; i < n; i++) k.at([-inner / 2 + cw * (i + 0.5), 0.27, z0 + 0.19 + (deep - 0.2) / 2], () => cushion(k, cloth, cw - 0.006, deep - 0.2, seat - 0.27, { random, r: 0.045, crown: 0.03, sag: 0.01 + use * 0.025, welt: use < 0.5 ? dark : null })); scatter(k, p, seat + 0.02, z0 + 0.3, inner > 1.35 ? [-inner / 2 + 0.25, inner / 2 - 0.25] : [inner / 2 - 0.25], 0.42); return;
  }
  pad(k, cloth, [-hw + arm, 0.09, z0 + 0.12], [hw - arm, 0.24, z0 + deep - 0.05], { r: 0.012, edge: 0.012, crown: 0.001, room: true });
  // The frame that came out from under the seat, on its bent steel legs.
  const steel = k.paint({ finish: 'gloss', color: '#4a4d50' }), bx = inner / 2 - 0.07, end = d / 2 - 0.02; for (const s of [-1, 1]) k.rod(steel, [[s * bx, 0.262, z0 + 0.3], [s * bx, 0.262, end]], 0.013, { segments: 8 }); k.rod(steel, [[-bx, 0.262, end], [bx, 0.262, end]], 0.013, { segments: 8 }); for (const z of [z0 + deep + 0.18, end - 0.06]) k.rod(steel, [[-bx + 0.03, 0.262, z], [-bx + 0.03, 0.03, z], [-bx + 0.06, 0.008, z], [bx - 0.06, 0.008, z], [bx - 0.03, 0.03, z], [bx - 0.03, 0.262, z]], 0.0115, { segments: 8, smooth: 1 });
  makeBed(k, p, { w: inner - 0.03, l: d - 0.34, y: 0.272, z: z0 + 0.32, t: 0.12, side: 0.1, foot: 0.14, cover: str(p.item.bed, CREAM), quilt: p.item.quilt, blanket: null, pillows: 'one', r: 0.03 });
});

/** A bed that folds up into a cupboard: shut, or down with its bedding. `look` plain, panels (framed doors) or wood. `shelf` puts a board with books over the head. */
const wallBed = (open: boolean) => made((k: Shop, p: Piece) => {
  const { w, h, d } = p, use = used(p), look = oneOf(p, 'look', ['plain', 'panels', 'wood']), deep = open ? 0.42 : d, z0 = -d / 2, zf = z0 + deep, skin: Surface = look === 'wood' ? wood(str(p.item.color, '#b58f62')) : { finish: 'paintedWood', color: aged(str(p.item.color, '#e9e6dd'), use) }, body = k.paint(skin), t = 0.028, hw = w / 2, inside = k.paint(look === 'wood' ? wood('#c7a67c', 'whiteOak') : { finish: 'paintedWood', color: blend(skin.color!, '#ffffff', 0.4) }), metal = k.paint(look === 'panels' ? BRASS : IRON);
  for (const s of [-1, 1]) k.board(body, [s < 0 ? -hw : hw - t, 0, z0], [s < 0 ? -hw + t : hw, h, zf - (open ? 0 : 0.022)], { bevel: 0.002, upright: true, room: true }); k.board(body, [-hw + t, h - t, z0], [hw - t, h, zf - (open ? 0 : 0.022)], { bevel: 0.002 }); if (look === 'panels') k.brick(body, [-hw - 0.02, h - 0.014, z0], [hw + 0.02, h + 0.02, zf + 0.012], { bevel: 0.008 });
  /** The front, which is the underside of the bed: seen from outside when it is up. */
  const front = (tall: number): void => {
    const wide = w - 0.008, n = look === 'plain' ? 1 : 2; for (let i = 0; i < n; i++) { const x0 = -wide / 2 + wide * i / n + 0.0015, x1 = -wide / 2 + wide * (i + 1) / n - 0.0015; if (look !== 'panels') { k.board(body, [x0, 0, 0], [x1, tall, 0.022], { bevel: 0.0015, upright: true }); continue; } const s = 0.09; k.board(inside, [x0 + s - 0.01, 0.01, 0.002], [x1 - s + 0.01, tall - 0.01, 0.012], { bevel: 0 }); for (const x of [x0, x1 - s]) k.board(body, [x, 0, 0], [x + s, tall, 0.022], { bevel: 0.002, upright: true }); for (const y of [0, tall * 0.45, tall - s]) k.board(body, [x0 + s, y, 0], [x1 - s, y + s, 0.022], { bevel: 0.002 }); }
    const grip = Math.min(0.32, w * 0.22); for (const s of [-1, 1]) k.rod(metal, [[s * grip - 0.07, tall * 0.83, 0.02], [s * grip - 0.07, tall * 0.83, 0.046], [s * grip + 0.07, tall * 0.83, 0.046], [s * grip + 0.07, tall * 0.83, 0.02]], 0.0055, { segments: 8 });
  };
  if (!open) { k.board(body, [-hw + t, 0, zf - 0.075], [hw - t, 0.075, zf - 0.057], { bevel: 0.001 }); k.at([0, 0.08, zf - 0.022], () => front(h - 0.084)); return; }
  k.board(inside, [-hw + t, 0, z0], [hw - t, h - t, z0 + 0.012], { bevel: 0, room: true }); const plinth = 0.24; k.board(body, [-hw + t, 0, z0 + 0.012], [hw - t, plinth, z0 + 0.05], { bevel: 0.002 });
  // Two arms with gas struts let it down slowly.
  const iron = k.paint({ finish: 'gloss', color: '#5b5e60' }), long = d - 0.06, bx = hw - t - 0.02; for (const s of [-1, 1]) { k.rod(iron, [[s * (bx + 0.006), 0.98, z0 + 0.14], [s * (bx + 0.006), 0.46, z0 + 0.52]], 0.0085, { segments: 8 }); k.rod(k.paint({ finish: 'chrome' }), [[s * (bx + 0.006), 0.98, z0 + 0.14], [s * (bx + 0.006), 0.72, z0 + 0.33]], 0.0115, { segments: 8 }); k.board(body, [s < 0 ? -bx - 0.001 : bx - 0.021, plinth, z0 + 0.06], [s < 0 ? -bx + 0.021 : bx + 0.001, 0.36, z0 + long], { bevel: 0.002, room: true }); }
  k.board(body, [-bx, plinth, z0 + long - 0.022], [bx, 0.36, z0 + long], { bevel: 0.002 }); k.at([0, plinth - 0.001, z0 + 0.06], () => k.board(body, [-bx, -0.02, 0], [bx, 0.001, long - 0.07], { bevel: 0.001 })); for (const s of [-1, 1]) k.rod(iron, [[s * (bx - 0.09), plinth - 0.01, z0 + long - 0.1], [s * (bx - 0.09), 0.012, z0 + long - 0.07], [s * (bx - 0.2), 0.012, z0 + long - 0.07]], 0.012, { segments: 8 });
  makeBed(k, p, { w: bx * 2 - 0.05, l: long - 0.1, y: plinth + 0.02, z: z0 + 0.07, t: 0.2, side: 0.05, foot: 0, cover: str(p.item.bed, CREAM), quilt: p.item.quilt, r: 0.045 });
  if (p.item.shelf !== false) { const y = Math.min(h - 0.45, 1.36); k.board(inside, [-hw + t, y, z0 + 0.012], [hw - t, y + 0.02, z0 + 0.24], { bevel: 0.0015 }); let x = -hw + 0.09; for (let i = 0; i < 9; i++) { const thick = 0.02 + p.random() * 0.03, tall = 0.17 + p.random() * 0.08; k.brick(k.paint({ finish: 'canvas', color: ['#8a4a3a', '#d8cdb4', '#3f5a6b', '#6e7a55', '#c8a24e', '#39363a'][Math.floor(p.random() * 6)]! }), [x, y + 0.02, z0 + 0.03], [x + thick, y + 0.02 + tall, z0 + 0.18], { bevel: 0.0015 }); x += thick + 0.0015; } }
});
export const kinds: Record<string, (p: Piece) => void> = { 'sofa-bed': sofa(false), 'sofa-bed-open': sofa(true), 'wall-bed': wallBed(false), 'wall-bed-open': wallBed(true) };
