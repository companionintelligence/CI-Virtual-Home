// The same comparisons, questions and outcomes appear in the gallery, demo and portrait films.
// Source checked 16 Dec 2026. Only these specific workflows are compared.
import type { showcase } from '../showcase.js';

export const hubAlternatives = 'https://hub.ci.computer/store?category=alternatives';
export const compareLabel = 'Compare alternatives';
export const compareDestination = 'Browse alternatives in the Companion Hub store';

/** Category links are separate from app listings and never carry visitor campaign IDs. */
export function alternativesLink(cls: string, label = compareLabel) {
  const link = document.createElement('a');
  link.className = cls;
  link.href = hubAlternatives;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  link.title = compareDestination;
  link.setAttribute('aria-label', label.replace(/\.$/, '') + '. ' + compareDestination + ' (opens in a new tab)');
  return link;
}

export const stories = {
  aurora: {
    person: 'Mats', app: 'Home Assistant', alternative: 'Google Home', slug: 'home-assistant',
    question: 'Movie night without a cloud account?',
    action: 'Start movie night', payoff: 'Lights down, curtains closed. A preview of movie night at home.',
  },
  lakecabin: {
    person: 'Noor', app: 'Frigate', alternative: 'Ring', slug: 'frigate',
    question: 'What moved in the reeds?',
    action: 'Check the camera', payoff: '7:14 AM. Two swans. The recording stays on Noor’s Core.',
  },
  mesamariposa: {
    person: 'Ravi', app: 'AudioMass', alternative: 'Adobe Audition', slug: 'audiomass',
    question: 'Can you trim just the two taps?',
    action: 'Trim the sample', payoff: 'Compare the trim with the original. The edit happens in your browser.',
  },
  'studio-loft': {
    person: 'Ximena', app: 'ComfyUI', alternative: 'Midjourney', slug: 'comfyui',
    question: 'Same artwork. Which paper?',
    action: 'Compare three samples', payoff: 'Three illustrated samples. Choose a paper to explore.',
  },
  seraphine: {
    person: 'John', app: 'Paperless-ngx', alternative: 'Google Drive', slug: 'paperless',
    question: 'Who last tuned Jean’s piano?',
    action: 'Find the tuning invoices', payoff: 'Brightwater’s October invoice. John can check before calling.',
  },
} as const satisfies Record<typeof showcase[number]['id'], {
  person: string; app: string; alternative: string; slug: string; question: string; action: string; payoff: string;
}>;
