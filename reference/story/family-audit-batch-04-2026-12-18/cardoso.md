> Historical audit: recommendations were implemented in the [Batch 04 copy update](../family-copy-update-batch-04-2026-12-18/cardoso.md). Images below preserve the pre-update state; the current Desktop Batch 04 folder contains the revised copy.

# Cardoso · Grey Starter Cottage · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 24 authored stops, the three members and two agent configurations, all dialogue, capabilities, author notes and closing, ten derived scene scripts, three current character-ad plans and the eight-beat film selection. The loving family premise fits: Beatriz coordinates charity volunteers, Tiago manages home and school arrangements, and six-year-old Leo enjoys stories, puzzles, cooking with an adult and garden discoveries. The main changes concern digital personas, audio and photo handoffs, explicit password sharing, bounded configuration claims and the closing destination. Both contact sheets and selected full frames were inspected independently of automation verdicts. bedroom-rota is indoors at the family bedroom desk, with the garden beyond the glazing; it is not a terrace or rooftop scene.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Grey Starter Cottage |
| Family / source variant | Cardoso · cardoso |
| Estimated construction comparison | $200,000; approximately 115 m² / 1,241 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two parents, a six-year-old and one Companion Core in a small cottage. |
| Current family introduction | Beatriz coordinates a local charity from the desk in the family bedroom. Tiago stays home with Leo, who is six. One Companion Core serves the whole cottage. |
| Source | [content/families/cardoso.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json) |
| Camera lock | [content/families/cardoso.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=starter18k&family=cardoso) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Beatriz | 33 / parent | charity coordinator | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Tiago | 35 / parent | at home with Leo | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Leo | 6 / child | infant school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The established occupations and ages motivate the actions without cultural assumptions, income claims or stereotypes. Both parents contribute, and adult participation supports Leo's activities.
- The snail thread connects Tiago's invented story, Leo's tent play, Tiago recording his own voice and a garden discovery. The AudioMass recording is a sensible separate example, not evidence of voice cloning or an asserted Kokoro integration.
- Obsidian notes are explicitly copied into a message and Beatriz checks and sends the resulting draft. Planka supplies a distinct, manually maintained rota board; no automatic synchronization is claimed.
- Grocy supplies the pantry count, KitchenOwl the shared shopping list and Yuvomi the family calendar. Their separate manual actions are coherent despite overlapping product features.
- BentoPDF is correctly described as running in the browser, and its author note avoids claiming that edited files are stored on the Core. Pi-hole is explicitly scoped to DNS and known domains, rather than every video advert or parental control.
- The loft bed, play tent, kitchen range, breakfast bar and fenced garden have real scene support. First-run family participation is valid; an unattributed First run header is a phase label, not an actor badge.
- Transport and installation disclosures exist in source. The exact scene-05 derived part also includes the chosen-chat-service note; this audit does not claim the renderer omitted it. No invented savings or total-cost comparison is needed.

## Findings and recommendations

### cardoso-01 · P1 · Both companion records; ftue-hello; bedroom-rota; kitchen-reply; inherited scene-05 and film narration

The source assigns two agents personal names and personality traits, then repeats those identities in a title, bodies and spoken introduction. The generic rendered 'with the agent' badge does not remove the named copy visible in the captures or inherited by plans.

**Recommendation:** Remove companion name and personality fields and replace every prose identity with an operational agent reference. Retain Hermes as the product, human names, IDs, bounded drafting jobs, voice/runtime/memory settings and the read/check/send limits. Keep the volunteer and playdate motivations and human decisions; remove the self-naming introduction rather than giving the software a new persona.

**Evidence:** [content/families/cardoso.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:28>); [content/families/cardoso.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:31>); [content/families/cardoso.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:50>); [content/families/cardoso.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:53>); [content/families/cardoso.json:256](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:256>); [content/families/cardoso.json:262](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:262>); [content/families/cardoso.json:294](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:294>); [content/families/cardoso.json:739](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:739>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:242](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:242>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:483](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:483>)

### cardoso-02 · P2 · kitchen-reply local-model claim; both agent jobs and author notes

The playdate body positively attributes inference to the Core's local model. The inspected Hermes package supports a local backend and authorized messaging IDs, but also other providers; neither this household's selected backend nor both accounts' authorization is evidenced. This is an unverified configuration, not an established product failure. Existing transport notes already disclose the separate chat service.

**Recommendation:** Keep the draft/read/send workflow. Qualify local inference with concise configured-backend wording or a short author note, and retain the chosen-chat-service disclosure. Leave authorization for both parents and actual local inference under Verify; do not promise that charity or school messages never leave the home or imply direct access to their other apps.

**Evidence:** [content/families/cardoso.json:30](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:30>); [content/families/cardoso.json:38](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:38>); [content/families/cardoso.json:52](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:52>); [content/families/cardoso.json:60](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:60>); [content/families/cardoso.json:739](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:739>); [content/families/cardoso.json:743](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:743>); [content/families/cardoso.json:887](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:887>); [/home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15>); [/home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:60](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:60>)

### cardoso-03 · P2 · kids-snail; outro-street; author note; scene-02; Leo ad; film

Kokoro correctly reads Tiago's supplied story, but 'reads it aloud from the Core' leaves generation and audible playback collapsed together. The outro repeats the ambiguity, while the author note explicitly leaves the playback device unspecified. The tent is visible in both formats; there is no demonstrated audio output or evidence of a Core speaker. This is wording ambiguity, not proof that playback is impossible.

**Recommendation:** Make Tiago generate the story audio with Kokoro and play it for Leo through his existing phone/browser. Describe the Core's hosting or audio-generation role in the outro without assigning it a built-in speaker or unproved automatic archive. Keep Tiago as the story's author and preserve the distinct AudioMass recording example; update the contradictory omission in the author note.

**Evidence:** [content/families/cardoso.json:194](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:194>); [content/families/cardoso.json:453](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:453>); [content/families/cardoso.json:471](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:471>); [content/families/cardoso.json:607](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:607>); [content/families/cardoso.json:872](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:872>); [content/families/cardoso.json:886](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:886>); [/home/liam/devel/ci/CI-Marketplace/apps/kokoro/config.json:12](</home/liam/devel/ci/CI-Marketplace/apps/kokoro/config.json:12>); [/home/liam/devel/ci/CI-Marketplace/apps/kokoro/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/kokoro/docker-compose.json:6>); [content/story/ads.json:1839](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:1839>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:158](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:158>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:888](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:888>)

### cardoso-04 · P2 · kids-lamps capability/body/author note; scene-09

