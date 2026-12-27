import type { Brush, MeshBuilder, Surface, Vec3 } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { GLASS } from '../shell/windows';
import type { Front } from './front';

type Model = 'box' | 'updown' | 'globe' | 'gooseneck';
const MODELS: Partial<Record<string, Model>> = { modern: 'updown', scandi: 'updown', 'mid-century': 'globe', industrial: 'gooseneck' };
const WIDE: Record<Model, number> = { box: 0.18, updown: 0.1, globe: 0.17, gooseneck: 0.32 }, TALL: Record<Model, number> = { box: 0.18, updown: 0.14, globe: 0.2, gooseneck: 0.3 }, IRON: Surface = { finish: 'blackMetal', color: '#23272a' }, LUMENS = 380;

/** Lamps beside a door: those its opening asks for, and beside the way in unless it says no. `hang` draws one at the current place. */
export function buildLanterns(f: Front, hang = (model: Model): void => wallLamp(f.house, f.fit.yard, model)): void {
  const { b, house, half, h, room, reach, sleek, fit: { hole } } = f, asked = hole.opening?.lantern;
  if (asked === false || !(asked || hole.entry)) return;
  const over = asked === 'gooseneck', model = over ? 'gooseneck' : MODELS[house.palette.style.key] ?? (sleek ? 'updown' : 'box'), garage = hole.kind === 'garage', y = Math.min(garage ? 2 : 1.78, h - 0.12), wide = WIDE[model], free = (['left', 'right'] as const).flatMap((side) => f.flank(side, wide + 0.02) ?? []).sort((p, q) => q.free - p.free);
  const sides = over ? [] : free.length > 1 && hole.w >= 1.2 ? free : free.slice(0, 1), even = sides.every((s) => Math.abs(s.from - sides[0]!.from) < 0.02);
  // Clear of the seams between claddings and of the braces of a canopy, and as far out on one side as on the other, where there is room for that.
  const clear = ({ way, from, free: left }: (typeof free)[number], d: number): boolean => { const x = way * (from + d); return d >= wide / 2 + 0.01 && d <= left - wide / 2 + 1e-6 && f.plain(x, y + 0.03, wide, 0.4) && f.braces.every((o) => Math.abs(o.x - x) > wide / 2 + 0.08 || o.foot > y + TALL[model] + 0.03); };
  const places = sides.map((side): Vec3 => {
    const best = Math.min(0.19 + wide / 2, ...(even ? sides : [side]).map((s) => s.free / 2)), spots = [best, ...Array.from({ length: 16 }, (_, i) => [best - 0.03 * (i + 1), best + 0.03 * (i + 1)]).flat()];
    return [side.way * (side.from + ((even ? spots.find((d) => sides.every((s) => clear(s, d))) : undefined) ?? spots.find((d) => clear(side, d)) ?? best)), y, 0];
  });
  // With no wall beside it one hangs over the head.
  if (places.length === 0 && room.above - reach.above > 0.34) places.push([0, h + reach.above + (over ? 0.3 : 0.18), 0]);
  if (places.length === 0) places.push(...[f.aside(wide, y)].filter((at) => at !== null));
  if (places.length === 0) { if (asked) house.problem(`facade: no wall for the lantern at ${hole.at.toFixed(1)} on ${hole.run.level.id} ${hole.run.side}`); return; }
  for (const at of places) {
    b.place(at, 0, () => hang(model));
    if (at[0] !== 0 && at[2] === 0) f.claim(at[0] < 0 ? { left: -at[0] + wide / 2 - half } : { right: at[0] + wide / 2 - half });
  }
  f.lamps.push(...places);
}

/** A lamp on the wall at the current place, and its light. */
export function wallLamp({ b, luminaires }: House, zone: string, model: Model): void {
  LAMPS[model](b, zone);
  luminaires.push({ zone, kind: 'pendant', position: b.toWorld([0, -0.04, 0.3]), lumens: LUMENS, facing: [0, -1, 0] });
}

