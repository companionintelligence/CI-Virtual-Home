# Haddad · Epiphany · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Epiphany |
| Family / variant | Haddad · haddad |
| Illustrative construction comparison | $490,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A visualisation studio, three people and one Companion Core in the Den. |
| Family introduction | Dalia runs an architectural visualisation studio from the Den, and Samir is its technical lead. Their daughter Yasmin studies geography upstairs. These are moments from their first week with one Companion Core. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/epiphany.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Dalia | 46 / parent | runs a visualisation studio | Interests are established by the existing tour actions. |
| Samir | 48 / parent | technical lead at the studio | Interests are established by the existing tour actions. |
| Yasmin | 20 / adult-child | university student | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| haddad-01 | copy-updated | Removed both companion name/personality fields and all legacy agent identities from titles, narration, the greeting and author notes. Human names, software names, operational jobs, runtime, voices, memory flags and approval owners remain. Neutral wording now feeds the affected scene cuts, Dalia ad and film when the parent regenerates them. |
| haddad-02 | copy-updated | The agent prepares enquiry fields in its browser; Dalia checks before saving in Twenty. Her job and limits state preparation followed by human saving/sending. Removed the completed Salesforce-migration assertion while preserving its existing task comparison. The Nextcloud paragraph explicitly uses Dalia's device, and the proof paragraph identifies PDF inputs. |
| haddad-03 | copy-updated | Framed the room-led stories as moments from the first week. The installation pause now leads into Dalia returning for her greeting. Friday and Sunday remain; the cream lunch and Saturday garden entry explicitly look back. Removed the sketch's conflicting lunch cue, made supper explicit, and called the shared exam/review view a family calendar. |
| haddad-04 | claim-scoped | Narrowed the inherited Koodo capability to reading/bookmarking imported ebooks in the browser. Kept the sound reference-book popup and existing Kindle task comparison. Author notes place library location with the selected data source and avoid reliance on sync or AI features. This respects the parent reconciliation that server storage is possible without asserting a verified installed/reachable data source. |
| haddad-05 | copy-updated | Retitled the Grist result 'Two measurements, one flood' and retained the actual sorting/date finding. Linked the earlier preserved source and survey dates to the existing river study, without adding a directional map result or an app integration. |
| haddad-06 | copy-updated | The final sentence now invites exploration of Companion Core for a home or studio, matching the unchanged hardware CTA. Preserved conditional file-storage wording and left the engine's signoff out of the source. |
| B2-SH-01 | metadata-corrected | Removed the two legacy companion identity/personality records entirely. Kept the cast, archetypes and operational agent metadata; no replacement persona or device identity was introduced. |
| B2-SH-02 | claim-scoped | Kept the scenes as family use cases with human decisions, without promising that navigation operates apps or changes props. Clarified the digital Nextcloud folder and PDF proof inputs; author notes retain the existing desk, sofas, bed/rug and workbench contexts. Added no detail controls or demonstrations. |
| B2-SH-04 | copy-updated | Updated the authored text used by derived hooks/captions and the existing selected film beats. Preserved every film flag and scene route. Generated manifests, timing, media files and audiovisual approval remain with the parent; none was regenerated here. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- haddad passed: 0 errors, 0 review findings, 0 warnings; 25 beats; estimated film about 95 seconds and 198 spoken words including closing/signoff.
- Protected-field comparison against the pre-edit in-memory source passed: exact house/slug, cast identities/ages/roles/archetypes, chapter/beat IDs and order, app/replaces/with/service metadata, member/agent/approval/speaker IDs, anchors/cameras/emphasis, film flags, controls, phone rows and CTA labels/destinations are unchanged. Both sacred disclosure notes are unchanged.
- Source text budgets passed, and all eight author notes are at most 240 characters. The family has no authored day outline or member profile bios to update. Companion runtime/voice/memory and Samir's operational job/limits remain unchanged.
- Koodo's installed/reachable and selected data source, optional sync/tier terms, and its documented local-port storage limitation remain Verify. No server was run or configured, and no claim is made that Core storage is impossible.
- Twenty browser authentication/handoff, local-model selection, downloaded Dutch language models, completed Linkwarden captures, renewal notifications and monitoring targets remain untested setup questions. The copy changes do not assert those checks passed.
- The parent owns propagation to all ten derived cuts, three character ads, the eight-beat film plan, shared chips/caveats, timing, bakes and generated views. Existing media, screenshots and audit history were not edited.
- B2-SH-03 concerns the Brennan variants and B2-SH-05 concerns Adeniran's legacy ads; neither calls for a Haddad source edit.
- Phase one is complete. content/families/haddad.json and this resolutions record are frozen before the read-only Hwang audit.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Samir carries the parcel in | Setup / household context | Samir | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Dalia lifts out the Core | Setup / household context | Dalia | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | The Core wakes on the desk | Setup / household context | Samir | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Yasmin joins from her phone | Setup / household context | Yasmin | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Dalia picks the first agent | [Nextcloud](https://hub.ci.computer/store/nextcloud), [Twenty](https://hub.ci.computer/store/twenty) | Dalia | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | The agent answers Dalia | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Dalia | an agent with its own browser and tools, running in its own sandbox | First run; medium view of core | core; caption navigation |
| 07 `den-enquiry` | A new courtyard house enquiry | [Twenty](https://hub.ci.computer/store/twenty) | Dalia | keep customers, deals and custom fields in a CRM you host yourself | The Den; medium view of core | core; caption navigation |
| 08 `den-pipeline` | How the studio delivers a project | [draw.io](https://hub.ci.computer/store/drawio) | Samir | draw flowcharts, floor plans and network maps in the browser | The Den; wide view of room | room; caption navigation |
| 09 `den-brief` | The courtyard brief and site photos | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Dalia | your files, calendar and contacts on your own Core, synced to your devices | The Den; close view of bookshelf | bookshelf; caption navigation |
| 10 `lounge-repo` | Samir tags the export script | [Forgejo](https://hub.ci.computer/store/forgejo) | Samir | host your own git repositories, issues and pull requests on your Core | The lounge; medium view of sofa | sofa; caption navigation |
| 11 `lounge-read` | A roof drawing for the call | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Dalia | read and bookmark imported ebooks in your browser | The lounge; medium view of sofa | sofa; caption navigation |
| 12 `lounge-errand` | The agent reads the release notes | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Samir | an agent with its own browser and tools, running in its own sandbox | The lounge; wide view of room | room; caption navigation |
| 13 `lounge-proof` | A proof for the courtyard | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Samir | merge, split, compress and convert PDFs on your own Core | The lounge; medium view of sofa | sofa; caption navigation |
| 14 `garage-plotter` | Will the studio apps be ready? | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Samir | watch your services and get an alert when one goes down | The garage; wide view of room | room; caption navigation |
| 15 `dining-week` | Exam dates join the family calendar | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Yasmin | your files, calendar and contacts on your own Core, synced to your devices | At the dining table; medium view of glass dining table | glass dining table; caption navigation |
| 16 `dining-renewal` | Is the texture library worth renewing? | [Wallos](https://hub.ci.computer/store/wallos) | Dalia | track every subscription you pay for and get a reminder before it renews | At the dining table; wide view of room | room; caption navigation |
| 17 `dining-map` | A map from memory | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Yasmin | a whiteboard with a hand-drawn look | At the dining table; medium view of glass dining table | glass dining table; caption navigation |
| 18 `kitchen-supper` | Limes for the squash curry | [HomeHub](https://hub.ci.computer/store/homehub) | Yasmin | a shared household hub for notes, shopping, chores and expenses, with a recipe book | The kitchen; medium view of kitchen island | kitchen island; caption navigation |
| 19 `kitchen-expiry` | The cream goes into lunch | [HomeHub](https://hub.ci.computer/store/homehub) | Dalia | a shared household hub with a recipe book and an expiry tracker | The kitchen; close view of fridge | fridge; caption navigation |
| 20 `bed-lookup` | Yasmin’s source disappears | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Yasmin | save web pages with a screenshot and PDF so they survive link rot | Yasmin upstairs; medium view of upholstered bed | upholstered bed; caption navigation |
| 21 `bed-translate` | Yasmin translates a planning report | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Yasmin | translate text and documents on your own Core | Yasmin upstairs; wide view of room | room; caption navigation |
| 22 `bed-stats` | Yasmin untangles a date column | [JupyterLab](https://hub.ci.computer/store/jupyterlab), [Open WebUI](https://hub.ci.computer/store/open-webui) | Yasmin | write and run notebooks, code and data in a browser, on your Core | Yasmin upstairs; close view of upholstered bed | upholstered bed; caption navigation |
| 23 `bed-river` | Two measurements, one flood | [Grist](https://hub.ci.computer/store/grist) | Yasmin | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Yasmin upstairs; wide view of room | room; caption navigation |
| 24 `garden-topiary` | Saturday’s trim goes in the journal | [HortusFox](https://hub.ci.computer/store/hortusfox) | Samir | track your plants, watering and care history with photos and a garden journal | The front garden; medium view of bed | bed; caption navigation |
| 25 `outro-street` | From the den to the bedroom | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Samir carries the parcel in

`ftue-delivery`

Tuesday morning, Samir brings the parcel from the timber step to the cleared Den desk. Their first week begins.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/01-mobile.jpg>) |

### 02 · Dalia lifts out the Core

`ftue-unbox`

Dalia lifts the Companion Core out first. Under it lie the power cable, the quick-start guide and the recovery USB drive, and Yasmin reads the guide.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/02-mobile.jpg>) |

### 03 · The Core wakes on the desk

`ftue-plug-in`

Samir plugs in the cable, and Dalia presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/03-mobile.jpg>) |

### 04 · Yasmin joins from her phone

`ftue-join`

Yasmin opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/04-mobile.jpg>) |

### 05 · Dalia picks the first agent

`ftue-pick`

In the Companion Hub store, Dalia picks OpenClaw, and the family adds Nextcloud and Twenty. They leave the apps to install.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/05-mobile.jpg>) |

### 06 · The agent answers Dalia

`ftue-hello`

After installation, Dalia returns to the Core and sends a first message. She reads the reply.

**Agent:** Morning, Dalia. What’s first on the list?

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/06-mobile.jpg>) |

### 07 · A new courtyard house enquiry

`den-enquiry`

An architect asks about a courtyard house. The agent prepares fields in its browser; Dalia checks before saving the enquiry in Twenty.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-mobile.jpg>) |

### 08 · How the studio delivers a project

`den-pipeline`

Samir opens draw.io from the Core and maps the delivery steps. Dalia moves one box. He saves the diagram on his laptop.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/08-mobile.jpg>) |

### 09 · The courtyard brief and site photos

`den-brief`

On her device, Dalia files the architect’s brief and site photos in Nextcloud. She keeps them together in the courtyard project folder on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/09-mobile.jpg>) |

### 10 · Samir tags the export script

`lounge-repo`

By Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/10-mobile.jpg>) |

