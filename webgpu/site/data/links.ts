// Where the site sends a visitor. The first six are the repository's own list and are written exactly as it has them.
import { LINKS } from '../../../scripts/portal-pages.mts';
import { hubAlternatives } from '../../../assets/story/uncloud.ts';

export const SITE = 'https://homes.ci.computer/';
export const COMPANY = 'Companion Intelligence';
export const links = {
  ...LINKS,
  hub: 'https://ci.computer/hub',
  memory: 'https://ci.computer/memory',
  scan: 'https://ci.computer/scan',
  compass: 'https://ci.computer/compass',
  stick: 'https://ci.computer/store/p/server-on-a-stick',
  store: 'https://hub.ci.computer/store',
  alternatives: hubAlternatives,
} as const;
