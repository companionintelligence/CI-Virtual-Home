import { attrs, html, raw } from '../html.ts';
import type { Html, Part } from '../html.ts';
import { at } from '../context.ts';
import type { Ctx } from '../context.ts';
import { appMedia, appName, listing } from '../data/apps.ts';
import { picture, render } from '../data/pictures.ts';
import type { Picture } from '../data/pictures.ts';
import type { Family, Home, Person } from '../data/homes.ts';
import { disclosure } from '../data/claims.ts';
import { houseOf } from '../data/houses.ts';
import { icon } from './icons.ts';
import type { IconName } from './icons.ts';

type Look = 'primary' | 'secondary' | 'link';
const offsite = (href: string): boolean => /^https:\/\/(hub|docs)\./.test(href);
export interface ButtonOptions { look?: Look; icon?: IconName; label?: string; campaign?: boolean; small?: boolean; attributes?: Html }
/** A link that acts. One inside the site carries an ad's tags on (data-campaign, portal/campaign.js). */
export function button(href: string, text: Part, o: ButtonOptions = {}): Html {
  const inside = !/^https?:/.test(href);
  return html`<a class="btn btn-${o.look ?? 'primary'}${o.small ? ' btn-small' : ''}" href="${href}"${attrs({
    'aria-label': o.label, 'data-campaign': o.campaign ?? inside,
    target: offsite(href) && '_blank', rel: offsite(href) && 'noopener noreferrer',
  })}${o.attributes}>${o.icon && icon(o.icon)}<span>${text}</span>${o.look === 'link' && icon(offsite(href) ? 'out' : 'arrow')}</a>`;
}

/** "Fictional family. Real software." The label every page with a family shows on its first screen. */
export const fictional = (id: 'fictional-family' | 'fictional-company' = 'fictional-family'): Html =>
  html`<p class="fiction" data-fine="${id}">${disclosure(id)}</p>`;

export interface PictureOptions { sizes: string; alt?: string; eager?: boolean; cls?: string }
export function img(ctx: Ctx, p: Picture, o: PictureOptions): Html {
  return html`<img${attrs({
    class: o.cls, src: at(ctx, p.src), srcset: p.set.length > 1 && p.set.map(s => `${at(ctx, s.src)} ${s.width}w`).join(', '), sizes: p.set.length > 1 && o.sizes,
    width: p.width, height: p.height, decoding: o.eager ? 'sync' : 'async', loading: o.eager ? false : 'lazy', fetchpriority: o.eager && 'high',
  })} alt="${o.alt ?? ''}">`;
}
/** A home's picture. Phones get the tall render once there is one; a single file is never downloaded twice. */
export function homePicture(ctx: Ctx, h: Home, o: PictureOptions & { tall?: boolean; view?: 'inside' }): Html {
  const main = picture(h.id, o.view ?? 'wide') ?? picture(h.id, 'wide')!;
  const tall = o.tall ? render(h.id, 'tall') : null;
  if (!tall) return img(ctx, main, o);
  return html`<picture><source media="(max-width: 640px)" srcset="${tall.set.map(s => `${at(ctx, s.src)} ${s.width}w`).join(', ')}" sizes="100vw" width="${tall.width}" height="${tall.height}">${img(ctx, main, o)}</picture>`;
}
export const homeAlt = (h: Home): string => `${h.name}, a ${h.apartment ? 'virtual apartment' : 'virtual home'} seen from outside.`;

/** A home's little house, its mark beside its name. Its roof goes up while the link or the card around it is pointed at (client/lift.ts). */
export function house(ctx: Ctx, h: Pick<Home, 'id'>): Html | null {
  const own = houseOf(h.id);
  return own && html`<span class="house" data-lift><img src="${at(ctx, own.src)}" alt="" width="${own.width}" height="${own.height}" loading="lazy" decoding="async"></span>`;
}

