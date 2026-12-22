> Historical audit: recommendations are implemented in the [current steyn script](../family-copy-update-batch-07-2026-12-18/steyn.md). Screenshots below are preserved from the pre-update packet; current Desktop files contain fresh captures.

# Steyn · Two-Bedroom Flat · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 29 captions, every field of all 23 authored detail records, three cast/profile records, two agent jobs/limits, dialogue, home description, eight day entries, six author notes and closing; all ten exact derived scene scripts, three character ads and the eight-beat film selection. Lindiwe's campaign work, Matthias's features and six-year-old Tamsin's painting/story activities fit their stated roles. Both main contact sheets and selected main/expanded frames were inspected. Main corrections remove digital personas, scope agent setup, distinguish browser-held data and outputs from Core storage, clarify a Memos storage phrase, bound hidden DNS claims, fix the closing CTA invitation and update an obsolete source count. More displays Before/Now only; steps/fact were audited as authored source, not falsely described as rendered text.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Two-Bedroom Flat |
| Family / source variant | Steyn · steyn |
| Estimated construction comparison | $150,000; approximately 84 m² / 901 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A rented walk-up flat, an easel and one Companion Core. |
| Current family introduction | Lindiwe plans a housing charity’s campaigns from the study alcove. Matthias writes features at the dining table, and Tamsin paints at her easel. The Core sits on a writing desk in the living room. |
| Source | [content/families/steyn.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json) |
| Camera lock | [content/families/steyn.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=two-bed-flat&family=steyn) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Lindiwe | 36 / parent | marketing lead at a housing charity | Lindiwe plans a housing charity’s campaigns from the study alcove. Her lists, drawings and trackers sit on the Core, and Rooibos fills in the rows she reads out. |
| Matthias | 38 / parent | feature writer | Matthias writes features at the dining table. His saved pages, tapes and drafts sit on the Core, and Caraway drafts the chase notes that he reads before they go. |
| Tamsin | 6 / child | primary school | Tamsin paints at her easel and listens to stories on the sofa. Her paintings and drawings sit on the Core, where the family can find them again. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The family has a coherent, affectionate thread: Tamsin paints, Lindiwe photographs the work, and the family revisits earlier pictures. Matthias helps schedule painting rather than delegating a child's choices to an agent.
- Matthias's saved council page, selected PDF pages, interview clip, feature draft and checked follow-up suit journalism. These are plausible separate tasks, not an asserted automatic pipeline between the apps.
- Lindiwe's poster proof, supporter-list draft and leaflet tracker fit a charity marketing lead. Penpot is used for a layout/export/proof check, without claiming specialized print-production or automated readability assessment.
- The LinkStack page is explicitly a home-Wi-Fi prototype. Both source and exact derived cut retain that reachability note; the story does not claim the poster's audience can already access a public page.
- Audiobookshelf uses a recording the family already owns. PairDrop uses the stated tablet/laptop on home Wi-Fi. Neither example requires an invented child account restriction, chat persona or protected-catalogue import.
- The manual photo-to-folder handoff for Foldergram is present. Papra's scan/drop steps, Jotty's manual paper/digital card updates and Companion Planning's parent-entered time block are also explicit.
- Listmonk holds the imported list and newsletter draft while the detail and existing note distinguish the mail provider. No measured delivery, paid-plan requirement or fabricated saving is promised.
- The flat's own l2 rooms, separate study desk and living-room Core desk, glass dining table, kitchen, easel, child desk and court bench match the source and captures. A one-floor household unit inside a three-story building is not a floor-count contradiction.

## Findings and recommendations

### steyn-01 · P1 · Both companion records, both adult bios, day outline, ftue-hello, dining-draft, alcove-tracker and their details

Personal agent names and personality arrays remain in profiles and recur in the day line, captions, self-naming dialogue, visible More after text and hidden detail steps. The setup detail even instructs the user to give the agent a name. Neutral rendered badges do not remove these identities.

**Recommendation:** Remove companion name/personality fields and all digital personal-name or naming-instruction prose. Use an operational agent reference or the actual software name. Retain human names, product names, IDs, runtime/voice/memory, supplied inputs and human checks/sends. Revise the bios, day line and every detail field as well as the caption; keep the same More controls and step count/structure where required.

**Evidence:** [content/families/steyn.json:66](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:66>); [content/families/steyn.json:95](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:95>); [content/families/steyn.json:108](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:108>); [content/families/steyn.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:120>); [content/families/steyn.json:133](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:133>); [content/families/steyn.json:334](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:334>); [content/families/steyn.json:339](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:339>); [content/families/steyn.json:343](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:343>); [content/families/steyn.json:717](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:717>); [content/families/steyn.json:729](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:729>); [content/families/steyn.json:731](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:731>); [content/families/steyn.json:1312](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1312>); [content/families/steyn.json:1324](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1324>); [content/families/steyn.json:1327](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1327>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:402](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:402>)

### steyn-02 · P2 · Agent jobs/limits; ftue-hello details; dining-draft detail.after; alcove-tracker caption/details

The Grist example assumes an authenticated browser with access to the selected document and an input route for the supplied counts. Reading a list aloud is not proof that the agent hears the room. The follow-up's More after text also positively attributes drafting to the Core's local model, although provider selection is unverified. The human checks are present and should be preserved, not treated as a failed workflow.

**Recommendation:** Describe Lindiwe supplying the leaflet list through the configured input and checking/correcting entered rows before using the tracker. Keep browser/document access and any voice-input route under Verify. Make local inference conditional on selecting a local backend, or omit the location claim; retain the chat-service disclosure and Matthias's manual correction/send. Do not invent direct Grist wiring, a new API or a nonexistent staged-save mechanism.

**Evidence:** [content/families/steyn.json:343](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:343>); [content/families/steyn.json:729](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:729>); [content/families/steyn.json:1312](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1312>); [content/families/steyn.json:1324](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1324>); [/home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/config.json:15>); [/home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15>); [/home/liam/devel/ci/CI-Marketplace/apps/grist/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/grist/config.json:15>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:2222](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:2222>)

### steyn-03 · P2 · alcove-plan popup.body and detail.after; any corresponding profile storage summary

The personal planning/timer task fits Super Productivity, but the visible More says it keeps the day's plan and timer on the Core. The packaged app stores task data in the client browser by default and has no configured server persistence in the inspected manifest. Serving the app from the Core is different from storing its plan there.

**Recommendation:** Keep Lindiwe typing the three campaign jobs and starting the first timer. State that she uses the Core-served app in her browser, with the plan held on that device unless an existing sync route is configured. Remove the unqualified Core-storage promise from More and any broad bio summary. Do not add a sync app/service or imply the planner failed; optional deployment settings remain Verify.

**Evidence:** [content/families/steyn.json:108](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:108>); [content/families/steyn.json:1127](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1127>); [content/families/steyn.json:1166](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1166>); [/home/liam/devel/ci/CI-Marketplace/apps/super-productivity/config.json:13](</home/liam/devel/ci/CI-Marketplace/apps/super-productivity/config.json:13>); [/home/liam/devel/ci/CI-Marketplace/apps/super-productivity/docker-compose.json:1](</home/liam/devel/ci/CI-Marketplace/apps/super-productivity/docker-compose.json:1>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:1949](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:1949>)

### steyn-04 · P2 · alcove-icon detail.after/steps; dining-tape detail.after

Mazanoke's caption correctly says resizing happens in the browser without an upload, but visible More says it saves copies beside the originals on the Core. That server-save handoff is not provided by the static browser package. AudioMass's caption also correctly says browser editing, while its More after places the browser tab on the Core. Neither should conflate serving the app with where the human's browser processes and downloads files.

**Recommendation:** Keep the resizing and interview-editing actions. In Mazanoke's after/steps, make Lindiwe download the small copies and deliberately save/copy them back to the existing Core folder if that destination is retained. For AudioMass, say the app is served by the Core and Matthias edits/exports in his browser. Do not invent automatic server writes or a new storage integration; leave actual file destinations unverified.

**Evidence:** [content/families/steyn.json:676](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:676>); [content/families/steyn.json:1264](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1264>); [content/families/steyn.json:1270](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1270>); [/home/liam/devel/ci/CI-Marketplace/apps/mazanoke/config.json:12](</home/liam/devel/ci/CI-Marketplace/apps/mazanoke/config.json:12>); [/home/liam/devel/ci/CI-Marketplace/apps/audiomass/config.json:17](</home/liam/devel/ci/CI-Marketplace/apps/audiomass/config.json:17>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:2131](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:2131>)

### steyn-05 · P3 · court-call detail.after

