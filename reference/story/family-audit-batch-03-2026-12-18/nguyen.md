> Historical audit: see the [updated nguyen script](../family-copy-update-batch-03-2026-12-18/nguyen.md). Images below preserve the pre-update review state.

# Nguyen · Black Tower Modern · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 24-stop tour gives this affectionate family credible shared routines: Linh organises school commitments, Duc maintains a cycling project, and Mai and Bao read, draw, help at home and prepare a marble run. The modeled desk, bunk beds, dining table, breakfast bar and planter support those stories. Required revisions concern named agent personas, a bicycle described beside an exterior stop, an unstated chore-recording step and stale author notes. Browser handoff, reader storage, notifications and client synchronisation need configuration evidence, not declarations of product failure. All ten supplied derived scripts and four character ads were reviewed.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Black Tower Modern |
| Family / source variant | Nguyen · nguyen |
| Estimated construction comparison | $350,000; approximately 203 m² / 2,186 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two parents, two children, and one Companion Core on the credenza. |
| Current family introduction | Linh schedules shifts at a hospital, and Duc builds cloud systems for a living. Mai, eleven, and Bao, eight, share the bunk room upstairs. One Companion Core on the living-room credenza serves all four. |
| Source | [content/families/nguyen.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json) |
| Camera lock | [content/families/nguyen.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=modernhome-nora&family=nguyen) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Linh | 39 / parent | hospital scheduler | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Duc | 41 / parent | cloud engineer | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Mai | 11 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Bao | 8 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Linh's school forms, family calendar and password retrieval fit a parent with hospital-scheduling skills. No clinical work or hospital records need to be invented.
- Duc's own cycling repository and deliberately configured reminder fit a cloud engineer while keeping his employer's systems outside the household story.
- Mai, eleven, and Bao, eight, share age-appropriate reading, drawing, shopping and chore tasks. Linh operates the chat model, checks a science book and supports the children's explanation.
- The marble-run sketch, Mai's labels and the later photograph form a coherent creative thread. The cardboard construction can be narrated offscreen; it need not be a new modeled object.
- Duc's owned music, Bao's ferry photograph and the garden note offer distinct personal uses alongside school tasks.
- Both contact sheets and inspected full frames support the Core credenza, sofas, shared desk/laptop, bunk beds, oval dining table, breakfast bar and front planter. No rendered people are expected.
- Afternoon listening, Saturday coding and future Thursday bin day are separate moments in a spatial tour. The school concert, trip form and fair can be separate events.
- The current Companion Planning catalogue, package database path and upstream SQLite documentation support personal local scheduling. I found no basis to transplant an older Markdown-storage objection into this review.

## Findings and recommendations

### nguyen-01 · P1 · Companion profiles; ftue-hello; garage-roller; dining-form; author notes; scene cut 07 and selected film

Confirmed editorial mismatch: Cricket and Ember remain personal agent names, accompanied by personality arrays. The greeting identifies the agent by name; full frames 06 and 15 visibly print names despite the generic 'with the agent' badge. Source notes and cut 07 repeat them.

**Recommendation:** In a later copy pass remove companion name/personality fields and personal naming from titles, narration, dialogue and notes. Use 'the agent' for its role and OpenClaw WebCLI or Hermes for the product. Preserve jobs, limits, runtime/voice/memory settings, owner/approval IDs and all beat IDs.

**Evidence:** [content/families/nguyen.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:27>); [content/families/nguyen.json:49](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:49>); [content/families/nguyen.json:262](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:262>); [content/families/nguyen.json:267](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:267>); [content/families/nguyen.json:408](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:408>); [content/families/nguyen.json:589](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:589>); [content/families/nguyen.json:938](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:938>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1259](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1259>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/06-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/06-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/15-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/15-desktop.jpg>)

### nguyen-02 · P2 · garage-repo; scene cut 01; nguyen-duc ad; selected film

Confirmed framing mismatch, not an absent household bicycle: the body says Duc works 'beside his bike', but desktop/mobile frame 09 shows the driveway, car and facade. The house places the bicycle inside Garage & Utility; the bake resolves this stop to driveway. There is no visible bicycle or computing device in that view.

**Recommendation:** Keep Duc's cycling project and Gitea purpose, but describe the garage/driveway setting without asserting a bicycle beside him. A concise repository-check or code-storage action can use his already established phone. Do not invent a garage laptop, move the camera or imply a demonstrated Git push.

**Evidence:** [content/families/nguyen.json:343](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:343>); [content/families/nguyen.json:372](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:372>); [content/families/nguyen.bake.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.bake.json:1>); [content/houses/modernhome-nora.json:799](</home/liam/devel/ci/CI-Virtual-Home/content/houses/modernhome-nora.json:799>); [content/houses/modernhome-nora.json:835](</home/liam/devel/ci/CI-Virtual-Home/content/houses/modernhome-nora.json:835>); [content/houses/modernhome-nora.plan.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/houses/modernhome-nora.plan.json:1>); [content/story/ads.json:4986](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:4986>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1079](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1079>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-mobile.jpg>)

### nguyen-03 · P2 · dining-form and Linh's form-preparation job/limits

Verify handoff, not a confirmed unsupported capability: the wrapper supplies browser automation, but the school portal, authentication and review/submission path are unspecified. The story moves from preparation in the agent's own browser to Linh pressing send. The dining-table capture demonstrates neither shared browser state nor form submission.

**Recommendation:** Keep Linh providing the school details and deciding what is submitted. Describe reviewing the prepared answers and submitting the form herself, conditional on access to the actual form. Avoid promising automatic transfer of a completed session into her browser; preserve the website-access disclosure.

**Evidence:** [content/families/nguyen.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:30>); [content/families/nguyen.json:38](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:38>); [content/families/nguyen.json:561](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:561>); [content/families/nguyen.json:589](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:589>); [content/story/catalog-apps.json:122](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:122>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:1](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:1>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/15-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/15-desktop.jpg>)

### nguyen-04 · P2 · kids-tides: family library on the Core

Verify storage configuration: reading/bookmarking is supported. Upstream distinguishes browser-cache storage from a server data source. The sibling package enables HTTP storage and OPDS, but its packaging notes describe additional routing/data-source requirements and a local-port limitation. These support a possible Core library, not proof that this household uses it.

