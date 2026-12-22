> Historical audit: recommendations were implemented in the [Batch 04 copy update](../family-copy-update-batch-04-2026-12-18/petrov.md). Images below preserve the pre-update state; the current Desktop Batch 04 folder contains the revised copy.

# Petrov · Newcrest House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed the 23-stop family source, operational character records, dialogue/notes/closing, bake, Newcrest house/plan, relevant catalog/media and packages, ten derived cuts, two character ads, eight film selections and supplied desktop/mobile captures. Elena's project work and Nikolai's household care fit their stated roles; one-year-old Mila participates as a supervised child and music listener. Recommendations concern agent identities, one model-location claim, configured calendar/lamp/reminder assumptions, the digital form of old recordings, a stale desk annotation and the closing destination. Reasonable setup, nap and separate family moments are preserved.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Newcrest House |
| Family / source variant | Petrov · petrov |
| Estimated construction comparison | $580,000; approximately 330 m² / 3,556 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A loft desk, a busy kitchen and a nursery, run from one Companion Core. |
| Current family introduction | Elena manages projects from a writing desk in the loft. Nikolai is home with one-year-old Mila, and the days run through the kitchen. One Companion Core sits on a shelf there. |
| Source | [content/families/petrov.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json) |
| Camera lock | [content/families/petrov.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=newcrest&family=petrov) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Elena | 34 / parent | project manager | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Nikolai | 36 / parent | at home with the baby | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Mila | 1 / baby | — | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Elena, 34, has credible project-manager tasks: reviewing a launch schedule and checking a status draft. Nikolai, 36, has purposeful shopping, pantry, cooking, photos and garden tasks alongside caring for Mila.
- Mila crawling after a parent, pressing a button while held, and drumming while Nikolai plays music are plausible family moments. The first-run header is a phase label; no attribution defect follows from an absent member field there.
- Grocy pantry counts and the shared KitchenOwl list have separate stated jobs. Companion Planning time blocks and the Planka task board are also explicitly separate manual steps, without promised synchronization.
- The full-size desk images and house data support the loft work captions. The sofa, daybed, island, downstairs TV, crib, floor lamp, toy box, willow bed and side deck are credible settings; they are not functioning app demonstrations.
- The family recipe and grandmother's recording are authored details, not inferred cultural biography. The story is affectionate without assigning work or care by stereotype.
- Elena cancels the trial on the provider's site; Wallos is not said to cancel it. Own-file Jellyfin/mStream use, typed agent inputs, adult review and existing chat-service disclosures are useful boundaries.

## Findings and recommendations

### petrov-01 · P1 · Companion records; ftue-pick/hello; kitchen-barley; loft-nettle; author notes; cuts 03/06 and film

Two personal agent names and personality arrays remain. Names also appear in setup, greeting dialogue, draft captions and an author note. Generic UI Agent labels do not remove those source identities. Stable legacy route IDs are separate from public personas.

**Recommendation:** Remove companion name/personality fields and replace identity references with 'the agent', retaining Hermes and Companion Memory as products. Preserve functional jobs, voice/runtime/memory/limits, approval/speaker IDs and human checks. Keep named family setup participation and all beat IDs.

**Evidence:** [content/families/petrov.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:28>); [content/families/petrov.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:31>); [content/families/petrov.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:50>); [content/families/petrov.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:53>); [content/families/petrov.json:220](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:220>); [content/families/petrov.json:252](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:252>); [content/families/petrov.json:361](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:361>); [content/families/petrov.json:528](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:528>); [content/families/petrov.json:911](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:911>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1605](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1605>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1693](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1693>)

### petrov-02 · P2 · kitchen-barley model wording; preserve loft-nettle's explicit context boundary

The shopping caption specifically attributes inference to the Core's local model. The package can support local inference and optional external providers; no household setting was verified. Nikolai supplying meals and manually adding the checked draft to KitchenOwl is already clear. Elena's separate five-point/connected-Memory premise need not be recast as automatic employer-file access.

**Recommendation:** Keep the supplied meals, draft, human check and manual list entry; omit or qualify the model-location claim unless the local route is established. Preserve Elena's typed points, explicit chosen Memory connection and manual send. Retain chat-service disclosures and do not imply automatic cross-app access or zero network traffic.

**Evidence:** [content/families/petrov.json:361](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:361>); [content/families/petrov.json:528](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:528>); [content/story/catalog-apps.json:419](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:419>); [../CI-Marketplace/apps/ci-hermes/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15>); [../CI-Marketplace/apps/ci-hermes/config.json:30](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:30>)

### petrov-03 · P2 · living-week; derived cut 10

Nextcloud can support the family calendar, but a Server install alone does not establish Calendar app setup, sharing and phone synchronization. The inspected package describes Calendar as an extension and does not establish these family settings. This is a configuration question, not a product failure.

**Recommendation:** Describe the already shared family calendar and Elena's configured phone client, or briefly qualify those prerequisites. Keep Nikolai entering the event himself, the Saturday story-hour example and the existing iCloud calendar-task comparison.

**Evidence:** [content/families/petrov.json:607](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:607>); [../CI-Marketplace/apps/nextcloud/metadata/description.md:11](</home/liam/devel/ci/CI-Marketplace/apps/nextcloud/metadata/description.md:11>); [../CI-Marketplace/apps/nextcloud/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/nextcloud/docker-compose.json:6>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1811](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1811>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1131](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1131>)

### petrov-04 · P2 · nursery-nap; cut 04; selected film

The cot and floor lamp are supported by the scene. Local dimming still requires a compatible dimmable light and a configured local integration/scene. The package supplies Home Assistant/Matter services but not proof of this lamp's connection; direct USB/Bluetooth/D-Bus access is not enabled by default. The existing 'of its own' account wording is appropriately scoped.

