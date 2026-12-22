> Historical audit: recommendations were implemented in the [Batch 04 copy update](../family-copy-update-batch-04-2026-12-18/kamau.md). Images below preserve the pre-update state; the current Desktop Batch 04 folder contains the revised copy.

# Kamau · Garden Nook · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

A warm, credible young-family story: Wanjiru develops and rehearses a talk, Juma keeps garden and household records, and both parents care for Zuri. The room-led examples need targeted copy changes, not a new plot or different apps. Remove the two authored digital identities; correct literal disk/fridge-list references unsupported by the captures, the watering decision, the seedling-request logic and the closing invitation. Treat connected devices, backup access and the selected ebook storage/licence as setup verification. All 24 stops, ten derived cuts, two character ads and the eight-beat film selection were reviewed independently of automation Keep labels.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Garden Nook |
| Family / source variant | Kamau · kamau |
| Estimated construction comparison | $240,000; approximately 136 m² / 1,467 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A baby, two parents and one Companion Core in a cottage with a garden nook. |
| Current family introduction | Wanjiru writes software in the glass garden nook. Juma looks after baby Zuri and grows vegetables outside. The Companion Core on the living room console holds Wanjiru’s code, Juma’s garden journal and their family photos. |
| Source | [content/families/kamau.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json) |
| Camera lock | [content/families/kamau.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=gardennook&family=kamau) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Wanjiru | 34 / parent | software developer, works from home | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Juma | 36 / parent | at home with Zuri, grows vegetables | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Zuri | 0 / baby | — | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The software demo, supplied sketch points, human rewrite and edited rehearsal form a coherent talk-development thread suited to Wanjiru’s established work. No automatic Excalidraw-to-agent access is claimed.
- Juma’s gardening and household tasks fit his stated role without inferring a cultural biography. Grocy pantry checking and manual additions to KitchenOwl are sensible separate actions, not a claimed integration.
- Both parents participate warmly in setup, the album and shared calendar. First run is a phase heading; collective setup and outro do not require room-beat attribution rules.
- The actual rattan chair and lamp, trestle table, fridge/range/counter, crib, pergola and patio support the principal locations. The author correctly avoids inventing a nook desk, TV or kitchen island.
- Agent jobs and limits already bound drafts to user-supplied inputs and human rewriting or posting. Preserve those limits, the installation disclosure and all three chat-service notes.
- Comparisons remain specific to albums, Git hosting, backups, notes, audio editing and household records. No household saving figure, energy saving, paid-feature equivalence or automatic service migration is promised.

## Findings and recommendations

### kamau-01 · P1 · members[].companion; ftue-pick; ftue-hello; nook-rowan; garden-seeds; dialogue; derived scene 08 and film

The authored source still assigns two agents personal names and personality traits. Those names reach popup titles/bodies and the introductory say line; generic UI agent labels do not remove this source identity. Operational jobs and human approval limits are already sound.

**Recommendation:** Remove companion name and personality fields entirely. Use each person’s agent or Hermes where appropriate in titles, bodies and dialogue; remove the self-introduction by personal name. Keep runtime, voice, memory, bounded jobs/limits, human names and real product names. Preserve legacy beat IDs, especially nook-rowan, all speaker/approval IDs and the chat-service disclosures. Regenerate affected derived text later.

**Evidence:** [content/families/kamau.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:28>); [content/families/kamau.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:31>); [content/families/kamau.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:50>); [content/families/kamau.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:53>); [content/families/kamau.json:226](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:226>); [content/families/kamau.json:257](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:257>); [content/families/kamau.json:263](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:263>); [content/families/kamau.json:456](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:456>); [content/families/kamau.json:804](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:804>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1280](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1280>)

### kamau-02 · P2 · living-backup capability/body; author note about Duplicati; derived scene 05

The encrypted restore is a supported Duplicati task, but the source makes its disk literally sit beside the Core. The inspected console close-up shows the Core and a blue dish, with no identifiable backup disk. Separately, the sibling compose declares only Duplicati state under /data, not the household source or local backup disk; installed mounts, a completed encrypted backup and the key are unverified. Naming a disk to satisfy a catalog caveat is not setup evidence.

**Recommendation:** Keep the deleted-folder recovery motivation and existing Backblaze mapping. Remove the unsupported beside-the-Core location; refer to a configured local backup disk without implying the visible console proves it. Use a concise note to condition restoration on an accessible completed backup and retained key, and verify source/destination access separately. Do not promise automatic protection of every app or successful restoration from installation alone.

**Evidence:** [content/families/kamau.json:313](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:313>); [content/families/kamau.json:323](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:323>); [content/families/kamau.json:878](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:878>); [../CI-Marketplace/apps/duplicati/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:12>); [content/houses/gardennook.json:2011](</home/liam/devel/ci/CI-Virtual-Home/content/houses/gardennook.json:2011>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1190](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1190>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:564](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:564>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/08-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/08-desktop.jpg>)

### kamau-03 · P2 · living-out and nook-flow; derived scenes 06–07

A Home Assistant scene and an n8n weekday trigger are plausible, but compatible connected lamps/plug, their entities, credentials and local scheduling are not established. The visible lamps and kitchen kettle do not prove smart-device control. Home Assistant itself needs no cloud account; the current sentence can nevertheless overextend that fact to unspecified device integrations. The Hub package lacks default direct USB/Bluetooth/D-Bus access.

**Recommendation:** Keep the same lamps, kettle-plug task and office-hours routine. Scope actions to compatible devices already connected in Home Assistant, with the scene/workflow configured. If retaining the no-cloud-account distinction, tie it to Home Assistant and the chosen local device route. Put brief setup qualifications in existing text/notes; do not add controls, hardware, a demo or energy-saving claims. Verify integration credentials, device entities and schedule timezone rather than declaring these apps defective.

**Evidence:** [content/families/kamau.json:343](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:343>); [content/families/kamau.json:354](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:354>); [content/families/kamau.json:407](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:407>); [content/families/kamau.json:421](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:421>); [content/story/catalog-apps.json:1277](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1277>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:6>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:28](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:28>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1220](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1220>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1250](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1250>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/09-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/09-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/11-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/11-mobile.jpg>)

### kamau-04 · P2 · nook-flow capability, inherited from app catalog

The capability says workflows keep the data on the Core without limiting that claim to the lamp workflow. It inherits the catalog’s broad residence wording. The actual popup and derived cut describe only the local workflow and do not make that blanket claim. n8n’s telemetry is separate from workflow payloads, and connected nodes can contact their configured destinations; the sibling package does not explicitly disable diagnostics.

