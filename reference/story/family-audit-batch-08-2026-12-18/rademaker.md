> Historical audit: recommendations were implemented in the [19 December Rademaker copy update](../family-copy-update-batch-08-2026-12-19/README.md). Images below retain the pre-update captions; the Desktop Batch 08 folder now contains current copy and fresh captures.

# Rademaker · Walk-up Duplex · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 27-stop tour gives a teacher, a developer and two school-age brothers distinct, plausible reasons to use the existing apps. The gallery entrance, Core desk, kitchen, balcony, landing workstation and bedrooms fit the house and captured views. Review covered all 21 detail records, including source-only steps/fact, ten exact derived scene plans, four current character ads and the eight-part film selection. The main changes concern named agent personas, browser-versus-Core storage, the scope of hidden privacy/context claims and the closing invitation. Unknown household configuration is not evidence of a broken app.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Walk-up Duplex |
| Family / source variant | Rademaker · rademaker |
| Estimated construction comparison | $190,000; approximately 107 m² / 1,151 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Four people, one long table, one stair and one Companion Core. |
| Current family introduction | Fernanda plans her lessons at the long table, and Chike works from the landing. Ayaan studies in Bedroom Two while Dmitri plays at the desk by the door. One Companion Core sits there too. |
| Source | [content/families/rademaker.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json) |
| Camera lock | [content/families/rademaker.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=walkup-duplex&family=rademaker) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Fernanda | 44 / parent | secondary school teacher | Fernanda teaches secondary school and plans her lessons at the long table. Her handouts, diagrams and notes are files on the Core, and Clove drafts the letters she rewrites and sends herself. |
| Chike | 42 / parent | backend developer, works from home | Chike builds backend software for a team that works by video and keeps a weekend project on the landing desk. His repositories sit in Forgejo on the Core, and Cassia fills in the forms that he checks and submits himself. |
| Ayaan | 13 / teen | secondary school | Ayaan studies in Bedroom Two. He keeps his history notes with their sources, checks his German against the textbook and listens to his essays read back before he rewrites them. |
| Dmitri | 16 / teen | sixth form | Dmitri is in sixth form, plays Steam from the desk by the door and models in his spare time. His games, his models and his music all run on the Core. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Fernanda supplies a previous letter, checks dates, rewrites the reminder and sends it herself. Chike supplies form details, checks every field and submits himself. Their functional jobs and limits agree with these actions.
- Ayaan checks a translation against a textbook, verifies a history quotation and rewrites his own essay after listening. Translation and speech synthesis are not chat-agent use; his age creates no contradiction here.
- Dmitri’s games, low-poly design work and owned-music playlist fit his established interests. Splitting a present with his brother is a warm family moment; the text explicitly leaves payment to them.
- The Thursday handout and Friday diagram form a coherent lesson sequence. Sunday shopping and weekend project maintenance are separate examples within the closing’s four different days, not a contradictory single-day schedule.
- Both contact sheets and selected full main/More frames support the named furniture and room locations. Ordinary offscreen people, phones, documents and digital actions need not be modeled.
- Steam account/graphics, Joplin client/server, messaging, DNS upstream, Donetick notification and BookLore metadata disclosures already exist. Exact scene parts retain their applicable notes; empty manifest planning notes do not prove a missing rendered caveat.
- Comparisons concern the existing mapped task: handouts, diagrams, repositories, reading, stock, chores and uptime. They do not promise replacement of an entire competing suite or quantified savings.

## Findings and recommendations

### rademaker-01 · P2 · Adult companion profiles; bios; ftue-hello; kitchen-draft; study-permit; author notes; selected film

Both companions still have personal names and personality arrays. Those identities recur in bios, titles, narration, dialogue, More text, source-only steps and an author note. The greeting also instructs the visitor to name the agent. Generic actor badges do not remove this authored identity copy.

**Recommendation:** Remove companion name/personality keys and all self-naming or persona prose. Refer naturally to Hermes, OpenClaw or the agent only where declared. Retain human names, functional jobs/limits, runtime/voice/memory, attribution and stable IDs. Replace the naming step with a bounded first-message action; preserve the adults’ checks and the messaging disclosure.

**Evidence:** [content/families/rademaker.json:95](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:95>); [content/families/rademaker.json:98](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:98>); [content/families/rademaker.json:108](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:108>); [content/families/rademaker.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:120>); [content/families/rademaker.json:123](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:123>); [content/families/rademaker.json:133](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:133>); [content/families/rademaker.json:349](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:349>); [content/families/rademaker.json:358](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:358>); [content/families/rademaker.json:363](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:363>); [content/families/rademaker.json:837](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:837>); [content/families/rademaker.json:847](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:847>); [content/families/rademaker.json:1197](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1197>); [content/families/rademaker.json:1213](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1213>); [content/families/rademaker.json:1447](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1447>)

### rademaker-02 · P2 · Dmitri bio; living-model caption/detail; kitchen-diagram file destination; derived cuts 07/09

The bio says Dmitri’s models run on the Core, but the packaged Blockbench editor executes in the browser and its server never stores models. The More claim that every laptop opens the same file is not supplied by that package. Saving a Blockbench model or Excalidraw export in a Core folder could be a manual workflow, but the destination/access route is not established. Excalidraw’s catalog upstream also differs from the reviewed package, which has no drawing-data volume. The screenshots show these authored assertions, not file operations.

**Recommendation:** Describe Blockbench as browser modeling served by the Core. Make exporting, saving and reopening the project explicit rather than promising automatic shared files. For Excalidraw, retain the Friday diagram and make the manual export/save beside the handout clear only if that existing folder route is confirmed; otherwise describe saving the drawing without asserting Core storage. Do not add a storage app, integration or control.

**Evidence:** [content/families/rademaker.json:157](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:157>); [content/families/rademaker.json:566](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:566>); [content/families/rademaker.json:574](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:574>); [content/families/rademaker.json:578](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:578>); [content/families/rademaker.json:731](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:731>); [content/families/rademaker.json:739](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:739>); [../CI-Marketplace/apps/blockbench/config.json:16](</home/liam/devel/ci/CI-Marketplace/apps/blockbench/config.json:16>); [../CI-Marketplace/apps/blockbench/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/blockbench/docker-compose.json:6>); [../CI-Marketplace/apps/excalidraw/docker-compose.json:16](</home/liam/devel/ci/CI-Marketplace/apps/excalidraw/docker-compose.json:16>); [../CI-Marketplace/apps/excalidraw/docker-compose.json:25](</home/liam/devel/ci/CI-Marketplace/apps/excalidraw/docker-compose.json:25>); [content/story/catalog-apps.json:8547](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:8547>); [reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:441](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:441>); [reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:501](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:501>)

### rademaker-03 · P2 · kitchen-merge detail.after, visible in More

The caption’s timer and marking rounds are sound. More instead places the marking list and timer together on the Core. This packaged Super Productivity app persists tasks/settings in the accessing browser by default, with no server-side task store. Hosting its web files on the Core does not establish Core-persisted tasks.

**Recommendation:** Keep Fernanda’s five-essay batches and breaks. Say the list and timer are together in Super Productivity, without locating task storage on the Core. If durable synchronization is essential, retain it as a configuration question rather than inventing a provider or integration. The standalone timer cut does not inherit this omitted detail error.

**Evidence:** [content/families/rademaker.json:792](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:792>); [../CI-Marketplace/apps/super-productivity/config.json:13](</home/liam/devel/ci/CI-Marketplace/apps/super-productivity/config.json:13>); [../CI-Marketplace/apps/super-productivity/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/super-productivity/docker-compose.json:6>); [reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:531](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:531>)

### rademaker-04 · P2 · kitchen-draft capability and detail.fact, source-only

The public reminder is already bounded to the letter Fernanda connected, followed by her rewrite and send. The hidden capability/fact broaden that into keeping her digital life on disk and giving agents her context, losing the selected-input and access boundary.

