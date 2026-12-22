> Historical audit: recommendations were implemented in the [Batch 04 copy update](../family-copy-update-batch-04-2026-12-18/hovsepian.md). Images below preserve the pre-update state; the current Desktop Batch 04 folder contains the revised copy.

# Hovsepian · Twin Gable House · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 24-stop tour gives Araxi a credible newsletter routine, Hagop distinct work for his two clients, and eleven-year-old Nare reading, shopping-list and quiz participation with her grandparents. Most premises fit their people and rooms. Copy changes should remove agent personas, carry the chat-service qualification into the standalone newsletter cut, scope backup and device claims, clarify translation checking, align the closing with its configured Core CTA, and refresh two stale author notes. Configuration questions remain Verify. The bedroom science question and its narrated offscreen experiment are sound; absent people or experiment props are not defects.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Twin Gable House |
| Family / source variant | Hovsepian · hovsepian |
| Estimated construction comparison | $320,000; approximately 183 m² / 1,968 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two grandparents, one grandchild and a Companion Core in the study. |
| Current family introduction | Araxi, a retired teacher, writes the parish newsletter from the study. Hagop, a retired developer, still keeps two consulting clients. Nare, eleven, studies in the small guest bedroom, and one Companion Core in the study serves the household. |
| Source | [content/families/hovsepian.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json) |
| Camera lock | [content/families/hovsepian.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=bghouse-olcia&family=hovsepian) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Araxi | 67 / grandparent | retired teacher, runs the parish newsletter | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Hagop | 70 / grandparent | retired developer, two consulting clients | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Nare | 11 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Araxi’s retired-teacher and newsletter roles support notices, sponsor notes and paperwork. Helping with an invoice is a plausible shared task; it does not require inventing a bookkeeping profession.
- Hagop’s repositories, hours, progress notes and release cards fit the established retired developer with two consulting clients. Kimai-to-Grist-to-LibreOffice actions are human comparisons and transcription, not asserted integrations.
- The draft-only jobs and limits are already bounded: Araxi reads and sends the newsletter; Hagop adds a missing date and sends his note. Preserve these human checks.
- Nare’s family quiz, reading beside Hagop, ingredient request and Spanish pen-pal letter are age-appropriate. No cultural or language biography needs to be inferred.
- Both contact sheets support the Study Core desk, sofa, kitchen island/fridge, Family Room loveseat/shelf/TV, guest bed and driveway. Digital work can be narrated from these rooms without rendering people or their handheld devices.
- The Friday, after-school, month-end, Saturday and remembered-Tuesday examples form a collection of household routines, not one continuous chronological day. No current family.day array or profile.bio fields are authored.
- All ten derived plans retain fictional/scripted/stylised disclosures. Per-part notes and chips were inspected directly; qualifications were not presumed absent from the renderer.

## Findings and recommendations

### hovsepian-01 · P1 · members[].companion; ftue-hello; office-newsletter; living-walnut; derived scene 06 and film greeting

Source still assigns Saffron and Walnut personal identities and personality traits. The greeting includes a naming backstory and spoken self-identification. Generic Agent labels in current UI do not remove these authored identities.

**Recommendation:** Remove both companion name and personality keys, naming backstory and personal-agent references in captions/dialogue. Use the agent or the actual product name Hermes. Keep human names, operational jobs/limits, runtime/voice/memory, IDs and approval handoffs; leave living-walnut as a stable beat ID.

**Evidence:** [content/families/hovsepian.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:28>); [content/families/hovsepian.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:31>); [content/families/hovsepian.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:50>); [content/families/hovsepian.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:53>); [content/families/hovsepian.json:255](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:255>); [content/families/hovsepian.json:261](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:261>); [content/families/hovsepian.json:327](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:327>); [content/families/hovsepian.json:624](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:624>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:749](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:749>)

### hovsepian-02 · P2 · office-newsletter; living-walnut; standalone newsletter scene; author note on first-Hermes disclosure

The full tour discloses chat-service transit at ftue-hello. Scene 06 contains only office-newsletter, with note:null and agent attribution at the end; it cannot inherit the earlier transit note. Hub local inference support does not make the messaging channel local.

**Recommendation:** Retain the local-model premise and manual notice/client-point inputs. Put the concise chat-service qualification on the repeated Hermes task beats so the standalone newsletter cut carries it. Preserve the first-run disclosure and human review/send lines; avoid broader privacy or external-service price promises.

**Evidence:** [content/families/hovsepian.json:257](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:257>); [content/families/hovsepian.json:327](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:327>); [content/families/hovsepian.json:624](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:624>); [content/families/hovsepian.json:929](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:929>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:754](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:754>); [../CI-Marketplace/apps/ci-hermes/config.json:29](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:29>); [../CI-Marketplace/apps/ci-hermes/config.json:63](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:63>)

### hovsepian-03 · P2 · living-archive.popup.body and capability; backup assumptions

The caption states that Duplicati backs up finished films to a separate disk beside the Core. The inspected package mounts only its /data state, and its README explicitly leaves other source paths and destinations unwired. No backup job, disk mount, encryption choice or restore was verified. This is an unverified setup, not a Duplicati failure.

**Recommendation:** Keep Hagop’s wish for a second copy of the digitised films. Use a planning or conditional backup action until selected films and a separate local destination are accessible. Scope encryption to the configured backup job. Record source/destination access and a restore check in concise author notes; do not promise a visible disk or default cross-app access.

**Evidence:** [content/families/hovsepian.json:726](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:726>); [content/families/hovsepian.json:745](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:745>); [../CI-Marketplace/apps/duplicati/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:12>); [../CI-Marketplace/apps/duplicati/README.md:51](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:51>); [../CI-Marketplace/apps/duplicati/README.md:62](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:62>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1455](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1455>)

### hovsepian-04 · P2 · nare-letter.popup.body

Checking a few sentences after writing in Spanish is ambiguous: it can suggest proofreading or grammatical validation. The app supplies machine translation, and the declared package includes English and Spanish. No unsupported-language contradiction was found.

**Recommendation:** Make the action a comparison with an English translation before Nare chooses her wording. Keep the existing Spanish pen pal, room, app and model-download disclosure. Do not invent fluency, family heritage or a grammar guarantee.

**Evidence:** [content/families/hovsepian.json:855](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:855>); [content/families/hovsepian.json:860](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:860>); [../CI-Marketplace/apps/libretranslate/docker-compose.json:26](</home/liam/devel/ci/CI-Marketplace/apps/libretranslate/docker-compose.json:26>)

### hovsepian-05 · P2 · kitchen-dinners: Baikal server versus phone calendar clients