/** A person's disc: the first letter of their name on their colour. */
export const disc = (p: Person): Html => html`<span class="disc" style="--disc:var(--${p.colour})" aria-hidden="true">${Array.from(p.name)[0]}</span>`;
export const discs = (f: Family): Html =>
  html`<span class="discs" aria-hidden="true">${f.people.map(disc)}</span>`;

/** An app's real logo. It only ever stands beside the app's name. */
export function logo(ctx: Ctx, id: string): Html | null {
  const image = appMedia(id)?.logo;
  return image ? html`<img class="logo" src="${at(ctx, image.file)}" alt="${image.alt}" width="${image.w}" height="${image.h}" loading="lazy" decoding="async">` : null;
}
/** The logo, or the first two letters of the name for an app whose logo we do not hold. */
export const badge = (ctx: Ctx, id: string, name: string): Html =>
  logo(ctx, id) ?? html`<span class="logo logo-letters" aria-hidden="true">${Array.from(name).slice(0, 2).join('')}</span>`;
/** An app, by its logo and its name, linked to its page in the Companion Hub store. In a column every app gets a tile, so that the names line up. */
export const appLink = (ctx: Ctx, id: string, label = appName(id), cls = 'app-chip', aligned = false): Html =>
  html`<a class="${cls}" href="${listing(id)}" target="_blank" rel="noopener noreferrer" aria-label="${label} in the Companion Hub store (opens in a new tab)">${aligned ? badge(ctx, id, label) : logo(ctx, id)}<span>${label}</span></a>`;

export interface Shot { file: string; w: number; h: number; alt: string; caption: string }
/** A real screenshot, whole, with the caption that says where it came from. A script opens it larger; without one the link opens the picture. */
export const shot = (ctx: Ctx, s: Shot, heading: Part = null): Html => html`<figure class="shot">
  <a href="${at(ctx, s.file)}" data-zoom aria-label="Open a larger picture. ${s.alt}"><img src="${at(ctx, s.file)}" alt="${s.alt}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async"><span class="shot-grow">${icon('grow')}</span></a>
  <figcaption>${heading}${s.caption}</figcaption>
</figure>`;

export interface SectionOptions { id: string; eyebrow?: string; title: Part; lede?: Part; cls?: string; level?: 2 | 3; aside?: Part }
export const section = (o: SectionOptions, body: Part): Html => html`<section class="section ${o.cls ?? ''}" id="${o.id}" aria-labelledby="${o.id}-title">
  <div class="wrap">
    <header class="head">
      <div>${o.eyebrow && html`<p class="eyebrow">${o.eyebrow}</p>`}
      <h2 class="title" id="${o.id}-title">${o.title}</h2></div>
      ${(o.lede || o.aside) && html`<div class="head-side">${o.lede && html`<p class="lede">${o.lede}</p>`}${o.aside}</div>`}
    </header>
    ${body}
  </div>
</section>`;

/** Gold orbit rings, the drawing ci.computer sets behind its first screen. Decoration only. */
export const orbit = (cls = ''): Html => raw(`<svg class="orbit ${cls}" viewBox="0 0 800 800" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor"><circle cx="400" cy="400" r="150" stroke-opacity=".5"/><circle cx="400" cy="400" r="246" stroke-opacity=".75"/><circle cx="400" cy="400" r="322" stroke-opacity=".38" stroke-dasharray="2 9"/><circle cx="400" cy="400" r="396" stroke-opacity=".55"/></g><g class="orbit-turn orbit-near"><circle cx="646" cy="400" r="9" fill="currentColor"/><circle cx="277" cy="613" r="5" fill="currentColor"/></g><g class="orbit-turn orbit-back"><circle cx="4" cy="400" r="6" fill="currentColor"/><circle cx="598" cy="57" r="8" fill="currentColor"/></g></svg>`);

/** The brass plate beside a front door: the number from the family's (fictional) address. */
export const plate = (f: Family): Html | null => {
  const no = /^\d+[a-z]?/i.exec(f.address)?.[0];
  return no ? html`<span class="plate" aria-hidden="true">${no}</span>` : null;
};
