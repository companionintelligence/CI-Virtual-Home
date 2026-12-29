import { galleryWay } from '../player/cards';
import type { Engine } from '../core/Engine';
import { EFFECTS, type Effect } from '../core/features';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import { isTier, type Tier } from '../core/tiers';
import type { HomeSession } from '../app/HomeSession';
import type { Views } from '../app/Views';
import { inDialog, walks } from '../navigation/Keys';
import type { Insets } from '../navigation/NavigationController';
import type { ToneMappingName } from '../rendering/toneMapping';
import type { HomePlan } from '../scene/plan';
import type { LightingPreset } from '../scene/SkyAndLightingSystem';
import { button, fill, h, icon, link, type Child, type IconName } from './dom';
import { Panels, type Panel } from './Panels';
import { ViewControl } from './ViewControl';
import { Viewfinder } from './Viewfinder';
import { ownRooms, storeys, type What } from './words';

export interface HudOptions {
  parent: HTMLElement; engine: Engine; session: HomeSession; views: Views;
  goToRoom(id: string): void; share(): void; openFiles(files: readonly File[]): void;
  /** Starts the tour, or goes on with it. */ tour(): void;
  /** Has the people of this place act out one of their stories. */ scene(): void;
  tone: ToneMappingName;
}
/** A way to another home or office. */
export interface HudWay { name: string; href: string; what: What }
/** What the page is about: changes with every home. */
export interface HudPlace { name: string; what: What; /** Who lives or works there, with the words that say they are made up. */ line: string | null; label: string | null; next: HudWay | null; previous: HudWay | null; small: readonly string[]; links: { site: string; core: string; download: string; docs: string; privacy: string; terms: string } }

export const PRESETS: readonly { id: LightingPreset; name: string; icon: IconName }[] = [
  { id: 'overcast-morning', name: 'Overcast morning', icon: 'cloud' }, { id: 'bright-midday', name: 'Bright midday', icon: 'sun' }, { id: 'golden-hour', name: 'Golden hour', icon: 'low' }, { id: 'blue-hour', name: 'Blue hour', icon: 'moon' }, { id: 'rainy-afternoon', name: 'Rainy afternoon', icon: 'cloud' },
];
/** What the keyboard does. Not every browser fills the screen, and without the stories a home knows of no other. */
const keysFor = (full: boolean, others: boolean, what: What): [string, string][] => [
  ['W A S D', 'Walk'], ['Q E', 'Down and up, in the air'], ['1 to 9', 'A chapter of the tour'], ['Space', 'Play or pause the tour'], ['← →', 'Previous stop, next stop'], ['M', 'Sound'], ['T', 'Talk to a companion'], ['C', 'Chapters'],
  ...(full ? [['F', 'Full screen'] as [string, string]] : []), ...(others ? [['P N', `Previous ${what}, next ${what}`] as [string, string]] : []), ['Esc', 'Close what is open'],
];
/** Where a letter is no key of the page. */
const TYPING = 'input:not([type=checkbox], [type=range], [type=file]), textarea, select, [contenteditable]';

