import { supportsHostedCast, HANDOFF_SECONDS, converse, residents, profiles, placeNames, type Resident, type Place } from '@opencompanion/harbour';
import { Group } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import type { Engine, FrameContext } from '../core/Engine';
import type { PanelContent } from '../xr/panelLayout';
import { QuayPanel } from '../xr/quayPanel';
import { Residents } from './Residents';
import { stops, view, type District } from './layout';
import { signage } from './signage';
import './harbour.css';

type Tab = 'Story' | 'People' | 'Places' | 'Talk' | 'Memory' | 'Invite';
type Action = { id: string; label: string };
const phases: Record<string, string> = {
  Meeting: 'Walking to the workbench',
  open: 'Opening the cabinet',
  lift: 'Lifting the reel',
  pass: 'Passing it across',
  pair: 'Checking the alignment',
  place: 'Putting it away',
  close: 'Closing the door',
};
const names: Record<Place, string> = {
  studio: 'Film studio',
  yard: 'Broadcast yard',
  shop: 'Record shop',
  screen: 'Woodland cinema',
  home: 'Coastal house',
  market: 'Market',
};
function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', css = '') {
  const node = document.createElement(tag);
  node.className = css;
  node.textContent = text;
  return node;
}
function action(id: string, label: string): Action {
  return { id, label };
}
function button(id: string, label: string, css = '') {
  const b = element('button', label, css);
  b.dataset.act = id;
  b.type = 'button';
  return b;
}
function clock(hour: number) {
  return [Math.floor(hour) % 24, Math.floor(hour * 60) % 60].map((n) => String(n).padStart(2, '0')).join('∶');
}

