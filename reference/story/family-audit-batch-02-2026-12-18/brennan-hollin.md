# Brennan · Stone Gable House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 26 authored stops, profiles, dialogue, day outline and closing; all 10 supplied derived scene cuts; all four character ads; and the eight-part, estimated 86.286-second family film selection. The same Sally/John/Steve/Jean family has a credible alternate-home story: consultancy work, software work, school projects and shared leisure fit the existing rooms. The principal copy fixes are the remaining named agent personas, an ambiguous review-versus-saving sequence, an inherited n8n locality claim and Jean’s missing established musical interests. Both complete desktop/mobile contact sheets and ten relevant full frames were inspected. Verdicts are editorial judgments, independent of capture automation statuses; the captures show contextual scenery and captions, not operating applications.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Stone Gable House |
| Family / source variant | Brennan · brennan-hollin |
| Estimated construction comparison | $450,000; approximately 256 m² / 2,759 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two studies, a wisteria porch and one Companion Core. |
| Current family introduction | Sally runs her consultancy from the Front Study, and John writes code in the Study, where the Core sits. Steve plays in the living room, and Jean works at her desk upstairs. One Companion Core serves all four. |
| Source | [content/families/brennan-hollin.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json) |
| Camera lock | [content/families/brennan-hollin.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=bgfamily&family=brennan-hollin) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Sally | 43 / parent | consultant, runs her own small practice | Sally runs a small consultancy from the Front Study and starts most days with a run from the front door. Her client records and papers sit on the Core, and Juniper drafts the chores she approves. |
| John | 45 / parent | software engineer | John writes software from the Study, where the Core sits. His editor and repositories run on the Core, and Quill files the issues he lists. |
| Steve | 16 / teen | secondary school | Steve plays in the living room, with his session running on the Core in the Study. He builds blocky models, plays his father's old demo and checks the car's oil. |
| Jean | 14 / teen | secondary school | Jean studies at her desk and designs in the glass lounge. Her notes are plain files on the Core, and she writes her own quiz questions. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Sally’s proposals, client follow-ups, renewals and quarterly figures fit her small consultancy; John’s editor, issue tracking and testing with Sally fit his software work. John, rather than an agent, makes the form fix.
- Steve, 16, models the familiar porch, plays an owned game, shares his father’s old music and checks oil alongside John. None of this requires inventing a driving licence or making the teenager the vehicle owner.
- Jean, 14, can design a school poster, organize three years of notes, prepare art submissions and write a family quiz. These remain sensible separate interests alongside teaching and performing piano.
- The captures support the television, glass lounge, kitchen, two upstairs work surfaces, downstairs Core/curved monitor, glass dining table, picket-fenced planting, car and rear patio. No piano or recital performance is established in this house.
- The family is affectionate and collaborative: John hears the old demo Steve finds, Sally tests John’s fix, and Jean hosts a quiz. There is no need for a cultural biography, surname change or stereotyped division of interests.
- The day outline already labels morning, midday, after-school and weekend examples. The room tour and short cuts are montages of routines, not one continuous school day. There is no contradiction merely because the lunch vignette precedes a later office scene.
- Existing comparisons use the mapped services and specific tasks. There are no authored numeric savings, game-performance promises or automatic GitHub compatibility claims. The closing invites app selection without promising a particular saving.

## Findings and recommendations

### brennan-hollin-01 · P1 · members[].companion and profiles; ftue-pick; ftue-hello; office-follow; study-quill; Sally ad; derived video 03; selected family film

Confirmed source and visible-copy noncompliance: Sally’s and John’s agents retain personal names and personality arrays. Names also appear in biographies, setup instructions, dialogue and app captions. The captured office-follow card labels the helper generically above a body that still names it. A generic UI label has not removed these source identities. The supplied cut 03 and Sally ad repeat the same name.

**Recommendation:** In the later copy-only pass, remove companion name/personality fields and replace personal references with “Sally’s agent”, “John’s agent” or “the agent”, including the greeting and naming instruction. Preserve human names, functional jobs, voices, approval ownership and actual product names such as OpenClaw, Twenty and Forgejo. Apply the same wording to the affected ad, derived cut and film captions.

**Evidence:** [content/families/brennan-hollin.json:105](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:105>); [content/families/brennan-hollin.json:108](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:108>); [content/families/brennan-hollin.json:130](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:130>); [content/families/brennan-hollin.json:335](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:335>); [content/families/brennan-hollin.json:369](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:369>); [content/families/brennan-hollin.json:377](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:377>); [content/families/brennan-hollin.json:384](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:384>); [content/families/brennan-hollin.json:756](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:756>); [content/families/brennan-hollin.json:999](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:999>); [content/story/ads.json:1021](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:1021>); [assets/story/popup.ts:263](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:263>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); [/tmp/ci-family-audit-batch-02-scenes.json:1](</tmp/ci-family-audit-batch-02-scenes.json:1>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1130](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1130>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop-more.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop-more.jpg>)

### brennan-hollin-02 · P2 · Jean profile and family overview/day continuity with updated Winthrop Brennan

Continuity omission, not a surname collision or a contradiction in the school scenes: this alternate home omits Jean’s established piano teaching and performing interest. Updated Winthrop identifies Friday’s recital. The current Stone Gable house and captured scenes establish no piano or performance space.

**Recommendation:** Add her teaching/performing interest to her biography or a short off-screen family summary. If the upcoming event is mentioned, retain Friday’s recital. Keep the school fair, art submissions, notes and quiz as separate activities; do not turn their rooms into piano lessons or rehearsal scenes, or invent a second recital date.

**Evidence:** [content/families/brennan-hollin.json:11](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:11>); [content/families/brennan-hollin.json:167](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:167>); [content/families/brennan-hollin.json:511](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:511>); [content/families/brennan.json:150](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:150>); [reference/story/priority-family-copy-update-2026-12-17/README.md:13](</home/liam/devel/ci/CI-Virtual-Home/reference/story/priority-family-copy-update-2026-12-17/README.md:13>); [content/houses/bgfamily.json:323](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bgfamily.json:323>); [content/houses/bgfamily.json:2529](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bgfamily.json:2529>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-hollin-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-hollin-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-hollin-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-hollin-mobile.jpg>)

### brennan-hollin-03 · P2 · Sally/John agent jobs and limits; office-follow; study-quill; Sally ad and derived video 03

The human review is a strength, but the source alternates between preparing drafts and adding/file-writing before the person approves. Sally’s job says the agent adds follow-ups, her limits say drafts only, and the steps add entries before review. John’s equivalent job/limits have the same ambiguity. Screenshots show a vanity surface or contextual Core desk, not draft records, saved issues or an approval transaction. A staged-draft integration and successful browser writes remain unverified.

**Recommendation:** State a single boundary: the agent prepares proposed entries from the person’s notes; the person checks them before saving. Keep John’s specific title correction and Sally’s review. Describe browser automation as a configured scripted example unless the actual review/save workflow is evidenced later; do not imply that More, caption navigation or the generic monitor screen creates records.

**Evidence:** [content/families/brennan-hollin.json:107](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:107>); [content/families/brennan-hollin.json:115](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:115>); [content/families/brennan-hollin.json:132](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:132>); [content/families/brennan-hollin.json:140](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:140>); [content/families/brennan-hollin.json:764](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:764>); [content/families/brennan-hollin.json:767](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:767>); [content/families/brennan-hollin.json:1007](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:1007>); [content/families/brennan-hollin.json:1010](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:1010>); [content/story/catalog-apps.json:493](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:493>); [content/story/catalog-apps.json:3622](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:3622>); [content/story/catalog-apps.json:7000](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7000>); [assets/story/popup.ts:305](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:305>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1130](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1130>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop-more.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop-more.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-desktop.jpg>)

### brennan-hollin-04 · P2 · office-intake capability/detail.fact and catalog inheritance; workflow setup