**Recommendation:** Replace the inherited capability with a task-specific description of running the configured lamp workflow on the Core. Avoid all-data or zero-network language. Preserve the useful n8n-to-Home Assistant explanation and existing app/service metadata; no unrelated SaaS comparison or public telemetry tutorial is needed.

**Evidence:** [content/families/kamau.json:410](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:410>); [content/families/kamau.json:421](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:421>); [content/story/catalog-apps.json:4757](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:4757>); [../CI-Marketplace/apps/n8n/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:9>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1250](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1250>)

### kamau-05 · P2 · dining-plant

A brown leaf and the last watering date lead straight to watering. Neither establishes that the soil needs water; brown leaves have several causes. The dining plant exists, but no brown-leaf change is discernible in the inspected frame. Memos is a manual journal, not a moisture sensor or diagnosis.

**Recommendation:** Have Juma consult his saved watering date, check the soil, and water only if it is dry before recording the action. Use the existing peace lily without depending on a visibly brown leaf. Keep the date-checking purpose, Memos/Google Keep mapping and current dining scene.

**Evidence:** [content/families/kamau.json:550](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:550>); [content/families/kamau.json:562](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:562>); [content/houses/gardennook.json:1365](</home/liam/devel/ci/CI-Virtual-Home/content/houses/gardennook.json:1365>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:1131](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:1131>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/15-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/15-desktop.jpg>)

### kamau-06 · P3 · kitchen-list; derived scene 03; selected film kitchen beat

The source explicitly copies from a fridge list, but the full kitchen frame and mobile contact sheet show an unmarked fridge, range and counter, with no visible list prop. A shared KitchenOwl list is a good household task; the literal physical source is the unsupported detail, not the offscreen parents or phones.

**Recommendation:** Keep Juma adding the same shopping items and Wanjiru seeing the shared list. Phrase the motivation as making or checking their shopping list at the fridge, without claiming to read a visible paper list. Preserve the fridge anchor, KitchenOwl and film selection; do not add a list prop or device interaction.

**Evidence:** [content/families/kamau.json:581](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:581>); [content/families/kamau.json:594](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:594>); [content/houses/gardennook.json:549](</home/liam/devel/ci/CI-Virtual-Home/content/houses/gardennook.json:549>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1136](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1136>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:1212](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:1212>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/16-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/16-desktop.jpg>)

### kamau-07 · P2 · garden-read capability/body; inherited Koodo Reader storage premise

Core-backed ebook storage is a configured possibility, not the default consequence of opening the self-hosted web reader. Importantly, this Hub compose enables the HTTP data source and OPDS, supplies origins/credentials and persists /app/uploads, so it must not be described as merely an unbacked static reader. The selected data source, successful persisted upload, installed version and applicable sync/licence remain unverified. Current upstream documentation distinguishes browser storage, Docker storage and optional cloud sync.

**Recommendation:** Retain Wanjiru’s programming-book break and existing Kindle comparison. Scope Core storage to her configured Docker library or use a concise existing note explaining that the Core data source must be selected. Verify the installed image’s storage/sync licence and persistence before implying it is included at no further cost. Basic reading needs no broader paid-feature promise; do not invent an app failure, DRM conversion or a new storage service.

**Evidence:** [content/families/kamau.json:756](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:756>); [content/families/kamau.json:774](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:774>); [content/story/catalog-apps.json:6481](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6481>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:36](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:36>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:43](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:43>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:1617](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/frames.json:1617>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/21-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/21-mobile.jpg>)

### kamau-08 · P3 · garden-swap

The opening states that two neighbours ask for the last tomato seedling, then resolves the conflict by saying the first wanted peppers. It is unclear whether the list corrects Juma’s recollection or changes an actual request. Baserow suits a small request table; the problem is the stated sequence.

**Recommendation:** Make the apparent clash a mistaken recollection before Juma checks the list: one recorded request is for peppers and the remaining tomato can go to the other neighbour. Keep his human check/posting responsibility, existing people count, crops, Baserow and front-garden scene. Do not imply Baserow negotiated or contacted anyone.

**Evidence:** [content/families/kamau.json:828](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:828>); [content/families/kamau.json:840](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:840>)

### kamau-09 · P2 · closing.body versus closing.cta

The closing invites browsing the Companion Hub store and picking apps, but its sole button is See Companion Core and links to https://ci.computer/core. This is a concrete invitation/destination mismatch even without a privacy or price claim. The separate outro card’s family summary is sound.

**Recommendation:** Keep the existing button label and destination. End the closing body by inviting exploration of Companion Core for this household’s photos, code and garden notes. Do not add another CTA or type the engine-added signoff into the source. Preserve the warm outro and named human participation.

