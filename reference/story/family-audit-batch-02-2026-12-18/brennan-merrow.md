# Brennan · Split-Level Family House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The intentional alternate home for the same Sally, John, Steve and Jean family has strong everyday tasks and a loving shared-room story. The 28-stop tour, 10 supplied derived scene cuts, four character ads and nine selected film beats were reviewed against authored/baked data, house/plan, catalog/media, relevant app stories, supplied desktop/mobile captures and targeted upstream documentation. Main changes concern named agent identities, Jean's established musical interests, backup access, reader storage configuration, Joplin business licensing, short-form gaming caveats and the closing destination. Visual review supports the settings, not operation of the apps.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Split-Level Family House |
| Family / source variant | Brennan · brennan-merrow |
| Estimated construction comparison | $510,000; approximately 294 m² / 3,161 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | One Companion Core, one kitchen whiteboard, and two teens sharing a room. |
| Current family introduction | Sally runs a small consultancy from the craft room, and John writes software at the garage workbench. Steve claims the den downstairs, and Jean studies at the desk in the room she shares with him. One Companion Core stands in the kitchen, beside the whiteboard. |
| Source | [content/families/brennan-merrow.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json) |
| Camera lock | [content/families/brennan-merrow.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=familyhouse-nora&family=brennan-merrow) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Sally | 43 / parent | consultant, runs her own small practice | Sally runs a small consultancy from the craft room. Her call notes, client sign-ins and invoices sit on the Core, and Juniper drafts replies that she reads before she sends them. |
| John | 45 / parent | software engineer | John writes software and builds shelves in the garage. His code sits in Gitea on the Core, and Quill fills in the order forms that he checks and sends himself. |
| Steve | 16 / teen | secondary school | Steve plays on the den TV, drums in the same room and shares a bedroom with his sister. His headphones keep that room quiet for her. |
| Jean | 14 / teen | secondary school | Jean studies at the desk she shares with her brother. She keeps a note for every French test, draws her maths in a browser and reads her set text, with tools that each do one job on the Core. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Sally's client notes, renewal, password migration, invoices and newsletter fit a 43-year-old consultant; her checking and sending remain explicit.
- John's software work and shelf-building interest connect the cut-list script, repository branch and bracket order. He checks the supplier form before sending.
- Steve, 16, has games, owned music and drumming; his headphones show consideration for Jean. Jean, 14, has credible school, diagramming, reading, computing-club and photography tasks without operating a chat model.
- Both 28-stop contact sheets show the appropriate rooms and props. The full frames confirm the shared bedroom, standing desk with monitor, garage setting, blank den TV and lavender. The rocking horse does not require inventing a younger child or changing either teen's age.
- Monday planning, the previous Friday's calls, month-end invoices, weekend drumming and annual August photos work as separate snapshots of family life. They need not be forced into one continuous day.
- The full tour already distinguishes Joplin clients from its server, owned music from a subscription catalog, external newsletter delivery, Valve accounts and graphics limits, and a photo library from a backup. These useful boundaries should survive later copy exports.

## Findings and recommendations

### brennan-merrow-01 · P1 · Member companion fields/profiles; ftue-hello; office-draft; garage-errand; derived cut 03; Sally ad; selected film

Personal agent names and personality arrays remain in source. Names also remain in popup titles/bodies, More text, greeting dialogue, steps and author notes. The generic Agent/with the agent UI labels do not remove these identities: 06-mobile-more.jpg visibly retains the old name. The derived renewal hook/caption and Sally ad inherit it.

**Recommendation:** Remove the agents' personal name/personality fields and use 'the agent' throughout these copy surfaces, including the naming setup step and greeting. Retain Hermes, OpenClaw and Companion Memory as software names, functional jobs, voice/runtime settings and human approval. Preserve the owner-ID dialogue mechanism.

**Evidence:** [content/families/brennan-merrow.json:95](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:95>); [content/families/brennan-merrow.json:98](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:98>); [content/families/brennan-merrow.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:120>); [content/families/brennan-merrow.json:123](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:123>); [content/families/brennan-merrow.json:355](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:355>); [content/families/brennan-merrow.json:364](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:364>); [content/families/brennan-merrow.json:372](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:372>); [content/families/brennan-merrow.json:895](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:895>); [content/families/brennan-merrow.json:1186](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1186>); [content/families/brennan-merrow.json:1422](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1422>); [content/story/ads.json:1332](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:1332>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); [/tmp/ci-family-audit-batch-02-scenes.json:1](</tmp/ci-family-audit-batch-02-scenes.json:1>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:402](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:402>)

### brennan-merrow-02 · P2 · Jean profile; family day/story; optional calendar/concert context; outro-street and selected film close

This is the same family as updated Winthrop, but Jean's profile omits her piano teaching, performing and upcoming Friday recital. Her school and garden interests are compatible with those activities, not contradictions. The existing concert file is undated and is not evidence of Friday's future recital having already happened. The exterior close names John's code and Steve's games while Sally and Jean disappear.

**Recommendation:** Carry Jean's teaching/performing interest and Friday recital into her profile. If a light thread is wanted, mention the event in existing calendar copy or identify the transferred file as an earlier performance recording; preserve the dental/dinner and school examples. End with a benefit for all four people. Do not add a piano, lesson, rehearsal or recital action to these rooms.

**Evidence:** [content/families/brennan-merrow.json:42](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:42>); [content/families/brennan-merrow.json:157](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:157>); [content/families/brennan-merrow.json:406](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:406>); [content/families/brennan-merrow.json:645](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:645>); [content/families/brennan-merrow.json:1409](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1409>); [content/families/brennan.json:150](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:150>); [content/families/brennan.json:518](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:518>); [reference/story/priority-family-copy-update-2026-12-17/README.md:13](</home/liam/devel/ci/CI-Virtual-Home/reference/story/priority-family-copy-update-2026-12-17/README.md:13>); [content/houses/familyhouse-nora.json:2637](</home/liam/devel/ci/CI-Virtual-Home/content/houses/familyhouse-nora.json:2637>); [content/families/brennan-merrow.bake.json:72](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.bake.json:72>)

### brennan-merrow-03 · P1 · garage-backup; invoice-folder handoff

The copy presents a completed encrypted backup to a removable local drive. The inspected sibling Marketplace package mounts only Duplicati's configuration directory, and its README explicitly says other apps' source storage and destinations are not pre-wired. This confirms a default-package limitation; the family's installed version/custom mounts remain unverified. Invoice Ninja data is not automatically an exported invoice folder. The bicycle frame and expanded caption show no drive or backup operation.

**Recommendation:** Describe an already configured backup of Sally's exported invoice files only if accessible source and destination mounts are established. Otherwise qualify this as the intended task after setup. Say encryption is enabled for that backup and make 'checks the copy' a sample-file restore check. Keep the local-drive example, without promising automatic Invoice Ninja integration or off-site protection.

**Evidence:** [content/families/brennan-merrow.json:1008](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1008>); [content/families/brennan-merrow.json:1237](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1237>); [content/families/brennan-merrow.json:1245](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1245>); [content/families/brennan-merrow.json:1247](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1247>); [content/story/catalog-apps.json:5630](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:5630>); [../CI-Marketplace/apps/duplicati/docker-compose.json:10](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:10>); [../CI-Marketplace/apps/duplicati/README.md:64](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:64>); [../CI-Marketplace/apps/duplicati/README.md:73](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:73>); [content/families/brennan-merrow.bake.json:34](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.bake.json:34>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:2040](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:2040>)

### brennan-merrow-04 · P2 · kids-reader.detail.after/detail.fact; inherited Koodo catalog storage description

Reading and highlighting fit Jean. The visible More panel specifically asserts a library on the Core, however. Upstream defaults to browser storage. The sibling package does enable server storage and bind uploads, so this is not an inherently browser-only app; its packaging notes also identify a local-port routing limitation. The family's chosen data source and working storage route are unverified.

