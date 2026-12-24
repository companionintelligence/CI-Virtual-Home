> Historical audit: see the [Batch 05 copy update](../family-copy-update-batch-05-2026-12-18/dekker.md). Images below preserve the pre-update state; the current Desktop Batch 05 folder contains revised copy.

# Dekker · Blue Dormer Cottage · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed the complete 23-stop authored tour, cast/jobs/limits, dialogue, capabilities, author notes and closing; all ten current derived scene scripts, three character ads and the eight-part film selection. Willem's paperwork, Greet's cooking/gardening and Joris's listening, translation and bee project fit the declared family. Main changes are agent identity removal, a room-label correction, source-note reconciliation and the Core closing invitation. Contact/calendar sync, phone reminders and browser access need bounded setup verification, not app-failure claims. Both contact sheets and selected full frames support the principal furniture and props.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Blue Dormer Cottage |
| Family / source variant | Dekker · dekker |
| Estimated construction comparison | $260,000; approximately 149 m² / 1,602 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two grandparents, a grandson and one Companion Core on a living-room shelf. |
| Current family introduction | Willem, a retired accountant, keeps the household paperwork at the dining table, and Greet cooks and tends the garden. Their grandson Joris, ten, studies in the guest room. One Companion Core stands on the shelf in the living room. |
| Source | [content/families/dekker.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json) |
| Camera lock | [content/families/dekker.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=onestory&family=dekker) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Willem | 71 / grandparent | retired accountant | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Greet | 69 / grandparent | cooks, keeps the garden | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Joris | 10 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The family shares setup and household tasks warmly. Joris can help with the parcel and cable; generic First run/outro headings do not create an attribution error.
- Willem supplies connected letters and checks the answer; he also reads and sends the pool-service draft himself. Greet reviews the seed basket and pays herself.
- Nextcloud contacts and Baikal calendar are sensible separate examples. KitchenOwl planning/Grocy stock checks and Memos-to-HortusFox copying are also explicit separate tasks, not unsupported automatic integrations.
- The choir recording, Greet-chosen audiobook, typed honey label and simple Markdown bee notes fit the stated interests and ages without assuming a cultural biography or a child's agent persona.
- Captured sofa/loveseat, guest bed, breakfast bar, range, fridge, dining table, deck planter area and pool support the ordinary household story. Offscreen people, phones, receipts and food need no additional prop demos.
- Existing comparisons concern the actual photo, address-book, music, audiobook, notes, pantry, workflow, calendar, document, password and budgeting tasks. No savings figure, bank transfer or blanket no-egress promise is made.

## Findings and recommendations

### dekker-01 · P1 · Companion records; ftue-hello; dining-service; garden-seeds/pool; hidden notes; cut 04 and film

Two personal agent names and personality arrays remain, including self-naming greeting dialogue, four caption bodies and author notes. Generic rendered Agent labels do not remove those source identities.

**Recommendation:** Remove companion name/personality keys and all identity references in prose. Use 'the agent', retaining actual Hermes, OpenClaw and Companion Memory product names where permitted. Preserve runtime/voice/memory, bounded jobs/limits, human approvals, speaker/member IDs and stable beat IDs. Keep the named family setup.

**Evidence:** [content/families/dekker.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:28>); [content/families/dekker.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:31>); [content/families/dekker.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:50>); [content/families/dekker.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:53>); [content/families/dekker.json:236](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:236>); [content/families/dekker.json:681](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:681>); [content/families/dekker.json:761](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:761>); [content/families/dekker.json:804](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:804>); [content/families/dekker.json:867](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:867>); [content/families/dekker.json:868](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:868>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:314](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:314>)

### dekker-02 · P2 · living-contacts; kitchen-diary; derived cut 05

The shared address book and school calendar are valid uses, but installation alone does not establish Contacts enablement/sharing, the Baikal calendar or compatible clients on both phones. The current captions leave those prerequisites implicit. These are setup questions, not contradictions between two different apps.

**Recommendation:** Briefly establish an already shared Nextcloud address book and configured contact clients. Describe the assembly entry through a calendar client connected to their Baikal calendar. Put unavoidable configuration in a concise note; keep the two distinct tasks and existing iCloud/Google Calendar mappings.

**Evidence:** [content/families/dekker.json:324](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:324>); [content/families/dekker.json:578](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:578>); [../CI-Marketplace/apps/nextcloud/metadata/description.md:11](</home/liam/devel/ci/CI-Marketplace/apps/nextcloud/metadata/description.md:11>); [../CI-Marketplace/apps/nextcloud/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/nextcloud/docker-compose.json:6>); [../CI-Marketplace/apps/baikal/metadata/description.md:8](</home/liam/devel/ci/CI-Marketplace/apps/baikal/metadata/description.md:8>); [../CI-Marketplace/apps/baikal/metadata/description.md:12](</home/liam/devel/ci/CI-Marketplace/apps/baikal/metadata/description.md:12>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:342](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:342>)

### dekker-03 · P2 · kitchen-loaf; author timer note; derived cut 10

Willem's authored workflow is a sensible timer example; nothing claims an oven sensor. Timely delivery to Greet's unspecified phone still requires a configured trigger, ntfy topic/subscription and client notification path. The package's iOS relay is blank by default, so a universal instant/local phone-delivery claim would be unsupported.

**Recommendation:** Keep Greet gardening while bread bakes and Willem's configured reminder. Make the timer trigger clear and, if needed, add a short note about the connected phone's notification settings. Verify the actual delivery path separately; do not invent a phone OS, oven integration or no-cloud push guarantee.

