> Historical audit: see the [updated hwang script](../family-copy-update-batch-03-2026-12-18/hwang.md). Images below preserve the pre-update review state.

# Hwang · Palm Knoll · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 24 authored stops, cast and agent jobs/limits, three agent dialogue lines, full notes/closing, ten derived scene scripts with their real per-part notes/chips, three character ads and the eight-part film selection. Minjung's household administration, Jiho's personal tide-table project and Yuna's otter story fit the established family. Actual desktop/mobile captures support the credenza, sofas, breakfast bar, dining table, pools, study desk and child's bookshelf. The main revisions concern personal agent identities and CTA wording. NFC completion, Duplicati access, local pump control and Koodo storage/voice settings need scope or configuration evidence. None requires a different app, scene or interaction.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Palm Knoll |
| Family / source variant | Hwang · hwang |
| Estimated construction comparison | $520,000; approximately 297 m² / 3,196 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Three people, one Companion Core, and a house on a knoll above the water. |
| Current family introduction | Minjung keeps the household running from the dining table, and Jiho builds apps in the little study. Yuna, eight, reads in her room upstairs. One Companion Core sits in the living room. |
| Source | [content/families/hwang.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json) |
| Camera lock | [content/families/hwang.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=palnknoll&family=hwang) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Minjung | 40 / parent | school administrator | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Jiho | 42 / parent | mobile developer | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Yuna | 8 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The cast is internally coherent: Minjung, 40, is a school administrator; Jiho, 42, is a mobile developer; Yuna, eight, is a primary-school child. Household planning need not be Minjung's paid work, and Jiho's tide-table app is explicitly a personal project.
- The otter replay leading to Yuna writing, hearing and improving her own short story is the strongest family thread. Jiho identifies the animal from a clip; the words do not claim Frigate automatically recognizes otters. Kokoro speaks Yuna's text rather than answering her questions.
- Minjung reads, changes and sends the lesson reply; Jiho reads and pastes the changelog himself. These human checks are worth retaining when agent identities are removed.
- Own music files in Navidrome, manual pantry updates in Grocy and Pi-hole limited to devices using its DNS are well-scoped examples. The source does not promise Spotify's catalogue, automated food detection or comprehensive parental controls.
- The physical settings fit the main actions. There is a grand piano in the house data, a visible fruit bowl and fridge, a glass dining table, real pools and terrace furniture, an upstairs desk and a low bookshelf. No rendered people are expected.
- The Thursday-to-Friday piano exchange is coherent. Saturday music and a recurring Wednesday chore can be different household moments; they do not establish a contradictory single-day schedule. The separate read-aloud apps also have distinct tasks: Yuna's own text versus existing ebooks.

## Findings and recommendations

### hwang-01 · P1 · Both companion profiles; ftue-hello; dining-poppy; study-linnet; author notes; derived cut 09

Confirmed source/editorial mismatch: both agents retain personal names and personality arrays. Their identities remain in greeting title/body/dialogue, lesson-reply and changelog text, and author note 918. Current captures visibly show these names despite the generic 'with the agent' kicker. Hermes is the software product and should remain named.

**Recommendation:** In a later copy update, remove companion name/personality fields entirely and use 'the agent', 'Minjung's agent' or 'Jiho's agent' where needed. Preserve jobs, runtime, voice, memory=false, limits and member/agent/approval/speaker IDs, including legacy beat IDs. Keep Minjung sending and Jiho pasting. Propagate the neutral reply hook/text to cut 09; retain its chat-service note and runtime attribution.

**Evidence:** [content/families/hwang.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:27>); [content/families/hwang.json:49](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:49>); [content/families/hwang.json:261](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:261>); [content/families/hwang.json:267](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:267>); [content/families/hwang.json:472](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:472>); [content/families/hwang.json:730](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:730>); [content/families/hwang.json:918](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:918>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:365](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:365>); [assets/story/popup.ts:263](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:263>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/06-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/06-mobile.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/19-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/19-desktop.jpg>)

### hwang-03 · P2 · kitchen-chores; derived cut 08

Donetick genuinely supports NFC completion, and Yuna using a family phone for one chore is age-appropriate. The captured fridge has no distinct visible tag, however, and there is no tag/phone completion interaction. The setup of a written tag and compatible authenticated phone is unverified; neither that gap nor a missing visible tag establishes a Donetick product failure.

**Recommendation:** Prefer copy about Yuna marking the fruit-bowl task done in Donetick on the family phone, which fits the existing fruit/fridge scene without a new prop. If NFC is retained, frame it as a configured option in concise author notes and retain Verify for the physical tag, phone and completion path. Do not claim that the 3D pin or navigation tap performs NFC completion, and do not add notifications or new phone ownership.

**Evidence:** [content/families/hwang.json:390](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:390>); [content/families/hwang.json:404](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:404>); [content/families/hwang.json:920](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:920>); [content/story/catalog-apps.json:2316](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:2316>); [../CI-Marketplace/apps/donetick/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/donetick/config.json:14>); [../CI-Marketplace/apps/donetick/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/donetick/config.json:15>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:335](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:335>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/10-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/10-desktop.jpg>); [content/houses/palnknoll.json:885](</home/liam/devel/ci/CI-Virtual-Home/content/houses/palnknoll.json:885>)

### hwang-04 · P2 · dining-backup; manual/Papra backup scope

The body says a weekly backup of the manual/scans is encrypted and copied to a disk plugged into the Core. The inspected sibling Duplicati package mounts only its /data configuration directory; its README explicitly says host/shared backup sources and storage backends are not wired by default. BookStack uses a separate database and Papra has its own app-data mount. This is a confirmed default-package access gap and an unverified configured workflow, not evidence that Duplicati cannot do the job. Settings-database encryption is also not proof that a file-backup job has encryption enabled.

**Recommendation:** Scope the copy to Jiho arranging a weekly backup of accessible exported manual/scanned files, conditional on a configured source folder, destination disk and encrypted job. Put those prerequisites in short author notes rather than a server tutorial. Verify source visibility, a consistent manual export/backup, disk access and a restore before claiming a working whole-app backup. Retain the local-disk destination and Backblaze comparison for the backup task only.

