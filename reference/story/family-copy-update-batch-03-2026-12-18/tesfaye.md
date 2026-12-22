# Tesfaye · The Mirage · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | The Mirage |
| Family / variant | Tesfaye · tesfaye |
| Illustrative construction comparison | $770,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A lake house, four people, and one Companion Core in the kitchen. |
| Family introduction | Hana keeps the household running from the den, and Dawit writes code at the kitchen table. Selam, fifteen, reads in the loft at the top of the house. Bruk, nineteen, photographs and plays piano in the living salon. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/mirage.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Hana | 49 / parent | hospital operations manager | Interests are established by the existing tour actions. |
| Dawit | 51 / parent | systems engineer | Interests are established by the existing tour actions. |
| Selam | 15 / teen | secondary school | Interests are established by the existing tour actions. |
| Bruk | 19 / adult-child | photography student | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| tesfaye-01 | copy-updated | Removed both companion name/personality keys and every legacy helper identity in visible and hidden prose. Hana’s first greeting, Dawit’s form check and Hana’s regatta lookup now use neutral agents. Human names, product names, existing jobs/limits, runtime/voice/memory and approval ownership remain. |
| tesfaye-02 | claim-scoped | Paperless-ngx now receives existing scans, with Hana checking recognized text and tags before searching for the boiler letter. The capability describes searchable scans and configured tags rather than assured classification of every page. No scanner prop, AI tool or detail panel was added. |
| tesfaye-03 | claim-scoped | PhotoPrism capability now describes browsing/labeling photos stored on the Core. Bruk compares portfolio candidates using library labels and chooses the final photo himself. Removed the blanket upload claim and ambiguous original-file tagging; optional location/map services remain scoped in author notes. |
| tesfaye-04 | claim-scoped | The practice-hour scene is planned by Dawit, and saving pendant/floor-lamp settings is conditional on compatible connected lamps. The capability refers to connected compatible devices. Removed the unqualified no-cloud-account statement; author notes retain unresolved integration/hardware boundaries. |
| tesfaye-05 | metadata-corrected | Corrected the author annotation to the main-floor breakfast bar, separate round kitchen table, salon sofa/upright piano and loft daybed. Existing kitchen-counter narration and all spatial values remain unchanged. |
| tesfaye-06 | copy-updated | Changed the closing invitation from browsing the app store to exploring Companion Core for the household. Preserved the existing See Companion Core button label and hardware URL exactly. |
| B3-SH-01 | copy-updated | Removed source agent identity/personality records and named-agent text while retaining real software names, warm human participation and all operational/route metadata. |
| B3-SH-02 | metadata-corrected | Aligned this family’s internal room/prop annotations with the actual breakfast bar and separate loft daybed. Kept existing app activities, rooms, props, anchors and cameras, with people’s actions remaining narrated rather than requiring rendered humans. |
| B3-SH-03 | claim-scoped | Added Hana’s OCR/tag check, Dawit supplying the rota calculation and checking a date before saving, and Bruk adding existing takes to Navidrome’s scanned folder before Hana listens after refresh. Scoped Memory to selected saved notes, lamp connections to compatible setup, and LibreTranslate use to downloaded models. |
| B3-SH-04 | claim-scoped | Kept specific named family participation in delivery, unpacking, power, Wi-Fi selection, app selection and outro. Preserved existing disclosure notes, chip arrays and interaction structure. Updated only source words feeding later cuts/ads/film; author notes distinguish caption controls from actual app/prop operation. Parent owns regeneration and media review. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- tesfaye passed: 23 beats; zero errors, zero review findings and zero warnings. The validator reports 193 spoken film words, within the requested 215-word limit and 205-word target.
- Protected fields were compared against /tmp/ci-batch03-copy-before.json. House/slug, cast identities/names/ages/roles/work/archetypes, chapter/beat order and IDs, apps/replaces/with/service, member/agent/approval/speaker IDs, anchors/cameras/emphasis, film flags, phone rows, controls and CTA labels/destinations are unchanged. No detail panels, profiles or day entries were added.
- Existing companion jobs/limits and runtime/voice/memory values remain unchanged. All original popup disclosure notes and chip arrays remain verbatim. Sound setup and outro popup copy remains verbatim; household-doer constraints were not applied to these phase-labeled moments.
- Open WebUI endpoints/model choices, selected Memory imports/agent connection/chat transport, club website form access, Paperless matching/OCR results, PhotoPrism settings, Home Assistant lamp integrations and Navidrome folder/refresh/client setup remain Verify. No actual server app, account, licence or hardware was configured or tested.
- LibreTranslate language-model availability and translation quality remain unverified; Selam writes her own version. Her Grist/JupyterLab activities remain separate human actions, without an invented automatic integration or transfer method.
- The lake-club rota remains Dawit’s personal project. The existing ingredients, household pickup, portfolio/tutor/exhibition work, piano practice and poetry homework remain; no employment, cultural, travel or family facts were added. Thursday, Friday, Saturday and holiday scenes are separate moments in the walk.
- All six final Tesfaye findings, including the parent’s closing correction, and all four applicable shared findings are accounted for. Revised authored captions/notes feed the parent’s later ten-cut, character-ad and film regeneration. No bake, manifest, shared code, Desktop packet, screenshot, copy book or audit history was edited.
- The source and this resolution file are frozen after validation for parent integration. Script validation is not an application-operation, geometry, audio/video, release or deployed-configuration certification.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Bruk brings the parcel upstairs | Setup / household context | Family | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Selam unpacks the Core | Setup / household context | Selam | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Hana and Dawit choose their apps | [Vikunja](https://hub.ci.computer/store/vikunja), [Gitea](https://hub.ci.computer/store/gitea) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Hana sends her first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Hana | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `kitchen-gitea` | Dawit's boat rota | [Gitea](https://hub.ci.computer/store/gitea) | Dawit | host private Git repositories, pull requests and issues on your Core | The kitchen; medium view of round dining table | round dining table; caption navigation |
| 08 `kitchen-paper` | Hana finds the boiler letter | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Hana | archive scanned paperwork with searchable text and configured tags | The kitchen; close view of counter run | counter run; caption navigation |
| 09 `kitchen-errand` | Dawit checks the boat booking | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Dawit | an agent with its own browser, running in its own sandbox on your Core | The kitchen; medium view of counter run | counter run; caption navigation |
| 10 `kitchen-model` | January’s rota slips a week | [Open WebUI](https://hub.ci.computer/store/open-webui), [Gitea](https://hub.ci.computer/store/gitea) | Dawit | chat with models running on your own Core, from any browser | The kitchen; close view of round dining table | round dining table; caption navigation |
| 11 `loggia-meals` | Teff flour joins the list | [HomeHub](https://hub.ci.computer/store/homehub) | Hana | keep a shared household shopping list | The loggia table; wide view of trestle table | trestle table; caption navigation |
| 12 `garden-herbs` | Dawit sows the balcony herbs | [Donetick](https://hub.ci.computer/store/donetick) | Dawit | assign and track household chores and recurring tasks, with NFC tag completion | Out on the balcony; medium view of planter | planter; caption navigation |
| 13 `living-photos` | Bruk chooses a portfolio photo | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Bruk | browse and label photos stored on your Core | Bruk's living salon; medium view of sofa | sofa; caption navigation |
| 14 `living-scene` | A scene for Bruk's practice hour | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Dawit | save and apply states for compatible devices connected to Home Assistant | Bruk's living salon; wide view of room | room; caption navigation |
| 15 `living-takes` | Bruk saves a rough take | [Navidrome](https://hub.ci.computer/store/navidrome) | Bruk | stream your existing music collection to a compatible browser or app | Bruk's living salon; medium view of upright piano | upright piano; caption navigation |
| 16 `living-crit` | Bruk writes down the critique | [Obsidian](https://hub.ci.computer/store/obsidian) | Bruk | the Obsidian note app in your browser; notes stay as local Markdown files | Bruk's living salon; close view of sofa | sofa; caption navigation |
| 17 `den-tasks` | Who's picking up Hana's mother? | [Vikunja](https://hub.ci.computer/store/vikunja) | Hana | lists, boards and calendars for tasks, with reminders and recurring jobs | Hana's den; medium view of tuxedo sofa | tuxedo sofa; caption navigation |
| 18 `den-pad` | Bruk revises his exhibition statement | [CryptPad](https://hub.ci.computer/store/cryptpad) | Bruk | write, draw and plan together | Hana's den; wide view of room | room; caption navigation |
| 19 `den-memory` | Hana checks the regatta date | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Hana | find selected saved notes on your Core and supply context to your agent | Hana's den; close view of tuxedo sofa | tuxedo sofa; caption navigation |
| 20 `loft-coots` | Selam tallies coots from the loft | [Grist](https://hub.ci.computer/store/grist), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Selam | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Selam's reading loft; medium view of telescope | telescope; caption navigation |
| 21 `loft-lookup` | Selam's poetry homework | [BookLore](https://hub.ci.computer/store/booklore) | Selam | manage and read books, comics and PDFs, with covers and details filled in | Selam's reading loft; close view of low bookshelf | low bookshelf; caption navigation |
| 22 `loft-poem` | Translating a tricky line | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Selam | translate text and documents on your own Core | Selam's reading loft; wide view of low bookshelf | low bookshelf; caption navigation |
| 23 `outro-street` | From the kitchen to the loft | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Bruk brings the parcel upstairs

`ftue-delivery`

Bruk collects the Companion Core at the front door. He carries the parcel up the stairs to the kitchen counter.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/01-mobile.jpg>) |

### 02 · Selam unpacks the Core

`ftue-unbox`

Selam lifts the Companion Core out of its carton. Bruk lays out the power cable, the quick-start guide and the recovery USB drive.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

The cable goes in, Hana presses the button, and the Core wakes. It opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

In her phone's Wi-Fi settings, Hana joins the Core's own network, then picks the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/04-mobile.jpg>) |

### 05 · Hana and Dawit choose their apps

`ftue-pick`

In the Companion Hub store, Hana picks Hermes and Dawit chooses OpenClaw. Companion Memory comes with them. The family adds Vikunja and Gitea.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/05-mobile.jpg>) |

### 06 · Hana sends her first message

`ftue-hello`

At the counter, Hana greets her agent. Its reply comes from the Core beside her.

**Agent:** Hello, Hana. Where shall we begin?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/06-mobile.jpg>) |

### 07 · Dawit's boat rota

`kitchen-gitea`

At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/07-mobile.jpg>) |

### 08 · Hana finds the boiler letter

`kitchen-paper`

Hana imports scans of the boiler letter and school trip form into Paperless-ngx. She checks the text and tags, then searches for ‘boiler’.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/08-mobile.jpg>) |

### 09 · Dawit checks the boat booking

`kitchen-errand`

The agent fills Saturday’s boat-slot form on the lake club’s website. Dawit checks each field before submitting it himself.

**Agent:** The form is filled in. Please read each field before you send it.

**Note:** OpenClaw reaches websites over your home internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/09-mobile.jpg>) |

### 10 · January’s rota slips a week

`kitchen-model`

Dawit gives Open WebUI’s local model the rota’s date calculation. He checks a date before saving his fix in Gitea.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/10-mobile.jpg>) |

### 11 · Teff flour joins the list

`loggia-meals`

At the long loggia table on Saturday morning, Hana plans the week’s dinners. Dawit adds teff flour and lentils to their shared HomeHub list on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/11-mobile.jpg>) |