The blanket “data staying on your Core” claim is inherited from the catalog into capability and detail.fact. It is not in the exact derived video 09 narration, and the inspected More panel renders Before/Now rather than this fact. Running n8n locally does not establish every connected destination or telemetry setting. The actual checklist nodes and results are also unspecified, so no particular integration has been demonstrated.

**Recommendation:** Replace the inherited fact/capability with “Build workflows that run on your Core.” Keep the accurate human-started checklist caption; describe it as a configured example. Avoid claims of automatic Zapier migration, wholly local payloads or verified integrations. Identify destinations only after configuration evidence exists.

**Evidence:** [content/families/brennan-hollin.json:790](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:790>); [content/families/brennan-hollin.json:814](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:814>); [content/families/brennan-hollin.json:822](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:822>); [content/families/brennan-hollin.json:828](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:828>); [content/story/catalog-apps.json:4768](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:4768>); [assets/story/popup.ts:305](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:305>); [/tmp/ci-family-audit-batch-02-scenes.json:1](</tmp/ci-family-audit-batch-02-scenes.json:1>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1221](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1221>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-desktop-more.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-desktop-more.jpg>)

### brennan-hollin-05 · P3 · family.story/profile workspace wording; kids-photos and source notes versus resolved upstairs anchors

Confirmed annotation drift: the internal note says Jean anchors on the writing desk, but kids-photos resolves to the Front Study vanity-desk, also used by office-follow. The full mobile frame shows that surface and its mirror; no computer is shown there. This does not make image compression implausible, and the public caption does not falsely call it a bedroom. It does leave “her desk upstairs” and the annotation less precise than the captured shared workspace.

**Recommendation:** Correct the source annotation to the shared Front Study surface. Optionally clarify in the overview that Jean also uses the upstairs work area and glass lounge. Keep the existing Mazanoke task and anchors; do not claim the mirror is an app screen or add a device, nursery biography or bedroom scene.