The phone-to-Core note and Markdown content are plausible. Saying the next steps are 'in a file she can search' may nevertheless suggest that Memos natively creates an individual Markdown file for each note. The inspected default is database-backed storage. This is an avoidable storage-description ambiguity, not proof that search or local persistence is broken.

**Recommendation:** Describe a searchable Markdown note stored in Memos on the Core. If an individual exported file is intended, name the human export step; otherwise avoid introducing one. Keep the court-bench phone capture and existing app/search actions, with actual access and saved content under Verify.

**Evidence:** [content/families/steyn.json:1375](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1375>); [/home/liam/devel/ci/CI-Marketplace/apps/memos/config.json:13](</home/liam/devel/ci/CI-Marketplace/apps/memos/config.json:13>); [/home/liam/devel/ci/CI-Marketplace/apps/memos/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/memos/docker-compose.json:9>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:2313](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:2313>)

### steyn-06 · P2 · living-dns capability and source detail.fact; comparison framing

The actual caption and visible More after already limit filtering to devices using the router's DNS settings. The capability and hidden fact still say every device on the network, dropping that condition. The previous NextDNS setup is a family-history example, not evidence that NextDNS cannot be configured at a router.

**Recommendation:** Carry the existing configured-DNS condition into the capability and fact. Keep the tablet/router action and allow-list step, describe the family's earlier setup locally, and avoid parental-control, safety or universal ad-blocking claims. Do not claim the current screenshot shows the hidden fact or proves effective DNS routing.

**Evidence:** [content/families/steyn.json:364](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:364>); [content/families/steyn.json:382](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:382>); [content/families/steyn.json:383](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:383>); [content/families/steyn.json:389](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:389>); [assets/story/popup.ts:305](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:305>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:493](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/frames.json:493>)

### steyn-07 · P2 · closing.body versus closing.cta

The closing invites viewers to browse the Companion Hub store and choose apps, but the existing button says See Companion Core and opens the hardware page. The family's lists, notes and gallery are a suitable benefit recap; the invitation is the mismatch.

**Recommendation:** Invite viewers to see how a Companion Core could fit their family and the activities just shown. Preserve the exact button label/URL, avoid broad storage/privacy or savings promises, and leave the engine to add its signoff.

**Evidence:** [content/families/steyn.json:1456](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1456>); [content/families/steyn.json:1457](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1457>); [content/families/steyn.json:1460](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1460>); [content/families/steyn.json:1461](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1461>)

### steyn-08 · P3 · Author note describing pairs and pair-less room beats

The note says nineteen of twenty-two room/outside beats are pairs and lists three pair-less beats. The actual 22 beats contain eighteen with comparisons and four without: dining-draft, kids-paint, kids-plan and alcove-icon. The later note itself calls Mazanoke pair-less, so this is a confirmed stale source annotation.

**Recommendation:** Correct the count/list or remove the obsolete selection-count prose. Preserve all actual apps and comparison metadata; do not add a comparison or replace an app to satisfy an old author note. Keep internal fleet selection commentary separate from claims about real product capabilities.

**Evidence:** [content/families/steyn.json:697](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:697>); [content/families/steyn.json:994](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:994>); [content/families/steyn.json:1090](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1090>); [content/families/steyn.json:1237](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1237>); [content/families/steyn.json:1464](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1464>); [content/families/steyn.json:1469](</home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json:1469>)

## Every stop: fixed scene and app details