**Recommendation:** Keep Mai reading the family's sea book and bookmarking it. Retain the Core-library claim only for the configured data source; otherwise describe the imported book without assigning its storage location. Do not assume paid sync, cloud storage or cross-device bookmark persistence.

**Evidence:** [content/families/nguyen.json:651](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:651>); [content/families/nguyen.json:670](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:670>); [content/story/catalog-apps.json:6481](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6481>); [content/story/app-media.json:4303](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4303>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40>); [../CI-Marketplace/apps/koodo-reader/README.md:39](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:39>); [../CI-Marketplace/apps/koodo-reader/README.md:81](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:81>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/17-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/17-desktop.jpg>)

### nguyen-05 · P2 · garage-ping; scene cut 08; notification scope

Verify configured delivery: n8n can schedule the reminder and ntfy can deliver it, but a published/active workflow, correct timezone, topic and subscribed device are not evidenced. The sibling ntfy package leaves its upstream relay configurable and empty by default. No phone platform is authored, so instant iOS delivery or a wholly local push path cannot be assumed.

**Recommendation:** Keep Duc deliberately setting a Wednesday-afternoon reminder for Thursday bins, with ntfy as the delivery tool. Scope delivery to his configured subscription and preserve the existing transport caveat. If the cut needs a second product label, use concise note text: its authored chips omit ntfy while the tour adds the existing with name. Do not add a third service chip under the current validator rule.

**Evidence:** [content/families/nguyen.json:420](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:420>); [content/families/nguyen.json:451](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:451>); [content/families/nguyen.json:945](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:945>); [content/story/catalog-apps.json:1375](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1375>); [../CI-Marketplace/apps/n8n/docker-compose.json:1](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:1>); [../CI-Marketplace/apps/ntfy/docker-compose.json:1](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/docker-compose.json:1>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1287](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1287>); [assets/story/film/cut/plan.ts:207](</home/liam/devel/ci/CI-Virtual-Home/assets/story/film/cut/plan.ts:207>); [scripts/story/lib/apps.mts:69](</home/liam/devel/ci/CI-Virtual-Home/scripts/story/lib/apps.mts:69>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/11-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/11-desktop.jpg>)

### nguyen-06 · P3 · kitchen-chores; scene cut 09

The siblings agree to swap chores, then the parents can check the swap in Donetick. The copy never states who records the changed assignments. This is a small human-to-app handoff gap, not evidence that Donetick lacks task assignment.

**Recommendation:** Say Mai records the agreed table/dishes assignments in Donetick so the parents can review them. Keep the siblings' agreement and existing chores; do not invent automatic swapping, an NFC interaction or new permissions.

**Evidence:** [content/families/nguyen.json:459](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:459>); [content/families/nguyen.json:485](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:485>); [content/story/catalog-apps.json:2316](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:2316>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1317](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1317>)

### nguyen-07 · P2 · garden-hydrangea: Joplin Server and receiving laptop

Verify client setup: the package is Joplin Server plus its database, not the phone/laptop note editors. The source jumps from a phone edit to server-delivered laptop content without identifying configured clients or a completed sync. The planter image supports garden context, not that transfer.

**Recommendation:** Identify the note apps on the phone and existing family laptop as clients configured to use Joplin Server on the Core. Keep Linh's garden note and new-growth photograph. Make the later availability depend on synchronisation; avoid an instantaneous push or additional laptop claim.

**Evidence:** [content/families/nguyen.json:882](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:882>); [content/families/nguyen.json:904](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:904>); [content/families/nguyen.json:940](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:940>); [content/story/catalog-apps.json:7832](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7832>); [../CI-Marketplace/apps/joplin/docker-compose.json:1](</home/liam/devel/ci/CI-Marketplace/apps/joplin/docker-compose.json:1>); [content/houses/modernhome-nora.json:1657](</home/liam/devel/ci/CI-Virtual-Home/content/houses/modernhome-nora.json:1657>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/23-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/23-desktop.jpg>)

### nguyen-08 · P2 · Internal author notes

Confirmed stale source metadata, not rendered narration: the first note names LibrePhotos although the authored photo beat uses Immich. It also describes garage beats anchored on the bicycle and room, while the current garage chapter resolves to driveway/front-door exterior views. Other notes retain personal agent names.

**Recommendation:** Update the internal notes to identify Immich and the actual exterior anchors; remove personal agent references. Preserve the valid owned-media, downloaded-language-model, client/server and external-transport boundaries. Do not treat QA/setup images or successful caption navigation as proof of the narrated app workflows.

**Evidence:** [content/families/nguyen.json:305](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:305>); [content/families/nguyen.json:938](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:938>); [content/families/nguyen.bake.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.bake.json:1>); [content/story/app-media.json:4057](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4057>); [content/story/app-media.json:4303](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4303>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/11-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/11-desktop.jpg>)

### nguyen-09 · P2 · closing.body and existing hardware CTA

The closing asks visitors to browse the Companion Hub store and pick apps, while its only authored button says See Companion Core and opens the hardware page. This is the same destination-expectation mismatch identified elsewhere, not a broken link or a privacy/savings failure.

**Recommendation:** Keep the button label and URL. End by inviting visitors to explore Companion Core for their household; retain task-specific app links for app-store browsing.

