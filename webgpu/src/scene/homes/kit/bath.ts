// A bath, a toilet, a laundry: things that hang on pipes, set so that each can be used, nothing tall stands before a window, and nobody looks at the toilet from the door.
import type { Side } from '../../house/types';
import { type Extra, NAMES, num, type Room, type Thing, together } from './home';
import { ahead, around, at, type Box, corners, cross, inBox, lengthwise, mm, OPPOSITE, outline, type P, spanOf, strip } from './measure';
import { PIECES } from '../../furniture/registry';

export interface Wanted { type: string; /** Metres free in front of it. */ free: number; extra?: Extra; /** The wall, and where on it, when it is to stand nowhere else. */ side?: Side; at?: number; /** 1 likes a corner, -1 does not mind the open wall. */ corner?: number; /** By how much the light of a window helps it. */ light?: number; /** Not to be seen from the door. */ hidden?: true }
interface Try { side: Side; v: number; shape: P[]; zone: P[]; cost: number }
const STEPS = 0.1;

/** Finds the best place at the walls for every thing of a small room, all together, and puts them there. */
export function arrange(room: Room, wanted: readonly Wanted[], what: string): Thing[] {
  const inner = room.inner, group = together(), taken: P[][] = [
    ...room.doors.map((d) => corners(strip(room.box, d.rooms[0] === room ? d.side : OPPOSITE[d.side], d.at - d.w / 2 - 0.03, d.at + d.w / 2 + 0.03, 0.8))),
    ...room.holes.filter((h) => h.opening.type === 'door' || h.opening.type === 'slider').map((h) => corners(strip(room.box, h.side, h.at - h.w / 2, h.at + h.w / 2, 0.8))), ...room.things.filter((t) => t.y0 < 1 && t.mount !== 'rug').map((t) => outline(t.p, t.rot, t.w, t.d)),
  ], entrances = [...room.doors.map((d) => ({ side: d.rooms[0] === room ? d.side : OPPOSITE[d.side], at: d.at, w: d.w })), ...room.holes.filter((h) => h.opening.type === 'door').map((h) => ({ side: h.side, at: h.at, w: h.w }))];
  const tries = wanted.map((it): Try[] => {
    const [w, h, d] = [num(it.extra?.w, PIECES[it.type]!.size[0]), num(it.extra?.h, PIECES[it.type]!.size[1]), num(it.extra?.d, PIECES[it.type]!.size[2])], out: Try[] = [];
    for (const side of ['N', 'E', 'S', 'W'] as const) {
      if (it.side && it.side !== side) continue;
      const [a, b] = spanOf(inner, side), line = { N: inner.z0, S: inner.z1, W: inner.x0, E: inner.x1 }[side], way = side === 'N' || side === 'W' ? 1 : -1, rot = { N: 0, W: 90, S: 180, E: 270 }[side];
      if (b - a < w - 0.02) continue;
      const places = it.at !== undefined ? [it.at] : [a + w / 2, b - w / 2, ...room.holes.filter((o) => o.side === side).map((o) => o.at), ...Array.from({ length: Math.max(0, Math.floor((b - a - w) / STEPS)) }, (_, i) => a + w / 2 + (i + 1) * STEPS)];
      for (const v of new Set(places.map(mm))) {
        if (v - w / 2 < a - 0.02 || v + w / 2 > b + 0.02) continue;
        const off = 0.03 + d / 2, p: P = lengthwise(side) ? [v, line + way * off] : [line + way * off, v], shape = outline(p, rot, w, d), zone = outline(ahead(p, rot, d / 2 + it.free / 2), rot, Math.min(w, 0.9), it.free), window = room.holes.find((o) => o.side === side && Math.abs(o.at - v) < (o.w + w) / 2 - 0.02 && o.opening.type !== 'door');
        const low = Math.min(...[...shape, p].map(([x, z]) => room.home.headroom(room.storey, inner.x0 + (x - inner.x0) * 0.98, inner.z0 + (z - inner.z0) * 0.98))), stand = room.home.headroom(room.storey, ...ahead(p, rot, d / 2 + 0.25));
        if (window && h > window.sill + 0.1 && window.sill < h - 0.1) continue;
        // Nor before the window around the corner.
        if (room.holes.some((o) => o.side !== side && o.opening.type !== 'door' && o.opening.type !== 'slider' && h > o.sill + 0.1 && o.sill < h - 0.1 && cross(shape, corners(strip(room.box, o.side, o.at - o.w / 2, o.at + o.w / 2, 0.38)), 0.05))) continue;
        if (h > low + 0.02 || stand < 1.85) continue;
        if (taken.some((t) => cross(shape, t, 0.03)) || around(zone).x0 < inner.x0 - 0.06 || around(zone).x1 > inner.x1 + 0.06 || around(zone).z0 < inner.z0 - 0.06 || around(zone).z1 > inner.z1 + 0.06) continue;
        const gap = Math.min(v - w / 2 - a, b - v - w / 2), seen = entrances.some((e) => e.side === OPPOSITE[side] && Math.abs(e.at - v) < (e.w + w) / 2) ? 1 : 0, near = Math.min(9, ...room.holes.filter((o) => o.opening.type !== 'door').map((o) => (o.side === side ? Math.abs(o.at - v) : 1.5)));
        // A narrow strip beside a thing gathers dust and serves nobody.
        const slit = gap > 0.04 && gap < 0.18 && it.type !== 'toilet' ? 0.6 : it.type === 'toilet' && gap < 0.2 ? (0.2 - gap) * 4 : 0;
        out.push({ side, v, shape, zone, cost: (it.corner ?? 0) * Math.min(gap, 1) * 2 + slit + (it.hidden ? seen * 3 : 0) + (it.light ?? 0) * Math.min(near, 2) });
      }
    }
    return out.sort((p, q) => p.cost - q.cost).slice(0, 46);
  });
  let best: Try[] | null = null, least = Infinity;
  const order = wanted.map((_, i) => i).sort((p, q) => PIECES[wanted[q]!.type]!.size[0] * PIECES[wanted[q]!.type]!.size[2] - PIECES[wanted[p]!.type]!.size[0] * PIECES[wanted[p]!.type]!.size[2]), chosen: Try[] = [];
  const place = (k: number, cost: number): void => {
    if (cost >= least) return;
    if (k === order.length) { least = cost; best = [...chosen]; return; }
    for (const t of tries[order[k]!]!) {
      if (cost + t.cost >= least) break;
      const before = order.slice(0, k).map((i) => chosen[i]!);
      // Zones may overlap: one person stands there at a time.
      if (before.some((o) => cross(o.shape, t.shape, 0.01) || cross(o.shape, t.zone, 0.05) || cross(o.zone, t.shape, 0.05))) continue;
      chosen[order[k]!] = t;
      // Pipes in one wall are cheap, and look calm.
      place(k + 1, cost + t.cost + (before.length && !before.some((o) => o.side === t.side) ? 0.35 : 0));
    }
  };
  place(0, 0);
  if (!best) {
    const none = wanted.filter((_, i) => tries[i]!.length === 0).map((w) => w.type);
    room.problem(`${what} does not fit into ${room.w} by ${room.d} m${none.length ? `: no wall has a place for ${none.join(' and ')}` : `: ${wanted.map((w) => w.type).join(', ')} each find a place, but not together`}`);
    return [];
  }
  return wanted.map((it, i) => room.by(best![i]!.side, at(best![i]!.v), it.type, it.extra ?? {}, group));
}

