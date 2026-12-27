// A kitchen from the walls it stands at: the sink under the window, the hob away from it, tall units at the ends, wall cupboards between, and what a family leaves on the worktop.
import type { Side } from '../../house/types';
import { type Extra, FACE, type Hole, NAMES, type Room, SKIRTING, type Thing, together } from './home';
import { along, at, lengthwise, mm, OPPOSITE, spanOf, STEP, TOWARD, type Where, without } from './measure';

/** What stands in a run, from its west or north end. A dot is worktop with cupboards under it, as wide as there is room. */
type Unit = 'fridge' | 'tall' | 'pantry' | 'sink' | 'dish' | 'hob' | 'wash' | '.';
export interface KitchenLook {
  /** The walls it stands at. One is a line, two that meet an L, two that face each other a galley, three a U. The first one gets the sink. Each may list its units, as `'fridge . sink dish . hob .'`, and say between which places it runs. */
  walls: readonly (Side | { side: Side; units?: string; from?: number; to?: number })[];
  color: string; /** Of the wall cupboards, where it differs. */ upperColor?: string;
  top?: 'marble' | 'butcher' | 'terrazzo' | 'quartz' | 'concrete';
  /** Wall cupboards over the worktop where no window is. */ uppers?: 'closed' | 'glass' | 'open' | 'none';
  /** An island or a table to work at before the first wall, `away` metres in front of its units. */ island?: { w?: number; d?: number; stools?: number; stool?: string; away?: number; along?: Where; color?: string; top?: KitchenLook['top']; turn?: 0 | 90 };
  /** What stands on the worktop, in the order it is put down; a kitchen in use has five to nine things. */ things?: readonly string[];
  range?: Extra; fridge?: Extra; /** Width of the sink unit; 1.2 when left out, 0.8 is the least. */ sink?: number;
}
export interface Kitchen { things: Thing[]; /** Metres of free worktop, island included. */ worktop: number; sink: Thing | null; hob: Thing | null; island: Thing | null }

const PIECE: Readonly<Record<Exclude<Unit, '.'>, readonly [type: string, w: number]>> = { fridge: ['fridge', 0.72], tall: ['tall-cabinet', 0.6], pantry: ['pantry', 0.8], sink: ['sink-run', 1.2], dish: ['dishwasher', 0.6], hob: ['range', 0.6], wash: ['washing-machine', 0.6] };
/** Height a sill needs for a worktop to pass under it, depth of a run from the face of the wall, and the longest piece of worktop. */
const TOP = 0.88, DEEP = 0.65, LONG = 1.7, LEAST = 0.3;
const IN_USE = ['kettle-and-mug', 'cutting-board-set', 'fruit-bowl', 'utensil-crock', 'bread-bin', 'oil-pair', 'herb-pots', 'toaster'] as const;

/** What a run holds when nothing is said, from the corner it shares with another one outward, or from west and north. */
function usual(k: number, n: number, facing: boolean): string {
  if (n === 1) return 'fridge . sink dish . hob .';
  if (facing) return k === 0 ? '. sink dish .' : 'fridge . hob .';
  return n === 2 ? (k === 0 ? '. sink dish . fridge' : '. hob .') : ['. sink dish .', '. hob .', '. fridge tall'][k]!;
}