**Evidence:** [content/families/dekker.json:543](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:543>); [content/families/dekker.json:870](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:870>); [../CI-Marketplace/apps/n8n/docker-compose.json:5](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:5>); [../CI-Marketplace/apps/ntfy/config.json:42](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/config.json:42>); [../CI-Marketplace/apps/ntfy/config.json:45](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/config.json:45>); [../CI-Marketplace/apps/ntfy/docker-compose.json:39](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/docker-compose.json:39>); [../CI-Marketplace/apps/ntfy/metadata/description.md:6](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/metadata/description.md:6>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:492](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:492>)

### dekker-04 · P3 · Joris chapter title; joris-bees pose; author location/legacy-copy notes

The chapter labels all three school/listening stops 'Joris in the guest room'. The audiobook/honey views use the guest room, but the bee-project bake and full frame 12 face the primary bedroom's sleigh bed. The bee caption itself does not claim a guest-room location. Notes also wrongly put Audiobookshelf on a couch and claim obsolete rented-storage/photo-cloud lines are used.

**Recommendation:** Use a location-neutral chapter title such as 'Joris's stories and schoolwork', preserving the existing shots and factual caption. Correct the audiobook annotation to the guest bed, acknowledge the bee shot's actual setting where needed, and remove stale claims about absent pricing lines. Do not add a desk, tablet, new household fact or relocated scene.

**Evidence:** [content/families/dekker.json:89](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:89>); [content/families/dekker.json:436](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:436>); [content/families/dekker.json:865](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:865>); [content/families/dekker.json:870](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:870>); [content/families/dekker.bake.json:20](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.bake.json:20>); [content/families/dekker.bake.json:22](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.bake.json:22>); [content/houses/onestory.json:1617](</home/liam/devel/ci/CI-Virtual-Home/content/houses/onestory.json:1617>); [content/houses/onestory.json:1811](</home/liam/devel/ci/CI-Virtual-Home/content/houses/onestory.json:1811>); [content/houses/onestory.plan.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/houses/onestory.plan.json:1>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/frames.json:888](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/frames.json:888>)

### dekker-05 · P2 · living-album source note; author notes; cut 01, Greet ad and selected film

An author note says the Immich beat carries the slow-first-start disclosure, but living-album has no popup.note. The current cut also explicitly has note:null, and the full desktop card shows no such note. This is a source omission, not a renderer losing an existing qualification. Greet's already moved album is otherwise a sound premise.

**Recommendation:** Add the concise catalog startup note to the authored Immich card and reconcile the author annotation. Preserve the already imported album and Google Photos photo-task comparison; do not imply automatic migration of every album/history item. Parent can regenerate the inherited cut/ad/film metadata from source.

**Evidence:** [content/families/dekker.json:290](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:290>); [content/families/dekker.json:869](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:869>); [content/story/catalog-apps.json:1001](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1001>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:224](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:224>); [content/story/ads.json:2162](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2162>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/frames.json:483](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/frames.json:483>)

### dekker-06 · P2 · garden-seeds browser/list handoff and Greet's operational job/limits

The browser can prepare a basket, and Greet already checks and pays. Reading her private Jotty list in the agent's isolated browser presumes she supplied access or the choices; this household access/session and shop behavior were not verified. The package's browser capability is not evidence of an automatic Jotty integration.

**Recommendation:** After removing the personal agent name, make Greet opening/providing the Jotty list or supplying its seed choices explicit. Keep basket preparation in the browser and Greet's review/payment. Scope the operational job/limits to that errand and retain the website-internet note; no new API integration, account access or automatic checkout.

**Evidence:** [content/families/dekker.json:52](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:52>); [content/families/dekker.json:61](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:61>); [content/families/dekker.json:761](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:761>); [content/families/dekker.json:868](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:868>); [../CI-Marketplace/apps/ci-openclaw/metadata/description.md:16](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/metadata/description.md:16>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:6>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/frames.json:1536](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/frames.json:1536>)

### dekker-07 · P2 · closing.body and actual CTA

The closing invites browsing the Companion Hub store, while its button says See Companion Core and opens the Core hardware page. This is a confirmed copy/destination mismatch, independent of any price/privacy claim.

**Recommendation:** End with an invitation to see how Companion Core fits the family's paperwork, pictures and lists. Preserve the CTA label/URL and leave the signoff to the engine; app exploration remains available through existing app links.