**Evidence:** [content/families/brennan-hollin.json:11](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:11>); [content/families/brennan-hollin.json:167](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:167>); [content/families/brennan-hollin.json:899](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:899>); [content/families/brennan-hollin.json:1330](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.json:1330>); [content/families/brennan-hollin.bake.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan-hollin.bake.json:27>); [content/houses/bgfamily.json:2529](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bgfamily.json:2529>); [content/houses/bgfamily.json:2573](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bgfamily.json:2573>); [content/houses/bgfamily.plan.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bgfamily.plan.json:1>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1403](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/frames.json:1403>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-mobile.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop.jpg>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A package on the porch | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of front door | front door; caption navigation only | Keep | Keep the arrival and carry-through wording. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the approved setup inventory as product copy; do not describe the image as an actual unboxing. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the concise setup sequence; no device persona is needed. |
| 04 `ftue-join` | Sally's phone finds the Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the setup sequence and distinguish the stylized list from a phone screenshot. |
| 05 `ftue-pick` | Two agents, two apps to start | [Yuvomi](https://hub.ci.computer/store/yuvomi), [LibreOffice](https://hub.ci.computer/store/libreoffice) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Revise | Use two unnamed agents and retain the product choices and internet-install note. |
| 06 `ftue-hello` | Juniper answers from downstairs | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Sally | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; More expands text | Revise | Use a generic agent greeting and remove the naming instruction. Keep it a first greeting, not proof of a completed client task. |
| 07 `living-session` | Steve’s game on the TV | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Steve | run Steam on your Core and play it in a browser on a screen in the house | Living room, glass lounge; close view of tv stand | tv stand; More expands text | Verify | Retain the owned-game, Valve-account and home-network framing as an example. Verify the intended device combination before calling it a demonstrated session; add no performance promise. |
| 08 `living-blocks` | Steve builds the porch in blocks | [Blockbench](https://hub.ci.computer/store/blockbench) | Steve | model low-poly 3D art in your browser | Living room, glass lounge; medium view of l sectional | l sectional; More expands text | Keep | Keep the posts, rails and wisteria modelling task; do not imply that the tour edits the porch or converts the original file automatically. |
| 09 `lounge-poster` | A third draft for the fair | [Penpot](https://hub.ci.computer/store/penpot) | Jean | design and prototype in a web-based design tool you host | Living room, glass lounge; medium view of room | room; More expands text | Keep | Keep the school fair as a separate project; add musical interests at biography level rather than turning this into an unsupported recital scene. |
| 10 `kids-notes` | Three years of school notes | [Obsidian](https://hub.ci.computer/store/obsidian) | Jean | the Obsidian note app in your browser; notes stay as local Markdown files | Living room, glass lounge; medium view of room | room; More expands text | Keep | Keep the plain-file benefit and browser-session wording. If refining migration instructions later, explicitly export/check the notes before opening the vault. |
| 11 `kitchen-calendar` | Two studies, one calendar | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Family / not attributed | a family planner with a shared calendar, tasks, shopping and meals | The kitchen; medium view of fridge | fridge; More expands text | Keep | Keep manual household availability and dinner planning; use call times rather than client details if the example becomes more specific. |
| 12 `kitchen-demo` | John's college band plays at lunch | [mStream](https://hub.ci.computer/store/mstream) | Steve | stream your own music from your Core to a browser or an app | The kitchen; medium view of range | range; More expands text | Keep | Keep the father/son payoff and existing task comparison; optionally say “ripped copy” in the short caption. |
| 13 `office-desks` | One proposal at either desk | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Sally | the LibreOffice suite (Writer, Calc and more) in your browser | Sally's front study; medium view of writing desk | writing desk; More expands text | Keep | Keep the same-file benefit. Treat either desk as a place to use her browser session rather than a separately depicted installed computer. |
| 14 `office-follow` | Three follow-ups after a client call | [Twenty](https://hub.ci.computer/store/twenty) | Sally | keep customers, deals and custom fields in a CRM you host yourself | Sally's front study; close view of vanity desk | vanity desk; More expands text | Revise | Use an unnamed agent, proposed follow-ups, Sally’s check, then saving. Preserve the consultancy example and Salesforce task mapping. |
| 15 `office-intake` | Sally’s checklist for new clients | [n8n](https://hub.ci.computer/store/n8n) | Sally | connect your apps with workflows, with the data staying on your Core | Sally's front study; medium view of writing desk | writing desk; More expands text | Revise | Revise capability/fact to locally running workflows, retaining manual start and result checking. Keep unspecified connections as an example pending configuration proof. |
| 16 `office-renewals` | Sally nearly misses a domain renewal | [Wallos](https://hub.ci.computer/store/wallos) | Sally | track every subscription you pay for and get a reminder before it renews | Sally's front study; medium view of bookshelf | bookshelf; More expands text | Verify | Keep the manually entered renewal list. Say she sets reminders before receiving them, or simply checks upcoming dates, until notification setup is evidenced. Preserve the outside-logo caveat. |
| 17 `kids-photos` | Photos that fit the school portal | [Mazanoke](https://hub.ci.computer/store/mazanoke) | Jean | resize and compress images in the browser; nothing is uploaded | Sally's front study; close view of vanity desk | vanity desk; More expands text | Keep | Keep the resizing task and existing anchor. Correct the annotation and, if needed, describe Jean borrowing the shared upstairs work area. Scope “nothing uploaded” to compression. |
| 18 `study-code` | Where John keeps his code | [Code Server](https://hub.ci.computer/store/code-server) | John | write code in VS Code in your browser, with the editor and your files on your Core | John's study; close view of core | core; More expands text | Keep | Keep the browser/workspace comparison and extension-install note; do not identify the generic screen as an actual editor or backup result. |
| 19 `study-quill` | Why two welcome notes? | [Forgejo](https://hub.ci.computer/store/forgejo) | John | host your own Git repositories, issues and pull requests on your Core | John's study; medium view of core | core; More expands text | Revise | Use John’s unnamed agent to prepare proposed issues; John checks and saves them. Keep the human correction and let the following stop carry John’s actual fix. |
| 20 `study-board` | Sally tests the fix | [Planka](https://hub.ci.computer/store/planka) | John | a real-time Kanban board for a team or a family project | John's study; medium view of bookshelf | bookshelf; More expands text | Keep | Keep the duplicate-note thread, handoff and human retest. Do not invent automatic Forgejo-to-Planka sync or deployment. |
| 21 `dining-quiz` | Jean writes the family quiz | [Razzia](https://hub.ci.computer/store/razzia) | Jean | run a quiz night for a small group on your own Core | The dining table; close view of glass dining table | glass dining table; More expands text | Keep | Keep Jean’s authorship and checking answers together. Do not say the caption controls start a real game. |
| 22 `front-run` | A run from the front door | [Endurain](https://hub.ci.computer/store/endurain) | Sally | track runs, rides and gear and see your fitness stats on your own server | Out front; medium view of front door | front door; More expands text | Keep | Keep the finish/upload sequence and explicit option to leave outside syncing off. |
| 23 `front-camera` | A parcel behind the hydrangea | [Frigate](https://hub.ci.computer/store/frigate) | John | a local video recorder with object detection for your IP cameras | Out front; medium view of shrub | shrub; More expands text | Verify | Keep human clip review and the cameras-not-included note. Refer to the family’s separately configured porch camera, and verify it before claiming a demonstrated recording; do not imply parcel recognition or prevention. |
| 24 `front-car` | Steve logs the oil check | [LubeLogger](https://hub.ci.computer/store/lubelogger) | Steve | keep a service history, fuel log and reminders for every vehicle | Out front; medium view of driveway | driveway; More expands text | Keep | Keep Steve’s check with John and manual record entry. Preserve family access as a configured example rather than assuming automatic sharing. |
| 25 `back-tracker` | Sally checks her day rate | [Grist](https://hub.ci.computer/store/grist) | Sally | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Behind the white fence; medium view of patio | patio; More expands text | Keep | Keep the patio review and portable-file benefit; use downloading/exporting the document in any more precise backup instruction rather than implying a live calculation or copied result here. |
| 26 `outro-street` | Two studies behind the picket fence | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; medium view of street | street; caption navigation only | Keep | Keep the summary and existing closing invitation. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A package on the porch

`ftue-delivery` · **Keep**

**Current caption:** The courier leaves the package on the porch. Jean holds the front door, and John carries it past the living room to the Study.

| Check | Assessment |
| --- | --- |
| Character | Jean holds the door while John carries the package; ordinary family cooperation. |
| App | Arrival/setup, with no app capability asserted. |
| Scene | Both sheets frame the living/dining area along the narrated trip to the Study; not a literal courier reenactment. |
| Issue | No editorial contradiction. Neither people nor a delivery transaction is demonstrated. |
| Recommendation | Keep the arrival and carry-through wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** The Companion Core is a small computer for the home. Inside the package: the Core, a power cable, a quick-start guide and a recovery USB drive.

| Check | Assessment |
| --- | --- |
| Character | A shared household device introduction needs no additional persona. |
| App | Lists the authored package contents rather than an app operation. |
| Scene | The black Core on its downstairs desk is clearly visible in both captures. |
| Issue | A rendered Core does not independently verify physical box contents. |
| Recommendation | Keep the approved setup inventory as product copy; do not describe the image as an actual unboxing. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** John plugs it in, and Steve presses the button. The Core wakes and opens a Wi-Fi network of its own.

| Check | Assessment |
| --- | --- |
| Character | John connects power and Steve presses the button; both can do this. |
| App | Plausible authored setup order; no app integration is implied. |
| Scene | Close Core/desk framing supports the subject in both formats. |
| Issue | The image does not prove a physical network was created. |
| Recommendation | Keep the concise setup sequence; no device persona is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/03-mobile.jpg>) |

### 04 · Sally's phone finds the Core

`ftue-join` · **Keep**

**Current caption:** Sally joins the network the Core opened from her phone's Wi-Fi settings. Next she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Sally chooses Wi-Fi on her phone. |
| App | Own-network, home-network and password steps have a coherent order. |
| Scene | The Core is visible; the desktop card adds a stylized phone-settings list. |
| Issue | This illustrates configuration, not captured phone pairing or network operation. |
| Recommendation | Keep the setup sequence and distinguish the stylized list from a phone screenshot. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/04-mobile.jpg>) |

### 05 · Two agents, two apps to start

`ftue-pick` · **Revise**

**Current caption:** In the Companion Hub store, Sally and John each pick an OpenClaw agent, naming them Juniper and Quill. The family adds Yuvomi and LibreOffice, then walks away.

| Check | Assessment |
| --- | --- |
| Character | Sally and John can choose separate tools for their tasks. |
| App | OpenClaw, Yuvomi and LibreOffice are the existing products; two starter apps need not exhaust later app examples. |
| Scene | The shared Core remains visible; the card presents software choices. |
| Issue | Names the two agents and makes naming them a setup activity. |
| Recommendation | Use two unnamed agents and retain the product choices and internet-install note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/05-mobile.jpg>) |

### 06 · Juniper answers from downstairs

`ftue-hello` · **Revise**

**Current caption:** Sally greets Juniper, the agent the family named. The answer comes from the Core in the Study downstairs.

**Agent dialogue (current source):** Good morning, Sally. Juniper here. What first?

| Current detail | Copy |
| --- | --- |
| Before | Sally typed every reminder and every reply herself, between client calls. |
| After | Juniper runs in its own sandbox on the Core. Sally names the chores, and Juniper prepares them for her to approve. |
| Steps | Pick OpenClaw in the Companion Hub store → Give the agent a name → Say hello and name the first chore |
| Fact | OpenClaw is an agent with its own browser, running in its own sandbox on your Core. |

| Check | Assessment |
| --- | --- |
| Character | A first greeting from Sally is a reasonable introduction before client tasks. |
| App | The catalog supports an agent/browser package; local runtime does not guarantee an exclusively local model or zero external traffic. |
| Scene | The Core is visible, not a live chat application; the current title/body still contain the name. |
| Issue | Named helper and naming step remain in source; the scripted greeting is an agent line keyed to its owner. |
| Recommendation | Use a generic agent greeting and remove the naming instruction. Keep it a first greeting, not proof of a completed client task. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/06-mobile-more.jpg>) |

### 07 · Steve’s game on the TV

`living-session` · **Verify**

**Current caption:** Steve signs into Steam to play a game he owns. Steam Headless runs it on the Core downstairs. Steve plays in the TV’s browser.

| Current detail | Copy |
| --- | --- |
| Before | GeForce Now ran each of Steve's sessions on its own servers and streamed it to the screen he played on. |
| After | Steam Headless runs the session on the Core in the Study. Valve keeps the account and the library, and the TV shows the stream in a browser. |
| Steps | Sign in with his own Valve account → Start the session on the Core → Play in a browser on the TV |
| Fact | Steam Headless runs Steam on your Core and plays it in a browser on a screen in the house. |

| Check | Assessment |
| --- | --- |
| Character | Owned-game play fits Steve’s gamer interest and age. |
| App | Steam Headless supports browser streaming; actual Hub version, TV browser, controls and device/GPU compatibility remain unresolved. |
| Scene | Full 07-desktop shows the TV with a plain screen, not Steam gameplay; the mobile sheet also retains the TV context. |
| Issue | No unsupported speed/game-count claim is present. This particular TV/Core setup is unverified. |
| Recommendation | Retain the owned-game, Valve-account and home-network framing as an example. Verify the intended device combination before calling it a demonstrated session; add no performance promise. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/07-mobile-more.jpg>) |

### 08 · Steve builds the porch in blocks

`living-blocks` · **Keep**

**Current caption:** Steve's model of the wisteria porch sat in a MagicaVoxel file on one PC. Now he builds it block by block in Blockbench, in a browser tab.

| Current detail | Copy |
| --- | --- |
| Before | Steve's models were files in MagicaVoxel, a program installed on one PC. |
| After | Blockbench opens in a browser tab served from the Core, so there is nothing to install on the PC. |
| Steps | Open Blockbench in a browser tab → Block out the porch posts and rails → Add the wisteria last |
| Fact | Blockbench is a browser editor for low-poly models and blocky art. |

| Check | Assessment |
| --- | --- |
| Character | A porch model combines Steve’s gaming and creative interests with his own house. |
| App | Blockbench’s low-poly/block modelling is a suitable task. The steps build the porch rather than promise automatic MagicaVoxel import. |
| Scene | Both captures show the sofa/living area; there is no displayed model or editor. |
| Issue | No editorial contradiction; the digital model is separate from the unchanged house prop. |
| Recommendation | Keep the posts, rails and wisteria modelling task; do not imply that the tour edits the porch or converts the original file automatically. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/08-mobile-more.jpg>) |

### 09 · A third draft for the fair

`lounge-poster` · **Keep**

**Current caption:** In the glass lounge, Jean opens her school fair poster in Penpot. She saves the third draft on the family Core.

| Current detail | Copy |
| --- | --- |
| Before | Jean's first posters were Figma files. |
| After | Penpot is a design tool the family hosts. Jean opens it in a browser, and her design files live on the Core. |
| Steps | Open Penpot in a browser tab → Draw the poster → Keep the design file on the Core |
| Fact | Penpot is a web-based design tool you host, for designing and prototyping. |

| Check | Assessment |
| --- | --- |
| Character | A school-fair poster is plausible for Jean and can coexist with her established music interests. |
| App | Penpot’s browser design tools can support a poster layout; no specialist print output or production integration is claimed. |
| Scene | Both captures show the glass lounge and chairs; no poster or app screen is presented. |
| Issue | No stop-level contradiction. The missing musical continuity belongs in her profile. |
| Recommendation | Keep the school fair as a separate project; add musical interests at biography level rather than turning this into an unsupported recital scene. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/09-mobile-more.jpg>) |

### 10 · Three years of school notes

`kids-notes` · **Keep**

**Current caption:** Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Three years of Jean's school notes lived as pages inside Notion. |
| After | Obsidian runs in a browser session on the Core. Her notes are plain Markdown files in a folder, and any text editor opens them. |
| Steps | Move the notes into the vault folder → Open the vault in Obsidian → Find a note from the first year |
| Fact | Obsidian is a note app in your browser. Your notes stay as local Markdown files. |

| Check | Assessment |
| --- | --- |
| Character | Three years of school notes is plausible at 14; she remains the person organizing them. |
| App | Markdown vault storage and the packaged browser session fit; no paid Sync feature or automatic Notion import is promised. |
| Scene | The glass lounge is visible in both sheets; full 10-desktop-more shows the browser-session explanation over the same scenery. |
| Issue | No editorial contradiction. Actual exported files and persistent vault configuration were not inspected. |
| Recommendation | Keep the plain-file benefit and browser-session wording. If refining migration instructions later, explicitly export/check the notes before opening the vault. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/10-mobile-more.jpg>) |

### 11 · Two studies, one calendar

`kitchen-calendar` · **Keep**

**Current caption:** Yuvomi puts both studies' calls on one calendar, so the whole house can see when to keep quiet. Dinner plans go in the same planner.

| Current detail | Copy |
| --- | --- |
| Before | Each person kept a calendar of their own, and the house learned of a call when a door closed. |
| After | Yuvomi keeps one calendar, the task list and the meal plan in a database on the Core, for the whole household. |
| Steps | Add the week's calls to the calendar → Add the week's dinners to the same planner → Read the day at the kitchen counter |
| Fact | Yuvomi is a family planner with a shared calendar, tasks, shopping and meals in one app. |

| Check | Assessment |
| --- | --- |
| Character | A household view of call times and dinners serves everyone, not just Sally. |
| App | Yuvomi’s family calendar/meals fit the task; the authored steps add calls rather than promise automatic work-calendar sync. |
| Scene | Fridge/counter context is visible; neither prop is represented as a working calendar screen. |
| Issue | No editorial contradiction. A shared view need not expose client identities or all work records. |
| Recommendation | Keep manual household availability and dinner planning; use call times rather than client details if the example becomes more specific. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/11-mobile-more.jpg>) |

### 12 · John's college band plays at lunch

`kitchen-demo` · **Keep**

**Current caption:** Steve finds his dad's old demo disc. He streams a copy from the Core through mStream in the kitchen. John hears it from the study.

| Current detail | Copy |
| --- | --- |
| Before | John's college demo was never on Apple Music, so it sat on a disc in a drawer. |
| After | From the Core, mStream plays the ripped demo in the kitchen, beside the music the family already keeps. |
| Steps | Rip the demo disc to a file → Add the file to the music folder → Play it in the kitchen |
| Fact | mStream streams your own music from your Core to a browser or an app. |

| Check | Assessment |
| --- | --- |
| Character | Steve finding John’s old band demo provides an affectionate shared interest. |
| App | mStream is for owned local music; the steps explicitly rip the disc and add the file. |
| Scene | Both sheets show the kitchen/range; no disc ripping or music playback is visually demonstrated. |
| Issue | The disc-to-file step is already in details. This is personal-library playback, not a claim that mStream includes Apple Music’s catalog. |
| Recommendation | Keep the father/son payoff and existing task comparison; optionally say “ripped copy” in the short caption. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/12-mobile-more.jpg>) |

### 13 · One proposal at either desk

`office-desks` · **Keep**

**Current caption:** Sally used to email herself the latest proposal. Now she opens the same file on the Core in LibreOffice from either desk.

| Current detail | Copy |
| --- | --- |
| Before | In Microsoft Office, Sally's proposal was a file on one machine, mailed to herself to finish on the other. |
| After | LibreOffice opens the proposal in her browser at either desk. One file sits on the Core, so there is one version to edit. |
| Steps | Draft the proposal in Writer → Set the fees in Calc → Open the same file at the other desk |
| Fact | LibreOffice is an office suite with Writer, Calc and more, running in your browser. |

| Check | Assessment |
| --- | --- |
| Character | Sally editing proposals and fees fits her consultancy. |
| App | LibreOffice suits documents/spreadsheets through the packaged browser session; one saved file at two desks does not imply automatic backup or simultaneous collaboration. |
| Scene | The captures show a writing desk and nearby vanity work surface; no office application is on either surface. |
| Issue | No editorial contradiction. The environment supplies a place to work, not file/version proof. |
| Recommendation | Keep the same-file benefit. Treat either desk as a place to use her browser session rather than a separately depicted installed computer. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/13-mobile-more.jpg>) |

### 14 · Three follow-ups after a client call

`office-follow` · **Revise**

**Current caption:** Juniper drafts three follow-ups from Sally’s list in Twenty. Sally reads each one before keeping it in the client’s record on the Core.

**Agent dialogue (current source):** Drafted. Please read each first.

| Current detail | Copy |
| --- | --- |
| Before | After each call, Sally typed the follow-ups into a Salesforce record by hand. |
| After | Juniper opens Twenty in its own browser and drafts the follow-ups from Sally's list. Sally reads each before it stands, and the record stays on the Core. |
| Steps | List the follow-ups after the call → Juniper adds each to the client's record → Read every entry before it stands |
| Fact | Twenty keeps customers, deals and custom fields in a CRM you host yourself. |

| Check | Assessment |
| --- | --- |
| Character | Client follow-ups and Sally checking each entry fit her work and judgment. |
| App | Twenty is a CRM; agent-generated proposed entries are plausible, but a staged approval/save integration is not evidenced. |
| Scene | Full 14-desktop and its More frame show the vanity/mirror and generic helper label; the body still names the helper. |
| Issue | Remaining personal identity and ambiguous preparation-versus-writing boundary. |
| Recommendation | Use an unnamed agent, proposed follow-ups, Sally’s check, then saving. Preserve the consultancy example and Salesforce task mapping. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/14-mobile-more.jpg>) |

### 15 · Sally’s checklist for new clients

`office-intake` · **Revise**

**Current caption:** Sally turns her new-client checklist into an n8n workflow on the Core. She starts it herself each time a client joins.

| Current detail | Copy |
| --- | --- |
| Before | Sally ran the new-client checklist by hand, and the steps she had automated ran through Zapier. |
| After | n8n runs the same steps as one workflow on the Core. |
| Steps | Sally builds the workflow once → Sally starts it for a new client → Check that every step ran |
| Fact | n8n connects your apps with workflows, with the data staying on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Sally can configure a checklist and choose when to start it. |
| App | A manually started n8n workflow fits; the nodes, connected destinations and installed settings remain Verify. |
| Scene | Full 15-desktop-more shows a bare writing desk and Before/Now prose; no workflow executes. |
| Issue | Inherited capability/fact overstates locality. The exact short caption and displayed Now paragraph do not make that blanket claim. |
| Recommendation | Revise capability/fact to locally running workflows, retaining manual start and result checking. Keep unspecified connections as an example pending configuration proof. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/15-mobile-more.jpg>) |

### 16 · Sally nearly misses a domain renewal

`office-renewals` · **Verify**

**Current caption:** A domain renewal nearly slips past Sally, so she lists every tool her practice still pays for. Wallos holds the list and reminds her before each renewal.

| Current detail | Copy |
| --- | --- |
| Before | Sally's renewals were tracked in Rocket Money, one more service on the list. |
| After | The list of renewals sits in Wallos on the Core, with a reminder before each one. The tools Sally has not moved yet stay on it. |
| Steps | List every tool the practice still pays for → Add each renewal date → Read the reminders before they fall due |
| Fact | Wallos tracks every subscription you pay for and reminds you before it renews. |

| Check | Assessment |
| --- | --- |
| Character | A domain and recurring practice tools are credible subscriptions for Sally to track. |
| App | Wallos supports recurring costs and notifications. The installed reminder channel/schedule has not been evidenced. |
| Scene | The sheets show the upstairs shelf/workspace; a logo-fetch note is present on desktop. No alert or renewal transaction is shown. |
| Issue | Notification delivery is a setup question, not an app-market contradiction. No savings or automatic cancellation is claimed. |
| Recommendation | Keep the manually entered renewal list. Say she sets reminders before receiving them, or simply checks upcoming dates, until notification setup is evidenced. Preserve the outside-logo caveat. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/16-mobile-more.jpg>) |

### 17 · Photos that fit the school portal

`kids-photos` · **Keep**

**Current caption:** The school portal rejects Jean's art photos because they're too large. She shrinks them in her browser with Mazanoke before submitting them.

| Current detail | Copy |
| --- | --- |
| Before | A photo the portal refused went to an online compressor, which meant uploading it to another website. |
| After | In the browser, from the Core, Mazanoke resizes and compresses the photos. Nothing is uploaded. |
| Steps | Drop the photos into Mazanoke → Pick the smaller size → Send the small copies to the school portal |
| Fact | Mazanoke resizes and compresses images in the browser. Nothing is uploaded. |

| Check | Assessment |
| --- | --- |
| Character | Preparing her own art photos for a school file-size limit gives Jean a specific, age-appropriate task. |
| App | Mazanoke processes images in her browser; submitting the chosen small copies to school is a separate upload. |
| Scene | Full 17-mobile shows the shared upstairs vanity surface; it contains no photo-processing screen. |
| Issue | Task and privacy scope are sound; the source’s writing-desk annotation does not match this resolved surface. |
| Recommendation | Keep the resizing task and existing anchor. Correct the annotation and, if needed, describe Jean borrowing the shared upstairs work area. Scope “nothing uploaded” to compression. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/17-mobile-more.jpg>) |

### 18 · Where John keeps his code

`study-code` · **Keep**

**Current caption:** John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core.

| Current detail | Copy |
| --- | --- |
| Before | John wrote code in VS Code on one laptop, with the project folder on that laptop and nowhere else. |
| After | Code Server opens the editor in a browser tab. The editor and the project files sit on the Core, so the laptop holds neither. |
| Steps | Open the editor in the laptop's browser → Open the project folder from the Core → Write code as usual |
| Fact | Code Server lets you write code in VS Code in your browser, with the editor and your files on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Code editing fits John’s software-engineering job. |
| App | Code Server provides browser editing with server-side files; this story promises neither Cursor AI parity nor an automatic backup. |
| Scene | Full 18-desktop shows the Core, curved monitor and chair. The monitor displays generic Companion content rather than Code Server. |
| Issue | No editorial contradiction. Moving files off a failed laptop is a reasonable benefit without guaranteeing Core fault tolerance. |
| Recommendation | Keep the browser/workspace comparison and extension-install note; do not identify the generic screen as an actual editor or backup result. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/18-mobile-more.jpg>) |

### 19 · Why two welcome notes?

`study-quill` · **Revise**

**Current caption:** Sally tests her enquiry form and gets two welcome notes. Quill drafts three issues in Forgejo from John’s notes. John checks each and corrects the second title.

**Agent dialogue (current source):** Three issues are drafted. Please read each before it stands.

| Current detail | Copy |
| --- | --- |
| Before | After each test of Sally’s form, John typed the faults into GitHub one by one. |
| After | Quill drafts issues from John’s test notes in Forgejo on the Core. John checks that the second one says which message arrived twice. |
| Steps | Send a test enquiry to the practice → Ask Quill to file the faults in Forgejo → Check the issues against the messages Sally received |
| Fact | Forgejo hosts your own Git repositories, issues and pull requests on your Core. |

| Check | Assessment |
| --- | --- |
| Character | John’s test notes and title correction, alongside Sally’s form feedback, fit their roles. |
| App | Forgejo issues fit; actual browser writes and pre-save staging remain unverified. No CI runner or automated repair is shown. |
| Scene | Both sheets show the downstairs workstation context, not an issue list. |
| Issue | Named helper remains; job/limits/prose leave the review-versus-persistence sequence ambiguous. |
| Recommendation | Use John’s unnamed agent to prepare proposed issues; John checks and saves them. Keep the human correction and let the following stop carry John’s actual fix. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/19-mobile-more.jpg>) |

