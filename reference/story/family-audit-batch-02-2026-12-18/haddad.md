# Haddad · Epiphany · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 25 authored stops, profiles, both agent dialogue lines, day markers, closing, 10 current derived scene cuts, three character ads and the eight selected family-film beats. The architectural visualisation studio and Yasmin's geography work fit the adults' roles and the existing home. Both desktop/mobile contact sheets and selected full frames support the main prop choices. The copy needs neutral agent identities, explicit review before saving an enquiry, clearer room-led chronology, a narrower inherited Koodo storage claim, a river headline that matches its date-check payoff, and a closing sentence aligned with its hardware CTA. None of these recommendations requires a different app, scene, interaction or film selection.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Epiphany |
| Family / source variant | Haddad · haddad |
| Estimated construction comparison | $490,000; approximately 282 m² / 3,040 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A visualisation studio, three people and one Companion Core in the Den. |
| Current family introduction | Dalia runs an architectural visualisation studio from the Den, and Samir is its technical lead. Their daughter Yasmin studies geography upstairs. One Companion Core serves all three. |
| Source | [content/families/haddad.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json) |
| Camera lock | [content/families/haddad.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=epiphany&family=haddad) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Dalia | 46 / parent | runs a visualisation studio | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Samir | 48 / parent | technical lead at the studio | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Yasmin | 20 / adult-child | university student | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Dalia, 46, runs the studio; Samir, 48, handles technical work; Yasmin, 20, studies geography. Client enquiries, delivery diagrams, export scripts and survey notebooks suit these roles without inventing occupations or treating Yasmin as a child.
- The courtyard enquiry, brief, roof reference and morning/afternoon proof form a useful studio thread. Yasmin's river sketch, saved source, translation and date checking form a separate study thread; the apps need no automatic connection between them.
- Family cooperation is warm and ordinary: they unpack together, Dalia contributes to Samir's diagram, parents discuss a renewal together, Yasmin takes a cooking turn, and all three compare calendars. No cultural biography, language background or food preference needs to be inferred from their names.
- Actual captures show the Core desk and monitor, two lounge sofas, garage workbench, glass dining table, kitchen island/fridge, upstairs bed/rug and front planting. The source does not invent a TV, plotter or bedroom desk for these authored stops.
- HomeHub names the date Dalia entered herself; Linkwarden names copies saved earlier; Samir decides whether to update; Yasmin fixes her own code. These are good boundaries to preserve.
- The existing comparisons use catalog mappings and identifiable tasks. The copy claims no quantified savings, model parity or automatic replacement of a whole business platform.

## Findings and recommendations

### haddad-01 · P1 · Member companion profiles; ftue-hello; den-enquiry; lounge-errand; source notes/casting; derived scenes 01 and 08; Dalia ad; family film

Confirmed editorial mismatch with the requested neutral identity standard: the two companion profiles still contain personal names and personality lists. The hello title/body/dialogue, enquiry body and release-note title/body use those names; current desktop/mobile captures visibly retain them. The UI kicker says 'with the agent' and dialogue is labeled 'Agent', but that does not neutralize the authored sentences. These are source identities, not additional human family members.

**Recommendation:** In the later copy update, remove companion name/personality fields and use 'Dalia's agent', 'Samir's agent' or 'the agent' in the affected title, body, dialogue and notes. Preserve the functional jobs, runtime, voice, memory setting, limits, member IDs and approval owner. Use a neutral hello such as 'The agent answers Dalia'; retain OpenClaw and other actual software product names. Carry the same wording into scenes 01/08, Dalia's ad and the selected film text; do not merely relabel the UI.

**Evidence:** [content/families/haddad.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:27>); [content/families/haddad.json:49](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:49>); [content/families/haddad.json:269](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:269>); [content/families/haddad.json:306](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:306>); [content/families/haddad.json:481](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:481>); [content/families/haddad.json:933](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:933>); [content/story/casting.json:709](</home/liam/devel/ci/CI-Virtual-Home/content/story/casting.json:709>); [content/story/ads.json:2474](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2474>); [assets/story/popup.ts:263](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:263>); [assets/story/popup.ts:319](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:319>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-mobile.jpg>)

### haddad-02 · P2 · den-enquiry; Dalia companion job/limits; scene 01; haddad-dalia ad; film enquiry

The profile promises preparation only, with Dalia checking every field before pressing send. The body instead says the agent 'records the enquiry and Dalia checks it', which can read as a committed CRM change before review. That approval-order ambiguity is confirmed in the copy. Whether the agent can actually reach/authenticate to Twenty and leave the fields for Dalia is an unverified setup question, not a proven product failure. Twenty's catalog API entry has no Hub wiring. The full frame shows the Core's product-information monitor, not a Twenty form or browser handoff.

**Recommendation:** Describe the agent preparing the enquiry fields in its browser, followed by Dalia checking and saving the enquiry herself. Keep the architect/courtyard context and the Salesforce comparison specifically about keeping client enquiries. Do not imply automatic email intake, CRM integration, a completed migration or a demonstrated form submission. Require separate setup evidence before presenting this workflow as a tested operation; the existing caption controls supply none.

**Evidence:** [content/families/haddad.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:30>); [content/families/haddad.json:38](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:38>); [content/families/haddad.json:282](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:282>); [content/families/haddad.json:306](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:306>); [content/story/catalog-apps.json:3636](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:3636>); [content/story/ads.json:2474](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2474>); [assets/story/app-stories.ts:69](</home/liam/devel/ci/CI-Virtual-Home/assets/story/app-stories.ts:69>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/frames.json:1](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/frames.json:1>)

### haddad-03 · P2 · ftue-pick to ftue-hello; lounge-repo; dining-week/map; kitchen-supper/expiry; garden-topiary; film

The walk is explicitly arranged by room, but its time markers move from Tuesday delivery to Friday afternoon, after Sunday lunch, over lunch, supper preparation and then Saturday morning. These can be separate vignettes; they are not evidence of an impossible household schedule. What is missing is a montage/flashback signpost. There is also a small adjacency gap when everyone walks away at ftue-pick and Dalia is immediately beside the Core for the hello.

**Recommendation:** Keep the physical route, all stop IDs and film flags. Frame the room stories as moments from the family's first week, then mark the garden as an earlier Saturday moment or use a less specific weekend cue. Make lunch/supper references separate meals where needed. Add a short return cue to the hello after app installation. Do not reorder scenes or force the two studio/study threads into one continuous day.