### 12 · Dawit sows the balcony herbs

`garden-herbs`

On the balcony off the primary bedroom, Dawit sows herbs in the planter. He sets a recurring job in Donetick to check the soil every morning.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/12-mobile.jpg>) |

### 13 · Bruk chooses a portfolio photo

`living-photos`

From the sofa, Bruk compares portfolio candidates in PhotoPrism. Its library labels help him find favourites on the family Core. He chooses the final photo himself.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/13-mobile.jpg>) |

### 14 · A scene for Bruk's practice hour

`living-scene`

Dawit plans a Home Assistant scene for Bruk’s practice. Once compatible lamps are connected, he can save the pendant and floor lamps’ settings.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/14-mobile.jpg>) |

### 15 · Bruk saves a rough take

`living-takes`

After Thursday’s piano practice, Bruk adds recorded takes to Navidrome’s music folder. Once the library refreshes, Hana listens from the kitchen.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/15-mobile.jpg>) |

### 16 · Bruk writes down the critique

`living-crit`

After critique day, Bruk types his tutor's comments on the portfolio into Obsidian. It runs in a browser session, and the notes are Markdown files on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/16-mobile.jpg>) |

### 17 · Who's picking up Hana's mother?

`den-tasks`

Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/17-mobile.jpg>) |

### 18 · Bruk revises his exhibition statement

