# Kovacs · Mediterranean Villa · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 24-stop spatial tour largely suits this affectionate household: Eszter's organisational skills support home administration, Gabor's engineering supports a weather-station hobby, and both teenagers have school, creative, leisure and family responsibilities. The supplied desktop/mobile images support the principal room and furniture references. Required copy corrections concern named agent personas, a card asserted beside the range but absent from the captured view, and an inherited QA assurance that overstates current functional evidence. Memory, document ingestion and connected-device operation remain configuration questions. The ten supplied scene variants and four character ads were reviewed independently of their generated ready statuses.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Mediterranean Villa |
| Family / source variant | Kovacs · kovacs |
| Estimated construction comparison | $690,000; approximately 397 m² / 4,271 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Four rooms of their own, one Companion Core, and a fountain out front. |
| Current family introduction | Eszter runs the household from the Salon, and Gabor builds a weather station in the Games Den. Bence, sixteen, has the TV Room, and Reka, thirteen, studies in the West Bedroom. One Companion Core on the Salon shelf serves all four. |
| Source | [content/families/kovacs.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json) |
| Camera lock | [content/families/kovacs.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=mediterranean&family=kovacs) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Eszter | 49 / parent | school business manager | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Gabor | 51 / parent | embedded software engineer | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Bence | 16 / teen | secondary school | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Reka | 13 / teen | secondary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The first-run tasks are shared across parents and teenagers; budgeting together, replaying Reka's concert and welcoming cousins establish a loving family.
- Gabor's Forgejo issues, sensor readings and supplier correspondence fit an embedded software engineer. Grist and JupyterLab are credible tools for his hobby despite their broader professional audiences.
- Eszter's home paperwork and scheduling are plausible uses of a school business manager's skills. The source does not import school personnel, pupil or employer records into the household story.
- Bence's games, photographs and meal planning, and Reka's history, drama and mathematics, give the teenagers interests beyond their archetype labels.
- Human review and sending remain explicit in both adults' agent drafts. The homework scene starts with Reka's own paper solution and ends with a comparison.
- The inspected images show the delivery-route piano, Salon Core shelf and sofas, Games Den table/counter/fireplace, TV and sectional, West Bedroom bookshelf/canopy bed, kitchen fittings and forecourt fountain. These are usable settings for illustrative stories.
- The chronology can be kept: after-school gaming and Saturday writing are separate vignettes in a room tour; Thursday/Friday are future meal plans. The recorded concert and current class play need not be the same event.
- Comparisons use existing mappings and are mostly appropriately narrow: documents, repository hosting, DNS filtering, owned media and personal budgeting. No invented savings are needed.

## Findings and recommendations

### kovacs-01 · P1 · Member companion profiles; ftue-hello dialogue; salon-draft; den-sorrel; scene variants 07 and 09; selected film

Confirmed editorial mismatch: the source retains Basil and Sorrel plus personality arrays. The greeting explicitly says the agent was named and identifies itself by that name. This is not merely dormant metadata: supplied frame 06 visibly prints the name in its title/body despite the generic 'with the agent' badge; variants 07/09 inherit the other named copy.

**Recommendation:** In a later copy pass remove agent name/personality fields and personal naming from titles, bodies and greeting dialogue. Use 'the agent' for its role and Hermes for the software product. Preserve functional jobs, voices, memory settings, human approval and existing route/member IDs, including den-sorrel.

**Evidence:** [content/families/kovacs.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:27>); [content/families/kovacs.json:49](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:49>); [content/families/kovacs.json:268](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:268>); [content/families/kovacs.json:274](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:274>); [content/families/kovacs.json:411](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:411>); [content/families/kovacs.json:533](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:533>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); [assets/story/film/index.ts:94](</home/liam/devel/ci/CI-Virtual-Home/assets/story/film/index.ts:94>); [/tmp/ci-family-audit-batch-02-scenes.json:1](</tmp/ci-family-audit-batch-02-scenes.json:1>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/06-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/06-desktop.jpg>)

### kovacs-02 · P2 · salon-draft; den-sorrel; local-model and Companion Memory context in variants 07/09

Verify setup, not a confirmed unsupported feature: the catalogue and upstream support the intended Hermes workflow. Neither captions nor tour captures establish Eszter's authorised date source, working Memory connection or the selected model. The short installation vignette is selective and does not itself prove these later connections.

**Recommendation:** Describe Eszter deliberately supplying the relevant dates. Retain Memory retrieval only as a configured example, pending installation evidence. Preserve the external-chat note and both adults' read-and-send actions; do not extend 'local model' into an absolute privacy claim.

**Evidence:** [content/families/kovacs.json:237](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:237>); [content/families/kovacs.json:411](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:411>); [content/families/kovacs.json:415](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:415>); [content/families/kovacs.json:534](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:534>); [content/story/catalog-apps.json:393](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:393>); [content/story/catalog-apps.json:452](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:452>); [content/story/catalog-apps.json:456](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:456>); [content/story/catalog-apps.json:460](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:460>); [/tmp/ci-family-audit-batch-02-scenes.json:1](</tmp/ci-family-audit-batch-02-scenes.json:1>)

### kovacs-03 · P2 · kitchen-card

Confirmed visual mismatch: the caption places a card leaning by the range. Full desktop frame 21 shows the hob, pot, adjacent counters and food props without that card; the mobile frame shows the oven. The house's kitchen item list also contains no card. Translation input is unstated, so the scene should not imply that LibreTranslate reads the physical handwriting.

**Recommendation:** Keep the grandmother's card as story material without asserting its visible position. Say Reka types its German line into LibreTranslate on the Core, then writes her reply by hand. Preserve the existing range anchor; add no prop, OCR step or inferred nationality/family biography.

**Evidence:** [content/families/kovacs.json:835](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:835>); [content/families/kovacs.json:836](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:836>); [content/families/kovacs.json:841](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:841>); [content/houses/mediterranean.json:1616](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mediterranean.json:1616>); [content/story/catalog-apps.json:8125](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:8125>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-mobile.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/frames.json:1617](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/frames.json:1617>)