**Evidence:** [content/families/dekker.json:858](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:858>); [content/families/dekker.json:860](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:860>); [content/families/dekker.json:861](</home/liam/devel/ci/CI-Virtual-Home/content/families/dekker.json:861>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel for the shelf | Setup / family context | Willem | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the shared arrival and shelf motivation. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Greet | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the named family participation and current controls. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the action and existing wake emphasis. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Willem | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the concise sequence and phone-row structure. |
| 05 `ftue-pick` | Pick the first agents and apps | [Paperless-ngx](https://hub.ci.computer/store/paperless), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the warm named choices and disclosure; do not anonymise the phase. |
| 06 `ftue-hello` | Marmalade says good morning | [Hermes](https://hub.ci.computer/store/ci-hermes) | Willem | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use a generic agent greeting without self-naming; retain Willem, Hermes, the note and attribution IDs. |
| 07 `living-album` | Pictures of Joris’s first summer | [Immich](https://hub.ci.computer/store/immich) | Greet | back up, search and organise your family photos and videos | The living room; medium view of sofa | sofa; caption navigation only | Revise | Keep the album scene and add the short startup note in source for all derived uses. |
| 08 `living-contacts` | A neighbour’s number on both phones | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Greet | your files, calendar and contacts on your own Core, synced to your devices | The living room; close view of sofa | sofa; caption navigation only | Verify | Name the already shared book/connected contact clients concisely; verify that setup separately. |
| 09 `living-audio` | Willem hears his brother sing | [mStream](https://hub.ci.computer/store/mstream) | Willem | stream your own music from your Core to a browser or an app | The living room; medium view of loveseat | loveseat; caption navigation only | Keep | Keep the owned recording and listening moment; avoid broad streaming-service parity. |
| 10 `joris-windmill` | Joris starts a windmill story | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Joris | listen to your audiobooks and podcasts, and pick up where you left off | Joris in the guest room; medium view of headboard bed | headboard bed; caption navigation only | Keep | Keep the story and library/progress example. Parent can assess the bounded overlap separately; no copy/scene relocation is needed. |
| 11 `joris-honey` | What does the honey label say? | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Joris | translate text and documents on your own Core | Joris in the guest room; wide view of room | room; caption navigation only | Keep | Keep the typed-label/local-model premise; any later verification should check the required language pair, not invent one. |
| 12 `joris-bees` | From honey to a bee project | [Obsidian](https://hub.ci.computer/store/obsidian) | Joris | the Obsidian note app in your browser; notes stay as local Markdown files | Joris in the guest room; close view of sleigh bed | sleigh bed; caption navigation only | Revise | Keep the caption, app and shot. Make the chapter title location-neutral and reconcile author location notes. |
| 13 `kitchen-apples` | Apple cake from windfalls | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Greet | track the pantry, shopping lists, recipes, chores and household habits in one place | Greet in the kitchen; medium view of breakfast bar | breakfast bar; caption navigation only | Keep | Keep the two-app sequence and existing comparison/chip contract. |
| 14 `kitchen-loaf` | Time to check the loaf | [n8n](https://hub.ci.computer/store/n8n), [ntfy](https://hub.ci.computer/store/ntfy) | Greet | connect your apps with workflows | Greet in the kitchen; close view of range | range; caption navigation only | Verify | Keep the configured timer premise, make its trigger clear and briefly scope phone notifications. Do not infer an OS or promise all-local push. |
| 15 `kitchen-diary` | Friday’s harvest assembly | [Baikal](https://hub.ci.computer/store/baikal) | Greet | a small CalDAV and CardDAV server for your calendars and contacts | Greet in the kitchen; medium view of fridge | fridge; caption navigation only | Verify | Describe Greet entering the assembly in a calendar client already connected to Baikal; keep the existing Google Calendar task comparison. |
| 16 `dining-receipts` | Willem tips out the biscuit tin | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Willem | scan and file your paperwork; it reads every page, tags it and makes it searchable | Willem at the dining table; close view of pedestal dining table | pedestal dining table; caption navigation only | Keep | Keep the manual scan-and-search sequence and task-specific Drive comparison. |
| 17 `dining-vault` | Greet finds the Wi-Fi password | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Greet | store every password in a vault you host | Willem at the dining table; medium view of room | room; caption navigation only | Keep | Keep the saved-entry lookup and compatibility wording. |
| 18 `dining-service` | When was the oven serviced? | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Willem | keeps your digital life on your own disk, so your agents know your context | Willem at the dining table; medium view of pedestal dining table | pedestal dining table; caption navigation only | Revise | Replace the identity with 'the agent', preserving the connected letters, checked answer, product name, chat note and attribution. |
| 19 `dining-insurance` | Willem saves for spring's bill | [monetr](https://hub.ci.computer/store/monetr) | Willem | budget around recurring expenses by setting money aside for upcoming bills and goals | Willem at the dining table; wide view of pedestal dining table | pedestal dining table; caption navigation only | Keep | Keep the typed-figures/no-bank boundary and recurring-insurance example; no savings promise or advice is needed. |
| 20 `garden-seeds` | Sweet peas go in the basket | [Jotty](https://hub.ci.computer/store/jotty), [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Greet | lightweight checklists and notes with Kanban boards and sharing | Out in the garden; wide view of deck | deck; caption navigation only | Revise | Use a generic agent and explicit supplied/opened Jotty list; retain browser preparation, Greet's payment and the existing website note. Verify browser access separately. |
| 21 `garden-beds` | Joris pots a rosemary cutting | [Memos](https://hub.ci.computer/store/memos), [HortusFox](https://hub.ci.computer/store/hortusfox) | Joris | capture quick notes and journal entries in Markdown | Out in the garden; medium view of planter | planter; caption navigation only | Keep | Keep the planter task and manual handoff; no new demo, device or prop is needed. |
| 22 `garden-pool` | Willem sends the pool note himself | [Hermes](https://hub.ci.computer/store/ci-hermes) | Willem | an agent that connects to chat apps, email and more from one self-hosted app | Out in the garden; medium view of pool | pool; caption navigation only | Revise | Replace the identity with 'the agent' while retaining the request, human review/manual send and disclosure. |
| 23 `outro-street` | The bee project and the bills | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep this callback and its unchanged film selection; align closing.body separately. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel for the shelf

`ftue-delivery` · **Keep**

**Current caption:** On the step of the blue cottage sits a parcel. Willem carries the Companion Core in, and Greet clears the shelf.

| Check | Assessment |
| --- | --- |
| Character | Willem carries the parcel while Greet clears space: warm shared setup. |
| App | Hardware arrival introduces the Core without an app claim. |
| Scene | Entry view and blue cottage exterior support arrival; the narrated parcel/people may be offscreen. |
| Issue | No concrete contradiction. |
| Recommendation | Keep the shared arrival and shelf motivation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Joris lifts out the Core, and Greet holds the guide.

| Check | Assessment |
| --- | --- |
| Character | Joris helps Greet unpack; age ten does not make this participation implausible. |
| App | Lists the existing setup items without adding service capabilities. |
| Scene | The Core is visibly on its living-room shelf; unboxing is narrated. |
| Issue | No additional animated packaging or people are required. |
| Recommendation | Keep the named family participation and current controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Joris plugs in the cable, and Willem presses the button. The Core wakes and opens a Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Joris handles the cable and Willem the button, sharing setup naturally. |
| App | Continues the declared Core first-run sequence. |
| Scene | Captured close-up shows the Core; caption navigation is not live network operation. |
| Issue | No household-doer issue: this is first-run. |
| Recommendation | Keep the action and existing wake emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** Willem opens the Wi-Fi settings on his phone and joins the Core's own network. Then he chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Willem joins from his phone without an age-based competence assumption. |
| App | Core-network to home-network order is coherent with setup. |
| Scene | The phone-style card is illustrative setup copy around the real Core prop. |
| Issue | The still does not verify a device network change. |
| Recommendation | Keep the concise sequence and phone-row structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/04-mobile.jpg>) |

### 05 · Pick the first agents and apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Willem picks Hermes, Greet picks OpenClaw, and the family adds Paperless-ngx and KitchenOwl. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | Both grandparents choose tools and the family adds its first apps. |
| App | Actual Hermes/OpenClaw product names are valid; the installation-internet disclosure exists. |
| Scene | Core shelf and phone-style app selection fit this setup phase. |
| Issue | No personal agent naming occurs here; walking away need not mean setup can never continue. |
| Recommendation | Keep the warm named choices and disclosure; do not anonymise the phase. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/05-mobile.jpg>) |

### 06 · Marmalade says good morning

`ftue-hello` · **Revise**

**Current caption:** Willem stands by the shelf and messages the agent he named Marmalade. Marmalade answers from the Core.

**Agent dialogue (current source):** Good morning, Willem. I am Marmalade.

| Check | Assessment |
| --- | --- |
| Character | Willem trying a short message fits his bounded drafting/retrieval use. |
| App | Hermes messaging is plausible and the chat-service note already qualifies the channel. |
| Scene | Shelf/Core are visible; a returned message is narrated, not an operating-app demo. |
| Issue | Title, body and dialogue give the agent a personal identity. |
| Recommendation | Use a generic agent greeting without self-naming; retain Willem, Hermes, the note and attribution IDs. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/06-mobile.jpg>) |

### 07 · Pictures of Joris’s first summer

`living-album` · **Revise**

**Current caption:** Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer.

| Check | Assessment |
| --- | --- |
| Character | Greet sharing Joris's earlier pictures is affectionate and consistent with the family. |
| App | An already moved photo library is a sensible Immich task, not full Google Photos feature parity. |
| Scene | Both sheets/full frame 07 show the specified sofa; no TV is invoked. |
| Issue | The source lacks the startup note its own author annotation claims is present. |
| Recommendation | Keep the album scene and add the short startup note in source for all derived uses. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/07-mobile.jpg>) |

### 08 · A neighbour’s number on both phones

`living-contacts` · **Verify**

**Current caption:** Greet adds a neighbour’s number to their shared address book. Nextcloud syncs it from the Core to Willem’s phone too.

| Check | Assessment |
| --- | --- |
| Character | Greet entering a neighbour's number for both grandparents is a practical shared task. |
| App | Nextcloud supports contacts sharing/CardDAV with the relevant app and clients configured. |
| Scene | The living-room sofa matches; contact editing may happen on an offscreen phone. |
| Issue | Shared address-book and phone-client setup is unverified. |
| Recommendation | Name the already shared book/connected contact clients concisely; verify that setup separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/08-mobile.jpg>) |

### 09 · Willem hears his brother sing

`living-audio` · **Keep**

**Current caption:** In the nook, Willem plays a recording of his old choir through mStream. From the loveseat he can still pick out his brother’s voice.

| Check | Assessment |
| --- | --- |
| Character | Willem's explicitly authored choir/brother recording is a personal interest, not inferred biography. |
| App | mStream plays an existing personal audio file; no analogue tape conversion or Spotify-catalogue access is claimed. |
| Scene | The captured fireside loveseat matches the nook and loveseat wording. |
| Issue | No concrete contradiction. |
| Recommendation | Keep the owned recording and listening moment; avoid broad streaming-service parity. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/09-mobile.jpg>) |

### 10 · Joris starts a windmill story

`joris-windmill` · **Keep**

**Current caption:** On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time.

| Check | Assessment |
| --- | --- |
| Character | A ten-year-old listening to a story Greet selected is well motivated. |
| App | Audiobookshelf's library/progress task fits; no Audible-purchase import is asserted. |
| Scene | Full frame 10 shows the actual guest bed, matching the body. |
| Issue | The desktop card covers about 16.7% of the measured bed target; the bed remains legible. This is a layout measurement, not a false story premise. |
| Recommendation | Keep the story and library/progress example. Parent can assess the bounded overlap separately; no copy/scene relocation is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/10-mobile.jpg>) |

### 11 · What does the honey label say?

`joris-honey` · **Keep**

**Current caption:** A neighbour brings back a jar of honey from a trip. Joris types the label into LibreTranslate. It translates locally using models downloaded once.

| Check | Assessment |
| --- | --- |
| Character | Typing an unfamiliar label is a concrete school-age curiosity leading to the bee project. |
| App | Local LibreTranslate after language-model downloads matches the inspected package; no OCR is claimed. |
| Scene | Guest-room view supports the quiet task. The small jar can be narrated without a dedicated prop. |
| Issue | No need to infer the neighbour's destination or the family's languages from names or the windmill story. |
| Recommendation | Keep the typed-label/local-model premise; any later verification should check the required language pair, not invent one. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/11-mobile.jpg>) |

### 12 · From honey to a bee project

`joris-bees` · **Revise**

**Current caption:** The honey label gives Joris an idea for his bee project. He writes one fact per line in Obsidian. His notes are Markdown files on the Core.

| Check | Assessment |
| --- | --- |
| Character | One fact per line in a bee project suits Joris's learner role. |
| App | Browser-delivered Obsidian with a persisted Markdown vault is supported by the Hub package. |
| Scene | Full frame 12 and the bake face the primary sleigh bed, unlike the guest bed in the prior two stops. |
| Issue | The chapter's guest-room label overstates the setting; this caption is already location-neutral. |
| Recommendation | Keep the caption, app and shot. Make the chapter title location-neutral and reconcile author location notes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/12-mobile.jpg>) |

### 13 · Apple cake from windfalls

`kitchen-apples` · **Keep**

**Current caption:** Greet adds apple cake to the KitchenOwl meal plan. At the breakfast bar, she checks her baking supplies in Grocy. She has enough flour for two cakes.

| Check | Assessment |
| --- | --- |
| Character | Greet's meal plan and baking supplies connect her cooking interest to the cake. |
| App | KitchenOwl planning followed by checking entered stock in Grocy is a clear manual sequence. |
| Scene | The actual breakfast bar resolves the island anchor and matches the body. |
| Issue | No automatic transfer or literal apple-tree/visible-cake requirement is implied. |
| Recommendation | Keep the two-app sequence and existing comparison/chip contract. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/13-mobile.jpg>) |

### 14 · Time to check the loaf

`kitchen-loaf` · **Verify**

**Current caption:** Greet tends the garden while the bread bakes. When it’s time to check the loaf, Willem’s n8n workflow sends a reminder through ntfy to her phone.

| Check | Assessment |
| --- | --- |
| Character | Greet gardens while baking; Willem's authored timer supports her routine. A technical workflow is not inherently implausible for a retired accountant. |
| App | n8n can publish to ntfy, but prompt phone delivery depends on its configured subscription/client path. |
| Scene | The range is visible; no sensor or smart-oven demo is claimed. |
| Issue | The timer/phone configuration is not established by the still or install metadata. |
| Recommendation | Keep the configured timer premise, make its trigger clear and briefly scope phone notifications. Do not infer an OS or promise all-local push. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/14-mobile.jpg>) |

