> Historical audit: see the [Batch 05 copy update](../family-copy-update-batch-05-2026-12-18/rahimi.md). Images below preserve the pre-update state; the current Desktop Batch 05 folder contains revised copy.

# Rahimi · Modern Pavilion · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The music-school story fits Parisa's school administration and Kian's guitar teaching, with a coherent mix of work, shared leisure and household tasks. The hall desk, living-room TV, round dining table, deck, flower bed and upstairs guitar support the narrated settings. Keep the existing apps, scenes and interactions. Remove the two digital personas, align the closing with its Core CTA, and clarify the audio recording sequence. The order-form handoff and scheduled phone notifications remain household-configuration Verify items, not product failures.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Modern Pavilion |
| Family / source variant | Rahimi · rahimi |
| Estimated construction comparison | $310,000; approximately 179 m² / 1,928 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two teachers, one guitar and a Companion Core in the hall. |
| Current family introduction | Parisa runs an online music school from a desk in the hall. Her partner Kian teaches guitar in the room upstairs. Their timetable, forms and music library sit on one Companion Core. |
| Source | [content/families/rahimi.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json) |
| Camera lock | [content/families/rahimi.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=modernhouse-nora&family=rahimi) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Parisa | 41 / partner | runs an online music school | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Kian | 43 / partner | guitarist and teacher | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- The partners help with setup, share holiday photos and concert films, preserve a family recipe and prepare lessons. No cultural biography needs to be inferred from their names or the herb stew.
- Parisa edits lessons in a calendar client while Baikal serves the data. This already distinguishes the server from its client.
- The two-slot Thursday swap and three holiday notices are sensible separate scheduling examples; their different counts are not a contradiction.
- Parisa supplies the new lesson times to Hermes, then reads and sends each notice herself. The actual standalone notice cut retains the chat-service disclosure.
- HomeHub's family recipe book and Grocy's manually checked stock list have distinct household purposes. No automatic transfer between them is asserted.
- Obsidian is described as a browser session with Markdown files on the Core, consistent with the packaged desktop application accessed through a browser.
- Kian selects an existing slower backing take rather than crediting Navidrome with changing playback speed. His teaching purpose connects naturally to the chord-change preparation.
- OpnForm's outside-access note, Immich's indexing note, ntfy's iPhone relay note and Companion Planning's crash-report note are present in the authored content; relevant derived parts retain their actual notes.

## Findings and recommendations

### rahimi-01 · P1 · members[].companion; ftue-hello; office-quince; bed-strings; notes[2]; inherited cut 05 and selected film

Confirmed editorial conflict: both companions retain personal names and personality arrays. Names remain in visible titles, narration, the greeting's self-introduction and a hidden author note. A generic UI speaker label does not remove these source identities.

**Recommendation:** Remove companion name/personality keys and all digital self-naming or persona references. Use the unnamed agent or the actual software names Hermes and OpenClaw. Retain human names, runtime, voice, memory, bounded jobs/limits and every attribution/approval ID. Keep the legacy office-quince beat ID stable.

**Evidence:** [content/families/rahimi.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:28>); [content/families/rahimi.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:31>); [content/families/rahimi.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:50>); [content/families/rahimi.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:53>); [content/families/rahimi.json:246](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:246>); [content/families/rahimi.json:252](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:252>); [content/families/rahimi.json:315](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:315>); [content/families/rahimi.json:820](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:820>); [content/families/rahimi.json:862](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:862>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:1491](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:1491>)

### rahimi-02 · P2 · Kian companion job/limits; bed-strings.popup.body and say.text

Setup unverified: the source promises an order form filled in the agent's browser that Kian can check and submit himself. Current upstream supports manual browser handoff in specific configurations, but that path is not established for the inspected CI wrapper or supplier session. The catalogue and sibling image also identify different versions.

**Recommendation:** Verify an accessible manual handoff before promising submission of the already-filled form. For copy that needs no such proof, let OpenClaw open the supplier page and prepare order details from Kian's instructions; Kian checks them and enters/submits the order himself. Keep job, limits and dialogue consistent, preserve the internet note and approval IDs, and do not imply automatic checkout.

**Evidence:** [content/families/rahimi.json:49](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:49>); [content/families/rahimi.json:821](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:821>); [content/families/rahimi.json:825](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:825>); [content/families/rahimi.json:829](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:829>); [content/story/catalog-apps.json:482](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:482>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:6>); [../CI-Marketplace/apps/ci-openclaw/docker-compose.json:7](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/docker-compose.json:7>)

### rahimi-03 · P2 · garden-ntfy.popup and notes[4]

Setup unverified: the reminder needs supplied lesson times, a configured Activepieces flow/ntfy connection and a subscribed phone. The existing iPhone relay note is useful, but the inspected ntfy package leaves its upstream relay unset by default. No particular phone operating system is established for Parisa.

**Recommendation:** Make Parisa's supplied trial-lesson times the basis of the configured reminder. Retain a concise conditional iPhone relay disclosure, scoped to timely push, and verify the receiving subscription and connector separately. Do not add automatic timetable/form integration or suggest that installation alone sends reminders.

**Evidence:** [content/families/rahimi.json:574](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:574>); [content/families/rahimi.json:606](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:606>); [content/families/rahimi.json:611](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:611>); [content/families/rahimi.json:864](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:864>); [content/story/catalog-apps.json:1375](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1375>); [content/story/catalog-apps.json:4805](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:4805>); [../CI-Marketplace/apps/activepieces/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/activepieces/docker-compose.json:6>); [../CI-Marketplace/apps/ntfy/docker-compose.json:39](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/docker-compose.json:39>); [../CI-Marketplace/apps/ntfy/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/ntfy/docker-compose.json:40>)