**Recommendation:** Scope capability/fact to selected, imported material made available to the permitted agent. Keep the concrete prior-letter premise, date check, rewrite and personal send; do not imply default whole-account access or autonomous sending. No additional public tutorial is needed.

**Evidence:** [content/families/rademaker.json:813](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:813>); [content/families/rademaker.json:838](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:838>); [content/families/rademaker.json:845](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:845>); [content/families/rademaker.json:851](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:851>); [content/story/catalog-apps.json:60](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:60>); [assets/story/popup.ts:305](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:305>)

### rademaker-05 · P2 · living-dns capability, detail.steps/fact and household DNS setup; derived cut 08

The caption and visible More correctly limit filtering to devices using that DNS setting and disclose upstream lookups. The hidden capability/fact revert to every network device. The step to set the router DNS to the Core omits a deployment dependency: this package exposes DNS on host port 8053, while ordinary DNS clients use port 53. No suitable forwarder/router route was established; this is an unverified deployment, not a Pi-hole product failure.

**Recommendation:** Carry the existing devices-using-this-DNS scope into capability/fact. Keep Chike’s router change and blocked-domain check, but condition the setup step on a compatible, configured DNS route, using a concise qualification. Preserve the upstream disclosure and avoid promising protection for bypassing devices.

**Evidence:** [content/families/rademaker.json:596](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:596>); [content/families/rademaker.json:631](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:631>); [content/families/rademaker.json:634](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:634>); [../CI-Marketplace/apps/pi-hole/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/pi-hole/docker-compose.json:15>); [../CI-Marketplace/apps/pi-hole/docker-compose.json:16](</home/liam/devel/ci/CI-Marketplace/apps/pi-hole/docker-compose.json:16>); [../CI-Marketplace/apps/pi-hole/docker-compose.json:20](</home/liam/devel/ci/CI-Marketplace/apps/pi-hole/docker-compose.json:20>); [../CI-Marketplace/apps/pi-hole/docker-compose.json:21](</home/liam/devel/ci/CI-Marketplace/apps/pi-hole/docker-compose.json:21>); [reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:471](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-08-2026-12-18/script-snapshot.json:471>)

### rademaker-06 · P2 · study-flow detail.fact and local-flow setup

The source-only fact makes local data retention a general n8n property. The caption/More describe a narrower, plausible case involving Chike’s installed apps, and the authored steps already say to rebuild and inspect a workflow. Its actual endpoints/access are unspecified. Default telemetry is separate from workflow payloads and should not be misrepresented as disclosure of their contents.

**Recommendation:** Limit the fact to workflows between configured local endpoints. Preserve rebuilding, connecting supplied app access, and checking the result; do not imply automatic Zapier migration, guaranteed connectors or zero outside traffic. Keep payload routing and optional diagnostic settings as separate verification matters.

**Evidence:** [content/families/rademaker.json:1153](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1153>); [content/families/rademaker.json:1159](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1159>); [../CI-Marketplace/apps/n8n/docker-compose.json:5](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:5>); [../CI-Marketplace/apps/n8n/docker-compose.json:35](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:35>); [../CI-Marketplace/apps/n8n/docker-compose.json:67](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:67>); [assets/story/popup.ts:305](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:305>)

### rademaker-07 · P2 · closing.body versus closing.cta

The prose invites visitors to browse the Companion Hub store and pick apps, but the button says See Companion Core and links to the Core hardware page. These are different next actions.

**Recommendation:** Keep the exact CTA label/destination and align the closing invitation with exploring the Companion Core. Retain the household payoff and let the engine supply its signoff. Do not add another CTA or a saving/privacy promise.

**Evidence:** [content/families/rademaker.json:1437](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1437>); [content/families/rademaker.json:1439](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1439>); [content/families/rademaker.json:1440](</home/liam/devel/ci/CI-Virtual-Home/content/families/rademaker.json:1440>)

## Every stop: fixed scene and app details

