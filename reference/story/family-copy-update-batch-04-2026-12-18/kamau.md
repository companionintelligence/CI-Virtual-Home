# Kamau · Garden Nook · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Garden Nook |
| Family / variant | Kamau · kamau |
| Illustrative construction comparison | $240,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A baby, two parents and one Companion Core in a cottage with a garden nook. |
| Family introduction | Wanjiru writes software in the glass garden nook. Juma looks after baby Zuri and grows vegetables outside. The Companion Core on the living room console holds Wanjiru’s code, Juma’s garden journal and their family photos. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/gardennook.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Wanjiru | 34 / parent | software developer, works from home | Interests are established by the existing tour actions. |
| Juma | 36 / parent | at home with Zuri, grows vegetables | Interests are established by the existing tour actions. |
| Zuri | 0 / baby | — | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| kamau-01 | metadata-corrected | Removed both companion name/personality fields and every prose self-name. Preserved Hermes, human names, operational jobs/limits, attribution and legacy beat IDs. |
| kamau-02 | claim-scoped | Removed the disk-beside-Core claim. The local encrypted restore now names configured storage, accessible paths, a completed backup and its key without asserting successful operation. |
| kamau-03 | claim-scoped | Kept the departure scene and weekday lamp routine. Scoped both to connected compatible devices, an authorized workflow and the intended timezone; removed the unspecific no-cloud-account inference. |
| kamau-04 | claim-scoped | Replaced the inherited universal data-residence capability with the specific configured lamp workflow through Home Assistant. |
| kamau-05 | copy-updated | Juma checks the saved watering date and feels the soil, then waters only if dry and records the date. Removed dependence on a visibly brown leaf. |
| kamau-06 | copy-updated | Kept the same shopping items, shared KitchenOwl list and fridge anchor; removed the unsupported physical fridge-list source. |
| kamau-07 | claim-scoped | Scoped Wanjiru’s programming-book break to her configured Core library. Added a concise Docker-data-source/licence note and removed the blanket storage capability. |
| kamau-08 | copy-updated | Made the apparent competing tomato requests Juma’s recollection, then his manual Baserow check reveals one pepper request and a tomato for the other neighbour. |
| kamau-09 | copy-updated | Closing now invites exploring Companion Core for the household, matching the unchanged See Companion Core button and hardware destination. Kept the warm outro and engine-managed signoff. |
| B4-SH-01 | metadata-corrected | Applied the shared identity removal to visible and hidden source prose while retaining actual software names and bounded operational fields. |
| B4-SH-02 | claim-scoped | Preserved supplied sketch/seedling inputs and human rewriting/posting. Scoped backups, local device routes and ebook storage/licence in short notes without adding detail panels or unrelated service comparisons. |
| B4-SH-03 | copy-updated | Aligned the closing invitation with the existing Core CTA, preserving its exact label and URL. |
| B4-SH-04 | copy-updated | Preserved named family participation in first-run/outro, corrected the two literal prop references and kept every interaction unchanged. Copy does not claim the captures or derived scripts prove operating apps or new audiovisual masters. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- kamau passed with 24 beats, zero errors, zero review findings and zero warnings. Film speech is 203 words, within the requested 215-word limit and 205-word target.
- Protected structure compared against /tmp/ci-batch04-copy-before.json: house/slug/cast identities/ages/roles/work/archetypes, chapter/beat order/IDs, all attribution, app/replaces/with/service, anchors/cameras/emphasis, film flags, phone structure, chips and CTA label/URL are unchanged. No detail panels or controls were added. Original installation and chat-service disclosure notes remain exact.
- Real Duplicati source/destination mounts, completed encrypted backup and key availability remain Verify. No restore was run, and the modelled console is not proof of disk access.
- Home Assistant entities, compatible lamp/plug integrations and their local route, n8n authorization and schedule timezone remain Verify. No hardware pairing or actual automation was configured or tested.
- Koodo Reader’s selected Docker data source, persisted upload, installed version and applicable synchronization licence remain Verify. The Hub package supports Core storage; no basic-reading paywall or package failure is asserted.
- Hermes local inference and messaging credentials were not configured or tested. Existing supplied-input and human-review/send boundaries remain; the chat channel is not made local by inference on the Core.
- Parent owns generation of all ten derived cuts, both character ads, film timing, shared exports and Desktop material. Their scripts should inherit this source copy and on-card notes; no media, manifest, bake or shared code was changed here.
- The source and this resolution JSON are final and frozen after validation. Script validation is not app-operation, geometry, household configuration, rendered-video or release certification.
- Parent final polish uses American English for the requested family brief while preserving all people, actions and metadata. Storage/backup notes state prerequisites without implying a completed live configuration or restore.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Juma makes room for the Core | Setup / household context | Wanjiru | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Zuri gets the packing paper | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Two agents for the family | [Gitea](https://hub.ci.computer/store/gitea), [Home Assistant](https://hub.ci.computer/store/home-assistant) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Juma sends his first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Juma | an agent that talks to you through the messaging platform you pick | First run; medium view of core | core; caption navigation |
| 07 `living-album` | Zuri’s first month in pictures | [LibrePhotos](https://hub.ci.computer/store/librephotos) | Juma | Browse pictures on the Core by date and album. | The living room; medium view of loveseat | loveseat; caption navigation |
| 08 `living-backup` | Wanjiru restores a deleted folder | [Duplicati](https://hub.ci.computer/store/duplicati) | Wanjiru | restore files from an encrypted backup on a configured local disk | The living room; close view of core | core; caption navigation |
| 09 `living-out` | One tap before the afternoon walk | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Juma | control compatible connected lights and plugs with a configured scene | The living room; wide view of room | room; caption navigation |
| 10 `nook-repos` | A code change during naptime | [Gitea](https://hub.ci.computer/store/gitea) | Wanjiru | host private Git repositories, pull requests and issues on your Core | Wanjiru in the garden nook; medium view of room | room; caption navigation |
| 11 `nook-flow` | The nook lamp keeps office hours | [n8n](https://hub.ci.computer/store/n8n), [Home Assistant](https://hub.ci.computer/store/home-assistant) | Wanjiru | connect a configured weekday lamp workflow to Home Assistant | Wanjiru in the garden nook; close view of room | room; caption navigation |
| 12 `nook-rowan` | Wanjiru rewrites the talk outline | [Excalidraw](https://hub.ci.computer/store/excalidraw), [Hermes](https://hub.ci.computer/store/ci-hermes) | Wanjiru | a whiteboard with a hand-drawn look | Wanjiru in the garden nook; medium view of room | room; caption navigation |
| 13 `nook-rehearsal` | A shorter opening for the talk | [AudioMass](https://hub.ci.computer/store/audiomass) | Wanjiru | edit audio in a browser tab | Wanjiru in the garden nook; medium view of room | room; caption navigation |
| 14 `dining-note` | Which paint matches the hall? | [Joplin Server](https://hub.ci.computer/store/joplin) | Wanjiru | take notes and keep to-dos that sync across your devices through your own server | The dining table; medium view of trestle table | trestle table; caption navigation |
| 15 `dining-plant` | When was the lily watered? | [Memos](https://hub.ci.computer/store/memos) | Juma | capture quick notes and journal entries in Markdown | The dining table; medium view of room | room; caption navigation |
| 16 `kitchen-list` | From fridge to shopping list | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Juma | a shared grocery list, recipe book and meal planner for the household | The kitchen; close view of fridge | fridge; caption navigation |
| 17 `kitchen-plan` | Wednesday’s greens come from the garden | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Juma | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; medium view of range | range; caption navigation |
| 18 `kitchen-swap` | Juma takes lunch duty | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Juma | your files, calendar and contacts on your own Core, synced to your devices | The kitchen; close view of counter run | counter run; caption navigation |
| 19 `nursery-rhymes` | Zuri falls asleep mid-rhyme | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Zuri | listen to your audiobooks and podcasts, and pick up where you left off | The bedroom and nursery; medium view of crib | crib; caption navigation |
| 20 `garden-beans` | Where should the beans climb? | [HortusFox](https://hub.ci.computer/store/hortusfox) | Juma | track your plants, watering and care history, with photos and a garden journal | Out in the garden; medium view of terrace | terrace; caption navigation |
| 21 `garden-read` | Wanjiru reads on the patio | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Wanjiru | read your ebooks in a browser, with notes and highlights | Out in the garden; wide view of patio | patio; caption navigation |
| 22 `garden-seeds` | Juma posts the seedling swap himself | [Hermes](https://hub.ci.computer/store/ci-hermes) | Juma | an agent that talks to you through the messaging platform you pick | Out in the garden; medium view of shrub | shrub; caption navigation |
| 23 `garden-swap` | Which seedlings still need homes? | [Baserow](https://hub.ci.computer/store/baserow) | Juma | build a no-code database for orders, inventory or projects | Out in the garden; medium view of shrub | shrub; caption navigation |
| 24 `outro-street` | Zuri’s album and Juma’s journal | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Juma makes room for the Core

`ftue-delivery`

Wanjiru carries the parcel in from the porch. Juma clears a spot for the Companion Core on the living room console.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/01-mobile.jpg>) |

### 02 · Zuri gets the packing paper

`ftue-unbox`

Juma finds the Companion Core, a power cable, a quick-start guide and a recovery USB drive. He reads the guide aloud while Zuri crumples the paper.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Wanjiru plugs in the cable. Juma presses the button, and the Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

On his phone, Juma joins the Core’s own network, then chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/04-mobile.jpg>) |

### 05 · Two agents for the family

`ftue-pick`

Juma picks Hermes in the Companion Hub store. Wanjiru adds Gitea and Home Assistant.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/05-mobile.jpg>) |

### 06 · Juma sends his first message

`ftue-hello`

Juma sends his agent a first message from the loveseat. It replies from the Core with a question about the garden.

**Agent:** Hello, Juma. Shall we start with seeds?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/06-mobile.jpg>) |

### 07 · Zuri’s first month in pictures

`living-album`

Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/07-mobile.jpg>) |

### 08 · Wanjiru restores a deleted folder

`living-backup`

Wanjiru deletes the wrong folder. She restores it with Duplicati from an encrypted backup on her configured local disk.

**Note:** Requires accessible source and backup paths, a completed backup and its encryption key.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/08-mobile.jpg>) |

### 09 · One tap before the afternoon walk

`living-out`

Stroller ready, Juma taps his configured Home Assistant scene. The connected lamps and kettle plug switch off before the walk.

**Note:** Requires compatible devices connected through local integrations.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/09-mobile.jpg>) |

### 10 · A code change during naptime

`nook-repos`

While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/10-mobile.jpg>) |

### 11 · The nook lamp keeps office hours

`nook-flow`

At nine each weekday, Wanjiru’s n8n workflow switches on the lamp beside her chair through Home Assistant.

**Note:** Needs a connected Home Assistant lamp and an authorized workflow with the right timezone.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/11-mobile.jpg>) |

### 12 · Wanjiru rewrites the talk outline

`nook-rowan`

Wanjiru sketches her talk in Excalidraw and sends her agent three points. She rewrites the draft outline in her own words.

**Agent:** Outline done. Cut what you like, then write it your way.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/12-mobile.jpg>) |

### 13 · A shorter opening for the talk

`nook-rehearsal`

Wanjiru records a practice run. She cuts the long introduction in AudioMass and downloads both versions to compare them on her afternoon walk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/13-mobile.jpg>) |

### 14 · Which paint matches the hall?

`dining-note`

The hall needs a touch-up. At the trestle table, Wanjiru finds the paint code in an old note synced through Joplin Server on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/14-mobile.jpg>) |

