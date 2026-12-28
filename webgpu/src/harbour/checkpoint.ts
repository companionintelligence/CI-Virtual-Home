import { residents, type Resident } from '@opencompanion/harbour';

// A save is a portable story, not a copy of the visitor's browser storage.
// Keep the existing local wire formats so the SDK owns replay and note erasure.
export const lifeKey = 'opencompanion.lantern-quay.life.v1';
export const festivalKey = 'lantern-quay.festival.v1';
export const encountersKey = 'lantern-quay:encounters:1';
export const relationshipKey = 'lantern-quay:relationships:1';
const keys = [lifeKey, festivalKey, encountersKey, relationshipKey];
const maximumBond = 9999;

export type Bookmark = {
  district: 'village' | 'city';
  view: 'story' | 'festival' | 'workplace';
  resident: Resident;
};
export type Checkpoint = {
  version: 1;
  life: string | null;
  festival: string | null;
  encounters: string | null;
  bookmark: Bookmark;
  relationships: Record<Resident, number>;
};

function valid(condition: unknown): asserts condition {
  if (!condition) throw new TypeError('Invalid Lantern Quay checkpoint.');
}

function fields(value: unknown, names: readonly string[], partial = false): asserts value is Record<string, unknown> {
  valid(value !== null && typeof value === 'object' && !Array.isArray(value));
  const prototype = Object.getPrototypeOf(value);
  valid(prototype === Object.prototype || prototype === null);
  const properties = Object.keys(value);
  valid((partial || properties.length === names.length) && properties.every(name => names.includes(name)));
}

function isResident(value: unknown): value is Resident {
  return residents.some(id => id === value);
}

function bookmarkOf(value: unknown): Bookmark {
  fields(value, ['district', 'view', 'resident']);
  const { district, view, resident } = value;
  valid(district === 'village' || district === 'city');
  valid(view === 'story' || view === 'festival' || view === 'workplace');
  valid(isResident(resident));
  return { district, view, resident };
}

function integer(value: unknown, maximum = Number.MAX_SAFE_INTEGER - 1): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= maximum;
}

function bonds(value: unknown, partial = false): Checkpoint['relationships'] {
  fields(value, residents, partial);
  const scores = {} as Checkpoint['relationships'];
  for (const id of residents) {
    const score = Object.hasOwn(value, id) ? value[id] : 0;
    valid(integer(score, maximumBond));
    scores[id] = score;
  }
  return scores;
}

function branches(value: unknown, max: number) {
  valid(Array.isArray(value) && value.length <= max && value.every(n => n === 0 || n === 1));
}

function topic(value: unknown) {
  return typeof value === 'string' && value.length <= 64 && /^(sheet|pears|day--?\d+|\d+-[0-4])$/.test(value);
}

// The SDK deliberately falls back to a new story on invalid local state.
// A damaged remote save must instead fail before it can replace a good one.
function validateLife(value: unknown) {
  fields(value, ['day', 'serial', 'chapter', 'choices', 'entries', 'heard']);
  valid(Number.isSafeInteger(value.day) && integer(value.serial) && integer(value.chapter));
  branches(value.choices, 5);
  fields(value.entries, residents);
  fields(value.heard, residents);
  const ids = new Set<string>();
  const base = ['id', 'at', 'text', 'kind'];
  const news = [...base, 'topic', 'hops', 'news'];
  for (const id of residents) {
    const rows = value.entries[id], heard = value.heard[id];
    valid(Array.isArray(rows) && rows.length <= 36);
    valid(Array.isArray(heard) && heard.length <= 64 && heard.every(topic));
    let turns = 0;
    for (const row of rows) {
      // meet() can forward entries carrying news. Only SDK public events
      // may carry routing fields, even if a foreign save adds them to a note.
      const gossip = row?.kind === 'gossip';
      const shareable = gossip || row?.kind === 'witness' || row?.kind === 'choice';
      fields(row, gossip ? [...news, 'from'] : shareable ? news : base);
      valid(typeof row.id === 'string' && /^[1-9]\d{0,15}$/.test(row.id) && Number(row.id) <= value.serial);
      valid(!ids.has(row.id));
      ids.add(row.id);
      valid(Number.isFinite(row.at) && typeof row.text === 'string' && row.text.length <= 900);
      if (shareable) {
        valid(topic(row.topic) && typeof row.news === 'string' && row.news.length <= 200);
        if (gossip) valid(isResident(row.from) && row.from !== id && (row.hops === 1 || row.hops === 2));
        else valid(row.hops === 0);
      } else {
        valid(row.kind === 'note' || row.kind === 'conversation' || row.kind === 'private');
        if (row.kind === 'conversation') valid(++turns <= 5);
      }
    }
  }
}

