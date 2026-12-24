# Gill · Valley-View Villa · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Valley-View Villa |
| Family / variant | Gill · gill |
| Illustrative construction comparison | $380,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A retired couple, one Companion Core, and a table that fills most weekends. |
| Family introduction | Harpreet, a retired electrician, cooks for friends most weekends. Jaswinder, a retired pharmacist, keeps the papers, plans and trips in order from the Reading Lounge. One Companion Core serves them both. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/valleyview.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Harpreet | 61 / partner | retired electrician who hosts and cooks | Interests are established by the existing tour actions. |
| Jaswinder | 63 / partner | retired pharmacist | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| gill-01 | copy-updated | Removed both companion name/personality fields, the naming backstory and spoken self-identification. The greeting and two draft tasks use unnamed agents while retaining human inputs, chosen local models, review/send and all operational settings. |
| gill-02 | claim-scoped | Harpreet now uploads the album scans, checks the pages and adds descriptions to help find them. Removed the every-page recognition promise without claiming Immich lacks OCR. Preserved the first-start disclosure and Google Photos mapping. |
| gill-03 | claim-scoped | Jaswinder uploads the certificate scan, checks recognized text and tags it herself. Capability now scopes OCR/search to uploaded scans and recognized text rather than guaranteed useful automatic tagging of every page. |
| gill-04 | claim-scoped | Made the plumber sign-in an intentionally shared VaultWarden collection item. Harpreet retrieves it through the compatible Bitwarden apps; a short note requires collection access and clients connected to their server. |
| gill-05 | claim-scoped | Jaswinder manually copies dates from the three fridge calendars into her calendar app before Baikal syncs the existing window-cleaner/lunch dates. A note scopes both phones to connected clients; no invitation or email workflow was added. |
| gill-06 | claim-scoped | Preserved Harpreet's reading-light routine. Capability and note require a compatible network bulb with configured local control; no bridge, USB/Bluetooth access, energy saving or additional hardware is assumed. |
| gill-07 | copy-updated | Aligned the closing with exploring Companion Core for albums, recipes and paperwork. Existing Core CTA label/URL and engine-added signoff remain unchanged. |
| gill-08 | metadata-corrected | Corrected the author notes to the resolved garden bench and Garden Room, accurately located first-start versus installation notes, and replaced blanket QA claims with current media/provenance limits. Kept the sound bench caption and anchors. |
| gill-09 | claim-scoped | Narrowed Jellyfin and Audiobookshelf capabilities to compatible devices/clients and added short prepared-library/player requirements. Retained the owned parade video, tablet, audiobook listening and affectionate garlic preparation. |
| B6-SH-01 | copy-updated | Removed all authored digital personal identities and traits, preserving Hermes as a real product name, human identities, runtime/voice/memory, jobs/limits, attribution and legacy beat IDs. |
| B6-SH-02 | claim-scoped | Added concrete scan uploads/checking, intentional vault sharing, manual date entry, compatible media/light boundaries and preserved all Hermes transit notes. Jaswinder checks the archived map and the categorized ledger entry; no automatic cross-app route was invented. |
| B6-SH-03 | copy-updated | Replaced the Hub-store shopping invitation with a concise Core invitation while preserving See Companion Core and its /core destination. |
| B6-SH-04 | claim-scoped | Preserved named human setup/outro, the recipe and independent family moments, and all scene/control structures. Author notes distinguish actual media metadata and resolved anchors from live app or audiovisual proof. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- gill passed: 0 errors, 0 review, 0 warnings; 24 beats; estimated film about 92 seconds and 192 spoken words. Node's experimental type-stripping notice is not a story warning.
- Protected-field comparison against /tmp/ci-batch06-copy-before.json passed. House/slug/fictional, cast IDs/names/ages/roles/work/archetypes, chapter/beat ordering and IDs, member/agent/approval/speaker IDs, apps/replaces/with/service, chips, anchors/cameras/emphasis, film flags, phone structure and CTA label/URL remain unchanged.
- Runtime/voice/memory and functional jobs/limits are unchanged. Warm delivery/unpacking/power/network/app-choice setup, lunch list, dal recipe, garden records, past-flight task and outro remain unchanged. No detail panels, controls, hardware or services were added.
- All nine family findings and B6-SH-01..04 are covered. Eight author notes fit 240 characters each; card notes fit 90 characters. Existing install, chat-transit and Immich first-start disclosures remain. Compatible Bitwarden apps are named without calling VaultWarden the official server.
- No installed app, model, client, library, vault route, permission, file pipeline or bulb was configured or tested. Exact Immich version/index/OCR state, any retained automatic document matching, vault sharing/access, calendar clients and local device compatibility remain verification scopes.
- Prepared Jellyfin/Audiobookshelf libraries, compatible players and user progress remain unverified. Shared Nextcloud contacts, the completed saved-map archive and the Logseq graph remain ordinary configured-use assumptions, not newly tested integrations.
- Firefly III remains manual bookkeeping with a categorization rule and human check. No bank import, payment execution, financial advice, medical task or savings claim was added. Literal food, spices and flowers were not treated as digital personas.
- Parent owns timing refresh, bakes/manifests, all ten derived cuts, both character ads, film plans, shared code, Desktop material and audiovisual approval. Existing bake and Valley-View house/plan hashes matched baseline at this checkpoint.
- Source and resolutions are saved and frozen before the independent Penhallow audit. Later source concerns will be sent without further edits; parent may refine final wording.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Harpreet carries the Core inside | Setup / household context | Harpreet | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Harpreet | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Jaswinder | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Pick the first agent and apps | [Immich](https://hub.ci.computer/store/immich), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Jaswinder starts a conversation | [Hermes](https://hub.ci.computer/store/ci-hermes) | Jaswinder | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `living-parade` | The spring parade plays again | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Harpreet | stream your own movies, shows and music to compatible devices | The salon and reading lounge; wide view of mid century sofa | mid century sofa; caption navigation |
| 08 `reading-contacts` | Three anniversary cards to address | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Harpreet | your files, calendar and contacts on your own Core, synced to your devices | The salon and reading lounge; medium view of room | room; caption navigation |
| 09 `reading-papers` | Harpreet’s apprenticeship certificate | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Jaswinder | upload scans for OCR, add tags and search recognized document text | The salon and reading lounge; close view of bookshelf | bookshelf; caption navigation |
| 10 `reading-lamp` | Reading light by nine | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Harpreet | control compatible smart devices through configured local integrations | The salon and reading lounge; medium view of room | room; caption navigation |
| 11 `reading-cumin` | Jaswinder answers the council | [Hermes](https://hub.ci.computer/store/ci-hermes) | Jaswinder | an agent that connects to chat apps, email and more from one self-hosted app | The salon and reading lounge; medium view of chaise lounge | chaise lounge; caption navigation |
| 12 `reading-map` | Where will the footpath go? | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Jaswinder | save supported web pages as screenshots and PDFs for later reference | The salon and reading lounge; close view of bookshelf | bookshelf; caption navigation |
| 13 `reading-vault` | A sign-in for the plumber’s site | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Jaswinder | store selected sign-ins in your own vault; works with the Bitwarden apps | The salon and reading lounge; medium view of room | room; caption navigation |
| 14 `living-week` | A quiet morning to plan | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Jaswinder | plan your day, track time and run a Pomodoro timer | The salon and reading lounge; medium view of modular sectional | modular sectional; caption navigation |
| 15 `dining-ledger` | Sorting the monthly water bill | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Jaswinder | track accounts, budgets, bills and savings goals, with rules that sort your transactions | The dining hall; close view of oval dining table | oval dining table; caption navigation |
| 16 `kitchen-list` | Mint for lunch with friends | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Harpreet | a shared grocery list, recipe book, meal planner and expense tracker for the household | Harpreet’s kitchen; medium view of breakfast bar | breakfast bar; caption navigation |
| 17 `kitchen-recipe` | The dal he never wrote down | [BookStack](https://hub.ci.computer/store/bookstack) | Harpreet | write a wiki or a set of manuals in books, chapters and pages, with search and history | Harpreet’s kitchen; close view of sink run | sink run; caption navigation |
| 18 `kitchen-fridge` | One calendar replaces three | [Baikal](https://hub.ci.computer/store/baikal) | Jaswinder | a small CalDAV and CardDAV server for your calendars and contacts | Harpreet’s kitchen; close view of fridge | fridge; caption navigation |
| 19 `kitchen-range` | A draft while the pot simmers | [Hermes](https://hub.ci.computer/store/ci-hermes) | Harpreet | an agent that connects to chat apps, email and more from one self-hosted app | Harpreet’s kitchen; medium view of range | range; caption navigation |
| 20 `garden-planters` | Rain after the watering | [Logseq](https://hub.ci.computer/store/logseq), [HortusFox](https://hub.ci.computer/store/hortusfox) | Harpreet | write a private knowledge base and daily journal in plain Markdown files | Out by the water; close view of planter | planter; caption navigation |
| 21 `garden-cabana` | Garlic and a book club novel | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Jaswinder | listen to your audiobooks and podcasts with progress saved for compatible clients | Out by the water; wide view of bench | bench; caption navigation |
| 22 `bedroom-trip` | Jaswinder logs flights to her sister | [AirTrail](https://hub.ci.computer/store/airtrail) | Jaswinder | log your flights and see your whole travel history on a world map | Upstairs, the primary suite; close view of vanity desk | vanity desk; caption navigation |
| 23 `bedroom-prints` | The wedding album is coming apart | [Immich](https://hub.ci.computer/store/immich) | Harpreet | back up, search and organize your family photos and videos | Upstairs, the primary suite; wide view of upholstered bed | upholstered bed; caption navigation |
| 24 `outro-street` | A recipe worth keeping | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Harpreet carries the Core inside

`ftue-delivery`

The Companion Core waits in a parcel at the top of the front steps. Harpreet carries it to the Hearth Salon credenza.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Jaswinder reads the guide aloud while Harpreet lifts the Core out.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Harpreet plugs in the cable, and Jaswinder presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

On the sofa, Jaswinder joins the Core’s own network from her phone’s Wi-Fi settings, then picks the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick`

In the Companion Hub store, Jaswinder picks Hermes, and the couple add Immich and KitchenOwl. Then they walk away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/05-mobile.jpg>) |

### 06 · Jaswinder starts a conversation

`ftue-hello`

Jaswinder sends a greeting to her agent. It replies from the Core through her chat service.

**Agent:** Hello, Jaswinder. What shall we start with?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/06-mobile.jpg>) |

### 07 · The spring parade plays again

`living-parade`

A visiting friend missed the spring parade, so Harpreet plays his own video. Jellyfin serves it from the Core to the tablet in his hand.

**Note:** Needs a prepared video library and compatible tablet playback.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/07-mobile.jpg>) |

### 08 · Three anniversary cards to address

`reading-contacts`

Harpreet has three anniversary cards to mail. At the coffee table, he looks up each address in the Nextcloud contacts he shares with Jaswinder.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/08-mobile.jpg>) |

### 09 · Harpreet’s apprenticeship certificate

`reading-papers`

Jaswinder uploads a scan of Harpreet’s old certificate to Paperless-ngx on the Core. She checks the recognized text and adds a tag so she can find it again.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/09-mobile.jpg>) |

### 10 · Reading light by nine

`reading-lamp`

Jaswinder reads at nine every morning. Harpreet sets Home Assistant to switch on the floor lamp’s Wi-Fi bulb just before she sits down.

**Note:** Needs a compatible Wi-Fi bulb with local control configured.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/10-mobile.jpg>) |

### 11 · Jaswinder answers the council

`reading-cumin`

Jaswinder gives her agent three points about the council’s river path letter. It drafts a reply with her chosen local model. She reads every word and sends it herself.

**Agent:** The draft is ready. Please read every line before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/11-mobile.jpg>) |

### 12 · Where will the footpath go?

`reading-map`

Jaswinder saves the council’s route map in Linkwarden and checks the copy. When the revised plan arrives, she compares the old river crossing.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/12-mobile.jpg>) |

### 13 · A sign-in for the plumber’s site

`reading-vault`

Jaswinder saves the plumber’s sign-in in their shared VaultWarden collection on the Core. Harpreet retrieves it through the Bitwarden apps on his phone.

**Note:** Both need collection access and clients connected to their VaultWarden server.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/13-mobile.jpg>) |

### 14 · A quiet morning to plan

`living-week`

On the Garden Room sofa, Jaswinder plans her morning in Super Productivity. She leaves half an hour between the council letter and the club accounts.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/14-mobile.jpg>) |

### 15 · Sorting the monthly water bill

`dining-ledger`

At the oval table, Jaswinder enters the water bill in Firefly III. Her rule categorizes the entry; she checks the result.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/15-mobile.jpg>) |

### 16 · Mint for lunch with friends

`kitchen-list`

Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/16-mobile.jpg>) |

### 17 · The dal he never wrote down

`kitchen-recipe`

Harpreet has cooked his dal by feel for decades. At the counter he measures each spice and writes the steps in BookStack. Now Jaswinder can cook it.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/17-mobile.jpg>) |

### 18 · One calendar replaces three

`kitchen-fridge`

Jaswinder copies dates from three fridge calendars into her calendar app. Baikal syncs the window cleaner’s visit and weekend lunch to both phones.

**Note:** Both phone calendar apps must connect to the shared Baikal calendar.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/18-mobile.jpg>) |

### 19 · A draft while the pot simmers

`kitchen-range`

Between stirs, Harpreet types who is bringing what. His agent drafts the group message with his chosen local model. Harpreet reads it and sends it himself.

**Agent:** The message is ready. Read it first, then send it yourself.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/19-mobile.jpg>) |

### 20 · Rain after the watering

`garden-planters`

Rain starts just as Harpreet finishes watering the planters. He logs the watering in HortusFox and records the rainfall in his Logseq journal.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/20-mobile.jpg>) |

### 21 · Garlic and a book club novel

`garden-cabana`

On the garden bench, Harpreet peels garlic beside Jaswinder. She listens to her book club novel in Audiobookshelf, which saves her place.

**Note:** Requires a prepared audiobook library and a compatible player.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/21-mobile.jpg>) |

### 22 · Jaswinder logs flights to her sister

`bedroom-trip`

At the Dressing Room vanity, Jaswinder logs last year’s flights to her sister. Each one joins the travel history AirTrail keeps on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/22-mobile.jpg>) |

### 23 · The wedding album is coming apart

`bedroom-prints`

The wedding album is falling apart. Harpreet uploads its scans to Immich on the Core, checks the pages and adds descriptions to help find them.

**Note:** The first start takes a while.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/23-mobile.jpg>) |

### 24 · A recipe worth keeping

`outro-street`

The Companion Core in the salon holds the wedding photos and Harpreet’s first written recipe for dal.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 06 - 2026-12-18/screenshots/gill/24-mobile.jpg>) |

### Closing

Explore Companion Core for your albums, recipes and household paperwork. See how it could fit the routines you share.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · A sign-in for the plumber’s site

`gill-scene-01-reading-vault` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| reading-vault | Jaswinder saves the plumber’s sign-in in their shared VaultWarden collection on the Core. Harpreet retrieves it through the Bitwarden apps on his phone. | VaultWarden, alternative to LastPass | Both need collection access and clients connected to their VaultWarden server. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Sorting the monthly water bill

`gill-scene-02-dining-ledger` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-ledger | At the oval table, Jaswinder enters the water bill in Firefly III. Her rule categorizes the entry; she checks the result. | Firefly III, alternative to YNAB | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Mint for lunch with friends

`gill-scene-03-kitchen-list` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-list | Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint. | KitchenOwl | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · The wedding album is coming apart

`gill-scene-04-bedroom-prints` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| bedroom-prints | The wedding album is falling apart. Harpreet uploads its scans to Immich on the Core, checks the pages and adds descriptions to help find them. | Immich, alternative to Google Photos | The first start takes a while. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · The spring parade plays again

`gill-scene-05-living-parade` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-parade | A visiting friend missed the spring parade, so Harpreet plays his own video. Jellyfin serves it from the Core to the tablet in his hand. | Jellyfin, alternative to Plex | Needs a prepared video library and compatible tablet playback. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Three anniversary cards to address

`gill-scene-06-reading-contacts` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| reading-contacts | Harpreet has three anniversary cards to mail. At the coffee table, he looks up each address in the Nextcloud contacts he shares with Jaswinder. | Nextcloud, alternative to iCloud | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Harpreet’s apprenticeship certificate

`gill-scene-07-reading-papers` · 17.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| reading-papers | Jaswinder uploads a scan of Harpreet’s old certificate to Paperless-ngx on the Core. She checks the recognized text and adds a tag so she can find it again. | Paperless-ngx, alternative to Evernote | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Reading light by nine

`gill-scene-08-reading-lamp` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| reading-lamp | Jaswinder reads at nine every morning. Harpreet sets Home Assistant to switch on the floor lamp’s Wi-Fi bulb just before she sits down. | Home Assistant, alternative to Google Home | Needs a compatible Wi-Fi bulb with local control configured. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Jaswinder answers the council

`gill-scene-09-reading-cumin` · 18.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| reading-cumin | Jaswinder gives her agent three points about the council’s river path letter. It drafts a reply with her chosen local model. She reads every word and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Where will the footpath go?

`gill-scene-10-reading-map` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| reading-map | Jaswinder saves the council’s route map in Linkwarden and checks the copy. When the revised plan arrives, she compares the old river crossing. | Linkwarden, alternative to Raindrop.io | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Harpreet · gill-harpreet

**Hook:** Mint for lunch with friends

Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint.

### Jaswinder · gill-jaswinder

**Hook:** A sign-in for the plumber’s site

Jaswinder saves the plumber’s sign-in in their shared VaultWarden collection on the Core. Harpreet retrieves it through the Bitwarden apps on his phone.

**On-card notes:** Both need collection access and clients connected to their VaultWarden server.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | The Companion Core waits in a parcel at the top of the front steps. Harpreet carries it to the Hearth Salon credenza. | — |
| ftue-plug-in | Harpreet plugs in the cable, and Jaswinder presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Jaswinder sends a greeting to her agent. It replies from the Core through her chat service. | Messages pass through the chat service you choose. |
| reading-vault | Jaswinder saves the plumber’s sign-in in their shared VaultWarden collection on the Core. Harpreet retrieves it through the Bitwarden apps on his phone. | Both need collection access and clients connected to their VaultWarden server. |
| dining-ledger | At the oval table, Jaswinder enters the water bill in Firefly III. Her rule categorizes the entry; she checks the result. | — |
| kitchen-list | Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint. | — |
| bedroom-prints | The wedding album is falling apart. Harpreet uploads its scans to Immich on the Core, checks the pages and adds descriptions to help find them. | The first start takes a while. |
| outro-street | The Companion Core in the salon holds the wedding photos and Harpreet’s first written recipe for dal. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