**Evidence:** [content/families/hwang.json:535](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:535>); [content/families/hwang.json:546](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:546>); [content/families/hwang.json:921](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:921>); [../CI-Marketplace/apps/duplicati/docker-compose.json:10](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:10>); [../CI-Marketplace/apps/duplicati/docker-compose.json:22](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:22>); [../CI-Marketplace/apps/duplicati/README.md:51](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:51>); [../CI-Marketplace/apps/duplicati/README.md:62](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:62>); [../CI-Marketplace/apps/bookstack/docker-compose.json:33](</home/liam/devel/ci/CI-Marketplace/apps/bookstack/docker-compose.json:33>); [../CI-Marketplace/apps/bookstack/docker-compose.json:87](</home/liam/devel/ci/CI-Marketplace/apps/bookstack/docker-compose.json:87>); [../CI-Marketplace/apps/papra/docker-compose.json:20](</home/liam/devel/ci/CI-Marketplace/apps/papra/docker-compose.json:20>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/14-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/14-desktop.jpg>)

### hwang-05 · P2 · garden-pump and local-device wording

Home Assistant itself can run without its own cloud account, as the body carefully says. That alone does not establish a particular pump plug's local control, compatibility or suitability. The author note specifies a network smart plug, but the app package supplies no household pump/plug configuration, and the pool frame shows neither device. This remains Verify, not a confirmed control failure or a claim that the visible pools cannot be automated.

**Recommendation:** Describe Minjung setting a pump schedule with compatible locally controlled equipment, or make that compatibility conditional. Preserve the existing network-device scope in author notes and avoid implying any ordinary plug or a Zigbee stick works out of the box. Keep the Google Home comparison about the schedule shown, with no energy savings or guarantee that all connected devices avoid cloud accounts. Do not imply the pool changes when the caption is opened.

**Evidence:** [content/families/hwang.json:641](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:641>); [content/families/hwang.json:653](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:653>); [content/families/hwang.json:920](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:920>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:15>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:26](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:26>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/17-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/17-desktop.jpg>)

### hwang-06 · P2 · kids-shelf rendered body and Koodo configuration

Unlike an inherited capability-only claim, 'The library lives on the Core' is actually in this popup and current mobile capture. Server storage is possible: the sibling package enables its data server and mounts uploads. It also documents that the storage API is unavailable through the plain local port without the required routing. The selected/reachable source remains unverified. Read-aloud is supported, but its voice/provider is not established; it is not automatically the separate Kokoro app.

**Recommendation:** Keep Yuna's own-ebook and read-aloud task. Drop the unconditional library-location sentence unless the selected source is verified; scope any local speech wording to the selected voice. Record voice, network and optional cost boundaries concisely in author notes. Preserve the Kindle comparison for reading supported owned files; do not imply access to Kindle's catalogue, free online speech or a prewired Kokoro integration.

**Evidence:** [content/families/hwang.json:862](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:862>); [content/families/hwang.json:880](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:880>); [content/story/catalog-apps.json:6492](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6492>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:36](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:36>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40>); [../CI-Marketplace/apps/koodo-reader/README.md:81](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:81>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/23-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/23-mobile.jpg>)

### hwang-07 · P3 · Author note about Study; study-forge/linnet/notebook context

The author note says the Study has 'a desk and a laptop only'. The actual locked room item list has a writing desk, chair, lamp, vase, storage, rug and side set, and the writing-desk builder does not add a laptop. Full frames 18 and 20 show that desk setting without a laptop. The public study captions do not explicitly claim a visible laptop or functioning screen, so their narrated device use can remain offscreen.

**Recommendation:** Correct the author note to the existing desk/room setting and remove the claimed modelled laptop. Keep Jiho's personal code, changelog and notebook tasks as digital actions in that setting. Do not add a laptop prop, screen insert, new device or a claim that the desk is an operating application. Retain the existing anchors/cameras.

**Evidence:** [content/families/hwang.json:691](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:691>); [content/families/hwang.json:731](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:731>); [content/families/hwang.json:776](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:776>); [content/families/hwang.json:917](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:917>); [content/houses/palnknoll.json:2608](</home/liam/devel/ci/CI-Virtual-Home/content/houses/palnknoll.json:2608>); [assets/props/tables.ts:185](</home/liam/devel/ci/CI-Virtual-Home/assets/props/tables.ts:185>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/18-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/18-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/20-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/20-desktop.jpg>)

### hwang-08 · P2 · closing body and CTA

The closing asks the visitor to browse the Companion Hub store and pick apps, but its button says 'See Companion Core' and opens the hardware page. That mismatches the immediate invitation. Its conditional 'can sit' wording is not a claim of a verified backup, camera or speech setup.

**Recommendation:** Keep the button label and URL. Change the final sentence to invite exploring Companion Core for the visitor's own household. Keep the house-manual, clips, code and stories summary conditional; avoid free-service, migration or blanket privacy promises. Leave the engine's signoff out of source copy.

