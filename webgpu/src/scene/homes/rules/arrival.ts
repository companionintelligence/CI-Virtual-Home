import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { roofsOf, within } from '../../house/roofs/model';
import { between, doorstep, has, inside, isHall, neighbors, toilets } from './ask';
import { before, curb, groundOf, inRing, lineOf, off, along, site, siteOf, trees } from './lot';
import { apart, COMPASS, holds, lengthOf, type Link, other, OUTWARD, sum, type Place, type Room, type Thing } from './place';
import { m, m2, percent, size, type Rule } from './rule';
import { IS } from './things';
import { names } from './people';

/** Metres before the front door. */
const outsideDoor = (place: Place, out: number): Vec2 => { const f = place.front!, [ox, oz] = OUTWARD[f.out!]; return [f.at[0] + ox * out, f.at[1] + oz * out]; };
/** What keeps the rain off somebody who looks for the key. */
/** A canopy that stands in the garden or before the house covers a door as well as one that hangs on its wall. */
function underCanopy(c: ReturnType<typeof siteOf>[number], x: number, z: number): boolean { const { at = [0, 0], rot = 0, w = 3, d = 2 } = c as unknown as { at?: readonly number[]; rot?: number; w?: number; d?: number }, a = rot * Math.PI / 180, dx = x - at[0]!, dz = z - at[1]!; return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) <= w / 2 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) <= d / 2; }
function sheltered(place: Place): boolean {
  const { house, front } = place;
  if (!house || !front) return true;
  const [x, z] = outsideDoor(place, 0.75), floor = front.rooms[0].floor, hole = house.holes.find((h) => h.entry), across = front.out === 'N' || front.out === 'S' ? 0 : 1;
  return (hole?.opening?.canopy !== undefined && (hole.opening.canopy.depth ?? 0.9) >= 0.6) || house.levels.some((l) => l.floor > floor + 1.5 && l.spec.footprint.some((r) => holds(r, [x, z]))) || roofsOf(house).some((r) => r.plate > floor + 1.8 && within(r.over, x, z)) || siteOf(place, 'canopy').some((c) => underCanopy(c, x, z))
    || (house.spec.features ?? []).some((f) => (f.type === 'porch' && f.roof !== 'none' && f.side === front.out && f.from <= front.at[across]! + 0.1 && f.to >= front.at[across]! - 0.1) || f.type === 'loggia' && !!f.rect && holds(f.rect, [x, z]) || (f.type === 'balcony' && f.side === front.out && f.from !== undefined && f.to !== undefined && f.from <= front.at[across]! && f.to >= front.at[across]! && (house.levels.find((l) => l.id === f.level)?.floor ?? 0) > floor + 1.5));
}
/** Metres from the ground to the floor behind the front door. */
export const climb = (place: Place): number => { if (!place.front) return 0; const [x, z] = outsideDoor(place, 1), here = groundOf(place)(...curb(place, 0)); return place.front.rooms[0].floor - (place.ground.kind === 'lot' && place.ground.land ? Math.min(here, groundOf(place)(x, z)) : groundOf(place)(x, z)); };
/** A door by which one comes in without a step: at the back, at the side, through a garage, or at the end of a ramp. Null where there is none. */
function levelDoor(place: Place): Link | null {
  const ground = groundOf(place);
  return place.links.find((l) => l.out && !l.rooms[0].foreign && l.rooms[0].level === place.entry?.level && [0.4, 0.8, 1.4].every((out) => { const [ox, oz] = OUTWARD[l.out!]; return Math.abs(l.rooms[0].floor - ground(l.at[0] + ox * out, l.at[1] + oz * out)) < 0.21; })) ?? null;
}
const garages = (place: Place): Room[] => place.rooms.filter((r) => r.uses.has('garage'));
const drives = (place: Place): ReturnType<typeof site> => siteOf(place, 'driveway');
const carports = (place: Place): boolean => place.open.some((r) => /carport|garage/i.test(r.name));

