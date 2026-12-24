> Historical audit: see the [updated moreau script](../family-copy-update-batch-03-2026-12-18/moreau.md). Images below preserve the pre-update review state.

# Moreau · Modern Studio House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 24-stop Moreau tour has a credible, affectionate family project: Etienne's game work connects with Hugo's modelling, while Claire's household administration and Lea's school interests remain distinct. Reviewed all authored text, operational character records, author notes, house/plan, bake, ten current derived cuts, four character ads, eight film selections and supplied desktop/mobile images. Main recommendations concern legacy agent personas, configured model/library claims, the invoice-search payoff, Hugo's chapter geography, the game's unfinished/fixed status and the closing destination. The corrected snapshot includes real per-part notes/chips; Steam's caveat is present.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Modern Studio House |
| Family / source variant | Moreau · moreau |
| Estimated construction comparison | $420,000; approximately 244 m² / 2,626 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | One Companion Core in the library lounge, and four people who use it. |
| Current family introduction | Claire is a hospital administrator, and Etienne writes game-engine code from the garden room. Hugo, seventeen, plays upstairs, and Lea, twelve, reads and studies in her room. All four share one Companion Core. |
| Source | [content/families/moreau.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json) |
| Camera lock | [content/families/moreau.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=modernhouse1&family=moreau) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Claire | 46 / parent | hospital administrator | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Etienne | 48 / parent | game-engine programmer | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Hugo | 17 / teen | sixth form | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Lea | 12 / child | secondary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Claire, 46, is a hospital administrator, not a clinician. Her personal post, dentist reply, spending and planning are plausible home tasks; nothing establishes that hospital records enter the household Core.
- Etienne, 48, writes game-engine code. Forgejo, notebooks and messages to playtesters fit his work. Hugo, 17, contributes a lantern model as well as playing, with his father reviewing the contribution.
- Lea, 12, writes her own poem endings, checks an Italian menu with a translation tool and reads an already saved science article. Reading with Claire provides a warm shared activity; no chat agent is assigned to Lea.
- The Library Lounge's chesterfield, Garden Room's chaise/potting bench, kitchen island/fridge, garden planter and Lea's desk/bookshelf/bed are supported by house data and captures. No rendered humans are expected.
- Firefly III rules can assign matching transactions to a budget, and Jotty supports shared checklists. These modest uses do not promise YNAB/Trello feature parity or financial savings.
- The Steam source and derived cut 03 retain the Valve-account/Core-graphics note. Existing end disclosures distinguish fictional scenes, stylised art and software identifiers. There is no evidence of previously missing renderer disclaimer logic.

## Findings and recommendations

### moreau-01 · P1 · Claire/Etienne companion records; ftue-hello; lounge-tansy; gardenroom-sparrow; cut 06; film greeting

Two personal agent names and personality arrays remain in source. The names are also spoken in the greeting and appear in titles/captions. Current generic Agent/with the agent labels do not remove those identities: the supplied captures visibly retain them. The legacy beat IDs are identifiers, not public personas.

**Recommendation:** Remove companion name/personality fields and use 'the agent' in public copy and dialogue. Retain Hermes as the software product, both adults' operational jobs, voice/runtime/memory/limits and human read/edit/send checks. Keep all beat IDs unchanged.

**Evidence:** [content/families/moreau.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:28>); [content/families/moreau.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:31>); [content/families/moreau.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:50>); [content/families/moreau.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:53>); [content/families/moreau.json:267](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:267>); [content/families/moreau.json:273](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:273>); [content/families/moreau.json:378](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:378>); [content/families/moreau.json:593](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:593>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:752](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:752>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>)

### moreau-02 · P2 · lounge-tansy and gardenroom-sparrow inference wording

Both drafting captions specifically say the Core's local model writes the reply. Hub packaging supports a local backend, but also saved external-provider routes; neither the source memory=false flags nor screenshots establish the selected model. This is unverified configuration, not evidence that local inference is impossible. The existing chat-service disclosure already acknowledges a separate external channel.

**Recommendation:** Prefer the concrete supplied-notes/draft/human-check sequence. Retain an explicit local-model claim only for a verified local route; otherwise omit that inference-location detail. Keep the chat-service note and do not add automatic document access, Companion Memory or a zero-egress promise.

**Evidence:** [content/families/moreau.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:30>); [content/families/moreau.json:37](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:37>); [content/families/moreau.json:52](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:52>); [content/families/moreau.json:59](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:59>); [content/families/moreau.json:378](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:378>); [content/families/moreau.json:593](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:593>); [content/story/catalog-apps.json:419](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:419>); [../CI-Marketplace/apps/ci-hermes/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15>); [../CI-Marketplace/apps/ci-hermes/config.json:30](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:30>)

### moreau-03 · P2 · lounge-reading capability/body; derived cut 05

Sharing a novel fits Lea and Claire, but the caption unconditionally places the ebook library on the Core. Koodo's web deployment normally uses browser storage unless a server data source is selected. The inspected package enables server storage and mounts uploads, yet its notes document a local-port routing limitation. The family's installed route/data-source selection is unknown, not a demonstrated product failure.

**Recommendation:** Keep the shared reading and family's own ebook-file task. Qualify or omit the persistent Core-library claim pending storage-route/data-source proof. Do not imply Kindle subscription/catalog access, automatic sync, Pro features or protection against clearing browser storage.

**Evidence:** [content/families/moreau.json:321](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:321>); [content/families/moreau.json:340](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:340>); [content/story/catalog-apps.json:6481](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6481>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40>); [../CI-Marketplace/apps/koodo-reader/README.md:81](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:81>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:722](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:722>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:574](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:574>)

### moreau-04 · P2 · lounge-forms; cut 01; Claire ad; film

The title promises that Claire finds an invoice, while the caption stops at searching. 'Reads and tags the morning post' also skips supplying scans and configuring matching. The broader reusable capability says it reads every page. The visible Core is not a scanner or document-search demo; Claire's hospital job does not identify the invoice as a hospital record.

