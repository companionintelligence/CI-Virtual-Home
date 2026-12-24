> Historical audit: see the [updated tesfaye script](../family-copy-update-batch-03-2026-12-18/tesfaye.md). Images below preserve the pre-update review state.

# Tesfaye · The Mirage · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Read-only review of all 23 authored stops, the complete cast/story/author notes and closing, all ten current derived scene cuts with their real per-part notes/chips, all four character ads and the eight-part family film selection. Both complete desktop/mobile contact sheets and ten relevant full frames were inspected. The family story is coherent: Dawit’s personal lake-club code, Bruk’s photography studies and piano practice, Hana’s household planning and Selam’s poetry/bird-counting interests fit their roles and existing rooms. The main changes are neutral agent identities, more precise OCR/tagging and photo-storage claims, conditional lamp integration wording, and correction of stale room notes. Installed device/model/file configurations remain Verify, not product failures.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | The Mirage |
| Family / source variant | Tesfaye · tesfaye |
| Estimated construction comparison | $770,000; approximately 444 m² / 4,779 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A lake house, four people, and one Companion Core in the kitchen. |
| Current family introduction | Hana keeps the household running from the den, and Dawit writes code at the kitchen table. Selam, fifteen, reads in the loft at the top of the house. Bruk, nineteen, photographs and plays piano in the living salon. |
| Source | [content/families/tesfaye.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json) |
| Camera lock | [content/families/tesfaye.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=mirage&family=tesfaye) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Hana | 49 / parent | hospital operations manager | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Dawit | 51 / parent | systems engineer | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Selam | 15 / teen | secondary school | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Bruk | 19 / adult-child | photography student | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Dawit’s rota is explicitly a lake-club side project, not employer code. His systems-engineering background fits version control and debugging, while he remains responsible for the fix and form submission.
- Bruk is a nineteen-year-old photography student. Portfolio selection, tutor critique and an exhibition statement make a clear creative thread; piano is an already authored additional interest, supported by the visible upright.
- Selam’s reading, translation draft and bird-count notebook fit a fifteen-year-old student. She writes her own translation; the model assistance for code belongs to Dawit, not to the minor.
- Hana’s household paperwork, airport pickup planning and saved-note lookup are sensible personal tasks for a hospital operations manager. There is no need to invent patient data, hospital workflows or additional employment details to justify them.
- The family helps one another: Hana responds to Bruk’s statement and listens to a take, Dawit shares meal planning and takes the pickup task, and both younger family members help unpack. No conflict, stereotype or inferred cultural biography is needed. Existing teff flour/lentils are shopping items, not evidence for additional biography.
- The round kitchen table, loggia table, bedroom-floor balcony planter, salon sofa/upright, den seating and loft telescope/bookshelves are supported by the house, bake and captures. The planter is visibly present; it is not a missing-prop finding.
- Thursday practice, Friday homework, Saturday planning/booking and a holiday observation can be separate moments in the room walk. The reading-to-translation pair and portfolio-to-critique/statement pair are already useful story connections.
- Existing chips compare the task shown, with no invented prices, savings or feature parity. The snapshot preserves the BookLore external-metadata note in cut 04 and OpenClaw internet note in cut 06; they are not missing merely because an older exporter omitted note fields.

## Findings and recommendations

### tesfaye-01 · P1 · members[].companion; ftue-hello; kitchen-errand; den-memory; author notes; derived cut 06; selected film

Confirmed source and visible-copy issue: both agents retain personal names and personality arrays. Those identities remain in titles, narration, greeting dialogue and author notes even though the UI also says “with the agent”. Cut 06 repeats the helper identity. The current character ads do not select these named-agent stops.

**Recommendation:** In a later copy-only pass, remove companion name/personality fields and personal references throughout the source. Use “Hana’s agent”, “Dawit’s agent” or “the agent”; retain actual software names, runtime/voice/memory flags, approval ownership, human names and every beat ID. Keep Hana checking the original note and Dawit reviewing/submitting the form himself.

**Evidence:** [content/families/tesfaye.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:28>); [content/families/tesfaye.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:31>); [content/families/tesfaye.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:50>); [content/families/tesfaye.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:53>); [content/families/tesfaye.json:268](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:268>); [content/families/tesfaye.json:274](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:274>); [content/families/tesfaye.json:370](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:370>); [content/families/tesfaye.json:741](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:741>); [content/families/tesfaye.json:905](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:905>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2175](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2175>); [assets/story/popup.ts:263](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:263>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:1455](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:1455>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/19-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/19-desktop.jpg>)

### tesfaye-02 · P2 · kitchen-paper capability/body; derived cut 05

“It reads and tags the pages” and the capability’s “every page” present OCR/classification as an assured result. OCR/search is a good fit, but tag assignment depends on configured matching/training and may need correction. Optional LLM features are off by default in the package; this is not evidence of a configured AI tagger. The screenshot contains a kitchen counter/microwave, not recognized text or tag results.

**Recommendation:** Keep the boiler letter and school form, but make Hana check the recognized text and tags before finding the letter. Scope the capability to searchable scans and configured tagging. Do not introduce a new AI tool or imply that the microwave is a scanner; importing scans can remain an offscreen narrated action.

**Evidence:** [content/families/tesfaye.json:330](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:330>); [content/families/tesfaye.json:341](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:341>); [content/story/catalog-apps.json:3106](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:3106>); [../CI-Marketplace/apps/paperless/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/paperless/config.json:15>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2145](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2145>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:564](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:564>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/08-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/08-desktop.jpg>)

### tesfaye-03 · P2 · living-photos capability/body; cut 02; Bruk ad and selected film

The inherited capability says “without uploading it anywhere”. That is broader than a library hosted on the Core: image transfer/import and optional external services still depend on use and settings. The actual short narration does not repeat that blanket phrase; its “tags the originals” is less precise than describing labels in the library. No photo library is displayed; the wall pictures are scene artwork, not demonstrated portfolio images.

**Recommendation:** Scope the capability to browsing and labeling photos stored on the family Core. Say PhotoPrism labels his library and Bruk compares candidates for his portfolio. Keep his final choice and the existing Google Photos task mapping. Do not promise zero external traffic, automatic phone backup, published sharing or edits to original-file metadata.

