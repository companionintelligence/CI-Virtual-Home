/** A part of the picture, in pixels. */
export interface Box { x0: number; y0: number; x1: number; y1: number }

/** A name written on the picture. */
export interface Label {
  id: string;
  /** Where it belongs. */ x: number; y: number;
  /** How large it is with its words. */ w: number; h: number;
  /** The width of the dot that marks its place, with the words after it; 0 for a name that stands on its place without one. */ dot: number;
  /** What matters more is placed first. */ rank: number;
}
/** `dot`: there was no room for the words. */
export type Form = 'words' | 'dot' | 'off';

/** Pixels between two names, and by how much two that are there already may come to overlap before one goes: a picture that turns must not flicker. */
const GAP = 5, STAY = 4;
/** How much more it counts to have been there before. */
const KEPT = 0.12;

/** The room a name takes. */
export const boxOf = ({ x, y, w, h, dot }: Label, form: Form): Box => (form === 'dot' ? { x0: x - dot / 2, y0: y - dot / 2, x1: x + dot / 2, y1: y + dot / 2 } : dot > 0 ? { x0: x - dot / 2, y0: y - h / 2, x1: x - dot / 2 + w, y1: y + h / 2 } : { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 });

/**
 * Decides which names are written out, so that none covers another or what lies over the picture. `free` is where they may be, `taken` what is in the way
 * there, and `before` how they were shown last.
 */
export function arrange(labels: readonly Label[], free: Box, taken: readonly Box[], before: ReadonlyMap<string, Form> = new Map()): Map<string, Form> {
  const placed = [...taken], forms = new Map<string, Form>(), was = (id: string): Form => before.get(id) ?? 'off', weight = ({ id, rank }: Label): number => rank + (was(id) === 'words' ? KEPT : 0);
  const fits = (b: Box, gap: number): boolean => b.x0 >= free.x0 && b.y0 >= free.y0 && b.x1 <= free.x1 && b.y1 <= free.y1 && placed.every((p) => b.x1 + gap <= p.x0 || b.x0 - gap >= p.x1 || b.y1 + gap <= p.y0 || b.y0 - gap >= p.y1);
  for (const label of [...labels].sort((a, b) => weight(b) - weight(a) || (a.id < b.id ? -1 : 1))) {
    const form = (label.dot > 0 ? ['words', 'dot'] as const : ['words'] as const).find((f) => fits(boxOf(label, f), was(label.id) === f || (f === 'dot' && was(label.id) !== 'off') ? -STAY : GAP)) ?? 'off';
    forms.set(label.id, form);
    if (form !== 'off') placed.push(boxOf(label, form));
  }
  return forms;
}

/** Says each name once, where it matters most; the other places with that name keep a dot. The one `ahead` is said whether it has room or not. */
export function once(named: readonly { id: string; name: string; rank: number }[], forms: ReadonlyMap<string, Form>, ahead: string | null = null): Map<string, Form> {
  const out = new Map(forms), said = new Set(named.filter((n) => n.id === ahead).map((n) => n.name));
  for (const { id, name } of [...named].sort((a, b) => b.rank - a.rank)) if (id !== ahead && forms.get(id) === 'words') { if (said.has(name)) out.set(id, 'dot'); said.add(name); }
  return out;
}
