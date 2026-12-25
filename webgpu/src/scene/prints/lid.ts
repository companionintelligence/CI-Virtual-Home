import { blend, tone } from './color';
import type { Sheet } from './sheet';

type Painter = (s: Sheet) => void;

/** A sheet in millimetres, and its plain margins left, right, behind and in front. */
export interface Field { across: number; deep: number; margin: readonly [number, number, number, number] }
export const LID_TOP: Field = { across: 232, deep: 205, margin: [14, 14, 14, 22] };
const LID_SIDE: Field = { across: 205, deep: 84, margin: [10, 10, 10, 10] };
/** The middle of the fan below, from the left and from the back. */
export const LID_FAN = [137, 92.5] as const;
const PITCH = 3.2, HOLE = 0.8;

/** Centers of the holes in a field, row by row from the back. */
export function holes({ across, deep, margin: [left, right, back, front] }: Field): [number, number][] {
  const out: [number, number][] = [];
  for (let row = 0, y = back + HOLE; y < deep - front - HOLE; y += PITCH * 0.8660254, row++) for (let x = left + HOLE + (row % 2 ? PITCH / 2 : 0); x < across - right - HOLE; x += PITCH) out.push([x, y]);
  return out;
}

/** Punches a field of round holes through a sheet of `color` laid over what is painted already, the sheet's own thickness showing on their lower sides. */
function perforate(s: Sheet, color: string, wall: string, field: Field): void {
  const { c } = s, k = s.w / field.across, all = holes(field), punch = (dx: number, dy: number, fill: string): void => {
    c.beginPath(); c.rect(-0.1, -0.1, s.w + 0.2, s.h + 0.2);
    for (const [x, y] of all) { c.moveTo((x + dx + HOLE) * k, (y + dy) * k); c.arc((x + dx) * k, (y + dy) * k, HOLE * k, 0, 2 * Math.PI, true); }
    c.fillStyle = fill; c.fill('evenodd');
  };
  punch(-0.2, -0.35, wall); punch(0, 0, color);
}

/** The Companion Core's lid from above: a perforated field over its fan and heatsink. Colors: the shell, the dark inside, metal, the hub's ring. */
const top: Painter = (s) => {
  const { c } = s, k = s.w / LID_TOP.across, [shell, dark, metal, , ring] = s.inks, [x0, y0] = LID_FAN;
  s.fill(blend(dark, '#000000', 0.25));
  // Fins under the duct, the supply along the left, then the fan in its square frame.
  for (let x = 46; x < 220; x += 4.4) s.shape([[x * k, 14 * k], [(x + 1.6) * k, 14 * k], [(x + 1.6) * k, 184 * k], [x * k, 184 * k]], blend(metal, dark, 0.35), 1, true);
  s.shape([[8 * k, 10 * k], [42 * k, 10 * k], [42 * k, 160 * k], [8 * k, 160 * k]], blend(metal, dark, 0.6), 1, true);
  s.shape([[(x0 - 60) * k, (y0 - 60) * k], [(x0 + 60) * k, (y0 - 60) * k], [(x0 + 60) * k, (y0 + 60) * k], [(x0 - 60) * k, (y0 + 60) * k]], blend(dark, metal, 0.22), 1, true);
  s.dot(x0 * k, y0 * k, 57.5 * k, blend(dark, '#000000', 0.45));
  c.save(); c.translate(x0 * k, y0 * k); c.scale(k, k);
  for (let i = 0; i < 9; i++) {
    c.save(); c.rotate(i / 9 * 2 * Math.PI);
    const lit = c.createLinearGradient(30, -15, 40, 14); lit.addColorStop(0, tone(metal, 0.1)); lit.addColorStop(1, blend(metal, dark, 0.75));
    c.beginPath(); c.moveTo(18, -6); c.quadraticCurveTo(40, -16, 56, -4); c.quadraticCurveTo(50, 10, 36, 14); c.quadraticCurveTo(26, 10, 18, 6); c.closePath(); c.fillStyle = lit; c.fill(); c.restore();
  }
  c.restore();
  s.dot(x0 * k, y0 * k, 20 * k, blend(dark, metal, 0.12)); s.dot(x0 * k, y0 * k, 18.5 * k, ring); s.dot(x0 * k, y0 * k, 13.5 * k, blend(dark, metal, 0.12));
  perforate(s, shell, blend(shell, dark, 0.42), LID_TOP);
  s.surface = { tooth: 0, pigment: 0, impasto: 0 };
};

/** Its side: a narrower field over the edges of the fins. */
const side: Painter = (s) => {
  const k = s.w / LID_SIDE.across, [shell, dark, metal] = s.inks;
  s.fill(blend(dark, '#000000', 0.3));
  for (let y = 30; y < 74; y += 3.6) s.shape([[24 * k, y * k], [176 * k, y * k], [176 * k, (y + 1.4) * k], [24 * k, (y + 1.4) * k]], blend(metal, dark, 0.5), 1, true);
  s.shape([[70 * k, 10 * k], [184 * k, 10 * k], [184 * k, 26 * k], [70 * k, 26 * k]], blend(metal, dark, 0.75), 1, true);
  perforate(s, shell, blend(shell, dark, 0.42), LID_SIDE);
  s.surface = { tooth: 0, pigment: 0, impasto: 0 };
};

export const LIDS: Record<string, Painter> = { 'core-top': top, 'core-side': side };