The dinner-planning purpose fits. Both-phone syncing is possible through configured CalDAV clients, but the package supplies the server, not the phones’ calendar front ends. The current beat only checks a calendar; it does not claim invitation creation, email delivery or automatic acceptance.

**Recommendation:** Name the calendar app as the place Araxi checks the shared schedule, with Baikal providing sync. Keep any configuration qualification in a short note about connected clients on both phones. Retain the dinner/call motivation and do not add an invitation workflow or change app metadata.

**Evidence:** [content/families/hovsepian.json:423](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:423>); [content/families/hovsepian.json:438](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:438>); [../CI-Marketplace/apps/baikal/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/baikal/config.json:9>); [../CI-Marketplace/apps/baikal/docker-compose.json:42](</home/liam/devel/ci/CI-Marketplace/apps/baikal/docker-compose.json:42>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:807](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:807>)

### hovsepian-06 · P2 · garden-drive; IP-camera author note

The task sensibly asks Hagop to inspect footage himself. The author note assumes an owned IP camera, but not enabled recording or retention of Tuesday’s footage. The driveway capture shows a place, not a camera feed or proof of a past event.

**Recommendation:** Keep the shared recollection and Hagop’s human check. Frame the check around available retained driveway footage; add a concise author note covering compatible camera input, recording and retention. Preserve that the camera is not included. Do not promise automatic lorry recognition or remote access.

**Evidence:** [content/families/hovsepian.json:891](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:891>); [content/families/hovsepian.json:930](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:930>); [../CI-Marketplace/apps/frigate/docker-compose.json:11](</home/liam/devel/ci/CI-Marketplace/apps/frigate/docker-compose.json:11>); [../CI-Marketplace/apps/frigate/config.json:9](</home/liam/devel/ci/CI-Marketplace/apps/frigate/config.json:9>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1779](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1779>)

### hovsepian-07 · P2 · closing.body versus closing.cta and character-ad CTA

The body invites visitors to browse the Hub store and pick apps, while the configured story CTA and all three character ads say See Companion Core and link to /core. Shared UI also supplies alternatives/download links, but those do not change the source CTA or the ads’ configured destination.

**Recommendation:** End with a concise invitation to explore Companion Core for the household tasks just shown. Preserve the existing Core CTA label/URL and shared controls. Keep the engine-added signoff out of authored closing text.

**Evidence:** [content/families/hovsepian.json:919](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:919>); [content/families/hovsepian.json:921](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:921>); [assets/story/popup.ts:727](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:727>); [assets/story/film/cut/plan.ts:318](</home/liam/devel/ci/CI-Virtual-Home/assets/story/film/cut/plan.ts:318>); [content/story/ads.json:2900](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2900>); [content/story/ads.json:2980](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:2980>); [content/story/ads.json:3060](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:3060>)

### hovsepian-08 · P3 · author notes: Guest Bedroom inventory and BookLore caption description

One note says the Guest Bedroom contains a bed and chest only, although the house and captures include lamps/decor/plant. Another says nare-reads states that books sit on the Core; the actual caption says Nare opens her class novel. These are stale author notes, not additional rendered narration.

**Recommendation:** Update the notes to match the furnished room and actual reading line. Retain the useful no-extra-desk/screen guidance and BookLore’s external-metadata caveat. Keep a prepared supported book file as an assumption rather than implying transfer of a purchased Kindle library.

**Evidence:** [content/families/hovsepian.json:593](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:593>); [content/families/hovsepian.json:928](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:928>); [content/families/hovsepian.json:931](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:931>); [content/houses/bghouse-olcia.json:970](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bghouse-olcia.json:970>); [content/houses/bghouse-olcia.json:1008](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bghouse-olcia.json:1008>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1617](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1617>)

### hovsepian-09 · P2 · living-tapes.capability and TV playback assumptions

The hidden capability text promises streaming to every screen in the house. The rendered caption is narrower and correctly names digitised family files and the visible Family Room TV. A modelled TV and blank-screen capture do not establish a compatible Jellyfin client or configured playback.

**Recommendation:** Scope capability prose to owned media on compatible devices. Preserve the warm Saturday selection and digitisation prerequisite. Note a loaded media library and compatible TV client as setup to verify; do not imply Jellyfin digitises tapes or that playback has been demonstrated.

