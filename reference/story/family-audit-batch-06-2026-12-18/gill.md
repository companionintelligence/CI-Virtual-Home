> Historical audit: see the [Batch 06 copy update](../family-copy-update-batch-06-2026-12-18/gill.md). Images below preserve the pre-update state; the current Desktop Batch 06 folder contains revised copy.

# Gill · Valley-View Villa · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 24-stop tour gives Harpreet a coherent hosting/cooking routine and Jaswinder distinct paperwork, planning and travel-history tasks, with affectionate shared participation. Most premises and room choices fit. Copy should remove agent identities, clarify uploaded/searchable scans and document tagging, make shared-vault and calendar handoffs explicit, scope device/media prerequisites, align the closing with its Core CTA and correct stale author notes. Unverified household configuration remains Verify. Narrated people, handheld devices, rain, calendars and personal papers need not all be rendered.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Valley-View Villa |
| Family / source variant | Gill · gill |
| Estimated construction comparison | $380,000; approximately 217 m² / 2,337 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A retired couple, one Companion Core, and a table that fills most weekends. |
| Current family introduction | Harpreet, a retired electrician, cooks for friends most weekends. Jaswinder, a retired pharmacist, keeps the papers, plans and trips in order from the Reading Lounge. One Companion Core serves them both. |
| Source | [content/families/gill.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json) |
| Camera lock | [content/families/gill.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/gill.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=valleyview&family=gill) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Harpreet | 61 / partner | retired electrician who hosts and cooks | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Jaswinder | 63 / partner | retired pharmacist | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Harpreet’s recorded parade video, anniversary cards, Sunday shopping list, written recipe and friend-message draft fit the established host and cook. The scheduled reading light also fits his practical interest without assuming every electrician is an automation expert.
- Jaswinder’s papers, council reply, schedule, bookkeeping and past flights fit the organizer described in the source. Her retired-pharmacist role does not need a new clinical task, medical claim or inferred personality.
- The couple share work: she reads the setup guide and adds mint; he prepares a reading light and peels garlic beside her. Their distinct interests and human decisions remain visible without stereotyping age, occupation or heritage.
- All three Hermes messaging beats already carry the chat-service transit disclosure. The exact standalone council-letter cut includes that note; there is no missing-disclosure finding for it.
- Firefly III is used for a manually entered bill and an explicitly configured sorting rule. This is bookkeeping, not bank import, payment execution, financial advice or promised savings.
- The existing dal recipe and flights to Jaswinder’s sister are authored facts. They support the story without inventing migration history, nationality, religion, language fluency or a cultural biography.
- Physical context generally fits: the Hearth Salon credenza, coffee table, Reading Lounge, Garden Room sectional, oval dining table, breakfast bar, kitchen counter/fridge/range and Dressing Room vanity all appear in the house and prepared views.
- The nine-o’clock routine, Sunday lunch, council correspondence, past flights and wedding-album task are independent household moments. Current source has no family.day array or profile.bio fields to contradict.
- All ten derived plans were read with their actual hooks, part notes/chips and end disclosures, together with both current character ads and the eight selected film parts.

## Findings and recommendations

### gill-01 · P1 · members[].companion; ftue-hello; reading-cumin; kitchen-range; film greeting

Cardamom and Cumin remain personal agent identities with personality arrays, named captions and spoken self-identification. A generic agent badge does not remove those authored personas.

**Recommendation:** Remove companion name/personality keys and personal-agent references in titles, captions, dialogue and notes. Use the agent or Hermes while retaining human names, operational jobs/limits, runtime/voice/memory, approvals and stable legacy IDs. Preserve actual cooking/spice references as ordinary family life.

**Evidence:** [content/families/gill.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:28>); [content/families/gill.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:31>); [content/families/gill.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:50>); [content/families/gill.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:53>); [content/families/gill.json:246](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:246>); [content/families/gill.json:252](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:252>); [content/families/gill.json:432](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:432>); [content/families/gill.json:747](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:747>); [content/families/gill.json:748](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:748>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1618](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1618>)

### gill-02 · P2 · bedroom-prints; derived scene 04; selected film

Search every page is ambiguous between finding uploaded page images and exhaustive page-text recognition. Current Immich documentation includes OCR, so this is not a confirmed unsupported feature. The pinned release digest, imported scans and indexing/OCR state have not been verified; choosing the app also omits the upload step.

**Recommendation:** Make Harpreet’s scan upload/album organization and a checked result concrete. Scope search to the indexed metadata or text available in that setup rather than every-page recognition. Keep the album-preservation purpose, existing Google Photos mapping and first-start disclosure; do not assert OCR is absent.

**Evidence:** [content/families/gill.json:904](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:904>); [content/families/gill.json:909](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:909>); [../CI-Marketplace/apps/immich/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/immich/docker-compose.json:6>); [../CI-Marketplace/apps/immich/docker-compose.json:37](</home/liam/devel/ci/CI-Marketplace/apps/immich/docker-compose.json:37>); [../CI-Marketplace/apps/immich/docker-compose.json:52](</home/liam/devel/ci/CI-Marketplace/apps/immich/docker-compose.json:52>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1468](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1468>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:1789](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:1789>)

### gill-03 · P2 · reading-papers.popup and inherited capability; derived scene 07

Searching a certificate scan fits Paperless-ngx. The text also treats reading and useful tagging as an unconditional result. OCR and automatic classification are supported, but matching rules/training and the actual scan were not checked; optional LLM features are not required for ordinary matching.

**Recommendation:** Keep the certificate and local archive. Name upload of the scan and Jaswinder checking the recognized text and tag; alternatively qualify configured automatic matching briefly. Narrow the hidden every-page capability. Do not claim scanning hardware is built into the Core or that automatic LLM tagging was demonstrated.

**Evidence:** [content/families/gill.json:342](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:342>); [content/families/gill.json:361](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:361>); [../CI-Marketplace/apps/paperless/docker-compose.json:81](</home/liam/devel/ci/CI-Marketplace/apps/paperless/docker-compose.json:81>); [../CI-Marketplace/apps/paperless/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/paperless/config.json:9>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1558](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1558>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:655](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:655>)

### gill-04 · P2 · reading-vault; derived scene 01; Jaswinder character ad; film

Harpreet’s access needs an intentionally shared item and granted access, not only a personal-vault save. His compatible client must also use their self-hosted server. The premise is supported; the household route and sharing setup remain unverified.

