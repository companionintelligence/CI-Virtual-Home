> Historical audit: see the [Batch 05 copy update](../family-copy-update-batch-05-2026-12-18/watanabe.md). Images below preserve the pre-update state; the current Desktop Batch 05 folder contains revised copy.

# Watanabe · Riverbend Drive · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 24 authored stops, five cast records, three agent jobs/limits, all capabilities, dialogue, author notes and closing, ten exact derived scene scripts, four character-ad plans and the eight-beat film selection. The affectionate three-generation story fits the stated roles: Yoshiko cooks, retired surveyor Haruo keeps music and photographs, developer Emi writes the quiz with nine-year-old Kenji, and adults care for baby Sora. Both contact sheets and selected full frames were inspected independently of automation labels. Main recommendations remove agent personas, scope concrete device/storage/access assumptions, correct a hidden fireplace note and align the closing with its Core button. The river behind the house is explicitly modeled in the lot context; the visible pond is a separate feature, not a contradiction.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Riverbend Drive |
| Family / source variant | Watanabe · watanabe |
| Estimated construction comparison | $760,000; approximately 435 m² / 4,685 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Three generations, one Companion Core and a river behind the house. |
| Current family introduction | Yoshiko cooks for the whole house, and Haruo, a retired surveyor, keeps his record collection and his photographs. Their daughter Emi writes software upstairs, nine-year-old Kenji studies down the hall, and baby Sora sleeps in the nursery. One Companion Core sits on a credenza in the Family Room. |
| Source | [content/families/watanabe.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json) |
| Camera lock | [content/families/watanabe.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=riverbend&family=watanabe) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Yoshiko | 67 / grandparent | cooks for the whole house | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Haruo | 70 / grandparent | retired surveyor, keeps a record collection | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Emi | 38 / parent | backend developer, works from home | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Kenji | 9 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Sora | 0 / baby | — | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The river word, water-wheel sketch, shared quiz and earlier sound recordings form a coherent learning thread. Haruo contributes relevant surveying experience and Emi contributes programming skills without an inferred cultural biography.
- Yoshiko supplies remembered recipe steps, Haruo supplies date/lighting notes and Emi supplies an error. Each adult checks the draft and saves or files it personally; no agent is said to discover private material or publish independently.
- Haruo already owns a digital music copy, so the Navidrome example need not imply vinyl digitization, scratch repair or Spotify catalogue access. BookStack explicitly receives typed notes rather than automatically reading a field book.
- The nursery caption clearly makes Emi add nappies and Yoshiko read the list. Sora's contextual badge does not say that the baby operates Jotty; no invented child-access rule or attribution change is required.
- HomeHub's manual shared expense record suits the household and its real target market. Super Productivity suits Emi's planning, and Gitea version history is distinct from recovering audio files from a separately configured backup.
- The record player, low bookshelf, child desk/toy box, crib/changing table, adult writing desk/bed, kitchen range and pond/willow all have source and visual support. Offscreen people and portable screens do not require new props.
- Installation and chat-transport disclosures are authored. The exact scene-07 caption part retains its chat-service note; the Immich first-indexing note is also present. There are no invented savings or task-wide privacy guarantees to preserve.

## Findings and recommendations

### watanabe-01 · P1 · Three companion records; ftue-hello; living-caption; emi-issue; kitchen-pickles; inherited scene-07 and film greeting

Three personal agent identities/personality arrays remain, and four stops repeat their names, including a self-naming spoken greeting. Generic rendered agent badges do not remove those visible and hidden authored personas.

**Recommendation:** Remove companion name/personality fields and every digital personal-name reference in titles, bodies, dialogue and hidden prose. Use an operational agent reference or Hermes as the real software name. Preserve human names, product names, IDs, runtime/voice/memory, supplied inputs, bounded jobs and human check/save/file limits. Keep family participation and the existing interactions.

**Evidence:** [content/families/watanabe.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:28>); [content/families/watanabe.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:31>); [content/families/watanabe.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:50>); [content/families/watanabe.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:53>); [content/families/watanabe.json:72](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:72>); [content/families/watanabe.json:75](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:75>); [content/families/watanabe.json:288](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:288>); [content/families/watanabe.json:293](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:293>); [content/families/watanabe.json:447](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:447>); [content/families/watanabe.json:716](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:716>); [content/families/watanabe.json:795](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:795>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2697](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2697>)

### watanabe-02 · P2 · nursery-light capability/body/author note; scene-09

The globe lamp exists, but coming up warm at seven requires a compatible controllable bulb, an integration with that capability and a configured automation. The app itself can work without a cloud account; that statement does not establish the lamp's integration or local path. The author note partly scopes the hardware, but the standalone body is more definite.

**Recommendation:** Keep Yoshiko's morning-light purpose and the actual lamp. Scope the action to a connected compatible lamp and a configured local automation, with a short on-card note if needed. Keep pairing, color-temperature support, schedule and account dependencies under Verify; do not add a hub, radio stick, new prop or universal cloud-free guarantee.

**Evidence:** [content/families/watanabe.json:549](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:549>); [content/families/watanabe.json:565](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:565>); [content/families/watanabe.json:984](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:984>); [/home/liam/devel/ci/CI-Marketplace/apps/home-assistant/config.json:18](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/config.json:18>); [/home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:15>); [/home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:29](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:29>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2755](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2755>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:969](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:969>)

### watanabe-03 · P2 · emi-copies capability/body

Recovering the earlier quiz recordings is a sensible backup use, but the default Duplicati package exposes only configuration storage, not the original recordings or the claimed separate disk. The story assumes a successful earlier backup and accessible destination without identifying that additional setup. This is a packaging/configuration gap, not proof Duplicati cannot restore local files.

**Recommendation:** Retain Emi's restore and the separate-disk premise, qualified by a concise note that the recordings and destination disk must be accessible to the configured backup job. Scope the capability to the configured backup rather than implying files necessarily leave the Core. Keep source access, destination mapping, retained backup and restoration under Verify; no server/package change is authorized by this audit.

**Evidence:** [content/families/watanabe.json:741](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:741>); [content/families/watanabe.json:753](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:753>); [/home/liam/devel/ci/CI-Marketplace/apps/duplicati/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/config.json:14>); [/home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:10](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:10>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:1374](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:1374>)

### watanabe-04 · P2 · nursery-list; kitchen-boiler; scene-10

Jotty supports sharing, and Memos distinguishes private from shared/visible notes. Yoshiko seeing Emi's checklist and Haruo reading Yoshiko's instructions require deliberate access. Neither is a product mismatch, but the current bodies leave the shared scope implicit; they should not imply every personal note is automatically household-wide.

