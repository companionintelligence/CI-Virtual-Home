import { all, folded, one, plainClick, remembered, shelf } from './dom.ts';
import { films } from './films.ts';

const form = one<HTMLFormElement>('[data-gallery]'), gallery = one('#gallery');
if (form && gallery) {
  const cards = all(':scope > li', gallery), count = one('.find-count', form)!, none = one('.find-none')!, more = one<HTMLButtonElement>('[data-more]');
  const search = form.elements.namedItem('find') as HTMLInputElement, topic = form.elements.namedItem('topic') as HTMLSelectElement;
  const words = new Map(cards.map(c => [c, folded(c.dataset.find ?? '')]));
  const show = shelf({ entries: cards, size: matchMedia('(max-width: 640px)').matches ? 6 : 12, more, whole: true });
  const filter = (): void => {
    const kind = (form.elements.namedItem('kind') as RadioNodeList).value, parts = folded(search.value).split(' ').filter(Boolean);
    const found = cards.filter(c => (!kind || c.dataset.kind === kind) && (!topic.value || c.dataset.topics!.split(' ').includes(topic.value)) && parts.every(p => words.get(c)!.includes(p)));
    const narrowed = kind !== '' || topic.value !== '' || parts.length > 0;
    // A search answers in full: nobody should have to ask twice.
    show(found, narrowed);
    count.textContent = narrowed ? `${found.length} of ${cards.length} homes` : `${cards.length} homes`;
    none.hidden = found.length > 0;
    remembered.write(search.value);
  };
  const clear = (): void => { form.reset(); filter(); };
  search.value = remembered.read();
  form.addEventListener('submit', (e) => { e.preventDefault(); filter(); });
  form.addEventListener('input', filter);
  one('[data-clear]')?.addEventListener('click', () => { clear(); search.focus(); });
  filter();
  // "Every home with Immich", from the ledger.
  for (const link of all<HTMLAnchorElement>('[data-find][href="#homes"]')) link.addEventListener('click', (e) => { if (plainClick(e)) { form.reset(); search.value = link.dataset.find!; filter(); } });
}
films();

// "What do you rent today?": the service that is chosen brings its answer at once. It stands beside the ledger, and right under its line where there is no room beside it.
const rent = one('[data-rent]'), beside = rent && one('.answers', rent);
if (rent && beside) {
  const choices = all<HTMLInputElement>('input[name="rent"]', rent), said = one('[data-said]', rent)!, narrow = matchMedia('(max-width: 1080px)');
  const answers = choices.map(c => document.getElementById(`answer-${c.value}`)!), lines = choices.map(c => c.closest<HTMLElement>('.swap')!);
  let chosen = 0;
  const show = (): void => {
    for (const [i, answer] of answers.entries()) answer.hidden = i !== chosen;
    if (narrow.matches) lines[chosen].append(answers[chosen]); else beside.prepend(answers[chosen]);
  };
  choices[0].checked = true;
  show();
  narrow.addEventListener('change', show);
  for (const [i, choice] of choices.entries()) {
    choice.addEventListener('change', () => {
      const line = lines[i], before = line.getBoundingClientRect().top;
      chosen = i;
      show();
      // An answer that closes above moves the page: the line that was tapped stays under the finger.
      if (narrow.matches) scrollBy({ top: line.getBoundingClientRect().top - before, behavior: 'instant' });
      said.textContent = [one('.swap-app span:last-child', line), one('.moment-top > span:last-child', answers[i]), one('h3', answers[i])].map(part => part?.textContent).join('. ');
    });
    lines[i].addEventListener('click', (e) => { if (!(e.target as Element).closest('a, label, .proof')) choice.click(); });
  }
}
