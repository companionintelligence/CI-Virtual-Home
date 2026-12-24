# Nwachukwu · Cute Starter Cottage · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Cute Starter Cottage |
| Family / variant | Nwachukwu · nwachukwu |
| Illustrative construction comparison | $140,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Two grandparents, one grandchild and one Companion Core in a small cottage. |
| Family introduction | Ngozi keeps the household papers, Emeka cooks and grows tomatoes, and eight-year-old Chidi reads in his corner. One Companion Core in the living room serves all three. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/cutestarter.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Ngozi | 67 / grandparent | retired church treasurer | Interests are established by the existing tour actions. |
| Emeka | 70 / grandparent | retired bus driver, cooks and grows tomatoes | Interests are established by the existing tour actions. |
| Chidi | 8 / child | primary school | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| nwachukwu-01 | metadata-corrected | Removed both companion name/personality fields and personal names in the greeting/drafting copy and self-introduction. Preserved operational jobs/limits, runtime, voice, memory, human/product names and all attribution; the literal biscuit wager stays exact. |
| nwachukwu-02 | claim-scoped | Kept the read-aloud chapter and scoped the Core library to configured storage. Removed the blanket storage capability and added a short Docker-data-source/sync-license note. |
| nwachukwu-03 | claim-scoped | Kept the first-Saturday backup routine while naming a configured encrypted backup of selected family folders to a local disk. Added path/encryption/passphrase boundaries without promising access to every app or offsite protection. |
| nwachukwu-04 | claim-scoped | Emeka now reviews the patio footage himself. A concise note requires a compatible IP camera and recording storage; the author note matches this actual copy and does not promise automated squirrel classification. |
| nwachukwu-05 | copy-updated | Made the manual document handoff explicit: Ngozi saves the agenda and exports/downloads a PDF, uploads the two PDFs to Stirling-PDF, merges agenda then confirmation, downloads and sends the file. |
| nwachukwu-06 | copy-updated | Changed only the prose surface from deck to patio; preserved the deck anchor role, pose and joint garden task. |
| nwachukwu-07 | metadata-corrected | Corrected the child-app description to Audiobookshelf, Koodo Reader and mStream. Retained adult-supervised family material and no agent, removing the unsupported no-log/profile assurance without a new access rule or account requirement. |
| nwachukwu-08 | copy-updated | Closing now invites exploring Companion Core for the family’s receipts, photos and favorite stories, matching the unchanged See Companion Core button and URL. The biscuit/tomato outro is preserved. |
| B5-SH-01 | metadata-corrected | Applied shared identity removal across companion metadata, visible prose and dialogue while keeping software/human names, operational boundaries and IDs. |
| B5-SH-02 | claim-scoped | Preserved supplied notes and human read/send, scoped library/backup/camera setup in short card notes and clarified the manual PDF handoff. No apps, controls, integrations or storage services were added. |
| B5-SH-03 | copy-updated | Aligned the closing invitation to the existing Core hardware button while preserving its exact label and destination. |
| B5-SH-04 | copy-updated | Preserved named family participation in first-run/outro and all existing interaction structure. Scoped hardware and source notes without asserting captures, derived plans or props demonstrate live apps or approved audiovisual masters. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- nwachukwu passed: 24 beats, zero errors, zero review findings and zero warnings; 184 spoken film words, within the requested 215-word limit and 205-word target.
- Protected fields compared with /tmp/ci-batch05-copy-before.json: house/slug/fictional, cast identity/age/role/work/archetype, chapter/beat order and IDs, all attribution, app/replaces/with/service, anchors/cameras/emphasis, film flags, phone structure, chips and CTA label/URL unchanged. No detail panels or controls added. Original installation and chat-service notes are exact.
- Koodo Reader’s selected Docker source, persisted library, installed version and applicable synchronization license remain Verify. The package supports Core storage; basic reading or read-aloud is not declared paid or unsupported.
- Duplicati’s accessible source/destination mounts, selected folders, enabled encryption, retained passphrase and successful backup remain Verify. No backup or restoration was run.
- Frigate camera compatibility/feed, recording policy, storage and retained footage remain Verify. No camera was paired and no recording, squirrel-class detector, remote-access route or model performance was tested.
- The child’s account/progress/session-retention configuration remains unverified. No named child account, access restriction or absence of listening history is asserted. Hermes local-model and chat credentials were not configured or tested; supplied-input and human read/send boundaries remain.
- Parent owns derived cuts, all three character ads, film timing, bakes, shared exports, Desktop material and media. The final source and on-card notes are ready for propagation; no manifest, geometry, package or shared code was edited here.
- These phase-one source/resolution files are final and frozen after validation. Script validation is not certification of deployed apps, household equipment, geometry, speech/audio/video or release readiness.
- Parent final polish clarifies the supplied-note draft and reminder chronology where applicable, and states reader/backup prerequisites in shorter public notes. All apps, interactions, people and spatial metadata remain unchanged.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Emeka carries the parcel in | Setup / household context | Emeka | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Chidi reads the guide aloud | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | The Core wakes up | Setup / household context | Ngozi | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Ngozi joins it from her phone | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Shopping for Emeka, stories for Chidi | [Papra](https://hub.ci.computer/store/papra), [KitchenOwl](https://hub.ci.computer/store/kitchenowl), [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Emeka | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Ngozi sends her first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ngozi | draft replies from notes you supply through your chosen messaging platform | First run; medium view of core | core; caption navigation |
| 07 `kids-lookup` | Chidi bets a biscuit | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Chidi | listen to your audiobooks and podcasts, and pick up where you left off | Chidi’s corner; close view of low bookshelf | low bookshelf; caption navigation |
| 08 `kids-reader` | Chidi hears the chapter read aloud | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Chidi | read ebooks in your browser, with text-to-speech | Chidi’s corner; medium view of toy box | toy box; caption navigation |
| 09 `kids-stories` | Grandpa’s tortoise stories play again | [mStream](https://hub.ci.computer/store/mstream) | Chidi | stream your own music from your Core to a browser or an app | Chidi’s corner; medium view of single bed | single bed; caption navigation |
| 10 `living-backup` | A backup of the family files | [Duplicati](https://hub.ci.computer/store/duplicati) | Ngozi | back up selected files with encryption to a configured local disk | The living room; close view of core | core; caption navigation |
| 11 `living-draft` | A change to the hall booking | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ngozi | draft replies from notes you supply through your chosen messaging platform | The living room; medium view of loveseat | loveseat; caption navigation |
| 12 `living-photos` | Who has Chidi’s smile? | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Chidi | Browse and tag pictures in a photo library on the Core. | The living room; wide view of loveseat | loveseat; caption navigation |
| 13 `living-week` | The school run follows sports day | [Baikal](https://hub.ci.computer/store/baikal) | Emeka | a small CalDAV and CardDAV server for your calendars and contacts | The living room; medium view of room | room; caption navigation |
| 14 `kitchen-list` | Plantain and tomato paste | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Emeka | a shared grocery list, recipe book, meal planner and expense tracker for the household | Emeka’s kitchen; close view of fridge | fridge; caption navigation |
| 15 `kitchen-reply` | The bus shelter needs a bench | [Hermes](https://hub.ci.computer/store/ci-hermes) | Emeka | draft replies from notes you supply through your chosen messaging platform | Emeka’s kitchen; medium view of counter run | counter run; caption navigation |
| 16 `kitchen-music` | Emeka cooks to his own music | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Emeka | stream your own movies, shows and music to every screen in the house | Emeka’s kitchen; medium view of range | range; caption navigation |
| 17 `table-papers` | One day left on the warranty | [Papra](https://hub.ci.computer/store/papra) | Ngozi | archive the receipts, warranties and contracts you rarely look at, until you need them | Papers at the table; medium view of trestle table | trestle table; caption navigation |
| 18 `table-budget` | Ngozi sorts the household bills | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Ngozi | track accounts, budgets, bills and savings goals, with rules that sort your transactions | Papers at the table; close view of trestle table | trestle table; caption navigation |
| 19 `table-agenda` | An agenda for the hall committee | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Ngozi | the LibreOffice suite in your browser | Papers at the table; medium view of trestle table | trestle table; caption navigation |
| 20 `table-booking` | One file for the committee | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Ngozi | merge, split, compress and convert PDFs on your own Core | Papers at the table; medium view of trestle table | trestle table; caption navigation |
| 21 `garden-journal` | Chidi counts the green tomatoes | [Grist](https://hub.ci.computer/store/grist) | Chidi | Track a count over time in a spreadsheet on the Core. | Out the back door; medium view of patio | patio; caption navigation |
| 22 `garden-camera` | Who took the ripe tomatoes? | [Frigate](https://hub.ci.computer/store/frigate) | Emeka | a local video recorder with object detection for your IP cameras | Out the back door; medium view of patio | patio; caption navigation |
| 23 `garden-trusses` | A job for the tallest tomatoes | [Jotty](https://hub.ci.computer/store/jotty) | Emeka | lightweight checklists and notes with Kanban boards and sharing | Out the back door; wide view of patio | patio; caption navigation |
| 24 `outro-street` | A biscuit still at stake | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Emeka carries the parcel in

`ftue-delivery`

A parcel waits on the top step. Emeka carries the Companion Core to the shelf Ngozi has cleared.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/01-mobile.jpg>) |

### 02 · Chidi reads the guide aloud

`ftue-unbox`

Emeka lifts out the Companion Core. Chidi finds a power cable, a recovery USB drive and a quick-start guide. He reads the guide aloud.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/02-mobile.jpg>) |

### 03 · The Core wakes up

`ftue-plug-in`

Ngozi plugs in the cable, and Chidi presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/03-mobile.jpg>) |

### 04 · Ngozi joins it from her phone

`ftue-join`

Ngozi opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she picks the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/04-mobile.jpg>) |

### 05 · Shopping for Emeka, stories for Chidi

`ftue-pick`

Ngozi chooses Hermes and Papra in the Companion Hub store. Emeka adds KitchenOwl for the shopping and Audiobookshelf for Chidi’s stories.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/05-mobile.jpg>) |

### 06 · Ngozi sends her first message

`ftue-hello`

From the loveseat, Ngozi sends her agent a first message. The reply comes from the Core nearby.

**Agent:** Good morning, Ngozi. Where shall we begin?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/06-mobile.jpg>) |

### 07 · Chidi bets a biscuit

`kids-lookup`

Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/07-mobile.jpg>) |

### 08 · Chidi hears the chapter read aloud

`kids-reader`

Chidi settles on the rug by the toy box. Koodo Reader reads aloud from the family’s configured Core library.

**Note:** Core storage needs a configured data source; sync licensing varies by installed version.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/08-mobile.jpg>) |

### 09 · Grandpa’s tortoise stories play again

`kids-stories`

After school, Chidi stretches out on his bed. He picks a recording from the family collection in mStream. Grandpa’s tortoise has another trick to try.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/09-mobile.jpg>) |