**Evidence:** [content/families/haddad.json:148](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:148>); [content/families/haddad.json:238](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:238>); [content/families/haddad.json:270](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:270>); [content/families/haddad.json:413](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:413>); [content/families/haddad.json:591](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:591>); [content/families/haddad.json:658](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:658>); [content/families/haddad.json:693](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:693>); [content/families/haddad.json:727](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:727>); [content/families/haddad.json:897](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:897>); [content/families/haddad.json:936](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:936>); [content/families/haddad.bake.json:66](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.bake.json:66>)

### haddad-04 · P2 · lounge-read capability; inherited Koodo catalog description; future explanatory/review copy

The authored capability says the reference library is on the Core, inherited from the catalog. Current Koodo Docker documentation says the reader stores data in the browser by default unless a server data source is configured. This is an unverified storage setup, not proof that Dalia cannot read/bookmark a book. Crucially, the actual popup, derived scene 07 and caption narration only describe reading and bookmarking; runtime generation strips the capability field. The closing's conditional 'can sit' wording is also not the same as claiming the present library was verified. Cross-review of the sibling Hub package finds server storage enabled and an uploads mount, alongside a documented local-port storage-API limitation. The outstanding question is its installed/reachable and selected data source, not whether Koodo can ever store files on the Core.

**Recommendation:** Keep Dalia's reference-book task. Narrow the inherited capability/explanatory wording to opening and bookmarking an imported ebook in Koodo Reader, or retain the Core-library detail only after confirming the packaged data-source configuration. Keep the Kindle comparison about reading supported files; do not imply access to a Kindle purchase/subscription library. Do not add free sync, cloud-free sync or AI features on the strength of the Hub install price; check the build, configuration and applicable tier first.

**Evidence:** [content/families/haddad.json:434](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:434>); [content/families/haddad.json:452](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:452>); [content/families/haddad.json:924](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:924>); [content/story/catalog-apps.json:6492](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6492>); [content/story/catalog-apps.json:6514](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6514>); [content/story/app-media.json:850](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:850>); [assets/story/runtime.ts:93](</home/liam/devel/ci/CI-Virtual-Home/assets/story/runtime.ts:93>); [scripts/copy-scenes.mts:19](</home/liam/devel/ci/CI-Virtual-Home/scripts/copy-scenes.mts:19>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:13](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:13>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40>); [../CI-Marketplace/apps/koodo-reader/README.md:81](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:81>)

### haddad-05 · P2 · bed-river title and Yasmin's geography payoff

The visible title asserts 'The river moves east', while the body only establishes that two measurements belong to the same flood after Yasmin sorts survey dates. Neither that action nor the captured bedroom scene establishes an eastward change. This is a title/payoff mismatch, not a Grist capability problem.

**Recommendation:** Change the title to the finding actually described, such as 'Two measurements, one flood' or 'Yasmin checks the survey dates'. Keep her sorting and interpretation. A brief reference to her river survey can connect the earlier sketch/source work without adding a map, directional result, automatic notebook transfer or new interaction.

**Evidence:** [content/families/haddad.json:657](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:657>); [content/families/haddad.json:766](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:766>); [content/families/haddad.json:838](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:838>); [content/families/haddad.json:869](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:869>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-desktop.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-mobile.jpg](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-mobile.jpg>)

### haddad-06 · P2 · closing body and CTA

The closing asks the visitor to browse the Hub store and pick apps, while its only authored button says 'See Companion Core' and leads to the Core hardware page. This is a destination-expectation mismatch. The preceding conditional file/storage sentence is reasonable and makes no savings promise.

**Recommendation:** Keep the existing CTA and URL. Change only the final sentence to invite the visitor to explore Companion Core for their own home or studio. Leave the separate app-store links on app cards to handle browsing apps; do not promise that the hardware button opens the store.