### 20 · Sally tests the fix

`study-board` · **Keep**

**Current caption:** John fixes the duplicate welcome note and moves its card to Sally’s column in Planka. She tries the enquiry form again. Just one note this time.

| Current detail | Copy |
| --- | --- |
| Before | Only John checked the Trello board, so Sally had to ask which fixes were ready to try. |
| After | Their Planka board on the Core has a column for fixes Sally can test. She moves each card to done once the form works. |
| Steps | Make a card for the duplicate note → Move the fix to Sally’s column → Send another enquiry before marking it done |
| Fact | Planka is a real-time Kanban board for a team or a family project. |

| Check | Assessment |
| --- | --- |
| Character | John fixes code and Sally independently tests her business form; this is a strong collaborative payoff. |
| App | Planka’s cards/columns fit a test handoff, distinct from Forgejo’s defect record. |
| Scene | The downstairs shelf/work area is visible, but no board or website test is operating in the scene. |
| Issue | No contradiction between issue tracking and a separate testing board. The fictional successful retest is not measured app proof. |
| Recommendation | Keep the duplicate-note thread, handoff and human retest. Do not invent automatic Forgejo-to-Planka sync or deployment. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/20-mobile-more.jpg>) |

### 21 · Jean writes the family quiz

`dining-quiz` · **Keep**

