// The walls between the rooms of a storey, found from the rooms themselves: where two of them meet, or one meets what no room covers, there is a wall, once.
import type { Partition } from '../../house/types';
import type { Door, Room, Storey, WallLook } from './home';
import { lengthwise, lineOf, mm, spanOf } from './measure';

interface Bit { flat: boolean; line: number; from: number; to: number; before: Room | null; after: Room | null; look: WallLook }
const same = (a: WallLook, b: WallLook): boolean => a.style === b.style && a.height === b.height && a.color === b.color;

/** Every stretch of a storey's inside walls, between corners of rooms. */
function bitsOf(s: Storey): Bit[] {
  const bits: Bit[] = [];
  for (const flat of [true, false]) {
    const near = flat ? 'N' : 'W', far = flat ? 'S' : 'E', lines = [...new Set(s.rooms.flatMap((r) => [mm(lineOf(r.box, near)), mm(lineOf(r.box, far))]))], cuts = [...new Set(s.rooms.flatMap((r) => spanOf(r.box, near).map(mm)))].sort((p, q) => p - q);
    for (const line of lines) for (let i = 1; i < cuts.length; i++) {
      const [from, to] = [cuts[i - 1]!, cuts[i]!], m = (from + to) / 2, side = (off: number): Room | null => (flat ? s.roomAt(m, line + off) : s.roomAt(line + off, m)), within = (off: number): boolean => (flat ? s.covers(m, line + off) : s.covers(line + off, m)), before = side(-0.04), after = side(0.04);
      if (before === after || !within(-0.04) || !within(0.04)) continue;
      if (s.opened.some((o) => before && after && o.includes(before) && o.includes(after))) continue;
      bits.push({ flat, line, from, to, before, after, look: s.looks.find(([a, b]) => (a === before && b === after) || (a === after && b === before))?.[2] ?? {} });
    }
  }
  return bits;
}

const doorLook = (d: Door): string => JSON.stringify([d.look.style, d.look.color, d.look.swing, d.look.shut, d.look.id, d.look.padded]);
/** The partitions of a storey: straight walls as long as they look alike, each with its doors. Doors of different looks part a wall between them. */
export function wallsOf(s: Storey): Partition[] {
  const walls: Bit[] = [];
  for (const b of bitsOf(s)) { const last = walls[walls.length - 1]; if (last && last.flat === b.flat && last.line === b.line && Math.abs(last.to - b.from) < 1e-6 && same(last.look, b.look)) last.to = b.to; else walls.push({ ...b }); }
  return walls.flatMap((w) => {
    const doors = s.doors.filter((d) => lengthwise(d.side) === w.flat && Math.abs(d.line - w.line) < 0.02 && d.at > w.from && d.at < w.to).sort((a, b) => a.at - b.at), parts: { from: number; to: number; doors: Door[] }[] = [{ from: w.from, to: w.to, doors: [] }];
    for (const d of doors) {
      const part = parts[parts.length - 1]!, last = part.doors[part.doors.length - 1];
      if (last && doorLook(last) !== doorLook(d)) { const cut = mm((last.at + last.w / 2 + d.at - d.w / 2) / 2); part.to = cut; parts.push({ from: cut, to: w.to, doors: [d] }); } else part.doors.push(d);
    }
    return parts.map(({ from, to, doors: own }): Partition => {
      const look = own[0]?.look, put = (v: number): [number, number] => (w.flat ? [v, w.line] : [w.line, v]);
      return {
        from: put(from), to: put(to), ...w.look, ...(own.length > 0 && { doors: own.map((d) => ({ at: mm(d.at - from), w: d.w, ...(d.look.h !== undefined && { h: d.look.h }) })) }),
        ...(look?.style === 'sliding' || look?.style === 'pocket' ? { doorSlides: look.style } : look?.style && { doorStyle: look.style }), ...(look?.color && { doorColor: look.color }), ...(look?.swing && { doorSwing: look.swing }), ...(look?.shut && { doorShut: true as const }), ...(look?.padded && { doorPadded: true as const }), ...(look?.id && { id: look.id }),
      };
    });
  });
}
