import type { Vec3 } from '../../geometry/MeshBuilder';
import type { House, HouseRoom } from '../context';
import { roofsOf, within } from '../roofs/model';
import { capOf, underRoof } from '../roofs/placed';
import { OUTWARD, wallPoint, type WallHole } from '../walls';
import { leafOf } from './doors';
import type { Interior } from './interior';

/** Rooms that flow into each other share at least this much air. */
const WIDE = 0.6;

/** Lists every way from room to room on a storey: doorways, and wherever two rooms meet without a wall. */
export function linkRooms(house: House, interior: Interior): void {
  const { openings } = house, { xs, zs, screens, level } = interior;
  for (const s of screens) for (const { at, w, sill, head, rooms: [a, b] } of s.doors) {
    if (s.solid && s.style !== 'half' && a !== b) openings.push({ rooms: [a.zone, b.zone], center: s.axis === 'x' ? [at, (sill + head) / 2, s.line] : [s.line, (sill + head) / 2, at], normal: s.axis === 'x' ? [0, 0, 1] : [1, 0, 0], halfWidth: w / 2 });
  }
  // Rooms side by side on open floor, found along each line of the grid.
  const seams = (along: readonly number[], lines: readonly number[], normal: Vec3, pair: (i: number, k: number) => readonly [HouseRoom, HouseRoom] | null): void => {
    for (let k = 1; k < lines.length - 1; k++) {
      let open: { a: HouseRoom; b: HouseRoom; from: number; to: number } | null = null;
      const close = (): void => {
        if (!open || open.to - open.from < WIDE) { open = null; return; }
        const middle = (open.from + open.to) / 2, y = level.floor + 1.4;
        openings.push({ rooms: [open.a.zone, open.b.zone], center: normal[0] ? [lines[k]!, y, middle] : [middle, y, lines[k]!], normal, halfWidth: (open.to - open.from) / 2 });
        open = null;
      };
      for (let i = 0; i < along.length - 1; i++) {
        const now = pair(i, k);
        if (open && now?.[0] === (open as { a: HouseRoom }).a && now[1] === (open as { b: HouseRoom }).b) (open as { to: number }).to = along[i + 1]!;
        else { close(); if (now) open = { a: now[0], b: now[1], from: along[i]!, to: along[i + 1]! }; }
      }
      close();
    }
  };
  // Shelves between two rooms leave only their doorways open.
  const shut = (axis: 'x' | 'z', u: number, line: number): boolean => screens.some((s) => s.style === 'bookcase' && s.axis === axis && Math.abs(s.line - line) < 0.2 && u > s.from && u < s.to && !s.doors.some((d) => Math.abs(u - d.at) < d.w / 2));
  const meet = (i: number, j: number, i2: number, j2: number): readonly [HouseRoom, HouseRoom] | null => { const a = interior.at(i, j), b = interior.at(i2, j2); return a && b && !a.door && !b.door && a.room !== b.room ? [a.room, b.room] : null; };
  seams(zs, xs, [1, 0, 0], (j, k) => (shut('z', (zs[j]! + zs[j + 1]!) / 2, xs[k]!) ? null : meet(k - 1, j, k, j)));
  seams(xs, zs, [0, 0, 1], (i, k) => (shut('x', (xs[i]! + xs[i + 1]!) / 2, zs[k]!) ? null : meet(i, k - 1, i, k)));
}

/** A room whose ceiling is the roof itself reaches up to where that is highest. Eaves of roofs further up hang over it too. */
export function reachRoofs(house: House): void {
  const steps = Array.from({ length: 21 }, (_, i) => i / 20);
  for (const room of house.rooms) {
    const zone = house.zones.find((z) => z.id === room.zone), { floor, ceiling, bounds: { x, z, w, d } } = room;
    if (!zone || !room.indoor || !underRoof(room) || room.level.spec.knee !== undefined) continue;
    const over = roofsOf(house).filter((m) => !m.beam && m.plate > floor + 0.3), lowest = steps.flatMap((u) => steps.map((v) => Math.min(...over.filter((m) => within(m.over, x + w * u, z + d * v)).map((m) => m.under(x + w * u, z + d * v)))));
    zone.box = { min: zone.box.min, max: [zone.box.max[0], Math.min(capOf(room), Math.max(ceiling, ...lowest.filter(Number.isFinite))), zone.box.max[2]] };
  }
}

/** The rooms behind a hole in an outside wall, each with its own part of it: a wide one may serve two that share their air. */
function behind(house: House, { run, at, w, room }: WallHole): { room: HouseRoom; at: number; w: number }[] {
  const n = Math.max(1, Math.round(w / 0.1)), parts: { room: HouseRoom; from: number; to: number }[] = [];
  for (let i = 0; i < n; i++) {
    const from = at + w * (i / n - 0.5), to = from + w / n, [x, , z] = wallPoint(run, (from + to) / 2, 0, -0.3), here = house.airAt(run.level.id, x, z) ?? room!, last = parts[parts.length - 1];
    if (last?.room === here) last.to = to; else parts.push({ room: here, from, to });
  }
  const own = parts.filter((p) => p.to - p.from > 0.4);
  return own.length > 1 ? own.map((p) => ({ room: p.room, at: (p.from + p.to) / 2, w: p.to - p.from })) : [{ room: room!, at, w }];
}

/** Lists the doors to the garden and the panes the sun shines through. */
export function openOutside(house: House): void {
  for (const h of house.holes) {
    const { run, sill, head, yard, kind, beyond } = h, normal = OUTWARD[run.side], leaf = leafOf(h), clear = kind === 'window' || kind === 'slider' || kind === 'glass' || (kind === 'door' && leaf !== 'single' && leaf !== 'double');
    if (!h.room || kind === 'bay') continue;
    for (const { room, at, w } of behind(house, h)) {
      if (kind === 'door' || kind === 'slider') house.openings.push({ rooms: [room.zone, yard], center: wallPoint(run, at, (sill + head) / 2), normal, halfWidth: w / 2, ...(h.entry && { entry: true }) });
      if (clear && !beyond) house.glazing.push({ center: wallPoint(run, at, (sill + head) / 2, 0.1), width: Math.max(0.1, w - 0.12), height: Math.max(0.1, head - sill - 0.12), outward: normal, zone: room.zone });
    }
  }
}