### kovacs-04 · P2 · garden-fountain and its Home Assistant note

Verify device setup: applying pump/light states with one scene is a valid Home Assistant task. The source note asserts network devices without configuration evidence. Full frame 23 already depicts flowing water; caption navigation does not start it or light the hall. Home Assistant needing no cloud account does not establish every attached device's connectivity.

**Recommendation:** Make the example conditional on a compatible pump switch and hall light already connected to Home Assistant. Keep Bence's manual one-tap welcome, and scope the account note to Home Assistant itself. Describe the fountain as the setting, without claiming the viewer controls the rendered water or that all integrations operate locally.

**Evidence:** [content/families/kovacs.json:899](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:899>); [content/families/kovacs.json:904](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:904>); [content/families/kovacs.json:941](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:941>); [content/houses/mediterranean.json:557](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mediterranean.json:557>); [content/houses/mediterranean.json:3982](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mediterranean.json:3982>); [content/houses/mediterranean.plan.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mediterranean.plan.json:1>); [content/story/catalog-apps.json:1307](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1307>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/23-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/23-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/frames.json:1779](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/frames.json:1779>)

### kovacs-05 · P3 · tv-photos

Small workflow gap: Bence copies tournament pictures to 'a folder on the Core' and immediately finds them in PhotoPrism. The folder's inclusion in the indexed library is unspecified. Nothing here establishes automatic recognition of the winning goal; the present human browsing task is sensible.

**Recommendation:** Name the PhotoPrism library folder and indexing step, then have Bence browse the tournament pictures to choose the frame. Keep this a photo task, without automatic goal detection or an invented backup/sharing integration.

**Evidence:** [content/families/kovacs.json:641](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:641>); [content/families/kovacs.json:653](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:653>); [content/story/catalog-apps.json:1023](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1023>); [content/story/app-media.json:1192](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:1192>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-mobile.jpg>)

### kovacs-06 · P3 · den-notebook; derived scene variant 08

The full tour correctly identifies both Grist and JupyterLab, confirmed in full frame 12. Variant 08 narrates JupyterLab's plotting but its supplied chip list names only Grist and the Airtable comparison. The source also leaves the readings' handoff implicit; it does not prove an automatic connection between the apps.

**Recommendation:** Retain both existing tools and identify JupyterLab alongside Grist in the later cut's copy/chips. If clarifying the workflow, say Gabor loads a saved copy of the week's readings into JupyterLab. Keep the Airtable comparison attached to Grist's table/database task.

**Evidence:** [content/families/kovacs.json:475](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:475>); [content/families/kovacs.json:497](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:497>); [content/story/catalog-apps.json:4719](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:4719>); [content/story/catalog-apps.json:7104](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7104>); [scripts/film/ads-lib.mts:166](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/ads-lib.mts:166>); [assets/story/film/cut/plan.ts:207](</home/liam/devel/ci/CI-Virtual-Home/assets/story/film/cut/plan.ts:207>); [/tmp/ci-family-audit-batch-02-scenes.json:1](</tmp/ci-family-audit-batch-02-scenes.json:1>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/12-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/12-desktop.jpg>)

### kovacs-07 · P2 · west-homework

Verify setup: the parent-guided comparison is appropriate, and the story explicitly chooses a local model. 'Using the lesson notes' still needs an input path. AnythingLLM's document intake and optional embedding provider are separate configuration choices; the bookshelf image and an empty-chat QA screenshot do not demonstrate retrieval or local document processing.

**Recommendation:** Add that Eszter supplies the relevant lesson notes to the chat, retaining Reka's paper attempt and their comparison. Verify the installed model and any document-processing providers before stronger local-data claims. Do not imply automatic access to BookLore, Obsidian or the physical books.

**Evidence:** [content/families/kovacs.json:752](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:752>); [content/families/kovacs.json:770](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:770>); [content/story/catalog-apps.json:7417](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7417>); [content/story/catalog-apps.json:7427](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7427>); [content/story/app-media.json:59](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:59>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-mobile.jpg>)

### kovacs-08 · P2 · Internal source notes and QA/provenance assertions across the tour, videos and ads

Inherited provenance overstatement, not rendered narration: note 935 says every used app has a QA screenshot and therefore no Kovacs review entry is needed. The approved media manifest has shot:null for numerous used apps and rejects Paperless's login wall, Steam Headless's blank page and BookLore's setup form, among others. Accepted Forgejo/Grist/LibreOffice/Home Assistant images are home, welcome or start pages. These establish limited screen evidence, not the narrated workflows. Earlier QA files may exist; neither their existence nor the new tour captures certifies app operation.

**Recommendation:** Replace the internal blanket QA assertion in a later editorial pass with the actual distinction: catalog-supported fictional use cases, available app media and current tour UI captures. Keep recorded-workflow or integration claims contingent on separate evidence. Do not require new app tests to complete this copy audit.