**Recommendation:** Name the shared collection/vault context and scope client connection/access in a short note. Keep Jaswinder saving and Harpreet retrieving the plumber’s sign-in. Retain VaultWarden as the server product and Bitwarden as the compatible client, without implying official-server identity or using a third comparison chip.

**Evidence:** [content/families/gill.json:508](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:508>); [../CI-Marketplace/apps/vaultwarden/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/vaultwarden/config.json:9>); [../CI-Marketplace/apps/vaultwarden/docker-compose.json:33](</home/liam/devel/ci/CI-Marketplace/apps/vaultwarden/docker-compose.json:33>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1381](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1381>); [content/story/ads.json:2403](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2403>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:979](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:979>)

### gill-05 · P2 · kitchen-fridge: paper-calendar dates to Baikal

The family consolidation purpose is sound, but the caption skips Jaswinder entering the dates into a calendar client before Baikal syncs them. Baikal provides the server, not transcription of the removed calendars or the phones’ calendar front ends.

**Recommendation:** Keep the window-cleaner and lunch dates. Make Jaswinder’s manual date entry into a shared calendar explicit and identify Baikal as its sync server. Use a short connected-client qualification for both phones. Add no invitation, acceptance or email workflow and no new app metadata.

**Evidence:** [content/families/gill.json:687](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:687>); [content/families/gill.json:706](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:706>); [../CI-Marketplace/apps/baikal/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/baikal/config.json:9>); [../CI-Marketplace/apps/baikal/docker-compose.json:34](</home/liam/devel/ci/CI-Marketplace/apps/baikal/docker-compose.json:34>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:1384](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:1384>)

### gill-06 · P2 · reading-lamp: scheduled Wi-Fi bulb; derived scene 08

Harpreet’s reading-light schedule is plausible. The modelled lamp does not establish a smart bulb, and Wi-Fi does not establish compatibility or cloud-independent control. The Hub package lacks default direct USB/Bluetooth/D-Bus access, so a network-device premise is the appropriate one.

**Recommendation:** Keep the caring nine-o’clock routine. Scope the action/capability to a compatible bulb with the intended local integration configured, using concise note wording. Preserve the room/prop and avoid new bridges, hardware, energy figures or blanket privacy claims.

**Evidence:** [content/families/gill.json:381](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:381>); [content/families/gill.json:394](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:394>); [content/houses/valleyview.json:445](</home/liam/devel/ci/CI-Virtual-Home/content/houses/valleyview.json:445>); [../CI-Marketplace/apps/home-assistant/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/config.json:9>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:15>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1588](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1588>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:736](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:736>)

### gill-07 · P2 · closing.body versus closing.cta and both character-ad CTAs

The prose instructs visitors to browse the Hub store and pick apps. The configured source CTA and both ads instead say See Companion Core and open https://ci.computer/core. Shared alternatives/download links do not change that source destination.

**Recommendation:** Invite the reader to explore Companion Core for the albums, recipes, paperwork and shared routines just shown. Preserve CTA label/URL and controls; leave the signoff to the engine.

**Evidence:** [content/families/gill.json:934](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:934>); [content/families/gill.json:936](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:936>); [content/story/ads.json:2327](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2327>); [content/story/ads.json:2403](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2403>); [assets/story/popup.ts:727](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:727>); [assets/story/film/cut/plan.ts:318](</home/liam/devel/ci/CI-Virtual-Home/assets/story/film/cut/plan.ts:318>)

### gill-08 · P3 · author notes: seat/room mapping, Immich caveat placement and screenshot status

The note calls patio-seat nth 5 a cabana sofa, but the bake resolves garden-cabana to a bench, matching the caption. It also calls living room nth 3 the Bay Seat, while reading-vault resolves inside the Garden Room. The Immich first-start note is authored on bedroom-prints; ftue-pick has the installation note. Finally, the blanket no-QA-gap assertion is not evidence of usable app media or operation: several current app-media shots are null.

**Recommendation:** Correct the internal location and authored-note placement descriptions while keeping the sound bench caption, anchors and named humans. Replace the blanket QA assertion with accurate media/provenance scope. Distinguish raw historical screenshots, accepted app-media and current stills; do not claim missing raw images or an app failure.

**Evidence:** [content/families/gill.json:941](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:941>); [content/families/gill.json:942](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:942>); [content/families/gill.json:945](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:945>); [content/families/gill.json:946](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:946>); [content/families/gill.json:216](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:216>); [content/families/gill.json:909](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:909>); [content/families/gill.bake.json:23](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.bake.json:23>); [content/families/gill.bake.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.bake.json:31>); [content/families/gill.bake.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.bake.json:120>); [content/families/gill.bake.json:128](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.bake.json:128>); [content/houses/valleyview.json:975](</home/liam/devel/ci/CI-Virtual-Home/content/houses/valleyview.json:975>); [content/houses/valleyview.json:2607](</home/liam/devel/ci/CI-Virtual-Home/content/houses/valleyview.json:2607>); [content/story/app-media.json:175](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:175>); [content/story/app-media.json:1064](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:1064>)

### gill-09 · P2 · living-parade and garden-cabana: media capability boundaries

The rendered parade caption correctly names Harpreet’s own video and a tablet; the audiobook purpose is also sound. Hidden capabilities promise every screen or any device. Prepared libraries, compatible clients and saved user progress were not exercised in this review.

**Recommendation:** Narrow capabilities to compatible devices/clients. Retain the owned parade video and Jaswinder’s audiobook listening, with concise prepared-library/client assumptions in notes. Do not imply an Audible-store import, text-to-speech generation, a new wall-TV scene or demonstrated playback.