**Evidence:** [content/families/tesfaye.json:504](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:504>); [content/families/tesfaye.json:523](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:523>); [content/story/catalog-apps.json:1023](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1023>); [content/story/app-media.json:1192](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:1192>); [../CI-Marketplace/apps/photoprism/docker-compose.json:65](</home/liam/devel/ci/CI-Marketplace/apps/photoprism/docker-compose.json:65>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2055](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2055>); [content/story/ads.json:7514](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:7514>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:969](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:969>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/13-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/13-desktop.jpg>)

### tesfaye-04 · P2 · living-scene; source lamp note; derived cut 10

The pendant/floor lamps and piano are real scene props, but connected lamp entities and their integrations are unverified. “Home Assistant ... needs no cloud account” is true of a possible local installation, not proof that these particular lamps have a cloud-free control path. The author note declares them network devices without configuration evidence. The package has a Matter service and no default direct USB/Bluetooth/D-Bus device access; a Zigbee solution must not be assumed.

**Recommendation:** Keep the practice-hour motivation and two-lamp scene. Use compatible, configured lamps and their saved states as the condition; put the concise setup boundary in a note or conditional task wording. Scope any no-cloud-account statement to the actual chosen integration. Do not claim the tour switches lamps, saves a real scene or proves failed device support.

**Evidence:** [content/families/tesfaye.json:556](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:556>); [content/families/tesfaye.json:906](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:906>); [content/houses/mirage.json:1229](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:1229>); [content/houses/mirage.json:1246](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:1246>); [content/story/catalog-apps.json:1277](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1277>); [../CI-Marketplace/apps/home-assistant/config.json:18](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/config.json:18>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:27](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:27>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2293](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:2293>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:1050](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:1050>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/14-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/14-desktop.jpg>)

### tesfaye-05 · P3 · author notes[0]; kitchen surface and salon/loft geography

Confirmed annotation drift, not a missing scene: the note says there is no breakfast bar, yet the hero specification and plan explicitly use a breakfast-bar and the captures show its white top and stools. The same note places the loft daybed beside the salon media seat; the Reading Loft/daybed is on l4, while the salon/piano is on l2. Public “kitchen counter” wording can remain a general surface description.

**Recommendation:** Correct the author note to the rendered kitchen breakfast bar, the separate round kitchen table, the salon sofa/piano and the upstairs loft daybed. Keep the current Core placement, house, chapters, anchors and camera values. Do not relocate furniture or add a television/desk to make the annotation true.

**Evidence:** [content/families/tesfaye.json:902](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:902>); [content/houses/mirage.json:1096](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:1096>); [content/houses/mirage.json:1237](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:1237>); [content/houses/mirage.json:2775](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:2775>); [content/houses/mirage.json:2903](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:2903>); [content/houses/mirage.json:2922](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:2922>); [content/houses/mirage.json:4048](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.json:4048>); [content/houses/mirage.plan.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mirage.plan.json:1>); [content/families/tesfaye.bake.json:12](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.bake.json:12>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:78](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/frames.json:78>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/02-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/02-desktop.jpg>)

### tesfaye-06 · P2 · closing.body and existing hardware CTA

The closing asks visitors to browse the Companion Hub store and pick apps, while its only authored button says See Companion Core and opens the hardware page. This is the same destination-expectation mismatch identified elsewhere, not a broken link or a privacy/savings failure.

**Recommendation:** Keep the button label and URL. End by inviting visitors to explore Companion Core for their household; retain task-specific app links for app-store browsing.

