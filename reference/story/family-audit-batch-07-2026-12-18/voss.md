> Historical audit: recommendations are implemented in the [current voss script](../family-copy-update-batch-07-2026-12-18/voss.md). Screenshots below are preserved from the pre-update packet; current Desktop files contain fresh captures.

# Voss · Corner Penthouse · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The family story connects Esperanza's legal practice, Takumi's bike shop and the teenagers' schoolwork and leisure without requiring new household facts. The occupied penthouse rooms, desks, hearth and terrace support the settings. Preserve the apps, scenes and controls. Remove digital personas from profiles, captions, dialogue and detail copy; clarify photo-file access and approval, correct Habitica task instructions, and distinguish folder organisation from access control. Collabora hosting, image-generation setup, tldraw deployment/licensing and notification routes remain Verify. The closing invitation needs to match its Core button.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Corner Penthouse |
| Family / source variant | Voss · voss |
| Estimated construction comparison | $230,000; approximately 134 m² / 1,447 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | One Companion Core for a solicitor, a bike shop owner and two teens. |
| Current family introduction | Esperanza runs her family-law practice from a standing desk. Takumi keeps the bike shop's books in the library nook, two floors above the shop. Anouk games in the long living room, and Yara has a bedroom of her own. One Companion Core stands on the living room console. |
| Source | [content/families/voss.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json) |
| Camera lock | [content/families/voss.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/voss.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=corner-penthouse&family=voss) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Esperanza | 47 / parent | family-law solicitor with her own practice | Esperanza runs her family-law practice from a standing desk. Her client folders sit in Nextcloud on the Core, and Paprika drafts first summaries that she checks line by line. |
| Takumi | 45 / parent | runs the bike shop in the building | Takumi runs the bike shop in the building and keeps its books at the writing desk in the library nook. Matcha sorts the shop's product photos by part number, and he checks the folders himself. |
| Anouk | 16 / teen | sixth form | Anouk plays from the sofa in the long living room, on a laptop in her lap. She turns her revision into quests and builds her playlists from the family's music files. |
| Yara | 14 / teen | secondary school | Yara has the bedroom at the end of the hall. She checks her Spanish, plans her essays and reads her book club novel with tools that each do one job on the Core. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The family participates warmly in setup. Generic First run headings validly accompany named people, and the shared delivery/manual and dinner-planning scenes need no invented actor-attribution violation.
- Esperanza checks a summary against original letters; Takumi reads her supplier-letter draft. These are concrete human review steps, not claims that software supplies legal judgment.
- Takumi manually counts parts, raises repair invoices, records collection dates and checks archived warranty documents. The tasks fit the bike shop and have distinct app purposes.
- Yara writes her own Spanish before reading a translation back, organises essay causes herself and collaborates on slides. The tools assist her work rather than claiming to write it for her.
- Anouk's concept-art workflow includes her own redrawing. Her browser-based Steam scene does not require a TV, which the home does not have.
- Steam's account/hardware note, Keila's outside mail delivery, Invio's client-link reachability and BookLore's external metadata note are present. Their actual derived scene parts retain the relevant qualifications.
- The packaged FoxxMD tldraw implementation has file-backed rooms and a Core data mount. Its persistence claim must not be rejected merely because a generic tldraw SDK example uses browser storage.
- The house supplies separate bedrooms for the teens, an office standing desk, the library writing desk and terrace loungers. Narrated laptops, paper indexes and people can remain offscreen.

## Findings and recommendations

### voss-01 · P1 · members[].companion and profile.bio; ftue-hello; kitchen-draft; nook-order; detail.after/steps; notes

Confirmed editorial conflict: two personal agent identities and personality records remain in profiles, visible captions/dialogue, rendered More text and hidden authored steps. The greeting also instructs naming the agent. A generic Agent UI badge does not remove these source identities.

**Recommendation:** Remove companion name/personality keys and all digital self-naming or persona prose. Use an unnamed agent or the actual runtime name where appropriate. Update both profiles, every affected caption/dialogue/detail field and author note, including the hidden naming step. Preserve human names, functional limits, runtime/voice/memory and all stable IDs. Keep the real product name Papra.

**Evidence:** [content/families/voss.json:95](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:95>); [content/families/voss.json:108](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:108>); [content/families/voss.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:120>); [content/families/voss.json:133](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:133>); [content/families/voss.json:354](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:354>); [content/families/voss.json:368](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:368>); [content/families/voss.json:371](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:371>); [content/families/voss.json:796](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:796>); [content/families/voss.json:805](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:805>); [content/families/voss.json:808](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:808>); [content/families/voss.json:998](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:998>); [content/families/voss.json:1416](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1416>); [content/families/voss.json:1419](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1419>)

### voss-02 · P2 · Takumi companion job/limits/profile; nook-order caption, say and all detail fields

The caption/More after/dialogue announce completed renaming, while the hidden steps ask for a naming plan. The supplied part-number list does not explain which original file maps to which part, and access to the shop photo folder is unverified. 'Check a few' weakens the fuller folder-check boundary.

**Recommendation:** Make Takumi supply original-name/part-number pairs and an explicitly accessible folder. Have the agent propose a plan, Takumi approve it before changes, and check all resulting mappings before listing. Keep folder/tool access Verify. Copy requiring no filesystem proof can have the agent prepare names for Takumi to apply himself. Align job, limits, profile, caption, spoken line and steps; do not claim arbitrary access to other apps' files.

**Evidence:** [content/families/voss.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:120>); [content/families/voss.json:133](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:133>); [content/families/voss.json:999](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:999>); [content/families/voss.json:1006](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1006>); [content/families/voss.json:1010](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1010>); [content/families/voss.json:1013](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1013>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:6>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:16](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:16>)

### voss-03 · P2 · room-quests caption/detail; Anouk profile and day line

The study-game premise fits Anouk, but 'makes a quest for each topic' and the hidden 'Add a quest' step describe the wrong native task type. Habitica Quests are distinct from checkable To-Dos.

**Recommendation:** Use study-topic To-Dos or a suitable Daily, with Anouk checking them off and watching her game progress. A playful quest metaphor may remain if clearly separated from the actual task instructions. Align caption, More after, steps, profile/day wording without changing the app, age or stable room-quests ID. Do not invent a paid quest requirement.

**Evidence:** [content/families/voss.json:70](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:70>); [content/families/voss.json:1020](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1020>); [content/families/voss.json:1051](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1051>); [content/families/voss.json:1053](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1053>)

### voss-04 · P2 · office-folders caption and detail.before/after/steps; related client-folder context

The rendered before/after comparison moves from a shared sign-in to separate folders, leaving the impression that organisation resolves access separation. Folder names alone do not establish who can open practice files. No actual permission configuration was verified.

**Recommendation:** Keep the two-folder organisation, but scope restricted access to separate accounts and appropriate sharing permissions. Make the detail steps reflect that boundary if privacy separation is intended; otherwise describe organisation alone. Limit memory access to the client folder Esperanza deliberately connects, retain the chat-service disclosure and describe review before professional use rather than implying no data travels before review.

**Evidence:** [content/families/voss.json:1197](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1197>); [content/families/voss.json:1238](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1238>); [content/families/voss.json:1239](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1239>); [content/families/voss.json:805](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:805>); [../CI-Marketplace/apps/nextcloud/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/nextcloud/docker-compose.json:40>); [assets/story/popup.ts:305](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:305>)

### voss-05 · P2 · yara-slides caption and detail.after/steps

Real-time coediting is supported, but the inspected Collabora CODE package is an editor service with a configurable host allowance, not evidence of a ready document-storage connection. Opening the same saved file in two browsers depends on a configured document host and access path.

**Recommendation:** Keep the shared-slides task and human read-through. Scope it to a file opened through an already configured document host, using a concise note/detail qualification. Leave the host, file permissions and browser route Verify. Do not add an app ID, storage service or integration implementation, or treat an untested connection as Collabora failure.

**Evidence:** [content/families/voss.json:1297](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1297>); [content/families/voss.json:1328](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1328>); [content/story/catalog-apps.json:5812](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:5812>); [../CI-Marketplace/apps/collabora-online/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/collabora-online/docker-compose.json:6>); [../CI-Marketplace/apps/collabora-online/docker-compose.json:24](</home/liam/devel/ci/CI-Marketplace/apps/collabora-online/docker-compose.json:24>)