### 11 · A roof drawing for the call

`lounge-read`

A client asks about a courtyard roof. On the sofa, Dalia opens a reference book in Koodo Reader and bookmarks the drawing for their call.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/11-mobile.jpg>) |

### 12 · The agent reads the release notes

`lounge-errand`

The studio’s render plug-in has a new release. Samir’s agent reads the notes in its own browser and lists the changes. Samir decides whether to update.

**Agent:** That is the list of changes. Whether to update is your decision.

**Note:** OpenClaw reaches websites over your home internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/12-mobile.jpg>) |

### 13 · A proof for the courtyard

`lounge-proof`

The courtyard looks different in afternoon light. Samir merges PDFs of the morning and afternoon views with Stirling-PDF so Dalia can compare them.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/13-mobile.jpg>) |

### 14 · Will the studio apps be ready?

`garage-plotter`

At the workbench, Samir sets up Uptime Kuma to check the studio apps on the home network. He wants to catch outages before client reviews.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/14-mobile.jpg>) |

### 15 · Exam dates join the family calendar

`dining-week`

After Sunday lunch, Yasmin adds her exams to the shared Nextcloud calendar. Around the glass table, they check for clashes with studio reviews.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/15-mobile.jpg>) |

### 16 · Is the texture library worth renewing?

