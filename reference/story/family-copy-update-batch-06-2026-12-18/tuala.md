# Tuala · Flowery Cottage · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Flowery Cottage |
| Family / variant | Tuala · tuala |
| Illustrative construction comparison | $200,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Two people, one Companion Core, and a cottage full of drawings. |
| Family introduction | Malia draws botanical prints in the sunroom, and Sione builds websites for clients from the study. The print shop and the web work share one Companion Core in a cottage at Rookbeck. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/tuala.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/flowerycottage.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Malia | 44 / partner | botanical illustrator | Interests are established by the existing tour actions. |
| Sione | 46 / partner | freelance web developer | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| tuala-01 | copy-updated | Removed both companion name/personality fields and digital naming from setup, greeting, review/reply narration, dialogue and notes. Actual software/human names, operational jobs/limits and stable IDs remain. |
| tuala-02 | claim-scoped | Sione supplies the formula and sample values to Open WebUI and checks the local model's suggestion in Grist. Capability/note specify a configured local model without claiming automatic Grist access or guaranteed correctness. |
| tuala-03 | claim-scoped | Scoped n8n to workflows hosted on the Core. Its configured email input produces a packing list that Sione checks against source emails for print names and quantities; a short note retains input/output configuration requirements. |
| tuala-04 | claim-scoped | Malia imports a scan of her pencil fern, traces/sizes it and exports the print. A note scopes export destinations/session storage, and the outro describes illustration work without guaranteeing persistent Core drawing files. |
| tuala-05 | metadata-corrected | Replaced the QA-based review exemption with an accurate evidence limitation. The garden author note now describes reference photography without inventing a plant species or changing the legacy ID/location. |
| tuala-06 | copy-updated | The closing invites exploration of Companion Core for illustration work, draft sites and the household list, matching the unchanged button and URL. |
| tuala-07 | claim-scoped | Sione uses the draw.io sketch as a manual guide to group light widgets in GlassHome. A concise note scopes live controls to a connected controller and compatible lights; no automatic import or new app is claimed. |
| B6-SH-01 | copy-updated | Removed digital identities and traits while preserving cast, functional roles, runtime/voice/memory/approval values and legacy source IDs. |
| B6-SH-02 | claim-scoped | Made model, scanned-drawing and email handoffs explicit. Added concise client, reminder, controller and save-location boundaries while retaining human review and existing disclosure notes. |
| B6-SH-03 | copy-updated | Aligned the invitation with the existing See Companion Core hardware CTA, preserving its label and destination. |
| B6-SH-04 | metadata-corrected | Corrected the internal screenshot assurance and preserved warm named setup/outro participation. No app demo, new More control, spatial change or audiovisual approval was introduced. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- tuala passed: 0 errors, 0 review, 0 warnings; 22 beats, 201 spoken film words, estimated film about 96 seconds.
- Protected fields compared against /tmp/ci-batch06-copy-before.json: house/slug/fictional; cast identity/age/role/work/archetype; chapter/beat order and IDs; member/agent/approval/speaker; app/replaces/with/service; anchors/camera/emphasis; film flags; popup kinds, phone headers/rows/controls; detail presence; and CTA are unchanged.
- All pre-existing popup disclosure notes remain exact. Authored chips are unchanged; existing secondary apps are named naturally in body copy or rendered through existing metadata. The source retains eight author notes and no More panels were added.
- Wallos copy now uses American license spelling, an entered renewal date and a configured-delivery note. Joplin's note names the required connected clients/account while preserving the existing server-sync narration.
- Local model selection/availability, private draft-page authentication, mailbox credentials/parser/output, light-controller/entities, reminder delivery, Joplin clients/accounts and Companion Memory retrieval remain real-setup Verify items. No app, account, model, licence or device was configured or tested.
- Inkscape image/Hub persistence and a durable Core save destination remain unverified. Copy makes export explicit and no longer promises stored drawing files in the outro. No storage service, hardware prop or integration was added.
- The parent owns generated views, bakes, manifests, timing, Desktop exports and audiovisual review. Captions/expanded UI and historical QA imagery do not establish operating household apps.
- Phase-one source and this resolution JSON are final and frozen before the Voss audit.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel at the cottage door | Setup / household context | Sione | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Malia | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Sione | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Pick the first agents and apps | [Inkscape](https://hub.ci.computer/store/inkscape), [WordPress](https://hub.ci.computer/store/wordpress) | Malia | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Sione sends his first greeting | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sione | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; caption navigation |
| 07 `study-site` | New pages for a cheesemaker | [WordPress](https://hub.ci.computer/store/wordpress) | Sione | run a website or blog on your own Core | Sione at the writing desk; close view of core | core; caption navigation |
| 08 `study-model` | Why is the total wrong? | [Open WebUI](https://hub.ci.computer/store/open-webui), [Grist](https://hub.ci.computer/store/grist) | Sione | chat with a configured local model through your browser | Sione at the writing desk; medium view of room | room; caption navigation |
| 09 `study-chai` | Which pictures need descriptions? | [WordPress](https://hub.ci.computer/store/wordpress), [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sione | run a website or blog on your own Core | Sione at the writing desk; close view of core | core; caption navigation |
| 10 `study-renewals` | Malia asks about the font license | [Wallos](https://hub.ci.computer/store/wallos) | Sione | track subscriptions and set renewal reminders | Sione at the writing desk; medium view of fireplace | fireplace; caption navigation |
| 11 `living-lights` | Two rooms on one dashboard | [draw.io](https://hub.ci.computer/store/drawio), [GlassHome](https://hub.ci.computer/store/glasshome) | Sione | draw flowcharts, floor plans and network maps in the browser | The living room; medium view of slipcover sofa | slipcover sofa; caption navigation |
| 12 `living-notes` | Malia notes when the ferns unfurl | [Joplin Server](https://hub.ci.computer/store/joplin) | Malia | take notes and keep to-dos that sync across your devices through your own server | The living room; medium view of slipcover sofa | slipcover sofa; caption navigation |
| 13 `living-film` | Malia puts summer on the TV | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Malia | stream your own movies, shows and music to every screen in the house | The living room; wide view of tv stand | tv stand; caption navigation |
| 14 `kitchen-stock` | Jasmine tea for the next shop | [Grocy](https://hub.ci.computer/store/grocy) | Malia | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; close view of counter run | counter run; caption navigation |
| 15 `kitchen-dinner` | Enough flour for coconut buns? | [BookStack](https://hub.ci.computer/store/bookstack), [Grocy](https://hub.ci.computer/store/grocy) | Sione | write a wiki or a set of manuals in books, chapters and pages, with search and history | The kitchen; medium view of range | range; caption navigation |
| 16 `dining-plan` | Malia and Sione plan studio day | [Vikunja](https://hub.ci.computer/store/vikunja) | Malia | lists, boards and calendars for tasks, with reminders and recurring jobs | Around the farmhouse table; wide view of farmhouse table | farmhouse table; caption navigation |
| 17 `dining-orders` | A packing list from order emails | [n8n](https://hub.ci.computer/store/n8n) | Sione | connect your apps with workflows hosted on your Core | Around the farmhouse table; medium view of farmhouse table | farmhouse table; caption navigation |
| 18 `sunroom-line` | A fern to fit | [Inkscape](https://hub.ci.computer/store/inkscape) | Malia | draw logos, diagrams and line art as vector graphics, in your browser | Malia in the sunroom; medium view of easel | easel; caption navigation |
| 19 `sunroom-shop` | Malia captions the columbines | [WordPress](https://hub.ci.computer/store/wordpress) | Malia | run a website or blog on your own Core | Malia in the sunroom; close view of bistro table | bistro table; caption navigation |
| 20 `sunroom-reply` | Which print fits a narrow hall? | [Hermes](https://hub.ci.computer/store/ci-hermes), [Companion Memory](https://hub.ci.computer/store/ci-memory) | Malia | an agent that connects to chat apps, email and more from one self-hosted app | Malia in the sunroom; medium view of room | room; caption navigation |
| 21 `garden-alliums` | Reference pictures for the next print | [Immich](https://hub.ci.computer/store/immich) | Malia | back up, search and organise your family photos and videos | Out in the garden; medium view of garden beds | garden beds; caption navigation |
| 22 `outro-street` | From the study to the sunroom | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel at the cottage door

`ftue-delivery`

Sione brings the Companion Core in through the front door. In the study, Malia clears a space on the writing desk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Malia sets the Core on the desk while Sione reads the guide.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Sione plugs in the cable, and Malia presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

On his phone, Sione joins the Core’s own network, then chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/04-mobile.jpg>) |

### 05 · Pick the first agents and apps

`ftue-pick`

In the Companion Hub store, Malia and Sione pick Hermes and OpenClaw, then add Inkscape and WordPress.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/05-mobile.jpg>) |

### 06 · Sione sends his first greeting

`ftue-hello`

Sione sends OpenClaw a greeting from the writing desk. The reply arrives from the Core beside him.

**Agent:** Good morning, Sione. What would you like to open?

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/06-mobile.jpg>) |

### 07 · New pages for a cheesemaker

`study-site`

A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/07-mobile.jpg>) |

### 08 · Why is the total wrong?

`study-model`

A client's price list in Grist doesn't add up. Sione pastes the formula and sample values into Open WebUI, then checks the local model's suggestion in Grist.

**Note:** Uses a configured local model for this task.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/08-mobile.jpg>) |

### 09 · Which pictures need descriptions?

`study-chai`

OpenClaw reviews the cheesemaker's draft WordPress pages and lists pictures without descriptions. Sione checks the list before editing the pages.

**Agent:** Here is the list. Please read it before you change a page.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/09-mobile.jpg>) |

### 10 · Malia asks about the font license

`study-renewals`

Malia asks when the font license renews. Sione checks the date he entered in Wallos by the fireplace and sets a reminder.

**Note:** Reminder delivery needs a configured notification channel.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/10-mobile.jpg>) |

### 11 · Two rooms on one dashboard

`living-lights`

From the sofa, Sione sketches both rooms in draw.io. Using it as a guide, he groups the sunroom's light widgets on his GlassHome dashboard.

**Note:** Live controls need a connected home controller and compatible lights.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/11-mobile.jpg>) |

### 12 · Malia notes when the ferns unfurl

`living-notes`

Tea beside her, Malia writes down when the ferns unfurled. The notes sync to Joplin Server on the Core, so her other devices find them there.

**Note:** Sync needs Joplin clients connected to the same server account.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/12-mobile.jpg>) |

### 13 · Malia puts summer on the TV

`living-film`

Last summer’s rowboat videos fill the TV while Malia and Sione share the sofa. Jellyfin plays them from a folder on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/13-mobile.jpg>) |

### 14 · Jasmine tea for the next shop

`kitchen-stock`

At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/14-mobile.jpg>) |

### 15 · Enough flour for coconut buns?

`kitchen-dinner`

Before he starts baking, Sione opens his coconut bun recipe in BookStack. He compares the flour it calls for with the pantry count in Grocy.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/15-mobile.jpg>) |

### 16 · Malia and Sione plan studio day

`dining-plan`

The open studio is Saturday, so Malia and Sione plan it on a Vikunja board at the farmhouse table. Vikunja keeps the jobs and their reminders on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/16-mobile.jpg>) |

### 17 · A packing list from order emails

`dining-orders`

Sione's n8n workflow turns connected order emails into a packing list. At the farmhouse table, he checks print names and quantities against the emails before packing.

**Note:** Email access and list output need a configured workflow.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/17-mobile.jpg>) |

### 18 · A fern to fit

`sunroom-line`

A customer sends measurements for a narrow frame. Malia imports a scan of her pencil fern into Inkscape, traces and sizes it, then exports the print.

**Note:** Save exports to a chosen destination; app-session storage may be temporary.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/18-mobile.jpg>) |