**Evidence:** [content/families/nguyen.json:931](</home/liam/devel/ci/CI-Virtual-Home/content/families/nguyen.json:931>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Duc brings the parcel inside | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep Duc's named participation, the arrival and the credenza destination. The First run header is a phase label. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the children's participation and concise contents; preserve existing setup controls. |
| 03 `ftue-plug-in` | Bao gets to press the button | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the family sequence without adding hardware promises or new interactions. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep Linh's named phone setup, the step order and the existing metadata. |
| 05 `ftue-pick` | Choosing the first agents and apps | [HomeHub](https://hub.ci.computer/store/homehub), [VaultWarden](https://hub.ci.computer/store/vaultwarden), [Gitea](https://hub.ci.computer/store/gitea) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the products and installation internet note; a later tightening can end on the first apps being chosen. |
| 06 `ftue-hello` | Cricket says good morning | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Linh | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; caption navigation only | Revise | Use a first greeting from 'the agent', retaining Linh and OpenClaw WebCLI as human/product names. |
| 07 `living-music` | An album for the afternoon | [Navidrome](https://hub.ci.computer/store/navidrome) | Duc | stream your own music collection to any device | The living room; medium view of mid century sofa | mid century sofa; caption navigation only | Keep | Keep ownership and phone playback explicit, without imported streaming-service content or savings claims. |
| 08 `living-album` | Bao finds the ferry photo | [Immich](https://hub.ci.computer/store/immich) | Bao | back up, search and organise your family photos and videos | The living room; wide view of slipcover sofa | slipcover sofa; caption navigation only | Keep | Keep Bao's photo choice; lead with it when tightening copy and leave startup caveats in internal guidance. |
| 09 `garage-repo` | A weekend project for Duc | [Gitea](https://hub.ci.computer/store/gitea) | Duc | host private Git repositories, pull requests and issues on your Core | Duc in the garage; medium view of driveway | driveway; caption navigation only | Revise | Keep the hobby and Core repository, removing the literal bicycle placement and any implied garage laptop. |
| 10 `garage-roller` | Ember drafts the landlord note | [Hermes](https://hub.ci.computer/store/ci-hermes) | Duc | talks to you through the messaging platform you pick, from one self-hosted app | Duc in the garage; close view of driveway | driveway; caption navigation only | Revise | Use the agent's functional role, retain Duc's read/send decision and the exact chat-service note. |
| 11 `garage-ping` | A reminder before bin day | [n8n](https://hub.ci.computer/store/n8n), [ntfy](https://hub.ci.computer/store/ntfy) | Duc | connect your apps with workflows | Duc in the garage; medium view of front door | front door; caption navigation only | Verify | Keep the deliberate reminder setup and configured-delivery boundary; identify ntfy clearly in derived card text. |
| 12 `kitchen-chores` | Mai sets the table tonight | [Donetick](https://hub.ci.computer/store/donetick) | Mai | assign and track household chores and recurring tasks, with NFC tag completion | Kitchen and dining; close view of fridge | fridge; caption navigation only | Revise | Make Mai recording the changed assignments explicit, retaining parental review. |
| 13 `kitchen-list` | Bao adds eggs to the list | [HomeHub](https://hub.ci.computer/store/homehub) | Bao | a shared household hub for shopping, chores and a recipe book | Kitchen and dining; medium view of breakfast bar | breakfast bar; caption navigation only | Keep | Keep the two deliberate additions and shared list; do not imply a live list update from the tour controls. |
| 14 `dining-week` | Linh makes time for the concert | [Companion Planning](https://hub.ci.computer/store/ci-planning) | Linh | plan tasks and time blocks in one local file on your Core | Kitchen and dining; wide view of oval dining table | oval dining table; caption navigation only | Keep | Keep the personal scheduling task; 'work hours' can clarify her role without adding a new job or integration. |
| 15 `dining-form` | Cricket gets the trip form ready | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Linh | an agent with browser automation and tool use, running in a sandboxed app on your Core | Kitchen and dining; close view of oval dining table | oval dining table; caption navigation only | Revise | Use 'the agent'; describe prepared answers that Linh reviews before submitting the form herself, preserving the internet note. |
| 16 `dining-vault` | Linh finds the forgotten password | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Linh | store every password in a vault you host | Kitchen and dining; medium view of oval dining table | oval dining table; caption navigation only | Keep | Keep a previously saved credential and Linh's operation; retain 'works with the Bitwarden apps' without calling the server Bitwarden. |
| 17 `kids-tides` | Mai bookmarks the tides chapter | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Mai | read ebooks in your browser, with bookmarks and notes, from a library on your Core | The bunk room; medium view of laptop | laptop; caption navigation only | Verify | Keep the sea book and bookmark; qualify its Core-library location or describe the imported book alone. |
| 18 `kids-bridge` | Bao sketches the marble run | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Bao | a whiteboard with a hand-drawn look to sketch ideas together | The bunk room; close view of laptop | laptop; caption navigation only | Keep | Keep the sketch and labels as the first step in the later photograph's creative thread. |
| 19 `kids-welcome` | A welcome for a new classmate | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Mai | translate text and documents on your own Core | The bunk room; close view of laptop | laptop; caption navigation only | Keep | Keep Portuguese as the authored task. If tightening, describe typing/checking the welcome rather than spending a sentence on brand substitution. |
| 20 `kids-photo` | Bao shares the finished marble run | [PairDrop](https://hub.ci.computer/store/pairdrop) | Bao | send files between phones and laptops on the same Wi-Fi | The bunk room; wide view of room | room; caption navigation only | Keep | Keep the existing photograph and receiving family laptop; retain consent/receiver checking if detail is later tightened. |
| 21 `kids-fractions` | Why do volcanoes erupt? | [Open WebUI](https://hub.ci.computer/store/open-webui) | Linh | chat with models running on your own Core, from any browser | The bunk room; medium view of laptop | laptop; caption navigation only | Keep | Keep the science-book check and adult operator; preserve the ID and avoid claiming authoritative model answers. |
| 22 `kids-reading` | One note for each book | [Obsidian](https://hub.ci.computer/store/obsidian) | Mai | the Obsidian note app in your browser; notes stay as local Markdown files | The bunk room; close view of laptop | laptop; caption navigation only | Keep | Keep the reading log without adding sync to Koodo or calling Obsidian open source. |
| 23 `garden-hydrangea` | Linh checks last spring’s growth | [Joplin Server](https://hub.ci.computer/store/joplin) | Linh | Sync notes between devices through the Core. | Out in the garden; medium view of planter | planter; caption navigation only | Verify | Identify configured note clients and use the established family laptop; preserve the garden observation without a timed push promise. |
| 24 `outro-street` | A bike and a marble run | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the concise family payoff and existing Core destination/CTA. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Duc brings the parcel inside

`ftue-delivery` · **Keep**

**Current caption:** Duc picks up the parcel at the front door and carries it to the living room credenza.

| Check | Assessment |
| --- | --- |
| Character | Duc bringing a small parcel into the family home is credible. |
| App | Arrival/setup story, with no third-party app claim. |
| Scene | Both sheets show the route into the living area; later setup views confirm the credenza. |
| Issue | No material story contradiction. Family actions are narrated offscreen. |
| Recommendation | Keep Duc's named participation, the arrival and the credenza destination. The First run header is a phase label. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Mai reads the guide aloud, and Bao holds the cable.

| Check | Assessment |
| --- | --- |
| Character | Mai reading and Bao holding the cable are age-appropriate shared tasks. |
| App | Authored unboxing sequence, not an app demonstration. |
| Scene | The Core is on the modeled credenza in both sheets; loose packaging items need not be new props. |
| Issue | No material contradiction in the shared task. |
| Recommendation | Keep the children's participation and concise contents; preserve existing setup controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/02-mobile.jpg>) |

### 03 · Bao gets to press the button

`ftue-plug-in` · **Keep**

**Current caption:** Duc plugs in the Companion Core. Bao presses the button and the Core opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Duc handles power while Bao presses the button. |
| App | Power-on precedes the authored network instructions. |
| Scene | Both sheets show the Core and its power emphasis. |
| Issue | No editorial mismatch; a capture does not certify real device/network setup. |
| Recommendation | Keep the family sequence without adding hardware promises or new interactions. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** On her phone, Linh opens the Wi-Fi settings and joins the Core's own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Linh choosing home Wi-Fi on her own phone fits. |
| App | Core-network connection precedes home-network selection; the phone rows preserve the password step. |
| Scene | The credenza and instructional phone card fit the context. |
| Issue | No real phone-settings operation is demonstrated. |
| Recommendation | Keep Linh's named phone setup, the step order and the existing metadata. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/04-mobile.jpg>) |

### 05 · Choosing the first agents and apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Linh picks OpenClaw and Duc picks Hermes. They add HomeHub, VaultWarden and Gitea, then walk away.

| Check | Assessment |
| --- | --- |
| Character | The adults choose tools for family administration and Duc's code. |
| App | The two agent products and HomeHub, VaultWarden and Gitea have distinct purposes. |
| Scene | Core and Hub phone card support the setup explanation. |
| Issue | 'Then walk away' is an unnecessary staging jump before the next greeting, not a capability contradiction. |
| Recommendation | Keep the products and installation internet note; a later tightening can end on the first apps being chosen. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/05-mobile.jpg>) |

### 06 · Cricket says good morning

`ftue-hello` · **Revise**

**Current caption:** Linh greets her new agent, Cricket. The reply comes from the Core on the credenza.

**Agent dialogue (current source):** Good morning, Linh. I am Cricket. What comes first?

| Check | Assessment |
| --- | --- |
| Character | Linh trying the agent before asking for school-form help is coherent. |
| App | A modest OpenClaw greeting does not need a school-portal integration. |
| Scene | Full frame 06 visibly prints the personal agent name next to a generic agent badge. |
| Issue | Personal name and self-identification remain. |
| Recommendation | Use a first greeting from 'the agent', retaining Linh and OpenClaw WebCLI as human/product names. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/06-mobile.jpg>) |

### 07 · An album for the afternoon

`living-music` · **Keep**

**Current caption:** From the sofa, Duc picks an album from his own collection. Navidrome streams it from the Core to his phone.

| Check | Assessment |
| --- | --- |
| Character | Duc listening to his own album gives him leisure beyond engineering. |
| App | Owned music streaming is a strong Navidrome use; the Spotify comparison is task specific. |
| Scene | Both sheets show the sofa; listening on his phone is narrated. |
| Issue | No subscription-catalogue or universal-device compatibility promise is made. |
| Recommendation | Keep ownership and phone playback explicit, without imported streaming-service content or savings claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/07-mobile.jpg>) |

### 08 · Bao finds the ferry photo

`living-album` · **Keep**

**Current caption:** Immich took a while to start the first time. Now Bao browses the family photos on the Core and picks his favourite from last summer’s ferry trip.

| Check | Assessment |
| --- | --- |
| Character | Eight-year-old Bao choosing a ferry-trip photograph is plausible. |
| App | Browsing an existing family photo collection fits Immich without a chat model. |
| Scene | The sofa supports family browsing; no actual ferry image is displayed. |
| Issue | The cold-start opening is an implementation digression, not a capability contradiction. |
| Recommendation | Keep Bao's photo choice; lead with it when tightening copy and leave startup caveats in internal guidance. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/08-mobile.jpg>) |

### 09 · A weekend project for Duc

`garage-repo` · **Revise**

**Current caption:** Duc spends the week building cloud systems. On Saturday, beside his bike, he pushes his cycling script to Gitea on the Core.

| Check | Assessment |
| --- | --- |
| Character | A cloud engineer's own cycling script is a strong personal-project fit. |
| App | Gitea repository hosting fits; no CI runner or deployment is promised. |
| Scene | Full desktop/mobile frame 09 shows the exterior driveway and car; the modeled bicycle is inside the garage. |
| Issue | The exact 'beside his bike' placement is unsupported in this shot. |
| Recommendation | Keep the hobby and Core repository, removing the literal bicycle placement and any implied garage laptop. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/09-mobile.jpg>) |

### 10 · Ember drafts the landlord note

`garage-roller` · **Revise**

**Current caption:** The garage door sticks. Duc messages Ember the details. Ember drafts a note for the landlord on the Core's local model. Duc reads it and sends it himself.

**Agent dialogue (current source):** Here it is, short and polite. You decide whether it goes.

| Check | Assessment |
| --- | --- |
| Character | Duc drafting a landlord maintenance request suits the authored situation. |
| App | Hermes drafting with a selected local model and human sending is plausible; the external-chat note is present. |
| Scene | The exterior garage/driveway is useful context; no door animation or message interface is expected. |
| Issue | Personal agent naming persists in the hook/body and author note. |
| Recommendation | Use the agent's functional role, retain Duc's read/send decision and the exact chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/10-mobile.jpg>) |

### 11 · A reminder before bin day

`garage-ping` · **Verify**

**Current caption:** Duc keeps forgetting the bins on Thursday mornings. He sets up an n8n workflow on the Core to send a reminder through ntfy the afternoon before.

| Check | Assessment |
| --- | --- |
| Character | A scheduled bin reminder suits Duc's technical skills and household responsibility. |
| App | n8n scheduling plus ntfy delivery is plausible after configuration. |
| Scene | Full frame 11 shows the entrance; no real reminder or device alert is demonstrated. |
| Issue | Schedule activation, timezone, subscription and platform delivery are unverified. |
| Recommendation | Keep the deliberate reminder setup and configured-delivery boundary; identify ntfy clearly in derived card text. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/11-mobile.jpg>) |

### 12 · Mai sets the table tonight

`kitchen-chores` · **Revise**

**Current caption:** Mai swaps chores with Bao by the fridge. She’ll set the table and he’ll dry the dishes. Their parents can check the swap in Donetick.

| Check | Assessment |
| --- | --- |
| Character | Mai and Bao negotiating table-setting and dishes is warm and age appropriate. |
| App | Assigned chores fit Donetick, without requiring an automatic swap feature. |
| Scene | The fridge and kitchen match both contact sheets. |
| Issue | The agreed swap jumps to an app record without a recording action. |
| Recommendation | Make Mai recording the changed assignments explicit, retaining parental review. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/12-mobile.jpg>) |

### 13 · Bao adds eggs to the list

`kitchen-list` · **Keep**

**Current caption:** At the breakfast bar, Bao adds eggs to the HomeHub shopping list. Mai adds oranges. Both appear on the same list on the Core.

| Check | Assessment |
| --- | --- |
| Character | Bao adding eggs while Mai adds oranges is a useful shared task. |
| App | HomeHub's shared shopping list suits the household market and existing Cozi mapping. |
| Scene | The breakfast bar and stools match the pictured setting. |
| Issue | No automatic grocery purchase, pantry inference or new app integration is promised. |
| Recommendation | Keep the two deliberate additions and shared list; do not imply a live list update from the tour controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/13-mobile.jpg>) |

### 14 · Linh makes time for the concert

`dining-week` · **Keep**

**Current caption:** At the oval table, Linh fits the school concert around her new hospital shifts. Companion Planning keeps the week in one local file on the Core.

| Check | Assessment |
| --- | --- |
| Character | Linh planning a school concert around work fits a hospital scheduler and parent. |
| App | Personal tasks/time blocks fit Companion Planning; the SQLite packaging supports local planning storage. |
| Scene | Full frame 14 shows the oval table and nearby Core credenza. |
| Issue | No hospital-system or automatic work-roster import is claimed. Her job need not be reinterpreted as clinical work. |
| Recommendation | Keep the personal scheduling task; 'work hours' can clarify her role without adding a new job or integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/14-mobile.jpg>) |

### 15 · Cricket gets the trip form ready

`dining-form` · **Revise**

**Current caption:** The school trip form is due. Linh asks Cricket to fill it in, and Cricket prepares it in its own browser. Linh reads every line before she presses send.

**Agent dialogue (current source):** The form is ready. Please read it before you send it.

| Check | Assessment |
| --- | --- |
| Character | Linh supplying school details and making the submission decision fits. |
| App | General browser-assisted preparation is supported; the real school-form handoff remains Verify. |
| Scene | Full frame 15 shows the dining table and named agent caption, with no form UI. |
| Issue | The name must change, and the review/submission path from the agent's browser is unspecified. |
| Recommendation | Use 'the agent'; describe prepared answers that Linh reviews before submitting the form herself, preserving the internet note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/15-mobile.jpg>) |

### 16 · Linh finds the forgotten password

`dining-vault` · **Keep**

**Current caption:** Mai forgets her reading-site password. Linh finds it in VaultWarden, a vault the family hosts on the Core. It works with the Bitwarden apps.

| Check | Assessment |
| --- | --- |
| Character | Linh helping Mai recover a saved reading-site password is appropriate parental support. |
| App | Retrieving a stored credential through the unofficial Bitwarden-compatible VaultWarden server fits its purpose. |
| Scene | The oval table is contextual; no actual password is shown. |
| Issue | No universal password recovery or sharing configuration is asserted. |
| Recommendation | Keep a previously saved credential and Linh's operation; retain 'works with the Bitwarden apps' without calling the server Bitwarden. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/16-mobile.jpg>) |

### 17 · Mai bookmarks the tides chapter

`kids-tides` · **Verify**

**Current caption:** Mai reads the tides chapter of a sea book in Koodo Reader and bookmarks the page for class. The book comes from the family's library on the Core.

| Check | Assessment |
| --- | --- |
| Character | Mai reading and bookmarking for class fits an eleven-year-old learner. |
| App | Koodo reading/bookmarking fits; Core-library storage depends on the configured data source. |
| Scene | Full frame 17 shows the actual shared desk/laptop, with a blank illustrated display. |
| Issue | Server storage, client data source and routed access are not established by this view. |
| Recommendation | Keep the sea book and bookmark; qualify its Core-library location or describe the imported book alone. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/17-mobile.jpg>) |

### 18 · Bao sketches the marble run

`kids-bridge` · **Keep**

**Current caption:** At their desk, Bao sketches ramps in Excalidraw for the school fair. Mai adds labels so visitors can follow the marble’s path.

| Check | Assessment |
| --- | --- |
| Character | Bao drawing ramps and Mai adding labels is a credible shared school-fair project. |
| App | A simple Excalidraw sketch suits an eight-year-old maker; sequential edits can share one laptop. |
| Scene | Full frame 18 shows the modeled shared desk and laptop. |
| Issue | No requirement for remote collaboration, simultaneous accounts or a rendered cardboard build. |
| Recommendation | Keep the sketch and labels as the first step in the later photograph's creative thread. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/18-mobile.jpg>) |

### 19 · A welcome for a new classmate

`kids-welcome` · **Keep**

**Current caption:** Mai wants the welcome sign in Portuguese. She tries LibreTranslate in place of Google Translate. The downloaded language model runs on the Core.

| Check | Assessment |
| --- | --- |
| Character | Mai preparing a welcome sign is kind and age appropriate. |
| App | LibreTranslate is a translation tool, not a child-operated conversational agent; downloaded-model wording is scoped. |
| Scene | The desk/laptop is visible; the sign can remain narrated project material. |
| Issue | No cultural biography or demonstrated translation result should be inferred from the language choice. |
| Recommendation | Keep Portuguese as the authored task. If tightening, describe typing/checking the welcome rather than spending a sentence on brand substitution. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/19-mobile.jpg>) |

### 20 · Bao shares the finished marble run

`kids-photo` · **Keep**

**Current caption:** The cardboard marble run is ready for the fair. Bao uses PairDrop to send its picture from Linh’s phone to the family laptop over home Wi-Fi.

| Check | Assessment |
| --- | --- |
| Character | Bao transferring the finished project's picture from Linh's phone is a plausible supervised family task. |
| App | PairDrop fits a phone-to-laptop file transfer on home Wi-Fi. |
| Scene | Full frame 20 shows the bunk room; the family's laptop is established at its desk. The cardboard run can be offscreen. |
| Issue | No requirement for a physical marble-run prop, cloud upload or guaranteed transfer without a receiving device. |
| Recommendation | Keep the existing photograph and receiving family laptop; retain consent/receiver checking if detail is later tightened. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/20-mobile.jpg>) |

### 21 · Why do volcanoes erupt?

`kids-fractions` · **Keep**

**Current caption:** Bao asks why volcanoes erupt. Linh asks a local model through Open WebUI and checks the answer against a science book. Mai explains it to Bao.

| Check | Assessment |
| --- | --- |
| Character | Bao asks a science question, Linh operates the model and verifies it, and Mai explains it to Bao. |
| App | Open WebUI with a local model fits parent-led assistance; the children do not operate the chat app. |
| Scene | The desk/laptop is visible; a narrated reference book does not require a bookshelf prop. |
| Issue | The internal fractions ID differs from the volcano topic but is a stable route, not public narrative. |
| Recommendation | Keep the science-book check and adult operator; preserve the ID and avoid claiming authoritative model answers. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/21-mobile.jpg>) |