**Recommendation:** Call the nursery checklist shared with Yoshiko and the boiler note shared with Haruo, using ordinary family language or a concise access note. Verify the actual accounts/access separately. Preserve Sora as the baby context and Emi as the adult operator; do not change attribution, demand a baby account or publish all notes to make the example work.

**Evidence:** [content/families/watanabe.json:597](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:597>); [content/families/watanabe.json:881](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:881>); [content/families/watanabe.json:982](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:982>); [/home/liam/devel/ci/CI-Marketplace/apps/jotty/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/jotty/config.json:14>); [/home/liam/devel/ci/CI-Marketplace/apps/jotty/docker-compose.json:17](</home/liam/devel/ci/CI-Marketplace/apps/jotty/docker-compose.json:17>); [/home/liam/devel/ci/CI-Marketplace/apps/memos/config.json:13](</home/liam/devel/ci/CI-Marketplace/apps/memos/config.json:13>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2785](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2785>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:1050](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:1050>)

### watanabe-05 · P2 · kenji-bridge; scene-08; Excalidraw metadata/package boundary

The school drawing and Haruo's measurements fit. 'The board is served from the Core' can nevertheless conflate the served application with a saved server-side board. Metadata points to Excalidraw Persist, while the inspected compose runs the frontend and room service rather than the documented persistence server. Household session, save path and deployed variant are unverified.

**Recommendation:** Keep Kenji and Haruo drawing together beside the toy box. Say the Excalidraw app runs from the Core, or simply retain the drawing action, without claiming durable server storage. Verify the deployed variant and save/export behavior before asserting persistence or automatic cross-device restoration. Preserve the app, architecture caveat, scenes and controls; no new storage service is proposed.

**Evidence:** [content/families/watanabe.json:506](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:506>); [content/families/watanabe.json:529](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:529>); [content/families/watanabe.json:986](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:986>); [/home/liam/devel/ci/CI-Marketplace/apps/excalidraw/config.json:18](</home/liam/devel/ci/CI-Marketplace/apps/excalidraw/config.json:18>); [/home/liam/devel/ci/CI-Marketplace/apps/excalidraw/docker-compose.json:25](</home/liam/devel/ci/CI-Marketplace/apps/excalidraw/docker-compose.json:25>); [/home/liam/devel/ci/CI-Marketplace/apps/excalidraw/docker-compose.json:31](</home/liam/devel/ci/CI-Marketplace/apps/excalidraw/docker-compose.json:31>); [/home/liam/devel/ci/CI-Marketplace/apps/excalidraw/data/nginx/nginx.conf:15](</home/liam/devel/ci/CI-Marketplace/apps/excalidraw/data/nginx/nginx.conf:15>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2725](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:2725>)

### watanabe-06 · P2 · garden-geese and its author note

The source already identifies an independently owned IP camera, so the story does not claim that a Core contains a camera. Saved clips still require a configured compatible stream, recording enablement and retention. The lawn frame proves neither those settings nor a review session; it also does not imply automatic goose classification.

**Recommendation:** Retain Yoshiko manually reviewing the family's camera clips. Extend the concise configuration note to cover the stream and recording/retention setup, leaving actual footage and compatibility under Verify. Do not add camera props, paid detection, an automatic goose alert or a whole-property privacy claim.

**Evidence:** [content/families/watanabe.json:933](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:933>); [content/families/watanabe.json:946](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:946>); [content/families/watanabe.json:983](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:983>); [/home/liam/devel/ci/CI-Marketplace/apps/frigate/config.json:17](</home/liam/devel/ci/CI-Marketplace/apps/frigate/config.json:17>); [/home/liam/devel/ci/CI-Marketplace/apps/frigate/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/frigate/docker-compose.json:9>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:1779](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:1779>)

### watanabe-07 · P3 · Author notes[0] scene inventory; living-chapter visual evidence

The hidden author note says the house has no fireplace. The actual house and plan contain a mantel fireplace in the Family Room and a second fireplace upstairs; 08-desktop.jpg visibly shows the Family Room mantel and firebox. The audiobook body itself makes no false fireplace claim.

**Recommendation:** Correct the source-only inventory note to acknowledge the actual fireplaces or remove the false absence statement. Keep the sofa audiobook example, all geometry and cameras. Do not add a hearth action or treat this note error as failed app operation.

**Evidence:** [content/families/watanabe.json:981](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:981>); [content/houses/riverbend.json:4013](</home/liam/devel/ci/CI-Virtual-Home/content/houses/riverbend.json:4013>); [content/houses/riverbend.json:4026](</home/liam/devel/ci/CI-Virtual-Home/content/houses/riverbend.json:4026>); [content/houses/riverbend.plan.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/houses/riverbend.plan.json:1>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:564](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/frames.json:564>)

### watanabe-08 · P2 · closing.body versus closing.cta

The closing tells viewers to browse the Companion Hub store and pick apps, while the actual button says See Companion Core and opens the Core hardware page. This is a confirmed copy/destination mismatch.

**Recommendation:** Make the closing invite viewers to see how a Companion Core could fit their household, using the records/recipes/photos/code benefits already established. Preserve the exact label and URL; add no saving figure, blanket privacy claim or engine-supplied signoff.

