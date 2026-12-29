import {
  supportsHostedCast,
  HANDOFF_SECONDS,
  residents,
  profiles,
  placeNames,
  type Resident,
  type Place,
} from '@opencompanion/harbour';
import { Group } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import type { Engine, FrameContext } from '../core/Engine';
import type { ViewControl } from '../ui/ViewControl';
import type { PanelContent } from '../xr/panelLayout';
import { QuayPanel } from '../xr/quayPanel';
import { StorySync } from './storySync';
import type { Bookmark, QuayStorage } from './checkpoint';
import { tabGrant } from './memoryLink';
import { isWorkFact, visits } from './villageLife';
import { draftPrompt, draftWarning, jobs, type Scope } from './uncloud';
import { excerpts, followUp, nextQuestion, pastChats, type Excerpt } from './recap';
import { hubConversation, hubQuestions } from './hubConversation';
import { QuayKeyboard } from '../xr/quayKeyboard';
import { hubActions, HubTools } from './hubTools';
import { hubAlternatives } from '../../../assets/story/uncloud';
import { isNotebookQuestion, type VisitorAI, VisitorAIError } from './visitorAI';
import { providerForm } from './providerForm';
import { canPair, pairOllama } from './ollamaPair';
import { Duet, Encounters } from './duets';
import { ResidentVoice } from './voices';
import { personas } from './personas';
import { Residents } from './Residents';
import { partnerPlan, planFor, projects } from './plans';
import { stops, view, type District } from './layout';
import { contactPrint } from './contactPrint';
import { signage } from './signage';
import { Festival, festival, type Lane } from './festival';
import { festivalLights } from './lights';
import { laneHost, laneStops } from './marketLane';
import './harbour.css';

const laneNames: Record<Lane, string> = {
  shed: 'The Blue Oar',
  garden: 'Glass Garden',
  charts: 'Tide & Sound',
  bakery: 'Last Crumb',
};
const lane = (id: string): id is Lane => Object.hasOwn(laneNames, id);
const tabs = ['Story', 'Village', 'People', 'Places', 'Sync'] as const;