**Current caption:** Jean writes the family quiz herself, one question per fact she keeps missing. Razzia hosts it on the Core, and everyone plays at the dining table.

| Current detail | Copy |
| --- | --- |
| Before | A family quiz meant waiting for someone else to write one. |
| After | Jean writes one question per fact she keeps missing, and Razzia runs the quiz for the family from the Core. |
| Steps | Type the questions for the topic → Start the quiz at the dining table → Check the answers together |
| Fact | Razzia runs a quiz night for a small group on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Jean writes the questions and invites the family; she is not merely a passive student. |
| App | Razzia’s small-group multiplayer quiz fits; manager password, saved questions and participant joining are setup prerequisites, not demonstrated here. |
| Scene | Both captures show the glass dining table and chairs; no quiz screen or score is displayed. |
| Issue | No editorial contradiction. The ancillary directory tie-breaker can be another question in the same family activity. |
| Recommendation | Keep Jean’s authorship and checking answers together. Do not say the caption controls start a real game. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/21-mobile-more.jpg>) |

### 22 · A run from the front door

`front-run` · **Keep**

**Current caption:** Sally's routes start at home. She saves her runs in Endurain on the Core and chooses whether to sync them elsewhere.

| Current detail | Copy |
| --- | --- |
| Before | Sally's runs went to Strava, route and all, from the front door onwards. |
| After | A GPX file uploads locally, and Endurain keeps the runs on the Core. Syncing with outside services is optional. |
| Steps | Finish the run at the front door → Upload the GPX file to Endurain → Leave syncing off |
| Fact | Endurain tracks runs, rides and gear and shows your fitness stats on your own server. |