The person column uses the authored member when present. For shared legacy beats, it lists only cast members named in the caption, marked “caption”; it does not change tour attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel at the gallery door | Setup / family context | Chike (caption) | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the delivery and named human action under First run. |
| 02 `ftue-unbox` | Four things in the parcel | Setup / family context | Ayaan / Dmitri (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the shared setup warmth and existing package description. |
| 03 `ftue-plug-in` | Plugged in by the door | Setup / family context | Fernanda (caption) | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the action and film selection. |
| 04 `ftue-join` | Join it from Chike's phone | Setup / family context | Chike (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep human participation and existing phone controls. |
| 05 `ftue-pick` | Fernanda and Chike choose their agents | [Companion Memory](https://hub.ci.computer/store/ci-memory), [Donetick](https://hub.ci.computer/store/donetick), [Grocy](https://hub.ci.computer/store/grocy), [Forgejo](https://hub.ci.computer/store/forgejo) | Fernanda / Chike (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the app choices, sequence and disclosure. |
| 06 `ftue-hello` | Clove says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Fernanda | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; More expands text | Revise | Use an unnamed functional greeting and first-message step. Retain the adult’s agency and messaging-service note. |
| 07 `living-session` | One install, two laptops | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Dmitri | run Steam on your Core and play it in a browser on a screen in the house | The desk by the door; medium view of core | core; More expands text | Verify | Keep the premise and account/graphics caveat; retain device/game suitability as Verify. |
| 08 `living-notes` | Twelve years of lesson notes | [Joplin Server](https://hub.ci.computer/store/joplin) | Fernanda | take notes and keep to-dos that sync across your devices through your own server | The desk by the door; medium view of open shelving | open shelving; More expands text | Keep | Keep the archive story and client/server note. Describe editing/import through clients if polishing the generic fact; verify any actual institutional license scope separately. |
| 09 `living-audiobook` | Music for building a boat | [Navidrome](https://hub.ci.computer/store/navidrome) | Dmitri | stream your own music collection to any device | The desk by the door; wide view of tuxedo sofa | tuxedo sofa; More expands text | Keep | Keep the owned-music wording, sofa setting and stable ID. |
| 10 `living-model` | Dmitri builds a boat in blocks | [Blockbench](https://hub.ci.computer/store/blockbench) | Dmitri | model low-poly art in your browser | The desk by the door; wide view of room | room; More expands text | Revise | Distinguish browser execution from hosting; describe explicit export/save/reopen and verify any retained Core destination. |
| 11 `living-dns` | The new router needs one change | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Chike | block ads, trackers and bad domains for every device on your network at the DNS level | The desk by the door; medium view of core | core; More expands text | Verify | Carry the caption scope into source-only claims and qualify the configuration step without a setup tutorial. |
| 12 `kitchen-handout` | Thursday's handout, written at the table | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Fernanda | the LibreOffice suite, Writer, Calc and more, in your browser | The long table; medium view of oval dining table | oval dining table; More expands text | Keep | Keep Thursday’s handout, manual save and existing app comparison. Avoid adding shared-drive or collaboration claims. |
| 13 `kitchen-diagram` | A sketch of the water cycle | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Fernanda | a whiteboard with a hand-drawn look to sketch ideas together | The long table; close view of oval dining table | oval dining table; More expands text | Verify | Keep the lesson sequence and diagram. Make export/save explicit if retaining the verified folder route; otherwise avoid specifying Core storage. |
| 14 `kitchen-merge` | Five essays before each break | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Fernanda | plan your day, track time and run a Pomodoro timer | The long table; close view of breakfast bar | breakfast bar; More expands text | Revise | Keep the active marking story; locate the list and timer in the app, with browser storage distinguished from any separately configured sync. |
| 15 `kitchen-draft` | Clove drafts, Fernanda rewrites | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Fernanda | keeps your digital life on your own disk and gives your agents individual context | The long table; close view of oval dining table | oval dining table; More expands text | Revise | Remove the persona and scope hidden context prose to the connected letter; retain the date check, rewrite and personal send. |
| 16 `kitchen-shop` | Sunday's shop starts at the fridge | [Grocy](https://hub.ci.computer/store/grocy) | Shared / unassigned | track the pantry, shopping lists, recipes, chores and household habits in one place | The long table; medium view of fridge | fridge; More expands text | Keep | Keep the manual count/add/check sequence and collective attribution. Do not introduce sensors or automatic replenishment. |
| 17 `kitchen-chores` | The bins rota has four names | [Donetick](https://hub.ci.computer/store/donetick) | Shared / unassigned | assign and track household chores and recurring tasks | The long table; medium view of sink run | sink run; More expands text | Keep | Keep the collective rota and outside-notification note. Actual reminder configuration remains untested. |
| 18 `balcony-papers` | Is the timetable page still up? | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Chike | watch your sites and services and get an alert when one goes down | Out on the back balcony; medium view of bistro table | bistro table; More expands text | Verify | Keep the monitoring story. In the existing steps, specify a configured alert route before relying on delivery; do not invent a provider or claim a successful live alert. |
| 19 `balcony-settext` | Ayaan takes his reading outside | [BookLore](https://hub.ci.computer/store/booklore) | Ayaan | manage and read books, comics and PDFs with automatic covers and metadata | Out on the back balcony; medium view of bistro table | bistro table; More expands text | Keep | Keep the supplied-file premise and metadata disclosure. Retain a reachable library and personal reading account as implementation verification. |
| 20 `study-repos` | Chike updates the bus timetable | [Forgejo](https://hub.ci.computer/store/forgejo) | Chike | host your own Git repositories, issues and pull requests on your Core | Chike's landing desk; medium view of writing desk | writing desk; More expands text | Keep | Keep the weekend code contribution and bounded GitLab comparison. |
| 21 `study-flow` | Three automations move to the Core | [n8n](https://hub.ci.computer/store/n8n) | Chike | connect your apps with workflows | Chike's landing desk; close view of laptop | laptop; More expands text | Revise | Scope the fact to configured local endpoints, retain the rebuild/check sequence, and keep payload routing separate from telemetry. |
| 22 `study-permit` | Cassia fills in the permit form | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Chike | an agent with browser automation and tool use, running in a sandboxed app on your Core | Chike's landing desk; medium view of laptop | laptop; More expands text | Revise | Remove the persona while preserving supplied inputs, field check, personal submit and internet disclosure. |
| 23 `bedroom-sources` | The sources behind Ayaan's essay | [Readeck](https://hub.ci.computer/store/readeck) | Ayaan | save articles to read later without a hosted bookmarking service | Ayaan's room; medium view of room | room; More expands text | Keep | Keep the save/tag/reopen sequence and human quotation check. |
| 24 `bedroom-german` | One sentence, checked twice | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Ayaan | translate text and documents on your own Core | Ayaan's room; close view of room | room; More expands text | Keep | Keep both-way checking and the textbook’s final say; retain model availability as setup verification. |
| 25 `bedroom-aloud` | The essay, read back to him | [Kokoro](https://hub.ci.computer/store/kokoro) | Ayaan | turn text into natural speech on your own Core | Ayaan's room; medium view of headboard bed | headboard bed; More expands text | Keep | Keep the paste/listen/mark/rewrite sequence and human learning payoff. |
| 26 `three-split` | Two brothers split a present | [Spliit](https://hub.ci.computer/store/spliit) | Dmitri | split shared costs and settle up with the fewest payments | Dmitri's room; wide view of room | room; More expands text | Keep | Keep the gift and manual payment boundary; do not add payment integrations. |
| 27 `outro-street` | One flat, four different days | Setup / family context | Shared / unassigned | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the warm recap and film endpoint; revise the separate closing body. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel at the gallery door

`ftue-delivery` · **Keep**

**Current caption:** The courier leaves the parcel on the gallery, at the top of a long flight of steps. Chike carries it in through the door.

| Check | Assessment |
| --- | --- |
| Character | Chike carrying a household parcel is ordinary, warm setup participation. |
| App | Introduces delivery rather than an app capability. |
| Scene | Gallery doorway and access steps agree with the house exterior and entrance capture. |
| Issue | No concrete editorial contradiction. People and parcel motion are narrated, not required rendered props. |
| Recommendation | Keep the delivery and named human action under First run. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/01-mobile.jpg>) |

### 02 · Four things in the parcel

`ftue-unbox` · **Keep**

**Current caption:** Ayaan holds the parcel steady while Dmitri cuts the tape. Inside are the Companion Core, a power cable, a quick-start guide and a recovery USB drive.

| Check | Assessment |
| --- | --- |
| Character | The brothers helping together fits their ages and the family setup. |
| App | Names the supplied Core package contents without asserting an app workflow. |
| Scene | The target is the Core desk; an animated unboxing is not promised. |
| Issue | No separate attribution or prop defect established. |
| Recommendation | Keep the shared setup warmth and existing package description. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/02-mobile.jpg>) |

### 03 · Plugged in by the door

`ftue-plug-in` · **Keep**

**Current caption:** Fernanda plugs the cable in at the desk by the front door. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Fernanda taking a turn in setup is credible. |
| App | Core power and initial network are the described setup premise, not a tested connection. |
| Scene | Core, cable context and desk by the doorway fit source and both views. |
| Issue | No copy contradiction; stills do not verify network startup. |
| Recommendation | Keep the action and film selection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/03-mobile.jpg>) |

### 04 · Join it from Chike's phone

`ftue-join` · **Keep**

**Current caption:** Chike joins the Core's own network from his phone, then picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Chike choosing the household network is plausible. |
| App | The existing three phone rows explain the initial network handoff. |
| Scene | Core desk remains the focus; a physical phone need not be rendered. |
| Issue | No attribution issue under the phase header. The phone rows are UI instructions, not evidence of a live join. |
| Recommendation | Keep human participation and existing phone controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/04-mobile.jpg>) |

### 05 · Fernanda and Chike choose their agents

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Fernanda picks Hermes and Chike picks OpenClaw. Companion Memory comes along, with Donetick, Grocy and Forgejo. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | Both adults choose their own tools; the household apps serve shared tasks later. |
| App | Uses the declared Hub apps and retains the installation internet disclosure. |
| Scene | Core/Hub setup at the same desk gives a coherent sequence. |
| Issue | No proof of installation is implied by the static phone control. Bounded scrolling is not an inaccessible-text finding. |
| Recommendation | Keep the app choices, sequence and disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/05-mobile.jpg>) |

### 06 · Clove says hello

`ftue-hello` · **Revise**

**Current caption:** Fernanda messages the agent she named Clove. The reply comes from the Core, on the desk by the door.

**Agent dialogue (current source):** Hello, Fernanda. I am Clove. What should we start with?

| Current detail | Copy |
| --- | --- |
| Before | Without an agent, Fernanda wrote every reminder and letter herself, one app at a time. |
| After | Clove runs in a sandbox on the Core and replies through the messaging app Fernanda picked. Those messages travel through that chat service. |
| Steps | Pick Hermes in the Companion Hub store → Give the agent a name → Send it a first message |
| Fact | Hermes runs in its own sandbox on your Core and talks to you through the messaging platform you pick. |

| Check | Assessment |
| --- | --- |
| Character | Fernanda’s first message is sound; the digital name/personality is unnecessary. |
| App | Hermes messaging and chosen outside chat service are correctly distinguished. The naming step, not that boundary, needs changing. |
| Scene | Core desk and More expansion match the source; they do not demonstrate a live agent reply. |
| Issue | Title/body, say text, More after and hidden naming step retain a personal agent identity. Before/fact otherwise fit the bounded messaging premise. |
| Recommendation | Use an unnamed functional greeting and first-message step. Retain the adult’s agency and messaging-service note. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/06-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/06-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/06-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/06-mobile-more.jpg>) |

### 07 · One install, two laptops

`living-session` · **Verify**

**Current caption:** Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home.

| Current detail | Copy |
| --- | --- |
| Before | Every game was installed on each laptop that played it, and each laptop held its own copy of the downloads. |
| After | Steam Headless holds the one install on the Core. Each laptop only opens the session in a browser tab, and Valve still keeps the account and the library. |
| Steps | Install the game once on the Core → Sign in with his own Valve account → Open the session in a browser tab |
| Fact | Steam Headless runs Steam on your Core and plays it in a browser on a screen in the house. |

| Check | Assessment |
| --- | --- |
| Character | A 16-year-old gamer playing his own library on household laptops fits Dmitri. |
| App | Browser sessions are supported; Valve account and game/hardware limits are already disclosed in the caption note. Before/after/steps/fact describe one household session, not simultaneous independent players. |
| Scene | The Core desk is visible. A gameplay demo is neither shown nor required. |
| Issue | Selected game compatibility, graphics access and performance on this Core are unverified. Existing wording avoids frame-rate or gaming-PC claims. |
| Recommendation | Keep the premise and account/graphics caveat; retain device/game suitability as Verify. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/07-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/07-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/07-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/07-mobile-more.jpg>) |

### 08 · Twelve years of lesson notes

`living-notes` · **Keep**

**Current caption:** Twelve years of lesson notes now sit in Joplin Server on the Core. On Sunday Fernanda finds her first year's scheme of work and reuses it.

| Current detail | Copy |
| --- | --- |
| Before | Twelve years of lesson notes sat in Evernote, one notebook for each year group. |
| After | Joplin Server syncs the notes between her laptop and her phone through the server on the Core. The first year's scheme of work is still there. |
| Steps | Import the old notebooks → Search for the first year's scheme → Copy it into this term's plan |
| Fact | Joplin Server lets you take notes and keep to-dos that sync across your devices through your own server. |

| Check | Assessment |
| --- | --- |
| Character | Reusing years of lesson planning fits Fernanda’s established teaching role. |
| App | Joplin Server syncs separately installed clients, as the existing note says. Before/after and import/search/copy steps are plausible client work. Professional personal notes alone do not establish a paid requirement. |
| Scene | Open shelving beside the living workspace is an appropriate archive anchor. |
| Issue | Archive import and client sync were not tested; no contrary feature claim is established. |
| Recommendation | Keep the archive story and client/server note. Describe editing/import through clients if polishing the generic fact; verify any actual institutional license scope separately. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/08-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/08-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/08-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/08-mobile-more.jpg>) |

### 09 · Music for building a boat

`living-audiobook` · **Keep**

**Current caption:** Dmitri settles on the sofa with a playlist for his design project. Navidrome streams the songs from the family's own collection on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Dmitri's modelling playlists lived in Apple Music, apart from the songs the family already owned. |
| After | Navidrome streams the music files on the Core to any device in the flat. His playlists sit beside the files they play. |
| Steps | Open Navidrome in a browser → Pick songs from the music folder → Press play on the sofa |
| Fact | Navidrome streams your own music collection to any device. |

| Check | Assessment |
| --- | --- |
| Character | Owned music while designing the boat connects Dmitri’s interests naturally. |
| App | Navidrome serves the family’s existing files. All detail fields concern selecting and playing that library, not importing an Apple Music subscription catalog. |
| Scene | The couch is visible; no TV is claimed. The legacy beat ID does not make the current playlist an audiobook claim. |
| Issue | No substantive copy issue. Device playback and library availability remain ordinary untested setup. |
| Recommendation | Keep the owned-music wording, sofa setting and stable ID. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/09-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/09-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/09-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/09-mobile-more.jpg>) |

### 10 · Dmitri builds a boat in blocks

`living-model` · **Revise**

**Current caption:** Dmitri builds a low-poly boat in Blockbench for his design course. He works in his browser and saves the model to his coursework folder on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Dmitri's models lived in MagicaVoxel on one laptop, so each file stayed where he had made it. |
| After | Blockbench opens in a browser tab served by the Core. He builds the boat there, and every laptop in the flat opens the same file. |
| Steps | Open Blockbench in a browser tab → Build the boat from blocks → Save the model to the coursework folder |
| Fact | Blockbench models low-poly art in your browser. |

| Check | Assessment |
| --- | --- |
| Character | A low-poly course boat fits Dmitri’s design interest and age. |
| App | Blockbench’s browser modeling is supported. Core model execution in the bio and automatic shared-file availability in More are not supplied by this static package. |
| Scene | Living workspace appears in both views; the boat is a digital model and need not be a physical prop. The full More frame confirms the shared-file wording. |
| Issue | Caption/steps assert a Core coursework destination without its save route; More implies shared state. Before/fact otherwise fit browser modeling. |
| Recommendation | Distinguish browser execution from hosting; describe explicit export/save/reopen and verify any retained Core destination. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/10-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/10-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/10-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/10-mobile-more.jpg>) |

### 11 · The new router needs one change

`living-dns` · **Verify**

**Current caption:** After the provider replaces the router, Chike sets it to use Pi-hole on the Core. Devices using that DNS setting get the family's filter again.

| Current detail | Copy |
| --- | --- |
| Before | The flat's DNS filter was a NextDNS profile, and the new router did not carry it over. |
| After | Chike sets the new router to use Pi-hole on the Core. It filters DNS requests from devices using that setting. |
| Steps | Open the new router's settings → Set its DNS to the Core → Check that a blocked ad domain stays blocked |
| Fact | Pi-hole blocks ads, trackers and bad domains for every device on your network at the DNS level. |

| Check | Assessment |
| --- | --- |
| Character | Chike’s technical role fits replacing a household router DNS setting. |
| App | Caption/More are correctly DNS-device scoped and disclose upstream lookups. Hidden capability/fact are broader; the packaged 8053 exposure needs a compatible LAN route. |
| Scene | Core desk is appropriate; the router can be offscreen. Full More shows the existing limited scope and upstream note. |
| Issue | Actual DNS reachability and router compatibility are unknown; universal coverage in hidden source needs narrowing. |
| Recommendation | Carry the caption scope into source-only claims and qualify the configuration step without a setup tutorial. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/11-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/11-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/11-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/11-mobile-more.jpg>) |