export function kitchen(room: Room, look: KitchenLook): Kitchen {
  const group = together(), walls = look.walls.map((w) => (typeof w === 'string' ? { side: w } : w)) as { side: Side; units?: string; from?: number; to?: number }[], out: Kitchen = { things: [], worktop: 0, sink: null, hob: null, island: null }, counters: Thing[] = [];
  const ends = (side: Side): readonly [Side, Side] => (lengthwise(side) ? ['W', 'E'] : ['N', 'S']), meets = (a: Side, b: Side): boolean => lengthwise(a) !== lengthwise(b), color = look.color, top = look.top ?? 'butcher', facing = walls.length === 2 && walls[1]!.side === OPPOSITE[walls[0]!.side];
  walls.forEach((wall, k) => {
    const { side } = wall, full = spanOf(room.inner, side), [near, far] = ends(side), others = walls.filter((o) => o !== wall && meets(o.side, side)).map((o) => o.side), doors = [...room.doors.filter((d) => (d.rooms[0] === room ? d.side : OPPOSITE[d.side]) === side), ...room.holes.filter((h) => h.side === side && h.opening.type !== 'window' && h.opening.type !== 'glass')].map((d) => [d.at - d.w / 2 - 0.08, d.at + d.w / 2 + 0.08] as const);
    // No worktop crosses a window that reaches below it.
    const deep = room.holes.filter((h) => h.side === side && (h.opening.type === 'window' || h.opening.type === 'glass') && h.sill < TOP && h.head > TOP), cut = [...doors, ...deep.map((h) => [h.at - h.w / 2 - 0.04, h.at + h.w / 2 + 0.04] as const)];
    // A corner belongs to the wall that is named first.
    const own = (end: Side): boolean => others.includes(end), first = (end: Side): boolean => own(end) && walls.findIndex((w) => w.side === end) > k;
    const stretch: readonly [number, number] = [full[0] + (wall.from ?? 0), wall.to === undefined ? full[1] : full[0] + wall.to], [a0, b0] = [...without(stretch, cut)].sort((p, q) => q[1] - q[0] - p[1] + p[0])[0] ?? stretch, a = a0 + (own(near) && a0 < full[0] + DEEP ? DEEP : 0), b = b0 - (own(far) && b0 > full[1] - DEEP ? DEEP : 0);
    for (const end of [near, far]) if (first(end)) counters.push(track(room.by(side, end === near ? 0 : { from: 'end', v: 0 }, 'corner-run', { w: DEEP, color, top, hand: end === near ? 'left' : 'right' }, group))), out.worktop += DEEP;
    let units = (wall.units ?? usual(k, walls.length, facing)).split(/\s+/).filter(Boolean) as Unit[];
    if (!wall.units && own(far) && !own(near)) units = [...units].reverse();
    lay(side, a, b, units, deep.filter((h) => h.at > stretch[0] && h.at < stretch[1]));
  });
  function track(t: Thing): Thing { out.things.push(t); return t; }

  /** Lays one run: things of fixed width, and worktop that takes what is left, so that the sink comes to stand under the window. */
  function lay(side: Side, a: number, b: number, units: readonly Unit[], deep: readonly Hole[]): void {
    const unknown = units.find((u) => u !== '.' && !PIECE[u]);
    if (unknown) throw new Error(`${room.name}: a kitchen has no "${unknown}"; there are ${Object.keys(PIECE).join(', ')} and .`);
    const wide = (u: Unit): number => (u === '.' ? 0 : u === 'fridge' ? Number(look.fridge?.w ?? 0.72) : u === 'hob' ? Number(look.range?.w ?? 0.6) : u === 'sink' ? look.sink ?? 1.2 : PIECE[u][1]), fixed = units.reduce((n, u) => n + wide(u), 0), rest = b - a - fixed, dots = units.filter((u) => u === '.').length;
    if (rest < dots * LEAST - 0.01) { room.problem(`the kitchen at its ${NAMES[side]} wall needs ${mm(fixed + dots * LEAST)} m for "${units.join(' ')}" and has ${mm(b - a)} m${deep.length > 0 ? `, because the sill of the window at ${deep[0]!.at} lies at ${deep[0]!.sill} m; one over a worktop begins at 0.95 or higher` : ''}`); return; }
    const k = units.indexOf('sink'), window = room.holes.filter((h) => h.side === side && (h.opening.type === 'window' || h.opening.type === 'glass') && h.at > a && h.at < b).sort((p, q) => q.w - p.w)[0], before = units.slice(0, k).filter((u) => u === '.').length, after = dots - before;
    // Worktop before the sink so long that the sink stands in the middle of the window, as far as the rest allows.
    let share = dots ? rest * before / dots : 0;
    if (k >= 0 && window && dots) { const want = window.at - a - units.slice(0, k).reduce((n, u) => n + wide(u), 0) - wide('sink') / 2; share = before ? (after ? Math.min(rest - after * LEAST, Math.max(before * LEAST, want)) : rest) : 0; }
    let u = a, wasHob = false;
    units.forEach((unit, i) => {
      if (unit === '.') {
        const w = i < k || k < 0 ? (k < 0 ? rest / dots : share / before) : (rest - share) / after, n = Math.max(1, Math.ceil(w / LONG - 1e-6));
        for (let j = 0; j < n; j++) { const c = track(room.by(side, at(mm(u + w / n * (j + 0.5))), 'counter-run', { w: mm(w / n), color, top }, group)); counters.push(c); uppers(side, c); }
        u += w; out.worktop += w;
      } else {
        const w = wide(unit), [type] = PIECE[unit], painted = unit === 'fridge' ? look.fridge ?? {} : unit === 'hob' ? look.range ?? {} : unit === 'wash' ? {} : { color, ...(unit === 'sink' || unit === 'dish' ? { top } : {}) }, t = track(room.by(side, at(mm(u + w / 2)), type, { ...painted, ...(unit === 'dish' || unit === 'wash' ? {} : { w }) }, group));
        if (unit === 'sink') { out.sink = t; out.worktop += Math.max(0, w - 0.6); }
        if (unit === 'dish') { counters.push(t); uppers(side, t); out.worktop += w; }
        if (unit === 'hob') { out.hob = t; wasHob = true; if (!behind(side, t, 1.5)) track(room.by(side, at(t.at), 'range-hood', { w }, group)); room.on(t, 'pot-on-hob', 0.12, -0.12, { y: 0.92 }); }
        u += w;
      }
    });
    if (wasHob && out.sink && out.hob && Math.abs(out.hob.p[0] - out.sink.p[0]) + Math.abs(out.hob.p[1] - out.sink.p[1]) < 0.95 + wide('sink') / 2 && out.sink.side === side) room.problem(`the hob stands ${mm(Math.abs(out.hob.at - out.sink.at))} m from the sink; leave 0.6 m of worktop between them`);
  }
  /** Whether a window lies behind a place at a wall, above a height. */
  function behind(side: Side, t: Thing, y: number): boolean { return room.holes.some((h) => h.side === side && h.head > y && Math.abs(h.at - t.at) < (h.w + t.w) / 2 + 0.05); }
  function uppers(side: Side, t: Thing): void {
    const kind = look.uppers ?? 'closed';
    if (kind === 'none' || t.w < 0.34 || room.holes.some((h) => h.side === side && h.head > 1.45 && Math.abs(h.at - t.at) < (h.w + t.w) / 2 + 0.02)) return;
    track(room.by(side, at(t.at), 'upper-cabinets', { w: t.w, y: 1.45, color: look.upperColor ?? color, ...(kind === 'glass' && { glass: true }), ...(kind === 'open' && { open: true }) }, group));
  }

  if (look.island) {
    const { w = 1.8, d = 0.9, stools = 2, stool = 'bar-stool', away = 1.15, along: where = { from: 'mid', v: 0 }, color: own = look.upperColor ?? color, top: slab = top, turn = 0 } = look.island, side = walls[0]!.side, [dx, dz] = STEP[OPPOSITE[side]], deep = turn ? w : d, wide = turn ? d : w, v = along(where, spanOf(room.inner, side), wide), off = DEEP + away + deep / 2, line = lengthwise(side) ? (side === 'N' ? room.inner.z0 : room.inner.z1) : side === 'W' ? room.inner.x0 : room.inner.x1;
    if (away < 1.05) room.problem(`there are ${away} m between the island and the units; 1.05 to 1.3 m let two people work and doors open`);
    const p = lengthwise(side) ? [v, mm(line + dz * off)] as const : [mm(line + dx * off), v] as const, rot = TOWARD[OPPOSITE[side]] + turn, island = out.island = track(room.put('breakfast-bar', p, rot, { w, d, color: own, top: slab }, group)), far = d / 2 + 0.2;
    for (let i = 0; i < stools; i++) { const s = (i - (stools - 1) / 2) * Math.min(0.62, (w - 0.2) / stools), a = rot * Math.PI / 180; track(room.put(stool, [mm(p[0] + Math.sin(a) * far + Math.cos(a) * s), mm(p[1] + Math.cos(a) * far - Math.sin(a) * s)], rot + 180, {}, group)); }
    out.worktop += w; counters.unshift(island);
  }
  // Things in use, spread over the worktops: one here, one there, with room to work between them.
  const list = [...look.things ?? IN_USE], spots = counters.filter((c) => c.item.type !== 'dishwasher').flatMap((c) => { const n = Math.max(1, Math.floor(c.w / 0.62)); return Array.from({ length: n }, (_, i) => ({ c, u: (i - (n - 1) / 2) * (c.w / n) })); });
  spots.sort((p, q) => Math.abs(q.c.at - (out.sink?.at ?? 0)) % 0.7 - Math.abs(p.c.at - (out.sink?.at ?? 0)) % 0.7);
  list.slice(0, Math.max(2, Math.ceil(spots.length * 0.8))).forEach((type, i) => { const s = spots[i]; if (s) room.on(s.c, type, s.u, s.c === out.island ? 0.05 : -0.12, { y: 0.9 }); });
  out.worktop = mm(out.worktop);
  if (out.worktop < 2) room.problem(`the kitchen has ${out.worktop} m of worktop; two people need 3 m, a family 5 m`);
  return out;
}
export { FACE, SKIRTING };