### 10 · A backup of the family files

`living-backup`

On the first Saturday, Ngozi runs her configured Duplicati backup. Selected family folders are encrypted and copied to a local disk.

**Note:** Backup needs selected folders, a connected disk, encryption and a saved passphrase.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/10-mobile.jpg>) |

### 11 · A change to the hall booking

`living-draft`

Ngozi types three lines about the new booking. Her agent drafts a reply on the Core’s local model. Ngozi reads it on the loveseat and sends it herself.

**Agent:** The draft reply is ready. Please read it through before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/11-mobile.jpg>) |

### 12 · Who has Chidi’s smile?

`living-photos`

On the loveseat, Chidi browses old family photos scanned into PhotoPrism on the Core. One girl has his smile. Grandpa recognises her. It’s Grandma.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/12-mobile.jpg>) |

### 13 · The school run follows sports day

`living-week`

At the loveseat, Emeka adds Chidi’s sports day to the family calendar and shifts the school run. Baikal syncs the changes to both phones.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/13-mobile.jpg>) |

### 14 · Plantain and tomato paste

`kitchen-list`

At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/14-mobile.jpg>) |

### 15 · The bus shelter needs a bench

`kitchen-reply`

Emeka tells his agent about the missing bench. It drafts a note to the parish council. Emeka reads it at the counter and sends it himself.