### 12 · Thursday's handout, written at the table

`kitchen-handout` · **Keep**

**Current caption:** Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Fernanda wrote her handouts in Google Workspace, and each one lived in that account. |
| After | LibreOffice runs in a browser tab from the Core. Her handouts are files in a lesson folder on the Core, one for each week. |
| Steps | Open LibreOffice in a browser tab → Write the handout at the table → Save it to the lesson folder |
| Fact | The LibreOffice suite, Writer, Calc and more, runs in your browser. |

| Check | Assessment |
| --- | --- |
| Character | Writing a class handout is a direct fit for Fernanda. |
| App | The packaged browser-accessible LibreOffice desktop supports writing and saving a document on the Core. Before/after/steps/fact stay within this task, not full Workspace equivalence. |
| Scene | The oval dining table is in the house/plan and both captured views. |
| Issue | A particular lesson-folder path was not operated; no supported feature contradiction is established. |
| Recommendation | Keep Thursday’s handout, manual save and existing app comparison. Avoid adding shared-drive or collaboration claims. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/12-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/12-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/12-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/12-mobile-more.jpg>) |

### 13 · A sketch of the water cycle

`kitchen-diagram` · **Verify**

**Current caption:** For Friday's lesson, Fernanda sketches the water cycle in Excalidraw. She saves the drawing beside Thursday's handout in her lesson folder on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Fernanda sketched her lesson diagrams on Miro boards, and the boards stayed there. |
| After | Excalidraw opens in her browser from the Core. She sketches the diagram with its hand-drawn look and saves it in the lesson folder. |
| Steps | Open a fresh board in Excalidraw → Sketch the water cycle → Save the drawing beside the handout |
| Fact | Excalidraw is a whiteboard with a hand-drawn look. Sketch ideas together. |