export const LAMPS: Record<Model, (b: MeshBuilder, zone: string) => void> = {
  /** Glazed on four sides under a hipped cap, on an arm. */
  box: (b, zone) => {
    const iron = b.batch(zone, IRON), panes = b.batch(zone, GLASS, 'glass', false), glow = b.batch(zone, { finish: 'wax', color: '#fff0d2' }, 'shade'), z = 0.135, low = -0.13, high = 0.075, r0 = 0.052, r1 = 0.07;
    b.box(iron, [-0.042, -0.1, 0], [0.042, 0.13, 0.014], { skip: ['N'], bevel: 0.005 });
    b.tube(iron, [[0, 0.085, 0.01], [0, 0.135, 0.045], [0, 0.17, 0.1], [0, 0.155, z]], 0.007, { segments: 6, smooth: 3 });
    b.box(iron, [-r0 - 0.008, low - 0.014, z - r0 - 0.008], [r0 + 0.008, low, z + r0 + 0.008], { bevel: 0.004, bake: false });
    b.lathe(iron, [0, low - 0.014, z], [[0, -0.022], [0.012, -0.014], [0.02, 0]], 8, 60);
    const corner = (sx: number, sz: number, r: number, y: number): Vec3 => [sx * r, y, z + sz * r];
    for (const [sx, sz, tx, tz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]] as const) {
      b.cylinder(iron, corner(sx, sz, r0, low), corner(sx, sz, r1, high), 0.0055, { segments: 4, bevel: 0, caps: false });
      b.polygon(panes, [corner(sx, sz, r0, low), corner(tx, tz, r0, low), corner(tx, tz, r1, high), corner(sx, sz, r1, high)], { bake: false });
      // The cap: a slope on each side up to a square neck.
      b.polygon(iron, [corner(sx, sz, r1 + 0.016, high), corner(tx, tz, r1 + 0.016, high), corner(tx, tz, 0.02, high + 0.055), corner(sx, sz, 0.02, high + 0.055)], { bake: false });
    }
    b.box(iron, [-r1 - 0.016, high - 0.01, z - r1 - 0.016], [r1 + 0.016, high, z + r1 + 0.016], { bake: false });
    b.box(iron, [-0.02, high + 0.055, z - 0.02], [0.02, high + 0.078, z + 0.02], { bevel: 0.004, bake: false });
    b.lathe(glow, [0, low, z], [[0.026, 0], [0.026, 0.125], [0.02, 0.14], [0, 0.146]], b.segments(12, 8), 40);
  },
  /** A slim box that lights the wall over and under it. */
  updown: (b, zone) => {
    const metal = b.batch(zone, { finish: 'aluminium', color: '#2a2d2f' }), lens = b.batch(zone, { finish: 'paper' }, 'lens', false), glow = b.batch(zone, { finish: 'paper', color: '#ffe9c4' }, 'shade'), w = 0.045, h = 0.13, z0 = 0.024, z1 = 0.115;
    b.box(metal, [-0.03, -0.05, 0], [0.03, 0.05, z0], { skip: ['N'] });
    b.box(metal, [-w, -h, z0], [w, h, z1], { skip: ['T', 'B'], bevel: 0.003, upright: true });
    for (const s of [1, -1]) {
      const y = s * (h - 0.012), ring: Vec3[] = [[-w, y, z1], [w, y, z1], [w, y, z0], [-w, y, z0]], r = 0.026, m = (z0 + z1) / 2, spot = Array.from({ length: 10 }, (_, i): Vec3 => { const a = i / 10 * Math.PI * 2; return [Math.cos(a) * r, s * (h - 0.011), m - Math.sin(a) * r]; });
      b.polygon(metal, s > 0 ? ring : [...ring].reverse(), { bake: false });
      b.polygon(lens, s > 0 ? spot : [...spot].reverse(), { bake: false });
      b.quad(glow, [-w + 0.006, s * (h - 0.002) - (s > 0 ? 0.004 : 0), z1 + 0.0006], [2 * w - 0.012, 0, 0], [0, 0.004, 0], { bake: false });
    }
  },
  /** An opal globe on a brass arm. */
  globe: (b, zone) => {
    const brass = b.batch(zone, { finish: 'brass' }), opal = b.batch(zone, { finish: 'porcelain', color: '#fff3dd' }, 'shade'), n = b.segments(20, 12);
    disc(b, brass, 0.055, 0.016, n);
    b.tube(brass, [[0, 0, 0.012], [0, 0, 0.115], [0, 0.012, 0.13], [0, 0.03, 0.13]], 0.008, { segments: 7 });
    b.lathe(brass, [0, 0.022, 0.13], [[0, 0], [0.034, 0.002], [0.038, 0.012], [0.034, 0.02]], n, 50);
    b.ellipsoid(opal, [0, 0.112, 0.13], [0.082, 0.082, 0.082], { segments: n });
  },
  /** An enamelled dome on a bent pipe. */
  gooseneck: (b, zone) => {
    const enamel = b.batch(zone, { finish: 'blackMetal', color: '#1f2325' }), inside = b.batch(zone, { finish: 'porcelain', color: '#fff4df' }, 'shade'), lens = b.batch(zone, { finish: 'paper' }, 'lens', false), n = b.segments(22, 12), z = 0.36, y = 0.02;
    b.place([0, 0.06, 0], 0, () => disc(b, enamel, 0.06, 0.018, n));
    b.tube(enamel, [[0, 0.06, 0.014], [0, 0.07, 0.07], [0, 0.2, 0.14], [0, 0.27, 0.25], [0, 0.23, 0.34], [0, 0.12, z]], 0.0125, { segments: 8, smooth: 4 });
    b.lathe(enamel, [0, y, z], [[0.152, -0.05], [0.156, -0.046], [0.15, -0.03], [0.128, 0.01], [0.086, 0.045], [0.04, 0.064], [0.034, 0.07], [0.034, 0.11], [0.02, 0.118], [0, 0.118]], n, 40);
    b.lathe(inside, [0, y, z], [[0, 0.056], [0.036, 0.054], [0.082, 0.036], [0.122, 0.004], [0.144, -0.034], [0.152, -0.05]], n, 60);
    b.lathe(lens, [0, y - 0.012, z], [[0, -0.03], [0.022, -0.02], [0.03, 0.002], [0.022, 0.03], [0.012, 0.05]], 10, 60);
  },
};
/** A round plate on the wall. */
function disc(b: MeshBuilder, brush: Brush, r: number, t: number, n: number): void { b.cylinder(brush, [0, 0, 0], [0, 0, t], r, { segments: n, bevel: 0.003 }); }
