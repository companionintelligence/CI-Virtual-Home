// A family's day, beat by beat: who, which room, which app, what it was an alternative to.
import type { Beat } from '../../../assets/story/types.ts';
import { appMedia, appName } from './apps.ts';
import { errorBans } from './claims.ts';
import { indoors } from './homes.ts';
import type { Family, Person } from './homes.ts';
import { familyPairs, mayCompare } from './pairs.ts';
import { oneSpace } from './words.ts';

export interface Moment {
  id: string; title: string; body: string; note: string; category: string;
  room: string; /** The same room among the home's places; none outside. */ place?: string; person?: Person; appId?: string;
  apps: { id: string; label: string }[];
  /** The services its app is an alternative to, as far as a page may name them. */ against: string[]; tags: string[];
  agentLine?: string; detail?: Beat['detail'];
}
const COMPARISON = /^(replaces|alternative to) /i;
const isComparison = (label: string): boolean => COMPARISON.test(label);
const beatApps = (b: Beat): string[] => [...new Set([...(b.app ? [b.app.id] : []), ...(b.with ?? [])])];

/** The app chips of a moment, the services beside them and its other labels, as the tour writes them (assets/story/popup.ts, which only runs in a page). */
function chipsOf(b: Beat): { apps: { id: string; label: string }[]; services: string[]; labels: string[] } {
  const rest = [...(b.popup.chips ?? [])];
  const apps = beatApps(b).map((id) => {
    const name = appName(id);
    // The first chip may be a shortened name ("OpenClaw").
    const at = rest.findIndex((label, i) => !isComparison(label)
      && (name.toLowerCase() === label.trim().toLowerCase() || (id === b.app?.id && i === 0 && (name === id || name.startsWith(`${label} `)))));
    return { id, label: at >= 0 ? rest.splice(at, 1)[0] : name };
  });
  const services = rest.filter(isComparison).map(t => t.replace(COMPARISON, ''));
  return { apps, services: services.length ? services : b.app?.replaces ?? [], labels: rest.filter(t => !isComparison(t)) };
}
const told = (f: Family): Beat[] => {
  const kind = new Map(f.file.chapters.map(c => [c.id, c.kind]));
  return f.file.beats.filter(b => kind.get(b.chapter) !== 'ftue' && kind.get(b.chapter) !== 'outro');
};
export function momentsOf(f: Family): Moment[] {
  return told(f).map((b) => {
    const { apps, services, labels } = chipsOf(b), id = b.app?.id;
    const speaker = b.say && f.file.members.find(m => m.id === b.say!.speaker), chapter = f.file.chapters.find(c => c.id === b.chapter);
    return {
      id: b.id, title: b.popup.title, body: oneSpace(b.popup.body), note: b.popup.note ? oneSpace(b.popup.note) : '', category: b.category,
      room: chapter?.title ?? '', place: indoors[f.file.house]?.moments[b.id], person: f.people.find(p => p.id === b.member), appId: b.app?.id,
      apps, against: id ? services.filter(s => mayCompare(id, s)) : [], tags: labels.filter(l => !id || !errorBans.some(ban => ban.test(`${appName(id)} ${l}`))),
      agentLine: speaker?.companion ? oneSpace(b.say!.text) : undefined, detail: b.detail,
    };
  });
}
/** The room a person spends most of their moments in. */
export function ownRoom(f: Family, p: Person): string {
  let best = '', most = 0;
  for (const c of f.file.chapters) {
    if (c.kind === 'ftue' || c.kind === 'outro') continue;
    const n = f.file.beats.filter(b => b.chapter === c.id && b.member === p.id).length;
    if (n > most) { best = c.title; most = n; }
  }
  return best;
}
/** Every app the family uses, the ones that start a moment before the ones in the background. */
export function appsIn(f: Family): string[] {
  const beats = f.file.beats;
  return [...new Set([...beats.flatMap(b => (b.app ? [b.app.id] : [])), ...beats.flatMap(b => beatApps(b))])];
}

export interface Swap { before: string[]; now: string[] }
/** The services some moments did without, and the apps that do the job now. A pair the copy rules stop is left out. */
export function swapOf(f: Family, person?: Person): Swap {
  const before: string[] = [], now: string[] = [];
  for (const b of f.file.beats) {
    if (!b.app || (person && b.member !== person.id)) continue;
    if (!now.includes(b.app.id)) now.push(b.app.id);
    for (const r of b.app.replaces ?? []) {
      if (!before.some(x => x.toLowerCase() === r.toLowerCase()) && mayCompare(b.app.id, r, 'replaces')) before.push(r);
    }
  }
  return { before, now };
}

/** The moments a page shows of a family before the visitor reads them all: one for each person first, each with another app, and only pairs of a service and an app that the front page may show too. */
export function highlights(f: Family, count: number, { first = [], among = () => true }: { first?: readonly (string | undefined)[]; among?: (m: Moment) => boolean } = {}): Moment[] {
  const shown = new Set(familyPairs(f).map(p => p.beats[f.slug]));
  const all = momentsOf(f).filter(m => m.person && m.against.length && m.appId && shown.has(m.id) && among(m));
  const chosen: Moment[] = first.flatMap(id => all.find(m => m.id === id) ?? []);
  const fresh = (m: Moment): boolean => !chosen.some(c => c.appId === m.appId);
  while (chosen.length < count) {
    const least = Math.min(...f.people.map(p => chosen.filter(c => c.person === p).length));
    const next = all.find(m => fresh(m) && chosen.filter(c => c.person === m.person).length === least && appMedia(m.appId!)?.logo && !chosen.some(c => c.room === m.room))
      ?? all.find(m => fresh(m) && chosen.filter(c => c.person === m.person).length === least) ?? all.find(fresh);
    if (!next) break;
    chosen.push(next);
  }
  return chosen;
}