**Evidence:** [content/families/kamau.json:862](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:862>); [content/families/kamau.json:868](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:868>); [content/families/kamau.json:870](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:870>); [content/families/kamau.json:871](</home/liam/devel/ci/CI-Virtual-Home/content/families/kamau.json:871>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Juma makes room for the Core | Setup / family context | Wanjiru | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the warm two-parent action and setup order. |
| 02 `ftue-unbox` | Zuri gets the packing paper | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the narrated family moment; do not infer a new baby age or add prop interactions. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep text, people and existing emphasis. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep Juma’s named action and the current phone rows/controls. |
| 05 `ftue-pick` | Two agents for the family | [Gitea](https://hub.ci.computer/store/gitea), [Home Assistant](https://hub.ci.computer/store/home-assistant) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Revise | Remove the naming sentence; retain the parents’ choices, actual product names and installation disclosure. |
| 06 `ftue-hello` | Juma says hello to Biscuit | [Hermes](https://hub.ci.computer/store/ci-hermes) | Juma | an agent that talks to you through the messaging platform you pick | First run; medium view of core | core; caption navigation only | Revise | Use Juma’s agent or Hermes and a bounded garden prompt without self-naming; retain the chat-service note. |
| 07 `living-album` | Zuri’s first month in pictures | [LibrePhotos](https://hub.ci.computer/store/librephotos) | Juma | Browse pictures on the Core by date and album. | The living room; medium view of loveseat | loveseat; caption navigation only | Keep | Keep the first-month album and tiny-socks detail; do not add facial-recognition or migration claims. |
| 08 `living-backup` | Wanjiru restores a deleted folder | [Duplicati](https://hub.ci.computer/store/duplicati) | Wanjiru | back up your files with encryption, to a local disk beside your Core | The living room; close view of core | core; caption navigation only | Revise | Apply kamau-02: keep the recovery task, remove the visible disk placement and scope a configured local backup. |
| 09 `living-out` | One tap before the afternoon walk | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Juma | control and automate your smart home from one place, locally | The living room; wide view of room | room; caption navigation only | Verify | Use compatible connected-device wording and a short setup qualification under kamau-03; keep the walk and scene. |
| 10 `nook-repos` | A code change during naptime | [Gitea](https://hub.ci.computer/store/gitea) | Wanjiru | host private Git repositories, pull requests and issues on your Core | Wanjiru in the garden nook; medium view of room | room; caption navigation only | Keep | Keep this strong opening to the talk thread and the scoped GitHub comparison. |
| 11 `nook-flow` | The nook lamp keeps office hours | [n8n](https://hub.ci.computer/store/n8n), [Home Assistant](https://hub.ci.computer/store/home-assistant) | Wanjiru | connect your apps with workflows, with the data staying on your Core | Wanjiru in the garden nook; close view of room | room; caption navigation only | Verify | Apply kamau-03 to connected-device setup and kamau-04 to the capability. Keep the actual lamp, both apps and schedule example. |
| 12 `nook-rowan` | Wanjiru rewrites Rowan’s outline | [Excalidraw](https://hub.ci.computer/store/excalidraw), [Hermes](https://hub.ci.computer/store/ci-hermes) | Wanjiru | a whiteboard with a hand-drawn look | Wanjiru in the garden nook; medium view of room | room; caption navigation only | Revise | Use her agent in title/body; keep the supplied points, rewrite, bounded dialogue and exact chat-service note. |
| 13 `nook-rehearsal` | A shorter opening for the talk | [AudioMass](https://hub.ci.computer/store/audiomass) | Wanjiru | edit audio in a browser tab | Wanjiru in the garden nook; medium view of room | room; caption navigation only | Keep | Keep the simple edit and self-review; retain a task-specific Audition alternative. |
| 14 `dining-note` | Which paint matches the hall? | [Joplin Server](https://hub.ci.computer/store/joplin) | Wanjiru | take notes and keep to-dos that sync across your devices through your own server | The dining table; medium view of trestle table | trestle table; caption navigation only | Keep | Keep the old-note retrieval and exact Server naming; do not invent paint scanning or automatic colour matching. |
| 15 `dining-plant` | When was the lily watered? | [Memos](https://hub.ci.computer/store/memos) | Juma | capture quick notes and journal entries in Markdown | The dining table; medium view of room | room; caption navigation only | Revise | Apply kamau-05: consult the note, feel/check the soil, water only if dry, and record the result. |
| 16 `kitchen-list` | From fridge to shopping list | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Juma | a shared grocery list, recipe book and meal planner for the household | The kitchen; close view of fridge | fridge; caption navigation only | Revise | Keep the items and shared list; motivate adding them at the fridge without a nonexistent paper-list prop. |
| 17 `kitchen-plan` | Wednesday’s greens come from the garden | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Juma | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; medium view of range | range; caption navigation only | Keep | Keep the recipe/stock/list sequence, existing foods and task-specific AnyList comparison. |
| 18 `kitchen-swap` | Juma takes lunch duty | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Juma | your files, calendar and contacts on your own Core, synced to your devices | The kitchen; close view of counter run | counter run; caption navigation only | Keep | Keep the shared-calendar motivation and human decision; configured calendar/client access is not independently tested. |
| 19 `nursery-rhymes` | Zuri falls asleep mid-rhyme | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Zuri | listen to your audiobooks and podcasts, and pick up where you left off | The bedroom and nursery; medium view of crib | crib; caption navigation only | Keep | Keep the parent-curated rhyme and progress premise. The author note about a validator quota can be editorially restated as infant listening through a parent, without changing member metadata. |
| 20 `garden-beans` | Where should the beans climb? | [HortusFox](https://hub.ci.computer/store/hortusfox) | Juma | track your plants, watering and care history, with photos and a garden journal | Out in the garden; medium view of terrace | terrace; caption navigation only | Keep | Keep the past-notes decision and pergola scene; do not invent an automated garden plan. |
| 21 `garden-read` | Wanjiru reads on the patio | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Wanjiru | read ebooks in your browser, with notes and highlights; your library lives on your Core | Out in the garden; wide view of patio | patio; caption navigation only | Verify | Apply kamau-07: keep the reading break and Kindle mapping, scope the configured library and retain installation/licence verification. |
| 22 `garden-seeds` | Juma posts the seedling swap himself | [Hermes](https://hub.ci.computer/store/ci-hermes) | Juma | an agent that talks to you through the messaging platform you pick | Out in the garden; medium view of shrub | shrub; caption navigation only | Revise | Replace the digital name with his agent or Hermes; retain human reading/posting and the exact chat-service note. |
| 23 `garden-swap` | Which seedlings still need homes? | [Baserow](https://hub.ci.computer/store/baserow) | Juma | build a no-code database for orders, inventory or projects | Out in the garden; medium view of shrub | shrub; caption navigation only | Revise | Apply kamau-08: mark the initial apparent clash as Juma’s uncertainty, then let his list check resolve it. |
| 24 `outro-street` | Zuri’s album and Juma’s journal | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep this recap and its film flag. Align only the separate closing body with its existing Core CTA. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Juma makes room for the Core

`ftue-delivery` · **Keep**

**Current caption:** Wanjiru carries the parcel in from the porch. Juma clears a spot for the Companion Core on the living room console.

| Check | Assessment |
| --- | --- |
| Character | Both parents share the practical setup; Wanjiru carries the parcel and Juma makes space. |
| App | Core delivery/setup, without an app capability claim. |
| Scene | Porch entry leads to the actual living console. |
| Issue | No correction required for named joint participation in first-run. The title naming Juma and Wanjiru member metadata do not make this setup incoherent. |
| Recommendation | Keep the warm two-parent action and setup order. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/01-mobile.jpg>) |

### 02 · Zuri gets the packing paper

`ftue-unbox` · **Keep**

**Current caption:** Juma finds the Companion Core, a power cable, a quick-start guide and a recovery USB drive. He reads the guide aloud while Zuri crumples the paper.

| Check | Assessment |
| --- | --- |
| Character | Juma reads while baby Zuri engages with packing paper; age zero does not establish a more specific developmental age. |
| App | Unboxing contents are authored setup, not an app demo. |
| Scene | Core on the console; the story may narrate unpacking offscreen. |
| Issue | No app/character contradiction. Missing rendered people or loose packaging is not a reason to replace this warm setup. |
| Recommendation | Keep the narrated family moment; do not infer a new baby age or add prop interactions. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Wanjiru plugs in the cable. Juma presses the button, and the Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Wanjiru and Juma cooperate on power/setup. |
| App | The Core setup sequence is coherent after unboxing. |
| Scene | Core close-up and existing wake/ring emphasis suit the action. |
| Issue | No independent app operation is demonstrated. |
| Recommendation | Keep text, people and existing emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** On his phone, Juma joins the Core’s own network, then chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Juma can perform the phone setup regardless of which parent writes software. |
| App | The stated network steps fit the existing setup illustration. |
| Scene | Core and phone-style caption support the explanation; no real network join was tested. |
| Issue | First run is a valid phase heading, not a missing actor badge. |
| Recommendation | Keep Juma’s named action and the current phone rows/controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/04-mobile.jpg>) |

### 05 · Two agents for the family

`ftue-pick` · **Revise**

**Current caption:** Juma picks Hermes in the Companion Hub store. Wanjiru adds Gitea and Home Assistant. They name their agents Rowan and Biscuit.

| Check | Assessment |
| --- | --- |
| Character | Both parents choose tools relevant to their work/home tasks. |
| App | Hermes, Gitea and Home Assistant are existing declared setup choices. |
| Scene | Core/phone setup follows joining the network. |
| Issue | The final sentence assigns personal identities to agents. |
| Recommendation | Remove the naming sentence; retain the parents’ choices, actual product names and installation disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/05-mobile.jpg>) |

### 06 · Juma says hello to Biscuit

`ftue-hello` · **Revise**

**Current caption:** Juma sends Biscuit a first message from the loveseat. His new agent replies from the Core with a question about the garden.

**Agent dialogue (current source):** Hello, Juma. I am Biscuit. Shall we start with seeds?

| Check | Assessment |
| --- | --- |
| Character | Juma’s garden-focused first message fits his existing interest. |
| App | Hermes can receive supplied messages and draft a response; the chosen chat service remains external. |
| Scene | Loveseat and Core are both present; offscreen messaging is narrated. |
| Issue | Title/body/say line retain a digital personal name. |
| Recommendation | Use Juma’s agent or Hermes and a bounded garden prompt without self-naming; retain the chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/06-mobile.jpg>) |

### 07 · Zuri’s first month in pictures

`living-album` · **Keep**

**Current caption:** Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture.

| Check | Assessment |
| --- | --- |
| Character | Juma chooses the album tool and Wanjiru opens their baby’s pictures: a sensible shared-parent moment. |
| App | LibrePhotos date/album browsing fits family photos; Google Photos comparison is confined to the album task. |
| Scene | Actual loveseat/living area fits shared viewing without requiring a TV or rendered people. |
| Issue | No need to turn Juma’s ad into a sole-person action; both parents’ participation is coherent. No library operation is evidenced by the scene. |
| Recommendation | Keep the first-month album and tiny-socks detail; do not add facial-recognition or migration claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/07-mobile.jpg>) |

### 08 · Wanjiru restores a deleted folder

`living-backup` · **Revise**

**Current caption:** Wanjiru deletes the wrong folder. She restores it from the encrypted backup Duplicati made on a disk beside the Core.

| Check | Assessment |
| --- | --- |
| Character | Recovering a mistakenly deleted folder suits Wanjiru’s developer habits without limiting backup use to developers. |
| App | Encrypted restoration is supported; actual source/destination access, backup and key are Verify. |
| Scene | Full frame 08 shows the Core and dish on the console, not a disk beside it. |
| Issue | The literal disk location is unsupported and the package’s state mount is not proof of household backup access. |
| Recommendation | Apply kamau-02: keep the recovery task, remove the visible disk placement and scope a configured local backup. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/08-mobile.jpg>) |

### 09 · One tap before the afternoon walk

`living-out` · **Verify**

**Current caption:** Pram ready, Juma taps one scene. The lamps and the kettle plug go off together. Home Assistant, which needs no cloud account, runs the scene from the Core.

| Check | Assessment |
| --- | --- |
| Character | A one-tap departure routine fits Juma preparing for a walk with Zuri. |
| App | A Home Assistant scene can set configured lamps/plug states; exact devices/local routes are unverified. |
| Scene | Living lamps exist; the kitchen kettle exists, but neither shows a configured smart plug or live state change. |
| Issue | Supported scenario after setup; no evidence these props are controlled or their integrations avoid cloud accounts. |
| Recommendation | Use compatible connected-device wording and a short setup qualification under kamau-03; keep the walk and scene. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/09-mobile.jpg>) |

### 10 · A code change during naptime

`nook-repos` · **Keep**

**Current caption:** While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core.

| Check | Assessment |
| --- | --- |
| Character | A demo update and pull request fit Wanjiru’s software job and introduce the later talk outline/rehearsal. |
| App | Gitea Git hosting and pull requests fit the task; no CI runner or GitHub synchronization is claimed. |
| Scene | Actual rattan armchair in the glass nook supports seated work; no invented desk is needed. |
| Issue | No specific contradiction; an offscreen computer is not a missing mandatory prop demo. |
| Recommendation | Keep this strong opening to the talk thread and the scoped GitHub comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/10-mobile.jpg>) |

### 11 · The nook lamp keeps office hours

`nook-flow` · **Verify**

**Current caption:** At nine each weekday, the lamp beside Wanjiru’s chair comes on. Her n8n workflow on the Core switches it on through Home Assistant.

| Check | Assessment |
| --- | --- |
| Character | A developer configuring her work light is plausible and has a concrete daily purpose. |
| App | n8n can schedule a configured Home Assistant action; authentication, entity and timezone remain Verify. |
| Scene | Full mobile frame 11 clearly shows the lamp beside the chair; it is not live automation evidence. |
| Issue | The task premise is sound after setup, while the separate inherited capability overstates universal data residence. |
| Recommendation | Apply kamau-03 to connected-device setup and kamau-04 to the capability. Keep the actual lamp, both apps and schedule example. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/11-mobile.jpg>) |

### 12 · Wanjiru rewrites Rowan’s outline

`nook-rowan` · **Revise**

**Current caption:** Wanjiru sketches her idea for a meetup talk in Excalidraw. She sends Rowan three points from the sketch, then rewrites the draft outline in her own words.

**Agent dialogue (current source):** Outline done. Cut what you like, then write it your way.

| Check | Assessment |
| --- | --- |
| Character | Wanjiru supplies three points, evaluates the outline and rewrites it; this fits her talk and operational limits. |
| App | Excalidraw sketching plus a separately supplied Hermes prompt is credible; no automatic sketch-reading integration is claimed. |
| Scene | Same nook/chair/lamp continues the talk thread. |
| Issue | Only the agent’s personal identity needs removal; the manual handoff and human rewrite are already good. |
| Recommendation | Use her agent in title/body; keep the supplied points, rewrite, bounded dialogue and exact chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/12-mobile.jpg>) |

### 13 · A shorter opening for the talk

`nook-rehearsal` · **Keep**

**Current caption:** Wanjiru records a practice run. She cuts the long introduction in AudioMass and downloads both versions to compare them on her afternoon walk.

| Check | Assessment |
| --- | --- |
| Character | Recording and shortening a talk opening follows the demo/outline and motivates comparing versions on a walk. |
| App | AudioMass browser editing/export fits a simple introduction trim; it need not reproduce every Audition feature. |
| Scene | Seated nook work remains credible without a recording studio prop. |
| Issue | No specific contradiction or unsupported automation. |
| Recommendation | Keep the simple edit and self-review; retain a task-specific Audition alternative. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/13-mobile.jpg>) |

### 14 · Which paint matches the hall?

`dining-note` · **Keep**

**Current caption:** The hall needs a touch-up. At the trestle table, Wanjiru finds the paint code in an old note synced through Joplin Server on the Core.

| Check | Assessment |
| --- | --- |
| Character | A parent finding an old paint code for a home touch-up is a sensible separate household example. |
| App | The body correctly identifies Joplin Server as the sync backend rather than an in-browser note editor. |
| Scene | The trestle table is visible and resolved by the bake. |
| Issue | No business-licence issue is inferred for this explicitly personal household task; configured clients are assumed, not tested. |
| Recommendation | Keep the old-note retrieval and exact Server naming; do not invent paint scanning or automatic colour matching. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/14-mobile.jpg>) |

### 15 · When was the lily watered?

`dining-plant` · **Revise**

**Current caption:** Juma spots a brown leaf on the peace lily. He checks the last watering date in Memos. Ten days already. He waters it and adds today’s date.

| Check | Assessment |
| --- | --- |
| Character | The garden-minded parent consulting his own care notes fits. |
| App | Memos stores a manual date; it does not determine watering need. |
| Scene | A dining peace lily exists; frame 15 does not establish a brown leaf or dry soil. |
| Issue | The date/brown-leaf-to-watering inference needs a human soil check. |
| Recommendation | Apply kamau-05: consult the note, feel/check the soil, water only if dry, and record the result. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/15-mobile.jpg>) |

### 16 · From fridge to shopping list

`kitchen-list` · **Revise**

**Current caption:** Juma copies rice, cardamom and nappies from the fridge list into KitchenOwl. Wanjiru sees the same list on her phone.

| Check | Assessment |
| --- | --- |
| Character | Juma’s grocery planning and Wanjiru viewing a shared list fit their cooperative household. |
| App | KitchenOwl is a household grocery/list app and supports this manual shared-list task. |
| Scene | The fridge/range/counter exist; full frame 16 shows no physical fridge list. |
| Issue | The specific copied-from-fridge-list source is not visible. |
| Recommendation | Keep the items and shared list; motivate adding them at the fridge without a nonexistent paper-list prop. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/16-mobile.jpg>) |