**Recommendation:** Keep Nikolai dimming a lamp as Mila settles. Qualify it as an already configured compatible local light/scene, preserving the distinction between Home Assistant's account and any device service. Do not invent Zigbee hardware or call the configuration unverified state an app defect.

**Evidence:** [content/families/petrov.json:803](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:803>); [content/families/petrov.json:912](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:912>); [content/story/catalog-apps.json:1277](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1277>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:15>); [../CI-Marketplace/apps/home-assistant/metadata/description.md:18](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/metadata/description.md:18>); [content/houses/newcrest.json:1137](</home/liam/devel/ci/CI-Virtual-Home/content/houses/newcrest.json:1137>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1633](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:1633>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1536](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1536>)

### petrov-05 · P2 · nursery-songs recording handoff

The toy box is present, and the body clearly makes Nikolai the music operator and Mila the listener/drummer. 'Songs from old family tapes through mStream' leaves their digital form unstated. mStream streams files; the inspected package maps a music folder, not an analogue tape-capture integration.

**Recommendation:** Say Nikolai plays digitised files from the family recordings already added to mStream's music folder. Keep the grandmother's recorded voice and Mila drumming; preserve her existing attribution as the scene's subject. Add no tape-deck control, automatic digitisation or new family history.

**Evidence:** [content/families/petrov.json:766](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:766>); [content/houses/newcrest.json:1099](</home/liam/devel/ci/CI-Virtual-Home/content/houses/newcrest.json:1099>); [content/families/petrov.bake.json:29](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.bake.json:29>); [../CI-Marketplace/apps/mstream/docker-compose.json:31](</home/liam/devel/ci/CI-Marketplace/apps/mstream/docker-compose.json:31>); [../CI-Marketplace/apps/mstream/metadata/description.md:1](</home/liam/devel/ci/CI-Marketplace/apps/mstream/metadata/description.md:1>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1455](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1455>)

### petrov-06 · P3 · First author note about living-vault; caption itself is correct

Author notes locate living-vault at the main-floor writing desk. The bake resolves it at l3, and full frame 16 shows the same loft desk as the weekly update. The caption already says 'Back at the loft desk', explicitly cueing the return; neither the caption nor scene needs relocation.

**Recommendation:** Correct only the stale annotation to the captured loft location. Retain the existing return wording, beat/chapter IDs, desk anchor and camera. Do not rename rooms or introduce a second device to rationalize the note.

**Evidence:** [content/families/petrov.json:646](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:646>); [content/families/petrov.json:907](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:907>); [content/families/petrov.bake.json:26](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.bake.json:26>); [content/houses/newcrest.json:2421](</home/liam/devel/ci/CI-Virtual-Home/content/houses/newcrest.json:2421>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1212](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1212>)

### petrov-07 · P2 · living-renewals reminder setup

The existing manual cancellation on the provider's site is accurate. The successful reminder presumes that Elena recorded the trial/date and configured a delivery method; the local package explicitly asks users to set notification settings. Those household settings were not verified. No savings amount or automatic cancellation is claimed.

**Recommendation:** Anchor the reminder in a trial she recorded and an enabled reminder channel, or qualify it as the intended configured use. Keep Elena checking the date and cancelling at the provider. Do not imply subscription discovery, universal local notification delivery or savings.

**Evidence:** [content/families/petrov.json:690](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:690>); [content/story/catalog-apps.json:2930](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:2930>); [../CI-Marketplace/apps/wallos/metadata/description.md:33](</home/liam/devel/ci/CI-Marketplace/apps/wallos/metadata/description.md:33>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1293](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/frames.json:1293>)

### petrov-08 · P2 · closing.body and existing CTA

Closing.body invites choosing apps in the Hub store, but its authored button opens the Core hardware page. This is a copy/destination mismatch even without any price or privacy promise.

**Recommendation:** Make the final invitation lead to seeing Companion Core through the existing button. Keep app exploration in existing app links, retain the CTA label/destination and leave the signoff to the engine.