**Evidence:** [content/families/tesfaye.json:894](</home/liam/devel/ci/CI-Virtual-Home/content/families/tesfaye.json:894>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Bruk brings the parcel upstairs | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the short delivery route and family role; do not claim a captured courier handoff. |
| 02 `ftue-unbox` | Selam unpacks the Core | Setup / family context | Selam | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the unpacking and existing Core anchor; correct the author annotation separately. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the concise power/network sequence without treating the capture as hardware testing. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the network-selection sequence and existing phone rows. |
| 05 `ftue-pick` | Hana and Dawit choose their apps | [Vikunja](https://hub.ci.computer/store/vikunja), [Gitea](https://hub.ci.computer/store/gitea) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep product selection and internet-install note; keep opt-in saved-note connection distinct from bundled availability. |
| 06 `ftue-hello` | Fennel answers the first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Hana | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use a generic helper greeting, retain Hermes and the exact channel boundary, and preserve owner/speaker IDs. |
| 07 `kitchen-gitea` | Dawit's boat rota | [Gitea](https://hub.ci.computer/store/gitea) | Dawit | host private Git repositories, pull requests and issues on your Core | The kitchen; medium view of round dining table | round dining table; caption navigation only | Keep | Keep the side-project purpose and history task, with the existing GitHub comparison. |
| 08 `kitchen-paper` | Hana finds the boiler letter | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Hana | scan and file your paperwork; it reads every page, tags it and makes it searchable | The kitchen; close view of counter run | counter run; caption navigation only | Revise | Have Hana check recognized text/tags before finding the boiler letter. Keep scanning/import offscreen and retain the existing app/comparison. |
| 09 `kitchen-errand` | Bramble fills in the slot form | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Dawit | an agent with its own browser, running in its own sandbox on your Core | The kitchen; medium view of counter run | counter run; caption navigation only | Revise | Use Dawit’s unnamed agent, preserve his review/submission and the existing internet note. Do not claim that caption controls book a boat. |
| 10 `kitchen-model` | January’s rota slips a week | [Open WebUI](https://hub.ci.computer/store/open-webui), [Gitea](https://hub.ci.computer/store/gitea) | Dawit | chat with models running on your own Core, from any browser | The kitchen; close view of round dining table | round dining table; caption navigation only | Verify | Keep the task. In later copy, identify the supplied rota calculation and Dawit checking a date before saving. Treat endpoint settings as Verify; add no automatic repo-reading or repair claim. |
| 11 `loggia-meals` | Teff flour joins the list | [HomeHub](https://hub.ci.computer/store/homehub) | Hana | keep a shared household shopping list | The loggia table; wide view of trestle table | trestle table; caption navigation only | Keep | Keep the ingredients and collaborative list action; scope Cozi comparison to this list task, with no saving or biography invented. |
| 12 `garden-herbs` | Dawit sows the balcony herbs | [Donetick](https://hub.ci.computer/store/donetick) | Dawit | assign and track household chores and recurring tasks, with NFC tag completion | Out on the balcony; medium view of planter | planter; caption navigation only | Keep | Keep the bedroom-floor balcony and recurring soil check. Do not turn checking soil into mandatory daily watering or invent a sensor. |
| 13 `living-photos` | Bruk chooses a portfolio photo | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Bruk | browse and share your photo library, with automatic tagging, without uploading it anywhere | Bruk's living salon; medium view of sofa | sofa; caption navigation only | Revise | Use local-library/label wording and retain Bruk comparing candidates and choosing. Keep the Google Photos task mapping. |
| 14 `living-scene` | A scene for Bruk's practice hour | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Dawit | control and automate your smart home from one place, locally | Bruk's living salon; wide view of room | room; caption navigation only | Revise | Keep both lamps and the practice motivation, conditional on compatible configured integrations. Do not promise a visible lamp change or add a Zigbee path. |
| 15 `living-takes` | Bruk saves a rough take | [Navidrome](https://hub.ci.computer/store/navidrome) | Bruk | stream your own music collection to any device | Bruk's living salon; medium view of upright piano | upright piano; caption navigation only | Verify | Retain the story with already-recorded takes placed in the folder Navidrome scans; let playback follow refresh. Do not describe the app or piano prop as recording/uploading a take. |
| 16 `living-crit` | Bruk writes down the critique | [Obsidian](https://hub.ci.computer/store/obsidian) | Bruk | the Obsidian note app in your browser; notes stay as local Markdown files | Bruk's living salon; close view of sofa | sofa; caption navigation only | Keep | Keep Bruk typing his tutor’s comments himself and the existing Notion task comparison. |
| 17 `den-tasks` | Who's picking up Hana's mother? | [Vikunja](https://hub.ci.computer/store/vikunja) | Hana | lists, boards and calendars for tasks, with reminders and recurring jobs | Hana's den; medium view of tuxedo sofa | tuxedo sofa; caption navigation only | Keep | Keep the pickup task, shared board and Dawit assignment. Do not infer travel/cultural biography or add a booking integration. |
| 18 `den-pad` | Bruk revises his exhibition statement | [CryptPad](https://hub.ci.computer/store/cryptpad) | Bruk | write, draw and plan together | Hana's den; wide view of room | room; caption navigation only | Keep | Keep the second opinion and shared paragraph. Do not extend the comparison to every Office feature or invent a publishing integration. |
| 19 `den-memory` | Fennel finds the regatta date | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Hana | keeps your digital life on your own disk, so your agents know your context | Hana's den; close view of tuxedo sofa | tuxedo sofa; caption navigation only | Revise | Use the agent, preserve notes Hana chose to save and her original-note check. Keep the chat-service disclosure and opt-in boundary; scope any capability wording to saved context. |
| 20 `loft-coots` | Selam tallies coots from the loft | [Grist](https://hub.ci.computer/store/grist), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Selam | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Selam's reading loft; medium view of telescope | telescope; caption navigation only | Keep | Keep Selam doing both steps. If expanded later, describe her chosen transfer/input method only when known; add no automatic live data feed or bird-recognition claim. |
| 21 `loft-lookup` | Selam's poetry homework | [BookLore](https://hub.ci.computer/store/booklore) | Selam | manage and read books, comics and PDFs, with covers and details filled in | Selam's reading loft; close view of low bookshelf | low bookshelf; caption navigation only | Keep | Keep the digital collection and Friday task; retain the metadata disclosure in later derived output. |
| 22 `loft-poem` | Translating a tricky line | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Selam | translate text and documents on your own Core | Selam's reading loft; wide view of low bookshelf | low bookshelf; caption navigation only | Keep | Keep the tricky-line task and her own version. Prefer “after the needed models are downloaded” if tightening setup wording; do not invent language biography or certified poetic accuracy. |
| 23 `outro-street` | From the kitchen to the loft | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the closing connection and existing Core CTA. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Bruk brings the parcel upstairs

`ftue-delivery` · **Keep**

**Current caption:** Bruk collects the Companion Core at the front door. He carries the parcel up the stairs to the kitchen counter.

| Check | Assessment |
| --- | --- |
| Character | Bruk, nineteen, can carry the shared device upstairs. |
| App | Delivery/setup rather than an app operation. |
| Scene | The contact sheets show the stairs; entry is l1 and the Core is on l2. |
| Issue | No contradiction in carrying the parcel upstairs. People/parcel animation are not expected. |
| Recommendation | Keep the short delivery route and family role; do not claim a captured courier handoff. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/01-mobile.jpg>) |

### 02 · Selam unpacks the Core

`ftue-unbox` · **Keep**

**Current caption:** Selam lifts the Companion Core out of its carton. Bruk lays out the power cable, the quick-start guide and the recovery USB drive.

| Check | Assessment |
| --- | --- |
| Character | Selam and Bruk sharing the unpacking is plausible. |
| App | The package inventory is authored product setup, not an app claim. |
| Scene | Full 02-desktop shows the Core and white-topped bar with stools. |
| Issue | No stop-level contradiction. The claim that no bar exists belongs to the stale author note. |
| Recommendation | Keep the unpacking and existing Core anchor; correct the author annotation separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** The cable goes in, Hana presses the button, and the Core wakes. It opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | A parent pressing the button during setup is ordinary household participation. |
| App | The wake/network sequence follows the authored setup story. |
| Scene | Both sheets show the powered Core and cord at the bar. |
| Issue | A still does not verify a real Wi-Fi network; no editorial contradiction. |
| Recommendation | Keep the concise power/network sequence without treating the capture as hardware testing. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** In her phone's Wi-Fi settings, Hana joins the Core's own network, then picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Hana selecting a home network on her phone is reasonable. |
| App | The source phone rows retain join, choose home network and password steps in order. |
| Scene | The Core is visible, with a stylized settings list rather than a real phone screen. |
| Issue | No editorial contradiction or exposed secret. |
| Recommendation | Keep the network-selection sequence and existing phone rows. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/04-mobile.jpg>) |

### 05 · Hana and Dawit choose their apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Hana picks Hermes and Dawit chooses OpenClaw. Companion Memory comes with them. The family adds Vikunja and Gitea.

| Check | Assessment |
| --- | --- |
| Character | Hana and Dawit choose tools appropriate to household tasks and personal code. |
| App | Hermes/OpenClaw product names are legitimate; Memory can be supplied alongside tools without connecting every source automatically. |
| Scene | The bar/Core context and Hub choice list fit setup. |
| Issue | No personal helper names occur in this beat. “Comes with them” is not proof that imports or accounts are connected. |
| Recommendation | Keep product selection and internet-install note; keep opt-in saved-note connection distinct from bundled availability. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/05-mobile.jpg>) |

### 06 · Fennel answers the first message

`ftue-hello` · **Revise**

**Current caption:** At the counter, Hana sends her first message to the agent she named Fennel. It runs on the Core beside her.

**Agent dialogue (current source):** Hello, Hana. I am Fennel. Where shall we begin?

| Check | Assessment |
| --- | --- |
| Character | A greeting from Hana introduces her agent before later household lookup. |
| App | Local Hermes runtime and an external chosen chat channel can coexist; the source correctly carries the channel note. |
| Scene | Both sheets show the Core/bar and a named-helper caption, not a live chat session. |
| Issue | Personal helper identity remains in title/body/dialogue. |
| Recommendation | Use a generic helper greeting, retain Hermes and the exact channel boundary, and preserve owner/speaker IDs. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/06-mobile.jpg>) |

### 07 · Dawit's boat rota

`kitchen-gitea` · **Keep**

**Current caption:** At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core.

| Check | Assessment |
| --- | --- |
| Character | The lake-club rota fits Dawit’s systems background and is explicitly personal code. |
| App | Gitea provides repository/history features; no Actions runner, GitHub sync or cloud migration is promised. |
| Scene | Both sheets show the round kitchen table; no code screen is required to establish that setting. |
| Issue | No editorial contradiction. A Git host stores the script; the tour does not run or schedule it. |
| Recommendation | Keep the side-project purpose and history task, with the existing GitHub comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/07-mobile.jpg>) |

### 08 · Hana finds the boiler letter

`kitchen-paper` · **Revise**

**Current caption:** Hana scans the boiler letter and a school trip form into Paperless-ngx. It reads and tags the pages. Now she can search for ‘boiler’.

| Check | Assessment |
| --- | --- |
| Character | Boiler correspondence and a school form are sensible household records for Hana, without invoking hospital data. |
| App | Paperless-ngx OCR/search fits; tag matching needs configuration and checking. |
| Scene | Full 08-desktop shows a counter and microwave, not a scanner or OCR result. |
| Issue | The text assures reading/tagging every scan without a human check or configured matching boundary. |
| Recommendation | Have Hana check recognized text/tags before finding the boiler letter. Keep scanning/import offscreen and retain the existing app/comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/08-mobile.jpg>) |

### 09 · Bramble fills in the slot form

`kitchen-errand` · **Revise**

**Current caption:** In its own browser, Bramble opens the lake club's booking page and fills in Saturday's boat slot. Dawit reads every field and sends the form himself.

**Agent dialogue (current source):** The form is filled in. Please read each field before you send it.

| Check | Assessment |
| --- | --- |
| Character | Dawit reviewing each field and submitting his own club booking is a good approval boundary. |
| App | Browser form filling is a configured possibility; site compatibility/login remain unverified. |
| Scene | Counter context is visible; no booking form or successful submission is shown. |
| Issue | The helper has a personal name. The website/internet caveat is present in both source and supplied cut 06. |
| Recommendation | Use Dawit’s unnamed agent, preserve his review/submission and the existing internet note. Do not claim that caption controls book a boat. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/09-mobile.jpg>) |

### 10 · January’s rota slips a week

`kitchen-model` · **Verify**

**Current caption:** The boat rota is out by a week. Dawit asks the Core's model for help through Open WebUI. He saves his fix in Gitea.

| Check | Assessment |
| --- | --- |
| Character | Dawit asks for help with his own date calculation and saves his own fix; the agent does not deploy anything. |
| App | Open WebUI local inference and Gitea storage are declared separately. Actual endpoint/model selection and a tested fix remain unverified. |
| Scene | The round kitchen table appears again; there is no visible code/model response. |
| Issue | No automatic integration is claimed. The prompt input and correctness check are unstated, and “no cloud key” is an author premise. |
| Recommendation | Keep the task. In later copy, identify the supplied rota calculation and Dawit checking a date before saving. Treat endpoint settings as Verify; add no automatic repo-reading or repair claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/10-mobile.jpg>) |

### 11 · Teff flour joins the list

`loggia-meals` · **Keep**

**Current caption:** At the long loggia table on Saturday morning, Hana plans the week’s dinners. Dawit adds teff flour and lentils to their shared HomeHub list on the Core.

| Check | Assessment |
| --- | --- |
| Character | Hana planning and Dawit adding ingredients share domestic work. Existing food items need no cultural explanation. |
| App | HomeHub’s shared shopping list fits; the text does not need the app to generate a complete meal plan. |
| Scene | The long trestle/loggia table and outdoor dining setting appear in both sheets. |
| Issue | No editorial contradiction. Planning dinners while adding ingredients is a sensible related activity. |
| Recommendation | Keep the ingredients and collaborative list action; scope Cozi comparison to this list task, with no saving or biography invented. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/11-mobile.jpg>) |

### 12 · Dawit sows the balcony herbs

`garden-herbs` · **Keep**

**Current caption:** On the balcony off the primary bedroom, Dawit sows herbs in the planter. He sets a recurring job in Donetick to check the soil every morning.

| Check | Assessment |
| --- | --- |
| Character | Sowing herbs and checking soil are plausible hobbies for Dawit. |
| App | Donetick can track recurring checks; no soil sensor, automatic watering or NFC event is being used. |
| Scene | Full 12-desktop/mobile clearly show the balcony planter; house/bake place it at bedroom-floor height. |
| Issue | No missing planter. A static planted container neither proves species/sowing nor contradicts a narrated gardening task. |
| Recommendation | Keep the bedroom-floor balcony and recurring soil check. Do not turn checking soil into mandatory daily watering or invent a sensor. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/12-mobile.jpg>) |

