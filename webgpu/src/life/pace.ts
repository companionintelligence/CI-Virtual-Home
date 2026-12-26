import type { Told } from './told';

/** Words a second that captions are read at while the picture moves, and seconds to notice that another one has come. */
const READ = 3.5, NOTICE = 0.9;
/** Seconds a stop goes on after its last word. */
const REST = 0.9;
const secondsFor = (text: string): number => Math.max(1.9, NOTICE + text.split(/\s+/).filter(Boolean).length / READ);

/** Seconds that a stop of a life is told for. */
export const secondsOf = ({ captions }: Told): number => captions.reduce((sum, c) => sum + secondsFor(c.text), REST);
/** Which caption is up after so many seconds. */
export function captionAt({ captions }: Told, seconds: number): number {
  let end = 0;
  for (const [i, c] of captions.entries()) if (seconds < (end += secondsFor(c.text))) return i;
  return captions.length - 1;
}