**Recommendation:** Make the invoice a household document among previously supplied scans and give the search a modest payoff, such as opening the original invoice to check it. Scope OCR/search and configured tag matching without implying flawless reading, automatic physical-post ingestion or an agent integration. Preserve the Google Drive archive-task comparison.

**Evidence:** [content/families/moreau.json:24](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:24>); [content/families/moreau.json:290](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:290>); [content/families/moreau.json:299](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:299>); [content/families/moreau.json:300](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:300>); [content/story/catalog-apps.json:3106](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:3106>); [content/story/ads.json:4581](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:4581>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:602](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:602>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:493](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:493>)

### moreau-05 · P2 · Hugo chapter title; hugo-handoff geography; author note about Hugo's room

The chapter is titled Hugo's room and the preceding stops show the platform bed, but hugo-handoff resolves to the upholstered bed in the Primary Bedroom. Full desktop/mobile frame 20 confirms the different room. The handoff caption itself is location-neutral, so the contradiction is the chapter's implied location, not the absence of a rendered person or laptop.

**Recommendation:** Use a chapter title about Hugo's game contribution rather than claiming every stop is his room. Keep the handoff location-neutral and correct the author note's scope. Preserve the existing anchor/camera; do not rename the primary bedroom as Hugo's or invent a new room-sharing arrangement.

**Evidence:** [content/families/moreau.json:116](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:116>); [content/families/moreau.json:729](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:729>); [content/families/moreau.json:768](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:768>); [content/families/moreau.json:924](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:924>); [content/families/moreau.bake.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.bake.json:28>); [content/families/moreau.bake.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.bake.json:30>); [content/houses/modernhouse1.json:2114](</home/liam/devel/ci/CI-Virtual-Home/content/houses/modernhouse1.json:2114>); [content/houses/modernhouse1.json:2275](</home/liam/devel/ci/CI-Virtual-Home/content/houses/modernhouse1.json:2275>); [content/houses/modernhouse1.json:2298](</home/liam/devel/ci/CI-Virtual-Home/content/houses/modernhouse1.json:2298>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:1546](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:1546>)

### moreau-06 · P2 · gardenroom-repos; hugo-handoff; outro-street; cut 02 and Etienne ad

The door vignette says Etienne keeps 'the fix' with the issue, but the outro still gives him a door to fix. It is unclear whether that is a proposed patch or completed repair. Hugo's export jumps straight to a pull request, omitting the repository contribution step. 'Before lunch' follows earlier after-school moments without marking a different day; this is an unmarked time shift, not proof that these separate vignettes cannot coexist.

**Recommendation:** Choose a consistent open-issue/proposed-patch state or completed-fix payoff, and carry it into the existing close. For the lantern, briefly establish adding the exported model to a branch before Etienne reviews/merges it. Drop the unnecessary lunch deadline or make the separate moment clear. Do not promise an automatic Blockbench/JupyterLab/Forgejo integration, CI build or tested game result.

**Evidence:** [content/families/moreau.json:340](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:340>); [content/families/moreau.json:561](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:561>); [content/families/moreau.json:660](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:660>); [content/families/moreau.json:768](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:768>); [content/families/moreau.json:908](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:908>); [content/story/catalog-apps.json:7000](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7000>); [content/story/ads.json:4661](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:4661>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:632](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:632>)

### moreau-07 · P2 · closing.body and existing CTA

The closing asks readers to browse the Hub store and pick apps, but its authored button opens the Core product page. The street close focuses on Etienne/Lea; Claire's paperwork and Hugo's contribution could also inform a warmer family payoff.

**Recommendation:** Lead naturally to the existing See Companion Core button and retain its destination/label. Echo the family's shared work, play and school benefits without promising configured storage for every app. Keep app exploration in existing links, with no extra signoff typed into the closing.

**Evidence:** [content/families/moreau.json:908](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:908>); [content/families/moreau.json:914](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:914>); [content/families/moreau.json:916](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:916>)

### moreau-08 · P2 · hugo-play; cut 03; Hugo ad; selected film

The particular Core/game/browser combination remains unverified. This is not a missing-caveat finding: popup.note is present verbatim in cut 03's per-part note, and parent reconciliation confirms the renderer carries source card notes. The bed-only picture proves neither an installed game nor successful streaming; an ad manifest's shorter fields also do not establish that the renderer drops the caveat.

**Recommendation:** Retain the Valve-account/graphics note and home-network scope. If narrowing the success assertion, describe Hugo trying a compatible installed game in a supported browser. Verify actual hardware/browser/game compatibility only before a stronger deployment claim, without adding performance, library-size or savings promises.