### 13 · Bruk chooses a portfolio photo

`living-photos` · **Revise**

**Current caption:** Bruk chose PhotoPrism over Google Photos for his portfolio. It tags the originals on his Core. From the sofa, he compares his favourites.

| Check | Assessment |
| --- | --- |
| Character | Portfolio comparison fits Bruk’s photography studies. |
| App | Local photo browsing/classification fits; the inherited zero-upload capability is too broad. |
| Scene | Full 13-desktop shows the sofa, lamps and abstract wall art, not his digital portfolio. |
| Issue | Distinguish library labels from original-file tagging and the source capability from the exact short narration. |
| Recommendation | Use local-library/label wording and retain Bruk comparing candidates and choosing. Keep the Google Photos task mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/13-mobile.jpg>) |

### 14 · A scene for Bruk's practice hour

`living-scene` · **Revise**

**Current caption:** Before Bruk's practice, Dawit saves the pendant lamp and the floor lamp as one scene in Home Assistant. Home Assistant runs on the Core and needs no cloud account.

| Check | Assessment |
| --- | --- |
| Character | Dawit helping Bruk prepare for piano practice fits the loving family story. |
| App | Saving states for compatible integrated lamps is supported; actual device entities and cloud requirements remain Verify. |
| Scene | Full 14-desktop shows the salon/piano and pendant context; the sofa view also establishes a floor lamp. |
| Issue | Drawn lamps are not verified network entities; the no-cloud wording reaches beyond the evidenced device configuration. |
| Recommendation | Keep both lamps and the practice motivation, conditional on compatible configured integrations. Do not promise a visible lamp change or add a Zigbee path. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/14-mobile.jpg>) |