### 15 · Friday’s harvest assembly

`kitchen-diary` · **Verify**

**Current caption:** By the fridge, Greet adds the harvest assembly to the family calendar. Baikal syncs it to Willem’s phone so he knows when to be at school.

| Check | Assessment |
| --- | --- |
| Character | Greet adds a school assembly so Willem can attend: coherent grandparent participation. |
| App | Baikal serves calendars to compatible clients; its web admin is not itself a full everyday calendar client. |
| Scene | The fridge/kitchen view matches the narrated location. |
| Issue | The family calendar and phone-client connection need verification. |
| Recommendation | Describe Greet entering the assembly in a calendar client already connected to Baikal; keep the existing Google Calendar task comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/15-mobile.jpg>) |

### 16 · Willem tips out the biscuit tin

`dining-receipts` · **Keep**

**Current caption:** Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill.

| Check | Assessment |
| --- | --- |
| Character | Willem's household paperwork follows his declared retired-accountant interest without depicting incapacity. |
| App | Human scanning/import followed by Paperless-ngx search is an appropriate scan/OCR/archive task. |
| Scene | The dining table is visible. A tin, receipts and scanning device can be narrated; a dedicated scanner prop is unnecessary. |
| Issue | No concrete caption contradiction or new Office-conversion/AI feature is asserted. |
| Recommendation | Keep the manual scan-and-search sequence and task-specific Drive comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/16-mobile.jpg>) |