| Check | Assessment |
| --- | --- |
| Character | Friday’s water-cycle sketch sensibly follows Thursday’s handout. |
| App | Excalidraw fits classroom diagrams. Package export/browser storage is supported; a common Core lesson-folder route is not established. |
| Scene | Same dining table and mobile More view agree with the authored setting. |
| Issue | Caption, More after and save step name the handout’s folder without explaining the manual export/destination. Before/fact do not create an additional issue. |
| Recommendation | Keep the lesson sequence and diagram. Make export/save explicit if retaining the verified folder route; otherwise avoid specifying Core storage. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/13-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/13-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/13-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/13-mobile-more.jpg>) |

### 14 · Five essays before each break

`kitchen-merge` · **Revise**

**Current caption:** At the breakfast bar, Fernanda starts a timer in Super Productivity. She marks five essays, takes a break and starts the next batch.

| Current detail | Copy |
| --- | --- |
| Before | Marking ran on in long stretches, and the to-do list lived in Todoist apart from the timer. |
| After | Super Productivity keeps the marking list and a Pomodoro timer together on the Core, so each round starts with the next batch. |
| Steps | Add a task for each batch → Start the timer for the round → Take the break when it ends |
| Fact | Super Productivity helps you plan your day, track time and run a Pomodoro timer. |

| Check | Assessment |
| --- | --- |
| Character | A teacher timing five-essay marking batches is a concrete personal productivity use. |
| App | Task lists, Pomodoro sessions and breaks fit the app’s personal-work target. Hidden steps/fact and the main caption are sound. |
| Scene | Breakfast bar and stools are visible; the desktop More frame contains the disputed storage sentence. |
| Issue | Only More after incorrectly locates the list/timer state on the Core by default. |
| Recommendation | Keep the active marking story; locate the list and timer in the app, with browser storage distinguished from any separately configured sync. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/14-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/14-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/14-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/14-mobile-more.jpg>) |

### 15 · Clove drafts, Fernanda rewrites

`kitchen-draft` · **Revise**

**Current caption:** Clove drafts the trip reminder from last year's letter, which Fernanda connected to Companion Memory. She rewrites it in her own words, then sends it herself.

| Current detail | Copy |
| --- | --- |
| Before | A trip reminder meant digging out last year's letter and retyping the dates. |
| After | Clove drafts the reminder on the Core from the letter Fernanda connected in Companion Memory. She rewrites it and sends it herself. |
| Steps | Ask Clove for the trip reminder → Check the dates against the trip sheet → Rewrite it and send it herself |
| Fact | Companion Memory keeps your digital life on your disk, so your agents know your context. |

| Check | Assessment |
| --- | --- |
| Character | Fernanda supplies a past letter, checks dates, rewrites and sends; her job/limits and detail steps preserve human responsibility. |
| App | Selected Memory context can support the draft. The hidden digital-life capability/fact overstate the scope, while the public input boundary is already specific. |
| Scene | Table setting and mobile More match; expansion is copy, not proof the letter was imported. |
| Issue | Personal agent identity remains across title/body/after/steps. Context access and actual import remain unverified. |
| Recommendation | Remove the persona and scope hidden context prose to the connected letter; retain the date check, rewrite and personal send. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/15-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/15-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/15-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/15-mobile-more.jpg>) |

### 16 · Sunday's shop starts at the fridge

`kitchen-shop` · **Keep**

**Current caption:** The pantry stock and the shopping list sit in Grocy on the Core. Before the Sunday shop, the family checks the fridge against the list.

| Current detail | Copy |
| --- | --- |
| Before | The list lived in OurGroceries, with no record of what was already in the cupboards. |
| After | Grocy keeps the pantry stock and the list on the Core, so the list shows only what is running low. |
| Steps | Count the tins and the rice → Add what is running low → Read the list at the shop |
| Fact | Grocy tracks the pantry, shopping lists, recipes, chores and household habits in one place. |

| Check | Assessment |
| --- | --- |
| Character | The family’s fridge check before shopping is shared, loving household participation. |
| App | Grocy supports stock and shopping lists. Source steps explicitly count supplies and add low items, so More need not imply automatic inventory sensing. |
| Scene | Fridge and kitchen are visible and match the anchor. |
| Issue | No concrete contradiction. The before text describes this family’s previous list, not a universal claim about OurGroceries. |
| Recommendation | Keep the manual count/add/check sequence and collective attribution. Do not introduce sensors or automatic replenishment. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/16-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/16-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/16-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/16-mobile-more.jpg>) |

### 17 · The bins rota has four names

`kitchen-chores` · **Keep**

**Current caption:** Donetick sets the week for four people, from the bins to the balcony. Each chore is ticked off on the Core when it is done.

| Current detail | Copy |
| --- | --- |
| Before | The week's chores lived in Tody, and whose turn it was depended on which phone you asked. |
| After | Donetick keeps the rota on the Core. It assigns each chore, repeats it, and shows whose turn is next. |
| Steps | Add the weekly chores → Give each one a name and a day → Tick a chore off when it is done |
| Fact | Donetick assigns and tracks household chores and recurring tasks. |

| Check | Assessment |
| --- | --- |
| Character | A four-person rota includes both parents and teens without assigning stereotyped chores. |
| App | Recurring chores and completion tracking fit Donetick. Notification routing is already disclosed; before/after/steps/fact form a plausible shared rota. |
| Scene | Kitchen counter setting and household chapter badge are appropriate shared narration. |
| Issue | No attribution defect established by the legacy household beat. The past phone confusion does not establish an assertion that Tody cannot share tasks. |
| Recommendation | Keep the collective rota and outside-notification note. Actual reminder configuration remains untested. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/17-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/17-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/17-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/17-mobile-more.jpg>) |

### 18 · Is the timetable page still up?

`balcony-papers` · **Verify**

**Current caption:** Out on the balcony, Chike sets Uptime Kuma to check his bus timetable page from the Core. He gets an alert if it stops responding.

| Current detail | Copy |
| --- | --- |
| Before | The weekend project's page had no check, and Chike learned it was down from a tester's message. |
| After | Uptime Kuma checks the page every few minutes from the Core. Chike can check the history after each update and gets an alert if a check fails. |
| Steps | Add the test page as a check → Pick who gets the alert → Read the history after a deploy |
| Fact | Uptime Kuma watches your sites and services and sends an alert when one goes down. |

| Check | Assessment |
| --- | --- |
| Character | Monitoring the developer’s weekend bus page links naturally to his later repository work. |
| App | HTTP uptime history and configured notifications fit Uptime Kuma. The comparison is a narrow availability check, not replacement of all New Relic observability. |
| Scene | Full desktop frame shows the balcony bistro table/chair; a narrated phone is unnecessary. |
| Issue | The alert recipient/channel and delivery are unverified. Choosing a recipient alone does not establish notification setup. Before/fact otherwise fit the task. |
| Recommendation | Keep the monitoring story. In the existing steps, specify a configured alert route before relying on delivery; do not invent a provider or claim a successful live alert. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/18-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/18-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/18-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/18-mobile-more.jpg>) |

### 19 · Ayaan takes his reading outside

`balcony-settext` · **Keep**

**Current caption:** Ayaan adds his school reading to BookLore on the Core. Out on the balcony, he opens the book where he left off.

| Current detail | Copy |
| --- | --- |
| Before | Ayaan read his set texts in Apple Books, with his place kept in that app. |
| After | BookLore keeps the school's file in a library on the Core and remembers his page. Only the cover and book details come from outside. |
| Steps | Add the school's file to the library → Open it from the Core → Pick up at the page he left |
| Fact | BookLore manages and reads books, comics and PDFs with automatic covers and metadata. |

