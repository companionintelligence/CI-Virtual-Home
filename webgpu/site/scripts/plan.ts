// What a page needs of a home's plan: the home as a drawing of a few centimetres, its rooms, and the one each moment of its family is in. All of it comes from the player's own code, so a page and the
// 3D home always agree. Planning a home takes a second or more, so houses.mjs keeps the results in files.
import fs from 'node:fs';
import path from 'node:path';
import { anchorsFor } from '../../src/player/places';
import type { RoleTable, StoryPlace } from '../../src/player/places';
import type { AnchorRef } from '../../src/player/story';
import { planPlace } from '../../src/scene/planPlace';
import { extent, littleFaces, littlePlan } from '../../src/ui/littleHouse';
import type { Face, LittlePlan, LittlePose } from '../../src/ui/littleHouse';
import { storeys } from '../../src/ui/words';
import { APP } from '../data/repo.ts';

interface Told { beats: { id: string; anchor?: AnchorRef }[] }
export interface Planned {
  /** The drawings, all in one frame, so that one can lie over the other: closed, without its roofs, and the highest of them alone. */ closed: string; open: string; roof: string;
  /** The ground it stands on, for a page about a home that is not there. */ lot: string;
  /** The rooms the 3D home lists, by storey, and the storey that is on top when it stands without its roof. */ storeys: string[][]; top: number;
  /** The room of each moment that is told in one, by the moment's id. */ moments: Record<string, string>;
}

const read = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(APP, 'public', file), 'utf8')) as T;

/** Without its roofs and the storeys of others over it, and with the walls toward the viewer cut low, as the player's own view control shows it. */
function opened({ storeys, home, front }: LittlePlan): LittlePose {
  return {
    parts: storeys.flatMap((_, i) => [{ lift: 0, shown: i > home ? 0 : 1 }, { lift: 0, shown: 0 }]),
    walls: [Math.cos(front), Math.sin(front), -Math.cos(front), -Math.sin(front)].map(toward => (toward > .36 ? .5 : Infinity)),
  };
}

type Frame = readonly [left: number, top: number, right: number, bottom: number];
/** Flat faces as a picture, ten units to the metre. */
function drawing(faces: readonly Face[], [x0, y0, x1, y1]: Frame): string {
  const at = (v: number): number => Math.round(v * 10), size = `${at(x1 - x0)} ${at(y1 - y0)}`.split(' ');
  let out = '', last = '', d = '';
  const flush = (): void => { if (d) out += `<path d="${d}"${last}/>`; d = ''; };
  for (const { points, fill, shown } of faces) {
    if (shown <= 0) continue;
    const look = shown < 1 ? ` color="${fill}" stroke="none" opacity="${Math.round(shown * 100) / 100}"` : ` color="${fill}"`;
    if (look !== last) { flush(); last = look; }
    d += `M${Array.from({ length: points.length / 2 }, (_, i) => `${at(points[i * 2] - x0)} ${at(points[i * 2 + 1] - y0)}`).join(' ')}z`;
  }
  flush();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size.join(' ')}" width="${size[0]}" height="${size[1]}"><g fill="currentColor" stroke="currentColor" stroke-linejoin="round">${out}</g></svg>`;
}

/** The places of a home that its stories may name. */
export function placesIn(id: string): StoryPlace[] {
  const answer = planPlace({ kind: 'house', source: read(`homes/${id}.json`), options: { quality: 0.4, texelsPerMetre: 2 } });
  if (!answer.ok) throw new Error(`${id}: ${answer.message} ${answer.problems.join(' ')}`);
  return answer.places;
}
/** The same for an office. */
export function officePlaces(id: string): StoryPlace[] {
  const answer = planPlace({ kind: 'office', source: id, options: {} });
  if (!answer.ok) throw new Error(`${id}: ${answer.message}`);
  return answer.places;
}
/** Whether a home has a place for what a stop is told at. */
export const hasAnchor = (places: readonly StoryPlace[], roles: RoleTable, anchor: AnchorRef): boolean => anchorsFor(places, roles, anchor).length > 0;

export function planned(id: string, family: string): Planned {
  const answer = planPlace({ kind: 'house', source: read(`homes/${id}.json`), options: {} });
  if (!answer.ok) throw new Error(`${id}: ${answer.message} ${answer.problems.join(' ')}`);
  const house = littlePlan(answer.plan), closed = littleFaces(house), open = littleFaces(house, opened(house)), all = [extent(closed), extent(open)];
  const frame = [Math.min(...all.map(e => e[0])), Math.min(...all.map(e => e[1])), Math.max(...all.map(e => e[2])), Math.max(...all.map(e => e[3]))] as const;
  const bare = littleFaces({ ...house, storeys: house.storeys.map(s => ({ ...s, area: [], walls: [], partitions: [], rooms: [], decks: [], roofs: [] })) });
  const { roles } = read<{ roles: RoleTable }>('stories/index.json'), indoors = new Set(answer.plan.rooms.filter(r => r.indoor).map(r => r.id));
  const moments = Object.fromEntries(read<Told>(`stories/${family}.json`).beats.flatMap(({ id: beat, anchor }) => {
    const zone = anchor && anchorsFor(answer.places, roles, anchor)[0]?.zone;
    return zone && indoors.has(zone) ? [[beat, zone]] : [];
  }));
  // A room that is too small for the player's list counts where something is told in it.
  const listed = new Set([...storeys(answer.plan.rooms).flatMap(s => s.rooms.map(r => r.id)), ...Object.values(moments)]);
  return {
    closed: drawing(closed, frame), open: drawing(open, frame), roof: drawing(closed.filter(f => f.part === 'roof' && f.storey >= house.home), frame), lot: drawing(bare, extent(bare)),
    storeys: answer.plan.storeys.map(({ levels }) => answer.plan.rooms.filter(r => levels.includes(r.level) && listed.has(r.id)).map(r => r.id)), top: house.home, moments,
  };
}