**Evidence:** [content/families/hwang.json:907](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:907>); [content/families/hwang.json:908](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:908>); [content/families/hwang.json:910](</home/liam/devel/ci/CI-Virtual-Home/content/families/hwang.json:910>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel on the front step | Setup / family context | Jiho | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep their cooperative arrival. Do not require rendered humans or claim package handling was demonstrated. |
| 02 `ftue-unbox` | Yuna lines up the pieces | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Retain the warm, specific family participation and existing attribution metadata. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Retain the warm, specific family participation and existing attribution metadata. |
| 04 `ftue-join` | Minjung joins from her phone | Setup / family context | Minjung | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the instruction order and generic network wording. |
| 05 `ftue-pick` | Minjung chooses Hermes | [Forgejo](https://hub.ci.computer/store/forgejo), [BookStack](https://hub.ci.computer/store/bookstack) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Retain the warm, specific family participation and existing attribution metadata. |
| 06 `ftue-hello` | Poppy says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Minjung | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use a neutral agent throughout and retain the chat-service note and functional metadata. |
| 07 `living-music` | Jiho queues the weekend playlist | [Navidrome](https://hub.ci.computer/store/navidrome) | Jiho | stream your own music collection from your Core | The living room; medium view of sofa | sofa; caption navigation only | Keep | Keep the own-file playlist and task-specific comparison. |
| 08 `living-dns` | Fewer ads on the home network | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Jiho | block ads, trackers and bad domains at the DNS level | The living room; wide view of loveseat | loveseat; caption navigation only | Keep | Keep the DNS condition and avoid treating domain logs as anonymous family activity. |
| 09 `kitchen-pantry` | Minjung adds rice to the list | [Grocy](https://hub.ci.computer/store/grocy) | Minjung | track the pantry, shopping lists, recipes and chores | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation only | Keep | Keep the manual count/list actions and AnyList comparison for this task. |
| 10 `kitchen-chores` | Yuna’s turn to set out fruit | [Donetick](https://hub.ci.computer/store/donetick) | Yuna | assign and track household chores, with NFC tag completion | The kitchen; close view of fridge | fridge; caption navigation only | Verify | Prefer marking the task on the family phone. If retaining NFC, scope the configured option and keep setup Verify. |
| 11 `dining-manual` | A pool guide for guests | [BookStack](https://hub.ci.computer/store/bookstack) | Minjung | write a wiki or a set of manuals in books, chapters and pages | The dining room; medium view of glass dining table | glass dining table; caption navigation only | Keep | Keep the guide. A named 'Pool pump' page would be more concrete than numbering if polishing later. |
| 12 `dining-poppy` | Poppy drafts the reply | [Hermes](https://hub.ci.computer/store/ci-hermes) | Minjung | an agent that connects to chat apps, email and more from one self-hosted app | The dining room; medium view of room | room; caption navigation only | Revise | Remove the persona, retain Thursday's request and the human word change/send, and preserve the chat-service note. |
| 13 `dining-paper` | Minjung scans the mooring letter | [Papra](https://hub.ci.computer/store/papra) | Minjung | Archive scans and retrieve them by name on the Core. | The dining room; close view of glass dining table | glass dining table; caption navigation only | Keep | Keep archive/retrieval. If polishing, 'files a scan' makes the app's role especially clear. |
| 14 `dining-backup` | Jiho backs up the manual | [Duplicati](https://hub.ci.computer/store/duplicati) | Jiho | back up your files with encryption before they leave your Core | The dining room; wide view of room | room; caption navigation only | Verify | Scope this as arranging a backup of accessible exports/scans; verify mounts and a restore separately. |
| 15 `dining-lesson` | A new time for piano | [Baikal](https://hub.ci.computer/store/baikal) | Minjung | a small CalDAV and CardDAV server for your calendars and contacts | The dining room; medium view of glass dining table | glass dining table; caption navigation only | Keep | Keep the sequence; optionally say 'her calendar app, synced through Baikal' and retain configured-phone scope. |
| 16 `garden-otter` | Who moved the cushion? | [Frigate](https://hub.ci.computer/store/frigate) | Jiho | a local video recorder with object detection for your IP cameras | Out by the pools; wide view of pool | pool; caption navigation only | Keep | Keep Jiho explicitly doing the identification. If polishing, identify it as an earlier terrace clip; retain local-camera setup limits. |
| 17 `garden-pump` | Minjung sets the pump timer | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Minjung | control and automate your smart home from one place, locally | Out by the pools; medium view of bed | bed; caption navigation only | Verify | Make local device compatibility conditional and keep the network-only equipment scope. |
| 18 `study-forge` | Jiho fixes his tide table app | [Forgejo](https://hub.ci.computer/store/forgejo) | Jiho | host your own git repositories, issues and pull requests on your Core | The study; medium view of writing desk | writing desk; caption navigation only | Keep | Keep the personal-project scope; call it a first fix if later copy makes clear it is the same unresolved bug. Correct the separate laptop note. |
| 19 `study-linnet` | Linnet drafts the changelog | [Hermes](https://hub.ci.computer/store/ci-hermes), [Forgejo](https://hub.ci.computer/store/forgejo) | Jiho | an agent that connects to chat apps, email and more from one self-hosted app | The study; close view of room | room; caption navigation only | Revise | Use a neutral agent, keep the input notes and human paste/review, and correct the room note. |
| 20 `study-notebook` | Why is high tide late? | [Open WebUI](https://hub.ci.computer/store/open-webui), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Jiho | chat with models running on your own Core, from any browser | The study; medium view of writing desk | writing desk; caption navigation only | Keep | Keep Jiho doing the calculation/check; retain local-model scope and correct the author note. |
| 21 `kids-otter` | Yuna hears her otter story | [Kokoro](https://hub.ci.computer/store/kokoro) | Yuna | turn text into natural speech on your own Core | Yuna’s room; medium view of low bookshelf | low bookshelf; caption navigation only | Keep | Keep the three-line story and her human revision. |
| 22 `kids-korean` | A card for her grandmother | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Yuna | translate text and documents on your own Core | Yuna’s room; wide view of room | room; caption navigation only | Keep | Keep the existing card task. If polishing, name the translation direction or comparison; leave correctness with human review and verify downloaded models before a live claim. |
| 23 `kids-shelf` | Yuna has the page read aloud | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Yuna | read ebooks in your browser, with notes, highlights and text-to-speech | Yuna’s room; close view of low bookshelf | low bookshelf; caption navigation only | Verify | Keep owned-file/read-aloud use; drop or verify the library location and scope the selected voice. |
| 24 `outro-street` | The otter gets a story | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Retain the warm, specific family participation and existing attribution metadata. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel on the front step

`ftue-delivery` · **Keep**

**Current caption:** Jiho and Yuna pick up the parcel at the front door. Together they carry it to the living room credenza.

| Check | Assessment |
| --- | --- |
| Character | Jiho and his eight-year-old daughter can share a parcel-carrying task. |
| App | Setup scene, without an app capability claim. |
| Scene | Frame 01 shows the entry-level living/stair area; the model has the raised entry and Core credenza. |
| Issue | No contradiction; the still is not an animation of people carrying a parcel. |
| Recommendation | Keep their cooperative arrival. Do not require rendered humans or claim package handling was demonstrated. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/01-mobile.jpg>) |

### 02 · Yuna lines up the pieces

`ftue-unbox` · **Keep**

**Current caption:** Yuna unpacks the Companion Core, a power cable, a quick-start guide and a recovery USB drive. She lines them up on the credenza.

| Check | Assessment |
| --- | --- |
| Character | Yuna can help unpack; no autonomous AI use is involved. |
| App | The contents belong to the approved setup story. |
| Scene | Frame 02 shows the Core on the credenza, not every unpacked component. |
| Issue | The setup/outro can name family members while its header identifies the phase. Their actions are plausible and consistent; room-beat attribution rules do not apply here. |
| Recommendation | Retain the warm, specific family participation and existing attribution metadata. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Jiho plugs in the cable and Minjung presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Two parents sharing power setup is natural. |
| App | Power then temporary Wi-Fi follows unpacking. |
| Scene | Frame 03 shows the Core on the same credenza. |
| Issue | The setup/outro can name family members while its header identifies the phase. Their actions are plausible and consistent; room-beat attribution rules do not apply here. |
| Recommendation | Retain the warm, specific family participation and existing attribution metadata. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/03-mobile.jpg>) |

### 04 · Minjung joins from her phone

`ftue-join` · **Keep**

**Current caption:** On her phone, Minjung opens the Wi-Fi settings and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Minjung operates her own phone; age and role fit. |
| App | The temporary-network/home-network/password order is coherent. |
| Scene | Frame 04 includes the Core and schematic Wi-Fi rows. |
| Issue | No editorial contradiction; the illustration does not provision a real phone. |
| Recommendation | Keep the instruction order and generic network wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/04-mobile.jpg>) |

### 05 · Minjung chooses Hermes

`ftue-pick` · **Keep**

**Current caption:** Minjung picks Hermes in the Companion Hub store. The family adds Forgejo for Jiho’s code and BookStack for the house manual.

| Check | Assessment |
| --- | --- |
| Character | The first apps have clear family purposes: code and a house manual. |
| App | Hermes, Forgejo and BookStack are consistent with later stops. |
| Scene | Frame 05 shows the app choices on a setup card. |
| Issue | The setup/outro can name family members while its header identifies the phase. Their actions are plausible and consistent; room-beat attribution rules do not apply here. |
| Recommendation | Retain the warm, specific family participation and existing attribution metadata. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/05-mobile.jpg>) |

### 06 · Poppy says hello

`ftue-hello` · **Revise**

**Current caption:** Minjung sends her first message to the agent she named Poppy. Poppy answers from the Core, which sits in the living room.

**Agent dialogue (current source):** Hello, Minjung. I am Poppy. Where shall we begin?

| Check | Assessment |
| --- | --- |
| Character | A first message from Minjung suits her drafting use. |
| App | Hermes messaging and the explicit chat-service disclosure fit. |
| Scene | Frame 06 visibly retains the agent's personal name; the Core remains context. |
| Issue | The source greeting, title and body still give the agent a persona. |
| Recommendation | Use a neutral agent throughout and retain the chat-service note and functional metadata. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/06-mobile.jpg>) |

### 07 · Jiho queues the weekend playlist

`living-music` · **Keep**

**Current caption:** Saturday morning light crosses the grand piano as Jiho chooses the weekend playlist from the sofa. Navidrome plays the family’s own music files from the Core.

| Check | Assessment |
| --- | --- |
| Character | Jiho can choose family music; Yuna's piano lesson later also fits the real piano. |
| App | Navidrome is appropriately limited to the family's own music files. |
| Scene | Frame 07 shows the sofa setting; the grand piano exists elsewhere in the living-room item list. |
| Issue | No unsupported Spotify catalogue or automatic piano connection is claimed. |
| Recommendation | Keep the own-file playlist and task-specific comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/07-mobile.jpg>) |

### 08 · Fewer ads on the home network

`living-dns` · **Keep**

**Current caption:** From the loveseat, Jiho sets the router to use Pi-hole on the Core. It blocks ad and tracker domains for devices using it for DNS.

| Check | Assessment |
| --- | --- |
| Character | Router configuration suits Jiho's technical experience. |
| App | The body correctly limits Pi-hole to ad/tracker domains on devices using its DNS. |
| Scene | Frame 08 shows the loveseat; router configuration is narrated, not a visible router demo. |
| Issue | No blanket all-ads, safety or parental-control promise. |
| Recommendation | Keep the DNS condition and avoid treating domain logs as anonymous family activity. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/08-mobile.jpg>) |

### 09 · Minjung adds rice to the list

`kitchen-pantry` · **Keep**

**Current caption:** At the breakfast bar, Minjung notices the rice is running low. She updates the pantry count in Grocy and adds rice to the shopping list.

| Check | Assessment |
| --- | --- |
| Character | Minjung notices and records a household need; her school job need not be involved. |
| App | Grocy supports manual pantry counts and shopping-list additions. |
| Scene | Frame 09 shows the breakfast bar/kitchen setting. |
| Issue | No automatic rice detection or integration is implied. |
| Recommendation | Keep the manual count/list actions and AnyList comparison for this task. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/09-mobile.jpg>) |

### 10 · Yuna’s turn to set out fruit

`kitchen-chores` · **Verify**

**Current caption:** Yuna sets out the fruit bowl every Wednesday. She taps the tag on the fridge with the family phone to mark the job done in Donetick.

| Check | Assessment |
| --- | --- |
| Character | Setting out fruit and recording completion on a family phone suits an eight-year-old. |
| App | Recurring chores/NFC are supported; exact tag/phone operation is unverified. |
| Scene | Full frame 10 shows fruit and fridge but no distinct NFC tag. |
| Issue | The task fits; the named physical tag and its configured completion path are not established. |
| Recommendation | Prefer marking the task on the family phone. If retaining NFC, scope the configured option and keep setup Verify. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/10-mobile.jpg>) |

### 11 · A pool guide for guests

`dining-manual` · **Keep**

**Current caption:** At the glass table, Minjung writes a guest manual in BookStack. Page one covers the water shutoff and restarting the pool pump.

| Check | Assessment |
| --- | --- |
| Character | A parent writing house instructions for guests is sensible; it does not establish a rental business. |
| App | BookStack fits a manual with pages and headings. |
| Scene | Frame 11 shows the glass dining table. |
| Issue | 'Page one' is understandable as the first manual page; the caption does not claim BookStack controls a pump. |
| Recommendation | Keep the guide. A named 'Pool pump' page would be more concrete than numbering if polishing later. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/11-mobile.jpg>) |

### 12 · Poppy drafts the reply

`dining-poppy` · **Revise**

**Current caption:** The piano teacher asks to move Thursday’s lesson. Poppy drafts the reply on the Core’s local model. Minjung reads it, changes one word and sends it herself.

**Agent dialogue (current source):** Here is a draft reply. Please read it before you send it.

| Check | Assessment |
| --- | --- |
| Character | Minjung reviews a routine lesson-change reply and sends it herself. |
| App | A local-model draft is the intended Hermes setup; the chat channel is disclosed. |
| Scene | Frame 12 shows dining context and the named agent text, not a real chat session. |
| Issue | Personal identity remains; the human review/send sequence is already sound. |
| Recommendation | Remove the persona, retain Thursday's request and the human word change/send, and preserve the chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/12-mobile.jpg>) |

### 13 · Minjung scans the mooring letter

`dining-paper` · **Keep**

**Current caption:** Minjung scans a mooring letter at the table and files it in Papra on the Core. When the next bill comes, she pulls up last year’s fee.

| Check | Assessment |
| --- | --- |
| Character | Keeping a mooring-fee letter is an existing household fact, not evidence of income, nationality or paid work. |
| App | Papra fits filing/retrieving a scan; the fee is read from the record. |
| Scene | Frame 13 shows the table. No scanner or live Papra interface is demonstrated. |
| Issue | Scanning and filing are separate narrated steps; no savings or automated bill payment is claimed. |
| Recommendation | Keep archive/retrieval. If polishing, 'files a scan' makes the app's role especially clear. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/13-mobile.jpg>) |

### 14 · Jiho backs up the manual

`dining-backup` · **Verify**

**Current caption:** Jiho schedules a weekly backup of the manual and scans. Duplicati encrypts the files before copying them to a disk plugged into the Core.

| Check | Assessment |
| --- | --- |
| Character | Jiho arranging household backups fits his technical role. |
| App | Duplicati is appropriate once accessible sources, destination and encrypted job are configured. |
| Scene | Frame 14 shows the dining setting, not an attached disk or completed backup. |
| Issue | The inspected default package does not expose the manual/scans or external disk. |
| Recommendation | Scope this as arranging a backup of accessible exports/scans; verify mounts and a restore separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/14-mobile.jpg>) |

### 15 · A new time for piano

`dining-lesson` · **Keep**

**Current caption:** The teacher confirms Friday. Minjung moves Yuna’s lesson on the family calendar. Baikal syncs the change to Jiho’s phone before he plans the school run.

| Check | Assessment |
| --- | --- |
| Character | Minjung edits Yuna's lesson and Jiho coordinates the school run; both parents participate. |
| App | Baikal serves a calendar to configured CalDAV clients; it is not itself the phone calendar UI. |
| Scene | Frame 15 shows the shared table setting. |
| Issue | Thursday's move request followed by Friday confirmation is coherent. Client synchronization is an intended setup, not captured proof. |
| Recommendation | Keep the sequence; optionally say 'her calendar app, synced through Baikal' and retain configured-phone scope. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/15-mobile.jpg>) |

### 16 · Who moved the cushion?

`garden-otter` · **Keep**

**Current caption:** Another cushion in the pool. Jiho chose Frigate over Ring to record terrace footage on his Core. He replays the clip. An otter.

| Check | Assessment |
| --- | --- |
| Character | Jiho replaying footage and noticing an animal gives Yuna's later writing a useful prompt. |
| App | Frigate records/replays configured camera footage. The human identifies the otter. |
| Scene | Full frame 16 shows the pools and terrace context; it does not display a cushion, animal or video player. |
| Issue | The cushion/otter belong to the narrated clip, not a demonstrated live pool change. No automated otter-classifier claim is present. |
| Recommendation | Keep Jiho explicitly doing the identification. If polishing, identify it as an earlier terrace clip; retain local-camera setup limits. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/16-mobile.jpg>) |

### 17 · Minjung sets the pump timer

`garden-pump` · **Verify**

**Current caption:** Minjung connects the pool pump to a smart plug and sets its timer in Home Assistant. The app works locally without a cloud account of its own.

| Check | Assessment |
| --- | --- |
| Character | Minjung managing a household schedule is plausible and broadens her practical role. |
| App | A local Home Assistant schedule is possible with compatible equipment. |
| Scene | Full frame 17 shows the pool/terrace, not a pump plug or timer UI. |
| Issue | Local/no-account wording for Home Assistant does not prove the connected device's setup. |
| Recommendation | Make local device compatibility conditional and keep the network-only equipment scope. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/17-mobile.jpg>) |

### 18 · Jiho fixes his tide table app

`study-forge` · **Keep**

**Current caption:** Upstairs, Jiho pushes a fix for his tide table app. Forgejo keeps the code beside the original bug report on the Core.

| Check | Assessment |
| --- | --- |
| Character | Jiho's personal tide-table project directly fits a mobile developer. |
| App | Forgejo fits storing a pushed change beside its issue; no runner or deployment is claimed. |
| Scene | Full frame 18 supports the writing-desk setting, not the author note's laptop. |
| Issue | The caption is sound. The later remaining prediction can be another issue or an incomplete fix, rather than a contradiction. |
| Recommendation | Keep the personal-project scope; call it a first fix if later copy makes clear it is the same unresolved bug. Correct the separate laptop note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/18-mobile.jpg>) |