### rahimi-04 · P3 · bed-demo.popup.body; derived scene 04; selected film

Optional sequencing clarity: Kian records the clip before opening AudioMass, then immediately trims it. An ordinary recording/import handoff is plausible, and the editor's capability is sound; the sequence could explain that handoff more directly.

**Recommendation:** Open the browser editor before Kian records and trims, or briefly say he imports the existing recording before trimming. Keep the guitar stand, Friday lesson and browser processing. Do not add an unsupported claim that AudioMass stores recordings on the Core or requires newer multitrack features.

**Evidence:** [content/families/rahimi.json:680](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:680>); [content/families/rahimi.json:865](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:865>); [content/story/catalog-apps.json:8723](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:8723>); [../CI-Marketplace/apps/audiomass/README.md:38](</home/liam/devel/ci/CI-Marketplace/apps/audiomass/README.md:38>); [../CI-Marketplace/apps/audiomass/README.md:39](</home/liam/devel/ci/CI-Marketplace/apps/audiomass/README.md:39>); [../CI-Marketplace/apps/audiomass/README.md:71](</home/liam/devel/ci/CI-Marketplace/apps/audiomass/README.md:71>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:1461](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:1461>)

### rahimi-05 · P2 · closing.body versus closing.cta

Confirmed destination mismatch: the prose invites browsing the Companion Hub store and picking apps, but the button is See Companion Core and points to https://ci.computer/core.

**Recommendation:** Invite exploration of Companion Core for the household's lesson calendar, forms and music. Preserve the CTA label and URL, keep claims task-specific and leave the engine-added signoff out of authored closing text.