**Evidence:** [content/families/gill.json:269](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:269>); [content/families/gill.json:289](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:289>); [content/families/gill.json:807](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:807>); [content/families/gill.json:825](</home/liam/devel/ci/CI-Virtual-Home/content/families/gill.json:825>); [../CI-Marketplace/apps/jellyfin/docker-compose.json:19](</home/liam/devel/ci/CI-Marketplace/apps/jellyfin/docker-compose.json:19>); [../CI-Marketplace/apps/audiobookshelf/docker-compose.json:26](</home/liam/devel/ci/CI-Marketplace/apps/audiobookshelf/docker-compose.json:26>); [reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1498](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-06-2026-12-18/script-snapshot.json:1498>); [/home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:1627](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/frames.json:1627>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Harpreet carries the Core inside | Setup / family context | Harpreet | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the named arrival and credenza destination. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Harpreet | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep both people’s participation and the existing product-content verification scope. |
| 03 `ftue-plug-in` | Plug it in | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the named setup and wake emphasis. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Jaswinder | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the phone controls and named action. |
| 05 `ftue-pick` | Pick the first agent and apps | [Immich](https://hub.ci.computer/store/immich), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the choices and installation disclosure; correct the author note rather than inventing a missing UI failure. |
| 06 `ftue-hello` | Cumin says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Jaswinder | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use an unnamed functional greeting and preserve Jaswinder, approval/speaker IDs and the existing transit note. |
| 07 `living-parade` | The spring parade plays again | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Harpreet | stream your own movies, shows and music to every screen in the house | The salon and reading lounge; wide view of mid century sofa | mid century sofa; caption navigation only | Verify | Keep his own video and visiting friend; scope compatible playback and prepared media in concise notes. |
| 08 `reading-contacts` | Three anniversary cards to address | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Harpreet | your files, calendar and contacts on your own Core, synced to your devices | The salon and reading lounge; medium view of room | room; caption navigation only | Keep | Keep the address lookup and sharing premise; do not add automatic contact discovery or mailed-card services. |
| 09 `reading-papers` | Harpreet’s apprenticeship certificate | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Jaswinder | scan and file your paperwork; it reads every page, tags it and makes it searchable | The salon and reading lounge; close view of bookshelf | bookshelf; caption navigation only | Verify | Make the uploaded scan and Jaswinder’s text/tag check explicit, with short matching scope if retaining automation. |
| 10 `reading-lamp` | Reading light by nine | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Harpreet | control and automate your smart home from one place, locally | The salon and reading lounge; medium view of room | room; caption navigation only | Verify | Keep the routine, scope bulb compatibility/local setup and add no bridge, scene or energy claim. |
| 11 `reading-cumin` | Jaswinder answers the council | [Hermes](https://hub.ci.computer/store/ci-hermes) | Jaswinder | an agent that connects to chat apps, email and more from one self-hosted app | The salon and reading lounge; medium view of chaise lounge | chaise lounge; caption navigation only | Revise | Remove the persona while preserving supplied points, review/send and the disclosure. Do not imply automatic reading of letters or legal expertise. |
| 12 `reading-map` | Where will the footpath go? | [Linkwarden](https://hub.ci.computer/store/linkwarden) | Jaswinder | save web pages with a screenshot and PDF so they survive link rot | The salon and reading lounge; close view of bookshelf | bookshelf; caption navigation only | Keep | Keep the old-plan purpose. A concise human check of the saved map is useful; avoid a universal capture guarantee or a live public-site claim. |
| 13 `reading-vault` | A sign-in for the plumber’s site | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Jaswinder | store every password in a vault you host; works with the Bitwarden apps | The salon and reading lounge; medium view of room | room; caption navigation only | Verify | Make the shared item/access context explicit, retain the server/client product distinction and correct only the stale room note. |
| 14 `living-week` | A quiet morning to plan | [Super Productivity](https://hub.ci.computer/store/super-productivity) | Jaswinder | plan your day, track time and run a Pomodoro timer | The salon and reading lounge; medium view of modular sectional | modular sectional; caption navigation only | Keep | Keep the breathing space between tasks and existing app comparison. |
| 15 `dining-ledger` | Sorting the monthly water bill | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Jaswinder | track accounts, budgets, bills and savings goals, with rules that sort your transactions | The dining hall; close view of oval dining table | oval dining table; caption navigation only | Keep | Keep the manual entry and configured rule; categorizes the entry is optional clarity if tightening wording. |
| 16 `kitchen-list` | Mint for lunch with friends | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Harpreet | a shared grocery list, recipe book, meal planner and expense tracker for the household | Harpreet’s kitchen; medium view of breakfast bar | breakfast bar; caption navigation only | Keep | Keep the friends, ingredient and shared list without a literal seating-capacity objection. |
| 17 `kitchen-recipe` | The dal he never wrote down | [BookStack](https://hub.ci.computer/store/bookstack) | Harpreet | write a wiki or a set of manuals in books, chapters and pages, with search and history | Harpreet’s kitchen; close view of sink run | sink run; caption navigation only | Keep | Keep the measured steps and gift of a reproducible recipe to Jaswinder. |
| 18 `kitchen-fridge` | One calendar replaces three | [Baikal](https://hub.ci.computer/store/baikal) | Jaswinder | a small CalDAV and CardDAV server for your calendars and contacts | Harpreet’s kitchen; close view of fridge | fridge; caption navigation only | Verify | Name her manual entry and the connected shared calendar; keep both existing dates and no invitation workflow. |
| 19 `kitchen-range` | Cardamom drafts while the pot simmers | [Hermes](https://hub.ci.computer/store/ci-hermes) | Harpreet | an agent that connects to chat apps, email and more from one self-hosted app | Harpreet’s kitchen; medium view of range | range; caption navigation only | Revise | Use the unnamed agent and retain the supplied notes, local-model boundary, review/send and existing disclosure. |
| 20 `garden-planters` | Rain after the watering | [Logseq](https://hub.ci.computer/store/logseq), [HortusFox](https://hub.ci.computer/store/hortusfox) | Harpreet | write a private knowledge base and daily journal in plain Markdown files | Out by the water; close view of planter | planter; caption navigation only | Keep | Keep the two manual records and do not invent a rain gauge, sensor or app connector. |
| 21 `garden-cabana` | Garlic and a book club novel | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Jaswinder | listen to your audiobooks and podcasts, and pick up where you left off on any device | Out by the water; wide view of bench | bench; caption navigation only | Verify | Keep the bench-caption premise and both partners, correct the internal note and scope prepared compatible audio playback/progress. |
| 22 `bedroom-trip` | Jaswinder logs flights to her sister | [AirTrail](https://hub.ci.computer/store/airtrail) | Jaswinder | log your flights and see your whole travel history on a world map | Upstairs, the primary suite; close view of vanity desk | vanity desk; caption navigation only | Keep | Keep the manual historical entries and named location. |
| 23 `bedroom-prints` | The wedding album is coming apart | [Immich](https://hub.ci.computer/store/immich) | Harpreet | back up, search and organise your family photos and videos | Upstairs, the primary suite; wide view of upholstered bed | upholstered bed; caption navigation only | Verify | Name uploaded scans, organization/checking and the supported search scope; preserve the existing start-up note and app mapping. |
| 24 `outro-street` | A recipe worth keeping | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the named recap and film flag; change closing.body separately. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Harpreet carries the Core inside

`ftue-delivery` · **Keep**

**Current caption:** The Companion Core waits in a parcel at the top of the front steps. Harpreet carries it to the Hearth Salon credenza.

| Check | Assessment |
| --- | --- |
| Character | Harpreet carrying the parcel fits the shared setup; retirement does not require reducing his agency. |
| App | Core arrival is authored product setup, not app-operation evidence. |
| Scene | The raised entry and Hearth Salon credenza are supported by house/plan and sheets. |
| Issue | No contradiction; neither a parcel nor people need to be rendered. |
| Recommendation | Keep the named arrival and credenza destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Jaswinder reads the guide aloud while Harpreet lifts the Core out.

| Check | Assessment |
| --- | --- |
| Character | Jaswinder reading while Harpreet unpacks is a warm shared action. |
| App | Box contents remain a product-source assumption rather than an independent hardware check here. |
| Scene | Sheets show the Core on the credenza. |
| Issue | Loose accessories are narrated, not proven by the still. |
| Recommendation | Keep both people’s participation and the existing product-content verification scope. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/02-mobile.jpg>) |

### 03 · Plug it in

`ftue-plug-in` · **Keep**

**Current caption:** Harpreet plugs in the cable, and Jaswinder presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Harpreet plugs in and Jaswinder presses the button. |
| App | Network startup is the onboarding premise. |
| Scene | The Core/credenza view fits; it is not an electrical or network test. |
| Issue | First run is a phase label, so the body may name people without member attribution. |
| Recommendation | Keep the named setup and wake emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** On the sofa, Jaswinder joins the Core’s own network from her phone’s Wi-Fi settings, then picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Jaswinder performs the phone setup herself. |
| App | The existing phone rows describe the connection sequence. |
| Scene | The sofa/narrated phone and nearby Core are coherent; a visible handset is not required. |
| Issue | No live Wi-Fi connection is established by the card. |
| Recommendation | Keep the phone controls and named action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Jaswinder picks Hermes, and the couple add Immich and KitchenOwl. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | The couple choose photo and cooking tools that fit their later tasks. |
| App | Hermes, Immich and KitchenOwl have distinct roles. |
| Scene | The Core/phone card provides setup context. |
| Issue | The authored note is installation/internet, not the Immich first-start note described later in author notes. |
| Recommendation | Keep the choices and installation disclosure; correct the author note rather than inventing a missing UI failure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/05-mobile.jpg>) |

### 06 · Cumin says hello

`ftue-hello` · **Revise**

**Current caption:** Jaswinder sends a greeting to Cumin, the agent she named. Cumin replies from the Core through her chat service.

**Agent dialogue (current source):** Hello, Jaswinder. I am Cumin. What shall we start with?

| Check | Assessment |
| --- | --- |
| Character | Jaswinder initiating the conversation fits; the invented digital identity is unnecessary. |
| App | Hermes messaging fits, and chosen chat-service transit is already disclosed. |
| Scene | Core framing fits; the generic badge does not remove the caption/dialogue name. |
| Issue | Personal-agent name, naming backstory and spoken self-identification remain; selected for the film. |
| Recommendation | Use an unnamed functional greeting and preserve Jaswinder, approval/speaker IDs and the existing transit note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/06-mobile.jpg>) |

### 07 · The spring parade plays again

`living-parade` · **Verify**

**Current caption:** A visiting friend missed the spring parade, so Harpreet plays his own video. Jellyfin serves it from the Core to the tablet in his hand.

| Check | Assessment |
| --- | --- |
| Character | Sharing his own parade video with a friend fits Harpreet’s hosting. |
| App | Jellyfin can serve prepared personal media to a compatible tablet client. |
| Scene | The Hearth Salon sofa fits. No wall TV or rendered tablet is required for the narrated handheld viewing. |
| Issue | The source-file/client setup is untested, and the inherited every-screen capability is too broad. |
| Recommendation | Keep his own video and visiting friend; scope compatible playback and prepared media in concise notes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/07-mobile.jpg>) |

### 08 · Three anniversary cards to address

`reading-contacts` · **Keep**

**Current caption:** Harpreet has three anniversary cards to post. At the coffee table, he looks up each address in the Nextcloud contacts he shares with Jaswinder.

| Check | Assessment |
| --- | --- |
| Character | Addressing anniversary cards is a concrete shared social routine. |
| App | Nextcloud contacts and a shared address book fit; this is manual lookup, not automated mailing. |
| Scene | The actual coffee-table/Salon context is visible. |
| Issue | The source already says the contacts are shared. Actual Contacts app/address-book setup was not tested. |
| Recommendation | Keep the address lookup and sharing premise; do not add automatic contact discovery or mailed-card services. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/08-mobile.jpg>) |

### 09 · Harpreet’s apprenticeship certificate

`reading-papers` · **Verify**

**Current caption:** Jaswinder scans Harpreet’s old certificate into Paperless-ngx. It reads and tags the scan on the Core so she can search the text.

| Check | Assessment |
| --- | --- |
| Character | Preserving Harpreet’s certificate is consistent with Jaswinder’s established paperwork role. |
| App | Paperless supports scan OCR and configured matching; useful automatic tagging is setup-dependent. |
| Scene | The bookshelf is context, not scanning hardware or a live OCR demonstration. |
| Issue | No confirmed unsupported feature; the actual upload, recognized text and matching outcome are unverified. |
| Recommendation | Make the uploaded scan and Jaswinder’s text/tag check explicit, with short matching scope if retaining automation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/09-mobile.jpg>) |

### 10 · Reading light by nine

`reading-lamp` · **Verify**

**Current caption:** Jaswinder reads at nine every morning. Harpreet sets Home Assistant to switch on the floor lamp’s Wi-Fi bulb just before she sits down.

| Check | Assessment |
| --- | --- |
| Character | Harpreet preparing light for Jaswinder’s reading is specific care and a plausible practical task. |
| App | Home Assistant scheduling fits a compatible configured network bulb. |
| Scene | Full desktop 10 shows the Reading Lounge context; the house includes its floor lamp. Its smart internals need not be modelled. |
| Issue | Wi-Fi alone does not certify the intended local integration. |
| Recommendation | Keep the routine, scope bulb compatibility/local setup and add no bridge, scene or energy claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/10-mobile.jpg>) |

### 11 · Jaswinder answers the council

`reading-cumin` · **Revise**

**Current caption:** The council’s river path letter needs an answer. Jaswinder gives Cumin three points, and Cumin drafts it on the Core’s local model. Jaswinder reads it, then sends it herself.

**Agent dialogue (current source):** The draft is ready. Please read every line before you send it.

| Check | Assessment |
| --- | --- |
| Character | Jaswinder supplies three points, checks the result and sends the council response herself. |
| App | Hermes drafting on the chosen local backend is supported in the package. The existing chat-service note is present in the exact standalone part. |
| Scene | The Reading Lounge chaise fits the letter task; no rendered person or email app is needed. |
| Issue | The personal agent identity remains. No missing-transit-note issue was found. |
| Recommendation | Remove the persona while preserving supplied points, review/send and the disclosure. Do not imply automatic reading of letters or legal expertise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/11-mobile.jpg>) |

### 12 · Where will the footpath go?

`reading-map` · **Keep**

**Current caption:** Jaswinder saves the council’s route map in Linkwarden. When the revised plan arrives, she can check where the old path crossed the river.

| Check | Assessment |
| --- | --- |
| Character | Comparing an old and revised river-path proposal gives Jaswinder a concrete reason to preserve a page. |
| App | Linkwarden’s saved-page/archive purpose fits the Raindrop.io comparison. |
| Scene | The bookshelf/Reading Lounge view supports digital reference work. |
| Issue | The actual archived map’s completeness, especially an interactive page, is untested; this is not evidence that the feature fails. |
| Recommendation | Keep the old-plan purpose. A concise human check of the saved map is useful; avoid a universal capture guarantee or a live public-site claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/12-mobile.jpg>) |

### 13 · A sign-in for the plumber’s site

`reading-vault` · **Verify**

**Current caption:** Jaswinder saves their sign-in for the plumber’s website in VaultWarden on the Core. Harpreet finds it through the Bitwarden apps on his phone.

| Check | Assessment |
| --- | --- |
| Character | A plumber’s shared household sign-in is relevant to both partners. |
| App | VaultWarden and compatible clients fit when sharing/access is configured. |
| Scene | Full desktop 13 shows the Garden Room, not the Bay Seat claimed by an author note. The caption itself names no conflicting room. |
| Issue | The shared context and phone’s server route need scope; current retrieval is not demonstrated. |
| Recommendation | Make the shared item/access context explicit, retain the server/client product distinction and correct only the stale room note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/13-mobile.jpg>) |

### 14 · A quiet morning to plan

`living-week` · **Keep**

**Current caption:** On the Garden Room sofa, Jaswinder plans her morning in Super Productivity. She leaves half an hour between the council letter and the club accounts.

| Check | Assessment |
| --- | --- |
| Character | A quiet gap between correspondence and club accounts fits Jaswinder’s described planning routine. |
| App | Super Productivity suits task planning and time allocation; no billing/business system is implied. |
| Scene | The Garden Room sectional is visible and matches the caption. |
| Issue | The club-accounts mention is authored; it does not require a new profession or commercial-business label. |
| Recommendation | Keep the breathing space between tasks and existing app comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/14-mobile.jpg>) |

