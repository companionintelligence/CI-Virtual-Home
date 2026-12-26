import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { apart, bedrooms, behind, has, isBath, isHall, isMain, workplace } from './ask';
import { kitchenOf, tables } from './living';
import { curb } from './lot';
import { boxOf, COMPASS, holds, OUTWARD, other, sum, type Pane, type Place, type Room, type Thing } from './place';
import type { Side } from '../../schema/HomeSpec';
import { m, m2, percent, several, type Rule } from './rule';
import { IS } from './things';

/** A room with those it is open to: they share their light. */
export const together = (r: Room): Room[] => [r, ...r.links.filter((l) => l.kind === 'open' && l.rooms[1] && l.w > 1.6).map((l) => other(l, r)!)];
const glass = (list: readonly Pane[]): number => sum(list.map((p) => p.area));
const unique = <T>(list: readonly T[]): T[] => [...new Set(list)];
export const panesOf = (rooms: readonly Room[]): Pane[] => unique(rooms.flatMap((r) => r.panes));
/** Roof windows count for a side of their own. */
const above = (place: Place, r: Room): boolean => { const room = place.house?.rooms.find((h) => h.zone === r.id); return room?.spec.ceiling?.kind === 'glass' || (place.house?.spec.roofs ?? []).some((f) => (f.skylights ?? []).length > 0 && room !== undefined && (room.level.index === place.house!.levels.length - 1 || f.skylights!.some((s) => holds(r.rect, [s.at[0], s.at[1]]) && !place.all.some((o) => o.level > r.level && holds(o.rect, [s.at[0], s.at[1]]))))); };
/** A door to the open with glass in its leaf or over it. */
const glassDoor = (place: Place, r: Room): boolean => (place.house?.holes ?? []).some((h) => h.room?.zone === r.id && !h.beyond && h.kind !== 'window' && h.kind !== 'garage' && (['glazed', 'french'].includes(h.opening?.leaf ?? '') || (h.opening?.transom ?? 0) >= 0.2));
/** Whether a window shows what this lot has to show. */
export const isBest = (place: Place, p: Pane): boolean => p.see.what !== 'wall' && (place.best.has(p.side) || p.see.what === 'water' || p.see.what === 'valley');
export const viewName = (place: Place): string => (place.prospect === 'water' ? 'the water' : place.prospect === 'valley' ? 'the valley' : 'the garden');
export const bestSides = (place: Place): string => [...place.best].map((s: Side) => COMPASS[s]).join(' and ');
/** Whether somebody who sits there and turns the head a little sees what a window shows. */
function sees(place: Place, seat: Thing, pane: Pane, ahead: Vec2 = seat.ahead): boolean {
  const from: Vec3 = [seat.at[0], (seat.room?.floor ?? 0) + 1.2, seat.at[1]], dx = pane.at[0] - from[0], dz = pane.at[1] - from[2], run = Math.hypot(dx, dz) || 1;
  return (dx * ahead[0] + dz * ahead[1]) / run > 0.4 && pane.head > 1.2 && run < 12 && place.walk.sees([from[0], from[1] + 0.35, from[2]], [pane.at[0] - pane.out[0] * 0.45, pane.at[1] - pane.out[1] * 0.45]);
}