**Evidence:** [content/families/rahimi.json:853](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:853>); [content/families/rahimi.json:854](</home/liam/devel/ci/CI-Virtual-Home/content/families/rahimi.json:854>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A delivery for the music school | Setup / family context | Kian | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the shared arrival and existing controls; retain both human participants. |
| 02 `ftue-unbox` | Parisa lays out the pieces | Setup / family context | Kian | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the warm cooperative setup without changing member attribution. |
| 03 `ftue-plug-in` | The Core wakes in the hall | Setup / family context | Kian | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the source copy, emphasis and interactions. |
| 04 `ftue-join` | Parisa joins it from her phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the named participation and exact phone-control structure. |
| 05 `ftue-pick` | Parisa and Kian pick their apps | [Baikal](https://hub.ci.computer/store/baikal), [Navidrome](https://hub.ci.computer/store/navidrome) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the choices, installation note and controls. |
| 06 `ftue-hello` | Quince says good morning | [Hermes](https://hub.ci.computer/store/ci-hermes) | Parisa | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use Hermes or an unnamed agent while keeping Parisa's greeting, speaker ID and transport note. |
| 07 `office-slots` | Parisa moves two lessons | [Baikal](https://hub.ci.computer/store/baikal) | Parisa | a small CalDAV and CardDAV server for your calendars and contacts | Parisa's hall desk; medium view of core | core; caption navigation only | Keep | Keep the manual client action and task-specific comparison; real client configuration remains outside capture proof. |
| 08 `office-quince` | Quince drafts the holiday notices | [Hermes](https://hub.ci.computer/store/ci-hermes) | Parisa | an agent that connects to chat apps, email and more from one self-hosted app | Parisa's hall desk; close view of core | core; caption navigation only | Revise | Remove the persona and preserve the supplied times, three separate drafts, review/send boundary and note. |
| 09 `office-vault` | The school's passwords in one vault | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Parisa | store every password in a vault you host | Parisa's hall desk; close view of room | room; caption navigation only | Keep | Keep the explicit manual transfer and credential-only task. |
| 10 `living-photos` | The holiday by the sea | [Immich](https://hub.ci.computer/store/immich) | Parisa | back up, search and organise your family photos and videos | The living room; medium view of sofa | sofa; caption navigation only | Keep | Keep the holiday search and indexing note; do not imply screenshots prove the library or both phone connections. |
| 11 `living-tv` | Kian picks a concert film | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Kian | stream your own movies, shows and music to every screen in the house | The living room; wide view of tv stand | tv stand; caption navigation only | Keep | Keep the owned-library context and existing TV scene. |
| 12 `kitchen-intake` | Parisa builds the trial lesson form | [OpnForm](https://hub.ci.computer/store/opnform) | Parisa | build forms with logic and file uploads, then collect the answers | The kitchen; medium view of counter run | counter run; caption navigation only | Keep | Keep the form-building task and note. Do not infer an automatic enrolment or timetable connection. |
| 13 `kitchen-stew` | Kian saves a family recipe | [HomeHub](https://hub.ci.computer/store/homehub) | Kian | a shared household hub with a recipe book and an expiry tracker | The kitchen; medium view of range | range; caption navigation only | Keep | Keep the ordinary family-recipe premise and existing Cozi comparison. |
| 14 `kitchen-papers` | Parisa finds the guitar repair bill | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Parisa | scan and file your paperwork; it reads every page, tags it and makes it searchable | The kitchen; medium view of round dining table | round dining table; caption navigation only | Keep | Keep the specific scan lookup and task-scoped Google Drive comparison. |
| 15 `kitchen-fridge` | What needs using up first? | [Grocy](https://hub.ci.computer/store/grocy) | Parisa | track the pantry, shopping lists, recipes, chores and household habits in one place | The kitchen; medium view of fridge | fridge; caption navigation only | Keep | Keep the manual stock check and existing app/service mapping. |
| 16 `garden-ntfy` | A sound check before class | [Activepieces](https://hub.ci.computer/store/activepieces), [ntfy](https://hub.ci.computer/store/ntfy) | Parisa | connect your apps with visual automations | Out by the pool; medium view of deck | deck; caption navigation only | Verify | Identify Parisa's supplied lesson times and preserve the relay qualification while leaving deployment checks under Verify. |
| 17 `garden-flowers` | Watering between lessons | [Memos](https://hub.ci.computer/store/memos) | Kian | capture quick notes and journal entries in Markdown | Out by the pool; medium view of bed | bed; caption navigation only | Keep | Keep the date and recall purpose; no extra device or biography is needed. |
| 18 `bed-demo` | A tricky chord change | [AudioMass](https://hub.ci.computer/store/audiomass) | Kian | edit audio in a browser tab: cut, fade, normalise, export | Kian and the guitar stand; medium view of guitar stand | guitar stand; caption navigation only | Revise | Open the editor before recording/trimming, or name the import briefly. Retain the Friday purpose and browser processing. |
| 19 `bed-notes` | Kian plans a week of lessons | [Obsidian](https://hub.ci.computer/store/obsidian) | Kian | the Obsidian note app in your browser; notes stay as local Markdown files | Kian and the guitar stand; wide view of room | room; caption navigation only | Keep | Keep the browser-session wording and ordinary note-writing task. |
| 20 `bed-term` | Time for reports and enrolment | [Vikunja](https://hub.ci.computer/store/vikunja), [Companion Planning](https://hub.ci.computer/store/ci-planning) | Parisa | lists, boards and calendars for tasks, with reminders and recurring jobs | Kian and the guitar stand; medium view of room | room; caption navigation only | Keep | Keep the two distinct actions, existing chips and crash-report note. |
| 21 `bed-backing` | Kian tries the slower take | [Navidrome](https://hub.ci.computer/store/navidrome) | Kian | stream your own music collection to any device | Kian and the guitar stand; medium view of platform bed | platform bed; caption navigation only | Keep | Keep the selection of existing tracks and the teaching payoff. |
| 22 `bed-strings` | Plum fills in the string order | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Kian | errands and browser automation on your Core, prepared for you to approve | Kian and the guitar stand; close view of guitar stand | guitar stand; caption navigation only | Revise | Remove the persona; scope preparation/submission consistently across body, dialogue and profile limits while preserving the internet note and human approval. |
| 23 `outro-street` | The music school in the hall | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the human names, hall-desk recap and existing path; revise only the separate CTA invitation. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A delivery for the music school

`ftue-delivery` · **Keep**

**Current caption:** Kian brings the Companion Core through the front door. Parisa clears a space for it on the hall desk.

| Check | Assessment |
| --- | --- |
| Character | Kian brings the Core in while Parisa makes space for their school work. |
| App | Product arrival; no app feature is asserted. |
| Scene | The entry and single hall-desk setup are supported by the house and captures. |
| Issue | No concrete contradiction. |
| Recommendation | Keep the shared arrival and existing controls; retain both human participants. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/01-mobile.jpg>) |

### 02 · Parisa lays out the pieces

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Parisa lays each piece on the desk while Kian unfolds the guide.

| Check | Assessment |
| --- | --- |
| Character | Parisa lays out the pieces while Kian reads the guide, giving both partners a role. |
| App | Setup contents are described without an app-operation claim. |
| Scene | The Core is on the hall desk. Loose packaging and people need not be modeled. |
| Issue | No copy issue identified. |
| Recommendation | Keep the warm cooperative setup without changing member attribution. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/02-mobile.jpg>) |

### 03 · The Core wakes in the hall

`ftue-plug-in` · **Keep**

**Current caption:** Kian plugs in the cable and Parisa presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Kian handles the cable and Parisa presses the button. |
| App | The wake/network sequence fits the authored setup. |
| Scene | The desk-mounted Core and existing wake/ring emphasis support the illustration. |
| Issue | The still shows tour UI, not a hardware startup test. |
| Recommendation | Keep the source copy, emphasis and interactions. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/03-mobile.jpg>) |

### 04 · Parisa joins it from her phone

`ftue-join` · **Keep**

**Current caption:** On her phone's Wi-Fi settings, Parisa joins the Core's own network. Then she chooses the home network from the list.

| Check | Assessment |
| --- | --- |
| Character | Parisa connects the household device from her phone. |
| App | Joining the Core network and choosing home Wi-Fi form a coherent setup sequence. |
| Scene | The phone control is tour UI beside the Core. |
| Issue | No actor-attribution issue arises from a First run phase header. |
| Recommendation | Keep the named participation and exact phone-control structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/04-mobile.jpg>) |

### 05 · Parisa and Kian pick their apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Parisa picks Hermes and Kian picks OpenClaw. They add Baikal and Navidrome, then walk away.

| Check | Assessment |
| --- | --- |
| Character | Each partner chooses a relevant agent; calendar and music support their shared school. |
| App | Hermes, OpenClaw, Baikal and Navidrome match later tasks; internet installation is disclosed. |
| Scene | Continues at the existing Core desk before the household tour. |
| Issue | No concrete contradiction in the transition to later use. |
| Recommendation | Keep the choices, installation note and controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/05-mobile.jpg>) |

### 06 · Quince says good morning

`ftue-hello` · **Revise**

**Current caption:** From the hall desk, Parisa messages the agent she named Quince. Quince answers from the Core beside her, and the day's lessons begin.

**Agent dialogue (current source):** Good morning, Parisa. Quince here. Which student first?

| Check | Assessment |
| --- | --- |
| Character | Parisa initiating the school day's message fits her organising work. |
| App | Hermes chat is appropriate and the chosen-channel disclosure is present. |
| Scene | The hall desk and nearby Core match the actual setting. |
| Issue | The title, body and spoken greeting introduce and self-name a digital persona. |
| Recommendation | Use Hermes or an unnamed agent while keeping Parisa's greeting, speaker ID and transport note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/06-mobile.jpg>) |

### 07 · Parisa moves two lessons

`office-slots` · **Keep**

**Current caption:** Two students swap their Thursday slots, and Parisa moves both lessons in her calendar app. Baikal serves the timetable and contacts from the Core.

| Check | Assessment |
| --- | --- |
| Character | Parisa coordinates a mutually agreed lesson-slot swap. |
| App | The calendar client performs the edit while Baikal serves timetable/contact data, a sound distinction. |
| Scene | The Core is on the hall desk rather than in an invented second office. |
| Issue | No automatic phone connection or unsupported Google Calendar integration is claimed. |
| Recommendation | Keep the manual client action and task-specific comparison; real client configuration remains outside capture proof. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/07-mobile.jpg>) |

### 08 · Quince drafts the holiday notices

`office-quince` · **Revise**

**Current caption:** Three lessons move for a holiday. Parisa messages Quince the new times, and Quince drafts a note for each student. Parisa reads each one and sends it herself.

**Agent dialogue (current source):** Three drafts, one for each student. Each is yours to read and send.

| Check | Assessment |
| --- | --- |
| Character | Parisa supplies new times, checks each student notice and sends it herself. |
| App | Drafting supplied information fits Hermes; the transport note is actually present. |
| Scene | Continues at the Core in the hall. |
| Issue | The title and body retain a named digital persona. |
| Recommendation | Remove the persona and preserve the supplied times, three separate drafts, review/send boundary and note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/08-mobile.jpg>) |

### 09 · The school's passwords in one vault

`office-vault` · **Keep**

**Current caption:** Parisa copies the school's sign-ins from the paper notebook into VaultWarden on the Core. She can look them up with the Bitwarden apps.

| Check | Assessment |
| --- | --- |
| Character | Moving the school's existing sign-ins into a vault fits Parisa's administrative responsibility. |
| App | Manual credential entry and lookup with compatible Bitwarden clients fit VaultWarden. |
| Scene | The hall workspace is suitable; a paper notebook can be offscreen. |
| Issue | No automatic migration, universal privacy or unrelated app operation is promised. |
| Recommendation | Keep the explicit manual transfer and credential-only task. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/09-mobile.jpg>) |

### 10 · The holiday by the sea

`living-photos` · **Keep**

**Current caption:** Both phones back up photos to Immich on the Core over home Wi-Fi. On the sofa, Parisa searches for the sea and finds their holiday pictures.

| Check | Assessment |
| --- | --- |
| Character | Parisa finding shared holiday photographs gives the partners personal life beyond work. |
| App | Phone backup and image search fit Immich; the initial indexing qualification is present. |
| Scene | The sofa is visible in the living-room captures. |
| Issue | No editorial contradiction. Backup selection, permissions and indexing are deployment details, not tested outcomes. |
| Recommendation | Keep the holiday search and indexing note; do not imply screenshots prove the library or both phone connections. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/10-mobile.jpg>) |

### 11 · Kian picks a concert film

`living-tv` · **Keep**

**Current caption:** Kian used Plex for the family’s concert films. This Sunday he streams one from his Core to the living room TV with Jellyfin.

| Check | Assessment |
| --- | --- |
| Character | A concert film fits Kian's musical interests and shared leisure. |
| App | Streaming the family's existing concert films fits Jellyfin and the scoped Plex comparison. |
| Scene | Full desktop frame 11 shows the living-room TV/stand, including its side/back, beside the seating. |
| Issue | The visible TV is scene support, not playback evidence. No supplied streaming catalogue is promised. |
| Recommendation | Keep the owned-library context and existing TV scene. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/11-mobile.jpg>) |

### 12 · Parisa builds the trial lesson form

`kitchen-intake` · **Keep**

**Current caption:** At the kitchen counter, Parisa builds a trial lesson form in OpnForm, with a question for each instrument. The answers are collected on the Core.

| Check | Assessment |
| --- | --- |
| Character | Parisa building a trial-lesson form fits running an online school. |
| App | Instrument questions and collected answers fit OpnForm; public access is explicitly qualified. |
| Scene | The kitchen counter is present, without implying an app demo. |
| Issue | The source and derived cut already carry the outside-access note; it should not be reported missing. |
| Recommendation | Keep the form-building task and note. Do not infer an automatic enrolment or timetable connection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/12-mobile.jpg>) |

### 13 · Kian saves a family recipe

`kitchen-stew` · **Keep**

**Current caption:** Kian's aunt never wrote down her herb stew recipe. At the stove, he adds it to the HomeHub recipe book beside the shopping list.

| Check | Assessment |
| --- | --- |
| Character | Kian saving his aunt's existing recipe is a warm family purpose. |
| App | A recipe book and shopping list fit HomeHub's household target. |
| Scene | The range/stove is visible in the kitchen views. |
| Issue | The recipe is an authored family fact, not grounds for inferring a cuisine, nationality or cultural tradition. |
| Recommendation | Keep the ordinary family-recipe premise and existing Cozi comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/13-mobile.jpg>) |

### 14 · Parisa finds the guitar repair bill

`kitchen-papers` · **Keep**

**Current caption:** The school’s insurer wants the bill for a cracked guitar neck. At the round table, Parisa searches Paperless-ngx on the Core for the repairer’s name and finds the scan.

| Check | Assessment |
| --- | --- |
| Character | Parisa retrieving a school repair bill fits her administrative role. |
| App | Searching an existing scanned bill by repairer fits Paperless-ngx's document archive. |
| Scene | Full desktop frame 14 confirms the named round table. |
| Issue | No legal/insurance judgment or automatic repair-record integration is claimed. |
| Recommendation | Keep the specific scan lookup and task-scoped Google Drive comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/14-mobile.jpg>) |

### 15 · What needs using up first?

`kitchen-fridge` · **Keep**

**Current caption:** At the counter, Parisa checks the fridge against her stock list in Grocy. Spinach and two tubs of yoghurt go into this week’s meal plan.

| Check | Assessment |
| --- | --- |
| Character | Parisa manually checking food before meal planning has a concrete household purpose. |
| App | Stock records and meal planning fit Grocy; the human comparison avoids automatic-fridge implications. |
| Scene | The fridge and adjacent counter exist. The locked pose uses tier 1 but retains the correct target. |
| Issue | No sensor integration or automatic inventory is asserted. |
| Recommendation | Keep the manual stock check and existing app/service mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/15-mobile.jpg>) |

### 16 · A sound check before class

`garden-ntfy` · **Verify**

**Current caption:** On the deck, Parisa gets a reminder to test the microphone before class. Her Activepieces workflow on the Core sends it through ntfy before each trial lesson.

| Check | Assessment |
| --- | --- |
| Character | A microphone-check reminder serves Parisa's online teaching. |
| App | Configured Activepieces schedules and ntfy notifications support the task; timing, connector and phone subscription are unverified. |
| Scene | The deck is visible; receiving a reminder there does not require a modeled phone or microphone. |
| Issue | A working reminder before each trial lesson depends on configuration. The conditional iPhone transport note already exists. |
| Recommendation | Identify Parisa's supplied lesson times and preserve the relay qualification while leaving deployment checks under Verify. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/16-mobile.jpg>) |

### 17 · Watering between lessons

`garden-flowers` · **Keep**

**Current caption:** Kian waters the flower bed between two Saturday lessons. He puts the date in Memos so he can check when he last watered it.

| Check | Assessment |
| --- | --- |
| Character | Kian recording watering between lessons gives him a practical activity outside music. |
| App | A dated manual note fits Memos. |
| Scene | The raised flower bed is visible in the contact sheets. |
| Issue | No watering sensor, automated irrigation or horticultural advice is claimed. |
| Recommendation | Keep the date and recall purpose; no extra device or biography is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/17-mobile.jpg>) |

