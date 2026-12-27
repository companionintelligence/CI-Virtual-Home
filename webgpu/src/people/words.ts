import type { LivedHour } from './lives';
import type { Held } from './Figure';
import type { RoomUse, ThingUse } from './Spots';

/** The questions a visitor can ask. */
export type Ask = 'do' | 'hears' | 'never' | 'decides' | 'show';
/** Something a companion leads to and tells: by the Core, or in a room that is used for something, at a thing that is there. The room of its person goes before the others. */
export interface Stop { core?: true; title: string; line: string; uses?: RoomUse[]; things?: ThingUse[]; /** What its figure has in its hands. */ holds?: Held }
export interface CompanionWords {
  name: string; person: { id: string; name: string }; /** The figure it takes. */ body?: string; /** Where that person works, by the room's name, and its storey. */ room: string | null; level?: string; /** When that person is where, from their life; what is missing is the usual day. */ day?: LivedHour[];
  greeting: string; answers: Record<Exclude<Ask, 'show'>, string[]>; show: Stop[]; round: { start: string; stops: Stop[]; end: string }; leaves: string; back: string;
  /** What it is seen doing, by where it is. */ doing: Record<ThingUse, string>;
}
/** All that is said in a home or office: public/companions/<id>.json, written by scripts/build-companions.mjs. */
export interface Words {
  place: string; kind: 'home' | 'office'; /** That the people are made up. */ label: string; /** That no model answers. */ scripted: string; about: string; self: string;
  asks: Record<Ask, string>; lost: string; waits: string; shows: string; next: string; /** To somebody in its way. */ pass: string; /** Called from another room. */ coming: string; /** To a newcomer. */ invite: { says: string; press: string; close: string }; shape: { figure: string; light: string }; companions: CompanionWords[];
}

export async function loadWords(place: string, signal?: AbortSignal): Promise<Words | null> {
  const answer = await fetch(`companions/${place}.json`, signal ? { signal } : {});
  // A development server answers an unknown address with a page.
  return answer.ok && /json/.test(answer.headers.get('content-type') ?? '') ? await answer.json() as Words : null;
}
/** Seconds it takes to read something in peace. */
export const readingTime = (text: string): number => 1 + text.split(/\s+/).length * 0.32;
