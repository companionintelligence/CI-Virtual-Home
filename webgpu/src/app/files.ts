import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { h } from '../ui/dom';
import { ownFile } from './address';

/** The most a home's file may weigh; the largest of ours is a tenth of it. */
const MOST = 4_000_000;
/** What a home's file may name: models, and what they are made of. */
const MODEL = /\.(glb|gltf|bin|ktx2|png|jpe?g|webp)$/i;

/** Reads a home's description from text. Throws an error that can be shown as it is. */
export function readSpec(text: string): unknown {
  if (text.length > MOST) throw new Error('This file is too large to be the description of a home.');
  let source: unknown;
  try { source = JSON.parse(text); } catch (error) { throw new Error(`This is not valid JSON. ${error instanceof Error ? error.message : ''}`.trim()); }
  if (typeof source !== 'object' || source === null || Array.isArray(source)) throw new Error('A home is described by one JSON object.');
  return source;
}

/** What is said of an address that leads away from this site. */
const OURS = 'A link can only open a home file that is on this site. To see a home of your own, open any home here and choose its file under “About this home”.';

/** Fetches the file of a home that a link names. Only this site is asked for one, and it may only bring models of this site: nobody else's home stands under our name. Throws an error that can be shown as it is. */
export async function fetchSpec(address: string, page: string, get = fetch): Promise<string> {
  const file = ownFile(address, page), answer = file && await get(file, { redirect: 'manual' });
  if (!file || !answer || answer.type === 'opaqueredirect') throw new Error(OURS);
  if (!answer.ok) throw new Error(`The address answered ${answer.status}.`);
  const text = await answer.text(), { models } = readSpec(text) as { models?: { url?: unknown }[] };
  for (const model of Array.isArray(models) ? models : []) if (typeof model?.url === 'string' && !ownFile(model.url, file)) throw new Error(`Its model “${model.url}” is not on this site.`);
  return text;
}

const KINDS: Record<string, string> = { number: 'a number', int: 'a whole number', string: 'text', boolean: 'true or false', array: 'a list', tuple: 'a list', object: 'an object', null: 'null', NaN: 'a number' };
const eitherOf = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`);
/** The validator's own phrases, and what to say instead. */
const PHRASES: readonly (readonly [RegExp, (...found: string[]) => string])[] = [
  [/^Invalid input: expected (\w+), received undefined$/, (kind) => `missing, and should be ${KINDS[kind] ?? kind}`],
  [/^Invalid input: expected int, received number$/, () => 'should be a whole number'],
  [/^Invalid input: expected (\w+), received (\w+)$/, (kind, other) => `should be ${KINDS[kind] ?? kind}, not ${KINDS[other] ?? other}`],
  [/^Invalid input: expected (.+)$/, (value) => `should be ${value}`],
  [/^Invalid input$/, () => 'not one of the values allowed here'],
  [/^Too small: expected string to have >=1 characters$/, () => 'should not be empty'],
  [/^Too (small|big): expected string to have [<>]=(\d+) characters$/, (way, n) => `should have at ${way === 'small' ? 'least' : 'most'} ${n} characters`],
  [/^Too (small|big): expected array to have [<>]=(\d+) items$/, (way, n) => `should list at ${way === 'small' ? 'least' : 'most'} ${n}`],
  [/^Too (small|big): expected \w+ to be [<>]=(\S+)$/, (way, n) => `should be at ${way === 'small' ? 'least' : 'most'} ${n}`],
  [/^Too (small|big): expected \w+ to be [<>](\S+)$/, (way, n) => `should be ${way === 'small' ? 'more' : 'less'} than ${n}`],
  [/^Invalid (?:option: expected one of|discriminator value\. Expected) (.+)$/, (list) => `should be ${eitherOf(list.split('|').map((v) => v.trim().replace(/^["']|["']$/g, '')))}`],
  [/^Unrecognized keys?: (.+)$/, (list) => `unknown ${list.includes(', ') ? 'fields' : 'field'} ${list}`],
];

/** One of the problems of a home's file, in words for whoever wrote it. */
export function plainly(problem: string): string {
  const [, where = '', what = problem] = /^([^:]+: )(.+)$/s.exec(problem) ?? [];
  for (const [phrase, say] of PHRASES) { const found = phrase.exec(what); if (found) return where + say(...found.slice(1)); }
  return problem;
}

/** Lets a home's file be dropped on the page, or its text pasted into it. */
export class FileDrop implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly hint = h('div', { class: 'drop', hidden: true }, h('p', { class: 'glass' }, 'Drop a HomeSpec JSON file to build it, with the models it names'));

  /** `take` also gets the files that came along, such as models, by name. */
  constructor(parent: HTMLElement, private readonly take: (text: string, others: ReadonlyMap<string, File>) => void, private readonly fail: (message: string) => void) {
    parent.append(this.hint);
    this.scope.defer(() => this.hint.remove());
    const files = (event: Event): DataTransfer | null => { const data = (event as DragEvent).dataTransfer; return data?.types.includes('Files') ? data : null; };
    this.scope.listen(window, 'dragover', (event) => { const data = files(event); if (!data) return; event.preventDefault(); data.dropEffect = 'copy'; this.hint.hidden = false; });
    this.scope.listen(window, 'dragleave', (event) => { if ((event as DragEvent).relatedTarget === null) this.hint.hidden = true; });
    this.scope.listen(window, 'drop', (event) => {
      this.hint.hidden = true;
      const data = files(event);
      if (!data) return;
      event.preventDefault();
      void this.open([...data.files]);
    });
    this.scope.listen(document, 'paste', (event) => {
      if (event.target instanceof Element && event.target.closest('input,textarea,[contenteditable]')) return;
      const text = (event as ClipboardEvent).clipboardData?.getData('text/plain').trim() ?? '';
      // Anything else that is pasted here is no business of the page.
      if (text.startsWith('{')) { event.preventDefault(); this.take(text, new Map()); }
    });
  }

  async open(files: readonly File[]): Promise<void> {
    const file = files.find((f) => /\.json$/i.test(f.name)) ?? (files.length === 1 && !MODEL.test(files[0]!.name) ? files[0] : undefined);
    if (!file) { if (files.length > 0) this.fail('Drop the home’s JSON file together with its models.'); return; }
    if (file.size > MOST) { this.fail('This file is too large to be the description of a home.'); return; }
    try { this.take(await file.text(), new Map(files.filter((f) => f !== file).map((f) => [f.name, f]))); } catch { this.fail('This file could not be read.'); }
  }

  dispose(): void { this.scope.dispose(); }
}