Both lamp types exist in the Kids Zone, but a saved Home Assistant scene requires compatible, configured light entities. The full frames focus on the children's table and blocks; they do not show a lamp changing state. The existing network-only note is useful but does not establish connectivity or local control for these particular lamps.

**Recommendation:** Retain Tiago helping Leo's puzzle and the two existing lamps. Scope the action to a scene for connected, configured lamps, with a concise note that compatibility and local integration need verification. Do not introduce a hub, Zigbee hardware, cloud-free guarantee or new demonstration. Keep the actual lamp setup under Verify.

**Evidence:** [content/families/cardoso.json:491](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:491>); [content/families/cardoso.json:509](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:509>); [content/families/cardoso.json:891](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:891>); [content/houses/starter18k.json:1371](</home/liam/devel/ci/CI-Virtual-Home/content/houses/starter18k.json:1371>); [content/houses/starter18k.json:1404](</home/liam/devel/ci/CI-Virtual-Home/content/houses/starter18k.json:1404>); [/home/liam/devel/ci/CI-Marketplace/apps/home-assistant/config.json:18](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/config.json:18>); [/home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:28](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:28>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:363](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:363>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:969](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:969>)

### cardoso-05 · P2 · bedroom-renewals capability/body; scene-01; Beatriz ad; film

Manual broadband renewal tracking is a good Wallos task and no savings are invented. A delivered reminder nevertheless requires a saved due date, lead time and configured notification route; entering a subscription alone is not evidence that those are ready. 'Every subscription' also obscures that these are records Beatriz adds.

**Recommendation:** Describe the household renewals Beatriz records and the reminder she sets. Keep the human choice about renewing, and retain the note about optional external logo requests. Verify notification settings/delivery separately; keep the Rocket Money comparison specific to tracking and reminders, without promising bank discovery, negotiation or cancellation.

**Evidence:** [content/families/cardoso.json:425](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:425>); [content/families/cardoso.json:435](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:435>); [content/families/cardoso.json:889](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:889>); [/home/liam/devel/ci/CI-Marketplace/apps/wallos/config.json:16](</home/liam/devel/ci/CI-Marketplace/apps/wallos/config.json:16>); [/home/liam/devel/ci/CI-Marketplace/apps/wallos/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/wallos/docker-compose.json:6>); [content/story/ads.json:1683](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:1683>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:128](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:128>)

### cardoso-06 · P2 · kitchen-vault

Saving a school sign-in in Beatriz's vault does not by itself make it visible in Tiago's Bitwarden client. The body omits the intentional sharing/access step. Vaultwarden supports it, but there is no evidence of a household organization/collection or clients connected to this server.

**Recommendation:** Say that Beatriz saves the school sign-in as a deliberately shared household entry that Tiago can access. Keep private/charity credentials outside that statement. Put server/client compatibility, shared access and sync under Verify in a concise note; do not suggest all passwords automatically become communal or add an interaction panel.

**Evidence:** [content/families/cardoso.json:696](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:696>); [content/families/cardoso.json:708](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:708>); [/home/liam/devel/ci/CI-Marketplace/apps/vaultwarden/config.json:17](</home/liam/devel/ci/CI-Marketplace/apps/vaultwarden/config.json:17>); [/home/liam/devel/ci/CI-Marketplace/apps/vaultwarden/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/vaultwarden/docker-compose.json:6>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:1455](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:1455>)

### cardoso-07 · P2 · garden-snail; scene-04; selected film beat

The physical snail becomes an album item without Tiago taking and adding its photograph. The prior garden-album move is plausible history, not a confirmed automatic integration; PhotoPrism's ordinary Takeout import does not automatically recreate Google album structures. Full frames show the rear patio, fence and planted borders, not a photographed snail or an app import.

**Recommendation:** Keep Leo's discovery and the existing garden. Make Tiago take and upload/add the snail photograph to their garden album. Describe the earlier move as importing selected garden pictures and organizing them locally if it remains necessary; do not imply live Google Photos sync or automatic album preservation. Leave the actual import and library state unverified.

**Evidence:** [content/families/cardoso.json:813](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:813>); [content/families/cardoso.json:892](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:892>); [/home/liam/devel/ci/CI-Marketplace/apps/photoprism/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/photoprism/config.json:15>); [/home/liam/devel/ci/CI-Marketplace/apps/photoprism/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/photoprism/docker-compose.json:6>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:212](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:212>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:1698](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/frames.json:1698>)

### cardoso-08 · P2 · closing.body versus closing.cta

The closing invites viewers to browse the Companion Hub store, but the unchanged button says See Companion Core and opens the Core hardware page. This is a confirmed copy/destination mismatch even though the app examples themselves fit.

**Recommendation:** Replace the store-browsing invitation with a succinct invitation to see the Companion Core and the household benefits just shown. Preserve the exact CTA label and destination. Do not add a price promise, inferred savings, universal privacy guarantee or the engine-supplied signoff.

