// An office, by its render when there is one. Until then this draws the room flat, in the colours of its own 3D scene (assets/workplace-rooms.ts).
import { html, raw } from '../html.ts';
import type { Html } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import type { Office } from '../data/directory.ts';
import { picture } from '../data/pictures.ts';
import { img } from './ui.ts';

const mix = (a: string, b: string, t: number): string => '#' + [1, 3, 5].map((i) => {
  const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16);
  return Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
}).join('');
const box = (x: number, y: number, w: number, h: number, fill: string, rx = 0): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${rx ? ` rx="${rx}"` : ''}/>`;
const dot = (x: number, y: number, r: number, fill: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ring = (x: number, y: number, r: number, stroke: string, w: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const line = (d: string, stroke: string, w: number): string => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d: string, fill: string): string => `<path d="${d}" fill="${fill}"/>`;
const repeat = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join('');

/** What makes each room itself, in front of its back wall. */
const props: Record<string, (c: Office['colours']) => string> = {
  'startup-loft': c => box(470, 170, 420, 236, '#f7f1e6') + box(486, 186, 388, 204, mix(c.sky, '#ffffff', .25)) + shape('M640 236v104l92-52z', c.accent)
    + repeat(4, i => box(420 + i * 130, 560, 104, 96, c.accent, 14) + box(410 + i * 130, 636, 124, 40, mix(c.accent, '#000000', .25), 10)) + box(1010, 520, 120, 22, c.wood) + box(1030, 474, 80, 46, c.second, 8),
  'garage-lab': c => ring(560, 640, 82, '#2b3134', 16) + ring(960, 640, 82, '#2b3134', 16) + line('M560 640 660 500H850l110 140M660 500l60 140H560M720 640l130-140M850 500l-16-62h60', c.accent, 18)
    + box(560, 470, 170, 110, c.second, 10) + box(1080, 420, 190, 20, c.wood) + repeat(3, i => box(1096 + i * 58, 366, 44, 54, i % 2 ? c.second : c.accent, 5)),
  'dev-shop-unit': c => repeat(3, i => box(500 + i * 220, 470 + (i % 2) * 40, 130, 210 - (i % 2) * 40, '#f6f1ea') + box(490 + i * 220, 456 + (i % 2) * 40, 150, 20, mix(c.wood, '#000000', .12)))
    + dot(565, 410, 48, c.accent) + shape('M740 496h90l-22-96c26-24 6-52-23-52s-49 28-23 52z', c.second) + shape('M1005 456l54-120 54 120z', mix(c.accent, '#ffffff', .3)),
  'agency-printworks': c => repeat(10, i => box(430 + (i % 5) * 150, 176 + Math.floor(i / 5) * 172, 120, 148, [c.accent, c.second, '#f7f1e6', c.sky, c.wood][(i * 3) % 5]) + ((i * 3) % 5 === 2 ? dot(490 + (i % 5) * 150, 250 + Math.floor(i / 5) * 172, 34, c.accent) : ''))
    + box(560, 590, 480, 92, '#262128', 12) + box(600, 566, 400, 40, '#f7f1e6') + box(600, 566, 170, 40, c.second),
  'practice-townhouse': c => repeat(4, i => box(420, 400 + i * 62, 250, 54, mix(c.wood, '#ffffff', .12 + i * .04), 4) + box(520, 422 + i * 62, 50, 8, c.accent)) + box(760, 560, 460, 24, c.wood) + box(800, 584, 20, 100, c.wood) + box(1160, 584, 20, 100, c.wood)
    + shape('M850 560V440l130-84 130 84v120z', '#fffaf2') + shape('M826 456 980 350l154 106-14 18-140-94-140 94z', c.second) + box(955, 480, 50, 80, c.accent) + box(884, 470, 44, 40, c.sky) + box(1032, 470, 44, 40, c.sky),
  'shop-backoffice': c => repeat(10, i => shape(`M${420 + i * 78} 150h78v90a39 39 0 0 1-78 0z`, i % 2 ? '#fffaf2' : c.accent)) + box(470, 560, 620, 26, c.wood) + box(500, 586, 24, 96, c.wood) + box(1036, 586, 24, 96, c.wood)
    + repeat(3, i => shape(`M${560 + i * 190} 560l-22-90h84l-22 90z`, i === 1 ? c.second : '#fffaf2') + repeat(5, j => dot(548 + i * 190 + (j % 3) * 32, 440 - (j % 2) * 34, 22, [c.accent, c.second, mix(c.accent, '#ffffff', .4)][(i + j) % 3]))),
  'contractor-yard': c => repeat(6, i => box(410, 250 + i * 44, 330, 26, mix(c.wood, '#000000', (i % 3) * .1))) + box(398, 220, 14, 330, '#2d3b3f') + box(738, 220, 14, 330, '#2d3b3f')
    + `<g fill="none" stroke="${mix(c.wood, '#ffffff', .15)}" stroke-width="18"><path d="M850 210h230v300H850zM965 210v300M850 360h230"/></g>` + box(800, 590, 400, 26, c.accent) + box(830, 616, 24, 74, c.wood) + box(1146, 616, 24, 74, c.wood) + box(960, 556, 100, 34, c.second, 6),
  'hub-courtyard': c => box(430, 190, 740, 18, c.wood) + repeat(9, i => box(450 + i * 82, 170, 14, 58, c.wood)) + box(452, 208, 18, 440, c.wood) + box(1130, 208, 18, 440, c.wood)
    + repeat(3, i => box(592 + i * 200, 470, 16, 190, mix(c.wood, '#000000', .35)) + dot(600 + i * 200, 420, 82 - (i % 2) * 14, i % 2 ? mix(c.accent, '#ffffff', .22) : c.accent)) + repeat(3, i => box(680 + i * 200, 600, 10, 80, '#f7f1e6') + dot(685 + i * 200, 596, 12, c.second)),
};

export function officeArt(o: Office): string {
  const c = o.colours, prop = props[o.id];
  return `<svg class="office-art" viewBox="0 0 1600 900" role="img" aria-label="${o.name}. A drawing of the room in the colours of its 3D scene." preserveAspectRatio="xMidYMid slice">`
    + shape('M0 0h1600L1300 110H300z', mix(c.wall, '#ffffff', .55)) + shape('M0 0 300 110v510L0 900z', mix(c.wall, '#000000', .14)) + shape('M1600 0 1300 110v510l300 280z', mix(c.wall, '#000000', .06))
    + box(300, 110, 1000, 510, c.wall) + shape('M300 620h1000l300 280H0z', c.floor) + shape('M1300 620 1600 900H980L860 620z', mix(c.floor, '#ffffff', .22))
    + shape('M1360 214l170-64v420l-170 32z', c.sky) + line('M1445 182v404M1360 400l170-32', mix(c.wall, '#ffffff', .7), 10) + (prop ? prop(c) : '') + '</svg>';
}
export function officePicture(ctx: Ctx, o: Office, sizes: string, eager = false): Html {
  const p = picture(o.id, 'wide');
  return p ? img(ctx, p, { sizes, alt: `${o.name}. ${o.look}.`, eager }) : html`${raw(officeArt(o))}`;
}
export const officeAt = (ctx: Ctx, o: Office): string => at(ctx, `workplace?space=${o.id}`);