### 15 · Bruk saves a rough take

`living-takes` · **Verify**

**Current caption:** After Thursday's practice at the upright piano, Bruk saves the takes to the music folder, and Navidrome lists them. Hana plays one back from the kitchen.

| Check | Assessment |
| --- | --- |
| Character | Piano practice and Hana listening are established interests and a warm family payoff. |
| App | Navidrome streams existing audio from a scanned folder. Its inspected /music mount is read-only and the file path/refresh must be configured. |
| Scene | Full 15-desktop clearly shows the upright piano; it is not a microphone, recorder or playback interface. |
| Issue | The caption assigns saving to Bruk, not Navidrome, which is sound. Actual recorded files, scanned folder and kitchen player are unverified. |
| Recommendation | Retain the story with already-recorded takes placed in the folder Navidrome scans; let playback follow refresh. Do not describe the app or piano prop as recording/uploading a take. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/15-mobile.jpg>) |

### 16 · Bruk writes down the critique

`living-crit` · **Keep**

**Current caption:** After critique day, Bruk types his tutor's comments on the portfolio into Obsidian. It runs in a browser session, and the notes are Markdown files on the Core.

| Check | Assessment |
| --- | --- |
| Character | Tutor feedback on his portfolio is specific to Bruk’s photography studies. |
| App | The packaged Obsidian browser session/Markdown storage matches the catalog; no paid Sync claim is needed. |
| Scene | The sofa appears in both formats. No physical photograph or note-editing screen is presented. |
| Issue | No editorial contradiction. This naturally precedes asking Hana about his statement without requiring a new event. |
| Recommendation | Keep Bruk typing his tutor’s comments himself and the existing Notion task comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/16-mobile.jpg>) |

### 17 · Who's picking up Hana's mother?

`den-tasks` · **Keep**

**Current caption:** Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board.

| Check | Assessment |
| --- | --- |
| Character | Organizing an airport pickup for Hana’s mother is a concrete shared family task. |
| App | A shared Vikunja project with task assignment fits; user/project permissions remain ordinary setup, not a demonstrated transaction. |
| Scene | Both sheets show the green den sofa and low table named by the caption. |
| Issue | No editorial contradiction or need to invent the flight’s origin/date. |
| Recommendation | Keep the pickup task, shared board and Dawit assignment. Do not infer travel/cultural biography or add a booking integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/17-mobile.jpg>) |

### 18 · Bruk revises his exhibition statement

`den-pad` · **Keep**

**Current caption:** Bruk wants a second opinion on his exhibition statement. He and Hana edit the same paragraph together in CryptPad on the Core.

| Check | Assessment |
| --- | --- |
| Character | Bruk seeks Hana’s opinion on his own exhibition statement; their collaboration has a clear purpose. |
| App | CryptPad collaborative text editing fits the one-paragraph task and existing Microsoft Office mapping. |
| Scene | The den seating/room is visible, with no claim that a physical prop is the document. |
| Issue | No editorial contradiction; an exhibition statement is plausible student work without inventing a professional exhibition career. |
| Recommendation | Keep the second opinion and shared paragraph. Do not extend the comparison to every Office feature or invent a publishing integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/18-mobile.jpg>) |

### 19 · Fennel finds the regatta date

`den-memory` · **Revise**

**Current caption:** Hana cannot recall the regatta date, so she asks Fennel. Fennel finds it in notes Hana saved to Companion Memory on the Core. Hana reads the note herself.

**Agent dialogue (current source):** Here is the regatta date. Please check the note.

| Check | Assessment |
| --- | --- |
| Character | Hana asks about an existing club date, then checks her saved source note herself. |
| App | Companion Memory can supply selected stored context; imports/agent connection/channel/model settings remain unverified. |
| Scene | Full 19-desktop shows the den sofa and generic helper label above the named caption. |
| Issue | Remaining personal helper identity. The broad capability should stay tied to chosen notes, not assumed access to everything. |
| Recommendation | Use the agent, preserve notes Hana chose to save and her original-note check. Keep the chat-service disclosure and opt-in boundary; scope any capability wording to saved context. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/19-mobile.jpg>) |

### 20 · Selam tallies coots from the loft

`loft-coots` · **Keep**

**Current caption:** On a holiday morning, Selam trains the telescope on the pond. She records the coot count in Grist, then plots the week’s totals in a JupyterLab notebook.

| Check | Assessment |
| --- | --- |
| Character | Observation, tallying and plotting suit Selam’s learning interests at fifteen. |
| App | Grist records and JupyterLab plotting are sensible separate actions; the notebook is explicitly declared in with. |
| Scene | Full 20-desktop shows the actual telescope, daybed and loft windows. No bird count, chart or optical view is displayed. |
| Issue | No implied automatic Grist-to-JupyterLab integration is necessary. Species/counts and the precise pond sightline are not certified by the prop. |
| Recommendation | Keep Selam doing both steps. If expanded later, describe her chosen transfer/input method only when known; add no automatic live data feed or bird-recognition claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/20-mobile.jpg>) |

### 21 · Selam's poetry homework

`loft-lookup` · **Keep**

**Current caption:** At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday.