**Evidence:** [content/families/moreau.json:695](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:695>); [content/families/moreau.json:700](</home/liam/devel/ci/CI-Virtual-Home/content/families/moreau.json:700>); [content/story/catalog-apps.json:6878](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6878>); [../CI-Marketplace/apps/steam-headless/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/steam-headless/docker-compose.json:9>); [../CI-Marketplace/apps/steam-headless/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/steam-headless/docker-compose.json:15>); [reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:668](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:668>); [content/story/ads.json:4741](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:4741>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:1384](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/frames.json:1384>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A delivery for the library lounge | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the arrival and intended lounge destination without claiming an animated delivery. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the shared setup task and distinguish described unpacking from visible props. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the approved setup wording and interaction order. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the ordered phone example. |
| 05 `ftue-pick` | Paperwork for Claire, code for Etienne | [Paperless-ngx](https://hub.ci.computer/store/paperless), [Forgejo](https://hub.ci.computer/store/forgejo) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep product names and the internet note; clarify supplying scans at the later document stop. |
| 06 `ftue-hello` | Claire names her agent Tansy | [Hermes](https://hub.ci.computer/store/ci-hermes) | Claire | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use a generic agent greeting while preserving the existing chat-service note and owner ID. |
| 07 `lounge-forms` | Claire finds an invoice | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Claire | scan and file your paperwork; it reads every page, tags it and makes it searchable | The Library Lounge; close view of core | core; caption navigation only | Revise | Specify saved household scans, open the found original and narrow the blanket reading/tagging claim. |
| 08 `lounge-reading` | Lea and Claire share a novel | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Lea | read ebooks in your browser, with notes and highlights; your library lives on your Core | The Library Lounge; wide view of chesterfield sofa | chesterfield sofa; caption navigation only | Verify | Keep shared reading and qualify/omit the storage assertion; preserve Kindle as an own-file reading comparison. |
| 09 `lounge-tansy` | The dentist gets an answer | [Hermes](https://hub.ci.computer/store/ci-hermes) | Claire | an agent that connects to chat apps, email and more from one self-hosted app | The Library Lounge; medium view of chesterfield sofa | chesterfield sofa; caption navigation only | Revise | Use the generic agent, retain Claire's read/send check and channel disclosure, and scope inference wording. |
| 10 `lounge-week` | Claire reschedules her rota review | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Claire | plan your day, track time and run a Pomodoro timer | The Library Lounge; medium view of room | room; caption navigation only | Keep | Keep Claire adjusting her own review block; avoid adding confidential staff details or promising hospital-system sync. |
| 11 `kitchen-budget` | A rule for lunch spending | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Claire | track accounts, budgets, bills and savings goals, with rules that sort your transactions | The kitchen; medium view of kitchen island | kitchen island; caption navigation only | Keep | Keep the YNAB task mapping; have her check a match if adding detail, without bank-sync, advice or savings claims. |
| 12 `kitchen-dns` | Fewer ads beside the cake recipe | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Etienne | block ads, trackers and bad domains at the DNS level for devices on your network | The kitchen; medium view of counter run | counter run; caption navigation only | Keep | Keep the device-specific explanation and NextDNS mapping; do not expand it into all traffic staying local. |
| 13 `kitchen-list` | The pesto jar joins the list | [Jotty](https://hub.ci.computer/store/jotty) | Hugo | lightweight checklists and notes with Kanban boards and sharing | The kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep a shared family checklist that Claire opens before shopping; do not imply public sharing or automatic grocery detection. |
| 14 `gardenroom-repos` | A door sticks in Etienne’s game | [Forgejo](https://hub.ci.computer/store/forgejo) | Etienne | host your own git repositories, issues and pull requests on your Core | Etienne in the Garden Room; medium view of chaise lounge | chaise lounge; caption navigation only | Revise | Call it a proposed fix or make the later payoff consistent; retain human programming and task-scoped GitHub mapping. |
| 15 `gardenroom-sparrow` | A note for the playtesters | [Hermes](https://hub.ci.computer/store/ci-hermes) | Etienne | an agent that connects to chat apps, email and more from one self-hosted app | Etienne in the Garden Room; medium view of room | room; caption navigation only | Revise | Use a generic agent, retain supplied notes and human review, and omit or qualify the unverified inference route. |
| 16 `gardenroom-model` | Three caves to show Hugo | [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Etienne | write and run notebooks, code and data in a browser, on your Core | Etienne in the Garden Room; wide view of room | room; caption navigation only | Keep | Keep his own generator and three seeds; imply the same generator/version if explaining reproducibility, without adding an integration. |
| 17 `garden-plants` | Watering joins the household board | [Donetick](https://hub.ci.computer/store/donetick) | Etienne | assign and track household chores and recurring tasks, with NFC tag completion | In the front garden; medium view of planter | planter; caption navigation only | Keep | Keep the manual watering/completion story; add no NFC hardware or irrigation automation. |
| 18 `hugo-play` | Hugo opens his Steam library | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Hugo | run Steam on your Core and play it in a browser on a screen in the house | Hugo’s room; medium view of platform bed | platform bed; caption navigation only | Verify | Retain the note and home-network scope; frame an attempt with a compatible game rather than certifying this device. |
| 19 `hugo-model` | Hugo models the game’s lantern | [Blockbench](https://hub.ci.computer/store/blockbench) | Hugo | model low-poly 3D art in your browser | Hugo’s room; wide view of room | room; caption navigation only | Keep | Keep modelling/export; do not imply that opening Blockbench automatically installs the lantern in the game. |
| 20 `hugo-handoff` | Hugo sends his father the lantern | [Forgejo](https://hub.ci.computer/store/forgejo) | Hugo | host your own git repositories, issues and pull requests on your Core | Hugo’s room; close view of upholstered bed | upholstered bed; caption navigation only | Revise | Broaden the chapter title, keep location neutral, mention the repository contribution and retain human review without a new scene. |
| 21 `lea-notes` | Lea writes the last line herself | [Obsidian](https://hub.ci.computer/store/obsidian) | Lea | the Obsidian note app in your browser; notes stay as local Markdown files | Lea’s room; medium view of kids desk | kids desk; caption navigation only | Keep | Keep her authorship and Markdown wording; do not add an agent to complete the poem. |
| 22 `lea-saved-article` | What makes a balloon rise? | [Readeck](https://hub.ci.computer/store/readeck) | Lea | save articles to read later; the saved copies live on your Core, not in a hosted bookmarking service | Lea’s room; close view of low bookshelf | low bookshelf; caption navigation only | Keep | Keep the prior-save premise and Instapaper task mapping; no automatic correctness or complete-site capture promise. |
| 23 `lea-menu` | Lea checks her dinner menu | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Lea | translate text and documents on your own Core | Lea’s room; medium view of house bed | house bed; caption navigation only | Keep | Keep her writing first and checking second. Prefer 'once the required models are installed' to a permanent downloaded-once guarantee if tightening copy. |
| 24 `outro-street` | A game and a science project | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Revise | Carry one consistent game-work state into a warm household close and invite readers to the existing Core button. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A delivery for the library lounge

`ftue-delivery` · **Keep**

**Current caption:** Etienne carries the parcel in from the porch. Claire clears the console in the Library Lounge for the Companion Core.

| Check | Assessment |
| --- | --- |
| Character | Etienne carrying the parcel while Claire clears a place is natural cooperation. |
| App | Arrival is setup, not software operation. |
| Scene | Frame 01 shows the entry route; the Core is subsequently on the lounge console. |
| Issue | No editorial contradiction; people and carrying are narrated. |
| Recommendation | Keep the arrival and intended lounge destination without claiming an animated delivery. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Lea reads the guide aloud while Hugo lifts the Core out.

| Check | Assessment |
| --- | --- |
| Character | Lea reading the guide while Hugo lifts the Core is plausible for twelve and seventeen. |
| App | The established four-item setup inventory fits. |
| Scene | Frame 02 shows the Core on the console; unpacking is offscreen narration. |
| Issue | No age/role mismatch or app capability claim. |
| Recommendation | Keep the shared setup task and distinguish described unpacking from visible props. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Hugo plugs in the cable and Lea presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | The siblings share practical setup. |
| App | Uses the established power/startup sequence. |
| Scene | Frame 03 shows the console Core; Wi-Fi is not visually proven. |
| Issue | No editorial contradiction. |
| Recommendation | Keep the approved setup wording and interaction order. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** Etienne opens the Wi-Fi settings on his phone, joins the Core’s own network, and then chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Etienne handling phone Wi-Fi setup is appropriate. |
| App | Core network precedes home-network selection. |
| Scene | Frame 04 and phone illustration give setup context. |
| Issue | The network rows illustrate steps rather than a live connection. |
| Recommendation | Keep the ordered phone example. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/04-mobile.jpg>) |

### 05 · Paperwork for Claire, code for Etienne

`ftue-pick` · **Keep**

**Current caption:** Claire picks Hermes in the Companion Hub store. The family adds Paperless-ngx for the post and Forgejo for Etienne’s game.

| Check | Assessment |
| --- | --- |
| Character | Household post for Claire and the game repository for Etienne have later uses. |
| App | Hermes, Paperless-ngx and Forgejo are appropriate choices. |
| Scene | Frame 05 shows the Core and illustrative Hub list. |
| Issue | Installation alone does not establish scanner ingestion or imported repositories. |
| Recommendation | Keep product names and the internet note; clarify supplying scans at the later document stop. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/05-mobile.jpg>) |

### 06 · Claire names her agent Tansy

`ftue-hello` · **Revise**

**Current caption:** Claire sends Tansy a first message. Her new agent replies from the Core on the console.

**Agent dialogue (current source):** Good morning, Claire. This is Tansy. Where shall we start?

| Check | Assessment |
| --- | --- |
| Character | Claire's first message is a natural introduction. |
| App | Hermes suits reviewed message drafts. |
| Scene | Frame 06 visibly retains the named title beside the Core despite generic agent labeling. |
| Issue | Personal naming and greeting identity remain. |
| Recommendation | Use a generic agent greeting while preserving the existing chat-service note and owner ID. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/06-mobile.jpg>) |

### 07 · Claire finds an invoice

`lounge-forms` · **Revise**

**Current caption:** Claire used Google Drive for scans. Now Paperless-ngx reads and tags the morning post on her Core. She searches for the invoice.

| Check | Assessment |
| --- | --- |
| Character | Finding a household invoice is plausible for Claire without making it hospital work. |
| App | Paperless-ngx fits supplied scans, OCR and search. |
| Scene | Full frame 07 shows the Core/console, not a scanner or invoice screen. |
| Issue | The finding promised by the title stops at a search in the caption. |
| Recommendation | Specify saved household scans, open the found original and narrow the blanket reading/tagging claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/07-mobile.jpg>) |

### 08 · Lea and Claire share a novel

`lounge-reading` · **Verify**

**Current caption:** After school, Lea and Claire share the chesterfield and one novel. Koodo Reader opens the family’s ebooks in a browser, from a library that sits on the Core.

| Check | Assessment |
| --- | --- |
| Character | Lea and Claire reading a novel together is warm and age-appropriate. |
| App | Own-file reading fits; Core-library persistence needs configuration. |
| Scene | Full frame 08 confirms the chesterfield; no ebook device or library interface is shown. |
| Issue | Persistent Core storage is asserted without installed data-source proof. |
| Recommendation | Keep shared reading and qualify/omit the storage assertion; preserve Kindle as an own-file reading comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/08-mobile.jpg>) |

### 09 · The dentist gets an answer

`lounge-tansy` · **Revise**

**Current caption:** The dentist asks Claire to confirm a time. She tells Tansy yes, and Tansy writes the reply on the Core’s local model. Claire reads it, then sends it herself.

**Agent dialogue (current source):** Here is the draft for the dentist. Please read it first.

| Check | Assessment |
| --- | --- |
| Character | Claire confirms her own appointment and retains control of sending. |
| App | A supplied-notes draft fits Hermes; model routing is unverified. |
| Scene | Frame 09 shows the chesterfield, not a dentist message or model output. |
| Issue | Named identity and a specific local-model claim remain. |
| Recommendation | Use the generic agent, retain Claire's read/send check and channel disclosure, and scope inference wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/09-mobile.jpg>) |

### 10 · Claire reschedules her rota review

`lounge-week` · **Keep**

**Current caption:** The staff meeting moves to Monday. Claire shifts her review time in Super Productivity and leaves the rest of the morning free for the meeting.

| Check | Assessment |
| --- | --- |
| Character | Planning time for a rota review fits a hospital administrator. |
| App | Super Productivity fits personal task/time planning. |
| Scene | Frame 10 shows the Library Lounge; the room anchor does not claim a desk. |
| Issue | No calendar integration or automatic rescheduling of colleagues is claimed. |
| Recommendation | Keep Claire adjusting her own review block; avoid adding confidential staff details or promising hospital-system sync. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/10-mobile.jpg>) |

### 11 · A rule for lunch spending

`kitchen-budget` · **Keep**

**Current caption:** At the island, Claire sets a rule in Firefly III. It sorts lunch transactions into the right budget in her ledger on the Core.

| Check | Assessment |
| --- | --- |
| Character | Claire managing household lunch spending is reasonable. |
| App | Firefly III rules support assigning matching transactions to a chosen budget. |
| Scene | Frame 11 shows the island as household context, not a working ledger. |
| Issue | The rule is plausible; transaction input and configured criteria are premises. |
| Recommendation | Keep the YNAB task mapping; have her check a match if adding detail, without bank-sync, advice or savings claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/11-mobile.jpg>) |

### 12 · Fewer ads beside the cake recipe

`kitchen-dns` · **Keep**

**Current caption:** Lea spots fewer ads on her recipe page. Etienne explains that her tablet uses Pi-hole on the Core for DNS. It blocks domains on its lists.

| Check | Assessment |
| --- | --- |
| Character | Etienne explaining the tablet setup to Lea is supportive. |
| App | The body correctly limits Pi-hole to that device's DNS and listed domains. |
| Scene | Frame 12 shows kitchen/counter context; the tablet/page is narrated. |
| Issue | No universal ad-removal or parental-safety claim. |
| Recommendation | Keep the device-specific explanation and NextDNS mapping; do not expand it into all traffic staying local. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/12-mobile.jpg>) |

### 13 · The pesto jar joins the list

`kitchen-list` · **Keep**

**Current caption:** The pesto jar is empty again. Hugo adds it to the family’s Jotty list, and Claire sees the new line before she leaves for the shops.

| Check | Assessment |
| --- | --- |
| Character | Hugo helping with shopping fits a seventeen-year-old family member. |
| App | Jotty supports shared checklists; Trello is a task-level comparison. |
| Scene | Frame 13 is fridge/counter context; no visible jar or app update is required by the illustration. |
| Issue | The family checklist is a reasonable sharing premise, not proof of permissions or notifications. |
| Recommendation | Keep a shared family checklist that Claire opens before shopping; do not imply public sharing or automatic grocery detection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/13-mobile.jpg>) |

### 14 · A door sticks in Etienne’s game

`gardenroom-repos` · **Revise**

**Current caption:** A playtester finds a door that won’t open. From the chaise, Etienne logs the bug in Forgejo and keeps the fix alongside it on the Core.

| Check | Assessment |
| --- | --- |
| Character | Bug tracking is directly relevant to Etienne's programming work. |
| App | Forgejo fits an issue and linked proposed branch changes. |
| Scene | Full frame 14 confirms the chaise/Garden Room; no real broken physical door is claimed. |
| Issue | The fix's completion state is unclear against the closing. |
| Recommendation | Call it a proposed fix or make the later payoff consistent; retain human programming and task-scoped GitHub mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/14-mobile.jpg>) |

### 15 · A note for the playtesters

`gardenroom-sparrow` · **Revise**

**Current caption:** By the potting bench, Etienne sends Sparrow two lines of notes. Sparrow drafts a message using the Core’s local model. Etienne reads, edits and sends it himself.

**Agent dialogue (current source):** The playtest note is ready. Please read it, then send it.

| Check | Assessment |
| --- | --- |
| Character | Etienne supplies notes and edits/sends the playtest message himself. |
| App | Hermes drafting fits; configured local inference is unverified. |
| Scene | Full frame 15 shows the Garden Room; its bench exists in house data but is outside this close framing. |
| Issue | Personal agent identity and model-location assertion remain. |
| Recommendation | Use a generic agent, retain supplied notes and human review, and omit or qualify the unverified inference route. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/15-mobile.jpg>) |

### 16 · Three caves to show Hugo

`gardenroom-model` · **Keep**

**Current caption:** Etienne tests his cave generator in a JupyterLab notebook on the Core. He picks three seeds so Hugo can try the same caves.

| Check | Assessment |
| --- | --- |
| Character | Testing a procedural generator and sharing seeds fits Etienne; inviting Hugo is coherent. |
| App | JupyterLab can run authored notebook code; it is not a game asset generator by itself. |
| Scene | Frame 16 shows Garden Room seating, not a notebook or caves. |
| Issue | No automatic connection to Steam, Blockbench or Forgejo is established. |
| Recommendation | Keep his own generator and three seeds; imply the same generator/version if explaining reproducibility, without adding an integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/16-mobile.jpg>) |

### 17 · Watering joins the household board

`garden-plants` · **Keep**

**Current caption:** In the front garden, Etienne sets a recurring watering job in Donetick. Hugo ticks it off after school, and Claire sees it done.

| Check | Assessment |
| --- | --- |
| Character | Etienne, Hugo and Claire share household care rather than a stereotyped chore role. |
| App | Donetick fits a recurring watering task and checked completion. |
| Scene | Frame 17 shows the front planter/garden. |
| Issue | Checking a task does not water plants or prove notifications. |
| Recommendation | Keep the manual watering/completion story; add no NFC hardware or irrigation automation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/17-mobile.jpg>) |