export interface BathLook { /** What it holds: any of toilet, basin, vanity, double, shower, bath, clawfoot, soaking, washer, dryer. */ with: readonly ('toilet' | 'basin' | 'vanity' | 'double' | 'shower' | 'bath' | 'clawfoot' | 'soaking' | 'washer' | 'dryer')[]; color?: string; /** A thing at a wall of your choice: `{ bath: ['N'] }`, or at an x or z of it: `{ bath: ['N', 2.4] }`. */ at?: Partial<Record<string, readonly [Side, number?]>>; towel?: string; mat?: string }
const WET: Readonly<Record<BathLook['with'][number], Wanted>> = {
  toilet: { type: 'toilet', free: 0.6, hidden: true, corner: 0.15 }, basin: { type: 'pedestal-sink', free: 0.65, light: 0.4 }, vanity: { type: 'vanity-sink', free: 0.7, light: 0.4 }, double: { type: 'double-vanity', free: 0.75, light: 0.4 },
  shower: { type: 'shower-cubicle', free: 0.6, corner: 1.5 }, bath: { type: 'bathtub', free: 0.6, corner: 1.2 }, clawfoot: { type: 'clawfoot-tub', free: 0.55 }, soaking: { type: 'soaking-tub', free: 0.55 }, washer: { type: 'washing-machine', free: 0.8, corner: 1 }, dryer: { type: 'dryer', free: 0.8, corner: 0.6 },
};
/** A bathroom or a toilet: what it holds, set along its walls, with towels, a mat, paper within reach. */
export function bath(room: Room, look: BathLook): Thing[] {
  const wanted = look.with.map((k): Wanted => { const w = WET[k], own = look.at?.[k]; return { ...w, ...(own && { side: own[0], ...(own[1] !== undefined && { at: own[1] }) }), ...(look.color && (k === 'vanity' || k === 'double') && { extra: { color: look.color } }) }; }), done = arrange(room, wanted, 'the bath');
  if (done.length === 0) return done;
  const find = (re: RegExp): Thing | undefined => done.find((t) => re.test(t.item.type)), tub = find(/tub|shower/), basin = find(/sink|vanity/), towel = look.towel ?? '#d8cfc0', group = done[0]!.group;
  if (tub) {
    const m = ahead(tub.p, tub.rot, tub.d / 2 + 0.3), mat = room.put('bath-mat', m, tub.rot, { w: Math.min(0.8, tub.w), d: 0.5, color: look.mat ?? towel }, group);
    done.push(mat);
  }
  hangTowels(room, done, basin ?? tub, towel);
  if (basin && basin.w > 0.8) room.on(basin, 'vanity-set', /double/.test(basin.item.type) ? 0 : Math.min(basin.w * 0.33, basin.w / 2 - 0.2), -0.12, { y: 0.88 }); // Between two basins, or beside the one.
  return done;
}
/** A rail for towels on free wall near the basin or the tub. */
function hangTowels(room: Room, done: readonly Thing[], near: Thing | undefined, color: string): void {
  if (!near) return;
  const w = 0.55, free = (side: Side, v: number): boolean => {
    const box: Box = strip(room.inner, side, v - w / 2, v + w / 2, 0.14), way = corners(box);
    return room.outer(side) && room.holes.some((h) => h.side === side && Math.abs(h.at - v) < (h.w + w) / 2 + 0.05) ? false : !room.things.some((t) => t.y1 > 0.95 && t.mount !== 'ceiling' && cross(outline(t.p, t.rot, t.w, t.d), way, 0.01)) && !room.doors.some((d) => (d.rooms[0] === room ? d.side : OPPOSITE[d.side]) === side && Math.abs(d.at - v) < (d.w + w) / 2 + 0.05) && corners(box).every(([x, z]) => inBox(room.inner, x, z, 0.02) && room.home.headroom(room.storey, x, z) > 1.5);
  };
  let best: [number, Side, number] | null = null;
  for (const side of ['N', 'E', 'S', 'W'] as const) { const [a, b] = spanOf(room.inner, side); for (let v = a + w / 2 + 0.05; v < b - w / 2; v += 0.05) { if (!free(side, v)) continue; const line = { N: room.inner.z0, S: room.inner.z1, W: room.inner.x0, E: room.inner.x1 }[side], p: P = lengthwise(side) ? [v, line] : [line, v], far = Math.hypot(p[0] - near.p[0], p[1] - near.p[1]); if (!best || far < best[0]) best = [far, side, mm(v)]; } }
  if (best) room.by(best[1], at(best[2]), 'towel-rail', { w, color, y: 1.0 }, done[0]!.group);
}

/** Washing: the machines with a top to fold on, a basket, a shelf over them. */
export function laundry(room: Room, side: Side, where: Parameters<Room['by']>[1], { dryer = true, shelf = true, basket = true, color = '#d9d4c8' }: { dryer?: boolean; shelf?: boolean; basket?: boolean; color?: string } = {}): Thing[] {
  const group = together(), n = dryer ? 2 : 1, all = room.by(side, where, 'worktop', { w: n * 0.62, d: 0.62, y: 0.86, top: 'butcher' }, group), out = [all], one = (type: string, u: number): Thing => room.by(side, at(mm(all.at + u)), type, {}, group);
  out.push(one('washing-machine', dryer ? -0.31 : 0)); if (dryer) out.push(one('dryer', 0.31));
  if (shelf && !room.holes.some((h) => h.side === side && Math.abs(h.at - all.at) < (h.w + n * 0.62) / 2)) out.push(room.by(side, at(all.at), 'upper-cabinets', { w: n * 0.62, y: 1.5, open: true, color }, group));
  if (basket) out.push(room.on(all, 'towel-stack', 0.12, 0, { y: 0.89 }));
  return out;
}
export { NAMES };