### 19 · Linnet drafts the changelog

`study-linnet` · **Revise**

**Current caption:** Jiho types his fix notes to Linnet in his browser. Linnet drafts the changelog on the Core’s local model, and Jiho reads it before he pastes it into Forgejo himself.

**Agent dialogue (current source):** Here is the changelog. Please read it before you paste it.

| Check | Assessment |
| --- | --- |
| Character | Drafting a changelog from Jiho's own fix notes suits his work. |
| App | The agent drafts; Jiho reads/pastes into Forgejo himself. This avoids a fabricated direct repository integration. |
| Scene | Frame 19 shows the study context and named agent copy; there is no operating browser screen. |
| Issue | Personal agent identity remains. The author note separately misstates the visible laptop. |
| Recommendation | Use a neutral agent, keep the input notes and human paste/review, and correct the room note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/19-mobile.jpg>) |

### 20 · Why is high tide late?

`study-notebook` · **Keep**

**Current caption:** One prediction is still an hour late. Jiho reruns the calculations in JupyterLab. Through Open WebUI, he asks a local model to check his reasoning.

| Check | Assessment |
| --- | --- |
| Character | Rerunning calculations and checking reasoning fits Jiho's ongoing prototype work. |
| App | JupyterLab plus a separate local-model conversation in Open WebUI fits; no automatic edit/run connection is claimed. |
| Scene | Full frame 20 shows the desk/chair/lamp/vase and both app chips, without a laptop. |
| Issue | No age, role or app contradiction. A model's suggestion does not establish a correct tide prediction. |
| Recommendation | Keep Jiho doing the calculation/check; retain local-model scope and correct the author note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/20-mobile.jpg>) |