### 19 · Malia captions the columbines

`sunroom-shop`

The columbines on the catalogue page still need captions. Malia types them at the bistro table in WordPress, and the draft waits on the Core until she is happy.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/19-mobile.jpg>) |

### 20 · Which print fits a narrow hall?

`sunroom-reply`

A customer needs a print for a narrow hall. Hermes drafts a reply using notes Malia connected to Companion Memory. Malia checks it and sends it herself.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/20-mobile.jpg>) |

### 21 · Reference pictures for the next print

`garden-alliums`

Malia photographs the garden beds for her next print. Over home Wi-Fi, Immich backs up the pictures to the Core. Indexing can take a while.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/21-mobile.jpg>) |

### 22 · From the study to the sunroom

`outro-street`

One Companion Core supports Sione's draft websites, Malia's illustration work and their shared shopping list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/tuala/22-mobile.jpg>) |

### Closing

Explore Companion Core for your illustration work, draft sites and shared shopping list at home.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · New pages for a cheesemaker

`tuala-scene-01-study-site` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| study-site | A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core. | WordPress, alternative to Squarespace | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Jasmine tea for the next shop

`tuala-scene-02-kitchen-stock` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-stock | At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list. | Grocy, alternative to AnyList | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · A fern to fit

`tuala-scene-03-sunroom-line` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| sunroom-line | A customer sends measurements for a narrow frame. Malia imports a scan of her pencil fern into Inkscape, traces and sizes it, then exports the print. | Inkscape, alternative to Adobe Illustrator | Save exports to a chosen destination; app-session storage may be temporary. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Which print fits a narrow hall?

