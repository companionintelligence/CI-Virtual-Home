import { Vector3, type PerspectiveCamera } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { aimOf, type StoryPlace } from '../player/places';
import type { Story } from '../player/story';
import type { Weather } from '../scene/SkyAndLightingSystem';
import { choice, h } from '../ui/dom';
import { clock } from '../ui/words';
import { HOURS, presentAt, type Present } from './present';
import { namesOf } from './TellCard';
import type { LivedDay } from './told';

export interface HoursOptions {
  story: Story; places: readonly StoryPlace[]; session: HomeSession; camera: PerspectiveCamera; parent: HTMLElement;
  /** Somebody looks at the hours of a day, or no longer: figures stand where these people are, and what else is marked on the home makes way. */ shown?(present: readonly Present[] | null): void;
}
interface Sign { present: Present; element: HTMLElement; at: Vector3 | null }
/** Metres over a thing at which the sign of whoever is there hangs. */
const OVER = 1.25;

/** In an opened home: an hour of a weekday or of the weekend, and small signs that say who is where and what they do. */
export class Hours implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly signs = h('div', { class: 'hours-signs', 'aria-hidden': 'true' });
  private readonly slider = h('input', { type: 'range', class: 'hours-slider', min: HOURS.from, max: HOURS.to, step: 0.25, 'aria-label': 'Hour of the day', on: { input: () => this.go(Number(this.slider.value)) } });
  private readonly time = h('output', { class: 'hours-time' });
  private readonly out = h('p', { class: 'hours-out' });
  private readonly words = h('p', { class: 'vh', role: 'status' });
  private readonly days;
  private readonly bar: HTMLElement;
  private day: LivedDay['id'] | null = null;
  private hour = 8;
  private here: Sign[] = [];
  private before: Weather | null = null;
  private saying = 0;

  constructor(private readonly options: HoursOptions) {
    const { story, session, parent } = options, life = story.life!;
    this.days = choice('Who is where', 'segment', (id) => this.choose(id === '' ? null : id as LivedDay['id']));
    this.days.offer([{ id: '', name: 'Rooms' }, ...life.days.map(({ id, name }) => ({ id, name }))]);
    this.days.check('');
    this.bar = h('section', { class: 'hours glass', 'aria-label': 'Who is where' }, this.days.element, h('div', { class: 'hours-row' }, this.time, this.slider), this.out, this.words);
    parent.append(this.signs, this.bar);
    this.scope.defer(() => { this.choose(null); window.clearTimeout(this.saying); this.signs.remove(); this.bar.remove(); });
    this.scope.defer(session.onView(({ mode }) => { if (mode === 'whole') this.choose(null); }));
    // The sun of the little house is the same sun.
    this.scope.defer(session.onLight((chosen) => { if (chosen && this.day && Math.abs(session.hour - this.hour) > 0.01) { this.hour = Math.min(HOURS.to, Math.max(HOURS.from, session.hour)); this.before = null; this.fill(); } }));
    const animate = (): boolean => { this.place(); return false; };
    session.animators.add(animate);
    this.scope.defer(() => { session.animators.delete(animate); });
  }

  private choose(day: LivedDay['id'] | null): void {
    const { session, parent, shown } = this.options;
    if (day === this.day) return;
    if (this.day === null) { this.before = session.lighting?.now ?? null; this.hour = Math.round(Math.min(21, Math.max(7, session.hour)) * 4) / 4; }
    this.day = day;
    this.days.check(day ?? '');
    parent.toggleAttribute('data-hours', day !== null);
    if (day === null) { this.here = []; this.signs.replaceChildren(); this.words.textContent = ''; if (this.before) session.setSky(this.before); this.before = null; shown?.(null); return; }
    this.go(this.hour);
  }
  private go(hour: number): void {
    this.hour = hour;
    this.options.session.setTime(hour === 24 ? 23.99 : hour, false);
    this.fill();
  }

  private fill(): void {
    const { story, places } = this.options, { day, hour } = this, named = places.filter((p) => p.named);
    if (!day) return;
    const present = presentAt(story.life!, day, hour === 24 ? 23.99 : hour, (thing, zone) => { const p = named.find((q) => q.type === thing && q.zone === zone); if (!p) return null; const { focus: [x], box: { min } } = aimOf(p); return [x, min[1] + 0.6, aimOf(p).focus[2]]; });
    const name = (id: string): string => story.people?.find((p) => p.id === id)?.name ?? id, colour = (id: string): number => story.people?.find((p) => p.id === id)?.colour ?? 1;
    this.slider.value = String(hour);
    this.slider.setAttribute('aria-valuetext', clock(hour));
    this.time.textContent = clock(hour);
    this.here = present.filter((p) => !p.away).map((p) => ({ present: p, at: null, element: h('div', { class: 'hours-sign', style: `--person:var(--chart-${colour(p.who[0]!)})` }, h('b', null, namesOf(p.who.map(name))), h('span', null, p.hour.doing), p.hour.says && h('q', null, p.hour.says)) }));
    this.signs.replaceChildren(...this.here.map((s) => s.element));
    const gone = present.filter((p) => p.away);
    this.out.replaceChildren(...gone.map((p) => h('span', null, h('b', null, `${namesOf(p.who.map(name))}, out. `), p.hour.doing)));
    // Whoever hears the page read is told once the hour stands still.
    window.clearTimeout(this.saying);
    this.saying = window.setTimeout(() => { this.words.textContent = `${clock(hour)}. ${present.map((p) => `${namesOf(p.who.map(name))}${p.away ? ', out' : `, ${p.roomName}`}: ${p.hour.doing}${/[.?!]$/.test(p.hour.doing) ? '' : '.'}`).join(' ')}`; }, 500);
    this.options.shown?.(present);
  }

  /** Hangs the signs where their people are, and lets none cover another. */
  private place(): void {
    const { options: { session, camera }, signs, here } = this, open = session.home?.opened, on = !!open && open.mode !== 'whole' && this.day !== null && !session.immersive;
    signs.toggleAttribute('data-on', on);
    this.bar.toggleAttribute('data-on', !!open && open.mode !== 'whole' && session.nav.mode === 'orbit' && !session.immersive);
    if (!on) return;
    const rooms = new Map(open.rooms().map((r) => [r.room.id, r.at])), { clientWidth: w, clientHeight: height } = signs, taken: { x: number; y: number; w: number; h: number }[] = [], p = new Vector3(), { bottom: top, right } = this.bar.getBoundingClientRect();
    const all = here.map((s) => {
      const { zone, at } = s.present, room = zone === null ? null : rooms.get(zone);
      let there: Vector3 | null = null;
      if (at && (zone === null || room)) { there = new Vector3(...at); const { slice } = open.partAt(there); there = slice.shown < 0.5 ? null : there.setY(there.y + slice.lift + OVER - 0.6); } else if (room) there = room.clone();
      s.at = there;
      s.element.hidden = !there;
      if (!there) return null;
      p.copy(there).project(camera);
      return { s, x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * height, w: s.element.offsetWidth, h: s.element.offsetHeight };
    }).filter((q) => q !== null).sort((a, b) => b.y - a.y);
    for (const q of all) {
      let { y } = q;
      const x = Math.min(w - q.w / 2 - 8, Math.max(q.w / 2 + 8, q.x));
      // Under the bar with the hour, and then below each other rather than above.
      const down = x - q.w / 2 < right && y - q.h < top + 6;
      if (down) y = top + 6 + q.h;
      for (let again = true, n = 0; again && n < 12; n++) { again = false; for (const t of taken) if (Math.abs(t.x - x) < (t.w + q.w) / 2 + 4 && y > t.y - t.h - 4 && y - q.h < t.y + 4) { y = down ? t.y + q.h + 5 : t.y - t.h - 5; again = true; } }
      taken.push({ x, y, w: q.w, h: q.h });
      q.s.element.style.transform = `translate(${(x - q.w / 2).toFixed(1)}px,${(y - q.h).toFixed(1)}px)`;
    }
  }

  dispose(): void { this.scope.dispose(); }
}