**Evidence:** [content/families/haddad.json:923](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:923>); [content/families/haddad.json:926](</home/liam/devel/ci/CI-Virtual-Home/content/families/haddad.json:926>); [reference/story/priority-family-copy-update-2026-12-17/README.md:19](</home/liam/devel/ci/CI-Virtual-Home/reference/story/priority-family-copy-update-2026-12-17/README.md:19>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Samir carries the parcel in | Setup / family context | Samir | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the arrival and Tuesday cue; use the later montage signpost for the week. |
| 02 `ftue-unbox` | Dalia lifts out the Core | Setup / family context | Dalia | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep approved setup wording; do not describe the still as proof of physical unpacking. |
| 03 `ftue-plug-in` | The Core wakes on the desk | Setup / family context | Samir | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep. |
| 04 `ftue-join` | Yasmin joins from her phone | Setup / family context | Yasmin | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the three setup steps and their order. |
| 05 `ftue-pick` | Dalia picks the first agent | [Nextcloud](https://hub.ci.computer/store/nextcloud), [Twenty](https://hub.ci.computer/store/twenty) | Dalia | Approved setup or family context | First run; medium view of core | core; caption navigation only | Revise | Keep the app selection; bridge installation and Dalia's return in the following hello. |
| 06 `ftue-hello` | Pippin says hello | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Dalia | an agent with its own browser and tools, running in its own sandbox | First run; medium view of core | core; caption navigation only | Revise | Use the agent generically in all three strings and add a short return cue. Keep the approval owner and software runtime. |
| 07 `den-enquiry` | A new courtyard house enquiry | [Twenty](https://hub.ci.computer/store/twenty) | Dalia | keep customers, deals and custom fields in a CRM you host yourself | The Den; medium view of core | core; caption navigation only | Revise | Use a neutral agent, prepare fields first, then let Dalia check/save. Keep the comparison scoped to CRM enquiries. |
| 08 `den-pipeline` | How the studio delivers a project | [draw.io](https://hub.ci.computer/store/drawio) | Samir | draw flowcharts, floor plans and network maps in the browser | The Den; wide view of room | room; caption navigation only | Keep | Keep the workflow diagram and explicit laptop destination. |
| 09 `den-brief` | The courtyard brief and site photos | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Dalia | your files, calendar and contacts on your own Core, synced to your devices | The Den; close view of bookshelf | bookshelf; caption navigation only | Keep | Keep. If tidying, say she opens the digital folder on her device; do not describe a box or pin as an operating archive. |
| 10 `lounge-repo` | Samir tags the export script | [Forgejo](https://hub.ci.computer/store/forgejo) | Samir | host your own git repositories, issues and pull requests on your Core | The lounge; medium view of sofa | sofa; caption navigation only | Revise | Keep the Git action and Core repository location; signpost the room stories as moments across the week. |
| 11 `lounge-read` | A roof drawing for the call | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Dalia | read ebooks in your browser, with notes and highlights, from a library on your Core | The lounge; medium view of sofa | sofa; caption navigation only | Verify | Keep the popup. Narrow or verify the inherited library location, and keep the Kindle comparison to supported ebook reading. |
| 12 `lounge-errand` | Nutmeg reads the release notes | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Samir | an agent with its own browser and tools, running in its own sandbox | The lounge; wide view of room | room; caption navigation only | Revise | Use 'Samir's agent' or 'the agent' in title/body. Keep the read/list-only dialogue and website note. |
| 13 `lounge-proof` | A proof for the courtyard | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Samir | merge, split, compress and convert PDFs on your own Core | The lounge; medium view of sofa | sofa; caption navigation only | Keep | Keep; optional precision is 'PDFs of the morning and afternoon views' before merging. |
| 14 `garage-plotter` | Will the studio apps be ready? | [Uptime Kuma](https://hub.ci.computer/store/uptime-kuma) | Samir | watch your services and get an alert when one goes down | The garage; wide view of room | room; caption navigation only | Keep | Keep the existing workbench/network task and Datadog comparison limited to uptime checks. |
| 15 `dining-week` | Exam dates join the studio calendar | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Yasmin | your files, calendar and contacts on your own Core, synced to your devices | At the dining table; medium view of glass dining table | glass dining table; caption navigation only | Revise | Keep her adding/checking dates. Describe the household view of exams and studio reviews, with the chronology signpost. |
| 16 `dining-renewal` | Is the texture library worth renewing? | [Wallos](https://hub.ci.computer/store/wallos) | Dalia | track every subscription you pay for and get a reminder before it renews | At the dining table; wide view of room | room; caption navigation only | Keep | Keep the joint decision; do not invent savings or automatic cancellation. |
| 17 `dining-map` | A map from memory | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Yasmin | a whiteboard with a hand-drawn look | At the dining table; medium view of glass dining table | glass dining table; caption navigation only | Keep | Keep the memory/source distinction; the general montage fix can carry the meal timing. |
| 18 `kitchen-supper` | Limes for the squash curry | [HomeHub](https://hub.ci.computer/store/homehub) | Yasmin | a shared household hub for notes, shopping, chores and expenses, with a recipe book | The kitchen; medium view of kitchen island | kitchen island; caption navigation only | Keep | Keep the recipe and manually added limes as a separate supper example. |
| 19 `kitchen-expiry` | The cream goes into lunch | [HomeHub](https://hub.ci.computer/store/homehub) | Dalia | a shared household hub with a recipe book and an expiry tracker | The kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep the entered-date wording. Avoid adding spoilage detection, guaranteed food safety or automatic savings. |
| 20 `bed-lookup` | Yasmin’s source disappears | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Yasmin | save web pages with a screenshot and PDF so they survive link rot | Yasmin upstairs; medium view of upholstered bed | upholstered bed; caption navigation only | Keep | Keep the earlier-copy boundary. Optionally identify it as her river source for a light study connection. |
| 21 `bed-translate` | Yasmin translates a planning report | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Yasmin | translate text and documents on your own Core | Yasmin upstairs; wide view of room | room; caption navigation only | Keep | Keep passages rather than inventing a fluent or certified translation. Confirm the needed local language pair before claiming a live demonstration. |
| 22 `bed-stats` | Yasmin untangles a date column | [JupyterLab](https://hub.ci.computer/store/jupyterlab), [Open WebUI](https://hub.ci.computer/store/open-webui) | Yasmin | write and run notebooks, code and data in a browser, on your Core | Yasmin upstairs; close view of upholstered bed | upholstered bed; caption navigation only | Keep | Keep the human correction and explicit model-on-Core scope. Do not claim the chat edits/runs the notebook itself. |
| 23 `bed-river` | The river moves east | [Grist](https://hub.ci.computer/store/grist) | Yasmin | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Yasmin upstairs; wide view of room | room; caption navigation only | Revise | Retitle around the two measurements/same flood, preserving her interpretation and all app/scene choices. |
| 24 `garden-topiary` | Saturday’s trim goes in the journal | [HortusFox](https://hub.ci.computer/store/hortusfox) | Samir | track your plants, watering and care history with photos and a garden journal | The front garden; medium view of bed | bed; caption navigation only | Revise | Keep the plant and journal task; identify this as an earlier weekend moment or soften the day cue. |
| 25 `outro-street` | From the den to the bedroom | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep this concise household summary. Resolve the following closing invitation separately. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Samir carries the parcel in

`ftue-delivery` · **Keep**

**Current caption:** On Tuesday morning a parcel waits on the timber step. Samir carries it to the Den, where Dalia clears the desk for the Companion Core.

| Check | Assessment |
| --- | --- |
| Character | Samir brings the parcel in while Dalia clears space; a cooperative family arrival. |
| App | Setup illustration, without an app claim. |
| Scene | Sheet frame 01 shows the entry/hall portion of arrival. The house specifies a timber stoop; the later desk is real in the model. |
| Issue | No copy contradiction found. A still does not show the parcel being carried. |
| Recommendation | Keep the arrival and Tuesday cue; use the later montage signpost for the week. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/01-mobile.jpg>) |

### 02 · Dalia lifts out the Core

`ftue-unbox` · **Keep**

**Current caption:** Dalia lifts the Companion Core out first. Under it lie the power cable, the quick-start guide and the recovery USB drive, and Yasmin reads the guide.

| Check | Assessment |
| --- | --- |
| Character | Dalia unpacks and Yasmin reads the guide; both act as adults. |
| App | Unboxing is a setup vignette. |
| Scene | Frame 02 shows the Core on its walnut desk, consistent with the hero desk in the plan. |
| Issue | Guide, packaging and recovery drive are narrated contents, not demonstrated props. |
| Recommendation | Keep approved setup wording; do not describe the still as proof of physical unpacking. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/02-mobile.jpg>) |

### 03 · The Core wakes on the desk

`ftue-plug-in` · **Keep**

**Current caption:** Samir plugs in the cable, and Dalia presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Samir and Dalia share the practical setup. |
| App | Power/network setup follows unpacking. |
| Scene | Frame 03 shows the same desk/Core and glow; no extra hardware is invented. |
| Issue | No editorial contradiction; this does not verify Wi-Fi provisioning on a real device. |
| Recommendation | Keep. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/03-mobile.jpg>) |

### 04 · Yasmin joins from her phone

`ftue-join` · **Keep**

**Current caption:** Yasmin opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Yasmin, 20, can handle phone Wi-Fi setup. |
| App | Joining the temporary network before choosing the home network is coherent. |
| Scene | Frame 04 keeps the Core visible; desktop has a schematic Wi-Fi card, not an operating phone session. |
| Issue | No editorial contradiction; the phone rows illustrate instructions. |
| Recommendation | Keep the three setup steps and their order. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/04-mobile.jpg>) |

### 05 · Dalia picks the first agent

`ftue-pick` · **Revise**

**Current caption:** In the Companion Hub store, Dalia picks OpenClaw, and the family adds Nextcloud and Twenty. Then the three of them walk away.

| Check | Assessment |
| --- | --- |
| Character | Dalia chooses a studio agent and the family adds useful first apps. |
| App | OpenClaw, Nextcloud and Twenty have clear later roles; internet-install note is present. |
| Scene | Frame 05 shows the Core and app-selection illustration. |
| Issue | Walking away lacks a return cue before the next Core-side greeting. |
| Recommendation | Keep the app selection; bridge installation and Dalia's return in the following hello. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/05-mobile.jpg>) |

### 06 · Pippin says hello

`ftue-hello` · **Revise**

**Current caption:** Dalia types a first message to the agent she named Pippin. Pippin answers from the Core beside her.

**Agent dialogue (current source):** Morning, Dalia. Pippin here. What is first on the list?

| Check | Assessment |
| --- | --- |
| Character | A first message from Dalia fits her choice of an agent. |
| App | A greeting is credible, without claiming a completed business task. |
| Scene | Frame 06 shows the Core; the generic kicker does not remove the named title/body. |
| Issue | Personal agent identity remains in title, body and dialogue; the return after walking away is unstated. |
| Recommendation | Use the agent generically in all three strings and add a short return cue. Keep the approval owner and software runtime. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/06-mobile.jpg>) |

### 07 · A new courtyard house enquiry

`den-enquiry` · **Revise**

**Current caption:** Dalia switched from Salesforce to Twenty on her Core. An architect asks about a courtyard house. Pippin records the enquiry and Dalia checks it.

| Check | Assessment |
| --- | --- |
| Character | Dalia handling an architect's visualisation enquiry fits her business. |
| App | Twenty fits client/enquiry records; browser entry is plausible but a signed-in handoff is unverified. |
| Scene | Full frame 07 shows the actual desk/Core; its monitor is a product-information display, not a Twenty screen. |
| Issue | Named agent and save-before-review reading; no app operation is demonstrated. |
| Recommendation | Use a neutral agent, prepare fields first, then let Dalia check/save. Keep the comparison scoped to CRM enquiries. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-mobile.jpg>) |

### 08 · How the studio delivers a project

`den-pipeline` · **Keep**

**Current caption:** Samir opens draw.io from the Core and maps the delivery steps. Dalia moves one box. He saves the diagram on his laptop.

| Check | Assessment |
| --- | --- |
| Character | Samir maps delivery steps and Dalia edits one box; roles and collaboration fit. |
| App | draw.io fits a delivery flowchart. Saving on his laptop is supported and need not mean a Core backup. |
| Scene | Frame 08 shows the Den, Core desk and chair. The digital diagram is contextual narration. |
| Issue | No editorial contradiction. The diagram and Yasmin's later river sketch are sensible separate uses of two drawing apps. |
| Recommendation | Keep the workflow diagram and explicit laptop destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/08-mobile.jpg>) |

### 09 · The courtyard brief and site photos

`den-brief` · **Keep**

**Current caption:** Dalia files the architect’s brief in Nextcloud with the site photos. She can open both from the same project folder on the Core.

| Check | Assessment |
| --- | --- |
| Character | Dalia filing the architect's brief/site photos extends her enquiry. |
| App | A Nextcloud project folder is an appropriate file task. |
| Scene | Full frame 09 shows the bookshelf with coloured storage boxes; those boxes are room context, not the digital files. |
| Issue | No editorial contradiction or automatic agent-to-Nextcloud handoff is claimed. |
| Recommendation | Keep. If tidying, say she opens the digital folder on her device; do not describe a box or pin as an operating archive. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/09-mobile.jpg>) |

### 10 · Samir tags the export script

`lounge-repo` · **Revise**

**Current caption:** Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core.

| Check | Assessment |
| --- | --- |
| Character | A technical lead testing/tagging an export script is a good studio task. |
| App | Git tags/pushes to Forgejo fit. The wording does not assert a Forgejo Actions runner or deployment. |
| Scene | Frame 10 shows the lounge sofa, without a Git UI or demonstrated test run. |
| Issue | Task is sound; Friday is one of the full tour's unframed day jumps. |
| Recommendation | Keep the Git action and Core repository location; signpost the room stories as moments across the week. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/10-mobile.jpg>) |

### 11 · A roof drawing for the call

`lounge-read` · **Verify**

**Current caption:** A client asks about a courtyard roof. On the sofa, Dalia opens a reference book in Koodo Reader and bookmarks the drawing for their call.

| Check | Assessment |
| --- | --- |
| Character | An architectural reference drawing is relevant to Dalia's visualisation call; she need not be cast as an architect. |
| App | Reading/bookmarking fits Koodo. The inherited Core-library storage assertion needs configuration evidence. |
| Scene | Frame 11 shows the intended sofa and coffee table; no TV or architectural drawing is presented as the app screen. |
| Issue | The uncertainty is the non-rendered capability/catalog storage claim, not the displayed reading sentence. |
| Recommendation | Keep the popup. Narrow or verify the inherited library location, and keep the Kindle comparison to supported ebook reading. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/11-mobile.jpg>) |

### 12 · Nutmeg reads the release notes

`lounge-errand` · **Revise**

**Current caption:** The studio’s render plug-in has a new release. Samir’s agent Nutmeg reads the notes in its own browser and lists the changes. Samir decides whether to update.

**Agent dialogue (current source):** That is the list of changes. Whether to update is your decision.

| Check | Assessment |
| --- | --- |
| Character | Samir reviewing render plug-in release notes suits the technical lead. |
| App | OpenClaw browser lookup/listing is plausible; Samir's update decision is appropriately retained and internet use is disclosed. |
| Scene | Frame 12 shows the lounge; there is no release-note browser, update animation or live agent demo. |
| Issue | Named persona remains; no issue with the existing human decision boundary. |
| Recommendation | Use 'Samir's agent' or 'the agent' in title/body. Keep the read/list-only dialogue and website note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/12-mobile.jpg>) |

### 13 · A proof for the courtyard

`lounge-proof` · **Keep**

**Current caption:** The courtyard looks different in afternoon light. Samir merges the morning and afternoon views into one PDF with Stirling-PDF so Dalia can compare them.

| Check | Assessment |
| --- | --- |
| Character | Samir preparing two lighting views for Dalia supports the studio story. |
| App | Stirling-PDF fits assembling a comparison PDF; it is not claimed to generate the architectural renders. |
| Scene | Frame 13 shows the sofa/coffee-table setting, without pretending the art or table is a digital proof. |
| Issue | No contradiction. Exact input files are not demonstrated. |
| Recommendation | Keep; optional precision is 'PDFs of the morning and afternoon views' before merging. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/13-mobile.jpg>) |

### 14 · Will the studio apps be ready?

`garage-plotter` · **Keep**

**Current caption:** At the workbench, Samir sets up Uptime Kuma to check the studio apps on the home network. He wants to catch outages before client reviews.

| Check | Assessment |
| --- | --- |
| Character | Monitoring studio services fits Samir's technical role. |
| App | Uptime Kuma fits network service availability. Catching outages is an aim, not a promise of render readiness or repairs. |
| Scene | Full frame 14 shows the workbench and bicycle. No plotter is shown or mentioned in public copy; the legacy ID is not narration. |
| Issue | No editorial contradiction. Endpoint/notification setup and any real outage detection remain untested. |
| Recommendation | Keep the existing workbench/network task and Datadog comparison limited to uptime checks. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/14-mobile.jpg>) |