`tuala-scene-04-sunroom-reply` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| sunroom-reply | A customer needs a print for a narrow hall. Hermes drafts a reply using notes Malia connected to Companion Memory. Malia checks it and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Why is the total wrong?

`tuala-scene-05-study-model` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| study-model | A client's price list in Grist doesn't add up. Sione pastes the formula and sample values into Open WebUI, then checks the local model's suggestion in Grist. | Open WebUI, alternative to ChatGPT | Uses a configured local model for this task. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Which pictures need descriptions?

`tuala-scene-06-study-chai` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| study-chai | OpenClaw reviews the cheesemaker's draft WordPress pages and lists pictures without descriptions. Sione checks the list before editing the pages. | WordPress, alternative to Medium | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Malia asks about the font license

`tuala-scene-07-study-renewals` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| study-renewals | Malia asks when the font license renews. Sione checks the date he entered in Wallos by the fireplace and sets a reminder. | Wallos, alternative to Rocket Money | Reminder delivery needs a configured notification channel. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Two rooms on one dashboard

`tuala-scene-08-living-lights` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-lights | From the sofa, Sione sketches both rooms in draw.io. Using it as a guide, he groups the sunroom's light widgets on his GlassHome dashboard. | draw.io, alternative to Lucidchart | Live controls need a connected home controller and compatible lights. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Malia notes when the ferns unfurl