/** The controls around the home: how it is shown and at what hour, the quality of the picture, the rooms and the ways on. */
export class StudioHUD implements Disposable {
  readonly panels: Panels;
  readonly root: HTMLElement;
  /** The little house. */
  readonly toy: ViewControl;
  /** Runs when the page covers more of the home or less. */
  readonly onFit = new Set<() => void>();
  private readonly scope = new ResourceScope();
  /** What the home is called: the heading of the page, except while the cover has one. */
  private name: HTMLElement = h('p', { class: 'hud-name' });
  private readonly line = h('p', { class: 'hud-line' });
  private readonly mark = h('a', { class: 'hud-mark', href: './', 'aria-label': 'Virtual Homes gallery', title: 'Gallery', 'data-campaign': true }, h('img', { src: 'brand/ci-mark.svg', alt: '', width: 30, height: 30 }));
  private readonly gallery = h('a', { class: 'row', href: './', 'data-campaign': true });
  private readonly nextHome = link('./', '', { class: 'btn hud-next', target: null, 'data-home': true });
  /** The homes on either side, as rows under More. */
  private readonly ways = { next: h('a', { class: 'row', 'data-home': true }), previous: h('a', { class: 'row', 'data-home': true }) };
  /** Full screen: a button beside the others, and a row under More. */
  private readonly full = { tool: h('button', { type: 'button', class: 'tool', on: { click: () => this.toggleFull() } }), row: h('button', { type: 'button', class: 'row', on: { click: () => { this.panels.close(); this.toggleFull(); } } }) };
  /** The things of the household, where the home shows its life. */
  private readonly things = { tool: button({ icon: 'search', label: 'Things to look at', class: 'tool', press: () => {} }), row: h('button', { type: 'button', class: 'row', on: { click: () => this.panels.get('things')?.show() } }, icon('search'), h('span', null, 'Things to look at')) };
  /** What had the keyboard when the cover came up. */
  private before: Element | null = null;
  private readonly xr = h('span', { class: 'hud-xr' });
  private readonly dock: HTMLElement;
  private readonly photo: HTMLButtonElement;
  /** Calls a companion, where there is one. */
  readonly company: HTMLButtonElement;
  /** What tells about the place: a button beside the others, and a row under More. */
  private readonly help: { tool: HTMLButtonElement; row: HTMLElement };
  private what: What = 'home';
  private readonly finder: Viewfinder;
  private readonly tourLabel = h('span', null, 'Take the tour');
  private readonly tourButton: HTMLButtonElement;
  private readonly sceneButton: HTMLButtonElement;
  private readonly rooms = h('div', { class: 'rooms' });
  private readonly about = h('div', { class: 'about' });
  private readonly tiers = new Map<string, HTMLButtonElement>();
  private readonly why = h('p', { class: 'hint' });
  private readonly effects = h('div', { class: 'switches' });
  private readonly stats = h('dl', { class: 'stats' });
  private readonly tones = new Map<ToneMappingName, HTMLButtonElement>();
  private readonly toast = h('p', { class: 'toast glass', role: 'status' });
  private toasting = 0;
  /** The toast only helps with what is up right now. */
  private hinting = false;
  private settings: Panel;
  private shownEffects = '';