| Check | Assessment |
| --- | --- |
| Character | A Spanish poem needed for Friday is a specific school reading task. |
| App | BookLore’s ebook/PDF/comic library fits a supplied poetry collection; no Kindle purchase/DRM import is promised. |
| Scene | Full 21-mobile and both sheets show the low bookshelf on the loft level. The colored books are context rather than an operating reader. |
| Issue | No editorial contradiction. The external cover/details note is in the source and cut 04 part. |
| Recommendation | Keep the digital collection and Friday task; retain the metadata disclosure in later derived output. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/21-mobile.jpg>) |

### 22 · Translating a tricky line

`loft-poem` · **Keep**

**Current caption:** Selam tries a tricky line in LibreTranslate before writing her own version. The Core translates it using language models she downloaded once.

| Check | Assessment |
| --- | --- |
| Character | Selam compares a machine draft with her own writing, preserving student judgment. |
| App | Self-hosted LibreTranslate with downloaded language support fits; the inspected package supports Spanish among its configured defaults. |
| Scene | The other low shelf/loft reading area is visible; no translation result is shown. |
| Issue | No editorial contradiction. Downloading models once for use is not a promise that they never need updates or that this install was tested. |
| Recommendation | Keep the tricky-line task and her own version. Prefer “after the needed models are downloaded” if tightening setup wording; do not invent language biography or certified poetic accuracy. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/22-mobile.jpg>) |

### 23 · From the kitchen to the loft

`outro-street` · **Keep**

**Current caption:** The Companion Core in the kitchen holds the boat rota, Bruk's photos and the poetry collection Selam reads upstairs.

| Check | Assessment |
| --- | --- |
| Character | The rota, Bruk’s work and Selam’s reading represent the family’s separate uses. |
| App | A shared storage/hosting summary is consistent with the named local apps, without claiming automatic integration. |
| Scene | Both contact sheets show the exterior and house/loft context. |
| Issue | No editorial contradiction. The Core is genuinely specified on the kitchen/main floor. |
| Recommendation | Keep the closing connection and existing Core CTA. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/23-mobile.jpg>) |

## Closing review

**Current closing:** Your tasks, photos, code and questions can live on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The household recap is coherent, but the request to browse the Hub store does not match the Core product-page button.

**Recommendation:** Keep the existing Core CTA and change the closing invitation to exploring the hardware for the household. Keep app browsing in the existing app links; add no savings or blanket privacy claims.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Dawit's boat rota

`tesfaye-scene-01-kitchen-gitea` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-gitea | At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core. | Gitea, alternative to GitHub | — |

**Issue:** Dawit’s personal boat-rota script and repository history fit his role and the round table. The single part matches the source, with Gitea/GitHub chips and no added operation note.

**Recommendation:** Keep the existing hook, task comparison and scripted-scene end card. Do not infer that Gitea executes the rota or automatically imports GitHub.

### 02 · Bruk chooses a portfolio photo

`tesfaye-scene-02-living-photos` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-photos | Bruk chose PhotoPrism over Google Photos for his portfolio. It tags the originals on his Core. From the sofa, he compares his favourites. | PhotoPrism, alternative to Google Photos | — |

**Issue:** The exact part uses “tags the originals”; it does not repeat the hidden “without uploading anywhere” capability. Bruk’s choice and sofa setting fit; no library image is demonstrated.

**Recommendation:** Clarify labels in the local library and preserve his human comparison/choice. Keep the mapped chips/end disclosure and scope the source capability separately.

### 03 · Who's picking up Hana's mother?

`tesfaye-scene-03-den-tasks` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| den-tasks | Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board. | Vikunja, alternative to Todoist | — |

**Issue:** The pickup task is specific, warm and supported by Vikunja’s household task use. No destination, flight integration or real assignment is demonstrated.

**Recommendation:** Keep the hook, shared board, Dawit assignment and Todoist task comparison, with the supplied end disclosure.

### 04 · Selam's poetry homework

`tesfaye-scene-04-loft-lookup` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loft-lookup | At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday. | BookLore, alternative to Kindle | BookLore fetches covers and details from outside. |

**Issue:** The single part fits Selam and the low shelf. Its part.note explicitly contains the external covers/details disclosure; the older omission is not present in this snapshot.

**Recommendation:** Keep the poem/Friday thread, BookLore/Kindle task chips, per-part note and download end card. Add no automatic Kindle-library import claim.

### 05 · Hana finds the boiler letter

`tesfaye-scene-05-kitchen-paper` · 16.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-paper | Hana scans the boiler letter and a school trip form into Paperless-ngx. It reads and tags the pages. Now she can search for ‘boiler’. | Paperless-ngx, alternative to Google Drive | — |

**Issue:** The part repeats assured reading/tagging of the boiler letter and school form; the captured counter supplies no OCR/tag proof.

**Recommendation:** Keep the records and search motivation, add Hana checking text/tags, and avoid guaranteed automatic matching before setup. Retain the existing app/service chips and end card.

### 06 · Bramble fills in the slot form

`tesfaye-scene-06-kitchen-errand` · 17.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-errand | In its own browser, Bramble opens the lake club's booking page and fills in Saturday's boat slot. Dawit reads every field and sends the form himself. | OpenClaw WebCLI | OpenClaw reaches websites over your home internet. |

**Issue:** The hook and part still name the helper. The part.note correctly says OpenClaw reaches websites over the home internet, and Dawit reviews/sends the form himself.

**Recommendation:** Use a generic agent identity, retain the website note and human submission. Preserve real OpenClaw/Hermes attribution and the supplied end card; do not claim the tour books a slot.

### 07 · January’s rota slips a week

`tesfaye-scene-07-kitchen-model` · 16.27 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-model | The boat rota is out by a week. Dawit asks the Core's model for help through Open WebUI. He saves his fix in Gitea. | Open WebUI, alternative to ChatGPT | — |

**Issue:** The part has Dawit saving his own fix and declares Open WebUI plus Gitea. Actual model endpoint, supplied code/date context and correctness are unverified, not a product failure.

**Recommendation:** Retain the mapped ChatGPT task comparison and human ownership. If revising later, name the supplied calculation and date check before saving; do not imply automatic repo access.

### 08 · Teff flour joins the list