| Check | Assessment |
| --- | --- |
| Character | Ayaan taking school reading outside fits his student role. |
| App | BookLore supports the supplied school file and reading progress; hidden steps explicitly add that file. Existing note explains external metadata. No Apple Books DRM transfer is promised. |
| Scene | Back balcony seating and railing appear in both views. |
| Issue | No concrete capability mismatch. Progress/account configuration and the actual input file are untested; the described basic task does not assert every optional integration is local. |
| Recommendation | Keep the supplied-file premise and metadata disclosure. Retain a reachable library and personal reading account as implementation verification. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/19-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/19-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/19-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/19-mobile-more.jpg>) |

### 20 · Chike updates the bus timetable

`study-repos` · **Keep**

**Current caption:** At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together.

| Current detail | Copy |
| --- | --- |
| Before | Chike kept his weekend projects on GitLab, with their issues and merge requests there too. |
| After | Forgejo hosts the repository on the Core, with its issues and pull requests beside it. |
| Steps | Point the repository at Forgejo → Push the timetable branch → Open the pull request on the Core |
| Fact | Forgejo hosts your own Git repositories, issues and pull requests on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Chike’s backend work and independent timetable project fit Git hosting. |
| App | Forgejo hosts repositories, issues and pull requests. Before/after/steps/fact concern manual Git remote/push/review, not automatic migration, hosted CI parity or deployment. |
| Scene | Landing desk, laptop and shelving match house/plan and captured frame. |
| Issue | No substantive copy contradiction. The repository and credentials were not operated. |
| Recommendation | Keep the weekend code contribution and bounded GitLab comparison. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/20-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/20-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/20-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/20-mobile-more.jpg>) |

### 21 · Three automations move to the Core

`study-flow` · **Revise**

**Current caption:** Chike moves three small automations out of a rented service and into n8n. They run on the Core and pass data between the apps he installed.

| Current detail | Copy |
| --- | --- |
| Before | Chike built his small automations in Zapier, one rented step after another. |
| After | n8n runs the same workflows on the Core. The data they pass between his installed apps stays on the Core. |
| Steps | Rebuild the first workflow in n8n → Connect it to an installed app → Run it once and read the result |
| Fact | n8n connects your apps with workflows, with the data staying on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Rebuilding three small automations fits a backend developer’s technical ability. |
| App | n8n supports configured workflows. Source steps already require rebuilding, connecting and inspecting a run; the generic local-data fact needs scope. |
| Scene | The second desk target is the laptop on the same landing workstation, not an unsupported extra desk. Full More confirms the installed-app wording. |
| Issue | Source-only fact implies all workflow data stays on the Core. Specific local app credentials/endpoints and any diagnostic settings are not established. |
| Recommendation | Scope the fact to configured local endpoints, retain the rebuild/check sequence, and keep payload routing separate from telemetry. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/21-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/21-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/21-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/21-mobile-more.jpg>) |

### 22 · Cassia fills in the permit form

`study-permit` · **Revise**

**Current caption:** Cassia opens the council's parking page and fills in the renewal form for the flat's bay. Chike checks every field, then submits it himself.

**Agent dialogue (current source):** The renewal form is filled in. Please check the vehicle details before you submit it.

| Current detail | Copy |
| --- | --- |
| Before | Renewing the parking permit meant typing the same details into the council's form each year. |
| After | Cassia opens the council's page in its browser and fills in the form from what Chike typed. Chike reads every field and submits it himself. |
| Steps | Type the bay and the vehicle details → Let Cassia fill in the form → Read every field, then submit it |
| Fact | OpenClaw is an agent with browser automation and tool use, running in a sandboxed app on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Chike supplies vehicle/bay details, reads every field and submits. His functional browser job and limits agree. |
| App | OpenClaw browser assistance fits the task; existing internet note correctly separates remote council access. Source after/steps explicitly supply human input. |
| Scene | Landing laptop is visible. The council site and form can be narrated offscreen; no working browser session was shown. |
| Issue | Title/body/More/step/bio retain a digital persona. Actual site access, authentication and form compatibility remain unverified. |
| Recommendation | Remove the persona while preserving supplied inputs, field check, personal submit and internet disclosure. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/22-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/22-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/22-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/22-mobile-more.jpg>) |

### 23 · The sources behind Ayaan's essay

`bedroom-sources` · **Keep**

**Current caption:** In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article.

| Current detail | Copy |
| --- | --- |
| Before | Ayaan saved articles to Instapaper, and the only copy lived in that account. |
| After | Readeck keeps a copy of each article on the Core. Ayaan can check his sources even if the original page changes. |
| Steps | Save the article in Readeck → Tag it with the topic → Open the copy when he writes the essay |
| Fact | Readeck saves articles to read later without a hosted bookmarking service. |

| Check | Assessment |
| --- | --- |
| Character | Ayaan checking a saved quotation for his own history essay is credible independent schoolwork. |
| App | Readeck’s saved article copy supports later source checking. Before/after/steps/fact do not guarantee capture of every website or replace checking provenance. |
| Scene | Bedroom Two and its headboard bed are consistent with source and the captured views. |
| Issue | No concrete contradiction or agent-age issue. No rendered student or essay is necessary. |
| Recommendation | Keep the save/tag/reopen sequence and human quotation check. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/23-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/23-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/23-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/23-mobile-more.jpg>) |

### 24 · One sentence, checked twice

`bedroom-german` · **Keep**

**Current caption:** Ayaan translates a German sentence both ways in LibreTranslate, then checks it against his textbook. The Core runs the translator, and the textbook has the last word.

| Current detail | Copy |
| --- | --- |
| Before | Ayaan checked his German sentences in DeepL, one pasted line at a time. |
| After | LibreTranslate runs on the Core. Ayaan translates a sentence both ways, then checks it against his textbook before he writes it down. |
| Steps | Type the German sentence → Translate it both ways → Check the result against the textbook |
| Fact | LibreTranslate translates text and documents on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | A 13-year-old checking a sentence against his textbook keeps learning and judgment with Ayaan. |
| App | LibreTranslate is translation, not a chat agent. The sibling package includes English/German model selection; source steps and fact fit text translation. |
| Scene | Same bedroom setting is coherent with the preceding schoolwork. |
| Issue | Model download/runtime readiness and translation quality were not tested. The text does not promise authoritative correctness or offline installation. |
| Recommendation | Keep both-way checking and the textbook’s final say; retain model availability as setup verification. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/24-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/24-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/24-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/24-mobile-more.jpg>) |

### 25 · The essay, read back to him

`bedroom-aloud` · **Keep**

**Current caption:** Ayaan pastes his essay into Kokoro and listens to it read aloud. The sentences that drag stand out when he hears them, and he rewrites them himself.

| Current detail | Copy |
| --- | --- |
| Before | Ayaan read his essay through once and never noticed where the sentences dragged. |
| After | Kokoro turns the essay into speech on the Core. Ayaan hears the clumsy lines, marks them and rewrites them himself. |
| Steps | Paste the essay into Kokoro → Listen and mark the clumsy lines → Rewrite them by hand |
| Fact | Kokoro turns text into speech on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Listening to his own essay and rewriting awkward lines preserves Ayaan’s authorship. |
| App | The Kokoro package includes a web player as well as an API, supporting pasted text and local speech. All detail fields fit listening and manual revision; this is not a chat-model interaction. |
| Scene | Full mobile More shows the correct Bedroom Two bed and revision narrative. |
| Issue | No product/UI mismatch established. A live voice, model and audio output were not tested. |
| Recommendation | Keep the paste/listen/mark/rewrite sequence and human learning payoff. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/25-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/25-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/25-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/25-mobile-more.jpg>) |

### 26 · Two brothers split a present

`three-split` · **Keep**

**Current caption:** Dmitri enters the cost of their mother's birthday present in Spliit. It shows what Ayaan owes. The brothers handle the payment themselves.

| Current detail | Copy |
| --- | --- |
| Before | Dmitri and Ayaan kept their shared costs in Splitwise, and the tally lived with that service. |
| After | Spliit keeps the tally on the Core. Each present is one entry, and the app works out who owes whom. |
| Steps | Add the present as one cost → Pick Ayaan's share → Settle up when they have paid |
| Fact | Spliit splits shared costs and settles up with the fewest payments. |

