# Steyn · Two-Bedroom Flat · updated script

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.

## Reference details

| Detail | Current source |
| --- | --- |
| Home | Two-Bedroom Flat |
| Family / variant | Steyn · steyn |
| Illustrative construction comparison | $150,000 at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json). |
| Headline | A rented walk-up flat, an easel and one Companion Core. |
| Family introduction | Lindiwe plans a housing charity’s campaigns from the study alcove. Matthias writes features at the dining table, and Tamsin paints at her easel. The Core sits on a writing desk in the living room. |
| Authored script | [Source](/home/liam/devel/ci/CI-Virtual-Home/content/families/steyn.json) |
| Editable copy book | [Full script](/home/liam/devel/ci/CI-Virtual-Home/copy/houses/two-bed-flat.md) |

| Person | Age / role | Work | Profile |
| --- | --- | --- | --- |
| Lindiwe | 36 / parent | marketing lead at a housing charity | Lindiwe plans a housing charity’s campaigns from the study alcove. Her agent enters supplied leaflet counts; she checks every row against her list. |
| Matthias | 38 / parent | feature writer | Matthias writes features at the dining table. He saves source pages and drafts on the Core, checks follow-ups from his notes and sends them himself. |
| Tamsin | 6 / child | primary school | Tamsin paints at her easel and listens to stories on the sofa. Her paintings and drawings sit on the Core, where the family can find them again. |

## Changes applied

| Audit finding | Status | Change |
| --- | --- | --- |
| steyn-01 | copy-updated | Removed both companion name/personality fields and every legacy digital identity or naming instruction from bios, day copy, captions, dialogue and detail fields. Human/software names, runtime, voice, memory, attribution and stable IDs remain. |
| steyn-02 | claim-scoped | Lindiwe supplies the leaflet list; the agent enters rows through a signed-in browser with document access, and she checks/corrects them before use. No listening route or staged-save mechanism is asserted. Hermes drafts from supplied notes; Matthias corrects the date and sends. Model selection is explicit without an unverified local-inference claim, and the chat-service disclosure is exact. |
| steyn-03 | claim-scoped | Kept Lindiwe's three-job plan and timer while distinguishing the Core-served app from browser-held data. Detail states the default storage and optional sync boundary; her bio no longer puts every list on the Core. No sync service was added. |
| steyn-04 | claim-scoped | Mazanoke resizes in Lindiwe's browser; she downloads the copies and deliberately saves them beside the existing Core originals. AudioMass is served by the Core while Matthias edits/exports a copy in his browser and checks the clip. No automatic server write or storage integration is implied. |
| steyn-05 | copy-updated | Clarified that the searchable Markdown note is stored in Memos' database on the Core. Preserved the court-bench capture and tag/search steps without introducing an individual-file export. |
| steyn-06 | claim-scoped | Bound the capability and source-only DNS fact to devices actually using Pi-hole. Kept the already bounded caption/More after and allow-list step, and made the earlier NextDNS arrangement explicitly this family's setup rather than a product limitation. |
| steyn-07 | copy-updated | The closing now invites viewers to consider a Companion Core for their family, matching the unchanged hardware CTA. Its recap names the hosted tracker, drafts and gallery rather than every list/file, and omits the engine signoff. |
| steyn-08 | metadata-corrected | Corrected the author annotation to eighteen compared beats and four without comparisons, including Mazanoke. Clarified that fleet selections are separate from app-to-service mappings; all app/comparison metadata is unchanged. |
| B7-SH-01 | copy-updated | Removed digital identity/personality records and naming prose throughout visible and hidden copy, preserving human/product names and operational settings. |
| B7-SH-02 | claim-scoped | Scoped browser storage, file downloads/manual copy-back, database notes, configured DNS, agent access/input and model selection. Retained the sound photo/import/manual tasks and exact installation, Wi-Fi, chat and mail-provider disclosures. No new app, integration or paid requirement was added. |
| B7-SH-03 | copy-updated | Aligned the family invitation with See Companion Core, preserving the exact label/URL and leaving the signoff to the engine. |
| B7-SH-04 | claim-scoped | Reviewed every caption and all 23 before/after/steps/fact records, including hidden naming/storage/DNS claims. Preserved the existing More presence, step counts, phone controls, first-run/outro participation, scene paths and film flags. Copy changes do not assert screenshots prove real app operation or new audiovisual masters. |

Operational verification still needed; it is not established by a caption or detail panel.

