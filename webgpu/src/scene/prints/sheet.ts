import { PlaneNoise, seeded } from '../noise';
import { atLight, blend, css, lab, lightness, tone, type Lab } from './color';

export type Point = readonly [number, number];
export type Context = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

/** What happens to the paint once it is dry, all of it 0-1. */
export interface Surface2D {
  /** Fibers of the sheet itself. */ tooth: number;
  /** How unevenly pigment settles into them; more where more paint lies. */ pigment: number;
  /** Ridges of thick paint catching light from the upper left. */ impasto: number;
}
export interface Stroke { bristles?: number; /** 0-1: how soon the brush runs out of paint. */ dry?: number; /** Lightness differences between bristles. */ streak?: number; alpha?: number; /** Taper at both ends, 0-1. */ taper?: number }
export interface Pass { width: number; length: number; gap: number; /** Radians. */ angle?: (x: number, y: number) => number; /** Lightness differences between strokes. */ jitter?: number; bristles?: number; where?: (x: number, y: number) => boolean }

/**
 * A picture being painted. The shorter side is 1 long, x runs right and y down, whatever the picture's shape, so a line has the
 * same weight in every one. Everything random comes from the picture's own seed.
 */
export class Sheet {
  readonly random: () => number;
  readonly noise: PlaneNoise;
  surface: Surface2D = { tooth: 0.35, pigment: 0.35, impasto: 0 };
  /** The picture is cut to a circle, so whatever follows its edge goes round. */
  disc = false;

  constructor(readonly c: Context, readonly w: number, readonly h: number, readonly colors: readonly string[], readonly seed: number, /** Pixels per unit, along x and y. */ readonly px: Point) {
    this.random = seeded(seed * 7919 + 13);
    this.noise = new PlaneNoise(seed);
    c.lineCap = 'round'; c.lineJoin = 'round';
  }

  /** The color given at `i`, or `fallback`. */
  ink(i: number, fallback: string): string { return this.colors[i] ?? fallback; }
  /** Paper, three pigments and a dark line color that read well together, from however many colors were given. */
  get inks(): readonly [string, string, string, string, string] {
    const paper = this.ink(0, '#f3ecdf'), a = this.ink(1, '#b5653f'), b = this.ink(2, blend(a, '#7d8b74', 0.75)), c = this.ink(3, blend(a, '#d9b26a', 0.7)), dark = this.ink(4, atLight(a, 0.28, 0.4));
    return [paper, a, b, c, dark];
  }

  between(low: number, high: number): number { return low + (high - low) * this.random(); }
  /** Around zero, up to `reach` either way, mostly near the middle. */
  about(reach: number): number { return (this.random() + this.random() - 1) * reach; }
  pick<T>(list: readonly T[]): T { return list[Math.floor(this.random() * list.length) % list.length]!; }
  times<T>(n: number, of: (i: number, t: number) => T): T[] { return Array.from({ length: n }, (_, i) => of(i, n > 1 ? i / (n - 1) : 0)); }