**Evidence:** [content/families/petrov.json:900](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:900>); [content/families/petrov.json:902](</home/liam/devel/ci/CI-Virtual-Home/content/families/petrov.json:902>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Mila follows the parcel | Setup / family context | Nikolai | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Preserve the warm named setup participation; no rendered humans or animation are required. |
| 02 `ftue-unbox` | Elena unwraps the Companion Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the existing task and named parents. |
| 03 `ftue-plug-in` | Mila taps the power button | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the parent-supported participation and Core Wi-Fi sequence. |
| 04 `ftue-join` | Elena joins from her phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the ordered example and named operator. |
| 05 `ftue-pick` | The family picks the first apps | [KitchenOwl](https://hub.ci.computer/store/kitchenowl), [Nextcloud](https://hub.ci.computer/store/nextcloud) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Revise | Remove only the naming/persona wording; preserve Elena and Nikolai choosing the same apps and the internet note. |
| 06 `ftue-hello` | Nettle says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Elena | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use 'the agent' and a generic greeting, retaining human names and the existing owner/speaker IDs. |
| 07 `kitchen-shelf` | A week of playground photos | [Immich](https://hub.ci.computer/store/immich) | Nikolai | back up, search and organise your family photos and videos on your own Core | Nikolai in the kitchen; medium view of core | core; caption navigation only | Keep | Keep the current-photo backup task and startup note; selected albums/account setup are premises, not a demonstrated migration. |
| 08 `kitchen-lemons` | Elena adds lemons from upstairs | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Nikolai | track the pantry, shopping lists, recipes, chores and household habits in one place | Nikolai in the kitchen; medium view of kitchen island | kitchen island; caption navigation only | Keep | Keep the manual list/stock distinction and existing AnyList mapping. Existing with-app support permits naming KitchenOwl without metadata changes. |
| 09 `kitchen-barley` | A shopping list before breakfast | [Hermes](https://hub.ci.computer/store/ci-hermes), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Nikolai | an agent that connects to chat apps, email and more from one self-hosted app | Nikolai in the kitchen; close view of range | range; caption navigation only | Revise | Use the generic agent, keep supplied meals/check/manual entry and retain the chat-service note; scope model-location wording. |
| 10 `kitchen-recipe` | A dumpling recipe worth keeping | [BookStack](https://hub.ci.computer/store/bookstack) | Nikolai | write a wiki or a set of manuals in books, chapters and pages, with search and history | Nikolai in the kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep the manual transcription and Confluence wiki-task mapping; infer no nationality or extra family biography. |
| 11 `loft-plan` | The launch review moves up | [Planka](https://hub.ci.computer/store/planka), [Companion Planning](https://hub.ci.computer/store/ci-planning) | Elena | a real-time Kanban board for a team or a family project | Elena in the loft; medium view of mid century sofa | mid century sofa; caption navigation only | Keep | Keep Elena checking her time and moving tasks herself; do not introduce an integration or single-file storage claim. |
| 12 `loft-paper` | A gas bill for the permit | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Elena | scan and file your paperwork; it reads every page, tags it and makes it searchable | Elena in the loft; wide view of daybed | daybed; caption navigation only | Keep | Keep the retrieved family bill and configured tagging premise; check its date/requirements before any submission claim. Narrow 'reads every page' if reusing capability text. |
| 13 `loft-nettle` | Elena checks the weekly update | [Hermes](https://hub.ci.computer/store/ci-hermes), [Companion Memory](https://hub.ci.computer/store/ci-memory) | Elena | an agent that connects to chat apps, email and more from one self-hosted app | Elena in the loft; close view of writing desk | writing desk; caption navigation only | Revise | Use 'the agent', retaining typed inputs, explicit Memory connection and human send; do not broaden access or privacy claims. |
| 14 `loft-files` | A folder for the boiler warranty | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Elena | your files, calendar and contacts on your own Core, synced to your devices | Elena in the loft; medium view of writing desk | writing desk; caption navigation only | Keep | Keep the manual save and Dropbox file-task comparison. |
| 15 `living-week` | Story hour reaches Elena’s phone | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Nikolai | your files, calendar and contacts on your own Core, synced to your devices | The living room; medium view of chesterfield sofa | chesterfield sofa; caption navigation only | Verify | Briefly establish an already shared calendar and configured phone sync, preserving the iCloud task mapping. |
| 16 `living-vault` | Elena changes the childcare password | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Elena | store every password in a vault you host, working with the Bitwarden apps | The living room; medium view of writing desk | writing desk; caption navigation only | Keep | Keep the action and return cue; correct only the stale annotation. Do not imply the vault changes the external portal itself. |
| 17 `living-renewals` | Elena catches a trial before renewal | [Wallos](https://hub.ci.computer/store/wallos) | Elena | track every subscription you pay for and get a reminder before it renews | The living room; medium view of fireplace | fireplace; caption navigation only | Verify | Scope the reminder to her entered trial and enabled channel; retain manual provider cancellation and no savings figure. |
| 18 `living-film` | Elena chooses the afternoon film | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Elena | stream your own movies, shows and music to every screen in the house | The living room; wide view of tv stand | tv stand; caption navigation only | Keep | Keep owned-file wording and the Plex task comparison; avoid expanding capability copy into every possible screen. |
| 19 `nursery-songs` | Mila drums along to old songs | [mStream](https://hub.ci.computer/store/mstream) | Mila | stream your own music from your Core to a browser or an app | Mila’s nursery; wide view of toy box | toy box; caption navigation only | Revise | Name previously digitised family recordings in the music library and preserve Mila drumming and the recorded grandmother's voice. |
| 20 `nursery-nap` | Nikolai dims the nursery lamp | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Nikolai | control and automate your smart home from one place, locally, without a cloud account | Mila’s nursery; medium view of crib | crib; caption navigation only | Verify | Keep the nap scene and bounded account wording, with a concise configured-light premise. |
| 21 `garden-beds` | Nikolai waters, then writes it down | [Memos](https://hub.ci.computer/store/memos), [HortusFox](https://hub.ci.computer/store/hortusfox) | Nikolai | capture quick notes and journal entries in Markdown | Out in the garden; medium view of bed | bed; caption navigation only | Keep | Keep the manual note/photo sequence and existing Google Keep mapping; do not invent a plant species or integration. |
| 22 `garden-deck` | Elena takes the call outside | [Joplin Server](https://hub.ci.computer/store/joplin) | Elena | take notes and keep to-dos that sync across your devices through your own server | Out in the garden; medium view of deck | deck; caption navigation only | Keep | Keep the task and Evernote mapping; name the Joplin client separately if refining copy. Check applicable Server terms if organisational use is intended, without inferring a business from her job title. |
| 23 `outro-street` | Quiet downstairs at naptime | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the quiet family close and named people; align the final invitation with the Core button. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Mila follows the parcel

`ftue-delivery` · **Keep**

**Current caption:** Nikolai brings a parcel in from the top step. Mila crawls after him as Elena clears the kitchen shelf.

| Check | Assessment |
| --- | --- |
| Character | Nikolai carrying the parcel, Mila crawling after him and Elena clearing a place is plausible family cooperation. |
| App | Arrival, not an app claim. |
| Scene | Frame 01 shows the entry/kitchen route; people and parcel movement are narrated. |
| Issue | No age or attribution contradiction. |
| Recommendation | Preserve the warm named setup participation; no rendered humans or animation are required. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/01-mobile.jpg>) |

### 02 · Elena unwraps the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Elena finds the Companion Core inside, with a power cable, a quick-start guide and a recovery USB drive. Nikolai sets it on the kitchen shelf.

| Check | Assessment |
| --- | --- |
| Character | Elena and Nikolai share unpacking. |
| App | The established Core/cable/guide/recovery-drive inventory fits. |
| Scene | Frame 02 shows the kitchen shelf and Core. |
| Issue | No editorial contradiction; unpacking remains narrated. |
| Recommendation | Keep the existing task and named parents. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/02-mobile.jpg>) |

### 03 · Mila taps the power button

`ftue-plug-in` · **Keep**

**Current caption:** Elena plugs in the Companion Core and lifts Mila up to the shelf. Mila presses the button. The Core opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Elena holds Mila for a supervised button press; Mila does not operate an app. |
| App | Uses the established startup sequence. |
| Scene | Frame 03 shows the shelf Core, not an animated parent/baby interaction. |
| Issue | No need to anonymise this reasonable first-run moment. |
| Recommendation | Keep the parent-supported participation and Core Wi-Fi sequence. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/03-mobile.jpg>) |

### 04 · Elena joins from her phone

`ftue-join` · **Keep**

**Current caption:** On her phone, Elena joins the Core’s own network from the Wi-Fi settings. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Elena handles phone Wi-Fi setup. |
| App | Core network precedes home-network selection. |
| Scene | Frame 04 and phone rows provide setup context. |
| Issue | Illustrated steps do not prove a live network connection. |
| Recommendation | Keep the ordered example and named operator. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/04-mobile.jpg>) |

### 05 · The family picks the first apps

`ftue-pick` · **Revise**

**Current caption:** In the Companion Hub store, Elena picks Hermes, and the family names its agents Nettle and Barley. Nikolai adds KitchenOwl and Nextcloud.

| Check | Assessment |
| --- | --- |
| Character | The parents choose tools for their household tasks. |
| App | Hermes, KitchenOwl and Nextcloud have later purposes. |
| Scene | Frame 05 shows the Core and illustrative Hub list. |
| Issue | The body includes personal agent names. |
| Recommendation | Remove only the naming/persona wording; preserve Elena and Nikolai choosing the same apps and the internet note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/05-mobile.jpg>) |

### 06 · Nettle says hello

`ftue-hello` · **Revise**

**Current caption:** At the kitchen counter, Elena messages the agent she named Nettle. The reply comes from the Core.

**Agent dialogue (current source):** Hello, Elena. I am Nettle. Where shall we begin?

| Check | Assessment |
| --- | --- |
| Character | Elena's first message is appropriate. |
| App | Hermes messaging fits, with the existing channel disclosure. |
| Scene | Frame 06 visibly retains the named title/body beside the kitchen Core. |
| Issue | Agent identity remains in title, body and greeting. |
| Recommendation | Use 'the agent' and a generic greeting, retaining human names and the existing owner/speaker IDs. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/06-mobile.jpg>) |

### 07 · A week of playground photos

`kitchen-shelf` · **Keep**

**Current caption:** Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core.

| Check | Assessment |
| --- | --- |
| Character | Nikolai backing up playground photos fits life with Mila. |
| App | Immich fits selected phone-photo backup. |
| Scene | Frame 07 shows the shelf Core; the phone backup is narrated. |
| Issue | No automatic transfer of the whole Google Photos history or family-wide sharing is promised. |
| Recommendation | Keep the current-photo backup task and startup note; selected albums/account setup are premises, not a demonstrated migration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/07-mobile.jpg>) |

### 08 · Elena adds lemons from upstairs

`kitchen-lemons` · **Keep**

**Current caption:** Elena adds lemons to the KitchenOwl list from the loft. At the island, Nikolai checks his pantry count in Grocy. They still have enough flour.

| Check | Assessment |
| --- | --- |
| Character | Elena adds an item while Nikolai checks stock: both adults have clear roles. |
| App | KitchenOwl lists and Grocy inventory are sensible separate uses. |
| Scene | Frame 08 shows the island; the upstairs contribution is narrated. |
| Issue | No automatic synchronization between the two apps is stated. |
| Recommendation | Keep the manual list/stock distinction and existing AnyList mapping. Existing with-app support permits naming KitchenOwl without metadata changes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/08-mobile.jpg>) |

### 09 · A shopping list before breakfast

`kitchen-barley` · **Revise**

**Current caption:** While Mila’s porridge cools, Nikolai sends Barley the week’s meals. Barley drafts a shopping list using the Core’s local model. Nikolai checks it before adding it to KitchenOwl.

**Agent dialogue (current source):** Here is the list from this week’s meals. Please check it.

| Check | Assessment |
| --- | --- |
| Character | Nikolai supplies meals and checks the draft while breakfast cools. |
| App | Hermes drafting and manual KitchenOwl entry fit; model routing is unknown. |
| Scene | Frame 09 shows the range, not a real generated list. |
| Issue | Personal identity and an unverified local-model assertion remain. |
| Recommendation | Use the generic agent, keep supplied meals/check/manual entry and retain the chat-service note; scope model-location wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/09-mobile.jpg>) |

### 10 · A dumpling recipe worth keeping

`kitchen-recipe` · **Keep**

**Current caption:** Nikolai copies his mother’s dumpling recipe from a stained card into the family cookbook in BookStack. Now Elena can follow it without hunting for the card.

| Check | Assessment |
| --- | --- |
| Character | Nikolai manually preserving his mother's recipe for Elena is warm and specific. |
| App | BookStack books/pages suit a family cookbook. |
| Scene | Frame 10 shows kitchen/fridge context; the stained card is narrated. |
| Issue | The text says he copies it, not that the app reads a physical card. |
| Recommendation | Keep the manual transcription and Confluence wiki-task mapping; infer no nationality or extra family biography. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/10-mobile.jpg>) |

### 11 · The launch review moves up

`loft-plan` · **Keep**

**Current caption:** The launch review is a day earlier. From the loft sofa, Elena checks her time blocks in Companion Planning. She moves the launch tasks on her Planka board.

| Check | Assessment |
| --- | --- |
| Character | A project manager adjusting tasks after an earlier review date is a strong fit. |
| App | Planning time blocks and Planka board moves have distinct jobs. |
| Scene | Frame 11 shows the actual loft sofa. |
| Issue | No automatic cross-app schedule update is claimed. |
| Recommendation | Keep Elena checking her time and moving tasks herself; do not introduce an integration or single-file storage claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/11-mobile.jpg>) |