function decode(raw: unknown, max: number): unknown {
  valid(typeof raw === 'string' && raw.length <= max);
  try {
    return JSON.parse(raw);
  } catch {
    // Parser diagnostics can contain fragments of a private conversation.
    throw new TypeError('Invalid Lantern Quay checkpoint.');
  }
}

function record(key: string, raw: unknown): string {
  valid(keys.includes(key));
  const value = decode(raw, key === lifeKey ? 400_000 : 1024);
  if (key === lifeKey) validateLife(value);
  else if (key === festivalKey) branches(value, 8);
  else if (key === encountersKey) {
    fields(value, residents, true);
    valid(Object.values(value).every(choice => choice === 0 || choice === 1));
  } else bonds(value, true);
  return JSON.stringify(value);
}

export function parseCheckpoint(value: unknown): Checkpoint {
  fields(value, ['version', 'life', 'festival', 'encounters', 'bookmark', 'relationships']);
  valid(value.version === 1);
  return {
    version: 1,
    life: value.life === null ? null : record(lifeKey, value.life),
    festival: value.festival === null ? null : record(festivalKey, value.festival),
    encounters: value.encounters === null ? null : record(encountersKey, value.encounters),
    bookmark: bookmarkOf(value.bookmark),
    relationships: bonds(value.relationships),
  };
}

export function blankCheckpoint(): Checkpoint {
  return {
    version: 1, life: null, festival: null, encounters: null,
    bookmark: { district: 'village', view: 'story', resident: 'rose' },
    relationships: bonds({}, true),
  };
}

// A guest can explicitly import these four records. Never enumerate the origin.
export function readLocalCheckpoint(storage: Storage, bookmark: Bookmark): Checkpoint {
  const raw = storage.getItem(relationshipKey);
  return parseCheckpoint({
    version: 1,
    life: storage.getItem(lifeKey),
    festival: storage.getItem(festivalKey),
    encounters: storage.getItem(encountersKey),
    bookmark,
    relationships: bonds(raw === null ? {} : decode(raw, 1024), true),
  });
}

/** One signed-in session. Never reads or writes the anonymous browser profile. */
export class QuayStorage implements Storage {
  private readonly records = new Map<string, string>();
  private bookmark: Bookmark;

  constructor(initial: Checkpoint, private readonly onChange: () => void) {
    const data = parseCheckpoint(initial);
    this.bookmark = data.bookmark;
    if (data.life !== null) this.records.set(lifeKey, data.life);
    if (data.festival !== null) this.records.set(festivalKey, data.festival);
    if (data.encounters !== null) this.records.set(encountersKey, data.encounters);
    if (Object.values(data.relationships).some(Boolean))
      this.records.set(relationshipKey, JSON.stringify(data.relationships));
  }

  get length() { return this.records.size; }
  key(index: number) { return [...this.records.keys()][index] ?? null; }
  getItem(key: string) { return this.records.get(key) ?? null; }

  setItem(key: string, raw: string) {
    const value = record(key, raw);
    if (this.getItem(key) === value) return;
    this.records.set(key, value);
    this.onChange();
  }

  removeItem(key: string) {
    if (this.records.delete(key)) this.onChange();
  }

  clear() {
    const start = blankCheckpoint().bookmark;
    if (!this.length) return this.setBookmark(start);
    this.records.clear();
    this.bookmark = start;
    this.onChange();
  }

  snapshot(): Checkpoint {
    return readLocalCheckpoint(this, this.bookmark);
  }

  setBookmark(bookmark: Bookmark) {
    const next = bookmarkOf(bookmark), last = this.bookmark;
    if (last.district === next.district && last.view === next.view && last.resident === next.resident) return;
    this.bookmark = next;
    this.onChange();
  }

  private scores() {
    const raw = this.getItem(relationshipKey);
    return bonds(raw === null ? {} : decode(raw, 1024), true);
  }

  bond(id: Resident) {
    valid(isResident(id));
    return this.scores()[id];
  }

  connectWith(id: Resident) {
    valid(isResident(id));
    const scores = this.scores();
    if (scores[id] >= maximumBond) return;
    scores[id]++;
    this.setItem(relationshipKey, JSON.stringify(scores));
  }

  resetRelationships() {
    this.removeItem(relationshipKey);
  }
}