**Evidence:** [content/families/kovacs.json:935](</home/liam/devel/ci/CI-Virtual-Home/content/families/kovacs.json:935>); [content/story/catalog-apps.json:467](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:467>); [content/story/app-media.json:564](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:564>); [content/story/app-media.json:626](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:626>); [content/story/app-media.json:852](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:852>); [content/story/app-media.json:4021](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4021>); [content/story/app-media.json:4459](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4459>); [content/story/app-media.json:4567](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4567>); [assets/story/runtime.ts:85](</home/liam/devel/ci/CI-Virtual-Home/assets/story/runtime.ts:85>); [assets/story/app-stories.ts:68](</home/liam/devel/ci/CI-Virtual-Home/assets/story/app-stories.ts:68>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/frames.json:1](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/frames.json:1>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Bence and Reka take delivery | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the joint delivery and piano landmark. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Reka | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the short family exchange without presenting the illustration as packaging verification. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the sequence. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the existing step order and explicit home-network choice. |
| 05 `ftue-pick` | Eszter picks the family planner | [Yuvomi](https://hub.ci.computer/store/yuvomi), [LibreOffice](https://hub.ci.computer/store/libreoffice) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the three products and installation internet note. |
| 06 `ftue-hello` | Basil says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Eszter | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use a first-message greeting from 'the agent'; retain Hermes as the product and the external-channel note. |
| 07 `salon-warranty` | Eszter finds the pump invoice | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Eszter | scan and file your paperwork; it reads every page, tags it and makes it searchable | In the Salon; close view of core | core; caption navigation only | Keep | Keep the installer-invoice search and avoid implying automatic repair or supplier contact. |
| 08 `salon-dns` | Fewer ads on the weather forum | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Gabor | block ads, trackers and bad domains at the DNS level for devices that use it | In the Salon; wide view of tuxedo sofa | tuxedo sofa; caption navigation only | Keep | Keep 'fewer' and the DNS condition; preserve the existing privacy label and task-specific NextDNS comparison. |
| 09 `salon-docs` | Half-term plans from the sofa | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Eszter | the LibreOffice suite (Writer, Calc and more) in your browser | In the Salon; medium view of tuxedo sofa | tuxedo sofa; caption navigation only | Keep | Keep the household scheduling example and existing suite comparison. |
| 10 `salon-draft` | A reply to the stonemason | [Hermes](https://hub.ci.computer/store/ci-hermes) | Eszter | an agent that connects to chat apps, email and more from one self-hosted app | In the Salon; wide view of room | room; caption navigation only | Revise | Use 'the agent', identify dates Eszter deliberately supplies, and preserve her final read/send decision. |
| 11 `den-repos` | A breeze fools the rain gauge | [Forgejo](https://hub.ci.computer/store/forgejo) | Gabor | host your own git repositories, issues and pull requests on your Core | Gabor in the Games Den; medium view of trestle table | trestle table; caption navigation only | Keep | Keep the repository example. Treat the later drifting sensor as another maintenance observation unless a future copy pass explicitly connects the faults. |
| 12 `den-notebook` | One sensor drifts off course | [Grist](https://hub.ci.computer/store/grist), [JupyterLab](https://hub.ci.computer/store/jupyterlab) | Gabor | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Gabor in the Games Den; close view of counter run | counter run; caption navigation only | Keep | Keep the two-tool example; clarify a saved-data handoff if editing and restore JupyterLab identification in cut 08. |
| 13 `den-sorrel` | Sorrel drafts the supplier enquiry | [Hermes](https://hub.ci.computer/store/ci-hermes) | Gabor | an agent that connects to chat apps, email and more from one self-hosted app | Gabor in the Games Den; medium view of fireplace | fireplace; caption navigation only | Revise | Refer to the agent and retain Gabor's own read/send action, with local-model wording scoped to his configured example. |
| 14 `tv-steam` | Bence opens Steam on the TV | [Steam Headless](https://hub.ci.computer/store/steam-headless) | Bence | run Steam on your Core and play it in a browser on a screen in the house | Bence in the TV Room; medium view of tv stand | tv stand; caption navigation only | Keep | Keep the narrow session-at-home claim and hardware note through any later cut; avoid performance or cloud-library parity claims. |
| 15 `tv-films` | The school concert plays again | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Bence | stream your own movies, shows and music to every screen in the house | Bence in the TV Room; wide view of l sectional | l sectional; caption navigation only | Keep | Keep the owned recording and family viewing; do not broaden the Plex comparison into licensed streaming-content access. |
| 16 `tv-photos` | Bence finds the winning goal | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Bence | Browse and tag pictures in a photo library on the Core. | Bence in the TV Room; medium view of room | room; caption navigation only | Revise | Name the indexed PhotoPrism library and Bence's browsing/selection. |
| 17 `west-reading` | Reka opens the history chapter | [BookLore](https://hub.ci.computer/store/booklore) | Reka | manage and read books, comics and PDFs | Reka in the West Bedroom; medium view of bookshelf | bookshelf; caption navigation only | Keep | Keep the shared PDF and existing covers/metadata internet note. |
| 18 `west-notes` | Reka writes about a character | [Obsidian](https://hub.ci.computer/store/obsidian) | Reka | the Obsidian note app in your browser; notes stay as local Markdown files | Reka in the West Bedroom; medium view of canopy bed | canopy bed; caption navigation only | Keep | Keep the drama task and explicit Saturday cue; avoid calling Obsidian open source or promising automatic app-to-app sync. |
| 19 `west-homework` | Two ways to solve a ratio | [AnythingLLM](https://hub.ci.computer/store/anything-llm) | Eszter | Ask a local model about your own documents. | Reka in the West Bedroom; close view of bookshelf | bookshelf; caption navigation only | Verify | Name Eszter supplying the relevant notes and retain their own comparison against the lesson. |
| 20 `kitchen-supper` | Training changes the supper plan | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Bence | a family planner with a shared calendar, tasks, shopping, meals | The kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep both deliberate updates. Retain the named meal without inferring cultural biography from it. |
| 21 `kitchen-card` | Reka reads her grandmother’s card | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Reka | translate text and documents on your own Core | The kitchen; medium view of range | range; caption navigation only | Revise | Remove the visible-placement assertion and describe typing the line; retain the handwritten reply and existing anchor. |
| 22 `kitchen-budget` | Eszter shares the household budget | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Eszter | track accounts, budgets, bills and savings goals, with rules that sort your transactions | The kitchen; medium view of counter run | counter run; caption navigation only | Keep | Keep the joint review on one view; retain the YNAB comparison for budgeting and avoid invented synchronisation. |
| 23 `garden-fountain` | A welcome for the cousins | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Bence | control and automate your smart home from one place, locally | By the fountain; medium view of garden fountain | garden fountain; caption navigation only | Verify | State the prior compatible-device setup and keep the one-tap scene as an illustrative workflow. |
| 24 `outro-street` | From rain gauges to history books | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; medium view of front door | front door; caption navigation only | Keep | Keep the compact return to the home and the family-wide closing invitation. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Bence and Reka take delivery

`ftue-delivery` · **Keep**

**Current caption:** Bence and Reka carry the Companion Core from the front door past the piano to the Salon.

| Check | Assessment |
| --- | --- |
| Character | Bence and Reka can share carrying the small Core into their family home. |
| App | Arrival/setup story; no third-party capability claim. |
| Scene | Full desktop frame 01 shows the piano beside the route into the Salon; mobile sheet shows the interior route. |
| Issue | No editorial contradiction. The narrated family action is illustrative. |
| Recommendation | Keep the joint delivery and piano landmark. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Reka reads the guide aloud while Gabor lifts the Core out.

| Check | Assessment |
| --- | --- |
| Character | Reka reading while Gabor lifts the device is a credible shared task. |
| App | Authored setup contents, not evidence of an app running. |
| Scene | Both contact sheets show the Core on its Salon shelf. |
| Issue | No copy mismatch requiring a rewrite; the guide and packaging actions are narrated. |
| Recommendation | Keep the short family exchange without presenting the illustration as packaging verification. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Gabor plugs the Core in, and Bence presses the button. It wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Gabor and Bence cooperate on a simple setup action. |
| App | Power-on precedes the authored Wi-Fi instructions. |
| Scene | Core and power emphasis match the shelf images. |
| Issue | No editorial contradiction; screenshots do not test actual network setup. |
| Recommendation | Keep the sequence. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** Standing by the shelf, Eszter opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Eszter operates her own phone. |
| App | The three authored steps put joining the Core before choosing home Wi-Fi. |
| Scene | Core shelf and explanatory phone card provide the context. |
| Issue | This is a UI instruction example, not a live phone settings session. |
| Recommendation | Keep the existing step order and explicit home-network choice. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/04-mobile.jpg>) |

### 05 · Eszter picks the family planner

`ftue-pick` · **Keep**

**Current caption:** Eszter chooses Hermes in the Companion Hub store. The family adds Yuvomi to plan meals and LibreOffice for documents.

| Check | Assessment |
| --- | --- |
| Character | Eszter's planning skills suit choosing a family planner and document suite. |
| App | Hermes, Yuvomi and LibreOffice have distinct functions; no second office suite is introduced. |
| Scene | The Hub phone card and Core illustration are appropriate setup context. |
| Issue | Selective first-app setup does not certify every later configuration. |
| Recommendation | Keep the three products and installation internet note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/05-mobile.jpg>) |

### 06 · Basil says hello

`ftue-hello` · **Revise**

**Current caption:** Eszter types a first message to Basil, the agent she named. Basil answers from the Core.

**Agent dialogue (current source):** Hello, Eszter. This is Basil. What shall we do first?

| Check | Assessment |
| --- | --- |
| Character | Eszter trying the agent before asking it to draft is coherent. |
| App | A greeting is a modest Hermes example; the chat-service note is useful. |
| Scene | Full frame 06 visibly retains the personal name despite the generic agent badge. |
| Issue | Personal naming appears in the title, body and authored agent line. |
| Recommendation | Use a first-message greeting from 'the agent'; retain Hermes as the product and the external-channel note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/06-mobile.jpg>) |

### 07 · Eszter finds the pump invoice

`salon-warranty` · **Keep**

**Current caption:** The pool pump starts making a noise. Eszter searches last year’s scans in Paperless-ngx on the Core and finds the installer’s invoice.

| Check | Assessment |
| --- | --- |
| Character | Retrieving a home-maintenance invoice suits Eszter's organisational skills. |
| App | Searching an archived scan is a sound Paperless-ngx use; Evernote comparison is for document retrieval. |
| Scene | Frame 07 shows the Core shelf. The house has a rear pool; this stop need not show the pump. |
| Issue | No story contradiction. Neither invoice retrieval nor a pump diagnosis is demonstrated on screen. |
| Recommendation | Keep the installer-invoice search and avoid implying automatic repair or supplier contact. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/07-mobile.jpg>) |

### 08 · Fewer ads on the weather forum

`salon-dns` · **Keep**

**Current caption:** Gabor sees fewer banners on his tablet. His router points to Pi-hole on the Core, which blocks listed domains for devices using it for DNS.

| Check | Assessment |
| --- | --- |
| Character | A weather forum fits Gabor's sensor interest. |
| App | The body correctly limits Pi-hole to listed domains and devices using its DNS. |
| Scene | The supplied views show the Salon sofa; tablet browsing is narrated. |
| Issue | No blanket ad-removal, parental-control or no-tracking claim is made. |
| Recommendation | Keep 'fewer' and the DNS condition; preserve the existing privacy label and task-specific NextDNS comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/08-mobile.jpg>) |

### 09 · Half-term plans from the sofa

`salon-docs` · **Keep**

**Current caption:** Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core.

| Check | Assessment |
| --- | --- |
| Character | Half-term scheduling fits Eszter as a parent and organiser without inventing employer work. |
| App | A browser-packaged office suite saving a schedule is consistent with the catalogued LibreOffice use. |
| Scene | Both sheets show the named sofa; no document-editing display is demonstrated. |
| Issue | No editorial contradiction or promise of full Microsoft Office parity. |
| Recommendation | Keep the household scheduling example and existing suite comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/09-mobile.jpg>) |

### 10 · A reply to the stonemason

`salon-draft` · **Revise**

**Current caption:** Eszter asks Basil to reply to a quote. Basil uses the Core’s local model and dates she connected to Companion Memory. Eszter reads and sends the reply herself.

**Agent dialogue (current source):** Here is the draft reply to the stonemason. Please read it, then send it.

| Check | Assessment |
| --- | --- |
| Character | Eszter reviewing a household quote and sending her own reply is plausible. |
| App | Drafting fits Hermes; Memory access remains a configured example. |
| Scene | Salon context is visible; the room is not a live correspondence interface. |
| Issue | Named persona persists, and the date-retrieval setup remains unverified. |
| Recommendation | Use 'the agent', identify dates Eszter deliberately supplies, and preserve her final read/send decision. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/10-mobile.jpg>) |

### 11 · A breeze fools the rain gauge

`den-repos` · **Keep**

**Current caption:** The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core.

| Check | Assessment |
| --- | --- |
| Character | An embedded engineer maintaining weather-station code is a strong match. |
| App | Issues and merging code fit Forgejo; the source promises no CI runner or automatic deployment. |
| Scene | Full frame 11 shows the Games Den trestle table and chairs, not a fabricated desk. |
| Issue | No confirmed contradiction. Logging and merging are fictional human actions; a merge is not proof that a physical sensor was repaired. |
| Recommendation | Keep the repository example. Treat the later drifting sensor as another maintenance observation unless a future copy pass explicitly connects the faults. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/11-mobile.jpg>) |

### 12 · One sensor drifts off course

`den-notebook` · **Keep**

**Current caption:** Gabor keeps the rooftop readings in Grist. At the counter he plots a week’s figures in JupyterLab. One sensor drifts away from the others.

| Check | Assessment |
| --- | --- |
| Character | Comparing rooftop readings and plotting a week of data suits Gabor's engineering hobby. |
| App | Grist stores the readings; JupyterLab handles the notebook plot. Their purposes are sensibly separate. |
| Scene | Full frame 12 shows the counter/stools and both app chips; no plot or rooftop sensor is rendered. |
| Issue | The full-tour pairing is sound; variant 08 drops the secondary app label, and data transfer is implicit. |
| Recommendation | Keep the two-tool example; clarify a saved-data handoff if editing and restore JupyterLab identification in cut 08. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/12-mobile.jpg>) |

### 13 · Sorrel drafts the supplier enquiry

`den-sorrel` · **Revise**

**Current caption:** A sensor board has failed. Gabor messages Sorrel the part name, and Sorrel drafts a supplier note on the Core’s local model. Gabor reads it and sends it himself.

**Agent dialogue (current source):** The supplier note is ready. Read it first, and send it when it looks right.

| Check | Assessment |
| --- | --- |
| Character | Gabor providing a failed board's part name and reviewing a supplier note fits his role. |
| App | Agent-assisted drafting is plausible; no purchasing or sending automation is claimed. |
| Scene | Both sheets show the Games Den fireplace; it is conversational context, not an app terminal. |
| Issue | Personal agent name/persona remains; selected-model setup is unverified. |
| Recommendation | Refer to the agent and retain Gabor's own read/send action, with local-model wording scoped to his configured example. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/13-mobile.jpg>) |

### 14 · Bence opens Steam on the TV

`tv-steam` · **Keep**

**Current caption:** After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser.

| Check | Assessment |
| --- | --- |
| Character | After-school gaming fits sixteen-year-old Bence's stated interest. |
| App | Browser streaming is supported; the source names his Valve account and cautions about graphics capability. |
| Scene | Full frame 14 shows the TV with a plain blue screen, not running Steam or gameplay. |
| Issue | No editorial contradiction. Actual TV-browser compatibility and Core graphics remain unverified. |
| Recommendation | Keep the narrow session-at-home claim and hardware note through any later cut; avoid performance or cloud-library parity claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/14-mobile.jpg>) |