### 12 · A gas bill for the permit

`loft-paper` · **Keep**

**Current caption:** Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill.

| Check | Assessment |
| --- | --- |
| Character | The parents finding a household utility bill is plausible. |
| App | Paperless-ngx fits searching previously supplied/tagged scans. |
| Scene | Frame 12 shows the loft daybed; no scanner/document search is displayed. |
| Issue | The gas bill is found, so the caption has a payoff. Acceptance for a permit is not established. |
| Recommendation | Keep the retrieved family bill and configured tagging premise; check its date/requirements before any submission claim. Narrow 'reads every page' if reusing capability text. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/12-mobile.jpg>) |

### 13 · Elena checks the weekly update

`loft-nettle` · **Revise**

**Current caption:** Elena types five points at her loft desk. With Companion Memory connected, Nettle drafts the weekly update. Elena reads it and sends it herself.

| Check | Assessment |
| --- | --- |
| Character | Elena supplies five points and reviews/sends her own weekly status note. |
| App | Explicit connected Memory is a valid chosen-context premise; no automatic employer-file import is stated. |
| Scene | Full frame 13 confirms the loft writing desk; typing/output remain narrated. |
| Issue | Named agent identity remains. |
| Recommendation | Use 'the agent', retaining typed inputs, explicit Memory connection and human send; do not broaden access or privacy claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/13-mobile.jpg>) |