**Evidence:** [content/families/cardoso.json:878](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:878>); [content/families/cardoso.json:880](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:880>); [content/families/cardoso.json:881](</home/liam/devel/ci/CI-Virtual-Home/content/families/cardoso.json:881>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Tiago finds the parcel waiting | Setup / family context | Tiago | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Retain the family participation and setup order; do not present the caption as a hardware demonstration. |
| 02 `ftue-unbox` | Leo carries the quick-start guide | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the human setup action and existing controls. |
| 03 `ftue-plug-in` | Leo presses the button | Setup / family context | Beatriz | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Retain the concise shared setup action. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Tiago | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the order and the existing phone instruction rows. |
| 05 `ftue-pick` | A planner and a shopping list | [Yuvomi](https://hub.ci.computer/store/yuvomi), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Beatriz | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the choices and sacred disclosure. Address actual messaging/model setup through cardoso-02 rather than rewriting warm setup participation. |
| 06 `ftue-hello` | Tuppence says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Beatriz | talks to you through the messaging platform you pick, on your Core | First run; medium view of core | core; caption navigation only | Revise | Use an unnamed agent and a short operational greeting. Preserve Beatriz, product naming, disclosure and IDs; scope setup in notes. |
| 07 `bedroom-rota` | Thursday’s rota needs a volunteer | [Obsidian](https://hub.ci.computer/store/obsidian), [Hermes](https://hub.ci.computer/store/ci-hermes) | Beatriz | keep notes in a vault on the Core | The family bedroom; medium view of core | core; caption navigation only | Revise | Replace the name with an operational agent reference and keep the copy/check/send action. Retain the chat note in the source and scene-05 part. |
| 08 `bedroom-story` | Leo’s place in the story | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Leo | listen to your audiobooks and podcasts, and pick up where you left off | The family bedroom; medium view of loft bed | loft bed; caption navigation only | Keep | Keep the resume task and loft-bed wording; retain the comparison only for hosting/listening to available files. |
| 09 `bedroom-forms` | Three scans become one form | [BentoPDF](https://hub.ci.computer/store/bentopdf) | Beatriz | a PDF toolkit that runs in your browser | The family bedroom; close view of headboard bed | headboard bed; caption navigation only | Keep | Keep the browser-processing wording and author note; do not broaden it to total offline operation or automatic server storage. |
| 10 `bedroom-shifts` | Thursday’s shift is covered | [Planka](https://hub.ci.computer/store/planka) | Beatriz | a real-time Kanban board for a team or a family project | The family bedroom; medium view of core | core; caption navigation only | Keep | Keep the manual board update and unresolved Saturday shift; do not force separate family examples into one day's timeline. |
| 11 `bedroom-renewals` | Is the broadband worth keeping? | [Wallos](https://hub.ci.computer/store/wallos) | Beatriz | track every subscription you pay for and get a reminder before it renews | The family bedroom; medium view of core | core; caption navigation only | Verify | Mention recording renewals and setting the reminder, preserve her decision, and verify the route separately. No saving figure or cancellation promise. |
| 12 `kids-snail` | A snail story in the tent | [Kokoro](https://hub.ci.computer/store/kokoro) | Leo | turn text into natural speech on your own Core | Leo’s play zone; medium view of play tent | play tent; caption navigation only | Revise | Have Tiago generate the audio and play it through his existing phone/browser, keeping his authorship and Leo's tent activity. |
| 13 `kids-lamps` | More light for Leo’s puzzle | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Leo | control and automate your smart home from one place, locally | Leo’s play zone; medium view of kids table | kids table; caption navigation only | Verify | Scope the wording to connected/configured lamps and retain actual scene/device verification as outstanding, without new hardware or interaction. |
| 14 `living-cartoon` | Tiago sets up Pi-hole | [Pi-hole](https://hub.ci.computer/store/pi-hole) | Tiago | block ads, trackers and bad domains on your network at the DNS level | The living room; medium view of mid century sofa | mid century sofa; caption navigation only | Keep | Keep the explicit router/DNS action and bounded blocking claim. Actual routing remains untested, without making that a product failure. |
| 15 `living-film` | Leo watches himself learn to walk | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Leo | stream your own movies, shows and music to every screen in the house | The living room; wide view of tv stand | tv stand; caption navigation only | Keep | Keep the own-home-video example; do not describe the capture as evidence of streaming or universal screen compatibility. |
| 16 `living-snail` | A voice for the snail | [AudioMass](https://hub.ci.computer/store/audiomass) | Tiago | edit audio in a browser tab | The living room; medium view of mid century sofa | mid century sofa; caption navigation only | Keep | Keep the separate recording vignette and explicit laptop download. |
| 17 `kitchen-list` | Milk and oat biscuits | [Grocy](https://hub.ci.computer/store/grocy), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Tiago | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep the pantry-to-list handoff and the existing with-app metadata/chips. |
| 18 `kitchen-week` | The school trip moves shopping day | [Yuvomi](https://hub.ci.computer/store/yuvomi) | Tiago | a family planner with a shared calendar, tasks, shopping, meals | The kitchen; medium view of breakfast bar | breakfast bar; caption navigation only | Keep | Keep the family coordination example in the tour, scene-03, Tiago ad and film. |
| 19 `kitchen-vault` | The school sign-in joins the vault | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Beatriz | store every password in a vault you host; works with the Bitwarden apps | The kitchen; medium view of counter run | counter run; caption navigation only | Revise | Explicitly choose a shared household entry and retain client/server/access verification in concise notes. No new panel or blanket communal-password claim. |
| 20 `kitchen-reply` | Tiago chooses which playdate to accept | [Hermes](https://hub.ci.computer/store/ci-hermes) | Tiago | talks to you through the messaging platform you pick, on your Core | The kitchen; medium view of counter run | counter run; caption navigation only | Revise | Use an unnamed drafting agent, preserve the choice and human review, and scope the selected local backend/authentication in concise notes. |
| 21 `kitchen-recipe` | Leo chooses supper from the book | [BookStack](https://hub.ci.computer/store/bookstack) | Leo | write a wiki or a set of manuals in books, chapters and pages, with search and history | The kitchen; close view of range | range; caption navigation only | Keep | Keep the shared cooking example and manual reading action. |
| 22 `garden-snail` | Leo spots a real snail | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Tiago | Browse and tag pictures in a photo library on the Core. | Out in the garden; medium view of patio | patio; caption navigation only | Revise | Make Tiago take/add the photograph and, if retaining the move, describe selected imported garden pictures organized in their local album. |
| 23 `garden-water` | Leo finds the fern a corner | [Memos](https://hub.ci.computer/store/memos) | Tiago | capture quick notes and journal entries in Markdown | Out in the garden; wide view of patio | patio; caption navigation only | Keep | Keep the plain human note-taking vignette and garden anchor; do not infer irrigation automation or invent a new visible plant. |
| 24 `outro-street` | From the tent to the garden | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Revise | Recap their story audio and uploaded garden photos with a clear hosting/generation role. Preserve the warm family reference and exterior endpoint. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Tiago finds the parcel waiting

`ftue-delivery` · **Keep**

**Current caption:** Up the cottage steps, a Companion Core waits by the door. Tiago carries it to the bedroom, where Beatriz clears the desk.

| Check | Assessment |
| --- | --- |
| Character | Tiago carries the delivery while Beatriz clears their established work desk; both contribute warmly. |
| App | Hardware arrival introduces the shared Core without an app-operation claim. |
| Scene | Frame 01 shows the entry/interior approach and bedroom beyond, not an animated parcel delivery. |
| Issue | No substantive copy contradiction. Narrated arrival need not be physically reenacted. |
| Recommendation | Retain the family participation and setup order; do not present the caption as a hardware demonstration. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/01-mobile.jpg>) |

### 02 · Leo carries the quick-start guide

`ftue-unbox` · **Keep**

**Current caption:** The parcel holds the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Leo carries the guide, and Tiago lifts out the Core.

| Check | Assessment |
| --- | --- |
| Character | Leo carries the guide while his father lifts the Core, a plausible six-year-old's contribution. |
| App | Lists setup items without claiming software results. |
| Scene | Frame 02 establishes the bedroom desk and Core; packaging and people are narrated offscreen. |
| Issue | The generic First run phase header is valid with named family participants. |
| Recommendation | Keep the human setup action and existing controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/02-mobile.jpg>) |

### 03 · Leo presses the button

`ftue-plug-in` · **Keep**

**Current caption:** Beatriz plugs the cable in at the desk, and Leo presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Beatriz handles the cable and Leo presses the button with her present. |
| App | The device's setup network is a setup premise, not evidence of any installed app. |
| Scene | Frame 03 closely shows the Core on the only desk; no button animation is demonstrated. |
| Issue | The named child action is coherent with Beatriz's participation and setup attribution. |
| Recommendation | Retain the concise shared setup action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** Tiago opens the Wi-Fi settings on his phone and joins the Core’s own network. Then he chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Tiago completes the adult phone setup. |
| App | Joining the setup network precedes choosing the home network; the phone checklist agrees with the body. |
| Scene | Frame 04 shows the Core; the phone UI rows are illustrative copy, not a live Wi-Fi settings session. |
| Issue | No editorial contradiction; real network onboarding was not tested. |
| Recommendation | Keep the order and the existing phone instruction rows. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/04-mobile.jpg>) |

### 05 · A planner and a shopping list

`ftue-pick` · **Keep**

**Current caption:** Beatriz chooses Hermes in the Companion Hub store. The family adds Yuvomi for plans and KitchenOwl for groceries, then walks away.

| Check | Assessment |
| --- | --- |
| Character | Beatriz chooses the drafting runtime and the family chooses planning and grocery tools. |
| App | Hermes, Yuvomi and KitchenOwl fit their later, distinct tasks; the installation-internet disclosure is present. |
| Scene | Frame 05 remains at the Core desk; the store list is caption UI, not an installed app session. |
| Issue | Choosing/installing apps is sound; this frame does not establish subsequent account or provider configuration. |
| Recommendation | Keep the choices and sacred disclosure. Address actual messaging/model setup through cardoso-02 rather than rewriting warm setup participation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/05-mobile.jpg>) |

### 06 · Tuppence says hello

`ftue-hello` · **Revise**

**Current caption:** Beatriz messages the agent she named Tuppence. Tuppence answers from the Core beside her.

**Agent dialogue (current source):** Hello, Beatriz. I am Tuppence. Where shall we begin?

| Check | Assessment |
| --- | --- |
| Character | Beatriz's first drafting exchange fits the coordinator's role. |
| App | Hermes supports messaging after authorization; the chat-transport note correctly remains separate from local inference. |
| Scene | Frame 06 shows the desk/Core and still visibly carries the legacy identity; the generic badge does not resolve it. |
| Issue | The title, body and spoken greeting name/personify the agent; the actual account/backend remains unverified. |
| Recommendation | Use an unnamed agent and a short operational greeting. Preserve Beatriz, product naming, disclosure and IDs; scope setup in notes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/06-mobile.jpg>) |

### 07 · Thursday’s rota needs a volunteer

`bedroom-rota` · **Revise**

**Current caption:** A volunteer drops out. Beatriz copies Thursday’s shift from her Obsidian notes into a message to Tuppence. She checks the names in the draft and sends it herself.

**Agent dialogue (current source):** Draft ready. Check the names before you send it.

| Check | Assessment |
| --- | --- |
| Character | A charity coordinator uses her rota notes, checks volunteer names and sends the message herself. |
| App | Explicit copying from Obsidian into the Hermes message avoids implying automatic vault access or sending. |
| Scene | 07-desktop.jpg and 07-mobile.jpg show the indoor bedroom desk, Core, monitor and bed. The garden is beyond full-height glazing; the baked pose resolves role core on l1, not a roof or terrace. |
| Issue | Only the legacy agent identity needs copy correction; the supplied desk scene and manual tool handoff are sound. |
| Recommendation | Replace the name with an operational agent reference and keep the copy/check/send action. Retain the chat note in the source and scene-05 part. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/07-mobile.jpg>) |

### 08 · Leo’s place in the story

`bedroom-story` · **Keep**

**Current caption:** After lunch, Leo climbs into the loft bed. Audiobookshelf resumes his story where he left off, partway through a chapter.

| Check | Assessment |
| --- | --- |
| Character | An afternoon story is suitable for Leo, aged six; no own-device ownership is invented. |
| App | Audiobookshelf progress/resume fits a supplied audiobook. The Audible mapping need not imply access to Audible's subscription catalogue. |
| Scene | 08-desktop.jpg clearly shows the raised loft bed, with the double bed in the foreground; this is not a mistaken double-bed annotation. |
| Issue | No substantive conflict; narrated listening is not demonstrated audio playback. |
| Recommendation | Keep the resume task and loft-bed wording; retain the comparison only for hosting/listening to available files. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/08-mobile.jpg>) |

### 09 · Three scans become one form

`bedroom-forms` · **Keep**

**Current caption:** On the edge of the bed, Beatriz joins the swimming lesson form’s three scans into one file. BentoPDF runs in her browser, from the Core.

| Check | Assessment |
| --- | --- |
| Character | Beatriz handling a swimming form is ordinary family administration, separate from charity work. |
| App | Browser-side scan/PDF assembly fits BentoPDF; the source correctly avoids asserting saved output on the Core. |
| Scene | Frame 09 focuses on the double bed in the shared bedroom, matching 'edge of the bed'; the portable browser is offscreen. |
| Issue | No storage or integration contradiction in this body. General module downloads are not document uploads. |
| Recommendation | Keep the browser-processing wording and author note; do not broaden it to total offline operation or automatic server storage. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/09-mobile.jpg>) |

### 10 · Thursday’s shift is covered

`bedroom-shifts` · **Keep**

**Current caption:** A volunteer calls back before lunch. Beatriz moves the Thursday shift across the rota board in Planka. Only Saturday still needs a name.

| Check | Assessment |
| --- | --- |
| Character | Beatriz follows up the volunteer vacancy and updates the rota herself. |
| App | Planka's board/card workflow suits a volunteer rota; no Obsidian-to-Planka synchronization is asserted. |
| Scene | Frame 10 shows the bedroom desk and Core, with the garden outside the glazing. |
| Issue | This pays off the Thursday vacancy. Before-lunch, after-lunch and Sunday vignettes do not establish a single continuously chronological day. |
| Recommendation | Keep the manual board update and unresolved Saturday shift; do not force separate family examples into one day's timeline. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/10-mobile.jpg>) |

### 11 · Is the broadband worth keeping?

`bedroom-renewals` · **Verify**

**Current caption:** Beatriz enters the household renewals in Wallos. A reminder gives her time to decide whether to keep the broadband plan.

| Check | Assessment |
| --- | --- |
| Character | Beatriz reviewing a household bill is compatible with her organizing role and does not imply professional financial advice. |
| App | Wallos fits records and renewal reminders; reminder settings/delivery remain unverified. |
| Scene | Frame 11 shows her bedroom desk, not a financial-app screen or proof of a notification. |
| Issue | The reminder is assumed ready and the capability says every subscription, though the task depends on records and settings. |
| Recommendation | Mention recording renewals and setting the reminder, preserve her decision, and verify the route separately. No saving figure or cancellation promise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/11-mobile.jpg>) |

### 12 · A snail story in the tent

`kids-snail` · **Revise**

**Current caption:** Leo wants to hear the story Tiago invented at breakfast. Tiago types it up. Kokoro reads it aloud from the Core as Leo plays in the tent.

| Check | Assessment |
| --- | --- |
| Character | Tiago invents/types the story while Leo plays in the tent; the child does not operate an adult AI workflow. |
| App | Kokoro generates speech from supplied text. Browser playback is plausible but not demonstrated. |
| Scene | Frame 12 clearly shows the play tent on both devices; no audio device or sound output is established by the image. |
| Issue | Generation and audible playback are compressed into a Core reading aloud. |
| Recommendation | Have Tiago generate the audio and play it through his existing phone/browser, keeping his authorship and Leo's tent activity. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/12-mobile.jpg>) |

### 13 · More light for Leo’s puzzle

`kids-lamps` · **Verify**

**Current caption:** Leo wants more light for his puzzle. Tiago switches on the floor lamp and table lamp together with a scene in Home Assistant.

| Check | Assessment |
| --- | --- |
| Character | Leo requests light for a puzzle and Tiago handles the scene; the adult action serves the child's activity. |
| App | Home Assistant supports multi-light scenes after compatible entities are configured; the package does not prove this pairing. |
| Scene | Both lamps exist in Kids Zone JSON. Frames 13 desktop/mobile emphasize the table, rug and blocks; neither demonstrates a lamp state change. |
| Issue | Physical props and a capability description do not establish connected lamps or local integrations. |
| Recommendation | Scope the wording to connected/configured lamps and retain actual scene/device verification as outstanding, without new hardware or interaction. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/13-mobile.jpg>) |

### 14 · Tiago sets up Pi-hole

`living-cartoon` · **Keep**

**Current caption:** Leo settles on the sofa for a nature programme. Tiago sets the router to use Pi-hole for DNS to block known ad and tracker domains.

| Check | Assessment |
| --- | --- |
| Character | Tiago makes a network setting while Leo settles for a nature programme; no parental surveillance motive is invented. |
| App | Pi-hole's DNS role and known-domain limit are explicit, consistent with official setup documentation. |
| Scene | Frame 14 establishes the living-room sofa. A static set does not demonstrate router configuration or programme playback. |
| Issue | No claim that Pi-hole removes all TV adverts, replaces content filtering or makes all traffic private. |
| Recommendation | Keep the explicit router/DNS action and bounded blocking claim. Actual routing remains untested, without making that a product failure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/14-mobile.jpg>) |

### 15 · Leo watches himself learn to walk

`living-film` · **Keep**

**Current caption:** On Sunday, Beatriz sits down beside Leo. Jellyfin plays the family’s home videos from the Core to the TV, starting with Leo learning to walk.

| Check | Assessment |
| --- | --- |
| Character | Beatriz and Leo watching his earlier milestones is affectionate and consistent with the established family. |
| App | Jellyfin can serve the family's own videos to a compatible client; no licensed Plex or streaming catalogue is promised. |
| Scene | Frame 15 shows the living-room television and seating. The blank/static TV does not display the asserted home video. |
| Issue | Narrated family viewing is plausible; files, TV client and playback have not been verified. |
| Recommendation | Keep the own-home-video example; do not describe the capture as evidence of streaming or universal screen compatibility. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/15-mobile.jpg>) |

### 16 · A voice for the snail

`living-snail` · **Keep**

**Current caption:** Leo wants the snail to sound like Dad. Tiago records a line, trims a cough in AudioMass and downloads the clip to his laptop.

| Check | Assessment |
| --- | --- |
| Character | Tiago records his own line because Leo wants Dad's voice; this complements the earlier synthesized reading. |
| App | AudioMass recording, trimming a cough and downloading the result are appropriate browser-audio tasks. |
| Scene | Frame 16 shows the living-room seating. The authored laptop is offscreen; a new visible workstation is not required. |
| Issue | The text does not promise voice cloning, automatic Kokoro transfer or server-side storage. |
| Recommendation | Keep the separate recording vignette and explicit laptop download. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/16-mobile.jpg>) |

### 17 · Milk and oat biscuits

`kitchen-list` · **Keep**

**Current caption:** Tiago checks the milk in the fridge against his pantry count in Grocy. He adds milk to the KitchenOwl list. From her desk, Beatriz adds oat biscuits.

| Check | Assessment |
| --- | --- |
| Character | Tiago checks food at home and Beatriz adds an item from her desk, giving both parents a useful contribution. |
| App | The manual pantry check in Grocy and separate KitchenOwl additions are credible; shared list use does not imply automatic cross-app stock sync. |
| Scene | Frame 17 shows the actual kitchen fridge/counters; the desk contribution is explicitly offscreen. |
| Issue | No need to consolidate overlapping apps or invent an integration to explain the two manual steps. |
| Recommendation | Keep the pantry-to-list handoff and the existing with-app metadata/chips. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/17-mobile.jpg>) |