### 15 · The school concert plays again

`tv-films` · **Keep**

**Current caption:** Bence puts on Gabor’s recording of Reka’s school concert. From the sectional, the family watches as Jellyfin streams their video from the Core to the TV.

| Check | Assessment |
| --- | --- |
| Character | Bence operating the TV while the family enjoys Reka's concert is affectionate and age appropriate. |
| App | Jellyfin streaming their own recording is a strong personal-media use. |
| Scene | The sectional and TV room match the supplied images; the concert video itself is not shown. |
| Issue | No contradiction with Reka's separate class-play note. |
| Recommendation | Keep the owned recording and family viewing; do not broaden the Plex comparison into licensed streaming-content access. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/15-mobile.jpg>) |

### 16 · Bence finds the winning goal

`tv-photos` · **Revise**

**Current caption:** Bence copies the tournament pictures to a folder on the Core. In PhotoPrism he finds the frame where the ball just crosses the line.

| Check | Assessment |
| --- | --- |
| Character | Bence selecting a tournament photograph fits a teenager with interests beyond gaming. |
| App | PhotoPrism browsing fits; library inclusion/indexing is missing from the stated workflow. |
| Scene | The TV-room context is visible in both sheets; the winning-goal frame is not a rendered prop. |
| Issue | An arbitrary copied folder is not necessarily a searchable photo library. |
| Recommendation | Name the indexed PhotoPrism library and Bence's browsing/selection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/16-mobile.jpg>) |