**Agent:** The note is short and polite. Change a word if you like, then send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/15-mobile.jpg>) |

### 16 · Emeka cooks to his own music

`kitchen-music`

While the stew simmers on the range, Emeka plays highlife albums from his own collection. Jellyfin serves them from the Core to the phone beside the kettle.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/16-mobile.jpg>) |

### 17 · One day left on the warranty

`table-papers`

The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/17-mobile.jpg>) |

### 18 · Ngozi sorts the household bills

`table-budget`

Ngozi used to keep the church accounts. At the trestle table, she enters this month’s bills in Firefly III and sorts them by budget.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/18-mobile.jpg>) |

### 19 · An agenda for the hall committee

`table-agenda`

Ngozi drafts the hall committee’s agenda in LibreOffice in her browser. She saves it on the Core, then exports and downloads a PDF.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/19-mobile.jpg>) |

### 20 · One file for the committee

`table-booking`

After the booking date changes, Ngozi uploads both PDFs to Stirling-PDF. She merges agenda then confirmation, downloads the file and sends it to the committee.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/20-mobile.jpg>) |

### 21 · Chidi counts the green tomatoes

`garden-journal`

Chidi counts thirteen green tomatoes, up from nine. Emeka adds a row in Grist on the Core, with one column for each plant.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/21-mobile.jpg>) |