- pnpm run story:validate -- steyn passed: 29 beats, 0 errors, 0 review findings, 0 warnings, 0 allow-listed. Selected film speech is 205 words, estimated about 97 seconds.
- Protected-field comparison against /tmp/ci-batch07-copy-before.json passed: house/slug/fictional/cast, ages/roles/work/archetypes, chapter/beat order and IDs, all attribution, app/replaces/with/service, anchors/cameras/emphasis, film flags, chips, phone controls, detail presence/keys/step counts and CTA label/URL unchanged.
- Both legacy digital identities are absent everywhere in the source, and both companion name/personality fields are removed. Human/software names remain. First five setup beats, exterior recap and installation/Wi-Fi/chat/mail-provider disclosure notes are exact.
- All public title/body/sentence/note, detail-field/step, day-line and author-note budgets were checked. All 29 stops and 23 existing detail structures remain; current More displays before/after, while source-only steps/fact were also reviewed.
- Verify actual authorized agent/browser/Grist access, supplied-input route, selected model/backend and chat transport; no live session, voice capture, local inference configuration or approval implementation was tested or changed.
- Verify actual browser storage/optional sync, downloaded file destinations and manual Core copy-back, Memos saved content/access, DNS client routing/allow lists, Foldergram source-folder/index state, Listmonk import/SMTP/provider/delivery and compatible receiving devices. Supported capabilities are not proof of household configuration.
- Only content/families/steyn.json and this resolution file were written. No operational testing, new research, bake/manifest/code/package/geometry/Desktop/capture/export/media changes or ordinary rebake was performed. Parent owns derived cut/ad/film timing and export regeneration, including existing per-part notes/chips.
- All eight Steyn findings and B7-SH-01 through B7-SH-04 are accounted for. Source and resolutions are final and frozen after validation and protected-field checks; later concerns will be sent to parent rather than edited into these files.

## Fixed details at each stop