### 15 · Exam dates join the studio calendar

`dining-week` · **Revise**

**Current caption:** After Sunday lunch, Yasmin adds her exams to the shared Nextcloud calendar. Around the glass table, they check for clashes with studio reviews.

| Check | Assessment |
| --- | --- |
| Character | Yasmin shares exam dates with parents rather than being managed as a young child. |
| App | A shared Nextcloud calendar fits; no external client invitation or automatic school import is asserted. |
| Scene | Frame 15 shows the glass table and family seating. |
| Issue | The after-Sunday-lunch marker needs to sit clearly within the room-led week montage. |
| Recommendation | Keep her adding/checking dates. Describe the household view of exams and studio reviews, with the chronology signpost. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/15-mobile.jpg>) |

### 16 · Is the texture library worth renewing?

`dining-renewal` · **Keep**

**Current caption:** Wallos reminds Dalia a week before the texture library renews. She asks Samir when they last used it. They decide together.

| Check | Assessment |
| --- | --- |
| Character | Dalia asks Samir about actual use and they decide together; this fits shared studio spending. |
| App | Wallos fits a recorded texture-library subscription and a configured renewal reminder. |
| Scene | Frame 16 shows the dining setting, not a bank feed or texture-library usage meter. |
| Issue | No savings, cancellation, negotiation or usage integration is claimed. Reminder timing/delivery is a setup prerequisite. |
| Recommendation | Keep the joint decision; do not invent savings or automatic cancellation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/16-mobile.jpg>) |