### 22 · Who took the ripe tomatoes?

`garden-camera`

Emeka reviews patio footage in Frigate on the Core. A squirrel fills the frame by the tomatoes.

**Note:** Requires a compatible IP camera and configured recording storage.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/22-mobile.jpg>) |

### 23 · A job for the tallest tomatoes

`garden-trusses`

The tallest tomato plant leans over the patio. Emeka adds canes to his garden checklist in Jotty. Chidi finds enough string for all three plants.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/23-mobile.jpg>) |

### 24 · A biscuit still at stake

`outro-street`

The tomato mystery is solved. Chidi still has a whale story to finish before the weekend.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 05 - 2026-12-18/screenshots/nwachukwu/24-mobile.jpg>) |

### Closing

Explore Companion Core for your family’s receipts, photos and favorite stories at home.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Chidi bets a biscuit

`nwachukwu-scene-01-kids-lookup` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-lookup | Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend. | Audiobookshelf, alternative to Audible | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Plantain and tomato paste

`nwachukwu-scene-02-kitchen-list` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-list | At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat. | KitchenOwl | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · One day left on the warranty

`nwachukwu-scene-03-table-papers` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| table-papers | The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core. | Papra, alternative to Google Drive | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Who took the ripe tomatoes?

`nwachukwu-scene-04-garden-camera` · 22.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garden-camera | Emeka reviews patio footage in Frigate on the Core. A squirrel fills the frame by the tomatoes. | Frigate, alternative to Ring | Requires a compatible IP camera and configured recording storage. |
| garden-trusses | The tallest tomato plant leans over the patio. Emeka adds canes to his garden checklist in Jotty. | Jotty, alternative to Todoist | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Chidi hears the chapter read aloud

`nwachukwu-scene-05-kids-reader` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-reader | Chidi settles on the rug by the toy box. Koodo Reader reads aloud from the family’s configured Core library. | Koodo Reader, alternative to Kindle | Core storage needs a configured data source; sync licensing varies by installed version. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Grandpa’s tortoise stories play again

`nwachukwu-scene-06-kids-stories` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-stories | After school, Chidi stretches out on his bed. He picks a recording from the family collection in mStream. Grandpa’s tortoise has another trick to try. | mStream, alternative to Apple Music | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · A backup of the family files

`nwachukwu-scene-07-living-backup` · 15.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-backup | On the first Saturday, Ngozi runs her configured Duplicati backup. Selected family folders are encrypted and copied to a local disk. | Duplicati, alternative to Backblaze | Backup needs selected folders, a connected disk, encryption and a saved passphrase. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · A change to the hall booking

`nwachukwu-scene-08-living-draft` · 17.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-draft | Ngozi types three lines about the new booking. Her agent drafts a reply on the Core’s local model. Ngozi reads it on the loveseat and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Who has Chidi’s smile?

`nwachukwu-scene-09-living-photos` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-photos | On the loveseat, Chidi browses old family photos scanned into PhotoPrism on the Core. One girl has his smile. Grandpa recognises her. It’s Grandma. | PhotoPrism, alternative to Google Photos | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · The school run follows sports day

`nwachukwu-scene-10-living-week` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-week | At the loveseat, Emeka adds Chidi’s sports day to the family calendar and shifts the school run. Baikal syncs the changes to both phones. | Baikal, alternative to Google Calendar | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Ngozi · nwachukwu-ngozi

**Hook:** One day left on the warranty

The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core.

### Emeka · nwachukwu-emeka

**Hook:** Plantain and tomato paste

At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat.

### Chidi · nwachukwu-chidi

**Hook:** Chidi bets a biscuit

Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | A parcel waits on the top step. Emeka carries the Companion Core to the shelf Ngozi has cleared. | — |
| ftue-plug-in | Ngozi plugs in the cable, and Chidi presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| ftue-hello | From the loveseat, Ngozi sends her agent a first message. The reply comes from the Core nearby. | Messages pass through the chat service you choose. |
| kids-lookup | Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend. | — |
| kitchen-list | At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat. | — |
| table-papers | The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core. | — |
| garden-camera | Emeka reviews patio footage in Frigate on the Core. A squirrel fills the frame by the tomatoes. | Requires a compatible IP camera and configured recording storage. |
| outro-street | The tomato mystery is solved. Chidi still has a whale story to finish before the weekend. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