`dining-renewal`

Wallos reminds Dalia a week before the texture library renews. She asks Samir when they last used it. They decide together.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/16-mobile.jpg>) |

### 17 · A map from memory

`dining-map`

At the glass table, Yasmin draws the river bends from memory in Excalidraw. She leaves room for the old course until she finds her source.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/17-mobile.jpg>) |

### 18 · Limes for the squash curry

`kitchen-supper`

It’s Yasmin’s turn to cook supper. At the kitchen island, she checks the squash curry recipe in HomeHub and adds limes to the shopping list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/18-mobile.jpg>) |

### 19 · The cream goes into lunch

`kitchen-expiry`

Earlier that week, Dalia checks the date she entered for the cream in HomeHub. With a day left, she uses it in the lunch sauce.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/19-mobile.jpg>) |

### 20 · Yasmin’s source disappears

`bed-lookup`

Yasmin’s river essay has a broken link. Reading in bed, she opens the screenshot and PDF saved earlier in Linkwarden on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/20-mobile.jpg>) |

### 21 · Yasmin translates a planning report

`bed-translate`

On the bedroom rug, Yasmin works through a Dutch planning report. She translates passages with LibreTranslate on the Core using models downloaded once.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/21-mobile.jpg>) |

### 22 · Yasmin untangles a date column

`bed-stats`

A column of dates will not parse in her JupyterLab notebook. Yasmin asks a model on the Core through Open WebUI, then fixes the line herself.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/22-mobile.jpg>) |

