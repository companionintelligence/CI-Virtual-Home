import { lightField, type LightField } from '../light/LightField';
import type { Unpacked } from '../light/mixer';
import type { HomePlan } from '../scene/plan';

/** What a browser tells about its connection, if it does. Its `downlink` is only a guess on the first pages of a session, so nothing goes by that. */
export interface Connection { saveData?: boolean; effectiveType?: string }
/** Too slow, or too dear, for what a page can do without. */
export const isSlow = (line: Connection | undefined): boolean => !!line && (line.saveData === true || /[23]g/.test(line.effectiveType ?? ''));

/** Names of the files, by the ids of their homes; `phones` has those that are told more briefly, for homes whose own is too large there. */
interface Lights { homes: Record<string, string>; phones?: Record<string, string> }
/** After a failure the next home asks again. */
let index: Promise<Lights> | null = null;

/** Sends for the light of a home that was worked out beforehand. Null when there is none, and when anything goes wrong: the light is then worked out while drawing. */
export async function sendForLight(id: string, { frugal, signal, get = fetch }: { frugal: boolean; signal: AbortSignal; get?: typeof fetch }): Promise<Blob | null> {
  try {
    index ??= get('light/index.json').then(async (answer) => (await answer.json()) as Lights);
    const { homes, phones } = await index.catch((): Lights => { index = null; return { homes: {} }; }), name = (frugal ? phones?.[id] : undefined) ?? homes[id];
    if (!name || signal.aborted) return null;
    // Whatever the first picture needs goes first.
    const answer = await get(`light/${name}`, { signal, priority: 'low' });
    return answer.ok ? await answer.blob() : null;
  } catch { return null; }
}

/** Milliseconds that the first picture waits at most while light that has come is unpacked. */
const PATIENCE = 2500;

/**
 * Has the file of a planned home's light unpacked. The light is there `now` when its file had come by the time the home was planned, and `later` otherwise: no
 * picture waits for a connection. A `frugal` device then does without it, as it would have to build the home twice.
 */
export async function receive(sent: Promise<Blob | null>, unpack: (file: Blob) => Promise<Unpacked | null>, frugal: boolean, patience = PATIENCE): Promise<{ now: Unpacked | null; later: Promise<Unpacked | null> | null }> {
  const file = await Promise.race([sent, undefined]);
  if (file === null || (!file && frugal)) return { now: null, later: null };
  const unpacked = sent.then((own) => own && unpack(own)).catch(() => null);
  const now = file && await Promise.race([unpacked, new Promise<undefined>((done) => { setTimeout(done, patience); })]);
  return now === undefined ? { now: null, later: frugal ? null : unpacked } : { now, later: null };
}

/** The light a home is drawn with. Null when there is none, or no room for it. */
export function lightOf(unpacked: Unpacked | null, plan: HomePlan): LightField | null {
  try { return unpacked && lightField(unpacked, plan); } catch { return null; }
}