### 17 · Reka opens the history chapter

`west-reading` · **Keep**

**Current caption:** Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter.

| Check | Assessment |
| --- | --- |
| Character | A teacher-provided history chapter suits thirteen-year-old Reka. |
| App | Reading an existing PDF in BookLore fits its catalogue capabilities. |
| Scene | Full frame 17 shows the upstairs bookshelf; the PDF remains a narrated digital file. |
| Issue | No implication that the physical books are scanned, or that a Kindle purchase can be imported. |
| Recommendation | Keep the shared PDF and existing covers/metadata internet note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/17-mobile.jpg>) |

### 18 · Reka writes about a character

`west-notes` · **Keep**

**Current caption:** On Saturday morning, Reka sits on the canopy bed and writes a character note for her class’s play. Obsidian keeps each note as a file on the Core.

| Check | Assessment |
| --- | --- |
| Character | Writing a character note gives Reka a credible creative school interest. |
| App | Human-written notes stored as files fit the browser-packaged Obsidian app. |
| Scene | Both sheets show the West Bedroom canopy bed. |
| Issue | Saturday morning is a separate vignette; the room-tour order does not require it to follow the previous after-school scene on the same day. |
| Recommendation | Keep the drama task and explicit Saturday cue; avoid calling Obsidian open source or promising automatic app-to-app sync. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/18-mobile.jpg>) |

### 19 · Two ways to solve a ratio

`west-homework` · **Verify**

**Current caption:** Reka works out a ratio on paper. Eszter asks a local model in AnythingLLM for another method using the lesson notes. They compare answers.

| Check | Assessment |
| --- | --- |
| Character | Reka tries the ratio first; Eszter supports comparison rather than handing over the homework. |
| App | Questions grounded in supplied lesson notes fit AnythingLLM with the chosen local configuration. |
| Scene | The upstairs bookshelf is visible; no paper solution or app retrieval is demonstrated. |
| Issue | Lesson-note intake and any embedding configuration remain unverified. |
| Recommendation | Name Eszter supplying the relevant notes and retain their own comparison against the lesson. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/19-mobile.jpg>) |