**Evidence:** [content/families/watanabe.json:974](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:974>); [content/families/watanabe.json:976](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:976>); [content/families/watanabe.json:977](</home/liam/devel/ci/CI-Virtual-Home/content/families/watanabe.json:977>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Kenji holds the door for Haruo | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the warm setup action and destination in the Family Room. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the human names, setup contents and existing controls. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the concise cooperative action. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the order, human participation and phone structure. |
| 05 `ftue-pick` | Pick the first agent and apps | [HomeHub](https://hub.ci.computer/store/homehub), [Immich](https://hub.ci.computer/store/immich) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the selections, warm collective setup and sacred installation note. |
| 06 `ftue-hello` | Cinnamon answers the first message | [Hermes](https://hub.ci.computer/store/ci-hermes) | Yoshiko | talks to you through the messaging platform you pick, on your Core | First run; medium view of core | core; caption navigation only | Revise | Use an unnamed operational agent and a brief drafting greeting, retaining Yoshiko, Hermes, IDs and transport disclosure. |
| 07 `living-scratch` | Side two without the skip | [Navidrome](https://hub.ci.computer/store/navidrome) | Haruo | stream your own music collection to any device | The Family Room; medium view of record player | record player; caption navigation only | Keep | Keep the example and task-specific Spotify mapping. Do not add catalogue, scratch-repair or automatic record-transfer claims. |
| 08 `living-chapter` | Kenji picks up where he stopped | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Kenji | listen to your audiobooks and podcasts, and pick up where you left off | The Family Room; medium view of slipcover sofa | slipcover sofa; caption navigation only | Keep | Keep the stop's narration and path; correct the source inventory note under watanabe-07. |
| 09 `living-field` | Haruo can search old surveys | [BookStack](https://hub.ci.computer/store/bookstack) | Haruo | write a wiki or a set of manuals in books, chapters and pages, with search and history | The Family Room; close view of low bookshelf | low bookshelf; caption navigation only | Keep | Keep the manual transcription and survey-based search example. |
| 10 `living-caption` | A date for the willow picture | [Hermes](https://hub.ci.computer/store/ci-hermes) | Haruo | talks to you through the messaging platform you pick, on your Core | The Family Room; medium view of toy box | toy box; caption navigation only | Revise | Replace only the digital identity with an operational reference, preserving Haruo's correction and the chat-service note. |
| 11 `kenji-river` | Kenji tries the word “meander” | [Kokoro](https://hub.ci.computer/store/kokoro) | Kenji | turn text into natural speech on your own Core | Kenji’s room; medium view of kids desk | kids desk; caption navigation only | Keep | Keep the short sentence/listen/try sequence and no-comparison chip contract; do not add scored tutoring or automated feedback. |
| 12 `kenji-bridge` | Kenji sketches a water wheel | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Kenji | a whiteboard with a hand-drawn look; sketch ideas together | Kenji’s room; wide view of toy box | toy box; caption navigation only | Verify | Say the app is served from the Core or focus on their drawing; verify deployed save/persistence behavior without altering apps or scenes. |
| 13 `nursery-light` | Yoshiko sets the morning lamp | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Yoshiko | control and automate your smart home from one place, locally | The nursery; medium view of crib | crib; caption navigation only | Verify | Scope the configured lamp/local rule and retain hardware verification in a short note, not a tutorial or new demo. |
| 14 `nursery-list` | Emi adds nappies to the list | [Jotty](https://hub.ci.computer/store/jotty) | Sora | lightweight checklists and notes with Kanban boards and sharing | The nursery; close view of room | room; caption navigation only | Verify | Call it their shared nursery checklist and verify Yoshiko's access; preserve member/speaker metadata and adult participation. |
| 15 `emi-hours` | Emi plans around the nap | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Emi | plan your day, track time and run a Pomodoro timer | Emi’s room; wide view of room | room; caption navigation only | Keep | Keep the planning example; avoid expanding it into automatic integration or a Core-backed task archive. |
| 16 `emi-quiz` | Kenji’s river becomes a quiz | [Gitea](https://hub.ci.computer/store/gitea) | Emi | host private Git repositories, pull requests and issues on your Core | Emi’s room; medium view of headboard bed | headboard bed; caption navigation only | Keep | Keep the shared coding and version-history action in the tour, scene-03, Emi ad and film. |
| 17 `emi-issue` | Emi files the issue herself | [n8n](https://hub.ci.computer/store/n8n), [Hermes](https://hub.ci.computer/store/ci-hermes) | Emi | connect your apps with workflows | Emi’s room; close view of writing desk | writing desk; caption navigation only | Revise | Use an unnamed drafting agent; preserve the explicit supplied error, human read/file action and transport note. Keep any trigger configuration qualification concise and retain the exact chips. |
| 18 `emi-copies` | Kenji wants the first version | [Duplicati](https://hub.ci.computer/store/duplicati) | Emi | back up your files with encryption before they leave your Core | Emi’s room; wide view of room | room; caption navigation only | Verify | Retain the restore with a concise configured-source/disk note and leave actual restoration unverified. |
| 19 `kitchen-pickles` | Yoshiko writes down her mother’s pickles | [Hermes](https://hub.ci.computer/store/ci-hermes) | Yoshiko | talks to you through the messaging platform you pick, on your Core | The kitchen; close view of range | range; caption navigation only | Revise | Replace the agent name operationally and retain Yoshiko's recipe, corrections and chat disclosure; do not add a new app or appliance action. |
| 20 `kitchen-split` | This week’s market bill | [HomeHub](https://hub.ci.computer/store/homehub) | Yoshiko | a shared household hub for notes, shopping, chores and expenses, with a recipe book | The kitchen; medium view of counter run | counter run; caption navigation only | Keep | Keep the manual shared expense example and existing Cozi mapping, including scene-04, Yoshiko ad and film. |
| 21 `kitchen-boiler` | The boiler stops one cold morning | [Memos](https://hub.ci.computer/store/memos) | Yoshiko | capture quick notes and journal entries in Markdown | The kitchen; close view of fridge | fridge; caption navigation only | Verify | Identify the boiler note as deliberately shared with Haruo, keeping access verification separate and avoiding a new device integration. |
| 22 `garden-willow` | The willow through the seasons | [Immich](https://hub.ci.computer/store/immich) | Haruo | back up, search and organise your family photos and videos on your own Core | Out by the pond; wide view of flowers | flowers; caption navigation only | Keep | Keep the seasonal picture example and indexing note; if editing for flow, an explicit upload can be brief without implying a new integration. |
| 23 `garden-geese` | When did the geese return? | [Frigate](https://hub.ci.computer/store/frigate) | Yoshiko | a local video recorder with object detection for your IP cameras | Out by the pond; wide view of flowers | flowers; caption navigation only | Verify | Retain manual clip review and the independently owned camera boundary; scope recording setup in concise notes without new props. |
| 24 `outro-street` | One Core for three generations | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the recap and aerial endpoint; revise the separate closing invitation to match its button. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Kenji holds the door for Haruo

`ftue-delivery` · **Keep**

**Current caption:** Kenji holds the door open while Haruo carries in the parcel. Their new Companion Core is going in the family room.

| Check | Assessment |
| --- | --- |
| Character | Nine-year-old Kenji holds the door while Haruo carries the parcel; both generations contribute without an age stereotype. |
| App | Introduces hardware arrival, not app operation. |
| Scene | Frame 01 shows the entrance/stair-hall approach with the Family Room beyond; delivery and people are narrated offscreen. |
| Issue | A generic First run header is a phase label and valid with named family participation. |
| Recommendation | Keep the warm setup action and destination in the Family Room. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Yoshiko clears the credenza, and Emi lifts the Core out.

| Check | Assessment |
| --- | --- |
| Character | Yoshiko clears space and Emi lifts out the Core; this is ordinary shared family setup. |
| App | The packaging inventory makes no live software or storage assertion. |
| Scene | Frame 02 shows the Core on the Family Room credenza, consistent with the house hero placement. |
| Issue | No material copy contradiction. The caption need not animate unboxing or render people. |
| Recommendation | Keep the human names, setup contents and existing controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Haruo plugs in the cable, and Kenji presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Haruo handles the cable and Kenji presses the button with him present. |
| App | The Core setup-network premise is separate from later installed-app claims. |
| Scene | Frame 03 closely shows the Core on the credenza; the still does not demonstrate a button press or network creation. |
| Issue | No attribution or child-access problem in this first-run beat. |
| Recommendation | Keep the concise cooperative action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** Emi opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Emi completes the phone/network step, compatible with her adult role. |
| App | The body and phone checklist agree about joining the Core and then choosing the household network. |
| Scene | Frame 04 shows the Core. The phone rows are illustrative caption controls rather than actual device settings. |
| Issue | No copy contradiction; real onboarding was not tested. |
| Recommendation | Keep the order, human participation and phone structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Yoshiko picks Hermes, and the family adds HomeHub and Immich. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | Yoshiko chooses the agent software and the family chooses shared home/photo tools. |
| App | Hermes, HomeHub and Immich match later drafting, household and photo examples; installation-internet disclosure exists. |
| Scene | Frame 05 remains at the Core credenza with a caption store list, not a live app installation. |
| Issue | The choices are sound. A successful capture does not establish accounts, backend settings or an indexed library. |
| Recommendation | Keep the selections, warm collective setup and sacred installation note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/05-mobile.jpg>) |

### 06 · Cinnamon answers the first message

`ftue-hello` · **Revise**

**Current caption:** Yoshiko messages the agent she named Cinnamon. Cinnamon answers from the Core on the credenza.

**Agent dialogue (current source):** Good morning, Yoshiko. I am Cinnamon. Which recipe comes first?

| Check | Assessment |
| --- | --- |
| Character | Yoshiko trying a recipe-oriented first exchange fits the stated cooking role. |
| App | Hermes can answer after account/channel setup; the selected chat-service disclosure is already present. |
| Scene | Frame 06 shows the Core/credenza and legacy identity in the actual caption despite the neutral agent badge. |
| Issue | The title, body and spoken greeting personalize and self-name the agent. |
| Recommendation | Use an unnamed operational agent and a brief drafting greeting, retaining Yoshiko, Hermes, IDs and transport disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/06-mobile.jpg>) |

### 07 · Side two without the skip

`living-scratch` · **Keep**

**Current caption:** Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch.

| Check | Assessment |
| --- | --- |
| Character | Haruo choosing his own digital copy fits his established record-collecting interest. |
| App | Navidrome serves supplied music files. The body already says his own digital copy, not a vinyl repair or Spotify import. |
| Scene | Frame 07 desktop and the inspected mobile full frame clearly show the actual turntable on the sideboard. |
| Issue | The scratch motivates switching sources; it does not require a new digitization or restoration feature. |
| Recommendation | Keep the example and task-specific Spotify mapping. Do not add catalogue, scratch-repair or automatic record-transfer claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/07-mobile.jpg>) |

### 08 · Kenji picks up where he stopped

`living-chapter` · **Keep**

**Current caption:** After school Kenji settles on the sofa and presses play. The family’s own audiobooks come from the Core, and Audiobookshelf keeps his place.

| Check | Assessment |
| --- | --- |
| Character | Kenji's after-school audiobook is suitable at nine and separate from his later word practice. |
| App | Audiobookshelf resume/progress suits the family's own files, without promising Audible catalogue access. |
| Scene | 08-desktop.jpg shows the Family Room sofa and an actual mantel fireplace. The body correctly locates listening on the sofa. |
| Issue | The authored listening example is sound. Only the separate hidden note denying a fireplace is contradicted. |
| Recommendation | Keep the stop's narration and path; correct the source inventory note under watanabe-07. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/08-mobile.jpg>) |

### 09 · Haruo can search old surveys

`living-field` · **Keep**

**Current caption:** Haruo takes a field book from the low shelf and types up his notes in BookStack. He can search the wiki by survey.

| Check | Assessment |
| --- | --- |
| Character | Haruo organizing his old survey notes follows directly from his retired-surveyor role. |
| App | Typing notes into searchable BookStack pages is appropriate; no OCR, document scan or automatic archival import is implied. |
| Scene | Frame 09 shows the Family Room's actual low bookshelf with books, supporting the named physical object. |
| Issue | The physical-book-to-typed-wiki handoff is already explicit. |
| Recommendation | Keep the manual transcription and survey-based search example. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/09-mobile.jpg>) |

### 10 · A date for the willow picture

`living-caption` · **Revise**

**Current caption:** Kenji asks when Haruo took the willow picture. Haruo sends Sesame the date and lighting notes. He corrects the lens in Sesame’s draft and saves the caption himself.

**Agent dialogue (current source):** Here is the caption. Please read it and correct what is wrong.

| Check | Assessment |
| --- | --- |
| Character | Haruo supplies date/lighting context, checks the lens detail and saves the caption himself after Kenji asks. |
| App | Drafting from supplied notes fits Hermes. The text does not require automatic image analysis or direct Immich access. |
| Scene | Frame 10 shows the Family Room toy box and shelf area; the family photo discussion can occur here without a displayed photograph. |
| Issue | The legacy agent name appears twice; the manual input/correction/save sequence is otherwise strong. |
| Recommendation | Replace only the digital identity with an operational reference, preserving Haruo's correction and the chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/10-mobile.jpg>) |

### 11 · Kenji tries the word “meander”

`kenji-river` · **Keep**

**Current caption:** Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud.

| Check | Assessment |
| --- | --- |
| Character | Haruo introduces a word and Kenji writes, listens and tries speaking it, an age-appropriate learning action. |
| App | Kokoro reads supplied sentence text. This is text-to-speech practice, not a pronunciation assessment, AI tutor or automatic reading of paper. |
| Scene | 11-desktop.jpg shows the real child desk, chair and toy box in Bedroom Three. The browser/audio device is offscreen. |
| Issue | No special hardware, own-device ownership or Core speaker is asserted. A still cannot demonstrate speech output. |
| Recommendation | Keep the short sentence/listen/try sequence and no-comparison chip contract; do not add scored tutoring or automated feedback. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/11-mobile.jpg>) |

### 12 · Kenji sketches a water wheel

`kenji-bridge` · **Verify**

**Current caption:** Beside the toy box, Kenji sketches a school water wheel in Excalidraw. Haruo, a retired surveyor, adds the measurements, and the board is served from the Core.

| Check | Assessment |
| --- | --- |
| Character | Kenji sketches a school model and Haruo contributes measurements from relevant experience. |
| App | Excalidraw drawing together is plausible. Serving the app and persisting a particular board depend on the actual package/session. |
| Scene | 12-desktop.jpg visibly includes the toy box, desk and house bed in Kenji's room; the portable drawing screen need not be rendered. |
| Issue | The Core-served-board phrase is ambiguous against the differing persistence metadata and compose services. |
| Recommendation | Say the app is served from the Core or focus on their drawing; verify deployed save/persistence behavior without altering apps or scenes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/12-mobile.jpg>) |

### 13 · Yoshiko sets the morning lamp

`nursery-light` · **Verify**

**Current caption:** Yoshiko sets the nursery globe lamp to come up warm at seven each morning. Home Assistant runs the rule from the Core, and the app needs no cloud account.

| Check | Assessment |
| --- | --- |
| Character | Yoshiko arranging a gentle morning light fits adult care; Sora is not the operator. |
| App | A scheduled light is supported after a compatible dimmable/color-temperature entity and local automation are configured. |
| Scene | Frame 13 emphasizes the crib; the globe lamp exists elsewhere in this same nursery. Its absence from this framing is not a missing-room-prop error. |
| Issue | The lamp's actual connection, warm-light feature and account dependencies remain unverified despite the app-level no-cloud-account statement. |
| Recommendation | Scope the configured lamp/local rule and retain hardware verification in a short note, not a tutorial or new demo. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/13-mobile.jpg>) |

### 14 · Emi adds nappies to the list

`nursery-list` · **Verify**

**Current caption:** Nappies run low on Sora’s changing table. Emi adds them to the nursery checklist in Jotty, and Yoshiko sees the change before her market run.

| Check | Assessment |
| --- | --- |
| Character | Emi adds nappies and Yoshiko checks the list; Sora is the baby whose supplies are involved, not a software user. |
| App | Jotty supports shared checklists after access is granted. No notification or instant synchronization mechanism is demonstrated. |
| Scene | 14-mobile.jpg shows the actual changing table beside the crib, directly supporting the named nursery prop. |
| Issue | Shared access is implicit. The Sora badge and explicit adult action are not an attribution contradiction. |
| Recommendation | Call it their shared nursery checklist and verify Yoshiko's access; preserve member/speaker metadata and adult participation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/14-mobile.jpg>) |

### 15 · Emi plans around the nap

`emi-hours` · **Keep**

**Current caption:** Between calls, Emi plans Tuesday in Super Productivity. She puts the quiz tests first, while Sora naps.

| Check | Assessment |
| --- | --- |
| Character | A developer planning test work between calls and the baby's nap is plausible family/work coordination. |
| App | Super Productivity suits manual task ordering and planning. No cross-device sync, server-saved plan or automatic test execution is claimed. |
| Scene | Frame 15 establishes Bedroom Two; working with an offscreen portable device does not require another visible workstation. |
| Issue | The local package normally stores the plan in browser storage, but this body makes no contrary persistence promise. |
| Recommendation | Keep the planning example; avoid expanding it into automatic integration or a Core-backed task archive. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/15-mobile.jpg>) |

### 16 · Kenji’s river becomes a quiz

`emi-quiz` · **Keep**

**Current caption:** Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions.

| Check | Assessment |
| --- | --- |
| Character | Emi helps Kenji turn his river interest into code; the adult handles version control. |
| App | Gitea repository history fits looking back at versions. The source does not claim a bundled CI runner or automatic GitHub synchronization. |
| Scene | Frame 16 shows the actual bed in Emi's Bedroom Two, matching the explicitly seated shared activity. |
| Issue | A backend developer and child can work on a small family quiz here; an offscreen laptop is not a prop contradiction. |
| Recommendation | Keep the shared coding and version-history action in the tour, scene-03, Emi ad and film. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/16-mobile.jpg>) |

### 17 · Emi files the issue herself

`emi-issue` · **Revise**

**Current caption:** When a quiz test fails, Emi’s n8n workflow collects the error. She sends it to Chestnut for a draft, then reads and files the issue herself.

**Agent dialogue (current source):** Here is the issue. Please read it before you file it.

| Check | Assessment |
| --- | --- |
| Character | Emi checks and files the issue herself, appropriate for the developer and her stated agent limits. |
| App | A custom configured n8n workflow can receive a test error; she manually supplies it for a Hermes draft. No default Gitea runner or automatic agent filing is asserted. |
| Scene | 17-desktop.jpg shows the real writing desk in Bedroom Two. The bare desk is contextual, not evidence that a workflow or chat was operated. |
| Issue | The agent is still named. Actual workflow trigger and authorized messaging configuration are untested, rather than proven broken. |
| Recommendation | Use an unnamed drafting agent; preserve the explicit supplied error, human read/file action and transport note. Keep any trigger configuration qualification concise and retain the exact chips. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/17-mobile.jpg>) |

### 18 · Kenji wants the first version

`emi-copies` · **Verify**

**Current caption:** Kenji misses the river sounds from their first quiz. Emi restores the original recordings from a Duplicati backup on a separate disk.

| Check | Assessment |
| --- | --- |
| Character | Emi restores media because Kenji prefers their earlier quiz, a useful distinction from code version history. |
| App | Duplicati can restore backed-up files, but the default container does not expose the recordings or separate destination disk. |
| Scene | Frame 18 establishes Emi's room and bed; a storage disk need not appear in this wide contextual shot. |
| Issue | The missing evidence is configured file/destination access and a retained backup, not an absent visible disk prop. |
| Recommendation | Retain the restore with a concise configured-source/disk note and leave actual restoration unverified. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/18-mobile.jpg>) |

### 19 · Yoshiko writes down her mother’s pickles

`kitchen-pickles` · **Revise**

**Current caption:** Stirring brine at the range, Yoshiko messages Cinnamon the steps as she remembers them. Cinnamon drafts a recipe card, and Yoshiko corrects the salt and saves it herself.

**Agent dialogue (current source):** Here is the card. Please check the salt and the steps.

| Check | Assessment |
| --- | --- |
| Character | Yoshiko records her own remembered family recipe and corrects it; this is authored biography, not an inference from the family name. |
| App | Hermes drafts from the supplied steps, with Yoshiko checking and saving. No autonomous cooking, sensory access or direct recipe-app integration is claimed. |
| Scene | 19-desktop.jpg shows the actual range and pot. Mobile emphasizes a nearby counter foreground; not every kitchen item must be visible in both framings. |
| Issue | The legacy digital identity is repeated in an otherwise coherent human-input/check/save action. |
| Recommendation | Replace the agent name operationally and retain Yoshiko's recipe, corrections and chat disclosure; do not add a new app or appliance action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/19-mobile.jpg>) |

### 20 · This week’s market bill

`kitchen-split` · **Keep**

**Current caption:** At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker.

| Check | Assessment |
| --- | --- |
| Character | Yoshiko records the shopping expense and Emi can review it, a shared household task rather than professional financial advice. |
| App | HomeHub genuinely includes shared expense tracking for families. 'Enters the receipt' is a manual record, not OCR or bank access. |
| Scene | Frame 20 shows the real kitchen counter/sink/cupboard area and supports the named location. |
| Issue | No savings, payment, bill splitting or specialized Cozi-equivalence claim is made. |
| Recommendation | Keep the manual shared expense example and existing Cozi mapping, including scene-04, Yoshiko ad and film. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/20-mobile.jpg>) |

### 21 · The boiler stops one cold morning

`kitchen-boiler` · **Verify**

**Current caption:** Yoshiko copied the boiler instructions into Memos. When the heating stops, Haruo finds the steps in her notes instead of hunting for the paper.

| Check | Assessment |
| --- | --- |
| Character | Yoshiko saves household instructions and Haruo retrieves them; both adults have a concrete practical purpose. |
| App | Memos suits copied searchable text, but Haruo needs access to this particular note rather than all notes becoming shared automatically. |
| Scene | Frame 21 shows the actual fridge/kitchen context. The boiler is referenced by its instructions and need not be physically in the kitchen or visible. |
| Issue | The access handoff is implicit; the caption does not claim app control or repair of the boiler. |
| Recommendation | Identify the boiler note as deliberately shared with Haruo, keeping access verification separate and avoiding a new device integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/21-mobile.jpg>) |

### 22 · The willow through the seasons

`garden-willow` · **Keep**

**Current caption:** Haruo returns to the same spot by the flowers each month to photograph the willow. He compares the pictures on the Immich timeline.

| Check | Assessment |
| --- | --- |
| Character | Monthly photography follows Haruo's established interest and gives Kenji's earlier photo question context. |
| App | Immich timeline comparison fits uploaded/indexed family pictures; the existing first-indexing caveat is present. |
| Scene | 22-desktop.jpg shows the pond, flowers and actual willow branches/trunk at right. The river behind the lot is separately specified in house JSON. |
| Issue | No invented tree, automatic camera capture or Google Photos import is asserted. Actual library upload/indexing remains untested. |
| Recommendation | Keep the seasonal picture example and indexing note; if editing for flow, an explicit upload can be brief without implying a new integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/22-mobile.jpg>) |

### 23 · When did the geese return?

`garden-geese` · **Verify**

**Current caption:** Yoshiko checks the lawn by the flower beds for geese. She looks back through clips from the family’s own camera, saved by Frigate on the Core.

| Check | Assessment |
| --- | --- |
| Character | Yoshiko checking when visiting birds returned is a benign family garden interest; no surveillance biography is inferred. |
| App | Frigate can retain a configured IP-camera stream. Manual reviewing does not require a goose-specific model or paid service. |
| Scene | 23-desktop.jpg shows the lawn, flower bed and pond. A camera and geese are not visible, but both can be narrated/offscreen; this is not a live camera feed. |
| Issue | Camera ownership is already explicitly an author assumption; compatible stream, recording and retention configuration still need verification. |
| Recommendation | Retain manual clip review and the independently owned camera boundary; scope recording setup in concise notes without new props. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/23-mobile.jpg>) |

### 24 · One Core for three generations

`outro-street` · **Keep**

**Current caption:** Records, recipes, code and homework share one Companion Core in the brick house beside the river.

| Check | Assessment |
| --- | --- |
| Character | Records, recipes, code and homework accurately recap the three generations' established activities. |
| App | The recap does not promise automatic app-to-app integration or that every browser document is persisted on the Core. |
| Scene | Frame 24 shows the brick house exterior. Riverbend's lot explicitly has a river on the north side, so 'beside the river' is supported even when not in this view. |
| Issue | No contradiction in the warm household recap. Outro participation need not have a member attribution. |
| Recommendation | Keep the recap and aerial endpoint; revise the separate closing invitation to match its button. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/watanabe/24-mobile.jpg>) |