type Tab = 'Village' | 'Story' | 'People' | 'Places' | 'Talk' | 'Memory' | 'Invite' | 'Plan' | 'Sync' | 'Uncloud' | 'Provider';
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
  private trail = new Festival();
  private encounters = new Encounters();
  private readonly sync: StorySync;
  private bookmark: Bookmark;
  private syncNote = element('small', '', 'quay-sync-status');
  private duet?: Duet;
  private restoreMap = false;
  private lights = festivalLights(this.root);
  private insideStop = false;
  private confirmed = false;
  private atChapter = -1;
  private entry?: Lane;
  private demo = false;
  private visiting?: Resident;
  private watching?: Resident;
  private onTrail = false;
  private asked = '';
  private laterFrame = false;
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
  private feature = element('div', '', 'quay-feature');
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
  private provider?: VisitorAI;
  private pairing?: AbortController;
  private setup?: HTMLFormElement;
  private scope?: Scope;
  private readonly hub = new HubTools();
  private readonly keyboard = new QuayKeyboard();
  private askingHub = false;
  private invitation?: { invitation: string; lead: string };
  private review?: {
    id: Resident; provider: VisitorAI; ticket: string; question: string; draft: string;
    options: Excerpt[]; index: number; revision: number;
  };
  private reviewNumber = 0;
  private get reviewing() { return !!this.review || this.askingHub || !!this.hub.current; }
  private answered = false;
  private sending?: AbortController;
  private editing?: string;
  private wasNear = false;
  private locked: boolean;
  private actions: Action[] = [];
  private renderedTab?: Tab;
  private disposed = false;
  private lastReply?: { id: Resident; text: string };
  private voiceStatus = element('small', '', 'quay-voice-status');
  private speech = new ResidentVoice(
    message => { this.voiceStatus.textContent = message; },
    (id, text, seconds, track) => this.actors.speak(id, text, seconds, track),
    () => this.actors.stopSpeaking()
  );
  private liveHours = true;
  private storyResult = '';
  private previousLine = '';
  private title = '';
  private line = '';
  private compact = false;
  private immersiveSync = false;
  private confirmingReset = false;
  constructor(
    private session: HomeSession,
    engine: Engine,
    private mode: District,
    private map?: Pick<ViewControl, 'open' | 'fold'>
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
        if (this.tab === 'Story' || this.tab === 'Places' ||
            (this.tab === 'Plan' && this.actors.work?.plan.id === this.selected && this.watching === this.selected))
          this.say(id, text);
      }
    );
    this.bookmark = { district: this.mode, view: 'story', resident: 'rose' };
    let wasStale = false;
    this.sync = new StorySync(
      () => {
        const stale = this.sync.stale;
        const refreshChat = this.tab === 'Talk' && stale !== wasStale;
        wasStale = stale;
        if (stale && (this.server || this.provider || this.setup)) {
          this.server = false;
          this.disconnectProvider();
          this.dismissSetup();
          if (this.sending) this.output.textContent = 'Live AI paused. Open Sync to check your save.';
          this.sending?.abort();
        }
        if (this.tab === 'Sync' || this.tab === 'Memory' || this.tab === 'Uncloud' || this.tab === 'Provider' || refreshChat) this.draw();
        else this.syncStatus();
      },
      store => this.restore(store),
      () => this.bookmark,
    );
    this.syncNote.setAttribute('role', 'status');
    this.head.type = 'button';
    this.head.dataset.act = 'toggle';
    this.head.append(element('span', 'Lantern Quay'), this.time, element('i', '⌃'));
    this.tabs.setAttribute('aria-label', 'Explore Lantern Quay');
    for (const name of tabs) this.tabs.append(button('tab:' + name, name));
    this.field.type = 'text';
    this.field.maxLength = 384;
    this.field.autocomplete = 'off';
    this.field.setAttribute('aria-label', 'Speak or leave a memory');
    this.editor.append(this.field, element('button', 'Send'));
    this.editor.onsubmit = (e) => {
      e.preventDefault();
      const text = this.field.value.trim();
      if (!text || this.sending || this.sync.locked || this.reviewing || this.duet) return;
      this.field.value = '';
      if (this.tab === 'Memory') {
        if (this.editing) this.actors.life.correct(this.selected, this.editing, text);
        else this.actors.life.remember(this.selected, text);
        this.editing = undefined;
        this.output.textContent = '';
        this.draw();
      } else if (this.tab === 'Talk') void this.ask(text, true);
    };
    this.output.setAttribute('aria-live', 'polite');
    this.voiceStatus.setAttribute('role', 'status');
    this.progress.setAttribute('aria-label', 'Rehearsal progress');
    this.body.append(this.tabs, this.heading, this.feature, this.caption, this.progress, this.output, this.voiceStatus, this.editor, this.controls, this.syncNote);
    this.card.setAttribute('aria-label', 'Lantern Quay');
    this.heading.tabIndex = -1;
    this.card.append(this.head, this.body);
    this.card.onclick = (e) => {
      const target = (e.target as Element).closest('button')?.dataset.act;
      if (!target) return;
      this.run(target);
      // Keyboard and assistive activation enter the editor. A tap must not open the phone keyboard.
      if (e.detail === 0 && (target.startsWith('select:') || target === 'tab:Talk' || target === 'tab:Memory'))
        this.field.focus();
    };
    this.card.onkeydown = (e) => {
      // After closing the panel the toggle still has focus. Keep walking.
      if (this.compact && e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') return;
      e.stopPropagation();
      if (e.key === 'Escape') {
        this.collapse(true);
        this.head.focus();
      }
    };
    document.body.append(this.card);
    document.addEventListener('visibilitychange', this.onVisibility);
    const hash = location.hash.slice(1);
    if (hash === 'festival' || hash.startsWith('festival-')) {
      this.tab = 'Village';
      const point = hash.slice('festival-'.length);
      if (lane(point)) this.entry = point;
    }
    if (hash === 'sync' || this.sync.locked) this.tab = 'Sync';
    this.draw();
    session.animators.add(this.frame);
    session.living.add(this.living);
  }
  private mark(view: Bookmark['view'], resident = this.selected) {
    this.bookmark = { district: this.mode, view, resident };
    this.sync.mark(this.bookmark);
  }

  private goToDistrict(district: District) {
    const url = new URL(location.href);
    url.searchParams.set('harbour', district);
    url.hash = '';
    location.assign(url);
  }

  private continueStory() {
    const { view, resident } = this.bookmark;
    this.collapse(false);
    if (view === 'festival') this.beginChapter();
    else if (view === 'workplace') {
      this.selected = resident;
      this.run('workplace');
      this.run('read-last');
    } else {
      this.show('Story');
      this.visit(this.actors.life.story().place);
    }
  }

  // Recall is local, even with hosted AI enabled. Don't add private scene
  // decisions to the dialogue history or make them another resident's news.
  private choicesWith(id: Resident) {
    const workplace = this.encounters.recall(id);
    const broadcast = this.actors.life.memories(id).find(row => row.kind === 'choice');
    return [
      ...(workplace ? [workplace] : []),
      ...this.trail.recall(id),
      ...(broadcast ? [broadcast.text] : []),
    ].join('\n');
  }

  private recall(title: string, text?: string) {
    if (!text || this.sending || this.duet || this.tab !== 'Talk') return;
    this.speech.stop();
    this.actors.stopSpeaking();
    this.lastReply = undefined;
    this.answered = true;
    this.previousLine = title + '\n' + text;
    this.output.textContent = this.previousLine;
    // The button can be far down a phone's scrolling panel. Re-anchor the
    // full recollection, including its heading, below the sticky title.
    this.card.scrollTop = 0;
    this.revealReply();
  }

  private restore(storage?: QuayStorage) {
    if (this.disposed) return;
    this.leaveDuet();
    this.sending?.abort();
    this.sending = undefined;
    this.server = this.voices = this.onTrail = false;
    this.disconnectProvider();
    this.speech.dispose();
    this.storyResult = this.previousLine = '';
    this.selected = 'rose';
    this.visiting = undefined;
    this.atChapter = -1;
    this.actors.resume(storage);
    this.trail = new Festival(storage);
    this.encounters = new Encounters(storage);
    this.bookmark = storage?.snapshot().bookmark ?? { district: this.mode, view: 'story', resident: 'rose' };
    this.show('Sync');
    this.collapse(false);
    if (storage) {
      if (this.bookmark.district !== this.mode && !this.session.immersive && tabGrant()) {
        this.goToDistrict(this.bookmark.district);
        return;
      }
      this.continueStory();
    }
  }

  private syncStatus() {
    const status = this.sync.status;
    this.syncNote.hidden = !status || this.tab === 'Sync' || !!this.duet;
    if (this.syncNote.textContent !== status) this.syncNote.textContent = status;
    const toggle = this.tabs.querySelector<HTMLButtonElement>('[data-act="tab:Sync"]')!;
    toggle.title = status || 'Connect Companion Memory';
    toggle.dataset.state = !status ? 'guest' : status === 'Saved to Memory' ? 'saved' : 'pending';
  }

  private land(id: Lane) {
    const { feet: inside, target } = laneStops[id];
    const feet: [number, number, number] = [inside[0], inside[1], inside[2] - Math.sign(inside[2]) * 0.8];
    void this.session.nav
      .visit(feet, [target[0], target[1] + (innerWidth < innerHeight ? 0.68 : 0.2), target[2]])
      .then((ok) => {
        if (!ok && !this.disposed) this.output.textContent = 'Walk west past the cinema to reach this address.';
      });
  }
  private here() {
    const spot = this.trail.current.stop;
    return lane(spot) ? this.actors.nearFeet(laneStops[spot].feet) : this.actors.near(spot);
  }
  private visitWith(host: Resident, stop: keyof typeof stops | Lane) {
    if (lane(stop)) this.land(stop);
    else this.visit(stop);
    const [x, y, z] = lane(stop) ? laneStops[stop].feet : stops[stop];
    this.actors.guideTo(host, lane(stop) ? laneHost(stop) : [x - 0.83, y, z + 0.96]);
  }
  private beginChapter() {
    const { stop, host } = this.trail.current;
    this.mark('festival', host);
    this.onTrail = true;
    this.show('Village');
    this.visitWith(host, stop);
    this.atChapter = this.trail.next;
    this.actors.speak(host, this.trail.line());
    this.draw();
  }
  arrive() {
    if (this.tab === 'Sync' || this.sync.locked || this.sync.store) return;
    const job = residents.find(id => location.hash === '#uncloud-' + id);
    if (job) {
      this.selected = job;
      this.run('uncloud');
      return;
    }
    const resident = residents.find((id) => location.hash === '#meet-' + id);
    if (resident) {
      this.selected = resident;
      this.run('workplace');
      return;
    }
    if (this.tab === 'Village') {
      if (this.entry) this.land(this.entry);
      else this.beginChapter();
      return;
    }
    const { place } = this.actors.life.story();
    this.visit(place);
    if (innerWidth < 610 || innerHeight < 480) this.collapse(true);
  }
  private living = () => !document.hidden;
  private onVisibility = () => {
    if (document.hidden) {
      this.pauseDuet();
      if (this.voices) this.speech.stop();
    }
  };
  private frame = ({ delta }: FrameContext) => {
    if (document.hidden) return false;
    const active = this.session.view.mode === 'whole' && !this.session.immersive;
    this.root.visible = this.session.view.mode === 'whole';
    this.card.hidden = !active;
    if (!this.session.immersive) this.keyboard.close();
    if (!this.root.visible && this.voices && this.voiceStatus.textContent) this.speech.stop();
    if (!this.root.visible) {
      this.pauseDuet();
      return false;
    }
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
    if ((this.tab === 'Sync' || this.tab === 'Provider') && this.immersiveSync !== this.session.immersive) this.draw();
    if (!this.sync.locked) this.actors.update(delta, !this.sync.stale && this.tab !== 'Sync' && !this.sending);
    if (this.actors.exchange) this.progress.value = this.actors.exchange.seconds / HANDOFF_SECONDS;
    else if (this.actors.work) this.progress.value = this.actors.work.seconds / HANDOFF_SECONDS;
    const story = this.actors.life.story();
    this.poster.tick(
      this.elapsed,
      story.step,
      this.session.hour,
      this.tab === 'Village' && this.trail.done ? this.trail.colour : undefined
    );
    this.lights.tick(this.elapsed, this.trail, this.visiting === 'hugo');
    if (this.tab === 'Village' && this.here() !== this.insideStop) {
      this.draw();
    }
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
    const closeUp = this.tab === 'Village' || this.tab === 'Plan' || this.visiting !== undefined;
    const portrait = innerWidth < innerHeight && place !== 'home' && (place !== 'yard' || closeUp);
    const bench = this.tab === 'Plan' && !portrait && !this.session.immersive;
    void this.session.nav
      .visit(bench ? [x, y, z + 3.02] : portrait ? [x, y, feet[2] + 1.45] : feet, [
        x,
        y + (bench ? 1.09 : portrait && closeUp ? 1.95 : 1.24),
        z + 0.4,
      ])
      .then((ok) => {
        if (!ok) this.output.textContent = 'There is no safe landing here. Try the nearby terrace.';
      });
  }
  private markConversation(id: Resident) {
    const festival = this.onTrail && this.trail.current.host === id && this.atChapter === this.trail.next;
    this.mark(festival ? 'festival' : 'workplace', id);
  }
  private select(id: Resident) {
    if (this.sync.locked) return;
    this.selected = id;
    this.markConversation(id);
    this.show('Talk');
    this.collapse(false);
    const a = this.actors;
    this.say(
      id,
      this.onTrail && this.trail.current.host === id && this.atChapter === this.trail.next
        ? this.trail.line()
        : a.life.greet(id, a.hour, a.people.get(id)?.place)
    );
  }
  private endReview() {
    this.hub.cancel();
    this.review = this.invitation = undefined;
    this.askingHub = false;
    this.keyboard.close();
  }
  private show(tab: Tab) {
    this.endReview();
    this.watching = undefined;
    this.sync.cancelPrompt();
    this.dismissSetup();
    this.scope = undefined;
    this.leaveDuet();
    if (this.voices) this.speech.stop();
    this.lastReply = undefined;
    this.sending?.abort();
    this.sending = undefined;
    this.editing = undefined;
    this.field.value = '';
    this.confirmingReset = false;
    this.answered = false;
    this.asked = '';
    const stays =
      (tab === 'Talk' || tab === 'Uncloud' || tab === 'Provider') &&
      (this.visiting === this.selected ||
        (this.tab === 'Village' && this.trail.current.host === this.selected && this.atChapter === this.trail.next));
    if (!stays) this.visiting = undefined;
    if (tab !== 'Village' && !stays) {
      this.actors.guideTo();
      this.atChapter = -1;
    }
    this.confirmed = false;
    this.demo = false;
    this.lights.preview(undefined);
    if (tab === 'Village' && location.hash !== '#festival') history.replaceState(null, '', '#festival');
    if (this.visiting) history.replaceState(null, '', (tab === 'Uncloud' ? '#uncloud-' : '#meet-') + this.visiting);
    if (
      tab !== 'Village' &&
      !this.visiting &&
      (location.hash.startsWith('#festival') || location.hash.startsWith('#meet-') || location.hash.startsWith('#uncloud-'))
    )
      history.replaceState(null, '', location.pathname + location.search);
    this.tab = tab;
    this.card.scrollTop = 0;
    this.output.textContent = '';
    this.previousLine = '';
    this.actors.talk = tab === 'Talk' || tab === 'Uncloud' ? this.selected : undefined;
    this.draw();
  }
  private collapse(value: boolean) {
    this.compact = value;
    this.body.hidden = value;
    this.head.querySelector('span')!.textContent = value
      ? this.tab === 'Story'
        ? 'Open story'
        : this.tab
      : 'Lantern Quay';
    this.head.setAttribute('aria-expanded', String(!value));
    this.card.classList.toggle('compact', value);
    if (value) {
      if (this.reviewing || this.keyboard.active) {
        this.endReview();
        this.draw();
      }
      this.pauseDuet();
      if (this.voices) this.speech.stop();
      this.field.blur();
      this.confirmingReset = false;
    }
  }
  private pauseDuet() {
    if (!this.duet) return;
    this.duet.stop();
    this.actors.stopSpeaking();
  }
  private leaveDuet() {
    if (!this.duet) return;
    this.pauseDuet();
    this.duet = undefined;
    this.actors.partner();
    if (this.restoreMap && this.map && !this.map.open && innerWidth >= 768 && innerHeight >= 501)
      this.map.fold(true);
    this.restoreMap = false;
  }
  private playLine() {
    const scene = this.duet;
    if (!scene) return;
    const id = scene.speaker, words = scene.words;
    this.previousLine = profiles[id].name + ' · ' + words;
    this.output.textContent = this.previousLine;
    this.card.scrollTop = 0;
    this.actors.speak(id, words, scene.activity.length * 0.04, scene.activity);
    scene.play(
      seconds => this.actors.speak(id, words, seconds, scene.activity),
      () => {
        this.actors.stopSpeaking();
        if (scene.next()) {
          this.playLine();
          this.draw();
        }
      },
      () => this.output.append(' · Audio unavailable')
    );
  }
  private say(id: Resident, text: string, source = '') {
    this.answered = !!source;
    this.lastReply = { id, text };
    if (this.voices && !document.hidden) void this.speech.speak(id, text);
    else this.actors.speak(id, text);
    this.previousLine = profiles[id].name + ' · ' + text;
    this.output.textContent =
      (source && this.asked ? 'You · ' + this.asked + '\n' : '') +
      this.previousLine +
      (source ? '  ·  ' + source : '');
  }
  private clearReply() {
    this.asked = '';
    this.speech.stop();
    this.actors.stopSpeaking();
    this.lastReply = undefined;
    this.previousLine = '';
    this.output.textContent = '';
    this.answered = false;
    this.card.scrollTop = 0;
  }
  private askHub(text: string) {
    const offer = hubConversation(this.selected, text);
    if (!offer) return false;
    this.clearReply();
    if ('answer' in offer) {
      this.asked = text;
      this.say(this.selected, offer.answer, 'On device');
    } else {
      this.invitation = offer;
      this.hub.request(this.selected, offer.tool);
      if (this.voices && !document.hidden) void this.speech.speak(this.selected, offer.invitation);
      else this.actors.speak(this.selected, offer.invitation);
    }
    this.draw();
    return true;
  }
  private reviewChat(draft: string) {
    const id = this.selected, provider = this.provider, life = this.actors.life;
    if (!provider || this.tab !== 'Talk' || this.reviewing || this.duet || this.sending ||
        this.sync.stale || this.sync.locked) return;
    const question = draft || nextQuestion[id];
    this.clearReply();
    if (isNotebookQuestion(question) || isWorkFact(id, question)) {
      this.field.value = draft;
      this.output.textContent = 'This question stays in the village. Choose Send to ask it here.';
    } else if (this.askHub(question)) {
      this.field.value = '';
      return;
    } else {
      const options = excerpts(life, id, this.trail.recall(id), question);
      if (options.length) {
        this.field.value = '';
        this.review = { id, question, draft, provider, options, index: 0,
          ticket: String(++this.reviewNumber), revision: life.revision };
      } else {
        this.field.value = draft;
        this.output.textContent = 'No excerpt fits. Try a shorter question or start a new conversation.';
      }
    }
    this.draw();
  }
  private async ask(text: string, typed = false) {
    if (this.sending || this.sync.locked || this.reviewing || this.duet || this.tab !== 'Talk') return;
    if (typed && !isNotebookQuestion(text) && !isWorkFact(this.selected, text)) {
      if (this.askHub(text)) return;
      if (this.provider && followUp(text) && this.hasRecap()) return this.reviewChat(text);
    }
    if (this.provider && !isNotebookQuestion(text) && !isWorkFact(this.selected, text)) return this.askProvider(text, false, typed);
    if (this.voices) this.speech.stop();
    this.lastReply = undefined;
    const id = this.selected,
      a = this.actors,
      controller = (this.sending = new AbortController());
    this.asked = text;
    this.answered = false;
    this.card.scrollTop = 0;
    this.output.textContent = profiles[id].name + ' is listening…';
    this.draw();
    try {
      const stop =
        this.visiting === id
          ? visits[id].stop
          : this.onTrail && this.trail.current.host === id && this.atChapter === this.trail.next
            ? this.trail.current.stop
            : undefined;
      const venue = stop ? (lane(stop) ? laneNames[stop] : names[stop]) : undefined;
      const reply = await a.life.chat(
        id,
        text,
        {
          hour: a.hour,
          place: stop ? (lane(stop) ? 'market' : stop) : a.people.get(id)?.place,
          signal: controller.signal,
          hosted: this.hosted && this.server && !this.sync.stale,
          endpoint: this.server && !this.hosted ? '/api/harbour/chat' : undefined,
        },
        this.onTrail ? this.trail : undefined,
        venue
      );
      if (!controller.signal.aborted) {
        a.life.connectWith(id);
        this.markConversation(id);
        this.say(
          id,
          reply.text,
          {
            local: this.hosted && this.server && !isWorkFact(id, text) ? 'Live AI unavailable · Written reply' : 'Written reply',
            browser: 'On-device AI',
            server: 'Local AI',
            hosted: 'Live AI',
          }[reply.source]
        );
      }
    } catch {
      if (!controller.signal.aborted) this.output.textContent = 'The conversation ended. Please try again.';
    } finally {
      if (this.sending === controller) {
        this.sending = undefined;
        this.draw();
        this.revealReply();
      }
    }
  }
  private disconnectProvider() {
    this.review = undefined;
    this.keyboard.close();
    this.provider?.disconnect?.();
    this.provider = undefined;
  }
  private async pairLocal() {
    if (!this.setup || this.pairing || this.sync.locked || this.sync.stale || this.session.immersive || !canPair()) return;
    const attempt = this.pairing = new AbortController();
    this.output.textContent = 'Waiting for your local Ollama window…';
    try {
      const provider = await pairOllama(attempt.signal, () => {
        if (this.provider !== provider) return;
        this.disconnectProvider();
        this.output.textContent = 'Ollama disconnected. Open a district from the local window to pair again.';
        this.draw();
      });
      if (attempt.signal.aborted || this.tab !== 'Provider' || this.sync.locked || this.sync.stale || this.session.immersive) {
        provider.disconnect?.();
        return;
      }
      this.server = false;
      this.provider = provider;
      this.show('Talk');
      this.heading.focus();
    } catch {
      if (!attempt.signal.aborted) this.output.textContent = 'Open a district from the local Ollama window first.';
    } finally {
      if (this.pairing === attempt) this.pairing = undefined;
    }
  }
  private dismissSetup() {
    this.pairing?.abort();
    this.pairing = undefined;
    this.setup?.reset();
    this.setup?.remove();
    this.setup = undefined;
  }
  // Only an explicit button can send a sample brief. A sample response stays
  // in this panel, while an ordinary conversation follows normal story sync.
  private async askProvider(text: string, sample: boolean, typed = false, excerpt?: string) {
    const provider = this.provider;
    if (!provider || this.sync.locked || this.sync.stale || this.sending) return;
    const id = this.selected, life = this.actors.life, revision = life.revision;
    const controller = this.sending = new AbortController();
    if (this.voices) this.speech.stop();
    this.lastReply = undefined;
    this.answered = false;
    this.asked = text;
    this.previousLine = '';
    this.output.textContent = profiles[id].name + ' is listening…';
    this.card.scrollTop = 0;
    this.draw();
    try {
      const reply = sample ? await provider.draft(id, text, controller.signal) : await provider.ask(id, text, controller.signal, excerpt);
      if (controller.signal.aborted || this.provider !== provider || this.sync.stale) return;
      if (life !== this.actors.life || life.revision !== revision) {
        this.output.textContent = 'The story changed. Ask again to continue.';
        return;
      }
      if (sample) {
        const warning = draftWarning(id, text, reply);
        if (warning) {
          this.output.textContent = warning;
          return;
        }
        this.output.textContent = 'AI draft · ' + provider.label + '\nCheck the facts against your example.\n' + reply;
        this.actors.speak(id, reply);
      } else {
        life.recordTurn(id, text, reply);
        life.connectWith(id);
        this.markConversation(id);
        this.say(id, reply, provider.label + (excerpt ? ' · Memory used once' : ''));
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        this.output.textContent = error instanceof VisitorAIError ? error.message : 'Could not reach your AI. Check the server and allowed origins.';
        if (typed && this.provider === provider && !this.field.value && this.tab === 'Talk' &&
            this.selected === id && !this.sync.stale) this.field.value = text;
      }
    } finally {
      if (this.sending === controller) {
        this.sending = undefined;
        this.draw();
        this.revealReply();
      }
    }
  }
  // Scroll only the conversation. On short screens a sticky composer can
  // cover the reply, and a long question can fill the entire reading area.
  private revealReply() {
    if (this.disposed || this.compact || this.tab !== 'Talk' || this.duet) return;
    const text = this.output.firstChild;
    if (!(text instanceof Text)) return;
    const reply = document.createRange();
    reply.selectNodeContents(text);
    if (this.answered) reply.setStart(text, Math.max(0, text.data.lastIndexOf(this.previousLine)));
    const bounds = reply.getBoundingClientRect();
    const top = this.head.getBoundingClientRect().bottom + 8;
    const bottom = Math.min(this.card.getBoundingClientRect().bottom, this.editor.getBoundingClientRect().top) - 8;
    // Leave as much of the question in view as possible. For long replies,
    // start with the speaker's name, keeping keyboard focus where it was.
    if (bounds.bottom > bottom || bounds.top < top)
      this.card.scrollTop += Math.min(bounds.top - top, Math.max(0, bounds.bottom - bottom));
  }
  private hasRecap() {
    return this.trail.recall(this.selected).length > 0 ||
      pastChats(this.actors.life, this.selected).length > 0;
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
    if (a.missing.length && !this.sync.locked) add('retry', 'Retry loading ' + a.missing.map((id) => profiles[id].name).join(', '));
    if (this.tab !== 'Sync') this.sync.address.hidden = true;
    if (this.tab === 'Sync') {
      title = 'Companion Memory';
      this.immersiveSync = this.session.immersive;
      line = this.sync.menu(add, this.immersiveSync);
      if (!this.sync.locked) add('resume-view', this.sync.store ? 'Back to the story' : 'Back to guest story');
    } else if (this.tab === 'Provider') {
      title = 'Choose my AI';
      this.immersiveSync = this.session.immersive;
      if (this.immersiveSync || this.sync.stale) {
        this.dismissSetup();
        line = this.sync.stale ? 'Check your save in Sync first.' : 'Set up your model in the browser before entering XR.';
      } else {
        line = 'Use a model on this device or a trusted gateway for all six neighbours. Allow this site on your server.\n' +
          'Your AI receives your question and a public character profile. You can review and share one chat or festival choice per turn. Notes stay out. Your provider may keep requests or charge for them.\n' +
          'Chat saves to your story, including Memory if connected. Later, hosted AI can see recent chat. Reload to clear these settings.';
        if (canPair()) {
          line += '\nIf you launched this tab from the local Ollama window, pair below instead of filling in the form.';
          add('pair-ollama', 'Pair local Ollama');
        }
        if (!this.setup) {
          this.setup = providerForm(provider => {
            if (this.tab !== 'Provider' || this.sync.locked || this.sync.stale || this.session.immersive) return;
            this.server = false;
            this.provider = provider;
            this.show('Talk');
            this.heading.focus();
          });
          this.controls.before(this.setup);
        }
      }
      add('tab:Talk', 'Back to chat');
    } else if (this.tab === 'Talk' && this.review) {
      const { provider, question, options, index, ticket } = this.review;
      const excerpt = options[index];
      title = 'Continue with ' + person.name;
      line = person.name + ' · Can I use this in my reply?\nTo ' + provider.model + ' at ' + new URL(provider.endpoint).host + ' · one turn with the public profile' +
        '\n\nYour question\n' + question + '\n\n' +
        (this.sync.store ? 'Companion Memory' : 'Guest story') + ' · ' + excerpt.title + '\n' + excerpt.text +
        '\n\nThe provider may keep this. Your question and reply save to your story.';
      add('recap-send:' + ticket, 'Send once');
      add('recap-cancel', 'Cancel');
      add('recap-skip', 'Ask without Memory');
      if (options.length > 1) add('recap-next', 'Change excerpt · ' + (index + 1) + '/' + options.length);
    } else if (this.tab === 'Talk' && this.askingHub) {
      title = 'Ask ' + person.name + ' about ' + jobs[this.selected].app;
      line = 'Pick a question. ' + person.name + ' will ask before looking anything up.';
      hubQuestions(this.selected).forEach((item, i) => add('hub-question:' + i, item.label));
      add('hub-close', 'Back to chat');
    } else if ((this.tab === 'Uncloud' || this.tab === 'Talk') && this.hub.current) {
      const request = this.hub.current;
      const job = jobs[request.resident];
      title = request.action.title;
      if (request.phase === 'confirm') {
        const target = request.action.tool === 'alternatives' ? job.service + ' alongside ' + job.app : job.app;
        line = (this.invitation ? person.name + ' · ' + this.invitation.invitation :
          'Let ' + person.name + ' ' + request.action.ask + ' ' + target + '?') +
          '\n\nOne lookup in the public Hub snapshot on Homes. No account, private files, chat or AI model involved.';
        add('hub-allow:' + request.ticket, 'Allow once');
        add('hub-close', 'Deny');
      } else if (request.phase === 'reading') {
        line = 'Reading the Hub snapshot…';
        add('hub-close', 'Cancel');
      } else {
        line = request.phase === 'done' ?
          (this.invitation ? person.name + ' · ' + this.invitation.lead + '\n\n' : '') + request.result.summary :
          'Couldn’t read this snapshot. Go back to ask again.';
        add('hub-close', this.invitation ? 'Back to chat' : 'Back to the example');
        if (this.invitation && request.phase === 'done') add('hub-menu', 'Ask another question');
      }
    } else if (this.tab === 'Uncloud') {
      const job = jobs[this.selected];
      title = job.task;
      line = person.name + ' · ' + job.app + ' for this job\nCompare with ' + job.service + '\n\n';
      if (this.scope === undefined) {
        line += '“' + job.request + '”\n\nFictional example · Pick what the agent can read.';
        job.views.forEach((view, index) => add('scope:' + index, view.label));
      } else {
        const view = job.views[this.scope];
        line += 'Agent sees\n' + view.input + '\n\nKept out\n' + job.withheld +
          '\n\nSample draft\n“' + view.draft + '”';
        if (this.provider && !this.sync.stale) {
          line += '\n\nTo ' + new URL(this.provider.endpoint).host + ' with the public name and role if you choose to send\n' +
            draftPrompt(this.selected, this.scope);
          if (!this.sending) add('draft', 'Send example to my AI');
        }
        if (!this.sending) add('scope:' + (1 - this.scope), job.views[this.scope === 0 ? 1 : 0].label);
        add('uncloud', 'Start over');
      }
      if (!this.sending) {
        for (const item of hubActions) add('hub:' + item.tool, item.label);
      }
      add('tab:Talk', 'Talk to ' + person.name);
      if (!this.provider && !this.sync.stale) add('tab:Provider', 'Choose my AI');
    } else if (this.tab === 'Story') {
      title = story.title;
      line = story.choices.length
        ? story.step +
          1 +
          ' / 5  ·  ' +
          names[story.place] +
          '\n' +
          profiles[story.host].name +
          '  “' +
          story.line +
          '”'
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
    } else if (this.tab === 'Village') {
      // The eyes settle on the frame after a cut. Cache the distance used
      // by this render, including when restarting at the previous address.
      this.insideStop = this.here();
      const trail = this.trail,
        stage = trail.current,
        where = lane(stage.stop) ? laneNames[stage.stop] : names[stage.stop];
      title = trail.done ? 'The ferry answers' : stage.name;
      line =
        (trail.done ? 'Festival complete' : trail.next + 1 + ' / ' + festival.length + '  ·  ' + where) +
        '\n' +
        profiles[stage.host].name +
        '  “' +
        trail.line() +
        '”';
      if (a.exchange) {
        line = 'Finish the rehearsal or leave it to join the festival.';
        add('tab:Story', 'Return to rehearsal');
      } else if (this.demo) {
        add('demo', 'Return to the story');
      } else if (trail.done) {
        if (trail.choices[7] === 0) add('postcard', 'Copy a festival invitation');
        add('fresh', this.confirmed ? 'Confirm new festival' : 'Play another festival');
      } else if (this.atChapter !== trail.next || !this.insideStop) add('chapter', 'Go to ' + where);
      else stage.choices.forEach((text, i) => add('festival:' + trail.next + '-' + i, text));
      if (!a.exchange) {
        if (!this.demo) {
          add('demo', 'Try ' + stage.product);
          add('uncloud', 'Try ' + jobs[stage.host].app + ' with ' + profiles[stage.host].name);
          if (this.atChapter === trail.next && this.insideStop)
            add('select:' + stage.host, 'Talk to ' + profiles[stage.host].name);
        }
        if (this.demo) {
          const examples = [
            'Build a festival kit. Choose one job to start with.',
            'Switch frames. Watch the hook on the left and the brass case.',
            'Look up this story’s notes. Only your festival decisions are saved here.',
            'Preview a lantern colour, then choose the one Hugo should use in the story.',
            'Visit the chart table, then compare the path with the view from the pier.',
            'Read the decision Nell kept from the market and choose a detail to carry forward.',
            'Meet Liv. Ask for news or invite another neighbour into the conversation.',
            'Check the festival notes or use the village guide to walk through a family home.',
          ];
          line = 'Fictional demonstration  ·  ' + stage.product + '\n' + examples[trail.done ? 7 : trail.next];
          if (trail.next === 0) {
            add('product:scan', 'Compare visits');
            add('product:memory', 'Recall a decision');
          }
          if (trail.next === 1) {
            add('frame:0', 'Earlier frame');
            add('frame:1', 'Later frame');
          }
          if (trail.next === 2 || trail.next === 5 || trail.done) add('recall', 'Recall festival notes');
          if (trail.next === 3) {
            add('tint:0', 'Preview amber');
            add('tint:1', 'Preview sea green');
          }
          if (trail.next === 4) {
            add('pier', 'Go to the pier');
            add('chapter', 'Return to chart table');
          }
          if (trail.next === 6) add('select:liv', 'Talk with Liv');
        }
      }
    } else if (this.tab === 'Places') {
      title = this.mode === 'city' ? 'Port district' : 'Fishing village';
      line = 'Walk with the stick or WASD. Drag to look. Tap the ground to walk or a resident to talk.';
      for (const p of Object.keys(stops) as Place[]) add('go:' + p, names[p]);
      for (const [point, name] of Object.entries(laneNames)) add('lane:' + point, name);
      add('pier', 'Fishing pier');
      add('inside', 'Living room');
      add('time', 'Advance 4 hours');
      add('clock', this.liveHours ? 'Pause clock' : 'Run clock');
      add('switch', this.mode === 'village' ? 'Visit the port district' : 'Visit the village');
    } else if (this.tab === 'Plan') {
      const id = this.selected, project = planFor(a.life, id);
      const work = a.work?.plan.id === id ? a.work : undefined;
      title = person.name + ' & ' + profiles[project.partner].name;
      line = project.title + ' · ' + names[project.place] +
        '\nWork together · ' + project.count + ' / 3\n' + project.bond;
      if (this.watching === id && work) {
        const phase = work.phase;
        line += phase === 'Meeting' ? '\nOn the way to the bench' :
          '\nAt work · ' + (phase === 'lift' ? 'Lifting the ' + project.prop : phases[phase]);
        add('leave-plan', 'Leave plan');
      } else {
        if (this.watching === id) {
          this.watching = undefined;
          this.output.textContent = this.previousLine = '';
        }
        const last = project.steps[project.count - 1]?.[2];
        const result = a.result?.id === id ? a.result.line : last;
        if (result) line += '\n' + result;
        if (!project.done) line += '\n“' + project.step[0] + '”';
        if (a.exchange) add('tab:Story', 'Return to rehearsal');
        else if (this.sync.stale) add('tab:Sync', 'Check your save to continue');
        else add('watch-plan', work ? 'Join them at the bench' : project.done ? 'Watch again' : 'Watch them work');
      }
      add('select:' + id, 'Talk to ' + person.name);
      add('select:' + project.partner, 'Talk to ' + profiles[project.partner].name);
    } else if (this.tab === 'People' || this.tab === 'Invite') {
      title = this.tab === 'People' ? 'Neighbours' : 'Who should join ' + person.name + '?';
      line =
        this.tab === 'People'
          ? (a.work ? profiles[a.work.plan.id].name + ' & ' + profiles[a.work.plan.partner].name +
            ' · ' + a.work.plan.title : 'Choose a neighbour to see their plans.') +
            '\n' + this.encounters.count + ' / 6 workplace stories heard.'
          : 'They’ll walk here from their current stop.';
      for (const id of residents) {
        if (this.tab === 'Invite' && this.selected === id) continue;
        const p = a.people.get(id)!;
        add((this.tab === 'Invite' ? 'invite:' : 'select:') + id, profiles[id].name + '  ·  ' + names[p.place]);
      }
    } else if (this.duet) {
      const scene = this.duet, guest = profiles[scene.pair.confidant].name;
      title = person.name + ' & ' + guest;
      if (scene.stage === 'aside') {
        line = scene.pair.motive;
        add('duet-next', 'Hear ' + guest);
      } else if (scene.stage === 'reply') {
        line = 'What would you do?';
        scene.pair.choices.forEach((choice, i) => add('duet-choice:' + i, choice));
      } else {
        line = scene.pair.choices[scene.stage] + ' · ' +
          (this.sync.store ? this.sync.status : this.encounters.saved ? 'Saved in this browser' : 'This visit only');
        add('duet-visit', 'Visit ' + guest);
      }
      add('duet-end', 'Back to ' + person.name);
      add('duet-sound', scene.muted ? 'Play audio' : 'Mute audio');
      add('duet-repeat', 'Repeat line');
    } else if (this.tab === 'Talk') {
      const p = a.people.get(this.selected)!;
      title = person.name + '  ·  ' + personas[this.selected].role;
      line = p.walk
        ? 'Walking to ' + placeNames[p.place] + '.'
        : (p.place === a.life.routine(this.selected, a.hour).place
            ? a.life.routine(this.selected, a.hour).activity + ' at '
            : 'At ') +
          placeNames[p.place] +
          '.';
      const visit = visits[this.selected];
      if (this.visiting === this.selected) {
        const last = this.encounters.last(this.selected);
        line = 'With you at ' + visit.name + '.' + (last ? '\nLast time · ' + last : '');
        if (!a.exchange && !this.sending)
          add('duet', 'Hear ' + person.name + ' & ' + profiles[personas[this.selected].confidant].name);
      }
      else if (this.onTrail && this.trail.current.host === this.selected && this.atChapter === this.trail.next)
        line = this.trail.current.name + ' · Last Ferry festival';
      if (!a.exchange && !this.sending) add('uncloud', 'Try ' + jobs[this.selected].app + ' with ' + person.name);
      if (this.sync.stale) {
        line += '\nLive AI is paused. Open Sync to check your save.';
      } else if (this.provider) {
        line += '\n' + this.provider.label + ' · ' + this.provider.model + ' at ' + new URL(this.provider.endpoint).host +
          '\nOnly this question and a public profile unless you approve an excerpt. Chat saves to your story.';
        if (!this.sending && this.hasRecap()) list.unshift(action('recap', 'Continue with Memory'));
        add('provider-off', 'Disconnect my AI');
      } else if (this.hosted) {
        line +=
          '\n' +
          (this.server
            ? 'Live AI is on for this visit. Your question includes this resident’s notes, recent chat and story context.'
            : 'Live AI sends your question, this resident’s notes, recent chat and story context to OpenCompanion when you ask.');
        add('server', this.server ? 'Disconnect live AI' : 'Use live AI');
      }
      if (!this.provider && !this.sync.stale) add('tab:Provider', 'Choose my AI');
      if (!this.sending) {
        add('hub-menu', 'Ask about ' + jobs[this.selected].app);
        add('work-question', visit.ask);
        if (!a.exchange) {
          add('plan', projects[this.selected].title);
          const joint = partnerPlan(a.life, this.selected);
          if (joint?.count) add('partner-plan', 'With ' + profiles[joint.id].name + ' · ' + joint.bond);
        }
        if (a.life.memories(this.selected).some(row => row.kind === 'conversation')) add('read-last', 'Read last chat');
        if (this.choicesWith(this.selected)) add('recall-choices', 'What did we decide?');
        add('clue', 'Ask for a clue');
      }
      add('voice', this.voices ? 'Mute voice' : 'Play voice · 70 MB');
      if (this.visiting === 'hugo') {
        add('tint:0', 'Preview amber');
        add('tint:1', 'Preview sea green');
      }
      if (this.visiting === 'rose') {
        add('frame:0', 'Earlier frame');
        add('frame:1', 'Later frame');
      }
      if (!a.exchange && this.visiting !== this.selected) add('workplace', 'Visit ' + visit.name);
      if (!a.exchange) {
        add('festival-news', 'Ask about the festival');
        add('chapter', this.trail.next || this.onTrail ? 'Rejoin the festival' : 'Start the festival');
      }
      add('find', 'Find ' + person.name);
      add('news', 'Ask for news');
      add('plans', 'Ask about plans');
      if (!a.exchange) add('tab:Invite', 'Invite a neighbour');
      add('tab:Memory', 'Memories');
      if (!this.provider && !this.sync.stale && !this.hosted && import.meta.env.VITE_QUAY_AI === 'yes') {
        line +=
          '\n' +
          (this.server
            ? 'AI uses this resident’s memories on this computer.'
            : 'Local AI can use this chat and this resident’s memories on this computer.');
        add('server', this.server ? 'Disconnect local AI' : 'Use local AI');
      }
    } else {
      title = person.name + '’s memories';
      line = a.life.relationship(this.selected) + '\n' +
        (this.sync.store ? this.sync.status + '. ' : 'Notes are stored in this browser. ') +
        'Hosted AI can see recent notes when enabled. Your own provider gets no saved notes. Editing or forgetting a note clears this resident’s chat history.';
      add('tab:Talk', 'Back to chat');
      if (this.encounters.last(this.selected)) add('duet-forget', 'Forget this choice');
      add('tab:Sync', this.sync.store ? 'Manage sync' : 'Sync across devices');
      if (!this.sync.store) add('reset', this.confirmingReset ? 'Confirm clearing both districts' : 'Clear all harbour history');
      if (this.confirmingReset)
        line = 'This removes every resident’s memories and your story progress in both districts on this browser.';
    }
    if (!this.encounters.saved && (this.tab === 'Memory' || this.tab === 'People'))
      line += '\nBrowser storage unavailable. Changes to workplace choices may be lost on reload.';
    if (a.life.temporary && (this.tab === 'Memory' || this.tab === 'Talk'))
      line += '\nStorage unavailable. Note changes or deletions may not survive a reload.';
    if (this.sync.address.hidden) this.sync.address.remove();
    else if (!this.sync.address.isConnected) this.controls.before(this.sync.address);
    this.syncStatus();
    this.title = title;
    if (this.reviewing && this.line !== line) this.caption.setAttribute('aria-live', 'polite');
    if (!this.reviewing) this.caption.removeAttribute('aria-live');
    this.line = line;
    // Loading an avatar or advancing a handoff refreshes the caption. Keep
    // the actual touch targets attached between pointer down and release.
    const roster = this.tab === 'People' || this.tab === 'Invite';
    const retain = (roster || this.tab === 'Plan') && this.renderedTab === this.tab &&
      this.actions.length === list.length &&
      list.every(({ id, label }, i) => this.actions[i].id === id && this.actions[i].label === label);
    this.renderedTab = this.tab;
    this.actions = list;
    this.time.textContent = clock(a.hour);
    this.heading.textContent = title;
    this.caption.textContent = line;
    this.caption.classList.toggle('quay-brief', this.tab === 'Uncloud' || this.reviewing);
    this.card.classList.toggle('quay-confirm', this.reviewing);
    this.card.classList.toggle('quay-review', !!this.review);
    if (this.review) {
      this.caption.replaceChildren();
      for (const block of line.split('\n\n')) {
        const [label, ...value] = block.split('\n');
        if (value.length) this.caption.append(element('strong', label), element('span', value.join('\n')));
        else this.caption.append(element('small', label));
      }
    }
    if (this.tab === 'Uncloud' && this.scope !== undefined && !this.hub.current) {
      // Give the same script that XR reads aloud visible section labels.
      this.caption.replaceChildren();
      for (const block of line.split('\n\n')) {
        const [label, ...value] = block.split('\n');
        this.caption.append(element('strong', label), element('span', value.join('\n')));
      }
    }

    this.card.classList.toggle('conversation', this.tab === 'Talk');
    this.card.classList.toggle('quay-duet', !!this.duet);
    this.card.classList.toggle('festival', this.tab === 'Village');
    this.card.classList.toggle('rehearsing', !!a.exchange && !a.completed && this.tab === 'Story');
    const watching = this.tab === 'Plan' && this.watching === this.selected && a.work?.plan.id === this.selected;
    this.progress.hidden = !watching && (!a.exchange || a.completed || this.tab !== 'Story' || !a.near(story.place));
    this.progress.setAttribute('aria-label', watching ? 'Work progress' : 'Rehearsal progress');
    this.editor.hidden = this.reviewing || !!this.duet || (this.tab !== 'Talk' && this.tab !== 'Memory');
    this.field.placeholder = this.tab === 'Memory' ? 'Leave a private note' : 'Talk to ' + person.name + '…';
    this.editor.querySelector('button')!.textContent = this.tab === 'Memory' ? 'Save' : 'Send';
    this.editor.querySelector('button')!.disabled = !!this.sending;
    for (const n of this.tabs.querySelectorAll('button')) {
      n.disabled = this.sync.locked;
      n.setAttribute(
        'aria-pressed',
        String(
          n.textContent === this.tab ||
            (n.textContent === 'People' && ['Talk', 'Invite', 'Memory', 'Plan', 'Uncloud', 'Provider'].includes(this.tab))
        )
      );
    }
    const focused = this.card.querySelector<HTMLButtonElement>('.quay-actions button:focus-visible, .quay-feature button:focus-visible')?.dataset.act;
    if (!retain) {
      this.feature.replaceChildren();
      this.controls.replaceChildren(...list.filter(({id}) => id !== 'duet').map(({ id, label }) => button(id, label)));
      const listen = list.find(item => item.id === 'duet');
      if (listen) this.feature.append(button(listen.id, listen.label));
    }
    if (this.tab === 'Plan') {
      const pair = element('span', '', 'quay-pair');
      for (const id of [this.selected, personas[this.selected].confidant]) {
        const photo = element('img', '', 'quay-face');
        photo.src = './quay/' + id + '.webp';
        photo.alt = '';
        pair.append(photo);
      }
      this.heading.prepend(pair);
    }
    if (this.tab === 'Talk' || this.tab === 'Uncloud') {
      const photo = element('img', '', 'quay-face');
      photo.src = './quay/' + (this.duet?.speaker ?? this.selected) + '.webp';
      photo.alt = '';
      this.heading.prepend(photo);
    }
    if (roster && !retain) {
      for (const id of residents) {
        const choose = this.controls.querySelector('button[data-act$=":' + id + '"]');
        if (!choose) continue;
        const photo = element('img', '', 'quay-face');
        photo.src = './quay/' + id + '.webp';
        photo.alt = '';
        choose.prepend(photo);
        choose.append(element('small', personas[id].role));
      }
    }
    if (this.tab === 'Talk') {
      for (const el of this.controls.querySelectorAll<HTMLButtonElement>('button[data-act]')) {
        if (['news', 'plans', 'clue', 'work-question'].includes(el.dataset.act ?? '')) el.disabled = !!this.sending;
        if (el.dataset.act === 'voice') el.setAttribute('aria-pressed', String(this.voices));
        if (el.dataset.act === 'server') el.setAttribute('aria-pressed', String(this.server));
      }
    }
    const compareFilm = this.tab === 'Village' && this.demo && this.trail.next === 1 && !a.exchange;
    if (compareFilm || (!this.duet && !this.reviewing && this.tab === 'Talk' && this.visiting === 'rose')) {
      const print = contactPrint(this.laterFrame);
      const earlier = this.controls.querySelector('[data-act="frame:0"]')!;
      const later = this.controls.querySelector('[data-act="frame:1"]')!;
      earlier.setAttribute('aria-pressed', String(!this.laterFrame));
      later.setAttribute('aria-pressed', String(this.laterFrame));
      if (compareFilm) this.controls.prepend(print, earlier, later);
      else earlier.before(print);
    }
    if (this.tab === 'Village') {
      const stage = this.trail.current;
      const note = element(
        'small',
        this.sync.store ? this.sync.status : this.trail.saved ? 'Local story · Choices stay in this browser' : 'Temporary story · Storage unavailable'
      );
      const links = element('div', '', 'quay-links');
      const outside = (href: string, label: string) => {
        const link = element('a', label + ' ↗');
        link.href = href;
        link.rel = 'noopener noreferrer';
        link.target = '_blank';
        links.append(link);
      };
      outside(stage.url, stage.product);
      outside('./village', 'Village guide');
      if (this.demo && stage.url !== 'https://ci.computer/hub')
        outside('https://ci.computer/hub', 'Explore Companion Hub');
      if (this.trail.done && this.trail.choices[7] === 0) {
        const save = element('a', 'Save illustrated postcard');
        save.href = './lantern-quay.jpg';
        save.download = 'Lantern-Quay.jpg';
        links.append(save);
      }
      this.controls.append(links);
      if (!this.sync.store) this.controls.append(note);
    }
    if (this.tab === 'Talk' && !this.reviewing && this.visiting === this.selected) {
      const visit = visits[this.selected];
      const links = element('div', '', 'quay-links');
      const link = element(
        'a',
        'Explore ' + (visit.product === 'OpenCompanion' ? '' : 'Companion ') + visit.product + ' ↗'
      );
      link.href = visit.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      links.append(link);
      this.controls.append(links);
    }
    if ((this.tab === 'Uncloud' && !this.hub.current) || this.hub.current?.phase === 'done') {
      const job = jobs[this.selected];
      const links = element('div', '', 'quay-links');
      const apps = this.hub.current?.result.apps ?? [{ id: job.slug, name: job.app }];
      const destinations = apps.map(app => ['https://hub.ci.computer/store/' + app.id, app.name + ' in Hub']);
      destinations.push([hubAlternatives, 'Compare alternatives']);
      for (const [href, label] of destinations) {
        const link = element('a', label + ' ↗');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        links.append(link);
      }
      this.controls.append(links);
    }
    if (this.tab === 'Memory') {
      const last = this.encounters.last(this.selected);
      if (last)
        this.controls.append(element('article', 'Workplace choice · ' + last +
          (this.sync.store ? '' : this.encounters.saved ? ' · Only in this browser' : ' · This visit only')));
      for (const row of a.life.memories(this.selected)) {
        const p = element('article', row.text);
        p.append(button('edit:' + row.id, 'Edit'), button('forget:' + row.id, 'Forget'));
        this.controls.append(p);
      }
    }
    // A reply or change of scene replaces the action buttons. Keep the reader in this panel.
    if (focused && !this.compact) {
      const next = Array.from(this.card.querySelectorAll('button')).find(
        (el) => el.dataset.act === focused && !el.disabled
      );
      (next ?? this.heading).focus();
    }
  }
  private run(act: string) {
    const key = act.split(':')[0],
      value = act.slice(key.length + 1);
    const a = this.actors,
      id = this.selected,
      p = a.people.get(id)!;
    if (this.sync.locked && key !== 'sync' && key !== 'toggle') return;
    switch (key) {
      case 'sync':
        void this.sync.act(value, this.session.immersive);
        return;
      case 'resume-view':
        this.continueStory();
        return;
      case 'toggle':
        this.collapse(!this.compact);
        break;
      case 'tab':
        if (value === 'Story') this.mark('story', a.life.story().host);
        if (value === 'Village') this.mark('festival', this.trail.current.host);
        this.show(value as Tab);
        break;
      case 'select':
        this.select(value as Resident);
        break;
      case 'uncloud': {
        if (a.exchange) return;
        const host = this.tab === 'Village' ? this.trail.current.host : id;
        const move = this.visiting !== host;
        this.visiting = this.selected = host;
        this.show('Uncloud');
        if (move) this.visitWith(host, visits[host].stop);
        a.speak(host, jobs[host].request);
        return;
      }
      case 'write':
        if (this.session.immersive && this.canWrite()) this.keyboard.open(this.field.value);
        return;
      case 'recap':
        this.reviewChat(this.field.value.trim());
        return;
      case 'recap-next':
        if (!this.review) return;
        this.review.index = (this.review.index + 1) % this.review.options.length;
        this.review.ticket = String(++this.reviewNumber);
        this.card.scrollTop = 0;
        break;
      case 'recap-send':
      case 'recap-skip':
      case 'recap-cancel': {
        const pending = this.review;
        if (!pending || this.tab !== 'Talk' || this.sending || this.sync.stale ||
            pending.provider !== this.provider || pending.id !== id ||
            (key === 'recap-send' && pending.ticket !== value)) return;
        this.review = undefined;
        this.card.scrollTop = 0;
        if (key === 'recap-cancel' || pending.revision !== a.life.revision) {
          this.field.value = pending.draft;
          if (key !== 'recap-cancel') this.output.textContent = 'The story changed. Review it again.';
          break;
        }
        void this.askProvider(pending.question, false, true,
          key === 'recap-send' ? pending.options[pending.index].text : undefined);
        return;
      }
      case 'hub-menu':
        if (this.tab !== 'Talk' || this.duet || this.review || this.sending) return;
        this.endReview();
        this.clearReply();
        this.askingHub = true;
        break;
      case 'hub-question': {
        if (this.tab !== 'Talk' || !this.askingHub) return;
        const item = hubQuestions(id)[Number(value)];
        if (!item) return;
        this.askingHub = false;
        this.askHub(item.question);
        return;
      }
      case 'hub':
        if (this.tab !== 'Uncloud' || this.sending || this.hub.current) return;
        this.hub.request(id, value);
        this.output.textContent = '';
        this.card.scrollTop = 0;
        break;
      case 'hub-allow':
        if ((this.tab !== 'Uncloud' && this.tab !== 'Talk') || !this.hub.current) return;
        void this.hub.allow(id, value).then(() => {
          const current = this.hub.current;
          if (current?.ticket !== value) return;
          if (this.invitation && current.phase === 'done') {
            const words = this.invitation.lead + ' ' + current.result.summary;
            if (this.voices && !document.hidden) void this.speech.speak(id, words);
            else a.speak(id, words);
          }
          this.draw();
        });
        this.card.scrollTop = 0;
        break;
      case 'hub-close': {
        const denied = this.invitation && this.hub.current?.phase === 'confirm';
        this.endReview();
        this.clearReply();
        if (denied) this.say(id, 'All right, I’ll leave the Hub closed. Where were we?', 'On device');
        break;
      }
      case 'scope': {
        if (this.tab !== 'Uncloud' || this.sending || (value !== '0' && value !== '1')) return;
        this.scope = value === '0' ? 0 : 1;
        this.output.textContent = '';
        this.card.scrollTop = 0;
        a.speak(id, jobs[id].views[this.scope].draft);
        if (id === 'hugo') this.lights.preview(this.scope ? 'green' : 'amber');
        break;
      }
      case 'draft':
        if (this.tab === 'Uncloud' && this.scope !== undefined) void this.askProvider(draftPrompt(id, this.scope), true);
        return;
      case 'pair-ollama':
        void this.pairLocal();
        return;
      case 'provider-off':
        this.disconnectProvider();
        this.show('Talk');
        return;
      case 'lane':
        if (lane(value)) {
          this.land(value);
          this.collapse(true);
        }
        break;
      case 'chapter':
        if (!a.exchange) {
          this.collapse(false);
          this.beginChapter();
        }
        break;
      case 'festival': {
        if (this.tab !== 'Village' || a.exchange || !this.here()) break;
        const [step, n] = value.split('-').map(Number);
        if (step !== this.atChapter) break;
        const actor = this.trail.current.host;
        const response = this.trail.choose(step, n);
        if (!response) break;
        a.life.connectWith(actor);
        this.mark('festival', this.trail.current.host);
        this.demo = false;
        this.lights.preview(undefined);
        this.say(actor, response);
        this.card.scrollTop = 0;
        a.guideTo();
        if (this.trail.done) {
          this.session.setTime(18, false);
          this.output.textContent = '';
          this.previousLine = '';
        }
        break;
      }
      case 'fresh':
        if (!this.confirmed) {
          this.confirmed = true;
          break;
        }
        this.trail.clear();
        this.session.setTime(16.5, false);
        this.beginChapter();
        break;
      case 'demo':
        this.demo = !this.demo;
        this.card.scrollTop = 0;
        this.laterFrame = false;
        this.output.textContent = '';
        this.previousLine = '';
        this.lights.preview(undefined);
        break;
      case 'product':
        this.output.textContent =
          value === 'scan'
            ? 'Meet Rose at the film studio to compare two frames.'
            : 'Find Felix’s repair ticket at the boat shed.';
        break;
      case 'festival-news': {
        const choices = this.trail.choices;
        let line = this.trail.done
          ? this.trail.line()
          : 'Ask ' + profiles[this.trail.current.host].name + ' about the missing lantern.';
        for (let i = choices.length - 1; i >= 0; i--) {
          if (festival[i].host === this.selected) {
            line = festival[i].after[choices[i]];
            break;
          }
        }
        if (!this.trail.done && this.trail.current.host === this.selected) line = this.trail.line();
        this.say(this.selected, line);
        break;
      }
      case 'frame':
        this.laterFrame = value === '1';
        this.output.textContent =
          value === '0'
            ? 'Morning · Empty hook · Case on the slipway'
            : 'Afternoon · Empty hook · Case under the blue awning';
        break;
      case 'tint':
        this.lights.preview(value === '1' ? 'green' : 'amber');
        this.output.textContent = value === '1' ? 'Sea green on Market Lane' : 'Amber on Market Lane';
        break;
      case 'recall':
        this.output.textContent = this.trail.choices
          .map((x, i) => profiles[festival[i].host].name + ' · ' + festival[i].choices[x])
          .join('\n');
        break;
      case 'postcard': {
        if (!this.trail.done || this.trail.choices[7] !== 0) break;
        const url = new URL(location.pathname, location.origin);
        url.search = '?harbour=village';
        url.hash = 'festival';
        const text = 'The last ferry is coming. Help us light Lantern Quay in Companion Intelligence. ' + url.href;
        this.output.textContent = text;
        void navigator.clipboard
          ?.writeText(text)
          .then(() => {
            if (!this.disposed && this.output.textContent === text)
              this.output.textContent = 'Invitation copied. Your choices stay private.';
          })
          .catch(() => {});
        break;
      }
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
        const target = this.mode === 'city' ? 'village' : 'city';
        if (!this.sync.store) this.goToDistrict(target);
        else {
          this.sync.mark({ ...this.bookmark, district: target });
          void this.sync.canLeave().then(ok => {
            if (this.disposed) return;
            if (ok) this.goToDistrict(target);
            else this.show('Sync');
          });
        }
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
          a.life.connectWith(host);
          this.mark('story', a.life.story().host);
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
        this.mark('story', a.life.story().host);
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
        void this.session.nav
          .visit([x + Math.sin(p.yaw) * 2, y, z + Math.cos(p.yaw) * 2], [x, y + 1.42, z])
          .then((ok) => {
            if (!ok) this.visit(p.place);
          });
        break;
      }
      case 'voice':
        this.voices = !this.voices;
        if (this.voices) {
          this.speech.enable();
          if (!this.sending) void this.speech.speak(id, this.lastReply?.id === id ? this.lastReply.text : personas[id].quote);
        } else this.speech.dispose();
        break;
      case 'server':
        if (this.sync.stale || this.provider) return;
        if (this.voices) this.speech.stop();
        this.lastReply = undefined;
        this.sending?.abort();
        this.sending = undefined;
        this.server = !this.server;
        this.card.scrollTop = 0;
        this.answered = false;
        this.previousLine = '';
        this.output.textContent = '';
        break;
      case 'workplace': {
        if (a.exchange) break;
        this.atChapter = -1;
        this.mark('workplace', id);
        this.visiting = id;
        this.laterFrame = false;
        this.show('Talk');
        this.visitWith(id, visits[id].stop);
        this.say(id, visits[id].welcome);
        break;
      }
      case 'read-last':
        this.recall('Last conversation', a.life.memories(id).find(row => row.kind === 'conversation')?.text);
        break;
      case 'recall-choices':
        this.recall(profiles[id].name + ' · ' + a.life.relationship(id), this.choicesWith(id));
        break;
      case 'work-question':
        void this.ask(visits[id].question);
        break;
      case 'clue':
        void this.ask('Give me one clue about the Last Ferry festival at this point in the story. Who can help next?');
        break;
      case 'duet':
        if (this.duet || this.sending || a.exchange || this.tab !== 'Talk' || this.visiting !== id) break;
        if (this.voices) this.speech.stop();
        this.duet = new Duet(id);
        // Temporarily make space for the guest on tablets. The map can still be reopened.
        if (this.map?.open && innerWidth <= 1280 && !this.session.immersive) {
          this.restoreMap = true;
          this.map.fold(false);
        }
        a.partner(this.duet.pair.confidant);
        this.playLine();
        break;
      case 'duet-next':
        if (this.duet?.next()) this.playLine();
        break;
      case 'duet-choice':
        if (this.duet?.decide(value, this.encounters)) {
          a.life.connectWith(id);
          a.life.connectWith(this.duet.pair.confidant);
          this.mark('workplace', id);
          this.playLine();
        }
        break;
      case 'duet-repeat':
        this.playLine();
        break;
      case 'duet-sound':
        if (this.duet) {
          this.duet.muted = !this.duet.muted;
          if (this.duet.muted) this.duet.stop();
          else this.playLine();
        }
        break;
      case 'duet-end':
        this.show('Talk');
        this.say(id, visits[id].welcome);
        break;
      case 'duet-visit':
        if (this.duet) {
          this.selected = this.duet.pair.confidant;
          this.run('workplace');
        }
        break;
      case 'duet-forget':
        this.encounters.forget(id);
        break;
      case 'news':
        void this.ask('What news have you heard around the harbour?');
        break;
      case 'plans':
        void this.ask('What are your plans for today?');
        break;
      case 'plan':
        this.show('Plan');
        return;
      case 'partner-plan': {
        const joint = partnerPlan(a.life, id);
        if (!joint?.count) return;
        this.selected = joint.id;
        this.show('Plan');
        return;
      }
      case 'watch-plan': {
        if (this.tab !== 'Plan' || this.sync.stale) break;
        const work = a.arrange(id);
        if (!work) break;
        this.watching = id;
        this.progress.value = work.seconds / HANDOFF_SECONDS;
        this.output.textContent = this.previousLine = '';
        this.visit(work.place);
        break;
      }
      case 'leave-plan':
        if (this.watching === id && a.work?.plan.id === id) a.endWork();
        this.show('Plan');
        return;
      case 'reset':
        if (this.sync.store) break;
        if (!this.confirmingReset) {
          this.confirmingReset = true;
          break;
        }
        a.cancel();
        a.clearPlans();
        a.life.reset();
        this.trail.clear();
        this.encounters.forget();
        this.mark('story', 'rose');
        this.onTrail = false;
        this.storyResult = '';
        this.previousLine = '';
        this.server = false;
        this.speech.dispose();
        this.voices = false;
        this.show(this.encounters.saved && !a.life.temporary ? 'Story' : 'Memory');
        break;
      case 'edit':
        a.clearPlans();
        this.editing = value;
        this.field.value = a.life.memories(id).find((m) => m.id === value)?.text ?? '';
        this.field.focus();
        break;
      case 'forget':
        a.clearPlans();
        a.life.forget(id, value);
        this.field.value = '';
        this.editing = undefined;
        break;
    }
    this.draw();
  }
  private canWrite() {
    return this.tab === 'Talk' && !this.reviewing && !this.duet && !this.sending && !this.sync.locked;
  }
  extend(base: PanelContent) {
    if (this.keyboard.active) return this.keyboard.content(profiles[this.selected].name);
    const actions = this.canWrite() ? [action('write', 'Write'), ...this.actions] : this.actions;
    return this.xr.content(
      base,
      this.title,
      this.sync.locked ? this.actions : [...actions, ...tabs
        .filter(tab => !this.actions.some(item => item.id === 'tab:' + tab))
        .map(tab => action('tab:' + tab, tab))],
      this.reviewing ? this.line : this.tab === 'Uncloud' ? this.output.textContent || this.line :
      this.tab !== 'Talk' || this.duet
        ? this.previousLine || this.line
        : (this.provider || this.hosted && !this.server) && !this.answered
          ? this.line
          : this.output.textContent || this.line
    );
  }
  press(id: string) {
    if (this.keyboard.active) {
      if (this.session.immersive && this.canWrite()) this.keyboard.press(id, text => {
        this.field.value = '';
        void this.ask(text, true);
      });
      return id.startsWith('quay:');
    }
    return this.xr.press(id, (act) => this.run(act));
  }
  dispose() {
    this.disposed = true;
    this.endReview();
    this.dismissSetup();
    this.disconnectProvider();
    this.sync.dispose();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.leaveDuet();
    this.sending?.abort();
    this.speech.dispose();
    this.session.animators.delete(this.frame);
    this.session.living.delete(this.living);
    this.session.nav.locksPointer = this.locked;
    this.lights.dispose();
    this.poster.dispose();
    this.actors.dispose();
    this.root.removeFromParent();
    this.card.remove();
  }
}
