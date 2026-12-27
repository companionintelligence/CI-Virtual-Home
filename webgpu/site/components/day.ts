// A day in a house: the rooms drawn from above, everybody where they are at one hour, and the hours to choose from. It is one picture and one table without a script (client/day.ts moves it).
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';
import { tour } from '../context.ts';
import type { Ctx } from '../context.ts';
import { UNTOLD, clockOf, doers, isDark, seats, whereIs } from '../day.ts';
import { colourOf, dayNames, daysOf, initialOf, minutes, personIn, roomNameIn } from '../data/lives.ts';
import type { Hour, Life } from '../data/lives.ts';
import { schemeOf } from '../data/scheme.ts';
import type { Scheme } from '../data/scheme.ts';
import { icon } from './icons.ts';

export const face = (life: Life, id: string, cls = 'disc'): Html => html`<span class="${cls}" style="--disc:var(--${colourOf(life, id)})" aria-hidden="true">${initialOf(life, id)}</span>`;
interface Row extends Hour { start: number; end: number }
const rowsOf = (hours: readonly Hour[]): (Row & { stay: { from: number; to: number; who: string[]; room: string; row: Hour } })[] => hours.map((h) => { const start = minutes(h.from), end = minutes(h.to); return { ...h, start, end, stay: { from: start, to: end, who: h.who, room: h.room, row: h } }; });

/** The hour the page opens with: somebody says something, it is day, and as many as possible are at home and in different rooms. */
function firstHour(life: Life, hours: readonly Hour[]): number {
  const stays = rowsOf(hours).map(r => r.stay);
  const worth = (m: number): number => { const at = life.people.map(p => whereIs(stays, p.id, m)).filter(w => w?.told); return at.filter(w => w!.stay.room !== 'away').length + new Set(at.map(w => w!.stay.room)).size + (at.some(w => w!.stay.row.says) ? 2.5 : 0) - (isDark(m) ? 1.5 : 0); };
  const times = [...new Set(stays.map(s => Math.ceil((s.from + 5) / 5) * 5))];
  return times.reduce((best, m) => (worth(m) > worth(best) ? m : best), times[0]);
}

const n = (v: number): string => String(Math.round(v * 10) / 10);
function drawing(s: Scheme, object: string): Html {
  const pad = 1.4;
  const doors = s.doors.map(d => (d.upright
    ? `<path class="gap" d="M${n(d.x)} ${n(d.y - 3)}v6"/><path class="leaf" d="M${n(d.x)} ${n(d.y - 3)}h5.4a5.4 5.4 0 0 1-5.4 6"/>`
    : `<path class="gap" d="M${n(d.x - 3)} ${n(d.y)}h6"/><path class="leaf" d="M${n(d.x - 3)} ${n(d.y)}v-5.4a5.4 5.4 0 0 1 6 5.4"/>`)).join('');
  const own = s.rooms.find(r => r.id === object);
  return raw(`<svg viewBox="${-pad} ${-pad} ${s.w + 2 * pad} ${s.h + 2 * pad}" aria-hidden="true" focusable="false"><g class="floors">${s.rooms.map(r => `<rect data-room="${r.id}" x="${n(r.x)}" y="${n(r.y)}" width="${n(r.w)}" height="${n(r.h)}"/>`).join('')}</g><g class="leaves">${doors}</g><rect class="outer" width="${s.w}" height="${s.h}"/>${own ? `<path class="object" d="M${n(own.x + own.w - 4.4)} ${n(own.y + own.h - 6.2)}l1.9 1.9-1.9 1.9-1.9-1.9z"/>` : ''}</svg>`);
}

/** One line for each person: at home the line is full, outside it is thin, away it is a gap, and a dot is something that is said. */
function score(life: Life, hours: readonly Hour[], from: number, to: number): Html {
  const share = (m: number): string => n((m - from) / (to - from) * 100);
  return html`${life.people.map(p => html`<span class="score-line" style="--disc:var(--${colourOf(life, p.id)})">${raw(hours.filter(h => h.who.includes(p.id)).map(h => `<i${h.room === 'away' ? ' class="out"' : h.room === 'garden' ? ' class="thin"' : ''} style="left:${share(minutes(h.from))}%;width:${n((minutes(h.to) - minutes(h.from)) / (to - from) * 100)}%">${h.says && h.who[0] === p.id ? '<b></b>' : ''}</i>`).join(''))}</span>`)}`;
}