### voss-06 · P2 · yara-essay; tldraw deployment boundary

The correct packaged wrapper supports server-side board files and has a data mount, so the More storage claim has support. Its public-domain licensing/build boundary is nevertheless unresolved for the installed hostname. This is not evidence of browser-only storage or a mandatory paid subscription.

**Recommendation:** Keep Yara's note-arranging task and supported Core-storage wording. Verify the deployed route/build against the wrapper's localhost/domain licence conditions. If a non-localhost deployment is intended, scope that requirement in a concise note or author note. Do not claim a paid licence is always needed or change the app.

**Evidence:** [content/families/voss.json:1249](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1249>); [content/families/voss.json:1287](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1287>); [content/story/catalog-apps.json:8553](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:8553>); [../CI-Marketplace/apps/tldraw/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/tldraw/docker-compose.json:6>); [../CI-Marketplace/apps/tldraw/docker-compose.json:13](</home/liam/devel/ci/CI-Marketplace/apps/tldraw/docker-compose.json:13>)

### voss-07 · P2 · living-playlist caption/detail/capability; derived scene 05

Anouk's image-reference task is sound, and the package declares AMD GPU devices and persistent model/output paths. A working host GPU runtime, downloaded model files and configured image workflow are not established. The current caption/More omit that setup boundary.

**Recommendation:** Keep the character description, a configured local image workflow and Anouk redrawing her preferred result. Add a short compatible-GPU/model/workflow qualification in note/detail as needed. Leave runtime, model fit and permissions Verify; promise no speed, quality equivalence or automatic model availability. This is image generation, not a claim that the teen uses a conversational agent.

**Evidence:** [content/families/voss.json:472](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:472>); [content/families/voss.json:505](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:505>); [content/story/catalog-apps.json:8382](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:8382>); [../CI-Marketplace/apps/comfyui/docker-compose.json:16](</home/liam/devel/ci/CI-Marketplace/apps/comfyui/docker-compose.json:16>); [../CI-Marketplace/apps/comfyui/docker-compose.json:18](</home/liam/devel/ci/CI-Marketplace/apps/comfyui/docker-compose.json:18>); [../CI-Marketplace/apps/comfyui/docker-compose.json:27](</home/liam/devel/ci/CI-Marketplace/apps/comfyui/docker-compose.json:27>); [../CI-Marketplace/apps/comfyui/docker-compose.json:31](</home/liam/devel/ci/CI-Marketplace/apps/comfyui/docker-compose.json:31>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2839](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2839>)

### voss-08 · P3 · terrace-read caption and detail.before/after/steps; cut 04; Yara ad; selected film

The reading task is supported, but the current ebook input is unspecified beside a before comparison involving purchased Apple Books titles. This does not prove an attempted migration or an incompatible book; a small qualifier would make the independent example clearer.

**Recommendation:** Have Yara add an imported compatible ebook file she can use, keeping the book-club purpose and external metadata note. Do not imply every earlier purchase automatically transfers, invent a purchase or introduce a conversion/bypass workflow. Keep actual file compatibility and import setup under Verify.

**Evidence:** [content/families/voss.json:1338](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1338>); [content/families/voss.json:1378](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1378>); [../CI-Marketplace/apps/booklore/docker-compose.json:45](</home/liam/devel/ci/CI-Marketplace/apps/booklore/docker-compose.json:45>); [../CI-Marketplace/apps/booklore/docker-compose.json:49](</home/liam/devel/ci/CI-Marketplace/apps/booklore/docker-compose.json:49>); [../CI-Marketplace/apps/booklore/docker-compose.json:53](</home/liam/devel/ci/CI-Marketplace/apps/booklore/docker-compose.json:53>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2809](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2809>); [content/story/ads.json:8221](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:8221>)

### voss-09 · P2 · closing.body versus closing.cta

Confirmed destination mismatch: the invitation says to browse the Companion Hub store and pick apps, but the actual button is See Companion Core at https://ci.computer/core.

**Recommendation:** Invite exploration of Companion Core for the practice, shop and family schoolwork. Preserve the button label and destination, avoid blanket privacy/free/storage promises and leave the engine-added signoff out of authored copy.

**Evidence:** [content/families/voss.json:1408](</home/liam/devel/ci/CI-Virtual-Home/content/families/voss.json:1408>)

## Every stop: fixed scene and app details