**Evidence:** [content/families/hovsepian.json:686](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:686>); [content/families/hovsepian.json:705](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:705>); [content/families/hovsepian.json:930](</home/liam/devel/ci/CI-Virtual-Home/content/families/hovsepian.json:930>); [../CI-Marketplace/apps/jellyfin/docker-compose.json:1](</home/liam/devel/ci/CI-Marketplace/apps/jellyfin/docker-compose.json:1>); [content/houses/bghouse-olcia.json:811](</home/liam/devel/ci/CI-Virtual-Home/content/houses/bghouse-olcia.json:811>); [/home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1374](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/frames.json:1374>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Nare holds every door open | Setup / family context | Hagop | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the named family participation and stair-based arrival. |
| 02 `ftue-unbox` | Unbox the Companion Core | Setup / family context | Araxi | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the unpacking action; retain product-content verification with the parent’s source checks. |
| 03 `ftue-plug-in` | Nare wakes the Core | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the named setup actions and existing wake emphasis. |
| 04 `ftue-join` | Join it from a phone | Setup / family context | Hagop | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the phone sequence and controls. |
| 05 `ftue-pick` | Pick the first agent and apps | [Joplin Server](https://hub.ci.computer/store/joplin), [Forgejo](https://hub.ci.computer/store/forgejo) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the choices and sacred install disclosure; do not imply all clients and accounts are ready merely from selection. |
| 06 `ftue-hello` | Saffron says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Araxi | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Use an unnamed greeting and functional agent wording. Preserve Araxi, the chat-service note, speaker/approval IDs and dialogue control. |
| 07 `office-notes` | A sponsor changes the booking | [Joplin Server](https://hub.ci.computer/store/joplin) | Araxi | take notes and keep to-dos that sync across your devices through your own server | Araxi in the study; medium view of tuxedo sofa | tuxedo sofa; caption navigation only | Keep | Keep the booking note. If clarifying copy, say the note is edited in the Joplin app and synced through Joplin Server; do not portray its admin page as the editor. |
| 08 `office-newsletter` | Five notices for the parish newsletter | [Hermes](https://hub.ci.computer/store/ci-hermes) | Araxi | an agent that connects to chat apps, email and more from one self-hosted app | Araxi in the study; wide view of room | room; caption navigation only | Revise | Use the unnamed agent, retain public input and Araxi’s final checks/send, and carry a concise transit note on this task beat. |
| 09 `office-contract` | When does the contract renew? | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Araxi | scan and file your paperwork; it reads every page, tags it and makes it searchable | Araxi in the study; close view of core | core; caption navigation only | Keep | Keep the manual search and call-back; make reading the date in the source scan clear if tightening the line. |
| 10 `office-invoice` | The month’s hours become an invoice | [LibreOffice](https://hub.ci.computer/store/libreoffice), [Kimai](https://hub.ci.computer/store/kimai) | Araxi | the LibreOffice suite (Writer, Calc and more) in your browser | Araxi in the study; medium view of tuxedo sofa | tuxedo sofa; caption navigation only | Keep | Keep the human transcription and invoice. Preserve Kimai as a declared with app and keep the save action deliberate. |
| 11 `kitchen-dinners` | Dinner between client calls | [Baikal](https://hub.ci.computer/store/baikal) | Araxi | a small CalDAV and CardDAV server for your calendars and contacts | Beside the bread bin; wide view of kitchen island | kitchen island; caption navigation only | Verify | Use calendar-client wording with Baikal sync and a concise setup qualification. Keep the six-o’clock dinner purpose. |
| 12 `kitchen-pudding` | A pudding sends Hagop shopping | [HomeHub](https://hub.ci.computer/store/homehub) | Nare | a shared household shopping list | Beside the bread bin; close view of fridge | fridge; caption navigation only | Keep | Keep the apricot request and human shopping handoff. |
| 13 `living-repo` | Reporting scripts due by noon | [Forgejo](https://hub.ci.computer/store/forgejo) | Hagop | host your own git repositories, issues and pull requests on your Core | Hagop in the family room; medium view of loveseat | loveseat; caption navigation only | Keep | Keep the client motivation and push. Avoid expanding it into automatic delivery or public repository access. |
| 14 `living-hours` | An hour for the invoice | [Grist](https://hub.ci.computer/store/grist), [Kimai](https://hub.ci.computer/store/kimai) | Hagop | a spreadsheet-database with real Python formulas, stored as a SQLite file you can copy | Hagop in the family room; close view of ladder shelf | ladder shelf; caption navigation only | Keep | Keep the manual comparison and subsequent invoice handoff; preserve declared apps and task-local Airtable comparison. |
| 15 `nare-reads` | Nare reads beside Hagop | [BookLore](https://hub.ci.computer/store/booklore) | Nare | manage and read books, comics and PDFs | Hagop in the family room; medium view of loveseat | loveseat; caption navigation only | Keep | Keep the shared reading. Correct the note, preserve the external-metadata qualification, and avoid implying Kindle purchases automatically transfer. |
| 16 `living-walnut` | A missing date in the draft | [Hermes](https://hub.ci.computer/store/ci-hermes) | Hagop | an agent that connects to chat apps, email and more from one self-hosted app | Hagop in the family room; wide view of room | room; caption navigation only | Revise | Use an unnamed agent and preserve the missing-date correction and Hagop’s send. Keep local/channel boundaries concise in the note. |
| 17 `living-release` | Two clients, two release dates | [Planka](https://hub.ci.computer/store/planka) | Hagop | a real-time Kanban board for a team or a family project | Hagop in the family room; close view of ladder shelf | ladder shelf; caption navigation only | Keep | Keep the two client decisions and manual card movement. |
| 18 `living-tapes` | Nare picks the next clip | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Nare | stream your own movies, shows and music to every screen in the house | Hagop in the family room; wide view of wall tv | wall tv; caption navigation only | Verify | Retain the family clip selection. Scope capability to compatible devices and keep media/client prerequisites in concise notes. |
| 19 `living-archive` | A second copy of the tapes | [Duplicati](https://hub.ci.computer/store/duplicati) | Hagop | back up your files with encryption before they leave your Core | Hagop in the family room; medium view of loveseat | loveseat; caption navigation only | Verify | Use a planning or conditional action and qualify accessible sources/destination. Preserve the existing films and local-backup comparison. |
| 20 `nare-lookup` | A lighthouse quiz for her grandparents | [Razzia](https://hub.ci.computer/store/razzia) | Nare | run a quiz night for a small group on your own Core | Nare’s room; wide view of upholstered bed | upholstered bed; caption navigation only | Verify | Keep the authored quiz and grandparents answering. Retain the one-manager-login note; verify the wrapper’s pinned flow and join process before stronger readiness claims. |
| 21 `nare-fractions` | Why does ice float? | [Open WebUI](https://hub.ci.computer/store/open-webui), [Obsidian](https://hub.ci.computer/store/obsidian) | Araxi | chat with models running on your own Core, from any browser | Nare’s room; medium view of room | room; caption navigation only | Keep | Keep the shared question, human checking and manual note. If a later edit needs clearer staging, frame the physical test as offscreen or later without adding props, controls or scenes. |
| 22 `nare-letter` | A letter to a pen pal | [LibreTranslate](https://hub.ci.computer/store/libretranslate) | Nare | translate text and documents on your own Core | Nare’s room; medium view of upholstered bed | upholstered bed; caption navigation only | Revise | Describe comparison with an English translation, retain Nare choosing wording and preserve the model-download note. |
| 23 `garden-drive` | Did the recycling lorry come? | [Frigate](https://hub.ci.computer/store/frigate) | Hagop | a local video recorder with object detection for your IP cameras | Out by the drive; medium view of driveway | driveway; caption navigation only | Verify | Keep the human footage check conditional on available recording; retain camera-not-included and concise recording prerequisites. |
| 24 `outro-street` | Old tapes and new questions | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the named family recap and film flag. Resolve closing.body separately. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Nare holds every door open

`ftue-delivery` · **Keep**

**Current caption:** Up the long brick stair, Hagop carries a parcel with a Companion Core inside. Nare runs ahead to hold each door.

| Check | Assessment |
| --- | --- |
| Character | Hagop carries the parcel while Nare helps with doors; the shared setup is warm and age-appropriate. |
| App | Core delivery is setup, not a third-party app operation. |
| Scene | The raised entry and long stair fit the house/plan; the first frame faces the doorway. |
| Issue | No confirmed editorial contradiction. Offscreen fictional people need not be rendered. |
| Recommendation | Keep the named family participation and stair-based arrival. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/01-mobile.jpg>) |

### 02 · Unbox the Companion Core

`ftue-unbox` · **Keep**

**Current caption:** Inside: the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Nare lines them up while Araxi sets the Core on the desk.

| Check | Assessment |
| --- | --- |
| Character | Araxi and Nare share a simple unpacking task. |
| App | Product contents are authored setup copy, not independently certified hardware contents in this review. |
| Scene | Sheets show the Core on its own Study desk with a monitor; there is no need for a second desk. |
| Issue | The listed loose accessories are narrated, not demonstrated by the capture. |
| Recommendation | Keep the unpacking action; retain product-content verification with the parent’s source checks. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/02-mobile.jpg>) |

### 03 · Nare wakes the Core

`ftue-plug-in` · **Keep**

**Current caption:** Hagop plugs in the cable and steps back. Nare presses the button, and the Core wakes with a Wi-Fi network of its own.

| Check | Assessment |
| --- | --- |
| Character | Hagop plugs in and Nare presses the button under his supervision. |
| App | Core onboarding premise; no third-party integration is asserted. |
| Scene | Both sheets show the Core on its Study desk. The capture does not establish electrical/network behavior. |
| Issue | No attribution issue: First run is the phase label, and setup can name people without member attribution. |
| Recommendation | Keep the named setup actions and existing wake emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/03-mobile.jpg>) |

### 04 · Join it from a phone

`ftue-join` · **Keep**

**Current caption:** In the study doorway, Hagop joins the Core’s own network from his phone, then picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Hagop’s phone setup fits the established retired developer. |
| App | The phone rows describe network selection rather than app operation. |
| Scene | Core/desk framing fits the Study; no rendered phone or person is required. |
| Issue | A scripted phone panel is not a real Wi-Fi connection test. |
| Recommendation | Keep the phone sequence and controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/04-mobile.jpg>) |

### 05 · Pick the first agent and apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Araxi picks Hermes and Joplin Server, and Hagop adds Forgejo. Then the two of them walk away.

| Check | Assessment |
| --- | --- |
| Character | Araxi chooses tools for newsletter notes; Hagop chooses repository hosting. |
| App | Hermes, Joplin Server and Forgejo fit the later routines. Separate client/account setup is not completed by picking a server app. |
| Scene | The Core desk is visible. The phone card is interface copy, not store installation evidence. |
| Issue | The internet-install note is present. First-run named actions are valid despite the phase header. |
| Recommendation | Keep the choices and sacred install disclosure; do not imply all clients and accounts are ready merely from selection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/05-mobile.jpg>) |

### 06 · Saffron says hello

`ftue-hello` · **Revise**

**Current caption:** Araxi messages the agent she named after her favourite spice, and Saffron answers from the Core.

**Agent dialogue (current source):** Hello, Araxi. I am Saffron. Where shall we start?

| Check | Assessment |
| --- | --- |
| Character | Araxi initiating the conversation fits; the invented agent identity/backstory is unnecessary. |
| App | Hermes messaging and local inference are supported by package wiring; chosen chat transit is already disclosed. |
| Scene | Core framing fits. A generic agent badge does not neutralise the personal name in caption or scripted dialogue. |
| Issue | Named persona in title/body/say; included in the selected film. |
| Recommendation | Use an unnamed greeting and functional agent wording. Preserve Araxi, the chat-service note, speaker/approval IDs and dialogue control. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/06-mobile.jpg>) |

### 07 · A sponsor changes the booking

`office-notes` · **Keep**

**Current caption:** A local bakery moves its newsletter advert to June. Araxi updates the booking note on her laptop. Joplin Server syncs it through the Core.

| Check | Assessment |
| --- | --- |
| Character | A newsletter sponsor’s changed booking is directly relevant to Araxi’s role. |
| App | The caption correctly separates updating a note on a client device from Joplin Server syncing it. The server is not the note editor. |
| Scene | Full desktop 07 shows the Study sofa/chair group; no laptop is visible. Narrated laptop use is plausible and does not require a new prop. |
| Issue | No app-role contradiction or blanket privacy claim. The configured Joplin client/server connection was not tested. |
| Recommendation | Keep the booking note. If clarifying copy, say the note is edited in the Joplin app and synced through Joplin Server; do not portray its admin page as the editor. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/07-mobile.jpg>) |

### 08 · Five notices for the parish newsletter

`office-newsletter` · **Revise**

**Current caption:** Araxi sends Saffron five public notices for Friday’s issue. Saffron drafts the page using a local model. Araxi checks each sponsor’s name before sending.

**Agent dialogue (current source):** Your five notices are in, in order. Please read them before you send the newsletter.

| Check | Assessment |
| --- | --- |
| Character | Five public notices and checking sponsor names fit Araxi’s newsletter work. |
| App | Hermes drafts from points Araxi supplies; there is no asserted direct retrieval from Joplin or automatic newsletter sending. |
| Scene | Study room framing supports the task without a second desk or visible person. |
| Issue | Named agent remains; the isolated newsletter cut lacks the earlier chat-service transit note. |
| Recommendation | Use the unnamed agent, retain public input and Araxi’s final checks/send, and carry a concise transit note on this task beat. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/08-mobile.jpg>) |

### 09 · When does the contract renew?

`office-contract` · **Keep**

**Current caption:** Araxi moved the contracts from Google Drive to Paperless-ngx on her Core. Hagop calls upstairs for a renewal date. She searches the scans and calls back.

| Check | Assessment |
| --- | --- |
| Character | Araxi finding a renewal date for Hagop is plausible household support, without inventing a new occupation. |
| App | Paperless-ngx fits searching uploaded scans. Moving documents does not inherently claim an automatic Google Drive connector. |
| Scene | Core/Study framing and calling between the two levels are coherent. |
| Issue | No confirmed contradiction. Searchable scans are an authored premise, not a demonstrated search or OCR guarantee. |
| Recommendation | Keep the manual search and call-back; make reading the date in the source scan clear if tightening the line. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/09-mobile.jpg>) |

### 10 · The month’s hours become an invoice

`office-invoice` · **Keep**

**Current caption:** At month’s end Araxi takes the hours from Kimai and writes the invoice in LibreOffice, in her browser. The finished invoice is saved on the Core.

| Check | Assessment |
| --- | --- |
| Character | Araxi helping with the month-end invoice connects naturally to Hagop’s recorded consulting hours. |
| App | Kimai hours are manually taken into LibreOffice. The package serves LibreOffice through a browser and persists documents under its mounted /config; no automatic connector is claimed. |
| Scene | Study sofa framing is plausible for narrated browser work; no extra desk is required. |
| Issue | No invented savings figure or integration. Saving to the persistent location is a setup/use assumption, not capture evidence. |
| Recommendation | Keep the human transcription and invoice. Preserve Kimai as a declared with app and keep the save action deliberate. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/10-mobile.jpg>) |

### 11 · Dinner between client calls

`kitchen-dinners` · **Verify**

**Current caption:** At the kitchen counter, Araxi checks the calendar Baikal keeps in sync on both phones. Hagop’s last call ends at six, just in time for dinner.

| Check | Assessment |
| --- | --- |
| Character | Planning dinner around Hagop’s last call is concrete shared care. |
| App | Baikal serves CalDAV; calendar clients on both phones must be connected. No invitation process is present. |
| Scene | The visible kitchen island/counter fits checking a schedule. |
| Issue | Two-phone sync is plausible but unverified; avoid presenting the server’s admin UI as the family calendar. |
| Recommendation | Use calendar-client wording with Baikal sync and a concise setup qualification. Keep the six-o’clock dinner purpose. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/11-mobile.jpg>) |

### 12 · A pudding sends Hagop shopping

`kitchen-pudding` · **Keep**

**Current caption:** Friday’s pudding needs apricots, so Nare adds them to the household list in HomeHub. Hagop picks the list up on his way out to the shop.

| Check | Assessment |
| --- | --- |
| Character | Nare requests an ingredient and Hagop shops; this is an appropriate contribution at eleven. |
| App | HomeHub’s shared shopping list fits the narrow Cozi comparison. |
| Scene | Fridge/counter framing fits an ingredient-list check. |
| Issue | No claimed supermarket ordering, recipe import or new household biography. |
| Recommendation | Keep the apricot request and human shopping handoff. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/12-mobile.jpg>) |

### 13 · Reporting scripts due by noon

`living-repo` · **Keep**

**Current caption:** A client needs Hagop’s reporting scripts by noon. From the loveseat, he pushes them to Forgejo on the Core upstairs.

| Check | Assessment |
| --- | --- |
| Character | Hagop’s client reporting scripts fit his developer work. |
| App | Forgejo is suitable for saving/pushing Git source. The line does not need to mean the client receives code automatically. |
| Scene | The Family Room loveseat is visible, with the Study Core upstairs. |
| Issue | A repository push is a development checkpoint; client access or delivery has not been established. |
| Recommendation | Keep the client motivation and push. Avoid expanding it into automatic delivery or public repository access. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/13-mobile.jpg>) |

### 14 · An hour for the invoice

`living-hours` · **Keep**

**Current caption:** Hagop logs an hour in Kimai after a client call. He compares the total with his estimate in Grist before Araxi prepares the invoice.

| Check | Assessment |
| --- | --- |
| Character | Recording one client hour and comparing an estimate fit Hagop; Araxi’s invoice action connects the two people. |
| App | Kimai tracks time and Grist holds the estimate. He compares them himself; no sync connector is claimed. |
| Scene | The shelf/room close view is contextual, not a spreadsheet demonstration. |
| Issue | The month-end invoice earlier and an hour logged here are separate routine examples, not a confirmed time-order contradiction. |
| Recommendation | Keep the manual comparison and subsequent invoice handoff; preserve declared apps and task-local Airtable comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/14-mobile.jpg>) |

### 15 · Nare reads beside Hagop

`nare-reads` · **Keep**

**Current caption:** After school, Nare curls up beside Hagop on the loveseat. She opens her class novel in BookLore while he reads his own book.

| Check | Assessment |
| --- | --- |
| Character | Reading a class novel beside Hagop fits Nare’s age and the loving household. |
| App | BookLore supports a prepared imported book and browser reading. External metadata fetching remains a separate caveat. |
| Scene | The loveseat is visible in both sheets; offscreen readers and device use are valid narration. |
| Issue | The reading line itself is sound. Only the author note misdescribes its text. |
| Recommendation | Keep the shared reading. Correct the note, preserve the external-metadata qualification, and avoid implying Kindle purchases automatically transfer. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/15-mobile.jpg>) |

### 16 · A missing date in the draft

`living-walnut` · **Revise**

**Current caption:** Hagop sends Walnut three points for a client note. Walnut drafts it using the Core’s local model. Hagop adds the missing date and sends it himself.

**Agent dialogue (current source):** Three points, three paragraphs. One date is blank, so please fill it in before sending.

| Check | Assessment |
| --- | --- |
| Character | Hagop supplies client points, adds a missing date and sends the note himself; these are strong human checks. |
| App | Hermes drafting from a message fits. Local inference is supported, while message transit uses the configured service. |
| Scene | The Family Room wide view supports narrated work; no live app operation is shown. |
| Issue | Personal agent name remains in body; the repeated messaging task has no transit note of its own. |
| Recommendation | Use an unnamed agent and preserve the missing-date correction and Hagop’s send. Keep local/channel boundaries concise in the note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/16-mobile.jpg>) |

### 17 · Two clients, two release dates

`living-release` · **Keep**

**Current caption:** The same fix goes to both clients. Hagop moves the first card to testing on his Planka board. The second client wants to wait until Monday.

| Check | Assessment |
| --- | --- |
| Character | Tracking two clients’ distinct testing/release preferences fits the stated workload. |
| App | Moving Kanban cards in Planka is plausible; no deployment automation is asserted. |
| Scene | Shelf/Family Room framing is contextual and does not pretend to show a board. |
| Issue | The delayed Monday release can be a separate project example, not a contradiction with the noon scripts. |
| Recommendation | Keep the two client decisions and manual card movement. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/17-mobile.jpg>) |