### 18 · Hugo opens his Steam library

`hugo-play` · **Verify**

**Current caption:** From his bed, Hugo opens Steam in a browser. Steam Headless runs the session on the Core, where his games are installed.

| Check | Assessment |
| --- | --- |
| Character | Gaming fits Hugo and complements his creative contribution. |
| App | Browser streaming is supported, with existing account/graphics qualifications. |
| Scene | Full frame 18 shows his platform-bed room; no laptop, screen or game session is rendered. |
| Issue | Installed hardware/game/browser compatibility remains unknown; the caveat is present in source and cut 03. |
| Recommendation | Retain the note and home-network scope; frame an attempt with a compatible game rather than certifying this device. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/18-mobile.jpg>) |

### 19 · Hugo models the game’s lantern

`hugo-model` · **Keep**

**Current caption:** Cross-legged on the platform bed, Hugo shapes a low-poly lantern in Blockbench for his father’s game. The Core serves the editor, which opens in his browser.

| Check | Assessment |
| --- | --- |
| Character | Hugo modelling a low-poly lantern fits his age and interest in his father's game. |
| App | Blockbench fits browser low-poly modelling/export. |
| Scene | Frame 19 continues the platform-bed room; the model/browser is narrated. |
| Issue | The text correctly separates serving the editor from where exported files are stored. |
| Recommendation | Keep modelling/export; do not imply that opening Blockbench automatically installs the lantern in the game. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/19-mobile.jpg>) |