The person column uses the authored member when present. For shared legacy beats, it lists only cast members named in the caption, marked “caption”; it does not change tour attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel below the long stair | Setup / family context | Takumi (caption) | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the warm arrival and existing scene/control values. |
| 02 `ftue-unbox` | What the parcel holds | Setup / family context | Anouk / Yara (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep Anouk's and Yara's participation and existing controls. |
| 03 `ftue-plug-in` | The Core wakes on the console | Setup / family context | Esperanza (caption) | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the human action, wake/ring emphasis and film flag. |
| 04 `ftue-join` | Takumi joins from his phone | Setup / family context | Takumi (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the named participation and exact phone-control structure. |
| 05 `ftue-pick` | Esperanza and Takumi pick agents | [Nextcloud](https://hub.ci.computer/store/nextcloud), [BookStack](https://hub.ci.computer/store/bookstack), [Grist](https://hub.ci.computer/store/grist) | Esperanza / Takumi (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the product choices and installation note, preserving warm human setup. |
| 06 `ftue-hello` | Paprika says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Esperanza | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; More expands text | Revise | Remove digital naming throughout popup/say/detail, preserving the greeting, transport disclosure and human IDs. |
| 07 `living-start` | Checks on the bike shop website | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Shared / unassigned | watch your sites and services and get an alert when one goes down | The long living room; close view of core | core; More expands text | Verify | Keep the endpoint-check purpose; scope delivery to a configured notification route and avoid treating one successful check as full-site health certification. |
| 08 `living-house-book` | A wheel delivery before opening | [BookStack](https://hub.ci.computer/store/bookstack) | Shared / unassigned | write a wiki or a set of manuals in books, chapters and pages | The long living room; close view of ladder shelf | ladder shelf; More expands text | Keep | Keep the current manual and human direction check, without implying BookStack uniquely supports correct instructions. |
| 09 `living-playlist` | Concept art by the hearth | [ComfyUI](https://hub.ci.computer/store/comfyui) | Anouk | generate images with node-based pipelines on your own AMD GPU | The long living room; medium view of fireplace | fireplace; More expands text | Verify | Keep the creative human payoff and briefly scope configured workflow/model/GPU requirements. |
| 10 `living-game` | The match starts on the sofa | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Anouk | run Steam on your Core and play it in a browser on a screen in the house | The long living room; medium view of mid century sofa | mid century sofa; More expands text | Verify | Keep the account/hardware note and home-network scope; do not infer smooth play or game compatibility from the still. |
| 11 `living-sunday` | Spring service reminders | [Keila](https://hub.ci.computer/store/keila) | Takumi | send newsletters and email campaigns from your own Core | The long living room; wide view of mid century sofa | mid century sofa; More expands text | Keep | Keep manual customer selection, human sending and the mail-provider qualification. |
| 12 `kitchen-pantry` | Dinner chosen in turn | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Shared / unassigned | a shared grocery list, recipe book, meal planner and expense tracker for the household | The kitchen; close view of fridge | fridge; More expands text | Keep | Keep family choice and list review, without expanding it into automatic stock sensing or a native person-assignment guarantee. |
| 13 `kitchen-stock` | Takumi plans the parts order | [Grist](https://hub.ci.computer/store/grist) | Takumi | a spreadsheet-database stored as a SQLite file you can copy | The kitchen; medium view of range | range; More expands text | Keep | Keep the count/type/low-stock-order sequence and scoped Airtable comparison. |
| 14 `kitchen-translate` | Two lines to rewrite | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Yara | translate text and documents on your own Core | The kitchen; close view of breakfast bar | breakfast bar; More expands text | Keep | Keep the learning purpose and human rewrite, with actual language-model setup outside screenshot proof. |
| 15 `kitchen-draft` | Esperanza checks the summary | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Esperanza | keeps your digital life on your own disk and gives your agents individual context | The kitchen; close view of sink run | sink run; More expands text | Revise | Use an unnamed agent, preserve connected-folder scope and line checking, and bound access/transport rather than claiming universal client-data isolation. |
| 16 `nook-invoice` | Invoicing the repairs | [Invio](https://hub.ci.computer/store/invio) | Takumi | create and share invoices with client links | Takumi's writing desk; medium view of writing desk | writing desk; More expands text | Keep | Keep manual tag input, invoicing and the existing link-access disclosure without adding compliance or savings claims. |
| 17 `nook-tags` | A due date on every repair | [Vikunja](https://hub.ci.computer/store/vikunja) | Takumi | lists, boards and calendars for tasks, with reminders and recurring jobs | Takumi's writing desk; close view of ladder shelf | ladder shelf; More expands text | Keep | Keep the task/date/readback workflow and task-specific Todoist comparison. |
| 18 `nook-warranty` | Is the frame under warranty? | [Papra](https://hub.ci.computer/store/papra) | Takumi | archive the receipts, warranties and contracts you rarely look at | Takumi's writing desk; medium view of ladder shelf | ladder shelf; More expands text | Keep | Keep the supplied-scan/search/check sequence and existing comparison. |
| 19 `nook-order` | Matcha names the product photos | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Takumi | an agent with browser automation and tool use, running in a sandboxed app on your Core | Takumi's writing desk; close view of writing desk | writing desk; More expands text | Revise | Align mapping input, pre-change approval and full result checking; keep file access Verify and remove the persona everywhere. |
| 20 `room-quests` | Anouk turns revision into quests | [Habitica](https://hub.ci.computer/store/habitica) | Anouk | turn habits and chores into a game with levels and quests | Anouk's room; close view of room | room; More expands text | Revise | Use To-Dos/checklists and earned game progress, preserving the playful motivation and stable ID. |
| 21 `room-subscriptions` | Reminders before each renewal | [Wallos](https://hub.ci.computer/store/wallos) | Anouk | track every subscription you pay for and get a reminder before it renews | Anouk's room; medium view of room | room; More expands text | Verify | Keep entry/date/decision steps and qualify delivery through a configured channel; promise no saving or automatic cancellation. |
| 22 `office-letter` | The supplier letter, redrafted | [ONLYOFFICE Desktop Editors](https://hub.ci.computer/store/onlyoffice) | Esperanza | write documents, spreadsheets and slides with a full office suite in your browser | Esperanza's standing desk; wide view of standing desk | standing desk; More expands text | Keep | Keep one saved draft and Takumi's review; avoid implying a native collaborative web editor or legal sufficiency. |
| 23 `office-bundle` | The exhibits go in her order | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Esperanza | merge, split, compress and convert PDFs on your own Core | Esperanza's standing desk; medium view of room | room; More expands text | Keep | Keep her chosen order and scope to assembling the bundle; a final index/output check is sensible before professional use. |
| 24 `office-folders` | One Nextcloud, two folders | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Esperanza | keep your files, calendar and contacts on your own Core, synced to your devices | Esperanza's standing desk; medium view of ladder shelf | ladder shelf; More expands text | Revise | Distinguish organisation from account/permission controls, leaving actual permissions Verify. |
| 25 `yara-essay` | Yara plans her history essay | [tldraw](https://hub.ci.computer/store/tldraw) | Yara | a shared whiteboard on an infinite canvas | Yara's room; medium view of headboard bed | headboard bed; More expands text | Verify | Keep the board task and verify the deployed route/licence boundary without asserting a paid requirement. |
| 26 `yara-slides` | Two laptops, one set of slides | [Collabora Online](https://hub.ci.computer/store/collabora-online) | Yara | edit documents, spreadsheets and presentations together in the browser | Yara's room; wide view of room | room; More expands text | Verify | Keep collaboration and review, scoped to a configured host and file permissions. |
| 27 `terrace-read` | Book club out on the terrace | [BookLore](https://hub.ci.computer/store/booklore) | Yara | manage and read books, comics and PDFs with automatic covers and metadata | Out on the terrace; medium view of loungers | loungers; More expands text | Revise | Name a compatible imported file, retain the metadata note and do not imply automatic purchase migration. |
| 28 `outro-street` | Two businesses and two teenagers | Setup / family context | Esperanza / Takumi / Anouk / Yara (caption) | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the family recap and existing path; scope slide hosting earlier and align the separate closing. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel below the long stair

`ftue-delivery` · **Keep**

**Current caption:** The courier leaves a parcel at the foot of the long stair. Takumi carries it up to the terrace and through the front door.

| Check | Assessment |
| --- | --- |
| Character | Takumi carrying the parcel upstairs is ordinary family participation. |
| App | Product arrival, with no app capability asserted. |
| Scene | The penthouse entry/terrace and building's long stair support the route; the entire stair need not appear in this crop. |
| Issue | No concrete contradiction or missing-person defect. |
| Recommendation | Keep the warm arrival and existing scene/control values. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/01-mobile.jpg>) |

### 02 · What the parcel holds

`ftue-unbox` · **Keep**

**Current caption:** Anouk slits the tape. Yara lifts out the Companion Core, a power cable, a quick-start guide and a recovery USB drive.

| Check | Assessment |
| --- | --- |
| Character | Both teenagers help with unpacking, appropriate to their ages. |
| App | The contents are setup information, not proof of operating software. |
| Scene | The Core's console location is supported; loose packaging can be narrated. |
| Issue | No actor-badge correction is needed under the First run phase heading. |
| Recommendation | Keep Anouk's and Yara's participation and existing controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/02-mobile.jpg>) |

### 03 · The Core wakes on the console

`ftue-plug-in` · **Keep**

**Current caption:** Esperanza plugs in the Companion Core on the living room console. It wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Esperanza connects the household device. |
| App | The wake/network sequence fits setup. |
| Scene | The Core is on the living-room console as described. |
| Issue | The still depicts the tour illustration, not hardware verification. |
| Recommendation | Keep the human action, wake/ring emphasis and film flag. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/03-mobile.jpg>) |

### 04 · Takumi joins from his phone

`ftue-join` · **Keep**

**Current caption:** Takumi joins the Core's own network from his phone, then picks the family's home network.

| Check | Assessment |
| --- | --- |
| Character | Takumi joins from his phone and chooses the family network. |
| App | The network sequence is coherent. |
| Scene | The phone card is an existing UI control at the Core. |
| Issue | No attribution issue or real network test is established. |
| Recommendation | Keep the named participation and exact phone-control structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/04-mobile.jpg>) |

### 05 · Esperanza and Takumi pick agents

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Esperanza picks Hermes and Takumi picks OpenClaw. Companion Memory comes along, with Nextcloud, BookStack and Grist. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | The adults choose agents for their own work and tools for the household. |
| App | The named products match later uses; Memory installation does not itself claim every folder is connected. |
| Scene | Continues at the living-room Core. |
| Issue | Installation's internet disclosure is present. No new control or automatic data import is needed. |
| Recommendation | Keep the product choices and installation note, preserving warm human setup. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/05-mobile.jpg>) |

### 06 · Paprika says hello

`ftue-hello` · **Revise**

**Current caption:** Esperanza messages the agent she named Paprika. The reply comes from the Core, along the hall from her standing desk.

**Agent dialogue (current source):** Hello, Esperanza. This is Paprika. Where shall we begin?

| Current detail | Copy |
| --- | --- |
| Before | Without an agent, Esperanza typed each reminder and reply into a different app herself. |
| After | Paprika runs in a sandbox on the Core and replies through the messaging app Esperanza picked. Those messages travel through that chat service. |
| Steps | Pick Hermes in the Companion Hub store → Give the agent a name → Send it a first message |
| Fact | Hermes is an agent built for messaging: it connects to chat apps, email and more from one self-hosted app. |

| Check | Assessment |
| --- | --- |
| Character | Esperanza initiates the first message herself. |
| App | Hermes messaging and the external chat-service note fit. |
| Scene | The console and hall-to-office relationship are supported. |
| Issue | Persona appears in caption, dialogue and rendered More after; a hidden step instructs giving the agent a name. |
| Recommendation | Remove digital naming throughout popup/say/detail, preserving the greeting, transport disclosure and human IDs. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/06-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/06-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/06-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/06-mobile-more.jpg>) |

### 07 · Checks on the bike shop website

`living-start` · **Verify**

**Current caption:** Uptime Kuma checks the bike shop's website from the Core every few minutes. If the site stops responding to a check, the family gets an alert.

| Current detail | Copy |
| --- | --- |
| Before | When the shop's website went down, the family found out from a customer's message. |
| After | Uptime Kuma checks the shop's website on a schedule. It alerts the family if the site stops responding to a check. |
| Steps | Add the shop's website as a check → Set how often the Core looks → Choose who gets the alert |
| Fact | Uptime Kuma watches your sites and services and sends an alert when one goes down. |

| Check | Assessment |
| --- | --- |
| Character | Monitoring the shop website serves the family business; an unattributed household beat is valid. |
| App | Scheduled endpoint checks fit Uptime Kuma and the scoped Datadog comparison. |
| Scene | The Core/long-living-room context is appropriate without an actual monitor screen. |
| Issue | More describes adding a check and selecting recipients, but the notification route and resulting alerts remain untested. |
| Recommendation | Keep the endpoint-check purpose; scope delivery to a configured notification route and avoid treating one successful check as full-site health certification. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/07-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/07-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/07-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/07-mobile-more.jpg>) |

### 08 · A wheel delivery before opening

`living-house-book` · **Keep**

**Current caption:** The courier has six wheels for the bike shop and the wrong door. Upstairs, the family opens the building manual in BookStack and reads out directions to the yard.

| Current detail | Copy |
| --- | --- |
| Before | A note on the fridge gave one delivery entrance and the old Confluence page gave another. The courier often rang from the wrong door. |
| After | The building manual in BookStack on the Core has separate chapters for the flat and the shop. The shop page gives drivers the right entrance. |
| Steps | Add the shop’s delivery entrance to the manual → List the courier’s number beside it → Check the directions before ringing the driver |
| Fact | BookStack writes a wiki or a set of manuals in books, chapters and pages, with search and history. |

| Check | Assessment |
| --- | --- |
| Character | The family reading directions to a courier is plausible cooperation. |
| App | BookStack chapters can organise flat/shop delivery instructions; the content-maintenance benefit is task-specific. |
| Scene | The upstairs living area and ground-floor shop arrangement fit the story; wheels/courier can be offscreen. |
| Issue | More describes an old inconsistent household manual, not a proven Confluence product limitation. |
| Recommendation | Keep the current manual and human direction check, without implying BookStack uniquely supports correct instructions. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/08-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/08-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/08-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/08-mobile-more.jpg>) |

### 09 · Concept art by the hearth

`living-playlist` · **Verify**

**Current caption:** By the hearth, Anouk feeds a character description into a ComfyUI pipeline on the Core. Three sketches come back, and she redraws the best one in her game notes.

| Current detail | Copy |
| --- | --- |
| Before | Anouk's character sketches came from Midjourney prompts, and each result stayed in that service. |
| After | ComfyUI turns the description into sketches on the Core, and she keeps them in a folder beside her game notes. |
| Steps | Write the character description → Run the pipeline and look at the sketches → Keep the best one in her folder |
| Fact | ComfyUI generates images with node-based pipelines on your own AMD GPU. |

| Check | Assessment |
| --- | --- |
| Character | A sixteen-year-old gamer developing and redrawing concept art is a sound creative purpose. |
| App | ComfyUI supports configured image workflows; host GPU/runtime/model setup remains Verify. |
| Scene | Full desktop frame 09 confirms the hearth context. No rendered generated art is required. |
| Issue | Caption and More treat the pipeline as ready without its model/runtime qualification; hidden fact names the AMD GPU requirement. |
| Recommendation | Keep the creative human payoff and briefly scope configured workflow/model/GPU requirements. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/09-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/09-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/09-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/09-mobile-more.jpg>) |

### 10 · The match starts on the sofa

`living-game` · **Verify**

**Current caption:** Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account.

| Current detail | Copy |
| --- | --- |
| Before | Steam lived on the laptop on Anouk's knees, and so did every download. |
| After | Steam Headless runs her Steam session on the Core. The laptop only opens it in a browser tab, and Valve still keeps the account and the library. |
| Steps | Sign in with her own Valve account → Open the session in a browser tab → Pick a game from her library |
| Fact | Steam Headless runs Steam on your Core and plays it in a browser on a screen in the house. |

| Check | Assessment |
| --- | --- |
| Character | Anouk plays on her own laptop/account, fitting her stated interest and age. |
| App | Steam Headless can stream a desktop session to a browser; the source already includes Valve-account and graphics caveats. |
| Scene | The sofa exists; the home has no TV and the copy does not require one. |
| Issue | A particular game's compatibility/performance and browser/audio route are untested. More does not promise a performance figure. |
| Recommendation | Keep the account/hardware note and home-network scope; do not infer smooth play or game compatibility from the still. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/10-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/10-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/10-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/10-mobile-more.jpg>) |

### 11 · Spring service reminders

`living-sunday` · **Keep**

**Current caption:** Takumi uses Keila to write a spring reminder for customers whose bikes are due for a service. He sends it through an outside mail provider.

| Current detail | Copy |
| --- | --- |
| Before | Every customer got the same shop note, whether their bike was due a service or not. |
| After | Keila holds the list on the Core, and Takumi sends the reminder only to the customers whose bikes are due. An outside mail provider delivers it. |
| Steps | Pick the customers with bikes due → Write the spring reminder → Send it through the mail provider |
| Fact | Keila sends newsletters and email campaigns from your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Takumi selects customers whose bikes are due and writes the shop reminder. |
| App | Keila list selection/campaign drafting fits; external mail delivery is explicitly stated in caption, note and More. |
| Scene | The living-room seating supports offscreen work. |
| Issue | No automatic knowledge of bike condition or provider-independent delivery is claimed. |
| Recommendation | Keep manual customer selection, human sending and the mail-provider qualification. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/11-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/11-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/11-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/11-mobile-more.jpg>) |

### 12 · Dinner chosen in turn

`kitchen-pantry` · **Keep**

**Current caption:** In KitchenOwl on the Core, each night has a name beside it, and that person picks the dish. The shopping list follows the plan.

| Current detail | Copy |
| --- | --- |
| Before | Dinner was decided at six each evening, and the shopping list was written for a plan that did not exist. |
| After | KitchenOwl plans the week's dinners on the Core, and the shopping list is built from the plan. |
| Steps | Put a name beside each night → Let that person pick the dish → Read the shopping list before the run |
| Fact | KitchenOwl is a shared grocery list, recipe book, meal planner and expense tracker for the household. |

| Check | Assessment |
| --- | --- |
| Character | Taking turns choosing dinners is a warm collective household routine. |
| App | Meal planning and shopping lists fit KitchenOwl; recipes/ingredients still need household input. |
| Scene | Kitchen fixtures match the setting; no physical shopping-list demo is needed. |
| Issue | The shared room narration is valid. The plan/list language can describe an ordinary household workflow. |
| Recommendation | Keep family choice and list review, without expanding it into automatic stock sensing or a native person-assignment guarantee. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/12-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/12-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/12-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/12-mobile-more.jpg>) |

### 13 · Takumi plans the parts order

`kitchen-stock` · **Keep**

**Current caption:** Takumi counts inner tubes and brake pads at the shop on Friday. Back in the kitchen, he enters the counts in Grist for Saturday's order.

| Current detail | Copy |
| --- | --- |
| Before | The shop's stock count sat in an Airtable base, apart from the order list. |
| After | Grist keeps the stock in a table stored as a SQLite file on the Core. Takumi's counts and the order sit side by side. |
| Steps | Count the tubes, chains and pads → Type the counts into the stock table → Write the order from what is low |
| Fact | Grist is a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy. |

| Check | Assessment |
| --- | --- |
| Character | Takumi counts actual parts at the shop, then enters them upstairs. |
| App | Manual stock/order tables fit Grist; no automatic inventory integration is implied. |
| Scene | The caption explicitly places counting offscreen at the shop and data entry in the kitchen. |
| Issue | No need to demand bike parts in the kitchen frame. More's additional chains are another sensible stock item. |
| Recommendation | Keep the count/type/low-stock-order sequence and scoped Airtable comparison. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/13-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/13-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/13-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/13-mobile-more.jpg>) |

### 14 · Two lines to rewrite

`kitchen-translate` · **Keep**

**Current caption:** At the breakfast bar, Yara types her Spanish paragraph into LibreTranslate. Reading the English translation back, she spots two lines to rewrite.

| Current detail | Copy |
| --- | --- |
| Before | Yara pasted her homework into DeepL to see whether it said what she meant. |
| After | LibreTranslate translates text on the Core. Yara writes the Spanish herself and reads the English back to check it. |
| Steps | Write the paragraph by hand → Paste it into LibreTranslate → Fix the lines that read differently |
| Fact | LibreTranslate translates text and documents on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Yara writes Spanish herself and uses a translation as feedback. |
| App | LibreTranslate's text translation fits; downloaded language models are a setup requirement. |
| Scene | The breakfast bar is supported; no modeled laptop is necessary. |
| Issue | More explains her own writing and revision. This is not a claim of automatic grading or a chat-agent session. |
| Recommendation | Keep the learning purpose and human rewrite, with actual language-model setup outside screenshot proof. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/14-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/14-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/14-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/14-mobile-more.jpg>) |

### 15 · Esperanza checks the summary

`kitchen-draft` · **Revise**

**Current caption:** Paprika drafts a summary of letters from a client folder Esperanza connected to Companion Memory. In the kitchen, Esperanza checks each line against the originals.

| Current detail | Copy |
| --- | --- |
| Before | A first summary of a long letter file meant reading every page twice before drafting a line. |
| After | Paprika drafts the summary on the Core from the folder Esperanza connected. She checks every line against the letters before it goes anywhere. |
| Steps | Connect the client folder to Companion Memory → Ask Paprika for a first summary → Check each line against the letters |
| Fact | Companion Memory keeps your digital life on your disk, so your agents know your context. |

| Check | Assessment |
| --- | --- |
| Character | Esperanza checks every summary line against original client letters, consistent with her professional role. |
| App | An agent can draft from explicitly connected Memory context; the note discloses chat transport. |
| Scene | The kitchen is the narrated review location; the still does not display client documents or app operation. |
| Issue | Persona remains in caption/More/hidden steps. 'Before it goes anywhere' should mean professional use or onward sending, not a guarantee about transport. |
| Recommendation | Use an unnamed agent, preserve connected-folder scope and line checking, and bound access/transport rather than claiming universal client-data isolation. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/15-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/15-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/15-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/15-mobile-more.jpg>) |

### 16 · Invoicing the repairs

`nook-invoice` · **Keep**

**Current caption:** Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core.

| Current detail | Copy |
| --- | --- |
| Before | Repair invoices were built in FreshBooks, and each bike's history lived in a separate notebook. |
| After | Invio keeps the invoices on the Core. Takumi prints each one for the customer at the counter. |
| Steps | Open the day's repair tags → Raise one invoice for each bike → Print it for the customer |
| Fact | Invio creates and shares invoices, with client links for people who can reach your Core. |

| Check | Assessment |
| --- | --- |
| Character | Takumi turns repair tags into customer invoices, fitting his work. |
| App | Basic invoice creation fits Invio; the client-link reachability note is already accurate. |
| Scene | The library writing desk is present. A later printed invoice/customer counter can be offscreen. |
| Issue | More's printing workflow and actual client connection were not operated; no bank, tax or full-accounting parity is promised. |
| Recommendation | Keep manual tag input, invoicing and the existing link-access disclosure without adding compliance or savings claims. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/16-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/16-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/16-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/16-mobile-more.jpg>) |