`den-pad`

Bruk wants a second opinion on his exhibition statement. He and Hana edit the same paragraph together in CryptPad on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/18-mobile.jpg>) |

### 19 · Hana checks the regatta date

`den-memory`

Hana asks her agent for the regatta date in notes she saved to Companion Memory. She checks the original note herself.

**Agent:** Here is the regatta date. Please check the note.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/19-mobile.jpg>) |

### 20 · Selam tallies coots from the loft

`loft-coots`

On a holiday morning, Selam trains the telescope on the pond. She records the coot count in Grist, then plots the week’s totals in a JupyterLab notebook.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/20-mobile.jpg>) |

### 21 · Selam's poetry homework

`loft-lookup`

At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday.

**Note:** BookLore fetches covers and details from outside.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/21-mobile.jpg>) |

### 22 · Translating a tricky line

`loft-poem`

Selam tries a tricky line in LibreTranslate before writing her own version. It runs on the Core after the needed language models are downloaded.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/22-mobile.jpg>) |

### 23 · From the kitchen to the loft

`outro-street`

The Companion Core in the kitchen holds the boat rota, Bruk's photos and the poetry collection Selam reads upstairs.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/tesfaye/23-mobile.jpg>) |

### Closing

Your tasks, photos, code and questions can live on a Companion Core at home. Explore Companion Core for your household.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Dawit's boat rota