## Closing review

**Current closing:** Your records, recipes, photographs and code can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The own-records/recipes/photos/code benefit is appropriate, but the Hub-store invitation does not match the See Companion Core button and hardware destination. The exterior river recap itself is supported by the house lot metadata.

**Recommendation:** Apply watanabe-08: invite viewers to see how a Core could fit their household, preserving the exact label and URL. Keep the family recap and let the engine supply its signoff; do not add blanket privacy, price or savings promises.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Side two without the skip

`watanabe-scene-01-living-scratch` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-scratch | Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch. | Navidrome, alternative to Spotify | — |

**Issue:** The exact part already names Haruo's own digital copy; the visible turntable motivates switching playback sources. No digitization or scratch-repair operation is promised.

**Recommendation:** Keep the music example, Spotify mapping and current end card; treat the roughly 15.5-second duration as a plan, not a verified master.

### 02 · Kenji tries the word “meander”

`watanabe-scene-02-kenji-river` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kenji-river | Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud. | Kokoro | — |

**Issue:** The supplied-sentence/listen/try learning excerpt fits Kenji and Kokoro. It asserts no scoring, voice imitation or Core speaker.

**Recommendation:** Keep the text-to-speech practice and current no-comparison chip/end disclosures; do not require a new screen prop.

### 03 · Kenji’s river becomes a quiz