Person labels use authored member IDs where present. Names marked (caption) identify people named in the copy; Shared / unassigned preserves legacy narration without adding runtime attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Tamsin counts the stairs | Setup / household context | Matthias / Tamsin (caption) | Setup or shared family context | First run; wide view of front door | front door; caption navigation |
| 02 `ftue-unbox` | Matthias lifts out the Companion Core | Setup / household context | Matthias / Tamsin (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 03 `ftue-plug-in` | Plug in, then press the button | Setup / household context | Lindiwe / Tamsin (caption) | Setup or shared family context | First run; close view of core | core; caption navigation |
| 04 `ftue-join` | Joining the Core from Lindiwe’s phone | Setup / household context | Lindiwe (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 05 `ftue-pick` | Two agents, then two apps | [HomeHub](https://hub.ci.computer/store/homehub), [Linkwarden](https://hub.ci.computer/store/linkwarden) | Lindiwe (caption) | Setup or shared family context | First run; medium view of core | core; caption navigation |
| 06 `ftue-hello` | Lindiwe sends the first message | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Lindiwe | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; More expands story text |
| 07 `living-dns` | Ad filtering for Tamsin’s tablet | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Tamsin (caption) | filter requests to blocked domains for devices configured to use Pi-hole for DNS | Living room and the Core; close view of core | core; More expands story text |
| 08 `living-story` | Tamsin’s story waits where she stopped | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Tamsin | listen to your audiobooks and podcasts, and pick up where you left off | Living room and the Core; close view of chesterfield sofa | chesterfield sofa; More expands story text |
| 09 `living-note` | A password that is read once | [Cryptgeon](https://hub.ci.computer/store/cryptgeon) | Matthias | send a note or file as a one-time link that destroys itself after it is read | Living room and the Core; medium view of room | room; More expands story text |
| 10 `living-page` | The poster’s page, tested at home | [LinkStack](https://hub.ci.computer/store/linkstack) | Lindiwe | a link page for your business or yourself, like Linktree | Living room and the Core; medium view of chesterfield sofa | chesterfield sofa; More expands story text |
| 11 `dining-clip` | The council reworded its minutes | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Matthias | save web pages with a screenshot and PDF so they survive link rot | Matthias at the table; close view of glass dining table | glass dining table; More expands story text |
| 12 `dining-pages` | Six pages out of eighty | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Matthias | merge, split, compress and convert PDFs on your own Core | Matthias at the table; close view of glass dining table | glass dining table; More expands story text |
| 13 `dining-tape` | A clip for the feature | [AudioMass](https://hub.ci.computer/store/audiomass) | Matthias | edit audio in a browser tab: cut, fade, normalise and export | Matthias at the table; medium view of glass dining table | glass dining table; More expands story text |
| 14 `dining-draft` | Following up with the records office | [Hermes](https://hub.ci.computer/store/ci-hermes) | Matthias | an agent that talks to you through the messaging platform you pick, running on your Core | Matthias at the table; medium view of glass dining table | glass dining table; More expands story text |
| 15 `dining-write` | The draft stays in one file | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Matthias | the LibreOffice suite in your browser, with your files on your Core | Matthias at the table; close view of glass dining table | glass dining table; More expands story text |
| 16 `kitchen-board` | What’s for dinner this week? | [HomeHub](https://hub.ci.computer/store/homehub) | Shared / unassigned | a shared household hub for notes, shopping, chores and expenses, with a recipe book | The kitchen; medium view of range | range; More expands story text |
| 17 `kitchen-pitch` | From pitch to finished story | [Jotty](https://hub.ci.computer/store/jotty) | Matthias | lightweight checklists and notes with Kanban boards and sharing | The kitchen; close view of counter run | counter run; More expands story text |
| 18 `kitchen-poster` | Can people read the poster? | [Penpot](https://hub.ci.computer/store/penpot) | Lindiwe | design and prototype in a web-based design tool you host | The kitchen; close view of sink run | sink run; More expands story text |
| 19 `kitchen-papers` | The tenancy papers have one home | [Papra](https://hub.ci.computer/store/papra) | Shared / unassigned | archive the receipts, warranties and contracts you rarely look at, until you need them | The kitchen; medium view of counter run | counter run; More expands story text |
| 20 `kids-paint` | Tamsin’s paintings become a gallery | [Foldergram](https://hub.ci.computer/store/foldergram) | Tamsin | turn a folder of photos and videos into a feed with albums and a timeline | Tamsin’s room; close view of easel | easel; More expands story text |
| 21 `kids-send` | Tamsin shares her drawing | [PairDrop](https://hub.ci.computer/store/pairdrop) | Tamsin | send files between phones and laptops on the same Wi-Fi | Tamsin’s room; close view of kids desk | kids desk; More expands story text |
| 22 `kids-plan` | Thursday is painting day | [Companion Planning](https://hub.ci.computer/store/ci-planning) | Tamsin | plan tasks and time blocks in one local file on your Core | Tamsin’s room; medium view of easel | easel; More expands story text |
| 23 `alcove-plan` | Monday’s three jobs, in order | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Lindiwe | plan your day, track time and run a timer | Lindiwe in the study alcove; close view of writing desk | writing desk; More expands story text |
| 24 `alcove-list` | The supporter list comes home | [Listmonk](https://hub.ci.computer/store/listmonk) | Lindiwe | write and send newsletters to your own mailing list | Lindiwe in the study alcove; medium view of writing desk | writing desk; More expands story text |
| 25 `alcove-icon` | Photos sized for the leaflet | [Mazanoke](https://hub.ci.computer/store/mazanoke) | Lindiwe | resize and compress images in the browser | Lindiwe in the study alcove; medium view of writing desk | writing desk; More expands story text |
| 26 `alcove-tracker` | Where did the leaflets go? | [Grist](https://hub.ci.computer/store/grist) | Lindiwe | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Lindiwe in the study alcove; close view of bookshelf | bookshelf; More expands story text |
| 27 `court-call` | Next steps, jotted outdoors | [Memos](https://hub.ci.computer/store/memos) | Lindiwe | capture quick notes and journal entries in Markdown | The back court; medium view of bench | bench; More expands story text |
| 28 `court-read` | Sunday’s long reads wait outside | [Readeck](https://hub.ci.computer/store/readeck) | Matthias | save articles to read later without a hosted bookmarking service | The back court; medium view of bench | bench; More expands story text |
| 29 `outro-street` | A gallery in the flat | Setup / household context | Tamsin (caption) | Setup or shared family context | Your turn; wide view of street | street; caption navigation |

## Current tour script and interaction screenshots

These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.

### 01 · Tamsin counts the stairs

`ftue-delivery`

Matthias carries the parcel from the lobby up to the flat. Tamsin counts every step aloud until they reach the living room.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/01-mobile.jpg>) |

### 02 · Matthias lifts out the Companion Core

`ftue-unbox`

Matthias sets the Companion Core on the writing desk. Tamsin lays the power cable, the quick-start guide and the recovery USB drive out on the rug.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/02-mobile.jpg>) |

### 03 · Plug in, then press the button

`ftue-plug-in`

Lindiwe plugs the Core in, and Tamsin presses the button. It wakes and opens its own Wi-Fi network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/03-mobile.jpg>) |

### 04 · Joining the Core from Lindiwe’s phone

`ftue-join`

Lindiwe joins the Core’s own network from her phone’s Wi-Fi settings. Then she picks the flat’s home network.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/04-mobile.jpg>) |

### 05 · Two agents, then two apps

`ftue-pick`

Lindiwe browses the Companion Hub store from the writing desk and picks OpenClaw and Hermes. The family adds HomeHub and Linkwarden, then walks away.

**Note:** Installing apps uses the internet.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/05-mobile.jpg>) |

### 06 · Lindiwe sends the first message

`ftue-hello`

At the writing desk, Lindiwe sends her first campaign chore. She reviews the agent’s reply.

**Agent:** Hello, Lindiwe. Please review before you approve.

| Detail | Copy |
| --- | --- |
| Before | Lindiwe kept the charity’s campaign chores in her head and typed each one into a tracker herself. |
| After | OpenClaw runs in its sandbox on the Core. Lindiwe supplies a campaign chore and reviews the proposed help before approving it. |
| Steps | Pick OpenClaw in the Companion Hub store → Send the first campaign chore → Review the reply before approving the next step |
| Fact | OpenClaw runs in a sandbox on the Core; its browser needs access to each app it uses. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/06-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/06-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/06-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/06-mobile-more.jpg>) |

### 07 · Ad filtering for Tamsin’s tablet

`living-dns`

The router uses Pi-hole on the Core for DNS. It filters requests to ad domains from Tamsin’s tablet and other devices using that setting.

| Detail | Copy |
| --- | --- |
| Before | The family used NextDNS one device at a time; the tablet was often missed. |
| After | The router sends DNS requests to Pi-hole on the Core. The filter covers Tamsin’s tablet when it uses the router’s DNS settings. |
| Steps | Point the router at Pi-hole → Open a page on the tablet → Add a wrongly blocked site to the allow list |
| Fact | Pi-hole filters DNS requests to blocked domains from devices using it as their DNS server. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/07-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/07-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/07-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/07-mobile-more.jpg>) |

### 08 · Tamsin’s story waits where she stopped

`living-story`

Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place.

| Detail | Copy |
| --- | --- |
| Before | Tamsin’s stories played in the Audible app, and her place in each one was kept there. |
| After | Audiobookshelf holds the story files the family already has on the Core and remembers where each listener stopped. |
| Steps | Add the story files to the library → Press play on the tablet → Come back to the same place |
| Fact | Audiobookshelf lets you listen to your audiobooks and podcasts, and pick up where you left off on any device. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/08-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/08-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/08-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/08-mobile-more.jpg>) |

### 09 · A password that is read once

`living-note`

The landlord’s repairs site sends one temporary password, and Matthias passes it to Lindiwe. The Cryptgeon note on the Core disappears once she has read it.

| Detail | Copy |
| --- | --- |
| Before | A temporary password used to travel in a text thread or a Privnote link. |
| After | Cryptgeon on the Core makes a one-time note. Once Lindiwe opens it, the note is gone. |
| Steps | Write the password into a new note → Send Lindiwe the one-time link → Open it once on the home Wi-Fi |
| Fact | Cryptgeon sends a note or file as a one-time link that destroys itself after it is read. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/09-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/09-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/09-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/09-mobile-more.jpg>) |

### 10 · The poster’s page, tested at home

`living-page`

The winter campaign poster needs one page that lists its links. Lindiwe builds it in LinkStack on the Core and tests it on her phone over the flat’s Wi-Fi.

**Note:** Only devices on the home Wi-Fi reach this page.

| Detail | Copy |
| --- | --- |
| Before | The poster’s links lived on a Linktree page that had to be edited online. |
| After | LinkStack builds the same page on the Core. Lindiwe tests each link from her phone on the home Wi-Fi. |
| Steps | Add the poster’s links one by one → Open the page on a phone → Fix any link that does not open |
| Fact | LinkStack is a link page for your business or yourself, like Linktree. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/10-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/10-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/10-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/10-mobile-more.jpg>) |

### 11 · The council reworded its minutes

`dining-clip`

A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording.

| Detail | Copy |
| --- | --- |
| Before | Matthias bookmarked pages in Raindrop.io, and the page itself stayed out on the web where it could change. |
| After | Linkwarden saves each page with a screenshot and a PDF on the Core, so he can reread it as it was. |
| Steps | Open the page before it changes → Save it in Linkwarden → Open the saved copy later |
| Fact | Linkwarden saves web pages with a screenshot and PDF so they survive link rot. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/11-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/11-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/11-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/11-mobile-more.jpg>) |

### 12 · Six pages out of eighty

`dining-pages`

A long council report arrives as one PDF. Matthias splits out the six pages he needs in Stirling-PDF on the Core and leaves the rest.

| Detail | Copy |
| --- | --- |
| Before | Pulling pages from a big PDF meant uploading the whole report to Smallpdf, including pages he had no need to send. |
| After | Stirling-PDF splits the report on the Core. Matthias saves just the pages he needs as their own file. |
| Steps | Open the report in Stirling-PDF → Pick the pages he needs → Save them as a new file |
| Fact | Stirling-PDF merges, splits, compresses and converts PDFs on your own Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/12-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/12-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/12-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/12-mobile-more.jpg>) |

### 13 · A clip for the feature

`dining-tape`

Matthias listens for the quote he needs. He opens a copy of the interview in AudioMass and cuts the clip in his browser.

| Detail | Copy |
| --- | --- |
| Before | Matthias cut clips in TwistedWave, with the original recording and the clip kept in one project. |
| After | The Core serves AudioMass to Matthias’s browser. He edits a copy, exports the clip and checks it, leaving the original recording alone. |
| Steps | Open a copy of the tape → Mark the quote and cut it → Export the clip and check it by ear |
| Fact | AudioMass edits audio in a browser tab: cut, fade, normalise and export. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/13-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/13-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/13-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/13-mobile-more.jpg>) |

### 14 · Following up with the records office

`dining-draft`

Matthias is waiting for the records office. Hermes drafts a follow-up from his notes; Matthias checks the date, corrects it and sends it himself.

**Agent:** Chase note drafted. Please check the dates first.

**Note:** Messages pass through the chat service you choose.

| Detail | Copy |
| --- | --- |
| Before | A late reply meant finding the thread, rereading it and writing the chase from a blank page. |
| After | Matthias texts his notes to Hermes. He checks the draft, fixes the date and sends the follow-up himself. |
| Steps | Text Hermes the relevant notes → Read the draft and fix the date → Send the note himself |
| Fact | Hermes runs in a sandbox on the Core and exchanges messages through the chosen chat service; inference uses the configured model provider. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/14-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/14-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/14-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/14-mobile-more.jpg>) |

### 15 · The draft stays in one file

`dining-write`

Matthias writes the feature in LibreOffice in his browser, with the file on the Core. The editor gets a PDF copy by email when it is ready.

| Detail | Copy |
| --- | --- |
| Before | Drafts lived in Google Workspace documents, and every version stayed with the rented suite. |
| After | LibreOffice opens the draft in a browser tab, and the file stays on the Core. Matthias exports a PDF for his editor. |
| Steps | Open the draft from the Core → Write and revise in the browser → Export a PDF for the editor |
| Fact | LibreOffice is an office suite you open in your browser, with your files kept on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/15-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/15-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/15-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/15-mobile-more.jpg>) |

### 16 · What’s for dinner this week?

`kitchen-board`

At the stove, the family checks the week’s dinners in HomeHub. They keep the shopping list and a note of school dates there too.

| Detail | Copy |
| --- | --- |
| Before | Dinners were on a note, the shopping sat in a Cozi list and the school dates hung on the fridge. |
| After | HomeHub keeps notes, shopping, chores and expenses in one household hub on the Core, with a recipe book. |
| Steps | Plan the week’s dinners in the recipe book → Add what is missing to the shopping list → Pin the school dates as a note |
| Fact | HomeHub is a shared household hub for notes, shopping, chores and expenses, with a recipe book and an expiry tracker. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/16-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/16-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/16-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/16-mobile-more.jpg>) |

### 17 · From pitch to finished story

`kitchen-pitch`

At the kitchen counter, Matthias moves a story from idea to filed on his Jotty board. The columns match his paper cards on the fridge.

| Detail | Copy |
| --- | --- |
| Before | The pitch board lived in a Trello account, one more tab beside the paper cards on the fridge. |
| After | Jotty keeps the same columns as a Kanban board on the Core, so the fridge cards and the board agree. |
| Steps | Write each pitch on a card → Move the card across the fridge → Move it across the board too |
| Fact | Jotty has lightweight checklists and notes with Kanban boards and sharing. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/17-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/17-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/17-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/17-mobile-more.jpg>) |

### 18 · Can people read the poster?

`kitchen-poster`

Lindiwe designs the winter campaign poster in Penpot on the Core. She prints a proof and steps back across the kitchen to check the lettering.

| Detail | Copy |
| --- | --- |
| Before | The poster layout lived in a Figma file, and each revision was another copy in the same place. |
| After | Penpot hosts the layout on the Core. Lindiwe revises it there and exports a proof when the type looks right. |
| Steps | Lay out the poster in Penpot → Export a proof and print it → Fix the type and export again |
| Fact | Penpot designs and prototypes in a web-based design tool you host. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/18-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/18-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/18-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/18-mobile-more.jpg>) |

### 19 · The tenancy papers have one home

`kitchen-papers`

The tenancy agreement, the boiler certificate and the deposit receipt used to live in three places. Now Papra archives all three on the Core.

| Detail | Copy |
| --- | --- |
| Before | The tenancy papers sat in an email attachment, a Google Drive folder and a drawer. |
| After | Papra archives the tenancy agreement, the boiler certificate and the deposit receipt on the Core, ready when the landlord asks. |
| Steps | Scan or drop in each paper → Name each paper for what it is → Find all three in one place |
| Fact | Papra archives the receipts, warranties and contracts you rarely look at, until you need them. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/19-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/19-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/19-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/19-mobile-more.jpg>) |