### 17 · A map from memory

`dining-map` · **Keep**

**Current caption:** Over lunch, Yasmin draws the river bends from memory in Excalidraw. She leaves room to add the old course once she finds her source.

| Check | Assessment |
| --- | --- |
| Character | Sketching river bends suits an adult geography student. |
| App | Excalidraw is a suitable rough memory sketch, not GIS or a measured survey. |
| Scene | Frame 17 shows the glass table. The caption describes a digital sketch, not marks on the table. |
| Issue | The unfinished source lookup gives the later bedroom work a useful purpose. |
| Recommendation | Keep the memory/source distinction; the general montage fix can carry the meal timing. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/17-mobile.jpg>) |

### 18 · Limes for the squash curry

`kitchen-supper` · **Keep**

**Current caption:** It’s Yasmin’s turn to cook. At the kitchen island, she checks the squash curry recipe in HomeHub and adds limes to the shopping list.

| Check | Assessment |
| --- | --- |
| Character | Yasmin takes her cooking turn; this is ordinary shared family life. |
| App | HomeHub's recipe book and shopping list support the task. |
| Scene | Frame 18 shows the island and kitchen context; no recipe UI is being operated. |
| Issue | No cultural biography or automatic ingredient import needs to be inferred. |
| Recommendation | Keep the recipe and manually added limes as a separate supper example. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/18-mobile.jpg>) |

### 19 · The cream goes into lunch

`kitchen-expiry` · **Keep**

**Current caption:** Dalia checks the date she entered in HomeHub for the cream. There’s a day left, so she uses it in the sauce for lunch.

| Check | Assessment |
| --- | --- |
| Character | Dalia checks a date she entered and chooses lunch; she retains judgement. |
| App | HomeHub actually has an expiry tracker. It does not scan the fridge or detect the cream. |
| Scene | Frame 19 shows the fridge and island area; the stored record is only narrated. |
| Issue | No capability contradiction. This lunch can be a separate vignette from Yasmin's supper preparation. |
| Recommendation | Keep the entered-date wording. Avoid adding spoilage detection, guaranteed food safety or automatic savings. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/19-mobile.jpg>) |

### 20 · Yasmin’s source disappears

`bed-lookup` · **Keep**

**Current caption:** Reading in bed, Yasmin finds a broken link in her essay. She opens the screenshot and PDF she saved earlier in Linkwarden on the Core.

| Check | Assessment |
| --- | --- |
| Character | Recovering an essay source suits Yasmin's geography studies. |
| App | Linkwarden supports opening preserved screenshots/PDFs; 'saved earlier' correctly sets the prerequisite. |
| Scene | Full frame 20 shows the upstairs bed and green rug. It does not show an app-controlled bed, working archive or a new desk. |
| Issue | The script does not claim it first saved the page after the link broke. |
| Recommendation | Keep the earlier-copy boundary. Optionally identify it as her river source for a light study connection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/20-mobile.jpg>) |

### 21 · Yasmin translates a planning report

`bed-translate` · **Keep**

**Current caption:** On the bedroom rug, Yasmin works through a Dutch planning report. She translates passages with LibreTranslate on the Core using models downloaded once.

