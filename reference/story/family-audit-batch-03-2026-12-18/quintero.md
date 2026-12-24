> Historical audit: see the [updated quintero script](../family-copy-update-batch-03-2026-12-18/quintero.md). Images below preserve the pre-update review state.

# Quintero · Cocoon · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 24 authored stops, cast/work/age records, dialogue, notes, chronology and closing, all ten derived scene cuts with their actual per-part notes/chips, four character-ad plans and the eight-part family-film selection. The family use cases largely fit: Marisol plans around clinic shifts and manages household paperwork; Andres applies his devops interests to home scripts and availability; Camila researches and records observations; Mateo paints and models the same imagined dragon. The main changes concern legacy agent identities, an unexplained photo-to-library/album handoff, ambiguous drawing versus Markdown storage, receipt/document checks and the closing destination. Exact Planning storage, alert delivery and messaging configuration remain Verify questions, not demonstrated product failures. Both complete tour contact sheets and eight full frames were inspected. No production source was changed for this audit.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Cocoon |
| Family / source variant | Quintero · quintero |
| Estimated construction comparison | $380,000; approximately 220 m² / 2,371 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two parents, two children and one Companion Core on the living room mantel. |
| Current family introduction | Marisol manages a clinic office and Andres works in devops. Camila, ten, and Mateo, seven, each have a room upstairs. One Companion Core on the living room mantel serves all four. |
| Source | [content/families/quintero.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json) |
| Camera lock | [content/families/quintero.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=cocoon&family=quintero) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Marisol | 38 / parent | clinic office manager | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Andres | 40 / parent | devops engineer | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Camila | 10 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Mateo | 7 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Marisol's clinic-office role is used for her own shift planning, not an invented patient-data workflow. School forms, family passwords, shopping and lesson budgeting are credible household responsibilities.
- Andres writes home scripts, records issues and explains supplied changes. The scripts do not claim an agent fixes code, runs CI or automatically reads a repository.
- Camila's bee research, translated school news and bean counts are concrete learning tasks. Neither child is given an agent or a chat-model conversation.
- Mateo's painted-to-digital dragon provides a useful creative thread, and the source correctly distinguishes a Core-served Blockbench editor from saving a model himself.
- The actual frames support the mantel/Core, chesterfield, separate family-room and den TVs, breakfast bar, children's desk/easel/toy box and two garden beds. Missing rendered people are expected; offscreen portable devices do not make the narrated uses implausible.
- Film-picking turns, a grandmother hearing school news and playful bean-count rivalry can remain warm family moments. Spanish is explicitly authored; no further ethnicity, migration, religion or cultural biography should be inferred.

## Findings and recommendations

### quintero-01 · P1 · member companion records; ftue-hello; dining-thimble; dining-willow; author notes; derived scene 09 and family film

Confirmed source identities remain: Willow and Thimble have personal names and personality triples. The greeting names the agent, both drafting bodies use personal identities, and an internal note still says his Thimble beat. Current UI labels saying Agent do not remove those words from source captions, narration or the derived cut.

**Recommendation:** Remove companion name/personality fields and personal identities from all prose and notes in the later copy pass. Use the agent or the actual product name Hermes, keeping operational job/runtime/voice/memory/limits and all existing IDs. Retain human review/send behaviour; the family-update dialogue can use a plain review prompt rather than the pipeline joke if it distracts from the household audience.

**Evidence:** [content/families/quintero.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:27>); [content/families/quintero.json:49](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:49>); [content/families/quintero.json:273](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:273>); [content/families/quintero.json:279](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:279>); [content/families/quintero.json:484](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:484>); [content/families/quintero.json:554](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:554>); [content/families/quintero.json:926](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:926>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); `reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1 (houses.quintero.variants[8])`

### quintero-02 · P2 · living-plan capability/body; derived scene 05

Planning clinic shifts is a good personal-planner task. The precise one-local-file claim is version-dependent: the catalogue and sibling manifest describe that arrangement, while current upstream describes Markdown plus SQLite indexing. This is a confirmed documentation difference, not evidence that the installed family app is broken or that the claim is false for every release.

**Recommendation:** Say Marisol records or checks her time blocks on the Core. Leave the exact file architecture to a verified version note. Preserve Companion Planning for her own availability, distinguish it from Yuvomi's family plans, and do not add clinic-system integration, patient records or automatic calendar sync.

**Evidence:** [content/families/quintero.json:293](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:293>); [content/families/quintero.json:306](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:306>); [content/families/quintero.json:930](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:930>); [content/story/catalog-apps.json:560](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:560>); [../CI-Marketplace/apps/ci-planning/config.json:13](</home/liam/devel/ci/CI-Marketplace/apps/ci-planning/config.json:13>); `reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1 (houses.quintero.variants[4])`

### quintero-03 · P2 · mateo-paint; outro-street; derived scene 03; quintero-mateo ad; selected film

The script jumps from Marisol taking a photo to LibrePhotos adding it to an album by date, omitting the file import and album action. The package does enable uploads and supports library storage, so this is not an unavailable-upload finding. Current upstream distinguishes manual albums from generated date/event groups, while the exact pinned-version behaviour remains unverified. Full frames show the easel side/back and a narrow strip of simple coloured shapes; they do not establish an identifiable dragon or an album result.

**Recommendation:** Keep Mateo's narrated dragon and the later Blockbench connection. Make Marisol save/upload the photo into the library and add it to the existing family album, or find the imported photo by date, rather than implying the camera action alone creates an album. Do not claim the present canvas visibly changes or displays a recognisable dragon. Let the closing archive refer to the imported photograph, not physical paint automatically digitised by the Core.

**Evidence:** [content/families/quintero.json:696](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:696>); [content/families/quintero.json:713](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:713>); [content/families/quintero.json:753](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:753>); [content/families/quintero.json:913](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:913>); [content/story/ads.json:6093](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:6093>); [../CI-Marketplace/apps/librephotos/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/librephotos/config.json:14>); [../CI-Marketplace/apps/librephotos/docker-compose.json:38](</home/liam/devel/ci/CI-Marketplace/apps/librephotos/docker-compose.json:38>); [../CI-Marketplace/apps/librephotos/docker-compose.json:94](</home/liam/devel/ci/CI-Marketplace/apps/librephotos/docker-compose.json:94>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/18-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/18-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/18-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/18-mobile.jpg>)

### quintero-04 · P2 · camila-moon

