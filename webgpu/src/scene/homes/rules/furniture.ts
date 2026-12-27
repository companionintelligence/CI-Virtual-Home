import { PIECES } from '../../furniture/registry';
import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { bedrooms, behind, between, doorstep, gap, groups, inside, isBath, isHall, sleepers, things } from './ask';
import { apart, boxOf, holds, other, sum, type Place, type Room, type Thing } from './place';
import { m, m2, several, type Rule } from './rule';
import { IS } from './things';
import type { Rect } from '../../schema/HomeSpec';

const said = (t: Thing | string): string => (typeof t === 'string' ? t : t.type).replace(/-/g, ' ');
/** Stands on the floor and takes its place there. */
const stands = (t: Thing): boolean => t.y < 0.35 && t.h > 0.3 && t.w * t.d > 0.06 && PIECES[t.type]?.mount !== 'ceiling' && !/rug|mat$|curtain|pendant|chandelier|banner-frame|ceiling|blind|throw|cushion/.test(t.type);
/** Chairs can be pushed in, and the gap between a sofa and its table is meant to be narrow. */
const PUSHED = /(dining|task|conference|office|shell|ladderback|windsor|bentwood)-chair$|stool|coffee-table|ottoman|pouf|toilet|carton|basket/;
/** Seats of a room, counted in persons. */
const seatsIn = (room: Room): number => sum(room.things.map((t) => (IS.sofa.test(t.type) ? Math.max(2, Math.floor(t.w / 0.68)) : IS.armchair.test(t.type) || /window-seat|daybed/.test(t.type) ? 1 : 0)));
/** The free floor before a thing, in its own direction, up to `most`. */
const ahead = (...asked: Parameters<typeof upTo>): number => upTo(...asked).free;
/** The same with what ends it: a thing, or the wall. */
function upTo(t: Thing, dir: Vec2, half: number, most: number, wide: number, over?: RegExp): { free: number; by: string } {
  const room = t.room!, [ax, az] = dir, side: Vec2 = [-az, ax], others = room.things.filter((o) => o !== t && stands(o) && !IS.chair.test(o.type) && !IS.stool.test(o.type) && !over?.test(o.type)).map((o) => ({ o, box: boxOf(o) }));
  let free = most, by = 'the wall';
  for (const u of [-0.35, 0, 0.35]) for (let out = 0.06; out < free; out += 0.06) { const p: Vec2 = [t.at[0] + ax * (half + out) + side[0] * wide * u, t.at[1] + az * (half + out) + side[1] * wide * u]; const hit = others.find((b) => holds(b.box, p)); if (hit || (!holds(room.rect, p, 0.02) && !room.links.some((l) => l.kind === 'open' && apart(l.at, p) < l.w / 2 + 0.4))) { free = out - 0.06; by = hit ? `the ${said(hit.o)}` : 'the wall'; break; } }
  return { free: Math.max(0, free), by };
}

/** The largest rectangle of a room on which nothing stands and through which no door leads. */
function bare(place: Place, r: Room): { w: number; d: number } {
  const step = 0.25, nx = Math.round(r.rect.w / step), nz = Math.round(r.rect.d / step), taken = [...r.things.filter((t) => stands(t) || /rug/.test(t.type) === false && t.y < 0.35 && t.w * t.d > 0.3).map(boxOf), ...place.stairs.filter((s) => s.to === r.level || s.from === r.level).flatMap((s) => s.boxes)], high = new Array<number>(nx).fill(0);
  let best = { w: 0, d: 0 };
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) { const p: Vec2 = [r.rect.x + (i + 0.5) * step, r.rect.z + (j + 0.5) * step]; high[i] = taken.some((b) => holds(b, p, 0.1)) || r.links.some((l) => l.kind !== 'open' && apart(l.at, p) < l.w / 2 + 0.2) || place.roomAt(r.level, ...p) !== r ? 0 : high[i]! + 1; }
    for (let i = 0; i < nx; i++) { let low = Infinity; for (let k = i; k < nx; k++) { low = Math.min(low, high[k]!); if (low === 0) break; if ((k - i + 1) * low * step * step > best.w * best.d && Math.min(k - i + 1, low) * step > 1.6) best = { w: (k - i + 1) * step, d: low * step }; } }
  }
  return best;
}