### 22 · One note for each book

`kids-reading` · **Keep**

**Current caption:** Mai finishes another book and opens her reading log on the laptop. Obsidian saves her notes as plain Markdown files on the Core.

| Check | Assessment |
| --- | --- |
| Character | Mai keeping a reading log fits her established interest. |
| App | Human-written Markdown notes fit the browser-packaged Obsidian app. |
| Scene | Both sheets show the laptop on the shared desk. |
| Issue | This log and Koodo's page bookmark have separate purposes; no integration is implied. |
| Recommendation | Keep the reading log without adding sync to Koodo or calling Obsidian open source. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/22-mobile.jpg>) |

### 23 · Linh checks last spring’s growth

`garden-hydrangea` · **Verify**

**Current caption:** By the planter, Linh opens last spring’s garden note on her phone and adds a picture of the new growth. Joplin Server syncs it to her laptop.

| Check | Assessment |
| --- | --- |
| Character | Linh comparing garden notes and adding a growth picture is plausible. |
| App | Joplin Server is a sync target; separate clients and their configuration are needed. |
| Scene | Full frame 23 shows the front planter and existing greenery. |
| Issue | Phone-to-laptop synchronisation and the receiving client are unverified. |
| Recommendation | Identify configured note clients and use the established family laptop; preserve the garden observation without a timed push promise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/23-mobile.jpg>) |