### 15 · Sorting the monthly water bill

`dining-ledger` · **Keep**

**Current caption:** At the oval table, Jaswinder enters the water bill in Firefly III. A rule she set sorts the payment for her.

| Check | Assessment |
| --- | --- |
| Character | Entering a household water bill fits ordinary household bookkeeping. |
| App | Firefly III supports categorization rules; the source explicitly says she set one and enters the bill. |
| Scene | The oval dining table is visible. |
| Issue | Sorting the entry is not a claim to pay a bill, import a bank feed or give advice. |
| Recommendation | Keep the manual entry and configured rule; categorizes the entry is optional clarity if tightening wording. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/15-mobile.jpg>) |

### 16 · Mint for lunch with friends

`kitchen-list` · **Keep**

**Current caption:** Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint.

| Check | Assessment |
| --- | --- |
| Character | Harpreet plans lunch for friends and Jaswinder adds mint; both participate. |
| App | KitchenOwl’s shared list fits the grocery task. |
| Scene | The actual breakfast bar and stools support the scene. |
| Issue | The story does not say every guest must sit at the visible bar or one table. No grocery ordering or saving is claimed. |
| Recommendation | Keep the friends, ingredient and shared list without a literal seating-capacity objection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/16-mobile.jpg>) |

### 17 · The dal he never wrote down