### 20 · Tamsin’s paintings become a gallery

`kids-paint`

Lindiwe photographs each finished painting and drops the pictures in one folder. Foldergram turns the folder into a feed with albums and a timeline.

| Detail | Copy |
| --- | --- |
| Before | Tamsin’s paintings piled up on the fridge door, then in a drawer, and the best ones were hard to find. |
| After | Foldergram turns the folder of photos into a feed on the Core, with albums and a timeline of her paintings. |
| Steps | Photograph each finished painting → Drop the pictures in the folder → Scroll back through the albums |
| Fact | Foldergram turns a folder of photos and videos into a feed with albums and a timeline. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/20-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/20-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/20-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/20-mobile-more.jpg>) |

### 21 · Tamsin shares her drawing

`kids-send`

At her desk, Tamsin picks Matthias’s laptop in PairDrop. She sends her drawing straight from her tablet over the home Wi-Fi.

| Detail | Copy |
| --- | --- |
| Before | A drawing reached the laptop through AirDrop or a message, one picture at a time. |
| After | Tamsin uses PairDrop to send her drawing from the tablet to Matthias’s laptop over their home Wi-Fi. |
| Steps | Open PairDrop on the tablet and the laptop → Pick the laptop → Send the drawing |
| Fact | PairDrop sends files between phones and laptops on the same Wi-Fi. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/21-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/21-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/21-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/21-mobile-more.jpg>) |