### 17 · A due date on every repair

`nook-tags` · **Keep**

**Current caption:** Each repair gets a task in Vikunja on the Core with the pick-up date. When a customer calls, Takumi reads the date from the list.

| Current detail | Copy |
| --- | --- |
| Before | Repair dates lived on paper tags and in Takumi's head, and a late bike was noticed when the customer called. |
| After | Vikunja keeps each repair as a task with a due date and a reminder on the Core. |
| Steps | Add a task for each bike → Set the pick-up date as the due date → Tick it off when the bike goes home |
| Fact | Vikunja gives you lists, boards and calendars for tasks, with reminders and recurring jobs. |

| Check | Assessment |
| --- | --- |
| Character | Takumi records collection dates and reads them when customers call. |
| App | Dated tasks/reminders fit Vikunja; its checklist is distinct from invoices and inventory. |
| Scene | The nook workspace supports the task. |
| Issue | More steps are concrete manual entries; actual reminder delivery remains configuration. |
| Recommendation | Keep the task/date/readback workflow and task-specific Todoist comparison. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/17-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/17-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/17-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/17-mobile-more.jpg>) |

### 18 · Is the frame under warranty?

`nook-warranty` · **Keep**

**Current caption:** A customer calls about a bike frame. Takumi opens the warranty card he scanned into Papra and checks the date on the receipt beside it.