`tesfaye-scene-01-kitchen-gitea` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-gitea | At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core. | Gitea, alternative to GitHub | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Bruk chooses a portfolio photo

`tesfaye-scene-02-living-photos` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-photos | From the sofa, Bruk compares portfolio candidates in PhotoPrism. Its library labels help him find favourites on the family Core. He chooses the final photo himself. | PhotoPrism, alternative to Google Photos | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Who's picking up Hana's mother?

`tesfaye-scene-03-den-tasks` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-tasks | Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board. | Vikunja, alternative to Todoist | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Selam's poetry homework

`tesfaye-scene-04-loft-lookup` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loft-lookup | At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday. | BookLore, alternative to Kindle | BookLore fetches covers and details from outside. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Hana finds the boiler letter

`tesfaye-scene-05-kitchen-paper` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-paper | Hana imports scans of the boiler letter and school trip form into Paperless-ngx. She checks the text and tags, then searches for ‘boiler’. | Paperless-ngx, alternative to Google Drive | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Dawit checks the boat booking

`tesfaye-scene-06-kitchen-errand` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-errand | The agent fills Saturday’s boat-slot form on the lake club’s website. Dawit checks each field before submitting it himself. | OpenClaw WebCLI | OpenClaw reaches websites over your home internet. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · January’s rota slips a week

`tesfaye-scene-07-kitchen-model` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-model | Dawit gives Open WebUI’s local model the rota’s date calculation. He checks a date before saving his fix in Gitea. | Open WebUI, alternative to ChatGPT | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Teff flour joins the list

`tesfaye-scene-08-loggia-meals` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| loggia-meals | At the long loggia table on Saturday morning, Hana plans the week’s dinners. Dawit adds teff flour and lentils to their shared HomeHub list on the Core. | HomeHub, alternative to Cozi | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Dawit sows the balcony herbs

`tesfaye-scene-09-garden-herbs` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garden-herbs | On the balcony off the primary bedroom, Dawit sows herbs in the planter. He sets a recurring job in Donetick to check the soil every morning. | Donetick, alternative to Tody | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · A scene for Bruk's practice hour

`tesfaye-scene-10-living-scene` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-scene | Dawit plans a Home Assistant scene for Bruk’s practice. Once compatible lamps are connected, he can save the pendant and floor lamps’ settings. | Home Assistant, alternative to Google Home | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Hana · tesfaye-hana

**Hook:** Who's picking up Hana's mother?

Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board.

### Dawit · tesfaye-dawit

**Hook:** Dawit's boat rota

At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core.

### Selam · tesfaye-selam

**Hook:** Selam's poetry homework

At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday.

**On-card notes:** BookLore fetches covers and details from outside.

### Bruk · tesfaye-bruk

**Hook:** Bruk chooses a portfolio photo

From the sofa, Bruk compares portfolio candidates in PhotoPrism. Its library labels help him find favourites on the family Core. He chooses the final photo himself.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Bruk collects the Companion Core at the front door. He carries the parcel up the stairs to the kitchen counter. | — |
| ftue-plug-in | The cable goes in, Hana presses the button, and the Core wakes. It opens its own Wi-Fi network. | — |
| ftue-hello | At the counter, Hana greets her agent. Its reply comes from the Core beside her. | Messages pass through the chat service you choose. |
| kitchen-gitea | At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core. | — |
| living-photos | From the sofa, Bruk compares portfolio candidates in PhotoPrism. Its library labels help him find favourites on the family Core. He chooses the final photo himself. | — |
| den-tasks | Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board. | — |
| loft-lookup | At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday. | BookLore fetches covers and details from outside. |
| outro-street | The Companion Core in the kitchen holds the boat rota, Bruk's photos and the poetry collection Selam reads upstairs. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
