import type { Tier } from '../core/tiers';
import type { HomeView } from '../scene/OpenHome';
import type { LightingPreset } from '../scene/SkyAndLightingSystem';

/** What an address asks the page to show. Everything else in it, such as the tags of a campaign, is left alone. */
export interface Address {
  /** A scene to play; older links only say that there is to be one. */ scene: string | null; roleplay?: boolean;
  home: string | null; office: string | null; family: string | null; beat: string | null; member: string | null; app: string | null;
  /** Where a custom home's file is. */ spec: string | null;
  /** A time of day: a preset, or an hour. */ time: LightingPreset | number | null;
  /** How the home is opened; null when it stands whole. */ view: HomeView | null;
  /** A room to put in front of an opened home, or to begin in. */ room: string | null;
  /** What to try of the company's own apps. */ demo: string | null;
  /** False where the address asks for a home without companions. */ people: boolean;
  /** A quiet picture inside another page. */ embed: boolean;
  webgl: boolean;
  /** The quality of the picture, for this visit only. */ quality: Tier | null;
}

const ID = /^[a-z0-9][a-z0-9-]{0,63}$/i, ROOM = /^[a-z0-9][a-z0-9.-]{0,63}$/i;
/** The parameters that are the page's own. The last ones are of the player before this one and say nothing any more, so they are not carried on. */
const OWN: readonly string[] = ['home', 'house', 'roleplay', 'scene', 'office', 'family', 'beat', 'member', 'app', 'spec', 'tod', 'view', 'storey', 'cut', 'room', 'demo', 'people', 'play', 'embed', 'mode', 'shot', 't', 'lighting', 'planner'];
/** Those a shared link never passes on: where this visitor came from. */
const PASSING = /^(utm_\w+|fbclid|ttclid|gclid|msclkid|entry|renderer|q)$/;
/** The times of day by name, with the names older links use. */
const TIMES: Record<string, LightingPreset> = {
  'overcast-morning': 'overcast-morning', 'bright-midday': 'bright-midday', 'golden-hour': 'golden-hour', 'blue-hour': 'blue-hour', 'rainy-afternoon': 'rainy-afternoon',
  morning: 'overcast-morning', day: 'bright-midday', golden: 'golden-hour', dusk: 'blue-hour', night: 'blue-hour', rain: 'rainy-afternoon',
};

/** The coastal home is what the page shows when an address names no other, and it may be named as well. */
const COAST = 'coastal-hillside';

/** A name out of an address. `constructor` and its like are none: every list has something under those. */
const id = (value: string | null, shape = ID): string | null => (value !== null && shape.test(value) && !(value in {}) ? value : null);

/** `x:0.42`: a cut across x, with everything before 42 percent of the home left standing; `-x:0.42` leaves what is past it. Seen from above, that would be the roof alone, so with y the sign says nothing. */
const CUT = /^(-?)([xyz]):(0?\.\d+|[01](?:\.0*)?)$/;
const share = (n: number): number => Math.round(n * 100) / 100;
/** The storey counts from 0 at the lowest one. */
function viewOf(q: URLSearchParams): HomeView | null {
  const mode = q.get('view'), storey = q.get('storey') ?? '', cut = CUT.exec(q.get('cut') ?? '');
  if (mode === 'floors') return { mode };
  if (mode === 'dollhouse') return { mode, ...(/^\d$/.test(storey) && { storey: Number(storey) }) };
  return mode === 'cut' ? { mode, ...(cut && { cut: { axis: cut[2] as 'x' | 'y' | 'z', at: share(Number(cut[3])), flip: cut[1] === '-' && cut[2] !== 'y' } }) } : null;
}
const written = ({ mode, storey, cut }: HomeView): [string, string][] => (mode === 'whole' ? [] : [['view', mode], ...(mode === 'dollhouse' && storey !== undefined ? [['storey', String(storey)] as [string, string]] : []), ...(mode === 'cut' && cut ? [['cut', `${cut.flip ? '-' : ''}${cut.axis}:${share(cut.at)}`] as [string, string]] : [])]);

export function readAddress(search: string): Address {
  const q = new URLSearchParams(search), tod = q.get('tod')?.trim().toLowerCase() ?? '', hour = tod === '' ? NaN : Number(tod), office = id(q.get('office')), home = id(q.get('home') ?? q.get('house'));
  return {
    scene: id(q.get('scene')), ...(q.get('roleplay') === '1' && { roleplay: true }),
    home: office || home === COAST ? null : home, office, family: id(q.get('family')), beat: id(q.get('beat')), member: id(q.get('member')), app: id(q.get('app')), spec: q.get('spec')?.trim() || null,
    time: Number.isFinite(hour) ? Math.min(24, Math.max(0, hour)) : Object.hasOwn(TIMES, tod) ? TIMES[tod]! : null, view: viewOf(q), room: id(q.get('room'), ROOM), demo: id(q.get('demo')), people: q.get('people') !== '0', embed: q.has('embed') && q.get('embed') !== '0', webgl: q.get('renderer') === 'webgl',
    quality: /^[012]$/.test(q.get('q') ?? '') ? Number(q.get('q')) as Tier : null,
  };
}

/** What a visitor is looking at, for the address bar and for a link. */
export interface Here { scene?: string | null; home?: string | null; office?: string | null; family?: string | null; beat?: string | null; member?: string | null; app?: string | null; time?: LightingPreset | number | null; spec?: string | null; view?: HomeView | null; room?: string | null; demo?: string | null; people?: boolean }

function compose(here: Here, base: string, keep: (key: string) => boolean): string {
  const url = new URL(base), rest = [...url.searchParams].filter(([key]) => !OWN.includes(key) && keep(key));
  const own = ([['home', here.home], ['office', here.office], ['family', here.family], ['beat', here.beat], ['scene', here.scene], ['member', here.member], ['app', here.app], ['tod', typeof here.time === 'number' ? String(Math.round(here.time * 100) / 100) : here.time], ['spec', here.spec]] as const).flatMap(([key, value]): [string, string][] => (value ? [[key, value]] : []));
  // A colon needs no code in an address, and an address is there to be read.
  url.search = new URLSearchParams([...own, ...(here.view ? written(here.view) : []), ...(here.room ? [['room', here.room]] : []), ...(here.demo ? [['demo', here.demo]] : []), ...(here.people === false ? [['people', '0']] : []), ...rest]).toString().replace(/(cut=-?[xyz])%3A/, '$1:');
  if (!/^(village|city)$/.test(url.searchParams.get('harbour') ?? '') || !/^#(?:festival(?:-(?:shed|charts|bakery|garden))?|(?:meet|uncloud)-(?:rose|liv|felix|hugo|nadia|nell))$/.test(url.hash)) url.hash = '';
  return url.href;
}
/** The address for the bar: the visitor's place, and every parameter that is not the page's own. */
export const addressOf = (here: Here, base: string): string => compose(here, base, () => true);
/** The same place, for someone else. */
export const linkTo = (here: Here, base: string): string => compose(here, base, (key) => !PASSING.test(key));

/** Where a file of this site is, given its address as it is seen from `base`. Null for every other address: what a link brings is shown under this site's name, so it has to be this site's own. */
export function ownFile(address: string, base: string): string | null {
  let url: URL;
  try { url = new URL(address, base); } catch { return null; }
  // A blob has the origin of the page that made it, and a name before the host is there to make an address look like another one.
  const { origin, protocol } = new URL(base);
  return url.origin === origin && url.protocol === protocol && url.username === '' && url.password === '' ? url.href : null;
}