**Recommendation:** Keep the school-file/highlight caption. Qualify or omit the persistent Core-library assertion until the installed package, reachable storage API and selected local data source are confirmed. Do not treat cloud sync, Pro features or clearing-browser-cache resilience as included by merely serving the reader from the Core.

**Evidence:** [content/families/brennan-merrow.json:796](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:796>); [content/families/brennan-merrow.json:806](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:806>); [content/families/brennan-merrow.json:813](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:813>); [content/story/catalog-apps.json:6481](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6481>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:13](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:13>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40>); [../CI-Marketplace/apps/koodo-reader/README.md:81](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:81>); [content/story/app-media.json:841](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:841>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:1221](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:1221>)

### brennan-merrow-05 · P2 · office-notes; Sally consultancy profile; associated Hub price context

Client notes and to-dos are a strong feature fit. Commercial-use entitlement for Sally's practice is not established: current upstream directs businesses to a commercial Server licence. The visible Hub app $0 line is a listing price, not that entitlement. This review does not determine a licence violation. The existing separate-client note is accurate, but the main caption's 'into Joplin Server' obscures where Sally edits.

**Recommendation:** Identify Sally working in the Joplin client, synced through Joplin Server on the Core. Verify the applicable business-use permission/licence and disclose any required licence cost in relevant cost detail. Keep the Evernote comparison limited to her notes/sync task; do not claim the practice's total service cost is zero.

**Evidence:** [content/families/brennan-merrow.json:91](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:91>); [content/families/brennan-merrow.json:847](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:847>); [content/families/brennan-merrow.json:852](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:852>); [content/families/brennan-merrow.json:856](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:856>); [content/story/catalog-apps.json:7832](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7832>); [content/story/hub-listings.json:4322](</home/liam/devel/ci/CI-Virtual-Home/content/story/hub-listings.json:4322>); [content/story/hub-listings.json:4330](</home/liam/devel/ci/CI-Virtual-Home/content/story/hub-listings.json:4330>); [assets/story/app-stories.ts:20](</home/liam/devel/ci/CI-Virtual-Home/assets/story/app-stories.ts:20>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:1312](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:1312>)

### brennan-merrow-06 · P2 · den-steam; derived scene 05; Steve ad; film export review

The full tour includes Valve-account and Core-graphics caveats. Derived scene 05 and Steve's ad retain the successful game-on-TV statement but omit the graphics qualification from their supplied text/end disclosures. Steam Headless supports browser streaming; this particular Core/game/TV setup is unverified. The inspected TV is blank, not a recorded session.

**Recommendation:** Retain the account requirement and carry a short hardware/compatible-browser qualification into standalone copy or its visible end detail. Keep home-network framing and the existing GeForce Now task comparison. Do not add game counts, titles, performance, universal compatibility or savings. Ensure any later film export retains the tour's qualification.

**Evidence:** [content/families/brennan-merrow.json:1285](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1285>); [content/families/brennan-merrow.json:1290](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1290>); [content/story/catalog-apps.json:6878](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6878>); [content/story/app-media.json:1320](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:1320>); [content/story/ads.json:1489](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:1489>); [/tmp/ci-family-audit-batch-02-scenes.json:1](</tmp/ci-family-audit-batch-02-scenes.json:1>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:2131](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:2131>)

### brennan-merrow-07 · P3 · garden-lavender.capability/detail.fact; PhotoPrism catalog inheritance

The annual-photo caption and rendered More text are restrained. The broader 'without uploading it anywhere' statement is inherited in capability/fact metadata, not the displayed narration or expanded Before/Now text inspected here. It should not become an absolute no-external-service promise: PhotoPrism has configurable location lookup and other optional services. No photo leak was observed, and the garden frame proves neither a library nor a literal three-image comparison interface.

**Recommendation:** Keep Jean browsing the family's existing August pictures and the originals/backup note. Scope reusable fact copy to the configured local photo library; do not imply zero network traffic or a demonstrated side-by-side comparison widget. Plain 'looks through the three August photos' is sufficient if that interface has not been verified.

**Evidence:** [content/families/brennan-merrow.json:1365](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1365>); [content/families/brennan-merrow.json:1376](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1376>); [content/families/brennan-merrow.json:1385](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1385>); [content/families/brennan-merrow.json:1391](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1391>); [content/story/catalog-apps.json:1023](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1023>); [assets/story/popup.ts:270](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:270>); [assets/story/popup.ts:305](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:305>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:2313](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/frames.json:2313>)

### brennan-merrow-08 · P2 · closing.body and closing.cta

The closing instructs visitors to browse the Hub store and pick apps, while its sole authored button opens the Core product page. This is a destination mismatch, not a broken URL.

**Recommendation:** Make the final invitation lead to seeing Companion Core, matching the existing button. Keep app exploration in the already available app links. Preserve the warm family benefit without implying every library, integration or licence is automatically configured.