The person column uses the authored member when present. For shared legacy beats, it lists only cast members named in the caption, marked “caption”; it does not change tour attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Tamsin counts the stairs | Setup / family context | Matthias / Tamsin (caption) | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the shared arrival and living-room destination. |
| 02 `ftue-unbox` | Matthias lifts out the Companion Core | Setup / family context | Matthias / Tamsin (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the named human participation and existing setup controls. |
| 03 `ftue-plug-in` | Plug in, then press the button | Setup / family context | Lindiwe / Tamsin (caption) | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the concise, warm setup and film selection. |
| 04 `ftue-join` | Joining the Core from Lindiwe’s phone | Setup / family context | Lindiwe (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the names, sequence and phone control structure. |
| 05 `ftue-pick` | Two agents, then two apps | [HomeHub](https://hub.ci.computer/store/homehub), [Linkwarden](https://hub.ci.computer/store/linkwarden) | Lindiwe (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the selections and disclosure; do not anonymize warm collective setup. |
| 06 `ftue-hello` | Lindiwe names her agent Rooibos | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Lindiwe | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; More expands text | Revise | Use an unnamed operational introduction and task/review step; retain the human approval and existing More interaction, with setup under Verify. |
| 07 `living-dns` | Ad filtering for Tamsin’s tablet | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Tamsin (caption) | block ads, trackers and bad domains for every device on your network at the DNS level | Living room and the Core; close view of core | core; More expands text | Revise | Carry the configured-client condition across those fields; keep the router/tablet/allow-list steps and task-local old-setup comparison. |
| 08 `living-story` | Tamsin’s story waits where she stopped | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Tamsin | listen to your audiobooks and podcasts, and pick up where you left off | Living room and the Core; close view of chesterfield sofa | chesterfield sofa; More expands text | Keep | Keep the own-file listening example, steps and comparison scope. |
| 09 `living-note` | A password that is read once | [Cryptgeon](https://hub.ci.computer/store/cryptgeon) | Matthias | send a note or file as a one-time link that destroys itself after it is read | Living room and the Core; medium view of room | room; More expands text | Keep | Keep the one-time-note example without expanding it into a no-copy or total-privacy guarantee; actual settings remain untested. |
| 10 `living-page` | The poster’s page, tested at home | [LinkStack](https://hub.ci.computer/store/linkstack) | Lindiwe | a link page for your business or yourself, like Linktree | Living room and the Core; medium view of chesterfield sofa | chesterfield sofa; More expands text | Keep | Keep the test and exact reachability disclosure. Do not invent publication, remote access or a new integration. |
| 11 `dining-clip` | The council reworded its minutes | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Matthias | save web pages with a screenshot and PDF so they survive link rot | Matthias at the table; close view of glass dining table | glass dining table; More expands text | Keep | Keep the specific saved-page story; keep comparisons about his prior workflow rather than blanket competitor limitations. |
| 12 `dining-pages` | Six pages out of eighty | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Matthias | merge, split, compress and convert PDFs on your own Core | Matthias at the table; close view of glass dining table | glass dining table; More expands text | Keep | Keep selecting/saving a new file, without inventing an integration, savings or Smallpdf feature limitation. |
| 13 `dining-tape` | A clip for the feature | [AudioMass](https://hub.ci.computer/store/audiomass) | Matthias | edit audio in a browser tab: cut, fade, normalise and export | Matthias at the table; medium view of glass dining table | glass dining table; More expands text | Revise | Clarify the serving/processing distinction in More while preserving copy/edit/export/check actions and the original recording. |
| 14 `dining-draft` | Following up with the records office | [Hermes](https://hub.ci.computer/store/ci-hermes) | Matthias | an agent that talks to you through the messaging platform you pick, running on your Core | Matthias at the table; medium view of glass dining table | glass dining table; More expands text | Revise | Remove the identity throughout, scope model configuration in concise notes/detail, and retain supplied text and human correction/send. |
| 15 `dining-write` | The draft stays in one file | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Matthias | the LibreOffice suite in your browser, with your files on your Core | Matthias at the table; close view of glass dining table | glass dining table; More expands text | Keep | Keep manual writing/export and Matthias's ordinary email handoff; do not make the suite send automatically. |
| 16 `kitchen-board` | What’s for dinner this week? | [HomeHub](https://hub.ci.computer/store/homehub) | Shared / unassigned | a shared household hub for notes, shopping, chores and expenses, with a recipe book | The kitchen; medium view of range | range; More expands text | Keep | Keep the shared planning example and existing Cozi mapping without adding scheduling automation. |
| 17 `kitchen-pitch` | From pitch to finished story | [Jotty](https://hub.ci.computer/store/jotty) | Matthias | lightweight checklists and notes with Kanban boards and sharing | The kitchen; close view of counter run | counter run; More expands text | Keep | Keep the paired manual updates and task-specific Trello comparison. |
| 18 `kitchen-poster` | Can people read the poster? | [Penpot](https://hub.ci.computer/store/penpot) | Lindiwe | design and prototype in a web-based design tool you host | The kitchen; close view of sink run | sink run; More expands text | Keep | Keep the proof-reading task and existing Figma mapping; no new design app or demo is needed. |
| 19 `kitchen-papers` | The tenancy papers have one home | [Papra](https://hub.ci.computer/store/papra) | Shared / unassigned | archive the receipts, warranties and contracts you rarely look at, until you need them | The kitchen; medium view of counter run | counter run; More expands text | Keep | Keep the three-document archive and manual import steps without adding services. |
| 20 `kids-paint` | Tamsin’s paintings become a gallery | [Foldergram](https://hub.ci.computer/store/foldergram) | Tamsin | turn a folder of photos and videos into a feed with albums and a timeline | Tamsin’s room; close view of easel | easel; More expands text | Keep | Keep the photo/folder/gallery sequence; if specifying the destination, use the existing configured gallery folder without promising instant indexing. |
| 21 `kids-send` | Tamsin shares her drawing | [PairDrop](https://hub.ci.computer/store/pairdrop) | Tamsin | send files between phones and laptops on the same Wi-Fi | Tamsin’s room; close view of kids desk | kids desk; More expands text | Keep | Keep the three-step local-device transfer without inventing an age restriction or new prop. |
| 22 `kids-plan` | Thursday is painting day | [Companion Planning](https://hub.ci.computer/store/ci-planning) | Tamsin | plan tasks and time blocks in one local file on your Core | Tamsin’s room; medium view of easel | easel; More expands text | Keep | Keep the shared choice and manual tick-off, preserving the no-comparison chip contract. |
| 23 `alcove-plan` | Monday’s three jobs, in order | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Lindiwe | plan your day, track time and run a timer | Lindiwe in the study alcove; close view of writing desk | writing desk; More expands text | Revise | Keep the active typing/timer sequence while distinguishing the Core-served app from the browser-held plan, leaving any existing sync route under Verify. |
| 24 `alcove-list` | The supporter list comes home | [Listmonk](https://hub.ci.computer/store/listmonk) | Lindiwe | write and send newsletters to your own mailing list | Lindiwe in the study alcove; medium view of writing desk | writing desk; More expands text | Keep | Keep the draft-focused story and retain or precisely scope the SMTP disclosure, without inventing a paid requirement or a sent result. |
| 25 `alcove-icon` | Photos sized for the leaflet | [Mazanoke](https://hub.ci.computer/store/mazanoke) | Lindiwe | resize and compress images in the browser | Lindiwe in the study alcove; medium view of writing desk | writing desk; More expands text | Revise | Make Lindiwe download the resized copies and deliberately save them back if retaining that destination; fix the stale count without adding apps/comparisons. |
| 26 `alcove-tracker` | Where did the leaflets go? | [Grist](https://hub.ci.computer/store/grist) | Lindiwe | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Lindiwe in the study alcove; close view of bookshelf | bookshelf; More expands text | Revise | Use an unnamed agent receiving the supplied list, retain Lindiwe's row checks/corrections and bound access/input setup without inventing a staged-save feature. |
| 27 `court-call` | Next steps, jotted outdoors | [Memos](https://hub.ci.computer/store/memos) | Lindiwe | capture quick notes and journal entries in Markdown | The back court; medium view of bench | bench; More expands text | Revise | Say the searchable note is in Memos on the Core; leave export and actual network/content verification explicit only if needed. |
| 28 `court-read` | Sunday’s long reads wait outside | [Readeck](https://hub.ci.computer/store/readeck) | Matthias | save articles to read later without a hosted bookmarking service | The back court; medium view of bench | bench; More expands text | Keep | Keep the article/bench story and Instapaper mapping without adding a new access service or automatic integration. |
| 29 `outro-street` | A gallery in the flat | Setup / family context | Tamsin (caption) | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the recap, existing film flag and exterior endpoint; align the closing under steyn-07. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Tamsin counts the stairs

`ftue-delivery` · **Keep**

**Current caption:** Matthias carries the parcel from the lobby up to the flat. Tamsin counts every step aloud until they reach the living room.

| Check | Assessment |
| --- | --- |
| Character | Matthias carries the parcel while six-year-old Tamsin counts steps, a warm child/adult setup action. |
| App | Hardware arrival makes no software-operation claim. |
| Scene | Frame 01 shows the building entrance/stair-lobby context; the occupied flat is one level above ground. Narrated people and every stair tread need not be shown. |
| Issue | No material contradiction or attribution problem under the First run phase header. |
| Recommendation | Keep the shared arrival and living-room destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/01-mobile.jpg>) |

### 02 · Matthias lifts out the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Matthias sets the Companion Core on the writing desk. Tamsin lays the power cable, the quick-start guide and the recovery USB drive out on the rug.

| Check | Assessment |
| --- | --- |
| Character | Matthias handles the Core and Tamsin lays out the light accessories, fitting their roles and age. |
| App | The packaging list does not establish configured apps. |
| Scene | Frame 02 shows the Core on the separate living-room writing desk, consistent with the hero plan. |
| Issue | No false new desk or requirement to animate unpacking. |
| Recommendation | Keep the named human participation and existing setup controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/02-mobile.jpg>) |

### 03 · Plug in, then press the button

`ftue-plug-in` · **Keep**

**Current caption:** Lindiwe plugs the Core in, and Tamsin presses the button. It wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Lindiwe plugs in the cable while Tamsin presses the button with her present. |
| App | Initial network setup is separate from later app/provider configuration. |
| Scene | Frame 03 closely shows the Core on the living-room desk; the still is not a button/network demonstration. |
| Issue | The generic phase label validly accompanies family participants. |
| Recommendation | Keep the concise, warm setup and film selection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/03-mobile.jpg>) |

### 04 · Joining the Core from Lindiwe’s phone

`ftue-join` · **Keep**

**Current caption:** Lindiwe joins the Core’s own network from her phone’s Wi-Fi settings. Then she picks the flat’s home network.

| Check | Assessment |
| --- | --- |
| Character | Lindiwe performs the adult phone step. |
| App | The caption and existing phone rows agree about joining the Core and selecting home Wi-Fi. |
| Scene | Frame 04 shows the Core; the phone checklist is illustrative UI, not actual network settings. |
| Issue | No editorial contradiction; onboarding was not tested. |
| Recommendation | Keep the names, sequence and phone control structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/04-mobile.jpg>) |

### 05 · Two agents, then two apps

`ftue-pick` · **Keep**

**Current caption:** Lindiwe browses the Companion Hub store from the writing desk and picks OpenClaw and Hermes. The family adds HomeHub and Linkwarden, then walks away.

| Check | Assessment |
| --- | --- |
| Character | Lindiwe chooses the work agents and the family chooses useful shared tools. |
| App | OpenClaw/Hermes, HomeHub and Linkwarden match later work; the installation-internet note exists. |
| Scene | Frame 05 remains at the Core desk with a caption store list. |
| Issue | Selection does not prove configured accounts or models, but the body does not claim those results. |
| Recommendation | Keep the selections and disclosure; do not anonymize warm collective setup. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/05-mobile.jpg>) |

### 06 · Lindiwe names her agent Rooibos

`ftue-hello` · **Revise**

**Current caption:** At the writing desk, Lindiwe names her agent Rooibos and sends a first message. Rooibos replies from the Core.

**Agent dialogue (current source):** Hello, Lindiwe. Rooibos here. What first?

| Current detail | Copy |
| --- | --- |
| Before | Lindiwe kept the charity’s campaign chores in her head and typed each one into a tracker herself. |
| After | Rooibos runs in its own sandbox on the Core. Lindiwe names a chore, and Rooibos prepares it for her to approve. |
| Steps | Pick OpenClaw in the Companion Hub store → Give the agent a name → Say hello and name the first chore |
| Fact | OpenClaw is an agent with its own browser, running in its own sandbox on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Lindiwe preparing campaign chores and approving help fits her role. |
| App | Sandboxed OpenClaw can assist through configured tools; document/browser access is not demonstrated. |
| Scene | Main/expanded frame 06 shows the Core desk and actual named-agent More after text. |
| Issue | Title, body, dialogue, detail.after and a hidden step name or instruct naming the agent. All before/after/steps/fact fields were reviewed. |
| Recommendation | Use an unnamed operational introduction and task/review step; retain the human approval and existing More interaction, with setup under Verify. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/06-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/06-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/06-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/06-mobile-more.jpg>) |

### 07 · Ad filtering for Tamsin’s tablet

`living-dns` · **Revise**

**Current caption:** The router uses Pi-hole on the Core for DNS. It filters requests to ad domains from Tamsin’s tablet and other devices using that setting.

| Current detail | Copy |
| --- | --- |
| Before | Name lookups went to NextDNS, set up one device at a time, so the tablet was often missed. |
| After | The router sends DNS requests to Pi-hole on the Core. The filter covers Tamsin’s tablet when it uses the router’s DNS settings. |
| Steps | Point the router at Pi-hole → Open a page on the tablet → Add a wrongly blocked site to the allow list |
| Fact | Pi-hole blocks ads, trackers and bad domains for every device on your network at the DNS level. |

| Check | Assessment |
| --- | --- |
| Character | Filtering the family tablet's configured DNS traffic is a sensible household task, without portraying the child as network administrator. |
| App | The caption and detail.after correctly condition filtering on DNS settings; capability/fact overgeneralize. |
| Scene | Frame 07 establishes the Core desk, not live DNS filtering or a tablet page test. |
| Issue | The problematic universal wording is in capability/hidden fact, not the inspected bounded caption or More after. |
| Recommendation | Carry the configured-client condition across those fields; keep the router/tablet/allow-list steps and task-local old-setup comparison. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/07-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/07-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/07-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/07-mobile-more.jpg>) |

### 08 · Tamsin’s story waits where she stopped

`living-story` · **Keep**

**Current caption:** Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place.

| Current detail | Copy |
| --- | --- |
| Before | Tamsin’s stories played in the Audible app, and her place in each one was kept there. |
| After | Audiobookshelf holds the story files the family already has on the Core and remembers where each listener stopped. |
| Steps | Add the story files to the library → Press play on the tablet → Come back to the same place |
| Fact | Audiobookshelf lets you listen to your audiobooks and podcasts, and pick up where you left off on any device. |

| Check | Assessment |
| --- | --- |
| Character | An owned bedtime recording and saved place fit Tamsin at six, with family-provided files. |
| App | Audiobookshelf supports the library/resume action; all detail fields include adding files and tablet playback rather than Audible catalogue conversion. |
| Scene | Frame 08 shows the actual chesterfield sofa. Playback and the portable tablet are narrated offscreen. |
| Issue | No implied child payment account, DRM conversion or measured playback. Evening and after-school highlights need not be one continuous tour clock. |
| Recommendation | Keep the own-file listening example, steps and comparison scope. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/08-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/08-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/08-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/08-mobile-more.jpg>) |

### 09 · A password that is read once

`living-note` · **Keep**

**Current caption:** The landlord’s repairs site sends one temporary password, and Matthias passes it to Lindiwe. The Cryptgeon note on the Core disappears once she has read it.

| Current detail | Copy |
| --- | --- |
| Before | A temporary password used to travel in a text thread or a Privnote link. |
| After | Cryptgeon on the Core makes a one-time note. Once Lindiwe opens it, the note is gone. |
| Steps | Write the password into a new note → Send Lindiwe the one-time link → Open it once on the home Wi-Fi |
| Fact | Cryptgeon sends a note or file as a one-time link that destroys itself after it is read. |

| Check | Assessment |
| --- | --- |
| Character | Matthias passing a temporary repair-site password to Lindiwe is ordinary shared household administration. |
| App | A deliberately single-use Cryptgeon note fits the task; the steps explicitly open it on home Wi-Fi. |
| Scene | Frame 09 shows living-room context, not a live secret or note deletion. |
| Issue | Before/after/steps/fact concern the note's one-time retrieval, not deletion of the actual password, recipient copies or every trace. |
| Recommendation | Keep the one-time-note example without expanding it into a no-copy or total-privacy guarantee; actual settings remain untested. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/09-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/09-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/09-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/09-mobile-more.jpg>) |

### 10 · The poster’s page, tested at home

`living-page` · **Keep**

**Current caption:** The winter campaign poster needs one page that lists its links. Lindiwe builds it in LinkStack on the Core and tests it on her phone over the flat’s Wi-Fi.

| Current detail | Copy |
| --- | --- |
| Before | The poster’s links lived on a Linktree page that had to be edited online. |
| After | LinkStack builds the same page on the Core. Lindiwe tests each link from her phone on the home Wi-Fi. |
| Steps | Add the poster’s links one by one → Open the page on a phone → Fix any link that does not open |
| Fact | LinkStack is a link page for your business or yourself, like Linktree. |

| Check | Assessment |
| --- | --- |
| Character | Testing a campaign link page on her phone fits Lindiwe's marketing role. |
| App | LinkStack supports a link page; the caption, detail steps and note explicitly limit this to a home-network test. |
| Scene | Frame 10 establishes the living-room sofa area; the page is offscreen. |
| Issue | This is an intentional prototype/limit example, not a claim that poster readers can already reach a public page. |
| Recommendation | Keep the test and exact reachability disclosure. Do not invent publication, remote access or a new integration. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/10-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/10-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/10-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/10-mobile-more.jpg>) |

### 11 · The council reworded its minutes

`dining-clip` · **Keep**

**Current caption:** A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording.

| Current detail | Copy |
| --- | --- |
| Before | Matthias bookmarked pages in Raindrop.io, and the page itself stayed out on the web where it could change. |
| After | Linkwarden saves each page with a screenshot and a PDF on the Core, so he can reread it as it was. |
| Steps | Open the page before it changes → Save it in Linkwarden → Open the saved copy later |
| Fact | Linkwarden saves web pages with a screenshot and PDF so they survive link rot. |

| Check | Assessment |
| --- | --- |
| Character | Matthias preserving council wording fits a feature writer's source work. |
| App | Linkwarden supports saved screenshot/PDF copies; the earlier Raindrop bookmark habit need not claim that product has no archival features. |
| Scene | Frame 11 shows the real glass dining table and chairs, not the actual archived page. |
| Issue | The save-before-change sequence and all detail fields are coherent. Successful capture of this particular page was not independently tested. |
| Recommendation | Keep the specific saved-page story; keep comparisons about his prior workflow rather than blanket competitor limitations. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/11-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/11-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/11-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/11-mobile-more.jpg>) |

### 12 · Six pages out of eighty

`dining-pages` · **Keep**

**Current caption:** A long council report arrives as one PDF. Matthias splits out the six pages he needs in Stirling-PDF on the Core and leaves the rest.

| Current detail | Copy |
| --- | --- |
| Before | Pulling pages from a big PDF meant uploading the whole report to Smallpdf, including pages he had no need to send. |
| After | Stirling-PDF splits the report on the Core. Matthias saves just the pages he needs as their own file. |
| Steps | Open the report in Stirling-PDF → Pick the pages he needs → Save them as a new file |
| Fact | Stirling-PDF merges, splits, compresses and converts PDFs on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Selecting six report pages is a concrete journalist task. |
| App | Stirling-PDF supports page splitting on the Core. The detail's local-versus-upload comparison is specific to this file task. |
| Scene | Frame 12 remains at the dining table; no physical 80-page paper prop is required. |
| Issue | Caption and all detail fields avoid an automatic save destination or universal privacy claim. |
| Recommendation | Keep selecting/saving a new file, without inventing an integration, savings or Smallpdf feature limitation. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/12-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/12-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/12-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/12-mobile-more.jpg>) |

### 13 · A clip for the feature

`dining-tape` · **Revise**

**Current caption:** Matthias listens for the quote he needs. He opens a copy of the interview in AudioMass and cuts the clip in his browser.

| Current detail | Copy |
| --- | --- |
| Before | Matthias cut clips in TwistedWave, with the original recording and the clip kept in one project. |
| After | AudioMass opens in a browser tab on the Core. He cuts the clip from a copy and leaves the original recording alone. |
| Steps | Open a copy of the tape → Mark the quote and cut it → Export the clip and check it by ear |
| Fact | AudioMass edits audio in a browser tab: cut, fade, normalise and export. |

| Check | Assessment |
| --- | --- |
| Character | Working on a copy and checking the quote by ear fits Matthias's feature-writing purpose. |
| App | AudioMass supports browser cuts/exports, with no automatic Core output path. |
| Scene | Frame 13 shows the dining table. The recording and waveform are offscreen. |
| Issue | The caption, before, steps and fact are sound; detail.after alone describes a browser tab on the Core rather than the Core-served app in his browser. |
| Recommendation | Clarify the serving/processing distinction in More while preserving copy/edit/export/check actions and the original recording. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/13-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/13-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/13-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/13-mobile-more.jpg>) |

### 14 · Following up with the records office

`dining-draft` · **Revise**

**Current caption:** Matthias is waiting for a reply from the records office. Caraway drafts a follow-up from his notes. Matthias checks the date, corrects it and sends the message himself.

**Agent dialogue (current source):** Chase note drafted. Please check the dates first.

| Current detail | Copy |
| --- | --- |
| Before | A late reply meant finding the thread, rereading it and writing the chase from a blank page. |
| After | Matthias texts Caraway a few lines. Caraway drafts the chase on the Core’s local model, and Matthias reads it, fixes it and sends it himself. |
| Steps | Text Caraway three lines → Read the draft and fix the date → Send the note himself |
| Fact | Hermes is an agent that talks to you through the messaging platform you pick, running in its own sandbox on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Matthias supplies follow-up notes, checks/corrects the date and sends the result himself. |
| App | Hermes drafting fits, and its chat-service note exists. Local inference in More depends on the selected provider. |
| Scene | Expanded frame 14 visibly shows the named agent and local-model assertion beside the dining table. |
| Issue | Persona references occur in the caption, More after and hidden step; the local-model assertion is in More, not the exact scene-09 caption. |
| Recommendation | Remove the identity throughout, scope model configuration in concise notes/detail, and retain supplied text and human correction/send. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/14-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/14-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/14-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/14-mobile-more.jpg>) |

### 15 · The draft stays in one file

`dining-write` · **Keep**

**Current caption:** Matthias writes the feature in LibreOffice in his browser, with the file on the Core. The editor gets a PDF copy by email when it is ready.

| Current detail | Copy |
| --- | --- |
| Before | Drafts lived in Google Workspace documents, and every version stayed with the rented suite. |
| After | LibreOffice opens the draft in a browser tab, and the file stays on the Core. Matthias exports a PDF for his editor. |
| Steps | Open the draft from the Core → Write and revise in the browser → Export a PDF for the editor |
| Fact | LibreOffice is an office suite you open in your browser, with your files kept on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Drafting the feature and giving the editor a PDF fits Matthias's work. |
| App | The packaged browser desktop can open/save a Core-held LibreOffice document. All detail fields describe human revision/export, not a built-in email integration. |
| Scene | Frame 15 shows the dining table; a portable display is not required as a modeled prop. |
| Issue | The earlier Google Workspace habit is not a claim it cannot export files. No invented licence saving or legal guarantee. |
| Recommendation | Keep manual writing/export and Matthias's ordinary email handoff; do not make the suite send automatically. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/15-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/15-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/15-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/15-mobile-more.jpg>) |

### 16 · What’s for dinner this week?

`kitchen-board` · **Keep**

**Current caption:** At the stove, the family checks the week’s dinners in HomeHub. They keep the shopping list and a note of school dates there too.

| Current detail | Copy |
| --- | --- |
| Before | Dinners were on a note, the shopping sat in a Cozi list and the school dates hung on the fridge. |
| After | HomeHub keeps notes, shopping, chores and expenses in one household hub on the Core, with a recipe book. |
| Steps | Plan the week’s dinners in the recipe book → Add what is missing to the shopping list → Pin the school dates as a note |
| Fact | HomeHub is a shared household hub for notes, shopping, chores and expenses, with a recipe book and an expiry tracker. |

| Check | Assessment |
| --- | --- |
| Character | The family choosing dinners, groceries and school-date notes is warm collective household narration. |
| App | HomeHub notes, shopping and recipe book support this manually organized plan; no dedicated automated meal planner is promised. |
| Scene | Frame 16 shows the real range/counter. A collective room header is coherent with the actual family action. |
| Issue | Before/after/steps/fact are plausible manual uses; absent member attribution is not itself a schema or actor defect. |
| Recommendation | Keep the shared planning example and existing Cozi mapping without adding scheduling automation. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/16-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/16-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/16-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/16-mobile-more.jpg>) |

### 17 · From pitch to finished story

`kitchen-pitch` · **Keep**

**Current caption:** At the kitchen counter, Matthias moves a story from idea to filed on his Jotty board. The columns match his paper cards on the fridge.

| Current detail | Copy |
| --- | --- |
| Before | The pitch board lived in a Trello account, one more tab beside the paper cards on the fridge. |
| After | Jotty keeps the same columns as a Kanban board on the Core, so the fridge cards and the board agree. |
| Steps | Write each pitch on a card → Move the card across the fridge → Move it across the board too |
| Fact | Jotty has lightweight checklists and notes with Kanban boards and sharing. |

| Check | Assessment |
| --- | --- |
| Character | Moving a feature from idea to filed fits Matthias's workflow. |
| App | Jotty's Kanban board fits; the steps explicitly move physical and digital cards manually. |
| Scene | Frame 17 shows the kitchen counter/fridge area. Individual temporary paper cards need not appear in the static set. |
| Issue | The detail does not claim automatic fridge-to-board synchronization. The day line is a sensible shorter highlight. |
| Recommendation | Keep the paired manual updates and task-specific Trello comparison. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/17-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/17-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/17-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/17-mobile-more.jpg>) |

### 18 · Can people read the poster?

`kitchen-poster` · **Keep**

**Current caption:** Lindiwe designs the winter campaign poster in Penpot on the Core. She prints a proof and steps back across the kitchen to check the lettering.

| Current detail | Copy |
| --- | --- |
| Before | The poster layout lived in a Figma file, and each revision was another copy in the same place. |
| After | Penpot hosts the layout on the Core. Lindiwe revises it there and exports a proof when the type looks right. |
| Steps | Lay out the poster in Penpot → Export a proof and print it → Fix the type and export again |
| Fact | Penpot designs and prototypes in a web-based design tool you host. |

| Check | Assessment |
| --- | --- |
| Character | Lindiwe checking the printed lettering herself fits campaign design work. |
| App | Penpot's design/export functions suit a poster proof without claiming specialized CMYK/prepress tools or automatic legibility analysis. |
| Scene | Frame 18 shows the actual kitchen counter/sink area; a printed proof and printer can be offscreen. |
| Issue | All detail fields retain human design/export/print/revise actions. No visual-prop contradiction was found. |
| Recommendation | Keep the proof-reading task and existing Figma mapping; no new design app or demo is needed. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/18-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/18-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/18-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/18-mobile-more.jpg>) |

### 19 · The tenancy papers have one home

`kitchen-papers` · **Keep**

**Current caption:** The tenancy agreement, the boiler certificate and the deposit receipt used to live in three places. Now Papra archives all three on the Core.

| Current detail | Copy |
| --- | --- |
| Before | The tenancy papers sat in an email attachment, a Google Drive folder and a drawer. |
| After | Papra archives the tenancy agreement, the boiler certificate and the deposit receipt on the Core, ready when the landlord asks. |
| Steps | Scan or drop in each paper → Name each paper for what it is → Find all three in one place |
| Fact | Papra archives the receipts, warranties and contracts you rarely look at, until you need them. |

| Check | Assessment |
| --- | --- |
| Character | The tenancy, boiler certificate and deposit receipt are ordinary rented-home records. |
| App | Papra supports a document archive. The hidden steps explicitly scan/drop and name the papers, supplying the handoff. |
| Scene | Frame 19 establishes the kitchen; every paper need not be visibly stacked on the counter. |
| Issue | The collective caption is valid. No automatic scan, legal validation or live Google Drive sync is claimed. |
| Recommendation | Keep the three-document archive and manual import steps without adding services. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/19-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/19-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/19-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/19-mobile-more.jpg>) |

### 20 · Tamsin’s paintings become a gallery

`kids-paint` · **Keep**

**Current caption:** Lindiwe photographs each finished painting and drops the pictures in one folder. Foldergram turns the folder into a feed with albums and a timeline.

| Current detail | Copy |
| --- | --- |
| Before | Tamsin’s paintings piled up on the fridge door, then in a drawer, and the best ones were hard to find. |
| After | Foldergram turns the folder of photos into a feed on the Core, with albums and a timeline of her paintings. |
| Steps | Photograph each finished painting → Drop the pictures in the folder → Scroll back through the albums |
| Fact | Foldergram turns a folder of photos and videos into a feed with albums and a timeline. |

| Check | Assessment |
| --- | --- |
| Character | Tamsin paints and Lindiwe photographs/adds the results, a clear adult-assisted activity at six. |
| App | Foldergram supports an accessible media folder and gallery; the manual photo/folder steps are already present. |
| Scene | Main/expanded frame 20 shows the actual easel. The generic painted prop is not proof of an uploaded family gallery. |
| Issue | Before/after/steps/fact fit the supplied photos. Indexing and the configured folder are untested, not a product failure or omitted physical-to-digital action. |
| Recommendation | Keep the photo/folder/gallery sequence; if specifying the destination, use the existing configured gallery folder without promising instant indexing. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/20-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/20-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/20-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/20-mobile-more.jpg>) |