export function dayIn(ctx: Ctx, life: Life, o: { title?: boolean } = {}): Html {
  const days = daysOf(life), opening = days[0][1], now = firstHour(life, opening), stays = rowsOf(opening).map(r => r.stay), scheme = schemeOf(life), company = life.kind === 'company';
  const all = days.flatMap(([, h]) => h), from = Math.floor(Math.min(...all.map(h => minutes(h.from))) / 30) * 30, to = Math.ceil(Math.max(...all.map(h => minutes(h.to))) / 30) * 30;
  const where = new Map(life.people.map(p => [p.id, whereIs(stays, p.id, now)]));
  const boxes = new Map(scheme.rooms.map(r => [r.id, r]));
  const disc = (id: string, room: string): Html => {
    const here = life.people.filter(p => where.get(p.id)?.stay.room === room).map(p => p.id), box = boxes.get(room), [x, y] = seats(here.length, box ? box.w / box.h : 5)[here.indexOf(id)];
    const at = box ? [(box.x + box.w * x / 100) / scheme.w * 100, (box.y + box.h * y / 100) / scheme.h * 100] : [x, y];
    return html`<span class="disc day-who${where.get(id)!.told ? '' : ' untold'}${speech?.who[0] === id ? ' speaks' : ''}" data-who="${id}" data-called="${personIn(life, id)!.name}" style="--disc:var(--${colourOf(life, id)});left:${n(at[0])}%;top:${n(at[1])}%" aria-hidden="true">${initialOf(life, id)}</span>`;
  };
  const people = life.people.filter(p => where.get(p.id)), inside = people.filter(p => boxes.has(where.get(p.id)!.stay.room)), zone = (room: string): Html[] => people.filter(p => where.get(p.id)!.stay.room === room).map(p => disc(p.id, room));
  // Two people who do one thing together are one line, as the life writes it.
  const together = [...new Set(people.map(p => where.get(p.id)!).filter(w => w.told).map(w => w.stay))], untold = people.filter(p => !where.get(p.id)!.told).map(p => p.id), nameOf = (id: string): string => personIn(life, id)!.name;
  const line = (ids: readonly string[], body: Html, doing = ''): Html => { const [who, others] = doers(ids.map(nameOf), doing); return html`<li><span class="day-faces">${ids.map(id => face(life, id))}</span><p><b>${who}</b>${others} ${body}</p></li>`; };
  const speech = together.find(w => w.row.says && boxes.has(w.room));
  const walk = company ? tour(ctx, { office: life.place, tod: now / 60 }) : tour(ctx, { home: life.place, family: life.slug, tod: now / 60 });
  const marks = Array.from({ length: Math.floor(to / 180) - Math.ceil(from / 180) + 1 }, (_, i) => (Math.ceil(from / 180) + i) * 180);
  return html`<div class="day-in${isDark(now) ? ' dark-hours' : ''}" id="day" data-from="${from}" data-to="${to}" role="group" aria-label="${o.title === false ? 'A day in this house' : company ? 'A day in this company' : 'A day in this house'}">
  <div class="day-top"><p class="day-clock"><time>${clockOf(now)}</time></p>
    <div class="day-days needs-js" role="radiogroup" aria-label="Which day">${days.map(([d], i) => html`<label><input type="radio" name="day" value="${d}"${i === 0 && raw(' checked')} autocomplete="off"><span>${dayNames[d]}</span></label>`)}</div>
    <button class="day-play needs-js" type="button" aria-pressed="false">${icon('play')}${icon('pause')}<span>Let the day pass</span></button></div>
  <div class="day-stage">
    <div class="day-plan" style="aspect-ratio:${n(scheme.w + 2.8)} / ${n(scheme.h + 2.8)}">${drawing(scheme, life.object.room)}
      <div class="day-floor">${scheme.rooms.map(r => html`<span class="day-name${r.w < 25 ? ' narrow' : ''}" data-name="${r.id}" style="left:${n(r.x / scheme.w * 100)}%;top:${n(r.y / scheme.h * 100)}%;width:${n(r.w / scheme.w * 100)}%;height:${n(r.h / scheme.h * 100)}%"><span>${roomNameIn(life, r.id)}</span></span>`)}
      ${inside.map(p => disc(p.id, where.get(p.id)!.stay.room))}</div></div>
    <p class="day-says">${speech && html`<b>${nameOf(speech.who[0])}</b> <q>${speech.row.says}</q>`}</p>
    <div class="day-zone day-outside" data-zone="garden"><span>Outside</span><div>${zone('garden')}</div></div><div class="day-zone day-away" data-zone="away"><span>Away</span><div>${zone('away')}</div></div>
  </div>
  <div class="day-score needs-js">${days.map(([d, h], i) => html`<div class="score" data-day="${d}"${i > 0 && raw(' hidden')} aria-hidden="true">${score(life, h, from, to)}</div>`)}
    <input type="range" min="${from}" max="${to - 5}" step="5" value="${now}" aria-label="Time of day" aria-valuetext="${clockOf(now)}" autocomplete="off">
    <p class="score-hours" aria-hidden="true">${marks.map(m => html`<span style="left:${n((m - from) / (to - from) * 100)}%">${m / 60}</span>`)}</p></div>
  <p class="vh" aria-live="polite" data-aloud></p>
  <ul class="day-now" style="--people:${Math.min(life.people.length, 4)}">${together.map(t => line(t.who, html`<span class="day-room">${roomNameIn(life, t.room)}</span> <span>${t.row.doing}</span>${t.row.says && html` <q>${t.row.says}</q>`}`, t.row.doing))}${untold.length > 0 && line(untold, html`<span>${UNTOLD}</span>`)}</ul>
  <p class="day-go"><a href="${walk}" data-campaign data-walk>${icon('cube')}<span>Walk in at <span data-clock>${clockOf(now)}</span></span></a></p>
  <details class="door day-all"${raw(' open')}><summary><span>The whole day as a table</span>${icon('down')}</summary>
    ${days.map(([d, h]) => html`<div class="day-table" role="region" aria-label="${dayNames[d]}, hour by hour" tabindex="0"><table data-day="${d}"><caption>${dayNames[d]}</caption><thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">Where</th><th scope="col">What</th></tr></thead><tbody>
      ${h.map(r => html`<tr data-from="${minutes(r.from)}" data-to="${minutes(r.to)}" data-who="${r.who.join(' ')}" data-room="${r.room}"><td>${r.from} to ${r.to}</td><td>${doers(r.who.map(nameOf), r.doing).join('')}</td><td>${roomNameIn(life, r.room)}</td><td><span>${r.doing}</span>${r.says && html` <q>${r.says}</q>`}</td></tr>`)}</tbody></table></div>`)}</details>
  <p class="small day-note">${company ? 'A scheme of the rooms, drawn from their sizes and what lies beside what.' : 'A scheme of the rooms, drawn from their sizes and what lies beside what. It is not the plan of the house.'} The small red diamond is the thing that is told of next.</p>
</div>`;
}