**Evidence:** [content/families/brennan-merrow.json:1415](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1415>); [content/families/brennan-merrow.json:1417](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-merrow.json:1417>); [reference/story/priority-family-audit-2026-12-17/brennan.json:674](</home/liam/devel/ci/CI-Virtual-Home/reference/story/priority-family-audit-2026-12-17/brennan.json:674>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel halfway up the steps | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep as the arrival vignette, without claiming an interactive delivery. |
| 02 `ftue-unbox` | Four things in the parcel | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep; do not represent each item as visibly demonstrated. |
| 03 `ftue-plug-in` | Plugged in beside the whiteboard | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep approved startup wording. |
| 04 `ftue-join` | Join it from John's phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the ordered example. |
| 05 `ftue-pick` | Sally and John choose their agents | [Companion Memory](https://hub.ci.computer/store/ci-memory), [Yuvomi](https://hub.ci.computer/store/yuvomi), [Joplin Server](https://hub.ci.computer/store/joplin), [Gitea](https://hub.ci.computer/store/gitea) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep product names and internet note; preserve explicit human connection/setup in later examples. |
| 06 `ftue-hello` | Juniper says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Sally | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; More expands text | Revise | Use a generic agent greeting and first-message setup; retain the external chat-service note. |
| 07 `kitchen-board` | Thursday disappears from the whiteboard | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Family / not attributed | a family planner with a shared calendar, tasks, shopping, meals and notes | The kitchen; close view of core | core; More expands text | Keep | Keep the separate household example; a Friday recital reference is optional continuity, not a new board interaction. |
| 08 `kitchen-hood` | Is the hood under warranty? | [Papra](https://hub.ci.computer/store/papra) | Family / not attributed | archive the receipts, warranties and contracts you rarely look at, until you need them | The kitchen; close view of range hood | range hood; More expands text | Keep | Keep document retrieval; leave coverage assessment to reading the terms. |
| 09 `kitchen-vocab` | Which words did Jean miss? | [Memos](https://hub.ci.computer/store/memos) | Jean | capture quick notes and journal entries in Markdown | The kitchen; close view of glass dining table | glass dining table; More expands text | Keep | Keep her list-and-revisit action. |
| 10 `living-dns` | Jean’s vocabulary site reopens | [Pi-hole](https://hub.ci.computer/store/pi-hole) | John | block ads, trackers and bad domains for every device on your network at the DNS level | The living room; medium view of mid century sofa | mid century sofa; More expands text | Keep | Keep John checking the blocked domain and the upstream-DNS note. Do not generalize this to fixing every site or protecting every device automatically. |
| 11 `kids-headphones` | Headphones on, the shared room quiet | [Navidrome](https://hub.ci.computer/store/navidrome) | Steve | stream your own music collection to any device | Two beds, one desk; medium view of single bed | single bed; More expands text | Keep | Keep owned-file and home-Wi-Fi wording. |
| 12 `kids-clip` | Too big for the family chat | [PairDrop](https://hub.ci.computer/store/pairdrop) | Steve | send files between phones and laptops on the same Wi-Fi | Two beds, one desk; medium view of kids desk | kids desk; More expands text | Keep | Keep the separate recording example; include receiver acceptance in procedural copy. If adding musical continuity, call it an earlier performance recording. |
| 13 `kids-floorplan` | The shared room, drawn to scale | [draw.io](https://hub.ci.computer/store/drawio) | Jean | draw flowcharts, floor plans and network maps in the browser | Two beds, one desk; wide view of room | room; More expands text | Keep | Keep measuring and checking the drawing; do not imply automatic room scanning or 3D furniture movement. |
| 14 `kids-spellbook` | Three tools for computing club | [Spellbook](https://hub.ci.computer/store/ci-spellbook) | Jean | a searchable catalog of local-AI and self-hosting tools | Two beds, one desk; medium view of low bookshelf | low bookshelf; More expands text | Keep | Keep three entries and John's later discussion; retain crash-report wording and distinguish following an outside project link. |
| 15 `kids-reader` | Jean marks a passage for class | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Jean | read ebooks in your browser, with notes, highlights and text-to-speech | Two beds, one desk; close view of kids desk | kids desk; More expands text | Verify | Keep the school-file action and qualify the storage assertion pending configuration proof. |
| 16 `office-notes` | Last week's calls, this week's list | [Joplin Server](https://hub.ci.computer/store/joplin) | Sally | take notes and keep to-dos that sync across your devices through your own server | Sally's craft room; medium view of standing desk | standing desk; More expands text | Verify | Specify editing in the Joplin client and verify the practice's applicable licence. |
| 17 `office-draft` | Juniper drafts the renewal, Sally checks | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Sally | keeps your digital life on your own disk and gives your agents individual context | Sally's craft room; close view of standing desk | standing desk; More expands text | Revise | Use 'the agent'; retain the connected thread, figure check and manual send. Do not add automatic imports or a blanket local-inference claim. |
| 18 `office-vault` | Sally tests the new vault | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Sally | store every password in a vault you host that works with the Bitwarden apps | Sally's craft room; medium view of standing desk | standing desk; More expands text | Keep | Keep testing each sign-in; do not infer every client credential is shared with the household. |
| 19 `office-invoice` | What rate did Sally quote? | [Invoice Ninja](https://hub.ci.computer/store/invoice-ninja) | Sally | send invoices and quotes, track expenses and time | Sally's craft room; close view of ladder shelf | ladder shelf; More expands text | Keep | Keep her rate check and invoice preparation; distinguish exported files if the later backup is retained. |
| 20 `office-newsletter` | The mailing list stays at home | [Listmonk](https://hub.ci.computer/store/listmonk) | Sally | write and send newsletters to your own mailing list | Sally's craft room; wide view of standing desk | standing desk; More expands text | Keep | Keep that boundary and human review; do not promise delivery, no outside data processing or savings. |
| 21 `garage-code` | The joiner needs shorter shelves | [Code Server](https://hub.ci.computer/store/code-server) | John | write code in VS Code in your browser, with the editor and your files on your Core | John's garage; medium view of room | room; More expands text | Keep | Keep the task-scoped comparison and extension-registry disclosure. Describe editing/checking rather than a demonstrated calculation, model or deployment. |
| 22 `garage-repos` | John pushes the shelf-jig branch | [Gitea](https://hub.ci.computer/store/gitea) | John | host private Git repositories, pull requests and issues on your Core | John's garage; close view of bicycle | bicycle; More expands text | Keep | Keep as a scripted coding example; 'shelf-jig code' can clarify the standalone hook. Do not suggest the bicycle operates or demonstrates Gitea. |
| 23 `garage-errand` | Brackets for the new shelves | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | John | an agent with browser automation and tool use, running in a sandboxed app on your Core | John's garage; close view of washing machine | washing machine; More expands text | Revise | Use 'the agent' and keep John checking every field and sending; retain the home-internet note. |
| 24 `garage-backup` | A second copy of the invoices | [Duplicati](https://hub.ci.computer/store/duplicati) | John | back up your files with encryption before they leave your Core | John's garage; medium view of bicycle | bicycle; More expands text | Verify | Qualify the configured task, name exported invoice files and check a sample restore. |
| 25 `den-steam` | Steve plays on the den TV | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Steve | run Steam on your Core and play it in a browser on a screen in the house | Steve's den; medium view of tv stand | tv stand; More expands text | Verify | Keep the conditional home-network example and propagate the restriction to short copy/ad exports. |
| 26 `den-take` | Steve trims the drum track | [AudioMass](https://hub.ci.computer/store/audiomass) | Steve | edit audio in a browser tab: cut, fade, normalise and export | Steve's den; medium view of drum kit | drum kit; More expands text | Keep | Keep the existing recorded-file task; do not invent a microphone integration or automatic Core save. |
| 27 `garden-lavender` | Three summers of lavender | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Jean | browse and share your photo library, with automatic tagging, without uploading it anywhere | Out by the lavender; medium view of flowers | flowers; More expands text | Revise | Keep the annual-photo vignette and backup note; narrow reusable fact copy and avoid promising a special comparison interface. |
| 28 `outro-street` | Upstairs by the whiteboard | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Revise | Echo a benefit for all four people, with Jean's established interest acknowledged without adding an unsupported performance here. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel halfway up the steps

`ftue-delivery` · **Keep**

**Current caption:** The courier leaves a parcel on the stoop landing, halfway up the steps. John carries it up to the loggia and through the living room to the kitchen.

| Check | Assessment |
| --- | --- |
| Character | John carrying the family parcel is natural. |
| App | Arrival, not an app capability claim. |
| Scene | Frame 01 desktop/mobile shows the raised entrance; house data supports the landing/loggia route. |
| Issue | No story contradiction; the parcel/carrying is narrated rather than animated. |
| Recommendation | Keep as the arrival vignette, without claiming an interactive delivery. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/01-mobile.jpg>) |

### 02 · Four things in the parcel

`ftue-unbox` · **Keep**

**Current caption:** Steve cuts the tape. Jean lifts out the Companion Core, a power cable, a quick-start guide and a recovery USB drive. She reads the guide aloud.

| Check | Assessment |
| --- | --- |
| Character | Steve and Jean share the practical setup task. |
| App | Approved setup inventory, not software operation. |
| Scene | Frame 02 shows the kitchen Core; the four unpacked items are described in copy. |
| Issue | No editorial mismatch. |
| Recommendation | Keep; do not represent each item as visibly demonstrated. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/02-mobile.jpg>) |

### 03 · Plugged in beside the whiteboard

`ftue-plug-in` · **Keep**

**Current caption:** Sally plugs the cable in by the whiteboard. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Sally participates in household setup. |
| App | Uses the established Core startup story. |
| Scene | Frame 03 shows Core/cable context beside the board. |
| Issue | No editorial contradiction; Wi-Fi creation is not proven by the picture. |
| Recommendation | Keep approved startup wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/03-mobile.jpg>) |

### 04 · Join it from John's phone

`ftue-join` · **Keep**

**Current caption:** John joins the Core's own network from his phone, then picks the home network.

| Check | Assessment |
| --- | --- |
| Character | John can perform the phone setup. |
| App | Joining Core Wi-Fi, choosing home Wi-Fi and entering its password are in order. |
| Scene | Frame 04 and phone-card context fit the kitchen Core. |
| Issue | The phone rows illustrate setup, not a live network connection. |
| Recommendation | Keep the ordered example. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/04-mobile.jpg>) |

### 05 · Sally and John choose their agents

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Sally picks Hermes and John picks OpenClaw. Companion Memory comes along, with Yuvomi, Joplin Server and Gitea. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | Parents choose their agents and household/work tools. |
| App | Hermes, OpenClaw, Memory, Yuvomi, Joplin Server and Gitea have later purposes. |
| Scene | Frame 05 shows the Core and illustrative Hub choices. |
| Issue | No contradiction; installation is not proof of migration, connected context or credentials. |
| Recommendation | Keep product names and internet note; preserve explicit human connection/setup in later examples. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/05-mobile.jpg>) |

### 06 · Juniper says hello

`ftue-hello` · **Revise**

**Current caption:** Sally messages the agent she named Juniper. The reply comes from the Core, a floor above her craft room.

**Agent dialogue (current source):** Hello, Sally. I am Juniper. What should we start with?

| Current detail | Copy |
| --- | --- |
| Before | Without an agent, Sally wrote every reply and reminder herself, one app at a time. |
| After | Juniper runs in a sandbox on the Core and replies through the messaging app Sally picked. Those messages travel through that chat service. |
| Steps | Pick Hermes in the Companion Hub store → Give the agent a name → Send it a first message |
| Fact | Hermes runs in its own sandbox on your Core and talks to you through the messaging platform you pick. |

| Check | Assessment |
| --- | --- |
| Character | Sally's first message fits the consultant's setup. |
| App | Hermes messaging is consistent with catalog channel limits. |
| Scene | Frame 06 shows the kitchen Core; 06-mobile-more.jpg confirms the named identity remains in rendered detail. |
| Issue | Personal agent naming remains in title, body, dialogue and naming step. |
| Recommendation | Use a generic agent greeting and first-message setup; retain the external chat-service note. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/06-mobile-more.jpg>) |

### 07 · Thursday disappears from the whiteboard

`kitchen-board` · **Keep**

**Current caption:** A sleeve wipes Thursday off the kitchen whiteboard. The family checks Yuvomi for the dental appointment and dinner plans.

| Current detail | Copy |
| --- | --- |
| Before | The week lived on the whiteboard and, copied by hand, in a calendar service on each phone. When they disagreed, nobody knew which was right. |
| After | Yuvomi keeps the calendar, tasks, shopping and meals in a database on the Core. The whiteboard stays on the wall as the copy everyone reads. |
| Steps | Copy Sunday's whiteboard into Yuvomi → Add the dinners and the shopping list → Read Thursday back when the board is wiped |
| Fact | Yuvomi is a family planner with a shared calendar, tasks, shopping, meals and notes, stored in SQLite on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Shared dental/dinner planning fits this family. |
| App | Yuvomi fits family calendars, meals and tasks; the board is copied by hand. |
| Scene | Frame 07 shows Core/board context, not an erased or restored board state. |
| Issue | No contradiction or automatic whiteboard sync is claimed. |
| Recommendation | Keep the separate household example; a Friday recital reference is optional continuity, not a new board interaction. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/07-mobile-more.jpg>) |

### 08 · Is the hood under warranty?

`kitchen-hood` · **Keep**

**Current caption:** The range hood stops working. The family finds its warranty in Papra, alongside the receipts and contracts they moved to the Core.

| Current detail | Copy |
| --- | --- |
| Before | Receipts went into one Google Drive folder called house, and the range hood's warranty was somewhere among the photos. |
| After | Papra archives each receipt, warranty and contract on the Core, so the one the family needs is there when the hood stops. |
| Steps | Add the receipt to Papra → File it with the warranty → Open it when the hood stops |
| Fact | Papra archives the receipts, warranties and contracts you rarely look at, until you need them. |

| Check | Assessment |
| --- | --- |
| Character | A household warranty lookup needs no invented occupation. |
| App | Papra fits saved receipts/warranties. |
| Scene | Frame 08 and baked pose identify the actual range hood. |
| Issue | Finding a warranty does not establish active coverage or a repaired hood. |
| Recommendation | Keep document retrieval; leave coverage assessment to reading the terms. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/08-mobile-more.jpg>) |

### 09 · Which words did Jean miss?

`kitchen-vocab` · **Keep**

**Current caption:** At the glass table, Jean lists the words she missed on her French test. She revisits her notes in Memos before the next one.

| Current detail | Copy |
| --- | --- |
| Before | Jean's missed words went into Google Keep, in one pile with every other quick note. |
| After | Memos keeps one note for each test on the Core, in Markdown. Jean reads back through them before the next test. |
| Steps | Write down the words she missed → Save the note for that test → Read the old notes before the next one |
| Fact | Memos captures quick notes and journal entries in Markdown. |

| Check | Assessment |
| --- | --- |
| Character | Jean reviewing missed French words is age-appropriate and specific. |
| App | Memos suits short notes per test. |
| Scene | Frame 09 shows the glass dining table. |
| Issue | No contradiction; review is Jean's work, not AI tutoring or grading. |
| Recommendation | Keep her list-and-revisit action. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/09-mobile-more.jpg>) |

### 10 · Jean’s vocabulary site reopens

`living-dns` · **Keep**

**Current caption:** Jean settles on the sofa to study, but her vocabulary site won’t load. John adds it to the Pi-hole allow list. The page opens.

| Current detail | Copy |
| --- | --- |
| Before | NextDNS answered the house's DNS lookups, and the allow list lived in its settings. |
| After | Pi-hole answers the house's DNS on the Core. John keeps the allow list there and adds a site when the family needs a page back. |
| Steps | Find the blocked site → Add it to the allow list → Reload the page on the sofa |
| Fact | Pi-hole blocks ads, trackers and bad domains for every device on your network at the DNS level. |

| Check | Assessment |
| --- | --- |
| Character | John helping Jean resume her work is supportive. |
| App | Allowing a mistakenly blocked domain is a plausible Pi-hole task. |
| Scene | Frame 10 shows the living-room sofa; no live DNS/site result is shown. |
| Issue | No contradiction; an allow-list fix assumes the required domain was actually blocked. |
| Recommendation | Keep John checking the blocked domain and the upstream-DNS note. Do not generalize this to fixing every site or protecting every device automatically. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/10-mobile-more.jpg>) |

### 11 · Headphones on, the shared room quiet

`kids-headphones` · **Keep**

**Current caption:** Steve streams the albums the family owns from the Core to his phone. His headphones keep the room quiet for Jean. Navidrome plays only the files the family holds.

| Current detail | Copy |
| --- | --- |
| Before | Steve played his music through Spotify on his phone. |
| After | Navidrome streams the family's music files from the Core to his phone over the home Wi-Fi. |
| Steps | Open Navidrome on the phone → Pick a folder of the family's music → Put the headphones on |
| Fact | Navidrome streams your own music collection to any device. |

| Check | Assessment |
| --- | --- |
| Character | Steve's music and consideration for Jean complement his gaming/drumming. |
| App | Navidrome streaming owned files fits the task. |
| Scene | Frame 11 shows the shared bedroom; music/headphones are narrated. |
| Issue | No subscription-catalog or automatic-acquisition claim. |
| Recommendation | Keep owned-file and home-Wi-Fi wording. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/11-mobile-more.jpg>) |

### 12 · Too big for the family chat

`kids-clip` · **Keep**

**Current caption:** Jean needs the concert video on her school laptop. At the desk, Steve sends it from his phone with PairDrop over the home Wi-Fi.

| Current detail | Copy |
| --- | --- |
| Before | Steve's phone and Jean's school laptop are different makes, so a video too big for the family chat went by cable. |
| After | PairDrop sends the file straight from Steve's phone to Jean's laptop over the home Wi-Fi, with no chat app between. |
| Steps | Open PairDrop on the phone and the laptop → Choose the laptop from the phone → Send the video across the room |
| Fact | PairDrop sends files between phones and laptops on the same Wi-Fi. |

| Check | Assessment |
| --- | --- |
| Character | Steve helping Jean transfer an existing concert file is plausible. |
| App | PairDrop suits cross-platform, same-network transfer. |
| Scene | Frame 12 shows their shared desk; the transfer is not operated on screen. |
| Issue | No chronology contradiction: the concert recording is undated, not identified as the forthcoming Friday recital. |
| Recommendation | Keep the separate recording example; include receiver acceptance in procedural copy. If adding musical continuity, call it an earlier performance recording. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/12-mobile-more.jpg>) |

### 13 · The shared room, drawn to scale

`kids-floorplan` · **Keep**

**Current caption:** Jean usually draws diagrams in Lucidchart. Today she opens draw.io from the Core and draws her bedroom to scale. Will the shelf fit?

| Current detail | Copy |
| --- | --- |
| Before | Jean's diagrams for school were drawn in Lucidchart. |
| After | draw.io opens in her browser from the Core. Jean draws the two beds, the desk and the shelf to scale. |
| Steps | Measure the beds, the desk and the shelf → Draw the plan to scale in draw.io → Check the drawing against the room |
| Fact | draw.io draws flowcharts, floor plans and network maps in the browser. |

| Check | Assessment |
| --- | --- |
| Character | Jean measuring the shared room fits her school/diagram interests. |
| App | draw.io suits a manually measured scale diagram. |
| Scene | Frame 13, inspected full size, shows both bed context, desk and shelving; the room is not rearranged by the app. |
| Issue | The hook asks whether the shelf fits; no unsupported fit result is asserted. |
| Recommendation | Keep measuring and checking the drawing; do not imply automatic room scanning or 3D furniture movement. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/13-mobile-more.jpg>) |

### 14 · Three tools for computing club

`kids-spellbook` · **Keep**

**Current caption:** Jean searches Spellbook on the Core for a computing club project. She copies three tool names onto a card for John to read at dinner.

| Current detail | Copy |
| --- | --- |
| Before | A project idea meant a search engine, a dozen open tabs and no list to hand John. |
| After | Spellbook is a searchable catalog on the Core. Jean reads three entries and copies the names for John. |
| Steps | Search the catalog for a topic → Read three entries → Copy the names onto a card for John |
| Fact | Spellbook is a searchable catalog of local-AI and self-hosting tools. |

| Check | Assessment |
| --- | --- |
| Character | Reading catalog entries for computing club is suitable for Jean. |
| App | Marketplace description confirms a static tool catalog with browser search. |
| Scene | Frame 14 shows the bookshelf/shared room; it does not show software running. |
| Issue | Catalog research is not an under-age agent conversation or tool installation. |
| Recommendation | Keep three entries and John's later discussion; retain crash-report wording and distinguish following an outside project link. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/14-mobile-more.jpg>) |

### 15 · Jean marks a passage for class

`kids-reader` · **Verify**

**Current caption:** At the desk, Jean opens the school ebook in Koodo Reader. She highlights the lines she wants to discuss in class.

| Current detail | Copy |
| --- | --- |
| Before | Jean read her set texts in Apple Books, with her notes kept in that app. |
| After | Koodo Reader opens the school's file in a browser, from a library on the Core. Jean highlights the lines she wants in the same app. |
| Steps | Put the school's file in the library → Open it in Koodo Reader → Highlight the lines she wants |
| Fact | Koodo Reader reads ebooks in your browser, with notes, highlights and text-to-speech, and keeps the library on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Jean highlighting her school text is a strong fit. |
| App | Reading/highlighting fit; persistent Core storage depends on setup. |
| Scene | Frame 15 shows the desk; 15-mobile-more.jpg visibly asserts a Core library. |
| Issue | The family's selected data source and storage routing are unverified. |
| Recommendation | Keep the school-file action and qualify the storage assertion pending configuration proof. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/15-mobile-more.jpg>) |

### 16 · Last week's calls, this week's list

`office-notes` · **Verify**

**Current caption:** Sally has moved four years of client notes into Joplin Server on the Core. At the standing desk on Monday, she turns Friday's calls into the week's to-do list.

| Current detail | Copy |
| --- | --- |
| Before | Four years of call notes sat in Evernote, one notebook per client, and the to-do list lived somewhere else. |
| After | Joplin Server syncs the notes and the to-do list between her laptop and her phone, through the server on the Core. |
| Steps | Open Friday's call notes → Turn each action into a to-do → Check the list on her phone |
| Fact | Joplin Server lets you take notes and keep to-dos that sync across your devices through your own server. |

| Check | Assessment |
| --- | --- |
| Character | Monday follow-up from client calls fits Sally's practice. |
| App | Notes/sync fit, with business-use entitlement unresolved. |
| Scene | Frame 16 and full More image show the standing desk/monitor and existing client/server note. |
| Issue | The listing's $0 price does not establish a free commercial Server licence. |
| Recommendation | Specify editing in the Joplin client and verify the practice's applicable licence. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/16-mobile-more.jpg>) |

### 17 · Juniper drafts the renewal, Sally checks

`office-draft` · **Revise**

**Current caption:** Juniper drafts a renewal reply from last spring's thread, which Sally connected to Companion Memory. Sally checks the figures, then sends it herself.

| Current detail | Copy |
| --- | --- |
| Before | A renewal reply meant digging out last spring's thread and rebuilding the figures by hand. |
| After | Juniper drafts the reply on the Core from the thread Sally connected in Companion Memory. She checks every figure, then sends it herself. |
| Steps | Ask Juniper for the renewal reply → Check each figure against the thread → Send the reply herself |
| Fact | Companion Memory keeps your digital life on your disk, so your agents know your context. |

| Check | Assessment |
| --- | --- |
| Character | Sally checks renewal figures and sends the reply herself. |
| App | An explicitly connected thread is a sound Memory premise, not proof of this deployment's model or access. |
| Scene | Frame 17 shows her workstation, not a generated reply. |
| Issue | Named agent identity propagates into the short cut and ad. |
| Recommendation | Use 'the agent'; retain the connected thread, figure check and manual send. Do not add automatic imports or a blanket local-inference claim. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/17-mobile-more.jpg>) |

### 18 · Sally tests the new vault

`office-vault` · **Keep**

**Current caption:** Sally checks each client sign-in in the Bitwarden apps before closing her old account. VaultWarden keeps the new vault on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Client portal sign-ins lived in LastPass, and the family's shared ones sat on a sticky note by the whiteboard. |
| After | VaultWarden keeps the sign-ins in a vault on the Core. Sally opens them with the Bitwarden apps, and the sticky note goes in the bin. |
| Steps | Open each client sign-in from VaultWarden → Check that every one works → Close the old account |
| Fact | VaultWarden stores every password in a vault you host and works with the Bitwarden apps. |

| Check | Assessment |
| --- | --- |
| Character | Checking client logins before closing an old account is careful practice. |
| App | VaultWarden as a Bitwarden-compatible server fits. |
| Scene | Frame 18 shows Sally's work area; no passwords or successful logins are demonstrated. |
| Issue | No migration or security guarantee beyond the scripted checks. |
| Recommendation | Keep testing each sign-in; do not infer every client credential is shared with the household. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/18-mobile-more.jpg>) |