### 24 · A bike and a marble run

`outro-street` · **Keep**

**Current caption:** Duc’s cycling code and the children’s marble run sketch share the Companion Core on the living room credenza.

| Check | Assessment |
| --- | --- |
| Character | Duc's cycling code and the children's sketch recall distinct family interests. |
| App | Summarises repository and drawing storage without claiming cross-app integration. |
| Scene | Both sheets return to the exterior and keep the Core's living-room location consistent. |
| Issue | The bicycle is a household interest here, not an assertion that it is visible beside the exterior camera. |
| Recommendation | Keep the concise family payoff and existing Core destination/CTA. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/24-mobile.jpg>) |

## Closing review

**Current closing:** Your family's lists, passwords and homework can live on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The household recap is coherent, but the request to browse the Hub store does not match the Core product-page button.

**Recommendation:** Keep the existing Core CTA and change the closing invitation to exploring the hardware for the household. Keep app browsing in the existing app links; add no savings or blanket privacy claims.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A weekend project for Duc

`nguyen-scene-01-garage-repo` · 15.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garage-repo | Duc spends the week building cloud systems. On Saturday, beside his bike, he pushes his cycling script to Gitea on the Core. | Gitea, alternative to GitHub | — |

**Issue:** The exact hook/body keep a good cycling-code task but assert the unseen bicycle beside Duc. This same selection drives his character ad.