### 17 · Greet finds the Wi-Fi password

`dining-vault` · **Keep**

**Current caption:** A visiting aunt asks for the Wi-Fi password, and Greet finds it in VaultWarden. The vault runs on the Core and works with the Bitwarden apps.

| Check | Assessment |
| --- | --- |
| Character | Greet looks up a saved password for a visitor, a normal shared-household task. |
| App | VaultWarden hosting with compatible Bitwarden clients is appropriately scoped. |
| Scene | The dining room supports the visit; no visible keyboard or person is required. |
| Issue | No automatic router discovery, password change or sharing integration is claimed. |
| Recommendation | Keep the saved-entry lookup and compatibility wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/17-mobile.jpg>) |

### 18 · When was the oven serviced?

`dining-service` · **Revise**

**Current caption:** Willem asks Marmalade about the oven’s last service. He checks the answer against the letters he connected to Companion Memory.

| Check | Assessment |
| --- | --- |
| Character | Willem asks about a household service and checks the result against his chosen letters. |
| App | The explicit connected-Memory inputs and human check are strong boundaries; no automatic Paperless-to-Memory import is asserted. |
| Scene | Dining table matches the paperwork setting, including full mobile frame 18. |
| Issue | The agent's personal name remains; the Memory connection itself is explicitly chosen, not an automatic-access contradiction. |
| Recommendation | Replace the identity with 'the agent', preserving the connected letters, checked answer, product name, chat note and attribution. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/18-mobile.jpg>) |