### 19 · What rate did Sally quote?

`office-invoice` · **Keep**

**Current caption:** Sally checks the rate in March's quote. In Invoice Ninja, she uses that rate and her tracked hours to prepare this month's invoice.

| Current detail | Copy |
| --- | --- |
| Before | Invoices were built in FreshBooks, and the client list and every past quote lived there too. |
| After | Invoice Ninja holds the clients, quotes, invoices and tracked time on the Core. Sally builds the month's invoices from what is already there. |
| Steps | Open the client in Invoice Ninja → Add the month's tracked hours → Send the invoice |
| Fact | Invoice Ninja sends invoices and quotes and tracks expenses and time. |

| Check | Assessment |
| --- | --- |
| Character | Sally reusing her quoted rate and tracked time fits consulting. |
| App | Invoice Ninja fits quotes, time and invoices. |
| Scene | Frame 19 shows the craft-room shelf/workstation context rather than an invoice screen. |
| Issue | No automatic calculation accuracy, payment processing or backup export is proven. |
| Recommendation | Keep her rate check and invoice preparation; distinguish exported files if the later backup is retained. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/19-mobile-more.jpg>) |

### 20 · The mailing list stays at home

`office-newsletter` · **Keep**

**Current caption:** Sally writes the practice's quarterly newsletter in Listmonk, and the subscriber list sits on the Core. Sending still goes through an outside mail provider.

