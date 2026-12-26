import type { Vec2 } from '../../geometry/MeshBuilder';
import { loftOf } from '../../house/roofs/placed';
import { roofsOf } from '../../house/roofs/model';
import { lengthwise, OUTWARD as OUT, type WallHole } from '../../house/walls';
import type { House } from '../../house/context';
import { before, groundOf, plotOf, siteOf } from './lot';
import { COMPASS, holds, middle, sum, type Place } from './place';
import type { Rect, Side } from '../../schema/HomeSpec';
import { IS } from './things';
import { deg, m, several, type Rule } from './rule';

/** Roofs one sees as a form of their own: no beams, no canopies and none that is hidden under another. */
const forms = (house: House): ReturnType<typeof roofsOf> => roofsOf(house).filter((r) => !r.beam && r.carriers.length > 0 && !r.lidded && (r.over.x1 - r.over.x0) * (r.over.z1 - r.over.z0) > 5);

const pitch = (tan: number): number => Math.atan(tan) * 180 / Math.PI;
const windowsOf = (house: House): WallHole[] => house.holes.filter((h) => h.kind === 'window' && !h.beyond && h.room);
/** A low wall under the slope of a roof has no room for a window: what opens there is a dormer. */
const eaves = (house: House, run: House['runs'][number]): boolean => { if (run.level.spec.knee === undefined || run.level.spec.knee > 1.5) return false; const [ox, , oz] = OUT[run.side], mid = (run.from + run.to) / 2, [x, z] = lengthwise(run.side) === 'x' ? [mid, run.line - oz * 0.2] : [run.line - ox * 0.2, mid]; return Math.max(...roofsOf(house).filter((r) => r.carriers.length > 0 && x > r.over.x0 && x < r.over.x1 && z > r.over.z0 && z < r.over.z1).map((r) => r.under(x, z))) - run.level.floor < 1.7; };
/** Metres of wall between a stretch's holes. */
function blanks(house: House): { side: 'N' | 'E' | 'S' | 'W'; level: string; w: number; at: Vec2; room: string }[] {
  return house.runs.flatMap((run) => {
    const holes = house.holes.filter((h) => h.run === run || (h.run.level === run.level && h.run.side === run.side && Math.abs(h.run.line - run.line) < 0.05)).map((h) => [h.at - h.w / 2, h.at + h.w / 2] as const).filter(([a, b]) => b > run.from && a < run.to).sort((p, q) => p[0] - q[0]);
    let from = run.from, widest: [number, number] = [0, 0];
    for (const [a, b] of [...holes, [run.to, run.to] as const]) { if (a - from > widest[1] - widest[0]) widest = [from, a]; from = Math.max(from, b); }
    const mid = (widest[0] + widest[1]) / 2, at: Vec2 = lengthwise(run.side) === 'x' ? [mid, run.line] : [run.line, mid], out = OUT[run.side], near: Vec2 = [at[0] + out[0] * 1.2, at[1] + out[2] * 1.2];
    // Walls against a neighbor or against another storey of the home have no face.
    if (house.neighbours.some((n) => near[0] > n.min[0] && near[0] < n.max[0] && near[1] > n.min[2] && near[1] < n.max[2]) || house.levels.some((l) => l !== run.level && Math.abs(l.floor - run.level.floor) < 1.6 && house.covers(l.id, near[0], near[1])) || (run.level.spec.y < -0.8) || eaves(house, run)) return [];
    return [{ side: run.side, level: run.level.id, w: widest[1] - widest[0], at, room: house.airAt(run.level.id, at[0] - out[0] * 0.5, at[1] - out[2] * 0.5)?.name ?? '' }];
  });
}
const claddings = (house: House): string[] => {
  const { spec } = house, facade = spec.facade, zones = Array.isArray(facade) ? facade : [...facade?.zones ?? [], ...facade?.bands?.filter((b) => (b.h ?? 0.2) > 0.6) ?? []];
  return [spec.palette.material ?? 'stucco', ...spec.levels.flatMap((l) => [l.material, l.plinth && (l.plinth.h ?? l.y) > 0.7 ? l.plinth.material : undefined, ...l.footprint.map((f) => f.material)]), ...zones.map((z) => z.material), ...(spec.roofs ?? []).map((r) => r.gableCladding?.material)].filter((v) => v !== undefined);
};

