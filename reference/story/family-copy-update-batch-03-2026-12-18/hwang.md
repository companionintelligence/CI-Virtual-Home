# Hwang · Palm Knoll · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Palm Knoll |
| Family / variant | Hwang · hwang |
| Illustrative construction comparison | $520,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | Three people, one Companion Core, and a house on a knoll above the water. |
| Family introduction | Minjung keeps the household running from the dining table, and Jiho builds apps in the little study. Yuna, eight, reads in her room upstairs. One Companion Core sits in the living room. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/palnknoll.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Minjung | 40 / parent | school administrator | Interests are established by the existing tour actions. |
| Jiho | 42 / parent | mobile developer | Interests are established by the existing tour actions. |
| Yuna | 8 / child | primary school | Interests are established by the existing tour actions. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| hwang-01 | copy-updated | Removed both companion name/personality keys and all personal agent references in greeting, reply, changelog and author notes. Neutral wording retains Hermes, human names, existing jobs/limits, local drafting, Minjung sending and Jiho reviewing/pasting. Legacy beat IDs remain unchanged. |
| hwang-03 | claim-scoped | Yuna now marks the fruit task done in Donetick on the existing family phone. Removed the unpictured NFC tag from the narrated action and capability; kept the Wednesday routine, fruit/fridge context and Tody task comparison without adding a prop or control. |
| hwang-04 | claim-scoped | Changed the title to planning a weekly backup. Jiho wants a second copy of the manual/scans and can schedule an encrypted Duplicati job once exported files and a local disk are accessible. Capability and author notes scope file access, destination mounting, encryption and restore prerequisites rather than promising an existing whole-app backup. |
| hwang-05 | claim-scoped | Minjung plans the pool pump schedule in Home Assistant, with execution conditional on a compatible locally controlled smart plug. Author notes retain network-device compatibility; removed the broad no-cloud-account benefit from the scene while preserving the schedule task and Google Home comparison. |
| hwang-06 | claim-scoped | Kept Yuna opening the family's own ebooks and using read-aloud, now explicitly choosing a voice. Removed the unconditional Core-library sentence. Author notes place storage with the selected data source and scope online voice costs/provider choice, keeping the separate Kokoro task independent. |
| hwang-07 | metadata-corrected | Corrected the Study annotation to the real desk/chair/lamp/vase/storage setting and removed the modelled-laptop claim. Kept Jiho's personal project and all existing study anchors/tasks; added no device, screen or demonstration. |
| hwang-08 | copy-updated | The closing now invites exploration of Companion Core for the household, matching the unchanged hardware CTA. Preserved conditional storage wording and the named otter-to-story outro; no engine signoff was typed into source. |
| B3-SH-01 | metadata-corrected | Removed both agent identity/personality records without replacing them with new names or traits. Operational runtime/voice/memory/jobs/limits, human cast and stable route IDs remain unchanged. |
| B3-SH-02 | copy-updated | Grounded the Study annotation in the visible furniture, replaced the unseen fridge-tag action with phone completion, and identified the otter as Jiho's observation in earlier terrace footage. Warm named first-run and outro participation is preserved. |
| B3-SH-03 | claim-scoped | Applied the backup, pump and Koodo configuration boundaries. Also clarified BookStack's named pump page, Papra's scan handoff, calendar-app use through Baikal and Yuna's comparison with an English translation. These retain existing apps/tasks and human checks without new household biography or integrations. |
| B3-SH-04 | copy-updated | Updated the authored strings that supply derived scene hooks/captions, character ads and selected film text while preserving every app, control, film flag and sacred disclosure. Generated scripts/media and release checks remain with the parent; no source text claims navigation operates real apps. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- hwang passed: 0 errors, 0 review findings, 0 warnings; 24 beats; estimated film about 93 seconds, 195 spoken words including closing/signoff.
- Protected fields were compared with /tmp/ci-batch03-copy-before.json and match: exact house/slug, cast IDs/names/ages/roles/work/archetypes, chapter/beat order and IDs, app/replaces/with/service metadata, member/agent/approval/speaker IDs, anchors/cameras/emphasis, film flags, controls, phone rows, CTA labels/destinations and all operational companion jobs/limits/runtime/voice/memory.
- The final audit withdrew hwang-02. The five sound first-run beats other than the revised greeting, and the named outro, remain byte-equivalent as parsed objects. A First run header is a phase label; no household-attribution rewrite was applied.
- All existing sacred disclosure notes and chip text are unchanged. No detail panel or other interaction was added. Eight author notes meet the 240-character limit. The source has no day outline or separate profile bios.
- The Hwang bake and Palm Knoll house/plan hashes match the supplied baseline. No generated manifest, timing, shared code, screenshot, Desktop output or audit-history file was edited.
- Duplicati source/export visibility, destination-disk access, job encryption and a tested restore remain unverified. The copy does not assert those mounts or backups were configured.
- Pump hardware suitability/local control, Koodo's installed/reachable and selected data source, speech provider/voice and any optional licence/quota costs remain unverified. NFC is no longer part of the narrated task; any future physical tag/phone setup would still need verification.
- Camera stream/recording, downloaded translation models, local-model endpoint and calendar-client synchronization were not tested. Jiho remains the otter identifier, Yuna the story author, Minjung the sender and Jiho the changelog reviewer.
- The parent will regenerate all ten derived scene plans, three character ads, the eight-beat film plan and timing from current source, including the existing message-service note in the reply cut. No real server app, licence or device was configured or certified.
- Phase one is complete. content/families/hwang.json and this resolutions record are frozen before the read-only Hovsepian audit.
- Parent refinement scopes the changelog draft to Jiho’s chosen local model; the existing manual review and Forgejo posting remain. No provider, server configuration or connection was tested.