### 22 · Thursday is painting day

`kids-plan`

Tamsin picks Thursday for the next painting, and Matthias adds the block to Companion Planning on the Core. She ticks it off when the paint is dry.

| Detail | Copy |
| --- | --- |
| Before | Painting days were promised out loud and forgotten by Thursday, with nothing written down. |
| After | Companion Planning keeps the block in one local file on the Core, beside the rest of the week. |
| Steps | Pick the day with Tamsin → Add the block to Companion Planning → Tick it off when the paint is dry |
| Fact | Companion Planning plans tasks and time blocks in one local file on your Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/22-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/22-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/22-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/22-mobile-more.jpg>) |

### 23 · Monday’s three jobs, in order

`alcove-plan`

Monday starts with three campaign jobs on paper. In Super Productivity, Lindiwe types them into her browser and starts the first timer.

| Detail | Copy |
| --- | --- |
| Before | The day’s tasks lived in Asana, with the campaign jobs mixed in among everyone else’s. |
| After | Lindiwe uses Super Productivity served by the Core. Her browser holds the plan and timer data unless she configures sync. |
| Steps | Write the three jobs as tasks → Put them in the order of the day → Start the timer on the first |
| Fact | Super Productivity plans tasks and runs timers. Data stays in the browser by default; sync is optional. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/23-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/23-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/23-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/23-mobile-more.jpg>) |