/** Whether the rooms behind a balcony belong to somebody else. */
function theirs(place: Place, level: string, f: { side?: Side; from?: number; to?: number; rect?: Rect }): boolean {
  const { house } = place, run = f.side && house?.runs.filter((r) => r.level.id === level && r.side === f.side && r.from < ((f.from ?? 0) + (f.to ?? 0)) / 2 && r.to > ((f.from ?? 0) + (f.to ?? 0)) / 2)[0], mid = ((f.from ?? 0) + (f.to ?? 0)) / 2, [ox, , oz] = OUT[f.side ?? 'S'];
  const at: Vec2 | null = f.rect ? middle(f.rect) : run ? (lengthwise(run.side) === 'x' ? [mid, run.line - oz * 0.5] : [run.line - ox * 0.5, mid]) : null, room = at && house?.airAt(level, ...at);
  return !room || !!place.all.find((r) => r.id === room.zone)?.foreign || !place.rooms.some((r) => r.id === room.zone);
}
/** The side of the house a plot lies on. */
function sideOf({ bounds: b }: Place, r: Rect): 'N' | 'E' | 'S' | 'W' {
  const [x, z] = middle(r), out = { N: b.z - z, S: z - b.z - b.d, W: b.x - x, E: x - b.x - b.w };
  return (['N', 'E', 'S', 'W'] as const).reduce((p, q) => (out[q] > out[p] ? q : p));
}