### 18 · Nare picks the next clip

`living-tapes` · **Verify**

**Current caption:** On Saturday morning Nare picks a clip from Hagop’s digitised holiday tapes. Jellyfin plays it from the Core to the family room TV.

| Check | Assessment |
| --- | --- |
| Character | Nare choosing Hagop’s digitised family holiday clip makes a warm shared Saturday routine. |
| App | Jellyfin plays owned prepared media; the package has a media mount. TV-client compatibility and loaded library remain unverified. |
| Scene | Full desktop 18 shows the actual Family Room wall TV and shelf; its blank screen is not a playback demonstration. |
| Issue | Rendered caption has the right owned-file boundary. The inherited hidden every-screen capability is too broad. |
| Recommendation | Retain the family clip selection. Scope capability to compatible devices and keep media/client prerequisites in concise notes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/18-mobile.jpg>) |

### 19 · A second copy of the tapes

`living-archive` · **Verify**

**Current caption:** One of the old tapes snapped during the transfer. Hagop uses Duplicati to back up the finished films to a separate disk beside the Core.

| Check | Assessment |
| --- | --- |
| Character | Hagop wanting another copy after a damaged original is a concrete motivation. |
| App | Duplicati can perform configured backups, but this package exposes only its own state by default. |
| Scene | The view remains the Family Room loveseat; it does not establish a separate disk beside the upstairs Core. |
| Issue | Film access, local destination and backup-job/restore setup are unverified. |
| Recommendation | Use a planning or conditional action and qualify accessible sources/destination. Preserve the existing films and local-backup comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/19-mobile.jpg>) |