### 17 · Wednesday’s greens come from the garden

`kitchen-plan` · **Keep**

**Current caption:** Juma checks the sukuma wiki recipe in Grocy against the pantry stock. He adds maize flour to KitchenOwl. The greens are growing outside.

| Check | Assessment |
| --- | --- |
| Character | Juma’s garden produce informs an ordinary meal and grocery decision; no cultural biography is inferred. |
| App | Grocy checks recipe/pantry stock and Juma manually adds flour to declared KitchenOwl. These are sensible separate tools, not implied automatic sync. |
| Scene | Range/counter and outside garden suit cooking/planning; narrated crops need no new interactive vegetable prop. |
| Issue | No app mismatch or evidence of automatic integration. Wednesday is an example, not a required continuation of an afternoon clock. |
| Recommendation | Keep the recipe/stock/list sequence, existing foods and task-specific AnyList comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/17-mobile.jpg>) |

### 18 · Juma takes lunch duty

`kitchen-swap` · **Keep**

**Current caption:** Wanjiru adds a Thursday call to their shared Nextcloud calendar. At the counter, Juma sees it on his phone and takes over lunch.

| Check | Assessment |
| --- | --- |
| Character | Both parents coordinate a work call and lunch; Juma’s role and Wanjiru’s software work fit. |
| App | A shared Nextcloud calendar can support this phone check; no automatic childcare reassignment is claimed. |
| Scene | Actual kitchen counter supports the offscreen phone action. |
| Issue | No first-run/outro attribution issue applies, and this room beat does include Juma acting after Wanjiru’s calendar entry. |
| Recommendation | Keep the shared-calendar motivation and human decision; configured calendar/client access is not independently tested. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/18-mobile.jpg>) |

