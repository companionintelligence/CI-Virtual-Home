# Quintero · Cocoon · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Cocoon |
| Family / variant | Quintero · quintero |
| Illustrative construction comparison | $380,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Two parents, two children and one Companion Core on the living room mantel. |
| Family introduction | Marisol manages a clinic office and Andres works in devops. Camila, ten, and Mateo, seven, each have a room upstairs. Across their week, one Core on the living room mantel holds schoolwork, family photos and home projects. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/cocoon.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Marisol | 38 / parent | clinic office manager | Interests are established by the existing tour actions. |
| Andres | 40 / parent | devops engineer | Interests are established by the existing tour actions. |
| Camila | 10 / child | primary school | Interests are established by the existing tour actions. |
| Mateo | 7 / child | primary school | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| quintero-01 | copy-updated | Removed both companion name/personality keys and personal agent identities from the greeting, both drafting captions and author notes. Replaced the pipeline joke with a plain review prompt. Human names, Hermes, operational jobs/limits, runtime, voice, memory and stable IDs remain. |
| quintero-02 | claim-scoped | Kept Marisol blocking her own clinic shifts in Companion Planning on the Core and removed the exact single-file claim from narration/capability. Author notes distinguish her personal time blocks from family planning and retain storage-version verification. |
| quintero-03 | copy-updated | Marisol now photographs the dragon drawing, uploads the photo to LibrePhotos and adds it to the family album. The outro explicitly refers to the uploaded picture. Removed automatic date-album creation from the task/capability; preserved Mateo's narrated dragon and Blockbench continuation without claiming the pictured canvas changes. |
| quintero-04 | claim-scoped | Camila records and labels moon phases in Obsidian; the Markdown statement now applies to her written notes. No drawing plugin, attachment workflow, new app or changed wall picture was invented. |
| quintero-05 | claim-scoped | Andres checks Uptime Kuma app monitors on the Core. Alert delivery is conditional on notifications being set up and tested; capability wording specifies a configured notification route. Actual endpoints, chosen channel and successful delivery remain verification questions. |
| quintero-06 | copy-updated | Marisol imports school-form scans, checks their document labels and searches for the needed form. Replaced the every-page reading/tagging capability with searchable imported documents and reviewed tags. No scanner or real app transaction is claimed by the scene. |
| quintero-07 | copy-updated | The overview frames moments across the family's week. App selection now leads through installation and a return to messaging. Retained beat order, the existing separate school/weekend examples and warm named setup participation; the first four setup beats are unchanged. |
| quintero-08 | copy-updated | The closing now invites visitors to see the Companion Core for family forms, photos, schoolwork and home projects. The unchanged See Companion Core label/destination matches that invitation; the outro retains the imported-picture archive payoff. |
| quintero-09 | claim-scoped | The greeting follows channel pairing, and the swim-note caption identifies the selected local model. Both parents still supply information, review drafts and send messages. All sacred chat-service disclosures remain exact; author notes retain trusted-user/backend verification and exclude automatic access to other records. |
| B3-SH-01 | copy-updated | Removed Quintero's two legacy agent identity/personality records and their prose references while preserving human identities, functional settings and legacy beat IDs. |
| B3-SH-02 | metadata-corrected | Kept the actual den-sofa/dining-table, mantel, children's desk/easel/toy-box and separate-TV contexts. Notes clarify that the dragon is narrated rather than an identified visible canvas image, and distinguish a browser-saved model from a Core backup. No furniture, camera, app or scene changed. |
| B3-SH-03 | claim-scoped | Made the photo import/album choice and document-label check human actions. Scoped planner storage, selected model, paired messaging and notification delivery without treating an unverified configuration as a product failure or promising a free/local optional service. |
| B3-SH-04 | metadata-corrected | Author notes distinguish tour/screenshot evidence from real tasks and leave derived media regeneration to the parent. Existing per-part source notes/chips remain intact. Named human setup participation is preserved; First run remains a phase heading rather than an actor restriction. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- quintero passed: 24 beats, 0 errors, 0 review findings, 0 warnings and 0 allow-listed. Selected film speech is 203 words, estimated about 97 seconds.
- Protected fields were compared against /tmp/ci-batch03-copy-before.json. House/slug, all cast identities/ages/roles/work/archetypes, chapter/beat order and IDs, app/replaces/with/service metadata, attribution/approval/speaker IDs, anchors/cameras/emphasis, film flags, controls and CTA label/destination are unchanged. All chips and sacred disclosure notes are unchanged.
- No detail panels, profile sections, day outline, apps, devices, family facts or interactions were added. The first four setup beats retain their exact named-family actions. Existing library, shopping, budget, translation, bee research, browser modelling, DNS and bean-count premises remain intact.
- Both parents' trusted messaging identities and selected local backend; Planning's installed storage architecture; LibrePhotos upload/library permissions and installed album behaviour; and Uptime Kuma endpoints, notification route and delivery remain unverified. No actual application, hardware, licence, bank integration or server setup was run, configured or certified.
- All nine family findings and all four shared findings are accounted for. Parent owns bakes, timing, derived cut/ad/film regeneration, caveat propagation, manifests, packets, captures and audiovisual release review. Only content/families/quintero.json and this resolution JSON were written in this copy phase. Both are now frozen for the parent integration.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel on the front step | Setup / household context | Family | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Pick the first agent and apps | [Yuvomi](https://hub.ci.computer/store/yuvomi), [Linkwarden](https://hub.ci.computer/store/linkwarden) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | A first reply | [Hermes](https://hub.ci.computer/store/ci-hermes) | Marisol | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `living-plan` | Marisol blocks out her shifts | [Companion Planning](https://hub.ci.computer/store/ci-planning) | Marisol | plan tasks and time blocks on your Core | Living and family rooms; medium view of chesterfield sofa | chesterfield sofa; caption navigation |
| 08 `living-film` | Who picks the next film? | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Mateo | stream your own movies, shows and music to every screen in the house | Living and family rooms; wide view of tv stand | tv stand; caption navigation |
| 09 `kitchen-bar` | Basil for the next shop | [HomeHub](https://hub.ci.computer/store/homehub) | Andres | keep a shared household shopping list | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation |
| 10 `kitchen-fridge` | The fee for recorder lessons | [monetr](https://hub.ci.computer/store/monetr) | Marisol | budget around recurring expenses by setting money aside for upcoming bills and goals | The kitchen; close view of fridge | fridge; caption navigation |
| 11 `dining-forms` | Searchable school forms | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Marisol | make imported document scans searchable, with tags to review | At the dining table; medium view of farmhouse table | farmhouse table; caption navigation |
| 12 `dining-thimble` | Andres explains what changed | [Hermes](https://hub.ci.computer/store/ci-hermes) | Andres | an agent that connects to chat apps, email and more from one self-hosted app | At the dining table; medium view of farmhouse table | farmhouse table; caption navigation |
| 13 `dining-vault` | One vault for three passwords | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Marisol | store every password in a vault you host; works with the Bitwarden apps | At the dining table; wide view of room | room; caption navigation |
| 14 `dining-willow` | A missed swim lesson, explained | [Hermes](https://hub.ci.computer/store/ci-hermes) | Marisol | an agent that connects to chat apps, email and more from one self-hosted app | At the dining table; close view of farmhouse table | farmhouse table; caption navigation |
| 15 `camila-pages` | Camila sorts her bee research | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Camila | save web pages with a screenshot and a PDF so they survive link rot | Camila’s room; medium view of kids desk | kids desk; caption navigation |
| 16 `camila-card` | Camila reads to her grandmother | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Camila | translate text and documents on your own Core | Camila’s room; close view of kids desk | kids desk; caption navigation |
| 17 `camila-moon` | Camila maps the moon’s phases | [Obsidian](https://hub.ci.computer/store/obsidian) | Camila | the Obsidian note app in your browser; notes stay as local Markdown files | Camila’s room; medium view of single bed | single bed; caption navigation |
| 18 `mateo-paint` | A portrait of Mateo’s dragon | [LibrePhotos](https://hub.ci.computer/store/librephotos) | Mateo | organise imported photos in albums on your Core | Mateo’s room; medium view of easel | easel; caption navigation |
| 19 `mateo-blocks` | One dragon, built twice | [Blockbench](https://hub.ci.computer/store/blockbench) | Mateo | model low-poly 3D art and Minecraft-style models in your browser | Mateo’s room; close view of toy box | toy box; caption navigation |
| 20 `den-repo` | Andres tracks his script changes | [Forgejo](https://hub.ci.computer/store/forgejo) | Andres | host your own git repositories, issues and pull requests on your Core | Andres in the den; medium view of sofa | sofa; caption navigation |
| 21 `den-watch` | Andres watches the house’s apps | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Andres | monitor app availability and send alerts through a configured notification route | Andres in the den; wide view of room | room; caption navigation |
| 22 `den-dns` | Filtering ads on the den TV | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Andres | block ads, trackers and bad domains for devices on your network at the DNS level | Andres in the den; medium view of wall tv | wall tv; caption navigation |
| 23 `garden-beans` | Whose row of beans is winning? | [Grist](https://hub.ci.computer/store/grist) | Camila | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Out in the garden; close view of garden beds | garden beds; caption navigation |
| 24 `outro-street` | A family archive on the mantel | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel on the front step

`ftue-delivery`

A parcel waits on the front step. Andres carries the Companion Core through the foyer to the living room.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Marisol lifts the Core out and sets it on the mantel.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Andres plugs in the cable and Mateo presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

Marisol opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick`

Marisol picks Hermes in the Companion Hub store. The family adds Yuvomi and Linkwarden, then returns once installation finishes.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/05-mobile.jpg>) |

### 06 · A first reply

`ftue-hello`

With her chat channel paired, Marisol messages the agent. Its reply comes from the Core on the mantel.

**Agent:** Good morning, Marisol. Where shall we start?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/06-mobile.jpg>) |

### 07 · Marisol blocks out her shifts

`living-plan`

From the chesterfield on Saturday morning, Marisol blocks out her clinic shifts in Companion Planning. Her time blocks stay on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/07-mobile.jpg>) |

### 08 · Who picks the next film?

`living-film`

Camila gets to choose a film before lunch. Afterwards it’s Mateo’s turn. Jellyfin streams their picks from the Core to the family room TV.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/08-mobile.jpg>) |

### 09 · Basil for the next shop

`kitchen-bar`

At the breakfast bar, Andres adds basil to the family’s shopping list in HomeHub. Whoever does the shopping can see it there.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/09-mobile.jpg>) |

### 10 · The fee for recorder lessons

`kitchen-fridge`

By the fridge, Marisol remembers the recorder lesson fee is due on Friday. She checks how much she’s set aside for it in monetr.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/10-mobile.jpg>) |

### 11 · Searchable school forms

`dining-forms`

Marisol imports school form scans into Paperless-ngx on the Core. She checks their labels, then searches for the form she needs.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/11-mobile.jpg>) |

### 12 · Andres explains what changed

`dining-thimble`

Andres gives the agent three lines about this week’s changes to the Core. He reads its draft family note, edits it and sends it himself.

**Agent:** Here’s the draft family note. Please read it before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/12-mobile.jpg>) |

### 13 · One vault for three passwords

`dining-vault`

Marisol keeps the school, library and swim club passwords in VaultWarden on the Core. She can use the Bitwarden apps to look them up.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/13-mobile.jpg>) |

### 14 · A missed swim lesson, explained

`dining-willow`

Marisol asks the agent to explain a missed swim lesson to the coach. Using the selected local model, it drafts her note. She checks and sends it.

**Agent:** Draft is ready, Marisol. Read it and change what you like.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/14-mobile.jpg>) |

### 15 · Camila sorts her bee research

`camila-pages`

At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/15-mobile.jpg>) |

### 16 · Camila reads to her grandmother

`camila-card`

Camila’s grandmother reads Spanish. With the language models already downloaded, Camila translates the school news on the Core using LibreTranslate. She reads a paragraph aloud.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/16-mobile.jpg>) |

### 17 · Camila maps the moon’s phases

`camila-moon`

After school, Camila records the moon’s phases in Obsidian and labels each one. Her written notes are Markdown files on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/17-mobile.jpg>) |

### 18 · A portrait of Mateo’s dragon

`mateo-paint`

Mateo finishes his dragon. Marisol photographs the drawing, uploads the photo to LibrePhotos on the Core and adds it to the family album.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/18-mobile.jpg>) |

### 19 · One dragon, built twice

`mateo-blocks`

On the floor cushion by the toy box, Mateo rebuilds the dragon in Blockbench, block by block. The Core serves the editor, and he saves the model himself.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/19-mobile.jpg>) |

### 20 · Andres tracks his script changes

`den-repo`

From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/20-mobile.jpg>) |

### 21 · Andres watches the house’s apps

`den-watch`

On Sunday, Andres checks app monitors in Uptime Kuma on the Core. With notifications set up and tested, a failed check can trigger an alert.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/21-mobile.jpg>) |

### 22 · Filtering ads on the den TV

`den-dns`

Andres sets the den TV to use Pi-hole on the Core for DNS. Pi-hole blocks ad and tracker domains for devices that use it.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/22-mobile.jpg>) |

### 23 · Whose row of beans is winning?

`garden-beans`

Each child planted a row of beans in the garden beds. Camila enters both sprout counts in Grist while Mateo insists his row is winning.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/23-mobile.jpg>) |

### 24 · A family archive on the mantel

`outro-street`

Marisol adds the uploaded picture of Mateo’s dragon to their album. The Core on the mantel holds their photos, forms and code.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/quintero/24-mobile.jpg>) |

### Closing

See the Companion Core for your family’s forms, photos, schoolwork and home projects. Choose the apps that fit your household.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Searchable school forms

`quintero-scene-01-dining-forms` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-forms | Marisol imports school form scans into Paperless-ngx on the Core. She checks their labels, then searches for the form she needs. | Paperless-ngx, alternative to Evernote | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Camila sorts her bee research

`quintero-scene-02-camila-pages` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| camila-pages | At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF. | Linkwarden, alternative to Raindrop.io | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · A portrait of Mateo’s dragon

`quintero-scene-03-mateo-paint` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| mateo-paint | Mateo finishes his dragon. Marisol photographs the drawing, uploads the photo to LibrePhotos on the Core and adds it to the family album. | LibrePhotos, alternative to Google Photos | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Andres tracks his script changes

`quintero-scene-04-den-repo` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| den-repo | From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core. | Forgejo, alternative to GitHub | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Marisol blocks out her shifts

`quintero-scene-05-living-plan` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-plan | From the chesterfield on Saturday morning, Marisol blocks out her clinic shifts in Companion Planning. Her time blocks stay on the Core. | Companion Planning | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Who picks the next film?

`quintero-scene-06-living-film` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-film | Camila gets to choose a film before lunch. Afterwards it’s Mateo’s turn. Jellyfin streams their picks from the Core to the family room TV. | Jellyfin, alternative to Plex | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Basil for the next shop

`quintero-scene-07-kitchen-bar` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-bar | At the breakfast bar, Andres adds basil to the family’s shopping list in HomeHub. Whoever does the shopping can see it there. | HomeHub, alternative to Cozi | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · The fee for recorder lessons

`quintero-scene-08-kitchen-fridge` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-fridge | By the fridge, Marisol remembers the recorder lesson fee is due on Friday. She checks how much she’s set aside for it in monetr. | monetr, alternative to YNAB | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Andres explains what changed

`quintero-scene-09-dining-thimble` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-thimble | Andres gives the agent three lines about this week’s changes to the Core. He reads its draft family note, edits it and sends it himself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · One vault for three passwords

`quintero-scene-10-dining-vault` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-vault | Marisol keeps the school, library and swim club passwords in VaultWarden on the Core. She can use the Bitwarden apps to look them up. | VaultWarden, alternative to LastPass | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Marisol · quintero-marisol

**Hook:** Searchable school forms

Marisol imports school form scans into Paperless-ngx on the Core. She checks their labels, then searches for the form she needs.

### Andres · quintero-andres

**Hook:** Andres tracks his script changes

From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core.

### Camila · quintero-camila

**Hook:** Camila sorts her bee research

At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF.

### Mateo · quintero-mateo

**Hook:** A portrait of Mateo’s dragon

Mateo finishes his dragon. Marisol photographs the drawing, uploads the photo to LibrePhotos on the Core and adds it to the family album.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | A parcel waits on the front step. Andres carries the Companion Core through the foyer to the living room. | — |
| ftue-plug-in | Andres plugs in the cable and Mateo presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | With her chat channel paired, Marisol messages the agent. Its reply comes from the Core on the mantel. | Messages pass through the chat service you choose. |
| dining-forms | Marisol imports school form scans into Paperless-ngx on the Core. She checks their labels, then searches for the form she needs. | — |
| camila-pages | At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF. | — |
| mateo-paint | Mateo finishes his dragon. Marisol photographs the drawing, uploads the photo to LibrePhotos on the Core and adds it to the family album. | — |
| den-repo | From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core. | — |
| outro-street | Marisol adds the uploaded picture of Mateo’s dragon to their album. The Core on the mantel holds their photos, forms and code. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