### 20 · Hugo sends his father the lantern

`hugo-handoff` · **Revise**

**Current caption:** Hugo exports his lantern and opens a pull request in Forgejo. Etienne reviews the model and merges the change before lunch.

| Check | Assessment |
| --- | --- |
| Character | Hugo contributing and Etienne reviewing/merging is a credible family project. |
| App | Forgejo review/merge fits once the model is committed to a contribution branch. |
| Scene | Full desktop/mobile frame 20 and bake show the Primary Bedroom's upholstered bed, not Hugo's platform bed. |
| Issue | Chapter location, export-to-PR shortcut and unmarked before-lunch jump need clarity. |
| Recommendation | Broaden the chapter title, keep location neutral, mention the repository contribution and retain human review without a new scene. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/20-mobile.jpg>) |

### 21 · Lea writes the last line herself

`lea-notes` · **Keep**

**Current caption:** Stuck on a poem’s last line, Lea tries three endings in Obsidian and keeps the one that rhymes. Her notes are plain Markdown files on the Core.

| Check | Assessment |
| --- | --- |
| Character | Lea tries and chooses her own poem ending. |
| App | The packaged Obsidian browser-accessible app and local Markdown vault fit ordinary notes. |
| Scene | Full frame 21 confirms her desk; no generated poem or editor screen is shown. |
| Issue | No agent, proprietary AI or open-source licence claim is made. |
| Recommendation | Keep her authorship and Markdown wording; do not add an agent to complete the poem. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/21-mobile.jpg>) |