export const FURNITURE: readonly Rule[] = [
  {
    id: 'empty-room', heading: 'furniture', why: 'An empty room says that nobody has thought about who lives here.', hint: 'Furnish it for one person and one thing they do there, or take the room out.',
    look(place, say) {
      for (const r of place.rooms) {
        if (r.niche || r.area < 5) continue;
        const list = r.things.filter((t) => t.y < 1.2 && !IS.lamp.test(t.type)), floor = list.filter(stands);
        if (list.length === 0) say(isHall(r) ? 'taste' : r.uses.has('garage') ? 'taste' : 'should', r.name, `${m2(r.area)} and nothing in it`, { heavy: 1.2 });
        else if (!isHall(r) && !isBath(r) && !r.uses.has('garage') && floor.length < 3 && r.area > 12) say('should', r.name, `${several(floor.length, 'piece')} on ${m2(r.area)}`);
        else if (['living', 'bed', 'dining', 'work', 'play', 'other'].includes(r.use) && r.area > 18) { const cover = sum(floor.map((t) => t.w * t.d)) / r.area; if (cover < 0.11) say('should', r.name, `furniture covers ${Math.round(cover * 100)} percent of ${m2(r.area)}: the rest stays empty`); }
      }
    },
  },
  {
    id: 'bare-floor', heading: 'furniture', why: 'The room is larger than what happens in it; the group in the corner looks lost.', hint: 'Give the bare part a use of its own, a table, an instrument, a desk, or make the room smaller.',
    look(place, say) {
      for (const r of place.rooms) {
        if (r.niche || isHall(r) || isBath(r) || r.uses.has('garage') || r.area < 11 || r.things.filter(stands).length === 0) continue;
        const { w, d } = bare(place, r), area = w * d;
        if (Math.min(w, d) > 1.95 && area > 8.5 && area > r.area * 0.3) say('should', r.name, `${m(w)} x ${m(d)} of bare floor in ${m2(r.area)}`, { heavy: area > r.area * 0.45 ? 1.3 : 1 });
      }
    },
  },
  {
    id: 'sofa-group', heading: 'furniture', why: 'People talk across 2 to 3 m; farther apart they raise their voices.', hint: 'Sofa and chairs around one low table, 0.35 to 0.5 m from its edge, on one rug.',
    look(place, say) {
      for (const r of place.rooms) {
        const sofas = things(r, IS.sofa), all = groups(r);
        if (!(r.uses.has('living') || sofas.length > 0) || all.length === 0) { if (r.use === 'living' && r.area > 10 && !place.office && all.length === 0 && seatsIn(r) === 0 && !r.uses.has('work') && !/games|music|billiard/i.test(r.name)) say('should', r.name, 'a living room without a sofa or an armchair', { heavy: 1.2 }); continue; }
        for (const sofa of sofas) {
          const near = things(r, IS.low).concat(r.things.filter((t) => /table|ottoman/.test(t.type) && !IS.low.test(t.type) && t.h < 0.6)), front = near.filter((t) => (t.at[0] - sofa.at[0]) * sofa.ahead[0] + (t.at[1] - sofa.at[1]) * sofa.ahead[1] > 0.3).map((t) => ({ t, far: gap(sofa, t) })).sort((p, q) => p.far - q.far)[0];
          if (front && front.far > 0.85 && front.far < 2.5 && IS.coffee.test(front.t.type)) say('should', r.name, `the table stands ${m(front.far, 2)} from the sofa: a cup is out of reach`, { at: front.t.at });
          else if (front && front.far < 0.22 && IS.coffee.test(front.t.type)) say('should', r.name, `${m(front.far, 2)} between the sofa and its table: no room for knees`, { at: front.t.at });
          else if (near.every((t) => gap(sofa, t) > 1.3)) say('taste', r.name, 'no table within reach of the sofa', { at: sofa.at });
          const b = behind(sofa);
          if (b > 0.75 && b < 1.9 && !r.things.some((t) => /console|desk|table|island/.test(t.type) && gap(t, sofa) < 0.4 && !IS.low.test(t.type)) && !r.links.some((l) => { const p = l.at; return (p[0] - sofa.at[0]) * sofa.ahead[0] + (p[1] - sofa.at[1]) * sofa.ahead[1] < 0; })) say('taste', r.name, `the sofa stands ${m(b)} from the wall behind it: neither at the wall nor free in the room`, { at: sofa.at });
        }
        const lone = all.filter((g) => g.length === 1 && IS.armchair.test(g[0]!.type)), main = all.find((g) => g.some((t) => IS.sofa.test(t.type)));
        if (main && lone.length > 0 && r.area < 45 && lone.some((g) => !r.things.some((t) => IS.low.test(t.type) || IS.lamp.test(t.type) ? gap(t, g[0]!) < 0.7 : false))) say('taste', r.name, `an armchair stands alone, ${m(Math.min(...lone.map((g) => Math.min(...main.map((t) => gap(t, g[0]!))))))} from the sofa`, { at: lone[0]![0]!.at });
        if (sofas.length > 0 && !r.things.some((t) => IS.lamp.test(t.type) && t.y < 1.6)) say('taste', r.name, 'no lamp beside the seats');
      }
      const n = place.people.persons.length, most = Math.max(0, ...place.rooms.filter((r) => r.uses.has('living')).map(seatsIn));
      if (n > 2 && most < n) say('should', 'Living room', `${several(most, 'seat')} to sit together for a household of ${n}`);
    },
  },
  {
    id: 'bed-sides', heading: 'furniture', why: 'Whoever sleeps at the wall climbs over the other, and nobody can make the bed.', hint: '0.7 m on each open side, a head against a wall, a table and a lamp for each.', only: 'home',
    look(place, say) {
      const who = sleepers(place);
      for (const r of bedrooms(place)) for (const bed of things(r, IS.bed)) {
        if (IS.crib.test(bed.type) || /bunk|loft/.test(bed.type)) continue;
        const [ax, az] = bed.ahead, two = bed.w >= 1.38 && ([...who].filter(([, o]) => o === r).length > 1 || !place.people.known || bed.w >= 1.55), left = ahead(bed, [az, -ax], bed.w / 2, 1.2, bed.d * 0.45), right = ahead(bed, [-az, ax], bed.w / 2, 1.2, bed.d * 0.45), least = Math.min(left, right), foot = ahead(bed, [ax, az], bed.d / 2, 1.2, bed.w * 0.7, /bench|chest$|trunk|ottoman|pouf/);
        const night = r.things.filter((t) => /nightstand|side-table|drum-table|c-table|bedside|nesting/.test(t.type)).some((t) => gap(t, bed) < 0.35), free = (v: number): number => (v < 0.1 && night ? 0.7 : v);
        if (two && free(least) < 0.5) say('should', r.name, `${m(least, 2)} beside the bed on one side: one climbs over the other`, { at: bed.at }); else if (!two && Math.max(left, right) < 0.5) say('should', r.name, `${m(Math.max(left, right), 2)} beside the bed`, { at: bed.at });
        else if (foot < 0.45 && two) say('should', r.name, `${m(foot, 2)} between the foot of the bed and what stands before it`, { at: bed.at });
        if (behind(bed) > 0.45 && !r.things.some((t) => t !== bed && t.h > 0.6 && t.y < 0.3 && t.w > 0.7 && gap(t, bed) < 0.25 && (t.at[0] - bed.at[0]) * ax + (t.at[1] - bed.at[1]) * az < -bed.d / 2) && (sum([left, right]) > 1 || behind(bed) > 0.8)) say('should', r.name, `the head of the bed stands ${m(behind(bed))} from the wall`, { at: bed.at });
      }
    },
  },
  {
    id: 'in-front', heading: 'furniture', why: 'Doors, drawers and the person who opens them need that floor.', hint: '1.0 m free before wardrobes, ovens and washing machines, 0.75 m behind a chair in use.',
    look(place, say) {
      for (const t of place.things) {
        if (!(IS.hanging.test(t.type) || IS.fridge.test(t.type) || IS.cooker.test(t.type) || IS.laundry.test(t.type) || t.type === 'dresser')) continue;
        const { free, by } = upTo(t, t.ahead, t.d / 2, 1, t.w * 0.7, /basket|hamper|bag|box|toy|teddy|plant|stool/);
        if (free < 0.55) say('should', t.room!.name, `${m(free, 2)} free between the ${said(t)} and ${by}`, { at: t.at });
      }
      for (const table of place.things.filter((t) => IS.dining.test(t.type) && t.type !== 'dining-set')) {
        const r = table.room!, chairs = r.things.filter((c) => IS.chair.test(c.type) && gap(c, table) < 0.6 && !/bench/.test(c.type)), tight = chairs.map((c) => ({ c, free: gap(c, table) + c.d + ahead(c, [-c.ahead[0], -c.ahead[1]], c.d / 2, 1.2, c.w * 0.5) })).filter(({ c }) => c.ahead[0] * (table.at[0] - c.at[0]) + c.ahead[1] * (table.at[1] - c.at[1]) > 0).sort((p, q) => p.free - q.free)[0];
        if (tight && chairs.length > 2 && tight.free < 0.72) say('should', r.name, `${m(tight.free, 2)} from the table to what stands behind a chair: one cannot sit down`, { at: tight.c.at });
      }
      // The sitter's side of a desk is the one it faces.
      const desks = place.things.filter((t) => IS.desks.test(t.type)).map((t) => ({ t, ...upTo(t, t.ahead, t.d / 2, 1.4, t.w * 0.6, /chair|stool|seat/) })).filter((d) => d.free < 0.75).sort((p, q) => p.free - q.free);
      if (desks.length > 0) say('should', desks[0]!.t.room!.name, `${m(desks[0]!.free, 2)} between the desk and ${desks[0]!.by}, where somebody sits${desks.length > 1 ? `, and as little at ${several(desks.length - 1, 'other desk')}` : ''}`, { at: desks[0]!.t.at });
    },
  },
  {
    id: 'blocked-door', heading: 'furniture', why: 'It opens against a piece of furniture, or not at all.', hint: 'Keep the width of the door and 0.8 m of depth free on both sides.',
    look(place, say) {
      const seen = new Set<Thing>();
      for (const l of place.links) for (const r of l.rooms) {
        if (!r || r.foreign || l.kind === 'open') continue;
        const wide = Math.min(l.w, 1.6) * 0.7, upright = Math.abs(l.at[0] - r.rect.x) < 0.35 || Math.abs(l.at[0] - r.rect.x - r.rect.w) < 0.35, inward = upright ? Math.sign(r.rect.x + r.rect.w / 2 - l.at[0]) : Math.sign(r.rect.z + r.rect.d / 2 - l.at[1]);
        const zone: Rect = upright ? { x: inward > 0 ? l.at[0] + 0.08 : l.at[0] - 0.55, z: l.at[1] - wide / 2, w: 0.47, d: wide } : { x: l.at[0] - wide / 2, z: inward > 0 ? l.at[1] + 0.08 : l.at[1] - 0.55, w: wide, d: 0.47 };
        const t = r.things.find((o) => { if (!stands(o) || seen.has(o)) return false; const b = boxOf(o), x = Math.min(b.x + b.w, zone.x + zone.w) - Math.max(b.x, zone.x), z = Math.min(b.z + b.d, zone.z + zone.d) - Math.max(b.z, zone.z); return x > 0.06 && z > 0.06 && x * z > zone.w * zone.d * 0.18; });
        if (t) { seen.add(t); say('should', r.name, `the ${said(t)} stands in the way of the ${l.out ? 'door to the outside' : `${l.kind === 'door' ? 'door' : 'opening'} to the ${other(l, r)?.name ?? 'next room'}`}`, { at: l.at, heavy: 1.1 }); }
      }
      // Two leaves that swing over the same floor.
      for (const r of place.rooms) { const doors = r.links.filter((l) => l.kind === 'door' && l.w < 1.25 && l.rooms[1]); const pair = doors.flatMap((p, i) => doors.slice(i + 1).filter((q) => apart(p.at, q.at) < (p.w + q.w) / 2 * 0.72).map((q) => [p, q] as const))[0]; if (pair && !isHall(r)) say('taste', r.name, `two doors ${m(apart(pair[0].at, pair[1].at))} apart hit each other`, { at: pair[0].at }); }
    },
  },
  {
    id: 'passage', heading: 'furniture', why: 'With a tray, a laundry basket or a child on the arm one needs 0.9 m.', hint: 'Move what stands beside the way, or choose a smaller piece.',
    look(place, say) {
      const start = doorstep(place), told = new Set<string>();
      if (!start) return;
      for (const r of place.rooms) {
        if (r.niche || r === place.entry || r.uses.has('garage')) continue;
        const found = between(place, start, inside(r));
        if (!found) continue;
        let last: Vec3 | null = null;
        for (const p of found.way.slice(4, -4)) {
          if (last && Math.hypot(p[0] - last[0], p[2] - last[2]) < 0.3) continue;
          last = p;
          const here = place.roomAt(r.level, p[0], p[2]), in_ = found.rooms.size > 0 ? [...found.rooms.keys()].find((o) => Math.abs(o.floor - p[1]) < 0.3 && holds(o.rect, [p[0], p[2]])) ?? here : here;
          if (!in_ || told.has(in_.id) || in_.links.some((l) => apart(l.at, [p[0], p[2]]) < l.w / 2 + 0.35) || place.stairs.some((s) => apart(s.footAt, [p[0], p[2]]) < 0.9 || apart(s.headAt, [p[0], p[2]]) < 0.9) || Math.abs(p[1] - in_.floor) > 0.1) continue;
          const next = found.way[found.way.indexOf(p) + 2]!, run = Math.hypot(next[0] - p[0], next[2] - p[2]) || 1, free = place.walk.across(p, [(next[0] - p[0]) / run, (next[2] - p[2]) / run]);
          if (free < 0.68) { const t = in_.things.filter(stands).sort((a, b) => far(a, p) - far(b, p))[0]; if (!t || far(t, p) > 0.4 || PUSHED.test(t.type)) continue; told.add(in_.id); say('should', in_.name, `${in_ === r ? 'the way in' : `the way to the ${r.name}`} narrows to about ${m(free, 1)} beside the ${said(t)}`, { at: [p[0], p[2]] }); }
        }
      }
    },
  },
  {
    id: 'wrong-age', heading: 'furniture', why: 'The room was furnished for somebody else.', hint: 'Read the ages in the casting: a teenager has a real bed, a desk and a door to shut.', only: 'home',
    look(place, say) {
      if (!place.people.known) return;
      const who = sleepers(place), small = place.people.persons.some((p) => (p.age ?? 30) < 10), baby = place.people.persons.some((p) => p.stage === 'baby' || (p.age ?? 30) < 4);
      const toys = place.things.filter((t) => IS.childish.test(t.type)), nursery = place.things.filter((t) => IS.nursery.test(t.type)), odd = [...(baby ? [] : nursery), ...(small ? [] : toys)], room = odd[0]?.room;
      if (!room) return;
      const owners = [...who].filter(([, r]) => r === room).map(([p]) => `${p.name}, ${p.age ?? p.stage}`);
      say(odd.length > 1 || nursery.includes(odd[0]!) ? 'should' : 'taste', room.name, `${[...new Set(odd.filter((t) => t.room === room).map(said))].slice(0, 3).join(', ')}${owners.length > 0 ? ` in the room of ${owners.join(' and ')}` : small || baby ? '' : ', and no small child lives here'}`, { at: odd[0]!.at, heavy: odd.length > 2 ? 1.3 : 1 });
    },
  },
  {
    id: 'television', heading: 'furniture', why: 'The television is one thing among others; as the only aim it empties the room of talk.', hint: 'Turn part of the seats to the window, the fire or each other.', only: 'home',
    look(place, say) {
      for (const r of place.rooms) { const screen = r.things.find((t) => IS.screen.test(t.type)), sofas = things(r, IS.sofa); if (!screen || sofas.length === 0) continue; const main = sofas[0]!, far = apart(screen.at, main.at), on = (screen.at[0] - main.at[0]) * main.ahead[0] + (screen.at[1] - main.at[1]) * main.ahead[1]; if (on < 0 && sofas.every((s) => (screen.at[0] - s.at[0]) * s.ahead[0] + (screen.at[1] - s.at[1]) * s.ahead[1] < 0)) say('should', r.name, 'the sofa stands with its back to the screen', { at: main.at }); else if (far > 5.5) say('taste', r.name, `${m(far)} from the sofa to the screen`, { at: screen.at }); }
    },
  },
];
/** Metres from a thing to a point of a way. */
function far(t: Thing, [x, , z]: Vec3): number { const b = boxOf(t); return Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.z - z, 0, z - b.z - b.d)); }