### 20 · Training changes the supper plan

`kitchen-supper` · **Keep**

**Current caption:** Training moves to Thursday. By the fridge, Bence moves the goulash to Friday in Yuvomi and updates the family shopping list to match.

| Check | Assessment |
| --- | --- |
| Character | Bence helping the family adapt dinner to training is a practical responsibility. |
| App | Meal rescheduling and manually updating shopping fit Yuvomi's family-planning market. |
| Scene | Both sheets show the kitchen/fridge setting. |
| Issue | Thursday training and Friday supper are compatible plans; no automatic ingredient update is promised. |
| Recommendation | Keep both deliberate updates. Retain the named meal without inferring cultural biography from it. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/20-mobile.jpg>) |

### 21 · Reka reads her grandmother’s card

`kitchen-card` · **Revise**

**Current caption:** A card from Reka’s grandmother leans by the range, with a German line Reka cannot place. LibreTranslate translates it on the Core, and Reka writes her reply by hand.

| Check | Assessment |
| --- | --- |
| Character | Reka translating a line and writing to her grandmother is warm and age appropriate. |
| App | Typed text translation fits LibreTranslate after language-model installation. |
| Scene | Full desktop/mobile frame 21 shows the range without the card asserted beside it. |
| Issue | The exact physical placement is unsupported, and translation input is unstated. |
| Recommendation | Remove the visible-placement assertion and describe typing the line; retain the handwritten reply and existing anchor. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/21-mobile.jpg>) |

### 22 · Eszter shares the household budget

`kitchen-budget` · **Keep**

**Current caption:** At the counter, Eszter sorts the month’s spending in Firefly III. She and Gabor check the grocery total together before they plan next week’s meals.

| Check | Assessment |
| --- | --- |
| Character | Eszter and Gabor reviewing groceries together is a credible shared household decision. |
| App | Firefly III is personal-finance software; category spending review fits without savings or bank-import promises. |
| Scene | Both sheets show the kitchen counter. |
| Issue | Looking at a total together does not require shared user accounts or an integration with Yuvomi. |
| Recommendation | Keep the joint review on one view; retain the YNAB comparison for budgeting and avoid invented synchronisation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/22-mobile.jpg>) |

### 23 · A welcome for the cousins

`garden-fountain` · **Verify**

**Current caption:** Bence wants the fountain running when his cousins arrive. He sets up a Home Assistant scene so one tap starts the fountain and lights the hall lantern.

| Check | Assessment |
| --- | --- |
| Character | Bence preparing a welcome for cousins fits his practical family participation. |
| App | A manually activated scene is appropriate once compatible entities are configured. |
| Scene | Full frame 23 shows the forecourt fountain already illustrated with flowing water; the hall lantern is an existing house prop outside this close view. |
| Issue | Device connectivity and real control are unverified, and no tour interaction changes these props. |
| Recommendation | State the prior compatible-device setup and keep the one-tap scene as an illustrative workflow. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/23-mobile.jpg>) |

### 24 · From rain gauges to history books

`outro-street` · **Keep**

**Current caption:** Gabor’s weather station code and Reka’s history book share a home on the Companion Core downstairs.

| Check | Assessment |
| --- | --- |
| Character | Gabor's code and Reka's reading provide concrete examples of the household's range. |
| App | Restates local storage purposes already introduced, without implying the apps share data. |
| Scene | The supplied exterior views return to the entry and place the Core downstairs consistently. |
| Issue | No new app, privacy, price or chronology claim. |
| Recommendation | Keep the compact return to the home and the family-wide closing invitation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/24-mobile.jpg>) |

## Closing review

**Current closing:** Keep your family’s plans, code and books on a Companion Core at home. Browse the Companion Hub store and choose your first apps.

**Keep:** The exterior payoff connects code and reading; the closing invites the family to keep plans, code and books on a Core and browse the Hub. Its See Companion Core link is consistent with the authored CTA. It promises no savings, automatic integrations or universal privacy.

**Recommendation:** Keep the concise closing and product names. Present the preceding rooms as separate everyday vignettes, without adding a single-day timeline or inferred cultural biography.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Half-term plans from the sofa

`kovacs-scene-01-salon-docs` · 15.87 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| salon-docs | Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core. |

**Issue:** The complete two-sentence LibreOffice task fits Eszter, the sofa setting and the document comparison. The supplied end card discloses a fictional scripted illustration.

**Recommendation:** Keep the exact scheduling purpose, existing chips and Core CTA; do not describe a demonstrated editing session.

### 02 · A breeze fools the rain gauge

`kovacs-scene-02-den-repos` · 17.47 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| den-repos | The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core. |

**Issue:** The Forgejo hook, human issue/merge action and GitHub comparison fit Gabor. The isolated cut need not carry the other sensor-maintenance examples.

**Recommendation:** Keep this as code maintenance, with no added CI execution, firmware deployment or proven physical repair. The Download Companion end CTA is intentional.

### 03 · Bence opens Steam on the TV

`kovacs-scene-03-tv-steam` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| tv-steam | After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser. |

**Issue:** The caption keeps Bence's own Valve account and modest browser-access claim. Hardware suitability is not established by the blue-screen TV illustration.

**Recommendation:** Retain the existing hardware note in the planned card and keep the GeForce Now comparison task specific. No gameplay or performance certification.

### 04 · Reka opens the history chapter

`kovacs-scene-04-west-reading` · 16.67 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| west-reading | Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter. |

**Issue:** The history-PDF hook and full caption fit Reka and BookLore. The physical bookshelf is context for reading a digital file.

**Recommendation:** Keep the PDF provenance and planned covers/metadata internet note; do not imply access to purchased Kindle titles.

### 05 · Eszter finds the pump invoice

`kovacs-scene-05-salon-warranty` · 15.47 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| salon-warranty | The pool pump starts making a noise. Eszter searches last year’s scans in Paperless-ngx on the Core and finds the installer’s invoice. |