### 22 · What makes a balloon rise?

`lea-saved-article` · **Keep**

**Current caption:** Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core.

| Check | Assessment |
| --- | --- |
| Character | A saved science article supports Lea's homework. |
| App | Readeck fits reopening a copy saved earlier. |
| Scene | Frame 22 shows the bookshelf; the balloon is the article topic, not a missing physical balloon prop. |
| Issue | The text already says the copy was saved; it does not promise recovery of an unsaved/deleted page. |
| Recommendation | Keep the prior-save premise and Instapaper task mapping; no automatic correctness or complete-site capture promise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/22-mobile.jpg>) |

### 23 · Lea checks her dinner menu

`lea-menu` · **Keep**

**Current caption:** On her bed, Lea writes Saturday’s dinner menu in Italian for the family, then checks it in LibreTranslate. Its language models were downloaded once, and the Core does the work.

| Check | Assessment |
| --- | --- |
| Character | Writing a menu for the family is a suitable language exercise, with no cultural biography implied. |
| App | LibreTranslate fits a machine-translation check; package defaults include Italian. |
| Scene | Frame 23 shows her house-shaped bed; no cooking or restaurant scene is needed. |
| Issue | Installed language selection is not tested, and translation is not proof of correctness. |
| Recommendation | Keep her writing first and checking second. Prefer 'once the required models are installed' to a permanent downloaded-once guarantee if tightening copy. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/23-mobile.jpg>) |

### 24 · A game and a science project

`outro-street` · **Revise**

**Current caption:** Etienne has a door to fix. Lea has a balloon to explain. His code and her article are both on the Companion Core downstairs.

| Check | Assessment |
| --- | --- |
| Character | The game and science interests fit, with room to echo all four people's benefits. |
| App | No new app action is required. |
| Scene | Frame 24 shows the exterior and is an appropriate closing setting. |
| Issue | The open door-fix statement is unclear after the earlier saved fix, and the final invitation leads to a different destination. |
| Recommendation | Carry one consistent game-work state into a warm household close and invite readers to the existing Core button. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/24-mobile.jpg>) |

## Closing review

**Current closing:** Keep paperwork, game projects and articles for school on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The exterior has an open door-fix task after a saved fix, and closing.body invites a store visit while the authored button opens Companion Core.

**Recommendation:** Use one consistent project state, echo the household's work/play/school benefits and lead to the existing See Companion Core button. Preserve the destination and leave the signoff to the engine.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Claire finds an invoice

`moreau-scene-01-lounge-forms` · 15.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lounge-forms | Claire used Google Drive for scans. Now Paperless-ngx reads and tags the morning post on her Core. She searches for the invoice. | Paperless-ngx, alternative to Google Drive | — |

**Issue:** The exact hook promises an invoice found; the part stops at searching and skips supplying scans. No per-part note is present.

**Recommendation:** Give Claire a household-scan search payoff and original-document check. Keep Paperless-ngx/Google Drive chips, Core CTA and scripted-scene disclosure.

### 02 · A door sticks in Etienne’s game

`moreau-scene-02-gardenroom-repos` · 17.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| gardenroom-repos | A playtester finds a door that won’t open. From the chaise, Etienne logs the bug in Forgejo and keeps the fix alongside it on the Core. | Forgejo, alternative to GitHub | — |

**Issue:** The cut's completed-sounding fix needs to match the full tour's still-unfixed door.

**Recommendation:** Make the branch a proposed fix or keep a consistent completed-fix payoff. Preserve the chaise, Forgejo/GitHub task mapping, download end and existing disclosures.

### 03 · Hugo opens his Steam library

`moreau-scene-03-hugo-play` · 15.47 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| hugo-play | From his bed, Hugo opens Steam in a browser. Steam Headless runs the session on the Core, where his games are installed. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |

**Issue:** The per-part note explicitly retains Valve-account and Core-graphics restrictions. The particular game/hardware/browser remains unverified.

**Recommendation:** Keep the note/chips/Core end; describe trying a compatible game if narrowing the success assertion. Do not claim disclaimer propagation was missing.

### 04 · What makes a balloon rise?

`moreau-scene-04-lea-saved-article` · 15.00 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lea-saved-article | Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core. | Readeck, alternative to Instapaper | — |

**Issue:** Lea's previously saved article and homework purpose are coherent; the bookshelf is contextual.

**Recommendation:** Keep Readeck/Instapaper mapping, prior-save wording and scripted download end; no live retrieval or scientific correctness certification.

### 05 · Lea and Claire share a novel

`moreau-scene-05-lounge-reading` · 17.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lounge-reading | After school, Lea and Claire share the chesterfield and one novel. Koodo Reader opens the family’s ebooks in a browser, from a library that sits on the Core. | Koodo Reader, alternative to Kindle | — |