`kitchen-recipe` · **Keep**

**Current caption:** Harpreet has cooked his dal by feel for decades. At the counter he measures each spice and writes the steps in BookStack. Now Jaswinder can cook it.

| Check | Assessment |
| --- | --- |
| Character | Recording his established dal recipe gives Harpreet a reason to measure and share his method. |
| App | BookStack can hold an ordinary recipe page within its books/chapters/pages structure. |
| Scene | The kitchen counter supports the preparation context; every spice container need not be visible. |
| Issue | The dish and decades of cooking are authored interests, not grounds to infer heritage. It is not a wiki-to-appliance integration. |
| Recommendation | Keep the measured steps and gift of a reproducible recipe to Jaswinder. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/17-mobile.jpg>) |

### 18 · One calendar replaces three

`kitchen-fridge` · **Verify**

**Current caption:** Jaswinder takes three calendars off the fridge. Baikal syncs the window cleaner’s next visit and the weekend lunch date to both phones.

| Check | Assessment |
| --- | --- |
| Character | Replacing scattered schedules with shared dates fits Jaswinder’s organizer role. |
| App | Baikal provides sync; a calendar client is the date-entry interface. |
| Scene | Full desktop 18 shows the fridge. Removing narrated calendars can leave it bare; their absence is not a prop contradiction. |
| Issue | The manual date-entry/client step is omitted, not a confirmed inability to sync. |
| Recommendation | Name her manual entry and the connected shared calendar; keep both existing dates and no invitation workflow. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/18-mobile.jpg>) |

### 19 · Cardamom drafts while the pot simmers

`kitchen-range` · **Revise**

**Current caption:** Between stirs, Harpreet types Cardamom a note on who is bringing what. Cardamom drafts the group message on the Core’s local model, and Harpreet reads it and sends it himself.

**Agent dialogue (current source):** The message is ready. Read it first, then send it yourself.