### 18 · A tricky chord change

`bed-demo` · **Revise**

**Current caption:** Beside the guitar stand, Kian records a tricky chord change for Friday's lesson. He opens AudioMass from the Core and trims the clip in his browser.

| Check | Assessment |
| --- | --- |
| Character | A teacher preparing a difficult chord change for a lesson is a strong work example. |
| App | Single-clip recording/trimming fits the packaged AudioMass; browser editing is correctly distinguished from Core storage. |
| Scene | Full desktop frame 18 confirms the guitar and stand in the upstairs bedroom. |
| Issue | Optional clarity: recording precedes opening the editor, leaving the ordinary import/recording sequence implicit. |
| Recommendation | Open the editor before recording/trimming, or name the import briefly. Retain the Friday purpose and browser processing. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/18-mobile.jpg>) |

### 19 · Kian plans a week of lessons

`bed-notes` · **Keep**

**Current caption:** From the lounge chair, Kian writes next week's lesson plan in Obsidian. It runs in a browser session, and the notes are plain Markdown files on the Core.

| Check | Assessment |
| --- | --- |
| Character | Kian writing lesson plans fits his teaching work. |
| App | The packaged browser-accessed desktop and persistent file volume support the Markdown-vault description. |
| Scene | The lounge chair exists in the same room; full frame 19 need not show every furnishing or an input device. |
| Issue | No native web-app claim or open-source claim is made. Actual vault placement is not demonstrated. |
| Recommendation | Keep the browser-session wording and ordinary note-writing task. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/19-mobile.jpg>) |