Camila drawing and labelling moon phases is age-appropriate. Draws in Obsidian followed by plain Markdown files leaves the drawing mechanism and storage unclear. The installed-package declaration supplies the desktop app through a browser, not proof of a drawing plugin; image attachments and JSON Canvas are different from plain-text notes. The bed/room capture shows no drawing interface, but offscreen device use is not itself a contradiction.

**Recommendation:** Keep Obsidian and the existing room anchor. Describe Camila recording/labeling the phases in her notes; if drawings are mentioned, distinguish attached images from their Markdown labels. Do not invent a freehand plugin, a new app, an automatic moon measurement or a changed wall picture.

**Evidence:** [content/families/quintero.json:657](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:657>); [content/families/quintero.json:676](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:676>); [content/story/catalog-apps.json:7958](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7958>); [../CI-Marketplace/apps/obsidian/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/obsidian/config.json:14>); [../CI-Marketplace/apps/obsidian/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/obsidian/docker-compose.json:6>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/17-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/17-desktop.jpg>)

### quintero-05 · P2 · den-watch; Uptime Kuma/Datadog task comparison

Availability checks fit Andres's devops background, but getting an alert requires a monitor and a configured notification route. The inspected package supplies the application and persistent data, not evidence that the family's URLs, destination or delivery test exist. The body is plausible with setup; the captured den does not prove an alert. The existing Datadog mapping must remain about availability checks, not full observability parity.

**Recommendation:** Frame the action as Andres checking monitors he has configured and receiving notifications through his chosen, tested channel. Keep the channel choice/setup question under Verify; do not invent a new service, automatic repair or a universally local alert path. Scope the existing comparison to the endpoint checks shown in the story.

**Evidence:** [content/families/quintero.json:812](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:812>); [content/families/quintero.json:823](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:823>); [content/families/quintero.json:826](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:826>); [../CI-Marketplace/apps/uptime-kuma/config.json:20](</home/liam/devel/ci/CI-Marketplace/apps/uptime-kuma/config.json:20>); [../CI-Marketplace/apps/uptime-kuma/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/uptime-kuma/docker-compose.json:6>); [../CI-Marketplace/apps/uptime-kuma/docker-compose.json:10](</home/liam/devel/ci/CI-Marketplace/apps/uptime-kuma/docker-compose.json:10>)

### quintero-06 · P2 · dining-forms capability/body; derived scene 01; quintero-marisol ad; selected film

School-form OCR and retrieval fit Paperless-ngx. The inherited capability promises reading/tagging every page, and the body gives the archive all the classification agency without mentioning configured matching or Marisol's check. Paperless does support automatic matching; the concern is unqualified accuracy/granularity, not absence of that feature. The table frame supplies context, not scan/tag/search evidence.

**Recommendation:** Describe Marisol importing the school-form scans, checking the document labels and finding the form she needs. Keep the Evernote comparison limited to archiving/retrieval, and avoid suggesting a scanner is built into the Core or each PDF page becomes a separately tagged document automatically.

**Evidence:** [content/families/quintero.json:432](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:432>); [content/families/quintero.json:448](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:448>); [content/story/ads.json:5853](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:5853>); [content/story/catalog-apps.json:3106](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:3106>); [content/story/app-media.json:1168](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:1168>); [/home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/frames.json:817](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/frames.json:817>)

### quintero-07 · P3 · ftue-pick to ftue-hello; family overview and room-ordered chronology

The family walks away directly before the first greeting, without an installation/return bridge. Saturday shift planning, a Friday fee, after-school moon notes and Sunday monitoring are reasonable separate moments, but the overview does not establish a week of examples. There is no authored family.day timeline. The Friday fee can be the coming Friday; it is not a proven date contradiction.

**Recommendation:** Add a brief installation/return transition and frame the room tour as moments across the family's week. Preserve beat order, the siblings' film turns and the separate learning tasks. A future day outline, if added by its owner, should put morning and after-school entries in time order rather than treating the tour route as a clock.

**Evidence:** [content/families/quintero.json:11](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:11>); [content/families/quintero.json:242](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:242>); [content/families/quintero.json:274](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:274>); [content/families/quintero.json:306](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:306>); [content/families/quintero.json:412](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:412>); [content/families/quintero.json:676](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:676>); [content/families/quintero.json:823](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:823>)

### quintero-08 · P2 · closing; outro-street and film ending

Confirmed destination mismatch: the closing asks visitors to browse the Companion Hub store, while the only closing button says See Companion Core and opens the Core page. The family-archive recap is coherent once the photo handoff is explicit; no new family event is needed.

**Recommendation:** Keep the button label/destination and invite visitors to see the Core for family forms, photos, learning and home projects. Keep app selection/comparisons in their existing links. Do not add savings, an all-local guarantee or a claim that the visible tour operates the apps.

**Evidence:** [content/families/quintero.json:913](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:913>); [content/families/quintero.json:919](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:919>); [content/families/quintero.json:921](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:921>)

### quintero-09 · P2 · ftue-hello; dining-thimble; dining-willow; messaging/model setup

The two source companion records do not prove both parents' messaging identities are paired. The catalogue describes one initially trusted Hermes user ID and allows optional cloud model keys. The local-model swim-note example is a configured possibility, not a verified deployment. Importantly, derived scene 09 already includes its real per-part chat-service note; this audit does not report that note as missing.

**Recommendation:** Place the greeting after the chosen channel is paired, retain all chat-service notes and keep the parents supplying notes, reviewing drafts and sending messages. State the local-model condition concisely without asserting that the channel is local or that the agent reads clinic records, a vault or Forgejo automatically. Leave trusted-user/backend settings under Verify.