### 18 · The school trip moves shopping day

`kitchen-week` · **Keep**

**Current caption:** Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday.

| Check | Assessment |
| --- | --- |
| Character | Beatriz adds the school event and Tiago reschedules shopping; the Tiago attribution fits his resulting action. |
| App | Yuvomi's family planner/calendar is well matched, distinct from pantry and grocery records. |
| Scene | 18-desktop.jpg shows the real breakfast-bar unit by the dining area. Mobile emphasizes its near side; it is not a fabricated second island. |
| Issue | Shared calendar participation is sensible and does not assert automatic school-calendar import or unattended scheduling. |
| Recommendation | Keep the family coordination example in the tour, scene-03, Tiago ad and film. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/18-mobile.jpg>) |

### 19 · The school sign-in joins the vault

`kitchen-vault` · **Revise**

**Current caption:** The school portal wants a new sign-in. Beatriz saves it in the VaultWarden vault on the Core. Tiago finds it through the Bitwarden apps on his phone.

| Check | Assessment |
| --- | --- |
| Character | Both parents having authorized access to the selected school login has a concrete household purpose. |
| App | Vaultwarden supports compatible Bitwarden clients and deliberate organization/collection sharing, not automatic access to another person's private vault. |
| Scene | Frame 19 shows kitchen counters and cupboards; the phone and vault interface are offscreen. |
| Issue | The body jumps from Beatriz saving a credential to Tiago finding it without stating shared access. |
| Recommendation | Explicitly choose a shared household entry and retain client/server/access verification in concise notes. No new panel or blanket communal-password claim. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/19-mobile.jpg>) |