### 19 · Zuri falls asleep mid-rhyme

`nursery-rhymes` · **Keep**

**Current caption:** Zuri is asleep in her cot before the rhyme ends. Audiobookshelf saves their place in the podcast episode Juma downloaded to the Core.

| Check | Assessment |
| --- | --- |
| Character | Zuri is the infant beneficiary, not the app operator; Juma is explicitly the adult who downloaded the episode. |
| App | Audiobookshelf supports downloaded podcast episodes and per-user listening progress. The text does not claim sleep detection. |
| Scene | Full mobile frame 19 shows the crib. No rendered infant or parent is required. |
| Issue | No concrete contradiction. Do not infer that the app detects sleep or automatically pauses, and do not invent an age-driven app action for Zuri. |
| Recommendation | Keep the parent-curated rhyme and progress premise. The author note about a validator quota can be editorially restated as infant listening through a parent, without changing member metadata. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/19-mobile.jpg>) |

### 20 · Where should the beans climb?

`garden-beans` · **Keep**

**Current caption:** By the pergola, Juma opens last year’s garden journal in HortusFox. He checks his notes on the Core before choosing a spot for the beans.

| Check | Assessment |
| --- | --- |
| Character | Juma consults his own previous garden notes before choosing a bean location, fitting his established gardening. |
| App | HortusFox custom locations, notes/logs and history support a garden journal; no plant diagnosis or site optimization is promised. |
| Scene | Contact sheets show the actual pergola/terrace and planting context. |
| Issue | No indoor-only target-market mismatch; saved records are the scenario, not a demonstrated running app. |
| Recommendation | Keep the past-notes decision and pergola scene; do not invent an automated garden plan. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/20-mobile.jpg>) |