### 19 · Willem saves for spring's bill

`dining-insurance` · **Keep**

**Current caption:** The house insurance falls due in spring, so Willem sets money aside each month in monetr. He types the figures himself, and no bank is linked.

| Check | Assessment |
| --- | --- |
| Character | Willem plans for a future annual bill; no unsupported income or financial hardship is inferred. |
| App | monetr supports manual budgets and scheduled allocations without a bank link. |
| Scene | The dining-table paperwork setting fits; no monetary operation needs animation. |
| Issue | Setting money aside is ordinary budgeting language, not proof the software transfers funds. |
| Recommendation | Keep the typed-figures/no-bank boundary and recurring-insurance example; no savings promise or advice is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/19-mobile.jpg>) |

### 20 · Sweet peas go in the basket

`garden-seeds` · **Revise**

**Current caption:** Greet keeps her seed list in Jotty. Parsley reads it in its browser and fills the basket. Greet checks the sweet peas and beans before paying herself.

| Check | Assessment |
| --- | --- |
| Character | Greet's seed choices directly serve her declared gardening interest; she checks and pays. |
| App | Jotty lists and OpenClaw browser basket preparation fit, subject to provided list/site access. |
| Scene | Deck/garden exterior supports planning an order; the browser is intentionally offscreen. |
| Issue | A personal agent identity remains and access to the private list is implicit. |
| Recommendation | Use a generic agent and explicit supplied/opened Jotty list; retain browser preparation, Greet's payment and the existing website note. Verify browser access separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/20-mobile.jpg>) |

### 21 · Joris pots a rosemary cutting

`garden-beds` · **Keep**

**Current caption:** Joris pots a rosemary cutting in the deck planter and writes a care note in Memos. Greet copies it into the plant’s HortusFox journal beside his photo.

| Check | Assessment |
| --- | --- |
| Character | Joris pots a cutting and Greet copies his care note: warm shared gardening without a new biography. |
| App | Memos note followed by explicit copying/photo journaling in HortusFox avoids an invented integration. |
| Scene | House/plan contain the deck-edge planter. Full frame 21 shows its partly screened area behind the rail; mobile foreground is largely the outdoor table. |
| Issue | A close-up of the cutting or an animated planting task is not required. Do not equate partial visibility with an absent planter. |
| Recommendation | Keep the planter task and manual handoff; no new demo, device or prop is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/21-mobile.jpg>) |

### 22 · Willem sends the pool note himself

`garden-pool` · **Revise**

**Current caption:** By the pool, Willem asks Marmalade to draft a note to the pool service about the autumn cover. Willem reads it and sends it himself.

| Check | Assessment |
| --- | --- |
| Character | Willem drafts a note about the existing pool cover and retains responsibility for sending it. |
| App | Hermes drafting from his request, followed by review/send, is appropriately bounded; the chat note exists. |
| Scene | The actual pool is clearly visible in both sheets. |
| Issue | Only the agent's personal identity needs removal; a visible autumn cover/service worker is not required. |
| Recommendation | Replace the identity with 'the agent' while retaining the request, human review/manual send and disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/22-mobile.jpg>) |

### 23 · The bee project and the bills

`outro-street` · **Keep**

**Current caption:** Back on the living room shelf, one Companion Core holds Joris’s bee notes and Willem’s receipts.

| Check | Assessment |
| --- | --- |
| Character | The bee notes and receipts bring Joris's and Willem's tasks together. |
| App | Summarises previously stored files without adding integration, price or network claims. |
| Scene | Exterior view closes the tour; the already established living-room shelf may be mentioned offscreen. |
| Issue | No room-beat attribution rule applies to this outro. The separate closing invitation needs correction. |
| Recommendation | Keep this callback and its unchanged film selection; align closing.body separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/dekker/23-mobile.jpg>) |

## Closing review

**Current closing:** Your paperwork, pictures and recipes can live on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The final street caption works. closing.body invites Hub-store browsing while the actual button opens Companion Core.

**Recommendation:** Keep the family benefit and lead to the existing See Companion Core button. Preserve its label/URL, existing app links and engine-added signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Pictures of Joris’s first summer

`dekker-scene-01-living-album` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-album | Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer. | Immich, alternative to Google Photos | — |

**Issue:** The excerpt is otherwise sound, but its part explicitly has note:null while the source annotation promises the catalog's startup note.

**Recommendation:** Add the concise startup note in source and let the parent regenerate the inherited metadata. Retain the imported-album caption, photo comparison and existing end/CTA.

### 02 · Joris starts a windmill story

`dekker-scene-02-joris-windmill` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| joris-windmill | On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time. | Audiobookshelf, alternative to Audible | — |

**Issue:** The guest-bed listening caption, hook and Audible task comparison agree. The plan is not a recording of a real playback session.

**Recommendation:** Keep the selected-book/progress excerpt and current download end. Assess the desktop bed-overlap measurement independently of copy.

### 03 · Willem tips out the biscuit tin

`dekker-scene-03-dining-receipts` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-receipts | Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill. | Paperless-ngx, alternative to Google Drive | — |

**Issue:** A sound manual scan/search excerpt; a separate tin or scanner animation is unnecessary.

**Recommendation:** Keep the caption, document-task chips and Core end; do not expand it into automatic document capture or full Drive parity.

### 04 · When was the oven serviced?