**Recommendation:** Keep Gitea/GitHub chips and the Core CTA; remove the literal bicycle placement from the source narration without changing the driveway shot.

### 02 · Linh finds the forgotten password

`nguyen-scene-02-dining-vault` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-vault | Mai forgets her reading-site password. Linh finds it in VaultWarden, a vault the family hosts on the Core. It works with the Bitwarden apps. | VaultWarden, alternative to LastPass | — |

**Issue:** The full three-sentence caption retains Linh retrieving Mai's stored password and the Bitwarden-app compatibility wording. No actual credential is displayed.

**Recommendation:** Keep the narrow saved-password task, VaultWarden/LastPass mapping and scripted-scene end disclosure.

### 03 · Bao sketches the marble run

`nguyen-scene-03-kids-bridge` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-bridge | At their desk, Bao sketches ramps in Excalidraw for the school fair. Mai adds labels so visitors can follow the marble’s path. | Excalidraw, alternative to Miro | — |

**Issue:** The sketch-and-label sequence fits both children and the real desk/laptop. Its complete caption needs no manufactured app result or cardboard prop.

**Recommendation:** Keep Excalidraw/Miro chips, sibling cooperation and the existing Core CTA.

### 04 · A welcome for a new classmate

`nguyen-scene-04-kids-welcome` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-welcome | Mai wants the welcome sign in Portuguese. She tries LibreTranslate in place of Google Translate. The downloaded language model runs on the Core. | LibreTranslate, alternative to Google Translate | — |

**Issue:** The complete caption identifies a Portuguese welcome sign, LibreTranslate and a downloaded model. No personal language history or paid translation feature is required.

**Recommendation:** Keep the task and downloaded-model boundary; a later tightening can replace the brand-switch sentence with the actual typing/checking action.

### 05 · An album for the afternoon

`nguyen-scene-05-living-music` · 15.00 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-music | From the sofa, Duc picks an album from his own collection. Navidrome streams it from the Core to his phone. | Navidrome, alternative to Spotify | — |

**Issue:** The hook/body specify Duc's own music collection and phone playback, avoiding Spotify-catalogue parity.

**Recommendation:** Keep the personal-library task and existing comparison/CTA/disclosures.

### 06 · Bao finds the ferry photo