**Issue:** The warm shared-reading hook works, but the exact part asserts a Core library with no data-source qualification.

**Recommendation:** Retain the novel and own-file reading while qualifying/omitting persistent Core storage. Keep the Kindle task comparison, Core CTA and disclosures.

### 06 · The dentist gets an answer

`moreau-scene-06-lounge-tansy` · 18.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lounge-tansy | The dentist asks Claire to confirm a time. She tells Tansy yes, and Tansy writes the reply on the Core’s local model. Claire reads it, then sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** Personal identity and specific local-model wording remain. The corrected per-part note does preserve the external chat-service disclosure.

**Recommendation:** Use a generic agent and scoped draft/review/send wording. Retain Hermes, the existing note, download destination and product attribution.

### 07 · Claire reschedules her rota review

`moreau-scene-07-lounge-week` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| lounge-week | The staff meeting moves to Monday. Claire shifts her review time in Super Productivity and leaves the rest of the morning free for the meeting. | Super Productivity, alternative to Todoist | — |

**Issue:** Claire moving her own review block fits her job and Super Productivity; no hospital calendar integration is stated.

**Recommendation:** Keep the personal-planning/Todoist task comparison, Core end and scripted disclosure; do not claim the app reschedules colleagues.

### 08 · A rule for lunch spending

`moreau-scene-08-kitchen-budget` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-budget | At the island, Claire sets a rule in Firefly III. It sorts lunch transactions into the right budget in her ledger on the Core. | Firefly III, alternative to YNAB | — |

**Issue:** The Firefly III rule is supported for transactions that meet configured triggers. No bank import or saving figure is promised.

**Recommendation:** Keep the chosen lunch-budget task and existing YNAB/download end. A checked sample match can supply a human check if copy is refined.

### 09 · Fewer ads beside the cake recipe

`moreau-scene-09-kitchen-dns` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-dns | Lea spots fewer ads on her recipe page. Etienne explains that her tablet uses Pi-hole on the Core for DNS. It blocks domains on its lists. | Pi-hole, alternative to NextDNS | — |

**Issue:** The exact text limits Pi-hole to the tablet's DNS and domains on its lists.

**Recommendation:** Keep the explanation, NextDNS task mapping, Core CTA and scripted disclosure; add no all-ad, all-device or safety guarantee.

### 10 · The pesto jar joins the list

`moreau-scene-10-kitchen-list` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-list | The pesto jar is empty again. Hugo adds it to the family’s Jotty list, and Claire sees the new line before she leaves for the shops. | Jotty, alternative to Trello | — |

**Issue:** Hugo's addition to a shared grocery list and Claire's later view fit Jotty's features.

**Recommendation:** Keep the existing Trello/download mapping and scripted end; make it a shared checklist, without implying public links, push alerts or automatic jar detection.

## Character ads

### Claire · moreau-claire

**Current hook:** Claire finds an invoice

**Current captions:** Claire used Google Drive for scans. Now Paperless-ngx reads and tags the morning post on her Core. She searches for the invoice.

**Revise:** The invoice hook/caption inherits the title/search payoff mismatch; it does not establish a real Paperless operation.

**Recommendation:** Use the revised supplied-household-scan/found-invoice action, preserving its app/chips, scripted disclosures and See Companion Core CTA.

### Etienne · moreau-etienne

**Current hook:** A door sticks in Etienne’s game

**Current captions:** A playtester finds a door that won’t open. From the chaise, Etienne logs the bug in Forgejo and keeps the fix alongside it on the Core.

**Revise:** The saved fix needs a consistent state against the family close; the chaise gives setting rather than a repository screen.

**Recommendation:** Carry a proposed-patch or consistently completed-fix state into the source caption. Preserve Forgejo/GitHub mapping and existing Core CTA.

### Hugo · moreau-hugo

**Current hook:** Hugo opens his Steam library

**Current captions:** From his bed, Hugo opens Steam in a browser. Steam Headless runs the session on the Core, where his games are installed.

**Verify:** Game/device compatibility remains unverified. The ad manifest's abbreviated fields do not establish note loss; source/card note propagation is already supported.

**Recommendation:** Retain the source hardware/account caveat and home-network task scope in regenerated views. Do not claim a tested game, frame rate, universal compatibility or savings.

### Lea · moreau-lea

**Current hook:** What makes a balloon rise?

**Current captions:** Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core.

**Keep:** The saved science-article hook and Lea's homework purpose fit; no physical balloon or app demo is expected.

**Recommendation:** Keep the prior-save premise, Readeck/Instapaper task mapping, existing Core CTA and scripted disclosures.

## Short-film selection

**Revise:** The current 90.226-second plan selects eight beats: delivery, plug-in, hello, invoice, game issue, Steam, saved article and exterior close. All four people appear through suitable tasks, but the greeting retains a personal agent identity, the invoice never reaches its titled payoff, and the door's fix status is unclear. The selected Steam source carries its account/graphics note; compatibility and finished export visibility/timing remain unverified.

**Recommendation:** Keep all eight existing selections. Apply generic-agent, invoice-payoff, consistent-game-state and closing-copy recommendations; retain source notes/chips and scripted/stylised disclosures. Do not label this plan an existing voiced master or a demonstrated game/app session.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Etienne carries the parcel in from the porch. Claire clears the console in the Library Lounge for the Companion Core. |
| ftue-plug-in | Hugo plugs in the cable and Lea presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Claire sends Tansy a first message. Her new agent replies from the Core on the console. |
| lounge-forms | Claire used Google Drive for scans. Now Paperless-ngx reads and tags the morning post on her Core. She searches for the invoice. |
| gardenroom-repos | A playtester finds a door that won’t open. From the chaise, Etienne logs the bug in Forgejo and keeps the fix alongside it on the Core. |
| hugo-play | From his bed, Hugo opens Steam in a browser. Steam Headless runs the session on the Core, where his games are installed. |
| lea-saved-article | Lea remembers an article about hot-air balloons. For her science homework, she opens the copy Readeck saved on the Core. |
| outro-street | Etienne has a door to fix. Lea has a balloon to explain. His code and her article are both on the Companion Core downstairs. |