| Check | Assessment |
| --- | --- |
| Character | Running is already an established interest for Sally. Starting in the day outline and saving a completed run here are compatible. |
| App | The catalog supports local GPX import and optional outside sync; no health outcome is promised. |
| Scene | The porch/front entrance appears in both sheets; there is no tracking device or route map. |
| Issue | No editorial contradiction. The privacy comparison concerns Sally’s chosen upload/sync path, not every Strava configuration. |
| Recommendation | Keep the finish/upload sequence and explicit option to leave outside syncing off. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/22-mobile-more.jpg>) |

### 23 · A parcel behind the hydrangea

`front-camera` · **Verify**

**Current caption:** John checks the porch footage in Frigate on the Core. The courier left a neighbour’s parcel behind the hydrangea. John walks it over.

| Current detail | Copy |
| --- | --- |
| Before | A missing parcel meant opening the Ring app and hunting for the clip. |
| After | Frigate records John's own camera to the Core and marks what it detects, so the clip is there to open. |
| Steps | Open the clip from the porch camera → Spot the parcel by the picket fence → Walk it across the lane |
| Fact | Frigate is a local video recorder with object detection for your IP cameras. The video stays on your Core. |

| Check | Assessment |
| --- | --- |
| Character | John reviewing footage and returning a neighbour’s parcel is a helpful everyday action. |
| App | Frigate is a local recorder for separately configured compatible IP cameras. Actual camera, stream, storage and recording setup remain unverified. |
| Scene | Full 23-desktop shows the hydrangea/picket-fence area that the caption names. No camera, recorded clip or parcel operation is shown. |
| Issue | The visible garden supports the location. The source explicitly assumes an off-scene camera; it is not proof that the Core includes one. |
| Recommendation | Keep human clip review and the cameras-not-included note. Refer to the family’s separately configured porch camera, and verify it before claiming a demonstrated recording; do not imply parcel recognition or prevention. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/23-mobile-more.jpg>) |

### 24 · Steve logs the oil check

`front-car` · **Keep**

**Current caption:** Steve checks the car's oil on the gravel drive, with John beside him, and logs it. LubeLogger keeps every service, fuel stop and reminder where John can read them too.

| Current detail | Copy |
| --- | --- |
| Before | The car's service dates and fuel stops lived in Drivvo, on one phone. |
| After | LubeLogger keeps the car's service history, fuel log and reminders on the Core, where John and Steve both read them. |
| Steps | Check the oil with John → Add the check to the car's history → Read the next reminder |
| Fact | LubeLogger keeps a service history, fuel log and reminders for every vehicle. |

| Check | Assessment |
| --- | --- |
| Character | A supervised oil check fits Steve at 16 and John beside him; no driving or vehicle ownership needs to be inferred. |
| App | LubeLogger suits manual service/fuel/check records and shared access; no sensor or automatic vehicle integration is claimed. |
| Scene | Full 24-desktop shows the stylized car on the drive; the mobile sheet retains the car/drive context. |
| Issue | No editorial contradiction. The closed stylized vehicle does not demonstrate an oil measurement or a saved log. |
| Recommendation | Keep Steve’s check with John and manual record entry. Preserve family access as a configured example rather than assuming automatic sharing. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/24-mobile-more.jpg>) |

### 25 · Sally checks her day rate

`back-tracker` · **Keep**

**Current caption:** On the patio, Sally checks the quarter’s figures in Grist. She can copy the whole file, including her Python formula for day rates.

| Current detail | Copy |
| --- | --- |
| Before | Sally kept the tracker as a base in Airtable. |
| After | The tracker is a SQLite file on the Core, kept in Grist. It takes real Python formulas, and the file can be copied like any other. |
| Steps | Rebuild the tracker's tables in Grist → Write the day-rate formula in Python → Copy the file when the quarter closes |
| Fact | Grist is a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy. |

| Check | Assessment |
| --- | --- |
| Character | Quarterly figures/day rates fit Sally’s small practice. Using Python formulas need not make her a software engineer. |
| App | Grist’s formula and portable document capabilities fit a business tracker; this is not a pricing calculation performed by the tour. |
| Scene | Full 25-desktop shows a rear patio table and chairs. The captured view does not show a laptop, spreadsheet or the pool itself. |
| Issue | No stop-level contradiction: the popup says patio, while the day outline uses the wider poolside context established by the house. |
| Recommendation | Keep the patio review and portable-file benefit; use downloading/exporting the document in any more precise backup instruction rather than implying a live calculation or copied result here. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/25-mobile-more.jpg>) |

### 26 · Two studies behind the picket fence

`outro-street` · **Keep**

**Current caption:** John keeps his code and Sally keeps her client records on the same Companion Core downstairs.

| Check | Assessment |
| --- | --- |
| Character | Summarizes Sally’s and John’s work; the wider tour has already given both teenagers their own activities. |
| App | Shared hosting is the theme, without an all-app integration or savings claim. |
| Scene | Both sheets show an exterior/street view of Stone Gable House. |
| Issue | No editorial contradiction. “Downstairs” matches the hero’s ground-floor specification. |
| Recommendation | Keep the summary and existing closing invitation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/26-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/26-mobile.jpg>) |

## Closing review

**Current closing:** Your client records, code and family music can run on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Keep:** The street outro correctly places Sally’s records and John’s code on the downstairs Core; the closing also names family music and invites choosing apps. It makes no saving, integration, automatic backup or total-privacy promise. The final captured street view supports a house-level summary. Ending on the parents’ work is acceptable because the film already includes both teenagers.

**Recommendation:** Keep the store invitation and existing CTA. An optional future mention of shared family interests could broaden the final sentence, but no extra stop, piano activity or claim that every app is installed is needed.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Steve’s game on the TV

`brennan-hollin-scene-01-living-session` · 16.27 s · **Verify**

| Source stop | Current caption |
| --- | --- |
| living-session | Steve signs into Steam to play a game he owns. Steam Headless runs it on the Core downstairs. Steve plays in the TV’s browser. |