### 20 · A lighthouse quiz for her grandparents

`nare-lookup` · **Verify**

**Current caption:** From her room, Nare hosts a lighthouse quiz she wrote in Razzia. The Core runs the game. Araxi and Hagop answer on their own devices.

| Check | Assessment |
| --- | --- |
| Character | A lighthouse quiz written by Nare for her grandparents is age-appropriate; hosting does not require a new biography. |
| App | Razzia’s small-group manager/player workflow fits. The Hub entrypoint seeds legacy game.json credentials; current upstream documents an environment password. The pinned flow was not run. |
| Scene | The guest bed/room is a plausible place to host digitally. Separate players can be offscreen in other rooms; no giant display is essential. |
| Issue | Prepared quiz, manager login and player joining remain installed-version questions, not a confirmed unsupported capability or broken package. |
| Recommendation | Keep the authored quiz and grandparents answering. Retain the one-manager-login note; verify the wrapper’s pinned flow and join process before stronger readiness claims. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/20-mobile.jpg>) |

### 21 · Why does ice float?

`nare-fractions` · **Keep**

**Current caption:** Araxi asks a local model in Open WebUI why ice floats. She and Nare try it with an ice cube. Nare records the result in Obsidian.

| Check | Assessment |
| --- | --- |
| Character | Araxi’s retired-teacher role and Nare’s science curiosity make the shared question and checking activity credible. |
| App | Open WebUI can use the Core’s configured local model; manually recording in declared Obsidian does not claim integration or guaranteed correctness. |
| Scene | Full desktop 21 and both sheets show the guest bed, chest/decor and plant. Digital discussion can occur here; the ice test can be a narrated offscreen action. |
| Issue | No confirmed scene contradiction. The caption does not call this a rendered demo or say the experiment occurs on the bed. |
| Recommendation | Keep the shared question, human checking and manual note. If a later edit needs clearer staging, frame the physical test as offscreen or later without adding props, controls or scenes. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/21-mobile.jpg>) |