| Current detail | Copy |
| --- | --- |
| Before | The subscriber list lived in Mailchimp, along with the draft of every issue. |
| After | Listmonk holds the subscriber list and the drafts on the Core. An outside mail provider sends each issue. |
| Steps | Write the issue in Listmonk → Check the subscriber list → Send it through the mail provider |
| Fact | Listmonk writes and sends newsletters to your own mailing list. |

| Check | Assessment |
| --- | --- |
| Character | A quarterly practice newsletter fits Sally. |
| App | Listmonk fits list/draft management with external delivery. |
| Scene | Frame 20 shows the standing desk and office. |
| Issue | The current body explicitly acknowledges the outside mail provider. |
| Recommendation | Keep that boundary and human review; do not promise delivery, no outside data processing or savings. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/20-mobile-more.jpg>) |

### 21 · The joiner needs shorter shelves

`garage-code` · **Keep**

**Current caption:** A joiner needs shorter shelves for a shop fitting. John adjusts the cut-list script in Code Server on the Core. His extension comes from an outside registry.

| Current detail | Copy |
| --- | --- |
| Before | John kept the joiner’s script on the laptop where he wrote it in Cursor. He needed that laptop for every change to the order. |
| After | Code Server keeps the editor and the cut-list files on the Core. John opens the project in a browser at the workbench. |
| Steps | Open the joiner’s project in the browser → Enter the new shelf lengths → Check the cut list against the order |
| Fact | Code Server runs VS Code in your browser, with the editor and your files on your Core. |

