# Adeniran · Modern Asymmetry House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 24 authored stops, dialogue, role/work profiles, chronology, closing, all 10 current derived scene-video scripts, four current character-ad plans and their four legacy video contact sheets. The household is warm and the main pairings work: Folake's bookkeeping, Kunle's firmware and cycling, Tobi's gaming and cooking, and Ife's study and plant care. The principal copy fixes are inherited agent identities, an invoice hook without an invoice action, ambiguous ownership of accounting records, overconfident receipt tagging and leftover-food outcomes, and the closing destination. Installed AI/channel and camera configurations remain verification questions. Both tour contact sheets and selected full frames were inspected; layout success is separate from editorial or app-operation approval. Legacy ads have visible copy drift as well as stale hashes.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Modern Asymmetry House |
| Family / source variant | Adeniran · adeniran |
| Estimated construction comparison | $710,000; approximately 409 m² / 4,406 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A tall lakeside house, four people and one Companion Core on a credenza. |
| Current family introduction | Folake keeps her clients’ books from the living room. Kunle writes firmware at his bench in the garage. Tobi, seventeen, has the loft at the top of the house. Ife, fifteen, has the green bedroom on the main floor. One Companion Core on a credenza is shared by the household. |
| Source | [content/families/adeniran.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json) |
| Camera lock | [content/families/adeniran.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=asymmetry&family=adeniran) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Folake | 47 / parent | bookkeeper with her own practice | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Kunle | 49 / parent | firmware contractor | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Tobi | 17 / teen | sixth form | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Ife | 15 / teen | secondary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The parents read and send their own client messages; neither agent is credited with deciding financial dates or fixing firmware.
- Folake operates the chat model with fifteen-year-old Ife, and they check the chemistry answer against a textbook. Ife's independent translation task uses a non-chat tool.
- The actual captures support the green bedroom desk, kitchen fridge/island, garage bicycle and lavender planter. Portable-device use can remain an offscreen part of these fictional scenes.
- Navidrome uses an existing choir recording rather than promising a streaming subscription catalogue. Steam retains the Valve-account boundary and makes no game-performance claim.
- HomeHub's leftover record and Grocy's recipe/shopping list have distinct purposes. Wingfit logging and Endurain ride comparison can also remain separate examples; neither pair needs an invented integration.
- The authored family recipe, choir recording, shared setup and aunt's photo request add affectionate specificity. Keep them without inferring ethnicity, migration, religion or additional cultural biography from the surname.

## Findings and recommendations

### adeniran-01 · P1 · member companion fields; ftue-hello; living-marlow; garage-tilly; derived scene 07; casting inputs

Confirmed inherited source identities remain: Folake's agent is named Marlow and Kunle's Tilly, with personality triples. Titles, popup bodies and the greeting still name them. The UI's generic Agent label and generic profile heading do not remove those authored identities; scene 07 directly inherits the named narration.

**Recommendation:** In a later copy pass remove personal agent names and personality traits, using the agent or her/his agent in public prose and dialogue. Retain Hermes as the actual product name and preserve functional jobs, review/send limits, voices and memory settings. Reconcile legacy casting names as source copy, while retaining existing beat/member IDs and routes.

**Evidence:** [content/families/adeniran.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:27>); [content/families/adeniran.json:49](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:49>); [content/families/adeniran.json:268](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:268>); [content/families/adeniran.json:413](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:413>); [content/families/adeniran.json:724](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:724>); [content/story/casting.json:466](</home/liam/devel/ci/CI-Virtual-Home/content/story/casting.json:466>); [content/story/cast-plan.json:98](</home/liam/devel/ci/CI-Virtual-Home/content/story/cast-plan.json:98>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); [scripts/story/pages.mts:364](</home/liam/devel/ci/CI-Virtual-Home/scripts/story/pages.mts:364>)

### adeniran-02 · P2 · living-books; derived scene 01; adeniran-folake ad; selected family film

Confirmed hook/payoff mismatch: Thursday's invoice deadline leads only to opening Akaunting and saying where the books are stored. No draft invoice, check or completion addresses the deadline. This is the principal Folake ad and a selected film beat, so the missing action is repeated.

**Recommendation:** Give Folake one concrete practice-billing action, such as checking her draft invoice before Thursday, or soften the hook to opening her practice's books. Keep her as the operator and describe a scripted task rather than a demonstrated invoice transaction.

**Evidence:** [content/families/adeniran.json:310](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:310>); [content/story/ads.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:31>); [content/families/adeniran.bake.json:64](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.bake.json:64>); `/tmp/ci-family-audit-batch-02-scenes.json:1 (houses.adeniran.variants[0])`

### adeniran-03 · P2 · family story/casting care; living-books; kitchen-hours; accounting comparisons

The introduction says Folake keeps clients' books, living-books describes invoicing her own clients, and kitchen-hours adds Kunle's probe as an unspecified contract expense. These are all plausible bookkeeping jobs, but the owning business/account is unclear. The QuickBooks and Xero mappings are permitted separate examples, not proof of two migrations or complete professional-accounting parity. Multi-client arrangements and paid accounting extensions are unverified, not proven unavailable.

**Recommendation:** Identify Folake's practice invoice separately from the probe entry in Kunle's contract records. Preserve her bookkeeping profession without suggesting all client ledgers, statutory work or professional add-ons come with a base installation. Keep each existing comparison specific to invoicing or expense recording; verify company separation and any paid Double-Entry functionality only if stronger copy is later proposed.

**Evidence:** [content/families/adeniran.json:11](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:11>); [content/families/adeniran.json:311](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:311>); [content/families/adeniran.json:660](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:660>); [content/story/casting.json:449](</home/liam/devel/ci/CI-Virtual-Home/content/story/casting.json:449>); [content/story/catalog-apps.json:3459](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:3459>); [assets/story/app-stories.ts:19](</home/liam/devel/ci/CI-Virtual-Home/assets/story/app-stories.ts:19>); [assets/story/app-stories.ts:64](</home/liam/devel/ci/CI-Virtual-Home/assets/story/app-stories.ts:64>)

### adeniran-04 · P3 · ftue-pick to ftue-hello; full-tour weekly chronology; absent family.day

The family walks away immediately before Folake's first greeting, with no installation/return bridge. Later room-ordered scenes move among Tuesday leftovers, Wednesday lunch, breakfast, after lessons and Wednesday before school. They work as separate weekly moments, but lack a framing transition. There is no authored family.day timeline; this is not a confirmed impossible single-day schedule.

**Recommendation:** Replace the abrupt walk-away ending with a brief installation/return transition, then introduce the room tour as moments across the family's week. Preserve room order and sensible separate examples. If a day timeline is later authored, order its morning and after-school entries explicitly without moving scenes.

**Evidence:** [content/families/adeniran.json:236](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:236>); [content/families/adeniran.json:269](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:269>); [content/families/adeniran.json:579](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:579>); [content/families/adeniran.json:660](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:660>); [content/families/adeniran.json:806](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:806>); [content/families/adeniran.json:911](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:911>); [scripts/story/pages.mts:375](</home/liam/devel/ci/CI-Virtual-Home/scripts/story/pages.mts:375>)

