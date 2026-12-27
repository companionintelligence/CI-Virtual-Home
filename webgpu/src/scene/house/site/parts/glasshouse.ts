import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { plantOf } from '../../../foliage/species';
import type { Glasshouse } from '../../parts';
import type { Entry, Garden } from '../garden';
import { mix, slab } from '../shapes';
import { pot } from '../soil';
import { bar, post } from '../structures';
import { facing } from '../raised';
import { framed, LOOSE } from './kit';

/** Metres between bars: as wide as a pane was once made. */
const PANE = 0.5, DOOR = 0.82;

/** A house of glass on a low wall. Local z runs from its back at -d/2 to its front at d/2; with a ridge both long sides are fronts. */
export function buildGlasshouse(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, style = 'lean-to', w = 6, d = style === 'span' ? 3 : 2.2, h = 2.9, eave = 1.75, color = '#eef0ea', base = {}, door = style === 'span' ? 'right' : 'front', inside = 'pots', steam = 0, back: free } = item as unknown as Glasshouse;
  const span = style === 'span', y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), random = g.random(i, 'glass'), curb = base.h ?? 0.45, sill = curb + 0.035, a = w / 2, e = d / 2, back = span ? 0 : -e, reach = e - back;
  const frame = b.batch(zone, framed(color)), fine = b.batch(zone, framed(color), 'surface', false), glass = b.batch(zone, { finish: 'gloss', color: '#e4efea' }, 'glass', false), wall = b.batch(zone, facing(base.material ?? 'brick', base.color));
  const pane = (...p: Vec3[]): void => b.polygon(glass, p, LOOSE), slope = (z: number): number => h - (h - eave) * (Math.abs(z - back)) / reach, lean = (): number => (random() - 0.5) * 0.004;
  // The damp lies on the inside, thickest at the foot of each pane. Its material reads metres along the glass and the share of its height.
  const damp = steam > 0.03 ? b.batch(zone, { finish: 'gloss', color: '#e4eceb' }, 'mist', false) : null, fog = Math.min(1, steam), foggy = (points: readonly Vec3[], from: number, to: number, seam: number): void => {
    if (!damp) return;
    const [p0, p1, p2, p3] = points as [Vec3, Vec3, Vec3, Vec3], e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]] as Vec3, e2 = [p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]] as Vec3, cr: Vec3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...cr) || 1, n: Vec3 = [cr[0] / l, cr[1] / l, cr[2] / l], wide = Math.hypot(...e1), normal = b.directionToWorld(n), along = b.directionToWorld([e1[0] / wide, e1[1] / wide, e1[2] / wide]);
    const id = ([[p0, 0, from], [p1, wide, from], [p2, wide, to], [p3, 0, to]] as const).map(([p, u, v]) => { const q = b.toWorld([p[0] - n[0] * 0.006, p[1] - n[1] * 0.006, p[2] - n[2] * 0.006]); return damp.batch.vertex(q[0], q[1], q[2], ...normal, ...along, 1, seam + u, v, damp.tint, 0, 0, 0); }) as [number, number, number, number];
    damp.batch.triangle(id[0], id[1], id[2]); damp.batch.triangle(id[0], id[2], id[3]);
  };
  if (eave > h - 0.2) g.problem(`glasshouse ${i}: its eave at ${eave} has to be lower than its top at ${h}`);
  const doorAt = door === 'front' ? 0 : span ? 0 : mix(back, e, 0.42), t = 0.12, n = Math.max(2, Math.round((w - 0.1) / PANE));
  // The door takes the place of whole panes, so that the bars stay in step.
  const pitch = (w - 0.1) / n, half = door === 'front' ? Math.max(1, Math.round(DOOR / pitch)) * pitch / 2 : DOOR / 2, mid = door === 'front' ? -a + 0.05 + (Math.floor(n / 2) - (Math.round(2 * half / pitch) % 2 ? 0 : 0)) * pitch + (Math.round(2 * half / pitch) % 2 ? pitch / 2 : 0) : doorAt;
  b.place([at[0], y, at[1]], rot, () => {
    const run = (x0: number, z0: number, x1: number, z1: number): void => {
      if (x1 - x0 < 0.02 || z1 - z0 < 0.02) return;
      if (curb > 0.05) b.box(wall, [x0, -0.2, z0], [x1, curb, z1], { skip: ['B', 'T'] });
      b.box(frame, [x0 - 0.02, curb, z0 - 0.02], [x1 + 0.02, sill, z1 + 0.02], { ...LOOSE, bevel: 0.006 });
      b.collider([x0, 0, z0], [x1, eave, z1]);
    };
    const gapped = (from: number, to: number, cut: boolean, draw: (p: number, q: number) => void): void => { if (cut) { draw(from, mid - half - 0.02); draw(mid + half + 0.02, to); } else draw(from, to); };
    gapped(-a, a, door === 'front', (p, q) => run(p, e - t, q, e));
    if (span) run(-a, -e, a, -e + t);
    for (const s of [-1, 1]) gapped(span ? -e + t : -e, e - t, (s < 0 && door === 'left') || (s > 0 && door === 'right'), (p, q) => run(s < 0 ? -a : a - t, p, s < 0 ? -a + t : a, q));
    for (const x of [-a + 0.035, a - 0.035]) { post(b, frame, x, e - 0.035, curb, eave, 0.07); if (span) post(b, frame, x, -e + 0.035, curb, eave, 0.07); }
    // The long glass fronts and the roof over them, every third bar a stout one.
    for (const s of span ? [1, -1] : [1]) {
      const zAt = (v: number): number => s * v;
      bar(b, frame, [-a, eave, zAt(e - 0.03)], [a, eave, zAt(e - 0.03)], 0.075, 0.08);
      // A gutter, and the pipe that empties it into a butt.
      b.sweep(frame, [[-0.05, 0.05], [-0.05, 0.0], [-0.03, -0.028], [0.03, -0.028], [0.05, 0], [0.05, 0.05], [0.042, 0.05], [0.042, 0.004], [0.026, -0.02], [-0.026, -0.02], [-0.042, 0.004], [-0.042, 0.05]].map(([p, q]): Vec2 => [p! * s, q!]), [[-a - 0.03, eave + 0.03, zAt(e + 0.055)], [a + 0.03, eave + 0.022, zAt(e + 0.055)]]);
      b.tube(frame, [[a - 0.05, eave + 0.01, zAt(e + 0.055)], [a - 0.05, eave - 0.1, zAt(e + 0.055)], [a - 0.05, eave - 0.2, zAt(e + 0.03)], [a - 0.05, 0.12, zAt(e + 0.03)], [a - 0.05, 0.05, zAt(e + 0.1)]], 0.026, { segments: 8 });
      for (const v of [0.36, 0.7]) bar(b, fine, [-a + 0.03, slope(back + reach * v) - 0.04, zAt(back + reach * v)], [a - 0.03, slope(back + reach * v) - 0.04, zAt(back + reach * v)], 0.02, 0.03, { ease: 0.002, caps: false });
      for (let k = 0; k <= n; k++) {
        const x = -a + 0.05 + pitch * k, main = k % 3 === 0, way = door === 'front' && s > 0 && x > mid - half + 0.05 && x < mid + half - 0.05, jamb = door === 'front' && s > 0 && Math.abs(Math.abs(x - mid) - half) < 0.03;
        if (k > 0 && k < n && !way) bar(b, jamb ? frame : fine, [x, jamb ? 0 : sill, zAt(e - 0.03)], [x, eave, zAt(e - 0.03)], jamb ? 0.045 : 0.022, jamb ? 0.06 : 0.04, { up: [0, 0, 1], ease: 0.003, caps: false });
        bar(b, main ? frame : fine, [x, eave + 0.02, zAt(e - 0.01)], [x, h - 0.012, zAt(back + 0.02)], main ? 0.038 : 0.02, main ? 0.055 : 0.034, { ease: 0.003, caps: false });
        if (main) b.tube(fine, [0, 0.2, 0.4, 0.6, 0.8, 1].map((u): Vec3 => [x, mix(eave - 0.42, slope(back + reach * 0.62) - 0.05, u) - Math.sin(u * Math.PI) * 0.07, zAt(mix(e - 0.05, back + reach * 0.62, u))]), 0.009, { segments: 6 });
        if (k === n) continue;
        const x1 = x + pitch, z = zAt(e - 0.028), l0 = lean(), l1 = lean(), vent = k % 4 === 2, top = vent ? back + reach * 0.36 : back, front: Vec3[] = [[x, sill, z + l0], [x1, sill, z - l0], [x1, eave, z - l0], [x, eave, z + l0]], roof: Vec3[] = [[x, eave + 0.032 + l1, zAt(e)], [x1, eave + 0.032 - l1, zAt(e)], [x1, slope(top) + 0.004 - l1, zAt(top)], [x, slope(top) + 0.004 + l1, zAt(top)]];
        if (!(door === 'front' && s > 0 && x > mid - half - 0.02 && x1 < mid + half + 0.02)) { const f = s > 0 ? front : [front[1]!, front[0]!, front[3]!, front[2]!]; pane(...f); foggy(f, 0, 0.9 / fog, x + a + 0.3 * k); if (damp) for (let q = 0; q < 5; q++) { const r = 0.003 + random() * 0.005; b.ellipsoid(glass, [x + 0.03 + random() * (pitch - 0.06), sill + 0.002, zAt(e - 0.055 - random() * 0.03)], [r * 1.4, r * 0.55, r], { segments: 6 }); } }
        const f = s > 0 ? roof : [roof[1]!, roof[0]!, roof[3]!, roof[2]!]; pane(...f); foggy(f, 0, 0.75 / fog, x + a + 0.7 * k);
        // Drops hang where the bar across the roof holds them up.
        if (damp) for (let q = 0; q < 4; q++) { const r = 0.0035 + random() * 0.003, v = q % 2 ? 0.36 : 0.7; b.ellipsoid(glass, [x + random() * pitch, slope(back + reach * v) - 0.057, zAt(back + reach * v)], [r, r * 1.5, r], { segments: 6 }); }
        if (vent) opened(x, x1, s);
      }
    }
    /** A light in the roof propped open on its stay. */
    function opened(x: number, x1: number, s: number): void {
      const long = Math.hypot(reach * 0.36, h - slope(back + reach * 0.36)), fall = Math.atan2(h - slope(back + reach * 0.36), reach * 0.36), out = fall - 0.32;
      const end: Vec3 = [0, h + 0.012 - Math.sin(out) * long, s * (Math.abs(back) * (span ? 0 : 1) * -1 + Math.cos(out) * long)], from: Vec3 = [0, h + 0.012, s * (span ? 0 : back)];
      const p = (u: number, v: number): Vec3 => [mix(x, x1, u), mix(from[1], end[1], v), mix(from[2], end[2], v)], sheet = [p(0.03, 1), p(0.97, 1), p(0.97, 0), p(0.03, 0)];
      pane(...(s > 0 ? sheet : sheet.reverse()));
      for (const u of [0.02, 0.98]) bar(b, fine, p(u, 0), p(u, 1), 0.02, 0.026, { ease: 0.002 });
      bar(b, fine, p(0, 1), p(1, 1), 0.026, 0.026, { ease: 0.002 });
      b.cylinder(fine, p(0.5, 0.97), [mix(x, x1, 0.5), slope(back + reach * 0.36) - 0.03, s * (back + reach * 0.36)], 0.005, { segments: 5, bevel: 0 });
    }
    // The ridge, or the plate on the wall, with a row of small crests.
    if (span) { bar(b, frame, [-a - 0.02, h + 0.015, 0], [a + 0.02, h + 0.015, 0], 0.07, 0.08); for (let x = -a + 0.08; x < a; x += 0.16) b.cylinder(fine, [x, h + 0.05, 0], [x, h + 0.13, 0], 0.012, { top: 0.002, segments: 6, bevel: 0, caps: false }); }
    else {
      const lead = b.batch(zone, { finish: 'blackMetal', color: '#8d9092' }), u0 = free ? Math.max(-a, free.from ?? -a) : a, u1 = free ? Math.min(a, free.to ?? a) : a;
      bar(b, frame, [-a, h - 0.01, -e + 0.03], [a, h - 0.01, -e + 0.03], 0.06, 0.1);
      // Where the wall goes on above it, a strip of lead keeps the rain out.
      for (const [p, q] of [[-a, Math.min(u0, a)], [Math.max(u1, -a), a]] as const) if (q - p > 0.05) { b.box(lead, [p - 0.02, h + 0.02, -e - 0.004], [q + 0.02, h + 0.14, -e + 0.008], LOOSE); b.quad(lead, [p - 0.02, h + 0.02, -e + 0.12], [q - p + 0.04, 0, 0], [0, 0.036, -0.12], LOOSE); }
      // Where it stands free above a lower wall, its back is glass as well, on a sill over the gutter, and small crests run along the top.
      if (free && u1 - u0 > 0.2 && h - free.h > 0.15) {
        const z = -e + 0.03, m = Math.max(1, Math.round((u1 - u0) / (2 * PANE)));
        bar(b, frame, [u0, free.h, z], [u1, free.h, z], 0.06, 0.07); b.quad(lead, [u1, free.h - 0.05, -e + 0.02], [u0 - u1, 0, 0], [0, 0.03, -0.24], LOOSE);
        for (let k = 0; k <= m; k++) {
          const x = mix(u0, u1, k / m), x1 = mix(u0, u1, (k + 1) / m), f: Vec3[] = [[x1, free.h, z], [x, free.h, z], [x, h - 0.04, z], [x1, h - 0.04, z]];
          bar(b, k % 3 ? fine : frame, [x, free.h, z], [x, h - 0.04, z], k % 3 ? 0.022 : 0.04, 0.045, { up: [0, 0, 1], ease: 0.003, caps: false });
          if (k < m) { pane(...f); foggy(f, 0, 0.9 / fog, 60 + x); }
        }
        for (let x = u0 + 0.08; x < u1; x += 0.24) b.cylinder(fine, [x, h + 0.03, z], [x, h + 0.12, z], 0.012, { top: 0.002, segments: 5, bevel: 0, caps: false });
      }
    }
    // The ends.
    for (const s of [-1, 1]) {
      const x = s * (a - 0.03), lo = span ? -e : -e, m = Math.max(2, Math.round((e - lo) / PANE)), has = (s < 0 && door === 'left') || (s > 0 && door === 'right'), even = Array.from({ length: m + 1 }, (_, k) => mix(lo + 0.05, e - 0.05, k / m)), cuts = has ? [...even.filter((z) => Math.abs(z - mid) > half + 0.12), mid - half, mid + half].sort((p, q) => p - q) : even;
      for (const q of span ? [1, -1] : [1]) bar(b, frame, [x, eave, q * (e - 0.02)], [x, h, q * back], 0.045, 0.06, { caps: false });
      bar(b, fine, [x, eave, lo + 0.05], [x, eave, e - 0.05], 0.04, 0.045, { ease: 0.003 });
      if (!span) post(b, frame, x, -e + 0.035, curb, h - 0.05, 0.06);
      cuts.forEach((z0, k) => {
        const jamb = has && Math.abs(Math.abs(z0 - mid) - half) < 1e-6;
        if (k > 0 && k < cuts.length - 1) bar(b, jamb ? frame : fine, [x, jamb ? 0 : sill, z0], [x, slope(z0), z0], jamb ? 0.05 : 0.036, jamb ? 0.05 : 0.022, { up: [0, 0, 1], ease: 0.003, caps: false });
        const z1 = cuts[k + 1];
        if (z1 === undefined) return;
        const low: Vec3[] = [[x, sill, z0], [x, sill, z1], [x, eave, z1], [x, eave, z0]], high: Vec3[] = [[x, eave, z0], [x, eave, z1], [x, Math.max(eave + 0.004, slope(z1)), z1], ...(span && z0 < -0.01 && z1 > 0.01 ? [[x, h, 0] as Vec3] : []), [x, Math.max(eave + 0.004, slope(z0)), z0]];
        if (!(has && z0 > mid - half - 0.02 && z1 < mid + half + 0.02)) { const f = s > 0 ? [low[1]!, low[0]!, low[3]!, low[2]!] : low; pane(...f); foggy(f, 0, 0.9 / fog, z0 * 1.7 + 40); }
        pane(...(s > 0 ? high.reverse() : high));
      });
    }
    // The door, folded back against the glass beside it.
    const hang = door === 'front' ? [mid - half + 0.01, e + 0.01, 0] as const : [door === 'left' ? -a - 0.01 : a + 0.01, mid + (door === 'left' ? -half : half) * 1, door === 'left' ? -90 : 90] as const;
    b.place([hang[0], 0, hang[1]], hang[2] - 98, () => {
      const wide = 2 * half - 0.02, tall = eave - 0.045, low = Math.max(0.3, curb);
      for (const x of [0.03, wide - 0.03]) post(b, frame, x, 0, 0.03, tall, 0.045);
      for (const v of [0.09, low + 0.02, tall - 0.03]) bar(b, frame, [0.03, v, 0], [wide - 0.03, v, 0], 0.04, v < 0.1 ? 0.12 : 0.05, { caps: false });
      bar(b, fine, [wide / 2, low, 0], [wide / 2, tall, 0], 0.02, 0.03, { up: [0, 0, 1], caps: false });
      for (const s of [1, -1]) b.quad(fine, s > 0 ? [0.05, 0.12, 0.006] : [wide - 0.05, 0.12, -0.006], [s * (wide - 0.1), 0, 0], [0, low - 0.12, 0], LOOSE);
      pane([0.05, low + 0.04, 0], [wide - 0.05, low + 0.04, 0], [wide - 0.05, tall - 0.05, 0], [0.05, tall - 0.05, 0]);
      b.collider([0, 0, -0.03], [wide, tall, 0.03]);
    });
    furnish(inside);
    /** What grows in it, along the back or beside the aisle. */
    function furnish(what: NonNullable<Glasshouse['inside']>): void {
      b.box(b.batch(zone, { finish: 'brickPaver', color: '#9a6a54' }, 'surface', false), [-a + t, -0.05, (span ? -e : -e) + (span ? t : 0)], [a - t, 0.022, e - t], { bevel: 0.003, occlude: false, skip: ['B'] });
      if (what === 'empty') return;
      const grow = (name: Parameters<typeof plantOf>[0], x: number, v: number, z: number, height: number, radius: number): void => { const [px, py, pz] = b.toWorld([x, v, z]); house.plants.push(plantOf(name, { x: px, z: pz, y: py }, random, { height, radius })); };
      const clay: Surface = { finish: 'clay', color: '#b2714c' }, timber = b.batch(zone, { finish: 'oak', color: '#a98a62' }), slats = b.batch(zone, { finish: 'oak', color: '#b3946b' }, 'surface', false), near = door === 'front' ? [[-a + 0.2, mid - half - 0.2], [mid + half + 0.2, a - 0.2]] as const : [[-a + (door === 'left' ? 0.5 : 0.2), a - (door === 'right' ? 0.5 : 0.2)]] as const;
      // A bed of soil against the wall behind, with tomatoes and vines on wires.
      if (what === 'bed' || !span) {
        const z0 = span ? -e + t : -e + 0.02, deep = span ? 0.6 : Math.min(0.5, d * 0.24), soil = b.batch(zone, { finish: 'soil', color: '#3f3022' }, 'surface', false), brick = b.batch(zone, facing(base.material ?? 'brick', base.color), 'surface', false);
        b.box(brick, [-a + t, 0, z0 + deep], [a - t, 0.2, z0 + deep + 0.1], { ...LOOSE, bevel: 0.004, skip: ['B'] });
        b.quad(soil, [-a + t, 0.16, z0 + deep], [w - 2 * t, 0, 0], [0, 0, -deep], { bake: false });
        b.collider([-a + t, 0, z0], [a - t, 0.3, z0 + deep + 0.1]);
        for (let v = 0.7; v < (span ? eave - 0.1 : h - 0.3); v += 0.42) b.cylinder(fine, [-a + t, v, z0 + 0.06], [a - t, v, z0 + 0.06], 0.003, { segments: 4, bevel: 0, caps: false });
        for (let x = -a + 0.5; x < a - 0.3; x += 0.55 + random() * 0.15) { grow('tomato', x, 0.16, z0 + deep * 0.5, 1.25 + random() * 0.35, 0.3); if (random() < 0.7) grow('lettuce', x + 0.26, 0.16, z0 + deep * 0.75, 0.16, 0.13); }
      }
      if (what === 'pots') for (const [x0, x1] of near) for (const s of span ? [-1, 1] : [1]) {
        const deep = Math.min(0.55, d * 0.26), lo = s > 0 ? e - t - 0.03 - deep : -e + t + 0.03, top = Math.max(0.72, curb + 0.2);
        if (x1 - x0 < 0.4) continue;
        shelf(timber, slats, x0, x1, lo, deep, top);
        for (let x = x0 + 0.13; x < x1 - 0.1; x += 0.19 + random() * 0.15) for (const v of [0.28, 0.74]) { if (random() < 0.16) continue; const r = 0.052 + random() * 0.045, z = lo + deep * v, rim = pot(b, zone, [x, z], top, r, r * 1.75, clay, random), kind = random(); grow(kind < 0.3 ? 'rosemary' : kind < 0.5 ? 'fern' : kind < 0.68 ? 'zinnia' : kind < 0.85 ? 'lettuce' : 'echeveria', x, rim, z, 0.12 + random() * 0.24, r * (1.1 + random() * 0.6)); }
        for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.6 + random() * 0.5) { const r = 0.12 + random() * 0.05; pot(b, zone, [x, lo + deep * 0.5], 0.02, r, r * 1.5, clay, random); }
      }
    }
    function shelf(timber: Brush, slats: Brush, x0: number, x1: number, lo: number, deep: number, top: number): void {
      for (let k = 0, m = Math.round(deep / 0.085); k < m; k++) { const z = lo + (k + 0.5) / m * deep; b.box(slats, [x0, top - 0.02, z - 0.034], [x1, top, z + 0.034], { ...LOOSE, bevel: 0.003 }); }
      for (const z of [lo + 0.03, lo + deep - 0.03]) { bar(b, timber, [x0, top - 0.055, z], [x1, top - 0.055, z], 0.03, 0.07); for (let k = 0, m = Math.max(1, Math.round((x1 - x0) / 1.4)); k <= m; k++) post(b, timber, mix(x0 + 0.04, x1 - 0.04, k / m), z, 0, top - 0.02, 0.045); }
      b.collider([x0, 0, lo], [x1, top, lo + deep]); b.occluder([x0, top - 0.05, lo], [x1, top, lo + deep]);
    }
  });
  g.take('object', slab([at[0], at[1]], w + 0.1, d + 0.1, rot), i);
}