`nguyen-scene-06-living-album` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-album | Immich took a while to start the first time. Now Bao browses the family photos on the Core and picks his favourite from last summer’s ferry trip. | Immich, alternative to Google Photos | — |

**Issue:** Bao selecting a ferry-trip photo is coherent. The startup-time opening is extraneous technical framing; it is not proof of a recorded installation.

**Recommendation:** Lead with Bao's existing photo choice in any later tightening, retaining Immich and the family collection without inventing a backup/sharing workflow.

### 07 · Ember drafts the landlord note

`nguyen-scene-07-garage-roller` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garage-roller | The garage door sticks. Duc messages Ember the details. Ember drafts a note for the landlord on the Core's local model. Duc reads it and sends it himself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The hook/body inherit the personal agent name. The real per-part chat-service note is present, and Duc's read/send decision survives.

**Recommendation:** Use the agent's role, retain Hermes and the existing note, and keep the landlord draft as Duc's decision. The attribution footer is not configuration proof.

### 08 · A reminder before bin day

`nguyen-scene-08-garage-ping` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garage-ping | Duc keeps forgetting the bins on Thursday mornings. He sets up an n8n workflow on the Core to send a reminder through ntfy the afternoon before. | n8n, alternative to Zapier | — |

**Issue:** The full caption includes both n8n and ntfy, but its per-part note is null and authored chips name only n8n/Zapier. Delivery remains a configured workflow.

**Recommendation:** Retain the planned reminder and existing mappings; use concise note text for ntfy's role or delivery qualification, preserving the source transport boundary without inventing an alert demonstration.

### 09 · Mai sets the table tonight

`nguyen-scene-09-kitchen-chores` · 16.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-chores | Mai swaps chores with Bao by the fridge. She’ll set the table and he’ll dry the dishes. Their parents can check the swap in Donetick. | Donetick, alternative to Tody | — |

**Issue:** The full caption carries the same verbal-to-app gap as the tour: agreement is followed by parental checking without recording the assignments.

**Recommendation:** Add the deliberate Donetick update while retaining table-setting, dishes, parents' review and the existing Tody comparison.

### 10 · Bao adds eggs to the list

`nguyen-scene-10-kitchen-list` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-list | At the breakfast bar, Bao adds eggs to the HomeHub shopping list. Mai adds oranges. Both appear on the same list on the Core. | HomeHub, alternative to Cozi | — |

**Issue:** Both children's deliberate additions and the shared HomeHub list survive intact; this is distinct from their chore assignments.

**Recommendation:** Keep the HomeHub/Cozi mapping, existing Download Companion CTA and fictional/scripted disclosures.

## Character ads

### Linh · nguyen-linh

**Current hook:** Linh finds the forgotten password

**Current captions:** Mai forgets her reading-site password. Linh finds it in VaultWarden, a vault the family hosts on the Core. It works with the Bitwarden apps.

**Keep:** The selected dining-vault hook and complete caption fit Linh's parental task. Generated ready status does not certify a real vault session.

**Recommendation:** Keep the stored-password retrieval, VaultWarden/LastPass mapping, compatibility wording and existing CTA/disclosures.

### Duc · nguyen-duc

**Current hook:** A weekend project for Duc

**Current captions:** Duc spends the week building cloud systems. On Saturday, beside his bike, he pushes his cycling script to Gitea on the Core.

**Revise:** The garage-repo caption inherits the literal bicycle placement while its matched source pose shows the driveway and car.

**Recommendation:** Apply the same copy correction as cut 01, preserving Gitea, the hobby and selected exterior scene.

### Mai · nguyen-mai

**Current hook:** A welcome for a new classmate

**Current captions:** Mai wants the welcome sign in Portuguese. She tries LibreTranslate in place of Google Translate. The downloaded language model runs on the Core.

**Keep:** The kids-welcome hook/caption fit a school-age learner helping welcome a classmate. Portuguese does not establish anyone's nationality or language biography.

**Recommendation:** Keep LibreTranslate's concrete purpose and downloaded-model scope, with optional typing/checking wording in the later copy pass.

### Bao · nguyen-bao

**Current hook:** Bao sketches the marble run

**Current captions:** At their desk, Bao sketches ramps in Excalidraw for the school fair. Mai adds labels so visitors can follow the marble’s path.

**Keep:** The kids-bridge sketch and Mai's labels suit the maker role and actual shared desk. The existing empty-whiteboard media is not their drawing.

**Recommendation:** Keep the cooperative drawing task and Excalidraw/Miro comparison with the current disclosures/CTA.

## Short-film selection

**Revise:** The eight selected stops are ftue-delivery, ftue-plug-in, ftue-hello, garage-repo, dining-vault, kids-bridge, kids-welcome and outro-street. The bake/snapshot give an estimated 84.605-second selection. It represents all four family members but inherits the named greeting and bicycle placement. The independent 18-second UnCloud series is not this selection.

**Recommendation:** Keep the selected stops, film flags and camera mapping. Correct the greeting and cycling narration in a later copy pass, retain the existing disclaimers and label timing as estimated until audiovisual review. Do not add a new shot, visible build or app operation.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Duc picks up the parcel at the front door and carries it to the living room credenza. |
| ftue-plug-in | Duc plugs in the Companion Core. Bao presses the button and the Core opens its own Wi-Fi network. |
| ftue-hello | Linh greets her new agent, Cricket. The reply comes from the Core on the credenza. |
| garage-repo | Duc spends the week building cloud systems. On Saturday, beside his bike, he pushes his cycling script to Gitea on the Core. |
| dining-vault | Mai forgets her reading-site password. Linh finds it in VaultWarden, a vault the family hosts on the Core. It works with the Bitwarden apps. |
| kids-bridge | At their desk, Bao sketches ramps in Excalidraw for the school fair. Mai adds labels so visitors can follow the marble’s path. |
| kids-welcome | Mai wants the welcome sign in Portuguese. She tries LibreTranslate in place of Google Translate. The downloaded language model runs on the Core. |
| outro-street | Duc’s cycling code and the children’s marble run sketch share the Companion Core on the living room credenza. |

## Recommended next update