| Check | Assessment |
| --- | --- |
| Character | Harpreet supplies notes between stirs, reviews the draft and sends it; this fits his lunch-hosting purpose. |
| App | Hermes drafting from typed notes is bounded, with chat transit already disclosed. |
| Scene | The range and simmering-pot context fit narrated cooking; no live chat operation is shown. |
| Issue | Personal agent name remains in title/body; the human checks and note are sound. |
| Recommendation | Use the unnamed agent and retain the supplied notes, local-model boundary, review/send and existing disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/19-mobile.jpg>) |

### 20 · Rain after the watering

`garden-planters` · **Keep**

**Current caption:** Rain starts just as Harpreet finishes watering the planters. He logs the watering in HortusFox and records the rainfall in his Logseq journal.

| Check | Assessment |
| --- | --- |
| Character | Watering and recording unexpected rain give Harpreet a concrete garden routine. |
| App | HortusFox holds plant-care history; Logseq holds a separate journal note. No automatic synchronization is claimed. |
| Scene | The aerial outdoor frame and house contain planters. Rain can be narrated without a rendered weather animation. |
| Issue | No numerical rainfall measurement or weather-service integration is asserted. Actual journal file setup remains untested. |
| Recommendation | Keep the two manual records and do not invent a rain gauge, sensor or app connector. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/20-mobile.jpg>) |

### 21 · Garlic and a book club novel

`garden-cabana` · **Verify**

**Current caption:** On the garden bench, Harpreet peels garlic beside Jaswinder. She listens to her book club novel in Audiobookshelf, which saves her place.

| Check | Assessment |
| --- | --- |
| Character | Peeling garlic beside Jaswinder while she listens is warm shared leisure/preparation. |
| App | Audiobookshelf fits a prepared audiobook and per-user progress; library/client setup remains Verify. |
| Scene | The bake resolves to a garden bench, matching the caption. Full desktop/mobile 21 show pool-side wall/steps, with the bench not visually legible in these crops; this limits visual confirmation, not proof of a wrong narrated location. |
| Issue | The cabana-sofa author note is stale. The any-device capability is unbounded; no missing-person/garlic-prop or inaccessible-footer defect is inferred. |
| Recommendation | Keep the bench-caption premise and both partners, correct the internal note and scope prepared compatible audio playback/progress. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/21-mobile.jpg>) |

### 22 · Jaswinder logs flights to her sister

`bedroom-trip` · **Keep**

**Current caption:** At the Dressing Room vanity, Jaswinder logs last year’s flights to her sister. Each one joins the travel history AirTrail keeps on the Core.

| Check | Assessment |
| --- | --- |
| Character | Logging past visits to her explicitly named sister fits Jaswinder’s trips/plans; no destination or cultural history is inferred. |
| App | AirTrail’s history/logbook target fits last year’s flights and the narrow Flighty comparison. |
| Scene | The Dressing Room vanity is visible in both sheets and matches the resolved desk. |
| Issue | The text does not promise live flight status, delay alerts or automatic itinerary import. |
| Recommendation | Keep the manual historical entries and named location. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/22-mobile.jpg>) |

### 23 · The wedding album is coming apart

`bedroom-prints` · **Verify**

**Current caption:** The wedding album is falling apart. Harpreet chooses Immich over Google Photos for the scans. He can search every page on the Core.

| Check | Assessment |
| --- | --- |
| Character | Preserving a deteriorating wedding album is a strong shared personal motivation. |
| App | Immich supports photo organization/search, including OCR in current documentation; actual imported/indexed scans and pinned features are unverified. |
| Scene | Full desktop 23 shows the Primary Suite bed. The album/scans can be narrated personal materials without rendering them. |
| Issue | Every-page search is insufficiently scoped; the first-start note is already present in source and cut. |
| Recommendation | Name uploaded scans, organization/checking and the supported search scope; preserve the existing start-up note and app mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/23-mobile.jpg>) |

### 24 · A recipe worth keeping

`outro-street` · **Keep**

**Current caption:** The Companion Core in the salon holds the wedding photos and Harpreet’s first written recipe for dal.

| Check | Assessment |
| --- | --- |
| Character | Wedding photos and Harpreet’s written recipe connect shared memories with everyday care. |
| App | The recap repeats existing media/recipe uses and adds no app. |
| Scene | The exterior closes the villa tour coherently. |
| Issue | Named humans are valid in an outro; the separate closing instruction needs alignment. |
| Recommendation | Keep the named recap and film flag; change closing.body separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/screenshots/gill/24-mobile.jpg>) |

## Closing review

**Current closing:** Your albums, bills and recipes can live on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** Configured CTA and both ads say See Companion Core → https://ci.computer/core. The authored closing instead instructs viewers to browse the Hub store and pick apps. Additional shared alternatives/download controls do not change this source destination.

**Recommendation:** Invite viewers to explore Companion Core for their own shared photos, recipes, bills and routines. Preserve label/URL and controls; leave the signoff to the engine.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · A sign-in for the plumber’s site

`gill-scene-01-reading-vault` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| reading-vault | Jaswinder saves their sign-in for the plumber’s website in VaultWarden on the Core. Harpreet finds it through the Bitwarden apps on his phone. | VaultWarden, alternative to LastPass | — |

**Issue:** The household retrieval purpose fits. The exact single part has note:null and leaves shared access/client setup implicit.

**Recommendation:** Clarify the shared context and retain the server/client distinction and existing LastPass comparison; no third chip or operation claim.

### 02 · Sorting the monthly water bill

`gill-scene-02-dining-ledger` · 15.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-ledger | At the oval table, Jaswinder enters the water bill in Firefly III. A rule she set sorts the payment for her. | Firefly III, alternative to YNAB | — |

**Issue:** A manually entered water bill and an explicitly configured rule fit ordinary Firefly bookkeeping at the visible oval table.

**Recommendation:** Keep the entry and category/rule purpose, narrow YNAB comparison and existing download CTA. Do not convert this into bank payment automation.

### 03 · Mint for lunch with friends

`gill-scene-03-kitchen-list` · 15.00 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-list | Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint. | KitchenOwl | — |

**Issue:** Both partners contribute to a specific lunch list at the actual breakfast bar. One KitchenOwl chip and no replacement-service claim are appropriate.

**Recommendation:** Keep the friends, mint addition, Core CTA and fictional/scripted disclosures.

### 04 · The wedding album is coming apart

`gill-scene-04-bedroom-prints` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bedroom-prints | The wedding album is falling apart. Harpreet chooses Immich over Google Photos for the scans. He can search every page on the Core. | Immich, alternative to Google Photos | The first start takes a while. |

**Issue:** The exact part already includes the first-start note. Search every page needs import/indexing/search scope, not an assertion that Immich lacks OCR.