### 24 · The supporter list comes home

`alcove-list`

Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter.

**Note:** Sending at volume needs an outside mail provider.

| Detail | Copy |
| --- | --- |
| Before | The supporter list and its drafts lived in Mailchimp, and every newsletter was built there. |
| After | Listmonk keeps the list and the drafts on the Core. Lindiwe writes the newsletter there and picks the mail provider that sends it. |
| Steps | Import the supporter list → Write Thursday’s newsletter → Choose how it is sent |
| Fact | Listmonk writes and sends newsletters to your own mailing list. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/24-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/24-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/24-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/24-mobile-more.jpg>) |

### 25 · Photos sized for the leaflet

`alcove-icon`

Lindiwe opens the drive’s photos in Mazanoke and chooses a leaflet size. Her browser resizes them without uploading; she downloads the smaller copies.

| Detail | Copy |
| --- | --- |
| Before | Photos for the leaflet went through an online resizer, one picture at a time. |
| After | Mazanoke resizes the photos in Lindiwe’s browser. She downloads the small copies, then saves them beside the originals on the Core. |
| Steps | Drop the photos into Mazanoke → Pick the size for the leaflet → Download the copies, then save them beside the Core originals |
| Fact | Mazanoke resizes and compresses images in the browser, with no upload. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/25-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/25-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/25-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/25-mobile-more.jpg>) |