export class Harbour {
  private root = new Group();
  private poster = signage(this.root);
  private actors: Residents;
  private xr = new QuayPanel();
  private card = element('aside', '', 'quay');
  private head = element('button', '', 'quay-head');
  private time = element('span', '', 'quay-time');
  private body = element('section');
  private progress = element('progress');
  private output = element('div', '', 'quay-output');
  private editor = element('form');
  private field = element('input');
  private controls = element('div', '', 'quay-actions');
  private caption = element('p');
  private heading = element('h2');
  private tabs = element('nav');
  private clockSeconds = 0;
  private elapsed = 0;
  private tab: Tab = 'Story';
  private selected: Resident = 'rose';
  private voices = false;
  private readonly hosted = supportsHostedCast(location.origin);
  private server = false;
  private answered = false;
  private sending?: AbortController;
  private editing?: string;
  private wasNear = false;
  private locked: boolean;
  private actions: Action[] = [];
  private disposed = false;
  private voiced = false;
  private liveHours = true;
  private storyResult = '';
  private previousLine = '';
  private title = '';
  private line = '';
  private compact = false;
  private confirmingReset = false;
  constructor(
    private session: HomeSession,
    engine: Engine,
    private mode: District
  ) {
    this.root.name = 'Lantern Quay';
    engine.scene.add(this.root);
    this.locked = session.nav.locksPointer;
    session.nav.locksPointer = false;
    this.actors = new Residents(
      session,
      this.root,
      (id) => this.select(id),
      () => this.draw(),
      (id, text) => {
        if (this.tab === 'Story' || this.tab === 'Places') this.say(id, text);
      }
    );
    this.head.type = 'button';
    this.head.dataset.act = 'toggle';
    this.head.append(element('span', 'Lantern Quay'), this.time, element('i', '⌃'));
    this.tabs.setAttribute('aria-label', 'Explore Lantern Quay');
    for (const name of ['Story', 'People', 'Places']) this.tabs.append(button('tab:' + name, name));
    this.field.type = 'text';
    this.field.maxLength = 400;
    this.field.autocomplete = 'off';
    this.field.setAttribute('aria-label', 'Speak or leave a memory');
    this.editor.append(this.field, element('button', 'Send'));
    this.editor.onsubmit = (e) => {
      e.preventDefault();
      const text = this.field.value.trim();
      if (!text || this.sending) return;
      this.field.value = '';
      if (this.tab === 'Memory') {
        if (this.editing) this.actors.life.correct(this.selected, this.editing, text);
        else this.actors.life.remember(this.selected, text);
        this.editing = undefined;
        this.output.textContent = '';
        this.draw();
      } else void this.ask(text);
    };
    this.output.setAttribute('aria-live', 'polite');
    this.progress.setAttribute('aria-label', 'Rehearsal progress');
    this.body.append(this.tabs, this.heading, this.caption, this.progress, this.output, this.editor, this.controls);
    this.card.setAttribute('aria-label', 'Lantern Quay');
    this.card.append(this.head, this.body);
    this.card.onclick = (e) => {
      const target = (e.target as Element).closest('button')?.dataset.act;
      if (target) this.run(target);
    };
    this.card.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') this.collapse(true);
    };
    document.body.append(this.card);
    this.draw();
    session.animators.add(this.frame);
    session.living.add(this.living);
  }
  arrive() {
    const { place } = this.actors.life.story();
    this.visit(place);
    if (innerWidth < 610 || innerHeight < 480) this.collapse(true);
  }
  private living = () => !document.hidden;
  private frame = ({ delta }: FrameContext) => {
    if (document.hidden) return false;
    const active = this.session.view.mode === 'whole' && !this.session.immersive;
    this.root.visible = this.session.view.mode === 'whole';
    this.card.hidden = !active;
    if (!this.root.visible) return false;
    // HomeSession may replace the home after a quality change. Match its
    // transform, including tabletop scale and XR placement, every frame.
    const house = this.session.home?.group;
    if (house) {
      this.root.position.copy(house.position);
      this.root.quaternion.copy(house.quaternion);
      this.root.scale.copy(house.scale);
    }
    this.elapsed += delta;
    if (this.liveHours && (this.clockSeconds += delta) >= 75 && !this.actors.exchange && !this.sending) {
      this.clockSeconds = 0;
      this.session.setTime((this.session.hour + 0.5) % 24, false);
    }
    this.actors.update(delta);
    if (this.actors.exchange) this.progress.value = this.actors.exchange.seconds / HANDOFF_SECONDS;
    const story = this.actors.life.story();
    this.poster.tick(this.elapsed, story.step, this.session.hour);
    const nearby = this.actors.near(story.place);
    if (nearby !== this.wasNear || this.time.textContent !== clock(this.session.hour)) {
      this.wasNear = nearby;
      this.draw();
    }
    return true;
  };
  private visit(place: Place) {
    const [x, y, z] = stops[place],
      feet = view(place);
    const portrait = innerWidth < innerHeight && place !== 'home' && place !== 'yard';
    void this.session.nav.visit(portrait ? [x, y, feet[2] + 1.45] : feet, [x, y + 1.24, z + 0.4]).then((ok) => {
      if (!ok) this.output.textContent = 'There is no safe landing here. Try the nearby terrace.';
    });
  }
  private select(id: Resident) {
    this.selected = id;
    this.show('Talk');
    this.collapse(false);
    const a = this.actors;
    this.say(id, a.life.greet(id, a.hour, a.people.get(id)?.place));
  }
  private show(tab: Tab) {
    this.sending?.abort();
    this.sending = undefined;
    this.editing = undefined;
    this.field.value = '';
    this.confirmingReset = false;
    this.answered = false;
    this.tab = tab;
    this.output.textContent = '';
    this.previousLine = '';
    this.actors.talk = tab === 'Talk' ? this.selected : undefined;
    this.draw();
  }
  private collapse(value: boolean) {
    this.compact = value;
    this.body.hidden = value;
    this.head.querySelector('span')!.textContent = value ? (this.tab === 'Story' ? 'Open story' : this.tab) : 'Lantern Quay';
    this.head.setAttribute('aria-expanded', String(!value));
    this.card.classList.toggle('compact', value);
    if (value) {
      this.field.blur();
      this.confirmingReset = false;
    }
  }
  private say(id: Resident, text: string, source = '') {
    this.answered = !!source;
    this.actors.speak(id, text);
    this.previousLine = profiles[id].name + ' · ' + text;
    this.output.textContent = this.previousLine + (source ? '  ·  ' + source : '');
    if (this.voices && 'speechSynthesis' in window) {
      const i = residents.indexOf(id),
        v = new SpeechSynthesisUtterance(text);
      const voices = speechSynthesis.getVoices().filter((v) => v.localService && v.lang.startsWith('en'));
      if (!voices.length) {
        this.output.append(' · No local English voice');
        return;
      }
      this.voiced = true;
      v.voice = voices[i % voices.length];
      v.pitch = [1.08, 0.96, 0.83, 1.02, 1.15, 0.88][i];
      v.rate = [0.96, 1.09, 0.9, 0.93, 1.1, 0.98][i];
      speechSynthesis.cancel();
      speechSynthesis.speak(v);
    }
  }
  private async ask(text: string) {
    if (this.sending) return;
    const id = this.selected,
      a = this.actors,
      controller = (this.sending = new AbortController());
    this.output.textContent = profiles[id].name + ' is listening…';
    this.draw();
    try {
      const reply = await converse(a.life, id, text, {
        hour: a.hour,
        place: a.people.get(id)?.place,
        signal: controller.signal,
        hosted: this.hosted && this.server,
        endpoint: this.server && !this.hosted ? '/api/harbour/chat' : undefined,
      });
      if (!controller.signal.aborted)
        this.say(id, reply.text, { local: 'Written reply', browser: 'On-device AI', server: 'Local AI', hosted: 'Live AI' }[reply.source]);
    } catch {
      if (!controller.signal.aborted) this.output.textContent = 'The conversation ended. Please try again.';
    } finally {
      if (this.sending === controller) {
        this.sending = undefined;
        this.draw();
      }
    }
  }
  private draw() {
    if (this.disposed) return;
    const a = this.actors,
      story = a.life.story(),
      person = profiles[this.selected];
    const list: Action[] = [];
    let title = '',
      line = '';
    const add = (id: string, label: string) => list.push(action(id, label));
    if (a.missing.length) add('retry', 'Retry loading ' + a.missing.map((id) => profiles[id].name).join(', '));
    if (this.tab === 'Story') {
      title = story.title;
      line = story.choices.length
        ? story.step + 1 + ' / 5  ·  ' + names[story.place] + '\n' + profiles[story.host].name + '  “' + story.line + '”'
        : story.line;
      if (a.exchange && !a.completed && a.near(story.place)) line = names[story.place];
      if (!story.choices.length) add('restart', 'Start another broadcast');
      else if (!a.near(story.place)) add('go:' + story.place, 'Join at ' + placeNames[story.place]);
      else if (a.completed) story.choices.forEach((s, i) => add('choose:' + i, s));
      else if (!a.exchange) add('start', 'Join ' + a.pair.map((id) => profiles[id].name).join(' & '));
      else {
        const { phase, seconds } = a.exchange;
        line += '\n' + (phase === 'lift' && story.place === 'shop' ? 'Lifting the tin' : phases[phase]) + '…';
        if (!seconds && a.ready < 6) line += '  ' + a.ready + ' / 6 ready';
      }
      if (a.exchange) add('cancel', 'Leave rehearsal');
      if (!a.exchange) add('select:' + story.host, 'Talk to ' + profiles[story.host].name);
      if (story.step > 0 && !a.exchange) line += '\nRose & Liv · ' + story.bond;
      if (this.storyResult && !this.output.textContent) this.output.textContent = this.storyResult;
    } else if (this.tab === 'Places') {
      title = this.mode === 'city' ? 'Port district' : 'Fishing village';
      line = 'Walk with the stick or WASD. Drag to look. Tap the ground to walk or a resident to talk.';
      for (const p of Object.keys(stops) as Place[]) add('go:' + p, names[p]);
      add('pier', 'Fishing pier');
      add('inside', 'Living room');
      add('time', 'Advance 4 hours');
      add('clock', this.liveHours ? 'Pause clock' : 'Run clock');
      add('switch', this.mode === 'village' ? 'Visit the port district' : 'Visit the village');
    } else if (this.tab === 'People' || this.tab === 'Invite') {
      title = this.tab === 'People' ? 'Neighbours' : 'Who should join ' + person.name + '?';
      line =
        this.tab === 'People' ? 'Choose a resident to talk or find them on foot.' : 'They’ll walk here from their current stop.';
      for (const id of residents) {
        if (this.tab === 'Invite' && this.selected === id) continue;
        const p = a.people.get(id)!;
        add((this.tab === 'Invite' ? 'invite:' : 'select:') + id, profiles[id].name + '  ·  ' + names[p.place]);
      }
    } else if (this.tab === 'Talk') {
      const p = a.people.get(this.selected)!;
      title = person.name + '  ·  ' + person.role;
      line = p.walk
        ? 'Walking to ' + placeNames[p.place] + '.'
        : (p.place === a.life.routine(this.selected, a.hour).place
            ? a.life.routine(this.selected, a.hour).activity + ' at '
            : 'At ') +
          placeNames[p.place] +
          '.';
      if (this.hosted) {
        line += '\n' + (this.server
          ? 'Live AI is on for this visit. Questions include this resident’s notes and recent chat.'
          : 'Live AI sends your question, this resident’s notes and recent chat to OpenCompanion when you ask.');
        add('server', this.server ? 'Disconnect live AI' : 'Use live AI');
      }
      add('find', 'Find ' + person.name);
      add('news', 'Ask for news');
      add('plans', 'Ask about plans');
      if (!a.exchange) add('tab:Invite', 'Invite a neighbour');
      add('tab:Memory', 'Memories');
      if ('speechSynthesis' in window) add('voice', this.voices ? 'Mute voice' : 'Play voice');
      if (!this.hosted && import.meta.env.VITE_QUAY_AI === 'yes') {
        line +=
          '\n' +
          (this.server
            ? 'AI uses this resident’s memories on this computer.'
            : 'Local AI can use this chat and this resident’s memories on this computer.');
        add('server', this.server ? 'Disconnect local AI' : 'Use local AI');
      }
    } else {
      title = person.name + '’s memories';
      line =
        'Saved in this browser. Private notes stay out of gossip. Editing or forgetting also clears this resident’s chat history.';
      add('tab:Talk', 'Back to chat');
      add('reset', this.confirmingReset ? 'Confirm clearing both districts' : 'Clear all harbour history');
      if (this.confirmingReset)
        line = 'This removes every resident’s memories and your story progress in both districts on this browser.';
    }
    this.title = title;
    this.line = line;
    this.actions = list;
    this.time.textContent = clock(a.hour);
    this.heading.textContent = title;
    this.caption.textContent = line;
    this.card.classList.toggle('rehearsing', !!a.exchange && !a.completed && this.tab === 'Story');
    this.progress.hidden = !a.exchange || a.completed || this.tab !== 'Story' || !a.near(story.place);
    this.editor.hidden = this.tab !== 'Talk' && this.tab !== 'Memory';
    this.field.placeholder = this.tab === 'Memory' ? 'Leave a private note' : 'Talk to ' + person.name + '…';
    this.editor.querySelector('button')!.textContent = this.tab === 'Memory' ? 'Save' : 'Send';
    this.editor.querySelector('button')!.disabled = !!this.sending;
    for (const n of this.tabs.querySelectorAll('button'))
      n.setAttribute(
        'aria-pressed',
        String(n.textContent === this.tab || (n.textContent === 'People' && ['Talk', 'Invite', 'Memory'].includes(this.tab)))
      );
    this.controls.replaceChildren(...list.map(({ id, label }) => button(id, label)));
    if (this.tab === 'Memory') {
      for (const row of a.life.memories(this.selected)) {
        const p = element('article', row.text);
        p.append(button('edit:' + row.id, 'Edit'), button('forget:' + row.id, 'Forget'));
        this.controls.append(p);
      }
    }
  }
  private run(act: string) {
    const key = act.split(':')[0],
      value = act.slice(key.length + 1);
    const a = this.actors,
      id = this.selected,
      p = a.people.get(id)!;
    switch (key) {
      case 'toggle':
        this.collapse(!this.compact);
        break;
      case 'tab':
        this.show(value as Tab);
        break;
      case 'select':
        this.select(value as Resident);
        break;
      case 'go':
        this.previousLine = '';
        this.visit(value as Place);
        if (this.tab === 'Places') this.collapse(true);
        break;
      case 'pier':
        void this.session.nav.visit([-46, -0.51, 20], [-58, 0.5, 34]);
        this.collapse(true);
        break;
      case 'inside':
        void this.session.nav.visit([-3, 0, 2.5], [-0.5, 1.35, -2]);
        this.collapse(true);
        break;
      case 'switch': {
        const url = new URL(location.href);
        url.searchParams.set('harbour', this.mode === 'city' ? 'village' : 'city');
        location.assign(url);
        break;
      }
      case 'start':
        this.output.textContent = '';
        this.previousLine = '';
        this.storyResult = '';
        a.start();
        break;
      case 'choose': {
        const host = a.life.story().host,
          result = a.choose(value === '0' ? 0 : 1);
        if (result) {
          this.storyResult = result;
          this.say(host, result);
        }
        break;
      }
      case 'cancel':
        a.cancel();
        this.previousLine = '';
        this.output.textContent = '';
        break;
      case 'restart':
        this.previousLine = '';
        a.life.restartStory();
        this.storyResult = '';
        this.output.textContent = '';
        break;
      case 'retry':
        a.retry();
        break;
      case 'time':
        this.clockSeconds = 0;
        this.session.setTime((a.hour + 4) % 24);
        break;
      case 'clock':
        this.liveHours = !this.liveHours;
        break;
      case 'invite': {
        a.invite(id, value as Resident);
        this.show('Talk');
        this.output.textContent = profiles[value as Resident].name + ' is joining us at ' + placeNames[p.place] + '.';
        break;
      }
      case 'find': {
        const [x, y, z] = p.feet;
        void this.session.nav.visit([x + Math.sin(p.yaw) * 2, y, z + Math.cos(p.yaw) * 2], [x, y + 1.42, z]).then((ok) => {
          if (!ok) this.visit(p.place);
        });
        break;
      }
      case 'voice':
        this.voices = !this.voices;
        if (this.voices) this.say(id, a.life.greet(id, a.hour, p.place));
        else if (this.voiced) speechSynthesis.cancel();
        break;
      case 'server':
        this.sending?.abort();
        this.sending = undefined;
        this.server = !this.server;
        this.answered = false;
        this.previousLine = '';
        this.output.textContent = '';
        break;
      case 'news':
        void this.ask('What news have you heard around the harbour?');
        break;
      case 'plans':
        void this.ask('What are your plans for today?');
        break;
      case 'reset':
        if (!this.confirmingReset) {
          this.confirmingReset = true;
          break;
        }
        a.cancel();
        a.life.reset();
        this.storyResult = '';
        this.previousLine = '';
        this.server = false;
        if (this.voiced) speechSynthesis.cancel();
        this.show('Story');
        break;
      case 'edit':
        this.editing = value;
        this.field.value = a.life.memories(id).find((m) => m.id === value)?.text ?? '';
        this.field.focus();
        break;
      case 'forget':
        a.life.forget(id, value);
        this.field.value = '';
        this.editing = undefined;
        break;
    }
    this.draw();
  }
  extend(base: PanelContent) {
    return this.xr.content(
      base,
      this.title,
      [...this.actions, ...['Story', 'People', 'Places'].map((tab) => action('tab:' + tab, tab))],
      this.tab !== 'Talk' ? this.previousLine || this.line
        : this.hosted && !this.server && !this.answered ? this.line
        : this.output.textContent || this.line
    );
  }
  press(id: string) {
    return this.xr.press(id, (act) => this.run(act));
  }
  dispose() {
    this.disposed = true;
    this.sending?.abort();
    if (this.voiced) speechSynthesis.cancel();
    this.session.animators.delete(this.frame);
    this.session.living.delete(this.living);
    this.session.nav.locksPointer = this.locked;
    this.poster.dispose();
    this.actors.dispose();
    this.root.removeFromParent();
    this.card.remove();
  }
}
