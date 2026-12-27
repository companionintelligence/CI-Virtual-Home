import { blend } from './color';
import { smoothed, type Point, type Sheet } from './sheet';

/** Graphite, from hardly touched to soft and black. */
const SKINS = ['#aeaeae', '#9f9f9f', '#858585', '#767676', '#a7a7a7', '#929292'], HAIR = ['#363636', '#4c4c4c', '#c9c9c9', '#6b6b6b', '#d6d6d6', '#575757'], CLOTHS = ['#535353', '#646464', '#414141', '#7e7e7e', '#4a4a4a', '#929292'];

/** People who sat for three minutes each, still in their coats: soft pencil on grey board, a tone for the face, one for the hair, and as few lines as will do. `faces:4x3` has that many of them on one sheet, no two alike. */
export function faces(name: string): ((s: Sheet) => void) | null {
  const [, columns, rows] = /^faces:(\d+)x(\d+)$/.exec(name) ?? [];
  if (!columns || !rows) return null;
  return (s) => {
    const w = s.w / Number(columns), h = s.h / Number(rows), ink = s.ink(1, '#2e2e2e');
    for (let i = 0; i < Number(columns) * Number(rows); i++) {
      const x0 = i % Number(columns) * w, y0 = Math.floor(i / Number(columns)) * h, k = Math.min(w, h), skin = s.pick(SKINS), hair = s.pick(HAIR), old = hair === '#d6d6d6' || hair === '#c9c9c9', cx = x0 + w / 2 + s.about(0.04) * k, cy = y0 + h * 0.44, rx = k * s.between(0.15, 0.185), ry = k * s.between(0.205, 0.24), look = s.about(0.3), at = (u: number, v: number): Point => [cx + (u + look * 0.35 * (1 - v * v)) * rx, cy + v * ry], round = (r: number, squash = 1): Point[] => Array.from({ length: 18 }, (_, j): Point => { const a = j / 18 * Math.PI * 2, jaw = Math.sin(a) > 0 ? 1 - 0.16 * Math.pow(Math.sin(a), 2) : 1; return [cx + Math.cos(a) * rx * r * jaw, cy + Math.sin(a) * ry * r * squash]; });
      s.shape([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], s.pick(['#b1b1b1', '#ababab', '#b7b7b7']), 1, true);
      const cloth = s.pick(CLOTHS), wide = k * s.between(0.32, 0.4), neck = cy + ry * 1.28;
      if (s.random() < 0.4) s.wash(round(1.32, 1.12), hair, { strength: 0.75, bleed: 0.01 * k });
      s.wash([[cx - wide, y0 + h * 0.99], [cx - wide * 0.97, neck + k * 0.2], [cx - wide * 0.84, neck + k * 0.07], [cx - rx * 0.9, neck + k * 0.01], [cx - rx * 0.5, neck - k * 0.03], [cx + rx * 0.5, neck - k * 0.03], [cx + rx * 0.9, neck + k * 0.01], [cx + wide * 0.84, neck + k * 0.07], [cx + wide * 0.97, neck + k * 0.2], [cx + wide, y0 + h * 0.99]], cloth, { strength: 0.7, bleed: 0.012 * k });
      s.wash([[cx - rx * 0.42, cy + ry * 0.5], [cx + rx * 0.42, cy + ry * 0.5], [cx + rx * 0.5, neck + k * 0.03], [cx - rx * 0.5, neck + k * 0.03]], skin, { strength: 0.8, bleed: 0.006 * k });
      s.wash(round(1), skin, { strength: 0.85, bleed: 0.007 * k }); for (const q of [0.62, 0.78]) s.wash(smoothed([at(q, -0.62), at(0.94, -0.25), at(0.88, 0.45), at(0.4, 0.95), at(q - 0.02, 0.4), at(q - 0.1, 0)], 4), '#4a4a4a', { strength: 0.13, bleed: 0.02 * k });
      // A crown of hair, a cap, or not much any more.
      const kind = s.random();
      if (kind < 0.62) s.wash([at(-1.08, 0.1), at(-1.12, -0.6), at(-0.6, -1.16), at(0.1, -1.24), at(0.8, -1.05), at(1.12, -0.45), at(1.05, 0.05), at(0.7, -0.5), at(s.about(0.6), -0.72), at(-0.7, -0.48)], hair, { strength: 0.85, bleed: 0.012 * k });
      else if (kind < 0.8) { s.wash([at(-1.12, -0.5), at(-0.9, -1.15), at(0.1, -1.3), at(0.95, -1.1), at(1.12, -0.5)], cloth, { strength: 0.85, bleed: 0.006 * k }); s.pen([at(-1.2, -0.46), at(0.1, -0.56), at(1.3, -0.4)], 0.013 * k, ink); }
      else for (const e of [-1, 1]) s.wash([at(e * 0.92, -0.5), at(e * 1.14, -0.3), at(e * 1.06, 0.12), at(e * 0.94, 0.05)], hair, { strength: 0.8, bleed: 0.005 * k });
      const line = (points: readonly Point[], t = 0.0095): void => { s.pen(smoothed(points, 4), t * k, ink, { taper: 0.6 }); }, brow = s.about(0.06), smile = s.between(-0.06, 0.07);
      // Hair is drawn, not filled: strokes from the parting outwards, darker than the hair itself.
      if (kind < 0.62) { const part = s.about(0.5), strand = blend(hair, '#2e2e2e', old ? 0.45 : 0.6); for (let j = 0; j < 22; j++) { const u = -1.05 + j * 0.1, far = u - part; s.pen(smoothed([at(part + far * 0.35, -1.12 + s.about(0.05)), at(part + far * 0.85, -0.92 + Math.abs(far) * 0.12), at(u * 1.03, -0.56 + Math.abs(u) * s.between(0.1, 0.5))], 3), 0.005 * k, strand, { taper: 0.7 }); } }
      line([at(-1, 0.05), at(-0.93, 0.5), at(-0.5, 0.93), at(0.02, 1.02), at(0.55, 0.9), at(0.94, 0.45), at(1, 0)], 0.011);
      for (const e of [-1, 1]) { line([at(e * 0.62, -0.32 + brow), at(e * 0.38, -0.38), at(e * 0.18, -0.3 - brow)], 0.013); line([at(e * 0.56, -0.08), at(e * 0.38, -0.15), at(e * 0.2, -0.07)]); s.dot(...at(e * 0.38, -0.08), 0.011 * k, ink); }
      line([at(0.05, -0.12), at(0.16, 0.22), at(0.02, 0.29), at(-0.1, 0.26)]); line([at(-0.34, 0.55 - smile), at(0, 0.58 + smile * 0.4), at(0.34, 0.54 - smile)], 0.012); line([at(-0.12, 0.7), at(0.12, 0.7)], 0.006);
      if (old) { line([at(-0.62, 0.28), at(-0.5, 0.52)], 0.005); line([at(0.62, 0.28), at(0.5, 0.52)], 0.005); line([at(-0.4, -0.58), at(0.4, -0.57)], 0.005); }
      if (s.random() < 0.3) { for (const e of [-1, 1]) s.line(s.round(at(e * 0.38, -0.08)[0], at(e * 0.38, -0.08)[1], rx * 0.26), 0.007 * k, ink, 0.9, { closed: true }); line([at(-0.12, -0.1), at(0.12, -0.1)], 0.007); }
      if (kind > 0.45 && kind < 0.72 && s.random() < 0.6) s.wash([at(-0.92, 0.35), at(-0.4, 0.42), at(0, 0.38), at(0.4, 0.42), at(0.92, 0.35), at(0.6, 1.02), at(0, 1.22), at(-0.6, 1.02)], hair, { strength: 0.6, bleed: 0.012 * k });
      // The coat: a collar turned up a little, lapels down to the last button that fits on the board, and shade laid in slanting strokes.
      for (const e of [-1, 1]) line([[cx + e * rx * 0.9, neck + k * 0.01], [cx + e * wide * 0.84, neck + k * 0.07], [cx + e * wide * 0.97, neck + k * 0.2], [cx + e * wide, y0 + h * 0.99]], 0.011);
      const worn = s.random(), button = (): void => { s.pen([[cx + k * 0.03, neck + k * 0.24], [cx + k * 0.034, y0 + h * 0.99]], 0.01 * k, ink); for (const v of [0.3, 0.39]) s.dot(cx - k * 0.012, neck + k * v, 0.014 * k, ink); };
      if (worn < 0.45) { for (const e of [-1, 1]) { line([[cx + e * rx * 0.5, neck - k * 0.045], [cx + e * rx * 0.95, neck + k * 0.02], [cx + e * rx * 0.72, neck + k * 0.11], [cx + k * 0.012, neck + k * 0.25]], 0.013); line([[cx + e * rx * 0.5, neck - k * 0.045], [cx + e * rx * 0.3, neck + k * 0.06], [cx, neck + k * 0.1]]); } button(); }
      else for (const v of worn < 0.75 ? [-0.035, 0.005, 0.045] : [-0.02, 0.07, 0.1]) line([-0.72, -0.35, 0, 0.35, 0.72].map((u): Point => [cx + u * rx * (1 + v), neck + k * (v + 0.045 * (1 - u * u * 1.6) + (worn < 0.75 ? 0 : u * 0.03))]), 0.011);
    }
    s.surface = { tooth: 0.5, pigment: 0.8, impasto: 0 };
  };
}