## Fixed details at each stop

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel on the front step | Setup / household context | Jiho | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Yuna lines up the pieces | Setup / household context | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug it in | Setup / household context | Family | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Minjung joins from her phone | Setup / household context | Minjung | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Minjung chooses Hermes | [Forgejo](https://hub.ci.computer/store/forgejo), [BookStack](https://hub.ci.computer/store/bookstack) | Family | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | The agent answers Minjung | [Hermes](https://hub.ci.computer/store/ci-hermes) | Minjung | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation |
| 07 `living-music` | Jiho queues the weekend playlist | [Navidrome](https://hub.ci.computer/store/navidrome) | Jiho | stream your own music collection from your Core | The living room; medium view of sofa | sofa; caption navigation |
| 08 `living-dns` | Fewer ads on the home network | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Jiho | block ads, trackers and bad domains at the DNS level | The living room; wide view of loveseat | loveseat; caption navigation |
| 09 `kitchen-pantry` | Minjung adds rice to the list | [Grocy](https://hub.ci.computer/store/grocy) | Minjung | track the pantry, shopping lists, recipes and chores | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation |
| 10 `kitchen-chores` | Yuna’s turn to set out fruit | [Donetick](https://hub.ci.computer/store/donetick) | Yuna | assign and track household chores and recurring tasks | The kitchen; close view of fridge | fridge; caption navigation |
| 11 `dining-manual` | A pool guide for guests | [BookStack](https://hub.ci.computer/store/bookstack) | Minjung | write a wiki or a set of manuals in books, chapters and pages | The dining room; medium view of glass dining table | glass dining table; caption navigation |
| 12 `dining-poppy` | A reply for the piano teacher | [Hermes](https://hub.ci.computer/store/ci-hermes) | Minjung | an agent that connects to chat apps, email and more from one self-hosted app | The dining room; medium view of room | room; caption navigation |
| 13 `dining-paper` | Minjung files the mooring letter | [Papra](https://hub.ci.computer/store/papra) | Minjung | Archive scans and retrieve them by name on the Core. | The dining room; close view of glass dining table | glass dining table; caption navigation |
| 14 `dining-backup` | Jiho plans the weekly backup | [Duplicati](https://hub.ci.computer/store/duplicati) | Jiho | schedule encrypted backups of accessible files to a configured destination | The dining room; wide view of room | room; caption navigation |
| 15 `dining-lesson` | A new time for piano | [Baikal](https://hub.ci.computer/store/baikal) | Minjung | a small CalDAV and CardDAV server for your calendars and contacts | The dining room; medium view of glass dining table | glass dining table; caption navigation |
| 16 `garden-otter` | Who moved the cushion? | [Frigate](https://hub.ci.computer/store/frigate) | Jiho | a local video recorder with object detection for your IP cameras | Out by the pools; wide view of pool | pool; caption navigation |
| 17 `garden-pump` | Minjung plans the pump schedule | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Minjung | control and automate your smart home from one place, locally | Out by the pools; medium view of bed | bed; caption navigation |
| 18 `study-forge` | Jiho fixes his tide table app | [Forgejo](https://hub.ci.computer/store/forgejo) | Jiho | host your own git repositories, issues and pull requests on your Core | The study; medium view of writing desk | writing desk; caption navigation |
| 19 `study-linnet` | The agent drafts the changelog | [Hermes](https://hub.ci.computer/store/ci-hermes), [Forgejo](https://hub.ci.computer/store/forgejo) | Jiho | an agent that connects to chat apps, email and more from one self-hosted app | The study; close view of room | room; caption navigation |
| 20 `study-notebook` | Why is high tide late? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Jiho | chat with models running on your own Core, from any browser | The study; medium view of writing desk | writing desk; caption navigation |
| 21 `kids-otter` | Yuna hears her otter story | [Kokoro](https://hub.ci.computer/store/kokoro) | Yuna | turn text into natural speech on your own Core | Yuna’s room; medium view of low bookshelf | low bookshelf; caption navigation |
| 22 `kids-korean` | A card for her grandmother | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Yuna | translate text and documents on your own Core | Yuna’s room; wide view of room | room; caption navigation |
| 23 `kids-shelf` | Yuna has the page read aloud | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Yuna | read ebooks in your browser, with notes, highlights and text-to-speech | Yuna’s room; close view of low bookshelf | low bookshelf; caption navigation |
| 24 `outro-street` | The otter gets a story | Setup / household context | Family | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · A parcel on the front step

`ftue-delivery`

Jiho and Yuna pick up the parcel at the front door. Together they carry it to the living room credenza.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/01-mobile.jpg>) |

### 02 · Yuna lines up the pieces

`ftue-unbox`

Yuna unpacks the Companion Core, a power cable, a quick-start guide and a recovery USB drive. She lines them up on the credenza.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in`

Jiho plugs in the cable and Minjung presses the button. The Core wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/03-mobile.jpg>) |

### 04 · Minjung joins from her phone

`ftue-join`

On her phone, Minjung opens the Wi-Fi settings and joins the Core’s own network. Then she chooses the home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/04-mobile.jpg>) |

### 05 · Minjung chooses Hermes

`ftue-pick`

Minjung picks Hermes in the Companion Hub store. The family adds Forgejo for Jiho’s code and BookStack for the house manual.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/05-mobile.jpg>) |

### 06 · The agent answers Minjung

`ftue-hello`

Minjung sends her first message to the agent. It answers from the Core in the living room.

**Agent:** Hello, Minjung. Where shall we begin?

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/06-mobile.jpg>) |

### 07 · Jiho queues the weekend playlist

`living-music`

Saturday morning light crosses the grand piano as Jiho chooses the weekend playlist from the sofa. Navidrome plays the family’s own music files from the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/07-mobile.jpg>) |

### 08 · Fewer ads on the home network

`living-dns`

From the loveseat, Jiho sets the router to use Pi-hole on the Core. It blocks ad and tracker domains for devices using it for DNS.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/08-mobile.jpg>) |

### 09 · Minjung adds rice to the list

`kitchen-pantry`

At the breakfast bar, Minjung notices the rice is running low. She updates the pantry count in Grocy and adds rice to the shopping list.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/09-mobile.jpg>) |

### 10 · Yuna’s turn to set out fruit

`kitchen-chores`

Every Wednesday, Yuna sets out the fruit bowl. On the family phone, she marks her task done in Donetick.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/10-mobile.jpg>) |

### 11 · A pool guide for guests

`dining-manual`

At the glass table, Minjung writes a guest guide in BookStack. Her “Pool pump” page covers the water shutoff and restarting the pump.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/11-mobile.jpg>) |

### 12 · A reply for the piano teacher

`dining-poppy`

The piano teacher asks to move Thursday’s lesson. The agent drafts a reply locally on the Core. Minjung reads it, changes one word and sends it herself.

**Agent:** Here is a draft reply. Please read it before you send it.

**Note:** Messages pass through the chat service you choose.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/12-mobile.jpg>) |

### 13 · Minjung files the mooring letter

`dining-paper`

At the table, Minjung files a scan of the mooring letter in Papra. Later, she checks last year’s fee against the next bill.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/13-mobile.jpg>) |

### 14 · Jiho plans the weekly backup

`dining-backup`

Jiho wants a second copy of the manual and scans. With the exported files and local disk accessible, he can schedule an encrypted weekly backup in Duplicati.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/14-mobile.jpg>) |

### 15 · A new time for piano

`dining-lesson`

The teacher confirms Friday. Minjung moves Yuna’s lesson in her calendar app. With Baikal syncing both phones, Jiho can check before planning the school run.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/15-mobile.jpg>) |

### 16 · Who moved the cushion?

`garden-otter`

Another cushion in the pool. Jiho replays earlier terrace footage in Frigate on the Core and spots the otter.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/16-mobile.jpg>) |

### 17 · Minjung plans the pump schedule

`garden-pump`

Minjung plans the pool pump’s schedule in Home Assistant. With a compatible locally controlled smart plug, she can set its running times.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/17-mobile.jpg>) |

### 18 · Jiho fixes his tide table app

`study-forge`

Upstairs, Jiho pushes a fix for his tide table app. Forgejo keeps the code beside the original bug report on the Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/18-mobile.jpg>) |

### 19 · The agent drafts the changelog

`study-linnet`

Jiho sends his fix notes to the agent. Using his chosen local model, it drafts a changelog. Jiho reads it before posting it in Forgejo.

**Agent:** Here is the changelog. Please read it before you paste it.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/19-mobile.jpg>) |

### 20 · Why is high tide late?

`study-notebook`

One prediction is still an hour late. Jiho reruns the calculations in JupyterLab. Through Open WebUI, he asks a local model to check his reasoning.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/20-mobile.jpg>) |

### 21 · Yuna hears her otter story

`kids-otter`

Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/21-mobile.jpg>) |

### 22 · A card for her grandmother

`kids-korean`

Yuna writes a birthday card in Korean. She compares her greeting with an English translation in LibreTranslate on the Core, using downloaded models.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/22-mobile.jpg>) |

### 23 · Yuna has the page read aloud

`kids-shelf`

Beside the low bookshelf, Yuna opens one of the family’s ebooks in Koodo Reader. She chooses a read-aloud voice and listens to the page.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/23-mobile.jpg>) |

### 24 · The otter gets a story

`outro-street`

Jiho found the otter in a clip on the Companion Core. Yuna gave it a story of its own.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 03 - 2026-12-18/screenshots/hwang/24-mobile.jpg>) |

### Closing

Your house manual, camera clips, code and read-aloud stories can sit on a Companion Core. Explore Companion Core for your household.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · A pool guide for guests

`hwang-scene-01-dining-manual` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-manual | At the glass table, Minjung writes a guest guide in BookStack. Her “Pool pump” page covers the water shutoff and restarting the pump. | BookStack, alternative to Notion | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · Who moved the cushion?

`hwang-scene-02-garden-otter` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| garden-otter | Another cushion in the pool. Jiho replays earlier terrace footage in Frigate on the Core and spots the otter. | Frigate, alternative to Ring | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Jiho fixes his tide table app

`hwang-scene-03-study-forge` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| study-forge | Upstairs, Jiho pushes a fix for his tide table app. Forgejo keeps the code beside the original bug report on the Core. | Forgejo, alternative to GitHub | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · Yuna hears her otter story

`hwang-scene-04-kids-otter` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-otter | Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier. | Kokoro | — |

**CTA:** Download Companion · ci.computer/download

### Video 05 · Jiho queues the weekend playlist

`hwang-scene-05-living-music` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-music | Saturday morning light crosses the grand piano as Jiho chooses the weekend playlist from the sofa. Navidrome plays the family’s own music files from the Core. | Navidrome, alternative to Spotify | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · Fewer ads on the home network

`hwang-scene-06-living-dns` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-dns | From the loveseat, Jiho sets the router to use Pi-hole on the Core. It blocks ad and tracker domains for devices using it for DNS. | Pi-hole, alternative to AdGuard | — |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Minjung adds rice to the list

`hwang-scene-07-kitchen-pantry` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-pantry | At the breakfast bar, Minjung notices the rice is running low. She updates the pantry count in Grocy and adds rice to the shopping list. | Grocy, alternative to AnyList | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · Yuna’s turn to set out fruit

`hwang-scene-08-kitchen-chores` · 15.00 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kitchen-chores | Every Wednesday, Yuna sets out the fruit bowl. On the family phone, she marks her task done in Donetick. | Donetick, alternative to Tody | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · A reply for the piano teacher

`hwang-scene-09-dining-poppy` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-poppy | The piano teacher asks to move Thursday’s lesson. The agent drafts a reply locally on the Core. Minjung reads it, changes one word and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · Minjung files the mooring letter

`hwang-scene-10-dining-paper` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-paper | At the table, Minjung files a scan of the mooring letter in Papra. Later, she checks last year’s fee against the next bill. | Papra, alternative to Evernote | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Minjung · hwang-minjung

**Hook:** A pool guide for guests

At the glass table, Minjung writes a guest guide in BookStack. Her “Pool pump” page covers the water shutoff and restarting the pump.

### Jiho · hwang-jiho

**Hook:** Who moved the cushion?

Another cushion in the pool. Jiho replays earlier terrace footage in Frigate on the Core and spots the otter.

### Yuna · hwang-yuna

**Hook:** Yuna hears her otter story

Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-delivery | Jiho and Yuna pick up the parcel at the front door. Together they carry it to the living room credenza. | — |
| ftue-unbox | Yuna unpacks the Companion Core, a power cable, a quick-start guide and a recovery USB drive. She lines them up on the credenza. | — |
| ftue-plug-in | Jiho plugs in the cable and Minjung presses the button. The Core wakes and opens its own Wi-Fi network. | — |
| dining-manual | At the glass table, Minjung writes a guest guide in BookStack. Her “Pool pump” page covers the water shutoff and restarting the pump. | — |
| garden-otter | Another cushion in the pool. Jiho replays earlier terrace footage in Frigate on the Core and spots the otter. | — |
| study-forge | Upstairs, Jiho pushes a fix for his tide table app. Forgejo keeps the code beside the original bug report on the Core. | — |
| kids-otter | Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier. | — |
| outro-street | Jiho found the otter in a clip on the Companion Core. Yuna gave it a story of its own. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