| Check | Assessment |
| --- | --- |
| Character | The cut-list script connects John's engineering job and shelf project. |
| App | Code Server fits browser editing; the body does not promise Cursor's AI features. |
| Scene | Full frame 21 shows the garage, bicycle and wheelbarrow; no code editor is visible. |
| Issue | Room context is credible, but the image is not proof of a code change. |
| Recommendation | Keep the task-scoped comparison and extension-registry disclosure. Describe editing/checking rather than a demonstrated calculation, model or deployment. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/21-mobile-more.jpg>) |

### 22 · John pushes the shelf-jig branch

`garage-repos` · **Keep**

**Current caption:** Before leaving the garage, John pushes his shelf-jig branch to Gitea. The Core holds the code, issues and pull requests.

| Current detail | Copy |
| --- | --- |
| Before | John pushed his side projects to GitHub, with their issues and pull requests kept there too. |
| After | Gitea hosts the repository on the Core, with its issues and pull requests beside it. |
| Steps | Point the repository at Gitea → Push the shelf-jig branch → Open the pull request in Gitea |
| Fact | Gitea hosts private Git repositories, pull requests and issues on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Saving a shelf-project branch fits John. |
| App | Gitea fits repositories, issues and pull requests. |
| Scene | Frame 22, including inspected mobile full frame, focuses on the bicycle. It supplies garage context, not a Git screen. |
| Issue | The repository action is narrated; no contradiction requires a new anchor. |
| Recommendation | Keep as a scripted coding example; 'shelf-jig code' can clarify the standalone hook. Do not suggest the bicycle operates or demonstrates Gitea. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/22-mobile-more.jpg>) |

### 23 · Brackets for the new shelves

`garage-errand` · **Revise**

**Current caption:** While the washing machine runs, Quill fills in the supplier's form for shelf brackets. John checks each field and sends the order himself.

**Agent dialogue (current source):** The order form is filled in. Please check the delivery address before you send it.

| Current detail | Copy |
| --- | --- |
| Before | Ordering hardware meant typing the same details into a supplier's form, field by field. |
| After | Quill opens the supplier's page in its browser and fills in the form from what John typed. John reads every field and sends it himself. |
| Steps | Type what he needs → Let Quill fill in the form → Read every field, then send it |
| Fact | OpenClaw is an agent with browser automation and tool use, running in a sandboxed app on your Core. |

| Check | Assessment |
| --- | --- |
| Character | John ordering brackets while doing laundry is coherent and he approves the order. |
| App | OpenClaw browser form-filling fits the catalog; supplier access/session remains a premise. |
| Scene | Frame 23 shows the actual washing machine, not the supplier form. |
| Issue | Personal agent name remains in body, More text and steps. |
| Recommendation | Use 'the agent' and keep John checking every field and sending; retain the home-internet note. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/23-mobile-more.jpg>) |

### 24 · A second copy of the invoices

`garage-backup` · **Verify**

**Current caption:** John backs up Sally’s invoice folder with Duplicati. He checks the copy before returning the labelled drive to the garage.

| Current detail | Copy |
| --- | --- |
| Before | The practice kept its second copy of the invoices in a Carbonite account. |
| After | Duplicati encrypts the practice’s invoice files as it backs them up from the Core to a local drive. John keeps the drive downstairs. |
| Steps | Plug the labelled drive into the Core → Back up the invoice folder in Duplicati → Check the backup before putting the drive away |
| Fact | Duplicati backs up your files with encryption before they leave your Core. |

| Check | Assessment |
| --- | --- |
| Character | John helping preserve Sally's work is plausible. |
| App | Duplicati fits backups after source/destination access and encryption setup. |
| Scene | Frame 24/24-desktop-more.jpg shows a bicycle and backup copy; no removable drive or completed job is visible. |
| Issue | Inspected default packaging lacks household source/drive access; installed customization is unknown. |
| Recommendation | Qualify the configured task, name exported invoice files and check a sample restore. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/24-mobile-more.jpg>) |

### 25 · Steve plays on the den TV

`den-steam` · **Verify**

**Current caption:** Steve signs into his Valve account. Steam Headless runs his game on the kitchen Core. He plays in the browser on the den TV.

| Current detail | Copy |
| --- | --- |
| Before | Steve played his Steam library through GeForce Now, with the session running somewhere else. |
| After | Steam Headless runs Steam on the Core. The session shows in a browser on the den TV, and Valve still keeps the account and the library. |
| Steps | Sign in with the Valve account → Open the session in the TV's browser → Pick a game from the library |
| Fact | Steam Headless runs Steam on your Core and plays it in a browser on a screen in the house. |

| Check | Assessment |
| --- | --- |
| Character | Gaming fits Steve without exhausting his interests. |
| App | Browser streaming is supported; this hardware/TV combination is unverified. |
| Scene | Frame 25 and full More image show a blank den TV with the appropriate caption/caveat. |
| Issue | Full-tour qualification is good; standalone exports omit the graphics caveat. |
| Recommendation | Keep the conditional home-network example and propagate the restriction to short copy/ad exports. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/25-mobile-more.jpg>) |

### 26 · Steve trims the drum track

`den-take` · **Keep**

**Current caption:** Steve opens AudioMass in his browser and cuts the count-in from his drum track. He chooses where to save the finished take.

| Current detail | Copy |
| --- | --- |
| Before | Steve trimmed his drum takes in TwistedWave. |
| After | AudioMass opens in a browser tab served by the Core. Steve cuts the count-in, fades the end and saves the file where he chooses. |
| Steps | Open the take in AudioMass → Cut the count-in and fade the end → Save the file where he chooses |
| Fact | AudioMass edits audio in a browser tab: cut, fade, normalise and export. |

| Check | Assessment |
| --- | --- |
| Character | Trimming his own recorded drumming fits Steve and the den. |
| App | AudioMass fits browser cutting/fading/export. |
| Scene | Frame 26 shows the actual drum kit; the editor/recording is not displayed. |
| Issue | Copy correctly lets Steve choose the save location. |
| Recommendation | Keep the existing recorded-file task; do not invent a microphone integration or automatic Core save. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/26-mobile-more.jpg>) |

### 27 · Three summers of lavender

`garden-lavender` · **Revise**

**Current caption:** Every August, Jean photographs the lavender from the same stepping stone. In PhotoPrism, she compares three summers of pictures from the family library.

| Current detail | Copy |
| --- | --- |
| Before | The lavender pictures sat in iCloud Photos among everything else, and nobody had lined the summers up. |
| After | PhotoPrism browses the family library on the Core, so Jean can set the three Augusts next to each other. |
| Steps | Take the August picture from the stepping stone → Add it to the family library → Set the three summers side by side |
| Fact | PhotoPrism browses and shares your photo library, with automatic tagging, without uploading it anywhere. |

