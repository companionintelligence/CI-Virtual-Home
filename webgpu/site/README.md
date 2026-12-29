# The site around the 3D homes

Every page of homes.ci.computer except the player: the front page, a page for each of the 36 homes and 36 families, the list of app stories, the offices, the 404 page and the door from the old player's addresses. Node writes them as plain HTML from the repository's own data (`content/`, `portal/`, `assets/`, `scripts/story/`). They read without JavaScript; `client/` adds search, filters, dialogs and the homes that open. There is no framework at run time.

The player is `../tour.html` and `../src/`, and is not part of this folder. The plugin gives that page its share tags and the poster of each place.

## The visitor’s path

```mermaid
flowchart TD
    Start["Front page"] --> Search["Apps by service, job or place"]
    Search --> Example["Fictional task and privacy tip"]
    Example -->|try a stop| Tour["3D home or office"]
    Example -->|review current listing| Store["Companion Hub"]
    Tour --> Preview["Compare what an agent could see"]
    Start --> Village["Village guide"]
    Village --> Person["Resident at work"]
    Person --> Choice["Fictional permission choice"]
    Person -->|explicit opt-in| Chat["Ask a real model"]
    Person -->|separate approval| Sync["Resume a saved story"]
```

| Visitor action | Owning code | Check |
| --- | --- | --- |
| Find alternatives at `/apps?scope=alternatives` | [App page](pages/apps.ts), [directory](data/directory.ts) and [comparison rules](data/pairs.ts) | [Existing links and destinations](test/directory.test.ts) |
| Follow `/s/<id>` or download `/app-links.tsv` | [Routes and generated files](render.ts) | [Build](test/build.test.ts) and [pages](test/pages.test.ts) |
| Explore a guided example | [Player preview](../src/player/access.ts) | [Examples and privacy labels](../test/tourAccess.test.ts) |
| Meet the cast at `/village` | [Guide](pages/village.ts), [map](components/lantern.ts), [permission choices](../src/harbour/uncloud.ts) and [workplaces](../src/harbour/villageLife.ts) | [Guide and player agree](test/village.test.ts) |
| Send a real question or save progress | The [player](../docs/HARBOUR.md) owns [model selection](../docs/VISITOR-AI.md) and [Memory consent](../../docs/lantern-quay-memory.md). | [Model selection](../test/quayVisitorAI.test.ts) and [popup](../test/quayPopup.test.ts) |

Keep the distinction visible in copy. A fictional task can show an assistant preparing a draft for human approval. An external listing can describe a real app. Neither authorizes an action on a visitor’s account. Use [the editorial workflow](../../docs/app-stories.md) when an app or disclosure changes.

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
| `node scripts/quay-portraits.mjs` | Render the guide portraits from the local OpenCompanion models and costumes in Playwright Chromium after a wardrobe change. |
| `node --experimental-strip-types scripts/quay-voices.mjs --check` | Check the recorded voices, dialogue and mouth animation tracks against the manifest. Omit `--check` to regenerate from `src/harbour/personas.ts` with local Kokoro 0.9.4, cached English models and ffmpeg. Use `--levels` to resample only the existing recordings. |
| `pnpm site:houses` | The little house of each home, and which room each story is in. After a change of a home, its stories or `src/ui/littleHouse.ts`. |
| `node site/scripts/targets.mjs` | Measures every control of every page on a phone, upright and on its side, and fails if a finger has less than 44 px of one: each home and family with its home closed, without its roof and with its floors apart, and each office with a story open at each of its desks. After a change to a control or a style. About a minute, in Playwright's Chromium, twelve pages at once. |

## Where things are