### 22 · A letter to a pen pal

`nare-letter` · **Revise**

**Current caption:** Nare writes her pen pal a letter in Spanish. Then she uses LibreTranslate on the Core to check a few sentences.

| Check | Assessment |
| --- | --- |
| Character | The established Spanish pen-pal letter suits a learner; no heritage or fluency should be inferred. |
| App | English/Spanish translation is supported; sentence checking needs an explicit translation purpose. |
| Scene | The bed/room view supports writing or checking on a narrated device. |
| Issue | The present check wording can be mistaken for grammar validation; the download disclosure is already present. |
| Recommendation | Describe comparison with an English translation, retain Nare choosing wording and preserve the model-download note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/22-mobile.jpg>) |

### 23 · Did the recycling lorry come?

`garden-drive` · **Verify**

**Current caption:** Hagop and Araxi remember Tuesday differently. Hagop checks the driveway footage in Frigate on the Core to see whether the recycling lorry came.

| Check | Assessment |
| --- | --- |
| Character | A friendly disagreement about recycling and Hagop checking footage is a sound shared purpose. |
| App | Frigate can review configured retained camera footage. He identifies the event; no specialist lorry detector is needed. |
| Scene | Full desktop 23 and mobile show the driveway/car/entry, not a live or recorded feed. The camera may be offscreen. |
| Issue | Owned-camera assumption exists, but recording/retention for Tuesday is unverified. |
| Recommendation | Keep the human footage check conditional on available recording; retain camera-not-included and concise recording prerequisites. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/23-mobile.jpg>) |

### 24 · Old tapes and new questions

`outro-street` · **Keep**

**Current caption:** The study Core holds Hagop’s holiday films and hosts the quiz Nare wrote for her grandparents.

| Check | Assessment |
| --- | --- |
| Character | Hagop’s holiday films and Nare’s quiz bring the two generations together. |
| App | The recap repeats existing media and quiz premises without introducing another app. |
| Scene | The exterior/street view closes the house tour coherently. |
| Issue | No attribution issue: outro can name family members. The separate closing CTA needs alignment, not this sound recap. |
| Recommendation | Keep the named family recap and film flag. Resolve closing.body separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/hovsepian/24-mobile.jpg>) |

## Closing review

**Current closing:** Your newsletter, client files, old films and homework can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** Configured CTA is See Companion Core → https://ci.computer/core, also used by the three character ads. The closing instead explicitly tells the visitor to browse the Hub store and pick apps. Shared page/tour UI offers additional alternatives/download links; the configured CTA still remains Core hardware.

**Recommendation:** Replace the final store-shopping instruction with a warm invitation to explore Companion Core for the demonstrated household tasks. Keep CTA label/destination and shared controls. Leave the signoff to the engine.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · When does the contract renew?

`hovsepian-scene-01-office-contract` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| office-contract | Araxi moved the contracts from Google Drive to Paperless-ngx on her Core. Hagop calls upstairs for a renewal date. She searches the scans and calls back. | Paperless-ngx, alternative to Google Drive | — |

**Issue:** Manual contract search fits Araxi and the Core scene. Per-part note is null, with the correct task-specific Paperless/Google Drive chips; no additional integration is claimed.

**Recommendation:** Keep the source task and script disclosures. It is a 17.07-second estimated derived plan, not a verified search or independent voiced master.

### 02 · Reporting scripts due by noon

`hovsepian-scene-02-living-repo` · 15.00 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-repo | A client needs Hagop’s reporting scripts by noon. From the loveseat, he pushes them to Forgejo on the Core upstairs. | Forgejo, alternative to GitHub | — |

**Issue:** Developer/source-control fit is strong. The clip shows a local repository checkpoint; it does not establish client delivery.

**Recommendation:** Keep the push and client motivation with the existing download CTA. Avoid adding automatic sharing or offsite access claims.

### 03 · Nare picks the next clip

`hovsepian-scene-03-living-tapes` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-tapes | On Saturday morning Nare picks a clip from Hagop’s digitised holiday tapes. Jellyfin plays it from the Core to the family room TV. | Jellyfin, alternative to Plex | — |

**Issue:** The family media premise and visible TV fit; the clip does not prove compatible TV playback. It correctly names digitised files rather than tape conversion.

**Recommendation:** Retain the Saturday family selection, scope inherited capability, and carry media/client qualification from the revised source as appropriate. Preserve the Core CTA.

### 04 · A lighthouse quiz for her grandparents

`hovsepian-scene-04-nare-lookup` · 16.67 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nare-lookup | From her room, Nare hosts a lighthouse quiz she wrote in Razzia. The Core runs the game. Araxi and Hagop answer on their own devices. | Razzia | — |

**Issue:** The single Razzia part correctly tells a family quiz with one app chip and no SaaS replacement claim. Prepared manager/player access is untested.