### 21 · Yuna hears her otter story

`kids-otter` · **Keep**

**Current caption:** Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier.

| Check | Assessment |
| --- | --- |
| Character | An eight-year-old writing three lines and changing the ending is a strong creative payoff. |
| App | Kokoro speaks supplied text; it is not a conversational agent assigned to a child. |
| Scene | Frame 21 shows the low bookshelf and child's room, not a live speech app. |
| Issue | Yuna retains authorship/editorial judgement. No automatic Frigate-to-Kokoro connection is claimed. |
| Recommendation | Keep the three-line story and her human revision. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/21-mobile.jpg>) |

### 22 · A card for her grandmother

`kids-korean` · **Keep**

**Current caption:** Yuna writes a birthday card in Korean, then checks it with LibreTranslate. The language models were downloaded once. The Core does the translation.

| Check | Assessment |
| --- | --- |
| Character | A birthday greeting is an age-appropriate writing task. Korean is explicit source content, not a licence to invent family heritage. |
| App | LibreTranslate has both Korean/English model directions; ko is included in the package defaults. |
| Scene | Frame 22 shows the child's room/bed; no new desk or translated physical card is promised. |
| Issue | 'Checks it' can mean comparing a translation; it should not be expanded into grammar correction or certified fluency. |
| Recommendation | Keep the existing card task. If polishing, name the translation direction or comparison; leave correctness with human review and verify downloaded models before a live claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/22-mobile.jpg>) |