| Current detail | Copy |
| --- | --- |
| Before | Warranty cards went into a shoebox, and the scans of them sat in Evernote under no heading anyone remembered. |
| After | Papra archives each card with its receipt on the Core, so the right one turns up while the customer is still on the line. |
| Steps | Scan the card when the bike is sold → File it beside the receipt in Papra → Find it when the customer calls |
| Fact | Papra archives the receipts, warranties and contracts you rarely look at, until you need them. |

| Check | Assessment |
| --- | --- |
| Character | Takumi retrieves the scanned card and receipt rather than guessing a warranty outcome. |
| App | Papra archives existing documents; looking up their dates fits. |
| Scene | The nook supports offscreen document work; a rendered card or scanner is unnecessary. |
| Issue | The caption checks dates and makes no legal promise of warranty coverage. Papra is a real product, not the similarly named agent persona. |
| Recommendation | Keep the supplied-scan/search/check sequence and existing comparison. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/18-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/18-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/18-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/18-mobile-more.jpg>) |

### 19 · Matcha names the product photos

`nook-order` · **Revise**

**Current caption:** Matcha renames the week's product photos by part number, using the list Takumi typed. Takumi checks the folders before the shop's listing goes up.

**Agent dialogue (current source):** The photos are renamed and sorted. Please check a few before you list them.

| Current detail | Copy |
| --- | --- |
| Before | Photos from the shop's phone arrived with camera numbers for names, and each one was renamed by hand. |
| After | Matcha renames each photo from Takumi's list and moves it to the right folder. He checks the folders before anything goes online. |
| Steps | Type the list of part numbers → Ask Matcha for a naming plan for the photos → Check the folders, then list the parts |
| Fact | OpenClaw is an agent with browser automation and tool use, running in a sandboxed app on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Sorting product photos is useful shop administration, with Takumi responsible for the listing. |
| App | The agent's supplied-folder/tool access is unverified; the package does not establish arbitrary shared-folder access. |
| Scene | Full expanded desktop frame 19 supports the library desk but proves only text expansion. |
| Issue | Completed renaming, a requested naming plan and 'check a few' are inconsistent across fields. |
| Recommendation | Align mapping input, pre-change approval and full result checking; keep file access Verify and remove the persona everywhere. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/19-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/19-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/19-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/19-mobile-more.jpg>) |

### 20 · Anouk turns revision into quests

`room-quests` · **Revise**

**Current caption:** Anouk makes a quest in Habitica for each mock exam topic. From her bed, she ticks off the topics she's covered and checks her level.

| Current detail | Copy |
| --- | --- |
| Before | Anouk logged her revision habits in Habitify. |
| After | Anouk keeps her revision quests in Habitica on the Core. She checks her level at the end of the week. |
| Steps | Add a quest for each mock-exam topic → Tick the topic off when it is done → Check the level on Sunday |
| Fact | Habitica turns habits and chores into a game with levels and quests. |

| Check | Assessment |
| --- | --- |
| Character | Turning study tasks into game progress fits Anouk's interests. |
| App | Checkable study topics fit Habitica To-Dos; native Quests are a separate mechanism. |
| Scene | The bedroom/bed and existing cut are supported; no screen or person must be rendered. |
| Issue | Caption and More use native-Quest wording; the hidden steps specifically say to add a Quest per exam topic. |
| Recommendation | Use To-Dos/checklists and earned game progress, preserving the playful motivation and stable ID. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/20-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/20-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/20-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/20-mobile-more.jpg>) |

### 21 · Reminders before each renewal

`room-subscriptions` · **Verify**

**Current caption:** Anouk lists her game and music subscriptions in Wallos. A reminder arrives before each renewal, and she decides whether to keep it.

| Current detail | Copy |
| --- | --- |
| Before | Rocket Money listed Anouk's subscriptions, and each renewal still came as a surprise. |
| After | Wallos lists every subscription Anouk pays for on the Core and reminds her before each one renews. |
| Steps | Add each subscription and its date → Read the reminder before the date → Decide whether to keep it |
| Fact | Wallos tracks every subscription you pay for and sends a reminder before it renews. |