`tesfaye-scene-08-loggia-meals` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loggia-meals | At the long loggia table on Saturday morning, Hana plans the week’s dinners. Dawit adds teff flour and lentils to their shared HomeHub list on the Core. | HomeHub, alternative to Cozi | — |

**Issue:** The loggia, shared shopping list and existing ingredients fit. This does not require a meal-generation feature or cultural explanation.

**Recommendation:** Keep the collaboration, HomeHub/Cozi task chips and end card. Do not invent a saving or a biography from the food items.

### 09 · Dawit sows the balcony herbs

`tesfaye-scene-09-garden-herbs` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-herbs | On the balcony off the primary bedroom, Dawit sows herbs in the planter. He sets a recurring job in Donetick to check the soil every morning. | Donetick, alternative to Tody | — |

**Issue:** The balcony planter is visible in both inspected full frames. Donetick tracks a recurring soil check, not a sensor or an animated sowing action.

**Recommendation:** Keep the existing planter location, human check, task comparison and end card; add no automatic watering or species-identification claim.

### 10 · A scene for Bruk's practice hour

`tesfaye-scene-10-living-scene` · 18.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-scene | Before Bruk's practice, Dawit saves the pendant lamp and the floor lamp as one scene in Home Assistant. Home Assistant runs on the Core and needs no cloud account. | Home Assistant, alternative to Google Home | — |

**Issue:** The exact part repeats the scene/no-cloud-account wording while no compatible lamp integration has been evidenced. The visible props support the practice setting but not a working smart-home scene.

**Recommendation:** Make the two-lamp scene conditional on compatible configured entities/local integration. Keep the Home Assistant/Google Home mapping and end disclosure; do not claim a demonstrated switch.

## Character ads

### Hana · tesfaye-hana

**Current hook:** Who's picking up Hana's mother?

**Current captions:** Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board.

**Keep:** The single den-tasks caption fits Hana’s family planning and does not inherit named-helper text. No actual task assignment or flight data is shown.

**Recommendation:** Keep the pickup hook/caption, Vikunja task mapping and disclosures. No new travel facts or hospital work are needed.

### Dawit · tesfaye-dawit

**Current hook:** Dawit's boat rota

**Current captions:** At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core.

**Keep:** The single kitchen-gitea caption fits the systems engineer’s explicitly personal club script. It does not claim a CI run or automatic synchronization.

**Recommendation:** Keep the round-table/history vignette and existing GitHub comparison; do not portray the caption as executing the rota.

### Selam · tesfaye-selam

**Current hook:** Selam's poetry homework

**Current captions:** At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday.

**Keep:** The single poetry caption fits her age and school interests. This ad manifest is not evidence of a rendered reader or of disclosure placement in a master.

**Recommendation:** Keep the poem/Friday/BookLore task and ensure the existing external-metadata note is retained wherever this beat is rendered. Do not infer a Kindle purchase migration.

### Bruk · tesfaye-bruk

**Current hook:** Bruk chooses a portfolio photo

**Current captions:** Bruk chose PhotoPrism over Google Photos for his portfolio. It tags the originals on his Core. From the sofa, he compares his favourites.

**Revise:** The portfolio caption repeats the less precise original-tagging wording. His photographic choice is appropriate; the abstract wall pictures are not demonstrated portfolio outputs.

**Recommendation:** Use the same local-library/labels and human-choice wording as the tour and cut 02. Preserve PhotoPrism/Google Photos mapping, actual product names and disclosures.

## Short-film selection

**Revise:** The eight-part selection is ftue-delivery, ftue-plug-in, ftue-hello, kitchen-gitea, living-photos, den-tasks, loft-lookup and outro-street. It introduces every family member and has a coherent shared-Core payoff. The greeting inherits the named-agent issue; the portfolio line needs the library-label wording. Home Assistant, Paperless and the form errand are not selected film beats. The baked 102.835-second selection uses estimated timing and null voiceSha, not a verified recorded master.

**Recommendation:** Keep the existing selected beats and order. Apply the neutral greeting and portfolio wording consistently to source/captions when authorized. Retain the Hermes chat-service and BookLore metadata boundaries where their beats are used. Do not add a piano performance, actual application screen or independently voiced episode claim; audiovisual/timing review follows any later regeneration.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Bruk collects the Companion Core at the front door. He carries the parcel up the stairs to the kitchen counter. |
| ftue-plug-in | The cable goes in, Hana presses the button, and the Core wakes. It opens its own Wi-Fi network. |
| ftue-hello | At the counter, Hana sends her first message to the agent she named Fennel. It runs on the Core beside her. |
| kitchen-gitea | At the round table, Dawit works on the lake club's boat rota. Gitea keeps the script and its history on the Core. |
| living-photos | Bruk chose PhotoPrism over Google Photos for his portfolio. It tags the originals on his Core. From the sofa, he compares his favourites. |
| den-tasks | Hana's mother is flying in. From the den sofa, Hana assigns the airport pickup to Dawit on the family's shared Vikunja board. |
| loft-lookup | At the low bookshelf, Selam opens the family's poetry collection in BookLore. She turns to the Spanish poem she needs for Friday. |
| outro-street | The Companion Core in the kitchen holds the boat rota, Bruk's photos and the poetry collection Selam reads upstairs. |

## Recommended next update

- Remove both agent names/personality fields and all source identity references, including dialogue and notes. Carry the same words into affected derived cut 06 and the selected greeting without changing IDs or operational metadata (tesfaye-01).
- Make Hana’s scan-search task include her checking recognized text/tags; scope automatic matching to configured behavior rather than guaranteed AI results. Preserve Paperless-ngx and its existing comparison (tesfaye-02).
- Narrow the PhotoPrism capability to local-library storage/browsing/labels and retain Bruk’s human portfolio choice. Distinguish the hidden broad capability from actual short narration; propagate only the appropriate caption change (tesfaye-03).
- Make the practice-hour light scene conditional on configured compatible lamp entities/local integrations; retain both lamps and avoid claims about a hardware path this package does not establish (tesfaye-04).
- Correct breakfast-bar and loft-daybed annotations against the actual house/plan and captures (tesfaye-05).
- For the rota example, keep local-model use as the intended configuration, supply the relevant date-calculation context and let Dawit check a result before committing his own fix. Provider/endpoints remain Verify; do not invent automatic Gitea access or repair.
- Keep Navidrome as playback of already-recorded takes placed in its scanned music folder. Treat the folder path, refresh, playback client and capture of the original take as unverified setup, not recording/upload features of Navidrome.
- Keep the room walk as moments from family life, with the existing Thursday/Friday/Saturday/holiday examples distinct. Retain the supplied notes, club/personal-code boundary, school interests, ingredients and loving collaboration; add no cultural biography or new family facts.
- When a later copy pass is authorized, update authored text first and let the owning workflow regenerate cuts, ads, film plans and timing. Preserve all apps, comparisons, cast, rooms, props, controls, camera paths and CTA. No source edit or media render is part of this audit.
- Align the closing invitation with the existing See Companion Core hardware button, preserving its label and URL.