| Check | Assessment |
| --- | --- |
| Character | A Dutch planning source is a credible geography reference, without implying Yasmin's heritage or language background. |
| App | LibreTranslate has Dutch/English model pairs; the catalog's self-hosted downloaded-model setup fits. |
| Scene | Full mobile frame 21 clearly shows the bedroom rug; no missing desk is required. |
| Issue | No confirmed copy contradiction. Installed language models and translation quality are not proved by the capture. |
| Recommendation | Keep passages rather than inventing a fluent or certified translation. Confirm the needed local language pair before claiming a live demonstration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/21-mobile.jpg>) |

### 22 · Yasmin untangles a date column

`bed-stats` · **Keep**

**Current caption:** A column of dates will not parse in her JupyterLab notebook. Yasmin asks a model on the Core through Open WebUI, then fixes the line herself.

| Check | Assessment |
| --- | --- |
| Character | A 20-year-old geography student can debug notebook dates with assistance and fix the code herself. |
| App | JupyterLab plus a separate Open WebUI conversation fits. The catalog supports local model wiring; the selected endpoint still matters. |
| Scene | Frame 22 shows the bed/rug; rendered chips include both JupyterLab and Open WebUI although only JupyterLab is an authored chip. |
| Issue | No automatic notebook integration or hosted-model parity is claimed. |
| Recommendation | Keep the human correction and explicit model-on-Core scope. Do not claim the chat edits/runs the notebook itself. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/22-mobile.jpg>) |

### 23 · The river moves east

`bed-river` · **Revise**

**Current caption:** Yasmin sorts the survey dates in Grist. Two measurements she thought were a year apart came from the same flood.

| Check | Assessment |
| --- | --- |
| Character | Interpreting survey dates fits Yasmin's project. |
| App | Grist supports sorting/comparing table rows; eastward movement is not established by the described date check. |
| Scene | Frame 23 shows the same bedroom and the 'moves east' title; no map supplies the missing directional evidence. |
| Issue | Heading promises a different result from the body. |
| Recommendation | Retitle around the two measurements/same flood, preserving her interpretation and all app/scene choices. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/23-mobile.jpg>) |

### 24 · Saturday’s trim goes in the journal

`garden-topiary` · **Revise**

**Current caption:** On Saturday morning, Samir clips the round topiary in the front bed. He writes the date in the HortusFox journal on the Core.

| Check | Assessment |
| --- | --- |
| Character | Samir can have a gardening routine alongside studio work without adding a specialist occupation. |
| App | HortusFox fits a manually recorded plant-care date. |
| Scene | Full frame 24 shows the front planted bed, rounded topiary and clipped tree; no garden-prop mismatch found. |
| Issue | The Saturday cue arrives after Sunday's dining vignette without a temporal signpost. |
| Recommendation | Keep the plant and journal task; identify this as an earlier weekend moment or soften the day cue. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/24-mobile.jpg>) |

### 25 · From the den to the bedroom

`outro-street` · **Keep**

**Current caption:** The courtyard brief downstairs and Yasmin’s geography sources upstairs share one Companion Core in the den.

| Check | Assessment |
| --- | --- |
| Character | The summary fairly includes both the parents' studio and Yasmin's studies. |
| App | One Core hosting different apps is the intended scenario; it does not mean everyone shares access to client files. |
| Scene | Frame 25 shows the aerial house/street view matching the outward ending. |
| Issue | No editorial contradiction in this beat; the separate closing CTA sentence has its own finding. |
| Recommendation | Keep this concise household summary. Resolve the following closing invitation separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/25-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/25-mobile.jpg>) |

## Closing review

**Current closing:** Your client files, scripts and ebooks can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The outro beat accurately joins the downstairs brief and upstairs geography work. The separate closing body is conditional about storage, then asks for Hub-store browsing while its button leads to the Core hardware page. It is not a blanket privacy or savings claim.

**Recommendation:** Keep the existing button and destination; make the final sentence invite exploration of Companion Core for the visitor's home or studio. Retain 'can' for storage and do not add free sync, automatic migration or shared access to confidential studio files.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A new courtyard house enquiry

`haddad-scene-01-den-enquiry` · 16.27 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| den-enquiry | Dalia switched from Salesforce to Twenty on her Core. An architect asks about a courtyard house. Pippin records the enquiry and Dalia checks it. |

**Issue:** The exact derived part retains the personal agent name and 'records ... then checks' approval ambiguity. Twenty/Salesforce chips and the Core destination fit.

**Recommendation:** Apply neutral identity and prepare/check/save wording. Keep the scripted-session, illustration, product-name and runtime disclosures; do not present the product-information monitor as a CRM demonstration.

### 02 · Samir tags the export script

`haddad-scene-02-lounge-repo` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| lounge-repo | Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core. |

**Issue:** The self-contained Friday export-script vignette fits Samir, Forgejo and the sofa. Its day cue is understandable in isolation; the chronology finding concerns the full tour.

**Recommendation:** Keep tagging/pushing and the repository history on the Core. Keep GitHub comparison scoped to repository hosting, with the Download Companion end card.

### 03 · The cream goes into lunch

`haddad-scene-03-kitchen-expiry` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| kitchen-expiry | Dalia checks the date she entered in HomeHub for the cream. There’s a day left, so she uses it in the sauce for lunch. |

**Issue:** Dalia checks her entered cream date; HomeHub's expiry feature and fridge context align. It does not conflict with a separately presented supper example.

**Recommendation:** Keep manual entry and human choice, the Cozi task comparison and Core CTA. Do not add scanner, spoilage or savings claims.

### 04 · Yasmin’s source disappears

`haddad-scene-04-bed-lookup` · 16.67 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| bed-lookup | Reading in bed, Yasmin finds a broken link in her essay. She opens the screenshot and PDF she saved earlier in Linkwarden on the Core. |

**Issue:** Yasmin opens a screenshot/PDF saved before the source disappeared. Linkwarden, essay research and bed context align.

**Recommendation:** Keep the saved-earlier prerequisite and Raindrop.io comparison for preservation. Download Companion remains a separate destination, not a promise that clicking recovers a real page.

### 05 · How the studio delivers a project

`haddad-scene-05-den-pipeline` · 15.47 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| den-pipeline | Samir opens draw.io from the Core and maps the delivery steps. Dalia moves one box. He saves the diagram on his laptop. |

**Issue:** The part maps delivery steps in draw.io and explicitly saves the file on Samir's laptop. This is coherent without an automatic Nextcloud connection.

**Recommendation:** Keep collaboration and the laptop save. Keep Lucidchart comparison about diagramming and the Core CTA.

### 06 · The courtyard brief and site photos