### 14 · A folder for the boiler warranty

`loft-files` · **Keep**

**Current caption:** After the engineer leaves, Elena saves the new warranty in Nextcloud on the Core. Now she knows where to look if the boiler breaks.

| Check | Assessment |
| --- | --- |
| Character | Elena filing a new household warranty is practical. |
| App | Nextcloud files suit storing and finding the document. |
| Scene | Frame 14 shows the loft desk. |
| Issue | No automatic warranty retrieval, validity decision or backup is promised. |
| Recommendation | Keep the manual save and Dropbox file-task comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/14-mobile.jpg>) |

### 15 · Story hour reaches Elena’s phone

`living-week` · **Verify**

**Current caption:** Beside Mila on the sofa, Nikolai puts Saturday’s story hour into the family calendar. Nextcloud serves it from the Core, so Elena’s phone shows it too.

| Check | Assessment |
| --- | --- |
| Character | Nikolai sharing a child-friendly story-hour plan with Elena fits the family. |
| App | Nextcloud Calendar supports this with app/sharing/client setup. |
| Scene | Frame 15 shows the main-floor sofa; Mila and the phones are narrated. |
| Issue | Phone synchronization and sharing settings remain unverified. |
| Recommendation | Briefly establish an already shared calendar and configured phone sync, preserving the iCloud task mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/15-mobile.jpg>) |

### 16 · Elena changes the childcare password

`living-vault` · **Keep**

**Current caption:** Back at the loft desk, Elena changes a weak password on the childcare portal. She saves the new one in the family’s VaultWarden vault on the Core.

| Check | Assessment |
| --- | --- |
| Character | Elena changing a childcare-portal password and saving it is appropriate. |
| App | VaultWarden stores the credential; the portal password change is a separate human action. |
| Scene | Full frame 16 and bake place the view at the loft desk, matching 'Back at the loft desk'. |
| Issue | The caption works; author notes wrongly locate this stop on the main floor. |
| Recommendation | Keep the action and return cue; correct only the stale annotation. Do not imply the vault changes the external portal itself. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/16-mobile.jpg>) |

### 17 · Elena catches a trial before renewal

`living-renewals` · **Verify**

**Current caption:** A streaming trial is about to renew, and Wallos on the Core has already reminded Elena. By the fireplace, Elena cancels the trial on the provider’s site.

| Check | Assessment |
| --- | --- |
| Character | Elena deciding whether to keep a trial is plausible household administration. |
| App | Wallos fits reminders for recorded subscriptions; cancellation stays with Elena/provider. |
| Scene | Frame 17 shows the fireplace/living room, not a notification or cancellation screen. |
| Issue | Recorded trial/date and reminder delivery are unverified. |
| Recommendation | Scope the reminder to her entered trial and enabled channel; retain manual provider cancellation and no savings figure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/17-mobile.jpg>) |

### 18 · Elena chooses the afternoon film

`living-film` · **Keep**

**Current caption:** On her afternoon off, Elena picks the film in the family room downstairs. Jellyfin plays it from the family’s own collection on the Core to the TV.

| Check | Assessment |
| --- | --- |
| Character | Elena has leisure as well as work and care tasks. |
| App | Jellyfin fits streaming the family's own video files to a compatible client. |
| Scene | Frame 18 shows the garden-level family-room TV as stated. |
| Issue | No subscription catalog access or performance claim is made; the screen does not prove playback. |
| Recommendation | Keep owned-file wording and the Plex task comparison; avoid expanding capability copy into every possible screen. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/18-mobile.jpg>) |

### 19 · Mila drums along to old songs