export const ARRIVAL: readonly Rule[] = [
  { id: 'front-door', heading: 'arrival', why: 'Without it nobody can come in.', hint: 'Name the level, side and place of a door in "entry".', look(place, say) { if (place.house && !place.front) say('must', 'Front door', 'there is no door where the file says the entrance is'); } },
  {
    id: 'door-seen', heading: 'arrival', why: 'Whoever comes for the first time looks for the door from the street.', hint: 'Turn the door to the street, or lead to it with a wall, a roof or a light that shows from there.',
    look(place, say) {
      const { front, street } = place;
      if (!front || !street || front.out === street) return;
      const eye = groundOf(place)(...curb(place, 0)) + 1.6, to = outsideDoor(place, 0.5), seen = [-9, -5, 0, 5, 9].some((a) => { const [x, z] = curb(place, a); return place.walk.sees([x, eye, z], to); });
      say(seen ? 'taste' : 'should', 'Front door', `it faces ${COMPASS[front.out!]}, away from the street in the ${COMPASS[street]}${seen ? '' : ', and is seen from nowhere on it'}`, { at: front.at });
    },
  },
  { id: 'door-covered', heading: 'arrival', why: 'Somebody stands there with bags in the rain.', hint: 'Give the door a canopy, a porch, a recess or an upper floor over it, 0.9 m deep or more.', look(place, say) {
      if (sheltered(place)) return;
      // A porch with a second door behind it is the shelter; only the key is looked for in the rain.
      const porch = place.front!.rooms[0], inner = porch.area < 10 && porch.links.some((l) => l.rooms[1] && l.kind === 'door') && porch.links.filter((l) => l.rooms[1]).length === 1;
      say(inner ? 'taste' : 'should', 'Front door', inner ? `no roof before the ${porch.name}, which keeps the rain off from the second step on` : 'no roof over it', { at: place.front!.at });
    },
  },
  {
    id: 'door-climb', heading: 'arrival', why: 'Shopping, a pram and old knees go up there every day.', hint: 'Enter at the level of the ground, put the entrance on the high side of the lot, or bring the stair inside. A ramp (`g.ramp`) or a second door on the high side is a level way.',
    look(place, say) {
      const up = climb(place), old = place.people.persons.filter((p) => p.level), flat = up > 0.75 ? levelDoor(place) : null;
      if (up > 1.9) say('should', 'Front stair', `the front door lies ${m(up)} above the ground, about ${Math.round(up / 0.175)} steps in the open`, { at: place.front!.at, heavy: flat ? 1 : 2 });
      else if (flat) say('taste', 'Front steps', `${m(up)} up to the front door, about ${Math.round(up / 0.175)} steps; without steps one comes in by the ${flat.rooms[0].name}`, { at: place.front!.at });
      else if (up > 0.75) say('should', 'Front steps', `${m(up)} up to the front door, about ${Math.round(up / 0.175)} steps, and no level way in${old.length > 0 ? ` for ${names(old)}` : ''}`, { at: place.front!.at });
      else if (up > 0.2 && old.length > 0) say('taste', 'Front steps', `${m(up)} of steps before the door of ${names(old)}`, { at: place.front!.at });
      for (const s of siteOf(place, 'stair')) { const rise = Math.abs(Number(s.to?.[2] ?? 0) - Number(s.from?.[2] ?? 0)); if (rise > 2.2 && s.landing === false) say('should', 'Outdoor stair', `one straight flight of ${m(rise)} without a landing`, { hint: 'Break it with a landing, or turn it.' }); }
    },
  },
  {
    id: 'entry-room', heading: 'arrival', why: 'Two people have to stand there with the door open, take their shoes off and let a guest in.', hint: 'Give the door a room of its own of 2 x 2 m or more, with a wall between it and where people sit.',
    look(place, say) {
      const { entry } = place;
      if (!entry) return;
      // A loggia is a covered place before the house, not a room of it.
      if (/loggia|porch|veranda/i.test(entry.name)) return;
      if (!isHall(entry)) { say(place.office ? 'taste' : 'should', entry.name, `the front door opens straight into the ${entry.name}`, { heavy: 1.4 }); return; }
      const airy = entry.links.some((l) => l.rooms[1] && other(l, entry)?.use !== 'bed' && l.kind === 'open' && l.w > 1.4);
      if (entry.wide < 1.45 || entry.area < 3.4) say('should', entry.name, `${size(entry.rect)}: with the door open nobody else can stand there`);
      else if (entry.wide < 1.95 && !airy) say('taste', entry.name, `only ${m(entry.wide)} wide behind the front door`);
      const open = entry.links.filter((l) => l.kind !== 'door').map((l) => ({ l, r: other(l, entry) })).filter(({ l, r }) => r && ['bed', 'dining', 'living'].includes(r.use) && l.w > 1.3), [bed] = open.filter(({ r }) => r!.use === 'bed');
      if (bed) say('should', entry.name, `an opening of ${m(bed.l.w)} without a door leads from the front door into the ${bed.r!.name}`, { heavy: 2 });
      else if (open.length > 0) say('taste', entry.name, `open over ${m(Math.max(...open.map((o) => o.l.w)))} to the ${open[0]!.r!.name}: no wall between the door and where people sit`);
    },
  },
  {
    id: 'coats', heading: 'arrival', why: 'Coats, shoes, bags and leads pile up where there is no place for them.', hint: 'A wardrobe or hooks with a bench within 3 m of the door, or a cloakroom beside it.',
    look(place, say) {
      const { entry } = place;
      if (!entry) return;
      const near = [entry, ...neighbors(entry).filter((r) => isHall(r) || r.use === 'closet' || r.use === 'store' || (r.use === 'laundry' && r.uses.has('store')) || r.niche === entry)];
      if (near.some((r) => has(r, IS.coats) || r.use === 'closet')) return;
      const closet = place.rooms.find((r) => /coat|cloak/i.test(r.name)), way = closet && between(place, doorstep(place)!, inside(closet));
      say('should', entry.name, closet ? `the ${closet.name} is ${way ? m(lengthOf(way.way), 0) : 'far'} from the front door` : 'no wardrobe, no hooks and no closet near the front door');
    },
  },
  {
    id: 'first-sight', heading: 'arrival', why: 'The first look sets the tone of a home.', hint: 'Let the first look end at a window, a garden or something one is proud of.',
    look(place, say) {
      const { entry } = place, eye = doorstep(place);
      if (!eye || !entry) return;
      const from: Vec3 = [eye[0], eye[1] + 1.5, eye[2]], f = place.front?.rooms[0] === entry ? OUTWARD[place.front.out!] : null, into: Vec2 = f ? [-f[0], -f[1]] : (() => { const [x, , z] = inside(entry), run = Math.hypot(x - eye[0], z - eye[2]) || 1; return [(x - eye[0]) / run, (z - eye[2]) / run]; })();
      const angle = (at: Vec2): number => { const dx = at[0] - from[0], dz = at[1] - from[2], run = Math.hypot(dx, dz) || 1; return Math.acos(Math.min(1, (dx * into[0] + dz * into[1]) / run)) * 180 / Math.PI; };
      const seen = (t: Thing): boolean => t.room!.level === entry.level && angle(t.at) < 32 && apart(t.at, [from[0], from[2]]) < 11 && place.walk.sees([from[0], from[1] - 0.4, from[2]], [t.at[0] - (t.at[0] - from[0]) * 0.08, t.at[1] - (t.at[1] - from[2]) * 0.08]);
      const shows = place.things.filter((t) => (IS.fridge.test(t.type) || IS.bed.test(t.type) || (IS.toilet.test(t.type) && t.room!.links.every((l) => l.kind !== 'door')) || (IS.sofa.test(t.type) && t.ahead[0] * into[0] + t.ahead[1] * into[1] > 0.6)) && seen(t)).sort((p, q) => apart(p.at, [from[0], from[2]]) - apart(q.at, [from[0], from[2]]))[0];
      if (shows) say(IS.sofa.test(shows.type) ? 'taste' : 'should', entry.name, `from the front door one looks at ${IS.sofa.test(shows.type) ? 'the back of a sofa' : IS.fridge.test(shows.type) ? 'the refrigerator' : IS.bed.test(shows.type) ? 'a bed' : 'a toilet'}, ${m(apart(shows.at, [from[0], from[2]]))} away`, { at: shows.at });
      else if (!place.panes.some((p) => p.room.level === entry.level && angle(p.at) < 45 && place.walk.sees(from, [p.at[0] - p.out[0] * 0.5, p.at[1] - p.out[1] * 0.5]))) say('taste', entry.name, `from the front door one sees no window, only a wall ${m(place.walk.far(from, into))} away`);
    },
  },
  {
    id: 'guest-toilet', heading: 'arrival', why: 'A guest has to ask, and to walk through what is private.', hint: 'A small toilet off the hall, on the floor where people sit.', only: 'home',
    look(place, say) {
      const from = doorstep(place), all = toilets(place);
      if (!from || all.length === 0) return;
      const ways = all.flatMap((room) => { const found = between(place, from, inside(room)); return found ? [{ room, ...found, far: lengthOf(found.way) }] : []; }).map((w) => ({ ...w, bed: [...w.rooms].find(([r, far]) => r.uses.has('bed') && r !== w.room && far > 0.6)?.[0], cook: [...w.rooms].find(([r, far]) => r.use === 'kitchen' && r !== place.entry && far > 1)?.[0] }));
      const best = ways.sort((p, q) => (p.bed ? 100 : 0) + (p.cook ? 12 : 0) + p.far - (q.bed ? 100 : 0) - (q.cook ? 12 : 0) - q.far)[0];
      if (!best) return;
      if (best.bed) say('must', best.room.name, `every guest walks through the ${best.bed.name} to reach a toilet`);
      else if (best.cook) say('should', best.room.name, `the nearest toilet is reached through the ${best.cook.name}`);
      else if (best.far > 22) say('taste', best.room.name, `the nearest toilet is ${m(best.far, 0)} of walking from the front door`);
    },
  },
  {
    id: 'path', heading: 'arrival', why: 'The way to the door is walked every day, by two people, in the dark and in the rain.', hint: 'A straight or gently bent path, 1.2 m wide or more, from the street to the door.',
    look(place, say) {
      if (!place.front || !place.street || !place.house) return;
      const door = outsideDoor(place, 1.2), own = siteOf(place, 'path').map((s) => ({ s, line: lineOf(s) })).filter(({ line }) => line.length > 1 && line.some((p) => apart(p, door) < 3.4)).sort((p, q) => off(p.line, door) - off(q.line, door))[0], direct = Math.max(2, Math.abs(before(place, curb(place, 0)) - before(place, door)));
      const paved = siteOf(place, 'patio', 'terrace', 'deck', 'steps', 'stair', 'driveway').length > 0;
      if (!own) { if (direct > 3.5 && !paved && !['urban', 'gravel'].includes(place.ground.kind === 'lot' ? place.ground.cover : '')) say('should', 'Way to the door', `no path leads over the ${m(direct)} from the street to the front door`); return; }
      const w = typeof own.s.w === 'number' ? own.s.w : 1.2, long = along(own.line);
      if (long > 14 && long > direct * 1.7) say('should', 'Way to the door', `the path winds ${m(long, 0)} to a door ${m(direct, 0)} from the street`);
      if (w < 1.05 && w > 0.4) say('taste', 'Way to the door', `the path is ${m(w)} wide: two people cannot walk side by side`);
    },
  },
  {
    id: 'tree-before-door', heading: 'arrival', why: 'A trunk or a crown there hides the way in and the front of the house.', hint: 'Move the tree to a corner where it frames the house.',
    look(place, say) {
      if (!place.front || !place.street) return;
      const door = outsideDoor(place, 0), to = outsideDoor(place, 9), b = place.bounds, wide = place.street === 'S' || place.street === 'N', [lo, hi] = wide ? [b.x, b.x + b.w] : [b.z, b.z + b.d];
      const tree = trees(place).filter((t) => { const far = before(place, [t.x, t.z]); return far > 0 && far < 9; }), narrow = (t: typeof tree[number]): boolean => !/cypress|column/.test(t.species), blocks = tree.find((t) => off([door, to], [t.x, t.z]) < (narrow(t) ? 1.7 : 0.8));
      const front = tree.filter(narrow).map((t) => ({ t, u: ((wide ? t.x : t.z) - lo) / (hi - lo) })).find(({ t, u }) => u > 0.2 && u < 0.8 && before(place, [t.x, t.z]) < 7);
      if (blocks) say('should', 'Street front', `a tree of ${m(blocks.height, 0)} stands ${m(apart([blocks.x, blocks.z], door))} before the front door`, { at: [blocks.x, blocks.z] });
      else if (front) say('should', 'Street front', `a tree of ${m(front.t.height, 0)} stands ${m(before(place, [front.t.x, front.t.z]))} before the middle of the front`, { at: [front.t.x, front.t.z] });
    },
  },
  {
    id: 'car', heading: 'arrival', why: 'A car, a van or a visitor has to stop somewhere.', hint: 'A drive 3 m wide that ends at the garage, a carport or a parking place beside the way to the door.', only: 'home',
    look(place, say) {
      if (!place.house || place.flat || !place.street) return;
      const garage = garages(place), drive = drives(place);
      if (garage.length === 0 && drive.length === 0 && !carports(place)) { say('should', 'Street side', 'no drive, no garage and no place for a car'); return; }
      if (garage.length === 0 && !carports(place) && !siteOf(place, 'garage', 'carport', 'pergola').length) say('taste', 'Drive', 'no roof over the car, and no way from it to the kitchen in the dry');
      for (const s of drive) { const { w = 3, d = 5, rot = 0 } = s, [ew, ed] = Math.round(rot / 90) % 2 === 0 ? [w, d] : [d, w], across = place.street === 'S' || place.street === 'N' ? ew : ed; if (!s.path && !s.poly && across < 2.2) say('should', 'Drive', `${m(across)} wide: no car can use it`); }
      for (const r of garage) {
        if (/workshop|studio/i.test(r.name)) continue;
        const hole = place.house.holes.find((h) => h.room?.zone === r.id && (h.kind === 'garage' || (h.kind !== 'window' && h.w >= 2.1)));
        if (!hole) { say('must', r.name, 'no door wide enough for a car'); continue; }
        const along2 = hole.run.side === 'N' || hole.run.side === 'S', deep = along2 ? r.rect.d : r.rect.w, wide = along2 ? r.rect.w : r.rect.d;
        if (deep < 5) say('must', r.name, `${m(deep)} deep behind its door: a car needs 5 m`); else if (wide < 2.8) say('should', r.name, `${m(wide)} wide: the doors of a car cannot open`);
        const mouth: Vec2 = [(along2 ? hole.at : hole.run.line) + OUTWARD[hole.run.side][0] * 2, (along2 ? hole.run.line : hole.at) + OUTWARD[hole.run.side][1] * 2];
        if (![...drive, ...siteOf(place, 'patio', 'terrace')].some((s) => { if (s.poly) { const ring = s.poly.map((p): Vec2 => [p[0]!, p[1]!]); return inRing(ring, mouth) || off([...ring, ring[0]!], mouth) < 2; } const { at, w = 3, d = 5, rot = 0 } = s, [ew, ed] = Math.round(rot / 90) % 2 === 0 ? [w, d] : [d, w]; return s.path ? off(lineOf(s), mouth) < 3.5 : at && holds({ x: at[0] - ew / 2, z: at[1] - ed / 2, w: ew, d: ed }, mouth, 2.5); })) say('should', r.name, 'its door opens to no drive', { at: mouth });
        if (r.links.every((l) => !l.rooms[1])) say('should', r.name, 'no door from it into the house: shopping goes around outside');
      }
    },
  },
  {
    id: 'garage-front', heading: 'arrival', why: 'The house shows the street a door for cars instead of one for people.', hint: 'Turn the garage door to the side, set the garage back, or make it a carport.',
    look(place, say) {
      const { street, front, house } = place;
      if (!street || !house || !front || place.flat) return;
      const holes = house.holes.filter((h) => (h.kind === 'garage' || (h.kind !== 'window' && place.rooms.some((r) => r.id === h.room?.zone && r.use === 'garage'))) && h.w > 2 && h.run.side === street), wide = street === 'S' || street === 'N', all = wide ? place.bounds.w : place.bounds.d, share = sum([...new Set(holes.map((h) => h.room))].map((r) => (r ? (wide ? r.bounds.w : r.bounds.d) : 2.6))) / all;
      const proud = Math.max(-9, ...holes.map((h) => before(place, wide ? [0, h.run.line] : [h.run.line, 0]))) - before(place, front.at);
      // Set well back beside the house it is a building behind the garden, and no front.
      if (proud < -4) return;
      if (share > 0.33) say('should', 'Street front', `the garage takes ${percent(share)} of the front${proud > 1 ? ` and stands ${m(proud)} before the front door` : ''}`);
      else if (holes.length > 0 && proud > 1.4) say('should', 'Street front', `the garage stands ${m(proud)} before the front door`);
    },
  },
  {
    id: 'shopping', heading: 'arrival', why: 'Bags are carried there twice a week.', hint: 'A door from the garage or the drive into the kitchen, a pantry or a passage beside it.', only: 'home',
    look(place, say) {
      const kitchen = place.rooms.find((r) => r.use === 'kitchen'), garage = garages(place)[0], from = garage && !place.flat ? inside(garage) : doorstep(place);
      if (!kitchen || !from) return;
      const found = between(place, from, inside(kitchen));
      if (!found) return;
      const far = lengthOf(found.way), through = [...found.rooms].filter(([r, len]) => r !== kitchen && r !== garage && r !== place.entry && len > 1.2 && ['living', 'bed', 'bath', 'work', 'store', 'play'].includes(r.use)), start = garage && !place.flat ? `the ${garage.name}` : 'the front door';
      const [bad] = through;
      if (bad && far > 9 && !bad[0].links.some((l) => l.w > 3 && other(l, bad[0]) === kitchen)) say('should', kitchen.name, `from ${start} to the kitchen one walks ${m(far, 0)}, through the ${through.map(([r]) => r.name).join(' and the ')}`);
      else if (far > 24) say('should', kitchen.name, `${m(far, 0)} on foot from ${start} to the kitchen`);
    },
  },
  {
    id: 'waiting', heading: 'arrival', why: 'Whoever comes is met here, and waits here.', hint: 'A counter that faces the door, with seats and daylight, and the trade in view.', only: 'office',
    look(place, say) { const { entry } = place; if (entry && isHall(entry) && entry.panes.length === 0 && neighbors(entry).every((r) => r.panes.length === 0 || !entry.links.some((l) => other(l, entry) === r && l.kind !== 'door'))) say('should', entry.name, `${m2(entry.area)} without daylight where visitors arrive`); },
  },
];
