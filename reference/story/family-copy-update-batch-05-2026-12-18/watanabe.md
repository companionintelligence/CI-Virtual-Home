# Watanabe · Riverbend Drive · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Riverbend Drive |
| Family / variant | Watanabe · watanabe |
| Illustrative construction comparison | $760,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Three generations, one Companion Core and a river behind the house. |
| Family introduction | Yoshiko cooks for the whole house, and Haruo, a retired surveyor, keeps his record collection and his photographs. Their daughter Emi writes software upstairs, nine-year-old Kenji studies down the hall, and baby Sora sleeps in the nursery. One Companion Core sits on a credenza in the Family Room. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/riverbend.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Yoshiko | 67 / grandparent | cooks for the whole house | Interests are established by the existing tour actions. |
| Haruo | 70 / grandparent | retired surveyor, keeps a record collection | Interests are established by the existing tour actions. |
| Emi | 38 / parent | backend developer, works from home | Interests are established by the existing tour actions. |
| Kenji | 9 / child | primary school | Interests are established by the existing tour actions. |
| Sora | 0 / baby | — | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| watanabe-01 | copy-updated | Removed all three companion name/personality records and self-naming/legacy-name prose. Operational jobs/limits, human supplied inputs and checks, runtime/voice/memory and attribution remain. |
| watanabe-02 | claim-scoped | Yoshiko schedules a connected compatible lamp through a configured local rule. Short notes scope bulb features and the integration without promising cloud-free lamp operation. |
| watanabe-03 | claim-scoped | Kept Emi restoring the earlier recordings from a separate disk. The note requires source/destination access, and capability describes a configured backup without assuming files leave the Core. |
| watanabe-04 | copy-updated | Made the Jotty checklist explicitly shared and Yoshiko actively check it. The selected Memos instruction note is shared with Haruo. Sora stays baby context, with adults acting; diapers uses American wording. |
| watanabe-05 | claim-scoped | Separated the Core-served Excalidraw app from any promise of saved-board persistence. Kenji and Haruo keep their drawing/measurement task, with deployed save behavior left to verify. |
| watanabe-06 | claim-scoped | Kept manual review of the independently owned camera, adding concise compatible-stream and recording/retention requirements. |
| watanabe-07 | metadata-corrected | Corrected the hidden no-fireplace assertion to acknowledge the Family Room mantel and upstairs fireplace; sofa/media narration and geometry remain unchanged. |
| watanabe-08 | copy-updated | Closing now invites viewers to see how a Core fits their family, matching the unchanged hardware CTA label and URL. |
| B5-SH-01 | copy-updated | Removed digital identities and personality fields from source and inherited narration inputs; retained all human/software names and protected operational settings. |
| B5-SH-02 | claim-scoped | Scoped the actual lamp, backup, checklist/note sharing, drawing-storage and camera routes. Kept supplied drafting inputs, human correction/save/file actions and all existing transport/indexing disclosures. |
| B5-SH-03 | copy-updated | Aligned the invitation with See Companion Core while preserving exact navigation. |
| B5-SH-04 | claim-scoped | Preserved warm named first-run participation, the exterior recap, all controls/panels, camera paths and film flags. The copy does not claim captures prove app operation or new rendered masters. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- watanabe passed: 24 beats, 0 errors, 0 review findings, 0 warnings, 0 allow-listed. Selected film speech is 202 words, estimated about 96 seconds.
- Protected-field comparison with /tmp/ci-batch05-copy-before.json passed. House/slug/cast/roles, chapter/beat order and IDs, attribution, apps/replaces/with/service, anchors/cameras/emphasis, film flags, chips, phone structure, detail-panel presence and CTA are unchanged. The first five setup beats and sacred installation/chat/indexing notes are exact.
- Not configured or verified: authorized messaging accounts/model settings, the n8n error trigger, lamp compatibility and local schedule, backup source/disk access and retained restore point, Jotty/Memos access, deployed Excalidraw persistence/export behavior, camera stream/recording/retention or actual household app data.
- Only authored copy and this resolution file were written. No bakes, manifests, shared code, packages, geometry, Desktop files, captures or media were changed; no installed app session or new audiovisual render was tested. Parent owns regeneration and timing.
- Phase-one source and resolution files are final and frozen before the read-only Jankowski audit; later source concerns will be sent as messages.
- Parent final polish clarifies the supplied-note draft and reminder chronology where applicable, and states reader/backup prerequisites in shorter public notes. All apps, interactions, people and spatial metadata remain unchanged.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Kenji holds the door for Haruo | Setup / household context | Family | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Join it from a phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Pick the first agent and apps | [HomeHub](https://hub.ci.computer/store/homehub), [Immich](https://hub.ci.computer/store/immich) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Yoshiko sends a first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Yoshiko | draft messages from the text you supply through your chosen chat service | First run; medium view of core | core; caption navigation |
| 07 `living-scratch` | Side two without the skip | [Navidrome](https://hub.ci.computer/store/navidrome) | Haruo | stream your own music collection to any device | The Family Room; medium view of record player | record player; caption navigation |
| 08 `living-chapter` | Kenji picks up where he stopped | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Kenji | listen to your audiobooks and podcasts, and pick up where you left off | The Family Room; medium view of slipcover sofa | slipcover sofa; caption navigation |
| 09 `living-field` | Haruo can search old surveys | [BookStack](https://hub.ci.computer/store/bookstack) | Haruo | write a wiki or a set of manuals in books, chapters and pages, with search and history | The Family Room; close view of low bookshelf | low bookshelf; caption navigation |
| 10 `living-caption` | A date for the willow picture | [Hermes](https://hub.ci.computer/store/ci-hermes) | Haruo | draft photo captions from notes you send through your chosen messaging platform | The Family Room; medium view of toy box | toy box; caption navigation |
| 11 `kenji-river` | Kenji tries the word “meander” | [Kokoro](https://hub.ci.computer/store/kokoro) | Kenji | turn text into natural speech on your own Core | Kenji’s room; medium view of kids desk | kids desk; caption navigation |
| 12 `kenji-bridge` | Kenji sketches a water wheel | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Kenji | a whiteboard with a hand-drawn look; sketch ideas together | Kenji’s room; wide view of toy box | toy box; caption navigation |
| 13 `nursery-light` | Yoshiko sets the morning lamp | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Yoshiko | control compatible connected devices through configured local integrations | The nursery; medium view of crib | crib; caption navigation |
| 14 `nursery-list` | Emi adds diapers to the list | [Jotty](https://hub.ci.computer/store/jotty) | Sora | lightweight checklists and notes with Kanban boards and sharing | The nursery; close view of room | room; caption navigation |
| 15 `emi-hours` | Emi plans around the nap | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Emi | plan your day, track time and run a Pomodoro timer | Emi’s room; wide view of room | room; caption navigation |
| 16 `emi-quiz` | Kenji’s river becomes a quiz | [Gitea](https://hub.ci.computer/store/gitea) | Emi | host private Git repositories, pull requests and issues on your Core | Emi’s room; medium view of headboard bed | headboard bed; caption navigation |
| 17 `emi-issue` | Emi files the issue herself | [n8n](https://hub.ci.computer/store/n8n), [Hermes](https://hub.ci.computer/store/ci-hermes) | Emi | connect your apps with workflows | Emi’s room; close view of writing desk | writing desk; caption navigation |
| 18 `emi-copies` | Kenji wants the first version | [Duplicati](https://hub.ci.computer/store/duplicati) | Emi | back up selected files and restore them from a configured backup | Emi’s room; wide view of room | room; caption navigation |
| 19 `kitchen-pickles` | Yoshiko writes down her mother’s pickles | [Hermes](https://hub.ci.computer/store/ci-hermes) | Yoshiko | draft recipe cards from steps you send through your chosen messaging platform | The kitchen; close view of range | range; caption navigation |
| 20 `kitchen-split` | This week’s market bill | [HomeHub](https://hub.ci.computer/store/homehub) | Yoshiko | a shared household hub for notes, shopping, chores and expenses, with a recipe book | The kitchen; medium view of counter run | counter run; caption navigation |
| 21 `kitchen-boiler` | The boiler stops one cold morning | [Memos](https://hub.ci.computer/store/memos) | Yoshiko | capture quick notes and journal entries in Markdown | The kitchen; close view of fridge | fridge; caption navigation |
| 22 `garden-willow` | The willow through the seasons | [Immich](https://hub.ci.computer/store/immich) | Haruo | back up, search and organise your family photos and videos on your own Core | Out by the pond; wide view of flowers | flowers; caption navigation |
| 23 `garden-geese` | When did the geese return? | [Frigate](https://hub.ci.computer/store/frigate) | Yoshiko | a local video recorder with object detection for your IP cameras | Out by the pond; wide view of flowers | flowers; caption navigation |
| 24 `outro-street` | One Core for three generations | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Kenji holds the door for Haruo

`ftue-delivery`

Kenji holds the door open while Haruo carries in the parcel. Their new Companion Core is going in the family room.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox`

Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Yoshiko clears the credenza, and Emi lifts the Core out.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Haruo plugs in the cable, and Kenji presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join`

Emi opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick`

In the Companion Hub store, Yoshiko picks Hermes, and the family adds HomeHub and Immich. Then they walk away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/05-mobile.jpg>) |

### 06 · Yoshiko sends a first message

`ftue-hello`

Yoshiko messages the agent through her chosen chat service. It answers from the Core on the credenza.

**Agent:** Good morning, Yoshiko. Which recipe would you like to draft?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/06-mobile.jpg>) |

### 07 · Side two without the skip

`living-scratch`

Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/07-mobile.jpg>) |

### 08 · Kenji picks up where he stopped

`living-chapter`

After school Kenji settles on the sofa and presses play. The family’s own audiobooks come from the Core, and Audiobookshelf keeps his place.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/08-mobile.jpg>) |

### 09 · Haruo can search old surveys

`living-field`

Haruo takes a field book from the low shelf and types up his notes in BookStack. He can search the wiki by survey.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/09-mobile.jpg>) |

### 10 · A date for the willow picture

`living-caption`

Kenji asks when Haruo took the willow photo. Haruo gives his agent the date and lighting notes, then corrects its draft’s lens detail before saving the caption.

**Agent:** Here is the caption. Please read it and correct what is wrong.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/10-mobile.jpg>) |

### 11 · Kenji tries the word “meander”

`kenji-river`

Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/11-mobile.jpg>) |

### 12 · Kenji sketches a water wheel

`kenji-bridge`

Beside the toy box, Kenji sketches a school water wheel in Excalidraw. Haruo adds the measurements. The app runs from the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/12-mobile.jpg>) |

### 13 · Yoshiko sets the morning lamp

`nursery-light`

Yoshiko schedules the connected nursery globe lamp to glow warm at seven each morning. Home Assistant runs her configured local rule.

**Note:** Warm light and local control require a compatible bulb and integration.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/13-mobile.jpg>) |

### 14 · Emi adds diapers to the list

`nursery-list`

Diapers run low on Sora’s changing table. Emi adds them to their shared Jotty checklist. Yoshiko checks it before her market run.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/14-mobile.jpg>) |

### 15 · Emi plans around the nap

`emi-hours`

Between calls, Emi plans Tuesday in Super Productivity. She puts the quiz tests first, while Sora naps.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/15-mobile.jpg>) |

### 16 · Kenji’s river becomes a quiz

`emi-quiz`

Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/16-mobile.jpg>) |

### 17 · Emi files the issue herself

`emi-issue`

When a quiz test fails, Emi’s configured n8n workflow collects the error. She sends it to the agent, then checks and files the draft herself.

**Agent:** Here is the issue. Please read it before you file it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/17-mobile.jpg>) |

### 18 · Kenji wants the first version

`emi-copies`

Kenji misses the river sounds from their first quiz. Emi restores the original recordings from a Duplicati backup on a separate disk.

**Note:** Restore needs a completed backup; the job needs access to recordings and disk.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/18-mobile.jpg>) |

### 19 · Yoshiko writes down her mother’s pickles

`kitchen-pickles`

Stirring brine at the range, Yoshiko messages the agent her mother’s recipe steps. She corrects the salt and saves the draft herself.

**Agent:** Here is the card. Please check the salt and the steps.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/19-mobile.jpg>) |

### 20 · This week’s market bill

`kitchen-split`

At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/20-mobile.jpg>) |

### 21 · The boiler stops one cold morning

`kitchen-boiler`

Yoshiko copied the boiler instructions into a Memos note shared with Haruo. When the heat stops, he finds the steps without hunting for paper.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/21-mobile.jpg>) |

### 22 · The willow through the seasons

`garden-willow`

Haruo returns to the same spot by the flowers each month to photograph the willow. He compares the pictures on the Immich timeline.

**Note:** Immich can take a while to index a new library.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/22-mobile.jpg>) |

### 23 · When did the geese return?

`garden-geese`

Yoshiko checks the lawn by the flower beds for geese. She looks back through clips from the family’s own camera, saved by Frigate on the Core.

**Note:** Clips require a configured camera stream, recording and retention.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/23-mobile.jpg>) |

### 24 · One Core for three generations

`outro-street`

Records, recipes, code and homework share one Companion Core in the brick house beside the river.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/watanabe/24-mobile.jpg>) |

### Closing

Your records, recipes, photographs and code can have a home on a Companion Core. See how it could fit your family.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Side two without the skip

`watanabe-scene-01-living-scratch` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-scratch | Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch. | Navidrome, alternative to Spotify | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Kenji tries the word “meander”

`watanabe-scene-02-kenji-river` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kenji-river | Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud. | Kokoro | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Kenji’s river becomes a quiz

`watanabe-scene-03-emi-quiz` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| emi-quiz | Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions. | Gitea, alternative to GitHub | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · This week’s market bill

`watanabe-scene-04-kitchen-split` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-split | At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker. | HomeHub, alternative to Cozi | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Kenji picks up where he stopped

`watanabe-scene-05-living-chapter` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-chapter | After school Kenji settles on the sofa and presses play. The family’s own audiobooks come from the Core, and Audiobookshelf keeps his place. | Audiobookshelf, alternative to Audible | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Haruo can search old surveys

`watanabe-scene-06-living-field` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-field | Haruo takes a field book from the low shelf and types up his notes in BookStack. He can search the wiki by survey. | BookStack, alternative to Notion | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · A date for the willow picture

`watanabe-scene-07-living-caption` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-caption | Kenji asks when Haruo took the willow photo. Haruo gives his agent the date and lighting notes, then corrects its draft’s lens detail before saving the caption. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Kenji sketches a water wheel

`watanabe-scene-08-kenji-bridge` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kenji-bridge | Beside the toy box, Kenji sketches a school water wheel in Excalidraw. Haruo adds the measurements. The app runs from the Core. | Excalidraw, alternative to Miro | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Yoshiko sets the morning lamp

`watanabe-scene-09-nursery-light` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nursery-light | Yoshiko schedules the connected nursery globe lamp to glow warm at seven each morning. Home Assistant runs her configured local rule. | Home Assistant, alternative to Google Home | Warm light and local control require a compatible bulb and integration. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Emi adds diapers to the list

`watanabe-scene-10-nursery-list` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| nursery-list | Diapers run low on Sora’s changing table. Emi adds them to their shared Jotty checklist. Yoshiko checks it before her market run. | Jotty, alternative to Trello | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Yoshiko · watanabe-yoshiko

**Hook:** This week’s market bill

At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker.

### Haruo · watanabe-haruo

**Hook:** Side two without the skip

Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch.

### Emi · watanabe-emi

**Hook:** Kenji’s river becomes a quiz

Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions.

### Kenji · watanabe-kenji

**Hook:** Kenji tries the word “meander”

Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Kenji holds the door open while Haruo carries in the parcel. Their new Companion Core is going in the family room. | — |
| ftue-plug-in | Haruo plugs in the cable, and Kenji presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | Yoshiko messages the agent through her chosen chat service. It answers from the Core on the credenza. | Messages pass through the chat service you choose. |
| living-scratch | Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch. | — |
| kenji-river | Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud. | — |
| emi-quiz | Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions. | — |
| kitchen-split | At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker. | — |
| outro-street | Records, recipes, code and homework share one Companion Core in the brick house beside the river. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
