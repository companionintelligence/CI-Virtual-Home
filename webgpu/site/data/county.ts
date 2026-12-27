// The county: where the forty-five places lie, on a sheet of 1400 by 1060, and Dunmere on one of its own. The towns and the lie of the land are the
// casting's; the coordinates are set by hand so that no two places touch. components/county.ts draws it.
import { homeById } from './homes.ts';
import { offices } from './directory.ts';
import { calledOf, cast, lifeAt, lives, pathOf, shownLives } from './lives.ts';
import { OFFICES_PUBLIC } from './status.ts';

export type XY = readonly [x: number, y: number];
export type Side = 'below' | 'right' | 'left';
export interface Place { id: string; town: string; at: XY; /** Where its name stands. */ side: Side; city?: true }
export interface Region { id: string; name: string; /** What it looks like there. */ look: string; places: Place[] }
const p = (id: string, town: string, x: number, y: number, side: Side = 'below'): Place => ({ id, town, at: [x, y], side });
const c = (id: string, town: string, x: number, y: number, side: Side = 'below'): Place => ({ ...p(id, town, x, y, side), city: true });

export const SHEET = { w: 1400, h: 1060 } as const;
export const CITY = { w: 1400, h: 700 } as const;
const all: readonly Region[] = [
  { id: 'moor', name: 'The high moor', look: 'Grass and heather, grey walls that run over the crest, sheep. The Sedge begins here. There are no street lamps outside the villages.', places: [
    p('newcrest', 'Highmoor Cross', 350, 76), p('bgfamily', 'Hollin Cross', 640, 70), p('cocoon', 'Corran Hill', 205, 190)] },
  { id: 'lakes', name: 'The lakes', look: 'Halden Water is small and high, the Sedgewater long. A cream and green ferry crosses at the narrows until October. The clock at the landing stage is four minutes slow.', places: [
    p('lakecabin', 'Halden Water', 452, 170, 'left'), p('asymmetry', 'Kestrel Bay', 618, 262), p('mirage', 'Quillhaven', 838, 150, 'right'), p('seraphine', 'Wrenfield', 1010, 372, 'right'),
    p('payorote', 'Brindle Cross', 1070, 268, 'right'), p('flowerycottage', 'Rookbeck', 1230, 152, 'below')] },
  { id: 'valley', name: 'The upper Sedge valley', look: 'A market town with a weir, mills in the narrow part, and lower down the flat bed of a lake that is no longer there. One slope faces south and has vines.', places: [
    p('epiphany', 'Thistlemere', 820, 356, 'left'), p('garage-lab', 'Brackenmere', 1130, 470, 'right'), p('modernhouse1', 'Pennard Mill', 720, 440, 'left'), p('contractor-yard', 'Hollowmere', 500, 362),
    p('valleyview', 'Stonebeck', 860, 512, 'right'), p('mediterranean', 'Ashby Dene', 1010, 590, 'right')] },
  { id: 'middle', name: 'The middle country', look: 'Soft hills, oaks in the hedges, orchards. Half a day by bicycle from one side to the other. A yellow library van stops everywhere in between.', places: [
    p('gardennook', 'Orrin Vale', 330, 320), p('vanilla', 'Fernlea', 190, 430), p('cutestarter', 'Pellam Green', 385, 470), p('familyhome', 'Cobblesby', 520, 515), p('familyhouse-nora', 'Merrow Ford', 640, 648, 'left'),
    p('riverbend', 'Ellsworth Green', 850, 670, 'right'), p('dev-shop-unit', 'Sallowfold', 1220, 610)] },
  { id: 'low', name: 'The low country', look: 'Ditches, reeds, pollard willows and the largest sky. The masts of the boats seem to sail through grass.', places: [
    p('hub-courtyard', 'Ruddock Vale', 420, 640), p('onestory', 'Verrin Park', 600, 735, 'left'), p('sunnyhome', 'Meadowfen', 800, 778, 'right')] },
  { id: 'gorge', name: 'Ironbridge Row', look: 'The Sedge breaks through limestone here, under an iron bridge. On the edge stands one long pale block with white galleries.', places: [
    p('walkup-duplex', 'Ironbridge Row', 690, 858, 'right')] },
  { id: 'dunmere', name: 'Dunmere, the city', look: 'Quays, an upper town with a clock tower, canals with low brick bridges. Tram line three joins all of it, and crane number four stands above every roof.', places: [
    c('garden-flat', 'Quayside Mews', 190, 500), c('studio-loft', 'Foundry Reach', 375, 515), c('two-bed-flat', 'Coldharbour', 290, 330), c('agency-printworks', 'Pardew Cross', 455, 185), c('practice-townhouse', 'Quenby Green', 640, 110),
    c('city-one-bed', 'Linton Square', 600, 330), c('corner-penthouse', 'Sable Court', 765, 385), c('modernhome-nora', 'Tarnwick Close', 860, 190), c('starter18k', 'Lowmere', 1035, 300), c('startup-loft', 'Ostley Wick', 1210, 110),
    c('aurora', 'Linden Reach', 965, 475), c('bghouse-olcia', 'Alderwick', 1235, 420)] },
  { id: 'coast', name: 'The cool coast', look: 'A small harbour with a parade of shops, a shingle beach with a lifeboat, old dunes under pines.', places: [
    p('modernhouse-nora', 'Sandover', 205, 655), p('shop-backoffice', 'Tarnmouth', 300, 890), p('neweco', 'Oakenholt', 520, 940)] },
  { id: 'headland', name: 'Sorrelby', look: 'A port under a sandstone headland. The sea keeps it mild enough for palms, all of which lean away from the wind.', places: [
    p('palnknoll', 'Sorrelby', 120, 905)] },
  { id: 'red', name: 'The Red Edge', look: 'Red sandstone, heath, gorse and pine, behind the hills that take the rain. The stream is dry until July. Two hours by train from Dunmere.', places: [
    p('palms', 'Wexcombe', 1060, 760), p('mesamariposa', 'Tarrow Heights', 1245, 800), p('coastal-hillside', 'Kettle Head', 1105, 958, 'right')] },
];
/** Without the workplaces while the offices are a draft (data/status.ts). */
const office = new Set(offices.map(o => o.id));
export const regions: readonly Region[] = all.map(r => ({ ...r, places: r.places.filter(q => OFFICES_PUBLIC || !office.has(q.id)) }));
export const places: readonly Place[] = regions.flatMap(r => r.places);
export const placeById: ReadonlyMap<string, Place> = new Map(places.map(q => [q.id, q]));