### 21 · Tamsin shares her drawing

`kids-send` · **Keep**

**Current caption:** At her desk, Tamsin picks Matthias’s laptop in PairDrop. She sends her drawing straight from her tablet over the home Wi-Fi.

| Current detail | Copy |
| --- | --- |
| Before | A drawing reached the laptop through AirDrop or a message, one picture at a time. |
| After | Tamsin uses PairDrop to send her drawing from the tablet to Matthias’s laptop over their home Wi-Fi. |
| Steps | Open PairDrop on the tablet and the laptop → Pick the laptop → Send the drawing |
| Fact | PairDrop sends files between phones and laptops on the same Wi-Fi. |

| Check | Assessment |
| --- | --- |
| Character | Tamsin selecting her father's receiving laptop is plausible simple file sharing, not an adult chat-agent workflow. |
| App | PairDrop supports compatible peer devices; the details explicitly open it on both devices and use home Wi-Fi. |
| Scene | Frame 21 shows the child desk in the correct room; tablet/laptop screens are narrated offscreen. |
| Issue | No new account, server file-storage or cloud-free universal routing claim is made. Actual browser/device compatibility remains untested. |
| Recommendation | Keep the three-step local-device transfer without inventing an age restriction or new prop. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/21-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/21-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/21-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/21-mobile-more.jpg>) |