### 23 · Two measurements, one flood

`bed-river`

Yasmin sorts her river survey dates in Grist. Two measurements she thought were a year apart came from the same flood.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/23-mobile.jpg>) |

### 24 · Saturday’s trim goes in the journal

`garden-topiary`

Earlier that weekend, Samir clips the round topiary in the front bed. He writes the date in the HortusFox journal on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/24-mobile.jpg>) |

### 25 · From the den to the bedroom

`outro-street`

The courtyard brief downstairs and Yasmin’s geography sources upstairs share one Companion Core in the den.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/25-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/25-mobile.jpg>) |

### Closing

Your client files, scripts and ebooks can sit on a Companion Core at home. Explore Companion Core for your home or studio.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · A new courtyard house enquiry

`haddad-scene-01-den-enquiry` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-enquiry | An architect asks about a courtyard house. The agent prepares fields in its browser; Dalia checks before saving the enquiry in Twenty. | Twenty, alternative to Salesforce | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Samir tags the export script

`haddad-scene-02-lounge-repo` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-repo | By Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core. | Forgejo, alternative to GitHub | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · The cream goes into lunch

`haddad-scene-03-kitchen-expiry` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-expiry | Earlier that week, Dalia checks the date she entered for the cream in HomeHub. With a day left, she uses it in the lunch sauce. | HomeHub, alternative to Cozi | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Yasmin’s source disappears

`haddad-scene-04-bed-lookup` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bed-lookup | Yasmin’s river essay has a broken link. Reading in bed, she opens the screenshot and PDF saved earlier in Linkwarden on the Core. | Linkwarden, alternative to Raindrop.io | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · How the studio delivers a project

`haddad-scene-05-den-pipeline` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-pipeline | Samir opens draw.io from the Core and maps the delivery steps. Dalia moves one box. He saves the diagram on his laptop. | draw.io, alternative to Lucidchart | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · The courtyard brief and site photos

`haddad-scene-06-den-brief` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-brief | On her device, Dalia files the architect’s brief and site photos in Nextcloud. She keeps them together in the courtyard project folder on the Core. | Nextcloud, alternative to Dropbox | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · A roof drawing for the call

`haddad-scene-07-lounge-read` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-read | A client asks about a courtyard roof. On the sofa, Dalia opens a reference book in Koodo Reader and bookmarks the drawing for their call. | Koodo Reader, alternative to Kindle | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · The agent reads the release notes

`haddad-scene-08-lounge-errand` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-errand | The studio’s render plug-in has a new release. Samir’s agent reads the notes in its own browser and lists the changes. Samir decides whether to update. | OpenClaw | OpenClaw reaches websites over your home internet. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · A proof for the courtyard

`haddad-scene-09-lounge-proof` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| lounge-proof | The courtyard looks different in afternoon light. Samir merges PDFs of the morning and afternoon views with Stirling-PDF so Dalia can compare them. | Stirling-PDF, alternative to Adobe Acrobat | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Will the studio apps be ready?

`haddad-scene-10-garage-plotter` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garage-plotter | At the workbench, Samir sets up Uptime Kuma to check the studio apps on the home network. He wants to catch outages before client reviews. | Uptime Kuma, alternative to Datadog | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Dalia · haddad-dalia

**Hook:** A new courtyard house enquiry

An architect asks about a courtyard house. The agent prepares fields in its browser; Dalia checks before saving the enquiry in Twenty.

### Samir · haddad-samir

**Hook:** Samir tags the export script

By Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core.

### Yasmin · haddad-yasmin

**Hook:** Yasmin’s source disappears

Yasmin’s river essay has a broken link. Reading in bed, she opens the screenshot and PDF saved earlier in Linkwarden on the Core.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Tuesday morning, Samir brings the parcel from the timber step to the cleared Den desk. Their first week begins. | — |
| ftue-plug-in | Samir plugs in the cable, and Dalia presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | After installation, Dalia returns to the Core and sends a first message. She reads the reply. | — |
| den-enquiry | An architect asks about a courtyard house. The agent prepares fields in its browser; Dalia checks before saving the enquiry in Twenty. | — |
| lounge-repo | By Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core. | — |
| kitchen-expiry | Earlier that week, Dalia checks the date she entered for the cream in HomeHub. With a day left, she uses it in the lunch sauce. | — |
| bed-lookup | Yasmin’s river essay has a broken link. Reading in bed, she opens the screenshot and PDF saved earlier in Linkwarden on the Core. | — |
| outro-street | The courtyard brief downstairs and Yasmin’s geography sources upstairs share one Companion Core in the den. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