### 23 · Yuna has the page read aloud

`kids-shelf` · **Verify**

**Current caption:** Beside the low bookshelf, Yuna opens the family’s own ebooks in Koodo Reader and has it read the page aloud. The library lives on the Core.

| Check | Assessment |
| --- | --- |
| Character | Owned ebooks and read-aloud fit Yuna's age and reading interest. |
| App | Koodo supports reading/speech, with library-source and voice configuration boundaries. |
| Scene | Full mobile frame 23 shows the low bookshelf and the actual Core-library claim. |
| Issue | Unlike a capability-only issue, the unverified storage statement is rendered narration. |
| Recommendation | Keep owned-file/read-aloud use; drop or verify the library location and scope the selected voice. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/23-mobile.jpg>) |

### 24 · The otter gets a story

`outro-street` · **Keep**

**Current caption:** Jiho found the otter in a clip on the Companion Core. Yuna gave it a story of its own.

| Check | Assessment |
| --- | --- |
| Character | The camera-to-story recap fairly includes parent and child contributions. |
| App | The two apps' separate roles have been established without an integration claim. |
| Scene | Frame 24 is the outward house/street view; no family members need to be rendered. |
| Issue | The setup/outro can name family members while its header identifies the phase. Their actions are plausible and consistent; room-beat attribution rules do not apply here. |
| Recommendation | Retain the warm, specific family participation and existing attribution metadata. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/24-mobile.jpg>) |

## Closing review

**Current closing:** Your house manual, camera clips, code and read-aloud stories can sit on a Companion Core. Browse the Companion Hub store and pick your first apps.

**Revise:** The outro's otter-to-story family payoff works as written; an unattributed outro can name the people involved. The separate closing asks visitors to browse the Hub store while its button opens Core hardware. Conditional storage language does not certify configured devices or backups.

**Recommendation:** Keep the existing CTA label/URL and finish by inviting exploration of Companion Core for the household. Keep the story recap and conditional 'can'; do not turn the ending into a free-speech, guaranteed-backup or universal-local-device promise.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A pool guide for guests

`hwang-scene-01-dining-manual` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-manual | At the glass table, Minjung writes a guest manual in BookStack. Page one covers the water shutoff and restarting the pool pump. | BookStack, alternative to Notion | — |

**Issue:** The exact single part, BookStack/Notion chips and glass-table context fit Minjung. There is no per-part note to restore.

**Recommendation:** Keep the manual task and Core CTA. If polishing, name the first manual page; do not imply BookStack runs the pool.

### 02 · Who moved the cushion?

`hwang-scene-02-garden-otter` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-otter | Another cushion in the pool. Jiho chose Frigate over Ring to record terrace footage on his Core. He replays the clip. An otter. | Frigate, alternative to Ring | — |

**Issue:** The exact part has Jiho replaying/identifying the otter; Frigate/Ring chips compare the recording task. The underlying frame is a pool setting, not footage.

**Recommendation:** Keep the human identification, camera-configuration prerequisite and Download Companion destination; do not advertise a working otter detector.

### 03 · Jiho fixes his tide table app

`hwang-scene-03-study-forge` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-forge | Upstairs, Jiho pushes a fix for his tide table app. Forgejo keeps the code beside the original bug report on the Core. | Forgejo, alternative to GitHub | — |

**Issue:** Jiho's personal fix/issue history fits Forgejo. The part makes no visible-laptop claim; that claim is confined to an author note.

**Recommendation:** Keep the part, GitHub repository comparison and Core CTA. Correct the separate room note without adding a prop.

### 04 · Yuna hears her otter story

`hwang-scene-04-kids-otter` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-otter | Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier. | Kokoro | — |

**Issue:** Yuna authors the short text, Kokoro reads it, and she changes the ending. The bookshelf setting fits.

**Recommendation:** Keep the writing-to-listening payoff and Download Companion card. Do not introduce a child chat agent or automatic video-to-story generation.

### 05 · Jiho queues the weekend playlist