**Issue:** Owned-game, local-session and TV-browser wording fits Steve; full 07-desktop shows a plain TV screen. Product support is documented, but this TV/Core/control configuration is unverified. The cut does not claim a frame rate or show gameplay.

**Recommendation:** Keep the hook, task-level GeForce Now chip and disclosure/end CTA. Retain the owned-account boundary and verify the device combination before advertising an actual session.

### 02 · Three years of school notes

`brennan-hollin-scene-02-kids-notes` · 15.07 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kids-notes | Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core. |

**Issue:** Jean’s three-year note folder is age-appropriate and matches the tour. The cut does not claim paid Sync, automatic Notion conversion or that the lounge displays a running vault.

**Recommendation:** Keep the note-library example, hook and mapped chip. Preserve the container/browser-session distinction in expanded detail; no recital scene is needed.

### 03 · Three follow-ups after a client call

`brennan-hollin-scene-03-office-follow` · 15.87 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| office-follow | Juniper drafts three follow-ups from Sally’s list in Twenty. Sally reads each one before keeping it in the client’s record on the Core. |

**Issue:** The exact part repeats the personal agent name and claims drafted entries in Twenty. Sally’s review is good, but preparation versus saving remains ambiguous. The attribution end line names real products, which should remain.

**Recommendation:** Replace the personal helper name with the agent and clarify proposed entries, human check, then saving. Keep Twenty/Salesforce as the task comparison and retain the current scripted-scene disclosure and CTA.

### 04 · Where John keeps his code

`brennan-hollin-scene-04-study-code` · 17.07 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| study-code | John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core. |

**Issue:** John’s browser editor and server-side files fit his job; the part matches the tour. The observed monitor is generic Companion content. Neither the part nor chip promises automatic backup or AI parity.

**Recommendation:** Keep the hook, mapped VS Code comparison and end card. Do not present the scene as a recording of Code Server or make a stronger data-loss guarantee.

### 05 · Steve builds the porch in blocks

`brennan-hollin-scene-05-living-blocks` · 17.47 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| living-blocks | Steve's model of the wisteria porch sat in a MagicaVoxel file on one PC. Now he builds it block by block in Blockbench, in a browser tab. |

**Issue:** Steve rebuilding the familiar porch in Blockbench fits his creative hobby. This is a digital model, separate from the rendered porch, and the part does not promise automatic file conversion.

**Recommendation:** Keep the hook, caption and task-specific MagicaVoxel chip; retain the scripted-scene end disclosure. No house-prop editing should be implied.

### 06 · A third draft for the fair

`brennan-hollin-scene-06-lounge-poster` · 15.07 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| lounge-poster | In the glass lounge, Jean opens her school fair poster in Penpot. She saves the third draft on the family Core. |

**Issue:** A school-fair poster in the glass lounge is a plausible independent Jean example. It is not a contradictory recital date or a reason to import a piano.

**Recommendation:** Keep the fair, third draft and Penpot/Figma task mapping. Add musical continuity in her profile only; preserve this cut’s end card.

### 07 · John's college band plays at lunch

`brennan-hollin-scene-07-kitchen-demo` · 16.67 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kitchen-demo | Steve finds his dad's old demo disc. He streams a copy from the Core through mStream in the kitchen. John hears it from the study. |

**Issue:** The old band demo gives Steve and John a warm shared story. The full source supplies the ripping step; the kitchen imagery does not prove playback. The mapped comparison is personal music listening.

**Recommendation:** Keep the hook and end card; optionally call it a ripped copy. Do not imply an included Apple Music catalog or an actual audible family recording.

### 08 · One proposal at either desk

`brennan-hollin-scene-08-office-desks` · 15.47 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| office-desks | Sally used to email herself the latest proposal. Now she opens the same file on the Core in LibreOffice from either desk. |

**Issue:** Sally’s same-file proposal is suited to consultancy work. The two captured surfaces provide context, with no visible office application. The cut does not claim simultaneous editing or automatic backup.

**Recommendation:** Keep the proposal task and Microsoft Office mapping; retain the scripted example/end CTA. Do not call the surface itself an operating app demo.

### 09 · Sally’s checklist for new clients

`brennan-hollin-scene-09-office-intake` · 15.07 s · **Verify**

| Source stop | Current caption |
| --- | --- |
| office-intake | Sally turns her new-client checklist into an n8n workflow on the Core. She starts it herself each time a client joins. |

**Issue:** The exact part says Sally starts an n8n workflow herself and does not repeat the inherited all-data-local fact. The configured checklist steps/destinations and results are still unverified.

**Recommendation:** Keep the accurate manual-start caption, Zapier task chip and end disclosure. Qualify the source fact separately and treat the workflow as a configured example pending evidence.

### 10 · Sally nearly misses a domain renewal

`brennan-hollin-scene-10-office-renewals` · 17.47 s · **Verify**

| Source stop | Current caption |
| --- | --- |
| office-renewals | A domain renewal nearly slips past Sally, so she lists every tool her practice still pays for. Wallos holds the list and reminds her before each renewal. |

**Issue:** A domain renewal suits Sally’s practice and Wallos. This cut’s words do not claim savings, bank discovery or cancellation. Notification delivery/settings are unverified; the short part omits the tour’s logo-fetch note without asserting zero external traffic.

**Recommendation:** Retain the renewal-list hook and Rocket Money task mapping. Say she sets reminders, or checks upcoming dates, until notification setup is evidenced. Keep the disclosure and download CTA.

## Character ads

### Sally · brennan-hollin-sally

**Current hook:** Three follow-ups after a client call

**Current captions:** Juniper drafts three follow-ups from Sally’s list in Twenty. Sally reads each one before keeping it in the client’s record on the Core.

**Revise:** The single office-follow caption duplicates the named-helper and review/save ambiguity. Twenty’s CRM task fits Sally, but the vanity scene is not a demonstration of record creation.

**Recommendation:** Apply the same generic-agent and proposed-entry/review/save wording as the tour and derived cut 03. Keep the existing app/service mapping, disclosures, human approval and CTA.

### John · brennan-hollin-john

**Current hook:** Where John keeps his code

**Current captions:** John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core.

**Keep:** The single study-code ad is a suitable software-work vignette. Its project-loss history motivates moving the workspace; it does not promise a tested backup. The rendered monitor is generic.

**Recommendation:** Keep the caption and Code Server/VS Code task chip. Preserve listing-versus-family-screen provenance and avoid stronger durability claims.

### Steve · brennan-hollin-steve

**Current hook:** Steve’s game on the TV

**Current captions:** Steve signs into Steam to play a game he owns. Steam Headless runs it on the Core downstairs. Steve plays in the TV’s browser.

**Verify:** The ad matches the owned-game story and includes Steam sign-in, but neither the plain TV prop nor the ready label proves a working game on that device.

**Recommendation:** Keep the editorial concept and existing comparison/disclosures. Verify TV browser, controls and Core/game compatibility before treating it as an actual demonstrated session.

### Jean · brennan-hollin-jean

**Current hook:** Three years of school notes

**Current captions:** Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core.

**Keep:** The single notes ad fits Jean’s school work and does not conflict with piano teaching/performing. The scene is a lounge, not a vault recording.

**Recommendation:** Keep the notes hook/caption and task-specific Notion comparison. Add canonical musical interests to the profile without forcing them into this standalone ad.

## Short-film selection

**Revise:** The selected eight beats are ftue-plug-in, ftue-join, ftue-hello, living-session, kids-notes, office-follow, study-code and outro-street. They introduce all four people and a coherent shared-Core theme. The greeting and client segment inherit the named-agent/review-boundary findings. The bake reports estimated timing, null voiceSha and an 86.286-second selection; runtime audio is empty. This is a script/selection review, not a claim that an updated voiced master exists.

**Recommendation:** Keep the selected beats and order. Use the same generic-agent greeting and approval-before-saving wording as the tour. Keep the game and notes as separate family examples and preserve the account/setup boundaries. Refresh affected captions in a later copy update; leave audio/render verification to a separate authorized pass. Do not treat static screens as footage of the named apps.