`tuala-scene-09-living-notes` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-notes | Tea beside her, Malia writes down when the ferns unfurled. The notes sync to Joplin Server on the Core, so her other devices find them there. | Joplin Server, alternative to Evernote | Sync needs Joplin clients connected to the same server account. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Malia puts summer on the TV

`tuala-scene-10-living-film` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-film | Last summer’s rowboat videos fill the TV while Malia and Sione share the sofa. Jellyfin plays them from a folder on the Core. | Jellyfin, alternative to Plex | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Malia · tuala-malia

**Hook:** Jasmine tea for the next shop

At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list.

### Sione · tuala-sione

**Hook:** New pages for a cheesemaker

A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Sione brings the Companion Core in through the front door. In the study, Malia clears a space on the writing desk. | — |
| ftue-plug-in | Sione plugs in the cable, and Malia presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Sione sends OpenClaw a greeting from the writing desk. The reply arrives from the Core beside him. | — |
| study-site | A cheesemaker needs new pages by Friday. Sione used to build them in Squarespace. Now WordPress keeps drafts and pictures together on his Core. | — |
| kitchen-stock | At the counter, Malia checks how much jasmine tea is left. She updates the pantry count in Grocy and adds tea to the shopping list. | — |
| sunroom-line | A customer sends measurements for a narrow frame. Malia imports a scan of her pencil fern into Inkscape, traces and sizes it, then exports the print. | Save exports to a chosen destination; app-session storage may be temporary. |
| sunroom-reply | A customer needs a print for a narrow hall. Hermes drafts a reply using notes Malia connected to Companion Memory. Malia checks it and sends it herself. | Messages pass through the chat service you choose. |
| outro-street | One Companion Core supports Sione's draft websites, Malia's illustration work and their shared shopping list. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
