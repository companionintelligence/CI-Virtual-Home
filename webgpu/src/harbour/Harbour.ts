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
import { h, icon, type IconName } from '../ui/dom';
import { appLogo, comparison } from '../ui/appMarks';
import { QuayGuide } from './guide';
import { renderActions } from './actionGroups';
import { isWorkFact, visits } from './villageLife';
import { draftPrompt, draftWarning, jobs, type Scope } from './uncloud';
import { hubConversation, hubQuestions } from './hubConversation';
import { QuayKeyboard } from '../xr/quayKeyboard';
import { hubActions, HubTools } from './hubTools';
import { hubAlternatives } from '../../../assets/story/uncloud';
import { claimsChatPrivacy, claimsHubAccess, containsPrivateDetails, requestsLocalChat } from './chatPrivacy';
import { chatPrivacyAnswer, isNotebookQuestion, residentProvider, type VisitorAI, VisitorAIError } from './visitorAI';
import { chooseLine, startsWorkScene, workScenes, type WorkCue } from './workScenes';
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
const tabs = ['Story', 'Village', 'People', 'Places'] as const;

type Tab = 'Village' | 'Story' | 'People' | 'Places' | 'Talk' | 'Invite' | 'Plan' | 'Uncloud' | 'Provider';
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
const controlsByAction: Record<string, IconName> = {
  'tab:Story': 'book', 'tab:Village': 'home', 'tab:People': 'scene', 'tab:Places': 'pin',
  'tab:Talk': 'chat', 'tab:Invite': 'scene', 'tab:Provider': 'tune', guide: 'help',
  respond: 'chat', 'hub-menu': 'apps', 'hub-allow': 'check', 'work-question': 'chat', 'duet-next': 'arrow',
  'watch-plan': 'play', 'duet-repeat': 'replay', 'duet-visit': 'walk', 'leave-plan': 'left',
  uncloud: 'apps', voice: 'sound', server: 'cloud', retry: 'replay', draft: 'send', find: 'pin',
  start: 'play', restart: 'replay', chapter: 'book', demo: 'play', workplace: 'walk',
  news: 'chat', plans: 'list', plan: 'list', time: 'sun', inside: 'home', pier: 'walk', cancel: 'close',
};
function button(id: string, label: string, css = '') {
  const b = element('button', label, css);
  const symbol = controlsByAction[id] ?? controlsByAction[id.split(':')[0]];
  if (symbol) b.prepend(icon(symbol));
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
  private readonly guide = new QuayGuide();
  private readonly homeLink = h('a', { class: 'quay-home', href: './', 'aria-label': 'Virtual Homes gallery' },
    h('img', { src: './brand/ci-mark.svg', alt: '', width: 24, height: 24 }));
  private readonly guideButton = button('guide', 'Guide', 'quay-help');
  private duet?: Duet;
  private workCue?: WorkCue;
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
  private caption = element('p');
  private heading = element('h2');
  private tabs = element('nav');
  private settings = h('button', {
    type: 'button', class: 'quay-settings', 'aria-label': 'Voice and AI settings', title: 'Voice and AI settings',
  }, icon('tune'));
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
  private get reviewing() { return this.askingHub || !!this.hub.current; }
  private answered = false;
  private sending?: AbortController;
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
  private immersiveSetup = false;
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
    if (this.map?.open) this.map.fold(false);
    this.head.type = 'button';
    this.head.setAttribute('aria-expanded', 'true');
    this.head.dataset.act = 'toggle';
    this.head.append(element('span', 'Lantern Quay'), this.time, element('i', '⌃'));
    this.tabs.setAttribute('aria-label', 'Explore Lantern Quay');
    for (const name of tabs) this.tabs.append(button('tab:' + name, name));
    this.field.type = 'text';
    this.field.maxLength = 384;
    this.field.autocomplete = 'off';
    this.field.spellcheck = false;
    this.field.setAttribute('autocorrect', 'off');
    this.field.enterKeyHint = 'send';
    this.field.addEventListener('focus', this.fitKeyboard);
    window.visualViewport?.addEventListener('resize', this.fitKeyboard);
    window.visualViewport?.addEventListener('scroll', this.fitKeyboard);
    this.field.setAttribute('aria-label', 'Talk to a neighbour');
    this.editor.append(this.field, h('button', { type: 'submit' }, icon('send'), 'Send'));
    this.editor.onsubmit = (e) => {
      e.preventDefault();
      const text = this.field.value.trim();
      if (!text || this.sending || this.reviewing || this.duet) return;
      this.field.value = '';
      if (this.tab === 'Talk') void this.ask(text, true);
    };
    this.output.setAttribute('aria-live', 'polite');
    this.output.setAttribute('aria-atomic', 'true');
    this.settings.hidden = true;
    this.settings.onclick = () => {
      const group = this.controls.querySelector<HTMLDetailsElement>('[data-group="settings"]');
      if (!group) return;
      group.open = true;
      group.querySelector('summary')?.focus({ preventScroll: true });
      this.readFrom(group);
    };
    // A redraw can restore an open details group. Only scroll when a
    // visitor actually opens it, or the old settings cover the new reply.
    this.controls.addEventListener('click', event => {
      const group = (event.target as Element).closest('summary')?.parentElement;
      if (group instanceof HTMLDetailsElement && this.card.classList.contains('quay-chat'))
        requestAnimationFrame(() => { if (group.isConnected && group.open) this.readFrom(group); });
    });
    this.voiceStatus.setAttribute('role', 'status');
    this.progress.setAttribute('aria-label', 'Rehearsal progress');
    this.body.append(this.tabs, this.heading, this.caption, this.progress, this.output, this.voiceStatus, this.editor, this.controls);
    this.card.setAttribute('aria-label', 'Lantern Quay');
    this.heading.tabIndex = -1;
    const bar = element('div', '', 'quay-bar');
    this.guideButton.title = 'Guide';
    this.guideButton.setAttribute('aria-haspopup', 'dialog');
    bar.append(this.homeLink, this.settings, this.head, this.guideButton);
    this.card.append(bar, this.body);
    this.card.onclick = (e) => {
      const target = (e.target as Element).closest('button')?.dataset.act;
      if (!target) return;
      this.run(target);
      // Keyboard and assistive activation enter the editor. A tap must not open the phone keyboard.
      if (e.detail === 0 && (target.startsWith('select:') || target === 'tab:Talk'))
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
    window.addEventListener('pagehide', this.endChatSession);
    const hash = location.hash.slice(1);
    if (hash === 'festival' || hash.startsWith('festival-')) {
      this.tab = 'Village';
      const point = hash.slice('festival-'.length);
      if (lane(point)) this.entry = point;
    }
    this.draw();
    session.animators.add(this.frame);
    session.living.add(this.living);
  }
  private welcome = false;
  ready() {
    if (this.welcome && !this.session.immersive) this.openGuide();
    this.welcome = false;
  }
  private openGuide() {
    if (this.reviewing || this.sending || this.duet || this.actors.exchange || this.setup) return;
    const first = this.welcome;
    this.guide.open(this.mode, this.trail, (path) => {
      if (path === 'skip') {
        if (first) this.visit(this.actors.life.story().place);
        return;
      }
      if (path === 'walk') {
        if (first) this.visit(this.actors.life.story().place);
        this.show('Places');
        this.collapse(true);
        this.head.focus({ preventScroll: true });
        return;
      }
      this.collapse(false);
      if (path === 'festival') this.beginChapter();
      else {
        this.selected = path;
        this.run('workplace');
      }
      this.heading.focus({ preventScroll: true });
    });
  }

  private goToDistrict(district: District) {
    const url = new URL(location.href);
    url.searchParams.set('harbour', district);
    url.hash = '';
    location.assign(url);
  }

  private land(id: Lane) {
    const { feet: inside, target } = laneStops[id];
    const feet: [number, number, number] = [inside[0], inside[1], inside[2] - Math.sign(inside[2]) * 0.8];
    const side = !this.session.immersive && innerWidth > innerHeight ? Math.sign(inside[2]) * 0.26 : 0;
    void this.session.nav
      .visit(feet, [target[0] + side, target[1] + (innerWidth < innerHeight ? 0.68 : 0.2), target[2]])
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
    this.onTrail = true;
    this.show('Village');
    this.visitWith(host, stop);
    this.atChapter = this.trail.next;
    this.actors.speak(host, this.trail.line());
    this.draw();
  }
  arrive() {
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
    this.welcome = !this.guide.seen;
    this.visit(place);
    if (innerWidth < 610 || innerHeight < 480) this.collapse(true);
  }
  private living = () => !document.hidden;
  // A cached page can resume with its JS heap, including an approved
  // provider and a draft. End those on navigation, not on a tab switch.
  private endChatSession = () => {
    this.sending?.abort();
    this.sending = undefined;
    this.server = false;
    this.disconnectProvider();
    this.dismissSetup();
    this.field.value = '';
    this.endReview();
    if (this.tab === 'Talk' || this.tab === 'Provider' || this.tab === 'Uncloud') {
      this.clearReply();
      this.show('Talk');
    }
  };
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
    if (this.tab === 'Provider' && this.immersiveSetup !== this.session.immersive) this.draw();
    this.actors.update(delta, !this.sending);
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
    // Keep the host beside the panel. In portrait the welcome sheet is at
    // the bottom, whereas the in-game dialogue sits above the action.
    const offset = this.session.immersive || bench ? 0 : portrait ? (closeUp ? 0.35 : 0) :
      this.welcome ? 0.52 : closeUp ? 0.75 : 0.22;
    void this.session.nav
      .visit(bench ? [x, y, z + 3.02] : portrait ? [x, y, feet[2] + 1.45] : feet, [
        x - offset,
        y + (bench ? 1.09 : this.welcome && portrait ? 0.24 : portrait && closeUp ? 1.95 : 1.24),
        z + 0.4,
      ])
      .then((ok) => {
        if (!ok) this.output.textContent = 'There is no safe landing here. Try the nearby terrace.';
      });
  }
  private select(id: Resident) {
    this.selected = id;
    this.show('Talk');
    this.collapse(false);
    const a = this.actors;
    this.say(
      id,
      this.onTrail && this.trail.current.host === id && this.atChapter === this.trail.next
        ? this.trail.line()
        : a.life.memories(id).some(entry => entry.kind === 'choice' || entry.kind === 'gossip')
          ? a.life.greet(id, a.hour, a.people.get(id)?.place)
          : visits[id].welcome
    );
  }
  private endReview() {
    this.hub.cancel();
    this.invitation = undefined;
    this.askingHub = false;
    this.keyboard.close();
  }
  private show(tab: Tab) {
    this.workCue = undefined;
    this.endReview();
    this.watching = undefined;
    this.dismissSetup();
    this.scope = undefined;
    this.leaveDuet();
    if (this.voices) this.speech.stop();
    this.lastReply = undefined;
    this.sending?.abort();
    this.sending = undefined;
    this.field.value = '';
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
    this.controls.querySelectorAll('details').forEach(el => { el.open = false; });
    this.tab = tab;
    this.card.scrollTop = this.body.scrollTop = 0;
    this.output.textContent = '';
    this.previousLine = '';
    this.actors.talk = tab === 'Talk' || tab === 'Uncloud' ? this.selected : undefined;
    this.draw();
  }
  private collapse(value: boolean) {
    this.compact = value;
    this.card.scrollTop = this.body.scrollTop = 0;
    this.body.hidden = value;
    this.head.querySelector('span')!.textContent = value
      ? this.tab === 'Story'
        ? 'Open story'
        : this.tab
      : 'Lantern Quay';
    this.head.setAttribute('aria-expanded', String(!value));
    if (this.card.classList.contains('quay-chat')) {
      this.head.setAttribute('aria-label', value ? 'Open conversation' : 'Collapse conversation');
      if (value) this.head.parentElement!.prepend(this.homeLink);
      else this.tabs.prepend(this.homeLink);
    }
    this.card.classList.toggle('compact', value);
    if (value) {
      if (this.reviewing || this.keyboard.active) {
        this.endReview();
        this.draw();
      }
      this.pauseDuet();
      if (this.voices) this.speech.stop();
      this.field.blur();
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
    this.card.scrollTop = this.body.scrollTop = 0;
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
    if (!source || this.tab !== 'Talk') {
      this.output.textContent = this.previousLine + (source ? '  ·  ' + source : '');
      return;
    }
    // Keep plain text and separators for the headset caption. Never interpret
    // the visitor's words or model output as markup.
    this.output.replaceChildren();
    if (this.asked) this.output.append(element('span', 'You · ' + this.asked + '\n', 'quay-question'));
    this.output.append(element('span', this.previousLine, 'quay-answer'), element('small', '  ·  ' + source));
  }
  private clearReply() {
    this.workCue = undefined;
    this.asked = '';
    this.speech.stop();
    this.actors.stopSpeaking();
    this.lastReply = undefined;
    this.previousLine = '';
    this.output.textContent = '';
    this.answered = false;
    this.card.scrollTop = this.body.scrollTop = 0;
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
  private holdClaim(id: Resident, reply: string, source: string, draft = false) {
    const misleading = claimsChatPrivacy(reply);
    if (!misleading && !claimsHubAccess(reply)) return false;
    const label = source + ' · AI reply withheld';
    const next = {
      rose: 'Let’s caption the pier sketch and keep the album private.',
      nell: 'Let’s use the crew count and leave out the names.',
      felix: 'Let’s use the repair line and keep the letter sealed.',
      hugo: 'I can suggest a lamp colour. You control the switch.',
      nadia: 'We can plan the route from the tide row alone.',
      liv: 'I can write a bell cue from the title alone.',
    } satisfies Record<Resident, string>;
    const message = misleading
      ? chatPrivacyAnswer('Is this chat private?', this.chatMode())!
      : 'I can’t open accounts or send your files. Hub approval only shows a public listing. ' + next[id];
    if (draft) this.output.textContent = label + '\n' + message;
    else this.say(id, message, label);
    return true;
  }
  private chatMode() {
    if (this.provider) return this.provider;
    if (!this.server) return 'device' as const;
    return this.hosted ? 'hosted' as const : 'bridge' as const;
  }
  // Work scenes keep only the current fork for the active speaker. A new
  // topic, tab or provider discards it. No prompt or game save is needed.
  private get choices() {
    if (this.workCue === undefined || this.server || this.provider || !this.canWrite()) return;
    const { branches } = workScenes[this.selected];
    return this.workCue === 'start' ? branches : branches[this.workCue].options;
  }
  private respond(index: 0 | 1) {
    const pick = this.choices?.[index];
    if (!pick) return;
    const id = this.selected;
    const first = this.workCue === 'start';
    this.clearReply();
    this.asked = pick.label;
    if (first) {
      this.workCue = index;
      if (this.visiting === 'rose') this.laterFrame = index === 1;
      if (this.visiting === 'hugo') this.lights.preview(index === 0 ? 'amber' : 'green');
    }
    this.say(id, pick.line, 'Written reply');
    this.draw();
    this.revealReply();
  }
  private async ask(text: string, typed = false) {
    if (this.sending || this.reviewing || this.duet || this.tab !== 'Talk') return;
    // An opt-out can refer to the next message. Disarm both routes until
    // the visitor explicitly reconnects, including when using the XR keyboard.
    const localOnly = typed && requestsLocalChat(text);
    if (localOnly) {
      this.server = false;
      this.disconnectProvider();
      this.dismissSetup();
    }
    const privacy = chatPrivacyAnswer(text, this.chatMode());
    if (privacy) {
      this.clearReply();
      this.asked = localOnly || containsPrivateDetails(text) ? '' : text;
      this.say(this.selected, privacy, 'Answered here · No message sent');
      this.draw();
      this.revealReply();
      return;
    }
    const choices = this.choices;
    if (typed && choices) {
      const index = chooseLine(choices, text);
      if (index !== undefined) return this.respond(index);
    }
    this.workCue = undefined;
    const personal = isNotebookQuestion(text);
    const written = personal || isWorkFact(this.selected, text);
    if (!written && typed && this.askHub(text)) return;
    if (!written && this.provider) return this.askProvider(text, false, typed);
    const hosted = !written && this.hosted && this.server;
    if (this.voices) this.speech.stop();
    this.lastReply = undefined;
    const id = this.selected,
      a = this.actors,
      controller = (this.sending = new AbortController());
    this.asked = personal ? '' : text;
    this.answered = false;
    this.card.scrollTop = this.body.scrollTop = 0;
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
          hosted,
          endpoint: !written && this.server && !this.hosted ? '/api/harbour/chat' : undefined,
        },
        this.onTrail ? this.trail : undefined,
        venue
      );
      if (!controller.signal.aborted) {
        const source = {
          local: personal ? 'Answered here · No message sent' :
            hosted ? 'Live AI unavailable · Written reply' : 'Written reply',
          browser: 'On-device AI',
          server: 'Local AI',
          hosted: 'Live AI',
        }[reply.source];
        if (reply.source !== 'local' && this.holdClaim(id, reply.text, source)) return;
        if (!this.server && !this.provider && reply.source === 'local' &&
            (text === visits[id].question || startsWorkScene(text))) this.workCue = 'start';
        this.say(id, reply.text, source);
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
    this.keyboard.close();
    this.provider?.disconnect?.();
    this.provider = undefined;
  }
  private async pairLocal() {
    if (!this.setup || this.pairing || this.session.immersive || !canPair()) return;
    const attempt = this.pairing = new AbortController();
    this.output.textContent = 'Waiting for your local Ollama window…';
    try {
      const provider = await pairOllama(attempt.signal, () => {
        if (this.provider !== provider) return;
        this.disconnectProvider();
        this.output.textContent = 'Ollama disconnected. Open a district from the local window to pair again.';
        this.draw();
      });
      if (attempt.signal.aborted || this.tab !== 'Provider' || this.session.immersive) {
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
  // Only an explicit button can send a sample brief. Replies stay on screen.
  private async askProvider(text: string, sample: boolean, typed = false) {
    const provider = this.provider;
    if (!provider || this.sending) return;
    const id = this.selected, life = this.actors.life, revision = life.revision;
    const controller = this.sending = new AbortController();
    if (this.voices) this.speech.stop();
    this.lastReply = undefined;
    this.answered = false;
    this.asked = text;
    this.previousLine = '';
    this.output.textContent = profiles[id].name + ' is listening…';
    this.card.scrollTop = this.body.scrollTop = 0;
    this.draw();
    try {
      const reply = sample ? await provider.draft(id, text, controller.signal) : await provider.ask(id, text, controller.signal);
      if (controller.signal.aborted || this.provider !== provider) return;
      if (life !== this.actors.life || life.revision !== revision) {
        this.output.textContent = 'The story changed. Ask again to continue.';
        return;
      }
      if (this.holdClaim(id, reply, provider.label, sample)) return;
      if (sample) {
        const warning = draftWarning(id, text, reply);
        if (warning) {
          this.output.textContent = warning;
          return;
        }
        this.output.textContent = 'AI draft · ' + provider.label + '\nCheck the facts against your example.\n' + reply;
        this.actors.speak(id, reply);
      } else {
        this.say(id, reply, provider.label);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        this.output.textContent = error instanceof VisitorAIError ? error.message : 'Could not reach your AI. Check the server and allowed origins.';
        if (typed && this.provider === provider && !this.field.value && this.tab === 'Talk' &&
            this.selected === id) this.field.value = text;
      }
    } finally {
      if (this.sending === controller) {
        this.sending = undefined;
        this.draw();
        this.revealReply();
      }
    }
  }
  // Safari can shrink and pan the visual viewport without resizing the page.
  private fitKeyboard = () => {
    const view = window.visualViewport;
    // A press on Send blurs the input before the click is dispatched. Only
    // reposition on actual viewport changes, never on that intermediate blur.
    const typing = !!view && view.scale === 1 && view.height < document.documentElement.clientHeight - 60 &&
      (document.activeElement === this.field || this.card.classList.contains('quay-typing'));
    this.card.classList.toggle('quay-typing', typing);
    if (typing) {
      this.card.style.setProperty('--chat-height', view.height + 'px');
      this.card.style.setProperty('--chat-top', view.offsetTop + 'px');
    }
  };
  private readFrom(item: HTMLElement) {
    this.body.scrollTop += item.getBoundingClientRect().top - this.body.getBoundingClientRect().top - 6;
  }
  private revealReply() {
    if (this.disposed || this.compact || this.tab !== 'Talk' || this.duet || this.reviewing) return;
    const answer = this.output.querySelector<HTMLElement>('.quay-answer') ?? this.output;
    const fits = this.output.offsetHeight + 12 <= this.body.clientHeight;
    this.readFrom(fits ? this.output : answer);
  }
  // The scrollable transcript sits between a stable identity row and a
  // separate composer. Only move the input when entering or leaving chat.
  private layoutChat(chat: boolean) {
    if (chat === this.card.classList.contains('quay-chat')) return;
    this.card.classList.toggle('quay-chat', chat);
    this.settings.hidden = !chat;
    if (chat) this.head.setAttribute('aria-label', this.compact ? 'Open conversation' : 'Collapse conversation');
    else this.head.removeAttribute('aria-label');
    if (chat) {
      if (!this.compact) this.tabs.prepend(this.homeLink);
      this.settings.before(this.heading);
      this.card.append(this.editor);
    } else {
      if (!this.reviewing) this.head.parentElement!.prepend(this.homeLink);
      this.tabs.after(this.heading);
      this.controls.before(this.editor);
    }
    this.body.scrollTop = 0;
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
    if (this.tab === 'Provider') {
      title = 'Choose my AI';
      this.immersiveSetup = this.session.immersive;
      if (this.immersiveSetup) {
        this.dismissSetup();
        line = 'Set up your model in the browser before entering XR.';
      } else {
        line = 'One model for six neighbours. Setup sends nothing. Your AI gets the question and a public profile. It may save requests or charge for them. Reload to disconnect.';
        if (canPair()) {
          line += '\nIf you launched this tab from the local Ollama window, pair below instead of filling in the form.';
          add('pair-ollama', 'Pair local Ollama');
        }
        if (!this.setup) {
          this.setup = providerForm(provider => {
            if (this.tab !== 'Provider' || this.session.immersive) return;
            this.server = false;
            this.provider = residentProvider(provider);
            this.show('Talk');
            this.heading.focus();
          });
          this.controls.before(this.setup);
        }
      }
      add('tab:Talk', 'Back to chat');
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
      line = person.name + ' · ' + job.app + ', alternative to ' + job.service + '\n\n';
      if (this.scope === undefined) {
        line += visits[this.selected].setup + '\n“' + job.request + '”\n\nFictional example · Pick what the agent can read.';
        job.views.forEach((view, index) => add('scope:' + index, view.label));
      } else {
        const view = job.views[this.scope];
        line += 'Agent sees\n' + view.input + '\n\nKept out\n' + job.withheld +
          '\n\nSample draft\n“' + view.draft + '”';
        if (this.provider) {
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
      if (!this.provider) add('tab:Provider', 'Choose my AI');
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
        line = stage.product + ' · Story demo\n' + stage.demo.prompt;
        add('demo', 'Return to the story');
        for (const item of stage.demo.actions) add(item.id, item.label);
      } else if (trail.done) {
        if (trail.choices[7] === 0) add('postcard', 'Copy a festival invitation');
        add('fresh', this.confirmed ? 'Confirm new festival' : 'Play another festival');
      } else if (this.atChapter !== trail.next || !this.insideStop) add('chapter', 'Go to ' + where);
      else stage.choices.forEach((text, i) => add('festival:' + trail.next + '-' + i, text));
      if (!a.exchange && !this.demo) {
        add('demo', 'Try ' + stage.product);
        add('uncloud', 'Try ' + jobs[stage.host].app + ' with ' + profiles[stage.host].name);
        if (this.atChapter === trail.next && this.insideStop)
          add('select:' + stage.host, 'Talk to ' + profiles[stage.host].name);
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
          (this.encounters.saved ? 'Saved in this browser' : 'This visit only');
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
      this.choices?.forEach((choice, i) => add('respond:' + this.workCue + '-' + i, choice.label));
      if (this.visiting === this.selected) {
        const last = this.encounters.last(this.selected);
        line = 'With you at ' + visit.name + '.' + (last ? '\nLast time · ' + last : '');
        if (!a.exchange && !this.sending)
          add('duet', 'Hear ' + person.name + ' & ' + profiles[personas[this.selected].confidant].name);
      }
      else if (this.onTrail && this.trail.current.host === this.selected && this.atChapter === this.trail.next)
        line = this.trail.current.name + ' · Last Ferry festival';
      if (!a.exchange && !this.sending) add('uncloud', 'Try ' + jobs[this.selected].app + ' with ' + person.name);
      if (this.provider) {
        line += '\n' + this.provider.label + ' · ' + this.provider.model + ' at ' + new URL(this.provider.endpoint).host +
          '\nFor AI replies, only your question and a public profile are sent.';
        add('provider-off', 'Disconnect my AI');
      } else if (this.hosted) {
        if (this.server) line += '\nLive AI · For AI replies, OpenCompanion receives your question and scene context.';
        add('server', this.server ? 'Disconnect live AI' : 'Use live AI');
      }
      if (!this.provider) add('tab:Provider', 'Choose my AI');
      if (!this.sending) {
        add('work-question', visit.ask);
        add('hub-menu', 'Ask about ' + jobs[this.selected].app);
        if (!a.exchange) {
          add('plan', projects[this.selected].title);
          const joint = partnerPlan(a.life, this.selected);
          if (joint?.count) add('partner-plan', 'With ' + profiles[joint.id].name + ' · ' + joint.bond);
        }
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
      if (!this.provider && !this.hosted && import.meta.env.VITE_QUAY_AI === 'yes') {
        if (this.server) line += '\nLocal AI · For AI replies, your question and scene context go to the local model.';
        add('server', this.server ? 'Disconnect local AI' : 'Use local AI');
      }
    }
    if (!this.encounters.saved && (this.tab === 'People'))
      line += '\nBrowser storage unavailable. Changes to workplace choices may be lost on reload.';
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
    if (this.reviewing) this.homeLink.remove();
    else if (!this.homeLink.parentElement) this.head.parentElement!.prepend(this.homeLink);
    this.guideButton.hidden = !!(this.reviewing || this.sending || this.duet || a.exchange || this.setup);
    this.renderedTab = this.tab;
    this.actions = list;
    this.time.textContent = clock(a.hour);
    this.heading.textContent = title;
    if (this.tab === 'Uncloud' && this.scope === undefined && !this.reviewing) {
      // Render the spoken comparison with the same local artwork as the tours.
      const job = jobs[this.selected];
      const pair = h('span', { class: 'quay-app' }, person.name + ' · ', appLogo(job.slug), job.app, comparison(job.service));
      this.caption.replaceChildren(pair, line.slice(line.indexOf('\n')));
    } else this.caption.textContent = line;
    this.caption.classList.toggle('quay-brief', this.tab === 'Uncloud' || this.reviewing);
    this.card.classList.toggle('quay-confirm', this.reviewing);
    this.card.classList.toggle('quay-result', this.hub.current?.phase === 'done');
    this.body.querySelector(':scope > .quay-links')?.remove();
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
    this.editor.hidden = this.reviewing || !!this.duet || this.tab !== 'Talk';
    this.layoutChat(!this.editor.hidden);
    this.field.placeholder = 'Talk to ' + person.name + '…';
    this.editor.querySelector('button')!.disabled = !!this.sending;
    for (const n of this.tabs.querySelectorAll('button')) {
      n.setAttribute(
        'aria-pressed',
        String(
          n.textContent === this.tab ||
            (n.textContent === 'People' && ['Talk', 'Invite', 'Plan', 'Uncloud', 'Provider'].includes(this.tab))
        )
      );
    }
    const focused = this.card.querySelector<HTMLButtonElement>('.quay-actions button:focus-visible')?.dataset.act;
    if (!retain) {
      const chat = this.tab === 'Talk' && !this.duet && !this.reviewing;
      const view = chat ? (this.choices ? 'choices' : 'chat') : this.tab;
      renderActions(this.controls, list, view, button,
        !this.server && list.some(item => item.id === 'server') ?
          (this.hosted ? 'OpenCompanion' : 'Your local model') + ' receives your question and the current scene when you ask.' : '');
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
      if (this.tab === 'Talk' && !this.reviewing && !this.duet) {
        // The full disclosure stays in the caption. Keep the destination
        // visible alongside the speaker even while reading a long reply.
        const destination = this.provider ? new URL(this.provider.endpoint).host :
          this.server ? (this.hosted ? 'OpenCompanion' : 'Development server') : '';
        const speaker = element('span', title, 'quay-speaker');
        const mode = element('small', destination ? 'AI · ' + destination : 'On this device');
        mode.title = mode.textContent!;
        speaker.append(mode);
        this.settings.classList.toggle('connected', !!destination);
        this.heading.replaceChildren(speaker);
      }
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
        this.trail.saved ? 'Local story · Choices stay in this browser' : 'Temporary story · Storage unavailable'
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
      links.append(h('a', { href: './' }, 'Gallery'));
      if (this.demo && stage.url !== 'https://ci.computer/hub')
        outside('https://ci.computer/hub', 'Explore Companion Hub');
      if (this.trail.done && this.trail.choices[7] === 0) {
        const save = element('a', 'Save illustrated postcard');
        save.className = 'quay-postcard';
        save.href = './lantern-quay.jpg';
        save.download = 'Lantern-Quay.jpg';
        this.controls.append(save);
      }
      const more = this.controls.querySelector('[data-group="festival"] div');
      (more ?? this.controls).append(links, note);
    }
    if (this.tab === 'Talk' && !this.duet && !this.reviewing && this.visiting === this.selected) {
      const visit = visits[this.selected];
      const links = element('div', '', 'quay-links');
      const link = element(
        'a',
        'Explore ' + (['OpenCompanion', 'DIY Stick'].includes(visit.product) ? '' : 'Companion ') + visit.product + ' ↗'
      );
      link.href = visit.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      links.append(link);
      (this.controls.querySelector('[data-group="story"] div') ?? this.controls).append(links);
    }
    if ((this.tab === 'Uncloud' && !this.hub.current) || this.hub.current?.phase === 'done') {
      const job = jobs[this.selected];
      const links = element('div', '', 'quay-links');
      const apps = this.hub.current?.result.apps ?? [{ id: job.slug, name: job.app }];
      const destinations = apps.map(app => ['https://hub.ci.computer/store/' + app.id, app.name + ' in Hub']);
      destinations.push([hubAlternatives, 'Compare alternatives']);
      for (const [index, [href, label]] of destinations.entries()) {
        const link = element('a', label + ' ↗');
        const mark = apps[index] ? appLogo(apps[index].id) : icon('apps');
        if (mark) link.prepend(mark);
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        links.append(link);
      }
      // Keep the return actions in a separate row at the bottom. The
      // public links scroll with the result and never cover its text.
      if (this.hub.current?.phase === 'done') this.controls.before(links);
      else this.controls.append(links);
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
    if (key === 'respond') {
      // Ignore a stale second click after the next pair has appeared.
      if (value === this.workCue + '-0' || value === this.workCue + '-1')
        this.respond(value.endsWith('0') ? 0 : 1);
      return;
    }
    if (key !== 'toggle' && key !== 'voice' && key !== 'write') this.workCue = undefined;
    switch (key) {
      case 'guide':
        this.openGuide();
        return;
      case 'toggle':
        this.collapse(!this.compact);
        break;
      case 'tab':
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
      case 'hub-menu':
        if (this.tab !== 'Talk' || this.duet || this.sending) return;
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
        this.card.scrollTop = this.body.scrollTop = 0;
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
        this.card.scrollTop = this.body.scrollTop = 0;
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
        this.card.scrollTop = this.body.scrollTop = 0;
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
        this.demo = false;
        this.lights.preview(undefined);
        this.say(actor, response);
        this.card.scrollTop = this.body.scrollTop = 0;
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
        this.card.scrollTop = this.body.scrollTop = 0;
        this.laterFrame = false;
        this.output.textContent = '';
        this.previousLine = '';
        this.lights.preview(undefined);
        break;
      case 'product': {
        if (!this.demo || this.tab !== 'Village') break;
        const task = this.trail.current.demo.actions.find(item => item.id === act);
        if (task?.result) {
          this.output.textContent = task.result;
          this.card.scrollTop = this.body.scrollTop = 0;
        }
        break;
      }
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
        this.goToDistrict(target);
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
        if (this.provider) return;
        if (this.voices) this.speech.stop();
        this.lastReply = undefined;
        this.sending?.abort();
        this.sending = undefined;
        // Never turn a local draft into a remote message (including an XR draft).
        this.keyboard.close();
        this.field.value = '';
        this.asked = '';
        this.server = !this.server;
        this.card.scrollTop = this.body.scrollTop = 0;
        this.answered = false;
        this.previousLine = '';
        this.output.textContent = '';
        break;
      case 'workplace': {
        if (a.exchange) break;
        this.atChapter = -1;
        this.visiting = id;
        this.laterFrame = false;
        this.show('Talk');
        this.visitWith(id, visits[id].stop);
        this.say(id, visits[id].welcome);
        break;
      }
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
        if (this.tab !== 'Plan') break;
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
    }
    this.draw();
  }
  private canWrite() {
    return this.tab === 'Talk' && !this.reviewing && !this.duet && !this.sending;
  }
  private xrCaption() {
    if (this.reviewing) return this.line;
    if (this.tab === 'Uncloud' || this.demo) return this.output.textContent || this.line;
    if (this.tab !== 'Talk' || this.duet) return this.previousLine || this.line;
    if (!this.answered && this.provider) return this.line;
    if (!this.answered && this.hosted && !this.server)
      return (this.output.textContent || this.line) + ' · If you turn on live AI, OpenCompanion receives your question and scene context.';
    return this.output.textContent || this.line;
  }
  extend(base: PanelContent) {
    if (this.keyboard.active) return this.keyboard.content(profiles[this.selected].name);
    const actions = this.canWrite() ? [action('write', 'Write'), ...this.actions] : this.actions;
    return this.xr.content(
      base,
      this.title,
      [...actions, ...tabs
        .filter(tab => !this.actions.some(item => item.id === 'tab:' + tab))
        .map(tab => action('tab:' + tab, tab))],
      this.xrCaption()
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
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('pagehide', this.endChatSession);
    window.visualViewport?.removeEventListener('resize', this.fitKeyboard);
    window.visualViewport?.removeEventListener('scroll', this.fitKeyboard);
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
    this.guide.dispose();
    this.card.remove();
  }
}