`nursery-songs` · **Revise**

**Current caption:** Nikolai plays songs from old family tapes through mStream on the Core. Elena’s grandmother sings. Mila drums along on the toy box.

| Check | Assessment |
| --- | --- |
| Character | Mila is the listener/drummer; Nikolai is explicitly the music operator. |
| App | mStream fits existing music files, with their digital form needing clarity. |
| Scene | Full frame 19 shows the actual toy box. |
| Issue | Old tapes are referenced without the digital-file handoff; this is not a baby-operates-software finding. |
| Recommendation | Name previously digitised family recordings in the music library and preserve Mila drumming and the recorded grandmother's voice. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/19-mobile.jpg>) |

### 20 · Nikolai dims the nursery lamp

`nursery-nap` · **Verify**

**Current caption:** As Mila settles in her cot, Nikolai taps once to dim the lamp. Home Assistant handles the scene locally without a cloud account of its own.

| Check | Assessment |
| --- | --- |
| Character | Nikolai dimming a light as Mila settles is a sensible care routine. |
| App | Home Assistant can control a configured compatible dimmable light. |
| Scene | Full frame 20 shows the crib and floor lamp; no live dimming is demonstrated. |
| Issue | The local light integration/scene is unverified, not a product defect. |
| Recommendation | Keep the nap scene and bounded account wording, with a concise configured-light premise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/20-mobile.jpg>) |

### 21 · Nikolai waters, then writes it down

`garden-beds` · **Keep**

**Current caption:** Under the willow, Nikolai finds new leaves on Tuesday morning. He writes a note in Memos, then adds a photo to his HortusFox journal after watering.

| Check | Assessment |
| --- | --- |
| Character | Nikolai's observation, watering and record keeping are coherent household interests. |
| App | Memos quick notes and HortusFox plant/photo history are distinct manual records. |
| Scene | Frame 21 shows the willow/garden-bed setting. |
| Issue | No automatic transfer, plant identification or watering sensor is claimed. |
| Recommendation | Keep the manual note/photo sequence and existing Google Keep mapping; do not invent a plant species or integration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/21-mobile.jpg>) |

### 22 · Elena takes the call outside

`garden-deck` · **Keep**

**Current caption:** On the side deck, Elena takes notes during a committee call. Joplin Server syncs them to her laptop so she can pick up the work upstairs.

| Check | Assessment |
| --- | --- |
| Character | Elena taking a committee call and continuing her notes is plausible; the committee's type is unspecified. |
| App | Joplin Server supports synchronization between separate Joplin clients. |
| Scene | Full frame 22 shows the side deck; note-taking devices are narrated. |
| Issue | No server failure is evidenced. The caption could identify the separate client more clearly. |
| Recommendation | Keep the task and Evernote mapping; name the Joplin client separately if refining copy. Check applicable Server terms if organisational use is intended, without inferring a business from her job title. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/22-mobile.jpg>) |

### 23 · Quiet downstairs at naptime

`outro-street` · **Keep**

**Current caption:** Mila’s asleep downstairs. On the kitchen shelf, the Companion Core holds her playground pictures and the gas bill Elena found upstairs.

| Check | Assessment |
| --- | --- |
| Character | Mila asleep, saved playground moments and a found household bill give a coherent family payoff. |
| App | No new app operation is introduced. |
| Scene | Frame 23 shows the exterior; the nursery really is downstairs. |
| Issue | No first-run/outro attribution problem. The separate closing-body destination needs revision. |
| Recommendation | Keep the quiet family close and named people; align the final invitation with the Core button. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/23-mobile.jpg>) |

## Closing review

**Current closing:** Your lists, photos and paperwork can sit on a Companion Core at home. Pick your first apps in the Companion Hub store.

**Revise:** The street caption works, but closing.body sends readers to the Hub store while its actual button opens Companion Core.

**Recommendation:** Lead to the existing See Companion Core button with the family benefit, retaining the label/destination and engine-added signoff. Keep app exploration in existing links.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A week of playground photos

`petrov-scene-01-kitchen-shelf` · 15.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-shelf | Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core. | Immich, alternative to Google Photos | Immich’s first start takes a while. |

**Issue:** The parent/photo-backup task fits, and the startup note is present in the exact part.

**Recommendation:** Keep Immich/Google Photos task scope, startup note, Core end and scripted disclosures; promise no automatic archive migration or sharing.

### 02 · A gas bill for the permit

`petrov-scene-02-loft-paper` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loft-paper | Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill. | Paperless-ngx, alternative to Google Drive | — |

**Issue:** The saved gas-bill search has a concrete actor, purpose and found-document payoff.

**Recommendation:** Keep the daybed/Paperless archive example and download end; make no eligibility or scanner-integration promise.

### 03 · Elena checks the weekly update

`petrov-scene-03-loft-nettle` · 16.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loft-nettle | Elena types five points at her loft desk. With Companion Memory connected, Nettle drafts the weekly update. Elena reads it and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The part retains a personal agent name; its chat-service note and chosen Memory context are present.

**Recommendation:** Use the generic agent, preserve typed points/review/send and actual product names. Keep the existing Core end and attribution.

### 04 · Nikolai dims the nursery lamp

`petrov-scene-04-nursery-nap` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nursery-nap | As Mila settles in her cot, Nikolai taps once to dim the lamp. Home Assistant handles the scene locally without a cloud account of its own. | Home Assistant, alternative to Google Home | — |

**Issue:** The nap routine fits; the local light connection is a configured possibility, not established by the crib/lamp image.

**Recommendation:** Retain the scene and Google Home mapping while briefly qualifying compatible local light setup. Keep the download end and no energy-saving claim.

### 05 · Elena adds lemons from upstairs