export const OUTSIDE: readonly Rule[] = [
  {
    // A porch and a lean-to follow what they stand at: their pitch is no form of its own.
    id: 'roofs', heading: 'outside', why: 'Every extra roof breaks the one form that a visitor should remember.', hint: 'One leading roof; wings lower and with the same pitch, or flat.',
    look(place, say) {
      if (!place.house) return;
      const list = forms(place.house), kinds = [...new Set(list.map((r) => r.type))], ground = (r: (typeof list)[number]): number => (r.over.x1 - r.over.x0) * (r.over.z1 - r.over.z0), main = Math.max(...list.map(ground)), sloped = list.filter((r) => r.type !== 'flat' && r.type !== 'glass' && (ground(r) > main * 0.3 || (r.type !== 'shed' && ground(r) > 16))), found = sloped.map((r) => pitch(Math.max(...r.faces.map((f) => f.tan)))), pitches = found.sort((a, b) => a - b).filter((p, i, all) => i === 0 || p - all[i - 1]! > 3.5), masses = list.length;
      if (masses > 6 || (masses > 3 && kinds.length > 2)) say('should', 'Roofs', `${several(masses, 'roof')} of ${several(kinds.length, 'kind')} (${kinds.join(', ')})${pitches.length > 1 ? ` with pitches of ${pitches.map(Math.round).join(', ')} degrees` : ''}`, { heavy: masses > 8 || kinds.length > 3 ? 1.6 : 1.1 });
      else if (pitches.length > 2) say('should', 'Roofs', `${pitches.length} pitches on one house: ${pitches.map(deg).join(', ')}`);
      else if (kinds.length > 2 || (pitches.length === 2 && masses > 3)) say('taste', 'Roofs', `${several(masses, 'roof')} of ${kinds.join(', ')}${pitches.length > 1 ? `, at ${pitches.map(Math.round).join(' and ')} degrees` : ''}`);
      // Flat roofs count by their heights: two wings of one height are one form.
      const steps = new Set(list.filter((r) => r.type === 'flat').map((r) => Math.round(r.top((r.over.x0 + r.over.x1) / 2, (r.over.z0 + r.over.z1) / 2) * 2)));
      if (steps.size > 2) say('should', 'Roofs', `flat roofs at ${steps.size} heights: boxes stacked beside and on each other, and none of them leads`, { heavy: steps.size > 3 ? 1.5 : 1.1, hint: 'Let one volume lead, and bring the others to one height below it.' });
      const steep = found.at(-1) ?? 0; if (steep > 54 && list.some((r) => r.carriers.length > 0)) say('taste', 'Roofs', `a pitch of ${deg(steep)}: much roof over little room`);
    },
  },
  {
    id: 'false-parts', heading: 'outside', why: 'A dormer, a gable window or a chimney that serves no room is a stage set, and one feels it inside.', hint: 'Take it off, or build the room behind it.',
    look(place, say) {
      const { house } = place;
      if (!house) return;
      const roofs = roofsOf(house), empty = roofs.flatMap((r) => r.placed.dormers).filter((d) => !d.room), stacks = roofs.filter((r) => r.placed.stack && r.roof.chimney), hearth = house.spec.features?.some((f) => f.type === 'fireplace' || (f.type as string) === 'stove') || place.things.some((t) => IS.fire.test(t.type) || /stove|hearth|fireplace/.test(t.type)), lofts = roofs.filter((r) => loftOf(house, r));
      if (empty.length > 0) say('should', 'Roof', `${several(empty.length, 'dormer')} with no room behind`, { heavy: 1.1 });
      if (stacks.length > 0 && !hearth) say('should', 'Roof', `${several(stacks.length, 'chimney')} and no fireplace in the house`);
      if (lofts.length > 0) say('should', 'Roof', `glass in the gable, and behind it only the space over a ceiling`);
      const attic = roofs.filter((r) => (r.type === 'gable' || r.type === 'hip') && r.carriers.length > 0 && Math.max(...r.faces.map((f) => f.tan)) > 0.6 && !r.placed.dormers.some((d) => d.room)).map((r) => { const mid = [(r.over.x0 + r.over.x1) / 2, (r.over.z0 + r.over.z1) / 2] as const; return { r, tall: r.under(...mid) - r.plate, area: (r.walls.x1 - r.walls.x0) * (r.walls.z1 - r.walls.z0), used: house.rooms.some((o) => o.indoor && mid[0] > o.bounds.x && mid[0] < o.bounds.x + o.bounds.w && mid[1] > o.bounds.z && mid[1] < o.bounds.z + o.bounds.d && (o.ceiling > r.plate + 0.4 || o.spec.ceiling?.kind === 'vault' || o.level.spec.knee !== undefined)) }; }).filter((a) => a.tall > 2.6 && a.area > 30 && !a.used);
      if (attic.length > 0 && lofts.length === 0) say('taste', 'Roof', `${m(attic[0]!.tall)} of height under the roof that no room uses`, { hint: 'Open the rooms below to the roof, or put a room up there.' });
    },
  },
  {
    id: 'materials', heading: 'outside', why: 'Each material needs a reason; more than three look like a catalog.', hint: 'One for the walls, one for the base or a wing, one for the roof, and a color for the doors.',
    look(place, say) {
      if (!place.house) return;
      const walls = [...new Set(claddings(place.house))];
      if (walls.length > 3) say('should', 'Outside walls', `${walls.length} materials: ${walls.join(', ')}`, { heavy: 1.2 }); else if (walls.length === 3) say('should', 'Outside walls', `three wall materials (${walls.join(', ')}) and the roof as a fourth`, { heavy: 0.8 });
    },
  },
  {
    id: 'window-sizes', heading: 'outside', why: 'A front reads as one when its windows are of one family.', hint: 'One window in two sizes, and one large opening where the best view is.',
    look(place, say) {
      if (!place.house) return;
      const all = windowsOf(place.house).filter((h) => { const r = place.all.find((q) => q.id === h.room!.zone); return !r?.foreign && h.opening?.head !== 'round' && !['garage', 'bath', 'laundry', 'store'].includes(r?.use ?? ''); }), sizes = new Map<string, number>();
      for (const h of all) { const key = `${(Math.round(h.w * 5) / 5).toFixed(1)} x ${(Math.round((h.head - h.sill) * 5) / 5).toFixed(1)}`; sizes.set(key, (sizes.get(key) ?? 0) + 1); }
      const most = Math.max(4, Math.min(7, all.length / 3));
      if (sizes.size > most && all.length > 5) say('should', 'Windows', `${sizes.size} sizes among ${several(all.length, 'window')}`, { heavy: sizes.size > 11 ? 1.5 : 1 });
      else if (sizes.size > 3 && all.length > 5) say('taste', 'Windows', `${sizes.size} sizes among ${several(all.length, 'window')}`);
      const heads = new Map<string, Set<number>>();
      for (const h of all) { const key = `${h.run.level.id}|${h.run.side}|${h.run.line}`; heads.set(key, (heads.get(key) ?? new Set()).add(Math.round((h.head - h.run.level.floor) * 6))); }
      const uneven = [...heads].filter(([, set]) => set.size > 2);
      if (uneven.length > 0) say('taste', 'Windows', `on ${several(uneven.length, 'front')} windows of one storey end at three heights or more (${[...new Set(uneven.map(([k]) => COMPASS[k.split('|')[1] as 'N']))].join(', ')})`, { hint: 'Let all heads of a storey lie on one line.' });
    },
  },
  {
    id: 'lined-up', heading: 'outside', why: 'Windows that miss each other from storey to storey make a wall restless.', hint: 'Give windows above each other the same middle or the same edge.',
    look(place, say) {
      const { house } = place;
      if (!house) return;
      const all = house.holes.filter((h) => !h.beyond && h.kind !== 'garage'), pairs = all.flatMap((h) => { const below = all.filter((o) => o.run.side === h.run.side && o.run.level.index === h.run.level.index - 1 && Math.abs(o.run.line - h.run.line) < 0.6 && Math.abs(o.at - h.at) < (o.w + h.w) / 2 + 0.9); return below.length === 0 ? [] : [{ h, ok: below.some((o) => Math.min(Math.abs(o.at - h.at), Math.abs(o.at - o.w / 2 - h.at + h.w / 2), Math.abs(o.at + o.w / 2 - h.at - h.w / 2)) < 0.16) }]; }), off = pairs.filter((p) => !p.ok);
      const worst = (['S', 'N', 'E', 'W'] as const).map((s) => ({ s, n: off.filter((p) => p.h.run.side === s).length })).sort((p, q) => q.n - p.n)[0]!;
      if (pairs.length > 2 && off.length > pairs.length * 0.5) say('should', `${COMPASS[worst.s]} front`, `${off.length} of ${pairs.length} windows and doors stand beside, not over, those of the storey below`);
      else if (off.length > 1) say('taste', `${COMPASS[worst.s]} front`, `${off.length} of ${pairs.length} windows and doors do not line up with the storey below`);
    },
  },
  {
    id: 'blank-wall', heading: 'outside', why: 'A long wall without an opening shows its back to whoever passes.', hint: 'A window for the room behind it, a climbing plant on a frame, a bench, or a change of depth.',
    look(place, say) {
      if (!place.house) return;
      const shut = (['N', 'E', 'S', 'W'] as const).map((s) => { const runs = place.house!.runs.filter((r) => r.side === s && r.level.spec.y > -0.8), wall = sum(runs.map((r) => (r.to - r.from) * (r.level.top - r.level.floor))), open = sum(place.house!.holes.filter((h) => h.run.side === s && !h.beyond).map((h) => h.w * (h.head - h.sill))), near = place.house!.neighbours.some((n) => { const b = place.bounds; return s === 'E' ? n.min[0] - b.x - b.w < 1.5 && n.max[0] > b.x + b.w && n.min[2] < b.z + b.d && n.max[2] > b.z : s === 'W' ? b.x - n.max[0] < 1.5 && n.min[0] < b.x && n.min[2] < b.z + b.d && n.max[2] > b.z : false; }); return { s, wall, share: near ? 1 : open / Math.max(1, wall) }; }).filter((o) => o.wall > 26 && o.share < 0.055).sort((p, q) => p.share - q.share);
      if (shut[0]) say('should', `${COMPASS[shut[0].s]} front`, `nearly closed: openings take ${Math.round(shut[0].share * 100)} percent of its wall${shut.length > 1 ? `, and ${Math.round(shut[1]!.share * 100)} percent in the ${COMPASS[shut[1]!.s]}` : ''}`, { heavy: 0.9 });
      const list = blanks(place.house).filter((b) => b.w > (b.side === place.street ? 5.2 : 7)).sort((p, q) => q.w - p.w), [worst] = list;
      if (worst) say('should', `${COMPASS[worst.side]} front`, `${m(worst.w)} of wall without an opening${worst.room ? ` at the ${worst.room}` : ''}${list.length > 1 ? `, and ${several(list.length - 1, 'more stretch', 'more stretches')} of that kind` : ''}`, { at: worst.at, heavy: worst.side === place.street ? 1.2 : 0.9 });
    },
  },
  {
    id: 'terrace-door', heading: 'outside', why: 'A terrace that is reached around the house is looked at and not used.', hint: 'Put it before a door of the living room, the table or the kitchen.',
    look(place, say) {
      const { house } = place, doors = place.links.filter((l) => l.out && !l.rooms[0].foreign);
      if (!house) return;
      const plots = siteOf(place, 'patio', 'terrace', 'deck').flatMap((s) => { const box = plotOf(s); return box && box.w * box.d > 5 ? [{ s, box }] : []; }), near = (box: { x: number; z: number; w: number; d: number }, p: Vec2): number => Math.hypot(Math.max(box.x - p[0], 0, p[0] - box.x - box.w), Math.max(box.z - p[1], 0, p[1] - box.z - box.d));
      // Decks that touch are one, and one door serves them.
      const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w + 0.4 && b.x < a.x + a.w + 0.4 && a.z < b.z + b.d + 0.4 && b.z < a.z + a.d + 0.4, served = new Set(plots.filter(({ box }) => doors.some((l) => near(box, l.at) < 2.2)));
      for (let n = -1; n < served.size;) { n = served.size; for (const p of plots) if ([...served].some((q) => meets(p.box, q.box))) served.add(p); }
      const lone = plots.filter((p) => !served.has(p)).filter(({ box }) => place.outside.some((t) => near(box, t.at) < 0.3 && (IS.outdoorSeat.test(t.type) || /chair|table|sofa/.test(t.type))));
      const touching = lone.filter(({ box }) => near({ ...place.bounds }, [box.x + box.w / 2, box.z + box.d / 2]) < 5);
      if (touching.length > 0) say('should', 'Terrace', `the ${touching[0]!.s.type} on the ${COMPASS[sideOf(place, touching[0]!.box)]} side has no door to the house within 2 m`, { at: [touching[0]!.box.x + touching[0]!.box.w / 2, touching[0]!.box.z + touching[0]!.box.d / 2] });
      if (!(place.flat && place.rooms.every((r) => r.level > 0))) { const back = doors.filter((l) => !l.front), gate = place.office && house.holes.some((h) => h.kind === 'garage'); if (back.length === 0 && !gate) say('should', 'Garden', 'no door leads to it but the front door', { heavy: 1.3 }); else if (!gate && place.street && back.every((l) => l.out === place.street)) say('should', 'Garden', 'every door leads to the street, none to the garden behind', { heavy: 1.1 }); }
      for (const f of house.spec.features ?? []) if ((f.type === 'balcony' || f.type === 'porch' || f.type === 'loggia' || f.type === 'terrace') && f.level) {
        if (f.type === 'porch' && (f.depth < 0.8 || f.to - f.from < 1.4)) continue;
        const level = house.levels.find((l) => l.id === f.level), rect = f.type === 'porch' ? undefined : f.rect, open = doors.filter((l) => l.rooms[0].level === level?.index), touch = rect ? open.some((l) => near(rect, l.at) < 0.6) : open.some((l) => l.out === f.side && (f.side === 'N' || f.side === 'S' ? l.at[0] : l.at[1]) > (f.from ?? -Infinity) - 0.2 && (f.side === 'N' || f.side === 'S' ? l.at[0] : l.at[1]) < (f.to ?? Infinity) + 0.2);
        if (level && !touch && !theirs(place, level.id, f)) say(f.type === 'porch' ? 'taste' : 'must', `${f.type[0]!.toUpperCase()}${f.type.slice(1)}`, `no door leads to the ${f.type} on ${level.spec.name ?? f.level}`);
        else if (touch && !rect && !theirs(place, level?.id ?? '', f)) { const deep = f.depth ?? 1.2, wide = (f.to ?? 0) - (f.from ?? 0); if (deep < 1.15 && f.type !== 'porch') say('taste', 'Balcony', `${m(deep)} deep: no chair and table fit`); else if (deep < 1.95 && wide > 3.4) say('taste', f.type === 'porch' ? 'Porch' : 'Balcony', `${m(wide)} long and ${m(deep)} deep: too shallow for a table`); }
      }
    },
  },
  {
    id: 'pool', heading: 'outside', why: 'One swims in the sun and out of sight.', hint: 'South or west of the house, behind it as seen from the street, on the level of the terrace.', only: 'home',
    look(place, say) {
      for (const w of place.waters.filter((o) => o.kind === 'pool')) {
        const at: Vec2 = [sum(w.outline.map((p) => p[0])) / w.outline.length, sum(w.outline.map((p) => p[1])) / w.outline.length], b = place.bounds, top = place.house ? Math.max(...place.house.levels.map((l) => l.top)) - w.surface : 6, north = b.z - at[1];
        if (north > 0 && north < top * 0.75 && at[0] > b.x && at[0] < b.x + b.w) say('should', 'Pool', `${m(north)} north of a house ${m(top)} high: in its shade for most of the year`, { at });
        if (before(place, at) > 0) say('should', 'Pool', 'between the house and the street, in view of everybody who passes', { at });
      }
    },
  },
  {
    id: 'outdoor-place', heading: 'outside', why: 'A garden without a place to sit is only mown.', hint: 'One paved place of 3 x 4 m with a table by the kitchen, one bench in the evening sun.',
    look(place, say) {
      if (!place.house || place.flat) return;
      const seats = place.outside.filter((t) => /chair|bench|sofa|lounger|table|hammock/.test(t.type)).length + siteOf(place, 'patio-set', 'umbrella-table', 'lounger-set', 'loungers', 'picnic-table', 'bench', 'outdoor-sofa', 'hottub').length + place.open.length;
      if (seats === 0) say('should', 'Garden', 'nowhere outside to sit down'); else if (place.best.size > 0 && place.prospect && !place.outside.some((t) => /chair|bench|sofa|lounger|table|hammock/.test(t.type) && before(place, t.at) < 0) && !siteOf(place, 'patio-set', 'umbrella-table', 'lounger-set', 'loungers', 'picnic-table', 'bench', 'outdoor-sofa').some((s) => s.at && before(place, [s.at[0]!, s.at[1]!]) < 0)) say('taste', 'Garden', 'all seats outside stand on the side of the street');
    },
  },
  {
    id: 'sunny-seat', heading: 'outside', why: 'A terrace in the shade of the house is cold for eight months and mossy for twelve.', hint: 'Put the seats south or west of the house, or as far north of it as it is high.', only: 'home',
    look(place, say) {
      if (!place.house || place.flat) return;
      const b = place.bounds, top = Math.max(...roofsOf(place.house).filter((r) => r.carriers.length > 0).map((r) => r.top((r.over.x0 + r.over.x1) / 2, (r.over.z0 + r.over.z1) / 2))), seats = [...place.outside.filter((t) => /bench|sofa|lounger|table|hammock|patio-set/.test(t.type)).map((t) => t.at), ...siteOf(place, 'patio-set', 'umbrella-table', 'lounger-set', 'loungers', 'picnic-table', 'outdoor-sofa').filter((s) => s.at).map((s): Vec2 => [s.at![0]!, s.at![1]!])];
      if (seats.length > 0 && seats.every(([x, z]) => z < b.z && b.z - z < top * 0.8 && x > b.x - 1 && x < b.x + b.w + 1)) say('should', 'Terrace', `all seats outside lie north of a house ${m(top)} high, in its shade from autumn to spring`, { at: seats[0]!, heavy: 0.8 });
    },
  },
  {
    id: 'bare-terrace', heading: 'outside', why: 'A large empty surface is hot in summer and wet in winter, and nobody crosses it to sit in its middle.', hint: 'Cut it to 12 to 25 m2 for each use, and give the rest back to the garden.',
    look(place, say) {
      const plots = [...siteOf(place, 'patio', 'terrace', 'deck').flatMap((s) => { const box = s.poly ? null : plotOf(s); return box ? [{ name: s.type, box }] : []; }), ...place.open.map((r) => ({ name: r.name, box: { x: r.box.min[0], z: r.box.min[2], w: r.box.max[0] - r.box.min[0], d: r.box.max[2] - r.box.min[2] } }))];
      const worst = plots.map((p) => ({ ...p, area: p.box.w * p.box.d, n: place.outside.filter((t) => holds(p.box, t.at, 0.3) && t.w * t.d > 0.1).length })).filter((p) => p.area > 45 && p.n < p.area / 9).sort((p, q) => q.area - p.area)[0];
      if (worst) say('taste', worst.name, `${Math.round(worst.area)} m2 with ${several(worst.n, 'thing')} on it`, { at: middle(worst.box) });
    },
  },
  {
    id: 'same-height', heading: 'outside', why: 'A box without a base, a recess or a step in its outline has nothing to look at twice.', hint: 'Set the door back, let a part stand forward, or lower a wing.',
    look(place, say) {
      if (!place.house) return;
      const { house } = place, own = house.levels.filter((l) => l.rooms.some((r) => r.indoor)), one = own.every((l) => l.spec.footprint.length === 1), depth = (house.spec.features ?? []).some((f) => ['porch', 'bay', 'loggia', 'balcony'].includes(f.type));
      // Beside houses of three storeys and more.
      const mine = Math.max(...own.map((l) => l.top)), near = house.neighbours.filter((n) => Math.hypot(Math.max(n.min[0] - place.bounds.x - place.bounds.w, place.bounds.x - n.max[0], 0), Math.max(n.min[2] - place.bounds.z - place.bounds.d, place.bounds.z - n.max[2], 0)) < 20), lies = groundOf(place), level = place.ground.kind === 'lot' ? place.ground.grade : 0, tall = near.map((n) => n.max[1] - (lies((n.min[0] + n.max[0]) / 2, (n.min[2] + n.max[2]) / 2) - level)).sort((p, q) => q - p);
      if (tall.length > 1 && tall[1]! > mine * 2.3) say('taste', 'Outside', `${m(mine)} high among neighbors of ${m(tall[1]!, 0)}: it looks like a leftover`, { hint: 'Build another storey or a higher front, or choose neighbors of its size.', heavy: 2 });
      if (one && !depth && new Set(own.map((l) => JSON.stringify(l.spec.footprint[0]))).size === 1 && forms(house).every((r) => r.type === 'flat')) say('taste', 'Outside', 'a plain box: no recess, no porch, no step in its outline');
    },
  },
];