`watanabe-scene-03-emi-quiz` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| emi-quiz | Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions. | Gitea, alternative to GitHub | — |

**Issue:** Emi and Kenji creating the quiz and using Gitea history is coherent; no bundled test runner is claimed.

**Recommendation:** Keep the code-version example and existing Core end card, path and disclosures.

### 04 · This week’s market bill

`watanabe-scene-04-kitchen-split` · 15.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-split | At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker. | HomeHub, alternative to Cozi | — |

**Issue:** HomeHub's real shared expense function fits the exact manual market-receipt caption. The current end card is Download Companion.

**Recommendation:** Keep the excerpt and task-local comparison; do not add automatic scanning, bank access or cost savings.

### 05 · Kenji picks up where he stopped

`watanabe-scene-05-living-chapter` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-chapter | After school Kenji settles on the sofa and presses play. The family’s own audiobooks come from the Core, and Audiobookshelf keeps his place. | Audiobookshelf, alternative to Audible | — |

**Issue:** The own-audiobook/resume excerpt matches the Family Room sofa. The incorrect fireplace absence is in a hidden author note, not this narration.

**Recommendation:** Keep the cut's caption and chips; correct only the source inventory note under watanabe-07.

### 06 · Haruo can search old surveys

`watanabe-scene-06-living-field` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-field | Haruo takes a field book from the low shelf and types up his notes in BookStack. He can search the wiki by survey. | BookStack, alternative to Notion | — |