  constructor(private readonly options: HudOptions) {
    const { parent, engine, session } = options, tool = (name: IconName, label: string, press: () => void = () => {}, kind = 'tool'): HTMLButtonElement => button({ icon: name, label, class: kind, press });
    const roomsButton = tool('rooms', 'Rooms'), roomsBelow = tool('rooms', 'Rooms', undefined, 'tool hud-rooms'), tuneButton = tool('tune', 'Picture and quality'), moreButton = tool('dots', 'More');
    this.help = { tool: tool('help', 'About'), row: h('span', null, 'About') };
    this.tourButton = h('button', { type: 'button', class: 'btn primary hud-tour', hidden: true, on: { click: () => options.tour() } }, icon('play'), this.tourLabel);
    this.sceneButton = h('button', { type: 'button', class: 'btn hud-scene', hidden: true, 'aria-label': 'Watch a scene', on: { click: () => options.scene() } }, icon('scene'), h('span', null, 'Watch a scene'));
    this.photo = h('button', { type: 'button', class: 'btn hud-photo', on: { click: () => session.nav.setMode('photo') } }, icon('photo'), h('span', null, 'Photo'));
    this.company = tool('companion', 'Talk to a companion', () => this.panels.close(), 'tool hud-company');
    this.company.hidden = true;
    const top = h('header', { class: 'hud-top' },
      h('div', { class: 'hud-title glass' }, this.mark, h('div', null, this.name, this.line)),
      h('div', { class: 'hud-ways glass' }, roomsButton, tool('share', 'Share this view', () => options.share()), this.things.tool, this.xr, this.full.tool, this.help.tool, this.nextHome));
    this.dock = h('div', { class: 'hud-dock glass', role: 'toolbar' }, this.photo, roomsBelow, this.company, tuneButton, moreButton, this.tourButton, this.sceneButton);
    this.toy = this.scope.own(new ViewControl(options.views, session, () => { if (this.toy?.open && !this.wide) { this.panels?.close(); this.hint(null); } this.fitted(); }));
    this.root = h('div', { class: 'hud' }, top, this.toy.opener, this.toy.card, this.dock, this.toast);
    parent.append(this.root);
    this.scope.defer(() => { window.clearTimeout(this.toasting); this.root.remove(); delete parent.dataset.tier; parent.inert = false; });
    this.panels = this.scope.own(new Panels(this.root));

    this.finder = this.scope.own(new Viewfinder({
      parent, session, presets: PRESETS, title: () => this.name.textContent ?? '', say: (text) => this.say(text), hint: (text) => this.hint(text), left: () => this.photo.focus({ preventScroll: true }),
      // Every pixel is drawn with all its passes at once, which a phone has less memory for.
      pixels: () => Math.min(engine.signals.mobile || engine.signals.headset ? 1.5e6 : 4e6, engine.features.maxPixels),
    }));
    this.panels.onChange.add(() => { if (this.panels.active) { this.hint(null); if (!this.wide) this.toy.close(); } this.fitted(); });
    this.scope.listen(window, 'resize', () => this.fitted());
    this.scope.listen(window, 'keydown', (event) => this.key(event as KeyboardEvent));
    this.scope.listen(document, 'fullscreenchange', () => this.showFull());
    this.showFull();
    // Phones and headsets have no third tier, see resolveFeatures.
    const choices: [string, string][] = [['auto', 'Auto'], ['0', 'Tier 0'], ['1', 'Tier 1'], ...(engine.signals.mobile || engine.signals.headset ? [] : [['2', 'Tier 2'] as [string, string]])];
    const pick = <T extends string>(all: readonly (readonly [T, string])[], into: Map<T, HTMLButtonElement>, label: string, choose: (id: T) => void): HTMLElement => h('div', { class: 'segment wide', role: 'group', 'aria-label': label }, ...all.map(([id, name]) => { const b = h('button', { type: 'button', 'aria-pressed': 'false', on: { click: () => choose(id) } }, h('span', null, name)); into.set(id, b); return b; }));
    this.settings = this.panels.add('picture', 'Picture', [tuneButton], 'dock', [
      h('h3', null, 'Quality'), pick(choices, this.tiers, 'Quality', (id) => engine.quality.setManual(id === 'auto' ? null : toTier(id))), this.why,
      h('h3', null, 'Tone mapping'), pick([['agx', 'AgX'], ['aces', 'ACES']] as const, this.tones, 'Tone mapping', (name) => this.setTone(name)),
      h('h3', null, 'Effects'), this.effects,
      h('h3', null, 'Performance'), this.stats,
    ], () => this.measure());
    this.panels.add('rooms', 'Rooms', [roomsButton, roomsBelow], 'top', [this.rooms]);
    this.panels.add('about', 'About', [this.help.tool], 'top', [this.about]);
    this.panels.add('more', 'More', [moreButton], 'dock', [h('div', { class: 'more-list' },
      ...([['rooms', h('span', null, 'Rooms'), 'rooms'], ['tune', h('span', null, 'Picture and quality'), 'picture'], ['help', this.help.row, 'about']] as const).map(([mark, name, id]) => h('button', { type: 'button', class: 'row', on: { click: () => this.panels.get(id)?.show() } }, icon(mark), name)),
      h('button', { type: 'button', class: 'row', on: { click: () => { this.panels.close(); options.share(); } } }, icon('share'), h('span', null, 'Share this view')), this.things.row, this.full.row, this.ways.next, this.ways.previous, this.gallery)]);

    this.panels.add('things', 'Things to look at', [this.things.tool], 'top', [h('div', { class: 'rooms' })]);
    this.setThings(null);

    if (session.nav.canTilt) {
      const box = h('input', { type: 'checkbox', role: 'switch', on: { change: () => void session.nav.setTilt(box.checked).then((on) => { if (box.checked && !on) this.say('This phone does not say how it is held.'); box.checked = on; }) } });
      this.panels.get('more')!.body.append(h('label', { class: 'switch' }, h('span', null, 'Look around by turning the phone'), box));
    }
    this.scope.defer(session.nav.onCommand((command) => {
      if (command !== 'light') return false;
      session.setTime(PRESETS[(PRESETS.findIndex((p) => p.id === session.time) + 1) % PRESETS.length]!.id);
      return true;
    }));

    this.setTone(options.tone);
    this.scope.defer(engine.quality.subscribe(() => this.showQuality()));
    this.showQuality();
    const timer = window.setInterval(() => this.measure(), 500);
    this.scope.defer(() => window.clearInterval(timer));
  }