### adeniran-05 · P2 · living-paper; derived scene 06

Reads and tags each page overstates both granularity and reliability: Paperless matches document metadata after OCR, with rules/training and human review. A multi-page receipt batch is not automatically a set of separately tagged receipt records. The full frame shows the Core, not a scanner or receipt-processing result.

**Recommendation:** Describe importing receipt scans, searching the extracted shop name and Folake checking document tags. If each receipt must be individually searchable/tagged, make clear the inputs are separate scans. Keep processing on the Core as the configured scenario; do not imply that the Core scans physical paper or that classification is infallible.

**Evidence:** [content/families/adeniran.json:372](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:372>); [content/families/adeniran.json:382](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:382>); [content/story/catalog-apps.json:3106](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:3106>); [content/story/app-media.json:1168](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:1168>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/09-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/09-desktop.jpg>)

### adeniran-06 · P2 · ftue-hello; living-marlow; garage-tilly; green-revision; derived scenes 07 and 08

Setup verification, not a confirmed capability contradiction: choosing Hermes in the store does not establish that both parents' messaging identities are configured. The catalogue describes one initially trusted messaging user ID. AnythingLLM can use local or cloud models; its empty-chat QA image does not verify the local chemistry conversation or an Obsidian connection. The adult-operated textbook check is already appropriate.

**Recommendation:** Frame messaging as happening after the chosen channel is paired, without claiming a particular shared/two-instance arrangement. Retain the chat-service note and read/send limits. For chemistry, keep Folake typing the question into a configured local model and checking the textbook; describe Obsidian notes as a separate activity. Leave installed provider, workspace override and trusted-user questions under Verify, without adding integrations or claiming nothing leaves the Core.

**Evidence:** [content/families/adeniran.json:270](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:270>); [content/families/adeniran.json:414](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:414>); [content/families/adeniran.json:460](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:460>); [content/families/adeniran.json:728](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:728>); [content/story/catalog-apps.json:456](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:456>); [content/story/catalog-apps.json:7427](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7427>); [content/story/app-media.json:47](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:47>)

### adeniran-07 · P2 · kitchen-fridge; derived scene 10

The date-recording task fits Ife and HomeHub, but entering the tray does not ensure Wednesday's lunch gets eaten before it turns. That payoff conflates a recorded date with a person's later action and the condition of food. The visible fridge is contextual; there is no live expiry result or fridge sensor demo.

**Recommendation:** Say Ife records when the leftovers were put away and checks the date when planning Wednesday's lunch. Let the family choose and eat the lunch. Avoid implying that HomeHub detects spoilage, determines safety or guarantees consumption.

**Evidence:** [content/families/adeniran.json:560](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:560>); [content/families/adeniran.json:579](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:579>); `/tmp/ci-family-audit-batch-02-scenes.json:1 (houses.adeniran.variants[9])`; [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/14-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/14-mobile.jpg>)

### adeniran-08 · P2 · garden-drive

The driveway/parts-delivery story fits Kunle, but a configured compatible camera, enabled recording, retained clip and a view of the parcel behind the planter are unverified. The actual capture shows the house, drive/street context and planting, not a camera feed, courier or parcel. Frigate is not being demonstrated operating.

**Recommendation:** Describe Kunle reviewing a saved clip from an already configured driveway camera. Keep his interpretation of the footage human. Retain the planter detail only as a scripted event, not a claim that the present view or a generic Ring replacement proves that camera angle, parcel detection or prevention. Leave camera/recording/version questions under Verify.

**Evidence:** [content/families/adeniran.json:867](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:867>); [content/families/adeniran.json:882](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:882>); [content/story/catalog-apps.json:1693](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1693>); [content/families/adeniran.bake.json:32](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.bake.json:32>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/22-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/22-desktop.jpg>)

### adeniran-09 · P2 · outro-street and closing; family film ending

Confirmed destination mismatch: the closing tells visitors to start in the Hub store and pick apps, but the button opens the Core product page. The preceding outro's garage-to-loft connection is sound, though it leaves Folake and Ife out of the final household recap.

**Recommendation:** Keep the existing Core button and end with an invitation to see the Core that supports the family's work, study and leisure. Optionally echo Folake's invoice check and Ife's saved reading alongside Kunle and Tobi. Keep app comparisons in their existing task-specific links.

**Evidence:** [content/families/adeniran.json:932](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:932>); [content/families/adeniran.json:938](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:938>); [content/families/adeniran.json:940](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:940>); [content/families/adeniran.bake.json:136](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.bake.json:136>)

### adeniran-10 · P3 · ftue-delivery; selected film opening

At the supplied captured time, both desktop and mobile are already inside facing the kitchen/passage, while the hook foregrounds the timber steps. The steps do exist in the house data; this is a mismatch between the pictured moment and the copy emphasis, not a claim that the house lacks them or that the entire opening path was inspected.

**Recommendation:** Use an arrival/bringing-the-parcel-inside hook and let the body place Kunle just inside after carrying it upstairs. Preserve the camera, anchor and delivery action; avoid presenting this sampled frame as a view of the exterior steps.

**Evidence:** [content/families/adeniran.json:149](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:149>); [content/houses/asymmetry.json:360](</home/liam/devel/ci/CI-Virtual-Home/content/houses/asymmetry.json:360>); [content/families/adeniran.bake.json:11](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.bake.json:11>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/frames.json:7](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/frames.json:7>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/01-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/01-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/01-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/01-mobile.jpg>)

### adeniran-11 · P2 · all four legacy character-ad MP4s versus current content/story/ads.json

All four inventory planHashMatches values are false. Independently, inspected frames prove visible copy drift: Folake's old hook is Folake closes the month and captions refer to her clients' invoices and other people's books; Ife's old hook is Ife reads a saved article; Kunle's older captions end with the issue and code sitting together on the Core. Current hooks/body wording differ. All four old chips say replaces where current plans say alternative to. Tobi's sampled narrative excerpts otherwise agree with current copy; no additional body mismatch is established from those samples.

**Recommendation:** Keep the four MP4s labelled stale silent references. After the later copy decision, regenerate ads from approved plans and review their complete captions and timing before using them as current deliverables. Do not treat equal durations, a matching hook, metadata status ready or four sampled frames as render certification. No new rendering is requested by this audit.

**Evidence:** [reference/story/family-audit-batch-02-2026-12-18/existing-media.json:3](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-02-2026-12-18/existing-media.json:3>); [reference/story/family-audit-batch-02-2026-12-18/existing-media.json:28](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-02-2026-12-18/existing-media.json:28>); [reference/story/family-audit-batch-02-2026-12-18/existing-media.json:53](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-02-2026-12-18/existing-media.json:53>); [reference/story/family-audit-batch-02-2026-12-18/existing-media.json:78](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-02-2026-12-18/existing-media.json:78>); [content/story/ads.json:35](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:35>); [content/story/ads.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:120>); [content/story/ads.json:200](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:200>); [content/story/ads.json:275](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:275>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-folake.9x16.r360-sheet.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-folake.9x16.r360-sheet.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-ife.9x16.r360-sheet.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-ife.9x16.r360-sheet.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-kunle.9x16.r360-sheet.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-kunle.9x16.r360-sheet.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-tobi.9x16.r360-sheet.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-tobi.9x16.r360-sheet.jpg>)

