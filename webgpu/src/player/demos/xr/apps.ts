import type { PerspectiveCamera } from 'three/webgpu';
import type { HomeSession } from '../../../app/HomeSession';
import type { Views } from '../../../app/Views';
import type { Disposable } from '../../../core/ResourceScope';
import type { Companions, Talk } from '../../../people/Companions';
import { CLOSED, useOf, type RoomUse } from '../../../people/Spots';
import type { HomePlan } from '../../../scene/plan';
import { nameOf } from './things';

/** What a demo may use. It puts back everything it changed when it is disposed. */
export interface AppStage {
  session: HomeSession; views: Views; camera: PerspectiveCamera;
  /** Holds what is drawn over the picture, below the cards. */ layer: HTMLElement;
  /** The room it takes place in. The visitor stands in it when it begins. */ room: string;
  /** That the people are made up, in the words of this home. */ label: string;
  /** Those of this home, or null where they are switched off. */ companions: Companions | null;
  /** What it says or offers has changed. */ changed(): void;
}
/** A demo that runs. Its words and buttons are shown by the page, and in a headset by the panel there. */
export interface AppDemo extends Disposable { readonly talk: Talk; press(id: string): void }

export type AppDemoId = 'scan' | 'avatar' | 'compass';
export interface AppEntry {
  id: AppDemoId;
  /** The app's name, as its page and the Hub have it. */ app: string;
  /** What one can try here, as a question or an invitation. */ title: string;
  /** What the app does, in the words of its own page. */ about: string;
  /** How far it is, in words. Checked against the app's own page on the day named in `checked`. */ status: string; checked: string;
  /** Its page. */ href: string;
  /** What it needs of a home, for a test and for whoever adds one. */ needs: string;
  /** The rooms it makes sense in, the best first. */ rooms: readonly RoomUse[]; offices: readonly RoomUse[];
  /** Null while it is prepared, but cannot be shown yet: then nothing offers it. */ load: (() => Promise<{ start(stage: AppStage): AppDemo }>) | null;
}

/** The company's own apps for phones and headsets that can be tried in a home. Each is a drawn scene and says so; none shows more than its app does. */
export const APPS: readonly AppEntry[] = [
  {
    id: 'scan', app: 'Companion Scan', title: 'What is in this room?', about: 'Capture a room in 3D, with the things in it tagged.', status: 'Scan is in pre-release.', checked: '2026-12-25', href: 'https://ci.computer/scan',
    needs: 'A room of adults with some furniture', rooms: ['work', 'living', 'dining', 'kitchen'], offices: ['work', 'living', 'kitchen'], load: () => import('./scan'),
  },
  {
    id: 'avatar', app: 'Companion Avatar', title: 'Talk to a companion', about: 'Talk or type to a character that answers aloud.', status: 'This guide uses a local script. No AI service receives your choices.', checked: '2026-12-25', href: 'https://ci.computer/avatar',
    needs: 'Companions', rooms: ['living', 'work', 'dining', 'kitchen'], offices: ['work', 'living', 'kitchen'], load: () => import('./avatar'),
  },
  {
    id: 'compass', app: 'Companion Compass', title: 'What is that hill?', about: 'Hold up your phone to see the hills, towns and landmarks around you.', status: 'Compass asks public map services about the places around you.', checked: '2026-12-25', href: 'https://ci.computer/compass',
    needs: 'Landmarks with names around the home, see landmarks.ts', rooms: ['garden'], offices: ['garden'], load: null,
  },
];

/** Kinds of things below which a room is nearly empty. */
const SPARSE = 4;

/** The rooms of a home that a demo makes sense in, the best first. Never one where people sleep or wash, nor a child's. */
export function roomsFor({ rooms, offices }: Pick<AppEntry, 'rooms' | 'offices'>, plan: Pick<HomePlan, 'rooms' | 'items'>, kind: 'home' | 'office'): string[] {
  const uses = kind === 'home' ? rooms : offices, things = new Map<string, Set<string>>(), rich = (id: string): number => things.get(id)?.size ?? 0;
  for (const item of plan.items) { const name = nameOf(item); if (name) things.set(item.zone, (things.get(item.zone) ?? new Set()).add(name)); }
  return plan.rooms.filter((r) => !r.whose).map((r) => ({ r, use: useOf(r) })).filter(({ use }) => !CLOSED.has(use) && uses.includes(use))
    // A room with next to nothing in it has nothing to show, whatever it is used for.
    .sort((a, b) => Number(rich(a.r.id) < SPARSE) - Number(rich(b.r.id) < SPARSE) || uses.indexOf(a.use) - uses.indexOf(b.use) || rich(b.r.id) - rich(a.r.id)).map(({ r }) => r.id);
}
export const appOf = (id: string | null): AppEntry | null => APPS.find((a) => a.id === id) ?? null;