### 15 · When was the lily watered?

`dining-plant`

Juma checks the peace lily’s last watering date in Memos, then feels the soil. If it’s dry, he waters it and records today’s date.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/15-mobile.jpg>) |

### 16 · From fridge to shopping list

`kitchen-list`

At the fridge, Juma adds rice, cardamom and diapers to KitchenOwl. Wanjiru sees the same shopping list on her phone.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/16-mobile.jpg>) |

### 17 · Wednesday’s greens come from the garden

`kitchen-plan`

Juma checks the sukuma wiki recipe in Grocy against the pantry stock. He adds maize flour to KitchenOwl. The greens are growing outside.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/17-mobile.jpg>) |

### 18 · Juma takes lunch duty

`kitchen-swap`

Wanjiru adds a Thursday call to their shared Nextcloud calendar. At the counter, Juma sees it on his phone and takes over lunch.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/18-mobile.jpg>) |

### 19 · Zuri falls asleep mid-rhyme

`nursery-rhymes`

Zuri is asleep in her cot before the rhyme ends. Audiobookshelf saves their place in the podcast episode Juma downloaded to the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/19-mobile.jpg>) |

### 20 · Where should the beans climb?

`garden-beans`

By the pergola, Juma opens last year’s garden journal in HortusFox. He checks his notes on the Core before choosing a spot for the beans.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/20-mobile.jpg>) |

