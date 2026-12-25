import type { Finish, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { STYLES } from '../../../house/styles';
import { atLight, blend, distance, lightness, tone, turned } from '../../../prints/color';
import { isArt } from '../../../prints/names';
import type { Piece } from '../../kit';
import { LOOSE, between, pick, times, timber } from './common';

/** The painter an item asks for: its art style, or its motif by name or number. */
export function subject(p: Piece): string {
  const { artStyle, motif } = p.item;
  for (const name of [artStyle, motif]) if (typeof name === 'string' && isArt(name)) return name;
  return subjectOf(motif) ?? `motif-${Math.floor(p.random() * 3)}`;
}
/** A motif by name or number. */
export function subjectOf(motif: unknown): string | null {
  const name = String(motif ?? '').trim();
  return isArt(name) ? name : /^\d+$/.test(name) ? `motif-${Number(name) % 3}` : null;
}

/** Ground, three colors and a line color for a picture, so that it belongs to its room. */
export function inks(p: Piece, own: string | undefined = p.item.color): string[] {
  const { accent, wood, fabric, style } = p.palette, deep = blend(atLight(wood.color ?? '#5a4636', 0.27, 0.6), '#23272c', 0.55);
  const kin = [...STYLES[style].accent, fabric.color ?? accent].filter((c) => distance(c, accent) > 0.09 && lightness(c) < 0.8), [b, c] = [kin[0] ?? turned(accent, 150, 0.8), kin[1] ?? turned(accent, 55, 0.9)];
  const trio = pick(p, [[accent, b, c], [accent, c, b], [b, accent, c]]), warm = pick(p, ['#f0e9dc', '#ece4d5', '#f3eee4', '#e9e2d3']);
  if (!own) return [blend(warm, accent, 0.05), ...trio.map(printable), deep];
  const light = lightness(own);
  if (light > 0.78) return [blend(own, warm, light > 0.9 ? 0 : 0.3), ...trio.map(printable), deep];
  if (light < 0.32) return [blend(own, '#1d2023', 0.4), ...trio.map((k) => atLight(k, Math.max(0.66, lightness(k)))), '#e9dfca'];
  return [blend(warm, own, 0.07), printable(own), ...trio.filter((k) => distance(k, own) > 0.08).concat(turned(own, 140, 0.7), turned(own, 60, 0.8)).slice(0, 2).map(printable), deep];
}
/** Ink that holds against pale paper without going black. */
const printable = (c: string): string => { const l = lightness(c); return l > 0.76 ? atLight(c, 0.74, 1.15) : l < 0.4 ? atLight(c, 0.42, 1.1) : c; };

/** Pictures painted in oil hang without glass. */
const OILS = new Set(['landscape', 'seascape', 'lemons', 'colourfield']);

interface Moulding { bar: number; depth: number; /** Height of the edge beside the picture. */ sight: number; profile: Vec2[]; surface: Surface }
type Shape = 'slim' | 'flat' | 'scoop' | 'gilt' | 'cane' | 'float';

/** A moulding's section, from the picture's edge outward and off the wall. */
function moulding(shape: Shape, surface: Surface, k = 1): Moulding {
  const section: Record<Shape, { points: Vec2[]; sight: number }> = {
    slim: { sight: 0.03, points: [[0, 0], [0, 0.028], [0.002, 0.03], [0.014, 0.03], [0.016, 0.028], [0.016, 0]] },
    flat: { sight: 0.022, points: [[0, 0], [0, 0.02], [0.002, 0.022], [0.006, 0.022], [0.009, 0.028], [0.0115, 0.03], [0.029, 0.03], [0.032, 0.027], [0.032, 0]] },
    scoop: { sight: 0.018, points: [[0, 0], [0, 0.015], [0.002, 0.018], [0.006, 0.018], [0.008, 0.0155], [0.015, 0.017], [0.023, 0.022], [0.029, 0.029], [0.032, 0.034], [0.036, 0.036], [0.041, 0.034], [0.044, 0.028], [0.044, 0]] },
    gilt: { sight: 0.02, points: [[0, 0], [0, 0.018], [0.003, 0.021], [0.007, 0.021], [0.009, 0.018], [0.013, 0.02], [0.018, 0.0255], [0.022, 0.027], [0.026, 0.0245], [0.028, 0.019], [0.028, 0]] },
    cane: { sight: 0.024, points: [[0.003, 0], [0, 0.007], [0.0005, 0.016], [0.006, 0.024], [0.014, 0.027], [0.022, 0.024], [0.0275, 0.016], [0.028, 0.007], [0.025, 0]] },
    float: { sight: 0.05, points: [[0, 0], [0, 0.048], [0.002, 0.05], [0.007, 0.05], [0.009, 0.048], [0.009, 0]] },
  };
  const { points, sight } = section[shape], wide = shape === 'float' ? 1 : k;
  return { bar: Math.max(...points.map((q) => q[0])) * wide, depth: Math.max(...points.map((q) => q[1])), sight, profile: points.map(([x, y]) => [x * wide, y]), surface };
}

/** The frame a home of this kind would choose. */
export function chosen(p: Piece, oil = false, floats = false): Moulding {
  const { style, wood, metal, trim } = p.palette, own = p.item.frame ?? p.item.frameColor, white: Surface = { finish: 'paintedWood', color: trim }, black: Surface = { finish: 'paintedWood', color: '#232325' }, gold: Surface = { finish: 'brass', color: '#b08a4a' }, oak: Surface = { finish: 'oak', color: '#b9915f' };
  const choices: Record<typeof style, [Shape, Surface][]> = {
    modern: [['slim', { finish: 'blackMetal' }], ['slim', oak], ['slim', wood]], farmhouse: [['flat', wood], ['flat', white], ['flat', { finish: 'oak', color: '#a47c4f' }]], cottage: [['scoop', white], ['gilt', gold], ['flat', wood]],
    mediterranean: [['scoop', wood], ['gilt', gold], ['flat', wood]], 'mid-century': [['slim', wood], ['slim', gold], ['flat', { finish: 'walnut', color: '#6e4a31' }]], industrial: [['slim', { finish: 'blackMetal' }], ['slim', metal], ['flat', black]],
    scandi: [['slim', { finish: 'whiteOak', color: '#cdb592' }], ['slim', white], ['slim', wood]], tropical: [['cane', { finish: 'bamboo', color: '#b98f55' }], ['flat', wood], ['slim', wood]], craftsman: [['flat', wood], ['flat', { finish: 'oak', color: '#8a5f38' }], ['scoop', wood]],
  };
  const [shape, surface] = pick(p, choices[style]);
  return moulding(floats || (oil && shape === 'slim') ? 'float' : shape, typeof own === 'string' ? timber(own) : surface, between(p, 0.9, 1.15));
}

export interface Hanging { /** Middle and outer size, on the wall at `back`. */ x: number; y: number; w: number; h: number; back: number }
const rect = (x: number, y: number, w: number, h: number, z: number): Vec3[] => [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]];
const picture = (p: Piece, name: string, colors: readonly string[], [x, y, z]: Vec3, w: number, h: number, finish: Finish, salt: number): void => {
  const brush = p.b.print(p.zone, { name, colors, aspect: Math.round(w / h * 1000) / 1000, seed: Math.floor(salt) % 9973 }, finish);
  p.b.quad(brush, [x - w / 2, y - h / 2, z], [w, 0, 0], [0, h, 0], { bake: Math.max(w, h) > 0.5 });
};

