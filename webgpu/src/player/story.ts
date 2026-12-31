import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { LifeStory, Told } from '../life/told';
import type { RoleTable } from './places';

/** An app a scene names, with its own logo where we have one (a path from the site's root). */
export interface AppMark { id: string; name: string; logo?: string }
/** One small job an app can do, written as an example. */
export interface Example { app: AppMark; /** The services it is an alternative to, as words. */ against?: string; hook: string; action: string; outcome: string; tip?: string; privacy: string; license?: string; /** Listed for those who have it; not for new installs. */ legacy?: true }
export type ActivityId = 'movie-night' | 'camera' | 'record' | 'proofs' | 'receipts';
/** Something to try at a stop. */
export interface Activity { id: ActivityId; question: string; action: string; payoff: string; next: 'core' | 'hub' | 'stick' }

export interface AnchorLeaf { role: string; /** Narrows it to rooms of a kind. */ room?: string; /** Which of several, 0 when left out. */ nth?: number }
export interface AnchorRef extends AnchorLeaf { fallback?: AnchorLeaf[] }
export interface CameraHint { framing: 'close' | 'medium' | 'wide'; from?: 'front' | 'left' | 'right' | 'behind' | 'above'; /** The half of the picture the card takes. */ side?: 'left' | 'right'; eye?: 'standing' | 'seated' | 'low' | 'aerial'; /** Where it stands, worked out beforehand by scripts/aim-tours.mjs. */ at?: Vec3 }

export interface Person {
  id: string; name: string; age: number; role: string; work?: string; bio?: string; /** 1 to 5, a color of the brand's chart palette. */ colour: number;
  /** Where their part of the tour starts. */ start?: string; agent?: { runtime: string; job: string; limits: string };
}
export type ChapterKind = 'setup' | 'room' | 'outside' | 'end';
export interface Chapter { id: string; title: string; kind: ChapterKind }

export interface Beat {
  id: string; chapter: string; person?: string; title: string; body: string; note?: string;
  /** What someone does on a phone, as a list. */ steps?: { title: string; rows: string[] };
  apps?: AppMark[]; /** The services its app is an alternative to, as words. */ against?: string; tags?: string[]; quote?: { by: string; text: string };
  more?: { before?: string; after?: string; steps?: string[]; fact?: string };
  anchor: AnchorRef; /** The place it was directed to, `type@x,z,storey`; its things are in the plan. See stage/. */ place?: string; camera: CameraHint; /** The light it asks for, if the sun is up. */ hour?: 'golden-hour'; /** The Companion Core starts up here. */ wakes?: true; /** Shows at least this long. */ seconds?: number;
  examples?: Example[]; activity?: Activity; /** Listed, but passed by while the tour plays. */ aside?: true;
  /** A stop of a life of content/lives: it is told in captions, see src/life. */ told?: Told;
}
/** A recording: its words with where each starts and ends, in milliseconds. */
export interface Clip { file: string; ms: number; words?: [string, number, number][] }

/** What a tour says, one file for each family and office: public/stories/<id>.json, written by scripts/build-stories.mjs. */
export interface Story {
  id: string; kind: 'family' | 'office'; /** The home or office it is told in. */ place: string; placeName: string; title: string; /** Credit for a family story. */ label?: string;
  tagline: string; about?: string; address?: string; /** Its page on the site. */ page: string;
  people?: Person[]; chapters: Chapter[]; beats: Beat[]; closing: string; fine?: string[]; small: string[]; /** By beat, by `<beat>.say`, and `closing`. */ clips?: Record<string, Clip>;
  /** Only where the home shows the life of content/lives. */ life?: LifeStory;
}
export interface Place { id: string; name: string; kind: 'family' | 'office'; story: string; title: string }
export interface Links { site: string; core: string; download: string; docs: string; store: string; stick: string }
export interface AccessGuide { checkedOn: string; labels: Record<string, Pick<Example, 'privacy' | 'against'>>; alternatives: string; store: string }
export interface StoryIndex { /** Homes first, in the order the site shows them. */ places: Place[]; roles: RoleTable; links: Links; /** Absent in older cached tours. */ access?: AccessGuide }

const FOLDER = 'stories/';
async function read<T>(name: string, signal?: AbortSignal): Promise<T> {
  const answer = await fetch(FOLDER + name, signal ? { signal } : {});
  // A development server answers an unknown address with a page.
  if (!answer.ok || !/json/.test(answer.headers.get('content-type') ?? '')) throw new Error(`${name} could not be loaded (${answer.status})`);
  return await answer.json() as T;
}
export const loadStories = (signal?: AbortSignal): Promise<StoryIndex> => read('index.json', signal);
export const loadStory = (id: string, signal?: AbortSignal): Promise<Story> => read(`${id}.json`, signal);
export const clipUrl = (clip: Clip): string => FOLDER + clip.file;

export const placeOf = (index: StoryIndex, id: string): Place | undefined => index.places.find((p) => p.id === id);
/** The place after another one of the same kind, around the list. */
export function placeAfter(index: StoryIndex, id: string | null): Place {
  const at = index.places.find((p) => p.id === id), peers = index.places.filter((p) => p.kind === (at?.kind ?? 'family'));
  return peers[(peers.findIndex((p) => p.id === id) + 1) % peers.length]!;
}

const REPLACES = /^alternative to /i;
/** "Alternative to Ring or Nest": how a comparison is always worded. */
export const against = (services: string | undefined): string => (services ? `alternative to ${services.replace(REPLACES, '')}` : '');

/**
 * The stop an address asks for. `beat` is a stop's id, its number from 1, or an office's desk; `app` picks the stop whose example
 * shows that app; `member` starts a person's own part. An unknown value is no reason to show nothing: the tour then starts at the front.
 */
export function stopFor(story: Story, { beat, app, member }: { beat?: string | null; app?: string | null; member?: string | null }): number | null {
  const { beats } = story, shows = (b: Beat): boolean => app != null && (b.examples?.some((e) => e.app.id === app) ?? false);
  const exact = beats.findIndex((b) => b.id === beat), number = Number(beat);
  if (exact >= 0) return exact;
  const byApp = beats.findIndex((b) => shows(b) && (beat == null || b.chapter === beat || !beats.some((x) => x.chapter === beat)));
  if (byApp >= 0) return byApp;
  if (beat != null && Number.isInteger(number) && number >= 1 && number <= beats.length) return number - 1;
  const chapter = beats.findIndex((b) => b.chapter === beat);
  if (chapter >= 0) return chapter;
  const start = story.people?.find((p) => p.id === member)?.start, own = beats.findIndex((b) => b.id === start);
  return own >= 0 ? own : null;
}