### 21 · Wanjiru reads on the patio

`garden-read`

At lunch on a patio lounger, Wanjiru reads a programming book in Koodo Reader from her configured Core library.

**Note:** Core storage needs a configured data source; sync licensing varies by installed version.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/21-mobile.jpg>) |

### 22 · Juma posts the seedling swap himself

`garden-seeds`

Juma sends his agent a list of spare seedlings. It drafts a swap post on the Core’s local model. Juma reads and posts it himself.

**Agent:** Here is the swap post. Read it, then post it when you are ready.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/22-mobile.jpg>) |

### 23 · Which seedlings still need homes?

`garden-swap`

Juma thinks two neighbors want the last tomato seedling. He checks Baserow: one wanted peppers, leaving the tomato for the other.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/23-mobile.jpg>) |

### 24 · Zuri’s album and Juma’s journal

`outro-street`

One Companion Core holds Zuri’s first month in pictures and a year of Juma’s garden notes.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 04 - 2026-12-18/screenshots/kamau/24-mobile.jpg>) |

### Closing

Keep your family photos, code and garden notes on a Companion Core at home. Explore Companion Core for your household.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Zuri’s first month in pictures

`kamau-scene-01-living-album` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-album | Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture. | LibrePhotos, alternative to Google Photos | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · A code change during naptime