### 22 · Thursday is painting day

`kids-plan` · **Keep**

**Current caption:** Tamsin picks Thursday for the next painting, and Matthias adds the block to Companion Planning on the Core. She ticks it off when the paint is dry.

| Current detail | Copy |
| --- | --- |
| Before | Painting days were promised out loud and forgotten by Thursday, with nothing written down. |
| After | Companion Planning keeps the block in one local file on the Core, beside the rest of the week. |
| Steps | Pick the day with Tamsin → Add the block to Companion Planning → Tick it off when the paint is dry |
| Fact | Companion Planning plans tasks and time blocks in one local file on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Tamsin chooses a painting day; Matthias adds the block, and completion follows drying. The child is not said to use AI scheduling. |
| App | Companion Planning's manual tasks/time blocks and persisted local SQLite file support the narrow detail claims. |
| Scene | Frame 22 returns to the real easel, with no calendar demonstration. |
| Issue | The planner's optional AI/calendar features are not claimed or needed; all detail fields stay with the human-entered block. |
| Recommendation | Keep the shared choice and manual tick-off, preserving the no-comparison chip contract. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/22-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/22-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/22-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/22-mobile-more.jpg>) |

### 23 · Monday’s three jobs, in order

`alcove-plan` · **Revise**

**Current caption:** Monday starts with three campaign jobs on a scrap of paper. Lindiwe types them into Super Productivity on the Core and starts the timer on the first.