`petrov-scene-05-kitchen-lemons` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-lemons | Elena adds lemons to the KitchenOwl list from the loft. At the island, Nikolai checks his pantry count in Grocy. They still have enough flour. | Grocy, alternative to AnyList | — |

**Issue:** Two parents use two tools for distinct list and pantry jobs; no automatic sync is stated.

**Recommendation:** Keep KitchenOwl/Grocy's manual roles, existing AnyList mapping and Core end. Preserve with-app metadata without unrelated comparisons.

### 06 · A shopping list before breakfast

`petrov-scene-06-kitchen-barley` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-barley | While Mila’s porridge cools, Nikolai sends Barley the week’s meals. Barley drafts a shopping list using the Core’s local model. Nikolai checks it before adding it to KitchenOwl. | Hermes | Messages pass through the chat service you choose. |

**Issue:** Named agent and specific local-model wording remain; the exact part preserves the channel disclosure.

**Recommendation:** Use 'the agent', scope inference location and retain meals/check/manual KitchenOwl entry, existing note, download end and product attribution.

### 07 · A dumpling recipe worth keeping

`petrov-scene-07-kitchen-recipe` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-recipe | Nikolai copies his mother’s dumpling recipe from a stained card into the family cookbook in BookStack. Now Elena can follow it without hunting for the card. | BookStack, alternative to Confluence | — |

**Issue:** Manual recipe transcription and later family use fit BookStack and Nikolai.

**Recommendation:** Keep the recorded family detail and Confluence wiki-task mapping, Core end and scripted disclosure; add no automatic card-reading capability.

### 08 · The launch review moves up

`petrov-scene-08-loft-plan` · 17.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loft-plan | The launch review is a day earlier. From the loft sofa, Elena checks her time blocks in Companion Planning. She moves the launch tasks on her Planka board. | Planka, alternative to Trello | — |

**Issue:** The earlier review motivates Elena checking time blocks and manually moving board tasks.

**Recommendation:** Keep both declared apps, Trello task scope, download end and no automatic Planning/Planka synchronization claim.

### 09 · A folder for the boiler warranty

`petrov-scene-09-loft-files` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| loft-files | After the engineer leaves, Elena saves the new warranty in Nextcloud on the Core. Now she knows where to look if the boiler breaks. | Nextcloud, alternative to Dropbox | — |

**Issue:** The warranty-save example is specific and appropriate; there is no automatic coverage judgment.

**Recommendation:** Keep Nextcloud/Dropbox file-task comparison, Core end and manual save; do not reframe this as a backup or guarantee.

### 10 · Story hour reaches Elena’s phone

`petrov-scene-10-living-week` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-week | Beside Mila on the sofa, Nikolai puts Saturday’s story hour into the family calendar. Nextcloud serves it from the Core, so Elena’s phone shows it too. | Nextcloud, alternative to iCloud | — |

**Issue:** The family-calendar task fits but presumes sharing and phone sync setup.

**Recommendation:** Briefly establish the configured shared calendar/client, preserving Nextcloud/iCloud task scope, download end and scripted disclosure.

## Character ads

### Elena · petrov-elena

**Current hook:** A gas bill for the permit

**Current captions:** Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill.

**Keep:** The household utility-bill search fits Elena and gives the titled payoff. The daybed is contextual rather than a Paperless screen.

**Recommendation:** Keep the prior-scan/search result, existing archive-task chips and See Companion Core CTA; do not certify permit acceptance or a live app operation.

### Nikolai · petrov-nikolai

**Current hook:** A week of playground photos

**Current captions:** Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core.

**Keep:** Playground photos fit Nikolai's care routine; his phone backup does not itself demonstrate migration or family-sharing settings.

**Recommendation:** Keep the current-photo backup and source startup note with existing chips, disclosures and Core CTA. Do not infer missing renderer notes from abbreviated ad metadata.

## Short-film selection

**Revise:** The 97.283-second plan selects eight beats: delivery, plug-in, hello, photos, gas bill, weekly update, nursery nap and exterior close. It includes both parents and Mila in suitable roles. The greeting/update retain personal agent identities; the nap's local light connection is unverified. Setup and naptime are reasonable scenes, not attribution or app-defect findings.

**Recommendation:** Preserve all eight selections and the warm setup/nap/close. Apply generic-agent and configured-light wording, align the final Core invitation, and retain per-part notes/chips and existing disclosures. Parent-owned regeneration and later audiovisual review are separate from this script audit.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Nikolai brings a parcel in from the top step. Mila crawls after him as Elena clears the kitchen shelf. |
| ftue-plug-in | Elena plugs in the Companion Core and lifts Mila up to the shelf. Mila presses the button. The Core opens its own Wi-Fi network. |
| ftue-hello | At the kitchen counter, Elena messages the agent she named Nettle. The reply comes from the Core. |
| kitchen-shelf | Nikolai switched from Google Photos to Immich. Back in the kitchen, his phone backs up the playground pictures to their Core. |
| loft-paper | Nikolai calls upstairs for a utility bill. From the daybed, Elena searches the scans Paperless-ngx tagged on the Core and finds last winter’s gas bill. |
| loft-nettle | Elena types five points at her loft desk. With Companion Memory connected, Nettle drafts the weekly update. Elena reads it and sends it herself. |
| nursery-nap | As Mila settles in her cot, Nikolai taps once to dim the lamp. Home Assistant handles the scene locally without a cloud account of its own. |
| outro-street | Mila’s asleep downstairs. On the kitchen shelf, the Companion Core holds her playground pictures and the gas bill Elena found upstairs. |

## Recommended next update