## Recommended next update

- Remove both companion name/personality fields and public naming references, retaining Hermes, operational settings, approval behavior and all legacy beat IDs.
- Scope the specific local-model assertions and Koodo's persistent Core-library claim to verified configuration; keep messaging-service boundaries and own-file reading.
- Give Claire's invoice search a modest household-document payoff and narrow inherited blanket OCR/tagging wording.
- Broaden Hugo's chapter title to cover his game contribution while keeping the primary-bedroom handoff location neutral and leaving anchors/cameras untouched.
- Clarify proposed versus completed door work and the lantern's repository handoff. Drop the unnecessary lunch deadline or mark a separate moment without inventing a new family event.
- Retain Steam's existing note; do not duplicate the prior export-omission mistake. Installed device/game compatibility remains Verify.
- Align the warm closing invitation with its Core button. Parent-owned regeneration can then update the ten cuts, ads, film plan and timing; a source review does not approve rendered media.

## Product evidence

- [Paperless-ngx basic usage](https://docs.paperless-ngx.com/usage/): Documents must be supplied to the archive; OCR, configurable matching and document search are supported. Does not prove a scanner connection, matching setup, perfect OCR or this invoice retrieval.

- [Koodo Reader Docker deployment](https://koodoreader.com/en/document/deploy-docker): Browser-cache storage is the default. Persistent server storage requires a configured/selected data source and appropriate access/origins. Does not establish this family's installed storage route.

- [Hermes upstream provider selection](https://raw.githubusercontent.com/NousResearch/hermes-agent/main/README.md): Provider/model choice and a messaging gateway are separate configuration choices. The upstream agent alone does not establish CI-Hermes's selected inference route; local package evidence supplies the Hub-specific possibilities.

- [Forgejo pull requests and Git flow](https://forgejo.org/docs/latest/user/collaboration/pull-requests-and-git-flow/): Pull requests collect branch changes and support human review/merge. Does not turn a model export into a committed contribution, verify game compatibility or establish a successful game build.

- [Firefly III rule engine](https://raw.githubusercontent.com/firefly-iii/docs/main/docs/docs/how-to/firefly-iii/features/rules.md): Configured triggers can change a transaction's budget/category. This supports Claire's sorting task; it does not imply automatic bank import, a correct rule for every lunch, advice or savings.

- [Jotty upstream features](https://github.com/fccview/jotty): Personal checklists, notes, Kanban projects and sharing with instance users are supported. Does not prove this family's accounts, sharing permissions or live updates.

- [Steam Headless upstream](https://github.com/Steam-Headless/docker-steam-headless): Supports browser streaming with audio and describes GPU support. Does not establish a particular Core, installed game, browser or performance; the tour's hardware/account note remains appropriate.

## Limits

- Phase two is read-only except this assigned Moreau audit JSON. Moreau production source, bake, house/plan, apps, scenes, interactions, generated manifests, media and Desktop captures were not edited. Phase-one Brennan–Merrow files were frozen before this review; parent owns later refinements/regeneration.
- Read content/families/moreau.json and .bake.json in full, modernhouse1 house/plan, relevant catalog/app-media, relevant app-story TSV rows and targeted sibling package files. This older family source has no member profile.bio records, family.home/day outline or per-beat detail blocks; the role/job/age records, story, dialogue and all author notes were reviewed rather than inventing absent profile/day text.
- Visually inspected both complete 24-stop sheets: /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/moreau-desktop.jpg and moreau-mobile.jpg.
- Also inspected full images under /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/moreau/: 07-desktop.jpg, 08-desktop.jpg, 14-desktop.jpg, 15-mobile.jpg, 18-desktop.jpg, 20-desktop.jpg, 20-mobile.jpg and 21-mobile.jpg.
- Read frames.json: all 48 base desktop/mobile views are shown, with no recorded horizontal overflow or target overlap, zero demo pins and no More panels. These metrics support the captured 1280x720/390x844 layouts, not every camera transition, hidden mesh, app setup or release. Editorial Keep is independent of automation status.
- No dedicated prop/app demos exist here. Navigation changes tour UI; there are no More panels in this family's source/captures. People and their phones/laptops may be narrated offscreen. Their absence is not a failed human render; the different physical bed at handoff is a separate, evidenced room issue.
- The corrected script-snapshot.json was used, including each part's note/chips and end. In particular cut 03 contains Steam's account/graphics note and cut 06 contains the chat-service note. Missing note fields in a shorter ad listing do not establish missing renderer logic.
- All ten derived cuts and four current character ads were covered. Their plans run about 15–18.27 seconds; they are not independent voiced 18-second UnCloud masters. The eight-part film plan is 90.226 seconds; the bake uses estimated durations and voiceSha=null. No audio/video master was rendered or watched.
- Batch 03 existing-media.json was an empty array at review time: no local Moreau master was available through that inventory. This does not certify that no media exists elsewhere.
- Seven relevant primary sources were checked. Sibling package configurations and dated catalog/QA metadata describe possibilities, not the installed family device. Koodo's selected storage route, actual agent provider and Steam's hardware/browser/game remain unverified; none was called an inherent app failure.
- The Koodo package enables server storage and binds uploads but documents a local-port API-routing limitation. CI-Hermes package supports Hub inference/provider configuration; memory=false does not certify a local model or zero messaging traffic. LibreTranslate's inspected language default includes Italian, but the actual installed language selection was not tested.
- Media metadata supplies a Forgejo home-page capture and Pi-hole login image, not this family's repository/DNS operation; most other relevant app shots are null/rejected. App-story directory examples can be separate tasks in other homes and were not transplanted into these scenes.
- Existing service mappings only were considered. Hub listing price does not establish total hardware, hosting, licences or provider cost. No savings figures, automatic integrations, hospital data access, cultural biography, household conflict or digital persona is recommended.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/moreau-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/moreau-mobile.jpg>)
