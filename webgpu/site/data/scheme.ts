// The rooms of a life as a drawing: a scheme, not the plan of the house. Every room has its size, and as many as possible lie beside the rooms they lie beside in the life.
// One rectangle is cut again and again, once for every room but the last (a slicing tree), and the cuts are improved step by step. The same life always gives the same drawing.
import type { Life, LifeRoom } from './lives.ts';

export interface Box { id: string; x: number; y: number; w: number; h: number }
/** An opening between two rooms that lie beside each other, in the middle of the wall they share. */
export interface Door { x: number; y: number; upright: boolean; between: [string, string] }
export interface Scheme { w: number; h: number; rooms: Box[]; doors: Door[]; /** Pairs of the life that the drawing could not bring together. */ apart: [string, string][] }

const W = 120, H = 84, DOOR = 7;
/** A small room is drawn a little larger than it is, so that somebody can stand in it. */
const weight = (r: LifeRoom): number => Math.max(r.m2, 4) ** .72;

function random(seed: string): () => number {
  let a = [...seed].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Rooms are numbers, cuts are "v" (side by side) and "h" (one above the other), in the order of a postfix expression. */
type Token = number | 'v' | 'h';
function cut(tokens: readonly Token[], sizes: readonly number[], out: Float64Array): void {
  interface Node { size: number; room?: number; how?: 'v' | 'h'; a?: Node; b?: Node }
  const stack: Node[] = [];
  for (const t of tokens) if (typeof t === 'number') stack.push({ size: sizes[t], room: t }); else { const b = stack.pop()!, a = stack.pop()!; stack.push({ size: a.size + b.size, how: t, a, b }); }
  const lay = (n: Node, x: number, y: number, w: number, h: number): void => {
    if (n.room !== undefined) { out.set([x, y, w, h], n.room * 4); return; }
    const share = n.a!.size / n.size;
    if (n.how === 'v') { lay(n.a!, x, y, w * share, h); lay(n.b!, x + w * share, y, w * (1 - share), h); } else { lay(n.a!, x, y, w, h * share); lay(n.b!, x, y + h * share, w, h * (1 - share)); }
  };
  lay(stack[0], 0, 0, W, H);
}
/** How long the wall is that two rooms share, and where. */
function shared(o: Float64Array, i: number, j: number): { length: number; x: number; y: number; upright: boolean } {
  const [ax, ay, aw, ah] = o.subarray(i * 4, i * 4 + 4), [bx, by, bw, bh] = o.subarray(j * 4, j * 4 + 4), near = (p: number, q: number): boolean => Math.abs(p - q) < .01;
  if (near(ax + aw, bx) || near(bx + bw, ax)) { const from = Math.max(ay, by), to = Math.min(ay + ah, by + bh); return { length: to - from, x: near(ax + aw, bx) ? bx : ax, y: (from + to) / 2, upright: true }; }
  if (near(ay + ah, by) || near(by + bh, ay)) { const from = Math.max(ax, bx), to = Math.min(ax + aw, bx + bw); return { length: to - from, x: (from + to) / 2, y: near(ay + ah, by) ? by : ay, upright: false }; }
  return { length: 0, x: 0, y: 0, upright: true };
}

export function schemeOf(life: Pick<Life, 'slug' | 'home'>): Scheme {
  const rooms = life.home.rooms, n = rooms.length, sizes = rooms.map(weight), at = new Map(rooms.map((r, i) => [r.id, i])), next = random(life.slug);
  const pairs = rooms.flatMap((r, i) => r.beside.flatMap((b): [number, number][] => { const j = at.get(b); return j !== undefined && j > i ? [[i, j]] : []; }));
  const out = new Float64Array(n * 4);
  const cost = (tokens: readonly Token[]): number => {
    cut(tokens, sizes, out);
    let sum = 0;
    for (const [i, j] of pairs) { const { length } = shared(out, i, j); if (length < DOOR + 2) sum += 6 + Math.hypot(out[i * 4] + out[i * 4 + 2] / 2 - out[j * 4] - out[j * 4 + 2] / 2, out[i * 4 + 1] + out[i * 4 + 3] / 2 - out[j * 4 + 1] - out[j * 4 + 3] / 2) / 12; }
    for (let i = 0; i < n; i++) { const w = out[i * 4 + 2], h = out[i * 4 + 3], long = Math.max(w / h, h / w); sum += long > 1.9 ? (long - 1.9) * 5 : 0; if (Math.min(w, h) < 10) sum += (10 - Math.min(w, h)) * 1.4; }
    return sum;
  };
  let best: Token[] = [], least = Infinity;
  for (let start = 0; start < 4; start++) {
    let now: Token[] = [0]; for (let i = 1; i < n; i++) now.push(i, i % 2 ? 'v' : 'h');
    let price = cost(now);
    const steps = 9000;
    for (let step = 0; step < steps; step++) {
      const heat = 9 * (1 - step / steps) ** 2 + .02, trial = [...now], pick = next(), i = Math.floor(next() * trial.length);
      if (pick < .4) { const nums = trial.flatMap((t, k) => (typeof t === 'number' ? [k] : [])), a = nums[Math.floor(next() * nums.length)], b = nums[Math.floor(next() * nums.length)]; [trial[a], trial[b]] = [trial[b], trial[a]]; }
      else if (pick < .6) { if (typeof trial[i] === 'number') continue; trial[i] = trial[i] === 'v' ? 'h' : 'v'; }
      else {
        if (i + 1 >= trial.length || (typeof trial[i] === 'number') === (typeof trial[i + 1] === 'number')) continue;
        [trial[i], trial[i + 1]] = [trial[i + 1], trial[i]];
        // Still an expression: there are always more rooms than cuts so far.
        let depth = 0, whole = true; for (const t of trial) { depth += typeof t === 'number' ? 1 : -1; if (depth < 1) { whole = false; break; } }
        if (!whole) continue;
      }
      const then = cost(trial);
      if (then <= price || next() < Math.exp((price - then) / heat)) { now = trial; price = then; if (then < least) { least = then; best = trial; } }
    }
  }
  cut(best.length ? best : [0], sizes, out);
  const round = (v: number): number => Math.round(v * 10) / 10;
  const doors: Door[] = [], apart: [string, string][] = [];
  for (const [i, j] of pairs) { const s = shared(out, i, j), between: [string, string] = [rooms[i].id, rooms[j].id]; if (s.length >= DOOR + 2) doors.push({ x: round(s.x), y: round(s.y), upright: s.upright, between }); else apart.push(between); }
  return { w: W, h: H, doors, apart, rooms: rooms.map((r, i) => ({ id: r.id, x: round(out[i * 4]), y: round(out[i * 4 + 1]), w: round(out[i * 4 + 2]), h: round(out[i * 4 + 3]) })) };
}
