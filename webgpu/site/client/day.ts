// The day in a house: the hours move everybody through the rooms. What it knows, it reads from the table that is in the page.
import { UNTOLD, clockOf, doers, isDark, seats, whereIs } from '../day.ts';
import type { Stay } from '../day.ts';
import { all, calm, make, one } from './dom.ts';

const root = one('#day.day-in');
if (root) {
  const range = one<HTMLInputElement>('input[type=range]', root)!, floor = one('.day-floor', root)!, says = one('.day-says', root)!, clock = one('.day-clock time', root)!, aloud = one('[data-aloud]', root)!, play = one<HTMLButtonElement>('.day-play', root)!;
  const walk = one<HTMLAnchorElement>('[data-walk]', root), rooms = all<SVGRectElement>('rect[data-room]', root), labels = new Map(all('[data-name]', root).map(l => [l.dataset.name!, l])), view = one<SVGRectElement>('rect.outer', root)!;
  const width = Number(view.getAttribute('width')), height = Number(view.getAttribute('height'));
  type Row = Stay & { place: string; doing: string; said: string };
  const days = new Map(all<HTMLTableElement>('table[data-day]', root).map(t => [t.dataset.day!, all<HTMLTableRowElement>('tbody tr', t).map((r): Row => ({
    from: Number(r.dataset.from), to: Number(r.dataset.to), who: r.dataset.who!.split(' '), room: r.dataset.room!, place: r.cells[2].textContent!, doing: one('span', r.cells[3])!.textContent!, said: one('q', r.cells[3])?.textContent ?? '',
  }))]));
  const discs = new Map(all('.day-who', root).map(d => [d.dataset.who!, d])), now = one('.day-now', root)!;
  let told = '';
  let day = [...days.keys()][0], telling = 0, running = 0;
  one<HTMLDetailsElement>('.day-all', root)!.open = false;

  const show = (minute: number): void => {
    const rows = days.get(day)!, at = new Map([...discs.keys()].map(id => [id, whereIs(rows, id, minute)])), together = new Map<string, string[]>();
    for (const [id, w] of at) if (w) together.set(w.stay.room, [...(together.get(w.stay.room) ?? []), id]);
    let speaker: { row: Row; name: string } | undefined;
    for (const [id, w] of at) {
      const d = discs.get(id)!;
      d.hidden = !w;
      if (!w) continue;
      const room = w.stay.room, here = together.get(room)!, box = rooms.find(r => r.dataset.room === room), zone = box ? floor : one(`[data-zone="${room}"] > div`, root)!;
      const [bx, by, bw, bh] = box ? ['x', 'y', 'width', 'height'].map(k => Number(box.getAttribute(k))) : [0, 0, width, height], [sx, sy] = seats(here.length, box ? bw / bh : 5)[here.indexOf(id)];
      const x = (bx + bw * sx / 100) / width * 100, y = (by + bh * sy / 100) / height * 100;
      if (d.parentElement !== zone) zone.append(d);
      d.style.left = `${x}%`;
      d.style.top = `${y}%`;
      d.classList.toggle('untold', !w.told);
      const speaks = w.told && !!w.stay.said && w.stay.who[0] === id;
      d.classList.toggle('speaks', speaks && !!box);
      if (speaks && box) speaker = { row: w.stay, name: d.dataset.called! };
    }
    // Two people who do one thing together are one line.
    const stays = [...new Set([...at.values()].flatMap(w => (w?.told ? [w.stay] : [])))], rest = [...at].filter(([, w]) => w && !w.told).map(([id]) => id), key = `${day} ${stays.map(s => `${s.from}${s.who.join()}`).join()}`;
    if (key !== told) {
      told = key;
      const line = (ids: readonly string[], doing: string, ...body: (Node | string)[]): HTMLElement => { const [who, others] = doers(ids.map(id => discs.get(id)!.dataset.called!), doing); return make('li', {}, make('span', { class: 'day-faces' }, ...ids.map((id) => { const face = make('span', { class: 'disc', 'aria-hidden': 'true' }, discs.get(id)!.textContent); face.style.setProperty('--disc', discs.get(id)!.style.getPropertyValue('--disc')); return face; })), make('p', {}, make('b', {}, who), others, ' ', ...body)); };
      now.replaceChildren(...stays.map(s => line(s.who, s.doing, make('span', { class: 'day-room' }, s.place), ' ', make('span', {}, s.doing), ...(s.said ? [' ', make('q', {}, s.said)] : []))), ...(rest.length ? [line(rest, '', make('span', {}, UNTOLD))] : []));
    }
    for (const r of rooms) { const lit = !!together.get(r.dataset.room!)?.some(id => at.get(id)!.told); r.classList.toggle('lit', lit); labels.get(r.dataset.room!)?.classList.toggle('lit', lit); }
    says.replaceChildren(...(speaker ? [make('b', {}, speaker.name), ' ', make('q', {}, speaker.row.said)] : []));
    root.classList.toggle('dark-hours', isDark(minute));
    const time = clockOf(minute);
    clock.textContent = time;
    range.value = String(minute);
    range.setAttribute('aria-valuetext', time);
    root.style.setProperty('--at', String((minute - Number(root.dataset.from)) / (Number(root.dataset.to) - Number(root.dataset.from))));
    if (walk) { const url = new URL(walk.href); url.searchParams.set('tod', String(Math.round(minute / 60 * 100) / 100)); walk.href = url.href; one('[data-clock]', walk)!.textContent = time; }
    // Read aloud once the hour has been left alone for a moment.
    clearTimeout(telling);
    if (!running) telling = window.setTimeout(() => { aloud.textContent = `${time}. ${all('p', now).map(l => l.textContent!.replace(/\s+/g, ' ').trim()).join(' ')}`; }, 700);
  };
  const stop = (): void => { clearInterval(running); running = 0; play.setAttribute('aria-pressed', 'false'); one('span', play)!.textContent = 'Let the day pass'; };
  const pass = (): void => {
    const last = Number(range.max);
    if (Number(range.value) >= last) show(Number(range.min));
    play.setAttribute('aria-pressed', 'true');
    one('span', play)!.textContent = 'Stop here';
    // Somebody who asked for less motion is taken from one change to the next, at the pace of reading.
    running = window.setInterval(() => {
      const at = Number(range.value), next = calm.matches ? Math.min(...days.get(day)!.map(r => r.from).filter(m => m > at), last) : at + 5;
      show(Math.min(next, last));
      if (next >= last) stop();
    }, calm.matches ? 3200 : 190);
  };
  play.onclick = () => (running ? (stop(), show(Number(range.value))) : pass());
  range.oninput = () => { stop(); show(Number(range.value)); };
  for (const input of all<HTMLInputElement>('input[name=day]', root)) input.onchange = () => { day = input.value; for (const s of all('.score', root)) s.hidden = s.dataset.day !== day; show(Number(range.value)); };

  // A visitor finds the house at the hour of their own clock, if the day is told then.
  const own = new Date(), minute = Math.floor((own.getHours() * 60 + own.getMinutes()) / 5) * 5;
  const other = [...days.keys()].find(d => (d === 'weekend' && [0, 6].includes(own.getDay())) || (d === 'friday' && own.getDay() === 5));
  const wanted = other ?? day, rows = days.get(wanted)!;
  if (minute >= Number(range.min) && [...discs.keys()].every(id => whereIs(rows, id, minute)?.told)) {
    const input = one<HTMLInputElement>(`input[name=day][value=${wanted}]`, root);
    if (input) { input.checked = true; input.dispatchEvent(new Event('change')); }
    show(minute);
  } else show(Number(range.value));
}