**Issue:** The physical field book, manual typing and BookStack search are already explicit and match the actual low shelf.

**Recommendation:** Keep the retired-surveyor example and its current end card; no scan/OCR integration is needed.

### 07 · A date for the willow picture

`watanabe-scene-07-living-caption` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-caption | Kenji asks when Haruo took the willow picture. Haruo sends Sesame the date and lighting notes. He corrects the lens in Sesame’s draft and saves the caption himself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The current body inherits the named agent twice. Its per-part chat-service note is present in the exact snapshot, not omitted.

**Recommendation:** Replace the digital identity while retaining supplied date/lighting notes, Haruo's lens correction and manual save, plus the existing transport disclosure.

### 08 · Kenji sketches a water wheel

`watanabe-scene-08-kenji-bridge` · 17.47 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kenji-bridge | Beside the toy box, Kenji sketches a school water wheel in Excalidraw. Haruo, a retired surveyor, adds the measurements, and the board is served from the Core. | Excalidraw, alternative to Miro | — |

**Issue:** The family drawing example is sound, but the server-served-board wording inherits the app-versus-persistence ambiguity.

**Recommendation:** Clarify that the Excalidraw app is served from the Core or focus on drawing together; verify the deployed variant and save behavior separately.

### 09 · Yoshiko sets the morning lamp