**Evidence:** [content/families/quintero.json:274](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:274>); [content/families/quintero.json:275](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:275>); [content/families/quintero.json:484](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:484>); [content/families/quintero.json:488](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:488>); [content/families/quintero.json:554](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:554>); [content/families/quintero.json:558](</home/liam/devel/ci/CI-Virtual-Home/content/families/quintero.json:558>); [content/story/catalog-apps.json:456](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:456>); `reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json:1 (houses.quintero.variants[8].parts[0].note)`

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel on the front step | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the shared arrival and existing route. Avoid claiming the still demonstrates a physical handoff. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the unboxing story and mantel wording. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the sequence and existing emphasis values. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the three-step setup order and phone rows. |
| 05 `ftue-pick` | Pick the first agent and apps | [Yuvomi](https://hub.ci.computer/store/yuvomi), [Linkwarden](https://hub.ci.computer/store/linkwarden) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Revise | Bridge installation to the first message and frame later scenes as weekly moments. Keep all apps and the installation internet note. |
| 06 `ftue-hello` | Willow says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Marisol | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use generic agent wording and a short after-pairing context; retain the chat-service note. |
| 07 `living-plan` | Marisol blocks out her shifts | [Companion Planning](https://hub.ci.computer/store/ci-planning) | Marisol | plan tasks and time blocks in one local file on your Core | Living and family rooms; medium view of chesterfield sofa | chesterfield sofa; caption navigation only | Verify | Keep her manual time-block task and say it stays on the Core; verify or omit the file-count detail. |
| 08 `living-film` | Who picks the next film? | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Mateo | stream your own movies, shows and music to every screen in the house | Living and family rooms; wide view of tv stand | tv stand; caption navigation only | Keep | Keep the turns and Core-hosted library context. Do not call the still proof of playback. |
| 09 `kitchen-bar` | Basil for the next shop | [HomeHub](https://hub.ci.computer/store/homehub) | Andres | keep a shared household shopping list | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation only | Keep | Keep the manually added basil and task-specific Cozi comparison. |
| 10 `kitchen-fridge` | The fee for recorder lessons | [monetr](https://hub.ci.computer/store/monetr) | Marisol | budget around recurring expenses by setting money aside for upcoming bills and goals | The kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep the fee-budget check and YNAB task mapping; preserve the distinction between budget records and actual payment. |
| 11 `dining-forms` | Searchable school forms | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Marisol | scan and file your paperwork; it reads every page, tags it and makes it searchable | At the dining table; medium view of farmhouse table | farmhouse table; caption navigation only | Revise | Give Marisol the import/check/retrieve action, retaining the existing app and scene. |
| 12 `dining-thimble` | Andres explains what changed | [Hermes](https://hub.ci.computer/store/ci-hermes) | Andres | an agent that connects to chat apps, email and more from one self-hosted app | At the dining table; medium view of farmhouse table | farmhouse table; caption navigation only | Revise | Use generic agent wording, keep Andres editing/sending, and make any review prompt clear to a household audience. |
| 13 `dining-vault` | One vault for three passwords | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Marisol | store every password in a vault you host; works with the Bitwarden apps | At the dining table; wide view of room | room; caption navigation only | Keep | Keep the limited lookup task and distinguish the server product from the compatible clients. |
| 14 `dining-willow` | A missed swim lesson, explained | [Hermes](https://hub.ci.computer/store/ci-hermes) | Marisol | an agent that connects to chat apps, email and more from one self-hosted app | At the dining table; close view of farmhouse table | farmhouse table; caption navigation only | Revise | Keep Marisol reviewing/sending and the channel note; remove the personal agent name and leave backend verification open. |
| 15 `camila-pages` | Camila sorts her bee research | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Camila | save web pages with a screenshot and a PDF so they survive link rot | Camila’s room; medium view of kids desk | kids desk; caption navigation only | Keep | Keep the already-saved PDF and manual tags. Do not add a guarantee of preserving every site. |
| 16 `camila-card` | Camila reads to her grandmother | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Camila | translate text and documents on your own Core | Camila’s room; close view of kids desk | kids desk; caption navigation only | Keep | Keep the downloaded-model condition and Camila as the reader; avoid expanding the family's cultural biography. |
| 17 `camila-moon` | Camila maps the moon’s phases | [Obsidian](https://hub.ci.computer/store/obsidian) | Camila | the Obsidian note app in your browser; notes stay as local Markdown files | Camila’s room; medium view of single bed | single bed; caption navigation only | Revise | Say she records/labels the phases in notes, or distinguish an attached drawing from its text labels; add no plugin or scene prop. |
| 18 `mateo-paint` | A portrait of Mateo’s dragon | [LibrePhotos](https://hub.ci.computer/store/librephotos) | Mateo | find photos by face, object and place, with albums built by date and location | Mateo’s room; medium view of easel | easel; caption navigation only | Revise | Keep the dragon thread, but make Marisol import the photo and add it to the family album or find it by date. |
| 19 `mateo-blocks` | One dragon, built twice | [Blockbench](https://hub.ci.computer/store/blockbench) | Mateo | model low-poly 3D art and Minecraft-style models in your browser | Mateo’s room; close view of toy box | toy box; caption navigation only | Keep | Keep the manual modelling/save action and link to the narrated drawing. If save detail is expanded later, distinguish a browser export from a Core archive. |
| 20 `den-repo` | Andres tracks his script changes | [Forgejo](https://hub.ci.computer/store/forgejo) | Andres | host your own git repositories, issues and pull requests on your Core | Andres in the den; medium view of sofa | sofa; caption navigation only | Keep | Keep the home-repository task and GitHub comparison limited to code/issue hosting. |
| 21 `den-watch` | Andres watches the house’s apps | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Andres | watch your sites and services and get an alert when one goes down | Andres in the den; wide view of room | room; caption navigation only | Verify | Refer to configured checks and a chosen/tested notification route; retain the availability-only comparison and leave setup under Verify. |
| 22 `den-dns` | Filtering ads on the den TV | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Andres | block ads, trackers and bad domains for devices on your network at the DNS level | Andres in the den; medium view of wall tv | wall tv; caption navigation only | Keep | Keep the conditional device/DNS language and NextDNS task mapping; do not add detection counts, safety or complete video-ad removal claims. |
| 23 `garden-beans` | Whose row of beans is winning? | [Grist](https://hub.ci.computer/store/grist) | Camila | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Out in the garden; close view of garden beds | garden beds; caption navigation only | Keep | Keep the manual counts and playful tone; do not turn visible decorative plants into measured app data. |
| 24 `outro-street` | A family archive on the mantel | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Revise | Echo the imported photo and shared household benefit, then invite visitors to see the existing Core destination. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel on the front step

`ftue-delivery` · **Keep**

**Current caption:** A parcel waits on the front step. Andres carries the Companion Core through the foyer to the living room.

| Check | Assessment |
| --- | --- |
| Character | An adult carrying the delivery inside is ordinary household setup. |
| App | Arrival, not a software feature claim. |
| Scene | 01 desktop shows the entrance and open doorway; mobile looks through it into the living area. No rendered courier or parent is expected. |
| Issue | No material editorial contradiction; the parcel and carrying action are narrated rather than shown operating. |
| Recommendation | Keep the shared arrival and existing route. Avoid claiming the still demonstrates a physical handoff. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Marisol lifts the Core out and sets it on the mantel.

| Check | Assessment |
| --- | --- |
| Character | Marisol placing the Core is a plausible adult task. |
| App | No app capability is claimed. |
| Scene | 02 full desktop shows the Core on the fireplace-area mantel/shelf and the surrounding mirror/candles; mobile uses the same context. |
| Issue | No contradiction between the public mantel description and the shelf-style hero metadata. The frame does not certify package contents. |
| Recommendation | Keep the unboxing story and mantel wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Andres plugs in the cable and Mateo presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Andres helping seven-year-old Mateo press the button is natural shared setup. |
| App | Uses the existing Core setup sequence. |
| Scene | 03 desktop/mobile focus on the Core. People and the cable/button action are narrated. |
| Issue | No additional editorial contradiction; the capture is not a hardware/network test. |
| Recommendation | Keep the sequence and existing emphasis values. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** Marisol opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Marisol can choose Wi-Fi settings on her phone. |
| App | Core-network joining and home-network selection are distinguished. |
| Scene | 04 desktop includes the stylised phone rows beside the Core; mobile prioritises the caption/Core view. |
| Issue | No claim that a real phone or home network is being controlled by the tour. |
| Recommendation | Keep the three-step setup order and phone rows. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick` · **Revise**

**Current caption:** In the Companion Hub store, Marisol picks Hermes, and the family adds Yuvomi and Linkwarden. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | An adult choosing the agent and household apps fits this family. |
| App | Yuvomi family planning and Linkwarden research fit; they need not replace Marisol's separate personal time blocks or HomeHub shopping. |
| Scene | 05 shows the Core with the app-choice card, not an installation completing. |
| Issue | Walking away immediately before messaging needs a short return/install bridge. |
| Recommendation | Bridge installation to the first message and frame later scenes as weekly moments. Keep all apps and the installation internet note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/05-mobile.jpg>) |

### 06 · Willow says hello

`ftue-hello` · **Revise**

**Current caption:** Marisol messages Willow, the agent she named. Willow answers from the Core on the mantel beside her.

**Agent dialogue (current source):** Good morning. I am Willow. What shall we start with?

| Check | Assessment |
| --- | --- |
| Character | Marisol's first message fits the household setup. |
| App | A paired Hermes channel can return a greeting; channel/backend configuration is not evidenced. |
| Scene | 06 shows Core context and a caption, not a live chat client. |
| Issue | The title, body and dialogue still give the agent a personal identity. |
| Recommendation | Use generic agent wording and a short after-pairing context; retain the chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/06-mobile.jpg>) |

### 07 · Marisol blocks out her shifts

`living-plan` · **Verify**

**Current caption:** On Saturday morning, from the chesterfield, Marisol blocks out her clinic shifts. Companion Planning keeps the time blocks in one local file on the Core.

| Check | Assessment |
| --- | --- |
| Character | Planning around her clinic shifts is credible for Marisol without bringing patient work home. |
| App | Personal time blocks fit Companion Planning. Exact single-file storage depends on the installed release. |
| Scene | 07 shows the living-room chesterfield and coffee table. A planner screen is not visible. |
| Issue | Catalogue/package wording and current upstream storage descriptions differ. |
| Recommendation | Keep her manual time-block task and say it stays on the Core; verify or omit the file-count detail. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/07-mobile.jpg>) |

### 08 · Who picks the next film?

`living-film` · **Keep**

**Current caption:** Camila gets to choose a film before lunch. Afterwards it’s Mateo’s turn. Jellyfin streams their picks from the Core to the family room TV.

| Check | Assessment |
| --- | --- |
| Character | Camila and Mateo taking turns is a warm, credible shared leisure task; the Mateo badge need not erase Camila's first turn. |
| App | Jellyfin streaming their stored media fits the Plex task mapping; no other subscription catalogue is promised. |
| Scene | 08 shows the Family Room TV and seats, distinct from the den TV. The screen is blank, not playing a film. |
| Issue | No necessary chronology or role contradiction in separate film turns. |
| Recommendation | Keep the turns and Core-hosted library context. Do not call the still proof of playback. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/08-mobile.jpg>) |

### 09 · Basil for the next shop

`kitchen-bar` · **Keep**

**Current caption:** At the breakfast bar, Andres adds basil to the family’s shopping list in HomeHub. Whoever does the shopping can see it there.

| Check | Assessment |
| --- | --- |
| Character | Andres adding a household ingredient gives him a practical task beyond code. |
| App | HomeHub shared shopping fits, separately from Yuvomi plans and personal budgeting. |
| Scene | 09 shows the breakfast bar and stools; no shopping-list interface is present. |
| Issue | No automatic pantry recognition, purchase or cross-app sync is claimed. |
| Recommendation | Keep the manually added basil and task-specific Cozi comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/09-mobile.jpg>) |

### 10 · The fee for recorder lessons

`kitchen-fridge` · **Keep**

**Current caption:** By the fridge, Marisol remembers the recorder lesson fee is due on Friday. She checks how much she’s set aside for it in monetr.

| Check | Assessment |
| --- | --- |
| Character | Checking a child's lesson-fee allocation is a plausible household task for Marisol; which child studies recorder need not be invented. |
| App | monetr supports manually maintained allocations. Checking an allocation is not transferring money, paying the fee or promising a live bank balance. |
| Scene | 10 shows the fridge/kitchen; no recorder, bill or budget screen is claimed to be visible. |
| Issue | No false money-movement or mandatory bank-integration claim. Friday can be an upcoming deadline after Saturday's planning example. |
| Recommendation | Keep the fee-budget check and YNAB task mapping; preserve the distinction between budget records and actual payment. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/10-mobile.jpg>) |

### 11 · Searchable school forms

`dining-forms` · **Revise**

**Current caption:** Marisol kept school forms in Evernote. Now Paperless-ngx reads and tags the scans on her Core. She can search them from the table.

| Check | Assessment |
| --- | --- |
| Character | Household school-form filing fits Marisol without implying clinic-record access. |
| App | Paperless-ngx OCR/search fits; classification needs configured matching and review. |
| Scene | 11 shows the dining table and places, not a scanner, forms or an archive result. |
| Issue | The capability and body make document tagging sound unqualified. |
| Recommendation | Give Marisol the import/check/retrieve action, retaining the existing app and scene. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/11-mobile.jpg>) |

### 12 · Andres explains what changed

`dining-thimble` · **Revise**

**Current caption:** Andres sends Thimble three lines about this week’s changes to the Core. Thimble drafts a note for the family. Andres edits and sends it himself.

**Agent dialogue (current source):** Plain version is here. Cut whatever reads like a pipeline.

| Check | Assessment |
| --- | --- |
| Character | Andres translating his own home-maintenance summary into a family note fits his job and family role. |
| App | Drafting from three supplied lines fits Hermes; the copy does not promise repository inspection or automatic changes. |
| Scene | 12 shows the dining-table workspace rather than a den desk or operating chat. |
| Issue | The body retains a personal agent name; delivery/backend settings remain unverified. |
| Recommendation | Use generic agent wording, keep Andres editing/sending, and make any review prompt clear to a household audience. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/12-mobile.jpg>) |

### 13 · One vault for three passwords

`dining-vault` · **Keep**

**Current caption:** Marisol keeps the school, library and swim club passwords in VaultWarden on the Core. She can use the Bitwarden apps to look them up.

| Check | Assessment |
| --- | --- |
| Character | School, library and swim-club credentials are appropriate family administration for Marisol. |
| App | VaultWarden with compatible Bitwarden clients fits. Lookup does not imply that everyone shares her entire vault. |
| Scene | 13 shows dining-room context, not passwords or a credential-management screen. |
| Issue | No automatic migration, remote access or exposure to the children is asserted. |
| Recommendation | Keep the limited lookup task and distinguish the server product from the compatible clients. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/13-mobile.jpg>) |

### 14 · A missed swim lesson, explained

`dining-willow` · **Revise**

**Current caption:** Marisol messages Willow about a missed swim lesson. Willow drafts the note to the coach on the Core’s local model. Marisol reads it and sends it herself.

**Agent dialogue (current source):** Draft is ready, Marisol. Read it and change what you like.

| Check | Assessment |
| --- | --- |
| Character | Marisol explaining a missed swim lesson is a specific, plausible parenting task. |
| App | A locally configured Hermes backend can draft from her supplied notes; the chosen messaging channel still carries messages. |
| Scene | 14 shows the table, with no live draft or send action. |
| Issue | Personal identity remains, and the local-model statement is a configuration-dependent scenario. |
| Recommendation | Keep Marisol reviewing/sending and the channel note; remove the personal agent name and leave backend verification open. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/14-mobile.jpg>) |

### 15 · Camila sorts her bee research

`camila-pages` · **Keep**

**Current caption:** At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF.

| Check | Assessment |
| --- | --- |
| Character | Ten-year-old Camila tagging bee-research links is concrete, age-appropriate school work without chat AI. |
| App | Linkwarden tags and an already preserved PDF fit. This is a saved link/page, not guaranteed per-page tagging within a PDF. |
| Scene | 15 full desktop shows her desk and chair, without a browser or visible research page. |
| Issue | No instant recovery or failed preservation is asserted; saved PDF is an appropriate prerequisite. |
| Recommendation | Keep the already-saved PDF and manual tags. Do not add a guarantee of preserving every site. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/15-mobile.jpg>) |

### 16 · Camila reads to her grandmother

`camila-card` · **Keep**

**Current caption:** Camila’s grandmother reads Spanish. With the language models already downloaded, Camila translates the school news on the Core using LibreTranslate. She reads a paragraph aloud.

| Check | Assessment |
| --- | --- |
| Character | Camila reading school news to her grandmother is a warm language activity; the grandmother's Spanish reading is explicitly authored. |
| App | LibreTranslate text translation after model downloads fits. Camila reads aloud; no text-to-speech feature is assigned to the app. |
| Scene | 16 shows the same desk, not a live translation result. The grandmother may be offscreen without a scene contradiction. |
| Issue | No perfect-translation, inferred nationality or new communication-service claim. |
| Recommendation | Keep the downloaded-model condition and Camila as the reader; avoid expanding the family's cultural biography. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/16-mobile.jpg>) |

### 17 · Camila maps the moon’s phases

`camila-moon` · **Revise**

**Current caption:** After school, Camila draws the moon’s phases in her Obsidian notes and labels each one. The notes are plain Markdown files on the Core.

| Check | Assessment |
| --- | --- |
| Character | Moon-phase notes and labels suit Camila's learning interest; a bedroom anchor does not imply sleep. |
| App | Obsidian can hold notes and attachments, but drawing format/plugin and the all-Markdown implication need clarification. |
| Scene | 17 full desktop shows the single bed, room and part of the desk, without a moon diagram or drawing app. |
| Issue | Draws in notes and plain Markdown files blur different file types and editor capabilities. |
| Recommendation | Say she records/labels the phases in notes, or distinguish an attached drawing from its text labels; add no plugin or scene prop. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/17-mobile.jpg>) |

### 18 · A portrait of Mateo’s dragon

`mateo-paint` · **Revise**

**Current caption:** Mateo finishes a dragon at his easel. Marisol takes a photo, and LibrePhotos adds it to an album by date on the Core.

| Check | Assessment |
| --- | --- |
| Character | Mateo painting and Marisol photographing it fit a seven-year-old maker and an interested parent. |
| App | LibrePhotos can accept images and organise a library; taking a camera photo alone does not establish import or album membership. |
| Scene | 18 full desktop/mobile show the easel from the side/back with a sliver of coloured artwork. No identifiable dragon, phone image or album result is established. |
| Issue | The digital handoff and album step are skipped; the narrated painting must not be treated as a verified visible dragon. |
| Recommendation | Keep the dragon thread, but make Marisol import the photo and add it to the family album or find it by date. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/18-mobile.jpg>) |

### 19 · One dragon, built twice

`mateo-blocks` · **Keep**

**Current caption:** On the floor cushion by the toy box, Mateo rebuilds the dragon in Blockbench, block by block. The Core serves the editor, and he saves the model himself.

| Check | Assessment |
| --- | --- |
| Character | A simple box-built version of his dragon is a plausible creative learning task for Mateo; adult help need not be invented as a new fact. |
| App | The inspected Blockbench package is a static browser editor. The source correctly says the Core serves it and Mateo saves his model, rather than promising server-side storage. |
| Scene | 19 full desktop clearly shows the toy box and floor cushion. Physical blocks are context, not a 3D model being edited by the tour. |
| Issue | No physical-to-digital scan or automatic Core backup is claimed. |
| Recommendation | Keep the manual modelling/save action and link to the narrated drawing. If save detail is expanded later, distinguish a browser export from a Core archive. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/19-mobile.jpg>) |

### 20 · Andres tracks his script changes

`den-repo` · **Keep**

**Current caption:** From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core.

| Check | Assessment |
| --- | --- |
| Character | Home scripts and issue tracking fit Andres's devops interests without inventing employer access or a business. |
| App | Forgejo repositories and issues fit. The package/catalogue do not establish a CI runner; the story does not claim one. |
| Scene | 20 desktop/mobile show the den sofa/ottoman. The house has no den desk; a portable laptop can remain offscreen. |
| Issue | No automatic deployment, GitHub synchronisation or visible editor is asserted. |
| Recommendation | Keep the home-repository task and GitHub comparison limited to code/issue hosting. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/20-mobile.jpg>) |

### 21 · Andres watches the house’s apps

`den-watch` · **Verify**

**Current caption:** On Sunday afternoon, Andres points Uptime Kuma at the family’s apps, and the checks run on the Core. When one stops answering, he gets an alert.

| Check | Assessment |
| --- | --- |
| Character | Checking the family's app availability suits Andres and connects to his home scripts. |
| App | Uptime Kuma supports the task, but monitor endpoints, alert destination and delivery setup are unverified. |
| Scene | 21 shows the den seating; no monitoring dashboard or delivered alert is visible. |
| Issue | Pointing at apps alone does not prove the stated notification outcome. |
| Recommendation | Refer to configured checks and a chosen/tested notification route; retain the availability-only comparison and leave setup under Verify. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/21-mobile.jpg>) |

### 22 · Filtering ads on the den TV

`den-dns` · **Keep**

**Current caption:** Andres sets the den TV to use Pi-hole on the Core for DNS. Pi-hole blocks ad and tracker domains for devices that use it.

| Check | Assessment |
| --- | --- |
| Character | Andres configuring the household TV is a plausible technical contribution. |
| App | The wording correctly limits Pi-hole to domain filtering for devices using it as DNS, rather than every ad or parental safety. |
| Scene | 22 full desktop shows the den wall TV with a blank screen. DNS settings and an ad disappearing are not demonstrated. |
| Issue | No editorial feature-parity or universal ad-blocking promise is present. The particular TV's effective DNS use remains untested. |
| Recommendation | Keep the conditional device/DNS language and NextDNS task mapping; do not add detection counts, safety or complete video-ad removal claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/22-mobile.jpg>) |

### 23 · Whose row of beans is winning?

`garden-beans` · **Keep**

**Current caption:** Each child planted a row of beans in the garden beds. Camila enters both sprout counts in Grist while Mateo insists his row is winning.

| Check | Assessment |
| --- | --- |
| Character | Camila recording both counts and Mateo cheerfully claiming his row wins make a coherent shared observation task. |
| App | A small hand-entered table fits Grist without needing Python, sensors or automated plant analysis. |
| Scene | 23 full desktop shows two planted beds beside the terrace. The round plants do not independently establish species, counts or a winning row. |
| Issue | No scan, growth guarantee or unhealthy family conflict is asserted. |
| Recommendation | Keep the manual counts and playful tone; do not turn visible decorative plants into measured app data. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/23-mobile.jpg>) |

### 24 · A family archive on the mantel

`outro-street` · **Revise**

**Current caption:** Mateo’s dragon has a place in the family album. The Companion Core on the mantel holds their photos, forms and code.

| Check | Assessment |
| --- | --- |
| Character | Photos, forms and home code recap all four people's contributions. |
| App | The archive idea fits once the photograph has explicitly reached the library; paint itself is not digital storage. |
| Scene | 24 shows the exterior, appropriate for the recap. The mantel/Core are offscreen here. |
| Issue | The recap inherits the omitted photo handoff, and the following closing points verbally to the store but links to the Core. |
| Recommendation | Echo the imported photo and shared household benefit, then invite visitors to see the existing Core destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/screenshots/quintero/24-mobile.jpg>) |

## Closing review

**Current closing:** Your family’s forms, photos, repositories and homework can live on a Companion Core at home. Browse the Companion Hub store and choose your first apps.

**Revise:** The family-archive ending is a useful payoff once the photograph is explicitly imported. The closing's request to browse the Hub store does not match its See Companion Core product-page button.

**Recommendation:** End with the shared benefit of keeping family forms, imported photos, learning notes and home projects on a Core, then invite visitors to see the Core. Keep the existing CTA label/destination and avoid savings or universal privacy claims.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Searchable school forms

`quintero-scene-01-dining-forms` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-forms | Marisol kept school forms in Evernote. Now Paperless-ngx reads and tags the scans on her Core. She can search them from the table. | Paperless-ngx, alternative to Evernote | — |

**Issue:** The exact one-part text repeats unqualified scan tagging without Marisol's document check. Paperless/Evernote chips address archiving; the table is context. The part has no note, and the Core end card correctly discloses scripted scenes.

**Recommendation:** Make import, document-label review and retrieval the payoff. Preserve the app, scene, comparison and Core ending.

### 02 · Camila sorts her bee research

`quintero-scene-02-camila-pages` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| camila-pages | At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF. | Linkwarden, alternative to Raindrop.io | — |

**Issue:** Camila, bee-topic tags and an already saved PDF form a specific Linkwarden use at her desk. The Raindrop.io comparison and Download Companion ending do not add an instant-preservation claim.

**Recommendation:** Keep the saved-PDF prerequisite, manual tags and scripted-scene disclosure.

### 03 · A portrait of Mateo’s dragon

`quintero-scene-03-mateo-paint` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| mateo-paint | Mateo finishes a dragon at his easel. Marisol takes a photo, and LibrePhotos adds it to an album by date on the Core. | LibrePhotos, alternative to Google Photos | — |

**Issue:** The exact caption jumps from a camera photo to a date album; the partly seen easel does not show an identifiable dragon or digital result. LibrePhotos/Google Photos chips and the Core ending otherwise fit the family-photo task.

**Recommendation:** Keep the dragon as the narrated subject and show the human file import/album choice in copy. Do not promise a visible canvas change or automatic camera integration.

### 04 · Andres tracks his script changes

`quintero-scene-04-den-repo` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| den-repo | From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core. | Forgejo, alternative to GitHub | — |

**Issue:** Andres's home scripts and Forgejo issues fit his role and den-sofa context. The GitHub chip and Download Companion ending remain a hosting-task comparison, not a CI or deployment demonstration.

**Recommendation:** Keep the manual save/issue wording and existing disclaimer; add no runner, employer project or automatic fix.

### 05 · Marisol blocks out her shifts

`quintero-scene-05-living-plan` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-plan | On Saturday morning, from the chesterfield, Marisol blocks out her clinic shifts. Companion Planning keeps the time blocks in one local file on the Core. | Companion Planning | — |

**Issue:** The shift-blocking task and chesterfield fit Marisol. Exact one-local-file narration inherits the package/upstream version question. The Companion Planning chip has no external-service comparison; the Core ending adds none.

**Recommendation:** Retain the personal time blocks on the Core and omit or version-verify the storage architecture. Do not add patient data, AI briefings or calendar integration.

### 06 · Who picks the next film?

`quintero-scene-06-living-film` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-film | Camila gets to choose a film before lunch. Afterwards it’s Mateo’s turn. Jellyfin streams their picks from the Core to the family room TV. | Jellyfin, alternative to Plex | — |

**Issue:** Both children take turns choosing from their Core-hosted library. Jellyfin/Plex chips, Family Room TV context and Download Companion ending fit; the blank screen is not proof of playback.

**Recommendation:** Keep the turns and stored-file context, with no unrelated subscription catalogue or new film titles.

### 07 · Basil for the next shop

`quintero-scene-07-kitchen-bar` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-bar | At the breakfast bar, Andres adds basil to the family’s shopping list in HomeHub. Whoever does the shopping can see it there. | HomeHub, alternative to Cozi | — |

**Issue:** Andres manually adds basil to a shared HomeHub list at the breakfast bar. The Cozi comparison and Core ending are appropriate to that task; no purchase or pantry scan is implied.

**Recommendation:** Keep the manual ingredient/list action and scripted disclosure without inventing HomeHub/Yuvomi syncing.

### 08 · The fee for recorder lessons

`quintero-scene-08-kitchen-fridge` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-fridge | By the fridge, Marisol remembers the recorder lesson fee is due on Friday. She checks how much she’s set aside for it in monetr. | monetr, alternative to YNAB | — |

**Issue:** The lesson-fee allocation is a sensible monetr/YNAB budgeting example for Marisol. Neither the part nor the Download Companion ending says a bank account is linked, money moved or the lesson paid.

**Recommendation:** Keep the allocation check. Maintain task-specific cost/privacy wording and avoid converting a recorded budget into a live bank-balance guarantee.

### 09 · Andres explains what changed

`quintero-scene-09-dining-thimble` · 16.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-thimble | Andres sends Thimble three lines about this week’s changes to the Core. Thimble drafts a note for the family. Andres edits and sends it himself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The exact part still names the agent, although Andres supplying three lines and editing/sending is sound. The snapshot includes the real per-part chat-service note and Hermes chip; its agent-attribution Core end card is separate from that note.

**Recommendation:** Remove the personal agent identity, retain the supplied-notes and human-send boundaries, and preserve the existing per-part channel disclosure. Do not report or fix a missing note that is actually present.

### 10 · One vault for three passwords

`quintero-scene-10-dining-vault` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-vault | Marisol keeps the school, library and swim club passwords in VaultWarden on the Core. She can use the Bitwarden apps to look them up. | VaultWarden, alternative to LastPass | — |

**Issue:** Marisol looking up three household credentials fits VaultWarden and its compatible clients. LastPass chips and Download Companion ending do not claim automatic migration, shared child access or a live vault demonstration.

**Recommendation:** Keep the limited lookup task and correct distinction between VaultWarden and Bitwarden clients.

## Character ads

### Marisol · quintero-marisol

**Current hook:** Searchable school forms

**Current captions:** Marisol kept school forms in Evernote. Now Paperless-ngx reads and tags the scans on her Core. She can search them from the table.

**Revise:** The one-beat Searchable school forms plan inherits the unqualified OCR/tagging payoff. Her role and Evernote comparison fit; status ready and the table image are not evidence that a document was processed.

**Recommendation:** Use Marisol importing/checking/retrieving a form, preserving the existing app, selected beat and See Companion Core CTA. Let the owner regenerate and review media after any approved copy pass.

### Andres · quintero-andres

**Current hook:** Andres tracks his script changes

**Current captions:** From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core.

**Keep:** The home-scripts/Forgejo plan fits Andres's devops interests and actual sofa setting. No current local render is established by the supplied inventory; Keep is an editorial judgment on the plan.

**Recommendation:** Keep code/issue hosting and the existing GitHub comparison/CTA without expanding to CI, remote access or deployment claims.

### Camila · quintero-camila

**Current hook:** Camila sorts her bee research

**Current captions:** At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF.

**Keep:** The bee-research hook, manual topic tags and saved PDF form a concrete child-learning task. Her desk is present; no link preservation operation or current ad render was reviewed.

**Recommendation:** Keep the task, existing Linkwarden comparison and Core CTA; retain already-preserved-file wording in any later edit.

### Mateo · quintero-mateo

**Current hook:** A portrait of Mateo’s dragon

**Current captions:** Mateo finishes a dragon at his easel. Marisol takes a photo, and LibrePhotos adds it to an album by date on the Core.

**Revise:** The creative hook fits Mateo, but the current captions omit the photo's route to LibrePhotos and promise album membership from taking it. The frame supports an easel, not a recognisable dragon, automatic upload or an album result.

**Recommendation:** Make Marisol's import and album choice explicit while keeping the narrated dragon and existing app/scene/CTA. Review a later regenerated ad separately from this script recommendation.

## Short-film selection

**Revise:** The eight selected beats are ftue-delivery, ftue-plug-in, ftue-hello, dining-forms, camila-pages, mateo-paint, den-repo and outro-street. Their baked selection is 86.875 seconds with estimated timing and no voice lock. The selection represents all four people and a coherent archive/home-project thread, but inherits the personal-agent greeting, document-check omission, photo/album handoff and closing mismatch. The abbreviated setup needs a short after-setup bridge.

**Recommendation:** Preserve the selections, spatial paths and interactions. Later apply generic-agent, checked-document, imported-photo and Core-destination copy consistently, retaining the children's distinct interests. Refresh derived timing and review actual audiovisual media only in the owning workflow; these ten plans are not independent voiced 18-second masters.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | A parcel waits on the front step. Andres carries the Companion Core through the foyer to the living room. |
| ftue-plug-in | Andres plugs in the cable and Mateo presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Marisol messages Willow, the agent she named. Willow answers from the Core on the mantel beside her. |
| dining-forms | Marisol kept school forms in Evernote. Now Paperless-ngx reads and tags the scans on her Core. She can search them from the table. |
| camila-pages | At her desk, Camila tags each page in Linkwarden by topic. When she needs the one about the queen, she can open the saved PDF. |
| mateo-paint | Mateo finishes a dragon at his easel. Marisol takes a photo, and LibrePhotos adds it to an album by date on the Core. |
| den-repo | From the den sofa, Andres saves the scripts he writes for the house in Forgejo. He keeps the code and its issues together on the Core. |
| outro-street | Mateo’s dragon has a place in the family album. The Companion Core on the mantel holds their photos, forms and code. |

## Recommended next update

- Remove legacy agent names and traits from source prose, companion identity fields and author notes while preserving product names, operational settings and all IDs.
- Make the physical-art-to-digital-photo handoff human and explicit; retain the same narrated dragon for Mateo's later modelling, without promising a visible canvas change or an instant generated album.
- Clarify Obsidian labels/attachments and Paperless document review. Preserve the children's learning tasks and the adults' supplied-notes/review/send boundaries.
- Scope Companion Planning to the time-block benefit and leave exact storage version, messaging backend/trust and Uptime Kuma notification setup under Verify.
- Add a light installation/week-of-moments bridge and align the closing with the existing Core destination. Keep current apps, mappings, scenes, selections, props and controls.
- After a separate approved copy pass, let the owner refresh derived scripts, ads and film timing and audit any resulting media. Do not treat the empty media inventory, successful still captures or plan status ready as release certification.

## Product evidence

- [Companion Planning upstream](https://github.com/companionintelligence/CI-Planning): Current upstream describes Markdown on disk with SQLite indexing. The repository catalogue and inspected sibling package description still describe a single local/SQLite file. Planning time blocks fits; the installed image/storage architecture was not verified, so exact single-file wording needs a version check rather than a product-failure claim.

- [monetr getting started](https://monetr.app/documentation/use/getting_started): Manual budgets and file imports are alternatives to separately connected banking providers; budgeting does not move bank funds. The inspected package declares the app, PostgreSQL and a cache, without a preconfigured bank connection. This supports a manually maintained lesson-fee allocation, not a payment, guaranteed current balance or universal no-third-party claim.

- [Paperless-ngx usage and matching](https://docs.paperless-ngx.com/usage/): Scans can become searchable documents; tags and correspondents use configured matching and can be reviewed manually. This supports school-form retrieval, not guaranteed correct per-page classification, a connected scanner or operation of this family's archive.

- [Obsidian accepted formats](https://obsidian.md/help/file-formats): Markdown notes, separate image files and JSON Canvas files are distinct supported formats; images can be embedded in notes. This does not establish a configured freehand drawing plugin or make a drawn image/Canvas itself a plain Markdown file. The sibling package streams the desktop app and mounts its configuration/vault storage.

- [LibrePhotos albums](https://docs.librephotos.com/docs/user-guide/albums/): User albums can be assembled manually; current event-album documentation describes explicit generation from date-grouped photos rather than an instant new album for each photograph. The inspected Hub package is pinned to 2026w14 and enables upload. Its exact album workflow and this family's import were not tested; current upstream details cannot certify that pinned installation.

- [Uptime Kuma notification methods](https://github.com/louislam/uptime-kuma/wiki/Notification-Methods): Uptime Kuma supports configurable notification services. App/package availability does not prove monitors have been created, a notification destination attached or a delivery test passed. An outside notification provider may receive alerts; no such provider is selected by the family copy.

- [Linkwarden preservation](https://docs.linkwarden.app/usage/preservation): Saved links can retain PDF and other enabled formats after background preservation succeeds. Camila opening an already saved PDF fits. This does not guarantee every site is preserved, instantly recover a vanished page or establish that her links/permissions are configured in a real installation.

## Limits

- Phase-two write scope was limited to this Quintero audit JSON. Quintero source, bake, house/plan, app packages, shared code, snapshots, ads, media and Desktop files were read only. No captures, builds, renders, server apps or device configurations were run.
- Parent reconciliation: household-doer applies only to roomBeats(story), excluding first-run and outro. First run is a phase label, not an actor badge. Named family members helping with setup are valid; no finding or verdict here requires object-led copy merely because member is absent. Preserve that human participation when applying the separate setup-transition, agent-identity and closing recommendations.
- Inspected quintero-desktop.jpg and quintero-mobile.jpg contact sheets covering all 24 stops under /home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/. Full frames inspected under screenshots/quintero/: 02-desktop, 15-desktop, 17-desktop, 18-desktop, 18-mobile, 19-desktop, 22-desktop and 23-desktop. These are sampled stills, not every mesh, transition or frame of a video.
- The supplied frames.json records 24 source-matching title/body pairs and 48 desktop/mobile captures. Its measurements show every base card inside the viewport, no horizontal overflow and zero measured target overlap. Every record has demoPins:0 and hasMore:false, and no Quintero -more images were present. Those measurements are distinct from this audit's independent editorial verdicts.
- No dedicated prop/app demonstration exists for this home. Caption navigation and any available detail expansion change UI, not real apps or 3D objects. A blank TV, easel, desk, mantel, toy box or planted bed is contextual scenery. Offscreen people are expected; an offscreen portable screen is not by itself a copy contradiction.
- The source has role/work/age records but no authored profile.bio fields, family.day timeline or beat.detail sections. All available overview, dialogue, capability, closing and seven author notes were reviewed. The internal dropped-app note is not evidence that Camila currently uses a chat model; legacy agent identity in the den/dining annotation is still a real source-copy cleanup item.
- All ten rows use reference/story/family-audit-batch-03-2026-12-18/script-snapshot.json houses.quintero.variants, including each part's actual note/chips. All are one-part derived plans, approximately 15.87 to 17.07 seconds. Scene 09 carries its channel note; no missing-note finding was inferred from the older export. The supplied existing-media.json is an empty list, so it establishes no local Quintero character-ad, numbered scene-cut or family-film render for audiovisual inspection.
- The bake has estimated durations and voiceSha:null; the inspected current captured-runtime JSON has an empty audio map. The 86.875-second eight-part film selection is a timing plan, not an approved narrated master. No independent 18-second-series master is asserted.
- Catalogue/app-media metadata were read for all 17 used/with apps. Published screenshots for Planning, Forgejo, Grist and Pi-hole show sample planning, a home/welcome page or a sign-in page, not this family's completed actions. Seven targeted primary-source entries cover the relevant boundaries; no claim is made that every app was independently tested.
- Read the sibling working-tree package declarations/compose files for Planning, monetr, LibrePhotos, Obsidian, Blockbench and Uptime Kuma. Their pins, mounts and options describe packaging possibilities, not the actual family's installed image, configured users, records or permissions. In particular, LibrePhotos enables upload, monetr does not preconfigure bank-provider credentials, and Blockbench is a static client editor without a server model volume.
- Nine app-directory examples routed to this home were also read. Their crab model, picnic budget, social sketches, sample ledger and other tasks are separate optional examples, not additional household biography or required contradictions with the dragon/lesson-fee tour. No new app/service comparison is recommended. Keep means editorially plausible, not app operation, geometry, installed-version, privacy or release certification.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/quintero-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 03 before copy update/contact-sheets/quintero-mobile.jpg>)