`haddad-scene-06-den-brief` · 15.87 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| den-brief | Dalia files the architect’s brief in Nextcloud with the site photos. She can open both from the same project folder on the Core. |

**Issue:** The Nextcloud project-folder task fits Dalia and the courtyard thread. The captured bookshelf/boxes are contextual props, not the brief or photos.

**Recommendation:** Keep the digital folder wording, Dropbox task comparison and Download Companion CTA. Do not imply the pin opens or files actual documents.

### 07 · A roof drawing for the call

`haddad-scene-07-lounge-read` · 16.67 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| lounge-read | A client asks about a courtyard roof. On the sofa, Dalia opens a reference book in Koodo Reader and bookmarks the drawing for their call. |

**Issue:** The exact part only reads/bookmarks a reference drawing; it does not narrate the inherited Core-library claim. Koodo/Kindle chips are task-specific.

**Recommendation:** Keep this part and the Core CTA. Address the inherited storage wording separately; do not add sync, paid features or access to Kindle's catalog.

### 08 · Nutmeg reads the release notes

`haddad-scene-08-lounge-errand` · 17.47 s · **Revise**

| Source stop | Current caption |
| --- | --- |
| lounge-errand | The studio’s render plug-in has a new release. Samir’s agent Nutmeg reads the notes in its own browser and lists the changes. Samir decides whether to update. |

**Issue:** Both hook and part retain the agent's personal identity. Reading release notes and Samir deciding whether to update are otherwise sound.

**Recommendation:** Use a neutral agent in hook/body, retain OpenClaw as the product and preserve the human update decision. Keep runtime attribution; this is a web lookup rather than an offline or demonstrated update claim.

### 09 · A proof for the courtyard

`haddad-scene-09-lounge-proof` · 16.27 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| lounge-proof | The courtyard looks different in afternoon light. Samir merges the morning and afternoon views into one PDF with Stirling-PDF so Dalia can compare them. |

**Issue:** The courtyard lighting comparison fits Samir and Dalia. Stirling-PDF assembles the proof; no render generation is claimed.

**Recommendation:** Keep the Adobe Acrobat comparison specific to assembling PDFs and the Core CTA. If refining input wording, call the views exported PDFs.

### 10 · Will the studio apps be ready?

`haddad-scene-10-garage-plotter` · 16.67 s · **Keep**

| Source stop | Current caption |
| --- | --- |
| garage-plotter | At the workbench, Samir sets up Uptime Kuma to check the studio apps on the home network. He wants to catch outages before client reviews. |

**Issue:** The exact part names the existing workbench and network app checks. It never names a plotter, guarantees availability or claims Datadog feature parity.

**Recommendation:** Keep monitoring as the task and readiness as Samir's aim. Preserve the Download Companion end card and do not infer working endpoints/notifications from the scene.

## Character ads

### Dalia · haddad-dalia

**Current hook:** A new courtyard house enquiry

**Current captions:** Dalia switched from Salesforce to Twenty on her Core. An architect asks about a courtyard house. Pippin records the enquiry and Dalia checks it.

**Revise:** The ad's single enquiry caption repeats the named agent and ambiguous approval sequence. Its flagged hook and Twenty/Salesforce chips fit Dalia's role.

**Recommendation:** Propagate the neutral agent and preparation-before-review wording, retaining the same beat, chips, disclosures and Core CTA. 'ready' is a generated script status, not integration evidence.

### Samir · haddad-samir

**Current hook:** Samir tags the export script

**Current captions:** Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core.

**Keep:** The single Friday script/tag/push caption fits Samir's technical role and Forgejo. The date is coherent as an isolated character vignette.

**Recommendation:** Keep the script, repository-hosting comparison and Core CTA; do not infer CI execution, deployment or a real Git session from the sofa.

### Yasmin · haddad-yasmin

**Current hook:** Yasmin’s source disappears

**Current captions:** Reading in bed, Yasmin finds a broken link in her essay. She opens the screenshot and PDF she saved earlier in Linkwarden on the Core.

**Keep:** The single saved-source caption fits Yasmin's adult study role and Linkwarden's preservation task. The age, bedroom context and earlier-save prerequisite align.

**Recommendation:** Keep the current caption, hook, preservation comparison and Core CTA. Do not turn an earlier preserved copy into recovery of a never-saved page.

## Short-film selection

**Revise:** The estimated 96.015-second selection is ftue-delivery, ftue-plug-in, ftue-hello, den-enquiry, lounge-repo, kitchen-expiry, bed-lookup and outro-street. It samples all three adults and both work/study threads, but carries the named hello/enquiry and enquiry approval ambiguity. Tuesday then Friday is intelligible as a montage once the transition is named. The film deliberately omits joining Wi-Fi, choosing apps and other room stops; it should not be described as a complete setup tutorial or a real app session.

**Recommendation:** Keep all eight selected beats and camera ranges. Apply the same neutral hello, enquiry preparation/review and week-montage cues as in the full tour. Keep the lunch and saved-source payoffs. Refresh text/timing for a later copy update; the inspected source selection and still captures do not certify rendered video/audio or any existing 18-second UnCloud master.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | On Tuesday morning a parcel waits on the timber step. Samir carries it to the Den, where Dalia clears the desk for the Companion Core. |
| ftue-plug-in | Samir plugs in the cable, and Dalia presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Dalia types a first message to the agent she named Pippin. Pippin answers from the Core beside her. |
| den-enquiry | Dalia switched from Salesforce to Twenty on her Core. An architect asks about a courtyard house. Pippin records the enquiry and Dalia checks it. |
| lounge-repo | Friday afternoon, the export script runs clean. Samir tags it and pushes it to Forgejo from the sofa. The history stays on the Core. |
| kitchen-expiry | Dalia checks the date she entered in HomeHub for the cream. There’s a day left, so she uses it in the sauce for lunch. |
| bed-lookup | Reading in bed, Yasmin finds a broken link in her essay. She opens the screenshot and PDF she saved earlier in Linkwarden on the Core. |
| outro-street | The courtyard brief downstairs and Yasmin’s geography sources upstairs share one Companion Core in the den. |

## Recommended next update