| Check | Assessment |
| --- | --- |
| Character | Jean's annual garden-photo habit is compatible with school and music. |
| App | Browsing existing family photos fits; reusable privacy/compare wording needs restraint. |
| Scene | Frame 27 and inspected full More image show lavender and the stepping-stone setting, not a photo interface. |
| Issue | The main caption works; the broader source-only fact should not become an absolute upload claim. |
| Recommendation | Keep the annual-photo vignette and backup note; narrow reusable fact copy and avoid promising a special comparison interface. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/27-mobile-more.jpg>) |

### 28 · Upstairs by the whiteboard

`outro-street` · **Revise**

**Current caption:** The kitchen Core holds the family calendar and John’s code. Downstairs, Steve uses it for games.

| Check | Assessment |
| --- | --- |
| Character | Current close includes John/Steve but loses Sally and Jean. |
| App | No new app operation is needed. |
| Scene | Frame 28 shows the house exterior and is an appropriate family close. |
| Issue | The same-family musical continuity is absent and the final family benefit is uneven. |
| Recommendation | Echo a benefit for all four people, with Jean's established interest acknowledged without adding an unsupported performance here. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/28-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/28-mobile.jpg>) |

## Closing review

**Current closing:** Your family's week, notes and homework can live on a Companion Core. Browse the Companion Hub store and pick your first apps.

**Revise:** The street caption narrows the family payoff to John's code and Steve's games, and closing.body sends readers toward the store while the authored CTA opens Companion Core.

**Recommendation:** Close warmly on all four people's practical benefits, acknowledge Jean's established musical interest without staging it here, and invite readers to see the Core through the existing button.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Thursday disappears from the whiteboard

`brennan-merrow-scene-01-kitchen-board` · 15.00 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kitchen-board | A sleeve wipes Thursday off the kitchen whiteboard. The family checks Yuvomi for the dental appointment and dinner plans. |

**Issue:** The Yuvomi hook/text/chip coherently describe the family checking a manually copied week; the Core/board scene is contextual.

**Recommendation:** Keep the calendar/dinner example and scripted-scene end disclosure. The Buy Companion Core destination is coherent; no erasure/restoration animation is demonstrated.

### 02 · The shared room, drawn to scale

`brennan-merrow-scene-02-kids-floorplan` · 15.87 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kids-floorplan | Jean usually draws diagrams in Lucidchart. Today she opens draw.io from the Core and draws her bedroom to scale. Will the shelf fit? |

**Issue:** Jean's measured plan fits her interests and the visible shared room. The question does not assert the shelf already fits.

**Recommendation:** Keep manual measurement, draw.io/Lucidchart task scope and scripted end disclosure. The download destination is a software route, not proof the room is scanned.

### 03 · Juniper drafts the renewal, Sally checks

`brennan-merrow-scene-03-office-draft` · 15.87 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| office-draft | Juniper drafts a renewal reply from last spring's thread, which Sally connected to Companion Memory. Sally checks the figures, then sends it herself. |

**Issue:** The exact hook and part text retain a personal agent identity. The connected thread, Sally's review and manual send otherwise fit.

**Recommendation:** Use 'the agent' in hook/text; retain Companion Memory, explicit connection and human checks. Keep the Core CTA and agent-product attribution.

### 04 · John pushes the shelf-jig branch

`brennan-merrow-scene-04-garage-repos` · 15.00 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| garage-repos | Before leaving the garage, John pushes his shelf-jig branch to Gitea. The Core holds the code, issues and pull requests. |

**Issue:** Gitea fits John's shelf-project code. The bicycle framing does not show a push or pull request.

**Recommendation:** Keep as a narrated vignette with GitHub task comparison and scripted end disclosure; 'shelf-jig code' can improve immediate comprehension. No new prop/demo is required.

### 05 · Steve plays on the den TV

`brennan-merrow-scene-05-den-steam` · 16.27 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| den-steam | Steve signs into his Valve account. Steam Headless runs his game on the kitchen Core. He plays in the browser on the den TV. |

**Issue:** The exact text keeps the Valve account but loses the full tour's graphics qualification; the TV image does not prove a running game.

**Recommendation:** Carry a short hardware/browser qualification into this standalone cut or visible end detail. Keep existing products and the Core CTA; promise no performance or universal replacement.

### 06 · Which words did Jean miss?

`brennan-merrow-scene-06-kitchen-vocab` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kitchen-vocab | At the glass table, Jean lists the words she missed on her French test. She revisits her notes in Memos before the next one. |

**Issue:** Hook, Memos/Google Keep chips and text consistently show Jean reviewing her own missed words at the table.

**Recommendation:** Keep the specific school task and download/scripted-scene end. Do not turn the notes app into a grading or tutoring agent.

### 07 · Jean’s vocabulary site reopens

`brennan-merrow-scene-07-living-dns` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| living-dns | Jean settles on the sofa to study, but her vocabulary site won’t load. John adds it to the Pi-hole allow list. The page opens. |

**Issue:** John helping Jean restore access is coherent; the caption is a scripted outcome, not a demonstrated DNS change.

**Recommendation:** Keep the blocked-domain/allow-list task and NextDNS mapping. Preserve the upstream-DNS qualification wherever expanded copy is shown; add no blanket safety/privacy claim.

### 08 · Headphones on, the shared room quiet

`brennan-merrow-scene-08-kids-headphones` · 18.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kids-headphones | Steve streams the albums the family owns from the Core to his phone. His headphones keep the room quiet for Jean. Navidrome plays only the files the family holds. |

**Issue:** Steve's consideration for Jean, owned albums and Navidrome/Spotify task comparison remain aligned.

**Recommendation:** Keep the owned-file boundary and scripted download end. No access to Spotify's catalog, savings or headphone interaction is implied.

### 09 · Too big for the family chat

`brennan-merrow-scene-09-kids-clip` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kids-clip | Jean needs the concert video on her school laptop. At the desk, Steve sends it from his phone with PairDrop over the home Wi-Fi. |

**Issue:** The existing concert file is a sensible separate example and is not assigned the future Friday recital's date.

**Recommendation:** Keep PairDrop/AirDrop mapping, same-Wi-Fi scope and scripted Core end. If adding continuity, identify an earlier recording and keep Jean accepting it on the laptop.

### 10 · Three tools for computing club

`brennan-merrow-scene-10-kids-spellbook` · 16.67 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kids-spellbook | Jean searches Spellbook on the Core for a computing club project. She copies three tool names onto a card for John to read at dinner. |

**Issue:** Jean reads a catalog and brings names to John; this is neither an agent conversation nor an installation.

**Recommendation:** Keep Spellbook's research role and scripted download end. Retain the crash-report/external-link boundaries in expanded copy without claiming operation of the listed tools.

## Character ads

### Sally · brennan-merrow-sally

**Current hook:** Juniper drafts the renewal, Sally checks

**Current captions:** Juniper drafts a renewal reply from last spring's thread, which Sally connected to Companion Memory. Sally checks the figures, then sends it herself.

**Revise:** The single renewal hook/caption inherits the named agent. Sally's source review and manual send are otherwise appropriate.

**Recommendation:** Use a generic agent identity while retaining Companion Memory, Sally's figure check, scripted disclosures and existing See Companion Core CTA.

### John · brennan-merrow-john

**Current hook:** John pushes the shelf-jig branch

**Current captions:** Before leaving the garage, John pushes his shelf-jig branch to Gitea. The Core holds the code, issues and pull requests.

**Keep:** The Gitea coding task suits John; the bicycle image is garage context, not a functioning repository demo.

**Recommendation:** Keep the coding vignette, task-specific GitHub mapping and scripted disclosures. Clarifying 'shelf-jig code' is optional; preserve the existing Core CTA.

### Steve · brennan-merrow-steve

**Current hook:** Steve plays on the den TV

**Current captions:** Steve signs into his Valve account. Steam Headless runs his game on the kitchen Core. He plays in the browser on the den TV.

**Revise:** The caption omits the tour's graphics restriction while asserting a working TV game session.

**Recommendation:** Carry a concise hardware/browser qualification into the ad or its visible end detail; retain the Valve account, task comparison and scripted Core CTA.

### Jean · brennan-merrow-jean