### 20 · Time for reports and enrolment

`bed-term` · **Keep**

**Current caption:** Parisa sets aside time for reports and enrolment in Companion Planning. She lists the forms in Vikunja and ticks them off as they come in.

| Check | Assessment |
| --- | --- |
| Character | Parisa allocating report/enrolment time and tracking returned forms fits her organising role. |
| App | Companion Planning provides time blocks; Vikunja holds the checklist. The actions are separate and manual. |
| Scene | An upstairs household planning task is plausible without inventing another desk. |
| Issue | The declared secondary app is named in the body, and crash-report qualification is present. No automatic OpnForm integration is asserted. |
| Recommendation | Keep the two distinct actions, existing chips and crash-report note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/20-mobile.jpg>) |

### 21 · Kian tries the slower take

`bed-backing` · **Keep**

**Current caption:** Navidrome streams two backing tracks from the Core to Kian’s phone. Sitting on the bed, he picks the slower take for Friday’s class. There’s time for that chord change.

| Check | Assessment |
| --- | --- |
| Character | Kian comparing two takes for Friday's class connects to the difficult chord change. |
| App | Navidrome streams an existing music collection; Kian chooses an already slower take. |
| Scene | The bed, guitar and upstairs setting are supported by the captures. |
| Issue | The caption does not claim time-stretching, an included Spotify catalogue or automatic transfer from AudioMass. |
| Recommendation | Keep the selection of existing tracks and the teaching payoff. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/21-mobile.jpg>) |

