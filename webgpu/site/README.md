# The site around the 3D homes

Every page of homes.ci.computer except the player: the front page, a page for each of the 36 homes and 36 families, the list of app stories, the offices (a draft, see below), the 404 page and the door from the old player's addresses. Node writes them as plain HTML from the repository's own data (`content/`, `portal/`, `assets/`, `scripts/story/`). They read without JavaScript; `client/` adds search, filters, dialogs and the homes that open. There is no framework at run time.

The player is `../tour.html` and `../src/`, and is not part of this folder. The plugin gives that page its share tags and the poster of each place.

## Commands (from `webgpu/`)

| Command | What it does |
| --- | --- |
| `pnpm dev` | Every page and the player at http://localhost:5199. A page is written again on each request. |
| `pnpm build` | Pages and player into `dist/`, ready for Cloudflare Pages (`_headers`, `_redirects`, no `.html` in an address). |
| `pnpm build:site` | The pages alone, into `dist/site/`. |
| `pnpm preview` | Serves `dist/` as Cloudflare Pages does. Add `--outDir dist/site` for the pages alone. |
| `pnpm typecheck:site` | Types of this folder. It has its own `tsconfig.json`, because it imports the repository's `.mts` modules. |
| `pnpm test` | Includes `test/`: pages, words, links, short links and the build. |
| `pnpm site:pictures` | Narrow copies of new renders, for phones and cards. Needs ffmpeg. |
| `pnpm site:houses` | The little house of each home, and which room each story is in. After a change of a home, its stories or `src/ui/littleHouse.ts`. |
| `node site/scripts/targets.mjs` | Measures every control of every kind of page on a phone, upright and on its side, and fails if a finger has less than 44 px of one. After a change to a control or a style. About a minute, in Playwright's Chromium. |

## Where things are

- `render.ts` lists the addresses and writes each page and the files beside them. `plugin.ts` is its Vite side.
- `data/` reads the repository. `pages/` has one file for each kind of page. `components/` holds what they share.
- `styles/tokens.css` is CI-Common's file, unchanged. `styles/site.css` is on every page, the others on theirs.
- `data/status.ts` says what is public.
- `portal/campaign.js` is sent as it is. Its address ends in the start of its hash (`CAMPAIGN` in `data/repo.ts`), because the host keeps a script for four hours.
- `client/` is the browser's part. `client/story.ts` and `text.ts` are the only code both sides share.

## Pictures of the homes

`public/renders/index.json` (written by `scripts/render-stills.mjs`) names every render by home and view, and says what is where in it. `data/pictures.ts` and `data/opened.ts` read the names there and nowhere else, so a new render needs no change in code. Run `pnpm site:pictures` after adding some. `SITE_RENDERS=<folder>` reads another folder, to look at renders before they are in place.

| In the index | What it is | Without it |
| --- | --- | --- |
| `wide`, `tall`, `inside` | From the street, the same for a phone, and a room | The picture from `portal/showcase` or `portal/previews`; an office gets a drawing |
| `above` | The home closed and without its roof, from one camera | Its card and its page show one picture, and nothing moves |
| `apart` | Closed, without its roof and with its floors apart; `lights` has all three in four lights | No "Floors"; no sun to move |

A set counts only when all of its files are there and of one size: they lie exactly over each other.

## A home that opens

- `components/toy.ts` writes it. Without a script it is one picture, the closed home by day. `client/toy.ts` adds the three keys, the roof that can be pulled and the sun, and fetches the other pictures after the page has loaded, in the size shown.
- `client/lift.ts` lifts the roof of a card: under a pointer, with the keyboard's focus, or in the middle of a phone's screen. One at a time.
- `shape` in the index is what the roof is cut out by (`cuts` in `data/opened.ts`). `data/labels.ts` chooses which names have room on a picture.
- With Save-Data nothing is fetched and nothing opens. With reduced motion the pictures change without a movement.
- Every page opens at midday, on every visit. Another light only ever comes from the visitor's own hand.
- `pnpm site:houses` plans each home, writes `public/brand/houses/<id>.svg` (closed, `-open` and `-roof`) and `data/rooms.json`. `test/opened.test.ts` fails when they are out of date.