### 26 · Where did the leaflets go?

`alcove-tracker`

By the bookshelf, Lindiwe supplies the week’s leaflet list. Her agent enters the drops in Grist. She checks and corrects each row.

**Agent:** Rows entered. Please check each one against your list before using the tracker.

**Note:** Browser entry needs an authenticated session with access to the chosen document.

| Detail | Copy |
| --- | --- |
| Before | Each drop was typed into an Airtable base by hand, a row at a time, after the leaflets were counted. |
| After | With access to the Grist document, the agent enters Lindiwe’s supplied counts. She checks and corrects each row against her list before using the tracker. |
| Steps | Supply the week’s leaflet list to the agent → Have the agent enter each drop in the document → Check and correct each row before using the tracker |
| Fact | Grist is a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/26-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/26-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/26-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/26-mobile-more.jpg>) |

### 27 · Next steps, jotted outdoors

`court-call`

After a call on the court bench, Lindiwe jots the next steps into Memos on her phone. The note is on the Core when she is at her desk.

| Detail | Copy |
| --- | --- |
| Before | The next steps after a partner’s call were typed into a Google Keep note, lost among all the others. |
| After | Memos stores her searchable Markdown note in its database on the Core. Lindiwe can find the next steps before the next call. |
| Steps | Jot the next steps right after the call → Add the partner’s name as a tag → Search the notes before the next call |
| Fact | Memos captures quick notes and journal entries in Markdown. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/27-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/27-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/27-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/27-mobile-more.jpg>) |

### 28 · Sunday’s long reads wait outside

`court-read`

Matthias keeps the week’s long reads for Sunday morning on the court bench. Readeck holds each saved article on the Core, ready on a phone in the sun.

| Detail | Copy |
| --- | --- |
| Before | Matthias saved long reads to Instapaper through the week and opened them all at once on Sunday. |
| After | Readeck keeps the saved articles on the Core, and Matthias opens them on his phone out in the court. |
| Steps | Save an article through the week → Open Readeck on the phone on Sunday → Read it out on the bench |
| Fact | Readeck saves articles to read later without a hosted bookmarking service. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/28-desktop.jpg>) | ![desktop after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/28-desktop-more.jpg>) |
| Mobile | ![mobile before More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/28-mobile.jpg>) | ![mobile after More](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/28-mobile-more.jpg>) |

### 29 · A gallery in the flat

`outro-street`

The paint is still wet on Tamsin’s latest picture. The family can already look back through her earlier paintings on the Companion Core.

| Desktop | Mobile |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/29-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18/screenshots/steyn/29-mobile.jpg>) |

### Closing

Lindiwe’s campaign tracker, Matthias’s drafts and Tamsin’s gallery share a home on the Core. See how a Companion Core could fit your family.