### 22 · Plum fills in the string order

`bed-strings` · **Revise**

**Current caption:** The old strings have gone dull. Kian asks Plum to open the supplier's website and fill in the order form. He checks every field and sends it himself.

**Agent dialogue (current source):** The order form is filled in. The address is the field to check.

| Check | Assessment |
| --- | --- |
| Character | Replacing dull guitar strings fits Kian's playing and teaching. |
| App | Browser preparation fits OpenClaw; manual access to the completed form remains Verify for this wrapper/configuration. |
| Scene | Full mobile frame 22 clearly shows the guitar and stand; it is not a website demonstration. |
| Issue | A named digital persona remains and the human handoff to the filled browser form is unspecified. |
| Recommendation | Remove the persona; scope preparation/submission consistently across body, dialogue and profile limits while preserving the internet note and human approval. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/22-mobile.jpg>) |

### 23 · The music school in the hall

`outro-street` · **Keep**

**Current caption:** From the hall desk, one Companion Core serves Parisa's lesson calendar and Kian's collection of backing tracks.

| Check | Assessment |
| --- | --- |
| Character | The recap gives Parisa's timetable and Kian's backing tracks equal space. |
| App | The calendar/music recap stays within the preceding app tasks. |
| Scene | The street view closes the Modern Pavilion tour coherently. |
| Issue | No room-beat doer rule applies to the outro. The separate closing-card invitation needs alignment. |
| Recommendation | Keep the human names, hall-desk recap and existing path; revise only the separate CTA invitation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/rahimi/23-mobile.jpg>) |

## Closing review

**Current closing:** Your lesson calendar, forms and music can run on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The invitation says to browse the Companion Hub store and pick apps, while the actual button is See Companion Core at https://ci.computer/core.

**Recommendation:** Invite exploration of Companion Core using the existing lesson-calendar, forms and music purposes. Preserve the button label and URL; avoid blanket privacy, price, migration or included-content claims and omit the engine-added signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Parisa moves two lessons

`rahimi-scene-01-office-slots` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| office-slots | Two students swap their Thursday slots, and Parisa moves both lessons in her calendar app. Baikal serves the timetable and contacts from the Core. | Baikal, alternative to Google Calendar | — |

**Issue:** The exact part retains the calendar-client/Baikal distinction. Hook, Baikal/Google Calendar chips and Core destination fit the school timetable task.

**Recommendation:** Keep the manual lesson swap and existing fiction, ownership and stylised-art disclosures.

### 02 · Kian picks a concert film

`rahimi-scene-02-living-tv` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-tv | Kian used Plex for the family’s concert films. This Sunday he streams one from his Core to the living room TV with Jellyfin. | Jellyfin, alternative to Plex | — |

**Issue:** The family's concert-film library, Jellyfin/Plex comparison and actual TV context form a sound excerpt. The download CTA is coherent.

**Recommendation:** Keep the owned-library task and disclosures without implying supplied concert content or demonstrated playback.

### 03 · Kian saves a family recipe

`rahimi-scene-03-kitchen-stew` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-stew | Kian's aunt never wrote down her herb stew recipe. At the stove, he adds it to the HomeHub recipe book beside the shopping list. | HomeHub, alternative to Cozi | — |

**Issue:** The HomeHub recipe/shopping task fits the existing family premise and Cozi comparison; no cultural inference or automatic integration is needed.

**Recommendation:** Keep the hook, full caption, Core destination and current disclosures.

### 04 · A tricky chord change

`rahimi-scene-04-bed-demo` · 17.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| bed-demo | Beside the guitar stand, Kian records a tricky chord change for Friday's lesson. He opens AudioMass from the Core and trims the clip in his browser. | AudioMass, alternative to Adobe Audition | — |

**Issue:** The exact part inherits the small recording-before-editor sequencing gap. The AudioMass/Audition task comparison itself is supported.

**Recommendation:** Carry the concise record/import sequence clarification from source, retaining browser processing, guitar context and download CTA.

### 05 · Quince drafts the holiday notices

`rahimi-scene-05-office-quince` · 17.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| office-quince | Three lessons move for a holiday. Parisa messages Quince the new times, and Quince drafts a note for each student. Parisa reads each one and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The hook and exact part retain the digital persona. The actual per-part chat-service note and runtime attribution footer are present.

**Recommendation:** Carry unnamed-agent/Hermes wording from source; preserve supplied times, manual review/send and the existing note. Keep the stable derived ID.

### 06 · The school's passwords in one vault

`rahimi-scene-06-office-vault` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| office-vault | Parisa copies the school's sign-ins from the paper notebook into VaultWarden on the Core. She can look them up with the Bitwarden apps. | VaultWarden, alternative to LastPass | — |