## Product evidence

- [Paperless-ngx basic usage and matching](https://docs.paperless-ngx.com/usage/): OCR creates searchable text; document tags/types can be matched using configured rules or learned classification. This supports the household archive, not guaranteed correct tagging on an unconfigured new scan. No scanner, OCR result or matching setup was tested.

- [PhotoPrism FAQ: external services and labels](https://docs.photoprism.app/user-guide/faq/): PhotoPrism distinguishes classification labels from search keywords, and documents external reverse-geocoding/map services. A locally hosted library does not establish zero transfers or disabled external features. This does not prove that any family photo was transmitted or classified here.

- [Home Assistant scenes](https://www.home-assistant.io/docs/scene/): Scenes save and apply desired states of configured devices/entities. Visible lamps must first have compatible integrations; a drawn lamp is not an integrated entity. The page does not certify these lamps, their local-control path or their vendor-account requirements.

- [Navidrome upstream README](https://github.com/navidrome/navidrome): A personal-library server streams music through browser/mobile clients and monitors its library for new files. It supports playing existing recorded takes, not recording the piano. The configured folder and family playback were not tested.

- [Open WebUI network and outbound configuration](https://docs.openwebui.com/getting-started/advanced-topics/hardening/): Self-hosting/offline mode is distinct from the configured model, tool, search and storage connections. Local model use is possible; actual endpoints/settings determine outbound access. The package’s local-inference wiring is not evidence of this household’s selected endpoint or a successful code fix.

- [LibreTranslate installation and language models](https://docs.libretranslate.com/guides/installation/): Self-hosted translation uses installed language support, with model selection/download and later updates. This supports a machine draft after the needed models are available; it does not establish this installation’s readiness or certify a literary translation.

- [HomeHub upstream household features](https://github.com/surajverma/homehub): A collaborative shopping list and household planning tools fit the loggia task. This supports adding ingredients to a shared list, not a complete Cozi migration, a paid-service saving or a demonstrated synchronization event.

## Limits

- Phase two writes only reference/story/family-audit-batch-03-2026-12-18/tesfaye.json. Tesfaye source/bake/house/plan, ads, snapshot, screenshots, shared findings and manifests were read without edits. The completed Brennan phase-one files remain frozen for parent integration; no phase-two action edits them.
- The authored Tesfaye file has a cast roster and family.story but no separate member.profile, family.home, family.day or beat.detail fields. Their absence was checked, not treated as missing required copy or filled with invented facts. All six author notes, dialogue and closing were read.
- Both complete desktop/mobile contact sheets were visually inspected, covering every stop. Ten full frames were inspected: 02-desktop, 08-desktop, 12-desktop, 12-mobile, 13-desktop, 14-desktop, 15-desktop, 19-desktop, 20-desktop and 21-mobile. Files are under /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/tesfaye/; contact sheets are under /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/.
- The supplied frame index records 23 stops on each of two viewports: 1280×720 and 390×844. Its 46 base-frame records report zero horizontal overflow, zero measured target overlap, no More controls and zero demo pins. These are supplied measurements, not an independent geometry/transition/all-viewport certification or an editorial Keep vote.
- No rendered humans are expected. Narrated people, offscreen scanning/file use and family cooperation are not missing-prop faults. The visible bar, tables, planter, piano, telescope and shelves are room context; no photo-processing, code execution, translation, light control, document search, submitted booking or recorded piano performance was operated or observed.
- The report uses script-snapshot.json houses["tesfaye"] with its real per-part note/chips. All ten variants have one part matching the source popup body; estimated durations range from 15.467 to 18.267 seconds. Cut 04 contains the BookLore external-metadata note; cut 06 contains the OpenClaw website/internet note. These are derived plans, not ten independent voiced 18-second UnCloud masters.
- All four current character ads were reviewed from content/story/ads.json. Their ready status is a planning status, not a verified render. Batch 03 existing-media.json is empty, so this audit contains no inspection of existing local masters or audio. The eight-part film selection is 102.835 seconds within a 351.769-second estimated tour.
- Primary documentation checks are targeted to actual disputed/niche points. The catalog, app-media provenance and selected sibling configs/compose files were also read. Catalog snapshots and the current CI-Marketplace working tree differ in version/pinning context; some inspected compose files are modified locally. They establish package possibilities, not the version/settings deployed for this household.
- Home Assistant’s package describes no direct USB/Bluetooth/D-Bus access and includes a Matter service; no lamp was paired. Navidrome’s inspected compose uses a read-only /music mount and a configurable scan schedule; it does not identify where Bruk actually saved files. Open WebUI supports local and OpenAI-compatible endpoint settings; a compatible endpoint is not necessarily a cloud service. No live provider, camera, device, folder, authentication or integration setting was changed or tested.
- The author note’s “No cloud key anywhere” is a stated scenario assumption, not configuration proof or a zero-network promise. Hermes messages use the chosen chat service, OpenClaw’s club form uses the home internet, BookLore fetches metadata externally, and imports into Companion Memory are opt-in. Saved-note selection and human review in den-memory are explicit; no unrestricted access to Hana’s whole digital life is inferred.
- Selected app-media entries include a Companion Memory sample-data gallery and QA welcome screenshots for Grist and Home Assistant. PhotoPrism, Navidrome, Gitea, Paperless-ngx and the other relevant entries mostly provide logos without shots. Sample/listing/QA images are not recordings of these family tasks.
- Eight ancillary directory examples assigned to this family were read: Am I Exposed, Cross-Seed, File Browser, Joplin, Mindustry, Passky Server, SafeOS and Sure. They are optional examples, not extra tour operations or evidence that this family owns a pet, runs additional clubs or has a particular financial history. No new third-party service comparison is recommended.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/tesfaye-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/tesfaye-mobile.jpg>)