**Recommendation:** Keep Nare’s authored quiz and grandparents’ answers. Verify the pinned manager/join setup; do not turn this script into a claim of a recorded game.

### 05 · A sponsor changes the booking

`hovsepian-scene-05-office-notes` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| office-notes | A local bakery moves its newsletter advert to June. Araxi updates the booking note on her laptop. Joplin Server syncs it through the Core. | Joplin Server, alternative to Evernote | — |

**Issue:** The caption makes Joplin Server the sync service, not the editor. A narrated laptop need not be modelled beside the visible sofa.

**Recommendation:** Keep the sponsor-note change; optionally clarify Joplin client wording without adding apps or controls. Preserve the task-local Evernote chips.

### 06 · Five notices for the parish newsletter

`hovsepian-scene-06-office-newsletter` · 16.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| office-newsletter | Araxi sends Saffron five public notices for Friday’s issue. Saffron drafts the page using a local model. Araxi checks each sponsor’s name before sending. | Hermes | — |

**Issue:** The exact part names a personal agent and has note:null. End attribution names the software owners but does not supply the full tour’s earlier chat-transit qualification.

**Recommendation:** Use the unnamed agent, keep Araxi’s sponsor-name check/send, and attach the concise messaging note to the source beat for regeneration.

### 07 · The month’s hours become an invoice

`hovsepian-scene-07-office-invoice` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| office-invoice | At month’s end Araxi takes the hours from Kimai and writes the invoice in LibreOffice, in her browser. The finished invoice is saved on the Core. | LibreOffice, alternative to Microsoft Office | — |

**Issue:** Kimai-to-LibreOffice transcription and persistent saving are plausible. The exact two chips name LibreOffice and Microsoft Office; Kimai is already declared with metadata and named in text.

**Recommendation:** Keep the manual invoice action and two-chip comparison. Do not add a third chip or claim an automatic import.

### 08 · Dinner between client calls

`hovsepian-scene-08-kitchen-dinners` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-dinners | At the kitchen counter, Araxi checks the calendar Baikal keeps in sync on both phones. Hagop’s last call ends at six, just in time for dinner. | Baikal, alternative to Google Calendar | — |

**Issue:** The part checks a shared calendar on phones. Baikal is the server; phone-client configuration has not been demonstrated. No invitation workflow is authored.

**Recommendation:** Clarify the calendar-client action and Baikal sync with concise configuration wording. Preserve dinner timing, declared app and download CTA.

### 09 · A pudding sends Hagop shopping

`hovsepian-scene-09-kitchen-pudding` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-pudding | Friday’s pudding needs apricots, so Nare adds them to the household list in HomeHub. Hagop picks the list up on his way out to the shop. | HomeHub, alternative to Cozi | — |

**Issue:** The ingredient list and Hagop’s shop trip fit Nare, HomeHub and the kitchen/fridge view. The caption claims no online ordering.

**Recommendation:** Keep the simple family handoff, Cozi comparison and existing end disclosures.

### 10 · An hour for the invoice

`hovsepian-scene-10-living-hours` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-hours | Hagop logs an hour in Kimai after a client call. He compares the total with his estimate in Grist before Araxi prepares the invoice. | Grist, alternative to Airtable | — |

**Issue:** A human compares Kimai hours with a Grist estimate. Exact chips remain Grist/Airtable while Kimai is declared and named in the caption.

**Recommendation:** Keep this separate consulting example. Do not add a third chip or describe cross-app automatic syncing.

## Character ads

### Araxi · hovsepian-araxi

**Current hook:** When does the contract renew?

**Current captions:** Araxi moved the contracts from Google Drive to Paperless-ngx on her Core. Hagop calls upstairs for a renewal date. She searches the scans and calls back.

**Keep:** The ready manifest cut uses office-contract only: Araxi searches uploaded scans and calls a renewal date back. Its 17.07-second estimated timeline and accepted status are not app-operation evidence. The shared closing-body issue does not change this cut’s current sole Core CTA.

**Recommendation:** Keep the contract-search premise, existing source beat, task-local Google Drive chips and Core CTA. Regenerate only when parent integrates approved copy; do not describe it as an independently voiced master.

### Hagop · hovsepian-hagop

**Current hook:** Reporting scripts due by noon

**Current captions:** A client needs Hagop’s reporting scripts by noon. From the loveseat, he pushes them to Forgejo on the Core upstairs.

**Keep:** The ready cut uses living-repo only. Saving client scripts fits Hagop and the loveseat scene; nothing establishes automatic delivery to the client. Duration is estimated at 15 seconds.

**Recommendation:** Keep the human source-control checkpoint and existing Forgejo/GitHub comparison. Preserve the Core CTA and scripted-scene disclosures.

### Nare · hovsepian-nare

**Current hook:** Nare picks the next clip

**Current captions:** On Saturday morning Nare picks a clip from Hagop’s digitised holiday tapes. Jellyfin plays it from the Core to the family room TV.

**Verify:** The ready cut uses living-tapes only and shows the correct TV context. It is a 15.87-second estimated plan, with no evidence of media loading or client playback.

**Recommendation:** Retain Nare’s choice of a digitised family clip. Scope capability and retain compatible-client/loaded-library prerequisites, without implying tape conversion or demonstrated playback.

## Short-film selection

**Revise:** The selected eight parts are ftue-delivery, ftue-plug-in, ftue-hello, office-contract, living-repo, living-tapes, nare-lookup and outro-street. They give all three people meaningful participation and connect setup, work, shared memories and the child’s quiz. The named greeting and closing invitation require copy changes; playback/quiz setup remains Verify. The estimated plan is 92.925 seconds with 208 spoken words including dialogue, closing and engine signoff, not measured recorded speech.

**Recommendation:** Keep the eight selected IDs, scene path and warm named setup/outro. Neutralise the agent identity, align the closing with the Core CTA, and retain prepared media/quiz qualifications. Aim below 205 words while preserving the 215-word ceiling; parent can refresh timing after approved copy. Do not infer a new film or ten voiced masters from these plans.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Up the long brick stair, Hagop carries a parcel with a Companion Core inside. Nare runs ahead to hold each door. |
| ftue-plug-in | Hagop plugs in the cable and steps back. Nare presses the button, and the Core wakes with a Wi-Fi network of its own. |
| ftue-hello | Araxi messages the agent she named after her favourite spice, and Saffron answers from the Core. |
| office-contract | Araxi moved the contracts from Google Drive to Paperless-ngx on her Core. Hagop calls upstairs for a renewal date. She searches the scans and calls back. |
| living-repo | A client needs Hagop’s reporting scripts by noon. From the loveseat, he pushes them to Forgejo on the Core upstairs. |
| living-tapes | On Saturday morning Nare picks a clip from Hagop’s digitised holiday tapes. Jellyfin plays it from the Core to the family room TV. |
| nare-lookup | From her room, Nare hosts a lighthouse quiz she wrote in Razzia. The Core runs the game. Araxi and Hagop answer on their own devices. |
| outro-street | The study Core holds Hagop’s holiday films and hosts the quiz Nare wrote for her grandparents. |