| Check | Assessment |
| --- | --- |
| Character | Anouk recording her own subscriptions and deciding whether to keep them is plausible. |
| App | Wallos fits manually entered subscriptions and configured reminders, without proving a cancellation/banking integration. |
| Scene | The bedroom context fits; no billing document must be visible. |
| Issue | Reminder delivery is not established. More's previous surprise is a household experience, not proof Rocket Money lacks reminder features. |
| Recommendation | Keep entry/date/decision steps and qualify delivery through a configured channel; promise no saving or automatic cancellation. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/21-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/21-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/21-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/21-mobile-more.jpg>) |

### 22 · The supplier letter, redrafted

`office-letter` · **Keep**

**Current caption:** Esperanza redrafts the shop's supplier letter in ONLYOFFICE Desktop Editors on the Core, at the standing desk. Takumi reads the final copy there before it goes.

| Current detail | Copy |
| --- | --- |
| Before | Letters were redrafted in Microsoft Office on two laptops, and the latest version was whichever one was saved last. |
| After | ONLYOFFICE Desktop Editors opens the letter in a browser session from the Core, so there is one copy to redraft. |
| Steps | Open the letter in the browser session → Redraft the paragraphs she wants changed → Save it for Takumi to read |
| Fact | ONLYOFFICE Desktop Editors writes documents, spreadsheets and slides with a full office suite in your browser. |

| Check | Assessment |
| --- | --- |
| Character | Esperanza redrafts a family-shop letter and Takumi reads the final copy. |
| App | The source correctly names ONLYOFFICE Desktop Editors and a browser session, distinct from Document Server. |
| Scene | The office standing desk is present; ordinary keyboard/paper work can be offscreen. |
| Issue | The inspected desktop image has persistent configuration storage. Its actual saved document/session and print/send route were not tested. |
| Recommendation | Keep one saved draft and Takumi's review; avoid implying a native collaborative web editor or legal sufficiency. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/22-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/22-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/22-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/22-mobile-more.jpg>) |

### 23 · The exhibits go in her order

`office-bundle` · **Keep**

**Current caption:** The evening before a filing, Esperanza lays the paper index on the standing desk. She merges the exhibit PDFs in Stirling-PDF in the order she set.

| Current detail | Copy |
| --- | --- |
| Before | Loose exhibit PDFs went through Smallpdf to become one bundle, in whatever order they were uploaded. |
| After | Stirling-PDF merges the exhibits on the Core, in the order of the paper index laid beside the keyboard. |
| Steps | Lay the paper index on the desk → Add each PDF in the index order → Merge them into one bundle |
| Fact | Stirling-PDF merges, splits, compresses and converts PDFs on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Esperanza setting exhibit order against her own index fits document preparation. |
| App | Manual PDF merge fits Stirling-PDF; no court filing or legal judgment is automated. |
| Scene | The standing desk exists. A paper index beside a keyboard is a plausible offscreen item. |
| Issue | The earlier upload-order example is a workflow description, not a proven Smallpdf limitation. |
| Recommendation | Keep her chosen order and scope to assembling the bundle; a final index/output check is sensible before professional use. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/23-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/23-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/23-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/23-mobile-more.jpg>) |

### 24 · One Nextcloud, two folders

`office-folders` · **Revise**

**Current caption:** The practice keeps its client folders in Nextcloud on the Core, and the shop keeps its papers in another folder. Esperanza opens hers beside the ladder shelf.

| Current detail | Copy |
| --- | --- |
| Before | The practice's client folders sat in Dropbox, and the shop's papers shared the same sign-in. |
| After | Nextcloud keeps the client folders on the Core, and the shop's papers sit in a folder of their own. |
| Steps | Create a folder for each client → Keep the shop's papers in their own folder → Open a client's folder beside the shelf |
| Fact | Nextcloud keeps your files, calendar and contacts on your own Core, synced to your devices. |

| Check | Assessment |
| --- | --- |
| Character | Esperanza organising practice files apart from shop papers fits her responsibilities. |
| App | Nextcloud supports both folder organisation and configurable account/sharing controls. |
| Scene | Full desktop frame 24 confirms the named ladder shelf in the office. |
| Issue | Rendered More compares a shared sign-in with separate folders without establishing access separation. |
| Recommendation | Distinguish organisation from account/permission controls, leaving actual permissions Verify. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/24-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/24-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/24-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/24-mobile-more.jpg>) |

### 25 · Yara plans her history essay

`yara-essay` · **Verify**

**Current caption:** Yara gives each cause its own note on a tldraw board. She moves the notes around until she knows which point to make first.

| Current detail | Copy |
| --- | --- |
| Before | Yara planned her essays on sticky notes that curled and fell off the wall. |
| After | tldraw keeps the notes on an infinite board on the Core, so she can drag them into a new order. |
| Steps | Add a note for each cause → Drag the notes into order → Write the essay from the board |
| Fact | tldraw is a shared whiteboard on an infinite canvas. |

| Check | Assessment |
| --- | --- |
| Character | Yara arranging causes herself supports learning and planning. |
| App | The actual packaged tldraw wrapper has server file storage and sync; Core storage is supported in principle. |
| Scene | Yara's bedroom/bed context is consistent with the locked pose and mobile More view. |
| Issue | Hostname/build/licence conditions remain unverified; a browser-only-persistence criticism would be inaccurate for this package. |
| Recommendation | Keep the board task and verify the deployed route/licence boundary without asserting a paid requirement. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/25-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/25-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/25-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/25-mobile-more.jpg>) |

### 26 · Two laptops, one set of slides

`yara-slides` · **Verify**

**Current caption:** Yara and Anouk open the same slides in Collabora Online from two laptops. Each edit shows in the other's tab as it happens.

| Current detail | Copy |
| --- | --- |
| Before | The class talk's slides were built in Google Workspace and passed back and forth by message. |
| After | Collabora Online opens one file from the Core in both browsers. Yara and Anouk edit the same slides together. |
| Steps | Open the slides from the Core → Split the talk between the two laptops → Read it through before Monday |
| Fact | Collabora Online edits documents, spreadsheets and presentations together in the browser. |

| Check | Assessment |
| --- | --- |
| Character | Both teens dividing a talk and reading it through are active participants. |
| App | Collabora supports real-time coediting with an integrated document host; that host/file route remains unverified. |
| Scene | The same bedroom supports an offscreen two-laptop task. Full main/More views show UI text changes only. |
| Issue | The package alone does not establish the same stored file opening in both browsers. |
| Recommendation | Keep collaboration and review, scoped to a configured host and file permissions. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/26-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/26-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/26-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/26-mobile-more.jpg>) |

### 27 · Book club out on the terrace

`terrace-read` · **Revise**

**Current caption:** Yara's book club picks a novel as an ebook. She keeps it in BookLore on the Core and reads it on the terrace.

| Current detail | Copy |
| --- | --- |
| Before | Yara's book club reads were bought in Apple Books, and the library stayed inside that one app. |
| After | BookLore keeps the ebook in a library on the Core and opens it in a browser, so Yara reads wherever the home Wi-Fi reaches. |
| Steps | Add the ebook to the family library → Open it in a browser on her laptop → Read it out on the terrace |
| Fact | BookLore manages and reads books, comics and PDFs, with automatic covers and metadata. |

| Check | Assessment |
| --- | --- |
| Character | Yara reading her book-club novel on the terrace fits her stated interest. |
| App | BookLore supports imported compatible files and server reading; external metadata fetching is disclosed. |
| Scene | The captured loungers support the terrace location and home-Wi-Fi scope. |
| Issue | A small input qualifier would clarify the independent ebook example beside earlier Apple Books purchases. |
| Recommendation | Name a compatible imported file, retain the metadata note and do not imply automatic purchase migration. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/27-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/27-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/27-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/27-mobile-more.jpg>) |

### 28 · Two businesses and two teenagers

`outro-street` · **Keep**

**Current caption:** The Companion Core upstairs holds Takumi's invoices, Esperanza's client folders and the slides Yara and Anouk made together.