export const LIGHT: readonly Rule[] = [
  {
    id: 'dark', heading: 'lightAndView', why: 'Nobody stays by choice in a room without daylight.', hint: 'Move the room to an outside wall, open it to one that has light, or light it from above.',
    look(place, say) {
      for (const r of place.rooms) {
        if (r.niche || r.panes.length > 0 || above(place, r) || glassDoor(place, r)) continue;
        const borrowed = glass(panesOf(together(r)));
        if (bedrooms(place).includes(r)) say('must', r.name, 'a bedroom without a window', { heavy: 1.2 });
        else if (isMain(r) && borrowed === 0) say(place.office ? 'should' : 'must', r.name, `${m2(r.area)} without a window`, { heavy: place.office ? 1.5 : 1.1 });
        else if (isMain(r)) say(r.area > 9 ? 'should' : 'taste', r.name, `no window of its own, only light from the ${together(r)[1]?.name ?? 'next room'}`);
        else if (isHall(r) && borrowed === 0 && r.area > 7 && !(place.office && r.area < 10)) say('should', r.name, `${m2(r.area)} of hall without daylight`);
        else if (isBath(r) && has(r, IS.wash)) say('taste', r.name, 'a bath without a window');
        else if (place.office && (r.uses.has('garage') || r.use === 'other') && r.area > 12 && borrowed === 0) say('should', r.name, `${m2(r.area)} without a window, and people work there`);
      }
    },
  },
  {
    id: 'little-glass', heading: 'lightAndView', why: 'An eighth of the floor in glass is the least for a room one lives in, a fifth where people read and work.', hint: 'Make the window wider or higher; light from high up reaches deeper.',
    look(place, say) {
      for (const r of place.rooms) {
        if (!isMain(r) || r.panes.length === 0 || above(place, r)) continue;
        const rooms = together(r), own = glass(r.panes) / r.area, all = Math.max(own, glass(panesOf(rooms)) / sum(rooms.map((o) => o.area))), least = r.use === 'work' ? 0.15 : 0.11;
        if (all < least) say('should', r.name, `${m2(glass(r.panes))} of glass for ${m2(r.area)} of floor, ${percent(own)} (${r.use === 'work' ? '20' : '12'} are needed)`, { heavy: all < least * 0.55 ? 1.4 : 1 });
      }
    },
  },
  {
    id: 'one-side', heading: 'lightAndView', why: 'With light from one side faces are dark against the window and the back of the room is gloomy.', hint: 'Put the room at a corner, or add a small window in a second wall or a light from above.',
    look(place, say) {
      for (const r of place.rooms) {
        if (!isMain(r) || r.panes.length === 0 || above(place, r)) continue;
        const sides = new Set(panesOf(together(r)).map((p) => p.side));
        if (sides.size > 1) continue;
        const [side] = sides, deep = side === 'N' || side === 'S' ? r.rect.d : r.rect.w, head = Math.max(...r.panes.map((p) => p.head));
        if (deep > head * 2.4) say('should', r.name, `daylight only from the ${COMPASS[side!]}, and the room is ${m(deep)} deep under a window head of ${m(head)}`);
        else if (r.use === 'living' && r.area > 12 && !place.flat) say('should', r.name, `daylight only from the ${COMPASS[side!]}`, { heavy: 0.8 });
        else if (['kitchen', 'dining'].includes(r.use) && r.area > 12 && !place.flat) say('taste', r.name, `daylight only from the ${COMPASS[side!]}`);
      }
    },
  },
  {
    id: 'view', heading: 'lightAndView', why: 'The view is what the lot was chosen for; it belongs to the rooms where people spend the day.', hint: 'Turn the living room, the table or the kitchen to that side, with a window one sees out of while sitting.',
    look(place, say) {
      if (place.best.size === 0) return;
      const main = place.rooms.filter((r) => (['living', 'dining', 'kitchen'].includes(r.use) || (place.office && r.use === 'work')) && !r.niche && r.area > 9), blind = main.filter((r) => glass(panesOf(together(r)).filter((p) => isBest(place, p) && p.sill < 1.25)) < Math.min(1.2, r.area * 0.05));
      const living = blind.filter((r) => r.use === 'living'), strong = place.prospect !== null;
      if (main.length > 0 && blind.length === main.length) say('should', main[0]!.name, `none of the rooms one ${place.office ? 'works' : 'lives'} in looks at ${viewName(place)} in the ${bestSides(place)}`, { heavy: strong ? 2 : 1.3 });
      else if (!place.office) for (const r of blind) if (r.use !== 'kitchen' || strong) say(strong || living.includes(r) ? 'should' : 'taste', r.name, `no window from which one sees ${viewName(place)} in the ${bestSides(place)}`, { heavy: living.includes(r) && strong ? 1.4 : 1 });
      // Glass, storey by storey, where the rooms are.
      const all = place.panes.filter((p) => !p.room.uses.has('garage')), toward = glass(all.filter((p) => isBest(place, p))), street = glass(all.filter((p) => p.side === place.street && !isBest(place, p)));
      if (strong && all.length > 4 && toward < glass(all) * 0.3) say('should', 'All windows', `${percent(toward / glass(all))} of the glass faces ${viewName(place)}${street > toward ? `, ${percent(street / glass(all))} the street` : ''}`, { heavy: 1.3 });
      else if (!strong && all.length > 4 && street > glass(all) * 0.5 && toward < street * 0.6) say('should', 'All windows', `${percent(street / glass(all))} of the glass faces the street, ${percent(toward / glass(all))} the garden`);
    },
  },
  {
    id: 'best-side', heading: 'lightAndView', why: 'The best side of the house is used by those who only pass or wash.', hint: 'Put stairs, baths and stores on the side of the street or against a neighbor.', only: 'home',
    look(place, say) {
      if (!place.prospect) return;
      for (const { level } of place.storeys) {
        const edge = (r: Room, s: Side): number => { const b = place.bounds, near = s === 'N' ? r.rect.z - b.z : s === 'S' ? b.z + b.d - r.rect.z - r.rect.d : s === 'W' ? r.rect.x - b.x : b.x + b.w - r.rect.x - r.rect.w; return near < 2.6 ? (s === 'N' || s === 'S' ? r.rect.w : r.rect.d) : 0; };
        const here = place.rooms.filter((r) => r.level === level && !r.niche);
        if (!here.some(isMain)) continue;
        const along = here.map((r) => ({ r, w: Math.max(...[...place.best].map((s) => edge(r, s))) })).filter((a) => a.w > 0), all = sum(along.map((a) => a.w)), idle = along.filter(({ r }) => isHall(r) || isBath(r) || ['laundry', 'garage', 'store', 'closet'].includes(r.use));
        if (all > 5 && sum(idle.map((a) => a.w)) > all * 0.5) say('should', place.storeys.find((s) => s.level === level)!.name || 'Storey', `${percent(sum(idle.map((a) => a.w)) / all)} of the side toward ${viewName(place)} belongs to the ${idle.slice(0, 4).map((a) => a.r.name).join(', the ')}`, { heavy: 1.2 });
      }
    },
  },
  {
    id: 'sofa-view', heading: 'lightAndView', why: 'One sits down to look at something, and here it is behind.', hint: 'Turn the sofa, or place two seats at right angles so that both the fire and the view are seen.', only: 'home',
    look(place, say) {
      for (const sofa of place.things.filter((t) => IS.sofa.test(t.type) && (t.room!.uses.has('living') || t.room!.uses.size === 1))) {
        const windows = panesOf(together(sofa.room!)).filter((p) => isBest(place, p) && p.area > 0.9 && p.sill < 1.25), biggest = [...windows].sort((p, q) => q.area - p.area)[0];
        if (!biggest) continue;
        const back = windows.filter((p) => sofa.ahead[0] * p.out[0] + sofa.ahead[1] * p.out[1] < -0.7);
        if (glass(back) > glass(windows) * 0.6 && !windows.some((p) => sees(place, sofa, p))) say(place.prospect ? 'should' : 'taste', sofa.room!.name, `the sofa stands with its back to ${viewName(place)}`, { at: sofa.at });
        else if (place.prospect && !windows.some((p) => sees(place, sofa, p)) && !sofa.room!.things.some((t) => IS.sofa.test(t.type) && t !== sofa && windows.some((p) => sees(place, t, p)))) say('taste', sofa.room!.name, `from the sofa one does not see ${viewName(place)}`, { at: sofa.at });
      }
      const table = tables(place)[0]?.table;
      if (table && place.prospect && !panesOf(together(table.room!)).some((p) => isBest(place, p) && p.sill < 1.25 && apart(p.at, table.at) < 6)) say('should', table.room!.name, `the table has no window to ${viewName(place)}`, { at: table.at });
    },
  },
  {
    id: 'sink-window', heading: 'lightAndView', why: 'Whoever stands there most looks at a wall.', hint: 'Put the sink under a window with its sill at 1.05 m, best toward the garden where children play.', only: 'home',
    look(place, say) {
      const kitchen = kitchenOf(place), sink = kitchen?.things.find((t) => IS.sink.test(t.type));
      if (!kitchen || !sink) return;
      const front = panesOf(together(kitchen)).filter((p) => p.out[0] * sink.ahead[0] + p.out[1] * sink.ahead[1] < -0.7 && Math.abs((p.at[0] - sink.at[0]) * p.out[1]) + Math.abs((p.at[1] - sink.at[1]) * p.out[0]) < p.w / 2 + 0.6 && apart(p.at, sink.at) < 1.6);
      if (front.length === 0) say(behind(sink) > 0.8 ? 'taste' : 'should', kitchen.name, 'no window before the sink', { at: sink.at, heavy: 0.8 });
      else if (front.every((p) => p.area < 0.45)) say('should', kitchen.name, `the window before the sink is ${m(front[0]!.w)} x ${m(front[0]!.h)}`, { at: sink.at });
      else if (front.every((p) => p.sill > 1.3)) say('should', kitchen.name, `the sill of the window before the sink lies at ${m(front[0]!.sill)}: one sees the sky`, { at: sink.at });
      else if (front.every((p) => p.see.what === 'wall')) say('should', kitchen.name, `the window before the sink looks at a wall or a hedge ${m(front[0]!.see.far)} away`, { at: sink.at });
    },
  },
  {
    id: 'desk-light', heading: 'lightAndView', why: 'Eyes tire at a screen without daylight from the side.', hint: 'Place the desk within 3 m of a window, at a right angle to it.',
    look(place, say) {
      const used = new Set(place.people.persons.filter((p) => p.worksHere).map((p) => workplace(place, p))), desks = place.things.filter((t) => IS.desks.test(t.type) && (place.office || used.has(t.room!) || t.room!.use === 'work')), far = desks.filter((t) => !panesOf(together(t.room!)).some((p) => apart(p.at, t.at) < 4.5));
      if (far.length > 0) say('should', far[0]!.room!.name, `${far.length === 1 ? 'a desk stands' : `${far.length} of ${desks.length} desks stand`} more than 4.5 m from any window`, { at: far[0]!.at, heavy: far.length > desks.length / 2 ? 1.4 : 1 });
      const blank = desks.filter((t) => !far.includes(t) && !panesOf([t.room!]).some((p) => (p.at[0] - t.at[0]) * -t.ahead[0] + (p.at[1] - t.at[1]) * -t.ahead[1] > -0.3 && apart(p.at, t.at) < 4.5));
      if (blank.length > 0 && !place.office) say('taste', blank[0]!.room!.name, 'at the desk one looks at a wall, with the window behind', { at: blank[0]!.at });
    },
  },
  {
    id: 'blocked-window', heading: 'lightAndView', why: 'The window is paid for and shows the back of a cupboard.', hint: 'Move the piece to a wall without a window, or raise the sill.',
    look(place, say) {
      for (const p of place.panes) {
        if (/greenhouse|potting/i.test(p.room.name)) continue;
        const across = p.side === 'N' || p.side === 'S', t = p.room.things.filter((o) => !/^(jar-bench|turning-table|scaffold)$/.test(o.type) && (IS.tall.test(o.type) || (o.h > p.sill + 0.45 && !/curtain|drape|blind|shade|plant|palm|tree|telescope/.test(o.type) && !IS.plant.test(o.type) && !IS.lamp.test(o.type) && !IS.bed.test(o.type) && !IS.desk.test(o.type) && !IS.sofa.test(o.type) && !IS.chair.test(o.type) && !IS.armchair.test(o.type))) && o.y < 0.4 && o.h > 0.75 && o.h > p.sill + 0.3).find((o) => { const b = boxOf(o), over = across ? Math.min(b.x + b.w, p.at[0] + p.w / 2) - Math.max(b.x, p.at[0] - p.w / 2) : Math.min(b.z + b.d, p.at[1] + p.w / 2) - Math.max(b.z, p.at[1] - p.w / 2), gap = p.side === 'N' ? b.z - p.at[1] : p.side === 'S' ? p.at[1] - b.z - b.d : p.side === 'W' ? b.x - p.at[0] : p.at[0] - b.x - b.w; return over > p.w * 0.4 && gap < 0.6; });
        if (t) say('should', p.room.name, `a ${t.type.replace(/-/g, ' ')} ${m(t.h)} high stands before the window in the ${COMPASS[p.side]}`, { at: t.at });
      }
    },
  },
  {
    id: 'wall-view', heading: 'lightAndView', why: 'One looks into the neighbor\'s wall, and the neighbor looks back.', hint: 'Turn the window to the street or the garden, or raise its sill above the eye and take the light only.',
    look(place, say) { for (const r of place.rooms) if (isMain(r) && r.area > 5 && r.panes.length > 0) { const far = Math.max(...r.panes.map((p) => p.see.far)), all = r.panes.every((p) => p.see.what === 'wall'); if (all) say('should', r.name, `every window looks at a wall, a fence or a hedge, ${m(far)} away at most`); } },
  },
  {
    id: 'small-windows', heading: 'lightAndView', why: 'Holes in a wall show a piece of tree; one large opening shows where one lives.', hint: 'Join them into one window of 1.8 m or more with a low sill, where the view is.', only: 'home',
    look(place, say) {
      if (!place.prospect) return;
      const main = place.rooms.filter((r) => ['living', 'dining', 'kitchen'].includes(r.use) && r.area > 12);
      for (const r of main) { const here = panesOf(together(r)).filter((p) => isBest(place, p)); if (here.length > 1 && Math.max(...here.map((p) => p.area)) < (r.use === 'kitchen' ? 0.8 : 1.9)) say('should', r.name, `${several(here.length, 'small window')} toward ${viewName(place)}, the largest ${m(Math.max(...here.map((p) => p.w)))} wide`); }
    },
  },
  {
    id: 'street-glass', heading: 'lightAndView', why: 'Whoever passes looks in, so the curtains stay closed.', hint: 'Set the sill at 0.6 to 0.9 m, plant a low hedge, or turn the glass to the garden.', only: 'home',
    look(place, say) {
      for (const r of place.rooms) {
        if (!['living', 'bed', 'play'].includes(r.use) || r.level !== place.entry?.level) continue;
        const low = r.panes.filter((p) => p.side === place.street && p.sill < 0.4 && p.see.what !== 'wall'), w = sum(low.map((p) => p.w)), [ox, oz] = OUTWARD[place.street ?? 'S'], edge = curb(place, 0), far = low[0] ? (edge[0] - low[0].at[0]) * Math.abs(ox) * ox + (edge[1] - low[0].at[1]) * Math.abs(oz) * oz : Infinity;
        if (w > 2.4 && far < 11) say(r.use === 'bed' || w > 3.6 ? 'should' : 'taste', r.name, `${m(w)} of glass down to the floor faces the street, ${m(far, 0)} from it`);
      }
    },
  },
  {
    id: 'long-look', heading: 'lightAndView', why: 'One long look through the house to the outside makes even a small home feel wide.', hint: 'Line up two doors and a window, or let the hall end in glass.',
    look(place, say) {
      const level = place.entry?.level, here = place.panes.filter((p) => p.room.level === level);
      const longest = Math.max(0, ...here.map((p) => { const from: Vec3 = [p.at[0] - p.out[0] * 0.5, p.room.floor + 1.55, p.at[1] - p.out[1] * 0.5], dir: Vec2 = [-p.out[0], -p.out[1]], far = place.walk.far(from, dir), end: Vec2 = [from[0] + dir[0] * far, from[2] + dir[1] * far]; return here.some((q) => q !== p && apart(q.at, end) < Math.max(0.6, q.w / 2)) ? far : 0; }));
      if (place.area > 70 && longest < 7.5) say('taste', 'Whole home', longest > 0 ? `the longest look from window to window is ${m(longest)}` : 'nowhere one looks through the house from window to window');
    },
  },
];