/** A framed picture: moulding, glass over a bevelled mount for work on paper, bare canvas for oils. */
export function framed(p: Piece, { x, y, w, h, back }: Hanging, name: string, colors: readonly string[], salt: number, { frame, mount, floats = false }: { frame?: Moulding; /** Width of the mount as a share of the shorter side; 0 for none. */ mount?: number; /** A canvas set in a thin frame with a gap around it. */ floats?: boolean } = {}): void {
  const { b } = p, oil = floats || OILS.has(name.replace(/@.*/, '')), made = frame ?? chosen(p, oil, floats), small = Math.min(1, Math.min(w, h) / 0.42), bar = made.bar * small, iw = w - 2 * bar, ih = h - 2 * bar;
  b.sweep(p.paint(made.surface), made.profile.map(([a, c]) => [a * small, c]), rect(x, y, iw, ih, back), { closed: true, up: [0, 0, 1] });
  b.occluder([x - w / 2, y - h / 2, back], [x + w / 2, y + h / 2, back + made.depth * 0.8]);
  if (made.sight > 0.04) { stretched(p, { x, y, w: iw - 0.014, h: ih - 0.014, back }, name, colors, salt, made.depth - 0.008); b.quad(p.paint({ finish: 'paintedWood', color: '#1b1a19' }), [x - iw / 2, y - ih / 2, back + 0.004], [iw, 0, 0], [0, ih, 0], { bake: false }); return; }
  const face = back + made.sight - 0.005;
  if (oil) { picture(p, name, colors, [x, y, face], iw + 0.002, ih + 0.002, 'canvas', salt); return; }
  // Paper, mount and glass read as one smooth sheet, since what shines is the glass in front of them.
  const margin = (mount ?? pick(p, [0, 0.1, 0.13, 0.16])) * Math.min(iw, ih), m = margin < 0.018 ? 0 : Math.min(0.095, margin);
  if (m === 0) { picture(p, name, colors, [x, y, face], iw + 0.002, ih + 0.002, 'gloss', salt); return; }
  const lift = m * 0.09, ww = iw - 2 * m, wh = ih - 2 * m, card = p.paint({ finish: 'gloss', color: blend(colors[0]!, '#f6f3ec', 0.72) }), core = p.paint({ finish: 'gloss', color: '#fbf9f4' });
  const outer = rect(x, y, iw + 0.002, ih + 0.002, face), edge = rect(x, y + lift, ww, wh, face), foot = rect(x, y + lift, ww - 0.006, wh - 0.006, face - 0.003), around = times(4, (i) => [[i, (i + 1) % 4, 4 + (i + 1) % 4], [i, 4 + (i + 1) % 4, 4 + i]] as const).flat();
  b.mesh(card, [...outer, ...edge], around, 20); b.mesh(core, [...edge, ...foot], around, 20);
  picture(p, name, colors, [x, y + lift, face - 0.003], ww - 0.006, wh - 0.006, 'gloss', salt);
}

/** A canvas pulled over a stretcher: the picture in front, primed cloth folded around the sides. */
export function stretched(p: Piece, { x, y, w, h, back }: Hanging, name: string, colors: readonly string[], salt: number, depth = 0.036): void {
  const { b } = p, side = p.paint({ finish: 'canvas', color: tone(blend(colors[0]!, colors[4] ?? '#4a443c', 0.12), 0.01) }), r = 0.003;
  b.sweep(side, [[0, 0], [0, depth], [r * 0.7, depth - r * 0.3], [r, depth - r], [r, 0]], rect(x, y, w - 2 * r, h - 2 * r, back), { closed: true, up: [0, 0, 1] });
  picture(p, name, colors, [x, y, back + depth], w - 2 * r, h - 2 * r, 'canvas', salt);
  // The cloth is folded at the corners.
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const) b.box(side, [x + sx * (w / 2 - 0.03) - 0.03, y + sy * h / 2 - 0.001, back + 0.002], [x + sx * (w / 2 - 0.03) + 0.03, y + sy * h / 2 + 0.001, back + depth - 0.004], { ...LOOSE, skip: ['N'] });
  b.occluder([x - w / 2, y - h / 2, back], [x + w / 2, y + h / 2, back + depth]);
}