### 21 · Wanjiru reads on the patio

`garden-read` · **Verify**

**Current caption:** At lunch on a patio lounger, Wanjiru reads a programming book from her own library in Koodo Reader. The library is stored on the Core.

| Check | Assessment |
| --- | --- |
| Character | A programming-book break fits Wanjiru’s existing work and is distinct from the talk tasks. |
| App | Koodo reads owned ebooks; Core storage depends on selected Docker data source and applicable installed sync/licence. The package supports that route. |
| Scene | Full mobile frame 21 shows the patio loungers, matching the narrated break. |
| Issue | Default browser storage and optional cloud sync must be distinguished from configured Core storage. |
| Recommendation | Apply kamau-07: keep the reading break and Kindle mapping, scope the configured library and retain installation/licence verification. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/21-mobile.jpg>) |

### 22 · Juma posts the seedling swap himself

`garden-seeds` · **Revise**

**Current caption:** Juma messages Biscuit the seedlings he has spare. Biscuit drafts a post for the neighbourhood swap on the Core’s local model. Juma reads it and posts it himself.

**Agent dialogue (current source):** Here is the swap post. Read it, then post it when you are ready.

| Check | Assessment |
| --- | --- |
| Character | Juma supplies spare seedlings, reviews the draft and posts himself; the task fits his garden and existing agent limits. |
| App | Hermes local drafting is supported by the catalog’s default backend; the chat route still needs its disclosure. No Baserow access or autonomous posting is asserted. |
| Scene | Front shrub/garden location supports talking about a swap; no app demo or rendered seedling exchange is required. |
| Issue | The personal agent name remains in the body; current inputs and approval boundary are sound. |
| Recommendation | Replace the digital name with his agent or Hermes; retain human reading/posting and the exact chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/22-mobile.jpg>) |

### 23 · Which seedlings still need homes?

`garden-swap` · **Revise**

**Current caption:** Two neighbours ask for the last tomato seedling. Juma checks his Baserow list. The first neighbour wanted peppers, so there’s a tomato to spare.

| Check | Assessment |
| --- | --- |
| Character | Juma checking neighbour requests fits the swap he has just drafted and his gardening interest. |
| App | Baserow is a credible simple request/inventory table; no premium feature or outreach automation is needed. |
| Scene | Front garden continues the swap topic; people need not be rendered. |
| Issue | Two stated tomato requests are resolved as though one had been a pepper request all along. |
| Recommendation | Apply kamau-08: mark the initial apparent clash as Juma’s uncertainty, then let his list check resolve it. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/23-mobile.jpg>) |

### 24 · Zuri’s album and Juma’s journal

`outro-street` · **Keep**

**Current caption:** One Companion Core holds Zuri’s first month in pictures and a year of Juma’s garden notes.

| Check | Assessment |
| --- | --- |
| Character | The baby’s album and Juma’s journal provide a warm family recap; Wanjiru’s code remains in the story/closing. |
| App | The recap repeats established photo/journal storage without a new capability. |
| Scene | The aerial street/home view suits a closing overview. |
| Issue | No household-doer rule applies to the outro. Its body is sound; the separate closing invitation has kamau-09. |
| Recommendation | Keep this recap and its film flag. Align only the separate closing body with its existing Core CTA. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/kamau/24-mobile.jpg>) |

## Closing review

**Current closing:** Keep your family photos, code and garden notes on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The household benefit sentence fits. The second sentence sends the reader to a Hub-store action that the only CTA, See Companion Core at https://ci.computer/core, does not provide.

**Recommendation:** Apply kamau-09: invite exploring the Companion Core hardware for this household while preserving the current CTA label/destination. Keep outro-street’s album/journal summary and do not add the engine signoff to source.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Zuri’s first month in pictures

`kamau-scene-01-living-album` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-album | Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture. | LibrePhotos, alternative to Google Photos | — |

**Issue:** The date-based family album is appropriate. Juma chooses the tool and Wanjiru opens their shared photos; this is coherent joint participation.

**Recommendation:** Keep exact task and LibrePhotos/Google Photos chips; no new migration, recognition or savings claim.

### 02 · A code change during naptime

`kamau-scene-02-nook-repos` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-repos | While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core. | Gitea, alternative to GitHub | — |

**Issue:** The seated Gitea demo/PR task fits the developer and visible rattan chair.

**Recommendation:** Keep this bounded GitHub alternative and the talk setup.

### 03 · From fridge to shopping list

`kamau-scene-03-kitchen-list` · 15.00 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-list | Juma copies rice, cardamom and nappies from the fridge list into KitchenOwl. Wanjiru sees the same list on her phone. | KitchenOwl | — |

**Issue:** The actual caption repeats the physical fridge-list reference absent from the inspected kitchen frame.

**Recommendation:** Apply kamau-06 to this part and hook if needed, retaining KitchenOwl, shopping items and shared-list purpose.

### 04 · Where should the beans climb?

`kamau-scene-04-garden-beans` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-beans | By the pergola, Juma opens last year’s garden journal in HortusFox. He checks his notes on the Core before choosing a spot for the beans. | HortusFox | — |

**Issue:** The pergola garden-journal decision fits Juma and HortusFox’s notes/history/custom-location scope.

**Recommendation:** Keep the saved-note check; do not imply planting automation or an independently recorded app session.

### 05 · Wanjiru restores a deleted folder

`kamau-scene-05-living-backup` · 15.00 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-backup | Wanjiru deletes the wrong folder. She restores it from the encrypted backup Duplicati made on a disk beside the Core. | Duplicati, alternative to Backblaze | — |

**Issue:** The part repeats a disk literally beside the Core, which is absent from the close-up; encrypted backup paths/key remain unverified.

**Recommendation:** Apply kamau-02: remove the prop location and scope the configured local backup without implying a successful real restore.