  /** Buttons for the headsets and phones that can use them; an empty list takes them away. */
  setImmersive(entries: readonly { icon: IconName; label: string; press(): void }[]): void {
    fill(this.xr, ...entries.map(({ icon: mark, label, press }) => button({ icon: mark, label, class: 'tool', 'data-xr': true, press })));
    this.panels.get('more')?.body.querySelectorAll('[data-xr]').forEach((row) => row.remove());
    this.full.row.after(...entries.map(({ icon: mark, label, press }) => h('button', { type: 'button', class: 'row', 'data-xr': true, on: { click: () => { this.panels.close(); press(); } } }, icon(mark), h('span', null, label))));
  }

  /** Do not offer a second session while the first is handing the screen back. Includes More on phones. */
  setImmersiveBusy(busy: boolean): void {
    this.root.querySelectorAll<HTMLButtonElement>('button[data-xr]').forEach((button) => { button.disabled = busy; });
  }

  /** Under the cover nothing here can be reached, and the heading of the page is the one of the cover. */
  setCovered(covered: boolean): void {
    const { parent } = this.options, name = h(covered ? 'p' : 'h1', { class: 'hud-name' }, this.name.textContent);
    if (covered && !parent.inert) this.before = document.activeElement;
    parent.inert = covered;
    // Whoever goes on with the keyboard finds it where it was.
    if (!covered && document.activeElement === document.body && this.before instanceof HTMLElement) this.before.focus({ preventScroll: true });
    this.name.replaceWith(name);
    this.name = name;
  }

  setPlace({ name, what, line, label, next, previous, small, links }: HudPlace): void {
    const about = `About this ${what}`, gallery = galleryWay(what);
    this.mark.href = this.gallery.href = gallery.href;
    this.mark.title = gallery.label;
    fill(this.gallery, icon('rooms'), h('span', null, gallery.label));
    this.what = what;
    this.name.textContent = name;
    this.dock.setAttribute('aria-label', what === 'office' ? 'Office' : 'Home');
    this.photo.title = `Take a picture of this ${what}`;
    this.help.tool.title = this.help.row.textContent = about;
    this.help.tool.setAttribute('aria-label', about);
    this.panels.get('about')!.name(about);
    fill(this.line, line, line && label ? ' ' : null, label && h('span', { class: 'hud-label' }, label));
    this.line.hidden = !line && !label;
    this.nextHome.hidden = next === null;
    if (next) { this.nextHome.href = next.href; fill(this.nextHome, h('span', null, `Next ${next.what}`), icon('arrow')); this.nextHome.title = next.name; this.nextHome.setAttribute('aria-label', `Next ${next.what}, ${next.name}`); }
    for (const [way, to, word, mark] of [[this.ways.next, next, 'Next', 'arrow'], [this.ways.previous, previous, 'Previous', 'left']] as const) {
      way.hidden = to === null;
      if (to) { way.href = to.href; fill(way, icon(mark), h('span', null, `${word} ${to.what}: ${to.name}`)); }
    }
    const file = h('input', { type: 'file', multiple: true, accept: '.json,application/json,.glb,.gltf,.bin,.ktx2,.png,.jpg,.jpeg,.webp', class: 'vh', id: 'spec-file', on: { change: () => { const own = [...file.files ?? []]; file.value = ''; if (own.length > 0) this.options.openFiles(own); } } });
    fill(this.about,
      h('div', { class: 'about-ways' }, link(links.core, 'Buy Companion Core', { class: 'btn primary', icon: 'out' }), link(links.download, 'Download Companion', { icon: 'out' }), link(links.docs, 'Read the docs', { icon: 'out' }), link(gallery.href, gallery.label, { icon: 'arrow' }), link(links.site, 'ci.computer', { icon: 'out' })),
      ...small.map((text) => h('p', { class: 'fine' }, text)),
      !small.some(text => text.includes('Product names, logos and brands')) &&
        h('p', { class: 'fine' }, 'Product names, logos and brands are the property of their owners. Naming them does not imply endorsement.'),
      h('p', { class: 'about-legal' }, link(links.privacy, 'Privacy', { class: 'more-link' }), link(links.terms, 'Terms', { class: 'more-link' })),
      h('h3', { class: 'keys-title' }, 'Keyboard'), h('dl', { class: 'keys' }, ...keysFor(document.fullscreenEnabled, next !== null, what).flatMap(([keys, use]) => [h('dt', null, h('kbd', null, keys)), h('dd', null, use)])),
      h('h3', null, 'Your own home'), h('p', { class: 'hint' }, 'Drop a HomeSpec JSON file on the page, paste its text, or choose it here. It is read on this device and sent nowhere.'), file, h('label', { class: 'btn', for: 'spec-file' }, icon('plus'), h('span', null, 'Choose a file')));
  }