- Remove both agent name/personality records and personal naming from the greeting, landlord/form stops and internal notes. Preserve functional jobs, product names, human approvals and every existing ID.
- Correct garage-repo's literal bicycle placement across its source caption, scene cut 01, Duc ad and selected film; keep the exterior pose and cycling hobby.
- Make the Donetick recording step explicit. Keep the children's cooperation and school-fair sketch/photo sequence without adding a modeled marble run or sign.
- Keep school-browser handoff, Koodo server storage, n8n/ntfy delivery and Joplin client setup under Verify. Concise conditional or supplied-input wording can scope these without operating server apps.
- Refresh stale author notes to use Immich and the actual driveway/front-door anchors. Preserve valid chat/web access, model-download and notification caveats.
- If refining otherwise sound copy, lead the Immich scene with Bao's photo choice and the translation scene with the welcome text being entered. Preserve separate examples, ages, roles and interests.
- Apply later approved source changes to the same ten derived plans, four ad IDs and eight film stops. Retain actual per-part notes/chips and existing CTA destinations; parent owns regeneration and audiovisual review.
- Align the closing invitation with the existing See Companion Core hardware button, preserving its label and URL.

## Product evidence

- [CI-OpenClaw wrapper and browser architecture](https://github.com/companionintelligence/CI-OpenClaw): Documents a packaged headless browser and configurable providers. Supports general form preparation; does not prove access to this school form or a review/submission handoff into Linh's browser.

- [Koodo Reader Docker deployment](https://koodoreader.com/en/document/deploy-docker): Distinguishes browser-cache defaults from configured server data sources, storage paths and allowed origins. Core-hosted files require the relevant configuration.

- [Koodo Reader upstream features](https://github.com/koodo-reader/koodo-reader): Supports imported ebook reading and bookmarks. Does not establish this household's data source, account settings or entitlement to unrelated paid/sync features.

- [n8n Schedule Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger): Supports timed workflows with a selected timezone and publication/activation. Does not establish a configured household reminder or delivery to a phone.

- [ntfy notification configuration](https://docs.ntfy.sh/config/#ios-instant-notifications): Explains platform-dependent push delivery and the upstream relay used for instant iOS notifications. Does not identify Duc's phone platform or establish his subscription.

- [Joplin client synchronisation](https://joplinapp.org/help/apps/sync/): Clients synchronise after configuration, while running or through manual sync. Hosting a server alone does not configure the phone and laptop clients.

- [Companion Planning current upstream README](https://raw.githubusercontent.com/companionintelligence/CI-Planning/master/README.md): Describes SQLite-backed tasks/time blocks and optional integrations. Supports the personal-planning task; not proof of hospital-roster integration or this household's deployment settings.

## Limits

- Phase two writes only reference/story/family-audit-batch-03-2026-12-18/nguyen.json. No Nguyen source, bake, house, plan, app package, shared code, generated manifest, screenshot or media was changed. The phase-one Kovacs files remained frozen.
- Reviewed all 24 authored stops, all three say lines, cast ages/jobs/archetypes and companion fields, seven chapters, closing and all seven author notes. No profile bios, home/day outline or detail panels are authored; no missing biography or day schedule was invented.
- Reviewed all ten exact variants in script-snapshot.json houses['nguyen'], including their real per-part notes/chips, hooks, complete text and end cards. Only cut 07 carries a per-part note; cut 08 has no note and its authored chip list omits its existing secondary app. No missing note was inferred from the older export.
- Reviewed all four current content/story/ads.json families['nguyen'].cuts and the source/bake/snapshot film selection. The supplied existing-media.json is an empty inventory; no inventoried local Nguyen master was available for audiovisual review. These are derived plans, not independent voiced 18-second episodes.
- Independently inspected both supplied contact sheets for every stop and full frames 06-desktop, 09-desktop, 09-mobile, 11-desktop, 14-desktop, 15-desktop, 17-desktop, 18-desktop, 20-desktop and 23-desktop. Contact sheets are under /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/nguyen-desktop.jpg and nguyen-mobile.jpg.
- Read /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/nguyen/frames.json: 24 stops on two viewports, all base cards shown, no horizontal overflow and reported target overlap zero. All entries have zero demo pins and hasMore:false; no -more images exist for this family. These are supplied capture-time measurements, not app, geometry or release certification.
- No rendered humans are expected. Offscreen family members, reference books, phones and the photographed cardboard construction are legitimate narrative material. The bicycle finding concerns an exact physical placement at a matched driveway shot, not the absence of a bicycle from the house.
- There are no dedicated prop/app demos here. Navigation and any available disclosure/detail expansion change UI text; they do not push code, submit forms, retrieve credentials, transfer photographs, synchronise notes or send phone notifications.
- Read the actual modernhome-nora house JSON/plan, bake poses/timing, relevant app catalogue/media entries and app-story TSVs. Accepted Immich, Excalidraw and PairDrop media show welcome/empty/discovery states; Companion Planning uses labelled sample data. None establishes this family's narrated results.
- Seven relevant primary sources were consulted, alongside selected sibling package files. No app was run, account connected or household configuration tested. Local sibling checkout contents can differ from catalogue pins and current upstream; those differences are not proof of the installed version or a product failure.
- Koodo's package enables server-side HTTP storage and OPDS, so I did not label it browser-only or broken. Its data-source/routing setup remains unverified. A rejected image containing a Pro link is not evidence that ordinary reading/bookmarking needs a paid tier.
- The Planning package uses DB_PATH and a persistent data mount; both the sibling README and current upstream describe SQLite. Personal scheduling is supported without claiming hospital integration, automatic roster import or an absolute no-network guarantee.
- The bake has durations:'estimated' and voiceSha:null; its tour duration is 372.717 seconds and film selection 84.605 seconds. The ad manifest is estimated. I reviewed authored narration/dialogue and source plans, not a new audio recording or rendered cut.
- Keep means no material editorial contradiction for the stated task and setting. It does not certify accounts, credentials, device compatibility, every scroll position, hidden geometry, package configuration or app execution. Verify identifies specific setup boundaries without demanding full service tests.
- Existing mappings and labelled Hub price/privacy disclosures were treated as task-specific catalogue statements, not independently refreshed prices, savings or full feature parity. No additional SaaS comparison or new household fact is recommended.
- No nationality, migration history, cultural motivation, clinical duties or language fluency was inferred from the surname, Portuguese sign, ferry trip, job title or house style. Later copy should preserve the documented people and their independent interests.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/nguyen-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/nguyen-mobile.jpg>)
