import { profiles, residents, type Resident } from '@opencompanion/harbour';
import { h, icon, type Child } from '../ui/dom';
import type { District } from './layout';
import { personas } from './personas';
import { festival, type Festival } from './festival';
import './guide.css';

const key = 'lantern-quay:guide:1';
type Path = Resident | 'festival' | 'walk' | 'skip';
type Page = 'welcome' | 'people' | 'festival' | 'walk';

function face(id: Resident) {
  return h('img', { class: 'guide-face', src: './quay/' + id + '.webp', alt: '' });
}

/** A short route into the actual story. Back and Skip never select a chapter,
 * enable a provider or alter a choice. The only preference is one local bit. */
export class QuayGuide {
  private dialog = h('dialog', { class: 'quay-guide', 'aria-labelledby': 'quay-welcome' });

  get seen() {
    try { return localStorage.getItem(key) === '1'; } catch { return false; }
  }

  open(district: District, trail: Festival, go: (path: Path) => void) {
    const dialog = this.dialog;
    if (dialog.open) return;
    const finish = (path: Path) => {
      try { localStorage.setItem(key, '1'); } catch { /* Guide stays available in private browsing. */ }
      dialog.close();
      dialog.remove();
      go(path);
    };
    const control = (id: string, css: string, click: () => void, ...children: Child[]) =>
      h('button', { type: 'button', class: css, 'data-act': 'guide:' + id, on: { click } }, ...children);
    const page = (step: Page) => {
      const first = step === 'welcome';
      const heading = h('h2', { id: 'quay-welcome', tabindex: -1, autofocus: true });
      const body = h('div', { class: 'guide-body' });
      const bar = h('div', { class: 'guide-bar' },
        first ? h('span', { class: 'guide-brand' }, h('img', { src: './brand/ci-mark.svg', alt: '', width: 23, height: 23 }), 'Companion Intelligence')
          : control('back', 'guide-text', () => page('welcome'), icon('left'), 'Back'),
        control('skip', 'guide-text', () => finish('skip'), 'Skip', icon('close')));
      const label = h('div', { class: 'guide-label' },
        h('span', { 'aria-hidden': true }, h('i'), h('i')),
        first ? 'Step 1 of 2' : 'Step 2 of 2');
      const option = (next: Exclude<Page, 'welcome'>, visual: Child, title: string, detail: string) =>
        control(next, 'guide-option', () => page(next), visual,
          h('span', null, h('strong', null, title), h('small', null, detail)), icon('arrow'));
      const primary = (id: 'walk' | 'festival', label: string) =>
        control('start:' + id, 'guide-start', () => finish(id), label, icon('arrow'));
      if (first) {
        heading.textContent = 'Lantern Quay';
        body.append(
          h('p', null, 'Where will you start in the ' + (district === 'city' ? 'port' : 'village') + '?'),
          option('festival', h('span', { class: 'guide-symbol' }, icon('scene')),
            trail.next ? 'Revisit the festival' : 'Join the festival',
            trail.next ? trail.current.name : 'Help Nell find the missing lantern.'),
          option('people', h('span', { class: 'guide-faces' }, face('rose'), face('felix')),
            'Meet a neighbour', 'Choose who to visit first.'),
          option('walk', h('span', { class: 'guide-symbol' }, icon('walk')),
            'Explore on my own', 'Learn to move, look and talk.'));
      } else if (step === 'people') {
        heading.textContent = 'Who’s your first stop?';
        body.append(h('p', null, 'Visit a neighbour and ask “How can I help?” You can play without connecting AI.'),
          h('div', { class: 'guide-cast' }, ...residents.map(id =>
            control('meet:' + id, 'guide-person', () => finish(id), face(id),
              h('span', null, h('strong', null, profiles[id].name), h('small', null, personas[id].role))))));
      } else if (step === 'festival') {
        const { name, host } = trail.current;
        heading.textContent = 'The Last Ferry';
        body.append(
          h('p', null, 'Follow the clues across the quay. See how neighbours use Core, Hub and the DIY Stick to put on the festival.'),
          h('div', { class: 'guide-chapter' }, face(host),
            h('div', null, h('small', null, trail.done ? 'Finale' : 'Chapter ' + (trail.next + 1) + ' of ' + festival.length),
              h('strong', null, name))),
          h('blockquote', null, '“' + trail.line() + '”'),
          primary('festival', trail.done ? 'Visit the finale' : 'Go to ' + profiles[host].name));
      } else {
        heading.textContent = 'Find your way';
        const touch = matchMedia('(any-pointer: coarse)').matches;
        const tip = (label: string, text: string) => h('li', null, h('strong', null, label), text);
        body.append(h('ul', null,
          tip('Walk', touch ? 'Drag the stick or tap the ground.' : 'Use W A S D or click the ground.'),
          tip('Look', 'Drag the view to look around.'),
          tip('Talk', touch ? 'Tap a neighbour.' : 'Click a neighbour.'),
          tip('Travel', 'Open Places to jump to a stop.')),
          primary('walk', 'Start exploring'));
      }
      dialog.dataset.step = step;
      dialog.replaceChildren(bar, label, heading, body);
      if (!dialog.open) {
        document.body.append(dialog);
        dialog.showModal();
      }
      dialog.scrollTop = 0;
      heading.focus({ preventScroll: true });
    };
    dialog.oncancel = e => {
      e.preventDefault();
      finish('skip');
    };
    page('welcome');
  }

  dispose() {
    this.dialog.close();
    this.dialog.remove();
  }
}
