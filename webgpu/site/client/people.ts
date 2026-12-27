// Sorts everybody by how near they are to the sentence. The first is shown large, five more beside the reasons, the others as a list.
import { all, calm, make, one } from './dom.ts';
import { list } from '../text.ts';

const people = one<HTMLOListElement>('#somebodies'), form = one<HTMLFormElement>('#sentence'), aloud = one('#nearest'), again = one<HTMLButtonElement>('#again'), alone = one('#alone');
if (people && form && aloud && again && alone) {
  const entries = all<HTMLLIElement>('li', people).map(li => ({ li, same: li.dataset.same, link: one<HTMLAnchorElement>('h3 a', li)!, does: (li.dataset.does ?? '').split(' '), when: (li.dataset.when ?? '').split(' '), with: (li.dataset.with ?? '').split(' '),
    rents: new Map((li.dataset.rents ?? '').split(';').filter(Boolean).map((r) => { const [service, app, id] = r.split('|'); return [service, { app, id }] as const; })) })).map((e, place) => ({ ...e, place }));
  const picks = all<HTMLSelectElement>('select', form), value = (id: string): string => picks.find(p => p.id === id)?.value ?? '';
  const words = (id: string): string => picks.find(p => p.id === id)?.selectedOptions[0]?.dataset.third ?? '';
  // What somebody does says more about them than whom they live with, and what they do first more than what they also do. Who is equally near stands in the order of the page, the same every time.
  const WEIGHT = { does: 4, when: 3, rents: 3, with: 2 } as const;
  let skip = 0;
  const draw = (): void => {
    const want = { does: value('does'), when: value('when'), with: value('with'), rents: value('rents') }, asked = Object.values(want).some(Boolean), nobody = want.with === 'alone' && !entries.some(e => e.with.includes('alone'));
    alone.hidden = !nobody;
    const scored = entries.map((e) => {
      const same = (['does', 'when', 'with'] as const).filter(k => want[k] && e[k].includes(want[k])), rented = want.rents ? e.rents.get(want.rents) : undefined;
      return { e, same, rented, score: same.reduce((s, k) => s + WEIGHT[k] * (k === 'with' || e[k][0] === want[k] ? 1 : .5), 0) + (nobody && e.with.includes('two') ? 1 : 0) + (rented ? WEIGHT.rents : 0) };
    }).sort((a, b) => b.score - a.score || a.e.place - b.e.place);
    const best = scored.filter(s => (asked ? s.score > 0 : true)), met = new Set<string>(),
      // One family lives in three homes: each of them comes once, and the other two times at the end.
      pool = (best.length ? best : scored).filter(({ e }) => !e.same || (!met.has(e.same) && !!met.add(e.same))), turn = skip % pool.length, order = [...pool.slice(turn), ...pool.slice(0, turn), ...scored.filter(s => !pool.includes(s))];
    people.append(...order.map((s, i) => {
      const { li } = s.e;
      li.className = i === 0 ? 'first' : i < 6 && (!asked || s.score > 0) ? 'near' : '';
      one('.same', li)?.remove();
      if (li.className && asked) {
        const why = list(s.same.map(k => words(k))), scene = s.rented && make('a', { href: s.e.link.href.replace(/#.*/, `#${s.rented.id}`) }, `${s.rented.app}, alternative to ${want.rents}`);
        if (why || scene) one('div', li)!.append(make('p', { class: 'same' }, why && `Like you, ${one('h3 a', li)!.textContent} ${why}.`, why && scene ? ' ' : '', scene));
      }
      return li;
    }));
    aloud.textContent = `${nobody ? `${alone.textContent} ` : ''}Nearest to you: ${one('h3', people)!.textContent}, ${one('.job', people)!.textContent}.`;
  };
  const change = (): void => { if (!calm.matches && 'startViewTransition' in document) document.startViewTransition(draw); else draw(); };
  form.addEventListener('change', () => { skip = 0; for (const p of picks) p.toggleAttribute('data-set', !!p.value); change(); });
  form.addEventListener('submit', e => e.preventDefault());
  again.addEventListener('click', () => { skip++; change(); });
  people.classList.add('sorted');
  one('.people-open .wrap')!.append(again.parentElement!);
  draw();
}