### 20 · Tiago chooses which playdate to accept

`kitchen-reply` · **Revise**

**Current caption:** Two playdate invitations land for one Friday. Tiago tells Dumpling which to accept, and Dumpling drafts both replies on the Core’s local model. Tiago reads both, then sends them himself.

**Agent dialogue (current source):** Both replies are ready. Shall I make either one warmer?

| Check | Assessment |
| --- | --- |
| Character | Tiago chooses the playdate and reads/sends both replies; decision and approval remain human. |
| App | Drafting from supplied instructions fits Hermes after provider/channel setup. The transport disclosure is present. |
| Scene | Frame 20 remains in the kitchen; it demonstrates caption navigation, not a live inbox or model session. |
| Issue | The legacy persona is repeated and local inference is stated as established despite missing household configuration evidence. |
| Recommendation | Use an unnamed drafting agent, preserve the choice and human review, and scope the selected local backend/authentication in concise notes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/20-mobile.jpg>) |

### 21 · Leo chooses supper from the book

`kitchen-recipe` · **Keep**

**Current caption:** Leo chooses bean chilli from the family cookbook in BookStack. Tiago reads the steps while the hob warms, and Leo hands him the tins.

| Check | Assessment |
| --- | --- |
| Character | Leo chooses supper and hands over tins while Tiago reads and handles cooking, suitable adult-supported participation at six. |
| App | A family cookbook organized in BookStack's books/pages fits its knowledge-base model; no meal generation or grocery automation is claimed. |
| Scene | Frame 21 shows the real range/hob. The digital cookbook is narrated offscreen, not a missing physical book prop. |
| Issue | No role, age or app mismatch. |
| Recommendation | Keep the shared cooking example and manual reading action. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/21-mobile.jpg>) |