  /** The home itself: its little house, the places its plan names, and its rooms by storey. */
  setHome(plan: HomePlan): void {
    const { views } = this.options, go = (name: string, press: () => void, room?: string): HTMLElement => h('li', null, h('button', { type: 'button', class: 'room', 'data-room': room, on: { click: () => { if (!this.wide) this.panels.close(); press(); } } }, name));
    this.toy.setHome(plan, this.what);
    fill(this.rooms, h('h3', null, 'Outside'), h('ul', null, go(`The whole ${this.what}`, () => views.choose('whole'))),
      ...(plan.views ? [h('h3', null, 'Places'), h('ul', null, ...plan.views.map((place) => go(place.name, () => { views.visit(place).catch(console.error); })))] : []),
      ...storeys(plan.rooms, ownRooms(plan), plan.storeys).flatMap(({ name, rooms }) => [h('h3', null, name), h('ul', null, ...rooms.map((r) => go(r.name, () => this.options.goToRoom(r.id), r.id)))]));
  }
  /** Marks the room the visitor is in. */
  setRoom(id: string | null): void { this.toy.setRoom(id); for (const b of this.rooms.querySelectorAll<HTMLElement>('[data-room]')) if (b.dataset.room === id) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); }

  /** A list of what one can go up to; null where there is none. */
  setThings(list: readonly Child[] | null): void { for (const b of [this.things.tool, this.things.row]) b.hidden = list === null; const box = this.panels.get('things')?.body.firstElementChild; if (box instanceof HTMLElement) fill(box, ...(list ?? [])); }

  /** What the tour's button says; without a tour there is none. */
  setTour(label: string | null): void { this.tourButton.hidden = label === null; this.tourLabel.textContent = label; }
  /** Whether people act something out here. */
  setScenes(some: boolean): void { this.sceneButton.hidden = !some; }
  /** Gives the keyboard to the tour's button. */
  focusTour(): void { this.tourButton.focus({ preventScroll: true }); }
  /** Gives the keyboard to the button of the rooms, or to what lies over it on a phone. */
  focusRooms(): void { if (this.toy.open && !this.wide) this.toy.focus(); else this.panels.get('rooms')!.back(); }

  say(text: string): void {
    this.hinting = false;
    this.toast.textContent = text;
    this.toast.dataset.shown = 'true';
    window.clearTimeout(this.toasting);
    this.toasting = window.setTimeout(() => { delete this.toast.dataset.shown; }, 2000 + text.length * 55);
  }
  /** Says what helps right now. It goes as soon as something else comes up, and null takes it back. */
  hint(text: string | null): void {
    if (text !== null) { this.say(text); this.hinting = true; return; }
    if (!this.hinting) return;
    window.clearTimeout(this.toasting);
    delete this.toast.dataset.shown;
  }

  /** Closes what lies over the home. Returns whether there was something. */
  close(): boolean { return this.finder.close() || this.panels.close() || this.toy.close(); }

  /** The page covers more of the home now, or less. */
  fitted(): void {
    const { parent } = this.options;
    parent.style.setProperty('--head', `${parent.querySelector<HTMLElement>('.hud-title')?.offsetHeight ?? 0}px`);
    for (const listener of [...this.onFit]) listener();
  }

  /** What the controls and a card about the home cover of the picture. */
  get insets(): Insets {
    const { innerWidth: w, innerHeight: height } = window, box = (selector: string): DOMRect | null => { const at = this.options.parent.querySelector(selector)?.getBoundingClientRect(); return at && at.width > 0 ? at : null; };
    const top = box('.hud-title')?.bottom ?? 0, who = box('.marks-who'), over = [box('.hud-dock, .tour-bar:not([hidden])'), box('.toy:not([hidden])'), box(":is([data-tour='ready'], [data-tour='moment']) .tour-card"), who && who.height > who.width ? who : null].filter((r) => r !== null);
    // In an upright window everything lies below the home, and in a wide one what is not a bar lies beside it.
    const below = over.filter((r) => height > w || r.width > w * 0.7 || r.height < 80), beside = over.filter((r) => !below.includes(r)), right = beside.filter((r) => r.left + r.right > w), left = beside.filter((r) => r.left + r.right <= w);
    return { top, right: w - Math.min(w, ...right.map((r) => r.left)), bottom: height - Math.min(height, ...below.map((r) => r.top)), left: Math.max(0, ...left.map((r) => r.right)) };
  }

  dispose(): void { this.onFit.clear(); this.scope.dispose(); }

  private get wide(): boolean { return window.matchMedia('(min-width: 768px) and (min-height: 501px)').matches; }

  private key(e: KeyboardEvent): void {
    if (inDialog()) return;
    // The tour, where there is one, has already closed what lay over it.
    if (e.key === 'Escape' && !e.defaultPrevented && this.close()) e.preventDefault();
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || walks(e) || (e.target instanceof Element && e.target.closest(TYPING))) return;
    const { parent } = this.options, key = e.key.toLowerCase(), way = key === 'n' ? this.ways.next : key === 'p' ? this.ways.previous : null;
    if (key === 't' && !this.things.tool.hidden && !parent.inert && parent.dataset.photo === undefined) this.panels.get('things')?.toggle();
    else if (key === 'f' && document.fullscreenEnabled) this.toggleFull();
    // Not while a home is on its way, and not out of a picture that someone is about to take.
    else if (way?.hidden === false && !parent.inert && parent.dataset.photo === undefined) way.click();
  }

  /** Fills the screen with the page, or gives the rest of it back. */
  private toggleFull(): void {
    (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => this.say('This browser does not allow full screen here.'));
  }
  /** The browser has a key and a gesture of its own to leave full screen, so what is shown follows the browser. An iPhone has no full screen, and a page inside another one only where that allows it. */
  private showFull(): void {
    const { tool, row } = this.full, on = !!document.fullscreenElement, label = on ? 'Leave full screen' : 'Full screen';
    for (const b of [tool, row]) { b.hidden = !document.fullscreenEnabled; fill(b, icon(on ? 'window' : 'full'), b === row && h('span', null, label)); }
    tool.setAttribute('aria-label', label);
    tool.title = label;
  }

  private setTone(name: ToneMappingName): void { this.options.session.setToneMapping(name); for (const [id, b] of this.tones) b.setAttribute('aria-pressed', String(id === name)); }

  private showQuality(): void {
    const { engine, session } = this.options, { tier, manual, reason } = engine.quality.state;
    for (const [id, b] of this.tiers) b.setAttribute('aria-pressed', String(id === (manual === null ? 'auto' : String(manual))));
    this.options.parent.dataset.tier = String(tier);
    this.why.textContent = manual === null ? `Tier ${tier} on this device: ${reason}.` : tier === 0 ? 'The light tier: direct rendering, no post passes.' : tier === 1 ? 'Adds ambient occlusion, pool reflections and bloom.' : 'Adds contact shadows, traced reflections, mist and temporal anti-aliasing.';
    const effects = session.effects, key = effects.join();
    if (key === this.shownEffects) return;
    this.shownEffects = key;
    fill(this.effects, ...effects.map((name) => this.toggle(name)));
  }
  private toggle(name: Effect): HTMLElement {
    const { session } = this.options, box = h('input', { type: 'checkbox', role: 'switch', checked: !session.effectsOff.has(name), on: { change: () => session.setEffect(name, box.checked) } });
    return h('label', { class: 'switch' }, h('span', null, EFFECTS[name]), box);
  }

  private measure(): void {
    if (!this.settings.open || document.hidden) return;
    const { engine, session } = this.options, { fps, frameMs, worstMs } = engine.monitor.stats, { renderScale } = engine.quality.state, rows: [string, string][] = session.resting
      ? [['Frames', 'Resting: nothing moves']] : [['Frames', `${fps.toFixed(0)} per second`], ['Frame time', `${frameMs.toFixed(1)} ms, 95% under ${worstMs.toFixed(1)} ms`]];
    rows.push(['Drawn', `${session.drawn.draws} calls, ${(session.drawn.triangles / 1000).toFixed(0)}k triangles`], ['Resolution', `${Math.round(renderScale * 100)}%, ${engine.renderer.domElement.width} x ${engine.renderer.domElement.height}`], ['Graphics', engine.signals.backend === 'webgpu' ? 'WebGPU' : 'WebGL 2']);
    fill(this.stats, ...rows.flatMap(([name, value]) => [h('dt', null, name), h('dd', null, value)]));
  }
}

const toTier = (id: string): Tier | null => { const n = Number(id); return isTier(n) ? n : null; };