`dekker-scene-04-dining-service` · 15.00 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-service | Willem asks Marmalade about the oven’s last service. He checks the answer against the letters he connected to Companion Memory. | Companion Memory | Messages pass through the chat service you choose. |

**Issue:** The agent identity is inherited. The part already carries its chat-service note and explicitly connected letters/human check.

**Recommendation:** Remove the personal identity in source, preserving connected Memory context, review and the existing per-part disclosure/download end.

### 05 · A neighbour’s number on both phones

`dekker-scene-05-living-contacts` · 15.00 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-contacts | Greet adds a neighbour’s number to their shared address book. Nextcloud syncs it from the Core to Willem’s phone too. | Nextcloud, alternative to iCloud | — |

**Issue:** Shared contact sync depends on enabled Contacts, sharing and connected phone clients; the standalone cut leaves those implicit.

**Recommendation:** Establish the configured shared address book briefly in source/note, then regenerate. Preserve the address-book comparison and Core end.

### 06 · Willem hears his brother sing

`dekker-scene-06-living-audio` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-audio | In the nook, Willem plays a recording of his old choir through mStream. From the loveseat he can still pick out his brother’s voice. | mStream, alternative to Spotify | — |

**Issue:** The family choir recording and visible nook/loveseat fit mStream; there is no analogue conversion or subscription-catalogue promise.

**Recommendation:** Keep the listening memory, personal-file premise, music comparison and download end.

### 07 · What does the honey label say?

`dekker-scene-07-joris-honey` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| joris-honey | A neighbour brings back a jar of honey from a trip. Joris types the label into LibreTranslate. It translates locally using models downloaded once. | LibreTranslate, alternative to Google Translate | — |

**Issue:** Typed text and downloaded models support this narrow local-translation example. No language, nationality or trip destination is specified.

**Recommendation:** Keep the label question, typed input and model-download qualification; avoid inferring languages or promising every pair.

### 08 · From honey to a bee project

`dekker-scene-08-joris-bees` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| joris-bees | The honey label gives Joris an idea for his bee project. He writes one fact per line in Obsidian. His notes are Markdown files on the Core. | Obsidian, alternative to Notion | — |

**Issue:** Unlike the tour chapter title, this cut's hook/body do not claim the guest room. The browser Obsidian/Markdown task is supported by packaging.

**Recommendation:** Retain the location-neutral excerpt and existing download end. Fix the tour chapter/author annotation separately without moving the shot.

### 09 · Apple cake from windfalls

`dekker-scene-09-kitchen-apples` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-apples | Greet adds apple cake to the KitchenOwl meal plan. At the breakfast bar, she checks her baking supplies in Grocy. She has enough flour for two cakes. | Grocy, alternative to AnyList | — |

**Issue:** The breakfast-bar scene and sequential KitchenOwl plan/Grocy check are coherent.

**Recommendation:** Keep the manual two-app task, existing source chip contract and Core end; no cross-app automation is needed.

### 10 · Time to check the loaf

`dekker-scene-10-kitchen-loaf` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-loaf | Greet tends the garden while the bread bakes. When it’s time to check the loaf, Willem’s n8n workflow sends a reminder through ntfy to her phone. | n8n, alternative to Zapier | — |

**Issue:** The reminder is plausible but timed delivery depends on the authored timer and configured ntfy phone path.

**Recommendation:** Carry concise timer/client qualification from source when regenerated. Keep ntfy in the existing declared task, n8n's existing service chips and the download end.

## Character ads

### Willem · dekker-willem

**Current hook:** Willem tips out the biscuit tin

**Current captions:** Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill.

**Keep:** Current manifest selects only dining-receipts. The paperwork/search hook fits Willem and the dining table; its Core CTA matches its destination.

**Recommendation:** Keep this excerpt and disclosures. It does not require an agent identity, invented scanner prop or new cloud/storage comparison.

### Greet · dekker-greet

**Current hook:** Pictures of Joris’s first summer

**Current captions:** Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer.

**Revise:** Current manifest inherits living-album, including its source startup-note omission; this is not evidence of a renderer dropping an existing note.

**Recommendation:** After the concise source note is added, regenerate the ad/notes. Keep the warm album caption, photo-task comparison and Core CTA.

### Joris · dekker-joris

**Current hook:** Joris starts a windmill story

**Current captions:** On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time.

**Keep:** Current manifest selects the guest-bed audiobook scene, not the later primary-bedroom bee-project view. The selected story and progress task fit Joris.

**Recommendation:** Keep the Greet-selected audiobook, guest-bed caption, disclosures and Core CTA; do not transplant the tour's separate chapter-label issue into this sound excerpt.

## Short-film selection

**Revise:** The selected eight parts are delivery, plug-in, greeting, album, audiobook, receipts, connected-Memory service lookup and outro. They form a coherent family introduction, but inherit the greeting/service agent identity and Immich source-note omission. The ~86.05-second timeline and null voiceSha are plan evidence, not a verified audiovisual master.

**Recommendation:** Keep the selection and human checks; remove agent identities and add the concise source startup note before parent regeneration/timing. The bee-note callback can mention an offscreen earlier task without inserting a new film scene. Do not call these plans new independent 18-second masters.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | On the step of the blue cottage sits a parcel. Willem carries the Companion Core in, and Greet clears the shelf. |
| ftue-plug-in | Joris plugs in the cable, and Willem presses the button. The Core wakes and opens a Wi-Fi network. |
| ftue-hello | Willem stands by the shelf and messages the agent he named Marmalade. Marmalade answers from the Core. |
| living-album | Greet moved the family album from Google Photos to Immich on her Core. Beside Joris on the sofa, she finds his first summer. |
| joris-windmill | On the guest bed, Joris starts the windmill adventure Greet chose for him. Audiobookshelf keeps the book on the Core and saves his place for next time. |
| dining-receipts | Willem empties a biscuit tin of receipts onto the dining table. He scans them into Paperless-ngx on the Core and searches for the boiler bill. |
| dining-service | Willem asks Marmalade about the oven’s last service. He checks the answer against the letters he connected to Companion Memory. |
| outro-street | Back on the living room shelf, one Companion Core holds Joris’s bee notes and Willem’s receipts. |

