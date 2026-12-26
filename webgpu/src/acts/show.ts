import type { LivedHour } from '../people/lives';
import type { Act } from './act';

/** Somebody who is at home between the scenes: which body, and where by which hour. */
export interface Resident { id: string; name: string; body: string; hours?: readonly (LivedHour & { line?: string })[] }
/** What the page reads of a place, public/acts/<place>.json: its scenes, the names of the apps in them, and who lives or works there. */
export interface Show extends Act { kind: 'home' | 'office'; apps?: Record<string, { name: string; logo?: string }>; residents: readonly Resident[] }

/** Null: nothing is acted in this place. */
export async function loadShow(place: string): Promise<Show | null> {
  const answer = await fetch(`acts/${place}.json`).catch(() => null);
  if (!answer?.ok || !answer.headers.get('content-type')?.includes('json')) return null;
  const show = await answer.json() as Show;
  return show.format === 'act/v1' ? show : null;
}