### 06 · One tap before the afternoon walk

`kamau-scene-06-living-out` · 17.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-out | Pram ready, Juma taps one scene. The lamps and the kettle plug go off together. Home Assistant, which needs no cloud account, runs the scene from the Core. | Home Assistant, alternative to Google Home | — |

**Issue:** The scene can control configured entities, but lamp/plug compatibility and the local integration route are unverified. The no-cloud-account phrase needs task scope.

**Recommendation:** Apply kamau-03 while retaining the departure routine and current Home Assistant/Google Home mapping.

### 07 · The nook lamp keeps office hours

`kamau-scene-07-nook-flow` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-flow | At nine each weekday, the lamp beside Wanjiru’s chair comes on. Her n8n workflow on the Core switches it on through Home Assistant. | n8n, alternative to Zapier | — |

**Issue:** The visible lamp is appropriate; n8n-to-Home Assistant action, entity, credentials and schedule still require setup. The source’s broad capability is not part of this narrower narration.

**Recommendation:** Retain the manual configuration premise and both declared apps; apply kamau-03 here and kamau-04 only where that inherited capability is used.

### 08 · Wanjiru rewrites Rowan’s outline

`kamau-scene-08-nook-rowan` · 17.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-rowan | Wanjiru sketches her idea for a meetup talk in Excalidraw. She sends Rowan three points from the sketch, then rewrites the draft outline in her own words. | Excalidraw, alternative to Miro | Messages pass through the chat service you choose. |

**Issue:** The hook/part still use a personal agent identity. The three supplied sketch points and human rewrite are already sound. This exact part DOES include the chat-service note.

**Recommendation:** Apply kamau-01 to the name only; retain manual input, rewrite, existing note/chips and real software attribution.

### 09 · A shorter opening for the talk

`kamau-scene-09-nook-rehearsal` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-rehearsal | Wanjiru records a practice run. She cuts the long introduction in AudioMass and downloads both versions to compare them on her afternoon walk. | AudioMass, alternative to Adobe Audition | — |

**Issue:** AudioMass editing and downloading two rehearsal versions fit the talk thread and a simple Audition alternative.

**Recommendation:** Keep the task and existing hook/chips; no studio or automated feedback claim is needed.

### 10 · Which paint matches the hall?

`kamau-scene-10-dining-note` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-note | The hall needs a touch-up. At the trestle table, Wanjiru finds the paint code in an old note synced through Joplin Server on the Core. | Joplin Server, alternative to Evernote | — |

**Issue:** The paint-code retrieval correctly says the note synced through Joplin Server.

**Recommendation:** Keep the personal household task and Server/Evernote chips; do not turn the backend into a browser editor.

## Character ads

### Wanjiru · kamau-wanjiru

**Current hook:** A code change during naptime

**Current captions:** While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core.

**Keep:** Single-part nook-repos ad matches Wanjiru’s developer role, talk motivation and visible seated nook. No agent identity or broad integration claim appears. Ready is manifest metadata, not rendered-media proof.

**Recommendation:** Keep hook, caption, Gitea/GitHub task comparison, disclosures and See Companion Core CTA. Parent may refresh timing from final source; no independent voiced master is established.

### Juma · kamau-juma

**Current hook:** Zuri’s first month in pictures

**Current captions:** Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture.

**Keep:** Single-part living-album ad gives Juma the software choice and Wanjiru the album-opening action for their baby. That is a loving shared-family example, not a contradiction with his ad attribution.

**Recommendation:** Keep the family album, tiny-socks detail, LibrePhotos/Google Photos comparison, disclosures and Core CTA. Do not force an exclusive actor or add facial-recognition and free-storage promises.

## Short-film selection

**Revise:** The selected eight beats are ftue-delivery, ftue-plug-in, ftue-hello, living-album, nook-repos, kitchen-list, garden-beans and outro-street. They give a coherent setup-to-family/work/garden arc, but ftue-hello retains a digital personal identity in its caption and authored dialogue, and kitchen-list relies on an absent fridge list. The bake/snapshot estimate is 91.64 seconds with voiceSha null; this is a plan, not verified final narration or an existing independent 18-second master.

**Recommendation:** Retain the eight film flags and order. Propagate findings kamau-01 and kamau-06 into later captions/narration and align the closing body with its hardware CTA under kamau-09. Keep setup warmth, installation/chat disclosures where applicable, and the engine signoff. Parent should refresh speech timing from the final copy without changing spatial paths.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Wanjiru carries the parcel in from the porch. Juma clears a spot for the Companion Core on the living room console. |
| ftue-plug-in | Wanjiru plugs in the cable. Juma presses the button, and the Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Juma sends Biscuit a first message from the loveseat. His new agent replies from the Core with a question about the garden. |
| living-album | Juma chose LibrePhotos over Google Photos for the family album on the Core. Wanjiru opens Zuri’s first month. Same tiny socks in every picture. |
| nook-repos | While Zuri naps, Wanjiru settles into the rattan chair and updates her demo for a talk. Gitea keeps the code and pull requests together on the Core. |
| kitchen-list | Juma copies rice, cardamom and nappies from the fridge list into KitchenOwl. Wanjiru sees the same list on her phone. |
| garden-beans | By the pergola, Juma opens last year’s garden journal in HortusFox. He checks his notes on the Core before choosing a spot for the beans. |
| outro-street | One Companion Core holds Zuri’s first month in pictures and a year of Juma’s garden notes. |

## Recommended next update

- Apply kamau-01 across both companion objects, four affected stops and the introductory dialogue; keep all stable IDs and the already bounded operational jobs/limits.
- Correct the literal backup-disk placement and fridge-list reference (kamau-02, kamau-06) in existing copy. Retain the recovery and shared-shopping motivations and all scenes/controls.
- Scope Home Assistant/n8n claims to configured compatible devices and this workflow (kamau-03, kamau-04); retain Verify for installed device routes, authentication and schedule timezone.
- Add Juma’s soil check before watering (kamau-05), scope the configured Koodo library and verify applicable storage/licence (kamau-07), and clarify the mistaken seedling-request clash (kamau-08).
- Align closing invitation with See Companion Core (kamau-09). Preserve the warm joint setup/outro; no household-doer correction is required for those phases.
- After authorized copy edits, parent can regenerate the ten derived cuts, the two ads and film timing from source. Preserve per-part notes/chips, existing product comparisons, disclosure lines and CTA destinations. Do not claim generated plans are existing voiced masters.

## Product evidence