- `render.ts` lists the addresses and writes each page and the files beside them. `plugin.ts` is its Vite side.
- `data/` reads the repository. `pages/` has one file for each kind of page. `components/` holds what they share.
- `styles/tokens.css` is CI-Common's file, unchanged. `styles/site.css` is on every page, the others on theirs.
- `data/status.ts` says what is public.
- `/village` is the invitation to Lantern Quay. Its four illustrated entrances in `components/lantern.ts` lead straight to the festival stops in the player. The families and offices below the map have their own tours. `test/village.test.ts` checks those links against the cast and workplace data.
- The guide and player use the same six fictional neighbours. `test/village.test.ts` checks the guide links and voice samples. The visiting neighbour speaks the reply in each scene. The two possible endings belong to the host. `../test/duets.test.ts` covers playback, local choices and erasure. `../test/harbour.performance.test.ts` covers the mouth animation. The recordings contain only authored lines. Visitors can play every branch with captions.
- `portal/campaign.js` is sent as it is. Its address ends in the start of its hash (`CAMPAIGN` in `data/repo.ts`), because the host keeps a script for four hours.
- `client/` is the browser's part. `client/story.ts` and `text.ts` are the only code both sides share.

## The lives

`content/lives/` (its README is the format and the voice) tells who lives and works in the 45 places. `data/lives.ts` reads it and is the only file that does.

- A place shows its new life once it has a design whose places cover every scene of that life (`data/designs.json`). Until then its page, its card and its apps tell the old story from `content/families/`. `LIVES=all` in the environment shows every life that exists, whatever its home: `LIVES=all pnpm dev`. The tests of the lives set it before they load anything.
- A life may be missing, and a place may have nobody yet. Neither stops a page.
- `pages/life.ts` is the page of a household (`/family/<slug>`) and of a company (`/company/<slug>`). Addresses in it: `#<person>`, `#b-<scene>`, `#m-<month>`.
- `day.ts`, `components/day.ts` and `client/day.ts` are the day in the house: who is where at an hour. Without a script it is a table. `data/scheme.ts` lays out the rooms of a home that has no new plan, from their sizes and what lies beside what, and the page says that it is a scheme.
- `data/county.ts` holds the geography, `components/county.ts` draws it: `/county` is the map, `/county-year` the calendar. The calendar exists once more than three lives are shown.
- `pages/wants.ts` is `/user-stories`: every user story of the shown lives under its app, each with the scene that shows it. `client/wants.ts` filters by app and keeps the choice in the address (`?app=immich`).
- `components/answers.ts` says why the Brennans live in three homes, on every page where two of them stand together. `/people` offers each of them once.
- A film was made with the people of the old story. Once its home shows its life, the front page says that the film has an earlier cast and names nobody from it.
- `data/people.ts` sorts people by what they do, when they work, whom they live with and what they rented, for `/people`. The title of a job decides first; a title no rule knows falls back to the role of the person.
- `data/lived.ts` puts a life into the form of an old story, so that the front page, a home and the apps need to know only one form.

## Pictures of the homes

`public/renders/index.json` (written by `scripts/render-stills.mjs`) names every render by home and view, and says what is where in it. `data/pictures.ts` and `data/opened.ts` read the names there and nowhere else, so a new render needs no change in code. Run `pnpm site:pictures` after adding some. `SITE_RENDERS=<folder>` reads another folder, to look at renders before they are in place.

| In the index | What it is | Without it |
| --- | --- | --- |
| `wide`, `tall`, `inside` | From the street, the same for a phone, and a room | The picture from `portal/showcase` or `portal/previews`; an office gets a drawing |
| `above` | The home closed and without its roof, from one camera | Its card and its page show one picture, and nothing moves |
| `apart` | Closed, without its roof and with its floors apart; `lights` has all three in four lights | No "Floors"; no sun to move |

A home whose design has changed has no pictures of the new one until `node scripts/render-stills.mjs <id>` has run and `scripts/stills.json` names it. Until then `isCurrent` in `data/pictures.ts` keeps the old pictures off the pages of its household, which show the drawn house instead. The page of the home itself and `/homes` still show the old ones.

A set counts only when all of its files are there and of one size: they lie exactly over each other.

A link to a page shows a JPEG of 1200 by 630: the home's or the family's from `portal/`, `OFFICES_PREVIEW` in `data/pictures.ts` for the offices, and `PREVIEW` for the front page, the apps, the 404 page, the old player's addresses and the player. The words for those two are written there. The old portal has others for the second, and they are wrong about it. The offices' picture, `public/renders/offices.jpg`, is cut by hand from `agency-printworks-inside.webp`; cut it again when that render changes.

## A home that opens