**Issue:** Finding the installer invoice is a coherent standalone Paperless-ngx task. Neither the Core illustration nor the rejected login screenshot proves that search.

**Recommendation:** Keep it as an illustrative archive-retrieval story with the existing Evernote mapping and scripted-scene disclosure.

### 06 · Fewer ads on the weather forum

`kovacs-scene-06-salon-dns` · 16.67 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| salon-dns | Gabor sees fewer banners on his tablet. His router points to Pi-hole on the Core, which blocks listed domains for devices using it for DNS. |

**Issue:** Both 'fewer banners' and the devices-using-Pi-hole condition survive the cut. There is no blanket safety or privacy claim.

**Recommendation:** Keep the DNS restriction, existing NextDNS comparison and disclosure. Preserve the privacy/cost label wherever the app story is presented.

### 07 · A reply to the stonemason

`kovacs-scene-07-salon-draft` · 17.87 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| salon-draft | Eszter asks Basil to reply to a quote. Basil uses the Core’s local model and dates she connected to Companion Memory. Eszter reads and sends the reply herself. |

**Issue:** The supplied parts text inherits the personal agent name and configured Memory/date claim. Human read/send approval survives intact. The runtime-attribution end line does not validate a connection.

**Recommendation:** Use the agent's functional role and Eszter's deliberately supplied dates; keep Hermes, the configured-example boundary and the planned external-chat note.

### 08 · One sensor drifts off course

`kovacs-scene-08-den-notebook` · 16.27 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| den-notebook | Gabor keeps the rooftop readings in Grist. At the counter he plots a week’s figures in JupyterLab. One sensor drifts away from the others. |

**Issue:** The exact parts text names JupyterLab but the supplied chips identify only Grist/Airtable. The two tools fit Gabor; their automatic integration is not established.

**Recommendation:** Identify the existing JupyterLab tool alongside Grist, with any data handoff described as Gabor loading saved readings.

### 09 · Sorrel drafts the supplier enquiry

`kovacs-scene-09-den-sorrel` · 18.27 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| den-sorrel | A sensor board has failed. Gabor messages Sorrel the part name, and Sorrel drafts a supplier note on the Core’s local model. Gabor reads it and sends it himself. |

**Issue:** Both hook and complete supplier-note text retain the personal agent name. The local-model example needs configuration evidence; Gabor still reviews and sends.

**Recommendation:** Use 'the agent' in hook/body, retain Hermes and Gabor's decision, and carry the chat-service note through the planned card.

### 10 · The school concert plays again

`kovacs-scene-10-tv-films` · 17.07 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| tv-films | Bence puts on Gabor’s recording of Reka’s school concert. From the sectional, the family watches as Jellyfin streams their video from the Core to the TV. |

**Issue:** The hook and complete caption identify the family's own concert recording and shared viewing. The Jellyfin/Plex mapping is appropriately about personal media.

**Recommendation:** Keep the named family activity, existing chips, Download Companion CTA and scripted-scene disclosure.

## Character ads

### Eszter · kovacs-eszter

**Current hook:** Half-term plans from the sofa

**Current captions:** Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core.

**Keep:** The ad selects salon-docs and retains its complete caption: household scheduling suits Eszter, LibreOffice and the sofa. Generated ready status is not evidence that the sheet was edited.

**Recommendation:** Keep the concrete half-term task and existing Microsoft Office comparison; retain the fictional/scripted/stylised disclosures and See Companion Core CTA.

### Gabor · kovacs-gabor

**Current hook:** A breeze fools the rain gauge

**Current captions:** The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core.

**Keep:** The den-repos hook fits the engineer and his hobby; full frame 11 supports the table setting. It is not a recorded repository or repair demonstration.

**Recommendation:** Keep the issue/merge story and GitHub mapping without adding CI, deployment or a verified sensor-fix outcome.

### Bence · kovacs-bence

**Current hook:** Bence opens Steam on the TV

**Current captions:** After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser.

**Keep:** The tv-steam caption retains his Valve account. Actual browser and graphics compatibility remain unverified; the card planner preserves the source hardware note even though this manifest's caption field omits notes.

**Recommendation:** Keep the account, hardware note and narrow at-home streaming task with the existing GeForce Now mapping.

### Reka · kovacs-reka

**Current hook:** Reka opens the history chapter

**Current captions:** Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter.

**Keep:** The west-reading hook and full history-PDF caption fit Reka. The bookshelf does not demonstrate a BookLore session or conversion of a physical book.

**Recommendation:** Keep the teacher-shared PDF, metadata internet note and Kindle comparison scoped to reading/library management.

## Short-film selection

**Revise:** The authored/baked selection contains eight stops: ftue-delivery, ftue-plug-in, ftue-hello, salon-docs, den-repos, tv-steam, west-reading and outro-street, with estimated duration 90.308 seconds. It covers all four family members through setup and characteristic tasks, but inherits the named greeting. Separate scene variants do not redefine this selection, and none of these metadata establishes an existing 18-second UnCloud master.

**Recommendation:** Keep the selected stops and current scene mapping. Apply kovacs-01 to the greeting, preserve Steam/BookLore notes and fictional disclosures, and label the film as an estimated selection until an actual render/audio review exists. Do not invent new shots or claim fresh masters.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Bence and Reka carry the Companion Core from the front door past the piano to the Salon. |
| ftue-plug-in | Gabor plugs the Core in, and Bence presses the button. It wakes and opens its own Wi-Fi network. |
| ftue-hello | Eszter types a first message to Basil, the agent she named. Basil answers from the Core. |
| salon-docs | Eszter used Microsoft Office to plan half-term. From the sofa, she opens LibreOffice in her browser and saves the schedule on the Core. |
| den-repos | The rain gauge reports rain on a dry, breezy day. At the trestle table, Gabor logs the bug in Forgejo and merges his fix on the Core. |
| tv-steam | After school, Bence signs in with his own Valve account. With Steam Headless on the Core, he can open Steam in the TV’s browser. |
| west-reading | Reka’s teacher shared a history book as a PDF. Upstairs by the bookshelf, Reka opens the family’s copy in BookLore and reads the next chapter. |
| outro-street | Gabor’s weather station code and Reka’s history book share a home on the Companion Core downstairs. |