**Issue:** The caption explicitly transfers existing sign-ins manually and uses compatible clients. VaultWarden/LastPass chips and download destination match.

**Recommendation:** Keep the bounded credential task and existing disclosures.

### 07 · The holiday by the sea

`rahimi-scene-07-living-photos` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-photos | Both phones back up photos to Immich on the Core over home Wi-Fi. On the sofa, Parisa searches for the sea and finds their holiday pictures. | Immich, alternative to Google Photos | The first start can take a while as Immich indexes the library. |

**Issue:** The exact part includes both backup/search and the actual first-indexing note. Immich/Google Photos chips and Core destination fit.

**Recommendation:** Keep the holiday search and qualification; do not describe the note as dropped or the library as independently tested.

### 08 · Parisa builds the trial lesson form

`rahimi-scene-08-kitchen-intake` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-intake | At the kitchen counter, Parisa builds a trial lesson form in OpnForm, with a question for each instrument. The answers are collected on the Core. | OpnForm, alternative to Typeform | A form shared with the public needs outside access to the Core. |

**Issue:** The exact part includes the public-access note. OpnForm/Typeform chips and download CTA fit the form-building example.

**Recommendation:** Keep the note and scope to building/collecting the trial form, without adding automatic enrolment or remote-access proof.

### 09 · Parisa finds the guitar repair bill

`rahimi-scene-09-kitchen-papers` · 18.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-papers | The school’s insurer wants the bill for a cracked guitar neck. At the round table, Parisa searches Paperless-ngx on the Core for the repairer’s name and finds the scan. | Paperless-ngx, alternative to Google Drive | — |

**Issue:** The excerpt makes a concrete scanned-bill search at the verified round table. Paperless-ngx/Google Drive chips and Core CTA fit document retrieval.

**Recommendation:** Keep the repair-bill purpose and disclosures; no insurer integration or claim outcome should be added.

### 10 · What needs using up first?

`rahimi-scene-10-kitchen-fridge` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-fridge | At the counter, Parisa checks the fridge against her stock list in Grocy. Spinach and two tubs of yoghurt go into this week’s meal plan. | Grocy, alternative to AnyList | — |

**Issue:** Parisa checks recorded stock against the fridge herself. Grocy/AnyList chips and download destination fit the task.

**Recommendation:** Keep the human stock check and food-use motivation without inventing sensors, savings or recipe integration.

## Character ads

### Parisa · rahimi-parisa

**Current hook:** Parisa moves two lessons

**Current captions:** Two students swap their Thursday slots, and Parisa moves both lessons in her calendar app. Baikal serves the timetable and contacts from the Core.

**Keep:** The current manifest selects office-slots. The lesson-swap caption fits Parisa's role and correctly separates the calendar client from Baikal. No digital persona appears in this excerpt.

**Recommendation:** Keep the full caption, Baikal/Google Calendar chips, disclosures and See Companion Core destination. Manifest ready status is not app/configuration certification.

### Kian · rahimi-kian

**Current hook:** Kian picks a concert film

**Current captions:** Kian used Plex for the family’s concert films. This Sunday he streams one from his Core to the living room TV with Jellyfin.

**Keep:** The current manifest selects living-tv. Kian's concert-film interest, owned library, Jellyfin/Plex comparison and visible TV context are coherent.

**Recommendation:** Keep the caption, disclosures and Core CTA. Do not treat this script plan as recorded playback or a new audiovisual master.

## Short-film selection

**Revise:** The selected eight beats are ftue-delivery, ftue-plug-in, ftue-hello, office-slots, living-tv, kitchen-stew, bed-demo and outro-street. They cover both partners and six chapters with a coherent school/home/music arc. The greeting inherits the persona issue and the AudioMass scene has an optional sequence clarification. The plan estimates 92.742 seconds; baked durations are estimated and voiceSha is null.

**Recommendation:** Keep the eight film flags, order and spatial path. Carry the source identity removal and brief audio-sequence clarification, preserve warm family participation and disclosures, and let the parent refresh timing. No additional performance, app demo or independent voiced master is established.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Kian brings the Companion Core through the front door. Parisa clears a space for it on the hall desk. |
| ftue-plug-in | Kian plugs in the cable and Parisa presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | From the hall desk, Parisa messages the agent she named Quince. Quince answers from the Core beside her, and the day's lessons begin. |
| office-slots | Two students swap their Thursday slots, and Parisa moves both lessons in her calendar app. Baikal serves the timetable and contacts from the Core. |
| living-tv | Kian used Plex for the family’s concert films. This Sunday he streams one from his Core to the living room TV with Jellyfin. |
| kitchen-stew | Kian's aunt never wrote down her herb stew recipe. At the stove, he adds it to the HomeHub recipe book beside the shopping list. |
| bed-demo | Beside the guitar stand, Kian records a tricky chord change for Friday's lesson. He opens AudioMass from the Core and trims the clip in his browser. |
| outro-street | From the hall desk, one Companion Core serves Parisa's lesson calendar and Kian's collection of backing tracks. |

## Recommended next update

- Make a later copy-only pass for rahimi-01 through rahimi-05. Retain the exact house/slug, cast identities/ages/work/archetypes, app and service mappings, attribution/approval IDs, beat/chapter order, spatial values, film flags, controls and CTA.
- Remove both companion identities and personality fields, visible self-naming and hidden legacy references while retaining operational jobs, runtime, voice, memory and human review/send limits. Keep legacy IDs stable.
- Leave the installed browser handoff and scheduled-notification setup under Verify. Scope any immediately updated copy through supplied inputs and concrete human actions, without new controls or server tutorials.
- Clarify the optional audio recording/import sequence and align the closing invitation with Core. Preserve the source notes that already qualify chat, indexing, public forms, telemetry and website access.
- After source approval, let the parent regenerate the ten derived plans, two character ads and film timing. No app, scene, prop or interaction change is recommended.