`hwang-scene-05-living-music` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-music | Saturday morning light crosses the grand piano as Jiho chooses the weekend playlist from the sofa. Navidrome plays the family’s own music files from the Core. | Navidrome, alternative to Spotify | — |

**Issue:** Own-file music, Jiho's sofa and the house's grand piano are compatible. The part does not promise Spotify's catalogue.

**Recommendation:** Keep the task-specific chips and Core CTA; do not invent a piano/music-service integration.

### 06 · Fewer ads on the home network

`hwang-scene-06-living-dns` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-dns | From the loveseat, Jiho sets the router to use Pi-hole on the Core. It blocks ad and tracker domains for devices using it for DNS. | Pi-hole, alternative to AdGuard | — |

**Issue:** The exact part limits DNS blocking to devices configured to use Pi-hole. Its AdGuard comparison is already task-local.

**Recommendation:** Keep that condition and Download Companion CTA; avoid all-ads or parental-safety guarantees.

### 07 · Minjung adds rice to the list

`hwang-scene-07-kitchen-pantry` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-pantry | At the breakfast bar, Minjung notices the rice is running low. She updates the pantry count in Grocy and adds rice to the shopping list. | Grocy, alternative to AnyList | — |

**Issue:** Manual rice-count and shopping-list updates fit Minjung, Grocy and the breakfast bar.

**Recommendation:** Keep the actions, AnyList task comparison and Core CTA; no automatic pantry sensor is needed.

### 08 · Yuna’s turn to set out fruit

`hwang-scene-08-kitchen-chores` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-chores | Yuna sets out the fruit bowl every Wednesday. She taps the tag on the fridge with the family phone to mark the job done in Donetick. | Donetick, alternative to Tody | — |

**Issue:** The exact part names an NFC tag on the fridge, but the captured source scene shows no distinct tag and configuration is unproved.

**Recommendation:** Use the family-phone task-completion wording, or retain NFC only as a configured option. Keep Donetick/Tody and the Download Companion card.

### 09 · Poppy drafts the reply

`hwang-scene-09-dining-poppy` · 17.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-poppy | The piano teacher asks to move Thursday’s lesson. Poppy drafts the reply on the Core’s local model. Minjung reads it, changes one word and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** Hook and part retain the personal agent name. The new snapshot explicitly includes 'Messages pass through the chat service you choose.' in the part; this disclosure is not missing.

**Recommendation:** Neutralize the hook/text while retaining Minjung's review/send, the per-part message note, Hermes chip, runtime end attribution and Core CTA.

### 10 · Minjung scans the mooring letter

`hwang-scene-10-dining-paper` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-paper | Minjung scans a mooring letter at the table and files it in Papra on the Core. When the next bill comes, she pulls up last year’s fee. | Papra, alternative to Evernote | — |

**Issue:** The exact part archives/retrieves a mooring-letter scan in Papra. It does not promise fee reductions or payment.

**Recommendation:** Keep the Evernote comparison about the document archive and the Download Companion card. Optionally say 'files a scan' to separate capture from storage.

## Character ads

### Minjung · hwang-minjung

**Current hook:** A pool guide for guests

**Current captions:** At the glass table, Minjung writes a guest manual in BookStack. Page one covers the water shutoff and restarting the pool pump.

**Keep:** The ad uses the pool-manual part with BookStack/Notion chips, matching Minjung's household task and the glass table.

**Recommendation:** Keep the hook, human writer and Core destination; no guest-business identity or pump-control integration is needed.

### Jiho · hwang-jiho

**Current hook:** Who moved the cushion?

**Current captions:** Another cushion in the pool. Jiho chose Frigate over Ring to record terrace footage on his Core. He replays the clip. An otter.

**Keep:** The ad uses the earlier terrace clip; Jiho identifies the animal. It does not promise a species detector or live camera demo.

**Recommendation:** Keep that human role and Frigate recording-task comparison; retain setup questions as verification limits.

### Yuna · hwang-yuna

**Current hook:** Yuna hears her otter story

**Current captions:** Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier.

**Keep:** The ad preserves Yuna's three-line story and self-directed final-line change. Kokoro is a speech product, not a persona.

**Recommendation:** Keep the child as author and the Core CTA; do not introduce chat-model use or automated storytelling.

## Short-film selection

**Revise:** The estimated 85.117-second film selects eight existing stops and represents all three people in the clip-to-story thread. It avoids the named greeting/reply/changelog. Family participation in unboxing, power-on and the outro is valid under the phase labels. The separate closing invitation still points conceptually to the Hub store instead of its Core hardware CTA; no camera replay, Git operation or speech synthesis has been demonstrated.

**Recommendation:** Keep all eight flags, camera ranges and the warm named family participation. Align the closing invitation with Core hardware. Preserve the manual, personal code and otter-story payoffs; refresh estimated timing after the later copy change and keep script review distinct from a rendered master.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Jiho and Yuna pick up the parcel at the front door. Together they carry it to the living room credenza. |
| ftue-unbox | Yuna unpacks the Companion Core, a power cable, a quick-start guide and a recovery USB drive. She lines them up on the credenza. |
| ftue-plug-in | Jiho plugs in the cable and Minjung presses the button. The Core wakes and opens its own Wi-Fi network. |
| dining-manual | At the glass table, Minjung writes a guest manual in BookStack. Page one covers the water shutoff and restarting the pool pump. |
| garden-otter | Another cushion in the pool. Jiho chose Frigate over Ring to record terrace footage on his Core. He replays the clip. An otter. |
| study-forge | Upstairs, Jiho pushes a fix for his tide table app. Forgejo keeps the code beside the original bug report on the Core. |
| kids-otter | Yuna writes three lines about the otter and the cushion. Kokoro reads them aloud from the Core. She changes the last line to make it funnier. |
| outro-street | Jiho found the otter in a clip on the Companion Core. Yuna gave it a story of its own. |

## Recommended next update