| Check | Assessment |
| --- | --- |
| Character | The brothers sharing their mother’s present is a warm, age-appropriate use of an expense tally. |
| App | Spliit calculates shares/settlements. Caption, More after, final step and author note make clear the brothers handle actual payment. The generic settle-up fact is consistent with that context. |
| Scene | Bedroom Three is visible, distinct from Ayaan’s room. Payment need not be animated. |
| Issue | No evidence of money movement by the app or an invented child-access requirement. |
| Recommendation | Keep the gift and manual payment boundary; do not add payment integrations. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/26-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/26-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/26-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/26-mobile-more.jpg>) |

### 27 · One flat, four different days

`outro-street` · **Keep**

**Current caption:** A teacher's table, a developer's landing, two brothers' rooms and one Companion Core by the door.

| Check | Assessment |
| --- | --- |
| Character | The recap gives all four people a place in the shared household. |
| App | Summarizes established work rather than adding app capabilities. |
| Scene | Exterior view supports the two-level middle-bay home and gallery building. |
| Issue | No attribution error under Your turn. The separate closing invitation has a CTA mismatch; this recap does not. |
| Recommendation | Keep the warm recap and film endpoint; revise the separate closing body. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/27-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/screenshots/rademaker/27-mobile.jpg>) |

## Closing review

**Current closing:** A teacher's lessons, a developer's repositories and two teenagers' schoolwork can live on a Companion Core. Browse the Companion Hub store and pick your first apps.

**Revise:** The family recap is warm and supported, but the separate closing invites Hub-store browsing while its actual button is See Companion Core linking to hardware.

**Recommendation:** Align the closing invitation with exploring the Core, preserve the exact CTA and avoid adding a store control, savings claim or typed engine signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · One install, two laptops

`rademaker-scene-01-living-session` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-session | Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |

**Issue:** Exact single-part caption includes Valve sign-in and the plan carries the graphics/account note. It does not establish this Core’s game suitability.

**Recommendation:** Keep hook, two mapped chips and hardware end card; preserve the note and retain game/hardware suitability as Verify.

### 02 · Thursday's handout, written at the table

`rademaker-scene-02-kitchen-handout` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-handout | Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core. | LibreOffice, alternative to Google Workspace | — |

**Issue:** The complete two-sentence excerpt fits Fernanda, the dining table and browser LibreOffice. Its download end card adds no new app/storage claim.

**Recommendation:** Keep the manual handout/save story and mapped comparison; do not add automatic shared-folder behavior.

### 03 · Chike updates the bus timetable

`rademaker-scene-03-study-repos` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-repos | At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together. | Forgejo, alternative to GitLab | — |

**Issue:** Complete manual Git-push excerpt fits Chike and the landing desk; hosting repos/issues/pull requests is a bounded claim.

**Recommendation:** Keep the hook, existing chips and Core end card.

### 04 · The sources behind Ayaan's essay

`rademaker-scene-04-bedroom-sources` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bedroom-sources | In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article. | Readeck, alternative to Instapaper | — |

**Issue:** The complete quotation-check excerpt preserves Ayaan’s own work and a previously saved copy. No omitted detail creates a contradiction.

**Recommendation:** Keep the source-checking payoff, two chips and download end card.

### 05 · Twelve years of lesson notes

`rademaker-scene-05-living-notes` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-notes | Twelve years of lesson notes now sit in Joplin Server on the Core. On Sunday Fernanda finds her first year's scheme of work and reuses it. | Joplin Server, alternative to Evernote | Joplin Server is the server. The Joplin apps are separate. |

**Issue:** The archive-reuse excerpt retains the explicit Joplin Server/separate-clients note in its part. No compulsory paid license follows merely from personal professional notes.

**Recommendation:** Keep the teaching archive story, client/server caveat, chips and Core end card.

### 06 · Music for building a boat

`rademaker-scene-06-living-audiobook` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-audiobook | Dmitri settles on the sofa with a playlist for his design project. Navidrome streams the songs from the family's own collection on the Core. | Navidrome, alternative to Apple Music | — |

**Issue:** Current text is an owned-music playlist for design work, despite the legacy audiobook ID. It promises no Apple Music catalog transfer.

**Recommendation:** Keep the playlist, sofa setting, two chips and download end card; leave the stable ID unchanged.

### 07 · Dmitri builds a boat in blocks

`rademaker-scene-07-living-model` · 17.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-model | Dmitri builds a low-poly boat in Blockbench for his design course. He works in his browser and saves the model to his coursework folder on the Core. | Blockbench, alternative to MagicaVoxel | — |

**Issue:** The complete caption carries the unverified Core coursework-folder destination. The tour’s stronger same-file claim is not in this excerpt.

**Recommendation:** Keep the low-poly boat and mapped comparison; clarify explicit export/save and avoid unsupported Core storage. Preserve its Core end card.

### 08 · The new router needs one change

`rademaker-scene-08-living-dns` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-dns | After the provider replaces the router, Chike sets it to use Pi-hole on the Core. Devices using that DNS setting get the family's filter again. | Pi-hole, alternative to NextDNS | Lookups it does not block still go to the DNS provider the family picked. |

**Issue:** Part text already limits coverage to devices using that DNS and includes the upstream note. The router-to-8053 route remains unverified; the hidden universal fact is not in this cut.

**Recommendation:** Keep the limited wording, note, two chips and download end card. Add only a concise setup boundary if needed for the actual route.

### 09 · A sketch of the water cycle

`rademaker-scene-09-kitchen-diagram` · 16.27 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-diagram | For Friday's lesson, Fernanda sketches the water cycle in Excalidraw. She saves the drawing beside Thursday's handout in her lesson folder on the Core. | Excalidraw, alternative to Miro | — |

**Issue:** Friday’s diagram follows the handout coherently, but the caption names a shared Core lesson-folder destination not supplied by the reviewed browser package alone.

**Recommendation:** Keep the lesson and chips; describe a manual export/save if that existing route is confirmed, otherwise omit the specific Core destination.

### 10 · Five essays before each break

`rademaker-scene-10-kitchen-merge` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-merge | At the breakfast bar, Fernanda starts a timer in Super Productivity. She marks five essays, takes a break and starts the next batch. | Super Productivity, alternative to Todoist | — |

**Issue:** The exact timer/break excerpt is sound and does not contain the erroneous Core-persisted list claim from More.

**Recommendation:** Keep the personal marking batches, two chips and download end card. Do not extend the standalone copy into an unverified synchronization claim.

## Character ads

### Fernanda · rademaker-fernanda

**Current hook:** Thursday's handout, written at the table

**Current captions:** Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core.

**Keep:** Current manifest selects the full kitchen-handout caption, appropriate educator hook and mapped LibreOffice/Workspace chips. Core CTA and scripted/stylised disclosures fit.

**Recommendation:** Keep this bounded handout task. Current scripts/plan are not proof of a rendered or voiced advertisement.

### Chike · rademaker-chike

**Current hook:** Chike updates the bus timetable

**Current captions:** At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together.

**Keep:** Current single-part Forgejo cut suits his builder role and manual repository workflow; it does not claim CI parity or automated deployment.

**Recommendation:** Keep the landing-workspace story, chips, Core CTA and disclosures.

### Ayaan · rademaker-ayaan

**Current hook:** The sources behind Ayaan's essay

**Current captions:** In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article.

**Keep:** Current saved-article quotation check suits the learner role and retains Ayaan’s independent authorship. No agent, provider or payment promise is added.

**Recommendation:** Keep the complete excerpt, mapped chips, Core CTA and disclosures.

### Dmitri · rademaker-dmitri

**Current hook:** One install, two laptops

**Current captions:** Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home.

**Verify:** The current Steam caption includes Valve sign-in; source card planning carries popup.note. Manifest notes is planning diagnostics, so its empty array does not establish loss of the graphics caveat. Actual game/hardware fit is unknown.