## Recommended next update

- Remove both personal agent identity/personality records and every public/hidden prose reference, preserving operational settings, product names, human checks and stable IDs.
- Briefly establish configured shared contact/calendar clients, the timer/phone delivery path and supplied seed-list/browser access. Verify deployment separately instead of adding server tutorials or blanket local/private claims.
- Use a location-neutral Joris chapter title and reconcile stale author notes with the guest-bed audiobook, primary-bedroom bee view and actual current comparison copy.
- Add the concise Immich startup note in source; its absence is confirmed in this snapshot, while existing Hermes/OpenClaw notes are already carried in per-part metadata.
- Align closing.body with the unchanged Core hardware CTA. Keep the sound manual budgeting, scan/search, pantry, listening and garden examples.
- Parent can regenerate the ten derived cuts, three ads and film plan from approved future copy and assess the single desktop bed-overlap measurement. No source, app, scene, interaction, capture or generated manifest was changed by this audit.

## Product evidence

- [Nextcloud Contacts user manual](https://docs.nextcloud.com/server/latest/user_manual/en/groupware/contacts.html): Manual contact entry, shared address books and CardDAV client sync are supported. This rolling guide currently describes Nextcloud 36; it does not establish Contacts enablement or phone sharing on the inspected 34.0.3 Hub package.

- [Baikal official introduction](https://sabre.io/baikal/): Baikal is a CalDAV/CardDAV server with an administrative interface and compatible calendar/contact clients. It supports the assembly-calendar use, but does not prove the family's calendar, permissions or phone clients are configured.

- [ntfy server configuration: iOS instant notifications](https://docs.ntfy.sh/config/#ios-instant-notifications): Prompt background delivery on iOS needs an upstream poll-request relay; other client paths differ. The Hub package leaves that relay blank by default. This does not identify Greet's phone or establish her subscription and notification settings.

- [OpenClaw managed browser documentation](https://docs.openclaw.ai/tools/browser): The controlled browser can read pages, click and type in its own profile. This supports preparing a shopping basket, not automatic access to Greet's Jotty account, her personal browser session or every shop. The inspected CI package separately bundles Chromium.

- [LinuxServer Obsidian container documentation](https://docs.linuxserver.io/images/docker-obsidian/): The desktop application is accessible through a browser, and /config persists user files. The inspected Hub package maps /config, supporting Core-resident notes when the vault is there; no installed session or vault location was tested.

- [LibreTranslate installation documentation](https://docs.libretranslate.com/guides/installation/): Self-hosting, selectable loaded languages and model updates are documented. Together with the package's persistent model volume and language selection, this supports local typed-text translation after required downloads, not universal language coverage or a never-update guarantee.

- [monetr manual-budget setup](https://monetr.app/documentation/use/getting_started): A manual budget, manually entered balances/transactions and funding schedule are supported without a bank connection. This supports Willem's stated budgeting method; it does not mean monetr transfers savings or verifies his figures.

## Limits

- Audit only: the sole Phase2 write is this report. Dekker production source, bake, house/plan, apps, controls, captures and manifests remain unchanged.
- Inspected both complete 23-frame contact sheets plus full frames 07-desktop, 10-desktop, 12-desktop, 18-mobile, 20-desktop, 21-desktop and 21-mobile. The frame index records 46 shown cards, zero page horizontal overflow, zero More panels and zero demo pins.
- The desktop joris-windmill index reports overlap 0.1673228905 and planned.ok:false; the bed remains recognizable. Other bounded cards can scroll. Initial footer/note cropping is not automatically inaccessible text, and Keep is not a placement/geometry or release certification.
- No rendered people or live app/prop demonstrations are expected. Caption/phone navigation changes illustrative UI only; stills do not verify app execution, hardware state or every camera transition.
- No installed service, licence, phone OS, model route, browser login, calendar/contact client, notification delivery or vault location was operated or configured. Verify rows identify specific setup boundaries rather than product failures.
- Seven focused primary documentation sources were used for disputed capabilities, alongside the actual Hub packages/catalog/media metadata. Rolling docs may describe newer versions; they do not certify the deployed release or each app independently.
- The family contains cast/job/limit records and author notes, but no separate authored day outline, profile-bio section or detail/More panels to review. The autumn garden/assembly examples and future spring insurance bill need not occur on one literal day.
- Reviewed all ten exact derived script hooks/parts/notes/chips/ends, all three current character-ad selections and the eight-part film plan. Existing per-part notes are not presumed lost by the renderer. These are script reviews, not newly watched rendered videos.
- Parent reports no matching local MP4/WebM masters in its repo/Desktop inventory search; no additional render discovery was run. App-media QA screenshots are product/sample evidence, not recordings of this family's sessions.
- Task-specific replaces labels and UI price links do not establish whole-service parity, household savings, every paid-feature entitlement or construction affordability. No new price, privacy or cultural-biography claims are recommended.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/dekker-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/dekker-mobile.jpg>)