## Product evidence

- [HomeHub upstream project](https://github.com/surajverma/homehub): HomeHub targets shared family utilities and includes shopping lists and a recipe book. This supports saving the existing family recipe; it does not establish household data or prove this family's session.

- [AudioMass upstream project](https://github.com/pkalogiros/AudioMass): AudioMass is a browser-based audio editor. Current upstream advertises newer multitrack work; the inspected Hub packaging notes identify an older single-track build with recording, trimming and export. No newer feature or Core-side recording storage is assumed.

- [LinuxServer Obsidian image documentation](https://docs.linuxserver.io/images/docker-obsidian/): The image exposes the desktop GUI through a browser and persists settings/files under /config. This supports the browser-session description with an appropriately saved vault, without establishing this household's vault contents or installed version.

- [OpenClaw browser profiles and handoff](https://docs.openclaw.ai/tools/browser/profiles): Current upstream documents isolated browser profiles and manual Take control in supported Gateway-host browser sessions. This establishes that human handoff is possible, but not that the inspected older CI wrapper, browser route and supplier form provide it.

- [Activepieces Schedule integration](https://www.activepieces.com/pieces/schedule): Configured schedule triggers can start flows at fixed intervals or cron times. This supports lesson-time reminders after their timing is supplied; it does not establish automatic discovery of trial lessons.

- [Activepieces ntfy integration](https://www.activepieces.com/pieces/ntfy): A configured ntfy connection can send notifications from a flow. Current connector availability does not prove that the pinned household deployment has an authenticated, published flow or subscribed receiving phone.

- [ntfy iOS instant notification configuration](https://docs.ntfy.sh/config/#ios-instant-notifications): Timely self-hosted iOS push needs a configured upstream relay; without it delivery can be delayed. This supports the existing conditional iPhone disclosure and identifies configuration still needing verification.

## Limits

- This is a read-only production audit. Reviewed the authored source, bake/locked poses, house and plan, app catalogue/media metadata, exact Batch 05 script snapshot, both current manifest ads, relevant sibling package configurations and seven focused primary sources. The only phase-two write is this report.
- Inspected both /home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/rahimi-desktop.jpg and rahimi-mobile.jpg, plus screenshots/rahimi/11-desktop.jpg, 14-desktop.jpg, 18-desktop.jpg, 16-mobile.jpg, 19-desktop.jpg and 22-mobile.jpg.
- The capture index records all 23 stops in desktop 1280x720 and mobile 390x844 views: 46 shown frames, no horizontal page overflow, recorded target overlap 0, no demo pins and no More panels. Bounded caption cards may scroll; an initially cropped footer is not automatically inaccessible or absent.
- Still captures support room/prop/copy assessment. They do not demonstrate actual app, device, calendar, website, media-player or notification operation, and Keep is not geometry or release certification.
- The plan places the Core on a desk surface in the hall. The house/captures support the round table, living-room TV, bedroom lounge chair, bed and guitar stand; the site also contains the pool. Offscreen people, phones, notebooks, microphones and recording devices were not treated as missing-prop defects.
- Locked poses resolve to the authored target roles without anchor fallback; kitchen-fridge uses tier 1. This is placement evidence, not certification of every camera transition.
- The exact ten derived plans were reviewed for hooks, complete part text, notes, chips and end cards. The notice, photo and form cuts retain their actual chat-service, indexing and public-access notes respectively; no renderer omission is assumed.
- The parent reports no matching local MP4/WebM files for this batch after repository/Desktop searches. No new render discovery or video generation was performed. These ten plans, two ads and selected film are scripts, not independent voiced 18-second UnCloud masters.
- Accepted app-media examples include an Immich welcome/library view and Companion Planning sample data. Missing or rejected approved screenshots, setup pages and remote-desktop chrome do not establish product failure or these household workflows.
- Current upstream OpenClaw documents a manual-control path, but the inspected CI package pins 2026.9.9 while catalogue metadata lists 2026.10.13. Browser route, authentication, supplier compatibility and manual handoff remain Verify.
- Activepieces scheduling and ntfy connection/subscription remain Verify. The inspected ntfy package leaves upstream relay configuration blank by default, so timely iPhone delivery must not be assumed. No phone operating system was inferred.
- AudioMass packaging identifies a stateless older single-track editor with recording/export. Newer upstream multitrack features were not attributed to it. The existing source already avoids saying recordings are stored on the Core.
- The inspected Obsidian image persists /config and exposes a desktop through a browser. Its pin differs from the catalogue version; no installed-version, vault-placement, licence or live service test was performed. No paid feature or saving is promised by this story.
- No authored profile bios, day outline or detail panels are present. Member jobs, agent jobs/limits, capability text, chapter sequence, all dialogue, closing and author notes were reviewed without inventing household facts.
- First-run and outro can name family participants without individual actor attribution. Ordinary separate scheduling examples and the source's family recipe were not converted into contradictions or cultural biography.
- Historical illustrative housing costs in cost-reference.json are not a current quote, household income or narrative fact and were not used to infer the partners' finances.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/rahimi-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/rahimi-mobile.jpg>)
