import { encountersKey as key } from './checkpoint';
import type { Resident } from '@opencompanion/harbour';
import { personas } from './personas';
import tracks from './voiceLevels.json';

export type Ending = 0 | 1;
type Take = 'aside' | 'reply' | Ending;

// Only public scene IDs and branch numbers. Neither the SDK's personal notes nor
// the AI history should know what the visitor decided in a private vignette.
export class Encounters {
  private choices: Partial<Record<Resident, Ending>> = {};
  saved = true;
  constructor(private readonly storage?: Storage) {
    try {
      const raw = JSON.parse((this.storage ?? localStorage).getItem(key) ?? '{}');
      for (const id of Object.keys(personas) as Resident[]) {
        if (raw?.[id] === 0 || raw?.[id] === 1) this.choices[id] = raw[id];
      }
    } catch {
      this.saved = false;
    }
  }
  get count() {
    return Object.keys(this.choices).length;
  }
  last(id: Resident) {
    const choice = this.choices[id];
    return choice === undefined ? undefined : personas[id].choices[choice];
  }
  recall(id: Resident) {
    const choice = this.choices[id];
    if (choice === undefined) return;
    return personas[id].choices[choice] + ' · “' + personas[id].outcomes[choice] + '”';
  }
  choose(id: Resident, choice: Ending) {
    this.choices[id] = choice;
    this.write();
  }
  forget(id?: Resident) {
    if (id) delete this.choices[id];
    else this.choices = {};
    this.write();
  }
  private write() {
    try {
      if (!this.count) (this.storage ?? localStorage).removeItem(key);
      else (this.storage ?? localStorage).setItem(key, JSON.stringify(this.choices));
      this.saved = true;
    } catch {
      this.saved = false;
    }
  }
}

export class Duet {
  private take: Take = 'aside';
  private audio?: HTMLAudioElement;
  private serial = 0;
  muted = false;
  constructor(readonly host: Resident) {}
  get pair() {
    return personas[this.host];
  }
  get stage() {
    return this.take;
  }
  get speaker() {
    return this.take === 'reply' ? this.pair.confidant : this.host;
  }
  private get clip() {
    return `${this.host}-${this.take}` as const;
  }
  get activity() {
    return tracks[this.clip];
  }
  get words() {
    return typeof this.take === 'number' ? this.pair.outcomes[this.take] : this.pair[this.take];
  }
  next() {
    if (this.take !== 'aside') return false;
    this.take = 'reply';
    return true;
  }
  decide(choice: string, visits: Encounters) {
    if (this.take !== 'reply' || (choice !== '0' && choice !== '1')) return false;
    this.take = choice === '0' ? 0 : 1;
    visits.choose(this.host, this.take);
    return true;
  }

  // Keep one media element for touch browsers. Each take invalidates callbacks
  // from the previous line, including a late rejection after skipping or leaving.
  play(start: (seconds: number) => void, ended: () => void, unavailable: () => void) {
    this.stop();
    if (this.muted) return;
    if (typeof Audio === 'undefined') return unavailable();
    const turn = this.serial;
    const audio = this.audio ??= new Audio();
    const failed = () => {
      if (this.serial !== turn) return;
      this.stop();
      unavailable();
    };
    audio.src = './quay/' + this.clip + '.m4a';
    audio.onplaying = () => {
      if (this.serial === turn && Number.isFinite(audio.duration)) start(audio.duration - audio.currentTime);
    };
    audio.onended = () => { if (this.serial === turn) ended(); };
    audio.onerror = failed;
    void audio.play().catch(failed);
  }
  stop() {
    this.serial++;
    if (!this.audio) return;
    this.audio.onplaying = this.audio.onended = this.audio.onerror = null;
    this.audio.pause();
  }
}