`watanabe-scene-09-nursery-light` · 18.27 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nursery-light | Yoshiko sets the nursery globe lamp to come up warm at seven each morning. Home Assistant runs the rule from the Core, and the app needs no cloud account. | Home Assistant, alternative to Google Home | — |

**Issue:** The definite warm-at-seven and no-cloud wording inherits the unverified bulb/integration setup. No per-part hardware qualification currently accompanies it.

**Recommendation:** Carry through concise compatible/configured local-lamp wording and its note, preserving the app, path, chips and end card.

### 10 · Emi adds nappies to the list

`watanabe-scene-10-nursery-list` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nursery-list | Nappies run low on Sora’s changing table. Emi adds them to the nursery checklist in Jotty, and Yoshiko sees the change before her market run. | Jotty, alternative to Trello | — |

**Issue:** Emi is explicitly the operator, with Sora as baby context. Jotty's shared-access setting remains implicit in the inherited part.

**Recommendation:** Call it a shared nursery checklist and verify Yoshiko's access. Preserve adult participation and stable attribution rather than imposing an invented child-account restriction.

## Character ads

### Yoshiko · watanabe-yoshiko

**Current hook:** This week’s market bill

**Current captions:** At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker.

**Keep:** The current market-expense hook/caption fits Yoshiko and HomeHub's family target/features. The manifest's ready label is not proof of a rendered or operated session.

**Recommendation:** Keep the manual expense record, shared review and See Companion Core CTA; no invented price, savings or banking claim.

### Haruo · watanabe-haruo

**Current hook:** Side two without the skip

**Current captions:** Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch.

**Keep:** The record-collector hook and existing digital-copy caption are well matched to Haruo and Navidrome. They do not claim conversion of the damaged vinyl.

**Recommendation:** Keep the current caption/chips/Core CTA; no new digitizer or audio-restoration feature is required.

### Emi · watanabe-emi

**Current hook:** Kenji’s river becomes a quiz

**Current captions:** Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions.

**Keep:** Although Kenji supplies the quiz interest, Emi writes with him and saves code in Gitea, fitting her developer ad attribution.

**Recommendation:** Keep the intergenerational coding example and Core CTA without inventing remote work integrations or a test runner.

### Kenji · watanabe-kenji

**Current hook:** Kenji tries the word “meander”

**Current captions:** Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud.

**Keep:** The word-practice hook is appropriate for a nine-year-old and Kokoro's text-to-speech feature; it is not a claim of evaluated pronunciation.

**Recommendation:** Keep the sentence/listen/speak sequence and Core CTA. Do not equate its script/ready status with a voiced audiovisual render.

## Short-film selection

**Revise:** The selected eight beats tell a coherent introduction and family payoff: delivery, button, greeting, own music, Kenji's word, shared quiz, market expense and exterior recap. The greeting still contains a named/self-naming agent. The 95.304-second bake/snapshot is estimated and voiceSha is null; it is not verified voiced timing or a new 18-second master.

**Recommendation:** Apply watanabe-01 to the inherited greeting, retaining all selected beats, film flags, cameras and spatial paths. Preserve warm human setup and the sound music/learning/coding/expense excerpts. Correct the separate closing under watanabe-08 and let the parent regenerate timing and derived plans after authorized copy changes.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Kenji holds the door open while Haruo carries in the parcel. Their new Companion Core is going in the family room. |
| ftue-plug-in | Haruo plugs in the cable, and Kenji presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Yoshiko messages the agent she named Cinnamon. Cinnamon answers from the Core on the credenza. |
| living-scratch | Side two skips again. Haruo skips the Spotify search. Navidrome plays his own digital copy from the Core, right through the scratch. |
| kenji-river | Haruo says a river meanders. At his desk, Kenji writes a sentence with the new word. He listens to Kokoro read it, then tries it aloud. |
| emi-quiz | Sitting on the bed, Emi and Kenji write a river quiz together. Emi saves the code in Gitea so they can look back at earlier versions. |
| kitchen-split | At the counter, Yoshiko enters the market receipt in HomeHub. Emi can check the week’s spending in the shared expense tracker. |
| outro-street | Records, recipes, code and homework share one Companion Core in the brick house beside the river. |

## Recommended next update

