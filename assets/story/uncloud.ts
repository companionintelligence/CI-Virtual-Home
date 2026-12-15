// The same comparisons, questions and outcomes appear in the gallery, demo and portrait films.
// Source checked 14 Dec 2026. Only these specific workflows are compared.
import type { showcase } from '../showcase.js';

export const hubAlternatives = 'https://hub.ci.computer/store?category=alternatives';
export const stories = {
  aurora: {
    app: 'Home Assistant', alternative: 'Google Home', slug: 'home-assistant',
    question: 'Can the lights dim without the cloud?',
    action: 'Start movie night', payoff: 'One tap runs the whole scene at home.',
  },
  lakecabin: {
    app: 'Frigate', alternative: 'Ring', slug: 'frigate',
    question: 'Who showed up at the lake?',
    action: 'Check the camera', payoff: 'Two swans. The clip stays on your Core.',
  },
  mesamariposa: {
    app: 'AudioMass', alternative: 'Adobe Audition', slug: 'audiomass',
    question: 'Can you cut the count-in?',
    action: 'Trim the record', payoff: 'Edit the recording in your browser.',
  },
  'studio-loft': {
    app: 'ComfyUI', alternative: 'Midjourney', slug: 'comfyui',
    question: 'Which paper makes the red pop?',
    action: 'Compare three proofs', payoff: 'Try a local workflow with your own art.',
  },
  seraphine: {
    app: 'Paperless-ngx', alternative: 'Google Drive', slug: 'paperless',
    question: 'When was the piano last tuned?',
    action: 'Search for “tuning”', payoff: 'Two receipts, found on your own server.',
  },
} as const satisfies Record<typeof showcase[number]['id'], {
  app: string; alternative: string; slug: string; question: string; action: string; payoff: string;
}>;
