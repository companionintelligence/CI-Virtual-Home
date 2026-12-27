/**
 * When the site is built, the code of a worker that only some places need is taken out of it (scripts/shares): every place has a file with its share of that code, and one more file has all of it. A
 * place that needs something its share does not have is not made without it: the worker fails, and the page does the work itself with the whole code, as wherever workers are not allowed.
 *
 * On a development server, in tests and in Node nothing is taken out, and all of this only passes the work on.
 */
interface Shares {
  /** The files, by the ids of the places; `*` has everything. */ readonly files: Readonly<Record<string, string>>;
  /** Something was called that is in none of the files fetched so far. */ readonly missed: boolean;
  /** Fetches one, and puts what it holds in its place. */ load(file: string): Promise<unknown>; take(file: unknown): void;
}
/** The share that lacks nothing. */
export const EVERYTHING = '*';
const shares = (globalThis as { $shares?: Shares }).$shares, coming = new Map<string, Promise<void>>();

/** Sends for the share of a place, unless it is there or on its way. */
export function fetchShare(place: string): Promise<void> {
  if (!shares) return Promise.resolve();
  const { files, load, take } = shares, own = files[place] ?? files[EVERYTHING]!;
  let file = coming.get(own);
  if (!file) coming.set(own, file = load(own).then(take));
  return file;
}

/** Works something out for a place with its share of the code, or null with what all places have. */
export async function withShare<T>(place: string | null, work: () => T | Promise<T>): Promise<T> {
  if (place !== null) await fetchShare(place);
  const done = await work();
  // Much that goes wrong is caught on the way and only reported, so an error may not have come this far.
  if (shares?.missed) throw new Error('A share of the code lacks something that its place needs.');
  return done;
}
