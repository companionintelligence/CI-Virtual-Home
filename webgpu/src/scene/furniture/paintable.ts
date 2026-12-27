/** Share of the light that whites begin to be dulled at, and that the whitest of all throws back: fresh paint, paper and glazes stay below what a color on a screen can say. */
const WHITE = 0.68, WHITEST = 0.8;
const whites = new Map<string, string>();
/** A color as paint, cloth or glaze can have it. */
export function paintable(color: string): string {
  let known = whites.get(color);
  if (known === undefined) {
    const full = color.length === 4 ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}` : color, share = [1, 3, 5].map((i) => { const c = Number.parseInt(full.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }), most = Math.max(...share);
    const k = most > WHITE ? (WHITE + (most - WHITE) * (WHITEST - WHITE) / (1 - WHITE)) / most : 1;
    whites.set(color, known = k === 1 ? color : `#${share.map((c) => { const v = c * k; return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255).toString(16).padStart(2, '0'); }).join('')}`);
  }
  return known;
}