  /** The whole sheet, with a little over the edge for clean borders. */
  fill(color: string | CanvasGradient, alpha = 1): void {
    const { c } = this;
    c.globalAlpha = alpha; c.fillStyle = color; c.fillRect(-0.05, -0.05, this.w + 0.1, this.h + 0.1); c.globalAlpha = 1;
  }
  /** A gradient from the first point to the second. */
  fade(from: Point, to: Point, ...stops: readonly string[]): CanvasGradient {
    const g = this.c.createLinearGradient(from[0], from[1], to[0], to[1]);
    stops.forEach((s, i) => { g.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, s); });
    return g;
  }
  glow(at: Point, inner: number, outer: number, ...stops: readonly string[]): CanvasGradient {
    const g = this.c.createRadialGradient(at[0], at[1], inner, at[0], at[1], outer);
    stops.forEach((s, i) => { g.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, s); });
    return g;
  }

  /** Paints a picture of its own, `w` by `h`, whose upper left corner is at (x, y). It has the same colors, and nothing of it goes over its edges. */
  within({ x, y, w, h }: { x: number; y: number; w: number; h: number }, paint: (s: Sheet) => void): void {
    const { c, px } = this, k = Math.min(w, h);
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.translate(x, y); c.scale(k, k);
    paint(new Sheet(c, w / k, h / k, this.colors, this.seed + Math.round((x + y * 7) * 1000), [px[0] * k, px[1] * k]));
    c.restore();
  }

  /** Starts a path through the points, as a smooth curve unless `sharp`. */
  trace(points: readonly Point[], closed = true, sharp = false): void {
    const { c } = this, n = points.length;
    c.beginPath();
    if (n === 0) return;
    c.moveTo(points[0]![0], points[0]![1]);
    if (sharp || n < 3) { for (let i = 1; i < n; i++) c.lineTo(points[i]![0], points[i]![1]); if (closed) c.closePath(); return; }
    const at = (i: number): Point => (closed ? points[(i + n) % n]! : points[Math.min(n - 1, Math.max(0, i))]!);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p = at(i - 1), q = at(i), r = at(i + 1), s = at(i + 2);
      c.bezierCurveTo(q[0] + (r[0] - p[0]) / 6, q[1] + (r[1] - p[1]) / 6, r[0] - (s[0] - q[0]) / 6, r[1] - (s[1] - q[1]) / 6, r[0], r[1]);
    }
    if (closed) c.closePath();
  }
  shape(points: readonly Point[], color: string | CanvasGradient, alpha = 1, sharp = false): void {
    this.trace(points, true, sharp);
    this.c.globalAlpha = alpha; this.c.fillStyle = color; this.c.fill(); this.c.globalAlpha = 1;
  }
  line(points: readonly Point[], width: number, color: string, alpha = 1, { closed = false, sharp = false }: { closed?: boolean; sharp?: boolean } = {}): void {
    this.trace(points, closed, sharp);
    this.c.globalAlpha = alpha; this.c.strokeStyle = color; this.c.lineWidth = width; this.c.stroke(); this.c.globalAlpha = 1;
  }
  /** Paints only inside the outline. */
  inside(points: readonly Point[], paint: () => void, sharp = false): void {
    this.c.save(); this.trace(points, true, sharp); this.c.clip(); paint(); this.c.restore();
  }
  /** A hand-drawn circle or oval. */
  round(x: number, y: number, r: number, { ry = r, wobble = 0.012, points = 40, turn = 0 }: { ry?: number; wobble?: number; points?: number; turn?: number } = {}): Point[] {
    const o = this.random() * 90, c = Math.cos(turn), s = Math.sin(turn);
    return Array.from({ length: points }, (_, i) => {
      const a = i / points * 2 * Math.PI, k = 1 + (this.noise.fbm(o + Math.cos(a) * 1.6, o + Math.sin(a) * 1.6, 2) - 0.5) * 2 * wobble / Math.max(r, 1e-6) * Math.min(r, 0.3), u = Math.cos(a) * r * k, v = Math.sin(a) * ry * k;
      return [x + u * c - v * s, y + u * s + v * c];
    });
  }
  /** A box cut by hand: its corners a little off and its edges not quite straight. */
  cut(x: number, y: number, w: number, h: number, off = 0.004): Point[] {
    const corners: Point[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]): Point => [a! + this.about(off), b! + this.about(off)]);
    return corners.flatMap((p, i) => { const q = corners[(i + 1) % 4]!; return [0, 0.33, 0.67].map((t): Point => [p[0] + (q[0] - p[0]) * t + (t ? this.about(off * 0.35) : 0), p[1] + (q[1] - p[1]) * t + (t ? this.about(off * 0.35) : 0)]); });
  }

  /** A pen or brush line whose width changes along it. */
  pen(points: readonly Point[], width: number, color: string, { alpha = 1, taper = 0.7, uneven = 0.3 }: { alpha?: number; taper?: number; uneven?: number } = {}): void {
    const path = smoothed(points, 6), n = path.length, o = this.random() * 60, left: Point[] = [], right: Point[] = [];
    if (n < 2) return;
    path.forEach((p, i) => {
      const a = path[Math.max(0, i - 1)]!, b = path[Math.min(n - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1);
      const r = width / 2 * (1 - taper + taper * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.94 + 0.03))), 0.6)) * (1 + (this.noise.fbm(o + t * 9, o, 2) - 0.5) * 2 * uneven);
      left.push([p[0] - (b[1] - a[1]) / l * r, p[1] + (b[0] - a[0]) / l * r]); right.push([p[0] + (b[1] - a[1]) / l * r, p[1] - (b[0] - a[0]) / l * r]);
    });
    this.shape([...left, ...right.reverse()], color, alpha, true);
  }

  /** One loaded brush drawn along the points: bristle lines that differ a little and run out toward the end. */
  brush(points: readonly Point[], width: number, color: string, { bristles = 22, dry = 0.25, streak = 0.05, alpha = 0.85, taper = 0.25 }: Stroke = {}): void {
    const path = smoothed(points, 5), n = path.length, { c } = this;
    if (n < 2) return;
    const normals = path.map((_, i): Point => { const a = path[Math.max(0, i - 1)]!, b = path[Math.min(n - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    for (let k = 0; k < bristles; k++) {
      const across = (k + 0.5) / bristles * 2 - 1 + this.about(0.05), from = Math.floor(Math.pow(this.random(), 3) * dry * n * 0.4), to = Math.ceil(n * (1 - Math.pow(this.random(), 2) * dry * (0.4 + 0.6 * Math.abs(across)))), o = this.random() * 50;
      c.beginPath();
      for (let i = from; i < to; i++) {
        const t = i / (n - 1), narrow = 1 - taper * Math.pow(1 - Math.min(1, Math.min(t, 1 - t) * 6), 2), off = across * width / 2 * narrow + (this.noise.value(o + t * 7, k) - 0.5) * width * 0.05, x = path[i]![0] + normals[i]![0] * off, y = path[i]![1] + normals[i]![1] * off;
        if (i === from) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.globalAlpha = alpha * (0.65 + 0.35 * this.random()); c.strokeStyle = tone(color, this.about(streak * 2)); c.lineWidth = width / bristles * (1.3 + this.random() * 1.1);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  /** Watercolor: thin layers whose edges wander, darker where they dry along the rim. */
  wash(outline: readonly Point[], color: string, { strength = 0.8, layers = 14, bleed = 0.02, rim = 0.22 }: { strength?: number; layers?: number; bleed?: number; rim?: number } = {}): void {
    const { c } = this, base = this.frayed(smoothed(outline, 2, true), bleed * 0.5, 1);
    c.fillStyle = color;
    c.globalAlpha = 1 - Math.pow(1 - strength, 1 / layers);
    for (let i = 0; i < layers; i++) { this.trace(this.frayed(base, bleed * (0.4 + 0.9 * i / layers), 2), true, true); c.fill(); }
    if (rim > 0) this.inside(base, () => { for (const [w, k] of [[0.012, 0.3], [0.006, 0.45], [0.0028, 0.8]] as const) this.line(base, w * 2, tone(color, -0.12, 1.1), rim * k, { closed: true, sharp: true }); }, true);
    c.globalAlpha = 1;
  }
  /** Splits every edge and pushes the new points sideways, finer each time. */
  private frayed(points: readonly Point[], reach: number, times: number): Point[] {
    let out = [...points], size = reach;
    for (let k = 0; k < times; k++) {
      out = out.flatMap((p, i) => { const q = out[(i + 1) % out.length]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, off = this.about(Math.min(size, l * 0.6)); return [p, [(p[0] + q[0]) / 2 - (q[1] - p[1]) / l * off, (p[1] + q[1]) / 2 + (q[0] - p[0]) / l * off] as Point]; });
      size *= 0.6;
    }
    return out;
  }

  /** A piece of colored paper laid on top: it throws a soft shadow and its cut edge catches light. */
  layer(outline: readonly Point[], color: string | CanvasGradient, lift = 0.008, sharp = false): void {
    const { c, px } = this, k = Math.sqrt(px[0] * px[1]);
    c.save();
    for (const [size, alpha] of [[1, 0.3], [0.35, 0.28]] as const) {
      c.shadowColor = `rgba(24,16,10,${alpha})`; c.shadowBlur = lift * size * 2.2 * k; c.shadowOffsetX = lift * size * 0.5 * px[0]; c.shadowOffsetY = lift * size * 1.1 * px[1];
      this.shape(outline, color, 1, sharp);
    }
    c.restore();
    this.inside(outline, () => {
      c.save(); c.translate(0.0012, 0.0018); this.line(outline, 0.0032, '#ffffff', 0.32, { closed: true, sharp }); c.restore();
      c.save(); c.translate(-0.001, -0.0016); this.line(outline, 0.003, '#1a120c', 0.14, { closed: true, sharp }); c.restore();
    }, sharp);
  }

  /** Covers the sheet, or what is clipped, with brush strokes that take their color from `color` where they land. */
  oil(color: (x: number, y: number) => string | Lab, passes: readonly Pass[]): void {
    const { c, w, h } = this;
    for (const { width, length, gap, angle = () => 0, jitter = 0.03, bristles = 5, where } of passes) {
      const columns = Math.ceil(w / gap) + 2, rows = Math.ceil(h / gap) + 2, order = Array.from({ length: columns * rows }, (_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(this.random() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
      for (const i of order) {
        const x = (i % columns - 0.5 + this.about(0.8)) * gap, y = (Math.floor(i / columns) - 0.5 + this.about(0.8)) * gap;
        if (where && !where(x, y)) continue;
        const at = color(Math.min(w, Math.max(0, x)), Math.min(h, Math.max(0, y))), [L, p, q] = typeof at === 'string' ? lab(at) : at, light = L + this.about(jitter * 2), long = length * (0.6 + 0.8 * this.random()) / 2, a = angle(x, y) + this.about(0.35), bend = this.about(0.5);
        const x0 = x - Math.cos(a - bend) * long, y0 = y - Math.sin(a - bend) * long, x1 = x + Math.cos(a + bend) * long, y1 = y + Math.sin(a + bend) * long, nx = -Math.sin(a), ny = Math.cos(a), wide = width * (0.7 + 0.5 * this.random());
        const stroke = (off: number, size: number, l: number, alpha: number): void => {
          c.globalAlpha = alpha; c.strokeStyle = css([l, p, q]); c.lineWidth = size;
          c.beginPath(); c.moveTo(x0 + nx * off, y0 + ny * off); c.quadraticCurveTo(x + nx * off, y + ny * off, x1 + nx * off, y1 + ny * off); c.stroke();
        };
        stroke(0, wide, light, 0.92);
        for (let k = 0; k < bristles; k++) stroke((k + 0.5 + this.about(0.6) - bristles / 2) / bristles * wide * 0.92, wide / bristles * 0.55, light + this.about(0.09), 0.55);
      }
    }
    c.globalAlpha = 1;
  }

  /** Flat opaque paint within an outline, laid on in long strokes that stay a little visible. */
  gouache(outline: readonly Point[], color: string, angle = 0.3, { width = 0.06, streak = 0.035, sharp = false }: { width?: number; streak?: number; sharp?: boolean } = {}): void {
    const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(Math.max(...xs) - x, Math.max(...ys) - y), cos = Math.cos(angle), sin = Math.sin(angle);
    this.shape(outline, color, 1, sharp);
    this.inside(outline, () => {
      for (let k = -r; k < r; k += width * 0.72) {
        const at = (t: number): Point => { const u = t * r, v = k + this.about(width * 0.18); return [x + u * cos - v * sin, y + u * sin + v * cos]; };
        this.brush([at(-1.05), at(-0.3), at(0.4), at(1.05)], width, color, { bristles: Math.max(5, Math.round(width * 260)), dry: 0.2, streak, alpha: 0.55, taper: 0 });
      }
    }, sharp);
  }

  /** One touch of the brush. */
  dab(x: number, y: number, long: number, wide: number, angle: number, color: string | Lab, alpha = 0.9): void {
    const { c } = this;
    c.beginPath(); c.ellipse(x, y, long / 2, wide / 2, angle, 0, 7); c.globalAlpha = alpha; c.fillStyle = css(color); c.fill(); c.globalAlpha = 1;
  }

  /** Small flecks of paint thrown off the brush. */
  spatter(count: number, colors: readonly string[], size = 0.004, inside: (x: number, y: number) => boolean = () => true): void {
    for (let i = 0; i < count; i++) {
      const x = this.random() * this.w, y = this.random() * this.h, r = size * (0.25 + Math.pow(this.random(), 3) * 1.6);
      if (inside(x, y)) { this.c.beginPath(); this.c.ellipse(x, y, r, r * this.between(0.7, 1), this.random() * 3, 0, 7); this.c.globalAlpha = this.between(0.35, 0.8); this.c.fillStyle = this.pick(colors); this.c.fill(); }
    }
    this.c.globalAlpha = 1;
  }
  dot(x: number, y: number, r: number, color: string, alpha = 1): void { const { c } = this; c.beginPath(); c.arc(x, y, r, 0, 7); c.globalAlpha = alpha; c.fillStyle = color; c.fill(); c.globalAlpha = 1; }

  /** Whichever of the colors stands out most on `ground`. */
  strongest(ground: string, ...colors: readonly string[]): string { return [...colors].sort((p, q) => Math.abs(lightness(q) - lightness(ground)) - Math.abs(lightness(p) - lightness(ground)))[0]!; }
}

/** Points along a Catmull-Rom curve, `spans` per stretch. */
export function smoothed(points: readonly Point[], spans: number, closed = false): Point[] {
  const n = points.length, at = (i: number): Point => (closed ? points[(i + n) % n]! : points[Math.min(n - 1, Math.max(0, i))]!), out: Point[] = [];
  if (n < 3) return [...points];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < spans; k++) {
    const p = at(i - 1), q = at(i), r = at(i + 1), s = at(i + 2), t = k / spans, t2 = t * t, t3 = t2 * t;
    out.push([0, 1].map((j) => 0.5 * (2 * q[j]! + (r[j]! - p[j]!) * t + (2 * p[j]! - 5 * q[j]! + 4 * r[j]! - s[j]!) * t2 + (3 * q[j]! - p[j]! - 3 * r[j]! + s[j]!) * t3)) as unknown as Point);
  }
  if (!closed) out.push(points[n - 1]!);
  return out;
}