- Remove the two companion name/personality records and neutralize affected hello/reply/changelog strings and author notes; preserve all operational metadata, human names, software names and legacy beat IDs.
- Make the fruit chore achievable through the existing family-phone task wording. Keep NFC as an explicitly configured option only if later evidence supports the tag/phone path.
- Scope the backup to accessible exported/scanned files with configured source/destination/encryption, and keep the actual package mount limitation in verification notes rather than claiming a completed whole-app backup.
- Qualify local pump control by equipment compatibility and scope Koodo's library source and speech provider. Do not replace these configuration questions with claims that the software cannot work.
- Correct the Study author note's laptop claim; keep the existing desk and offscreen digital tasks. Align closing invitation and hardware button.
- Propagate applicable source edits into all ten derived plans, the three ads and selected film text through the normal parent workflow. Preserve cut 09's real chat-service note and leave render/audio release checks separate.

## Product evidence

- [Donetick open-source household chores and NFC](https://github.com/donetick/donetick): Documents collaborative recurring chores and programmed NFC triggers for completion. Supports the child-sized fruit-bowl task and possible tag workflow. Does not prove this phone/tag, the packaged version's NFC path, authentication or successful completion; hosted-plan marketing is not proof of this self-hosted installation.

- [Duplicati Docker file access](https://docs.duplicati.com/platform-specific-guides/using-duplicati-from-docker): Host backup files must be mounted into the container, and /data is application state. This corroborates the sibling package's explicitly missing backup-source mounts; it does not demonstrate backup access to BookStack/Papra or an attached disk, or a recoverable backup.

- [Home Assistant local device boundaries](https://www.home-assistant.io/faq/works-without-internet): Home Assistant can operate locally, but devices that depend on their vendor's cloud retain that dependency. A compatible local integration must be selected. The page does not establish the household's pump plug, its suitability or successful control, and the sibling package does not expose USB/Bluetooth by default.

- [Koodo Reader Docker data source](https://koodoreader.com/en/document/deploy-docker): Server storage requires the data-source service, reachable routing/origins and selecting the source. Browser storage is otherwise the default. The sibling package enables a server and uploads mount but documents a local-port API limitation. The installed and selected library location remains Verify.

- [Koodo Reader read-aloud voice sources](https://koodoreader.com/en/document/reading/tts): Read-aloud depends on the selected voice; documented choices include system, online official and custom voices. Some online speech has quotas/charges. This supports the task while requiring a version/provider check before claiming all speech is local or included in the Hub install price; it does not establish a Kokoro connection.

- [LibreTranslate Korean language pairs](https://docs.libretranslate.com/guides/supported_languages/): Lists English-to-Korean and Korean-to-English models. The sibling package includes ko in its default language selection. Comparing a translation is possible; this does not prove downloaded models, correctness of the birthday greeting or a grammar-checking feature.

- [Frigate camera and recording configuration](https://docs.frigate.video/guides/getting_started/): Camera streams and recording must be configured. Supports replay of recorded terrace footage, distinct from automatic species classification. Does not establish an actual camera/recording here, an otter-specific detector, detection accuracy or remote access.

## Limits

- Phase two is read-only apart from this report: reference/story/family-audit-batch-03-2026-12-18/hwang.json. No Hwang source, bake, house/plan, shared code, generated manifest, screenshot or media file was changed, and no capture, build or server configuration was run. Phase-one Haddad files were already saved/validated and frozen before this review; subsequent parent refinements are separate.
- Read content/families/hwang.json and hwang.bake.json, content/houses/palnknoll.json and palnknoll.plan.json, relevant catalog/app-media/casting, actual derived snapshot, current ads, runtime and selected sibling package files. The legacy sourceHome ID is palnknoll; Palm Knoll is the visible home name. The source has no family.day outline or separate member profile bios; the family story, work, companion jobs/limits and all eight notes were reviewed.
- Inspected both contact sheets at /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/hwang-desktop.jpg and hwang-mobile.jpg, covering every stop in both layouts. Full frames inspected: /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/10-desktop.jpg, 16-desktop.jpg, 17-desktop.jpg, 18-desktop.jpg, 20-desktop.jpg and 23-mobile.jpg. No images were modified.
- The supplied /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/hwang/frames.json records 24 stops at 1280x720 desktop and 390x844 mobile, with zero horizontal overflow, recorded maximum target overlap 0 and zero demo pins. All captured bodies match the authored source. These supplied measurements and static views are not independent geometry, full-transition or release certification, and did not determine editorial Keep verdicts.
- All Hwang frames report hasMore=false and the directory has no -more images. There is no dedicated prop/app demo. Caption navigation and metadata/detail expansion change UI only; they do not complete chores, manipulate water, replay actual camera footage, save repositories, run a backup or synthesize speech. Missing rendered people were not treated as a fault.
- Runtime inspected in dist/story/hwang.e3b6c7b0ab.json has estimated durations and empty audio. The actual popup bodies form narration text; separate say.text is agent dialogue despite member-ID speaker keys. A stripped/inherited capability claim is distinct from the rendered Koodo library sentence. No recorded voice was heard.
- All ten reviewed plans come from reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json at houses.hwang. Each is a single-part derived script, about 15.47–17.47 seconds including end cards. Per-part text, note and chips were read; only cut 09 has a non-null per-part note, and its chat disclosure is present. The alternating Core/download destinations and fictional/scripted/art/product/runtime end disclosures were checked. These are not independent voiced 18-second UnCloud masters.
- All three current ads in content/story/ads.json and the eight-part family-film selection were reviewed. The batch existing-media.json was an empty list when read, so no local Hwang media master was available to inspect. No video was rerendered or audiovisual timing approved.
- Seven primary-source references support targeted capability/configuration boundaries, not a claim that every service was tested. Sibling package versions can differ from the curated catalog snapshot: for example, inspected Duplicati is 2.3.0.4 while the catalog names 2.4.0.0. Installed versions, mounts, selected services, physical tag/phone, pump hardware, recorded camera stream, voice and restore results remain unverified.
- Relevant directory rows were reviewed as separate examples, including Pi-hole's blocked-domain vignette and optional authelia, convert, firefox, kwaainet, movim, secondme and threema stories routed to this home. They are not the authored Hwang tour or the ten cuts. A generic TV or writing-double example is not evidence that this household has a TV, a new digital persona or new cultural/hobby biography.
- The captured Hub app $0 label and existing cost caveats do not establish free hosting, equipment, paid voice quotas or connected services. Recommendations keep the existing task mappings; they introduce no unrelated SaaS comparison, saving figure, agent persona, cultural assumption or new household fact.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/hwang-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/hwang-mobile.jpg>)