### 22 · Leo spots a real snail

`garden-snail` · **Revise**

**Current caption:** Leo spots a snail. Tiago moved their garden album from Google Photos to PhotoPrism on the Core. The snail goes beside last week’s caterpillar.

| Check | Assessment |
| --- | --- |
| Character | Leo's discovery and Tiago documenting it extend their established story interest without adding biography. |
| App | PhotoPrism fits an imported/local garden photo library; a new picture needs an explicit human capture/upload step. |
| Scene | 22-desktop.jpg and 22-mobile.jpg show the back patio, picnic table, fence and planted borders. They do not show an individual snail, uploaded picture or album UI. |
| Issue | The physical-to-digital handoff is omitted, and the earlier album move should not be read as automatic album migration or ongoing Google synchronization. |
| Recommendation | Make Tiago take/add the photograph and, if retaining the move, describe selected imported garden pictures organized in their local album. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/22-mobile.jpg>) |

### 23 · Leo finds the fern a corner

`garden-water` · **Keep**

**Current caption:** After the rain, a new fern comes home in a pot. Leo picks the shady corner by the fence, and Tiago records the spot in Memos.

| Check | Assessment |
| --- | --- |
| Character | Leo chooses a spot and Tiago records it; a small shared garden decision fits both characters. |
| App | Memos is appropriate for a quick location note; no sensor, horticultural advice or watering integration is claimed. |
| Scene | 23-desktop.jpg shows the fenced rear garden and leafy borders. It does not identify the newly arrived potted fern; that placement is narrated offscreen, rather than a demonstrated prop change. |
| Issue | The stable internal water ID need not literally describe the final placement action. No scene rewrite is needed. |
| Recommendation | Keep the plain human note-taking vignette and garden anchor; do not infer irrigation automation or invent a new visible plant. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/23-mobile.jpg>) |

### 24 · From the tent to the garden

`outro-street` · **Revise**

**Current caption:** The Core on Beatriz’s desk reads Leo’s snail story aloud and holds the family’s garden photos.

| Check | Assessment |
| --- | --- |
| Character | The story and garden photos give the family a warm shared payoff; an outro may name Beatriz without member attribution. |
| App | Hosting family photos and generating story audio are plausible roles, but audible output should not be assigned to the Core itself. |
| Scene | Frame 24 shows the cottage exterior. Mentioning the established indoor desk in a recap is valid; no indoor actor needs rendering here. |
| Issue | The Core-reading-aloud ambiguity recurs in the recap. |
| Recommendation | Recap their story audio and uploaded garden photos with a clear hosting/generation role. Preserve the warm family reference and exterior endpoint. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/cardoso/24-mobile.jpg>) |

## Closing review

**Current closing:** Your calendar, shopping list and sign-ins can run on a Companion Core at home. Browse the Companion Hub store for your first apps.

**Revise:** The household recap is useful, but the final Hub-store invitation leads to a See Companion Core hardware button. The exterior outro also retains the ambiguous Core-reading-aloud line.

**Recommendation:** Use a brief Core-directed invitation aligned with the unchanged button and URL; recap clearly generated audio and deliberately added photos. Preserve warm named family participation in the outro. Leave the engine to supply its signoff and avoid new privacy, price or saving claims.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Is the broadband worth keeping?

`cardoso-scene-01-bedroom-renewals` · 15.00 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bedroom-renewals | Beatriz enters the household renewals in Wallos. A reminder gives her time to decide whether to keep the broadband plan. | Wallos, alternative to Rocket Money | — |

**Issue:** The exact Wallos part inherits the configured-reminder assumption. The 15-second plan is a derived script, not verified rendered media.

**Recommendation:** Clarify records and the reminder Beatriz sets; retain the tracking-only comparison and verify delivery separately.

### 02 · A snail story in the tent

`cardoso-scene-02-kids-snail` · 17.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-snail | Leo wants to hear the story Tiago invented at breakfast. Tiago types it up. Kokoro reads it aloud from the Core as Leo plays in the tent. | Kokoro | — |

**Issue:** The inherited body collapses Kokoro audio generation and playback from the Core. The tent setting is visually supported.

**Recommendation:** Carry through Tiago generating and playing the audio via his existing phone/browser; retain no replaces chip and the fictional-scene disclosure.

### 03 · The school trip moves shopping day

`cardoso-scene-03-kitchen-week` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-week | Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday. | Yuvomi | — |

**Issue:** The exact hook/body, Yuvomi chip and Core end card fit the shared calendar action. No external calendar integration is asserted.