[See Companion Core](https://ci.computer/core)

## Ten current scene-video scripts

These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.

### Video 01 · Tamsin’s story waits where she stopped

`steyn-scene-01-living-story` · 15.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-story | Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place. | Audiobookshelf, alternative to Audible | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 02 · The council reworded its minutes

`steyn-scene-02-dining-clip` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-clip | A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording. | Linkwarden, alternative to Raindrop.io | — |

**CTA:** Download Companion · ci.computer/download

### Video 03 · Tamsin’s paintings become a gallery

`steyn-scene-03-kids-paint` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| kids-paint | Lindiwe photographs each finished painting and drops the pictures in one folder. Foldergram turns the folder into a feed with albums and a timeline. | Foldergram | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 04 · The supporter list comes home

`steyn-scene-04-alcove-list` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| alcove-list | Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter. | Listmonk, alternative to Mailchimp | Sending at volume needs an outside mail provider. |

**CTA:** Download Companion · ci.computer/download

### Video 05 · A password that is read once

`steyn-scene-05-living-note` · 17.07 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-note | The landlord’s repairs site sends one temporary password, and Matthias passes it to Lindiwe. The Cryptgeon note on the Core disappears once she has read it. | Cryptgeon, alternative to Privnote | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 06 · The poster’s page, tested at home

`steyn-scene-06-living-page` · 18.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| living-page | The winter campaign poster needs one page that lists its links. Lindiwe builds it in LinkStack on the Core and tests it on her phone over the flat’s Wi-Fi. | LinkStack, alternative to Linktree | Only devices on the home Wi-Fi reach this page. |

**CTA:** Download Companion · ci.computer/download

### Video 07 · Six pages out of eighty

`steyn-scene-07-dining-pages` · 16.67 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-pages | A long council report arrives as one PDF. Matthias splits out the six pages he needs in Stirling-PDF on the Core and leaves the rest. | Stirling-PDF, alternative to Smallpdf | — |

**CTA:** Buy Companion Core · ci.computer/core

### Video 08 · A clip for the feature

`steyn-scene-08-dining-tape` · 15.87 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-tape | Matthias listens for the quote he needs. He opens a copy of the interview in AudioMass and cuts the clip in his browser. | AudioMass, alternative to TwistedWave | — |

**CTA:** Download Companion · ci.computer/download

### Video 09 · Following up with the records office

`steyn-scene-09-dining-draft` · 16.27 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-draft | Matthias is waiting for the records office. Hermes drafts a follow-up from his notes; Matthias checks the date, corrects it and sends it himself. | Hermes | Messages pass through the chat service you choose. |

**CTA:** Buy Companion Core · ci.computer/core

### Video 10 · The draft stays in one file

`steyn-scene-10-dining-write` · 17.47 s

| Source stop | Caption | App labels | Note |
| --- | --- | --- | --- |
| dining-write | Matthias writes the feature in LibreOffice in his browser, with the file on the Core. The editor gets a PDF copy by email when it is ready. | LibreOffice, alternative to Google Workspace | — |

**CTA:** Download Companion · ci.computer/download

## Current character-ad scripts

### Lindiwe · steyn-lindiwe

**Hook:** The supporter list comes home

Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter.

**On-card notes:** Sending at volume needs an outside mail provider.

### Matthias · steyn-matthias

**Hook:** The council reworded its minutes

A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording.

### Tamsin · steyn-tamsin

**Hook:** Tamsin’s story waits where she stopped

Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place.

## Short-film narration and captions

| Selected stop | Narration / caption | Note |
| --- | --- | --- |
| ftue-plug-in | Lindiwe plugs the Core in, and Tamsin presses the button. It wakes and opens its own Wi-Fi network. | — |
| ftue-join | Lindiwe joins the Core’s own network from her phone’s Wi-Fi settings. Then she picks the flat’s home network. | — |
| ftue-hello | At the writing desk, Lindiwe sends her first campaign chore. She reviews the agent’s reply. | — |
| living-story | Tamsin used Audible for bedtime stories. Tonight she opens a recording she owns in Audiobookshelf on the Core. It remembers her place. | — |
| dining-clip | A council page was reworded overnight, but Matthias had saved it earlier. Linkwarden on the Core kept a screenshot and a PDF of the original wording. | — |
| kids-paint | Lindiwe photographs each finished painting and drops the pictures in one folder. Foldergram turns the folder into a feed with albums and a timeline. | — |
| alcove-list | Lindiwe brings the charity’s supporter list in from the old mailing tool. Listmonk on the Core now holds the list and the draft of Thursday’s newsletter. | Sending at volume needs an outside mail provider. |
| outro-street | The paint is still wet on Tamsin’s latest picture. The family can already look back through her earlier paintings on the Companion Core. | — |

The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.