/** Where a place on the map leads, and what it says there: its life, or until then the page that it has today. Null: nobody has a page here yet. */
export interface Lead { path: string; name: string; line: string; kind: 'family' | 'company'; /** The slug of the life it shows. */ life?: string }
export function leadOf(place: string): Lead | null {
  const life = lifeAt(place), home = homeById.get(place), office = OFFICES_PUBLIC ? offices.find(o => o.id === place) : undefined;
  if (life && (life.kind === 'family' || OFFICES_PUBLIC)) return { path: pathOf(life.slug), name: calledOf(life.slug), line: life.logline, kind: life.kind, life: life.slug };
  if (home) return { path: `family/${home.family.slug}`, name: calledOf(home.family.slug), line: home.family.tagline, kind: 'family' };
  if (office) return { path: `workplace?space=${office.id}`, name: [...cast.values()].find(e => e.place === place)?.displayName ?? office.name, line: `${office.look}.`, kind: 'company' };
  return null;
}
/** The place a household lives at, for whoever knows only its slug. */
export const placeOf = (slug: string): Place | undefined => placeById.get(lives.get(slug)?.place ?? cast.get(slug)?.place ?? '');

// The land. Every line is a list of points that the drawing rounds off.
export const land = {
  /** The coast from the top of the sheet to its right side. North and west of it is land up to the edge. */
  coast: [[78, -20], [96, 70], [70, 150], [92, 250], [62, 340], [96, 430], [80, 520], [118, 600], [128, 690], [186, 745], [262, 768], [330, 778], [404, 786], [418, 806], [340, 820], [268, 832], [232, 872], [176, 862], [96, 838], [44, 882], [40, 948], [92, 990], [176, 975], [240, 982],
    [318, 1000], [410, 1012], [520, 1022], [640, 1004], [760, 1022], [880, 998], [990, 1014], [1090, 1006], [1200, 1030], [1310, 1004], [1420, 1018]] as XY[],
  sedge: [[[388, 122], [430, 118], [496, 150], [520, 192]], [[556, 216], [620, 204], [690, 214]], [[960, 352], [946, 392], [880, 414], [806, 432], [780, 486], [752, 540], [716, 590], [742, 636], [778, 676], [742, 722], [692, 742], [676, 792], [628, 822], [560, 806], [486, 794], [404, 796]]] as XY[][],
  side: [[[424, 330], [500, 338], [600, 404], [690, 420], [780, 448]], [[1126, 640], [1090, 690], [1130, 740], [1172, 860], [1230, 940], [1240, 1024]], [[1190, 236], [1120, 214], [1040, 218], [930, 246]]] as XY[][],
  lakes: [[[494, 200], [540, 184], [584, 204], [580, 230], [530, 240], [492, 226]], [[668, 206], [740, 196], [800, 222], [836, 236], [900, 226], [968, 268], [992, 322], [966, 360], [916, 342], [866, 290], [818, 260], [770, 262], [700, 246]], [[1130, 218], [1180, 206], [1200, 226], [1186, 250], [1136, 246]]] as XY[][],
  rail: [[150, -20], [152, 90], [122, 180], [132, 300], [262, 392], [292, 520], [300, 640], [352, 726], [424, 758], [540, 858], [640, 928], [800, 906], [930, 850], [1000, 840], [1070, 868], [1046, 936]] as XY[],
  roads: [[[350, 110], [470, 60], [640, 100], [760, 150], [838, 180]], [[330, 350], [385, 500], [520, 552], [640, 690], [850, 712], [1010, 640], [1220, 640], [1400, 600]], [[820, 386], [980, 440], [1130, 500], [1220, 640], [1245, 830], [1120, 955]], [[190, 460], [330, 350], [520, 402], [720, 470], [820, 386]], [[385, 500], [420, 670], [424, 760], [600, 765], [800, 808], [1060, 790], [1245, 830]], [[424, 800], [330, 860], [300, 920], [520, 970]], [[128, 940], [300, 920]], [[205, 685], [420, 670]]] as XY[][],
  ferry: [[824, 192], [816, 254], [800, 290]] as XY[],
  moor: [[60, -40], [760, -40], [742, 90], [600, 130], [480, 120], [330, 176], [200, 250], [80, 250]] as XY[],
  red: [[1420, 690], [1300, 676], [1180, 692], [1060, 700], [960, 770], [930, 880], [900, 1060], [1420, 1060]] as XY[],
  low: [[380, 610], [520, 640], [680, 690], [840, 720], [920, 780], [820, 830], [640, 800], [430, 740], [350, 690]] as XY[],
} as const;
/** What grows or stands where: a middle, a half width and height, how many, which mark. */
export const growth: readonly (readonly [mark: 'hill' | 'tree' | 'pine' | 'field' | 'vine' | 'reed' | 'gorse', x: number, y: number, rx: number, ry: number, n: number])[] = [
  ['hill', 330, 60, 270, 110, 26], ['hill', 640, 60, 130, 60, 9], ['hill', 160, 210, 90, 70, 6], ['pine', 560, 150, 150, 60, 12], ['pine', 1010, 210, 150, 70, 22], ['tree', 1290, 330, 100, 130, 24], ['tree', 440, 392, 80, 60, 15], ['tree', 620, 340, 80, 60, 12],
  ['vine', 1060, 540, 100, 40, 9], ['tree', 240, 360, 130, 90, 16], ['field', 470, 470, 150, 90, 12], ['field', 1050, 420, 170, 60, 9], ['tree', 1100, 620, 190, 60, 18], ['tree', 720, 540, 160, 100, 14], ['tree', 300, 540, 90, 80, 14], ['field', 560, 690, 200, 60, 15], ['field', 830, 740, 90, 40, 6], ['reed', 720, 760, 120, 40, 10],
  ['pine', 170, 610, 50, 80, 12], ['tree', 460, 880, 190, 50, 16], ['hill', 950, 720, 110, 60, 8], ['gorse', 1190, 860, 210, 120, 28], ['pine', 1320, 740, 70, 80, 10], ['tree', 840, 930, 110, 40, 12], ['tree', 1290, 520, 90, 70, 14], ['tree', 800, 60, 90, 50, 8], ['hill', 1080, 60, 280, 60, 16],
];
/** The city: its water, the tram and what stands on the hill. */
export const town = {
  river: [[1420, 590], [1180, 566], [940, 584], [700, 598], [520, 600], [300, 612], [120, 590], [-20, 596], [-20, 720], [1420, 720]] as XY[],
  basin: [[440, 604], [452, 552], [560, 548], [566, 604]] as XY[],
  canal: [[1082, 578], [1092, 500], [1100, 400], [1140, 250], [1120, 150], [1150, 40], [1180, -20]] as XY[],
  tram: [[250, 520], [312, 520], [360, 440], [352, 345], [400, 250], [514, 200], [580, 150], [700, 128], [690, 230], [664, 345], [700, 430], [826, 400], [840, 300], [920, 208], [1000, 214], [1096, 312], [1200, 230], [1272, 128], [1310, 250], [1296, 434], [1180, 520], [1030, 488]] as XY[],
  /** Which of those points are stops: one for every address. */
  stops: [0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21] as readonly number[],
  bus: [[1024, 468], [1110, 440], [1180, 430]] as XY[],
  crane: [560, 600] as XY,
  tower: [530, 270] as XY,
  cathedral: [975, 122] as XY,
} as const;
/** The page of the year needs some houses that show their life; until then it is not there, and nothing leads to it. */
export const HAS_YEAR: boolean = shownLives.length > 3;