`kamau-scene-02-nook-repos` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-repos | While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core. | Gitea, alternative to GitHub | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · From fridge to shopping list

`kamau-scene-03-kitchen-list` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-list | At the fridge, Juma adds rice, cardamom and diapers to KitchenOwl. Wanjiru sees the same shopping list on her phone. | KitchenOwl | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Where should the beans climb?

`kamau-scene-04-garden-beans` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garden-beans | By the pergola, Juma opens last year’s garden journal in HortusFox. He checks his notes on the Core before choosing a spot for the beans. | HortusFox | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Wanjiru restores a deleted folder

`kamau-scene-05-living-backup` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-backup | Wanjiru deletes the wrong folder. She restores it with Duplicati from an encrypted backup on her configured local disk. | Duplicati, alternative to Backblaze | Requires accessible source and backup paths, a completed backup and its encryption key. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · One tap before the afternoon walk

`kamau-scene-06-living-out` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-out | Stroller ready, Juma taps his configured Home Assistant scene. The connected lamps and kettle plug switch off before the walk. | Home Assistant, alternative to Google Home | Requires compatible devices connected through local integrations. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · The nook lamp keeps office hours

`kamau-scene-07-nook-flow` · 23.60 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-flow | At nine each weekday, Wanjiru’s n8n workflow switches on the lamp beside her chair through Home Assistant. | n8n, alternative to Zapier | Needs a connected Home Assistant lamp and an authorized workflow with the right timezone. |
| nook-rowan | Wanjiru sketches her talk in Excalidraw and sends her agent three points. She rewrites the draft outline in her own words. | Excalidraw, alternative to Miro | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Wanjiru rewrites the talk outline

`kamau-scene-08-nook-rowan` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-rowan | Wanjiru sketches her talk in Excalidraw and sends her agent three points. She rewrites the draft outline in her own words. | Excalidraw, alternative to Miro | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · A shorter opening for the talk

`kamau-scene-09-nook-rehearsal` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nook-rehearsal | Wanjiru records a practice run. She cuts the long introduction in AudioMass and downloads both versions to compare them on her afternoon walk. | AudioMass, alternative to Adobe Audition | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Which paint matches the hall?

`kamau-scene-10-dining-note` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-note | The hall needs a touch-up. At the trestle table, Wanjiru finds the paint code in an old note synced through Joplin Server on the Core. | Joplin Server, alternative to Evernote | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Wanjiru · kamau-wanjiru

**Hook:** A code change during naptime

While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core.

### Juma · kamau-juma

**Hook:** Zuri’s first month in pictures

Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Wanjiru carries the parcel in from the porch. Juma clears a spot for the Companion Core on the living room console. | — |
| ftue-plug-in | Wanjiru plugs in the cable. Juma presses the button, and the Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Juma sends his agent a first message from the loveseat. It replies from the Core with a question about the garden. | Messages pass through the chat service you choose. |
| living-album | Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture. | — |
| nook-repos | While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core. | — |
| kitchen-list | At the fridge, Juma adds rice, cardamom and diapers to KitchenOwl. Wanjiru sees the same shopping list on her phone. | — |
| garden-beans | By the pergola, Juma opens last year’s garden journal in HortusFox. He checks his notes on the Core before choosing a spot for the beans. | — |
| outro-street | One Companion Core holds Zuri’s first month in pictures and a year of Juma’s garden notes. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