| Check | Assessment |
| --- | --- |
| Character | The recap gives the adults' work and the teens' shared slides a place. |
| App | Invoices/files fit earlier tasks; slide hosting depends on the configuration addressed earlier. |
| Scene | The exterior closes the occupied penthouse story, not the other flats' lives. |
| Issue | No room-beat attribution correction applies. The separate closing invitation has the Core/store mismatch. |
| Recommendation | Keep the family recap and existing path; scope slide hosting earlier and align the separate closing. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/28-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/voss/28-mobile.jpg>) |

## Closing review

**Current closing:** A practice, a shop and two sets of homework can live on one Companion Core. Browse the Companion Hub store and pick your first apps.

**Revise:** The prose invites a Hub-store visit while the button says See Companion Core and opens https://ci.computer/core.

**Recommendation:** Invite exploration of Core for the practice, shop and schoolwork, preserving the label/URL. Keep privacy and setup claims task-specific and do not type the engine-added signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · The match starts on the sofa

`voss-scene-01-living-game` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-game | Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account. | Steam Headless, alternative to GeForce Now | Steam needs a Valve account. A Core may lack the graphics power a game wants. |

**Issue:** The exact part retains both the Valve-account sentence and its actual account/graphics note. Browser gameplay and particular hardware/game compatibility remain untested.

**Recommendation:** Keep the complete qualified excerpt, current chips, Core CTA and disclosures. Do not infer performance or remove the existing comparison hold on the separate landing page.

### 02 · Esperanza checks the summary

`voss-scene-02-kitchen-draft` · 16.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-draft | Paprika drafts a summary of letters from a client folder Esperanza connected to Companion Memory. In the kitchen, Esperanza checks each line against the originals. | Companion Memory | Messages pass through the chat service you choose. |

**Issue:** The exact caption retains the agent persona. The connected-folder scope, human line check and actual chat-service note are present.

**Recommendation:** Carry unnamed-agent wording and bounded professional-use review from source, preserving the note and runtime attribution.

### 03 · Invoicing the repairs

`voss-scene-03-nook-invoice` · 15.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-invoice | Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core. | Invio, alternative to FreshBooks | Client links only work for people who can reach the Core. |

**Issue:** Repair-tag invoicing fits Takumi and Invio. The actual part includes client-link reachability; FreshBooks comparison and Core destination fit.

**Recommendation:** Keep the manual input and note without adding bank automation, tax claims or a full-accounting comparison.

### 04 · Book club out on the terrace

`voss-scene-04-terrace-read` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| terrace-read | Yara's book club picks a novel as an ebook. She keeps it in BookLore on the Core and reads it on the terrace. | BookLore, alternative to Apple Books | BookLore fetches covers and details from outside. |

**Issue:** The caption's independent reading example has no explicit compatible-file input. Its actual external metadata note is present.

**Recommendation:** Carry the concise import qualifier from source, retaining BookLore/Apple Books chips, download CTA and existing disclosures.

### 05 · Concept art by the hearth

`voss-scene-05-living-playlist` · 18.27 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-playlist | By the hearth, Anouk feeds a character description into a ComfyUI pipeline on the Core. Three sketches come back, and she redraws the best one in her game notes. | ComfyUI, alternative to Midjourney | — |

**Issue:** The full text preserves Anouk's own redraw after three generated sketches. The per-part note is null; workflow/model/GPU setup has not been established.

**Recommendation:** Carry a short configuration qualification from source, keeping the human creative payoff and avoiding speed/quality promises. The current estimated 18.267-second plan is not evidence of an existing 18-second master.

### 06 · Spring service reminders

`voss-scene-06-living-sunday` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-sunday | Takumi uses Keila to write a spring reminder for customers whose bikes are due for a service. He sends it through an outside mail provider. | Keila, alternative to Mailchimp | Delivery depends on the mail provider. |

**Issue:** The exact part identifies manual campaign writing and outside mail delivery, with the actual provider-dependence note.

**Recommendation:** Keep the targeted reminder, Keila/Mailchimp chips, download CTA and existing disclosures.

### 07 · Takumi plans the parts order

`voss-scene-07-kitchen-stock` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-stock | Takumi counts inner tubes and brake pads at the shop on Friday. Back in the kitchen, he enters the counts in Grist for Saturday's order. | Grist, alternative to Airtable | — |

**Issue:** The caption clearly separates shop counting from kitchen data entry. Grist/Airtable comparison and Core CTA fit.

**Recommendation:** Keep the manual counts/order purpose; no bike-part prop or automatic inventory claim is needed.

### 08 · Two lines to rewrite

`voss-scene-08-kitchen-translate` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-translate | At the breakfast bar, Yara types her Spanish paragraph into LibreTranslate. Reading the English translation back, she spots two lines to rewrite. | LibreTranslate, alternative to DeepL | — |

**Issue:** Yara supplies her own Spanish and uses the translation to spot lines to rewrite. The excerpt does not assign grading or authorship to the app.

**Recommendation:** Keep the learning task, LibreTranslate/DeepL comparison and download CTA; language-model availability remains deployment scope.

### 09 · A due date on every repair

`voss-scene-09-nook-tags` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-tags | Each repair gets a task in Vikunja on the Core with the pick-up date. When a customer calls, Takumi reads the date from the list. | Vikunja, alternative to Todoist | — |

**Issue:** A dated repair task and human readback fit Vikunja, Takumi and the Todoist comparison.

**Recommendation:** Keep the concrete task/date action and Core CTA. Any notification delivery needs its own configured route.

### 10 · Is the frame under warranty?

`voss-scene-10-nook-warranty` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-warranty | A customer calls about a bike frame. Takumi opens the warranty card he scanned into Papra and checks the date on the receipt beside it. | Papra, alternative to Evernote | — |

**Issue:** Takumi consults existing scanned documents and checks a receipt date. Papra/Evernote chips and download CTA fit archiving.

**Recommendation:** Keep document retrieval; do not turn the question into an automatic warranty-entitlement decision.

## Character ads

### Esperanza · voss-esperanza

**Current hook:** Esperanza checks the summary

**Current captions:** Paprika drafts a summary of letters from a client folder Esperanza connected to Companion Memory. In the kitchen, Esperanza checks each line against the originals.

**Revise:** The manifest selects kitchen-draft and inherits the persona in its caption. Connected client context and her line-by-line review fit the role.

**Recommendation:** Carry source identity removal and bounded review/permission wording. Preserve the source chat-service qualification and attribution; the manifest's notes array is not a reliable substitute for render-plan card notes.

### Takumi · voss-takumi

**Current hook:** Invoicing the repairs

**Current captions:** Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core.

**Keep:** The manifest selects repair-tag invoicing, fitting Takumi, Invio and the writing desk. No digital persona appears in this excerpt.

**Recommendation:** Keep the caption, client-access qualification, FreshBooks chips, disclosures and Core CTA; ready status is not a configured-app test.

### Anouk · voss-anouk

**Current hook:** The match starts on the sofa

**Current captions:** Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account.

**Verify:** The manifest selects Steam browser gameplay and explicitly retains her Valve account. Hardware/game suitability remains unverified; the source card carries the graphics qualification.

**Recommendation:** Keep that source qualification in the render plan and preserve current disclosures/CTA. Do not claim tested gameplay or assume the manifest's diagnostic notes array contains all card notes.

### Yara · voss-yara

**Current hook:** Book club out on the terrace

**Current captions:** Yara's book club picks a novel as an ebook. She keeps it in BookLore on the Core and reads it on the terrace.

**Revise:** The manifest selects the terrace ebook scene and inherits its implicit file input.

**Recommendation:** Carry the compatible imported-file wording while retaining the metadata-fetch disclosure, BookLore/Apple Books comparison and Core CTA.

## Short-film selection

**Revise:** The eight selected parts are ftue-plug-in, ftue-join, ftue-hello, living-game, kitchen-draft, nook-invoice, terrace-read and outro-street. They cover the family coherently but inherit persona text and the ebook-input qualification; gameplay and slide-hosting configuration remain unverified. The plan estimates 85.964 seconds, with estimated baked durations and no voice lock.

**Recommendation:** Keep all eight flags, order and spatial values. Carry the source identity/input scopes and retain chat, game/account/hardware, client-link and metadata disclosures. Let the parent refresh timing; this is a script/selection review, not a newly voiced or approved audiovisual master.