- Remove both personal agent identity/personality records and prose references, including the hidden author note. Preserve operational settings, stable IDs, actual software names and warm named family setup.
- Scope the shopping draft's local-model assertion; retain supplied meals, human review/manual list entry, Elena's typed points and explicit chosen Memory context.
- Qualify shared-calendar phone sync, local nursery-light control and Wallos reminders as configured uses. Do not call untested household configuration a product failure.
- Clarify that the old family recordings are already digitised music files, keeping Nikolai as operator and Mila as the scene's subject.
- Correct the stale living-vault annotation; its loft caption and captured desk already agree. Leave scene paths and furniture unchanged.
- Align closing.body with the existing Core button. Keep sound photo, recipe, warranty, planning, film and garden examples scoped to their actual tasks.
- Parent can later regenerate the ten cuts, two ads, film plan and timing from approved copy. No new independent master or operating-app demonstration is established by those plans.

## Product evidence

- [Hermes provider/model selection](https://raw.githubusercontent.com/NousResearch/hermes-agent/main/README.md): Provider/model selection is configurable. Combined with the CI package's local/backend and optional provider wiring, this supports possibilities, not proof of Nikolai's selected local model.

- [Nextcloud Calendar sharing](https://docs.nextcloud.com/server/latest/user_manual/en/groupware/calendar.html): Calendar is an app with configured sharing and client synchronization. Does not establish this household's Calendar app, permissions or Elena's phone setup.

- [Home Assistant light integration](https://www.home-assistant.io/integrations/light/): Light control depends on a hardware integration, with attributes such as brightness depending on the device. A rendered floor lamp is not proof of a compatible dimmable light or a local control path.

- [Wallos reminders](https://github.com/ellite/Wallos): Subscription tracking and configurable notification methods are supported. Does not prove a recorded trial, reminder delivery, provider cancellation or savings.

- [mStream music files](https://github.com/IrosTheBeggar/mStream): The server uses a supplied music directory and browser/app playback. Does not digitise an analogue cassette or establish that these family recordings were imported.

- [HortusFox plant records](https://github.com/danielbrendel/hortusfox-web): Plant photos, notes, logs, locations and care tracking support the gardening vignette. Does not demonstrate a Memos integration, watering sensor or successful photo upload.

- [Joplin Server clients and usage](https://raw.githubusercontent.com/laurent22/joplin/dev/packages/server/README.md): Server synchronizes separate Joplin clients and distinguishes business/organisation licensing. Does not prove client setup or determine the unspecified committee call's licensing context.

## Limits

- Only this assigned Batch 04 Petrov audit JSON was written during phase two. Production Petrov source, bake, house/plan, apps, scenes, controls, shared code, captures and generated material were not edited. Moreau copy/resolutions were frozen before this audit; parent owns later integration/refinements.
- Read the authored source and bake, Newcrest house/plan, relevant catalog/app-media, and targeted sibling packages. This older family has no individual profile bios, family day outline or per-beat detail panels; the full story, jobs/limits, ages/roles, dialogue, chapter sequence and all author notes were reviewed.
- Inspected both complete 23-stop sheets: /home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/petrov-desktop.jpg and petrov-mobile.jpg.
- Inspected full frames under /home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/petrov/: 13-desktop.jpg, 16-desktop.jpg, 19-mobile.jpg, 20-desktop.jpg and 22-mobile.jpg. These directly support the loft-desk annotation finding, toy-box context and cot/lamp setting.
- Read frames.json: all 46 base desktop/mobile views are shown, with no recorded horizontal overflow or target overlap, no demo pins and no More panels. This supports those captured 1280x720/390x844 layouts, not every pose, hidden mesh, transition, real app or release. Editorial Keep does not certify geometry or operation.
- No rendered humans are required. Phones, typing, family members and app tasks may be narrated offscreen. The captured toy box, lamp, desk and TV do not demonstrate playback, dimming, messages, document retrieval, backup or synchronization.
- First-run and outro are excluded from household-doer rules. Named family cooperation and Mila's supported button press are kept; no object-led/anonymised setup rewrite is recommended.
- Used the corrected script-snapshot with exact per-part notes/chips. Immich's startup note and the agent chat-service notes are present. With-app software is declared in source and visible in relevant tour cards; abbreviated ad fields are not evidence of missing renderer qualifications.
- All ten derived plans and both current character ads were reviewed. Cuts run about 15.07–17.87 seconds, not independent voiced 18-second UnCloud masters. The eight-part film plan is 97.283 seconds; bake durations are estimated and voiceSha is null. No audio/video master was watched, rendered or approved.
- Batch 04 existing-media.json was an empty array at review time. This records the supplied local-media inventory, not a global search for media elsewhere.
- Seven targeted primary sources and relevant package settings support feature classes and configuration boundaries. No live apps, accounts, lamps, notification channels, provider selections or phone clients were tested. Local package files and dated catalog metadata are not proof of the household's installed version.
- Home Assistant's compatible local light/integration, Nextcloud Calendar/sharing/client setup and Wallos reminder configuration remain Verify. Joplin uses separate clients; the committee's type and applicable Server terms are unspecified, so no business entitlement or licence violation was inferred from Elena's profession.
- Accepted catalog media include sample Memory/Planning views, an Immich welcome page, a Home Assistant welcome page and a HortusFox dashboard; these are not this family's sessions. Other relevant app shots are absent/rejected. There are no dedicated app/prop demonstrations in these homes.
- Existing app/service mappings only were considered. No total-free promise, savings figure, cloud-free optional-service claim, employer-file access, inferred nationality/cuisine or additional family history is recommended. The recipe and grandmother recording are already authored facts.
- The scenes are separate family moments: breakfast, playground photos, work, an afternoon off, a future Saturday event and naptime need not occur in one uninterrupted day. Mila's badge at nursery-songs identifies the subject, while the body names Nikolai as the music operator.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/petrov-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/petrov-mobile.jpg>)