| Current detail | Copy |
| --- | --- |
| Before | The day’s tasks lived in Asana, with the campaign jobs mixed in among everyone else’s. |
| After | Super Productivity keeps the day’s plan and its timer on the Core, one task for each campaign job. |
| Steps | Write the three jobs as tasks → Put them in the order of the day → Start the timer on the first |
| Fact | Super Productivity plans your day, tracks time and runs a Pomodoro timer. |

| Check | Assessment |
| --- | --- |
| Character | A personal three-job plan and first-task timer fit Lindiwe's campaign work; a team-level Asana replacement need not be implied. |
| App | Super Productivity fits the task but stores client-browser data by default. |
| Scene | 23-desktop.jpg shows the study desk/chair; both desktop and mobile More frames visibly repeat the Core-storage promise. |
| Issue | The caption's app-hosting shorthand becomes an explicit incorrect default storage assertion in detail.after. Other detail steps/fact describe valid planning functions. |
| Recommendation | Keep the active typing/timer sequence while distinguishing the Core-served app from the browser-held plan, leaving any existing sync route under Verify. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/23-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/23-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/23-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/23-mobile-more.jpg>) |

### 24 · The supporter list comes home

`alcove-list` · **Keep**

**Current caption:** Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter.

| Current detail | Copy |
| --- | --- |
| Before | The supporter list and its drafts lived in Mailchimp, and every newsletter was built there. |
| After | Listmonk keeps the list and the drafts on the Core. Lindiwe writes the newsletter there and picks the mail provider that sends it. |
| Steps | Import the supporter list → Write Thursday’s newsletter → Choose how it is sent |
| Fact | Listmonk writes and sends newsletters to your own mailing list. |

| Check | Assessment |
| --- | --- |
| Character | Importing supporters and drafting Thursday's newsletter fits a charity marketing lead. |
| App | Listmonk holds lists/drafts and needs a configured mail provider/server for sending. The caption promises no delivery, and the note is present. |
| Scene | Expanded frame 24 visibly shows Before/Now and the mail-provider caveat at the study desk. |
| Issue | All detail fields include import, writing and transport choice rather than automatic Mailchimp sync. Actual import, provider and delivery remain unverified. |
| Recommendation | Keep the draft-focused story and retain or precisely scope the SMTP disclosure, without inventing a paid requirement or a sent result. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/24-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/24-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/24-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/24-mobile-more.jpg>) |

### 25 · Photos sized for the leaflet

`alcove-icon` · **Revise**

**Current caption:** Lindiwe drops the drive’s photos into Mazanoke on the Core and picks a smaller size for the leaflet. The photos are resized in her browser tab, with no upload.

| Current detail | Copy |
| --- | --- |
| Before | Photos for the leaflet went through an online resizer, one picture at a time. |
| After | Mazanoke resizes a batch of photos in the browser tab and saves the small copies beside the originals on the Core. |
| Steps | Drop the photos into Mazanoke → Pick the size for the leaflet → Save the small copies beside the originals |
| Fact | Mazanoke resizes and compresses images in the browser, with no upload. |

| Check | Assessment |
| --- | --- |
| Character | Sizing campaign photos is a useful marketing production task. |
| App | Mazanoke does browser processing without image upload; automatic placement in a Core folder is a different operation. |
| Scene | 25-desktop.jpg shows the study desk, and its expanded frame visibly says the small copies are saved beside Core originals. |
| Issue | The caption's browser claim is sound; detail.after and its final save step omit the human download/copy-back. A hidden author note also omits this pair-less app from its count. |
| Recommendation | Make Lindiwe download the resized copies and deliberately save them back if retaining that destination; fix the stale count without adding apps/comparisons. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/25-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/25-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/25-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/25-mobile-more.jpg>) |

### 26 · Where did the leaflets go?

`alcove-tracker` · **Revise**

**Current caption:** By the bookshelf, Lindiwe reads out the week’s leaflet drops. Rooibos enters each one in Grist. She checks each row against her list.

**Agent dialogue (current source):** Tracker filled. Please read each row first.

| Current detail | Copy |
| --- | --- |
| Before | Each drop was typed into an Airtable base by hand, a row at a time, after the leaflets were counted. |
| After | Rooibos opens Grist in its browser and fills a row for each leaflet drop. Lindiwe checks the rows against her list. |
| Steps | Read out the week’s leaflet drops → Rooibos fills a row for each one → Read every row before it stands |
| Fact | Grist is a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy. |

| Check | Assessment |
| --- | --- |
| Character | Lindiwe supplies leaflet-drop counts and checks each row against her list, fitting campaign reporting. |
| App | Grist supports the table/SQLite document. OpenClaw still needs authenticated document access and a supported input route. |
| Scene | Expanded frame 26 shows the actual alcove bookshelf, desk and named-agent entry text. It is not a live row-entry operation. |
| Issue | Persona references span caption, More and hidden steps. Reading aloud is not proof of a configured listening/input session; review-before-use should remain clear. |
| Recommendation | Use an unnamed agent receiving the supplied list, retain Lindiwe's row checks/corrections and bound access/input setup without inventing a staged-save feature. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/26-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/26-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/26-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/26-mobile-more.jpg>) |

### 27 · Next steps, jotted outdoors

`court-call` · **Revise**

**Current caption:** After a call on the court bench, Lindiwe jots the next steps into Memos on her phone. The note is on the Core when she is at her desk.

| Current detail | Copy |
| --- | --- |
| Before | The next steps after a partner’s call were typed into a Google Keep note, lost among all the others. |
| After | Memos keeps the note as Markdown on the Core, so the next steps are in a file she can search. |
| Steps | Jot the next steps right after the call → Add the partner’s name as a tag → Search the notes before the next call |
| Fact | Memos captures quick notes and journal entries in Markdown. |

| Check | Assessment |
| --- | --- |
| Character | Jotting next steps after a campaign-partner call is a useful ordinary work action. |
| App | Memos supports a searchable Markdown-content note persisted by the server; an individual exported file is a separate choice. |
| Scene | The main/expanded frame 27 context is the actual walled court bench, not the shallow front balcony. |
| Issue | The visible More's 'file she can search' phrase can imply native per-note Markdown files. Caption, tag/search steps and fact are otherwise sound. |
| Recommendation | Say the searchable note is in Memos on the Core; leave export and actual network/content verification explicit only if needed. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/27-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/27-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/27-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/27-mobile-more.jpg>) |