## The offices are a draft

`OFFICES_PUBLIC` in `data/status.ts` is `false` until the owner and counsel say otherwise. While it is:

- `/workplace` still answers the addresses that are already shared (`/s/<app>`, `workplace?space=…&app=…`). The people who come have seen an app in a film, so that app is first: its name, what it does and its place in the store. Then the page says that the offices are a work in progress. It is `noindex, nofollow` with no canonical address.
- No other page leads to an office or names one, and `sitemap.xml` leaves them out. A story set at work stays in the list of apps with its hook, its app and its listing, and leads to the store.

`true` shows them: the Offices link in the header and footer, the offices on the front page and in the list of apps, and `/workplace` in the sitemap. `test/offices.test.ts` checks both states. The published site has that link in its header and the offices in its list of apps, though not in its sitemap, so publishing this one with `false` takes them down.

## Words

- A sentence from `content/story/claims.json` is printed by its id (`claim('hub-what')`), never retyped. A claim on hold throws.
- claims.json says nothing of Companion Scan, Compass, Capture or the server on a stick. Those sentences are ci.computer's (`apps/site/app/page.tsx` in CI-Public-Website, without its prices and sizes), with its note that Scan and Capture are in pre-release. Change them here when they change there.
- No price, date or Core specification is written here. Each band links to ci.computer.
- The pictures of Scan and Compass are simulations. ci.computer says so beside them, and so do their cards. A new picture from there keeps the label that it has there.
- `content/story/lander.json` holds seven comparisons that counsel has not cleared (`hold`). `mayCompare()` in `data/pairs.ts` keeps them, and any pair a copy rule stops, off every page. The list of apps is the exception: it prints the store's own comparisons, as the published one does.
- `test/copy.test.ts` runs the repository's copy gate (`scripts/story/lib/site-copy.mts`) over the pages. The guard that keeps builders' names out reads the pages, the data in `public/` and the player's source.

## Addresses that must not change

- `/s/<app>` is printed in the films. `test/published-stories.json` is where the published site sent each one.
- `room-creator?mode=view&house=…&family=…`, `/?home=…`, `/?office=…` and `/homes/<id>?beat=…` still open the right place (`pages/door.ts`, `pages/forward.ts`).

## Copied brand files

| Here | From |
| --- | --- |
| `styles/tokens.css` | CI-Common `styles/tokens/src/tokens.css`, tokens 1.6.0, commit 9469f73ccfd9498d2e009604c4a4833ebd6b78a9 |
| `public/brand/ci-lockup.svg`, `ci-mark.svg`, `hub-wordmark.svg`, `memory-wordmark.svg` | CI-Common, same commit: `assets/logos/lockup-on-light.svg`, `mark-tight.svg`, `product/companion-hub-color-wordmark.svg`, `product/companion-memory-color-wordmark.svg` |
| `public/brand/ci-lockup-white.svg` | CI-Public-Website `apps/site/public/ci-logo-white-banner.svg`, commit bbdf203f4d312a55fc10f648aad0c24acb465472 |
| `public/brand/fonts/` | CI-Public-Website, same commit: Manrope, SIL Open Font Licence (text beside the file) |
| `public/brand/*.webp` | CI-Public-Website `apps/site/public/`, same commit, made smaller: `home/ci/core-silver-cut`, `core-black-angle-cut`, `hub-devices-light`; `stick/usb-hero`; `scan/stills/scan-cafe-after-tags`; `compass/stills/palermo-card` |
| Icons in `components/icons.ts` | Lucide (ISC); the marks of the places we post are the ones ci.computer shows |