| Selected stop | Current caption |
| --- | --- |
| ftue-plug-in | Esperanza plugs in the Companion Core on the living room console. It wakes and opens its own Wi-Fi network. |
| ftue-join | Takumi joins the Core's own network from his phone, then picks the family's home network. |
| ftue-hello | Esperanza messages the agent she named Paprika. The reply comes from the Core, along the hall from her standing desk. |
| living-game | Anouk's game runs on the Core, and her laptop shows it in a browser tab. She signs in with her own Valve account. |
| kitchen-draft | Paprika drafts a summary of letters from a client folder Esperanza connected to Companion Memory. In the kitchen, Esperanza checks each line against the originals. |
| nook-invoice | Takumi used FreshBooks for bike repairs. At his desk, he turns today’s repair tags into invoices with Invio on his Core. |
| terrace-read | Yara's book club picks a novel as an ebook. She keeps it in BookLore on the Core and reads it on the terrace. |
| outro-street | The Companion Core upstairs holds Takumi's invoices, Esperanza's client folders and the slides Yara and Anouk made together. |

## Recommended next update

- Make a later copy-only source pass for voss-01 through voss-09, retaining the exact cast/ages/work/archetypes, house/slug, app and service mappings, all IDs, attribution/approval, anchors/cameras/emphasis, film flags, existing More/control structure and CTA.
- Remove identities across profiles, captions, spoken lines, rendered detail before/after, hidden detail steps/facts and notes. Preserve operational runtime/voice/memory and human approval; keep Papra and other real software names.
- Align photo inputs, an approved naming plan and full result checks. Keep actual connected-folder/tool access Verify; do not promise arbitrary file access.
- Correct Habitica native task terminology, distinguish Nextcloud permissions from folder names and qualify Collabora's configured document host.
- Keep verified tldraw wrapper capabilities; leave domain/build/licence state and ComfyUI runtime/model setup under Verify without inventing paid requirements or performance claims.
- Clarify the compatible ebook input, preserve all current source/cut qualifications and align the closing invitation. Respect protected professional/school metadata and avoid invented jurisdiction, grade or cultural biography.
- The parent owns generated cuts/ads/film timing, exports, Desktop packaging and final wording. No operational testing, new props, app wiring, camera changes or media rendering is recommended in this audit.

## Product evidence

- [Habitica official FAQ](https://habitica.com/static/faq): Habits, Dailies and To-Dos are task types; Quests use a separate party/quest-scroll mechanism. This supports study-topic To-Dos and game progress, not creating a native Quest for each exam topic.

- [Nextcloud file-sharing documentation](https://docs.nextcloud.com/server/stable/user_manual/en/files/sharing.html): File access depends on users/groups, shares and adjustable permissions. Separate folder names alone do not establish separation between practice, shop and family access.

- [Nextcloud's Collabora integration project](https://github.com/nextcloud/richdocuments): Collabora supports real-time document collaboration through an integrated host; this project connects its document storage to a separate Collabora server. It supports the coediting premise but does not establish this household's document-host connection.

- [FoxxMD tldraw self-hosted implementation](https://github.com/FoxxMD/tldraw-selfhosted): The exact image family provides file-backed rooms/uploads and multiplayer sync. Its README distinguishes localhost use from builds for SSL domains requiring a valid SDK licence, including an application-based hobby option. Actual hostname/build/licence state remains unverified; no paid requirement is assumed.

- [ComfyUI first-generation workflow documentation](https://docs.comfy.org/get_started/first_generation): Local text-to-image work uses a configured node workflow and model files, with output written by a save node. This supports Anouk's creative task, not a guarantee that every installed Core already has a runnable workflow, weights or suitable runtime.

- [BookLore upstream project](https://github.com/booklore-app/booklore): BookLore imports files into a server library, reads supported ebook formats and fetches metadata externally. This supports an imported compatible ebook, not an established migration path for every earlier Apple Books purchase.

- [Invio upstream project](https://github.com/kittendevv/invio): Invio targets self-hosted invoicing. This supports turning repair information into invoices; it does not prove this household's print/client-access route or establish accounting, tax or jurisdictional compliance.

## Limits

- Read-only audit of all 28 stops, profiles/jobs/limits, home description, day outline, capabilities, dialogue, notes and closing; all 22 authored detail objects; house/plan and locked poses; relevant catalogue/media/package metadata; ten exact derived scene plans; four current character ads; and the eight-part film selection.
- Current More renders detail.before and detail.after only (assets/story/popup.ts:305). Every authored steps/fact field was also reviewed as hidden source/review copy. No separate why/how/result/local/paid/free detail keys are present; capability/cost boundaries were assessed where actually authored.
- Viewed both /home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/voss-desktop.jpg and voss-mobile.jpg. Inspected full main frames 09-desktop.jpg, 24-desktop.jpg and 26-mobile.jpg, and expanded frames 06-desktop-more.jpg, 15-mobile-more.jpg, 19-desktop-more.jpg, 20-desktop-more.jpg, 25-mobile-more.jpg, 26-desktop-more.jpg and 27-mobile-more.jpg.
- The index records 56 main and 44 expanded frames, all main cards shown and every recorded expansion changing text. There is no page overflow or demo pin; maximum recorded target overlap is about 12.8%. The parent confirmed open/close checks for all More panels. Bounded cards may scroll, so initial footer crops are not inaccessible-text findings.
- More expansion changes UI copy, not 3D props, apps, models, files or hardware. Visual Keep/Verify judgments do not certify full geometry, camera transitions, release readiness or real service operation.
- The occupied l3 unit has the living-room console, library writing desk, office standing desk/shelf and separate teen bedrooms; the terrace pose resolves to loungers. Narrated laptops, documents, people, couriers, wheels and printers need not be modeled.
- Locked bedroom/office/terrace poses and the source's intentional camera-cut notes were reviewed. No new spatial path or room mapping is proposed, and no assertion that all building spaces are walkable is made.
- The recorded housing comparison covers only the occupied penthouse level: 134.4 square metres, about 1,447 square feet, including its furnished stair hall. Other flats, shops, lower common levels and terrace are excluded. The historical construction method is not a current property quote, household income or family biography.
- The exact scene-plan parts retain their actual notes: Steam account/graphics, Memory chat transport, Invio reachability, BookLore metadata and Keila provider dependence. Full captions and complete-sentence excerpts were checked directly, rather than assuming template text or an omitted note.
- Character-ad manifest notes are planning diagnostics, while current ad-plan handling also includes source card.note (scripts/film/ads-lib.mts). No missing disclosure was inferred solely from an empty manifest notes array. Actual rendered audiovisual outputs were not established or inspected.
- No new audiovisual masters or game/video rerenders were produced. These ten plans and four ads are derived scripts, not independent voiced 18-second UnCloud masters; baked durations are estimated and voiceSha is null.
- Seven focused primary sources were used. Blocked vendor SDK/blog pages were not treated as verified content; the accessible integration project and package configuration support the bounded Collabora finding.
- ComfyUI's compose declares /dev/dri and /dev/kfd plus persistent model/output paths. Actual host driver/runtime, model files, pipeline and fit remain Verify. Steam's inspected package declares no GPU device, and the existing source already warns about graphics suitability.
- The tldraw image is FoxxMD's file-backed implementation with /app/data mounted. A generic browser-only persistence criticism would be inaccurate. Actual hostname/build/licence conditions remain Verify; no mandatory payment or production entitlement was established.
- OpenClaw has its own app data mount, but shop-photo access and original-file/part-number mapping are unverified. No cross-app mount, filesystem tool, approved mutation or live photo result was tested.
- Collabora document-host integration, Nextcloud users/sharing rules, Memory folder import/model route, notification channels, ebook-file compatibility and client-link/print paths remain household setup questions. No apps, accounts, licences, games or devices were configured or tested.
- Package pins differ from some catalogue versions, including first-party agents, Invio, Habitica, Nextcloud and BookLore. Current upstream documentation establishes possibilities, not the installed household version or legal/professional compliance.
- Professional document work was assessed as drafting, checking and file handling. No jurisdiction, legal advice, guaranteed filing compliance or warranty entitlement was inferred. Existing separate family workflows were not misrepresented as proof that a comparison service lacks equivalent features.
- First-run/outro may name human participants without member IDs. The legacy shared room narration is assessed in its actual UI context; no actor/schema violation was invented. The teens' described tasks do not assert conversational-agent use or require inferred cultural background.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/voss-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/voss-mobile.jpg>)