- `components/toy.ts` writes it. Without a script it is one picture, the closed home by day. `client/toy.ts` adds the three keys, the roof that can be pulled and the sun, and fetches the other pictures after the page has loaded, in the size shown.
- `client/lift.ts` lifts the roof of a card: under a pointer, with the keyboard's focus, or in the middle of a phone's screen. One at a time.
- `shape` in the index is what the roof is cut out by (`cuts` in `data/opened.ts`). `data/labels.ts` chooses which names have room on a picture.
- With Save-Data nothing is fetched and nothing opens. With reduced motion the pictures change without a movement.
- Every page opens at midday, on every visit. Another light only ever comes from the visitor's own hand.
- `pnpm site:houses` plans each home, writes `public/brand/houses/<id>.svg` (closed, `-open` and `-roof`) and `data/rooms.json`. `test/opened.test.ts` fails when they are out of date. A page counts a home's storeys from there as well: `content/houses/index.json` counts levels, and a landing two steps up is one.

## The offices

They are public, as they were on the site before. The owner decided so on 25 December 2026. `OFFICES_PUBLIC` in `data/status.ts` is `true`, and with it the offices have their link in the header and footer, a band on the front page, their stories in the list of apps, and `/workplace` in the sitemap.

- `/workplace?space=<office>&app=<app>` opens an office at one of its apps, and `&desk=<desk>` at a desk with no story open. `/s/<app>` leads there for every app whose story is set in an office, so the row of that app is brought to the top of the screen with its story open. It stays in its place when a story above it closes.
- An office belongs to a company, not to a family. The labels a page owes (`fine`: `fictional-family`, `fictional-company` or both) say whom it shows. Its gold bar, the captions under its screenshots and the heading in its footer follow from them (`shows()` in `components/layout.ts`).
- The front page, the list of apps and the 404 page show both, so every sentence on them has to fit a home and an office.

`false` takes them back to a draft: no page leads to an office or names one, the front page and the 404 page speak of families alone, `sitemap.xml` leaves the offices out, and `/workplace` only answers the addresses that are already shared. It then begins with the app of the link, says that the offices are a work in progress, and is `noindex, nofollow` without a canonical address. `test/offices.test.ts` checks both states.

## Words

- A sentence from `content/story/claims.json` is printed by its id (`claim('hub-what')`), never retyped. A claim on hold throws.
- claims.json says nothing of Companion Scan, Compass, Capture or the server on a stick. Those sentences are ci.computer's (`apps/site/app/page.tsx` in CI-Public-Website, without its prices and sizes), with its note that Scan and Capture are in pre-release. Change them here when they change there.
- `hub-what` says that everything stays local. claims.json asks for `internet-steps` with it, so every page that prints the first has the second once: under the agents, under "How the Core starts", or in the footer (`fine`).
- `names-logos-owners` is in every footer. It supersedes `names-owners`, which explains the word "replaces" and stands on no page here: a pair is written "<app>, alternative to <service>".
- The scene of a life never names a service beside its app. Why somebody has the app is often a made-up fault of what they rented before, and claims.json (`f-incumbent-claims`) forbids that beside a company's name. The pair stands once, in the list of apps. `test/life.test.ts` checks every scene.
- No price, date or Core specification is written here. Each band links to ci.computer.
- The pictures of Scan and Compass are simulations. ci.computer says so beside them, and so do their cards. A new picture from there keeps the label that it has there.
- `content/story/lander.json` puts seven comparisons on hold (`hold`). `mayCompare()` in `data/pairs.ts` keeps them, and any pair a copy rule stops, off the pages. The list of apps prints the store's own comparisons, as the published one does.
- `test/copy.test.ts` runs the repository's copy gate (`scripts/story/lib/site-copy.mts`) over the pages. The guard that keeps builders' names out reads the pages, the data in `public/` and the player's source.

## Addresses that must not change

- `/s/<app>` is printed in the films. `data/published-stories.json` is where the published site sent each one, and `data/directory.ts` keeps every story there. Where the place shows its life now, the link leads to the scene with the app, or in at the door of the same home. The list of apps shows the scene of a life (`sceneStories`) wherever there is one, and the old question only for the rest.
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
