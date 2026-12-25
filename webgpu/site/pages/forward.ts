/** A shared moment of the old player (its shot, time or hour in the address of a page) still opens the player: a small script, run before the page is drawn. */
export const forward = (target: { home: string; family?: string }, keys: string[]): string =>
  `(function(q){if(${JSON.stringify(keys)}.some(function(k){return q.has(k)})){${Object.entries(target).map(([k, v]) => `q.set(${JSON.stringify(k)},${JSON.stringify(v)})`).join(';')};location.replace('../tour?'+q)}})(new URLSearchParams(location.search))`;