- [Duplicati: restoring files](https://docs.duplicati.com/getting-started/restoring-files): Restoration needs an accessible backup destination and, for encrypted backups, its passphrase. This supports the task in living-backup; it does not establish a configured backup job, accessible source/destination disk, key or successful restore in this installation.

- [Home Assistant: scenes](https://www.home-assistant.io/docs/scene/): Scenes apply chosen states to configured entities, supporting the one-tap lamp/plug premise. Device compatibility, entity setup, the local integration path and n8n credentials/scheduling still require verification; a modelled lamp is not a connected entity.

- [n8n: privacy](https://docs.n8n.io/privacy-and-security/privacy.md): Self-hosted workflow payloads and credentials are not collected as n8n telemetry; telemetry is enabled by default and can be disabled. This distinguishes local workflow execution from a blanket claim that all data stays on the Core. It does not establish the configured destinations of this household’s workflow.

- [Koodo Reader: Docker deployment](https://koodoreader.com/en/document/deploy-docker): The web frontend defaults to browser storage; Docker can provide server storage when enabled and selected as the data source, with suitable credentials/origins. The sibling Hub package enables that server and mounts uploads, so Core storage is supported rather than a product failure. Selection, uploads and persistence remain unverified.

- [Koodo Reader: FAQ](https://koodoreader.com/en/faq): The current FAQ distinguishes optional cloud Koodo Sync and states that web/desktop synchronization stops after a trial without upgrading. Check the installed image’s applicable sync/data-source licence before promising Core-backed library storage as an included free feature; basic ebook reading and a configured Docker data source are distinct.

- [HortusFox: upstream README](https://github.com/danielbrendel/hortusfox-web): Plant management covers custom locations, notes/logs and history, supporting Juma’s saved garden journal and planting decision. It is not limited to indoor decorative plants and does not diagnose a planting site or prove these records exist.

- [RHS: growing peace lilies](https://www.rhs.org.uk/plants/peace-lilies/how-to-grow-peace-lilies): Watering should follow a check that the top compost has dried; brown leaves can also arise from overwatering or dry air. A brown leaf plus ten days since watering is insufficient by itself. This supports adding Juma’s soil check, not a new sensor or app diagnosis.

## Limits

- Read-only production review. Only this audit JSON was written in Batch 04; no family source, bake, house/plan, catalog, package, manifest, Desktop file or screenshot was changed. No builds, captures or real app configuration/operation were run.
- Reviewed all 24 authored stops, full family story/cast/companion jobs and limits, eight chapter headings, three say lines, eight author notes, closing, all ten snapshot variants and both current ads. This legacy source has no additional profile biographies, day-outline field or detail panels to review; their absence is not a defect or authorization to add interactions.
- Inspected both contact sheets at /home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/kamau-desktop.jpg and kamau-mobile.jpg. Also inspected full frames screenshots/kamau/08-desktop.jpg, 09-desktop.jpg, 11-mobile.jpg, 15-desktop.jpg, 16-desktop.jpg, 19-mobile.jpg and 21-mobile.jpg under the same Batch 04 folder. These establish visible console/dish/Core, lamps, dining plant/table, blank fridge/range/counter, crib and patio loungers; they do not depict app operation, moving props or fictional people.
- frames.json has all 24 stop IDs in desktop and mobile, 48 base captures, no More panels and no demo pins. It reports zero target overlap and horizontal overflow for these poses. Inspection and those measurements are UI evidence, not geometry, accessibility, device, app-operation or release certification. Caption navigation changes UI, not external apps or 3D props. No rendered humans are expected.
- The home and generated plan were cross-checked with the bake. Room:office resolves to the glass nook with chair/lamp, not a desk. The nursery resolves to an actual crib; garden-beans resolves to the pergola terrace and garden-read to the patio. Garden crops, existing records, phones and people can be narrated offscreen; their absence as literal human/device renders is not a contradiction. The explicitly located backup disk and physical fridge list are narrower visual mismatches.
- This is a room-led montage of routines, not an asserted continuous day: weekday nine, naptime, an afternoon walk, Wednesday food, a Thursday calendar entry and prior-year garden notes can be separate examples. Do not invent a timetable, extra household interests or a cultural biography to connect them.
- Seven targeted primary sources are listed for disputed restoration, device scenes, data locality, ebook storage/licence, plant journal scope and watering logic. Catalog entries supported the other app-fit judgments; they were not all independently tested. Reading a current sibling package describes a configured possibility, not the installed version or a deployed family session. Catalog Duplicati 2.4.0.0 and sibling package 2.3.0.4 also differ; no version-specific restore feature is certified.
- The Hermes catalog and sibling package support a local-model backend plus a separately configured messaging gateway. The garden draft supplies its own inputs and explicitly leaves posting to Juma. Preserve the chat-service caveats; local inference does not make the chosen messaging channel local or establish zero outbound traffic. No third-party chat credentials, local model or approval enforcement was tested.
- Koodo’s current upstream synchronization/trial boundary is a Verify item for the pinned master image and selected data source, not proof that basic reading is paid or that the bundled server cannot persist books. Duplicati additionally needs accessible source/destination paths, a completed backup and an encryption key; Home Assistant/n8n need compatible device entities and configured routes. These setup questions are not app defects.
- The ten snapshot plans use exact per-part text/note/chips and current end panels, with estimated durations of 15–17.87 seconds. Scene 08 does carry its chat-service note and real software attribution; no missing-disclosure finding was inferred from the older export. A source capability such as nook-flow’s broad locality line is distinguished from the narrower actual part text.
- content/story/ads.json has only kamau-wanjiru and kamau-juma; both ready labels are planning metadata. No baby ad is required. existing-media.json is an empty array, so it supplies no linked independent voiced master for this family. The ten derived plans and the estimated film were reviewed as scripts; no actual video/audio render or speech timing was certified.
- app-media.json lists general QA screenshots for Home Assistant and HortusFox, not this household’s tasks; the disputed Duplicati, Koodo Reader and n8n entries have logos without accepted task screenshots. No media item proves restoration, device control or library persistence here. Shared Hub app $0/Privacy & costs UI is not a finding that hardware, disks, licences, optional sync or every compared service costs nothing.
- Keep means the reviewed editorial premise is sound within the stated scenario; Verify retains a material setup question; Revise identifies a concrete copy issue. Neither automated capture success nor a Keep row certifies configuration or a release.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/kamau-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/kamau-mobile.jpg>)