## Recommended next update

- Make the later copy pass remove agent names/personality fields and personal naming from the three agent stops, greeting dialogue and derived cuts 07/09; preserve the existing functional roles, product names, IDs and approval actions.
- Remove the asserted card placement and state typed translation input. Clarify PhotoPrism library indexing and JupyterLab's separate plotting role using the existing apps and anchors.
- Keep unresolved Hermes/Memory, AnythingLLM document-provider and Home Assistant device questions under Verify. Conditional or supplied-input wording can make the examples accurate without running real apps.
- Replace the internal blanket QA-screenshot assertion with the evidence actually available. Preserve accepted media captions' distinction between QA/sample screens and this fictional family.
- Carry source notes and task-specific comparisons through later copy/video exports. The planner already retains notes; their absence from the supplied condensed transcript is not evidence of omission from a rendered card.
- Retain the present tour, ten variant IDs, four ad IDs, film stop selection and closing. A later owner can refresh derived words/timing after copy approval; this audit requests no app, interaction, geometry or scene changes.

## Product evidence

- [CI-Hermes: Memory setup, inference and messaging architecture](https://github.com/companionintelligence/CI-Hermes): Documents authenticated Memory-provider setup, configured inference and a separate messaging gateway. Supports the intended workflow; does not prove this household's credentials, chosen model, imported dates or per-user setup.

- [AnythingLLM: using documents](https://docs.anythingllm.com/chatting-with-documents/introduction): Documents must be attached to a chat or embedded in a workspace. Supports lesson-note questions; does not establish that this scene's notes were supplied or that the generated mathematics is correct.

- [AnythingLLM: embedder configuration](https://docs.anythingllm.com/setup/embedder-configuration/overview): Embedding is configured separately from chat models, with local and cloud options. A local chat model alone does not certify a fully local document-processing path.

- [Home Assistant: scenes](https://www.home-assistant.io/docs/scene/): A scene applies chosen entity states together when activated. One tap is appropriate; the docs do not establish compatible pump/light entities, their integration's cloud requirements or control of this rendered fountain.

- [Steam Headless: upstream features](https://github.com/Steam-Headless/docker-steam-headless): Supports browser access to a streamed desktop with audio and GPU support. Does not certify this Core's graphics configuration, TV browser, game compatibility or performance.

- [PhotoPrism: indexing originals](https://docs.photoprism.app/user-guide/library/originals/): The originals directory must be configured and indexed; manual indexing is available, and automatic paths depend on configuration or ingestion method. Copying pictures to an arbitrary Core folder is insufficient.

- [LibreTranslate: self-hosted translation](https://docs.libretranslate.com/): Supports self-hosted text translation and distinguishes it from the managed API. Does not establish OCR of a handwritten card or this installation's downloaded language models.

## Limits

- No blockers to completing this audit. Only reference/story/family-audit-batch-02-2026-12-18/kovacs.json was written; no source, shared metadata, screenshot, build, capture, app or scene was changed.
- Reviewed all 24 authored stops and all three say lines, member profiles, chapter/day cues, closing, source/bake film selection, all ten exact variants in /tmp/ci-family-audit-batch-02-scenes.json houses['kovacs'], and all four content/story/ads.json families['kovacs'].cuts. The temporary scene extract is one physical JSON line.
- Read Mediterranean house JSON and generated plan, the relevant app catalogue and accepted/rejected media entries, app-story TSVs and story-control/cut runtime code. Existing directory examples with different tasks are separate optional examples, not contradictions or proof of this family's activity.
- Independently inspected both supplied contact sheets, covering every desktop/mobile stop, and full frames 01-desktop, 06-desktop, 11-desktop, 12-desktop, 14-desktop, 17-desktop, 21-desktop, 21-mobile and 23-desktop. Sheet paths: /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-desktop.jpg and kovacs-mobile.jpg.
- Read /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/kovacs/frames.json. Its 48 capture entries report cards shown, no horizontal overflow, zero demo pins, and maximum reported target overlap about 3.02%. These capture-time measurements support layout observations, not editorial Keep decisions or whole-tour geometry certification.
- For Kovacs all 48 entries report hasMore:false and the screenshot folder contains no -more images. No dedicated prop/app demo is present. Navigation, privacy/cost details and any available UI expansion do not execute real software, retrieve family records or change 3D props.
- No installed app was operated or independently tested. Seven linked primary documentation sources resolve selected capability/configuration boundaries; other straightforward task fit was checked against repository catalogue/media metadata. Upstream documentation does not certify the catalogued installed version or household device configuration.
- The bake says durations:'estimated' and voiceSha:null; the character-ad manifest also says estimated. Source bodies, authored dialogue and extracted script timings were reviewed, not newly recorded narration or audiovisual masters. Runtime copies authored body/say text into captions, while generic agent labels do not erase personal names inside that text.
- Cut planning copies popup.note into each planned card (assets/story/film/cut/plan.ts:244; assets/story/film/cut/page.ts:101). The ten supplied condensed variants omit that field. I did not infer missing rendered notes from that omission or inspect a newly rendered cut.
- Keep means no material copy contradiction was found for the stated task and setting. It is not certification of app operation, hardware, integrations, camera geometry, every scroll position, pricing or privacy isolation. Household collaboration does not imply native multi-user finance features, automatic cross-app sync or access to another person's private library.
- Existing Hub price/privacy descriptions were treated as labelled catalogue statements, not current independently verified pricing or guarantees. Keep hardware/provider/licence costs, Pi-hole tracking labels, external chat transport, optional imports and model selection task specific.
- No nationality, migration history, language fluency or cultural motivation was inferred from the surname, German card line, named meal or house style. The parents' jobs and teenagers' interests were assessed from authored facts.
- The inspected family, bake, house and plan hashes match the parent's inputs.json snapshot. Screenshot observations are evidence of these captured views; they do not prove unseen app screens or results.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/kovacs-mobile.jpg>)
