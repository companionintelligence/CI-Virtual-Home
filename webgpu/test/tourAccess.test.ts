import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { disclosure, type Listing } from '../../assets/story/app-stories';
import { TellCard } from '../src/life/TellCard';
import { accessCard } from '../src/player/access';
import { stopCard } from '../src/player/cards';
import type { Beat, Story, StoryIndex } from '../src/player/story';
import { CompanionCard } from '../src/ui/CompanionCard';
import { appLogo, comparison } from '../src/ui/appMarks';
import hubLogos from '../src/ui/hubLogos.json';
import serviceLogos from '../src/ui/serviceLogos.json';
import { openPage } from './support/page';

const read = <T>(name: string): T => JSON.parse(readFileSync(join(import.meta.dirname, '../public/stories', name + '.json'), 'utf8'));
const { access, links, places } = read<StoryIndex>('index');
const stories = places.map((p) => read<Story>(p.story));
const labels = new Map(read<{ apps: Listing[] }>('../../../content/story/hub-listings').apps.map((app) => [app.id, disclosure(app)]));
const compare = 'https://hub.ci.computer/store?category=alternatives';

function render(story: Story, beat: Beat, hold: (on: boolean) => void): HTMLElement {
  return beat.told ? new TellCard(story, beat, { access, read: hold }).element : stopCard(story, beat, { access, links, more: hold, activity: vi.fn() });
}

