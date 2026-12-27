import { readAct, type Act, type Scene } from '../../src/acts/act.ts';
import { mayShow } from '../../../assets/story/store-now.mjs';
import { exists, readJson } from './repo.ts';

const read = new Map<string, Act>();
/** Of a place whose scenes are not written yet. */
const NONE = { cast: {}, scenes: [] } as unknown as Act;
/** The scenes that are acted in a home or an office, as far as the store offers their apps today. */
export const actOf = (place: string): Act => { let act = read.get(place); if (!act) { const file = `content/acts/${place}.json`, all = exists(file) ? readAct(readJson(file)) : NONE; read.set(place, act = { ...all, scenes: all.scenes.filter(s => mayShow(s)) }); } return act; };
/** The scene for somebody's own page: the first that is theirs, or in which they are heard or at least spoken of. */
export function sceneOf(place: string, person: string): Scene | null {
  const { scenes } = actOf(place), heard = (s: Scene): boolean => JSON.stringify(s.steps).includes(`"who":"${person}"`);
  return scenes.find((s) => s.id.startsWith(`${person}-`)) ?? scenes.find((s) => Object.keys(s.start)[0] === person) ?? scenes.find(heard) ?? scenes.find((s) => JSON.stringify(s.steps).toLowerCase().includes(person)) ?? null;
}
/** What the scenes tell of somebody besides. */
export const aboutOf = (place: string, person: string): string | undefined => { const { cast, about } = actOf(place); return cast[person]?.about ?? about?.[person]; };