### adeniran-12 · P3 · non-rendered authored notes; catalogue/media provenance

The internal Frigate note still says the cat is the subject, although current narration is a parts delivery. The no-QA-screenshot-gaps note refers to origin/main, whereas published app-media entries for most used apps have shot:null. Those are different evidence layers, not proof the upstream screenshots never existed. Only AnythingLLM, Immich and HortusFox among the used apps have published shots, depicting an empty chat, welcome library and dashboard rather than these family actions.

**Recommendation:** Later update the stale cat note and distinguish upstream QA references, published app screenshots, tour captures and actual action evidence. Keep this as an internal provenance correction; do not report the cat as rendered dialogue or claim the current tours operate real apps.

**Evidence:** [content/families/adeniran.json:945](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:945>); [content/families/adeniran.json:950](</home/liam/devel/ci/CI-Virtual-Home/content/families/adeniran.json:950>); [content/story/catalog-apps.json:15](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:15>); [content/story/app-media.json:47](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:47>); [content/story/app-media.json:1168](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:1168>); [assets/story/runtime.ts:27](</home/liam/devel/ci/CI-Virtual-Home/assets/story/runtime.ts:27>); [assets/story/app-stories.ts:69](</home/liam/devel/ci/CI-Virtual-Home/assets/story/app-stories.ts:69>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A delivery up the timber steps | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Revise | Describe arriving inside after carrying the parcel upstairs; retain the route and action. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Tobi | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the cooperative setup wording. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep; do not turn the illustration into hardware-operation proof. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the short sequence. |
| 05 `ftue-pick` | Pick the first agent and apps | [Paperless-ngx](https://hub.ci.computer/store/paperless), [Gitea](https://hub.ci.computer/store/gitea) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Revise | Briefly bridge installation and the return to messaging, then frame later scenes as moments across the week. |
| 06 `ftue-hello` | Marlow says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Folake | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use generic agent wording and a brief after-pairing context; preserve the chat-service note. |
| 07 `living-books` | Thursday’s invoice deadline | [Akaunting](https://hub.ci.computer/store/akaunting) | Folake | invoicing, expenses, customers and profit and loss for a small business | The living room; medium view of mid century sofa | mid century sofa; caption navigation only | Revise | Have her check a draft practice invoice before Thursday, or soften the hook; retain a task-specific QuickBooks comparison. |
| 08 `living-music` | Kunle plays the choir album | [Navidrome](https://hub.ci.computer/store/navidrome) | Kunle | stream your own music collection to any device | The living room; wide view of mid century sofa | mid century sofa; caption navigation only | Keep | Keep the existing-recording wording and task-specific comparison. |
| 09 `living-paper` | A shoebox of till receipts | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Folake | scan and file your paperwork; it reads every page, tags it and makes it searchable | The living room; close view of core | core; caption navigation only | Revise | Describe imported scans and Folake checking their document tags before retrieving a receipt. |
| 10 `living-marlow` | Marlow drafts a client reply | [Hermes](https://hub.ci.computer/store/ci-hermes) | Folake | an agent that connects to chat apps, email and more from one self-hosted app | The living room; wide view of room | room; caption navigation only | Revise | Replace the agent's personal name with generic wording and preserve manual review/send and channel disclosure. |
| 11 `green-revision` | Ife gets unstuck in chemistry | [Obsidian](https://hub.ci.computer/store/obsidian), [AnythingLLM](https://hub.ci.computer/store/anything-llm) | Folake | the Obsidian note app in your browser; notes stay as local Markdown files | Ife’s green bedroom; medium view of writing desk | writing desk; caption navigation only | Verify | Keep the adult-operated check and describe opening the two tools separately; leave installed-model questions under Verify. |
| 12 `green-lookup` | Why does the lake rise? | [Readeck](https://hub.ci.computer/store/readeck) | Ife | save articles to read later without a hosted bookmarking service | Ife’s green bedroom; close view of writing desk | writing desk; caption navigation only | Keep | Keep she saved; preserve the distinction between a saved article and current measurements. |
| 13 `green-translate` | Does the postcard still make sense? | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Ife | translate text and documents on your own Core | Ife’s green bedroom; medium view of writing desk | writing desk; caption navigation only | Keep | Keep the downloaded-model condition and Ife's own judgement. |
| 14 `kitchen-fridge` | Ife dates the leftover chicken | [HomeHub](https://hub.ci.computer/store/homehub) | Ife | a shared household hub with shopping, chores, a recipe book and an expiry tracker | The kitchen; close view of fridge | fridge; caption navigation only | Revise | Make the payoff checking the recorded date when the family plans lunch. |
| 15 `kitchen-market` | Melon seeds for gran’s egusi | [Grocy](https://hub.ci.computer/store/grocy) | Tobi | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; medium view of kitchen island | kitchen island; caption navigation only | Keep | Keep Tobi checking the recipe and adding melon seeds. Do not invent catalogue purchases or cross-app syncing. |
| 16 `kitchen-hours` | A receipt for the new probe | [Akaunting](https://hub.ci.computer/store/akaunting) | Folake | invoicing, expenses, customers and profit and loss for a small business | The kitchen; close view of kitchen island | kitchen island; caption navigation only | Revise | Identify Kunle's contract records and keep Folake's own practice accounts separate; avoid tax-treatment claims. |
| 17 `garage-repos` | Kunle files a bug against himself | [Gitea](https://hub.ci.computer/store/gitea) | Kunle | host private Git repositories, pull requests and issues on your Core | Kunle’s garage bench; medium view of room | room; caption navigation only | Keep | Keep the narrated issue task and existing anchor; do not call the current view a visible Gitea result. |
| 18 `garage-tilly` | The same test fails twice | [Hermes](https://hub.ci.computer/store/ci-hermes) | Kunle | an agent that connects to chat apps, email and more from one self-hosted app | Kunle’s garage bench; wide view of room | room; caption navigation only | Revise | Use generic agent wording while retaining Kunle reading and sending the question himself. |
| 19 `garage-ride` | How far was the ride? | [Endurain](https://hub.ci.computer/store/endurain), [Wingfit](https://hub.ci.computer/store/wingfit) | Kunle | track runs, rides and gear and see your fitness stats on your own server | Kunle’s garage bench; medium view of bicycle | bicycle; caption navigation only | Keep | Keep the distinct tasks. If expanded, say the ride was separately recorded/imported; do not invent Wingfit synchronization or health outcomes. |
| 20 `loft-play` | Tobi opens Steam on the Core | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Tobi | run Steam on your Core and play it in a browser on a screen in the house | Tobi’s loft; medium view of headboard bed | headboard bed; caption navigation only | Keep | Keep the browser/account wording, existing bed anchor and absence of game titles, speed claims or catalogue parity. |
| 21 `loft-photos` | Tobi finds the lake pictures | [Immich](https://hub.ci.computer/store/immich) | Tobi | back up, search and organise your family photos and videos | Tobi’s loft; wide view of headboard bed | headboard bed; caption navigation only | Keep | Keep the retrieval task. Do not add automatic family/aunt access; any future sharing should be Tobi's explicit choice. |
| 22 `garden-drive` | Did the parts arrive? | [Frigate](https://hub.ci.computer/store/frigate) | Kunle | a local video recorder with object detection for your IP cameras | Out front; wide view of driveway | driveway; caption navigation only | Verify | Frame it as review of an already saved camera clip and leave installation/recording questions under Verify. |
| 23 `garden-planters` | Ife waters the lavender | [HortusFox](https://hub.ci.computer/store/hortusfox) | Ife | track your plants, watering and care history across rooms and beds | Out front; medium view of planter | planter; caption navigation only | Keep | Keep the plant and manual log; let the general weekly framing handle chronology without moving this stop. |
| 24 `outro-street` | From the garage to the loft | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Revise | Connect the family benefit to seeing the Core, retaining the existing destination. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A delivery up the timber steps

`ftue-delivery` · **Revise**

**Current caption:** Kunle carries the parcel in from the top step. Folake clears a space on the living room credenza.

| Check | Assessment |
| --- | --- |
| Character | Kunle carrying the parcel while Folake makes space is natural shared setup. |
| App | Arrival story; no app capability is claimed. |
| Scene | 01 desktop/mobile show the interior passage and kitchen; timber steps exist but are offscreen in these frames. |
| Issue | The hook emphasizes an exterior view the sampled moment does not supply. |
| Recommendation | Describe arriving inside after carrying the parcel upstairs; retain the route and action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Ife reads the guide aloud while Tobi lifts the Core out.

| Check | Assessment |
| --- | --- |
| Character | Seventeen-year-old Tobi and fifteen-year-old Ife can share unboxing and reading the guide. |
| App | No app-operation claim. |
| Scene | 02 desktop/mobile show the Core on its living-room surface; packaging and people remain narrated. |
| Issue | No editorial contradiction; the image does not certify box contents. |
| Recommendation | Keep the cooperative setup wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Tobi plugs in the cable, and Folake presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Tobi and Folake share simple setup tasks. |
| App | Uses the existing Core setup story in the correct order. |
| Scene | 03 desktop/mobile focus on the Core; the narrated cable/button actions are not live hardware tests. |
| Issue | No additional copy contradiction found. |
| Recommendation | Keep; do not turn the illustration into hardware-operation proof. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** On the couch, Kunle joins the Core’s own network from his phone’s Wi-Fi settings, then picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Kunle choosing Wi-Fi on a phone is ordinary household setup. |
| App | The steps distinguish joining the Core network from selecting home Wi-Fi. |
| Scene | 04 shows the Core; desktop includes the scripted phone rows, while mobile prioritizes the caption. |
| Issue | No scene or role contradiction; no real phone/network operation was verified. |
| Recommendation | Keep the short sequence. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick` · **Revise**

**Current caption:** In the Companion Hub store, Folake picks Hermes and Paperless-ngx, and Kunle adds Gitea. Then the family walks away.

| Check | Assessment |
| --- | --- |
| Character | Paperless for Folake and Gitea for Kunle suit their work. |
| App | Hermes and the named apps are existing catalogue products; store selection is not completed channel configuration. |
| Scene | 05 desktop/mobile show the Core and readable app/setup copy. |
| Issue | Walking away is followed immediately by a first message, without a return/install bridge. |
| Recommendation | Briefly bridge installation and the return to messaging, then frame later scenes as moments across the week. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/05-mobile.jpg>) |

### 06 · Marlow says hello

`ftue-hello` · **Revise**

**Current caption:** Folake sends her first chat message to Marlow, the agent she named. Marlow replies from the Core.

**Agent dialogue (current source):** Hello, Folake. I am Marlow. What shall we write first?

| Check | Assessment |
| --- | --- |
| Character | A first greeting suits Folake, though it is not yet a useful bookkeeping example. |
| App | A paired Hermes channel can supply the reply; its local runtime does not make the channel local. |
| Scene | 06 is a Core/context card, not a live chat session. |
| Issue | The title, narration and dialogue introduce a personal agent name; pairing remains unverified. |
| Recommendation | Use generic agent wording and a brief after-pairing context; preserve the chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/06-mobile.jpg>) |

### 07 · Thursday’s invoice deadline

`living-books` · **Revise**

**Current caption:** Folake used to invoice clients in QuickBooks. From the couch, she opens Akaunting. The books sit on her living room Core.

| Check | Assessment |
| --- | --- |
| Character | Billing for her own practice is a good use for Folake; client ledgers are a separate responsibility. |
| App | Akaunting fits invoice work, within the installed edition's scope. |
| Scene | 07 shows the couch and coffee table; there is no invoice screen or transaction. |
| Issue | The deadline has no concrete payoff and the books' business ownership is vague. |
| Recommendation | Have her check a draft practice invoice before Thursday, or soften the hook; retain a task-specific QuickBooks comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/07-mobile.jpg>) |

### 08 · Kunle plays the choir album

`living-music` · **Keep**

**Current caption:** Kunle stretches out on the couch. Navidrome streams an old recording of Folake’s choir from the Core to his phone.

| Check | Assessment |
| --- | --- |
| Character | Kunle enjoying Folake's choir recording adds affectionate leisure beyond work. |
| App | Streaming an existing audio file is a sound Navidrome use; no Spotify catalogue entitlement is implied. |
| Scene | 08 supports the couch setting; phone playback is narrated rather than shown operating. |
| Issue | No substantive editorial contradiction. |
| Recommendation | Keep the existing-recording wording and task-specific comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/08-mobile.jpg>) |

### 09 · A shoebox of till receipts

`living-paper` · **Revise**

**Current caption:** Folake scans a client’s receipts into Paperless-ngx. It reads and tags each page on the Core. She can search by shop name.

| Check | Assessment |
| --- | --- |
| Character | Receipt archiving and shop-name retrieval fit Folake's bookkeeping. |
| App | OCR/search fit Paperless; document tags need configured matching and review. |
| Scene | 09 full desktop shows the Core and surface, without scanner, receipts or app results. |
| Issue | Each-page tagging sounds automatic and guaranteed. |
| Recommendation | Describe imported scans and Folake checking their document tags before retrieving a receipt. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/09-mobile.jpg>) |

### 10 · Marlow drafts a client reply

`living-marlow` · **Revise**

**Current caption:** A client asks when the year end figures will be ready. Folake tells Marlow the date, and Marlow drafts the reply. Folake reads it and sends it herself.

**Agent dialogue (current source):** Here is the reply. Please read it, then send it yourself.

| Check | Assessment |
| --- | --- |
| Character | Folake supplies the date, reviews the draft and sends it; that correctly preserves her judgement. |
| App | Hermes drafting from typed notes is plausible; no automatic access to accounting records is claimed. |
| Scene | 10 shows living-room context, without a live reply editor. |
| Issue | Personal agent identity persists in title/body; the paired messaging setup is not demonstrated. |
| Recommendation | Replace the agent's personal name with generic wording and preserve manual review/send and channel disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/10-mobile.jpg>) |

### 11 · Ife gets unstuck in chemistry

`green-revision` · **Verify**

**Current caption:** Ife keeps chemistry notes in Obsidian. Folake asks a local model in AnythingLLM about moles, then they check the answer against the textbook.

| Check | Assessment |
| --- | --- |
| Character | Folake is correctly the adult operator while Ife studies chemistry; checking a textbook is useful shared learning. |
| App | Obsidian notes and an AnythingLLM question are distinct plausible tasks. The actual local provider/workspace is unverified. |
| Scene | 11 desktop/mobile show the green bedroom writing desk and both app labels; no notes or chat are operating onscreen. |
| Issue | Local-model setup needs evidence; co-listing the apps must not become an automatic-vault-access claim. |
| Recommendation | Keep the adult-operated check and describe opening the two tools separately; leave installed-model questions under Verify. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/11-mobile.jpg>) |

### 12 · Why does the lake rise?

`green-lookup` · **Keep**

**Current caption:** At her desk, Ife opens Readeck. She reads an article she saved on the Core about what happens to the lake after rain.

| Check | Assessment |
| --- | --- |
| Character | A saved article about the nearby lake suits Ife's age and curiosity. |
| App | Reading a previously saved article fits Readeck and the Instapaper task mapping. |
| Scene | 12 shows her desk, not a displayed article or flood-measuring instrument. |
| Issue | No false recovery or live lake-data claim. |
| Recommendation | Keep she saved; preserve the distinction between a saved article and current measurements. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/12-mobile.jpg>) |

### 13 · Does the postcard still make sense?

`green-translate` · **Keep**

**Current caption:** Ife writes her postcard in German. With the language models downloaded, she uses LibreTranslate on the Core to check what it says in English.

| Check | Assessment |
| --- | --- |
| Character | Writing and checking a German postcard is plausible school/language practice, without an invented cultural biography. |
| App | LibreTranslate text translation after model downloads fits; back-translation is a check rather than proof of accuracy. |
| Scene | 13 shows the writing desk; the postcard and translated output are narrated. |
| Issue | No substantive contradiction or claim of a flawless translation. |
| Recommendation | Keep the downloaded-model condition and Ife's own judgement. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/13-mobile.jpg>) |

### 14 · Ife dates the leftover chicken

`kitchen-fridge` · **Revise**

**Current caption:** A tray of baked chicken goes into the fridge on Tuesday. Ife enters it in the HomeHub expiry tracker, so Wednesday’s lunch gets eaten before it turns.

| Check | Assessment |
| --- | --- |
| Character | Recording leftovers is an ordinary contribution for fifteen-year-old Ife. |
| App | HomeHub's household expiry tracker fits; it does not establish the stated later outcome. |
| Scene | 14 desktop/mobile show the fridge; no tray contents, sensor or expiry interface is demonstrated. |
| Issue | Entering a date is treated as ensuring lunch is eaten before spoilage. |
| Recommendation | Make the payoff checking the recorded date when the family plans lunch. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/14-mobile.jpg>) |

### 15 · Melon seeds for gran’s egusi

`kitchen-market` · **Keep**

**Current caption:** At the island, Tobi checks his gran’s egusi recipe in Grocy. He adds melon seeds to the family shopping list.

| Check | Assessment |
| --- | --- |
| Character | Tobi helping with his gran's recipe gives him a believable interest alongside gaming. |
| App | Grocy recipes and a shopping-list item fit; this is distinct from HomeHub's leftover record. |
| Scene | 15 shows the kitchen island and stools, not a visible recipe or a bag of seeds. |
| Issue | No editorial contradiction; the family recipe is explicitly authored, not inferred from their names. |
| Recommendation | Keep Tobi checking the recipe and adding melon seeds. Do not invent catalogue purchases or cross-app syncing. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/15-mobile.jpg>) |

### 16 · A receipt for the new probe

`kitchen-hours` · **Revise**

**Current caption:** Over breakfast at the island, Kunle hands Folake the receipt for an oscilloscope probe. She records it in Akaunting as a contract expense.

| Check | Assessment |
| --- | --- |
| Character | A firmware contractor's probe receipt and a bookkeeper's help are credible. |
| App | Recording an expense fits Akaunting; whose business record is being edited needs clarity. |
| Scene | 16 shows the island; the probe and receipt are offscreen story details, not present test equipment. |
| Issue | Contract expense leaves account/business ownership unclear beside Folake's practice billing. |
| Recommendation | Identify Kunle's contract records and keep Folake's own practice accounts separate; avoid tax-treatment claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/16-mobile.jpg>) |

### 17 · Kunle files a bug against himself

`garage-repos` · **Keep**

**Current caption:** Kunle spots a bug in his test script at the garage bench. He opens a Gitea issue alongside the code on the Core.

| Check | Assessment |
| --- | --- |
| Character | Logging his own test-script bug is precise, credible firmware work. |
| App | Gitea issues alongside a repository fit. No CI runner, automatic fix or GitHub synchronization is claimed. |
| Scene | 17 full desktop includes the bench at right; mobile shows floor/door and a bicycle edge, leaving the bench offscreen. Neither shows a computer or issue UI. |
| Issue | The garage is context rather than a literal software demonstration; this is not a reason to change the scene. |
| Recommendation | Keep the narrated issue task and existing anchor; do not call the current view a visible Gitea result. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/17-mobile.jpg>) |

### 18 · The same test fails twice

`garage-tilly` · **Revise**

**Current caption:** Kunle describes the failed test to Tilly. Tilly drafts a question for the client. Kunle reads it and sends it himself.

**Agent dialogue (current source):** The question is drafted. Read it first, then send it yourself.

| Check | Assessment |
| --- | --- |
| Character | Kunle describing a repeat failure and reviewing a client question fits his professional responsibility. |
| App | Drafting from his description fits Hermes without promising code diagnosis or repairs. |
| Scene | 18 supports garage/workbench context; no test run or sent message is demonstrated. |
| Issue | The agent has a personal source identity; the second parent's channel access remains unverified. |
| Recommendation | Use generic agent wording while retaining Kunle reading and sending the question himself. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/18-mobile.jpg>) |

### 19 · How far was the ride?

`garage-ride` · **Keep**

**Current caption:** Kunle logs the distance in Wingfit back in the garage. In Endurain he compares today’s ride with his last lap of the lake.

| Check | Assessment |
| --- | --- |
| Character | Cycling gives Kunle a concrete leisure interest beyond his contracting work. |
| App | Wingfit distance logging and Endurain comparison of recorded/imported rides fit as separate tasks; no transfer is asserted. |
| Scene | 19 desktop/mobile clearly show the bicycle. |
| Issue | No necessary contradiction. Availability of today's Endurain record is an ordinary input precondition, not a demonstrated integration. |
| Recommendation | Keep the distinct tasks. If expanded, say the ride was separately recorded/imported; do not invent Wingfit synchronization or health outcomes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/19-mobile.jpg>) |

### 20 · Tobi opens Steam on the Core

`loft-play` · **Keep**

**Current caption:** After lessons, Tobi opens Steam in a browser on his laptop. Steam Headless runs the session on the Core, and his Valve account keeps the library.

| Check | Assessment |
| --- | --- |
| Character | After-lesson gaming fits seventeen-year-old Tobi. |
| App | Steam Headless browser access and the Valve-account boundary fit the catalogue. Installed GPU/game performance is unverified and no performance claim is made. |
| Scene | 20 full desktop and mobile show the loft bed, without a laptop or fixed screen. Portable-laptop use is narrated; the source already acknowledges this setting. |
| Issue | No editorial contradiction; Keep does not certify Core gaming performance or show a session operating. |
| Recommendation | Keep the browser/account wording, existing bed anchor and absence of game titles, speed claims or catalogue parity. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/20-mobile.jpg>) |

### 21 · Tobi finds the lake pictures

`loft-photos` · **Keep**

**Current caption:** His aunt asks to see last summer at the lake. Tobi finds the pictures by searching Immich, which sorted them on the Core.

| Check | Assessment |
| --- | --- |
| Character | Tobi finding family lake photos for his aunt is a warm, plausible second interest. |
| App | Finding previously stored photos fits Immich. The text does not claim his aunt automatically sees a private backup. |
| Scene | 21 shows loft/bedroom context, not the photos or an Immich search result. |
| Issue | No actual backup-to-sharing conflation is present. |
| Recommendation | Keep the retrieval task. Do not add automatic family/aunt access; any future sharing should be Tobi's explicit choice. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/21-mobile.jpg>) |

### 22 · Did the parts arrive?

`garden-drive` · **Verify**

**Current caption:** Kunle checks the driveway footage in Frigate for a parts delivery. He sees the courier leave the parcel behind a planter.

| Check | Assessment |
| --- | --- |
| Character | Checking a parts delivery connects naturally to Kunle's work. |
| App | Recorded-footage review fits a configured Frigate installation; camera and retained recording are unverified. |
| Scene | 22 shows drive/street and planted exterior context; no courier, parcel, recording or camera operation is visible. |
| Issue | The scripted delivery result must not be treated as evidence of camera coverage or parcel detection. |
| Recommendation | Frame it as review of an already saved camera clip and leave installation/recording questions under Verify. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/22-mobile.jpg>) |

### 23 · Ife waters the lavender

`garden-planters` · **Keep**

**Current caption:** Ife waters the lavender before school. She logs Wednesday’s watering in HortusFox so she can check the date next time.

| Check | Assessment |
| --- | --- |
| Character | Ife recording her own watering is credible responsibility and curiosity. |
| App | Plant-care history fits HortusFox without promising automatic watering or a care decision. |
| Scene | 23 full desktop visibly shows purple lavender in the planter; mobile emphasizes its box/foliage with blooms partly at the top. House data also names lavender. |
| Issue | The plant/context match is supported. Before-school timing belongs to a weekly vignette, not the afternoon that preceded it in room order. |
| Recommendation | Keep the plant and manual log; let the general weekly framing handle chronology without moving this stop. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/23-mobile.jpg>) |

### 24 · From the garage to the loft

`outro-street` · **Revise**

**Current caption:** From the garage, Kunle saves his code on the living room Core. In the loft, Tobi uses the same Core for games.

| Check | Assessment |
| --- | --- |
| Character | Kunle and Tobi sharing one Core is coherent; a fuller household recap could include Folake and Ife. |
| App | No new app capability is added. |
| Scene | 24 desktop/mobile show the exterior, appropriate for a closing recap. |
| Issue | The final text/button sequence leads verbally to apps but actually links to the Core. |
| Recommendation | Connect the family benefit to seeing the Core, retaining the existing destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/24-mobile.jpg>) |

## Closing review

**Current closing:** Your invoices, code and homework can live on a Companion Core in your own home. Start in the Companion Hub store, and pick your first apps.

**Revise:** The household benefit is appropriate, but Start in the Companion Hub store does not lead naturally to the existing See Companion Core button. The outro mentions only Kunle's code and Tobi's games, omitting the other two people's work/study from the last recap.

**Recommendation:** End with the family's work, study and leisure on the Core and invite the visitor to see that Core. Retain the existing button URL and task-specific app links; do not add savings, universal privacy or feature-parity promises.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Thursday’s invoice deadline

`adeniran-scene-01-living-books` · 15.07 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| living-books | Folake used to invoice clients in QuickBooks. From the couch, she opens Akaunting. The books sit on her living room Core. |

**Issue:** The exact one-part script inherits the invoice-deadline hook but only opens Akaunting. The QuickBooks chip fits practice billing, not unspecified complete client accounts. The Buy Companion Core end card and scripted-scene disclosure fit.

**Recommendation:** Add a concrete draft-invoice check or soften the hook; identify her practice billing. Preserve the existing app, scene and Core destination.

### 02 · Why does the lake rise?

`adeniran-scene-02-green-lookup` · 15.87 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| green-lookup | At her desk, Ife opens Readeck. She reads an article she saved on the Core about what happens to the lake after rain. |

**Issue:** Ife, the saved lake article, Readeck/Instapaper chips and Download Companion ending form a coherent standalone example. The desk context does not show an article operating.

**Recommendation:** Keep the saved-article wording and scripted-scene disclosure; no live lake information or app-operation claim.

### 03 · Kunle files a bug against himself

`adeniran-scene-03-garage-repos` · 15.87 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| garage-repos | Kunle spots a bug in his test script at the garage bench. He opens a Gitea issue alongside the code on the Core. |

**Issue:** Kunle's test-script issue, Gitea/GitHub comparison and Core ending fit. The mobile garage crop does not show the bench or a computer; it remains setting rather than a live software result.

**Recommendation:** Keep the issue task and task-specific comparison, with existing scripted-scene disclosure and no CI/fix claims.

### 04 · Tobi opens Steam on the Core

`adeniran-scene-04-loft-play` · 17.07 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| loft-play | After lessons, Tobi opens Steam in a browser on his laptop. Steam Headless runs the session on the Core, and his Valve account keeps the library. |

**Issue:** The one-part narration retains Tobi's age-appropriate after-lesson context and Valve library boundary. The GeForce Now chip is scoped by the described home session; the bed is context, not a visible gaming display. Download Companion is an intentional alternative end destination.

**Recommendation:** Keep browser/session/account wording and scripted disclosure. Leave hardware/game compatibility under Verify if any stronger claim is proposed.

### 05 · Kunle plays the choir album

`adeniran-scene-05-living-music` · 15.00 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| living-music | Kunle stretches out on the couch. Navidrome streams an old recording of Folake’s choir from the Core to his phone. |

**Issue:** Kunle playing an existing recording of Folake's choir fits Navidrome, the couch and the Spotify task comparison. The Core ending adds no unsupported capability.

**Recommendation:** Keep the own-recording example; do not imply access to Spotify's catalogue or demonstrate playback that is not shown.

### 06 · A shoebox of till receipts

`adeniran-scene-06-living-paper` · 15.47 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| living-paper | Folake scans a client’s receipts into Paperless-ngx. It reads and tags each page on the Core. She can search by shop name. |

**Issue:** The exact narration repeats automatic each-page tagging. Paperless/Google Drive chips concern receipt archiving, while the image only supplies Core context. The Download Companion end disclosure correctly says this is scripted.

**Recommendation:** Make imported scans, searchable OCR and Folake's tag check the action; avoid a guarantee or scanner-in-the-Core implication.

### 07 · Marlow drafts a client reply

`adeniran-scene-07-living-marlow` · 17.87 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| living-marlow | A client asks when the year end figures will be ready. Folake tells Marlow the date, and Marlow drafts the reply. Folake reads it and sends it herself. |

**Issue:** The hook and one-part narration explicitly name the agent despite the generic UI label. Folake supplies the date and sends the reply, which is sound. Unlike the full stop, the extracted part does not carry its chat-service note; the attribution end card does not establish a local messaging channel.

**Recommendation:** Use generic agent wording, retain Folake's review/send action and keep the chosen-channel boundary in later short-copy treatment. Preserve Hermes attribution and Core CTA without implying the reply or accounting access was demonstrated.

### 08 · Ife gets unstuck in chemistry

`adeniran-scene-08-green-revision` · 15.87 s · **Verify**

| Source stop | Current caption |
| --- | --- |
| green-revision | Ife keeps chemistry notes in Obsidian. Folake asks a local model in AnythingLLM about moles, then they check the answer against the textbook. |

**Issue:** The adult-operated chemistry question and textbook check are good. The main chips identify Obsidian/Notion while the narration assigns the model answer to AnythingLLM; these are separate tools, not evidence Obsidian answers questions or automatically shares notes. The installed local provider is unverified.

**Recommendation:** Keep the two tasks explicitly separate and the local-model condition. Preserve the Download Companion ending and avoid stronger privacy or vault-integration claims until configuration is evidenced.

### 09 · Does the postcard still make sense?

`adeniran-scene-09-green-translate` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| green-translate | Ife writes her postcard in German. With the language models downloaded, she uses LibreTranslate on the Core to check what it says in English. |

**Issue:** Ife checking her German postcard in English fits LibreTranslate and the writing-desk setting. Downloaded models are explicitly stated; no fluent/perfect translation claim accompanies the Google Translate chip or Core ending.

**Recommendation:** Keep the limited checking task and prerequisite, leaving editorial judgement with Ife.

### 10 · Ife dates the leftover chicken

`adeniran-scene-10-kitchen-fridge` · 17.47 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| kitchen-fridge | A tray of baked chicken goes into the fridge on Tuesday. Ife enters it in the HomeHub expiry tracker, so Wednesday’s lunch gets eaten before it turns. |

**Issue:** The HomeHub/Cozi example fits Ife and the fridge but the exact narration guarantees a later consumption/spoilage outcome from a date entry. Tuesday/Wednesday are coherent within this standalone cut; no chronology rewrite is needed here.

**Recommendation:** Make the benefit a recorded date the family checks when choosing lunch. Retain the Download Companion ending and scripted disclosure.

## Character ads

### Folake · adeniran-folake

**Current hook:** Thursday’s invoice deadline

**Current captions:** Folake used to invoice clients in QuickBooks. From the couch, she opens Akaunting. The books sit on her living room Core.

**Revise:** The current one-beat plan needs an invoice action and business scope. Separately, the legacy silent 360x640 MP4 is stale by hash and visibly says Folake closes the month, with clients' invoices/other people's books captions, rather than the current deadline and invoice-clients wording. The old comparison says replaces QuickBooks; the current plan says alternative to QuickBooks.

**Recommendation:** Resolve practice billing versus clients' records in copy first; later regenerate from the approved current ad plan. Keep the old MP4 as a labelled reference, not proof of the revised script or Akaunting operation.

### Kunle · adeniran-kunle

**Current hook:** Kunle files a bug against himself

**Current captions:** Kunle spots a bug in his test script at the garage bench. He opens a Gitea issue alongside the code on the Core.

**Verify:** The current issue-filing plan is editorially sound. The legacy MP4 has a stale hash and sampled captions with older wording about the issue and code sitting together on the Core; its replaces GitHub chip differs from the current alternative label. The garage imagery does not show software operating.

**Recommendation:** Keep the current task; later regenerate/review the render against the approved plan. Verify media freshness separately from app fit and do not infer a live bug filing from the image.

### Tobi · adeniran-tobi

**Current hook:** Tobi opens Steam on the Core

**Current captions:** After lessons, Tobi opens Steam in a browser on his laptop. Steam Headless runs the session on the Core, and his Valve account keeps the library.

**Verify:** The current plan is editorially sound, and the old sampled hook, laptop narration and Valve-library boundary agree. Its plan hash is nevertheless stale and its replaces GeForce Now chip differs from the current alternative label. No additional sampled body mismatch or gaming-performance proof is established.

**Recommendation:** Keep the current task/account boundary. Verify a future render against the approved plan rather than approving this stale silent reference from a matching hook or duration; make no stronger hardware claim.

### Ife · adeniran-ife

**Current hook:** Why does the lake rise?

**Current captions:** At her desk, Ife opens Readeck. She reads an article she saved on the Core about what happens to the lake after rain.

**Verify:** The current lake-article plan fits Ife and Readeck. The legacy MP4 has both a stale hash and the visibly older Ife reads a saved article hook, older saved-article sentence order, and replaces Instapaper wording. It is not a current render of Why does the lake rise?.

**Recommendation:** Keep the current saved-reading task and later regenerate/review the approved plan. Preserve the old clip only as a labelled reference; the desk image is not article retrieval evidence.

**Existing stale reference:** [Open video](</home/liam/devel/ci/CI-Virtual-Home/video/ads/adeniran-tobi.9x16.r360.mp4>). Silent 360 × 640 video; its recorded plan hash differs from today’s plan. [Extracted reference frames](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-tobi.9x16.r360-sheet.jpg>).

**Existing stale reference:** [Open video](</home/liam/devel/ci/CI-Virtual-Home/video/ads/adeniran-ife.9x16.r360.mp4>). Silent 360 × 640 video; its recorded plan hash differs from today’s plan. [Extracted reference frames](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-ife.9x16.r360-sheet.jpg>).

**Existing stale reference:** [Open video](</home/liam/devel/ci/CI-Virtual-Home/video/ads/adeniran-folake.9x16.r360.mp4>). Silent 360 × 640 video; its recorded plan hash differs from today’s plan. [Extracted reference frames](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-folake.9x16.r360-sheet.jpg>).

**Existing stale reference:** [Open video](</home/liam/devel/ci/CI-Virtual-Home/video/ads/adeniran-kunle.9x16.r360.mp4>). Silent 360 × 640 video; its recorded plan hash differs from today’s plan. [Extracted reference frames](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/video-frames/adeniran-kunle.9x16.r360-sheet.jpg>).

## Short-film selection

**Revise:** The eight selected parts are ftue-delivery, ftue-plug-in, ftue-hello, living-books, green-lookup, garage-repos, loft-play and outro-street, with a baked selection duration of 98.958 seconds. They represent all four people coherently, but inherit the interior-arrival emphasis, named-agent greeting, invoice hook without an action and closing mismatch. Setup is abbreviated, so the first greeting needs a short after-setup context. Estimated timing and an empty runtime audio map are not a reviewed audiovisual master.

**Recommendation:** Preserve all existing selections, camera paths and interactions. Apply the arrival, generic-agent, concrete-invoice and Core-ending copy recommendations, with a brief setup bridge. After a later approved copy pass, regenerate derived text/timing and review actual media separately; do not describe these ten derived scene cuts as existing 18-second UnCloud masters.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Kunle carries the parcel in from the top step. Folake clears a space on the living room credenza. |
| ftue-plug-in | Tobi plugs in the cable, and Folake presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Folake sends her first chat message to Marlow, the agent she named. Marlow replies from the Core. |
| living-books | Folake used to invoice clients in QuickBooks. From the couch, she opens Akaunting. The books sit on her living room Core. |
| green-lookup | At her desk, Ife opens Readeck. She reads an article she saved on the Core about what happens to the lake after rain. |
| garage-repos | Kunle spots a bug in his test script at the garage bench. He opens a Gitea issue alongside the code on the Core. |
| loft-play | After lessons, Tobi opens Steam in a browser on his laptop. Steam Headless runs the session on the Core, and his Valve account keeps the library. |
| outro-street | From the garage, Kunle saves his code on the living room Core. In the loft, Tobi uses the same Core for games. |

## Recommended next update

- Remove inherited personal agent identities and traits from approved source copy and casting inputs, while keeping product names, functional limits and all existing IDs/routes.
- Resolve Folake's invoice action and the ownership of practice/client/Kunle records. Keep the existing app mappings and verify paid professional-accounting boundaries before any broader claim.
- Qualify receipt tagging and HomeHub's leftover payoff; preserve human checks and choices.
- Add a light installation/weekly-moments bridge and align the closing with its existing Core destination; avoid rewriting every sound vignette.
- Keep messaging trust/provider choices and driveway camera/recording setup under Verify. No installed-version or device question blocks completion of this editorial audit.
- Correct internal provenance notes. After later copy approval, refresh derived scripts and separately regenerate/review stale character ads; preserve the legacy references and do not claim numbered scene-cut masters exist.

## Product evidence

- [Akaunting on-premise plans](https://akaunting.com/hc/docs/getting-started/plans/on-premise-pricing-plans/): Self-hosted invoicing and everyday bookkeeping are appropriate; free Standard and paid editions serve different business needs, including accountants. This does not establish the Hub package's company entitlements, enabled add-ons, client separation or parity with QuickBooks/Xero. No price or savings calculation is recommended.

- [Akaunting Double-Entry add-on](https://akaunting.com/apps/double-entry): General ledger, manual journals, trial balance and balance sheet are advertised in a separately priced add-on. Ordinary invoice/expense scenes need not claim those features; installing the base app does not prove the add-on is licensed or present.

- [Paperless-ngx basic usage](https://docs.paperless-ngx.com/usage/): Imported scans can be OCRed and searched; tags, correspondents and types attach to documents through configured matching or review. This does not guarantee correct tagging of each receipt page, a connected scanner, local-only OCR configuration or any agent integration in this household.

- [AnythingLLM model configuration](https://docs.anythingllm.com/setup/llm-configuration/overview): AnythingLLM supports local and cloud providers, including workspace overrides of the system model. The local chemistry example is plausible, but the selected installed provider/model and any document access still need configuration evidence; co-listing Obsidian is not proof of a connected vault.

- [HomeHub upstream features](https://github.com/surajverma/homehub): This is a household utility with an expiry tracker, recipes, chores and shopping. It supports the family task; the feature list does not establish food-condition sensing, a fridge integration or a guarantee that a recorded lunch will be eaten. The installed package version was not checked.

- [Frigate getting started](https://docs.frigate.video/guides/getting_started/): A camera stream must be configured and recording enabled to review recorded activity. This establishes the class of task, not this home's camera, retained delivery clip, viewpoint, planter visibility or delivery recognition.

- [Endurain upstream activity inputs](https://github.com/endurain-project/endurain): Activity files can be uploaded manually; outside-service connections are separate options. An already recorded/imported ride can be compared locally. This is not evidence of a Wingfit-to-Endurain connection or the family's installed version.

## Limits

- Only this audit JSON was written. No family source, app mapping, house, scene, camera, interaction, screenshot, build or media asset was changed or generated.
- Visual review used both supplied 24-stop contact sheets, plus full frames 01 desktop/mobile, 09 desktop, 14 mobile, 17 desktop/mobile, 20 desktop, 22 desktop and 23 desktop/mobile under /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/adeniran/. These are sampled stills, not a continuous camera-path or all-frame video review.
- The supplied frames.json has 24 matching source title/body records and 48 JPGs. Its measurements report every card shown and inside the viewport, no horizontal overflow and zero measured target overlap for both layouts. All records have demoPins:0 and hasMore:false; there are no Adeniran -more JPGs. These layout measurements do not determine the editorial verdicts or certify the visibility of every narrated prop.
- The current homes provide caption navigation and any available detail expansion, which change UI rather than operating real apps or 3D props. Adeniran's sampled records expose no dedicated app/prop demo. A visible fridge, desk, bicycle, Core or planter is context, not proof of storage, networking, translation, search, playback, messaging or a camera result.
- Inspected all four supplied four-frame legacy ad sheets under Desktop Batch02/video-frames/. existing-media.json records the exact video/ads/adeniran-{folake,kunle,tobi,ife}.9x16.r360.mp4 paths: each is 360x640 with no audio stream and a nonmatching current plan hash. Visible copy differences are separately recorded in adeniran-11; sampled frames do not establish every caption or transition. The parent inventory reports no numbered Adeniran scene-cut MP4s for this batch.
- The ten video rows review the exact parts text, hook, chips and end fields in /tmp/ci-family-audit-batch-02-scenes.json houses.adeniran.variants, with current estimated durations from 15 to about 17.87 seconds, plus its eight-part film selection. They are derived script plans, not verified current 18-second UnCloud masters. The bake uses estimated durations and voiceSha:null; the inspected current runtime has no audio clips.
- The family has role/work/age records but no authored profile.bio fields, family.day timeline or beat.detail expansions. Those absent optional sections were not invented. Existing app-directory stories were also read: eleven routes use this home, including separate general examples on shared anchors. Their title/action/outcome cards are scripted examples, not additional family events or proof that all those apps are installed. The cycling, skipping, manuals, film and project-note examples need not describe the same day or one continuous task.
- Catalogue and app-media metadata were reviewed for all 17 used/with apps. Seven relevant primary-source entries cover the disputed accounting, OCR, AI, expiry, camera and ride-input boundaries; this is not an independent test of every app. Installed versions, licences, hardware and integrations were not run or verified. Keep means the authored use is editorially plausible, not geometry, real-app or media certification.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/adeniran-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/adeniran-mobile.jpg>)