beforeEach(() => { openPage(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('who gets access in a guided tour', () => {
  it('keeps the Hub and alternative names readable and decorative marks local', () => {
    const notion = comparison('Confluence or Notion') as HTMLElement;
    expect(notion.textContent).toBe(', alternative to Confluence or Notion');
    const logos = notion.querySelectorAll('img');
    expect(logos).toHaveLength(1);
    expect(logos[0].getAttribute('src')).toBe('portal/services/notion.svg');
    expect(logos[0].getAttribute('alt')).toBe('');
    expect(appLogo('https://unlisted.invalid')).toBeNull();
    expect(appLogo('constructor')).toBeNull();
    expect((comparison('Unlisted') as HTMLElement).querySelector('img')).toBeNull();
  });

  it('only shows exact, enabled comparison marks with approved files', () => {
    const services = read<{services: { name: string; id: string; aliases: string[]; mark: {
      mode: string; logoAllowed: boolean; cleared: boolean; ownedKind: string;
    } }[]}>('../../../content/story/services').services;
    const allowed = services.filter(({ mark }) => mark.mode === 'logo' && mark.logoAllowed && mark.cleared && mark.ownedKind === 'exact');
    expect(serviceLogos).toEqual(Object.fromEntries(allowed.flatMap(s =>
      [s.name, ...s.aliases].map(name => [name, 'portal/services/' + s.id + '.svg']))));
    for (const path of new Set(Object.values(serviceLogos))) {
      const svg = readFileSync(join(import.meta.dirname, '../..', path), 'utf8');
      expect(svg).not.toMatch(/<(?:script|image|foreignObject)|\bhref\s*=|\bon\w+\s*=/i);
    }
    for (const path of Object.values(hubLogos)) {
      expect(path).toMatch(/^(?:portal\/apps|app-icons)\/[\w./-]+\.webp$/);
      const root = path.startsWith('portal/') ? '../..' : '../public';
      expect(readFileSync(join(import.meta.dirname, root, path)).toString('ascii', 8, 12)).toBe('WEBP');
    }
  });

  it('retains the actual Hub label including tracking for every named app in every home and office', () => {
    expect(stories.filter((s) => s.kind === 'family')).toHaveLength(36);
    expect(stories.filter((s) => s.kind === 'office')).toHaveLength(8);
    for (const story of stories) {
      const stops = story.beats.filter((b) => b.apps?.length);
      expect(stops.length, story.id).toBeGreaterThan(0);
      for (const beat of stops) {
        const card = accessCard(access, story, beat)!;
        const apps = [...card.querySelectorAll('.access-app')];
        expect(apps).toHaveLength(beat.apps!.length);
        beat.apps!.forEach((app, i) => {
          expect(Object.hasOwn(hubLogos, app.id), app.id).toBe(true);
          expect(apps[i]!.querySelector('img.app-logo')?.getAttribute('alt')).toBe('');
          expect(labels.has(app.id), app.id).toBe(true);
          expect(apps[i]!.textContent, app.id).toContain(labels.get(app.id)!);
          expect(apps[i]!.querySelector('a')!.href).toBe(`${links.store}/${encodeURIComponent(app.id)}`);
        });
        expect(card.querySelector('a.btn')!.getAttribute('href')).toBe(compare);
        for (const link of card.querySelectorAll('a')) {
          expect(link.hasAttribute('data-campaign')).toBe(false);
          expect(link.getAttribute('rel')).toBe('noopener noreferrer');
          expect(link.getAttribute('target')).toBe('_blank');
        }
      }
    }
  });

  it.each([
    ['brennan', 'office-draft', 'Apps & privacy', 'Sally', 'Hermes'],
    ['agency-printworks', 'desk-dropgate', 'Apps & privacy', '', 'Dropgate'],
    ['chaudhry', 'at-three-they-change', 'Read & explore', 'Noor', 'Frigate'],
  ])('lets a visitor narrow a prompt in %s, without a request or a saved choice', (id, stop, label, who, app) => {
    const request = vi.fn(), save = vi.fn(), hold = vi.fn();
    vi.stubGlobal('fetch', request);
    vi.stubGlobal('localStorage', { setItem: save });
    vi.stubGlobal('sessionStorage', { setItem: save });
    const story = stories.find((s) => s.id === id)!, beat = story.beats.find((b) => b.id === stop)!;
    const card = render(story, beat, hold), toggle = card.querySelector<HTMLButtonElement>('.more-toggle')!;
    expect(toggle.textContent).toBe(label);
    toggle.click();
    expect(hold).toHaveBeenCalledWith(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const box = card.querySelector('.access')!, prompt = box.querySelector('.access-prompt')!, note = prompt.textContent!;
    expect(box.textContent).toContain(app);
    if (who) {
      const owner = story.people!.find((p) => p.name === who)!;
      expect(box.textContent).toContain(owner.agent!.limits);
      expect(note).not.toContain(owner.name);
    } else expect(box.querySelector('.access-rules')).toBeNull();
    const [local, cloud, scene] = box.querySelectorAll('button');
    expect(local!.getAttribute('aria-pressed')).toBe('true');
    expect(note).not.toContain(beat.body);
    cloud!.click();
    expect(box.querySelector('.access-result')!.textContent).toContain('provider would receive only the question');
    scene!.click();
    expect(prompt.textContent).toContain(beat.body);
    expect(box.querySelector('.access-result')!.textContent).toContain('and the scene text');
    scene!.click();
    expect(prompt.textContent).toBe(note);
    expect(render(story, beat, hold).querySelector('.access-route')!.querySelector('button')!.getAttribute('aria-pressed')).toBe('true');
    toggle.click();
    expect(hold).toHaveBeenLastCalledWith(false);
    expect(toggle.textContent).toBe(label);
    expect(request).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it('keeps the privacy switch in reach and restores the place in the story', () => {
    const story = stories.find(s => s.id === 'agency-printworks')!;
    const card = render(story, story.beats.find(b => b.id === 'desk-dropgate')!, vi.fn());
    const area = card.querySelector<HTMLElement>('.card-scroll')!;
    const toggle = card.querySelector<HTMLButtonElement>('.more-toggle')!;
    expect(area.contains(toggle)).toBe(false);
    const app = card.querySelector<HTMLElement>('.stop-app')!;
    expect(app.hidden).toBe(true);
    area.scrollTop = 136;
    toggle.click();
    expect(area.scrollTop).toBe(0);
    expect(toggle.textContent).toBe('Back to story');
    expect(app.hidden).toBe(false);
    expect(app.textContent).toBe('Dropgate');
    expect(card.querySelector('.more-body')!.hasAttribute('hidden')).toBe(false);
    area.scrollTop = 380;
    toggle.click();
    expect(area.scrollTop).toBe(136);
    expect(toggle.textContent).toBe('Apps & privacy');
  });

  it('brings new guide replies into view but preserves the reader’s position on redraw', () => {
    const host = document.createElement('main');
    document.body.append(host);
    const card = new CompanionCard(host, { press: vi.fn(), close: vi.fn(), meet: vi.fn() });
    const talk = { name: 'Kit', whose: 'Sam’s companion', title: 'The workshop', says: 'Hello', hue: 160,
      step: null, asks: [{ id: 'companion:ask-do', label: 'What do you do?' }], ways: [], small: ['Written dialogue'] };
    card.show(talk);
    const pane = host.querySelector<HTMLElement>('.card-scroll')!;
    Object.defineProperty(host.querySelector('.card')!, 'isConnected', { value: true });
    pane.scrollTop = 180;
    card.show(talk);
    expect(pane.scrollTop).toBe(180);
    card.show({ ...talk, says: 'I find the receipts for the workshop.' });
    expect(pane.scrollTop).toBe(0);
    const start = { id: 'companion:story', label: 'Choose an ending' }, avatar = { id: 'companion:shape', label: 'Show avatar' };
    card.show({ ...talk, asks: [start, ...talk.asks], ways: [avatar] });
    expect([...host.querySelector('.company-asks')!.querySelectorAll('button')].map(b => b.textContent)).toEqual(['Choose an ending', 'Show avatar', 'What do you do?']);
    expect([...host.querySelectorAll('button')].filter(b => b.getAttribute('data-id') === 'companion:shape')).toHaveLength(1);
    expect(host.querySelector('.company-whose')!.textContent).toContain('Scripted');
  });

  it('leaves older tour indexes and scenes without software alone', () => {
    const story = stories.find((s) => s.kind === 'family')!;
    expect(accessCard(undefined, story, story.beats.find((b) => b.apps?.length)!)).toBeNull();
    expect(accessCard(access, story, story.beats.find((b) => !b.apps)!)).toBeNull();
  });
});