**Recommendation:** Keep the breakfast-bar and school-trip example; treat duration as planned timing rather than tested playback.

### 04 · Leo spots a real snail

`cardoso-scene-04-garden-snail` · 16.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-snail | Leo spots a snail. Tiago moved their garden album from Google Photos to PhotoPrism on the Core. The snail goes beside last week’s caterpillar. | PhotoPrism, alternative to Google Photos | — |

**Issue:** The cut inherits the missing photograph/upload handoff and potentially overreads album transfer. The garden image is contextual, not an app demo.

**Recommendation:** Carry through the human photo addition and selected-picture import wording, preserving apps, path, comparison and current end card.

### 05 · Thursday’s rota needs a volunteer

`cardoso-scene-05-bedroom-rota` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bedroom-rota | A volunteer drops out. Beatriz copies Thursday’s shift from her Obsidian notes into a message to Tuppence. She checks the names in the draft and sends it herself. | Obsidian, alternative to Evernote | Messages pass through the chat service you choose. |

**Issue:** The current part still names the agent. Its chat-service note and comparison chips are present. Both captured views show the indoor desk despite the garden outside.

**Recommendation:** Replace only the agent identity and retain Beatriz copying notes, checking names and sending. Preserve the per-part transport note; annotate the setting as the family bedroom desk.

### 06 · Leo’s place in the story

`cardoso-scene-06-bedroom-story` · 15.00 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bedroom-story | After lunch, Leo climbs into the loft bed. Audiobookshelf resumes his story where he left off, partway through a chapter. | Audiobookshelf, alternative to Audible | — |

**Issue:** Leo's audiobook resume and the actual loft bed agree; no Audible catalogue or app playback has been demonstrated.

**Recommendation:** Keep the available-files listening example, current chips, disclosure and end card.

### 07 · Three scans become one form

`cardoso-scene-07-bedroom-forms` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bedroom-forms | On the edge of the bed, Beatriz joins the swimming lesson form’s three scans into one file. BentoPDF runs in her browser, from the Core. | BentoPDF, alternative to Adobe Acrobat | — |

**Issue:** The body correctly locates BentoPDF processing in the browser, with no server-output-storage promise.

**Recommendation:** Keep the scan assembly and bed setting. Do not broaden the Acrobat comparison into every paid feature or full offline readiness.

### 08 · Thursday’s shift is covered

`cardoso-scene-08-bedroom-shifts` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bedroom-shifts | A volunteer calls back before lunch. Beatriz moves the Thursday shift across the rota board in Planka. Only Saturday still needs a name. | Planka, alternative to Trello | — |

**Issue:** The standalone callback and manual Planka board update are coherent. No automatic rota integration is asserted.

**Recommendation:** Keep the vacancy payoff and current comparison/disclosures; do not manufacture a chronology problem from separate tour vignettes.

### 09 · More light for Leo’s puzzle

`cardoso-scene-09-kids-lamps` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-lamps | Leo wants more light for his puzzle. Tiago switches on the floor lamp and table lamp together with a scene in Home Assistant. | Home Assistant, alternative to Google Home | — |

**Issue:** The cut inherits a two-lamp scene whose actual compatible entities and local integration remain unverified. Props alone are not connectivity evidence.

**Recommendation:** Scope the action to a configured scene for connected lamps and retain hardware/integration verification outside this script audit.

### 10 · Tiago sets up Pi-hole

`cardoso-scene-10-living-cartoon` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-cartoon | Leo settles on the sofa for a nature programme. Tiago sets the router to use Pi-hole for DNS to block known ad and tracker domains. | Pi-hole, alternative to AdGuard | — |

**Issue:** The router/DNS action and known-domain boundary are already clear. The nature-programme context does not promise universal video-ad removal.

**Recommendation:** Keep the bounded Pi-hole task, AdGuard mapping and existing end card; no new privacy or savings claim.

## Character ads

### Beatriz · cardoso-beatriz

**Current hook:** Is the broadband worth keeping?

**Current captions:** Beatriz enters the household renewals in Wallos. A reminder gives her time to decide whether to keep the broadband plan.

**Verify:** The current hook/body sensibly place Beatriz reviewing broadband renewal, but inherit the unverified reminder configuration. No local rendered ad is listed in the batch inventory.

**Recommendation:** Carry through the records/reminder wording and task-specific Rocket Money comparison. Preserve the Core CTA and do not promise negotiation, cancellation or a saving amount.

### Tiago · cardoso-tiago

**Current hook:** The school trip moves shopping day

**Current captions:** Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday.

**Keep:** Although Beatriz adds the school trip, Tiago changes shopping day, so the Tiago ad's attribution is sound. Yuvomi fits the shared family-calendar task.

**Recommendation:** Keep the current joint action and Core CTA. Do not infer a school-system integration, live calendar render or personal ownership conflict.

### Leo · cardoso-leo

**Current hook:** A snail story in the tent

**Current captions:** Leo wants to hear the story Tiago invented at breakfast. Tiago types it up. Kokoro reads it aloud from the Core as Leo plays in the tent.

**Revise:** Leo's child-oriented hook fits, and Tiago supplies the text, but the inherited caption leaves the playback route unclear. No current local rendered ad is listed.

**Recommendation:** Carry through Tiago generating and playing the story audio, keeping Leo in the tent, Kokoro as software and the existing Core CTA.

## Short-film selection

**Revise:** The eight selected beats make a coherent introduction and family payoff: delivery, button, greeting, renewals, tent story, calendar, garden photo and exterior recap. They inherit the named-agent greeting, unverified reminder, playback ambiguity and missing photo handoff. The bake/snapshot duration is 89.912 seconds with voiceSha null, not a measured finished voiced film.

**Recommendation:** Keep every film flag, selected beat, camera and spatial path. Apply cardoso-01, cardoso-03, cardoso-05 and cardoso-07 to inherited narration, retain concise disclosure/configuration context and let the parent refresh timing from approved copy. Do not call the cut a new independent 18-second master or claim the captured scenes demonstrate the apps.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Up the cottage steps, a Companion Core waits by the door. Tiago carries it to the bedroom, where Beatriz clears the desk. |
| ftue-plug-in | Beatriz plugs the cable in at the desk, and Leo presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Beatriz messages the agent she named Tuppence. Tuppence answers from the Core beside her. |
| bedroom-renewals | Beatriz enters the household renewals in Wallos. A reminder gives her time to decide whether to keep the broadband plan. |
| kids-snail | Leo wants to hear the story Tiago invented at breakfast. Tiago types it up. Kokoro reads it aloud from the Core as Leo plays in the tent. |
| kitchen-week | Beatriz puts the school trip in Yuvomi, the family calendar on the Core. At the breakfast bar, Tiago moves the shopping day to Wednesday. |
| garden-snail | Leo spots a snail. Tiago moved their garden album from Google Photos to PhotoPrism on the Core. The snail goes beside last week’s caterpillar. |
| outro-street | The Core on Beatriz’s desk reads Leo’s snail story aloud and holds the family’s garden photos. |