### 28 · Sunday’s long reads wait outside

`court-read` · **Keep**

**Current caption:** Matthias keeps the week’s long reads for Sunday morning on the court bench. Readeck holds each saved article on the Core, ready on a phone in the sun.

| Current detail | Copy |
| --- | --- |
| Before | Matthias saved long reads to Instapaper through the week and opened them all at once on Sunday. |
| After | Readeck keeps the saved articles on the Core, and Matthias opens them on his phone out in the court. |
| Steps | Save an article through the week → Open Readeck on the phone on Sunday → Read it out on the bench |
| Fact | Readeck saves articles to read later without a hosted bookmarking service. |

| Check | Assessment |
| --- | --- |
| Character | Saving long reads for a Sunday break fits Matthias's writing interests and a separate weekend moment. |
| App | Readeck supports saved article content and later phone access. All detail fields stay with saved articles, not unrestricted access to every paywalled page. |
| Scene | Frame 28 uses the same real court bench from the other side, not an invented balcony seat. |
| Issue | The scenario is within the property; app reachability/phone coverage were not tested, but remote publication or away-from-home access is not claimed. |
| Recommendation | Keep the article/bench story and Instapaper mapping without adding a new access service or automatic integration. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/28-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/28-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/28-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/28-mobile-more.jpg>) |

### 29 · A gallery in the flat

`outro-street` · **Keep**

**Current caption:** The paint is still wet on Tamsin’s latest picture. The family can already look back through her earlier paintings on the Companion Core.

| Check | Assessment |
| --- | --- |
| Character | Looking back at earlier painting photos while a new painting dries is a warm family payoff. |
| App | The gallery recap follows the explicit earlier photo-to-folder action; it does not claim the still-wet painting is already uploaded. |
| Scene | Frame 29 shows the three-story block exterior, while the household occupies one floor. Mentioning the gallery indoors is a valid recap. |
| Issue | No physical-painting-inside-device or chronology contradiction. The store invitation belongs to the separate closing. |
| Recommendation | Keep the recap, existing film flag and exterior endpoint; align the closing under steyn-07. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/29-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/steyn/29-mobile.jpg>) |

## Closing review

**Current closing:** Lindiwe’s lists, Matthias’s notes and Tamsin’s paintings sit on a Companion Core at home. Browse the Companion Hub store and choose your first apps.

**Revise:** The family benefit recap is appropriate, but the Hub-store invitation disagrees with the See Companion Core hardware button. Storage descriptions elsewhere also need the specific corrections rather than a blanket claim about every file.

**Recommendation:** Apply steyn-07 with a short Core-directed invitation aligned to the unchanged label/URL. Keep the warm art-gallery ending, scope storage to the actual hosted collections, and let the engine supply its signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Tamsin’s story waits where she stopped

`steyn-scene-01-living-story` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-story | Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place. | Audiobookshelf, alternative to Audible | — |

**Issue:** The exact excerpt uses an owned recording and resume progress; it contains no Audible catalogue-conversion claim or persona.

**Recommendation:** Keep the caption/chips/Core end card. The More steps are supporting source, not automatically part of this caption-only cut.

### 02 · The council reworded its minutes

`steyn-scene-02-dining-clip` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-clip | A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording. | Linkwarden, alternative to Raindrop.io | — |

**Issue:** The saved-before-change screenshot/PDF excerpt fits Linkwarden and Matthias. A still does not prove an actual archived council page.

**Recommendation:** Keep the specific earlier-save story, current comparison/disclosures and Download Companion end card.

### 03 · Tamsin’s paintings become a gallery

`steyn-scene-03-kids-paint` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-paint | Lindiwe photographs each finished painting and drops the pictures in one folder. Foldergram turns the folder into a feed with albums and a timeline. | Foldergram | — |

**Issue:** The exact part already contains Lindiwe photographing and placing pictures in a folder; it does not claim instant ingestion of the latest wet painting.

**Recommendation:** Keep the human handoff, Foldergram chip and Core end card; actual source-folder/indexing setup remains untested.

### 04 · The supporter list comes home

`steyn-scene-04-alcove-list` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| alcove-list | Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter. | Listmonk, alternative to Mailchimp | Sending at volume needs an outside mail provider. |

**Issue:** The cut is about imported list/draft storage, not delivered mail. Its exact part includes the outside-mail-provider note.

**Recommendation:** Keep the caption and retain the transport caveat when rendered standalone; no assumed paid provider or delivery result.

### 05 · A password that is read once

`steyn-scene-05-living-note` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-note | The landlord’s repairs site sends one temporary password, and Matthias passes it to Lindiwe. The Cryptgeon note on the Core disappears once she has read it. | Cryptgeon, alternative to Privnote | — |

**Issue:** The one-time-note excerpt fits the stated task and claims note removal, not that the password or recipient copies vanish.

**Recommendation:** Keep the single-use note premise and comparison scope, without an invented no-copy or universal secrecy promise.

### 06 · The poster’s page, tested at home

`steyn-scene-06-living-page` · 18.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-page | The winter campaign poster needs one page that lists its links. Lindiwe builds it in LinkStack on the Core and tests it on her phone over the flat’s Wi-Fi. | LinkStack, alternative to Linktree | Only devices on the home Wi-Fi reach this page. |

**Issue:** The exact cut explicitly tests the LinkStack page at home and includes the home-Wi-Fi-only note.

**Recommendation:** Keep the prototype/limit example and existing end card; do not treat it as public campaign deployment or claim the note was omitted.

### 07 · Six pages out of eighty

`steyn-scene-07-dining-pages` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-pages | A long council report arrives as one PDF. Matthias splits out the six pages he needs in Stirling-PDF on the Core and leaves the rest. | Stirling-PDF, alternative to Smallpdf | — |

**Issue:** The excerpt's six-page extraction is supported and does not depend on the hidden detail fields being displayed.

**Recommendation:** Keep the Stirling-PDF task, comparison and current Core end card without adding a storage route or price claim.

### 08 · A clip for the feature

`steyn-scene-08-dining-tape` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-tape | Matthias listens for the quote he needs. He opens a copy of the interview in AudioMass and cuts the clip in his browser. | AudioMass, alternative to TwistedWave | — |

**Issue:** The exact caption already says Matthias cuts in his browser. The problematic browser-tab-on-Core phrase occurs only in the separate More after text.

**Recommendation:** Keep this caption-only cut and its Download Companion end card while correcting the full-tour detail under steyn-04.

### 09 · Following up with the records office

`steyn-scene-09-dining-draft` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-draft | Matthias is waiting for a reply from the records office. Caraway drafts a follow-up from his notes. Matthias checks the date, corrects it and sends the message himself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The exact caption still names the agent. Its chat-service note is present; the local-model assertion is in the tour's More after, not this selected part.

**Recommendation:** Remove the digital identity and retain supplied notes, Matthias's date correction/send and the transport caveat. Do not invent an omitted local-model caption claim.

### 10 · The draft stays in one file

`steyn-scene-10-dining-write` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-write | Matthias writes the feature in LibreOffice in his browser, with the file on the Core. The editor gets a PDF copy by email when it is ready. | LibreOffice, alternative to Google Workspace | — |

**Issue:** The selected caption describes human drafting and a PDF emailed when ready, without saying LibreOffice automatically sends it.

**Recommendation:** Keep the manual export/email premise, existing suite comparison and Download Companion end card; no new integration or paid feature.

## Character ads

### Lindiwe · steyn-lindiwe

**Current hook:** The supporter list comes home

**Current captions:** Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter.

**Keep:** The actual hook/caption is the supporter list and newsletter draft, fitting Lindiwe and Listmonk. It is not an agent-persona excerpt or a claim of delivered mail.

**Recommendation:** Keep the current Core CTA, task-specific Mailchimp mapping and source mail-transport qualification in future renders. Ready status is not audiovisual certification.

### Matthias · steyn-matthias

**Current hook:** The council reworded its minutes

**Current captions:** A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording.

**Keep:** The actual saved-council-page hook/caption fits Matthias's work and Linkwarden's archive features, with no claim that a live session was recorded.

**Recommendation:** Keep the specific archived-page story, source disclosures and Core CTA; avoid general claims about competitor archival limits.

### Tamsin · steyn-tamsin

**Current hook:** Tamsin’s story waits where she stopped

**Current captions:** Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place.

**Keep:** The actual audiobook resume hook suits Tamsin's age and established story interest, using an owned recording rather than a new content entitlement.

**Recommendation:** Keep the caption/chips/Core CTA and human family context; no agent, invented age restriction or catalogue import is needed.