- Apply haddad-01 to the companion profiles and the few affected public strings, including the hello dialogue and source notes. Preserve human names and software product names; do not create new device or agent identities.
- Make the enquiry explicitly prepare, check, then save, and propagate it to derived scene 01, Dalia's ad and the selected film text. Keep the same Twenty mapping and existing caption-only interaction.
- Add a concise first-week/room-montage cue and a return-to-Core cue; clarify the Saturday reference without changing stop order, anchors, camera paths or film flags.
- Narrow the inherited Koodo capability unless its actual library data source is verified; leave the sound reading/bookmarking popup and scene 07 part intact.
- Retitle the Grist scene around its existing same-flood finding, and align the closing's final sentence with its unchanged Core CTA.
- Later, refresh derived scripts/ads and estimated text timing after approved copy edits. Keep current apps, scenes, props, controls and film selections. Preserve the existing price/privacy cost caveats and fictional/scripted disclosures.

## Product evidence

- [OpenClaw managed browser](https://docs.openclaw.ai/tools/browser): Documents a separate agent-controlled browser that reads pages, clicks and types. Supports the general release-note/form-entry use case; does not establish a signed-in Twenty session, a working approval handoff, or this first-party Hub package's exact sandbox/model configuration.

- [HomeHub household features](https://github.com/surajverma/homehub): The catalog's specific HomeHub project targets shared household use and lists a shopping list, Recipe Book and Expiry Tracker. Both kitchen tasks fit. This establishes product capability, not the presence of the curry recipe, cream record or a working app session in this tour.

- [Koodo Reader Docker storage](https://koodoreader.com/en/document/deploy-docker): The Docker web app uses browser storage by default. Keeping reading data at a server path requires enabling/configuring the data source and selecting it; self-hosted web access also needs allowed-origin configuration. Hosting the reader on the Core alone does not establish that the library is stored there. Packaged-version/configuration proof remains absent.

- [Koodo Reader sync and Pro boundaries](https://koodoreader.com/en/faq): Koodo Sync can send reading metadata to Koodo's cloud when enabled. The FAQ says desktop/web synchronization and AI features stop after the trial without an upgrade. Basic reading is not evidence that these optional services are included in the Hub's $0 install label; the installed build and entitlements still need checking before adding such claims.

- [LibreTranslate language models](https://docs.libretranslate.com/guides/supported_languages/): Lists downloadable Dutch-to-English and English-to-Dutch models and explains pivoting between language pairs. The Dutch planning-report example is plausible. It does not prove which models are installed on this Core, successful translation of this report, or the accuracy of technical planning terms.

- [Open WebUI provider selection](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/): Supports local servers and cloud endpoints; the selected endpoint determines where inference runs, and optional services can use separate endpoints. The source explicitly chooses a model on the Core and the catalog describes local Hub wiring. Those facts support the intended setup, not a blanket privacy guarantee or an automatic JupyterLab integration.

- [Linkwarden preservation](https://docs.linkwarden.app/usage/preservation): Documents screenshot/PDF preservation, enabled formats, queueing and checking the files actually produced. Opening a successfully preserved earlier copy after link failure is supported. Merely saving a URL does not prove preservation completed; no recovery from a page first encountered after it disappeared is established.

## Limits

- Review only. The sole authored output of this audit is reference/story/family-audit-batch-02-2026-12-18/haddad.json. No family source, bake, app mapping, scene, interaction, screenshot, shared packet, capture or build was changed.
- Visual evidence inspected: both contact sheets at /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-desktop.jpg and haddad-mobile.jpg, covering all 25 stops on both layouts. Full frames inspected at /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/07-desktop.jpg, 09-desktop.jpg, 14-desktop.jpg, 20-desktop.jpg, 21-mobile.jpg and 24-desktop.jpg.
- The supplied /home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/screenshots/haddad/frames.json records 25 stops at 1280x720 desktop and 390x844 mobile: all cards shown, no horizontal overflow, recorded target overlap 0, and zero demo pins. These are the supplied static-state measurements, not a new capture or independent exhaustive geometry/animation certification. Editorial Keep verdicts were made from copy, roles, app evidence and images, not inherited automation verdicts.
- Every Haddad frame reports hasMore=false and the folder contains no -more images. No dedicated prop/app demo exists for this home. Caption seeking and any metadata/detail expansion change UI only; they do not operate Twenty, a browser agent, a fridge, a Git repository, garden plants or other real apps/3D props. The Privacy & costs link visible on cards is not evidence of a business workflow.
- Runtime checked read-only in dist/story/haddad.841b4b6334.json: all 25 popup bodies match the authored source, durations are estimated and audio is empty. Narration text comes from popup.body; separate say.text lines belong to the agent, despite member-ID speaker keys. Personal names remain in the body/title/dialogue even though the UI says 'with the agent'/'Agent'. No recorded narration was heard.
- The inherited capability field is stripped by assets/story/runtime.ts:93; a capability/catalog concern is not automatically a rendered-caption error. Catalog QA labels and the five generic app screenshots in media metadata are not recordings of this household's workflows; many relevant entries have no usable shot in app-media.json.
- The 10 videos are the exact current derived variants in /tmp/ci-family-audit-batch-02-scenes.json at houses.haddad. Each has one part, with estimated total durations about 15.47–17.47 seconds including its end card. Hooks, part text, chips, alternating product/download destinations and end disclosures were reviewed. They are not asserted to be existing 18-second UnCloud video masters. No video was rendered or audiovisual timing certified.
- Three character ads in content/story/ads.json and the bake/runtime's eight-part, 96.015-second film selection were reviewed as scripts/selections. No existing media file, voice recording, cut timing or actual app operation was independently tested.
- Seven primary-source references address the relevant boundaries. Current upstream documentation may differ from the catalog's pinned/package snapshot. Actual Twenty authentication/handoff, local-model selection, Dutch language-model installation, completed Linkwarden captures, renewal notifications, monitoring targets and Koodo storage/tier configuration remain unproved by these scenes. This is not a claim that every app was independently tested.
- Relevant directory stories were also read from dist/story/directory.json and content/story/scenes/part*.tsv. Nine additional rows are routed to Epiphany: agent-zero, ci-web-xr-scan, fetch-mcp, jellystat, migpttts, opentodo, rotki, sqlitebrowser and zima. They are separately labeled examples opened through the app directory, not the 10 derived Haddad cuts or authored tour narration. Their demo figures, hobbies, archive voice clip and hypothetical scanned room are not evidence of family biography, installed integrations or literal Epiphany props. Sensible separate examples were not treated as continuity contradictions.
- Privacy/price language was assessed for the existing mapped task only. The captured 'Hub app $0' and directory cost caveat do not establish no hardware, hosting, licence or optional-service costs. No new competing SaaS mappings, savings estimates, cultural assumptions or hostile family dynamics are recommended.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Batch 02 - 2026-12-18/contact-sheets/haddad-mobile.jpg>)