**Recommendation:** Keep the gamer premise and inherited account/graphics note, mapped chips, Core CTA and disclosures. Verify device/game suitability before any operational performance claim.

## Short-film selection

**Revise:** The exact eight-part selection is plug-in, network join, hello, Steam session, handout, repositories, saved sources and exterior recap. It gives each person a plausible moment and follows setup into household use. The selected hello retains the named persona; Steam still depends on account/hardware suitability. Bake duration is estimated at 82.9 seconds with voiceSha null, not an existing voiced master.

**Recommendation:** Remove the persona from the selected hello and dialogue while preserving selection/order, family participation and existing messaging/Steam notes. Keep the four role-specific excerpts and exterior recap. Parent can refresh derived timing after copy approval; this review does not certify audiovisual timing, rendering or live workflows.

| Selected stop | Current caption |
| --- | --- |
| ftue-plug-in | Fernanda plugs the cable in at the desk by the front door. The Core wakes and opens its own Wi-Fi network. |
| ftue-join | Chike joins the Core's own network from his phone, then picks the home network. |
| ftue-hello | Fernanda messages the agent she named Clove. The reply comes from the Core, on the desk by the door. |
| living-session | Dmitri installs his games once on the Core. He signs in with his Valve account and plays through a browser on either laptop at home. |
| kitchen-handout | Fernanda used Google Workspace for class handouts. At the long table, she writes Thursday’s lesson in LibreOffice and saves it on the Core. |
| study-repos | At his desk on the landing, Chike pushes his bus timetable code to Forgejo. The Core holds the repository, issues and pull requests together. |
| bedroom-sources | In his room, Ayaan checks a quote for his history essay. Readeck kept a copy on the Core when he saved the article. |
| outro-street | A teacher's table, a developer's landing, two brothers' rooms and one Companion Core by the door. |

## Recommended next update

- Apply a later copy-only identity cleanup across both adult companion profiles, bios, dialogue, captions, all affected detail fields and hidden notes; preserve functional jobs/limits and all IDs.
- Correct browser execution/storage wording for Blockbench and Super Productivity. Confirm or remove specific Core-folder destinations and describe manual export/save for the existing model/diagram tasks.
- Scope Memory context, Pi-hole coverage and n8n local-data facts to selected inputs, participating devices and configured endpoints. Preserve current human checks and disclosures.
- Keep DNS reachability, game/hardware compatibility, notification route, selected context permissions, file access and actual clients/models as Verify. None requires operating installed apps for this editorial audit.
- Align closing prose to the existing Core CTA. Parent can then propagate approved source changes into cuts, ads, film and reports without changing apps, geometry, interactions or selection.
- Retain sound timer, owned-music, manual stock/chores, reading, translation, speech, Git and gift-tally moments. Do not transfer hidden-detail errors to standalone excerpts that omit them.

## Product evidence

- [Blockbench upstream repository](https://github.com/JannisX11/blockbench): Establishes the low-poly editor and browser web build. The sibling Hub package additionally identifies a static, client-side build without model storage; neither source proves a household Core-folder save or cross-laptop file route.

- [Super Productivity upstream repository](https://github.com/super-productivity/super-productivity): Personal task planning, time tracking and Pomodoro sessions fit marking batches. Data stays on the user device unless synchronization is selected. This does not establish Core-side task persistence in the packaged browser app.

- [Pi-hole network prerequisites](https://docs.pi-hole.net/main/prerequisites/): DNS requires reachable TCP/UDP port 53. The reviewed Hub package publishes container port 53 on host port 8053; a compatible household DNS route is unverified. Documentation does not certify this router or universal device coverage.

- [n8n self-hosted privacy documentation](https://docs.n8n.io/privacy-and-security/privacy.md): Distinguishes self-hosted workflow payloads from usage/diagnostic telemetry, which is enabled by default. Payload destinations still depend on the selected workflow endpoints. No household workflows or credentials were inspected.

- [Steam Headless upstream documentation](https://github.com/Steam-Headless/docker-steam-headless): Supports browser game sessions and persistent library/home paths, with hardware configuration affecting use. It does not establish that this Core runs Dmitri’s unspecified games well. The existing Valve-account and graphics caveat remains necessary.

- [Companion Memory upstream repository](https://github.com/companionintelligence/Companion-Memory): Documents import/ETL and context infrastructure. The local catalog explicitly makes imports opt-in and revocable. Neither repository architecture nor catalog availability proves Fernanda’s letter was imported or accessible to her agent.

- [Joplin Server source license](https://github.com/laurent22/joplin/blob/dev/packages/server/LICENSE.md): The license covers non-commercial personal/professional note use and separately restricts commercial use or hosting. Fernanda’s personal lesson archive does not establish a mandatory paid requirement. Actual institutional deployment scope and installed-version terms remain unverified.

## Limits

- Read-only audit. No production, bake, package, shared code, manifest, screenshot or media changes; only this report is written.
- Reviewed source matched inputs.json SHA-256 701379cb5f476fc333dcc672387ebd619e483ac0f2b863f4e6552853da0011c0. House JSON, plan, bake poses, catalog, app-media metadata, relevant sibling configurations and current script/ad/film snapshots were inspected.
- Coverage: 27/27 stops in source order; all 21 detail objects including before/after, every step and fact; four cast profiles and both companion jobs/limits; all ten exact scene plans, four manifest ads, selected film and closing. Steps/fact and capabilities remain authored source-only claims; assets/story/popup.ts:305 renders before/after in More.
- Inspected both complete contact sheets at /home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/contact-sheets/rademaker-desktop.jpg and rademaker-mobile.jpg. Selected full frames under screenshots/rademaker/: 10-desktop-more.jpg, 14-desktop-more.jpg, 15-mobile-more.jpg, 21-desktop-more.jpg, 11-desktop-more.jpg, 13-mobile-more.jpg, 18-desktop.jpg and 25-mobile-more.jpg. These establish visible context and copy, not app operation.
- Parent capture index records 54 main plus 42 expanded frames: 96 total, 21 More panels in each viewport, zero horizontal page overflow and no demo pins. This review did not independently exercise every panel or certify accessibility, geometry, release quality or app/device behavior. Bounded card scrolling and initial footer crops are not automatic defects.
- House scenes support the entrance/Core desk, living sofa/shelves, oval dining table, breakfast bar, fridge, balcony bistro seating, landing desk/laptop and separate bedrooms. No rendered humans, active phone, printed handout, physical model boat or animated digital task is required by these narrated examples.
- Seven targeted primary sources were consulted for disputed product boundaries. Catalog and sibling package provenance/version can differ; notably Excalidraw catalog upstream differs from current compose. No selected household provider, import, credential, storage mount, DNS forwarder, notification channel, institution/license deployment, model runtime or GPU/game session was tested.
- All ten scene plans are derived scripts, approximately 15.9–17.5 seconds by estimated planning, not ten independent voiced 18-second UnCloud masters. The four ad manifest cuts are plans; source card notes are copied by assets/story/film/cut/plan.ts:244, while manifest notes in scripts/film/ads-lib.mts:232 are planning diagnostics. No omission is inferred solely from that empty array.
- Existing-media.json is empty and parent reports no matching local family/home MP4/WebM files. Generic app-media logos or the Excalidraw QA screenshot establish product/media provenance, not this family using it or persistence in its workflow. No new audiovisual masters were reviewed.
- The unit-only cost reference counts 106.92 square meters across occupied l2/l3 rooms, excluding other flats, common building circulation, parking, balcony and top flats. Its historical construction illustration is not a current property price, family wealth inference or app-saving claim; none is added to the story.
- Shared household chapter narration is assessed as rendered, without inventing member-ID violations. First-run and outro may name family participants. Human names/roles/interests are accepted as authored; no cultural or country biography is inferred.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/contact-sheets/rademaker-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 08 before copy update - 2026-12-19/contact-sheets/rademaker-mobile.jpg>)