**Recommendation:** Keep the album purpose, clarify uploaded page files and available search, and retain the start-up disclosure and download CTA.

### 05 · The spring parade plays again

`gill-scene-05-living-parade` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-parade | A visiting friend missed the spring parade, so Harpreet plays his own video. Jellyfin serves it from the Core to the tablet in his hand. | Jellyfin, alternative to Plex | — |

**Issue:** The part correctly names Harpreet’s own video and handheld tablet, not a missing wall TV.

**Recommendation:** Keep the friend and parade replay; scope the inherited compatible-device/library boundary without claiming a recorded session.

### 06 · Three anniversary cards to address

`gill-scene-06-reading-contacts` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| reading-contacts | Harpreet has three anniversary cards to post. At the coffee table, he looks up each address in the Nextcloud contacts he shares with Jaswinder. | Nextcloud, alternative to iCloud | — |

**Issue:** Manual address lookup in an explicitly shared contact book fits the anniversary-card purpose and coffee-table context.

**Recommendation:** Keep the shared Nextcloud-contact premise and iCloud comparison; do not add automatic mailing or address scraping.

### 07 · Harpreet’s apprenticeship certificate

`gill-scene-07-reading-papers` · 15.47 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| reading-papers | Jaswinder scans Harpreet’s old certificate into Paperless-ngx. It reads and tags the scan on the Core so she can search the text. | Paperless-ngx, alternative to Evernote | — |

**Issue:** Paperless scan/OCR/classification is supported, but the actual text and tag result are not established. The exact part has note:null.

**Recommendation:** Name upload and Jaswinder’s text/tag check or briefly qualify configured matching; preserve the certificate, scene and Evernote comparison.

### 08 · Reading light by nine

`gill-scene-08-reading-lamp` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| reading-lamp | Jaswinder reads at nine every morning. Harpreet sets Home Assistant to switch on the floor lamp’s Wi-Fi bulb just before she sits down. | Home Assistant, alternative to Google Home | — |

**Issue:** The scheduled reading-light task fits; the single part does not establish smart-bulb compatibility or its local route.

**Recommendation:** Keep the nine-o’clock care and qualify a compatible configured network bulb. No new hardware, scene or energy claim is needed.

### 09 · Jaswinder answers the council

`gill-scene-09-reading-cumin` · 18.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| reading-cumin | The council’s river path letter needs an answer. Jaswinder gives Cumin three points, and Cumin drafts it on the Core’s local model. Jaswinder reads it, then sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The personal agent name remains. The exact part already carries the chat-service transit note and the end includes agent attribution.

**Recommendation:** Remove the persona while preserving Jaswinder’s supplied points, human read/send and existing disclosure. Its 18.27-second estimated plan is not an independent voiced 18-second master.

### 10 · Where will the footpath go?

`gill-scene-10-reading-map` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| reading-map | Jaswinder saves the council’s route map in Linkwarden. When the revised plan arrives, she can check where the old path crossed the river. | Linkwarden, alternative to Raindrop.io | — |

**Issue:** Saving the old public plan for comparison is a sound archive task, not a new council-site integration.

**Recommendation:** Keep the old-route motivation, Linkwarden/Raindrop.io chips and download CTA. A human check that the saved map is legible is useful.

## Character ads

### Harpreet · gill-harpreet

**Current hook:** Mint for lunch with friends

**Current captions:** Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint.

**Keep:** The current manifest selects kitchen-list alone: Sunday friends, a KitchenOwl list and Jaswinder’s mint addition. This fits the established host without invented cultural framing. Ready status and its estimated 15-second duration are not operation evidence.

**Recommendation:** Keep the shared grocery-list excerpt, one-app chip, existing Core CTA and fictional/scripted/stylised disclosures. Parent can regenerate from approved source; no independent media master is certified.

### Jaswinder · gill-jaswinder

**Current hook:** A sign-in for the plumber’s site

**Current captions:** Jaswinder saves their sign-in for the plumber’s website in VaultWarden on the Core. Harpreet finds it through the Bitwarden apps on his phone.

**Verify:** The actual cut selects reading-vault only. The household purpose is sound; shared access/client configuration remains unverified. Its 15.87-second timeline is estimated.

**Recommendation:** Clarify intentional shared access with a concise note while keeping VaultWarden, the compatible client and existing Core CTA. Do not claim a demonstrated credential retrieval.

## Short-film selection

**Revise:** The eight selected parts are ftue-delivery, ftue-plug-in, ftue-hello, reading-vault, dining-ledger, kitchen-list, bedroom-prints and outro-street. They give both partners active participation in setup, practical care and memories. The greeting persona and closing invitation need revision; sharing and scan-search setup remain Verify. The plan is 82.279 estimated seconds and 200 source speech words including the greeting, closing and engine signoff, not measured audio.

**Recommendation:** Keep selected IDs/order, spatial values and warm named setup/outro. Remove the agent identity, clarify shared-vault and scan-upload/search boundaries, and align the closing with Core. Preserve at most 215 spoken words, ideally at most 205; parent owns timing refresh and audiovisual verification. Do not infer new masters from these plans.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | The Companion Core waits in a parcel at the top of the front steps. Harpreet carries it to the Hearth Salon credenza. |
| ftue-plug-in | Harpreet plugs in the cable, and Jaswinder presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Jaswinder sends a greeting to Cumin, the agent she named. Cumin replies from the Core through her chat service. |
| reading-vault | Jaswinder saves their sign-in for the plumber’s website in VaultWarden on the Core. Harpreet finds it through the Bitwarden apps on his phone. |
| dining-ledger | At the oval table, Jaswinder enters the water bill in Firefly III. A rule she set sorts the payment for her. |
| kitchen-list | Eight friends are coming for Sunday lunch. Harpreet starts a KitchenOwl shopping list at the breakfast bar. Jaswinder adds mint. |
| bedroom-prints | The wedding album is falling apart. Harpreet chooses Immich over Google Photos for the scans. He can search every page on the Core. |
| outro-street | The Companion Core in the salon holds the wedding photos and Harpreet’s first written recipe for dal. |

## Recommended next update