## Short-film selection

**Revise:** The eight selections form a coherent setup and family payoff: plug-in, network, greeting, story, saved council page, art gallery, newsletter draft and exterior recap. The greeting inherits the digital identity. The storage problems in other More panels are not automatically part of the selected film narration. Bake/snapshot duration is estimated at 83.733 seconds and voiceSha is null.

**Recommendation:** Apply steyn-01 to the greeting, retain all film flags, selected beats, paths and human actions, and preserve the Listmonk disclosure. Parent should refresh timing from approved copy. These selections are not a tested voiced film or independent 18-second master.

| Selected stop | Current caption |
| --- | --- |
| ftue-plug-in | Lindiwe plugs the Core in, and Tamsin presses the button. It wakes and opens its own Wi-Fi network. |
| ftue-join | Lindiwe joins the Core’s own network from her phone’s Wi-Fi settings. Then she picks the flat’s home network. |
| ftue-hello | At the writing desk, Lindiwe names her agent Rooibos and sends a first message. Rooibos replies from the Core. |
| living-story | Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place. |
| dining-clip | A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording. |
| kids-paint | Lindiwe photographs each finished painting and drops the pictures in one folder. Foldergram turns the folder into a feed with albums and a timeline. |
| alcove-list | Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter. |
| outro-street | The paint is still wet on Tamsin’s latest picture. The family can already look back through her earlier paintings on the Companion Core. |

## Recommended next update

- Remove identities/personality fields and naming instructions everywhere: profiles, bios, day lines, captions, dialogue, Before/Now, steps, facts and author notes. Retain human/software names and bounded operational jobs/limits.
- Correct Super Productivity browser storage, Mazanoke download/copy-back and AudioMass client processing; clarify the Memos searchable-note description. Keep manual tasks active and do not add storage services or interaction panels.
- Scope Grist browser/document/input access and the selected Hermes backend while retaining human checks and the chat disclosure. Carry the configured-DNS condition into hidden capability/fact copy.
- Correct the obsolete pair count under steyn-08 and the closing invitation under steyn-07, without changing app IDs, comparisons, controls, room assignments or film selections.
- Preserve the sound Wi-Fi-only prototype, family art handoff, child-supported planning, archive, reading and manual household examples. Treat before-tool comparisons as this family's earlier workflow, not blanket feature or price claims.
- Parent regeneration should retain actual per-part notes/chips and existing More interactions. Hidden steps/facts remain source-review content; current More renders Before/Now only. Keep script/still review distinct from app and audiovisual verification.

## Product evidence

- [Super Productivity official README: local data and optional sync](https://github.com/super-productivity/super-productivity): Describes focused personal planning with data on the user's device unless sync is chosen. The inspected v18.15.1 package explicitly documents browser storage and has no server-data volume. Supports correcting the More claim that the plan/timer are stored on the Core; does not establish any household sync provider or justify adding one.

- [Mazanoke official README: browser processing and downloads](https://github.com/civilblur/mazanoke#features): Establishes on-device browser image optimization, batch resizing and downloadable results. The package is a browser app without a mounted server output folder. Supports the caption's no-upload processing, but not the expanded claim of automatically saving small copies beside Core originals.

- [Memos: Database configuration](https://usememos.com/docs/configuration/database): Documents database-backed memos, SQLite by default, with other databases possible. The package persists its data directory. Supports searchable Markdown content stored by the app on the Core, not assuming each memo is already an individual Markdown document on the filesystem. Actual household notes and access were not tested.

- [Grist: Entering data](https://support.getgrist.com/enter-data/): Documents ordinary cell entry, saving edits and copy/paste rows; document access is required. Supports the leaflet tracker itself. It does not prove an authenticated OpenClaw browser session, spoken-input route or an approval-gated draft mode. The package separately supports persistent SQLite documents on the Core.

- [Foldergram official README: local galleries and source media](https://github.com/foldergram/foldergram#configuration): Supports a folder-based gallery, local source media, generated previews and indexed browsing. The 1.2.2 package mounts gallery, database, thumbnail and preview directories. Supports the manually supplied painting-photo gallery, not proof the household folder was populated/scanned or an assertion of instant automatic appearance. Current upstream options are not assumed to match every installed release.

- [Listmonk: Configuration and SMTP](https://listmonk.app/docs/configuration/#smtp): Documents configured SMTP connections, retries and sending constraints. Supports separating locally held lists/drafts from a configured mail provider or server and retaining the existing transport caveat. Does not establish credentials, consent/import state, successful delivery, a necessarily paid service or a particular provider.

- [Pi-hole: Post-Install DNS configuration](https://docs.pi-hole.net/main/post-install/): Explains router/DHCP or client configuration so devices actually use Pi-hole for DNS. Supports the already bounded tablet caption and More after text. It does not make every network device use the service automatically or establish parental control, universal ad removal or safety.

## Limits

- Audit only: this report is the sole phase-two write. Steyn production source, bake, house/plan, packages, manifests, shared code and Desktop files were unchanged. No captures, builds, rebakes, renders, installed-app sessions or configuration tests were run.
- Full authored coverage includes all 29 popups, existing capabilities, all 23 detail.before/after/steps/fact records, three cast/profile bios, two agent jobs/limits, three dialogue records, home lede/five spots, eight day entries, six author notes and closing. No separate why/how/result/local/paid/free fields exist in these detail objects; claims with those meanings were reviewed in the fields that do exist.
- Current More rendering is confirmed by assets/story/popup.ts:305: it displays detail.before and detail.after only. Steps and facts were audited as hidden authored/review copy, not described as visible narration. This report does not recommend adding them to the UI or changing interactions.
- Viewed both /home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/steyn-desktop.jpg and steyn-mobile.jpg. Inspected full main frames 23/25 desktop and expanded frames 06, 14, 20, 23, 24, 25, 26, 27 desktop plus 23 mobile under screenshots/steyn/. Main contact sheets cover every stop; source coverage covers every detail field, not just the selected full-frame subset.
- Steyn capture coverage records 58 main frames and 46 expanded frames: 29 stops in desktop/mobile, with 23 More panels in each viewport, no horizontal overflow and no demo pins. Its index records changed text for all 46 expansions. Parent confirms all 91 Batch 07 More panels open/close in both viewports. Those results establish UI expansion only, not prop movement or app operation.
- Bounded panels can scroll. Initial footer or title cropping in a captured scroll position is not automatically an inaccessible-text finding. Successful capture, layout or expansion is not independent geometry, timing, transition, accessibility or release certification.
- House/plan review confirms the occupied l2 apartment and its two desk contexts, dining table/chairs, kitchen, child desk/easel and rear court bench. Offscreen people, tablets, paper cards, print proofs and digital actions are not required to be rendered. No missing-prop or room contradiction was established by the inspected views.
- The cost reference explicitly counts this household unit's detailed l2 rooms only, excluding other flats, shared stair/lobby/landing, balcony and roof access. Its historical modeled construction comparison is not rent, property value, current construction pricing, household income or a narrative fact; no financial claim was added to the story.
- Seven focused primary sources and relevant catalog/media/package configurations were consulted. Actual accounts, selected providers, browser sessions, Grist input/access, file destinations, optional sync, SMTP, camera-free network configuration and real household data remain untested. A supported feature is not evidence that this household configured it.
- The packages support important distinctions: Super Productivity is browser-held by default; Mazanoke and AudioMass process in the client browser; Memos persists app data in a database; Companion Planning and Grist legitimately use local SQLite storage; Foldergram has mounted source-media/index directories. This does not certify installed versions or successful operations.
- Reviewed all ten exact scene variants and all three actual ad IDs, including existing per-part notes/chips, complete-sentence excerpts, current end CTAs and disclosures. LinkStack, Listmonk and Hermes notes were not presumed missing. The ads' ready labels and estimated durations are plan metadata, not verified audiovisual renders.
- Source, bake and two-bed-flat house/plan hashes matched Batch 07 inputs when checked; the ad-source snapshot matched the current Steyn manifest. The frame index names story/steyn.9320d12b81.json. existing-media.json is empty, so no local current media or legacy caption drift was verified. The ten derived plans are not independent voiced 18-second UnCloud masters.
- Keep accepts an authored premise, not equipment or deployment. Verify scopes specific unknown setup; Revise identifies source/editorial changes, including hidden fields where stated. No inferred cultural biography, new family facts, unrelated SaaS comparison, saving figure or universal privacy guarantee was introduced. Jankowski phase-one files were saved and frozen before this audit; parent owns later refinements and exports.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/steyn-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/steyn-mobile.jpg>)