| Selected stop | Current caption |
| --- | --- |
| ftue-plug-in | John plugs it in, and Steve presses the button. The Core wakes and opens a Wi-Fi network of its own. |
| ftue-join | Sally joins the network the Core opened from her phone's Wi-Fi settings. Next she chooses the home network. |
| ftue-hello | Sally greets Juniper, the agent the family named. The answer comes from the Core in the Study downstairs. |
| living-session | Steve signs into Steam to play a game he owns. Steam Headless runs it on the Core downstairs. Steve plays in the TV’s browser. |
| kids-notes | Jean’s school notes used to live in Notion. She opens them in Obsidian. Three years in one folder on the Core. |
| office-follow | Juniper drafts three follow-ups from Sally’s list in Twenty. Sally reads each one before keeping it in the client’s record on the Core. |
| study-code | John lost a project when his laptop died. Now he uses Code Server to open VS Code in a browser, with his files on the Core. |
| outro-street | John keeps his code and Sally keeps her client records on the same Companion Core downstairs. |

## Recommended next update

- Remove source agent names/personality fields and all related prose, instructions and greeting text; propagate the same approved words to Sally’s ad, derived cut 03 and selected film segments (brennan-hollin-01).
- Align agent jobs, limits and scene details around proposed text, human review, then saving; retain Sally’s decision and John’s title correction (brennan-hollin-03).
- Scope n8n’s capability/fact to locally running workflows; keep its current short caption free of blanket locality or unverified integration claims (brennan-hollin-04).
- Add Jean’s established teaching/performing interest at biography level, using Friday if the recital is mentioned. Preserve the independent school-fair, notes, art and quiz stories (brennan-hollin-02).
- Correct the upstairs workstation annotation to the captured shared vanity surface. Preserve apps, room/prop anchors, camera paths and interactions (brennan-hollin-05).
- Carry unresolved Steam TV/device, n8n workflow, Wallos notification and Frigate camera configuration questions as Verify. Use the existing copy as an illustrative scenario until stronger configuration evidence is supplied; do not run real apps to finish this audit.
- Recheck affected derived text and captions when a later copy update occurs. Keep all 26 stop rows, 10 derived-cut rows and four ad rows; no screenshot recapture, shared-file edit, build or render is requested by this report.

## Product evidence

- [n8n Privacy: self-hosting and telemetry](https://docs.n8n.io/privacy-and-security/privacy.md): Self-hosting is distinct from a guarantee that all data remains local. Telemetry is enabled by default; it does not collect workflow payloads or credentials. This does not establish this Core’s settings or the destinations of Sally’s unspecified workflow.

- [Steam Headless upstream README](https://github.com/Steam-Headless/docker-steam-headless): Browser streaming with audio and a noVNC desktop are supported. This validates the type of activity, not the installed Hub package, a particular TV browser, controller, GPU configuration or game. The repository catalog separately records the package’s GPU caveat.

- [LinuxServer Obsidian container documentation](https://docs.linuxserver.io/images/docker-obsidian/): The packaged desktop application can be streamed to a browser. The tour’s browser-session wording is plausible; it need not describe a native Obsidian web service. Persistent files, access configuration and this family’s migrated vault were not tested.

- [Wallos upstream features and installation](https://github.com/ellite/Wallos): Recurring-payment tracking and configurable notification methods support Sally’s renewal task. Logo search can contact outside services. This does not prove reminder delivery, bank discovery, automatic cancellation or any saving for this family.

- [Mazanoke upstream README](https://github.com/civilblur/mazanoke): Image resizing and compression happen on the device in the browser, fitting a school file-size limit. The processing claim does not mean Jean’s later submission to the school portal is local or that an output was automatically saved to the Core.

- [Razzia upstream README](https://github.com/Ralex91/Razzia): A self-hosted multiplayer quiz for small events supports the family quiz. Hosting uses a manager interface/password and participants join the game. No configured manager account, prepared quiz or running family session was verified here.

- [Grist upstream README: formulas and document format](https://github.com/gristlabs/grist-core): Python formulas and a portable SQLite-based document format support Sally’s tracker. This establishes the product capabilities, not the existence, correctness or backup of her fictional quarterly file.

## Limits

- Only this audit JSON was written. No family/app/house/scene source, shared evidence file, screenshot, generator or build output was changed. No real app was installed or operated; there are no blockers to completing this review.
- Visual evidence inspected: both complete brennan-hollin desktop/mobile contact sheets, covering 26 stops each; full 07-desktop, 14-desktop, 17-mobile, 18-desktop, 25-desktop, 23-desktop and 24-desktop frames; and full 10-desktop-more, 14-desktop-more and 15-desktop-more frames. Other More states were indexed, not individually visually inspected. The image paths are under /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/brennan-hollin/ and the sheets under /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/.
- The supplied frames.json contains 52 base-frame records at 1280×720 desktop and 390×844 mobile, reports zero horizontal overflow and zero measured target overlap, and indexes 40 More-expansion images. All demoPins values are zero. These measurements support the supplied capture pass, not every viewport or an independent geometry certification. No automation Keep status was used to decide editorial verdicts.
- All new-home controls here navigate captions or expand available details; they do not operate apps or change 3D props. A blank TV, a generic Companion monitor, bare work surfaces, a stylized car and a patio are context. They do not prove game streaming, CRM writes, issue creation, file processing, oil measurement, recorded footage or financial calculations.
- The 10 video rows below are the exact current variants supplied in /tmp/ci-family-audit-batch-02-scenes.json under houses["brennan-hollin"]. Each has one part matching its source popup body, its own hook/chips/end card, and estimated duration between 15.067 and 17.467 seconds. They are not asserted to be existing 18-second UnCloud masters. The separate film selection is 86.286 seconds.
- All four ads were reviewed from content/story/ads.json under families["brennan-hollin"]. Their ready status and estimated bake do not establish current rendered media or app functionality. No MP4, voiceover or audiovisual synchronization was reviewed.
- Source dialogue uses person IDs as agent-owner references; popup.ts labels the quoted line Agent. This is not evidence that Sally or John speaks the helper’s answer. Source capability, steps and fact fields were audited even where More currently renders only Before/Now. The inherited n8n fact is distinguished from the actual short-cut narration.
- Targeted primary documentation verifies the cited capabilities and limits, not every application independently. Installed versions, persistence, authentication, local/cloud model choices, telemetry settings, TV/controller/GPU support, cameras, workflow credentials, notifications and user permissions remain unverified. The catalog’s QA flag and media inventory are provenance metadata, not test results from this audit.
- Relevant ancillary app-story examples were read via dist/story/directory.json and their scene TSV sources: Razzia plus separate ACE-Step, EtherCalc, Meetable, Passky Client, Jellyseerr, Companion Spellbook, Telegrapho and Zeronote vignettes. They are additional optional examples, not the tour’s app operations or a required continuous biography. The Razzia tie-breaker can coexist with Jean’s authored quiz; generic team wording does not justify inventing cultural or professional history.
- The catalog/media review distinguished listing imagery from family footage: Code Server has a listing screenshot; Forgejo, LibreOffice, Mazanoke and Grist have QA screenshot provenance. Several other apps, including Twenty, n8n, Obsidian and Steam Headless, have logos without shots in app-media.json. None of these assets proves a family workflow ran.
- The house JSON/plan and bake were read without regeneration. The source contains toddler/nursery furniture, but the reviewed work scenes do not establish a teen sleeping there; no age/bedroom contradiction is inferred. The downstairs hero desk/curved monitor is explicitly specified and visibly present. There is no basis to transplant Winthrop’s piano or performance scene into Stone Gable House.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-hollin-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/brennan-hollin-mobile.jpg>)