## Recommended next update

- Copy-only priority: remove both digital identity/personality fields and all named-agent prose while preserving human names, product names, operational limits and every stable ID.
- Clarify the actual audio playback and photo addition, deliberate shared household credential access, and the closing's Core destination. Carry these changes into the existing derived plans through parent regeneration.
- Scope local inference, authorized messaging accounts, lamp entities/scenes and renewal reminders in concise notes or conditional task wording. Keep their actual setup under Verify; do not add panels, demos, apps or integrations.
- Retain the sound setup, independent app examples, family cooperation, offscreen portable-device use, disclosures and spatial paths. Record bedroom-rota as the indoor family bedroom desk in downstream scene annotations.
- After authorized source changes, the parent should refresh plans/timing and recheck inherited hooks, bodies, notes, chips and end cards. This audit does not authorize source edits or certify releases.

## Product evidence

- [Wallos official README: recurring payments and notifications](https://github.com/ellite/Wallos#features): Supports manual subscription/payment tracking and configurable upcoming-payment notifications. Its logo search can contact external sites. Establishes product fit for the broadband review in cardoso-05, not delivery of a configured household reminder, cancellation, negotiation or savings. The packaged container and persistent database were inspected, not run.

- [Kokoro-FastAPI v0.6.0 README, matching the packaged release tag](https://raw.githubusercontent.com/remsky/Kokoro-FastAPI/v0.6.0/README.md): Documents text-to-speech audio generation, a browser interface and output files/streams. The Hub package uses the CPU v0.6.0 image and redirects its web entry to /web/. Supports Tiago supplying text in cardoso-03; does not establish a Core speaker, playback device, saved family archive or tested playback session.

- [Home Assistant: Scenes](https://www.home-assistant.io/integrations/scene/): Scenes apply saved states to configured entities, including multiple lights. Supports the puzzle-light task in cardoso-04. Does not make ordinary lamps controllable or prove their integrations. The Hub package lacks default USB/Bluetooth/D-Bus host access; its separate Matter server uses host networking. No lamp pairing or scene was tested.

- [PhotoPrism: moving files and albums from Google Photos](https://docs.photoprism.app/user-guide/use-cases/google/): Documents Takeout export, downloading/extracting files and indexing/importing them. Album structures are not automatically imported by that process. Supports a deliberate prior move of garden pictures in cardoso-07, but not automatic album migration, live Google Photos synchronization or a new photograph arriving without an upload/import. The package persists originals and library data on the host.

- [Vaultwarden official README: clients, organizations and collections](https://github.com/dani-garcia/vaultwarden#features): Identifies an unofficial Bitwarden-compatible server with personal vaults, organizations, collections and password sharing. Establishes that the household-sharing premise in cardoso-06 is supported, not that Beatriz's private entry is automatically visible to Tiago or that the installed client/server pair has been verified.

- [Bitwarden: Share Items](https://bitwarden.com/help/sharing/): Explains explicit placement in a shared context and access permissions. Supports distinguishing personal storage from sharing in cardoso-06. Current Bitwarden terminology and extra sharing features must not be assumed to match every Vaultwarden version; recommend only the established organization/collection sharing flow after checking the installed pair. No paid Bitwarden plan is inferred.

- [Pi-hole: Post-Install DNS configuration](https://docs.pi-hole.net/main/post-install/): Explains router/DHCP or individual-client configuration so devices use Pi-hole for DNS. Supports keeping living-cartoon's explicit router action. It does not prove effective DNS routing, blocking on this television or removal of adverts served from a video's own domain.

## Limits

- Audit only: the sole written file is this report. Cardoso production source, bake, house/plan, generated manifests, screenshots and shared files were not changed; no captures, builds, renders or app configuration were run.
- Reviewed source has no separate authored day outline, member profile bios or detail panels. The family story, complete member work/age/role/archetype records, operational jobs/limits, all capabilities, dialogue and eight author notes were reviewed instead; no missing section is treated as a defect.
- Inspected both actual contact sheets at /home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/cardoso-desktop.jpg and cardoso-mobile.jpg, plus full frames 07 desktop/mobile, 08 desktop, 12 mobile, 13 desktop/mobile, 18 desktop, 22 desktop/mobile and 23 desktop under screenshots/cardoso/.
- frames.json records all 24 stops in desktop and mobile views, with cards shown, no horizontal viewport overflow, zero recorded target overlap, zero demo pins and no More panels. These measurements are capture evidence, not independent app, geometry, interaction, accessibility or release certification. Caption navigation does not operate apps or 3D props.
- Full-frame scene correction: bedroom-rota is the ground-floor bedroom desk/Core beside the bed, with a planted garden beyond glazing. The bake resolves core on l1. It is not a rooftop or terrace. Visible desktop content is a generic Core illustration rather than proof of Obsidian or Hermes operation.
- Rendered people are not expected. Offscreen parents, portable screens, the narrated snail/new potted fern and family actions are distinguished from visible room context; absent humans are not findings. The scene does not demonstrate photographing, audio playback, document processing, streaming, DNS filtering or lamp switching.
- Seven targeted primary documentation pages were consulted, with package/configuration inspection where it affects the claims. This does not mean every app, installed version, compatible client, licence, stored file, account, notification route or real device was independently tested. Upstream capabilities do not prove this household's setup.
- The ten snapshot variants are derived scripts with exact per-part notes/chips and planned durations, not ten independent voiced 18-second UnCloud masters. Three character-ad manifests and the film selection were reviewed as plans. Batch existing-media.json is empty, so there are no inventoried local Cardoso videos or legacy frame sheets to assess for visible-caption drift.
- Source, bake and house/plan SHA-256 values matched the Batch 04 inputs inventory when checked. The capture index names story/cardoso.312b70fdfe.json. This establishes the reviewed local evidence set, not the freshness of a later parent export or a public deployment.
- Keep means the authored premise needs no substantive copy revision within this audit; it is not proof that the app was installed, a prop is connected or a workflow succeeded. Verify marks concrete configuration questions rather than product failure. No outside SaaS comparison, household income, cultural biography or construction-price narrative was introduced.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/cardoso-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/cardoso-mobile.jpg>)