## Recommended next update

- Apply hovsepian-01 across source fields, captions and greeting dialogue; remove name/personality keys while retaining operational agent settings and stable IDs.
- Resolve hovsepian-02 and hovsepian-04 through concise messaging and translation wording; keep the existing human review/send checks and sacred disclosures.
- Use conditional or planning language and short author notes for the backup, calendar, retained footage and compatible-media boundaries in hovsepian-03, -05, -06 and -09.
- Align closing.body with its Core CTA (hovsepian-07) and refresh the two stale author notes (hovsepian-08). Do not change apps, scenes, spatial values, interaction controls or CTA metadata.
- Retain sound client/server distinctions: Joplin clients edit notes and Joplin Server syncs them; a calendar client uses Baikal. Do not invent calendar invitations, mail delivery or cross-app integrations.
- Preserve the bedroom digital question and narrated offscreen experiment. Keep the existing cast, affectionate participation and distinct routine examples; do not create a new day outline or inferred cultural biography.
- After any approved copy changes, parent should regenerate the ten derived plans, three character ads and selected film timing from source, retaining their disclosures. No source, bake or manifest was changed by this audit.

## Product evidence

- [Duplicati: Docker configuration and host-file access](https://docs.duplicati.com/platform-specific-guides/using-duplicati-from-docker): The official image persists server state in /data; host source files need access through mounts. This supports a configurable backup task, not proof that this Hub installation can see Jellyfin films or a separate disk.

- [Razzia: upstream README and manager/player workflow](https://github.com/Ralex91/Razzia/blob/main/README.md): Self-hosted quizzes suit small events; a manager hosts and players join using a room code. Current documentation uses MANAGER_PASSWORD. The Hub wrapper instead seeds managerPassword in game.json, so pinned-version compatibility remains untested rather than established as broken.

- [Baikal: CalDAV/CardDAV server and compatible clients](https://sabre.io/baikal/): Baikal is a calendar/contact server with administrative UI and compatible client applications. It supports the shared-calendar premise, but does not establish that both fictional phones are configured or that invitations are delivered.

- [LibreTranslate: supported language pairs](https://docs.libretranslate.com/guides/supported_languages/): English-to-Spanish and Spanish-to-English translation models are listed. Translation comparison is supported; grammatical correctness or a successful installed-model session is not established.

- [Frigate: camera input and recording setup](https://docs.frigate.video/guides/getting_started/): Camera streams and recording must be configured. A retained recording can be reviewed by a person; this does not prove Tuesday’s footage exists, that a recycling lorry is automatically identified, or that a camera is included.

- [BookLore: library reader, imports and external metadata](https://github.com/booklore-app/booklore): BookLore supports imported book files and browser reading, with covers and metadata obtained from external providers. This fits reading a prepared class novel without establishing Kindle-library migration or wholly offline metadata.

- [Open WebUI: local and cloud provider connections](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/): The interface can connect to local model servers or cloud providers. Local use is plausible and supported by the Hub inference wiring inspected here; a particular model, answer, provider selection or experiment was not tested.

## Limits

- Read-only source review covered all 24 authored stops, chapters, tagline/story, member ages/roles/work, companion jobs/limits/identity fields, three say lines, closing and all seven author notes. Current source has no profile bios, family.day or detail panels; no missing sections were invented.
- The older program-2026-10 family brief contains a legacy day outline with removed beat IDs. It is historical input, not the current rendered day/narration, and is not a current-source contradiction. Current narrative examples need not describe one continuous day.
- Inspected both prepared contact sheets: /home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/hovsepian-desktop.jpg and hovsepian-mobile.jpg. Also inspected full desktop frames 07, 18, 21 and 23 for note-device context, TV, bedroom experiment context and driveway.
- The supplied frames.json covers 24 stops at desktop/mobile sizes (48 frames). It records shown cards, no horizontal overflow, maximum target overlap about 9.1%, no dedicated demo pins and no More panels. Those measurements and successful captures establish UI evidence, not app, geometry, network, product-content or release certification. Editorial verdicts were assigned independently.
- The bed-focused science frame has no experiment vessel or cube. The fictional caption can narrate an offscreen experiment; there is no claim of a rendered demonstration. Likewise absent human meshes and unmodelled personal phones/laptops are not by themselves missing-scene defects.
- Reviewed the actual bghouse-olcia house, its plan’s rooms/hero surface/entry, bake poses/track and exact snapshot text. Snapshot beat bodies match the authored bodies. The bake uses estimated durations and voiceSha:null; neither this review nor the stills verifies audio delivery or audiovisual timing.
- Reviewed all ten exact variants including hooks, per-part notes/chips and end disclosures; all three current character-ad cuts; and the eight selected film parts. These are derived scripts/plans. Batch 04 existing-media.json is an empty list, so it supplies no independent local family masters.
- Relevant app-media metadata has accepted generic QA images for Forgejo, Grist and LibreOffice; other selected apps mostly have logos or rejected/setup media. Those catalogue images do not demonstrate these family tasks, and the accepted label is not an independent operation test in this audit.
- Inspected relevant sibling Hub package configuration, including local-inference wiring, Joplin Server, Baikal, LibreOffice persistence, BookLore/Jellyfin mounts, Duplicati’s state-only mount, Frigate storage and Razzia’s password-seeding entrypoint. Razzia’s wrapper writes legacy game.json; the current upstream environment-variable difference alone is not evidence of a broken pinned version. Actual manager login and player joining remain Verify.
- No apps were launched, configured or independently tested. Actual local-provider selection, chat access, calendar clients, media library/TV compatibility, backup source/destination/encryption/restore, retained camera footage and model downloads remain setup questions. No universal privacy, licence, speed, availability or savings claim was certified.
- Targeted primary documentation supports the disputed task boundaries; it is not a separate test of every app. Catalog and sibling package versions can differ. Existing app/service comparisons remain task-local, with no new third-party service introduced.
- No dedicated prop/app demo was inferred from caption navigation, disclosure links or possible detail UI. Parent owns captures, shared findings, packet exports and verification. No Batch 04 shared-findings.json was present when this report was written.
- Only this audit JSON was written in phase two. Hwang source and its saved resolutions remain frozen; source concerns were reported without further production copy edits.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/hovsepian-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/hovsepian-mobile.jpg>)
