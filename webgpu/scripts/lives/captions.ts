// Cuts a scene of 40 to 80 words into two to four captions, each short enough to be read at a glance on a phone, and only between sentences.
/** Words that a caption has at most, unless one sentence alone is longer, and that it should have. */
const MOST = 34, GOOD = 25;

export const wordsIn = (text: string): number => text.split(/\s+/).filter(Boolean).length;
/** Sentences, each with what closes it. "Mr Prendergast" is one, and so is a question that somebody asks within a sentence: "Which is yours? he says." */
export function sentencesOf(text: string): string[] {
  const out: string[] = [];
  for (const part of text.replace(/\s+/g, ' ').trim().split(/(?<=[.?!…]["”’]?) (?=\S)/)) {
    const last = out[out.length - 1];
    if (last !== undefined && (/\b(Mr|Mrs|Ms|Dr|St|No|a\.m|p\.m)\.$/.test(last) || /^[a-z]/.test(part))) out[out.length - 1] = `${last} ${part}`; else out.push(part);
  }
  return out;
}

export function captionsOf(text: string): string[] {
  const parts = sentencesOf(text), size = parts.map(wordsIn), n = parts.length;
  // The best cut of the first i sentences: captions of even length, none of one short sentence that belongs to the one before.
  const cost = [0, ...Array<number>(n).fill(Infinity)], from = Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) for (let k = i - 1, words = 0; k >= 0; k--) {
    words += size[k]!;
    if (words > MOST && k < i - 1) break;
    const here = cost[k]! + ((words - GOOD) / GOOD) ** 2 + (words < 9 ? 1.2 : 0) + 0.12;
    if (here < cost[i]!) { cost[i] = here; from[i] = k; }
  }
  const out: string[] = [];
  for (let i = n; i > 0; i = from[i]!) out.unshift(parts.slice(from[i], i).join(' '));
  return out;
}