- Remove all three digital identity/personality fields and named-agent prose while preserving human/software names, runtime/voice/memory, operational jobs/limits, stable IDs and supplied-input/human-approval actions.
- Scope the compatible nursery lamp, Duplicati source/disk access, Jotty/Memos sharing, Excalidraw app-versus-board storage and Frigate recording setup with concise notes or task wording. Leave actual household configuration under Verify, without new apps, hardware, panels or demonstrations.
- Correct the hidden no-fireplace inventory note under watanabe-07 and align the closing under watanabe-08. Preserve the confirmed river/pond distinction, actual room assignments and all spatial paths.
- Keep the sound separate music, audiobook, typed-survey, word-practice, coding, planning and expense examples. Do not anonymize warm first-run actions or change Sora's contextual attribution when Emi clearly acts.
- After authorized source edits, parent regeneration should carry text and existing notes/chips into all ten scene plans, four character ads and film timing. Captures and manifest ready statuses remain evidence of copy/layout, not verified app sessions or approved audiovisual masters.

## Product evidence

- [HomeHub official README: household tools and expenses](https://github.com/surajverma/homehub#features): Establishes the family/shared-household target market and expense-tracking function. Supports keeping Yoshiko manually entering the market expense for Emi to inspect. Does not establish receipt OCR, bank import, payment, savings or this household's actual access. The packaged 0.2.3.4 app has persistent data directories; it was not operated.

- [Home Assistant: Automating Home Assistant](https://www.home-assistant.io/docs/automation/): Automations act on configured devices/entities. Supports a timed nursery light after compatible hardware and integrations are configured, not color-temperature capability or cloud-free operation of an arbitrary bulb. The Hub package has no default USB/Bluetooth/D-Bus mounts and includes a separate host-networked Matter server; neither proves this lamp is paired.

- [Duplicati: Using Duplicati from Docker](https://docs.duplicati.com/platform-specific-guides/using-duplicati-from-docker.md): Explains persistent configuration and the need to expose host files through container mounts. The inspected 2.3.0.4 package mounts its configuration directory only, so recordings and a separate local destination disk are not already exposed by that default manifest. A separately configured route may work; no backup or restore was tested. Newer-version examples in the current docs are not assumed to describe the pinned image exactly.

- [Jotty official README: checklists and sharing](https://github.com/fccview/jotty#features): Supports checklists and explicit sharing with other users on an instance, with file-based persistence. Makes Emi/Yoshiko's nursery list plausible after access is set up. Does not establish this list's sharing, instant delivery to a particular device or an operated household session. The local package and catalog snapshot name different release versions; installed behavior remains untested.

- [Memos: Sharing and visibility](https://usememos.com/docs/usage/sharing): Distinguishes author-only notes from access granted through selected visibility or sharing. Supports deliberately giving Haruo access to the boiler note, rather than assuming all Yoshiko's notes are communal. Current documentation options must be checked against the installed version; no public link, exact sharing mode or authenticated household setup is presumed.

- [Excalidraw Persist official README](https://github.com/ozencb/excalidraw-persist#features): The upstream named in local metadata documents a SQLite-backed persistence variant. The inspected compose instead names the Excalidraw frontend, room service and nginx, with no such persistence service shown. Therefore serving the app, a live collaboration session and durable drawing storage must be distinguished. This mismatch does not prove drawing together is impossible or that another deployed build lacks persistence.

- [Frigate: Recording configuration](https://docs.frigate.video/configuration/record/): Documents recording enablement, retained camera streams and configured retention. The package persists /media/frigate, supporting local saved clips after a compatible camera is configured. Does not establish the family's camera stream, recordings, coverage, geese recognition or a successful review session. No paid detection service is needed by the authored manual clip-review premise.

## Limits

- Read-only audit of Watanabe: the sole written phase-two file is this report. Production source, bake, house/plan, packages, manifests, code, captures and Desktop material were not modified. No tests of real apps, builds, captures, renders or new media discovery were run.
- The complete source has no separate day outline, member profile bios or detail panels. The family story, five cast records, three complete agent jobs/limits, all 24 popups and existing capabilities, four dialogue records, seven author notes and closing were reviewed; absent optional sections are not defects.
- Inspected both /home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/watanabe-desktop.jpg and watanabe-mobile.jpg. Full frames inspected under screenshots/watanabe/: 07 mobile; 08 desktop; 11 desktop; 12 desktop; 13 desktop; 14 mobile; 17 desktop; 19 desktop; 22 desktop; 23 desktop.
- frames.json records 24 stops in each viewport (1280x720 and 390x844), all cards shown, no horizontal viewport overflow, zero recorded overlap, no More panels and zero demo pins. These are parent harness measurements, not independent geometry, app, accessibility, timing, transition or release certification. Caption controls do not operate the real apps or props.
- Visible scenes establish the record player, sofa/fireplace, low shelf, child desk/toy box, crib/changing table, adult desk, range and pond/willow context. They do not establish music playback, TTS, drawing storage, a lamp changing, restored files, OCR, code execution, shared access, indexed photos or camera recordings. Rendered people and every portable screen/item in every shot are not required.
- The river is explicit in riverbend.json lot.water and style metadata, while the willow and lily pond are on the west lawn. No river-versus-pond contradiction is asserted from a camera view that shows only the pond. The hidden fireplace absence is independently contradicted by house features, plan and the actual Family Room full frame.
- Seven focused primary sources and relevant catalog/media/package configurations were consulted. Installed variants, versions, account authorization, local backend, source/disk mappings, retention, compatible hardware and actual household data remain untested. Catalog and sibling package release labels can differ; upstream documentation does not certify the deployed release.
- The local Excalidraw metadata names the persistence fork while compose supplies the frontend/room services. That evidence justifies scoped wording and verification; it does not establish a tested product failure. Super Productivity's default browser storage is compatible with the narrowly authored planning task, which does not promise server persistence.
- Reviewed the exact snapshot's ten derived scripts, including per-part notes/chips, alternating end CTAs and disclosures; all four current ad IDs and the eight film selections were also checked. These are plans, not ten independent voiced 18-second masters. Parent reports no local MP4/WebM matches for these families, so no current video/caption synchronization claim is made.
- Watanabe source, bake and riverbend house/plan hashes matched the Batch 05 inputs inventory when checked. This identifies the local reviewed evidence, not a later export or deployment. Keep is an editorial decision; Verify identifies specific untested setup rather than certifying or rejecting the product.
- Cardoso phase-one copy and resolutions were saved and frozen before this audit. Parent owns subsequent copy refinements, rebakes, generated views, timing and Desktop exports. No construction-cost estimate, income, cultural biography or outside SaaS mapping was added to Watanabe's story.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/watanabe-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/watanabe-mobile.jpg>)