**Current hook:** The shared room, drawn to scale

**Current captions:** Jean usually draws diagrams in Lucidchart. Today she opens draw.io from the Core and draws her bedroom to scale. Will the shelf fit?

**Keep:** The scale-plan hook and draw.io caption fit Jean and the shared-room image; no fit result or automatic scan is claimed.

**Recommendation:** Keep this separate school/design interest. Musical continuity belongs primarily in her profile/calendar context, without forcing it into the plan ad.

## Short-film selection

**Revise:** The supplied 85.55-second selection has nine beats: plug-in, join, hello, board, floorplan, renewal, repository, Steam and exterior close. The selection gives all four people appropriate tasks, but inherits named agent copy at hello/renewal and a close that omits Sally/Jean. Bicycle and blank-TV footage are contextual; no app operation is demonstrated. The selected Steam beat includes a tour caveat, but its survival in a future export is unverified.

**Recommendation:** Preserve all nine selections and existing scenes. Apply generic-agent and inclusive-close copy changes, retain the scripted/stylised disclosures, and ensure Steam's hardware qualification survives the export. Review timing and actual audiovisual output only after a separately authorised copy/export pass.

| Selected stop | Current caption |
| --- | --- |
| ftue-plug-in | Sally plugs the cable in by the whiteboard. The Core wakes and opens its own Wi-Fi network. |
| ftue-join | John joins the Core's own network from his phone, then picks the home network. |
| ftue-hello | Sally messages the agent she named Juniper. The reply comes from the Core, a floor above her craft room. |
| kitchen-board | A sleeve wipes Thursday off the kitchen whiteboard. The family checks Yuvomi for the dental appointment and dinner plans. |
| kids-floorplan | Jean usually draws diagrams in Lucidchart. Today she opens draw.io from the Core and draws her bedroom to scale. Will the shelf fit? |
| office-draft | Juniper drafts a renewal reply from last spring's thread, which Sally connected to Companion Memory. Sally checks the figures, then sends it herself. |
| garage-repos | Before leaving the garage, John pushes his shelf-jig branch to Gitea. The Core holds the code, issues and pull requests. |
| den-steam | Steve signs into his Valve account. Steam Headless runs his game on the kitchen Core. He plays in the browser on the den TV. |
| outro-street | The kitchen Core holds the family calendar and John’s code. Downstairs, Steve uses it for games. |

## Recommended next update

- In a later copy-only pass, remove agent personal names/personality fields and identity references from profiles, captions, dialogue, details, notes, derived cut 03, Sally's ad and film text. Keep actual software product names and functional approval settings.
- Update Jean's profile for piano teaching, performing and Friday's recital. Preserve French, diagrams, books, computing club and annual photos; do not transplant Winthrop's piano or rehearsal into this house.
- Resolve the Duplicati source/destination-mount and exported-invoice assumptions before stating a completed backup; qualify the example if they remain unverified.
- Verify Koodo's installed storage configuration and Sally's applicable Joplin Server business-use entitlement; make their copy conditional until resolved.
- Carry the full tour's Steam hardware/account restrictions into standalone scene/ad copy and confirm them in any later film export.
- Narrow inherited PhotoPrism fact wording, preserve task-specific existing comparisons and external-service disclosures, and align the final invitation with the Core button.
- After an approved copy pass, let the owning workflow refresh bake/derived material and check timing. This audit changes none of those sources, interactions, captures or shared packets.

## Product evidence

- [Joplin Server installation, clients and business use](https://raw.githubusercontent.com/laurent22/joplin/dev/packages/server/README.md): Describes client synchronization and directs businesses/organisations to a commercial licence. It does not establish Sally's entitlement, successful migration or configured clients.

- [Koodo Reader Docker deployment](https://koodoreader.com/en/document/deploy-docker): Browser-cache storage is the default; server storage requires an enabled, selected data source and appropriate origins. A Docker install alone does not prove this family's persistent Core library.

- [PairDrop connection and privacy FAQ](https://github.com/schlagmichdoch/PairDrop/blob/master/docs/faq.md): Supports browser peer-to-peer transfers on the same network; signaling and other-network relay cases are distinct. Does not verify the school laptop, receiver acceptance or this transfer.

- [Duplicati backup configuration](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui): Sources, destination and encryption/passphrase must be configured. Does not prove container access to invoice files or a USB disk, encryption enabled, or a successful restore.

- [Steam Headless upstream](https://github.com/Steam-Headless/docker-steam-headless): Supports browser access with audio and describes GPU support. Does not establish a particular Core/game/TV-browser/controller combination or performance.

- [Code Server FAQ](https://coder.com/docs/code-server/FAQ): Explains browser editing and extension-marketplace differences. Does not establish Cursor AI parity, a configured coding model or John's extension.

- [PhotoPrism advanced settings](https://docs.photoprism.app/user-guide/settings/advanced/): Documents configurable features including place-name lookup and backups. Local originals do not establish the absence of every external service; this is not evidence of a photo upload or leak.

## Limits

- Audit-only output. No source/app/scene/interaction edits, builds, captures, real-app sessions or deployments were performed. Only this assigned audit JSON was written.
- Visually inspected both supplied contact sheets: /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-merrow-desktop.jpg and /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-merrow-mobile.jpg. Each contains all 28 stops; these are actual tour captures supplied by the parent, not new captures by this reviewer.
- Also inspected full frames in /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-merrow/: 13-desktop.jpg, 21-desktop.jpg, 22-mobile.jpg, 06-mobile-more.jpg, 15-mobile-more.jpg, 16-desktop-more.jpg, 24-desktop-more.jpg, 25-desktop-more.jpg and 27-desktop-more.jpg.
- Read the supplied frames.json independently: at recorded 1280x720 desktop and 390x844 mobile sizes all 56 base views are shown, report no horizontal overflow, zero recorded target overlap and zero demo pins. This supports those captured layouts, not every viewport/camera state, real application operation or the automation's editorial Keep statuses.
- These homes have no dedicated prop/app demo. Caption navigation and available More expansion change UI only. The reviewed rooms, markers and blank screens cannot demonstrate network connection, DNS changes, transfers, model output, Git pushes, backups, gameplay, photo comparison or physical prop changes.
- Authored popup.body supplies narration/caption text; say.speaker is the agent owner's ID, not a claim that the human speaks the agent line. Current UI labels dialogue Agent and renders More Before/Now. Capability/detail.fact/steps were also audited as authored or reusable source, without claiming every field appears in the current popup. In particular the broad PhotoPrism fact is not the inspected rendered narration.
- The bake reports durations='estimated' and voiceSha=null. The supplied temporary scenes JSON is one serialized line; :1 evidence refers specifically to houses['brennan-merrow'].variants/film. Its 10 derived scene cuts last about 15–18.27 seconds and are not asserted to be existing 18-second UnCloud masters. No finished video, recorded narration or audio timing was watched/heard.
- Relevant catalog/media entries and app-story TSV examples were read. Directory stories can be separate examples in other homes; e.g. PairDrop's cardboard-castle story is not this family's concert transfer. Accepted media are listing/QA captures, not recordings of this household; missing/rejected screenshots do not prove an app is broken.
- Seven relevant primary sources were checked for actual capability/configuration boundaries. This does not mean every app was independently tested. Marketplace catalog is a dated snapshot; inspected sibling package files are configuration evidence, not the family's installed version. Duplicati's mounted sources/disk, Koodo data-source/routing, Joplin entitlement and Steam hardware remain Verify questions.
- Hub app $0/Free on Hub refers to the listing, with hardware, hosting, licences and connected-service costs separate. No new SaaS mappings, invented savings, guaranteed privacy or automatic integrations are recommended. Local agent execution/context does not establish the selected inference provider or eliminate messaging-service/crash-report boundaries.
- This is intentionally the same Sally/John/Steve/Jean family in an alternate house, not a surname collision. Neither names, French study nor house decor justify an inferred cultural biography. No family conflict, stereotype, younger sibling or unsupported musical prop was invented.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-merrow-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-merrow-mobile.jpg>)