- Apply gill-01 throughout companion metadata and all greeting/task prose, retaining functional jobs/limits, human names and stable legacy IDs. Keep real food/spice references and the existing affectionate family participation.
- Scope scan import, indexing/search and checked document tags (gill-02/-03) without saying current Immich cannot perform OCR or requiring a new scanner prop.
- Make intentional vault sharing/client access and manual calendar entry explicit (gill-04/-05), with concise notes for configured clients. Add no account-sharing shortcut, new app metadata, invitation or email workflow.
- Scope the compatible network bulb and media/client boundaries (gill-06/-09) without inventing bridges, rendered controls, outside subscriptions or energy savings.
- Align the closing with its protected Core button (gill-07) and correct the internal bench/Garden Room mappings, disclosure placement and media-status note (gill-08). Preserve the sound narrated bench scene and existing anchor.
- Retain the manual address lookup, independent planning, bookkeeping rule, recipe writing, garden records and historical flight entries. Avoid new cultural biographies, age stereotypes, commercial roles or clinical claims.
- Parent should regenerate all ten exact scene plans, both actual character ads and selected film timing after approved copy. Preserve apps, service chips, scenes, control structures, spatial paths and existing disclosures; no audiovisual approval is inferred from this review.

## Product evidence

- [Immich: current search modes and indexing](https://docs.immich.app/features/searching/): Current documentation includes metadata/contextual search and OCR text in images, with background processing/configuration. Immich must not be described as categorically lacking OCR. This does not establish the pinned release’s enabled features, imported album scans, completed indexing or exhaustive recognition of every page.

- [Paperless-ngx: matching tags and trained automatic matching](https://docs.paperless-ngx.com/advanced_usage/): The primary documentation excerpt describes configured matching rules and automatic matching learned from existing tagged documents. This supports classification as a configured feature, not guaranteed useful tagging of any newly uploaded certificate. It is separate from optional LLM-based features.

- [Vaultwarden: unofficial compatible server and organizations](https://github.com/dani-garcia/vaultwarden): Vaultwarden is an unofficial Bitwarden-compatible server supporting clients and organizational sharing. It is not the official Bitwarden server. The family’s particular server route, accounts, sharing permissions and mobile sync were not tested.

- [Bitwarden: sharing vault items](https://bitwarden.com/help/sharing/): Shared items require an intended shared vault/collection or folder and appropriate member access. Merely saving to a personal vault does not grant another person access. Current client terminology/features must still be checked against the pinned compatible server.

- [Baikal: server and calendar clients](https://sabre.io/baikal/): Baikal serves calendars and contacts through CalDAV/CardDAV with compatible clients. It does not itself transcribe fridge calendars or establish phone-client configuration. No invitation or email-delivery workflow is implied by this source.

- [Home Assistant: local operation and device dependencies](https://www.home-assistant.io/faq/works-without-internet/): Home Assistant can operate locally, but a device using a vendor cloud can retain that dependency. Wi-Fi alone does not establish a local-control integration. This supports a compatible configured bulb, not proof that this household lamp has one.

- [AirTrail: personal flight-history system](https://github.com/johanohly/AirTrail): The project’s personal flight-tracking purpose supports logging past trips and travel history. Together with the Hub package description, this fits the narrow Flighty comparison here; it does not establish live flight notifications, a travel feed or actual imported household records.

## Limits

- Read-only review covered all 24 authored stops, chapters, tagline/story, ages/roles/work, companion jobs/limits/personas, three say lines, hidden capabilities, six author notes and closing. Current source has no family.day, profile bios or detail panels; none were invented.
- Reviewed the actual valleyview house and its plan’s rooms, hero credenza, levels, entry and seating, plus every locked pose and track statistics. Source, bake and house/plan hashes matched supplied Batch 06 inputs; snapshot beat bodies matched authored captions. The bake reports estimated durations and voiceSha:null.
- Inspected both fresh sheets at /home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/gill-desktop.jpg and gill-mobile.jpg. Also inspected full desktop frames 10, 13, 18, 21 and 23 and full mobile 21 for reading-light context, actual room mapping, fridge calendars, bench-view limits and album context.
- The supplied frames.json covers every stop at 1280×720 and 390×844 (48 frames), with no page overflow, no reported target overlap, no demo pins and no More panels. Some bounded cards can scroll; an initial footer crop is not by itself inaccessible copy. Verdicts were assigned independently of automation statuses.
- The bench is not visually legible in full frame 21, although the bake resolves a bench matching the narrated caption. Its view is largely pool wall/steps. This limits prop/geometry confirmation; it does not justify moving the story to a different sofa or requiring rendered people, garlic or playback.
- Narrated tablets, phones, certificates, removed calendars, rain and album pages need not be animated or all visible. The camera is not proof of network-device internals or live app operation. No dedicated app/prop demo is present.
- Reviewed all ten exact cuts with actual part notes/chips and end disclosures, both current ads (matching character-ads-source.json), and the eight selected film parts. These are derived scripts/plans, not ten independent voiced 18-second masters. Existing-media.json is empty; parent reports no matching local MP4/WebM and no new renders are in batch scope.
- Relevant catalog/app-media and sibling packages were inspected for inference wiring, OCR/classification, compatible vault clients, Baikal, network-device constraints, media/library mounts, plant/journal storage, bookkeeping and flight history. Accepted app-media exists for some welcome/dashboard views; many selected apps have shot:null. This does not establish absence of all historical raw screenshots or demonstrate family tasks.
- Seven focused primary sources support disputed features and target fit. Paperless matching information was available through the primary indexed documentation excerpt even though a direct fetch failed; this is not a claim that the documentation URL is broken. Catalog and pinned package versions can differ.
- No installed apps, accounts, models, files, libraries, device integrations or notifications were operated/configured. Retained Verify questions include the exact Immich feature/index state, certificate matching, shared vault/client route, calendar clients, local bulb integration and prepared media/client progress. Do not treat unverified setup as a product failure.
- Other sound tasks still assume normal setup: a shared Nextcloud address book, completed Linkwarden archive capture, a saved Logseq graph, prepared Audiobookshelf files and manually entered AirTrail history. No cross-app automatic integration, blanket privacy, bank payment, medical advice, health outcome or invented savings was established.
- The construction cost-reference is illustrative building context, not app savings or this household’s budget. No new cost comparison is recommended. All service comparisons stay within the authored mappings.
- No Batch 06 shared-findings.json was present when the audit was assembled. Parent owns shared findings, coverage/provenance, formatting, packet exports, source verification and final link checks.
- Only this Gill audit JSON was written in phase two. Salazar source and its saved resolutions were frozen after validation; any later parent refinements are outside this audit’s edits.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/gill-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 06 before copy update/contact-sheets/gill-mobile.jpg>)
